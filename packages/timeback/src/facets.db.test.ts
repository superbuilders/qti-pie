/**
 * The lists of one index range a page (`facetMembers` of `#timeback/facet-lists.ts`, lane
 * TIMEBACK-PERF, L1b) over a kind of many live keys of which few match: a facet value's list and a
 * range on the list's own sort field list exactly the live keys an oracle computed from the loaded
 * rows finds, in the sort's order, and each window reads one range: every table it reads, at most
 * one descent of its index and one probe a row it keeps (a window of `size` rows: at most `size +
 * 1` descents and twice as many rows, the range's entries, the one past the window its stop, and a
 * probe's each), and no sequential scan. A filter of more than one clause (`#timeback/filters.ts`)
 * reads every live key of its kind once and probes it once a clause it is sent, whatever else the
 * program could read: each of its rules reads nothing unless the call sends a clause of its field
 * (an uncorrelated `EXISTS`, PostgreSQL's one-time filter). So each table an `AND` page, an `OR`
 * page and an `AND` count read is held to `live + size + 1 + clauses · live` descents and twice
 * that in rows (an entry and a heap fetch each), and no scan; a rule that reads a key for a field
 * the call did not send, or twice for one clause, fails. Measured at 300 live items, a page of 4
 * and two clauses: the `AND` page `LiveEntry` 602 descents and 1,500 rows (7,506 and 7,805 before
 * the rules were gated and each failure read its key once), `version_item_type` 300; its count
 * `LiveEntry` 302 descents; the `OR` page, which stops at its window, 10; a facet window 5 descents
 * and 8 rows of `LiveFacet`; a `createdAt` range window 4 descents and 6 rows of `LiveEntry`. A
 * kind's unfiltered count (`liveCountOf`) is one range of its live keys, as TimeBack's was, until
 * grizzle's native striped count (row 75) keeps it in O(1): held to one descent and a row each of
 * the kind's live keys (and the one past them), no scan; measured at 300 live items, `LiveEntry`
 * 1 descent and 600 rows (each key's entry and its heap fetch).
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { Console, Effect } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import { documentTimeKey } from "#timeback/schema.ts";
import { loadInputOf, publishedOf, rekeyed } from "#timeback/sla/documents.ts";

/**
 * The live items the store holds, how many of them are of the matching type, and a page's size.
 */
const itemCount = 300;
const matchingEvery = 60;
const pageSize = 4;

/**
 * The first microsecond of the loaded times.
 */
const epoch = 1_700_000_000_000_000n;

/**
 * A loaded change's time, as the store's domain holds it.
 */
const documentTime = g.mintOf(documentTimeKey);

/**
 * What one measured call read of each table: its sequential scans, the rows they and its index
 * scans returned, and its index descents.
 *
 * @param measure - The call's measure.
 * @returns Each table's reads.
 */
const readsOf = (measure: gRuntime.CallMeasure) =>
  measure.tables.map((table) => ({
    descents: table.indexes.reduce((sum, index) => sum + index.searches, 0),
    rows:
      table.scanned + table.fetched + table.indexes.reduce((sum, index) => sum + index.entries, 0),
    scans: table.scans,
    table: table.table,
  }));

describe("a list of one index range a page", () => {
  it.live(
    "lists a facet value's keys and a range of its sort field by one range, and a filter by one pass a rule",
    () =>
      Effect.gen(function* facets() {
        const { connection } = yield* fileConnections("facets");
        const run = `g${randomBytes(4).toString("hex")}`;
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
        const rows = Array.from({ length: itemCount }, (_, k) => ({
          createdAt: epoch + BigInt(k) * 1000n,
          identifier: `${run}-${String(k).padStart(3, "0")}`,
          type: k % matchingEvery === 0 ? "text-entry" : "choice",
        }));
        const items = rows.map((row) => {
          const item = rekeyed(template, row.identifier);

          return {
            ...item,
            timeback: {
              ...item.timeback,
              VersionItemType: item.timeback.VersionItemType.map((one) => ({
                ...one,
                itemType: row.type,
              })),
            },
          };
        });
        const input = loadInputOf(items);

        yield* Effect.provide(
          Effect.gen(function* fill() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            const outcome = yield* db.workload.loadItemPublished.once({
              ...input,
              facts: {
                insert: {
                  ...input.facts.insert,
                  DocumentChange: input.facts.insert.DocumentChange.map((change, k) => ({
                    ...change,
                    createdAt: documentTime(rows[k]?.createdAt ?? epoch),
                    updatedAt: documentTime(rows[k]?.createdAt ?? epoch),
                  })),
                },
              },
            });
            assert.strictEqual(outcome._tag, "accepted", "the items are loaded");
          }),
          loader,
          { local: true },
        );

        yield* Effect.provide(
          Effect.gen(function* read() {
            const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});
            const params = { facet: "type", kind: "item", value: "text-entry" } as const;
            const window = { anchor: { kind: "start" }, size: pageSize } as const;
            const matching = rows
              .filter((row) => row.type === "text-entry")
              .map((row) => row.identifier);

            const faceted = yield* db.workload.facetCreatedAtAsc.once({
              facts: {},
              params,
              window,
            });
            assert.deepStrictEqual(
              [...faceted].map((row) => row.identifier),
              matching.slice(0, pageSize),
              "a facet value's first page, oldest first",
            );
            const [facetCount] = [...(yield* db.workload.facetCountOf.once({ facts: {}, params }))];
            assert.strictEqual(facetCount?.found, BigInt(matching.length), "the facet's count");

            const from = 100;
            const before = 103;
            const range = {
              before: epoch + BigInt(before) * 1000n,
              from: epoch + BigInt(from) * 1000n,
              kind: "item",
            } as const;
            const ranged = yield* db.workload.rangeCreatedAtAsc.once({
              facts: {},
              params: range,
              window: { anchor: { kind: "start" }, size: pageSize },
            });
            assert.deepStrictEqual(
              [...ranged].map((row) => row.identifier),
              rows.slice(from, before).map((row) => row.identifier),
              "a range on createdAt, in createdAt's order",
            );

            const windowReads = [
              ...readsOf(
                yield* db.workload.facetCreatedAtAsc.measure({ facts: {}, params, window }),
              ),
              ...readsOf(yield* db.workload.facetTitleAsc.measure({ facts: {}, params, window })),
              ...readsOf(
                yield* db.workload.rangeCreatedAtAsc.measure({ facts: {}, params: range, window }),
              ),
            ];
            assert.isAbove(windowReads.length, 0, "the windows read a table");
            assert.deepStrictEqual(
              windowReads.filter(
                (one) =>
                  one.scans > 0 || one.descents > pageSize + 1 || one.rows > 2 * (pageSize + 1),
              ),
              [],
              "a window reads one range: a descent and a probe a row, no scan",
            );

            const [live] = [
              ...(yield* db.workload.liveCountOf.once({ facts: {}, params: { kind: "item" } })),
            ];
            assert.strictEqual(live?.live, BigInt(itemCount), "the kind's live count");
            const countReads = readsOf(
              yield* db.workload.liveCountOf.measure({ facts: {}, params: { kind: "item" } }),
            );
            yield* Console.log(JSON.stringify({ countReads }));
            assert.isAbove(countReads.length, 0, "the count reads a table");
            assert.deepStrictEqual(
              countReads.filter(
                (one) => one.scans > 0 || one.descents > 1 || one.rows > 2 * itemCount + 1,
              ),
              [],
              "a kind's live count is one range of its live keys: one descent, a row each, no scan",
            );

            const filterParams = {
              kind: "item",
              textAll: [
                { field: "type", op: "eq", value: "text-entry" },
                { field: "identifier", op: "ge", value: `${run}-100` },
              ],
            } as const;
            const filtered = [
              ...(yield* db.workload.filterIdentifierAsc.once({
                facts: {},
                params: filterParams,
                window,
              })),
            ];
            assert.deepStrictEqual(
              filtered.map((row) => row.identifier),
              matching.filter((identifier) => identifier >= `${run}-100`).slice(0, pageSize),
              "a filter of two clauses, by identifier",
            );
            const orParams = {
              kind: "item",
              textAny: [
                { field: "type", op: "eq", value: "text-entry" },
                { field: "identifier", op: "lt", value: `${run}-010` },
              ],
            } as const;
            const ored = [
              ...(yield* db.workload.filterIdentifierAsc.once({
                facts: {},
                params: orParams,
                window,
              })),
            ];
            assert.deepStrictEqual(
              ored.map((row) => row.identifier),
              rows
                .filter((row) => row.type === "text-entry" || row.identifier < `${run}-010`)
                .map((row) => row.identifier)
                .slice(0, pageSize),
              "a filter of two alternatives, by identifier",
            );
            const [filterCount] = [
              ...(yield* db.workload.filterCountOf.once({ facts: {}, params: filterParams })),
            ];
            assert.strictEqual(
              filterCount?.found,
              BigInt(matching.filter((identifier) => identifier >= `${run}-100`).length),
              "a filter's count",
            );

            const clauses = filterParams.textAll.length;
            const bound = itemCount + pageSize + 1 + clauses * itemCount;
            const scans = {
              and: readsOf(
                yield* db.workload.filterIdentifierAsc.measure({
                  facts: {},
                  params: filterParams,
                  window,
                }),
              ),
              count: readsOf(
                yield* db.workload.filterCountOf.measure({ facts: {}, params: filterParams }),
              ),
              or: readsOf(
                yield* db.workload.filterIdentifierAsc.measure({
                  facts: {},
                  params: orParams,
                  window,
                }),
              ),
            };
            yield* Console.log(JSON.stringify(scans));
            for (const [junction, reads] of Object.entries(scans)) {
              assert.deepStrictEqual(
                reads.filter(
                  (one) => one.scans > 0 || one.descents > bound || one.rows > 2 * bound,
                ),
                [],
                `${junction}: a filter reads each live key of the kind once and probes it once a clause`,
              );
            }
          }),
          reader,
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
