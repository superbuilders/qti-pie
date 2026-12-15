/**
 * Timeback's keyed reads: every read of the reader login whose cost the keys its call names
 * bound, O(k log n) for the k keys it names. A key's reply, a version's source and grading read
 * (its rubric versions as the ledger stores them), a key's history, the media and module verdicts a
 * write reads, a feedback by its identifier, a test's `/questions` and the pairing read of a kind's
 * keys. The writer and the loader serve the ones their workloads list beside their writes.
 *
 * A nested relation's child is a rule body over the parent's row (`row`'s attributes as terms,
 * reading no variable), built by the functions below, so one child
 * is written once wherever it nests.
 *
 * @module
 */

import * as g from "@bjornpagen/grizzle/schema";
import {
  RubricAllAny,
  RubricApplied,
  RubricCap,
  RubricCriterion,
  RubricKOfN,
  RubricRole,
  RubricVersion,
  RubricWeight,
} from "@qti-pie/ledger/rubrics.schema.ts";
import { Content } from "@qti-pie/qti/qti/package.schema.ts";
import { DocumentRoot } from "@qti-pie/qti/qti/rosters.schema.ts";
import {
  BodyContent,
  BodySlot,
  ChoiceRename,
  ContentJson,
  DocumentChange,
  DocumentIdentifier,
  DocumentKey,
  DocumentMetadata,
  DocumentOwner,
  DocumentVersion,
  Feedback,
  FeedbackQuestion,
  FeedbackRef,
  FeedbackText,
  GapRename,
  JsonSlot,
  JsonSlotMedia,
  MediaAbsent,
  MediaAddress,
  MediaContentName,
  MediaContentNameText,
  MediaFile,
  MediaUrl,
  ModulePath,
  RawXmlBytes,
  ResponseRename,
  ResponseValueShift,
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
  TitleBytes,
  VersionDocument,
  VersionInteraction,
  VersionJson,
  VersionRawXml,
  VersionRepair,
  VersionSent,
} from "#qti-history/relations.schema.ts";
import { CurrentChange, LiveFeedback, TimebackLists } from "#qti-history/schema.schema.ts";

/**
 * The installation's top level, every program's layer.
 */
const qti = TimebackLists.layer;

/**
 * Any type's tag.
 */
type Ty = ReturnType<typeof g.typed>["ty"];

/**
 * A term of an attribute's type that reads no variable: a parameter, or a parent row's attribute.
 */
export type TermOf<F> = F extends g.FieldType<infer T extends Ty> ? g.Expr<T, never> : never;

/**
 * The relations a read of the root layer `qti` names.
 */
export type QtiNames = (typeof qti)["relationNames"][number];

/**
 * A rule under construction over the root layer, as a rule body takes it.
 */
export type QtiRule = Parameters<g.RuleBody<QtiNames, g.NoParams, object>>[0];

/**
 * A key's kind as a term.
 */
type KindTerm = TermOf<typeof DocumentRoot.one>;

/**
 * A key and the change whose metadata holds, as parent terms of a nested read.
 */
export interface MetadataTerms {
  readonly hasMetadata: TermOf<typeof g.bool>;
  readonly identifier: TermOf<typeof DocumentIdentifier>;
  readonly kind: KindTerm;
  readonly metadataSeq: TermOf<typeof g.natural>;
}

/**
 * A key's row, as parent terms of its nested reads: the key and the changes whose owner, metadata
 * and tools hold.
 */
export interface KeyTerms extends MetadataTerms {
  readonly hasOwner: TermOf<typeof g.bool>;
  readonly hasTools: TermOf<typeof g.bool>;
  readonly ownerSeq: TermOf<typeof g.natural>;
  readonly toolsSeq: TermOf<typeof g.natural>;
}

/**
 * The owner the key's latest change names: one row, or none where it is unowned, read only where
 * the change says one is present.
 */
export const ownerOf =
  (at: Pick<KeyTerms, "hasOwner" | "identifier" | "kind" | "ownerSeq">) => (r: QtiRule) => {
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
  };

/**
 * The metadata value the key's latest change names, as its JCS text: one row, or none where it
 * holds none.
 */
export const metadataOf = (at: MetadataTerms) => (r: QtiRule) => {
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
};

/**
 * A test's `toolsEnabled` the key's latest change names: a row a tool, read only where the change
 * holds tools, so the parent's `hasTools` tells an empty `toolsEnabled` (true, no row) from none at
 * all (false).
 */
export const toolsOf =
  (at: Pick<KeyTerms, "hasTools" | "identifier" | "kind" | "toolsSeq">) => (r: QtiRule) => {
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
  };

/**
 * A version's key as parent terms.
 */
interface VersionTerms {
  readonly identifier: TermOf<typeof DocumentIdentifier>;
  readonly kind: KindTerm;
  readonly number: TermOf<typeof g.natural>;
}

/**
 * An item version's interaction type: one row, read only where the version is an item's.
 */
export const interactionOf = (at: VersionTerms) => (r: QtiRule) => {
  const { i } = r.vars({ i: VersionInteraction });
  return r
    .atom(VersionInteraction, {
      identifier: at.identifier,
      kind: "item",
      number: at.number,
      type: i.type,
    })
    .select(g.eq(at.kind, DocumentRoot.value.item))
    .project({ type: i.type });
};

/**
 * A version's served texts, as parent terms of their slot reads: its source and its count of slots,
 * its content JSON's count of slots, and its body's digest and count of slots.
 */
interface ReplyTerms {
  readonly bodyDigest: TermOf<typeof g.sha256>;
  readonly bodySlotCount: TermOf<typeof g.natural>;
  readonly contentDigest: TermOf<typeof g.sha256>;
  readonly jsonSlotCount: TermOf<typeof g.natural>;
  readonly source: TermOf<typeof g.sha256>;
  readonly sourceSlotCount: TermOf<typeof g.natural>;
  readonly xmlSlots: TermOf<typeof g.natural>;
}

/**
 * The slots of a version's source: one range of `SourceSlot`, each media address's octet range and
 * the digest a reply writes a fresh address of there; read only where the source holds any.
 */
export const sourceSlotsOf =
  (at: Pick<ReplyTerms, "source" | "sourceSlotCount">) => (r: QtiRule) => {
    const { s } = r.vars({ s: SourceSlot });
    return r
      .atom(SourceSlot, {
        encoding: s.encoding,
        from: s.from,
        mediaDigest: s.mediaDigest,
        place: s.place,
        source: at.source,
        to: s.to,
      })
      .select(g.gt(at.sourceSlotCount, 0n))
      .project({
        encoding: s.encoding,
        from: s.from,
        mediaDigest: s.mediaDigest,
        place: s.place,
        to: s.to,
      });
  };

/**
 * The slots of a version's content JSON: one range of `JsonSlot`, its `rawXml` slot and each media
 * slot.
 */
export const jsonSlotsOf =
  (at: Pick<ReplyTerms, "contentDigest" | "jsonSlotCount">) => (r: QtiRule) => {
    const { s } = r.vars({ s: JsonSlot });
    return r
      .atom(JsonSlot, {
        contentDigest: at.contentDigest,
        encoding: s.encoding,
        fill: s.fill,
        from: s.from,
        place: s.place,
        to: s.to,
      })
      .select(g.gt(at.jsonSlotCount, 0n))
      .project({ encoding: s.encoding, fill: s.fill, from: s.from, place: s.place, to: s.to });
  };

/**
 * The media fills of a version's content JSON: one range of `JsonSlotMedia`, read only where the
 * JSON holds a slot beside its `rawXml`.
 */
export const jsonMediaOf =
  (at: Pick<ReplyTerms, "contentDigest" | "jsonSlotCount" | "xmlSlots">) => (r: QtiRule) => {
    const { m } = r.vars({ m: JsonSlotMedia });
    return r
      .atom(JsonSlotMedia, {
        contentDigest: at.contentDigest,
        mediaDigest: m.mediaDigest,
        place: m.place,
      })
      .select(g.gt(at.jsonSlotCount, at.xmlSlots))
      .project({ mediaDigest: m.mediaDigest, place: m.place });
  };

/**
 * The slots of a version's body: one range of `BodySlot`, read only where the body holds any.
 */
export const bodySlotsOf =
  (at: Pick<ReplyTerms, "bodyDigest" | "bodySlotCount">) => (r: QtiRule) => {
    const { s } = r.vars({ s: BodySlot });
    return r
      .atom(BodySlot, {
        bodyDigest: at.bodyDigest,
        encoding: s.encoding,
        from: s.from,
        mediaDigest: s.mediaDigest,
        place: s.place,
        to: s.to,
      })
      .select(g.gt(at.bodySlotCount, 0n))
      .project({
        encoding: s.encoding,
        from: s.from,
        mediaDigest: s.mediaDigest,
        place: s.place,
        to: s.to,
      });
  };

/**
 * A test version's package and path, as parent terms of its structure's reads: only a test's reply
 * reads them, so no read is gated by its kind.
 */
interface StructureTerms {
  readonly package: TermOf<typeof VersionDocument.heading.package>;
  readonly path: TermOf<typeof VersionDocument.heading.path>;
}

/**
 * A test version's parts, each by its ordinal (`TestStructure`'s family).
 */
export const structurePartsOf = (at: StructureTerms) => (r: QtiRule) => {
  const { s } = r.vars({ s: StructurePart });
  return r
    .atom(StructurePart, { package: at.package, part: s.part, path: at.path, start: s.start })
    .project({ part: s.part, start: s.start });
};

/**
 * A test version's direct sections, each by its part and ordinal.
 */
export const structureSectionsOf = (at: StructureTerms) => (r: QtiRule) => {
  const { s } = r.vars({ s: StructureSection });
  return r
    .atom(StructureSection, {
      fixed: s.fixed,
      ordinal: s.ordinal,
      package: at.package,
      part: s.part,
      path: at.path,
      required: s.required,
      start: s.start,
      visible: s.visible,
    })
    .project({
      fixed: s.fixed,
      ordinal: s.ordinal,
      part: s.part,
      required: s.required,
      start: s.start,
      visible: s.visible,
    });
};

/**
 * The attributes a test version's parts, direct sections and item refs carry, each by its element's
 * position and its name (a part's identifier and modes, a section's identifier and title, an item
 * ref's href): one range, a row only for an attribute the source wrote, so an absent row is an
 * attribute left out and a row of no bytes one written empty.
 */
export const structureAttributesOf = (at: StructureTerms) => (r: QtiRule) => {
  const { a } = r.vars({ a: StructureAttribute });
  return r
    .atom(StructureAttribute, {
      name: a.name,
      package: at.package,
      path: at.path,
      start: a.start,
      value: a.value,
    })
    .project({ name: a.name, start: a.start, value: a.value });
};

/**
 * A test version's item refs, each by its position, with the item key it names and where it stands;
 * the href each serves is its `href` attribute at its position.
 */
export const structureRefsOf = (at: StructureTerms) => (r: QtiRule) => {
  const { s } = r.vars({ s: StructureItemRef });
  return r
    .atom(StructureItemRef, {
      identifier: s.identifier,
      package: at.package,
      part: s.part,
      path: at.path,
      place: s.place,
      section: s.section,
      start: s.start,
    })
    .project({
      identifier: s.identifier,
      part: s.part,
      place: s.place,
      section: s.section,
      start: s.start,
    });
};

/**
 * A test version's refs of nested sections, each by its position, with its innermost section's
 * identifier; a ref with none is its part-direct section's own.
 */
export const structureNestedRefsOf = (at: StructureTerms) => (r: QtiRule) => {
  const { s } = r.vars({ s: StructureNestedRef });
  return r
    .atom(StructureNestedRef, {
      package: at.package,
      path: at.path,
      section: s.section,
      start: s.start,
    })
    .project({ section: s.section, start: s.start });
};

/**
 * A test version's rules, each by its holder's position, its kind and its place, its content value
 * as JSON text.
 */
export const structureRulesOf = (at: StructureTerms) => (r: QtiRule) => {
  const { s } = r.vars({ s: StructureRule });
  return r
    .atom(StructureRule, {
      json: s.json,
      owner: s.owner,
      ownerKind: s.ownerKind,
      package: at.package,
      path: at.path,
      place: s.place,
      rule: s.rule,
    })
    .project({
      json: s.json,
      owner: s.owner,
      ownerKind: s.ownerKind,
      place: s.place,
      rule: s.rule,
    });
};

/**
 * A test version's outcome declarations, each by its place, as JSON text.
 */
export const structureOutcomesOf = (at: StructureTerms) => (r: QtiRule) => {
  const { s } = r.vars({ s: StructureOutcome });
  return r
    .atom(StructureOutcome, { json: s.json, package: at.package, path: at.path, place: s.place })
    .project({ json: s.json, place: s.place });
};

/**
 * The kinds whose reply is their texts and metadata alone: an item's and a stimulus's.
 */
type TextKind = "item" | "stimulus";

/**
 * A GET of an item's or a stimulus's current document, one statement: exactly what its reply
 * serves: the key, its latest change's revision and times, its current version's number and sent
 * digest (`sent`, which an unchanged PUT compares with its own in this one call), and that
 * version's served texts: its source (`rawXml`), the source's content JSON and the version's body,
 * each stored whole as bytes, with each text's slots, every one a range of its relation at its key,
 * joined by the host, which fills each slot with a fresh address of its digest; and the metadata
 * the change names. The kind is fixed, so the plan holds no branch of another kind's: no owner,
 * tools, interaction type, column title or test structure, which no reply of these kinds serves. No
 * row: no such key, or the key withdrawn, 404.
 *
 * Bound, first principles: one probe of each of `CurrentChange`, `VersionDocument`, `VersionJson`,
 * `VersionSent`, `SourceBytes`, `ContentJson` and `BodyContent` by its key, one of
 * `DocumentMetadata` where the change holds metadata, and one range of each slot relation where its
 * text holds slots: at most twelve index descents and, for a media-free item, seven rows (eight
 * with metadata).
 */
export const textReplyOfKey =
  (kind: TextKind, identifier: TermOf<typeof DocumentIdentifier>) => (r: QtiRule) => {
    const { c, v, j, s, b, x, t } = r.vars({
      c: CurrentChange,
      v: VersionDocument,
      j: VersionJson,
      s: VersionSent,
      b: SourceBytes,
      x: ContentJson,
      t: BodyContent,
    });
    return r
      .atom(CurrentChange, {
        createdAt: c.createdAt,
        hasMetadata: c.hasMetadata,
        identifier,
        kind: DocumentRoot.value[kind],
        metadataSeq: c.metadataSeq,
        revision: c.revision,
        standing: c.standing,
        updatedAt: c.updatedAt,
        version: c.version,
      })
      .select(g.eq(c.standing, Standing.value.live))
      .atom(VersionDocument, { identifier, kind, number: c.version, source: v.source })
      .atom(VersionJson, {
        bodyDigest: j.bodyDigest,
        contentDigest: j.contentDigest,
        identifier,
        kind,
        number: c.version,
      })
      .atom(VersionSent, { identifier, kind, number: c.version, sent: s.sent })
      .atom(SourceBytes, { bytes: b.bytes, slots: b.slots, source: v.source })
      .atom(ContentJson, {
        contentDigest: j.contentDigest,
        slots: x.slots,
        text: x.text,
        xmlSlots: x.xmlSlots,
      })
      .atom(BodyContent, { body: t.body, bodyDigest: j.bodyDigest, slots: t.slots })
      .project({
        body: t.body,
        bodyDigest: j.bodyDigest,
        bodySlotCount: t.slots,
        content: x.text,
        contentDigest: j.contentDigest,
        createdAt: c.createdAt,
        hasMetadata: c.hasMetadata,
        identifier,
        jsonSlotCount: x.slots,
        kind: DocumentRoot.value[kind],
        metadataSeq: c.metadataSeq,
        number: c.version,
        rawXml: b.bytes,
        revision: c.revision,
        sent: s.sent,
        source: v.source,
        sourceSlotCount: b.slots,
        updatedAt: c.updatedAt,
        xmlSlots: x.xmlSlots,
      });
  };

/**
 * A GET of a test's current document, one statement: exactly what its reply and its `/questions`
 * read of it serve: what an item's reply reads of an item, the change's `toolsEnabled` where it
 * holds tools, and the version's structure as its stored rows: its parts, their direct sections,
 * the attributes of each part, section and item ref, every item ref in document order with its
 * innermost nested section where it has one, every rule, and its outcome declarations; and its
 * change's seq and owner pointer, columns of the change row it reads, which {@link testEditOf}
 * decides by. No owner row: no reply serves it. No row: no such key, or the key withdrawn, 404.
 *
 * Bound, first principles: one probe of each of `CurrentChange`, `VersionDocument`, `VersionJson`,
 * `VersionSent`, `SourceBytes`, `ContentJson` and `BodyContent`; one of `DocumentMetadata` and one
 * range of `TestTool` where the change holds them; one range of each slot relation where its text
 * holds slots; and one range of each of the seven structure relations at the version's `(package,
 * path)`: at most twenty-one index descents, its rows the test's refs, sections, parts, rules,
 * attributes and outcomes, each read once.
 */
export const testReplyOfKey = (identifier: TermOf<typeof DocumentIdentifier>) => (r: QtiRule) => {
  const { c, v, j, s, b, x, t } = r.vars({
    c: CurrentChange,
    v: VersionDocument,
    j: VersionJson,
    s: VersionSent,
    b: SourceBytes,
    x: ContentJson,
    t: BodyContent,
  });
  return r
    .atom(CurrentChange, {
      createdAt: c.createdAt,
      hasMetadata: c.hasMetadata,
      hasOwner: c.hasOwner,
      hasTools: c.hasTools,
      identifier,
      kind: DocumentRoot.value.test,
      metadataSeq: c.metadataSeq,
      ownerSeq: c.ownerSeq,
      revision: c.revision,
      seq: c.seq,
      standing: c.standing,
      toolsSeq: c.toolsSeq,
      updatedAt: c.updatedAt,
      version: c.version,
    })
    .select(g.eq(c.standing, Standing.value.live))
    .atom(VersionDocument, {
      identifier,
      kind: "test",
      number: c.version,
      package: v.package,
      path: v.path,
      source: v.source,
    })
    .atom(VersionJson, {
      bodyDigest: j.bodyDigest,
      contentDigest: j.contentDigest,
      identifier,
      kind: "test",
      number: c.version,
    })
    .atom(VersionSent, { identifier, kind: "test", number: c.version, sent: s.sent })
    .atom(SourceBytes, { bytes: b.bytes, slots: b.slots, source: v.source })
    .atom(ContentJson, {
      contentDigest: j.contentDigest,
      slots: x.slots,
      text: x.text,
      xmlSlots: x.xmlSlots,
    })
    .atom(BodyContent, { body: t.body, bodyDigest: j.bodyDigest, slots: t.slots })
    .project({
      body: t.body,
      bodyDigest: j.bodyDigest,
      bodySlotCount: t.slots,
      content: x.text,
      contentDigest: j.contentDigest,
      createdAt: c.createdAt,
      hasMetadata: c.hasMetadata,
      hasOwner: c.hasOwner,
      hasTools: c.hasTools,
      identifier,
      jsonSlotCount: x.slots,
      kind: DocumentRoot.value.test,
      metadataSeq: c.metadataSeq,
      number: c.version,
      ownerSeq: c.ownerSeq,
      package: v.package,
      path: v.path,
      rawXml: b.bytes,
      revision: c.revision,
      sent: s.sent,
      seq: c.seq,
      source: v.source,
      sourceSlotCount: b.slots,
      toolsSeq: c.toolsSeq,
      updatedAt: c.updatedAt,
      xmlSlots: x.xmlSlots,
    });
};

/**
 * A key's identifier, every keyed GET's parameter.
 */
const identifierParam = { identifier: DocumentIdentifier } as const;

/**
 * `GET /api/assessment-items/{identifier}`: an item's reply ({@link textReplyOfKey}).
 */
export const itemReplyOf = g
  .query("itemReplyOf", qti)
  .params(identifierParam)
  .rule((r, p) => textReplyOfKey("item", p.identifier)(r))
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
 * `GET /api/stimuli/{identifier}`: a stimulus's reply ({@link textReplyOfKey}).
 */
export const stimulusReplyOf = g
  .query("stimulusReplyOf", qti)
  .params(identifierParam)
  .rule((r, p) => textReplyOfKey("stimulus", p.identifier)(r))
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
 * A test's reply ({@link testReplyOfKey}) named `name`, with its nested reads.
 */
const testReplyNamed = (name: string) =>
  g
    .query(name, qti)
    .params(identifierParam)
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
 * `GET /api/assessment-tests/{identifier}` and the test `/questions` reads: a test's reply ({@link
 * testReplyOfKey}).
 */
export const testReplyOf = testReplyNamed("testReplyOf");

/**
 * A test's section edit's read, one statement: the test's reply, the reply its edit starts from,
 * with the key's row the write decides by: the change's seq (the `read` its write names), standing,
 * revision, version, and the owner, metadata and tools in force with their presence. Both are read
 * at one snapshot, so the key row and the reply hold one revision by construction, and no write
 * landing between two reads can make the edit answer 404 where 409 is right. A write after this
 * read is refused by the change it names ("Changes gapless", "Change step"). Live only, as the
 * reply: no row is 404. Bound: {@link testReplyOf}'s, and one probe of `DocumentOwner` where the
 * change names an owner.
 */
export const testEditOf = testReplyNamed("testEditOf").nest(
  { owner: (child, row) => child.rule(ownerOf(row)) },
  g.many,
);

/**
 * `?version=N`, one statement: a GET's row with version `N`'s source in place of the current one's,
 * and the title its source's root names (`rootTitle`), which the old service served for
 * `?version=N`. No content JSON and no body: upstream served neither for `?version=N`, and a
 * version TimeBack kept only in its history has neither (`VersionJson`). Tagged with the key's
 * current revision, as upstream tagged a version read. No row: no such key, or a version lost or
 * never held, 404.
 */
export const replyAt = g
  .query("replyAt", qti)
  .params({ kind: DocumentRoot.one, identifier: DocumentIdentifier, number: g.natural })
  .rule((r, p) => {
    const { c, v, title, rootTitle, b } = r.vars({
      c: CurrentChange,
      v: VersionDocument,
      title: TitleBytes,
      rootTitle: TitleBytes,
      b: SourceBytes,
    });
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
        standing: c.standing,
        toolsSeq: c.toolsSeq,
        updatedAt: c.updatedAt,
      })
      .atom(VersionDocument, {
        identifier: p.identifier,
        kind: p.kind,
        name: v.name,
        number: p.number,
        package: v.package,
        path: v.path,
        rootTitleDigest: v.rootTitleDigest,
        source: v.source,
        titleDigest: v.titleDigest,
      })
      .atom(TitleBytes, { bytes: title.bytes, titleDigest: v.titleDigest })
      .atom(TitleBytes, { bytes: rootTitle.bytes, titleDigest: v.rootTitleDigest })
      .atom(SourceBytes, { bytes: b.bytes, slots: b.slots, source: v.source })
      .project({
        createdAt: c.createdAt,
        hasMetadata: c.hasMetadata,
        hasOwner: c.hasOwner,
        hasTools: c.hasTools,
        identifier: p.identifier,
        kind: p.kind,
        metadataSeq: c.metadataSeq,
        name: v.name,
        number: p.number,
        ownerSeq: c.ownerSeq,
        package: v.package,
        path: v.path,
        rawXml: b.bytes,
        revision: c.revision,
        rootTitle: rootTitle.bytes,
        seq: c.seq,
        source: v.source,
        sourceSlotCount: b.slots,
        standing: c.standing,
        title: title.bytes,
        toolsSeq: c.toolsSeq,
        updatedAt: c.updatedAt,
      });
  })
  .nest(
    {
      sourceSlots: (child, row) => child.rule(sourceSlotsOf(row)),
      interaction: (child, row) => child.rule(interactionOf(row)),
      owner: (child, row) => child.rule(ownerOf(row)),
      metadata: (child, row) => child.rule(metadataOf(row)),
      tools: (child, row) => child.rule(toolsOf(row)),
    },
    g.many,
  );

/**
 * A version's source, its bytes and its slots: what an outside grader's handoff sends as `rawXml`,
 * its slots filled with fresh addresses, as TimeBack sent the stored source. One probe of the
 * version's key, one of `SourceBytes`'s, one range of its slots. No row: no such version.
 */
export const sourceOf = g
  .query("sourceOf", qti)
  .params({ identifier: DocumentIdentifier, kind: DocumentRoot.one, number: g.natural })
  .rule((r, p) => {
    const { v, b } = r.vars({ v: VersionDocument, b: SourceBytes });
    return r
      .atom(VersionDocument, {
        identifier: p.identifier,
        kind: p.kind,
        number: p.number,
        source: v.source,
      })
      .atom(SourceBytes, { bytes: b.bytes, slots: b.slots, source: v.source })
      .project({ bytes: b.bytes, source: v.source, sourceSlotCount: b.slots });
  })
  .nest({ sourceSlots: (child, row) => child.rule(sourceSlotsOf(row)) }, g.many);

/**
 * The parts of a re-derivation's read both arms read: the key's current change, live, and its
 * version's converted identity, every column of `VersionDocument` a converter's output decides.
 */
const rederivationHeadOf =
  (identifier: TermOf<typeof DocumentIdentifier>, kind: TermOf<typeof DocumentRoot.one>) =>
  (r: QtiRule) => {
    const { c, v } = r.vars({ c: CurrentChange, v: VersionDocument });
    const head = r
      .atom(CurrentChange, {
        identifier,
        kind,
        revision: c.revision,
        seq: c.seq,
        standing: c.standing,
        version: c.version,
      })
      .select(g.eq(c.standing, Standing.value.live))
      .atom(VersionDocument, {
        digest: v.digest,
        extractor: v.extractor,
        identifier,
        kind,
        number: c.version,
        renamedResponses: v.renamedResponses,
        renames: v.renames,
        repairs: v.repairs,
        rootTitleDigest: v.rootTitleDigest,
        source: v.source,
        sourceIdentifier: v.sourceIdentifier,
        titleDigest: v.titleDigest,
      });
    const row = {
      digest: v.digest,
      extractor: v.extractor,
      renamedResponses: v.renamedResponses,
      renames: v.renames,
      repairs: v.repairs,
      revision: c.revision,
      rootTitleDigest: v.rootTitleDigest,
      seq: c.seq,
      source: v.source,
      sourceIdentifier: v.sourceIdentifier,
      titleDigest: v.titleDigest,
      version: c.version,
    };
    return { c, head, row };
  };

/**
 * What a re-derivation of a key reads and decides by (QTI-service's corrected reading of a key's
 * current version), one statement at one snapshot: the key's current change, live (`seq`, the
 * change the write follows, and `version`, its origin); the origin's converted identity, every
 * column of `VersionDocument` a converter decides, which the host compares with its new reading's,
 * writing nothing where all are equal; the origin's input, the bytes it was derived from, by the
 * origin's own rows ("Re-derivation"'s `VersionInput`): `RawXmlBytes` at its `VersionRawXml` where
 * its source has a media slot, its `SourceBytes` where it has none (`slots` 0), two disjoint arms,
 * so one byte table is read; and, nested, the key's greatest version number, one above which the
 * write numbers the new version, since a lost version may follow the current one. No row: no such
 * key, or the key withdrawn.
 *
 * Bound, first principles: one descent of `CurrentChange`'s key and one of `VersionDocument`'s,
 * then one arm's one or two (`VersionRawXml` and `RawXmlBytes`, or `SourceBytes`), and one descent
 * of `DocumentVersion`'s key from its greatest end: at most six descents of B-trees three or four
 * levels deep, each level a cached page, so well under 1 ms; then one row, its input at most the
 * 10 MiB a sent document holds, read from TOAST as one range of at most ⌈10,485,760 / 1,996⌉ =
 * 5,254 chunks, about 1 µs a chunk and 10 MiB copied, single-digit milliseconds, and written out:
 * as binary, one more copy; as text, node-postgres's form, 20 MiB of hex, about 10 to 20 ms more.
 * The bound is about 7 ms of server time for a 10 MiB input in binary and 30 ms in text. Measured
 * on a private PostgreSQL 19 cluster (3,000,000 keys, the same keys and two disjoint arms, 10 MiB
 * inputs stored raw and LZ4-compressed, lane RD, 2026-12-15): a key of a small input 0.07 to
 * 0.17 ms execution; a 10 MiB input warm 5.3 to 8.7 ms in binary and 16 to 30 ms in text, at the
 * bound.
 */
export const rederivationOf = g
  .query("rederivationOf", qti)
  .params({ identifier: DocumentIdentifier, kind: DocumentRoot.one })
  .rule((r, p) => {
    const { x, b } = r.vars({ x: VersionRawXml, b: RawXmlBytes });
    const { c, head, row } = rederivationHeadOf(p.identifier, p.kind)(r);
    return head
      .atom(VersionRawXml, {
        identifier: p.identifier,
        kind: p.kind,
        number: c.version,
        rawXmlDigest: x.rawXmlDigest,
      })
      .atom(RawXmlBytes, { bytes: b.bytes, rawXmlDigest: x.rawXmlDigest })
      .project({ ...row, input: g.cast(g.bytea.any, b.bytes) });
  })
  .rule((r, p) => {
    const { b } = r.vars({ b: SourceBytes });
    const { head, row } = rederivationHeadOf(p.identifier, p.kind)(r);
    return head
      .atom(SourceBytes, { bytes: b.bytes, slots: b.slots, source: row.source })
      .select(g.eq(b.slots, 0n))
      .project({ ...row, input: g.cast(g.bytea.any, b.bytes) });
  })
  .nest(
    {
      greatest: (child) =>
        child
          .rule((r, p) => {
            const { v } = r.vars({ v: DocumentVersion });
            return r
              .atom(DocumentVersion, { identifier: p.identifier, kind: p.kind, number: v.number })
              .project({ number: v.number });
          })
          .orderBy((h) => [g.desc(h.number)])
          .take(1),
    },
    g.one,
  );

/**
 * Each address a live write's source names whose verdict is a file, by the SHA-256 of the address's
 * bytes (`urls`): its file's digest and extension, so the writer slots it and names its package
 * entry as the loader's munge did, and fetches no address it answers ("Media address"). One probe
 * of `MediaUrl`'s key an address.
 */
export const mediaUrlsOf = g
  .query("mediaUrlsOf", qti)
  .params({ urls: g.relationParam({ urlDigest: g.sha256 }) })
  .rule((r, p) => {
    const { u, m } = r.vars({ u: p.urls, m: MediaUrl });
    return r
      .atom(p.urls, { urlDigest: u.urlDigest })
      .atom(MediaUrl, {
        extension: m.extension,
        mediaDigest: m.mediaDigest,
        urlDigest: u.urlDigest,
      })
      .project({ extension: m.extension, mediaDigest: m.mediaDigest, urlDigest: u.urlDigest });
  });

/**
 * Each address a live write's source names whose verdict is an absence, by the SHA-256 of the
 * address's bytes (`urls`), and why: munge admits the document as the load does (`absentAt` of the
 * live `Publish`), and the writer fetches no address it answers ("Media absent"). With
 * {@link mediaUrlsOf}, every address the store holds a verdict on; the writer states a verdict for
 * no other. One probe of `MediaAbsent`'s key an address.
 */
export const mediaAbsentOf = g
  .query("mediaAbsentOf", qti)
  .params({ urls: g.relationParam({ urlDigest: g.sha256 }) })
  .rule((r, p) => {
    const { u, a } = r.vars({ u: p.urls, a: MediaAbsent });
    return r
      .atom(p.urls, { urlDigest: u.urlDigest })
      .atom(MediaAbsent, { status: a.status, urlDigest: u.urlDigest })
      .project({ status: a.status, urlDigest: u.urlDigest });
  });

/**
 * The extension of each media file the store holds of the given digests (`digests`): a live write's
 * munge names a file our own media origin serves, which a TimeBack write-back carries, by it, as it
 * was named when first stored. One probe of `MediaFile`'s key a digest; a digest the store holds no
 * file of has no row.
 */
export const mediaExtensionsOf = g
  .query("mediaExtensionsOf", qti)
  .params({ digests: g.relationParam({ mediaDigest: g.sha256 }) })
  .rule((r, p) => {
    const { d, f } = r.vars({ d: p.digests, f: MediaFile });
    return r
      .atom(p.digests, { mediaDigest: d.mediaDigest })
      .atom(MediaFile, { extension: f.extension, mediaDigest: d.mediaDigest })
      .project({ extension: f.extension, mediaDigest: d.mediaDigest });
  });

/**
 * Every stored copy of the given content names (`names`): each address whose verdict is a file and
 * whose `MediaContentName` is one of them, its bytes (`url`) and its file's digest, read over the
 * name each writer stated, never a stored key ("Media content name"). The host folds them into the
 * one address each name is held under, as munge's `indexMedia` does: grizzle reads no `min` of an
 * address's bytes or a digest, so the fold is a pure function. One range of `MediaContentName`'s
 * (`contentName`, `urlDigest`) key a name and two key probes a copy.
 */
export const contentNameKeysOf = g
  .query("contentNameKeysOf", qti)
  .params({ names: g.relationParam({ contentName: MediaContentNameText }) })
  .rule((r, p) => {
    const { n, c, u, a } = r.vars({
      n: p.names,
      c: MediaContentName,
      u: MediaUrl,
      a: MediaAddress,
    });
    return r
      .atom(p.names, { contentName: n.contentName })
      .atom(MediaContentName, { contentName: n.contentName, urlDigest: c.urlDigest })
      .atom(MediaUrl, { mediaDigest: u.mediaDigest, urlDigest: c.urlDigest })
      .atom(MediaAddress, { url: a.url, urlDigest: c.urlDigest })
      .project({
        contentName: n.contentName,
        mediaDigest: u.mediaDigest,
        url: a.url,
        urlDigest: c.urlDigest,
      });
  });

/**
 * Each stored PCI module resolution file of the given digests (`digests`), its module paths: each
 * module id its `paths` names with a string and the path it names, as munge's
 * `configurationPathsOf` read it ("Module path"). A digest the store holds no configuration of has
 * no row. One range of `ModulePath`'s key a digest.
 */
export const modulePathsOf = g
  .query("modulePathsOf", qti)
  .params({ digests: g.relationParam({ configDigest: g.sha256 }) })
  .rule((r, p) => {
    const { d, m } = r.vars({ d: p.digests, m: ModulePath });
    return r
      .atom(p.digests, { configDigest: d.configDigest })
      .atom(ModulePath, { configDigest: d.configDigest, module: m.module, path: m.path })
      .project({ configDigest: d.configDigest, module: m.module, path: m.path });
  });

/**
 * Every stored key of a kind, live, withdrawn or held only in history alike, with its latest
 * change's seq and version (the change no change follows), in identifier order, paged by key
 * (`after` the last key read): the pairing a load's production gate makes both ways, that no stored
 * key lies outside the export. Its order is `DocumentKey`'s own, unfiltered but by kind, so a page
 * is one descent of the key's index and a row a key, then one probe of the key's changes; no key's
 * revision is read, so a key whose current row holds none is listed too.
 */
export const keysOfKind = g
  .query("keysOfKind", qti)
  .params({ kind: DocumentRoot.one })
  .rule((r, p) => {
    const { k } = r.vars({ k: DocumentKey });
    return r.atom(DocumentKey, { identifier: k.identifier, kind: p.kind }).project({
      identifier: k.identifier,
      kind: p.kind,
    });
  })
  .nest(
    {
      latest: (child, key) =>
        child.rule((r) => {
          const { c } = r.vars({ c: DocumentChange });
          return r
            .atom(DocumentChange, {
              identifier: key.identifier,
              kind: key.kind,
              seq: c.seq,
              version: c.version,
            })
            .select(
              r.antijoin(DocumentChange, {
                identifier: key.identifier,
                kind: key.kind,
                prior: g.cast(g.int8, c.seq),
              }),
            )
            .project({ seq: c.seq, version: c.version });
        }),
    },
    g.many,
  )
  .page((h) => [g.asc(h.identifier)], g.keyset);

/**
 * A key's version history, `(number, content)` for each number it holds: one range of the key's
 * versions.
 */
export const versionsOf = g
  .query("versionsOf", qti)
  .params({ kind: DocumentRoot.one, identifier: DocumentIdentifier })
  .rule((r, p) => {
    const { v } = r.vars({ v: DocumentVersion });
    return r
      .atom(DocumentVersion, {
        content: v.content,
        identifier: p.identifier,
        kind: p.kind,
        number: v.number,
      })
      .project({ content: v.content, number: v.number });
  });

/**
 * A grading version's terms, as parent terms of its renames.
 */
interface GradingTerms extends VersionTerms {
  readonly renamedResponses: TermOf<typeof g.natural>;
  readonly renames: TermOf<typeof g.natural>;
  readonly repairs: TermOf<typeof g.natural>;
}

/**
 * A version's choice renames with how a stored answer names each choice, read only where the
 * version holds any.
 */
const gradingRenamesOf = (at: GradingTerms) => (r: QtiRule) => {
  const { c } = r.vars({ c: ChoiceRename });
  return r
    .atom(ChoiceRename, {
      forward: c.forward,
      fresh: c.fresh,
      identifier: at.identifier,
      kind: at.kind,
      number: at.number,
      old: c.old,
      response: c.response,
      set: c.set,
      shape: c.shape,
    })
    .select(g.gt(at.renames, 0n))
    .project({
      forward: c.forward,
      fresh: c.fresh,
      old: c.old,
      response: c.response,
      set: c.set,
      shape: c.shape,
    });
};

/**
 * A version's response renames, read only where the version holds any.
 */
const gradingResponseRenamesOf = (at: GradingTerms) => (r: QtiRule) => {
  const { c } = r.vars({ c: ResponseRename });
  return r
    .atom(ResponseRename, {
      copy: c.copy,
      fresh: c.fresh,
      identifier: at.identifier,
      kind: at.kind,
      number: at.number,
      old: c.old,
      renameKind: c.renameKind,
    })
    .select(g.gt(at.renamedResponses, 0n))
    .project({ copy: c.copy, fresh: c.fresh, old: c.old, renameKind: c.renameKind });
};

/**
 * A version's repairs, each by the converter's rule id, read only where the version holds any: what
 * a grading checks a key graded under a repair by.
 */
const gradingRepairsOf = (at: GradingTerms) => (r: QtiRule) => {
  const { c } = r.vars({ c: VersionRepair });
  return r
    .atom(VersionRepair, {
      identifier: at.identifier,
      kind: at.kind,
      number: at.number,
      repair: c.repair,
    })
    .select(g.gt(at.repairs, 0n))
    .project({ repair: c.repair });
};

/**
 * A version's gap renames, each repeated gap's gaps by place: one range.
 */
const gradingGapsOf = (at: GradingTerms) => (r: QtiRule) => {
  const { c } = r.vars({ c: GapRename });
  return r
    .atom(GapRename, {
      copy: c.copy,
      gap: c.gap,
      identifier: at.identifier,
      kind: at.kind,
      number: at.number,
      place: c.place,
      response: c.response,
    })
    .project({ copy: c.copy, gap: c.gap, place: c.place, response: c.response });
};

/**
 * A version's response shifts: one range, a row only for a shifted response.
 */
const gradingShiftsOf = (at: GradingTerms) => (r: QtiRule) => {
  const { c } = r.vars({ c: ResponseValueShift });
  return r
    .atom(ResponseValueShift, {
      identifier: at.identifier,
      kind: at.kind,
      number: at.number,
      offset: c.offset,
      response: c.response,
    })
    .project({ offset: c.offset, response: c.response });
};

/**
 * A rubric version's row, as parent terms of its parts.
 */
interface RubricTerms {
  readonly family: TermOf<typeof RubricVersion.heading.family>;
  readonly version: TermOf<typeof RubricVersion.heading.version>;
}

/**
 * A rubric version's criteria.
 */
const rubricCriteriaOf = (at: RubricTerms) => (r: QtiRule) => {
  const { c } = r.vars({ c: RubricCriterion });
  return r
    .atom(RubricCriterion, {
      criterion: c.criterion,
      family: at.family,
      rank: c.rank,
      top: c.top,
      version: at.version,
    })
    .project({ criterion: c.criterion, rank: c.rank, top: c.top });
};

/**
 * A rubric version's weights.
 */
const rubricWeightsOf = (at: RubricTerms) => (r: QtiRule) => {
  const { w } = r.vars({ w: RubricWeight });
  return r
    .atom(RubricWeight, {
      criterion: w.criterion,
      family: at.family,
      version: at.version,
      weight: w.weight,
    })
    .project({ criterion: w.criterion, weight: w.weight });
};

/**
 * A rubric version's roles.
 */
const rubricRolesOf = (at: RubricTerms) => (r: QtiRule) => {
  const { o } = r.vars({ o: RubricRole });
  return r
    .atom(RubricRole, {
      criterion: o.criterion,
      family: at.family,
      role: o.role,
      version: at.version,
    })
    .project({ criterion: o.criterion, role: o.role });
};

/**
 * A rubric version's all-of-any-of points.
 */
const rubricAllAnyOf = (at: RubricTerms) => (r: QtiRule) => {
  const { a } = r.vars({ a: RubricAllAny });
  return r
    .atom(RubricAllAny, { family: at.family, points: a.points, version: at.version })
    .project({ points: a.points });
};

/**
 * A rubric version's k of n.
 */
const rubricKOfNOf = (at: RubricTerms) => (r: QtiRule) => {
  const { k } = r.vars({ k: RubricKOfN });
  return r.atom(RubricKOfN, { family: at.family, k: k.k, version: at.version }).project({ k: k.k });
};

/**
 * A rubric version's caps.
 */
const rubricCapsOf = (at: RubricTerms) => (r: QtiRule) => {
  const { c } = r.vars({ c: RubricCap });
  return r
    .atom(RubricCap, {
      atMost: c.atMost,
      by: c.by,
      capped: c.capped,
      family: at.family,
      version: at.version,
      whenByAtMost: c.whenByAtMost,
    })
    .project({ atMost: c.atMost, by: c.by, capped: c.capped, whenByAtMost: c.whenByAtMost });
};

/**
 * A document's key, as parent terms of its rubric rows.
 */
interface DocumentTerms {
  readonly package: TermOf<typeof RubricApplied.heading.package>;
  readonly path: TermOf<typeof RubricApplied.heading.path>;
}

/**
 * The rubric versions a document applies, each whole (v1 ledger `rubricRowsOf`): one probe of
 * `RubricApplied` by the document's key, then each version's parts by its key, which a grading
 * compiles the item against.
 */
const rubricRowsOf = (document: DocumentTerms) => (r: QtiRule) => {
  const { a, v } = r.vars({ a: RubricApplied, v: RubricVersion });
  return r
    .atom(RubricApplied, {
      family: a.family,
      package: document.package,
      path: document.path,
      version: a.version,
    })
    .atom(RubricVersion, {
      body: v.body,
      combine: v.combine,
      family: a.family,
      form: v.form,
      model: v.model,
      version: a.version,
    })
    .project({
      body: v.body,
      combine: v.combine,
      family: a.family,
      form: v.form,
      model: v.model,
      version: a.version,
    });
};

/**
 * What a grading reads of a key's current version, one statement: its number, its text's digest and
 * the stored XML, the identifier its source's root carried, which the old service seeded grading
 * and posted `itemIdentifier` from, its response renames (a stored answer's key to the converted
 * response) and its choice renames, each with how a stored answer names it, each nested where the
 * version holds any, and the rubric versions its document applies, each whole (one probe of
 * `RubricApplied` by the document's key, then each version's parts by its key), which a grading
 * compiles the item against. No content JSON and no body: a grading reads neither. No row: no such
 * key, or the key withdrawn, which the old service answered 404 for a grading of its current
 * version. An outside grader's source is {@link sourceOf}'s.
 */
export const gradingReadOf = g
  .query("gradingReadOf", qti)
  .params({ kind: DocumentRoot.one, identifier: DocumentIdentifier })
  .rule((r, p) => {
    const { c, v, t } = r.vars({ c: CurrentChange, v: VersionDocument, t: Content });
    return r
      .atom(CurrentChange, {
        identifier: p.identifier,
        kind: p.kind,
        standing: Standing.value.live,
        version: c.version,
      })
      .atom(VersionDocument, {
        digest: v.digest,
        identifier: p.identifier,
        kind: p.kind,
        number: c.version,
        package: v.package,
        path: v.path,
        renamedResponses: v.renamedResponses,
        renames: v.renames,
        repairs: v.repairs,
        sourceIdentifier: v.sourceIdentifier,
      })
      .atom(Content, { digest: v.digest, text: t.text })
      .project({
        digest: v.digest,
        identifier: p.identifier,
        kind: p.kind,
        number: c.version,
        package: v.package,
        path: v.path,
        renamedResponses: v.renamedResponses,
        renames: v.renames,
        repairs: v.repairs,
        sourceIdentifier: v.sourceIdentifier,
        xml: t.text,
      });
  })
  .nest(
    {
      choiceRenames: (child, row) => child.rule(gradingRenamesOf(row)),
      responseRenames: (child, row) => child.rule(gradingResponseRenamesOf(row)),
      responseShifts: (child, row) => child.rule(gradingShiftsOf(row)),
      gapRenames: (child, row) =>
        child
          .rule(gradingGapsOf(row))
          .orderBy((h) => [g.asc(h.response), g.asc(h.gap), g.asc(h.place)]),
      versionRepairs: (child, row) => child.rule(gradingRepairsOf(row)),
      rubrics: (child, row) =>
        child.rule(rubricRowsOf(row)).nest(
          {
            criteria: (grand, found) => grand.rule(rubricCriteriaOf(found)),
            weights: (grand, found) => grand.rule(rubricWeightsOf(found)),
            roles: (grand, found) => grand.rule(rubricRolesOf(found)),
            allAny: (grand, found) => grand.rule(rubricAllAnyOf(found)),
            kOfN: (grand, found) => grand.rule(rubricKOfNOf(found)),
            caps: (grand, found) => grand.rule(rubricCapsOf(found)),
          },
          g.many,
        ),
    },
    g.many,
  );

/**
 * {@link gradingReadOf} of version `number`, any kept one: the old service graded `?version=N`
 * against version N, also one a later write replaced or of a deleted item, so no standing is read.
 * No row: no such key, or no version N kept (404).
 */
export const gradingReadAt = g
  .query("gradingReadAt", qti)
  .params({ kind: DocumentRoot.one, identifier: DocumentIdentifier, number: g.natural })
  .rule((r, p) => {
    const { v, t } = r.vars({ v: VersionDocument, t: Content });
    return r
      .atom(VersionDocument, {
        digest: v.digest,
        identifier: p.identifier,
        kind: p.kind,
        number: p.number,
        package: v.package,
        path: v.path,
        renamedResponses: v.renamedResponses,
        renames: v.renames,
        repairs: v.repairs,
        sourceIdentifier: v.sourceIdentifier,
      })
      .atom(Content, { digest: v.digest, text: t.text })
      .project({
        digest: v.digest,
        identifier: p.identifier,
        kind: p.kind,
        number: p.number,
        package: v.package,
        path: v.path,
        renamedResponses: v.renamedResponses,
        renames: v.renames,
        repairs: v.repairs,
        sourceIdentifier: v.sourceIdentifier,
        xml: t.text,
      });
  })
  .nest(
    {
      choiceRenames: (child, row) => child.rule(gradingRenamesOf(row)),
      responseRenames: (child, row) => child.rule(gradingResponseRenamesOf(row)),
      responseShifts: (child, row) => child.rule(gradingShiftsOf(row)),
      gapRenames: (child, row) =>
        child
          .rule(gradingGapsOf(row))
          .orderBy((h) => [g.asc(h.response), g.asc(h.gap), g.asc(h.place)]),
      versionRepairs: (child, row) => child.rule(gradingRepairsOf(row)),
      rubrics: (child, row) =>
        child.rule(rubricRowsOf(row)).nest(
          {
            criteria: (grand, found) => grand.rule(rubricCriteriaOf(found)),
            weights: (grand, found) => grand.rule(rubricWeightsOf(found)),
            roles: (grand, found) => grand.rule(rubricRolesOf(found)),
            allAny: (grand, found) => grand.rule(rubricAllAnyOf(found)),
            kOfN: (grand, found) => grand.rule(rubricKOfNOf(found)),
            caps: (grand, found) => grand.rule(rubricCapsOf(found)),
          },
          g.many,
        ),
    },
    g.many,
  );

/**
 * The choice renames of one kept item version: what a grading and PowerPath's rewrite read.
 */
export const choiceRenamesOf = g
  .query("choiceRenamesOf", qti)
  .params({ kind: DocumentRoot.one, identifier: DocumentIdentifier, number: g.natural })
  .rule((r, p) => {
    const { c } = r.vars({ c: ChoiceRename });
    return r
      .atom(ChoiceRename, {
        forward: c.forward,
        fresh: c.fresh,
        identifier: p.identifier,
        kind: p.kind,
        number: p.number,
        old: c.old,
        response: c.response,
        set: c.set,
        shape: c.shape,
      })
      .project({
        forward: c.forward,
        fresh: c.fresh,
        old: c.old,
        response: c.response,
        set: c.set,
        shape: c.shape,
      });
  });

/**
 * A change's key: the key and the change's seq, every key read's parameters.
 */
const changeKeyParams = {
  kind: DocumentRoot.one,
  identifier: DocumentIdentifier,
  seq: g.natural,
} as const;

/**
 * The metadata a change names, by `(kind, identifier, seq)` (no row: no metadata object), answered
 * at its call alone. v1 served the relation itself as the member (`g.answered(DocumentMetadata)`),
 * read by its key.
 */
export const metadataAt = g
  .query("metadataAt", qti)
  .params(changeKeyParams)
  .rule((r, p) => {
    const { m } = r.vars({ m: DocumentMetadata });
    return r
      .atom(DocumentMetadata, {
        identifier: p.identifier,
        kind: p.kind,
        seq: p.seq,
        strings: m.strings,
        value: m.value,
      })
      .project({
        identifier: p.identifier,
        kind: p.kind,
        seq: p.seq,
        strings: m.strings,
        value: m.value,
      });
  });

/**
 * The owner a change names, by `(kind, identifier, seq)` (no row: unowned), answered at its call
 * alone. v1 served the relation itself as the member (`g.answered(DocumentOwner)`), read by its
 * key.
 */
export const ownerAt = g
  .query("ownerAt", qti)
  .params(changeKeyParams)
  .rule((r, p) => {
    const { o } = r.vars({ o: DocumentOwner });
    return r
      .atom(DocumentOwner, { identifier: p.identifier, kind: p.kind, owner: o.owner, seq: p.seq })
      .project({ identifier: p.identifier, kind: p.kind, owner: o.owner, seq: p.seq });
  });

/**
 * The key members both logins serve: the owner and the metadata a change names, by `(kind,
 * identifier, seq)` (no row: unowned, or no metadata object), each answered at its call alone.
 */
export const keyReads = [metadataAt, ownerAt] as const;

/**
 * Many keys of one kind, the call's keys, as a relation parameter.
 */
const keysParams = {
  kind: DocumentRoot.one,
  keys: g.relationParam({ identifier: DocumentIdentifier }),
} as const;

/**
 * Many keys of one kind as a batch write decides by them, one statement in one snapshot: each key's
 * latest change with its version (which a withdrawal and a revival state), and nested the owner and
 * the metadata value in force. A key with no row is missing.
 */
export const documentsOf = g
  .query("documentsOf", qti)
  .params(keysParams)
  .rule((r, p) => {
    const { k, c } = r.vars({ k: p.keys, c: CurrentChange });
    return r
      .atom(p.keys, { identifier: k.identifier })
      .atom(CurrentChange, {
        hasMetadata: c.hasMetadata,
        hasOwner: c.hasOwner,
        identifier: k.identifier,
        kind: p.kind,
        metadataSeq: c.metadataSeq,
        ownerSeq: c.ownerSeq,
        revision: c.revision,
        seq: c.seq,
        standing: c.standing,
        toolsSeq: c.toolsSeq,
        version: c.version,
      })
      .project({
        hasMetadata: c.hasMetadata,
        hasOwner: c.hasOwner,
        hasTools: g.bool.of(false),
        identifier: k.identifier,
        kind: p.kind,
        metadataSeq: c.metadataSeq,
        ownerSeq: c.ownerSeq,
        revision: c.revision,
        seq: c.seq,
        standing: c.standing,
        toolsSeq: c.toolsSeq,
        version: c.version,
      });
  })
  .nest(
    {
      owner: (child, key) => child.rule(ownerOf(key)),
      metadata: (child, key) => child.rule(metadataOf(key)),
    },
    g.many,
  );

/**
 * The standing of each of several keys of one kind, one statement: an item write's check that each
 * stimulus it names is live (TimeBack's 422), and a section edit's that each item it adds is.
 */
export const standingsOf = g
  .query("standingsOf", qti)
  .params(keysParams)
  .rule((r, p) => {
    const { k, c } = r.vars({ k: p.keys, c: CurrentChange });
    return r
      .atom(p.keys, { identifier: k.identifier })
      .atom(CurrentChange, { identifier: k.identifier, kind: p.kind, standing: c.standing })
      .project({ identifier: k.identifier, standing: c.standing });
  });

/**
 * A live test's current version, as the parent of `/questions`' refs: the test's latest change
 * where it is live (a withdrawn or missing test is no row, a 404), its revision, which the route
 * compares with its {@link testReplyOf}'s, and its version's `(package, path)`, `StructureItemRef`'s
 * key. Nothing else of the test: `/questions` serves the test's body from its {@link testReplyOf}.
 */
const questionsTestOf = (name: string) =>
  g
    .query(name, qti)
    .params(identifierParam)
    .rule((r, p) => {
      const { c, v } = r.vars({ c: CurrentChange, v: VersionDocument });
      return r
        .atom(CurrentChange, {
          identifier: p.identifier,
          kind: DocumentRoot.value.test,
          revision: c.revision,
          standing: c.standing,
          version: c.version,
        })
        .select(g.eq(c.standing, Standing.value.live))
        .atom(VersionDocument, {
          identifier: p.identifier,
          kind: "test",
          number: c.version,
          package: v.package,
          path: v.path,
        })
        .project({
          identifier: p.identifier,
          package: v.package,
          path: v.path,
          revision: c.revision,
        });
    });

/**
 * `/questions`' read of whole items in one statement, as TimeBack's `questions.ts` answers with no
 * `?fields=`, or with fields naming `rawXml` or `content`: the test's row and nested, each item ref
 * of the test in document order whose item is live, the ref by its identifier attribute ("Test item
 * ref"), with that item as its GET gives it ({@link itemReplyOf}) but for its sent digest: its
 * current change's revision and times, its version's number, its source, content JSON and body with
 * their slots, and its metadata; a ref whose item is missing or withdrawn is left out. Each ref
 * reads its item's `CurrentChange` once, by its key, in the one rule that finds the ref and its
 * item, and each slot family as one relation's range at its key's prefix, joined by the host: one
 * descent of each relation a ref, whatever the plan. The refs read by `(package, path)`,
 * `StructureItemRef`'s key. The test's own structure is {@link testReplyOf}'s.
 *
 * Bound, first principles, for a test of `n` refs: two probes for the test, one range of its refs,
 * and for each ref one probe of each of `CurrentChange`, `VersionDocument`, `VersionJson`,
 * `SourceBytes`, `ContentJson` and `BodyContent`, one of `DocumentMetadata` where the item holds
 * metadata, and one range of each slot relation where its text holds slots: `3 + 6n` descents for
 * media-free items of no metadata, at most `3 + 11n`.
 */
export const testItemsOf = questionsTestOf("testItemsOf").nest(
  {
    refs: (child, test) =>
      child
        .rule((r) => {
          const { s, c, v, j, b, x, t } = r.vars({
            s: StructureItemRef,
            c: CurrentChange,
            v: VersionDocument,
            j: VersionJson,
            b: SourceBytes,
            x: ContentJson,
            t: BodyContent,
          });
          return r
            .atom(StructureItemRef, {
              identifier: s.identifier,
              package: test.package,
              path: test.path,
              start: s.start,
            })
            .atom(CurrentChange, {
              createdAt: c.createdAt,
              hasMetadata: c.hasMetadata,
              identifier: s.identifier,
              kind: DocumentRoot.value.item,
              metadataSeq: c.metadataSeq,
              revision: c.revision,
              standing: Standing.value.live,
              updatedAt: c.updatedAt,
              version: c.version,
            })
            .atom(VersionDocument, {
              identifier: s.identifier,
              kind: "item",
              number: c.version,
              source: v.source,
            })
            .atom(VersionJson, {
              bodyDigest: j.bodyDigest,
              contentDigest: j.contentDigest,
              identifier: s.identifier,
              kind: "item",
              number: c.version,
            })
            .atom(SourceBytes, { bytes: b.bytes, slots: b.slots, source: v.source })
            .atom(ContentJson, {
              contentDigest: j.contentDigest,
              slots: x.slots,
              text: x.text,
              xmlSlots: x.xmlSlots,
            })
            .atom(BodyContent, { body: t.body, bodyDigest: j.bodyDigest, slots: t.slots })
            .project({
              body: t.body,
              bodyDigest: j.bodyDigest,
              bodySlotCount: t.slots,
              content: x.text,
              contentDigest: j.contentDigest,
              createdAt: c.createdAt,
              hasMetadata: c.hasMetadata,
              identifier: s.identifier,
              jsonSlotCount: x.slots,
              kind: DocumentRoot.value.item,
              metadataSeq: c.metadataSeq,
              number: c.version,
              rawXml: b.bytes,
              revision: c.revision,
              source: v.source,
              sourceSlotCount: b.slots,
              start: s.start,
              updatedAt: c.updatedAt,
              xmlSlots: x.xmlSlots,
            });
        })
        .nest(
          {
            sourceSlots: (grand, row) => grand.rule(sourceSlotsOf(row)),
            jsonSlots: (grand, row) => grand.rule(jsonSlotsOf(row)),
            jsonMedia: (grand, row) => grand.rule(jsonMediaOf(row)),
            bodySlots: (grand, row) => grand.rule(bodySlotsOf(row)),
            metadata: (grand, row) => grand.rule(metadataOf(row)),
          },
          g.many,
        )
        .orderBy((h) => [g.asc(h.start)]),
  },
  g.many,
);

/**
 * `/questions`' read of item listings in one statement, as TimeBack's `questions.ts` answers a
 * `?fields=` that names neither `rawXml` nor `content` (PowerPath's
 * `fields=identifier,title,type,metadata`): {@link testItemsOf}'s test and refs, each live item with
 * only what its projection serves: its identifier, its version's number, its change's revision, its
 * body with the body's slots (its `title` and `type` are the body's, as upstream's projected read
 * took them) and its metadata. No source, no content JSON, no slot of either; its body's digest is
 * its version's `VersionJson`'s, so it reads no `VersionDocument`.
 *
 * Bound, first principles, for a test of `n` refs: two probes for the test, one range of its refs,
 * and for each ref one probe of each of `CurrentChange`, `VersionJson` and `BodyContent`, one of
 * `DocumentMetadata` where the item holds metadata, and one range of `BodySlot` where its body
 * holds slots: `3 + 3n` descents for items of no metadata, at most `3 + 5n`; the rows read are a
 * body and its metadata a ref, never its source or content JSON.
 */
export const testItemListingsOf = questionsTestOf("testItemListingsOf").nest(
  {
    refs: (child, test) =>
      child
        .rule((r) => {
          const { s, c, j, t } = r.vars({
            s: StructureItemRef,
            c: CurrentChange,
            j: VersionJson,
            t: BodyContent,
          });
          return r
            .atom(StructureItemRef, {
              identifier: s.identifier,
              package: test.package,
              path: test.path,
              start: s.start,
            })
            .atom(CurrentChange, {
              hasMetadata: c.hasMetadata,
              identifier: s.identifier,
              kind: DocumentRoot.value.item,
              metadataSeq: c.metadataSeq,
              revision: c.revision,
              standing: Standing.value.live,
              version: c.version,
            })
            .atom(VersionJson, {
              bodyDigest: j.bodyDigest,
              identifier: s.identifier,
              kind: "item",
              number: c.version,
            })
            .atom(BodyContent, { body: t.body, bodyDigest: j.bodyDigest, slots: t.slots })
            .project({
              body: t.body,
              bodyDigest: j.bodyDigest,
              bodySlotCount: t.slots,
              hasMetadata: c.hasMetadata,
              identifier: s.identifier,
              kind: DocumentRoot.value.item,
              metadataSeq: c.metadataSeq,
              number: c.version,
              revision: c.revision,
              start: s.start,
            });
        })
        .nest(
          {
            bodySlots: (grand, row) => grand.rule(bodySlotsOf(row)),
            metadata: (grand, row) => grand.rule(metadataOf(row)),
          },
          g.many,
        )
        .orderBy((h) => [g.asc(h.start)]),
  },
  g.many,
);

/**
 * An identifier's live feedback row by its natural key, every stored field (its ordinal, writer,
 * text's digest and bytes, type, lesson, times, `__v`, the floor it was created over, whether it
 * names a question) and its question where it names one: what a create stored, read back on the
 * reader. A create whose call ended `commitUnknown` is settled by it: the service mints the
 * identifier before the store call, and a retry that reuses it is either the only write of that
 * identifier, the first having stored nothing, or refused by "Feedback live once", which holds one
 * live row an identifier under the identifier's unit, the first having stored the live row this
 * read answers; so no retry stores a second feedback. A retry that mints a new identifier is a new
 * feedback, which the store cannot tell from one. No row: no live row of the identifier. One probe
 * of `LiveFeedback`'s key, one of `Feedback`'s, one of `FeedbackText`'s, and one of
 * `FeedbackQuestion`'s `(identifier, ordinal)` where it names a question.
 */
export const feedbackOf = g
  .query("feedbackOf", qti)
  .params({ identifier: FeedbackRef })
  .rule((r, p) => {
    const { l, f, t } = r.vars({ l: LiveFeedback, f: Feedback, t: FeedbackText });
    return r
      .atom(LiveFeedback, { identifier: p.identifier, ordinal: l.ordinal })
      .atom(Feedback, {
        createdAt: f.createdAt,
        hasQuestion: f.hasQuestion,
        identifier: p.identifier,
        lessonId: f.lessonId,
        ordinal: l.ordinal,
        ordinalFloor: f.ordinalFloor,
        textDigest: f.textDigest,
        type: f.type,
        updatedAt: f.updatedAt,
        userId: f.userId,
        version: f.version,
      })
      .atom(FeedbackText, { digest: f.textDigest, text: t.text })
      .project({
        createdAt: f.createdAt,
        feedback: t.text,
        hasQuestion: f.hasQuestion,
        identifier: p.identifier,
        lessonId: f.lessonId,
        ordinal: l.ordinal,
        ordinalFloor: f.ordinalFloor,
        textDigest: f.textDigest,
        type: f.type,
        updatedAt: f.updatedAt,
        userId: f.userId,
        version: f.version,
      });
  })
  .nest(
    {
      question: (child, row) =>
        child.rule((r) => {
          const { q } = r.vars({ q: FeedbackQuestion });
          return r
            .atom(FeedbackQuestion, {
              identifier: row.identifier,
              ordinal: row.ordinal,
              questionId: q.questionId,
            })
            .select(row.hasQuestion)
            .project({ questionId: q.questionId });
        }),
    },
    g.many,
  );
