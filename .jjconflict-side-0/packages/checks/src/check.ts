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
import { customKeyPlaces, customRecordKeys } from "@qti-pie/plate/alpha/record-keys";
import { gateGradeOfStoreCode, gateGrades } from "@qti-pie/plate/alpha/mastery-gate";
import { regex } from "arkregex";
import { Effect, Option, Schema } from "effect";
import { identifierMaxBytes, identifierPattern } from "#checks/identifier.ts";

/**
 * A record as the rules read it: its identifier, its test document as stored, its record's metadata
 * object, absent where the record holds none, and its record's own fields: every top-level field
 * of the stored record but its metadata and its document, required, so a host that forgets them is
 * a type error rather than a record whose own custom keys go unread; `{}` only where the record
 * holds no other field.
 */
export interface RecordRead {
  readonly document: string | Uint8Array;
  readonly fields: Readonly<Record<string, Schema.Json>>;
  readonly metadata?: Schema.Json;
  readonly test: string;
}

/**
 * Why a record is kept apart.
 */
export type RecordRefusalReason =
  | "identifier-characters"
  | "identifier-empty"
  | "identifier-too-long";

/**
 * An admitted identifier's characters.
 */
const admittedCharacters = regex(identifierPattern);

/**
 * A JSON object.
 */
export const JsonObject = Schema.Record(Schema.String, Schema.Json);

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
    return `{${Object.keys(value)
      .toSorted(byCodePoint)
      .map((key) => `${JSON.stringify(key)}:${canonicalOf(value[key] ?? null)}`)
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
export const recordMetadataKeys = everyKey(customRecordKeys);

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
 * What of a record the checks read, as canonical text: for each of plate's places, its metadata
 * object's read keys (or the whole value where it is no object; `{}` where it holds none) and its
 * own fields' read keys (`{}` where the host reads none).
 */
export const readKeysOf = (record: Pick<RecordRead, "fields" | "metadata">): string => {
  const { metadata } = record;
  let metadataText = "{}";

  if (metadata !== undefined) {
    metadataText = Schema.is(JsonObject)(metadata) ? projectionOf(metadata) : canonicalOf(metadata);
  }

  const places: Readonly<Record<CustomKeyPlace, string>> = {
    metadata: metadataText,
    record: projectionOf(record.fields),
  };

  return `{${customKeyPlaces.map((place) => `${JSON.stringify(place)}:${places[place]}`).join(",")}}`;
};

/**
 * A metadata value as stored, admitted once: absent, a string, or any other JSON value as its JSON
 * text.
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
    : { json: JSON.stringify(value), kind: "json" };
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
export const recordKeysOf = (
  metadata: Readonly<Record<string, Schema.Json>>,
  fields: Readonly<Record<string, Schema.Json>>,
): RecordCustomKeys => ({ metadata: placeKeysOf(metadata), record: placeKeysOf(fields) });

/**
 * A declared grade, admitted: metis's name ({@link gateGrades}), or the store's code read through
 * plate's one table; `undefined` for neither.
 */
export const declaredGradeOf = (text: string): GateGrade | undefined =>
  Schema.is(Schema.Literals(gateGrades))(text) ? text : gateGradeOfStoreCode(text);

/**
 * Why the test column cannot hold an identifier, or `undefined` where it can.
 */
export const identifierRefusalOf = (test: string): RecordRefusalReason | undefined => {
  if (test === "") {
    return "identifier-empty";
  }

  if (!admittedCharacters.test(test)) {
    return "identifier-characters";
  }

  return utf8(test).length > identifierMaxBytes ? "identifier-too-long" : undefined;
};

/**
 * A record's checks run and their rows.
 */
export interface Checked {
  readonly ran: readonly CheckId[];
  readonly rows: readonly CheckRow[];
}

/**
 * A record whose identifier the column holds, checked: read at the boundary, its document parsed
 * by crust, and plate's checks run; or refused by `record-readable` with its reason.
 */
export const checkedOf = (record: RecordRead, grade: Option.Option<GateGrade>) =>
  Effect.gen(function* checkRecord() {
    const refusedAs = (unreadable: Unreadable): Checked => ({
      ran: ["record-readable"],
      rows: [recordReadableRowOf(record.test, unreadable)],
    });

    if (record.metadata !== undefined && !Schema.is(JsonObject)(record.metadata)) {
      return refusedAs({ code: "metadata-not-object", json: canonicalOf(record.metadata) });
    }

    const bytes = Schema.is(Schema.String)(record.document)
      ? utf8(record.document)
      : record.document;
    const read = yield* Effect.result(readXml(bytes));

    if (read._tag === "Failure") {
      return refusedAs({ code: "document-unreadable", reason: read.failure.message });
    }

    const subject = {
      gate: Option.getOrUndefined(Option.map(grade, (declared) => ({ grade: declared }))),
      keys: recordKeysOf(
        Schema.is(JsonObject)(record.metadata) ? record.metadata : {},
        record.fields,
      ),
      root: read.success.root,
      test: record.test,
    };

    return { ran: checksRunOn(subject), rows: checkRowsOf(subject) } satisfies Checked;
  });
