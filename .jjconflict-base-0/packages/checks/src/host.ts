/**
 * A host's shaping of what it read into the rules' records (`#checks/pull.ts` PageRecord): one rule
 * for what of a stored record is its own fields, and the two shapes a host reads, a store's record
 * and a plan's entry over its base record. A plan's entry rewrites a record's document and maybe
 * its metadata and leaves every other field of the record in place, so its fields are its base
 * record's, never the entry's own bookkeeping.
 *
 * @module
 */
import type { Schema } from "effect";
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
 * A store's record, read at a line of its pull, as the rules read it.
 */
export const readingOf = (line: bigint, test: string, record: StoredRecord): PageRecord => {
  const { metadata } = record;

  return metadata === undefined
    ? { document: record.rawXml, fields: ownFieldsOf(record), line, test }
    : { document: record.rawXml, fields: ownFieldsOf(record), line, metadata, test };
};

/**
 * A plan's entry over its base record, at a line of its pull, as the rules read it: the document
 * the entry writes, the metadata it writes or else its base's, and its base's own fields, which the
 * plan leaves in place.
 */
export const plannedOf = (
  line: bigint,
  test: string,
  entry: PlanEntry,
  base: StoredRecord,
): PageRecord => {
  const metadata = entry.after.metadata ?? base["metadata"];

  return metadata === undefined
    ? { document: entry.xml, fields: ownFieldsOf(base), line, test }
    : { document: entry.xml, fields: ownFieldsOf(base), line, metadata, test };
};
