/**
 * A test's `toolsEnabled` across an edit that sends none (QTI-service's ask, 2026-12-11, from
 * upstream beyond-qti-2 9d08345): upstream merges a test's body (`body = (body - unset) || new`,
 * document-store.ts:692), and its item-ref and section edits write only the test's `rawXml`,
 * `content` and `qti-test-part`, so the tools a test was stored with survive every such edit. A
 * test loaded with tools, then given a new version through `putTestPublished` that sets no tools
 * (its item refs changed), through the one PUT mapping (`putInputOf`), serves through `replyOf` the
 * very tools it was loaded with, each name and flag, at the edit's change.
 *
 * @module
 */
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { Effect } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import writerLogin from "#migrations/qti/served/timeback_writer_app.ts";
import { keepsStored, putInputOf } from "#timeback/put-input.ts";
import {
  loadedChangeOf,
  loadInputOf,
  publishedFactsOf,
  publishedOf,
  sentKeysOf,
  structureFactsOf,
  testQtiOf,
  timebackFactsOf,
} from "#timeback/sla/documents.ts";

/**
 * The tools the test is loaded with: two on, one off.
 */
const tools = [
  { enabled: true, tool: "calculator" },
  { enabled: false, tool: "highlighter" },
  { enabled: true, tool: "line reader" },
] as const;

/**
 * An admin, which a PUT of any document admits.
 */
const admin = { admin: true, ownOnly: false } as const;

describe("a test's tools", () => {
  it.live("survive an edit that sends none, served as they were loaded", () =>
    Effect.gen(function* toolsKept() {
      const { connection } = yield* fileConnections("tools_edit");
      const pool = { instances: 1, kind: "kept" } as const;
      const loader = gRuntime.DbLayer.make({ ...connection, login: loaderLogin, pool });
      const writer = gRuntime.DbLayer.make({ ...connection, login: writerLogin, pool });
      const reader = gRuntime.DbLayer.make({ ...connection, login: readerLogin, pool });
      const items = yield* Effect.forEach(["a", "b"], (item) =>
        publishedOf(item, { bytes: 1024, kind: "item", media: 0, stimulusRefs: 0 }),
      );
      const loadedTest = yield* publishedOf("T", {
        itemRefs: ["a", "b"],
        kind: "test",
        refNames: ["r0", "r1"],
      });
      const edited = yield* publishedOf("T", { itemRefs: ["b"], kind: "test", refNames: ["r0"] });
      const micros = 1_796_947_200_000_000n;
      const { change, key, revision } = loadedChangeOf(loadedTest, micros, 1n);
      const toolsAt = { identifier: "T", kind: "test" as const, seq: 0n };

      yield* Effect.provide(
        Effect.gen(function* load() {
          const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
          yield* db.workload.floorWrite.once({
            facts: {},
            params: { feedbackOrdinal: 0n, floor: 0n, ordinal: 0n },
          });
          const loadedItems = yield* db.workload.loadItemPublished.once(loadInputOf(items));
          assert.strictEqual(loadedItems._tag, "accepted", "the items are loaded");
          const loaded = yield* db.workload.loadTestPublished.once({
            facts: {
              insert: {
                ...testQtiOf(loadedTest),
                ...timebackFactsOf([loadedTest]),
                ...structureFactsOf(loadedTest),
                ChangeRevision: [revision],
                DocumentChange: [{ ...change, hasTools: true }],
                DocumentKey: [key],
                RepairedRevision: [],
                TestTool: tools.map((tool, place) => ({
                  ...toolsAt,
                  ...tool,
                  place: BigInt(place),
                  tools: BigInt(tools.length),
                })),
                TestTools: [{ ...toolsAt, tools: BigInt(tools.length) }],
              },
            },
            params: { sentKeys: sentKeysOf([loadedTest]) },
          });
          assert.strictEqual(loaded._tag, "accepted", "the test is loaded with its tools");
        }),
        loader,
        { local: true },
      );

      const put = putInputOf(publishedFactsOf(edited), admin, keepsStored);
      yield* Effect.provide(
        Effect.gen(function* edit() {
          const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});
          const outcome = yield* db.workload.putTestPublished.once(
            put.kind === "test" ? put.input : assert.fail("a test's PUT"),
          );
          assert.strictEqual(outcome._tag, "accepted", "the edit is written");
        }),
        writer,
        { local: true },
      );

      const [[reply], [edit]] = yield* Effect.provide(
        Effect.gen(function* read() {
          const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});
          const input = { facts: {}, params: { identifier: "T" } } as const;

          return [
            [...(yield* db.workload.testReplyOf.once(input))],
            [...(yield* db.workload.testEditOf.once(input))],
          ] as const;
        }),
        reader,
        { local: true },
      );
      const { owner: editOwner, ...editReply } = edit ?? { owner: [] };
      assert.deepStrictEqual(
        editReply,
        reply ?? {},
        "a section edit's read is the test's GET row, the key row's columns among it",
      );
      assert.deepStrictEqual(
        [edit?.seq, editOwner.length],
        [1n, reply?.hasOwner === true ? 1 : 0],
        "the edit's change, and its owner where the change names one (a row only for a live test)",
      );
      assert.deepStrictEqual(
        [reply?.number, reply?.toolsSeq],
        [1n, 0n],
        "the edit's new version, its tools the loaded change's",
      );
      assert.sameDeepMembers(
        (reply?.tools ?? []).map(({ enabled, tool }) => ({ enabled, tool })),
        tools.map(({ enabled, tool }) => ({ enabled, tool })),
        "every tool and its flag, as loaded",
      );
    }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
