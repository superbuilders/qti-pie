/**
 * The rules the check ETL runs on one record, and nothing else: its boundary (an identifier the
 * test column admits, metadata admitted into plate's `StoredValue` sum, a document crust reads) and
 * plate's check registry over it. Every verdict, row and word a check writes is decided here, so
 * this module's closure is what the registry version digests (`#checks/registry.generate.ts`); the
 * pull's facts, its keys and their hashing are `#checks/pull.ts`'s, outside it.
 *
 * @module
 */
import { readXml } from "@qti-pie/crust/read.ts";
import type { CheckId, CheckRow, Unreadable } from "@qti-pie/plate/alpha/checks";
import { checkRowsOf, checksRunOn, recordReadableRowOf } from "@qti-pie/plate/alpha/checks";
import type { GateGrade } from "@qti-pie/plate/alpha/mastery-gate";
import type {
  CustomKeyPlace,
  CustomRecordKey,
  RecordCustomKeys,
  StoredValue,
} from "@qti-pie/plate/alpha/record-keys";
import {
  customKeyPlaces,
  customKeysPresentOf,
  customRecordKeys,
} from "@qti-pie/plate/alpha/record-keys";
import { gateGradeOfStoreCode, gateGrades } from "@qti-pie/plate/alpha/mastery-gate";
import { regex } from "arkregex";
import { Array as Arr, Brand, Effect, Option, Schema } from "effect";
import { identifierMaxBytes, identifierPattern } from "#checks/identifier.ts";

/**
 * A record as a host read it, before the boundary: its identifier as written, its test document's
 * bytes as stored (a store's text is its UTF-8), its record's metadata, none where the record holds
 * none, and its record's own fields: every top-level field of the stored record but its metadata
 * and its document, required, so a host that forgets them is a type error rather than a record
 * whose own custom keys go unread; `{}` only where the record holds no other field.
 */
export interface RecordRead {
  readonly document: Uint8Array;
  readonly fields: Readonly<Record<string, Schema.Json>>;
  readonly metadata: Option.Option<Schema.Json>;
  readonly test: string;
}

/**
 * A test identifier the test column holds (`#checks/identifier.ts`), minted only by
 * {@link identifierOf}.
 */
export type TestIdentifier = Brand.Branded<string, "TestIdentifier">;

/**
 * Brands a text {@link identifierOf} admitted.
 */
const testIdentifier = Brand.nominal<TestIdentifier>();

/**
 * A record's metadata, read once at the boundary: none, a JSON object, or a JSON value that is no
 * object, which `record-readable` refuses.
 */
type RecordMetadata =
  | { readonly kind: "none" }
  | { readonly kind: "not-object"; readonly value: Schema.Json }
  | { readonly kind: "object"; readonly object: Readonly<Record<string, Schema.Json>> };

/**
 * A record whose identifier the test column holds, read at the boundary: what the checks and the
 * subject's digest read, and nothing they would have to read again.
 */
export interface SubjectRecord {
  readonly document: Uint8Array;
  readonly fields: Readonly<Record<string, Schema.Json>>;
  readonly metadata: RecordMetadata;
  readonly test: TestIdentifier;
}

/**
 * An admitted identifier's characters.
 */
const admittedCharacters = regex(identifierPattern);

/**
 * A JSON object.
 */
const JsonObject = Schema.Record(Schema.String, Schema.Json);

/**
 * A text's UTF-8.
 */
export const utf8 = (text: string): Uint8Array<ArrayBuffer> => new TextEncoder().encode(text);

/**
 * Two texts in code point order: the first code point that differs decides, else the shorter.
 */
const byCodePoint = (left: string, right: string): number => {
  const a = Array.from(left, (character) => character.codePointAt(0) ?? 0);
  const b = Array.from(right, (character) => character.codePointAt(0) ?? 0);
  const differs = a.findIndex((point, index) => point !== b[index]);

  if (differs === -1) {
    return a.length - b.length;
  }

  return differs >= b.length ? 1 : (a[differs] ?? 0) - (b[differs] ?? 0);
};

/**
 * A JSON value's canonical text: every object's keys sorted by code point, no whitespace, so two
 * equal values are one text.
 */
export const canonicalOf = (value: Schema.Json): string => {
  if (Schema.is(Schema.Array(Schema.Json))(value)) {
    return `[${value.map(canonicalOf).join(",")}]`;
  }

  if (value !== null && Schema.is(JsonObject)(value)) {
    return `{${Object.entries(value)
      .toSorted(([left], [right]) => byCodePoint(left, right))
      .map(([key, member]) => `${JSON.stringify(key)}:${canonicalOf(member)}`)
      .join(",")}}`;
  }

  return JSON.stringify(value);
};

/**
 * A tuple of custom keys that names every key the checks read, which the type refuses otherwise.
 */
const everyKey = <const Keys extends readonly CustomRecordKey[]>(
  keys: Keys & ([Exclude<CustomRecordKey, Keys[number]>] extends [never] ? unknown : never),
): Keys => keys;

/**
 * Every custom key the checks read, plate's `customRecordKeys`, held by the type to exactly its
 * `CustomRecordKey`s: what of a record is checked, in each place plate reads it (its metadata
 * object and its own fields), which the subject's digest projects by.
 */
const recordMetadataKeys = everyKey(customRecordKeys);

/**
 * The read keys present in an object, canonical.
 */
const projectionOf = (object: Readonly<Record<string, Schema.Json>>): string =>
  canonicalOf(
    Object.fromEntries(
      recordMetadataKeys.flatMap((key) => {
        const value = object[key];

        return value === undefined ? [] : [[key, value] as const];
      }),
    ),
  );

/**
 * A record's metadata as the digest reads it: its object's read keys, the whole value where it is
 * no object, `{}` where it holds none.
 */
const metadataTextOf = (metadata: RecordMetadata): string => {
  switch (metadata.kind) {
    case "none": {
      return "{}";
    }
    case "not-object": {
      return canonicalOf(metadata.value);
    }
    case "object": {
      return projectionOf(metadata.object);
    }
  }
};

/**
 * What of a record the checks read, as canonical text: for each of plate's places, its metadata
 * object's read keys (the whole value where it is no object; `{}` where it holds none) and its own
 * fields' read keys (`{}` where the host reads none).
 */
export const readKeysOf = (record: Pick<SubjectRecord, "fields" | "metadata">): string => {
  const places: Readonly<Record<CustomKeyPlace, string>> = {
    metadata: metadataTextOf(record.metadata),
    record: projectionOf(record.fields),
  };

  return `{${customKeyPlaces.map((place) => `${JSON.stringify(place)}:${places[place]}`).join(",")}}`;
};

/**
 * A metadata value as stored, admitted once: absent, a string, or any other JSON value as its
 * canonical text, the one the subject's digest reads, so two records of one digest store one value.
 */
const storedValueOf = (
  metadata: Readonly<Record<string, Schema.Json>>,
  key: string,
): StoredValue => {
  const value = metadata[key];

  if (value === undefined) {
    return { kind: "absent" };
  }

  return Schema.is(Schema.String)(value)
    ? { kind: "text", text: value }
    : { json: canonicalOf(value), kind: "json" };
};

/**
 * One place's custom keys, each as stored.
 */
const placeKeysOf = (
  object: Readonly<Record<string, Schema.Json>>,
): Readonly<Record<CustomRecordKey, StoredValue>> => ({
  navigation: storedValueOf(object, "navigation"),
  notepad: storedValueOf(object, "notepad"),
  resume: storedValueOf(object, "resume"),
  toolsEnabled: storedValueOf(object, "toolsEnabled"),
});

/**
 * A record's custom keys the checks read, in each of plate's places: its metadata object's and its
 * own fields'.
 */
const recordKeysOf = (
  metadata: Readonly<Record<string, Schema.Json>>,
  fields: Readonly<Record<string, Schema.Json>>,
): RecordCustomKeys => ({ metadata: placeKeysOf(metadata), record: placeKeysOf(fields) });

/**
 * A declared grade, admitted: metis's name ({@link gateGrades}), or the store's code read through
 * plate's one table; none for neither.
 */
export const declaredGradeOf = (text: string): Option.Option<GateGrade> =>
  Schema.is(Schema.Literals(gateGrades))(text)
    ? Option.some(text)
    : Option.fromUndefinedOr(gateGradeOfStoreCode(text));

/**
 * An identifier the test column holds, branded; none where it is empty, of other characters or
 * longer than the column. Why the column refuses one is the database's to say (`RefusedRecord`'s
 * generated `reason`), never computed here.
 */
export const identifierOf = (test: string): Option.Option<TestIdentifier> =>
  admittedCharacters.test(test) && utf8(test).length <= identifierMaxBytes
    ? Option.some(testIdentifier(test))
    : Option.none();

/**
 * A record's metadata, read once: none, an object, or a value that is no object.
 */
export const metadataOf = (metadata: Option.Option<Schema.Json>): RecordMetadata =>
  Option.match(metadata, {
    onNone: () => ({ kind: "none" }),
    onSome: (value) =>
      value !== null && Schema.is(JsonObject)(value)
        ? { kind: "object", object: value }
        : { kind: "not-object", value },
  });

/**
 * A record's checks run and their rows.
 */
export interface Checked {
  readonly ran: readonly CheckId[];
  readonly rows: readonly CheckRow[];
}

/**
 * A record's metadata as plate's checks read its custom keys: its object, `{}` where it holds none.
 */
const metadataObjectOf = (
  metadata: Exclude<RecordMetadata, { readonly kind: "not-object" }>,
): Readonly<Record<string, Schema.Json>> => (metadata.kind === "object" ? metadata.object : {});

/**
 * Each custom key whose text holds U+0000, which no row's why can quote, since no PostgreSQL text
 * holds it, at its place.
 */
const nulKeysOf = (keys: RecordCustomKeys): readonly Unreadable[] =>
  customKeysPresentOf(keys).flatMap(({ key, place, stored }) =>
    stored.kind === "text" && stored.text.includes("\u0000")
      ? [{ code: "custom-key-holds-nul", key, place } as const]
      : [],
  );

/**
 * A subject checked: its document parsed by crust and plate's checks run; or refused by
 * `record-readable` with its reasons: metadata that is no object, each custom key whose text holds
 * U+0000, or a document crust cannot read.
 */
export const checkedOf = (record: SubjectRecord, grade: Option.Option<GateGrade>) =>
  Effect.gen(function* checkRecord() {
    const refusedAs = (unreadable: Arr.NonEmptyReadonlyArray<Unreadable>): Checked => ({
      ran: ["record-readable"],
      rows: unreadable.map((reason) => recordReadableRowOf(record.test, reason)),
    });
    const { metadata } = record;

    if (metadata.kind === "not-object") {
      return refusedAs([{ code: "metadata-not-object", json: canonicalOf(metadata.value) }]);
    }

    const keys = recordKeysOf(metadataObjectOf(metadata), record.fields);
    const nul = nulKeysOf(keys);

    if (Arr.isReadonlyArrayNonEmpty(nul)) {
      return refusedAs(nul);
    }

    const read = yield* Effect.result(readXml(record.document));

    if (read._tag === "Failure") {
      return refusedAs([{ code: "document-unreadable", reason: read.failure.message }]);
    }

    const subject = {
      gate: Option.getOrUndefined(Option.map(grade, (declared) => ({ grade: declared }))),
      keys,
      root: read.success.root,
      test: record.test,
    };

    return { ran: checksRunOn(subject), rows: checkRowsOf(subject) } satisfies Checked;
  });
