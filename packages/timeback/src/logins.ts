/**
 * Timeback's three logins over its level and their programs: the reader's, which serves every GET
 * as one statement of key probes over the texts each write stores ({@link replyOf},
 * {@link replyAt}, {@link testItemsOf}); the writer's, which serves every live write as one keyed
 * read, then one ChangeSet; and the loader's, which states TimeBack's history as it was, its times
 * and revisions included, and writes the revision floor at the freeze. The login is the trust
 * boundary: a process that serves reads holds no write, and a live writer states no time, no
 * revision and no source, which its members compute from the database's clock, the change they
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
 *   one-document package, named by the successor of the greatest stored name ({@link lastPackage},
 *   `#timeback/package-name.ts`), with the package's {@link PackageBundle}, its text's JSON and
 *   slots, and the keys its external references name. A package already stored with the same bundle
 *   ({@link bundleOf}: a revert, or AlphaTest's copy) is a version of that package with no publish.
 *   A write whose source digest is the current version's (`documentOf`'s `source`) adds no
 *   version.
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
import { DocumentRoot } from "@qti-pie/pantry/qti/rosters.ts";
import { Qti } from "@qti-pie/pantry/qti/schema.ts";
import { createdOrdinalOf } from "#timeback/ordinal.ts";
import {
  feedbackCreate,
  feedbackLoad,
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
  documentTimeKey,
  DocumentVersion,
  GapRename,
  IdentifierFold,
  JsonSlot,
  JsonSlotMedia,
  ListFold,
  LiveEntry,
  MediaFile,
  MediaUrl,
  MetadataPath,
  MetadataString,
  MetadataText,
  PackageBundle,
  ResponseRename,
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
  TestTool,
  Timeback,
  VersionDocument,
  VersionInteraction,
  VersionRepair,
} from "#timeback/schema.ts";

/**
 * Pantry's stored texts, which grading reads, and its documents.
 */
const { Content, Document } = Qti.relations;

/**
 * The writer role: `Qti` whole and Timeback's level whole, the least grizzle admits for a program
 * over `Qti` (pantry's writes) beside one over the level. Every relation is closed, so it inserts
 * and never updates or deletes.
 */
export const Writer = g.role(Timeback, "writer", g.wholeEntriesOf(Timeback), {
  contexts: [],
  scope: {},
  writes: g.wholeWritesOf(Timeback),
});

/**
 * The loader role: as the writer's, for the bulk load's own login.
 */
export const Loader = g.role(Timeback, "loader", g.wholeEntriesOf(Timeback), {
  contexts: [],
  scope: {},
  writes: g.wholeWritesOf(Timeback),
});

/**
 * The bulk metadata role: {@link itemsMetadataWrite} alone, whose one atomic call changes up to
 * {@link itemsMetadataMax} keys, so its own login carries its `sla` and its sessions and the
 * writer's carry neither (QTI-service, 2026-12-11). It writes only what that program writes, each
 * key's change, metadata and strings, by `"insert"` (INSERT and SELECT on those tables, no UPDATE
 * or DELETE), and holds no other write. It reads every relation whole, SELECT on their views: a
 * program over `Timeback`, a level above `Qti`, runs only on a role holding every relation of it
 * whole (grizzle's `OutsideRole` at `workload`, as pantry's `Uploader` notes), so that is the least
 * grizzle admits for this program.
 */
export const MetadataWriter = g.role(Timeback, "metadata", g.wholeEntriesOf(Timeback), {
  contexts: [],
  scope: {},
  writes: g.writesUnder("insert", ["DocumentChange", "DocumentMetadata", "MetadataString"]),
});

/**
 * The reader role: every relation whole, writing nothing.
 */
export const Reader = g.role(Timeback, "reader", g.wholeEntriesOf(Timeback), {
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
 * Build a test's `toolsEnabled` the key's latest change names: one row, or none where it holds
 * none, its tools nested (an empty `toolsEnabled` is a row of no tool).
 *
 * @param at - The key's row.
 * @returns The tools.
 */
const toolsOf = (at: KeyTerms) =>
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
 * hold, with their presence); that version's document; and that version's source digest, which a
 * write compares its own source's with to tell whether its content changed; and the owner and the
 * metadata object the latest change names, each a set of one row or none. A write decides its
 * preconditions (If-Match, If-None-Match), standing, owner and metadata against this row first; an
 * equal source then means no new version, never no change. One statement of key probes, the latest
 * change a stored derived row.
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
 * A test version's package and path, and its kind, as parent variables of its structure's reads.
 */
interface StructureTerms {
  readonly kind: KindTerm;
  readonly package: g.TermOf<typeof VersionDocument.fields.package, unknown, g.InputOrigin>;
  readonly path: g.TermOf<typeof VersionDocument.fields.path, unknown, g.InputOrigin>;
}

/**
 * Build a test version's parts, each by its ordinal (`TestStructure`'s family of
 * `#timeback/schema.ts`), read only where the version is a test's.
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
        .where(g.Logic.eq(at.kind, "test"))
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
        .where(g.Logic.eq(at.kind, "test"))
        .find({ fixed, ordinal, part, required, start, visible });
    })
    .orderBy(["part", "asc"], ["ordinal", "asc"]);

/**
 * Build the attributes a test version's parts and direct sections carry, each by its element's
 * position and its name: one range, a row only for an attribute the source wrote.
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
        .where(g.Logic.eq(at.kind, "test"))
        .find({ name, start, value });
    })
    .orderBy(["start", "asc"]);

/**
 * Build a test version's item refs, each by its position, with the item key it names and where it
 * stands; the href each serves is its `ReferenceTarget`'s, among the version's targets.
 *
 * @param at - The version's row.
 * @returns Each item ref.
 */
const structureRefsOf = (at: StructureTerms) =>
  g
    .query(Timeback)
    .rule((r) => {
      const { identifier, ordinal, part, start } = g.v(StructureItemRef, "structureRef");

      return r
        .match(StructureItemRef, {
          identifier,
          ordinal,
          package: at.package,
          part,
          path: at.path,
          start,
        })
        .where(g.Logic.eq(at.kind, "test"))
        .find({ identifier, ordinal, part, start });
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
        .where(g.Logic.eq(at.kind, "test"))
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
        .where(g.Logic.eq(at.kind, "test"))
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
        .where(g.Logic.eq(at.kind, "test"))
        .find({ json, place });
    })
    .orderBy(["place", "asc"]);

/**
 * A GET of a key's current document, one statement (Echo): the key's state (its name, latest change
 * with its revision, times, standing, version, and the changes whose owner, metadata and tools
 * hold) and its current version's served texts: its source (`rawXml`), the source's content JSON
 * and the version's body, each stored whole as bytes, with each text's slots, every one a range of
 * its relation at its key, joined by the host (`servedTextsOf` of `#timeback/splice.ts`), which
 * fills each slot with a fresh address of its digest; the version's column title; and a test's
 * structure. The converted text is not read: no reply serves it. No row: no such key, or the key
 * withdrawn, 404.
 */
const replyOfKey = <PI, PK, O>(key: {
  readonly identifier: g.TermOf<typeof DocumentIdentifier, PI, O>;
  readonly kind: g.TermOf<ReturnType<typeof g.closedId<typeof DocumentRoot>>, PK, O>;
}) =>
  g
    .query(Timeback)
    .rule((r) => {
      const { identifier, kind } = key;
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
      } = g.v(CurrentChange, "replyLatest");
      const {
        bodyDigest,
        name,
        package: pkg,
        path,
        source,
        title,
      } = g.v(VersionDocument, "replyDocument");
      const { bytes: rawXml, slots: sourceSlotCount } = g.v(SourceBytes, "replySource");
      const {
        contentDigest,
        slots: jsonSlotCount,
        text: content,
        xmlSlots,
      } = g.v(ContentJson, "replyJson");
      const { body, slots: bodySlotCount } = g.v(BodyContent, "replyBodyText");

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
          version,
        })
        .match(VersionDocument, {
          bodyDigest,
          contentDigest,
          identifier,
          kind,
          name,
          number: version,
          package: pkg,
          path,
          source,
          title,
        })
        .where(g.Logic.eq(standing, "live"))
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
          kind,
          metadataSeq,
          name,
          number: version,
          ownerSeq,
          package: pkg,
          path,
          rawXml,
          revision,
          seq,
          source,
          sourceSlotCount,
          standing,
          title,
          toolsSeq,
          updatedAt,
          xmlSlots,
        });
    })
    .attach("sourceSlots", (row) => sourceSlotsOf(row), "array")
    .attach("jsonSlots", (row) => jsonSlotsOf(row), "array")
    .attach("jsonMedia", (row) => jsonMediaOf(row), "array")
    .attach("bodySlots", (row) => bodySlotsOf(row), "array")
    .attach("interaction", (row) => interactionOf(row), "array")
    .attach("owner", (row) => ownerOf(row), "array")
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
 * A GET's reply of the key its parameters name ({@link replyOfKey}).
 */
export const replyRead = replyOfKey({
  identifier: g.param("identifier", DocumentIdentifier),
  kind: g.param("kind", g.closedId(DocumentRoot)),
});

/**
 * A GET of a key's current document: {@link replyRead}, answered at its call's instant.
 */
export const replyOf = g.answered(replyRead);

/**
 * `?version=N`, one statement: {@link replyOf}'s row with version `N`'s served texts in place of the
 * current one's, and the title its source's root carried (`rootTitle`), which the old service
 * served for a test's and a stimulus's `?version=N`. No row: no such key, or a version lost or
 * never held, 404.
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
        bodyDigest,
        name,
        package: pkg,
        path,
        rootTitle,
        source,
        title,
      } = g.v(VersionDocument, "atDocument");
      const { bytes: rawXml, slots: sourceSlotCount } = g.v(SourceBytes, "atSource");
      const {
        contentDigest,
        slots: jsonSlotCount,
        text: content,
        xmlSlots,
      } = g.v(ContentJson, "atJson");
      const { body, slots: bodySlotCount } = g.v(BodyContent, "atBodyText");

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
          bodyDigest,
          contentDigest,
          identifier,
          kind,
          name,
          number,
          package: pkg,
          path,
          rootTitle,
          source,
          title,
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
          hasOwner,
          hasTools,
          identifier,
          jsonSlotCount,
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
          xmlSlots,
        });
    })
    .attach("sourceSlots", (row) => sourceSlotsOf(row), "array")
    .attach("jsonSlots", (row) => jsonSlotsOf(row), "array")
    .attach("jsonMedia", (row) => jsonMediaOf(row), "array")
    .attach("bodySlots", (row) => bodySlotsOf(row), "array")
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
 * Each address a live write's source names that MEDIA-CRAWL's manifest holds, by the SHA-256 of the
 * address's bytes (`urls`): its file's digest and extension, so the writer slots it and names its
 * package entry (`mediaPathOf` of `#timeback/munged.ts`) as the loader's munge did ("Media
 * address"). One probe of `MediaUrl`'s key an address.
 */
export const mediaUrlsOf = g.answered(
  g.query(Timeback).rule((r) => {
    const urls = r.relation("urls", { urlDigest: g.sha256 });
    const { urlDigest } = g.v(urls, "url");
    const { extension, mediaDigest } = g.v(MediaUrl, "mediaUrl");

    return r
      .match(urls, { urlDigest })
      .match(MediaUrl, { extension, mediaDigest, urlDigest })
      .find({ extension, mediaDigest, urlDigest });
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
    const { copy, fresh, old } = g.v(ResponseRename, "gradingResponseRename");

    return r
      .match(ResponseRename, {
        copy,
        fresh,
        identifier: at.identifier,
        kind: at.kind,
        number: at.number,
        old,
      })
      .where(g.Logic.gt(at.renamedResponses, 0n))
      .find({ copy, fresh, old });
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
 * each attached where the version holds any. No content JSON and no body: a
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
      const { digest, renamedResponses, renames, repairs, sourceIdentifier } = g.v(
        VersionDocument,
        "gradingDocument",
      );
      const { text: xml } = g.v(Content, "gradingText");

      return r
        .match(CurrentChange, { identifier, kind, standing: "live", version })
        .match(VersionDocument, {
          digest,
          identifier,
          kind,
          number: version,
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
    .attach("versionRepairs", (row) => gradingRepairsOf(row), "array"),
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
      const { digest, renamedResponses, renames, repairs, sourceIdentifier } = g.v(
        VersionDocument,
        "gradingVersion",
      );
      const { text: xml } = g.v(Content, "gradingVersionText");

      return r
        .match(VersionDocument, {
          digest,
          identifier,
          kind,
          number,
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
    .attach("versionRepairs", (row) => gradingRepairsOf(row), "array"),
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
 * The key a name is taken by, within a kind: a create reads it to give a colliding `toNCName` the
 * next free suffix before it converts.
 */
export const keyOfName = g.answered(
  g.query(Timeback).rule((r) => {
    const kind = g.param("kind", g.closedId(DocumentRoot));
    const name = g.param("name", QtiIdentifier);
    const { identifier } = g.v(DocumentKey, "named");

    return r.match(DocumentKey, { identifier, kind, name }).find({ identifier });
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
  MetadataString: [],
  ResponseRename: [],
  ResponseShape: [],
  ResponseValueShift: [],
  SourceBytes: [],
  SourceSlot: [],
  TestTool: [],
  TestTools: [],
  VersionDocument: [],
  VersionInteraction: [],
  VersionListing: [],
  VersionRepair: [],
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
  const created = createdOrdinalOf("ordinal").bind({ now: g.param("now", DocumentTime) });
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
 * which `Revision_rises` cannot hold and nothing reaches), with its key. Before the freeze no floor
 * stands, so it inserts no change, and its key, which no change names, is refused ("Current
 * change").
 */
export const createWrite = g.ChangeSet.empty(Timeback)
  .insert(
    DocumentChange,
    g.query(Timeback).rule((r) => {
      const { floor } = g.v(RevisionFloor, "createFloor");
      const now = g.param("now", DocumentTime);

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
        revision: g.Logic.when(
          g.Num.within(g.Num.add(g.Type.base(floor), 1n), 0n, naturalTop),
          (y) => g.Type.cast(y, g.natural),
          floor,
        ),
        seq: first,
        source: ChangeSource.handle("store"),
        standing: Standing.handle("live"),
        toolsSeq: first,
        updatedAt: now,
        version: g.param("version", g.natural),
      });
    }),
  )
  .insertAll(changeFacts)
  .insert(DocumentKey, keyRow);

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
      const now = g.param("now", DocumentTime);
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
          revision: before.revision,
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
          revision: g.Logic.when(
            g.Num.within(
              g.Num.add(g.Logic.greatest(g.Type.base(before.revision), g.Type.base(floor)), 1n),
              0n,
              naturalTop,
            ),
            (y) => g.Type.cast(y, g.natural),
            before.revision,
          ),
          seq: next,
          source: ChangeSource.handle("store"),
          standing: g.param("standing", g.closedId(Standing)),
          toolsSeq: g.Logic.cond(setsTools, next, before.toolsSeq),
          updatedAt: g.Logic.greatest(now, before.updatedAt, before.createdAt),
          version: g.param("version", g.natural),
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
      const now = g.param("now", DocumentTime);
      const stamp = g.Logic.greatest(now, before.updatedAt, before.createdAt);

      return r
        .match(DocumentChange, {
          createdAt: before.createdAt,
          identifier,
          kind,
          revision: before.revision,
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
          revision: g.Logic.when(
            g.Num.within(
              g.Num.add(g.Logic.greatest(g.Type.base(before.revision), g.Type.base(floor)), 1n),
              0n,
              naturalTop,
            ),
            (y) => g.Type.cast(y, g.natural),
            before.revision,
          ),
          seq: next,
          source: ChangeSource.handle("store"),
          standing: Standing.handle("live"),
          toolsSeq: g.Logic.cond(g.Logic.eq(kind, "test"), next, first),
          updatedAt: stamp,
          version: g.param("version", g.natural),
        });
    }),
  )
  .insertAll(changeFacts);

/**
 * A batch of TimeBack's history as it was, for the bulk load: each row of `DocumentChange` a change
 * of one key, its seq, times, revision, standing and facts stated, whatever step it is (the laws
 * decide), its `source` `timeback` and its `floor` 0 (held by "Above the floor"), with each key's
 * `DocumentKey` row stated again (a stored key is an exact repeat, which inserts nothing). A
 * change's `at` is the call's instant at its key, so a call holds at most one change of a key: a
 * key's history loads one call per change, each call a batch of many keys (QTI-service sizes the
 * load by the snapshot's counts).
 */
export const loadWrite = g.ChangeSet.empty(Timeback).insertAll({
  ...changeFacts,
  DocumentChange: [],
  DocumentKey: [],
});

/**
 * MEDIA-CRAWL's manifest, each TimeBack-hosted address and its file's digest, written by the loader
 * before any document ("Media address"); an address already stored is an exact repeat.
 */
export const mediaUrlsWrite = g.ChangeSet.empty(Timeback).insertAll({ MediaUrl: [] });

/**
 * The revision floor, written once at the freeze, after TimeBack takes its last write: its last
 * revision (`floor`), its documents' greatest row identity (`ordinal`) and its feedback's
 * (`feedbackOrdinal`).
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
      const now = g.param("now", DocumentTime);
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
          revision: before.revision,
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
          revision: g.Logic.when(
            g.Num.within(
              g.Num.add(g.Logic.greatest(g.Type.base(before.revision), g.Type.base(floor)), 1n),
              0n,
              naturalTop,
            ),
            (y) => g.Type.cast(y, g.natural),
            before.revision,
          ),
          seq,
          source: ChangeSource.handle("store"),
          standing: Standing.handle("live"),
          toolsSeq: before.toolsSeq,
          updatedAt: g.Logic.greatest(now, before.updatedAt, before.createdAt),
          version: before.version,
        });
    }),
  )
  .insertAll({ DocumentMetadata: [], MetadataString: [] });

/**
 * The facts a publish states beside pantry's package: the package's bundle and the key each of its
 * external references names.
 */
const publishFacts = g.ChangeSet.empty(Timeback).insertAll({
  PackageBundle: [],
  ReferenceTarget: [],
});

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
  publishFacts,
).read("reply", () => replyRead);

/**
 * A create that publishes a new stimulus package.
 */
export const createStimulusPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertStimulusWrite, createWrite),
  publishFacts,
).read("reply", () => replyRead);

/**
 * A create that publishes a new test package.
 */
export const createTestPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertTestWrite, createWrite),
  testPublishFacts,
).read("reply", () => replyRead);

/**
 * A change of a live key that publishes a new item package.
 */
export const continueItemPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertItemWrite, continueWrite),
  publishFacts,
).read("reply", () => replyRead);

/**
 * A change of a live key that publishes a new stimulus package.
 */
export const continueStimulusPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertStimulusWrite, continueWrite),
  publishFacts,
).read("reply", () => replyRead);

/**
 * A change of a live key that publishes a new test package.
 */
export const continueTestPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertTestWrite, continueWrite),
  testPublishFacts,
).read("reply", () => replyRead);

/**
 * A revival that publishes a new item package.
 */
export const reviveItemPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertItemWrite, reviveWrite),
  publishFacts,
).read("reply", () => replyRead);

/**
 * A revival that publishes a new stimulus package.
 */
export const reviveStimulusPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertStimulusWrite, reviveWrite),
  publishFacts,
).read("reply", () => replyRead);

/**
 * A revival that publishes a new test package.
 */
export const reviveTestPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertTestWrite, reviveWrite),
  testPublishFacts,
).read("reply", () => replyRead);

/**
 * A batch of loaded changes that publishes new item packages: {@link loadWrite} with pantry's item
 * write, which reads back the packages it founded, and {@link publishFacts}.
 */
export const loadItemPublished = g.ChangeSet.union(
  g.ChangeSet.union(insertItemWrite, loadWrite),
  publishFacts,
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
 * key's latest change, and nested the owner and the metadata value in force. A key with no row is
 * missing.
 */
export const documentsOf = g.answered(
  g
    .query(Timeback)
    .rule((r) => {
      const kind = g.param("kind", g.closedId(DocumentRoot));
      const keys = r.relation("keys", { identifier: DocumentIdentifier });
      const { identifier } = g.v(keys, "batchKey");
      const { hasMetadata, hasOwner, metadataSeq, ownerSeq, revision, seq, standing, toolsSeq } =
        g.v(CurrentChange, "batchLatest");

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
        });
    })
    .attach("owner", (key) => ownerOf(key), "array")
    .attach("metadata", (key) => metadataOf(key), "array"),
);

/**
 * The keys of a kind whose current metadata holds a string at a path, the equality a list filter
 * `metadata.<path>='<value>'` asks: any path, the moment a write adds it. One probe of the strings
 * by path and digest, then one of each key's latest change, which keeps the key only where that
 * change names the metadata the string belongs to.
 */
export const keysWithMetadata = g.answered(
  g.query(Timeback).rule((r) => {
    const kind = g.param("kind", g.closedId(DocumentRoot));
    const depth = g.param("depth", g.natural);
    const path = g.param("path", MetadataPath);
    const { identifier, seq } = g.v(MetadataString, "held");

    return r
      .match(MetadataString, {
        depth,
        identifier,
        kind,
        path,
        seq,
        valueDigest: g.Crypto.sha256(g.param("value", MetadataText)),
      })
      .match(CurrentChange, { identifier, kind, metadataSeq: seq })
      .find({ identifier });
  }),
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
 * `/questions`' read in one statement, as TimeBack's `questions.ts` answers: the test's latest
 * change where the test is live (a withdrawn or missing test is no row, a 404) with every fact it
 * states, its column title and body with the body's slots, its owner, metadata and tools, and its
 * structure, so the test and its items are one snapshot and `/questions` reads no `replyOf` beside
 * it (QTI-service, 2026-12-11); and nested, each item ref of the test in document order whose item
 * is live, the ref by its identifier attribute ("Test item ref"), with that item as its GET gives
 * it: its current change's fields, its column title, its source, content JSON and body with their
 * slots, and its metadata; a ref whose item is missing or withdrawn is left out. Each ref reads its
 * item's `CurrentChange` once, by its key, in the one rule that finds the ref and its item (lane
 * TIMEBACK-PERF, F5), and each slot family as one relation's range at its key's prefix, joined by
 * the host: one descent of each relation a ref, whatever the plan (QTI-service, F1: production runs
 * no plan advice), each attachment child fenced by grizzle's OFFSET 0 (docs/grizzle-findings.md,
 * row 72). The refs read by `(package, path)`, `StructureItemRef`'s key.
 */
export const testItemsOf = g.answered(
  g
    .query(Timeback)
    .rule((r) => {
      const identifier = g.param("identifier", DocumentIdentifier);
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
      } = g.v(CurrentChange, "testLatest");
      const {
        bodyDigest,
        name,
        package: pkg,
        path,
        source,
        title,
      } = g.v(VersionDocument, "testDocument");
      const { body, slots: bodySlotCount } = g.v(BodyContent, "testBodyText");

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
          bodyDigest,
          identifier,
          kind: "test",
          name,
          number: version,
          package: pkg,
          path,
          source,
          title,
        })
        .match(BodyContent, { body, bodyDigest, slots: bodySlotCount })
        .find({
          body,
          bodyDigest,
          bodySlotCount,
          createdAt,
          hasMetadata,
          hasOwner,
          hasTools,
          identifier,
          kind: DocumentRoot.handle("test"),
          metadataSeq,
          name,
          number: version,
          ownerSeq,
          package: pkg,
          path,
          revision,
          seq,
          source,
          standing,
          title,
          toolsSeq,
          updatedAt,
        });
    })
    .attach("bodySlots", (test) => bodySlotsOf(test), "array")
    .attach("owner", (test) => ownerOf(test), "array")
    .attach("metadata", (test) => metadataOf(test), "array")
    .attach("tools", (test) => toolsOf(test), "array")
    .attach("attributes", (test) => structureAttributesOf(test), "array")
    .attach("parts", (test) => structurePartsOf(test), "array")
    .attach("sections", (test) => structureSectionsOf(test), "array")
    .attach("rules", (test) => structureRulesOf(test), "array")
    .attach("nestedRefs", (test) => structureNestedRefsOf(test), "array")
    .attach(
      "refs",
      (test) =>
        g
          .query(Timeback)
          .rule((r) => {
            const { identifier, ordinal, part, start } = g.v(StructureItemRef, "itemRef");
            const {
              createdAt,
              hasMetadata,
              metadataSeq,
              ownerSeq,
              revision,
              toolsSeq,
              updatedAt,
              version,
            } = g.v(CurrentChange, "itemLatest");
            const {
              bodyDigest,
              package: pkg,
              path,
              source,
              title,
            } = g.v(VersionDocument, "itemDocument");
            const { bytes: rawXml, slots: sourceSlotCount } = g.v(SourceBytes, "itemSource");
            const {
              contentDigest,
              slots: jsonSlotCount,
              text: content,
              xmlSlots,
            } = g.v(ContentJson, "itemJson");
            const { body, slots: bodySlotCount } = g.v(BodyContent, "itemBodyText");

            return r
              .match(StructureItemRef, {
                identifier,
                ordinal,
                package: test.package,
                part,
                path: test.path,
                start,
              })
              .match(CurrentChange, {
                createdAt,
                hasMetadata,
                identifier,
                kind: "item",
                metadataSeq,
                ownerSeq,
                revision,
                standing: "live",
                toolsSeq,
                updatedAt,
                version,
              })
              .match(VersionDocument, {
                bodyDigest,
                contentDigest,
                identifier,
                kind: "item",
                number: version,
                package: pkg,
                path,
                source,
                title,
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
                ordinal,
                ownerSeq,
                package: pkg,
                part,
                path,
                rawXml,
                revision,
                source,
                sourceSlotCount,
                start,
                title,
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
          .orderBy(["start", "asc"]),
      "array",
    ),
);

/**
 * The stored package of a bundle (`#timeback/bundle.ts`), with its document's path and its text's
 * digest (pantry's `Document`, the package's one): one row, or none where no package resolves to
 * everything the write's would. A row means the write is a version of that package with no
 * publish. One probe of the bundle's key, then one of the package's documents.
 */
export const bundleOf = g.answered(
  g.query(Timeback).rule((r) => {
    const { package: pkg } = g.v(PackageBundle, "bundled");
    const { digest, path } = g.v(Document, "bundledDocument");

    return r
      .match(PackageBundle, { bundle: g.param("bundle", g.sha256), package: pkg })
      .match(Document, { digest, package: pkg, path })
      .find({ digest, package: pkg, path });
  }),
);

/**
 * The greatest package name stored: a live publish names its package by this name's successor
 * in base 36. A race to one name meets `Package`'s key, or {@link PackageBundle}'s, and its write
 * is refused whole: it reads {@link bundleOf} again (the race may have stored its very bundle,
 * which it then names with no publish), then this, and writes again. One probe at the right edge
 * of that key's index.
 */
export const lastPackage = g.answered(
  g
    .query(Timeback)
    .rule((r) => {
      const { package: pkg } = g.v(PackageBundle, "stored");

      return r.match(PackageBundle, { package: pkg }).find({ package: pkg });
    })
    .orderBy(["package", "desc"])
    .take(1),
);

/**
 * The database's clock as the times' domain, in microseconds.
 */
const clock = { now: { keys: [documentTimeKey], unit: "micros" } } as const;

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
 * The reader's login: every GET's keyed reads, at the connection limit its installation states
 * (pantry's `LoginLimit`).
 *
 * @param limit - The installation's connection limit for the login.
 * @returns The login.
 */
export const timebackReaderOf = (limit: LoginLimit) =>
  g.login(Timeback, "timeback_reader_app", [Reader], {
    connections: limit.connections,
    sla: timebackReaderSla,
    workload: [
      g.workload(Reader, {
        ...listMembers,
        choiceRenamesOf,
        gradingReadAt,
        gradingReadOf,
        keysWithMetadata,
        replyAt,
        replyOf,
        sourceOf,
        standingsOf,
        testItemsOf,
        versionsOf,
        ...keyReads,
      }),
    ],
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
 * key among them (`replyOf`, the XML a section edit or a partial update starts from), at the
 * connection limit its installation states. Every write it serves takes its times from the
 * database's clock and names this store: it states no time, no revision and no source.
 *
 * @param limit - The installation's connection limit for the login.
 * @returns The login.
 */
export const timebackWriterOf = (limit: LoginLimit) =>
  g.login(Timeback, "timeback_writer_app", [Writer], {
    connections: limit.connections,
    sla: timebackWriterSla,
    workload: [
      g.workload(Writer, {
        bundleOf,
        choiceRenamesOf,
        continueItemPublished: g.clocked(continueItemPublished, clock),
        continueStimulusPublished: g.clocked(continueStimulusPublished, clock),
        continueTestPublished: g.clocked(continueTestPublished, clock),
        continueWrite: g.clocked(
          continueWrite.read("reply", () => replyRead),
          clock,
        ),
        createItemPublished: g.clocked(createItemPublished, clock),
        createStimulusPublished: g.clocked(createStimulusPublished, clock),
        createTestPublished: g.clocked(createTestPublished, clock),
        createWrite: g.clocked(
          createWrite.read("reply", () => replyRead),
          clock,
        ),
        documentOf,
        documentsOf,
        feedbackCreate: g.clocked(feedbackCreate, clock),
        feedbackQuestionOf,
        feedbackWithdraw: g.clocked(feedbackWithdraw, clock),
        feedbackWithdrawClearing: g.clocked(feedbackWithdrawClearing, clock),
        feedbackWithdrawQuestion: g.clocked(feedbackWithdrawQuestion, clock),
        itemsMetadataWrite: g.clocked(itemsMetadataWrite, clock),
        keyOfName,
        lastPackage,
        liveFeedbackOf,
        mediaExtensionsOf,
        mediaUrlsOf,
        replyOf,
        revisionFloor,
        reviveItemPublished: g.clocked(reviveItemPublished, clock),
        reviveStimulusPublished: g.clocked(reviveStimulusPublished, clock),
        reviveTestPublished: g.clocked(reviveTestPublished, clock),
        reviveWrite: g.clocked(
          reviveWrite.read("reply", () => replyRead),
          clock,
        ),
        sourceOf,
        standingsOf,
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
  g.login(Timeback, "timeback_metadata_app", [MetadataWriter], {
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
 * The loader's login: TimeBack's history as it was, its times and revisions stated, and the floor
 * at the freeze. Dropped from the installation once the freeze's last delta is loaded, so no loaded
 * change follows the store's.
 *
 * @param limit - The installation's connection limit for the login.
 * @returns The login.
 */
export const timebackLoaderOf = (limit: LoginLimit) =>
  g.login(Timeback, "timeback_loader_app", [Loader], {
    connections: limit.connections,
    sla: timebackLoaderSla,
    workload: [
      g.workload(Loader, {
        bundleOf,
        documentOf,
        feedbackLoad,
        feedbackRowsOf,
        floorWrite,
        itemTraitsOf,
        keyOfName,
        lastPackage,
        loadItemPublished,
        loadStimulusPublished,
        loadTestPublished,
        loadWrite,
        mediaExtensionsOf,
        mediaUrlsOf,
        mediaUrlsWrite,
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
 * page of a list reads before its replies ({@link repliesOf}). Its rows carry `LiveEntry`'s whole
 * key (`at` with the document's key), so the read is a range of rows already distinct, never a
 * DISTINCT, which would sort every live key of the kind before a page. Its ties run against its
 * sort ({@link ListSort}), so one index, the sort ascending and its ties descending, serves a sort
 * read either way. A window
 * is one range of the index over its order and one key probe of `LiveEntry` a row it keeps, so a
 * window `after` a key costs its size, and a window `at` a position is an OFFSET over that index,
 * linear in the position (grizzle's `paged`).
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
 * term (items' `query=`, TimeBack's case-blind substring over the two), unordered. It reads
 * `LiveEntry` alone, never a version's text, but it reads every live key of the kind that the term
 * does not prune: its cost is the kind's live keys, not its page.
 */
const searchMatchesOf = g
  .query(Timeback)
  .rule((r) => {
    const { at, createdAt, identifier, ordinal, titleFolded, titleOrder, updatedAt } = g.v(
      LiveEntry,
      "titled",
    );

    return r
      .match(LiveEntry, {
        at,
        createdAt,
        identifier,
        kind: listKind,
        ordinal,
        titleFolded,
        titleOrder,
        updatedAt,
      })
      .where(g.Text.contains(titleFolded, listTerm))
      .find({ at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt });
  })
  .rule((r) => {
    const { at, createdAt, identifier, identifierFolded, ordinal, titleOrder, updatedAt } = g.v(
      LiveEntry,
      "identified",
    );

    return r
      .match(LiveEntry, {
        at,
        createdAt,
        identifier,
        identifierFolded,
        kind: listKind,
        ordinal,
        titleOrder,
        updatedAt,
      })
      .where(g.Text.contains(identifierFolded, listTerm))
      .find({ at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt });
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
 * A kind's count of live keys: a list's `total` with no filter. A count of every key of a kind can
 * be kept in no row without every write of the kind waiting on that row (grizzle stores no
 * aggregate whose groups span units), so it counts `LiveEntry`'s range of the kind: its cost is
 * the kind's live keys, as TimeBack's count was.
 */
export const liveCountOf = g.answered(
  g.query(Timeback).rule((r) => {
    const e = g.v(LiveEntry, "counted");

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
        version: e.version,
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
 * Each listed key's reply, as a GET of it answers ({@link replyOfKey}): the replies of one page of
 * a list, the keys its listing gave, in one statement. A key withdrawn since its listing was read
 * has no reply.
 */
export const repliesOf = g.answered(
  g
    .query(Timeback)
    .rule((r) => {
      const keys = r.relation("keys", {
        identifier: DocumentIdentifier,
        kind: g.closedId(DocumentRoot),
      });
      const { identifier, kind } = g.v(keys, "listedKey");

      return r.match(keys, { identifier, kind }).find({ identifier, kind });
    })
    .attach("reply", (key) => replyOfKey(key), "array"),
);

/**
 * The list members of the reader: each kind's live listing in every sort, and its search listing
 * (items' `query=`), each paged; their counts; and each page's replies.
 */
export const listMembers = {
  listCreatedAtAsc: g.answered(g.paged(listingOf("createdAt", "asc"))),
  listCreatedAtDesc: g.answered(g.paged(listingOf("createdAt", "desc"))),
  listIdentifierAsc: g.answered(g.paged(identifierListingOf("asc"))),
  listIdentifierDesc: g.answered(g.paged(identifierListingOf("desc"))),
  listTitleAsc: g.answered(g.paged(listingOf("titleOrder", "asc"))),
  listTitleDesc: g.answered(g.paged(listingOf("titleOrder", "desc"))),
  listUpdatedAtAsc: g.answered(g.paged(listingOf("updatedAt", "asc"))),
  listUpdatedAtDesc: g.answered(g.paged(listingOf("updatedAt", "desc"))),
  liveCountOf,
  repliesOf,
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
