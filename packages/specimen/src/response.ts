/**
 * A response declaration, built from its parts: a kind writes its correct response, and its
 * mapping where its scoring maps, as children of its declaration.
 *
 * @module
 */
import type { BaseType } from "@qti-pie/processing/value.ts";
import { element, text } from "#specimen/xml.ts";

/**
 * Declare a response.
 *
 * @param identifier The response's identifier.
 * @param cardinality Its cardinality.
 * @param baseType Its base type.
 * @param parts Its children, in the XSD's order, as one list: a default value, a correct response,
 *   a mapping or an area mapping.
 * @returns The `qti-response-declaration`.
 */
export const declaration = (
  identifier: string,
  cardinality: "multiple" | "ordered" | "single",
  baseType: BaseType,
  parts: readonly string[],
): string =>
  element("qti-response-declaration", { "base-type": baseType, cardinality, identifier }, parts);

/**
 * A correct response of these values, each in its lexical form, written as the text it is.
 *
 * @param values The values, in order, as text: never markup.
 * @returns The `qti-correct-response`.
 */
export const correctResponse = (values: readonly string[]): string =>
  element(
    "qti-correct-response",
    {},
    values.map((value) => element("qti-value", {}, [text(value)])),
  );

/**
 * A mapping of these keys, each to 1, every other value to 0, and the sum bounded within the most
 * the keys give, never below 0 nor above their count (QTI 3.0.1 §5.83: the item's maximum bounds
 * it).
 *
 * @param keys The keys, each in its lexical form.
 * @returns The `qti-mapping`.
 */
export const mapping = (keys: readonly string[]): string =>
  element(
    "qti-mapping",
    { "default-value": 0, "lower-bound": 0, "upper-bound": keys.length },
    keys.map((key) => element("qti-map-entry", { "map-key": key, "mapped-value": 1 }, [])),
  );
