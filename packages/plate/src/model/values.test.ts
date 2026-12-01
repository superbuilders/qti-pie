/**
 * What plate adds to processing's value model (`#plate/model/values.ts`), against QTI 3.0.1's
 * information model: the base types a delivered item declares are BaseTypeEnum's eleven (§8.14)
 * but `file`; a value read from singles is NULL where it holds none, "empty containers ... are
 * always treated as NULL values" (§2.2.2); and a map of values is read by its own keys alone.
 *
 * @module
 */
import { allOf, assertThat, isSortedBy, multisetOf } from "@bjornpagen/testing/matcher";
import { assert, describe, it } from "@effect/vitest";
import { nullOf, recordOf, single, textValue } from "@qti-pie/processing/value.ts";
import type { SingleOf } from "@qti-pie/processing/value.ts";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { word } from "@bjornpagen/testing/dictionary";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter, Option, Order } from "effect";
import { valueCardinalities } from "#plate/model/values.dictionary.ts";
import { deliveredBaseTypes, fromSingles, own, singlesIn } from "#plate/model/values.ts";

/**
 * A cardinality a value read from singles takes: every one but record.
 */
type Cardinal = (typeof valueCardinalities)[number];

/**
 * How long one case may run before it is stopped and reported: a hang guard, never a budget.
 */
const caseHang = Duration.seconds(30);

/**
 * Give a test's identifier as a single.
 *
 * @param name The identifier, not empty.
 * @returns The single.
 */
const identifier = (name: string): SingleOf<"identifier"> => {
  const value = textValue("identifier", name);

  return value.kind === "null" ? assert.fail("a test's identifier is never empty") : value;
};

describe("deliveredBaseTypes", () => {
  it("is BaseTypeEnum's eleven base types but file, each once, in code-point order", () => {
    const enumerated = [
      "identifier",
      "boolean",
      "integer",
      "float",
      "string",
      "point",
      "pair",
      "directedPair",
      "duration",
      "file",
      "uri",
    ];

    assertThat(
      [...deliveredBaseTypes],
      allOf([isSortedBy(Order.String), multisetOf(enumerated.filter((base) => base !== "file"))]),
    );
  });
});

describe("fromSingles", () => {
  it.effect(
    "gives NULL of the declared type for no singles, at every cardinality but record",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every cardinality but record",
            caseHang,
            coverage: requiredInSpace<Cardinal>(["single", "multiple", "ordered"]),
            generator: word(valueCardinalities),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "§2.2.2: empty containers, and a single with no value, are NULL of their declared type",
            },
            suite: "plate/values/from-no-singles",
          },
          (cardinality, c) =>
            Effect.sync(() => {
              c.note(cardinality);
              assert.deepStrictEqual(
                fromSingles("identifier", cardinality, []),
                nullOf({ base: "identifier", cardinality }),
                cardinality,
              );
            }),
        ),
      ),
  );

  it("gives a single its first single of the declared base type", () => {
    assert.deepStrictEqual(
      fromSingles("identifier", "single", [
        single("integer", 1n),
        identifier("A"),
        identifier("B"),
      ]),
      identifier("A"),
    );
  });

  it("gives a container every single of the declared base type, in order, repeats kept", () => {
    const value = fromSingles("identifier", "ordered", [
      identifier("B"),
      single("integer", 1n),
      identifier("A"),
      identifier("B"),
    ]);

    assert.deepStrictEqual(singlesIn(value), [identifier("B"), identifier("A"), identifier("B")]);
    assert.strictEqual(value.kind, "ordered");
  });
});

describe("singlesIn", () => {
  it("gives no member of NULL or of a record, whose fields are no members, and a single itself", () => {
    assert.deepStrictEqual(singlesIn(nullOf({ base: "integer", cardinality: "multiple" })), []);
    assert.deepStrictEqual(
      singlesIn(recordOf([{ name: "stringValue", value: identifier("A") }])),
      [],
    );
    assert.deepStrictEqual(singlesIn(single("float", 2.5)), [single("float", 2.5)]);
  });
});

describe("own", () => {
  it("reads a map's own keys alone, so constructor and toString name no value", () => {
    const values = { A: single("integer", 1n) };

    assert.deepStrictEqual(own(values, "A"), Option.some(single("integer", 1n)));
    assert.deepStrictEqual(own(values, "constructor"), Option.none());
    assert.deepStrictEqual(own(values, "toString"), Option.none());
    assert.deepStrictEqual(own(undefined, "A"), Option.none());
  });
});
