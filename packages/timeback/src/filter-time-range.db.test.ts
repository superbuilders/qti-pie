/**
 * The filter of a time range with no other driver's clause (`filterUpdatedIn*` and
 * `filterCreatedIn*` of `#timeback/filters.ts`, lane FILTER-F): TimeBack's `updatedAt>'…'`,
 * `updatedAt>='…' AND updatedAt<'…'` and `createdAt` the same, alone or beside a `~`, a `query=` or
 * another time clause. Its pages list, in each sort, and its count counts, exactly the keys an
 * oracle over the loaded rows finds: the live keys of the kind whose field lies in the half-open
 * range `[from, before)` (upstream's `>`, `>=`, `<` and `<=` on whole microseconds mapped onto it
 * exactly), meeting the clauses besides; never a withdrawn key.
 *
 * The bound, from first principles, per sort: the range is one stretch of `LiveEntry`'s
 * `(kind, <field>, ordinal, identifier)` index, so a page in the field's own order reads it in that
 * order and stops at its window, O(log n + offset + size / s), s the share the clauses besides
 * keep; a page in another order and a count read the range whole, O(log n + w), w its live keys,
 * the page sorting them. Its drive case holds the first: a page in the field's own order reads at
 * most its window's rows (and the misses a clause besides makes) of that index, sorts nothing and
 * scans no table. Its sweep case holds a keyset sweep in identifier order (primer's `after=` pages
 * over a 2-day `updatedAt` window) to the second: each page reads the window once, O(log n + w) at
 * any cursor, and the sweep lists every key of the window once.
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
import {
  analyzed,
  itemsInputOf,
  laterChangeOf,
  nodesOf,
  orderedOf,
} from "#timeback/test/driven.ts";

/**
 * The live items the store holds, and the one a later change withdraws, inside every range a
 * case reads.
 */
const itemCount = 3000;
const withdrawnAt = 1500;

/**
 * The first microsecond of the loaded times, and a millisecond's.
 */
const epoch = 1_700_000_000_000_000n;
const millisecond = 1000n;

/**
 * A loaded time: a whole millisecond past the epoch, as upstream's `timestamptz(3)` held it.
 *
 * @param k - Its millisecond.
 * @returns The time.
 */
const at = (k: number) => epoch + BigInt(k) * millisecond;

/**
 * The largest int8, an open range's upper side.
 */
const open = 9_223_372_036_854_775_807n;

/**
 * The comparisons a case's range is made of, each as upstream's SQL read it and as the family's
 * half-open bounds take it: `>t` `from` t+1, `>=t` `from` t, `<t` `before` t, `<=t` `before` t+1,
 * on a time a loaded key holds exactly, so each edge is decided.
 */
const ranges = [
  { before: open, from: at(2000) + 1n, holds: (t: bigint) => t > at(2000), name: ">t" },
  { before: open, from: at(2900), holds: (t: bigint) => t >= at(2900), name: ">=t" },
  {
    before: at(2950),
    from: at(2900),
    holds: (t: bigint) => t >= at(2900) && t < at(2950),
    name: ">=t AND <u",
  },
  {
    before: at(2950) + 1n,
    from: at(2900) + 1n,
    holds: (t: bigint) => t > at(2900) && t <= at(2950),
    name: ">t AND <=u",
  },
  { before: at(30), from: 0n, holds: (t: bigint) => t < at(30), name: "<u" },
  { before: open, from: at(itemCount + 10), holds: () => false, name: "past every key" },
] as const;

/**
 * A loaded item: its times, title, place in the load.
 */
interface LoadedRow {
  readonly createdAt: bigint;
  readonly identifier: string;
  readonly ordinal: number;
  readonly title: string;
  readonly updatedAt: bigint;
}

/**
 * The clauses a case may send besides the range, each with the loaded rows it keeps: none; a
 * `title~` clause (`matchAll`); and a `query=` (two `matchAll` rows of one clause number, the
 * identifier's and the title's, either holding).
 */
const besides = [
  { keeps: () => true, name: "the range alone", params: {} },
  {
    keeps: (row: LoadedRow) => regex.as("^t1", "isu").test(row.title),
    name: "a ~ clause besides",
    params: { matchAll: [{ clause: "0", field: "title", pattern: "^t1" }] },
  },
  {
    keeps: (row: LoadedRow) =>
      regex.as("-1", "isu").test(row.title) || regex.as("-1", "isu").test(row.identifier),
    name: "a query= besides",
    params: {
      matchAll: [
        { clause: "0", field: "identifier", pattern: "-1" },
        { clause: "0", field: "title", pattern: "-1" },
      ],
    },
  },
] as const;

/**
 * The sorts of a list, as the members name them.
 */
const listSorts = [
  { order: "asc", sort: "createdAt" },
  { order: "desc", sort: "createdAt" },
  { order: "asc", sort: "identifier" },
  { order: "desc", sort: "identifier" },
  { order: "asc", sort: "title" },
  { order: "desc", sort: "title" },
  { order: "asc", sort: "updatedAt" },
  { order: "desc", sort: "updatedAt" },
] as const;

/**
 * The store every case reads: {@link itemCount} live items loaded by one publish, their creations
 * in another order than their updates, one withdrawn by a later change, then `ANALYZE`.
 *
 * @param file - The file's database name.
 * @returns The scan login's layer and the rows as the live keys hold them.
 */
const storeOf = (file: string) =>
  Effect.gen(function* store() {
    const { connection, database } = yield* fileConnections(file);
    const run = `r${randomBytes(4).toString("hex")}`;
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
    const rows: readonly LoadedRow[] = Array.from({ length: itemCount }, (_, k) => ({
      createdAt: at((k * 7) % itemCount),
      identifier: `${run}-${String((k * 13) % itemCount).padStart(4, "0")}-${String(k)}`,
      ordinal: k,
      title: `t${String((k * 11) % 97)}`,
      updatedAt: at(k),
    }));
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
        const change = changes.find((c) => c.identifier === rows[withdrawnAt]?.identifier);
        if (change === undefined) {
          return yield* Effect.die(new Error("the withdrawn key is loaded"));
        }
        const withdrawn = yield* db.workload.loadWrite.once(
          laterChangeOf(change, { kind: "withdrawn" }),
        );
        assert.strictEqual(withdrawn._tag, "accepted", "a key is withdrawn");
      }),
      loader,
      { local: true },
    );
    yield* analyzed(database);

    return { current: rows.filter((_, k) => k !== withdrawnAt), scan };
  });

describe("a filter driven by a time range", () => {
  it.live(
    "lists and counts the live keys whose field lies in the range, in each sort, as the loaded rows hold them",
    (ctx) =>
      Effect.gen(function* rangeLists() {
        const { current, scan } = yield* storeOf("filter_time_range");

        yield* Effect.provide(
          Effect.gen(function* readDriven() {
            const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
            const members = {
              createdAt: {
                count: db.workload.filterCreatedInCountOf,
                createdAt: {
                  asc: db.workload.filterCreatedInCreatedAtAsc,
                  desc: db.workload.filterCreatedInCreatedAtDesc,
                },
                identifier: {
                  asc: db.workload.filterCreatedInIdentifierAsc,
                  desc: db.workload.filterCreatedInIdentifierDesc,
                },
                title: {
                  asc: db.workload.filterCreatedInTitleAsc,
                  desc: db.workload.filterCreatedInTitleDesc,
                },
                updatedAt: {
                  asc: db.workload.filterCreatedInUpdatedAtAsc,
                  desc: db.workload.filterCreatedInUpdatedAtDesc,
                },
              },
              updatedAt: {
                count: db.workload.filterUpdatedInCountOf,
                createdAt: {
                  asc: db.workload.filterUpdatedInCreatedAtAsc,
                  desc: db.workload.filterUpdatedInCreatedAtDesc,
                },
                identifier: {
                  asc: db.workload.filterUpdatedInIdentifierAsc,
                  desc: db.workload.filterUpdatedInIdentifierDesc,
                },
                title: {
                  asc: db.workload.filterUpdatedInTitleAsc,
                  desc: db.workload.filterUpdatedInTitleDesc,
                },
                updatedAt: {
                  asc: db.workload.filterUpdatedInUpdatedAtAsc,
                  desc: db.workload.filterUpdatedInUpdatedAtDesc,
                },
              },
            };
            const window = { anchor: { kind: "start" }, size: itemCount } as const;
            const positioned = { anchor: { kind: "at", position: 2 }, size: 5 } as const;

            yield* searched(
              ctx,
              exhaust(
                {
                  box: "each field, each range of upstream's comparisons, each clause besides, each sort: a whole page, a positioned window and the count",
                  caseHang: Duration.minutes(2),
                  coverage: requiredInSpace<
                    | (typeof besides)[number]["name"]
                    | (typeof ranges)[number]["name"]
                    | "createdAt"
                    | "updatedAt"
                  >([
                    "createdAt",
                    "updatedAt",
                    ...besides.map((one) => one.name),
                    ...ranges.map((one) => one.name),
                  ]),
                  generator: (source) => ({
                    beside: source.draw(element(besides)),
                    field: source.draw(element(["createdAt", "updatedAt"] as const)),
                    range: source.draw(element(ranges)),
                    sorted: source.draw(element(listSorts)),
                  }),
                  literal: Formatter.format,
                  oracle: {
                    kind: "second-implementation",
                    name: "upstream's list-predicates.ts, `column op value::timestamptz` for each comparison of the range on whole microseconds, over the loaded rows: each live key whose field the range holds, meeting the clause besides, sorted in JavaScript as TimeBack's lists sorted them",
                  },
                  suite: "timeback/filter-time-range/ranges",
                },
                ({ beside, field, range, sorted }, c) =>
                  Effect.gen(function* oneCase() {
                    c.note(beside.name);
                    c.note(range.name);
                    c.note(field);
                    const expected = current.filter(
                      (row) => range.holds(row[field]) && beside.keeps(row),
                    );
                    const params = {
                      ...beside.params,
                      before: range.before,
                      from: range.from,
                      kind: "item",
                    } as const;
                    const { order, sort } = sorted;
                    const ordered = orderedOf(expected, sort, order);
                    const member = members[field][sort][order];
                    assert.deepStrictEqual(
                      [...(yield* member.once({ facts: {}, params, window }))].map(
                        (row) => row.identifier,
                      ),
                      ordered,
                      `${field} ${range.name}, ${sort} ${order}: the range's live keys, in the page's order`,
                    );
                    assert.deepStrictEqual(
                      [...(yield* member.once({ facts: {}, params, window: positioned }))].map(
                        (row) => row.identifier,
                      ),
                      ordered.slice(2, 7),
                      `${field} ${range.name}, ${sort} ${order}: a window from the third key`,
                    );
                    const [counted] = [
                      ...(yield* members[field].count.once({ facts: {}, params })),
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
    "reads a page in the range's own order by the field's index and stops at its window, no sort, no scan",
    (ctx) =>
      Effect.gen(function* rangeDrives() {
        const { scan } = yield* storeOf("filter_time_range_drive");

        yield* Effect.provide(
          Effect.gen(function* readDriven() {
            const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
            const size = 10;

            yield* searched(
              ctx,
              exhaust(
                {
                  box: "each field's open range from a third of the keys, in its own order both ways: the executed plan of a page of ten",
                  caseHang: Duration.minutes(2),
                  coverage: requiredInSpace<"createdAt" | "updatedAt">(["createdAt", "updatedAt"]),
                  generator: (source) => ({
                    field: source.draw(element(["createdAt", "updatedAt"] as const)),
                    order: source.draw(element(["asc", "desc"] as const)),
                  }),
                  literal: Formatter.format,
                  oracle: {
                    kind: "specification",
                    name: "the bound in the field's own order: one stretch of LiveEntry's (kind, field, ordinal, identifier) index, read in the page's order and stopped at its window, O(log n + offset + size); no sort and no sequential scan",
                  },
                  suite: "timeback/filter-time-range/drive",
                },
                ({ field, order }, c) =>
                  Effect.gen(function* oneCase() {
                    c.note(field);
                    const params = { before: open, from: at(1000), kind: "item" } as const;
                    const window = { anchor: { kind: "start" }, size } as const;
                    const plan =
                      field === "updatedAt"
                        ? order === "asc"
                          ? (yield* db.workload.filterUpdatedInUpdatedAtAsc.explainAnalyze({
                              facts: {},
                              params,
                              window,
                            })).plan
                          : (yield* db.workload.filterUpdatedInUpdatedAtDesc.explainAnalyze({
                              facts: {},
                              params,
                              window,
                            })).plan
                        : order === "asc"
                          ? (yield* db.workload.filterCreatedInCreatedAtAsc.explainAnalyze({
                              facts: {},
                              params,
                              window,
                            })).plan
                          : (yield* db.workload.filterCreatedInCreatedAtDesc.explainAnalyze({
                              facts: {},
                              params,
                              window,
                            })).plan;
                    const ran = nodesOf(plan).filter((node) => node.actual.loops > 0);
                    yield* Console.log(
                      JSON.stringify({
                        field,
                        order,
                        reads: ran
                          .filter((node) => node.on.kind === "index")
                          .map((node) => ({
                            loops: node.actual.loops,
                            node: node.node,
                            on: node.on,
                            rows: node.actual.rows,
                          })),
                      }),
                    );
                    assert.deepStrictEqual(
                      ran.filter((node) => node.node === "Seq Scan").map((node) => node.on),
                      [],
                      "no table scanned",
                    );
                    assert.deepStrictEqual(
                      ran.filter((node) => node.node === "Sort").map((node) => node.actual.rows),
                      ran
                        .filter((node) => node.node === "Sort" && node.actual.rows <= 1)
                        .map((node) => node.actual.rows),
                      "no sort over the range's rows",
                    );
                    const walked = ran
                      .filter(
                        (node) =>
                          node.on.kind === "index" &&
                          node.on.relation === "LiveEntry" &&
                          node.on.index.name.includes(
                            field === "updatedAt" ? "_updated_at_" : "_created_at_",
                          ),
                      )
                      .reduce((sum, node) => sum + node.actual.rows * node.actual.loops, 0);
                    assert.isAbove(walked, 0, "the page reads the field's index");
                    assert.isAtMost(
                      walked,
                      size + 1,
                      "the page stops at its window: its rows and the one past it",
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
    "sweeps an updatedAt window by keyset pages in identifier order, every key once, each page reading the window once",
    () =>
      Effect.gen(function* rangeSweeps() {
        const { current, scan } = yield* storeOf("filter_time_range_sweep");

        yield* Effect.provide(
          Effect.gen(function* readDriven() {
            const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
            const params = { before: at(2950), from: at(2500), kind: "item" } as const;
            const listed = current.filter(
              (row) => row.updatedAt >= at(2500) && row.updatedAt < at(2950),
            );
            const w = listed.length;
            const pageSize = 37;
            let everyKey: readonly string[] = [];
            let window = yield* db.workload.filterUpdatedInIdentifierAsc.once({
              facts: {},
              params,
              window: { anchor: { kind: "start" }, size: pageSize },
            });
            for (;;) {
              const rows = [...window];
              everyKey = everyKey.concat(rows.map((row) => row.identifier));
              const ends = window.ends;
              if (ends.kind === "empty" || rows.length < pageSize) {
                break;
              }
              const anchor = { key: ends.last.key, kind: "after" } as const;
              const ran = nodesOf(
                (yield* db.workload.filterUpdatedInIdentifierAsc.explainAnalyze({
                  facts: {},
                  params,
                  window: { anchor, size: pageSize },
                })).plan,
              ).filter((node) => node.actual.loops > 0);
              const read = ran
                .filter(
                  (node) =>
                    node.on.kind === "index" &&
                    node.on.relation === "LiveEntry" &&
                    node.on.index.name.includes("_updated_at_"),
                )
                .reduce((sum, node) => sum + node.actual.rows * node.actual.loops, 0);
              yield* Console.log(JSON.stringify({ read, w }));
              assert.deepStrictEqual(
                ran.filter((node) => node.node === "Seq Scan").map((node) => node.on),
                [],
                "a keyset page scans no table",
              );
              assert.isAtMost(
                read,
                w,
                "a keyset page reads the window once, index-only, and sorts its top window: O(log n + w) at any cursor",
              );
              window = yield* db.workload.filterUpdatedInIdentifierAsc.once({
                facts: {},
                params,
                window: { anchor, size: pageSize },
              });
            }
            assert.deepStrictEqual(
              everyKey,
              orderedOf(listed, "identifier", "asc"),
              "the sweep lists every key of the window once, in identifier order",
            );
          }),
          scan,
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
