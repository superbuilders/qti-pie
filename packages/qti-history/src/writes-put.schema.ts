/**
 * TimeBack's PUT of an item, a test or a stimulus (lane TIMEBACK-PERF's D1): decided and written in
 * one call under the key's unit lock, whatever another call did before it took the lock, no host
 * read before it. Its one decision is made once, before it writes: the parts below are queries,
 * each bound to a relation parameter of the write (`bind`), so every part reads one state, and
 * every rule that writes reads the parts it is bound.
 *
 * @module
 */

import * as gSchema from "@bjornpagen/grizzle/schema";
import { DocumentRoot } from "@qti-pie/qti/qti/rosters.schema.ts";
import {
  ChangeRevision,
  ChangeSource,
  ChoiceRename,
  DocumentChange,
  DocumentKey,
  DocumentMetadata,
  DocumentOwner,
  DocumentTime,
  DocumentVersion,
  GapRename,
  MetadataFacet,
  MetadataFacetKind,
  MetadataString,
  PutAttempt,
  PutOutcome,
  ResponseRename,
  ResponseShape,
  ResponseValueShift,
  RevisionFloor,
  Standing,
  TestModeKind,
  TestTool,
  TestTools,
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
import { CurrentChange, TimebackLists } from "#qti-history/schema.schema.ts";
import {
  insertItem,
  itemReplyRow,
  mediaFileFacts,
  mediaVerdictFacts,
  insertStimulus,
  putTextFacts,
  referenceFacts,
  type ReplyBody,
  revisionAfter,
  rubricFacts,
  SentKey,
  stampedNow,
  stimulusReplyRow,
  structureFacts,
  successor,
  insertTest,
  testReplyRow,
} from "#qti-history/writes-facts.schema.ts";
import type { QtiRule } from "#qti-history/reads-keys.schema.ts";

/**
 * The installation's top level, every program's layer.
 */
const qti = TimebackLists.layer;

/**
 * A key's identifier.
 */
const DocumentIdentifier = DocumentKey.heading.identifier;

/**
 * The caller's subject, a row where the token carries one.
 */
const subjectParam = gSchema.relationParam({ subject: DocumentOwner.heading.owner });

/**
 * The metadata a PUT sets (`setMetadata`, none to keep the stored one), and its strings' count.
 */
const metadataParam = gSchema.relationParam({
  strings: gSchema.natural,
  value: DocumentMetadata.heading.value,
});

/**
 * The tools a test's PUT sets (`setTools`, none to keep the stored ones), by their count.
 */
const toolsParam = gSchema.relationParam({ tools: gSchema.natural });

/**
 * A test's tools as its PUT sends them (`testTools`).
 */
const testToolsParam = gSchema.relationParam({
  enabled: gSchema.bool,
  place: gSchema.natural,
  tool: TestTool.heading.tool,
});

/**
 * Whether the caller may not write the key's live document (403): it is restricted to its own
 * documents (`ownOnly` without `admin`, beyond-qti-2 `assertMayWrite`) and has no subject, or the
 * document has an owner other than its subject. A document no one owns is any caller's to write
 * (and claim).
 */
export const putForbidden = gSchema
  .query("putForbidden", qti)
  .params({
    admin: gSchema.bool,
    identifier: DocumentIdentifier,
    kind: DocumentRoot.one,
    ownOnly: gSchema.bool,
    subject: subjectParam,
  })
  .rule((r, p) => {
    const { c } = r.vars({ c: CurrentChange });
    return r
      .atom(CurrentChange, {
        identifier: c.identifier,
        kind: p.kind,
        standing: Standing.value.live,
      })
      .select(gSchema.eq(c.identifier, p.identifier))
      .select(gSchema.and(p.ownOnly, gSchema.not(p.admin), gSchema.not(r.semijoin(p.subject, {}))))
      .project({ identifier: c.identifier });
  })
  .rule((r, p) => {
    const { c, o, s } = r.vars({ c: CurrentChange, o: DocumentOwner, s: p.subject });
    return r
      .atom(CurrentChange, {
        hasOwner: gSchema.bool.of(true),
        identifier: c.identifier,
        kind: p.kind,
        ownerSeq: c.ownerSeq,
        standing: Standing.value.live,
      })
      .select(gSchema.eq(c.identifier, p.identifier))
      .atom(DocumentOwner, {
        identifier: c.identifier,
        kind: p.kind,
        owner: o.owner,
        seq: c.ownerSeq,
      })
      .atom(p.subject, { subject: s.subject })
      .select(gSchema.and(p.ownOnly, gSchema.not(p.admin), gSchema.ne(o.owner, s.subject)))
      .project({ identifier: c.identifier });
  });

/**
 * The key's live current change where the caller may write it: what an unconditional PUT follows.
 */
export const putLiveWritable = gSchema
  .query("putLiveWritable", qti)
  .params({
    admin: gSchema.bool,
    identifier: DocumentIdentifier,
    kind: DocumentRoot.one,
    ownOnly: gSchema.bool,
    subject: subjectParam,
  })
  .rule((r, p) => {
    const forbidden = putForbidden.bind({
      admin: p.admin,
      identifier: p.identifier,
      kind: p.kind,
      ownOnly: p.ownOnly,
      subject: p.subject,
    });
    const { c } = r.vars({ c: CurrentChange });
    return r
      .atom(CurrentChange, {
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
        standing: Standing.value.live,
        toolsSeq: c.toolsSeq,
        updatedAt: c.updatedAt,
        version: c.version,
      })
      .select(r.antijoin(forbidden, { identifier: p.identifier }))
      .project({
        createdAt: c.createdAt,
        hasMetadata: c.hasMetadata,
        hasOwner: c.hasOwner,
        hasTools: c.hasTools,
        metadataSeq: c.metadataSeq,
        ownerSeq: c.ownerSeq,
        revision: c.revision,
        seq: c.seq,
        toolsSeq: c.toolsSeq,
        updatedAt: c.updatedAt,
        version: c.version,
      });
  });

/**
 * The key's live current change, whoever may write it: a PUT of a key it does not hold is 404.
 */
export const putLive = gSchema
  .query("putLive", qti)
  .params({ identifier: DocumentIdentifier, kind: DocumentRoot.one })
  .rule((r, p) => {
    const { c } = r.vars({ c: CurrentChange });
    return r
      .atom(CurrentChange, {
        identifier: p.identifier,
        kind: p.kind,
        revision: c.revision,
        standing: Standing.value.live,
      })
      .project({ revision: c.revision });
  });

/**
 * The key's greatest version number: a new version is numbered one above it, never above the
 * current one, which a lost version may follow. One descent of the versions' key, its greatest
 * number as one rule's maximum, so a write reads it as an atom (no row where the key has none).
 */
export const putGreatestVersion = gSchema
  .query("putGreatestVersion", qti)
  .params({ identifier: DocumentIdentifier, kind: DocumentRoot.one })
  .rule((r, p) => {
    const { v } = r.vars({ v: DocumentVersion });
    return r
      .atom(DocumentVersion, { identifier: p.identifier, kind: p.kind, number: v.number })
      .project({ number: r.max(v.number) });
  });

/**
 * The metadata a PUT sets (`setMetadata`, none to keep the stored one), where it differs from the
 * current change's: no row where it is the same value.
 */
export const putMetadataChange = gSchema
  .query("putMetadataChange", qti)
  .params({ identifier: DocumentIdentifier, kind: DocumentRoot.one, setMetadata: metadataParam })
  .rule((r, p) => {
    const { c, m } = r.vars({ c: CurrentChange, m: p.setMetadata });
    return r
      .atom(CurrentChange, {
        hasMetadata: c.hasMetadata,
        identifier: p.identifier,
        kind: p.kind,
        metadataSeq: c.metadataSeq,
        standing: Standing.value.live,
      })
      .atom(p.setMetadata, { strings: m.strings, value: m.value })
      .select(
        gSchema.or(
          gSchema.not(c.hasMetadata),
          r.antijoin(DocumentMetadata, {
            identifier: p.identifier,
            kind: p.kind,
            seq: c.metadataSeq,
            value: m.value,
          }),
        ),
      )
      .project({ strings: m.strings, value: m.value });
  });

/**
 * The owner a PUT claims: its caller's subject, where the document has no owner and the caller is
 * no admin (beyond-qti-2 `claimedOwner`).
 */
export const putOwnerClaim = gSchema
  .query("putOwnerClaim", qti)
  .params({
    admin: gSchema.bool,
    identifier: DocumentIdentifier,
    kind: DocumentRoot.one,
    subject: subjectParam,
  })
  .rule((r, p) => {
    const { c, s } = r.vars({ c: CurrentChange, s: p.subject });
    return r
      .atom(CurrentChange, {
        hasOwner: c.hasOwner,
        identifier: p.identifier,
        kind: p.kind,
        standing: Standing.value.live,
      })
      .atom(p.subject, { subject: s.subject })
      .select(gSchema.and(gSchema.not(c.hasOwner), gSchema.not(p.admin)))
      .project({ owner: s.subject });
  });

/**
 * The tools a test's PUT sets (`setTools`, none to keep the stored ones; `testTools` its tools),
 * where they differ from the current change's: none stored, another count, or a tool one side holds
 * and the other does not.
 */
export const putToolsChange = gSchema
  .query("putToolsChange", qti)
  .params({
    identifier: DocumentIdentifier,
    kind: DocumentRoot.one,
    setTools: toolsParam,
    testTools: testToolsParam,
  })
  .rule((r, p) => {
    const { c, s } = r.vars({ c: CurrentChange, s: p.setTools });
    return r
      .atom(CurrentChange, {
        hasTools: c.hasTools,
        identifier: p.identifier,
        kind: p.kind,
        standing: Standing.value.live,
      })
      .atom(p.setTools, { tools: s.tools })
      .select(gSchema.not(c.hasTools))
      .project({ tools: s.tools });
  })
  .rule((r, p) => {
    const { c, s, t } = r.vars({ c: CurrentChange, s: p.setTools, t: TestTools });
    return r
      .atom(CurrentChange, {
        hasTools: gSchema.bool.of(true),
        identifier: p.identifier,
        kind: p.kind,
        standing: Standing.value.live,
        toolsSeq: c.toolsSeq,
      })
      .atom(p.setTools, { tools: s.tools })
      .atom(TestTools, { identifier: p.identifier, kind: p.kind, seq: c.toolsSeq, tools: t.tools })
      .select(gSchema.ne(s.tools, t.tools))
      .project({ tools: s.tools });
  })
  .rule((r, p) => {
    const { c, s, t } = r.vars({ c: CurrentChange, s: p.setTools, t: p.testTools });
    return r
      .atom(CurrentChange, {
        hasTools: gSchema.bool.of(true),
        identifier: p.identifier,
        kind: p.kind,
        standing: Standing.value.live,
        toolsSeq: c.toolsSeq,
      })
      .atom(p.setTools, { tools: s.tools })
      .atom(p.testTools, { enabled: t.enabled, tool: t.tool })
      .select(
        r.antijoin(TestTool, {
          enabled: t.enabled,
          identifier: p.identifier,
          kind: p.kind,
          seq: c.toolsSeq,
          tool: t.tool,
        }),
      )
      .project({ tools: s.tools });
  })
  .rule((r, p) => {
    const { c, s, t } = r.vars({ c: CurrentChange, s: p.setTools, t: TestTool });
    return r
      .atom(CurrentChange, {
        hasTools: gSchema.bool.of(true),
        identifier: p.identifier,
        kind: p.kind,
        standing: Standing.value.live,
        toolsSeq: c.toolsSeq,
      })
      .atom(p.setTools, { tools: s.tools })
      .atom(TestTool, {
        enabled: t.enabled,
        identifier: p.identifier,
        kind: p.kind,
        seq: c.toolsSeq,
        tool: t.tool,
      })
      .select(r.antijoin(p.testTools, { enabled: t.enabled, tool: t.tool }))
      .project({ tools: s.tools });
  });

/**
 * The version a PUT sends: its document as admission published it, its counts of renames and
 * repairs, its source, and its titles.
 */
const putVersion = {
  digest: gSchema.sha256,
  extractor: VersionDocument.heading.extractor,
  name: VersionDocument.heading.name,
  package: VersionDocument.heading.package,
  path: VersionDocument.heading.path,
  renamedResponses: gSchema.natural,
  renames: gSchema.natural,
  repairs: gSchema.natural,
  rootTitleDigest: gSchema.sha256,
  sentKey: SentKey,
  source: gSchema.sha256,
  sourceIdentifier: VersionDocument.heading.sourceIdentifier,
  titleDigest: gSchema.sha256,
  titleFolded: VersionListing.heading.titleFolded,
  titleOrder: VersionListing.heading.titleOrder,
} as const;

/**
 * What a PUT's decision reads beside the key: the caller's claims and what it sets.
 */
const decisionParams = {
  admin: gSchema.bool,
  identifier: DocumentIdentifier,
  kind: DocumentRoot.one,
  ownOnly: gSchema.bool,
  sentKey: SentKey,
  setMetadata: metadataParam,
  setTools: toolsParam,
  subject: subjectParam,
  testTools: testToolsParam,
} as const;

/**
 * The one decision of a PUT, made once before it writes: the change it inserts where it stores
 * something new, its seq, revision, times and version, each fact's seq, and which facts it writes
 * (`newVersion`, where its sent digest is not the current version's; `setsMetadata`, `claimsOwner`,
 * `setsTools`). No row where the PUT is not admitted or stores nothing new, so it writes nothing
 * and its revision and `updatedAt` stay as they were.
 */
export const putAdvanced = gSchema
  .query("putAdvanced", qti)
  .params(decisionParams)
  .rule((r, p) => {
    const admitted = putLiveWritable.bind({
      admin: p.admin,
      identifier: p.identifier,
      kind: p.kind,
      ownOnly: p.ownOnly,
      subject: p.subject,
    });
    const greatest = putGreatestVersion.bind({ identifier: p.identifier, kind: p.kind });
    const metadataChange = putMetadataChange.bind({
      identifier: p.identifier,
      kind: p.kind,
      setMetadata: p.setMetadata,
    });
    const ownerClaim = putOwnerClaim.bind({
      admin: p.admin,
      identifier: p.identifier,
      kind: p.kind,
      subject: p.subject,
    });
    const toolsChange = putToolsChange.bind({
      identifier: p.identifier,
      kind: p.kind,
      setTools: p.setTools,
      testTools: p.testTools,
    });
    const { c, t, f, s } = r.vars({ c: admitted, f: RevisionFloor, s: VersionSent, t: greatest });
    const newVersion = gSchema.ne(gSchema.sha256Of(gSchema.fromBase64(p.sentKey)), s.sent);
    const setsMetadata = r.semijoin(metadataChange, {});
    const claimsOwner = r.semijoin(ownerClaim, {});
    const setsTools = r.semijoin(toolsChange, {});
    const yes = gSchema.bool.of(true);
    const no = gSchema.bool.of(false);
    const next = successor(c.seq);
    const number = successor(t.number);
    return r
      .atom(admitted, {
        createdAt: c.createdAt,
        hasMetadata: c.hasMetadata,
        hasOwner: c.hasOwner,
        hasTools: c.hasTools,
        metadataSeq: c.metadataSeq,
        ownerSeq: c.ownerSeq,
        revision: c.revision,
        seq: c.seq,
        toolsSeq: c.toolsSeq,
        updatedAt: c.updatedAt,
        version: c.version,
      })
      .atom(greatest, { number: t.number })
      .atom(RevisionFloor, { floor: f.floor, source: ChangeSource.value.store })
      .atom(VersionSent, {
        identifier: p.identifier,
        kind: p.kind,
        number: c.version,
        sent: s.sent,
      })
      .select(gSchema.or(newVersion, setsMetadata, claimsOwner, setsTools))
      .project({
        claimsOwner: gSchema.cond(claimsOwner, yes, no),
        createdAt: c.createdAt,
        floor: f.floor,
        followed: c.revision,
        hasMetadata: gSchema.cond(setsMetadata, yes, c.hasMetadata),
        hasOwner: gSchema.cond(claimsOwner, yes, c.hasOwner),
        hasTools: gSchema.cond(setsTools, yes, c.hasTools),
        metadataSeq: gSchema.cond(setsMetadata, next, c.metadataSeq),
        newVersion: gSchema.cond(newVersion, yes, no),
        number,
        ownerSeq: gSchema.cond(claimsOwner, next, c.ownerSeq),
        revision: revisionAfter(c.revision, f.floor),
        seq: next,
        setsMetadata: gSchema.cond(setsMetadata, yes, no),
        setsTools: gSchema.cond(setsTools, yes, no),
        toolsSeq: gSchema.cond(setsTools, next, c.toolsSeq),
        updatedAt: gSchema.greatest(stampedNow, c.updatedAt, c.createdAt),
        version: gSchema.cond(newVersion, number, c.version),
      });
  });

/**
 * A row of a version's rename and repair facts, as the caller states it: the relation's attributes
 * but the version's key.
 */
const versionRows = {
  choiceRenames: gSchema.relationParam({
    forward: ChoiceRename.heading.forward,
    fresh: ChoiceRename.heading.fresh,
    old: ChoiceRename.heading.old,
    place: ChoiceRename.heading.place,
    renames: ChoiceRename.heading.renames,
    response: ChoiceRename.heading.response,
    set: ChoiceRename.heading.set,
    shape: ChoiceRename.heading.shape,
  }),
  gapRenames: gSchema.relationParam({
    copy: GapRename.heading.copy,
    gap: GapRename.heading.gap,
    place: GapRename.heading.place,
    response: GapRename.heading.response,
  }),
  metadataFacets: gSchema.relationParam({
    facet: MetadataFacetKind.one,
    value: MetadataFacet.heading.value,
  }),
  metadataStrings: gSchema.relationParam({
    depth: gSchema.natural,
    path: MetadataString.heading.path,
    place: gSchema.natural,
    value: MetadataString.heading.value,
  }),
  responseRenames: gSchema.relationParam({
    copy: ResponseRename.heading.copy,
    fresh: ResponseRename.heading.fresh,
    old: ResponseRename.heading.old,
    place: ResponseRename.heading.place,
    renameKind: ResponseRename.heading.renameKind,
    renamedResponses: ResponseRename.heading.renamedResponses,
  }),
  responseShapes: gSchema.relationParam({
    response: ResponseShape.heading.response,
    shape: ResponseShape.heading.shape,
  }),
  responseShifts: gSchema.relationParam({
    offset: ResponseValueShift.heading.offset,
    response: ResponseValueShift.heading.response,
  }),
  versionInteractions: gSchema.relationParam({
    kind: VersionInteraction.heading.kind,
    type: VersionInteraction.heading.type,
  }),
  versionItemCount: gSchema.relationParam({ items: gSchema.natural }),
  versionItemType: gSchema.relationParam({ itemType: VersionItemType.heading.itemType }),
  versionJson: gSchema.relationParam({ bodyDigest: gSchema.sha256, contentDigest: gSchema.sha256 }),
  versionPrompt: gSchema.relationParam({ promptFolded: VersionPrompt.heading.promptFolded }),
  versionRawXml: gSchema.relationParam({ rawXmlDigest: gSchema.sha256 }),
  versionRepairs: gSchema.relationParam({
    place: VersionRepair.heading.place,
    repair: VersionRepair.heading.repair,
    repairs: VersionRepair.heading.repairs,
  }),
  versionTestModes: gSchema.relationParam({
    mode: TestModeKind.one,
    value: VersionTestMode.heading.value,
  }),
} as const;

/**
 * Every fact a PUT writes, each by a rule over its one decision ({@link putAdvanced}) at a revision
 * its If-Match names (`expected`), its refusal where it is not admitted (`PutAttempt`), and the
 * key's reply, read back. Each rule reads the decision's parts as bound queries, all over the one
 * state the call's changes read.
 *
 * @param reply - The key's reply query.
 * @returns The facts, unbound.
 */
const putFactsOf = (reply: ReplyBody) =>
  gSchema
    .transition(qti)
    .params({
      ...versionRows,
      ...decisionParams,
      digest: putVersion.digest,
      expected: gSchema.relationParam({ revision: gSchema.natural }),
      extractor: putVersion.extractor,
      name: putVersion.name,
      package: putVersion.package,
      path: putVersion.path,
      renamedResponses: putVersion.renamedResponses,
      renames: putVersion.renames,
      repairs: putVersion.repairs,
      rootTitleDigest: putVersion.rootTitleDigest,
      source: putVersion.source,
      sourceIdentifier: putVersion.sourceIdentifier,
      titleDigest: putVersion.titleDigest,
      titleFolded: putVersion.titleFolded,
      titleOrder: putVersion.titleOrder,
    })
    .changes((u, p) => {
      const advanced = putAdvanced.bind({
        admin: p.admin,
        identifier: p.identifier,
        kind: p.kind,
        ownOnly: p.ownOnly,
        sentKey: p.sentKey,
        setMetadata: p.setMetadata,
        setTools: p.setTools,
        subject: p.subject,
        testTools: p.testTools,
      });
      const decided = (r: QtiRule) => {
        const { a } = r.vars({ a: advanced });
        const d = r
          .atom(advanced, {
            claimsOwner: a.claimsOwner,
            createdAt: a.createdAt,
            floor: a.floor,
            followed: a.followed,
            hasMetadata: a.hasMetadata,
            hasOwner: a.hasOwner,
            hasTools: a.hasTools,
            metadataSeq: a.metadataSeq,
            newVersion: a.newVersion,
            number: a.number,
            ownerSeq: a.ownerSeq,
            revision: a.revision,
            seq: a.seq,
            setsMetadata: a.setsMetadata,
            setsTools: a.setsTools,
            toolsSeq: a.toolsSeq,
            updatedAt: a.updatedAt,
            version: a.version,
          })
          .atom(p.expected, { revision: a.followed });
        return { a, d };
      };
      const metadataChange = putMetadataChange.bind({
        identifier: p.identifier,
        kind: p.kind,
        setMetadata: p.setMetadata,
      });
      const ownerClaim = putOwnerClaim.bind({
        admin: p.admin,
        identifier: p.identifier,
        kind: p.kind,
        subject: p.subject,
      });
      const toolsChange = putToolsChange.bind({
        identifier: p.identifier,
        kind: p.kind,
        setTools: p.setTools,
        testTools: p.testTools,
      });
      const live = putLive.bind({ identifier: p.identifier, kind: p.kind });
      const forbidden = putForbidden.bind({
        admin: p.admin,
        identifier: p.identifier,
        kind: p.kind,
        ownOnly: p.ownOnly,
        subject: p.subject,
      });
      const writable = putLiveWritable.bind({
        admin: p.admin,
        identifier: p.identifier,
        kind: p.kind,
        ownOnly: p.ownOnly,
        subject: p.subject,
      });
      return [
        u.insert(DocumentChange, (r) => {
          const { a, d } = decided(r);
          return d.project({
            createdAt: a.createdAt,
            floor: a.floor,
            hasMetadata: a.hasMetadata,
            hasOwner: a.hasOwner,
            hasTools: a.hasTools,
            identifier: p.identifier,
            kind: p.kind,
            metadataSeq: a.metadataSeq,
            ownerSeq: a.ownerSeq,
            seq: a.seq,
            source: ChangeSource.value.store,
            standing: Standing.value.live,
            toolsSeq: a.toolsSeq,
            updatedAt: gSchema.cast(DocumentTime, a.updatedAt),
            version: a.version,
          });
        }),
        u.insert(ChangeRevision, (r) => {
          const { a, d } = decided(r);
          return d.project({
            floor: a.floor,
            identifier: p.identifier,
            kind: p.kind,
            revision: a.revision,
            seq: a.seq,
            source: ChangeSource.value.store,
          });
        }),
        u.insert(DocumentVersion, (r) => {
          const { a, d } = decided(r);
          return d.select(a.newVersion).project({
            content: VersionContent.value.kept,
            identifier: p.identifier,
            kind: p.kind,
            number: a.number,
            seq: a.seq,
          });
        }),
        u.insert(VersionSent, (r) => {
          const { a, d } = decided(r);
          return d.select(a.newVersion).project({
            identifier: p.identifier,
            kind: p.kind,
            number: a.number,
            sent: gSchema.sha256Of(gSchema.fromBase64(p.sentKey)),
          });
        }),
        u.insert(VersionDocument, (r) => {
          const { a, d } = decided(r);
          return d.select(a.newVersion).project({
            digest: p.digest,
            extractor: p.extractor,
            identifier: p.identifier,
            kind: p.kind,
            name: p.name,
            number: a.number,
            package: p.package,
            path: p.path,
            renamedResponses: p.renamedResponses,
            renames: p.renames,
            repairs: p.repairs,
            rootTitleDigest: p.rootTitleDigest,
            seq: a.seq,
            source: p.source,
            sourceIdentifier: p.sourceIdentifier,
            titleDigest: p.titleDigest,
          });
        }),
        u.insert(VersionJson, (r) => {
          const { a, d } = decided(r);
          const { s } = r.vars({ s: p.versionJson });
          return d
            .select(a.newVersion)
            .atom(p.versionJson, { bodyDigest: s.bodyDigest, contentDigest: s.contentDigest })
            .project({
              bodyDigest: s.bodyDigest,
              contentDigest: s.contentDigest,
              identifier: p.identifier,
              kind: p.kind,
              number: a.number,
            });
        }),
        u.insert(VersionListing, (r) => {
          const { a, d } = decided(r);
          return d.select(a.newVersion).project({
            identifier: p.identifier,
            kind: p.kind,
            number: a.number,
            titleFolded: p.titleFolded,
            titleOrder: p.titleOrder,
          });
        }),
        u.insert(VersionItemType, (r) => {
          const { a, d } = decided(r);
          const { s } = r.vars({ s: p.versionItemType });
          return d.select(a.newVersion).atom(p.versionItemType, { itemType: s.itemType }).project({
            identifier: p.identifier,
            itemType: s.itemType,
            kind: p.kind,
            number: a.number,
          });
        }),
        u.insert(VersionItemCount, (r) => {
          const { a, d } = decided(r);
          const { s } = r.vars({ s: p.versionItemCount });
          return d
            .select(a.newVersion)
            .atom(p.versionItemCount, { items: s.items })
            .project({ identifier: p.identifier, items: s.items, kind: p.kind, number: a.number });
        }),
        u.insert(VersionTestMode, (r) => {
          const { a, d } = decided(r);
          const { s } = r.vars({ s: p.versionTestModes });
          return d
            .select(a.newVersion)
            .atom(p.versionTestModes, { mode: s.mode, value: s.value })
            .project({
              identifier: p.identifier,
              kind: p.kind,
              mode: s.mode,
              number: a.number,
              value: s.value,
            });
        }),
        u.insert(VersionRawXml, (r) => {
          const { a, d } = decided(r);
          const { s } = r.vars({ s: p.versionRawXml });
          return d
            .select(a.newVersion)
            .atom(p.versionRawXml, { rawXmlDigest: s.rawXmlDigest })
            .project({
              identifier: p.identifier,
              kind: p.kind,
              number: a.number,
              rawXmlDigest: s.rawXmlDigest,
            });
        }),
        u.insert(VersionPrompt, (r) => {
          const { a, d } = decided(r);
          const { s } = r.vars({ s: p.versionPrompt });
          return d
            .select(a.newVersion)
            .atom(p.versionPrompt, { promptFolded: s.promptFolded })
            .project({
              identifier: p.identifier,
              kind: p.kind,
              number: a.number,
              promptFolded: s.promptFolded,
            });
        }),
        u.insert(MetadataFacet, (r) => {
          const { a, d } = decided(r);
          const { s } = r.vars({ s: p.metadataFacets });
          return d
            .select(a.setsMetadata)
            .atom(p.metadataFacets, { facet: s.facet, value: s.value })
            .project({
              facet: s.facet,
              identifier: p.identifier,
              kind: p.kind,
              seq: a.seq,
              value: s.value,
            });
        }),
        u.insert(ChoiceRename, (r) => {
          const { a, d } = decided(r);
          const { n } = r.vars({ n: p.choiceRenames });
          return d
            .select(a.newVersion)
            .atom(p.choiceRenames, {
              forward: n.forward,
              fresh: n.fresh,
              old: n.old,
              place: n.place,
              renames: n.renames,
              response: n.response,
              set: n.set,
              shape: n.shape,
            })
            .project({
              forward: n.forward,
              fresh: n.fresh,
              identifier: p.identifier,
              kind: p.kind,
              number: a.number,
              old: n.old,
              place: n.place,
              renames: n.renames,
              response: n.response,
              set: n.set,
              shape: n.shape,
            });
        }),
        u.insert(GapRename, (r) => {
          const { a, d } = decided(r);
          const { n } = r.vars({ n: p.gapRenames });
          return d
            .select(a.newVersion)
            .atom(p.gapRenames, { copy: n.copy, gap: n.gap, place: n.place, response: n.response })
            .project({
              copy: n.copy,
              gap: n.gap,
              identifier: p.identifier,
              kind: p.kind,
              number: a.number,
              place: n.place,
              response: n.response,
            });
        }),
        u.insert(ResponseRename, (r) => {
          const { a, d } = decided(r);
          const { n } = r.vars({ n: p.responseRenames });
          return d
            .select(a.newVersion)
            .atom(p.responseRenames, {
              copy: n.copy,
              fresh: n.fresh,
              old: n.old,
              place: n.place,
              renameKind: n.renameKind,
              renamedResponses: n.renamedResponses,
            })
            .project({
              copy: n.copy,
              fresh: n.fresh,
              identifier: p.identifier,
              kind: p.kind,
              number: a.number,
              old: n.old,
              place: n.place,
              renameKind: n.renameKind,
              renamedResponses: n.renamedResponses,
            });
        }),
        u.insert(ResponseShape, (r) => {
          const { a, d } = decided(r);
          const { n } = r.vars({ n: p.responseShapes });
          return d
            .select(a.newVersion)
            .atom(p.responseShapes, { response: n.response, shape: n.shape })
            .project({
              identifier: p.identifier,
              kind: p.kind,
              number: a.number,
              response: n.response,
              shape: n.shape,
            });
        }),
        u.insert(ResponseValueShift, (r) => {
          const { a, d } = decided(r);
          const { n } = r.vars({ n: p.responseShifts });
          return d
            .select(a.newVersion)
            .atom(p.responseShifts, { offset: n.offset, response: n.response })
            .project({
              identifier: p.identifier,
              kind: p.kind,
              number: a.number,
              offset: n.offset,
              response: n.response,
            });
        }),
        u.insert(VersionInteraction, (r) => {
          const { a, d } = decided(r);
          const { n } = r.vars({ n: p.versionInteractions });
          return d
            .select(a.newVersion)
            .atom(p.versionInteractions, { kind: n.kind, type: n.type })
            .project({ identifier: p.identifier, kind: n.kind, number: a.number, type: n.type });
        }),
        u.insert(VersionRepair, (r) => {
          const { a, d } = decided(r);
          const { n } = r.vars({ n: p.versionRepairs });
          return d
            .select(a.newVersion)
            .atom(p.versionRepairs, { place: n.place, repair: n.repair, repairs: n.repairs })
            .project({
              identifier: p.identifier,
              kind: p.kind,
              number: a.number,
              place: n.place,
              repair: n.repair,
              repairs: n.repairs,
            });
        }),
        u.insert(DocumentMetadata, (r) => {
          const { a, d } = decided(r);
          const { m } = r.vars({ m: metadataChange });
          return d
            .select(a.setsMetadata)
            .atom(metadataChange, { strings: m.strings, value: m.value })
            .project({
              identifier: p.identifier,
              kind: p.kind,
              seq: a.seq,
              strings: m.strings,
              value: m.value,
            });
        }),
        u.insert(MetadataString, (r) => {
          const { a, d } = decided(r);
          const { m, s } = r.vars({ m: metadataChange, s: p.metadataStrings });
          return d
            .select(a.setsMetadata)
            .atom(metadataChange, { strings: m.strings })
            .atom(p.metadataStrings, {
              depth: s.depth,
              path: s.path,
              place: s.place,
              value: s.value,
            })
            .project({
              depth: s.depth,
              identifier: p.identifier,
              kind: p.kind,
              path: s.path,
              place: s.place,
              seq: a.seq,
              strings: m.strings,
              value: s.value,
            });
        }),
        u.insert(DocumentOwner, (r) => {
          const { a, d } = decided(r);
          const { o } = r.vars({ o: ownerClaim });
          return d
            .select(a.claimsOwner)
            .atom(ownerClaim, { owner: o.owner })
            .project({ identifier: p.identifier, kind: p.kind, owner: o.owner, seq: a.seq });
        }),
        u.insert(TestTools, (r) => {
          const { a, d } = decided(r);
          const { t } = r.vars({ t: toolsChange });
          return d
            .select(a.setsTools)
            .atom(toolsChange, { tools: t.tools })
            .project({ identifier: p.identifier, kind: p.kind, seq: a.seq, tools: t.tools });
        }),
        u.insert(TestTool, (r) => {
          const { a, d } = decided(r);
          const { t, s } = r.vars({ s: p.testTools, t: toolsChange });
          return d
            .select(a.setsTools)
            .atom(toolsChange, { tools: t.tools })
            .atom(p.testTools, { enabled: s.enabled, place: s.place, tool: s.tool })
            .project({
              enabled: s.enabled,
              identifier: p.identifier,
              kind: p.kind,
              place: s.place,
              seq: a.seq,
              tool: s.tool,
              tools: t.tools,
            });
        }),
        u.insert(PutAttempt, (r) =>
          r
            .select(r.antijoin(live, {}))
            .project({ identifier: p.identifier, kind: p.kind, outcome: PutOutcome.value.missing }),
        ),
        u.insert(PutAttempt, (r) =>
          r.select(r.semijoin(forbidden, {})).project({
            identifier: p.identifier,
            kind: p.kind,
            outcome: PutOutcome.value.forbidden,
          }),
        ),
        u.insert(PutAttempt, (r) => {
          const { w } = r.vars({ w: writable });
          return r
            .atom(writable, { revision: w.revision })
            .select(r.antijoin(p.expected, { revision: w.revision }))
            .project({
              identifier: p.identifier,
              kind: p.kind,
              outcome: PutOutcome.value.mismatch,
            });
        }),
        u.readBack("reply", reply),
      ];
    });

/**
 * The texts a PUT publishes beside pantry's package (each stored by its digest), its media files,
 * the key each external reference names, and every outside media address's verdict.
 */
const putPublishFacts = gSchema.parallel(putTextFacts, mediaFileFacts, referenceFacts, mediaVerdictFacts);

/**
 * An unconditional PUT's facts: a conditional one's at the revision of the key's live change
 * ({@link putLive}), which the change it follows always holds, so it follows the key's live change
 * wherever the caller may write it.
 */
const unconditionally = (reply: ReplyBody) => putFactsOf(reply).bind({ expected: putLive });

/**
 * A conditional PUT's facts: the change it follows at a revision its If-Match names (`expected`).
 */
const conditionally = (reply: ReplyBody) => putFactsOf(reply);

/**
 * An unconditional PUT of an item (TimeBack's `PUT /api/assessment-items/:identifier` without
 * If-Match): last writer wins. It answers its key's reply, or is refused under "No PUT of a missing
 * key" (404) or "No PUT the caller may not make" (403), rolled back whole. Two PUTs of one key at
 * once are taken one after the other by its unit lock; two of the same new content publish one
 * package, named by its content's digest, the second's facts the first's exact repeat.
 */
export const putItemPublished = gSchema.updateProgram(
  "putItemPublished",
  qti,
  gSchema.call,
  gSchema.parallel(insertItem, unconditionally(itemReplyRow), putPublishFacts, rubricFacts),
  [],
  [],
  () => [],
);

/**
 * A conditional PUT of an item (with If-Match, `expected` the revisions its strong tags name): as
 * {@link putItemPublished}, and refused under "No PUT at another revision" (412) where the document
 * is at none of them.
 */
export const putIfMatchItemPublished = gSchema.updateProgram(
  "putIfMatchItemPublished",
  qti,
  gSchema.call,
  gSchema.parallel(insertItem, conditionally(itemReplyRow), putPublishFacts, rubricFacts),
  [],
  [],
  () => [],
);

/**
 * An unconditional PUT of a stimulus, as {@link putItemPublished}.
 */
export const putStimulusPublished = gSchema.updateProgram(
  "putStimulusPublished",
  qti,
  gSchema.call,
  gSchema.parallel(insertStimulus, unconditionally(stimulusReplyRow), putPublishFacts),
  [],
  [],
  () => [],
);

/**
 * A conditional PUT of a stimulus, as {@link putIfMatchItemPublished}.
 */
export const putIfMatchStimulusPublished = gSchema.updateProgram(
  "putIfMatchStimulusPublished",
  qti,
  gSchema.call,
  gSchema.parallel(insertStimulus, conditionally(stimulusReplyRow), putPublishFacts),
  [],
  [],
  () => [],
);

/**
 * An unconditional PUT of a test, as {@link putItemPublished}.
 */
export const putTestPublished = gSchema.updateProgram(
  "putTestPublished",
  qti,
  gSchema.call,
  gSchema.parallel(insertTest, unconditionally(testReplyRow), putPublishFacts, structureFacts),
  [],
  [],
  () => [],
);

/**
 * A conditional PUT of a test, as {@link putIfMatchItemPublished}.
 */
export const putIfMatchTestPublished = gSchema.updateProgram(
  "putIfMatchTestPublished",
  qti,
  gSchema.call,
  gSchema.parallel(insertTest, conditionally(testReplyRow), putPublishFacts, structureFacts),
  [],
  [],
  () => [],
);
