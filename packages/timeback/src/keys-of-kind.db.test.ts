/**
 * The pairing read of every stored key of a kind (`keysOfKind` of `#timeback/logins.ts`,
 * QTI-service's production gate, 2026-12-11): paged by key, it lists each key of the kind once, in
 * identifier order, live, withdrawn and held only in history alike (a key whose current row
 * TimeBack held no revision for, so no `ChangeRevision` row), each with its latest change's seq and
 * version, as the test loads them. Its cost is held to its page: one descent of `DocumentKey`'s
 * `(kind, identifier)` index a page and its page's entries there, and a key's own probes of its
 * changes, no scan.
 *
 * @module
 */
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { Array as Arr, Effect } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import { loadInputOf, publishedOf, rekeyed } from "#timeback/sla/documents.ts";

/**
 * How many live keys the store holds, and a page's size.
 */
const liveKeys = 40;
const pageSize = 7;

describe("keysOfKind", () => {
  it.live(
    "lists every key of a kind once in key order, withdrawn and history-only included, a page one descent",
    () =>
      Effect.gen(function* keys() {
        const { connection } = yield* fileConnections("keys_of_kind");
        const loader = gRuntime.DbLayer.make({
          ...connection,
          login: loaderLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const template = yield* publishedOf("template", {
          bytes: 0,
          kind: "item",
          media: 0,
          stimulusRefs: 0,
        });
        const live = Array.from({ length: liveKeys }, (_, k) =>
          rekeyed(template, `k${String(k).padStart(3, "0")}`),
        );
        const withdrawn = rekeyed(template, "k-withdrawn");
        const historyOnly = rekeyed(template, "k-history");

        yield* Effect.provide(
          Effect.gen(function* walk() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            const loaded = loadInputOf([...live, withdrawn]);
            assert.strictEqual(
              (yield* db.workload.loadItemPublished.once(loaded))._tag,
              "accepted",
              "the live and soon withdrawn keys are loaded",
            );
            const history = loadInputOf([historyOnly]);
            assert.strictEqual(
              (yield* db.workload.loadItemPublished.once({
                ...history,
                facts: { insert: { ...history.facts.insert, ChangeRevision: [] } },
              }))._tag,
              "accepted",
              "a key whose current row holds no revision is loaded",
            );
            const [change] = loaded.facts.insert.DocumentChange.filter(
              (row) => row.identifier === withdrawn.identifier,
            );
            if (change === undefined) {
              return yield* Effect.die(new Error("the withdrawn key's change is loaded"));
            }
            const withdrawal = { ...change, seq: 1n, standing: "withdrawn" as const };
            assert.strictEqual(
              (yield* db.workload.loadWrite.once({
                facts: {
                  insert: {
                    BodyContent: [],
                    BodySlot: [],
                    ChangeRevision: [
                      {
                        floor: 0n,
                        identifier: withdrawn.identifier,
                        kind: "item",
                        revision: 2n,
                        seq: 1n,
                        source: "timeback",
                      },
                    ],
                    ChoiceRename: [],
                    ContentJson: [],
                    ContentRawXml: [],
                    DocumentChange: [withdrawal],
                    DocumentKey: [],
                    DocumentMetadata: [],
                    DocumentOwner: [],
                    DocumentVersion: [],
                    GapRename: [],
                    JsonSlot: [],
                    JsonSlotMedia: [],
                    MediaFile: [],
                    MetadataFacet: [],
                    MetadataString: [],
                    RawXmlBytes: [],
                    RepairedRevision: [],
                    ResponseRename: [],
                    ResponseShape: [],
                    ResponseValueShift: [],
                    SourceBytes: [],
                    SourceSlot: [],
                    TestTool: [],
                    TestTools: [],
                    TitleBytes: [],
                    VersionDocument: [],
                    VersionInteraction: [],
                    VersionItemCount: [],
                    VersionItemType: [],
                    VersionJson: [],
                    VersionListing: [],
                    VersionPrompt: [],
                    VersionRawXml: [],
                    VersionRepair: [],
                    VersionTestMode: [],
                  },
                },
                params: {},
              }))._tag,
              "accepted",
              "one key is withdrawn",
            );

            const params = { kind: "item" } as const;
            const expected = [...live, withdrawn, historyOnly]
              .map((document) => document.identifier)
              .toSorted((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)))
              .map(
                (identifier) =>
                  [identifier, identifier === withdrawn.identifier ? 1n : 0n, 0n] as const,
              );
            let walked: readonly (readonly [string, bigint, bigint])[] = [];
            let window = yield* db.workload.keysOfKind.once({
              facts: {},
              params,
              window: { anchor: { kind: "start" }, size: pageSize },
            });
            for (;;) {
              const rows = [...window];
              walked = Arr.appendAll(
                walked,
                rows.flatMap((row) =>
                  row.latest.map((latest) => [row.identifier, latest.seq, latest.version] as const),
                ),
              );
              const ends = window.ends;
              if (ends.kind === "empty" || rows.length < pageSize) {
                break;
              }
              window = yield* db.workload.keysOfKind.once({
                facts: {},
                params,
                window: { anchor: { key: ends.last.key, kind: "after" }, size: pageSize },
              });
            }
            assert.deepStrictEqual(
              walked,
              expected,
              "every key of the kind once, in key order, with its latest seq and version",
            );
            assert.deepStrictEqual(
              [
                ...(yield* db.workload.keysOfKind.once({
                  facts: {},
                  params: { kind: "test" },
                  window: { anchor: { kind: "start" }, size: pageSize },
                })),
              ],
              [],
              "no key of another kind",
            );

            const near = yield* db.workload.keysOfKind.once({
              facts: {},
              params,
              window: { anchor: { kind: "at", position: liveKeys - pageSize }, size: 1 },
            });
            const nearEnds = near.ends;
            assert.strictEqual(nearEnds.kind, "rows", "a key deep in the walk");
            const anchors = [
              { kind: "start" } as const,
              ...(nearEnds.kind === "rows"
                ? [{ key: nearEnds.last.key, kind: "after" } as const]
                : []),
            ];
            const measured = yield* Effect.forEach(anchors, (anchor) =>
              db.workload.keysOfKind.measure({
                facts: {},
                params,
                window: { anchor, size: pageSize },
              }),
            );
            for (const measure of measured) {
              assert.deepStrictEqual(
                measure.tables.filter((table) => table.scans > 0).map((table) => table.table),
                [],
                "no sequential scan",
              );
              const searchesOf = (table: string) =>
                measure.tables
                  .filter((each) => each.table === table)
                  .flatMap((each) => each.indexes)
                  .reduce(
                    (sum, index) => ({
                      entries: sum.entries + index.entries,
                      searches: sum.searches + index.searches,
                    }),
                    { entries: 0, searches: 0 },
                  );
              const keyIndex = searchesOf("document_key");
              assert.isAtMost(
                keyIndex.searches,
                pageSize + 1,
                "the key index: one descent for the page's walk, one probe a listed key",
              );
              assert.isAtMost(
                keyIndex.entries,
                2 * pageSize,
                "the key index: the page's entries, twice",
              );
              assert.isAtMost(
                searchesOf("document_change").searches,
                2 * pageSize + 1,
                "a listed key's changes: its latest change and the probe that none follows",
              );
            }
          }),
          loader,
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
