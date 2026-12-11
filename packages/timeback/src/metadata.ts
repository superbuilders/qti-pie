/**
 * A document's metadata as Timeback stores it, the one builder every write of it uses (the item
 * writes, the bulk metadata call and the loader, QTI-service's M1): its value as RFC 8785 canonical
 * text, `DocumentMetadata.value`, and each string a list filter finds in it, `MetadataString`'s
 * rows, by the walk `#timeback/schema.ts`'s `MetadataString` states. A value Timeback cannot store
 * is refused, naming where in it and why, never stored with a row dropped.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { Result, Schema } from "effect";
import { metadataFacetsOf } from "#timeback/list-facts.ts";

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
 * The most UTF-8 bytes of a metadata value's canonical text, `MetadataJson`'s bound.
 */
export const metadataTextMaxBytes = 1_048_576;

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
 * `surrogate`, an unpaired surrogate), one grizzle refuses (`nfc`, a text not in Unicode
 * Normalization Form C), or one past a bound (`path`, `string`, `value`).
 */
export type MetadataRefusalReason = "nfc" | "nul" | "path" | "string" | "surrogate" | "value";

/**
 * A metadata value Timeback cannot store, refused whole: where in it (`at`, its keys from the root
 * joined by `.`, the root `""`) and why. Repair the value at its source; nothing of it is stored.
 */
export class MetadataRefused extends Schema.TaggedError<MetadataRefused>()("MetadataRefused", {
  at: Schema.String,
  reason: Schema.Literals(["nfc", "nul", "path", "string", "surrogate", "value"]),
}) {
  /**
   * The place and the reason, in one sentence.
   */
  override get message(): string {
    const why: Record<MetadataRefusalReason, string> = {
      nfc: "holds a text not in Unicode Normalization Form C, which the store refuses",
      nul: "holds U+0000, which PostgreSQL's jsonb refuses",
      path: `names a path of more than ${String(metadataPathMaxBytes)} UTF-8 bytes`,
      string: `holds a string of more than ${String(g.regexTextMaxBytes)} UTF-8 bytes`,
      surrogate: "holds an unpaired surrogate, which PostgreSQL's jsonb refuses",
      value: `is more than ${String(metadataTextMaxBytes)} UTF-8 bytes as canonical JSON`,
    };

    return `The metadata at "${this.at}" ${why[this.reason]}. Repair the value before writing it.`;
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
  text.includes("\u0000")
    ? "nul"
    : !text.isWellFormed()
      ? "surrogate"
      : text.normalize("NFC") !== text
        ? "nfc"
        : undefined;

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
  readonly DocumentMetadata: readonly (MetadataChange & {
    readonly strings: bigint;
    readonly value: string;
  })[];
  readonly MetadataFacet: readonly (MetadataChange & {
    readonly facet: "grade" | "subject";
    readonly value: string;
  })[];
  readonly MetadataString: readonly (MetadataChange &
    MetadataStringRow & { readonly place: bigint; readonly strings: bigint })[];
}

/**
 * The facts of a change's metadata value: its canonical text and every string a list filter finds
 * in it. `null` is a value like any other (a row whose text is `null`); a change that leaves the
 * document with no metadata writes none of these facts.
 *
 * @param change - The document's key and the change's seq.
 * @param value - The metadata value.
 * @returns The facts, or {@link MetadataRefused} for a value the store cannot hold.
 */
export const metadataFactsOf = (
  change: MetadataChange,
  value: MetadataValue,
): Result.Result<MetadataFacts, MetadataRefused> => {
  const strings = stringsOf(value);
  if (Result.isFailure(strings)) {
    return Result.fail(strings.failure);
  }
  const text = metadataTextOf(value);
  if (bytesOf(text) > metadataTextMaxBytes) {
    return Result.fail(MetadataRefused.make({ at: "", reason: "value" }));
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
