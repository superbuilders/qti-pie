/**
 * Timeback's levels, its own installation over pantry's `Qti` and the ledger's rubric versions
 * (design T, the document store), whose packages stay insert-only and whose schema it leaves as it
 * is: QTI documents addressed by a key that outlives each of their contents. The relations and
 * their attribute types are `#qti-history/relations.schema.ts`'s, each with what it holds; the laws
 * over stored fields are `#qti-history/laws.schema.ts`'s; this module states the lock groups, the
 * derived relations, and the three levels:
 *
 * - **{@link TimebackStored}** (`${root}_timeback`): every stored relation, its lock groups and the
 *   laws over stored fields, over the rubric versions' level, `Rubrics`
 *   (`@qti-pie/ledger/rubrics.schema.ts`), the one level of rubric versions the ledger extends too:
 *   each rubric version an item version's package applies is stored as the ledger stores it, so a
 *   grading reads an item's own versions by its document's key and compiles the item against them
 *   (QTI-service's rubric option (B)).
 * - **{@link Timeback}** (`${root}_current_revisions`): the derived relations over the stored ones
 *   (each key's {@link CurrentChange} and {@link LiveEntry}, a change's step, a version's change)
 *   and the laws over them.
 * - **{@link TimebackLists}** (`qti`, the installation's root): {@link LiveFacet} and
 *   {@link LiveOwner}, derived over the stored {@link LiveEntry}, which grizzle admits only a level
 *   above the relation it reads, and the law that a live key has one current owner. Every login of
 *   the installation is over it, so each write keeps them.
 *
 * The installation's root is `qti` ({@link timebackRoot}): pantry's levels and the rubric versions'
 * are instantiated under it here, from their factories, and each layer is named from it, `qti` the
 * top. No manifest is stored: a one-document package's manifest is derived on export (design T).
 *
 * @module
 */
import * as gSchema from "@bjornpagen/grizzle/schema";
import { rubricsOf } from "@qti-pie/ledger/rubrics.schema.ts";
import { levelOver } from "@qti-pie/qti/level.schema.ts";
import { DocumentReference } from "@qti-pie/qti/qti/references.schema.ts";
import { DocumentRoot } from "@qti-pie/qti/qti/rosters.schema.ts";
import { qtiOf } from "@qti-pie/qti/qti/schema.schema.ts";
import { qtiStoredOf } from "@qti-pie/qti/qti/stored.schema.ts";
import { Section, Subsection, TestPart } from "@qti-pie/qti/qti/tests.schema.ts";
import { lawStatements } from "#qti-history/laws.schema.ts";
import {
  BodyContent,
  BodySlot,
  ChangeRevision,
  ChangeSource,
  ChoiceRename,
  ContentJson,
  ContentRawXml,
  DocumentChange,
  DocumentIdentifier,
  DocumentKey,
  DocumentMetadata,
  DocumentOwner,
  DocumentVersion,
  Feedback,
  FeedbackQuestion,
  FeedbackQuestionWithdrawn,
  FeedbackRef,
  FeedbackText,
  FeedbackWithdrawn,
  GapRename,
  JsonSlot,
  JsonSlotMedia,
  ListFacet,
  MediaAbsent,
  MediaAddress,
  MediaContentName,
  MediaFile,
  MediaUrl,
  MetadataFacet,
  MetadataString,
  ModulePath,
  PutAttempt,
  RawXmlBytes,
  ReferenceTarget,
  RepairedRevision,
  ResponseRename,
  ResponseShape,
  ResponseValueShift,
  RevisionFloor,
  SourceBytes,
  SourceSlot,
  Standing,
  StructureAttribute,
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
 * The installation's root: every layer of Timeback's installation is named from it, and its top
 * level, {@link TimebackLists}, is the root itself.
 */
export const timebackRoot = "qti";

/**
 * Pantry's stored level under the root (`@qti-pie/qti/qti/stored.schema.ts`).
 */
export const QtiStored = qtiStoredOf(timebackRoot);

/**
 * Pantry's `Qti` level under the root, its traits over its stored level
 * (`@qti-pie/qti/qti/schema.schema.ts`).
 */
export const Qti = qtiOf(timebackRoot, QtiStored);

/**
 * The rubric versions' level under the root, over `Qti` (`@qti-pie/ledger/rubrics.schema.ts`).
 */
export const Rubrics = rubricsOf(timebackRoot, Qti);

/**
 * The lock group of a document's key: every write of a key's facts holds that key alone, so no
 * write waits on another key's. Every relation under it leads its key with `identifier`, then
 * `kind`.
 */
const TimebackKey = gSchema.lockGroup(
  "TimebackKey",
  { identifier: DocumentIdentifier, kind: DocumentRoot.one },
  gSchema.anyFirstInsert,
  gSchema.bulk,
  gSchema.kept,
);

/**
 * The lock group of a version's served texts ({@link SourceBytes}, {@link SourceSlot}), by the
 * stored source's digest: written once at founding, so the publish that first stores a source
 * writes its slots whole and no later write appends to them; a later publish of the same source
 * repeats them exactly. Its digest field is named `source`, not `digest`, so pantry's content,
 * keyed by `digest`, stays outside it.
 */
const TimebackSource = gSchema.lockGroup(
  "TimebackSource",
  { source: gSchema.sha256 },
  gSchema.writeOnce,
  gSchema.keyed,
  gSchema.kept,
);

/**
 * The lock group of a stored title's bytes ({@link TitleBytes}), by their digest, written once at
 * founding.
 */
const TimebackTitle = gSchema.lockGroup(
  "TimebackTitle",
  { titleDigest: gSchema.sha256 },
  gSchema.writeOnce,
  gSchema.keyed,
  gSchema.kept,
);

/**
 * The lock group of a slotted version's sent bytes ({@link RawXmlBytes}), by their digest, written
 * once at founding.
 */
const TimebackRawXml = gSchema.lockGroup(
  "TimebackRawXml",
  { rawXmlDigest: gSchema.sha256 },
  gSchema.writeOnce,
  gSchema.keyed,
  gSchema.kept,
);

/**
 * The lock group of a stored content JSON ({@link ContentJson} and its slots), by its digest,
 * written once at founding, so a JSON's slots are written whole with it and never appended to.
 */
const TimebackContent = gSchema.lockGroup(
  "TimebackContent",
  { contentDigest: gSchema.sha256 },
  gSchema.writeOnce,
  gSchema.keyed,
  gSchema.kept,
);

/**
 * The lock group of a stored body ({@link BodyContent}, {@link BodySlot}), by its digest, written
 * once at founding, so a body's slots are written whole with it and never appended to.
 */
const TimebackBody = gSchema.lockGroup(
  "TimebackBody",
  { bodyDigest: gSchema.sha256 },
  gSchema.writeOnce,
  gSchema.keyed,
  gSchema.kept,
);

/**
 * The lock group of a stored media file's facts ({@link MediaFile}), by its digest, written once at
 * founding, so the publish that first names a file states its extension, and a later publish of the
 * same file repeats it exactly.
 */
const TimebackMedia = gSchema.lockGroup(
  "TimebackMedia",
  { mediaDigest: gSchema.sha256 },
  gSchema.writeOnce,
  gSchema.keyed,
  gSchema.kept,
);

/**
 * The lock group of a feedback's identifier: every write of its rows and their withdrawals holds
 * the identifier alone, so "Feedback live once" is judged with every earlier write of the
 * identifier committed. Bulk, since the loader writes many identifiers in one call.
 */
const FeedbackKey = gSchema.lockGroup(
  "FeedbackKey",
  { identifier: FeedbackRef },
  gSchema.anyFirstInsert,
  gSchema.bulk,
  gSchema.kept,
);

/**
 * The lock group of a question's feedback: every write of a feedback that names the question, and
 * every read of its live feedback, holds the question alone. Bulk, since the loader writes many
 * questions' feedback in one call.
 */
const FeedbackSubject = gSchema.lockGroup(
  "FeedbackSubject",
  { questionId: FeedbackRef },
  gSchema.anyFirstInsert,
  gSchema.bulk,
  gSchema.kept,
);

/**
 * The stored level: every relation of `#qti-history/relations.schema.ts`, its lock groups, and the
 * laws over stored fields.
 */
export const TimebackStored = levelOver(
  `${timebackRoot}_timeback`,
  [Rubrics],
  [
    DocumentKey,
    RevisionFloor,
    RepairedRevision,
    DocumentChange,
    ChangeRevision,
    PutAttempt,
    DocumentVersion,
    VersionDocument,
    VersionSent,
    VersionJson,
    VersionListing,
    VersionInteraction,
    VersionItemType,
    VersionItemCount,
    VersionTestMode,
    VersionPrompt,
    MetadataFacet,
    DocumentOwner,
    DocumentMetadata,
    MetadataString,
    TestTools,
    TestTool,
    ResponseShape,
    ChoiceRename,
    ResponseRename,
    ResponseValueShift,
    GapRename,
    VersionRepair,
    ReferenceTarget,
    SourceBytes,
    RawXmlBytes,
    VersionRawXml,
    TitleBytes,
    SourceSlot,
    ContentJson,
    ContentRawXml,
    JsonSlot,
    JsonSlotMedia,
    BodyContent,
    BodySlot,
    MediaAddress,
    MediaUrl,
    MediaAbsent,
    MediaContentName,
    MediaFile,
    ModulePath,
    TestStructure,
    StructurePart,
    StructureSection,
    StructureAttribute,
    StructureItemRef,
    StructureNestedRef,
    StructureRule,
    StructureOutcome,
    FeedbackText,
    Feedback,
    FeedbackQuestion,
    FeedbackWithdrawn,
    FeedbackQuestionWithdrawn,
  ],
  [
    TimebackKey,
    TimebackSource,
    TimebackTitle,
    TimebackRawXml,
    TimebackContent,
    TimebackBody,
    TimebackMedia,
    FeedbackKey,
    FeedbackSubject,
    ...Object.values(lawStatements).flat(),
  ],
);

/**
 * Each external reference of a Timeback package's document, a package some version names: the
 * references {@link ReferenceTarget} must name, every one ("Reference target"). A law's side, read
 * at COMMIT.
 */
export const BundledExternalReference = gSchema.derivedRelationKeyed(
  "BundledExternalReference",
  (r) => {
    const { d } = r.vars({ d: DocumentReference });
    return r
      .atom(DocumentReference, {
        name: d.name,
        package: d.package,
        path: d.path,
        scope: "external",
        start: d.start,
      })
      .atom(VersionDocument, { package: d.package, path: d.path })
      .project({ name: d.name, package: d.package, path: d.path, start: d.start });
  },
  (h) => [h.name, h.package, h.path, h.start],
);

/**
 * Each response a kept item version's renames name: every {@link ResponseShape} row is one, so no
 * shape is stated of a response no rename reads ("Choice rename"). A law's side, read at COMMIT.
 */
export const RenamedResponse = gSchema.derivedRelationKeyed(
  "RenamedResponse",
  (r) => {
    const { c } = r.vars({ c: ChoiceRename });
    return r
      .atom(ChoiceRename, {
        identifier: c.identifier,
        kind: c.kind,
        number: c.number,
        response: c.response,
      })
      .project({ identifier: c.identifier, kind: c.kind, number: c.number, response: c.response });
  },
  (h) => [h.identifier, h.kind, h.number, h.response],
);

/**
 * Each part of a structured test as pantry read the stored text: every one is a
 * {@link StructurePart} at its position and ordinal, so no part of the test is left out of its
 * structure ("Test structure"). A law's side, read at COMMIT.
 */
export const StructuredTestPart = gSchema.derivedRelationKeyed(
  "StructuredTestPart",
  (r) => {
    const { s, p } = r.vars({ s: TestStructure, p: TestPart });
    return r
      .atom(TestStructure, { package: s.package, path: s.path })
      .atom(TestPart, { ordinal: p.ordinal, package: s.package, path: s.path, start: p.start })
      .project({ ordinal: p.ordinal, package: s.package, path: s.path, start: p.start });
  },
  (h) => [h.ordinal, h.package, h.path, h.start],
);

/**
 * Each direct section of a structured test's part as pantry read the stored text, a section no
 * other section holds: exactly the {@link StructureSection}s, both ways, so no direct section is
 * left out and no nested one is stored as a direct one (pantry numbers a section's ordinal among
 * its own parent's sections) ("Test structure"). A law's side, read at COMMIT.
 */
export const StructuredTestSection = gSchema.derivedRelationKeyed(
  "StructuredTestSection",
  (r) => {
    const { s, c } = r.vars({ s: TestStructure, c: Section });
    return r
      .atom(TestStructure, { package: s.package, path: s.path })
      .atom(Section, { package: s.package, path: s.path, start: c.start })
      .select(r.antijoin(Subsection, { package: s.package, path: s.path, section: c.start }))
      .project({ package: s.package, path: s.path, start: c.start });
  },
  (h) => [h.package, h.path, h.start],
);

/**
 * Each key's latest change, the one no change follows, with every fact it states, its version among
 * them, and its revision ({@link ChangeRevision}). A key whose latest change has no revision, a
 * loaded history row before the load states the key's current row, has none, so no read serves it;
 * every change of this store has a revision ("Revision of a change"), and every current row
 * TimeBack holds does. A read of a key's state is one probe of this relation's key, whatever the
 * length of the key's history, and never a range over its changes.
 */
export const CurrentChange = gSchema.derivedRelationKeyed(
  "CurrentChange",
  (r) => {
    const { c, v } = r.vars({ c: DocumentChange, v: ChangeRevision });
    return r
      .atom(DocumentChange, {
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
      })
      .atom(ChangeRevision, {
        identifier: c.identifier,
        kind: c.kind,
        revision: v.revision,
        seq: c.seq,
      })
      .select(
        r.antijoin(DocumentChange, {
          identifier: c.identifier,
          kind: c.kind,
          prior: gSchema.cast(gSchema.int8, c.seq),
        }),
      )
      .project({
        at: c.at,
        createdAt: c.createdAt,
        hasMetadata: c.hasMetadata,
        hasOwner: c.hasOwner,
        hasTools: c.hasTools,
        identifier: c.identifier,
        kind: c.kind,
        metadataSeq: c.metadataSeq,
        ownerSeq: c.ownerSeq,
        revision: v.revision,
        seq: c.seq,
        standing: c.standing,
        toolsSeq: c.toolsSeq,
        updatedAt: c.updatedAt,
        version: c.version,
      });
  },
  (h) => [h.identifier, h.kind],
);

/**
 * Each live key's listing as its lists read it: its kind and identifier and the identifier's fold
 * ({@link DocumentKey}), its current version's title fold ({@link VersionListing}), and its
 * change's `at`, version and times. Defined as {@link CurrentChange} is, a key's change no change
 * follows, over the changes, the keys and the listings, all insert-only: a list reads live keys
 * alone, never a withdrawn key, an older version or a version's text. A key holds one row at most
 * ("Entry live once"), by construction: a key's changes are one gapless chain ("Changes gapless",
 * each `prior` its `seq` less one), and this is its head, the one change no change follows; the law
 * declares it, so a key's listing is read by it.
 */
export const LiveEntry = gSchema.derivedRelationKeyed(
  "LiveEntry",
  (r) => {
    const { c, k, l } = r.vars({ c: DocumentChange, k: DocumentKey, l: VersionListing });
    return r
      .atom(DocumentChange, {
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
      .select(
        r.antijoin(DocumentChange, {
          identifier: c.identifier,
          kind: c.kind,
          prior: gSchema.cast(gSchema.int8, c.seq),
        }),
      )
      .atom(DocumentKey, {
        identifier: c.identifier,
        identifierFolded: k.identifierFolded,
        kind: c.kind,
        ordinal: k.ordinal,
      })
      .atom(VersionListing, {
        identifier: c.identifier,
        kind: c.kind,
        number: c.version,
        titleFolded: l.titleFolded,
        titleOrder: l.titleOrder,
      })
      .project({
        at: c.at,
        createdAt: c.createdAt,
        hasMetadata: c.hasMetadata,
        hasOwner: c.hasOwner,
        identifier: c.identifier,
        identifierFolded: k.identifierFolded,
        kind: c.kind,
        metadataSeq: c.metadataSeq,
        ordinal: k.ordinal,
        ownerSeq: c.ownerSeq,
        titleFolded: l.titleFolded,
        titleOrder: l.titleOrder,
        updatedAt: c.updatedAt,
        version: c.version,
      });
  },
  (h) => [h.identifier, h.kind],
);

/**
 * Each change after the first beside its predecessor: what one step of the key's history reads.
 */
export const ChangeStep = gSchema.derivedRelationKeyed(
  "ChangeStep",
  (r) => {
    const { c, b } = r.vars({ c: DocumentChange, b: DocumentChange });
    return r
      .atom(DocumentChange, {
        createdAt: c.createdAt,
        hasMetadata: c.hasMetadata,
        hasOwner: c.hasOwner,
        hasTools: c.hasTools,
        identifier: c.identifier,
        kind: c.kind,
        metadataSeq: c.metadataSeq,
        ownerSeq: c.ownerSeq,
        prior: gSchema.cast(gSchema.int8, b.seq),
        seq: c.seq,
        source: c.source,
        standing: c.standing,
        toolsSeq: c.toolsSeq,
        updatedAt: c.updatedAt,
        version: c.version,
      })
      .atom(DocumentChange, {
        createdAt: b.createdAt,
        hasMetadata: b.hasMetadata,
        hasOwner: b.hasOwner,
        hasTools: b.hasTools,
        identifier: c.identifier,
        kind: c.kind,
        metadataSeq: b.metadataSeq,
        ownerSeq: b.ownerSeq,
        seq: b.seq,
        source: b.source,
        standing: b.standing,
        toolsSeq: b.toolsSeq,
        updatedAt: b.updatedAt,
        version: b.version,
      })
      .project({
        createdAt: c.createdAt,
        hasMetadata: c.hasMetadata,
        hasOwner: c.hasOwner,
        hasTools: c.hasTools,
        identifier: c.identifier,
        kind: c.kind,
        metadataSeq: c.metadataSeq,
        ownerSeq: c.ownerSeq,
        priorCreatedAt: b.createdAt,
        priorHasMetadata: b.hasMetadata,
        priorHasOwner: b.hasOwner,
        priorHasTools: b.hasTools,
        priorMetadataSeq: b.metadataSeq,
        priorOwnerSeq: b.ownerSeq,
        priorSource: b.source,
        priorStanding: b.standing,
        priorToolsSeq: b.toolsSeq,
        priorUpdatedAt: b.updatedAt,
        priorVersion: b.version,
        seq: c.seq,
        source: c.source,
        standing: c.standing,
        toolsSeq: c.toolsSeq,
        updatedAt: c.updatedAt,
        version: c.version,
      });
  },
  (h) => [
    h.createdAt,
    h.hasMetadata,
    h.hasOwner,
    h.hasTools,
    h.identifier,
    h.kind,
    h.metadataSeq,
    h.ownerSeq,
    h.priorCreatedAt,
    h.priorHasMetadata,
    h.priorHasOwner,
    h.priorHasTools,
    h.priorMetadataSeq,
    h.priorOwnerSeq,
    h.priorSource,
    h.priorStanding,
    h.priorToolsSeq,
    h.priorUpdatedAt,
    h.priorVersion,
    h.seq,
    h.source,
    h.standing,
    h.toolsSeq,
    h.updatedAt,
    h.version,
  ],
);

/**
 * Each version beside the change that added it: the version is at most the change's current one.
 */
export const VersionAdded = gSchema.derivedRelationKeyed(
  "VersionAdded",
  (r) => {
    const { v, c } = r.vars({ v: DocumentVersion, c: DocumentChange });
    return r
      .atom(DocumentVersion, {
        identifier: v.identifier,
        kind: v.kind,
        number: v.number,
        seq: v.seq,
      })
      .atom(DocumentChange, {
        identifier: v.identifier,
        kind: v.kind,
        seq: v.seq,
        version: c.version,
      })
      .project({
        identifier: v.identifier,
        kind: v.kind,
        number: v.number,
        seq: v.seq,
        version: c.version,
      });
  },
  (h) => [h.identifier, h.kind, h.number, h.seq, h.version],
);

/**
 * Each version added after the first change beside that change's predecessor: the version is above
 * the predecessor's current one.
 */
export const VersionAfter = gSchema.derivedRelationKeyed(
  "VersionAfter",
  (r) => {
    const { v, b } = r.vars({ v: DocumentVersion, b: DocumentChange });
    return r
      .atom(DocumentVersion, {
        identifier: v.identifier,
        kind: v.kind,
        number: v.number,
        seq: v.seq,
      })
      .atom(DocumentChange, {
        identifier: v.identifier,
        kind: v.kind,
        prior: gSchema.cast(gSchema.int8, b.seq),
        seq: v.seq,
      })
      .atom(DocumentChange, {
        identifier: v.identifier,
        kind: v.kind,
        seq: b.seq,
        version: b.version,
      })
      .project({
        identifier: v.identifier,
        kind: v.kind,
        number: v.number,
        priorVersion: b.version,
        seq: v.seq,
      });
  },
  (h) => [h.identifier, h.kind, h.number, h.priorVersion, h.seq],
);

/**
 * Each identifier's live feedback row, the one not withdrawn: at most one ("Feedback live once"),
 * in the identifier's unit, where the routes find the row they address.
 */
export const LiveFeedback = gSchema.derivedRelationKeyed(
  "LiveFeedback",
  (r) => {
    const { f } = r.vars({ f: Feedback });
    return r
      .atom(Feedback, { identifier: f.identifier, ordinal: f.ordinal, type: f.type })
      .select(r.antijoin(FeedbackWithdrawn, { identifier: f.identifier, ordinal: f.ordinal }))
      .project({ identifier: f.identifier, ordinal: f.ordinal, type: f.type });
  },
  (h) => [h.identifier],
);

/**
 * A question's live QUESTION feedback: each feedback row of type QUESTION that names the question
 * and is not withdrawn, all of it read inside the question's unit, and a withdrawal reads whether
 * any remains under the borrow that orders it against every other write of the question's
 * feedback.
 */
export const LiveQuestionFeedback = gSchema.derivedRelationKeyed(
  "LiveQuestionFeedback",
  (r) => {
    const { f } = r.vars({ f: FeedbackQuestion });
    return r
      .atom(FeedbackQuestion, {
        identifier: f.identifier,
        ordinal: f.ordinal,
        questionId: f.questionId,
        type: "QUESTION",
      })
      .select(
        r.antijoin(FeedbackQuestionWithdrawn, {
          identifier: f.identifier,
          ordinal: f.ordinal,
          questionId: f.questionId,
        }),
      )
      .project({ identifier: f.identifier, ordinal: f.ordinal, questionId: f.questionId });
  },
  (h) => [h.identifier, h.ordinal, h.questionId],
);

/**
 * Each withdrawn feedback row that names a question, by its question: what "Feedback withdrawn"
 * holds equal to {@link FeedbackQuestionWithdrawn}.
 */
export const WithdrawnQuestionFeedback = gSchema.derivedRelationKeyed(
  "WithdrawnQuestionFeedback",
  (r) => {
    const { f } = r.vars({ f: FeedbackQuestion });
    return r
      .atom(FeedbackQuestion, {
        identifier: f.identifier,
        ordinal: f.ordinal,
        questionId: f.questionId,
      })
      .atom(FeedbackWithdrawn, { identifier: f.identifier, ordinal: f.ordinal })
      .project({ identifier: f.identifier, ordinal: f.ordinal, questionId: f.questionId });
  },
  (h) => [h.identifier, h.ordinal, h.questionId],
);

/**
 * Each repaired change with the floor its revision is one past ("Repaired at the store's
 * revision"): its revision less one, which the store's floor must be. The floor is the store's
 * ({@link RevisionFloor} at source `store`), stated by the law's side, not by an attribute of this
 * relation. A law's side, read at COMMIT.
 */
export const RepairedAtFloor = gSchema.derivedRelationKeyed(
  "RepairedAtFloor",
  (r) => {
    const { p, v } = r.vars({ p: RepairedRevision, v: ChangeRevision });
    return r
      .atom(RepairedRevision, { identifier: p.identifier, kind: p.kind, seq: p.seq })
      .atom(ChangeRevision, {
        identifier: p.identifier,
        kind: p.kind,
        revision: v.revision,
        seq: p.seq,
      })
      .project({
        floor: gSchema.cond(
          gSchema.between(gSchema.sub(gSchema.cast(gSchema.int8, v.revision), 1n), 0n, 9_223_372_036_854_775_807n),
          gSchema.cast(gSchema.natural, gSchema.sub(gSchema.cast(gSchema.int8, v.revision), 1n)),
          v.revision,
        ),
        identifier: p.identifier,
        kind: p.kind,
        revision: v.revision,
        seq: p.seq,
      });
  },
  (h) => [h.floor, h.identifier, h.kind, h.revision, h.seq],
);

/**
 * The document level: the stored level, {@link CurrentChange} and the other derived relations, and
 * the laws over queries: every key has a latest change, every external reference of a bundled
 * document names its target, and every media file a version's texts name is one of its document's
 * media references.
 */
export const Timeback = levelOver(
  `${timebackRoot}_current_revisions`,
  [TimebackStored],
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
    gSchema.tupleConstraint("ChangeStep_Loaded_before_stored", gSchema.hidden, ChangeStep, (s) =>
      gSchema.or(
        gSchema.eq(s.priorSource, ChangeSource.value.timeback),
        gSchema.eq(s.source, ChangeSource.value.store),
      ),
    ),
    gSchema.tupleConstraint("ChangeStep_Step_after_live_continues", gSchema.hidden, ChangeStep, (s) =>
      gSchema.or(
        gSchema.and(
          gSchema.or(
            gSchema.and(gSchema.eq(s.hasMetadata, s.priorHasMetadata), gSchema.eq(s.metadataSeq, s.priorMetadataSeq)),
            gSchema.eq(s.metadataSeq, s.seq),
          ),
          gSchema.or(
            gSchema.and(gSchema.eq(s.hasOwner, s.priorHasOwner), gSchema.eq(s.ownerSeq, s.priorOwnerSeq)),
            gSchema.eq(s.ownerSeq, s.seq),
          ),
          gSchema.or(
            gSchema.and(gSchema.eq(s.hasTools, s.priorHasTools), gSchema.eq(s.toolsSeq, s.priorToolsSeq)),
            gSchema.eq(s.toolsSeq, s.seq),
          ),
          gSchema.or(gSchema.eq(s.createdAt, s.priorCreatedAt), gSchema.eq(s.source, ChangeSource.value.timeback)),
        ),
        gSchema.eq(s.priorStanding, Standing.value.withdrawn),
      ),
    ),
    gSchema.tupleConstraint("ChangeStep_Step_after_withdrawn_revives", gSchema.hidden, ChangeStep, (s) =>
      gSchema.or(
        gSchema.and(
          gSchema.or(gSchema.eq(s.createdAt, s.updatedAt), gSchema.eq(s.source, ChangeSource.value.timeback)),
          gSchema.or(gSchema.ne(s.kind, DocumentRoot.value.test), gSchema.eq(s.toolsSeq, s.seq)),
          gSchema.eq(s.metadataSeq, s.seq),
          gSchema.eq(s.ownerSeq, s.seq),
          gSchema.eq(s.standing, Standing.value.live),
        ),
        gSchema.eq(s.priorStanding, Standing.value.live),
      ),
    ),
    gSchema.tupleConstraint("ChangeStep_Updated_never_falls", gSchema.hidden, ChangeStep, (s) =>
      gSchema.or(
        gSchema.eq(s.source, ChangeSource.value.timeback),
        gSchema.ge(gSchema.cast(gSchema.int8, s.updatedAt), gSchema.cast(gSchema.int8, s.priorUpdatedAt)),
      ),
    ),
    gSchema.tupleConstraint("ChangeStep_Version_never_falls", gSchema.hidden, ChangeStep, (s) =>
      gSchema.ge(s.version, s.priorVersion),
    ),
    gSchema.tupleConstraint("VersionAdded_Version_within_its_change", gSchema.hidden, VersionAdded, (v) =>
      gSchema.le(v.number, v.version),
    ),
    gSchema.tupleConstraint("VersionAfter_Version_after_its_predecessor", gSchema.hidden, VersionAfter, (v) =>
      gSchema.gt(v.number, v.priorVersion),
    ),
    gSchema.key(
      "key_CurrentChange_7",
      gSchema.hidden,
      gSchema.on(CurrentChange, (c) => [c.identifier, c.kind]),
    ),
    gSchema.key(
      "key_LiveEntry_8",
      gSchema.hidden,
      gSchema.on(LiveEntry, (e) => [e.identifier, e.kind]),
    ),
    gSchema.inclusion(
      "in_CurrentChange_9",
      gSchema.hidden,
      gSchema.on(CurrentChange, (c) => [c.kind, c.identifier, c.version]),
      gSchema.on(VersionJson, (j) => [j.kind, j.identifier, j.number]),
    ),
    gSchema.tupleConstraint("RepairedAtFloor_Repaired_after_the_floor", gSchema.hidden, RepairedAtFloor, (c) =>
      gSchema.gt(c.revision, 0n),
    ),
    gSchema.inclusion(
      "RepairedAtFloor_in_RevisionFloor",
      gSchema.hidden,
      gSchema.on(RepairedAtFloor, (c) => [c.floor]),
      gSchema.on(
        gSchema.select(RevisionFloor, (f) => gSchema.eq(f.source, ChangeSource.value.store)),
        (f) => [f.floor],
      ),
    ),
    gSchema.inclusion(
      "in_BundledExternalReference_12",
      gSchema.hidden,
      gSchema.on(BundledExternalReference, (b) => [b.package, b.path, b.start, b.name]),
      gSchema.on(ReferenceTarget, (t) => [t.package, t.path, t.start, t.name]),
    ),
    gSchema.inclusion(
      "in_ResponseShape_13",
      gSchema.hidden,
      gSchema.on(ResponseShape, (s) => [s.kind, s.identifier, s.number, s.response]),
      gSchema.on(RenamedResponse, (n) => [n.kind, n.identifier, n.number, n.response]),
    ),
    gSchema.inclusion(
      "in_StructuredTestPart_14",
      gSchema.hidden,
      gSchema.on(StructuredTestPart, (p) => [p.package, p.path, p.start, p.ordinal]),
      gSchema.on(StructurePart, (p) => [p.package, p.path, p.start, p.part]),
    ),
    gSchema.inclusion(
      "in_StructuredTestSection_15",
      gSchema.hidden,
      gSchema.on(StructuredTestSection, (s) => [s.package, s.path, s.start]),
      gSchema.on(StructureSection, (s) => [s.package, s.path, s.start]),
    ),
    gSchema.key(
      "key_StructuredTestSection_16",
      gSchema.hidden,
      gSchema.on(StructuredTestSection, (s) => [s.package, s.path, s.start]),
    ),
    gSchema.inclusion(
      "in_StructureSection_17",
      gSchema.hidden,
      gSchema.on(StructureSection, (s) => [s.package, s.path, s.start]),
      gSchema.on(StructuredTestSection, (s) => [s.package, s.path, s.start]),
    ),
    gSchema.inclusion(
      "in_WithdrawnQuestionFeedback_18",
      gSchema.hidden,
      gSchema.on(WithdrawnQuestionFeedback, (w) => [w.questionId, w.identifier, w.ordinal]),
      gSchema.on(FeedbackQuestionWithdrawn, (w) => [w.questionId, w.identifier, w.ordinal]),
    ),
    gSchema.key(
      "key_LiveFeedback_19",
      gSchema.hidden,
      gSchema.on(LiveFeedback, (f) => [f.identifier]),
    ),
    gSchema.tupleConstraint("Feedback_Feedback_times_in_milliseconds", gSchema.hidden, Feedback, (f) =>
      gSchema.and(gSchema.eq(gSchema.mod(f.createdAt, 1000n), 0n), gSchema.eq(gSchema.mod(f.updatedAt, 1000n), 0n)),
    ),
  ],
);

/**
 * Each live key's equality facets beside the fields its lists sort by (lane TIMEBACK-PERF, L1b): an
 * item's type, a test's subject and grade (its current metadata's), and each navigation and
 * submission mode its current version's parts hold in their JSON copy (none for a test written as
 * XML alone), one row a facet and value, one rule a facet. It reads the stored {@link LiveEntry}, a
 * level below it, and the one fact relation a facet's value is: so it is stored, and a write keeps
 * it from the live rows its own key's change moved. A list of one facet value is one range of an
 * index over its sort: TimeBack's `type=`, `subject=`, `grade=`, `navigationMode=` and
 * `submissionMode=` alone, and a filter of one such equality. A value is read by its digest, which
 * every index of a facet holds beside the sort it pages by, since a value as long as a title's
 * would not fit one index row beside a title's key.
 */
export const LiveFacet = gSchema
  .derivedRelation("LiveFacet", (r) => {
    const { e, t } = r.vars({ e: LiveEntry, t: VersionItemType });

    return r
      .atom(LiveEntry, {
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
      .select(gSchema.eq(e.kind, DocumentRoot.value.item))
      .atom(VersionItemType, {
        identifier: e.identifier,
        itemType: t.itemType,
        kind: e.kind,
        number: e.version,
      })
      .project({
        at: e.at,
        createdAt: e.createdAt,
        facet: ListFacet.value.type,
        identifier: e.identifier,
        kind: e.kind,
        ordinal: e.ordinal,
        titleFolded: e.titleFolded,
        titleOrder: e.titleOrder,
        updatedAt: e.updatedAt,
        value: t.itemType,
        valueDigest: gSchema.sha256Of(t.itemType),
      });
  })
  .rule((r) => {
    const { e, m } = r.vars({ e: LiveEntry, m: MetadataFacet });

    return r
      .atom(LiveEntry, {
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
      .select(gSchema.eq(e.kind, DocumentRoot.value.test))
      .atom(MetadataFacet, {
        facet: "subject",
        identifier: e.identifier,
        kind: e.kind,
        seq: e.metadataSeq,
        value: m.value,
      })
      .project({
        at: e.at,
        createdAt: e.createdAt,
        facet: ListFacet.value.subject,
        identifier: e.identifier,
        kind: e.kind,
        ordinal: e.ordinal,
        titleFolded: e.titleFolded,
        titleOrder: e.titleOrder,
        updatedAt: e.updatedAt,
        value: m.value,
        valueDigest: gSchema.sha256Of(m.value),
      });
  })
  .rule((r) => {
    const { e, m } = r.vars({ e: LiveEntry, m: MetadataFacet });

    return r
      .atom(LiveEntry, {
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
      .select(gSchema.eq(e.kind, DocumentRoot.value.test))
      .atom(MetadataFacet, {
        facet: "grade",
        identifier: e.identifier,
        kind: e.kind,
        seq: e.metadataSeq,
        value: m.value,
      })
      .project({
        at: e.at,
        createdAt: e.createdAt,
        facet: ListFacet.value.grade,
        identifier: e.identifier,
        kind: e.kind,
        ordinal: e.ordinal,
        titleFolded: e.titleFolded,
        titleOrder: e.titleOrder,
        updatedAt: e.updatedAt,
        value: m.value,
        valueDigest: gSchema.sha256Of(m.value),
      });
  })
  .rule((r) => {
    const { e, m } = r.vars({ e: LiveEntry, m: VersionTestMode });

    return r
      .atom(LiveEntry, {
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
      .select(gSchema.eq(e.kind, DocumentRoot.value.test))
      .atom(VersionTestMode, {
        identifier: e.identifier,
        kind: e.kind,
        mode: "navigation",
        number: e.version,
        value: m.value,
      })
      .project({
        at: e.at,
        createdAt: e.createdAt,
        facet: ListFacet.value.navigation,
        identifier: e.identifier,
        kind: e.kind,
        ordinal: e.ordinal,
        titleFolded: e.titleFolded,
        titleOrder: e.titleOrder,
        updatedAt: e.updatedAt,
        value: m.value,
        valueDigest: gSchema.sha256Of(m.value),
      });
  })
  .rule((r) => {
    const { e, m } = r.vars({ e: LiveEntry, m: VersionTestMode });

    return r
      .atom(LiveEntry, {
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
      .select(gSchema.eq(e.kind, DocumentRoot.value.test))
      .atom(VersionTestMode, {
        identifier: e.identifier,
        kind: e.kind,
        mode: "submission",
        number: e.version,
        value: m.value,
      })
      .project({
        at: e.at,
        createdAt: e.createdAt,
        facet: ListFacet.value.submission,
        identifier: e.identifier,
        kind: e.kind,
        ordinal: e.ordinal,
        titleFolded: e.titleFolded,
        titleOrder: e.titleOrder,
        updatedAt: e.updatedAt,
        value: m.value,
        valueDigest: gSchema.sha256Of(m.value),
      });
  });

/**
 * Each live key's current owner beside the fields its lists sort by: a key whose change states an
 * owner, and the owner its {@link DocumentOwner} fact at the change's `ownerSeq` holds. A key holds
 * one row at most ("Owner live once"): its one live change states one owner, at its `ownerSeq`. A
 * filter that requires `owner=` reads one range of an index over its sort: the owner's live keys
 * alone, in the page's order, never the kind. The owner is read by its digest, which every index
 * holds beside the sort it pages by, as {@link LiveFacet}'s value is: an owner's 256 bytes do not
 * fit one index row beside a title's order key and an identifier.
 */
export const LiveOwner = gSchema.derivedRelationKeyed(
  "LiveOwner",
  (r) => {
    const { e, o } = r.vars({ e: LiveEntry, o: DocumentOwner });
    return r
      .atom(LiveEntry, {
        at: e.at,
        createdAt: e.createdAt,
        hasOwner: gSchema.bool.of(true),
        identifier: e.identifier,
        kind: e.kind,
        ordinal: e.ordinal,
        ownerSeq: e.ownerSeq,
        titleOrder: e.titleOrder,
        updatedAt: e.updatedAt,
      })
      .atom(DocumentOwner, {
        identifier: e.identifier,
        kind: e.kind,
        owner: o.owner,
        seq: e.ownerSeq,
      })
      .project({
        at: e.at,
        createdAt: e.createdAt,
        identifier: e.identifier,
        kind: e.kind,
        ordinal: e.ordinal,
        owner: o.owner,
        ownerDigest: gSchema.sha256Of(o.owner),
        titleOrder: e.titleOrder,
        updatedAt: e.updatedAt,
      });
  },
  (h) => [h.identifier, h.kind],
);

/**
 * A live key has one current owner ("Owner live once").
 */
const ownerLiveOnce = gSchema.key(
  "LiveOwner_identifier_kind_key",
  gSchema.hidden,
  gSchema.on(LiveOwner, (o) => [o.identifier, o.kind]),
);

/**
 * Timeback's lists' level above {@link Timeback}, the installation's root: {@link LiveFacet} and
 * {@link LiveOwner}, stored derived relations over the stored {@link LiveEntry}, which grizzle admits
 * only a level above the relation it reads, and the law that a live key has one current owner.
 * Every login of the installation is over it, so each write keeps them.
 */
export const TimebackLists = levelOver(
  timebackRoot,
  [Timeback],
  [LiveFacet, LiveOwner],
  [ownerLiveOnce],
);

/**
 * Every layer of the installation, bottom first: exported so a description reaches each of them,
 * the base levels instantiated here among them (grizzle's GZ0105).
 */
export const timebackLayers = [
  QtiStored.layer,
  Qti.layer,
  Rubrics.layer,
  TimebackStored.layer,
  Timeback.layer,
  TimebackLists.layer,
] as const;
