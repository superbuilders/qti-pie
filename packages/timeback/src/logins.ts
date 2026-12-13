/**
 * Timeback's logins over its level and their programs: the reader's, which serves every GET whose
 * cost its input bounds, by key or by page, as one statement of key probes over the texts each
 * write stores ({@link itemReplyOf}, {@link stimulusReplyOf}, {@link testReplyOf}, {@link replyAt},
 * {@link testItemsOf}, {@link testItemListingsOf}) or one index range a window; the scan login's,
 * which serves every list read whose cost the store's data bounds (a count, a search, a pattern, a
 * filter that walks its keys), under an sla of its own; the writer's, which serves every live write
 * as one keyed read, then one ChangeSet; and the loader's, which states TimeBack's history as it
 * was, its times and revisions included, and writes the revision floor at the freeze. The login is
 * the trust boundary: a process that serves reads holds no write, and a live writer states no time,
 * no revision and no source, which its members compute from the database's clock, the change they
 * follow and the floor. The loader's login is dropped once the freeze's last delta is loaded.
 *
 * **Every write is one call of one member** after one keyed read ({@link documentOf}, or
 * {@link documentsOf} for many keys): the API decides 404, 403 and 412 from what it read, in RFC
 * 9110's order, then writes, naming the change it read (`read`) and the seq after it (`seq`). A
 * live write's change follows that change: it is inserted only where the change at `read` stands
 * as the member continues it (live, or withdrawn for a revival), with `createdAt` carried or set,
 * `updatedAt` the database's clock never below the change it follows, and its revision one past
 * the greater of the revision it follows and the floor. A write that read a change another write
 * has since followed meets that write's row at `(kind, identifier, seq)`, whose stamped `at` makes
 * it another row, and is refused whole, its package with it: a stale If-Match, or a lost race the
 * API reads again. A write whose `read` names no change so standing inserts no change: its facts,
 * which no change of their own names, are refused by the laws, and a write of no facts answers
 * `unchanged`, which the API answers as the conflict it is, since every live write adds a change.
 *
 * - {@link createWrite}, {@link continueWrite} and {@link reviveWrite}: a create; a change of a live
 *   key (a PUT, a metadata or tools edit, an owner's claim, a withdrawal); a revival.
 * - The nine published writes, {@link createItemPublished} and its kin, one per root kind and step
 *   (an item publish names no test relation, design T): each with pantry's write of its root kind's
 *   one-document package, named by its bundle's SHA-256 (`bundleDigestOf` of
 *   `#timeback/bundle.ts`), with its text's JSON and slots and the keys its external references
 *   name. A package already stored with the same bundle (a revert, or AlphaTest's copy) is the same
 *   name, so the write's package facts are exact repeats that insert nothing, and its version names
 *   that package. A PUT whose sent digest is the current version's (`documentOf`'s `sent`, the
 *   comparison text's, `VersionSent`) adds no version; every publish states its version's.
 * - {@link itemsMetadataWrite}: `POST /api/assessment-items/metadata`, one change of each of many
 *   live items, atomically.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { QtiIdentifier } from "@qti-pie/pantry/qti/limits.ts";
import type { LoginLimit } from "@qti-pie/pantry/qti/logins.ts";
import {
  insertItemWrite,
  insertStimulusWrite,
  insertTestWrite,
  itemTraitsOf,
  storedContentOf,
} from "@qti-pie/pantry/qti/logins.ts";
import { rubricRowsOf } from "@qti-pie/ledger/rubrics.ts";
import { DocumentRoot } from "@qti-pie/pantry/qti/rosters.ts";
import { Qti } from "@qti-pie/pantry/qti/schema.ts";
import { facetPageMembers, facetScanMembers } from "#timeback/facet-lists.ts";
import { filterPageMembers, filterScanMembers } from "#timeback/filters.ts";
import { createdOrdinalOf } from "#timeback/ordinal.ts";
import { stampedNow } from "#timeback/stamp.ts";
import {
  feedbackCreate,
  feedbackLoad,
  feedbackOf,
  feedbackQuestionOf,
  feedbackRowsOf,
  feedbackWithdraw,
  feedbackWithdrawClearing,
  feedbackWithdrawQuestion,
  liveFeedbackOf,
} from "#timeback/feedback.ts";
import {
  BodyContent,
  BodySlot,
  ChangeRevision,
  ChangeSource,
  ChoiceRename,
  ContentJson,
  CurrentChange,
  DocumentChange,
  DocumentIdentifier,
  DocumentKey,
  DocumentMetadata,
  DocumentOwner,
  DocumentTime,
  DocumentVersion,
  GapRename,
  IdentifierFold,
  JsonSlot,
  JsonSlotMedia,
  ListFactValue,
  ListFold,
  PromptFold,
  KeyClosed,
  LiveEntry,
  MediaAbsent,
  MediaAddress,
  MediaContentName,
  MediaContentNameText,
  MediaExtension,
  MediaFile,
  MediaSuperseded,
  MediaUrl,
  MetadataFacet,
  MetadataFacetKind,
  MetadataJson,
  MetadataPath,
  MetadataString,
  MetadataText,
  ModulePath,
  OwnerSub,
  ResponseRename,
  ResponseValueShift,
  PutAttempt,
  PutOutcome,
  RawXmlBytes,
  RevisionFloor,
  SourceBytes,
  SourceSlot,
  ResponseShape,
  TitleBytes,
  TestTools,
  VersionListing,
  VersionContent,
  ToolName,
  Standing,
  StructureAttribute,
  StructureItemRef,
  StructureNestedRef,
  StructureOutcome,
  StructurePart,
  StructureRule,
  StructureSection,
  TestModeKind,
  TestTool,
  Timeback,
  TimebackLists,
  VersionDocument,
  VersionSent,
  VersionInteraction,
  VersionJson,
  VersionRepair,
  VersionItemCount,
  VersionItemType,
  VersionPrompt,
  VersionRawXml,
  VersionTestMode,
} from "#timeback/schema.ts";

/**
 * Pantry's stored texts, which grading reads.
 */
const { Content } = Qti.relations;

/**
 * The writer role: `Qti` whole and Timeback's level whole, the least grizzle admits for a program
 * over `Qti` (pantry's writes) beside one over the level. Every relation is closed, so it inserts
 * and never updates or deletes.
 */
export const Writer = g.role(TimebackLists, "writer", g.wholeEntriesOf(TimebackLists), {
  contexts: [],
  scope: {},
  writes: g.wholeWritesOf(TimebackLists),
});

/**
 * The loader role: as the writer's, for the bulk load's own login.
 */
export const Loader = g.role(TimebackLists, "loader", g.wholeEntriesOf(TimebackLists), {
  contexts: [],
  scope: {},
  writes: g.wholeWritesOf(TimebackLists),
});

/**
 * The bulk metadata role: {@link itemsMetadataWrite} alone, whose one atomic call changes up to
 * {@link itemsMetadataMax} keys, so its own login carries its `sla` and its sessions and the
 * writer's carry neither (QTI-service, 2026-12-11). It writes only what that program writes, each
 * key's change, its revision, metadata and strings, by `"insert"` (INSERT and SELECT on those
 * tables, no UPDATE or DELETE), and holds no other write. It reads every relation whole, SELECT on
 * their views: a program over `Timeback`, a level above `Qti`, runs only on a role holding every
 * relation of it whole (grizzle's `OutsideRole` at `workload`, as pantry's `Uploader` notes), so
 * that is the least grizzle admits for this program.
 */
export const MetadataWriter = g.role(TimebackLists, "metadata", g.wholeEntriesOf(TimebackLists), {
  contexts: [],
  scope: {},
  writes: g.writesUnder("insert", [
    "ChangeRevision",
    "DocumentChange",
    "DocumentMetadata",
    "MetadataString",
  ]),
});

/**
 * The reader role: every relation whole, writing nothing.
 */
export const Reader = g.role(TimebackLists, "reader", g.wholeEntriesOf(TimebackLists), {
  contexts: [],
  scope: {},
  writes: {},
});

/**
 * The scan role: as the reader's, every relation whole and writing nothing, for the scan login's
 * own sessions (grizzle puts every role in exactly one login).
 */
export const Scanner = g.role(TimebackLists, "scan", g.wholeEntriesOf(TimebackLists), {
  contexts: [],
  scope: {},
  writes: {},
});

/**
 * A key's kind as a term.
 */
type KindTerm = g.TermOf<
  ReturnType<typeof g.closedId<typeof DocumentRoot>>,
  unknown,
  g.InputOrigin
>;

/**
 * A key and the change whose metadata holds, as parent variables of an attachment.
 */
interface MetadataTerms {
  readonly hasMetadata: g.TermOf<typeof g.bool, unknown, g.InputOrigin>;
  readonly identifier: g.TermOf<typeof DocumentIdentifier, unknown, g.InputOrigin>;
  readonly kind: KindTerm;
  readonly metadataSeq: g.TermOf<typeof g.natural, unknown, g.InputOrigin>;
}

/**
 * A key's row, as parent variables of its attachments: the key and the changes whose owner,
 * metadata and tools hold.
 */
interface KeyTerms extends MetadataTerms {
  readonly hasOwner: g.TermOf<typeof g.bool, unknown, g.InputOrigin>;
  readonly hasTools: g.TermOf<typeof g.bool, unknown, g.InputOrigin>;
  readonly ownerSeq: g.TermOf<typeof g.natural, unknown, g.InputOrigin>;
  readonly toolsSeq: g.TermOf<typeof g.natural, unknown, g.InputOrigin>;
}

/**
 * Build the owner the key's latest change names: one row, or none where it is unowned, read only
 * where the change says one is present.
 *
 * @param at - The key's row.
 * @returns The owner.
 */
const ownerOf = (at: KeyTerms) =>
  g.query(Timeback).rule((r) => {
    const { owner } = g.v(DocumentOwner, "owner");

    return r
      .match(DocumentOwner, {
        identifier: at.identifier,
        kind: at.kind,
        owner,
        seq: at.ownerSeq,
      })
      .where(at.hasOwner)
      .find({ owner });
  });

/**
 * Build the metadata value the key's latest change names: one row, or none where it holds none.
 *
 * @param at - The key's row.
 * @returns The value, as its JCS text.
 */
const metadataOf = (at: MetadataTerms) =>
  g.query(Timeback).rule((r) => {
    const { seq, value } = g.v(DocumentMetadata, "metadata");

    return r
      .match(DocumentMetadata, { identifier: at.identifier, kind: at.kind, seq, value })
      .where(g.Logic.and([at.hasMetadata, g.Logic.eq(seq, at.metadataSeq)]))
      .find({ seq, value });
  });

/**
 * Build a test's `toolsEnabled` the key's latest change names: a row a tool, read only where the
 * change holds tools, so the parent's `hasTools` tells an empty `toolsEnabled` (true, no row) from
 * none at all (false).
 *
 * @param at - The key's row.
 * @returns The tools.
 */
const toolsOf = (at: Pick<KeyTerms, "hasTools" | "identifier" | "kind" | "toolsSeq">) =>
  g.query(Timeback).rule((r) => {
    const { enabled, tool } = g.v(TestTool, "tool");

    return r
      .match(TestTool, {
        enabled,
        identifier: at.identifier,
        kind: at.kind,
        seq: at.toolsSeq,
        tool,
      })
      .where(at.hasTools)
      .find({ enabled, tool });
  });

/**
 * Build the source digest of a key's version: one row, or none where the store never read its
 * source.
 *
 * @param at - The key and the version.
 * @returns The source's digest.
 */
const sourceDigestOf = (at: {
  readonly identifier: g.TermOf<typeof DocumentIdentifier, unknown, g.InputOrigin>;
  readonly kind: KindTerm;
  readonly version: g.TermOf<typeof g.natural, unknown, g.InputOrigin>;
}) =>
  g.query(Timeback).rule((r) => {
    const { source } = g.v(VersionDocument, "source");

    return r
      .match(VersionDocument, {
        identifier: at.identifier,
        kind: at.kind,
        number: at.version,
        source,
      })
      .find({ digest: source });
  });

/**
 * One key as a write needs it, by `(kind, identifier)`: its name; its latest change (seq, revision,
 * `createdAt`, `updatedAt`, standing, its version, and the changes whose owner, metadata and tools
 * hold, with their presence); that version's document; its sent digest (`sent`, `sentDigestOf` of
 * `#timeback/sent.ts`), which a PUT's route compares with its own document's before it converts
 * anything, an equal one with equal metadata and owner answering the current reply and writing
 * nothing, as upstream's `changesNothing` did; that version's source digest; and the owner and the
 * metadata object the latest change names, each a set of one row or none. A write decides its
 * preconditions (If-Match, If-None-Match), standing, owner and metadata against this row first; an
 * equal sent digest then means no new version, never no change. One statement of key probes, the
 * latest change a stored derived row.
 */
export const documentOf = g.answered(
  g
    .query(Timeback)
    .rule((r) => {
      const kind = g.param("kind", g.closedId(DocumentRoot));
      const identifier = g.param("identifier", DocumentIdentifier);
      const {
        at,
        createdAt,
        hasMetadata,
        hasOwner,
        hasTools,
        metadataSeq,
        ownerSeq,
        revision,
        seq,
        standing,
        toolsSeq,
        updatedAt,
        version,
      } = g.v(CurrentChange, "latest");
      const { digest, name, package: pkg, path } = g.v(VersionDocument, "document");
      const { sent } = g.v(VersionSent, "sent");

      return r
        .match(CurrentChange, {
          at,
          createdAt,
          hasMetadata,
          hasOwner,
          hasTools,
          identifier,
          kind,
          metadataSeq,
          ownerSeq,
          revision,
          seq,
          standing,
          toolsSeq,
          updatedAt,
          version,
        })
        .match(VersionDocument, {
          digest,
          identifier,
          kind,
          name,
          number: version,
          package: pkg,
          path,
        })
        .match(VersionSent, { identifier, kind, number: version, sent })
        .find({
          at,
          createdAt,
          digest,
          hasMetadata,
          hasOwner,
          hasTools,
          identifier,
          kind,
          metadataSeq,
          name,
          ownerSeq,
          package: pkg,
          path,
          revision,
          sent,
          seq,
          standing,
          toolsSeq,
          updatedAt,
          version,
        });
    })
    .attach("source", (key) => sourceDigestOf(key), "array")
    .attach("owner", (key) => ownerOf(key), "array")
    .attach("metadata", (key) => metadataOf(key), "array")
    .attach("tools", (key) => toolsOf(key), "array"),
);

/**
 * Build an item version's interaction type: one row, read only where the version is an item's.
 *
 * @param at - The version's key.
 * @returns Its interaction type.
 */
const interactionOf = (at: {
  readonly identifier: g.TermOf<typeof DocumentIdentifier, unknown, g.InputOrigin>;
  readonly kind: KindTerm;
  readonly number: g.TermOf<typeof g.natural, unknown, g.InputOrigin>;
}) =>
  g.query(Timeback).rule((r) => {
    const { type } = g.v(VersionInteraction, "interaction");

    return r
      .match(VersionInteraction, {
        identifier: at.identifier,
        kind: "item",
        number: at.number,
        type,
      })
      .where(g.Logic.eq(at.kind, "item"))
      .find({ type });
  });

/**
 * A version's served texts, as parent variables of their slot reads: its source and its count of
 * slots, its content JSON's count of slots, and its body's digest and count of slots.
 */
interface ReplyTerms {
  readonly bodyDigest: g.TermOf<typeof g.sha256, unknown, g.InputOrigin>;
  readonly bodySlotCount: g.TermOf<typeof g.natural, unknown, g.InputOrigin>;
  readonly contentDigest: g.TermOf<typeof g.sha256, unknown, g.InputOrigin>;
  readonly jsonSlotCount: g.TermOf<typeof g.natural, unknown, g.InputOrigin>;
  readonly source: g.TermOf<typeof g.sha256, unknown, g.InputOrigin>;
  readonly sourceSlotCount: g.TermOf<typeof g.natural, unknown, g.InputOrigin>;
  readonly xmlSlots: g.TermOf<typeof g.natural, unknown, g.InputOrigin>;
}

/**
 * Build the slots of a version's source: one range of `SourceSlot`, each media address's octet
 * range and the digest a reply writes a fresh address of there; read only where the source holds
 * any.
 *
 * @param at - The version's row.
 * @returns Each slot.
 */
const sourceSlotsOf = (at: Pick<ReplyTerms, "source" | "sourceSlotCount">) =>
  g.query(Timeback).rule((r) => {
    const { encoding, from, mediaDigest, place, to } = g.v(SourceSlot, "sourceSlot");

    return r
      .match(SourceSlot, { encoding, from, mediaDigest, place, source: at.source, to })
      .where(g.Logic.gt(at.sourceSlotCount, 0n))
      .find({ encoding, from, mediaDigest, place, to });
  });

/**
 * Build the slots of a version's content JSON: one range of `JsonSlot`, its `rawXml` slot and each
 * media slot.
 *
 * @param at - The version's row.
 * @returns Each slot.
 */
const jsonSlotsOf = (at: ReplyTerms) =>
  g.query(Timeback).rule((r) => {
    const { encoding, fill, from, place, to } = g.v(JsonSlot, "jsonSlot");

    return r
      .match(JsonSlot, { contentDigest: at.contentDigest, encoding, fill, from, place, to })
      .where(g.Logic.gt(at.jsonSlotCount, 0n))
      .find({ encoding, fill, from, place, to });
  });

/**
 * Build the media fills of a version's content JSON: one range of `JsonSlotMedia`, read only where
 * the JSON holds a slot beside its `rawXml`.
 *
 * @param at - The version's row.
 * @returns Each media slot's place and digest.
 */
const jsonMediaOf = (at: ReplyTerms) =>
  g.query(Timeback).rule((r) => {
    const { mediaDigest, place } = g.v(JsonSlotMedia, "jsonSlotMedia");

    return r
      .match(JsonSlotMedia, { contentDigest: at.contentDigest, mediaDigest, place })
      .where(g.Logic.gt(at.jsonSlotCount, at.xmlSlots))
      .find({ mediaDigest, place });
  });

/**
 * Build the slots of a version's body: one range of `BodySlot`, read only where the body holds any.
 *
 * @param at - The version's row.
 * @returns Each slot.
 */
const bodySlotsOf = (at: Pick<ReplyTerms, "bodyDigest" | "bodySlotCount">) =>
  g.query(Timeback).rule((r) => {
    const { encoding, from, mediaDigest, place, to } = g.v(BodySlot, "bodySlot");

    return r
      .match(BodySlot, { bodyDigest: at.bodyDigest, encoding, from, mediaDigest, place, to })
      .where(g.Logic.gt(at.bodySlotCount, 0n))
      .find({ encoding, from, mediaDigest, place, to });
  });

/**
 * A test version's package and path, as parent variables of its structure's reads: only
 * {@link testReplyOfKey} reads them, so no read is gated by its kind.
 */
interface StructureTerms {
  readonly package: g.TermOf<typeof VersionDocument.fields.package, unknown, g.InputOrigin>;
  readonly path: g.TermOf<typeof VersionDocument.fields.path, unknown, g.InputOrigin>;
}

/**
 * Build a test version's parts, each by its ordinal (`TestStructure`'s family of
 * `#timeback/schema.ts`).
 *
 * @param at - The version's row.
 * @returns Each part.
 */
const structurePartsOf = (at: StructureTerms) =>
  g
    .query(Timeback)
    .rule((r) => {
      const { part, start } = g.v(StructurePart, "structurePart");

      return r
        .match(StructurePart, { package: at.package, part, path: at.path, start })
        .find({ part, start });
    })
    .orderBy(["part", "asc"]);

/**
 * Build a test version's direct sections, each by its part and ordinal.
 *
 * @param at - The version's row.
 * @returns Each section.
 */
const structureSectionsOf = (at: StructureTerms) =>
  g
    .query(Timeback)
    .rule((r) => {
      const { fixed, ordinal, part, required, start, visible } = g.v(
        StructureSection,
        "structureSection",
      );

      return r
        .match(StructureSection, {
          fixed,
          ordinal,
          package: at.package,
          part,
          path: at.path,
          required,
          start,
          visible,
        })
        .find({ fixed, ordinal, part, required, start, visible });
    })
    .orderBy(["part", "asc"], ["ordinal", "asc"]);

/**
 * Build the attributes a test version's parts, direct sections and item refs carry, each by its
 * element's position and its name (a part's identifier and modes, a section's identifier and
 * title, an item ref's href): one range, a row only for an attribute the source wrote, so an
 * absent row is an attribute left out and a row of no bytes one written empty.
 *
 * @param at - The version's row.
 * @returns Each attribute's element, name and value.
 */
const structureAttributesOf = (at: StructureTerms) =>
  g
    .query(Timeback)
    .rule((r) => {
      const { name, start, value } = g.v(StructureAttribute, "structureAttribute");

      return r
        .match(StructureAttribute, { name, package: at.package, path: at.path, start, value })
        .find({ name, start, value });
    })
    .orderBy(["start", "asc"]);

/**
 * Build a test version's item refs, each by its position, with the item key it names and where it
 * stands; the href each serves is its `href` attribute ({@link structureAttributesOf}) at its
 * position.
 *
 * @param at - The version's row.
 * @returns Each item ref.
 */
const structureRefsOf = (at: StructureTerms) =>
  g
    .query(Timeback)
    .rule((r) => {
      const { identifier, part, place, section, start } = g.v(StructureItemRef, "structureRef");

      return r
        .match(StructureItemRef, {
          identifier,
          package: at.package,
          part,
          path: at.path,
          place,
          section,
          start,
        })
        .find({ identifier, part, place, section, start });
    })
    .orderBy(["start", "asc"]);

/**
 * Build a test version's refs of nested sections, each by its position, with its innermost
 * section's identifier; a ref with none is its part-direct section's own.
 *
 * @param at - The version's row.
 * @returns Each nested ref.
 */
const structureNestedRefsOf = (at: StructureTerms) =>
  g
    .query(Timeback)
    .rule((r) => {
      const { section, start } = g.v(StructureNestedRef, "structureNested");

      return r
        .match(StructureNestedRef, { package: at.package, path: at.path, section, start })
        .find({ section, start });
    })
    .orderBy(["start", "asc"]);

/**
 * Build a test version's rules, each by its holder's position, its kind and its place.
 *
 * @param at - The version's row.
 * @returns Each rule's content value, as JSON text.
 */
const structureRulesOf = (at: StructureTerms) =>
  g
    .query(Timeback)
    .rule((r) => {
      const { json, owner, ownerKind, place, rule } = g.v(StructureRule, "structureRule");

      return r
        .match(StructureRule, {
          json,
          owner,
          ownerKind,
          package: at.package,
          path: at.path,
          place,
          rule,
        })
        .find({ json, owner, ownerKind, place, rule });
    })
    .orderBy(["owner", "asc"], ["place", "asc"]);

/**
 * Build a test version's outcome declarations, each by its place, as JSON text.
 *
 * @param at - The version's row.
 * @returns Each declaration.
 */
const structureOutcomesOf = (at: StructureTerms) =>
  g
    .query(Timeback)
    .rule((r) => {
      const { json, place } = g.v(StructureOutcome, "structureOutcome");

      return r
        .match(StructureOutcome, { json, package: at.package, path: at.path, place })
        .find({ json, place });
    })
    .orderBy(["place", "asc"]);

/**
 * The kinds whose reply is their texts and metadata alone: an item's and a stimulus's.
 */
type TextKind = "item" | "stimulus";

/**
 * A GET of an item's or a stimulus's current document, one statement (Echo): exactly what its reply
 * serves (QTI-service's `items/reply.ts` and `stimuli/reply.ts` at wip/QTISVC-INT 90d2abd4): the
 * key, its latest change's revision and times, its current version's number and sent digest
 * (`sent`, ruling K's, which an unchanged PUT compares with its own in this one call), and that
 * version's served texts: its source (`rawXml`), the source's content JSON and the version's body,
 * each stored whole as bytes, with each text's slots, every one a range of its relation at its key,
 * joined by the host (`servedTextsOf` of `#timeback/splice.ts`), which fills each slot with a fresh
 * address of its digest; and the metadata the change names. The kind is fixed, so the plan holds no
 * branch of another kind's: no owner, tools, interaction type, column title or test structure,
 * which no reply of these kinds serves (lane READ-SPLIT, Q1). No row: no such key, or the key
 * withdrawn, 404.
 *
 * Bound, first principles: one probe of each of `CurrentChange`, `VersionDocument`,
 * `VersionJson`, `VersionSent`, `SourceBytes`, `ContentJson` and `BodyContent` by its key, one of
 * `DocumentMetadata` where the change holds metadata, and one range of each slot relation where its
 * text holds slots: at most twelve index descents and, for a media-free item, seven rows (eight
 * with metadata).
 *
 * @param kind - The key's kind.
 * @param key - The key's identifier.
 * @returns The reply.
 */
const textReplyOfKey = <PI, O>(
  kind: TextKind,
  key: { readonly identifier: g.TermOf<typeof DocumentIdentifier, PI, O> },
) =>
  g
    .query(Timeback)
    .rule((r) => {
      const { identifier } = key;
      const { createdAt, hasMetadata, metadataSeq, revision, standing, updatedAt, version } = g.v(
        CurrentChange,
        "replyLatest",
      );
      const { source } = g.v(VersionDocument, "replyDocument");
      const { bodyDigest, contentDigest } = g.v(VersionJson, "replyVersionJson");
      const { sent } = g.v(VersionSent, "replySent");
      const { bytes: rawXml, slots: sourceSlotCount } = g.v(SourceBytes, "replySource");
      const { slots: jsonSlotCount, text: content, xmlSlots } = g.v(ContentJson, "replyJson");
      const { body, slots: bodySlotCount } = g.v(BodyContent, "replyBodyText");

      return r
        .match(CurrentChange, {
          createdAt,
          hasMetadata,
          identifier,
          kind,
          metadataSeq,
          revision,
          standing,
          updatedAt,
          version,
        })
        .where(g.Logic.eq(standing, "live"))
        .match(VersionDocument, { identifier, kind, number: version, source })
        .match(VersionJson, { bodyDigest, contentDigest, identifier, kind, number: version })
        .match(VersionSent, { identifier, kind, number: version, sent })
        .match(SourceBytes, { bytes: rawXml, slots: sourceSlotCount, source })
        .match(ContentJson, { contentDigest, slots: jsonSlotCount, text: content, xmlSlots })
        .match(BodyContent, { body, bodyDigest, slots: bodySlotCount })
        .find({
          body,
          bodyDigest,
          bodySlotCount,
          content,
          contentDigest,
          createdAt,
          hasMetadata,
          identifier,
          jsonSlotCount,
          kind: DocumentRoot.handle(kind),
          metadataSeq,
          number: version,
          rawXml,
          revision,
          sent,
          source,
          sourceSlotCount,
          updatedAt,
          xmlSlots,
        });
    })
    .attach("sourceSlots", (row) => sourceSlotsOf(row), "array")
    .attach("jsonSlots", (row) => jsonSlotsOf(row), "array")
    .attach("jsonMedia", (row) => jsonMediaOf(row), "array")
    .attach("bodySlots", (row) => bodySlotsOf(row), "array")
    .attach("metadata", (row) => metadataOf(row), "array");

/**
 * A GET of a test's current document, one statement (Echo): exactly what its reply and its
 * `/questions` read of it serve (QTI-service's `tests/reply.ts` and `tests/questions.ts`, GRADE's
 * list at wip/QTISVC-INT 90d2abd4, relayed 2026-12-12): what {@link textReplyOfKey} reads of an
 * item, the change's `toolsEnabled` where it holds tools, and the version's structure as its
 * stored rows (GRADE reads the rows, never its XML again): its parts, their direct sections, the
 * attributes of each part, section and item ref, every item ref in document order with its
 * innermost nested section where it has one, every rule, and its outcome declarations; and its
 * change's seq and owner pointer, columns of the change row it reads, which {@link testEditOf}
 * decides by. No owner row: no reply serves it. No row: no such key, or the key withdrawn, 404.
 *
 * Bound, first principles: one probe of each of `CurrentChange`, `VersionDocument`,
 * `VersionJson`, `VersionSent`, `SourceBytes`, `ContentJson` and `BodyContent`; one of
 * `DocumentMetadata` and one range of `TestTool` where the change holds them; one range of each
 * slot relation where its text holds slots; and one range of each of the seven structure relations
 * at the version's `(package, path)`: at most twenty-one index descents, its rows the test's refs,
 * sections, parts, rules, attributes and outcomes, each read once.
 *
 * @param key - The test's identifier.
 * @returns The reply.
 */
const testReplyOfKey = <PI, O>(key: {
  readonly identifier: g.TermOf<typeof DocumentIdentifier, PI, O>;
}) =>
  g
    .query(Timeback)
    .rule((r) => {
      const { identifier } = key;
      const {
        createdAt,
        hasMetadata,
        hasOwner,
        hasTools,
        metadataSeq,
        ownerSeq,
        revision,
        seq,
        standing,
        toolsSeq,
        updatedAt,
        version,
      } = g.v(CurrentChange, "testReplyLatest");
      const { package: pkg, path, source } = g.v(VersionDocument, "testReplyDocument");
      const { bodyDigest, contentDigest } = g.v(VersionJson, "testReplyVersionJson");
      const { sent } = g.v(VersionSent, "testReplySent");
      const { bytes: rawXml, slots: sourceSlotCount } = g.v(SourceBytes, "testReplySource");
      const { slots: jsonSlotCount, text: content, xmlSlots } = g.v(ContentJson, "testReplyJson");
      const { body, slots: bodySlotCount } = g.v(BodyContent, "testReplyBodyText");

      return r
        .match(CurrentChange, {
          createdAt,
          hasMetadata,
          hasOwner,
          hasTools,
          identifier,
          kind: "test",
          metadataSeq,
          ownerSeq,
          revision,
          seq,
          standing,
          toolsSeq,
          updatedAt,
          version,
        })
        .where(g.Logic.eq(standing, "live"))
        .match(VersionDocument, {
          identifier,
          kind: "test",
          number: version,
          package: pkg,
          path,
          source,
        })
        .match(VersionJson, {
          bodyDigest,
          contentDigest,
          identifier,
          kind: "test",
          number: version,
        })
        .match(VersionSent, { identifier, kind: "test", number: version, sent })
        .match(SourceBytes, { bytes: rawXml, slots: sourceSlotCount, source })
        .match(ContentJson, { contentDigest, slots: jsonSlotCount, text: content, xmlSlots })
        .match(BodyContent, { body, bodyDigest, slots: bodySlotCount })
        .find({
          body,
          bodyDigest,
          bodySlotCount,
          content,
          contentDigest,
          createdAt,
          hasMetadata,
          hasOwner,
          hasTools,
          identifier,
          jsonSlotCount,
          kind: DocumentRoot.handle("test"),
          metadataSeq,
          number: version,
          ownerSeq,
          package: pkg,
          path,
          rawXml,
          revision,
          sent,
          seq,
          source,
          sourceSlotCount,
          toolsSeq,
          updatedAt,
          xmlSlots,
        });
    })
    .attach("sourceSlots", (row) => sourceSlotsOf(row), "array")
    .attach("jsonSlots", (row) => jsonSlotsOf(row), "array")
    .attach("jsonMedia", (row) => jsonMediaOf(row), "array")
    .attach("bodySlots", (row) => bodySlotsOf(row), "array")
    .attach("metadata", (row) => metadataOf(row), "array")
    .attach("tools", (row) => toolsOf(row), "array")
    .attach("attributes", (row) => structureAttributesOf(row), "array")
    .attach("parts", (row) => structurePartsOf(row), "array")
    .attach("sections", (row) => structureSectionsOf(row), "array")
    .attach("itemRefs", (row) => structureRefsOf(row), "array")
    .attach("nestedRefs", (row) => structureNestedRefsOf(row), "array")
    .attach("rules", (row) => structureRulesOf(row), "array")
    .attach("outcomes", (row) => structureOutcomesOf(row), "array");

/**
 * An item's GET's reply ({@link textReplyOfKey}), of the item its parameter names.
 */
const itemReplyRead = textReplyOfKey("item", {
  identifier: g.param("identifier", DocumentIdentifier),
});

/**
 * A stimulus's GET's reply ({@link textReplyOfKey}), of the stimulus its parameter names.
 */
const stimulusReplyRead = textReplyOfKey("stimulus", {
  identifier: g.param("identifier", DocumentIdentifier),
});

/**
 * A test's GET's reply ({@link testReplyOfKey}), of the test its parameter names.
 */
const testReplyRead = testReplyOfKey({ identifier: g.param("identifier", DocumentIdentifier) });

/**
 * `GET /api/assessment-items/{identifier}`: {@link itemReplyRead}, answered at its call's instant.
 */
export const itemReplyOf = g.answered(itemReplyRead);

/**
 * `GET /api/stimuli/{identifier}`: {@link stimulusReplyRead}, answered at its call's instant.
 */
export const stimulusReplyOf = g.answered(stimulusReplyRead);

/**
 * `GET /api/assessment-tests/{identifier}` and the test `/questions` reads:
 * {@link testReplyRead}, answered at its call's instant.
 */
export const testReplyOf = g.answered(testReplyRead);

/**
 * A test's section edit's read, one statement: {@link testReplyRead}, the reply its edit starts
 * from, with the key's row the write decides by: the change's seq (the `read` its write names),
 * standing, revision, version, and the owner, metadata and tools in force with their presence.
 * Both are read at one snapshot, so the key row and the reply hold one revision by construction,
 * and no write landing between two reads can make the edit answer 404 where 409 is right
 * (QTI-service's GRADE, 2026-12-12). A write after this read is refused by the change it names
 * ("Changes gapless", "Change step"). Live only, as the reply: no row is 404. Bound:
 * {@link testReplyOf}'s, and one probe of `DocumentOwner` where the change names an owner.
 */
export const testEditOf = g.answered(testReplyRead.attach("owner", (row) => ownerOf(row), "array"));

/**
 * `?version=N`, one statement: a GET's row with version `N`'s source in place of the
 * current one's, and the title its source's root names (`rootTitle`), which the old service served
 * for `?version=N` (`namedBy` of `src/routes/document-version.ts`). No content JSON and no body:
 * beyond-qti-2 9d08345 served neither for `?version=N` (`versionReply`, "No JSON copy of the XML"),
 * and a version TimeBack kept only in its history has neither ({@link VersionJson}). Tagged with
 * the key's current revision, as upstream tagged a version read. No row: no such key, or a version
 * lost or never held, 404.
 */
export const replyAt = g.answered(
  g
    .query(Timeback)
    .rule((r) => {
      const kind = g.param("kind", g.closedId(DocumentRoot));
      const identifier = g.param("identifier", DocumentIdentifier);
      const number = g.param("number", g.natural);
      const {
        createdAt,
        hasMetadata,
        hasOwner,
        hasTools,
        metadataSeq,
        ownerSeq,
        revision,
        seq,
        standing,
        toolsSeq,
        updatedAt,
      } = g.v(CurrentChange, "atLatest");
      const {
        name,
        package: pkg,
        path,
        rootTitleDigest,
        source,
        titleDigest,
      } = g.v(VersionDocument, "atDocument");
      const { bytes: title } = g.v(TitleBytes, "atDocumentTitle");
      const { bytes: rootTitle } = g.v(TitleBytes, "atDocumentRootTitle");
      const { bytes: rawXml, slots: sourceSlotCount } = g.v(SourceBytes, "atSource");

      return r
        .match(CurrentChange, {
          createdAt,
          hasMetadata,
          hasOwner,
          hasTools,
          identifier,
          kind,
          metadataSeq,
          ownerSeq,
          revision,
          seq,
          standing,
          toolsSeq,
          updatedAt,
        })
        .match(VersionDocument, {
          identifier,
          kind,
          name,
          number,
          package: pkg,
          path,
          rootTitleDigest,
          source,
          titleDigest,
        })
        .match(TitleBytes, { bytes: title, titleDigest })
        .match(TitleBytes, { bytes: rootTitle, titleDigest: rootTitleDigest })
        .match(SourceBytes, { bytes: rawXml, slots: sourceSlotCount, source })
        .find({
          createdAt,
          hasMetadata,
          hasOwner,
          hasTools,
          identifier,
          kind,
          metadataSeq,
          name,
          number,
          ownerSeq,
          package: pkg,
          path,
          rawXml,
          revision,
          rootTitle,
          seq,
          source,
          sourceSlotCount,
          standing,
          title,
          toolsSeq,
          updatedAt,
        });
    })
    .attach("sourceSlots", (row) => sourceSlotsOf(row), "array")
    .attach("interaction", (row) => interactionOf(row), "array")
    .attach("owner", (row) => ownerOf(row), "array")
    .attach("metadata", (row) => metadataOf(row), "array")
    .attach("tools", (row) => toolsOf(row), "array"),
);

/**
 * A version's source, its bytes and its slots: what an outside grader's handoff sends as `rawXml`,
 * its slots filled with fresh addresses, as TimeBack sent the stored source. One probe of the
 * version's key, one of {@link SourceBytes}'s, one range of its slots. No row: no such version.
 */
export const sourceOf = g.answered(
  g
    .query(Timeback)
    .rule((r) => {
      const { source } = g.v(VersionDocument, "sourceVersion");
      const { bytes, slots: sourceSlotCount } = g.v(SourceBytes, "sourceBytes");

      return r
        .match(VersionDocument, {
          identifier: g.param("identifier", DocumentIdentifier),
          kind: g.param("kind", g.closedId(DocumentRoot)),
          number: g.param("number", g.natural),
          source,
        })
        .match(SourceBytes, { bytes, slots: sourceSlotCount, source })
        .find({ bytes, source, sourceSlotCount });
    })
    .attach("sourceSlots", (row) => sourceSlotsOf(row), "array"),
);

/**
 * What a key's live current version was stored from, for a re-munge ("Media superseded",
 * `remunge<Kind>Published`): its number, its source's bytes and slots, and the bytes its writer
 * sent where its source has a slot (`rawXml`, one row, or none where the raw pass has not written
 * them yet). `storedFromTextOf` of `#timeback/splice.ts` makes the text of them: the sent bytes,
 * the repair a repaired version was stored from among them, so a re-munge never restates a repaired
 * version from its raw form. One probe of the key's current change, its version and its source,
 * one range of its slots and one probe of its sent bytes. No row: no live key.
 */
export const storedFromOf = g.answered(
  g
    .query(Timeback)
    .rule((r) => {
      const identifier = g.param("identifier", DocumentIdentifier);
      const kind = g.param("kind", g.closedId(DocumentRoot));
      const { version } = g.v(CurrentChange, "storedFromCurrent");
      const { source } = g.v(VersionDocument, "storedFromVersion");
      const { bytes, slots: sourceSlotCount } = g.v(SourceBytes, "storedFromSource");

      return r
        .match(CurrentChange, { identifier, kind, standing: "live", version })
        .match(VersionDocument, { identifier, kind, number: version, source })
        .match(SourceBytes, { bytes, slots: sourceSlotCount, source })
        .find({ bytes, identifier, kind, source, sourceSlotCount, version });
    })
    .attach("sourceSlots", (row) => sourceSlotsOf(row), "array")
    .attach(
      "rawXml",
      (row) =>
        g.query(Timeback).rule((r) => {
          const { rawXmlDigest } = g.v(VersionRawXml, "storedFromRawKey");
          const { bytes } = g.v(RawXmlBytes, "storedFromRaw");

          return r
            .match(VersionRawXml, {
              identifier: row.identifier,
              kind: row.kind,
              number: row.version,
              rawXmlDigest,
            })
            .match(RawXmlBytes, { bytes, rawXmlDigest })
            .find({ bytes });
        }),
      "array",
    ),
);

/**
 * Each address a live write's source names whose verdict is a file, by the SHA-256 of the
 * address's bytes (`urls`): its file's digest and extension, so the writer slots it and names its
 * package entry (`mediaPathOf` of `#timeback/munged.ts`) as the loader's munge did, and fetches no
 * address it answers ("Media address"); an absent address the bucket's file supersedes is a file
 * here ("Media superseded"), with its file's extension. One probe of `MediaUrl`'s key and one of
 * `MediaSuperseded`'s an address, and one of `MediaFile`'s a superseded one; an address is in at
 * most one of them (`MediaSuperseded` holds only absent addresses).
 */
export const mediaUrlsOf = g.answered(
  g
    .query(Timeback)
    .rule((r) => {
      const urls = r.relation("urls", { urlDigest: g.sha256 });
      const { urlDigest } = g.v(urls, "url");
      const { extension, mediaDigest } = g.v(MediaUrl, "mediaUrl");

      return r
        .match(urls, { urlDigest })
        .match(MediaUrl, { extension, mediaDigest, urlDigest })
        .find({ extension, mediaDigest, urlDigest });
    })
    .rule((r) => {
      const urls = r.relation("urls", { urlDigest: g.sha256 });
      const { urlDigest } = g.v(urls, "supersededUrl");
      const { mediaDigest } = g.v(MediaSuperseded, "superseded");
      const { extension } = g.v(MediaFile, "supersedingFile");

      return r
        .match(urls, { urlDigest })
        .match(MediaSuperseded, { mediaDigest, urlDigest })
        .match(MediaFile, { extension, mediaDigest })
        .find({ extension, mediaDigest, urlDigest });
    }),
);

/**
 * Each address a live write's source names whose verdict is an absence, by the SHA-256 of the
 * address's bytes (`urls`), and why: munge admits the document as the load does
 * (C-MEDIA-ABSENT-BODY, `absentAt` of the live `Publish`), and the writer fetches no address it
 * answers ("Media absent"), but one a file supersedes, which {@link mediaUrlsOf} answers ("Media
 * superseded"). With {@link mediaUrlsOf}, every address the store holds a verdict on, each in one
 * of them; the writer states a verdict for no other. One probe of `MediaAbsent`'s key and one of
 * `MediaSuperseded`'s an address.
 */
export const mediaAbsentOf = g.answered(
  g.query(Timeback).rule((r) => {
    const urls = r.relation("urls", { urlDigest: g.sha256 });
    const { urlDigest } = g.v(urls, "url");
    const { status } = g.v(MediaAbsent, "absent");

    return r
      .match(urls, { urlDigest })
      .match(MediaAbsent, { status, urlDigest })
      .where(r.not(MediaSuperseded, { urlDigest }))
      .find({ status, urlDigest });
  }),
);

/**
 * The extension of each media file the store holds of the given digests (`digests`): a live write's
 * munge names a file our own media origin serves, which a TimeBack write-back carries, by it, as it
 * was named when first stored (QTI-service's ask, 2026-12-11). One probe of `MediaFile`'s key a
 * digest; a digest the store holds no file of has no row.
 */
export const mediaExtensionsOf = g.answered(
  g.query(Timeback).rule((r) => {
    const digests = r.relation("digests", { mediaDigest: g.sha256 });
    const { mediaDigest } = g.v(digests, "digest");
    const { extension } = g.v(MediaFile, "storedFile");

    return r
      .match(digests, { mediaDigest })
      .match(MediaFile, { extension, mediaDigest })
      .find({ extension, mediaDigest });
  }),
);

/**
 * Every stored copy of the given content names (`names`): each address whose verdict is a file and
 * whose `MediaContentName` is one of them, its bytes (`url`) and its file's digest, read over the
 * name each writer stated by `contentNameOf`, never a stored key ("Media content name").
 * `contentNameKeysFrom` of `#timeback/publish.ts` folds them into the one address each name is held
 * under, as munge's `indexMedia` does. grizzle reads no `min` of an address's bytes or a digest,
 * so the fold is that pure function. One range of `MediaContentName`'s (`contentName`, `urlDigest`)
 * key a name and two key probes a copy.
 */
export const contentNameKeysOf = g.answered(
  g.query(Timeback).rule((r) => {
    const names = r.relation("names", { contentName: MediaContentNameText });
    const { contentName } = g.v(names, "name");
    const { urlDigest } = g.v(MediaContentName, "copy");
    const { mediaDigest } = g.v(MediaUrl, "copyFile");
    const { url } = g.v(MediaAddress, "copyAddress");

    return r
      .match(names, { contentName })
      .match(MediaContentName, { contentName, urlDigest })
      .match(MediaUrl, { mediaDigest, urlDigest })
      .match(MediaAddress, { url, urlDigest })
      .find({ contentName, mediaDigest, url, urlDigest });
  }),
);

/**
 * Each stored PCI module resolution file of the given digests (`digests`), its module paths: each
 * module id its `paths` names with a string and the path it names, as munge's
 * `configurationPathsOf` read it ("Module path"). A digest the store holds no configuration of has
 * no row, as a file MEDIA-CRAWL's `configurations.tsv` lists no path of. One range of
 * `ModulePath`'s key a digest.
 */
export const modulePathsOf = g.answered(
  g.query(Timeback).rule((r) => {
    const digests = r.relation("digests", { configDigest: g.sha256 });
    const { configDigest } = g.v(digests, "digest");
    const { module, path } = g.v(ModulePath, "modulePath");

    return r
      .match(digests, { configDigest })
      .match(ModulePath, { configDigest, module, path })
      .find({ configDigest, module, path });
  }),
);

/**
 * The raw pass's work among the given versions (`keys`), fate MEDIA-PLACEHOLDER-SEARCH: each one
 * whose source has a media slot and which holds no sent bytes yet ({@link VersionRawXml}), with its
 * stored source's bytes and its slots' ranges in byte order, which `sentSplicesSource` of
 * `#timeback/splice.ts` checks the sent bytes the pass states for it against. One probe of
 * `VersionDocument`, `SourceBytes` and `VersionRawXml` a version, and one range of its source's
 * slots; a version the store does not hold, whose source has no slot, or which holds its sent
 * bytes has no row, so a pass run again reads only what it has not written.
 */
export const rawXmlPendingOf = g.answered(
  g
    .query(Timeback)
    .rule((r) => {
      const keys = r.relation("keys", {
        identifier: DocumentIdentifier,
        kind: g.closedId(DocumentRoot),
        number: g.natural,
      });
      const { identifier, kind, number } = g.v(keys, "rawKey");
      const { source } = g.v(VersionDocument, "rawKeyVersion");
      const { bytes, slots } = g.v(SourceBytes, "rawKeySource");

      return r
        .match(keys, { identifier, kind, number })
        .match(VersionDocument, { identifier, kind, number, source })
        .match(SourceBytes, { bytes, slots, source })
        .where(g.Logic.gt(slots, 0n))
        .where(r.not(VersionRawXml, { identifier, kind, number }))
        .find({ bytes, identifier, kind, number, source });
    })
    .attach(
      "slots",
      (version) =>
        g.query(Timeback).rule((r) => {
          const { from, place, to } = g.v(SourceSlot, "rawKeySlot");

          return r
            .match(SourceSlot, { from, place, source: version.source, to })
            .find({ from, place, to });
        }),
      "array",
    ),
);

/**
 * The raw pass's write, fate MEDIA-PLACEHOLDER-SEARCH: for each version TimeBack held whose
 * source has a media slot, the bytes the load sent for it (T0's `raw_xml`, or the repair a
 * repaired version was stored from), as `RawXmlBytes`, and the version's
 * {@link VersionRawXml} naming them, each checked by `sentSplicesSource` of `#timeback/splice.ts`
 * against {@link rawXmlPendingOf}'s row first. A row already stored is an exact repeat, which
 * inserts nothing, so the pass resumes anywhere.
 */
export const loadRawXml = g.ChangeSet.empty(Timeback).insertAll({
  RawXmlBytes: [],
  VersionRawXml: [],
});

/**
 * The canonical text's digest of each stored version of the given keys (`keys`): what a load's
 * pairing check compares with the converter's output digest after each phase (QTI-service,
 * 2026-12-11). One probe of `VersionDocument`'s key a version; a version the store does not hold
 * has no row.
 */
export const versionDigestsOf = g.answered(
  g.query(Timeback).rule((r) => {
    const keys = r.relation("keys", {
      identifier: DocumentIdentifier,
      kind: g.closedId(DocumentRoot),
      number: g.natural,
    });
    const { identifier, kind, number } = g.v(keys, "key");
    const { digest } = g.v(VersionDocument, "keyVersion");

    return r
      .match(keys, { identifier, kind, number })
      .match(VersionDocument, { digest, identifier, kind, number })
      .find({ digest, identifier, kind, number });
  }),
);

/**
 * Every stored key of a kind, live, withdrawn or held only in history alike, with its latest
 * change's seq and version (the change no change follows), in identifier order, paged by key
 * (`after` the last key read): the pairing a load's production gate makes both ways, that no stored
 * key lies outside the export (QTI-service, 2026-12-11). Its order is `DocumentKey`'s own,
 * unfiltered but by kind, so a page is one descent of the key's index and a row a key, then one
 * probe of the key's changes; no key's revision is read, so a key whose current row holds none is
 * listed too.
 */
export const keysOfKind = g.answered(
  g.paged(
    g
      .query(Timeback)
      .rule((r) => {
        const kind = g.param("kind", g.closedId(DocumentRoot));
        const { identifier } = g.v(DocumentKey, "storedKey");

        return r.match(DocumentKey, { identifier, kind }).find({ identifier, kind });
      })
      .attach(
        "latest",
        (key) =>
          g.query(Timeback).rule((r) => {
            const { seq, version } = g.v(DocumentChange, "latestChange");

            return r
              .match(DocumentChange, { identifier: key.identifier, kind: key.kind, seq, version })
              .where(
                r.not(DocumentChange, {
                  identifier: key.identifier,
                  kind: key.kind,
                  prior: g.Type.base(seq),
                }),
              )
              .find({ seq, version });
          }),
        "array",
      )
      .orderBy(["identifier", "asc"]),
  ),
);

/**
 * A key's version history, `(number, content)` for each number it holds: one range of the key's
 * versions.
 */
export const versionsOf = g.answered(
  g.query(Timeback).rule((r) => {
    const kind = g.param("kind", g.closedId(DocumentRoot));
    const identifier = g.param("identifier", DocumentIdentifier);
    const { content, number } = g.v(DocumentVersion, "version");

    return r
      .match(DocumentVersion, { content, identifier, kind, number })
      .find({ content, number });
  }),
);

/**
 * A grading version's terms, as parent variables of its renames.
 */
interface GradingTerms {
  readonly identifier: g.TermOf<typeof DocumentIdentifier, unknown, g.InputOrigin>;
  readonly kind: KindTerm;
  readonly number: g.TermOf<typeof g.natural, unknown, g.InputOrigin>;
  readonly renamedResponses: g.TermOf<typeof g.natural, unknown, g.InputOrigin>;
  readonly renames: g.TermOf<typeof g.natural, unknown, g.InputOrigin>;
  readonly repairs: g.TermOf<typeof g.natural, unknown, g.InputOrigin>;
}

/**
 * Build a version's choice renames with how a stored answer names each choice, read only where the
 * version holds any.
 *
 * @param at - The version's row.
 * @returns Each rename.
 */
const gradingRenamesOf = (at: GradingTerms) =>
  g.query(Timeback).rule((r) => {
    const { forward, fresh, old, response, set, shape } = g.v(ChoiceRename, "gradingRename");

    return r
      .match(ChoiceRename, {
        forward,
        fresh,
        identifier: at.identifier,
        kind: at.kind,
        number: at.number,
        old,
        response,
        set,
        shape,
      })
      .where(g.Logic.gt(at.renames, 0n))
      .find({ forward, fresh, old, response, set, shape });
  });

/**
 * Build a version's response renames, read only where the version holds any.
 *
 * @param at - The version's row.
 * @returns Each rename.
 */
const gradingResponseRenamesOf = (at: GradingTerms) =>
  g.query(Timeback).rule((r) => {
    const { copy, fresh, old, renameKind } = g.v(ResponseRename, "gradingResponseRename");

    return r
      .match(ResponseRename, {
        copy,
        fresh,
        identifier: at.identifier,
        kind: at.kind,
        number: at.number,
        old,
        renameKind,
      })
      .where(g.Logic.gt(at.renamedResponses, 0n))
      .find({ copy, fresh, old, renameKind });
  });

/**
 * Build a version's repairs, each by the converter's rule id, read only where the version holds
 * any: what a grading checks a key graded under a repair by (QTISVC-GRADE's `shapeRepaired`).
 *
 * @param at - The version's row.
 * @returns Each repair.
 */
const gradingRepairsOf = (at: GradingTerms) =>
  g.query(Timeback).rule((r) => {
    const { repair } = g.v(VersionRepair, "gradingRepair");

    return r
      .match(VersionRepair, {
        identifier: at.identifier,
        kind: at.kind,
        number: at.number,
        repair,
      })
      .where(g.Logic.gt(at.repairs, 0n))
      .find({ repair });
  });

/**
 * Build a version's gap renames, each repeated gap's gaps by place: one range.
 *
 * @param at - The version's row.
 * @returns Each gap.
 */
const gradingGapsOf = (at: GradingTerms) =>
  g
    .query(Timeback)
    .rule((r) => {
      const { copy, gap, place, response } = g.v(GapRename, "gradingGap");

      return r
        .match(GapRename, {
          copy,
          gap,
          identifier: at.identifier,
          kind: at.kind,
          number: at.number,
          place,
          response,
        })
        .find({ copy, gap, place, response });
    })
    .orderBy(["response", "asc"], ["gap", "asc"], ["place", "asc"]);

/**
 * Build a version's response shifts: one range, a row only for a shifted response.
 *
 * @param at - The version's row.
 * @returns Each shifted response and its offset.
 */
const gradingShiftsOf = (at: GradingTerms) =>
  g.query(Timeback).rule((r) => {
    const { offset, response } = g.v(ResponseValueShift, "gradingShift");

    return r
      .match(ResponseValueShift, {
        identifier: at.identifier,
        kind: at.kind,
        number: at.number,
        offset,
        response,
      })
      .find({ offset, response });
  });

/**
 * What a grading reads of a key's current version, one statement (QTI-service's G1): its number,
 * its text's digest and the stored XML, the identifier its source's root carried, which the old
 * service seeded grading and posted `itemIdentifier` from, its response renames (a stored answer's
 * key to the converted response) and its choice renames, each with how a stored answer names it,
 * each attached where the version holds any, and the rubric versions its document applies, each
 * whole (`rubricRowsOf` of `@qti-pie/ledger/rubrics.ts`: one probe of `RubricApplied` by the
 * document's key, then each version's parts by its key), which a grading compiles the item against
 * (`rubricsFromRows`; QTI-service's rubric option (B)). No content JSON and no body: a
 * grading reads neither. No row: no such key, or the key withdrawn, which the old service answered
 * 404 for a grading of its current version. An outside grader's source is `sourceOf`'s.
 */
export const gradingReadOf = g.answered(
  g
    .query(Timeback)
    .rule((r) => {
      const kind = g.param("kind", g.closedId(DocumentRoot));
      const identifier = g.param("identifier", DocumentIdentifier);
      const { version } = g.v(CurrentChange, "gradingLatest");
      const {
        digest,
        package: pkg,
        path,
        renamedResponses,
        renames,
        repairs,
        sourceIdentifier,
      } = g.v(VersionDocument, "gradingDocument");
      const { text: xml } = g.v(Content, "gradingText");

      return r
        .match(CurrentChange, { identifier, kind, standing: "live", version })
        .match(VersionDocument, {
          digest,
          identifier,
          kind,
          number: version,
          package: pkg,
          path,
          renamedResponses,
          renames,
          repairs,
          sourceIdentifier,
        })
        .match(Content, { digest, text: xml })
        .find({
          digest,
          identifier,
          kind,
          number: version,
          package: pkg,
          path,
          renamedResponses,
          renames,
          repairs,
          sourceIdentifier,
          xml,
        });
    })
    .attach("choiceRenames", (row) => gradingRenamesOf(row), "array")
    .attach("responseRenames", (row) => gradingResponseRenamesOf(row), "array")
    .attach("responseShifts", (row) => gradingShiftsOf(row), "array")
    .attach("gapRenames", (row) => gradingGapsOf(row), "array")
    .attach("versionRepairs", (row) => gradingRepairsOf(row), "array")
    .attach("rubrics", (row) => rubricRowsOf(row), "array"),
);

/**
 * {@link gradingReadOf} of version `number`, any kept one: the old service graded `?version=N`
 * against version N, also one a later write replaced or of a deleted item, so no standing is read.
 * No row: no such key, or no version N kept (404).
 */
export const gradingReadAt = g.answered(
  g
    .query(Timeback)
    .rule((r) => {
      const kind = g.param("kind", g.closedId(DocumentRoot));
      const identifier = g.param("identifier", DocumentIdentifier);
      const number = g.param("number", g.natural);
      const {
        digest,
        package: pkg,
        path,
        renamedResponses,
        renames,
        repairs,
        sourceIdentifier,
      } = g.v(VersionDocument, "gradingVersion");
      const { text: xml } = g.v(Content, "gradingVersionText");

      return r
        .match(VersionDocument, {
          digest,
          identifier,
          kind,
          number,
          package: pkg,
          path,
          renamedResponses,
          renames,
          repairs,
          sourceIdentifier,
        })
        .match(Content, { digest, text: xml })
        .find({
          digest,
          identifier,
          kind,
          number,
          package: pkg,
          path,
          renamedResponses,
          renames,
          repairs,
          sourceIdentifier,
          xml,
        });
    })
    .attach("choiceRenames", (row) => gradingRenamesOf(row), "array")
    .attach("responseRenames", (row) => gradingResponseRenamesOf(row), "array")
    .attach("responseShifts", (row) => gradingShiftsOf(row), "array")
    .attach("gapRenames", (row) => gradingGapsOf(row), "array")
    .attach("versionRepairs", (row) => gradingRepairsOf(row), "array")
    .attach("rubrics", (row) => rubricRowsOf(row), "array"),
);

/**
 * The choice renames of one kept item version: what a grading and PowerPath's rewrite read.
 */
export const choiceRenamesOf = g.answered(
  g.query(Timeback).rule((r) => {
    const kind = g.param("kind", g.closedId(DocumentRoot));
    const identifier = g.param("identifier", DocumentIdentifier);
    const number = g.param("number", g.natural);
    const { forward, fresh, old, response, set, shape } = g.v(ChoiceRename, "rename");

    return r
      .match(ChoiceRename, { forward, fresh, identifier, kind, number, old, response, set, shape })
      .find({ forward, fresh, old, response, set, shape });
  }),
);

/**
 * The key members both logins serve: the owner and the metadata a change names, by `(kind,
 * identifier, seq)` (no row: unowned, or no metadata object), each answered at its call alone, so
 * neither login needs a live source.
 */
const keyReads = {
  metadataAt: g.answered(DocumentMetadata),
  ownerAt: g.answered(DocumentOwner),
} as const;

/**
 * The facts a change states beside its change row, each an array: the versions a change adds with
 * each kept one's document, body, source with its slots and its content JSON (Echo: a source is the
 * version's, so a version that names a stored package still writes its own), choice renames with
 * their responses' shapes, response renames and repairs,
 * and the owner, metadata value
 * with its strings, and a test's tools the change sets. A body already stored is an exact repeat,
 * which inserts nothing. Every fact names its change's key and seq, and the laws of
 * `#timeback/schema.ts` hold each to the change that writes it: a fact no change of this call names
 * is refused.
 */
const changeFacts = {
  BodyContent: [],
  BodySlot: [],
  ChoiceRename: [],
  ContentJson: [],
  ContentRawXml: [],
  DocumentMetadata: [],
  DocumentOwner: [],
  DocumentVersion: [],
  GapRename: [],
  JsonSlot: [],
  JsonSlotMedia: [],
  MediaFile: [],
  MetadataFacet: [],
  MetadataString: [],
  RawXmlBytes: [],
  ResponseRename: [],
  ResponseShape: [],
  ResponseValueShift: [],
  SourceBytes: [],
  SourceSlot: [],
  TestTool: [],
  TestTools: [],
  TitleBytes: [],
  VersionDocument: [],
  VersionInteraction: [],
  VersionItemCount: [],
  VersionItemType: [],
  VersionJson: [],
  VersionListing: [],
  VersionPrompt: [],
  VersionRawXml: [],
  VersionRepair: [],
  VersionTestMode: [],
} as const;

/**
 * The greatest `natural`, PostgreSQL's greatest bigint.
 */
const naturalTop = 9_223_372_036_854_775_807n;

/**
 * The change a write names as the one it read.
 */
const read = g.param("read", g.natural);

/**
 * The seq of the change a write inserts: the one after the change it read, which its change row's
 * query holds it to.
 */
const next = g.param("seq", g.natural);

/**
 * The first change's seq.
 */
const first = g.Type.literal(g.natural, 0n);

/**
 * A created key's row, placed after every loaded key ({@link createdOrdinalOf}).
 */
const keyRow = g.query(Timeback).rule((r) => {
  const created = createdOrdinalOf("ordinal").bind({ now: g.param("now", g.int8) });
  const { ordinal, ordinalFloor } = g.v(created, "keyOrdinal");

  return r.match(created, { ordinal, ordinalFloor }).find({
    identifier: g.param("identifier", DocumentIdentifier),
    identifierFolded: g.param("identifierFolded", IdentifierFold),
    kind: g.param("kind", g.closedId(DocumentRoot)),
    name: g.param("name", QtiIdentifier),
    ordinal,
    ordinalFloor,
  });
});

/**
 * A create: change 0 of a new key, both times the database's clock, its revision one above the
 * floor (past the greatest bigint, which the floor's own law keeps out of reach, the floor itself,
 * which "Above the floor" refuses and nothing reaches), with its key. Before the freeze no floor
 * stands, so it inserts no change, and its key, which no change names, is refused ("Current
 * change"). It closes its key ({@link KeyClosed}): its change 0 is its current row, with its
 * revision.
 */
export const createWrite = g.ChangeSet.empty(Timeback)
  .insert(
    DocumentChange,
    g.query(Timeback).rule((r) => {
      const { floor } = g.v(RevisionFloor, "createFloor");
      const now = stampedNow;

      return r.match(RevisionFloor, { floor, source: "store" }).find({
        createdAt: now,
        floor,
        hasMetadata: g.param("hasMetadata", g.bool),
        hasOwner: g.param("hasOwner", g.bool),
        hasTools: g.param("hasTools", g.bool),
        identifier: g.param("identifier", DocumentIdentifier),
        kind: g.param("kind", g.closedId(DocumentRoot)),
        metadataSeq: first,
        ownerSeq: first,
        seq: first,
        source: ChangeSource.handle("store"),
        standing: Standing.handle("live"),
        toolsSeq: first,
        updatedAt: now,
        version: g.param("version", g.natural),
      });
    }),
  )
  .insert(
    ChangeRevision,
    g.query(Timeback).rule((r) => {
      const { floor } = g.v(RevisionFloor, "createRevisionFloor");

      return r.match(RevisionFloor, { floor, source: "store" }).find({
        floor,
        identifier: g.param("identifier", DocumentIdentifier),
        kind: g.param("kind", g.closedId(DocumentRoot)),
        revision: g.Logic.when(
          g.Num.within(g.Num.add(g.Type.base(floor), 1n), 0n, naturalTop),
          (y) => g.Type.cast(y, g.natural),
          floor,
        ),
        seq: first,
        source: ChangeSource.handle("store"),
      });
    }),
  )
  .insertAll(changeFacts)
  .insert(DocumentKey, keyRow)
  .insert(
    KeyClosed,
    g.query(Timeback).rule((r) =>
      r.find({
        identifier: g.param("identifier", DocumentIdentifier),
        kind: g.param("kind", g.closedId(DocumentRoot)),
      }),
    ),
  );

/**
 * A change of a live key: inserted only where the change it read (`read`, with `seq` the one after)
 * is live; its `createdAt` carried, its `updatedAt` the database's clock never below the change it
 * follows, its revision one past the greater of that change's and the floor, and its standing
 * (live, or withdrawn for a delete) as stated. Each of owner, metadata and tools it either sets
 * (`setsOwner`, its presence `hasOwner`, its row among the facts) or keeps with the presence the
 * change it follows names, so no pointer names another change.
 */
export const continueWrite = g.ChangeSet.empty(Timeback)
  .insert(
    DocumentChange,
    g.query(Timeback).rule((r) => {
      const identifier = g.param("identifier", DocumentIdentifier);
      const kind = g.param("kind", g.closedId(DocumentRoot));
      const before = g.v(DocumentChange, "continued");
      const { floor } = g.v(RevisionFloor, "continueFloor");
      const now = stampedNow;
      const setsMetadata = g.param("setsMetadata", g.bool);
      const setsOwner = g.param("setsOwner", g.bool);
      const setsTools = g.param("setsTools", g.bool);

      return r
        .match(DocumentChange, {
          createdAt: before.createdAt,
          hasMetadata: before.hasMetadata,
          hasOwner: before.hasOwner,
          hasTools: before.hasTools,
          identifier,
          kind,
          metadataSeq: before.metadataSeq,
          ownerSeq: before.ownerSeq,
          seq: read,
          standing: "live",
          toolsSeq: before.toolsSeq,
          updatedAt: before.updatedAt,
        })
        .match(RevisionFloor, { floor, source: "store" })
        .where(g.Logic.eq(g.Num.sub(g.Type.base(next), 1n), g.Type.base(read)))
        .find({
          createdAt: before.createdAt,
          floor,
          hasMetadata: g.Logic.cond(
            setsMetadata,
            g.param("hasMetadata", g.bool),
            before.hasMetadata,
          ),
          hasOwner: g.Logic.cond(setsOwner, g.param("hasOwner", g.bool), before.hasOwner),
          hasTools: g.Logic.cond(setsTools, g.param("hasTools", g.bool), before.hasTools),
          identifier,
          kind,
          metadataSeq: g.Logic.cond(setsMetadata, next, before.metadataSeq),
          ownerSeq: g.Logic.cond(setsOwner, next, before.ownerSeq),
          seq: next,
          source: ChangeSource.handle("store"),
          standing: g.param("standing", g.closedId(Standing)),
          toolsSeq: g.Logic.cond(setsTools, next, before.toolsSeq),
          updatedAt: g.Logic.greatest(now, before.updatedAt, before.createdAt),
          version: g.param("version", g.natural),
        });
    }),
  )
  .insert(
    ChangeRevision,
    g.query(Timeback).rule((r) => {
      const identifier = g.param("identifier", DocumentIdentifier);
      const kind = g.param("kind", g.closedId(DocumentRoot));
      const { revision: prior } = g.v(ChangeRevision, "continuedRevision");
      const { floor } = g.v(RevisionFloor, "continuedRevisionFloor");

      return r
        .match(DocumentChange, { identifier, kind, seq: read, standing: "live" })
        .match(ChangeRevision, { identifier, kind, revision: prior, seq: read })
        .match(RevisionFloor, { floor, source: "store" })
        .where(g.Logic.eq(g.Num.sub(g.Type.base(next), 1n), g.Type.base(read)))
        .find({
          floor,
          identifier,
          kind,
          revision: g.Logic.when(
            g.Num.within(
              g.Num.add(g.Logic.greatest(g.Type.base(prior), g.Type.base(floor)), 1n),
              0n,
              naturalTop,
            ),
            (y) => g.Type.cast(y, g.natural),
            prior,
          ),
          seq: next,
          source: ChangeSource.handle("store"),
        });
    }),
  )
  .insertAll(changeFacts);

/**
 * A revival of a withdrawn key: inserted only where the change it read is withdrawn; live again,
 * both times the database's clock never below the change it follows, its revision one past the
 * greater of that change's and the floor, and its owner, metadata and a test's tools all set by it.
 */
export const reviveWrite = g.ChangeSet.empty(Timeback)
  .insert(
    DocumentChange,
    g.query(Timeback).rule((r) => {
      const identifier = g.param("identifier", DocumentIdentifier);
      const kind = g.param("kind", g.closedId(DocumentRoot));
      const before = g.v(DocumentChange, "revived");
      const { floor } = g.v(RevisionFloor, "reviveFloor");
      const now = stampedNow;
      const stamp = g.Logic.greatest(now, before.updatedAt, before.createdAt);

      return r
        .match(DocumentChange, {
          createdAt: before.createdAt,
          identifier,
          kind,
          seq: read,
          standing: "withdrawn",
          updatedAt: before.updatedAt,
        })
        .match(RevisionFloor, { floor, source: "store" })
        .where(g.Logic.eq(g.Num.sub(g.Type.base(next), 1n), g.Type.base(read)))
        .find({
          createdAt: stamp,
          floor,
          hasMetadata: g.param("hasMetadata", g.bool),
          hasOwner: g.param("hasOwner", g.bool),
          hasTools: g.param("hasTools", g.bool),
          identifier,
          kind,
          metadataSeq: next,
          ownerSeq: next,
          seq: next,
          source: ChangeSource.handle("store"),
          standing: Standing.handle("live"),
          toolsSeq: g.Logic.cond(g.Logic.eq(kind, "test"), next, first),
          updatedAt: stamp,
          version: g.param("version", g.natural),
        });
    }),
  )
  .insert(
    ChangeRevision,
    g.query(Timeback).rule((r) => {
      const identifier = g.param("identifier", DocumentIdentifier);
      const kind = g.param("kind", g.closedId(DocumentRoot));
      const { revision: prior } = g.v(ChangeRevision, "revivedRevision");
      const { floor } = g.v(RevisionFloor, "revivedRevisionFloor");

      return r
        .match(DocumentChange, { identifier, kind, seq: read, standing: "withdrawn" })
        .match(ChangeRevision, { identifier, kind, revision: prior, seq: read })
        .match(RevisionFloor, { floor, source: "store" })
        .where(g.Logic.eq(g.Num.sub(g.Type.base(next), 1n), g.Type.base(read)))
        .find({
          floor,
          identifier,
          kind,
          revision: g.Logic.when(
            g.Num.within(
              g.Num.add(g.Logic.greatest(g.Type.base(prior), g.Type.base(floor)), 1n),
              0n,
              naturalTop,
            ),
            (y) => g.Type.cast(y, g.natural),
            prior,
          ),
          seq: next,
          source: ChangeSource.handle("store"),
        });
    }),
  )
  .insertAll(changeFacts);

/**
 * A batch of TimeBack's history as it was, for the bulk load: each row of `DocumentChange` a change
 * of one key, its seq, times, standing and facts stated, whatever step it is (the laws decide), its
 * `source` `timeback` and its `floor` 0 (held by "Above the floor"); its revision a row of
 * `ChangeRevision` where TimeBack held one (every current row, 0 included; no history row), with
 * each key's
 * `DocumentKey` row stated again (a stored key is an exact repeat, which inserts nothing). A
 * change's `at` is the call's instant at its key, so a call holds at most one change of a key: a
 * key's history loads one call per change, each call a batch of many keys (QTI-service sizes the
 * load by the snapshot's counts).
 */
export const loadWrite = g.ChangeSet.empty(Timeback).insertAll({
  ...changeFacts,
  ChangeRevision: [],
  DocumentChange: [],
  DocumentKey: [],
  RepairedRevision: [],
});

/**
 * The loader's close of keys ("Closed key current"): each a `KeyClosed` row, stated by the done
 * gate for every key its pairing verified holding its plan's head, in batches, and by the load in
 * the call after a key's last planned change. A key closed already is an exact repeat, which
 * inserts nothing, so a batch run again answers `unchanged`; a key whose latest live change has no
 * revision is refused, the batch with it, naming the law. Each row borrows its key's unit, so a
 * close and every other write of the key take turns.
 */
export const closeKeysWrite = g.ChangeSet.empty(Timeback).insertAll({ KeyClosed: [] });

/**
 * The keys of a kind no write has closed ({@link KeyClosed}), in identifier order, a page at a
 * time: what the done gate reads, empty, before the store is loaded (lane LIVE-COUNT). A walk of
 * the kind's `DocumentKey` rows with one probe of `KeyClosed`'s key a row, O(keys of the kind)
 * whole, O(log n + offset + size) a page.
 */
export const openKeysOf = g.answered(
  g.paged(
    g
      .query(Timeback)
      .rule((r) => {
        const kind = g.param("kind", g.closedId(DocumentRoot));
        const { identifier } = g.v(DocumentKey, "openKey");

        return r
          .match(DocumentKey, { identifier, kind })
          .where(r.not(KeyClosed, { identifier, kind }))
          .find({ identifier, kind });
      })
      .orderBy(["identifier", "asc"]),
  ),
);

/**
 * Outside media addresses' verdicts as a published write states them ("Media address", "Media
 * absent", "Media content name", "Module path"): each address (`MediaAddress`, its `url` bytes, the
 * key their SHA-256) with its one verdict, `file` with its `MediaUrl` row or `absent` with its
 * `MediaAbsent` row, its `MediaContentName` row wherever `contentNameOf` names it, and each PCI
 * module resolution file's `ModulePath` rows, all of them `mediaVerdictRowsOf`'s of
 * `#timeback/publish.ts`. The write's own `MediaFile` rows hold each configuration's file. A
 * published write carries them for the addresses its fetch found, which the store held no verdict
 * on ({@link mediaUrlsOf}, {@link mediaAbsentOf}). A verdict repeated exactly is no change; another
 * verdict of a stored address is refused, the write with it.
 */
const mediaVerdictFacts = g.ChangeSet.empty(Timeback).insertAll({
  MediaAbsent: [],
  MediaAddress: [],
  MediaContentName: [],
  MediaUrl: [],
  ModulePath: [],
});

/**
 * The loader's statement of MEDIA-CRAWL's verdicts, before any document: {@link mediaVerdictFacts}
 * and each configuration's `MediaFile`, every row `mediaVerdictRowsOf`'s of `#timeback/publish.ts`
 * over the manifest's addresses and its configurations.
 */
export const mediaVerdictsWrite = g.ChangeSet.union(
  mediaVerdictFacts,
  g.ChangeSet.empty(Timeback).insertAll({ MediaFile: [] }),
);

/**
 * The file a supersede names: its digest (`mediaDigest`, `media/<sha256>` in the bucket) and its
 * package entry path's extension (`extension`, `mediaPathOf` of `#timeback/munged.ts`).
 */
const supersedingFile = {
  extension: g.param("extension", MediaExtension),
  mediaDigest: g.param("mediaDigest", g.sha256),
} as const;

/**
 * The address a supersede names, by its key (`urlDigest`): the SHA-256 of its bytes as documents
 * write them and its `MediaAddress` holds them. grizzle takes no `bytea` parameter (it stores bytes
 * only), so the caller passes the digest, as `mediaVerdictRowsOf` of `#timeback/publish.ts`
 * computes every verdict's.
 */
const supersededDigest = g.param("urlDigest", g.sha256);

/**
 * An absent address superseded by its file ("Media superseded"): the swap job's call, once the
 * bucket holds the address's bytes at `media/<mediaDigest>`, for an absence of any status (lane
 * MEDIA-SUPERSEDE, PS-1280's 771 addresses). One write appends the address's
 * {@link MediaSuperseded} row and the file's {@link MediaFile}, its extension stated there alone,
 * and changes and removes nothing: the address's {@link MediaAbsent} row stays as stated, so no
 * address goes back to absent. Then `mediaUrlsOf` answers the file and `mediaAbsentOf` does not,
 * so a publish of a document naming the address slots the file; a document already stored keeps
 * the version it was published as, until `remunge<Kind>Published` restates it.
 *
 * The same call again changes nothing (`unchanged`). Refused, the store unchanged: an address that
 * is no absence, unknown or a file, by the containment into `MediaAbsent`; another file for an
 * address already superseded, by `MediaSuperseded`'s key; and a digest the store holds under
 * another extension, by `MediaFile`'s key.
 */
export const mediaSupersedeWrite = g.ChangeSet.empty(Timeback)
  .insert(
    MediaSuperseded,
    g
      .query(Timeback)
      .rule((r) =>
        r.find({ mediaDigest: supersedingFile.mediaDigest, urlDigest: supersededDigest }),
      ),
  )
  .insert(
    MediaFile,
    g.query(Timeback).rule((r) => r.find(supersedingFile)),
  );

/**
 * The revision floor, written once at the freeze, after TimeBack takes its last write: the
 * greatest revision upstream committed across items, tests and stimuli, tombstoned rows included,
 * read after the write pause (`floor`, as the driver gives it), its documents' greatest row
 * identity (`ordinal`) and its feedback's (`feedbackOrdinal`).
 */
export const floorWrite = g.ChangeSet.empty(Timeback).insert(
  RevisionFloor,
  g.query(Timeback).rule((r) =>
    r.find({
      feedbackOrdinal: g.param("feedbackOrdinal", g.natural),
      floor: g.param("floor", g.natural),
      ordinal: g.param("ordinal", g.natural),
      source: ChangeSource.handle("store"),
    }),
  ),
);

/**
 * The most item refs one test write may hold: TimeBack's request bound on a test's parts,
 * sections, refs and rules in all, less the one part and one section that hold them. Its census
 * holds at most 5,208 (`test-apwh-1756695674-ge013bc31a72a460eff15219e0c0c699a`), but a login's
 * `sla` may not cap a call the contract allows, so the reader's and the writer's worst test is the
 * contract's.
 *
 * @limitKind derived
 * @owner TimeBack's API (beyond-qti-2 `src/routes/request-limits.ts`, `REQUEST_LIMITS.testEntries`)
 * @unit `qti-assessment-item-ref` elements
 * @scope one test document a write publishes
 * @derivation `testEntries: 69_000` ("A test's parts, sections, refs and rules in all"), less one
 *   part and one section (beyond-qti-2 9d08345, read 2026-12-11)
 * @from TimeBack's `REQUEST_LIMITS.testEntries`
 */
export const testItemRefsMax = 69_000 - 2;

/**
 * The most items one {@link itemsMetadataWrite} call changes: TimeBack's own request limit (its
 * `request-limits.ts`, `questionIds`), which the route keeps. Each item is one exclusive advisory
 * lock of the call's transaction (grizzle's `__borrow` of its key's unit, measured in
 * `reply.db.test.ts`), so a maximal call holds about 850,002 slots of PostgreSQL's shared lock
 * table. Until grizzle bounds a borrow's lock demand by construction (its N-PM-3), grizzle's
 * interim rule holds: such calls run one at a time, never concurrently, and the server's
 * `max_locks_per_transaction` is sized for one maximal call beside the rest of the load.
 *
 * @limitKind contract
 * @owner the API's `POST /api/assessment-items/metadata`
 * @from TimeBack's `REQUEST_LIMITS.questionIds`
 */
export const itemsMetadataMax = 850_000;

/**
 * An edit of {@link itemsMetadataWrite}: an item and the change the API read of it.
 */
const itemEdit = { identifier: DocumentIdentifier, read: g.natural } as const;

/**
 * `POST /api/assessment-items/metadata`: one change of each of many live items, atomically, each
 * setting the item's metadata and keeping every other fact of the change it follows (`edits`: each
 * item and the change the API read of it). Each change follows the change its edit names only where
 * that change is live. Each item's new metadata value, which the API patched from the one it read,
 * and its strings are facts the call states at the seq after its edit's, so an edit whose item is
 * missing, withdrawn or not at the change it names leaves a metadata row no change of its own
 * names, which "Fact of a change" refuses, and a stale edit meets its item's next change: either
 * refuses the whole call. Its caller holds it to {@link itemsMetadataMax} items.
 */
export const itemsMetadataWrite = g.ChangeSet.empty(Timeback)
  .insert(
    DocumentChange,
    g.query(Timeback).rule((r) => {
      const edits = r.relation("edits", itemEdit);
      const { identifier, read: edited } = g.v(edits, "edit");
      const before = g.v(DocumentChange, "edited");
      const { floor } = g.v(RevisionFloor, "editFloor");
      const now = stampedNow;
      const seq = g.Logic.when(
        g.Num.within(g.Num.add(g.Type.base(edited), 1n), 0n, naturalTop),
        (y) => g.Type.cast(y, g.natural),
        edited,
      );

      return r
        .match(edits, { identifier, read: edited })
        .match(DocumentChange, {
          createdAt: before.createdAt,
          hasOwner: before.hasOwner,
          hasTools: before.hasTools,
          identifier,
          kind: "item",
          ownerSeq: before.ownerSeq,
          seq: edited,
          standing: "live",
          toolsSeq: before.toolsSeq,
          updatedAt: before.updatedAt,
          version: before.version,
        })
        .match(RevisionFloor, { floor, source: "store" })
        .find({
          createdAt: before.createdAt,
          floor,
          hasMetadata: g.Type.literal(g.bool, true),
          hasOwner: before.hasOwner,
          hasTools: before.hasTools,
          identifier,
          kind: DocumentRoot.handle("item"),
          metadataSeq: seq,
          ownerSeq: before.ownerSeq,
          seq,
          source: ChangeSource.handle("store"),
          standing: Standing.handle("live"),
          toolsSeq: before.toolsSeq,
          updatedAt: g.Logic.greatest(now, before.updatedAt, before.createdAt),
          version: before.version,
        });
    }),
  )
  .insert(
    ChangeRevision,
    g.query(Timeback).rule((r) => {
      const edits = r.relation("edits", itemEdit);
      const { identifier, read: edited } = g.v(edits, "revisionEdit");
      const { revision: prior } = g.v(ChangeRevision, "editedRevision");
      const { floor } = g.v(RevisionFloor, "editRevisionFloor");
      const seq = g.Logic.when(
        g.Num.within(g.Num.add(g.Type.base(edited), 1n), 0n, naturalTop),
        (y) => g.Type.cast(y, g.natural),
        edited,
      );

      return r
        .match(edits, { identifier, read: edited })
        .match(DocumentChange, { identifier, kind: "item", seq: edited, standing: "live" })
        .match(ChangeRevision, { identifier, kind: "item", revision: prior, seq: edited })
        .match(RevisionFloor, { floor, source: "store" })
        .find({
          floor,
          identifier,
          kind: DocumentRoot.handle("item"),
          revision: g.Logic.when(
            g.Num.within(
              g.Num.add(g.Logic.greatest(g.Type.base(prior), g.Type.base(floor)), 1n),
              0n,
              naturalTop,
            ),
            (y) => g.Type.cast(y, g.natural),
            prior,
          ),
          seq,
          source: ChangeSource.handle("store"),
        });
    }),
  )
  .insertAll({ DocumentMetadata: [], MetadataString: [] });

/**
 * The text a write passes for a version's sent digest (`sentKeyOf` of `#timeback/sent.ts`): the
 * canonical padded base64 of the comparison text's UTF-8, so a document in no NFC, which grizzle
 * refuses as a text, travels whole, and a text that is no canonical base64 is refused before the
 * write. Every write that states a version stores `g.Crypto.sha256(g.Bytes.fromBase64(key))` as
 * `VersionSent.sent`, PostgreSQL's digest of the decoded bytes, never stored themselves
 * (QTI-service's ruling K), so a PUT compares and stores what a create, a revival and a load store.
 */
const SentKey = g.str.matches(g.base64Text);

/**
 * The facts a publish states beside pantry's package: the package's bundle, the key each of its
 * external references names, and each version's sent digest, which PostgreSQL computes from the
 * text the writer passes for it (`sentKeys`, one row a version the call states, `sentKeyOf`); and
 * every outside media address's verdict (`mediaVerdictFacts`, lanes LIVE-MEDIA and CONTENT-NAMES).
 */
const publishFacts = g.ChangeSet.union(
  g.ChangeSet.empty(Timeback)
    .insertAll({
      ReferenceTarget: [],
    })
    .insert(
      VersionSent,
      g.query(Timeback).rule((r) => {
        const sentKeys = r.relation("sentKeys", {
          identifier: DocumentIdentifier,
          key: SentKey,
          kind: g.closedId(DocumentRoot),
          number: g.natural,
        });
        const { identifier, key, kind, number } = g.v(sentKeys, "sentKey");

        return r
          .match(sentKeys, { identifier, key, kind, number })
          .find({ identifier, kind, number, sent: g.Crypto.sha256(g.Bytes.fromBase64(key)) });
      }),
    ),
  mediaVerdictFacts,
);

/**
 * The rubric versions an item's package applies (`Rubrics`, `@qti-pie/ledger/rubrics.ts`), as
 * `publishFactsOf` of `#timeback/publish.ts` derives them from the stored text: each version whole,
 * sealed at its founding, so a version stored already is an exact repeat that inserts nothing and
 * another content under its key is refused; the package's use of each, with its digest; and the
 * item document's application of each, which a grading reads (`gradingReadOf`). An item that
 * applies none states none.
 */
const rubricFacts = g.ChangeSet.empty(Timeback).insertAll({
  RubricAllAny: [],
  RubricApplied: [],
  RubricCap: [],
  RubricCriterion: [],
  RubricKOfN: [],
  RubricRole: [],
  RubricUse: [],
  RubricVersion: [],
  RubricWeight: [],
});

/**
 * An item publish's facts: {@link publishFacts} and {@link rubricFacts}.
 */
const itemPublishFacts = g.ChangeSet.union(publishFacts, rubricFacts);

/**
 * A test publish's facts: {@link publishFacts}, and the test's structure as its source holds it,
 * its parts, direct sections, item refs, rules and outcome declarations, each family whole
 * (`TestStructure` and its kin of `#timeback/schema.ts`).
 */
const testPublishFacts = g.ChangeSet.union(
  publishFacts,
  g.ChangeSet.empty(Timeback).insertAll({
    StructureAttribute: [],
    StructureItemRef: [],
    StructureNestedRef: [],
    StructureOutcome: [],
    StructurePart: [],
    StructureRule: [],
    StructureSection: [],
    TestStructure: [],
  }),
);

/**
 * A create that publishes a new item package.
 */
export const createItemPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertItemWrite, createWrite),
  itemPublishFacts,
).read("reply", () => itemReplyRead);

/**
 * A create that publishes a new stimulus package.
 */
export const createStimulusPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertStimulusWrite, createWrite),
  publishFacts,
).read("reply", () => stimulusReplyRead);

/**
 * A create that publishes a new test package.
 */
export const createTestPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertTestWrite, createWrite),
  testPublishFacts,
).read("reply", () => testReplyRead);

/**
 * A change of a live key that publishes a new item package.
 */
export const continueItemPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertItemWrite, continueWrite),
  itemPublishFacts,
).read("reply", () => itemReplyRead);

/**
 * A change of a live key that publishes a new stimulus package.
 */
export const continueStimulusPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertStimulusWrite, continueWrite),
  publishFacts,
).read("reply", () => stimulusReplyRead);

/**
 * A change of a live key that publishes a new test package.
 */
export const continueTestPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertTestWrite, continueWrite),
  testPublishFacts,
).read("reply", () => testReplyRead);

/**
 * The key a PUT writes (D1, lane TIMEBACK-PERF): TimeBack's `PUT` of an item, a test or a stimulus,
 * decided and written in one statement under the key's unit lock, whatever another call did before
 * it took the lock. No host read precedes it.
 */
const putIdentifier = g.param("identifier", DocumentIdentifier);
const putKind = g.param("kind", g.closedId(DocumentRoot));

/**
 * The caller's claims a PUT reads: whether it holds QTI's `admin` scope, whether it is restricted
 * to its own documents (`adminOwn` without `admin`, beyond-qti-2 `assertMayWrite`), and its
 * subject, a row of `subject` where the token carries one.
 */
const putAdmin = g.param("admin", g.bool);
const putOwnOnly = g.param("ownOnly", g.bool);
const putSubjectFields = { subject: OwnerSub } as const;

/**
 * The fields of the key's current change a PUT follows: a row of the bound `admitted`.
 */
const admittedFields = {
  createdAt: DocumentTime,
  hasMetadata: g.bool,
  hasOwner: g.bool,
  hasTools: g.bool,
  metadataSeq: g.natural,
  ownerSeq: g.natural,
  revision: g.natural,
  seq: g.natural,
  toolsSeq: g.natural,
  updatedAt: DocumentTime,
  version: g.natural,
} as const;

/**
 * Whether the caller may not write the key's live document (403): it is restricted to its own
 * documents and has no subject, or the document has an owner other than its subject. A document no
 * one owns is any caller's to write (and claim).
 */
const putForbidden = g
  .query(Timeback)
  .rule((r) => {
    const subject = r.relation("subject", putSubjectFields);

    return r
      .match(CurrentChange, { identifier: putIdentifier, kind: putKind, standing: "live" })
      .where(g.Logic.and([putOwnOnly, g.Logic.not(putAdmin), g.Logic.not(r.exists(subject, {}))]))
      .find({ identifier: putIdentifier });
  })
  .rule((r) => {
    const subject = r.relation("subject", putSubjectFields);
    const { subject: caller } = g.v(subject, "caller");
    const { ownerSeq } = g.v(CurrentChange, "owned");
    const { owner } = g.v(DocumentOwner, "owner");

    return r
      .match(CurrentChange, {
        hasOwner: true,
        identifier: putIdentifier,
        kind: putKind,
        ownerSeq,
        standing: "live",
      })
      .match(DocumentOwner, { identifier: putIdentifier, kind: putKind, owner, seq: ownerSeq })
      .match(subject, { subject: caller })
      .where(g.Logic.and([putOwnOnly, g.Logic.not(putAdmin), g.Logic.ne(owner, caller)]))
      .find({ identifier: putIdentifier });
  });

/**
 * The key's live current change where the caller may write it: what an unconditional PUT follows.
 */
const putLiveWritable = g.query(Timeback).rule((r) => {
  const c = g.v(CurrentChange, "putCurrent");
  const forbidden = putForbidden.bind({
    admin: putAdmin,
    identifier: putIdentifier,
    kind: putKind,
    ownOnly: putOwnOnly,
    subject: r.relation("subject", putSubjectFields),
  });
  const fields = {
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
  };

  return r
    .match(CurrentChange, { ...fields, identifier: putIdentifier, kind: putKind, standing: "live" })
    .where(r.not(forbidden, { identifier: putIdentifier }))
    .find(fields);
});

/**
 * The key's live current change where the caller may write it and the document is at a revision
 * the PUT's If-Match names (`expected`, every revision its strong tags name; none parsed names
 * none): what a conditional PUT follows.
 */
const putLiveAtExpected = g.query(Timeback).rule((r) => {
  const writable = putLiveWritable.bind({
    admin: putAdmin,
    identifier: putIdentifier,
    kind: putKind,
    ownOnly: putOwnOnly,
    subject: r.relation("subject", putSubjectFields),
  });
  const expected = r.relation("expected", { revision: g.natural });
  const c = g.v(writable, "atExpected");
  const fields = {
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
  };

  return r.match(writable, fields).match(expected, { revision: c.revision }).find(fields);
});

/**
 * The key's live current change, whoever may write it: a PUT of a key it does not hold is 404.
 */
const putLive = g.query(Timeback).rule((r) => {
  const { revision } = g.v(CurrentChange, "live");

  return r
    .match(CurrentChange, { identifier: putIdentifier, kind: putKind, revision, standing: "live" })
    .find({ revision });
});

/**
 * The key's greatest version number: a new version is numbered one above it, never above the
 * current one, which a lost version may follow. One descent of the versions' key.
 */
const putGreatestVersion = g
  .query(Timeback)
  .rule((r) => {
    const { number } = g.v(DocumentVersion, "greatest");

    return r
      .match(DocumentVersion, { identifier: putIdentifier, kind: putKind, number })
      .find({ number });
  })
  .orderBy(["number", "desc"])
  .take(1);

/**
 * The metadata a PUT sets (`setMetadata`, none to keep the stored one), where it differs from the
 * current change's: no row where it is the same value.
 */
const putMetadataChange = g.query(Timeback).rule((r) => {
  const set = r.relation("setMetadata", { strings: g.natural, value: MetadataJson });
  const c = g.v(CurrentChange, "metadataBefore");
  const m = g.v(set, "metadataSet");

  return r
    .match(CurrentChange, {
      hasMetadata: c.hasMetadata,
      identifier: putIdentifier,
      kind: putKind,
      metadataSeq: c.metadataSeq,
      standing: "live",
    })
    .match(set, { strings: m.strings, value: m.value })
    .where(
      g.Logic.or([
        g.Logic.not(c.hasMetadata),
        r.not(DocumentMetadata, {
          identifier: putIdentifier,
          kind: putKind,
          seq: c.metadataSeq,
          value: m.value,
        }),
      ]),
    )
    .find({ strings: m.strings, value: m.value });
});

/**
 * The owner a PUT claims: its caller's subject, where the document has no owner and the caller is
 * no admin (beyond-qti-2 `claimedOwner`).
 */
const putOwnerClaim = g.query(Timeback).rule((r) => {
  const subject = r.relation("subject", putSubjectFields);
  const { hasOwner } = g.v(CurrentChange, "ownerBefore");
  const { subject: owner } = g.v(subject, "claimant");

  return r
    .match(CurrentChange, { hasOwner, identifier: putIdentifier, kind: putKind, standing: "live" })
    .match(subject, { subject: owner })
    .where(g.Logic.and([g.Logic.not(hasOwner), g.Logic.not(putAdmin)]))
    .find({ owner });
});

/**
 * The tools a test's PUT sets (`setTools`, none to keep the stored ones; `testTools` its tools),
 * where they differ from the current change's: none stored, another count, or a tool one side holds
 * and the other does not.
 */
const putToolsChange = g
  .query(Timeback)
  .rule((r) => {
    const set = r.relation("setTools", { tools: g.natural });
    const { hasTools } = g.v(CurrentChange, "toolsNone");
    const { tools } = g.v(set, "toolsSet");

    return r
      .match(CurrentChange, {
        hasTools,
        identifier: putIdentifier,
        kind: putKind,
        standing: "live",
      })
      .match(set, { tools })
      .where(g.Logic.not(hasTools))
      .find({ tools });
  })
  .rule((r) => {
    const set = r.relation("setTools", { tools: g.natural });
    const { toolsSeq } = g.v(CurrentChange, "toolsCount");
    const { tools } = g.v(set, "toolsCounted");
    const { tools: stored } = g.v(TestTools, "toolsStored");

    return r
      .match(CurrentChange, {
        hasTools: true,
        identifier: putIdentifier,
        kind: putKind,
        standing: "live",
        toolsSeq,
      })
      .match(set, { tools })
      .match(TestTools, { identifier: putIdentifier, kind: putKind, seq: toolsSeq, tools: stored })
      .where(g.Logic.ne(tools, stored))
      .find({ tools });
  })
  .rule((r) => {
    const set = r.relation("setTools", { tools: g.natural });
    const sent = r.relation("testTools", { enabled: g.bool, place: g.natural, tool: ToolName });
    const { toolsSeq } = g.v(CurrentChange, "toolsAdded");
    const { tools } = g.v(set, "toolsAddedSet");
    const { enabled, tool } = g.v(sent, "toolAdded");

    return r
      .match(CurrentChange, {
        hasTools: true,
        identifier: putIdentifier,
        kind: putKind,
        standing: "live",
        toolsSeq,
      })
      .match(set, { tools })
      .match(sent, { enabled, tool })
      .where(
        r.not(TestTool, { enabled, identifier: putIdentifier, kind: putKind, seq: toolsSeq, tool }),
      )
      .find({ tools });
  })
  .rule((r) => {
    const set = r.relation("setTools", { tools: g.natural });
    const sent = r.relation("testTools", { enabled: g.bool, place: g.natural, tool: ToolName });
    const { toolsSeq } = g.v(CurrentChange, "toolsDropped");
    const { tools } = g.v(set, "toolsDroppedSet");
    const { enabled, tool } = g.v(TestTool, "toolDropped");

    return r
      .match(CurrentChange, {
        hasTools: true,
        identifier: putIdentifier,
        kind: putKind,
        standing: "live",
        toolsSeq,
      })
      .match(set, { tools })
      .match(TestTool, { enabled, identifier: putIdentifier, kind: putKind, seq: toolsSeq, tool })
      .where(r.not(sent, { enabled, tool }))
      .find({ tools });
  });

/**
 * The version a PUT sends: its document as admission published it, in the package its content's
 * digest names, its counts of renames and repairs, its source and body, and its titles.
 */
const putVersion = {
  digest: g.param("digest", g.sha256),
  extractor: g.param("extractor", VersionDocument.fields.extractor),
  name: g.param("name", QtiIdentifier),
  package: g.param("package", VersionDocument.fields.package),
  path: g.param("path", VersionDocument.fields.path),
  renamedResponses: g.param("renamedResponses", g.natural),
  renames: g.param("renames", g.natural),
  repairs: g.param("repairs", g.natural),
  rootTitleDigest: g.param("rootTitleDigest", g.sha256),
  sentKey: g.param("sentKey", SentKey),
  source: g.param("source", g.sha256),
  sourceIdentifier: g.param("sourceIdentifier", VersionDocument.fields.sourceIdentifier),
  titleDigest: g.param("titleDigest", g.sha256),
  titleFolded: g.param("titleFolded", VersionListing.fields.titleFolded),
  titleOrder: g.param("titleOrder", VersionListing.fields.titleOrder),
} as const;

/**
 * The one decision of a PUT, made once before it writes: the change it inserts where it stores
 * something new, its seq, revision, times and version, each fact's seq, and which facts it writes
 * (`newVersion`, where its sent digest is not the current version's; `setsMetadata`, `claimsOwner`,
 * `setsTools`), and the sent digest a new version holds (`sent`, the PUT's own). No row where the
 * PUT is not admitted or stores nothing new, so it writes nothing and its revision and `updatedAt`
 * stay as they were.
 */
const putAdvanced = g.query(Timeback).rule((r) => {
  const subject = r.relation("subject", putSubjectFields);
  const admitted = putLiveWritable.bind({
    admin: putAdmin,
    identifier: putIdentifier,
    kind: putKind,
    ownOnly: putOwnOnly,
    subject,
  });
  const greatest = putGreatestVersion.bind({ identifier: putIdentifier, kind: putKind });
  const metadataChange = putMetadataChange.bind({
    identifier: putIdentifier,
    kind: putKind,
    setMetadata: r.relation("setMetadata", { strings: g.natural, value: MetadataJson }),
  });
  const ownerClaim = putOwnerClaim.bind({
    admin: putAdmin,
    identifier: putIdentifier,
    kind: putKind,
    subject,
  });
  const toolsChange = putToolsChange.bind({
    identifier: putIdentifier,
    kind: putKind,
    setTools: r.relation("setTools", { tools: g.natural }),
    testTools: r.relation("testTools", { enabled: g.bool, place: g.natural, tool: ToolName }),
  });
  const c = g.v(admitted, "advancedBefore");
  const { number: top } = g.v(greatest, "advancedTop");
  const { floor } = g.v(RevisionFloor, "putFloor");
  const { sent: current } = g.v(VersionSent, "currentVersion");
  const now = stampedNow;
  const nextSeq = g.Logic.when(
    g.Num.within(g.Num.add(g.Type.base(c.seq), 1n), 0n, naturalTop),
    (y) => g.Type.cast(y, g.natural),
    c.seq,
  );
  const sent = g.Crypto.sha256(g.Bytes.fromBase64(putVersion.sentKey));
  const newVersion = g.Logic.ne(sent, current);
  const setsMetadata = r.exists(metadataChange, {});
  const claimsOwner = r.exists(ownerClaim, {});
  const setsTools = r.exists(toolsChange, {});
  const yes = g.Type.literal(g.bool, true);
  const number = g.Logic.when(
    g.Num.within(g.Num.add(g.Type.base(top), 1n), 0n, naturalTop),
    (y) => g.Type.cast(y, g.natural),
    top,
  );

  return r
    .match(admitted, {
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
    .match(greatest, { number: top })
    .match(RevisionFloor, { floor, source: "store" })
    .match(VersionSent, {
      identifier: putIdentifier,
      kind: putKind,
      number: c.version,
      sent: current,
    })
    .where(g.Logic.or([newVersion, setsMetadata, claimsOwner, setsTools]))
    .find({
      claimsOwner: g.Logic.cond(claimsOwner, yes, false),
      createdAt: c.createdAt,
      floor,
      followed: c.revision,
      hasMetadata: g.Logic.cond(setsMetadata, yes, c.hasMetadata),
      hasOwner: g.Logic.cond(claimsOwner, yes, c.hasOwner),
      hasTools: g.Logic.cond(setsTools, yes, c.hasTools),
      metadataSeq: g.Logic.cond(setsMetadata, nextSeq, c.metadataSeq),
      newVersion: g.Logic.cond(newVersion, yes, false),
      number,
      ownerSeq: g.Logic.cond(claimsOwner, nextSeq, c.ownerSeq),
      revision: g.Logic.when(
        g.Num.within(
          g.Num.add(g.Logic.greatest(g.Type.base(c.revision), g.Type.base(floor)), 1n),
          0n,
          naturalTop,
        ),
        (y) => g.Type.cast(y, g.natural),
        c.revision,
      ),
      sent,
      seq: nextSeq,
      setsMetadata: g.Logic.cond(setsMetadata, yes, false),
      setsTools: g.Logic.cond(setsTools, yes, false),
      toolsSeq: g.Logic.cond(setsTools, nextSeq, c.toolsSeq),
      updatedAt: g.Logic.greatest(now, c.updatedAt, c.createdAt),
      version: g.Logic.cond(newVersion, number, c.version),
    });
});

/**
 * The fields of the bound decision, as each fact's rule reads it.
 */
const advancedFields = {
  claimsOwner: g.bool,
  createdAt: DocumentTime,
  floor: g.natural,
  followed: g.natural,
  hasMetadata: g.bool,
  hasOwner: g.bool,
  hasTools: g.bool,
  metadataSeq: g.natural,
  newVersion: g.bool,
  number: g.natural,
  ownerSeq: g.natural,
  revision: g.natural,
  sent: g.sha256,
  seq: g.natural,
  setsMetadata: g.bool,
  setsTools: g.bool,
  toolsSeq: g.natural,
  updatedAt: DocumentTime,
  version: g.natural,
} as const;

/**
 * Every fact a PUT writes, each by a rule over its one bound decision (`advanced`), and its refusal
 * where it is not admitted (`PutAttempt`). Its decision's parts are bound by its member.
 */
const putFacts = g.ChangeSet.empty(Timeback)
  .insert(
    DocumentChange,
    g.query(Timeback).rule((r) => {
      const a = g.v(r.relation("advanced", advancedFields), "change");

      return r
        .match(r.relation("advanced", advancedFields), {
          createdAt: a.createdAt,
          floor: a.floor,
          hasMetadata: a.hasMetadata,
          hasOwner: a.hasOwner,
          hasTools: a.hasTools,
          metadataSeq: a.metadataSeq,
          ownerSeq: a.ownerSeq,
          revision: a.revision,
          seq: a.seq,
          toolsSeq: a.toolsSeq,
          updatedAt: a.updatedAt,
          version: a.version,
        })
        .find({
          createdAt: a.createdAt,
          floor: a.floor,
          hasMetadata: a.hasMetadata,
          hasOwner: a.hasOwner,
          hasTools: a.hasTools,
          identifier: putIdentifier,
          kind: putKind,
          metadataSeq: a.metadataSeq,
          ownerSeq: a.ownerSeq,
          seq: a.seq,
          source: ChangeSource.handle("store"),
          standing: Standing.handle("live"),
          toolsSeq: a.toolsSeq,
          updatedAt: a.updatedAt,
          version: a.version,
        });
    }),
  )
  .insert(
    ChangeRevision,
    g.query(Timeback).rule((r) => {
      const { floor, revision, seq } = g.v(r.relation("advanced", advancedFields), "revised");

      return r.match(r.relation("advanced", advancedFields), { floor, revision, seq }).find({
        floor,
        identifier: putIdentifier,
        kind: putKind,
        revision,
        seq,
        source: ChangeSource.handle("store"),
      });
    }),
  )
  .insert(
    DocumentVersion,
    g.query(Timeback).rule((r) => {
      const { number, seq } = g.v(r.relation("advanced", advancedFields), "added");

      return r
        .match(r.relation("advanced", advancedFields), { newVersion: true, number, seq })
        .find({
          content: VersionContent.handle("kept"),
          identifier: putIdentifier,
          kind: putKind,
          number,
          seq,
        });
    }),
  )
  .insert(
    VersionSent,
    g.query(Timeback).rule((r) => {
      const { number, sent } = g.v(r.relation("advanced", advancedFields), "sentOf");

      return r
        .match(r.relation("advanced", advancedFields), { newVersion: true, number, sent })
        .find({ identifier: putIdentifier, kind: putKind, number, sent });
    }),
  )
  .insert(
    VersionDocument,
    g.query(Timeback).rule((r) => {
      const { number, seq } = g.v(r.relation("advanced", advancedFields), "published");

      return r
        .match(r.relation("advanced", advancedFields), { newVersion: true, number, seq })
        .find({
          digest: putVersion.digest,
          extractor: putVersion.extractor,
          identifier: putIdentifier,
          kind: putKind,
          name: putVersion.name,
          number,
          package: putVersion.package,
          path: putVersion.path,
          renamedResponses: putVersion.renamedResponses,
          renames: putVersion.renames,
          repairs: putVersion.repairs,
          rootTitleDigest: putVersion.rootTitleDigest,
          seq,
          source: putVersion.source,
          sourceIdentifier: putVersion.sourceIdentifier,
          titleDigest: putVersion.titleDigest,
        });
    }),
  )
  .insert(
    VersionJson,
    g.query(Timeback).rule((r) => {
      const sent = r.relation("versionJson", { bodyDigest: g.sha256, contentDigest: g.sha256 });
      const { number } = g.v(r.relation("advanced", advancedFields), "jsonOf");
      const { bodyDigest, contentDigest } = g.v(sent, "json");

      return r
        .match(r.relation("advanced", advancedFields), { newVersion: true, number })
        .match(sent, { bodyDigest, contentDigest })
        .find({ bodyDigest, contentDigest, identifier: putIdentifier, kind: putKind, number });
    }),
  )
  .insert(
    VersionListing,
    g.query(Timeback).rule((r) => {
      const { number } = g.v(r.relation("advanced", advancedFields), "listed");

      return r.match(r.relation("advanced", advancedFields), { newVersion: true, number }).find({
        identifier: putIdentifier,
        kind: putKind,
        number,
        titleFolded: putVersion.titleFolded,
        titleOrder: putVersion.titleOrder,
      });
    }),
  )
  .insert(
    VersionItemType,
    g.query(Timeback).rule((r) => {
      const sent = r.relation("versionItemType", { itemType: ListFactValue });
      const { number } = g.v(r.relation("advanced", advancedFields), "typed");
      const { itemType } = g.v(sent, "itemType");

      return r
        .match(r.relation("advanced", advancedFields), { newVersion: true, number })
        .match(sent, { itemType })
        .find({ identifier: putIdentifier, itemType, kind: putKind, number });
    }),
  )
  .insert(
    VersionItemCount,
    g.query(Timeback).rule((r) => {
      const sent = r.relation("versionItemCount", { items: g.natural });
      const { number } = g.v(r.relation("advanced", advancedFields), "counted");
      const { items } = g.v(sent, "items");

      return r
        .match(r.relation("advanced", advancedFields), { newVersion: true, number })
        .match(sent, { items })
        .find({ identifier: putIdentifier, items, kind: putKind, number });
    }),
  )
  .insert(
    VersionTestMode,
    g.query(Timeback).rule((r) => {
      const sent = r.relation("versionTestModes", {
        mode: g.closedId(TestModeKind),
        value: ListFactValue,
      });
      const { number } = g.v(r.relation("advanced", advancedFields), "moded");
      const { mode, value } = g.v(sent, "mode");

      return r
        .match(r.relation("advanced", advancedFields), { newVersion: true, number })
        .match(sent, { mode, value })
        .find({ identifier: putIdentifier, kind: putKind, mode, number, value });
    }),
  )
  .insert(
    VersionRawXml,
    g.query(Timeback).rule((r) => {
      const sent = r.relation("versionRawXml", { rawXmlDigest: g.sha256 });
      const { number } = g.v(r.relation("advanced", advancedFields), "rawXmlOf");
      const { rawXmlDigest } = g.v(sent, "rawXml");

      return r
        .match(r.relation("advanced", advancedFields), { newVersion: true, number })
        .match(sent, { rawXmlDigest })
        .find({ identifier: putIdentifier, kind: putKind, number, rawXmlDigest });
    }),
  )
  .insert(
    VersionPrompt,
    g.query(Timeback).rule((r) => {
      const sent = r.relation("versionPrompt", { promptFolded: PromptFold });
      const { number } = g.v(r.relation("advanced", advancedFields), "prompted");
      const { promptFolded } = g.v(sent, "prompt");

      return r
        .match(r.relation("advanced", advancedFields), { newVersion: true, number })
        .match(sent, { promptFolded })
        .find({ identifier: putIdentifier, kind: putKind, number, promptFolded });
    }),
  )
  .insert(
    MetadataFacet,
    g.query(Timeback).rule((r) => {
      const sent = r.relation("metadataFacets", {
        facet: g.closedId(MetadataFacetKind),
        value: ListFactValue,
      });
      const { seq } = g.v(r.relation("advanced", advancedFields), "faceted");
      const { facet, value } = g.v(sent, "facet");

      return r
        .match(r.relation("advanced", advancedFields), { seq, setsMetadata: true })
        .match(sent, { facet, value })
        .find({ facet, identifier: putIdentifier, kind: putKind, seq, value });
    }),
  )
  .insert(
    ChoiceRename,
    g.query(Timeback).rule((r) => {
      const rows = r.relation("choiceRenames", {
        forward: ChoiceRename.fields.forward,
        fresh: ChoiceRename.fields.fresh,
        old: ChoiceRename.fields.old,
        place: ChoiceRename.fields.place,
        renames: ChoiceRename.fields.renames,
        response: ChoiceRename.fields.response,
        set: ChoiceRename.fields.set,
        shape: ChoiceRename.fields.shape,
      });
      const { number } = g.v(r.relation("advanced", advancedFields), "choiceRenamesAt");
      const n = g.v(rows, "choiceRenamesRow");

      return r
        .match(r.relation("advanced", advancedFields), { newVersion: true, number })
        .match(rows, {
          forward: n.forward,
          fresh: n.fresh,
          old: n.old,
          place: n.place,
          renames: n.renames,
          response: n.response,
          set: n.set,
          shape: n.shape,
        })
        .find({
          forward: n.forward,
          fresh: n.fresh,
          identifier: putIdentifier,
          kind: putKind,
          number,
          old: n.old,
          place: n.place,
          renames: n.renames,
          response: n.response,
          set: n.set,
          shape: n.shape,
        });
    }),
  )
  .insert(
    GapRename,
    g.query(Timeback).rule((r) => {
      const rows = r.relation("gapRenames", {
        copy: GapRename.fields.copy,
        gap: GapRename.fields.gap,
        place: GapRename.fields.place,
        response: GapRename.fields.response,
      });
      const { number } = g.v(r.relation("advanced", advancedFields), "gapRenamesAt");
      const n = g.v(rows, "gapRenamesRow");

      return r
        .match(r.relation("advanced", advancedFields), { newVersion: true, number })
        .match(rows, {
          copy: n.copy,
          gap: n.gap,
          place: n.place,
          response: n.response,
        })
        .find({
          copy: n.copy,
          gap: n.gap,
          identifier: putIdentifier,
          kind: putKind,
          number,
          place: n.place,
          response: n.response,
        });
    }),
  )
  .insert(
    ResponseRename,
    g.query(Timeback).rule((r) => {
      const rows = r.relation("responseRenames", {
        copy: ResponseRename.fields.copy,
        fresh: ResponseRename.fields.fresh,
        old: ResponseRename.fields.old,
        place: ResponseRename.fields.place,
        renameKind: ResponseRename.fields.renameKind,
        renamedResponses: ResponseRename.fields.renamedResponses,
      });
      const { number } = g.v(r.relation("advanced", advancedFields), "responseRenamesAt");
      const n = g.v(rows, "responseRenamesRow");

      return r
        .match(r.relation("advanced", advancedFields), { newVersion: true, number })
        .match(rows, {
          copy: n.copy,
          fresh: n.fresh,
          old: n.old,
          place: n.place,
          renameKind: n.renameKind,
          renamedResponses: n.renamedResponses,
        })
        .find({
          copy: n.copy,
          fresh: n.fresh,
          identifier: putIdentifier,
          kind: putKind,
          number,
          old: n.old,
          place: n.place,
          renameKind: n.renameKind,
          renamedResponses: n.renamedResponses,
        });
    }),
  )
  .insert(
    ResponseShape,
    g.query(Timeback).rule((r) => {
      const rows = r.relation("responseShapes", {
        response: ResponseShape.fields.response,
        shape: ResponseShape.fields.shape,
      });
      const { number } = g.v(r.relation("advanced", advancedFields), "responseShapesAt");
      const n = g.v(rows, "responseShapesRow");

      return r
        .match(r.relation("advanced", advancedFields), { newVersion: true, number })
        .match(rows, {
          response: n.response,
          shape: n.shape,
        })
        .find({
          identifier: putIdentifier,
          kind: putKind,
          number,
          response: n.response,
          shape: n.shape,
        });
    }),
  )
  .insert(
    ResponseValueShift,
    g.query(Timeback).rule((r) => {
      const rows = r.relation("responseShifts", {
        offset: ResponseValueShift.fields.offset,
        response: ResponseValueShift.fields.response,
      });
      const { number } = g.v(r.relation("advanced", advancedFields), "responseShiftsAt");
      const n = g.v(rows, "responseShiftsRow");

      return r
        .match(r.relation("advanced", advancedFields), { newVersion: true, number })
        .match(rows, {
          offset: n.offset,
          response: n.response,
        })
        .find({
          identifier: putIdentifier,
          kind: putKind,
          number,
          offset: n.offset,
          response: n.response,
        });
    }),
  )
  .insert(
    VersionInteraction,
    g.query(Timeback).rule((r) => {
      const rows = r.relation("versionInteractions", {
        kind: VersionInteraction.fields.kind,
        type: VersionInteraction.fields.type,
      });
      const { number } = g.v(r.relation("advanced", advancedFields), "versionInteractionsAt");
      const n = g.v(rows, "versionInteractionsRow");

      return r
        .match(r.relation("advanced", advancedFields), { newVersion: true, number })
        .match(rows, {
          kind: n.kind,
          type: n.type,
        })
        .find({
          identifier: putIdentifier,
          kind: n.kind,
          number,
          type: n.type,
        });
    }),
  )
  .insert(
    VersionRepair,
    g.query(Timeback).rule((r) => {
      const rows = r.relation("versionRepairs", {
        place: VersionRepair.fields.place,
        repair: VersionRepair.fields.repair,
        repairs: VersionRepair.fields.repairs,
      });
      const { number } = g.v(r.relation("advanced", advancedFields), "versionRepairsAt");
      const n = g.v(rows, "versionRepairsRow");

      return r
        .match(r.relation("advanced", advancedFields), { newVersion: true, number })
        .match(rows, {
          place: n.place,
          repair: n.repair,
          repairs: n.repairs,
        })
        .find({
          identifier: putIdentifier,
          kind: putKind,
          number,
          place: n.place,
          repair: n.repair,
          repairs: n.repairs,
        });
    }),
  )
  .insert(
    DocumentMetadata,
    g.query(Timeback).rule((r) => {
      const change = r.relation("metadataChange", { strings: g.natural, value: MetadataJson });
      const { seq } = g.v(r.relation("advanced", advancedFields), "metadataAt");
      const { strings, value } = g.v(change, "metadataValue");

      return r
        .match(r.relation("advanced", advancedFields), { seq, setsMetadata: true })
        .match(change, { strings, value })
        .find({ identifier: putIdentifier, kind: putKind, seq, strings, value });
    }),
  )
  .insert(
    MetadataString,
    g.query(Timeback).rule((r) => {
      const change = r.relation("metadataChange", { strings: g.natural, value: MetadataJson });
      const sent = r.relation("metadataStrings", {
        depth: g.natural,
        path: MetadataPath,
        place: g.natural,
        value: MetadataText,
      });
      const { seq } = g.v(r.relation("advanced", advancedFields), "stringsAt");
      const { strings } = g.v(change, "stringsOf");
      const m = g.v(sent, "string");

      return r
        .match(r.relation("advanced", advancedFields), { seq, setsMetadata: true })
        .match(change, { strings })
        .match(sent, { depth: m.depth, path: m.path, place: m.place, value: m.value })
        .find({
          depth: m.depth,
          identifier: putIdentifier,
          kind: putKind,
          path: m.path,
          place: m.place,
          seq,
          strings,
          value: m.value,
        });
    }),
  )
  .insert(
    DocumentOwner,
    g.query(Timeback).rule((r) => {
      const claim = r.relation("ownerClaim", { owner: OwnerSub });
      const { seq } = g.v(r.relation("advanced", advancedFields), "ownerAt");
      const { owner } = g.v(claim, "claimed");

      return r
        .match(r.relation("advanced", advancedFields), { claimsOwner: true, seq })
        .match(claim, { owner })
        .find({ identifier: putIdentifier, kind: putKind, owner, seq });
    }),
  )
  .insert(
    TestTools,
    g.query(Timeback).rule((r) => {
      const change = r.relation("toolsChange", { tools: g.natural });
      const { seq } = g.v(r.relation("advanced", advancedFields), "toolsAt");
      const { tools } = g.v(change, "toolsOf");

      return r
        .match(r.relation("advanced", advancedFields), { seq, setsTools: true })
        .match(change, { tools })
        .find({ identifier: putIdentifier, kind: putKind, seq, tools });
    }),
  )
  .insert(
    TestTool,
    g.query(Timeback).rule((r) => {
      const change = r.relation("toolsChange", { tools: g.natural });
      const sent = r.relation("testTools", { enabled: g.bool, place: g.natural, tool: ToolName });
      const { seq } = g.v(r.relation("advanced", advancedFields), "toolAt");
      const { tools } = g.v(change, "toolsCounted");
      const { enabled, place, tool } = g.v(sent, "tool");

      return r
        .match(r.relation("advanced", advancedFields), { seq, setsTools: true })
        .match(change, { tools })
        .match(sent, { enabled, place, tool })
        .find({ enabled, identifier: putIdentifier, kind: putKind, place, seq, tool, tools });
    }),
  )
  .insert(
    PutAttempt,
    g
      .query(Timeback)
      .rule((r) =>
        r.where(r.not(r.relation("live", { revision: g.natural }), {})).find({
          identifier: putIdentifier,
          kind: putKind,
          outcome: PutOutcome.handle("missing"),
        }),
      )
      .rule((r) =>
        r.match(r.relation("forbidden", { identifier: DocumentIdentifier }), {}).find({
          identifier: putIdentifier,
          kind: putKind,
          outcome: PutOutcome.handle("forbidden"),
        }),
      )
      .rule((r) =>
        r
          .match(r.relation("writable", admittedFields), {})
          .where(r.not(r.relation("admitted", admittedFields), {}))
          .find({
            identifier: putIdentifier,
            kind: putKind,
            outcome: PutOutcome.handle("mismatch"),
          }),
      ),
  );

/**
 * The facts a PUT publishes beside pantry's package: the version's body, source, content JSON,
 * media files and titles, each stored by its digest (a stored one is an exact repeat, which inserts
 * nothing), and the key each external reference names.
 */
const putPublishFacts = g.ChangeSet.union(
  g.ChangeSet.empty(Timeback).insertAll({
    BodyContent: [],
    BodySlot: [],
    ContentJson: [],
    ContentRawXml: [],
    JsonSlot: [],
    JsonSlotMedia: [],
    MediaFile: [],
    RawXmlBytes: [],
    ReferenceTarget: [],
    SourceBytes: [],
    SourceSlot: [],
    TitleBytes: [],
  }),
  mediaVerdictFacts,
);

/**
 * An item PUT's facts: {@link putPublishFacts} and {@link rubricFacts}.
 */
const putItemPublishFacts = g.ChangeSet.union(putPublishFacts, rubricFacts);

/**
 * A test PUT's facts: {@link putPublishFacts}, and the test's structure as its source holds it.
 */
const putTestPublishFacts = g.ChangeSet.union(
  putPublishFacts,
  g.ChangeSet.empty(Timeback).insertAll({
    StructureAttribute: [],
    StructureItemRef: [],
    StructureNestedRef: [],
    StructureOutcome: [],
    StructurePart: [],
    StructureRule: [],
    StructureSection: [],
    TestStructure: [],
  }),
);

/**
 * A conditional PUT's decision: the unconditional one's, where the change it follows is at a
 * revision the PUT's If-Match names (`expected`).
 */
const putAdvancedAtExpected = g.query(Timeback).rule((r) => {
  const advanced = putAdvanced.bind({
    admin: putAdmin,
    identifier: putIdentifier,
    kind: putKind,
    now: g.param("now", g.int8),
    ownOnly: putOwnOnly,
    sentKey: putVersion.sentKey,
    setMetadata: r.relation("setMetadata", { strings: g.natural, value: MetadataJson }),
    setTools: r.relation("setTools", { tools: g.natural }),
    subject: r.relation("subject", putSubjectFields),
    testTools: r.relation("testTools", { enabled: g.bool, place: g.natural, tool: ToolName }),
  });
  const a = g.v(advanced, "atExpected");
  const fields = {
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
    sent: a.sent,
    seq: a.seq,
    setsMetadata: a.setsMetadata,
    setsTools: a.setsTools,
    toolsSeq: a.toolsSeq,
    updatedAt: a.updatedAt,
    version: a.version,
  };

  return r
    .match(advanced, fields)
    .match(r.relation("expected", { revision: g.natural }), { revision: a.followed })
    .find(fields);
});

/**
 * A re-munge's decision ("Media superseded"): a PUT's, where the version it sends was munged again
 * from the text the key's current version was stored from (`storedFromOf`), so it adds a version
 * exactly where its stored source differs from the current version's (`source`), an address the
 * current version left absent now slotted to the file that supersedes it, and sets nothing else.
 * The new version holds the current version's sent digest, not one of its own: it is the same
 * document as its writer sent it (QTI-service's ruling K), restated, so a later PUT of those bytes
 * still stores nothing, and a repaired version's raw form stays no change. No row where the source
 * is the current version's, so a re-munge run again writes nothing (`unchanged`).
 */
const remungeAdvanced = g.query(Timeback).rule((r) => {
  const admitted = putLiveWritable.bind({
    admin: putAdmin,
    identifier: putIdentifier,
    kind: putKind,
    ownOnly: putOwnOnly,
    subject: r.relation("subject", putSubjectFields),
  });
  const greatest = putGreatestVersion.bind({ identifier: putIdentifier, kind: putKind });
  const c = g.v(admitted, "remungedBefore");
  const { number: top } = g.v(greatest, "remungedTop");
  const { floor } = g.v(RevisionFloor, "remungeFloor");
  const { sent } = g.v(VersionSent, "remungedSent");
  const { source: stored } = g.v(VersionDocument, "remungedSource");
  const now = stampedNow;
  const yes = g.Type.literal(g.bool, true);
  const no = g.Type.literal(g.bool, false);
  const number = g.Logic.when(
    g.Num.within(g.Num.add(g.Type.base(top), 1n), 0n, naturalTop),
    (y) => g.Type.cast(y, g.natural),
    top,
  );

  return r
    .match(admitted, {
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
    .match(greatest, { number: top })
    .match(RevisionFloor, { floor, source: "store" })
    .match(VersionSent, { identifier: putIdentifier, kind: putKind, number: c.version, sent })
    .match(VersionDocument, {
      identifier: putIdentifier,
      kind: putKind,
      number: c.version,
      source: stored,
    })
    .where(g.Logic.ne(putVersion.source, stored))
    .find({
      claimsOwner: no,
      createdAt: c.createdAt,
      floor,
      followed: c.revision,
      hasMetadata: c.hasMetadata,
      hasOwner: c.hasOwner,
      hasTools: c.hasTools,
      metadataSeq: c.metadataSeq,
      newVersion: yes,
      number,
      ownerSeq: c.ownerSeq,
      revision: g.Logic.when(
        g.Num.within(
          g.Num.add(g.Logic.greatest(g.Type.base(c.revision), g.Type.base(floor)), 1n),
          0n,
          naturalTop,
        ),
        (y) => g.Type.cast(y, g.natural),
        c.revision,
      ),
      sent,
      seq: g.Logic.when(
        g.Num.within(g.Num.add(g.Type.base(c.seq), 1n), 0n, naturalTop),
        (y) => g.Type.cast(y, g.natural),
        c.seq,
      ),
      setsMetadata: no,
      setsTools: no,
      toolsSeq: c.toolsSeq,
      updatedAt: g.Logic.greatest(now, c.updatedAt, c.createdAt),
      version: number,
    });
});

/**
 * The parts of a PUT's one decision, each evaluated once before the PUT writes, under its key's
 * unit lock, so every part reads one state, and every rule that writes reads the parts it is bound
 * (grizzle's ChangeSet bind): the key's live change, whether the caller may write it, the change
 * the PUT may follow (`admitted`), what the PUT changes, and the decision itself.
 */
const putShared = {
  forbidden: putForbidden,
  live: putLive,
  metadataChange: putMetadataChange,
  ownerClaim: putOwnerClaim,
  toolsChange: putToolsChange,
  writable: putLiveWritable,
} as const;

/**
 * An unconditional PUT's decision, and a conditional one's.
 */
const putUnconditional = {
  ...putShared,
  admitted: putLiveWritable,
  advanced: putAdvanced,
} as const;
const putConditional = {
  ...putShared,
  admitted: putLiveAtExpected,
  advanced: putAdvancedAtExpected,
} as const;

/**
 * A re-munge's decision ({@link remungeAdvanced}), its admission an unconditional PUT's.
 */
const remungeBound = {
  ...putShared,
  admitted: putLiveWritable,
  advanced: remungeAdvanced,
} as const;

/**
 * An unconditional PUT of an item (TimeBack's `PUT /api/assessment-items/:identifier` without
 * If-Match): last writer wins. It answers its key's reply, or is refused under "No PUT of a missing
 * key" (404) or "No PUT the caller may not make" (403), rolled back whole. Two PUTs of one key at
 * once are taken one after the other by its unit lock; two of the same new content publish one
 * package, named by its content's digest, the second's facts the first's exact repeat.
 */
export const putItemPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertItemWrite, putFacts),
  putItemPublishFacts,
)
  .read("reply", () => itemReplyRead)
  .bind(putUnconditional);

/**
 * A conditional PUT of an item (with If-Match, `expected` the revisions its strong tags name): as
 * {@link putItemPublished}, and refused under "No PUT at another revision" (412) where the document
 * is at none of them.
 */
export const putIfMatchItemPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertItemWrite, putFacts),
  putItemPublishFacts,
)
  .read("reply", () => itemReplyRead)
  .bind(putConditional);

/**
 * An unconditional PUT of a stimulus, as {@link putItemPublished}.
 */
export const putStimulusPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertStimulusWrite, putFacts),
  putPublishFacts,
)
  .read("reply", () => stimulusReplyRead)
  .bind(putUnconditional);

/**
 * A conditional PUT of a stimulus, as {@link putIfMatchItemPublished}.
 */
export const putIfMatchStimulusPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertStimulusWrite, putFacts),
  putPublishFacts,
)
  .read("reply", () => stimulusReplyRead)
  .bind(putConditional);

/**
 * An unconditional PUT of a test, as {@link putItemPublished}.
 */
export const putTestPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertTestWrite, putFacts),
  putTestPublishFacts,
)
  .read("reply", () => testReplyRead)
  .bind(putUnconditional);

/**
 * A conditional PUT of a test, as {@link putIfMatchItemPublished}.
 */
export const putIfMatchTestPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertTestWrite, putFacts),
  putTestPublishFacts,
)
  .read("reply", () => testReplyRead)
  .bind(putConditional);

/**
 * A re-munge of an item ("Media superseded"): the swap job's restatement of a key's current version
 * once an address it names is superseded (`mediaSupersedeWrite`), never a route's. Its version is
 * published, as a PUT's is, from the text the current version was stored from (`storedFromOf`),
 * munged again, and stored as the key's next version where its source differs
 * ({@link remungeAdvanced}), with the current version's sent digest; otherwise it writes nothing.
 * It answers the key's reply, or is refused as a PUT is (404, 403). Its caller is QTI's admin.
 */
export const remungeItemPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertItemWrite, putFacts),
  putItemPublishFacts,
)
  .read("reply", () => itemReplyRead)
  .bind(remungeBound);

/**
 * A re-munge of a stimulus, as {@link remungeItemPublished}.
 */
export const remungeStimulusPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertStimulusWrite, putFacts),
  putPublishFacts,
)
  .read("reply", () => stimulusReplyRead)
  .bind(remungeBound);

/**
 * A re-munge of a test, as {@link remungeItemPublished}.
 */
export const remungeTestPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertTestWrite, putFacts),
  putTestPublishFacts,
)
  .read("reply", () => testReplyRead)
  .bind(remungeBound);

/**
 * A revival that publishes a new item package.
 */
export const reviveItemPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertItemWrite, reviveWrite),
  itemPublishFacts,
).read("reply", () => itemReplyRead);

/**
 * A revival that publishes a new stimulus package.
 */
export const reviveStimulusPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertStimulusWrite, reviveWrite),
  publishFacts,
).read("reply", () => stimulusReplyRead);

/**
 * A revival that publishes a new test package.
 */
export const reviveTestPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertTestWrite, reviveWrite),
  testPublishFacts,
).read("reply", () => testReplyRead);

/**
 * A batch of loaded changes that publishes new item packages: {@link loadWrite} with pantry's item
 * write, which reads back the packages it founded, and {@link publishFacts}.
 */
export const loadItemPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertItemWrite, loadWrite),
  itemPublishFacts,
);

/**
 * {@link loadItemPublished} for stimuli.
 */
export const loadStimulusPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertStimulusWrite, loadWrite),
  publishFacts,
);

/**
 * {@link loadItemPublished} for tests.
 */
export const loadTestPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertTestWrite, loadWrite),
  testPublishFacts,
);

/**
 * The one revision floor, which every live write's revision is computed above. Absent until the
 * freeze.
 */
export const revisionFloor = g.answered(
  g.query(Timeback).rule((r) => {
    const { floor } = g.v(RevisionFloor, "theFloor");

    return r.match(RevisionFloor, { floor, source: "store" }).find({ floor });
  }),
);

/**
 * Many keys of one kind as a batch write decides by them, one statement in one snapshot: each
 * key's latest change with its version (which a withdrawal and a revival state), and nested the
 * owner and the metadata value in force. A key with no row is missing.
 */
export const documentsOf = g.answered(
  g
    .query(Timeback)
    .rule((r) => {
      const kind = g.param("kind", g.closedId(DocumentRoot));
      const keys = r.relation("keys", { identifier: DocumentIdentifier });
      const { identifier } = g.v(keys, "batchKey");
      const {
        hasMetadata,
        hasOwner,
        metadataSeq,
        ownerSeq,
        revision,
        seq,
        standing,
        toolsSeq,
        version,
      } = g.v(CurrentChange, "batchLatest");

      return r
        .match(keys, { identifier })
        .match(CurrentChange, {
          hasMetadata,
          hasOwner,
          identifier,
          kind,
          metadataSeq,
          ownerSeq,
          revision,
          seq,
          standing,
          toolsSeq,
          version,
        })
        .find({
          hasMetadata,
          hasOwner,
          hasTools: g.Type.literal(g.bool, false),
          identifier,
          kind,
          metadataSeq,
          ownerSeq,
          revision,
          seq,
          standing,
          toolsSeq,
          version,
        });
    })
    .attach("owner", (key) => ownerOf(key), "array")
    .attach("metadata", (key) => metadataOf(key), "array"),
);

/**
 * The standing of each of several keys of one kind, one statement: an item write's check that each
 * stimulus it names is live (TimeBack's 422), and a section edit's that each item it adds is.
 */
export const standingsOf = g.answered(
  g.query(Timeback).rule((r) => {
    const kind = g.param("kind", g.closedId(DocumentRoot));
    const keys = r.relation("keys", { identifier: DocumentIdentifier });
    const { identifier } = g.v(keys, "askedKey");
    const { standing } = g.v(CurrentChange, "askedLatest");

    return r
      .match(keys, { identifier })
      .match(CurrentChange, { identifier, kind, standing })
      .find({ identifier, standing });
  }),
);

/**
 * A live test's current version, as the parent of `/questions`' refs: the test's latest change
 * where it is live (a withdrawn or missing test is no row, a 404), its revision, which the route
 * compares with its {@link testReplyOf}'s, and its version's `(package, path)`, `StructureItemRef`'s
 * key. Nothing else of the test: `/questions` serves the test's body from its {@link testReplyOf}.
 *
 * @returns The test's row.
 */
const questionsTestOf = () =>
  g.query(Timeback).rule((r) => {
    const identifier = g.param("identifier", DocumentIdentifier);
    const { revision, standing, version } = g.v(CurrentChange, "questionsLatest");
    const { package: pkg, path } = g.v(VersionDocument, "questionsDocument");

    return r
      .match(CurrentChange, { identifier, kind: "test", revision, standing, version })
      .where(g.Logic.eq(standing, "live"))
      .match(VersionDocument, {
        identifier,
        kind: "test",
        number: version,
        package: pkg,
        path,
      })
      .find({ identifier, package: pkg, path, revision });
  });

/**
 * `/questions`' read of whole items in one statement, as TimeBack's `questions.ts` answers with no
 * `?fields=`, or with fields naming `rawXml` or `content` ({@link questionsReadOf}): the test's row
 * ({@link questionsTestOf}) and nested, each item ref of the test in document order whose item is
 * live, the ref by its identifier attribute ("Test item ref"), with that item as its GET gives it
 * ({@link itemReplyOf}) but for its sent digest: its current change's revision and times, its
 * version's number, its source, content JSON and body with their slots, and its metadata; a ref
 * whose item is missing or withdrawn is left out. Each ref reads its item's `CurrentChange` once,
 * by its key, in the one rule that finds the ref and its item (lane TIMEBACK-PERF, F5), and each
 * slot family as one relation's range at its key's prefix, joined by the host: one descent of each
 * relation a ref, whatever the plan (QTI-service, F1: production runs no plan advice), each
 * attachment child fenced by grizzle's OFFSET 0 (docs/grizzle-findings.md, row 72). The refs read
 * by `(package, path)`, `StructureItemRef`'s key. The test's own structure is {@link testReplyOf}'s
 * (lane READ-SPLIT, Q2).
 *
 * Bound, first principles, for a test of `n` refs: two probes for the test, one range of its refs,
 * and for each ref one probe of each of `CurrentChange`, `VersionDocument`, `VersionJson`,
 * `SourceBytes`, `ContentJson` and `BodyContent`, one of `DocumentMetadata` where the item holds
 * metadata, and one range of each slot relation where its text holds slots: `3 + 6n` descents for
 * media-free items of no metadata, at most `3 + 11n`.
 */
export const testItemsOf = g.answered(
  questionsTestOf().attach(
    "refs",
    (test) =>
      g
        .query(Timeback)
        .rule((r) => {
          const { identifier, start } = g.v(StructureItemRef, "itemRef");
          const { createdAt, hasMetadata, metadataSeq, revision, updatedAt, version } = g.v(
            CurrentChange,
            "itemLatest",
          );
          const { source } = g.v(VersionDocument, "itemDocument");
          const { bodyDigest, contentDigest } = g.v(VersionJson, "itemVersionJson");
          const { bytes: rawXml, slots: sourceSlotCount } = g.v(SourceBytes, "itemSource");
          const { slots: jsonSlotCount, text: content, xmlSlots } = g.v(ContentJson, "itemJson");
          const { body, slots: bodySlotCount } = g.v(BodyContent, "itemBodyText");

          return r
            .match(StructureItemRef, {
              identifier,
              package: test.package,
              path: test.path,
              start,
            })
            .match(CurrentChange, {
              createdAt,
              hasMetadata,
              identifier,
              kind: "item",
              metadataSeq,
              revision,
              standing: "live",
              updatedAt,
              version,
            })
            .match(VersionDocument, { identifier, kind: "item", number: version, source })
            .match(VersionJson, {
              bodyDigest,
              contentDigest,
              identifier,
              kind: "item",
              number: version,
            })
            .match(SourceBytes, { bytes: rawXml, slots: sourceSlotCount, source })
            .match(ContentJson, { contentDigest, slots: jsonSlotCount, text: content, xmlSlots })
            .match(BodyContent, { body, bodyDigest, slots: bodySlotCount })
            .find({
              body,
              bodyDigest,
              bodySlotCount,
              content,
              contentDigest,
              createdAt,
              hasMetadata,
              identifier,
              jsonSlotCount,
              kind: DocumentRoot.handle("item"),
              metadataSeq,
              number: version,
              rawXml,
              revision,
              source,
              sourceSlotCount,
              start,
              updatedAt,
              xmlSlots,
            });
        })
        .attach("sourceSlots", (row) => sourceSlotsOf(row), "array")
        .attach("jsonSlots", (row) => jsonSlotsOf(row), "array")
        .attach("jsonMedia", (row) => jsonMediaOf(row), "array")
        .attach("bodySlots", (row) => bodySlotsOf(row), "array")
        .attach("metadata", (row) => metadataOf(row), "array")
        .orderBy(["start", "asc"]),
    "array",
  ),
);

/**
 * `/questions`' read of item listings in one statement, as TimeBack's `questions.ts` answers a
 * `?fields=` that names neither `rawXml` nor `content` ({@link questionsReadOf}; PowerPath's
 * `fields=identifier,title,type,metadata`, 3.43M calls in 86 days): {@link testItemsOf}'s test and
 * refs, each live item with only what its projection serves: its identifier, its version's number,
 * its change's revision, its body with the body's slots (its `title` and `type` are the body's,
 * as upstream's projected read took them) and its metadata. No source, no content JSON, no slot of
 * either; its body's digest is its version's `VersionJson`'s, so it reads no `VersionDocument`.
 *
 * Bound, first principles, for a test of `n` refs: two probes for the test, one range of its refs,
 * and for each ref one probe of each of `CurrentChange`, `VersionJson` and `BodyContent`, one of
 * `DocumentMetadata` where the item holds metadata, and one range of `BodySlot` where its body
 * holds slots: `3 + 3n` descents for items of no metadata, at most `3 + 5n`; the rows read are a
 * body (p50 0.8 KB) and its metadata a ref, never its source (p50 4.3 KB) or content JSON.
 */
export const testItemListingsOf = g.answered(
  questionsTestOf().attach(
    "refs",
    (test) =>
      g
        .query(Timeback)
        .rule((r) => {
          const { identifier, start } = g.v(StructureItemRef, "listedRef");
          const { hasMetadata, metadataSeq, revision, version } = g.v(
            CurrentChange,
            "listedLatest",
          );
          const { bodyDigest } = g.v(VersionJson, "listedVersionJson");
          const { body, slots: bodySlotCount } = g.v(BodyContent, "listedBodyText");

          return r
            .match(StructureItemRef, {
              identifier,
              package: test.package,
              path: test.path,
              start,
            })
            .match(CurrentChange, {
              hasMetadata,
              identifier,
              kind: "item",
              metadataSeq,
              revision,
              standing: "live",
              version,
            })
            .match(VersionJson, { bodyDigest, identifier, kind: "item", number: version })
            .match(BodyContent, { body, bodyDigest, slots: bodySlotCount })
            .find({
              body,
              bodyDigest,
              bodySlotCount,
              hasMetadata,
              identifier,
              kind: DocumentRoot.handle("item"),
              metadataSeq,
              number: version,
              revision,
              start,
            });
        })
        .attach("bodySlots", (row) => bodySlotsOf(row), "array")
        .attach("metadata", (row) => metadataOf(row), "array")
        .orderBy(["start", "asc"]),
    "array",
  ),
);

/**
 * The database's clock as the times' domain, in microseconds.
 */
const clock = { now: "micros" } as const;

/**
 * The most one call of `timeback_reader_app` may take, its SLA: PostgreSQL ends a transaction of
 * the login past it (grizzle CONN-SLA: idle_in_transaction_session_timeout at it,
 * transaction_timeout one millisecond past it), so a call longer than it is killed, never waited
 * on.
 *
 * Rule: an interactive login: twice the measured local worst server time, the fresh session's first
 * call (planning and compile) among the calls measured. Arithmetic: testItemsOf over a test of
 * 68,998 item refs (REQUEST_LIMITS.testEntries), at main 67ecf553 (F5), warm max 8,464.462 ms (cold
 * 8,083); replyAt of that test 2,645.123 (5,846.516 under heavier load at 9bc2d6b9), of a 10 MiB
 * item 496.764; worst 8,464.462; 2 x 8,464.462 = 16,928.924, rounded up.
 *
 * @limitKind provisional
 * @owner Timeback's timeback_reader_app (`#timeback/logins.ts`)
 * @unit milliseconds
 * @scope one call (transaction) of the login, on any installation of it
 * @guards a call whose client vanished holding its locks and session; a call past it is killed (25P03, 25P04)
 * @measure the worst server time of any call of the login, cold or warm
 * @evidence ~/.cache/qti-pie/sla-measure/local-testitems-f5.json and local-9bc2d6b9.json, runs[].span.transactionMs (packages/timeback/src/sla/measure.ts)
 * @observed 2026-12-11 (SLA-MEASURE's worst-input pass), host load 300-530 on 64 cores
 * @environment metis-box under load (shared, 64 cores), PostgreSQL 19 local; PlanetScale PS-1280 is expected faster
 * @revalidate the PS-1280 run on Saturday 2026-12-13, then PIN6
 * @origin the coordinator's rule (2026-12-11): twice the measured worst, Bjorn's 2x compute headroom, plus the batch's bytes at 100 Mbit/s for a login the load uses
 * @recorded 2026-12-11
 */
export const timebackReaderSla = { millis: 16929 } as const;

/**
 * The reader's login: every GET's reads whose cost the call's input bounds, by its keys or by its
 * window ({@link readerMembers}), never a read whose cost the store's data bounds, which is the
 * scan login's ({@link timebackScanOf}); and the reads a write decides by before it writes
 * (`documentsOf` for the metadata route; `mediaUrlsOf`, `mediaAbsentOf`, `mediaExtensionsOf`,
 * `contentNameKeysOf` and `modulePathsOf` for a live publish's media; the GETs' `sent` for the
 * unchanged check), so the writer's pool carries only writes (QTI-service's GRADE, 2026-12-12). A
 * read here and the write after it are two transactions, and no answer of these reads can admit a
 * stale write. A write names the change it read (`read`, `seq`) and is refused where another write
 * followed it ("Changes gapless", "Change step"). The media and module facts are insert-only, with
 * no member of any login deleting or updating one, so an answer never goes stale: a verdict another
 * write stated since must agree with this write's ("Media address": one verdict an address; "Media
 * absent"; "Media content name": its key; "Module path": its key), or the write is refused whole.
 * At the connection limit its installation states (pantry's `LoginLimit`).
 *
 * @param limit - The installation's connection limit for the login.
 * @returns The login.
 */
export const timebackReaderOf = (limit: LoginLimit) =>
  g.login(TimebackLists, "timeback_reader_app", [Reader], {
    connections: limit.connections,
    sla: timebackReaderSla,
    workload: [g.workload(Reader, readerMembers)],
  });

/**
 * The most one call of `timeback_scan_app` may take, its SLA: PostgreSQL ends a transaction of the
 * login past it (grizzle CONN-SLA: idle_in_transaction_session_timeout at it, transaction_timeout
 * one millisecond past it), so a call longer than it is killed, never waited on.
 *
 * Rule: upstream's own bound on the same calls. beyond-qti-2 answered every list call, counts and
 * scans among them, from one shared pool whose sessions set `statement_timeout` 110,000 ms
 * (9d08345 `src/db/pool.ts` `poolOptions`), and its slowest list filters (rawXml~) answered 200 at
 * a p95 of 99.5 s, so a scan here killed below 110 s would answer 503 where upstream answered 200.
 * The login's sessions are few and its own ({@link timebackScanOf}), so a scan held to the bound
 * holds no reader's session.
 *
 * @limitKind provisional
 * @owner Timeback's timeback_scan_app (`#timeback/logins.ts`)
 * @unit milliseconds
 * @scope one call (transaction) of the login, on any installation of it
 * @guards a call whose client vanished holding its session; a scan past it is killed (25P03, 25P04)
 * @measure the worst server time of a kind-bound list read at TimeBack's size on PS-1280
 * @evidence ~/.cache/qti-merge/beyond-qti-2 (9d08345) src/db/pool.ts, statement_timeout "110000"
 * @environment upstream production (Aurora), every list call on one 25-session pool a task
 * @revalidate the PS-1280 run on Saturday 2026-12-13: the worst kind-bound read measured there, against this bound
 * @origin lane SCAN-LOGIN (2026-12-12): a kind-bound read keeps upstream's answer, 200 within 110 s
 * @recorded 2026-12-12
 */
export const timebackScanSla = { millis: 110000 } as const;

/**
 * The scan login: every list read whose cost the store's data bounds, not the call's input
 * ({@link scanMembers}): a count, a search or pattern listing, a filter that walks the keys its
 * clause admits, and the exporter's fenced walk, each up to the kind's live keys. Its sla is
 * upstream's ({@link timebackScanSla}) and its sessions are its own, so a long scan never holds a
 * session of the reader, whose sla is held to its keyed and paged reads. At the connection limit
 * its installation states (pantry's `LoginLimit`).
 *
 * Routing contract: a list call holds at most one scan session at once. A call whose window and
 * count are both this login's runs them one after the other on one session, never holding one
 * session while it asks for a second, which a task's few sessions would deadlock on. A call whose
 * window is the reader's and count this login's may run the two at once, two READ COMMITTED
 * snapshots, as upstream did (beyond-qti-2 9d08345 `src/db/document-store.ts` `list`: the page and
 * its `count(*)` under `Promise.all`, each its own statement on the pool).
 *
 * @param limit - The installation's connection limit for the login.
 * @returns The login.
 */
export const timebackScanOf = (limit: LoginLimit) =>
  g.login(TimebackLists, "timeback_scan_app", [Scanner], {
    connections: limit.connections,
    sla: timebackScanSla,
    workload: [g.workload(Scanner, scanMembers)],
  });

/**
 * The most one call of `timeback_writer_app` may take, its SLA: PostgreSQL ends a transaction of
 * the login past it (grizzle CONN-SLA: idle_in_transaction_session_timeout at it,
 * transaction_timeout one millisecond past it), so a call longer than it is killed, never waited
 * on.
 *
 * Rule: a login the bulk load uses: twice the measured local worst server time, plus the time to
 * send the largest batch's bytes at a network floor of 100 Mbit/s, since the server's clock
 * includes receiving the parameters and the load runs from another network. Arithmetic:
 * createTestPublished of a test of 68,998 item refs, worst 21,838.074 ms (at 9bc2d6b9 under load
 * about 520; 16,751.446 at 67ecf553); createItemPublished of a 10 MiB item 901.958; 2 x 21,838.074
 * = 43,676.148; the test's 8,119,887 bytes at 12,500 bytes/ms = 649.591 ms; 44,325.739, rounded up.
 * itemsMetadataWrite of many keys is timeback_metadata_app's; the writer serves it for one item
 * alone (markHumanApproved, `#timeback/feedback.ts`).
 *
 * @limitKind provisional
 * @owner Timeback's timeback_writer_app (`#timeback/logins.ts`)
 * @unit milliseconds
 * @scope one call (transaction) of the login, on any installation of it
 * @guards a call whose client vanished holding its locks and session; a call past it is killed (25P03, 25P04)
 * @measure the worst server time of any call of the login, cold or warm, and its call's bytes
 * @evidence ~/.cache/qti-pie/sla-measure/local-9bc2d6b9.json and local-testitems-f5.json, runs[].span.transactionMs (packages/timeback/src/sla/measure.ts)
 * @observed 2026-12-11 (SLA-MEASURE's worst-input pass), host load 300-530 on 64 cores
 * @environment metis-box under load (shared, 64 cores), PostgreSQL 19 local; PlanetScale PS-1280 is expected faster
 * @revalidate the PS-1280 run on Saturday 2026-12-13, then PIN6
 * @origin the coordinator's rule (2026-12-11): twice the measured worst, Bjorn's 2x compute headroom, plus the batch's bytes at 100 Mbit/s for a login the load uses
 * @recorded 2026-12-11
 */
export const timebackWriterSla = { millis: 44326 } as const;

/**
 * The writer's login: every live write, and the reads a write decides by, the current reply of a
 * key among them (`itemReplyOf`, `stimulusReplyOf` and `testReplyOf`, the XML a section edit or a
 * partial update starts from), at the connection limit its installation states. Every write it
 * serves takes its times from the database's clock and names this store: it states no time, no
 * revision and no source.
 *
 * @param limit - The installation's connection limit for the login.
 * @returns The login.
 */
export const timebackWriterOf = (limit: LoginLimit) =>
  g.login(TimebackLists, "timeback_writer_app", [Writer], {
    connections: limit.connections,
    sla: timebackWriterSla,
    workload: [
      g.workload(Writer, {
        choiceRenamesOf,
        contentNameKeysOf,
        continueItemPublished: g.clocked(continueItemPublished, clock),
        continueStimulusPublished: g.clocked(continueStimulusPublished, clock),
        continueTestPublished: g.clocked(continueTestPublished, clock),
        continueWrite: g.clocked(continueWrite, clock),
        createItemPublished: g.clocked(createItemPublished, clock),
        createStimulusPublished: g.clocked(createStimulusPublished, clock),
        createTestPublished: g.clocked(createTestPublished, clock),
        createWrite: g.clocked(createWrite, clock),
        documentOf,
        documentsOf,
        feedbackCreate: g.clocked(feedbackCreate, clock),
        feedbackQuestionOf,
        feedbackWithdraw: g.clocked(feedbackWithdraw, clock),
        feedbackWithdrawClearing: g.clocked(feedbackWithdrawClearing, clock),
        feedbackWithdrawQuestion: g.clocked(feedbackWithdrawQuestion, clock),
        itemReplyOf,
        itemsMetadataWrite: g.clocked(itemsMetadataWrite, clock),
        liveFeedbackOf,
        mediaAbsentOf,
        mediaExtensionsOf,
        mediaSupersedeWrite,
        mediaUrlsOf,
        modulePathsOf,
        putIfMatchItemPublished: g.clocked(putIfMatchItemPublished, clock),
        putIfMatchStimulusPublished: g.clocked(putIfMatchStimulusPublished, clock),
        putIfMatchTestPublished: g.clocked(putIfMatchTestPublished, clock),
        putItemPublished: g.clocked(putItemPublished, clock),
        putStimulusPublished: g.clocked(putStimulusPublished, clock),
        putTestPublished: g.clocked(putTestPublished, clock),
        remungeItemPublished: g.clocked(remungeItemPublished, clock),
        remungeStimulusPublished: g.clocked(remungeStimulusPublished, clock),
        remungeTestPublished: g.clocked(remungeTestPublished, clock),
        revisionFloor,
        reviveItemPublished: g.clocked(reviveItemPublished, clock),
        reviveStimulusPublished: g.clocked(reviveStimulusPublished, clock),
        reviveTestPublished: g.clocked(reviveTestPublished, clock),
        reviveWrite: g.clocked(reviveWrite, clock),
        sourceOf,
        standingsOf,
        stimulusReplyOf,
        storedFromOf,
        testReplyOf,
        ...keyReads,
      }),
    ],
  });

/**
 * The most one call of `timeback_metadata_app` may take, its SLA: PostgreSQL ends a transaction of
 * the login past it (grizzle CONN-SLA: idle_in_transaction_session_timeout at it,
 * transaction_timeout one millisecond past it), so a call longer than it is killed, never waited
 * on.
 *
 * Rule: a login the bulk load uses: twice the measured local worst server time, plus the time to
 * send the largest batch's bytes at a network floor of 100 Mbit/s, since the server's clock
 * includes receiving the parameters and the load runs from another network. Arithmetic:
 * itemsMetadataWrite of 100,000 keys under contention, bulkServerMax 93,446.289 ms, scaled by 8.5
 * to TimeBack's 850,000 keys (QTI-service's ruling, until PS-1280 measures 850,000): 2 x 93,446.289
 * x 8.5 = 1,588,586.913; its batch 850,000 x 421 bytes = 357,850,000 bytes at 12,500 bytes/ms =
 * 28,628 ms; 1,617,214.913, rounded up.
 *
 * @limitKind provisional
 * @owner Timeback's timeback_metadata_app (`#timeback/logins.ts`)
 * @unit milliseconds
 * @scope one call (transaction) of the login, on any installation of it
 * @guards a call whose client vanished holding its locks and session; a call past it is killed (25P03, 25P04)
 * @measure the worst bulkServerMax of itemsMetadataWrite at 100,000 keys, and its batch's bytes
 * @evidence ~/.cache/qti-pie/sla-measure/local-run.json, local-k1199.json, local-k4015.json, local-k100000.json (packages/timeback/src/sla/measure.ts, `node src/sla/measure.ts` under TIMEBACK_SLA_* as each file's settings record)
 * @observed 2026-12-11 08:08-09:01 UTC
 * @environment metis-box under load (shared, 64 cores), PostgreSQL 19 local; PlanetScale PS-1280 is expected faster
 * @revalidate the PS-1280 run on Saturday 2026-12-13, then PIN6
 * @origin the coordinator's rule (2026-12-11): twice the measured worst, Bjorn's 2x compute headroom, plus the batch's bytes at 100 Mbit/s for a login the load uses
 * @recorded 2026-12-11
 */
export const timebackMetadataSla = { millis: 1617215 } as const;

/**
 * The bulk metadata login: `POST /api/assessment-items/metadata` alone ({@link
 * itemsMetadataWrite}), one atomic call of up to {@link itemsMetadataMax} keys, on a login of its
 * own, so the writer's `sla` is set by its own calls, each of one key, and a bulk call holds none
 * of the writer's sessions.
 *
 * @param limit - The installation's connection limit for the login.
 * @returns The login.
 */
export const timebackMetadataOf = (limit: LoginLimit) =>
  g.login(TimebackLists, "timeback_metadata_app", [MetadataWriter], {
    connections: limit.connections,
    sla: timebackMetadataSla,
    workload: [
      g.workload(MetadataWriter, {
        itemsMetadataWrite: g.clocked(itemsMetadataWrite, clock),
      }),
    ],
  });

/**
 * The most one call of `timeback_loader_app` may take, its SLA: PostgreSQL ends a transaction of
 * the login past it (grizzle CONN-SLA: idle_in_transaction_session_timeout at it,
 * transaction_timeout one millisecond past it), so a call longer than it is killed, never waited
 * on.
 *
 * Rule: a login the bulk load uses: twice the measured local worst server time, plus the time to
 * send the largest batch's bytes at a network floor of 100 Mbit/s, since the server's clock
 * includes receiving the parameters and the load runs from another network. Arithmetic:
 * loadItemPublished of 100 documents of 3,076,598 bytes each (81 media, 6 stimulus refs), at main
 * 9bc2d6b9 (each text sent once): server time over 5 runs 5,165.979 / 5,036.896 / 6,454.003 /
 * 9,444.43 / 11,849.779 ms, the worst 11,849.779; 2 x 11,849.779 = 23,699.558; the call sends
 * 307,738,350 bytes at 12,500 bytes/ms = 24,619.068 ms; 48,318.626, rounded up. The sla is the
 * given and a batch is derived from it (QTI-service's rule): it holds for every real batch of the
 * census, since no census batch of 100 sends more than 307,738,350 bytes, until the admission's
 * callBytes cap (T-ADMIT's pack) bounds each call by it.
 *
 * @limitKind provisional
 * @owner Timeback's timeback_loader_app (`#timeback/logins.ts`)
 * @unit milliseconds
 * @scope one call (transaction) of the login, on any installation of it
 * @guards a call whose client vanished holding its locks and session; a call past it is killed (25P03, 25P04)
 * @measure the worst serverMax of any call of the login, and its batch's bytes
 * @evidence ~/.cache/qti-pie/sla-measure/local-9bc2d6b9.json, scenario loadItemPublished, runs[].span.transactionMs and runs[].inputBytes (packages/timeback/src/sla/measure.ts)
 * @observed 2026-12-11 (SLA-MEASURE's run on main 9bc2d6b9), host load 466-511 on 64 cores
 * @environment metis-box under load (shared, 64 cores), PostgreSQL 19 local; PlanetScale PS-1280 is expected faster
 * @revalidate the PS-1280 run on Saturday 2026-12-13, then PIN6
 * @origin the coordinator's rule (2026-12-11): twice the measured worst, Bjorn's 2x compute headroom, plus the batch's bytes at 100 Mbit/s for a login the load uses
 * @recorded 2026-12-11
 */
export const timebackLoaderSla = { millis: 48319 } as const;

/**
 * What one key of {@link versionDigestsOf} costs, at most, as measured: 5,000 keys in 52.4 to
 * 72.5 ms, client wall, four runs, at grizzle 47f03b72 on metis-box with a one-minute load average
 * of 226 (lane TIMEBACK-STRUCT, 2026-12-11); the worst run's.
 *
 * @limitKind observed
 * @unit microseconds of a call's client wall a key
 * @scope one versionDigestsOf call
 */
const versionDigestMicrosPerKey = 14.5;

/**
 * The most keys one {@link versionDigestsOf} call asks, by the loader's own rule for its `sla`
 * (twice the measured worst): its sla over twice the measured cost a key, so a call within it ends
 * within the login's sla.
 *
 * @limitKind derived
 * @derivation `timebackLoaderSla.millis * 1000 / (2 * versionDigestMicrosPerKey)`, 1,666,172 keys
 *   at an sla of 48,319 ms
 */
export const versionDigestsMax = Math.floor(
  (timebackLoaderSla.millis * 1000) / (2 * versionDigestMicrosPerKey),
);

/**
 * The bytes a millisecond of the server's time ingests in one call of `timeback_loader_app`, the
 * rate a load's batch is bounded by (pantry's `BatchPastBound`, `slaBytes`): the call's input bytes
 * over its server time, at the worst run, so the bound holds at the slowest rate measured.
 * Arithmetic: loadItemPublished of 100 documents of 3,076,598 bytes, 307,738,350 input bytes over
 * the worst server time 11,849.779 ms = 25,970.1 bytes/ms, rounded down; with
 * {@link wireBytesPerMs} it gives back the sla's batch, 48,319 / (2 / 25,970 + 1 / 12,500) =
 * 307.7 MB.
 *
 * @limitKind measured
 * @owner Timeback's timeback_loader_app (`#timeback/logins.ts`)
 * @unit bytes per millisecond of server time
 * @scope one call (transaction) of the login
 * @measure runs[].inputBytes over runs[].span.transactionMs, the worst run
 * @evidence ~/.cache/qti-pie/sla-measure/local-9bc2d6b9.json, scenario loadItemPublished (packages/timeback/src/sla/measure.ts)
 * @observed 2026-12-11 (SLA-MEASURE's run on main 9bc2d6b9), host load 466-511 on 64 cores
 * @environment metis-box under load (shared, 64 cores), PostgreSQL 19 local; PlanetScale PS-1280 is expected faster
 * @revalidate the PS-1280 run on Saturday 2026-12-13, with the sla it derives
 * @recorded 2026-12-11
 */
export const timebackLoaderRate = 25970;

/**
 * The bytes a millisecond of the wire between the loader and the database carries, 100 Mbit/s: the
 * network floor every load login's sla assumes (their rule's "batch's bytes at 100 Mbit/s").
 *
 * @limitKind provisional
 * @owner the load logins' slas (`#timeback/logins.ts`)
 * @unit bytes per millisecond
 * @scope the network between the loader's host and the database
 * @origin a declared link speed, not a measurement: the provisional slas assume 100 Mbit/s until the PS-1280 measurement, under Bjorn's hold
 * @revalidate replace it with the PS-1280 measurement on Saturday 2026-12-13
 * @recorded 2026-12-11
 */
export const wireBytesPerMs = 12500;

/**
 * The loader's login: TimeBack's history as it was, its times and revisions stated, and the floor
 * at the freeze. Dropped from the installation once the freeze's last delta is loaded, so no loaded
 * change follows the store's.
 *
 * @param limit - The installation's connection limit for the login.
 * @returns The login.
 */
export const timebackLoaderOf = (limit: LoginLimit) =>
  g.login(TimebackLists, "timeback_loader_app", [Loader], {
    connections: limit.connections,
    sla: timebackLoaderSla,
    workload: [
      g.workload(Loader, {
        closeKeysWrite,
        documentOf,
        feedbackLoad,
        feedbackRowsOf,
        floorWrite,
        itemTraitsOf,
        keysOfKind,
        loadItemPublished,
        loadRawXml,
        loadStimulusPublished,
        loadTestPublished,
        loadWrite,
        mediaAbsentOf,
        mediaExtensionsOf,
        mediaUrlsOf,
        mediaVerdictsWrite,
        openKeysOf,
        rawXmlPendingOf,
        storedContentOf,
        versionDigestsOf,
      }),
    ],
  });

/**
 * The type of the reader's login, which the runtime serves its committed workload as.
 */
export type TimebackReaderAppLogin = ReturnType<typeof timebackReaderOf>;

/**
 * The type of the scan login.
 */
export type TimebackScanAppLogin = ReturnType<typeof timebackScanOf>;

/**
 * The type of the writer's login.
 */
export type TimebackWriterAppLogin = ReturnType<typeof timebackWriterOf>;

/**
 * The type of the bulk metadata call's login.
 */
export type TimebackMetadataAppLogin = ReturnType<typeof timebackMetadataOf>;

/**
 * The type of the loader's login.
 */
export type TimebackLoaderAppLogin = ReturnType<typeof timebackLoaderOf>;

/**
 * A list's sort: the field TimeBack's lists sort by (`sort=`), a title by its order key
 * (`titleOrderOf` of `#timeback/fold.ts`), whose byte order is the title's, TimeBack's `title
 * COLLATE "C"`. Ties are broken as TimeBack broke them, by its rows' insert order against the sort
 * (`column ASC, id DESC`): the key's `ordinal`, TimeBack's own identity for a loaded key and the
 * floor plus the database's clock for a create ({@link createdOrdinalOf}), then its identifier, so
 * the order is total. Two creates in one microsecond tie on the ordinal and are ordered by
 * identifier, the one place the order can differ from TimeBack's insert order (a recorded
 * difference, lane TIMEBACK-PERF).
 */
type ListSort = "createdAt" | "identifier" | "titleOrder" | "updatedAt";

/**
 * The direction a list's ties run in, against its sort's.
 */
const against = { asc: "desc", desc: "asc" } as const;

/**
 * The kind a list reads.
 */
const listKind = g.param("kind", g.closedId(DocumentRoot));

/**
 * A search's term, folded by `folded` of `#timeback/fold.ts`, as each listing's folds are.
 */
const listTerm = g.param("term", ListFold);

/**
 * A kind's live listing, unordered: each row `LiveEntry`'s key and the fields lists sort by.
 */
const listedOf = g.query(Timeback).rule((r) => {
  const { at, createdAt, identifier, ordinal, titleOrder, updatedAt } = g.v(LiveEntry, "listed");

  return r
    .match(LiveEntry, { at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt })
    .find({ at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt });
});

/**
 * Build a kind's live listing in one sort, each row its key and the fields lists sort by: what a
 * page of a list reads before its replies ({@link itemRepliesOf} and its kin). Its rows carry
 * `LiveEntry`'s whole key (`at` with the document's key), so the read is a range of rows already
 * distinct, never a DISTINCT, which would sort every live key of the kind before a page. Its ties
 * run against its sort ({@link ListSort}), so one index, the sort ascending and its ties
 * descending, serves a sort read either way. A window is one range of the index over its order and
 * one key probe of `LiveEntry` a row it keeps, so a window `after` a key costs its size, and a
 * window `at` a position is an OFFSET over that index, linear in the position (grizzle's `paged`).
 *
 * @param sort - The field.
 * @param order - The direction.
 * @returns The ordered query.
 */
const listingOf = (sort: Exclude<ListSort, "identifier">, order: "asc" | "desc") =>
  listedOf.orderBy(
    [sort, order],
    ["ordinal", against[order]],
    ["identifier", against[order]],
    ["at", against[order]],
  );

/**
 * Build a kind's live listing in identifier order: identifiers are distinct among a kind's live
 * keys, so its ties, none, are broken by `at` alone.
 *
 * @param order - The direction.
 * @returns The ordered query.
 */
const identifierListingOf = (order: "asc" | "desc") =>
  listedOf.orderBy(["identifier", order], ["at", order]);

/**
 * A kind's live listing of the keys whose folded title or folded identifier holds the folded search
 * term (items' `query=`, TimeBack's case-blind substring over the two), unordered. One rule over
 * `LiveEntry`, the two substrings its one disjunction, so a call walks the kind's live keys once
 * and lists each once, whichever field holds the term (lane FILTER-F; two rules, one a field, read
 * the kind's range twice). It reads `LiveEntry` alone, never a version's text, but no index serves
 * an unanchored substring: its cost is the kind's live keys, not its page.
 */
const searchMatchesOf = g.query(Timeback).rule((r) => {
  const e = g.v(LiveEntry, "searched");

  return r
    .match(LiveEntry, {
      at: e.at,
      createdAt: e.createdAt,
      identifier: e.identifier,
      identifierFolded: e.identifierFolded,
      kind: listKind,
      ordinal: e.ordinal,
      titleFolded: e.titleFolded,
      titleOrder: e.titleOrder,
      updatedAt: e.updatedAt,
    })
    .where(
      g.Logic.or([
        g.Text.contains(e.titleFolded, listTerm),
        g.Text.contains(e.identifierFolded, listTerm),
      ]),
    )
    .find({
      at: e.at,
      createdAt: e.createdAt,
      identifier: e.identifier,
      kind: listKind,
      ordinal: e.ordinal,
      titleOrder: e.titleOrder,
      updatedAt: e.updatedAt,
    });
});

/**
 * Build a kind's search listing in one sort, its ties as a list's ({@link ListSort}).
 *
 * @param sort - The field.
 * @param order - The direction.
 * @returns The ordered query.
 */
const searchListingOf = (sort: Exclude<ListSort, "identifier">, order: "asc" | "desc") =>
  searchMatchesOf.orderBy(
    [sort, order],
    ["ordinal", against[order]],
    ["identifier", against[order]],
    ["at", against[order]],
  );

/**
 * Build a kind's search listing in identifier order: identifiers are distinct among a kind's live
 * keys, so its ties, none, are broken by `at` alone.
 *
 * @param order - The direction.
 * @returns The ordered query.
 */
const identifierSearchListingOf = (order: "asc" | "desc") =>
  searchMatchesOf.orderBy(["identifier", order], ["at", order]);

/**
 * A kind's count of live keys: a list's `total` with no filter, the count of the rows
 * {@link listedOf}, the one listing every `list*` member pages, holds, so a list's total and its
 * pages are one relation by construction (lane LIVE-COUNT). A count of every key of a kind can
 * be kept in no row without every write of the kind waiting on that row (grizzle stores no
 * aggregate whose groups span units), so it counts `LiveEntry`'s range of the kind: its cost is
 * the kind's live keys, as TimeBack's count was.
 */
export const liveCountOf = g.answered(
  g.query(Timeback).rule((r) => {
    const listed = listedOf.bind({ kind: listKind });
    const e = g.v(listed, "counted");

    return r
      .match(listed, {
        at: e.at,
        createdAt: e.createdAt,
        identifier: e.identifier,
        kind: e.kind,
        ordinal: e.ordinal,
        titleOrder: e.titleOrder,
        updatedAt: e.updatedAt,
      })
      .find({ live: r.count() });
  }),
);

/**
 * A kind's count of the live keys its search finds: the items' search's `total`, the count of the
 * rows {@link searchMatchesOf}, the one search every `search*` member pages, holds. It reads every
 * live key of the kind, as the search does.
 */
export const searchCountOf = g.answered(
  g.query(Timeback).rule((r) => {
    const matches = searchMatchesOf.bind({ kind: listKind, term: listTerm });
    const m = g.v(matches, "matched");

    return r
      .match(matches, {
        at: m.at,
        createdAt: m.createdAt,
        identifier: m.identifier,
        kind: m.kind,
        ordinal: m.ordinal,
        titleOrder: m.titleOrder,
        updatedAt: m.updatedAt,
      })
      .find({ found: r.count() });
  }),
);

/**
 * A tests' or stimuli's `query=`: a pattern the call states, read blind to case under `isu`
 * (TimeBack's `~*`), the parameter `q`. A source grizzle's grammar refuses (`\s`, a POSIX class,
 * lookaround, a backreference, an unbalanced group) fails the call before any SQL, grizzle's
 * `PatternRefused` (stage `input`), served as the call's `input` error, its reason
 * `{ _tag: "pattern", param: "q", refusal }`, which the host answers 400 "Invalid regular
 * expression".
 */
const listPattern = g.Text.patternParam("q", "isu");

/**
 * A kind's live listing of the keys whose folded title or folded identifier holds a match of the
 * call's pattern, unordered: the tests' and stimuli's `query=`, TimeBack's
 * `lower(title) ~* q OR lower(identifier) ~* q` (beyond-qti-2 9d08345, `list-predicates.ts`),
 * unanchored. Items keep {@link searchMatchesOf}'s folded substring. One rule over `LiveEntry`, the
 * two matches its one disjunction, so each live key is read once and listed once, whichever field
 * holds the match.
 *
 * Where it differs from upstream: the subject is `folded` of `#timeback/fold.ts`, Unicode's full
 * lowercase mapping in NFC, not PostgreSQL's `lower` under `en_US.utf8`: a title in no NFC (236 of
 * TimeBack's item titles) is matched in NFC, so `e` followed by U+0301 is the one character `é`;
 * and grizzle folds the pattern by simple case folding, never as `~*` reads it, which differs on
 * the 90 code points its documentation tables (`docs/reads-and-writes.md`, "Pattern parameters":
 * `İ`, `ı`, the Kelvin sign, the long s, the titlecase digraphs among them).
 *
 * Cost: O(live keys of the kind) per call, each key's two folds tested in time linear in their
 * bytes. No index serves an unanchored match, so it reads the kind's range of `LiveEntry` once and
 * no other kind's rows and no other relation; each fold is proved within PostgreSQL's regex bound
 * by its type (`ListFold`, `IdentifierFold`). `pattern-search.db.test.ts` holds it there.
 */
const patternMatchesOf = g.query(Timeback).rule((r) => {
  const e = g.v(LiveEntry, "patterned");

  return r
    .match(LiveEntry, {
      at: e.at,
      createdAt: e.createdAt,
      identifier: e.identifier,
      identifierFolded: e.identifierFolded,
      kind: listKind,
      ordinal: e.ordinal,
      titleFolded: e.titleFolded,
      titleOrder: e.titleOrder,
      updatedAt: e.updatedAt,
    })
    .where(
      g.Logic.or([
        g.Text.matches(e.titleFolded, listPattern),
        g.Text.matches(e.identifierFolded, listPattern),
      ]),
    )
    .find({
      at: e.at,
      createdAt: e.createdAt,
      identifier: e.identifier,
      kind: listKind,
      ordinal: e.ordinal,
      titleOrder: e.titleOrder,
      updatedAt: e.updatedAt,
    });
});

/**
 * Build a kind's pattern search listing in one sort, its ties as a list's ({@link ListSort}).
 *
 * @param sort - The field.
 * @param order - The direction.
 * @returns The ordered query.
 */
const patternListingOf = (sort: Exclude<ListSort, "identifier">, order: "asc" | "desc") =>
  patternMatchesOf.orderBy(
    [sort, order],
    ["ordinal", against[order]],
    ["identifier", against[order]],
    ["at", against[order]],
  );

/**
 * Build a kind's pattern search listing in identifier order, its ties, none, broken by `at`.
 *
 * @param order - The direction.
 * @returns The ordered query.
 */
const identifierPatternListingOf = (order: "asc" | "desc") =>
  patternMatchesOf.orderBy(["identifier", order], ["at", order]);

/**
 * A kind's count of the live keys its pattern search finds, the `query=` list's `total`: the rows
 * of {@link patternMatchesOf}, the one rule every `pattern*` member pages, counted, its pattern
 * passed through under its own name and flags. O(live keys of the kind), as the listing.
 */
export const patternCountOf = g.answered(
  g.query(Timeback).rule((r) => {
    const matches = patternMatchesOf.bind({ kind: listKind, q: listPattern });
    const m = g.v(matches, "patternMatched");

    return r
      .match(matches, {
        at: m.at,
        createdAt: m.createdAt,
        identifier: m.identifier,
        kind: m.kind,
        ordinal: m.ordinal,
        titleOrder: m.titleOrder,
        updatedAt: m.updatedAt,
      })
      .find({ found: r.count() });
  }),
);

/**
 * The listed keys of one page of a list, all of its kind, as the parent of their replies.
 *
 * @returns The page's keys.
 */
const listedKeysOf = () =>
  g.query(Timeback).rule((r) => {
    const keys = r.relation("keys", { identifier: DocumentIdentifier });
    const { identifier } = g.v(keys, "listedKey");

    return r.match(keys, { identifier }).find({ identifier });
  });

/**
 * Each listed item's reply, as its GET answers ({@link itemReplyOf}): the replies of one page of
 * an item list, the keys its listing gave, in one statement. A key withdrawn since its listing was
 * read has no reply.
 */
export const itemRepliesOf = g.answered(
  listedKeysOf().attach("reply", (key) => textReplyOfKey("item", key), "array"),
);

/**
 * Each listed stimulus's reply, as its GET answers ({@link stimulusReplyOf}), as
 * {@link itemRepliesOf}.
 */
export const stimulusRepliesOf = g.answered(
  listedKeysOf().attach("reply", (key) => textReplyOfKey("stimulus", key), "array"),
);

/**
 * Each listed test's reply, as its GET answers ({@link testReplyOf}), as {@link itemRepliesOf}.
 */
export const testRepliesOf = g.answered(
  listedKeysOf().attach("reply", (key) => testReplyOfKey(key), "array"),
);

/**
 * The list members whose cost the call's input bounds, the reader's: each kind's live listing in
 * every sort, paged, one descent of its order's index and its window's entries, O(log n + offset +
 * size); and each page's replies, one key's reads a listed key.
 */
export const listPageMembers = {
  itemRepliesOf,
  listCreatedAtAsc: g.answered(g.paged(listingOf("createdAt", "asc"))),
  listCreatedAtDesc: g.answered(g.paged(listingOf("createdAt", "desc"))),
  listIdentifierAsc: g.answered(g.paged(identifierListingOf("asc"))),
  listIdentifierDesc: g.answered(g.paged(identifierListingOf("desc"))),
  listTitleAsc: g.answered(g.paged(listingOf("titleOrder", "asc"))),
  listTitleDesc: g.answered(g.paged(listingOf("titleOrder", "desc"))),
  listUpdatedAtAsc: g.answered(g.paged(listingOf("updatedAt", "asc"))),
  listUpdatedAtDesc: g.answered(g.paged(listingOf("updatedAt", "desc"))),
  stimulusRepliesOf,
  testRepliesOf,
} as const;

/**
 * The list members whose cost the kind's live keys bound, the scan login's: each kind's live count
 * (`liveCountOf`), its search listing (items' `query=`, `search*`) and its pattern search listing
 * (tests' and stimuli's `query=`, `pattern*`), each paged, and their counts. A search's or a
 * pattern's window tests each live key of the kind in its order until its window's rows pass, so a
 * term few keys hold walks the kind, and its count reads every live key of the kind.
 */
export const listScanMembers = {
  liveCountOf,
  patternCountOf,
  patternCreatedAtAsc: g.answered(g.paged(patternListingOf("createdAt", "asc"))),
  patternCreatedAtDesc: g.answered(g.paged(patternListingOf("createdAt", "desc"))),
  patternIdentifierAsc: g.answered(g.paged(identifierPatternListingOf("asc"))),
  patternIdentifierDesc: g.answered(g.paged(identifierPatternListingOf("desc"))),
  patternTitleAsc: g.answered(g.paged(patternListingOf("titleOrder", "asc"))),
  patternTitleDesc: g.answered(g.paged(patternListingOf("titleOrder", "desc"))),
  patternUpdatedAtAsc: g.answered(g.paged(patternListingOf("updatedAt", "asc"))),
  patternUpdatedAtDesc: g.answered(g.paged(patternListingOf("updatedAt", "desc"))),
  searchCountOf,
  searchCreatedAtAsc: g.answered(g.paged(searchListingOf("createdAt", "asc"))),
  searchCreatedAtDesc: g.answered(g.paged(searchListingOf("createdAt", "desc"))),
  searchIdentifierAsc: g.answered(g.paged(identifierSearchListingOf("asc"))),
  searchIdentifierDesc: g.answered(g.paged(identifierSearchListingOf("desc"))),
  searchTitleAsc: g.answered(g.paged(searchListingOf("titleOrder", "asc"))),
  searchTitleDesc: g.answered(g.paged(searchListingOf("titleOrder", "desc"))),
  searchUpdatedAtAsc: g.answered(g.paged(searchListingOf("updatedAt", "asc"))),
  searchUpdatedAtDesc: g.answered(g.paged(searchListingOf("updatedAt", "desc"))),
} as const;

/**
 * The reader's members: every read whose cost the call's input bounds. By key, O(k log n) for the
 * k keys it names (a key's reply, history, texts and facts; a test's refs, at most
 * {@link testItemRefsMax}); or by page, O(log n + offset + size), one index range in the window's
 * order whose every entry read is a row of the window. No member here reads a range the store's
 * data sizes: each such read is {@link scanMembers}'s. `login-bounds.test.ts` records each
 * member's bound and holds the two records apart, until grizzle refuses a kind-bound member on a
 * page-bounded login itself (its bound-class law, open).
 */
export const readerMembers = {
  ...filterPageMembers,
  ...facetPageMembers,
  ...listPageMembers,
  choiceRenamesOf,
  contentNameKeysOf,
  documentsOf,
  feedbackOf,
  gradingReadAt,
  gradingReadOf,
  itemReplyOf,
  keysOfKind,
  mediaAbsentOf,
  mediaExtensionsOf,
  mediaUrlsOf,
  modulePathsOf,
  replyAt,
  sourceOf,
  standingsOf,
  stimulusReplyOf,
  testEditOf,
  testItemListingsOf,
  testItemsOf,
  testReplyOf,
  versionsOf,
  ...keyReads,
} as const;

/**
 * The scan login's members: every list read whose cost the store's data bounds, up to the kind's
 * live keys: the facet and range counts and the exporter's walk, every filter, and the live count,
 * search and pattern lists.
 */
export const scanMembers = {
  ...facetScanMembers,
  ...filterScanMembers,
  ...listScanMembers,
} as const;
