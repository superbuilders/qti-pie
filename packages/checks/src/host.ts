/**
 * A host's shaping of what it read into the rules' records (`#checks/pull.ts` PageRecord): one rule
 * for what of a stored record is its own fields, and the two shapes a host reads, a store's record
 * and a plan's entry over its base record. A plan's entry rewrites a record's document and maybe
 * its metadata and leaves every other field of the record in place, so its fields are its base
 * record's, never the entry's own bookkeeping.
 *
 * @module
 */
import { Option } from "effect";
import type { Schema } from "effect";
import { utf8 } from "#checks/check.ts";
import type { PageRecord } from "#checks/pull.ts";

/**
 * A stored test record as its store holds it: its document (`rawXml`), its metadata where it holds
 * any, and every other field.
 */
export interface StoredRecord {
  readonly [field: string]: Schema.Json;
  readonly rawXml: string;
}

/**
 * A plan's entry for one test: the document it writes, and the metadata it writes, where it writes
 * any.
 */
export interface PlanEntry {
  readonly after: { readonly metadata?: Schema.Json };
  readonly xml: string;
}

/**
 * The fields of a stored record that are no field of its own: its metadata, its document and the
 * store's parse of it.
 */
const notOwn: ReadonlySet<string> = new Set(["metadata", "rawXml", "content"]);

/**
 * A stored record's own fields: every top-level field but its metadata, its document and the
 * store's parse of it.
 */
export const ownFieldsOf = (record: StoredRecord): Readonly<Record<string, Schema.Json>> =>
  Object.fromEntries(Object.entries(record).filter(([field]) => !notOwn.has(field)));

/**
 * A store's record, read at a line of its pull, as the rules read it: its document's UTF-8, its
 * metadata where it holds any, and its own fields.
 */
export const readingOf = (line: bigint, test: string, record: StoredRecord): PageRecord => ({
  document: utf8(record.rawXml),
  fields: ownFieldsOf(record),
  line,
  metadata: Option.fromUndefinedOr(record["metadata"]),
  test,
});

/**
 * A plan's entry over its base record, at a line of its pull, as the rules read it: the UTF-8 of
 * the document the entry writes, the metadata it writes or else its base's, and its base's own
 * fields, which the plan leaves in place.
 */
export const plannedOf = (
  line: bigint,
  test: string,
  entry: PlanEntry,
  base: StoredRecord,
): PageRecord => ({
  document: utf8(entry.xml),
  fields: ownFieldsOf(base),
  line,
  metadata: Option.orElse(Option.fromUndefinedOr(entry.after.metadata), () =>
    Option.fromUndefinedOr(base["metadata"]),
  ),
  test,
});
