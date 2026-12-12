/**
 * TimeBack's `PUT` of an item over the store (D1, lane TIMEBACK-PERF): `putItemPublished` and
 * `putIfMatchItemPublished` of `#timeback/logins.ts`, each one statement under its key's unit lock
 * that decides and writes, against TimeBack's own answers (beyond-qti-2 9d08345,
 * `routes/assessment-items/write.ts`, `http/auth.ts`, `http/revision.ts`): a missing or withdrawn
 * key is 404, a caller restricted to its own documents writing another's (or any, with no subject)
 * is 403, a document at no revision If-Match names is 412, each refused whole under its own law,
 * and otherwise the write answers the key's reply, a new version where its source is new, nothing
 * at all where it stores nothing new, and the caller's claim of a document no one owns. Two PUTs of
 * one key at once both commit, one after the other; two of the same new content share one bundle.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { assert, describe, it } from "@effect/vitest";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { fileConnections, migrationClientOf } from "@qti-pie/pantry/test/file-database.ts";
import { Effect } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import writerLogin from "#migrations/qti/served/timeback_writer_app.ts";
import type { PutCaller } from "#timeback/put-input.ts";
import { keepsStored, putIfMatchInputOf, putInputOf } from "#timeback/put-input.ts";
import type { Published } from "#timeback/sla/documents.ts";
import { loadInputOf, publishedFactsOf, publishedOf } from "#timeback/sla/documents.ts";
import { documentTimeKey } from "#timeback/schema.ts";
import * as g from "@bjornpagen/grizzle";

/**
 * An item of `bytes` canonical bytes, no media and no stimulus ref: two sizes are two contents.
 *
 * @param bytes - Its size.
 * @returns Its shape.
 */
const itemOf = (bytes: number) => ({ bytes, kind: "item", media: 0, stimulusRefs: 0 }) as const;

/**
 * The caller of every PUT but the ownership cases: QTI's admin, which claims nothing.
 */
const admin = { admin: true, ownOnly: false } as const;

/**
 * An unconditional PUT of an item, through the one mapping.
 *
 * @param document - The item's version.
 * @param caller - Its caller.
 * @returns The PUT's input.
 */
const itemPut = (document: Published, caller: PutCaller) => {
  const put = putInputOf(publishedFactsOf(document), caller, keepsStored);

  return put.kind === "item" ? put.input : assert.fail("an item's PUT");
};

/**
 * A PUT of an item conditional on its key's revision, through the one mapping.
 *
 * @param document - The item's version.
 * @param caller - Its caller.
 * @param revision - The revision it is conditional on.
 * @returns The PUT's input.
 */
const itemPutIfMatch = (document: Published, caller: PutCaller, revision: bigint) => {
  const put = putIfMatchInputOf(publishedFactsOf(document), caller, [revision], keepsStored);

  return put.kind === "item" ? put.input : assert.fail("an item's PUT");
};

/**
 * A loaded change's time, as the store's domain holds it.
 */
const documentTime = g.mintOf(documentTimeKey);

/**
 * TimeBack's greatest revision at the clone (dump-1211/REVISION.md, 2026-12-11), the floor the
 * load's driver passes at the freeze: this store's first revision is the one after it.
 */
const floorAtFreeze = 3_868_212n;

/**
 * PostgreSQL's own rounding of each instant, given in microseconds since the epoch, into
 * `timestamptz(3)`, TimeBack's column type, read back in microseconds: the oracle of a write's
 * stamp. The instant is written as an interval's text, so nothing rounds it on the way in.
 */
const castToMillisSql = `SELECT (EXTRACT(EPOCH FROM ((timestamptz 'epoch' + (x::text || ' microseconds')::interval)::timestamptz(3))) * 1000000)::int8::text AS micros FROM unnest($1::int8[]) WITH ORDINALITY AS t(x, k) ORDER BY k`;

/**
 * A load call's facts of no relation but its changes and their revisions: every other relation the
 * loader states, empty.
 */
const noLoadedFacts = {
  BodyContent: [],
  BodySlot: [],
  ChoiceRename: [],
  ContentJson: [],
  ContentRawXml: [],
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
} as const;

describe("a TimeBack PUT", () => {
  it.live(
    "answers 404, 403 and 412 as TimeBack does, each refused whole, and otherwise writes its key's next change or nothing",
    () =>
      Effect.gen(function* put() {
        const { connection } = yield* fileConnections("put");
        const run = `p${randomBytes(4).toString("hex")}`;
        const loader = gRuntime.DbLayer.make({
          ...connection,
          login: loaderLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const writer = gRuntime.DbLayer.make({
          ...connection,
          login: writerLogin,
          pool: { instances: 2, kind: "kept" },
        });
        const key = `${run}-a`;
        const withdrawn = `${run}-w`;
        const loaded = yield* publishedOf(key, itemOf(0));
        const gone = yield* publishedOf(withdrawn, itemOf(0));

        yield* Effect.provide(
          Effect.gen(function* fill() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            yield* db.workload.floorWrite.once({
              facts: {},
              params: { feedbackOrdinal: 0n, floor: floorAtFreeze, ordinal: 0n },
            });
            const loadedInput = loadInputOf([loaded, gone]);
            const input = {
              ...loadedInput,
              facts: {
                insert: {
                  ...loadedInput.facts.insert,
                  ChangeRevision: loadedInput.facts.insert.ChangeRevision.filter(
                    (row) => row.identifier !== key,
                  ),
                },
              },
            };
            assert.strictEqual(
              (yield* db.workload.loadItemPublished.once(input))._tag,
              "accepted",
              "the keys are loaded, the first one's change a history row of no revision",
            );
            const [keyChange, goneChange] = input.facts.insert.DocumentChange;
            if (keyChange === undefined || goneChange === undefined) {
              return yield* Effect.die(new Error("two loaded changes"));
            }
            const current = yield* db.workload.loadWrite.once({
              facts: {
                insert: {
                  ...noLoadedFacts,
                  ChangeRevision: [
                    {
                      floor: 0n,
                      identifier: key,
                      kind: "item",
                      revision: 0n,
                      seq: 1n,
                      source: "timeback",
                    },
                  ],
                  DocumentChange: [
                    {
                      ...keyChange,
                      seq: 1n,
                      updatedAt: documentTime(keyChange.updatedAt + 1000n),
                    },
                  ],
                  RepairedRevision: [],
                },
              },
              params: {},
            });
            assert.strictEqual(current._tag, "accepted", "its current row is at revision 0");
            const offMillisecond = yield* Effect.flip(
              db.workload.loadWrite.once({
                facts: {
                  insert: {
                    ...noLoadedFacts,
                    ChangeRevision: [],
                    DocumentChange: [
                      {
                        ...keyChange,
                        seq: 2n,
                        updatedAt: documentTime(keyChange.updatedAt + 2001n),
                      },
                    ],
                    RepairedRevision: [],
                  },
                },
                params: {},
              }),
            );
            assert.include(
              JSON.stringify(offMillisecond, (_, value: unknown) =>
                typeof value === "bigint" ? String(value) : value,
              ),
              "Change_times_in_milliseconds",
              "a time off the millisecond is none TimeBack's timestamptz(3) holds: refused",
            );
            const withdrawal = yield* db.workload.loadWrite.once({
              facts: {
                insert: {
                  BodyContent: [],
                  BodySlot: [],
                  ChangeRevision: [
                    {
                      floor: 0n,
                      identifier: goneChange.identifier,
                      kind: goneChange.kind,
                      revision: 2n,
                      seq: 1n,
                      source: "timeback" as const,
                    },
                  ],
                  ChoiceRename: [],
                  ContentJson: [],
                  ContentRawXml: [],
                  DocumentChange: [
                    {
                      ...goneChange,
                      seq: 1n,
                      standing: "withdrawn" as const,
                      updatedAt: documentTime(goneChange.updatedAt + 1000n),
                    },
                  ],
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
            });
            assert.strictEqual(withdrawal._tag, "accepted", "one key is withdrawn");
          }),
          loader,
          { local: true },
        );

        yield* Effect.provide(
          Effect.gen(function* puts() {
            const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});
            const replyOf = (
              outcome: Effect.Success<ReturnType<typeof db.workload.putItemPublished.once>>,
            ) => outcome.reads.reply;

            const [atZero] = [
              ...(yield* db.workload.itemReplyOf.once({
                facts: {},
                params: { identifier: key },
              })),
            ];
            assert.strictEqual(
              atZero?.revision,
              0n,
              'a GET serves TimeBack\'s revision 0 (ETag "0")',
            );
            const second = yield* publishedOf(key, itemOf(2048));
            const notAtOne = yield* Effect.flip(
              db.workload.putIfMatchItemPublished.once(itemPutIfMatch(second, admin, 1n)),
            );
            assert.include(
              JSON.stringify(notAtOne),
              "No_put_at_another_revision",
              'If-Match "1" on a document at revision 0 is 412',
            );
            const [changed] = replyOf(
              yield* db.workload.putIfMatchItemPublished.once(itemPutIfMatch(second, admin, 0n)),
            );
            assert.strictEqual(changed?.number, 1n, 'If-Match "0" writes the key\'s next version');
            assert.strictEqual(
              changed?.revision,
              floorAtFreeze + 1n,
              "this store's revision is the one after the floor",
            );
            assert.strictEqual(
              (changed?.updatedAt ?? 1n) % 1000n,
              0n,
              "a write's time is the clock in whole milliseconds",
            );

            const [same] = replyOf(
              yield* db.workload.putItemPublished.once(itemPut(second, admin)),
            );
            assert.deepStrictEqual(
              [same?.number, same?.revision],
              [changed?.number, changed?.revision],
              "a PUT that stores nothing new leaves the version and the revision as they were",
            );

            const missing = yield* Effect.flip(
              db.workload.putItemPublished.once(
                itemPut(yield* publishedOf(`${run}-none`, itemOf(16)), admin),
              ),
            );
            assert.include(
              JSON.stringify(missing),
              "No_put_of_a_missing_key",
              "a missing key is 404",
            );
            const absent = yield* Effect.flip(
              db.workload.putItemPublished.once(
                itemPut(yield* publishedOf(withdrawn, itemOf(16)), admin),
              ),
            );
            assert.include(
              JSON.stringify(absent),
              "No_put_of_a_missing_key",
              "a withdrawn key is 404",
            );

            const claimed = yield* publishedOf(key, itemOf(4096));
            const [byAlice] = replyOf(
              yield* db.workload.putItemPublished.once(
                itemPut(claimed, { admin: false, ownOnly: false, subject: "alice" }),
              ),
            );
            assert.strictEqual(byAlice?.number, 2n, "the claiming PUT writes its version");
            const third = yield* publishedOf(key, itemOf(8192));
            const byBob = yield* Effect.flip(
              db.workload.putItemPublished.once(
                itemPut(third, { admin: false, ownOnly: true, subject: "bob" }),
              ),
            );
            assert.include(
              JSON.stringify(byBob),
              "No_put_the_caller_may_not_make",
              "a caller restricted to its own may not write another's: 403",
            );
            const bySubjectless = yield* Effect.flip(
              db.workload.putItemPublished.once(itemPut(third, { admin: false, ownOnly: true })),
            );
            assert.include(
              JSON.stringify(bySubjectless),
              "No_put_the_caller_may_not_make",
              "a restricted caller with no subject: 403",
            );

            const stale = yield* Effect.flip(
              db.workload.putIfMatchItemPublished.once(itemPutIfMatch(third, admin, 1n)),
            );
            assert.include(
              JSON.stringify(stale),
              "No_put_at_another_revision",
              "a stale If-Match is 412",
            );
            const [matched] = replyOf(
              yield* db.workload.putIfMatchItemPublished.once(
                itemPutIfMatch(third, admin, byAlice?.revision ?? 0n),
              ),
            );
            assert.strictEqual(matched?.number, 3n, "an If-Match at the current revision writes");

            const [left, right] = yield* Effect.all(
              [
                db.workload.putItemPublished.once(
                  itemPut(yield* publishedOf(key, itemOf(16384)), admin),
                ),
                db.workload.putItemPublished.once(
                  itemPut(yield* publishedOf(key, itemOf(24576)), admin),
                ),
              ],
              { concurrency: 2 },
            );
            assertThat(
              [...replyOf(left), ...replyOf(right)].map((reply) => reply.number),
              multisetOf([4n, 5n]),
              "two PUTs at once both commit, one after the other",
            );

            const [twinA, twinB] = yield* Effect.all(
              [
                db.workload.putItemPublished.once(
                  itemPut(yield* publishedOf(key, itemOf(49152)), admin),
                ),
                db.workload.putItemPublished.once(
                  itemPut(yield* publishedOf(key, itemOf(49152)), admin),
                ),
              ],
              { concurrency: 2 },
            );
            assert.deepStrictEqual(
              [replyOf(twinA)[0]?.number, replyOf(twinB)[0]?.number],
              [6n, 6n],
              "two PUTs of one new content at once both answer the one version they share",
            );
          }),
          writer,
          { local: true },
        );

        const postgresEpoch = 946_684_800_000_000n;
        const instants = [
          postgresEpoch,
          postgresEpoch + 499n,
          postgresEpoch + 500n,
          postgresEpoch + 999n,
          ...Array.from({ length: 1000 }, (_, k) => 1_765_000_000_000_000n + BigInt(k)),
        ];
        const cast = yield* Effect.acquireUseRelease(
          Effect.flatMap(migrationClientOf(connection.database), (client) =>
            Effect.as(
              Effect.tryPromise(() => client.connect()),
              client,
            ),
          ),
          (client) =>
            Effect.map(
              Effect.tryPromise(() =>
                client.query<{ micros: string }>(castToMillisSql, [instants.map(String)]),
              ),
              (result) => result.rows.map((row) => BigInt(row.micros)),
            ),
          (client) => Effect.promise(() => client.end()),
        );
        assert.deepStrictEqual(
          instants.map((micros) => ((micros + 500n) / 1000n) * 1000n),
          cast,
          "the stamp's rounding (#timeback/stamp.ts: half up to the millisecond) is PostgreSQL's cast into timestamptz(3) for every clock reading, after 2000: every residue of a millisecond",
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
