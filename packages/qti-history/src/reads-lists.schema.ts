/**
 * Timeback's live lists: a kind's live listing in every sort, paged, and
 * the replies of one page's keys, the reader's (O(log n + size) a window); and the reads whose cost
 * the kind's live keys bound, the scan login's: the live count, the items' search (`query=`, a
 * folded substring) and the tests' and stimuli's pattern search (`query=`, a pattern), each paged,
 * and their counts.
 *
 * A list's order is its sort, then its ties against it: the key's `ordinal` (TimeBack's own
 * identity for a loaded key, the floor plus the database's clock for a create), then its
 * identifier, then `at`, so the order is total, as TimeBack broke its ties by its rows' insert
 * order against the sort (`column ASC, id DESC`). One index, the sort ascending and its ties
 * descending, serves a sort read either way. Identifiers are distinct among a kind's live keys, so
 * an identifier order's ties, none, are broken by `at` alone.
 *
 * @module
 */

import * as gSchema from "@bjornpagen/grizzle/schema";
import { DocumentRoot } from "@qti-pie/qti/qti/rosters.schema.ts";
import {
  bodySlotsOf,
  jsonMediaOf,
  jsonSlotsOf,
  metadataOf,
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
import { DocumentIdentifier, ListFold } from "#qti-history/relations.schema.ts";
import { LiveEntry, TimebackLists } from "#qti-history/schema.schema.ts";

/**
 * The installation's top level, every program's layer.
 */
const qti = TimebackLists.layer;

/**
 * A list's direction.
 */
export type Order = "asc" | "desc";

/**
 * The fields a list sorts by beside its key's identifier.
 */
export type ListSort = "createdAt" | "titleOrder" | "updatedAt";

/**
 * The direction a list's ties run in, against its sort's.
 */
const against = { asc: "desc", desc: "asc" } as const;

/**
 * An ordering term of a direction.
 */
const toward = (order: Order) => (order === "asc" ? gSchema.asc : gSchema.desc);

/**
 * A listing's attribute, as an order names it.
 */
type OrderField = Parameters<typeof gSchema.asc>[0];

/**
 * The attributes every listing holds: its key, `at`, and the fields lists sort by.
 */
export interface ListFields {
  readonly at: OrderField;
  readonly createdAt: OrderField;
  readonly identifier: OrderField;
  readonly ordinal: OrderField;
  readonly titleOrder: OrderField;
  readonly updatedAt: OrderField;
}

/**
 * A listing's order in one sort, its ties against it ({@link ListSort}).
 */
export const sortedBy = (sort: ListSort, order: Order) => (h: ListFields) =>
  [
    toward(order)(h[sort]),
    toward(against[order])(h.ordinal),
    toward(against[order])(h.identifier),
    toward(against[order])(h.at),
  ] as const;

/**
 * A listing's order by identifier, its ties, none, broken by `at` alone.
 */
export const identifierSortedBy = (order: Order) => (h: ListFields) =>
  [toward(order)(h.identifier), toward(order)(h.at)] as const;

/**
 * The kind a list reads.
 */
const kindParam = { kind: DocumentRoot.one } as const;

/**
 * A kind's live listing, unordered: each row `LiveEntry`'s key and the fields lists sort by. Its
 * rows carry `LiveEntry`'s whole key (`at` with the document's key), so the read is a range of rows
 * already distinct, never a DISTINCT, which would sort every live key of the kind before a page. A
 * window is one range of the index over its order and one key probe of `LiveEntry` a row it keeps,
 * so a window `after` a key costs its size.
 */
const listedOf = (name: string) =>
  gSchema
    .query(name, qti)
    .params(kindParam)
    .rule((r, p) => {
      const { e } = r.vars({ e: LiveEntry });
      return r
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
 * A kind's live listing in one sort, paged.
 */
const listingOf = (name: string, sort: ListSort, order: Order) =>
  listedOf(name).page(sortedBy(sort, order), gSchema.keyset);

/**
 * A kind's live listing in identifier order, paged.
 */
const identifierListingOf = (name: string, order: Order) =>
  listedOf(name).page(identifierSortedBy(order), gSchema.keyset);

/**
 * A kind and an items' search's term, folded as each listing's folds are.
 */
const searchParams = { kind: DocumentRoot.one, term: ListFold } as const;

/**
 * A kind's live listing of the keys whose folded title or folded identifier holds the folded search
 * term (items' `query=`, TimeBack's case-blind substring over the two), unordered. One rule over
 * `LiveEntry`, the two substrings its one disjunction, so a call walks the kind's live keys once
 * and lists each once, whichever field holds the term (two rules, one a field, read the kind's
 * range twice). It reads `LiveEntry` alone, never a version's text, but no index serves an
 * unanchored substring: its cost is the kind's live keys, not its page.
 *
 * Its kind is a variable its selection holds equal to the parameter, not the parameter itself:
 * {@link searchCountOf} reads it bound, and a bound read's heading is its projection's, each
 * attribute a variable's type.
 */
const searchMatchesNamed = (name: string) =>
  gSchema
    .query(name, qti)
    .params(searchParams)
    .rule((r, p) => {
      const { e } = r.vars({ e: LiveEntry });
      return r
        .atom(LiveEntry, {
          at: e.at,
          createdAt: e.createdAt,
          identifier: e.identifier,
          identifierFolded: e.identifierFolded,
          kind: e.kind,
          ordinal: e.ordinal,
          titleFolded: e.titleFolded,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
        })
        .select(gSchema.eq(e.kind, p.kind))
        .select(gSchema.or(gSchema.contains(e.titleFolded, p.term), gSchema.contains(e.identifierFolded, p.term)))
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
 * The items' search, unordered: the one rule every `search*` member pages, and
 * {@link searchCountOf} counts.
 */
export const searchMatchesOf = searchMatchesNamed("searchMatchesOf");

/**
 * A kind and a tests' or stimuli's `query=` pattern, read blind to case (TimeBack's `~*`), `.`
 * matching a line break.
 */
const patternParams = { kind: DocumentRoot.one, q: gSchema.pattern("i", "s") } as const;

/**
 * A kind's live listing of the keys whose folded title or folded identifier holds a match of the
 * call's pattern, unordered: the tests' and stimuli's `query=`, TimeBack's `lower(title) ~* q OR
 * lower(identifier) ~* q`, unanchored. Items keep {@link searchMatchesOf}'s folded substring. One
 * rule over `LiveEntry`, the two matches its one disjunction, so each live key is read once and
 * listed once, whichever field holds the match.
 *
 * Where it differs from upstream: the subject is the fold, Unicode's full lowercase mapping in NFC,
 * not PostgreSQL's `lower` under `en_US.utf8`: a title in no NFC is matched in NFC; and grizzle
 * folds the pattern by simple case folding, never as `~*` reads it, which differs on the code
 * points its documentation tables.
 *
 * Cost: O(live keys of the kind) per call, each key's two folds tested in time linear in their
 * bytes. No index serves an unanchored match, so it reads the kind's range of `LiveEntry` once and
 * no other kind's rows and no other relation; each fold is proved within PostgreSQL's regex bound
 * by its type (`ListFold`, `IdentifierFold`).
 *
 * Its kind is a variable, as {@link searchMatchesOf}'s, so {@link patternCountOf} reads it bound.
 */
const patternMatchesNamed = (name: string) =>
  gSchema
    .query(name, qti)
    .params(patternParams)
    .rule((r, p) => {
      const { e } = r.vars({ e: LiveEntry });
      return r
        .atom(LiveEntry, {
          at: e.at,
          createdAt: e.createdAt,
          identifier: e.identifier,
          identifierFolded: e.identifierFolded,
          kind: e.kind,
          ordinal: e.ordinal,
          titleFolded: e.titleFolded,
          titleOrder: e.titleOrder,
          updatedAt: e.updatedAt,
        })
        .select(gSchema.eq(e.kind, p.kind))
        .select(gSchema.or(gSchema.matches(e.titleFolded, p.q), gSchema.matches(e.identifierFolded, p.q)))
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
 * The tests' and stimuli's pattern search, unordered: the one rule every `pattern*` member pages
 * and its count counts.
 */
export const patternMatchesOf = patternMatchesNamed("patternMatchesOf");

/**
 * A kind's count of live keys: a list's `total` with no filter. A count of every key of a kind can
 * be kept in no row without every write of the kind waiting on that row (grizzle stores no
 * aggregate whose groups span units), so it counts `LiveEntry`'s range of the kind: its cost is the
 * kind's live keys, as TimeBack's count was.
 */
export const liveCountOf = gSchema
  .query("liveCountOf", qti)
  .params(kindParam)
  .rule((r, p) => {
    const { e } = r.vars({ e: LiveEntry });
    return r
      .atom(LiveEntry, {
        at: e.at,
        createdAt: e.createdAt,
        identifier: e.identifier,
        identifierFolded: e.identifierFolded,
        kind: p.kind,
        ordinal: e.ordinal,
        titleFolded: e.titleFolded,
        titleOrder: e.titleOrder,
        updatedAt: e.updatedAt,
        version: e.version,
      })
      .project({ live: r.count() });
  });

/**
 * A kind's count of the live keys its search finds: the items' search's `total`, the count of the
 * rows {@link searchMatchesOf}, the one search every `search*` member pages, holds. It reads every
 * live key of the kind, as the search does.
 */
export const searchCountOf = gSchema
  .query("searchCountOf", qti)
  .params(searchParams)
  .rule((r, p) => {
    const matches = searchMatchesOf.bind({ kind: p.kind, term: p.term });
    const { m } = r.vars({ m: matches });
    return r
      .atom(matches, {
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
 * A kind's count of the live keys its pattern search finds, the `query=` list's `total`: the rows
 * of {@link patternMatchesOf}, the one rule every `pattern*` member pages, counted, its pattern
 * passed through under its own name and flags. O(live keys of the kind), as the listing.
 */
export const patternCountOf = gSchema
  .query("patternCountOf", qti)
  .params(patternParams)
  .rule((r, p) => {
    const matches = patternMatchesOf.bind({ kind: p.kind, q: p.q });
    const { m } = r.vars({ m: matches });
    return r
      .atom(matches, {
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
 * The listed keys of one page of a list, all of its kind, as the parent of their replies.
 */
const listedKeysOf = (name: string) =>
  gSchema
    .query(name, qti)
    .params({ keys: gSchema.relationParam({ identifier: DocumentIdentifier }) })
    .rule((r, p) => {
      const { k } = r.vars({ k: p.keys });
      return r.atom(p.keys, { identifier: k.identifier }).project({ identifier: k.identifier });
    });

/**
 * Each listed item's reply, as its GET answers ({@link itemReplyOf}): the replies of one page of an
 * item list, the keys its listing gave, in one statement. A key withdrawn since its listing was
 * read has no reply.
 */
export const itemRepliesOf = listedKeysOf("itemRepliesOf").nest(
  {
    reply: (child, key) =>
      child.rule(textReplyOfKey("item", key.identifier)).nest(
        {
          sourceSlots: (grand, row) => grand.rule(sourceSlotsOf(row)),
          jsonSlots: (grand, row) => grand.rule(jsonSlotsOf(row)),
          jsonMedia: (grand, row) => grand.rule(jsonMediaOf(row)),
          bodySlots: (grand, row) => grand.rule(bodySlotsOf(row)),
          metadata: (grand, row) => grand.rule(metadataOf(row)),
        },
        gSchema.many,
      ),
  },
  gSchema.many,
);

/**
 * Each listed stimulus's reply, as its GET answers ({@link stimulusReplyOf}), as
 * {@link itemRepliesOf}.
 */
export const stimulusRepliesOf = listedKeysOf("stimulusRepliesOf").nest(
  {
    reply: (child, key) =>
      child.rule(textReplyOfKey("stimulus", key.identifier)).nest(
        {
          sourceSlots: (grand, row) => grand.rule(sourceSlotsOf(row)),
          jsonSlots: (grand, row) => grand.rule(jsonSlotsOf(row)),
          jsonMedia: (grand, row) => grand.rule(jsonMediaOf(row)),
          bodySlots: (grand, row) => grand.rule(bodySlotsOf(row)),
          metadata: (grand, row) => grand.rule(metadataOf(row)),
        },
        gSchema.many,
      ),
  },
  gSchema.many,
);

/**
 * Each listed test's reply, as its GET answers ({@link testReplyOf}), as {@link itemRepliesOf}.
 */
export const testRepliesOf = listedKeysOf("testRepliesOf").nest(
  {
    reply: (child, key) =>
      child.rule(testReplyOfKey(key.identifier)).nest(
        {
          sourceSlots: (grand, row) => grand.rule(sourceSlotsOf(row)),
          jsonSlots: (grand, row) => grand.rule(jsonSlotsOf(row)),
          jsonMedia: (grand, row) => grand.rule(jsonMediaOf(row)),
          bodySlots: (grand, row) => grand.rule(bodySlotsOf(row)),
          metadata: (grand, row) => grand.rule(metadataOf(row)),
          tools: (grand, row) => grand.rule(toolsOf(row)),
          attributes: (grand, row) =>
            grand.rule(structureAttributesOf(row)).orderBy((h) => [gSchema.asc(h.start)]),
          parts: (grand, row) => grand.rule(structurePartsOf(row)).orderBy((h) => [gSchema.asc(h.part)]),
          sections: (grand, row) =>
            grand.rule(structureSectionsOf(row)).orderBy((h) => [gSchema.asc(h.part), gSchema.asc(h.ordinal)]),
          itemRefs: (grand, row) =>
            grand.rule(structureRefsOf(row)).orderBy((h) => [gSchema.asc(h.start)]),
          nestedRefs: (grand, row) =>
            grand.rule(structureNestedRefsOf(row)).orderBy((h) => [gSchema.asc(h.start)]),
          rules: (grand, row) =>
            grand.rule(structureRulesOf(row)).orderBy((h) => [gSchema.asc(h.owner), gSchema.asc(h.place)]),
          outcomes: (grand, row) =>
            grand.rule(structureOutcomesOf(row)).orderBy((h) => [gSchema.asc(h.place)]),
        },
        gSchema.many,
      ),
  },
  gSchema.many,
);

/**
 * A kind's live listing by `createdAt`, ascending, paged.
 */
export const listCreatedAtAsc = listingOf("listCreatedAtAsc", "createdAt", "asc");
/**
 * A kind's live listing by `createdAt`, descending, paged.
 */
export const listCreatedAtDesc = listingOf("listCreatedAtDesc", "createdAt", "desc");
/**
 * A kind's live listing by identifier, ascending, paged.
 */
export const listIdentifierAsc = identifierListingOf("listIdentifierAsc", "asc");
/**
 * A kind's live listing by identifier, descending, paged.
 */
export const listIdentifierDesc = identifierListingOf("listIdentifierDesc", "desc");
/**
 * A kind's live listing by title, ascending, paged.
 */
export const listTitleAsc = listingOf("listTitleAsc", "titleOrder", "asc");
/**
 * A kind's live listing by title, descending, paged.
 */
export const listTitleDesc = listingOf("listTitleDesc", "titleOrder", "desc");
/**
 * A kind's live listing by `updatedAt`, ascending, paged.
 */
export const listUpdatedAtAsc = listingOf("listUpdatedAtAsc", "updatedAt", "asc");
/**
 * A kind's live listing by `updatedAt`, descending, paged.
 */
export const listUpdatedAtDesc = listingOf("listUpdatedAtDesc", "updatedAt", "desc");

/**
 * A kind's pattern search listing (tests' and stimuli's `query=`) by `createdAt`, ascending, paged.
 */
export const patternCreatedAtAsc = patternMatchesNamed("patternCreatedAtAsc").page(
  sortedBy("createdAt", "asc"),
  gSchema.keyset,
);
/**
 * A kind's pattern search listing (tests' and stimuli's `query=`) by `createdAt`, descending,
 * paged.
 */
export const patternCreatedAtDesc = patternMatchesNamed("patternCreatedAtDesc").page(
  sortedBy("createdAt", "desc"),
  gSchema.keyset,
);
/**
 * A kind's pattern search listing (tests' and stimuli's `query=`) by identifier, ascending, paged.
 */
export const patternIdentifierAsc = patternMatchesNamed("patternIdentifierAsc").page(
  identifierSortedBy("asc"),
  gSchema.keyset,
);
/**
 * A kind's pattern search listing (tests' and stimuli's `query=`) by identifier, descending, paged.
 */
export const patternIdentifierDesc = patternMatchesNamed("patternIdentifierDesc").page(
  identifierSortedBy("desc"),
  gSchema.keyset,
);
/**
 * A kind's pattern search listing (tests' and stimuli's `query=`) by title, ascending, paged.
 */
export const patternTitleAsc = patternMatchesNamed("patternTitleAsc").page(
  sortedBy("titleOrder", "asc"),
  gSchema.keyset,
);
/**
 * A kind's pattern search listing (tests' and stimuli's `query=`) by title, descending, paged.
 */
export const patternTitleDesc = patternMatchesNamed("patternTitleDesc").page(
  sortedBy("titleOrder", "desc"),
  gSchema.keyset,
);
/**
 * A kind's pattern search listing (tests' and stimuli's `query=`) by `updatedAt`, ascending, paged.
 */
export const patternUpdatedAtAsc = patternMatchesNamed("patternUpdatedAtAsc").page(
  sortedBy("updatedAt", "asc"),
  gSchema.keyset,
);
/**
 * A kind's pattern search listing (tests' and stimuli's `query=`) by `updatedAt`, descending,
 * paged.
 */
export const patternUpdatedAtDesc = patternMatchesNamed("patternUpdatedAtDesc").page(
  sortedBy("updatedAt", "desc"),
  gSchema.keyset,
);

/**
 * A kind's search listing (items' `query=`) by `createdAt`, ascending, paged.
 */
export const searchCreatedAtAsc = searchMatchesNamed("searchCreatedAtAsc").page(
  sortedBy("createdAt", "asc"),
  gSchema.keyset,
);
/**
 * A kind's search listing (items' `query=`) by `createdAt`, descending, paged.
 */
export const searchCreatedAtDesc = searchMatchesNamed("searchCreatedAtDesc").page(
  sortedBy("createdAt", "desc"),
  gSchema.keyset,
);
/**
 * A kind's search listing (items' `query=`) by identifier, ascending, paged.
 */
export const searchIdentifierAsc = searchMatchesNamed("searchIdentifierAsc").page(
  identifierSortedBy("asc"),
  gSchema.keyset,
);
/**
 * A kind's search listing (items' `query=`) by identifier, descending, paged.
 */
export const searchIdentifierDesc = searchMatchesNamed("searchIdentifierDesc").page(
  identifierSortedBy("desc"),
  gSchema.keyset,
);
/**
 * A kind's search listing (items' `query=`) by title, ascending, paged.
 */
export const searchTitleAsc = searchMatchesNamed("searchTitleAsc").page(
  sortedBy("titleOrder", "asc"),
  gSchema.keyset,
);
/**
 * A kind's search listing (items' `query=`) by title, descending, paged.
 */
export const searchTitleDesc = searchMatchesNamed("searchTitleDesc").page(
  sortedBy("titleOrder", "desc"),
  gSchema.keyset,
);
/**
 * A kind's search listing (items' `query=`) by `updatedAt`, ascending, paged.
 */
export const searchUpdatedAtAsc = searchMatchesNamed("searchUpdatedAtAsc").page(
  sortedBy("updatedAt", "asc"),
  gSchema.keyset,
);
/**
 * A kind's search listing (items' `query=`) by `updatedAt`, descending, paged.
 */
export const searchUpdatedAtDesc = searchMatchesNamed("searchUpdatedAtDesc").page(
  sortedBy("updatedAt", "desc"),
  gSchema.keyset,
);

/**
 * The list members whose cost the call's input bounds, the reader's: each kind's live listing in
 * every sort, paged, one descent of its order's index and its window's entries, O(log n + size);
 * and each page's replies, one key's reads a listed key.
 */
export const listPageMembers = [
  itemRepliesOf,
  listCreatedAtAsc,
  listCreatedAtDesc,
  listIdentifierAsc,
  listIdentifierDesc,
  listTitleAsc,
  listTitleDesc,
  listUpdatedAtAsc,
  listUpdatedAtDesc,
  stimulusRepliesOf,
  testRepliesOf,
] as const;

/**
 * The list members whose cost the kind's live keys bound, the scan login's: each kind's live count,
 * its search listing (items' `query=`, `search*`) and its pattern search listing (tests' and
 * stimuli's `query=`, `pattern*`), each paged, and their counts. A search's or a pattern's window
 * tests each live key of the kind in its order until its window's rows pass, so a term few keys
 * hold walks the kind, and its count reads every live key of the kind.
 */
export const listScanMembers = [
  liveCountOf,
  patternCountOf,
  patternCreatedAtAsc,
  patternCreatedAtDesc,
  patternIdentifierAsc,
  patternIdentifierDesc,
  patternTitleAsc,
  patternTitleDesc,
  patternUpdatedAtAsc,
  patternUpdatedAtDesc,
  searchCountOf,
  searchCreatedAtAsc,
  searchCreatedAtDesc,
  searchIdentifierAsc,
  searchIdentifierDesc,
  searchTitleAsc,
  searchTitleDesc,
  searchUpdatedAtAsc,
  searchUpdatedAtDesc,
] as const;
