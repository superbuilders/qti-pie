import { assert, describe, expectTypeOf, it } from "@effect/vitest";
import { Effect, Result, Schema } from "effect";
import { container, isText, nullOf, recordOf, single } from "@qti-pie/processing/value.ts";
import type { Single, Text, Value } from "@qti-pie/processing/value.ts";
import { PostedResponses, ValueSchema } from "#plate/codec/values.ts";
import { singlesIn } from "#plate/model/values.ts";
import type { Responses } from "#plate/model/values.ts";

/**
 * Read a value back as a host hands it back after storing it as JSON text: written as JSON and the
 * text decoded as JSON, so what JSON cannot write, and a structured clone would keep, is gone.
 */
const storedAsJson = (value: Schema.Json): Schema.Json =>
  Schema.decodeUnknownSync(Schema.fromJsonString(Schema.Json))(JSON.stringify(value));

/**
 * Give a test's text as a processing `Text`.
 *
 * @param written The text, not empty.
 * @returns It.
 */
const textOf = (written: string): Text =>
  isText(written) ? written : assert.fail("a test's text is never empty");

/**
 * Construct the single identifier of a name for a test.
 *
 * @param name The identifier.
 * @returns The single.
 */
const identifier = (name: string): Single => single("identifier", textOf(name));

/**
 * An encoded scalar a test writes, or a decoded one {@link ValueSchema}'s guard is handed.
 */
type Scalar = Schema.Json | bigint | { readonly x: bigint; readonly y: bigint };

/**
 * Construct untyped input for {@link ValueSchema}: a single of a base type.
 *
 * @param base The input's base type, possibly not one a delivered item declares.
 * @param written Its encoded scalar, possibly not one the base type holds.
 * @returns The input object.
 */
const singleInput = (base: string, written: Scalar) => ({ base, kind: "single", value: written });

/**
 * Decide whether {@link ValueSchema} decodes a single of a base type whose encoded scalar is as
 * given.
 *
 * @param base The value's base type.
 * @param written The encoded scalar.
 * @returns Whether the decode succeeds.
 */
const decodesSingle = (base: string, written: Scalar): boolean =>
  Result.isSuccess(Schema.decodeUnknownResult(ValueSchema)(singleInput(base, written)));

describe("ValueSchema", () => {
  it.effect("encodes and decodes through its Schema", () =>
    Effect.gen(function* valueRoundTrips() {
      const values: readonly Value[] = [
        container("multiple", "identifier", [textOf("A"), textOf("B"), textOf("B")]),
        single("pair", { first: textOf("A"), second: textOf("B") }),
        single("directedPair", { source: textOf("B"), target: textOf("A") }),
        container("ordered", "float", [2.5, Number.POSITIVE_INFINITY]),
        single("integer", 2n ** 53n + 1n),
        single("boolean", true),
        single("string", textOf(" a ")),
        nullOf({ base: "uri", cardinality: "single" }),
        nullOf({ cardinality: "record" }),
      ];
      for (const original of values) {
        const encoded = yield* Schema.encodeUnknownEffect(ValueSchema)(original);
        const decoded = yield* Schema.decodeUnknownEffect(ValueSchema)(storedAsJson(encoded));
        assert.deepStrictEqual(decoded, original);
      }
    }),
  );

  it.effect("encodes an integer as its decimal digits and decodes them to the same bigint", () =>
    Effect.gen(function* integerAsDigits() {
      const original = single("integer", -(10n ** 30n));
      const encoded = yield* Schema.encodeUnknownEffect(ValueSchema)(original);

      assert.deepStrictEqual(encoded, {
        base: "integer",
        kind: "single",
        value: "-1000000000000000000000000000000",
      });
      assert.deepStrictEqual(yield* Schema.decodeUnknownEffect(ValueSchema)(encoded), original);
    }),
  );

  it.effect(
    "encodes a point as two runs of decimal digits and decodes them to the same point",
    () =>
      Effect.gen(function* pointAsDigits() {
        const original = single("point", { x: 102n, y: -(2n ** 53n + 1n) });
        const encoded = yield* Schema.encodeUnknownEffect(ValueSchema)(original);

        assert.deepStrictEqual(encoded, {
          base: "point",
          kind: "single",
          value: { x: "102", y: "-9007199254740993" },
        });

        const decoded: Value = yield* Schema.decodeUnknownEffect(ValueSchema)(
          storedAsJson(encoded),
        );
        assert.deepStrictEqual(decoded, original);
      }),
  );

  it("refuses a point with a missing coordinate, an extra one or one that is not an integer", () => {
    for (const coordinates of [{ x: "1" }, { x: "1.5", y: "2" }, { x: "a", y: "2" }, ["1", "2"]]) {
      assert.isFalse(decodesSingle("point", coordinates), JSON.stringify(coordinates));
    }
  });

  it("decodes an integer only from its canonical digits, the form the encode writes", () => {
    for (const written of ["0", "7", "-7", "10", String(-(10n ** 400n))]) {
      assert.isTrue(decodesSingle("integer", written), written);
    }

    for (const written of [
      "+7",
      "007",
      "-07",
      "00",
      "-0",
      " 7",
      "7 ",
      "",
      "-",
      "7.0",
      "1e3",
      "0x7",
      "７",
    ]) {
      assert.isFalse(decodesSingle("integer", written), JSON.stringify(written));
    }

    assert.isTrue(decodesSingle("point", { x: "0", y: "-12" }));
    for (const coordinates of [
      { x: "+1", y: "2" },
      { x: "1", y: "02" },
      { x: "-0", y: "2" },
      { x: " 1", y: "2" },
    ]) {
      assert.isFalse(decodesSingle("point", coordinates), JSON.stringify(coordinates));
    }
  });

  it('decodes negative zero only from its name "-0", never from the number -0', () => {
    assert.isFalse(decodesSingle("float", -0));
    assert.isFalse(decodesSingle("duration", -0));
    assert.isTrue(decodesSingle("float", "-0"));
    assert.isTrue(decodesSingle("float", 0));
  });

  it.effect(
    "carries a float that is infinite, not a number or negative zero through JSON text unchanged",
    () =>
      Effect.gen(function* nonFiniteFloatsThroughJson() {
        for (const number of [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, Number.NaN, -0]) {
          const encoded = yield* Schema.encodeUnknownEffect(ValueSchema)(single("float", number));
          const decoded = yield* Schema.decodeUnknownEffect(ValueSchema)(storedAsJson(encoded));

          assert.isTrue(
            decoded.kind === "single" &&
              decoded.base === "float" &&
              Object.is(decoded.value, number),
            String(number),
          );
        }
      }),
  );

  it.effect(
    "stores a duration as its seconds, as a float, INF and NaN by name, and reads it back through JSON text",
    () =>
      Effect.gen(function* durationThroughJson() {
        const original = container("multiple", "duration", [
          90.5,
          -1.5,
          Number.POSITIVE_INFINITY,
          Number.NaN,
        ]);
        const encoded = yield* Schema.encodeUnknownEffect(ValueSchema)(original);

        assert.deepStrictEqual(encoded, {
          base: "duration",
          kind: "multiple",
          values: [90.5, -1.5, "INF", "NaN"],
        });

        const decoded: Value = yield* Schema.decodeUnknownEffect(ValueSchema)(
          storedAsJson(encoded),
        );
        assert.deepStrictEqual(decoded, original);
        assert.isFalse(decodesSingle("duration", "PT1M30.5S"));
      }),
  );

  it.effect(
    'writes the infinities, NaN and negative zero as "INF", "-INF", "NaN" and "-0", and every other float as a number',
    () =>
      Effect.gen(function* floatEncodedForms() {
        const encoded = yield* Schema.encodeUnknownEffect(ValueSchema)(
          container("ordered", "float", [
            Number.POSITIVE_INFINITY,
            Number.NEGATIVE_INFINITY,
            Number.NaN,
            -0,
            0,
            2.5,
            -1e300,
          ]),
        );

        assert.deepStrictEqual(encoded, {
          base: "float",
          kind: "ordered",
          values: ["INF", "-INF", "NaN", "-0", 0, 2.5, -1e300],
        });
      }),
  );

  it('refuses a stored float written as "Infinity", "inf" or "1.5"', () => {
    for (const written of ["Infinity", "inf", "1.5"]) {
      assert.isFalse(decodesSingle("float", written), written);
    }
  });

  it("refuses a scalar of another base type, an invalid scalar, an empty container and a file", () => {
    const valid = Schema.is(ValueSchema);
    assert.isTrue(valid(singleInput("integer", 1n)));
    assert.isTrue(valid(singleInput("integer", 2n ** 53n + 1n)));
    assert.isFalse(valid(singleInput("integer", 1)));
    assert.isFalse(valid(singleInput("integer", 2 ** 53)));
    assert.isFalse(valid(singleInput("integer", "1")));
    assert.isFalse(valid(singleInput("integer", 1.5)));
    assert.isFalse(valid(singleInput("identifier", "1")));
    assert.isFalse(valid(singleInput("pair", { first: "A", second: "1" })));
    assert.isTrue(valid(singleInput("point", { x: 102n, y: 113n })));
    assert.isFalse(valid(singleInput("point", { x: 102, y: 113 })));
    assert.isTrue(valid(singleInput("duration", 90.5)));
    assert.isFalse(valid(singleInput("duration", "PT1M")));
    assert.isFalse(valid({ base: "identifier", kind: "multiple", values: [] }));
    assert.isFalse(valid({ base: "identifier", kind: "multiple", values: ["A", 1] }));
    assert.isFalse(valid(singleInput("file", { bytes: "", contentType: "a/b" })));
    assert.isFalse(valid({ kind: "null", type: { base: "file", cardinality: "single" } }));
    assert.deepStrictEqual<Value>(
      Schema.decodeUnknownSync(ValueSchema)({
        kind: "null",
        type: { base: "identifier", cardinality: "record" },
      }),
      nullOf({ cardinality: "record" }),
    );
  });

  it("refuses an empty string or URI, which is NULL, and decodes NULL of its type in its place", () => {
    assert.isFalse(decodesSingle("string", ""));
    assert.isFalse(decodesSingle("uri", ""));
    assert.isTrue(
      Schema.is(ValueSchema)({ kind: "null", type: { base: "string", cardinality: "single" } }),
    );
  });

  it("refuses a string or a URI holding a character XML cannot carry, and keeps tab, line breaks and an astral character", () => {
    for (const text of ["a\u0000b", "a\u000Bb", "a\u001Fb", "a￾b", "a￿b", "a\uD800b"]) {
      const label = JSON.stringify(text);
      assert.isFalse(decodesSingle("string", text), label);
      assert.isFalse(decodesSingle("uri", `http://a/${text}`), label);
    }
    assert.isTrue(decodesSingle("string", "a\tb\nc\rd\u{1F600}"));
    assert.isTrue(decodesSingle("uri", "http://a/b?c=d"));
  });
});

/**
 * A record of the fields a Text Entry's post gives: its text, an integer of 400 digits, and a float
 * that is infinite, built by processing's `recordOf`, which sorts them by name.
 */
const posted: Value = recordOf([
  { name: "stringValue", value: single("string", textOf("  12 ")) },
  { name: "integerValue", value: single("integer", 10n ** 399n + 7n) },
  { name: "floatValue", value: single("float", Number.POSITIVE_INFINITY) },
]);

/**
 * Encoded records {@link ValueSchema} refuses, by what is wrong with each: a field name that is not
 * an NCName, a name written twice, fields out of code-point order, a field holding the empty
 * string, which is NULL, and a NULL field is no field, a field of base type `file`, and no field at
 * all.
 */
const malformedRecords = {
  "a field holding the empty string": {
    fields: [{ name: "stringValue", value: { base: "string", kind: "single", value: "" } }],
    kind: "record",
  },
  "a field of base type file": {
    fields: [{ name: "upload", value: { base: "file", kind: "single", value: "a.txt" } }],
    kind: "record",
  },
  "a name that is not an NCName": {
    fields: [{ name: "1st", value: { base: "string", kind: "single", value: "a" } }],
    kind: "record",
  },
  "a name written twice": {
    fields: [
      { name: "stringValue", value: { base: "string", kind: "single", value: "a" } },
      { name: "stringValue", value: { base: "string", kind: "single", value: "b" } },
    ],
    kind: "record",
  },
  "fields out of code-point order": {
    fields: [
      { name: "stringValue", value: { base: "string", kind: "single", value: "a" } },
      { name: "floatValue", value: { base: "float", kind: "single", value: 1 } },
    ],
    kind: "record",
  },
  "no field": { fields: [], kind: "record" },
} satisfies Readonly<Record<string, Schema.Json>>;

describe("ValueSchema's records", () => {
  it.effect(
    "round-trips a record through JSON text: its fields sorted, a 400-digit integer exact and an infinite float by name",
    () =>
      Effect.gen(function* recordRoundTrips() {
        const encoded = yield* Schema.encodeUnknownEffect(ValueSchema)(posted);

        assert.deepStrictEqual(encoded, {
          fields: [
            { name: "floatValue", value: { base: "float", kind: "single", value: "INF" } },
            {
              name: "integerValue",
              value: { base: "integer", kind: "single", value: String(10n ** 399n + 7n) },
            },
            { name: "stringValue", value: { base: "string", kind: "single", value: "  12 " } },
          ],
          kind: "record",
        });

        const decoded: Value = yield* Schema.decodeUnknownEffect(ValueSchema)(
          storedAsJson(encoded),
        );
        assert.deepStrictEqual(decoded, posted);
      }),
  );

  it("refuses a non-NCName name, a repeated name, unsorted fields, a file field, an empty string and no field", () => {
    for (const [problem, malformed] of Object.entries(malformedRecords)) {
      assert.isTrue(Result.isFailure(Schema.decodeUnknownResult(ValueSchema)(malformed)), problem);
      assert.isFalse(Schema.is(ValueSchema)(malformed), problem);
    }
  });
});

describe("the plain types", () => {
  // `tsc` refuses the line once the Schema's type is no longer processing's value.
  it("decodes into processing's Value", () => {
    expectTypeOf<typeof ValueSchema.Type>().toExtend<Value>();
  });
});

/**
 * A body a page posts: a multiple of identifiers, an integer past the safe integers, a float JSON
 * has no number for, an ordered of points, a record, a NULL and an End Attempt not pressed.
 */
const body: Responses = {
  CHOICES: container("multiple", "identifier", [textOf("A"), textOf("B"), textOf("B")]),
  DRAWN: single("boolean", false),
  EMPTY: nullOf({ base: "directedPair", cardinality: "multiple" }),
  NUMBER: single("integer", 2n ** 64n + 1n),
  POINTS: container("ordered", "point", [
    { x: 102n, y: 113n },
    { x: -3n, y: 0n },
  ]),
  RATIO: single("float", -0),
  TYPED: recordOf([
    { name: "stringValue", value: single("string", textOf("1.50")) },
    { name: "floatValue", value: single("float", 1.5) },
  ]),
};

/**
 * The encoded single identifier `A`, which {@link PostedResponses} takes.
 */
const identifierEncoded = Schema.encodeUnknownSync(ValueSchema)(identifier("A"));

describe("PostedResponses", () => {
  it.effect(
    "carries every response through JSON text whole: exact integers, named floats, records",
    () =>
      Effect.gen(function* postedRoundTrip() {
        const read = yield* Schema.decodeUnknownEffect(PostedResponses)(
          storedAsJson(Schema.encodeSync(PostedResponses)(body)),
        );

        assert.deepStrictEqual(read, body);
        assert.deepStrictEqual(
          Object.values(read).flatMap((each) =>
            singlesIn(each).flatMap((member) => (member.base === "float" ? [member.value] : [])),
          ),
          [-0],
        );
      }),
  );

  it("refuses a key that is no NCName, a single holding a container's members and a scalar of another base type", () => {
    const refused = [
      { "1st": { kind: "null", type: { base: "identifier", cardinality: "single" } } },
      { RESPONSE: { base: "identifier", kind: "single", values: ["A", "B"] } },
      { RESPONSE: { base: "identifier", kind: "single", value: { x: "1", y: "2" } } },
    ];

    for (const input of refused) {
      assert.isTrue(
        Result.isFailure(Schema.decodeUnknownResult(PostedResponses)(input)),
        JSON.stringify(input),
      );
    }
    assert.isTrue(
      Result.isSuccess(
        Schema.decodeUnknownResult(PostedResponses)({ RESPONSE: identifierEncoded }),
      ),
    );
  });
});
