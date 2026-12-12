/**
 * The filter of a `title=` clause (`filterTitled*` of `#timeback/filters.ts`, lane FILTER-F):
 * TimeBack's `title = 'X'`, AlphaTest's lookup of a test by its title (1,695 calls in 86 days, at
 * offsets up to 50). Its pages list, in each sort, and its count counts, exactly the live keys
 * whose title's bytes are the clause's (an oracle over the loaded rows: byte equality of the
 * titles, TimeBack's `title = $1` under `COLLATE "C"`) that pass every other clause sent, never a
 * key whose title differs only in case, in whitespace, or in one non-ASCII byte (`ä` composed and
 * decomposed, `à`), and never a withdrawn key.
 *
 * The bound, from first principles: a title's order key (`titleOrderOf` of `#timeback/fold.ts`) is
 * an injective map of its UTF-8 bytes, so equality of keys is equality of titles, and the keys of
 * one title are one equality range of `LiveEntry`'s `(kind, title_order, …)` index: one descent
 * and d rows, d the title's live keys, plus a probe a clause a key and a sort of the d rows (none
 * when the page sorts by title, the range's own order). So every table a page or a count reads is
 * held to `1 + d · (1 + c)` descents and twice that in rows, with no sequential scan; the kind's
 * other keys are never read.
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
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import { titleOrderOf } from "#timeback/fold.ts";
import { publishedOf } from "#timeback/sla/documents.ts";
import {
  analyzed,
  documentTime,
  itemsInputOf,
  kindReads,
  laterChangeOf,
  orderedOf,
  readsPastBound,
  sorts,
} from "#timeback/test/driven.ts";

/**
 * The live items the store holds besides the titled ones, each of a title of its own: many against
 * the few a title holds, the regime the bound is about (on a store of a few hundred keys the
 * planner reads `LiveEntry` whole rather than descend its index, which no served store of this
 * size is).
 */
const otherCount = 3000;

/**
 * The titles the cases look up, and how many keys hold each: one held by six keys, one of them
 * withdrawn later, and its near misses, each another byte sequence: the same words in another
 * case, with another space, with a trailing space, with `ä` composed and decomposed, and with `à`;
 * and a title no key holds.
 */
const titles = [
  "Alpha Math G1.7",
  "alpha math g1.7",
  "Alpha  Math G1.7",
  "Alpha Math G1.7 ",
  "Alpha Mäth G1.7",
  "Alpha Mäth G1.7",
  "Alpha Màth G1.7",
  "Alpha Math G1.8",
] as const;
const heldBy = [6, 2, 2, 1, 2, 1, 1, 0] as const;

/**
 * The first microsecond of the loaded times, a millisecond's, and the `updatedAt>=` bound a case
 * may send beside the title.
 */
const epoch = 1_700_000_000_000_000n;
const millisecond = 1000n;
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
  { clauses: 0, keeps: () => true, name: "the title alone", params: {}, reads: 0 },
  {
    clauses: 1,
    keeps: (row: { readonly updatedAt: bigint }) => row.updatedAt >= since,
    name: "a clause besides the title",
    params: besidesClause,
    reads: 1,
  },
  {
    clauses: 1,
    keeps: (row: { readonly title?: string; readonly identifier: string }) =>
      regex.as("[0-9]1", "isu").test(row.title ?? row.identifier),
    name: "a ~ clause besides the title",
    params: { matchAll: [{ clause: "0", field: "title", pattern: "[0-9]1" }] },
    reads: 2,
  },
  {
    clauses: 1,
    keeps: (row: { readonly title?: string; readonly identifier: string }) =>
      regex.as("-0[0-4]", "isu").test(row.identifier) ||
      regex.as("-0[0-4]", "isu").test(row.title ?? row.identifier),
    name: "a query= besides the title",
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
 * What a case reaches.
 */
type Situation =
  | "a title many keys hold"
  | "a title one key holds"
  | "a title no key holds"
  | "a title one byte from another's"
  | "a withdrawn key of the title"
  | "a clause besides the title"
  | "a ~ clause besides the title"
  | "a query= besides the title"
  | "the title alone";

describe("a filter of a title= clause", () => {
  it.live("lists and counts the live keys of the title's bytes, one range, never the kind", (ctx) =>
    Effect.gen(function* titledFilter() {
      const { connection, database } = yield* fileConnections("filter_titled");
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
      const titled = titles.flatMap((title, t) =>
        Array.from({ length: heldBy[t] ?? 0 }, () => title),
      );
      const count = titled.length + otherCount;
      const rows = Array.from({ length: count }, (_, k) => ({
        createdAt: epoch + BigInt((k * 7) % count) * 1000n * millisecond,
        identifier: `${run}-${String(k).padStart(3, "0")}`,
        ordinal: k,
        title: titled[k] ?? `${run}-other-${String(k)}`,
        updatedAt: epoch + BigInt((k * 11) % count) * 1000n * millisecond,
      }));
      const withdrawnAt = 3;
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
          assert.strictEqual(withdrawn._tag, "accepted", "one titled key is withdrawn");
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
              asc: db.workload.filterTitledCreatedAtAsc,
              desc: db.workload.filterTitledCreatedAtDesc,
            },
            identifier: {
              asc: db.workload.filterTitledIdentifierAsc,
              desc: db.workload.filterTitledIdentifierDesc,
            },
            title: {
              asc: db.workload.filterTitledTitleAsc,
              desc: db.workload.filterTitledTitleDesc,
            },
            updatedAt: {
              asc: db.workload.filterTitledUpdatedAtAsc,
              desc: db.workload.filterTitledUpdatedAtDesc,
            },
          };
          const live = rows.filter((_, k) => k !== withdrawnAt);
          const window = { anchor: { kind: "start" }, size: count } as const;

          yield* searched(
            ctx,
            exhaust(
              {
                box: "each title and its near misses, with and without a clause besides, every sort, the count, and the reads",
                caseHang: Duration.minutes(2),
                coverage: requiredInSpace<Situation>([
                  "a title many keys hold",
                  "a title one key holds",
                  "a title no key holds",
                  "a title one byte from another's",
                  "a withdrawn key of the title",
                  "a clause besides the title",
                  "a ~ clause besides the title",
                  "a query= besides the title",
                  "the title alone",
                ]),
                generator: (source) => ({
                  beside: source.draw(element(besideOptions)),
                  title: source.draw(element(titles)),
                }),
                literal: Formatter.format,
                oracle: {
                  kind: "second-implementation",
                  name: "the loaded rows: each live row whose title's UTF-8 bytes are the clause's and that meets the clause besides, sorted in JavaScript as TimeBack's lists sorted them",
                },
                suite: "timeback/filter-titled/titles",
              },
              ({ beside, title }, c) =>
                Effect.gen(function* oneCase() {
                  const bytes = Buffer.from(title);
                  const held = rows.filter((row) => Buffer.from(row.title).equals(bytes));
                  c.note(
                    held.length > 1
                      ? "a title many keys hold"
                      : held.length === 1
                        ? "a title one key holds"
                        : "a title no key holds",
                  );
                  if (
                    titles.some(
                      (other) =>
                        other !== title &&
                        Buffer.from(other).length === bytes.length &&
                        Buffer.from(other).filter((byte, at) => byte !== bytes[at]).length === 1,
                    )
                  ) {
                    c.note("a title one byte from another's");
                  }
                  if (held.some((row) => row.identifier === rows[withdrawnAt]?.identifier)) {
                    c.note("a withdrawn key of the title");
                  }
                  c.note(beside.name);
                  const expected = live.filter(
                    (row) => Buffer.from(row.title).equals(bytes) && beside.keeps(row),
                  );
                  const params = {
                    kind: "item",
                    title: titleOrderOf(new Uint8Array(bytes)),
                    ...beside.params,
                  } as const;
                  for (const { order, sort } of sorts) {
                    assert.deepStrictEqual(
                      [...(yield* members[sort][order].once({ facts: {}, params, window }))].map(
                        (row) => row.identifier,
                      ),
                      orderedOf(expected, sort, order),
                      `${sort} ${order}: the live keys of the title's bytes, in the page's order`,
                    );
                  }
                  const [counted] = [
                    ...(yield* db.workload.filterTitledCountOf.once({ facts: {}, params })),
                  ];
                  assert.strictEqual(counted?.found ?? 0n, BigInt(expected.length), "the count");

                  const bound = 1 + held.length * (1 + beside.reads + (beside.reads > 0 ? 1 : 0));
                  const plans = {
                    count: (yield* db.workload.filterTitledCountOf.explainAnalyze({
                      facts: {},
                      params,
                    })).plan,
                    page: (yield* members.createdAt.desc.explainAnalyze({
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
                      (yield* members.createdAt.desc.explainAnalyze({ facts: {}, params, window }))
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
