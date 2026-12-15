/**
 * The filters of TimeBack's lists (v1 qti-history/src/filters.ts): `filter=`'s clauses and the
 * facets of `/api/assessment-items` and `/assessment-tests`, over each live key of a kind and the
 * list facts its writers state. Clauses arrive as relation parameters, split by the type of what
 * they compare and by polarity: a positive clause (`=`, `<`, `<=`, `>`, `>=`) holds where some
 * value of its field does, so an absent value never; a `!=` clause holds where no value of its
 * field equals its bound, so an absent value always (TimeBack's `IS DISTINCT FROM`, and its lax
 * jsonpath's `NOT exists`). The caller puts every clause of an `AND` filter, and every facet, among
 * the clauses that must all hold (`…All`), and every clause of an `OR` filter among those of which
 * one must (`…Any`): a key is listed where no required clause fails, and some alternative holds or
 * none was sent. Parsing, every 400, and the bounds' forms (`titleOrderOf` of a title, a time's
 * microseconds, a count's negative bound folded) are the caller's.
 *
 * A `query=` beside a filter is one required `~` clause (`matchAll`) of two rows sharing one clause
 * number, `{ field: "identifier", pattern: q }` and `{ field: "title", pattern: q }`, so a key
 * fails it only where neither matches. It is required whatever the filter's junction, so it binds
 * in every family's {@link allFails} and never drives a page; a `query=` alone is the pattern
 * search's and the items' search's.
 *
 * A page is driven: it reads the keys one clause the filter requires admits, by that clause's
 * index, and tests each such key at its own key ({@link matching}, the one composition point, bound
 * to every clause the call sends), never the kind. Each driver is its own family of members, so no
 * statement reads another driver's rows: the keys a filter of `identifier=` clauses names
 * (`filterIdentifiers*`, O(k log n)); a `title=` clause's (`filterTitled*`, O(log n + d)); an
 * `owner=` clause's (`filterOwner*`, one range of `LiveOwner` in the page's order); an `owner=`
 * clause beside an `updatedAt>=` clause (`filterOwnerSince*`, O(log n + w) and a sort of the w); an
 * item's `subject=` or `grade=` (`filterItemFacet*`, read outward from the facet's tests); a
 * `metadata.<path>=` clause's (`filterMetadata*`, O(log n
 *
 * - H)); `metadata.<path>~` clauses (`filterMetaPattern*`, O(log n + p) a row); an `updatedAt` or
 *   `createdAt` range (`filterUpdatedIn*`, `filterCreatedIn*`, O(log n + w)); and an item's
 *   `search=` term (`filterPrompt*`, O(|VersionPrompt| + m log m)). A filter that requires no
 *   clause a driver reads is the general family's (`filter*`), answered, never refused, by a walk
 *   of the kind's live keys in the page's order, each tested.
 *
 * Each rule of {@link allFails} and {@link anyHolds} is of one field and reads nothing unless the
 * call sends a clause of that field (an uncorrelated semijoin, PostgreSQL's one-time filter), and a
 * required clause's failure reads the key's `LiveEntry` row once, by the clause's negated
 * comparison or the absence of a fact that meets it read off the fact's key. A `~` clause names a
 * text field (`matchAll`, `matchAny`) or a metadata path (`metaMatchAll`, `metaMatchAny`) and
 * carries its own pattern, a row of the clause list numbered by the caller: a text field's read
 * blind to case with `.` matching a newline, as upstream's `~*`; a path's blind to case alone, as
 * its `like_regex … flag "i"`. A `rawXml~` clause (`rawXmlAll`, `rawXmlAny`) carries its own
 * pattern too, read as upstream's `raw_xml ~*`, over the text of the bytes the key's live version's
 * writer sent.
 *
 * A helper a family reads bound states each attribute it projects as a variable: a bound read's
 * heading is its projection's, each attribute a variable's type, so a constant's field
 * (`ListTextField.handle(...)` in v1) or the call's kind is a variable its selection holds equal to
 * the constant or the parameter.
 *
 * @module
 */

import * as gSchema from "@bjornpagen/grizzle/schema";
import { DocumentRoot } from "@qti-pie/qti/qti/rosters.schema.ts";
import { identifierSortedBy, sortedBy } from "#qti-history/reads-lists.schema.ts";
import {
  DocumentIdentifier,
  DocumentOwner,
  DocumentTime,
  ListFacet,
  ListFactValue,
  ListFold,
  ListOp,
  ListTextField,
  ListTimeField,
  MetadataFacet,
  MetadataFacetKind,
  MetadataPath,
  MetadataString,
  MetadataText,
  RawXmlBytes,
  ReferenceTarget,
  SourceBytes,
  TestModeKind,
  VersionDocument,
  VersionItemCount,
  VersionItemType,
  VersionPrompt,
  VersionRawXml,
  VersionTestMode,
} from "#qti-history/relations.schema.ts";
import { LiveEntry, LiveFacet, LiveOwner, TimebackLists } from "#qti-history/schema.schema.ts";
import type { QtiRule, TermOf } from "#qti-history/reads-keys.schema.ts";

/**
 * The installation's top level, every program's layer.
 */
const qti = TimebackLists.layer;

/**
 * The headings of a filter's clauses, by what they compare: a positive clause and a `!=` one each.
 */
const textClause = { field: ListTextField.one, op: ListOp.one, value: ListFactValue } as const;
const textNeClause = { field: ListTextField.one, value: ListFactValue } as const;
const timeClause = { field: ListTimeField.one, op: ListOp.one, value: DocumentTime } as const;
const timeNeClause = { field: ListTimeField.one, value: DocumentTime } as const;
const countClause = { op: ListOp.one, value: gSchema.natural } as const;
const countNeClause = { value: gSchema.natural } as const;
const metaClause = {
  depth: gSchema.natural,
  op: ListOp.one,
  path: MetadataPath,
  value: MetadataText,
} as const;
const metaNeClause = { depth: gSchema.natural, path: MetadataPath, value: MetadataText } as const;

/**
 * The headings of the facets, each a clause that must hold: items' `subject=` and `grade=` (some
 * live test naming the item has it), tests' `navigationMode=` and `submissionMode=`, items'
 * `search=`.
 */
const itemFacetClause = { facet: MetadataFacetKind.one, value: ListFactValue } as const;
const modeClause = { mode: TestModeKind.one, value: ListFactValue } as const;
const promptClause = { term: ListFold } as const;

/**
 * A `~` clause's number among its list's, the caller's, which keeps two clauses of one field and
 * their two patterns two rows.
 */
const ClauseNumber = gSchema.str.bytes(8);

/**
 * The headings of a filter's `~` clauses: a text field, or a metadata path, each with its own
 * pattern. A text field's is read as upstream's `(column COLLATE "en_US.utf8") ~* pattern` reads
 * it, unanchored and blind to case, dot matching a newline. A path's is read as upstream's lax
 * jsonpath `like_regex "<pattern>" flag "i"` reads it: unanchored, blind to case, and dot stopping
 * at a newline. A source grizzle's grammar refuses fails the call before any SQL, the served call's
 * `input` error naming its row, which the host answers 400 "Invalid regular expression".
 */
const matchClause = {
  clause: ClauseNumber,
  field: ListTextField.one,
  pattern: gSchema.pattern("i", "s"),
} as const;
const metaMatchClause = {
  clause: ClauseNumber,
  depth: gSchema.natural,
  path: MetadataPath,
  pattern: gSchema.pattern("i"),
} as const;

/**
 * A `rawXml~` clause: its own pattern, read as upstream's `(raw_xml COLLATE "en_US.utf8") ~*
 * pattern` reads it, over the text of the bytes a live key's version's writer sent
 * (`RawXmlBytes.bytes`, or `SourceBytes.bytes` for a version that holds none, each UTF-8 by its
 * column's type).
 */
const rawXmlClause = { clause: ClauseNumber, pattern: gSchema.pattern("i", "s") } as const;

/**
 * The clauses a filter requires, as a call sends them: each a relation parameter of
 * {@link allFails}'s.
 */
const requiredParams = {
  countAll: gSchema.relationParam(countClause),
  countAllNe: gSchema.relationParam(countNeClause),
  itemFacets: gSchema.relationParam(itemFacetClause),
  matchAll: gSchema.relationParam(matchClause),
  metaAll: gSchema.relationParam(metaClause),
  metaAllNe: gSchema.relationParam(metaNeClause),
  metaMatchAll: gSchema.relationParam(metaMatchClause),
  modes: gSchema.relationParam(modeClause),
  prompts: gSchema.relationParam(promptClause),
  rawXmlAll: gSchema.relationParam(rawXmlClause),
  textAll: gSchema.relationParam(textClause),
  textAllNe: gSchema.relationParam(textNeClause),
  timeAll: gSchema.relationParam(timeClause),
  timeAllNe: gSchema.relationParam(timeNeClause),
} as const;

/**
 * The clauses a filter's alternatives are (its `OR`), as a call sends them: each a relation
 * parameter of {@link anyHolds}'s.
 */
const alternativeParams = {
  countAny: gSchema.relationParam(countClause),
  countAnyNe: gSchema.relationParam(countNeClause),
  matchAny: gSchema.relationParam(matchClause),
  metaAny: gSchema.relationParam(metaClause),
  metaAnyNe: gSchema.relationParam(metaNeClause),
  metaMatchAny: gSchema.relationParam(metaMatchClause),
  rawXmlAny: gSchema.relationParam(rawXmlClause),
  textAny: gSchema.relationParam(textClause),
  textAnyNe: gSchema.relationParam(textNeClause),
  timeAny: gSchema.relationParam(timeClause),
  timeAnyNe: gSchema.relationParam(timeNeClause),
} as const;

/**
 * Every clause relation a filter's call sends, required and alternative.
 */
const clauseParams = { ...requiredParams, ...alternativeParams } as const;

/**
 * Each clause relation of a record of relation parameters, as a read's term.
 */
type TermsOf<P extends Readonly<Record<string, { readonly relationParam: gSchema.Heading }>>> = {
  readonly [K in keyof P]: gSchema.RelationParam<P[K]["relationParam"]>;
};

/**
 * The kind a filtered list reads, as a term.
 */
interface KindTerm {
  readonly kind: TermOf<typeof DocumentRoot.one>;
}

/**
 * A filter's required clauses, read by the name the call states them under.
 */
const requiredOf = (p: TermsOf<typeof requiredParams>) => ({
  countAll: p.countAll,
  countAllNe: p.countAllNe,
  itemFacets: p.itemFacets,
  matchAll: p.matchAll,
  metaAll: p.metaAll,
  metaAllNe: p.metaAllNe,
  metaMatchAll: p.metaMatchAll,
  modes: p.modes,
  prompts: p.prompts,
  rawXmlAll: p.rawXmlAll,
  textAll: p.textAll,
  textAllNe: p.textAllNe,
  timeAll: p.timeAll,
  timeAllNe: p.timeAllNe,
});

/**
 * A filter's alternatives, read by the name the call states them under.
 */
const alternativesOf = (p: TermsOf<typeof alternativeParams>) => ({
  countAny: p.countAny,
  countAnyNe: p.countAnyNe,
  matchAny: p.matchAny,
  metaAny: p.metaAny,
  metaAnyNe: p.metaAnyNe,
  metaMatchAny: p.metaMatchAny,
  rawXmlAny: p.rawXmlAny,
  textAny: p.textAny,
  textAnyNe: p.textAnyNe,
  timeAny: p.timeAny,
  timeAnyNe: p.timeAnyNe,
});

/**
 * Every clause relation a filter's call sends: what a driven family's member binds its driver's
 * query to.
 */
const clausesOf = (p: TermsOf<typeof clauseParams>) => ({ ...requiredOf(p), ...alternativesOf(p) });

/**
 * A comparison's operator as a term.
 */
type OpTerm<V extends string> = gSchema.Expr<(typeof ListOp.one)["ty"], V>;

/**
 * The types a clause compares: text, a count, a time at its base.
 */
type Compared = gSchema.Prim<"text" | "natural" | "int8">;

/**
 * Whether `actual` meets the clause `op value`: one disjunct an operator.
 */
const meets = <T extends Compared, V1 extends string, V2 extends string, V3 extends string>(
  op: OpTerm<V1>,
  actual: gSchema.Expr<T, V2>,
  value: gSchema.Expr<T, V3>,
) =>
  gSchema.or<V1 | V2 | V3>(
    gSchema.and<V1 | V2 | V3>(gSchema.eq(op, ListOp.value.eq), gSchema.eq(actual, value)),
    gSchema.and<V1 | V2 | V3>(gSchema.eq(op, ListOp.value.ge), gSchema.ge(actual, value)),
    gSchema.and<V1 | V2 | V3>(gSchema.eq(op, ListOp.value.gt), gSchema.gt(actual, value)),
    gSchema.and<V1 | V2 | V3>(gSchema.eq(op, ListOp.value.le), gSchema.le(actual, value)),
    gSchema.and<V1 | V2 | V3>(gSchema.eq(op, ListOp.value.lt), gSchema.lt(actual, value)),
  );

/**
 * Whether `actual` fails the clause `op value`: each operator's negated comparison.
 */
const failsOp = <T extends Compared, V1 extends string, V2 extends string, V3 extends string>(
  op: OpTerm<V1>,
  actual: gSchema.Expr<T, V2>,
  value: gSchema.Expr<T, V3>,
) =>
  gSchema.or<V1 | V2 | V3>(
    gSchema.and<V1 | V2 | V3>(gSchema.eq(op, ListOp.value.eq), gSchema.ne(actual, value)),
    gSchema.and<V1 | V2 | V3>(gSchema.eq(op, ListOp.value.ge), gSchema.lt(actual, value)),
    gSchema.and<V1 | V2 | V3>(gSchema.eq(op, ListOp.value.gt), gSchema.le(actual, value)),
    gSchema.and<V1 | V2 | V3>(gSchema.eq(op, ListOp.value.le), gSchema.gt(actual, value)),
    gSchema.and<V1 | V2 | V3>(gSchema.eq(op, ListOp.value.lt), gSchema.ge(actual, value)),
  );

/**
 * A time at its base, as a clause compares it.
 */
const timeOf = <V extends string>(t: gSchema.Expr<(typeof DocumentTime)["ty"], V>) => gSchema.cast(gSchema.int8, t);

/**
 * A helper's parameters: the kind and one list of clauses.
 */
const clausesParam = <H extends gSchema.Heading>(heading: H) =>
  ({ kind: DocumentRoot.one, clauses: gSchema.relationParam(heading) }) as const;

/**
 * Each live key of the kind and each positive text clause its field's value meets.
 */
export const textHolds = gSchema
  .query("textHolds", qti)
  .params(clausesParam(textClause))
  .rule((r, p) => {
    const { c, e } = r.vars({ c: p.clauses, e: LiveEntry });
    return r
      .atom(p.clauses, { field: c.field, op: c.op, value: c.value })
      .select(gSchema.eq(c.field, ListTextField.value.identifier))
      .select(r.semijoin(p.clauses, { field: "identifier" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind })
      .select(meets(c.op, e.identifier, c.value))
      .project({ field: c.field, identifier: e.identifier, op: c.op, value: c.value });
  })
  .rule((r, p) => {
    const { c, e } = r.vars({ c: p.clauses, e: LiveEntry });
    return r
      .atom(p.clauses, { field: c.field, op: c.op, value: c.value })
      .select(gSchema.eq(c.field, ListTextField.value.title))
      .select(r.semijoin(p.clauses, { field: "title" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, titleOrder: e.titleOrder })
      .select(meets(c.op, e.titleOrder, c.value))
      .project({ field: c.field, identifier: e.identifier, op: c.op, value: c.value });
  })
  .rule((r, p) => {
    const { c, e, o } = r.vars({ c: p.clauses, e: LiveEntry, o: DocumentOwner });
    return r
      .atom(p.clauses, { field: c.field, op: c.op, value: c.value })
      .select(gSchema.eq(c.field, ListTextField.value.owner))
      .select(r.semijoin(p.clauses, { field: "owner" }))
      .atom(LiveEntry, {
        hasOwner: gSchema.bool.of(true),
        identifier: e.identifier,
        kind: p.kind,
        ownerSeq: e.ownerSeq,
      })
      .atom(DocumentOwner, {
        identifier: e.identifier,
        kind: p.kind,
        owner: o.owner,
        seq: e.ownerSeq,
      })
      .select(meets(c.op, o.owner, c.value))
      .project({ field: c.field, identifier: e.identifier, op: c.op, value: c.value });
  })
  .rule((r, p) => {
    const { c, e, t } = r.vars({ c: p.clauses, e: LiveEntry, t: VersionItemType });
    return r
      .atom(p.clauses, { field: c.field, op: c.op, value: c.value })
      .select(gSchema.eq(c.field, ListTextField.value.type))
      .select(r.semijoin(p.clauses, { field: "type" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, version: e.version })
      .atom(VersionItemType, {
        identifier: e.identifier,
        itemType: t.itemType,
        kind: p.kind,
        number: e.version,
      })
      .select(meets(c.op, t.itemType, c.value))
      .project({ field: c.field, identifier: e.identifier, op: c.op, value: c.value });
  })
  .rule((r, p) => {
    const { c, e, f } = r.vars({ c: p.clauses, e: LiveEntry, f: MetadataFacet });
    return r
      .atom(p.clauses, { field: c.field, op: c.op, value: c.value })
      .select(gSchema.eq(c.field, ListTextField.value.subject))
      .select(r.semijoin(p.clauses, { field: "subject" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, metadataSeq: e.metadataSeq })
      .atom(MetadataFacet, {
        facet: "subject",
        identifier: e.identifier,
        kind: p.kind,
        seq: e.metadataSeq,
        value: f.value,
      })
      .select(meets(c.op, f.value, c.value))
      .project({ field: c.field, identifier: e.identifier, op: c.op, value: c.value });
  })
  .rule((r, p) => {
    const { c, e, f } = r.vars({ c: p.clauses, e: LiveEntry, f: MetadataFacet });
    return r
      .atom(p.clauses, { field: c.field, op: c.op, value: c.value })
      .select(gSchema.eq(c.field, ListTextField.value.grade))
      .select(r.semijoin(p.clauses, { field: "grade" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, metadataSeq: e.metadataSeq })
      .atom(MetadataFacet, {
        facet: "grade",
        identifier: e.identifier,
        kind: p.kind,
        seq: e.metadataSeq,
        value: f.value,
      })
      .select(meets(c.op, f.value, c.value))
      .project({ field: c.field, identifier: e.identifier, op: c.op, value: c.value });
  });

/**
 * Each live key of the kind and each `!=` text clause whose bound its field's value equals.
 */
export const textEquals = gSchema
  .query("textEquals", qti)
  .params(clausesParam(textNeClause))
  .rule((r, p) => {
    const { c, e } = r.vars({ c: p.clauses, e: LiveEntry });
    return r
      .atom(p.clauses, { field: c.field, value: c.value })
      .select(gSchema.eq(c.field, ListTextField.value.identifier))
      .select(r.semijoin(p.clauses, { field: "identifier" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind })
      .select(gSchema.eq(e.identifier, c.value))
      .project({ field: c.field, identifier: e.identifier, value: c.value });
  })
  .rule((r, p) => {
    const { c, e } = r.vars({ c: p.clauses, e: LiveEntry });
    return r
      .atom(p.clauses, { field: c.field, value: c.value })
      .select(gSchema.eq(c.field, ListTextField.value.title))
      .select(r.semijoin(p.clauses, { field: "title" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, titleOrder: e.titleOrder })
      .select(gSchema.eq(e.titleOrder, c.value))
      .project({ field: c.field, identifier: e.identifier, value: c.value });
  })
  .rule((r, p) => {
    const { c, e, o } = r.vars({ c: p.clauses, e: LiveEntry, o: DocumentOwner });
    return r
      .atom(p.clauses, { field: c.field, value: c.value })
      .select(gSchema.eq(c.field, ListTextField.value.owner))
      .select(r.semijoin(p.clauses, { field: "owner" }))
      .atom(LiveEntry, {
        hasOwner: gSchema.bool.of(true),
        identifier: e.identifier,
        kind: p.kind,
        ownerSeq: e.ownerSeq,
      })
      .atom(DocumentOwner, {
        identifier: e.identifier,
        kind: p.kind,
        owner: o.owner,
        seq: e.ownerSeq,
      })
      .select(gSchema.eq(o.owner, c.value))
      .project({ field: c.field, identifier: e.identifier, value: c.value });
  })
  .rule((r, p) => {
    const { c, e, t } = r.vars({ c: p.clauses, e: LiveEntry, t: VersionItemType });
    return r
      .atom(p.clauses, { field: c.field, value: c.value })
      .select(gSchema.eq(c.field, ListTextField.value.type))
      .select(r.semijoin(p.clauses, { field: "type" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, version: e.version })
      .atom(VersionItemType, {
        identifier: e.identifier,
        itemType: t.itemType,
        kind: p.kind,
        number: e.version,
      })
      .select(gSchema.eq(t.itemType, c.value))
      .project({ field: c.field, identifier: e.identifier, value: c.value });
  })
  .rule((r, p) => {
    const { c, e, f } = r.vars({ c: p.clauses, e: LiveEntry, f: MetadataFacet });
    return r
      .atom(p.clauses, { field: c.field, value: c.value })
      .select(gSchema.eq(c.field, ListTextField.value.subject))
      .select(r.semijoin(p.clauses, { field: "subject" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, metadataSeq: e.metadataSeq })
      .atom(MetadataFacet, {
        facet: "subject",
        identifier: e.identifier,
        kind: p.kind,
        seq: e.metadataSeq,
        value: f.value,
      })
      .select(gSchema.eq(f.value, c.value))
      .project({ field: c.field, identifier: e.identifier, value: c.value });
  })
  .rule((r, p) => {
    const { c, e, f } = r.vars({ c: p.clauses, e: LiveEntry, f: MetadataFacet });
    return r
      .atom(p.clauses, { field: c.field, value: c.value })
      .select(gSchema.eq(c.field, ListTextField.value.grade))
      .select(r.semijoin(p.clauses, { field: "grade" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, metadataSeq: e.metadataSeq })
      .atom(MetadataFacet, {
        facet: "grade",
        identifier: e.identifier,
        kind: p.kind,
        seq: e.metadataSeq,
        value: f.value,
      })
      .select(gSchema.eq(f.value, c.value))
      .project({ field: c.field, identifier: e.identifier, value: c.value });
  });

/**
 * Each live key of the kind and each positive time clause its field meets.
 */
export const timeHolds = gSchema
  .query("timeHolds", qti)
  .params(clausesParam(timeClause))
  .rule((r, p) => {
    const { c, e } = r.vars({ c: p.clauses, e: LiveEntry });
    return r
      .atom(p.clauses, { field: c.field, op: c.op, value: c.value })
      .select(gSchema.eq(c.field, ListTimeField.value.createdAt))
      .select(r.semijoin(p.clauses, { field: "createdAt" }))
      .atom(LiveEntry, { createdAt: e.createdAt, identifier: e.identifier, kind: p.kind })
      .select(meets(c.op, timeOf(e.createdAt), timeOf(c.value)))
      .project({ field: c.field, identifier: e.identifier, op: c.op, value: c.value });
  })
  .rule((r, p) => {
    const { c, e } = r.vars({ c: p.clauses, e: LiveEntry });
    return r
      .atom(p.clauses, { field: c.field, op: c.op, value: c.value })
      .select(gSchema.eq(c.field, ListTimeField.value.updatedAt))
      .select(r.semijoin(p.clauses, { field: "updatedAt" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, updatedAt: e.updatedAt })
      .select(meets(c.op, timeOf(e.updatedAt), timeOf(c.value)))
      .project({ field: c.field, identifier: e.identifier, op: c.op, value: c.value });
  });

/**
 * Each live key of the kind and each `!=` time clause whose bound its field equals.
 */
export const timeEquals = gSchema
  .query("timeEquals", qti)
  .params(clausesParam(timeNeClause))
  .rule((r, p) => {
    const { c, e } = r.vars({ c: p.clauses, e: LiveEntry });
    return r
      .atom(p.clauses, { field: c.field, value: c.value })
      .select(gSchema.eq(c.field, ListTimeField.value.createdAt))
      .select(r.semijoin(p.clauses, { field: "createdAt" }))
      .atom(LiveEntry, { createdAt: e.createdAt, identifier: e.identifier, kind: p.kind })
      .select(gSchema.eq(e.createdAt, c.value))
      .project({ field: c.field, identifier: e.identifier, value: c.value });
  })
  .rule((r, p) => {
    const { c, e } = r.vars({ c: p.clauses, e: LiveEntry });
    return r
      .atom(p.clauses, { field: c.field, value: c.value })
      .select(gSchema.eq(c.field, ListTimeField.value.updatedAt))
      .select(r.semijoin(p.clauses, { field: "updatedAt" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, updatedAt: e.updatedAt })
      .select(gSchema.eq(e.updatedAt, c.value))
      .project({ field: c.field, identifier: e.identifier, value: c.value });
  });

/**
 * Each live test and each positive `qti-assessment-item-count` clause its count meets.
 */
export const countHolds = gSchema
  .query("countHolds", qti)
  .params(clausesParam(countClause))
  .rule((r, p) => {
    const { c, e, n } = r.vars({ c: p.clauses, e: LiveEntry, n: VersionItemCount });
    return r
      .atom(p.clauses, { op: c.op, value: c.value })
      .select(r.semijoin(p.clauses, {}))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, version: e.version })
      .atom(VersionItemCount, {
        identifier: e.identifier,
        items: n.items,
        kind: p.kind,
        number: e.version,
      })
      .select(meets(c.op, n.items, c.value))
      .project({ identifier: e.identifier, op: c.op, value: c.value });
  });

/**
 * Each live test and each `!=` count clause whose bound its count equals.
 */
export const countEquals = gSchema
  .query("countEquals", qti)
  .params(clausesParam(countNeClause))
  .rule((r, p) => {
    const { c, e, n } = r.vars({ c: p.clauses, e: LiveEntry, n: VersionItemCount });
    return r
      .atom(p.clauses, { value: c.value })
      .select(r.semijoin(p.clauses, {}))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, version: e.version })
      .atom(VersionItemCount, {
        identifier: e.identifier,
        items: n.items,
        kind: p.kind,
        number: e.version,
      })
      .select(gSchema.eq(n.items, c.value))
      .project({ identifier: e.identifier, value: c.value });
  });

/**
 * Each live key of the kind and each positive `metadata.*` clause some string at its path meets
 * (TimeBack's lax jsonpath).
 */
export const metaHolds = gSchema
  .query("metaHolds", qti)
  .params(clausesParam(metaClause))
  .rule((r, p) => {
    const { c, e, s } = r.vars({ c: p.clauses, e: LiveEntry, s: MetadataString });
    return r
      .atom(p.clauses, { depth: c.depth, op: c.op, path: c.path, value: c.value })
      .select(r.semijoin(p.clauses, {}))
      .atom(LiveEntry, {
        hasMetadata: gSchema.bool.of(true),
        identifier: e.identifier,
        kind: p.kind,
        metadataSeq: e.metadataSeq,
      })
      .atom(MetadataString, {
        depth: c.depth,
        identifier: e.identifier,
        kind: p.kind,
        path: c.path,
        seq: e.metadataSeq,
        value: s.value,
      })
      .select(meets(c.op, s.value, c.value))
      .project({
        depth: c.depth,
        identifier: e.identifier,
        op: c.op,
        path: c.path,
        value: c.value,
      });
  });

/**
 * Each live key of the kind and each `!=` `metadata.*` clause some string at its path equals.
 */
export const metaEquals = gSchema
  .query("metaEquals", qti)
  .params(clausesParam(metaNeClause))
  .rule((r, p) => {
    const { c, e } = r.vars({ c: p.clauses, e: LiveEntry });
    return r
      .atom(p.clauses, { depth: c.depth, path: c.path, value: c.value })
      .select(r.semijoin(p.clauses, {}))
      .atom(LiveEntry, {
        hasMetadata: gSchema.bool.of(true),
        identifier: e.identifier,
        kind: p.kind,
        metadataSeq: e.metadataSeq,
      })
      .atom(MetadataString, {
        depth: c.depth,
        identifier: e.identifier,
        kind: p.kind,
        path: c.path,
        seq: e.metadataSeq,
        value: c.value,
      })
      .project({ depth: c.depth, identifier: e.identifier, path: c.path, value: c.value });
  });

/**
 * Each item of the kind and each `subject=` or `grade=` clause some live test naming it holds:
 * TimeBack's items' facets (`identifier IN (SELECT unnest(item_identifiers) FROM assessment_tests
 * WHERE deleted_at IS NULL AND subject = $v)`), read outward from the item at its own key: its refs
 * by `ReferenceTarget`'s item index, each ref's document by its place, the document's key's live
 * change by its key, and that change's facet by `MetadataFacet`'s key. A key costs O(f) descents, f
 * the refs naming it, never the tests of the kind. No match states a kind: the referencing
 * document's is its `VersionDocument`'s, and only a test holds a facet ("Facet of a test").
 */
export const itemFacetHeldBy = gSchema
  .query("itemFacetHeldBy", qti)
  .params(clausesParam(itemFacetClause))
  .rule((r, p) => {
    const { c, t, d, e } = r.vars({
      c: p.clauses,
      t: ReferenceTarget,
      d: VersionDocument,
      e: LiveEntry,
    });
    return r
      .atom(p.clauses, { facet: c.facet, value: c.value })
      .select(r.semijoin(p.clauses, {}))
      .atom(ReferenceTarget, {
        identifier: t.identifier,
        kind: p.kind,
        package: d.package,
        path: d.path,
        refKind: "itemRef",
      })
      .atom(VersionDocument, {
        identifier: d.identifier,
        kind: d.kind,
        number: d.number,
        package: d.package,
        path: d.path,
      })
      .atom(LiveEntry, {
        identifier: d.identifier,
        kind: d.kind,
        metadataSeq: e.metadataSeq,
        version: d.number,
      })
      .atom(MetadataFacet, {
        facet: c.facet,
        identifier: d.identifier,
        kind: d.kind,
        seq: e.metadataSeq,
        value: c.value,
      })
      .project({ facet: c.facet, identifier: t.identifier, value: c.value });
  });

/**
 * Each owner value of a key's change and each positive `owner` clause it meets, read off
 * `DocumentOwner`'s key alone.
 */
export const ownerMeets = gSchema
  .query("ownerMeets", qti)
  .params(clausesParam(textClause))
  .rule((r, p) => {
    const { c, o } = r.vars({ c: p.clauses, o: DocumentOwner });
    return r
      .atom(p.clauses, { field: "owner", op: c.op, value: c.value })
      .select(r.semijoin(p.clauses, { field: "owner" }))
      .atom(DocumentOwner, { identifier: o.identifier, kind: p.kind, owner: o.owner, seq: o.seq })
      .select(meets(c.op, o.owner, c.value))
      .project({ identifier: o.identifier, op: c.op, seq: o.seq, value: c.value });
  });

/**
 * Each owner value of a key's change and each `!=` `owner` clause it equals, read off
 * `DocumentOwner`'s key alone.
 */
export const ownerEquals = gSchema
  .query("ownerEquals", qti)
  .params(clausesParam(textNeClause))
  .rule((r, p) => {
    const { c, o } = r.vars({ c: p.clauses, o: DocumentOwner });
    return r
      .atom(p.clauses, { field: "owner", value: c.value })
      .select(r.semijoin(p.clauses, { field: "owner" }))
      .atom(DocumentOwner, { identifier: o.identifier, kind: p.kind, owner: c.value, seq: o.seq })
      .project({ identifier: o.identifier, seq: o.seq, value: c.value });
  });

/**
 * Each type value of a key's version and each positive `type` clause it meets, read off
 * `VersionItemType`'s key alone.
 */
export const typeMeets = gSchema
  .query("typeMeets", qti)
  .params(clausesParam(textClause))
  .rule((r, p) => {
    const { c, t } = r.vars({ c: p.clauses, t: VersionItemType });
    return r
      .atom(p.clauses, { field: "type", op: c.op, value: c.value })
      .select(r.semijoin(p.clauses, { field: "type" }))
      .atom(VersionItemType, {
        identifier: t.identifier,
        itemType: t.itemType,
        kind: p.kind,
        number: t.number,
      })
      .select(meets(c.op, t.itemType, c.value))
      .project({ identifier: t.identifier, number: t.number, op: c.op, value: c.value });
  });

/**
 * Each type value of a key's version and each `!=` `type` clause it equals, read off
 * `VersionItemType`'s key alone.
 */
export const typeEquals = gSchema
  .query("typeEquals", qti)
  .params(clausesParam(textNeClause))
  .rule((r, p) => {
    const { c, t } = r.vars({ c: p.clauses, t: VersionItemType });
    return r
      .atom(p.clauses, { field: "type", value: c.value })
      .select(r.semijoin(p.clauses, { field: "type" }))
      .atom(VersionItemType, {
        identifier: t.identifier,
        itemType: c.value,
        kind: p.kind,
        number: t.number,
      })
      .project({ identifier: t.identifier, number: t.number, value: c.value });
  });

/**
 * Each value of one test facet of a key's change and each positive clause of it it meets, read off
 * `MetadataFacet`'s key.
 */
const facetMeetsOf = (name: string, facet: "grade" | "subject") =>
  gSchema
    .query(name, qti)
    .params(clausesParam(textClause))
    .rule((r, p) => {
      const { c, f } = r.vars({ c: p.clauses, f: MetadataFacet });
      return r
        .atom(p.clauses, { field: facet, op: c.op, value: c.value })
        .select(r.semijoin(p.clauses, { field: facet }))
        .atom(MetadataFacet, {
          facet,
          identifier: f.identifier,
          kind: p.kind,
          seq: f.seq,
          value: f.value,
        })
        .select(meets(c.op, f.value, c.value))
        .project({ identifier: f.identifier, op: c.op, seq: f.seq, value: c.value });
    });

/**
 * Each value of one test facet of a key's change and each `!=` clause of it it equals, read off
 * `MetadataFacet`'s key.
 */
const facetEqualsOf = (name: string, facet: "grade" | "subject") =>
  gSchema
    .query(name, qti)
    .params(clausesParam(textNeClause))
    .rule((r, p) => {
      const { c, f } = r.vars({ c: p.clauses, f: MetadataFacet });
      return r
        .atom(p.clauses, { field: facet, value: c.value })
        .select(r.semijoin(p.clauses, { field: facet }))
        .atom(MetadataFacet, {
          facet,
          identifier: f.identifier,
          kind: p.kind,
          seq: f.seq,
          value: c.value,
        })
        .project({ identifier: f.identifier, seq: f.seq, value: c.value });
    });

/**
 * Each subject value of a key's change and each positive `subject` clause it meets.
 */
export const subjectMeets = facetMeetsOf("subjectMeets", "subject");
/**
 * Each subject value of a key's change and each `!=` `subject` clause it equals.
 */
export const subjectEquals = facetEqualsOf("subjectEquals", "subject");
/**
 * Each grade value of a key's change and each positive `grade` clause it meets.
 */
export const gradeMeets = facetMeetsOf("gradeMeets", "grade");
/**
 * Each grade value of a key's change and each `!=` `grade` clause it equals.
 */
export const gradeEquals = facetEqualsOf("gradeEquals", "grade");

/**
 * Each test version's item count and each positive count clause it meets.
 */
export const countMeets = gSchema
  .query("countMeets", qti)
  .params(clausesParam(countClause))
  .rule((r, p) => {
    const { c, n } = r.vars({ c: p.clauses, n: VersionItemCount });
    return r
      .atom(p.clauses, { op: c.op, value: c.value })
      .select(r.semijoin(p.clauses, {}))
      .atom(VersionItemCount, {
        identifier: n.identifier,
        items: n.items,
        kind: p.kind,
        number: n.number,
      })
      .select(meets(c.op, n.items, c.value))
      .project({ identifier: n.identifier, number: n.number, op: c.op, value: c.value });
  });

/**
 * Each test version's item count and each `!=` count clause it equals.
 */
export const countEqualsFact = gSchema
  .query("countEqualsFact", qti)
  .params(clausesParam(countNeClause))
  .rule((r, p) => {
    const { c, n } = r.vars({ c: p.clauses, n: VersionItemCount });
    return r
      .atom(p.clauses, { value: c.value })
      .select(r.semijoin(p.clauses, {}))
      .atom(VersionItemCount, {
        identifier: n.identifier,
        items: c.value,
        kind: p.kind,
        number: n.number,
      })
      .project({ identifier: n.identifier, number: n.number, value: c.value });
  });

/**
 * Each test version's modes and each `navigationMode=` or `submissionMode=` facet it holds.
 */
export const modeMeets = gSchema
  .query("modeMeets", qti)
  .params(clausesParam(modeClause))
  .rule((r, p) => {
    const { c, m } = r.vars({ c: p.clauses, m: VersionTestMode });
    return r
      .atom(p.clauses, { mode: c.mode, value: c.value })
      .select(r.semijoin(p.clauses, {}))
      .atom(VersionTestMode, {
        identifier: m.identifier,
        kind: p.kind,
        mode: c.mode,
        number: m.number,
        value: c.value,
      })
      .project({ identifier: m.identifier, mode: c.mode, number: m.number, value: c.value });
  });

/**
 * Each item version's folded prompt and each `search=` term it holds.
 */
export const promptMeets = gSchema
  .query("promptMeets", qti)
  .params(clausesParam(promptClause))
  .rule((r, p) => {
    const { c, v } = r.vars({ c: p.clauses, v: VersionPrompt });
    return r
      .atom(p.clauses, { term: c.term })
      .select(r.semijoin(p.clauses, {}))
      .atom(VersionPrompt, {
        identifier: v.identifier,
        kind: p.kind,
        number: v.number,
        promptFolded: v.promptFolded,
      })
      .select(gSchema.contains(v.promptFolded, c.term))
      .project({ identifier: v.identifier, number: v.number, term: c.term });
  });

/**
 * Each live key of the kind and each `~` text clause its field's value matches under the clause's
 * own pattern: upstream's `~*` over its column, a missing value (no owner, no subject) matching
 * nothing. The title is matched as its fold (`titleFolded`, Unicode's lowercase mapping in NFC),
 * the one text of it the store holds, which a pattern blind to case reads as the title but for NFC
 * and full lowercase mappings. Each rule reads nothing unless the call sends a `~` clause of its
 * field. A required clause's failure is the negation of this read at the clause and key, an
 * alternative's hold its existence at the key, each read once as a set, every pattern tested once
 * per call against the keys' values.
 */
export const textMatches = gSchema
  .query("textMatches", qti)
  .params(clausesParam(matchClause))
  .rule((r, p) => {
    const { c, e } = r.vars({ c: p.clauses, e: LiveEntry });
    return r
      .atom(p.clauses, { clause: c.clause, field: "identifier", pattern: c.pattern })
      .select(r.semijoin(p.clauses, { field: "identifier" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind })
      .select(gSchema.matches(e.identifier, c.pattern))
      .project({ clause: c.clause, identifier: e.identifier });
  })
  .rule((r, p) => {
    const { c, e } = r.vars({ c: p.clauses, e: LiveEntry });
    return r
      .atom(p.clauses, { clause: c.clause, field: "title", pattern: c.pattern })
      .select(r.semijoin(p.clauses, { field: "title" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, titleFolded: e.titleFolded })
      .select(gSchema.matches(e.titleFolded, c.pattern))
      .project({ clause: c.clause, identifier: e.identifier });
  })
  .rule((r, p) => {
    const { c, e, o } = r.vars({ c: p.clauses, e: LiveEntry, o: DocumentOwner });
    return r
      .atom(p.clauses, { clause: c.clause, field: "owner", pattern: c.pattern })
      .select(r.semijoin(p.clauses, { field: "owner" }))
      .atom(LiveEntry, {
        hasOwner: gSchema.bool.of(true),
        identifier: e.identifier,
        kind: p.kind,
        ownerSeq: e.ownerSeq,
      })
      .atom(DocumentOwner, {
        identifier: e.identifier,
        kind: p.kind,
        owner: o.owner,
        seq: e.ownerSeq,
      })
      .select(gSchema.matches(o.owner, c.pattern))
      .project({ clause: c.clause, identifier: e.identifier });
  })
  .rule((r, p) => {
    const { c, e, t } = r.vars({ c: p.clauses, e: LiveEntry, t: VersionItemType });
    return r
      .atom(p.clauses, { clause: c.clause, field: "type", pattern: c.pattern })
      .select(r.semijoin(p.clauses, { field: "type" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, version: e.version })
      .atom(VersionItemType, {
        identifier: e.identifier,
        itemType: t.itemType,
        kind: p.kind,
        number: e.version,
      })
      .select(gSchema.matches(t.itemType, c.pattern))
      .project({ clause: c.clause, identifier: e.identifier });
  })
  .rule((r, p) => {
    const { c, e, f } = r.vars({ c: p.clauses, e: LiveEntry, f: MetadataFacet });
    return r
      .atom(p.clauses, { clause: c.clause, field: "subject", pattern: c.pattern })
      .select(r.semijoin(p.clauses, { field: "subject" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, metadataSeq: e.metadataSeq })
      .atom(MetadataFacet, {
        facet: "subject",
        identifier: e.identifier,
        kind: p.kind,
        seq: e.metadataSeq,
        value: f.value,
      })
      .select(gSchema.matches(f.value, c.pattern))
      .project({ clause: c.clause, identifier: e.identifier });
  })
  .rule((r, p) => {
    const { c, e, f } = r.vars({ c: p.clauses, e: LiveEntry, f: MetadataFacet });
    return r
      .atom(p.clauses, { clause: c.clause, field: "grade", pattern: c.pattern })
      .select(r.semijoin(p.clauses, { field: "grade" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, metadataSeq: e.metadataSeq })
      .atom(MetadataFacet, {
        facet: "grade",
        identifier: e.identifier,
        kind: p.kind,
        seq: e.metadataSeq,
        value: f.value,
      })
      .select(gSchema.matches(f.value, c.pattern))
      .project({ clause: c.clause, identifier: e.identifier });
  });

/**
 * Each live key of the kind and each `metadata.<path>~` clause some string at its path matches
 * under the clause's own pattern (upstream's lax jsonpath `like_regex`), a key with no string at
 * the path matching nothing.
 */
export const metaMatches = gSchema
  .query("metaMatches", qti)
  .params(clausesParam(metaMatchClause))
  .rule((r, p) => {
    const { c, e, s } = r.vars({ c: p.clauses, e: LiveEntry, s: MetadataString });
    return r
      .atom(p.clauses, { clause: c.clause, depth: c.depth, path: c.path, pattern: c.pattern })
      .select(r.semijoin(p.clauses, {}))
      .atom(LiveEntry, {
        hasMetadata: gSchema.bool.of(true),
        identifier: e.identifier,
        kind: p.kind,
        metadataSeq: e.metadataSeq,
      })
      .atom(MetadataString, {
        depth: c.depth,
        identifier: e.identifier,
        kind: p.kind,
        path: c.path,
        seq: e.metadataSeq,
        value: s.value,
      })
      .select(gSchema.matches(s.value, c.pattern))
      .project({ clause: c.clause, identifier: e.identifier });
  });

/**
 * Each live key of the kind and each `rawXml~` clause whose pattern matches the bytes its live
 * version's writer sent, TimeBack's `raw_xml`: a version that holds them (`VersionRawXml`, naming
 * its `RawXmlBytes`) is read in them, each media address as written; a version that holds none is
 * read in its stored source, which is its sent bytes where the source has no media slot. Each rule
 * reads the version's rows by their keys and runs the pattern once over its bytes.
 */
export const sourceMatches = gSchema
  .query("sourceMatches", qti)
  .params(clausesParam(rawXmlClause))
  .rule((r, p) => {
    const { c, e, v, b } = r.vars({
      c: p.clauses,
      e: LiveEntry,
      v: VersionDocument,
      b: SourceBytes,
    });
    return r
      .atom(p.clauses, { clause: c.clause, pattern: c.pattern })
      .select(r.semijoin(p.clauses, {}))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, version: e.version })
      .select(
        r.antijoin(VersionRawXml, { identifier: e.identifier, kind: p.kind, number: e.version }),
      )
      .atom(VersionDocument, {
        identifier: e.identifier,
        kind: p.kind,
        number: e.version,
        source: v.source,
      })
      .atom(SourceBytes, { bytes: b.bytes, source: v.source })
      .select(gSchema.matches(gSchema.utf8Text(b.bytes), c.pattern))
      .project({ clause: c.clause, identifier: e.identifier });
  })
  .rule((r, p) => {
    const { c, e, v, b } = r.vars({ c: p.clauses, e: LiveEntry, v: VersionRawXml, b: RawXmlBytes });
    return r
      .atom(p.clauses, { clause: c.clause, pattern: c.pattern })
      .select(r.semijoin(p.clauses, {}))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, version: e.version })
      .atom(VersionRawXml, {
        identifier: e.identifier,
        kind: p.kind,
        number: e.version,
        rawXmlDigest: v.rawXmlDigest,
      })
      .atom(RawXmlBytes, { bytes: b.bytes, rawXmlDigest: v.rawXmlDigest })
      .select(gSchema.matches(gSchema.utf8Text(b.bytes), c.pattern))
      .project({ clause: c.clause, identifier: e.identifier });
  });

/**
 * {@link allFails}' parameters: the kind and every clause a filter requires.
 */
const allFailsParams = { kind: DocumentRoot.one, ...requiredParams } as const;

/**
 * Each live key of the kind a required clause or facet fails: a positive clause its field meets
 * with no value, a `!=` clause whose bound its field holds, a facet it does not have. Each rule is
 * of one field, gated by an uncorrelated semijoin of its clauses of that field, PostgreSQL's
 * one-time filter, so a field the call sends no clause of reads nothing; and each reads a key's
 * `LiveEntry` row once a clause it is sent: a field `LiveEntry` holds by the clause's negated
 * comparison, any other by the absence of a value of its fact that meets it, read off the fact's
 * key alone.
 */
export const allFails = gSchema
  .query("allFails", qti)
  .params(allFailsParams)
  .rule((r, p) => {
    const { c, e } = r.vars({ c: p.textAll, e: LiveEntry });
    return r
      .atom(p.textAll, { field: "identifier", op: c.op, value: c.value })
      .select(r.semijoin(p.textAll, { field: "identifier" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind })
      .select(failsOp(c.op, e.identifier, c.value))
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const { c, e } = r.vars({ c: p.textAll, e: LiveEntry });
    return r
      .atom(p.textAll, { field: "title", op: c.op, value: c.value })
      .select(r.semijoin(p.textAll, { field: "title" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, titleOrder: e.titleOrder })
      .select(failsOp(c.op, e.titleOrder, c.value))
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const met = ownerMeets.bind({ clauses: p.textAll, kind: p.kind });
    const { c, e } = r.vars({ c: p.textAll, e: LiveEntry });
    return r
      .atom(p.textAll, { field: "owner", op: c.op, value: c.value })
      .select(r.semijoin(p.textAll, { field: "owner" }))
      .atom(LiveEntry, {
        hasOwner: e.hasOwner,
        identifier: e.identifier,
        kind: p.kind,
        ownerSeq: e.ownerSeq,
      })
      .select(
        gSchema.or(
          gSchema.not(e.hasOwner),
          r.antijoin(met, { identifier: e.identifier, op: c.op, seq: e.ownerSeq, value: c.value }),
        ),
      )
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const met = typeMeets.bind({ clauses: p.textAll, kind: p.kind });
    const { c, e } = r.vars({ c: p.textAll, e: LiveEntry });
    return r
      .atom(p.textAll, { field: "type", op: c.op, value: c.value })
      .select(r.semijoin(p.textAll, { field: "type" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, version: e.version })
      .select(
        r.antijoin(met, { identifier: e.identifier, number: e.version, op: c.op, value: c.value }),
      )
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const met = subjectMeets.bind({ clauses: p.textAll, kind: p.kind });
    const { c, e } = r.vars({ c: p.textAll, e: LiveEntry });
    return r
      .atom(p.textAll, { field: "subject", op: c.op, value: c.value })
      .select(r.semijoin(p.textAll, { field: "subject" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, metadataSeq: e.metadataSeq })
      .select(
        r.antijoin(met, { identifier: e.identifier, op: c.op, seq: e.metadataSeq, value: c.value }),
      )
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const met = gradeMeets.bind({ clauses: p.textAll, kind: p.kind });
    const { c, e } = r.vars({ c: p.textAll, e: LiveEntry });
    return r
      .atom(p.textAll, { field: "grade", op: c.op, value: c.value })
      .select(r.semijoin(p.textAll, { field: "grade" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, metadataSeq: e.metadataSeq })
      .select(
        r.antijoin(met, { identifier: e.identifier, op: c.op, seq: e.metadataSeq, value: c.value }),
      )
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const { c, e } = r.vars({ c: p.timeAll, e: LiveEntry });
    return r
      .atom(p.timeAll, { field: "createdAt", op: c.op, value: c.value })
      .select(r.semijoin(p.timeAll, { field: "createdAt" }))
      .atom(LiveEntry, { createdAt: e.createdAt, identifier: e.identifier, kind: p.kind })
      .select(failsOp(c.op, timeOf(e.createdAt), timeOf(c.value)))
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const { c, e } = r.vars({ c: p.timeAll, e: LiveEntry });
    return r
      .atom(p.timeAll, { field: "updatedAt", op: c.op, value: c.value })
      .select(r.semijoin(p.timeAll, { field: "updatedAt" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, updatedAt: e.updatedAt })
      .select(failsOp(c.op, timeOf(e.updatedAt), timeOf(c.value)))
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const met = countMeets.bind({ clauses: p.countAll, kind: p.kind });
    const { c, e } = r.vars({ c: p.countAll, e: LiveEntry });
    return r
      .atom(p.countAll, { op: c.op, value: c.value })
      .select(r.semijoin(p.countAll, {}))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, version: e.version })
      .select(
        r.antijoin(met, { identifier: e.identifier, number: e.version, op: c.op, value: c.value }),
      )
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const held = metaHolds.bind({ clauses: p.metaAll, kind: p.kind });
    const { c, e } = r.vars({ c: p.metaAll, e: LiveEntry });
    return r
      .atom(p.metaAll, { depth: c.depth, op: c.op, path: c.path, value: c.value })
      .select(r.semijoin(p.metaAll, {}))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind })
      .select(
        r.antijoin(held, {
          depth: c.depth,
          identifier: e.identifier,
          op: c.op,
          path: c.path,
          value: c.value,
        }),
      )
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const equals = textEquals.bind({ clauses: p.textAllNe, kind: p.kind });
    const { m } = r.vars({ m: equals });
    return r.atom(equals, { identifier: m.identifier }).project({ identifier: m.identifier });
  })
  .rule((r, p) => {
    const equals = timeEquals.bind({ clauses: p.timeAllNe, kind: p.kind });
    const { m } = r.vars({ m: equals });
    return r.atom(equals, { identifier: m.identifier }).project({ identifier: m.identifier });
  })
  .rule((r, p) => {
    const equals = countEquals.bind({ clauses: p.countAllNe, kind: p.kind });
    const { m } = r.vars({ m: equals });
    return r.atom(equals, { identifier: m.identifier }).project({ identifier: m.identifier });
  })
  .rule((r, p) => {
    const equals = metaEquals.bind({ clauses: p.metaAllNe, kind: p.kind });
    const { m } = r.vars({ m: equals });
    return r.atom(equals, { identifier: m.identifier }).project({ identifier: m.identifier });
  })
  .rule((r, p) => {
    const held = itemFacetHeldBy.bind({ clauses: p.itemFacets, kind: p.kind });
    const { c, e } = r.vars({ c: p.itemFacets, e: LiveEntry });
    return r
      .atom(p.itemFacets, { facet: c.facet, value: c.value })
      .select(r.semijoin(p.itemFacets, {}))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind })
      .select(r.antijoin(held, { facet: c.facet, identifier: e.identifier, value: c.value }))
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const met = modeMeets.bind({ clauses: p.modes, kind: p.kind });
    const { c, e } = r.vars({ c: p.modes, e: LiveEntry });
    return r
      .atom(p.modes, { mode: c.mode, value: c.value })
      .select(r.semijoin(p.modes, {}))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, version: e.version })
      .select(
        r.antijoin(met, {
          identifier: e.identifier,
          mode: c.mode,
          number: e.version,
          value: c.value,
        }),
      )
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const met = promptMeets.bind({ clauses: p.prompts, kind: p.kind });
    const { c, e } = r.vars({ c: p.prompts, e: LiveEntry });
    return r
      .atom(p.prompts, { term: c.term })
      .select(r.semijoin(p.prompts, {}))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, version: e.version })
      .select(r.antijoin(met, { identifier: e.identifier, number: e.version, term: c.term }))
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const matched = textMatches.bind({ clauses: p.matchAll, kind: p.kind });
    const { c, e } = r.vars({ c: p.matchAll, e: LiveEntry });
    return r
      .atom(p.matchAll, { clause: c.clause })
      .select(r.semijoin(p.matchAll, {}))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind })
      .select(r.antijoin(matched, { clause: c.clause, identifier: e.identifier }))
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const matched = metaMatches.bind({ clauses: p.metaMatchAll, kind: p.kind });
    const { c, e } = r.vars({ c: p.metaMatchAll, e: LiveEntry });
    return r
      .atom(p.metaMatchAll, { clause: c.clause })
      .select(r.semijoin(p.metaMatchAll, {}))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind })
      .select(r.antijoin(matched, { clause: c.clause, identifier: e.identifier }))
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const matched = sourceMatches.bind({ clauses: p.rawXmlAll, kind: p.kind });
    const { c, e } = r.vars({ c: p.rawXmlAll, e: LiveEntry });
    return r
      .atom(p.rawXmlAll, { clause: c.clause })
      .select(r.semijoin(p.rawXmlAll, {}))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind })
      .select(r.antijoin(matched, { clause: c.clause, identifier: e.identifier }))
      .project({ identifier: e.identifier });
  });

/**
 * Each live key of the kind some alternative `~` text clause matches under its own pattern.
 */
export const textHeld = gSchema
  .query("textHeld", qti)
  .params({ kind: DocumentRoot.one, matchAny: gSchema.relationParam(matchClause) })
  .rule((r, p) => {
    const matched = textMatches.bind({ clauses: p.matchAny, kind: p.kind });
    const { m } = r.vars({ m: matched });
    return r.atom(matched, { identifier: m.identifier }).project({ identifier: m.identifier });
  });

/**
 * Each live key of the kind some alternative `metadata.<path>~` clause matches under its own
 * pattern.
 */
export const metaHeld = gSchema
  .query("metaHeld", qti)
  .params({ kind: DocumentRoot.one, metaMatchAny: gSchema.relationParam(metaMatchClause) })
  .rule((r, p) => {
    const matched = metaMatches.bind({ clauses: p.metaMatchAny, kind: p.kind });
    const { m } = r.vars({ m: matched });
    return r.atom(matched, { identifier: m.identifier }).project({ identifier: m.identifier });
  });

/**
 * Each live key of the kind some alternative `rawXml~` clause matches: at each clause row, the
 * existence of {@link sourceMatches}' row at the key, the same shape as {@link allFails}' antijoin
 * of it, so each is tested at the key a page or a count reads, its `SourceBytes` row probed by the
 * key's own source and k patterns tested over it: one shape for EVERY and ANY.
 */
export const sourceHeld = gSchema
  .query("sourceHeld", qti)
  .params({ kind: DocumentRoot.one, rawXmlAny: gSchema.relationParam(rawXmlClause) })
  .rule((r, p) => {
    const matched = sourceMatches.bind({ clauses: p.rawXmlAny, kind: p.kind });
    const { c, e } = r.vars({ c: p.rawXmlAny, e: LiveEntry });
    return r
      .atom(p.rawXmlAny, { clause: c.clause })
      .select(r.semijoin(p.rawXmlAny, {}))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind })
      .select(r.semijoin(matched, { clause: c.clause, identifier: e.identifier }))
      .project({ identifier: e.identifier });
  });

/**
 * {@link anyHolds}' parameters: the kind and every alternative clause.
 */
const anyHoldsParams = { kind: DocumentRoot.one, ...alternativeParams } as const;

/**
 * Each live key of the kind an alternative clause holds of: a positive clause its field meets, a
 * `!=` clause whose bound its field does not hold, each rule of one field gated as
 * {@link allFails}'s are.
 */
export const anyHolds = gSchema
  .query("anyHolds", qti)
  .params(anyHoldsParams)
  .rule((r, p) => {
    const holds = textHolds.bind({ clauses: p.textAny, kind: p.kind });
    const { m } = r.vars({ m: holds });
    return r.atom(holds, { identifier: m.identifier }).project({ identifier: m.identifier });
  })
  .rule((r, p) => {
    const holds = timeHolds.bind({ clauses: p.timeAny, kind: p.kind });
    const { m } = r.vars({ m: holds });
    return r.atom(holds, { identifier: m.identifier }).project({ identifier: m.identifier });
  })
  .rule((r, p) => {
    const holds = countHolds.bind({ clauses: p.countAny, kind: p.kind });
    const { m } = r.vars({ m: holds });
    return r.atom(holds, { identifier: m.identifier }).project({ identifier: m.identifier });
  })
  .rule((r, p) => {
    const holds = metaHolds.bind({ clauses: p.metaAny, kind: p.kind });
    const { m } = r.vars({ m: holds });
    return r.atom(holds, { identifier: m.identifier }).project({ identifier: m.identifier });
  })
  .rule((r, p) => {
    const { c, e } = r.vars({ c: p.textAnyNe, e: LiveEntry });
    return r
      .atom(p.textAnyNe, { field: "identifier", value: c.value })
      .select(r.semijoin(p.textAnyNe, { field: "identifier" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind })
      .select(gSchema.ne(e.identifier, c.value))
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const { c, e } = r.vars({ c: p.textAnyNe, e: LiveEntry });
    return r
      .atom(p.textAnyNe, { field: "title", value: c.value })
      .select(r.semijoin(p.textAnyNe, { field: "title" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, titleOrder: e.titleOrder })
      .select(gSchema.ne(e.titleOrder, c.value))
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const equals = ownerEquals.bind({ clauses: p.textAnyNe, kind: p.kind });
    const { c, e } = r.vars({ c: p.textAnyNe, e: LiveEntry });
    return r
      .atom(p.textAnyNe, { field: "owner", value: c.value })
      .select(r.semijoin(p.textAnyNe, { field: "owner" }))
      .atom(LiveEntry, {
        hasOwner: e.hasOwner,
        identifier: e.identifier,
        kind: p.kind,
        ownerSeq: e.ownerSeq,
      })
      .select(
        gSchema.or(
          gSchema.not(e.hasOwner),
          r.antijoin(equals, { identifier: e.identifier, seq: e.ownerSeq, value: c.value }),
        ),
      )
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const equals = typeEquals.bind({ clauses: p.textAnyNe, kind: p.kind });
    const { c, e } = r.vars({ c: p.textAnyNe, e: LiveEntry });
    return r
      .atom(p.textAnyNe, { field: "type", value: c.value })
      .select(r.semijoin(p.textAnyNe, { field: "type" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, version: e.version })
      .select(r.antijoin(equals, { identifier: e.identifier, number: e.version, value: c.value }))
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const equals = subjectEquals.bind({ clauses: p.textAnyNe, kind: p.kind });
    const { c, e } = r.vars({ c: p.textAnyNe, e: LiveEntry });
    return r
      .atom(p.textAnyNe, { field: "subject", value: c.value })
      .select(r.semijoin(p.textAnyNe, { field: "subject" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, metadataSeq: e.metadataSeq })
      .select(r.antijoin(equals, { identifier: e.identifier, seq: e.metadataSeq, value: c.value }))
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const equals = gradeEquals.bind({ clauses: p.textAnyNe, kind: p.kind });
    const { c, e } = r.vars({ c: p.textAnyNe, e: LiveEntry });
    return r
      .atom(p.textAnyNe, { field: "grade", value: c.value })
      .select(r.semijoin(p.textAnyNe, { field: "grade" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, metadataSeq: e.metadataSeq })
      .select(r.antijoin(equals, { identifier: e.identifier, seq: e.metadataSeq, value: c.value }))
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const { c, e } = r.vars({ c: p.timeAnyNe, e: LiveEntry });
    return r
      .atom(p.timeAnyNe, { field: "createdAt", value: c.value })
      .select(r.semijoin(p.timeAnyNe, { field: "createdAt" }))
      .atom(LiveEntry, { createdAt: e.createdAt, identifier: e.identifier, kind: p.kind })
      .select(gSchema.ne(e.createdAt, c.value))
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const { c, e } = r.vars({ c: p.timeAnyNe, e: LiveEntry });
    return r
      .atom(p.timeAnyNe, { field: "updatedAt", value: c.value })
      .select(r.semijoin(p.timeAnyNe, { field: "updatedAt" }))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, updatedAt: e.updatedAt })
      .select(gSchema.ne(e.updatedAt, c.value))
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const equals = countEqualsFact.bind({ clauses: p.countAnyNe, kind: p.kind });
    const { c, e } = r.vars({ c: p.countAnyNe, e: LiveEntry });
    return r
      .atom(p.countAnyNe, { value: c.value })
      .select(r.semijoin(p.countAnyNe, {}))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind, version: e.version })
      .select(r.antijoin(equals, { identifier: e.identifier, number: e.version, value: c.value }))
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const equals = metaEquals.bind({ clauses: p.metaAnyNe, kind: p.kind });
    const { c, e } = r.vars({ c: p.metaAnyNe, e: LiveEntry });
    return r
      .atom(p.metaAnyNe, { depth: c.depth, path: c.path, value: c.value })
      .select(r.semijoin(p.metaAnyNe, {}))
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind })
      .select(
        r.antijoin(equals, {
          depth: c.depth,
          identifier: e.identifier,
          path: c.path,
          value: c.value,
        }),
      )
      .project({ identifier: e.identifier });
  })
  .rule((r, p) => {
    const held = textHeld.bind({ kind: p.kind, matchAny: p.matchAny });
    const { m } = r.vars({ m: held });
    return r.atom(held, { identifier: m.identifier }).project({ identifier: m.identifier });
  })
  .rule((r, p) => {
    const held = metaHeld.bind({ kind: p.kind, metaMatchAny: p.metaMatchAny });
    const { m } = r.vars({ m: held });
    return r.atom(held, { identifier: m.identifier }).project({ identifier: m.identifier });
  })
  .rule((r, p) => {
    const held = sourceHeld.bind({ kind: p.kind, rawXmlAny: p.rawXmlAny });
    const { m } = r.vars({ m: held });
    return r.atom(held, { identifier: m.identifier }).project({ identifier: m.identifier });
  });

/**
 * A filtered read's parameters: the kind and every clause relation a filter's call sends.
 */
const filterParams = { kind: DocumentRoot.one, ...clauseParams } as const;

/**
 * A filtered read's parameters as terms.
 */
type FilterTerms = KindTerm & TermsOf<typeof clauseParams>;

/**
 * Whether the call sent no alternative clause: each read uncorrelated, PostgreSQL's one-time
 * filter.
 */
const noAlternativeOf = (r: QtiRule, p: TermsOf<typeof alternativeParams>) =>
  gSchema.not(
    gSchema.or(
      r.semijoin(p.countAny, {}),
      r.semijoin(p.countAnyNe, {}),
      r.semijoin(p.matchAny, {}),
      r.semijoin(p.metaAny, {}),
      r.semijoin(p.metaAnyNe, {}),
      r.semijoin(p.metaMatchAny, {}),
      r.semijoin(p.rawXmlAny, {}),
      r.semijoin(p.textAny, {}),
      r.semijoin(p.textAnyNe, {}),
      r.semijoin(p.timeAny, {}),
      r.semijoin(p.timeAnyNe, {}),
    ),
  );

/**
 * Each live key of the kind a filter lists: no required clause or facet fails of it, and an
 * alternative clause holds of it or none was sent. The one composition point of every family, the
 * general walk and each driver alike: a clause kind a call may send is a relation parameter of
 * {@link allFails} or {@link anyHolds} and a rule of it, so a new one is added there once and every
 * family tests it, by construction.
 */
export const matching = gSchema
  .query("matching", qti)
  .params(filterParams)
  .rule((r, p) => {
    const fails = allFails.bind({ kind: p.kind, ...requiredOf(p) });
    const holds = anyHolds.bind({ kind: p.kind, ...alternativesOf(p) });
    const { e } = r.vars({ e: LiveEntry });
    return r
      .atom(LiveEntry, { identifier: e.identifier, kind: p.kind })
      .select(
        gSchema.and(
          r.antijoin(fails, { identifier: e.identifier }),
          gSchema.or(r.semijoin(holds, { identifier: e.identifier }), noAlternativeOf(r, p)),
        ),
      )
      .project({ identifier: e.identifier });
  });

/**
 * The keys a filter lists, as each driven family tests its driver's keys: {@link matching} bound to
 * every clause the call sends.
 */
const keptOf = (p: FilterTerms) => matching.bind({ kind: p.kind, ...clausesOf(p) });

/**
 * Whether the call sent no clause besides its driver: each clause relation read uncorrelated,
 * PostgreSQL's one-time filter. A driven family reads {@link keptOf} at a key only when this fails,
 * so a call of its driver alone probes nothing more a key.
 */
const noClauseOf = (r: QtiRule, p: TermsOf<typeof clauseParams>) =>
  gSchema.not(
    gSchema.or(
      r.semijoin(p.countAll, {}),
      r.semijoin(p.countAllNe, {}),
      r.semijoin(p.countAny, {}),
      r.semijoin(p.countAnyNe, {}),
      r.semijoin(p.itemFacets, {}),
      r.semijoin(p.matchAll, {}),
      r.semijoin(p.matchAny, {}),
      r.semijoin(p.metaAll, {}),
      r.semijoin(p.metaAllNe, {}),
      r.semijoin(p.metaAny, {}),
      r.semijoin(p.metaAnyNe, {}),
      r.semijoin(p.metaMatchAll, {}),
      r.semijoin(p.rawXmlAll, {}),
      r.semijoin(p.metaMatchAny, {}),
      r.semijoin(p.rawXmlAny, {}),
      r.semijoin(p.modes, {}),
      r.semijoin(p.prompts, {}),
      r.semijoin(p.textAll, {}),
      r.semijoin(p.textAllNe, {}),
      r.semijoin(p.textAny, {}),
      r.semijoin(p.textAnyNe, {}),
      r.semijoin(p.timeAll, {}),
      r.semijoin(p.timeAllNe, {}),
      r.semijoin(p.timeAny, {}),
      r.semijoin(p.timeAnyNe, {}),
    ),
  );

/**
 * Whether a driven key is listed: the call sent no clause besides its driver, or the key is kept.
 */
const keptAt = <V extends string>(
  r: QtiRule,
  p: FilterTerms,
  identifier: gSchema.Expr<(typeof DocumentIdentifier)["ty"], V>,
) => gSchema.or(noClauseOf(r, p), r.semijoin(keptOf(p), { identifier }));

/**
 * A kind's filtered listing driven by no clause, unordered: each live key of the kind the filter
 * lists, with the fields lists sort by. A call none of whose required clauses a driver reads (`!=`
 * clauses alone, counts, `metadata.*`, an item's test facets, `search=`, an `OR`) is answered here,
 * never refused: a page walks the kind's live keys in its own order by `LiveEntry`'s index of that
 * order and tests each, until its window's rows pass, O(offset + size / s) keys read, s the share
 * of keys the filter keeps, and a probe a clause each; at most the kind's live keys, which its
 * count reads.
 */
const filteredOf = (name: string) =>
  gSchema
    .query(name, qti)
    .params(filterParams)
    .rule((r, p) => {
      const listed = keptOf(p);
      const { e } = r.vars({ e: LiveEntry });
      return r
        .atom(listed, { identifier: e.identifier })
        .atom(LiveEntry, {
          at: e.at,
          createdAt: e.createdAt,
          identifier: e.identifier,
          kind: p.kind,
          ordinal: e.ordinal,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
        })
        .project({
          at: e.at,
          createdAt: e.createdAt,
          identifier: e.identifier,
          kind: p.kind,
          ordinal: e.ordinal,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
        });
    });

/**
 * The owner a driven filter's `owner=` clause names: any value an `owner` clause's may be, so a
 * value no stored owner can be lists nothing, as the clause does among the others, never a refused
 * call. It is read by its digest, and compared whole.
 */
const ownerParams = { ...filterParams, owner: ListFactValue } as const;

/**
 * A kind's filtered listing driven by its `owner=` clause, unordered: the owner's live keys of the
 * kind, one range of a `LiveOwner` index over the page's sort (its owner read by its digest), each
 * tested at its own key by {@link allFails} and {@link anyHolds}. A page reads the range in its order
 * and stops once its window's rows pass: O(log n + w) reads, w the owner's live keys up to the
 * window's end, at most d, the owner's live keys of the kind, plus a probe a clause a key read; a
 * count reads the d. Never the kind's other keys, a superseded owner's or a withdrawn key.
 */
const ownerDrivenNamed = (name: string) =>
  gSchema
    .query(name, qti)
    .params(ownerParams)
    .rule((r, p) => {
      const { o } = r.vars({ o: LiveOwner });
      return r
        .atom(LiveOwner, {
          at: o.at,
          createdAt: o.createdAt,
          identifier: o.identifier,
          kind: o.kind,
          ordinal: o.ordinal,
          owner: o.owner,
          ownerDigest: gSchema.sha256Of(p.owner),
          titleOrder: o.titleOrder,
          updatedAt: o.updatedAt,
        })
        .select(gSchema.eq(o.kind, p.kind))
        .select(gSchema.and(gSchema.eq(o.owner, p.owner), keptAt(r, p, o.identifier)))
        .project({
          at: o.at,
          createdAt: o.createdAt,
          identifier: o.identifier,
          kind: o.kind,
          ordinal: o.ordinal,
          titleOrder: o.titleOrder,
          updatedAt: o.updatedAt,
        });
    });

/**
 * The `owner=` driven listing, unordered: what its count reads bound.
 */
export const ownerDrivenOf = ownerDrivenNamed("ownerDrivenOf");

/**
 * The items' filtered listing driven by a `subject=` or `grade=` facet it requires, unordered: each
 * live item some live test holding the facet's value names, read outward from the facet's tests,
 * one range of the facet's index (the value read by its digest), each test's live version by its
 * key, its document by its key, its item refs by `ReferenceTarget`'s key prefix, and each item's
 * `LiveEntry` row by its key, each item once whatever the number of tests naming it; and each
 * tested at its own key by {@link allFails} and {@link anyHolds}. No stored fact keeps the facet's
 * items in an item's order (it would join a test's unit to an item's, and no key reaches the tests
 * that hold an item), so a page reads the facet's population, r refs of t tests, and orders its d
 * items: O(t + r + d log d) reads and a sort a page, a count O(t + r). Never the kind's other keys
 * or the tests of other values. The driving facet is the call's own parameters and is not sent
 * again among the clauses.
 *
 * Its facet parameter admits `grade` and `subject` alone, a test's facets.
 */
const itemFacetParams = {
  ...filterParams,
  facet: ListFacet.only(["grade", "subject"]),
  value: ListFactValue,
} as const;

/**
 * The items' facet-driven listing named `name`: the tests holding the facet's value ({@link
 * LiveFacet}).
 */
const itemFacetDrivenNamed = (name: string) =>
  gSchema
    .query(name, qti)
    .params(itemFacetParams)
    .rule((r, p) => {
      const { t, te, d, e } = r.vars({
        t: LiveFacet,
        te: LiveEntry,
        d: VersionDocument,
        e: LiveEntry,
      });
      return r
        .atom(LiveFacet, {
          facet: p.facet,
          identifier: t.identifier,
          kind: t.kind,
          value: t.value,
          valueDigest: gSchema.sha256Of(p.value),
        })
        .atom(LiveEntry, { identifier: t.identifier, kind: t.kind, version: te.version })
        .atom(VersionDocument, {
          identifier: t.identifier,
          kind: t.kind,
          number: te.version,
          package: d.package,
          path: d.path,
        })
        .atom(ReferenceTarget, {
          identifier: e.identifier,
          kind: e.kind,
          package: d.package,
          path: d.path,
          refKind: "itemRef",
        })
        .atom(LiveEntry, {
          at: e.at,
          createdAt: e.createdAt,
          identifier: e.identifier,
          kind: e.kind,
          ordinal: e.ordinal,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
        })
        .select(gSchema.eq(e.kind, p.kind))
        .select(
          gSchema.and(
            gSchema.eq(t.kind, DocumentRoot.value.test),
            gSchema.eq(t.value, p.value),
            keptAt(r, p, e.identifier),
          ),
        )
        .project({
          at: e.at,
          createdAt: e.createdAt,
          identifier: e.identifier,
          kind: e.kind,
          ordinal: e.ordinal,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
        });
    });

/**
 * The items' facet-driven listing, unordered: what its count reads bound.
 */
export const itemFacetDrivenOf = itemFacetDrivenNamed("itemFacetDrivenOf");

/**
 * The first instant an owner's window reads: TimeBack's `updatedAt>='…'` beside its `owner=`
 * clause, in microseconds since the epoch, a document time's base.
 */
const ownerSinceParams = { ...ownerParams, since: gSchema.int8 } as const;

/**
 * A kind's filtered listing driven by its `owner=` clause and the `updatedAt>=` clause beside it,
 * unordered: the owner's live keys of the kind updated at or after `since`, one range of
 * `LiveOwner`'s `(kind, owner, ownerDigest, updatedAt, …)` index (its owner read by its digest),
 * each key's listed fields read by a probe of its `LiveEntry` row, and each tested at its own key
 * by {@link allFails} and {@link anyHolds}. Its window is read whole and sorted into the page's
 * order, since the range is in no sort but `updatedAt`'s: O(log n + w) reads and a sort of the w, w
 * the owner's live keys of the kind in the window, plus a probe a clause a key read, never the
 * owner's keys updated before `since`. The range reads `LiveOwner`'s `updatedAt` alone, so no index
 * in another field's order can serve it: the sort is the page's, by construction.
 */
const ownerSinceDrivenNamed = (name: string) =>
  gSchema
    .query(name, qti)
    .params(ownerSinceParams)
    .rule((r, p) => {
      const { o, e } = r.vars({ o: LiveOwner, e: LiveEntry });
      return r
        .atom(LiveOwner, {
          identifier: o.identifier,
          kind: o.kind,
          owner: p.owner,
          ownerDigest: gSchema.sha256Of(p.owner),
          updatedAt: o.updatedAt,
        })
        .select(gSchema.eq(o.kind, p.kind))
        .atom(LiveEntry, {
          at: e.at,
          createdAt: e.createdAt,
          identifier: o.identifier,
          kind: o.kind,
          ordinal: e.ordinal,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
        })
        .select(gSchema.and(gSchema.ge(timeOf(o.updatedAt), p.since), keptAt(r, p, o.identifier)))
        .project({
          at: e.at,
          createdAt: e.createdAt,
          identifier: o.identifier,
          kind: o.kind,
          ordinal: e.ordinal,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
        });
    });

/**
 * The `owner=` and `updatedAt>=` driven listing, unordered: what its count reads bound.
 */
export const ownerSinceDrivenOf = ownerSinceDrivenNamed("ownerSinceDrivenOf");

/**
 * The half-open range a time-range driver reads, in microseconds since the epoch, a document time's
 * base: `from` inclusive, `before` exclusive. TimeBack's comparisons map onto it exactly, its times
 * being whole microseconds: `>t` is `from` t+1, `>=t` `from` t, `<t` `before` t, `<=t` `before`
 * t+1, and an open side the int8 bound.
 */
const rangeParams = { ...filterParams, from: gSchema.int8, before: gSchema.int8 } as const;

/**
 * The time field a range driver reads.
 */
type RangeField = "createdAt" | "updatedAt";

/**
 * A kind's filtered listing driven by its `updatedAt` (or `createdAt`) range when no other driver's
 * clause is required, unordered: the live keys of the kind whose field lies in `[from, before)`,
 * one range of `LiveEntry`'s `(kind, <field>, ordinal, identifier)` index, each tested at its own
 * key by {@link keptOf} when the call sent a clause besides ({@link noClauseOf}). A page in the
 * field's own order reads the range in that order and stops at its window: O(log n + offset + size
 * / s), s the share of the range the other clauses keep; a page in any other order reads the range
 * whole, index-only, and sorts its top window: O(log n + w) and a sort of the w, w the range's live
 * keys, the same at any cursor; a count reads the w. Never the kind's keys outside the range. The
 * range is the call's own parameters, not sent again among the clauses.
 */
const rangeDrivenNamed = (name: string, field: RangeField) =>
  gSchema
    .query(name, qti)
    .params(rangeParams)
    .rule((r, p) => {
      const { e } = r.vars({ e: LiveEntry });
      return r
        .atom(LiveEntry, {
          at: e.at,
          createdAt: e.createdAt,
          identifier: e.identifier,
          kind: e.kind,
          ordinal: e.ordinal,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
        })
        .select(gSchema.eq(e.kind, p.kind))
        .select(
          gSchema.and(
            gSchema.ge(timeOf(e[field]), p.from),
            gSchema.lt(timeOf(e[field]), p.before),
            keptAt(r, p, e.identifier),
          ),
        )
        .project({
          at: e.at,
          createdAt: e.createdAt,
          identifier: e.identifier,
          kind: e.kind,
          ordinal: e.ordinal,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
        });
    });

/**
 * The `updatedAt` range driven listing, unordered: what its count reads bound.
 */
export const updatedInDrivenOf = rangeDrivenNamed("updatedInDrivenOf", "updatedAt");
/**
 * The `createdAt` range driven listing, unordered: what its count reads bound.
 */
export const createdInDrivenOf = rangeDrivenNamed("createdInDrivenOf", "createdAt");

/**
 * The folded term a prompt-driven filter's `search=` clause names.
 */
const promptParams = { ...filterParams, term: ListFold } as const;

/**
 * An item filter's listing driven by a `search=` clause it requires, unordered: each item version
 * whose folded prompt holds the term as a substring, upstream's `lower(body->> 'qti-prompt-text')
 * LIKE '%' || term || '%'` with `%`, `_` and `\\` escaped, which a substring test states literally,
 * read in one pass over `VersionPrompt`, joined to its key's `LiveEntry` row at that row's own
 * version, so an earlier version's prompt drops out there; each key then tested at its own key by
 * {@link keptOf} when the call sent a clause besides. Its bound is O(|VersionPrompt| + m log m), m
 * the live keys the term matches. A test's kind holds no prompt, so its listing is empty. The term
 * is the call's own parameter, not sent again among the clauses.
 */
const promptDrivenNamed = (name: string) =>
  gSchema
    .query(name, qti)
    .params(promptParams)
    .rule((r, p) => {
      const { v, e } = r.vars({ v: VersionPrompt, e: LiveEntry });
      return r
        .atom(VersionPrompt, {
          identifier: v.identifier,
          kind: v.kind,
          number: v.number,
          promptFolded: v.promptFolded,
        })
        .select(gSchema.eq(v.kind, p.kind))
        .select(gSchema.contains(v.promptFolded, p.term))
        .atom(LiveEntry, {
          at: e.at,
          createdAt: e.createdAt,
          identifier: v.identifier,
          kind: v.kind,
          ordinal: e.ordinal,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
          version: v.number,
        })
        .select(keptAt(r, p, v.identifier))
        .project({
          at: e.at,
          createdAt: e.createdAt,
          identifier: v.identifier,
          kind: v.kind,
          ordinal: e.ordinal,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
        });
    });

/**
 * The `search=` driven listing, unordered: what its count reads bound.
 */
export const promptDrivenOf = promptDrivenNamed("promptDrivenOf");

/**
 * The keys a filter of `identifier=` clauses names (TimeBack's `identifier = 'a' OR identifier =
 * 'b' OR …`, or one such clause), any number of them, each as a stored identifier is: a value no
 * stored identifier can be names no key, and the caller leaves it out.
 */
const identifiersParams = {
  ...filterParams,
  keys: gSchema.relationParam({ identifier: DocumentIdentifier }),
} as const;

/**
 * A kind's filtered listing driven by the keys its `identifier=` clauses name, unordered: each
 * named key's `LiveEntry` row, one probe a key at its `(kind, identifier)`, live keys alone, each
 * tested at its own key by {@link allFails} and {@link anyHolds} for the facets and any other clause
 * sent. The `identifier=` clauses are its `keys` parameter alone, sent in neither `textAll` nor
 * `textAny`. Its bound is O(k log n) reads for any k, the keys named (a name sent twice read as
 * one), plus a probe a clause a key and a sort of the k rows; never the kind's other keys. It
 * drives before every other keyed clause of an `AND`: at most k rows, fixed by the call.
 */
const identifiersDrivenNamed = (name: string) =>
  gSchema
    .query(name, qti)
    .params(identifiersParams)
    .rule((r, p) => {
      const { k, e } = r.vars({ k: p.keys, e: LiveEntry });
      return r
        .atom(p.keys, { identifier: k.identifier })
        .atom(LiveEntry, {
          at: e.at,
          createdAt: e.createdAt,
          identifier: k.identifier,
          kind: e.kind,
          ordinal: e.ordinal,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
        })
        .select(gSchema.eq(e.kind, p.kind))
        .select(keptAt(r, p, k.identifier))
        .project({
          at: e.at,
          createdAt: e.createdAt,
          identifier: k.identifier,
          kind: e.kind,
          ordinal: e.ordinal,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
        });
    });

/**
 * The `identifier=` driven listing, unordered: what its count reads bound.
 */
export const identifiersDrivenOf = identifiersDrivenNamed("identifiersDrivenOf");

/**
 * The title a driven filter's `title=` clause names, as its order key (`titleOrderOf` of the
 * title's UTF-8 bytes, which the caller computes, as it does for every `title` clause): any value a
 * `title` clause's may be, so a key no stored title has lists nothing, never a refused call.
 */
const titledParams = { ...filterParams, title: ListFactValue } as const;

/**
 * A kind's filtered listing driven by its `title=` clause, unordered: the live keys whose title's
 * order key is the clause's, one equality range of `LiveEntry`'s `(kind, title_order, …)` index,
 * each tested at its own key by {@link allFails} and {@link anyHolds}. A title's order key maps its
 * UTF-8 bytes one to one, so equal keys are equal titles, byte for byte (TimeBack's `title = $1`
 * under `COLLATE "C"`). Its bound is O(log n + d) reads, d the title's live keys, plus a probe a
 * clause a key and a sort of the d rows; a page in title order reads the range in its own order and
 * sorts nothing. Never the kind's other keys. The `title=` clause is its `title` parameter alone,
 * left out of `textAll`.
 */
const titledDrivenNamed = (name: string) =>
  gSchema
    .query(name, qti)
    .params(titledParams)
    .rule((r, p) => {
      const { e } = r.vars({ e: LiveEntry });
      return r
        .atom(LiveEntry, {
          at: e.at,
          createdAt: e.createdAt,
          identifier: e.identifier,
          kind: e.kind,
          ordinal: e.ordinal,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
        })
        .select(gSchema.eq(e.kind, p.kind))
        .select(gSchema.and(gSchema.eq(e.titleOrder, p.title), keptAt(r, p, e.identifier)))
        .project({
          at: e.at,
          createdAt: e.createdAt,
          identifier: e.identifier,
          kind: e.kind,
          ordinal: e.ordinal,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
        });
    });

/**
 * The `title=` driven listing, unordered: what its count reads bound.
 */
export const titledDrivenOf = titledDrivenNamed("titledDrivenOf");

/**
 * The path and value a driven filter's `metadata.<path>=` clause names: the path's keys
 * (`metaDepth` of them, joined by `.`) as a `metadata.*` clause's, and the value compared whole.
 */
const metadataParams = {
  ...filterParams,
  metaDepth: gSchema.natural,
  metaPath: MetadataPath,
  metaValue: MetadataText,
} as const;

/**
 * A kind's filtered listing driven by its `metadata.<path>=` clause, unordered: each string at the
 * path equal to the value, of any change of a key of the kind, one range of `MetadataString`'s
 * `(kind, depth, path, value_digest)` index (the value read by its digest, then compared whole),
 * joined to its key's `LiveEntry` row at that row's `metadataSeq`, so a string an earlier change
 * stated, or a withdrawn key's, drops out there; each key then tested at its own key by
 * {@link allFails} and {@link anyHolds}. It lists what the general family's `metaAll` clause of the
 * same path and value lists. A string is distinct at a key's change, so a key is listed once. Its
 * bound is O(log n + h) reads, h the strings at the path equal to the value over every change of
 * the kind's keys, plus a probe of `LiveEntry` a string, a probe a clause a key and a sort of the
 * keys; never the kind's other keys.
 */
const metadataDrivenNamed = (name: string) =>
  gSchema
    .query(name, qti)
    .params(metadataParams)
    .rule((r, p) => {
      const { s, e } = r.vars({ s: MetadataString, e: LiveEntry });
      return r
        .atom(MetadataString, {
          depth: p.metaDepth,
          identifier: s.identifier,
          kind: s.kind,
          path: p.metaPath,
          seq: s.seq,
          value: s.value,
          valueDigest: gSchema.sha256Of(p.metaValue),
        })
        .select(gSchema.eq(s.kind, p.kind))
        .atom(LiveEntry, {
          at: e.at,
          createdAt: e.createdAt,
          hasMetadata: gSchema.bool.of(true),
          identifier: s.identifier,
          kind: s.kind,
          metadataSeq: s.seq,
          ordinal: e.ordinal,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
        })
        .select(gSchema.and(gSchema.eq(s.value, p.metaValue), keptAt(r, p, s.identifier)))
        .project({
          at: e.at,
          createdAt: e.createdAt,
          identifier: s.identifier,
          kind: s.kind,
          ordinal: e.ordinal,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
        });
    });

/**
 * The `metadata.<path>=` driven listing, unordered: what its count reads bound.
 */
export const metadataDrivenOf = metadataDrivenNamed("metadataDrivenOf");

/**
 * The `metadata.<path>~` clauses a driven filter's alternatives are (one, or an `OR` of them): each
 * row a clause, its number in the caller's list (`clause`), its path's keys (`depth` of them,
 * joined by `.`) and its pattern, read blind to case (TimeBack's `like_regex … flag "i"`). The
 * heading is the general family's `metaMatchClause`, so a row moves between the two unchanged.
 *
 * V1's kind here admits `item` and `test` alone (`g.closedId(DocumentRoot, { only })`), a stimulus
 * refused at the boundary; Next has no parameter of a subset of an enumeration, so it is
 * `DocumentRoot`'s, and a stimulus, whose metadata no `~` clause lists, lists nothing.
 */
const metaPatternParams = { ...filterParams, metaDrive: gSchema.relationParam(metaMatchClause) } as const;

/**
 * A kind's filtered listing driven by its `metadata.<path>~` clause, unordered: each string at the
 * path, of any change of a key of the kind, one range of `MetadataString`'s `(kind, depth, path,
 * …)` index, its value tested by the call's pattern in the driving rule itself, joined to its key's
 * `LiveEntry` row at that row's `metadataSeq`, so a string an earlier change stated, or a withdrawn
 * key's, drops out there; each key then tested at its own key by {@link allFails} and
 * {@link anyHolds}, and listed once however many of its strings match. A key whose metadata holds
 * no string at the path is never read. Its bound is O(log n + p), p the strings at the path over
 * every change of the kind's keys, each tested in time linear in its bytes, plus a probe of
 * `LiveEntry` a matching string, a probe a clause a key and a sort of the keys; never the kind's
 * other keys.
 */
const metaPatternDrivenNamed = (name: string) =>
  gSchema
    .query(name, qti)
    .params(metaPatternParams)
    .rule((r, p) => {
      const { d, s, e } = r.vars({ d: p.metaDrive, s: MetadataString, e: LiveEntry });
      return r
        .atom(p.metaDrive, { depth: d.depth, path: d.path, pattern: d.pattern })
        .atom(MetadataString, {
          depth: d.depth,
          identifier: s.identifier,
          kind: s.kind,
          path: d.path,
          seq: s.seq,
          value: s.value,
        })
        .select(gSchema.eq(s.kind, p.kind))
        .atom(LiveEntry, {
          at: e.at,
          createdAt: e.createdAt,
          hasMetadata: gSchema.bool.of(true),
          identifier: s.identifier,
          kind: s.kind,
          metadataSeq: s.seq,
          ordinal: e.ordinal,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
        })
        .select(gSchema.and(gSchema.matches(s.value, d.pattern), keptAt(r, p, s.identifier)))
        .project({
          at: e.at,
          createdAt: e.createdAt,
          identifier: s.identifier,
          kind: s.kind,
          ordinal: e.ordinal,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
        });
    });

/**
 * The `metadata.<path>~` driven listing, unordered: what its count reads bound.
 */
export const metaPatternDrivenOf = metaPatternDrivenNamed("metaPatternDrivenOf");

/**
 * A filtered list's `total` driven by no clause: the count of the keys it lists.
 */
export const filterCountOf = gSchema
  .query("filterCountOf", qti)
  .params(filterParams)
  .rule((r, p) => {
    const listed = keptOf(p);
    const { m } = r.vars({ m: listed });
    return r.atom(listed, { identifier: m.identifier }).project({ found: r.count() });
  });

/**
 * A filtered list's `total` driven by an `updatedAt` range.
 */
export const filterUpdatedInCountOf = gSchema
  .query("filterUpdatedInCountOf", qti)
  .params(rangeParams)
  .rule((r, p) => {
    const listed = updatedInDrivenOf.bind({
      ...clausesOf(p),
      kind: p.kind,
      from: p.from,
      before: p.before,
    });
    const { m } = r.vars({ m: listed });
    return r
      .atom(listed, {
        at: m.at,
        createdAt: m.createdAt,
        identifier: m.identifier,
        kind: m.kind,
        ordinal: m.ordinal,
        titleOrder: m.titleOrder,
        updatedAt: m.updatedAt,
      })
      .project({ found: r.count() });
  });

/**
 * A filtered list's `total` driven by a `createdAt` range.
 */
export const filterCreatedInCountOf = gSchema
  .query("filterCreatedInCountOf", qti)
  .params(rangeParams)
  .rule((r, p) => {
    const listed = createdInDrivenOf.bind({
      ...clausesOf(p),
      kind: p.kind,
      from: p.from,
      before: p.before,
    });
    const { m } = r.vars({ m: listed });
    return r
      .atom(listed, {
        at: m.at,
        createdAt: m.createdAt,
        identifier: m.identifier,
        kind: m.kind,
        ordinal: m.ordinal,
        titleOrder: m.titleOrder,
        updatedAt: m.updatedAt,
      })
      .project({ found: r.count() });
  });

/**
 * A filtered list's `total` driven by a `search=` clause: the term's live items the other clauses
 * keep.
 */
export const filterPromptCountOf = gSchema
  .query("filterPromptCountOf", qti)
  .params(promptParams)
  .rule((r, p) => {
    const listed = promptDrivenOf.bind({ ...clausesOf(p), kind: p.kind, term: p.term });
    const { m } = r.vars({ m: listed });
    return r
      .atom(listed, {
        at: m.at,
        createdAt: m.createdAt,
        identifier: m.identifier,
        kind: m.kind,
        ordinal: m.ordinal,
        titleOrder: m.titleOrder,
        updatedAt: m.updatedAt,
      })
      .project({ found: r.count() });
  });

/**
 * A filtered list's `total` driven by its `owner=` and `updatedAt>=` clauses.
 */
export const filterOwnerSinceCountOf = gSchema
  .query("filterOwnerSinceCountOf", qti)
  .params(ownerSinceParams)
  .rule((r, p) => {
    const listed = ownerSinceDrivenOf.bind({
      ...clausesOf(p),
      kind: p.kind,
      owner: p.owner,
      since: p.since,
    });
    const { m } = r.vars({ m: listed });
    return r
      .atom(listed, {
        at: m.at,
        createdAt: m.createdAt,
        identifier: m.identifier,
        kind: m.kind,
        ordinal: m.ordinal,
        titleOrder: m.titleOrder,
        updatedAt: m.updatedAt,
      })
      .project({ found: r.count() });
  });

/**
 * A filtered list's `total` driven by its `owner=` clause.
 */
export const filterOwnerCountOf = gSchema
  .query("filterOwnerCountOf", qti)
  .params(ownerParams)
  .rule((r, p) => {
    const listed = ownerDrivenOf.bind({ ...clausesOf(p), kind: p.kind, owner: p.owner });
    const { m } = r.vars({ m: listed });
    return r
      .atom(listed, {
        at: m.at,
        createdAt: m.createdAt,
        identifier: m.identifier,
        kind: m.kind,
        ordinal: m.ordinal,
        titleOrder: m.titleOrder,
        updatedAt: m.updatedAt,
      })
      .project({ found: r.count() });
  });

/**
 * A filtered list's `total` driven by a test facet its items require.
 */
export const filterItemFacetCountOf = gSchema
  .query("filterItemFacetCountOf", qti)
  .params(itemFacetParams)
  .rule((r, p) => {
    const listed = itemFacetDrivenOf.bind({
      ...clausesOf(p),
      kind: p.kind,
      facet: p.facet,
      value: p.value,
    });
    const { m } = r.vars({ m: listed });
    return r
      .atom(listed, {
        at: m.at,
        createdAt: m.createdAt,
        identifier: m.identifier,
        kind: m.kind,
        ordinal: m.ordinal,
        titleOrder: m.titleOrder,
        updatedAt: m.updatedAt,
      })
      .project({ found: r.count() });
  });

/**
 * A filtered list's `total` driven by the keys its `identifier=` clauses name.
 */
export const filterIdentifiersCountOf = gSchema
  .query("filterIdentifiersCountOf", qti)
  .params(identifiersParams)
  .rule((r, p) => {
    const listed = identifiersDrivenOf.bind({ ...clausesOf(p), kind: p.kind, keys: p.keys });
    const { m } = r.vars({ m: listed });
    return r
      .atom(listed, {
        at: m.at,
        createdAt: m.createdAt,
        identifier: m.identifier,
        kind: m.kind,
        ordinal: m.ordinal,
        titleOrder: m.titleOrder,
        updatedAt: m.updatedAt,
      })
      .project({ found: r.count() });
  });

/**
 * A filtered list's `total` driven by its `title=` clause.
 */
export const filterTitledCountOf = gSchema
  .query("filterTitledCountOf", qti)
  .params(titledParams)
  .rule((r, p) => {
    const listed = titledDrivenOf.bind({ ...clausesOf(p), kind: p.kind, title: p.title });
    const { m } = r.vars({ m: listed });
    return r
      .atom(listed, {
        at: m.at,
        createdAt: m.createdAt,
        identifier: m.identifier,
        kind: m.kind,
        ordinal: m.ordinal,
        titleOrder: m.titleOrder,
        updatedAt: m.updatedAt,
      })
      .project({ found: r.count() });
  });

/**
 * A filtered list's `total` driven by its `metadata.<path>=` clause.
 */
export const filterMetadataCountOf = gSchema
  .query("filterMetadataCountOf", qti)
  .params(metadataParams)
  .rule((r, p) => {
    const listed = metadataDrivenOf.bind({
      ...clausesOf(p),
      kind: p.kind,
      metaDepth: p.metaDepth,
      metaPath: p.metaPath,
      metaValue: p.metaValue,
    });
    const { m } = r.vars({ m: listed });
    return r
      .atom(listed, {
        at: m.at,
        createdAt: m.createdAt,
        identifier: m.identifier,
        kind: m.kind,
        ordinal: m.ordinal,
        titleOrder: m.titleOrder,
        updatedAt: m.updatedAt,
      })
      .project({ found: r.count() });
  });

/**
 * A filtered list's `total` driven by its `metadata.<path>~` clause.
 */
export const filterMetaPatternCountOf = gSchema
  .query("filterMetaPatternCountOf", qti)
  .params(metaPatternParams)
  .rule((r, p) => {
    const listed = metaPatternDrivenOf.bind({
      ...clausesOf(p),
      kind: p.kind,
      metaDrive: p.metaDrive,
    });
    const { m } = r.vars({ m: listed });
    return r
      .atom(listed, {
        at: m.at,
        createdAt: m.createdAt,
        identifier: m.identifier,
        kind: m.kind,
        ordinal: m.ordinal,
        titleOrder: m.titleOrder,
        updatedAt: m.updatedAt,
      })
      .project({ found: r.count() });
  });

/**
 * A filtered list driven by the keys its `identifier=` clauses name, in createdAt order, ascending.
 */
export const filterIdentifiersCreatedAtAsc = identifiersDrivenNamed(
  "filterIdentifiersCreatedAtAsc",
).page(sortedBy("createdAt", "asc"), gSchema.keyset);
/**
 * A filtered list driven by the keys its `identifier=` clauses name, in createdAt order,
 * descending.
 */
export const filterIdentifiersCreatedAtDesc = identifiersDrivenNamed(
  "filterIdentifiersCreatedAtDesc",
).page(sortedBy("createdAt", "desc"), gSchema.keyset);
/**
 * A filtered list driven by the keys its `identifier=` clauses name, in identifier order,
 * ascending.
 */
export const filterIdentifiersIdentifierAsc = identifiersDrivenNamed(
  "filterIdentifiersIdentifierAsc",
).page(identifierSortedBy("asc"), gSchema.keyset);
/**
 * A filtered list driven by the keys its `identifier=` clauses name, in identifier order,
 * descending.
 */
export const filterIdentifiersIdentifierDesc = identifiersDrivenNamed(
  "filterIdentifiersIdentifierDesc",
).page(identifierSortedBy("desc"), gSchema.keyset);
/**
 * A filtered list driven by the keys its `identifier=` clauses name, in title order, ascending.
 */
export const filterIdentifiersTitleAsc = identifiersDrivenNamed("filterIdentifiersTitleAsc").page(
  sortedBy("titleOrder", "asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by the keys its `identifier=` clauses name, in title order, descending.
 */
export const filterIdentifiersTitleDesc = identifiersDrivenNamed("filterIdentifiersTitleDesc").page(
  sortedBy("titleOrder", "desc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by the keys its `identifier=` clauses name, in updatedAt order, ascending.
 */
export const filterIdentifiersUpdatedAtAsc = identifiersDrivenNamed(
  "filterIdentifiersUpdatedAtAsc",
).page(sortedBy("updatedAt", "asc"), gSchema.keyset);
/**
 * A filtered list driven by the keys its `identifier=` clauses name, in updatedAt order,
 * descending.
 */
export const filterIdentifiersUpdatedAtDesc = identifiersDrivenNamed(
  "filterIdentifiersUpdatedAtDesc",
).page(sortedBy("updatedAt", "desc"), gSchema.keyset);
/**
 * A filtered list driven by no clause, the general walk, in createdAt order, ascending.
 */
export const filterCreatedAtAsc = filteredOf("filterCreatedAtAsc").page(
  sortedBy("createdAt", "asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by no clause, the general walk, in createdAt order, descending.
 */
export const filterCreatedAtDesc = filteredOf("filterCreatedAtDesc").page(
  sortedBy("createdAt", "desc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by no clause, the general walk, in identifier order, ascending.
 */
export const filterIdentifierAsc = filteredOf("filterIdentifierAsc").page(
  identifierSortedBy("asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by no clause, the general walk, in identifier order, descending.
 */
export const filterIdentifierDesc = filteredOf("filterIdentifierDesc").page(
  identifierSortedBy("desc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by no clause, the general walk, in title order, ascending.
 */
export const filterTitleAsc = filteredOf("filterTitleAsc").page(
  sortedBy("titleOrder", "asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by no clause, the general walk, in title order, descending.
 */
export const filterTitleDesc = filteredOf("filterTitleDesc").page(
  sortedBy("titleOrder", "desc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by no clause, the general walk, in updatedAt order, ascending.
 */
export const filterUpdatedAtAsc = filteredOf("filterUpdatedAtAsc").page(
  sortedBy("updatedAt", "asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by no clause, the general walk, in updatedAt order, descending.
 */
export const filterUpdatedAtDesc = filteredOf("filterUpdatedAtDesc").page(
  sortedBy("updatedAt", "desc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by a `createdAt` range, in createdAt order, ascending.
 */
export const filterCreatedInCreatedAtAsc = rangeDrivenNamed(
  "filterCreatedInCreatedAtAsc",
  "createdAt",
).page(sortedBy("createdAt", "asc"), gSchema.keyset);
/**
 * A filtered list driven by a `createdAt` range, in createdAt order, descending.
 */
export const filterCreatedInCreatedAtDesc = rangeDrivenNamed(
  "filterCreatedInCreatedAtDesc",
  "createdAt",
).page(sortedBy("createdAt", "desc"), gSchema.keyset);
/**
 * A filtered list driven by a `createdAt` range, in identifier order, ascending.
 */
export const filterCreatedInIdentifierAsc = rangeDrivenNamed(
  "filterCreatedInIdentifierAsc",
  "createdAt",
).page(identifierSortedBy("asc"), gSchema.keyset);
/**
 * A filtered list driven by a `createdAt` range, in identifier order, descending.
 */
export const filterCreatedInIdentifierDesc = rangeDrivenNamed(
  "filterCreatedInIdentifierDesc",
  "createdAt",
).page(identifierSortedBy("desc"), gSchema.keyset);
/**
 * A filtered list driven by a `createdAt` range, in title order, ascending.
 */
export const filterCreatedInTitleAsc = rangeDrivenNamed(
  "filterCreatedInTitleAsc",
  "createdAt",
).page(sortedBy("titleOrder", "asc"), gSchema.keyset);
/**
 * A filtered list driven by a `createdAt` range, in title order, descending.
 */
export const filterCreatedInTitleDesc = rangeDrivenNamed(
  "filterCreatedInTitleDesc",
  "createdAt",
).page(sortedBy("titleOrder", "desc"), gSchema.keyset);
/**
 * A filtered list driven by a `createdAt` range, in updatedAt order, ascending.
 */
export const filterCreatedInUpdatedAtAsc = rangeDrivenNamed(
  "filterCreatedInUpdatedAtAsc",
  "createdAt",
).page(sortedBy("updatedAt", "asc"), gSchema.keyset);
/**
 * A filtered list driven by a `createdAt` range, in updatedAt order, descending.
 */
export const filterCreatedInUpdatedAtDesc = rangeDrivenNamed(
  "filterCreatedInUpdatedAtDesc",
  "createdAt",
).page(sortedBy("updatedAt", "desc"), gSchema.keyset);
/**
 * A filtered list driven by an `updatedAt` range, in createdAt order, ascending.
 */
export const filterUpdatedInCreatedAtAsc = rangeDrivenNamed(
  "filterUpdatedInCreatedAtAsc",
  "updatedAt",
).page(sortedBy("createdAt", "asc"), gSchema.keyset);
/**
 * A filtered list driven by an `updatedAt` range, in createdAt order, descending.
 */
export const filterUpdatedInCreatedAtDesc = rangeDrivenNamed(
  "filterUpdatedInCreatedAtDesc",
  "updatedAt",
).page(sortedBy("createdAt", "desc"), gSchema.keyset);
/**
 * A filtered list driven by an `updatedAt` range, in identifier order, ascending.
 */
export const filterUpdatedInIdentifierAsc = rangeDrivenNamed(
  "filterUpdatedInIdentifierAsc",
  "updatedAt",
).page(identifierSortedBy("asc"), gSchema.keyset);
/**
 * A filtered list driven by an `updatedAt` range, in identifier order, descending.
 */
export const filterUpdatedInIdentifierDesc = rangeDrivenNamed(
  "filterUpdatedInIdentifierDesc",
  "updatedAt",
).page(identifierSortedBy("desc"), gSchema.keyset);
/**
 * A filtered list driven by an `updatedAt` range, in title order, ascending.
 */
export const filterUpdatedInTitleAsc = rangeDrivenNamed(
  "filterUpdatedInTitleAsc",
  "updatedAt",
).page(sortedBy("titleOrder", "asc"), gSchema.keyset);
/**
 * A filtered list driven by an `updatedAt` range, in title order, descending.
 */
export const filterUpdatedInTitleDesc = rangeDrivenNamed(
  "filterUpdatedInTitleDesc",
  "updatedAt",
).page(sortedBy("titleOrder", "desc"), gSchema.keyset);
/**
 * A filtered list driven by an `updatedAt` range, in updatedAt order, ascending.
 */
export const filterUpdatedInUpdatedAtAsc = rangeDrivenNamed(
  "filterUpdatedInUpdatedAtAsc",
  "updatedAt",
).page(sortedBy("updatedAt", "asc"), gSchema.keyset);
/**
 * A filtered list driven by an `updatedAt` range, in updatedAt order, descending.
 */
export const filterUpdatedInUpdatedAtDesc = rangeDrivenNamed(
  "filterUpdatedInUpdatedAtDesc",
  "updatedAt",
).page(sortedBy("updatedAt", "desc"), gSchema.keyset);
/**
 * A filtered list driven by a test facet its items require, in createdAt order, ascending.
 */
export const filterItemFacetCreatedAtAsc = itemFacetDrivenNamed("filterItemFacetCreatedAtAsc").page(
  sortedBy("createdAt", "asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by a test facet its items require, in createdAt order, descending.
 */
export const filterItemFacetCreatedAtDesc = itemFacetDrivenNamed(
  "filterItemFacetCreatedAtDesc",
).page(sortedBy("createdAt", "desc"), gSchema.keyset);
/**
 * A filtered list driven by a test facet its items require, in identifier order, ascending.
 */
export const filterItemFacetIdentifierAsc = itemFacetDrivenNamed(
  "filterItemFacetIdentifierAsc",
).page(identifierSortedBy("asc"), gSchema.keyset);
/**
 * A filtered list driven by a test facet its items require, in identifier order, descending.
 */
export const filterItemFacetIdentifierDesc = itemFacetDrivenNamed(
  "filterItemFacetIdentifierDesc",
).page(identifierSortedBy("desc"), gSchema.keyset);
/**
 * A filtered list driven by a test facet its items require, in title order, ascending.
 */
export const filterItemFacetTitleAsc = itemFacetDrivenNamed("filterItemFacetTitleAsc").page(
  sortedBy("titleOrder", "asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by a test facet its items require, in title order, descending.
 */
export const filterItemFacetTitleDesc = itemFacetDrivenNamed("filterItemFacetTitleDesc").page(
  sortedBy("titleOrder", "desc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by a test facet its items require, in updatedAt order, ascending.
 */
export const filterItemFacetUpdatedAtAsc = itemFacetDrivenNamed("filterItemFacetUpdatedAtAsc").page(
  sortedBy("updatedAt", "asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by a test facet its items require, in updatedAt order, descending.
 */
export const filterItemFacetUpdatedAtDesc = itemFacetDrivenNamed(
  "filterItemFacetUpdatedAtDesc",
).page(sortedBy("updatedAt", "desc"), gSchema.keyset);
/**
 * A filtered list driven by its `metadata.<path>~` clauses, in createdAt order, ascending.
 */
export const filterMetaPatternCreatedAtAsc = metaPatternDrivenNamed(
  "filterMetaPatternCreatedAtAsc",
).page(sortedBy("createdAt", "asc"), gSchema.keyset);
/**
 * A filtered list driven by its `metadata.<path>~` clauses, in createdAt order, descending.
 */
export const filterMetaPatternCreatedAtDesc = metaPatternDrivenNamed(
  "filterMetaPatternCreatedAtDesc",
).page(sortedBy("createdAt", "desc"), gSchema.keyset);
/**
 * A filtered list driven by its `metadata.<path>~` clauses, in identifier order, ascending.
 */
export const filterMetaPatternIdentifierAsc = metaPatternDrivenNamed(
  "filterMetaPatternIdentifierAsc",
).page(identifierSortedBy("asc"), gSchema.keyset);
/**
 * A filtered list driven by its `metadata.<path>~` clauses, in identifier order, descending.
 */
export const filterMetaPatternIdentifierDesc = metaPatternDrivenNamed(
  "filterMetaPatternIdentifierDesc",
).page(identifierSortedBy("desc"), gSchema.keyset);
/**
 * A filtered list driven by its `metadata.<path>~` clauses, in title order, ascending.
 */
export const filterMetaPatternTitleAsc = metaPatternDrivenNamed("filterMetaPatternTitleAsc").page(
  sortedBy("titleOrder", "asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `metadata.<path>~` clauses, in title order, descending.
 */
export const filterMetaPatternTitleDesc = metaPatternDrivenNamed("filterMetaPatternTitleDesc").page(
  sortedBy("titleOrder", "desc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `metadata.<path>~` clauses, in updatedAt order, ascending.
 */
export const filterMetaPatternUpdatedAtAsc = metaPatternDrivenNamed(
  "filterMetaPatternUpdatedAtAsc",
).page(sortedBy("updatedAt", "asc"), gSchema.keyset);
/**
 * A filtered list driven by its `metadata.<path>~` clauses, in updatedAt order, descending.
 */
export const filterMetaPatternUpdatedAtDesc = metaPatternDrivenNamed(
  "filterMetaPatternUpdatedAtDesc",
).page(sortedBy("updatedAt", "desc"), gSchema.keyset);
/**
 * A filtered list driven by its `metadata.<path>=` clause, in createdAt order, ascending.
 */
export const filterMetadataCreatedAtAsc = metadataDrivenNamed("filterMetadataCreatedAtAsc").page(
  sortedBy("createdAt", "asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `metadata.<path>=` clause, in createdAt order, descending.
 */
export const filterMetadataCreatedAtDesc = metadataDrivenNamed("filterMetadataCreatedAtDesc").page(
  sortedBy("createdAt", "desc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `metadata.<path>=` clause, in identifier order, ascending.
 */
export const filterMetadataIdentifierAsc = metadataDrivenNamed("filterMetadataIdentifierAsc").page(
  identifierSortedBy("asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `metadata.<path>=` clause, in identifier order, descending.
 */
export const filterMetadataIdentifierDesc = metadataDrivenNamed(
  "filterMetadataIdentifierDesc",
).page(identifierSortedBy("desc"), gSchema.keyset);
/**
 * A filtered list driven by its `metadata.<path>=` clause, in title order, ascending.
 */
export const filterMetadataTitleAsc = metadataDrivenNamed("filterMetadataTitleAsc").page(
  sortedBy("titleOrder", "asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `metadata.<path>=` clause, in title order, descending.
 */
export const filterMetadataTitleDesc = metadataDrivenNamed("filterMetadataTitleDesc").page(
  sortedBy("titleOrder", "desc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `metadata.<path>=` clause, in updatedAt order, ascending.
 */
export const filterMetadataUpdatedAtAsc = metadataDrivenNamed("filterMetadataUpdatedAtAsc").page(
  sortedBy("updatedAt", "asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `metadata.<path>=` clause, in updatedAt order, descending.
 */
export const filterMetadataUpdatedAtDesc = metadataDrivenNamed("filterMetadataUpdatedAtDesc").page(
  sortedBy("updatedAt", "desc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `owner=` clause, in createdAt order, ascending.
 */
export const filterOwnerCreatedAtAsc = ownerDrivenNamed("filterOwnerCreatedAtAsc").page(
  sortedBy("createdAt", "asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `owner=` clause, in createdAt order, descending.
 */
export const filterOwnerCreatedAtDesc = ownerDrivenNamed("filterOwnerCreatedAtDesc").page(
  sortedBy("createdAt", "desc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `owner=` clause, in identifier order, ascending.
 */
export const filterOwnerIdentifierAsc = ownerDrivenNamed("filterOwnerIdentifierAsc").page(
  identifierSortedBy("asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `owner=` clause, in identifier order, descending.
 */
export const filterOwnerIdentifierDesc = ownerDrivenNamed("filterOwnerIdentifierDesc").page(
  identifierSortedBy("desc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `owner=` clause, in title order, ascending.
 */
export const filterOwnerTitleAsc = ownerDrivenNamed("filterOwnerTitleAsc").page(
  sortedBy("titleOrder", "asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `owner=` clause, in title order, descending.
 */
export const filterOwnerTitleDesc = ownerDrivenNamed("filterOwnerTitleDesc").page(
  sortedBy("titleOrder", "desc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `owner=` clause, in updatedAt order, ascending.
 */
export const filterOwnerUpdatedAtAsc = ownerDrivenNamed("filterOwnerUpdatedAtAsc").page(
  sortedBy("updatedAt", "asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `owner=` clause, in updatedAt order, descending.
 */
export const filterOwnerUpdatedAtDesc = ownerDrivenNamed("filterOwnerUpdatedAtDesc").page(
  sortedBy("updatedAt", "desc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `owner=` and `updatedAt>=` clauses, in createdAt order, ascending.
 */
export const filterOwnerSinceCreatedAtAsc = ownerSinceDrivenNamed(
  "filterOwnerSinceCreatedAtAsc",
).page(sortedBy("createdAt", "asc"), gSchema.keyset);
/**
 * A filtered list driven by its `owner=` and `updatedAt>=` clauses, in createdAt order, descending.
 */
export const filterOwnerSinceCreatedAtDesc = ownerSinceDrivenNamed(
  "filterOwnerSinceCreatedAtDesc",
).page(sortedBy("createdAt", "desc"), gSchema.keyset);
/**
 * A filtered list driven by its `owner=` and `updatedAt>=` clauses, in identifier order, ascending.
 */
export const filterOwnerSinceIdentifierAsc = ownerSinceDrivenNamed(
  "filterOwnerSinceIdentifierAsc",
).page(identifierSortedBy("asc"), gSchema.keyset);
/**
 * A filtered list driven by its `owner=` and `updatedAt>=` clauses, in identifier order,
 * descending.
 */
export const filterOwnerSinceIdentifierDesc = ownerSinceDrivenNamed(
  "filterOwnerSinceIdentifierDesc",
).page(identifierSortedBy("desc"), gSchema.keyset);
/**
 * A filtered list driven by its `owner=` and `updatedAt>=` clauses, in title order, ascending.
 */
export const filterOwnerSinceTitleAsc = ownerSinceDrivenNamed("filterOwnerSinceTitleAsc").page(
  sortedBy("titleOrder", "asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `owner=` and `updatedAt>=` clauses, in title order, descending.
 */
export const filterOwnerSinceTitleDesc = ownerSinceDrivenNamed("filterOwnerSinceTitleDesc").page(
  sortedBy("titleOrder", "desc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by a `search=` clause, in createdAt order, ascending.
 */
export const filterPromptCreatedAtAsc = promptDrivenNamed("filterPromptCreatedAtAsc").page(
  sortedBy("createdAt", "asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by a `search=` clause, in createdAt order, descending.
 */
export const filterPromptCreatedAtDesc = promptDrivenNamed("filterPromptCreatedAtDesc").page(
  sortedBy("createdAt", "desc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by a `search=` clause, in identifier order, ascending.
 */
export const filterPromptIdentifierAsc = promptDrivenNamed("filterPromptIdentifierAsc").page(
  identifierSortedBy("asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by a `search=` clause, in identifier order, descending.
 */
export const filterPromptIdentifierDesc = promptDrivenNamed("filterPromptIdentifierDesc").page(
  identifierSortedBy("desc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by a `search=` clause, in title order, ascending.
 */
export const filterPromptTitleAsc = promptDrivenNamed("filterPromptTitleAsc").page(
  sortedBy("titleOrder", "asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by a `search=` clause, in title order, descending.
 */
export const filterPromptTitleDesc = promptDrivenNamed("filterPromptTitleDesc").page(
  sortedBy("titleOrder", "desc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by a `search=` clause, in updatedAt order, ascending.
 */
export const filterPromptUpdatedAtAsc = promptDrivenNamed("filterPromptUpdatedAtAsc").page(
  sortedBy("updatedAt", "asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by a `search=` clause, in updatedAt order, descending.
 */
export const filterPromptUpdatedAtDesc = promptDrivenNamed("filterPromptUpdatedAtDesc").page(
  sortedBy("updatedAt", "desc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `title=` clause, in createdAt order, ascending.
 */
export const filterTitledCreatedAtAsc = titledDrivenNamed("filterTitledCreatedAtAsc").page(
  sortedBy("createdAt", "asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `title=` clause, in createdAt order, descending.
 */
export const filterTitledCreatedAtDesc = titledDrivenNamed("filterTitledCreatedAtDesc").page(
  sortedBy("createdAt", "desc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `title=` clause, in identifier order, ascending.
 */
export const filterTitledIdentifierAsc = titledDrivenNamed("filterTitledIdentifierAsc").page(
  identifierSortedBy("asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `title=` clause, in identifier order, descending.
 */
export const filterTitledIdentifierDesc = titledDrivenNamed("filterTitledIdentifierDesc").page(
  identifierSortedBy("desc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `title=` clause, in title order, ascending.
 */
export const filterTitledTitleAsc = titledDrivenNamed("filterTitledTitleAsc").page(
  sortedBy("titleOrder", "asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `title=` clause, in title order, descending.
 */
export const filterTitledTitleDesc = titledDrivenNamed("filterTitledTitleDesc").page(
  sortedBy("titleOrder", "desc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `title=` clause, in updatedAt order, ascending.
 */
export const filterTitledUpdatedAtAsc = titledDrivenNamed("filterTitledUpdatedAtAsc").page(
  sortedBy("updatedAt", "asc"),
  gSchema.keyset,
);
/**
 * A filtered list driven by its `title=` clause, in updatedAt order, descending.
 */
export const filterTitledUpdatedAtDesc = titledDrivenNamed("filterTitledUpdatedAtDesc").page(
  sortedBy("updatedAt", "desc"),
  gSchema.keyset,
);

/**
 * The filtered lists whose cost the call's input bounds, the reader's: the keys a filter of
 * `identifier=` clauses names (`filterIdentifiers*`), every sort a keyed window, and their count,
 * O(k log n) reads for the k keys named and a probe a clause a key, never the kind's other keys. A
 * page's replies are its kind's `itemRepliesOf`, `stimulusRepliesOf` or `testRepliesOf`.
 */
export const filterPageMembers = [
  filterIdentifiersCountOf,
  filterIdentifiersCreatedAtAsc,
  filterIdentifiersCreatedAtDesc,
  filterIdentifiersIdentifierAsc,
  filterIdentifiersIdentifierDesc,
  filterIdentifiersTitleAsc,
  filterIdentifiersTitleDesc,
  filterIdentifiersUpdatedAtAsc,
  filterIdentifiersUpdatedAtDesc,
] as const;

/**
 * The filtered lists whose cost the store's data bounds, not the call's input, the scan login's:
 * every sort of the unfiltered lists, each a keyed window, and their count, driven by no clause
 * (`filter*`, a walk of the kind's live keys, each tested), by a `title=` clause (`filterTitled*`),
 * by an `owner=` clause the filter requires (`filterOwner*`), by it and an `updatedAt>=` clause
 * beside it (`filterOwnerSince*`), by an item's test facet (`filterItemFacet*`), by a
 * `metadata.<path>=` clause (`filterMetadata*`), by `metadata.<path>~` clauses
 * (`filterMetaPattern*`), by an `updatedAt` or `createdAt` range (`filterUpdatedIn*`,
 * `filterCreatedIn*`), or by an items' `search=` term (`filterPrompt*`); each count reads every key
 * the filter admits, at worst the kind's live keys.
 *
 * PENDING(N-BIND: a bound query's relation parameter bound to a query): v1's `filterFacet*`, driven
 * by one equality facet ({@link LiveFacet}), tested each walked row's own text against the required
 * `~` clauses of the key's identifier or title, and the key against `matching` bound with those
 * clauses' rows read through a query (v1 `keyedMatchRows.bind({ rows })`, the clauses some row of
 * which reads another field). Next binds a relation parameter only to a relation parameter
 * (`g.BindArgs`), so `matching`'s `matchAll` cannot read the keyed rows of the call's own; the
 * family is not served until it can.
 */
export const filterScanMembers = [
  filterCountOf,
  filterCreatedAtAsc,
  filterCreatedAtDesc,
  filterCreatedInCountOf,
  filterCreatedInCreatedAtAsc,
  filterCreatedInCreatedAtDesc,
  filterCreatedInIdentifierAsc,
  filterCreatedInIdentifierDesc,
  filterCreatedInTitleAsc,
  filterCreatedInTitleDesc,
  filterCreatedInUpdatedAtAsc,
  filterCreatedInUpdatedAtDesc,
  filterIdentifierAsc,
  filterIdentifierDesc,
  filterItemFacetCountOf,
  filterItemFacetCreatedAtAsc,
  filterItemFacetCreatedAtDesc,
  filterItemFacetIdentifierAsc,
  filterItemFacetIdentifierDesc,
  filterItemFacetTitleAsc,
  filterItemFacetTitleDesc,
  filterItemFacetUpdatedAtAsc,
  filterItemFacetUpdatedAtDesc,
  filterMetaPatternCountOf,
  filterMetaPatternCreatedAtAsc,
  filterMetaPatternCreatedAtDesc,
  filterMetaPatternIdentifierAsc,
  filterMetaPatternIdentifierDesc,
  filterMetaPatternTitleAsc,
  filterMetaPatternTitleDesc,
  filterMetaPatternUpdatedAtAsc,
  filterMetaPatternUpdatedAtDesc,
  filterMetadataCountOf,
  filterMetadataCreatedAtAsc,
  filterMetadataCreatedAtDesc,
  filterMetadataIdentifierAsc,
  filterMetadataIdentifierDesc,
  filterMetadataTitleAsc,
  filterMetadataTitleDesc,
  filterMetadataUpdatedAtAsc,
  filterMetadataUpdatedAtDesc,
  filterOwnerCountOf,
  filterOwnerCreatedAtAsc,
  filterOwnerCreatedAtDesc,
  filterOwnerIdentifierAsc,
  filterOwnerIdentifierDesc,
  filterOwnerSinceCountOf,
  filterOwnerSinceCreatedAtAsc,
  filterOwnerSinceCreatedAtDesc,
  filterOwnerSinceIdentifierAsc,
  filterOwnerSinceIdentifierDesc,
  filterOwnerSinceTitleAsc,
  filterOwnerSinceTitleDesc,
  filterOwnerTitleAsc,
  filterOwnerTitleDesc,
  filterOwnerUpdatedAtAsc,
  filterOwnerUpdatedAtDesc,
  filterPromptCountOf,
  filterPromptCreatedAtAsc,
  filterPromptCreatedAtDesc,
  filterPromptIdentifierAsc,
  filterPromptIdentifierDesc,
  filterPromptTitleAsc,
  filterPromptTitleDesc,
  filterPromptUpdatedAtAsc,
  filterPromptUpdatedAtDesc,
  filterTitleAsc,
  filterTitleDesc,
  filterTitledCountOf,
  filterTitledCreatedAtAsc,
  filterTitledCreatedAtDesc,
  filterTitledIdentifierAsc,
  filterTitledIdentifierDesc,
  filterTitledTitleAsc,
  filterTitledTitleDesc,
  filterTitledUpdatedAtAsc,
  filterTitledUpdatedAtDesc,
  filterUpdatedAtAsc,
  filterUpdatedAtDesc,
  filterUpdatedInCountOf,
  filterUpdatedInCreatedAtAsc,
  filterUpdatedInCreatedAtDesc,
  filterUpdatedInIdentifierAsc,
  filterUpdatedInIdentifierDesc,
  filterUpdatedInTitleAsc,
  filterUpdatedInTitleDesc,
  filterUpdatedInUpdatedAtAsc,
  filterUpdatedInUpdatedAtDesc,
] as const;
