/**
 * QTI's lists of one index range a page (v1 qti-history/src/facet-lists.ts): a list of one equality
 * facet's value (items' `type=`, tests' `subject=`, `grade=`, `navigationMode=`, `submissionMode=`,
 * or a `filter=` of that one equality), over `LiveFacet`; and a list filtered by one range or
 * equality on the field it sorts by (`createdAt`, `updatedAt`, `title` by its order key,
 * `identifier`), over `LiveEntry`'s own index of that order, the clause's bounds the range's ends.
 * Each window reads one descent of its index and a probe a row, and its count reads the matching
 * keys alone. A range on one field ordered by another cannot be one range: it is the filters' scan,
 * as every filter of more than one clause is.
 *
 * A range's bounds are half open, `from` included and `before` excluded, which every comparison is:
 * `x >= b` is `from` `b`; `x > b` is `from` the least value above `b` (a time's `b + 1`, a text's
 * `b` and `\u0001`, since no stored text holds a NUL); `x < b` is `before` `b`; `x <= b` is
 * `before` the least value above `b`; `x = b` is both. A side the clause leaves open is a value
 * beyond every stored one: a time's bounds are plain `int8`, so `from` `0` (no time is below it)
 * and `before` one past the greatest `DocumentTime`; a text's `from` is the empty text; an order
 * key's `before` is `\u007f`, above every byte a key holds (0x01 to 0x7E); an identifier's is 129
 * `\u{10ffff}` (516 bytes), above every identifier, whose 512 bytes hold at most 128 of them. A
 * text bound longer than its parameter admits is cut, by whole characters, to more bytes than any
 * stored value of its field holds (an order key 2,048, an identifier 512): every stored value
 * compares with the cut bound as with the whole, since they differ, or one ends, within those
 * bytes.
 *
 * A list of one facet value reads `LiveFacet`'s range of the call's facet and value, by the value's
 * digest.
 *
 * @module
 */

import * as gSchema from "@bjornpagen/grizzle/schema";
import { DocumentRoot } from "@qti-pie/qti/qti/rosters.schema.ts";
import { listOrderMaxBytes } from "#qti-history/bounds.schema.ts";
import {
  identifierSortedBy,
  type ListSort,
  type Order,
  sortedBy,
} from "#qti-history/reads-lists.schema.ts";
import { identifierMaxBytes, ListFacet, ListFactValue } from "#qti-history/relations.schema.ts";
import { LiveEntry, LiveFacet, TimebackLists } from "#qti-history/schema.schema.ts";
import type { QtiRule, TermOf } from "#qti-history/reads-keys.schema.ts";

/**
 * The installation's top level, every program's layer.
 */
const qti = TimebackLists.layer;

/**
 * The kind a list reads, and the facet and value a facet list reads.
 */
const facetParams = { facet: ListFacet.one, kind: DocumentRoot.one, value: ListFactValue } as const;

/**
 * Each live key of the kind holding the facet's value ({@link LiveFacet}, by the value's digest),
 * with the fields lists sort by. Its kind is a variable its selection holds equal to the parameter,
 * so {@link facetCountOf} reads it bound.
 */
const facetedNamed = (name: string) =>
  gSchema
    .query(name, qti)
    .params(facetParams)
    .rule((r, p) => {
      const { f } = r.vars({ f: LiveFacet });
      return r
        .atom(LiveFacet, {
          at: f.at,
          createdAt: f.createdAt,
          facet: p.facet,
          identifier: f.identifier,
          kind: f.kind,
          ordinal: f.ordinal,
          titleOrder: f.titleOrder,
          updatedAt: f.updatedAt,
          value: p.value,
          valueDigest: gSchema.sha256Of(p.value),
        })
        .select(gSchema.eq(f.kind, p.kind))
        .project({
          at: f.at,
          createdAt: f.createdAt,
          identifier: f.identifier,
          kind: f.kind,
          ordinal: f.ordinal,
          titleOrder: f.titleOrder,
          updatedAt: f.updatedAt,
        });
    });

/**
 * A facet list, unordered: the one read every `facet*` member pages and {@link facetCountOf}
 * counts.
 */
export const facetedOf = facetedNamed("facetedOf");

/**
 * A facet list in one sort, its ties as an unfiltered list's.
 */
const facetListingOf = (name: string, sort: ListSort, order: Order) =>
  facetedNamed(name).page(sortedBy(sort, order), gSchema.keyset);

/**
 * A facet list in identifier order.
 */
const facetIdentifierListingOf = (name: string, order: Order) =>
  facetedNamed(name).page(identifierSortedBy(order), gSchema.keyset);

/**
 * A facet list's `total`: the keys holding the value, one range of the facet's rows.
 */
export const facetCountOf = gSchema
  .query("facetCountOf", qti)
  .params(facetParams)
  .rule((r, p) => {
    const faceted = facetedOf.bind({ facet: p.facet, kind: p.kind, value: p.value });
    const { f } = r.vars({ f: faceted });
    return r
      .atom(faceted, {
        at: f.at,
        createdAt: f.createdAt,
        identifier: f.identifier,
        kind: f.kind,
        ordinal: f.ordinal,
        titleOrder: f.titleOrder,
        updatedAt: f.updatedAt,
      })
      .project({ found: r.count() });
  });

/**
 * A range's bounds over a time.
 */
const timeRange = { before: gSchema.int8, from: gSchema.int8, kind: DocumentRoot.one } as const;

/**
 * A range's bounds over a title's order key.
 */
const titleRange = {
  before: gSchema.str.bytes(2 * listOrderMaxBytes),
  from: gSchema.str.bytes(2 * listOrderMaxBytes),
  kind: DocumentRoot.one,
} as const;

/**
 * A range's bounds over an identifier.
 */
const identifierRange = {
  before: gSchema.str.bytes(4 * identifierMaxBytes),
  from: gSchema.str.bytes(4 * identifierMaxBytes),
  kind: DocumentRoot.one,
} as const;

/**
 * Each live key of the kind whose `createdAt` lies in a half-open range.
 */
const createdIn = (name: string) =>
  gSchema
    .query(name, qti)
    .params(timeRange)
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
        .select(
          gSchema.and(
            gSchema.ge(gSchema.cast(gSchema.int8, e.createdAt), p.from),
            gSchema.lt(gSchema.cast(gSchema.int8, e.createdAt), p.before),
          ),
        )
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
 * Each live key of the kind whose `updatedAt` lies in a half-open range.
 */
const updatedIn = (name: string) =>
  gSchema
    .query(name, qti)
    .params(timeRange)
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
        .select(
          gSchema.and(
            gSchema.ge(gSchema.cast(gSchema.int8, e.updatedAt), p.from),
            gSchema.lt(gSchema.cast(gSchema.int8, e.updatedAt), p.before),
          ),
        )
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
 * Each live key of the kind whose title's order key lies in a half-open range.
 */
const titledIn = (name: string) =>
  gSchema
    .query(name, qti)
    .params(titleRange)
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
        .select(gSchema.and(gSchema.ge(e.titleOrder, p.from), gSchema.lt(e.titleOrder, p.before)))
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
 * Each live key of the kind whose identifier lies in a half-open range.
 */
const identifiedIn = (name: string) =>
  gSchema
    .query(name, qti)
    .params(identifierRange)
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
        .select(gSchema.and(gSchema.ge(e.identifier, p.from), gSchema.lt(e.identifier, p.before)))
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
 * Each live key of the kind, every attribute of `LiveEntry` bound, as a range's count reads it.
 */
const liveEntryOf = (r: QtiRule, kind: TermOf<typeof DocumentRoot.one>) => {
  const { e } = r.vars({ e: LiveEntry });
  return {
    e,
    r: r.atom(LiveEntry, {
      at: e.at,
      createdAt: e.createdAt,
      hasMetadata: e.hasMetadata,
      hasOwner: e.hasOwner,
      identifier: e.identifier,
      identifierFolded: e.identifierFolded,
      kind,
      metadataSeq: e.metadataSeq,
      ordinal: e.ordinal,
      ownerSeq: e.ownerSeq,
      titleFolded: e.titleFolded,
      titleOrder: e.titleOrder,
      updatedAt: e.updatedAt,
      version: e.version,
    }),
  };
};

/**
 * A range on `createdAt`'s `total`: the keys in it, one range of the sort's index.
 */
export const rangeCreatedAtCountOf = gSchema
  .query("rangeCreatedAtCountOf", qti)
  .params(timeRange)
  .rule((r0, p) => {
    const { e, r } = liveEntryOf(r0, p.kind);
    return r
      .select(
        gSchema.and(
          gSchema.ge(gSchema.cast(gSchema.int8, e.createdAt), p.from),
          gSchema.lt(gSchema.cast(gSchema.int8, e.createdAt), p.before),
        ),
      )
      .project({ found: r0.count() });
  });

/**
 * A range on `updatedAt`'s `total`.
 */
export const rangeUpdatedAtCountOf = gSchema
  .query("rangeUpdatedAtCountOf", qti)
  .params(timeRange)
  .rule((r0, p) => {
    const { e, r } = liveEntryOf(r0, p.kind);
    return r
      .select(
        gSchema.and(
          gSchema.ge(gSchema.cast(gSchema.int8, e.updatedAt), p.from),
          gSchema.lt(gSchema.cast(gSchema.int8, e.updatedAt), p.before),
        ),
      )
      .project({ found: r0.count() });
  });

/**
 * A range on the title's order key's `total`.
 */
export const rangeTitleCountOf = gSchema
  .query("rangeTitleCountOf", qti)
  .params(titleRange)
  .rule((r0, p) => {
    const { e, r } = liveEntryOf(r0, p.kind);
    return r
      .select(gSchema.and(gSchema.ge(e.titleOrder, p.from), gSchema.lt(e.titleOrder, p.before)))
      .project({ found: r0.count() });
  });

/**
 * A range on `identifier`'s `total`.
 */
export const rangeIdentifierCountOf = gSchema
  .query("rangeIdentifierCountOf", qti)
  .params(identifierRange)
  .rule((r0, p) => {
    const { e, r } = liveEntryOf(r0, p.kind);
    return r
      .select(gSchema.and(gSchema.ge(e.identifier, p.from), gSchema.lt(e.identifier, p.before)))
      .project({ found: r0.count() });
  });

/**
 * A facet value's list by `createdAt`, ascending.
 */
export const facetCreatedAtAsc = facetListingOf("facetCreatedAtAsc", "createdAt", "asc");
/**
 * A facet value's list by `createdAt`, descending.
 */
export const facetCreatedAtDesc = facetListingOf("facetCreatedAtDesc", "createdAt", "desc");
/**
 * A facet value's list by identifier, ascending.
 */
export const facetIdentifierAsc = facetIdentifierListingOf("facetIdentifierAsc", "asc");
/**
 * A facet value's list by identifier, descending.
 */
export const facetIdentifierDesc = facetIdentifierListingOf("facetIdentifierDesc", "desc");
/**
 * A facet value's list by title, ascending.
 */
export const facetTitleAsc = facetListingOf("facetTitleAsc", "titleOrder", "asc");
/**
 * A facet value's list by title, descending.
 */
export const facetTitleDesc = facetListingOf("facetTitleDesc", "titleOrder", "desc");
/**
 * A facet value's list by `updatedAt`, ascending.
 */
export const facetUpdatedAtAsc = facetListingOf("facetUpdatedAtAsc", "updatedAt", "asc");
/**
 * A facet value's list by `updatedAt`, descending.
 */
export const facetUpdatedAtDesc = facetListingOf("facetUpdatedAtDesc", "updatedAt", "desc");
/**
 * A `createdAt` range in its own order, ascending.
 */
export const rangeCreatedAtAsc = createdIn("rangeCreatedAtAsc").page(
  sortedBy("createdAt", "asc"),
  gSchema.keyset,
);
/**
 * A `createdAt` range in its own order, descending.
 */
export const rangeCreatedAtDesc = createdIn("rangeCreatedAtDesc").page(
  sortedBy("createdAt", "desc"),
  gSchema.keyset,
);
/**
 * An identifier range in its own order, ascending.
 */
export const rangeIdentifierAsc = identifiedIn("rangeIdentifierAsc").page(
  identifierSortedBy("asc"),
  gSchema.keyset,
);
/**
 * An identifier range in its own order, descending.
 */
export const rangeIdentifierDesc = identifiedIn("rangeIdentifierDesc").page(
  identifierSortedBy("desc"),
  gSchema.keyset,
);
/**
 * A title range in its own order, ascending.
 */
export const rangeTitleAsc = titledIn("rangeTitleAsc").page(
  sortedBy("titleOrder", "asc"),
  gSchema.keyset,
);
/**
 * A title range in its own order, descending.
 */
export const rangeTitleDesc = titledIn("rangeTitleDesc").page(
  sortedBy("titleOrder", "desc"),
  gSchema.keyset,
);
/**
 * An `updatedAt` range in its own order, ascending.
 */
export const rangeUpdatedAtAsc = updatedIn("rangeUpdatedAtAsc").page(
  sortedBy("updatedAt", "asc"),
  gSchema.keyset,
);
/**
 * An `updatedAt` range in its own order, descending.
 */
export const rangeUpdatedAtDesc = updatedIn("rangeUpdatedAtDesc").page(
  sortedBy("updatedAt", "desc"),
  gSchema.keyset,
);
/**
 * The sync exporter's read: an `updatedAt` window in identifier order, ascending.
 */
export const updatedWindowIdentifierAsc = updatedIn("updatedWindowIdentifierAsc").page(
  identifierSortedBy("asc"),
  gSchema.keyset,
);
/**
 * The sync exporter's read: an `updatedAt` window in identifier order, descending.
 */
export const updatedWindowIdentifierDesc = updatedIn("updatedWindowIdentifierDesc").page(
  identifierSortedBy("desc"),
  gSchema.keyset,
);

/**
 * The lists of one index range a page whose cost the call's input bounds, the reader's: a facet
 * value's, in every sort, and a range on a sort field, in that field's order either way. Each
 * window reads one descent of its index and its window's entries, O(log n + size), every entry read
 * a row of the window.
 */
export const facetPageMembers = [
  facetCreatedAtAsc,
  facetCreatedAtDesc,
  facetIdentifierAsc,
  facetIdentifierDesc,
  facetTitleAsc,
  facetTitleDesc,
  facetUpdatedAtAsc,
  facetUpdatedAtDesc,
  rangeCreatedAtAsc,
  rangeCreatedAtDesc,
  rangeIdentifierAsc,
  rangeIdentifierDesc,
  rangeTitleAsc,
  rangeTitleDesc,
  rangeUpdatedAtAsc,
  rangeUpdatedAtDesc,
] as const;

/**
 * The reads of these lists whose cost the store's data bounds, the scan login's: each list's count,
 * which reads every key of its range (`facetCountOf`, `range*CountOf`, O(d), d the range's live
 * keys); and the sync exporter's read (`updatedAt` in a window, sorted by identifier, its windows
 * day aligned), which walks `LiveEntry`'s `(kind, identifier, at)` index from the page's anchor in
 * identifier order, each entry's `updatedAt` checked against the window and the page taken, with no
 * sort: a page of k reads about k·n/m entries of the kind's n live keys for a window of m, a whole
 * window about n, one pass.
 */
export const facetScanMembers = [
  facetCountOf,
  rangeCreatedAtCountOf,
  rangeIdentifierCountOf,
  rangeTitleCountOf,
  rangeUpdatedAtCountOf,
  updatedWindowIdentifierAsc,
  updatedWindowIdentifierDesc,
] as const;
