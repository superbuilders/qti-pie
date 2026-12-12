/**
 * A document's metadata as Timeback stores it, the one builder every write of it uses (the item
 * writes, the bulk metadata call and the loader, QTI-service's M1): its value as RFC 8785 canonical
 * text, `DocumentMetadata.value`, and each string a list filter finds in it, `MetadataString`'s
 * rows, by the walk `#timeback/schema.ts`'s `MetadataString` states. Every string and member name
 * is stored in Unicode Normalization Form C, normalized here and nowhere else ({@link
 * metadataNfcOf}, fate metadata-nfc-at-write, `docs/spec-readings.md`). A value Timeback cannot
 * store is refused, naming where in it and why, never stored with a row dropped.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { Result, Schema } from "effect";
import { metadataFacetsOf } from "#timeback/list-facts.ts";
import type { DocumentMetadata, MetadataFacet, MetadataString } from "#timeback/schema.ts";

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
export const metadataTextMaxBytes = g.nfcTextMaxBytes;

/**
 * The most a stored value's canonical text, the RFC 8785 text of its NFC ({@link metadataNfcOf}),
 * grows over any JSON source text of it (RFC 8259), as a fraction: 21/4, the growth of the number
 * `1e20`, four bytes a canonical text writes as its 21 digits. By the source's tokens: a number is
 * ECMAScript's shortest form, at most 25 bytes (`-0.0000012345678901234567`), so only a source
 * number of at most four bytes outgrows 25/6, and of those `1e20` most; a string's character grows
 * at most threefold, by NFC alone (U+1D160, four bytes, is three characters of four in NFC, the
 * most UAX #15 lets NFC lengthen a text), since JCS escapes only `"`, `\` and the control
 * characters, none of which a source holds unescaped, and writes each with no more bytes than any
 * escape a source spells it with; `true`, `false` and `null` are themselves; and white space, a
 * repeated member's name with its value, and each structural character never grow
 * (`#timeback/metadata.test.ts` holds the classes over every code point, raw and escaped, and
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
 * request's body up to 50 MiB (`maxBodyBytes` of `#timeback/source-bound.ts`).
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
      string: `holds a string of more than ${String(g.regexTextMaxBytes)} UTF-8 bytes`,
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
 * A metadata value one of whose objects holds two member names that differ and have one
 * Normalization Form C, `name`, which the store, holding every name in NFC, would make one member:
 * refused whole, where the object is (`at`, its keys from the root joined by `.`, the root `""`).
 * TimeBack stored both members; rename one of them before writing the value (fate
 * metadata-nfc-at-write).
 */
export class MetadataNamesCollide extends Schema.TaggedError<MetadataNamesCollide>()(
  "MetadataNamesCollide",
  { at: Schema.String, name: Schema.String },
) {
  /**
   * The object and the name its members share in NFC.
   */
  override get message(): string {
    return `The metadata at "${this.at}" holds two member names whose Unicode Normalization Form C is "${this.name}", which the store would make one member. Rename one of them before writing the value.`;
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
 * A metadata value with every string and every member name in Unicode Normalization Form C (UAX
 * #15), as the store holds every text: the one normalization of metadata, which every write's facts
 * pass through ({@link metadataFactsOf}), the loader's and the live PUT's alike. A text already in
 * NFC is itself, so a value of no other text is returned as it is written; a text in another form
 * becomes its canonically equivalent NFC. An object two of whose member names have one NFC is
 * refused ({@link MetadataNamesCollide}), never merged.
 *
 * @param value - The value as its writer sent it.
 * @returns The value in NFC, or the collision.
 */
export const metadataNfcOf = (
  value: MetadataValue,
): Result.Result<MetadataValue, MetadataNamesCollide> => {
  const nfcOf = (
    node: MetadataValue,
    keys: readonly string[],
  ): Result.Result<MetadataValue, MetadataNamesCollide> => {
    if (typeof node === "string") {
      return Result.succeed(node.normalize("NFC"));
    }
    if (node === null || typeof node !== "object") {
      return Result.succeed(node);
    }
    if (isList(node)) {
      const elements: MetadataValue[] = [];
      for (const element of node) {
        const done = nfcOf(element, keys);
        if (Result.isFailure(done)) {
          return done;
        }
        elements.push(done.success);
      }

      return Result.succeed(elements);
    }
    const members = new Map<string, MetadataValue>();
    for (const [member, each] of Object.entries(node)) {
      const name = member.normalize("NFC");
      if (members.has(name)) {
        return Result.fail(MetadataNamesCollide.make({ at: keys.join("."), name }));
      }
      const done = nfcOf(each, [...keys, name]);
      if (Result.isFailure(done)) {
        return done;
      }
      members.set(name, done.success);
    }

    return Result.succeed(Object.fromEntries(members));
  };

  return nfcOf(value, []);
};

/**
 * A value's RFC 8785 canonical text (JCS): no insignificant whitespace, each string and number as
 * ECMAScript's `JSON.stringify` writes it (§3.2.2), and each object's members sorted by their
 * names' UTF-16 code units (§3.2.3), which JavaScript's string order is. A number past a double's
 * range (`1e309`, which `JSON.parse` reads as `Infinity`) is written `null`, as the old service's
 * reply wrote it: its driver read `jsonb` with `JSON.parse`, and `JSON.stringify` writes a
 * non-finite number as `null`, so a caller never saw another value (Neon, TIMEBACK-STRUCT r3 d3c).
 *
 * @param value - The value.
 * @returns Its canonical text.
 * @see {@link https://www.rfc-editor.org/rfc/rfc8785 | RFC 8785, JSON Canonicalization Scheme}
 */
export const metadataTextOf = (value: MetadataValue): string => {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (isList(value)) {
    return `[${value.map(metadataTextOf).join(",")}]`;
  }

  return `{${Object.keys(value)
    .toSorted((a, b) => (a < b ? -1 : a > b ? 1 : 0))
    .map((member) => `${JSON.stringify(member)}:${metadataTextOf(value[member] ?? null)}`)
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
 * Every string a list filter finds in a value, a set, each by its keys from the root: walking from
 * the root with an array depth each key resets to 0, a string is a row at the keys walked where its
 * array depth is at most 2; an array is entered while the depth is below 2; an object's members
 * while it is at most 1; a member whose name holds a `.` is on no path a filter names, so its
 * subtree is skipped. Every text met on the way, each string and each member's name walked or not,
 * is checked, so a value is refused wherever it holds a text the store cannot hold.
 *
 * @param value - The value.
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
      if (bytesOf(node) > g.regexTextMaxBytes) {
        return refusal(keys, "string");
      }
      if (walked && arrays <= stringArrayDepthMax) {
        const path = keys.join(".");
        rows.set(JSON.stringify([keys.length, path, node]), {
          depth: BigInt(keys.length),
          path,
          value: node,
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
      const at = [...keys, member];
      const why = textRefusal(member);
      if (why !== undefined) {
        return refusal(at, why);
      }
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
  readonly DocumentMetadata: readonly g.Addition<typeof DocumentMetadata>[];
  readonly MetadataFacet: readonly g.Addition<typeof MetadataFacet>[];
  readonly MetadataString: readonly g.Addition<typeof MetadataString>[];
}

/**
 * The facts of a change's metadata value: its canonical text and every string a list filter finds
 * in it, of the value in NFC ({@link metadataNfcOf}). `null` is a value like any other (a row whose
 * text is `null`); a change that leaves the document with no metadata writes none of these facts.
 * Every write of metadata builds its facts here, the loader's and the live PUT's alike.
 *
 * @param change - The document's key and the change's seq.
 * @param sent - The metadata value as its writer sent it.
 * @returns The facts, {@link MetadataNamesCollide} for a value two of whose member names one
 *   object holds have one NFC, {@link MetadataRefused} for a value holding a text the store cannot
 *   hold, or {@link MetadataTooLong} for one whose canonical text is past the store's bound.
 */
export const metadataFactsOf = (
  change: MetadataChange,
  sent: MetadataValue,
): Result.Result<MetadataFacts, MetadataNamesCollide | MetadataRefused | MetadataTooLong> => {
  const normal = metadataNfcOf(sent);
  if (Result.isFailure(normal)) {
    return Result.fail(normal.failure);
  }
  const value = normal.success;
  const strings = stringsOf(value);
  if (Result.isFailure(strings)) {
    return Result.fail(strings.failure);
  }
  const text = metadataTextOf(value);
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
        ? metadataFacetsOf(value).map((facet) => ({ ...change, ...facet }))
        : [],
    MetadataString: strings.success.map((row, place) => ({
      ...change,
      ...row,
      place: BigInt(place),
      strings: count,
    })),
  });
};
