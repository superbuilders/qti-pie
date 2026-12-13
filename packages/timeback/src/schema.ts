/**
 * Timeback's level, `Timeback`, its own installation over pantry's `Qti` (design T, the document
 * store), whose packages stay insert-only and whose schema it leaves as it is: QTI documents
 * addressed by a key that outlives each of their contents. A key is `(kind, identifier)`, the
 * identifier its callers name it by (Timeback's, in every URL), its kind the root of its documents
 * (pantry's `DocumentRoot`). Each content a key ever had is a version, numbered from 0 with no gap,
 * and each kept version names one admitted document, `(package, path)`, of a one-document package
 * pantry admitted whole. A change of content never touches a package: it adds a version naming the
 * package of its bundle, whose name is the bundle's SHA-256 (`bundleDigestOf` of
 * `#timeback/bundle.ts`, everything the package resolves to), so it publishes that package where
 * none is stored and names the stored one where it is, by construction ("Bundle once").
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
 * - **{@link DocumentChange}** `(kind, identifier, at) → seq, source, standing, createdAt, updatedAt,
 *   version, ownerSeq, hasOwner, metadataSeq, hasMetadata, toolsSeq, hasTools`: closed, one row per
 *   change of the key (content, metadata, tools, withdrawal, revival, owner), its `at` the
 *   database's clock, stamped, strictly rising within the key: the log's order, never served. Its
 *   `seq` is gapless from 0 and a key ("Changes gapless"): a write inserts the seq after the one it
 *   read, so a write that read a change another write has since followed meets that write's row at
 *   `(kind, identifier, seq)` and is refused whole, its package with it, which is If-Match's 412
 *   and a lost race alike. The changes of a key are ordered by `seq` alone. Its `floor` is
 *   {@link RevisionFloor}'s for a change of this store, which a containment holds equal to the one
 *   stored floor, and 0 for TimeBack's loaded changes. Its revision, the ETag, is a fact of its own
 *   ({@link ChangeRevision}), TimeBack's as upstream held it (0 included) or absent for a loaded
 *   history row, which held none; every change of this store has one, above the floor. `createdAt`
 *   and `updatedAt` are the API's times, stated microseconds ({@link DocumentTime}): TimeBack's own
 *   for a loaded change (`source` `timeback`), the database's clock never below the change it
 *   follows for this store's ("Times"). `version` is the kept version the key serves after the
 *   change (design T, Neon round 2 A-12). Each change after the first follows its predecessor by
 *   one closed step ("Change step", on {@link ChangeStep}): after a live change it continues the
 *   key (createdAt carried; owner, metadata and tools each kept with its presence or set by this
 *   change), and after a withdrawn change it revives it (live, createdAt = updatedAt; owner,
 *   metadata and a test's tools set by it). TimeBack's loaded history is held to each step's
 *   structure, not to its times, and comes first ("Loaded history first"). {@link CurrentChange},
 *   derived and stored, is its latest.
 * - **{@link DocumentVersion}** `(kind, identifier, number) → content, seq`: every number the key's
 *   history holds, gapless from 0 ("Versions gapless"), `kept` or `lost` (a version the source
 *   store never kept, or whose content no conversion admits: `?version=` answers 404 there, as
 *   Timeback does), and the change that added it, numbered above its predecessor's version and at
 *   most its own ("Version of a change"), so no version is added without its change, nor later.
 * - **{@link VersionDocument}** `(kind, identifier, number) → name, package, path, digest, extractor,
 *   source, sourceIdentifier, title`: the kept arm, the pantry document a kept version is: its root
 *   is the key's kind, its identifier the key's name, and its text's digest and extractor are
 *   carried, held equal to the document's, so a GET goes from the version straight to `Content`
 *   (Neon round 2 A-10); and `source`, the digest of the source it was written from, as its writer
 *   sent it, raw, which a write compares with its own source's to tell whether its content changed,
 *   whatever the converter now makes of it (a revert copies its target's); and `sourceIdentifier`,
 *   the identifier its source's root carried as written, which the old service seeded grading
 *   (shuffles) and posted `itemIdentifier` from, and which may differ from the key and from the
 *   NCName the stored document carries (QTI-service's G3: one of TimeBack's 3,474,331 items differs
 *   from its key; every one is a DocumentIdentifier). And `title`, the version's column title as
 *   its writer stated it (TimeBack's `title` column), or, for a version TimeBack kept only in its
 *   history, which has no columns, the title its own XML names (`rootTitle`), its UTF-8 bytes,
 *   which `/questions`' `fields=title` serves and a list sorts by (its fold, `VersionListing`),
 *   apart from any `title` member the body holds, which a GET serves in its place as the old
 *   service did (QTI-service's ask 4a: a body title of 0.25 beside a text column); bytes, since 236
 *   of TimeBack's item titles are not NFC. `rootTitle` is the title the version's XML names, as
 *   beyond-qti-2 9d08345's `namedBy` reads it for `?version=N` of every kind: its root's `title`
 *   attribute as the sent text's parse reads it (`readTree` of `#timeback/sent.ts`), empty where
 *   the root has none; where that parse refuses the text, as upstream's did (its read answered
 *   500), the title the conversion reads from the repaired text. The source, its root's identifier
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
 * - **{@link SourceBytes}** `source → bytes, octets, slots` and **{@link SourceSlot}** `(source,
 *   place) → …, mediaDigest`: each version's source, the bytes its writer sent with every media
 *   address its digest's placeholder, by the digest of those bytes, and each address a slot in byte
 *   order, so no two overlap; every reply serves its rawXml, content JSON and student view from it,
 *   never the converted text (Echo). All in a sealed unit of their own, by the source's digest.
 * - **{@link RawXmlBytes}** `rawXmlDigest → bytes` and **{@link VersionRawXml}** `(identifier, kind,
 *   number) → rawXmlDigest`: the bytes the writer of a version whose source has a media slot sent,
 *   TimeBack's `raw_xml` with its media addresses as written, which a list's `rawXml~` reads in
 *   place of the source, so no pattern reads a placeholder where it holds them. Its bytes in a
 *   sealed unit of their own, by their digest.
 * - **{@link ContentJson}** `contentDigest → text, octets, slots` and **{@link JsonSlot}** /
 *   **{@link JsonSlotMedia}** / **{@link ContentRawXml}**: the content JSON a version was written
 *   with, by its own digest, its rawXml, where it holds one, a slot the version's served source
 *   fills. In a sealed unit of their own, by that digest.
 * - **{@link BodyContent}** `bodyDigest → body` and **{@link BodySlot}** `(bodyDigest, place)`: the
 *   JSON body a GET returns of a kept version, which carries write-time fields beside the
 *   document's, stored once by its own digest, so a revert to an earlier body adds no bytes (Neon
 *   round 2 A-9).
 * - **{@link Feedback}**, **{@link FeedbackQuestion}**, **{@link FeedbackWithdrawn}** and
 *   **{@link FeedbackQuestionWithdrawn}**: reviewers' feedback on a question or a lesson, its
 *   question, and its withdrawal, kept for good, the question's side keyed under the question
 *   (`#timeback/feedback.ts`).
 * - **{@link MediaAddress}** `urlDigest → url, verdict`, with **{@link MediaUrl}** `urlDigest →
 *   mediaDigest, extension` or **{@link MediaAbsent}** `urlDigest → status`: each outside media
 *   address's one verdict, which the loader writes from MEDIA-CRAWL, a live write states for each
 *   address it fetched, and a live write resolves its source's addresses against; an absence
 *   superseded by a file the bucket later holds, **{@link MediaSuperseded}** `urlDigest →
 *   mediaDigest`, appended beside it; with **{@link MediaContentName}** where `contentNameOf` names
 *   the address, and **{@link ModulePath}** `(configDigest, module) → path`, a PCI module
 *   resolution file's `paths`.
 *
 * The level stands over the rubric versions' level, `Rubrics` (`@qti-pie/ledger/rubrics.ts`), the
 * one level of rubric versions the ledger extends too: each rubric version an item version's
 * package applies is stored as the ledger stores it, `RubricVersion` and its parts, sealed, the
 * package's `RubricUse` of it and the item document's `RubricApplied`, so a grading reads an item's
 * own versions by its document's key (`gradingReadOf` of `#timeback/logins.ts`) and compiles the
 * item against them (QTI-service's rubric option (B), lane PARETO-RUBRIC). A TimeBack essay's
 * version is derived whole from its stored text, content-addressed and numbered 1
 * (`@qti-pie/processing/alpha/timeback-repairs.ts` timebackRubricsOf), at publish.
 *
 * No manifest is stored: a one-document package's manifest is derived on export (design T).
 *
 * A GET is one statement of key probes (`replyOf` of `#timeback/logins.ts`): the key's latest
 * change, its version's source and its JSON, the body, with their slots.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { EntryPath, PackageName, QtiIdentifier } from "@qti-pie/pantry/qti/limits.ts";
import {
  DocumentRoot,
  ExtractorVersion,
  ReferenceKind,
  ReferenceScope,
  ScopeKind,
} from "@qti-pie/pantry/qti/rosters.ts";
import { Qti } from "@qti-pie/pantry/qti/schema.ts";
import { Rubrics } from "@qti-pie/ledger/rubrics.ts";
import { foldGrowth, listOrderMaxBytes, titleFoldMaxBytes } from "#timeback/fold.ts";
import { maxBodyBytes, sourceBytesMax } from "#timeback/source-bound.ts";
import { sourceXmlPlaceholder } from "#timeback/splice.ts";

/**
 * Pantry's relations the level reaches: a version's document, its package, the external references
 * each bundled document makes, with the roster of which root each reference kind names, and a
 * test's parts and sections.
 */
const { Document, DocumentReference, Package, RefKindRoot, Scope, Section, Subsection, TestPart } =
  Qti.relations;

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
      "plan §3 (ETag), timeback-layer-review G11 and timeback-review-fold 5: no change of this store commits before the one floor, TimeBack's last revision at the freeze, and its writer computes each revision above it; a loaded change keeps TimeBack's own revision, 0 included (the coordinator's ruling of 2026-12-11, option 2; beyond-qti-2 migration 0012: rows stored before it are at 0)",
  },
  "Bundle once": {
    source:
      "design T (Neon round 2 A-3) and lane PKG-NAMING (approved 2026-12-11): a package's name is the SHA-256 of its bundle, everything it resolves to (its text, extractor, media, reference targets and a test's structure), so a bundle is one package by construction and a version names a stored package",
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
  "Closed key current": {
    source:
      "lane LIVE-COUNT (2026-12-13; the coordinator's and QTI-service's rulings the same day): PS-1280's T0 load had its final withdrawals skipped, which left 282,816 keys whose latest change was a revision-less history row, counted by a list's total and served by none of its pages or reads; a key is closed by the write that states its current row (a create, or the load's call of its last planned change) or by the loader's close of a verified key, and every live entry of a closed key is its current change, judged in the key's unit, so a later revision-less history row at a closed key is refused at COMMIT and a history loaded one call a change before its close stays legal; whether every key was closed is the done gate's read (openKeysOf), not a law",
  },
  "Content JSON": {
    source:
      "Echo (QTI-service, 2026-12-11): QTI-service's JSON of a source is a function of the source, so it is keyed by the source's digest, stored once; a version TimeBack kept only in its history has none, since beyond-qti-2 9d08345 kept no JSON there and served none for ?version=N (lane HIST-CONTENT); T-ADMIT: it carries the source as rawXml through one slot, filled with the served source, so each source is sent and stored once",
  },
  "Created after the load": {
    source:
      "QTI-service's list routes (lane TIMEBACK-PERF): TimeBack breaks a list's ties by its rows' insert identity against the sort, so every key a create makes sorts after every key the load wrote; the freeze's floor names the greatest loaded identity",
  },
  "Current change": {
    source:
      "every key has a change, and its latest, with its revision, is derived and stored: a key whose latest change is a loaded history row (TimeBack's history holds no revision) has no current change until the load states its current row, so no read serves a revision that is not TimeBack's (the coordinator's ruling of 2026-12-11, option 2)",
  },
  "Current content JSON": {
    source:
      'beyond-qti-2 9d08345: a read without ?version= serves the current row\'s content column, and a version only its history keeps has no JSON (its history tables hold raw_xml alone; versionReply: "No JSON copy of the XML"); lane HIST-CONTENT',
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
  "Entry live once": {
    source:
      "lane ENTRY-KEY, by construction: a change's prior is generated as its seq less one (DocumentChange), \"Changes gapless\" makes (kind, identifier, seq) a key and holds each seq's predecessor, so each key's changes are the one chain 0..n, and LiveEntry, its head (the change no change names as prior), is at most one row a key; declared so that grizzle's same-row fold, which folds identifier~, title~ and metadata~ onto the listed row only over a declared key, may read LiveEntry by it",
  },
  "Fact of a change": {
    source:
      "Neon DOC-LEVEL review 2, timeback-layer-review D1, B2 and timeback-review-fold 4: an owner, a metadata value and a test's tools stand exactly where the change that writes them says they are present, and a version's renames, repairs and tools are families fixed at insert, so nothing is attached to a change after it",
  },
  "Facts of a list": {
    source:
      "QTI-service's list routes (lanes TIMEBACK-PERF, L1b, and SOURCE-LISTS): TimeBack's list filters and facets read an item's type, a test's item count, its parts' JSON-copy modes, an item's prompt and a test's subject and grade, stored columns of its own (beyond-qti-2 list-predicates.ts, document-store.ts derivedTestColumns); each kept version states its kind's facts from its stored row, never from pantry's admission (QTI-service's parity ruling, 2026-12-12), written by #timeback/list-facts.ts's listFactsOf; a test's subject and grade are the facts of the change that sets its metadata pointer",
  },
  "Feedback live once": {
    source:
      "TimeBack's partial unique index feedback_identifier_live (beyond-qti-2 0002) and the coordinator's ruling (2026-12-11): an identifier has at most one live row, every withdrawn one kept",
  },
  "Feedback of a question": {
    source:
      "TimeBack's feedback table (beyond-qti-2 0001, src/db/feedback.ts) and TIMEBACK-PERF's approved shape (2026-12-11): a feedback by its identifier, the service's UUID, with its question exactly where its caller named one, one question a feedback, of the feedback's own type",
  },
  "Feedback text": {
    source:
      "TimeBack's feedback.feedback (beyond-qti-2 0001): the reviewer's text as sent, its UTF-8 bytes whole, stored once by its digest",
  },
  "Feedback withdrawn": {
    source:
      "TimeBack's soft delete (src/routes/feedback.ts deleteFeedback) and QTI-service's rulings (2026-12-11): a withdrawal is a fact kept for good, once a feedback; a question's feedback is withdrawn under its question exactly where it is withdrawn",
  },
  "Gap rename": {
    source:
      "processing's repeatedGaps and HC-CULL's ruling of 2026-12-11: a repeated gap identifier's gaps in document order, the first keeping it, the k-th pair posted naming it given to the k-th",
  },
  "Listing of a version": {
    source:
      "QTI-service's list routes (TimeBack's /api/assessment-items, /assessment-tests and /stimuli, lane TIMEBACK-PERF): every kept version states its title folded by #timeback/fold.ts, which its lists sort and search by; a title is served from the version's reply, byte for byte",
  },
  "Loaded history first": {
    source:
      "plan §2 (bulk load): TimeBack's loaded changes are a prefix of the key's history, before every change this store makes",
  },
  "Media absent": {
    source:
      "QTI-service and the coordinator (2026-12-12): an outside media address definitively absent is a verdict the store holds, which the crawl states at load and a live write's fetch states, so a write naming it is admitted as the load admits it (C-MEDIA-ABSENT-BODY), never refused",
  },
  "Media address": {
    source:
      "QTI-service and the coordinator (2026-12-11, 2026-12-12): each outside media address the store knows holds exactly one verdict, a file in the media bucket by its digest or an absence, stated by MEDIA-CRAWL at load and by a live write's fetch, so the loader and the writer share one mapping",
  },
  "Media content name": {
    source:
      "QTI-service, relayed by the coordinator and T-ADMIT (2026-12-12): an address's content name is stated by every writer of the address, so C-MEDIA-CONTENT-NAME's one-file test is read over stored names and no stored key goes stale",
  },
  "Media slot": {
    source:
      "lane READ-PATH with SCHEMA-AUDIT (Bjorn: derived facts stored) and design T: each media reference of a reply's text is a slot of its UTF-8 byte range, in text order, within its text, keyed by the text's digest, so a read fills each address without parsing the text",
  },
  "Media superseded": {
    source:
      "QTI-service's ruling on lane MEDIA-SUPERSEDE (2026-12-13, PS-1280's 771 postimg addresses): an address stated absent whose bytes the media bucket later holds is superseded by its file, a fact appended once and never removed, beside the absence it supersedes, which stays as stated; every reader of verdicts answers the file, and only an absent address is superseded",
  },
  "Module path": {
    source:
      "QTI-service and the coordinator (2026-12-12, lane CONTENT-NAMES): a PCI module resolution file's `paths` are facts of its stored file, by its digest, stated by the loader from MEDIA-CRAWL's configurations and by a live write's fetch of the file in the same write, so a live write resolves a PCI's entry module as the load does",
  },
  "No PUT at another revision": {
    source:
      "TimeBack's PUT with If-Match (beyond-qti-2 http/revision.ts ifMatch): a document at no revision the header names is 412, decided in the write's own statement (lane TIMEBACK-PERF, D1)",
  },
  "No PUT of a missing key": {
    source:
      "TimeBack's PUT (beyond-qti-2 routes/assessment-items/write.ts): a missing or withdrawn key is 404, before any other answer, decided in the write's own statement (lane TIMEBACK-PERF, D1)",
  },
  "No PUT the caller may not make": {
    source:
      "TimeBack's PUT (beyond-qti-2 http/auth.ts assertMayWrite): a caller restricted to its own documents (adminOwn without admin) may not write another's, or any without a subject: 403, after 404 and before 412, decided in the write's own statement (lane TIMEBACK-PERF, D1)",
  },
  "Owner live once": {
    source:
      "lane FILTER-KEYED's design and QTI-service's ruling (2026-12-12): a live key has one current owner, the one its live change states at its ownerSeq, so an owner's list (filter=owner=) reads each live key it owns once, never a superseded owner's or a withdrawn key's",
  },
  "Raw XML kept": {
    source:
      "fate MEDIA-PLACEHOLDER-SEARCH (QTI-service, 2026-12-12; lane PARETO-RAW): a list's rawXml~ matches the bytes TimeBack stored (beyond-qti-2 9d08345 src/db/list-predicates.ts, raw_xml ~*), its media addresses as written, never a stored source's placeholders, so every version whose source has a media slot keeps the bytes its writer sent, stored once by their digest",
  },
  "Reference target": {
    source:
      "plan §3 (tests across packages), timeback-layer-review F1-F3 and design T: each external reference of a bundled document names a key of its kind, as its bytes say, whether or not that key exists, keyed by pantry's DocumentReference row, and every one has its target",
  },
  "Repair of a version": {
    source:
      "plan §2, FALLBACK-CENSUS and timeback-layer-review B11: each repair the converter writes into a kept version is recorded by the step's id as the converter's munge records it",
  },
  "Repaired at the store's revision": {
    source:
      "QTI-service's ruling of 2026-12-12 (sub18): a current version repaired by hand is stored as its version with the repaired text and carries a store revision above the floor, never TimeBack's, so a cached ETag sees the change, If-Match on TimeBack's revision is 412, and ?version=N serves the repaired text; the load states it after the floor at the store's first revision, floor + 1, beside a mark of its repair, and a law holds that revision to exactly one past the floor",
  },
  "Response rename": {
    source:
      "QTICONVERT's C-ID-NCNAME and sharedResponses, QTI-service's question of 2026-12-11: a stored answer's key is the source's response identifier, fed to every response renamed from it (QTISVC-GRADE's probe); each new identifier one source identifier's, never the identity",
  },
  "Response shift": {
    source:
      "QTI-service's ruling of 2026-12-11 (95 TimeBack sliders below 0, 56 graded upstream on raw values): the converted item's values are the source's plus an exact offset, which a grading adds to a posted raw value",
  },
  "Revision of a change": {
    source:
      "the coordinator's ruling of 2026-12-11 (option 2) and beyond-qti-2 9d08345 (migration 0012, http/revision.ts): a change's revision is upstream's value, served byte for byte as the ETag and a write's revision, present where upstream holds one (every current row, NOT NULL) and absent for a history row (TimeBack's history tables hold none); every change of this store has one, and a key's current change has one",
  },
  "Sent of a version": {
    source:
      "QTI-service's ruling K (2026-12-12) on upstream's no-op PUT (beyond-qti-2 9d08345 src/db/document-store.ts updateRow and changesNothing, src/routes/xml-body.ts readXmlBody): every kept version holds the SHA-256 of its sent document's comparison text, which PostgreSQL computes in the write, and only kept versions hold one",
  },
  "Source kept": {
    source:
      "Echo (QTI-service, 2026-12-11): every reply serves rawXml, the content JSON and the student view from the version's source, never the converted text, so every kept version keeps its source's bytes, each media address a slot, named by the version's source digest",
  },
  "Test item ref": {
    source:
      "QTI-service's ask 3 (2026-12-11), two Neon calls (TIMEBACK-STRUCT r1 s1): /questions looks an item ref's item up by its identifier attribute, not its href, so the stored ref is keyed by it and every item ReferenceTarget names that same key",
  },
  "Test structure": {
    source:
      "QTI-service's ask 5 (2026-12-11) and the TESTS lane's field list (beyond-qti-2 9d08345 src/qti/assessment-test.ts testStructure): a test's parts, direct sections, item refs, rules and outcome declarations are stored at load, parsed once from its source, each family whole and gapless, so no read reparses XML",
  },
  "Text slot": {
    source:
      "Neon (REPIN-5's fan-out, timeback-replyOf #8) and the coordinator's ruling: a stored text's media and reference slots are one sequence in text order, so no two overlap by construction; each slot's fill is exactly one row of its kind's relation",
  },
  Times: {
    source:
      "timeback-layer-review G4 and timeback-review-fold 1: createdAt and updatedAt are the API's stated times; this store's create or revival sets both to one instant, createdAt is never after updatedAt, and updatedAt never falls; TimeBack's loaded times stand as TimeBack recorded them",
  },
  "Times in milliseconds": {
    source:
      "RULINGS-VERIFY storage 7 and QTI-service (2026-12-11): TimeBack's created_at and updated_at are timestamptz(3), so every time this store holds and serves is whole milliseconds, a write's the clock rounded as PostgreSQL rounds into timestamptz(3) (half away from zero)",
  },
  "Title kept": {
    source:
      "QTI-service (2026-12-11): each version's column title and its source root's title are served byte for byte; stored once by digest so a write that numbers its version in its statement names them (lane TIMEBACK-PERF, D1)",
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
 * A choice's or a response's identifier as the source wrote it, before the conversion renamed it,
 * which a stored answer carries. DRAFT bound.
 */
export const SourceIdentifier = g.str.and(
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
 * An API time of a document (`createdAt`, `updatedAt`), in microseconds since the Unix epoch and
 * whole milliseconds, the precision of TimeBack's `timestamptz(3)` columns ("Times in milliseconds"
 * refuses a stored time of another precision; a live write's is the clock rounded as PostgreSQL
 * rounds into `timestamptz(3)`, `stampedNow` of `#timeback/stamp.ts`): a value the writer states,
 * never a stamped `instant`, since a loaded change carries TimeBack's time and grizzle stamps a
 * clock only with the call's own (QTI-service's timeback-layer-review G4). A live write binds it to
 * the database's clock (`clocked(…, { now: { unit: "micros", keys: [documentTimeKey] } })`).
 */
export const DocumentTime = g.domain(documentTimeKey, "DocumentTime", g.int8, (t) =>
  g.Num.within(t, 0n, timeTop - 1n),
);

/**
 * A metadata value: any JSON value (RFC 8259) a document's `metadata` holds, a scalar, an array and
 * `null` among them, exactly as its writer sent it, as its RFC 8785 canonical form (JCS: members
 * sorted by their names' UTF-16 code units, no insignificant whitespace, numbers in ECMAScript's
 * shortest form) but that a string or member name sent in no NFC is spelled in ASCII, each code
 * unit above U+007F its `\uXXXX` escape, so the text is in NFC and its value is the one sent
 * (`metadataTextOf` of `#timeback/metadata.ts`, fate metadata-nfc-at-write), UTF-8: the text leads
 * with a JSON value's first character and holds no control character, which JCS escapes. The
 * writer spells it; equal values are equal texts. A number is the double TimeBack's own reply
 * served (its driver reads `jsonb` with `JSON.parse`), so JCS loses nothing a caller saw. A list
 * filters on its strings, every one of them stored beside it in NFC ({@link MetadataString}), so a
 * path a write adds is filterable at once. Within the most bytes PostgreSQL checks as NFC
 * (`nfcTextMaxBytes`, 178,956,971), the stored text's own bound, so every metadata source of at
 * most `metadataSourceBytesMax` bytes is stored (fate metadata-source-bound).
 */
export const MetadataJson = g.str.and(
  g.str.bytes(g.nfcTextMaxBytes),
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
 * The most bytes of an identifier's fold: an identifier's bound times the most a fold lengthens a
 * text (`foldGrowth` of `#timeback/fold.ts`).
 */
export const identifierFoldMaxBytes = foldGrowth * identifierMaxBytes;

/**
 * An identifier folded for a list's search (`folded` of `#timeback/fold.ts`), within
 * {@link identifierFoldMaxBytes}.
 */
export const IdentifierFold = g.str.bytes(identifierFoldMaxBytes);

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
 * The one revision floor: the greatest revision committed upstream across items, tests and stimuli,
 * tombstoned rows included (upstream never hard-deletes), read after the write pause and given by
 * the load's driver (QTI-service's ruling, 2026-12-11). Every change this store makes is above it:
 * a live write's revision is computed from it. The loader writes its one row at the freeze; until
 * then no change of this store commits ("Above the floor"). `ordinal` is the greatest row identity
 * of TimeBack's documents, so every key a create makes is placed after every loaded one ("Created
 * after the load").
 */
export const RevisionFloor = named(
  "Above the floor",
  g.relation(
    "RevisionFloor",
    {
      feedbackOrdinal: g.natural,
      floor: g.natural,
      ordinal: g.natural,
      source: g.closedId(ChangeSource),
    },
    ["source"],
  ),
);

/**
 * A closed key: one whose current row its writes have stated, its create's change 0, the load's
 * call of its last planned change, or the loader's close of a key the done gate verified ("Closed
 * key current"). From then on every live entry of the key is its current change
 * ({@link ClosedWithoutCurrent}). In the key's unit, so every write of the key and its close take
 * turns at the key's borrow. Insert-only: a close stated again is an exact repeat and inserts
 * nothing.
 */
export const KeyClosed = named(
  "Closed key current",
  g.relation("KeyClosed", { ...keyed }, ["identifier", "kind"]),
);

/**
 * A key's standing: live, or withdrawn (Timeback's delete).
 */
export const Standing = g.closed.ordered("Standing", ["live", "withdrawn"]);

/**
 * Why an unconditional or conditional PUT is not admitted, in TimeBack's order of answers: its key
 * is missing or withdrawn (404), its caller may not write the owner's document (403), or the
 * document is at no revision its If-Match names (412).
 */
export const PutOutcome = g.closed.unordered("PutOutcome", ["forbidden", "mismatch", "missing"]);

/**
 * A PUT that is not admitted, by its outcome: inserted by the PUT's own rule from its one decision
 * only where the PUT is not admitted, and refused by that outcome's law, so the call rolls back
 * whole and its refusal names the 404, 403 or 412 ("No PUT of a missing key", "No PUT the caller
 * may not make", "No PUT at another revision"). No row is ever stored. In the key's unit.
 */
export const PutAttempt = g.relation("PutAttempt", { ...keyed, outcome: g.closedId(PutOutcome) }, [
  "identifier",
  "kind",
]);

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

/**
 * A change's revision, the ETag TimeBack serves: TimeBack's own for a loaded change, as upstream
 * held it (0 for a row stored before upstream's migration 0012), and one past the greater of the
 * change it follows and the floor for this store's. A loaded history row held none, so it has no
 * row here: a missing value is a row absent, never a number made up. `floor` and `source` are the
 * change's own ("Revision of a change"), so "Above the floor" reads one row.
 */
export const ChangeRevision = named(
  "Revision of a change",
  g.relation(
    "ChangeRevision",
    {
      ...keyed,
      floor: g.natural,
      revision: g.natural,
      seq: g.natural,
      source: g.closedId(ChangeSource),
    },
    ["identifier", "kind", "seq"],
  ),
);

/**
 * A loaded current change whose version was repaired by hand ("Repaired at the store's revision"):
 * stored as its version with the repaired text, its revision the store's first, `floor + 1`, never
 * TimeBack's, which no longer names its text. The loader states it after the freeze's floor, with
 * that revision ({@link ChangeRevision}); a law holds the revision to exactly one past the floor,
 * so a cached ETag of TimeBack's revision sees the change and an If-Match of it is 412.
 */
export const RepairedRevision = named(
  "Repaired at the store's revision",
  g.relation("RepairedRevision", { ...keyed, seq: g.natural }, ["identifier", "kind", "seq"]),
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

export const VersionDocument = named(
  "Version kind",
  g.relation(
    "VersionDocument",
    {
      ...keyed,
      digest: g.sha256,
      extractor: g.closedId(ExtractorVersion),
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
    ["identifier", "kind", "number"],
  ),
);

/**
 * Each kept version's sent digest: the SHA-256 of the UTF-8 of the document its writer sent, its
 * XML declaration cut (`comparisonTextOf` of `#timeback/sent.ts`), as upstream stored it
 * (`raw_xml`) and compared a PUT with it (`changesNothing`). A PUT whose sent digest is its key's
 * current version's stores no version, and one whose sent digest differs stores one, whatever the
 * converter makes of it: a media address that changed only in its query resolves to the same
 * media, so that version shares its source, content JSON, body and package by digest. PostgreSQL
 * computes it in the write from the text the writer passes (`sentKeyOf`), which nothing stores; a
 * loaded version's is the digest of T0's `raw_xml`, a repaired version's included, so a re-PUT of
 * the raw form is no change ("Sent of a version", QTI-service's ruling K).
 */
export const VersionSent = named(
  "Sent of a version",
  g.relation("VersionSent", { ...keyed, number: g.natural, sent: g.sha256 }, [
    "identifier",
    "kind",
    "number",
  ]),
);

/**
 * An item's interaction type as the old service named it, `extractType`'s order (beyond-qti-2
 * 9d08345 `src/qti/assessment-item.ts`, the first of these interactions the item holds), or
 * `unknown` where it holds none: what a `?version=N` read serves beside the root's title
 * (QTI-service, 2026-12-11).
 */
export const InteractionType = g.closed.unordered("InteractionType", [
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
 * Each kept item version's interaction type, as its source names it (munge's `interactionType`):
 * every kept item version has one and only an item's ("Version kind"), so no read derives it from
 * the source.
 */
export const VersionInteraction = named(
  "Version kind",
  g.relation(
    "VersionInteraction",
    {
      ...keyed,
      kind: g.closedId(DocumentRoot, { only: ["item"] }),
      number: g.natural,
      type: g.closedId(InteractionType),
    },
    ["identifier", "kind", "number"],
  ),
);

export { listOrderMaxBytes } from "#timeback/fold.ts";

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
 * The most bytes of a title's fold (`titleFoldMaxBytes` of `#timeback/fold.ts`).
 */
export const listFoldMaxBytes = titleFoldMaxBytes;

/**
 * A title folded for a list's search (`folded` of `#timeback/fold.ts`, in NFC, as every stored
 * text is), and a list's search term, within {@link listFoldMaxBytes}. No index holds it: a
 * search tests every live key of the kind.
 */
export const ListFold = g.str.bytes(listFoldMaxBytes);

/**
 * The most bytes of a prompt's fold: the most bytes a stored text holds, `nfcTextMaxBytes`, the
 * longest PostgreSQL's `is_normalized` checks for NFC (grizzle's `docs/limits.md`, "Sizes"). A
 * prompt is read from a version's stored body (`promptOf` of `#timeback/list-facts.ts`), which no
 * relation bounds and which upstream stored in no NFC, so the prompt's own bound is derived from
 * this one, {@link promptMaxBytes}, and not this one from it.
 */
export const promptFoldMaxBytes = g.nfcTextMaxBytes;

/**
 * The most bytes of an item's prompt: the most bytes whose fold, lengthened at most `foldGrowth`
 * times (`#timeback/fold.ts`), stays within {@link promptFoldMaxBytes}, 59,652,323. A longer prompt
 * is refused (`promptBoundBreachOf` of `#timeback/list-facts.ts`), since PostgreSQL could not hold
 * its fold as an NFC text.
 */
export const promptMaxBytes = Math.floor(promptFoldMaxBytes / foldGrowth);

/**
 * An item version's prompt folded for its list's `search=`, within {@link promptFoldMaxBytes}.
 */
export const PromptFold = g.str.bytes(promptFoldMaxBytes);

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
 * A list fact's value as TimeBack's columns held it: an item's type, a test's subject or grade, a
 * test part's mode. Any text within a title's order key's bytes.
 */
export const ListFactValue = g.str.bytes(listOrderMaxBytes);

/**
 * Each kept item version's type, TimeBack's `assessment_items.type` (lists' `type=` and `filter=`):
 * a loaded current row's own column, else upstream's `extractType` over the version's source as
 * munge names it, the type {@link VersionInteraction} holds (`listFactsOf` of
 * `#timeback/list-facts.ts`), never pantry's admission of the converted text, which may name its
 * interactions otherwise. One a kept item version ("Facts of a list").
 */
export const VersionItemType = g.relation(
  "VersionItemType",
  { ...keyed, itemType: ListFactValue, number: g.natural },
  ["identifier", "kind", "number"],
);

/**
 * Each kept test version's count of item refs, TimeBack's `cardinality(item_identifiers)` (lists'
 * `qti-assessment-item-count` and `hasQuestions=`): a loaded current row's own `item_identifiers`,
 * else the count of its {@link StructureItemRef} rows, duplicates kept, which a publish holds to
 * upstream's `storedTestStructure(raw_xml).itemRefs` of its source (`listFactsOf` and
 * `testItemRefsOf` of `#timeback/list-facts.ts`). One a kept test version ("Facts of a list").
 */
export const VersionItemCount = g.relation(
  "VersionItemCount",
  { ...keyed, items: g.natural, number: g.natural },
  ["identifier", "kind", "number"],
);

/**
 * Which mode of a test part a mode value is: its `navigationMode` or its `submissionMode`.
 */
export const TestModeKind = g.closed.unordered("TestModeKind", ["navigation", "submission"]);

/**
 * The text fields a list's filter compares (lane TIMEBACK-PERF, L1b): TimeBack's `identifier`,
 * `title` (by its order key), `owner`, an item's `type`, a test's `qti-subject` and `qti-grade`.
 */
export const ListTextField = g.closed.unordered("ListTextField", [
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
export const ListTimeField = g.closed.unordered("ListTimeField", ["createdAt", "updatedAt"]);

/**
 * A filter's comparisons that hold of a value it holds: TimeBack's `=`, `<`, `<=`, `>` and `>=`
 * (`!=`, which holds of a value absent, is a clause of its own).
 */
export const ListOp = g.closed.unordered("ListOp", ["eq", "ge", "gt", "le", "lt"]);

/**
 * The equality facets a list of one facet value reads ({@link LiveFacet}).
 */
export const ListFacet = g.closed.unordered("ListFacet", [
  "grade",
  "navigation",
  "submission",
  "subject",
  "type",
]);

/**
 * Each mode a kept test version's parts hold in its body's JSON copy (`qti-test-part`), TimeBack's
 * `navigationMode=` and `submissionMode=` (`body @> …`), each distinct value once
 * (`testModesOf`). A test written as XML alone holds none ("Facts of a list").
 */
export const VersionTestMode = g.relation(
  "VersionTestMode",
  { ...keyed, mode: g.closedId(TestModeKind), number: g.natural, value: ListFactValue },
  ["identifier", "kind", "number", "mode", "value"],
);

/**
 * An item version's prompt folded, TimeBack's items' `search=` (`lower(body->>'qti-prompt-text')`):
 * read from the version's stored body (`promptOf` of `#timeback/list-facts.ts`), which an update
 * merges over its predecessor's as upstream's did, so a prompt a loaded body holds outlives every
 * write that sends none. None where the body holds none or JSON `null` ("Facts of a list").
 */
export const VersionPrompt = g.relation(
  "VersionPrompt",
  { ...keyed, number: g.natural, promptFolded: PromptFold },
  ["identifier", "kind", "number"],
);

/**
 * Which tag of a test's metadata a facet is: its `subject` or its `grade`.
 */
export const MetadataFacetKind = g.closed.unordered("MetadataFacetKind", ["grade", "subject"]);

/**
 * A test's subject or grade, TimeBack's `subject` and `grade` columns, as the change that last set
 * them states them: lists' `subject=`, `grade=`, `qti-subject` and `qti-grade`, and items'
 * `subject=` and `grade=`. A change sets them where it sets the key's metadata pointer
 * (`metadataSeq` its own seq), and they stand until the next such change, as upstream's columns
 * stood until a write carrying metadata: a live write's from its metadata (`metadataFacetsOf` of
 * `#timeback/list-facts.ts`, upstream's `derivedTestColumns`), a loaded change's from TimeBack's
 * own columns (`columnFacetsOf`), which need not follow its metadata and stand where it holds none
 * (QTI-service's ruling, 2026-12-12: upstream counted 185 live tests holding a subject and grade
 * their metadata lacks). None where the column is `NULL` ("Facts of a list").
 */
export const MetadataFacet = g.relation(
  "MetadataFacet",
  { ...keyed, facet: g.closedId(MetadataFacetKind), seq: g.natural, value: ListFactValue },
  ["identifier", "kind", "seq", "facet"],
);

/**
 * The metadata value a change wrote, `{}` and `null` included: a row exactly where the change says
 * `hasMetadata` at its own seq, none where it left the document with no metadata.
 */
export const DocumentMetadata = named(
  "Fact of a change",
  g.relation(
    "DocumentMetadata",
    { ...keyed, seq: g.natural, strings: g.natural, value: MetadataJson },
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
 * no path a filter can name, so its subtree is skipped. Every key and string is its NFC, as every
 * stored text is and a filter's bound, a text parameter, always is, so a bound finds a string sent
 * in another form, and two members whose names have one NFC are both under that path (fate
 * metadata-nfc-at-write). The rows are a set (an array's repeated string is one row). A value
 * holding `\u0000` or an unpaired surrogate is refused at the write, as `jsonb` refuses it, and so
 * is one with a path or string past its bound, never one with a row dropped. `=`, `<`, `<=`, `>`,
 * `>=` and `~` hold where some row of the path does, `!=` where none equals the bound, so a path no
 * row has matches nothing but `!=`, which matches every document, as TimeBack's does. A list
 * compares strings as `jsonb_path_exists` does, under TimeBack's database's default collation, and
 * `~` as `like_regex … flag "i"` does (newlines stop `.`): the list members, which QTI-service
 * writes, state both. A family its metadata row counts, fixed when that row is inserted. Keyed by
 * the string's digest, since a string may be longer than a key holds.
 */
export const MetadataString = named(
  "Fact of a change",
  g.relation.generated(
    "MetadataString",
    {
      ...keyed,
      depth: g.natural,
      path: MetadataPath,
      place: g.natural,
      seq: g.natural,
      strings: g.natural,
      value: MetadataText,
    },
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
  g.relation("TestTools", { ...keyed, seq: g.natural, tools: g.natural }, [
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
  g.relation(
    "TestTool",
    {
      ...keyed,
      enabled: g.bool,
      place: g.natural,
      seq: g.natural,
      tool: ToolName,
      tools: g.natural,
    },
    ["identifier", "kind", "seq", "tool"],
  ),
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
      old: SourceIdentifier,
      place: g.natural,
      renames: g.natural,
      response: DocumentName,
      set: g.closedId(ChoiceSet),
      shape: g.closedId(ChoiceShape),
    },
    ["identifier", "kind", "number", "fresh"],
  ),
);

/**
 * How a source response came to a converted identifier (processing's `ResponseApart.kind`): a copy
 * a split response's stored answer feeds (`split`), a text entry's response nothing scores, fed
 * nothing (`unscored-text`), or a rename by rule alone, the response's one new identifier, which
 * its stored answer moves to (`renamed`, QTICONVERT's C-ID-NCNAME).
 */
export const ResponseRenameKind = g.closed.unordered("ResponseRenameKind", [
  "renamed",
  "split",
  "unscored-text",
]);

/**
 * Each response identifier the conversion renamed in one kept item version (QTICONVERT's
 * C-ID-NCNAME, which writes a source's non-NCName identifier as an NCName, and sharedResponses,
 * which binds a response two interactions shared apart), keyed by the new identifier, unique in
 * the version: `old` is the identifier as the source wrote it, the key a stored answer carries, and
 * `fresh` the converted one, which {@link ChoiceRename} and {@link ResponseShape} name; and how
 * (`renameKind`, {@link ResponseRenameKind}), one kind for all of one source response's renames
 * ("Response rename"). A grading gives a stored answer's value under `old` to each `split` copy,
 * and to the response that kept `old`, as the production grader read it (QTISVC-GRADE's replay
 * probe, 2026-12-11); nothing to an `unscored-text` copy; and moves it to a `renamed` response's
 * one new identifier, which a `renamed` response has exactly one of (`copy` 0); then applies each
 * response's choice renames.
 */
export const ResponseRename = named(
  "Response rename",
  g.relation(
    "ResponseRename",
    {
      ...keyed,
      copy: g.natural,
      fresh: DocumentName,
      number: g.natural,
      old: SourceIdentifier,
      place: g.natural,
      renameKind: g.closedId(ResponseRenameKind),
      renamedResponses: g.natural,
    },
    ["identifier", "kind", "number", "fresh"],
  ),
);

/**
 * Each response of a kept item version whose values the conversion shifted (QTICONVERT, for a
 * slider whose source range starts below 0, which QTI 3.0.1's XSD forbids): `offset`, exact, is
 * the converted value less the source's, `converted = source + offset`, for every value of the
 * response, its bounds and every literal its processing compares it with (a slider of [-5, 5] is
 * [0, 10], offset 5), so a value a TimeBack player posts, raw in the source's terms, grades as the
 * old service graded it once `offset` is added (`answersOf` of `#timeback/alpha/answers.ts`;
 * QTI-service's ruling, 2026-12-11). Never 0: a response not shifted has no row.
 */
export const ResponseValueShift = named(
  "Response shift",
  g.relation(
    "ResponseValueShift",
    { ...keyed, number: g.natural, offset: g.numeric, response: DocumentName },
    ["identifier", "kind", "number", "response"],
  ),
);

/**
 * Each gap of a gap match interaction the conversion wrote apart where the source repeated one gap
 * identifier (processing's `repeatedGaps`, recorded as its `GapRenames`): the response, the
 * repeated identifier (`gap`), and each of its gaps in document order, `place` from 0, by the
 * identifier the converted item gives it (`copy`; the first keeps the source's). A grading gives
 * the k-th pair a stored answer posts naming the repeated identifier to its k-th gap
 * (`repeatedGapAnswers`, through `convertedAnswers` of processing; HC-CULL's ruling, 2026-12-11).
 */
export const GapRename = named(
  "Gap rename",
  g.relation(
    "GapRename",
    {
      ...keyed,
      copy: DocumentName,
      gap: DocumentName,
      number: g.natural,
      place: g.natural,
      response: DocumentName,
    },
    ["identifier", "kind", "number", "response", "gap", "place"],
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
  g.relation(
    "VersionRepair",
    {
      ...keyed,
      number: g.natural,
      place: g.natural,
      repair: RepairRule,
      repairs: g.natural,
    },
    ["identifier", "kind", "number", "repair"],
  ),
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
 * `kind` is the root `refKind` names (`RefKindRoot`). Its href as the source wrote it is the
 * source's own, which every reply serves (Echo).
 */
export const ReferenceTarget = named(
  "Reference target",
  g.relation(
    "ReferenceTarget",
    {
      identifier: DocumentIdentifier,
      kind: g.closedId(DocumentRoot),
      name: DocumentReference.fields.name,
      package: PackageName,
      path: EntryPath,
      refKind: g.closedId(ReferenceKind),
      scope: g.closedId(ReferenceScope, { only: ["external"] }),
      start: DocumentReference.fields.start,
    },
    ["package", "path", "start", "name"],
  ),
);

/**
 * The unit of a version's served texts ({@link SourceBytes}, {@link SourceSlot}, {@link ContentJson},
 * {@link JsonSlot}, {@link JsonSlotMedia}), by the stored source's digest: sealed at founding, so the
 * publish that first stores a source writes its slots and its JSON whole and no later write appends
 * to them; a later publish of the same source repeats them exactly. Its digest field is named
 * `source`, not `digest`, so pantry's `Content`, keyed by `digest`, stays outside it.
 */
const timebackSource = g.unit.sealed("TimebackSource", { source: g.sha256 }, "keyed");

/**
 * The unit of a stored title's bytes ({@link TitleBytes}), by their digest: sealed at founding, so
 * a later write of the same bytes repeats them exactly.
 */
const timebackTitle = g.unit.sealed("TimebackTitle", { titleDigest: g.sha256 }, "keyed");

/**
 * A title's bytes as its writer sent them, stored once by the SHA-256 PostgreSQL computes of them:
 * a version's column title and the title its source's root carried (`VersionDocument.titleDigest`,
 * `rootTitleDigest`). Bytes, not a text: 236 of TimeBack's item titles are not NFC, which the
 * store's text refuses. A version names its titles by digest so a write that computes the version's
 * number in its statement states them through parameters, which a bytea cannot be (grizzle); both
 * writers insert the bytes as a host fact, an exact repeat inserting nothing ("Title kept").
 */
export const TitleBytes = named(
  "Title kept",
  g.relation.generated("TitleBytes", { bytes: g.bytea }, ["titleDigest"], (b) => ({
    titleDigest: g.generated(g.sha256, g.Crypto.sha256(b.bytes)),
  })),
);

/**
 * A version's source, the bytes its writer sent (TimeBack's stored `raw_xml` for a loaded version),
 * every media address in them written as its slot's placeholder (`urn:timeback:media:<64 hex>`, the
 * address's digest), stored once by the SHA-256 PostgreSQL computes of those bytes, which is
 * `VersionDocument.source` of every version written from them (Echo, QTI-service's ruling,
 * 2026-12-11). Every reply serves its `rawXml`, its content JSON and its student view from the
 * source, its slots filled with fresh addresses, and no reply serves the converted text, which only
 * grading reads. Bytes, not a text: 698 of TimeBack's 3,474,331 sources are not NFC, which the
 * store's text refuses. With each address its digest's placeholder, the stored bytes are a function
 * of the sent bytes modulo media addresses: a written-back reply, which holds our own signed
 * addresses, stores the source it was served from, so the write sees no change of content, and no
 * address of ours is ever stored. `octets` is the bytes' length as the writer states it (grizzle
 * reads no bytea's length; the splice refuses a slot past the bytes), `slots` its count of slots.
 * Kept for every kept version ("Source kept"). The bytes are UTF-8 of at most
 * {@link sourceBytesMax} (`#timeback/source-bound.ts`), the most a sent document upstream admits
 * can store, by the column's CHECK (grizzle `bytea.utf8`), so `Bytes.utf8Text` reads every source
 * as text and no admitted write is refused by it.
 */
export const SourceBytes = named(
  "Source kept",
  g.relation.generated(
    "SourceBytes",
    { bytes: g.bytea.utf8(sourceBytesMax), octets: g.natural, slots: g.natural },
    ["source"],
    (b) => ({ source: g.generated(g.sha256, g.Crypto.sha256(b.bytes)) }),
  ),
);

/**
 * The unit of a slotted version's sent bytes ({@link RawXmlBytes}), by their digest: sealed at
 * founding, as {@link timebackTitle} seals a title's, so a later write of the same bytes repeats
 * them exactly.
 */
const timebackRawXml = g.unit.sealed("TimebackRawXml", { rawXmlDigest: g.sha256 }, "keyed");

/**
 * The bytes the writer of a version whose source has a media slot sent, as sent: TimeBack's
 * `raw_xml` for a loaded version, the text upstream's `readXmlBody` stored for a live write, each
 * media address as its writer wrote it, where {@link SourceBytes} holds its slot's placeholder.
 * Stored once by the SHA-256 PostgreSQL computes of them, which {@link VersionRawXml} names. A
 * list's `rawXml~` reads them, as upstream's `raw_xml ~*` read its column, and reads a source of no
 * slot, whose stored bytes are the sent bytes, from {@link SourceBytes}: so no pattern is tested
 * against a placeholder once every slotted version holds them (fate MEDIA-PLACEHOLDER-SEARCH, lane
 * PARETO-RAW; TimeBack's live versions by the raw pass after the load). The source is the sent
 * bytes with each slot's range written as its placeholder (`storedSourceOf` of
 * `#timeback/publish.ts`), so the two texts differ only inside the slots. UTF-8 of at most
 * {@link maxBodyBytes}, the most a sent body upstream reads holds, by the column's CHECK (grizzle
 * `bytea.utf8`), so `Bytes.utf8Text` reads every one as text and no admitted write is refused by
 * it. A version names them by digest so a write that computes the version's number in its statement
 * (a PUT) states them as a host fact and the digest through a parameter, as it states its titles
 * ("Raw XML kept").
 */
export const RawXmlBytes = named(
  "Raw XML kept",
  g.relation.generated(
    "RawXmlBytes",
    { bytes: g.bytea.utf8(maxBodyBytes) },
    ["rawXmlDigest"],
    (b) => ({ rawXmlDigest: g.generated(g.sha256, g.Crypto.sha256(b.bytes)) }),
  ),
);

/**
 * Each kept version whose source has a media slot, and the digest of the bytes its writer sent
 * ({@link RawXmlBytes}): every publish states it for every version whose source has one
 * (`publishFactsOf` of `#timeback/publish.ts`), and none other, since a source of no slot is its
 * sent bytes. A current version TimeBack held before the switch has it once the raw pass writes it
 * from the bytes the load sent (`rawXmlPendingOf` and `loadRawXml` of `#timeback/logins.ts`); a
 * version TimeBack kept only in its history, which no list reads, has none ("Raw XML kept").
 */
export const VersionRawXml = named(
  "Raw XML kept",
  g.relation("VersionRawXml", { ...keyed, number: g.natural, rawXmlDigest: g.sha256 }, [
    "identifier",
    "kind",
    "number",
  ]),
);

/**
 * How a slot's value is written into its text, which the host's one function applies to the value
 * it makes: as an XML attribute's value (`&`, `<`, `"` and `'` as references), as a JSON string's
 * characters, or as a whole JSON string, its quotes included (`JSON.stringify`), the served source
 * a JSON carries as `rawXml`. A signed address holds `&`, so no one writing serves every text.
 */
export const SlotEncoding = g.closed.unordered("SlotEncoding", [
  "xmlAttribute",
  "jsonString",
  "jsonValue",
]);

/**
 * What a slot of a JSON text is filled with: a media file's address, or, in a content JSON
 * ({@link ContentJson}), the served source it carries as `rawXml`.
 */
export const SlotFill = g.closed.unordered("SlotFill", ["media", "xml"]);

/**
 * The fields every slot has: where in its text it stands, in its bytes from `from` up to `to` (the
 * splice parses nothing and refuses a slot whose ends are not character boundaries, `spliced` of
 * `#timeback/splice.ts`), how the value is written there (`encoding`), the end of the slot before
 * it (`after`, 0 for the first), and its text's length and count of slots (`octets` and `slots`,
 * its text's own, held equal by a containment), so a text's slots are one sequence in byte order,
 * disjoint by construction (Neon, timeback-replyOf #8).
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
 * Each media address of a stored source, numbered from 0 in byte order: the attribute value whole,
 * or one `srcset` candidate's URL, written as an XML attribute's value, and the digest whose fresh
 * address a reply writes there (the media origin's `media/<64 hex>`, the address MEDIA-CRAWL's
 * manifest names, or a data: URI's decoded bytes).
 */
export const SourceSlot = named(
  "Media slot",
  g.relation("SourceSlot", { ...slotFields, mediaDigest: g.sha256, source: g.sha256 }, [
    "source",
    "place",
  ]),
);

/**
 * The unit of a stored content JSON ({@link ContentJson} and its slots), by its digest: sealed at
 * founding, as {@link timebackSource} seals a source's, so a JSON's slots are written whole with it
 * and never appended to; a later publish of the same stored text states the same slots, since its
 * every placeholder is a slot (`holdsPlaceholder` of `#timeback/splice.ts`).
 */
const timebackContent = g.unit.sealed("TimebackContent", { contentDigest: g.sha256 }, "keyed");

/**
 * The octets of the value a stored content JSON holds in its `rawXml` slot
 * (`sourceXmlPlaceholder` of `#timeback/splice.ts`).
 */
const sourceXmlSlotOctets = BigInt(new TextEncoder().encode(sourceXmlPlaceholder).length);

/**
 * A version's content JSON as the writer sent it (TimeBack's stored JSON for a loaded version, the
 * xml2js-shaped tree `#timeback/sent.ts` reads of the source for a live write), stored once by its
 * own SHA-256, which PostgreSQL computes, and named by each version that carries it ({@link
 * VersionJson}): not by its source, since two writes of one source may send different JSON (Neon,
 * TIMEBACK-STRUCT r5 e3), which a unit sealed by the source would refuse. Its bytes, as the
 * source's are, of no NFC; their length and count of slots as the writer states them. Where it
 * carries the version's source whole as its `rawXml` member, that member is stored as
 * `sourceXmlPlaceholder`, the slot {@link ContentRawXml} names, filled with the version's served
 * source (`storedJsonOf` of `#timeback/publish.ts`), so each source is sent and stored once, and
 * the stored JSON depends on no source; `xmlSlots` counts that slot, 0 or 1, so a read knows,
 * without reading {@link ContentRawXml}, whether a slot beyond that one is a media slot (NEON-T #3).
 * Every version that has one names it ("Content JSON").
 */
export const ContentJson = named(
  "Content JSON",
  g.relation.generated(
    "ContentJson",
    { octets: g.natural, slots: g.natural, text: g.bytea, xmlSlots: g.natural },
    ["contentDigest"],
    (c) => ({ contentDigest: g.generated(g.sha256, g.Crypto.sha256(c.text)) }),
  ),
);

/**
 * The JSON copies of a kept version's XML, where it has them, each by its digest: its content JSON
 * ({@link ContentJson}) and its body ({@link BodyContent}). A version a write of this store made
 * has them (`contentOf` of the source it sent, and the body it built), and so does the version
 * TimeBack served as a key's current row (its `content` and `body` columns). A version TimeBack
 * kept only in its history has neither: beyond-qti-2 9d08345's history tables hold `raw_xml` and no
 * JSON (`assessment_*_history`: `raw_xml`, `saved_at`), and its read of `?version=N`
 * (`src/routes/document-version.ts` `versionReply`) answers the version's XML, the title its XML
 * names and the document's own fields, "No JSON copy of the XML". The key's current version has
 * them ("Current content JSON"), which a read without `?version=` serves.
 */
export const VersionJson = named(
  "Content JSON",
  g.relation(
    "VersionJson",
    { ...keyed, bodyDigest: g.sha256, contentDigest: g.sha256, number: g.natural },
    ["identifier", "kind", "number"],
  ),
);

/**
 * Each content JSON that carries its source whole as its `rawXml` member: the place of the slot
 * that member is stored as (`sourceXmlPlaceholder`), filled with the version's served source. A
 * JSON with no `rawXml` member (a live XML write's `contentOf`) has no row ("Content JSON").
 */
export const ContentRawXml = named(
  "Content JSON",
  g.relation("ContentRawXml", { contentDigest: g.sha256, place: g.natural }, ["contentDigest"]),
);

/**
 * Each slot of a stored content JSON, media or its `rawXml`, numbered from 0 in byte order.
 */
export const JsonSlot = named(
  "Text slot",
  g.relation("JsonSlot", { ...slotFields, contentDigest: g.sha256, fill: g.closedId(SlotFill) }, [
    "contentDigest",
    "place",
  ]),
);

/**
 * Each media slot of a stored content JSON: the digest whose address a reply writes there.
 */
export const JsonSlotMedia = named(
  "Text slot",
  g.relation(
    "JsonSlotMedia",
    {
      contentDigest: g.sha256,
      fill: g.closedId(SlotFill, { only: ["media"] }),
      mediaDigest: g.sha256,
      place: g.natural,
    },
    ["contentDigest", "place"],
  ),
);

/**
 * The unit of a stored body ({@link BodyContent}, {@link BodySlot}), by its digest: sealed at
 * founding, as {@link timebackSource} seals a source's, so a body's slots are written whole with it
 * and never appended to.
 */
const timebackBody = g.unit.sealed("TimebackBody", { bodyDigest: g.sha256 }, "keyed");

/**
 * A version body, stored once by its own SHA-256, which PostgreSQL computes: QTI-service's JSON of
 * what the API returns beside the content (`#timeback/body.ts`), its bytes, as a source's are (a
 * body holds TimeBack's titles, 236 of which are not NFC). A test's `toolsEnabled` is no part of
 * it: it is {@link TestTools}, with its own change pointer. A revert to an earlier body names the
 * stored one, so it adds no bytes. Its length and count of media slots are the writer's.
 */
export const BodyContent = named(
  "Version body",
  g.relation.generated(
    "BodyContent",
    { body: g.bytea, octets: g.natural, slots: g.natural },
    ["bodyDigest"],
    (b) => ({ bodyDigest: g.generated(g.sha256, g.Crypto.sha256(b.body)) }),
  ),
);

/**
 * Each media address of a body, numbered from 0 in byte order, keyed by the body's digest: the
 * digest whose fresh address a reply writes there.
 */
export const BodySlot = named(
  "Media slot",
  g.relation("BodySlot", { ...slotFields, bodyDigest: g.sha256, mediaDigest: g.sha256 }, [
    "bodyDigest",
    "place",
  ]),
);

/**
 * A media file's extension, as its package entry path ends: lowercase letters and digits, which
 * pantry's media policy types a file by.
 */
export const MediaExtension = g.str.and(g.str.bytes(16), g.str.regex("^[a-z0-9]+$", "u"));

/**
 * What fetching an outside media address found: a file, whose bytes the media bucket holds by
 * their digest ({@link MediaUrl}), or a definitive absence ({@link MediaAbsent}).
 */
export const MediaVerdict = g.closed.unordered("MediaVerdict", ["absent", "file"]);

/**
 * Why an outside media address is definitively absent (QTI-service's roster for release L,
 * 2026-12-12): HTTP's 400 (mathpix's CDN, for an image whose signed name expired), 404 and 410; a
 * host with no DNS record (`dnsNotFound`); an S3 GET answered NoSuchKey (`s3NoSuchKey`); any other
 * definitive 4xx an outside host answers, 401, 402, 403, 405 or 406, or 400 off mathpix
 * (`refusedOutside`); an address no fetch can name, loopback or malformed (`unaddressable`); and a
 * connect, TLS, empty-reply, 429 or 5xx failure that persisted across two fetches hours apart
 * (`unreachable`). A live write states only `http404`, `http410` and `dnsNotFound`; any transient
 * failure of a live fetch is answered 503 and states nothing. No arm names a host.
 */
export const MediaAbsentStatus = g.closed.unordered("MediaAbsentStatus", [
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
 * {@link MediaAbsent} row, held both ways by containments. The loader writes MEDIA-CRAWL's
 * verdicts before any document; a live write states the verdict of each address it fetched that
 * the store held none of (LIVE-MEDIA, 2026-12-12), so the loader and the writer resolve through one
 * mapping (QTI-service, 2026-12-11). A verdict is the first one stated: an address is fetched once.
 * An absence is superseded by a file where the bucket later holds the address's bytes
 * ({@link MediaSuperseded}), appended beside it, never in its place.
 */
export const MediaAddress = named(
  "Media address",
  g.relation.generated(
    "MediaAddress",
    { url: g.bytea, verdict: g.closedId(MediaVerdict) },
    ["urlDigest"],
    (m) => ({ urlDigest: g.generated(g.sha256, g.Crypto.sha256(m.url)) }),
  ),
);

/**
 * Each outside media address whose verdict is a file, by its address's digest: the digest of the
 * file, `media/<sha256>` in the bucket, and the extension its package entry path takes
 * (`mediaPathOf` of `#timeback/munged.ts`), which pantry's media policy reads. A live write's
 * publish resolves its source's addresses against it, as the loader's munge does.
 */
export const MediaUrl = named(
  "Media address",
  g.relation(
    "MediaUrl",
    { extension: MediaExtension, mediaDigest: g.sha256, urlDigest: g.sha256 },
    ["urlDigest"],
  ),
);

/**
 * Each outside media address whose verdict is an absence, by its address's digest, and why
 * ({@link MediaAbsentStatus}): munge admits a document naming it as the load does
 * (C-MEDIA-ABSENT-BODY), never refusing it ("Media absent").
 */
export const MediaAbsent = named(
  "Media absent",
  g.relation("MediaAbsent", { status: g.closedId(MediaAbsentStatus), urlDigest: g.sha256 }, [
    "urlDigest",
  ]),
);

/**
 * Each outside media address stated absent whose bytes the media bucket now holds ("Media
 * superseded"), by its address's digest: the digest of its stored file ({@link MediaFile}),
 * `media/<sha256>` in the bucket, whose extension is the file's own, stated once there and never
 * here, so a supersede names no extension the file does not hold. Appended once by
 * `mediaSupersedeWrite` of `#timeback/logins.ts`, beside the address's {@link MediaAbsent} row,
 * which stays as stated, so no fact is changed or removed and no address goes back to absent: a
 * closed relation, whose rows only an insert adds. Only an absent address is superseded, by a
 * stored file (two containments, each into its target's primary key). Every reader of verdicts
 * answers it as a file (`mediaUrlsOf`) and not as an absence (`mediaAbsentOf`), so a publish naming
 * the address slots the file, as a load's munge slots an address MEDIA-CRAWL found.
 */
export const MediaSuperseded = named(
  "Media superseded",
  g.relation("MediaSuperseded", { mediaDigest: g.sha256, urlDigest: g.sha256 }, ["urlDigest"]),
);

/**
 * A media address's content name, as munge's one pure `contentNameOf` spells it: the host and a
 * content-derived file name, `<host>/<40 hex digits>.<extension>` (a DNS name is at most 253
 * bytes, an extension at most 16).
 */
export const MediaContentNameText = g.str.and(
  g.str.bytes(320),
  g.str.regex("^[^/]+/[0-9a-f]{40}\\.[a-z0-9]+$", "u"),
);

/**
 * Each outside media address that has a content name, by its address's digest, and the name
 * ("Media content name"): every writer states it wherever `contentNameOf` names the address, the
 * loader from the manifest and a live write's fetch, so a second file under a name makes the name
 * ambiguous by construction and no stored key goes stale. Whether every copy of a name is one file
 * is read, never stored: a name's addresses, by the candidate key, and their files' digests.
 */
export const MediaContentName = named(
  "Media content name",
  g.relation("MediaContentName", { contentName: MediaContentNameText, urlDigest: g.sha256 }, [
    "urlDigest",
  ]),
);

/**
 * The unit of a stored media file's facts ({@link MediaFile}), by its digest: sealed at founding,
 * so the publish that first names a file states its extension, and a later publish of the same
 * file repeats it exactly.
 */
const timebackMedia = g.unit.sealed("TimebackMedia", { mediaDigest: g.sha256 }, "keyed");

/**
 * Each media file a kept version names, by its digest (the bucket's key, `media/<sha256>`): the
 * extension its package entry path takes (`mediaPathOf` of `#timeback/munged.ts`), which its media
 * type is read by. A live write's munge names a file our own media origin serves, which a TimeBack
 * write-back carries as `…/media/<sha256>`, by it (`mediaExtensionsOf` of `#timeback/logins.ts`;
 * QTI-service's ask, 2026-12-11): one key probe a file.
 */
export const MediaFile = named(
  "Media address",
  g.relation("MediaFile", { extension: MediaExtension, mediaDigest: g.sha256 }, ["mediaDigest"]),
);

/**
 * A PCI module's id as a module resolution file's `paths` names it (`configurationPathsOf` of
 * metis's `pci-modules.ts`), as written.
 */
export const ModuleId = g.str.bytes(256);

/**
 * The path a module resolution file's `paths` names a module at, as written, which C-FIX-PCI-ENTRY
 * resolves beside the file.
 */
export const ModulePathText = g.str.bytes(2048);

/**
 * Each PCI module resolution file's `paths` ("Module path"), by the file's digest (`configDigest`,
 * a stored {@link MediaFile}) and the module's id: the path the file names it at. A file's paths are
 * each id its `paths` names with a string, as `configurationPathsOf` reads them; a file whose
 * `paths` name none has no row, exactly as MEDIA-CRAWL's `configurations.tsv` lists it, so munge's
 * `configurationsOf` answers the store as it answers the manifest. The loader states them with
 * MEDIA-CRAWL's verdicts, and a live write that fetched the file states them in the same write
 * (`mediaVerdictRowsOf` of `#timeback/publish.ts`).
 */
export const ModulePath = named(
  "Module path",
  g.relation("ModulePath", { configDigest: g.sha256, module: ModuleId, path: ModulePathText }, [
    "configDigest",
    "module",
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
 * A kept test version's structure, by its package and path: the anchor of its parts, direct
 * sections, item refs, rules and root outcome declarations, each written whole by the publish that
 * founds the package (pantry's sealed `PackageUnit`, which every relation keyed by a package's name
 * holds at this level too). Every kept test version names one, and only a test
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
      package: PackageName,
      path: EntryPath,
      root: g.closedId(DocumentRoot, { only: ["test"] }),
    },
    ["package", "path"],
  ),
);

/**
 * Each `qti-test-part` of a test's root, by its ordinal from 0 in document order: its element's
 * position (`start`, pantry's `Scope`). Its `identifier`, `navigation-mode` and `submission-mode`
 * as the source wrote them, each where present, are {@link StructureAttribute}s.
 */
export const StructurePart = named(
  "Test structure",
  g.relation.generated(
    "StructurePart",
    {
      package: PackageName,
      part: g.natural,
      path: EntryPath,
      scopeKind: g.closedId(ScopeKind, { only: ["part"] }),
      start: g.natural,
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
 * (`partStart`, pantry's `Section.part`),
 * and `visible`, `required` and `fixed` as the old service read them (`visible` true where absent,
 * the others false; an `xs:boolean` true only for `true` or `1`, whitespace collapsed). A nested
 * section is no row: only its identifier is served, as an item ref's innermost section. Its
 * `identifier` and `title` as the source wrote them, each where present, are
 * {@link StructureAttribute}s.
 */
export const StructureSection = named(
  "Test structure",
  g.relation.generated(
    "StructureSection",
    {
      fixed: g.bool,
      ordinal: g.natural,
      package: PackageName,
      part: g.natural,
      partStart: g.natural,
      path: EntryPath,
      required: g.bool,
      scopeKind: g.closedId(ScopeKind, { only: ["section"] }),
      start: g.natural,
      visible: g.bool,
    },
    ["package", "path", "part", "ordinal"],
    (c) => ({
      prior: g.generated(g.int8, g.Type.cast(g.Num.sub(g.Type.base(c.ordinal), 1n), g.int8)),
    }),
  ),
);

/**
 * The attributes of a part, a direct section or an item ref the old service served as members,
 * which it left out where the source element did not carry them: a part's `identifier`,
 * `navigation-mode` and `submission-mode`, a section's `identifier` and `title`, and an item ref's
 * `href` (as written, relative or not, never resolved). A ref the source named no identifier is
 * no ref of the converted text (munge's repair C-REF-NO-IDENTIFIER), so it has no row at all.
 */
export const StructureAttributeName = g.closed.unordered("StructureAttributeName", [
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
 * old service did (QTI-service's car 8, 2026-12-11). `scopeKind` is its element's, which names the
 * attributes it may hold.
 */
export const StructureAttribute = named(
  "Test structure",
  g.relation(
    "StructureAttribute",
    {
      name: g.closedId(StructureAttributeName),
      package: PackageName,
      path: EntryPath,
      scopeKind: g.closedId(ScopeKind, { only: ["member", "part", "section"] }),
      start: g.natural,
      value: StructureBytes,
    },
    ["package", "path", "start", "name"],
  ),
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
 * order, its `start`'s, is the old service's `itemRefs` order.
 */
export const StructureItemRef = named(
  "Test item ref",
  g.relation(
    "StructureItemRef",
    {
      identifier: DocumentIdentifier,
      kind: g.closedId(DocumentRoot, { only: ["item"] }),
      name: g.closedId(DocumentReference.fields.name.roster, { only: ["href"] }),
      package: PackageName,
      part: g.natural,
      path: EntryPath,
      place: g.natural,
      scopeKind: g.closedId(ScopeKind, { only: ["member"] }),
      section: g.natural,
      start: g.natural,
    },
    ["package", "path", "start"],
  ),
);

/**
 * Each item ref of a test that a section nested in its part's direct section holds, by its
 * position: the identifier of the innermost section holding it, which `/questions` serves as its
 * `section` (a ref with no row is its direct section's own, and that section's identifier is its).
 */
export const StructureNestedRef = named(
  "Test structure",
  g.relation(
    "StructureNestedRef",
    {
      package: PackageName,
      path: EntryPath,
      section: StructureBytes,
      start: g.natural,
    },
    ["package", "path", "start"],
  ),
);

/**
 * Each rule of a part, a direct section or an item ref, by its holder's position (`owner`) and what
 * the holder is (`ownerKind`), its kind and its place from 0 among the holder's rules of that kind:
 * its content value as the old service's JSON text, its bytes.
 */
export const StructureRule = named(
  "Test structure",
  g.relation.generated(
    "StructureRule",
    {
      json: StructureBytes,
      owner: g.natural,
      ownerKind: g.closedId(ScopeKind, { only: ["part", "section", "member"] }),
      package: PackageName,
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
    { json: StructureBytes, package: PackageName, path: EntryPath, place: g.natural },
    ["package", "path", "place"],
    (o) => ({
      prior: g.generated(g.int8, g.Type.cast(g.Num.sub(g.Type.base(o.place), 1n), g.int8)),
    }),
  ),
);

/**
 * Feedback (lane TIMEBACK-FEEDBACK): reviewers' text about a question or a lesson, which the QTI
 * service's `/api/feedback` routes create and withdraw, beside the item metadata they touch
 * (`#timeback/feedback.ts` holds the programs and the reasons). It is PII: a caller's id and their
 * text, so nothing here names a stored row's value.
 */

/**
 * A feedback's type, as TimeBack spells it: question-level or lesson-level, set by the route.
 */
export const FeedbackType = g.closed.unordered("FeedbackType", ["LESSON", "QUESTION"]);

/**
 * An id as a feedback's caller gave it, a feedback's own identifier, its question's, its user's
 * and its lesson's: any text within {@link identifierMaxBytes}, the empty text among them, as
 * TimeBack's `z.string()` admits. A question's id names an item only where it is a
 * {@link DocumentIdentifier} some key holds; any other names none, so a DELETE clears nothing for
 * it, as TimeBack's does for its falsy `""`. DRAFT bound, set from the census as
 * {@link identifierMaxBytes} is.
 */
export const FeedbackRef = g.str.bytes(identifierMaxBytes);

/**
 * Which row of its identifier a feedback is: TimeBack's own row id for a loaded one (TimeBack's
 * table holds one identifier on several rows, all but one soft-deleted, its unique index being
 * partial), and for one this store creates the database's clock above the freeze's greatest loaded
 * feedback id, its `ordinalFloor` ("Created after the load", `#timeback/ordinal.ts`).
 */
export const FeedbackOrdinal = g.natural;

/**
 * A feedback's text: its UTF-8 bytes, as the caller sent it (a stored text column holds NFC alone,
 * and TimeBack's holds whatever a reviewer typed), stored once by its digest, which its feedback
 * rows name, so a feedback row is written by a query that computes its ordinal and the bytes travel
 * as rows of their own.
 */
export const FeedbackText = named(
  "Feedback text",
  g.relation.generated("FeedbackText", { text: g.bytea }, ["digest"], (f) => ({
    digest: g.generated(g.sha256, g.Crypto.sha256(f.text)),
  })),
);

/**
 * One feedback row, by its identifier (the UUID the QTI service minted, or TimeBack's as loaded)
 * and its {@link FeedbackOrdinal}, with the floor it was created over (`ordinalFloor`, 0 for a
 * loaded one): who wrote it (`userId`), its text ({@link FeedbackText}, by digest), its type, its
 * lesson, its times (the database's clock for one this store creates, TimeBack's as recorded for a
 * loaded one) and TimeBack's `__v` (`version`, 0 for one this store creates). At most one row of an
 * identifier is live ({@link LiveFeedback}, "Feedback live once"), as TimeBack's partial unique
 * index holds, and the routes address that row by its identifier. Whether it names a question
 * (`hasQuestion`) is fixed when it is inserted, and its question, exactly where it names one, is
 * {@link FeedbackQuestion} ("Feedback of a question", both ways), so no question is attached to a
 * feedback after it; its withdrawal is {@link FeedbackWithdrawn}.
 */
export const Feedback = named(
  "Feedback of a question",
  g.relation(
    "Feedback",
    {
      createdAt: DocumentTime,
      hasQuestion: g.bool,
      identifier: FeedbackRef,
      lessonId: FeedbackRef,
      ordinal: FeedbackOrdinal,
      ordinalFloor: g.natural,
      textDigest: g.sha256,
      type: g.closedId(FeedbackType),
      updatedAt: DocumentTime,
      userId: FeedbackRef,
      version: g.natural,
    },
    ["identifier", "ordinal"],
  ),
);

/**
 * The question a feedback row names, a row exactly where its caller gave one (a lesson's feedback
 * may name one too), keyed under the question, with the feedback's type beside it, so the
 * question's live feedback ({@link LiveQuestionFeedback}) is read inside the question's unit alone.
 */
export const FeedbackQuestion = named(
  "Feedback of a question",
  g.relation(
    "FeedbackQuestion",
    {
      identifier: FeedbackRef,
      ordinal: FeedbackOrdinal,
      questionId: FeedbackRef,
      type: g.closedId(FeedbackType),
    },
    ["questionId", "identifier", "ordinal"],
  ),
);

/**
 * A feedback row's withdrawal (TimeBack's soft delete) and when, kept for good: a withdrawn
 * feedback stays, and no write revives it.
 */
export const FeedbackWithdrawn = named(
  "Feedback withdrawn",
  g.relation(
    "FeedbackWithdrawn",
    { at: DocumentTime, identifier: FeedbackRef, ordinal: FeedbackOrdinal },
    ["identifier", "ordinal"],
  ),
);

/**
 * The withdrawal of a feedback row that names a question, keyed under the question: exactly the
 * withdrawals of {@link FeedbackQuestion}'s feedback, so whether a question's feedback is live is
 * read inside the question's unit, which every create and withdrawal of its feedback borrows.
 */
export const FeedbackQuestionWithdrawn = named(
  "Feedback withdrawn",
  g.relation(
    "FeedbackQuestionWithdrawn",
    { identifier: FeedbackRef, ordinal: FeedbackOrdinal, questionId: FeedbackRef },
    ["questionId", "identifier", "ordinal"],
  ),
);

/**
 * The unit of a feedback's identifier: every write of its rows and their withdrawals holds the
 * identifier alone, so "Feedback live once" is judged with every earlier write of the identifier
 * committed. Bulk, since the loader writes many identifiers in one call.
 */
const feedbackKey = g.unit("FeedbackKey", { identifier: FeedbackRef }, "bulk");

/**
 * The unit of a question's feedback: every write of a feedback that names the question, and every
 * read of its live feedback, holds the question alone. Bulk, since the loader writes many
 * questions' feedback in one call.
 */
const feedbackSubject = g.unit("FeedbackSubject", { questionId: FeedbackRef }, "bulk");

/**
 * The stored level: every relation above, the key's unit, and the laws over stored fields.
 */
export const TimebackStored = g.schema.extend(
  [Rubrics],
  "TimebackStored",
  [
    VersionContent,
    ChangeSource,
    DocumentKey,
    RevisionFloor,
    KeyClosed,
    RepairedRevision,
    Standing,
    DocumentChange,
    ChangeRevision,
    PutOutcome,
    PutAttempt,
    DocumentVersion,
    VersionDocument,
    VersionSent,
    VersionJson,
    VersionListing,
    InteractionType,
    VersionInteraction,
    VersionItemType,
    VersionItemCount,
    TestModeKind,
    ListTextField,
    ListTimeField,
    ListOp,
    ListFacet,
    VersionTestMode,
    VersionPrompt,
    MetadataFacetKind,
    MetadataFacet,
    DocumentOwner,
    DocumentMetadata,
    MetadataString,
    TestTools,
    TestTool,
    ChoiceSet,
    ChoiceShape,
    ResponseShape,
    ChoiceRename,
    ResponseRenameKind,
    ResponseRename,
    ResponseValueShift,
    GapRename,
    VersionRepair,
    ReferenceTarget,
    SourceBytes,
    RawXmlBytes,
    VersionRawXml,
    TitleBytes,
    SlotEncoding,
    SlotFill,
    SourceSlot,
    ContentJson,
    ContentRawXml,
    JsonSlot,
    JsonSlotMedia,
    BodyContent,
    BodySlot,
    MediaVerdict,
    MediaAbsentStatus,
    MediaAddress,
    MediaUrl,
    MediaAbsent,
    MediaSuperseded,
    MediaContentName,
    MediaFile,
    ModulePath,
    StructureRuleKind,
    TestStructure,
    StructurePart,
    StructureSection,
    StructureAttributeName,
    StructureAttribute,
    StructureItemRef,
    StructureNestedRef,
    StructureRule,
    StructureOutcome,
    FeedbackType,
    FeedbackText,
    Feedback,
    FeedbackQuestion,
    FeedbackWithdrawn,
    FeedbackQuestionWithdrawn,
  ],
  [
    timebackKey,
    named(
      "Sent of a version",
      g.contained(
        g.on(VersionDocument, "kind", "identifier", "number"),
        g.on(VersionSent, "kind", "identifier", "number"),
      ),
    ),
    named(
      "Sent of a version",
      g.contained(
        g.on(VersionSent, "kind", "identifier", "number"),
        g.on(VersionDocument, "kind", "identifier", "number"),
      ),
    ),
    named(
      "Facts of a list",
      g.contained(
        g.on(
          g.select(VersionDocument, (d) => g.Logic.eq(d.kind, "item")),
          "kind",
          "identifier",
          "number",
        ),
        g.on(VersionItemType, "kind", "identifier", "number"),
      ),
    ),
    named(
      "Facts of a list",
      g.contained(
        g.on(VersionItemType, "kind", "identifier", "number"),
        g.on(
          g.select(VersionDocument, (d) => g.Logic.eq(d.kind, "item")),
          "kind",
          "identifier",
          "number",
        ),
      ),
    ),
    named(
      "Facts of a list",
      g.contained(
        g.on(
          g.select(VersionDocument, (d) => g.Logic.eq(d.kind, "test")),
          "kind",
          "identifier",
          "number",
        ),
        g.on(VersionItemCount, "kind", "identifier", "number"),
      ),
    ),
    named(
      "Facts of a list",
      g.contained(
        g.on(VersionItemCount, "kind", "identifier", "number"),
        g.on(
          g.select(VersionDocument, (d) => g.Logic.eq(d.kind, "test")),
          "kind",
          "identifier",
          "number",
        ),
      ),
    ),
    named(
      "Facts of a list",
      g.contained(
        g.on(VersionTestMode, "kind", "identifier", "number"),
        g.on(
          g.select(VersionDocument, (d) => g.Logic.eq(d.kind, "test")),
          "kind",
          "identifier",
          "number",
        ),
      ),
    ),
    named(
      "Facts of a list",
      g.contained(
        g.on(VersionPrompt, "kind", "identifier", "number"),
        g.on(
          g.select(VersionDocument, (d) => g.Logic.eq(d.kind, "item")),
          "kind",
          "identifier",
          "number",
        ),
      ),
    ),
    named(
      "Facts of a list",
      g.check("Facet_of_a_test", MetadataFacet, (f) => g.Logic.eq(f.kind, "test")),
    ),
    named(
      "Facts of a list",
      g.contained(
        g.on(MetadataFacet, "kind", "identifier", "seq"),
        g.on(
          g.select(DocumentChange, (c) => g.Logic.eq(c.metadataSeq, c.seq)),
          "kind",
          "identifier",
          "seq",
        ),
      ),
    ),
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
      "Current change",
      g.contained(
        g.on(DocumentKey, "kind", "identifier"),
        g.on(DocumentChange, "kind", "identifier"),
      ),
    ),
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
      "Repaired at the store's revision",
      g.contained(
        g.on(RepairedRevision, "kind", "identifier", "seq"),
        g.on(ChangeRevision, "kind", "identifier", "seq"),
      ),
    ),
    named(
      "Repaired at the store's revision",
      g.contained(
        g.on(RepairedRevision, "kind", "identifier", "seq"),
        g.on(
          g.select(DocumentChange, (c) => g.Logic.eq(c.source, "timeback")),
          "kind",
          "identifier",
          "seq",
        ),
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
    named(
      "No PUT of a missing key",
      g.check("No_put_of_a_missing_key", PutAttempt, (p) => g.Logic.ne(p.outcome, "missing")),
    ),
    named(
      "No PUT the caller may not make",
      g.check("No_put_the_caller_may_not_make", PutAttempt, (p) =>
        g.Logic.ne(p.outcome, "forbidden"),
      ),
    ),
    named(
      "No PUT at another revision",
      g.check("No_put_at_another_revision", PutAttempt, (p) => g.Logic.ne(p.outcome, "mismatch")),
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
      g.check("Loaded_at_no_floor", DocumentChange, (c) =>
        g.Logic.or([g.Logic.eq(c.source, "store"), g.Logic.eq(c.floor, 0n)]),
      ),
    ),
    named(
      "Above the floor",
      g.check("Revision_above_its_floor", ChangeRevision, (c) =>
        g.Logic.or([g.Logic.eq(c.source, "timeback"), g.Logic.gt(c.revision, c.floor)]),
      ),
    ),
    named(
      "Revision of a change",
      g.contained(
        g.on(ChangeRevision, "kind", "identifier", "seq", "floor", "source"),
        g.on(DocumentChange, "kind", "identifier", "seq", "floor", "source"),
      ),
    ),
    named(
      "Revision of a change",
      g.contained(
        g.on(
          g.select(DocumentChange, (c) => g.Logic.eq(c.source, "store")),
          "kind",
          "identifier",
          "seq",
        ),
        g.on(ChangeRevision, "kind", "identifier", "seq"),
      ),
    ),
    named(
      "Times in milliseconds",
      g.check("Change_times_in_milliseconds", DocumentChange, (c) =>
        g.Logic.and([
          g.Logic.eq(g.Num.mod(g.Type.base(c.createdAt), 1000n), 0n),
          g.Logic.eq(g.Num.mod(g.Type.base(c.updatedAt), 1000n), 0n),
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
      "Version kind",
      g.contained(
        g.on(VersionInteraction, "kind", "identifier", "number"),
        g.on(VersionDocument, "kind", "identifier", "number"),
      ),
    ),
    named(
      "Version kind",
      g.contained(
        g.on(
          g.select(VersionDocument, (d) => g.Logic.eq(d.kind, "item")),
          "kind",
          "identifier",
          "number",
        ),
        g.on(VersionInteraction, "kind", "identifier", "number"),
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
    named("Bundle once", g.contained(g.on(VersionDocument, "package"), g.on(Package, "package"))),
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
    named("Fact of a change", g.key(g.on(TestTool, "identifier", "kind", "seq", "place"))),
    named(
      "Fact of a change",
      g.contained(
        g.on(TestTool, "identifier", "kind", "seq", g.pred("place")),
        g.on(TestTool, "identifier", "kind", "seq", "place"),
      ),
    ),
    named(
      "Fact of a change",
      g.check("Tool_place_within", TestTool, (m) => g.Logic.lt(m.place, m.tools)),
    ),
    named(
      "Fact of a change",
      g.contained(
        g.on(TestTool, "identifier", "kind", "seq", "tools"),
        g.on(TestTools, "identifier", "kind", "seq", "tools"),
      ),
    ),
    named(
      "Fact of a change",
      g.contained(
        g.on(TestTools, "identifier", "kind", "seq", g.pred("tools")),
        g.on(TestTool, "identifier", "kind", "seq", "place"),
      ),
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
    named("Fact of a change", g.key(g.on(MetadataString, "identifier", "kind", "seq", "place"))),
    named(
      "Fact of a change",
      g.contained(
        g.on(MetadataString, "identifier", "kind", "seq", g.pred("place")),
        g.on(MetadataString, "identifier", "kind", "seq", "place"),
      ),
    ),
    named(
      "Fact of a change",
      g.check("String_place_within", MetadataString, (m) => g.Logic.lt(m.place, m.strings)),
    ),
    named(
      "Fact of a change",
      g.contained(
        g.on(MetadataString, "identifier", "kind", "seq", "strings"),
        g.on(DocumentMetadata, "identifier", "kind", "seq", "strings"),
      ),
    ),
    named(
      "Fact of a change",
      g.contained(
        g.on(DocumentMetadata, "identifier", "kind", "seq", g.pred("strings")),
        g.on(MetadataString, "identifier", "kind", "seq", "place"),
      ),
    ),
    named("Choice rename", g.key(g.on(ChoiceRename, "identifier", "kind", "number", "place"))),
    named(
      "Choice rename",
      g.contained(
        g.on(ChoiceRename, "identifier", "kind", "number", g.pred("place")),
        g.on(ChoiceRename, "identifier", "kind", "number", "place"),
      ),
    ),
    named(
      "Choice rename",
      g.check("Rename_place_within", ChoiceRename, (m) => g.Logic.lt(m.place, m.renames)),
    ),
    named(
      "Choice rename",
      g.contained(
        g.on(ChoiceRename, "identifier", "kind", "number", "renames"),
        g.on(VersionDocument, "identifier", "kind", "number", "renames"),
      ),
    ),
    named(
      "Choice rename",
      g.contained(
        g.on(VersionDocument, "identifier", "kind", "number", g.pred("renames")),
        g.on(ChoiceRename, "identifier", "kind", "number", "place"),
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
    named("Response rename", g.key(g.on(ResponseRename, "identifier", "kind", "number", "place"))),
    named(
      "Response rename",
      g.contained(
        g.on(ResponseRename, "identifier", "kind", "number", g.pred("place")),
        g.on(ResponseRename, "identifier", "kind", "number", "place"),
      ),
    ),
    named(
      "Response rename",
      g.check("Response_rename_place_within", ResponseRename, (m) =>
        g.Logic.lt(m.place, m.renamedResponses),
      ),
    ),
    named(
      "Response rename",
      g.contained(
        g.on(ResponseRename, "identifier", "kind", "number", "renamedResponses"),
        g.on(VersionDocument, "identifier", "kind", "number", "renamedResponses"),
      ),
    ),
    named(
      "Response rename",
      g.contained(
        g.on(VersionDocument, "identifier", "kind", "number", g.pred("renamedResponses")),
        g.on(ResponseRename, "identifier", "kind", "number", "place"),
      ),
    ),
    named(
      "Response rename",
      g.contained(
        g.on(ResponseRename, "kind", "identifier", "number"),
        g.on(
          g.select(VersionDocument, (d) => g.Logic.eq(d.kind, "item")),
          "kind",
          "identifier",
          "number",
        ),
      ),
    ),
    named(
      "Response rename",
      g.key(g.on(ResponseRename, "kind", "identifier", "number", "old", "copy")),
    ),
    named(
      "Response rename",
      g.check("Response_rename_renames", ResponseRename, (c) => g.Logic.ne(c.old, c.fresh)),
    ),
    named(
      "Response rename",
      g.check("Response_rename_one_target", ResponseRename, (c) =>
        g.Logic.or([g.Logic.ne(c.renameKind, "renamed"), g.Logic.eq(c.copy, 0n)]),
      ),
    ),
    named(
      "Response rename",
      g.contained(
        g.on(
          g.select(ResponseRename, (c) => g.Logic.gt(c.copy, 0n)),
          "kind",
          "identifier",
          "number",
          "old",
          "renameKind",
        ),
        g.on(
          g.select(ResponseRename, (c) => g.Logic.eq(c.copy, 0n)),
          "kind",
          "identifier",
          "number",
          "old",
          "renameKind",
        ),
      ),
    ),
    named(
      "Gap rename",
      g.contained(
        g.on(GapRename, "kind", "identifier", "number"),
        g.on(
          g.select(VersionDocument, (d) => g.Logic.eq(d.kind, "item")),
          "kind",
          "identifier",
          "number",
        ),
      ),
    ),
    named(
      "Gap rename",
      g.contained(
        g.on(GapRename, "kind", "identifier", "number", "response", "gap", g.pred("place")),
        g.on(GapRename, "kind", "identifier", "number", "response", "gap", "place"),
      ),
    ),
    named(
      "Gap rename",
      g.check("Gap_rename_first_keeps", GapRename, (r) =>
        g.Logic.or([g.Logic.gt(r.place, 0n), g.Logic.eq(r.copy, r.gap)]),
      ),
    ),
    named(
      "Response shift",
      g.contained(
        g.on(ResponseValueShift, "kind", "identifier", "number"),
        g.on(
          g.select(VersionDocument, (d) => g.Logic.eq(d.kind, "item")),
          "kind",
          "identifier",
          "number",
        ),
      ),
    ),
    named(
      "Response shift",
      g.check("Response_shift_moves", ResponseValueShift, (c) =>
        g.Logic.ne(c.offset, g.Numeric.zero),
      ),
    ),
    named(
      "Repair of a version",
      g.key(g.on(VersionRepair, "identifier", "kind", "number", "place")),
    ),
    named(
      "Repair of a version",
      g.contained(
        g.on(VersionRepair, "identifier", "kind", "number", g.pred("place")),
        g.on(VersionRepair, "identifier", "kind", "number", "place"),
      ),
    ),
    named(
      "Repair of a version",
      g.check("Repair_place_within", VersionRepair, (m) => g.Logic.lt(m.place, m.repairs)),
    ),
    named(
      "Repair of a version",
      g.contained(
        g.on(VersionRepair, "identifier", "kind", "number", "repairs"),
        g.on(VersionDocument, "identifier", "kind", "number", "repairs"),
      ),
    ),
    named(
      "Repair of a version",
      g.contained(
        g.on(VersionDocument, "identifier", "kind", "number", g.pred("repairs")),
        g.on(VersionRepair, "identifier", "kind", "number", "place"),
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
      g.contained(g.on(ReferenceTarget, "package"), g.on(Package, "package")),
    ),
    timebackSource,
    timebackTitle,
    timebackRawXml,
    named(
      "Raw XML kept",
      g.contained(g.on(VersionRawXml, "rawXmlDigest"), g.on(RawXmlBytes, "rawXmlDigest")),
    ),
    named(
      "Raw XML kept",
      g.contained(
        g.on(VersionRawXml, "kind", "identifier", "number"),
        g.on(VersionDocument, "kind", "identifier", "number"),
      ),
    ),
    named(
      "Title kept",
      g.contained(g.on(VersionDocument, "titleDigest"), g.on(TitleBytes, "titleDigest")),
    ),
    named(
      "Title kept",
      g.contained(g.on(VersionDocument, "rootTitleDigest"), g.on(TitleBytes, "titleDigest")),
    ),
    timebackContent,
    timebackBody,
    timebackMedia,
    named(
      "Media address",
      g.mirrors(
        g.on(MediaUrl, "urlDigest"),
        g.on(
          g.select(MediaAddress, (a) => g.Logic.eq(a.verdict, "file")),
          "urlDigest",
        ),
      ),
    ),
    named(
      "Media content name",
      g.contained(g.on(MediaContentName, "urlDigest"), g.on(MediaAddress, "urlDigest")),
    ),
    named("Media content name", g.key(g.on(MediaContentName, "contentName", "urlDigest"))),
    named(
      "Module path",
      g.contained(g.on(ModulePath, "configDigest"), g.on(MediaFile, "mediaDigest")),
    ),
    named(
      "Media absent",
      g.mirrors(
        g.on(MediaAbsent, "urlDigest"),
        g.on(
          g.select(MediaAddress, (a) => g.Logic.eq(a.verdict, "absent")),
          "urlDigest",
        ),
      ),
    ),
    named(
      "Media superseded",
      g.contained(g.on(MediaSuperseded, "urlDigest"), g.on(MediaAbsent, "urlDigest")),
    ),
    named(
      "Media superseded",
      g.contained(g.on(MediaSuperseded, "mediaDigest"), g.on(MediaFile, "mediaDigest")),
    ),
    named("Source kept", g.contained(g.on(VersionDocument, "source"), g.on(SourceBytes, "source"))),
    named("Media slot", g.key(g.on(SourceSlot, "source", "place", "to"))),
    named(
      "Media slot",
      g.contained(
        g.on(SourceSlot, "source", g.pred("place"), "after"),
        g.on(SourceSlot, "source", "place", "to"),
      ),
    ),
    named(
      "Media slot",
      g.check("Source_slot_within", SourceSlot, (s) =>
        g.Logic.and([
          g.Logic.le(s.after, s.from),
          g.Logic.lt(s.from, s.to),
          g.Logic.le(s.to, s.octets),
          g.Logic.lt(s.place, s.slots),
          g.Logic.or([g.Logic.gt(s.place, 0n), g.Logic.eq(s.after, 0n)]),
          g.Logic.eq(s.encoding, "xmlAttribute"),
        ]),
      ),
    ),
    named(
      "Media slot",
      g.contained(
        g.on(SourceSlot, "source", "octets", "slots"),
        g.on(SourceBytes, "source", "octets", "slots"),
      ),
    ),
    named(
      "Media slot",
      g.contained(
        g.on(SourceBytes, "source", g.pred("slots")),
        g.on(SourceSlot, "source", "place"),
      ),
    ),
    named(
      "Content JSON",
      g.contained(g.on(VersionJson, "contentDigest"), g.on(ContentJson, "contentDigest")),
    ),
    named(
      "Content JSON",
      g.contained(
        g.on(VersionJson, "kind", "identifier", "number"),
        g.on(VersionDocument, "kind", "identifier", "number"),
      ),
    ),
    named(
      "Content JSON",
      g.check("Content_json_one_source_slot", ContentJson, (c) => g.Logic.le(c.xmlSlots, 1n)),
    ),
    named(
      "Content JSON",
      g.contained(
        g.on(
          g.select(ContentJson, (c) => g.Logic.eq(c.xmlSlots, 1n)),
          "contentDigest",
        ),
        g.on(ContentRawXml, "contentDigest"),
      ),
    ),
    named(
      "Content JSON",
      g.contained(
        g.on(ContentRawXml, "contentDigest"),
        g.on(
          g.select(ContentJson, (c) => g.Logic.eq(c.xmlSlots, 1n)),
          "contentDigest",
        ),
      ),
    ),
    named("Text slot", g.key(g.on(JsonSlot, "contentDigest", "place", "to"))),
    named(
      "Text slot",
      g.contained(
        g.on(JsonSlot, "contentDigest", g.pred("place"), "after"),
        g.on(JsonSlot, "contentDigest", "place", "to"),
      ),
    ),
    named(
      "Text slot",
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
      "Text slot",
      g.contained(
        g.on(JsonSlot, "contentDigest", "octets", "slots"),
        g.on(ContentJson, "contentDigest", "octets", "slots"),
      ),
    ),
    named(
      "Text slot",
      g.contained(
        g.on(ContentJson, "contentDigest", g.pred("slots")),
        g.on(JsonSlot, "contentDigest", "place"),
      ),
    ),
    named(
      "Text slot",
      g.contained(
        g.on(JsonSlotMedia, "contentDigest", "place", "fill"),
        g.on(JsonSlot, "contentDigest", "place", "fill"),
      ),
    ),
    named(
      "Text slot",
      g.contained(
        g.on(
          g.select(JsonSlot, (slot) => g.Logic.eq(slot.fill, "media")),
          "contentDigest",
          "place",
        ),
        g.on(JsonSlotMedia, "contentDigest", "place"),
      ),
    ),
    named(
      "Content JSON",
      g.contained(
        g.on(ContentRawXml, "contentDigest", "place"),
        g.on(
          g.select(JsonSlot, (slot) => g.Logic.eq(slot.fill, "xml")),
          "contentDigest",
          "place",
        ),
      ),
    ),
    named(
      "Content JSON",
      g.contained(
        g.on(
          g.select(JsonSlot, (slot) => g.Logic.eq(slot.fill, "xml")),
          "contentDigest",
          "place",
        ),
        g.on(ContentRawXml, "contentDigest", "place"),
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
              g.Logic.eq(g.Type.base(s.to), g.Num.add(g.Type.base(s.from), sourceXmlSlotOctets)),
            ]),
          ]),
          g.Logic.or([g.Logic.eq(s.fill, "xml"), g.Logic.eq(s.encoding, "jsonString")]),
        ]),
      ),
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
          g.Logic.eq(s.encoding, "jsonString"),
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
      g.contained(g.on(VersionJson, "bodyDigest"), g.on(BodyContent, "bodyDigest")),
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
        g.on(
          g.select(StructureAttribute, (a) => g.Logic.eq(a.scopeKind, "part")),
          "package",
          "path",
          "start",
          "scopeKind",
        ),
        g.on(StructurePart, "package", "path", "start", "scopeKind"),
      ),
    ),
    named(
      "Test structure",
      g.contained(
        g.on(
          g.select(StructureAttribute, (a) => g.Logic.eq(a.scopeKind, "section")),
          "package",
          "path",
          "start",
          "scopeKind",
        ),
        g.on(StructureSection, "package", "path", "start", "scopeKind"),
      ),
    ),
    named(
      "Test structure",
      g.contained(
        g.on(
          g.select(StructureAttribute, (a) => g.Logic.eq(a.scopeKind, "member")),
          "package",
          "path",
          "start",
          "scopeKind",
        ),
        g.on(StructureItemRef, "package", "path", "start", "scopeKind"),
      ),
    ),
    named(
      "Test structure",
      g.check("Structure_attribute_of_its_element", StructureAttribute, (a) =>
        g.Logic.or([
          g.Logic.and([
            g.Logic.eq(a.scopeKind, "part"),
            g.Logic.ne(a.name, "title"),
            g.Logic.ne(a.name, "href"),
          ]),
          g.Logic.and([g.Logic.eq(a.scopeKind, "member"), g.Logic.eq(a.name, "href")]),
          g.Logic.and([
            g.Logic.eq(a.scopeKind, "section"),
            g.Logic.or([g.Logic.eq(a.name, "identifier"), g.Logic.eq(a.name, "title")]),
          ]),
        ]),
      ),
    ),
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
        g.on(StructureItemRef, "package", "path", "part", "section"),
        g.on(StructureSection, "package", "path", "part", "ordinal"),
      ),
    ),
    named(
      "Test structure",
      g.key(g.on(StructureItemRef, "package", "path", "part", "section", "place")),
    ),
    named(
      "Test structure",
      g.contained(
        g.on(StructureItemRef, "package", "path", "part", "section", g.pred("place")),
        g.on(StructureItemRef, "package", "path", "part", "section", "place"),
      ),
    ),
    named(
      "Test structure",
      g.contained(
        g.on(StructureNestedRef, "package", "path", "start"),
        g.on(StructureItemRef, "package", "path", "start"),
      ),
    ),
    named(
      "Test structure",
      g.contained(
        g.on(
          g.select(StructureRule, (rule) => g.Logic.eq(rule.ownerKind, "part")),
          "package",
          "path",
          "owner",
        ),
        g.on(StructurePart, "package", "path", "start"),
      ),
    ),
    named(
      "Test structure",
      g.contained(
        g.on(
          g.select(StructureRule, (rule) => g.Logic.eq(rule.ownerKind, "section")),
          "package",
          "path",
          "owner",
        ),
        g.on(StructureSection, "package", "path", "start"),
      ),
    ),
    named(
      "Test structure",
      g.contained(
        g.on(
          g.select(StructureRule, (rule) => g.Logic.eq(rule.ownerKind, "member")),
          "package",
          "path",
          "owner",
        ),
        g.on(StructureItemRef, "package", "path", "start"),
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
    feedbackKey,
    feedbackSubject,
    named(
      "Created after the load",
      g.check("Feedback_created_after_the_load", Feedback, (f) =>
        g.Logic.or([g.Logic.eq(f.ordinalFloor, 0n), g.Logic.gt(f.ordinal, f.ordinalFloor)]),
      ),
    ),
    named("Created after the load", g.key(g.on(RevisionFloor, "feedbackOrdinal"))),
    named(
      "Created after the load",
      g.contained(
        g.on(
          g.select(Feedback, (f) => g.Logic.gt(f.ordinalFloor, 0n)),
          "ordinalFloor",
        ),
        g.on(RevisionFloor, "feedbackOrdinal"),
      ),
    ),
    named("Feedback text", g.contained(g.on(Feedback, "textDigest"), g.on(FeedbackText, "digest"))),
    named("Feedback of a question", g.key(g.on(FeedbackQuestion, "identifier", "ordinal"))),
    named(
      "Feedback of a question",
      g.contained(
        g.on(FeedbackQuestion, "identifier", "ordinal", "type"),
        g.on(
          g.select(Feedback, (f) => f.hasQuestion),
          "identifier",
          "ordinal",
          "type",
        ),
      ),
    ),
    named(
      "Feedback of a question",
      g.contained(
        g.on(
          g.select(Feedback, (f) => f.hasQuestion),
          "identifier",
          "ordinal",
        ),
        g.on(FeedbackQuestion, "identifier", "ordinal"),
      ),
    ),
    named(
      "Feedback withdrawn",
      g.contained(
        g.on(FeedbackWithdrawn, "identifier", "ordinal"),
        g.on(Feedback, "identifier", "ordinal"),
      ),
    ),
    named(
      "Feedback withdrawn",
      g.contained(
        g.on(FeedbackQuestionWithdrawn, "questionId", "identifier", "ordinal"),
        g.on(FeedbackQuestion, "questionId", "identifier", "ordinal"),
      ),
    ),
    named(
      "Feedback withdrawn",
      g.contained(
        g.on(FeedbackQuestionWithdrawn, "identifier", "ordinal"),
        g.on(FeedbackWithdrawn, "identifier", "ordinal"),
      ),
    ),
  ],
);

/**
 * Each external reference of a Timeback package's document, a package some version names: the
 * references {@link ReferenceTarget} must name, every one ("Reference target"). A law's side, read
 * at COMMIT.
 */
export const BundledExternalReference = g.derived(
  "BundledExternalReference",
  g.query(TimebackStored).rule((r) => {
    const { name, package: pkg, path, start } = g.v(DocumentReference, "external");

    return r
      .match(DocumentReference, { name, package: pkg, path, scope: "external", start })
      .match(VersionDocument, { package: pkg, path })
      .find({ name, package: pkg, path, start });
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
 * Each key's latest change, the one no change follows, with every fact it states, its version
 * among them, and its revision ({@link ChangeRevision}): derived and stored. A key whose latest
 * change has no revision, a loaded history row before the load states the key's current row, has
 * none, so no read serves it; every change of this store has a revision ("Revision of a change"),
 * and every current row TimeBack holds does. Stored, so a read of a key's state is one probe of
 * this relation's key, whatever the length of the key's history, and never a range over its
 * changes.
 */
export const CurrentChange = g.derived(
  "CurrentChange",
  g.query(TimebackStored).rule((r) => {
    const c = g.v(DocumentChange, "currentChange");
    const { revision } = g.v(ChangeRevision, "currentRevision");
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
      seq: c.seq,
      standing: c.standing,
      toolsSeq: c.toolsSeq,
      updatedAt: c.updatedAt,
      version: c.version,
    };

    return r
      .match(DocumentChange, fields)
      .match(ChangeRevision, { identifier: c.identifier, kind: c.kind, revision, seq: c.seq })
      .where(
        r.not(DocumentChange, {
          identifier: c.identifier,
          kind: c.kind,
          prior: g.Type.base(c.seq),
        }),
      )
      .find({ ...fields, revision });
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
 * version or a version's text. A key holds one row at most ("Entry live once"), by construction: a
 * key's changes are one gapless chain ("Changes gapless", each `prior` its `seq` less one), and
 * this is its head, the one change no change follows; the law declares it, a unique index on
 * `(identifier, kind)`, so grizzle's same-row fold reads a key's listing by it.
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
        hasMetadata: c.hasMetadata,
        hasOwner: c.hasOwner,
        identifier: c.identifier,
        kind: c.kind,
        metadataSeq: c.metadataSeq,
        ownerSeq: c.ownerSeq,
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
        hasMetadata: c.hasMetadata,
        hasOwner: c.hasOwner,
        identifier: c.identifier,
        identifierFolded,
        kind: c.kind,
        metadataSeq: c.metadataSeq,
        ordinal,
        ownerSeq: c.ownerSeq,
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
        priorSource: before.source,
        priorStanding: before.standing,
        priorToolsSeq: before.toolsSeq,
        priorUpdatedAt: before.updatedAt,
        priorVersion: before.version,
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
 * Each identifier's live feedback row, the one not withdrawn: at most one ("Feedback live once"),
 * stored in the identifier's unit, where the routes find the row they address.
 */
export const LiveFeedback = g.derived(
  "LiveFeedback",
  g.query(TimebackStored).rule((r) => {
    const { identifier, ordinal, type } = g.v(Feedback, "liveFeedback");

    return r
      .match(Feedback, { identifier, ordinal, type })
      .where(r.not(FeedbackWithdrawn, { identifier, ordinal }))
      .find({ identifier, ordinal, type });
  }),
);

/**
 * A question's live QUESTION feedback: each feedback row of type QUESTION that names the question
 * and is not withdrawn, all of it read inside the question's unit, so it is stored there, and a
 * withdrawal reads whether any remains under the borrow that orders it against every other write
 * of the question's feedback.
 */
export const LiveQuestionFeedback = g.derived(
  "LiveQuestionFeedback",
  g.query(TimebackStored).rule((r) => {
    const { identifier, ordinal, questionId } = g.v(FeedbackQuestion, "liveQuestionFeedback");

    return r
      .match(FeedbackQuestion, { identifier, ordinal, questionId, type: "QUESTION" })
      .where(r.not(FeedbackQuestionWithdrawn, { identifier, ordinal, questionId }))
      .find({ identifier, ordinal, questionId });
  }),
);

/**
 * Each withdrawn feedback row that names a question, by its question: what "Feedback withdrawn"
 * holds equal to {@link FeedbackQuestionWithdrawn}.
 */
export const WithdrawnQuestionFeedback = g.derived(
  "WithdrawnQuestionFeedback",
  g.query(TimebackStored).rule((r) => {
    const { identifier, ordinal, questionId } = g.v(FeedbackQuestion, "withdrawnQuestionFeedback");

    return r
      .match(FeedbackQuestion, { identifier, ordinal, questionId })
      .match(FeedbackWithdrawn, { identifier, ordinal })
      .find({ identifier, ordinal, questionId });
  }),
);

/**
 * The document level: the stored level, {@link CurrentChange}, and the laws over queries: every
 * key has a latest change, every external reference of a bundled document names its target, and
 * every media file a version's texts name is one of its document's media references.
 */
/**
 * Each repaired change with the floor its revision is one past ("Repaired at the store's
 * revision"): its revision less one, which the floor must be. A law's side, read at COMMIT.
 */
export const RepairedAtFloor = g.derived(
  "RepairedAtFloor",
  g.query(TimebackStored).rule((r) => {
    const { identifier, kind, seq } = g.v(RepairedRevision, "repairedChange");
    const { revision } = g.v(ChangeRevision, "repairedRevision");

    return r
      .match(RepairedRevision, { identifier, kind, seq })
      .match(ChangeRevision, { identifier, kind, revision, seq })
      .find({
        floor: g.Logic.when(
          g.Num.within(g.Num.sub(g.Type.base(revision), 1n), 0n, 9_223_372_036_854_775_807n),
          (y) => g.Type.cast(y, g.natural),
          revision,
        ),
        identifier,
        kind,
        revision,
        seq,
        source: ChangeSource.handle("store"),
      });
  }),
);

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
    RepairedAtFloor,
    RenamedResponse,
    StructuredTestPart,
    StructuredTestSection,
    LiveFeedback,
    LiveQuestionFeedback,
    WithdrawnQuestionFeedback,
  ],
  [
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
    named("Current change", g.key(g.on(CurrentChange, "identifier", "kind"))),
    named("Entry live once", g.key(g.on(LiveEntry, "identifier", "kind"))),
    named(
      "Current content JSON",
      g.contained(
        g.on(CurrentChange, "kind", "identifier", "version"),
        g.on(VersionJson, "kind", "identifier", "number"),
      ),
    ),
    named(
      "Repaired at the store's revision",
      g.check("Repaired_after_the_floor", RepairedAtFloor, (c) => g.Logic.gt(c.revision, 0n)),
    ),
    named(
      "Repaired at the store's revision",
      g.contained(g.on(RepairedAtFloor, "source", "floor"), g.on(RevisionFloor, "source", "floor")),
    ),

    named(
      "Reference target",
      g.contained(
        g.on(BundledExternalReference, "package", "path", "start", "name"),
        g.on(ReferenceTarget, "package", "path", "start", "name"),
      ),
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
    named(
      "Feedback withdrawn",
      g.contained(
        g.on(WithdrawnQuestionFeedback, "questionId", "identifier", "ordinal"),
        g.on(FeedbackQuestionWithdrawn, "questionId", "identifier", "ordinal"),
      ),
    ),
    named("Feedback live once", g.key(g.on(LiveFeedback, "identifier"))),
    named(
      "Times in milliseconds",
      g.check("Feedback_times_in_milliseconds", Feedback, (f) =>
        g.Logic.and([
          g.Logic.eq(g.Num.mod(g.Type.base(f.createdAt), 1000n), 0n),
          g.Logic.eq(g.Num.mod(g.Type.base(f.updatedAt), 1000n), 0n),
        ]),
      ),
    ),
  ],
);

/**
 * Each live key's equality facets beside the fields its lists sort by (lane TIMEBACK-PERF, L1b): an
 * item's type, a test's subject and grade (its current metadata's), and each navigation and
 * submission mode its current version's parts hold in their JSON copy (none for a test written as
 * XML alone), one row a facet and value. It reads the stored {@link LiveEntry}, a level below it,
 * and the one fact relation a facet's value is: so it is stored, and a write keeps it from the
 * live rows its own key's change moved, one probe of a fact relation a moved row and rule of its
 * kind (each rule is of the one kind "Facts of a list" lets its fact relation hold), and re-derives
 * no key's live change of its own. A list of one facet value is one range of an index
 * over its sort: TimeBack's `type=`, `subject=`, `grade=`, `navigationMode=` and `submissionMode=`
 * alone, and a filter of one such equality. A value is read by its digest, which every index of a
 * facet holds beside the sort it pages by, since a value as long as a title's would not fit one
 * index row beside a title's key.
 */
export const LiveFacet = g.derived(
  "LiveFacet",
  g
    .query(Timeback)
    .rule((r) => {
      const e = g.v(LiveEntry, "typeEntry");
      const { itemType: value } = g.v(VersionItemType, "typeFact");

      return r
        .match(LiveEntry, {
          at: e.at,
          createdAt: e.createdAt,
          identifier: e.identifier,
          kind: e.kind,
          ordinal: e.ordinal,
          titleFolded: e.titleFolded,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
          version: e.version,
        })
        .where(g.Logic.eq(e.kind, "item"))
        .match(VersionItemType, {
          identifier: e.identifier,
          itemType: value,
          kind: e.kind,
          number: e.version,
        })
        .find({
          at: e.at,
          createdAt: e.createdAt,
          facet: ListFacet.handle("type"),
          identifier: e.identifier,
          kind: e.kind,
          ordinal: e.ordinal,
          titleFolded: e.titleFolded,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
          value,
          valueDigest: g.Crypto.sha256(value),
        });
    })
    .rule((r) => {
      const e = g.v(LiveEntry, "subjectEntry");
      const { value } = g.v(MetadataFacet, "subjectFact");

      return r
        .match(LiveEntry, {
          at: e.at,
          createdAt: e.createdAt,
          identifier: e.identifier,
          kind: e.kind,
          metadataSeq: e.metadataSeq,
          ordinal: e.ordinal,
          titleFolded: e.titleFolded,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
          version: e.version,
        })
        .where(g.Logic.eq(e.kind, "test"))
        .match(MetadataFacet, {
          facet: "subject",
          identifier: e.identifier,
          kind: e.kind,
          seq: e.metadataSeq,
          value,
        })
        .find({
          at: e.at,
          createdAt: e.createdAt,
          facet: ListFacet.handle("subject"),
          identifier: e.identifier,
          kind: e.kind,
          ordinal: e.ordinal,
          titleFolded: e.titleFolded,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
          value,
          valueDigest: g.Crypto.sha256(value),
        });
    })
    .rule((r) => {
      const e = g.v(LiveEntry, "gradeEntry");
      const { value } = g.v(MetadataFacet, "gradeFact");

      return r
        .match(LiveEntry, {
          at: e.at,
          createdAt: e.createdAt,
          identifier: e.identifier,
          kind: e.kind,
          metadataSeq: e.metadataSeq,
          ordinal: e.ordinal,
          titleFolded: e.titleFolded,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
          version: e.version,
        })
        .where(g.Logic.eq(e.kind, "test"))
        .match(MetadataFacet, {
          facet: "grade",
          identifier: e.identifier,
          kind: e.kind,
          seq: e.metadataSeq,
          value,
        })
        .find({
          at: e.at,
          createdAt: e.createdAt,
          facet: ListFacet.handle("grade"),
          identifier: e.identifier,
          kind: e.kind,
          ordinal: e.ordinal,
          titleFolded: e.titleFolded,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
          value,
          valueDigest: g.Crypto.sha256(value),
        });
    })
    .rule((r) => {
      const e = g.v(LiveEntry, "navigationEntry");
      const { value } = g.v(VersionTestMode, "navigationFact");

      return r
        .match(LiveEntry, {
          at: e.at,
          createdAt: e.createdAt,
          identifier: e.identifier,
          kind: e.kind,
          ordinal: e.ordinal,
          titleFolded: e.titleFolded,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
          version: e.version,
        })
        .where(g.Logic.eq(e.kind, "test"))
        .match(VersionTestMode, {
          identifier: e.identifier,
          kind: e.kind,
          mode: "navigation",
          number: e.version,
          value,
        })
        .find({
          at: e.at,
          createdAt: e.createdAt,
          facet: ListFacet.handle("navigation"),
          identifier: e.identifier,
          kind: e.kind,
          ordinal: e.ordinal,
          titleFolded: e.titleFolded,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
          value,
          valueDigest: g.Crypto.sha256(value),
        });
    })
    .rule((r) => {
      const e = g.v(LiveEntry, "submissionEntry");
      const { value } = g.v(VersionTestMode, "submissionFact");

      return r
        .match(LiveEntry, {
          at: e.at,
          createdAt: e.createdAt,
          identifier: e.identifier,
          kind: e.kind,
          ordinal: e.ordinal,
          titleFolded: e.titleFolded,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
          version: e.version,
        })
        .where(g.Logic.eq(e.kind, "test"))
        .match(VersionTestMode, {
          identifier: e.identifier,
          kind: e.kind,
          mode: "submission",
          number: e.version,
          value,
        })
        .find({
          at: e.at,
          createdAt: e.createdAt,
          facet: ListFacet.handle("submission"),
          identifier: e.identifier,
          kind: e.kind,
          ordinal: e.ordinal,
          titleFolded: e.titleFolded,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
          value,
          valueDigest: g.Crypto.sha256(value),
        });
    }),
);

/**
 * Each live key's current owner beside the fields its lists sort by (lane FILTER-KEYED): a key
 * whose change states an owner, and the owner its `DocumentOwner` fact at the change's `ownerSeq`
 * holds. It reads the stored {@link LiveEntry}, a level below it, and the one fact relation an
 * owner is, so it is stored, and a write keeps it from the live row its own key's change moved, one
 * probe of `DocumentOwner`. A key holds one row at most ("Owner live once"): its one live change
 * states one owner, at its `ownerSeq`. A filter that requires `owner=` (`filterOwner*` of
 * `#timeback/filters.ts`) reads one range of an index over its sort: the owner's live keys alone,
 * in the page's order, never the kind. The owner is read by its digest, which every index holds
 * beside the sort it pages by, as {@link LiveFacet}'s value is: an owner's 256 bytes
 * ({@link OwnerSub}) do not fit one index row beside a title's order key and an identifier.
 */
export const LiveOwner = g.derived(
  "LiveOwner",
  g.query(Timeback).rule((r) => {
    const e = g.v(LiveEntry, "ownedEntry");
    const { owner } = g.v(DocumentOwner, "ownedFact");

    return r
      .match(LiveEntry, {
        at: e.at,
        createdAt: e.createdAt,
        hasOwner: true,
        identifier: e.identifier,
        kind: e.kind,
        ordinal: e.ordinal,
        ownerSeq: e.ownerSeq,
        titleOrder: e.titleOrder,
        updatedAt: e.updatedAt,
      })
      .match(DocumentOwner, { identifier: e.identifier, kind: e.kind, owner, seq: e.ownerSeq })
      .find({
        at: e.at,
        createdAt: e.createdAt,
        identifier: e.identifier,
        kind: e.kind,
        ordinal: e.ordinal,
        owner,
        ownerDigest: g.Crypto.sha256(owner),
        titleOrder: e.titleOrder,
        updatedAt: e.updatedAt,
      });
  }),
);

/**
 * Timeback's lists' level above {@link Timeback}: {@link LiveFacet} and {@link LiveOwner}, stored
 * derived relations over the stored {@link LiveEntry}, which grizzle admits only a level above the
 * relation it reads, and the law that a live key has one current owner. Every login of the
 * installation is over it, so each write keeps them.
 */
/**
 * Each live entry ({@link LiveEntry}) of a closed key ({@link KeyClosed}) that has no current
 * change ({@link CurrentChange}): what "Closed key current" holds empty, every row of it contained
 * in a current change that by its definition it has none of. A key's changes are one gapless chain
 * ("Changes gapless": `(kind, identifier, seq)` a key and each seq's predecessor stated), so it has
 * one change no change follows; `LiveEntry`'s row and `CurrentChange`'s are each that change, so
 * where both stand they are one, and the law's emptiness makes every live entry of a closed key its
 * current change, live: what a list's pages, its counts and a read by key serve alike (lane
 * LIVE-COUNT). Every relation it reads is the key's unit's, read at the key, its negation
 * correlated there, so it is unit-local: the law is judged in the unit of each key a write touched,
 * under that write's borrow of the key, so a history call and the key's close take turns and no
 * close commits beside an unrevised live entry of its key. A key not closed holds no row of it, so
 * a history loaded one call a change stays legal until its key closes. Its rule reads the closed
 * keys first: the law's full violation query, which the migration that adds it runs, walks
 * `KeyClosed` (empty at that migration) and probes `LiveEntry` and `CurrentChange` a closed key,
 * where read from `LiveEntry` first it walked every live entry, 6.35M on PS-1280, inside the
 * migration's refusal window.
 */
export const ClosedWithoutCurrent = g.derived(
  "ClosedWithoutCurrent",
  g.query(Timeback).rule((r) => {
    const { identifier, kind } = g.v(KeyClosed, "closedKey");

    return r
      .match(KeyClosed, { identifier, kind })
      .match(LiveEntry, { identifier, kind })
      .where(r.not(CurrentChange, { identifier, kind }))
      .find({ identifier, kind });
  }),
);

export const TimebackLists = g.schema.extend(
  [Timeback],
  "TimebackLists",
  [LiveFacet, LiveOwner, ClosedWithoutCurrent],
  [
    named("Owner live once", g.key(g.on(LiveOwner, "identifier", "kind"))),
    named(
      "Closed key current",
      g.contained(
        g.on(ClosedWithoutCurrent, "identifier", "kind"),
        g.on(CurrentChange, "identifier", "kind"),
      ),
    ),
  ],
);
