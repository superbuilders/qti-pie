/**
 * The filter of an `owner=` clause beside an `updatedAt>=` clause (`filterOwnerSince*` of
 * `#timeback/filters.ts`, lane FILTER-F): TimeBack's sync of one owner's changes since a day
 * (`owner='…' AND updatedAt>='…'`, sorted by `createdAt`, 98 % of its calls of the pair). Its
 * pages list, in each sort but `updatedAt`'s, and its count counts, exactly the keys an oracle
 * over the loaded rows finds: the owner's live keys of the kind updated at or after the instant,
 * meeting the clause besides; never a withdrawn key, a key whose owner a later change superseded,
 * or a key of another owner.
 *
 * The bound, from first principles: the owner's keys updated in the window are one range of
 * `LiveOwner`'s `(kind, owner, ownerDigest, updatedAt, …)` index, one descent and w rows, each
 * key's listed fields one probe of its `LiveEntry` row, and the w sorted into the page's order.
 * Its drive case holds the count's executed plan to that: `LiveOwner` read by its `updatedAt`
 * index, at most w rows, `LiveEntry` one probe a key for its listed fields and, when a clause is
 * sent, the composition point's probe and the clause's reads (a time clause one, a `~` row two at
 * grizzle e09f6a89), never the owner's keys updated before the instant, and no scan. A page's
 * answers are held by the oracle; its plan, the planner's (no plan advice is loaded, here or in
 * production), is held at full size by the owner-since measurement (FILTER-F, metis_filterf2) until
 * grizzle's page-walk fence covers this family.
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
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import scanLogin from "#migrations/qti/served/timeback_scan_app.ts";
import { publishedOf } from "#timeback/sla/documents.ts";
import {
  analyzed,
  documentTime,
  emptyLoad,
  itemsInputOf,
  nodesOf,
  orderedOf,
} from "#timeback/test/driven.ts";

/**
 * The live items the store holds, and how often one is alice's (every other even one bob's).
 */
const itemCount = 3000;
const aliceEvery = 10;

/**
 * The owned keys a later change takes out of alice's list: one withdrawn, and one whose owner the
 * change gives to bob. Both are updated late, inside every window a case reads, so a list that
 * read a withdrawn key or a superseded owner's fact would list them.
 */
const withdrawnAt = 2970;
const supersededAt = 2990;

/**
 * The first microsecond of the loaded times, and a millisecond's.
 */
const epoch = 1_700_000_000_000_000n;
const millisecond = 1000n;

/**
 * The instants a case's `updatedAt>=` clause names: before every key, inside the keys' updates
 * (a half, five sixths and nearly all of them), and after every key.
 */
const instantAt = (k: number) => epoch + BigInt(k) * millisecond;
const instants = [
  instantAt(0),
  instantAt(1500),
  instantAt(2500),
  instantAt(2950),
  instantAt(itemCount + 10),
] as const;
const insideInstants = [instantAt(2500), instantAt(2900), instantAt(2950)] as const;

/**
 * The clauses a case may send besides the pair: none; `createdAt<` a third of the loaded
 * creations; a `title~` clause (`matchAll`, TimeBack's `title~'^t1'`); and a `query=` (two
 * `matchAll` rows of one clause number, title's and identifier's, either holding), each with the
 * loaded rows it keeps.
 */
const createdBefore = epoch + 1000n * millisecond;
const besides = [
  { keeps: () => true, name: "the pair alone", params: {}, reads: 0 },
  {
    keeps: (row: LoadedRow) => row.createdAt < createdBefore,
    name: "a time clause besides",
    params: { timeAll: [{ field: "createdAt", op: "lt", value: documentTime(createdBefore) }] },
    reads: 1,
  },
  {
    keeps: (row: LoadedRow) => regex.as("^t1", "iu").test(row.title),
    name: "a ~ clause besides",
    params: { matchAll: [{ clause: "0", field: "title", pattern: "^t1" }] },
    reads: 2,
  },
  {
    keeps: (row: LoadedRow) =>
      regex.as("-1", "iu").test(row.title) || regex.as("-1", "iu").test(row.identifier),
    name: "a query= besides",
    params: {
      matchAll: [
        { clause: "0", field: "identifier", pattern: "-1" },
        { clause: "0", field: "title", pattern: "-1" },
      ],
    },
    reads: 4,
  },
] as const;

/**
 * The sorts the family serves: every list sort but `updatedAt`'s, whose page `filterOwner*` reads
 * in its own range's order.
 */
const ownerSorts = [
  { order: "asc", sort: "createdAt" },
  { order: "desc", sort: "createdAt" },
  { order: "asc", sort: "identifier" },
  { order: "desc", sort: "identifier" },
  { order: "asc", sort: "title" },
  { order: "desc", sort: "title" },
] as const;

/**
 * A loaded item: its times, title, place in the load and owner at change 0.
 */
interface LoadedRow {
  readonly createdAt: bigint;
  readonly identifier: string;
  readonly ordinal: number;
  readonly owner: string | undefined;
  readonly title: string;
  readonly updatedAt: bigint;
}

/**
 * The store every case reads: {@link itemCount} live items loaded by one publish, every
 * {@link aliceEvery}th alice's and every other even one bob's, then the withdrawn key's and the
 * superseded key's later changes, then `ANALYZE`.
 *
 * @param file - The file's database name.
 * @returns The reader's layer and the rows as each key's current facts hold them.
 */
const storeOf = (file: string) =>
  Effect.gen(function* store() {
    const { connection, database } = yield* fileConnections(file);
    const run = `o${randomBytes(4).toString("hex")}`;
    const loader = gRuntime.DbLayer.make({
      ...connection,
      login: loaderLogin,
      pool: { instances: 1, kind: "kept" },
    });
    const reader = gRuntime.DbLayer.make({
      ...connection,
      login: readerLogin,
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
    const rows: readonly LoadedRow[] = Array.from({ length: itemCount }, (_, k) => {
      const identifier = `${run}-${String((k * 13) % itemCount).padStart(4, "0")}-${String(k)}`;

      return {
        createdAt: epoch + BigInt((k * 7) % itemCount) * millisecond,
        identifier,
        ordinal: k,
        owner: k % aliceEvery === 0 ? "alice" : k % 2 === 0 ? "bob" : undefined,
        title: `t${String((k * 11) % 97)}`,
        updatedAt: epoch + BigInt(k) * millisecond,
      };
    });
    const { changes, input } = itemsInputOf(template, rows);
    const ownerOf = (identifier: string) =>
      rows.find((row) => row.identifier === identifier)?.owner;
    const owned = {
      ...input,
      facts: {
        insert: {
          ...input.facts.insert,
          DocumentChange: input.facts.insert.DocumentChange.map((change) => ({
            ...change,
            hasOwner: ownerOf(change.identifier) !== undefined,
          })),
          DocumentOwner: input.facts.insert.DocumentChange.flatMap((change) => {
            const owner = ownerOf(change.identifier);

            return owner === undefined
              ? []
              : [{ identifier: change.identifier, kind: change.kind, owner, seq: change.seq }];
          }),
        },
      },
    };

    yield* Effect.provide(
      Effect.gen(function* fill() {
        const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
        yield* db.workload.floorWrite.once({
          facts: {},
          params: { feedbackOrdinal: 0n, floor: 0n, ordinal: 0n },
        });
        const loaded = yield* db.workload.loadItemPublished.once(owned);
        assert.strictEqual(loaded._tag, "accepted", "the items are loaded");
        const changeOf = (k: number) => {
          const change = changes.find((c) => c.identifier === rows[k]?.identifier);
          if (change === undefined) {
            throw new Error("a loaded change a row");
          }

          return { ...change, hasOwner: rows[k]?.owner !== undefined };
        };
        const withdrawn = changeOf(withdrawnAt);
        const superseded = changeOf(supersededAt);
        const given = yield* db.workload.loadWrite.once({
          facts: {
            insert: {
              ...emptyLoad,
              ChangeRevision: [withdrawn, superseded].map((change) => ({
                floor: 0n,
                identifier: change.identifier,
                kind: change.kind,
                revision: 2n,
                seq: 1n,
                source: "timeback" as const,
              })),
              DocumentChange: [
                {
                  ...withdrawn,
                  seq: 1n,
                  standing: "withdrawn" as const,
                  updatedAt: documentTime(withdrawn.updatedAt + millisecond),
                },
                {
                  ...superseded,
                  ownerSeq: 1n,
                  seq: 1n,
                  updatedAt: documentTime(superseded.updatedAt + millisecond),
                },
              ],
              DocumentOwner: [
                {
                  identifier: superseded.identifier,
                  kind: superseded.kind,
                  owner: "bob",
                  seq: 1n,
                },
              ],
            },
          },
          params: {},
        });
        assert.strictEqual(
          given._tag,
          "accepted",
          "an owned key is withdrawn and another given to bob",
        );
      }),
      loader,
      { local: true },
    );
    yield* analyzed(database);
    const current = rows.flatMap((row, k): readonly LoadedRow[] => {
      if (k === withdrawnAt) {
        return [];
      }
      if (k === supersededAt) {
        return [{ ...row, owner: "bob", updatedAt: row.updatedAt + millisecond }];
      }

      return [row];
    });

    return { current, reader, scan };
  });

/**
 * What a case reaches.
 */
type Situation =
  | "the window holds every key of the owner"
  | "the window holds some keys of the owner"
  | "the window holds none"
  | "a withdrawn key in the window"
  | "a superseded owner's key in the window"
  | (typeof besides)[number]["name"]
  | "an owner of no key";

describe("a filter driven by its owner= and updatedAt>= clauses", () => {
  it.live(
    "lists and counts the owner's live keys updated at or after the instant, in each sort, as the loaded rows hold them",
    (ctx) =>
      Effect.gen(function* ownerSinceLists() {
        const { current, scan } = yield* storeOf("filter_owner_since");

        yield* Effect.provide(
          Effect.gen(function* readDriven() {
            const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
            const members = {
              createdAt: {
                asc: db.workload.filterOwnerSinceCreatedAtAsc,
                desc: db.workload.filterOwnerSinceCreatedAtDesc,
              },
              identifier: {
                asc: db.workload.filterOwnerSinceIdentifierAsc,
                desc: db.workload.filterOwnerSinceIdentifierDesc,
              },
              title: {
                asc: db.workload.filterOwnerSinceTitleAsc,
                desc: db.workload.filterOwnerSinceTitleDesc,
              },
            };
            const window = { anchor: { kind: "start" }, size: itemCount } as const;
            const positioned = { anchor: { kind: "at", position: 2 }, size: 5 } as const;

            yield* searched(
              ctx,
              exhaust(
                {
                  box: "each owner, each instant, with and without a clause besides, each sort but updatedAt's: a whole page, a positioned window and the count",
                  caseHang: Duration.minutes(2),
                  coverage: requiredInSpace<Situation>([
                    "the window holds every key of the owner",
                    "the window holds some keys of the owner",
                    "the window holds none",
                    "a withdrawn key in the window",
                    "a superseded owner's key in the window",
                    ...besides.map((one) => one.name),
                    "an owner of no key",
                  ]),
                  generator: (source) => ({
                    beside: source.draw(element(besides)),
                    owner: source.draw(element(["alice", "bob", "nobody"] as const)),
                    since: source.draw(element(instants)),
                    sorted: source.draw(element(ownerSorts)),
                  }),
                  literal: Formatter.format,
                  oracle: {
                    kind: "second-implementation",
                    name: "the loaded rows: each live key of the kind whose current owner is the clause's, updated at or after the instant, meeting the clause besides, sorted in JavaScript as TimeBack's lists sorted them",
                  },
                  suite: "timeback/filter-owner-since/windows",
                },
                ({ beside, owner, since, sorted }, c) =>
                  Effect.gen(function* oneCase() {
                    const owners = current.filter((row) => row.owner === owner);
                    const expected = owners.filter(
                      (row) => row.updatedAt >= since && beside.keeps(row),
                    );
                    const inWindow = owners.filter((row) => row.updatedAt >= since);
                    if (owners.length === 0) {
                      c.note("an owner of no key");
                    } else if (inWindow.length === owners.length) {
                      c.note("the window holds every key of the owner");
                    } else if (inWindow.length > 0) {
                      c.note("the window holds some keys of the owner");
                    } else {
                      c.note("the window holds none");
                    }
                    if (owner === "alice" && epoch + BigInt(withdrawnAt) * millisecond >= since) {
                      c.note("a withdrawn key in the window");
                    }
                    if (owner === "alice" && epoch + BigInt(supersededAt) * millisecond >= since) {
                      c.note("a superseded owner's key in the window");
                    }
                    c.note(beside.name);
                    const params = { ...beside.params, kind: "item", owner, since } as const;
                    const { order, sort } = sorted;
                    const ordered = orderedOf(expected, sort, order);
                    assert.deepStrictEqual(
                      [...(yield* members[sort][order].once({ facts: {}, params, window }))].map(
                        (row) => row.identifier,
                      ),
                      ordered,
                      `${sort} ${order}: the owner's keys in the window, in the page's order`,
                    );
                    assert.deepStrictEqual(
                      [
                        ...(yield* members[sort][order].once({
                          facts: {},
                          params,
                          window: positioned,
                        })),
                      ].map((row) => row.identifier),
                      ordered.slice(2, 7),
                      `${sort} ${order}: a window from the third key`,
                    );
                    const [counted] = [
                      ...(yield* db.workload.filterOwnerSinceCountOf.once({ facts: {}, params })),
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
    "counts by one range of LiveOwner's updatedAt index from the instant and a LiveEntry probe a key in it, never the owner's earlier keys, no scan",
    (ctx) =>
      Effect.gen(function* ownerSinceDrives() {
        const { current, scan } = yield* storeOf("filter_owner_since_drive");

        yield* Effect.provide(
          Effect.gen(function* readDriven() {
            const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});

            yield* searched(
              ctx,
              exhaust(
                {
                  box: "alice's windows at each instant inside her keys, with each clause besides: the count's executed plan",
                  caseHang: Duration.minutes(2),
                  coverage: requiredInSpace<"a narrow window" | "a wide window">([
                    "a narrow window",
                    "a wide window",
                  ]),
                  generator: (source) => ({
                    beside: source.draw(element(besides)),
                    since: source.draw(element(insideInstants)),
                  }),
                  literal: Formatter.format,
                  oracle: {
                    kind: "specification",
                    name: "the bound: one range of LiveOwner's (kind, owner, ownerDigest, updatedAt) index from the instant, its rows the owner's keys in the window, w, and a LiveEntry probe each, then a sort of the w; no sequential scan",
                  },
                  suite: "timeback/filter-owner-since/drive",
                },
                ({ beside, since }, c) =>
                  Effect.gen(function* oneCase() {
                    const alices = current.filter((row) => row.owner === "alice");
                    const w = alices.filter((row) => row.updatedAt >= since).length;
                    c.note(10 * w <= alices.length ? "a narrow window" : "a wide window");
                    const params = {
                      ...beside.params,
                      kind: "item",
                      owner: "alice",
                      since,
                    } as const;
                    const plans = {
                      count: (yield* db.workload.filterOwnerSinceCountOf.explainAnalyze({
                        facts: {},
                        params,
                      })).plan,
                    };
                    for (const [member, plan] of Object.entries(plans)) {
                      const ran = nodesOf(plan).filter((node) => node.actual.loops > 0);
                      yield* Console.log(
                        JSON.stringify({
                          member,
                          reads: ran
                            .filter((node) => node.on.kind === "index")
                            .map((node) => ({
                              loops: node.actual.loops,
                              node: node.node,
                              on: node.on,
                              rows: node.actual.rows,
                            })),
                          w,
                        }),
                      );
                      assert.deepStrictEqual(
                        ran.filter((node) => node.node === "Seq Scan").map((node) => node.on),
                        [],
                        `${member}: no table scanned`,
                      );
                      const owned = ran.filter(
                        (node) =>
                          (node.on.kind === "index" || node.on.kind === "relation") &&
                          node.on.relation === "LiveOwner",
                      );
                      assert.isAbove(owned.length, 0, `${member}: reads LiveOwner`);
                      for (const node of owned) {
                        const index = node.on.kind === "index" ? node.on.index.name : "";
                        assert.include(
                          index,
                          "_owner_digest_updated_at_",
                          `${member}: LiveOwner read by its (kind, owner, ownerDigest, updatedAt) index alone`,
                        );
                        assert.isAtMost(
                          node.actual.rows * node.actual.loops,
                          w,
                          `${member}: the owner's keys in the window, never her earlier ones`,
                        );
                      }
                      const probes = ran
                        .filter(
                          (node) =>
                            (node.on.kind === "index" || node.on.kind === "relation") &&
                            node.on.relation === "LiveEntry",
                        )
                        .reduce((sum, node) => sum + node.actual.rows * node.actual.loops, 0);
                      assert.isAtMost(
                        probes,
                        w * (1 + (beside.reads > 0 ? 1 + beside.reads : 0)),
                        `${member}: a LiveEntry probe a key in the window for its listed fields, and when a clause is sent the composition point's probe and its clauses' reads`,
                      );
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
});
