/**
 * Timeback's write programs' shared parts: pantry's publishes over the installation's level, the
 * clock a write stamps, the successor of a seq and of a revision, and each family of facts a write
 * states as relation parameters of its call's rows, one transition a family, so a program is the
 * parallel composition of the families it inserts and every relation is inserted once a program.
 *
 * @module
 */

import * as g from "@bjornpagen/grizzle/schema";
import { insertItemOf, insertStimulusOf, insertTestOf } from "@qti-pie/qti/qti/logins.schema.ts";
import {
  RubricAllAny,
  RubricApplied,
  RubricCap,
  RubricCriterion,
  RubricKOfN,
  RubricRole,
  RubricUse,
  RubricVersion,
  RubricWeight,
} from "@qti-pie/ledger/rubrics.schema.ts";
import { DocumentRoot } from "@qti-pie/qti/qti/rosters.schema.ts";
import {
  bodySlotsOf,
  jsonMediaOf,
  jsonSlotsOf,
  metadataOf,
  type QtiNames,
  sourceSlotsOf,
  structureAttributesOf,
  structureNestedRefsOf,
  structureOutcomesOf,
  structurePartsOf,
  structureRefsOf,
  structureRulesOf,
  structureSectionsOf,
  testReplyOfKey,
  textReplyOfKey,
  toolsOf,
} from "#qti-history/reads-keys.schema.ts";
import {
  BodyContent,
  BodySlot,
  ChangeRevision,
  ChoiceRename,
  ContentJson,
  ContentRawXml,
  DocumentChange,
  DocumentKey,
  DocumentMetadata,
  DocumentOwner,
  DocumentTime,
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
  MetadataFacet,
  MetadataString,
  ModulePath,
  RawXmlBytes,
  ReferenceTarget,
  RepairedRevision,
  ResponseRename,
  ResponseShape,
  ResponseValueShift,
  SourceBytes,
  SourceSlot,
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
  timeTop,
  TitleBytes,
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
import { TimebackLists } from "#qti-history/schema.schema.ts";

/**
 * The installation's top level, every program's layer.
 */
const qti = TimebackLists.layer;

/**
 * The greatest `natural`, PostgreSQL's greatest bigint.
 */
export const naturalTop = 9_223_372_036_854_775_807n;

/**
 * The first change's seq.
 */
export const firstSeq = g.natural.of(0n);

/**
 * The database's clock as a document's time: the transaction's instant in microseconds, rounded to
 * the millisecond as PostgreSQL rounds a timestamp to precision 3 (half up for every reading after
 * 2000), since TimeBack's `createdAt` and `updatedAt` columns are `timestamptz(3)`. A reading past
 * the domain's last instant (the year 10000) is none the clock gives; it falls to the epoch, which
 * `DocumentTime` holds.
 */
const roundedMicros = g.mul(
  g.div(g.add(g.epochMicros(g.transactionTimestamp), 500n), 1000n),
  1000n,
);

/**
 * A write's time: the clock's reading as upstream's `timestamptz(3)` stores it, whole milliseconds.
 */
export const stampedNow = g.cond(
  g.between(roundedMicros, 0n, timeTop - 1000n),
  g.cast(DocumentTime, roundedMicros),
  g.cast(DocumentTime, g.int8.of(0n)),
);

/**
 * A natural one past `x`, `x` itself past the greatest bigint (which the laws keep out of reach).
 */
export const successor = <V extends string>(x: g.Expr<g.Prim<"natural">, V>) =>
  g.cond(g.between(g.add(x, 1n), 0n, naturalTop), g.cast(g.natural, g.add(x, 1n)), x);

/**
 * A change's revision: one past the greater of the revision it follows and the floor, the prior
 * revision itself past the greatest bigint (the floor's own law keeps it out of reach).
 */
export const revisionAfter = <V extends string>(
  prior: g.Expr<g.Prim<"natural">, V>,
  floor: g.Expr<g.Prim<"natural">, V>,
) =>
  g.cond(
    g.between(g.add(g.greatest(prior, floor), 1n), 0n, naturalTop),
    g.cast(g.natural, g.add(g.greatest(prior, floor), 1n)),
    prior,
  );

/**
 * A change's `updatedAt`: the database's clock, never below the change it follows (`updatedAt`,
 * `createdAt`), cast back to `DocumentTime`, since Next's greatest is at its arguments' base.
 */
export const stampedAfter = <V extends string>(
  updatedAt: g.Expr<g.Prim<"int8"> | readonly ["refinement", string, g.Prim<"int8">], V>,
  createdAt: g.Expr<g.Prim<"int8"> | readonly ["refinement", string, g.Prim<"int8">], V>,
) => g.cast(DocumentTime, g.greatest(stampedNow, updatedAt, createdAt));

/**
 * Pantry's publishes over the installation's level (`@qti-pie/qti/qti/logins.schema.ts`), one a
 * document root: a package's name, its stored texts, its documents and its media, which every
 * publish inserts, each row stating its own package, so one call founds any number of packages,
 * with an item's or a test's declaration, processing and own facts. Each reads back `founded`, the
 * packages whose `Package` row the call added, so a caller tells each package of a batch accepted
 * from unchanged.
 */
export const insertItem = insertItemOf(TimebackLists);

/**
 * Pantry's publish of a one-stimulus package, as {@link insertItem}.
 */
export const insertStimulus = insertStimulusOf(TimebackLists);

/**
 * Pantry's publish of a one-test package, as {@link insertItem}.
 */
export const insertTest = insertTestOf(TimebackLists);

/**
 * The facts a change states beside its change row, each a relation parameter of the call's rows
 * (v1's `changeFacts` but `MediaFile`, which {@link mediaFileFacts} states): the versions a change
 * adds with each kept one's document, body, source with its slots and its content JSON, choice
 * renames with their responses' shapes, response renames and repairs, and the owner, metadata value
 * with its strings, and a test's tools the change sets. A body already stored is an exact repeat,
 * which inserts nothing. Every fact names its change's key and seq, and the laws hold each to the
 * change that writes it: a fact no change of the call names is refused.
 */
export const versionFacts = g
  .transition(qti)
  .params({
    BodyContent: g.tuplesOf(BodyContent),
    BodySlot: g.tuplesOf(BodySlot),
    ChoiceRename: g.tuplesOf(ChoiceRename),
    ContentJson: g.tuplesOf(ContentJson),
    ContentRawXml: g.tuplesOf(ContentRawXml),
    DocumentMetadata: g.tuplesOf(DocumentMetadata),
    DocumentOwner: g.tuplesOf(DocumentOwner),
    DocumentVersion: g.tuplesOf(DocumentVersion),
    GapRename: g.tuplesOf(GapRename),
    JsonSlot: g.tuplesOf(JsonSlot),
    JsonSlotMedia: g.tuplesOf(JsonSlotMedia),
    MetadataFacet: g.tuplesOf(MetadataFacet),
    MetadataString: g.tuplesOf(MetadataString),
    RawXmlBytes: g.tuplesOf(RawXmlBytes),
    ResponseRename: g.tuplesOf(ResponseRename),
    ResponseShape: g.tuplesOf(ResponseShape),
    ResponseValueShift: g.tuplesOf(ResponseValueShift),
    SourceBytes: g.tuplesOf(SourceBytes),
    SourceSlot: g.tuplesOf(SourceSlot),
    TestTool: g.tuplesOf(TestTool),
    TestTools: g.tuplesOf(TestTools),
    TitleBytes: g.tuplesOf(TitleBytes),
    VersionDocument: g.tuplesOf(VersionDocument),
    VersionInteraction: g.tuplesOf(VersionInteraction),
    VersionItemCount: g.tuplesOf(VersionItemCount),
    VersionItemType: g.tuplesOf(VersionItemType),
    VersionJson: g.tuplesOf(VersionJson),
    VersionListing: g.tuplesOf(VersionListing),
    VersionPrompt: g.tuplesOf(VersionPrompt),
    VersionRawXml: g.tuplesOf(VersionRawXml),
    VersionRepair: g.tuplesOf(VersionRepair),
    VersionTestMode: g.tuplesOf(VersionTestMode),
  })
  .changes((u, p) => [
    u.insert(BodyContent, p.BodyContent),
    u.insert(BodySlot, p.BodySlot),
    u.insert(ChoiceRename, p.ChoiceRename),
    u.insert(ContentJson, p.ContentJson),
    u.insert(ContentRawXml, p.ContentRawXml),
    u.insert(DocumentMetadata, p.DocumentMetadata),
    u.insert(DocumentOwner, p.DocumentOwner),
    u.insert(DocumentVersion, p.DocumentVersion),
    u.insert(GapRename, p.GapRename),
    u.insert(JsonSlot, p.JsonSlot),
    u.insert(JsonSlotMedia, p.JsonSlotMedia),
    u.insert(MetadataFacet, p.MetadataFacet),
    u.insert(MetadataString, p.MetadataString),
    u.insert(RawXmlBytes, p.RawXmlBytes),
    u.insert(ResponseRename, p.ResponseRename),
    u.insert(ResponseShape, p.ResponseShape),
    u.insert(ResponseValueShift, p.ResponseValueShift),
    u.insert(SourceBytes, p.SourceBytes),
    u.insert(SourceSlot, p.SourceSlot),
    u.insert(TestTool, p.TestTool),
    u.insert(TestTools, p.TestTools),
    u.insert(TitleBytes, p.TitleBytes),
    u.insert(VersionDocument, p.VersionDocument),
    u.insert(VersionInteraction, p.VersionInteraction),
    u.insert(VersionItemCount, p.VersionItemCount),
    u.insert(VersionItemType, p.VersionItemType),
    u.insert(VersionJson, p.VersionJson),
    u.insert(VersionListing, p.VersionListing),
    u.insert(VersionPrompt, p.VersionPrompt),
    u.insert(VersionRawXml, p.VersionRawXml),
    u.insert(VersionRepair, p.VersionRepair),
    u.insert(VersionTestMode, p.VersionTestMode),
  ]);

/**
 * Each configuration's or media file's extension by its digest (`MediaFile`), a fact of a change
 * and of the loader's media verdicts alike.
 */
export const mediaFileFacts = g
  .transition(qti)
  .params({ MediaFile: g.tuplesOf(MediaFile) })
  .changes((u, p) => [u.insert(MediaFile, p.MediaFile)]);

/**
 * Outside media addresses' verdicts as a published write states them ("Media address", "Media
 * absent", "Media content name", "Module path"): each address (`MediaAddress`, its `url` bytes, the
 * key their SHA-256) with its one verdict, `file` with its `MediaUrl` row or `absent` with its
 * `MediaAbsent` row, its `MediaContentName` row wherever a content name names it, and each PCI
 * module resolution file's `ModulePath` rows. A verdict repeated exactly is no change; another
 * verdict of a stored address is refused, the write with it.
 */
export const mediaVerdictFacts = g
  .transition(qti)
  .params({
    MediaAbsent: g.tuplesOf(MediaAbsent),
    MediaAddress: g.tuplesOf(MediaAddress),
    MediaContentName: g.tuplesOf(MediaContentName),
    MediaUrl: g.tuplesOf(MediaUrl),
    ModulePath: g.tuplesOf(ModulePath),
  })
  .changes((u, p) => [
    u.insert(MediaAbsent, p.MediaAbsent),
    u.insert(MediaAddress, p.MediaAddress),
    u.insert(MediaContentName, p.MediaContentName),
    u.insert(MediaUrl, p.MediaUrl),
    u.insert(ModulePath, p.ModulePath),
  ]);

/**
 * The key each external reference of a published package names (`ReferenceTarget`).
 */
export const referenceFacts = g
  .transition(qti)
  .params({ ReferenceTarget: g.tuplesOf(ReferenceTarget) })
  .changes((u, p) => [u.insert(ReferenceTarget, p.ReferenceTarget)]);

/**
 * The texts a PUT publishes beside pantry's package: the version's body, source, content JSON, sent
 * bytes, media files and titles, each stored by its digest (a stored one is an exact repeat, which
 * inserts nothing).
 */
export const putTextFacts = g
  .transition(qti)
  .params({
    BodyContent: g.tuplesOf(BodyContent),
    BodySlot: g.tuplesOf(BodySlot),
    ContentJson: g.tuplesOf(ContentJson),
    ContentRawXml: g.tuplesOf(ContentRawXml),
    JsonSlot: g.tuplesOf(JsonSlot),
    JsonSlotMedia: g.tuplesOf(JsonSlotMedia),
    RawXmlBytes: g.tuplesOf(RawXmlBytes),
    SourceBytes: g.tuplesOf(SourceBytes),
    SourceSlot: g.tuplesOf(SourceSlot),
    TitleBytes: g.tuplesOf(TitleBytes),
  })
  .changes((u, p) => [
    u.insert(BodyContent, p.BodyContent),
    u.insert(BodySlot, p.BodySlot),
    u.insert(ContentJson, p.ContentJson),
    u.insert(ContentRawXml, p.ContentRawXml),
    u.insert(JsonSlot, p.JsonSlot),
    u.insert(JsonSlotMedia, p.JsonSlotMedia),
    u.insert(RawXmlBytes, p.RawXmlBytes),
    u.insert(SourceBytes, p.SourceBytes),
    u.insert(SourceSlot, p.SourceSlot),
    u.insert(TitleBytes, p.TitleBytes),
  ]);

/**
 * The rubric versions an item's package applies (the scoring rules), as the publisher derives them
 * from the stored text: each version whole, sealed at its founding, so a version stored already is
 * an exact repeat that inserts nothing and another content under its key is refused; the package's
 * use of each, with its digest; and the item document's application of each, which a grading reads.
 * An item that applies none states none.
 */
export const rubricFacts = g
  .transition(qti)
  .params({
    RubricAllAny: g.tuplesOf(RubricAllAny),
    RubricApplied: g.tuplesOf(RubricApplied),
    RubricCap: g.tuplesOf(RubricCap),
    RubricCriterion: g.tuplesOf(RubricCriterion),
    RubricKOfN: g.tuplesOf(RubricKOfN),
    RubricRole: g.tuplesOf(RubricRole),
    RubricUse: g.tuplesOf(RubricUse),
    RubricVersion: g.tuplesOf(RubricVersion),
    RubricWeight: g.tuplesOf(RubricWeight),
  })
  .changes((u, p) => [
    u.insert(RubricAllAny, p.RubricAllAny),
    u.insert(RubricApplied, p.RubricApplied),
    u.insert(RubricCap, p.RubricCap),
    u.insert(RubricCriterion, p.RubricCriterion),
    u.insert(RubricKOfN, p.RubricKOfN),
    u.insert(RubricRole, p.RubricRole),
    u.insert(RubricUse, p.RubricUse),
    u.insert(RubricVersion, p.RubricVersion),
    u.insert(RubricWeight, p.RubricWeight),
  ]);

/**
 * A test's structure as its source holds it: its parts, direct sections, item refs, rules and
 * outcome declarations, each family whole.
 */
export const structureFacts = g
  .transition(qti)
  .params({
    StructureAttribute: g.tuplesOf(StructureAttribute),
    StructureItemRef: g.tuplesOf(StructureItemRef),
    StructureNestedRef: g.tuplesOf(StructureNestedRef),
    StructureOutcome: g.tuplesOf(StructureOutcome),
    StructurePart: g.tuplesOf(StructurePart),
    StructureRule: g.tuplesOf(StructureRule),
    StructureSection: g.tuplesOf(StructureSection),
    TestStructure: g.tuplesOf(TestStructure),
  })
  .changes((u, p) => [
    u.insert(StructureAttribute, p.StructureAttribute),
    u.insert(StructureItemRef, p.StructureItemRef),
    u.insert(StructureNestedRef, p.StructureNestedRef),
    u.insert(StructureOutcome, p.StructureOutcome),
    u.insert(StructurePart, p.StructurePart),
    u.insert(StructureRule, p.StructureRule),
    u.insert(StructureSection, p.StructureSection),
    u.insert(TestStructure, p.TestStructure),
  ]);

/**
 * A loaded change's own rows: its change, its revision where TimeBack held one, its key stated
 * again (a stored key is an exact repeat, which inserts nothing), and the revision a repaired
 * version was stored at.
 */
export const loadChangeFacts = g
  .transition(qti)
  .params({
    ChangeRevision: g.tuplesOf(ChangeRevision),
    DocumentChange: g.tuplesOf(DocumentChange),
    DocumentKey: g.tuplesOf(DocumentKey),
    RepairedRevision: g.tuplesOf(RepairedRevision),
  })
  .changes((u, p) => [
    u.insert(ChangeRevision, p.ChangeRevision),
    u.insert(DocumentChange, p.DocumentChange),
    u.insert(DocumentKey, p.DocumentKey),
    u.insert(RepairedRevision, p.RepairedRevision),
  ]);

/**
 * An item's new metadata value and its strings, facts a metadata change states at its seq.
 */
export const metadataFacts = g
  .transition(qti)
  .params({
    DocumentMetadata: g.tuplesOf(DocumentMetadata),
    MetadataString: g.tuplesOf(MetadataString),
  })
  .changes((u, p) => [
    u.insert(DocumentMetadata, p.DocumentMetadata),
    u.insert(MetadataString, p.MetadataString),
  ]);

/**
 * TimeBack's feedback as it is: each feedback row, its question, its withdrawal, its question's
 * record of it and its text, every field stated.
 */
export const feedbackFacts = g
  .transition(qti)
  .params({
    Feedback: g.tuplesOf(Feedback),
    FeedbackQuestion: g.tuplesOf(FeedbackQuestion),
    FeedbackQuestionWithdrawn: g.tuplesOf(FeedbackQuestionWithdrawn),
    FeedbackText: g.tuplesOf(FeedbackText),
    FeedbackWithdrawn: g.tuplesOf(FeedbackWithdrawn),
  })
  .changes((u, p) => [
    u.insert(Feedback, p.Feedback),
    u.insert(FeedbackQuestion, p.FeedbackQuestion),
    u.insert(FeedbackQuestionWithdrawn, p.FeedbackQuestionWithdrawn),
    u.insert(FeedbackText, p.FeedbackText),
    u.insert(FeedbackWithdrawn, p.FeedbackWithdrawn),
  ]);

/**
 * The bytes a load sent for a version whose source has a media slot, and the version's
 * `VersionRawXml` naming them.
 */
export const rawXmlFacts = g
  .transition(qti)
  .params({ RawXmlBytes: g.tuplesOf(RawXmlBytes), VersionRawXml: g.tuplesOf(VersionRawXml) })
  .changes((u, p) => [
    u.insert(RawXmlBytes, p.RawXmlBytes),
    u.insert(VersionRawXml, p.VersionRawXml),
  ]);

/**
 * The text a write passes for a version's sent digest: the canonical padded base64 of the
 * comparison text's UTF-8, so a document in no NFC, which grizzle refuses as a text, travels whole,
 * and a text that is no canonical base64 is refused before the write. Every write that states a
 * version stores the SHA-256 of the decoded bytes as `VersionSent.sent`, never the bytes themselves
 * (QTI-service's ruling K), so a PUT compares and stores what a create, a revival and a load store.
 * Grizzle's `g.base64` (RFC 4648 §4, padded) admits a final character whose unused bits are set,
 * which no canonical text holds; this is canonical base64's language as a regular expression:
 * groups of four, the last padded, its final character's unused bits zero.
 */
export const SentKey = g.str.matching(
  g.regex("^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/][AQgw]==|[A-Za-z0-9+/]{2}[AEIMQUYcgkosw048]=)?$"),
);

/**
 * A key's identifier.
 */
const DocumentIdentifier = DocumentKey.heading.identifier;

/**
 * Each version's sent text (`sentKeys`, one row a version the call states), whose digest PostgreSQL
 * computes.
 */
const sentKeys = g.relationParam({
  identifier: DocumentIdentifier,
  key: SentKey,
  kind: DocumentRoot.one,
  number: g.natural,
});

/**
 * Each version's sent digest, which PostgreSQL computes from the text the writer passes for it: the
 * SHA-256 of the bytes its canonical base64 spells.
 */
export const versionSentFacts = g
  .transition(qti)
  .params({ sentKeys })
  .changes((u, p) => [
    u.insert(VersionSent, (r) => {
      const { s } = r.vars({ s: p.sentKeys });
      return r
        .atom(p.sentKeys, { identifier: s.identifier, key: s.key, kind: s.kind, number: s.number })
        .project({
          identifier: s.identifier,
          kind: s.kind,
          number: s.number,
          sent: g.sha256Of(g.fromBase64(s.key)),
        });
    }),
  ]);

/**
 * The read a write's read-back builds, over the call's `identifier`.
 */
type ReplyReadOf = Parameters<
  Parameters<
    typeof g.updateProgram<QtiNames, { readonly identifier: typeof DocumentIdentifier }>
  >[6]
>[0];

/**
 * The nested texts of an item's or a stimulus's reply, as its GET reads them.
 */
const textReplyOf = (kind: "item" | "stimulus") => (q: ReplyReadOf) =>
  q
    .rule((r, p) => textReplyOfKey(kind, p.identifier)(r))
    .nest(
      {
        sourceSlots: (child, row) => child.rule(sourceSlotsOf(row)),
        jsonSlots: (child, row) => child.rule(jsonSlotsOf(row)),
        jsonMedia: (child, row) => child.rule(jsonMediaOf(row)),
        bodySlots: (child, row) => child.rule(bodySlotsOf(row)),
        metadata: (child, row) => child.rule(metadataOf(row)),
      },
      g.many,
    );

/**
 * An item's reply, read back: what `itemReplyOf` reads, at the call's identifier, nested reads
 * included.
 */
export const itemReplyRow = textReplyOf("item");

/**
 * A stimulus's reply, read back, as {@link itemReplyRow}.
 */
export const stimulusReplyRow = textReplyOf("stimulus");

/**
 * A test's reply, read back: what `testReplyOf` reads, at the call's identifier, nested reads
 * included.
 */
export const testReplyRow = (q: ReplyReadOf) =>
  q
    .rule((r, p) => testReplyOfKey(p.identifier)(r))
    .nest(
      {
        sourceSlots: (child, row) => child.rule(sourceSlotsOf(row)),
        jsonSlots: (child, row) => child.rule(jsonSlotsOf(row)),
        jsonMedia: (child, row) => child.rule(jsonMediaOf(row)),
        bodySlots: (child, row) => child.rule(bodySlotsOf(row)),
        metadata: (child, row) => child.rule(metadataOf(row)),
        tools: (child, row) => child.rule(toolsOf(row)),
        attributes: (child, row) =>
          child.rule(structureAttributesOf(row)).orderBy((h) => [g.asc(h.start)]),
        parts: (child, row) => child.rule(structurePartsOf(row)).orderBy((h) => [g.asc(h.part)]),
        sections: (child, row) =>
          child.rule(structureSectionsOf(row)).orderBy((h) => [g.asc(h.part), g.asc(h.ordinal)]),
        itemRefs: (child, row) => child.rule(structureRefsOf(row)).orderBy((h) => [g.asc(h.start)]),
        nestedRefs: (child, row) =>
          child.rule(structureNestedRefsOf(row)).orderBy((h) => [g.asc(h.start)]),
        rules: (child, row) =>
          child.rule(structureRulesOf(row)).orderBy((h) => [g.asc(h.owner), g.asc(h.place)]),
        outcomes: (child, row) =>
          child.rule(structureOutcomesOf(row)).orderBy((h) => [g.asc(h.place)]),
      },
      g.many,
    );

/**
 * A key's reply as a write reads it back after its changes.
 */
export type ReplyBody = typeof itemReplyRow | typeof stimulusReplyRow | typeof testReplyRow;

/**
 * A re-derivation's own facts, and the key's reply read back after the call's changes: the
 * re-derived version (`version`, added by the call's change `seq`) bound to its `origin`, and the
 * origin's sent digest and JSON copies, copied in the statement from the origin's rows, never
 * stated by the caller, so a PUT of the text the origin was sent as stays no change and the replies
 * serve the writer's JSON as the origin did. The laws of "Re-derivation" hold the rest: the origin
 * current at the change before `seq`, and one input for both.
 *
 * @param reply - The key's reply.
 * @returns The transition.
 */
export const rederivedReplying = (reply: ReplyBody) =>
  g
    .transition(qti)
    .params({
      identifier: DocumentIdentifier,
      kind: DocumentRoot.one,
      origin: g.natural,
      seq: g.natural,
      version: g.natural,
    })
    .changes((u, p) => [
      u.insert(VersionRederived, (r) =>
        r.project({
          identifier: p.identifier,
          kind: p.kind,
          number: p.version,
          origin: p.origin,
          seq: p.seq,
        }),
      ),
      u.insert(VersionSent, (r) => {
        const { s } = r.vars({ s: VersionSent });
        return r
          .atom(VersionSent, {
            identifier: p.identifier,
            kind: p.kind,
            number: p.origin,
            sent: s.sent,
          })
          .project({ identifier: p.identifier, kind: p.kind, number: p.version, sent: s.sent });
      }),
      u.insert(VersionJson, (r) => {
        const { j } = r.vars({ j: VersionJson });
        return r
          .atom(VersionJson, {
            bodyDigest: j.bodyDigest,
            contentDigest: j.contentDigest,
            identifier: p.identifier,
            kind: p.kind,
            number: p.origin,
          })
          .project({
            bodyDigest: j.bodyDigest,
            contentDigest: j.contentDigest,
            identifier: p.identifier,
            kind: p.kind,
            number: p.version,
          });
      }),
      u.readBack("reply", reply),
    ]);

/**
 * {@link versionSentFacts}, and the key's reply read back after the call's changes.
 *
 * @param reply - The key's reply.
 * @returns The transition.
 */
export const versionSentReplying = (reply: ReplyBody) =>
  g
    .transition(qti)
    .params({ identifier: DocumentIdentifier, sentKeys })
    .changes((u, p) => [
      u.insert(VersionSent, (r) => {
        const { s } = r.vars({ s: p.sentKeys });
        return r
          .atom(p.sentKeys, {
            identifier: s.identifier,
            key: s.key,
            kind: s.kind,
            number: s.number,
          })
          .project({
            identifier: s.identifier,
            kind: s.kind,
            number: s.number,
            sent: g.sha256Of(g.fromBase64(s.key)),
          });
      }),
      u.readBack("reply", reply),
    ]);
