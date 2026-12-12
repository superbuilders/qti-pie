/**
 * The items' search (`query=`, `search*` and `searchCountOf` of `#timeback/logins.ts`) reads each
 * live key of the kind once (lane FILTER-F): its one rule tests a key's folded title and folded
 * identifier in one disjunction, so a page and a count walk `LiveEntry`'s range of the kind once,
 * never once a field. Its pages list, in each sort, and its count counts, exactly the live keys
 * whose folded title or folded identifier holds the folded term (an oracle over the loaded rows,
 * the answer the two-rule search gave: TimeBack's case-blind substring over the two), each once
 * whichever field holds it, never a withdrawn key.
 *
 * The bound, from first principles: no index serves an unanchored substring, so a call reads the
 * kind's live keys, n, once: one range of `LiveEntry` (one descent, or one sequential scan) and at
 * most 2n + 2 rows (an index entry and a heap fetch each, and the range's end). A rule a field
 * read the range twice, 2 descents and 4n rows.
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
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { Console, Duration, Effect, Formatter } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import scanLogin from "#migrations/qti/served/timeback_scan_app.ts";
import { folded } from "#timeback/fold.ts";
import { publishedOf } from "#timeback/sla/documents.ts";
import {
  analyzed,
  itemsInputOf,
  laterChangeOf,
  orderedOf,
  readsOf,
  sorts,
} from "#timeback/test/driven.ts";

/**
 * The live items the store holds, and the one a later change withdraws (its title holds the term).
 */
const itemCount = 240;
const withdrawnAt = 0;

/**
 * The first microsecond of the loaded times, and a millisecond's.
 */
const epoch = 1_700_000_000_000_000n;
const millisecond = 1000n;

/**
 * Each item's title by its place: the term in its title in each case, in its identifier alone
 * (the identifier's suffix), in both, or in neither.
 */
const titleOf = (k: number) =>
  ["Adding Fractions", "FRACTION drill", "Mixed numbers", "fractional parts"][k % 4] ?? "";

/**
 * What a case reaches.
 */
type Situation =
  | "a term titles alone hold"
  | "a term identifiers alone hold"
  | "a term both hold"
  | "a term no key holds";

describe("the items' search", () => {
  it.live("lists and counts the keys whose title or identifier holds the term, one walk", (ctx) =>
    Effect.gen(function* searchOnce() {
      const { connection, database } = yield* fileConnections("search_once");
      const run = `s${randomBytes(4).toString("hex")}`;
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
      const rows = Array.from({ length: itemCount }, (_, k) => ({
        createdAt: epoch + BigInt((k * 7) % itemCount) * 1000n * millisecond,
        identifier: `${run}-${String(k).padStart(3, "0")}${k % 3 === 0 ? "-Fraction" : ""}`,
        ordinal: k,
        title: titleOf(k),
        updatedAt: epoch + BigInt((k * 11) % itemCount) * 1000n * millisecond,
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
          const gone = changes.find(
            (change) => change.identifier === rows[withdrawnAt]?.identifier,
          );
          if (gone === undefined) {
            return yield* Effect.die(new Error("the withdrawn key is loaded"));
          }
          const withdrawn = yield* db.workload.loadWrite.once(
            laterChangeOf(gone, { kind: "withdrawn" }),
          );
          assert.strictEqual(withdrawn._tag, "accepted", "one matching key is withdrawn");
        }),
        loader,
        { local: true },
      );
      yield* analyzed(database);

      yield* Effect.provide(
        Effect.gen(function* readSearch() {
          const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
          const members = {
            createdAt: {
              asc: db.workload.searchCreatedAtAsc,
              desc: db.workload.searchCreatedAtDesc,
            },
            identifier: {
              asc: db.workload.searchIdentifierAsc,
              desc: db.workload.searchIdentifierDesc,
            },
            title: { asc: db.workload.searchTitleAsc, desc: db.workload.searchTitleDesc },
            updatedAt: {
              asc: db.workload.searchUpdatedAtAsc,
              desc: db.workload.searchUpdatedAtDesc,
            },
          };
          const live = rows.filter((_, k) => k !== withdrawnAt);
          const window = { anchor: { kind: "start" }, size: itemCount } as const;

          yield* searched(
            ctx,
            exhaust(
              {
                box: "terms each field holds alone, both hold, and none holds; every sort, the count, and the reads",
                caseHang: Duration.minutes(2),
                coverage: requiredInSpace<Situation>([
                  "a term titles alone hold",
                  "a term identifiers alone hold",
                  "a term both hold",
                  "a term no key holds",
                ]),
                generator: (source) =>
                  source.draw(element(["mixed", run, "fraction", "zzz"] as const)),
                literal: Formatter.format,
                oracle: {
                  kind: "second-implementation",
                  name: "the loaded rows: each live row whose folded title or folded identifier holds the folded term (the two-rule search's answer), once, sorted in JavaScript as TimeBack's lists sorted them",
                },
                suite: "timeback/search-once/terms",
              },
              (term, c) =>
                Effect.gen(function* oneTerm() {
                  const sought = folded(term);
                  const inTitle = live.filter((row) => folded(row.title).includes(sought));
                  const inIdentifier = live.filter((row) =>
                    folded(row.identifier).includes(sought),
                  );
                  c.note(
                    inTitle.length > 0 && inIdentifier.length > 0
                      ? "a term both hold"
                      : inTitle.length > 0
                        ? "a term titles alone hold"
                        : inIdentifier.length > 0
                          ? "a term identifiers alone hold"
                          : "a term no key holds",
                  );
                  const expected = live.filter(
                    (row) =>
                      folded(row.title).includes(sought) || folded(row.identifier).includes(sought),
                  );
                  const params = { kind: "item", term: sought } as const;
                  for (const { order, sort } of sorts) {
                    assert.deepStrictEqual(
                      [...(yield* members[sort][order].once({ facts: {}, params, window }))].map(
                        (row) => row.identifier,
                      ),
                      orderedOf(expected, sort, order),
                      `${sort} ${order}: each live key either field holds the term of, once`,
                    );
                  }
                  const [counted] = [
                    ...(yield* db.workload.searchCountOf.once({ facts: {}, params })),
                  ];
                  assert.strictEqual(counted?.found ?? 0n, BigInt(expected.length), "the count");

                  const once = 2 * live.length + 2;
                  const measured = {
                    count: readsOf(yield* db.workload.searchCountOf.measure({ facts: {}, params })),
                    page: readsOf(
                      yield* members.createdAt.desc.measure({ facts: {}, params, window }),
                    ),
                  };
                  yield* Console.log(JSON.stringify({ measured, once, term }));
                  for (const [member, tableReads] of Object.entries(measured)) {
                    assert.deepStrictEqual(
                      tableReads
                        .filter((one) => one.descents + one.scans > 1 || one.rows > once)
                        .map((one) => one.table),
                      [],
                      `${member}: the kind's live keys walked once, one range, never once a field`,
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
