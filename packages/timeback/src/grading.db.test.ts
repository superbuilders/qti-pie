/**
 * The grading reads (`gradingReadOf` and `gradingReadAt` of `#timeback/logins.ts`, QTI-service's
 * G1-G3) against the reads they replace and the old service's rule for which version a grading
 * reads (beyond-qti-2 9d08345 `src/routes/assessment-items/process-response.ts`: "With ?version=N
 * it grades against version N of the item, also one a later write replaced or of a deleted item;
 * without, against the current one"), and the renames' shape laws against the store.
 *
 * - A grading of the current version is one statement that answers the stored XML and digest
 *   `replyOf` answers, the source root identifier the load wrote (here one that differs from the
 *   key, as one of TimeBack's items does), and the renames `choiceRenamesOf` answers, each with its
 *   shape; an item of no renames answers none.
 * - A withdrawn item has no current grading, and its kept version 0 is still graded.
 * - A rename in a two-set interaction's first or second set named by a bare identifier, two renames
 *   of one response that disagree on its shape, and a response's shape no rename reads are each
 *   refused whole.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { Effect } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import writerLogin from "#migrations/qti/served/timeback_writer_app.ts";
import { packageNameOf } from "#timeback/package-name.ts";
import type { Published } from "#timeback/sla/documents.ts";
import { loadInputOf, publishedOf } from "#timeback/sla/documents.ts";

/**
 * Each item's shape: a small text of no media and no stimulus ref.
 */
const itemShape = { bytes: 1024, kind: "item", media: 0, stimulusRefs: 0 } as const;

/**
 * The root identifier the renamed item's source carried, other than its key: TimeBack's one item
 * whose root differs from its key.
 */
const sourceRoot = "dbq-apush-v1-or-b28-o2 — comment-on-what's-wrong (rubric-cited diagnosis)-01";

/**
 * The renamed item's renames: a match interaction's choice in each of its two sets, each in a
 * directed pair, and a choice interaction's bare identifier.
 *
 * @param item - The item.
 * @returns Its `ChoiceRename` and `ResponseShape` rows.
 */
const renamesOf = (item: Published) => {
  const version = { identifier: item.identifier, kind: "item", number: 0n } as const;
  const rename = (
    fresh: string,
    old: string,
    response: string,
    set: "first" | "only" | "second",
    shape: "identifier" | "pair",
  ) => ({ ...version, forward: true, fresh, old, response, set, shape });

  return {
    ChoiceRename: [
      rename("M_1", "A", "MATCH", "first", "pair"),
      rename("M_2", "A", "MATCH", "second", "pair"),
      rename("C_1", "1 a", "CHOICE", "only", "identifier"),
    ],
    ResponseShape: [
      { ...version, response: "MATCH", shape: "pair" as "identifier" | "pair" },
      { ...version, response: "CHOICE", shape: "identifier" as "identifier" | "pair" },
    ],
  };
};

/**
 * A version's renames and its responses' shapes.
 */
type Renames = ReturnType<typeof renamesOf>;

/**
 * The load of `items`, the first of them renamed and its source root `sourceRoot`, with each row of
 * the renamed item's renames and shapes replaced as `alter` says.
 *
 * @param items - The items.
 * @param alter - A change of the renamed item's renames.
 * @returns The loader's input.
 */
const loadOf = (items: readonly Published[], alter: (renames: Renames) => Renames) => {
  const input = loadInputOf(items);
  const [renamed] = items;
  const renames: Renames =
    renamed === undefined ? { ChoiceRename: [], ResponseShape: [] } : alter(renamesOf(renamed));

  return {
    ...input,
    facts: {
      insert: {
        ...input.facts.insert,
        ChoiceRename: renames.ChoiceRename,
        ResponseShape: renames.ResponseShape,
        VersionDocument: input.facts.insert.VersionDocument.map((row) =>
          row.identifier === renamed?.identifier ? { ...row, sourceIdentifier: sourceRoot } : row,
        ),
      },
    },
  };
};

describe("a grading read", () => {
  it.live(
    "answers the current version's XML, source root and renames in one statement, and any kept version's after a withdrawal",
    () =>
      Effect.gen(function* grading() {
        const { connection } = yield* fileConnections("grading");
        const run = `g${randomBytes(4).toString("hex")}`;
        const loader = gRuntime.DbLayer.make({
          ...connection,
          login: loaderLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const writer = gRuntime.DbLayer.make({
          ...connection,
          login: writerLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const reader = gRuntime.DbLayer.make({
          ...connection,
          login: readerLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const items = yield* Effect.forEach([0, 1], (k) =>
          publishedOf(`${run}-item-${String(k)}`, packageNameOf(k), itemShape),
        );
        const [renamed, plain] = items;
        if (renamed === undefined || plain === undefined) {
          return yield* Effect.die(new Error("the two items are built"));
        }

        const refusals = yield* Effect.provide(
          Effect.gen(function* load() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            yield* db.workload.floorWrite.once({ facts: {}, params: { floor: 0n } });
            const attempts: readonly ((r: Renames) => Renames)[] = [
              (r) => ({
                ChoiceRename: r.ChoiceRename.map((row) =>
                  row.response === "MATCH" ? { ...row, shape: "identifier" as const } : row,
                ),
                ResponseShape: r.ResponseShape.map((row) =>
                  row.response === "MATCH" ? { ...row, shape: "identifier" as const } : row,
                ),
              }),
              (r) => ({
                ...r,
                ChoiceRename: r.ChoiceRename.map((row) =>
                  row.set === "only" ? { ...row, response: "MATCH" } : row,
                ),
              }),
              (r) => ({
                ...r,
                ResponseShape: [
                  ...r.ResponseShape,
                  ...r.ResponseShape.slice(0, 1).map((row) => ({ ...row, response: "UNRENAMED" })),
                ],
              }),
            ];
            const refused = yield* Effect.forEach(attempts, (alter) =>
              db.workload.loadItemPublished.once(loadOf(items, alter)).pipe(
                Effect.match({
                  onFailure: (error): string => error._tag,
                  onSuccess: (outcome): string => outcome._tag,
                }),
              ),
            );
            const loaded = yield* db.workload.loadItemPublished.once(loadOf(items, (r) => r));
            assert.strictEqual(loaded._tag, "accepted", "the items are loaded");

            return refused;
          }),
          loader,
          { local: true },
        );
        assert.deepStrictEqual(
          refusals,
          ["refused", "refused", "refused"],
          "a two-set rename named bare, a response of two shapes, a shape no rename reads",
        );

        const read = yield* Effect.provide(
          Effect.gen(function* reads() {
            const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});
            const key = { identifier: renamed.identifier, kind: "item" } as const;
            const [grading] = [
              ...(yield* db.workload.gradingReadOf.once({ facts: {}, params: key })),
            ];
            const [reply] = [...(yield* db.workload.replyOf.once({ facts: {}, params: key }))];
            const renames = [
              ...(yield* db.workload.choiceRenamesOf.once({
                facts: {},
                params: { ...key, number: 0n },
              })),
            ];
            const [unrenamed] = [
              ...(yield* db.workload.gradingReadOf.once({
                facts: {},
                params: { identifier: plain.identifier, kind: "item" },
              })),
            ];
            const missing = [
              ...(yield* db.workload.gradingReadAt.once({
                facts: {},
                params: { ...key, number: 1n },
              })),
            ];

            return { grading, missing, renames, reply, unrenamed };
          }),
          reader,
          { local: true },
        );
        assert.strictEqual(read.grading?.xml, read.reply?.xml, "the stored XML replyOf answers");
        assert.deepStrictEqual(read.grading?.digest, read.reply?.digest);
        assert.strictEqual(read.grading?.number, 0n);
        assert.strictEqual(read.grading?.sourceIdentifier, sourceRoot);
        const byFresh = <R extends { readonly fresh: string }>(rows: readonly R[]) =>
          [...rows].toSorted((a, b) => (a.fresh < b.fresh ? -1 : 1));
        assert.deepStrictEqual(byFresh(read.grading?.choiceRenames ?? []), byFresh(read.renames));
        assert.strictEqual(read.renames.length, 3, "every rename, each with its shape");
        assert.deepStrictEqual(read.unrenamed?.choiceRenames, [], "no renames, none read");
        assert.strictEqual(read.unrenamed?.sourceIdentifier, plain.identifier);
        assert.deepStrictEqual(read.missing, [], "no version 1 is kept");

        yield* Effect.provide(
          Effect.gen(function* withdraw() {
            const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});
            const withdrawn = yield* db.workload.continueWrite.once({
              facts: {
                insert: {
                  BodyContent: [],
                  BodySlot: [],
                  ChoiceRename: [],
                  DocumentMetadata: [],
                  DocumentOwner: [],
                  DocumentVersion: [],
                  MetadataString: [],
                  ResponseShape: [],
                  SourceBytes: [],
                  TestTool: [],
                  TestTools: [],
                  VersionDocument: [],
                  VersionRepair: [],
                },
              },
              params: {
                hasMetadata: false,
                hasOwner: false,
                hasTools: false,
                identifier: renamed.identifier,
                kind: "item",
                read: 0n,
                seq: 1n,
                setsMetadata: false,
                setsOwner: false,
                setsTools: false,
                standing: "withdrawn",
                version: 0n,
              },
            });
            assert.strictEqual(withdrawn._tag, "accepted", "the renamed item is withdrawn");
          }),
          writer,
          { local: true },
        );

        const after = yield* Effect.provide(
          Effect.gen(function* afterWithdrawal() {
            const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});
            const key = { identifier: renamed.identifier, kind: "item" } as const;

            return {
              at: [
                ...(yield* db.workload.gradingReadAt.once({
                  facts: {},
                  params: { ...key, number: 0n },
                })),
              ],
              current: [...(yield* db.workload.gradingReadOf.once({ facts: {}, params: key }))],
            };
          }),
          reader,
          { local: true },
        );
        assert.deepStrictEqual(after.current, [], "a withdrawn item has no current grading");
        assert.strictEqual(after.at[0]?.xml, read.grading?.xml, "its kept version is graded");
        assert.strictEqual(after.at[0]?.sourceIdentifier, sourceRoot);
        assert.strictEqual(after.at[0]?.choiceRenames.length, 3);
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
