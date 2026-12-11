/**
 * Timeback's level, `Timeback`, its own installation over pantry's `Qti` (design T, the document
 * store), whose packages stay insert-only and whose schema it leaves as it is: QTI documents
 * addressed by a key that outlives each of their contents. A key is `(kind, identifier)`, the
 * identifier its callers name it by (Timeback's, in every URL), its kind the root of its documents
 * (pantry's `DocumentRoot`). Each content a key ever had is a version, numbered from 0 with no gap,
 * and each kept version names one admitted document, `(package, path)`, of a one-document package
 * pantry admitted whole. A change of content never touches a package: it publishes another and
 * adds a version, or, where a stored package resolves to everything the new one would (its
 * {@link PackageBundle}), names that package again.
 *
 * - **{@link DocumentKey}** `(kind, identifier) → name, identifierFolded, ordinal, ordinalFloor`: the
 *   key, kept for good once written. `ordinal` is its place in TimeBack's insert order, which a
 *   list breaks its ties by: TimeBack's own row identity for a loaded key, and for a create one
 *   past the freeze's greatest loaded identity, its `ordinalFloor` (0 for a loaded key), plus the
 *   database's clock ("Created after the load"). `name` is the NCName every version's document
 *   carries as its `identifier`, given at the key's first admission and never changed, unique per
 *   kind; `identifierFolded` is the identifier folded by `#timeback/fold.ts`, the one fold every
 *   listing of the key carries ("Listing of a version").
 * - **{@link RevisionFloor}** `source → floor, ordinal`: one row, TimeBack's last revision and its
 *   greatest row identity, written by the loader at the freeze; no change of this store commits
 *   before it ("Above the floor"), and no key it creates sorts before a loaded one ("Created after
 *   the load").
 * - **{@link DocumentChange}** `(kind, identifier, at) → seq, revision, source, standing, createdAt,
 *   updatedAt, version, ownerSeq, hasOwner, metadataSeq, hasMetadata, toolsSeq, hasTools`: closed,
 *   one row per change of the key (content, metadata, tools, withdrawal, revival, owner), its `at`
 *   the database's clock, stamped, strictly rising within the key: the log's order, never served.
 *   Its `seq` is gapless from 0 and a key ("Changes gapless"): a write inserts the seq after the
 *   one it read, so a write that read a change another write has since followed meets that write's
 *   row at `(kind, identifier, seq)` and is refused whole, its package with it, which is If-Match's
 *   412 and a lost race alike. Its `revision` (the ETag) rises with `seq` ("Revisions rise") and is
 *   above its `floor` ("Above the floor"): {@link RevisionFloor}'s for a change of this store,
 *   which a containment holds equal to the one stored floor, and 0 for TimeBack's loaded changes,
 *   whose revisions are TimeBack's own. `createdAt` and `updatedAt` are the API's times, stated
 *   microseconds ({@link DocumentTime}): TimeBack's own for a loaded change (`source` `timeback`),
 *   the database's clock never below the change it follows for this store's ("Times"). `version` is
 *   the kept version the key serves after the change (design T, Neon round 2 A-12). Each change
 *   after the first follows its predecessor by one closed step ("Change step", on
 *   {@link ChangeStep}): after a live change it continues the key (createdAt carried; owner,
 *   metadata and tools each kept with its presence or set by this change), and after a withdrawn
 *   change it revives it (live, createdAt = updatedAt; owner, metadata and a test's tools set by
 *   it). TimeBack's loaded history is held to each step's structure, not to its times, and comes
 *   first ("Loaded history first"). {@link CurrentChange}, derived and stored, is its latest.
 * - **{@link DocumentVersion}** `(kind, identifier, number) → content, seq`: every number the key's
 *   history holds, gapless from 0 ("Versions gapless"), `kept` or `lost` (a version the source
 *   store never kept, or whose content no conversion admits: `?version=` answers 404 there, as
 *   Timeback does), and the change that added it, numbered above its predecessor's version and at
 *   most its own ("Version of a change"), so no version is added without its change, nor later.
 * - **{@link VersionDocument}** `(kind, identifier, number) → name, package, path, digest, extractor,
 *   bodyDigest, source, sourceIdentifier, title`: the kept arm, the pantry document a kept version
 *   is: its root is the key's kind, its identifier the key's name, and its text's digest and
 *   extractor are carried, held equal to the document's, so a GET goes from the version straight to
 *   `Content` (Neon round 2 A-10); the body it serves ({@link BodyContent}, by digest); and
 *   `source`, the digest of the source it was written from, as its writer sent it, raw, which a
 *   write compares with its own source's to tell whether its content changed, whatever the
 *   converter now makes of it (a revert copies its target's); and `sourceIdentifier`, the
 *   identifier its source's root carried as written, which the old service seeded grading
 *   (shuffles) and posted `itemIdentifier` from, and which may differ from the key and from the
 *   NCName the stored document carries (QTI-service's G3: one of TimeBack's 3,474,331 items differs
 *   from its key; every one is a DocumentIdentifier). And `title`, the version's column title as
 *   its writer stated it (TimeBack's `title` column), its UTF-8 bytes, which `/questions`'
 *   `fields=title` serves and a list sorts by (its fold, `VersionListing`), apart from any `title`
 *   member the body holds, which a GET serves in its place as the old service did (QTI-service's
 *   ask 4a: a body title of 0.25 beside a text column); bytes, since 236 of TimeBack's item titles
 *   are not NFC. `rootTitle` is the `title` attribute its source's root carried as normalized, its
 *   bytes, empty where the root has none, which the old service served for `?version=N` of a test
 *   and of a stimulus (the TESTS lane's field list). The body, the source, its root's identifier
 *   and the titles are fields of the version, not relations beside it: each kept version has
 *   exactly one of each (Neon, timeback-indexes #4).
 * - **{@link DocumentOwner}**, **{@link DocumentMetadata}** (its value as RFC 8785 text) and
 *   **{@link TestTools}** (a test's `toolsEnabled`, its tools {@link TestTool}), each `(kind,
 *   identifier, seq)`: closed, a row exactly where that change says it set the fact present ("Fact
 *   of a change", mirrored both ways); each change names the change whose fact holds and whether it
 *   is present, so a fact read at a change is immutable and no later write adds one to a change.
 * - **{@link ChoiceRename}** `(kind, identifier, number, fresh) → response, set, old, forward,
 *   shape`: the conversion's renamed choice identifiers of one kept item version, injective within
 *   the version, and {@link VersionRepair}, each repair by its {@link RepairRule}: families the
 *   version's document counts, fixed when it is inserted.
 * - **{@link ReferenceTarget}** `(package, path, start, name) → refKind, scope, kind, identifier`:
 *   the key each external reference of a bundled document names, one of pantry's
 *   `DocumentReference` rows of scope `external`, every one of them ("Reference target"), a fact of
 *   the document's bytes: the key need not exist.
 * - **{@link PackageBundle}** `package → bundle`: the digest of everything a Timeback package
 *   resolves to (`#timeback/bundle.ts`), unique, so a write reuses a stored package only where it
 *   would publish that very package.
 * - **{@link ContentJson}** `(xml, extractor) → text, octets, slots, xmlSlots`: QTI-service's JSON of
 *   a stored text's content tree, a function of the XML alone, so keyed by the XML's digest, beside
 *   how many slots each of that XML's texts holds.
 * - **{@link XmlSlot}** and **{@link JsonSlot}** `(xml, extractor, place) → …, fill`: each slot of a
 *   stored text and of its JSON, media and reference alike, one sequence by its UTF-8 byte ranges
 *   in text order, so no two overlap, and a GET fills each value in without parsing a text; each
 *   media slot's file is a row of {@link XmlSlotMedia} or {@link JsonSlotMedia}, each reference
 *   slot's reference a row of {@link XmlSlotReference} or {@link JsonSlotReference}. All are keyed
 *   by the XML's digest and the extractor that read it, in a sealed unit of their own.
 * - **{@link BodyContent}** `bodyDigest → body` and **{@link BodySlot}** `(bodyDigest, place)`: the
 *   JSON body a GET returns of a kept version, which carries write-time fields beside the
 *   document's, stored once by its own digest, so a revert to an earlier body adds no text (Neon
 *   round 2 A-9).
 *
 * No manifest is stored: a one-document package's manifest is derived on export (design T).
 *
 * A GET is one statement of key probes (`replyOf` of `#timeback/logins.ts`): the key's latest
 * change, its version's document, the text and its JSON, the body, with their slots.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { EntryPath, QtiIdentifier } from "@qti-pie/pantry/qti/limits.ts";
import {
  DocumentRoot,
  ExtractorVersion,
  ReferenceKind,
  ReferenceScope,
  ScopeKind,
} from "@qti-pie/pantry/qti/rosters.ts";
import { Qti } from "@qti-pie/pantry/qti/schema.ts";

/**
 * Pantry's relations the level reaches: a version's document and its text, its package's media,
 * and the external references each bundled document makes, with the roster of which root each
 * reference kind names.
 */
const {
  Content,
  CustomOperatorCall,
  Document,
  DocumentReference,
  MediaReference,
  Package,
  RefKindRoot,
  Scope,
  Section,
  Subsection,
  TestPart,
} = Qti.relations;

/**
 * An NCName (Namespaces in XML 1.0, §3), the pattern pantry's `limits.ts` holds a package's name
 * to, restated here since pantry exports the type and not its pattern.
 *
 * @see {@link https://www.w3.org/TR/xml-names/#NT-NCName | Namespaces in XML 1.0, NCName}
 */
const ncName =
  "[A-Z_a-z\\u{C0}-\\u{D6}\\u{D8}-\\u{F6}\\u{F8}-\\u{2FF}\\u{370}-\\u{37D}\\u{37F}-\\u{1FFF}\\u{200C}-\\u{200D}\\u{2070}-\\u{218F}\\u{2C00}-\\u{2FEF}\\u{3001}-\\u{D7FF}\\u{F900}-\\u{FDCF}\\u{FDF0}-\\u{FFFD}\\u{10000}-\\u{EFFFF}][\\-.0-9A-Z_a-z\\u{B7}\\u{C0}-\\u{D6}\\u{D8}-\\u{F6}\\u{F8}-\\u{37D}\\u{37F}-\\u{1FFF}\\u{200C}-\\u{200D}\\u{203F}-\\u{2040}\\u{2070}-\\u{218F}\\u{2C00}-\\u{2FEF}\\u{3001}-\\u{D7FF}\\u{F900}-\\u{FDCF}\\u{FDF0}-\\u{FFFD}\\u{10000}-\\u{EFFFF}]*";

/**
 * The document level's laws, by name, each with where it comes from.
 */
export const documentLaws = {
  "Above the floor": {
    source:
      "plan §3 (ETag), timeback-layer-review G11 and timeback-review-fold 5: no change of this store commits before the one floor, TimeBack's last revision at the freeze, and its writer computes each revision above it",
  },
  "Bundle once": {
    source:
      "design T (Neon round 2 A-3): a package is reused only where everything it resolves to is the same, its text, extractor, media and reference targets, so a bundle names one package",
  },
  "Change step": {
    source:
      "timeback-layer-review D3 and B6: a change after a live change continues the key, a change after a withdrawn one revives it, and the first change creates it",
  },
  "Changes gapless": {
    source:
      "plan §4 (ETag, If-Match) and Neon DOC-LEVEL review 1 and 3: every change of a key is a row at the next seq, so a stale writer meets the key",
  },
  "Choice rename": {
    source:
      "timeback-qti-merge plan §2, Neon round (c) 11, timeback-layer-review B7 and QTI-service's ruling of 2026-12-11: renames per interaction and set, each new identifier one source identifier's, one rename forward per (response, set, old), never the identity",
  },
  "Content JSON": {
    source:
      "design T, Timeback level: QTI-service's JSON of a content is a function of its XML, so it is keyed by the XML's digest, stored once, and every kept version's text has one; T-ADMIT (2026-12-11): it carries its XML as rawXml through one slot, filled with the served XML, so each text is sent and stored once",
  },
  "Created after the load": {
    source:
      "QTI-service's list routes (lane TIMEBACK-PERF): TimeBack breaks a list's ties by its rows' insert identity against the sort, so every key a create makes sorts after every key the load wrote; the freeze's floor names the greatest loaded identity",
  },
  "Current change": {
    source: "every key has a latest change, derived and stored",
  },
  "Current version kept": {
    source:
      "plan §3 and design T (Neon round 2 A-12): each change names the version the key serves after it, always a kept one; a version no conversion admits answers 404 and does not block the current one",
  },
  "Document key": {
    source:
      "plan §3 (QtiKey, QtiName): a key is kept for good; its NCName is unique per kind, given once",
  },
  "Document of its kind": {
    source:
      "plan §3, Neon round (d) 8 and design T: a kept version is a pantry document whose root is its key's kind, whose identifier is its key's name and whose text is the digest it carries",
  },
  "Fact of a change": {
    source:
      "Neon DOC-LEVEL review 2, timeback-layer-review D1, B2 and timeback-review-fold 4: an owner, a metadata value and a test's tools stand exactly where the change that writes them says they are present, and a version's renames, repairs and tools are families fixed at insert, so nothing is attached to a change after it",
  },
  "Listing of a version": {
    source:
      "QTI-service's list routes (TimeBack's /api/assessment-items, /assessment-tests and /stimuli, lane TIMEBACK-PERF): every kept version states its title folded by #timeback/fold.ts, which its lists sort and search by; a title is served from the version's reply, byte for byte",
  },
  "Loaded history first": {
    source:
      "plan §2 (bulk load): TimeBack's loaded changes are a prefix of the key's history, before every change this store makes",
  },
  "Media slot": {
    source:
      "lane READ-PATH with SCHEMA-AUDIT (Bjorn: derived facts stored) and design T: each media reference of a reply's text is a slot of its UTF-8 byte range, in text order, within its text, keyed by the text's digest, so a read fills each address without parsing the text",
  },
  "Reference slot": {
    source:
      "QTI-service via the coordinator (2026-12-11): each external reference's href is served as the source item had it, per reference; the stored text holds the urn, a slot holds its UTF-8 byte range in text order, and every reference of a version's document has its slot and its served href",
  },
  "Reference target": {
    source:
      "plan §3 (tests across packages), timeback-layer-review F1-F3 and design T: each external reference of a bundled document names a key of its kind, as its bytes say, whether or not that key exists, keyed by pantry's DocumentReference row, and every one has its target",
  },
  "Repair of a version": {
    source:
      "plan §2, FALLBACK-CENSUS and timeback-layer-review B11: each repair the converter writes into a kept version is recorded by the step's id as the converter's munge records it",
  },
  "Revisions rise": {
    source: "plan §3 and timeback-layer-review G11: a key's revisions rise with its changes",
  },
  "Source kept": {
    source:
      "QTI-service and the coordinator (2026-12-11): an outside grader receives the item's source exactly as TimeBack stored it (rawXml), so every version whose document calls an outside grader keeps its source's bytes, named by the version's source digest",
  },
  "Test structure": {
    source:
      "QTI-service's ask 5 (2026-12-11) and the TESTS lane's field list (beyond-qti-2 9d08345 src/qti/assessment-test.ts testStructure): a test's parts, direct sections, item refs, rules and outcome declarations are stored at load, parsed once from its source, each family whole and gapless, so no read reparses XML",
  },
  "Test item ref": {
    source:
      "QTI-service's ask 3 (2026-12-11), two Neon calls (TIMEBACK-STRUCT r1 s1): /questions looks an item ref's item up by its identifier attribute, not its href, so the stored ref is keyed by it and every item ReferenceTarget names that same key",
  },
  "Text slot": {
    source:
      "Neon (REPIN-5's fan-out, timeback-replyOf #8) and the coordinator's ruling: a stored text's media and reference slots are one sequence in text order, so no two overlap by construction; each slot's fill is exactly one row of its kind's relation",
  },
  Times: {
    source:
      "timeback-layer-review G4 and timeback-review-fold 1: createdAt and updatedAt are the API's stated times; this store's create or revival sets both to one instant, createdAt is never after updatedAt, and updatedAt never falls; TimeBack's loaded times stand as TimeBack recorded them",
  },
  "Version body": {
    source:
      "lane READ-PATH (QTI-service: the body carries write-time fields) and design T (Neon round 2 A-9): every kept version names its body, stored once by its own digest",
  },
  "Version kind": {
    source: "Neon round (d) 8: a version is kept or lost, and a kept one names its document",
  },
  "Version of a change": {
    source:
      "timeback-layer-review B6: every version comes with the change that adds it, numbered above its predecessor's current version and at most its own",
  },
  "Versions gapless": {
    source:
      "beyond-qti-2 0019: no writer moves a version back or skips one; Timeback's numbers kept as they are",
  },
} as const;

/**
 * A declaration with its law's catalog entry.
 *
 * @param name - The law's name in {@link documentLaws}.
 * @param declaration - The declaration the law comes from.
 * @returns The declaration, carrying the entry.
 */
const named = <const S extends Parameters<typeof g.law>[1]>(
  name: keyof typeof documentLaws,
  declaration: Parameters<typeof g.law<string, S>>[1],
): S => g.law<string, S>({ name, source: documentLaws[name].source }, declaration);

/**
 * What a version holds: its document, or nothing kept.
 */
export const VersionContent = g.closed.unordered("VersionContent", ["kept", "lost"]);

/**
 * The most UTF-8 bytes of a key's identifier. DRAFT: Timeback's identifiers are unbounded
 * (`z.string()`); the census measures the longest, and this bound is set from it before the load.
 */
export const identifierMaxBytes = 512;

/**
 * A document's identifier as its callers name it: any nonempty text of no control character,
 * within {@link identifierMaxBytes}.
 */
export const DocumentIdentifier = g.str.and(
  g.str.bytes(identifierMaxBytes),
  g.str.regex("^[^\\u{1}-\\u{1F}\\u{7F}]+$", "u"),
);

/**
 * The unit of a document's key: every write of a key's facts holds that key alone, so no write
 * waits on another key's (grizzle Units). A unit states no law of its own; only a sealed one does.
 * Every relation under it leads its key with `identifier`, then `kind`, its heading's order:
 * grizzle `79943d0c`'s clock guard pairs a unit's heading with a clocked relation's key by
 * position, not by name (docs/grizzle-findings.md, row 68), and the lint sorts the heading.
 */
const timebackKey = g.unit(
  "TimebackKey",
  {
    identifier: DocumentIdentifier,
    kind: g.closedId(DocumentRoot),
  },
  "bulk",
);

/**
 * The NCName a key's documents carry as their `identifier`.
 */
export const DocumentName = g.str.and(g.str.bytes(255), g.str.regex(`^${ncName}$`, "u"));

/**
 * Who owns a key: the `sub` of the token that created or claimed it (a Cognito user's id, or a
 * client's id under client credentials), printable ASCII. DRAFT bound, set from the census.
 */
export const OwnerSub = g.str.and(g.str.bytes(256), g.str.regex("^[!-~]+$", "u"));

/**
 * A choice identifier as the source wrote it, before the conversion renamed it. DRAFT bound.
 */
export const SourceChoice = g.str.and(
  g.str.bytes(255),
  g.str.regex("^[^\\u{1}-\\u{1F}\\u{7F}]*$", "u"),
);

/**
 * Who made a change: TimeBack, whose history the bulk load states as it was, or this store.
 */
export const ChangeSource = g.closed.unordered("ChangeSource", ["store", "timeback"]);

/**
 * The first microsecond past the last date grizzle holds, 10000-01-01T00:00:00Z, in microseconds
 * since the Unix epoch.
 *
 * @limitKind derived
 * @owner {@link DocumentTime}
 * @unit microseconds since the Unix epoch
 * @derivation grizzle's `date` holds 0001-01-01 to 9999-12-31; the day after the last
 * @from grizzle's README, `date`
 */
export const timeTop = 253_402_300_800_000_000n;

/**
 * The key of {@link DocumentTime}'s domain.
 */
export const documentTimeKey = Symbol("DocumentTime");

/**
 * An API time of a document (`createdAt`, `updatedAt`), in microseconds since the Unix epoch, the
 * resolution of TimeBack's `timestamptz` columns and of the database's clock: a value the writer
 * states, never a stamped `instant`, since a loaded change carries TimeBack's time and grizzle
 * stamps a clock only with the call's own (QTI-service's timeback-layer-review G4). A live write
 * binds it to the database's clock (`clocked(…, { now: { unit: "micros", keys: [documentTimeKey]
 * } })`).
 */
export const DocumentTime = g.domain(documentTimeKey, "DocumentTime", g.int8, (t) =>
  g.Num.within(t, 0n, timeTop - 1n),
);

/**
 * A metadata value: any JSON value (RFC 8259) a document's `metadata` holds, a scalar, an array
 * and `null` among them, as its RFC 8785 canonical form (JCS: members sorted by their names' UTF-16
 * code units, no insignificant whitespace, numbers in ECMAScript's shortest form), UTF-8: the text
 * leads with a JSON value's first character and holds no control character, which JCS escapes. The
 * writer canonicalizes; equal values are equal texts. A number is the double TimeBack's own reply
 * served (its driver reads `jsonb` with `JSON.parse`), so JCS loses nothing a caller saw. A list
 * filters on its strings, every one of them stored beside it ({@link MetadataString}), so a path a
 * write adds is filterable at once. DRAFT bound, set from the census.
 */
export const MetadataJson = g.str.and(
  g.str.bytes(1_048_576),
  g.str.regex('^["\\-0-9\\[ftn{][^\\u{1}-\\u{1F}]*$', "u"),
);

/**
 * A metadata path as a list filter names it: its object keys from the root, joined by `.`, the
 * filter field's own separator (TimeBack's `list-predicates.ts` splits `metadata.a.b` at each
 * `.`), so no key of a stored path holds a `.`; with its depth, the number of keys, since the root
 * (no key) and a key `""` both join to the empty text. DRAFT bound, set from the census.
 */
export const MetadataPath = g.str.and(g.str.bytes(1024), g.str.regex("^.*$", "su"));

/**
 * A string a metadata value holds: any text within the bytes PostgreSQL's regex engine reads.
 */
export const MetadataText = g.str.bytes(g.regexTextMaxBytes);

/**
 * A tool a test's `toolsEnabled` names, any text as TimeBack's `z.record(z.string(), …)` admits.
 * DRAFT bound, set from the census.
 */
export const ToolName = g.str.and(g.str.bytes(255), g.str.regex("^.*$", "su"));

/**
 * A document key's fields: every relation of the level keyed by a key leads with them. A key's
 * kind is its documents' root (pantry's `DocumentRoot`).
 */
const keyed = { identifier: DocumentIdentifier, kind: g.closedId(DocumentRoot) } as const;

/**
 * An identifier folded for a list's search (`folded` of `#timeback/fold.ts`): Unicode's lowercase
 * mapping lengthens a character's UTF-8 by at most half (`İ`, 2 bytes, to `i̇`, 3), so three times
 * an identifier's bytes bound it with room.
 */
export const IdentifierFold = g.str.bytes(3 * identifierMaxBytes);

export const DocumentKey = named(
  "Document key",
  g.relation(
    "DocumentKey",
    {
      ...keyed,
      identifierFolded: IdentifierFold,
      name: QtiIdentifier,
      ordinal: g.natural,
      ordinalFloor: g.natural,
    },
    ["identifier", "kind"],
  ),
);

/**
 * The one revision floor: TimeBack's last revision at the freeze, the greater of its
 * `document_revision` sequence's `last_value` and every stored row's revision, read once TimeBack
 * takes no write. Every change this store makes is above it: a live write's revision is computed
 * from it. The loader writes its one row at the freeze; until then no change of this store
 * commits ("Above the floor"). `ordinal` is the greatest row identity of TimeBack's documents, so
 * every key a create makes is placed after every loaded one ("Created after the load").
 */
export const RevisionFloor = named(
  "Above the floor",
  g.relation(
    "RevisionFloor",
    { floor: g.natural, ordinal: g.natural, source: g.closedId(ChangeSource) },
    ["source"],
  ),
);

/**
 * A key's standing: live, or withdrawn (Timeback's delete).
 */
export const Standing = g.closed.ordered("Standing", ["live", "withdrawn"]);

export const DocumentChange = named(
  "Changes gapless",
  g.relation.generated(
    "DocumentChange",
    {
      ...keyed,
      at: g.instant,
      createdAt: DocumentTime,
      floor: g.natural,
      hasMetadata: g.bool,
      hasOwner: g.bool,
      hasTools: g.bool,
      metadataSeq: g.natural,
      ownerSeq: g.natural,
      revision: g.natural,
      seq: g.natural,
      source: g.closedId(ChangeSource),
      standing: g.closedId(Standing),
      toolsSeq: g.natural,
      updatedAt: DocumentTime,
      version: g.natural,
    },
    ["identifier", "kind", "at"],
    (c) => ({
      prior: g.generated(g.int8, g.Type.cast(g.Num.sub(g.Type.base(c.seq), 1n), g.int8)),
    }),
  ),
);

export const DocumentVersion = named(
  "Versions gapless",
  g.relation.generated(
    "DocumentVersion",
    { ...keyed, content: g.closedId(VersionContent), number: g.natural, seq: g.natural },
    ["identifier", "kind", "number"],
    (v) => ({
      prior: g.generated(g.int8, g.Type.cast(g.Num.sub(g.Type.base(v.number), 1n), g.int8)),
    }),
  ),
);

/**
 * A Timeback package's name: `p` and seven base-36 digits, lowercase, zero-padded, so every name
 * is 8 bytes and text order is number order. Names are given in increasing order, one counter for
 * every kind (a live write takes the greatest stored name's successor; a bulk load, each writer a
 * disjoint ascending range), so a package's rows, every one of which leads its key with the name,
 * are appended at the right edge of each index rather than at a random place, as a digest name
 * would be: measured, a primary key over digest names was 2.2 times larger, its leaves about 65%
 * full against 87%.
 */
export const ContentPackageName = g.str.regex("^p[0-9a-z]{7}$");

export const VersionDocument = named(
  "Version kind",
  g.relation(
    "VersionDocument",
    {
      ...keyed,
      bodyDigest: g.sha256,
      digest: g.sha256,
      extractor: g.closedId(ExtractorVersion),
      name: QtiIdentifier,
      number: g.natural,
      package: ContentPackageName,
      path: EntryPath,
      renames: g.drawn(g.natural),
      repairs: g.drawn(g.natural),
      seq: g.natural,
      source: g.sha256,
      rootTitle: g.bytea,
      sourceIdentifier: DocumentIdentifier,
      title: g.bytea,
    },
    ["identifier", "kind", "number"],
  ),
);

/**
 * The most bytes of a title's order key (`titleOrderOf` of `#timeback/fold.ts`). DRAFT bound, set
 * from the census (its longest item title is 781 bytes, so its key at most 2,343): a version whose
 * key is longer is refused. With an identifier of {@link identifierMaxBytes}, the ordinal, `at`
 * and the kind, a title index's row stays within PostgreSQL's B-tree row bound (2,704 bytes at
 * 8 KiB pages) uncompressed, which `lists.db.test.ts` writes.
 */
export const listOrderMaxBytes = 2048;

/**
 * A title's order key: the title's UTF-8 bytes in ASCII, each byte below 0x7E itself and each
 * other byte `~` and two characters of 0x40 to 0x4F, so its byte order is the title's (TimeBack's
 * `title COLLATE "C"`), and it is a text in NFC, which a stored text must be and a title need not
 * be.
 */
export const ListOrderKey = g.str.and(
  g.str.bytes(listOrderMaxBytes),
  g.str.regex("^[\\u{1}-\\u{7E}]*$", "u"),
);

/**
 * A title folded for a list's search (`folded` of `#timeback/fold.ts`, in NFC, as every stored
 * text is): Unicode's lowercase mapping and NFC may lengthen a title, so three times its order
 * key's bound. No index holds it: a search tests every live key of the kind.
 */
export const ListFold = g.str.bytes(3 * listOrderMaxBytes);

/**
 * Each kept version's listing: its title, as the version's document names it, as the order key a
 * list sorts by (`titleOrderOf`, TimeBack's byte order) and folded for a list's search (`folded`),
 * both of `#timeback/fold.ts`, so no list reads a version's text. The title itself is served from
 * the version's reply, byte for byte, never from here: a stored text is in NFC, and a title need
 * not be. Its writer states it, one a kept version ("Listing of a version"). The identifier's fold
 * is its key's alone ({@link DocumentKey}), stated once, so a key's search by identifier never
 * turns on which of its versions is current.
 */
export const VersionListing = named(
  "Listing of a version",
  g.relation(
    "VersionListing",
    {
      ...keyed,
      number: g.natural,
      titleFolded: ListFold,
      titleOrder: ListOrderKey,
    },
    ["identifier", "kind", "number"],
  ),
);

export const DocumentOwner = named(
  "Fact of a change",
  g.relation("DocumentOwner", { ...keyed, owner: OwnerSub, seq: g.natural }, [
    "identifier",
    "kind",
    "seq",
  ]),
);

/**
 * The metadata value a change wrote, `{}` and `null` included: a row exactly where the change says
 * `hasMetadata` at its own seq, none where it left the document with no metadata.
 */
export const DocumentMetadata = named(
  "Fact of a change",
  g.relation(
    "DocumentMetadata",
    { ...keyed, seq: g.natural, strings: g.drawn(g.natural), value: MetadataJson },
    ["identifier", "kind", "seq"],
  ),
);

/**
 * Each string a change's metadata value holds where a list filter finds it, by its path: what
 * TimeBack's list filter reads, every path included, so a path a write adds is filterable the
 * moment it commits, with no schema change (QTI-service's ruling, 2026-12-11). TimeBack's filter
 * (`list-predicates.ts`, `jsonPredicate`) is a lax-mode jsonpath, `$."k1"…."kn" ? (@ op "v")`,
 * whose bound is always a string, so it finds only strings, never a number, a boolean or `null`.
 * Its writer extracts the rows from the parsed canonical value, PostgreSQL's own
 * `jsonb_path_exists` its oracle (Neon timeback-review-fold r4, finding 1): walking from the root
 * with an array depth that each key resets to 0, a string is a row at the keys walked (`depth` of
 * them, joined by `.`) where its array depth is at most 2; an array is entered while the depth is
 * below 2; an object's members are entered while the depth is at most 1 (each key's accessor
 * unwraps one array level, the final filter and its comparison one each); a key holding a `.` is on
 * no path a filter can name, so its subtree is skipped. The rows are a set (an array's repeated
 * string is one row). A value holding `\u0000` or an unpaired surrogate is refused at the write, as
 * `jsonb` refuses it, and so is one with a path or string past its bound, never one with a row
 * dropped. `=`, `<`, `<=`, `>`, `>=` and `~` hold where some row of the path does, `!=` where none
 * equals the bound, so a path no row has matches nothing but `!=`, which matches every document, as
 * TimeBack's does. A list compares strings as `jsonb_path_exists` does, under TimeBack's database's
 * default collation, and `~` as `like_regex … flag "i"` does (newlines stop `.`): the list members,
 * which QTI-service writes, state both. A family its metadata row counts, fixed when that row is
 * inserted. Keyed by the string's digest, since a string may be longer than a key holds.
 */
export const MetadataString = named(
  "Fact of a change",
  g.relation.generated(
    "MetadataString",
    { ...keyed, depth: g.natural, path: MetadataPath, seq: g.natural, value: MetadataText },
    ["identifier", "kind", "seq", "depth", "path", "valueDigest"],
    (m) => ({ valueDigest: g.generated(g.sha256, g.Crypto.sha256(m.value)) }),
  ),
);

/**
 * A test's `toolsEnabled` a change wrote, `{}` included: a row exactly where the change says
 * `hasTools` at its own seq. Its tools are {@link TestTool}'s rows, a family counted by `tools`,
 * fixed when the row is inserted. A change of a test's tools alone is a change of no new version,
 * with its own pointer (`toolsSeq`), as metadata's is (timeback-layer-review D5).
 */
export const TestTools = named(
  "Fact of a change",
  g.relation("TestTools", { ...keyed, seq: g.natural, tools: g.drawn(g.natural) }, [
    "identifier",
    "kind",
    "seq",
  ]),
);

/**
 * One tool of a test's `toolsEnabled` (`Record<string, boolean>`): its name and whether it is on.
 */
export const TestTool = named(
  "Fact of a change",
  g.relation("TestTool", { ...keyed, enabled: g.bool, seq: g.natural, tool: ToolName }, [
    "identifier",
    "kind",
    "seq",
    "tool",
  ]),
);

/**
 * Which of an interaction's choice sets a choice is in: its one set, or the first or second set of
 * a two-set interaction (a match interaction's two `qti-simple-match-set`s, a gap match's gap texts
 * and gaps), whose `directedPair` answer names one choice of each by its position in the pair.
 */
export const ChoiceSet = g.closed.unordered("ChoiceSet", ["first", "only", "second"]);

/**
 * How a stored answer names a choice of a response: as a bare identifier (a choice, order, inline
 * choice, hotspot, hottext or graphic order interaction's), or inside a pair (an associate or
 * graphic associate interaction's `pair`, each of its two identifiers of its one set; a match, gap
 * match or graphic gap match interaction's `directedPair`, one of each of its two sets). The
 * converter writes it from the interaction it reads, so no reader derives it from a declared base
 * type (QTI-service's G2).
 */
export const ChoiceShape = g.closed.unordered("ChoiceShape", ["identifier", "pair"]);

/**
 * Each response of a kept item version whose choices the conversion renamed, with the one shape a
 * stored answer names them in ({@link ChoiceShape}): every rename of the response states it, held
 * equal here, so no two renames of one response disagree on how an answer is read (Neon,
 * TIMEBACK-STRUCT r1 s3 #3).
 */
export const ResponseShape = named(
  "Choice rename",
  g.relation(
    "ResponseShape",
    {
      ...keyed,
      number: g.natural,
      response: DocumentName,
      shape: g.closedId(ChoiceShape),
    },
    ["identifier", "kind", "number", "response"],
  ),
);

/**
 * Each choice identifier the conversion renamed in one kept item version, per interaction (by its
 * `response`) and deterministic, keyed by the new identifier, which is unique in the version, so a
 * reply's choice maps back to the one source identifier it was. A source identifier the two sets of
 * a two-set interaction both use is two renames, told apart by `set`, which a stored answer's pair
 * position names. A source identifier duplicated within one set is one rename for each duplicate
 * the conversion renamed, and `forward` marks the one choice a stored answer naming that identifier
 * means: the choice production's grader resolves it to, proven by replay (QTI-service's ruling,
 * 2026-12-11). Where that choice kept its identifier, no rename is forward and a stored answer's
 * identifier stands as it is. `shape` is how a stored answer names the choice, its response's
 * ({@link ResponseShape}); a rename in a two-set interaction's first or second set is in a
 * `directedPair`, so its shape is `pair`.
 */
export const ChoiceRename = named(
  "Choice rename",
  g.relation(
    "ChoiceRename",
    {
      ...keyed,
      forward: g.bool,
      fresh: DocumentName,
      number: g.natural,
      old: SourceChoice,
      response: DocumentName,
      set: g.closedId(ChoiceSet),
      shape: g.closedId(ChoiceShape),
    },
    ["identifier", "kind", "number", "fresh"],
  ),
);

/**
 * A repair the conversion made, by the step's id as the converter's munge records it (metis's
 * QTICONVERT, `record.rules`): `codemod <id>` and `fallback <id>` for qti-pie's text rules, shims
 * and tree fallbacks (`codemodTimeBack`'s `fired`, `treeFallbacks`), `step <id>` for
 * `convertTimeBackItem`'s tree steps (`shared-responses`, `choice-identity` and the rest), and
 * `C-<RULE-ID>` for alphatest-import's converter rules of the TimeBack profile. A validated text,
 * not a closed roster: the converter's rules are metis's, which grow with every census turn, and
 * nothing reads a repair by handle; the authors' list is a query over them (the coordinator's
 * ruling, 2026-12-11). A rule's detail (`C-BODY-STYLE: a border … deleted`) is the converter's
 * record, not the store's: the id is what is kept.
 */
export const repairRulePattern =
  "^(?:(?:codemod|fallback|step) [a-z0-9]+(?:-[a-z0-9]+)*|C-[A-Z0-9]+(?:-[A-Z0-9]+)*)$";

/**
 * A repair rule's id as {@link VersionRepair} stores it: {@link repairRulePattern}, within 128
 * UTF-8 bytes.
 */
export const RepairRule = g.str.and(g.str.bytes(128), g.str.regex(repairRulePattern, "u"));

/**
 * Each repair the conversion made to one kept version: the record that replaces every grading-time
 * fallback, so the store's content stands on its own and the authors' list is a query.
 */
export const VersionRepair = named(
  "Repair of a version",
  g.relation("VersionRepair", { ...keyed, number: g.natural, repair: RepairRule }, [
    "identifier",
    "kind",
    "number",
    "repair",
  ]),
);

/**
 * An external reference's href as the source document had it, which every reply serves in its
 * place: TimeBack's callers read it in the XML and the JSON, and its two shapes (`stimuli/<uuid>`,
 * relative, and `https://qti.alpha-1edtech.ai/api/stimuli/<id>`, absolute: 8,706 in DEC31) are kept
 * per reference, never derived from the stored `urn:timeback:stimulus:<identifier>`. Any nonempty
 * text of no control character, within the bytes a URL of TimeBack's takes.
 */
export const ServedHref = g.str.and(
  g.str.bytes(2048),
  g.str.regex("^[^\\u{1}-\\u{1F}\\u{7F}]+$", "u"),
);

/**
 * The key each external reference of a bundled document names: a test's item ref, an item's
 * stimulus ref, keyed by pantry's `DocumentReference` row (its element and attribute), so the
 * target is a typed key, in document order, with no href parsed at read time. It is a fact of the
 * document's bytes: the key need not exist, since TimeBack never checks a test's refs on write and
 * its `/questions` drops a ref whose item is missing or withdrawn, so a reader reads each target's
 * current standing (timeback-layer-review F1). An item write's stimulus refs name live stimuli,
 * which the API checks before the write (TimeBack's 422) by `standingsOf`. `refKind` and `scope`
 * copy the reference's own, `scope` always `external` (a TimeBack package holds one document, so
 * every reference it makes leaves it), which a plain containment into pantry's row then holds;
 * `kind` is the root `refKind` names (`RefKindRoot`). `served` is the href as the source item had
 * it, which a reply writes in place of the stored one ({@link XmlSlotReference}).
 */
export const ReferenceTarget = named(
  "Reference target",
  g.relation(
    "ReferenceTarget",
    {
      identifier: DocumentIdentifier,
      kind: g.closedId(DocumentRoot),
      name: DocumentReference.fields.name,
      package: ContentPackageName,
      path: EntryPath,
      refKind: g.closedId(ReferenceKind),
      scope: g.closedId(ReferenceScope, { only: ["external"] }),
      served: ServedHref,
      start: DocumentReference.fields.start,
    },
    ["package", "path", "start", "name"],
  ),
);

/**
 * A Timeback package's bundle: the SHA-256 of everything it resolves to, its document's text (by
 * digest), the extractor that wrote its facts, its media files and its reference targets, written
 * by the publisher (`bundleTextOf` of `#timeback/bundle.ts`). Unique, so a write whose bundle is
 * stored names that package as its version with no publish ({@link bundleOf} of
 * `#timeback/logins.ts`: a revert, or AlphaTest's copy), and the same text beside another image or
 * naming another key is a package of its own.
 */
export const PackageBundle = named(
  "Bundle once",
  g.relation("PackageBundle", { bundle: g.sha256, package: ContentPackageName }, ["package"]),
);

/**
 * A version's source as its writer sent it, its exact bytes, stored once by their SHA-256, which
 * PostgreSQL computes from the bytes, so `digest` is `VersionDocument.source` of every version
 * written from them. Bytes, not a text: the converted, canonical text a caller reads is
 * `Content`'s, NFC and Canonical XML, while an outside grader (TimeBack's handoff passes the item's
 * stored XML as `rawXml`, beyond-qti-2 `outside-graders.ts`) may read anything in the source, so
 * it receives exactly the bytes TimeBack stored. Kept for every version whose document calls an
 * outside grader ("Source kept"), and served by `sourceOf` of `#timeback/logins.ts`.
 */
export const SourceBytes = named(
  "Source kept",
  g.relation.generated("SourceBytes", { bytes: g.bytea }, ["digest"], (b) => ({
    digest: g.generated(g.sha256, g.Crypto.sha256(b.bytes)),
  })),
);

/**
 * The custom operators whose value a web service computes, by class (`#processing/alpha/
 * operators/outside-graders.ts`): TimeBack's ExternalApiScore, FRQGraderScore and AsyncScore. A
 * version whose document calls one keeps its source's bytes.
 */
export const outsideGraderClasses = [
  "com.alpha-1edtech.ExternalApiScore",
  "com.alpha-1edtech.FRQGraderScore",
  "com.alpha-1edtech.AsyncScore",
] as const;

/**
 * A reply's text: any text within {@link g.regexTextMaxBytes} bytes. Its length, which every slot
 * law reads, is its UTF-8 octets (`Text.octetLength`), which PostgreSQL reads off the value's
 * header without a pass over the text: a length in UTF-16 units or code points is a scan of the
 * whole text at every insert (`char_length` and `regexp_count`, 18.8 ms of a 3 MB text, measured
 * 2026-12-11, PostgreSQL 19, against 0.4 ms for `octet_length`), 3.7 s of every 100-item load (lane
 * TIMEBACK-PERF, F2).
 */
export const ReplyText = g.str.bytes(g.regexTextMaxBytes);

/**
 * The unit of a stored text's projections ({@link ContentJson}, {@link XmlSlot}, {@link JsonSlot}):
 * a text, by its digest, as one extractor read it. It is sealed at founding, so a text's JSON and
 * slots are written whole by the publish that first stores them, and never appended to; a later
 * publish of the same text repeats them exactly, which changes nothing, and concurrent publishers
 * of one text take the unit's lock in turn. Its digest field is named `xml`, not `digest`: grizzle
 * places a relation in a unit by its key fields' names and types, and a unit over `digest` would
 * take in pantry's `Content` and seal every text to its first package (grizzle's DESIGN-T-REVIEW,
 * C-5).
 */
const timebackText = g.unit.sealed(
  "TimebackText",
  {
    extractor: g.closedId(ExtractorVersion),
    xml: g.sha256,
  },
  "keyed",
);

/**
 * QTI-service's JSON of a stored text's content tree, a function of the XML alone and of the
 * extractor that read it, so keyed by the XML's digest (`xml`, `Content.digest`) and the extractor,
 * and stored once however many packages hold that text; an extractor's release gives each text its
 * JSON again, never in place of the old one (grizzle's DESIGN-T-REVIEW, C-4). Its length in UTF-8
 * bytes ({@link ReplyText}) is generated beside it, and it states how many slots it holds (`slots`)
 * and how many its XML holds (`xmlSlots`), so each text's slots are exactly `0` to that count less
 * one, written with it.
 *
 * A JSON that carries the XML whole as its `rawXml` member stores it as `""`: those two bytes are
 * its one slot filled `xml` and written `jsonValue`, which a reply fills with the served XML
 * (`Content.text` with its own slots filled) as `JSON.stringify` writes it, so the reply is the
 * JSON its writer made, byte for byte, and the text is sent and stored once (T-ADMIT, 2026-12-11).
 * QTI-service's content tree of an XML write carries no `rawXml` (S1, 2026-12-11), so the slot is
 * optional: at most one a JSON. `storedJsonOf` of `#timeback/splice.ts` makes the stored form.
 */
export const ContentJson = named(
  "Content JSON",
  g.relation.generated(
    "ContentJson",
    {
      extractor: g.closedId(ExtractorVersion),
      slots: g.natural,
      text: ReplyText,
      xml: g.sha256,
      xmlSlots: g.natural,
    },
    ["xml", "extractor"],
    (c) => ({
      octets: g.generated(g.natural, g.Type.cast(g.Text.octetLength(c.text), g.natural)),
    }),
  ),
);

/**
 * How a slot's value is written into its text, which the host's one function applies to the value
 * it makes: as an XML attribute's value (`&`, `<` and `"` as references), as a JSON string's
 * characters, or as a whole JSON string, its quotes included (`JSON.stringify`), the served XML of
 * a JSON's `rawXml`, whose own slots the XML's are. A signed address holds `&`, so no one writing
 * serves every text.
 */
export const SlotEncoding = g.closed.unordered("SlotEncoding", [
  "xmlAttribute",
  "jsonString",
  "jsonValue",
]);

/**
 * What a slot of a stored text is filled with: a media file's address, an external reference's
 * served href, or, in a JSON ({@link ContentJson}), the served XML it carries as `rawXml`.
 */
export const SlotFill = g.closed.unordered("SlotFill", ["media", "reference", "xml"]);

/**
 * The fields every slot has: where in its text it stands, in UTF-8 bytes from `from` up to `to`
 * (the octets PostgreSQL stores, so a reader encodes the text once and splices the value into its
 * UTF-8 there, parsing nothing; {@link ReplyText} says why bytes; no law reads the bytes at a slot's
 * ends, so its writer puts them on character boundaries and the splice refuses one that is not,
 * `spliced` of `#timeback/splice.ts`), how the value is written there (`encoding`), the end of the
 * slot before it (`after`, 0 for the first), and its text's length and count of slots (`octets` and
 * `slots`, its text's own, held equal by a containment). The value itself (a signed grant or a
 * public path of a media file, or a served href) is the host's, written at the read.
 */
const slotFields = {
  after: g.natural,
  encoding: g.closedId(SlotEncoding),
  from: g.natural,
  octets: g.natural,
  place: g.natural,
  slots: g.natural,
  to: g.natural,
} as const;

/**
 * The fields of a stored text's slot: {@link slotFields}, keyed by the text's digest (`xml`) and the
 * extractor that read it, so a text shared by packages holds its slots once, and what the slot is
 * filled with (`fill`). Media and reference slots are one sequence in text order, chained by
 * `after`, so no two overlap by construction (Neon, timeback-replyOf #8).
 */
const textSlotFields = {
  ...slotFields,
  extractor: g.closedId(ExtractorVersion),
  fill: g.closedId(SlotFill),
  xml: g.sha256,
} as const;

/**
 * Each slot of a stored XML text, media and reference alike, numbered from 0 in text order.
 */
export const XmlSlot = named(
  "Text slot",
  g.relation("XmlSlot", textSlotFields, ["xml", "extractor", "place"]),
);

/**
 * Each slot of a stored text's JSON ({@link ContentJson}), as {@link XmlSlot} numbers the XML's.
 */
export const JsonSlot = named(
  "Text slot",
  g.relation("JsonSlot", textSlotFields, ["xml", "extractor", "place"]),
);

/**
 * A media slot's file, `target`: its entry path in the package, the reference's href resolved
 * against the document's path. A TimeBack document's path is pinned per kind, so `target` is a
 * function of the text and that pinned path; the file's bytes are each package's own, read through
 * `Media(package, target)` of the version's package.
 */
const mediaFillFields = {
  extractor: g.closedId(ExtractorVersion),
  fill: g.closedId(SlotFill, { only: ["media"] }),
  place: g.natural,
  target: EntryPath,
  xml: g.sha256,
} as const;

/**
 * A reference slot's reference: pantry's `DocumentReference` row by its element's position and
 * attribute (`start`, `name`), whose {@link ReferenceTarget} of the version's package gives the
 * href served in place of the stored `urn:timeback:stimulus:<identifier>`.
 */
const referenceFillFields = {
  extractor: g.closedId(ExtractorVersion),
  fill: g.closedId(SlotFill, { only: ["reference"] }),
  name: DocumentReference.fields.name,
  place: g.natural,
  start: DocumentReference.fields.start,
  xml: g.sha256,
} as const;

/**
 * Each media slot of a stored XML text: its file.
 */
export const XmlSlotMedia = named(
  "Text slot",
  g.relation("XmlSlotMedia", mediaFillFields, ["xml", "extractor", "place"]),
);

/**
 * Each reference slot of a stored XML text: its reference.
 */
export const XmlSlotReference = named(
  "Text slot",
  g.relation("XmlSlotReference", referenceFillFields, ["xml", "extractor", "place"]),
);

/**
 * Each media slot of a stored text's JSON: its file.
 */
export const JsonSlotMedia = named(
  "Text slot",
  g.relation("JsonSlotMedia", mediaFillFields, ["xml", "extractor", "place"]),
);

/**
 * Each reference slot of a stored text's JSON: its reference.
 */
export const JsonSlotReference = named(
  "Text slot",
  g.relation("JsonSlotReference", referenceFillFields, ["xml", "extractor", "place"]),
);

/**
 * The unit of a stored body ({@link BodyContent}, {@link BodySlot}), by its digest: sealed at
 * founding, as {@link timebackText} seals a text's projections, so a body's slots are written whole
 * with it and never appended to.
 */
const timebackBody = g.unit.sealed("TimebackBody", { bodyDigest: g.sha256 }, "keyed");

/**
 * A version body's text, stored once by its own SHA-256, which PostgreSQL computes: QTI-service's
 * JSON of what the API returns beside the content, derived from the write (its `timeLimit`,
 * `maxAttempts`, `catalogInfo` and the like) as well as the document. A test's `toolsEnabled` is no
 * part of it: it changes without a new version, so it is {@link TestTools}, with its own change
 * pointer, which a reply nests as `tools`. A revert to an earlier body names the stored one, so it
 * adds no text. Its length in UTF-8 bytes ({@link ReplyText}) is generated beside it, and it states
 * how many media slots it holds.
 */
export const BodyContent = named(
  "Version body",
  g.relation.generated(
    "BodyContent",
    { body: ReplyText, slots: g.natural },
    ["bodyDigest"],
    (b) => ({
      bodyDigest: g.generated(g.sha256, g.Crypto.sha256(b.body)),
      octets: g.generated(g.natural, g.Type.cast(g.Text.octetLength(b.body), g.natural)),
    }),
  ),
);

/**
 * Each media reference of a body, numbered from 0 in text order, keyed by the body's digest: its
 * target a media file of the package of each version that names the body.
 */
export const BodySlot = named(
  "Media slot",
  g.relation("BodySlot", { ...slotFields, bodyDigest: g.sha256, target: EntryPath }, [
    "bodyDigest",
    "place",
  ]),
);

/**
 * A served text of a test's structure as its source holds it, exactly: its UTF-8 bytes (a part's
 * modes, a section's title, a rule's or an outcome declaration's JSON). Bytes, not a text, since a
 * text the store holds is NFC and these are served as the old service served them, whatever their
 * form (QTI-service, 2026-12-11: a normalized title would change a reply); none is keyed or
 * matched.
 */
export const StructureBytes = g.bytea;

/**
 * The rules a part, a section or an item ref holds: its `qti-pre-condition`s and its
 * `qti-branch-rule`s.
 */
export const StructureRuleKind = g.closed.unordered("StructureRuleKind", [
  "preCondition",
  "branchRule",
]);

/**
 * The unit of a package's own facts at this level ({@link PackageBundle}, {@link ReferenceTarget},
 * {@link TestStructure} and its families): a Timeback package, by its name. It is sealed at
 * founding, so the publish that first stores a package writes all of them whole and no later write
 * appends to them: a test's structure is complete as its converter wrote it, with no count to
 * keep, as {@link timebackText} seals a text's projections ("Test structure").
 */
const timebackPackage = g.unit.sealed("TimebackPackage", { package: ContentPackageName }, "keyed");

/**
 * A kept test version's structure, by its package and path: the anchor of its parts, direct
 * sections, item refs, rules and root outcome declarations, each written whole by the publish that
 * founds the package ({@link timebackPackage}). Every kept test version names one, and only a test
 * document has one. Its rows are facts of the version's source as the converter parsed it once (the
 * TESTS lane's field list, with the old service's repairs), not of the stored canonical text, which
 * may differ (an item ref's identifier renamed where two refs share one, which pantry refuses), so
 * they are keyed by the package, as {@link ReferenceTarget} is, and are part of its bundle
 * (`#timeback/bundle.ts`).
 */
export const TestStructure = named(
  "Test structure",
  g.relation(
    "TestStructure",
    {
      package: ContentPackageName,
      path: EntryPath,
      root: g.closedId(DocumentRoot, { only: ["test"] }),
    },
    ["package", "path"],
  ),
);

/**
 * Each `qti-test-part` of a test's root, by its ordinal from 0 in document order: its element's
 * position (`start`, pantry's `Scope`), its `identifier`, and its `navigation-mode` and
 * `submission-mode` as written, each its bytes ({@link StructureBytes}).
 */
export const StructurePart = named(
  "Test structure",
  g.relation.generated(
    "StructurePart",
    {
      identifier: DocumentIdentifier,
      navigationMode: StructureBytes,
      package: ContentPackageName,
      part: g.natural,
      path: EntryPath,
      scopeKind: g.closedId(ScopeKind, { only: ["part"] }),
      start: g.natural,
      submissionMode: StructureBytes,
    },
    ["package", "path", "part"],
    (p) => ({
      prior: g.generated(g.int8, g.Type.cast(g.Num.sub(g.Type.base(p.part), 1n), g.int8)),
    }),
  ),
);

/**
 * Each direct `qti-assessment-section` of a part, by the part's ordinal and its own from 0 among
 * that part's direct sections (served as `sequence`, one more): its position, its part's position
 * (`partStart`, pantry's `Section.part`), `identifier`, `title`,
 * and `visible`, `required` and `fixed` as the old service read them (`visible` true where absent,
 * the others false; an `xs:boolean` true only for `true` or `1`, whitespace collapsed). A nested
 * section is no row: only its identifier is served, as an item ref's innermost section.
 */
export const StructureSection = named(
  "Test structure",
  g.relation.generated(
    "StructureSection",
    {
      fixed: g.bool,
      identifier: DocumentIdentifier,
      ordinal: g.natural,
      package: ContentPackageName,
      part: g.natural,
      partStart: g.natural,
      path: EntryPath,
      required: g.bool,
      scopeKind: g.closedId(ScopeKind, { only: ["section"] }),
      start: g.natural,
      title: StructureBytes,
      visible: g.bool,
    },
    ["package", "path", "part", "ordinal"],
    (c) => ({
      prior: g.generated(g.int8, g.Type.cast(g.Num.sub(g.Type.base(c.ordinal), 1n), g.int8)),
    }),
  ),
);

/**
 * Each `qti-assessment-item-ref` of a test inside a section, by its element's position (pantry's
 * `DocumentReference` and {@link ReferenceTarget}, its href's attribute `name`): `identifier`, the
 * source's identifier attribute as written, the item key `/questions` looks the ref up by ("Test
 * item ref"), and which no law holds unique, since the old service kept a repeated one; the part
 * and the part's direct section whose subtree holds it (`part`, `ordinal`), whether that section is
 * its parent (`direct`, so it is one of that section's own refs), and its innermost section's
 * identifier (`section`). Document order, its `start`'s, is the old service's `itemRefs` order.
 */
export const StructureItemRef = named(
  "Test item ref",
  g.relation(
    "StructureItemRef",
    {
      direct: g.bool,
      identifier: DocumentIdentifier,
      kind: g.closedId(DocumentRoot, { only: ["item"] }),
      name: g.closedId(DocumentReference.fields.name.roster, { only: ["href"] }),
      ordinal: g.natural,
      package: ContentPackageName,
      part: g.natural,
      path: EntryPath,
      scopeKind: g.closedId(ScopeKind, { only: ["member"] }),
      section: DocumentIdentifier,
      start: g.natural,
    },
    ["package", "path", "start"],
  ),
);

/**
 * Each rule of a part, a direct section or an item ref, by its holder's position (`owner`), its
 * kind and its place from 0 among the holder's rules of that kind: its content value as the old
 * service's JSON text, its bytes.
 */
export const StructureRule = named(
  "Test structure",
  g.relation.generated(
    "StructureRule",
    {
      json: StructureBytes,
      owner: g.natural,
      package: ContentPackageName,
      path: EntryPath,
      place: g.natural,
      rule: g.closedId(StructureRuleKind),
    },
    ["package", "path", "owner", "rule", "place"],
    (r) => ({
      prior: g.generated(g.int8, g.Type.cast(g.Num.sub(g.Type.base(r.place), 1n), g.int8)),
    }),
  ),
);

/**
 * Each `qti-outcome-declaration` of a test's root, by its place from 0 in document order: the
 * object the old service served for it, as its JSON text's bytes (its identifier, cardinality, base
 * type, normal bounds and default values, each where it serves one).
 */
export const StructureOutcome = named(
  "Test structure",
  g.relation.generated(
    "StructureOutcome",
    { json: StructureBytes, package: ContentPackageName, path: EntryPath, place: g.natural },
    ["package", "path", "place"],
    (o) => ({
      prior: g.generated(g.int8, g.Type.cast(g.Num.sub(g.Type.base(o.place), 1n), g.int8)),
    }),
  ),
);

/**
 * The stored level: every relation above, the key's unit, and the laws over stored fields.
 */
export const TimebackStored = g.schema.extend(
  [Qti],
  "TimebackStored",
  [
    VersionContent,
    ChangeSource,
    DocumentKey,
    RevisionFloor,
    Standing,
    DocumentChange,
    DocumentVersion,
    VersionDocument,
    VersionListing,
    DocumentOwner,
    DocumentMetadata,
    MetadataString,
    TestTools,
    TestTool,
    ChoiceSet,
    ChoiceShape,
    ResponseShape,
    ChoiceRename,
    VersionRepair,
    ReferenceTarget,
    PackageBundle,
    ContentJson,
    SlotEncoding,
    XmlSlot,
    JsonSlot,
    SlotFill,
    XmlSlotMedia,
    XmlSlotReference,
    JsonSlotMedia,
    JsonSlotReference,
    BodyContent,
    SourceBytes,
    BodySlot,
    StructureRuleKind,
    TestStructure,
    StructurePart,
    StructureSection,
    StructureItemRef,
    StructureRule,
    StructureOutcome,
  ],
  [
    timebackKey,
    named(
      "Listing of a version",
      g.contained(
        g.on(VersionListing, "kind", "identifier", "number"),
        g.on(VersionDocument, "kind", "identifier", "number"),
      ),
    ),
    named(
      "Listing of a version",
      g.contained(
        g.on(VersionDocument, "kind", "identifier", "number"),
        g.on(VersionListing, "kind", "identifier", "number"),
      ),
    ),

    named("Document key", g.key(g.on(DocumentKey, "kind", "name"))),
    named(
      "Changes gapless",
      g.contained(
        g.on(DocumentChange, "kind", "identifier"),
        g.on(DocumentKey, "kind", "identifier"),
      ),
    ),
    named("Changes gapless", g.key(g.on(DocumentChange, "kind", "identifier", "seq"))),
    named(
      "Changes gapless",
      g.contained(
        g.on(DocumentChange, "kind", "identifier", g.pred("seq")),
        g.on(DocumentChange, "kind", "identifier", "seq"),
      ),
    ),
    named(
      "Above the floor",
      g.check("Floor_of_the_store", RevisionFloor, (f) =>
        g.Logic.and([
          g.Logic.eq(f.source, "store"),
          g.Logic.lt(f.floor, 9_223_372_036_854_775_807n),
        ]),
      ),
    ),
    named(
      "Above the floor",
      g.contained(
        g.on(
          g.select(DocumentChange, (c) => g.Logic.eq(c.source, "store")),
          "source",
          "floor",
        ),
        g.on(RevisionFloor, "source", "floor"),
      ),
    ),
    named(
      "Created after the load",
      g.check("Created_after_the_load", DocumentKey, (k) =>
        g.Logic.or([g.Logic.eq(k.ordinalFloor, 0n), g.Logic.gt(k.ordinal, k.ordinalFloor)]),
      ),
    ),
    named("Created after the load", g.key(g.on(RevisionFloor, "ordinal"))),
    named(
      "Created after the load",
      g.contained(
        g.on(
          g.select(DocumentKey, (k) => g.Logic.gt(k.ordinalFloor, 0n)),
          "ordinalFloor",
        ),
        g.on(RevisionFloor, "ordinal"),
      ),
    ),
    named(
      "Above the floor",
      g.check("Revision_above_its_floor", DocumentChange, (c) =>
        g.Logic.and([
          g.Logic.gt(c.revision, c.floor),
          g.Logic.or([g.Logic.eq(c.source, "store"), g.Logic.eq(c.floor, 0n)]),
        ]),
      ),
    ),
    named(
      "Times",
      g.check("Created_before_updated", DocumentChange, (c) =>
        g.Logic.or([g.Logic.eq(c.source, "timeback"), g.Logic.le(c.createdAt, c.updatedAt)]),
      ),
    ),
    named(
      "Change step",
      g.check("First_change_creates", DocumentChange, (c) =>
        g.Logic.or([
          g.Logic.gt(c.seq, 0n),
          g.Logic.and([
            g.Logic.eq(c.metadataSeq, 0n),
            g.Logic.eq(c.ownerSeq, 0n),
            g.Logic.eq(c.toolsSeq, 0n),
            g.Logic.or([
              g.Logic.eq(c.source, "timeback"),
              g.Logic.and([g.Logic.eq(c.standing, "live"), g.Logic.eq(c.createdAt, c.updatedAt)]),
            ]),
          ]),
        ]),
      ),
    ),
    named(
      "Fact of a change",
      g.check("Tools_of_a_test", DocumentChange, (c) =>
        g.Logic.or([
          g.Logic.eq(c.kind, "test"),
          g.Logic.and([g.Logic.eq(c.toolsSeq, 0n), g.Logic.not(c.hasTools)]),
        ]),
      ),
    ),
    named(
      "Current version kept",
      g.contained(
        g.on(DocumentChange, "kind", "identifier", "version"),
        g.on(VersionDocument, "kind", "identifier", "number"),
      ),
    ),
    named(
      "Versions gapless",
      g.contained(
        g.on(DocumentVersion, "kind", "identifier"),
        g.on(DocumentKey, "kind", "identifier"),
      ),
    ),
    named(
      "Versions gapless",
      g.contained(
        g.on(DocumentVersion, "kind", "identifier", g.pred("number")),
        g.on(DocumentVersion, "kind", "identifier", "number"),
      ),
    ),
    named(
      "Version of a change",
      g.contained(
        g.on(DocumentVersion, "kind", "identifier", "seq"),
        g.on(DocumentChange, "kind", "identifier", "seq"),
      ),
    ),
    named(
      "Version kind",
      g.contained(
        g.on(
          g.select(DocumentVersion, (v) => g.Logic.eq(v.content, "kept")),
          "kind",
          "identifier",
          "number",
          "seq",
        ),
        g.on(VersionDocument, "kind", "identifier", "number", "seq"),
      ),
    ),
    named(
      "Version kind",
      g.contained(
        g.on(VersionDocument, "kind", "identifier", "number", "seq"),
        g.on(
          g.select(DocumentVersion, (v) => g.Logic.eq(v.content, "kept")),
          "kind",
          "identifier",
          "number",
          "seq",
        ),
      ),
    ),
    named(
      "Document of its kind",
      g.contained(
        g.on(VersionDocument, "kind", "identifier", "name"),
        g.on(DocumentKey, "kind", "identifier", "name"),
      ),
    ),
    named(
      "Document of its kind",
      g.contained(
        g.on(VersionDocument, "package", "path", "kind", "name", "digest", "extractor"),
        g.on(Document, "package", "path", "root", "identifier", "digest", "extractor"),
      ),
    ),
    named(
      "Bundle once",
      g.contained(g.on(VersionDocument, "package"), g.on(PackageBundle, "package")),
    ),
    named("Bundle once", g.key(g.on(PackageBundle, "bundle"))),
    named("Bundle once", g.contained(g.on(PackageBundle, "package"), g.on(Package, "package"))),
    named(
      "Fact of a change",
      g.mirrors(
        g.on(
          g.select(DocumentChange, (c) => g.Logic.and([c.hasOwner, g.Logic.eq(c.ownerSeq, c.seq)])),
          "kind",
          "identifier",
          "seq",
        ),
        g.on(DocumentOwner, "kind", "identifier", "seq"),
      ),
    ),
    named(
      "Fact of a change",
      g.mirrors(
        g.on(
          g.select(DocumentChange, (c) =>
            g.Logic.and([c.hasMetadata, g.Logic.eq(c.metadataSeq, c.seq)]),
          ),
          "kind",
          "identifier",
          "seq",
        ),
        g.on(DocumentMetadata, "kind", "identifier", "seq"),
      ),
    ),
    named(
      "Fact of a change",
      g.mirrors(
        g.on(
          g.select(DocumentChange, (c) => g.Logic.and([c.hasTools, g.Logic.eq(c.toolsSeq, c.seq)])),
          "kind",
          "identifier",
          "seq",
        ),
        g.on(TestTools, "kind", "identifier", "seq"),
      ),
    ),
    named(
      "Fact of a change",
      g.counted(g.on(TestTool, "identifier", "kind", "seq"), g.fin(TestTools, "tools")),
    ),
    named(
      "Fact of a change",
      g.check("Tools_are_a_test_s", TestTools, (t) => g.Logic.eq(t.kind, "test")),
    ),
    named(
      "Fact of a change",
      g.check("Root_string_has_no_path", MetadataString, (m) =>
        g.Logic.or([g.Logic.gt(m.depth, 0n), g.Logic.eq(m.path, "")]),
      ),
    ),
    named(
      "Fact of a change",
      g.counted(
        g.on(MetadataString, "identifier", "kind", "seq"),
        g.fin(DocumentMetadata, "strings"),
      ),
    ),
    named(
      "Choice rename",
      g.counted(
        g.on(ChoiceRename, "identifier", "kind", "number"),
        g.fin(VersionDocument, "renames"),
      ),
    ),
    named(
      "Choice rename",
      g.contained(
        g.on(ChoiceRename, "kind", "identifier", "number"),
        g.on(
          g.select(VersionDocument, (d) => g.Logic.eq(d.kind, "item")),
          "kind",
          "identifier",
          "number",
        ),
      ),
    ),
    named(
      "Choice rename",
      g.key(
        g.on(
          g.select(ChoiceRename, (c) => c.forward),
          "kind",
          "identifier",
          "number",
          "response",
          "set",
          "old",
        ),
      ),
    ),
    named(
      "Choice rename",
      g.check("Choice_rename_renames", ChoiceRename, (c) => g.Logic.ne(c.old, c.fresh)),
    ),
    named(
      "Choice rename",
      g.check("Two_set_rename_is_a_pair", ChoiceRename, (c) =>
        g.Logic.or([g.Logic.eq(c.set, "only"), g.Logic.eq(c.shape, "pair")]),
      ),
    ),
    named(
      "Choice rename",
      g.contained(
        g.on(ChoiceRename, "kind", "identifier", "number", "response", "shape"),
        g.on(ResponseShape, "kind", "identifier", "number", "response", "shape"),
      ),
    ),
    named(
      "Repair of a version",
      g.counted(
        g.on(VersionRepair, "identifier", "kind", "number"),
        g.fin(VersionDocument, "repairs"),
      ),
    ),
    named(
      "Reference target",
      g.contained(
        g.on(ReferenceTarget, "package", "path", "start", "name", "refKind", "scope"),
        g.on(DocumentReference, "package", "path", "start", "name", "kind", "scope"),
      ),
    ),
    named(
      "Reference target",
      g.contained(g.on(ReferenceTarget, "refKind", "kind"), g.on(RefKindRoot, "kind", "root")),
    ),
    named(
      "Reference target",
      g.contained(g.on(ReferenceTarget, "package"), g.on(PackageBundle, "package")),
    ),
    timebackText,
    timebackBody,
    timebackPackage,
    named("Content JSON", g.contained(g.on(ContentJson, "xml"), g.on(Content, "digest"))),
    named(
      "Content JSON",
      g.contained(
        g.on(VersionDocument, "digest", "extractor"),
        g.on(ContentJson, "xml", "extractor"),
      ),
    ),
    named("Text slot", g.key(g.on(XmlSlot, "xml", "extractor", "place", "to"))),
    named(
      "Media slot",
      g.contained(
        g.on(XmlSlot, "xml", "extractor", g.pred("place"), "after"),
        g.on(XmlSlot, "xml", "extractor", "place", "to"),
      ),
    ),
    named(
      "Media slot",
      g.check("Xml_slot_within", XmlSlot, (s) =>
        g.Logic.and([
          g.Logic.le(s.after, s.from),
          g.Logic.lt(s.from, s.to),
          g.Logic.le(s.to, s.octets),
          g.Logic.lt(s.place, s.slots),
          g.Logic.or([g.Logic.gt(s.place, 0n), g.Logic.eq(s.after, 0n)]),
        ]),
      ),
    ),
    named("Text slot", g.key(g.on(JsonSlot, "xml", "extractor", "place", "to"))),
    named(
      "Media slot",
      g.contained(
        g.on(JsonSlot, "xml", "extractor", g.pred("place"), "after"),
        g.on(JsonSlot, "xml", "extractor", "place", "to"),
      ),
    ),
    named(
      "Media slot",
      g.check("Json_slot_within", JsonSlot, (s) =>
        g.Logic.and([
          g.Logic.le(s.after, s.from),
          g.Logic.lt(s.from, s.to),
          g.Logic.le(s.to, s.octets),
          g.Logic.lt(s.place, s.slots),
          g.Logic.or([g.Logic.gt(s.place, 0n), g.Logic.eq(s.after, 0n)]),
        ]),
      ),
    ),
    named(
      "Media slot",
      g.contained(g.on(XmlSlot, "xml", "octets"), g.on(Content, "digest", "octets")),
    ),
    named(
      "Media slot",
      g.contained(
        g.on(XmlSlot, "xml", "extractor", "slots"),
        g.on(ContentJson, "xml", "extractor", "xmlSlots"),
      ),
    ),
    named(
      "Media slot",
      g.contained(
        g.on(ContentJson, "xml", "extractor", g.pred("xmlSlots")),
        g.on(XmlSlot, "xml", "extractor", "place"),
      ),
    ),
    named(
      "Media slot",
      g.contained(
        g.on(JsonSlot, "xml", "extractor", "octets", "slots"),
        g.on(ContentJson, "xml", "extractor", "octets", "slots"),
      ),
    ),
    named(
      "Media slot",
      g.contained(
        g.on(ContentJson, "xml", "extractor", g.pred("slots")),
        g.on(JsonSlot, "xml", "extractor", "place"),
      ),
    ),
    named(
      "Text slot",
      g.contained(
        g.on(XmlSlotMedia, "xml", "extractor", "place", "fill"),
        g.on(XmlSlot, "xml", "extractor", "place", "fill"),
      ),
    ),
    named(
      "Text slot",
      g.contained(
        g.on(
          g.select(XmlSlot, (s) => g.Logic.eq(s.fill, "media")),
          "xml",
          "extractor",
          "place",
        ),
        g.on(XmlSlotMedia, "xml", "extractor", "place"),
      ),
    ),
    named(
      "Text slot",
      g.contained(
        g.on(XmlSlotReference, "xml", "extractor", "place", "fill"),
        g.on(XmlSlot, "xml", "extractor", "place", "fill"),
      ),
    ),
    named(
      "Text slot",
      g.contained(
        g.on(
          g.select(XmlSlot, (s) => g.Logic.eq(s.fill, "reference")),
          "xml",
          "extractor",
          "place",
        ),
        g.on(XmlSlotReference, "xml", "extractor", "place"),
      ),
    ),
    named("Text slot", g.key(g.on(XmlSlotReference, "xml", "extractor", "start", "name"))),
    named(
      "Text slot",
      g.contained(
        g.on(JsonSlotMedia, "xml", "extractor", "place", "fill"),
        g.on(JsonSlot, "xml", "extractor", "place", "fill"),
      ),
    ),
    named(
      "Text slot",
      g.contained(
        g.on(
          g.select(JsonSlot, (s) => g.Logic.eq(s.fill, "media")),
          "xml",
          "extractor",
          "place",
        ),
        g.on(JsonSlotMedia, "xml", "extractor", "place"),
      ),
    ),
    named(
      "Text slot",
      g.contained(
        g.on(JsonSlotReference, "xml", "extractor", "place", "fill"),
        g.on(JsonSlot, "xml", "extractor", "place", "fill"),
      ),
    ),
    named(
      "Text slot",
      g.contained(
        g.on(
          g.select(JsonSlot, (s) => g.Logic.eq(s.fill, "reference")),
          "xml",
          "extractor",
          "place",
        ),
        g.on(JsonSlotReference, "xml", "extractor", "place"),
      ),
    ),
    named("Text slot", g.key(g.on(JsonSlotReference, "xml", "extractor", "start", "name"))),
    named(
      "Content JSON",
      g.key(
        g.on(
          g.select(JsonSlot, (s) => g.Logic.eq(s.fill, "xml")),
          "xml",
          "extractor",
        ),
      ),
    ),
    named(
      "Content JSON",
      g.check("Json_xml_slot_is_a_value", JsonSlot, (s) =>
        g.Logic.and([
          g.Logic.or([
            g.Logic.ne(s.fill, "xml"),
            g.Logic.and([
              g.Logic.eq(s.encoding, "jsonValue"),
              g.Logic.eq(g.Type.base(s.to), g.Num.add(g.Type.base(s.from), 2n)),
            ]),
          ]),
          g.Logic.or([g.Logic.ne(s.encoding, "jsonValue"), g.Logic.eq(s.fill, "xml")]),
        ]),
      ),
    ),
    named(
      "Content JSON",
      g.check("Xml_slot_holds_no_xml", XmlSlot, (s) =>
        g.Logic.and([g.Logic.ne(s.fill, "xml"), g.Logic.ne(s.encoding, "jsonValue")]),
      ),
    ),
    named(
      "Content JSON",
      g.check("Body_slot_holds_no_xml", BodySlot, (s) => g.Logic.ne(s.encoding, "jsonValue")),
    ),
    named("Media slot", g.key(g.on(BodySlot, "bodyDigest", "place", "to"))),
    named(
      "Media slot",
      g.contained(
        g.on(BodySlot, "bodyDigest", g.pred("place"), "after"),
        g.on(BodySlot, "bodyDigest", "place", "to"),
      ),
    ),
    named(
      "Media slot",
      g.check("Body_slot_within", BodySlot, (s) =>
        g.Logic.and([
          g.Logic.le(s.after, s.from),
          g.Logic.lt(s.from, s.to),
          g.Logic.le(s.to, s.octets),
          g.Logic.lt(s.place, s.slots),
          g.Logic.or([g.Logic.gt(s.place, 0n), g.Logic.eq(s.after, 0n)]),
        ]),
      ),
    ),
    named(
      "Media slot",
      g.contained(
        g.on(BodySlot, "bodyDigest", "octets", "slots"),
        g.on(BodyContent, "bodyDigest", "octets", "slots"),
      ),
    ),
    named(
      "Media slot",
      g.contained(
        g.on(BodyContent, "bodyDigest", g.pred("slots")),
        g.on(BodySlot, "bodyDigest", "place"),
      ),
    ),
    named(
      "Version body",
      g.contained(g.on(VersionDocument, "bodyDigest"), g.on(BodyContent, "bodyDigest")),
    ),
    named(
      "Test structure",
      g.contained(
        g.on(TestStructure, "package", "path", "root"),
        g.on(Document, "package", "path", "root"),
      ),
    ),
    named(
      "Test structure",
      g.contained(
        g.on(
          g.select(VersionDocument, (d) => g.Logic.eq(d.kind, "test")),
          "package",
          "path",
        ),
        g.on(TestStructure, "package", "path"),
      ),
    ),
    named(
      "Test structure",
      g.contained(g.on(StructurePart, "package", "path"), g.on(TestStructure, "package", "path")),
    ),
    named(
      "Test structure",
      g.contained(
        g.on(StructureOutcome, "package", "path"),
        g.on(TestStructure, "package", "path"),
      ),
    ),
    named(
      "Test structure",
      g.contained(
        g.on(StructurePart, "package", "path", g.pred("part")),
        g.on(StructurePart, "package", "path", "part"),
      ),
    ),
    named("Test structure", g.key(g.on(StructurePart, "package", "path", "start"))),
    named(
      "Test structure",
      g.contained(
        g.on(StructurePart, "package", "path", "start", "scopeKind"),
        g.on(Scope, "package", "path", "start", "scopeKind"),
      ),
    ),
    named(
      "Test structure",
      g.contained(
        g.on(StructurePart, "package", "path", "start", "part"),
        g.on(TestPart, "package", "path", "start", "ordinal"),
      ),
    ),
    named(
      "Test structure",
      g.contained(
        g.on(StructureSection, "package", "path", "part", "partStart"),
        g.on(StructurePart, "package", "path", "part", "start"),
      ),
    ),
    named(
      "Test structure",
      g.contained(
        g.on(StructureSection, "package", "path", "start", "partStart", "ordinal"),
        g.on(Section, "package", "path", "start", "part", "ordinal"),
      ),
    ),
    named(
      "Test structure",
      g.contained(
        g.on(StructureSection, "package", "path", "part", g.pred("ordinal")),
        g.on(StructureSection, "package", "path", "part", "ordinal"),
      ),
    ),
    named("Test structure", g.key(g.on(StructureSection, "package", "path", "start"))),
    named(
      "Test structure",
      g.contained(
        g.on(StructureSection, "package", "path", "start", "scopeKind"),
        g.on(Scope, "package", "path", "start", "scopeKind"),
      ),
    ),
    named(
      "Test structure",
      g.contained(
        g.on(StructureItemRef, "package", "path", "part", "ordinal"),
        g.on(StructureSection, "package", "path", "part", "ordinal"),
      ),
    ),
    named(
      "Test structure",
      g.contained(
        g.on(
          g.select(StructureItemRef, (ref) => ref.direct),
          "package",
          "path",
          "part",
          "ordinal",
          "section",
        ),
        g.on(StructureSection, "package", "path", "part", "ordinal", "identifier"),
      ),
    ),
    named(
      "Test structure",
      g.contained(
        g.on(StructureItemRef, "package", "path", "start", "scopeKind"),
        g.on(Scope, "package", "path", "start", "scopeKind"),
      ),
    ),

    named(
      "Test structure",
      g.contained(
        g.on(StructureRule, "package", "path", "owner", "rule", g.pred("place")),
        g.on(StructureRule, "package", "path", "owner", "rule", "place"),
      ),
    ),
    named(
      "Test structure",
      g.contained(
        g.on(StructureOutcome, "package", "path", g.pred("place")),
        g.on(StructureOutcome, "package", "path", "place"),
      ),
    ),
    named(
      "Test item ref",
      g.key(g.on(ReferenceTarget, "package", "path", "start", "name", "kind", "identifier")),
    ),
    named(
      "Test item ref",
      g.contained(
        g.on(StructureItemRef, "package", "path", "start", "name", "kind", "identifier"),
        g.on(ReferenceTarget, "package", "path", "start", "name", "kind", "identifier"),
      ),
    ),
    named(
      "Test item ref",
      g.contained(
        g.on(
          g.select(ReferenceTarget, (t) => g.Logic.eq(t.kind, "item")),
          "package",
          "path",
          "start",
          "name",
          "identifier",
        ),
        g.on(StructureItemRef, "package", "path", "start", "name", "identifier"),
      ),
    ),
  ],
);

/**
 * Each external reference of a bundled package's document: the references {@link ReferenceTarget}
 * must name, every one ("Reference target"). A law's side, read at COMMIT.
 */
export const BundledExternalReference = g.derived(
  "BundledExternalReference",
  g.query(TimebackStored).rule((r) => {
    const { name, package: pkg, path, start } = g.v(DocumentReference, "external");

    return r
      .match(DocumentReference, { name, package: pkg, path, scope: "external", start })
      .match(PackageBundle, { package: pkg })
      .find({ name, package: pkg, path, start });
  }),
);

/**
 * Each external reference a kept version's texts hold a slot for, of the version's package: every
 * one is a {@link ReferenceTarget}, so a GET's join to the served href never drops a slot
 * ("Reference slot"). A law's side, read at COMMIT.
 */
export const VersionReferenceSlot = g.derived(
  "VersionReferenceSlot",
  g
    .query(TimebackStored)
    .rule((r) => {
      const { digest, extractor, package: pkg, path } = g.v(VersionDocument, "xmlRefVersion");
      const { name, start } = g.v(XmlSlotReference, "xmlSlotReference");

      return r
        .match(VersionDocument, { digest, extractor, package: pkg, path })
        .match(XmlSlotReference, { extractor, name, start, xml: digest })
        .find({ name, package: pkg, path, start });
    })
    .rule((r) => {
      const { digest, extractor, package: pkg, path } = g.v(VersionDocument, "jsonRefVersion");
      const { name, start } = g.v(JsonSlotReference, "jsonSlotReference");

      return r
        .match(VersionDocument, { digest, extractor, package: pkg, path })
        .match(JsonSlotReference, { extractor, name, start, xml: digest })
        .find({ name, package: pkg, path, start });
    }),
);

/**
 * Each reference target of a kept version's document, by the version's text: every one has its
 * slot in the stored XML ("Reference slot"), so no reply serves a stored urn. A law's side, read
 * at COMMIT.
 */
export const VersionTarget = g.derived(
  "VersionTarget",
  g.query(TimebackStored).rule((r) => {
    const { digest, extractor, package: pkg, path } = g.v(VersionDocument, "targetVersion");
    const { name, start } = g.v(ReferenceTarget, "versionTarget");

    return r
      .match(VersionDocument, { digest, extractor, package: pkg, path })
      .match(ReferenceTarget, { name, package: pkg, path, start })
      .find({ extractor, name, start, xml: digest });
  }),
);

/**
 * The source digest of each kept version whose document calls an outside grader anywhere (a
 * `CustomOperatorCall` whose class is one of {@link outsideGraderClasses}, in any processing: an
 * AsyncScore anywhere in an item hands each attempt off): every one has its {@link SourceBytes} row
 * ("Source kept"), so no handoff lacks its rawXml. A law's side, read at COMMIT.
 */
export const OutsideGradedSource = g.derived(
  "OutsideGradedSource",
  g.query(TimebackStored).rule((r) => {
    const { package: pkg, path, source } = g.v(VersionDocument, "gradedVersion");
    const { className } = g.v(CustomOperatorCall, "gradedCall");

    return r
      .match(VersionDocument, { package: pkg, path, source })
      .match(CustomOperatorCall, { className, package: pkg, path })
      .where(g.Logic.in(className, [...outsideGraderClasses]))
      .find({ source });
  }),
);

/**
 * Each response a kept item version's renames name: every {@link ResponseShape} row is one, so no
 * shape is stated of a response no rename reads ("Choice rename"). A law's side, read at COMMIT.
 */
export const RenamedResponse = g.derived(
  "RenamedResponse",
  g.query(TimebackStored).rule((r) => {
    const { identifier, kind, number, response } = g.v(ChoiceRename, "renamedResponse");

    return r
      .match(ChoiceRename, { identifier, kind, number, response })
      .find({ identifier, kind, number, response });
  }),
);

/**
 * Each media file a kept version's texts name: a slot's target, of the version's package. Every one
 * is one of the document's own media references (pantry's `MediaReference`), so a GET's join to
 * `Media` never drops a slot ("Media slot"). A law's side, read at COMMIT.
 */
export const VersionMedia = g.derived(
  "VersionMedia",
  g
    .query(TimebackStored)
    .rule((r) => {
      const { digest, extractor, package: pkg, path } = g.v(VersionDocument, "xmlVersion");
      const { target } = g.v(XmlSlotMedia, "xmlSlot");

      return r
        .match(VersionDocument, { digest, extractor, package: pkg, path })
        .match(XmlSlotMedia, { extractor, target, xml: digest })
        .find({ package: pkg, path, target });
    })
    .rule((r) => {
      const { digest, extractor, package: pkg, path } = g.v(VersionDocument, "jsonVersion");
      const { target } = g.v(JsonSlotMedia, "jsonSlot");

      return r
        .match(VersionDocument, { digest, extractor, package: pkg, path })
        .match(JsonSlotMedia, { extractor, target, xml: digest })
        .find({ package: pkg, path, target });
    })
    .rule((r) => {
      const { bodyDigest, package: pkg, path } = g.v(VersionDocument, "bodyVersion");
      const { target } = g.v(BodySlot, "bodySlot");

      return r
        .match(VersionDocument, { bodyDigest, package: pkg, path })
        .match(BodySlot, { bodyDigest, target })
        .find({ package: pkg, path, target });
    }),
);

/**
 * Each part of a structured test as pantry read the stored text: every one is a
 * {@link StructurePart} at its position and ordinal, so no part of the test is left out of its
 * structure ("Test structure"). A law's side, read at COMMIT.
 */
export const StructuredTestPart = g.derived(
  "StructuredTestPart",
  g.query(TimebackStored).rule((r) => {
    const { package: pkg, path } = g.v(TestStructure, "structuredTest");
    const { ordinal, start } = g.v(TestPart, "structuredPart");

    return r
      .match(TestStructure, { package: pkg, path })
      .match(TestPart, { ordinal, package: pkg, path, start })
      .find({ ordinal, package: pkg, path, start });
  }),
);

/**
 * Each direct section of a structured test's part as pantry read the stored text, a section no
 * other section holds: exactly the {@link StructureSection}s, both ways, so no direct section is
 * left out and no nested one is stored as a direct one (pantry numbers a section's ordinal among
 * its own parent's sections; Neon, TIMEBACK-STRUCT r3 d1c-f) ("Test structure"). A law's side, read
 * at COMMIT.
 */
export const StructuredTestSection = g.derived(
  "StructuredTestSection",
  g.query(TimebackStored).rule((r) => {
    const { package: pkg, path } = g.v(TestStructure, "sectionedTest");
    const { start } = g.v(Section, "structuredSection");

    return r
      .match(TestStructure, { package: pkg, path })
      .match(Section, { package: pkg, path, start })
      .where(r.not(Subsection, { package: pkg, path, section: start }))
      .find({ package: pkg, path, start });
  }),
);

/**
 * Each element a test's rule may stand on: a stored part, direct section or item ref, by its
 * position. A rule's holder is one ("Test structure"), so no rule hangs on a nested section or any
 * other element. A law's side, read at COMMIT.
 */
export const StructureOwner = g.derived(
  "StructureOwner",
  g
    .query(TimebackStored)
    .rule((r) => {
      const { package: pkg, path, start } = g.v(StructurePart, "ownerPart");

      return r
        .match(StructurePart, { package: pkg, path, start })
        .find({ package: pkg, path, start });
    })
    .rule((r) => {
      const { package: pkg, path, start } = g.v(StructureSection, "ownerSection");

      return r
        .match(StructureSection, { package: pkg, path, start })
        .find({ package: pkg, path, start });
    })
    .rule((r) => {
      const { package: pkg, path, start } = g.v(StructureItemRef, "ownerRef");

      return r
        .match(StructureItemRef, { package: pkg, path, start })
        .find({ package: pkg, path, start });
    }),
);

/**
 * Each key's latest change, the one no change follows, with every fact it states, its version
 * among them: derived and stored, so a read of a key's state is one probe of this relation's key,
 * whatever the length of the key's history, and never a range over its changes.
 */
export const CurrentChange = g.derived(
  "CurrentChange",
  g.query(TimebackStored).rule((r) => {
    const c = g.v(DocumentChange, "currentChange");
    const fields = {
      at: c.at,
      createdAt: c.createdAt,
      hasMetadata: c.hasMetadata,
      hasOwner: c.hasOwner,
      hasTools: c.hasTools,
      identifier: c.identifier,
      kind: c.kind,
      metadataSeq: c.metadataSeq,
      ownerSeq: c.ownerSeq,
      revision: c.revision,
      seq: c.seq,
      standing: c.standing,
      toolsSeq: c.toolsSeq,
      updatedAt: c.updatedAt,
      version: c.version,
    };

    return r
      .match(DocumentChange, fields)
      .where(
        r.not(DocumentChange, {
          identifier: c.identifier,
          kind: c.kind,
          prior: g.Type.base(c.seq),
        }),
      )
      .find(fields);
  }),
);

/**
 * Each live key's listing as its lists read it: its kind and identifier and the identifier's fold
 * ({@link DocumentKey}), its current version's title fold ({@link VersionListing}), and
 * its change's `at`, version and times. Its key is its change's, `(identifier, kind, at)`: a list
 * finds `at` with the key, so its rows are distinct by construction. Defined as
 * {@link CurrentChange} is, a key's change no change follows, over the changes, the keys and the
 * listings, all insert-only, so it is derived and stored, kept by each write at its own key: a list
 * reads live keys alone, by an index over the order it sorts by, never a withdrawn key, an older
 * version or a version's text.
 */
export const LiveEntry = g.derived(
  "LiveEntry",
  g.query(TimebackStored).rule((r) => {
    const c = g.v(DocumentChange, "liveChange");
    const { titleFolded, titleOrder } = g.v(VersionListing, "liveListing");
    const { identifierFolded, ordinal } = g.v(DocumentKey, "liveKey");

    return r
      .match(DocumentChange, {
        at: c.at,
        createdAt: c.createdAt,
        identifier: c.identifier,
        kind: c.kind,
        seq: c.seq,
        standing: "live",
        updatedAt: c.updatedAt,
        version: c.version,
      })
      .where(
        r.not(DocumentChange, {
          identifier: c.identifier,
          kind: c.kind,
          prior: g.Type.base(c.seq),
        }),
      )
      .match(DocumentKey, { identifier: c.identifier, identifierFolded, kind: c.kind, ordinal })
      .match(VersionListing, {
        identifier: c.identifier,
        kind: c.kind,
        number: c.version,
        titleFolded,
        titleOrder,
      })
      .find({
        at: c.at,
        createdAt: c.createdAt,
        identifier: c.identifier,
        identifierFolded,
        kind: c.kind,
        ordinal,
        titleFolded,
        titleOrder,
        updatedAt: c.updatedAt,
        version: c.version,
      });
  }),
);

/**
 * Each change after the first beside its predecessor: what one step of the key's history reads.
 */
export const ChangeStep = g.derived(
  "ChangeStep",
  g.query(TimebackStored).rule((r) => {
    const change = g.v(DocumentChange, "stepChange");
    const before = g.v(DocumentChange, "stepBefore");

    return r
      .match(DocumentChange, {
        createdAt: change.createdAt,
        hasMetadata: change.hasMetadata,
        hasOwner: change.hasOwner,
        hasTools: change.hasTools,
        identifier: change.identifier,
        kind: change.kind,
        metadataSeq: change.metadataSeq,
        ownerSeq: change.ownerSeq,
        prior: g.Type.base(before.seq),
        revision: change.revision,
        seq: change.seq,
        source: change.source,
        standing: change.standing,
        toolsSeq: change.toolsSeq,
        updatedAt: change.updatedAt,
        version: change.version,
      })
      .match(DocumentChange, {
        createdAt: before.createdAt,
        hasMetadata: before.hasMetadata,
        hasOwner: before.hasOwner,
        hasTools: before.hasTools,
        identifier: change.identifier,
        kind: change.kind,
        metadataSeq: before.metadataSeq,
        ownerSeq: before.ownerSeq,
        revision: before.revision,
        seq: before.seq,
        source: before.source,
        standing: before.standing,
        toolsSeq: before.toolsSeq,
        updatedAt: before.updatedAt,
        version: before.version,
      })
      .find({
        createdAt: change.createdAt,
        hasMetadata: change.hasMetadata,
        hasOwner: change.hasOwner,
        hasTools: change.hasTools,
        identifier: change.identifier,
        kind: change.kind,
        metadataSeq: change.metadataSeq,
        ownerSeq: change.ownerSeq,
        priorCreatedAt: before.createdAt,
        priorHasMetadata: before.hasMetadata,
        priorHasOwner: before.hasOwner,
        priorHasTools: before.hasTools,
        priorMetadataSeq: before.metadataSeq,
        priorOwnerSeq: before.ownerSeq,
        priorRevision: before.revision,
        priorSource: before.source,
        priorStanding: before.standing,
        priorToolsSeq: before.toolsSeq,
        priorUpdatedAt: before.updatedAt,
        priorVersion: before.version,
        revision: change.revision,
        seq: change.seq,
        source: change.source,
        standing: change.standing,
        toolsSeq: change.toolsSeq,
        updatedAt: change.updatedAt,
        version: change.version,
      });
  }),
);

/**
 * Each version beside the change that added it: the version is at most the change's current one.
 */
export const VersionAdded = g.derived(
  "VersionAdded",
  g.query(TimebackStored).rule((r) => {
    const { identifier, kind, number, seq } = g.v(DocumentVersion, "addedVersion");
    const { version } = g.v(DocumentChange, "addedBy");

    return r
      .match(DocumentVersion, { identifier, kind, number, seq })
      .match(DocumentChange, { identifier, kind, seq, version })
      .find({ identifier, kind, number, seq, version });
  }),
);

/**
 * Each version added after the first change beside that change's predecessor: the version is above
 * the predecessor's current one.
 */
export const VersionAfter = g.derived(
  "VersionAfter",
  g.query(TimebackStored).rule((r) => {
    const { identifier, kind, number, seq } = g.v(DocumentVersion, "laterVersion");
    const { seq: priorSeq, version: priorVersion } = g.v(DocumentChange, "laterBefore");

    return r
      .match(DocumentVersion, { identifier, kind, number, seq })
      .match(DocumentChange, { identifier, kind, prior: g.Type.base(priorSeq), seq })
      .match(DocumentChange, { identifier, kind, seq: priorSeq, version: priorVersion })
      .find({ identifier, kind, number, priorVersion, seq });
  }),
);

/**
 * The document level: the stored level, {@link CurrentChange}, and the laws over queries: every
 * key has a latest change, every external reference of a bundled document names its target, and
 * every media file a version's texts name is one of its document's media references.
 */
export const Timeback = g.schema.extend(
  [TimebackStored],
  "Timeback",
  [
    CurrentChange,
    LiveEntry,
    ChangeStep,
    VersionAdded,
    VersionAfter,
    BundledExternalReference,
    VersionMedia,
    VersionReferenceSlot,
    VersionTarget,
    OutsideGradedSource,
    RenamedResponse,
    StructuredTestPart,
    StructuredTestSection,
    StructureOwner,
  ],
  [
    named(
      "Revisions rise",
      g.check("Revision_rises", ChangeStep, (s) => g.Logic.gt(s.revision, s.priorRevision)),
    ),
    named(
      "Loaded history first",
      g.check("Loaded_before_stored", ChangeStep, (s) =>
        g.Logic.or([g.Logic.eq(s.source, "store"), g.Logic.eq(s.priorSource, "timeback")]),
      ),
    ),
    named(
      "Change step",
      g.check("Step_after_live_continues", ChangeStep, (s) =>
        g.Logic.or([
          g.Logic.eq(s.priorStanding, "withdrawn"),
          g.Logic.and([
            g.Logic.or([
              g.Logic.eq(s.source, "timeback"),
              g.Logic.eq(s.createdAt, s.priorCreatedAt),
            ]),
            g.Logic.or([
              g.Logic.eq(s.metadataSeq, s.seq),
              g.Logic.and([
                g.Logic.eq(s.metadataSeq, s.priorMetadataSeq),
                g.Logic.eq(s.hasMetadata, s.priorHasMetadata),
              ]),
            ]),
            g.Logic.or([
              g.Logic.eq(s.ownerSeq, s.seq),
              g.Logic.and([
                g.Logic.eq(s.ownerSeq, s.priorOwnerSeq),
                g.Logic.eq(s.hasOwner, s.priorHasOwner),
              ]),
            ]),
            g.Logic.or([
              g.Logic.eq(s.toolsSeq, s.seq),
              g.Logic.and([
                g.Logic.eq(s.toolsSeq, s.priorToolsSeq),
                g.Logic.eq(s.hasTools, s.priorHasTools),
              ]),
            ]),
          ]),
        ]),
      ),
    ),
    named(
      "Change step",
      g.check("Step_after_withdrawn_revives", ChangeStep, (s) =>
        g.Logic.or([
          g.Logic.eq(s.priorStanding, "live"),
          g.Logic.and([
            g.Logic.eq(s.standing, "live"),
            g.Logic.eq(s.metadataSeq, s.seq),
            g.Logic.eq(s.ownerSeq, s.seq),
            g.Logic.or([g.Logic.ne(s.kind, "test"), g.Logic.eq(s.toolsSeq, s.seq)]),
            g.Logic.or([g.Logic.eq(s.source, "timeback"), g.Logic.eq(s.createdAt, s.updatedAt)]),
          ]),
        ]),
      ),
    ),
    named(
      "Times",
      g.check("Updated_never_falls", ChangeStep, (s) =>
        g.Logic.or([g.Logic.eq(s.source, "timeback"), g.Logic.ge(s.updatedAt, s.priorUpdatedAt)]),
      ),
    ),
    named(
      "Version of a change",
      g.check("Version_never_falls", ChangeStep, (s) => g.Logic.ge(s.version, s.priorVersion)),
    ),
    named(
      "Version of a change",
      g.check("Version_within_its_change", VersionAdded, (v) => g.Logic.le(v.number, v.version)),
    ),
    named(
      "Version of a change",
      g.check("Version_after_its_predecessor", VersionAfter, (v) =>
        g.Logic.gt(v.number, v.priorVersion),
      ),
    ),
    named(
      "Current change",
      g.contained(
        g.on(DocumentKey, "kind", "identifier"),
        g.on(CurrentChange, "kind", "identifier"),
      ),
    ),
    named("Current change", g.key(g.on(CurrentChange, "identifier", "kind"))),

    named(
      "Reference target",
      g.contained(
        g.on(BundledExternalReference, "package", "path", "start", "name"),
        g.on(ReferenceTarget, "package", "path", "start", "name"),
      ),
    ),
    named(
      "Media slot",
      g.contained(
        g.on(VersionMedia, "package", "path", "target"),
        g.on(MediaReference, "package", "path", "target"),
      ),
    ),
    named(
      "Reference slot",
      g.contained(
        g.on(VersionReferenceSlot, "package", "path", "start", "name"),
        g.on(ReferenceTarget, "package", "path", "start", "name"),
      ),
    ),
    named(
      "Source kept",
      g.contained(g.on(OutsideGradedSource, "source"), g.on(SourceBytes, "digest")),
    ),
    named(
      "Choice rename",
      g.contained(
        g.on(ResponseShape, "kind", "identifier", "number", "response"),
        g.on(RenamedResponse, "kind", "identifier", "number", "response"),
      ),
    ),
    named(
      "Test structure",
      g.contained(
        g.on(StructuredTestPart, "package", "path", "start", "ordinal"),
        g.on(StructurePart, "package", "path", "start", "part"),
      ),
    ),
    named(
      "Test structure",
      g.contained(
        g.on(StructuredTestSection, "package", "path", "start"),
        g.on(StructureSection, "package", "path", "start"),
      ),
    ),
    named("Test structure", g.key(g.on(StructuredTestSection, "package", "path", "start"))),
    named(
      "Test structure",
      g.contained(
        g.on(StructureSection, "package", "path", "start"),
        g.on(StructuredTestSection, "package", "path", "start"),
      ),
    ),
    named("Test structure", g.key(g.on(StructureOwner, "package", "path", "start"))),
    named(
      "Test structure",
      g.contained(
        g.on(StructureRule, "package", "path", "owner"),
        g.on(StructureOwner, "package", "path", "start"),
      ),
    ),
    named(
      "Reference slot",
      g.contained(
        g.on(VersionTarget, "xml", "extractor", "start", "name"),
        g.on(XmlSlotReference, "xml", "extractor", "start", "name"),
      ),
    ),
  ],
);
