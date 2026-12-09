/**
 * What plate adds to `@qti-pie/processing`'s value model, which is the one representation of a QTI
 * value and NULL plate reads: the base types a delivered item declares, a response's declaration
 * typing ({@link Declared}, {@link RecordDeclared}), the values a candidate gave an item ({@link
 * Responses}), XML's character rule a value is read and written under, and the one safe read of a
 * map of values ({@link own}).
 *
 * @module
 */
import { regex } from "arkregex";
import { baseTypes, container, nullOf, single, singlesOf } from "@qti-pie/processing/value.ts";
import type {
  BaseType,
  Container,
  ContainerCardinality,
  ContainerOf,
  NonEmpty,
  Null,
  Scalars,
  Single,
  SingleOf,
  Value,
} from "@qti-pie/processing/value.ts";
import type { Writable } from "@qti-pie/processing/lexical.ts";
import { Array as Arr, Option } from "effect";

/**
 * A base type a delivered item declares: every QTI base type but `file`. No file value reaches
 * plate: the ledger's delivered scope holds no file variable and no upload interaction, so the
 * reader of a declaration's `base-type` refuses `file` as it refuses a name outside the list.
 */
export type DeliveredBaseType = Exclude<BaseType, "file">;

/**
 * The base types a delivered item declares, in processing's order ({@link baseTypes}): the list
 * every `base-type` attribute plate reads is read against.
 */
export const deliveredBaseTypes: readonly DeliveredBaseType[] = baseTypes.filter(
  (base): base is DeliveredBaseType => base !== "file",
);

/**
 * Text made only of characters XML 1.0's `Char` production admits: tab, line feed, carriage
 * return, and every code point from U+0020 up except the surrogates, U+FFFE and U+FFFF. Under the
 * `u` flag a lone surrogate is a code point of its own, so it falls outside.
 */
const xmlText = regex("^[\t\n\r\\u{20}-\\u{D7FF}\\u{E000}-\\u{FFFD}\\u{10000}-\\u{10FFFF}]*$", "u");

/**
 * Report whether XML can carry a text: whether every character of it is one XML 1.0's `Char`
 * production admits, so no document that holds it, as text or in an attribute, is ill-formed.
 *
 * A posted value, a stored value and a result's attributes are all written into XML in the end,
 * a result through crust's writer, which does not refuse the others, so the form codec, the value
 * codec and `results` check each with this on its way in.
 *
 * @example
 *   isXmlText("a\tb\n"); // true
 *   isXmlText("a\u0000b"); // false
 *
 * @param text The text.
 * @returns Whether every character is an XML `Char`: no control character other than tab, line
 *   feed and carriage return, no U+FFFE or U+FFFF, and no lone surrogate.
 * @see https://www.w3.org/TR/xml/#NT-Char
 */
export const isXmlText = (text: string): boolean => xmlText.test(text);

/**
 * The values a candidate gave an item, by response identifier: each response's value, NULL of its
 * declared type where it holds none.
 */
export type Responses = Readonly<Record<string, Value>>;

/**
 * A response of a base type as its declaration types it, which an island is handed in place of a
 * name: its identifier, its base type and its cardinality, none of its values. A module narrows
 * both to the binding it renders, so a Choice's is an `identifier` response of `single` or
 * `multiple`.
 *
 * @template B The base types it may have.
 * @template C The cardinalities it may have.
 */
export interface Declared<
  B extends DeliveredBaseType = DeliveredBaseType,
  C extends "single" | ContainerCardinality = "single" | ContainerCardinality,
> {
  readonly baseType: B;
  readonly cardinality: C;
  readonly identifier: string;
}

/**
 * A record response as its declaration types it: its identifier, and the cardinality `record`,
 * since a record has no base type of its own.
 */
export interface RecordDeclared {
  readonly cardinality: "record";
  readonly identifier: string;
}

/**
 * Give the value a map of values holds by an identifier, read from the map's own keys only.
 *
 * The values come from plain objects, which inherit `Object.prototype`, and `constructor` or
 * `toString` is a valid identifier; reading only own keys keeps an inherited member from being
 * read as a value.
 *
 * @param values The values, by identifier: a record's template values, outcomes or defaults.
 * @param identifier The identifier.
 * @returns The value, or none when the map holds none by that name.
 */
export const own = <A extends Value>(
  values: Readonly<Record<string, A>>,
  identifier: string,
): Option.Option<A> =>
  Object.hasOwn(values, identifier) ? Option.fromUndefinedOr(values[identifier]) : Option.none();

/**
 * {@link fromSingles}'s reading, over every delivered base type at once.
 *
 * @param base The declared base type.
 * @param cardinality The declared cardinality.
 * @param singles The singles, in order.
 * @returns The value.
 */
const valueOfSingles = (
  base: DeliveredBaseType,
  cardinality: "single" | ContainerCardinality,
  singles: readonly Single[],
): Value => {
  if (cardinality === "single") {
    return singles.find((member) => member.base === base) ?? nullOf({ base, cardinality });
  }

  switch (base) {
    case "boolean": {
      return container(
        cardinality,
        base,
        singles.flatMap((m) => (m.base === base ? [m.value] : [])),
      );
    }
    case "directedPair": {
      return container(
        cardinality,
        base,
        singles.flatMap((m) => (m.base === base ? [m.value] : [])),
      );
    }
    case "duration": {
      return container(
        cardinality,
        base,
        singles.flatMap((m) => (m.base === base ? [m.value] : [])),
      );
    }
    case "float": {
      return container(
        cardinality,
        base,
        singles.flatMap((m) => (m.base === base ? [m.value] : [])),
      );
    }
    case "identifier": {
      return container(
        cardinality,
        base,
        singles.flatMap((m) => (m.base === base ? [m.value] : [])),
      );
    }
    case "integer": {
      return container(
        cardinality,
        base,
        singles.flatMap((m) => (m.base === base ? [m.value] : [])),
      );
    }
    case "pair": {
      return container(
        cardinality,
        base,
        singles.flatMap((m) => (m.base === base ? [m.value] : [])),
      );
    }
    case "point": {
      return container(
        cardinality,
        base,
        singles.flatMap((m) => (m.base === base ? [m.value] : [])),
      );
    }
    case "string": {
      return container(
        cardinality,
        base,
        singles.flatMap((m) => (m.base === base ? [m.value] : [])),
      );
    }
    case "uri": {
      return container(
        cardinality,
        base,
        singles.flatMap((m) => (m.base === base ? [m.value] : [])),
      );
    }
  }
};

/**
 * The value of a declared type that holds some singles: the first for a `single`, NULL when there
 * is none, and a container of every one for `multiple` and `ordered`, NULL when there is none
 * (§2.2.2). The singles are of the declared base type by type: a caller that names one base type
 * cannot pass a single of another. One whose base type is only known as a union, a declaration
 * read at run time, is held to it here too: a single of another base type is no member.
 *
 * @template B The declared base type.
 * @param base The declared base type.
 * @param cardinality The declared cardinality.
 * @param singles The singles, in order.
 * @returns The value.
 */
export const fromSingles = <B extends DeliveredBaseType>(
  base: B,
  cardinality: "single" | ContainerCardinality,
  singles: readonly Extract<Single, { readonly base: B }>[],
): Value => valueOfSingles(base, cardinality, singles);

/**
 * A single as one plate writes: itself, or none for a file, which no delivered item holds.
 *
 * @param member The single.
 * @returns It, or none.
 */
export const writable = (member: Single): readonly Writable[] =>
  member.base === "file" ? [] : [member];

/**
 * The members of a value as singles, in order: none for NULL and for a record, whose fields are
 * no members, the value itself for a single, and each member of a container. A file has no lexical
 * form and no delivered item holds one ({@link DeliveredBaseType}), so no file is a member here:
 * each member is one plate writes.
 *
 * @param value The value.
 * @returns Its members.
 */
export const singlesIn = (value: Value): readonly Writable[] => {
  switch (value.kind) {
    case "null":
    case "record": {
      return [];
    }
    case "single": {
      return writable(value);
    }
    case "multiple":
    case "ordered": {
      return singlesOf(value).flatMap(writable);
    }
  }
};

/**
 * The single of a member a container may hold at a place: none where it holds none there.
 *
 * @param base The container's base type.
 * @param member The member at the place, if any.
 * @returns The single, or `undefined`.
 */
const memberOf = <B extends DeliveredBaseType>(
  base: B,
  member: Scalars[B] | undefined,
): SingleOf<B> | undefined => (member === undefined ? undefined : single(base, member));

/**
 * The member of a container at a place, as a single plate writes, reading that member alone, so a
 * reader that stops at a bound reads no member past it: none past the last, and none for a file,
 * which no delivered item holds.
 *
 * @param value The container.
 * @param at The place, from 0.
 * @returns The member, or `undefined`.
 */
export const singleAt = (value: Container, at: number): Writable | undefined => {
  switch (value.base) {
    case "boolean": {
      return memberOf(value.base, value.values[at]);
    }
    case "directedPair": {
      return memberOf(value.base, value.values[at]);
    }
    case "duration": {
      return memberOf(value.base, value.values[at]);
    }
    case "float": {
      return memberOf(value.base, value.values[at]);
    }
    case "identifier": {
      return memberOf(value.base, value.values[at]);
    }
    case "integer": {
      return memberOf(value.base, value.values[at]);
    }
    case "pair": {
      return memberOf(value.base, value.values[at]);
    }
    case "point": {
      return memberOf(value.base, value.values[at]);
    }
    case "string": {
      return memberOf(value.base, value.values[at]);
    }
    case "uri": {
      return memberOf(value.base, value.values[at]);
    }
    case "file": {
      return undefined;
    }
  }
};

/**
 * A container whose members are of a base type a delivered item declares: no file.
 */
export type DeliveredContainer = Exclude<
  Container,
  ContainerOf<"file", "multiple"> | ContainerOf<"file", "ordered">
>;

/**
 * A record whose fields are each of a base type a delivered item declares: no file field.
 */
export interface DeliveredRecord {
  readonly fields: NonEmpty<{ readonly name: string; readonly value: Writable }>;
  readonly kind: "record";
}

/**
 * A value of a delivered item: NULL, or a single, a container or a record of the base types it
 * declares ({@link DeliveredBaseType}), so no file anywhere in it.
 */
export type DeliveredValue = Null | Writable | DeliveredContainer | DeliveredRecord;

/**
 * Read a value as a delivered item's: itself where it holds no file, none where it does, which no
 * delivered item declares.
 *
 * @param value The value.
 * @returns The value as a {@link DeliveredValue}, none where a file stands in it.
 */
export const deliveredOf = (value: Value): Option.Option<DeliveredValue> => {
  switch (value.kind) {
    case "null": {
      return Option.some(value);
    }
    case "single":
    case "multiple":
    case "ordered": {
      return value.base === "file" ? Option.none() : Option.some(value);
    }
    case "record": {
      const fields = value.fields.flatMap(({ name, value: field }) =>
        writable(field).map((member) => ({ name, value: member })),
      );

      return Arr.isReadonlyArrayNonEmpty(fields) && fields.length === value.fields.length
        ? Option.some({ fields, kind: "record" })
        : Option.none();
    }
  }
};
