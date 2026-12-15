/**
 * Timeback's write side: the update programs of the writer_app, metadata_app and loader_app
 * logins, the reads only those logins hold, and their workload arrays, which the principals of
 * `#qti-history/logins.schema.ts` hold. Reads the reader holds too are
 * `#qti-history/reads-keys.schema.ts`'s.
 *
 * @module
 */

import * as g from "@bjornpagen/grizzle/schema";
import { storedContentOf } from "@qti-pie/qti/qti/logins.schema.ts";
import { DocumentRoot } from "@qti-pie/qti/qti/rosters.schema.ts";
import {
  choiceRenamesOf,
  contentNameKeysOf,
  documentsOf,
  itemReplyOf,
  keysOfKind,
  mediaAbsentOf,
  mediaExtensionsOf,
  mediaUrlsOf,
  metadataAt,
  modulePathsOf,
  ownerAt,
  sourceOf,
  standingsOf,
  stimulusReplyOf,
  testReplyOf,
} from "#qti-history/reads-keys.schema.ts";
import {
  ChangeRevision,
  ChangeSource,
  DocumentChange,
  DocumentKey,
  DocumentMetadata,
  DocumentOwner,
  MetadataFacet,
  MetadataString,
  RevisionFloor,
  SourceBytes,
  SourceSlot,
  Standing,
  TestTool,
  VersionDocument,
  VersionRawXml,
  VersionSent,
} from "#qti-history/relations.schema.ts";
import { CurrentChange, Qti, TimebackLists } from "#qti-history/schema.schema.ts";
import {
  firstSeq,
  insertItem,
  itemReplyRow,
  loadChangeFacts,
  mediaFileFacts,
  mediaVerdictFacts,
  metadataFacts,
  naturalTop,
  insertStimulus,
  rawXmlFacts,
  referenceFacts,
  revisionAfter,
  rubricFacts,
  stampedAfter,
  stampedNow,
  stimulusReplyRow,
  structureFacts,
  successor,
  insertTest,
  testReplyRow,
  versionFacts,
  versionSentFacts,
  versionSentReplying,
} from "#qti-history/writes-facts.schema.ts";
import {
  feedbackCreate,
  feedbackLoad,
  feedbackQuestionOf,
  feedbackRowsOf,
  feedbackWithdraw,
  feedbackWithdrawClearing,
  feedbackWithdrawQuestion,
  liveFeedbackOf,
} from "#qti-history/writes-feedback.schema.ts";
import {
  putIfMatchItemPublished,
  putIfMatchStimulusPublished,
  putIfMatchTestPublished,
  putItemPublished,
  putStimulusPublished,
  putTestPublished,
} from "#qti-history/writes-put.schema.ts";

/**
 * The installation's top level, every program's layer.
 */
const qti = TimebackLists.layer;

/**
 * A key's identifier.
 */
const DocumentIdentifier = DocumentKey.heading.identifier;

// ---------------------------------------------------------------------------------------------------------------
// The key a create places, and the facts every change states

/**
 * A created row's ordinal, its place in TimeBack's insert order, with the floor it was created
 * over: one past the freeze's greatest loaded identity (`ordinal`, a key's), plus the database's
 * clock in microseconds, so it sorts after every loaded row ("Created after the load") and after
 * every row created before it. Where the sum passes the greatest bigint it is the floor itself,
 * which the law refuses (v1 ordinal.ts createdOrdinalOf("ordinal")).
 */
export const createdKeyOrdinal = g.query("createdKeyOrdinal", qti).rule((r) => {
  const { f } = r.vars({ f: RevisionFloor });
  const past = g.add(g.cast(g.int8, g.add(f.ordinal, 1n)), g.epochMicros(g.transactionTimestamp));
  return r.atom(RevisionFloor, { ordinal: f.ordinal, source: ChangeSource.value.store }).project({
    ordinal: g.cond(g.between(past, 0n, naturalTop), g.cast(g.natural, past), f.ordinal),
    ordinalFloor: f.ordinal,
  });
});

/**
 * A key's ordinal, change seq and owner as a create, a continued change and a revival state them.
 */
const changeParams = {
  hasMetadata: g.bool,
  hasOwner: g.bool,
  hasTools: g.bool,
  identifier: DocumentIdentifier,
  kind: DocumentRoot.one,
  version: g.natural,
} as const;

/**
 * A create: change 0 of a new key, both times the database's clock, its revision one above the
 * floor, with its key, placed after every loaded key ({@link createdKeyOrdinal}). Before the freeze
 * no floor stands, so it inserts no change, and its key, which no change names, is refused
 * ("Current change").
 */
const createChanges = g
  .transition(qti)
  .params({
    ...changeParams,
    identifierFolded: DocumentKey.heading.identifierFolded,
    name: DocumentKey.heading.name,
  })
  .changes((u, p) => [
    u.insert(DocumentChange, (r) => {
      const { f } = r.vars({ f: RevisionFloor });
      return r.atom(RevisionFloor, { floor: f.floor, source: ChangeSource.value.store }).project({
        createdAt: stampedNow,
        floor: f.floor,
        hasMetadata: p.hasMetadata,
        hasOwner: p.hasOwner,
        hasTools: p.hasTools,
        identifier: p.identifier,
        kind: p.kind,
        metadataSeq: firstSeq,
        ownerSeq: firstSeq,
        seq: firstSeq,
        source: ChangeSource.value.store,
        standing: Standing.value.live,
        toolsSeq: firstSeq,
        updatedAt: stampedNow,
        version: p.version,
      });
    }),
    u.insert(ChangeRevision, (r) => {
      const { f } = r.vars({ f: RevisionFloor });
      return r.atom(RevisionFloor, { floor: f.floor, source: ChangeSource.value.store }).project({
        floor: f.floor,
        identifier: p.identifier,
        kind: p.kind,
        revision: successor(f.floor),
        seq: firstSeq,
        source: ChangeSource.value.store,
      });
    }),
    u.insert(DocumentKey, (r) => {
      const created = createdKeyOrdinal.bind({});
      const { c } = r.vars({ c: created });
      return r.atom(created, { ordinal: c.ordinal, ordinalFloor: c.ordinalFloor }).project({
        identifier: p.identifier,
        identifierFolded: p.identifierFolded,
        kind: p.kind,
        name: p.name,
        ordinal: c.ordinal,
        ordinalFloor: c.ordinalFloor,
      });
    }),
  ]);

/**
 * Every fact a change states: {@link versionFacts} and its media files.
 */
const changeFacts = g.parallel(versionFacts, mediaFileFacts);

/**
 * A create's changes: {@link createChanges} and every fact the change states, which each
 * `create<Kind>Published` runs beside its package's insert.
 */
const createWriteChanges = g.parallel(createChanges, versionFacts, mediaFileFacts);

/**
 * What a continued change and a revival read and state beside the key: the change they follow and
 * the one they insert.
 */
const stepParams = { ...changeParams, read: g.natural, seq: g.natural } as const;

/**
 * A change of a live key: inserted only where the change it read (`read`, with `seq` the one after)
 * is live; its `createdAt` carried, its `updatedAt` the database's clock never below the change it
 * follows, its revision one past the greater of that change's and the floor, and itself live: it
 * takes no standing, so a published version is never stored withdrawn (a delete is
 * {@link withdrawWrite}, which states no version). Each of owner, metadata and tools it either sets
 * (`setsOwner`, its presence `hasOwner`, its row among the facts) or keeps with the presence the
 * change it follows names, so no pointer names another change.
 */
const continueChanges = g
  .transition(qti)
  .params({
    ...stepParams,
    setsMetadata: g.bool,
    setsOwner: g.bool,
    setsTools: g.bool,
  })
  .changes((u, p) => [
    u.insert(DocumentChange, (r) => {
      const { b, f } = r.vars({ b: DocumentChange, f: RevisionFloor });
      return r
        .atom(DocumentChange, {
          createdAt: b.createdAt,
          hasMetadata: b.hasMetadata,
          hasOwner: b.hasOwner,
          hasTools: b.hasTools,
          identifier: p.identifier,
          kind: p.kind,
          metadataSeq: b.metadataSeq,
          ownerSeq: b.ownerSeq,
          seq: p.read,
          standing: Standing.value.live,
          toolsSeq: b.toolsSeq,
          updatedAt: b.updatedAt,
        })
        .atom(RevisionFloor, { floor: f.floor, source: ChangeSource.value.store })
        .select(g.eq(g.sub(p.seq, 1n), g.cast(g.int8, p.read)))
        .project({
          createdAt: b.createdAt,
          floor: f.floor,
          hasMetadata: g.cond(p.setsMetadata, p.hasMetadata, b.hasMetadata),
          hasOwner: g.cond(p.setsOwner, p.hasOwner, b.hasOwner),
          hasTools: g.cond(p.setsTools, p.hasTools, b.hasTools),
          identifier: p.identifier,
          kind: p.kind,
          metadataSeq: g.cond(p.setsMetadata, p.seq, b.metadataSeq),
          ownerSeq: g.cond(p.setsOwner, p.seq, b.ownerSeq),
          seq: p.seq,
          source: ChangeSource.value.store,
          standing: Standing.value.live,
          toolsSeq: g.cond(p.setsTools, p.seq, b.toolsSeq),
          updatedAt: stampedAfter(b.updatedAt, b.createdAt),
          version: p.version,
        });
    }),
    u.insert(ChangeRevision, (r) => {
      const { c, f } = r.vars({ c: ChangeRevision, f: RevisionFloor });
      return r
        .atom(DocumentChange, {
          identifier: p.identifier,
          kind: p.kind,
          seq: p.read,
          standing: Standing.value.live,
        })
        .atom(ChangeRevision, {
          identifier: p.identifier,
          kind: p.kind,
          revision: c.revision,
          seq: p.read,
        })
        .atom(RevisionFloor, { floor: f.floor, source: ChangeSource.value.store })
        .select(g.eq(g.sub(p.seq, 1n), g.cast(g.int8, p.read)))
        .project({
          floor: f.floor,
          identifier: p.identifier,
          kind: p.kind,
          revision: revisionAfter(c.revision, f.floor),
          seq: p.seq,
          source: ChangeSource.value.store,
        });
    }),
  ]);

/**
 * A continued change's changes: {@link continueChanges} and every fact the change states, which
 * each `continue<Kind>Published` runs beside its package's insert. No program runs them without
 * that insert, so a new version's texts enter only beside the package admission built.
 */
const continueWriteChanges = g.parallel(continueChanges, versionFacts, mediaFileFacts);

/**
 * A withdrawal (`DELETE` of an item, a stimulus or a test): the change after the live one the
 * caller read (`read`), withdrawn, carrying that change's version, times, owner, metadata and
 * tools pointers unchanged. Its input is the key and the seq it read, nothing else: no version,
 * no fact relation, so it states no text, package, media or metadata, and serves the version the
 * key already served.
 */
const withdrawChanges = g
  .transition(qti)
  .params({ identifier: DocumentIdentifier, kind: DocumentRoot.one, read: g.natural })
  .changes((u, p) => [
    u.insert(DocumentChange, (r) => {
      const { b, f } = r.vars({ b: DocumentChange, f: RevisionFloor });
      return r
        .atom(DocumentChange, {
          createdAt: b.createdAt,
          hasMetadata: b.hasMetadata,
          hasOwner: b.hasOwner,
          hasTools: b.hasTools,
          identifier: p.identifier,
          kind: p.kind,
          metadataSeq: b.metadataSeq,
          ownerSeq: b.ownerSeq,
          seq: p.read,
          standing: Standing.value.live,
          toolsSeq: b.toolsSeq,
          updatedAt: b.updatedAt,
          version: b.version,
        })
        .atom(RevisionFloor, { floor: f.floor, source: ChangeSource.value.store })
        .project({
          createdAt: b.createdAt,
          floor: f.floor,
          hasMetadata: b.hasMetadata,
          hasOwner: b.hasOwner,
          hasTools: b.hasTools,
          identifier: p.identifier,
          kind: p.kind,
          metadataSeq: b.metadataSeq,
          ownerSeq: b.ownerSeq,
          seq: successor(p.read),
          source: ChangeSource.value.store,
          standing: Standing.value.withdrawn,
          toolsSeq: b.toolsSeq,
          updatedAt: stampedAfter(b.updatedAt, b.createdAt),
          version: b.version,
        });
    }),
    u.insert(ChangeRevision, (r) => {
      const { c, f } = r.vars({ c: ChangeRevision, f: RevisionFloor });
      return r
        .atom(DocumentChange, {
          identifier: p.identifier,
          kind: p.kind,
          seq: p.read,
          standing: Standing.value.live,
        })
        .atom(ChangeRevision, {
          identifier: p.identifier,
          kind: p.kind,
          revision: c.revision,
          seq: p.read,
        })
        .atom(RevisionFloor, { floor: f.floor, source: ChangeSource.value.store })
        .project({
          floor: f.floor,
          identifier: p.identifier,
          kind: p.kind,
          revision: revisionAfter(c.revision, f.floor),
          seq: successor(p.read),
          source: ChangeSource.value.store,
        });
    }),
  ]);

export const withdrawWrite = g.updateProgram(
  "withdrawWrite",
  qti,
  g.call,
  withdrawChanges,
  [],
  [],
  () => [],
);

/**
 * `PUT /api/assessment-tests/{identifier}/metadata`: the change after the live one of a test the
 * caller read (`read`), live, carrying that change's version, times and tools pointer, setting the
 * test's metadata (its value, facets and strings, stated at the seq after `read`) and, where it
 * claims the test (`claims`), its owner. Its input is the key, the seq it read, the claim and those
 * four fact relations alone: no version, no text, package or media relation, so it serves the
 * version the test already served.
 */
const testMetadataChanges = g
  .transition(qti)
  .params({
    DocumentMetadata: g.tuplesOf(DocumentMetadata),
    DocumentOwner: g.tuplesOf(DocumentOwner),
    MetadataFacet: g.tuplesOf(MetadataFacet),
    MetadataString: g.tuplesOf(MetadataString),
    claims: g.bool,
    identifier: DocumentIdentifier,
    read: g.natural,
  })
  .changes((u, p) => [
    u.insert(DocumentChange, (r) => {
      const { b, f } = r.vars({ b: DocumentChange, f: RevisionFloor });
      return r
        .atom(DocumentChange, {
          createdAt: b.createdAt,
          hasOwner: b.hasOwner,
          hasTools: b.hasTools,
          identifier: p.identifier,
          kind: DocumentRoot.value.test,
          ownerSeq: b.ownerSeq,
          seq: p.read,
          standing: Standing.value.live,
          toolsSeq: b.toolsSeq,
          updatedAt: b.updatedAt,
          version: b.version,
        })
        .atom(RevisionFloor, { floor: f.floor, source: ChangeSource.value.store })
        .project({
          createdAt: b.createdAt,
          floor: f.floor,
          hasMetadata: g.bool.of(true),
          hasOwner: g.cond(p.claims, g.bool.of(true), b.hasOwner),
          hasTools: b.hasTools,
          identifier: p.identifier,
          kind: DocumentRoot.value.test,
          metadataSeq: successor(p.read),
          ownerSeq: g.cond(p.claims, successor(p.read), b.ownerSeq),
          seq: successor(p.read),
          source: ChangeSource.value.store,
          standing: Standing.value.live,
          toolsSeq: b.toolsSeq,
          updatedAt: stampedAfter(b.updatedAt, b.createdAt),
          version: b.version,
        });
    }),
    u.insert(ChangeRevision, (r) => {
      const { c, f } = r.vars({ c: ChangeRevision, f: RevisionFloor });
      return r
        .atom(DocumentChange, {
          identifier: p.identifier,
          kind: DocumentRoot.value.test,
          seq: p.read,
          standing: Standing.value.live,
        })
        .atom(ChangeRevision, {
          identifier: p.identifier,
          kind: DocumentRoot.value.test,
          revision: c.revision,
          seq: p.read,
        })
        .atom(RevisionFloor, { floor: f.floor, source: ChangeSource.value.store })
        .project({
          floor: f.floor,
          identifier: p.identifier,
          kind: DocumentRoot.value.test,
          revision: revisionAfter(c.revision, f.floor),
          seq: successor(p.read),
          source: ChangeSource.value.store,
        });
    }),
    u.insert(DocumentMetadata, p.DocumentMetadata),
    u.insert(DocumentOwner, p.DocumentOwner),
    u.insert(MetadataFacet, p.MetadataFacet),
    u.insert(MetadataString, p.MetadataString),
  ]);

export const testMetadataWrite = g.updateProgram(
  "testMetadataWrite",
  qti,
  g.call,
  testMetadataChanges,
  [],
  [],
  () => [],
);

/**
 * A revival of a withdrawn key: inserted only where the change it read is withdrawn; live again,
 * both times the database's clock never below the change it follows, its revision one past the
 * greater of that change's and the floor, and its owner, metadata and a test's tools all set by
 * it.
 */
const reviveChanges = g
  .transition(qti)
  .params(stepParams)
  .changes((u, p) => [
    u.insert(DocumentChange, (r) => {
      const { b, f } = r.vars({ b: DocumentChange, f: RevisionFloor });
      const stamp = stampedAfter(b.updatedAt, b.createdAt);
      return r
        .atom(DocumentChange, {
          createdAt: b.createdAt,
          identifier: p.identifier,
          kind: p.kind,
          seq: p.read,
          standing: Standing.value.withdrawn,
          updatedAt: b.updatedAt,
        })
        .atom(RevisionFloor, { floor: f.floor, source: ChangeSource.value.store })
        .select(g.eq(g.sub(p.seq, 1n), g.cast(g.int8, p.read)))
        .project({
          createdAt: stamp,
          floor: f.floor,
          hasMetadata: p.hasMetadata,
          hasOwner: p.hasOwner,
          hasTools: p.hasTools,
          identifier: p.identifier,
          kind: p.kind,
          metadataSeq: p.seq,
          ownerSeq: p.seq,
          seq: p.seq,
          source: ChangeSource.value.store,
          standing: Standing.value.live,
          toolsSeq: g.cond(g.eq(p.kind, DocumentRoot.value.test), p.seq, firstSeq),
          updatedAt: stamp,
          version: p.version,
        });
    }),
    u.insert(ChangeRevision, (r) => {
      const { c, f } = r.vars({ c: ChangeRevision, f: RevisionFloor });
      return r
        .atom(DocumentChange, {
          identifier: p.identifier,
          kind: p.kind,
          seq: p.read,
          standing: Standing.value.withdrawn,
        })
        .atom(ChangeRevision, {
          identifier: p.identifier,
          kind: p.kind,
          revision: c.revision,
          seq: p.read,
        })
        .atom(RevisionFloor, { floor: f.floor, source: ChangeSource.value.store })
        .select(g.eq(g.sub(p.seq, 1n), g.cast(g.int8, p.read)))
        .project({
          floor: f.floor,
          identifier: p.identifier,
          kind: p.kind,
          revision: revisionAfter(c.revision, f.floor),
          seq: p.seq,
          source: ChangeSource.value.store,
        });
    }),
  ]);

/**
 * A revival's changes: {@link reviveChanges} and every fact the change states, which each
 * `revive<Kind>Published` runs beside its package's insert.
 */
const reviveWriteChanges = g.parallel(reviveChanges, versionFacts, mediaFileFacts);

/**
 * A batch of TimeBack's history as it was, for the bulk load: each row of `DocumentChange` a change
 * of one key, its seq, times, standing and facts stated, whatever step it is (the laws decide), its
 * `source` `timeback` and its `floor` 0 (held by "Above the floor"); its revision a row of
 * `ChangeRevision` where TimeBack held one (every current row, 0 included; no history row), with
 * each key's `DocumentKey` row stated again (a stored key is an exact repeat, which inserts
 * nothing). A change's `at` is the call's instant at its key, so a call holds at most one change of
 * a key: a key's history loads one call per change, each call a batch of many keys.
 */
const loadWriteChanges = g.parallel(loadChangeFacts, versionFacts, mediaFileFacts);

export const loadWrite = g.updateProgram(
  "loadWrite",
  qti,
  g.call,
  loadWriteChanges,
  [],
  [],
  () => [],
);

// ---------------------------------------------------------------------------------------------------------------
// Media, the floor and the raw pass

/**
 * The loader's statement of MEDIA-CRAWL's verdicts, before any document: {@link mediaVerdictFacts}
 * and each configuration's `MediaFile`, every row the publisher's over the manifest's addresses and
 * its configurations.
 */
export const mediaVerdictsWrite = g.updateProgram(
  "mediaVerdictsWrite",
  qti,
  g.call,
  g.parallel(mediaVerdictFacts, mediaFileFacts),
  [],
  [],
  () => [],
);

/**
 * The revision floor, written once at the freeze, after TimeBack takes its last write: the greatest
 * revision upstream committed across items, tests and stimuli, tombstoned rows included, read after
 * the write pause (`floor`), its documents' greatest row identity (`ordinal`) and its feedback's
 * (`feedbackOrdinal`).
 */
export const floorWrite = g.updateProgram(
  "floorWrite",
  qti,
  g.call,
  g
    .transition(qti)
    .params({ feedbackOrdinal: g.natural, floor: g.natural, ordinal: g.natural })
    .changes((u, p) => [
      u.insert(RevisionFloor, (r) =>
        r.project({
          feedbackOrdinal: p.feedbackOrdinal,
          floor: p.floor,
          ordinal: p.ordinal,
          source: ChangeSource.value.store,
        }),
      ),
    ]),
  [],
  [],
  () => [],
);

/**
 * The raw pass's write, fate MEDIA-PLACEHOLDER-SEARCH: for each version TimeBack held whose source
 * has a media slot, the bytes the load sent for it, as `RawXmlBytes`, and the version's
 * `VersionRawXml` naming them, each checked against {@link rawXmlPendingOf}'s row first. A row
 * already stored is an exact repeat, which inserts nothing, so the pass resumes anywhere.
 */
export const loadRawXml = g.updateProgram("loadRawXml", qti, g.call, rawXmlFacts, [], [], () => []);

// ---------------------------------------------------------------------------------------------------------------
// The bulk metadata write

/**
 * `POST /api/assessment-items/metadata`: one change of each of many live items, atomically, each
 * setting the item's metadata and keeping every other fact of the change it follows (`edits`: each
 * item and the change the API read of it). Each change follows the change its edit names only where
 * that change is live. Each item's new metadata value, which the API patched from the one it read,
 * and its strings are facts the call states at the seq after its edit's, so an edit whose item is
 * missing, withdrawn or not at the change it names leaves a metadata row no change of its own
 * names, which "Fact of a change" refuses, and a stale edit meets its item's next change: either
 * refuses the whole call. Its caller holds it to 850,000 items (TimeBack's
 * `REQUEST_LIMITS.questionIds`). The owner pointer is kept.
 */
export const itemsMetadataWrite = g.updateProgram(
  "itemsMetadataWrite",
  qti,
  g.call,
  g.parallel(
    g
      .transition(qti)
      .params({ edits: g.relationParam({ identifier: DocumentIdentifier, read: g.natural }) })
      .changes((u, p) => [
        u.insert(DocumentChange, (r) => {
          const { e, b, f } = r.vars({ e: p.edits, b: DocumentChange, f: RevisionFloor });
          return r
            .atom(p.edits, { identifier: e.identifier, read: e.read })
            .atom(DocumentChange, {
              createdAt: b.createdAt,
              hasOwner: b.hasOwner,
              hasTools: b.hasTools,
              identifier: e.identifier,
              kind: DocumentRoot.value.item,
              ownerSeq: b.ownerSeq,
              seq: e.read,
              standing: Standing.value.live,
              toolsSeq: b.toolsSeq,
              updatedAt: b.updatedAt,
              version: b.version,
            })
            .atom(RevisionFloor, { floor: f.floor, source: ChangeSource.value.store })
            .project({
              createdAt: b.createdAt,
              floor: f.floor,
              hasMetadata: g.bool.of(true),
              hasOwner: b.hasOwner,
              hasTools: b.hasTools,
              identifier: e.identifier,
              kind: DocumentRoot.value.item,
              metadataSeq: successor(e.read),
              ownerSeq: b.ownerSeq,
              seq: successor(e.read),
              source: ChangeSource.value.store,
              standing: Standing.value.live,
              toolsSeq: b.toolsSeq,
              updatedAt: stampedAfter(b.updatedAt, b.createdAt),
              version: b.version,
            });
        }),
        u.insert(ChangeRevision, (r) => {
          const { e, c, f } = r.vars({ e: p.edits, c: ChangeRevision, f: RevisionFloor });
          return r
            .atom(p.edits, { identifier: e.identifier, read: e.read })
            .atom(DocumentChange, {
              identifier: e.identifier,
              kind: DocumentRoot.value.item,
              seq: e.read,
              standing: Standing.value.live,
            })
            .atom(ChangeRevision, {
              identifier: e.identifier,
              kind: DocumentRoot.value.item,
              revision: c.revision,
              seq: e.read,
            })
            .atom(RevisionFloor, { floor: f.floor, source: ChangeSource.value.store })
            .project({
              floor: f.floor,
              identifier: e.identifier,
              kind: DocumentRoot.value.item,
              revision: revisionAfter(c.revision, f.floor),
              seq: successor(e.read),
              source: ChangeSource.value.store,
            });
        }),
      ]),
    metadataFacts,
  ),
  [],
  [],
  () => [],
);

// ---------------------------------------------------------------------------------------------------------------
// Publishes: pantry's package with a change and its facts

/**
 * The facts a publish states beside pantry's package: the key each of its external references
 * names, each version's sent digest, and every outside media address's verdict.
 */
const publishFacts = g.parallel(referenceFacts, versionSentFacts, mediaVerdictFacts);

/**
 * An item publish's facts: {@link publishFacts} and {@link rubricFacts}.
 */
const itemPublishFacts = g.parallel(publishFacts, rubricFacts);

/**
 * A test publish's facts: {@link publishFacts} and the test's structure.
 */
const testPublishFacts = g.parallel(publishFacts, structureFacts);

/**
 * A live write's publish facts: {@link publishFacts}, its sent digests answering with the key's
 * reply.
 */
const itemPublishReplying = g.parallel(
  referenceFacts,
  versionSentReplying(itemReplyRow),
  mediaVerdictFacts,
  rubricFacts,
);
const stimulusPublishReplying = g.parallel(
  referenceFacts,
  versionSentReplying(stimulusReplyRow),
  mediaVerdictFacts,
);
const testPublishReplying = g.parallel(
  referenceFacts,
  versionSentReplying(testReplyRow),
  mediaVerdictFacts,
  structureFacts,
);

/**
 * A create that publishes a new item package.
 */
export const createItemPublished = g.updateProgram(
  "createItemPublished",
  qti,
  g.call,
  g.parallel(insertItem, createWriteChanges, itemPublishReplying),
  [],
  [],
  () => [],
);

/**
 * A create that publishes a new stimulus package.
 */
export const createStimulusPublished = g.updateProgram(
  "createStimulusPublished",
  qti,
  g.call,
  g.parallel(insertStimulus, createWriteChanges, stimulusPublishReplying),
  [],
  [],
  () => [],
);

/**
 * A create that publishes a new test package.
 */
export const createTestPublished = g.updateProgram(
  "createTestPublished",
  qti,
  g.call,
  g.parallel(insertTest, createWriteChanges, testPublishReplying),
  [],
  [],
  () => [],
);

/**
 * A change of a live key that publishes a new item package.
 */
export const continueItemPublished = g.updateProgram(
  "continueItemPublished",
  qti,
  g.call,
  g.parallel(insertItem, continueWriteChanges, itemPublishReplying),
  [],
  [],
  () => [],
);

/**
 * A change of a live key that publishes a new stimulus package.
 */
export const continueStimulusPublished = g.updateProgram(
  "continueStimulusPublished",
  qti,
  g.call,
  g.parallel(insertStimulus, continueWriteChanges, stimulusPublishReplying),
  [],
  [],
  () => [],
);

/**
 * A change of a live key that publishes a new test package.
 */
export const continueTestPublished = g.updateProgram(
  "continueTestPublished",
  qti,
  g.call,
  g.parallel(insertTest, continueWriteChanges, testPublishReplying),
  [],
  [],
  () => [],
);

/**
 * A revival that publishes a new item package.
 */
export const reviveItemPublished = g.updateProgram(
  "reviveItemPublished",
  qti,
  g.call,
  g.parallel(insertItem, reviveWriteChanges, itemPublishReplying),
  [],
  [],
  () => [],
);

/**
 * A revival that publishes a new stimulus package.
 */
export const reviveStimulusPublished = g.updateProgram(
  "reviveStimulusPublished",
  qti,
  g.call,
  g.parallel(insertStimulus, reviveWriteChanges, stimulusPublishReplying),
  [],
  [],
  () => [],
);

/**
 * A revival that publishes a new test package.
 */
export const reviveTestPublished = g.updateProgram(
  "reviveTestPublished",
  qti,
  g.call,
  g.parallel(insertTest, reviveWriteChanges, testPublishReplying),
  [],
  [],
  () => [],
);

/**
 * A batch of loaded changes that publishes new item packages: {@link loadWrite} with pantry's item
 * write, which reads back the packages it founded, and the item's publish facts.
 */
export const loadItemPublished = g.updateProgram(
  "loadItemPublished",
  qti,
  g.call,
  g.parallel(insertItem, loadChangeFacts, changeFacts, itemPublishFacts),
  [],
  [],
  () => [],
);

/**
 * {@link loadItemPublished} for stimuli.
 */
export const loadStimulusPublished = g.updateProgram(
  "loadStimulusPublished",
  qti,
  g.call,
  g.parallel(insertStimulus, loadChangeFacts, changeFacts, publishFacts),
  [],
  [],
  () => [],
);

/**
 * {@link loadItemPublished} for tests.
 */
export const loadTestPublished = g.updateProgram(
  "loadTestPublished",
  qti,
  g.call,
  g.parallel(insertTest, loadChangeFacts, changeFacts, testPublishFacts),
  [],
  [],
  () => [],
);

// ---------------------------------------------------------------------------------------------------------------
// The reads only the writer and the loader hold

/**
 * The one revision floor, which every live write's revision is computed above. Absent until the
 * freeze.
 */
export const revisionFloor = g.query("revisionFloor", qti).rule((r) => {
  const { f } = r.vars({ f: RevisionFloor });
  return r
    .atom(RevisionFloor, { floor: f.floor, source: ChangeSource.value.store })
    .project({ floor: f.floor });
});

/**
 * One key as a write needs it, by `(kind, identifier)`: its name; its latest change (seq, revision,
 * `createdAt`, `updatedAt`, standing, its version, and the changes whose owner, metadata and tools
 * hold, with their presence); that version's document; its sent digest (`sent`), which a PUT's
 * route compares with its own document's before it converts anything; that version's source digest;
 * and the owner, the metadata object and a test's tools the latest change names, each a set of one
 * row or none. A write decides its preconditions (If-Match, If-None-Match), standing, owner and
 * metadata against this row first. One statement of key probes, the latest change a stored derived
 * row.
 */
export const documentOf = g
  .query("documentOf", qti)
  .params({ identifier: DocumentIdentifier, kind: DocumentRoot.one })
  .rule((r, p) => {
    const { c, d, s } = r.vars({ c: CurrentChange, d: VersionDocument, s: VersionSent });
    return r
      .atom(CurrentChange, {
        at: c.at,
        createdAt: c.createdAt,
        hasMetadata: c.hasMetadata,
        hasOwner: c.hasOwner,
        hasTools: c.hasTools,
        identifier: p.identifier,
        kind: p.kind,
        metadataSeq: c.metadataSeq,
        ownerSeq: c.ownerSeq,
        revision: c.revision,
        seq: c.seq,
        standing: c.standing,
        toolsSeq: c.toolsSeq,
        updatedAt: c.updatedAt,
        version: c.version,
      })
      .atom(VersionDocument, {
        digest: d.digest,
        identifier: p.identifier,
        kind: p.kind,
        name: d.name,
        number: c.version,
        package: d.package,
        path: d.path,
      })
      .atom(VersionSent, {
        identifier: p.identifier,
        kind: p.kind,
        number: c.version,
        sent: s.sent,
      })
      .project({
        at: c.at,
        createdAt: c.createdAt,
        digest: d.digest,
        hasMetadata: c.hasMetadata,
        hasOwner: c.hasOwner,
        hasTools: c.hasTools,
        identifier: p.identifier,
        kind: p.kind,
        metadataSeq: c.metadataSeq,
        name: d.name,
        ownerSeq: c.ownerSeq,
        package: d.package,
        path: d.path,
        revision: c.revision,
        sent: s.sent,
        seq: c.seq,
        standing: c.standing,
        toolsSeq: c.toolsSeq,
        updatedAt: c.updatedAt,
        version: c.version,
      });
  })
  .nest(
    {
      source: (child, at) =>
        child.rule((r) => {
          const { d } = r.vars({ d: VersionDocument });
          return r
            .atom(VersionDocument, {
              identifier: at.identifier,
              kind: at.kind,
              number: at.version,
              source: d.source,
            })
            .project({ digest: d.source });
        }),
      owner: (child, at) =>
        child.rule((r) => {
          const { o } = r.vars({ o: DocumentOwner });
          return r
            .atom(DocumentOwner, {
              identifier: at.identifier,
              kind: at.kind,
              owner: o.owner,
              seq: at.ownerSeq,
            })
            .select(at.hasOwner)
            .project({ owner: o.owner });
        }),
      metadata: (child, at) =>
        child.rule((r) => {
          const { m } = r.vars({ m: DocumentMetadata });
          return r
            .atom(DocumentMetadata, {
              identifier: at.identifier,
              kind: at.kind,
              seq: m.seq,
              value: m.value,
            })
            .select(g.and(at.hasMetadata, g.eq(m.seq, at.metadataSeq)))
            .project({ seq: m.seq, value: m.value });
        }),
      tools: (child, at) =>
        child.rule((r) => {
          const { t } = r.vars({ t: TestTool });
          return r
            .atom(TestTool, {
              enabled: t.enabled,
              identifier: at.identifier,
              kind: at.kind,
              seq: at.toolsSeq,
              tool: t.tool,
            })
            .select(at.hasTools)
            .project({ enabled: t.enabled, tool: t.tool });
        }),
    },
    g.many,
  );

/**
 * Which of the given texts' digests the store already holds, and the traits of the item documents
 * of a set of packages: pantry's reads (`storedContentOf` of `@qti-pie/qti/qti/logins.schema.ts`
 * over the installation's level, and `Qti`'s own `itemTraitsOf`), which the loader reads before a
 * publish.
 */
export const storedContentRead = storedContentOf(TimebackLists);

/**
 * Pantry's one `itemTraitsOf`, the installation's `Qti` level's (`qtiOf`): an installation holds
 * one query of a name (GZ0104), so none is built here.
 */
export const itemTraitsRead = Qti.itemTraitsOf;

/**
 * A version's key, as the loader's reads name it.
 */
const versionKeys = g.relationParam({
  identifier: DocumentIdentifier,
  kind: DocumentRoot.one,
  number: g.natural,
});

/**
 * The raw pass's work among the given versions (`keys`), fate MEDIA-PLACEHOLDER-SEARCH: each one
 * whose source has a media slot and which holds no sent bytes yet (`VersionRawXml`), with its
 * stored source's bytes and its slots' ranges in byte order. One probe of `VersionDocument`,
 * `SourceBytes` and `VersionRawXml` a version, and one range of its source's slots; a version the
 * store does not hold, whose source has no slot, or which holds its sent bytes has no row, so a
 * pass run again reads only what it has not written.
 */
export const rawXmlPendingOf = g
  .query("rawXmlPendingOf", qti)
  .params({ keys: versionKeys })
  .rule((r, p) => {
    const { k, d, s } = r.vars({ k: p.keys, d: VersionDocument, s: SourceBytes });
    return r
      .atom(p.keys, { identifier: k.identifier, kind: k.kind, number: k.number })
      .atom(VersionDocument, {
        identifier: k.identifier,
        kind: k.kind,
        number: k.number,
        source: d.source,
      })
      .atom(SourceBytes, { bytes: s.bytes, slots: s.slots, source: d.source })
      .select(g.gt(s.slots, 0n))
      .select(
        r.antijoin(VersionRawXml, { identifier: k.identifier, kind: k.kind, number: k.number }),
      )
      .project({
        bytes: s.bytes,
        identifier: k.identifier,
        kind: k.kind,
        number: k.number,
        source: d.source,
      });
  })
  .nest(
    {
      slots: (child, version) =>
        child.rule((r) => {
          const { s } = r.vars({ s: SourceSlot });
          return r
            .atom(SourceSlot, { from: s.from, place: s.place, source: version.source, to: s.to })
            .project({ from: s.from, place: s.place, to: s.to });
        }),
    },
    g.many,
  );

/**
 * The canonical text's digest of each stored version of the given keys (`keys`): what a load's
 * pairing check compares with the converter's output digest after each phase. One probe of
 * `VersionDocument`'s key a version; a version the store does not hold has no row. A call asks at
 * most 1,666,172 keys, the loader's sla over twice the measured cost a key.
 */
export const versionDigestsOf = g
  .query("versionDigestsOf", qti)
  .params({ keys: versionKeys })
  .rule((r, p) => {
    const { k, d } = r.vars({ k: p.keys, d: VersionDocument });
    return r
      .atom(p.keys, { identifier: k.identifier, kind: k.kind, number: k.number })
      .atom(VersionDocument, {
        digest: d.digest,
        identifier: k.identifier,
        kind: k.kind,
        number: k.number,
      })
      .project({ digest: d.digest, identifier: k.identifier, kind: k.kind, number: k.number });
  });

// ---------------------------------------------------------------------------------------------------------------
// The workloads, v1's member order

/**
 * The writer's reads: every read a write decides by, the current reply of a key among them
 * (`itemReplyOf`, `stimulusReplyOf` and `testReplyOf`, the XML a section edit or a partial update
 * starts from).
 */
export const writerReads = [
  choiceRenamesOf,
  contentNameKeysOf,
  documentOf,
  documentsOf,
  feedbackQuestionOf,
  itemReplyOf,
  liveFeedbackOf,
  mediaAbsentOf,
  mediaExtensionsOf,
  mediaUrlsOf,
  modulePathsOf,
  revisionFloor,
  sourceOf,
  standingsOf,
  stimulusReplyOf,
  testReplyOf,
  metadataAt,
  ownerAt,
] as const;

/**
 * The writer's updates: every live write, each taking its times from the database's clock.
 */
export const writerUpdates = [
  continueItemPublished,
  continueStimulusPublished,
  continueTestPublished,
  createItemPublished,
  createStimulusPublished,
  createTestPublished,
  feedbackCreate,
  feedbackWithdraw,
  feedbackWithdrawClearing,
  feedbackWithdrawQuestion,
  itemsMetadataWrite,
  putIfMatchItemPublished,
  putIfMatchStimulusPublished,
  putIfMatchTestPublished,
  putItemPublished,
  putStimulusPublished,
  putTestPublished,
  reviveItemPublished,
  reviveStimulusPublished,
  reviveTestPublished,
  testMetadataWrite,
  withdrawWrite,
] as const;

/**
 * The bulk metadata login reads nothing.
 */
export const metadataReads = [] as const;

/**
 * The bulk metadata login: `POST /api/assessment-items/metadata` alone.
 */
export const metadataUpdates = [itemsMetadataWrite] as const;

/**
 * The loader's reads.
 */
export const loaderReads = [
  documentOf,
  feedbackRowsOf,
  itemTraitsRead,
  keysOfKind,
  mediaAbsentOf,
  mediaExtensionsOf,
  mediaUrlsOf,
  rawXmlPendingOf,
  storedContentRead,
  versionDigestsOf,
] as const;

/**
 * The loader's updates: TimeBack's history as it was, its times and revisions stated, and the floor
 * at the freeze. Dropped from the installation once the freeze's last delta is loaded, so no loaded
 * change follows the store's.
 */
export const loaderUpdates = [
  feedbackLoad,
  floorWrite,
  loadItemPublished,
  loadRawXml,
  loadStimulusPublished,
  loadTestPublished,
  loadWrite,
  mediaVerdictsWrite,
] as const;
