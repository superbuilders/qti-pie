/**
 * The relations, enumerations and attribute types of Timeback's stored level (`TimebackStored`,
 * `#qti-history/schema.schema.ts`), each with what it holds and why; the laws over them are
 * `#qti-history/laws.schema.ts`'s.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import { EntryPath, PackageName, QtiIdentifier } from "@qti-pie/qti/qti/limits.schema.ts";
import { DocumentReference } from "@qti-pie/qti/qti/references.schema.ts";
import {
  DocumentRoot,
  ExtractorVersion,
  ReferenceKind,
  ReferenceScope,
  ScopeKind,
} from "@qti-pie/qti/qti/rosters.schema.ts";
import {
  foldGrowth,
  listOrderMaxBytes,
  nfcTextMaxBytes,
  regexTextMaxBytes,
  titleFoldMaxBytes,
} from "#qti-history/bounds.schema.ts";
import {
  jsonPointerMaxBytes,
  maxBodyBytes,
  sourceBytesMax,
} from "#qti-history/source-bound.schema.ts";

/**
 * An NCName (Namespaces in XML 1.0, §3), the pattern pantry holds a package's name to, restated
 * here since pantry exports the type and not its pattern.
 *
 * @see {@link https://www.w3.org/TR/xml-names/#NT-NCName | Namespaces in XML 1.0, NCName}
 */
const ncName =
  "[A-Z_a-z\\u{C0}-\\u{D6}\\u{D8}-\\u{F6}\\u{F8}-\\u{2FF}\\u{370}-\\u{37D}\\u{37F}-\\u{1FFF}\\u{200C}-\\u{200D}\\u{2070}-\\u{218F}\\u{2C00}-\\u{2FEF}\\u{3001}-\\u{D7FF}\\u{F900}-\\u{FDCF}\\u{FDF0}-\\u{FFFD}\\u{10000}-\\u{EFFFF}][\\-.0-9A-Z_a-z\\u{B7}\\u{C0}-\\u{D6}\\u{D8}-\\u{F6}\\u{F8}-\\u{37D}\\u{37F}-\\u{1FFF}\\u{200C}-\\u{200D}\\u{203F}-\\u{2040}\\u{2070}-\\u{218F}\\u{2C00}-\\u{2FEF}\\u{3001}-\\u{D7FF}\\u{F900}-\\u{FDCF}\\u{FDF0}-\\u{FFFD}\\u{10000}-\\u{EFFFF}]*";

/**
 * Any text within `bytes` UTF-8 bytes.
 */
const anyText = (bytes: number) => g.str.matchingWithin(g.regexDotAll("^.*$"), bytes);

/**
 * What a version holds: its document, or nothing kept.
 */
export const VersionContent = g.unorderedEnumeration("VersionContent", ["kept", "lost"]);

/**
 * The most UTF-8 bytes of a key's identifier. DRAFT: Timeback's identifiers are unbounded
 * (`z.string()`); the census measures the longest, and this bound is set from it before the load.
 */
export const identifierMaxBytes = 512;

/**
 * A document's identifier as its callers name it: any nonempty text of no control character, within
 * {@link identifierMaxBytes}.
 */
export const DocumentIdentifier = g.str.matchingWithin(
  g.regex("^[^\\u{1}-\\u{1F}\\u{7F}]+$"),
  identifierMaxBytes,
);

/**
 * The NCName a key's documents carry as their `identifier`.
 */
export const DocumentName = g.str.matchingWithin(g.regex(`^${ncName}$`), 255);

/**
 * Who owns a key: the `sub` of the token that created or claimed it (a Cognito user's id, or a
 * client's id under client credentials), printable ASCII. DRAFT bound, set from the census.
 */
export const OwnerSub = g.str.matchingWithin(g.regex("^[!-~]+$"), 256);

/**
 * A choice's or a response's identifier as the source wrote it, before the conversion renamed it,
 * which a stored answer carries. DRAFT bound.
 */
export const SourceIdentifier = g.str.matchingWithin(g.regex("^[^\\u{1}-\\u{1F}\\u{7F}]*$"), 255);

/**
 * Who made a change: TimeBack, whose history the bulk load states as it was, or this store.
 */
export const ChangeSource = g.unorderedEnumeration("ChangeSource", ["store", "timeback"]);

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
 * An API time of a document (`createdAt`, `updatedAt`), in microseconds since the Unix epoch and
 * whole milliseconds, the precision of TimeBack's `timestamptz(3)` columns ("Times in milliseconds"
 * refuses a stored time of another precision; a live write's is the clock rounded as PostgreSQL
 * rounds into `timestamptz(3)`, `stampedNow` of `#qti-history/stamp.schema.ts`): a value the writer
 * states, never a stamped transaction time, since a loaded change carries TimeBack's time and
 * grizzle stamps a clock only with the call's own (QTI-service's timeback-layer-review G4).
 */
export const DocumentTime = g.checkedRefinement("DocumentTime", g.int8, (t) =>
  g.between(t, 0n, timeTop - 1n),
);

/**
 * A metadata value: any JSON value (RFC 8259) a document's `metadata` holds, a scalar, an array and
 * `null` among them, exactly as its writer sent it, as its RFC 8785 canonical form (JCS) but that a
 * string or member name sent in no NFC is spelled in ASCII, each code unit above U+007F its
 * `\uXXXX` escape, so the text is in NFC and its value is the one sent, UTF-8: the text leads with
 * a JSON value's first character and holds no control character, which JCS escapes. The writer
 * spells it; equal values are equal texts. A list filters on its strings, every one of them stored
 * beside it in NFC ({@link MetadataString}), so a path a write adds is filterable at once. Within
 * the most bytes PostgreSQL checks as NFC, the stored text's own bound.
 */
export const MetadataJson = g.str.matchingWithin(
  g.regex('^["\\-0-9\\[ftn{][^\\u{1}-\\u{1F}]*$'),
  nfcTextMaxBytes,
);

/**
 * A metadata path as a list filter names it: its object keys from the root, joined by `.`, the
 * filter field's own separator, so no key of a stored path holds a `.`; with its depth, the number
 * of keys, since the root (no key) and a key `""` both join to the empty text. DRAFT bound, set
 * from the census.
 */
export const MetadataPath = anyText(1024);

/**
 * A string a metadata value holds: any text within the bytes PostgreSQL's regex engine reads.
 */
export const MetadataText = anyText(regexTextMaxBytes);

/**
 * A tool a test's `toolsEnabled` names, any text as TimeBack's `z.record(z.string(), …)` admits.
 * DRAFT bound, set from the census.
 */
export const ToolName = anyText(255);

/**
 * The most bytes of an identifier's fold: an identifier's bound times the most a fold lengthens a
 * text.
 */
export const identifierFoldMaxBytes = foldGrowth * identifierMaxBytes;

/**
 * An identifier folded for a list's search, within {@link identifierFoldMaxBytes}.
 */
export const IdentifierFold = anyText(identifierFoldMaxBytes);

/**
 * Each document key, kept for good once written: its NCName (`name`, unique per kind, given at the
 * key's first admission), its identifier's fold, and its place in TimeBack's insert order over its
 * floor ("Document key", "Created after the load").
 */
export const DocumentKey = g.relation(
  "DocumentKey",
  {
    identifier: DocumentIdentifier,
    kind: DocumentRoot.one,
    identifierFolded: IdentifierFold,
    name: QtiIdentifier,
    ordinal: g.natural,
    ordinalFloor: g.natural,
  },
  (k) => [k.identifier, k.kind],
);

/**
 * The one revision floor: the greatest revision committed upstream across items, tests and stimuli,
 * tombstoned rows included (upstream never hard-deletes), read after the write pause and given by
 * the load's driver. Every change this store makes is above it: a live write's revision is computed
 * from it. The loader writes its one row at the freeze; until then no change of this store commits
 * ("Above the floor"). `ordinal` is the greatest row identity of TimeBack's documents, so every key
 * a create makes is placed after every loaded one ("Created after the load").
 */
export const RevisionFloor = g.relation(
  "RevisionFloor",
  {
    feedbackOrdinal: g.natural,
    floor: g.natural,
    ordinal: g.natural,
    source: ChangeSource.one,
  },
  (f) => [f.source],
);

/**
 * A key's standing: live, or withdrawn (Timeback's delete).
 */
export const Standing = g.enumeration("Standing", ["live", "withdrawn"]);

/**
 * Why an unconditional or conditional PUT is not admitted, in TimeBack's order of answers: its key
 * is missing or withdrawn (404), its caller may not write the owner's document (403), or the
 * document is at no revision its If-Match names (412).
 */
export const PutOutcome = g.unorderedEnumeration("PutOutcome", [
  "forbidden",
  "mismatch",
  "missing",
]);

/**
 * A PUT that is not admitted, by its outcome: inserted by the PUT's own rule from its one decision
 * only where the PUT is not admitted, and refused by that outcome's law, so the call rolls back
 * whole and its refusal names the 404, 403 or 412 ("No PUT of a missing key", "No PUT the caller
 * may not make", "No PUT at another revision"). No row is ever stored.
 */
export const PutAttempt = g.relation(
  "PutAttempt",
  { identifier: DocumentIdentifier, kind: DocumentRoot.one, outcome: PutOutcome.one },
  (p) => [p.identifier, p.kind],
);

/**
 * One change of a key (content, metadata, tools, withdrawal, revival, owner), closed: its `at` the
 * database's clock, stamped, the log's order, never served; its `seq` gapless from 0 and a key
 * ("Changes gapless"), `prior` its predecessor's; its source, standing, the API's times, the floor
 * it was written over, the kept version the key serves after it, and the change whose owner,
 * metadata and tools hold, each with whether it is present.
 */
export const DocumentChange = g.relation(
  "DocumentChange",
  g.withComputed(
    {
      identifier: DocumentIdentifier,
      kind: DocumentRoot.one,
      at: g.transactionTime,
      createdAt: DocumentTime,
      floor: g.natural,
      hasMetadata: g.bool,
      hasOwner: g.bool,
      hasTools: g.bool,
      metadataSeq: g.natural,
      ownerSeq: g.natural,
      seq: g.natural,
      source: ChangeSource.one,
      standing: Standing.one,
      toolsSeq: g.natural,
      updatedAt: DocumentTime,
      version: g.natural,
    },
    (c) => ({ prior: g.computed(g.int8, g.cast(g.int8, g.sub(c.seq, 1n))) }),
  ),
  (c) => [c.identifier, c.kind, c.at],
);

/**
 * A change's revision, the ETag TimeBack serves: TimeBack's own for a loaded change, as upstream
 * held it (0 for a row stored before upstream's revision column), and one past the greater of the
 * change it follows and the floor for this store's. A loaded history row held none, so it has no
 * row here: a missing value is a row absent, never a number made up. `floor` and `source` are the
 * change's own ("Revision of a change"), so "Above the floor" reads one row.
 */
export const ChangeRevision = g.relation(
  "ChangeRevision",
  {
    identifier: DocumentIdentifier,
    kind: DocumentRoot.one,
    floor: g.natural,
    revision: g.natural,
    seq: g.natural,
    source: ChangeSource.one,
  },
  (c) => [c.identifier, c.kind, c.seq],
);

/**
 * A loaded current change whose version was repaired by hand ("Repaired at the store's revision"):
 * stored as its version with the repaired text, its revision the store's first, `floor + 1`, never
 * TimeBack's, which no longer names its text. The loader states it after the freeze's floor, with
 * that revision ({@link ChangeRevision}).
 */
export const RepairedRevision = g.relation(
  "RepairedRevision",
  { identifier: DocumentIdentifier, kind: DocumentRoot.one, seq: g.natural },
  (r) => [r.identifier, r.kind, r.seq],
);

/**
 * Every number a key's history holds, gapless from 0 ("Versions gapless"), `prior` its
 * predecessor's: `kept` or `lost` (a version the source store never kept, or whose content no
 * conversion admits: `?version=` answers 404 there, as Timeback does), and the change that added it
 * ("Version of a change").
 */
export const DocumentVersion = g.relation(
  "DocumentVersion",
  g.withComputed(
    {
      identifier: DocumentIdentifier,
      kind: DocumentRoot.one,
      content: VersionContent.one,
      number: g.natural,
      seq: g.natural,
    },
    (v) => ({ prior: g.computed(g.int8, g.cast(g.int8, g.sub(v.number, 1n))) }),
  ),
  (v) => [v.identifier, v.kind, v.number],
);

/**
 * The kept arm, the pantry document a kept version is ("Version kind", "Document of its kind"): its
 * root is the key's kind, its identifier the key's name, and its text's digest and extractor are
 * carried, held equal to the document's, so a GET goes from the version straight to the content;
 * `source`, the digest of the source it was written from, as its writer sent it, raw, which a write
 * compares with its own source's to tell whether its content changed; `sourceIdentifier`, the
 * identifier its source's root carried as written, which may differ from the key and from the
 * NCName the stored document carries; the digests of its column title and of the title its root
 * names ({@link TitleBytes}); and the counts of its choice renames, response renames and repairs,
 * families fixed at insert.
 */
export const VersionDocument = g.relation(
  "VersionDocument",
  {
    identifier: DocumentIdentifier,
    kind: DocumentRoot.one,
    digest: g.sha256,
    extractor: ExtractorVersion.one,
    name: QtiIdentifier,
    number: g.natural,
    package: PackageName,
    path: EntryPath,
    renamedResponses: g.natural,
    renames: g.natural,
    repairs: g.natural,
    rootTitleDigest: g.sha256,
    seq: g.natural,
    source: g.sha256,
    sourceIdentifier: DocumentIdentifier,
    titleDigest: g.sha256,
  },
  (d) => [d.identifier, d.kind, d.number],
);

/**
 * Each kept version's sent digest: the SHA-256 of the UTF-8 of the document its writer sent, its
 * XML declaration cut, as upstream stored it (`raw_xml`) and compared a PUT with it. A PUT whose
 * sent digest is its key's current version's stores no version, and one whose sent digest differs
 * stores one, whatever the converter makes of it. PostgreSQL computes it in the write from the text
 * the writer passes, which nothing stores; a loaded version's is the digest of T0's `raw_xml`, a
 * repaired version's included, so a re-PUT of the raw form is no change ("Sent of a version").
 */
export const VersionSent = g.relation(
  "VersionSent",
  { identifier: DocumentIdentifier, kind: DocumentRoot.one, number: g.natural, sent: g.sha256 },
  (s) => [s.identifier, s.kind, s.number],
);

/**
 * Each kept version that is a re-derivation: the converter run again over the very bytes its
 * `origin` was derived from (the sent text, or a hand-repaired version's repaired text), stored as
 * a new version (one above the key's greatest, as every new version is) by the change `seq`, which
 * follows the change that held `origin` current; it carries its origin's sent digest, copied, so a
 * PUT of the text the origin was sent as is still no change. A version with no row was derived from
 * bytes a writer sent ("Re-derivation"). The origin is a column, not `number - 1`: a lost version
 * may follow a key's current one.
 */
export const VersionRederived = g.relation(
  "VersionRederived",
  {
    identifier: DocumentIdentifier,
    kind: DocumentRoot.one,
    number: g.natural,
    origin: g.natural,
    seq: g.natural,
  },
  (v) => [v.identifier, v.kind, v.number],
);

/**
 * An item's interaction type as the old service named it, in its extraction's order (the first of
 * these interactions the item holds), or `unknown` where it holds none: what a `?version=N` read
 * serves beside the root's title.
 */
export const InteractionType = g.unorderedEnumeration("InteractionType", [
  "choice",
  "text-entry",
  "extended-text",
  "inline-choice",
  "match",
  "order",
  "associate",
  "select-point",
  "graphic-order",
  "graphic-associate",
  "graphic-gap-match",
  "hotspot",
  "hottext",
  "slider",
  "drawing",
  "media",
  "upload",
  "gap-match",
  "portable-custom",
  "unknown",
]);

/**
 * Each kept item version's interaction type, as its source names it: every kept item version has
 * one and only an item's ("Version kind"), so no read derives it from the source.
 */
export const VersionInteraction = g.relation(
  "VersionInteraction",
  {
    identifier: DocumentIdentifier,
    kind: DocumentRoot.only(["item"]),
    number: g.natural,
    type: InteractionType.one,
  },
  (v) => [v.identifier, v.kind, v.number],
);

/**
 * A title's order key: the title's UTF-8 bytes in ASCII, each byte below 0x7E itself and each other
 * byte `~` and two characters of 0x40 to 0x4F, so its byte order is the title's (TimeBack's `title
 * COLLATE "C"`), and it is a text in NFC, which a stored text must be and a title need not be.
 */
export const ListOrderKey = g.str.matchingWithin(g.regex("^[\\u{1}-\\u{7E}]*$"), listOrderMaxBytes);

/**
 * The most bytes of a title's fold: the most bytes a stored text holds.
 */
export const listFoldMaxBytes = titleFoldMaxBytes;

/**
 * A title folded for a list's search (in NFC, as every stored text is), and a list's search term,
 * within {@link listFoldMaxBytes}. No index holds it: a search tests every live key of the kind.
 */
export const ListFold = anyText(listFoldMaxBytes);

/**
 * The most bytes of a prompt's fold: the most bytes a stored text holds. A prompt is read from a
 * version's stored body, which no relation bounds and which upstream stored in no NFC, so the
 * prompt's own bound is derived from this one, {@link promptMaxBytes}, and not this one from it.
 */
export const promptFoldMaxBytes = nfcTextMaxBytes;

/**
 * The most bytes of an item's prompt: the most bytes whose fold, lengthened at most `foldGrowth`
 * times, stays within {@link promptFoldMaxBytes}, 59,652,323. A longer prompt is refused, since
 * PostgreSQL could not hold its fold as an NFC text.
 */
export const promptMaxBytes = Math.floor(promptFoldMaxBytes / foldGrowth);

/**
 * An item version's prompt folded for its list's `search=`, within {@link promptFoldMaxBytes}.
 */
export const PromptFold = anyText(promptFoldMaxBytes);

/**
 * Each kept version's listing: its title, as the version's document names it, as the order key a
 * list sorts by (TimeBack's byte order) and folded for a list's search, so no list reads a
 * version's text. The title itself is served from the version's reply, byte for byte, never from
 * here: a stored text is in NFC, and a title need not be. Its writer states it, one a kept version
 * ("Listing of a version"). The identifier's fold is its key's alone ({@link DocumentKey}), stated
 * once, so a key's search by identifier never turns on which of its versions is current.
 */
export const VersionListing = g.relation(
  "VersionListing",
  {
    identifier: DocumentIdentifier,
    kind: DocumentRoot.one,
    number: g.natural,
    titleFolded: ListFold,
    titleOrder: ListOrderKey,
  },
  (l) => [l.identifier, l.kind, l.number],
);

/**
 * Each owner a change states present, exactly where the change says `hasOwner` at its own seq
 * ("Fact of a change").
 */
export const DocumentOwner = g.relation(
  "DocumentOwner",
  { identifier: DocumentIdentifier, kind: DocumentRoot.one, owner: OwnerSub, seq: g.natural },
  (o) => [o.identifier, o.kind, o.seq],
);

/**
 * A list fact's value as TimeBack's columns held it: an item's type, a test's subject or grade, a
 * test part's mode. Any text within a title's order key's bytes.
 */
export const ListFactValue = anyText(listOrderMaxBytes);

/**
 * Each kept item version's type, TimeBack's `assessment_items.type` (lists' `type=` and `filter=`):
 * a loaded current row's own column, else upstream's type extraction over the version's source, the
 * type {@link VersionInteraction} holds, never pantry's admission of the converted text, which may
 * name its interactions otherwise. One a kept item version ("Facts of a list").
 */
export const VersionItemType = g.relation(
  "VersionItemType",
  {
    identifier: DocumentIdentifier,
    kind: DocumentRoot.one,
    itemType: ListFactValue,
    number: g.natural,
  },
  (v) => [v.identifier, v.kind, v.number],
);

/**
 * Each kept test version's count of item refs, TimeBack's `cardinality(item_identifiers)` (lists'
 * `qti-assessment-item-count` and `hasQuestions=`): a loaded current row's own `item_identifiers`,
 * else the count of its {@link StructureItemRef} rows, duplicates kept. One a kept test version
 * ("Facts of a list").
 */
export const VersionItemCount = g.relation(
  "VersionItemCount",
  { identifier: DocumentIdentifier, kind: DocumentRoot.one, items: g.natural, number: g.natural },
  (v) => [v.identifier, v.kind, v.number],
);

/**
 * Which mode of a test part a mode value is: its `navigationMode` or its `submissionMode`.
 */
export const TestModeKind = g.unorderedEnumeration("TestModeKind", ["navigation", "submission"]);

/**
 * The text fields a list's filter compares: TimeBack's `identifier`, `title` (by its order key),
 * `owner`, an item's `type`, a test's `qti-subject` and `qti-grade`.
 */
export const ListTextField = g.unorderedEnumeration("ListTextField", [
  "grade",
  "identifier",
  "owner",
  "subject",
  "title",
  "type",
]);

/**
 * The time fields a list's filter compares: TimeBack's `createdAt` and `updatedAt`.
 */
export const ListTimeField = g.unorderedEnumeration("ListTimeField", ["createdAt", "updatedAt"]);

/**
 * A filter's comparisons that hold of a value it holds: TimeBack's `=`, `<`, `<=`, `>` and `>=`
 * (`!=`, which holds of a value absent, is a clause of its own).
 */
export const ListOp = g.unorderedEnumeration("ListOp", ["eq", "ge", "gt", "le", "lt"]);

/**
 * The equality facets a list of one facet value reads.
 */
export const ListFacet = g.unorderedEnumeration("ListFacet", [
  "grade",
  "navigation",
  "submission",
  "subject",
  "type",
]);

/**
 * Each mode a kept test version's parts hold in its body's JSON copy (`qti-test-part`), TimeBack's
 * `navigationMode=` and `submissionMode=`, each distinct value once. A test written as XML alone
 * holds none ("Facts of a list").
 */
export const VersionTestMode = g.relation(
  "VersionTestMode",
  {
    identifier: DocumentIdentifier,
    kind: DocumentRoot.one,
    mode: TestModeKind.one,
    number: g.natural,
    value: ListFactValue,
  },
  (v) => [v.identifier, v.kind, v.number, v.mode, v.value],
);

/**
 * An item version's prompt folded, TimeBack's items' `search=` (`lower(body->>'qti-prompt-text')`):
 * read from the version's stored body, which an update merges over its predecessor's as upstream's
 * did, so a prompt a loaded body holds outlives every write that sends none. None where the body
 * holds none or JSON `null` ("Facts of a list").
 */
export const VersionPrompt = g.relation(
  "VersionPrompt",
  {
    identifier: DocumentIdentifier,
    kind: DocumentRoot.one,
    number: g.natural,
    promptFolded: PromptFold,
  },
  (v) => [v.identifier, v.kind, v.number],
);

/**
 * Which tag of a test's metadata a facet is: its `subject` or its `grade`.
 */
export const MetadataFacetKind = g.unorderedEnumeration("MetadataFacetKind", ["grade", "subject"]);

/**
 * A test's subject or grade, TimeBack's `subject` and `grade` columns, as the change that last set
 * them states them: lists' `subject=`, `grade=`, `qti-subject` and `qti-grade`, and items'
 * `subject=` and `grade=`. A change sets them where it sets the key's metadata pointer
 * (`metadataSeq` its own seq), and they stand until the next such change, as upstream's columns
 * stood until a write carrying metadata: a live write's from its metadata, a loaded change's from
 * TimeBack's own columns, which need not follow its metadata and stand where it holds none. None
 * where the column is `NULL` ("Facts of a list").
 */
export const MetadataFacet = g.relation(
  "MetadataFacet",
  {
    identifier: DocumentIdentifier,
    kind: DocumentRoot.one,
    facet: MetadataFacetKind.one,
    seq: g.natural,
    value: ListFactValue,
  },
  (f) => [f.identifier, f.kind, f.seq, f.facet],
);

/**
 * The metadata value a change wrote, `{}` and `null` included: a row exactly where the change says
 * `hasMetadata` at its own seq, none where it left the document with no metadata. `strings` counts
 * its {@link MetadataString} family.
 */
export const DocumentMetadata = g.relation(
  "DocumentMetadata",
  {
    identifier: DocumentIdentifier,
    kind: DocumentRoot.one,
    seq: g.natural,
    strings: g.natural,
    value: MetadataJson,
  },
  (m) => [m.identifier, m.kind, m.seq],
);

/**
 * Each string a change's metadata value holds where a list filter finds it, by its path: what
 * TimeBack's list filter reads, every path included, so a path a write adds is filterable the
 * moment it commits, with no schema change. TimeBack's filter is a lax-mode jsonpath, `$."k1"…."kn"
 * ? (@ op "v")`, whose bound is always a string, so it finds only strings, never a number, a
 * boolean or `null`. Its writer extracts the rows from the parsed canonical value, PostgreSQL's own
 * `jsonb_path_exists` its oracle: walking from the root with an array depth that each key resets to
 * 0, a string is a row at the keys walked (`depth` of them, joined by `.`) where its array depth is
 * at most 2; an array is entered while the depth is below 2; an object's members are entered while
 * the depth is at most 1; a key holding a `.` is on no path a filter can name, so its subtree is
 * skipped. Every key and string is its NFC. The rows are a set. A value holding `\u0000` or an
 * unpaired surrogate is refused at the write, as `jsonb` refuses it, and so is one with a path or
 * string past its bound, never one with a row dropped. A family its metadata row counts, fixed when
 * that row is inserted. Keyed by the string's digest, since a string may be longer than a key
 * holds.
 */
export const MetadataString = g.relation(
  "MetadataString",
  g.withComputed(
    {
      identifier: DocumentIdentifier,
      kind: DocumentRoot.one,
      depth: g.natural,
      path: MetadataPath,
      place: g.natural,
      seq: g.natural,
      strings: g.natural,
      value: MetadataText,
    },
    (m) => ({ valueDigest: g.computed(g.sha256, g.sha256Of(m.value)) }),
  ),
  (m) => [m.identifier, m.kind, m.seq, m.depth, m.path, m.valueDigest],
);

/**
 * A test's `toolsEnabled` a change wrote, `{}` included: a row exactly where the change says
 * `hasTools` at its own seq. Its tools are {@link TestTool}'s rows, a family counted by `tools`,
 * fixed when the row is inserted. A change of a test's tools alone is a change of no new version,
 * with its own pointer (`toolsSeq`), as metadata's is.
 */
export const TestTools = g.relation(
  "TestTools",
  { identifier: DocumentIdentifier, kind: DocumentRoot.one, seq: g.natural, tools: g.natural },
  (t) => [t.identifier, t.kind, t.seq],
);

/**
 * One tool of a test's `toolsEnabled` (`Record<string, boolean>`): its name and whether it is on.
 */
export const TestTool = g.relation(
  "TestTool",
  {
    identifier: DocumentIdentifier,
    kind: DocumentRoot.one,
    enabled: g.bool,
    place: g.natural,
    seq: g.natural,
    tool: ToolName,
    tools: g.natural,
  },
  (t) => [t.identifier, t.kind, t.seq, t.tool],
);

/**
 * Which of an interaction's choice sets a choice is in: its one set, or the first or second set of
 * a two-set interaction (a match interaction's two `qti-simple-match-set`s, a gap match's gap texts
 * and gaps), whose `directedPair` answer names one choice of each by its position in the pair.
 */
export const ChoiceSet = g.unorderedEnumeration("ChoiceSet", ["first", "only", "second"]);

/**
 * How a stored answer names a choice of a response: as a bare identifier (a choice, order, inline
 * choice, hotspot, hottext or graphic order interaction's), or inside a pair (an associate or
 * graphic associate interaction's `pair`; a match, gap match or graphic gap match interaction's
 * `directedPair`). The converter writes it from the interaction it reads, so no reader derives it
 * from a declared base type.
 */
export const ChoiceShape = g.unorderedEnumeration("ChoiceShape", ["identifier", "pair"]);

/**
 * Each response of a kept item version whose choices the conversion renamed, with the one shape a
 * stored answer names them in ({@link ChoiceShape}): every rename of the response states it, held
 * equal here, so no two renames of one response disagree on how an answer is read.
 */
export const ResponseShape = g.relation(
  "ResponseShape",
  {
    identifier: DocumentIdentifier,
    kind: DocumentRoot.one,
    number: g.natural,
    response: DocumentName,
    shape: ChoiceShape.one,
  },
  (r) => [r.identifier, r.kind, r.number, r.response],
);

/**
 * Each choice identifier the conversion renamed in one kept item version, per interaction (by its
 * `response`) and deterministic, keyed by the new identifier, which is unique in the version, so a
 * reply's choice maps back to the one source identifier it was. A source identifier the two sets of
 * a two-set interaction both use is two renames, told apart by `set`, which a stored answer's pair
 * position names. A source identifier duplicated within one set is one rename for each duplicate
 * the conversion renamed, and `forward` marks the one choice a stored answer naming that identifier
 * means: the choice production's grader resolves it to, proven by replay. Where that choice kept
 * its identifier, no rename is forward and a stored answer's identifier stands as it is. `shape` is
 * how a stored answer names the choice, its response's ({@link ResponseShape}); a rename in a
 * two-set interaction's first or second set is in a `directedPair`, so its shape is `pair`.
 */
export const ChoiceRename = g.relation(
  "ChoiceRename",
  {
    identifier: DocumentIdentifier,
    kind: DocumentRoot.one,
    forward: g.bool,
    fresh: DocumentName,
    number: g.natural,
    old: SourceIdentifier,
    place: g.natural,
    renames: g.natural,
    response: DocumentName,
    set: ChoiceSet.one,
    shape: ChoiceShape.one,
  },
  (c) => [c.identifier, c.kind, c.number, c.fresh],
);

/**
 * How a source response came to a converted identifier: a copy a split response's stored answer
 * feeds (`split`), a text entry's response nothing scores, fed nothing (`unscored-text`), or a
 * rename by rule alone, the response's one new identifier, which its stored answer moves to
 * (`renamed`).
 */
export const ResponseRenameKind = g.unorderedEnumeration("ResponseRenameKind", [
  "renamed",
  "split",
  "unscored-text",
]);

/**
 * Each response identifier the conversion renamed in one kept item version (a source's non-NCName
 * identifier written as an NCName, or a response two interactions shared bound apart), keyed by the
 * new identifier, unique in the version: `old` is the identifier as the source wrote it, the key a
 * stored answer carries, and `fresh` the converted one, which {@link ChoiceRename} and
 * {@link ResponseShape} name; and how (`renameKind`, {@link ResponseRenameKind}), one kind for all of
 * one source response's renames ("Response rename"). A grading gives a stored answer's value under
 * `old` to each `split` copy, and to the response that kept `old`; nothing to an `unscored-text`
 * copy; and moves it to a `renamed` response's one new identifier, which a `renamed` response has
 * exactly one of (`copy` 0); then applies each response's choice renames.
 */
export const ResponseRename = g.relation(
  "ResponseRename",
  {
    identifier: DocumentIdentifier,
    kind: DocumentRoot.one,
    copy: g.natural,
    fresh: DocumentName,
    number: g.natural,
    old: SourceIdentifier,
    place: g.natural,
    renameKind: ResponseRenameKind.one,
    renamedResponses: g.natural,
  },
  (r) => [r.identifier, r.kind, r.number, r.fresh],
);

/**
 * Each response of a kept item version whose values the conversion shifted (a slider whose source
 * range starts below 0, which QTI 3.0.1's XSD forbids): `offset`, exact, is the converted value
 * less the source's, `converted = source + offset`, for every value of the response, its bounds and
 * every literal its processing compares it with, so a value a TimeBack player posts, raw in the
 * source's terms, grades as the old service graded it once `offset` is added. Never 0: a response
 * not shifted has no row.
 */
export const ResponseValueShift = g.relation(
  "ResponseValueShift",
  {
    identifier: DocumentIdentifier,
    kind: DocumentRoot.one,
    number: g.natural,
    offset: g.numeric,
    response: DocumentName,
  },
  (r) => [r.identifier, r.kind, r.number, r.response],
);

/**
 * Each gap of a gap match interaction the conversion wrote apart where the source repeated one gap
 * identifier: the response, the repeated identifier (`gap`), and each of its gaps in document
 * order, `place` from 0, by the identifier the converted item gives it (`copy`; the first keeps the
 * source's). A grading gives the k-th pair a stored answer posts naming the repeated identifier to
 * its k-th gap.
 */
export const GapRename = g.relation(
  "GapRename",
  {
    identifier: DocumentIdentifier,
    kind: DocumentRoot.one,
    copy: DocumentName,
    gap: DocumentName,
    number: g.natural,
    place: g.natural,
    response: DocumentName,
  },
  (r) => [r.identifier, r.kind, r.number, r.response, r.gap, r.place],
);

/**
 * A repair the conversion made, by the step's id as the converter records it: `codemod <id>` and
 * `fallback <id>` for qti-pie's text rules, shims and tree fallbacks, `step <id>` for the TimeBack
 * item conversion's tree steps, and `C-<RULE-ID>` for alphatest-import's converter rules of the
 * TimeBack profile. A validated text, not a closed roster: the converter's rules grow with every
 * census turn, and nothing reads a repair by handle; the authors' list is a query over them. A
 * rule's detail is the converter's record, not the store's: the id is what is kept.
 */
export const repairRulePattern =
  "^(?:(?:codemod|fallback|step) [a-z0-9]+(?:-[a-z0-9]+)*|C-[A-Z0-9]+(?:-[A-Z0-9]+)*)$";

/**
 * A repair rule's id as {@link VersionRepair} stores it: {@link repairRulePattern}, within 128 UTF-8
 * bytes.
 */
export const RepairRule = g.str.matchingWithin(g.regex(repairRulePattern), 128);

/**
 * Each repair the conversion made to one kept version: the record that replaces every grading-time
 * fallback, so the store's content stands on its own and the authors' list is a query.
 */
export const VersionRepair = g.relation(
  "VersionRepair",
  {
    identifier: DocumentIdentifier,
    kind: DocumentRoot.one,
    number: g.natural,
    place: g.natural,
    repair: RepairRule,
    repairs: g.natural,
  },
  (r) => [r.identifier, r.kind, r.number, r.repair],
);

/**
 * The key each external reference of a bundled document names: a test's item ref, an item's
 * stimulus ref, keyed by pantry's `DocumentReference` row (its element and attribute), so the
 * target is a typed key, in document order, with no href parsed at read time. It is a fact of the
 * document's bytes: the key need not exist, since TimeBack never checks a test's refs on write and
 * its `/questions` drops a ref whose item is missing or withdrawn, so a reader reads each target's
 * current standing. An item write's stimulus refs name live stimuli, which the API checks before
 * the write. `refKind` and `scope` copy the reference's own, `scope` always `external` (a TimeBack
 * package holds one document, so every reference it makes leaves it), which a plain containment
 * into pantry's row then holds; `kind` is the root `refKind` names. Its href as the source wrote it
 * is the source's own, which every reply serves.
 */
export const ReferenceTarget = g.relation(
  "ReferenceTarget",
  {
    identifier: DocumentIdentifier,
    kind: DocumentRoot.one,
    name: DocumentReference.heading.name,
    package: PackageName,
    path: EntryPath,
    refKind: ReferenceKind.one,
    scope: ReferenceScope.only(["external"]),
    start: DocumentReference.heading.start,
  },
  (r) => [r.package, r.path, r.start, r.name],
);

/**
 * A title's bytes as its writer sent them, stored once by the SHA-256 PostgreSQL computes of them:
 * a version's column title and the title its source's root carried (`VersionDocument.titleDigest`,
 * `rootTitleDigest`). Bytes, not a text: 236 of TimeBack's item titles are not NFC, which the
 * store's text refuses. A version names its titles by digest so a write that computes the version's
 * number in its statement states them through parameters; both writers insert the bytes as a host
 * fact, an exact repeat inserting nothing ("Title kept").
 */
export const TitleBytes = g.relation(
  "TitleBytes",
  g.withComputed({ bytes: g.bytea.any }, (b) => ({
    titleDigest: g.computed(g.sha256, g.sha256Of(b.bytes)),
  })),
  (b) => [b.titleDigest],
);

/**
 * A version's source, the bytes its writer sent (TimeBack's stored `raw_xml` for a loaded version),
 * every media address in them written as its slot's placeholder (`urn:timeback:media:<64 hex>`, the
 * address's digest), stored once by the SHA-256 PostgreSQL computes of those bytes, which is
 * `VersionDocument.source` of every version written from them. Every reply serves its `rawXml`, its
 * content JSON and its student view from the source, its slots filled with fresh addresses, and no
 * reply serves the converted text, which only grading reads. Bytes, not a text: 698 of TimeBack's
 * 3,474,331 sources are not NFC. With each address its digest's placeholder, the stored bytes are a
 * function of the sent bytes modulo media addresses, and no address of ours is ever stored.
 * `octets` is the bytes' length as the writer states it, `slots` its count of slots. Kept for every
 * kept version ("Source kept"). The bytes are UTF-8 of at most {@link sourceBytesMax}, the most a
 * sent document upstream admits can store, by the column's CHECK, so every source reads as text and
 * no admitted write is refused by it.
 */
export const SourceBytes = g.relation(
  "SourceBytes",
  g.withComputed(
    { bytes: g.bytea.utf8(sourceBytesMax), octets: g.natural, slots: g.natural },
    (b) => ({ source: g.computed(g.sha256, g.sha256Of(b.bytes)) }),
  ),
  (b) => [b.source],
);

/**
 * The bytes the writer of a version whose source has a media slot sent, as sent: TimeBack's
 * `raw_xml` for a loaded version, the text upstream stored for a live write, each media address as
 * its writer wrote it, where {@link SourceBytes} holds its slot's placeholder. Stored once by the
 * SHA-256 PostgreSQL computes of them, which {@link VersionRawXml} names. A list's `rawXml~` reads
 * them, as upstream's `raw_xml ~*` read its column, and reads a source of no slot, whose stored
 * bytes are the sent bytes, from {@link SourceBytes}: so no pattern is tested against a
 * placeholder. The source is the sent bytes with each slot's range written as its placeholder, so
 * the two texts differ only inside the slots. UTF-8 of at most {@link maxBodyBytes}, the most a
 * sent body upstream reads holds, by the column's CHECK ("Raw XML kept").
 */
export const RawXmlBytes = g.relation(
  "RawXmlBytes",
  g.withComputed({ bytes: g.bytea.utf8(maxBodyBytes) }, (b) => ({
    rawXmlDigest: g.computed(g.sha256, g.sha256Of(b.bytes)),
  })),
  (b) => [b.rawXmlDigest],
);

/**
 * Each kept version whose source has a media slot, and the digest of the bytes its writer sent
 * ({@link RawXmlBytes}): every publish states it for every version whose source has one, and none
 * other, since a source of no slot is its sent bytes. A current version TimeBack held before the
 * switch has it once the raw pass writes it from the bytes the load sent; a version TimeBack kept
 * only in its history, which no list reads, has none ("Raw XML kept").
 */
export const VersionRawXml = g.relation(
  "VersionRawXml",
  {
    identifier: DocumentIdentifier,
    kind: DocumentRoot.one,
    number: g.natural,
    rawXmlDigest: g.sha256,
  },
  (v) => [v.identifier, v.kind, v.number],
);

/**
 * How a slot's value is written into its text, which the host's one function applies to the value
 * it makes: as an XML attribute's value (`&`, `<`, `"` and `'` as references), as a JSON string's
 * characters, or as a whole JSON string, its quotes included, the served source a JSON carries as
 * `rawXml`. A signed address holds `&`, so no one writing serves every text.
 */
export const SlotEncoding = g.unorderedEnumeration("SlotEncoding", [
  "xmlAttribute",
  "jsonString",
  "jsonValue",
]);

/**
 * What a slot of a JSON text is filled with: a media file's address, or, in a content JSON ({@link
 * ContentJson}), the served source it carries as `rawXml`.
 */
export const SlotFill = g.unorderedEnumeration("SlotFill", ["media", "xml"]);

/**
 * The fields every slot has: where in its text it stands, in its bytes from `from` up to `to` (the
 * splice parses nothing and refuses a slot whose ends are not character boundaries), how the value
 * is written there (`encoding`), the end of the slot before it (`after`, 0 for the first), and its
 * text's length and count of slots (`octets` and `slots`, its text's own, held equal by a
 * containment), so a text's slots are one sequence in byte order, disjoint by construction.
 */
const slotFields = {
  after: g.natural,
  encoding: SlotEncoding.one,
  from: g.natural,
  octets: g.natural,
  place: g.natural,
  slots: g.natural,
  to: g.natural,
} as const;

/**
 * Each media address of a stored source, numbered from 0 in byte order: the attribute value whole,
 * or one `srcset` candidate's URL, written as an XML attribute's value, and the digest whose fresh
 * address a reply writes there.
 */
export const SourceSlot = g.relation(
  "SourceSlot",
  { ...slotFields, mediaDigest: g.sha256, source: g.sha256 },
  (s) => [s.source, s.place],
);

/**
 * A version's content JSON as the writer sent it (TimeBack's stored JSON for a loaded version, the
 * xml2js-shaped tree of the source for a live write), stored once by its own SHA-256, which
 * PostgreSQL computes, and named by each version that carries it ({@link VersionJson}): not by its
 * source, since two writes of one source may send different JSON. Its bytes, as the source's are,
 * of no NFC; their length and count of slots as the writer states them. Where it carries the
 * version's source whole as its `rawXml` member, that member is stored as a placeholder, the slot
 * {@link ContentRawXml} names, filled with the version's served source, so each source is sent and
 * stored once, and the stored JSON depends on no source; `xmlSlots` counts that slot, 0 or 1, so a
 * read knows, without reading {@link ContentRawXml}, whether a slot beyond that one is a media slot.
 * Every version that has one names it ("Content JSON").
 */
export const ContentJson = g.relation(
  "ContentJson",
  g.withComputed(
    { octets: g.natural, slots: g.natural, text: g.bytea.any, xmlSlots: g.natural },
    (c) => ({ contentDigest: g.computed(g.sha256, g.sha256Of(c.text)) }),
  ),
  (c) => [c.contentDigest],
);

/**
 * The JSON copies of a kept version's XML, where it has them, each by its digest: its content JSON
 * ({@link ContentJson}) and its body ({@link BodyContent}). A version a write of this store made
 * has them, and so does the version TimeBack served as a key's current row. A version TimeBack kept
 * only in its history has neither: its history tables hold `raw_xml` and no JSON, and its read of
 * `?version=N` answers the version's XML, the title its XML names and the document's own fields.
 * The key's current version has them ("Current content JSON").
 */
export const VersionJson = g.relation(
  "VersionJson",
  {
    identifier: DocumentIdentifier,
    kind: DocumentRoot.one,
    bodyDigest: g.sha256,
    contentDigest: g.sha256,
    number: g.natural,
  },
  (v) => [v.identifier, v.kind, v.number],
);

/**
 * Each content JSON that carries its source whole as its `rawXml` member: the place of the slot
 * that member is stored as, filled with the version's served source. A JSON with no `rawXml` member
 * has no row ("Content JSON").
 */
export const ContentRawXml = g.relation(
  "ContentRawXml",
  { contentDigest: g.sha256, place: g.natural },
  (c) => [c.contentDigest],
);

/**
 * Each slot of a stored content JSON, media or its `rawXml`, numbered from 0 in byte order, and the
 * position it replaces, `pointer`: the RFC 6901 pointer of the JSON string it stands in (a media
 * slot's, its source slot's place in the source's xml2js shape, an attribute's value under
 * `_attributes` or an element's whole text; the `rawXml` slot's, `/rawXml`), its UTF-8 bytes, since
 * an element's qname need not be NFC. A slot is a whole string, placed at a position, never at a
 * value that equals an address, so a text spelling an address is never slotted; one slot a position
 * ("Text slot"). The byte range is the position's in the stored bytes, a fact of them stored.
 */
export const JsonSlot = g.relation(
  "JsonSlot",
  g.withComputed(
    {
      ...slotFields,
      contentDigest: g.sha256,
      fill: SlotFill.one,
      pointer: g.bytea.utf8(jsonPointerMaxBytes),
    },
    (s) => ({ pointerDigest: g.computed(g.sha256, g.sha256Of(s.pointer)) }),
  ),
  (s) => [s.contentDigest, s.place],
);

/**
 * Each media slot of a stored content JSON: the digest whose address a reply writes there.
 */
export const JsonSlotMedia = g.relation(
  "JsonSlotMedia",
  {
    contentDigest: g.sha256,
    fill: SlotFill.only(["media"]),
    mediaDigest: g.sha256,
    place: g.natural,
  },
  (s) => [s.contentDigest, s.place],
);

/**
 * A version body, stored once by its own SHA-256, which PostgreSQL computes: QTI-service's JSON of
 * what the API returns beside the content, its bytes, as a source's are (a body holds TimeBack's
 * titles, 236 of which are not NFC). A test's `toolsEnabled` is no part of it: it is
 * {@link TestTools}, with its own change pointer. A revert to an earlier body names the stored one,
 * so it adds no bytes. Its length and count of media slots are the writer's.
 */
export const BodyContent = g.relation(
  "BodyContent",
  g.withComputed({ body: g.bytea.any, octets: g.natural, slots: g.natural }, (b) => ({
    bodyDigest: g.computed(g.sha256, g.sha256Of(b.body)),
  })),
  (b) => [b.bodyDigest],
);

/**
 * Each media address of a body, numbered from 0 in byte order, keyed by the body's digest: the
 * digest whose fresh address a reply writes there, and the position it replaces (`pointer`, as
 * {@link JsonSlot}'s): a card's text at its `catalogInfo` entry, matched by the card's keys, never
 * by the address; one slot a position ("Text slot").
 */
export const BodySlot = g.relation(
  "BodySlot",
  g.withComputed(
    {
      ...slotFields,
      bodyDigest: g.sha256,
      mediaDigest: g.sha256,
      pointer: g.bytea.utf8(jsonPointerMaxBytes),
    },
    (s) => ({ pointerDigest: g.computed(g.sha256, g.sha256Of(s.pointer)) }),
  ),
  (s) => [s.bodyDigest, s.place],
);

/**
 * A media file's extension, as its package entry path ends: lowercase letters and digits, which
 * pantry's media policy types a file by.
 */
export const MediaExtension = g.str.matchingWithin(g.regex("^[a-z0-9]+$"), 16);

/**
 * What fetching an outside media address found: a file, whose bytes the media bucket holds by their
 * digest ({@link MediaUrl}), or a definitive absence ({@link MediaAbsent}).
 */
export const MediaVerdict = g.unorderedEnumeration("MediaVerdict", ["absent", "file"]);

/**
 * Why an outside media address is definitively absent: HTTP's 400 (mathpix's CDN, for an image
 * whose signed name expired), 404 and 410; a host with no DNS record (`dnsNotFound`); an S3 GET
 * answered NoSuchKey (`s3NoSuchKey`); any other definitive 4xx an outside host answers, 401, 402,
 * 403, 405 or 406, or 400 off mathpix (`refusedOutside`); an address no fetch can name, loopback or
 * malformed (`unaddressable`); and a connect, TLS, empty-reply, 429 or 5xx failure that persisted
 * across two fetches hours apart (`unreachable`). A live write states only `http404`, `http410` and
 * `dnsNotFound`; any transient failure of a live fetch is answered 503 and states nothing. No arm
 * names a host.
 */
export const MediaAbsentStatus = g.unorderedEnumeration("MediaAbsentStatus", [
  "dnsNotFound",
  "http400",
  "http404",
  "http410",
  "refusedOutside",
  "s3NoSuchKey",
  "unaddressable",
  "unreachable",
]);

/**
 * Each outside media address the store has a verdict on, by the SHA-256 of its bytes (an address
 * may pass a key's bound): the address as documents write it, and what fetching it found, exactly
 * one verdict an address ("Media address"), whose fact is its {@link MediaUrl} or its
 * {@link MediaAbsent} row, held both ways by containments. The loader writes the crawl's verdicts
 * before any document; a live write states the verdict of each address it fetched that the store
 * held none of, so the loader and the writer resolve through one mapping. A verdict is the first
 * one stated: an address is fetched once.
 */
export const MediaAddress = g.relation(
  "MediaAddress",
  g.withComputed({ url: g.bytea.any, verdict: MediaVerdict.one }, (a) => ({
    urlDigest: g.computed(g.sha256, g.sha256Of(a.url)),
  })),
  (a) => [a.urlDigest],
);

/**
 * Each outside media address whose verdict is a file, by its address's digest: the digest of the
 * file, `media/<sha256>` in the bucket, and the extension its package entry path takes, which
 * pantry's media policy reads. A live write's publish resolves its source's addresses against it,
 * as the loader's munge does.
 */
export const MediaUrl = g.relation(
  "MediaUrl",
  { extension: MediaExtension, mediaDigest: g.sha256, urlDigest: g.sha256 },
  (u) => [u.urlDigest],
);

/**
 * Each outside media address whose verdict is an absence, by its address's digest, and why ({@link
 * MediaAbsentStatus}): munge admits a document naming it as the load does, never refusing it
 * ("Media absent").
 */
export const MediaAbsent = g.relation(
  "MediaAbsent",
  { status: MediaAbsentStatus.one, urlDigest: g.sha256 },
  (a) => [a.urlDigest],
);

/**
 * A media address's content name, as munge's one pure function spells it: the host and a
 * content-derived file name, `<host>/<40 hex digits>.<extension>` (a DNS name is at most 253 bytes,
 * an extension at most 16).
 */
export const MediaContentNameText = g.str.matchingWithin(
  g.regex("^[^/]+/[0-9a-f]{40}\\.[a-z0-9]+$"),
  320,
);

/**
 * Each outside media address that has a content name, by its address's digest, and the name ("Media
 * content name"): every writer states it wherever munge names the address, the loader from the
 * manifest and a live write's fetch, so a second file under a name makes the name ambiguous by
 * construction and no stored key goes stale. Whether every copy of a name is one file is read,
 * never stored: a name's addresses, by the candidate key, and their files' digests.
 */
export const MediaContentName = g.relation(
  "MediaContentName",
  { contentName: MediaContentNameText, urlDigest: g.sha256 },
  (c) => [c.urlDigest],
);

/**
 * Each media file a kept version names, by its digest (the bucket's key, `media/<sha256>`): the
 * extension its package entry path takes, which its media type is read by. A live write's munge
 * names a file our own media origin serves, which a TimeBack write-back carries as
 * `…/media/<sha256>`, by it: one key probe a file.
 */
export const MediaFile = g.relation(
  "MediaFile",
  { extension: MediaExtension, mediaDigest: g.sha256 },
  (f) => [f.mediaDigest],
);

/**
 * A PCI module's id as a module resolution file's `paths` names it, as written.
 */
export const ModuleId = anyText(256);

/**
 * The path a module resolution file's `paths` names a module at, as written, which the PCI entry
 * repair resolves beside the file.
 */
export const ModulePathText = anyText(2048);

/**
 * Each PCI module resolution file's `paths` ("Module path"), by the file's digest (`configDigest`,
 * a stored {@link MediaFile}) and the module's id: the path the file names it at. A file's paths are
 * each id its `paths` names with a string; a file whose `paths` name none has no row, so munge
 * answers the store as it answers the manifest. The loader states them with the crawl's verdicts,
 * and a live write that fetched the file states them in the same write.
 */
export const ModulePath = g.relation(
  "ModulePath",
  { configDigest: g.sha256, module: ModuleId, path: ModulePathText },
  (m) => [m.configDigest, m.module],
);

/**
 * A served text of a test's structure as its source holds it, exactly: its UTF-8 bytes (a part's
 * modes, a section's title, a rule's or an outcome declaration's JSON). Bytes, not a text, since a
 * text the store holds is NFC and these are served as the old service served them, whatever their
 * form; none is keyed or matched.
 */
export const StructureBytes = g.bytea.any;

/**
 * The rules a part, a section or an item ref holds: its `qti-pre-condition`s and its
 * `qti-branch-rule`s.
 */
export const StructureRuleKind = g.unorderedEnumeration("StructureRuleKind", [
  "preCondition",
  "branchRule",
]);

/**
 * A kept test version's structure, by its package and path: the anchor of its parts, direct
 * sections, item refs, rules and root outcome declarations, each written whole by the publish that
 * founds the package. Every kept test version names one, and only a test document has one. Its rows
 * are facts of the version's source as the converter parsed it once, not of the stored canonical
 * text, which may differ, so they are keyed by the package, as {@link ReferenceTarget} is, and are
 * part of its bundle.
 */
export const TestStructure = g.relation(
  "TestStructure",
  { package: PackageName, path: EntryPath, root: DocumentRoot.only(["test"]) },
  (t) => [t.package, t.path],
);

/**
 * Each `qti-test-part` of a test's root, by its ordinal from 0 in document order, `prior` its
 * predecessor's: its element's position (`start`, pantry's `Scope`). Its `identifier`,
 * `navigation-mode` and `submission-mode` as the source wrote them, each where present, are
 * {@link StructureAttribute}s.
 */
export const StructurePart = g.relation(
  "StructurePart",
  g.withComputed(
    {
      package: PackageName,
      part: g.natural,
      path: EntryPath,
      scopeKind: ScopeKind.only(["part"]),
      start: g.natural,
    },
    (p) => ({ prior: g.computed(g.int8, g.cast(g.int8, g.sub(p.part, 1n))) }),
  ),
  (p) => [p.package, p.path, p.part],
);

/**
 * Each direct `qti-assessment-section` of a part, by the part's ordinal and its own from 0 among
 * that part's direct sections (served as `sequence`, one more), `prior` its predecessor's: its
 * position, its part's position (`partStart`, pantry's `Section.part`), and `visible`, `required`
 * and `fixed` as the old service read them (`visible` true where absent, the others false; an
 * `xs:boolean` true only for `true` or `1`, whitespace collapsed). A nested section is no row: only
 * its identifier is served, as an item ref's innermost section. Its `identifier` and `title` as the
 * source wrote them, each where present, are {@link StructureAttribute}s.
 */
export const StructureSection = g.relation(
  "StructureSection",
  g.withComputed(
    {
      fixed: g.bool,
      ordinal: g.natural,
      package: PackageName,
      part: g.natural,
      partStart: g.natural,
      path: EntryPath,
      required: g.bool,
      scopeKind: ScopeKind.only(["section"]),
      start: g.natural,
      visible: g.bool,
    },
    (c) => ({ prior: g.computed(g.int8, g.cast(g.int8, g.sub(c.ordinal, 1n))) }),
  ),
  (c) => [c.package, c.path, c.part, c.ordinal],
);

/**
 * The attributes of a part, a direct section or an item ref the old service served as members,
 * which it left out where the source element did not carry them: a part's `identifier`,
 * `navigation-mode` and `submission-mode`, a section's `identifier` and `title`, and an item ref's
 * `href` (as written, relative or not, never resolved). A ref the source named no identifier is no
 * ref of the converted text, so it has no row at all.
 */
export const StructureAttributeName = g.unorderedEnumeration("StructureAttributeName", [
  "href",
  "identifier",
  "navigationMode",
  "submissionMode",
  "title",
]);

/**
 * Each attribute of a test's part or direct section that its source element carries, by the
 * element's position and the attribute's name, its value's exact bytes as the source wrote them
 * (empty where it is written empty): absent from the source, absent here, a row of its own, so a
 * read serves an attribute written empty as `""` and one not written at all as no member, as the
 * old service did. `scopeKind` is its element's, which names the attributes it may hold.
 */
export const StructureAttribute = g.relation(
  "StructureAttribute",
  {
    name: StructureAttributeName.one,
    package: PackageName,
    path: EntryPath,
    scopeKind: ScopeKind.only(["member", "part", "section"]),
    start: g.natural,
    value: StructureBytes,
  },
  (a) => [a.package, a.path, a.start, a.name],
);

/**
 * Each `qti-assessment-item-ref` of a test inside a section, by its element's position (pantry's
 * `DocumentReference` and {@link ReferenceTarget}, its href's attribute `name`): `identifier`, the
 * source's identifier attribute as written, the item key `/questions` looks the ref up by ("Test
 * item ref"), and which no law holds unique, since the old service kept a repeated one; the part
 * and the part's direct section whose subtree holds it, by the part's ordinal and that section's
 * ordinal among its part's direct sections (`part`, `section`, a {@link StructureSection}'s key);
 * and its position among that section's refs from 0 in document order (`place`, gapless). A ref
 * that section holds itself is one of its own refs, its innermost section that section; a ref of a
 * nested section has its innermost section's identifier in {@link StructureNestedRef}. Document
 * order, its `start`'s, is the old service's order.
 */
export const StructureItemRef = g.relation(
  "StructureItemRef",
  {
    identifier: DocumentIdentifier,
    kind: DocumentRoot.only(["item"]),
    name: DocumentReference.heading.name,
    package: PackageName,
    part: g.natural,
    path: EntryPath,
    place: g.natural,
    scopeKind: ScopeKind.only(["member"]),
    section: g.natural,
    start: g.natural,
  },
  (r) => [r.package, r.path, r.start],
);

/**
 * Each item ref of a test that a section nested in its part's direct section holds, by its
 * position: the identifier of the innermost section holding it, which `/questions` serves as its
 * `section` (a ref with no row is its direct section's own, and that section's identifier is its).
 */
export const StructureNestedRef = g.relation(
  "StructureNestedRef",
  { package: PackageName, path: EntryPath, section: StructureBytes, start: g.natural },
  (r) => [r.package, r.path, r.start],
);

/**
 * Each rule of a part, a direct section or an item ref, by its holder's position (`owner`) and what
 * the holder is (`ownerKind`), its kind and its place from 0 among the holder's rules of that kind,
 * `prior` its predecessor's: its content value as the old service's JSON text, its bytes.
 */
export const StructureRule = g.relation(
  "StructureRule",
  g.withComputed(
    {
      json: StructureBytes,
      owner: g.natural,
      ownerKind: ScopeKind.only(["member", "part", "section"]),
      package: PackageName,
      path: EntryPath,
      place: g.natural,
      rule: StructureRuleKind.one,
    },
    (r) => ({ prior: g.computed(g.int8, g.cast(g.int8, g.sub(r.place, 1n))) }),
  ),
  (r) => [r.package, r.path, r.owner, r.rule, r.place],
);

/**
 * Each `qti-outcome-declaration` of a test's root, by its place from 0 in document order, `prior`
 * its predecessor's: the object the old service served for it, as its JSON text's bytes (its
 * identifier, cardinality, base type, normal bounds and default values, each where it serves one).
 */
export const StructureOutcome = g.relation(
  "StructureOutcome",
  g.withComputed(
    { json: StructureBytes, package: PackageName, path: EntryPath, place: g.natural },
    (o) => ({ prior: g.computed(g.int8, g.cast(g.int8, g.sub(o.place, 1n))) }),
  ),
  (o) => [o.package, o.path, o.place],
);

/**
 * A feedback's type, as TimeBack spells it: question-level or lesson-level, set by the route.
 */
export const FeedbackType = g.unorderedEnumeration("FeedbackType", ["LESSON", "QUESTION"]);

/**
 * An id as a feedback's caller gave it, a feedback's own identifier, its question's, its user's and
 * its lesson's: any text within {@link identifierMaxBytes}, the empty text among them, as TimeBack's
 * `z.string()` admits. A question's id names an item only where it is a {@link DocumentIdentifier}
 * some key holds; any other names none, so a DELETE clears nothing for it, as TimeBack's does for
 * its falsy `""`. DRAFT bound, set from the census as {@link identifierMaxBytes} is.
 */
export const FeedbackRef = anyText(identifierMaxBytes);

/**
 * Which row of its identifier a feedback is: TimeBack's own row id for a loaded one (TimeBack's
 * table holds one identifier on several rows, all but one soft-deleted, its unique index being
 * partial), and for one this store creates the database's clock above the freeze's greatest loaded
 * feedback id, its `ordinalFloor` ("Created after the load").
 */
export const FeedbackOrdinal = g.natural;

/**
 * A feedback's text: its UTF-8 bytes, as the caller sent it (a stored text column holds NFC alone,
 * and TimeBack's holds whatever a reviewer typed), stored once by its digest, which its feedback
 * rows name, so a feedback row is written by a query that computes its ordinal and the bytes travel
 * as rows of their own ("Feedback text").
 */
export const FeedbackText = g.relation(
  "FeedbackText",
  g.withComputed({ text: g.bytea.any }, (f) => ({
    digest: g.computed(g.sha256, g.sha256Of(f.text)),
  })),
  (f) => [f.digest],
);

/**
 * One feedback row, by its identifier (the UUID the QTI service minted, or TimeBack's as loaded)
 * and its {@link FeedbackOrdinal}, with the floor it was created over (`ordinalFloor`, 0 for a
 * loaded one): who wrote it (`userId`), its text ({@link FeedbackText}, by digest), its type, its
 * lesson, its times (the database's clock for one this store creates, TimeBack's as recorded for a
 * loaded one) and TimeBack's `__v` (`version`, 0 for one this store creates). At most one row of an
 * identifier is live ("Feedback live once"), as TimeBack's partial unique index holds, and the
 * routes address that row by its identifier. Whether it names a question (`hasQuestion`) is fixed
 * when it is inserted, and its question, exactly where it names one, is {@link FeedbackQuestion}
 * ("Feedback of a question", both ways), so no question is attached to a feedback after it; its
 * withdrawal is {@link FeedbackWithdrawn}.
 */
export const Feedback = g.relation(
  "Feedback",
  {
    createdAt: DocumentTime,
    hasQuestion: g.bool,
    identifier: FeedbackRef,
    lessonId: FeedbackRef,
    ordinal: FeedbackOrdinal,
    ordinalFloor: g.natural,
    textDigest: g.sha256,
    type: FeedbackType.one,
    updatedAt: DocumentTime,
    userId: FeedbackRef,
    version: g.natural,
  },
  (f) => [f.identifier, f.ordinal],
);

/**
 * The question a feedback row names, a row exactly where its caller gave one (a lesson's feedback
 * may name one too), keyed under the question, with the feedback's type beside it, so the
 * question's live feedback is read inside the question's lock group alone.
 */
export const FeedbackQuestion = g.relation(
  "FeedbackQuestion",
  {
    identifier: FeedbackRef,
    ordinal: FeedbackOrdinal,
    questionId: FeedbackRef,
    type: FeedbackType.one,
  },
  (f) => [f.questionId, f.identifier, f.ordinal],
);

/**
 * A feedback row's withdrawal (TimeBack's soft delete) and when, kept for good: a withdrawn
 * feedback stays, and no write revives it.
 */
export const FeedbackWithdrawn = g.relation(
  "FeedbackWithdrawn",
  { at: DocumentTime, identifier: FeedbackRef, ordinal: FeedbackOrdinal },
  (f) => [f.identifier, f.ordinal],
);

/**
 * The withdrawal of a feedback row that names a question, keyed under the question: exactly the
 * withdrawals of {@link FeedbackQuestion}'s feedback, so whether a question's feedback is live is
 * read inside the question's lock group, which every create and withdrawal of its feedback
 * borrows.
 */
export const FeedbackQuestionWithdrawn = g.relation(
  "FeedbackQuestionWithdrawn",
  { identifier: FeedbackRef, ordinal: FeedbackOrdinal, questionId: FeedbackRef },
  (f) => [f.questionId, f.identifier, f.ordinal],
);
