/**
 * A context the sitting binds no value for holds its declared default: "An optional default value
 * for the variable" (QTI 3.0.1 information model, Table 5.34.4, ContextDeclaration's
 * `qti-default-value`), and the ledger's own contract, "no row is a context the engine does not
 * bind, whose declared default stands" (`SessionContext` in `#ledger/ledger.ts`). A context with
 * no default and no binding is NULL; a bound one holds its binding. The oracle is that statement,
 * apart from the code, read through template processing: an item whose template processing copies
 * each of three contexts (one defaulting to 7, one to 1, one with no default) into a template
 * variable, taken with the context values `contextOf` reads from the sitting's rows. Exhaustive
 * over every subset of the three bound.
 *
 * @module
 */
import { noRubrics } from "@qti-pie/processing";
import type { Source } from "@bjornpagen/testing/source";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { subset } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { readXml } from "@qti-pie/crust/read.ts";
import { compileItem, processingSeed, takeItem } from "@qti-pie/processing";
import { numbered } from "@qti-pie/processing/testing.ts";
import { nullOf, single } from "@qti-pie/processing/value.ts";
import type { Value } from "@qti-pie/processing/value.ts";
import { Duration, Effect } from "effect";
import { digestOf } from "#ledger/grading/programs.ts";
import { contextOf } from "#ledger/grading/sitting-input.ts";
import { cellOf } from "#ledger/value-cells.ts";

/**
 * The item: `DEFAULTED` defaults to 7, `ALSO` to 1, `BARE` has no default; template processing
 * copies each into the template variable named `T_` and its identifier.
 */
const source = `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="contexts" title="Contexts" adaptive="false" time-dependent="false">
  <qti-context-declaration identifier="DEFAULTED" cardinality="single" base-type="integer">
    <qti-default-value><qti-value>7</qti-value></qti-default-value>
  </qti-context-declaration>
  <qti-context-declaration identifier="ALSO" cardinality="single" base-type="integer">
    <qti-default-value><qti-value>1</qti-value></qti-default-value>
  </qti-context-declaration>
  <qti-context-declaration identifier="BARE" cardinality="single" base-type="integer"/>
  <qti-template-declaration identifier="T_DEFAULTED" cardinality="single" base-type="integer"/>
  <qti-template-declaration identifier="T_ALSO" cardinality="single" base-type="integer"/>
  <qti-template-declaration identifier="T_BARE" cardinality="single" base-type="integer"/>
  <qti-template-processing>
    <qti-set-template-value identifier="T_DEFAULTED"><qti-variable identifier="DEFAULTED"/></qti-set-template-value>
    <qti-set-template-value identifier="T_ALSO"><qti-variable identifier="ALSO"/></qti-set-template-value>
    <qti-set-template-value identifier="T_BARE"><qti-variable identifier="BARE"/></qti-set-template-value>
  </qti-template-processing>
  <qti-item-body><p>Contexts.</p></qti-item-body>
</qti-assessment-item>`;

/**
 * The item compiled, each element numbered as pantry numbers a stored document's nodes.
 */
const compiled = Effect.gen(function* compiled() {
  const bytes = new TextEncoder().encode(source);
  const document = yield* readXml(bytes);
  const checked = compileItem(numbered(document.root), digestOf(bytes), noRubrics);

  return checked.ok ? checked.value : assert.fail(`the item compiles: ${checked.refusal.code}`);
});

/**
 * The contexts the oracle names.
 */
const contexts = ["DEFAULTED", "ALSO", "BARE"] as const;

/**
 * An integer.
 */
const integer = (value: bigint): Value => single("integer", value);

/**
 * Each context's value where the sitting binds none: its declared default, else NULL.
 */
const unbound: ReadonlyMap<string, Value> = new Map([
  ["DEFAULTED", integer(7n)],
  ["ALSO", integer(1n)],
  ["BARE", nullOf({ base: "integer", cardinality: "single" })],
]);

/**
 * The value the sitting binds a context to, where it binds one: none of the defaults, so a bound
 * value and a default never agree by chance.
 */
const bindings: ReadonlyMap<string, bigint> = new Map([
  ["DEFAULTED", 70n],
  ["ALSO", 10n],
  ["BARE", 100n],
]);

/**
 * The situations a case reaches: how many of the contexts it binds.
 */
type Situation = "none bound" | "every one bound" | "some bound";

/**
 * How many of the contexts a case binds.
 *
 * @param bound - The contexts bound.
 * @returns None, every one or some.
 */
const extentOf = (bound: readonly string[]): Situation => {
  if (bound.length === 0) {
    return "none bound";
  }

  return bound.length === contexts.length ? "every one bound" : "some bound";
};

/**
 * Every case: every subset of the contexts bound.
 */
const cases = (draw: Source) => subset(contexts, { max: contexts.length, min: 0 })(draw);

describe("a context the sitting binds no value for holds its declared default", () => {
  it.effect(
    "and a bound one its binding, as template processing reads them, for every subset bound",
    (ctx) =>
      Effect.flatMap(compiled, (item) =>
        searched(
          ctx,
          exhaust(
            {
              box: "every subset of the item's three single integer contexts bound: one defaulting to 7, one to 1, one with no default",
              caseHang: Duration.minutes(1),
              coverage: requiredInSpace<Situation>(["none bound", "every one bound", "some bound"]),
              generator: cases,
              literal: (bound) => `bound ${bound.join(",") || "none"}`,
              oracle: {
                kind: "specification",
                name: "QTI 3.0.1 Table 5.34.4: an unbound context holds its declared default, else NULL",
              },
              suite: "ledger/context-defaults",
            },
            (bound, c) =>
              Effect.gen(function* boundContexts() {
                c.note(extentOf(bound));
                const rows = yield* Effect.all(
                  bound.map((identifier) =>
                    Effect.map(
                      cellOf({
                        base: "integer",
                        kind: "single",
                        value: bindings.get(identifier) ?? 0n,
                      }),
                      (value) => ({ identifier, value }),
                    ),
                  ),
                );
                const context = yield* contextOf(item, rows);
                const take = takeItem(
                  item,
                  processingSeed("seed", "package", "contexts"),
                  new Map(),
                  context,
                );
                if ("kind" in take) {
                  return assert.fail(`the item is taken: ${take.failure.kind}`);
                }

                assert.deepStrictEqual(
                  new Map(contexts.map((each) => [each, take.templates.get(`T_${each}`)])),
                  new Map(
                    contexts.map((each) => {
                      const binding = bindings.get(each);

                      return [
                        each,
                        bound.includes(each) && binding !== undefined
                          ? integer(binding)
                          : unbound.get(each),
                      ];
                    }),
                  ),
                  `bound ${bound.join(",") || "none"}`,
                );
              }),
          ),
        ),
      ),
  );
});
