/**
 * The dimensions of a specimen: each fact of an item a generator draws from a closed list of
 * values, which the lab shows as "any" or one fixed value and writes to its address as
 * `?<key>=<name>`. A kind declares its own as a record, so its picks are typed from it, and the lab
 * lists them from the same record, never from a second list.
 *
 * @module
 */
import { Array as Arr, Brand, Option, Record, Result } from "effect";
import { element, map, span } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import type { Tape } from "@bjornpagen/testing/tape";

/**
 * One value a dimension may take: its `name` in an address, its `label` for a person, and the
 * value the description holds.
 */
interface Value<V> {
  readonly label: string;
  readonly name: string;
  readonly value: V;
}

/**
 * A closed list of values, the simplest first, which is where a failing case shrinks to and where
 * an enumeration starts.
 */
export interface Dimension<V> {
  readonly label: string;
  readonly values: Arr.NonEmptyReadonlyArray<Value<V>>;
}

/**
 * A record of dimensions, one for each key of `M`, each taking the values `M` names.
 */
export type DimensionsOf<M> = { readonly [N in keyof M]: Dimension<M[N]> };

/**
 * Which dimensions a sheet holds fixed: each fixed dimension's address key, and the name of the
 * value it is fixed at. A dimension it does not name is at any value. {@link queryIn} mints one
 * from an address, holding every key and name to the dimensions, and {@link anyQuery} is the one
 * that fixes nothing.
 */
export type Query = Brand.Branded<ReadonlyMap<string, string>, "Query">;

/**
 * The brand's constructor, kept to this module.
 */
const query = Brand.nominal<Query>();

/**
 * The query that fixes nothing: every dimension at any value.
 */
export const anyQuery: Query = query(new Map());

/**
 * Draw one dimension of a record as a query holds it: a generator a kind's settings draw each of
 * their dimensions through, and only the ones their settings reach. `among` draws a dimension where
 * only its first values give settings unlike each other: one of the first `count` it leaves at any,
 * the one it fixes however far down the list.
 */
export interface Picker<M> {
  <N extends keyof M>(name: N): Gen<M[N]>;
  readonly among: <N extends keyof M>(name: N, count: number) => Gen<M[N]>;
}

/**
 * Map a non-empty list, keeping it non-empty.
 *
 * @param items The list.
 * @param mapped What each item becomes.
 * @returns The mapped list.
 */
const mapNonEmpty = <A, B>(
  items: Arr.NonEmptyReadonlyArray<A>,
  mapped: (item: A) => B,
): Arr.NonEmptyReadonlyArray<B> => [
  mapped(items[0]),
  ...items.slice(1).map((item) => mapped(item)),
];

/**
 * Declare a dimension from its values, each written `[name, label, value]`, the simplest first.
 *
 * @param label The dimension's label.
 * @param values Its values.
 * @returns The dimension.
 */
export const dimension = <
  const T extends Arr.NonEmptyReadonlyArray<readonly [name: string, label: string, value: unknown]>,
>(
  label: string,
  values: T,
): Dimension<T[number][2]> => ({
  label,
  values: mapNonEmpty(values, ([name, valueLabel, value]) => ({ label: valueLabel, name, value })),
});

/**
 * The dimension of the whole numbers from `low` to `high`, each named and labelled by its digits,
 * the least first.
 *
 * @param label The dimension's label.
 * @param low The least value.
 * @param high The greatest value, at least `low`.
 * @returns The dimension.
 */
export const counted = (label: string, low: number, high: number): Dimension<number> => {
  const counts: Arr.NonEmptyReadonlyArray<number> = [
    low,
    ...Array.from({ length: high - low }, (_, at) => low + 1 + at),
  ];

  return {
    label,
    values: mapNonEmpty(counts, (value) => ({
      label: String(value),
      name: String(value),
      value,
    })),
  };
};

/**
 * Draw a dimension's values that a query allows: the one it fixes, or any of its first `count`.
 *
 * A fixed dimension is a decision with one value, which a tape does not record, so a case's token
 * is relative to the query it was drawn under. A minted query fixes only a name the dimension
 * holds; a name it does not hold leaves it at any. A drawn value's decision is its place in the
 * whole list, as {@link reached} reads it, since the values drawn from are the list's first.
 *
 * @param held The dimension.
 * @param fixed The name the query fixes it at, none when it leaves it at any.
 * @param count How many of its first values a draw at any takes from, at least 1.
 * @returns The generator.
 */
const draw = <V>(held: Dimension<V>, fixed: Option.Option<string>, count: number): Gen<V> => {
  const allowed = Option.match(fixed, {
    onNone: () => held.values.slice(0, Math.max(1, count)),
    onSome: (name) => held.values.filter((value) => value.name === name),
  });

  return map(
    element(Arr.isReadonlyArrayNonEmpty(allowed) ? allowed : held.values),
    (value) => value.value,
  );
};

/**
 * Whose dimensions a record is: the item's, keyed by their names, or a kind's, keyed
 * `<kind>.<name>` by the kind's value name.
 */
export type Owner =
  | { readonly kind: "item" }
  | { readonly kind: "interaction"; readonly name: string };

/**
 * A dimension's address key.
 *
 * @param owner Whose it is.
 * @param name Its name in its record.
 * @returns The key.
 */
const keyOf = (owner: Owner, name: string): string => {
  switch (owner.kind) {
    case "item": {
      return name;
    }
    case "interaction": {
      return `${owner.name}.${name}`;
    }
  }
};

/**
 * Draw an owner's dimensions as a query holds them: each draw in a span its address key labels,
 * holding the one decision it made, or none when the query fixes it, so a case's tape says which
 * dimensions it reached and at which value.
 *
 * @param owner Whose dimensions they are.
 * @param dimensions The dimensions.
 * @param held The query.
 * @returns The picker.
 */
export const picker = <M>(owner: Owner, dimensions: DimensionsOf<M>, held: Query): Picker<M> => {
  const among = <N extends keyof M>(name: N, count: number): Gen<M[N]> => {
    const key = keyOf(owner, String(name));

    return span(key, draw(dimensions[name], Option.fromNullishOr(held.get(key)), count));
  };

  return Object.assign(
    <N extends keyof M>(name: N) => among(name, dimensions[name].values.length),
    {
      among,
    },
  );
};

/**
 * One dimension as the lab lists it: its address key, whose it is, its label, and its values'
 * names and labels.
 */
export interface Listed {
  readonly key: string;
  readonly label: string;
  readonly owner: Owner;
  readonly values: Arr.NonEmptyReadonlyArray<Readonly<{ label: string; name: string }>>;
}

/**
 * List an owner's dimensions, in their declared order.
 *
 * @param owner Whose they are.
 * @param dimensions The dimensions.
 * @returns Each dimension with its address key.
 */
export const listed = (
  owner: Owner,
  dimensions: Readonly<Record<string, Dimension<unknown>>>,
): readonly Listed[] =>
  Record.toEntries(dimensions).map(([name, held]) => ({
    key: keyOf(owner, name),
    label: held.label,
    owner,
    values: mapNonEmpty(held.values, (value) => ({ label: value.label, name: value.name })),
  }));

/**
 * An address's pair that names no one case: `unlisted`, a key that names no listed dimension or a
 * text that names no value of its dimension, with what the key admits (every key when it names no
 * dimension); or `repeated`, a key the address already fixed, with the text it first gave.
 */
export type Unreadable =
  | {
      readonly allowed: readonly string[];
      readonly key: string;
      readonly kind: "unlisted";
      readonly text: string;
    }
  | {
      readonly first: string;
      readonly key: string;
      readonly kind: "repeated";
      readonly text: string;
    };

/**
 * A pair that names no listed dimension or value.
 *
 * @param allowed What its key admits.
 * @param key Its key.
 * @param text Its text.
 * @returns The refusal.
 */
const unlisted = (allowed: readonly string[], key: string, text: string): Unreadable => ({
  allowed,
  key,
  kind: "unlisted",
  text,
});

/**
 * A pair whose key an earlier pair gave.
 *
 * @param first The text the earlier pair gave.
 * @param key Its key.
 * @param text Its text.
 * @returns The refusal.
 */
const repeated = (first: string, key: string, text: string): Unreadable => ({
  first,
  key,
  kind: "repeated",
  text,
});

/**
 * Read a query from an address's pairs: each pair fixes the dimension its key names at the value
 * its text names, and each key is given once.
 *
 * @param dimensions Every dimension, as {@link listed} lists them.
 * @param pairs The address's `[key, text]` pairs.
 * @returns The query, or the first pair whose key names no dimension, whose text names no value of
 *   its dimension, or whose key an earlier pair gave.
 */
export const queryIn = (
  dimensions: readonly Listed[],
  pairs: Iterable<readonly [key: string, text: string]>,
): Result.Result<Query, Unreadable> => {
  const none: Result.Result<ReadonlyMap<string, string>, Unreadable> = Result.succeed(new Map());

  return Result.map(
    Arr.reduce(Arr.fromIterable(pairs), none, (read, [key, text]) =>
      Result.flatMap(read, (fixed) =>
        Option.match(Option.fromUndefinedOr(fixed.get(key)), {
          onNone: () =>
            Option.match(
              Arr.findFirst(dimensions, (listing) => listing.key === key),
              {
                onNone: () =>
                  Result.fail(
                    unlisted(
                      dimensions.map((listing) => listing.key),
                      key,
                      text,
                    ),
                  ),
                onSome: (listing) =>
                  listing.values.some((value) => value.name === text)
                    ? Result.succeed(new Map([...fixed, [key, text]]))
                    : Result.fail(
                        unlisted(
                          listing.values.map((value) => value.name),
                          key,
                          text,
                        ),
                      ),
              },
            ),
          onSome: (first) => Result.fail(repeated(first, key, text)),
        }),
      ),
    ),
    (fixed) => query(fixed),
  );
};

/**
 * Write a query as an address's pairs.
 *
 * @param held The query.
 * @returns A `[key, name]` pair for each fixed dimension.
 */
export const pairsOf = (held: Query): readonly (readonly [key: string, name: string])[] => [
  ...held.entries(),
];

/**
 * The values a case reached, as a query: every dimension its draw reached, in the order it drew
 * them, fixed at the value it took. A dimension's span holds the one decision that picked its value
 * by its place in the list, or none when the case's query fixed it.
 *
 * @param dimensions Every dimension, as {@link listed} lists them.
 * @param held The query the case was drawn under.
 * @param tape The case's tape.
 * @param after The pairs of dimensions drawn outside a span, after the others: the child's
 *   response, drawn from those its interaction admits.
 * @returns The query that draws the case with no decision left.
 */
export const reached = (
  dimensions: readonly Listed[],
  held: Query,
  tape: Tape,
  after: readonly (readonly [key: string, name: string])[],
): Query => {
  const byKey = new Map(dimensions.map((listing) => [listing.key, listing]));

  const spanned = tape.spanLabel.flatMap((key, at) =>
    Option.toArray(
      Option.flatMap(Option.fromNullishOr(byKey.get(key)), (listing) => {
        const start = tape.spanStart[at] ?? 0;

        return (tape.spanEnd[at] ?? 0) > start
          ? Option.map(
              Option.fromNullishOr(listing.values[tape.values[start] ?? 0]),
              (value) => [key, value.name] as const,
            )
          : Option.map(Option.fromNullishOr(held.get(key)), (name) => [key, name] as const);
      }),
    ),
  );

  return query(new Map([...spanned, ...after]));
};
