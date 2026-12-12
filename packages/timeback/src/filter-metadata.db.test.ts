/**
 * The filter of a `metadata.<path>=` clause (`filterMetadata*` of `#timeback/filters.ts`, lane
 * FILTER-F): TimeBack's `metadata.userCreator='…'`, `metadata.url='…'` and their like. Its pages
 * list, in each sort, and its count counts, exactly the keys the general family lists for the same
 * clause sent among the required ones (`metaAll`, TimeBack's lax jsonpath: some string at the path
 * of the key's current metadata equals the value), which an oracle over the loaded rows also
 * computes: never a key whose metadata held the value only at an earlier change, a key that holds
 * it at another path or in another case, or a withdrawn key; and a key whose array at the path
 * holds it among other strings, or whose later change set it, always.
 *
 * The bound, from first principles: the strings at one path equal to one value are one range of
 * `MetadataString`'s `(kind, depth, path, value_digest)` index, one descent and h rows, h such
 * strings of every change (a change's metadata is a fact of that change, so a key's history holds
 * its earlier strings), and each is joined to its key's `LiveEntry` row at that row's
 * `metadataSeq`, one probe a string, which drops the history's and the withdrawn keys'. So every
 * table a page or a count reads is held to `1 + h · (1 + c)` descents and twice that in rows (c
 * the other clauses sent), with no sequential scan; the kind's other keys are never read.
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
import { Duration, Effect, Formatter } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import scanLogin from "#migrations/qti/served/timeback_scan_app.ts";
import { publishedOf } from "#timeback/sla/documents.ts";
import type { Metadata } from "#timeback/test/driven.ts";
import {
  analyzed,
  cteRescans,
  documentTime,
  itemsInputOf,
  kindReads,
  laterChangeOf,
  orderedOf,
  readsPastBound,
  sorts,
} from "#timeback/test/driven.ts";

/**
 * The live items the store holds besides the ones the cases name, each of metadata at other paths
 * alone (a `difficulty` and a `subject`): many keys and strings against the few strings a value
 * holds, the regime the bound is about (on a store of a few hundred keys or strings the planner
 * reads a table whole rather than descend its index, which no served store of this size is).
 */
const otherCount = 3000;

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
  { first: { userCreator: "u1" } },
  { first: { userCreator: "u1" } },
  { first: { url: "https://example.org/t/1", userCreator: "u1" } },
  { first: { userCreator: ["u3", "u1"] } },
  { first: { userCreator: "u1" }, later: "withdrawn" },
  { first: { userCreator: "u1" }, later: { userCreator: "u2" } },
  { first: { userCreator: "u2" }, later: { userCreator: "u1" } },
  { first: { userCreator: "U1" } },
  { first: { userCreator: "u1 " } },
  { first: { owner: "u1" } },
  { first: { userCreator: "u2" } },
];

/**
 * The `updatedAt>=` bound a case may send beside the value.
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
  { clauses: 0, keeps: () => true, name: "the value alone", params: {}, reads: 0 },
  {
    clauses: 1,
    keeps: (row: { readonly updatedAt: bigint }) => row.updatedAt >= since,
    name: "a clause besides the value",
    params: besidesClause,
    reads: 1,
  },
  {
    clauses: 1,
    keeps: (row: { readonly title?: string; readonly identifier: string }) =>
      regex.as("[0-9]1", "isu").test(row.title ?? row.identifier),
    name: "a ~ clause besides the value",
    params: { matchAll: [{ clause: "0", field: "title", pattern: "[0-9]1" }] },
    reads: 2,
  },
  {
    clauses: 1,
    keeps: (row: { readonly title?: string; readonly identifier: string }) =>
      regex.as("-0[0-4]", "isu").test(row.identifier) ||
      regex.as("-0[0-4]", "isu").test(row.title ?? row.identifier),
    name: "a query= besides the value",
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
 * The paths and values the cases look up.
 */
const lookups = [
  ["userCreator", "u1"],
  ["userCreator", "u2"],
  ["userCreator", "u3"],
  ["userCreator", "U1"],
  ["url", "https://example.org/t/1"],
  ["userCreator", "nobody"],
] as const;

/**
 * Whether some string of a metadata value at the path equals the value (TimeBack's lax jsonpath:
 * an array's strings each a string at its path).
 *
 * @param metadata - The value, if any.
 * @param path - The path.
 * @param value - The value.
 * @returns Whether it holds.
 */
const holds = (metadata: Metadata | undefined, path: string, value: string) => {
  const at = metadata?.[path];

  return at === undefined ? false : typeof at === "string" ? at === value : at.includes(value);
};

/**
 * What a case reaches.
 */
type Situation =
  | "a value some keys hold"
  | "a value no key holds"
  | "a value an earlier change held"
  | "a value a later change set"
  | "a value among an array's strings"
  | "a withdrawn key's value"
  | "a clause besides the value"
  | "a ~ clause besides the value"
  | "a query= besides the value"
  | "the value alone";

describe("a filter of a metadata.<path>= clause", () => {
  it.live(
    "lists and counts the keys whose current metadata holds it, one range, never the kind",
    (ctx) =>
      Effect.gen(function* metadataFilter() {
        const { connection, database } = yield* fileConnections("filter_metadata");
        const run = `d${randomBytes(4).toString("hex")}`;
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
        const template = yield* publishedOf(`${run}-template`, {
          bytes: 0,
          kind: "item",
          media: 0,
          stimulusRefs: 0,
        });
        const count = named.length + otherCount;
        const rows = Array.from({ length: count }, (_, k) => {
          const identifier = `${run}-${String(k).padStart(3, "0")}`;
          const first = named[k]?.first;

          return {
            createdAt: epoch + BigInt((k * 7) % count) * 1000n * millisecond,
            identifier,
            metadata: first ?? { difficulty: k % 2 === 0 ? "easy" : "hard", subject: "Math" },
            ordinal: k,
            title: identifier,
            updatedAt: epoch + BigInt((k * 11) % count) * 1000n * millisecond,
          };
        });
        const { changes, input } = itemsInputOf(template, rows);

        yield* Effect.provide(
          Effect.gen(function* fill() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            yield* db.workload.floorWrite.once({
              facts: {},
              params: { feedbackOrdinal: 0n, floor: 0n, ordinal: 0n },
            });
            const loaded = yield* db.workload.loadItemPublished.once(input);
            assert.strictEqual(loaded._tag, "accepted", "the items are loaded");
            for (const [k, one] of named.entries()) {
              const stated = one.later;
              const change = changes.find((c) => c.identifier === rows[k]?.identifier);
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

        yield* Effect.provide(
          Effect.gen(function* readDriven() {
            const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
            const members = {
              createdAt: {
                asc: db.workload.filterMetadataCreatedAtAsc,
                desc: db.workload.filterMetadataCreatedAtDesc,
              },
              identifier: {
                asc: db.workload.filterMetadataIdentifierAsc,
                desc: db.workload.filterMetadataIdentifierDesc,
              },
              title: {
                asc: db.workload.filterMetadataTitleAsc,
                desc: db.workload.filterMetadataTitleDesc,
              },
              updatedAt: {
                asc: db.workload.filterMetadataUpdatedAtAsc,
                desc: db.workload.filterMetadataUpdatedAtDesc,
              },
            };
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
            const window = { anchor: { kind: "start" }, size: count } as const;

            yield* searched(
              ctx,
              exhaust(
                {
                  box: "each path and value, with and without a clause besides, every sort, the count, the general family's answer, and the reads",
                  caseHang: Duration.minutes(2),
                  coverage: requiredInSpace<Situation>([
                    "a value some keys hold",
                    "a value no key holds",
                    "a value an earlier change held",
                    "a value a later change set",
                    "a value among an array's strings",
                    "a withdrawn key's value",
                    "a clause besides the value",
                    "a ~ clause besides the value",
                    "a query= besides the value",
                    "the value alone",
                  ]),
                  generator: (source) => ({
                    beside: source.draw(element(besideOptions)),
                    lookup: source.draw(element(lookups)),
                  }),
                  literal: Formatter.format,
                  oracle: {
                    kind: "second-implementation",
                    name: "the loaded rows: each live row some string of whose current metadata at the path equals the value and that meets the clause besides (TimeBack's lax jsonpath), sorted in JavaScript as TimeBack's lists sorted them; and the general family's metaAll of the same clause",
                  },
                  suite: "timeback/filter-metadata/values",
                },
                ({ beside, lookup: [path, value] }, c) =>
                  Effect.gen(function* oneCase() {
                    const matched = current
                      .filter((one) => holds(one.metadata, path, value))
                      .map((one) => one.row);
                    c.note(matched.length > 0 ? "a value some keys hold" : "a value no key holds");
                    const laterOf = (one: (typeof named)[number]) =>
                      one.later === undefined || one.later === "withdrawn" ? undefined : one.later;
                    if (
                      named.some(
                        (one) => one.later === "withdrawn" && holds(one.first, path, value),
                      )
                    ) {
                      c.note("a withdrawn key's value");
                    }
                    if (
                      named.some(
                        (one) =>
                          laterOf(one) !== undefined &&
                          holds(one.first, path, value) &&
                          !holds(laterOf(one), path, value),
                      )
                    ) {
                      c.note("a value an earlier change held");
                    }
                    if (named.some((one) => holds(laterOf(one), path, value))) {
                      c.note("a value a later change set");
                    }
                    if (
                      named.some(
                        (one) =>
                          one.later === undefined &&
                          typeof one.first[path] !== "string" &&
                          holds(one.first, path, value),
                      )
                    ) {
                      c.note("a value among an array's strings");
                    }
                    c.note(beside.name);
                    const expected = matched.filter((row) => beside.keeps(row));
                    const other = beside.params;
                    const params = {
                      ...other,
                      kind: "item",
                      metaDepth: 1n,
                      metaPath: path,
                      metaValue: value,
                    } as const;
                    const general = {
                      ...other,
                      kind: "item",
                      metaAll: [{ depth: 1n, op: "eq", path, value }],
                    } as const;
                    assert.deepStrictEqual(
                      [
                        ...(yield* db.workload.filterIdentifierAsc.once({
                          facts: {},
                          params: general,
                          window,
                        })),
                      ].map((row) => row.identifier),
                      orderedOf(expected, "identifier", "asc"),
                      "the general family's metaAll lists the oracle's keys",
                    );
                    for (const { order, sort } of sorts) {
                      assert.deepStrictEqual(
                        [...(yield* members[sort][order].once({ facts: {}, params, window }))].map(
                          (row) => row.identifier,
                        ),
                        orderedOf(expected, sort, order),
                        `${sort} ${order}: the keys whose current metadata holds it, in the page's order`,
                      );
                    }
                    const [counted] = [
                      ...(yield* db.workload.filterMetadataCountOf.once({ facts: {}, params })),
                    ];
                    assert.strictEqual(counted?.found ?? 0n, BigInt(expected.length), "the count");

                    const strings = named.reduce(
                      (sum, one) =>
                        sum +
                        [one.first, one.later]
                          .filter((stated) => stated !== undefined && stated !== "withdrawn")
                          .filter((stated) => holds(stated, path, value)).length,
                      0,
                    );
                    const bound = 1 + strings * (1 + beside.reads + (beside.reads > 0 ? 1 : 0));
                    const plans = {
                      count: (yield* db.workload.filterMetadataCountOf.explainAnalyze({
                        facts: {},
                        params,
                      })).plan,
                      page: (yield* members.updatedAt.desc.explainAnalyze({
                        facts: {},
                        params,
                        window,
                      })).plan,
                    };
                    for (const [member, plan] of Object.entries(plans)) {
                      assert.deepStrictEqual(
                        readsPastBound(plan, bound),
                        [],
                        `${member}: reads a table`,
                      );
                    }
                    assert.deepStrictEqual(
                      kindReads(
                        (yield* members.updatedAt.desc.explainAnalyze({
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

  it.live(
    "tests each driven key once, never the driven set again a key (grizzle e832127c: a per-key test reads at the key, linear in the keys)",
    () =>
      Effect.gen(function* metadataOnce() {
        const { connection, database } = yield* fileConnections("filter_metadata_once");
        const run = `q${randomBytes(4).toString("hex")}`;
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
        const template = yield* publishedOf(`${run}-template`, {
          bytes: 0,
          kind: "item",
          media: 0,
          stimulusRefs: 0,
        });
        const rows = Array.from({ length: otherCount }, (_, k) => {
          const identifier = `${run}-${String(k).padStart(4, "0")}`;

          return {
            createdAt: epoch + BigInt(k) * millisecond,
            identifier,
            metadata: { userCreator: k % 50 === 0 ? "u1" : `other-${String(k)}` },
            ordinal: k,
            title: identifier,
            updatedAt: epoch + BigInt(k) * millisecond,
          };
        });
        const { input } = itemsInputOf(template, rows);
        yield* Effect.provide(
          Effect.gen(function* fill() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            yield* db.workload.floorWrite.once({
              facts: {},
              params: { feedbackOrdinal: 0n, floor: 0n, ordinal: 0n },
            });
            assert.strictEqual(
              (yield* db.workload.loadItemPublished.once(input))._tag,
              "accepted",
              "the items are loaded",
            );
          }),
          loader,
          { local: true },
        );
        yield* analyzed(database);
        yield* Effect.provide(
          Effect.gen(function* readOnce() {
            const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
            const params = {
              kind: "item",
              metaDepth: 1n,
              metaPath: "userCreator",
              metaValue: "u1",
            } as const;
            assert.deepStrictEqual(
              cteRescans(
                (yield* db.workload.filterMetadataCountOf.explainAnalyze({ facts: {}, params }))
                  .plan,
              ),
              [],
              "no CTE read whole again for each driven key",
            );
          }),
          scan,
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
