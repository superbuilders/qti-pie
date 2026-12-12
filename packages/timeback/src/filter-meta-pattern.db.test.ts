/**
 * The filter of `metadata.<path>~` clauses (`filterMetaPattern*` of `#timeback/filters.ts`, lane
 * FILTER-F): TimeBack's tests' `metadata.orgId~'…'` and `metadata.authorId~'…'` and its items'
 * `metadata.skillId~'…'`, alone or an `OR` of them (`like_regex … flag "i"`), its clauses the
 * call's rows. Its pages list, in each sort, and its count counts, exactly the keys of the call's
 * kind an oracle over the loaded rows finds: some string at a row's path of the key's current
 * metadata matches the row's pattern, unanchored and blind to case (ECMAScript's RegExp under
 * `iu`), each key once however many of its strings or rows match; never a key of the other kind,
 * one whose metadata holds no string at the paths, one whose metadata held a match only at an
 * earlier change, or a withdrawn key; and a key a later change gave a match, always.
 *
 * The bound, from first principles: the strings at one path are one range of `MetadataString`'s
 * `(kind, depth, path, …)` index, one descent and p rows, p the path's strings of every change, so
 * a row costs a descent and its path's strings, each tested by its pattern, and each match one
 * probe of `LiveEntry` at its key's `metadataSeq`. Its drive case holds each kind's call to the
 * first part: each clause row one range of that index at the row's `(kind, depth, path)`, no table
 * scanned (grizzle's relation-parameter probe law, part 1, 00bc41ec). Its read case holds a page
 * and a count to the whole bound, and is known red until the pattern is tested inside the range,
 * before the probe (part 2): today every string at the path is joined to `LiveEntry` and then
 * tested.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { Console, Duration, Effect, Formatter } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import scanLogin from "#migrations/qti/served/timeback_scan_app.ts";
import { publishedOf } from "#timeback/sla/documents.ts";
import type { Metadata } from "#timeback/test/driven.ts";
import {
  analyzed,
  documentTime,
  itemsInputOf,
  kindReads,
  laterChangeOf,
  nodesOf,
  orderedOf,
  pastBound,
  readsOf,
  sorts,
  testsInputOf,
} from "#timeback/test/driven.ts";

/**
 * The live tests the store holds besides the ones the cases name, each of metadata at other paths
 * alone (a `difficulty`, a `skillId` of its own and a `subject`): more keys and strings than the
 * few strings at `orgId` and `authorId`, as the real store's (`orgId` on 11,339 of 1.35M tests and
 * 612,624 strings), and one path, `skillId`, of a string a key, as the items' `skillId` is.
 */
const otherCount = 300;

/**
 * The first microsecond of the loaded times, and a millisecond's.
 */
const epoch = 1_700_000_000_000_000n;
const millisecond = 1000n;

/**
 * The metadata the named keys hold at their change 0, and what a later change sets in its place
 * (`later`), or that it withdraws the key.
 */
const named: readonly {
  readonly first: Metadata;
  readonly later?: Metadata | "withdrawn";
}[] = [
  { first: { orgId: "org-a1" } },
  { first: { orgId: "ORG-A2" } },
  { first: { authorId: "author-1", orgId: "org-b" } },
  { first: { orgId: ["org-b", "org-a3"] } },
  { first: { orgId: ["org-a4", "org-a5"] } },
  { first: { orgId: "org-a6" }, later: "withdrawn" },
  { first: { orgId: "org-a7" }, later: { orgId: "org-z" } },
  { first: { orgId: "org-z" }, later: { orgId: "org-a8" } },
  { first: { authorId: "org-a9" } },
  { first: { orgId: "x-org-a" } },
];

/**
 * The `updatedAt>=` bound a case may send beside the pattern.
 */
const since = epoch + 5n * 1000n * millisecond;

/**
 * The clause a case may send besides its driving clause: `updatedAt>=` {@link since}.
 */
const besidesClause = {
  timeAll: [{ field: "updatedAt", op: "ge", value: documentTime(since) }],
} as const;

/**
 * The clauses a case may send besides its driver, each with the loaded rows it keeps: none; the
 * `updatedAt>=` clause; a `title~` clause (`matchAll`, TimeBack's `title~'…'` under `isu`); and a
 * `query=` (two `matchAll` rows of one clause number, the identifier's and the title's, either
 * holding: upstream's `lower(title) ~* q OR lower(identifier) ~* q`). Each states the probes of
 * the key's `LiveEntry` row it costs a key (`reads`) at grizzle e09f6a89: a time clause one, a `~`
 * row two (its field's read and e09f6a89's re-read of the key's row, routed to grizzle 12-12), and
 * the composition point's probe besides whenever any clause is sent.
 */
const besideOptions = [
  { clauses: 0, keeps: () => true, name: "the pattern alone", params: {}, reads: 0 },
  {
    clauses: 1,
    keeps: (row: { readonly updatedAt: bigint }) => row.updatedAt >= since,
    name: "a clause besides the pattern",
    params: besidesClause,
    reads: 1,
  },
  {
    clauses: 1,
    keeps: (row: { readonly title?: string; readonly identifier: string }) =>
      regex.as("[0-9]1", "isu").test(row.title ?? row.identifier),
    name: "a ~ clause besides the pattern",
    params: { matchAll: [{ clause: "0", field: "title", pattern: "[0-9]1" }] },
    reads: 2,
  },
  {
    clauses: 1,
    keeps: (row: { readonly title?: string; readonly identifier: string }) =>
      regex.as("-0[0-4]", "isu").test(row.identifier) ||
      regex.as("-0[0-4]", "isu").test(row.title ?? row.identifier),
    name: "a query= besides the pattern",
    params: {
      matchAll: [
        { clause: "0", field: "identifier", pattern: "-0[0-4]" },
        { clause: "0", field: "title", pattern: "-0[0-4]" },
      ],
    },
    reads: 4,
  },
] as const;

/**
 * The clauses the cases send, each a path and a pattern, alone or as an `OR`: a substring in any
 * case, an anchored class, an ending, one no string holds, one every string at the path holds,
 * one at the other path, and `OR`s across the two paths and within one.
 */
const lookups = [
  [["orgId", "org-a"]],
  [["orgId", "^org-a[0-9]$"]],
  [["orgId", "a3$"]],
  [["orgId", "zzz"]],
  [["orgId", "."]],
  [["authorId", "AUTHOR"]],
  [
    ["orgId", "a1$"],
    ["authorId", "^org"],
  ],
  [
    ["orgId", "a4"],
    ["orgId", "a5"],
    ["orgId", "zzz"],
  ],
  [["skillId", "^skill-1[0-9]$"]],
] as const;

/**
 * Whether some string of a metadata value at the path matches the pattern, unanchored and blind to
 * case (TimeBack's `like_regex … flag "i"`, read as ECMAScript's RegExp under `iu`).
 *
 * @param metadata - The value, if any.
 * @param path - The path.
 * @param pattern - The pattern.
 * @returns Whether it holds.
 */
const holds = (metadata: Metadata | undefined, path: string, pattern: string) => {
  const at = metadata?.[path];
  const strings = at === undefined ? [] : typeof at === "string" ? [at] : at;

  return strings.some((text) => regex.as(pattern, "iu").test(text));
};

/**
 * What a case reaches.
 */
type Situation =
  | "a pattern some keys match"
  | "a pattern no key matches"
  | "a match an earlier change held"
  | "a match a later change set"
  | "a match among an array's strings"
  | "a key two strings of match"
  | "a withdrawn key's match"
  | "a clause besides the pattern"
  | "a ~ clause besides the pattern"
  | "a query= besides the pattern"
  | "the pattern alone"
  | "an OR of clauses"
  | "an item call"
  | "a test call";

/**
 * The kinds a call reads.
 */
const kinds = ["item", "test"] as const;
type Kind = (typeof kinds)[number];

/**
 * The metadata each loaded key of a kind holds at change 0: a named one's `first`, the others'
 * `difficulty`, `skillId` of their own and `subject`.
 *
 * @param k - The key's number.
 * @returns Its metadata.
 */
const firstOf = (k: number): Metadata =>
  named[k]?.first ?? {
    difficulty: k % 2 === 0 ? "easy" : "hard",
    skillId: `skill-${String(k)}`,
    subject: "Math",
  };

/**
 * The strings at the paths of every change of a kind's keys (each kind's keys hold the same):
 * what one range a path reads, p of the bound.
 *
 * @param paths - The paths.
 * @returns The strings.
 */
const stringsAt = (paths: readonly string[]) => {
  const count = named.length + otherCount;
  const stated = Array.from({ length: count }, (_, k) => {
    const later = named[k]?.later;

    return [firstOf(k), ...(later === undefined || later === "withdrawn" ? [] : [later])];
  }).flat();

  return stated.reduce(
    (n, metadata) =>
      n +
      paths.reduce((m, path) => {
        const at = metadata[path];

        return m + new Set(at === undefined ? [] : typeof at === "string" ? [at] : at).size;
      }, 0),
    0,
  );
};

/**
 * The store the cases read: of each kind the named keys and the others, the same metadata under
 * each kind's own identifiers (`…-item-…`, `…-test-…`), so a call that read the other kind would
 * list a name the oracle never does; the items loaded by one publish, each test by its own, then
 * each named key's later change, then `ANALYZE`.
 *
 * @param file - The file's database name.
 * @returns The scan login's layer and, of each kind, the rows as each key's current metadata holds
 *   them.
 */
const storeOf = (file: string) =>
  Effect.gen(function* store() {
    const { connection, database } = yield* fileConnections(file);
    const run = `t${randomBytes(4).toString("hex")}`;
    const loader = gRuntime.DbLayer.make({
      ...connection,
      login: loaderLogin,
      pool: { instances: 1, kind: "kept" },
    });
    const scan = gRuntime.DbLayer.make({
      ...connection,
      login: scanLogin,
      pool: { instances: 1, kind: "kept" },
    });
    const count = named.length + otherCount;
    const rowsOf = (kind: Kind) =>
      Array.from({ length: count }, (_, k) => {
        const identifier = `${run}-${kind}-${String(k).padStart(3, "0")}`;

        return {
          createdAt: epoch + BigInt((k * 7) % count) * 1000n * millisecond,
          identifier,
          metadata: firstOf(k),
          ordinal: k,
          title: identifier,
          updatedAt: epoch + BigInt((k * 11) % count) * 1000n * millisecond,
        };
      });
    const rows = { item: rowsOf("item"), test: rowsOf("test") };
    const template = yield* publishedOf(`${run}-template`, {
      bytes: 0,
      kind: "item",
      media: 0,
      stimulusRefs: 0,
    });
    const items = itemsInputOf(template, rows.item);
    const tests = yield* testsInputOf(rows.test);

    yield* Effect.provide(
      Effect.gen(function* fill() {
        const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
        yield* db.workload.floorWrite.once({
          facts: {},
          params: { feedbackOrdinal: 0n, floor: 0n, ordinal: 0n },
        });
        const loadedItems = yield* db.workload.loadItemPublished.once(items.input);
        assert.strictEqual(loadedItems._tag, "accepted", "the items are loaded");
        for (const test of tests) {
          const loaded = yield* db.workload.loadTestPublished.once(test.input);
          assert.strictEqual(loaded._tag, "accepted", "a test is loaded");
        }
        for (const [k, one] of named.entries()) {
          const stated = one.later;
          if (stated === undefined) {
            continue;
          }
          const next =
            stated === "withdrawn"
              ? ({ kind: "withdrawn" } as const)
              : ({ kind: "metadata", metadata: stated } as const);
          const item = items.changes.find((c) => c.identifier === rows.item[k]?.identifier);
          const test = tests[k]?.change;
          if (item === undefined || test === undefined) {
            return yield* Effect.die(new Error("a named key is loaded"));
          }
          const writtenItem = yield* db.workload.loadWrite.once(laterChangeOf(item, next));
          assert.strictEqual(writtenItem._tag, "accepted", `item ${String(k)}: its later change`);
          const writtenTest = yield* db.workload.loadWrite.once(laterChangeOf(test, next));
          assert.strictEqual(writtenTest._tag, "accepted", `test ${String(k)}: its later change`);
        }
      }),
      loader,
      { local: true },
    );
    yield* analyzed(database);
    type Current = {
      readonly metadata: Metadata | undefined;
      readonly row: (typeof rows.item)[number];
    };
    const currentOf = (kind: Kind) =>
      rows[kind].flatMap((row, k): readonly Current[] => {
        const one = named[k];
        if (one === undefined) {
          return [{ metadata: row.metadata, row }];
        }
        if (one.later === "withdrawn") {
          return [];
        }

        return [{ metadata: one.later ?? one.first, row }];
      });

    return {
      count,
      current: { item: currentOf("item"), test: currentOf("test") },
      scan,
    };
  });

/**
 * A case's clause rows, as `metaDrive` takes them.
 *
 * @param lookup - The case's paths and patterns.
 * @returns The rows.
 */
const driveOf = (lookup: (typeof lookups)[number]) =>
  lookup.map(([path, pattern], clause) => ({ clause: String(clause), depth: 1n, path, pattern }));

describe("a filter of a metadata.<path>~ clause", () => {
  it.live(
    "lists and counts the keys of the call's kind a string of whose current metadata at a row's path matches the row's pattern, each once",
    (ctx) =>
      Effect.gen(function* metaPatternLists() {
        const { count, current, scan } = yield* storeOf("filter_meta_pattern");

        yield* Effect.provide(
          Effect.gen(function* readDriven() {
            const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
            const members = {
              createdAt: {
                asc: db.workload.filterMetaPatternCreatedAtAsc,
                desc: db.workload.filterMetaPatternCreatedAtDesc,
              },
              identifier: {
                asc: db.workload.filterMetaPatternIdentifierAsc,
                desc: db.workload.filterMetaPatternIdentifierDesc,
              },
              title: {
                asc: db.workload.filterMetaPatternTitleAsc,
                desc: db.workload.filterMetaPatternTitleDesc,
              },
              updatedAt: {
                asc: db.workload.filterMetaPatternUpdatedAtAsc,
                desc: db.workload.filterMetaPatternUpdatedAtDesc,
              },
            };
            const window = { anchor: { kind: "start" }, size: count } as const;

            yield* searched(
              ctx,
              exhaust(
                {
                  box: "each kind, each path and pattern, alone and as an OR, with and without a clause besides, every sort and the count",
                  caseHang: Duration.minutes(2),
                  coverage: requiredInSpace<Situation>([
                    "a pattern some keys match",
                    "a pattern no key matches",
                    "a match an earlier change held",
                    "a match a later change set",
                    "a match among an array's strings",
                    "a key two strings of match",
                    "a withdrawn key's match",
                    "a clause besides the pattern",
                    "a ~ clause besides the pattern",
                    "a query= besides the pattern",
                    "the pattern alone",
                    "an OR of clauses",
                    "an item call",
                    "a test call",
                  ]),
                  generator: (source) => ({
                    beside: source.draw(element(besideOptions)),
                    kind: source.draw(element(kinds)),
                    lookup: source.draw(element(lookups)),
                  }),
                  literal: Formatter.format,
                  oracle: {
                    kind: "second-implementation",
                    name: "the loaded rows: each live key of the call's kind some string of whose current metadata at a row's path ECMAScript's RegExp(pattern, 'iu') matches, unanchored, and that meets the clause besides, once, sorted in JavaScript as TimeBack's lists sorted them",
                  },
                  suite: "timeback/filter-meta-pattern/patterns",
                },
                ({ beside, kind, lookup }, c) =>
                  Effect.gen(function* oneCase() {
                    c.note(kind === "item" ? "an item call" : "a test call");
                    const anyHolds = (metadata: Metadata | undefined) =>
                      lookup.some(([path, pattern]) => holds(metadata, path, pattern));
                    const matched = current[kind]
                      .filter((one) => anyHolds(one.metadata))
                      .map((one) => one.row);
                    c.note(
                      matched.length > 0 ? "a pattern some keys match" : "a pattern no key matches",
                    );
                    const laterOf = (one: (typeof named)[number]) =>
                      one.later === undefined || one.later === "withdrawn" ? undefined : one.later;
                    const matchesOf = (metadata: Metadata | undefined) =>
                      lookup.flatMap(([path, pattern]) => {
                        const at = metadata?.[path];
                        const strings = at === undefined ? [] : typeof at === "string" ? [at] : at;

                        return strings.filter((text) => regex.as(pattern, "iu").test(text));
                      });
                    if (named.some((one) => one.later === "withdrawn" && anyHolds(one.first))) {
                      c.note("a withdrawn key's match");
                    }
                    if (
                      named.some(
                        (one) =>
                          laterOf(one) !== undefined &&
                          anyHolds(one.first) &&
                          !anyHolds(laterOf(one)),
                      )
                    ) {
                      c.note("a match an earlier change held");
                    }
                    if (named.some((one) => anyHolds(laterOf(one)))) {
                      c.note("a match a later change set");
                    }
                    if (
                      named.some(
                        (one) =>
                          one.later === undefined &&
                          lookup.some(
                            ([path, pattern]) =>
                              typeof one.first[path] !== "string" &&
                              holds(one.first, path, pattern),
                          ),
                      )
                    ) {
                      c.note("a match among an array's strings");
                    }
                    if (
                      named.some(
                        (one) => one.later === undefined && matchesOf(one.first).length > 1,
                      )
                    ) {
                      c.note("a key two strings of match");
                    }
                    if (lookup.length > 1) {
                      c.note("an OR of clauses");
                    }
                    c.note(beside.name);
                    const expected = matched.filter((row) => beside.keeps(row));
                    const other = beside.params;
                    const params = { ...other, kind, metaDrive: driveOf(lookup) } as const;
                    for (const { order, sort } of sorts) {
                      assert.deepStrictEqual(
                        [...(yield* members[sort][order].once({ facts: {}, params, window }))].map(
                          (row) => row.identifier,
                        ),
                        orderedOf(expected, sort, order),
                        `${sort} ${order}: each key a string of whose current metadata matches, once, in the page's order`,
                      );
                    }
                    const [counted] = [
                      ...(yield* db.workload.filterMetaPatternCountOf.once({ facts: {}, params })),
                    ];
                    assert.strictEqual(counted?.found ?? 0n, BigInt(expected.length), "the count");
                  }),
              ),
            );
          }),
          scan,
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );

  it.live(
    "drives each clause row by one range of MetadataString at the row's (kind, depth, path), of items as of tests, and scans no table",
    (ctx) =>
      Effect.gen(function* metaPatternDrives() {
        const { count, scan } = yield* storeOf("filter_meta_pattern_drive");

        yield* Effect.provide(
          Effect.gen(function* readDriven() {
            const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
            const window = { anchor: { kind: "start" }, size: count } as const;

            yield* searched(
              ctx,
              exhaust(
                {
                  box: "each kind, each path and pattern, alone and as an OR, with and without a clause besides: the executed plans of a page and a count",
                  caseHang: Duration.minutes(2),
                  coverage: requiredInSpace<"an item call" | "a test call" | "an OR of clauses">([
                    "an item call",
                    "a test call",
                    "an OR of clauses",
                  ]),
                  generator: (source) => ({
                    beside: source.draw(element(besideOptions)),
                    kind: source.draw(element(kinds)),
                    lookup: source.draw(element(lookups)),
                  }),
                  literal: Formatter.format,
                  oracle: {
                    kind: "specification",
                    name: "grizzle's relation-parameter probe law, part 1: each clause row one range of MetadataString's (kind, depth, path, value_digest) index at the row's key prefix, its rows the strings at the row's path, and no sequential scan",
                  },
                  suite: "timeback/filter-meta-pattern/drive",
                },
                ({ beside, kind, lookup }, c) =>
                  Effect.gen(function* oneCase() {
                    c.note(kind === "item" ? "an item call" : "a test call");
                    if (lookup.length > 1) {
                      c.note("an OR of clauses");
                    }
                    const params = {
                      ...beside.params,
                      kind,
                      metaDrive: driveOf(lookup),
                    } as const;
                    const paths = [...new Set(lookup.map(([path]) => path))];
                    const ranged = paths.reduce((n, path) => n + stringsAt([path]), 0);
                    const plans = {
                      count: (yield* db.workload.filterMetaPatternCountOf.explainAnalyze({
                        facts: {},
                        params,
                      })).plan,
                      updatedAt: (yield* db.workload.filterMetaPatternUpdatedAtDesc.explainAnalyze({
                        facts: {},
                        params,
                        window,
                      })).plan,
                    };
                    for (const [member, plan] of Object.entries(plans)) {
                      const ran = nodesOf(plan).filter((node) => node.actual.loops > 0);
                      assert.deepStrictEqual(
                        ran.filter((node) => node.node === "Seq Scan").map((node) => node.on),
                        [],
                        `${member}: no table scanned`,
                      );
                      const strings = ran.filter(
                        (node) => node.on.kind === "index" && node.on.relation === "MetadataString",
                      );
                      assert.isAbove(strings.length, 0, `${member}: reads MetadataString`);
                      for (const node of strings) {
                        const index = node.on.kind === "index" ? node.on.index.name : "";
                        assert.include(
                          index,
                          "_ix_kind_depth_path_value_digest",
                          `${member}: MetadataString read by its (kind, depth, path) index alone`,
                        );
                        assert.strictEqual(
                          node.actual.loops,
                          paths.length,
                          `${member}: one range a clause path, rows of one path read once`,
                        );
                        assert.isAtMost(
                          node.actual.rows * node.actual.loops,
                          ranged + node.actual.loops,
                          `${member}: each range the strings at its row's path`,
                        );
                      }
                    }
                  }),
              ),
            );
          }),
          scan,
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );

  it.live.fails(
    "reads one range of MetadataString a clause row, its descents the rows, and probes LiveEntry a match, no scan (known red at grizzle 2248ec04: an OR of two paths' clause rows reads the metaDrive rows' CTE once a driven string, a filter removing the other path's row, a read of the call's r clause rows a key, no worse than upstream's jsonpath test of every item; grizzle finding CTE-CLAUSE-RESCAN, 2026-12-12)",
    (ctx) =>
      Effect.gen(function* metaPatternReads() {
        const { count, scan } = yield* storeOf("filter_meta_pattern_reads");

        yield* Effect.provide(
          Effect.gen(function* readDriven() {
            const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
            const window = { anchor: { kind: "start" }, size: count } as const;

            yield* searched(
              ctx,
              exhaust(
                {
                  box: "each kind, each path and pattern, alone and as an OR, with and without a clause besides: the reads of a page and a count",
                  caseHang: Duration.minutes(2),
                  coverage: requiredInSpace<"one row" | "an OR of clauses">([
                    "one row",
                    "an OR of clauses",
                  ]),
                  generator: (source) => ({
                    beside: source.draw(element(besideOptions)),
                    kind: source.draw(element(kinds)),
                    lookup: source.draw(element(lookups)),
                  }),
                  literal: Formatter.format,
                  oracle: {
                    kind: "specification",
                    name: "the bound: one range of MetadataString at (kind, depth, path) a clause row and a probe of LiveEntry a match, 1 + p(1 + c) descents a row",
                  },
                  suite: "timeback/filter-meta-pattern/reads",
                },
                ({ beside, kind, lookup }, c) =>
                  Effect.gen(function* oneCase() {
                    c.note(lookup.length > 1 ? "an OR of clauses" : "one row");
                    const params = {
                      ...beside.params,
                      kind,
                      metaDrive: driveOf(lookup),
                    } as const;
                    const strings = stringsAt([...new Set(lookup.map(([path]) => path))]);
                    const bound =
                      lookup.length *
                      (1 + strings * (1 + beside.reads + (beside.reads > 0 ? 1 : 0)));
                    const measured = {
                      count: readsOf(
                        yield* db.workload.filterMetaPatternCountOf.measure({ facts: {}, params }),
                      ),
                      updatedAt: readsOf(
                        yield* db.workload.filterMetaPatternUpdatedAtDesc.measure({
                          facts: {},
                          params,
                          window,
                        }),
                      ),
                    };
                    yield* Console.log(JSON.stringify({ bound, lookup, measured }));
                    for (const [member, tableReads] of Object.entries(measured)) {
                      assert.isAbove(tableReads.length, 0, `${member}: reads a table`);
                      assert.deepStrictEqual(
                        pastBound(tableReads, bound),
                        [],
                        `${member}: one range of the path's strings and a probe a match, no scan, never the kind`,
                      );
                    }
                    assert.deepStrictEqual(
                      kindReads(
                        (yield* db.workload.filterMetaPatternUpdatedAtDesc.explainAnalyze({
                          facts: {},
                          params,
                          window,
                        })).plan,
                      ),
                      [],
                      "no table scanned, and no CTE read whole again for each key",
                    );
                  }),
              ),
            );
          }),
          scan,
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
