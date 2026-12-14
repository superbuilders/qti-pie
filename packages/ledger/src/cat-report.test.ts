/**
 * What a CAT 1.0 submission reports of an item's instants and values (`#ledger/cat-report.ts`),
 * against this file's own statement of IM §7.3.3 and reading `cat-value-forms`, apart from the
 * code:
 *
 * - A datestamp is an XML Schema `dateTime` of its instant in UTC, to the microsecond: over a grid of
 *   instants at the edges of a second, a day, the leap days of 2000 and 2024 and the four-digit
 *   years, each datestamp ends in `Z` after six fraction digits, reads back
 *   (`#ledger/cat/validate.ts` readDateTime, held to JavaScript's calendar in its own file) as its
 *   instant's whole seconds since the epoch and its fraction, both by arithmetic alone, and two
 *   datestamps are in their instants' order both as text and as `DateTime`s (`compareInstants`).
 * - A value's texts are its members in order, none for NULL, one for a single and one each for a
 *   container's members, and for a record one each of its fields, with the field's identifier and
 *   base type. Each text reads back (`@qti-pie/processing/lexical.ts` readValue) as its member, a
 *   file's, which has no lexical form, being its name (reading `results-file-value`), over drawn
 *   values: NULL of every type, singles and containers of one to four members of every base type, a
 *   file's among them, and records of one to three fields.
 *
 * @module
 */
import type { Source } from "@bjornpagen/testing/source";
import { dictionary, word } from "@bjornpagen/testing/dictionary";
import { drawn, exhaust, explore } from "@bjornpagen/testing/explore";
import { required, requiredInSpace } from "@bjornpagen/testing/features";
import {
  array,
  boolean,
  characterOf,
  element,
  int,
  map,
  oneOf,
  string,
} from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { notesOnly } from "@bjornpagen/testing/sense";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Array as Arr, Duration, Effect, Formatter, pipe } from "effect";
import { readValue } from "@qti-pie/processing/lexical.ts";
import {
  baseTypes,
  container,
  isText,
  nullOf,
  recordOf,
  single,
  singlesOf,
} from "@qti-pie/processing/value.ts";
import type {
  BaseType,
  ContainerOf,
  Null,
  RecordField,
  Scalars,
  Single,
  SingleOf,
  Text,
  Value,
  ValueType,
} from "@qti-pie/processing/value.ts";
import { compareInstants, readDateTime } from "#ledger/cat/validate.ts";
import type { DateTimeInstant } from "#ledger/cat/validate.ts";
import { catValuesOf, datestampOf } from "#ledger/cat-report.ts";

/**
 * A `DateTime` read (`readDateTime`), its instant, or `undefined` for text outside the lexical
 * space, as the oracle states it.
 *
 * @param text - The text.
 * @returns The instant.
 */
const instantRead = (text: string): DateTimeInstant | undefined => {
  const read = readDateTime(text);

  return read.kind === "instant" ? read.instant : undefined;
};

/**
 * How long one case may run: a case writes and reads two datestamps or one value's texts, which
 * takes microseconds.
 */
const caseHang = Duration.seconds(30);

/**
 * The floor stream's cases a run of the values' search draws beside its rotating stream.
 */
const FLOOR = 100;

/**
 * The microseconds of a second.
 */
const perSecond = 1_000_000n;

/**
 * The grid's whole seconds since the epoch: the first second of year 1, a second either side of
 * the epoch, either side of the first day's end, the leap days of 2000 and 2024, and the last
 * second of year 9999.
 */
const seconds = dictionary([
  -62_135_596_800n,
  -1n,
  0n,
  1n,
  86_399n,
  86_400n,
  951_782_400n,
  1_709_164_800n,
  253_402_300_799n,
] as const);

/**
 * The grid's fractions of a second, in microseconds.
 */
const fractions = dictionary([0n, 1n, 10n, 500_000n, 999_999n] as const);

/**
 * The grid's instants, in microseconds since the epoch: each whole second with each fraction.
 */
const instants: Gen<bigint> = (source): bigint => {
  const whole = source.draw(word(seconds));
  const part = source.draw(word(fractions));

  return whole * perSecond + part;
};

/**
 * The grid's cases, each instant against each.
 */
const instantPairs = (source: Source): { readonly a: bigint; readonly b: bigint } => {
  const a = source.draw(instants);
  const b = source.draw(instants);

  return { a, b };
};

/**
 * Digits less their trailing zeros.
 *
 * @param digits - The digits.
 * @returns Them, ending in no zero.
 */
const stripped = (digits: string): string =>
  digits.endsWith("0") ? stripped(digits.slice(0, -1)) : digits;

/**
 * An instant as a `DateTime` names it, by arithmetic: its whole seconds since the epoch, rounded
 * down, and its fraction's six digits with no trailing zero.
 *
 * @param micros - The instant.
 * @returns Its seconds and fraction.
 */
const instantOf = (micros: bigint) => {
  const fraction = ((micros % perSecond) + perSecond) % perSecond;

  return {
    fraction: stripped(fraction.toString(10).padStart(6, "0")),
    seconds: (micros - fraction) / perSecond,
  };
};

/**
 * Two instants' order.
 *
 * @param a - The one.
 * @param b - The other.
 * @returns Its name.
 */
const orderOf = (a: bigint, b: bigint) => (a < b ? "before" : a > b ? "after" : "same");

/**
 * A text as a value holds it, a `Text`.
 *
 * @param written - The text, not empty.
 * @returns It.
 */
const textOf = (written: string): Text =>
  isText(written) ? written : assert.fail("an empty text");

/**
 * The values' situations: NULL, a record and a record holding a file's field, and each cardinality
 * of each base type.
 */
const situations = [
  "null",
  "record",
  "a record's file field",
  ...baseTypes.flatMap(
    (base) => [`single ${base}`, `multiple ${base}`, `ordered ${base}`] as const,
  ),
] as const;

type Situation = (typeof situations)[number];

/**
 * A text of one to three characters and no whitespace, so a pair's token too: a letter past the
 * Basic Multilingual Plane and an accented one among them.
 */
const text: Gen<Text> = map(
  string(characterOf(["a", "B", "é", "\u{1F600}", "_"]), { max: 3, min: 1 }),
  textOf,
);

/**
 * A file of one content type and digest under a drawn name, whose text in a report is its name, so
 * two file members are told apart by their names alone.
 *
 * @param source - The draw.
 * @returns The file.
 */
const fileScalar: Gen<Scalars["file"]> = (source) => ({
  contentType: textOf("text/plain"),
  digest: { sha256: "0".repeat(64) },
  name: text(source),
});

/**
 * An exact integer, small or past 2^64.
 */
const integer: Gen<bigint> = oneOf([
  map(int(-3, 3), BigInt),
  map(int(1, 9), (digits) => 10n ** BigInt(digits * 4) + 7n),
  map(int(1, 9), (digits) => -(10n ** BigInt(digits * 4))),
]);

/**
 * A double: the signed zeros, NaN, the infinities, the extremes and a few others.
 */
const double: Gen<number> = element([
  0,
  -0,
  Number.NaN,
  1.5,
  -2,
  Number.POSITIVE_INFINITY,
  Number.NEGATIVE_INFINITY,
  Number.MAX_VALUE,
  Number.MIN_VALUE,
  0.1,
]);

/**
 * A generator of each base type's scalars.
 */
type ScalarGens = { readonly [B in BaseType]: Gen<Scalars[B]> };

/**
 * A scalar of each base type.
 */
const scalars: ScalarGens = {
  boolean,
  directedPair: (source) => ({ source: text(source), target: text(source) }),
  duration: double,
  file: fileScalar,
  float: double,
  identifier: text,
  integer,
  pair: (source) => ({ first: text(source), second: text(source) }),
  point: (source) => ({ x: integer(source), y: integer(source) }),
  string: text,
  uri: text,
};

/**
 * The single of a base type.
 *
 * @param base - The base type.
 * @returns Its generator.
 */
const singleGenOf =
  <B extends BaseType>(base: B): Gen<SingleOf<B>> =>
  (source) => {
    const scalar: (typeof scalars)[B] = scalars[base];

    return single(base, scalar(source));
  };

/**
 * The containers of a cardinality and a base type, of one to four members.
 *
 * @param kind - The cardinality.
 * @param base - The base type.
 * @returns Their generator.
 */
const containerGenOf = <B extends BaseType, C extends "multiple" | "ordered">(
  kind: C,
  base: B,
): Gen<ContainerOf<B, C> | Null> => {
  const scalar: (typeof scalars)[B] = scalars[base];
  const members = array(scalar, { max: 4, min: 1 });

  return (source) => container(kind, base, members(source));
};

/**
 * A base type's generators: its single and its containers.
 */
interface Generators<B extends BaseType> {
  readonly multiple: Gen<ContainerOf<B, "multiple"> | Null>;
  readonly ordered: Gen<ContainerOf<B, "ordered"> | Null>;
  readonly single: Gen<SingleOf<B>>;
}

/**
 * The generators of a base type.
 *
 * @param base - The base type.
 * @returns Its generators.
 */
const generatorsOf = <B extends BaseType>(base: B): Generators<B> => ({
  multiple: containerGenOf("multiple", base),
  ordered: containerGenOf("ordered", base),
  single: singleGenOf(base),
});

/**
 * Each base type's generators.
 */
const generators: { readonly [B in BaseType]: Generators<B> } = {
  boolean: generatorsOf("boolean"),
  directedPair: generatorsOf("directedPair"),
  duration: generatorsOf("duration"),
  file: generatorsOf("file"),
  float: generatorsOf("float"),
  identifier: generatorsOf("identifier"),
  integer: generatorsOf("integer"),
  pair: generatorsOf("pair"),
  point: generatorsOf("point"),
  string: generatorsOf("string"),
  uri: generatorsOf("uri"),
};

/**
 * A single of any base type.
 */
const anySingle: Gen<Single> = oneOf(
  pipe(
    baseTypes,
    Arr.map((base): Gen<Single> => generators[base].single),
  ),
);

/**
 * A record of one to three fields, each a single of any base type, a file's among them.
 */
const record: Gen<Value> = map(
  array((source): RecordField => ({ name: text(source), value: anySingle(source) }), {
    max: 3,
    min: 1,
  }),
  recordOf,
);

/**
 * Every type a variable may be declared with.
 */
const valueTypes: readonly [ValueType, ...ValueType[]] = [
  { cardinality: "record" },
  ...baseTypes.flatMap((base) =>
    (["single", "multiple", "ordered"] as const).map((cardinality): ValueType => ({
      base,
      cardinality,
    })),
  ),
];

/**
 * A value: NULL of any type, a single or a container of any base type, or a record.
 */
const values: Gen<Value> = oneOf([
  record,
  map(element(valueTypes), nullOf),
  ...baseTypes.flatMap((base): Gen<Value>[] => [
    generators[base].single,
    generators[base].multiple,
    generators[base].ordered,
  ]),
]);

/**
 * The situations a value reaches.
 *
 * @param value - The value.
 * @returns Its situations.
 */
const situationsOf = (value: Value): readonly Situation[] => {
  switch (value.kind) {
    case "null": {
      return ["null"];
    }
    case "record": {
      return value.fields.some((field) => field.value.base === "file")
        ? ["record", "a record's file field"]
        : ["record"];
    }
    case "single":
    case "multiple":
    case "ordered": {
      return [`${value.kind} ${value.base}`];
    }
  }
};

/**
 * A member a submission reports of a value: its field's name where it is a record's field, and its
 * single.
 */
interface Member {
  readonly field: string | undefined;
  readonly single: Single;
}

/**
 * A value's members as a submission reports them, by reading `cat-value-forms`: none for NULL, the
 * single, a container's members in order, and a record's fields in order each with its name.
 *
 * @param value - The value.
 * @returns The members.
 */
const membersOf = (value: Value): readonly Member[] => {
  switch (value.kind) {
    case "null": {
      return [];
    }
    case "single":
    case "multiple":
    case "ordered": {
      return singlesOf(value).map((member) => ({ field: undefined, single: member }));
    }
    case "record": {
      return value.fields.map((field) => ({ field: field.name, single: field.value }));
    }
  }
};

describe("a submission's report", () => {
  it.effect(
    "writes each instant as a dateTime in UTC to the microsecond that reads back as it, in its order as text and as a DateTime",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every pair of the grid's instants: whole seconds at year 1, either side of the epoch and of the first day's end, the leap days of 2000 and 2024 and the last second of 9999, each with a fraction of 0, 1, 10, 500,000 and 999,999 µs",
            caseHang,
            coverage: requiredInSpace<"after" | "before" | "same">(["after", "before", "same"]),
            generator: instantPairs,
            literal: (value) => Formatter.format(value),
            oracle: {
              kind: "specification",
              name: "IM §7.3.3's DateTime, an XML Schema dateTime, in UTC to the microsecond, by arithmetic (instantOf, orderOf)",
            },
            suite: "ledger/cat-report/datestamp",
          },
          ({ a, b }, c) =>
            Effect.sync(() => {
              const order = orderOf(a, b);
              const x = datestampOf(a);
              const y = datestampOf(b);
              c.note(order);
              assert.isTrue(
                x.length === 27 && x.charAt(19) === "." && x.endsWith("Z"),
                `${x}: six fraction digits, in UTC`,
              );
              const read = instantRead(x);
              const other = instantRead(y);
              assert.deepStrictEqual(read, instantOf(a), x);
              assert.isTrue(read !== undefined && other !== undefined, `${x} and ${y} read back`);
              assert.strictEqual(
                read === undefined || other === undefined
                  ? undefined
                  : orderOf(BigInt(compareInstants(read, other)), 0n),
                order,
                `${x} against ${y}, as DateTimes`,
              );
              assert.strictEqual(
                x < y ? "before" : x > y ? "after" : "same",
                order,
                `${x} against ${y}, as text`,
              );
            }),
        ),
      ),
  );

  it.effect(
    "reports a value's members in order, a record's fields with their identifiers and base types, none for NULL, each text reading back as its member and a file's its name: a rotating stream to its bound a run",
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            caseHang,
            coverage: required(situations, { cases: 2000, sense: notesOnly }),
            draw: drawn(values),
            floor: FLOOR,
            kept: [],
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "reading `cat-value-forms`, by hand (membersOf), each text read back by qti-pie's one lexical reader",
            },
            shrink: completeShrink,
            steerEvery: 16,
            suite: "ledger/cat-report/values",
          },
          (value, c) =>
            Effect.sync(() => {
              c.noteAll(situationsOf(value));

              const members = membersOf(value);
              const typed = catValuesOf(value);
              assert.strictEqual(
                typed.cardinality === "record",
                value.kind === "record" ||
                  (value.kind === "null" && value.type.cardinality === "record"),
                "a record's values are a record variable's, every other's a variable's with its base type",
              );
              const texts: readonly {
                readonly baseType: string | undefined;
                readonly fieldIdentifier: string | undefined;
                readonly value: string;
              }[] =
                typed.cardinality === "record"
                  ? typed.value
                  : typed.value.map((each) => ({
                      baseType: undefined,
                      fieldIdentifier: undefined,
                      value: each.value,
                    }));
              assert.strictEqual(texts.length, members.length, "a text for each member");
              for (const [at, { field, single: member }] of members.entries()) {
                const { base } = member;
                const written = texts[at];
                if (member.base === "file") {
                  assert.strictEqual(
                    written?.value,
                    member.value.name,
                    `text ${String(at)}, a file's, is its name`,
                  );
                } else {
                  const read = written === undefined ? undefined : readValue(base, written.value);
                  const actual: unknown = read?.kind === "read" ? read.value : read;
                  const expected: unknown = member;
                  assert.deepStrictEqual(
                    actual,
                    expected,
                    `text ${String(at)}, ${Formatter.format(written)}, reads back as its member`,
                  );
                }
                assert.strictEqual(written?.fieldIdentifier, field, `text ${String(at)}'s field`);
                assert.strictEqual(
                  written?.baseType,
                  field === undefined ? undefined : base,
                  `text ${String(at)}'s base type`,
                );
              }
            }),
        ),
      ),
  );
});
