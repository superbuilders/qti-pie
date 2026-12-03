/**
 * `@qti-pie/processing/lexical.ts`: the lexical reader and writer of every base type, the entry a
 * module that reads or writes a value's text loads. It loads grizzle-text's whitespace primitives,
 * so the value model (`@qti-pie/processing/value.ts`) stays an entry that imports nothing.
 *
 * @module
 */
export type { LexicalRead, Writable } from "#processing/lexical.ts";

export { readValue, writeValue } from "#processing/lexical.ts";
