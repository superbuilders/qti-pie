/**
 * The filter of `identifier=` clauses (`filterIdentifiers*` of `#timeback/filters.ts`, lane
 * FILTER-F): `identifier='a' OR identifier='b' OR …`, ilmas' and AlphaTest's calls (up to 241
 * names a call in 86 days of traffic, 76 at the median), over a kind of many live keys of which
 * the call names few. Its pages list, in each sort, and its count counts, exactly the live keys
 * the call names, each once, that pass every other clause sent (an oracle over the loaded rows:
 * membership in the names, live, and the clause), never a withdrawn or absent key.
 *
 * The bound, from first principles: each name is one probe of `LiveEntry` at its `(kind,
 * identifier)`, O(k log n) for k names, plus a probe a clause a key found and a sort of at most k
 * rows. So every table a page or a count reads is held to `1 + k · (1 + c)` descents (c the other
 * clauses sent) and twice that in rows, with no sequential scan and no CTE read whole again for a
 * key; the kind's {@link itemCount} keys are never read.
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
import { publishedOf } from "#timeback/sla/documents.ts";
import {
  analyzed,
  documentTime,
  itemsInputOf,
  kindReads,
  laterChangeOf,
  orderedOf,
  pastBound,
  readsOf,
  sorts,
} from "#timeback/test/driven.ts";

/**
 * The live items the store holds, and the one a later change withdraws.
 */
const itemCount = 300;
const withdrawnAt = 150;

/**
 * The first microsecond of the loaded times, a millisecond's, and the `updatedAt>=` bound a case
 * may send beside the names.
 */
const epoch = 1_700_000_000_000_000n;
const millisecond = 1000n;
const since = epoch + 100n * 1000n * millisecond;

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
  { clauses: 0, keeps: () => true, name: "the names alone", params: {}, reads: 0 },
  {
    clauses: 1,
    keeps: (row: { readonly updatedAt: bigint }) => row.updatedAt >= since,
    name: "a clause besides the names",
    params: besidesClause,
    reads: 1,
  },
  {
    clauses: 1,
    keeps: (row: { readonly title?: string; readonly identifier: string }) =>
      regex.as("[0-9]1", "isu").test(row.title ?? row.identifier),
    name: "a ~ clause besides the names",
    params: { matchAll: [{ clause: "0", field: "title", pattern: "[0-9]1" }] },
    reads: 2,
  },
  {
    clauses: 1,
    keeps: (row: { readonly title?: string; readonly identifier: string }) =>
      regex.as("-0[0-4]", "isu").test(row.identifier) ||
      regex.as("-0[0-4]", "isu").test(row.title ?? row.identifier),
    name: "a query= besides the names",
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
 * The most names one call sent in 86 days of traffic (QTI-service's replay, 2026-09-13 to
 * 12-10): the member's bound is k probes for any k, held here at the real worst.
 */
const mostNames = 241;

/**
 * The name sets a case sends, by the item's place (one past `itemCount` names no stored key): one
 * name, a mix of a twice-sent, a withdrawn and an absent name, names of no live key, a dozen, and
 * the real worst, {@link mostNames} distinct names, the withdrawn key among them.
 */
const nameSets = [
  [10],
  [10, 20, 10, withdrawnAt, 200, 41, itemCount],
  [withdrawnAt, itemCount],
  [5, 6, 7, 8, 9, 250, 251, 252, 253, 254, 255],
  Array.from({ length: mostNames }, (_, k) => k),
] as const;

/**
 * What a case reaches.
 */
type Situation =
  | "a name of a withdrawn key"
  | "a name of no key"
  | "a name sent twice"
  | "the names alone"
  | "a clause besides the names"
  | "a ~ clause besides the names"
  | "a query= besides the names"
  | "no key listed";

describe("a filter of identifier= clauses", () => {
  it.live("lists and counts the live keys it names, a probe a name, never the kind", (ctx) =>
    Effect.gen(function* identifiers() {
      const { connection, database } = yield* fileConnections("filter_identifiers");
      const run = `d${randomBytes(4).toString("hex")}`;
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
      const template = yield* publishedOf(`${run}-template`, {
        bytes: 0,
        kind: "item",
        media: 0,
        stimulusRefs: 0,
      });
      const rows = Array.from({ length: itemCount }, (_, k) => {
        const identifier = `${run}-${String(k).padStart(3, "0")}`;

        return {
          createdAt: epoch + BigInt((k * 7) % itemCount) * 1000n * millisecond,
          identifier,
          ordinal: k,
          title: identifier,
          updatedAt: epoch + BigInt((k * 11) % itemCount) * 1000n * millisecond,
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
          const gone = changes.find(
            (change) => change.identifier === rows[withdrawnAt]?.identifier,
          );
          if (gone === undefined) {
            return yield* Effect.die(new Error("the withdrawn key is loaded"));
          }
          const withdrawn = yield* db.workload.loadWrite.once(
            laterChangeOf(gone, { kind: "withdrawn" }),
          );
          assert.strictEqual(withdrawn._tag, "accepted", "one named key is withdrawn");
        }),
        loader,
        { local: true },
      );
      yield* analyzed(database);

      yield* Effect.provide(
        Effect.gen(function* readDriven() {
          const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});
          const members = {
            createdAt: {
              asc: db.workload.filterIdentifiersCreatedAtAsc,
              desc: db.workload.filterIdentifiersCreatedAtDesc,
            },
            identifier: {
              asc: db.workload.filterIdentifiersIdentifierAsc,
              desc: db.workload.filterIdentifiersIdentifierDesc,
            },
            title: {
              asc: db.workload.filterIdentifiersTitleAsc,
              desc: db.workload.filterIdentifiersTitleDesc,
            },
            updatedAt: {
              asc: db.workload.filterIdentifiersUpdatedAtAsc,
              desc: db.workload.filterIdentifiersUpdatedAtDesc,
            },
          };
          const nameOf = (k: number) => rows[k]?.identifier ?? `${run}-absent`;

          yield* searched(
            ctx,
            exhaust(
              {
                box: "name sets with and without a clause besides, every sort, the count, and the reads",
                caseHang: Duration.minutes(2),
                coverage: requiredInSpace<Situation>([
                  "a name of a withdrawn key",
                  "a name of no key",
                  "a name sent twice",
                  "the names alone",
                  "a clause besides the names",
                  "a ~ clause besides the names",
                  "a query= besides the names",
                  "no key listed",
                ]),
                generator: (source) => ({
                  beside: source.draw(element(besideOptions)),
                  names: source.draw(element(nameSets)),
                }),
                literal: Formatter.format,
                oracle: {
                  kind: "second-implementation",
                  name: "the loaded rows: each live row a name names, once, that meets the clause, sorted in JavaScript as TimeBack's lists sorted them",
                },
                suite: "timeback/filter-identifiers/names",
              },
              ({ beside, names }, c) =>
                Effect.gen(function* oneCase() {
                  const named = names.map(nameOf);
                  if (names.some((k) => k === withdrawnAt)) {
                    c.note("a name of a withdrawn key");
                  }
                  if (names.some((k) => k >= itemCount)) {
                    c.note("a name of no key");
                  }
                  if (new Set(named).size < named.length) {
                    c.note("a name sent twice");
                  }
                  c.note(beside.name);
                  const expected = rows.filter(
                    (row, k) =>
                      k !== withdrawnAt && named.includes(row.identifier) && beside.keeps(row),
                  );
                  if (expected.length === 0) {
                    c.note("no key listed");
                  }
                  const params = {
                    keys: named.map((identifier) => ({ identifier })),
                    kind: "item",
                    ...beside.params,
                  } as const;
                  const window = { anchor: { kind: "start" }, size: named.length } as const;
                  for (const { order, sort } of sorts) {
                    assert.deepStrictEqual(
                      [...(yield* members[sort][order].once({ facts: {}, params, window }))].map(
                        (row) => row.identifier,
                      ),
                      orderedOf(expected, sort, order),
                      `${sort} ${order}: each live key named, once, in the page's order`,
                    );
                  }
                  const [counted] = [
                    ...(yield* db.workload.filterIdentifiersCountOf.once({ facts: {}, params })),
                  ];
                  assert.strictEqual(counted?.found ?? 0n, BigInt(expected.length), "the count");

                  const bound = 1 + named.length * (1 + beside.reads + (beside.reads > 0 ? 1 : 0));
                  const measured = {
                    count: readsOf(
                      yield* db.workload.filterIdentifiersCountOf.measure({ facts: {}, params }),
                    ),
                    page: readsOf(
                      yield* members.updatedAt.desc.measure({ facts: {}, params, window }),
                    ),
                  };
                  yield* Console.log(JSON.stringify({ bound, measured, names }));
                  for (const [member, tableReads] of Object.entries(measured)) {
                    assert.isAbove(tableReads.length, 0, `${member}: reads a table`);
                    assert.deepStrictEqual(
                      pastBound(tableReads, bound),
                      [],
                      `${member}: a probe a name and a clause, no scan, never the kind`,
                    );
                  }
                  assert.deepStrictEqual(
                    kindReads(
                      (yield* members.updatedAt.desc.explainAnalyze({ facts: {}, params, window }))
                        .plan,
                    ),
                    [],
                    "no table scanned, and no CTE read whole again for each key",
                  );
                }),
            ),
          );
        }),
        reader,
        { local: true },
      );
    }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
