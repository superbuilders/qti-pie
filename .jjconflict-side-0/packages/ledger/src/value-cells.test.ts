/**
 * The codec's round trip: every value the ledger holds (`#ledger/value-cells.ts` `CellValue`), of
 * every base type a cell holds and every cardinality, NULL among them, written as rows by `rowsOf`
 * and read back by `valuesOf` under its own type, is the value it was: a single and an ordered's
 * members each the same scalar in order, a multiple's the same bag, a record's the same fields by
 * name, NULL of the same type, each scalar the same by processing's `sameScalar` and a double by
 * its IEEE 754 bits (`-0` apart from `0`, NaN as NaN). The universal oracle is the round trip
 * itself: nothing is computed twice.
 *
 * @module
 */
import { availableParallelism } from "node:os";
import { compareCodePoints } from "@bjornpagen/grizzle-text/text";
import { drawn, explore } from "@bjornpagen/testing/explore";
import { required } from "@bjornpagen/testing/features";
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
import {
  container,
  isText,
  nullOf,
  sameScalar,
  sameValueType,
  single,
  valueTypeOf,
} from "@qti-pie/processing/value.ts";
import type {
  ContainerOf,
  Null,
  Pair,
  Scalars,
  SingleOf,
  Text,
  Value,
  ValueType,
} from "@qti-pie/processing/value.ts";
import { Array as Arr, Duration, Effect, Formatter, pipe } from "effect";
import { rowsOf, valuesOf } from "#ledger/value-cells.ts";
import type {
  CellBase,
  CellContainer,
  CellField,
  CellSingle,
  CellValue,
} from "#ledger/value-cells.ts";

/**
 * How long one case may run before its search reports it hung: a case is one value of a few
 * members, written and read once, which takes microseconds.
 */
const caseHang = Duration.seconds(30);

/**
 * The floor stream's cases a run draws beside its rotating stream, a quarter of the 400 rotating
 * cases it stated before its rotating stream ran to its bound.
 */
const FLOOR = 100;

/**
 * Every base type a cell holds.
 */
const cellBases = [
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
] as const satisfies readonly CellBase[];

/**
 * What a case reached: a record, NULL, a multiple holding one value twice, `-0`, NaN, a pair
 * written greatest first, and each cardinality of each base type.
 */
const situations = [
  "record",
  "null",
  "a repeated member",
  "negative zero",
  "NaN",
  "a pair greatest first",
  ...cellBases.flatMap(
    (base) => [`single ${base}`, `multiple ${base}`, `ordered ${base}`] as const,
  ),
] as const;

type Situation = (typeof situations)[number];

/**
 * A text of a few characters from a small alphabet, so values repeat: a letter past the Basic
 * Multilingual Plane, one in U+E000–U+FFFF that UTF-16 order puts after it, and a combining accent
 * among them.
 */
const text: Gen<Text> = map(
  string(characterOf(["a", "B", "é", "\u{1F600}", "�", "́"]), { max: 3, min: 1 }),
  (written) => (isText(written) ? written : assert.fail("a generated text is empty")),
);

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
type ScalarGens = { readonly [B in CellBase]: Gen<Scalars[B]> };

/**
 * A scalar of each base type a cell holds.
 */
const scalars: ScalarGens = {
  boolean,
  directedPair: (source) => ({ source: text(source), target: text(source) }),
  duration: double,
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
  <B extends CellBase>(base: B): Gen<SingleOf<B>> =>
  (source) => {
    const scalar: (typeof scalars)[B] = scalars[base];

    return single(base, scalar(source));
  };

/**
 * The containers of a base type, a multiple or an ordered of one to four members.
 */
interface Containers<B extends CellBase> {
  readonly multiple: Gen<ContainerOf<B, "multiple"> | Null>;
  readonly ordered: Gen<ContainerOf<B, "ordered"> | Null>;
}

/**
 * The containers of a base type.
 *
 * @param base - The base type.
 * @returns Its generator of each cardinality.
 */
const containerGenOf = <B extends CellBase>(base: B): Containers<B> => {
  const scalar: (typeof scalars)[B] = scalars[base];
  const members = array(scalar, { max: 4, min: 1 });

  return {
    multiple: (source) => container("multiple", base, members(source)),
    ordered: (source) => container("ordered", base, members(source)),
  };
};

/**
 * A base type's generators: its single and its containers.
 */
interface Generators<B extends CellBase> {
  readonly containers: Containers<B>;
  readonly single: Gen<SingleOf<B>>;
}

/**
 * The generators of a base type.
 *
 * @param base - The base type.
 * @returns Its generators.
 */
const generatorsOf = <B extends CellBase>(base: B): Generators<B> => ({
  containers: containerGenOf(base),
  single: singleGenOf(base),
});

/**
 * Generators of each base type.
 */
type GeneratorsByBase = { readonly [B in CellBase]: Generators<B> };

/**
 * Each base type's generators.
 */
const generators: GeneratorsByBase = {
  boolean: generatorsOf("boolean"),
  directedPair: generatorsOf("directedPair"),
  duration: generatorsOf("duration"),
  float: generatorsOf("float"),
  identifier: generatorsOf("identifier"),
  integer: generatorsOf("integer"),
  pair: generatorsOf("pair"),
  point: generatorsOf("point"),
  string: generatorsOf("string"),
  uri: generatorsOf("uri"),
};

/**
 * A single of any base type a cell holds.
 */
const anySingle: Gen<CellSingle> = oneOf(
  pipe(
    cellBases,
    Arr.map((base): Gen<CellSingle> => generators[base].single),
  ),
);

/**
 * A record of one to three fields, each a single of any base type, by distinct names.
 */
const record: Gen<CellValue> = (source) => {
  const fields = new Map<string, CellField>();

  for (const field of array(
    (inner): CellField => ({ name: text(inner), value: anySingle(inner) }),
    { max: 3, min: 1 },
  )(source)) {
    fields.set(field.name, field);
  }

  const [first, ...rest] = [...fields.values()];

  return first === undefined
    ? nullOf({ cardinality: "record" })
    : { fields: [first, ...rest], kind: "record" };
};

/**
 * Every type a cell's variable may be declared with.
 */
const valueTypes: readonly [ValueType, ...ValueType[]] = [
  { cardinality: "record" },
  ...cellBases.flatMap((base) =>
    (["single", "multiple", "ordered"] as const).map((cardinality): ValueType => ({
      base,
      cardinality,
    })),
  ),
];

/**
 * NULL of a type a cell's variable may be declared with.
 */
const nulls: Gen<CellValue> = map(element(valueTypes), nullOf);

/**
 * A value the ledger holds.
 */
const values: Gen<CellValue> = oneOf([
  record,
  nulls,
  ...cellBases.flatMap((base): Gen<CellValue>[] => [
    generators[base].single,
    generators[base].containers.multiple,
    generators[base].containers.ordered,
  ]),
]);

/**
 * Whether two scalars of a base type are the same: a double by its bits, any other by processing's
 * `sameScalar`.
 *
 * @param base - The base type.
 * @param left - One scalar.
 * @param right - The other.
 * @returns Whether they are the same.
 */
const sameMember = <B extends CellBase>(base: B, left: Scalars[B], right: Scalars[B]): boolean =>
  base === "float" || base === "duration" ? Object.is(left, right) : sameScalar(base, left, right);

/**
 * Whether two bags of scalars hold the same members as often each.
 *
 * @param base - Their base type.
 * @param left - One bag.
 * @param right - The other.
 * @returns Whether they are the same bag.
 */
const sameBag = <B extends CellBase>(
  base: B,
  left: readonly Scalars[B][],
  right: readonly Scalars[B][],
): boolean => {
  const unmatched = [...right];

  return (
    left.length === right.length &&
    left.every((member) => {
      const at = unmatched.findIndex((other) => sameMember(base, member, other));

      return at !== -1 && unmatched.splice(at, 1).length === 1;
    })
  );
};

/**
 * A value's members, a single's one, of its base type.
 *
 * @param value - A single or a container.
 * @returns Its members, in its order.
 */
const membersOf = (value: CellContainer | CellSingle): readonly Scalars[CellBase][] =>
  value.kind === "single" ? [value.value] : value.values;

/**
 * Whether the value read back is the value written.
 *
 * @param written - The value written.
 * @param read - The value read back.
 * @returns Whether they are the same.
 */
const sameValue = (written: CellValue, read: Value): boolean => {
  if (written.kind === "null" || read.kind === "null") {
    return (
      written.kind === "null" && read.kind === "null" && sameValueType(written.type, read.type)
    );
  }

  if (written.kind === "record" || read.kind === "record") {
    return (
      written.kind === "record" &&
      read.kind === "record" &&
      written.fields.length === read.fields.length &&
      written.fields
        .toSorted((a, b) => compareCodePoints(a.name, b.name))
        .every((field, k) => {
          const other = read.fields[k];

          return (
            other !== undefined &&
            other.name === field.name &&
            other.value.base === field.value.base &&
            sameValue(field.value, other.value)
          );
        })
    );
  }

  if (read.base === "file" || written.base !== read.base || written.kind !== read.kind) {
    return false;
  }

  const left = membersOf(written);
  const right = membersOf(read);

  return written.kind === "multiple"
    ? sameBag(written.base, left, right)
    : left.length === right.length &&
        left.every((member, k) => sameMember(written.base, member, right[k] ?? member));
};

/**
 * A value's pairs, where it is a single or a container of pairs.
 *
 * @param value - The value.
 * @returns Its pairs, or none.
 */
const pairsOf = (value: CellContainer | CellSingle): readonly Pair[] => {
  if (value.base !== "pair") {
    return [];
  }

  return value.kind === "single" ? [value.value] : value.values;
};

/**
 * A value's doubles, where it is a single or a container of floats or durations.
 *
 * @param value - The value.
 * @returns Its doubles, or none.
 */
const doublesOf = (value: CellContainer | CellSingle): readonly number[] => {
  if (value.base !== "float" && value.base !== "duration") {
    return [];
  }

  return value.kind === "single" ? [value.value] : value.values;
};

/**
 * The situations a value reaches.
 *
 * @param value - The value.
 * @returns Its situations.
 */
const situationsOf = (value: CellValue): readonly Situation[] => {
  if (value.kind === "null") {
    return ["null"];
  }

  if (value.kind === "record") {
    return ["record"];
  }

  const members = membersOf(value);
  const doubles = doublesOf(value);

  return [
    `${value.kind} ${value.base}`,
    ...(value.kind === "multiple" &&
    new Set(members.map((member) => Formatter.format(member))).size < members.length
      ? (["a repeated member"] as const)
      : []),
    ...(doubles.some((x) => Object.is(x, -0)) ? (["negative zero"] as const) : []),
    ...(doubles.some((x) => Number.isNaN(x)) ? (["NaN"] as const) : []),
    ...(pairsOf(value).some(({ first, second }) => compareCodePoints(second, first) < 0)
      ? (["a pair greatest first"] as const)
      : []),
  ];
};

describe("the codec between processing's values and the ledger's cells", () => {
  it.effect(
    `round-trips every value the ledger holds through its rows: a rotating stream to its bound a run`,
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            caseHang,
            concurrency: availableParallelism(),
            coverage: required(situations, { cases: 2000, sense: notesOnly }),
            draw: drawn(values),
            floor: FLOOR,
            kept: [],
            literal: Formatter.format,
            oracle: {
              kind: "universal",
              name: "the round trip, a value read back is the value written",
            },
            shrink: completeShrink,
            steerEvery: 16,
            suite: "ledger/value-cells/round-trip",
          },
          (value, c) =>
            Effect.gen(function* roundTrip() {
              c.noteAll(situationsOf(value));

              const rows = yield* rowsOf(new Map([["v", value]]));
              const read = yield* valuesOf([{ type: valueTypeOf(value), variable: "v" }], {
                multiple: rows.multiples,
                ordered: rows.ordereds,
                record: rows.fields,
                single: rows.singles,
              });

              assert.isTrue(
                sameValue(value, read.get("v") ?? nullOf(valueTypeOf(value))),
                `${Formatter.format(value)} read back as ${Formatter.format(read.get("v"))}`,
              );
            }),
        ),
      ),
  );
});
