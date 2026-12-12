/**
 * The filter of `metadata.<path>~` clauses (`filterMetaPattern*` of `#timeback/filters.ts`, lane
 * FILTER-F): TimeBack's tests' `metadata.orgId~'…'` and `metadata.authorId~'…'`, alone or an `OR`
 * of them (`like_regex … flag "i"`), its clauses the call's rows. Its pages list, in each sort, and
 * its count counts, exactly the tests an oracle over the loaded rows finds: some string at a row's
 * path of the test's current metadata matches the row's pattern, unanchored and blind to case
 * (ECMAScript's RegExp under `iu`), each test once however many of its strings or rows match;
 * never a test whose metadata holds no string at the paths, one whose metadata held a match only at
 * an earlier change, or a withdrawn test; and a test a later change gave a match, always.
 *
 * The bound, from first principles: the strings at one path are one range of `MetadataString`'s
 * `(kind, depth, path, …)` index, one descent and p rows, p the path's strings of every change, so
 * a row costs a descent and its path's strings, each tested by its pattern, and each match one
 * probe of `LiveEntry` at its key's `metadataSeq`. Its read case holds a page and a count to that,
 * and is known red until grizzle lowers a relation parameter's rows each to one parameterized index
 * probe (NO-ADVICE-LAW-2): today the rows are a hash join over `MetadataString` read whole.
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
import type { Metadata } from "#timeback/test/driven.ts";
import {
  analyzed,
  documentTime,
  kindReads,
  laterChangeOf,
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
  | "an OR of clauses";

/**
 * The store the cases read: the named tests and the others, each loaded by its own publish, then
 * each named test's later change, then `ANALYZE`.
 *
 * @param file - The file's database name.
 * @returns The scan login's layer and the rows as each key's current metadata holds them.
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
    const rows = Array.from({ length: count }, (_, k) => {
      const identifier = `${run}-${String(k).padStart(3, "0")}`;

      return {
        createdAt: epoch + BigInt((k * 7) % count) * 1000n * millisecond,
        identifier,
        metadata: named[k]?.first ?? {
          difficulty: k % 2 === 0 ? "easy" : "hard",
          skillId: `skill-${String(k)}`,
          subject: "Math",
        },
        ordinal: k,
        title: identifier,
        updatedAt: epoch + BigInt((k * 11) % count) * 1000n * millisecond,
      };
    });
    const tests = yield* testsInputOf(rows);

    yield* Effect.provide(
      Effect.gen(function* fill() {
        const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
        yield* db.workload.floorWrite.once({
          facts: {},
          params: { feedbackOrdinal: 0n, floor: 0n, ordinal: 0n },
        });
        for (const test of tests) {
          const loaded = yield* db.workload.loadTestPublished.once(test.input);
          assert.strictEqual(loaded._tag, "accepted", "a test is loaded");
        }
        for (const [k, one] of named.entries()) {
          const stated = one.later;
          const change = tests[k]?.change;
          if (stated === undefined) {
            continue;
          }
          if (change === undefined) {
            return yield* Effect.die(new Error("a named key is loaded"));
          }
          const written = yield* db.workload.loadWrite.once(
            laterChangeOf(
              change,
              stated === "withdrawn"
                ? { kind: "withdrawn" }
                : { kind: "metadata", metadata: stated },
            ),
          );
          assert.strictEqual(written._tag, "accepted", `${String(k)}: its later change`);
        }
      }),
      loader,
      { local: true },
    );
    yield* analyzed(database);
    type Current = {
      readonly metadata: Metadata | undefined;
      readonly row: (typeof rows)[number];
    };
    const current = rows.flatMap((row, k): readonly Current[] => {
      const one = named[k];
      if (one === undefined) {
        return [{ metadata: row.metadata, row }];
      }
      if (one.later === "withdrawn") {
        return [];
      }

      return [{ metadata: one.later ?? one.first, row }];
    });

    return { count, current, scan };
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
    "lists and counts the tests a string of whose current metadata at a row's path matches the row's pattern, each once",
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
                  box: "each path and pattern, alone and as an OR, with and without a clause besides, every sort and the count",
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
                  ]),
                  generator: (source) => ({
                    beside: source.draw(element(besideOptions)),
                    lookup: source.draw(element(lookups)),
                  }),
                  literal: Formatter.format,
                  oracle: {
                    kind: "second-implementation",
                    name: "the loaded rows: each live test some string of whose current metadata at a row's path ECMAScript's RegExp(pattern, 'iu') matches, unanchored, and that meets the clause besides, once, sorted in JavaScript as TimeBack's lists sorted them",
                  },
                  suite: "timeback/filter-meta-pattern/patterns",
                },
                ({ beside, lookup }, c) =>
                  Effect.gen(function* oneCase() {
                    const anyHolds = (metadata: Metadata | undefined) =>
                      lookup.some(([path, pattern]) => holds(metadata, path, pattern));
                    const matched = current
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
                    const params = {
                      ...other,
                      kind: "test",
                      metaDrive: driveOf(lookup),
                    } as const;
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
    "reads one range of MetadataString a clause row, its descents the rows, and probes LiveEntry a match, no scan (grizzle e09f6a89: each clause row one range at its key prefix, its pattern tested before any probe)",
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
                  box: "each path and pattern, alone and as an OR, with and without a clause besides: the reads of a page and a count",
                  caseHang: Duration.minutes(2),
                  coverage: requiredInSpace<"one row" | "an OR of clauses">([
                    "one row",
                    "an OR of clauses",
                  ]),
                  generator: (source) => ({
                    beside: source.draw(element(besideOptions)),
                    lookup: source.draw(element(lookups)),
                  }),
                  literal: Formatter.format,
                  oracle: {
                    kind: "specification",
                    name: "the bound: one range of MetadataString at (kind, depth, path) a clause row and a probe of LiveEntry a match, 1 + p(1 + c) descents a row",
                  },
                  suite: "timeback/filter-meta-pattern/reads",
                },
                ({ beside, lookup }, c) =>
                  Effect.gen(function* oneCase() {
                    c.note(lookup.length > 1 ? "an OR of clauses" : "one row");
                    const params = {
                      ...beside.params,
                      kind: "test",
                      metaDrive: driveOf(lookup),
                    } as const;
                    const paths = [...new Set(lookup.map(([path]) => path))];
                    const strings = named.reduce(
                      (sum, one) =>
                        sum +
                        [one.first, one.later]
                          .filter((stated) => stated !== undefined && stated !== "withdrawn")
                          .reduce(
                            (n, stated) =>
                              n +
                              paths.reduce((m, path) => {
                                const at = stated[path];

                                return (
                                  m +
                                  new Set(
                                    at === undefined ? [] : typeof at === "string" ? [at] : at,
                                  ).size
                                );
                              }, 0),
                            0,
                          ),
                      0,
                    );
                    const bound = lookup.length * (1 + strings * (1 + beside.reads + (beside.reads > 0 ? 1 : 0)));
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
