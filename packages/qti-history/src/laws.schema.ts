/**
 * The laws of Timeback's stored level (`TimebackStored`, `#qti-history/schema.schema.ts`) over
 * stored fields: the catalog of law names with where each comes from, and each law's constraints.
 *
 * @module
 */

import * as gSchema from "@bjornpagen/grizzle/schema";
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
      "a stored text's media and reference slots are one sequence in text order, so no two overlap by construction; each slot's fill is exactly one row of its kind's relation",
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
  "Above the floor": [
    gSchema.tupleConstraint("RevisionFloor_Floor_of_the_store", gSchema.hidden, RevisionFloor, (r) =>
      gSchema.and(gSchema.eq(r.source, ChangeSource.value.store), gSchema.lt(r.floor, 9223372036854775807n)),
    ),
    gSchema.inclusion(
      "in_DocumentChange_21",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(DocumentChange, (r) => gSchema.eq(r.source, ChangeSource.value.store)),
        (r) => [r.source, r.floor],
      ),
      gSchema.on(RevisionFloor, (r) => [r.source, r.floor]),
    ),
    gSchema.tupleConstraint("DocumentChange_Loaded_at_no_floor", gSchema.hidden, DocumentChange, (r) =>
      gSchema.or(gSchema.eq(r.source, ChangeSource.value.store), gSchema.eq(r.floor, 0n)),
    ),
    gSchema.tupleConstraint("ChangeRevision_Revision_above_its_floor", gSchema.hidden, ChangeRevision, (r) =>
      gSchema.or(gSchema.eq(r.source, ChangeSource.value.timeback), gSchema.gt(r.revision, r.floor)),
    ),
  ],
  "Bundle once": [
    gSchema.inclusion(
      "in_VersionDocument_46",
      gSchema.hidden,
      gSchema.on(VersionDocument, (r) => [r.package]),
      gSchema.on(Package, (r) => [r.package]),
    ),
  ],
  "Change step": [
    gSchema.tupleConstraint("DocumentChange_First_change_creates", gSchema.hidden, DocumentChange, (r) =>
      gSchema.or(
        gSchema.gt(r.seq, 0n),
        gSchema.and(
          gSchema.eq(r.metadataSeq, 0n),
          gSchema.eq(r.ownerSeq, 0n),
          gSchema.eq(r.toolsSeq, 0n),
          gSchema.or(
            gSchema.eq(r.source, ChangeSource.value.timeback),
            gSchema.and(gSchema.eq(r.standing, Standing.value.live), gSchema.eq(r.createdAt, r.updatedAt)),
          ),
        ),
      ),
    ),
  ],
  "Changes gapless": [
    gSchema.inclusion(
      "in_DocumentChange_15",
      gSchema.hidden,
      gSchema.on(DocumentChange, (r) => [r.kind, r.identifier]),
      gSchema.on(DocumentKey, (r) => [r.kind, r.identifier]),
    ),
    gSchema.key(
      "key_DocumentChange_16",
      gSchema.hidden,
      gSchema.on(DocumentChange, (r) => [r.kind, r.identifier, r.seq]),
    ),
    gSchema.inclusion(
      "in_DocumentChange_17",
      gSchema.hidden,
      gSchema.on(DocumentChange, (r) => [r.kind, r.identifier, gSchema.pred(r.seq)]),
      gSchema.on(DocumentChange, (r) => [r.kind, r.identifier, r.seq]),
    ),
  ],
  "Choice rename": [
    gSchema.key(
      "key_ChoiceRename_65",
      gSchema.hidden,
      gSchema.on(ChoiceRename, (r) => [r.identifier, r.kind, r.number, r.place]),
    ),
    gSchema.inclusion(
      "in_ChoiceRename_66",
      gSchema.hidden,
      gSchema.on(ChoiceRename, (r) => [r.identifier, r.kind, r.number, gSchema.pred(r.place)]),
      gSchema.on(ChoiceRename, (r) => [r.identifier, r.kind, r.number, r.place]),
    ),
    gSchema.tupleConstraint("ChoiceRename_Rename_place_within", gSchema.hidden, ChoiceRename, (r) =>
      gSchema.lt(r.place, r.renames),
    ),
    gSchema.inclusion(
      "in_ChoiceRename_68",
      gSchema.hidden,
      gSchema.on(ChoiceRename, (r) => [r.identifier, r.kind, r.number, r.renames]),
      gSchema.on(VersionDocument, (r) => [r.identifier, r.kind, r.number, r.renames]),
    ),
    gSchema.inclusion(
      "in_VersionDocument_69",
      gSchema.hidden,
      gSchema.on(VersionDocument, (r) => [r.identifier, r.kind, r.number, gSchema.pred(r.renames)]),
      gSchema.on(ChoiceRename, (r) => [r.identifier, r.kind, r.number, r.place]),
    ),
    gSchema.inclusion(
      "in_ChoiceRename_70",
      gSchema.hidden,
      gSchema.on(ChoiceRename, (r) => [r.kind, r.identifier, r.number]),
      gSchema.on(
        gSchema.select(VersionDocument, (r) => gSchema.eq(r.kind, DocumentRoot.value.item)),
        (r) => [r.kind, r.identifier, r.number],
      ),
    ),
    gSchema.key(
      "key_ChoiceRename_71",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(ChoiceRename, (r) => gSchema.eq(r.forward, true)),
        (r) => [r.kind, r.identifier, r.number, r.response, r.set, r.old],
      ),
    ),
    gSchema.tupleConstraint("ChoiceRename_Choice_rename_renames", gSchema.hidden, ChoiceRename, (r) =>
      gSchema.ne(r.old, r.fresh),
    ),
    gSchema.tupleConstraint("ChoiceRename_Two_set_rename_is_a_pair", gSchema.hidden, ChoiceRename, (r) =>
      gSchema.or(gSchema.eq(r.set, ChoiceSet.value.only), gSchema.eq(r.shape, ChoiceShape.value.pair)),
    ),
    gSchema.inclusion(
      "in_ChoiceRename_74",
      gSchema.hidden,
      gSchema.on(ChoiceRename, (r) => [r.kind, r.identifier, r.number, r.response, r.shape]),
      gSchema.on(ResponseShape, (r) => [r.kind, r.identifier, r.number, r.response, r.shape]),
    ),
  ],
  "Content JSON": [
    gSchema.inclusion(
      "in_VersionJson_123",
      gSchema.hidden,
      gSchema.on(VersionJson, (r) => [r.contentDigest]),
      gSchema.on(ContentJson, (r) => [r.contentDigest]),
    ),
    gSchema.inclusion(
      "in_VersionJson_124",
      gSchema.hidden,
      gSchema.on(VersionJson, (r) => [r.kind, r.identifier, r.number]),
      gSchema.on(VersionDocument, (r) => [r.kind, r.identifier, r.number]),
    ),
    gSchema.tupleConstraint("ContentJson_Content_json_one_source_slot", gSchema.hidden, ContentJson, (r) =>
      gSchema.le(r.xmlSlots, 1n),
    ),
    gSchema.inclusion(
      "in_ContentJson_126",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(ContentJson, (r) => gSchema.eq(r.xmlSlots, 1n)),
        (r) => [r.contentDigest],
      ),
      gSchema.on(ContentRawXml, (r) => [r.contentDigest]),
    ),
    gSchema.inclusion(
      "in_ContentRawXml_127",
      gSchema.hidden,
      gSchema.on(ContentRawXml, (r) => [r.contentDigest]),
      gSchema.on(
        gSchema.select(ContentJson, (r) => gSchema.eq(r.xmlSlots, 1n)),
        (r) => [r.contentDigest],
      ),
    ),
    gSchema.inclusion(
      "in_ContentRawXml_135",
      gSchema.hidden,
      gSchema.on(ContentRawXml, (r) => [r.contentDigest, r.place]),
      gSchema.on(
        gSchema.select(JsonSlot, (r) => gSchema.eq(r.fill, SlotFill.value.xml)),
        (r) => [r.contentDigest, r.place],
      ),
    ),
    gSchema.inclusion(
      "in_JsonSlot_136",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(JsonSlot, (r) => gSchema.eq(r.fill, SlotFill.value.xml)),
        (r) => [r.contentDigest, r.place],
      ),
      gSchema.on(ContentRawXml, (r) => [r.contentDigest, r.place]),
    ),
    gSchema.tupleConstraint("JsonSlot_Json_xml_slot_is_a_value", gSchema.hidden, JsonSlot, (r) =>
      gSchema.and(
        gSchema.or(
          gSchema.ne(r.fill, SlotFill.value.xml),
          gSchema.and(
            gSchema.eq(r.encoding, SlotEncoding.value.jsonValue),
            gSchema.eq(r.to, gSchema.add(r.from, sourceXmlSlotOctets)),
          ),
        ),
        gSchema.or(gSchema.eq(r.fill, SlotFill.value.xml), gSchema.eq(r.encoding, SlotEncoding.value.jsonString)),
      ),
    ),
  ],
  "Created after the load": [
    gSchema.tupleConstraint("DocumentKey_Created_after_the_load", gSchema.hidden, DocumentKey, (r) =>
      gSchema.or(gSchema.eq(r.ordinalFloor, 0n), gSchema.gt(r.ordinal, r.ordinalFloor)),
    ),
    gSchema.key(
      "key_RevisionFloor_26",
      gSchema.hidden,
      gSchema.on(RevisionFloor, (r) => [r.ordinal]),
    ),
    gSchema.inclusion(
      "in_DocumentKey_27",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(DocumentKey, (r) => gSchema.gt(r.ordinalFloor, 0n)),
        (r) => [r.ordinalFloor],
      ),
      gSchema.on(RevisionFloor, (r) => [r.ordinal]),
    ),
    gSchema.tupleConstraint("Feedback_Feedback_created_after_the_load", gSchema.hidden, Feedback, (r) =>
      gSchema.or(gSchema.eq(r.ordinalFloor, 0n), gSchema.gt(r.ordinal, r.ordinalFloor)),
    ),
    gSchema.key(
      "key_RevisionFloor_177",
      gSchema.hidden,
      gSchema.on(RevisionFloor, (r) => [r.feedbackOrdinal]),
    ),
    gSchema.inclusion(
      "in_Feedback_178",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(Feedback, (r) => gSchema.gt(r.ordinalFloor, 0n)),
        (r) => [r.ordinalFloor],
      ),
      gSchema.on(RevisionFloor, (r) => [r.feedbackOrdinal]),
    ),
  ],
  "Current change": [
    gSchema.inclusion(
      "in_DocumentKey_14",
      gSchema.hidden,
      gSchema.on(DocumentKey, (r) => [r.kind, r.identifier]),
      gSchema.on(DocumentChange, (r) => [r.kind, r.identifier]),
    ),
  ],
  "Current version kept": [
    gSchema.inclusion(
      "in_DocumentChange_36",
      gSchema.hidden,
      gSchema.on(DocumentChange, (r) => [r.kind, r.identifier, r.version]),
      gSchema.on(VersionDocument, (r) => [r.kind, r.identifier, r.number]),
    ),
  ],
  "Document key": [
    gSchema.key(
      "key_DocumentKey_13",
      gSchema.hidden,
      gSchema.on(DocumentKey, (r) => [r.kind, r.name]),
    ),
  ],
  "Document of its kind": [
    gSchema.inclusion(
      "in_VersionDocument_44",
      gSchema.hidden,
      gSchema.on(VersionDocument, (r) => [r.kind, r.identifier, r.name]),
      gSchema.on(DocumentKey, (r) => [r.kind, r.identifier, r.name]),
    ),
    gSchema.inclusion(
      "in_VersionDocument_45",
      gSchema.hidden,
      gSchema.on(VersionDocument, (r) => [r.package, r.path, r.kind, r.name, r.digest, r.extractor]),
      gSchema.on(Document, (r) => [r.package, r.path, r.root, r.identifier, r.digest, r.extractor]),
    ),
  ],
  "Fact of a change": [
    gSchema.tupleConstraint("DocumentChange_Tools_of_a_test", gSchema.hidden, DocumentChange, (r) =>
      gSchema.or(
        gSchema.eq(r.kind, DocumentRoot.value.test),
        gSchema.and(gSchema.eq(r.toolsSeq, 0n), gSchema.eq(r.hasTools, false)),
      ),
    ),
    gSchema.inclusion(
      "in_DocumentChange_47",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(DocumentChange, (r) => gSchema.and(gSchema.eq(r.hasOwner, true), gSchema.eq(r.ownerSeq, r.seq))),
        (r) => [r.kind, r.identifier, r.seq],
      ),
      gSchema.on(DocumentOwner, (r) => [r.kind, r.identifier, r.seq]),
    ),
    gSchema.inclusion(
      "in_DocumentOwner_48",
      gSchema.hidden,
      gSchema.on(DocumentOwner, (r) => [r.kind, r.identifier, r.seq]),
      gSchema.on(
        gSchema.select(DocumentChange, (r) => gSchema.and(gSchema.eq(r.hasOwner, true), gSchema.eq(r.ownerSeq, r.seq))),
        (r) => [r.kind, r.identifier, r.seq],
      ),
    ),
    gSchema.inclusion(
      "in_DocumentChange_49",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(DocumentChange, (r) =>
          gSchema.and(gSchema.eq(r.hasMetadata, true), gSchema.eq(r.metadataSeq, r.seq)),
        ),
        (r) => [r.kind, r.identifier, r.seq],
      ),
      gSchema.on(DocumentMetadata, (r) => [r.kind, r.identifier, r.seq]),
    ),
    gSchema.inclusion(
      "in_DocumentMetadata_50",
      gSchema.hidden,
      gSchema.on(DocumentMetadata, (r) => [r.kind, r.identifier, r.seq]),
      gSchema.on(
        gSchema.select(DocumentChange, (r) =>
          gSchema.and(gSchema.eq(r.hasMetadata, true), gSchema.eq(r.metadataSeq, r.seq)),
        ),
        (r) => [r.kind, r.identifier, r.seq],
      ),
    ),
    gSchema.inclusion(
      "in_DocumentChange_51",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(DocumentChange, (r) => gSchema.and(gSchema.eq(r.hasTools, true), gSchema.eq(r.toolsSeq, r.seq))),
        (r) => [r.kind, r.identifier, r.seq],
      ),
      gSchema.on(TestTools, (r) => [r.kind, r.identifier, r.seq]),
    ),
    gSchema.inclusion(
      "in_TestTools_52",
      gSchema.hidden,
      gSchema.on(TestTools, (r) => [r.kind, r.identifier, r.seq]),
      gSchema.on(
        gSchema.select(DocumentChange, (r) => gSchema.and(gSchema.eq(r.hasTools, true), gSchema.eq(r.toolsSeq, r.seq))),
        (r) => [r.kind, r.identifier, r.seq],
      ),
    ),
    gSchema.key(
      "key_TestTool_53",
      gSchema.hidden,
      gSchema.on(TestTool, (r) => [r.identifier, r.kind, r.seq, r.place]),
    ),
    gSchema.inclusion(
      "in_TestTool_54",
      gSchema.hidden,
      gSchema.on(TestTool, (r) => [r.identifier, r.kind, r.seq, gSchema.pred(r.place)]),
      gSchema.on(TestTool, (r) => [r.identifier, r.kind, r.seq, r.place]),
    ),
    gSchema.tupleConstraint("TestTool_Tool_place_within", gSchema.hidden, TestTool, (r) =>
      gSchema.lt(r.place, r.tools),
    ),
    gSchema.inclusion(
      "in_TestTool_56",
      gSchema.hidden,
      gSchema.on(TestTool, (r) => [r.identifier, r.kind, r.seq, r.tools]),
      gSchema.on(TestTools, (r) => [r.identifier, r.kind, r.seq, r.tools]),
    ),
    gSchema.inclusion(
      "in_TestTools_57",
      gSchema.hidden,
      gSchema.on(TestTools, (r) => [r.identifier, r.kind, r.seq, gSchema.pred(r.tools)]),
      gSchema.on(TestTool, (r) => [r.identifier, r.kind, r.seq, r.place]),
    ),
    gSchema.tupleConstraint("TestTools_Tools_are_a_test_s", gSchema.hidden, TestTools, (r) =>
      gSchema.eq(r.kind, DocumentRoot.value.test),
    ),
    gSchema.tupleConstraint("MetadataString_Root_string_has_no_path", gSchema.hidden, MetadataString, (r) =>
      gSchema.or(gSchema.gt(r.depth, 0n), gSchema.eq(r.path, "")),
    ),
    gSchema.key(
      "key_MetadataString_60",
      gSchema.hidden,
      gSchema.on(MetadataString, (r) => [r.identifier, r.kind, r.seq, r.place]),
    ),
    gSchema.inclusion(
      "in_MetadataString_61",
      gSchema.hidden,
      gSchema.on(MetadataString, (r) => [r.identifier, r.kind, r.seq, gSchema.pred(r.place)]),
      gSchema.on(MetadataString, (r) => [r.identifier, r.kind, r.seq, r.place]),
    ),
    gSchema.tupleConstraint("MetadataString_String_place_within", gSchema.hidden, MetadataString, (r) =>
      gSchema.lt(r.place, r.strings),
    ),
    gSchema.inclusion(
      "in_MetadataString_63",
      gSchema.hidden,
      gSchema.on(MetadataString, (r) => [r.identifier, r.kind, r.seq, r.strings]),
      gSchema.on(DocumentMetadata, (r) => [r.identifier, r.kind, r.seq, r.strings]),
    ),
    gSchema.inclusion(
      "in_DocumentMetadata_64",
      gSchema.hidden,
      gSchema.on(DocumentMetadata, (r) => [r.identifier, r.kind, r.seq, gSchema.pred(r.strings)]),
      gSchema.on(MetadataString, (r) => [r.identifier, r.kind, r.seq, r.place]),
    ),
  ],
  "Facts of a list": [
    gSchema.inclusion(
      "in_VersionDocument_3",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(VersionDocument, (r) => gSchema.eq(r.kind, DocumentRoot.value.item)),
        (r) => [r.kind, r.identifier, r.number],
      ),
      gSchema.on(VersionItemType, (r) => [r.kind, r.identifier, r.number]),
    ),
    gSchema.inclusion(
      "in_VersionItemType_4",
      gSchema.hidden,
      gSchema.on(VersionItemType, (r) => [r.kind, r.identifier, r.number]),
      gSchema.on(
        gSchema.select(VersionDocument, (r) => gSchema.eq(r.kind, DocumentRoot.value.item)),
        (r) => [r.kind, r.identifier, r.number],
      ),
    ),
    gSchema.inclusion(
      "in_VersionDocument_5",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(VersionDocument, (r) => gSchema.eq(r.kind, DocumentRoot.value.test)),
        (r) => [r.kind, r.identifier, r.number],
      ),
      gSchema.on(VersionItemCount, (r) => [r.kind, r.identifier, r.number]),
    ),
    gSchema.inclusion(
      "in_VersionItemCount_6",
      gSchema.hidden,
      gSchema.on(VersionItemCount, (r) => [r.kind, r.identifier, r.number]),
      gSchema.on(
        gSchema.select(VersionDocument, (r) => gSchema.eq(r.kind, DocumentRoot.value.test)),
        (r) => [r.kind, r.identifier, r.number],
      ),
    ),
    gSchema.inclusion(
      "in_VersionTestMode_7",
      gSchema.hidden,
      gSchema.on(VersionTestMode, (r) => [r.kind, r.identifier, r.number]),
      gSchema.on(
        gSchema.select(VersionDocument, (r) => gSchema.eq(r.kind, DocumentRoot.value.test)),
        (r) => [r.kind, r.identifier, r.number],
      ),
    ),
    gSchema.inclusion(
      "in_VersionPrompt_8",
      gSchema.hidden,
      gSchema.on(VersionPrompt, (r) => [r.kind, r.identifier, r.number]),
      gSchema.on(
        gSchema.select(VersionDocument, (r) => gSchema.eq(r.kind, DocumentRoot.value.item)),
        (r) => [r.kind, r.identifier, r.number],
      ),
    ),
    gSchema.tupleConstraint("MetadataFacet_Facet_of_a_test", gSchema.hidden, MetadataFacet, (r) =>
      gSchema.eq(r.kind, DocumentRoot.value.test),
    ),
    gSchema.inclusion(
      "in_MetadataFacet_10",
      gSchema.hidden,
      gSchema.on(MetadataFacet, (r) => [r.kind, r.identifier, r.seq]),
      gSchema.on(
        gSchema.select(DocumentChange, (r) => gSchema.eq(r.metadataSeq, r.seq)),
        (r) => [r.kind, r.identifier, r.seq],
      ),
    ),
  ],
  "Feedback of a question": [
    gSchema.key(
      "key_FeedbackQuestion_180",
      gSchema.hidden,
      gSchema.on(FeedbackQuestion, (r) => [r.identifier, r.ordinal]),
    ),
    gSchema.inclusion(
      "in_FeedbackQuestion_181",
      gSchema.hidden,
      gSchema.on(FeedbackQuestion, (r) => [r.identifier, r.ordinal, r.type]),
      gSchema.on(
        gSchema.select(Feedback, (r) => gSchema.eq(r.hasQuestion, true)),
        (r) => [r.identifier, r.ordinal, r.type],
      ),
    ),
    gSchema.inclusion(
      "in_Feedback_182",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(Feedback, (r) => gSchema.eq(r.hasQuestion, true)),
        (r) => [r.identifier, r.ordinal],
      ),
      gSchema.on(FeedbackQuestion, (r) => [r.identifier, r.ordinal]),
    ),
  ],
  "Feedback text": [
    gSchema.inclusion(
      "in_Feedback_179",
      gSchema.hidden,
      gSchema.on(Feedback, (r) => [r.textDigest]),
      gSchema.on(FeedbackText, (r) => [r.digest]),
    ),
  ],
  "Feedback withdrawn": [
    gSchema.inclusion(
      "in_FeedbackWithdrawn_183",
      gSchema.hidden,
      gSchema.on(FeedbackWithdrawn, (r) => [r.identifier, r.ordinal]),
      gSchema.on(Feedback, (r) => [r.identifier, r.ordinal]),
    ),
    gSchema.inclusion(
      "in_FeedbackQuestionWithdrawn_184",
      gSchema.hidden,
      gSchema.on(FeedbackQuestionWithdrawn, (r) => [r.questionId, r.identifier, r.ordinal]),
      gSchema.on(FeedbackQuestion, (r) => [r.questionId, r.identifier, r.ordinal]),
    ),
    gSchema.inclusion(
      "in_FeedbackQuestionWithdrawn_185",
      gSchema.hidden,
      gSchema.on(FeedbackQuestionWithdrawn, (r) => [r.identifier, r.ordinal]),
      gSchema.on(FeedbackWithdrawn, (r) => [r.identifier, r.ordinal]),
    ),
  ],
  "Gap rename": [
    gSchema.inclusion(
      "in_GapRename_85",
      gSchema.hidden,
      gSchema.on(GapRename, (r) => [r.kind, r.identifier, r.number]),
      gSchema.on(
        gSchema.select(VersionDocument, (r) => gSchema.eq(r.kind, DocumentRoot.value.item)),
        (r) => [r.kind, r.identifier, r.number],
      ),
    ),
    gSchema.inclusion(
      "in_GapRename_86",
      gSchema.hidden,
      gSchema.on(GapRename, (r) => [r.kind, r.identifier, r.number, r.response, r.gap, gSchema.pred(r.place)]),
      gSchema.on(GapRename, (r) => [r.kind, r.identifier, r.number, r.response, r.gap, r.place]),
    ),
    gSchema.tupleConstraint("GapRename_Gap_rename_first_keeps", gSchema.hidden, GapRename, (r) =>
      gSchema.or(gSchema.gt(r.place, 0n), gSchema.eq(r.copy, r.gap)),
    ),
  ],
  "Listing of a version": [
    gSchema.inclusion(
      "in_VersionListing_11",
      gSchema.hidden,
      gSchema.on(VersionListing, (r) => [r.kind, r.identifier, r.number]),
      gSchema.on(VersionDocument, (r) => [r.kind, r.identifier, r.number]),
    ),
    gSchema.inclusion(
      "in_VersionDocument_12",
      gSchema.hidden,
      gSchema.on(VersionDocument, (r) => [r.kind, r.identifier, r.number]),
      gSchema.on(VersionListing, (r) => [r.kind, r.identifier, r.number]),
    ),
  ],
  "Media absent": [
    gSchema.inclusion(
      "in_MediaAbsent_113",
      gSchema.hidden,
      gSchema.on(MediaAbsent, (r) => [r.urlDigest]),
      gSchema.on(
        gSchema.select(MediaAddress, (r) => gSchema.eq(r.verdict, MediaVerdict.value.absent)),
        (r) => [r.urlDigest],
      ),
    ),
    gSchema.inclusion(
      "in_MediaAddress_114",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(MediaAddress, (r) => gSchema.eq(r.verdict, MediaVerdict.value.absent)),
        (r) => [r.urlDigest],
      ),
      gSchema.on(MediaAbsent, (r) => [r.urlDigest]),
    ),
  ],
  "Media address": [
    gSchema.inclusion(
      "in_MediaUrl_108",
      gSchema.hidden,
      gSchema.on(MediaUrl, (r) => [r.urlDigest]),
      gSchema.on(
        gSchema.select(MediaAddress, (r) => gSchema.eq(r.verdict, MediaVerdict.value.file)),
        (r) => [r.urlDigest],
      ),
    ),
    gSchema.inclusion(
      "in_MediaAddress_109",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(MediaAddress, (r) => gSchema.eq(r.verdict, MediaVerdict.value.file)),
        (r) => [r.urlDigest],
      ),
      gSchema.on(MediaUrl, (r) => [r.urlDigest]),
    ),
  ],
  "Media content name": [
    gSchema.inclusion(
      "in_MediaContentName_110",
      gSchema.hidden,
      gSchema.on(MediaContentName, (r) => [r.urlDigest]),
      gSchema.on(MediaAddress, (r) => [r.urlDigest]),
    ),
    gSchema.key(
      "key_MediaContentName_111",
      gSchema.hidden,
      gSchema.on(MediaContentName, (r) => [r.contentName, r.urlDigest]),
    ),
  ],
  "Media slot": [
    gSchema.key(
      "key_SourceSlot_118",
      gSchema.hidden,
      gSchema.on(SourceSlot, (r) => [r.source, r.place, r.to]),
    ),
    gSchema.inclusion(
      "in_SourceSlot_119",
      gSchema.hidden,
      gSchema.on(SourceSlot, (r) => [r.source, gSchema.pred(r.place), r.after]),
      gSchema.on(SourceSlot, (r) => [r.source, r.place, r.to]),
    ),
    gSchema.tupleConstraint("SourceSlot_Source_slot_within", gSchema.hidden, SourceSlot, (r) =>
      gSchema.and(
        gSchema.le(r.after, r.from),
        gSchema.lt(r.from, r.to),
        gSchema.le(r.to, r.octets),
        gSchema.lt(r.place, r.slots),
        gSchema.or(gSchema.gt(r.place, 0n), gSchema.eq(r.after, 0n)),
        gSchema.eq(r.encoding, SlotEncoding.value.xmlAttribute),
      ),
    ),
    gSchema.inclusion(
      "SourceSlot_in_SourceBytes",
      gSchema.hidden,
      gSchema.on(SourceSlot, (r) => [r.source, r.octets, r.slots]),
      gSchema.on(SourceBytes, (r) => [r.source, r.octets, r.slots]),
    ),
    gSchema.inclusion(
      "SourceBytes_in_SourceSlot",
      gSchema.hidden,
      gSchema.on(SourceBytes, (r) => [r.source, gSchema.pred(r.slots)]),
      gSchema.on(SourceSlot, (r) => [r.source, r.place]),
    ),
    gSchema.key(
      "key_BodySlot_138",
      gSchema.hidden,
      gSchema.on(BodySlot, (r) => [r.bodyDigest, r.place, r.to]),
    ),
    gSchema.inclusion(
      "in_BodySlot_139",
      gSchema.hidden,
      gSchema.on(BodySlot, (r) => [r.bodyDigest, gSchema.pred(r.place), r.after]),
      gSchema.on(BodySlot, (r) => [r.bodyDigest, r.place, r.to]),
    ),
    gSchema.tupleConstraint("BodySlot_Body_slot_within", gSchema.hidden, BodySlot, (r) =>
      gSchema.and(
        gSchema.le(r.after, r.from),
        gSchema.lt(r.from, r.to),
        gSchema.le(r.to, r.octets),
        gSchema.lt(r.place, r.slots),
        gSchema.or(gSchema.gt(r.place, 0n), gSchema.eq(r.after, 0n)),
        gSchema.eq(r.encoding, SlotEncoding.value.jsonString),
      ),
    ),
    gSchema.inclusion(
      "in_BodySlot_141",
      gSchema.hidden,
      gSchema.on(BodySlot, (r) => [r.bodyDigest, r.octets, r.slots]),
      gSchema.on(BodyContent, (r) => [r.bodyDigest, r.octets, r.slots]),
    ),
    gSchema.inclusion(
      "in_BodyContent_142",
      gSchema.hidden,
      gSchema.on(BodyContent, (r) => [r.bodyDigest, gSchema.pred(r.slots)]),
      gSchema.on(BodySlot, (r) => [r.bodyDigest, r.place]),
    ),
  ],
  "Module path": [
    gSchema.inclusion(
      "in_ModulePath_112",
      gSchema.hidden,
      gSchema.on(ModulePath, (r) => [r.configDigest]),
      gSchema.on(MediaFile, (r) => [r.mediaDigest]),
    ),
  ],
  "No PUT at another revision": [
    gSchema.tupleConstraint("PutAttempt_No_put_at_another_revision", gSchema.hidden, PutAttempt, (r) =>
      gSchema.ne(r.outcome, PutOutcome.value.mismatch),
    ),
  ],
  "No PUT of a missing key": [
    gSchema.tupleConstraint("PutAttempt_No_put_of_a_missing_key", gSchema.hidden, PutAttempt, (r) =>
      gSchema.ne(r.outcome, PutOutcome.value.missing),
    ),
  ],
  "No PUT the caller may not make": [
    gSchema.tupleConstraint("PutAttempt_No_put_the_caller_may_not_make", gSchema.hidden, PutAttempt, (r) =>
      gSchema.ne(r.outcome, PutOutcome.value.forbidden),
    ),
  ],
  "Raw XML kept": [
    gSchema.inclusion(
      "VersionRawXml_in_RawXmlBytes",
      gSchema.hidden,
      gSchema.on(VersionRawXml, (r) => [r.rawXmlDigest]),
      gSchema.on(RawXmlBytes, (r) => [r.rawXmlDigest]),
    ),
    gSchema.inclusion(
      "in_VersionRawXml_102",
      gSchema.hidden,
      gSchema.on(VersionRawXml, (r) => [r.kind, r.identifier, r.number]),
      gSchema.on(VersionDocument, (r) => [r.kind, r.identifier, r.number]),
    ),
  ],
  "Reference target": [
    gSchema.inclusion(
      "in_ReferenceTarget_95",
      gSchema.hidden,
      gSchema.on(ReferenceTarget, (r) => [r.package, r.path, r.start, r.name, r.refKind, r.scope]),
      gSchema.on(DocumentReference, (r) => [r.package, r.path, r.start, r.name, r.kind, r.scope]),
    ),
    gSchema.inclusion(
      "in_ReferenceTarget_96",
      gSchema.hidden,
      gSchema.on(ReferenceTarget, (r) => [r.refKind, r.kind]),
      gSchema.on(RefKindRoot, (r) => [r.kind, r.root]),
    ),
    gSchema.inclusion(
      "in_ReferenceTarget_97",
      gSchema.hidden,
      gSchema.on(ReferenceTarget, (r) => [r.package]),
      gSchema.on(Package, (r) => [r.package]),
    ),
  ],
  "Repair of a version": [
    gSchema.key(
      "key_VersionRepair_90",
      gSchema.hidden,
      gSchema.on(VersionRepair, (r) => [r.identifier, r.kind, r.number, r.place]),
    ),
    gSchema.inclusion(
      "in_VersionRepair_91",
      gSchema.hidden,
      gSchema.on(VersionRepair, (r) => [r.identifier, r.kind, r.number, gSchema.pred(r.place)]),
      gSchema.on(VersionRepair, (r) => [r.identifier, r.kind, r.number, r.place]),
    ),
    gSchema.tupleConstraint("VersionRepair_Repair_place_within", gSchema.hidden, VersionRepair, (r) =>
      gSchema.lt(r.place, r.repairs),
    ),
    gSchema.inclusion(
      "in_VersionRepair_93",
      gSchema.hidden,
      gSchema.on(VersionRepair, (r) => [r.identifier, r.kind, r.number, r.repairs]),
      gSchema.on(VersionDocument, (r) => [r.identifier, r.kind, r.number, r.repairs]),
    ),
    gSchema.inclusion(
      "in_VersionDocument_94",
      gSchema.hidden,
      gSchema.on(VersionDocument, (r) => [r.identifier, r.kind, r.number, gSchema.pred(r.repairs)]),
      gSchema.on(VersionRepair, (r) => [r.identifier, r.kind, r.number, r.place]),
    ),
  ],
  "Repaired at the store's revision": [
    gSchema.inclusion(
      "in_RepairedRevision_18",
      gSchema.hidden,
      gSchema.on(RepairedRevision, (r) => [r.kind, r.identifier, r.seq]),
      gSchema.on(ChangeRevision, (r) => [r.kind, r.identifier, r.seq]),
    ),
    gSchema.inclusion(
      "in_RepairedRevision_19",
      gSchema.hidden,
      gSchema.on(RepairedRevision, (r) => [r.kind, r.identifier, r.seq]),
      gSchema.on(
        gSchema.select(DocumentChange, (r) => gSchema.eq(r.source, ChangeSource.value.timeback)),
        (r) => [r.kind, r.identifier, r.seq],
      ),
    ),
  ],
  "Response rename": [
    gSchema.key(
      "key_ResponseRename_75",
      gSchema.hidden,
      gSchema.on(ResponseRename, (r) => [r.identifier, r.kind, r.number, r.place]),
    ),
    gSchema.inclusion(
      "in_ResponseRename_76",
      gSchema.hidden,
      gSchema.on(ResponseRename, (r) => [r.identifier, r.kind, r.number, gSchema.pred(r.place)]),
      gSchema.on(ResponseRename, (r) => [r.identifier, r.kind, r.number, r.place]),
    ),
    gSchema.tupleConstraint(
      "ResponseRename_Response_rename_place_within",
      gSchema.hidden,
      ResponseRename,
      (r) => gSchema.lt(r.place, r.renamedResponses),
    ),
    gSchema.inclusion(
      "in_ResponseRename_78",
      gSchema.hidden,
      gSchema.on(ResponseRename, (r) => [r.identifier, r.kind, r.number, r.renamedResponses]),
      gSchema.on(VersionDocument, (r) => [r.identifier, r.kind, r.number, r.renamedResponses]),
    ),
    gSchema.inclusion(
      "in_VersionDocument_79",
      gSchema.hidden,
      gSchema.on(VersionDocument, (r) => [r.identifier, r.kind, r.number, gSchema.pred(r.renamedResponses)]),
      gSchema.on(ResponseRename, (r) => [r.identifier, r.kind, r.number, r.place]),
    ),
    gSchema.inclusion(
      "in_ResponseRename_80",
      gSchema.hidden,
      gSchema.on(ResponseRename, (r) => [r.kind, r.identifier, r.number]),
      gSchema.on(
        gSchema.select(VersionDocument, (r) => gSchema.eq(r.kind, DocumentRoot.value.item)),
        (r) => [r.kind, r.identifier, r.number],
      ),
    ),
    gSchema.key(
      "key_ResponseRename_81",
      gSchema.hidden,
      gSchema.on(ResponseRename, (r) => [r.kind, r.identifier, r.number, r.old, r.copy]),
    ),
    gSchema.tupleConstraint("ResponseRename_Response_rename_renames", gSchema.hidden, ResponseRename, (r) =>
      gSchema.ne(r.old, r.fresh),
    ),
    gSchema.tupleConstraint("ResponseRename_Response_rename_one_target", gSchema.hidden, ResponseRename, (r) =>
      gSchema.or(gSchema.ne(r.renameKind, ResponseRenameKind.value.renamed), gSchema.eq(r.copy, 0n)),
    ),
    gSchema.inclusion(
      "in_ResponseRename_84",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(ResponseRename, (r) => gSchema.gt(r.copy, 0n)),
        (r) => [r.kind, r.identifier, r.number, r.old, r.renameKind],
      ),
      gSchema.on(
        gSchema.select(ResponseRename, (r) => gSchema.eq(r.copy, 0n)),
        (r) => [r.kind, r.identifier, r.number, r.old, r.renameKind],
      ),
    ),
  ],
  "Response shift": [
    gSchema.inclusion(
      "in_ResponseValueShift_88",
      gSchema.hidden,
      gSchema.on(ResponseValueShift, (r) => [r.kind, r.identifier, r.number]),
      gSchema.on(
        gSchema.select(VersionDocument, (r) => gSchema.eq(r.kind, DocumentRoot.value.item)),
        (r) => [r.kind, r.identifier, r.number],
      ),
    ),
    gSchema.tupleConstraint(
      "ResponseValueShift_Response_shift_moves",
      gSchema.hidden,
      ResponseValueShift,
      (r) => gSchema.ne(r.offset, 0n),
    ),
  ],
  "Revision of a change": [
    gSchema.inclusion(
      "in_ChangeRevision_30",
      gSchema.hidden,
      gSchema.on(ChangeRevision, (r) => [r.kind, r.identifier, r.seq, r.floor, r.source]),
      gSchema.on(DocumentChange, (r) => [r.kind, r.identifier, r.seq, r.floor, r.source]),
    ),
    gSchema.inclusion(
      "in_DocumentChange_31",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(DocumentChange, (r) => gSchema.eq(r.source, ChangeSource.value.store)),
        (r) => [r.kind, r.identifier, r.seq],
      ),
      gSchema.on(ChangeRevision, (r) => [r.kind, r.identifier, r.seq]),
    ),
  ],
  "Sent of a version": [
    gSchema.inclusion(
      "in_VersionDocument_1",
      gSchema.hidden,
      gSchema.on(VersionDocument, (r) => [r.kind, r.identifier, r.number]),
      gSchema.on(VersionSent, (r) => [r.kind, r.identifier, r.number]),
    ),
    gSchema.inclusion(
      "in_VersionSent_2",
      gSchema.hidden,
      gSchema.on(VersionSent, (r) => [r.kind, r.identifier, r.number]),
      gSchema.on(VersionDocument, (r) => [r.kind, r.identifier, r.number]),
    ),
  ],
  "Source kept": [
    gSchema.inclusion(
      "VersionDocument_in_SourceBytes",
      gSchema.hidden,
      gSchema.on(VersionDocument, (r) => [r.source]),
      gSchema.on(SourceBytes, (r) => [r.source]),
    ),
  ],
  "Test item ref": [
    gSchema.key(
      "key_ReferenceTarget_171",
      gSchema.hidden,
      gSchema.on(ReferenceTarget, (r) => [r.package, r.path, r.start, r.name, r.kind, r.identifier]),
    ),
    gSchema.inclusion(
      "in_StructureItemRef_172",
      gSchema.hidden,
      gSchema.on(StructureItemRef, (r) => [r.package, r.path, r.start, r.name, r.kind, r.identifier]),
      gSchema.on(ReferenceTarget, (r) => [r.package, r.path, r.start, r.name, r.kind, r.identifier]),
    ),
    gSchema.inclusion(
      "in_ReferenceTarget_173",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(ReferenceTarget, (r) => gSchema.eq(r.kind, DocumentRoot.value.item)),
        (r) => [r.package, r.path, r.start, r.name, r.identifier],
      ),
      gSchema.on(StructureItemRef, (r) => [r.package, r.path, r.start, r.name, r.identifier]),
    ),
  ],
  "Test structure": [
    gSchema.inclusion(
      "in_TestStructure_144",
      gSchema.hidden,
      gSchema.on(TestStructure, (r) => [r.package, r.path, r.root]),
      gSchema.on(Document, (r) => [r.package, r.path, r.root]),
    ),
    gSchema.inclusion(
      "in_VersionDocument_145",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(VersionDocument, (r) => gSchema.eq(r.kind, DocumentRoot.value.test)),
        (r) => [r.package, r.path],
      ),
      gSchema.on(TestStructure, (r) => [r.package, r.path]),
    ),
    gSchema.inclusion(
      "in_StructurePart_146",
      gSchema.hidden,
      gSchema.on(StructurePart, (r) => [r.package, r.path]),
      gSchema.on(TestStructure, (r) => [r.package, r.path]),
    ),
    gSchema.inclusion(
      "in_StructureOutcome_147",
      gSchema.hidden,
      gSchema.on(StructureOutcome, (r) => [r.package, r.path]),
      gSchema.on(TestStructure, (r) => [r.package, r.path]),
    ),
    gSchema.inclusion(
      "in_StructurePart_148",
      gSchema.hidden,
      gSchema.on(StructurePart, (r) => [r.package, r.path, gSchema.pred(r.part)]),
      gSchema.on(StructurePart, (r) => [r.package, r.path, r.part]),
    ),
    gSchema.key(
      "key_StructurePart_149",
      gSchema.hidden,
      gSchema.on(StructurePart, (r) => [r.package, r.path, r.start]),
    ),
    gSchema.inclusion(
      "in_StructurePart_150",
      gSchema.hidden,
      gSchema.on(StructurePart, (r) => [r.package, r.path, r.start, r.scopeKind]),
      gSchema.on(Scope, (r) => [r.package, r.path, r.start, r.scopeKind]),
    ),
    gSchema.inclusion(
      "in_StructurePart_151",
      gSchema.hidden,
      gSchema.on(StructurePart, (r) => [r.package, r.path, r.start, r.part]),
      gSchema.on(TestPart, (r) => [r.package, r.path, r.start, r.ordinal]),
    ),
    gSchema.inclusion(
      "in_StructureSection_152",
      gSchema.hidden,
      gSchema.on(StructureSection, (r) => [r.package, r.path, r.part, r.partStart]),
      gSchema.on(StructurePart, (r) => [r.package, r.path, r.part, r.start]),
    ),
    gSchema.inclusion(
      "in_StructureSection_153",
      gSchema.hidden,
      gSchema.on(StructureSection, (r) => [r.package, r.path, r.start, r.partStart, r.ordinal]),
      gSchema.on(Section, (r) => [r.package, r.path, r.start, r.part, r.ordinal]),
    ),
    gSchema.inclusion(
      "in_StructureSection_154",
      gSchema.hidden,
      gSchema.on(StructureSection, (r) => [r.package, r.path, r.part, gSchema.pred(r.ordinal)]),
      gSchema.on(StructureSection, (r) => [r.package, r.path, r.part, r.ordinal]),
    ),
    gSchema.key(
      "key_StructureSection_155",
      gSchema.hidden,
      gSchema.on(StructureSection, (r) => [r.package, r.path, r.start]),
    ),
    gSchema.inclusion(
      "in_StructureAttribute_156",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(StructureAttribute, (r) => gSchema.eq(r.scopeKind, ScopeKind.value.part)),
        (r) => [r.package, r.path, r.start, r.scopeKind],
      ),
      gSchema.on(StructurePart, (r) => [r.package, r.path, r.start, r.scopeKind]),
    ),
    gSchema.inclusion(
      "in_StructureAttribute_157",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(StructureAttribute, (r) => gSchema.eq(r.scopeKind, ScopeKind.value.section)),
        (r) => [r.package, r.path, r.start, r.scopeKind],
      ),
      gSchema.on(StructureSection, (r) => [r.package, r.path, r.start, r.scopeKind]),
    ),
    gSchema.inclusion(
      "in_StructureAttribute_158",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(StructureAttribute, (r) => gSchema.eq(r.scopeKind, ScopeKind.value.member)),
        (r) => [r.package, r.path, r.start, r.scopeKind],
      ),
      gSchema.on(StructureItemRef, (r) => [r.package, r.path, r.start, r.scopeKind]),
    ),
    gSchema.tupleConstraint(
      "StructureAttribute_Structure_attribute_of_its_element",
      gSchema.hidden,
      StructureAttribute,
      (r) =>
        gSchema.or(
          gSchema.and(
            gSchema.eq(r.scopeKind, ScopeKind.value.part),
            gSchema.ne(r.name, StructureAttributeName.value.title),
            gSchema.ne(r.name, StructureAttributeName.value.href),
          ),
          gSchema.and(
            gSchema.eq(r.scopeKind, ScopeKind.value.member),
            gSchema.eq(r.name, StructureAttributeName.value.href),
          ),
          gSchema.and(
            gSchema.eq(r.scopeKind, ScopeKind.value.section),
            gSchema.or(
              gSchema.eq(r.name, StructureAttributeName.value.identifier),
              gSchema.eq(r.name, StructureAttributeName.value.title),
            ),
          ),
        ),
    ),
    gSchema.inclusion(
      "in_StructureSection_160",
      gSchema.hidden,
      gSchema.on(StructureSection, (r) => [r.package, r.path, r.start, r.scopeKind]),
      gSchema.on(Scope, (r) => [r.package, r.path, r.start, r.scopeKind]),
    ),
    gSchema.inclusion(
      "in_StructureItemRef_161",
      gSchema.hidden,
      gSchema.on(StructureItemRef, (r) => [r.package, r.path, r.part, r.section]),
      gSchema.on(StructureSection, (r) => [r.package, r.path, r.part, r.ordinal]),
    ),
    gSchema.key(
      "key_StructureItemRef_162",
      gSchema.hidden,
      gSchema.on(StructureItemRef, (r) => [r.package, r.path, r.part, r.section, r.place]),
    ),
    gSchema.inclusion(
      "in_StructureItemRef_163",
      gSchema.hidden,
      gSchema.on(StructureItemRef, (r) => [r.package, r.path, r.part, r.section, gSchema.pred(r.place)]),
      gSchema.on(StructureItemRef, (r) => [r.package, r.path, r.part, r.section, r.place]),
    ),
    gSchema.inclusion(
      "in_StructureNestedRef_164",
      gSchema.hidden,
      gSchema.on(StructureNestedRef, (r) => [r.package, r.path, r.start]),
      gSchema.on(StructureItemRef, (r) => [r.package, r.path, r.start]),
    ),
    gSchema.inclusion(
      "in_StructureRule_165",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(StructureRule, (r) => gSchema.eq(r.ownerKind, ScopeKind.value.part)),
        (r) => [r.package, r.path, r.owner],
      ),
      gSchema.on(StructurePart, (r) => [r.package, r.path, r.start]),
    ),
    gSchema.inclusion(
      "in_StructureRule_166",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(StructureRule, (r) => gSchema.eq(r.ownerKind, ScopeKind.value.section)),
        (r) => [r.package, r.path, r.owner],
      ),
      gSchema.on(StructureSection, (r) => [r.package, r.path, r.start]),
    ),
    gSchema.inclusion(
      "in_StructureRule_167",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(StructureRule, (r) => gSchema.eq(r.ownerKind, ScopeKind.value.member)),
        (r) => [r.package, r.path, r.owner],
      ),
      gSchema.on(StructureItemRef, (r) => [r.package, r.path, r.start]),
    ),
    gSchema.inclusion(
      "in_StructureItemRef_168",
      gSchema.hidden,
      gSchema.on(StructureItemRef, (r) => [r.package, r.path, r.start, r.scopeKind]),
      gSchema.on(Scope, (r) => [r.package, r.path, r.start, r.scopeKind]),
    ),
    gSchema.inclusion(
      "in_StructureRule_169",
      gSchema.hidden,
      gSchema.on(StructureRule, (r) => [r.package, r.path, r.owner, r.rule, gSchema.pred(r.place)]),
      gSchema.on(StructureRule, (r) => [r.package, r.path, r.owner, r.rule, r.place]),
    ),
    gSchema.inclusion(
      "in_StructureOutcome_170",
      gSchema.hidden,
      gSchema.on(StructureOutcome, (r) => [r.package, r.path, gSchema.pred(r.place)]),
      gSchema.on(StructureOutcome, (r) => [r.package, r.path, r.place]),
    ),
  ],
  "Text slot": [
    gSchema.key(
      "key_JsonSlot_128",
      gSchema.hidden,
      gSchema.on(JsonSlot, (r) => [r.contentDigest, r.place, r.to]),
    ),
    gSchema.inclusion(
      "in_JsonSlot_129",
      gSchema.hidden,
      gSchema.on(JsonSlot, (r) => [r.contentDigest, gSchema.pred(r.place), r.after]),
      gSchema.on(JsonSlot, (r) => [r.contentDigest, r.place, r.to]),
    ),
    gSchema.tupleConstraint("JsonSlot_Json_slot_within", gSchema.hidden, JsonSlot, (r) =>
      gSchema.and(
        gSchema.le(r.after, r.from),
        gSchema.lt(r.from, r.to),
        gSchema.le(r.to, r.octets),
        gSchema.lt(r.place, r.slots),
        gSchema.or(gSchema.gt(r.place, 0n), gSchema.eq(r.after, 0n)),
      ),
    ),
    gSchema.inclusion(
      "in_JsonSlot_131",
      gSchema.hidden,
      gSchema.on(JsonSlot, (r) => [r.contentDigest, r.octets, r.slots]),
      gSchema.on(ContentJson, (r) => [r.contentDigest, r.octets, r.slots]),
    ),
    gSchema.inclusion(
      "in_ContentJson_132",
      gSchema.hidden,
      gSchema.on(ContentJson, (r) => [r.contentDigest, gSchema.pred(r.slots)]),
      gSchema.on(JsonSlot, (r) => [r.contentDigest, r.place]),
    ),
    gSchema.inclusion(
      "in_JsonSlotMedia_133",
      gSchema.hidden,
      gSchema.on(JsonSlotMedia, (r) => [r.contentDigest, r.place, r.fill]),
      gSchema.on(JsonSlot, (r) => [r.contentDigest, r.place, r.fill]),
    ),
    gSchema.inclusion(
      "in_JsonSlot_134",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(JsonSlot, (r) => gSchema.eq(r.fill, SlotFill.value.media)),
        (r) => [r.contentDigest, r.place],
      ),
      gSchema.on(JsonSlotMedia, (r) => [r.contentDigest, r.place]),
    ),
  ],
  Times: [
    gSchema.tupleConstraint("DocumentChange_Created_before_updated", gSchema.hidden, DocumentChange, (r) =>
      gSchema.or(
        gSchema.eq(r.source, ChangeSource.value.timeback),
        gSchema.le(gSchema.cast(gSchema.int8, r.createdAt), gSchema.cast(gSchema.int8, r.updatedAt)),
      ),
    ),
  ],
  "Times in milliseconds": [
    gSchema.tupleConstraint(
      "DocumentChange_Change_times_in_milliseconds",
      gSchema.hidden,
      DocumentChange,
      (r) => gSchema.and(gSchema.eq(gSchema.mod(r.createdAt, 1000n), 0n), gSchema.eq(gSchema.mod(r.updatedAt, 1000n), 0n)),
    ),
  ],
  "Title kept": [
    gSchema.inclusion(
      "in_VersionDocument_103",
      gSchema.hidden,
      gSchema.on(VersionDocument, (r) => [r.titleDigest]),
      gSchema.on(TitleBytes, (r) => [r.titleDigest]),
    ),
    gSchema.inclusion(
      "in_VersionDocument_104",
      gSchema.hidden,
      gSchema.on(VersionDocument, (r) => [r.rootTitleDigest]),
      gSchema.on(TitleBytes, (r) => [r.titleDigest]),
    ),
  ],
  "Version body": [
    gSchema.inclusion(
      "in_VersionJson_143",
      gSchema.hidden,
      gSchema.on(VersionJson, (r) => [r.bodyDigest]),
      gSchema.on(BodyContent, (r) => [r.bodyDigest]),
    ),
  ],
  "Version kind": [
    gSchema.inclusion(
      "in_DocumentVersion_40",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(DocumentVersion, (r) => gSchema.eq(r.content, VersionContent.value.kept)),
        (r) => [r.kind, r.identifier, r.number, r.seq],
      ),
      gSchema.on(VersionDocument, (r) => [r.kind, r.identifier, r.number, r.seq]),
    ),
    gSchema.inclusion(
      "in_VersionDocument_41",
      gSchema.hidden,
      gSchema.on(VersionDocument, (r) => [r.kind, r.identifier, r.number, r.seq]),
      gSchema.on(
        gSchema.select(DocumentVersion, (r) => gSchema.eq(r.content, VersionContent.value.kept)),
        (r) => [r.kind, r.identifier, r.number, r.seq],
      ),
    ),
    gSchema.inclusion(
      "in_VersionInteraction_42",
      gSchema.hidden,
      gSchema.on(VersionInteraction, (r) => [r.kind, r.identifier, r.number]),
      gSchema.on(VersionDocument, (r) => [r.kind, r.identifier, r.number]),
    ),
    gSchema.inclusion(
      "in_VersionDocument_43",
      gSchema.hidden,
      gSchema.on(
        gSchema.select(VersionDocument, (r) => gSchema.eq(r.kind, DocumentRoot.value.item)),
        (r) => [r.kind, r.identifier, r.number],
      ),
      gSchema.on(VersionInteraction, (r) => [r.kind, r.identifier, r.number]),
    ),
  ],
  "Version of a change": [
    gSchema.inclusion(
      "in_DocumentVersion_39",
      gSchema.hidden,
      gSchema.on(DocumentVersion, (r) => [r.kind, r.identifier, r.seq]),
      gSchema.on(DocumentChange, (r) => [r.kind, r.identifier, r.seq]),
    ),
  ],
  "Versions gapless": [
    gSchema.inclusion(
      "in_DocumentVersion_37",
      gSchema.hidden,
      gSchema.on(DocumentVersion, (r) => [r.kind, r.identifier]),
      gSchema.on(DocumentKey, (r) => [r.kind, r.identifier]),
    ),
    gSchema.inclusion(
      "in_DocumentVersion_38",
      gSchema.hidden,
      gSchema.on(DocumentVersion, (r) => [r.kind, r.identifier, gSchema.pred(r.number)]),
      gSchema.on(DocumentVersion, (r) => [r.kind, r.identifier, r.number]),
    ),
  ],
} as const satisfies { readonly [L in keyof typeof documentLaws]?: ReadonlyArray<gSchema.Constraint> };
