/**
 * `@qti-pie/processing/lexical.ts`: the lexical reader and writer of every base type, the entry a
 * module that reads or writes a value's text loads. It loads grizzle-text's whitespace primitives,
 * so the value model (`@qti-pie/processing/value.ts`) stays an entry that imports nothing. Beside
 * `readValue`, which reads any base type into a value, it gives the readers `readValue` reads an
 * integer and a float through, so a reader that knows its base type gets the integer or the double
 * itself and never narrows a value back to it.
 *
 * @module
 */
export type { LexicalRead, Writable } from "#processing/lexical.ts";

export {
  readDouble,
  readInteger,
  readTypedAttribute,
  readTypedText,
  readValue,
  writeValue,
} from "#processing/lexical.ts";
