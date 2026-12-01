/**
 * The Appendix C JSON binding's NULL (`#plate/pci/json.ts`, J4), over every cardinality and every
 * base type the value model holds: every NULL form a portable custom interaction may give reads as
 * NULL, and a NULL value is written as exactly its cardinality's NULL form, which reads back as
 * NULL. An interaction the child has not touched has its PCI's `getResponse()` give one of these,
 * so no untouched interaction sends an answer.
 *
 * The oracle is J4 as `#plate/pci/json.ts` states it, from the implementation guide's Appendix C,
 * written by hand: `undefined` ("not yet interacted, or not valid"), a `base` of `null`, a `list`
 * of `null` or of an empty array, a `record` of `null` or of an empty array, and, for a `string`, a
 * `base` of the empty string, which QTI holds as NULL; and a NULL value written `base`, `list` or
 * `record`, each `null`.
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/impl
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter, Result } from "effect";
import { nullOf } from "@qti-pie/processing/value.ts";
import type { Null } from "@qti-pie/processing/value.ts";
import { fromPciJson, toPciJson } from "#plate/pci/json.ts";
import type { PciJson, PciJsonDeclared } from "#plate/pci/json.ts";
import { boxHolds } from "#plate/test/box.ts";

/**
 * How long one case may run before it is stopped and reported: a hang guard, never a budget.
 */
const caseHang = Duration.seconds(30);

/**
 * The ten base types a delivered item declares, every QTI base type but `file`, written by hand.
 */
const deliveredBaseTypes = [
  "boolean",
  "directedPair",
  "duration",
  "float",
  "identifier",
  "integer",
  "pair",
  "point",
  "string",
  "uri",
] as const;

/**
 * The cardinality a NULL form serves, by the Appendix C object that carries it.
 */
type Carrier = "base" | "list" | "record";

/**
 * One case: a response declaration, a NULL form a PCI may give for it, the NULL form plate writes
 * for its NULL value, and the Appendix C object the declaration takes.
 */
interface NullCase {
  readonly carrier: Carrier;
  readonly declared: PciJsonDeclared;
  readonly given: PciJson | undefined;
  readonly written: PciJson;
}

/**
 * Give the NULL value of a declaration.
 *
 * @param declared The declaration.
 * @returns Its NULL value: NULL of its cardinality and, but for a record, its base type.
 */
const nullOfDeclared = (declared: PciJsonDeclared): Null =>
  nullOf(
    declared.cardinality === "record"
      ? { cardinality: "record" }
      : { base: declared.baseType, cardinality: declared.cardinality },
  );

/**
 * Draw one case: a declaration of every modelled base type at every modelled cardinality, or the
 * record, and one of the NULL forms J4 names for its cardinality.
 *
 * @param source The source drawn from.
 * @returns The case.
 */
const nullCase: Gen<NullCase> = (source) => {
  const cardinality = source.draw(element(["single", "multiple", "ordered", "record"] as const));

  if (cardinality === "record") {
    return {
      carrier: "record",
      declared: { cardinality },
      given: source.draw(element([undefined, { record: null }, { record: [] }])),
      written: { record: null },
    };
  }

  const baseType = source.draw(element(deliveredBaseTypes));

  if (cardinality === "single") {
    return {
      carrier: "base",
      declared: { baseType, cardinality },
      given: source.draw(
        element(
          baseType === "string"
            ? [undefined, { base: null }, { base: { string: "" } }]
            : [undefined, { base: null }],
        ),
      ),
      written: { base: null },
    };
  }

  return {
    carrier: "list",
    declared: { baseType, cardinality },
    given: source.draw(element([undefined, { list: null }, { list: { [baseType]: [] } }])),
    written: { list: null },
  };
};

/**
 * How many cases the box holds: each of the ten delivered base types at `single` (`undefined` and a
 * `base` of `null`, and for `string` a `base` of the empty string) and at `multiple` and `ordered`
 * (`undefined`, a `list` of `null` and of an empty array), and the record's three.
 */
const NULL_CASES = 10 * 2 + 1 + 10 * 2 * 3 + 3;

describe("the Appendix C binding's NULL, J4", () => {
  it.effect(
    `reads every NULL form as NULL, and writes a NULL value as exactly its cardinality's NULL form, which reads back as NULL: ${String(NULL_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(nullCase, NULL_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every modelled base type at single, multiple and ordered, and the record, each with every NULL form J4 names for its cardinality",
              caseHang,
              coverage: requiredInSpace<Carrier>(["base", "list", "record"]),
              generator: nullCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "J4 of pci/json.ts, from the QTI 3 implementation guide's Appendix C: undefined, a base of null, a list of null or of an empty array, a record of null or of an empty array, and a string base of the empty string are NULL; a NULL value is written as base, list or record, each null",
              },
              suite: "plate/pci-json/null",
            },
            ({ carrier, declared, given, written }, c) =>
              Effect.sync(() => {
                const named = `${Formatter.format(given)} under ${Formatter.format(declared)}`;
                const read = fromPciJson(given, declared);
                const nullValue = nullOfDeclared(declared);

                c.note(carrier);
                assert.deepStrictEqual(read, Result.succeed(nullValue), `${named} reads as NULL`);
                assert.isTrue(
                  Result.isSuccess(read) && read.success.kind === "null",
                  `${named}: what it reads is NULL`,
                );
                assert.deepStrictEqual(
                  toPciJson(nullValue),
                  written,
                  `the NULL value of ${Formatter.format(declared)} is written as exactly ${Formatter.format(written)}`,
                );
                assert.deepStrictEqual(
                  fromPciJson(toPciJson(nullValue), declared),
                  Result.succeed(nullValue),
                  `the NULL form written for ${Formatter.format(declared)} reads back as NULL`,
                );
              }),
          ),
        ),
      ),
  );
});
