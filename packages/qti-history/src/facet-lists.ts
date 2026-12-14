/**
 * The lists of TimeBack's that read one index range a page (lane TIMEBACK-PERF, L1b): a list of
 * one equality facet's value (items' `type=`, tests' `subject=`, `grade=`, `navigationMode=`,
 * `submissionMode=`, or a `filter=` of that one equality), over {@link LiveFacet}; and a list
 * filtered by one range or equality on the field it sorts by (`createdAt`, `updatedAt`, `title`
 * by its order key, `identifier`), over `LiveEntry`'s own index of that order, the clause's bounds
 * the range's ends. Each window reads one descent of its index and a probe a row, and its count
 * reads the matching keys alone. A range on one field ordered by another cannot be one range: it is
 * `#qti-history/filters.ts`'s scan, as every filter of more than one clause is.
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
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import { DocumentRoot } from "@qti-pie/qti/qti/rosters.ts";
import {
  identifierMaxBytes,
  ListFacet,
  ListFactValue,
  LiveEntry,
  LiveFacet,
  listOrderMaxBytes,
  TimebackLists,
} from "#qti-history/schema.ts";

/**
 * The kind a list reads, and the facet and value a facet list reads.
 */
const listKind = g.param("kind", g.closedId(DocumentRoot));
const facet = g.param("facet", g.closedId(ListFacet));
const facetValue = g.param("value", ListFactValue);

/**
 * The direction a list's ties run in, against its sort's (TimeBack's `column ASC, id DESC`).
 */
const against = { asc: "desc", desc: "asc" } as const;

/**
 * Each live key of the kind holding the facet's value, with the fields lists sort by.
 */
const facetedOf = g.query(TimebackLists).rule((r) => {
  const { at, createdAt, identifier, ordinal, titleOrder, updatedAt } = g.v(LiveFacet, "faceted");

  return r
    .match(LiveFacet, {
      at,
      createdAt,
      facet,
      identifier,
      kind: listKind,
      ordinal,
      titleOrder,
      updatedAt,
      value: facetValue,
      valueDigest: g.Crypto.sha256(facetValue),
    })
    .find({ at, createdAt, identifier, kind: listKind, ordinal, titleOrder, updatedAt });
});

/**
 * Build a facet list in one sort, its ties as an unfiltered list's.
 *
 * @param sort - The field.
 * @param order - The direction.
 * @returns The ordered query.
 */
const facetListingOf = (sort: "createdAt" | "titleOrder" | "updatedAt", order: "asc" | "desc") =>
  facetedOf.orderBy(
    [sort, order],
    ["ordinal", against[order]],
    ["identifier", against[order]],
    ["at", against[order]],
  );

/**
 * Build a facet list in identifier order.
 *
 * @param order - The direction.
 * @returns The ordered query.
 */
const facetIdentifierListingOf = (order: "asc" | "desc") =>
  facetedOf.orderBy(["identifier", order], ["at", order]);

/**
 * A facet list's `total`: the keys holding the value, one range of the facet's rows.
 */
const facetCountOf = g.answered(
  g.query(TimebackLists).rule((r) => {
    const f = g.v(LiveFacet, "counted");

    return r
      .match(LiveFacet, {
        at: f.at,
        createdAt: f.createdAt,
        facet,
        identifier: f.identifier,
        kind: listKind,
        ordinal: f.ordinal,
        titleFolded: f.titleFolded,
        titleOrder: f.titleOrder,
        updatedAt: f.updatedAt,
        value: facetValue,
        valueDigest: g.Crypto.sha256(facetValue),
      })
      .find({ found: r.count() });
  }),
);

/**
 * A range's bounds by the field it compares: times, order keys, identifiers.
 */
const timeFrom = g.param("from", g.int8);
const timeBefore = g.param("before", g.int8);
const textFrom = g.param("from", g.str.bytes(2 * listOrderMaxBytes));
const textBefore = g.param("before", g.str.bytes(2 * listOrderMaxBytes));
const identifierFrom = g.param("from", g.str.bytes(4 * identifierMaxBytes));
const identifierBefore = g.param("before", g.str.bytes(4 * identifierMaxBytes));

/**
 * Each live key of the kind whose sort field lies in a half-open range, for each sort field.
 */
const createdIn = g.query(TimebackLists).rule((r) => {
  const e = g.v(LiveEntry, "createdIn");
  const fields = {
    at: e.at,
    createdAt: e.createdAt,
    identifier: e.identifier,
    ordinal: e.ordinal,
    titleOrder: e.titleOrder,
    updatedAt: e.updatedAt,
  };

  return r
    .match(LiveEntry, { ...fields, kind: listKind })
    .where(
      g.Logic.and([
        g.Logic.ge(g.Type.base(e.createdAt), timeFrom),
        g.Logic.lt(g.Type.base(e.createdAt), timeBefore),
      ]),
    )
    .find({ ...fields, kind: listKind });
});
const updatedIn = g.query(TimebackLists).rule((r) => {
  const e = g.v(LiveEntry, "updatedIn");
  const fields = {
    at: e.at,
    createdAt: e.createdAt,
    identifier: e.identifier,
    ordinal: e.ordinal,
    titleOrder: e.titleOrder,
    updatedAt: e.updatedAt,
  };

  return r
    .match(LiveEntry, { ...fields, kind: listKind })
    .where(
      g.Logic.and([
        g.Logic.ge(g.Type.base(e.updatedAt), timeFrom),
        g.Logic.lt(g.Type.base(e.updatedAt), timeBefore),
      ]),
    )
    .find({ ...fields, kind: listKind });
});
const titledIn = g.query(TimebackLists).rule((r) => {
  const e = g.v(LiveEntry, "titledIn");
  const fields = {
    at: e.at,
    createdAt: e.createdAt,
    identifier: e.identifier,
    ordinal: e.ordinal,
    titleOrder: e.titleOrder,
    updatedAt: e.updatedAt,
  };

  return r
    .match(LiveEntry, { ...fields, kind: listKind })
    .where(g.Logic.and([g.Logic.ge(e.titleOrder, textFrom), g.Logic.lt(e.titleOrder, textBefore)]))
    .find({ ...fields, kind: listKind });
});
const identifiedIn = g.query(TimebackLists).rule((r) => {
  const e = g.v(LiveEntry, "identifiedIn");
  const fields = {
    at: e.at,
    createdAt: e.createdAt,
    identifier: e.identifier,
    ordinal: e.ordinal,
    titleOrder: e.titleOrder,
    updatedAt: e.updatedAt,
  };

  return r
    .match(LiveEntry, { ...fields, kind: listKind })
    .where(
      g.Logic.and([
        g.Logic.ge(e.identifier, identifierFrom),
        g.Logic.lt(e.identifier, identifierBefore),
      ]),
    )
    .find({ ...fields, kind: listKind });
});

/**
 * A range on `createdAt`'s `total`: the keys in it, one range of the sort's index.
 */
const rangeCreatedAtCountOf = g.answered(
  g.query(TimebackLists).rule((r) => {
    const e = g.v(LiveEntry, "rangeCreatedAtCountOf");

    return r
      .match(LiveEntry, {
        at: e.at,
        createdAt: e.createdAt,
        hasMetadata: e.hasMetadata,
        hasOwner: e.hasOwner,
        identifier: e.identifier,
        identifierFolded: e.identifierFolded,
        kind: listKind,
        metadataSeq: e.metadataSeq,
        ordinal: e.ordinal,
        ownerSeq: e.ownerSeq,
        titleFolded: e.titleFolded,
        titleOrder: e.titleOrder,
        updatedAt: e.updatedAt,
        version: e.version,
      })
      .where(
        g.Logic.and([
          g.Logic.ge(g.Type.base(e.createdAt), timeFrom),
          g.Logic.lt(g.Type.base(e.createdAt), timeBefore),
        ]),
      )
      .find({ found: r.count() });
  }),
);

/**
 * A range on `updatedAt`'s `total`.
 */
const rangeUpdatedAtCountOf = g.answered(
  g.query(TimebackLists).rule((r) => {
    const e = g.v(LiveEntry, "rangeUpdatedAtCountOf");

    return r
      .match(LiveEntry, {
        at: e.at,
        createdAt: e.createdAt,
        hasMetadata: e.hasMetadata,
        hasOwner: e.hasOwner,
        identifier: e.identifier,
        identifierFolded: e.identifierFolded,
        kind: listKind,
        metadataSeq: e.metadataSeq,
        ordinal: e.ordinal,
        ownerSeq: e.ownerSeq,
        titleFolded: e.titleFolded,
        titleOrder: e.titleOrder,
        updatedAt: e.updatedAt,
        version: e.version,
      })
      .where(
        g.Logic.and([
          g.Logic.ge(g.Type.base(e.updatedAt), timeFrom),
          g.Logic.lt(g.Type.base(e.updatedAt), timeBefore),
        ]),
      )
      .find({ found: r.count() });
  }),
);

/**
 * A range on the title's order key's `total`.
 */
const rangeTitleCountOf = g.answered(
  g.query(TimebackLists).rule((r) => {
    const e = g.v(LiveEntry, "rangeTitleCountOf");

    return r
      .match(LiveEntry, {
        at: e.at,
        createdAt: e.createdAt,
        hasMetadata: e.hasMetadata,
        hasOwner: e.hasOwner,
        identifier: e.identifier,
        identifierFolded: e.identifierFolded,
        kind: listKind,
        metadataSeq: e.metadataSeq,
        ordinal: e.ordinal,
        ownerSeq: e.ownerSeq,
        titleFolded: e.titleFolded,
        titleOrder: e.titleOrder,
        updatedAt: e.updatedAt,
        version: e.version,
      })
      .where(
        g.Logic.and([g.Logic.ge(e.titleOrder, textFrom), g.Logic.lt(e.titleOrder, textBefore)]),
      )
      .find({ found: r.count() });
  }),
);

/**
 * A range on `identifier`'s `total`.
 */
const rangeIdentifierCountOf = g.answered(
  g.query(TimebackLists).rule((r) => {
    const e = g.v(LiveEntry, "rangeIdentifierCountOf");

    return r
      .match(LiveEntry, {
        at: e.at,
        createdAt: e.createdAt,
        hasMetadata: e.hasMetadata,
        hasOwner: e.hasOwner,
        identifier: e.identifier,
        identifierFolded: e.identifierFolded,
        kind: listKind,
        metadataSeq: e.metadataSeq,
        ordinal: e.ordinal,
        ownerSeq: e.ownerSeq,
        titleFolded: e.titleFolded,
        titleOrder: e.titleOrder,
        updatedAt: e.updatedAt,
        version: e.version,
      })
      .where(
        g.Logic.and([
          g.Logic.ge(e.identifier, identifierFrom),
          g.Logic.lt(e.identifier, identifierBefore),
        ]),
      )
      .find({ found: r.count() });
  }),
);

/**
 * The lists of one index range a page whose cost the call's input bounds, the reader's
 * (`#qti-history/logins.ts` `timebackReaderOf`): a facet value's, in every sort, and a range on a
 * sort field, in that field's order either way. Each window reads one descent of its index and its
 * window's entries, O(log n + offset + size), every entry read a row of the window.
 */
export const facetPageMembers = {
  facetCreatedAtAsc: g.answered(g.paged(facetListingOf("createdAt", "asc"))),
  facetCreatedAtDesc: g.answered(g.paged(facetListingOf("createdAt", "desc"))),
  facetIdentifierAsc: g.answered(g.paged(facetIdentifierListingOf("asc"))),
  facetIdentifierDesc: g.answered(g.paged(facetIdentifierListingOf("desc"))),
  facetTitleAsc: g.answered(g.paged(facetListingOf("titleOrder", "asc"))),
  facetTitleDesc: g.answered(g.paged(facetListingOf("titleOrder", "desc"))),
  facetUpdatedAtAsc: g.answered(g.paged(facetListingOf("updatedAt", "asc"))),
  facetUpdatedAtDesc: g.answered(g.paged(facetListingOf("updatedAt", "desc"))),
  rangeCreatedAtAsc: g.answered(
    g.paged(
      createdIn.orderBy(
        ["createdAt", "asc"],
        ["ordinal", "desc"],
        ["identifier", "desc"],
        ["at", "desc"],
      ),
    ),
  ),
  rangeCreatedAtDesc: g.answered(
    g.paged(
      createdIn.orderBy(
        ["createdAt", "desc"],
        ["ordinal", "asc"],
        ["identifier", "asc"],
        ["at", "asc"],
      ),
    ),
  ),
  rangeIdentifierAsc: g.answered(
    g.paged(identifiedIn.orderBy(["identifier", "asc"], ["at", "asc"])),
  ),
  rangeIdentifierDesc: g.answered(
    g.paged(identifiedIn.orderBy(["identifier", "desc"], ["at", "desc"])),
  ),
  rangeTitleAsc: g.answered(
    g.paged(
      titledIn.orderBy(
        ["titleOrder", "asc"],
        ["ordinal", "desc"],
        ["identifier", "desc"],
        ["at", "desc"],
      ),
    ),
  ),
  rangeTitleDesc: g.answered(
    g.paged(
      titledIn.orderBy(
        ["titleOrder", "desc"],
        ["ordinal", "asc"],
        ["identifier", "asc"],
        ["at", "asc"],
      ),
    ),
  ),
  rangeUpdatedAtAsc: g.answered(
    g.paged(
      updatedIn.orderBy(
        ["updatedAt", "asc"],
        ["ordinal", "desc"],
        ["identifier", "desc"],
        ["at", "desc"],
      ),
    ),
  ),
  rangeUpdatedAtDesc: g.answered(
    g.paged(
      updatedIn.orderBy(
        ["updatedAt", "desc"],
        ["ordinal", "asc"],
        ["identifier", "asc"],
        ["at", "asc"],
      ),
    ),
  ),
} as const;

/**
 * The reads of these lists whose cost the store's data bounds, the scan login's
 * (`#qti-history/logins.ts` `timebackScanOf`): each list's count, which reads every key of its
 * range (`facetCountOf`, `range*CountOf`, O(d), d the range's live keys); and the sync exporter's
 * read (86% of TimeBack's list traffic: `updatedAt` in a window, sorted by identifier, its windows
 * day aligned and holding 127k to 555k of 4.7M live items), which grizzle lowers to its fenced walk
 * (PAGED-WALK): an `OFFSET 0` subquery walks LiveEntry's `(kind, identifier, at)` index from the
 * page's anchor in identifier order, and outside it each entry's `updatedAt` is checked against the
 * window and the page taken, with no sort. A page of k reads about k·n/m entries of the kind's n
 * live keys for a window of m, a whole window about n, one pass: the fit QTI-service ruled from the
 * 49-window measurement at 4.7M items (2026-12-12), where ranging the window and sorting it cost m
 * log m a page, quadratic over its pages. A narrow window walks about n a page; a page of about k
 * entries whatever m is waits on the bounded per-day merge after Sunday, held as a known red in
 * `facets.db.test.ts`.
 */
export const facetScanMembers = {
  facetCountOf,
  rangeCreatedAtCountOf,
  rangeIdentifierCountOf,
  rangeTitleCountOf,
  rangeUpdatedAtCountOf,
  updatedWindowIdentifierAsc: g.answered(
    g.paged(updatedIn.orderBy(["identifier", "asc"], ["at", "asc"])),
  ),
  updatedWindowIdentifierDesc: g.answered(
    g.paged(updatedIn.orderBy(["identifier", "desc"], ["at", "desc"])),
  ),
} as const;
