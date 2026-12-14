/**
 * A JSON value with each object's members in their order, for a test whose contract is a text
 * `JSON.stringify` writes: two values whose ordered forms are deeply equal write one text, so a
 * test compares the values themselves, member order included, never their text.
 *
 * @module
 */
import { Schema } from "effect";
import type { MetadataValue } from "#qti-history/metadata.ts";

/**
 * A JSON value with every object as its members in order.
 */
export type Ordered =
  | null
  | boolean
  | number
  | string
  | { readonly list: readonly Ordered[] }
  | { readonly members: readonly (readonly [string, Ordered])[] };

/**
 * Tell a list from an object.
 *
 * @param value - A list or an object.
 * @returns Whether it is a list.
 */
const isList = (
  value: readonly MetadataValue[] | { readonly [member: string]: MetadataValue },
): value is readonly MetadataValue[] => Array.isArray(value);

/**
 * Decode a JSON text.
 */
const decodeJson = Schema.decodeSync(Schema.fromJsonString(Schema.Json));

/**
 * Give a JSON value's ordered form: each list its items, each object its members in the order it
 * holds them, the order `JSON.stringify` writes them in.
 *
 * @param value - The value.
 * @returns Its ordered form.
 */
export const orderedOf = (value: MetadataValue): Ordered => {
  if (value === null || typeof value !== "object") {
    return value;
  }
  if (isList(value)) {
    return { list: value.map(orderedOf) };
  }
  return {
    members: Object.entries(value).map(([name, each]) => [name, orderedOf(each)] as const),
  };
};

/**
 * Read a JSON text a recording holds as its ordered form.
 *
 * @param text - The JSON text.
 * @returns Its ordered form.
 */
export const orderedOfText = (text: string): Ordered => orderedOf(decodeJson(text));
