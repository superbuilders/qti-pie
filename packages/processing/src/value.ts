/**
 * QTI 3.0.1's values, as the evaluator holds them: a base type (information model §8.14,
 * BaseTypeEnum) under a cardinality (§8.17, CardinalityEnum), or NULL of a declared type.
 *
 * "Empty containers and empty strings are always treated as NULL values" (§2.2.2): neither is
 * representable here. A container's members are a non-empty tuple, and a string, identifier or URI
 * is a {@link Text}, a string no code can make empty, so the constructors give NULL where QTI does
 * and no operator meets an empty value it would have to defend against. A `Text` is also in Unicode
 * Normalization Form C, made so where it is made ({@link textOf}), so a value's text is one
 * spelling of what it says: a response typed or pasted in another form (a decomposed accent, as
 * macOS pastes it) is scored, matched, measured and stored as its NFC, which is the form every text
 * column of the ledger and pantry holds and checks.
 *
 * - An integer is an exact `bigint` at any size (reading `integer-unbounded`); a float and a
 *   duration's seconds are IEEE 754 binary64 doubles (reading `float-binary64`), compared by `===`,
 *   so NaN matches nothing and −0 matches 0.
 * - A pair is unordered (§8.14: "(A,B) equals (B,A)"); a directed pair and a point are ordered.
 * - A record has no base type: each field is a single value of its own (reading
 *   `record-without-base-type`), and a NULL field is no field.
 * - NULL is typed: it keeps the type it was declared or computed with (reading `null-results`).
 *
 * @module
 */

/**
 * The eleven base types, sorted (§8.14).
 */
export const baseTypes = [
  "boolean",
  "directedPair",
  "duration",
  "file",
  "float",
  "identifier",
  "integer",
  "pair",
  "point",
  "string",
  "uri",
] as const;

/**
 * A base type, one of {@link baseTypes}.
 */
export type BaseType = (typeof baseTypes)[number];

/**
 * A non-empty tuple: a container's members, of which there is always one.
 */
export type NonEmpty<T> = readonly [T, ...T[]];

/**
 * The key of the {@link Text} brand. It is declared and never defined, so no module can name it,
 * and a `Text` comes only from {@link textOf}, which makes one from any string, or {@link isText},
 * which admits a string already held to the invariant.
 */
declare const nonEmptyText: unique symbol;

/**
 * A string of at least one character in Unicode Normalization Form C (UAX #15): the text of a
 * string, identifier or URI value, since an empty one is NULL (§2.2.2), in the one form of its
 * canonical equivalents that every text column the ledger and pantry write holds.
 */
export type Text = string & { readonly [nonEmptyText]: true };

/**
 * Whether a string is a {@link Text} as it stands: it holds a character and is in NFC. It judges a
 * string already held to the form, a stored cell or a member a codec has normalized; a string from
 * a person or an outside program is made a `Text` by {@link textOf}, which normalizes it, so its
 * answer is never refused for the form it was typed in.
 *
 * @param text - The string.
 * @returns Whether it is not empty and in NFC.
 */
export const isText = (text: string): text is Text =>
  text.length > 0 && text.normalize("NFC") === text;

/**
 * The {@link Text} a string says: its NFC, or none where it is empty. NFC can shorten a string (a
 * letter and its combining accent compose into one code point) and lengthen one (a composition
 * exclusion such as U+0958 decomposes into two), so what is measured or matched of a text is
 * measured of this, never of the string as it came.
 *
 * @param text - The string, in any normalization form.
 * @returns The text, or `undefined` for the empty string.
 */
export const textOf = (text: string): Text | undefined => {
  const normal = text.normalize("NFC");

  return isText(normal) ? normal : undefined;
};

/**
 * A pair of identifiers, unordered: {@link sameScalar} compares its members as a set of two.
 */
export interface Pair {
  readonly first: Text;
  readonly second: Text;
}

/**
 * A directed pair of identifiers: its source, then its target.
 */
export interface DirectedPair {
  readonly source: Text;
  readonly target: Text;
}

/**
 * A point: its horizontal coordinate, then its vertical, each an integer.
 */
export interface Point {
  readonly x: bigint;
  readonly y: bigint;
}

/**
 * A SHA-256 digest.
 */
export interface Digest {
  /**
   * The digest, as 64 lowercase hexadecimal digits.
   */
  readonly sha256: string;
}

/**
 * A file value: the SHA-256 digest of its octets, its content type and the name the candidate's
 * client gave it (reading `file-value-reference`). Two files are the same file when all three
 * agree, so two uploads of one octet string under two names are two values, and a container of
 * files keeps both.
 *
 * A value names its octets and never holds them: the host stores them under their digest, so a
 * value is a few characters however large the file, and evaluating, digesting and storing it read
 * no octet. The name is required where QTI's Results Reporting calls it optional (§2.7.3,
 * BaseTypeEnum): the one producer of a file value, an upload, always has one, and a value without
 * one would give every stored file cell a second form for an absence nothing makes.
 */
export interface QtiFile {
  readonly contentType: Text;
  readonly digest: Digest;
  readonly name: Text;
}

/**
 * The scalar of each base type: one member of a value.
 */
export interface Scalars {
  readonly boolean: boolean;
  readonly directedPair: DirectedPair;
  /**
   * A duration's seconds.
   */
  readonly duration: number;
  readonly file: QtiFile;
  readonly float: number;
  readonly identifier: Text;
  readonly integer: bigint;
  readonly pair: Pair;
  readonly point: Point;
  readonly string: Text;
  readonly uri: Text;
}

/**
 * A container cardinality: a bag or a sequence of members of one base type.
 */
export type ContainerCardinality = "multiple" | "ordered";

/**
 * A single value of base type `B`.
 */
export interface SingleOf<B extends BaseType> {
  readonly base: B;
  readonly kind: "single";
  readonly value: Scalars[B];
}

/**
 * A container of base type `B` and cardinality `C`, holding at least one member.
 */
export interface ContainerOf<B extends BaseType, C extends ContainerCardinality> {
  readonly base: B;
  readonly kind: C;
  readonly values: NonEmpty<Scalars[B]>;
}

/**
 * A single value of any base type.
 */
export type Single = { readonly [B in BaseType]: SingleOf<B> }[BaseType];

/**
 * A container of any base type.
 */
export type Container = {
  readonly [B in BaseType]: ContainerOf<B, "multiple"> | ContainerOf<B, "ordered">;
}[BaseType];

/**
 * One field of a record: its name and its single value.
 */
export interface RecordField {
  readonly name: string;
  readonly value: Single;
}

/**
 * A record: at least one field, by name in code-point order, each name once.
 */
export interface RecordValue {
  readonly fields: NonEmpty<RecordField>;
  readonly kind: "record";
}

/**
 * A value that is not NULL.
 */
export type Present = Container | RecordValue | Single;

/**
 * The type of a value: its cardinality and, but for a record, its base type.
 */
export type ValueType =
  | { readonly base: BaseType; readonly cardinality: "single" | ContainerCardinality }
  | { readonly cardinality: "record" };

/**
 * NULL, of the type it was declared or computed with.
 */
export interface Null {
  readonly kind: "null";
  readonly type: ValueType;
}

/**
 * A QTI value: present, or NULL of a type.
 */
export type Value = Null | Present;

/**
 * Give the type of a value.
 *
 * @param value - The value.
 * @returns Its cardinality and base type.
 */
export const valueTypeOf = (value: Value): ValueType => {
  switch (value.kind) {
    case "null": {
      return value.type;
    }
    case "record": {
      return { cardinality: "record" };
    }
    case "single":
    case "multiple":
    case "ordered": {
      return { base: value.base, cardinality: value.kind };
    }
  }
};

/**
 * Whether two value types are the same type.
 *
 * @param left - One type.
 * @param right - The other.
 * @returns Whether their cardinalities and base types agree.
 */
export const sameValueType = (left: ValueType, right: ValueType): boolean =>
  left.cardinality === "record"
    ? right.cardinality === "record"
    : right.cardinality !== "record" &&
      left.cardinality === right.cardinality &&
      left.base === right.base;

/**
 * NULL of a type.
 *
 * @param type - The type.
 * @returns The NULL.
 */
export const nullOf = (type: ValueType): Null => ({ kind: "null", type });

/**
 * The single value of a scalar.
 *
 * @param base - The base type.
 * @param value - The scalar.
 * @returns The single value.
 */
export const single = <B extends BaseType>(base: B, value: Scalars[B]): SingleOf<B> => ({
  base,
  kind: "single",
  value,
});

/**
 * The single value of a text base type, its text in NFC ({@link textOf}), or its NULL when the text
 * is empty (§2.2.2).
 *
 * @param base - `string`, `identifier` or `uri`.
 * @param text - The text, in any normalization form.
 * @returns The value.
 */
export const textValue = <B extends "identifier" | "string" | "uri">(
  base: B,
  text: string,
): Null | SingleOf<B> => {
  const value = textOf(text);

  return value === undefined
    ? nullOf({ base, cardinality: "single" })
    : { base, kind: "single", value };
};

/**
 * A container of members, or its NULL when it has none (§2.2.2).
 *
 * @param kind - `multiple` or `ordered`.
 * @param base - The members' base type.
 * @param values - The members, in order.
 * @returns The value.
 */
export const container = <B extends BaseType, C extends ContainerCardinality>(
  kind: C,
  base: B,
  values: readonly Scalars[B][],
): ContainerOf<B, C> | Null => {
  const [first, ...rest] = values;

  return first === undefined
    ? nullOf({ base, cardinality: kind })
    : { base, kind, values: [first, ...rest] };
};

/**
 * A record of fields, or the NULL record when it has none. A later field of a name replaces an
 * earlier one, and the fields are kept in code-point order of their names.
 *
 * @param fields - The fields.
 * @returns The value.
 */
export const recordOf = (fields: readonly RecordField[]): Null | RecordValue => {
  const byName = new Map<string, RecordField>();
  for (const field of fields) {
    byName.set(field.name, field);
  }

  const [first, ...rest] = [...byName.values()].toSorted((left, right) =>
    left.name < right.name ? -1 : 1,
  );

  return first === undefined
    ? nullOf({ cardinality: "record" })
    : { fields: [first, ...rest], kind: "record" };
};

/**
 * Whether two scalars of a base type are the same value, one comparison per base type.
 */
type Sameness = { readonly [B in BaseType]: (left: Scalars[B], right: Scalars[B]) => boolean };

/**
 * Numbers by `===`, so NaN matches nothing and −0 matches 0.
 *
 * @param left - One number.
 * @param right - The other.
 * @returns Whether they are equal.
 */
const sameNumber = (left: bigint | number, right: bigint | number): boolean => left === right;

/**
 * Text by its code points.
 *
 * @param left - One text.
 * @param right - The other.
 * @returns Whether they are equal.
 */
const sameText = (left: Text, right: Text): boolean => left === right;

const sameness: Sameness = {
  boolean: (left, right) => left === right,
  directedPair: (left, right) => left.source === right.source && left.target === right.target,
  duration: sameNumber,
  file: (left, right) =>
    left.digest.sha256 === right.digest.sha256 &&
    left.contentType === right.contentType &&
    left.name === right.name,
  float: sameNumber,
  identifier: sameText,
  integer: sameNumber,
  pair: (left, right) =>
    (left.first === right.first && left.second === right.second) ||
    (left.first === right.second && left.second === right.first),
  point: (left, right) => left.x === right.x && left.y === right.y,
  string: sameText,
  uri: sameText,
};

/**
 * Text framed by its length, so two framed parts never read as one.
 *
 * @param text - The text.
 * @returns It framed.
 */
const framedKey = (text: string): string => `${String(text.length)}:${text}`;

/**
 * Each base type's key of a scalar: two scalars of the base have one key exactly where
 * {@link sameness} holds them the same, and a scalar that matches nothing (a NaN) has none.
 */
type Keying = { readonly [B in BaseType]: (scalar: Scalars[B]) => string | undefined };

/**
 * A number's key: −0 the key of 0, as `===` holds them the same; a NaN, which matches nothing,
 * none.
 *
 * @param number - The number.
 * @returns Its key, or none.
 */
const numberKey = (number: number): string | undefined =>
  Number.isNaN(number) ? undefined : String(number === 0 ? 0 : number);

const keying: Keying = {
  boolean: (scalar) => (scalar ? "1" : "0"),
  directedPair: (scalar) => framedKey(scalar.source) + framedKey(scalar.target),
  duration: numberKey,
  file: (scalar) =>
    framedKey(scalar.digest.sha256) + framedKey(scalar.contentType) + framedKey(scalar.name),
  float: numberKey,
  identifier: framedKey,
  integer: (scalar) => scalar.toString(10),
  pair: (scalar) => [framedKey(scalar.first), framedKey(scalar.second)].toSorted().join(""),
  point: (scalar) => `${scalar.x.toString(10)},${scalar.y.toString(10)}`,
  string: framedKey,
  uri: framedKey,
};

/**
 * A single's key under `qti-match`'s sameness: two singles have one key exactly where
 * {@link sameSingle} holds them the same, so a bag of singles is keyed in a map rather than scanned;
 * a single that matches nothing (a NaN) has none.
 *
 * @param member - The single.
 * @returns Its key, or `undefined` where it matches nothing.
 */
export const singleKey = <B extends BaseType>(member: SingleOf<B>): string | undefined => {
  const key: Keying[B] = keying[member.base];
  const scalar = key(member.value);

  return scalar === undefined ? undefined : `${member.base}:${scalar}`;
};

/**
 * Whether two scalars of one base type are the same value, as `qti-match` compares members: numbers
 * by `===` (NaN matches nothing, −0 matches 0), a pair unordered, a file by its octets' digest,
 * content type and name.
 *
 * @param base - The base type both scalars have.
 * @param left - One scalar.
 * @param right - The other.
 * @returns Whether they are the same.
 */
export const sameScalar = <B extends BaseType>(
  base: B,
  left: Scalars[B],
  right: Scalars[B],
): boolean => {
  const same: Sameness[B] = sameness[base];

  return same(left, right);
};

/**
 * Whether a single is of a base type.
 *
 * @param member - The single.
 * @param base - The base type.
 * @returns Whether it is.
 */
const isOfBase = <B extends BaseType>(
  member: Single | SingleOf<B>,
  base: B,
): member is SingleOf<B> => member.base === base;

/**
 * Whether a single of a base type and another single are the same value.
 *
 * @param base - The first single's base type.
 * @param left - The first single.
 * @param right - The other.
 * @returns Whether the other is of the same base type and holds the same scalar.
 */
const sameOfBase = <B extends BaseType>(base: B, left: SingleOf<B>, right: Single): boolean =>
  isOfBase(right, base) && sameScalar(base, left.value, right.value);

/**
 * Whether two singles are the same value, as `qti-match` compares members: of one base type, and
 * the same scalar by {@link sameScalar}.
 *
 * @param left - One single.
 * @param right - The other.
 * @returns Whether they are the same.
 */
export const sameSingle = (left: Single, right: Single): boolean =>
  sameOfBase(left.base, left, right);

/**
 * A number identical to another: by `===`, so NaN is identical to nothing, and by `Object.is`, so
 * −0 is not 0.
 *
 * @param left - One number.
 * @param right - The other.
 * @returns Whether they are identical.
 */
const identicalNumber = (left: number, right: number): boolean =>
  left === right && Object.is(left, right);

/**
 * Each base type's identity, finer than {@link sameness} where an operator can tell two scalars
 * `qti-match` holds the same apart: a float's or a duration's −0 from its 0 (a division by it), a
 * pair's order (a custom operator reads its first and second as written).
 */
const identity: Sameness = {
  ...sameness,
  duration: identicalNumber,
  float: identicalNumber,
  pair: (left, right) => left.first === right.first && left.second === right.second,
};

/**
 * Whether a single of a base type and another single are identical.
 *
 * @param base - The first single's base type.
 * @param left - The first single.
 * @param right - The other.
 * @returns Whether the other is of the same base type and holds an identical scalar.
 */
const identicalOfBase = <B extends BaseType>(
  base: B,
  left: SingleOf<B>,
  right: Single,
): boolean => {
  if (!isOfBase(right, base)) {
    return false;
  }

  const identical: Sameness[B] = identity[base];

  return identical(left.value, right.value);
};

/**
 * Whether two singles are identical, one value to every expression that reads them, as no
 * operator can tell apart: of one base type, numbers by `===` and `Object.is` (NaN identical to
 * nothing, −0 not 0), a pair in its order, every other scalar as {@link sameScalar} compares it.
 *
 * @param left - One single.
 * @param right - The other.
 * @returns Whether they are identical.
 */
export const identicalSingle = (left: Single, right: Single): boolean =>
  identicalOfBase(left.base, left, right);

/**
 * The members of a container as singles of its base type, in order.
 *
 * @param value - The container.
 * @returns Its members.
 */
const containerSingles = (value: Container): readonly Single[] => {
  switch (value.base) {
    case "boolean": {
      return value.values.map((member) => single(value.base, member));
    }
    case "directedPair": {
      return value.values.map((member) => single(value.base, member));
    }
    case "duration": {
      return value.values.map((member) => single(value.base, member));
    }
    case "file": {
      return value.values.map((member) => single(value.base, member));
    }
    case "float": {
      return value.values.map((member) => single(value.base, member));
    }
    case "identifier": {
      return value.values.map((member) => single(value.base, member));
    }
    case "integer": {
      return value.values.map((member) => single(value.base, member));
    }
    case "pair": {
      return value.values.map((member) => single(value.base, member));
    }
    case "point": {
      return value.values.map((member) => single(value.base, member));
    }
    case "string": {
      return value.values.map((member) => single(value.base, member));
    }
    case "uri": {
      return value.values.map((member) => single(value.base, member));
    }
  }
};

/**
 * A value's members as singles, in order: a single itself, a container's members as singles of its
 * base type, none of NULL or a record.
 *
 * @param value - The value.
 * @returns Its members.
 */
export const singlesOf = (value: Value): readonly Single[] => {
  switch (value.kind) {
    case "multiple":
    case "ordered": {
      return containerSingles(value);
    }
    case "null":
    case "record": {
      return [];
    }
    case "single": {
      return [value];
    }
  }
};
