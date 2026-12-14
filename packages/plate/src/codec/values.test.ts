import { assert, describe, expectTypeOf, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { array, boolean, element, int, oneOf } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { regex } from "arkregex";
import {
  Array as Arr,
  Duration,
  Effect,
  Formatter,
  Option,
  Predicate,
  Result,
  Schema,
} from "effect";
import {
  baseTypes,
  container,
  isText,
  nullOf,
  recordOf,
  single,
} from "@qti-pie/processing/value.ts";
import type {
  BaseType,
  ContainerOf,
  NonEmpty,
  Null,
  Point,
  Scalars,
  Single,
  SingleOf,
  Text,
  Value,
} from "@qti-pie/processing/value.ts";
import { PostedResponses, ValueSchema } from "#plate/codec/values.ts";
import { singlesIn } from "#plate/model/values.ts";
import type { Responses } from "#plate/model/values.ts";
import { boxHolds } from "#plate/test/box.ts";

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
 * @param base The input's base type, possibly no base type.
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

/**
 * Decode a single of a base type whose encoded scalar is as given.
 *
 * @param base The value's base type.
 * @param written The encoded scalar.
 * @returns The value it decodes to; none when the decode fails.
 */
const decodedSingle = (base: string, written: Scalar): Option.Option<Value> =>
  Result.getSuccess(Schema.decodeUnknownResult(ValueSchema)(singleInput(base, written)));

/**
 * How long one case of a search here may run before it is stopped and reported.
 */
const caseHang = Duration.seconds(30);

/**
 * What a case of a decoding box reaches: its input decoded, or refused.
 */
const DECODINGS = ["decoded", "refused"] as const;

/**
 * A {@link DECODINGS} member.
 */
type Decoding = (typeof DECODINGS)[number];

/**
 * The member of {@link DECODINGS} a case reaches.
 *
 * @param decodes Whether its input decodes.
 * @returns What it reaches.
 */
const decoding = (decodes: boolean): Decoding => (decodes ? "decoded" : "refused");

/**
 * The base types, as the non-empty list a box's coverage names.
 */
const BASES: Arr.NonEmptyReadonlyArray<BaseType> = Arr.isReadonlyArrayNonEmpty(baseTypes)
  ? baseTypes
  : assert.fail("QTI has a base type");

/**
 * A SHA-256 digest a test writes: 64 lowercase hexadecimal digits of one digit repeated.
 *
 * @param digit The digit.
 * @returns The digest.
 */
const digestOf = (digit: string) => ({ sha256: digit.repeat(64) });

/**
 * The scalars the round-trip box is written with, for each base type: an identifier of each kind
 * of name character; both booleans; zero, a negative and integers past the
 * safe integers either way, which only digits keep; an ordinary float, a vast one and every float a
 * JSON number cannot carry, the infinities, NaN and negative zero; text with outer spaces, line
 * ends and an astral character; points at the origin and past the safe integers; pairs in either
 * order and a directed pair of one identifier twice; durations of each kind a float has; URIs of a
 * query, a space and a fragment; and files of one digest under two names and two types, one name
 * with a space and an astral character.
 */
const ROUND_TRIP_SCALARS = {
  boolean: [true, false],
  directedPair: [
    { source: textOf("A"), target: textOf("B") },
    { source: textOf("A"), target: textOf("A") },
  ],
  duration: [90.5, -1.5, Number.POSITIVE_INFINITY, Number.NaN, -0],
  file: [
    { contentType: textOf("application/pdf"), digest: digestOf("e"), name: textOf("essay.pdf") },
    {
      contentType: textOf("image/svg+xml"),
      digest: digestOf("e"),
      name: textOf("my \u{1F600}.svg"),
    },
  ],
  float: [2.5, -1e300, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, Number.NaN, -0],
  identifier: [textOf("A"), textOf("_b"), textOf("c-1.d")],
  integer: [0n, -7n, 2n ** 53n + 1n, -(10n ** 30n)],
  pair: [
    { first: textOf("A"), second: textOf("B") },
    { first: textOf("B"), second: textOf("A") },
  ],
  point: [
    { x: 0n, y: 0n },
    { x: 102n, y: -(2n ** 53n + 1n) },
  ],
  string: [textOf(" a "), textOf("a\tb\nc\rd"), textOf("\u{1F600}")],
  uri: [textOf("http://a/b?c=d"), textOf("a b.png"), textOf("#q1")],
} as const satisfies { readonly [B in BaseType]: NonEmpty<Scalars[B]> };

/**
 * A case of the round-trip box: the base type it is drawn for, and the value.
 */
interface RoundTripCase {
  readonly base: BaseType;
  readonly value: Value;
}

/**
 * Draw the values of one base type for the round-trip box: a cardinality, and up to one of its
 * scalars in a single, up to two in a multiple or an ordered, none being NULL of that type.
 *
 * @param base The base type.
 * @param scalars Its scalars.
 * @returns The generator.
 */
const valuesOf =
  <B extends BaseType>(
    base: B,
    scalars: NonEmpty<Scalars[B]>,
  ): Gen<{
    readonly base: B;
    readonly value: Null | SingleOf<B> | ContainerOf<B, "multiple" | "ordered">;
  }> =>
  (source) => {
    const cardinality = source.draw(element(["single", "multiple", "ordered"] as const));
    const drawn = source.draw(
      array(element(scalars), { max: cardinality === "single" ? 1 : 2, min: 0 }),
    );

    if (cardinality !== "single") {
      return { base, value: container(cardinality, base, drawn) };
    }

    const [first] = drawn;

    return {
      base,
      value: first === undefined ? nullOf({ base, cardinality }) : single(base, first),
    };
  };

/**
 * Draw a case of the round-trip box: a base type, a cardinality, and up to one of that base type's
 * {@link ROUND_TRIP_SCALARS} in a single, up to two in a multiple or an ordered, none being NULL.
 */
const roundTripValue: Gen<RoundTripCase> = oneOf<RoundTripCase>([
  valuesOf("boolean", ROUND_TRIP_SCALARS.boolean),
  valuesOf("directedPair", ROUND_TRIP_SCALARS.directedPair),
  valuesOf("duration", ROUND_TRIP_SCALARS.duration),
  valuesOf("file", ROUND_TRIP_SCALARS.file),
  valuesOf("float", ROUND_TRIP_SCALARS.float),
  valuesOf("identifier", ROUND_TRIP_SCALARS.identifier),
  valuesOf("integer", ROUND_TRIP_SCALARS.integer),
  valuesOf("pair", ROUND_TRIP_SCALARS.pair),
  valuesOf("point", ROUND_TRIP_SCALARS.point),
  valuesOf("string", ROUND_TRIP_SCALARS.string),
  valuesOf("uri", ROUND_TRIP_SCALARS.uri),
]);

/**
 * How many values {@link roundTripValue} draws: for each base type of `k` scalars, `1 + k` singles
 * and `1 + k + k²` values of each of the two containers.
 */
const ROUND_TRIP_VALUES = Arr.reduce(BASES, 0, (sum, base) => {
  const k = ROUND_TRIP_SCALARS[base].length;

  return sum + (1 + k) + 2 * (1 + k + k ** 2);
});

/**
 * The integer a text is the canonical representation of, read apart from the codec, character by
 * character. XML Schema 1.0 writes an integer as decimal digits (#x30-#x39) with an optional sign
 * (Part 2 section 3.3.13.1), and canonically with no `+` and no leading zero (section 3.3.13.2), so
 * zero is `0` alone; spec reading `integer-lexical` makes that the stored form. Such a text is one
 * ECMAScript's `BigInt` reads, as the integer it names.
 *
 * @param text The text.
 * @returns The integer; none when the text is no canonical integer.
 */
const integerNamed = (text: string): Option.Option<bigint> => {
  const digits = text.startsWith("-") ? text.slice(1) : text;
  const isDigits =
    digits !== "" && Arr.fromIterable(digits).every((digit) => digit >= "0" && digit <= "9");

  return text === "0" || (isDigits && !digits.startsWith("0"))
    ? Option.some(BigInt(text))
    : Option.none();
};

/**
 * A point as a case writes it: its coordinates `x` and `y`, each a text or absent, or a list of
 * coordinates, which is no point.
 */
type WrittenPoint = { readonly x?: string; readonly y?: string } | readonly string[];

/**
 * The point a written point names: its two coordinates `x` and `y`, each an integer's canonical
 * digits ({@link integerNamed}), as a QTI point is two integers.
 *
 * @param written The written point.
 * @returns The point; none when it is a list, or a coordinate is absent or no canonical integer.
 */
const pointNamed = (written: WrittenPoint): Option.Option<Point> => {
  const x = "x" in written ? written.x : undefined;
  const y = "y" in written ? written.y : undefined;

  return x === undefined || y === undefined
    ? Option.none()
    : Option.map(Option.all([integerNamed(x), integerNamed(y)]), ([ix, iy]) => ({ x: ix, y: iy }));
};

/**
 * The pieces a text of the integer box is written with: zero and a digit; both signs; the space; a
 * decimal point; an exponent's and a hexadecimal's letters; a fullwidth digit; and an integer of
 * 401 digits, past every number type but a bigint.
 */
const INTEGER_PIECES = [
  "0",
  "7",
  "-",
  "+",
  " ",
  ".",
  "e",
  "x",
  "７",
  `1${"0".repeat(400)}`,
] as const;

/**
 * Draw a text of the integer box: every text of up to three {@link INTEGER_PIECES}.
 */
const integerText: Gen<string> = (source) =>
  source.draw(array(element(INTEGER_PIECES), { max: 3, min: 0 })).join("");

/**
 * How many texts {@link integerText} draws.
 */
const INTEGER_TEXTS = 1 + 10 + 10 ** 2 + 10 ** 3;

/**
 * The coordinates a point of the arity box is written with: zero, a negative integer, a decimal and
 * a letter.
 */
const LISTED_COORDINATES = ["0", "-12", "1.5", "a"] as const;

/**
 * Draw a coordinate of the arity box, or its absence: none or one of {@link LISTED_COORDINATES}.
 */
const maybeCoordinate: Gen<string | undefined> = (source) =>
  source.draw(array(element(LISTED_COORDINATES), { max: 1, min: 0 }))[0];

/**
 * Draw a point of the arity box: its `x` and its `y` each absent or one of
 * {@link LISTED_COORDINATES}, or a list of up to two of them, a point's old stored form.
 */
const writtenPoint: Gen<WrittenPoint> = oneOf<WrittenPoint>([
  (source) => {
    const x = source.draw(maybeCoordinate);
    const y = source.draw(maybeCoordinate);

    return Object.fromEntries(
      Arr.filter(
        [["x", x] as const, ["y", y] as const],
        ([, coordinate]) => coordinate !== undefined,
      ),
    );
  },
  (source) => source.draw(array(element(LISTED_COORDINATES), { max: 2, min: 0 })),
]);

/**
 * How many points {@link writtenPoint} draws: 5 `x` by 5 `y`, and 21 lists.
 */
const WRITTEN_POINTS = 5 * 5 + (1 + 4 + 4 ** 2);

/**
 * The pieces a coordinate of the coordinate box is written with: zero and a digit, both signs, the
 * space and a decimal point.
 */
const COORDINATE_PIECES = ["0", "1", "-", "+", " ", "."] as const;

/**
 * Draw a coordinate of the coordinate box: every text of up to two {@link COORDINATE_PIECES}.
 */
const coordinateText: Gen<string> = (source) =>
  source.draw(array(element(COORDINATE_PIECES), { max: 2, min: 0 })).join("");

/**
 * Draw a point of the coordinate box: two coordinates of {@link coordinateText}.
 */
const pointCoordinates: Gen<{ readonly x: string; readonly y: string }> = (source) => ({
  x: source.draw(coordinateText),
  y: source.draw(coordinateText),
});

/**
 * How many points {@link pointCoordinates} draws: 43 coordinates by 43.
 */
const POINT_COORDINATES = (1 + 6 + 6 ** 2) ** 2;

/**
 * The magnitudes the number boxes put either sign on: zero; the least subnormal; one, a fraction
 * and a vast float; the largest safe integer and the integer after it, where a count of bytes ends;
 * the largest double; an infinity; and NaN.
 */
const MAGNITUDES = [
  0,
  Number.MIN_VALUE,
  1,
  1.5,
  1e300,
  Number.MAX_SAFE_INTEGER,
  Number.MAX_SAFE_INTEGER + 1,
  Number.MAX_VALUE,
  Number.POSITIVE_INFINITY,
  Number.NaN,
] as const;

/**
 * Draw a number of the number boxes: each of {@link MAGNITUDES} under either sign.
 */
const signedNumber: Gen<number> = (source) => {
  const negative = source.draw(boolean);
  const magnitude = source.draw(element(MAGNITUDES));

  return negative ? -magnitude : magnitude;
};

/**
 * How many numbers {@link signedNumber} draws.
 */
const SIGNED_NUMBERS = 2 * 10;

/**
 * Whether JSON text keeps a number as itself, written by `JSON.stringify` and read back by
 * `JSON.parse`: every number but the infinities and NaN, which it writes as `null`, and negative
 * zero, which it writes as `0`.
 *
 * @param number The number.
 * @returns Whether it comes back as itself.
 */
const keptByJson = (number: number): boolean => Object.is(storedAsJson(number), number);

/**
 * The base types whose values are floats: a float, and a duration, its seconds.
 */
const FLOAT_TYPES = ["float", "duration"] as const;

/**
 * A case of a float box: a base type whose values are floats, and what is written for one.
 */
interface FloatCase<A> {
  readonly baseType: (typeof FLOAT_TYPES)[number];
  readonly written: A;
}

/**
 * Draw a case of the float box: a float and a duration of each of {@link signedNumber}.
 */
const floatCase: Gen<FloatCase<number>> = (source) => ({
  baseType: source.draw(element(FLOAT_TYPES)),
  written: source.draw(signedNumber),
});

/**
 * How many cases {@link floatCase} draws.
 */
const FLOAT_CASES = 2 * SIGNED_NUMBERS;

/**
 * How the stored form writes a float: as a JSON number, or by name.
 */
const STORED_FORMS = ["number", "name"] as const;

/**
 * The names the stored form writes a float a JSON number cannot carry as: XML Schema's lexical
 * representations of the infinities and not-a-number, INF, -INF and NaN (1.0 Part 2 section
 * 3.2.5.1), and negative zero's, `-0`, which spec reading `integer-lexical` writes by name alone.
 */
const FLOAT_NAMES: ReadonlySet<string> = new Set(["INF", "-INF", "NaN", "-0"]);

/**
 * The pieces a stored float of the name box is written with: XML Schema's names, a sign, a digit,
 * ECMAScript's name for an infinity, its name in lower case, and a decimal's point and digit.
 */
const FLOAT_TEXT_PIECES = ["INF", "NaN", "-", "0", "Infinity", "inf", "1", ".", "5"] as const;

/**
 * Draw a case of the name box: a float and a duration written as every text of up to three
 * {@link FLOAT_TEXT_PIECES}.
 */
const floatTextCase: Gen<FloatCase<string>> = (source) => ({
  baseType: source.draw(element(FLOAT_TYPES)),
  written: source.draw(array(element(FLOAT_TEXT_PIECES), { max: 3, min: 0 })).join(""),
});

/**
 * How many cases {@link floatTextCase} draws.
 */
const FLOAT_TEXT_CASES = 2 * (1 + 9 + 9 ** 2 + 9 ** 3);

/**
 * Whether XML 1.0's Char production ([2], section 2.2) admits a code point: `#x9 | #xA | #xD |
 * [#x20-#xD7FF] | [#xE000-#xFFFD] | [#x10000-#x10FFFF]`.
 *
 * @param codePoint A code point, a lone surrogate's among them.
 * @returns Whether it is a Char.
 */
const isChar = (codePoint: number): boolean =>
  codePoint === 0x9 ||
  codePoint === 0xa ||
  codePoint === 0xd ||
  (codePoint >= 0x20 && codePoint <= 0xd7_ff) ||
  (codePoint >= 0xe0_00 && codePoint <= 0xff_fd) ||
  (codePoint >= 0x1_00_00 && codePoint <= 0x10_ff_ff);

/**
 * The base types whose values are text a result writes into XML: a string and a URI.
 */
const TEXT_TYPES = ["string", "uri"] as const;

/**
 * A case of the character box: a text base type and the code point its value holds.
 */
interface CharacterCase {
  readonly baseType: (typeof TEXT_TYPES)[number];
  readonly codePoint: number;
}

/**
 * Draw a case of the character box: a string or a URI holding a code point at each edge of
 * {@link isChar}: every C0 control and the space, every code point from U+D7FE to U+E001, the
 * surrogates among them, U+FFFC to U+FFFF, the first two astral code points and the last two.
 */
const characterCase: Gen<CharacterCase> = (source) => ({
  baseType: source.draw(element(TEXT_TYPES)),
  codePoint: source.draw(
    oneOf([
      int(0x0, 0x20),
      int(0xd7_fe, 0xe0_01),
      int(0xff_fc, 0xff_ff),
      int(0x1_00_00, 0x1_00_01),
      int(0x10_ff_fe, 0x10_ff_ff),
    ]),
  ),
});

/**
 * How many cases {@link characterCase} draws: 2 text base types by 33, 2,052, 4, 2 and 2 code
 * points.
 */
const CHARACTER_CASES = 2 * (33 + 2052 + 4 + 2 + 2);

/**
 * The text of a character-box case: its code point between two letters in a string, and after a
 * path's slash in a URI, a surrogate as its lone code unit.
 *
 * @param character The case.
 * @returns The text.
 */
const textWith = ({ baseType, codePoint }: CharacterCase): string => {
  const character = String.fromCodePoint(codePoint);

  return baseType === "string" ? `a${character}b` : `http://a/${character}`;
};

describe("ValueSchema", () => {
  it.effect(
    `decodes every value it encodes back to that value, from the encoded form and from it stored as JSON text, in every base type and cardinality: ${String(ROUND_TRIP_VALUES)} values`,
    (ctx) =>
      Effect.andThen(
        boxHolds(roundTripValue, ROUND_TRIP_VALUES),
        searched(
          ctx,
          exhaust(
            {
              box: "every base type by single, multiple and ordered, holding NULL, one value, or two in a container, of 2 to 6 values of the base type: integers past the safe integers, the infinities, NaN and negative zero as a float and a duration, outer spaces, line ends and an astral character, and one file's digest under two names and types",
              caseHang,
              coverage: requiredInSpace<BaseType>(BASES),
              generator: roundTripValue,
              literal: Formatter.format,
              oracle: {
                kind: "universal",
                name: "decode ∘ encode = id and decode ∘ JSON.parse ∘ JSON.stringify ∘ encode = id: the codec reads exactly what it writes, and what it writes survives JSON text (spec reading `integer-lexical`), negative zero and NaN compared as themselves",
              },
              suite: "plate/value-codec/round-trip",
            },
            ({ base, value: original }, c) =>
              Effect.gen(function* valueRoundTrips() {
                c.note(base);

                const encoded = yield* Schema.encodeUnknownEffect(ValueSchema)(original);
                assert.deepStrictEqual<Value>(
                  yield* Schema.decodeUnknownEffect(ValueSchema)(encoded),
                  original,
                );
                assert.deepStrictEqual<Value>(
                  yield* Schema.decodeUnknownEffect(ValueSchema)(storedAsJson(encoded)),
                  original,
                );
              }),
          ),
        ),
      ),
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

  it.effect(
    `decodes a point only from its two coordinates x and y, refusing one absent, a list of coordinates or a coordinate that is no integer, over each x and y absent or one of ${String(LISTED_COORDINATES.length)} coordinates and every list of up to 2: ${String(WRITTEN_POINTS)} points`,
    (ctx) =>
      Effect.andThen(
        boxHolds(writtenPoint, WRITTEN_POINTS),
        searched(
          ctx,
          exhaust(
            {
              box: "a point whose x and y are each absent or one of 0, -12, 1.5 and a, and every list of 0 to 2 of those coordinates",
              caseHang,
              coverage: requiredInSpace<Decoding>(DECODINGS),
              generator: writtenPoint,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "QTI 3.0.1's point is two integers, x then y, each stored as XML Schema 1.0's canonical integer (Part 2 section 3.3.13.2, spec reading `integer-lexical`): a point decodes exactly when it holds x and y, each an optional minus sign and decimal digits with no leading zero, or 0, to the point of the integers they name",
              },
              suite: "plate/value-codec/point-arity",
            },
            (written, c) =>
              Effect.sync(() => {
                const point = pointNamed(written);
                c.note(decoding(Option.isSome(point)));

                assert.deepStrictEqual(
                  decodedSingle("point", written),
                  Option.map(point, (named): Value => single("point", named)),
                  Formatter.format(written),
                );
              }),
          ),
        ),
      ),
  );

  it.effect(
    `decodes an integer only from its canonical digits, the form the encode writes, to the integer they name, over every text of up to 3 of ${String(INTEGER_PIECES.length)} pieces: ${String(INTEGER_TEXTS)} texts`,
    (ctx) =>
      Effect.andThen(
        boxHolds(integerText, INTEGER_TEXTS),
        searched(
          ctx,
          exhaust(
            {
              box: "every text of 0 to 3 pieces over 0, 7, the minus and plus signs, the space, the point, e, x, a fullwidth 7 and an integer of 401 digits",
              caseHang,
              coverage: requiredInSpace<Decoding>(DECODINGS),
              generator: integerText,
              literal: (text) => JSON.stringify(text),
              oracle: {
                kind: "specification",
                name: "XML Schema 1.0's canonical integer (Part 2 section 3.3.13.2), the stored form spec reading `integer-lexical` makes: a text decodes exactly when it is an optional minus sign and decimal digits (#x30-#x39) with no leading zero, or 0, to the integer it names",
              },
              suite: "plate/value-codec/integer-digits",
            },
            (text, c) =>
              Effect.sync(() => {
                const integer = integerNamed(text);
                c.note(decoding(Option.isSome(integer)));

                assert.deepStrictEqual(
                  decodedSingle("integer", text),
                  Option.map(integer, (named): Value => single("integer", named)),
                  JSON.stringify(text),
                );
              }),
          ),
        ),
      ),
  );

  it.effect(
    `decodes a point's coordinates only from their canonical digits, over every pair of texts of up to 2 of ${String(COORDINATE_PIECES.length)} pieces: ${String(POINT_COORDINATES)} points`,
    (ctx) =>
      Effect.andThen(
        boxHolds(pointCoordinates, POINT_COORDINATES),
        searched(
          ctx,
          exhaust(
            {
              box: "every two coordinates, each a text of 0 to 2 pieces over 0, 1, the minus and plus signs, the space and the point",
              caseHang,
              coverage: requiredInSpace<Decoding>(DECODINGS),
              generator: pointCoordinates,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "a point's two coordinates are XML Schema 1.0's canonical integers (Part 2 section 3.3.13.2, spec reading `integer-lexical`): two texts decode exactly when each is an optional minus sign and decimal digits with no leading zero, or 0, to the point of the integers they name",
              },
              suite: "plate/value-codec/point-coordinates",
            },
            (coordinates, c) =>
              Effect.sync(() => {
                const point = pointNamed(coordinates);
                c.note(decoding(Option.isSome(point)));

                assert.deepStrictEqual(
                  decodedSingle("point", coordinates),
                  Option.map(point, (named): Value => single("point", named)),
                  Formatter.format(coordinates),
                );
              }),
          ),
        ),
      ),
  );

  it('decodes negative zero only from its name "-0", never from the number -0', () => {
    assert.isFalse(decodesSingle("float", -0));
    assert.isFalse(decodesSingle("duration", -0));
    assert.isTrue(decodesSingle("float", "-0"));
    assert.isTrue(decodesSingle("float", 0));
  });

  it.effect(
    `stores a float and a duration as a JSON number exactly when JSON text keeps it, otherwise by name, and reads each back through JSON text as itself, over each of ${String(MAGNITUDES.length)} magnitudes under either sign: ${String(FLOAT_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(floatCase, FLOAT_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "a float and a duration of 0, the least subnormal, 1, 1.5, 1e300, 2^53 - 1, 2^53, the largest double, an infinity and NaN, each under either sign",
              caseHang,
              coverage: requiredInSpace<(typeof STORED_FORMS)[number]>(STORED_FORMS),
              generator: floatCase,
              literal: Formatter.format,
              oracle: {
                kind: "universal",
                name: "decode ∘ JSON.parse ∘ JSON.stringify ∘ encode = id, by Object.is, so negative zero and NaN come back as themselves; and a float is stored as a number exactly when JSON.stringify and JSON.parse give that number back as itself (spec reading `integer-lexical`)",
              },
              suite: "plate/value-codec/float-json",
            },
            ({ baseType, written }, c) =>
              Effect.gen(function* floatThroughJson() {
                const encoded = yield* Schema.encodeUnknownEffect(ValueSchema)(
                  single(baseType, written),
                );
                const storedAsNumber = "value" in encoded && Predicate.isNumber(encoded.value);
                c.note(storedAsNumber ? "number" : "name");

                const name = `${baseType} ${Formatter.format(written)}`;
                assert.strictEqual(storedAsNumber, keptByJson(written), name);

                const decoded = yield* Schema.decodeUnknownEffect(ValueSchema)(
                  storedAsJson(encoded),
                );
                assert.isTrue(
                  decoded.kind === "single" &&
                    decoded.base === baseType &&
                    Object.is(decoded.value, written),
                  name,
                );
              }),
          ),
        ),
      ),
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

  it.effect(
    `decodes a float or a duration stored as text only from INF, -INF, NaN and -0, over every text of up to 3 of ${String(FLOAT_TEXT_PIECES.length)} pieces: ${String(FLOAT_TEXT_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(floatTextCase, FLOAT_TEXT_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "a float and a duration stored as every text of 0 to 3 pieces over INF, NaN, the minus sign, 0, Infinity, inf, 1, the point and 5",
              caseHang,
              coverage: requiredInSpace<Decoding>(DECODINGS),
              generator: floatTextCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "XML Schema 1.0 Part 2 section 3.2.5.1's lexical representations of the infinities and not-a-number, INF, -INF and NaN, and negative zero's name -0 (spec reading `integer-lexical`), the only floats stored as text: a text decodes exactly when it is one of the four",
              },
              suite: "plate/value-codec/float-names",
            },
            ({ baseType, written }, c) =>
              Effect.sync(() => {
                const named = FLOAT_NAMES.has(written);
                c.note(decoding(named));

                assert.strictEqual(
                  decodesSingle(baseType, written),
                  named,
                  `${baseType} ${JSON.stringify(written)}`,
                );
              }),
          ),
        ),
      ),
  );

  it("refuses a scalar of another base type, an invalid scalar, an empty container and a file of octets", () => {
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
    assert.isFalse(valid(singleInput("file", { bytes: "", contentType: "a/b", name: "a" })));
    assert.isTrue(
      valid(
        single("file", { contentType: textOf("a/b"), digest: digestOf("e"), name: textOf("a") }),
      ),
    );
    assert.isFalse(
      valid(
        single("file", { contentType: textOf("a/b"), digest: { sha256: "E" }, name: textOf("a") }),
      ),
    );
    assert.isTrue(valid({ kind: "null", type: { base: "file", cardinality: "single" } }));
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

  it.effect(
    `decodes a string or a URI exactly when every character of it is one XML can carry, over a code point at each edge of XML's Char in each: ${String(CHARACTER_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(characterCase, CHARACTER_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "a string holding a code point between two letters and a URI holding it after a path's slash, for U+0000 to U+0020, U+D7FE to U+E001 with every surrogate alone, U+FFFC to U+FFFF, U+10000, U+10001, U+10FFFE and U+10FFFF",
              caseHang,
              coverage: requiredInSpace<Decoding>(DECODINGS),
              generator: characterCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "XML 1.0's Char production ([2], section 2.2), #x9 | #xA | #xD | [#x20-#xD7FF] | [#xE000-#xFFFD] | [#x10000-#x10FFFF], which every character of a document a result writes must match: a text decodes exactly when its code point is a Char",
              },
              suite: "plate/value-codec/xml-chars",
            },
            (character, c) =>
              Effect.sync(() => {
                const carried = isChar(character.codePoint);
                c.note(decoding(carried));

                assert.strictEqual(
                  decodesSingle(character.baseType, textWith(character)),
                  carried,
                  `${character.baseType} U+${character.codePoint.toString(16).toUpperCase().padStart(4, "0")}`,
                );
              }),
          ),
        ),
      ),
  );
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
 * an NCName, a name written twice, fields out of UTF-16 code-unit order, a field holding the empty
 * string, which is NULL, and a NULL field is no field, a field of base type `file`, and no field at
 * all.
 */
const malformedRecords = {
  "a field holding the empty string": {
    fields: [{ name: "stringValue", value: { base: "string", kind: "single", value: "" } }],
    kind: "record",
  },
  "a file field of a name alone": {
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
  "fields out of code-unit order": {
    fields: [
      { name: "stringValue", value: { base: "string", kind: "single", value: "a" } },
      { name: "floatValue", value: { base: "float", kind: "single", value: 1 } },
    ],
    kind: "record",
  },
  "no field": { fields: [], kind: "record" },
} as const satisfies Readonly<Record<string, Schema.Json>>;

/**
 * The digests the file box writes, each with whether it is a digest's one spelling: 64 lowercase
 * hexadecimal digits.
 */
const FILE_DIGESTS = [
  ["0123456789abcdef".repeat(4), true],
  ["0123456789ABCDEF".repeat(4), false],
  ["e".repeat(63), false],
  ["e".repeat(65), false],
  [`${"e".repeat(63)}g`, false],
] as const;

/**
 * The content types the file box writes, each with whether it is RFC 2045's type and subtype in
 * lower case with no parameter: a registered type, a structured suffix, a vendor tree, capitals,
 * a parameter, no subtype, two slashes, a space and nothing.
 */
const FILE_TYPES = [
  ["application/pdf", true],
  ["image/svg+xml", true],
  ["application/vnd.ms-excel", true],
  ["Application/PDF", false],
  ["text/plain;charset=utf-8", false],
  ["image", false],
  ["a/b/c", false],
  ["image/ png", false],
  ["", false],
] as const;

/**
 * The names the file box writes, each with whether it is a non-empty text XML can carry, in NFC:
 * a plain name, an astral character, a space alone, nothing, a NUL, a lone surrogate and an accent
 * written e then U+0301, which decodes as its NFC.
 */
const FILE_NAMES = [
  ["essay.pdf", true],
  ["\u{1F600}.png", true],
  [" ", true],
  ["", false],
  ["a\u0000b", false],
  ["a\uD800b", false],
  ["re\u0301sume\u0301.txt", true],
] as const;

/**
 * The keys a file box's member carries past its three, none among them: its octets, a URL to them
 * and their size. The decode keeps none of them, as every struct of the codec drops a key it does
 * not declare, so the value holds the three alone.
 */
const FILE_EXTRAS = ["none", "bytes", "url", "size"] as const;

/**
 * One case of the file box: a posted file member's digest, content type, name and extra key.
 */
interface FileCase {
  readonly digest: (typeof FILE_DIGESTS)[number];
  readonly extra: (typeof FILE_EXTRAS)[number];
  readonly name: (typeof FILE_NAMES)[number];
  readonly type: (typeof FILE_TYPES)[number];
}

/**
 * Draw one case of the file box.
 */
const fileCase: Gen<FileCase> = (source) => ({
  digest: source.draw(element(FILE_DIGESTS)),
  extra: source.draw(element(FILE_EXTRAS)),
  name: source.draw(element(FILE_NAMES)),
  type: source.draw(element(FILE_TYPES)),
});

/**
 * How many cases {@link fileCase} draws: 5 digests by 9 types by 7 names by 4 extras.
 */
const FILE_CASES = 5 * 9 * 7 * 4;

describe("ValueSchema's files", () => {
  it.effect(
    `decodes a posted file exactly when it is a digest's 64 lowercase hexadecimal digits, a lower-case media type and a non-empty XML text name, to a file of those three alone: ${String(FILE_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(fileCase, FILE_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every single file of 5 digests (one spelling, capitals, 63 and 65 digits, a letter past f), 9 content types (registered, suffixed, vendor, capitals, a parameter, no subtype, two slashes, a space, empty), 7 names (plain, astral, a space, empty, a NUL, a lone surrogate, a decomposed accent) and no extra key or its octets, a URL or a size",
              caseHang,
              coverage: requiredInSpace<Decoding>(DECODINGS),
              generator: fileCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "the posted file's contract (design u-upload): the digest of the octets as 64 lowercase hex digits, RFC 2045's type and subtype (section 5.1) in lower case with no parameter, a name of XML 1.0 Chars that is not empty, decoded as its NFC (UAX #15), and the value holding no octets, URL or size",
              },
              suite: "plate/value-codec/file",
            },
            ({ digest, extra, name, type }, c) =>
              Effect.sync(() => {
                const decodes = digest[1] && type[1] && name[1];
                const written = {
                  contentType: type[0],
                  digest: digest[0],
                  name: name[0],
                  ...(extra === "none" ? {} : { [extra]: "x" }),
                };
                const decoded = Schema.decodeUnknownResult(ValueSchema)(
                  singleInput("file", written),
                );

                c.note(decoding(decodes));
                assert.deepStrictEqual(
                  Result.getSuccess(decoded),
                  decodes
                    ? Option.some<Value>(
                        single("file", {
                          contentType: textOf(type[0]),
                          digest: { sha256: digest[0] },
                          name: textOf(name[0].normalize("NFC")),
                        }),
                      )
                    : Option.none(),
                );
              }),
          ),
        ),
      ),
  );
});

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

  it.effect("round-trips the NULL record through JSON text", () =>
    Effect.gen(function* nullRecordRoundTrips() {
      const original = nullOf({ cardinality: "record" });
      const encoded = yield* Schema.encodeUnknownEffect(ValueSchema)(original);

      assert.deepStrictEqual<Value>(
        yield* Schema.decodeUnknownEffect(ValueSchema)(storedAsJson(encoded)),
        original,
      );
    }),
  );

  it("refuses a non-NCName name, a repeated name, unsorted fields, a file field of a name alone, an empty string and no field", () => {
    for (const [problem, malformed] of Object.entries(malformedRecords)) {
      assert.isTrue(Result.isFailure(Schema.decodeUnknownResult(ValueSchema)(malformed)), problem);
      assert.isFalse(Schema.is(ValueSchema)(malformed), problem);
    }
  });
});

describe("the plain types", () => {
  it("decodes into processing's Value, a type error once the Schema's type is no longer processing's value", () => {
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
 * An NCName written in ASCII alone, as Namespaces in XML 1.0 defines one ([4]: an XML Name with no
 * colon) from XML 1.0's NameStartChar and NameChar ([4], [4a]): a letter or `_`, then letters,
 * digits, `-`, `.` and `_`.
 */
const asciiNcName = regex("^[A-Za-z_][A-Za-z0-9._-]*$", "u");

/**
 * The pieces a key of the posted box is written with: a letter, a digit, and the underscore,
 * hyphen, full stop, colon and space.
 */
const KEY_PIECES = ["A", "1", "_", "-", ".", ":", " "] as const;

/**
 * The base types whose stored scalar a value of the posted box's identifier response holds: its
 * own, whose stored scalar is `A`, and a point's, whose stored scalar is `{ x: "1", y: "2" }`.
 */
const POSTED_TYPES = ["identifier", "point"] as const;

/**
 * A case of the posted box: the key a response is posted under, and the base types of the scalars
 * its `single` identifier response holds.
 */
interface PostedCase {
  readonly key: string;
  readonly types: readonly (typeof POSTED_TYPES)[number][];
}

/**
 * Draw a case of the posted box: every key of up to three {@link KEY_PIECES}, by every list of up
 * to two of {@link POSTED_TYPES}.
 */
const postedCase: Gen<PostedCase> = (source) => ({
  key: source.draw(array(element(KEY_PIECES), { max: 3, min: 0 })).join(""),
  types: source.draw(array(element(POSTED_TYPES), { max: 2, min: 0 })),
});

/**
 * How many cases {@link postedCase} draws: 400 keys by 7 lists.
 */
const POSTED_CASES = (1 + 7 + 7 ** 2 + 7 ** 3) * (1 + 2 + 2 ** 2);

/**
 * The body a posted-box case posts: under its key, a `single` identifier response holding the
 * stored scalar of each of its base types: none is NULL, one its `value`, and two a container's
 * `values`, which a single never holds.
 *
 * @param posting The case.
 * @returns The body.
 */
const postedBody = ({ key, types }: PostedCase) => {
  const scalars = types.map((base) => (base === "identifier" ? "A" : { x: "1", y: "2" }));
  const [first, second] = scalars;
  if (first === undefined) {
    return { [key]: { kind: "null", type: { base: "identifier", cardinality: "single" } } };
  }

  return {
    [key]:
      second === undefined
        ? { base: "identifier", kind: "single", value: first }
        : { base: "identifier", kind: "single", values: scalars },
  };
};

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

  it.effect(
    `decodes a body only under a key that is an NCName, its single holding at most one scalar of its own base type, over every key of up to 3 of ${String(KEY_PIECES.length)} pieces by every list of up to 2 base types: ${String(POSTED_CASES)} bodies`,
    (ctx) =>
      Effect.andThen(
        boxHolds(postedCase, POSTED_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every key of 0 to 3 pieces over A, 1, the underscore, hyphen, full stop, colon and space, by a single identifier response holding every list of 0 to 2 scalars each an identifier's or a point's",
              caseHang,
              coverage: requiredInSpace<Decoding>(DECODINGS),
              generator: postedCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "a response identifier is an NCName (QTI 3.0.1's identifier, Namespaces in XML 1.0 [4]), here over ASCII: a letter or _, then letters, digits, -, . and _; and a single-cardinality response holds at most one value, of the response's base type (QTI 3.0.1 information model, Variables): a body decodes exactly when both hold, to NULL or the identifier A",
              },
              suite: "plate/value-codec/posted-body",
            },
            (posting, c) =>
              Effect.sync(() => {
                const decodes =
                  asciiNcName.test(posting.key) &&
                  posting.types.length <= 1 &&
                  posting.types.every((base) => base === "identifier");
                c.note(decoding(decodes));

                assert.deepStrictEqual(
                  Result.getSuccess(
                    Schema.decodeUnknownResult(PostedResponses)(postedBody(posting)),
                  ),
                  decodes
                    ? Option.some<Responses>({
                        [posting.key]:
                          posting.types.length === 0
                            ? nullOf({ base: "identifier", cardinality: "single" })
                            : identifier("A"),
                      })
                    : Option.none(),
                  Formatter.format(posting),
                );
              }),
          ),
        ),
      ),
  );
});

/**
 * The letters a normalization case spells, each with its two canonically equivalent spellings,
 * composed (its NFC) and decomposed (its NFD), from UAX #15 (Unicode Normalization Forms, section
 * 1.1 and Figure 3, and the Hangul syllable composition of section 3.12 of the Unicode Standard):
 * é, U+00E9 or "e" then U+0301 COMBINING ACUTE ACCENT; Å, U+00C5 or "A" then U+030A COMBINING RING
 * ABOVE; and 가, U+AC00 or the jamo U+1100 U+1161.
 */
const NORMAL_LETTERS = [
  { composed: "é", decomposed: "é" },
  { composed: "Å", decomposed: "Å" },
  { composed: "가", decomposed: "가" },
] as const;

/**
 * One letter of a normalization case: which of {@link NORMAL_LETTERS}, spelled which way.
 */
interface NormalLetter {
  readonly letter: (typeof NORMAL_LETTERS)[number];
  readonly spelled: "composed" | "decomposed";
}

/**
 * A normalization case: a word of one to three letters, each spelled either way, posted as a
 * response of each text base type.
 */
interface NormalCase {
  readonly base: "identifier" | "string" | "uri";
  readonly word: readonly NormalLetter[];
}

/**
 * Draw a normalization case: every word of one to three of {@link NORMAL_LETTERS}, each spelled
 * either way, by every text base type.
 */
const normalCase: Gen<NormalCase> = (source) => ({
  base: source.draw(element(["identifier", "string", "uri"] as const)),
  word: source.draw(
    array(
      (letters): NormalLetter => ({
        letter: letters.draw(element(NORMAL_LETTERS)),
        spelled: letters.draw(element(["composed", "decomposed"] as const)),
      }),
      { max: 3, min: 1 },
    ),
  ),
});

/**
 * How many cases {@link normalCase} draws: 3 base types by the words of one to three letters of six
 * spellings.
 */
const NORMAL_CASES = 3 * (6 + 6 ** 2 + 6 ** 3);

/**
 * Whether a normalization case posts a decomposed letter.
 */
type Spelled = "all composed" | "some letter decomposed";

describe("PostedResponses' text", () => {
  it("refuses a response identifier or a record's field name in no NFC, é written e then U+0301, though each is an NCName, and decodes both written as é, U+00E9, since every identifier a declaration gives is stored in NFC (UAX #15)", () => {
    const keyed = (key: string) =>
      Result.isSuccess(
        Schema.decodeUnknownResult(PostedResponses)({
          [key]: { kind: "null", type: { base: "string", cardinality: "single" } },
        }),
      );
    const fielded = (name: string) =>
      Result.isSuccess(
        Schema.decodeUnknownResult(PostedResponses)({
          RESPONSE: {
            fields: [{ name, value: { base: "string", kind: "single", value: "a" } }],
            kind: "record",
          },
        }),
      );

    assert.deepStrictEqual(
      {
        composedField: fielded("\u00E9"),
        composedKey: keyed("\u00E9"),
        decomposedField: fielded("e\u0301"),
        decomposedKey: keyed("e\u0301"),
      },
      { composedField: true, composedKey: true, decomposedField: false, decomposedKey: false },
    );
  });

  it.effect(
    `decodes a posted identifier, string or URI as its NFC, one value for every canonically equivalent spelling, over every word of one to three letters each spelled composed or decomposed by every text base type: ${String(NORMAL_CASES)} bodies`,
    (ctx) =>
      Effect.andThen(
        boxHolds(normalCase, NORMAL_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every word of 1 to 3 of é, Å and 가, each spelled composed or decomposed, posted as a single identifier, string or URI",
              caseHang,
              coverage: requiredInSpace<Spelled>(["all composed", "some letter decomposed"]),
              generator: normalCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "UAX #15: each letter's composed spelling is its NFC and its decomposed spelling canonically equivalent to it, by hand; so the decoded text is the word with every letter composed",
              },
              suite: "plate/value-codec/posted-nfc",
            },
            (posting, c) =>
              Effect.sync(() => {
                c.note(
                  posting.word.some(({ spelled }) => spelled === "decomposed")
                    ? "some letter decomposed"
                    : "all composed",
                );
                const spelling = posting.word
                  .map(({ letter, spelled }) => letter[spelled])
                  .join("");
                const composed = posting.word.map(({ letter }) => letter.composed).join("");

                assert.deepStrictEqual(
                  Result.getSuccess(
                    Schema.decodeUnknownResult(PostedResponses)({
                      RESPONSE: { base: posting.base, kind: "single", value: spelling },
                    }),
                  ),
                  Option.some<Responses>({ RESPONSE: single(posting.base, textOf(composed)) }),
                  Formatter.format(posting),
                );
              }),
          ),
        ),
      ),
  );
});
