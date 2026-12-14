/**
 * What the planning budget keeps in files and reads back: a JSON value, or JSON lines of records,
 * each written and read by its kind's one codec, so a file read is decoded once, here, into its
 * kind, and every failure to read or write one is a {@link StoreFailed}.
 *
 * @module
 */
import { appendFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Effect, Result, Schema } from "effect";

/**
 * A file the planning budget could not read, could not decode as the kind it keeps there, or could
 * not write.
 */
export class StoreFailed extends Schema.TaggedError<StoreFailed>()("StoreFailed", {
  detail: Schema.String,
  rule: Schema.Literals(["read", "record", "write"]),
}) {
  /**
   * What failed, and what repairs it.
   */
  override get message(): string {
    return `A planning budget file failed (${this.rule}): ${this.detail}. ${repairs[this.rule]}`;
  }
}

/**
 * What repairs each failure.
 */
const repairs = {
  read: "Name a file or folder that exists and that this user can read.",
  record:
    "The file was not written by this version of the planning budget, or was edited; run the check again to write it anew.",
  write: "Name a file in a folder this user can write.",
} as const;

/**
 * A file's text.
 *
 * @param file - The file.
 * @returns Its text; refused where it cannot be read.
 */
export const textIn = (file: string): Effect.Effect<string, StoreFailed> =>
  Effect.try({
    catch: (cause) => new StoreFailed({ detail: `${file}: ${String(cause)}`, rule: "read" }),
    try: () => readFileSync(file, "utf-8"),
  });

/**
 * One JSON text decoded as its kind.
 *
 * @param schema - The kind's codec.
 * @param text - The text.
 * @param where - Where the text is, for the refusal.
 * @returns The value; refused where the text is not one of the kind.
 */
const decodedIn = <A, I>(
  schema: Schema.Codec<A, I>,
  text: string,
  where: string,
): Result.Result<A, StoreFailed> =>
  Result.mapError(
    Schema.decodeUnknownResult(Schema.fromJsonString(schema))(text),
    (error) => new StoreFailed({ detail: `${where}: ${error.message}`, rule: "record" }),
  );

/**
 * A file's one JSON value, as its kind.
 *
 * @param schema - The kind's codec.
 * @param file - The file.
 * @returns The value.
 */
export const storedIn = <A, I>(
  schema: Schema.Codec<A, I>,
  file: string,
): Effect.Effect<A, StoreFailed> =>
  Effect.flatMap(textIn(file), (text) => Effect.fromResult(decodedIn(schema, text, file)));

/**
 * A file's JSON lines, each a record of its kind; a blank line holds none.
 *
 * @param schema - The kind's codec.
 * @param file - The file.
 * @returns The records, in the file's order.
 */
export const storedLinesIn = <A, I>(
  schema: Schema.Codec<A, I>,
  file: string,
): Effect.Effect<readonly A[], StoreFailed> =>
  Effect.flatMap(textIn(file), (text) =>
    Effect.fromResult(
      Result.all(
        text
          .split("\n")
          .map((line, at) => ({ line, number: at + 1 }))
          .filter(({ line }) => line.trim() !== "")
          .map(({ line, number }) => decodedIn(schema, line, `${file} line ${String(number)}`)),
      ),
    ),
  );

/**
 * A value of a kind as the JSON its codec writes.
 *
 * @param schema - The kind's codec.
 * @param value - The value.
 * @param space - The JSON's indentation, none for one line.
 * @returns The JSON.
 */
const jsonOf = <A, I>(schema: Schema.Codec<A, I>, value: A, space: number): string =>
  Schema.encodeSync(Schema.fromJsonString(schema, { space }))(value);

/**
 * A file's text, written whole.
 *
 * @param file - The file.
 * @param text - The text.
 * @returns Completes once it is written; refused where it cannot be.
 */
export const writeText = (file: string, text: string): Effect.Effect<void, StoreFailed> =>
  Effect.try({
    catch: (cause) => new StoreFailed({ detail: `${file}: ${String(cause)}`, rule: "write" }),
    try: () => {
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, text);
    },
  });

/**
 * A value kept as a file's one JSON value, written whole, indented for a reader.
 *
 * @param schema - The kind's codec.
 * @param file - The file.
 * @param value - The value.
 * @returns Completes once it is written.
 */
export const store = <A, I>(
  schema: Schema.Codec<A, I>,
  file: string,
  value: A,
): Effect.Effect<void, StoreFailed> => writeText(file, `${jsonOf(schema, value, 2)}\n`);

/**
 * A record appended to a file as one JSON line.
 *
 * @param schema - The kind's codec.
 * @param file - The file.
 * @param value - The record.
 * @returns Completes once it is appended.
 */
export const storeLine = <A, I>(
  schema: Schema.Codec<A, I>,
  file: string,
  value: A,
): Effect.Effect<void, StoreFailed> =>
  Effect.try({
    catch: (cause) => new StoreFailed({ detail: `${file}: ${String(cause)}`, rule: "write" }),
    try: () => {
      appendFileSync(file, `${jsonOf(schema, value, 0)}\n`);
    },
  });

/**
 * The names of a folder's files that end in a suffix, in order of name.
 *
 * @param folder - The folder.
 * @param suffix - The suffix.
 * @returns The names; refused where the folder cannot be read.
 */
export const namesIn = (
  folder: string,
  suffix: string,
): Effect.Effect<readonly string[], StoreFailed> =>
  Effect.try({
    catch: (cause) => new StoreFailed({ detail: `${folder}: ${String(cause)}`, rule: "read" }),
    try: () =>
      readdirSync(folder)
        .filter((name) => name.endsWith(suffix))
        .toSorted(),
  });
