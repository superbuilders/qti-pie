/**
 * The laws of Timeback's stored level (`TimebackStored`, `#qti-history/schema.schema.ts`) over
 * stored fields: the catalog of law names with where each comes from, and each law's constraints.
 *
 * @module
 */

import * as g from "@bjornpagen/grizzle/schema";
import { Document, Package } from "@qti-pie/qti/qti/package.schema.ts";
import { DocumentReference } from "@qti-pie/qti/qti/references.schema.ts";
import { DocumentRoot, RefKindRoot, ScopeKind } from "@qti-pie/qti/qti/rosters.schema.ts";
import { Scope, Section, TestPart } from "@qti-pie/qti/qti/tests.schema.ts";
import { sourceXmlPlaceholder } from "#qti-history/bounds.schema.ts";
import {
  BodyContent,
  BodySlot,
  ChangeRevision,
  ChangeSource,
  ChoiceRename,
  ChoiceSet,
  ChoiceShape,
  ContentJson,
  ContentRawXml,
  DocumentChange,
  DocumentKey,
  DocumentMetadata,
  DocumentOwner,
  DocumentVersion,
  Feedback,
  FeedbackQuestion,
  FeedbackQuestionWithdrawn,
  FeedbackText,
  FeedbackWithdrawn,
  GapRename,
  JsonSlot,
  JsonSlotMedia,
  MediaAbsent,
  MediaAddress,
  MediaContentName,
  MediaFile,
  MediaUrl,
  MediaVerdict,
  MetadataFacet,
  MetadataString,
  ModulePath,
  PutAttempt,
  PutOutcome,
  RawXmlBytes,
  ReferenceTarget,
  RepairedRevision,
  ResponseRename,
  ResponseRenameKind,
  ResponseShape,
  ResponseValueShift,
  RevisionFloor,
  SlotEncoding,
  SlotFill,
  SourceBytes,
  SourceSlot,
  Standing,
  StructureAttribute,
  StructureAttributeName,
  StructureItemRef,
  StructureNestedRef,
  StructureOutcome,
  StructurePart,
  StructureRule,
  StructureSection,
  TestStructure,
  TestTool,
  TestTools,
  TitleBytes,
  VersionContent,
  VersionDocument,
  VersionInteraction,
  VersionItemCount,
  VersionItemType,
  VersionJson,
  VersionListing,
  VersionPrompt,
  VersionRawXml,
  VersionRederived,
  VersionRepair,
  VersionSent,
  VersionTestMode,
} from "#qti-history/relations.schema.ts";

/**
 * The octets of the value a stored content JSON holds in its `rawXml` slot (`sourceXmlPlaceholder`
 * of `#qti-history/bounds.schema.ts`).
 */
const sourceXmlSlotOctets = BigInt(new TextEncoder().encode(sourceXmlPlaceholder).length);

/**
 * The document level's laws, by name, each with where it comes from.
 */
export const documentLaws = {
  "Above the floor": {
    source:
      "no change of this store commits before the one floor, TimeBack's last revision at the freeze, and its writer computes each revision above it; a loaded change keeps TimeBack's own revision, 0 included",
  },
  "Bundle once": {
    source:
      "a package's name is the SHA-256 of its bundle, everything it resolves to (its text, extractor, media, reference targets and a test's structure), so a bundle is one package by construction and a version names a stored package",
  },
  "Change step": {
    source:
      "a change after a live change continues the key, a change after a withdrawn one revives it, and the first change creates it",
  },
  "Changes gapless": {
    source: "every change of a key is a row at the next seq, so a stale writer meets the key",
  },
  "Choice rename": {
    source:
      "renames per interaction and set, each new identifier one source identifier's, one rename forward per (response, set, old), never the identity",
  },
  "Content JSON": {
    source:
      "QTI-service's JSON of a source is a function of the source, so it is keyed by the source's digest, stored once; a version TimeBack kept only in its history has none; it carries the source as rawXml through one slot, filled with the served source, so each source is sent and stored once",
  },
  "Created after the load": {
    source:
      "TimeBack breaks a list's ties by its rows' insert identity against the sort, so every key a create makes sorts after every key the load wrote; the freeze's floor names the greatest loaded identity",
  },
  "Current change": {
    source:
      "every key has a change, and its latest, with its revision, is derived and stored: a key whose latest change is a loaded history row has no current change until the load states its current row, so no read serves a revision that is not TimeBack's",
  },
  "Current content JSON": {
    source:
      "a read without ?version= serves the current row's content column, and a version only its history keeps has no JSON",
  },
  "Current version kept": {
    source:
      "each change names the version the key serves after it, always a kept one; a version no conversion admits answers 404 and does not block the current one",
  },
  "Document key": {
    source: "a key is kept for good; its NCName is unique per kind, given once",
  },
  "Document of its kind": {
    source:
      "a kept version is a pantry document whose root is its key's kind, whose identifier is its key's name and whose text is the digest it carries",
  },
  "Entry live once": {
    source:
      "a change's prior is generated as its seq less one, \"Changes gapless\" makes (kind, identifier, seq) a key and holds each seq's predecessor, so each key's changes are the one chain 0..n, and LiveEntry, its head, is at most one row a key",
  },
  "Fact of a change": {
    source:
      "an owner, a metadata value and a test's tools stand exactly where the change that writes them says they are present, and a version's renames, repairs and tools are families fixed at insert, so nothing is attached to a change after it",
  },
  "Facts of a list": {
    source:
      "TimeBack's list filters and facets read an item's type, a test's item count, its parts' JSON-copy modes, an item's prompt and a test's subject and grade, stored columns of its own; each kept version states its kind's facts from its stored row, never from pantry's admission; a test's subject and grade are the facts of the change that sets its metadata pointer",
  },
  "Feedback live once": {
    source: "an identifier has at most one live row, every withdrawn one kept",
  },
  "Feedback of a question": {
    source:
      "a feedback by its identifier, the service's UUID, with its question exactly where its caller named one, one question a feedback, of the feedback's own type",
  },
  "Feedback text": {
    source: "the reviewer's text as sent, its UTF-8 bytes whole, stored once by its digest",
  },
  "Feedback withdrawn": {
    source:
      "a withdrawal is a fact kept for good, once a feedback; a question's feedback is withdrawn under its question exactly where it is withdrawn",
  },
  "Gap rename": {
    source:
      "a repeated gap identifier's gaps in document order, the first keeping it, the k-th pair posted naming it given to the k-th",
  },
  "Listing of a version": {
    source:
      "every kept version states its title folded, which its lists sort and search by; a title is served from the version's reply, byte for byte",
  },
  "Loaded history first": {
    source:
      "TimeBack's loaded changes are a prefix of the key's history, before every change this store makes",
  },
  "Media absent": {
    source:
      "an outside media address definitively absent is a verdict the store holds, which the crawl states at load and a live write's fetch states, so a write naming it is admitted as the load admits it, never refused",
  },
  "Media address": {
    source:
      "each outside media address the store knows holds exactly one verdict, a file in the media bucket by its digest or an absence, stated at load and by a live write's fetch, so the loader and the writer share one mapping",
  },
  "Media content name": {
    source:
      "an address's content name is stated by every writer of the address, so the one-file test is read over stored names and no stored key goes stale",
  },
  "Media slot": {
    source:
      "each media reference of a reply's text is a slot of its UTF-8 byte range, in text order, within its text, keyed by the text's digest, so a read fills each address without parsing the text",
  },
  "Module path": {
    source:
      "a PCI module resolution file's `paths` are facts of its stored file, by its digest, stated by the loader and by a live write's fetch of the file in the same write, so a live write resolves a PCI's entry module as the load does",
  },
  "No PUT at another revision": {
    source:
      "a document at no revision the If-Match header names is 412, decided in the write's own statement",
  },
  "No PUT of a missing key": {
    source:
      "a missing or withdrawn key is 404, before any other answer, decided in the write's own statement",
  },
  "No PUT the caller may not make": {
    source:
      "a caller restricted to its own documents may not write another's, or any without a subject: 403, after 404 and before 412, decided in the write's own statement",
  },
  "Owner live once": {
    source:
      "a live key has one current owner, the one its live change states at its ownerSeq, so an owner's list reads each live key it owns once, never a superseded owner's or a withdrawn key's",
  },
  "Raw XML kept": {
    source:
      "a list's rawXml~ matches the bytes TimeBack stored, its media addresses as written, never a stored source's placeholders, so every version whose source has a media slot keeps the bytes its writer sent, stored once by their digest",
  },
  "Re-derivation": {
    source:
      "a re-derived version is the converter's reading of the very bytes its origin was derived from, carrying the origin's sent digest, made current by the change right after one that held the origin current on a live key, so a corrected version is bound to its origin, to the bytes and to the sent digest both carry",
  },
  "Reference target": {
    source:
      "each external reference of a bundled document names a key of its kind, as its bytes say, whether or not that key exists, keyed by pantry's DocumentReference row, and every one has its target",
  },
  "Repair of a version": {
    source: "each repair the converter writes into a kept version is recorded by the step's id",
  },
  "Repaired at the store's revision": {
    source:
      "a current version repaired by hand is stored as its version with the repaired text and carries a store revision above the floor, never TimeBack's, so a cached ETag sees the change, If-Match on TimeBack's revision is 412, and ?version=N serves the repaired text; a law holds that revision to exactly one past the floor",
  },
  "Response rename": {
    source:
      "a stored answer's key is the source's response identifier, fed to every response renamed from it; each new identifier one source identifier's, never the identity",
  },
  "Response shift": {
    source:
      "the converted item's values are the source's plus an exact offset, which a grading adds to a posted raw value",
  },
  "Revision of a change": {
    source:
      "a change's revision is upstream's value, served byte for byte as the ETag and a write's revision, present where upstream holds one and absent for a history row; every change of this store has one, and a key's current change has one",
  },
  "Sent of a version": {
    source:
      "every kept version holds the SHA-256 of its sent document's comparison text, which PostgreSQL computes in the write, and only kept versions hold one",
  },
  "Source kept": {
    source:
      "every reply serves rawXml, the content JSON and the student view from the version's source, never the converted text, so every kept version keeps its source's bytes, each media address a slot, named by the version's source digest",
  },
  "Test item ref": {
    source:
      "/questions looks an item ref's item up by its identifier attribute, not its href, so the stored ref is keyed by it and every item ReferenceTarget names that same key",
  },
  "Test structure": {
    source:
      "a test's parts, direct sections, item refs, rules and outcome declarations are stored at load, parsed once from its source, each family whole and gapless, so no read reparses XML",
  },
  "Text slot": {
    source:
      "a stored text's media and reference slots are one sequence in text order, so no two overlap by construction; each slot's fill is exactly one row of its kind's relation; a content JSON's slot names the position it replaces, never a value, one slot a position",
  },
  Times: {
    source:
      "createdAt and updatedAt are the API's stated times; this store's create or revival sets both to one instant, createdAt is never after updatedAt, and updatedAt never falls; TimeBack's loaded times stand as TimeBack recorded them",
  },
  "Times in milliseconds": {
    source:
      "TimeBack's created_at and updated_at are timestamptz(3), so every time this store holds and serves is whole milliseconds, a write's the clock rounded as PostgreSQL rounds into timestamptz(3)",
  },
  "Title kept": {
    source:
      "each version's column title and its source root's title are served byte for byte; stored once by digest so a write that numbers its version in its statement names them",
  },
  "Version body": {
    source: "every kept version names its body, stored once by its own digest",
  },
  "Version kind": {
    source: "a version is kept or lost, and a kept one names its document",
  },
  "Version of a change": {
    source:
      "every version comes with the change that adds it, numbered above its predecessor's current version and at most its own",
  },
  "Versions gapless": {
    source: "no writer moves a version back or skips one; Timeback's numbers kept as they are",
  },
} as const;

/**
 * The level's laws over stored fields, by their catalog name in {@link documentLaws}: each law's
 * constraints, named as the importer of the v1 level names them.
 */
export const lawStatements = {
  "Sent of a version": [
    g.inclusion(
      "in_VersionDocument_1",
      g.hidden,
      g.on(VersionDocument, (r) => [r.kind, r.identifier, r.number]),
      g.on(VersionSent, (r) => [r.kind, r.identifier, r.number]),
    ),
    g.inclusion(
      "in_VersionSent_2",
      g.hidden,
      g.on(VersionSent, (r) => [r.kind, r.identifier, r.number]),
      g.on(VersionDocument, (r) => [r.kind, r.identifier, r.number]),
    ),
  ],
  "Facts of a list": [
    g.inclusion(
      "in_VersionDocument_3",
      g.hidden,
      g.on(
        g.select(VersionDocument, (r) => g.eq(r.kind, DocumentRoot.value.item)),
        (r) => [r.kind, r.identifier, r.number],
      ),
      g.on(VersionItemType, (r) => [r.kind, r.identifier, r.number]),
    ),
    g.inclusion(
      "in_VersionItemType_4",
      g.hidden,
      g.on(VersionItemType, (r) => [r.kind, r.identifier, r.number]),
      g.on(
        g.select(VersionDocument, (r) => g.eq(r.kind, DocumentRoot.value.item)),
        (r) => [r.kind, r.identifier, r.number],
      ),
    ),
    g.inclusion(
      "in_VersionDocument_5",
      g.hidden,
      g.on(
        g.select(VersionDocument, (r) => g.eq(r.kind, DocumentRoot.value.test)),
        (r) => [r.kind, r.identifier, r.number],
      ),
      g.on(VersionItemCount, (r) => [r.kind, r.identifier, r.number]),
    ),
    g.inclusion(
      "in_VersionItemCount_6",
      g.hidden,
      g.on(VersionItemCount, (r) => [r.kind, r.identifier, r.number]),
      g.on(
        g.select(VersionDocument, (r) => g.eq(r.kind, DocumentRoot.value.test)),
        (r) => [r.kind, r.identifier, r.number],
      ),
    ),
    g.inclusion(
      "in_VersionTestMode_7",
      g.hidden,
      g.on(VersionTestMode, (r) => [r.kind, r.identifier, r.number]),
      g.on(
        g.select(VersionDocument, (r) => g.eq(r.kind, DocumentRoot.value.test)),
        (r) => [r.kind, r.identifier, r.number],
      ),
    ),
    g.inclusion(
      "in_VersionPrompt_8",
      g.hidden,
      g.on(VersionPrompt, (r) => [r.kind, r.identifier, r.number]),
      g.on(
        g.select(VersionDocument, (r) => g.eq(r.kind, DocumentRoot.value.item)),
        (r) => [r.kind, r.identifier, r.number],
      ),
    ),
    g.tupleConstraint("MetadataFacet_Facet_of_a_test", g.hidden, MetadataFacet, (r) =>
      g.eq(r.kind, DocumentRoot.value.test),
    ),
    g.inclusion(
      "in_MetadataFacet_10",
      g.hidden,
      g.on(MetadataFacet, (r) => [r.kind, r.identifier, r.seq]),
      g.on(
        g.select(DocumentChange, (r) => g.eq(r.metadataSeq, r.seq)),
        (r) => [r.kind, r.identifier, r.seq],
      ),
    ),
  ],
  "Listing of a version": [
    g.inclusion(
      "in_VersionListing_11",
      g.hidden,
      g.on(VersionListing, (r) => [r.kind, r.identifier, r.number]),
      g.on(VersionDocument, (r) => [r.kind, r.identifier, r.number]),
    ),
    g.inclusion(
      "in_VersionDocument_12",
      g.hidden,
      g.on(VersionDocument, (r) => [r.kind, r.identifier, r.number]),
      g.on(VersionListing, (r) => [r.kind, r.identifier, r.number]),
    ),
  ],
  "Document key": [
    g.key(
      "key_DocumentKey_13",
      g.hidden,
      g.on(DocumentKey, (r) => [r.kind, r.name]),
    ),
  ],
  "Current change": [
    g.inclusion(
      "in_DocumentKey_14",
      g.hidden,
      g.on(DocumentKey, (r) => [r.kind, r.identifier]),
      g.on(DocumentChange, (r) => [r.kind, r.identifier]),
    ),
  ],
  "Changes gapless": [
    g.inclusion(
      "in_DocumentChange_15",
      g.hidden,
      g.on(DocumentChange, (r) => [r.kind, r.identifier]),
      g.on(DocumentKey, (r) => [r.kind, r.identifier]),
    ),
    g.key(
      "key_DocumentChange_16",
      g.hidden,
      g.on(DocumentChange, (r) => [r.kind, r.identifier, r.seq]),
    ),
    g.inclusion(
      "in_DocumentChange_17",
      g.hidden,
      g.on(DocumentChange, (r) => [r.kind, r.identifier, g.pred(r.seq)]),
      g.on(DocumentChange, (r) => [r.kind, r.identifier, r.seq]),
    ),
  ],
  "Repaired at the store's revision": [
    g.inclusion(
      "in_RepairedRevision_18",
      g.hidden,
      g.on(RepairedRevision, (r) => [r.kind, r.identifier, r.seq]),
      g.on(ChangeRevision, (r) => [r.kind, r.identifier, r.seq]),
    ),
    g.inclusion(
      "in_RepairedRevision_19",
      g.hidden,
      g.on(RepairedRevision, (r) => [r.kind, r.identifier, r.seq]),
      g.on(
        g.select(DocumentChange, (r) => g.eq(r.source, ChangeSource.value.timeback)),
        (r) => [r.kind, r.identifier, r.seq],
      ),
    ),
  ],
  "Above the floor": [
    g.tupleConstraint("RevisionFloor_Floor_of_the_store", g.hidden, RevisionFloor, (r) =>
      g.and(g.eq(r.source, ChangeSource.value.store), g.lt(r.floor, 9223372036854775807n)),
    ),
    g.inclusion(
      "in_DocumentChange_21",
      g.hidden,
      g.on(
        g.select(DocumentChange, (r) => g.eq(r.source, ChangeSource.value.store)),
        (r) => [r.source, r.floor],
      ),
      g.on(RevisionFloor, (r) => [r.source, r.floor]),
    ),
    g.tupleConstraint("DocumentChange_Loaded_at_no_floor", g.hidden, DocumentChange, (r) =>
      g.or(g.eq(r.source, ChangeSource.value.store), g.eq(r.floor, 0n)),
    ),
    g.tupleConstraint("ChangeRevision_Revision_above_its_floor", g.hidden, ChangeRevision, (r) =>
      g.or(g.eq(r.source, ChangeSource.value.timeback), g.gt(r.revision, r.floor)),
    ),
  ],
  "Created after the load": [
    g.tupleConstraint("DocumentKey_Created_after_the_load", g.hidden, DocumentKey, (r) =>
      g.or(g.eq(r.ordinalFloor, 0n), g.gt(r.ordinal, r.ordinalFloor)),
    ),
    g.key(
      "key_RevisionFloor_26",
      g.hidden,
      g.on(RevisionFloor, (r) => [r.ordinal]),
    ),
    g.inclusion(
      "in_DocumentKey_27",
      g.hidden,
      g.on(
        g.select(DocumentKey, (r) => g.gt(r.ordinalFloor, 0n)),
        (r) => [r.ordinalFloor],
      ),
      g.on(RevisionFloor, (r) => [r.ordinal]),
    ),
    g.tupleConstraint("Feedback_Feedback_created_after_the_load", g.hidden, Feedback, (r) =>
      g.or(g.eq(r.ordinalFloor, 0n), g.gt(r.ordinal, r.ordinalFloor)),
    ),
    g.key(
      "key_RevisionFloor_177",
      g.hidden,
      g.on(RevisionFloor, (r) => [r.feedbackOrdinal]),
    ),
    g.inclusion(
      "in_Feedback_178",
      g.hidden,
      g.on(
        g.select(Feedback, (r) => g.gt(r.ordinalFloor, 0n)),
        (r) => [r.ordinalFloor],
      ),
      g.on(RevisionFloor, (r) => [r.feedbackOrdinal]),
    ),
  ],
  "No PUT of a missing key": [
    g.tupleConstraint("PutAttempt_No_put_of_a_missing_key", g.hidden, PutAttempt, (r) =>
      g.ne(r.outcome, PutOutcome.value.missing),
    ),
  ],
  "No PUT the caller may not make": [
    g.tupleConstraint("PutAttempt_No_put_the_caller_may_not_make", g.hidden, PutAttempt, (r) =>
      g.ne(r.outcome, PutOutcome.value.forbidden),
    ),
  ],
  "No PUT at another revision": [
    g.tupleConstraint("PutAttempt_No_put_at_another_revision", g.hidden, PutAttempt, (r) =>
      g.ne(r.outcome, PutOutcome.value.mismatch),
    ),
  ],
  "Revision of a change": [
    g.inclusion(
      "in_ChangeRevision_30",
      g.hidden,
      g.on(ChangeRevision, (r) => [r.kind, r.identifier, r.seq, r.floor, r.source]),
      g.on(DocumentChange, (r) => [r.kind, r.identifier, r.seq, r.floor, r.source]),
    ),
    g.inclusion(
      "in_DocumentChange_31",
      g.hidden,
      g.on(
        g.select(DocumentChange, (r) => g.eq(r.source, ChangeSource.value.store)),
        (r) => [r.kind, r.identifier, r.seq],
      ),
      g.on(ChangeRevision, (r) => [r.kind, r.identifier, r.seq]),
    ),
  ],
  "Times in milliseconds": [
    g.tupleConstraint(
      "DocumentChange_Change_times_in_milliseconds",
      g.hidden,
      DocumentChange,
      (r) => g.and(g.eq(g.mod(r.createdAt, 1000n), 0n), g.eq(g.mod(r.updatedAt, 1000n), 0n)),
    ),
  ],
  Times: [
    g.tupleConstraint("DocumentChange_Created_before_updated", g.hidden, DocumentChange, (r) =>
      g.or(
        g.eq(r.source, ChangeSource.value.timeback),
        g.le(g.cast(g.int8, r.createdAt), g.cast(g.int8, r.updatedAt)),
      ),
    ),
  ],
  "Change step": [
    g.tupleConstraint("DocumentChange_First_change_creates", g.hidden, DocumentChange, (r) =>
      g.or(
        g.gt(r.seq, 0n),
        g.and(
          g.eq(r.metadataSeq, 0n),
          g.eq(r.ownerSeq, 0n),
          g.eq(r.toolsSeq, 0n),
          g.or(
            g.eq(r.source, ChangeSource.value.timeback),
            g.and(g.eq(r.standing, Standing.value.live), g.eq(r.createdAt, r.updatedAt)),
          ),
        ),
      ),
    ),
  ],
  "Fact of a change": [
    g.tupleConstraint("DocumentChange_Tools_of_a_test", g.hidden, DocumentChange, (r) =>
      g.or(
        g.eq(r.kind, DocumentRoot.value.test),
        g.and(g.eq(r.toolsSeq, 0n), g.eq(r.hasTools, false)),
      ),
    ),
    g.inclusion(
      "in_DocumentChange_47",
      g.hidden,
      g.on(
        g.select(DocumentChange, (r) => g.and(g.eq(r.hasOwner, true), g.eq(r.ownerSeq, r.seq))),
        (r) => [r.kind, r.identifier, r.seq],
      ),
      g.on(DocumentOwner, (r) => [r.kind, r.identifier, r.seq]),
    ),
    g.inclusion(
      "in_DocumentOwner_48",
      g.hidden,
      g.on(DocumentOwner, (r) => [r.kind, r.identifier, r.seq]),
      g.on(
        g.select(DocumentChange, (r) => g.and(g.eq(r.hasOwner, true), g.eq(r.ownerSeq, r.seq))),
        (r) => [r.kind, r.identifier, r.seq],
      ),
    ),
    g.inclusion(
      "in_DocumentChange_49",
      g.hidden,
      g.on(
        g.select(DocumentChange, (r) =>
          g.and(g.eq(r.hasMetadata, true), g.eq(r.metadataSeq, r.seq)),
        ),
        (r) => [r.kind, r.identifier, r.seq],
      ),
      g.on(DocumentMetadata, (r) => [r.kind, r.identifier, r.seq]),
    ),
    g.inclusion(
      "in_DocumentMetadata_50",
      g.hidden,
      g.on(DocumentMetadata, (r) => [r.kind, r.identifier, r.seq]),
      g.on(
        g.select(DocumentChange, (r) =>
          g.and(g.eq(r.hasMetadata, true), g.eq(r.metadataSeq, r.seq)),
        ),
        (r) => [r.kind, r.identifier, r.seq],
      ),
    ),
    g.inclusion(
      "in_DocumentChange_51",
      g.hidden,
      g.on(
        g.select(DocumentChange, (r) => g.and(g.eq(r.hasTools, true), g.eq(r.toolsSeq, r.seq))),
        (r) => [r.kind, r.identifier, r.seq],
      ),
      g.on(TestTools, (r) => [r.kind, r.identifier, r.seq]),
    ),
    g.inclusion(
      "in_TestTools_52",
      g.hidden,
      g.on(TestTools, (r) => [r.kind, r.identifier, r.seq]),
      g.on(
        g.select(DocumentChange, (r) => g.and(g.eq(r.hasTools, true), g.eq(r.toolsSeq, r.seq))),
        (r) => [r.kind, r.identifier, r.seq],
      ),
    ),
    g.key(
      "key_TestTool_53",
      g.hidden,
      g.on(TestTool, (r) => [r.identifier, r.kind, r.seq, r.place]),
    ),
    g.inclusion(
      "in_TestTool_54",
      g.hidden,
      g.on(TestTool, (r) => [r.identifier, r.kind, r.seq, g.pred(r.place)]),
      g.on(TestTool, (r) => [r.identifier, r.kind, r.seq, r.place]),
    ),
    g.tupleConstraint("TestTool_Tool_place_within", g.hidden, TestTool, (r) =>
      g.lt(r.place, r.tools),
    ),
    g.inclusion(
      "in_TestTool_56",
      g.hidden,
      g.on(TestTool, (r) => [r.identifier, r.kind, r.seq, r.tools]),
      g.on(TestTools, (r) => [r.identifier, r.kind, r.seq, r.tools]),
    ),
    g.inclusion(
      "in_TestTools_57",
      g.hidden,
      g.on(TestTools, (r) => [r.identifier, r.kind, r.seq, g.pred(r.tools)]),
      g.on(TestTool, (r) => [r.identifier, r.kind, r.seq, r.place]),
    ),
    g.tupleConstraint("TestTools_Tools_are_a_test_s", g.hidden, TestTools, (r) =>
      g.eq(r.kind, DocumentRoot.value.test),
    ),
    g.tupleConstraint("MetadataString_Root_string_has_no_path", g.hidden, MetadataString, (r) =>
      g.or(g.gt(r.depth, 0n), g.eq(r.path, "")),
    ),
    g.key(
      "key_MetadataString_60",
      g.hidden,
      g.on(MetadataString, (r) => [r.identifier, r.kind, r.seq, r.place]),
    ),
    g.inclusion(
      "in_MetadataString_61",
      g.hidden,
      g.on(MetadataString, (r) => [r.identifier, r.kind, r.seq, g.pred(r.place)]),
      g.on(MetadataString, (r) => [r.identifier, r.kind, r.seq, r.place]),
    ),
    g.tupleConstraint("MetadataString_String_place_within", g.hidden, MetadataString, (r) =>
      g.lt(r.place, r.strings),
    ),
    g.inclusion(
      "in_MetadataString_63",
      g.hidden,
      g.on(MetadataString, (r) => [r.identifier, r.kind, r.seq, r.strings]),
      g.on(DocumentMetadata, (r) => [r.identifier, r.kind, r.seq, r.strings]),
    ),
    g.inclusion(
      "in_DocumentMetadata_64",
      g.hidden,
      g.on(DocumentMetadata, (r) => [r.identifier, r.kind, r.seq, g.pred(r.strings)]),
      g.on(MetadataString, (r) => [r.identifier, r.kind, r.seq, r.place]),
    ),
  ],
  "Current version kept": [
    g.inclusion(
      "in_DocumentChange_36",
      g.hidden,
      g.on(DocumentChange, (r) => [r.kind, r.identifier, r.version]),
      g.on(VersionDocument, (r) => [r.kind, r.identifier, r.number]),
    ),
  ],
  "Versions gapless": [
    g.inclusion(
      "in_DocumentVersion_37",
      g.hidden,
      g.on(DocumentVersion, (r) => [r.kind, r.identifier]),
      g.on(DocumentKey, (r) => [r.kind, r.identifier]),
    ),
    g.inclusion(
      "in_DocumentVersion_38",
      g.hidden,
      g.on(DocumentVersion, (r) => [r.kind, r.identifier, g.pred(r.number)]),
      g.on(DocumentVersion, (r) => [r.kind, r.identifier, r.number]),
    ),
  ],
  "Version of a change": [
    g.inclusion(
      "in_DocumentVersion_39",
      g.hidden,
      g.on(DocumentVersion, (r) => [r.kind, r.identifier, r.seq]),
      g.on(DocumentChange, (r) => [r.kind, r.identifier, r.seq]),
    ),
  ],
  "Version kind": [
    g.inclusion(
      "in_DocumentVersion_40",
      g.hidden,
      g.on(
        g.select(DocumentVersion, (r) => g.eq(r.content, VersionContent.value.kept)),
        (r) => [r.kind, r.identifier, r.number, r.seq],
      ),
      g.on(VersionDocument, (r) => [r.kind, r.identifier, r.number, r.seq]),
    ),
    g.inclusion(
      "in_VersionDocument_41",
      g.hidden,
      g.on(VersionDocument, (r) => [r.kind, r.identifier, r.number, r.seq]),
      g.on(
        g.select(DocumentVersion, (r) => g.eq(r.content, VersionContent.value.kept)),
        (r) => [r.kind, r.identifier, r.number, r.seq],
      ),
    ),
    g.inclusion(
      "in_VersionInteraction_42",
      g.hidden,
      g.on(VersionInteraction, (r) => [r.kind, r.identifier, r.number]),
      g.on(VersionDocument, (r) => [r.kind, r.identifier, r.number]),
    ),
    g.inclusion(
      "in_VersionDocument_43",
      g.hidden,
      g.on(
        g.select(VersionDocument, (r) => g.eq(r.kind, DocumentRoot.value.item)),
        (r) => [r.kind, r.identifier, r.number],
      ),
      g.on(VersionInteraction, (r) => [r.kind, r.identifier, r.number]),
    ),
  ],
  "Document of its kind": [
    g.inclusion(
      "in_VersionDocument_44",
      g.hidden,
      g.on(VersionDocument, (r) => [r.kind, r.identifier, r.name]),
      g.on(DocumentKey, (r) => [r.kind, r.identifier, r.name]),
    ),
    g.inclusion(
      "in_VersionDocument_45",
      g.hidden,
      g.on(VersionDocument, (r) => [r.package, r.path, r.kind, r.name, r.digest, r.extractor]),
      g.on(Document, (r) => [r.package, r.path, r.root, r.identifier, r.digest, r.extractor]),
    ),
  ],
  "Bundle once": [
    g.inclusion(
      "in_VersionDocument_46",
      g.hidden,
      g.on(VersionDocument, (r) => [r.package]),
      g.on(Package, (r) => [r.package]),
    ),
  ],
  "Choice rename": [
    g.key(
      "key_ChoiceRename_65",
      g.hidden,
      g.on(ChoiceRename, (r) => [r.identifier, r.kind, r.number, r.place]),
    ),
    g.inclusion(
      "in_ChoiceRename_66",
      g.hidden,
      g.on(ChoiceRename, (r) => [r.identifier, r.kind, r.number, g.pred(r.place)]),
      g.on(ChoiceRename, (r) => [r.identifier, r.kind, r.number, r.place]),
    ),
    g.tupleConstraint("ChoiceRename_Rename_place_within", g.hidden, ChoiceRename, (r) =>
      g.lt(r.place, r.renames),
    ),
    g.inclusion(
      "in_ChoiceRename_68",
      g.hidden,
      g.on(ChoiceRename, (r) => [r.identifier, r.kind, r.number, r.renames]),
      g.on(VersionDocument, (r) => [r.identifier, r.kind, r.number, r.renames]),
    ),
    g.inclusion(
      "in_VersionDocument_69",
      g.hidden,
      g.on(VersionDocument, (r) => [r.identifier, r.kind, r.number, g.pred(r.renames)]),
      g.on(ChoiceRename, (r) => [r.identifier, r.kind, r.number, r.place]),
    ),
    g.inclusion(
      "in_ChoiceRename_70",
      g.hidden,
      g.on(ChoiceRename, (r) => [r.kind, r.identifier, r.number]),
      g.on(
        g.select(VersionDocument, (r) => g.eq(r.kind, DocumentRoot.value.item)),
        (r) => [r.kind, r.identifier, r.number],
      ),
    ),
    g.key(
      "key_ChoiceRename_71",
      g.hidden,
      g.on(
        g.select(ChoiceRename, (r) => g.eq(r.forward, true)),
        (r) => [r.kind, r.identifier, r.number, r.response, r.set, r.old],
      ),
    ),
    g.tupleConstraint("ChoiceRename_Choice_rename_renames", g.hidden, ChoiceRename, (r) =>
      g.ne(r.old, r.fresh),
    ),
    g.tupleConstraint("ChoiceRename_Two_set_rename_is_a_pair", g.hidden, ChoiceRename, (r) =>
      g.or(g.eq(r.set, ChoiceSet.value.only), g.eq(r.shape, ChoiceShape.value.pair)),
    ),
    g.inclusion(
      "in_ChoiceRename_74",
      g.hidden,
      g.on(ChoiceRename, (r) => [r.kind, r.identifier, r.number, r.response, r.shape]),
      g.on(ResponseShape, (r) => [r.kind, r.identifier, r.number, r.response, r.shape]),
    ),
  ],
  "Response rename": [
    g.key(
      "key_ResponseRename_75",
      g.hidden,
      g.on(ResponseRename, (r) => [r.identifier, r.kind, r.number, r.place]),
    ),
    g.inclusion(
      "in_ResponseRename_76",
      g.hidden,
      g.on(ResponseRename, (r) => [r.identifier, r.kind, r.number, g.pred(r.place)]),
      g.on(ResponseRename, (r) => [r.identifier, r.kind, r.number, r.place]),
    ),
    g.tupleConstraint(
      "ResponseRename_Response_rename_place_within",
      g.hidden,
      ResponseRename,
      (r) => g.lt(r.place, r.renamedResponses),
    ),
    g.inclusion(
      "in_ResponseRename_78",
      g.hidden,
      g.on(ResponseRename, (r) => [r.identifier, r.kind, r.number, r.renamedResponses]),
      g.on(VersionDocument, (r) => [r.identifier, r.kind, r.number, r.renamedResponses]),
    ),
    g.inclusion(
      "in_VersionDocument_79",
      g.hidden,
      g.on(VersionDocument, (r) => [r.identifier, r.kind, r.number, g.pred(r.renamedResponses)]),
      g.on(ResponseRename, (r) => [r.identifier, r.kind, r.number, r.place]),
    ),
    g.inclusion(
      "in_ResponseRename_80",
      g.hidden,
      g.on(ResponseRename, (r) => [r.kind, r.identifier, r.number]),
      g.on(
        g.select(VersionDocument, (r) => g.eq(r.kind, DocumentRoot.value.item)),
        (r) => [r.kind, r.identifier, r.number],
      ),
    ),
    g.key(
      "key_ResponseRename_81",
      g.hidden,
      g.on(ResponseRename, (r) => [r.kind, r.identifier, r.number, r.old, r.copy]),
    ),
    g.tupleConstraint("ResponseRename_Response_rename_renames", g.hidden, ResponseRename, (r) =>
      g.ne(r.old, r.fresh),
    ),
    g.tupleConstraint("ResponseRename_Response_rename_one_target", g.hidden, ResponseRename, (r) =>
      g.or(g.ne(r.renameKind, ResponseRenameKind.value.renamed), g.eq(r.copy, 0n)),
    ),
    g.inclusion(
      "in_ResponseRename_84",
      g.hidden,
      g.on(
        g.select(ResponseRename, (r) => g.gt(r.copy, 0n)),
        (r) => [r.kind, r.identifier, r.number, r.old, r.renameKind],
      ),
      g.on(
        g.select(ResponseRename, (r) => g.eq(r.copy, 0n)),
        (r) => [r.kind, r.identifier, r.number, r.old, r.renameKind],
      ),
    ),
  ],
  "Gap rename": [
    g.inclusion(
      "in_GapRename_85",
      g.hidden,
      g.on(GapRename, (r) => [r.kind, r.identifier, r.number]),
      g.on(
        g.select(VersionDocument, (r) => g.eq(r.kind, DocumentRoot.value.item)),
        (r) => [r.kind, r.identifier, r.number],
      ),
    ),
    g.inclusion(
      "in_GapRename_86",
      g.hidden,
      g.on(GapRename, (r) => [r.kind, r.identifier, r.number, r.response, r.gap, g.pred(r.place)]),
      g.on(GapRename, (r) => [r.kind, r.identifier, r.number, r.response, r.gap, r.place]),
    ),
    g.tupleConstraint("GapRename_Gap_rename_first_keeps", g.hidden, GapRename, (r) =>
      g.or(g.gt(r.place, 0n), g.eq(r.copy, r.gap)),
    ),
  ],
  "Response shift": [
    g.inclusion(
      "in_ResponseValueShift_88",
      g.hidden,
      g.on(ResponseValueShift, (r) => [r.kind, r.identifier, r.number]),
      g.on(
        g.select(VersionDocument, (r) => g.eq(r.kind, DocumentRoot.value.item)),
        (r) => [r.kind, r.identifier, r.number],
      ),
    ),
    g.tupleConstraint(
      "ResponseValueShift_Response_shift_moves",
      g.hidden,
      ResponseValueShift,
      (r) => g.ne(r.offset, 0n),
    ),
  ],
  "Repair of a version": [
    g.key(
      "key_VersionRepair_90",
      g.hidden,
      g.on(VersionRepair, (r) => [r.identifier, r.kind, r.number, r.place]),
    ),
    g.inclusion(
      "in_VersionRepair_91",
      g.hidden,
      g.on(VersionRepair, (r) => [r.identifier, r.kind, r.number, g.pred(r.place)]),
      g.on(VersionRepair, (r) => [r.identifier, r.kind, r.number, r.place]),
    ),
    g.tupleConstraint("VersionRepair_Repair_place_within", g.hidden, VersionRepair, (r) =>
      g.lt(r.place, r.repairs),
    ),
    g.inclusion(
      "in_VersionRepair_93",
      g.hidden,
      g.on(VersionRepair, (r) => [r.identifier, r.kind, r.number, r.repairs]),
      g.on(VersionDocument, (r) => [r.identifier, r.kind, r.number, r.repairs]),
    ),
    g.inclusion(
      "in_VersionDocument_94",
      g.hidden,
      g.on(VersionDocument, (r) => [r.identifier, r.kind, r.number, g.pred(r.repairs)]),
      g.on(VersionRepair, (r) => [r.identifier, r.kind, r.number, r.place]),
    ),
  ],
  "Re-derivation": [
    g.tupleConstraint("VersionRederived_Origin_before", g.hidden, VersionRederived, (r) =>
      g.and(g.lt(r.origin, r.number), g.gt(r.seq, 0n)),
    ),
    g.inclusion(
      "in_VersionRederived_version",
      g.hidden,
      g.on(VersionRederived, (r) => [r.kind, r.identifier, r.number, r.seq]),
      g.on(DocumentVersion, (r) => [r.kind, r.identifier, r.number, r.seq]),
    ),
    g.inclusion(
      "in_VersionRederived_current",
      g.hidden,
      g.on(VersionRederived, (r) => [r.kind, r.identifier, r.seq, r.number]),
      g.on(
        g.select(DocumentChange, (r) => g.eq(r.standing, Standing.value.live)),
        (r) => [r.kind, r.identifier, r.seq, r.version],
      ),
    ),
    g.inclusion(
      "in_VersionRederived_origin_current",
      g.hidden,
      g.on(VersionRederived, (r) => [r.kind, r.identifier, g.pred(r.seq), r.origin]),
      g.on(
        g.select(DocumentChange, (r) => g.eq(r.standing, Standing.value.live)),
        (r) => [r.kind, r.identifier, r.seq, r.version],
      ),
    ),
  ],
  "Reference target": [
    g.inclusion(
      "in_ReferenceTarget_95",
      g.hidden,
      g.on(ReferenceTarget, (r) => [r.package, r.path, r.start, r.name, r.refKind, r.scope]),
      g.on(DocumentReference, (r) => [r.package, r.path, r.start, r.name, r.kind, r.scope]),
    ),
    g.inclusion(
      "in_ReferenceTarget_96",
      g.hidden,
      g.on(ReferenceTarget, (r) => [r.refKind, r.kind]),
      g.on(RefKindRoot, (r) => [r.kind, r.root]),
    ),
    g.inclusion(
      "in_ReferenceTarget_97",
      g.hidden,
      g.on(ReferenceTarget, (r) => [r.package]),
      g.on(Package, (r) => [r.package]),
    ),
  ],
  "Raw XML kept": [
    g.inclusion(
      "VersionRawXml_in_RawXmlBytes",
      g.hidden,
      g.on(VersionRawXml, (r) => [r.rawXmlDigest]),
      g.on(RawXmlBytes, (r) => [r.rawXmlDigest]),
    ),
    g.inclusion(
      "in_VersionRawXml_102",
      g.hidden,
      g.on(VersionRawXml, (r) => [r.kind, r.identifier, r.number]),
      g.on(VersionDocument, (r) => [r.kind, r.identifier, r.number]),
    ),
  ],
  "Title kept": [
    g.inclusion(
      "in_VersionDocument_103",
      g.hidden,
      g.on(VersionDocument, (r) => [r.titleDigest]),
      g.on(TitleBytes, (r) => [r.titleDigest]),
    ),
    g.inclusion(
      "in_VersionDocument_104",
      g.hidden,
      g.on(VersionDocument, (r) => [r.rootTitleDigest]),
      g.on(TitleBytes, (r) => [r.titleDigest]),
    ),
  ],
  "Media address": [
    g.inclusion(
      "in_MediaUrl_108",
      g.hidden,
      g.on(MediaUrl, (r) => [r.urlDigest]),
      g.on(
        g.select(MediaAddress, (r) => g.eq(r.verdict, MediaVerdict.value.file)),
        (r) => [r.urlDigest],
      ),
    ),
    g.inclusion(
      "in_MediaAddress_109",
      g.hidden,
      g.on(
        g.select(MediaAddress, (r) => g.eq(r.verdict, MediaVerdict.value.file)),
        (r) => [r.urlDigest],
      ),
      g.on(MediaUrl, (r) => [r.urlDigest]),
    ),
  ],
  "Media content name": [
    g.inclusion(
      "in_MediaContentName_110",
      g.hidden,
      g.on(MediaContentName, (r) => [r.urlDigest]),
      g.on(MediaAddress, (r) => [r.urlDigest]),
    ),
    g.key(
      "key_MediaContentName_111",
      g.hidden,
      g.on(MediaContentName, (r) => [r.contentName, r.urlDigest]),
    ),
  ],
  "Module path": [
    g.inclusion(
      "in_ModulePath_112",
      g.hidden,
      g.on(ModulePath, (r) => [r.configDigest]),
      g.on(MediaFile, (r) => [r.mediaDigest]),
    ),
  ],
  "Media absent": [
    g.inclusion(
      "in_MediaAbsent_113",
      g.hidden,
      g.on(MediaAbsent, (r) => [r.urlDigest]),
      g.on(
        g.select(MediaAddress, (r) => g.eq(r.verdict, MediaVerdict.value.absent)),
        (r) => [r.urlDigest],
      ),
    ),
    g.inclusion(
      "in_MediaAddress_114",
      g.hidden,
      g.on(
        g.select(MediaAddress, (r) => g.eq(r.verdict, MediaVerdict.value.absent)),
        (r) => [r.urlDigest],
      ),
      g.on(MediaAbsent, (r) => [r.urlDigest]),
    ),
  ],
  "Source kept": [
    g.inclusion(
      "VersionDocument_in_SourceBytes",
      g.hidden,
      g.on(VersionDocument, (r) => [r.source]),
      g.on(SourceBytes, (r) => [r.source]),
    ),
  ],
  "Media slot": [
    g.key(
      "key_SourceSlot_118",
      g.hidden,
      g.on(SourceSlot, (r) => [r.source, r.place, r.to]),
    ),
    g.inclusion(
      "in_SourceSlot_119",
      g.hidden,
      g.on(SourceSlot, (r) => [r.source, g.pred(r.place), r.after]),
      g.on(SourceSlot, (r) => [r.source, r.place, r.to]),
    ),
    g.tupleConstraint("SourceSlot_Source_slot_within", g.hidden, SourceSlot, (r) =>
      g.and(
        g.le(r.after, r.from),
        g.lt(r.from, r.to),
        g.le(r.to, r.octets),
        g.lt(r.place, r.slots),
        g.or(g.gt(r.place, 0n), g.eq(r.after, 0n)),
        g.eq(r.encoding, SlotEncoding.value.xmlAttribute),
      ),
    ),
    g.inclusion(
      "SourceSlot_in_SourceBytes",
      g.hidden,
      g.on(SourceSlot, (r) => [r.source, r.octets, r.slots]),
      g.on(SourceBytes, (r) => [r.source, r.octets, r.slots]),
    ),
    g.inclusion(
      "SourceBytes_in_SourceSlot",
      g.hidden,
      g.on(SourceBytes, (r) => [r.source, g.pred(r.slots)]),
      g.on(SourceSlot, (r) => [r.source, r.place]),
    ),
    g.key(
      "key_BodySlot_138",
      g.hidden,
      g.on(BodySlot, (r) => [r.bodyDigest, r.place, r.to]),
    ),
    g.inclusion(
      "in_BodySlot_139",
      g.hidden,
      g.on(BodySlot, (r) => [r.bodyDigest, g.pred(r.place), r.after]),
      g.on(BodySlot, (r) => [r.bodyDigest, r.place, r.to]),
    ),
    g.tupleConstraint("BodySlot_Body_slot_within", g.hidden, BodySlot, (r) =>
      g.and(
        g.le(r.after, r.from),
        g.lt(r.from, r.to),
        g.le(r.to, r.octets),
        g.lt(r.place, r.slots),
        g.or(g.gt(r.place, 0n), g.eq(r.after, 0n)),
        g.eq(r.encoding, SlotEncoding.value.jsonString),
      ),
    ),
    g.inclusion(
      "in_BodySlot_141",
      g.hidden,
      g.on(BodySlot, (r) => [r.bodyDigest, r.octets, r.slots]),
      g.on(BodyContent, (r) => [r.bodyDigest, r.octets, r.slots]),
    ),
    g.inclusion(
      "in_BodyContent_142",
      g.hidden,
      g.on(BodyContent, (r) => [r.bodyDigest, g.pred(r.slots)]),
      g.on(BodySlot, (r) => [r.bodyDigest, r.place]),
    ),
  ],
  "Content JSON": [
    g.inclusion(
      "in_VersionJson_123",
      g.hidden,
      g.on(VersionJson, (r) => [r.contentDigest]),
      g.on(ContentJson, (r) => [r.contentDigest]),
    ),
    g.inclusion(
      "in_VersionJson_124",
      g.hidden,
      g.on(VersionJson, (r) => [r.kind, r.identifier, r.number]),
      g.on(VersionDocument, (r) => [r.kind, r.identifier, r.number]),
    ),
    g.tupleConstraint("ContentJson_Content_json_one_source_slot", g.hidden, ContentJson, (r) =>
      g.le(r.xmlSlots, 1n),
    ),
    g.inclusion(
      "in_ContentJson_126",
      g.hidden,
      g.on(
        g.select(ContentJson, (r) => g.eq(r.xmlSlots, 1n)),
        (r) => [r.contentDigest],
      ),
      g.on(ContentRawXml, (r) => [r.contentDigest]),
    ),
    g.inclusion(
      "in_ContentRawXml_127",
      g.hidden,
      g.on(ContentRawXml, (r) => [r.contentDigest]),
      g.on(
        g.select(ContentJson, (r) => g.eq(r.xmlSlots, 1n)),
        (r) => [r.contentDigest],
      ),
    ),
    g.inclusion(
      "in_ContentRawXml_135",
      g.hidden,
      g.on(ContentRawXml, (r) => [r.contentDigest, r.place]),
      g.on(
        g.select(JsonSlot, (r) => g.eq(r.fill, SlotFill.value.xml)),
        (r) => [r.contentDigest, r.place],
      ),
    ),
    g.inclusion(
      "in_JsonSlot_136",
      g.hidden,
      g.on(
        g.select(JsonSlot, (r) => g.eq(r.fill, SlotFill.value.xml)),
        (r) => [r.contentDigest, r.place],
      ),
      g.on(ContentRawXml, (r) => [r.contentDigest, r.place]),
    ),
    g.tupleConstraint("JsonSlot_Json_xml_slot_is_a_value", g.hidden, JsonSlot, (r) =>
      g.and(
        g.or(
          g.ne(r.fill, SlotFill.value.xml),
          g.and(
            g.eq(r.encoding, SlotEncoding.value.jsonValue),
            g.eq(r.to, g.add(r.from, sourceXmlSlotOctets)),
          ),
        ),
        g.or(g.eq(r.fill, SlotFill.value.xml), g.eq(r.encoding, SlotEncoding.value.jsonString)),
      ),
    ),
  ],
  "Text slot": [
    g.key(
      "key_JsonSlot_position",
      g.hidden,
      g.on(JsonSlot, (r) => [r.contentDigest, r.pointerDigest, r.candidate]),
    ),
    g.tupleConstraint("JsonSlot_Json_xml_slot_whole", g.hidden, JsonSlot, (r) =>
      g.or(g.eq(r.fill, SlotFill.value.media), g.eq(r.candidate, 0n)),
    ),
    g.key(
      "key_JsonSlot_128",
      g.hidden,
      g.on(JsonSlot, (r) => [r.contentDigest, r.place, r.to]),
    ),
    g.inclusion(
      "in_JsonSlot_129",
      g.hidden,
      g.on(JsonSlot, (r) => [r.contentDigest, g.pred(r.place), r.after]),
      g.on(JsonSlot, (r) => [r.contentDigest, r.place, r.to]),
    ),
    g.tupleConstraint("JsonSlot_Json_slot_within", g.hidden, JsonSlot, (r) =>
      g.and(
        g.le(r.after, r.from),
        g.lt(r.from, r.to),
        g.le(r.to, r.octets),
        g.lt(r.place, r.slots),
        g.or(g.gt(r.place, 0n), g.eq(r.after, 0n)),
      ),
    ),
    g.inclusion(
      "in_JsonSlot_131",
      g.hidden,
      g.on(JsonSlot, (r) => [r.contentDigest, r.octets, r.slots]),
      g.on(ContentJson, (r) => [r.contentDigest, r.octets, r.slots]),
    ),
    g.inclusion(
      "in_ContentJson_132",
      g.hidden,
      g.on(ContentJson, (r) => [r.contentDigest, g.pred(r.slots)]),
      g.on(JsonSlot, (r) => [r.contentDigest, r.place]),
    ),
    g.inclusion(
      "in_JsonSlotMedia_133",
      g.hidden,
      g.on(JsonSlotMedia, (r) => [r.contentDigest, r.place, r.fill]),
      g.on(JsonSlot, (r) => [r.contentDigest, r.place, r.fill]),
    ),
    g.inclusion(
      "in_JsonSlot_134",
      g.hidden,
      g.on(
        g.select(JsonSlot, (r) => g.eq(r.fill, SlotFill.value.media)),
        (r) => [r.contentDigest, r.place],
      ),
      g.on(JsonSlotMedia, (r) => [r.contentDigest, r.place]),
    ),
  ],
  "Version body": [
    g.inclusion(
      "in_VersionJson_143",
      g.hidden,
      g.on(VersionJson, (r) => [r.bodyDigest]),
      g.on(BodyContent, (r) => [r.bodyDigest]),
    ),
  ],
  "Test structure": [
    g.inclusion(
      "in_TestStructure_144",
      g.hidden,
      g.on(TestStructure, (r) => [r.package, r.path, r.root]),
      g.on(Document, (r) => [r.package, r.path, r.root]),
    ),
    g.inclusion(
      "in_VersionDocument_145",
      g.hidden,
      g.on(
        g.select(VersionDocument, (r) => g.eq(r.kind, DocumentRoot.value.test)),
        (r) => [r.package, r.path],
      ),
      g.on(TestStructure, (r) => [r.package, r.path]),
    ),
    g.inclusion(
      "in_StructurePart_146",
      g.hidden,
      g.on(StructurePart, (r) => [r.package, r.path]),
      g.on(TestStructure, (r) => [r.package, r.path]),
    ),
    g.inclusion(
      "in_StructureOutcome_147",
      g.hidden,
      g.on(StructureOutcome, (r) => [r.package, r.path]),
      g.on(TestStructure, (r) => [r.package, r.path]),
    ),
    g.inclusion(
      "in_StructurePart_148",
      g.hidden,
      g.on(StructurePart, (r) => [r.package, r.path, g.pred(r.part)]),
      g.on(StructurePart, (r) => [r.package, r.path, r.part]),
    ),
    g.key(
      "key_StructurePart_149",
      g.hidden,
      g.on(StructurePart, (r) => [r.package, r.path, r.start]),
    ),
    g.inclusion(
      "in_StructurePart_150",
      g.hidden,
      g.on(StructurePart, (r) => [r.package, r.path, r.start, r.scopeKind]),
      g.on(Scope, (r) => [r.package, r.path, r.start, r.scopeKind]),
    ),
    g.inclusion(
      "in_StructurePart_151",
      g.hidden,
      g.on(StructurePart, (r) => [r.package, r.path, r.start, r.part]),
      g.on(TestPart, (r) => [r.package, r.path, r.start, r.ordinal]),
    ),
    g.inclusion(
      "in_StructureSection_152",
      g.hidden,
      g.on(StructureSection, (r) => [r.package, r.path, r.part, r.partStart]),
      g.on(StructurePart, (r) => [r.package, r.path, r.part, r.start]),
    ),
    g.inclusion(
      "in_StructureSection_153",
      g.hidden,
      g.on(StructureSection, (r) => [r.package, r.path, r.start, r.partStart, r.ordinal]),
      g.on(Section, (r) => [r.package, r.path, r.start, r.part, r.ordinal]),
    ),
    g.inclusion(
      "in_StructureSection_154",
      g.hidden,
      g.on(StructureSection, (r) => [r.package, r.path, r.part, g.pred(r.ordinal)]),
      g.on(StructureSection, (r) => [r.package, r.path, r.part, r.ordinal]),
    ),
    g.key(
      "key_StructureSection_155",
      g.hidden,
      g.on(StructureSection, (r) => [r.package, r.path, r.start]),
    ),
    g.inclusion(
      "in_StructureAttribute_156",
      g.hidden,
      g.on(
        g.select(StructureAttribute, (r) => g.eq(r.scopeKind, ScopeKind.value.part)),
        (r) => [r.package, r.path, r.start, r.scopeKind],
      ),
      g.on(StructurePart, (r) => [r.package, r.path, r.start, r.scopeKind]),
    ),
    g.inclusion(
      "in_StructureAttribute_157",
      g.hidden,
      g.on(
        g.select(StructureAttribute, (r) => g.eq(r.scopeKind, ScopeKind.value.section)),
        (r) => [r.package, r.path, r.start, r.scopeKind],
      ),
      g.on(StructureSection, (r) => [r.package, r.path, r.start, r.scopeKind]),
    ),
    g.inclusion(
      "in_StructureAttribute_158",
      g.hidden,
      g.on(
        g.select(StructureAttribute, (r) => g.eq(r.scopeKind, ScopeKind.value.member)),
        (r) => [r.package, r.path, r.start, r.scopeKind],
      ),
      g.on(StructureItemRef, (r) => [r.package, r.path, r.start, r.scopeKind]),
    ),
    g.tupleConstraint(
      "StructureAttribute_Structure_attribute_of_its_element",
      g.hidden,
      StructureAttribute,
      (r) =>
        g.or(
          g.and(
            g.eq(r.scopeKind, ScopeKind.value.part),
            g.ne(r.name, StructureAttributeName.value.title),
            g.ne(r.name, StructureAttributeName.value.href),
          ),
          g.and(
            g.eq(r.scopeKind, ScopeKind.value.member),
            g.eq(r.name, StructureAttributeName.value.href),
          ),
          g.and(
            g.eq(r.scopeKind, ScopeKind.value.section),
            g.or(
              g.eq(r.name, StructureAttributeName.value.identifier),
              g.eq(r.name, StructureAttributeName.value.title),
            ),
          ),
        ),
    ),
    g.inclusion(
      "in_StructureSection_160",
      g.hidden,
      g.on(StructureSection, (r) => [r.package, r.path, r.start, r.scopeKind]),
      g.on(Scope, (r) => [r.package, r.path, r.start, r.scopeKind]),
    ),
    g.inclusion(
      "in_StructureItemRef_161",
      g.hidden,
      g.on(StructureItemRef, (r) => [r.package, r.path, r.part, r.section]),
      g.on(StructureSection, (r) => [r.package, r.path, r.part, r.ordinal]),
    ),
    g.key(
      "key_StructureItemRef_162",
      g.hidden,
      g.on(StructureItemRef, (r) => [r.package, r.path, r.part, r.section, r.place]),
    ),
    g.inclusion(
      "in_StructureItemRef_163",
      g.hidden,
      g.on(StructureItemRef, (r) => [r.package, r.path, r.part, r.section, g.pred(r.place)]),
      g.on(StructureItemRef, (r) => [r.package, r.path, r.part, r.section, r.place]),
    ),
    g.inclusion(
      "in_StructureNestedRef_164",
      g.hidden,
      g.on(StructureNestedRef, (r) => [r.package, r.path, r.start]),
      g.on(StructureItemRef, (r) => [r.package, r.path, r.start]),
    ),
    g.inclusion(
      "in_StructureRule_165",
      g.hidden,
      g.on(
        g.select(StructureRule, (r) => g.eq(r.ownerKind, ScopeKind.value.part)),
        (r) => [r.package, r.path, r.owner],
      ),
      g.on(StructurePart, (r) => [r.package, r.path, r.start]),
    ),
    g.inclusion(
      "in_StructureRule_166",
      g.hidden,
      g.on(
        g.select(StructureRule, (r) => g.eq(r.ownerKind, ScopeKind.value.section)),
        (r) => [r.package, r.path, r.owner],
      ),
      g.on(StructureSection, (r) => [r.package, r.path, r.start]),
    ),
    g.inclusion(
      "in_StructureRule_167",
      g.hidden,
      g.on(
        g.select(StructureRule, (r) => g.eq(r.ownerKind, ScopeKind.value.member)),
        (r) => [r.package, r.path, r.owner],
      ),
      g.on(StructureItemRef, (r) => [r.package, r.path, r.start]),
    ),
    g.inclusion(
      "in_StructureItemRef_168",
      g.hidden,
      g.on(StructureItemRef, (r) => [r.package, r.path, r.start, r.scopeKind]),
      g.on(Scope, (r) => [r.package, r.path, r.start, r.scopeKind]),
    ),
    g.inclusion(
      "in_StructureRule_169",
      g.hidden,
      g.on(StructureRule, (r) => [r.package, r.path, r.owner, r.rule, g.pred(r.place)]),
      g.on(StructureRule, (r) => [r.package, r.path, r.owner, r.rule, r.place]),
    ),
    g.inclusion(
      "in_StructureOutcome_170",
      g.hidden,
      g.on(StructureOutcome, (r) => [r.package, r.path, g.pred(r.place)]),
      g.on(StructureOutcome, (r) => [r.package, r.path, r.place]),
    ),
  ],
  "Test item ref": [
    g.key(
      "key_ReferenceTarget_171",
      g.hidden,
      g.on(ReferenceTarget, (r) => [r.package, r.path, r.start, r.name, r.kind, r.identifier]),
    ),
    g.inclusion(
      "in_StructureItemRef_172",
      g.hidden,
      g.on(StructureItemRef, (r) => [r.package, r.path, r.start, r.name, r.kind, r.identifier]),
      g.on(ReferenceTarget, (r) => [r.package, r.path, r.start, r.name, r.kind, r.identifier]),
    ),
    g.inclusion(
      "in_ReferenceTarget_173",
      g.hidden,
      g.on(
        g.select(ReferenceTarget, (r) => g.eq(r.kind, DocumentRoot.value.item)),
        (r) => [r.package, r.path, r.start, r.name, r.identifier],
      ),
      g.on(StructureItemRef, (r) => [r.package, r.path, r.start, r.name, r.identifier]),
    ),
  ],
  "Feedback text": [
    g.inclusion(
      "in_Feedback_179",
      g.hidden,
      g.on(Feedback, (r) => [r.textDigest]),
      g.on(FeedbackText, (r) => [r.digest]),
    ),
  ],
  "Feedback of a question": [
    g.key(
      "key_FeedbackQuestion_180",
      g.hidden,
      g.on(FeedbackQuestion, (r) => [r.identifier, r.ordinal]),
    ),
    g.inclusion(
      "in_FeedbackQuestion_181",
      g.hidden,
      g.on(FeedbackQuestion, (r) => [r.identifier, r.ordinal, r.type]),
      g.on(
        g.select(Feedback, (r) => g.eq(r.hasQuestion, true)),
        (r) => [r.identifier, r.ordinal, r.type],
      ),
    ),
    g.inclusion(
      "in_Feedback_182",
      g.hidden,
      g.on(
        g.select(Feedback, (r) => g.eq(r.hasQuestion, true)),
        (r) => [r.identifier, r.ordinal],
      ),
      g.on(FeedbackQuestion, (r) => [r.identifier, r.ordinal]),
    ),
  ],
  "Feedback withdrawn": [
    g.inclusion(
      "in_FeedbackWithdrawn_183",
      g.hidden,
      g.on(FeedbackWithdrawn, (r) => [r.identifier, r.ordinal]),
      g.on(Feedback, (r) => [r.identifier, r.ordinal]),
    ),
    g.inclusion(
      "in_FeedbackQuestionWithdrawn_184",
      g.hidden,
      g.on(FeedbackQuestionWithdrawn, (r) => [r.questionId, r.identifier, r.ordinal]),
      g.on(FeedbackQuestion, (r) => [r.questionId, r.identifier, r.ordinal]),
    ),
    g.inclusion(
      "in_FeedbackQuestionWithdrawn_185",
      g.hidden,
      g.on(FeedbackQuestionWithdrawn, (r) => [r.identifier, r.ordinal]),
      g.on(FeedbackWithdrawn, (r) => [r.identifier, r.ordinal]),
    ),
  ],
} satisfies { readonly [L in keyof typeof documentLaws]?: ReadonlyArray<g.Constraint> };
