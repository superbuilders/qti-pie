/**
 * What the driven filters' suites share (lane FILTER-F, `filter-*.db.test.ts`): a load of many
 * small items whose times, titles and metadata each row states, a later change of a loaded key
 * (withdrawn, or its metadata replaced), what a measured call read of each table, and the plan
 * nodes a driven member must never run (a sequential scan, or a CTE whose rows a filter removes on
 * each loop: a set read whole once a key, which no index reaches).
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { migrationClientOf } from "@qti-pie/qti/test/file-database.ts";
import { Effect } from "effect";
import { folded, titleOrderOf } from "#qti-history/fold.ts";
import { documentTimeKey } from "#qti-history/schema.ts";
import type { loadedChangeOf, Published } from "#qti-history/sla/documents.ts";
import { loadInputOf, loadTestInputOf, publishedOf, rekeyed } from "#qti-history/sla/documents.ts";

/**
 * A loaded change's time, as the store's domain holds it.
 */
export const documentTime = g.mintOf(documentTimeKey);

/**
 * A metadata value: strings and arrays of strings at one level.
 */
export type Metadata = Readonly<Record<string, string | readonly string[]>>;

/**
 * One loaded item: its key, its times in microseconds, and the title and metadata it holds, if any
 * other than its template's (its identifier as its title, and no metadata).
 */
export interface DrivenRow {
  readonly createdAt: bigint;
  readonly identifier: string;
  readonly metadata?: Metadata;
  readonly title?: string;
  readonly updatedAt: bigint;
}

/**
 * Every relation a `loadWrite` call states, empty.
 */
export const emptyLoad = {
  BodyContent: [],
  BodySlot: [],
  ChangeRevision: [],
  ChoiceRename: [],
  ContentJson: [],
  ContentRawXml: [],
  DocumentChange: [],
  DocumentKey: [],
  DocumentMetadata: [],
  DocumentOwner: [],
  DocumentVersion: [],
  GapRename: [],
  JsonSlot: [],
  JsonSlotMedia: [],
  MediaFile: [],
  MetadataFacet: [],
  MetadataString: [],
  RawXmlBytes: [],
  RepairedRevision: [],
  ResponseRename: [],
  ResponseShape: [],
  ResponseValueShift: [],
  SourceBytes: [],
  SourceSlot: [],
  TestTool: [],
  TestTools: [],
  TitleBytes: [],
  VersionDocument: [],
  VersionInteraction: [],
  VersionItemCount: [],
  VersionItemType: [],
  VersionJson: [],
  VersionListing: [],
  VersionPrompt: [],
  VersionRawXml: [],
  VersionRepair: [],
  VersionTestMode: [],
} as const;

/**
 * Two texts' order in UTF-8 bytes, TimeBack's `COLLATE "C"`.
 *
 * @param a - A text.
 * @param b - Another.
 * @returns Their comparison.
 */
export const byBytes = (a: string, b: string) => Buffer.compare(Buffer.from(a), Buffer.from(b));

/**
 * A list's sort field and direction, as the members name them (`title` for `titleOrder`).
 */
export type ListSort = "createdAt" | "identifier" | "title" | "updatedAt";
export type ListOrder = "asc" | "desc";
export type SortNote = `${ListSort} ${ListOrder}`;

/**
 * Every sort a driven family pages in, each field in each direction.
 */
export const sorts = [
  { order: "asc", sort: "createdAt" },
  { order: "desc", sort: "createdAt" },
  { order: "asc", sort: "identifier" },
  { order: "desc", sort: "identifier" },
  { order: "asc", sort: "title" },
  { order: "desc", sort: "title" },
  { order: "asc", sort: "updatedAt" },
  { order: "desc", sort: "updatedAt" },
] as const satisfies readonly { readonly order: ListOrder; readonly sort: ListSort }[];

/**
 * A loaded key as a list orders it: its times, its title, and its place in the load (its
 * ordinal's order, TimeBack's row identity).
 */
export interface Ordered {
  readonly createdAt: bigint;
  readonly identifier: string;
  readonly ordinal: number;
  readonly title: string;
  readonly updatedAt: bigint;
}

/**
 * Rows' identifiers in a list's order, as TimeBack sorted them: the field, then the ordinal and
 * the identifier against it (`column ASC, id DESC`), a title by its UTF-8 bytes, an identifier
 * alone by its bytes.
 *
 * @param rows - The rows.
 * @param sort - The field.
 * @param order - The direction.
 * @returns Their identifiers in order.
 */
export const orderedOf = (rows: readonly Ordered[], sort: ListSort, order: ListOrder) => {
  const primary = (a: Ordered, b: Ordered) => {
    switch (sort) {
      case "createdAt":
        return a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0;
      case "updatedAt":
        return a.updatedAt < b.updatedAt ? -1 : a.updatedAt > b.updatedAt ? 1 : 0;
      case "title":
        return byBytes(a.title, b.title);
      case "identifier":
        return byBytes(a.identifier, b.identifier);
    }
  };
  const ascending = rows.toSorted(
    (a, b) =>
      primary(a, b) ||
      (sort === "identifier" ? 0 : b.ordinal - a.ordinal) ||
      byBytes(b.identifier, a.identifier),
  );

  return (order === "asc" ? ascending : ascending.toReversed()).map((row) => row.identifier);
};

/**
 * A metadata value's stored facts at a key's change: its canonical JSON and each distinct string
 * at its path, one level deep.
 *
 * @param identifier - The key.
 * @param kind - The key's kind.
 * @param seq - The change that states it.
 * @param metadata - The value.
 * @returns Its `DocumentMetadata` and `MetadataString` rows.
 */
export const metadataFactsOf = (
  identifier: string,
  kind: "item" | "test",
  seq: bigint,
  metadata: Metadata,
) => {
  const strings = Object.entries(metadata).flatMap(([path, value]) =>
    [...new Set(typeof value === "string" ? [value] : value)].map((text) => ({ path, text })),
  );

  return {
    DocumentMetadata: [
      {
        identifier,
        kind,
        seq,
        strings: BigInt(strings.length),
        value: JSON.stringify(
          Object.fromEntries(Object.entries(metadata).toSorted(([a], [b]) => byBytes(a, b))),
        ),
      },
    ],
    MetadataString: strings.map(({ path, text }, place) => ({
      depth: 1n,
      identifier,
      kind,
      path,
      place: BigInt(place),
      seq,
      strings: BigInt(strings.length),
      value: text,
    })),
  };
};

/**
 * The input of one `loadItemPublished` call of the rows, each re-keyed from the template, at the
 * times, title and metadata it states.
 *
 * @param template - An admitted item of no media, stimulus ref or slot.
 * @param rows - The items.
 * @returns The call's input, and each row's change 0 as loaded.
 */
export const itemsInputOf = (template: Published, rows: readonly DrivenRow[]) => {
  const input = loadInputOf(rows.map((row) => rekeyed(template, row.identifier)));
  const byKey = new Map(rows.map((row) => [row.identifier, row] as const));
  const rowOf = (identifier: string) => {
    const row = byKey.get(identifier);
    if (row === undefined) {
      throw new Error(`${identifier}: a loaded change of no row`);
    }

    return row;
  };
  const changes = input.facts.insert.DocumentChange.map((change) => {
    const row = rowOf(change.identifier);

    return {
      ...change,
      createdAt: documentTime(row.createdAt),
      hasMetadata: row.metadata !== undefined,
      updatedAt: documentTime(row.updatedAt),
    };
  });
  const metadata = rows.flatMap((row) =>
    row.metadata === undefined ? [] : [metadataFactsOf(row.identifier, "item", 0n, row.metadata)],
  );

  return {
    changes,
    input: {
      ...input,
      facts: {
        insert: {
          ...input.facts.insert,
          DocumentChange: changes,
          DocumentMetadata: metadata.flatMap((one) => one.DocumentMetadata),
          MetadataString: metadata.flatMap((one) => one.MetadataString),
          VersionListing: input.facts.insert.VersionListing.map((listing) => {
            const title = rowOf(listing.identifier).title;

            return title === undefined
              ? listing
              : {
                  ...listing,
                  titleFolded: folded(title),
                  titleOrder: titleOrderOf(new TextEncoder().encode(title)),
                };
          }),
        },
      },
    },
  };
};

/**
 * The inputs of one `loadTestPublished` call a row, each test of no item ref admitted under the
 * row's key, at the times, title and metadata the row states.
 *
 * @param rows - The tests.
 * @returns Each call's input, and each row's change 0 as loaded.
 */
export const testsInputOf = (rows: readonly DrivenRow[]) =>
  Effect.forEach(rows, (row) =>
    Effect.map(publishedOf(row.identifier, { itemRefs: [], kind: "test" }), (doc) => {
      const input = loadTestInputOf(doc);
      const metadata =
        row.metadata === undefined
          ? { DocumentMetadata: [], MetadataString: [] }
          : metadataFactsOf(row.identifier, "test", 0n, row.metadata);
      const changes = input.facts.insert.DocumentChange.map((change) => ({
        ...change,
        createdAt: documentTime(row.createdAt),
        hasMetadata: row.metadata !== undefined,
        updatedAt: documentTime(row.updatedAt),
      }));
      const title = row.title;

      return {
        change: changes[0],
        input: {
          ...input,
          facts: {
            insert: {
              ...input.facts.insert,
              ...metadata,
              DocumentChange: changes,
              VersionListing: input.facts.insert.VersionListing.map((listing) =>
                title === undefined
                  ? listing
                  : {
                      ...listing,
                      titleFolded: folded(title),
                      titleOrder: titleOrderOf(new TextEncoder().encode(title)),
                    },
              ),
            },
          },
        },
      };
    }),
  );

/**
 * A loaded key's change 1, a millisecond after its change 0: withdrawn, or live with its metadata
 * replaced by `metadata` (stated at change 1, so the change-0 strings stay in its history).
 *
 * @param change - The key's change 0, as loaded.
 * @param next - What change 1 does.
 * @returns The `loadWrite` input.
 */
export const laterChangeOf = <
  C extends
    | ReturnType<typeof loadedChangeOf>["change"]
    | ReturnType<typeof itemsInputOf>["changes"][number],
>(
  change: C,
  next: { readonly kind: "withdrawn" } | { readonly kind: "metadata"; readonly metadata: Metadata },
) => {
  const updatedAt = documentTime(change.updatedAt + 1000n);
  const facts =
    next.kind === "metadata"
      ? metadataFactsOf(change.identifier, change.kind, 1n, next.metadata)
      : { DocumentMetadata: [], MetadataString: [] };

  return {
    facts: {
      insert: {
        ...emptyLoad,
        ...facts,
        ChangeRevision: [
          {
            floor: 0n,
            identifier: change.identifier,
            kind: change.kind,
            revision: 2n,
            seq: 1n,
            source: "timeback" as const,
          },
        ],
        DocumentChange: [
          next.kind === "withdrawn"
            ? { ...change, seq: 1n, standing: "withdrawn" as const, updatedAt }
            : { ...change, hasMetadata: true, metadataSeq: 1n, seq: 1n, updatedAt },
        ],
      },
    },
    params: {},
  };
};

/**
 * Run `ANALYZE` on a file's database, so each generic plan is planned from its statistics.
 *
 * @param database - The file's database.
 * @returns Nothing, once analyzed.
 */
export const analyzed = (database: string) =>
  Effect.acquireUseRelease(
    Effect.flatMap(migrationClientOf(database), (client) =>
      Effect.as(
        Effect.promise(() => client.connect()),
        client,
      ),
    ),
    (client) => Effect.promise(() => client.query("ANALYZE")),
    (client) => Effect.promise(() => client.end()),
  );

/**
 * What one measured call read of each table: its sequential scans, the rows they and its index
 * scans returned, and its index descents.
 *
 * @param measure - The call's measure.
 * @returns Each table's reads.
 */
export const readsOf = (measure: gRuntime.CallMeasure) =>
  measure.tables.map((table) => ({
    descents: table.indexes.reduce((sum, index) => sum + index.searches, 0),
    rows:
      table.scanned + table.fetched + table.indexes.reduce((sum, index) => sum + index.entries, 0),
    scans: table.scans,
    table: table.table,
  }));

/**
 * The tables a call read past a bound: any sequential scan, more than `bound` descents, or more
 * than twice `bound` rows (an index entry and a heap fetch each).
 *
 * @param reads - The call's reads ({@link readsOf}).
 * @param bound - The descents each table is held to.
 * @returns The tables past it.
 */
export const pastBound = (reads: ReturnType<typeof readsOf>, bound: number) =>
  reads.filter((one) => one.scans > 0 || one.descents > bound || one.rows > 2 * bound);

/**
 * An executed plan's nodes, depth first.
 *
 * @param plan - The plan's root.
 * @returns Its nodes.
 */
export const nodesOf = (plan: gRuntime.ExecutedPlan): readonly gRuntime.ExecutedPlan[] => [
  plan,
  ...plan.children.flatMap(nodesOf),
];

/**
 * The reads of an executed plan past a driven bound: any sequential scan, and any one read of a
 * table (an index node) that returned more than twice `bound` rows over all its loops (an entry
 * and a heap fetch each). A statement reads a table a fixed number of times, however its rows
 * grow (grizzle's lowering may read a driver's range once in a CTE and again where it is used), so
 * each read, not their sum, is what the drive bounds.
 *
 * @param plan - The executed plan's root.
 * @param bound - The rows one read is held to.
 * @returns The reads past it, as a test names them.
 */
export const readsPastBound = (plan: gRuntime.ExecutedPlan, bound: number) =>
  nodesOf(plan)
    .filter(
      (node) =>
        node.actual.loops > 0 &&
        (node.node === "Seq Scan" ||
          (node.on.kind === "index" && node.actual.rows * node.actual.loops > 2 * bound)),
    )
    .map((node) => ({
      loops: node.actual.loops,
      node: node.node,
      on: node.on,
      rows: node.actual.rows,
    }));

/**
 * The CTE scans of an executed plan read again for each driven key: a CTE scan that ran more than
 * once and returned more than one row a loop, a keyless set read whole inside a per-key sub-plan,
 * which makes a driven read quadratic in its keys.
 *
 * @param plan - The executed plan's root.
 * @returns The scans, as a test names them.
 */
export const cteRescans = (plan: gRuntime.ExecutedPlan) =>
  nodesOf(plan)
    .filter((node) => node.node === "CTE Scan" && node.actual.loops > 1 && node.actual.rows > 1)
    .map((node) => ({ loops: node.actual.loops, rows: node.actual.rows }));

/**
 * The nodes of an executed plan no driven read runs: a sequential scan, and a CTE scan a filter
 * removes rows of more than once (a set read whole again for each key, grizzle's CTE-DISTINCT-CORR;
 * one read, its filter applied once, is no such read), each that ran a loop. A node under a
 * one-time filter whose gate is false, the arm of a clause the call sent none of, never runs and
 * reads nothing.
 *
 * @param plan - The plan's root.
 * @returns The nodes, as a test names them.
 */
export const kindReads = (plan: gRuntime.ExecutedPlan) =>
  nodesOf(plan)
    .filter(
      (node) =>
        node.actual.loops > 0 &&
        (node.node === "Seq Scan" ||
          (node.node === "CTE Scan" && node.actual.loops > 1 && node.actual.removed.byFilter > 0)),
    )
    .map((node) => ({ node: node.node, on: node.on, removed: node.actual.removed }));
