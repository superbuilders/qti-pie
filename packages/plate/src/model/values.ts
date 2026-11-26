/**
 * What plate adds to `@qti-pie/processing`'s value model, which is the one representation of a QTI
 * value and NULL plate reads: the base types a delivered item declares, a response's declaration
 * typing ({@link Declared}, {@link RecordDeclared}), the values a candidate gave an item
 * ({@link Responses}), XML's text rules a value is read and written under, and the one safe read
 * of a map of values ({@link own}).
 *
 * @module
 */
import { baseTypes, container, nullOf, single, singlesOf } from "@qti-pie/processing";
import type { BaseType, Container, ContainerCardinality, Single, Value } from "@qti-pie/processing";
import type { Writable } from "#plate/model/lexical.ts";
import { Option } from "effect";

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
 * Read an `xs:normalizedString`'s text as its value: "All occurrences of #x9 (tab), #xA (line
 * feed) and #xD (carriage return) are replaced with #x20 (space)", nothing trimmed (XML Schema 1.0
 * Part 2, §4.3.6, whiteSpace `replace`). A `qti-value` is one, a `ValueDType`, which extends
 * `xs:normalizedString` (the ASI XSD), so its text is read through this before its base type's
 * lexical reader reads it (spec reading 7): a string value holds no tab or line break, as pantry
 * stores it. It is grizzle-text's `replaced`, the one implementation crust re-exports.
 */
export { replaced as replaceXmlSpace } from "@qti-pie/crust/text.ts";

/**
 * Remove outer XML whitespace from text: space, tab, carriage return and line feed, and no other
 * character, so a no-break space stays part of the value it pads. An XSD-typed attribute value
 * sheds it before its lexical check. It is grizzle-text's `trimmed`, the one implementation crust
 * re-exports.
 */
export { trimmed as trimXmlSpace } from "@qti-pie/crust/text.ts";

/**
 * Text made only of characters XML 1.0's `Char` production admits: tab, line feed, carriage
 * return, and every code point from U+0020 up except the surrogates, U+FFFE and U+FFFF. Under the
 * `u` flag a lone surrogate is a code point of its own, so it falls outside.
 */
const xmlText = /^[\t\n\r\u{20}-\u{D7FF}\u{E000}-\u{FFFD}\u{10000}-\u{10FFFF}]*$/u;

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
 * read as a value. A map the caller does not carry holds no value by any name.
 *
 * @param values The values, by identifier: a record's template values, outcomes or defaults.
 * @param identifier The identifier.
 * @returns The value, or none when the map holds none by that name.
 */
export const own = <A extends Value>(
  values: Readonly<Record<string, A>> | undefined,
  identifier: string,
): Option.Option<A> =>
  values !== undefined && Object.hasOwn(values, identifier)
    ? Option.fromUndefinedOr(values[identifier])
    : Option.none();

/**
 * The value of a declared type that holds some singles: the first for a `single`, NULL when there
 * is none, and a container of every one for `multiple` and `ordered`, NULL when there is none
 * (§2.2.2). A single of another base type is no member of it: the singles are read under the
 * declaration, so none is.
 *
 * @param base The declared base type.
 * @param cardinality The declared cardinality.
 * @param singles The singles, in order.
 * @returns The value.
 */
export const fromSingles = (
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
      const member = value.values[at];

      return member === undefined ? undefined : single(value.base, member);
    }
    case "directedPair": {
      const member = value.values[at];

      return member === undefined ? undefined : single(value.base, member);
    }
    case "duration": {
      const member = value.values[at];

      return member === undefined ? undefined : single(value.base, member);
    }
    case "float": {
      const member = value.values[at];

      return member === undefined ? undefined : single(value.base, member);
    }
    case "identifier": {
      const member = value.values[at];

      return member === undefined ? undefined : single(value.base, member);
    }
    case "integer": {
      const member = value.values[at];

      return member === undefined ? undefined : single(value.base, member);
    }
    case "pair": {
      const member = value.values[at];

      return member === undefined ? undefined : single(value.base, member);
    }
    case "point": {
      const member = value.values[at];

      return member === undefined ? undefined : single(value.base, member);
    }
    case "string": {
      const member = value.values[at];

      return member === undefined ? undefined : single(value.base, member);
    }
    case "uri": {
      const member = value.values[at];

      return member === undefined ? undefined : single(value.base, member);
    }
    case "file": {
      return undefined;
    }
  }
};
