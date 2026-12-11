/**
 * The facts TimeBack's lists filter by that a document's text holds and the store does not compute
 * (lane TIMEBACK-PERF, L1b): an item's type, a test's count of item refs, its parts' JSON-copy
 * modes, an item's prompt, and a test's subject and grade. Each is the one host function its
 * writers call, the live writer and the loader alike (for a loaded row the loader states TimeBack's
 * stored column instead), each a port of what beyond-qti-2 9d08345 stored: `extractType`
 * (`qti/assessment-item.ts`), `derivedTestColumns` (`db/document-store.ts`), and the JSON copy its
 * `navigationMode=` and `submissionMode=` read (`db/list-predicates.ts`).
 *
 * @module
 */
import { folded } from "#timeback/fold.ts";

/**
 * The interaction types TimeBack names an item by, in the order it looks for them
 * (beyond-qti-2 `validInteractionTypes`).
 */
export const interactionTypes = [
  "choice",
  "text-entry",
  "extended-text",
  "inline-choice",
  "match",
  "order",
  "associate",
  "select-point",
  "graphic-order",
  "graphic-associate",
  "graphic-gap-match",
  "hotspot",
  "hottext",
  "slider",
  "drawing",
  "media",
  "upload",
  "gap-match",
  "portable-custom",
] as const;

/**
 * An item's type: the first of {@link interactionTypes} whose `qti-<type>-interaction` element the
 * item holds anywhere, else `unknown` (beyond-qti-2 `extractType`).
 *
 * @param elements - The local names of the QTI elements the item holds, in any order.
 * @returns Its type.
 */
export const itemTypeOf = (elements: ReadonlySet<string>): string =>
  interactionTypes.find((type) => elements.has(`qti-${type}-interaction`)) ?? "unknown";

/**
 * A test's count of item refs: every `qti-assessment-item-ref` with an `identifier`, nested
 * sections included, duplicates kept (beyond-qti-2 `cardinality(item_identifiers)`).
 *
 * @param refs - The identifier of each item ref the test names, in document order.
 * @returns The count.
 */
export const testItemCountOf = (refs: readonly string[]): bigint => BigInt(refs.length);

/**
 * A value of JSON as a parsed body holds it.
 */
export type Json =
  | null
  | boolean
  | number
  | string
  | readonly Json[]
  | { readonly [key: string]: Json };

/**
 * Whether a JSON value is an object, not an array.
 *
 * @param value - The value.
 * @returns Whether it is an object.
 */
const isObject = (value: unknown): value is { readonly [key: string]: Json } =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * The modes a test's body holds in its JSON copy of its parts, each distinct value once: what
 * `body @> {"qti-test-part": [{"navigationMode": v}]}` finds, each string a part object holds at
 * `navigationMode` or `submissionMode` (a body whose `qti-test-part` is no array holds none).
 *
 * @param body - The test's body.
 * @returns Its modes.
 */
export const testModesOf = (
  body: unknown,
): readonly { readonly mode: "navigation" | "submission"; readonly value: string }[] => {
  const parts = isObject(body) ? body["qti-test-part"] : undefined;
  if (!Array.isArray(parts)) {
    return [];
  }
  const objects = parts.filter(isObject);
  const valuesOf = (key: string) => [
    ...new Set(objects.flatMap((part) => (typeof part[key] === "string" ? [part[key]] : []))),
  ];

  return [
    ...valuesOf("navigationMode").map((value) => ({ mode: "navigation" as const, value })),
    ...valuesOf("submissionMode").map((value) => ({ mode: "submission" as const, value })),
  ];
};

/**
 * An item's prompt folded for the items' `search=` (`lower(body->>'qti-prompt-text') LIKE`): the
 * fold of the text TimeBack's `body->>'qti-prompt-text'` gives, which the loader reads from
 * TimeBack's own database, since `->>` gives every value but JSON `null` as its text (a number, a
 * boolean, an array or an object among them, each in jsonb's printing), and none where it gives SQL
 * `NULL`. No write of the store's makes a prompt (TimeBack's writes never did), so only a loaded
 * item holds one.
 *
 * @param text - `body->>'qti-prompt-text'` of TimeBack's row, where it is not `NULL`.
 * @returns Its fold.
 */
export const promptFoldOf = (text: string): string => folded(text);

/**
 * Whether a JSON value is a string, a number or a boolean (beyond-qti-2 `isPrimitive`).
 *
 * @param value - The value.
 * @returns Whether it is one.
 */
const isPrimitive = (value: unknown): value is string | number | boolean =>
  typeof value === "string" || typeof value === "number" || typeof value === "boolean";

/**
 * A test's subject and grade as a write carrying metadata derives them (beyond-qti-2
 * `derivedTestColumns`): the subject where `metadata.subject` is a truthy primitive, the grade
 * where `metadata.grade` is a primitive (so `""`, `0` and `false` stand), each `String` of it.
 *
 * @param metadata - The test's metadata.
 * @returns Its facets.
 */
export const metadataFacetsOf = (
  metadata: Json,
): readonly { readonly facet: "grade" | "subject"; readonly value: string }[] => {
  const subject = isObject(metadata) ? metadata["subject"] : undefined;
  const grade = isObject(metadata) ? metadata["grade"] : undefined;

  return [
    ...(isPrimitive(grade) ? [{ facet: "grade" as const, value: String(grade) }] : []),
    ...(isPrimitive(subject) && subject
      ? [{ facet: "subject" as const, value: String(subject) }]
      : []),
  ];
};
