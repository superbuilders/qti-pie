/**
 * The size of the Timeback level as grizzle installs it, read off the committed `snapshot.json`
 * that `grizzle generate` wrote, every index a served read drafts included: the tables and indexes
 * of the QTI history's levels (`History`'s schema, `qti_history`, and the stored relations of
 * `Current` and `Lists` among grizzle's internals, `__grizzle_qti`, as the V1 crossing lays them
 * out; `Content` beneath them is the QTI package's), held at the counts this pin produces, a
 * ratchet that only falls.
 *
 * At grizzle 79943d0c the level installs 21 base tables and 4 stored derived ones. Three of the
 * derived ones (`ChangeStep`, `VersionAdded`, `VersionAfter`) are stored only because laws read
 * them, which grizzle's F-UPKEEP step 1 makes live (DESIGN-T-REVIEW T3): when the pin carries it,
 * regenerate and lower each budget to what it produces. `testItemsOf` reads its refs from
 * `StructureItemRef`'s key, so it drafts no index on `ReferenceTarget`; the one `filterMetadata*`
 * drafts on `MetadataString(kind, depth, path, valueDigest)`, and `CurrentChange`'s declared key
 * `(identifier, kind)`, which serves every probe of a key's latest change (R1).
 *
 * @module
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { assert, describe, it } from "@effect/vitest";
import { Schema } from "effect";
import snapshot from "#migrations/qti/snapshot.json" with { type: "json" };

/**
 * The part of a snapshot this test reads: each installed table of each PostgreSQL schema, with its
 * indexes by name.
 */
const InstalledTables = Schema.Struct({
  derived: Schema.Struct({
    tables: Schema.Record(
      Schema.String,
      Schema.Record(
        Schema.String,
        Schema.Struct({
          indexes: Schema.Record(Schema.String, Schema.Unknown),
          relation: Schema.String,
        }),
      ),
    ),
  }),
});

/**
 * Where the QTI history's levels install their tables under key `qti`, as the V1 crossing lays them
 * out: `History`'s own tables in its schema, `qti_history`, and the stored derived relations of
 * `Current` and `Lists` among grizzle's internals, `__grizzle_qti` (at T1 they stood in
 * `timeback` and `timeback_lists`; the 67 tables and 140 indexes are the same ones).
 */
const historySchema = "qti_history";

/**
 * Grizzle's internals schema for the installation, which holds the levels' stored relations.
 */
const internalsSchema = "__grizzle_qti";

/**
 * The stored derived relations of `Current` (six) and `Lists` (`LiveFacet`, `LiveOwner`), by the
 * relation each internal table states it stores. Each must stand, so a renamed or moved relation
 * fails the budget rather than counting nothing.
 */
const levelStored = [
  "CurrentChange",
  "LiveEntry",
  "LiveFacet",
  "LiveFeedback",
  "LiveOwner",
  "LiveQuestionFeedback",
  "StructuredTestPart",
  "StructuredTestSection",
] as const;

/**
 * The tables the level installs at grizzle 47f03b72: 27 with the lists (lane TIMEBACK-PERF), which
 * add `VersionListing` and the stored `LiveEntry`; and 13 the store of lane TIMEBACK-STRUCT adds,
 * `ResponseShape`, `ResponseRename`, `GapRename` and `ResponseValueShift` (QTICONVERT's renames,
 * repeated gaps and slider shifts), `MediaFile` (a stored file's extension by its digest), the test
 * structure's seven relations (`TestStructure`, `StructurePart`, `StructureSection`,
 * `StructureAttribute`, `StructureItemRef`, `StructureRule`, `StructureOutcome`) and
 * `StructureNestedRef`. A package named by its bundle's SHA-256 (lane PKG-NAMING) takes
 * `PackageBundle` away and stores the derived `StructuredTestPart` and `StructuredTestSection`,
 * since their package's facts sit under pantry's sealed `Package` unit rather than a unit of this
 * level's own, which the shared key leaves no room for. The feedback store's 5 relations and 2
 * stored derived ones (`FeedbackText`, `Feedback`, `FeedbackQuestion`, `FeedbackWithdrawn`,
 * `FeedbackQuestionWithdrawn`; `LiveFeedback`, `LiveQuestionFeedback`, lane TIMEBACK-FEEDBACK);
 * D1's `PutAttempt`, always empty, and `TitleBytes`, each title once by its digest; and the list
 * facts of L1b, `VersionItemType`, `VersionItemCount`, `VersionTestMode`, `VersionPrompt` and
 * `MetadataFacet`, and the stored `LiveFacet`; and the revision cut's `ChangeRevision` (lane
 * TIMEBACK-PERF); and `VersionJson`, the content JSON of a version that has one, which a version
 * TimeBack kept only in its history does not (lane HIST-CONTENT); `VersionSent`, each kept
 * version's sent digest, which a PUT's no-op compares (lane PUT-LOAD, QTI-service's ruling K); and
 * each outside media
 * address's one verdict, `MediaAddress` with `MediaAbsent` beside `MediaUrl`, and its
 * `MediaContentName` (lane LIVE-MEDIA); and `RepairedRevision`, a repaired current change's mark
 * (lane TIMEBACK-STRUCT; its law side `RepairedAtFloor` is derived and not stored); and the stored
 * `LiveOwner`, each live key's current owner, which the reader's `filterOwner*` members read
 * (lane FILTER-KEYED); and `ModulePath`, each PCI module resolution file's `paths` by the file's
 * digest (lane CONTENT-NAMES); and `RawXmlBytes` and `VersionRawXml`, the bytes the writer of a
 * version whose source has a media slot sent and the version's name for them, which a list's
 * `rawXml~` reads in place of the source's placeholders (lane PARETO-RAW), as generated.
 */
const tableBudget = 67;

/**
 * The indexes the level installs at grizzle 47f03b72, primary keys included, with the lists (lane
 * TIMEBACK-PERF): `LiveEntry`'s key and one index a sort, `VersionListing`'s key, and "Created
 * after the load"'s key of the floor's ordinal and its containment's index of a key's floor; the
 * test structure's keys and law indexes, an item ref's place in its section among them (lane
 * TIMEBACK-STRUCT); the feedback store's (lane TIMEBACK-FEEDBACK): each relation's key,
 * FeedbackQuestion's key on its feedback row, the feedback key its question's type is held to,
 * LiveFeedback's and LiveQuestionFeedback's keys, and the floor's feedback ordinal's key; D1's
 * `PutAttempt` key and the place keys and gapless containments of the five families it restates as
 * place rows (findings row 74), and `TitleBytes`'s key; the list facts' keys and their
 * containments' indexes (L1b), and `LiveFacet`'s key and one index a sort; and `ChangeRevision`'s
 * key and its two containments' indexes (lane TIMEBACK-PERF); `LiveEntry`'s index of its key's
 * metadata pointer (`identifier`, `kind`, `metadataSeq`), which a test's subject and grade facts
 * are read through whether or not it holds metadata, as upstream's columns stood (lane
 * SOURCE-LISTS); and `VersionJson`'s key, whose prefix also serves its containment in its version
 * and "Current content JSON"'s probe (lane HIST-CONTENT); `VersionSent`'s key, whose prefix serves
 * both its containments with `VersionDocument` (lane PUT-LOAD); and the media verdicts' keys,
 * `MediaAddress`'s, `MediaAbsent`'s and `MediaContentName`'s, its (`contentName`, `urlDigest`) key
 * a name's probe, and one index of the verdict mirrors (lane LIVE-MEDIA); and a repaired change's
 * mark, its key (lane TIMEBACK-STRUCT); and `LiveOwner`'s 6 (lane FILTER-KEYED): its key
 * `(identifier, kind)`, which "Entry live once" proves and grizzle enforces as its primary key, and
 * one range a page sort at `(kind, owner, ownerDigest)`, by `identifier` (`filterOwnerCountOf` and
 * `filterOwnerIdentifier*`), `createdAt` (`filterOwnerCreatedAt*`), `titleOrder` and `ordinal`
 * (`filterOwnerTitle*`, the title's order key and, where no byte bound fits it, its ordinal) and
 * `updatedAt` (`filterOwnerUpdatedAt*`). "Entry live once" (lane ENTRY-KEY) takes 3 away beside
 * them: `LiveEntry` gains its unique `(identifier, kind)` and loses the five indexes that led with
 * `(identifier, kind)` or `(hasMetadata | hasOwner, identifier, kind)` to reach a key's row, since
 * a key now holds one row its key index finds, and its sort ranges drop their trailing `at` (-4);
 * `VersionItemType` gains `(identifier, kind, itemType)`, which the `filter*` members' item-type
 * probe of a live key reads once the key is declared (+1). `ModulePath`'s key `(configDigest,
 * module)`, whose prefix serves its containment in `MediaFile` and `modulePathsOf`'s range a digest
 * (lane CONTENT-NAMES, +1). `ReferenceTarget`'s item-side index `(identifier, kind, package, path,
 * refKind)` gives way to two (lane ITEM-FACET, +1): `(identifier, kind, refKind)`, an item's refs,
 * which an item facet's check at a key reads, and `(kind, package, path, refKind, identifier)`, a
 * test document's item refs, which `filterItemFacet*` reads outward from the facet's tests.
 * `DocumentVersion`'s `(identifier, kind, seq, number)`, which grizzle's delta judge (WRITE-COST,
 * at grizzle 1eb9408d) reads a write's version rows by, at most four searches a write (+1).
 * `MetadataString`'s `(identifier, kind, depth, path, valueDigest)`, the per-key probe grizzle
 * e09f6a89 reads a `metadata.<path>~` clause's strings at a key by (PATTERN-F-2's car P, +1; its
 * `(kind, depth, path, valueDigest)` narrows the old one in place). `LiveEntry`'s three ranges of a
 * title at `(kind, titleOrder)`, by `createdAt`, `identifier` and `updatedAt`, which
 * `filterTitled*` reads in the page's order (lane FILTER-F, +3).
 * `RawXmlBytes`'s key, its digest, and `VersionRawXml`'s, `(identifier, kind, number)`, which a
 * `rawXml~` check probes at each key and whose prefix serves its containment in its version (lane
 * PARETO-RAW, +2). `VersionPrompt`'s `(kind, identifier)`, the one pass `filterPrompt*` reads an
 * items' `search=` by, grizzle serving no read by a sequential scan (lane FILTER-F c10, +1). As
 * generated.
 */
const indexBudget = 140;

/**
 * The stored texts whose length the installation generates beside them: pantry's `Content` alone.
 * The level's served texts (a source, its content JSON, a body) are bytes, whose length the writer
 * states (Echo: grizzle reads no bytea's length).
 */
const generatedLengths = 1;

/**
 * The calls in a generated column that read its text whole: a length in characters or UTF-16 units
 * (`char_length`, `regexp_count`), or a function grizzle compiles such a length into (`__row_…`).
 * `octet_length` reads the value's header, a constant cost whatever the text's length (lane
 * TIMEBACK-PERF, F2: 3.7 s of a 100-item load was `char_length` and `regexp_count`).
 */
const scanningCalls = ["char_length", "regexp_count", '"__row_'] as const;

/**
 * Each generated column's expression in a migration's SQL: the text between `GENERATED ALWAYS AS
 * (` and `) STORED` on its line.
 *
 * @param sql - The migration's SQL.
 * @returns Each expression.
 */
const generatedExpressionsOf = (sql: string) => {
  const opening = "GENERATED ALWAYS AS (";

  return sql.split("\n").flatMap((line) => {
    const start = line.indexOf(opening);
    const end = line.lastIndexOf(") STORED");

    return start < 0 || end < start ? [] : [line.slice(start + opening.length, end)];
  });
};

describe("timeback/schema-budget", () => {
  it("generates every stored text's length without a pass over the text", () => {
    const structure = readFileSync(
      path.resolve(import.meta.dirname, "..", "migrations", "qti", "1_init", "02-structure.sql"),
      "utf8",
    );
    const generated = generatedExpressionsOf(structure);
    const lengths = generated.filter((expression) => expression.includes("octet_length"));

    assert.deepStrictEqual(
      generated.filter((expression) => scanningCalls.some((call) => expression.includes(call))),
      [],
      "no generated column reads its text whole",
    );
    assert.strictEqual(lengths.length, generatedLengths, "each stored text's length, in octets");
  });

  it("installs no more tables and indexes than this pin's budget", () => {
    const { tables } = Schema.decodeUnknownSync(InstalledTables)(snapshot).derived;

    assert.includeMembers(
      Object.keys(tables),
      [historySchema, internalsSchema],
      "the snapshot installs the History level's schema and the installation's internals",
    );

    const stored = Object.values(tables[internalsSchema] ?? {}).filter((table) =>
      levelStored.some((relation) => relation === table.relation),
    );

    assert.sameMembers(
      stored.map((table) => table.relation),
      [...levelStored],
      "each stored relation of Current and Lists stands among the internals, once",
    );

    const installed = [...Object.values(tables[historySchema] ?? {}), ...stored];
    const indexes = installed.reduce((sum, table) => sum + Object.keys(table.indexes).length, 0);

    assert.isAtMost(installed.length, tableBudget, "tables of the QTI history's levels");
    assert.isAtMost(indexes, indexBudget, "indexes over those tables, primary keys included");
  });
});
