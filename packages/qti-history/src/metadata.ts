/**
 * A document's metadata as Timeback stores it, the one builder every write of it uses (the item
 * writes, the bulk metadata call and the loader, QTI-service's M1): its value exactly as its writer
 * sent it, as one canonical text, `DocumentMetadata.value` ({@link metadataTextOf}), and each
 * string a list filter finds in it, in Unicode Normalization Form C, `MetadataString`'s rows, by
 * the walk `#qti-history/schema.schema.ts`'s `MetadataString` states. The value is never normalized: a
 * string or member name sent in no NFC is spelled in the text with escapes, so the text is in NFC,
 * as every stored text must be, and reads back as the very value sent, both of two member names one
 * NFC apart among it (fate metadata-nfc-at-write, `docs/spec-readings.md`). A value Timeback cannot
 * store is refused, naming where in it and why, never stored with a row dropped.
 *
 * @module
 */
import * as gSchema from "@bjornpagen/grizzle/schema";
import { Result, Schema } from "effect";
import { nfcTextMaxBytes, regexTextMaxBytes } from "#qti-history/bounds.schema.ts";
import { metadataFacetsOf } from "#qti-history/list-facts.ts";
import type { DocumentMetadata, MetadataFacet, MetadataString } from "#qti-history/relations.schema.ts";

/**
 * A JSON value (RFC 8259), as a document's `metadata` holds one: a scalar, an array, an object or
 * `null`.
 */
export type MetadataValue =
  | null
  | boolean
  | number
  | string
  | readonly MetadataValue[]
  | { readonly [member: string]: MetadataValue };

/**
 * The most UTF-8 bytes of a metadata value's canonical text, `MetadataJson`'s bound: the most bytes
 * of a stored text PostgreSQL checks as NFC (grizzle's `nfcTextMaxBytes`, 178,956,971).
 */
export const metadataTextMaxBytes = nfcTextMaxBytes;

/**
 * The most a stored value's canonical text ({@link metadataTextOf}) grows over any JSON source
 * text of it (RFC 8259), as a fraction: 21/4, the growth of the number `1e20`, four bytes a
 * canonical text writes as its 21 digits. By the source's tokens: a number is ECMAScript's shortest
 * form, at most 25 bytes (`-0.0000012345678901234567`), so only a source number of at most four
 * bytes outgrows 25/6, and of those `1e20` most; a string's character grows at most threefold, by
 * the escape a text in no NFC is spelled with (a character of two bytes is the six of `\uXXXX`, one
 * of four the twelve of its surrogates' two), since JCS escapes only `"`, `\` and the control
 * characters, none of which a source holds unescaped, and writes each with no more bytes than any
 * escape a source spells it with; `true`, `false` and `null` are themselves; and white space, a
 * repeated member's name with its value, and each structural character never grow
 * (`#qti-history/metadata.test.ts` holds the classes over every code point, raw and escaped, and
 * every number of at most five bytes).
 */
export const canonicalGrowth = {
  denominator: "1e20".length,
  numerator: String(1e20).length,
} as const;

/**
 * The most bytes of a metadata value's JSON source that is always stored: the canonical bound over
 * {@link canonicalGrowth}, ⌊178,956,971 × 4 / 21⌋ = 34,087,042. A longer source is stored where its
 * canonical text fits, and refused as {@link MetadataTooLong} where it does not; upstream read a
 * request's body up to 50 MiB (`maxBodyBytes` of `#qti-history/source-bound.schema.ts`).
 */
export const metadataSourceBytesMax = Math.floor(
  (metadataTextMaxBytes * canonicalGrowth.denominator) / canonicalGrowth.numerator,
);

/**
 * The most UTF-8 bytes of a metadata path, `MetadataPath`'s bound.
 */
export const metadataPathMaxBytes = 1024;

/**
 * The most arrays a string a list filter finds may sit in since its last key: the filter's
 * comparison unwraps one, and its `?` one (PostgreSQL's lax mode, `jsonb_path_exists`).
 */
const stringArrayDepthMax = 2;

/**
 * The most arrays an object a list filter enters may sit in since its last key: the next key's
 * accessor unwraps one.
 */
const objectArrayDepthMax = 1;

/**
 * Why a value cannot be stored: a text PostgreSQL's `jsonb` refuses (`nul`, a U+0000, or
 * `surrogate`, an unpaired surrogate), or one past a bound (`path`, `string`).
 */
export type MetadataRefusalReason = "nul" | "path" | "string" | "surrogate";

/**
 * A metadata value Timeback cannot store, refused whole: where in it (`at`, its keys from the root
 * joined by `.`, the root `""`) and why. Repair the value at its source; nothing of it is stored.
 */
export class MetadataRefused extends Schema.TaggedError<MetadataRefused>()("MetadataRefused", {
  at: Schema.String,
  reason: Schema.Literals(["nul", "path", "string", "surrogate"]),
}) {
  /**
   * The place and the reason, in one sentence.
   */
  override get message(): string {
    const why: Record<MetadataRefusalReason, string> = {
      nul: "holds U+0000, which PostgreSQL's jsonb refuses",
      path: `names a path of more than ${String(metadataPathMaxBytes)} UTF-8 bytes`,
      string: `holds a string of more than ${String(regexTextMaxBytes)} UTF-8 bytes`,
      surrogate: "holds an unpaired surrogate, which PostgreSQL's jsonb refuses",
    };

    return `The metadata at "${this.at}" ${why[this.reason]}. Repair the value before writing it.`;
  }
}

/**
 * A metadata value whose canonical text is longer than the store holds, refused whole, with its
 * bytes, the bound, and the longest JSON source always stored. Shorten the value; nothing of it is
 * stored.
 */
export class MetadataTooLong extends Schema.TaggedError<MetadataTooLong>()("MetadataTooLong", {
  canonicalBytes: Schema.Number,
  canonicalBytesMax: Schema.Number,
  sourceBytesMax: Schema.Number,
}) {
  /**
   * The value's canonical bytes against the bound, and the source bound.
   */
  override get message(): string {
    return `The metadata is ${String(this.canonicalBytes)} UTF-8 bytes as canonical JSON, more than the ${String(this.canonicalBytesMax)} the store holds; a metadata value sent as at most ${String(this.sourceBytesMax)} bytes of JSON is always stored. Shorten the value before writing it.`;
  }
}

/**
 * A text's UTF-8 length.
 *
 * @param text - The text.
 * @returns Its bytes.
 */
const bytesOf = (text: string): number => new TextEncoder().encode(text).length;

/**
 * Why a text, a string or a member's name, cannot be stored, if it cannot.
 *
 * @param text - The text.
 * @returns The reason, or none.
 */
const textRefusal = (text: string): MetadataRefusalReason | undefined =>
  text.includes("\u0000") ? "nul" : !text.isWellFormed() ? "surrogate" : undefined;

/**
 * Whether a value is an array, told apart from an object.
 *
 * @param value - An array or an object.
 * @returns Whether it is an array.
 */
const isList = (
  value: readonly MetadataValue[] | { readonly [member: string]: MetadataValue },
): value is readonly MetadataValue[] => Array.isArray(value);

/**
 * Whether a text is in Unicode Normalization Form C (UAX #15).
 *
 * @param text - The text.
 * @returns Whether it is.
 */
const isNfc = (text: string): boolean => text.normalize("NFC") === text;

/**
 * A JSON string token with every UTF-16 code unit above U+007F written as a `\uXXXX` escape
 * (lowercase hex, as `JSON.stringify` writes a lone surrogate), so a character beyond the Basic
 * Multilingual Plane is its two surrogates' escapes: an ASCII text that RFC 8259 reads as the very
 * string the token held.
 *
 * @param token - The token, as `JSON.stringify` writes a string.
 * @returns The token in ASCII.
 */
const asciiTokenOf = (token: string): string => {
  let ascii = "";
  for (let at = 0; at < token.length; at += 1) {
    const unit = token.charCodeAt(at);
    ascii += unit < 0x80 ? token.charAt(at) : `\\u${unit.toString(16).padStart(4, "0")}`;
  }

  return ascii;
};

/**
 * A string's token in a stored text: as `JSON.stringify` writes it where that token is in NFC, and
 * in ASCII ({@link asciiTokenOf}) where it is not, so the token is in NFC either way and reads back
 * as the string sent, code point for code point. The token is tested, not the string: a string in
 * NFC can make a token in none, where an escape `JSON.stringify` writes for a control character
 * ends in a letter a combining mark after it composes with (`"\n"` then U+0301 holds `n` and
 * U+0301, which NFC composes to `ń`; Neon, PARETO-SENT r1 Q2).
 *
 * @param text - The string or member name, as sent.
 * @returns Its token.
 */
const stringTokenOf = (text: string): `"${string}` => {
  const token = JSON.stringify(text);
  // `JSON.stringify` writes a string's token from its opening quote, which the ASCII spelling keeps.
  const rest = (isNfc(token) ? token : asciiTokenOf(token)).slice(1);

  return `"${rest}`;
};

/**
 * A stored metadata text as the schema types it (`MetadataJson`): a text that leads with a JSON
 * value's first character.
 */
export type MetadataText = gSchema.CallerRow<typeof DocumentMetadata>["value"];

/**
 * A metadata value's stored text: the value exactly as its writer sent it, one spelling of it, in
 * NFC. RFC 8785's canonical text (JCS: no insignificant whitespace, each string and number as
 * ECMAScript's `JSON.stringify` writes it, §3.2.2, and each object's members sorted by their names'
 * UTF-16 code units, §3.2.3, which JavaScript's string order is), but for one spelling: a string or
 * member name whose token is in no NFC is written in ASCII, each code unit above U+007F its
 * `\uXXXX` escape ({@link stringTokenOf}). The store holds every text in NFC (grizzle) and TimeBack
 * stored and served a value as sent, normalizing nothing, so the escape keeps both. The text is in
 * NFC: it is a run of pieces, each string's token, in NFC or ASCII, and every other token, ASCII,
 * and every piece begins with an ASCII character, of canonical combining class 0 and never the
 * second of a canonical composition, so neither composition nor reordering crosses into a piece,
 * and pieces each in NFC make a text in NFC (UAX #15). `JSON.parse` of the text is the value sent,
 * every string and both of two member names one NFC apart (fate metadata-nfc-at-write). It is a
 * function of the value alone, and the value is `JSON.parse` of it, so equal values are one text
 * and a text is one value: a write compares metadata by its text. A number past a double's range
 * (`1e309`, which `JSON.parse` reads as `Infinity`) is written `null`, as the old service's reply
 * wrote it: its driver read `jsonb` with `JSON.parse`, and `JSON.stringify` writes a non-finite
 * number as `null`, so a caller never saw another value (Neon, TIMEBACK-STRUCT r3 d3c); `-0` is
 * written `0`, as PostgreSQL's `numeric` held it.
 *
 * @param value - The value as sent.
 * @returns Its stored text.
 * @see {@link https://www.rfc-editor.org/rfc/rfc8785 | RFC 8785, JSON Canonicalization Scheme}
 */
export const metadataTextOf = (value: MetadataValue): MetadataText => {
  if (typeof value === "string") {
    return stringTokenOf(value);
  }
  if (value === null) {
    return "null";
  }
  if (typeof value === "boolean") {
    return value ? "true" : "false";
  }
  if (typeof value === "number") {
    // A finite number's token is `JSON.stringify`'s, which is its `toString` (ECMAScript's
    // Number::toString); a non-finite one is `null`, as `JSON.stringify` writes it.
    return Number.isFinite(value) ? `${value}` : "null";
  }
  if (isList(value)) {
    return `[${value.map(metadataTextOf).join(",")}]`;
  }

  return `{${Object.keys(value)
    .toSorted((a, b) => (a < b ? -1 : a > b ? 1 : 0))
    .map((member) => `${stringTokenOf(member)}:${metadataTextOf(value[member] ?? null)}`)
    .join(",")}}`;
};

/**
 * A string a list filter finds, by its path: `MetadataString`'s fields of one row.
 */
export interface MetadataStringRow {
  readonly depth: bigint;
  readonly path: string;
  readonly value: string;
}

/**
 * Every string a list filter finds in a value, a set, each by its keys from the root, every key and
 * string in NFC, as the store holds every text and as a filter's bound, a text parameter, always
 * is: walking from the root with an array depth each key resets to 0, a string is a row at the
 * keys walked where its array depth is at most 2; an array is entered while the depth is below 2;
 * an object's members while it is at most 1; a member whose name holds a `.` is on no path a filter
 * names, so its subtree is skipped. Two members whose names have one NFC are both walked, under
 * that one path, so a filter finds the strings of both (fate metadata-nfc-at-write). Every text met
 * on the way, each string and each member's name walked or not, is checked as sent, so a value is
 * refused wherever it holds a text the store cannot hold.
 *
 * @param value - The value as sent.
 * @returns The rows, or the refusal.
 */
const stringsOf = (value: MetadataValue): Result.Result<MetadataStringRow[], MetadataRefused> => {
  const rows = new Map<string, MetadataStringRow>();
  const refusal = (at: readonly string[], reason: MetadataRefusalReason) =>
    Result.fail(MetadataRefused.make({ at: at.join("."), reason }));
  const walk = (
    node: MetadataValue,
    keys: readonly string[],
    arrays: number,
    walked: boolean,
  ): Result.Result<void, MetadataRefused> => {
    if (typeof node === "string") {
      const why = textRefusal(node);
      if (why !== undefined) {
        return refusal(keys, why);
      }
      const stored = node.normalize("NFC");
      if (bytesOf(stored) > regexTextMaxBytes) {
        return refusal(keys, "string");
      }
      if (walked && arrays <= stringArrayDepthMax) {
        const path = keys.join(".");
        rows.set(JSON.stringify([keys.length, path, stored]), {
          depth: BigInt(keys.length),
          path,
          value: stored,
        });
      }

      return Result.void;
    }
    if (node === null || typeof node !== "object") {
      return Result.void;
    }
    if (isList(node)) {
      for (const element of node) {
        const done = walk(element, keys, arrays + 1, walked && arrays < stringArrayDepthMax);
        if (Result.isFailure(done)) {
          return done;
        }
      }

      return Result.void;
    }
    for (const [member, each] of Object.entries(node)) {
      const why = textRefusal(member);
      if (why !== undefined) {
        return refusal([...keys, member], why);
      }
      const at = [...keys, member.normalize("NFC")];
      const named = walked && arrays <= objectArrayDepthMax && !member.includes(".");
      if (named && bytesOf(at.join(".")) > metadataPathMaxBytes) {
        return refusal(at, "path");
      }
      const done = walk(each, at, 0, named);
      if (Result.isFailure(done)) {
        return done;
      }
    }

    return Result.void;
  };
  const walked = walk(value, [], 0, true);

  return Result.isFailure(walked)
    ? Result.fail(walked.failure)
    : Result.succeed([...rows.values()]);
};

/**
 * A document's key and the change that writes its metadata.
 */
export interface MetadataChange {
  readonly identifier: string;
  readonly kind: "item" | "stimulus" | "test";
  readonly seq: bigint;
}

/**
 * The facts a change's metadata value is stored as: its `DocumentMetadata` row with its count of
 * strings, and its `MetadataString` rows, each placed below that count, each at the change's key
 * and seq, as a ChangeSet inserts them.
 */
export interface MetadataFacts {
  readonly DocumentMetadata: readonly gSchema.CallerRow<typeof DocumentMetadata>[];
  readonly MetadataFacet: readonly gSchema.CallerRow<typeof MetadataFacet>[];
  readonly MetadataString: readonly gSchema.CallerRow<typeof MetadataString>[];
}

/**
 * The facts of a change's metadata value: the value as sent, as its stored text
 * ({@link metadataTextOf}), and every string a list filter finds in it, and a test's subject and
 * grade, each in NFC, as the store holds every text. `null` is a value like any other (a row whose
 * text is `null`); a change that leaves the document with no metadata writes none of these facts.
 * Every write of metadata builds its facts here, the loader's and the live PUT's alike.
 *
 * @param change - The document's key and the change's seq.
 * @param sent - The metadata value as its writer sent it.
 * @returns The facts, {@link MetadataRefused} for a value holding a text the store cannot hold, or
 *   {@link MetadataTooLong} for one whose stored text is past the store's bound.
 */
export const metadataFactsOf = (
  change: MetadataChange,
  sent: MetadataValue,
): Result.Result<MetadataFacts, MetadataRefused | MetadataTooLong> => {
  const strings = stringsOf(sent);
  if (Result.isFailure(strings)) {
    return Result.fail(strings.failure);
  }
  const text = metadataTextOf(sent);
  const canonicalBytes = bytesOf(text);
  if (canonicalBytes > metadataTextMaxBytes) {
    return Result.fail(
      MetadataTooLong.make({
        canonicalBytes,
        canonicalBytesMax: metadataTextMaxBytes,
        sourceBytesMax: metadataSourceBytesMax,
      }),
    );
  }

  const count = BigInt(strings.success.length);

  return Result.succeed({
    DocumentMetadata: [{ ...change, strings: count, value: text }],
    MetadataFacet:
      change.kind === "test"
        ? metadataFacetsOf(sent).map((facet) => ({
            ...change,
            ...facet,
            value: facet.value.normalize("NFC"),
          }))
        : [],
    MetadataString: strings.success.map((row, place) => ({
      ...change,
      ...row,
      place: BigInt(place),
      strings: count,
    })),
  });
};
