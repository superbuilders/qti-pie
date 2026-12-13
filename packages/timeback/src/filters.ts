/**
 * The filters of TimeBack's lists (lane TIMEBACK-PERF, L1b): `filter=`'s clauses and the facets of
 * `/api/assessment-items` and `/assessment-tests`, over each live key of a kind and the list facts
 * its writers state (`#timeback/list-facts.ts`). Clauses arrive as relation parameters, split by
 * the type of what they compare and by polarity: a positive clause (`=`, `<`, `<=`, `>`, `>=`)
 * holds where some value of its field does, so an absent value never; a `!=` clause holds where no
 * value of its field equals its bound, so an absent value always (TimeBack's `IS DISTINCT FROM`,
 * and its lax jsonpath's `NOT exists`). The caller puts every clause of an `AND` filter, and every
 * facet, among the clauses that must all hold (`…All`), and every clause of an `OR` filter among
 * those of which one must (`…Any`): a key is listed where no required clause fails, and some
 * alternative holds or none was sent. Parsing, every 400, and the bounds' forms (`titleOrderOf` of
 * a title, a time's microseconds, a count's negative bound folded) are the caller's.
 *
 * A `query=` beside a filter is one required `~` clause (`matchAll`) of two rows sharing one clause
 * number, `{ field: "identifier", pattern: q }` and `{ field: "title", pattern: q }`, so a key
 * fails it only where neither matches: upstream's `lower(title) ~* q OR lower(identifier) ~* q` for
 * tests and stimuli, and for items, whose `query=` upstream reads as a case-blind substring of
 * either, `q` the term's literal pattern, each ASCII punctuation character escaped. It is required
 * whatever the filter's junction, so it binds in every family's {@link allFails} and never drives a
 * page; a `query=` alone is the pattern search's and the items' search's.
 *
 * A page is driven (lanes FILTER-KEYED, FILTER-F, ITEM-FACET): it reads the keys one clause the
 * filter requires admits, by that clause's index, and tests each such key at its own key
 * ({@link keptOf}, the one composition point), never the kind. Each driver is its own family of
 * members, so no statement reads another driver's rows:
 *
 * - The keys a filter of `identifier=` clauses names (`filterIdentifiers*`): one `LiveEntry` probe a
 *   name, O(k log n);
 * - A `title=` clause's (`filterTitled*`): one equality range of `LiveEntry`'s `(kind, title_order)`
 *   indexes, O(log n + d), d the title's live keys;
 * - An `owner=` clause's (`filterOwner*`): one range of `#timeback/schema.ts`'s `LiveOwner` in the
 *   page's order, O(log n + offset + size) reads when its rows pass, at most O(log n + d), d the
 *   owner's live keys;
 * - An `owner=` clause beside an `updatedAt>=` clause, in a sort other than `updatedAt`'s
 *   (`filterOwnerSince*`): one range of `LiveOwner`'s `(kind, owner, ownerDigest, updatedAt)` index
 *   from the instant, each key's `LiveEntry` row by a probe, sorted into the page's order, O(log n +
 *   w) and a sort of the w, w the owner's live keys updated in the window;
 * - An equality facet's (`filterFacet*`): one range of `LiveFacet` in the page's order, a test's
 *   `subject=` or `grade=`, an item's `type=`, O(log n + offset + size) reads when its rows pass,
 *   at most O(log n + d), d the facet's live keys;
 * - An item's `subject=` or `grade=` (`filterItemFacet*`): read outward from the facet's tests, each
 *   item once, and sorted: its population, the facet's refs and items, a page (lane ITEM-FACET);
 * - A `metadata.<path>=` clause's (`filterMetadata*`): one range of `MetadataString`'s `(kind, depth,
 *   path, value_digest)` index, each string joined to its key's `LiveEntry` row at its
 *   `metadataSeq`, O(log n + h), h the equal strings of every change;
 * - An item's or a test's `metadata.<path>~` clauses, one or an `OR` of them (`filterMetaPattern*`):
 *   each row's path's strings in `MetadataString`, one range of its `(kind, depth, path, …)` index
 *   a row, each tested by the row's pattern and joined to its key's `LiveEntry` row at its
 *   `metadataSeq`, O(log n + p) a row, p its path's strings of every change;
 * - An item's `search=` clause's (`filterPrompt*`): one pass over `VersionPrompt` for the folded term
 *   as a substring, each match joined to its key's `LiveEntry` row at its version and sorted,
 *   O(|VersionPrompt| + m log m), m the term's live items.
 *
 * An `AND` of several keyed clauses is driven by the first of that list it holds; the rest are
 * sent as clauses. Each adds a probe a clause a key read; the driving clause is the driver's own
 * parameters and is not sent again among the clauses. A filter that requires no clause a driver
 * reads (`!=` clauses alone, counts, or an `OR`) is the general family's (`filter*`),
 * answered, never refused, by a walk of the kind's live keys in the page's order, each tested:
 * O(offset + size / s) keys, s the share the filter keeps, at most the kind's live keys, which its
 * count reads. Each rule of {@link allFails} and {@link anyHolds} is of one field and reads nothing
 * unless the call sends a clause of that field (an uncorrelated `EXISTS`, PostgreSQL's one-time
 * filter), and a required clause's failure reads the key's `LiveEntry` row once, by the clause's
 * negated comparison or the absence of a fact that meets it read off the fact's key. A `metadata.*`
 * clause reads it twice: its strings' value is a text no index key holds, so its facts are read
 * through the key's `LiveEntry` row.
 *
 * A `~` clause (lane TIMEBACK-PERF, CALL-PATTERN, PATTERN-F) names a text field (`matchAll`,
 * `matchAny`) or a metadata path (`metaMatchAll`, `metaMatchAny`) and carries its own pattern, a
 * row of the clause list numbered by the caller: a text field's read under `isu` as upstream's
 * `~*`, a path's under `iu` as its `like_regex … flag "i"`. The clause's number keeps two clauses
 * of one field, `orgId~a AND orgId~b`, two. A required `~` clause fails a key where its pattern
 * matches none of its field's values (no value among them), the negation of each key and clause
 * some value matches (grizzle's EVERY over a pattern column); an alternative one holds where some
 * clause's pattern matches. A time or a count is no `~` field, so the host refuses `~` there before
 * any call (upstream's matched nothing). A `rawXml~` clause (`rawXmlAll`, `rawXmlAny`) carries its
 * own pattern too, read under `isu` as upstream's `raw_xml ~*`, over the text of the bytes the
 * key's live version's writer sent, its media addresses as written; it is no field of
 * `ListTextField`, so no other comparison of `rawXml` can be sent, and it never drives a page:
 * every family binds it as a check at each key its driver reads, the key's version rows and its
 * sent bytes (`RawXmlBytes`) or its source of no slot (`SourceBytes`) probed by their keys and k
 * patterns tested over those bytes, O(the bytes of the keys read), each rule stated after every
 * cheaper one. An unanchored match is no seek: each clause's pattern is tested once per call
 * against each live key of the kind's value it reads, the list's rows driving the read so
 * PostgreSQL compiles each pattern once however many the call sends (grizzle's pattern sets),
 * O(clauses × live keys of the kind).
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { DocumentRoot } from "@qti-pie/pantry/qti/rosters.ts";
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
  LiveEntry,
  LiveFacet,
  LiveOwner,
  MetadataFacet,
  MetadataFacetKind,
  MetadataPath,
  MetadataString,
  MetadataText,
  ReferenceTarget,
  RawXmlBytes,
  SourceBytes,
  TestModeKind,
  Timeback,
  TimebackLists,
  VersionDocument,
  VersionRawXml,
  VersionItemCount,
  VersionItemType,
  VersionPrompt,
  VersionTestMode,
} from "#timeback/schema.ts";

/**
 * The kind a filtered list reads.
 */
const listKind = g.param("kind", g.closedId(DocumentRoot));

/**
 * The headings of a filter's clauses, by what they compare: a positive clause and a `!=` one each.
 */
const textClause = {
  field: g.closedId(ListTextField),
  op: g.closedId(ListOp),
  value: ListFactValue,
} as const;
const textNeClause = { field: g.closedId(ListTextField), value: ListFactValue } as const;
const timeClause = {
  field: g.closedId(ListTimeField),
  op: g.closedId(ListOp),
  value: DocumentTime,
} as const;
const timeNeClause = { field: g.closedId(ListTimeField), value: DocumentTime } as const;
const countClause = { op: g.closedId(ListOp), value: g.natural } as const;
const countNeClause = { value: g.natural } as const;
const metaClause = {
  depth: g.natural,
  op: g.closedId(ListOp),
  path: MetadataPath,
  value: MetadataText,
} as const;
const metaNeClause = { depth: g.natural, path: MetadataPath, value: MetadataText } as const;

/**
 * The headings of the facets, each a clause that must hold: items' `subject=` and `grade=` (some
 * live test naming the item has it), tests' `navigationMode=` and `submissionMode=`, items'
 * `search=`.
 */
const itemFacetClause = { facet: g.closedId(MetadataFacetKind), value: ListFactValue } as const;
const modeClause = { mode: g.closedId(TestModeKind), value: ListFactValue } as const;
const promptClause = { term: ListFold } as const;

/**
 * A `~` clause's number among its list's, the caller's, which keeps two clauses of one field and
 * their two patterns two rows.
 */
const ClauseNumber = g.str.bytes(8);

/**
 * The headings of a filter's `~` clauses: a text field, or a metadata path, each with its own
 * pattern. A text field's is read as upstream's `(column COLLATE "en_US.utf8") ~* pattern` reads
 * it, unanchored and blind to case, dot matching a newline: `isu`. A path's is read as upstream's
 * lax jsonpath `like_regex "<pattern>" flag "i"` reads it: unanchored, blind to case, and dot
 * stopping at a newline (PostgreSQL's jsonpath compiles no `s` flag to `REG_NLSTOP`), so `iu`; one
 * difference, `REG_NLSTOP` keeps a negated class from a newline too, which ECMAScript's `[^…]`
 * matches. A source grizzle's grammar refuses fails the call before any SQL, the served call's
 * `input` error naming its row (`matchAll[2].pattern`), which the host answers 400 "Invalid regular
 * expression". A time or a count is no field of either, so the host refuses `~` on one before any
 * call (upstream's `~` there matched nothing).
 */
const matchClause = {
  clause: ClauseNumber,
  field: g.closedId(ListTextField),
  pattern: g.Text.patternColumn("isu"),
} as const;
const metaMatchClause = {
  clause: ClauseNumber,
  depth: g.natural,
  path: MetadataPath,
  pattern: g.Text.patternColumn("iu"),
} as const;

/**
 * A `rawXml~` clause: its own pattern, read as upstream's `(raw_xml COLLATE "en_US.utf8") ~*
 * pattern` reads it (`isu`), over the text of the bytes a live key's version's writer sent
 * (`RawXmlBytes.bytes`, or `SourceBytes.bytes` for a version that holds none, each UTF-8 by its
 * column's CHECK, so `Bytes.utf8Text` never raises): TimeBack's `raw_xml`, each media address as
 * written, not the placeholder (`urn:timeback:media:<64 hex>`) a stored source holds in its place,
 * once the raw pass has stated every slotted version's (`sourceMatches`). A source grizzle's
 * grammar refuses fails the call before any SQL, its
 * `input` error naming its row (`rawXmlAll[1].pattern`).
 */
const rawXmlClause = { clause: ClauseNumber, pattern: g.Text.patternColumn("isu") } as const;

/**
 * Each live key of the kind and each positive text clause its field's value meets.
 */
const textHolds = g
  .query(Timeback)
  .rule((r) => {
    const clauses = r.relation("clauses", textClause);
    const c = g.v(clauses, "textHoldsIdentifierClause");
    const e = g.v(LiveEntry, "textHoldsIdentifier");
    const identifier = e.identifier;

    return r
      .match(clauses, { field: "identifier", op: c.op, value: c.value })
      .where(r.exists(clauses, { field: "identifier" }))
      .match(LiveEntry, { identifier, kind: listKind })
      .where(
        g.Logic.or([
          g.Logic.and([g.Logic.eq(c.op, "eq"), g.Logic.eq(identifier, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "ge"), g.Logic.ge(identifier, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "gt"), g.Logic.gt(identifier, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "le"), g.Logic.le(identifier, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "lt"), g.Logic.lt(identifier, c.value)]),
        ]),
      )
      .find({ field: ListTextField.handle("identifier"), identifier, op: c.op, value: c.value });
  })
  .rule((r) => {
    const clauses = r.relation("clauses", textClause);
    const c = g.v(clauses, "textHoldsTitleClause");
    const e = g.v(LiveEntry, "textHoldsTitle");
    const identifier = e.identifier;
    const titleOrder = e.titleOrder;

    return r
      .match(clauses, { field: "title", op: c.op, value: c.value })
      .where(r.exists(clauses, { field: "title" }))
      .match(LiveEntry, { identifier, kind: listKind, titleOrder })
      .where(
        g.Logic.or([
          g.Logic.and([g.Logic.eq(c.op, "eq"), g.Logic.eq(titleOrder, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "ge"), g.Logic.ge(titleOrder, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "gt"), g.Logic.gt(titleOrder, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "le"), g.Logic.le(titleOrder, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "lt"), g.Logic.lt(titleOrder, c.value)]),
        ]),
      )
      .find({ field: ListTextField.handle("title"), identifier, op: c.op, value: c.value });
  })
  .rule((r) => {
    const clauses = r.relation("clauses", textClause);
    const c = g.v(clauses, "textHoldsOwnerClause");
    const e = g.v(LiveEntry, "textHoldsOwner");
    const identifier = e.identifier;
    const ownerSeq = e.ownerSeq;
    const owner = g.v(DocumentOwner, "textHoldsOwnerOwner").owner;

    return r
      .match(clauses, { field: "owner", op: c.op, value: c.value })
      .where(r.exists(clauses, { field: "owner" }))
      .match(LiveEntry, { hasOwner: true, identifier, kind: listKind, ownerSeq })
      .match(DocumentOwner, { identifier, kind: listKind, owner, seq: ownerSeq })
      .where(
        g.Logic.or([
          g.Logic.and([g.Logic.eq(c.op, "eq"), g.Logic.eq(owner, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "ge"), g.Logic.ge(owner, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "gt"), g.Logic.gt(owner, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "le"), g.Logic.le(owner, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "lt"), g.Logic.lt(owner, c.value)]),
        ]),
      )
      .find({ field: ListTextField.handle("owner"), identifier, op: c.op, value: c.value });
  })
  .rule((r) => {
    const clauses = r.relation("clauses", textClause);
    const c = g.v(clauses, "textHoldsTypeClause");
    const e = g.v(LiveEntry, "textHoldsType");
    const identifier = e.identifier;
    const version = e.version;
    const itemType = g.v(VersionItemType, "textHoldsTypeType").itemType;

    return r
      .match(clauses, { field: "type", op: c.op, value: c.value })
      .where(r.exists(clauses, { field: "type" }))
      .match(LiveEntry, { identifier, kind: listKind, version })
      .match(VersionItemType, { identifier, itemType, kind: listKind, number: version })
      .where(
        g.Logic.or([
          g.Logic.and([g.Logic.eq(c.op, "eq"), g.Logic.eq(itemType, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "ge"), g.Logic.ge(itemType, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "gt"), g.Logic.gt(itemType, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "le"), g.Logic.le(itemType, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "lt"), g.Logic.lt(itemType, c.value)]),
        ]),
      )
      .find({ field: ListTextField.handle("type"), identifier, op: c.op, value: c.value });
  })
  .rule((r) => {
    const clauses = r.relation("clauses", textClause);
    const c = g.v(clauses, "textHoldsSubjectClause");
    const e = g.v(LiveEntry, "textHoldsSubject");
    const identifier = e.identifier;
    const metadataSeq = e.metadataSeq;
    const actual = g.v(MetadataFacet, "textHoldsSubjectFacet").value;

    return r
      .match(clauses, { field: "subject", op: c.op, value: c.value })
      .where(r.exists(clauses, { field: "subject" }))
      .match(LiveEntry, { identifier, kind: listKind, metadataSeq })
      .match(MetadataFacet, {
        facet: "subject",
        identifier,
        kind: listKind,
        seq: metadataSeq,
        value: actual,
      })
      .where(
        g.Logic.or([
          g.Logic.and([g.Logic.eq(c.op, "eq"), g.Logic.eq(actual, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "ge"), g.Logic.ge(actual, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "gt"), g.Logic.gt(actual, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "le"), g.Logic.le(actual, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "lt"), g.Logic.lt(actual, c.value)]),
        ]),
      )
      .find({ field: ListTextField.handle("subject"), identifier, op: c.op, value: c.value });
  })
  .rule((r) => {
    const clauses = r.relation("clauses", textClause);
    const c = g.v(clauses, "textHoldsGradeClause");
    const e = g.v(LiveEntry, "textHoldsGrade");
    const identifier = e.identifier;
    const metadataSeq = e.metadataSeq;
    const actual = g.v(MetadataFacet, "textHoldsGradeFacet").value;

    return r
      .match(clauses, { field: "grade", op: c.op, value: c.value })
      .where(r.exists(clauses, { field: "grade" }))
      .match(LiveEntry, { identifier, kind: listKind, metadataSeq })
      .match(MetadataFacet, {
        facet: "grade",
        identifier,
        kind: listKind,
        seq: metadataSeq,
        value: actual,
      })
      .where(
        g.Logic.or([
          g.Logic.and([g.Logic.eq(c.op, "eq"), g.Logic.eq(actual, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "ge"), g.Logic.ge(actual, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "gt"), g.Logic.gt(actual, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "le"), g.Logic.le(actual, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "lt"), g.Logic.lt(actual, c.value)]),
        ]),
      )
      .find({ field: ListTextField.handle("grade"), identifier, op: c.op, value: c.value });
  });

/**
 * Each live key of the kind and each `!=` text clause whose bound its field's value equals.
 */
const textEquals = g
  .query(Timeback)
  .rule((r) => {
    const clauses = r.relation("clauses", textNeClause);
    const c = g.v(clauses, "textEqualsIdentifierClause");
    const e = g.v(LiveEntry, "textEqualsIdentifier");
    const identifier = e.identifier;

    return r
      .match(clauses, { field: "identifier", value: c.value })
      .where(r.exists(clauses, { field: "identifier" }))
      .match(LiveEntry, { identifier, kind: listKind })
      .where(g.Logic.eq(identifier, c.value))
      .find({ field: ListTextField.handle("identifier"), identifier, value: c.value });
  })
  .rule((r) => {
    const clauses = r.relation("clauses", textNeClause);
    const c = g.v(clauses, "textEqualsTitleClause");
    const e = g.v(LiveEntry, "textEqualsTitle");
    const identifier = e.identifier;
    const titleOrder = e.titleOrder;

    return r
      .match(clauses, { field: "title", value: c.value })
      .where(r.exists(clauses, { field: "title" }))
      .match(LiveEntry, { identifier, kind: listKind, titleOrder })
      .where(g.Logic.eq(titleOrder, c.value))
      .find({ field: ListTextField.handle("title"), identifier, value: c.value });
  })
  .rule((r) => {
    const clauses = r.relation("clauses", textNeClause);
    const c = g.v(clauses, "textEqualsOwnerClause");
    const e = g.v(LiveEntry, "textEqualsOwner");
    const identifier = e.identifier;
    const ownerSeq = e.ownerSeq;
    const owner = g.v(DocumentOwner, "textEqualsOwnerOwner").owner;

    return r
      .match(clauses, { field: "owner", value: c.value })
      .where(r.exists(clauses, { field: "owner" }))
      .match(LiveEntry, { hasOwner: true, identifier, kind: listKind, ownerSeq })
      .match(DocumentOwner, { identifier, kind: listKind, owner, seq: ownerSeq })
      .where(g.Logic.eq(owner, c.value))
      .find({ field: ListTextField.handle("owner"), identifier, value: c.value });
  })
  .rule((r) => {
    const clauses = r.relation("clauses", textNeClause);
    const c = g.v(clauses, "textEqualsTypeClause");
    const e = g.v(LiveEntry, "textEqualsType");
    const identifier = e.identifier;
    const version = e.version;
    const itemType = g.v(VersionItemType, "textEqualsTypeType").itemType;

    return r
      .match(clauses, { field: "type", value: c.value })
      .where(r.exists(clauses, { field: "type" }))
      .match(LiveEntry, { identifier, kind: listKind, version })
      .match(VersionItemType, { identifier, itemType, kind: listKind, number: version })
      .where(g.Logic.eq(itemType, c.value))
      .find({ field: ListTextField.handle("type"), identifier, value: c.value });
  })
  .rule((r) => {
    const clauses = r.relation("clauses", textNeClause);
    const c = g.v(clauses, "textEqualsSubjectClause");
    const e = g.v(LiveEntry, "textEqualsSubject");
    const identifier = e.identifier;
    const metadataSeq = e.metadataSeq;
    const actual = g.v(MetadataFacet, "textEqualsSubjectFacet").value;

    return r
      .match(clauses, { field: "subject", value: c.value })
      .where(r.exists(clauses, { field: "subject" }))
      .match(LiveEntry, { identifier, kind: listKind, metadataSeq })
      .match(MetadataFacet, {
        facet: "subject",
        identifier,
        kind: listKind,
        seq: metadataSeq,
        value: actual,
      })
      .where(g.Logic.eq(actual, c.value))
      .find({ field: ListTextField.handle("subject"), identifier, value: c.value });
  })
  .rule((r) => {
    const clauses = r.relation("clauses", textNeClause);
    const c = g.v(clauses, "textEqualsGradeClause");
    const e = g.v(LiveEntry, "textEqualsGrade");
    const identifier = e.identifier;
    const metadataSeq = e.metadataSeq;
    const actual = g.v(MetadataFacet, "textEqualsGradeFacet").value;

    return r
      .match(clauses, { field: "grade", value: c.value })
      .where(r.exists(clauses, { field: "grade" }))
      .match(LiveEntry, { identifier, kind: listKind, metadataSeq })
      .match(MetadataFacet, {
        facet: "grade",
        identifier,
        kind: listKind,
        seq: metadataSeq,
        value: actual,
      })
      .where(g.Logic.eq(actual, c.value))
      .find({ field: ListTextField.handle("grade"), identifier, value: c.value });
  });

/**
 * Each live key of the kind and each positive time clause its field meets.
 */
const timeHolds = g
  .query(Timeback)
  .rule((r) => {
    const clauses = r.relation("clauses", timeClause);
    const c = g.v(clauses, "timeHoldsCreatedAtClause");
    const { createdAt, identifier } = g.v(LiveEntry, "timeHoldsCreatedAt");

    return r
      .match(clauses, { field: "createdAt", op: c.op, value: c.value })
      .where(r.exists(clauses, { field: "createdAt" }))
      .match(LiveEntry, { createdAt, identifier, kind: listKind })
      .where(
        g.Logic.or([
          g.Logic.and([g.Logic.eq(c.op, "eq"), g.Logic.eq(createdAt, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "ge"), g.Logic.ge(createdAt, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "gt"), g.Logic.gt(createdAt, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "le"), g.Logic.le(createdAt, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "lt"), g.Logic.lt(createdAt, c.value)]),
        ]),
      )
      .find({ field: ListTimeField.handle("createdAt"), identifier, op: c.op, value: c.value });
  })
  .rule((r) => {
    const clauses = r.relation("clauses", timeClause);
    const c = g.v(clauses, "timeHoldsUpdatedAtClause");
    const { identifier, updatedAt } = g.v(LiveEntry, "timeHoldsUpdatedAt");

    return r
      .match(clauses, { field: "updatedAt", op: c.op, value: c.value })
      .where(r.exists(clauses, { field: "updatedAt" }))
      .match(LiveEntry, { identifier, kind: listKind, updatedAt })
      .where(
        g.Logic.or([
          g.Logic.and([g.Logic.eq(c.op, "eq"), g.Logic.eq(updatedAt, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "ge"), g.Logic.ge(updatedAt, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "gt"), g.Logic.gt(updatedAt, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "le"), g.Logic.le(updatedAt, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "lt"), g.Logic.lt(updatedAt, c.value)]),
        ]),
      )
      .find({ field: ListTimeField.handle("updatedAt"), identifier, op: c.op, value: c.value });
  });

/**
 * Each live key of the kind and each `!=` time clause whose bound its field equals.
 */
const timeEquals = g
  .query(Timeback)
  .rule((r) => {
    const clauses = r.relation("clauses", timeNeClause);
    const c = g.v(clauses, "timeEqualsCreatedAtClause");
    const { createdAt, identifier } = g.v(LiveEntry, "timeEqualsCreatedAt");

    return r
      .match(clauses, { field: "createdAt", value: c.value })
      .where(r.exists(clauses, { field: "createdAt" }))
      .match(LiveEntry, { createdAt, identifier, kind: listKind })
      .where(g.Logic.eq(createdAt, c.value))
      .find({ field: ListTimeField.handle("createdAt"), identifier, value: c.value });
  })
  .rule((r) => {
    const clauses = r.relation("clauses", timeNeClause);
    const c = g.v(clauses, "timeEqualsUpdatedAtClause");
    const { identifier, updatedAt } = g.v(LiveEntry, "timeEqualsUpdatedAt");

    return r
      .match(clauses, { field: "updatedAt", value: c.value })
      .where(r.exists(clauses, { field: "updatedAt" }))
      .match(LiveEntry, { identifier, kind: listKind, updatedAt })
      .where(g.Logic.eq(updatedAt, c.value))
      .find({ field: ListTimeField.handle("updatedAt"), identifier, value: c.value });
  });

/**
 * Each live test and each positive `qti-assessment-item-count` clause its count meets.
 */
const countHolds = g.query(Timeback).rule((r) => {
  const clauses = r.relation("clauses", countClause);
  const c = g.v(clauses, "countHoldsClause");
  const { identifier, version } = g.v(LiveEntry, "countHolds");
  const { items } = g.v(VersionItemCount, "countHoldsCount");

  return r
    .match(clauses, { op: c.op, value: c.value })
    .where(r.exists(clauses, {}))
    .match(LiveEntry, { identifier, kind: listKind, version })
    .match(VersionItemCount, { identifier, items, kind: listKind, number: version })
    .where(
      g.Logic.or([
        g.Logic.and([g.Logic.eq(c.op, "eq"), g.Logic.eq(items, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "ge"), g.Logic.ge(items, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "gt"), g.Logic.gt(items, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "le"), g.Logic.le(items, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "lt"), g.Logic.lt(items, c.value)]),
      ]),
    )
    .find({ identifier, op: c.op, value: c.value });
});

/**
 * Each live test and each `!=` count clause whose bound its count equals.
 */
const countEquals = g.query(Timeback).rule((r) => {
  const clauses = r.relation("clauses", countNeClause);
  const c = g.v(clauses, "countEqualsClause");
  const { identifier, version } = g.v(LiveEntry, "countEquals");
  const { items } = g.v(VersionItemCount, "countEqualsCount");

  return r
    .match(clauses, { value: c.value })
    .where(r.exists(clauses, {}))
    .match(LiveEntry, { identifier, kind: listKind, version })
    .match(VersionItemCount, { identifier, items, kind: listKind, number: version })
    .where(g.Logic.eq(items, c.value))
    .find({ identifier, value: c.value });
});

/**
 * Each live key of the kind and each positive `metadata.*` clause some string at its path meets
 * (TimeBack's lax jsonpath).
 */
const metaHolds = g.query(Timeback).rule((r) => {
  const clauses = r.relation("clauses", metaClause);
  const c = g.v(clauses, "metaHoldsClause");
  const { identifier, metadataSeq } = g.v(LiveEntry, "metaHolds");
  const { value: actual } = g.v(MetadataString, "metaHoldsString");

  return r
    .match(clauses, { depth: c.depth, op: c.op, path: c.path, value: c.value })
    .where(r.exists(clauses, {}))
    .match(LiveEntry, { hasMetadata: true, identifier, kind: listKind, metadataSeq })
    .match(MetadataString, {
      depth: c.depth,
      identifier,
      kind: listKind,
      path: c.path,
      seq: metadataSeq,
      value: actual,
    })
    .where(
      g.Logic.or([
        g.Logic.and([g.Logic.eq(c.op, "eq"), g.Logic.eq(actual, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "ge"), g.Logic.ge(actual, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "gt"), g.Logic.gt(actual, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "le"), g.Logic.le(actual, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "lt"), g.Logic.lt(actual, c.value)]),
      ]),
    )
    .find({ depth: c.depth, identifier, op: c.op, path: c.path, value: c.value });
});

/**
 * Each live key of the kind and each `!=` `metadata.*` clause some string at its path equals.
 */
const metaEquals = g.query(Timeback).rule((r) => {
  const clauses = r.relation("clauses", metaNeClause);
  const c = g.v(clauses, "metaEqualsClause");
  const { identifier, metadataSeq } = g.v(LiveEntry, "metaEquals");

  return r
    .match(clauses, { depth: c.depth, path: c.path, value: c.value })
    .where(r.exists(clauses, {}))
    .match(LiveEntry, { hasMetadata: true, identifier, kind: listKind, metadataSeq })
    .match(MetadataString, {
      depth: c.depth,
      identifier,
      kind: listKind,
      path: c.path,
      seq: metadataSeq,
      value: c.value,
    })
    .find({ depth: c.depth, identifier, path: c.path, value: c.value });
});

/**
 * Each item of the kind and each `subject=` or `grade=` clause some live test naming it holds:
 * TimeBack's items' facets (`identifier IN (SELECT unnest(item_identifiers) FROM assessment_tests
 * WHERE deleted_at IS NULL AND subject = $v)`), read outward from the item at its own key (lane
 * ITEM-FACET): its refs by `ReferenceTarget`'s item index, each ref's document by its place, the
 * document's key's live change by its key, and that change's facet by `MetadataFacet`'s key. A key
 * costs O(f) descents, f the refs naming it, never the tests of the kind. No match states a kind:
 * the referencing document's is its `VersionDocument`'s, and only a test holds a facet ("Facet of
 * a test").
 */
const itemFacetHeldBy = g.query(Timeback).rule((r) => {
  const clauses = r.relation("clauses", itemFacetClause);
  const c = g.v(clauses, "heldByClause");
  const { identifier } = g.v(ReferenceTarget, "heldByRef");
  const d = g.v(VersionDocument, "heldByDocument");
  const { metadataSeq } = g.v(LiveEntry, "heldByTest");

  return r
    .match(clauses, { facet: c.facet, value: c.value })
    .where(r.exists(clauses, {}))
    .match(ReferenceTarget, {
      identifier,
      kind: listKind,
      package: d.package,
      path: d.path,
      refKind: "itemRef",
    })
    .match(VersionDocument, {
      identifier: d.identifier,
      kind: d.kind,
      number: d.number,
      package: d.package,
      path: d.path,
    })
    .match(LiveEntry, {
      identifier: d.identifier,
      kind: d.kind,
      metadataSeq,
      version: d.number,
    })
    .match(MetadataFacet, {
      facet: c.facet,
      identifier: d.identifier,
      kind: d.kind,
      seq: metadataSeq,
      value: c.value,
    })
    .find({ facet: c.facet, identifier, value: c.value });
});

/**
 * Each owner value of a key's change and each positive `owner` clause it meets, read off
 * `DocumentOwner`'s key alone.
 */
const ownerMeets = g.query(Timeback).rule((r) => {
  const clauses = r.relation("clauses", textClause);
  const c = g.v(clauses, "ownerMeetsClause");
  const { identifier, owner, seq } = g.v(DocumentOwner, "ownerMeetsFact");

  return r
    .match(clauses, { field: "owner", op: c.op, value: c.value })
    .where(r.exists(clauses, { field: "owner" }))
    .match(DocumentOwner, { identifier, kind: listKind, owner, seq })
    .where(
      g.Logic.or([
        g.Logic.and([g.Logic.eq(c.op, "eq"), g.Logic.eq(owner, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "ge"), g.Logic.ge(owner, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "gt"), g.Logic.gt(owner, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "le"), g.Logic.le(owner, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "lt"), g.Logic.lt(owner, c.value)]),
      ]),
    )
    .find({ identifier, op: c.op, seq, value: c.value });
});

/**
 * Each owner value of a key's change and each `!=` `owner` clause it equals, read off
 * `DocumentOwner`'s key alone.
 */
const ownerEquals = g.query(Timeback).rule((r) => {
  const clauses = r.relation("clauses", textNeClause);
  const c = g.v(clauses, "ownerEqualsClause");
  const { identifier, seq } = g.v(DocumentOwner, "ownerEqualsFact");

  return r
    .match(clauses, { field: "owner", value: c.value })
    .where(r.exists(clauses, { field: "owner" }))
    .match(DocumentOwner, { identifier, kind: listKind, owner: c.value, seq })
    .find({ identifier, seq, value: c.value });
});

/**
 * Each type value of a key's version and each positive `type` clause it meets, read off
 * `VersionItemType`'s key alone.
 */
const typeMeets = g.query(Timeback).rule((r) => {
  const clauses = r.relation("clauses", textClause);
  const c = g.v(clauses, "typeMeetsClause");
  const { identifier, itemType, number } = g.v(VersionItemType, "typeMeetsFact");

  return r
    .match(clauses, { field: "type", op: c.op, value: c.value })
    .where(r.exists(clauses, { field: "type" }))
    .match(VersionItemType, { identifier, itemType, kind: listKind, number })
    .where(
      g.Logic.or([
        g.Logic.and([g.Logic.eq(c.op, "eq"), g.Logic.eq(itemType, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "ge"), g.Logic.ge(itemType, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "gt"), g.Logic.gt(itemType, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "le"), g.Logic.le(itemType, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "lt"), g.Logic.lt(itemType, c.value)]),
      ]),
    )
    .find({ identifier, number, op: c.op, value: c.value });
});

/**
 * Each type value of a key's version and each `!=` `type` clause it equals, read off
 * `VersionItemType`'s key alone.
 */
const typeEquals = g.query(Timeback).rule((r) => {
  const clauses = r.relation("clauses", textNeClause);
  const c = g.v(clauses, "typeEqualsClause");
  const { identifier, number } = g.v(VersionItemType, "typeEqualsFact");

  return r
    .match(clauses, { field: "type", value: c.value })
    .where(r.exists(clauses, { field: "type" }))
    .match(VersionItemType, { identifier, itemType: c.value, kind: listKind, number })
    .find({ identifier, number, value: c.value });
});

/**
 * Each subject value of a key's change and each positive `subject` clause it meets, read off
 * `MetadataFacet`'s key alone.
 */
const subjectMeets = g.query(Timeback).rule((r) => {
  const clauses = r.relation("clauses", textClause);
  const c = g.v(clauses, "subjectMeetsClause");
  const { identifier, seq, value: actual } = g.v(MetadataFacet, "subjectMeetsFact");

  return r
    .match(clauses, { field: "subject", op: c.op, value: c.value })
    .where(r.exists(clauses, { field: "subject" }))
    .match(MetadataFacet, { facet: "subject", identifier, kind: listKind, seq, value: actual })
    .where(
      g.Logic.or([
        g.Logic.and([g.Logic.eq(c.op, "eq"), g.Logic.eq(actual, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "ge"), g.Logic.ge(actual, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "gt"), g.Logic.gt(actual, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "le"), g.Logic.le(actual, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "lt"), g.Logic.lt(actual, c.value)]),
      ]),
    )
    .find({ identifier, op: c.op, seq, value: c.value });
});

/**
 * Each subject value of a key's change and each `!=` `subject` clause it equals, read off
 * `MetadataFacet`'s key alone.
 */
const subjectEquals = g.query(Timeback).rule((r) => {
  const clauses = r.relation("clauses", textNeClause);
  const c = g.v(clauses, "subjectEqualsClause");
  const { identifier, seq } = g.v(MetadataFacet, "subjectEqualsFact");

  return r
    .match(clauses, { field: "subject", value: c.value })
    .where(r.exists(clauses, { field: "subject" }))
    .match(MetadataFacet, { facet: "subject", identifier, kind: listKind, seq, value: c.value })
    .find({ identifier, seq, value: c.value });
});

/**
 * Each grade value of a key's change and each positive `grade` clause it meets, read off
 * `MetadataFacet`'s key alone.
 */
const gradeMeets = g.query(Timeback).rule((r) => {
  const clauses = r.relation("clauses", textClause);
  const c = g.v(clauses, "gradeMeetsClause");
  const { identifier, seq, value: actual } = g.v(MetadataFacet, "gradeMeetsFact");

  return r
    .match(clauses, { field: "grade", op: c.op, value: c.value })
    .where(r.exists(clauses, { field: "grade" }))
    .match(MetadataFacet, { facet: "grade", identifier, kind: listKind, seq, value: actual })
    .where(
      g.Logic.or([
        g.Logic.and([g.Logic.eq(c.op, "eq"), g.Logic.eq(actual, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "ge"), g.Logic.ge(actual, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "gt"), g.Logic.gt(actual, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "le"), g.Logic.le(actual, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "lt"), g.Logic.lt(actual, c.value)]),
      ]),
    )
    .find({ identifier, op: c.op, seq, value: c.value });
});

/**
 * Each grade value of a key's change and each `!=` `grade` clause it equals, read off
 * `MetadataFacet`'s key alone.
 */
const gradeEquals = g.query(Timeback).rule((r) => {
  const clauses = r.relation("clauses", textNeClause);
  const c = g.v(clauses, "gradeEqualsClause");
  const { identifier, seq } = g.v(MetadataFacet, "gradeEqualsFact");

  return r
    .match(clauses, { field: "grade", value: c.value })
    .where(r.exists(clauses, { field: "grade" }))
    .match(MetadataFacet, { facet: "grade", identifier, kind: listKind, seq, value: c.value })
    .find({ identifier, seq, value: c.value });
});

/**
 * Each test version's item count and each positive count clause it meets.
 */
const countMeets = g.query(Timeback).rule((r) => {
  const clauses = r.relation("clauses", countClause);
  const c = g.v(clauses, "countMeetsClause");
  const { identifier, items, number } = g.v(VersionItemCount, "countMeetsFact");

  return r
    .match(clauses, { op: c.op, value: c.value })
    .where(r.exists(clauses, {}))
    .match(VersionItemCount, { identifier, items, kind: listKind, number })
    .where(
      g.Logic.or([
        g.Logic.and([g.Logic.eq(c.op, "eq"), g.Logic.eq(items, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "ge"), g.Logic.ge(items, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "gt"), g.Logic.gt(items, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "le"), g.Logic.le(items, c.value)]),
        g.Logic.and([g.Logic.eq(c.op, "lt"), g.Logic.lt(items, c.value)]),
      ]),
    )
    .find({ identifier, number, op: c.op, value: c.value });
});

/**
 * Each test version's item count and each `!=` count clause it equals.
 */
const countEqualsFact = g.query(Timeback).rule((r) => {
  const clauses = r.relation("clauses", countNeClause);
  const c = g.v(clauses, "countEqualsFactClause");
  const { identifier, number } = g.v(VersionItemCount, "countEqualsFactFact");

  return r
    .match(clauses, { value: c.value })
    .where(r.exists(clauses, {}))
    .match(VersionItemCount, { identifier, items: c.value, kind: listKind, number })
    .find({ identifier, number, value: c.value });
});

/**
 * Each test version's modes and each `navigationMode=` or `submissionMode=` facet it holds.
 */
const modeMeets = g.query(Timeback).rule((r) => {
  const clauses = r.relation("clauses", modeClause);
  const c = g.v(clauses, "modeMeetsClause");
  const { identifier, number } = g.v(VersionTestMode, "modeMeetsFact");

  return r
    .match(clauses, { mode: c.mode, value: c.value })
    .where(r.exists(clauses, {}))
    .match(VersionTestMode, { identifier, kind: listKind, mode: c.mode, number, value: c.value })
    .find({ identifier, mode: c.mode, number, value: c.value });
});

/**
 * Each item version's folded prompt and each `search=` term it holds.
 */
const promptMeets = g.query(Timeback).rule((r) => {
  const clauses = r.relation("clauses", promptClause);
  const c = g.v(clauses, "promptMeetsClause");
  const { identifier, number, promptFolded } = g.v(VersionPrompt, "promptMeetsFact");

  return r
    .match(clauses, { term: c.term })
    .where(r.exists(clauses, {}))
    .match(VersionPrompt, { identifier, kind: listKind, number, promptFolded })
    .where(g.Text.contains(promptFolded, c.term))
    .find({ identifier, number, term: c.term });
});

/**
 * Each live key of the kind and each `~` text clause its field's value matches under the clause's
 * own pattern: upstream's `~*` over its column, a missing value (no owner, no subject) matching
 * nothing. The title is matched as its fold (`titleFolded`, Unicode's lowercase mapping in NFC),
 * the one text of it the store holds, which a pattern blind to case reads as the title but for NFC
 * and full lowercase mappings (`İ` lowers to `i̇`). Each rule reads nothing unless the call sends a
 * `~` clause of its field. A required clause's failure is the negation of this read at the clause
 * and key (grizzle's EVERY over a pattern column), an alternative's hold its existence at the key,
 * each read once as a set, every pattern tested once per call against the keys' values.
 */
const textMatches = g
  .query(Timeback)
  .rule((r) => {
    const clauses = r.relation("clauses", matchClause);
    const c = g.v(clauses, "textMatchesIdentifierClause");
    const e = g.v(LiveEntry, "textMatchesIdentifier");
    return r
      .match(clauses, { clause: c.clause, field: "identifier", pattern: c.pattern })
      .where(r.exists(clauses, { field: "identifier" }))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind })
      .where(g.Text.matches(e.identifier, c.pattern))
      .find({ clause: c.clause, identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("clauses", matchClause);
    const c = g.v(clauses, "textMatchesTitleClause");
    const e = g.v(LiveEntry, "textMatchesTitle");
    return r
      .match(clauses, { clause: c.clause, field: "title", pattern: c.pattern })
      .where(r.exists(clauses, { field: "title" }))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind, titleFolded: e.titleFolded })
      .where(g.Text.matches(e.titleFolded, c.pattern))
      .find({ clause: c.clause, identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("clauses", matchClause);
    const c = g.v(clauses, "textMatchesOwnerClause");
    const e = g.v(LiveEntry, "textMatchesOwner");
    const { owner } = g.v(DocumentOwner, "textMatchesOwnerOwner");
    return r
      .match(clauses, { clause: c.clause, field: "owner", pattern: c.pattern })
      .where(r.exists(clauses, { field: "owner" }))
      .match(LiveEntry, {
        hasOwner: true,
        identifier: e.identifier,
        kind: listKind,
        ownerSeq: e.ownerSeq,
      })
      .match(DocumentOwner, { identifier: e.identifier, kind: listKind, owner, seq: e.ownerSeq })
      .where(g.Text.matches(owner, c.pattern))
      .find({ clause: c.clause, identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("clauses", matchClause);
    const c = g.v(clauses, "textMatchesTypeClause");
    const e = g.v(LiveEntry, "textMatchesType");
    const { itemType } = g.v(VersionItemType, "textMatchesTypeType");
    return r
      .match(clauses, { clause: c.clause, field: "type", pattern: c.pattern })
      .where(r.exists(clauses, { field: "type" }))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind, version: e.version })
      .match(VersionItemType, {
        identifier: e.identifier,
        itemType,
        kind: listKind,
        number: e.version,
      })
      .where(g.Text.matches(itemType, c.pattern))
      .find({ clause: c.clause, identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("clauses", matchClause);
    const c = g.v(clauses, "textMatchesSubjectClause");
    const e = g.v(LiveEntry, "textMatchesSubject");
    const { value } = g.v(MetadataFacet, "textMatchesSubjectFacet");
    return r
      .match(clauses, { clause: c.clause, field: "subject", pattern: c.pattern })
      .where(r.exists(clauses, { field: "subject" }))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind, metadataSeq: e.metadataSeq })
      .match(MetadataFacet, {
        facet: "subject",
        identifier: e.identifier,
        kind: listKind,
        seq: e.metadataSeq,
        value,
      })
      .where(g.Text.matches(value, c.pattern))
      .find({ clause: c.clause, identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("clauses", matchClause);
    const c = g.v(clauses, "textMatchesGradeClause");
    const e = g.v(LiveEntry, "textMatchesGrade");
    const { value } = g.v(MetadataFacet, "textMatchesGradeFacet");
    return r
      .match(clauses, { clause: c.clause, field: "grade", pattern: c.pattern })
      .where(r.exists(clauses, { field: "grade" }))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind, metadataSeq: e.metadataSeq })
      .match(MetadataFacet, {
        facet: "grade",
        identifier: e.identifier,
        kind: listKind,
        seq: e.metadataSeq,
        value,
      })
      .where(g.Text.matches(value, c.pattern))
      .find({ clause: c.clause, identifier: e.identifier });
  });

/**
 * Each live key of the kind and each `metadata.<path>~` clause some string at its path matches
 * under the clause's own pattern (upstream's lax jsonpath `like_regex`), a key with no string at
 * the path matching nothing: grizzle's pattern-set spelling over the sparse `MetadataString`.
 */
const metaMatches = g.query(Timeback).rule((r) => {
  const clauses = r.relation("clauses", metaMatchClause);
  const c = g.v(clauses, "metaMatchesClause");
  const { identifier, metadataSeq } = g.v(LiveEntry, "metaMatches");
  const { value } = g.v(MetadataString, "metaMatchesString");

  return r
    .match(clauses, { clause: c.clause, depth: c.depth, path: c.path, pattern: c.pattern })
    .where(r.exists(clauses, {}))
    .match(LiveEntry, { hasMetadata: true, identifier, kind: listKind, metadataSeq })
    .match(MetadataString, {
      depth: c.depth,
      identifier,
      kind: listKind,
      path: c.path,
      seq: metadataSeq,
      value,
    })
    .where(g.Text.matches(value, c.pattern))
    .find({ clause: c.clause, identifier });
});

/**
 * Each live key of the kind and each `rawXml~` clause whose pattern matches the bytes its live
 * version's writer sent, TimeBack's `raw_xml` (fate MEDIA-PLACEHOLDER-SEARCH): a version that
 * holds them ({@link VersionRawXml}, naming its {@link RawXmlBytes}) is read in them, each media
 * address as written; a version that holds none is read in its stored source, which is its sent
 * bytes where the source has no media slot. Every write after release F states them for each
 * version whose source has a slot (`publishFactsOf` of `#timeback/publish.ts`), so only a version
 * TimeBack held before the switch whose raw pass has not reached it yet is read in a source with
 * placeholders, as every version was before (QTI-service, 2026-12-12: never worse than the served
 * read; a later release, dated by the pass's end, adds the law that every slotted version holds
 * them and drops that arm for a slotted source). Each rule reads the version's rows by their keys
 * and runs the pattern once over its bytes.
 */
const sourceMatches = g
  .query(Timeback)
  .rule((r) => {
    const clauses = r.relation("clauses", rawXmlClause);
    const c = g.v(clauses, "sourceMatchesClause");
    const e = g.v(LiveEntry, "sourceMatches");
    const { source } = g.v(VersionDocument, "sourceMatchesVersion");
    const { bytes } = g.v(SourceBytes, "sourceMatchesSource");

    return r
      .match(clauses, { clause: c.clause, pattern: c.pattern })
      .where(r.exists(clauses, {}))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind, version: e.version })
      .where(r.not(VersionRawXml, { identifier: e.identifier, kind: listKind, number: e.version }))
      .match(VersionDocument, {
        identifier: e.identifier,
        kind: listKind,
        number: e.version,
        source,
      })
      .match(SourceBytes, { bytes, source })
      .where(g.Text.matches(g.Bytes.utf8Text(bytes), c.pattern))
      .find({ clause: c.clause, identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("clauses", rawXmlClause);
    const c = g.v(clauses, "sourceMatchesRawClause");
    const e = g.v(LiveEntry, "sourceMatchesRaw");
    const { rawXmlDigest } = g.v(VersionRawXml, "sourceMatchesRawVersion");
    const { bytes } = g.v(RawXmlBytes, "sourceMatchesRawBytes");

    return r
      .match(clauses, { clause: c.clause, pattern: c.pattern })
      .where(r.exists(clauses, {}))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind, version: e.version })
      .match(VersionRawXml, {
        identifier: e.identifier,
        kind: listKind,
        number: e.version,
        rawXmlDigest,
      })
      .match(RawXmlBytes, { bytes, rawXmlDigest })
      .where(g.Text.matches(g.Bytes.utf8Text(bytes), c.pattern))
      .find({ clause: c.clause, identifier: e.identifier });
  });

/**
 * Each live key of the kind a required clause or facet fails: a positive clause its field meets
 * with no value, a `!=` clause whose bound its field holds, a facet it does not have. Each rule is
 * of one field, gated by an uncorrelated `EXISTS` of its clauses of that field, PostgreSQL's
 * one-time filter, so a field the call sends no clause of reads nothing; and each reads a key's
 * `LiveEntry` row once a clause it is sent: a field `LiveEntry` holds by the clause's negated
 * comparison, any other by the absence of a value of its fact that meets it, read off the fact's
 * key alone.
 */
const allFails = g
  .query(Timeback)
  .rule((r) => {
    const clauses = r.relation("textAll", textClause);
    const c = g.v(clauses, "textAllIdentifierClause");
    const e = g.v(LiveEntry, "textAllIdentifierKey");

    return r
      .match(clauses, { field: "identifier", op: c.op, value: c.value })
      .where(r.exists(clauses, { field: "identifier" }))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind })
      .where(
        g.Logic.or([
          g.Logic.and([g.Logic.eq(c.op, "eq"), g.Logic.ne(e.identifier, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "ge"), g.Logic.lt(e.identifier, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "gt"), g.Logic.le(e.identifier, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "le"), g.Logic.gt(e.identifier, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "lt"), g.Logic.ge(e.identifier, c.value)]),
        ]),
      )
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("textAll", textClause);
    const c = g.v(clauses, "textAllTitleClause");
    const e = g.v(LiveEntry, "textAllTitleKey");

    return r
      .match(clauses, { field: "title", op: c.op, value: c.value })
      .where(r.exists(clauses, { field: "title" }))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind, titleOrder: e.titleOrder })
      .where(
        g.Logic.or([
          g.Logic.and([g.Logic.eq(c.op, "eq"), g.Logic.ne(e.titleOrder, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "ge"), g.Logic.lt(e.titleOrder, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "gt"), g.Logic.le(e.titleOrder, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "le"), g.Logic.gt(e.titleOrder, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "lt"), g.Logic.ge(e.titleOrder, c.value)]),
        ]),
      )
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("textAll", textClause);
    const ownerMeetsOf = ownerMeets.bind({ clauses, kind: listKind });
    const c = g.v(clauses, "textAllOwnerClause");
    const e = g.v(LiveEntry, "textAllOwnerKey");

    return r
      .match(clauses, { field: "owner", op: c.op, value: c.value })
      .where(r.exists(clauses, { field: "owner" }))
      .match(LiveEntry, {
        hasOwner: e.hasOwner,
        identifier: e.identifier,
        kind: listKind,
        ownerSeq: e.ownerSeq,
      })
      .where(
        g.Logic.or([
          g.Logic.not(e.hasOwner),
          r.not(ownerMeetsOf, {
            identifier: e.identifier,
            op: c.op,
            seq: e.ownerSeq,
            value: c.value,
          }),
        ]),
      )
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("textAll", textClause);
    const typeMeetsOf = typeMeets.bind({ clauses, kind: listKind });
    const c = g.v(clauses, "textAllTypeClause");
    const e = g.v(LiveEntry, "textAllTypeKey");

    return r
      .match(clauses, { field: "type", op: c.op, value: c.value })
      .where(r.exists(clauses, { field: "type" }))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind, version: e.version })
      .where(
        r.not(typeMeetsOf, {
          identifier: e.identifier,
          number: e.version,
          op: c.op,
          value: c.value,
        }),
      )
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("textAll", textClause);
    const subjectMeetsOf = subjectMeets.bind({ clauses, kind: listKind });
    const c = g.v(clauses, "textAllSubjectClause");
    const e = g.v(LiveEntry, "textAllSubjectKey");

    return r
      .match(clauses, { field: "subject", op: c.op, value: c.value })
      .where(r.exists(clauses, { field: "subject" }))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind, metadataSeq: e.metadataSeq })
      .where(
        r.not(subjectMeetsOf, {
          identifier: e.identifier,
          op: c.op,
          seq: e.metadataSeq,
          value: c.value,
        }),
      )
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("textAll", textClause);
    const gradeMeetsOf = gradeMeets.bind({ clauses, kind: listKind });
    const c = g.v(clauses, "textAllGradeClause");
    const e = g.v(LiveEntry, "textAllGradeKey");

    return r
      .match(clauses, { field: "grade", op: c.op, value: c.value })
      .where(r.exists(clauses, { field: "grade" }))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind, metadataSeq: e.metadataSeq })
      .where(
        r.not(gradeMeetsOf, {
          identifier: e.identifier,
          op: c.op,
          seq: e.metadataSeq,
          value: c.value,
        }),
      )
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("timeAll", timeClause);
    const c = g.v(clauses, "timeAllCreatedAtClause");
    const e = g.v(LiveEntry, "timeAllCreatedAtKey");

    return r
      .match(clauses, { field: "createdAt", op: c.op, value: c.value })
      .where(r.exists(clauses, { field: "createdAt" }))
      .match(LiveEntry, { createdAt: e.createdAt, identifier: e.identifier, kind: listKind })
      .where(
        g.Logic.or([
          g.Logic.and([g.Logic.eq(c.op, "eq"), g.Logic.ne(e.createdAt, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "ge"), g.Logic.lt(e.createdAt, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "gt"), g.Logic.le(e.createdAt, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "le"), g.Logic.gt(e.createdAt, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "lt"), g.Logic.ge(e.createdAt, c.value)]),
        ]),
      )
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("timeAll", timeClause);
    const c = g.v(clauses, "timeAllUpdatedAtClause");
    const e = g.v(LiveEntry, "timeAllUpdatedAtKey");

    return r
      .match(clauses, { field: "updatedAt", op: c.op, value: c.value })
      .where(r.exists(clauses, { field: "updatedAt" }))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind, updatedAt: e.updatedAt })
      .where(
        g.Logic.or([
          g.Logic.and([g.Logic.eq(c.op, "eq"), g.Logic.ne(e.updatedAt, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "ge"), g.Logic.lt(e.updatedAt, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "gt"), g.Logic.le(e.updatedAt, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "le"), g.Logic.gt(e.updatedAt, c.value)]),
          g.Logic.and([g.Logic.eq(c.op, "lt"), g.Logic.ge(e.updatedAt, c.value)]),
        ]),
      )
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("countAll", countClause);
    const countMeetsOf = countMeets.bind({ clauses, kind: listKind });
    const c = g.v(clauses, "countAllClause");
    const e = g.v(LiveEntry, "countAllKey");

    return r
      .match(clauses, { op: c.op, value: c.value })
      .where(r.exists(clauses, {}))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind, version: e.version })
      .where(
        r.not(countMeetsOf, {
          identifier: e.identifier,
          number: e.version,
          op: c.op,
          value: c.value,
        }),
      )
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("metaAll", metaClause);
    const metaHoldsOf = metaHolds.bind({ clauses, kind: listKind });
    const c = g.v(clauses, "metaAllClause");
    const e = g.v(LiveEntry, "metaAllKey");

    return r
      .match(clauses, { depth: c.depth, op: c.op, path: c.path, value: c.value })
      .where(r.exists(clauses, {}))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind })
      .where(
        r.not(metaHoldsOf, {
          depth: c.depth,
          identifier: e.identifier,
          op: c.op,
          path: c.path,
          value: c.value,
        }),
      )
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const equals = textEquals.bind({
      clauses: r.relation("textAllNe", textNeClause),
      kind: listKind,
    });
    const { identifier } = g.v(equals, "textAllNeMet");

    return r.match(equals, { identifier }).find({ identifier });
  })
  .rule((r) => {
    const equals = timeEquals.bind({
      clauses: r.relation("timeAllNe", timeNeClause),
      kind: listKind,
    });
    const { identifier } = g.v(equals, "timeAllNeMet");

    return r.match(equals, { identifier }).find({ identifier });
  })
  .rule((r) => {
    const equals = countEquals.bind({
      clauses: r.relation("countAllNe", countNeClause),
      kind: listKind,
    });
    const { identifier } = g.v(equals, "countAllNeMet");

    return r.match(equals, { identifier }).find({ identifier });
  })
  .rule((r) => {
    const equals = metaEquals.bind({
      clauses: r.relation("metaAllNe", metaNeClause),
      kind: listKind,
    });
    const { identifier } = g.v(equals, "metaAllNeMet");

    return r.match(equals, { identifier }).find({ identifier });
  })
  .rule((r) => {
    const clauses = r.relation("itemFacets", itemFacetClause);
    const held = itemFacetHeldBy.bind({ clauses, kind: listKind });
    const c = g.v(clauses, "itemFacetsClause");
    const e = g.v(LiveEntry, "itemFacetsKey");

    return r
      .match(clauses, { facet: c.facet, value: c.value })
      .where(r.exists(clauses, {}))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind })
      .where(r.not(held, { facet: c.facet, identifier: e.identifier, value: c.value }))
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("modes", modeClause);
    const modeMeetsOf = modeMeets.bind({ clauses, kind: listKind });
    const c = g.v(clauses, "modesClause");
    const e = g.v(LiveEntry, "modesKey");

    return r
      .match(clauses, { mode: c.mode, value: c.value })
      .where(r.exists(clauses, {}))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind, version: e.version })
      .where(
        r.not(modeMeetsOf, {
          identifier: e.identifier,
          mode: c.mode,
          number: e.version,
          value: c.value,
        }),
      )
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("prompts", promptClause);
    const promptMeetsOf = promptMeets.bind({ clauses, kind: listKind });
    const c = g.v(clauses, "promptsClause");
    const e = g.v(LiveEntry, "promptsKey");

    return r
      .match(clauses, { term: c.term })
      .where(r.exists(clauses, {}))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind, version: e.version })
      .where(r.not(promptMeetsOf, { identifier: e.identifier, number: e.version, term: c.term }))
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("matchAll", matchClause);
    const matched = textMatches.bind({ clauses, kind: listKind });
    const c = g.v(clauses, "matchAllClause");
    const e = g.v(LiveEntry, "matchAllKey");

    return r
      .match(clauses, { clause: c.clause })
      .where(r.exists(clauses, {}))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind })
      .where(r.not(matched, { clause: c.clause, identifier: e.identifier }))
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("metaMatchAll", metaMatchClause);
    const matched = metaMatches.bind({ clauses, kind: listKind });
    const c = g.v(clauses, "metaMatchAllClause");
    const e = g.v(LiveEntry, "metaMatchAllKey");

    return r
      .match(clauses, { clause: c.clause })
      .where(r.exists(clauses, {}))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind })
      .where(r.not(matched, { clause: c.clause, identifier: e.identifier }))
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("rawXmlAll", rawXmlClause);
    const matched = sourceMatches.bind({ clauses, kind: listKind });
    const c = g.v(clauses, "rawXmlAllClause");
    const e = g.v(LiveEntry, "rawXmlAllKey");

    return r
      .match(clauses, { clause: c.clause })
      .where(r.exists(clauses, {}))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind })
      .where(r.not(matched, { clause: c.clause, identifier: e.identifier }))
      .find({ identifier: e.identifier });
  });

/**
 * Each live key of the kind some alternative `~` text clause matches under its own pattern, and
 * each some alternative `metadata.<path>~` clause does: the existence of {@link textMatches}' and
 * {@link metaMatches}' rows at the key, each pattern tested once per call (grizzle's pattern
 * sets read a test of a pattern list at its keys, as a set, wherever it stands). {@link anyHolds}
 * holds each as one rule.
 */
const textHeld = g.query(Timeback).rule((r) => {
  const matched = textMatches.bind({
    clauses: r.relation("matchAny", matchClause),
    kind: listKind,
  });
  const { identifier } = g.v(matched, "matchAnyMet");

  return r.match(matched, { identifier }).find({ identifier });
});
const metaHeld = g.query(Timeback).rule((r) => {
  const matched = metaMatches.bind({
    clauses: r.relation("metaMatchAny", metaMatchClause),
    kind: listKind,
  });
  const { identifier } = g.v(matched, "metaMatchAnyMet");

  return r.match(matched, { identifier }).find({ identifier });
});

/**
 * Each live key of the kind some alternative `rawXml~` clause matches: at each clause row, the
 * existence of {@link sourceMatches}' row at the key, the same shape as {@link allFails}' `r.not`
 * of it, so each is tested at the key a page or a count reads, its `SourceBytes` row probed by the
 * key's own source and k patterns tested over it: one shape for EVERY and ANY. (Read as the rows
 * of the bound query instead, as {@link textHeld} reads its own, grizzle before `22ffa2b2` lowered
 * the source as a read of every stored source at each key; docs/grizzle-findings.md.)
 */
const sourceHeld = g.query(Timeback).rule((r) => {
  const clauses = r.relation("rawXmlAny", rawXmlClause);
  const matched = sourceMatches.bind({ clauses, kind: listKind });
  const c = g.v(clauses, "rawXmlAnyClause");
  const e = g.v(LiveEntry, "rawXmlAnyKey");

  return r
    .match(clauses, { clause: c.clause })
    .where(r.exists(clauses, {}))
    .match(LiveEntry, { identifier: e.identifier, kind: listKind })
    .where(r.exists(matched, { clause: c.clause, identifier: e.identifier }))
    .find({ identifier: e.identifier });
});

/**
 * Each live key of the kind an alternative clause holds of: a positive clause its field meets, a
 * `!=` clause whose bound its field does not hold, each rule of one field gated as
 * {@link allFails}'s are.
 */
const anyHolds = g
  .query(Timeback)
  .rule((r) => {
    const holds = textHolds.bind({ clauses: r.relation("textAny", textClause), kind: listKind });
    const { identifier } = g.v(holds, "textAnyMet");

    return r.match(holds, { identifier }).find({ identifier });
  })
  .rule((r) => {
    const holds = timeHolds.bind({ clauses: r.relation("timeAny", timeClause), kind: listKind });
    const { identifier } = g.v(holds, "timeAnyMet");

    return r.match(holds, { identifier }).find({ identifier });
  })
  .rule((r) => {
    const holds = countHolds.bind({ clauses: r.relation("countAny", countClause), kind: listKind });
    const { identifier } = g.v(holds, "countAnyMet");

    return r.match(holds, { identifier }).find({ identifier });
  })
  .rule((r) => {
    const holds = metaHolds.bind({ clauses: r.relation("metaAny", metaClause), kind: listKind });
    const { identifier } = g.v(holds, "metaAnyMet");

    return r.match(holds, { identifier }).find({ identifier });
  })
  .rule((r) => {
    const clauses = r.relation("textAnyNe", textNeClause);
    const c = g.v(clauses, "textAnyNeIdentifierClause");
    const e = g.v(LiveEntry, "textAnyNeIdentifierKey");

    return r
      .match(clauses, { field: "identifier", value: c.value })
      .where(r.exists(clauses, { field: "identifier" }))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind })
      .where(g.Logic.ne(e.identifier, c.value))
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("textAnyNe", textNeClause);
    const c = g.v(clauses, "textAnyNeTitleClause");
    const e = g.v(LiveEntry, "textAnyNeTitleKey");

    return r
      .match(clauses, { field: "title", value: c.value })
      .where(r.exists(clauses, { field: "title" }))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind, titleOrder: e.titleOrder })
      .where(g.Logic.ne(e.titleOrder, c.value))
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("textAnyNe", textNeClause);
    const ownerEqualsOf = ownerEquals.bind({ clauses, kind: listKind });
    const c = g.v(clauses, "textAnyNeOwnerClause");
    const e = g.v(LiveEntry, "textAnyNeOwnerKey");

    return r
      .match(clauses, { field: "owner", value: c.value })
      .where(r.exists(clauses, { field: "owner" }))
      .match(LiveEntry, {
        hasOwner: e.hasOwner,
        identifier: e.identifier,
        kind: listKind,
        ownerSeq: e.ownerSeq,
      })
      .where(
        g.Logic.or([
          g.Logic.not(e.hasOwner),
          r.not(ownerEqualsOf, { identifier: e.identifier, seq: e.ownerSeq, value: c.value }),
        ]),
      )
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("textAnyNe", textNeClause);
    const typeEqualsOf = typeEquals.bind({ clauses, kind: listKind });
    const c = g.v(clauses, "textAnyNeTypeClause");
    const e = g.v(LiveEntry, "textAnyNeTypeKey");

    return r
      .match(clauses, { field: "type", value: c.value })
      .where(r.exists(clauses, { field: "type" }))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind, version: e.version })
      .where(r.not(typeEqualsOf, { identifier: e.identifier, number: e.version, value: c.value }))
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("textAnyNe", textNeClause);
    const subjectEqualsOf = subjectEquals.bind({ clauses, kind: listKind });
    const c = g.v(clauses, "textAnyNeSubjectClause");
    const e = g.v(LiveEntry, "textAnyNeSubjectKey");

    return r
      .match(clauses, { field: "subject", value: c.value })
      .where(r.exists(clauses, { field: "subject" }))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind, metadataSeq: e.metadataSeq })
      .where(
        r.not(subjectEqualsOf, { identifier: e.identifier, seq: e.metadataSeq, value: c.value }),
      )
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("textAnyNe", textNeClause);
    const gradeEqualsOf = gradeEquals.bind({ clauses, kind: listKind });
    const c = g.v(clauses, "textAnyNeGradeClause");
    const e = g.v(LiveEntry, "textAnyNeGradeKey");

    return r
      .match(clauses, { field: "grade", value: c.value })
      .where(r.exists(clauses, { field: "grade" }))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind, metadataSeq: e.metadataSeq })
      .where(r.not(gradeEqualsOf, { identifier: e.identifier, seq: e.metadataSeq, value: c.value }))
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("timeAnyNe", timeNeClause);
    const c = g.v(clauses, "timeAnyNeCreatedAtClause");
    const e = g.v(LiveEntry, "timeAnyNeCreatedAtKey");

    return r
      .match(clauses, { field: "createdAt", value: c.value })
      .where(r.exists(clauses, { field: "createdAt" }))
      .match(LiveEntry, { createdAt: e.createdAt, identifier: e.identifier, kind: listKind })
      .where(g.Logic.ne(e.createdAt, c.value))
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("timeAnyNe", timeNeClause);
    const c = g.v(clauses, "timeAnyNeUpdatedAtClause");
    const e = g.v(LiveEntry, "timeAnyNeUpdatedAtKey");

    return r
      .match(clauses, { field: "updatedAt", value: c.value })
      .where(r.exists(clauses, { field: "updatedAt" }))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind, updatedAt: e.updatedAt })
      .where(g.Logic.ne(e.updatedAt, c.value))
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("countAnyNe", countNeClause);
    const countEqualsFactOf = countEqualsFact.bind({ clauses, kind: listKind });
    const c = g.v(clauses, "countAnyNeClause");
    const e = g.v(LiveEntry, "countAnyNeKey");

    return r
      .match(clauses, { value: c.value })
      .where(r.exists(clauses, {}))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind, version: e.version })
      .where(
        r.not(countEqualsFactOf, { identifier: e.identifier, number: e.version, value: c.value }),
      )
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const clauses = r.relation("metaAnyNe", metaNeClause);
    const metaEqualsOf = metaEquals.bind({ clauses, kind: listKind });
    const c = g.v(clauses, "metaAnyNeClause");
    const e = g.v(LiveEntry, "metaAnyNeKey");

    return r
      .match(clauses, { depth: c.depth, path: c.path, value: c.value })
      .where(r.exists(clauses, {}))
      .match(LiveEntry, { identifier: e.identifier, kind: listKind })
      .where(
        r.not(metaEqualsOf, {
          depth: c.depth,
          identifier: e.identifier,
          path: c.path,
          value: c.value,
        }),
      )
      .find({ identifier: e.identifier });
  })
  .rule((r) => {
    const held = textHeld.bind({ kind: listKind, matchAny: r.relation("matchAny", matchClause) });
    const { identifier } = g.v(held, "matchAnyHeld");

    return r.match(held, { identifier }).find({ identifier });
  })
  .rule((r) => {
    const held = metaHeld.bind({
      kind: listKind,
      metaMatchAny: r.relation("metaMatchAny", metaMatchClause),
    });
    const { identifier } = g.v(held, "metaMatchAnyHeld");

    return r.match(held, { identifier }).find({ identifier });
  })
  .rule((r) => {
    const held = sourceHeld.bind({
      kind: listKind,
      rawXmlAny: r.relation("rawXmlAny", rawXmlClause),
    });
    const { identifier } = g.v(held, "rawXmlAnyHeld");

    return r.match(held, { identifier }).find({ identifier });
  });

/**
 * The clauses a filter requires, as a call sends them: each a relation of {@link allFails}'s, read
 * by the name the call states it under.
 *
 * @param r - The rule the clauses are read in.
 * @returns The relations.
 */
const requiredOf = (r: g.Rule<typeof TimebackLists>) => ({
  countAll: r.relation("countAll", countClause),
  countAllNe: r.relation("countAllNe", countNeClause),
  itemFacets: r.relation("itemFacets", itemFacetClause),
  matchAll: r.relation("matchAll", matchClause),
  metaAll: r.relation("metaAll", metaClause),
  metaAllNe: r.relation("metaAllNe", metaNeClause),
  metaMatchAll: r.relation("metaMatchAll", metaMatchClause),
  modes: r.relation("modes", modeClause),
  prompts: r.relation("prompts", promptClause),
  rawXmlAll: r.relation("rawXmlAll", rawXmlClause),
  textAll: r.relation("textAll", textClause),
  textAllNe: r.relation("textAllNe", textNeClause),
  timeAll: r.relation("timeAll", timeClause),
  timeAllNe: r.relation("timeAllNe", timeNeClause),
});

/**
 * The clauses a filter's alternatives are (its `OR`), as a call sends them: each a relation of
 * {@link anyHolds}'s.
 *
 * @param r - The rule the clauses are read in.
 * @returns The relations.
 */
const alternativesOf = (r: g.Rule<typeof TimebackLists>) => ({
  countAny: r.relation("countAny", countClause),
  countAnyNe: r.relation("countAnyNe", countNeClause),
  matchAny: r.relation("matchAny", matchClause),
  metaAny: r.relation("metaAny", metaClause),
  metaAnyNe: r.relation("metaAnyNe", metaNeClause),
  metaMatchAny: r.relation("metaMatchAny", metaMatchClause),
  rawXmlAny: r.relation("rawXmlAny", rawXmlClause),
  textAny: r.relation("textAny", textClause),
  textAnyNe: r.relation("textAnyNe", textNeClause),
  timeAny: r.relation("timeAny", timeClause),
  timeAnyNe: r.relation("timeAnyNe", timeNeClause),
});

/**
 * Every clause relation a filter's call sends, required and alternative: what a driven family's
 * member binds its driver's query to, beside the kind and the driver's own parameters.
 *
 * @param r - The rule the clauses are read in.
 * @returns The relations.
 */
const clausesOf = (r: g.Rule<typeof TimebackLists>) => ({
  ...requiredOf(r),
  ...alternativesOf(r),
});

/**
 * Each live key of the kind a filter lists: no required clause or facet fails of it, and an
 * alternative clause holds of it or none was sent.
 */
const matching = g.query(TimebackLists).rule((r) => {
  const alternatives = alternativesOf(r);
  const fails = allFails.bind({ ...requiredOf(r), kind: listKind });
  const holds = anyHolds.bind({ ...alternatives, kind: listKind });
  const { identifier } = g.v(LiveEntry, "matched");

  return r
    .match(LiveEntry, { identifier, kind: listKind })
    .where(
      g.Logic.and([
        r.not(fails, { identifier }),
        g.Logic.or([
          r.exists(holds, { identifier }),
          g.Logic.not(
            g.Logic.or([
              r.exists(alternatives.countAny, {}),
              r.exists(alternatives.countAnyNe, {}),
              r.exists(alternatives.matchAny, {}),
              r.exists(alternatives.metaAny, {}),
              r.exists(alternatives.metaAnyNe, {}),
              r.exists(alternatives.metaMatchAny, {}),
              r.exists(alternatives.rawXmlAny, {}),
              r.exists(alternatives.textAny, {}),
              r.exists(alternatives.textAnyNe, {}),
              r.exists(alternatives.timeAny, {}),
              r.exists(alternatives.timeAnyNe, {}),
            ]),
          ),
        ]),
      ]),
    )
    .find({ identifier });
});

/**
 * The keys a filter lists, as each driven family tests its driver's keys: {@link matching} bound to
 * every clause the call sends ({@link clausesOf}). The one composition point of every family, the
 * general walk and each driver alike: a clause kind a call may send is a relation of
 * {@link requiredOf} or {@link alternativesOf} and a rule of {@link allFails} or {@link anyHolds},
 * so a new one (a `rawXml~`) is added there once and every family tests it, by construction. A
 * driven family reads it at each key its driver yields (`g.Logic.or([noClauseOf(r),
 * r.exists(keptOf(r), { identifier })])`), a probe of the key's `LiveEntry` row and a probe a
 * clause, never the kind.
 *
 * @param r - The rule the driver's keys are tested in.
 * @returns The bound query.
 */
const keptOf = (r: g.Rule<typeof TimebackLists>) =>
  matching.bind({ ...clausesOf(r), kind: listKind });

/**
 * Whether the call sent no clause besides its driver: each clause relation read uncorrelated, an
 * `EXISTS` PostgreSQL runs once a call (its one-time filter). A driven family reads {@link keptOf}
 * at a key only when this fails, so a call of its driver alone probes nothing more a key.
 *
 * @param r - The rule the call is read in.
 * @returns The condition.
 */
const noClauseOf = (r: g.Rule<typeof TimebackLists>) => {
  const clauses = clausesOf(r);

  return g.Logic.not(
    g.Logic.or([
      r.exists(clauses.countAll, {}),
      r.exists(clauses.countAllNe, {}),
      r.exists(clauses.countAny, {}),
      r.exists(clauses.countAnyNe, {}),
      r.exists(clauses.itemFacets, {}),
      r.exists(clauses.matchAll, {}),
      r.exists(clauses.matchAny, {}),
      r.exists(clauses.metaAll, {}),
      r.exists(clauses.metaAllNe, {}),
      r.exists(clauses.metaAny, {}),
      r.exists(clauses.metaAnyNe, {}),
      r.exists(clauses.metaMatchAll, {}),
      r.exists(clauses.rawXmlAll, {}),
      r.exists(clauses.metaMatchAny, {}),
      r.exists(clauses.rawXmlAny, {}),
      r.exists(clauses.modes, {}),
      r.exists(clauses.prompts, {}),
      r.exists(clauses.textAll, {}),
      r.exists(clauses.textAllNe, {}),
      r.exists(clauses.textAny, {}),
      r.exists(clauses.textAnyNe, {}),
      r.exists(clauses.timeAll, {}),
      r.exists(clauses.timeAllNe, {}),
      r.exists(clauses.timeAny, {}),
      r.exists(clauses.timeAnyNe, {}),
    ]),
  );
};

/**
 * A kind's filtered listing driven by no clause, unordered: each live key of the kind the filter
 * lists, with the fields lists sort by, as `#timeback/logins.ts`'s unfiltered listing. A call none
 * of whose required clauses a driver reads (`!=` clauses alone, counts, `metadata.*`, an item's
 * test facets, `search=`, an `OR`) is answered here, never refused: a page walks the kind's live
 * keys in its own order by `LiveEntry`'s index of that order and tests each, until its window's
 * rows pass, O(offset + size / s) keys read, s the share of keys the filter keeps, and a probe a
 * clause each; at most the kind's live keys, which its count reads.
 */
const filteredOf = g.query(TimebackLists).rule((r) => {
  const listed = keptOf(r);
  const { at, createdAt, identifier, ordinal, titleOrder, updatedAt } = g.v(LiveEntry, "filtered");

  return r
    .match(listed, { identifier })
    .match(LiveEntry, { at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt })
    .find({ at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt });
});

/**
 * The owner a driven filter's `owner=` clause names: any value an `owner` clause's may be, so a
 * value no stored owner can be (past `OwnerSub`'s bytes or characters) lists nothing, as the
 * clause does among the others, never a refused call. It is read by its digest, and compared
 * whole.
 */
const ownerParam = g.param("owner", ListFactValue);

/**
 * A kind's filtered listing driven by its `owner=` clause, unordered: the owner's live keys of the
 * kind, one range of a {@link LiveOwner} index over the page's sort (its owner read by its digest),
 * each tested at its own key by {@link allFails} and {@link anyHolds}. A page reads the range in
 * its order and stops once its window's rows pass: O(log n + w) reads, w the owner's live keys up
 * to the window's end, at most d, the owner's live keys of the kind, plus a probe a clause a key
 * read; a count reads the d. Never the kind's other keys, a superseded owner's or a withdrawn key.
 */
const ownerDrivenOf = g.query(TimebackLists).rule((r) => {
  const { at, createdAt, identifier, ordinal, owner, titleOrder, updatedAt } = g.v(
    LiveOwner,
    "owned",
  );

  return r
    .match(LiveOwner, {
      at,
      createdAt,
      identifier,
      kind: listKind,
      ordinal,
      owner,
      ownerDigest: g.Crypto.sha256(ownerParam),
      titleOrder,
      updatedAt,
    })
    .where(
      g.Logic.and([
        g.Logic.eq(owner, ownerParam),
        g.Logic.or([noClauseOf(r), r.exists(keptOf(r), { identifier })]),
      ]),
    )
    .find({ at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt });
});

/**
 * The facet and value a facet-driven filter requires (`filterFacet*`): any value a clause's may
 * be, so a value no key holds lists nothing. It is read by its digest, and compared whole.
 */
const facetParam = g.param("facet", g.closedId(ListFacet));
const facetValueParam = g.param("value", ListFactValue);

/**
 * The walked row's identifier and folded title a row-local `~` test reads: a `~` clause's row of
 * the key's own text (its identifier or its title) is tested on the row a facet-driven family
 * walks (`LiveFacet`'s `identifier` and `titleFolded`, its key's, grizzle-derived from
 * `LiveEntry`), never by a probe of the key's `LiveEntry` row (lane FILTER-F, c11).
 */
const rowIdentifierParam = g.param("rowIdentifier", DocumentIdentifier);
const rowTitleParam = g.param("rowTitle", ListFold);

/**
 * Each row of a `~` clause list whose clause number holds a row of another field than the key's own
 * text, its identifier or its title (an owner's, a type's, a subject's or a grade's): the clauses
 * {@link keptOf} tests at the key, whole, every row of such a clause among them.
 */
const keyedMatchRows = g.query(TimebackLists).rule((r) => {
  const rows = r.relation("rows", matchClause);
  const c = g.v(rows, "keyedMatchRow");
  const other = g.v(rows, "keyedMatchOther");

  return r
    .match(rows, { clause: c.clause, field: c.field, pattern: c.pattern })
    .match(rows, { clause: c.clause, field: other.field })
    .where(
      g.Logic.not(
        g.Logic.or([g.Logic.eq(other.field, "identifier"), g.Logic.eq(other.field, "title")]),
      ),
    )
    .find({ clause: c.clause, field: c.field, pattern: c.pattern });
});

/**
 * Each clause number of a `~` clause list some row of which holds at the walked row: an
 * identifier's row matched against the row's identifier, a title's against its folded title,
 * each under the clause's own pattern (`isu`, upstream's `~*`), as {@link textMatches} reads them
 * of the key's `LiveEntry` row.
 */
const rowLocalHolds = g.query(TimebackLists).rule((r) => {
  const rows = r.relation("rows", matchClause);
  const d = g.v(rows, "rowLocalRow");

  return r
    .match(rows, { clause: d.clause, field: d.field, pattern: d.pattern })
    .where(
      g.Logic.or([
        g.Logic.and([
          g.Logic.eq(d.field, "identifier"),
          g.Text.matches(rowIdentifierParam, d.pattern),
        ]),
        g.Logic.and([g.Logic.eq(d.field, "title"), g.Text.matches(rowTitleParam, d.pattern)]),
      ]),
    )
    .find({ clause: d.clause });
});

/**
 * Each required `~` clause, every row of it of the key's own text, that fails at the walked row:
 * no row of it holds there. A required clause of another field is {@link keptOf}'s, at the key.
 */
const rowLocalFails = g.query(TimebackLists).rule((r) => {
  const rows = r.relation("rows", matchClause);
  const c = g.v(rows, "rowLocalClause");

  return r
    .match(rows, { clause: c.clause })
    .where(
      g.Logic.and([
        r.not(keyedMatchRows.bind({ rows }), { clause: c.clause }),
        r.not(
          rowLocalHolds.bind({ rowIdentifier: rowIdentifierParam, rowTitle: rowTitleParam, rows }),
          { clause: c.clause },
        ),
      ]),
    )
    .find({ clause: c.clause });
});

/**
 * The keys a facet-driven filter lists besides its required `~` clauses of the key's own text:
 * {@link matching} bound to every clause the call sends but those, which the walked row tests
 * ({@link rowLocalFails}).
 *
 * @param r - The rule the driver's keys are tested in.
 * @returns The bound query.
 */
const keptBesidesRowOf = (r: g.Rule<typeof TimebackLists>) => {
  const clauses = clausesOf(r);

  return matching.bind({
    ...clauses,
    kind: listKind,
    matchAll: keyedMatchRows.bind({ rows: clauses.matchAll }),
  });
};

/**
 * Whether the call sent no clause besides its driver but required `~` clauses of the key's own
 * text: {@link noClauseOf} with the required `~` clauses read as {@link keyedMatchRows}.
 *
 * @param r - The rule the call is read in.
 * @returns The condition.
 */
const noClauseBesidesRowOf = (r: g.Rule<typeof TimebackLists>) => {
  const clauses = clausesOf(r);

  return g.Logic.not(
    g.Logic.or([
      r.exists(clauses.countAll, {}),
      r.exists(clauses.countAllNe, {}),
      r.exists(clauses.countAny, {}),
      r.exists(clauses.countAnyNe, {}),
      r.exists(clauses.itemFacets, {}),
      r.exists(keyedMatchRows.bind({ rows: clauses.matchAll }), {}),
      r.exists(clauses.matchAny, {}),
      r.exists(clauses.metaAll, {}),
      r.exists(clauses.metaAllNe, {}),
      r.exists(clauses.metaAny, {}),
      r.exists(clauses.metaAnyNe, {}),
      r.exists(clauses.metaMatchAll, {}),
      r.exists(clauses.metaMatchAny, {}),
      r.exists(clauses.modes, {}),
      r.exists(clauses.prompts, {}),
      r.exists(clauses.textAll, {}),
      r.exists(clauses.textAllNe, {}),
      r.exists(clauses.textAny, {}),
      r.exists(clauses.textAnyNe, {}),
      r.exists(clauses.timeAll, {}),
      r.exists(clauses.timeAllNe, {}),
      r.exists(clauses.timeAny, {}),
      r.exists(clauses.timeAnyNe, {}),
    ]),
  );
};

/**
 * A kind's filtered listing driven by one equality facet it requires (lane ITEM-FACET): the live
 * keys of the kind holding the facet's value, one range of a {@link LiveFacet} index over the
 * page's sort (the value read by its digest), each tested at its own key by {@link allFails} and
 * {@link anyHolds}. An item's `subject=` or `grade=` is the items some live test of that subject
 * or grade names (LiveFacet's item rows of those facets); a test's is its own current metadata's;
 * an item's `type=` its version's. A page reads the range in its order and stops once its window's
 * rows pass: O(log n + w) reads, w the facet's keys up to the window's end, at most d, the
 * facet's live keys of the kind, plus a probe a clause a key read; a count reads the d. Never the
 * kind's other keys, a test's refs or a withdrawn key. The driving facet is the call's own
 * parameters and is not sent again among the clauses.
 */
const facetDrivenOf = g.query(TimebackLists).rule((r) => {
  const { at, createdAt, identifier, ordinal, titleFolded, titleOrder, updatedAt, value } = g.v(
    LiveFacet,
    "faceted",
  );

  return r
    .match(LiveFacet, {
      at,
      createdAt,
      facet: facetParam,
      identifier,
      kind: listKind,
      ordinal,
      titleFolded,
      titleOrder,
      updatedAt,
      value,
      valueDigest: g.Crypto.sha256(facetValueParam),
    })
    .where(
      g.Logic.and([
        g.Logic.eq(value, facetValueParam),
        r.not(
          rowLocalFails.bind({
            rowIdentifier: identifier,
            rowTitle: titleFolded,
            rows: clausesOf(r).matchAll,
          }),
          {},
        ),
        g.Logic.or([noClauseBesidesRowOf(r), r.exists(keptBesidesRowOf(r), { identifier })]),
      ]),
    )
    .find({ at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt });
});

/**
 * The facet and value an item-facet-driven filter requires (`filterItemFacet*`): a test's
 * `subject` or `grade`, any value a clause's may be. It is read by its digest, and compared whole.
 */
const itemFacetParam = g.param("facet", g.closedId(ListFacet, { only: ["grade", "subject"] }));
const itemFacetValueParam = g.param("value", ListFactValue);

/**
 * The items' filtered listing driven by a `subject=` or `grade=` facet it requires (lane
 * ITEM-FACET), unordered: each live item some live test holding the facet's value names, read
 * outward from the facet's tests, one range of a {@link LiveFacet} index (the value read by its
 * digest), each test's live version by its key, its document by its key, its item refs by
 * `ReferenceTarget`'s key prefix, and each item's `LiveEntry` row by its key, each item once
 * whatever the number of tests naming it; and each tested at its own key by {@link allFails} and
 * {@link anyHolds}. No stored fact keeps the facet's items in an item's order (grizzle holds such a
 * fact live: it joins a test's unit to an item's, and no key reaches the tests that hold an item,
 * docs/grizzle-findings.md), so a page reads the facet's population, r refs of t tests, and orders
 * its d items: O(t + r + d log d) reads and a sort a page, a count O(t + r). Never the kind's
 * other keys or the tests of other values. The driving facet is the call's own parameters and is
 * not sent again among the clauses.
 */
const itemFacetDrivenOf = g.query(TimebackLists).rule((r) => {
  const test = g.v(LiveFacet, "itemFacetDriver");
  const { version } = g.v(LiveEntry, "itemFacetDriverTest");
  const { package: pkg, path } = g.v(VersionDocument, "itemFacetDriverDocument");
  const { at, createdAt, identifier, ordinal, titleOrder, updatedAt } = g.v(
    LiveEntry,
    "itemFacetDriven",
  );

  return r
    .match(LiveFacet, {
      facet: itemFacetParam,
      identifier: test.identifier,
      kind: test.kind,
      value: test.value,
      valueDigest: g.Crypto.sha256(itemFacetValueParam),
    })
    .match(LiveEntry, { identifier: test.identifier, kind: test.kind, version })
    .match(VersionDocument, {
      identifier: test.identifier,
      kind: test.kind,
      number: version,
      package: pkg,
      path,
    })
    .match(ReferenceTarget, { identifier, kind: listKind, package: pkg, path, refKind: "itemRef" })
    .match(LiveEntry, { at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt })
    .where(
      g.Logic.and([
        g.Logic.eq(test.kind, "test"),
        g.Logic.eq(test.value, itemFacetValueParam),
        g.Logic.or([noClauseOf(r), r.exists(keptOf(r), { identifier })]),
      ]),
    )
    .find({ at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt });
});

/**
 * The first instant an owner's window reads: TimeBack's `updatedAt>='…'` beside its `owner=`
 * clause, in microseconds since the epoch, a document time's base.
 */
const ownerSince = g.param("since", g.int8);

/**
 * A kind's filtered listing driven by its `owner=` clause and the `updatedAt>=` clause beside it,
 * unordered: the owner's live keys of the kind updated at or after `since`, one range of
 * {@link LiveOwner}'s `(kind, owner, ownerDigest, updatedAt, …)` index (its owner read by its
 * digest), each key's listed fields read by a probe of its {@link LiveEntry} row, and each tested
 * at its own key by {@link allFails} and {@link anyHolds}. Its window is read whole and sorted
 * into the page's order, since the range is in no sort but `updatedAt`'s: O(log n + w) reads and a
 * sort of the w, w the owner's live keys of the kind in the window, plus a probe a clause a key
 * read, never the owner's keys updated before `since` (TimeBack's sync of one owner's changes
 * since a day, 98 % of its `owner=` and `updatedAt>=` calls, reads 116,456 of an owner's 972,248
 * items). The range reads `LiveOwner`'s `updatedAt` alone, so no index in another field's order
 * can serve it: the sort is the page's, by construction.
 */
const ownerSinceDrivenOf = g.query(TimebackLists).rule((r) => {
  const { identifier, updatedAt: ownedAt } = g.v(LiveOwner, "ownedSince");
  const { at, createdAt, ordinal, titleOrder, updatedAt } = g.v(LiveEntry, "ownedSinceEntry");

  return r
    .match(LiveOwner, {
      identifier,
      kind: listKind,
      owner: ownerParam,
      ownerDigest: g.Crypto.sha256(ownerParam),
      updatedAt: ownedAt,
    })
    .match(LiveEntry, { at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt })
    .where(
      g.Logic.and([
        g.Logic.ge(g.Type.base(ownedAt), ownerSince),
        g.Logic.or([noClauseOf(r), r.exists(keptOf(r), { identifier })]),
      ]),
    )
    .find({ at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt });
});

/**
 * The half-open range a time-range driver reads, in microseconds since the epoch, a document
 * time's base: `from` inclusive, `before` exclusive. TimeBack's comparisons map onto it exactly,
 * its times being whole microseconds: `>t` is `from` t+1, `>=t` `from` t, `<t` `before` t, `<=t`
 * `before` t+1, and an open side the int8 bound.
 */
const rangeFrom = g.param("from", g.int8);
const rangeBefore = g.param("before", g.int8);

/**
 * A kind's filtered listing driven by its `updatedAt` (or `createdAt`) range when no other
 * driver's clause is required (TimeBack's `updatedAt>'…'`, `updatedAt>='…' AND updatedAt<'…'`,
 * `createdAt` the same, beside `type=`, a `~`, a `rawXml~` or nothing), unordered: the live keys of
 * the kind whose field lies in `[from, before)`, one range of `LiveEntry`'s `(kind, <field>,
 * ordinal, identifier)` index, each tested at its own key by {@link keptOf} when the call sent a
 * clause besides ({@link noClauseOf}). A page in the field's own order reads the range in that
 * order and stops at its window: O(log n + offset + size / s), s the share of the range the other
 * clauses keep; a page in any other order (the other time field, the title, or identifier:
 * primer's keyset `after=` sweep) reads the range whole, index-only, and sorts its top window:
 * O(log n + w) and a sort of the w, w the range's live keys, the same at any cursor; a count reads
 * the w. A sweep of k pages reads k w; the general walk in identifier order would instead read the
 * kind's keys from the anchor and each row's heap, O(size / s) a page, s the range's share,
 * cheaper only where w far exceeds size / s (a small limit over a wide window): the choice
 * grizzle's walk-or-driven gate makes by construction. At primer's shape (w 70,587 of 4.69M items,
 * limit 1000) a window and sort page is 19–24 ms and a sweep about 1.5 s, the walk's sweep 23.7 s.
 * Never the kind's keys outside the
 * range. The range is the call's own parameters, not sent again among the clauses.
 */
const updatedInDrivenOf = g.query(TimebackLists).rule((r) => {
  const { at, createdAt, identifier, ordinal, titleOrder, updatedAt } = g.v(
    LiveEntry,
    "rangeEntry",
  );

  return r
    .match(LiveEntry, { at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt })
    .where(
      g.Logic.and([
        g.Logic.ge(g.Type.base(updatedAt), rangeFrom),
        g.Logic.lt(g.Type.base(updatedAt), rangeBefore),
        g.Logic.or([noClauseOf(r), r.exists(keptOf(r), { identifier })]),
      ]),
    )
    .find({ at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt });
});

/**
 * The listing driven by a `createdAt` range, as {@link updatedInDrivenOf} is by an `updatedAt` one.
 */
const createdInDrivenOf = g.query(TimebackLists).rule((r) => {
  const { at, createdAt, identifier, ordinal, titleOrder, updatedAt } = g.v(
    LiveEntry,
    "rangeEntry",
  );

  return r
    .match(LiveEntry, { at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt })
    .where(
      g.Logic.and([
        g.Logic.ge(g.Type.base(createdAt), rangeFrom),
        g.Logic.lt(g.Type.base(createdAt), rangeBefore),
        g.Logic.or([noClauseOf(r), r.exists(keptOf(r), { identifier })]),
      ]),
    )
    .find({ at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt });
});

/**
 * The folded term a prompt-driven filter's `search=` clause names, TimeBack's items' `search=`
 * folded by `#timeback/fold.ts` `folded` as the general family's `prompts` clause's is.
 */
const promptTermParam = g.param("term", ListFold);

/**
 * An item filter's listing driven by a `search=` clause it requires (lane FILTER-F, c10),
 * unordered: each item version whose folded prompt holds the term as a substring, upstream's
 * `lower(body->> 'qti-prompt-text') LIKE '%' || term || '%'` with `%`, `_` and `\\` escaped, which
 * `g.Text.contains` states literally, read in one pass over `VersionPrompt`, joined to its key's
 * `LiveEntry` row at that row's own version, so an earlier version's prompt drops out there; each
 * key then tested at its own key by {@link keptOf} when the call sent a clause besides
 * ({@link noClauseOf}), the rest of the `search=` terms among them. Its bound is O(|VersionPrompt| +
 * m log m), m the live keys the term matches: the order of upstream's sequential scan of its items,
 * and never a walk of the kind's keys in page order testing each key's prompt through its
 * `LiveEntry` row. A test's kind holds no prompt, so its listing is empty. The term is the call's
 * own parameter, not sent again among the clauses.
 */
const promptDrivenOf = g.query(TimebackLists).rule((r) => {
  const { identifier, number, promptFolded } = g.v(VersionPrompt, "promptDriver");
  const { at, createdAt, ordinal, titleOrder, updatedAt } = g.v(LiveEntry, "promptEntry");

  return r
    .match(VersionPrompt, { identifier, kind: listKind, number, promptFolded })
    .where(g.Text.contains(promptFolded, promptTermParam))
    .match(LiveEntry, {
      at,
      createdAt,
      identifier,
      kind: listKind,
      ordinal,
      titleOrder,
      updatedAt,
      version: number,
    })
    .where(g.Logic.or([noClauseOf(r), r.exists(keptOf(r), { identifier })]))
    .find({ at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt });
});

/**
 * The direction a list's ties run in, against its sort's (TimeBack's `column ASC, id DESC`).
 */
const against = { asc: "desc", desc: "asc" } as const;

/**
 * Build a filtered listing driven by no clause in one sort, its ties as an unfiltered list's.
 *
 * @param sort - The field.
 * @param order - The direction.
 * @returns The ordered query.
 */
const filteredListingOf = (sort: "createdAt" | "titleOrder" | "updatedAt", order: "asc" | "desc") =>
  filteredOf.orderBy(
    [sort, order],
    ["ordinal", against[order]],
    ["identifier", against[order]],
    ["at", against[order]],
  );

/**
 * Build a filtered listing driven by no clause in identifier order.
 *
 * @param order - The direction.
 * @returns The ordered query.
 */
const filteredIdentifierListingOf = (order: "asc" | "desc") =>
  filteredOf.orderBy(["identifier", order], ["at", order]);

/**
 * Build a filtered listing driven by its `owner=` clause in one sort, its ties as an unfiltered
 * list's.
 *
 * @param sort - The field.
 * @param order - The direction.
 * @returns The ordered query.
 */
const ownerListingOf = (sort: "createdAt" | "titleOrder" | "updatedAt", order: "asc" | "desc") =>
  ownerDrivenOf.orderBy(
    [sort, order],
    ["ordinal", against[order]],
    ["identifier", against[order]],
    ["at", against[order]],
  );

/**
 * Build a filtered listing driven by its `owner=` clause in identifier order.
 *
 * @param order - The direction.
 * @returns The ordered query.
 */
const ownerIdentifierListingOf = (order: "asc" | "desc") =>
  ownerDrivenOf.orderBy(["identifier", order], ["at", order]);

/**
 * Build a filtered listing driven by its `owner=` and `updatedAt>=` clauses in one sort other
 * than `updatedAt` (whose list is {@link ownerListingOf}'s, its range in the page's order), its
 * ties as an unfiltered list's.
 *
 * @param sort - The field.
 * @param order - The direction.
 * @returns The ordered query.
 */
const ownerSinceListingOf = (sort: "createdAt" | "titleOrder", order: "asc" | "desc") =>
  ownerSinceDrivenOf.orderBy(
    [sort, order],
    ["ordinal", against[order]],
    ["identifier", against[order]],
    ["at", against[order]],
  );

/**
 * Build a filtered listing driven by its `owner=` and `updatedAt>=` clauses in identifier order.
 *
 * @param order - The direction.
 * @returns The ordered query.
 */
const ownerSinceIdentifierListingOf = (order: "asc" | "desc") =>
  ownerSinceDrivenOf.orderBy(["identifier", order], ["at", order]);

/**
 * Build a filtered listing driven by a time range in one sort, its ties as an unfiltered list's.
 *
 * @param driven - The range's driven query.
 * @param sort - The field.
 * @param order - The direction.
 * @returns The ordered query.
 */
const rangeListingOf = (
  driven: typeof updatedInDrivenOf,
  sort: "createdAt" | "titleOrder" | "updatedAt",
  order: "asc" | "desc",
) =>
  driven.orderBy(
    [sort, order],
    ["ordinal", against[order]],
    ["identifier", against[order]],
    ["at", against[order]],
  );

/**
 * Build a filtered listing driven by a time range in identifier order.
 *
 * @param driven - The range's driven query.
 * @param order - The direction.
 * @returns The ordered query.
 */
const rangeIdentifierListingOf = (driven: typeof updatedInDrivenOf, order: "asc" | "desc") =>
  driven.orderBy(["identifier", order], ["at", order]);

/**
 * Build a filtered listing driven by a `search=` clause in one sort, its ties as an unfiltered
 * list's.
 *
 * @param sort - The field.
 * @param order - The direction.
 * @returns The ordered query.
 */
const promptListingOf = (sort: "createdAt" | "titleOrder" | "updatedAt", order: "asc" | "desc") =>
  promptDrivenOf.orderBy(
    [sort, order],
    ["ordinal", against[order]],
    ["identifier", against[order]],
    ["at", against[order]],
  );

/**
 * Build a filtered listing driven by a `search=` clause in identifier order.
 *
 * @param order - The direction.
 * @returns The ordered query.
 */
const promptIdentifierListingOf = (order: "asc" | "desc") =>
  promptDrivenOf.orderBy(["identifier", order], ["at", order]);

/**
 * Build a filtered listing driven by one facet it requires in one sort, its ties as an unfiltered
 * list's.
 *
 * @param sort - The field.
 * @param order - The direction.
 * @returns The ordered query.
 */
const facetListingOf = (sort: "createdAt" | "titleOrder" | "updatedAt", order: "asc" | "desc") =>
  facetDrivenOf.orderBy(
    [sort, order],
    ["ordinal", against[order]],
    ["identifier", against[order]],
    ["at", against[order]],
  );

/**
 * Build a filtered listing driven by one facet it requires in identifier order.
 *
 * @param order - The direction.
 * @returns The ordered query.
 */
const facetIdentifierListingOf = (order: "asc" | "desc") =>
  facetDrivenOf.orderBy(["identifier", order], ["at", order]);

/**
 * Build an items' filtered listing driven by a test facet in one sort, its ties as an unfiltered
 * list's.
 *
 * @param sort - The field.
 * @param order - The direction.
 * @returns The ordered query.
 */
const itemFacetListingOf = (
  sort: "createdAt" | "titleOrder" | "updatedAt",
  order: "asc" | "desc",
) =>
  itemFacetDrivenOf.orderBy(
    [sort, order],
    ["ordinal", against[order]],
    ["identifier", against[order]],
    ["at", against[order]],
  );

/**
 * Build an items' filtered listing driven by a test facet in identifier order.
 *
 * @param order - The direction.
 * @returns The ordered query.
 */
const itemFacetIdentifierListingOf = (order: "asc" | "desc") =>
  itemFacetDrivenOf.orderBy(["identifier", order], ["at", order]);

/**
 * A filtered list's `total` driven by no clause: the count of the rows {@link filteredOf}, which its
 * pages read, holds, so its total and its pages are one relation by construction (lane
 * LIVE-COUNT).
 */
export const filterCountOf = g.answered(
  g.query(TimebackLists).rule((r) => {
    const listed = filteredOf.bind({
      ...clausesOf(r),
      ...clausesOf(r),
      ...clausesOf(r),
      ...clausesOf(r),
      ...clausesOf(r),
      ...clausesOf(r),
      kind: listKind,
    });
    const { at, createdAt, identifier, ordinal, titleOrder, updatedAt } = g.v(listed, "counted");

    return r
      .match(listed, { at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt })
      .find({ found: r.count() });
  }),
);

/**
 * A filtered list's `total` driven by a time range: the range's live keys the other clauses keep.
 *
 * @param driven - The range's driven query.
 * @returns The member.
 */
const rangeCountOf = (driven: typeof updatedInDrivenOf) =>
  g.answered(
    g.query(TimebackLists).rule((r) => {
      const listed = driven.bind({
        ...clausesOf(r),
        before: rangeBefore,
        from: rangeFrom,
        kind: listKind,
      });
      const { at, createdAt, identifier, ordinal, titleOrder, updatedAt } = g.v(
        listed,
        "rangeCounted",
      );

      return r
        .match(listed, {
          at,
          createdAt,
          identifier,
          kind: listKind,
          ordinal,
          titleOrder,
          updatedAt,
        })
        .find({ found: r.count() });
    }),
  );

/**
 * A filtered list's `total` driven by an `updatedAt` range, and by a `createdAt` range.
 */
export const filterUpdatedInCountOf = rangeCountOf(updatedInDrivenOf);
export const filterCreatedInCountOf = rangeCountOf(createdInDrivenOf);

/**
 * A filtered list's `total` driven by a `search=` clause: the term's live items the other clauses
 * keep.
 */
export const filterPromptCountOf = g.answered(
  g.query(TimebackLists).rule((r) => {
    const listed = promptDrivenOf.bind({ ...clausesOf(r), kind: listKind, term: promptTermParam });
    const { at, createdAt, identifier, ordinal, titleOrder, updatedAt } = g.v(
      listed,
      "promptCounted",
    );

    return r
      .match(listed, { at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt })
      .find({ found: r.count() });
  }),
);

/**
 * A filtered list's `total` driven by its `owner=` and `updatedAt>=` clauses.
 */
export const filterOwnerSinceCountOf = g.answered(
  g.query(TimebackLists).rule((r) => {
    const listed = ownerSinceDrivenOf.bind({
      ...clausesOf(r),
      ...clausesOf(r),
      ...clausesOf(r),
      ...clausesOf(r),
      ...clausesOf(r),
      ...clausesOf(r),
      kind: listKind,
      owner: ownerParam,
      since: ownerSince,
    });
    const { at, createdAt, identifier, ordinal, titleOrder, updatedAt } = g.v(
      listed,
      "ownerSinceCounted",
    );

    return r
      .match(listed, { at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt })
      .find({ found: r.count() });
  }),
);

/**
 * A filtered list's `total` driven by its `owner=` clause.
 */
export const filterOwnerCountOf = g.answered(
  g.query(TimebackLists).rule((r) => {
    const listed = ownerDrivenOf.bind({
      ...clausesOf(r),
      ...clausesOf(r),
      ...clausesOf(r),
      ...clausesOf(r),
      ...clausesOf(r),
      ...clausesOf(r),
      kind: listKind,
      owner: ownerParam,
    });
    const { at, createdAt, identifier, ordinal, titleOrder, updatedAt } = g.v(
      listed,
      "ownerCounted",
    );

    return r
      .match(listed, { at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt })
      .find({ found: r.count() });
  }),
);

/**
 * A filtered list's `total` driven by one facet it requires.
 */
export const filterFacetCountOf = g.answered(
  g.query(TimebackLists).rule((r) => {
    const listed = facetDrivenOf.bind({
      ...clausesOf(r),
      ...clausesOf(r),
      ...clausesOf(r),
      ...clausesOf(r),
      ...clausesOf(r),
      ...clausesOf(r),
      facet: facetParam,
      kind: listKind,
      value: facetValueParam,
    });
    const { at, createdAt, identifier, ordinal, titleOrder, updatedAt } = g.v(
      listed,
      "facetCounted",
    );

    return r
      .match(listed, { at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt })
      .find({ found: r.count() });
  }),
);

/**
 * A filtered list's `total` driven by a test facet its items require.
 */
export const filterItemFacetCountOf = g.answered(
  g.query(TimebackLists).rule((r) => {
    const listed = itemFacetDrivenOf.bind({
      ...clausesOf(r),
      ...clausesOf(r),
      ...clausesOf(r),
      ...clausesOf(r),
      ...clausesOf(r),
      ...clausesOf(r),
      facet: itemFacetParam,
      kind: listKind,
      value: itemFacetValueParam,
    });
    const { at, createdAt, identifier, ordinal, titleOrder, updatedAt } = g.v(
      listed,
      "itemFacetCounted",
    );

    return r
      .match(listed, { at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt })
      .find({ found: r.count() });
  }),
);

/**
 * The keys a filter of `identifier=` clauses names (TimeBack's `identifier = 'a' OR identifier =
 * 'b' OR …`, or one such clause), any number of them (241 at the most one call sent in 86 days of
 * traffic), each as a stored identifier is: a value no stored identifier can be names no key, and
 * the caller leaves it out.
 */
const keyClause = { identifier: DocumentIdentifier } as const;

/**
 * A kind's filtered listing driven by the keys its `identifier=` clauses name, unordered: each
 * named key's `LiveEntry` row, one probe a key at its `(kind, identifier)`, live keys alone, each
 * tested at its own key by {@link allFails} and {@link anyHolds} for the facets and any other
 * clause sent. The `identifier=` clauses are its `keys` parameter alone, sent in neither `textAll`
 * nor `textAny`. Its bound is O(k log n) reads for any k, the keys named (a name sent twice read
 * as one), plus a probe a clause a key and a sort of the k rows; never the kind's other keys. It
 * drives before every other keyed clause of an `AND`: at most k rows, fixed by the call.
 */
const identifiersDrivenOf = g.query(TimebackLists).rule((r) => {
  const { identifier } = g.v(r.relation("keys", keyClause), "named");
  const { at, createdAt, ordinal, titleOrder, updatedAt } = g.v(LiveEntry, "namedEntry");

  return r
    .match(r.relation("keys", keyClause), { identifier })
    .match(LiveEntry, { at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt })
    .where(g.Logic.and([g.Logic.or([noClauseOf(r), r.exists(keptOf(r), { identifier })])]))
    .find({ at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt });
});

/**
 * Build a filtered listing driven by the keys its `identifier=` clauses name in one sort, its ties
 * as an unfiltered list's.
 *
 * @param sort - The field.
 * @param order - The direction.
 * @returns The ordered query.
 */
const identifiersListingOf = (
  sort: "createdAt" | "titleOrder" | "updatedAt",
  order: "asc" | "desc",
) =>
  identifiersDrivenOf.orderBy(
    [sort, order],
    ["ordinal", against[order]],
    ["identifier", against[order]],
    ["at", against[order]],
  );

/**
 * Build a filtered listing driven by the keys its `identifier=` clauses name in identifier order.
 *
 * @param order - The direction.
 * @returns The ordered query.
 */
const identifiersIdentifierListingOf = (order: "asc" | "desc") =>
  identifiersDrivenOf.orderBy(["identifier", order], ["at", order]);

/**
 * A filtered list's `total` driven by the keys its `identifier=` clauses name.
 */
export const filterIdentifiersCountOf = g.answered(
  g.query(TimebackLists).rule((r) => {
    const listed = identifiersDrivenOf.bind({
      ...clausesOf(r),
      keys: r.relation("keys", keyClause),
      ...clausesOf(r),
      ...clausesOf(r),
      ...clausesOf(r),
      kind: listKind,
    });
    const { at, createdAt, identifier, ordinal, titleOrder, updatedAt } = g.v(
      listed,
      "identifiersCounted",
    );

    return r
      .match(listed, { at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt })
      .find({ found: r.count() });
  }),
);

/**
 * The title a driven filter's `title=` clause names, as its order key (`titleOrderOf` of the
 * title's UTF-8 bytes, which the caller computes, as it does for every `title` clause): any value a
 * `title` clause's may be, so a key no stored title has lists nothing, never a refused call.
 */
const titleParam = g.param("title", ListFactValue);

/**
 * A kind's filtered listing driven by its `title=` clause, unordered: the live keys whose title's
 * order key is the clause's, one equality range of `LiveEntry`'s `(kind, title_order, …)` index,
 * each tested at its own key by {@link allFails} and {@link anyHolds}. A title's order key
 * (`titleOrderOf` of `#timeback/fold.ts`) maps its UTF-8 bytes one to one, so equal keys are equal
 * titles, byte for byte (TimeBack's `title = $1` under `COLLATE "C"`): titles that differ in case,
 * in whitespace or in one byte are other ranges. Its bound is O(log n + d) reads, d the title's
 * live keys, plus a probe a clause a key and a sort of the d rows; a page in title order reads the
 * range in its own order and sorts nothing. Never the kind's other keys. The `title=` clause is
 * its `title` parameter alone, left out of `textAll`; it drives after an `identifier=` set and
 * before `owner=` and `metadata.<path>=`: one equality range of the title's keys.
 */
const titledDrivenOf = g.query(TimebackLists).rule((r) => {
  const { at, createdAt, identifier, ordinal, titleOrder, updatedAt } = g.v(LiveEntry, "titled");

  return r
    .match(LiveEntry, { at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt })
    .where(
      g.Logic.and([
        g.Logic.eq(titleOrder, titleParam),
        g.Logic.or([noClauseOf(r), r.exists(keptOf(r), { identifier })]),
      ]),
    )
    .find({ at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt });
});

/**
 * Build a filtered listing driven by its `title=` clause in one sort, its ties as an unfiltered
 * list's.
 *
 * @param sort - The field.
 * @param order - The direction.
 * @returns The ordered query.
 */
const titledListingOf = (sort: "createdAt" | "titleOrder" | "updatedAt", order: "asc" | "desc") =>
  titledDrivenOf.orderBy(
    [sort, order],
    ["ordinal", against[order]],
    ["identifier", against[order]],
    ["at", against[order]],
  );

/**
 * Build a filtered listing driven by its `title=` clause in identifier order.
 *
 * @param order - The direction.
 * @returns The ordered query.
 */
const titledIdentifierListingOf = (order: "asc" | "desc") =>
  titledDrivenOf.orderBy(["identifier", order], ["at", order]);

/**
 * A filtered list's `total` driven by its `title=` clause.
 */
export const filterTitledCountOf = g.answered(
  g.query(TimebackLists).rule((r) => {
    const listed = titledDrivenOf.bind({
      ...clausesOf(r),
      ...clausesOf(r),
      ...clausesOf(r),
      kind: listKind,
      title: titleParam,
    });
    const { at, createdAt, identifier, ordinal, titleOrder, updatedAt } = g.v(
      listed,
      "titledCounted",
    );

    return r
      .match(listed, { at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt })
      .find({ found: r.count() });
  }),
);

/**
 * The path and value a driven filter's `metadata.<path>=` clause names: the path's keys (`depth`
 * of them, joined by `.`) as a `metadata.*` clause's, and the value compared whole.
 */
const metaDepthParam = g.param("metaDepth", g.natural);
const metaPathParam = g.param("metaPath", MetadataPath);
const metaValueParam = g.param("metaValue", MetadataText);

/**
 * A kind's filtered listing driven by its `metadata.<path>=` clause, unordered: each string at the
 * path equal to the value, of any change of a key of the kind, one range of `MetadataString`'s
 * `(kind, depth, path, value_digest)` index (the value read by its digest, then compared whole),
 * joined to its key's `LiveEntry` row at that row's `metadataSeq`, so a string an earlier change
 * stated, or a withdrawn key's, drops out there; each key then tested at its own key by
 * {@link allFails} and {@link anyHolds}. It lists what the general family's `metaAll` clause of the
 * same path and value lists: some string at the path of the key's current metadata equals it
 * (TimeBack's lax jsonpath, an array's strings each a string at its path). A string is distinct at
 * a key's change, so a key is listed once. Its bound is O(log n + h) reads, h the strings at the
 * path equal to the value over every change of the kind's keys, plus a probe of `LiveEntry` a
 * string, a probe a clause a key and a sort of the keys; never the kind's other keys.
 *
 * Stored metadata holds strings alone as rows ({@link MetadataString}), so a clause's quoted value
 * never equals a number, a boolean or null the JSON stores, whatever their text; that TimeBack's
 * jsonpath compared them so (`"2"` against `2` unequal) is unproven against upstream: the replay
 * records keep each call's URL and status alone, never the rows it listed.
 *
 * The clause is its `metaDepth`, `metaPath` and `metaValue` parameters alone, left out of
 * `metaAll`. It drives last of the keyed clauses of an `AND`, after `owner=`: a recorded default,
 * not a bound, since neither bounds the other (h, the value's strings, against an owner's walk in
 * the page's order that stops at the window).
 */
const metadataDrivenOf = g.query(TimebackLists).rule((r) => {
  const { identifier, seq, value } = g.v(MetadataString, "metadataDriver");
  const { at, createdAt, ordinal, titleOrder, updatedAt } = g.v(LiveEntry, "metadataEntry");

  return r
    .match(MetadataString, {
      depth: metaDepthParam,
      identifier,
      kind: listKind,
      path: metaPathParam,
      seq,
      value,
      valueDigest: g.Crypto.sha256(metaValueParam),
    })
    .match(LiveEntry, {
      at,
      createdAt,
      hasMetadata: true,
      identifier,
      kind: listKind,
      metadataSeq: seq,
      ordinal,
      titleOrder,
      updatedAt,
    })
    .where(
      g.Logic.and([
        g.Logic.eq(value, metaValueParam),
        g.Logic.or([noClauseOf(r), r.exists(keptOf(r), { identifier })]),
      ]),
    )
    .find({ at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt });
});

/**
 * Build a filtered listing driven by its `metadata.<path>=` clause in one sort, its ties as an
 * unfiltered list's.
 *
 * @param sort - The field.
 * @param order - The direction.
 * @returns The ordered query.
 */
const metadataListingOf = (sort: "createdAt" | "titleOrder" | "updatedAt", order: "asc" | "desc") =>
  metadataDrivenOf.orderBy(
    [sort, order],
    ["ordinal", against[order]],
    ["identifier", against[order]],
    ["at", against[order]],
  );

/**
 * Build a filtered listing driven by its `metadata.<path>=` clause in identifier order.
 *
 * @param order - The direction.
 * @returns The ordered query.
 */
const metadataIdentifierListingOf = (order: "asc" | "desc") =>
  metadataDrivenOf.orderBy(["identifier", order], ["at", order]);

/**
 * A filtered list's `total` driven by its `metadata.<path>=` clause.
 */
export const filterMetadataCountOf = g.answered(
  g.query(TimebackLists).rule((r) => {
    const listed = metadataDrivenOf.bind({
      ...clausesOf(r),
      ...clausesOf(r),
      kind: listKind,
      metaDepth: metaDepthParam,
      metaPath: metaPathParam,
      metaValue: metaValueParam,
    });
    const { at, createdAt, identifier, ordinal, titleOrder, updatedAt } = g.v(
      listed,
      "metadataCounted",
    );

    return r
      .match(listed, { at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt })
      .find({ found: r.count() });
  }),
);

/**
 * The kinds a driven `metadata.<path>~` filter reads: items and tests, TimeBack's
 * `metadata.<path>~` lists (an item's `skillId`, `calculator`, `ruler`; a test's `orgId`,
 * `authorId`). Each clause row drives one range of `MetadataString`'s `(kind, depth, path, …)`
 * index at the row's path (grizzle's relation-parameter probe law), so a call reads its paths'
 * strings of the kind, never the kind's other strings. A stimulus is listed by no
 * `metadata.<path>~` clause, so a call naming one is refused at the boundary, the call's input
 * error, before any SQL.
 */
const patternKind = g.param("kind", g.closedId(DocumentRoot, { only: ["item", "test"] }));

/**
 * The `metadata.<path>~` clauses a driven filter's alternatives are (one, or an `OR` of them,
 * TimeBack's `metadata.orgId~'a' OR metadata.authorId~'b'`): each row a clause, its number in the
 * caller's list (`clause`), its path's keys (`depth` of them, joined by `.`, as a `metadata.*`
 * clause's) and its pattern, read blind to case under `iu` (TimeBack's `like_regex … flag "i"`).
 * The heading is the general family's `metaMatchClause`, so a row moves between the two unchanged.
 */
const metaDriveClause = {
  clause: g.str.bytes(8),
  depth: g.natural,
  path: MetadataPath,
  pattern: g.Text.patternColumn("iu"),
} as const;

/**
 * A kind's filtered listing driven by its `metadata.<path>~` clause, unordered: each string at the
 * path, of any change of a key of the kind, one range of `MetadataString`'s `(kind, depth, path,
 * …)` index, its value tested by the call's pattern (TimeBack's `like_regex … flag "i"`) in the
 * driving rule itself, never in a sub-link, joined to its key's `LiveEntry` row at that row's
 * `metadataSeq`, so a string an earlier change stated, or a withdrawn key's, drops out there; each
 * key then tested at its own key by {@link allFails} and {@link anyHolds}, and listed once however
 * many of its strings match. A key whose metadata holds no string at the path is never read. Its
 * bound is O(log n + p), p the strings at the path over every change of the kind's keys, each
 * tested in time linear in its bytes, plus a probe of `LiveEntry` a matching string, a probe a
 * clause a key and a sort of the keys; never the kind's other keys.
 *
 * The clause is its `metaDepth`, `metaPath` and `metaPattern` parameters alone, sent in no other
 * relation. A pattern the grammar refuses fails the call before any SQL, grizzle's
 * `PatternRefused`, the call's input error naming `metaPattern`.
 */
const metaPatternDrivenOf = g.query(TimebackLists).rule((r) => {
  const { depth, path, pattern } = g.v(r.relation("metaDrive", metaDriveClause), "metaDriveRow");
  const { identifier, seq, value } = g.v(MetadataString, "metaPatternDriver");
  const { at, createdAt, ordinal, titleOrder, updatedAt } = g.v(LiveEntry, "metaPatternEntry");

  return r
    .match(r.relation("metaDrive", metaDriveClause), { depth, path, pattern })
    .match(MetadataString, { depth, identifier, kind: patternKind, path, seq, value })
    .match(LiveEntry, {
      at,
      createdAt,
      hasMetadata: true,
      identifier,
      kind: patternKind,
      metadataSeq: seq,
      ordinal,
      titleOrder,
      updatedAt,
    })
    .where(
      g.Logic.and([
        g.Text.matches(value, pattern),
        g.Logic.or([
          noClauseOf(r),
          r.exists(matching.bind({ ...clausesOf(r), kind: patternKind }), { identifier }),
        ]),
      ]),
    )
    .find({ at, createdAt, identifier, kind: patternKind, ordinal, titleOrder, updatedAt });
});

/**
 * Build a filtered listing driven by its `metadata.<path>~` clause in one sort, its ties as an
 * unfiltered list's.
 *
 * @param sort - The field.
 * @param order - The direction.
 * @returns The ordered query.
 */
const metaPatternListingOf = (
  sort: "createdAt" | "titleOrder" | "updatedAt",
  order: "asc" | "desc",
) =>
  metaPatternDrivenOf.orderBy(
    [sort, order],
    ["ordinal", against[order]],
    ["identifier", against[order]],
    ["at", against[order]],
  );

/**
 * Build a filtered listing driven by its `metadata.<path>~` clause in identifier order.
 *
 * @param order - The direction.
 * @returns The ordered query.
 */
const metaPatternIdentifierListingOf = (order: "asc" | "desc") =>
  metaPatternDrivenOf.orderBy(["identifier", order], ["at", order]);

/**
 * A filtered list's `total` driven by its `metadata.<path>~` clause.
 */
export const filterMetaPatternCountOf = g.answered(
  g.query(TimebackLists).rule((r) => {
    const listed = metaPatternDrivenOf.bind({
      ...clausesOf(r),
      kind: patternKind,
      metaDrive: r.relation("metaDrive", metaDriveClause),
    });
    const { at, createdAt, identifier, ordinal, titleOrder, updatedAt } = g.v(
      listed,
      "metaPatternCounted",
    );

    return r
      .match(listed, {
        at,
        createdAt,
        identifier,
        kind: patternKind,
        ordinal,
        titleOrder,
        updatedAt,
      })
      .find({ found: r.count() });
  }),
);

/**
 * The filtered lists whose cost the call's input bounds, the reader's (`#timeback/logins.ts`
 * `timebackReaderOf`): the keys a filter of `identifier=` clauses names (`filterIdentifiers*`),
 * every sort a keyed and numbered window, and their count, O(k log n) reads for the k keys named
 * and a probe a clause a key, never the kind's other keys. A page's replies are its kind's
 * `itemRepliesOf`, `stimulusRepliesOf` or `testRepliesOf`.
 */
export const filterPageMembers = {
  filterIdentifiersCountOf,
  filterIdentifiersCreatedAtAsc: g.answered(g.paged(identifiersListingOf("createdAt", "asc"))),
  filterIdentifiersCreatedAtDesc: g.answered(g.paged(identifiersListingOf("createdAt", "desc"))),
  filterIdentifiersIdentifierAsc: g.answered(g.paged(identifiersIdentifierListingOf("asc"))),
  filterIdentifiersIdentifierDesc: g.answered(g.paged(identifiersIdentifierListingOf("desc"))),
  filterIdentifiersTitleAsc: g.answered(g.paged(identifiersListingOf("titleOrder", "asc"))),
  filterIdentifiersTitleDesc: g.answered(g.paged(identifiersListingOf("titleOrder", "desc"))),
  filterIdentifiersUpdatedAtAsc: g.answered(g.paged(identifiersListingOf("updatedAt", "asc"))),
  filterIdentifiersUpdatedAtDesc: g.answered(g.paged(identifiersListingOf("updatedAt", "desc"))),
} as const;

/**
 * The filtered lists whose cost the store's data bounds, not the call's input, the scan login's
 * (`#timeback/logins.ts` `timebackScanOf`): every sort of the unfiltered lists, each a keyed and
 * numbered window, and their count, driven by no clause (`filter*`, a walk of the kind's live keys,
 * each tested), by a `title=` clause (`filterTitled*`, O(d), d the title's live keys, sorted), by
 * an `owner=` clause the filter requires (`filterOwner*`, O(d) for the owner's d live keys where
 * the other clauses fail), by it and an `updatedAt>=` clause beside it (`filterOwnerSince*`, O(w)
 * for the owner's w keys in the window, sorted), by one equality facet it requires (`filterFacet*`)
 * by an item's test facet (`filterItemFacet*`), O(d) for the value's d keys, each tested by the
 * other clauses, by a `metadata.<path>=` clause (`filterMetadata*`), O(log n + h), h the value's
 * strings of every change, by `metadata.<path>~` clauses (`filterMetaPattern*`), O(log n + p) a
 * row, p its path's strings of every change, or by an `updatedAt` or `createdAt` range
 * (`filterUpdatedIn*`, `filterCreatedIn*`), O(log n + w), w the range's live keys, or by an items'
 * `search=` term (`filterPrompt*`), one pass over `VersionPrompt`, O(|VersionPrompt| + m log m);
 * each count reads every key the filter admits, at worst the kind's live keys. A page's replies are
 * its kind's `itemRepliesOf`, `stimulusRepliesOf` or `testRepliesOf`.
 */
export const filterScanMembers = {
  filterCountOf,
  filterCreatedAtAsc: g.answered(g.paged(filteredListingOf("createdAt", "asc"))),
  filterCreatedAtDesc: g.answered(g.paged(filteredListingOf("createdAt", "desc"))),
  filterCreatedInCountOf,
  filterCreatedInCreatedAtAsc: g.answered(
    g.paged(rangeListingOf(createdInDrivenOf, "createdAt", "asc")),
  ),
  filterCreatedInCreatedAtDesc: g.answered(
    g.paged(rangeListingOf(createdInDrivenOf, "createdAt", "desc")),
  ),
  filterCreatedInIdentifierAsc: g.answered(
    g.paged(rangeIdentifierListingOf(createdInDrivenOf, "asc")),
  ),
  filterCreatedInIdentifierDesc: g.answered(
    g.paged(rangeIdentifierListingOf(createdInDrivenOf, "desc")),
  ),
  filterCreatedInTitleAsc: g.answered(
    g.paged(rangeListingOf(createdInDrivenOf, "titleOrder", "asc")),
  ),
  filterCreatedInTitleDesc: g.answered(
    g.paged(rangeListingOf(createdInDrivenOf, "titleOrder", "desc")),
  ),
  filterCreatedInUpdatedAtAsc: g.answered(
    g.paged(rangeListingOf(createdInDrivenOf, "updatedAt", "asc")),
  ),
  filterCreatedInUpdatedAtDesc: g.answered(
    g.paged(rangeListingOf(createdInDrivenOf, "updatedAt", "desc")),
  ),
  filterFacetCountOf,
  filterFacetCreatedAtAsc: g.answered(g.paged(facetListingOf("createdAt", "asc"))),
  filterFacetCreatedAtDesc: g.answered(g.paged(facetListingOf("createdAt", "desc"))),
  filterFacetIdentifierAsc: g.answered(g.paged(facetIdentifierListingOf("asc"))),
  filterFacetIdentifierDesc: g.answered(g.paged(facetIdentifierListingOf("desc"))),
  filterFacetTitleAsc: g.answered(g.paged(facetListingOf("titleOrder", "asc"))),
  filterFacetTitleDesc: g.answered(g.paged(facetListingOf("titleOrder", "desc"))),
  filterFacetUpdatedAtAsc: g.answered(g.paged(facetListingOf("updatedAt", "asc"))),
  filterFacetUpdatedAtDesc: g.answered(g.paged(facetListingOf("updatedAt", "desc"))),
  filterIdentifierAsc: g.answered(g.paged(filteredIdentifierListingOf("asc"))),
  filterIdentifierDesc: g.answered(g.paged(filteredIdentifierListingOf("desc"))),
  filterItemFacetCountOf,
  filterItemFacetCreatedAtAsc: g.answered(g.paged(itemFacetListingOf("createdAt", "asc"))),
  filterItemFacetCreatedAtDesc: g.answered(g.paged(itemFacetListingOf("createdAt", "desc"))),
  filterItemFacetIdentifierAsc: g.answered(g.paged(itemFacetIdentifierListingOf("asc"))),
  filterItemFacetIdentifierDesc: g.answered(g.paged(itemFacetIdentifierListingOf("desc"))),
  filterItemFacetTitleAsc: g.answered(g.paged(itemFacetListingOf("titleOrder", "asc"))),
  filterItemFacetTitleDesc: g.answered(g.paged(itemFacetListingOf("titleOrder", "desc"))),
  filterItemFacetUpdatedAtAsc: g.answered(g.paged(itemFacetListingOf("updatedAt", "asc"))),
  filterItemFacetUpdatedAtDesc: g.answered(g.paged(itemFacetListingOf("updatedAt", "desc"))),
  filterMetaPatternCountOf,
  filterMetaPatternCreatedAtAsc: g.answered(g.paged(metaPatternListingOf("createdAt", "asc"))),
  filterMetaPatternCreatedAtDesc: g.answered(g.paged(metaPatternListingOf("createdAt", "desc"))),
  filterMetaPatternIdentifierAsc: g.answered(g.paged(metaPatternIdentifierListingOf("asc"))),
  filterMetaPatternIdentifierDesc: g.answered(g.paged(metaPatternIdentifierListingOf("desc"))),
  filterMetaPatternTitleAsc: g.answered(g.paged(metaPatternListingOf("titleOrder", "asc"))),
  filterMetaPatternTitleDesc: g.answered(g.paged(metaPatternListingOf("titleOrder", "desc"))),
  filterMetaPatternUpdatedAtAsc: g.answered(g.paged(metaPatternListingOf("updatedAt", "asc"))),
  filterMetaPatternUpdatedAtDesc: g.answered(g.paged(metaPatternListingOf("updatedAt", "desc"))),
  filterMetadataCountOf,
  filterMetadataCreatedAtAsc: g.answered(g.paged(metadataListingOf("createdAt", "asc"))),
  filterMetadataCreatedAtDesc: g.answered(g.paged(metadataListingOf("createdAt", "desc"))),
  filterMetadataIdentifierAsc: g.answered(g.paged(metadataIdentifierListingOf("asc"))),
  filterMetadataIdentifierDesc: g.answered(g.paged(metadataIdentifierListingOf("desc"))),
  filterMetadataTitleAsc: g.answered(g.paged(metadataListingOf("titleOrder", "asc"))),
  filterMetadataTitleDesc: g.answered(g.paged(metadataListingOf("titleOrder", "desc"))),
  filterMetadataUpdatedAtAsc: g.answered(g.paged(metadataListingOf("updatedAt", "asc"))),
  filterMetadataUpdatedAtDesc: g.answered(g.paged(metadataListingOf("updatedAt", "desc"))),
  filterOwnerCountOf,
  filterOwnerCreatedAtAsc: g.answered(g.paged(ownerListingOf("createdAt", "asc"))),
  filterOwnerCreatedAtDesc: g.answered(g.paged(ownerListingOf("createdAt", "desc"))),
  filterOwnerIdentifierAsc: g.answered(g.paged(ownerIdentifierListingOf("asc"))),
  filterOwnerIdentifierDesc: g.answered(g.paged(ownerIdentifierListingOf("desc"))),
  filterOwnerSinceCountOf,
  filterOwnerSinceCreatedAtAsc: g.answered(g.paged(ownerSinceListingOf("createdAt", "asc"))),
  filterOwnerSinceCreatedAtDesc: g.answered(g.paged(ownerSinceListingOf("createdAt", "desc"))),
  filterOwnerSinceIdentifierAsc: g.answered(g.paged(ownerSinceIdentifierListingOf("asc"))),
  filterOwnerSinceIdentifierDesc: g.answered(g.paged(ownerSinceIdentifierListingOf("desc"))),
  filterOwnerSinceTitleAsc: g.answered(g.paged(ownerSinceListingOf("titleOrder", "asc"))),
  filterOwnerSinceTitleDesc: g.answered(g.paged(ownerSinceListingOf("titleOrder", "desc"))),
  filterOwnerTitleAsc: g.answered(g.paged(ownerListingOf("titleOrder", "asc"))),
  filterOwnerTitleDesc: g.answered(g.paged(ownerListingOf("titleOrder", "desc"))),
  filterOwnerUpdatedAtAsc: g.answered(g.paged(ownerListingOf("updatedAt", "asc"))),
  filterOwnerUpdatedAtDesc: g.answered(g.paged(ownerListingOf("updatedAt", "desc"))),
  filterPromptCountOf,
  filterPromptCreatedAtAsc: g.answered(g.paged(promptListingOf("createdAt", "asc"))),
  filterPromptCreatedAtDesc: g.answered(g.paged(promptListingOf("createdAt", "desc"))),
  filterPromptIdentifierAsc: g.answered(g.paged(promptIdentifierListingOf("asc"))),
  filterPromptIdentifierDesc: g.answered(g.paged(promptIdentifierListingOf("desc"))),
  filterPromptTitleAsc: g.answered(g.paged(promptListingOf("titleOrder", "asc"))),
  filterPromptTitleDesc: g.answered(g.paged(promptListingOf("titleOrder", "desc"))),
  filterPromptUpdatedAtAsc: g.answered(g.paged(promptListingOf("updatedAt", "asc"))),
  filterPromptUpdatedAtDesc: g.answered(g.paged(promptListingOf("updatedAt", "desc"))),
  filterTitleAsc: g.answered(g.paged(filteredListingOf("titleOrder", "asc"))),
  filterTitleDesc: g.answered(g.paged(filteredListingOf("titleOrder", "desc"))),
  filterTitledCountOf,
  filterTitledCreatedAtAsc: g.answered(g.paged(titledListingOf("createdAt", "asc"))),
  filterTitledCreatedAtDesc: g.answered(g.paged(titledListingOf("createdAt", "desc"))),
  filterTitledIdentifierAsc: g.answered(g.paged(titledIdentifierListingOf("asc"))),
  filterTitledIdentifierDesc: g.answered(g.paged(titledIdentifierListingOf("desc"))),
  filterTitledTitleAsc: g.answered(g.paged(titledListingOf("titleOrder", "asc"))),
  filterTitledTitleDesc: g.answered(g.paged(titledListingOf("titleOrder", "desc"))),
  filterTitledUpdatedAtAsc: g.answered(g.paged(titledListingOf("updatedAt", "asc"))),
  filterTitledUpdatedAtDesc: g.answered(g.paged(titledListingOf("updatedAt", "desc"))),
  filterUpdatedAtAsc: g.answered(g.paged(filteredListingOf("updatedAt", "asc"))),
  filterUpdatedAtDesc: g.answered(g.paged(filteredListingOf("updatedAt", "desc"))),
  filterUpdatedInCountOf,
  filterUpdatedInCreatedAtAsc: g.answered(
    g.paged(rangeListingOf(updatedInDrivenOf, "createdAt", "asc")),
  ),
  filterUpdatedInCreatedAtDesc: g.answered(
    g.paged(rangeListingOf(updatedInDrivenOf, "createdAt", "desc")),
  ),
  filterUpdatedInIdentifierAsc: g.answered(
    g.paged(rangeIdentifierListingOf(updatedInDrivenOf, "asc")),
  ),
  filterUpdatedInIdentifierDesc: g.answered(
    g.paged(rangeIdentifierListingOf(updatedInDrivenOf, "desc")),
  ),
  filterUpdatedInTitleAsc: g.answered(
    g.paged(rangeListingOf(updatedInDrivenOf, "titleOrder", "asc")),
  ),
  filterUpdatedInTitleDesc: g.answered(
    g.paged(rangeListingOf(updatedInDrivenOf, "titleOrder", "desc")),
  ),
  filterUpdatedInUpdatedAtAsc: g.answered(
    g.paged(rangeListingOf(updatedInDrivenOf, "updatedAt", "asc")),
  ),
  filterUpdatedInUpdatedAtDesc: g.answered(
    g.paged(rangeListingOf(updatedInDrivenOf, "updatedAt", "desc")),
  ),
} as const;
