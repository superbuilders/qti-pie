/**
 * The feedback store against TimeBack's own routes, on a real cluster.
 *
 * The oracle is TimeBack's route logic (beyond-qti-2 9d08345, `src/routes/feedback.ts`,
 * `src/db/feedback.ts` and `patchMetadata`), restated as {@link Upstream}: rows with a `deleted`
 * mark, `findLive`, the soft delete, `countLiveForQuestion` and `markHumanApproved` over items
 * whose metadata it patches, writing only a live item whose metadata changes. Every case runs one
 * sequence of route calls against both: the store through the writer's programs, as the QTI service
 * calls them ({@link Caller}), and the oracle; after each call they must answer alike (a DELETE's
 * 404 or 200, a create's `__v` 0 and equal times) and stand alike (each feedback's liveness and
 * question, each question's live QUESTION count, each item's `humanApproved`, and whether the call
 * wrote the item: its seq moves exactly where TimeBack's `updated_at` would, and its `version`,
 * TimeBack's `__v`, never does).
 *
 * Beside it, the stated laws, each by a case built to break it: two DELETEs that each read the
 * other live, a DELETE racing a create and racing the item's own write, each forced by reading
 * before the other commits, end with the item's approval cleared exactly where no live QUESTION
 * feedback names it (QTI-service's ruling: one transaction, where TimeBack wrote two); a
 * withdrawal that skips its question's record, a second withdrawal, and a load that breaks a
 * law are refused; and the load holds generated rows of TimeBack's table exactly, text bytes,
 * times, `__v` and soft deletes. No row is real: TimeBack's rows are PII.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { Effect, Exit, Result, Schema } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import writerLogin from "#migrations/qti/served/timeback_writer_app.ts";
import type { TimebackFeedbackRow, WithdrawalRead } from "#timeback/feedback.ts";
import { feedbackFactsOf, withdrawalOf } from "#timeback/feedback.ts";
import { metadataFactsOf, metadataTextOf } from "#timeback/metadata.ts";
import { itemCreateOf, publishedOf } from "#timeback/sla/documents.ts";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";

/**
 * A flat metadata value, as the generated items hold one: string and boolean members.
 */
type Metadata = Readonly<Record<string, string | boolean>>;

/**
 * A stored flat metadata value, read.
 */
const metadataOf = Schema.decodeUnknownSync(
  Schema.Record(Schema.String, Schema.Union([Schema.String, Schema.Boolean])),
);

/**
 * A metadata value's RFC 8785 text, as the store holds it (`#timeback/metadata.ts`).
 */
const canonical = (value: Metadata) => metadataTextOf(value);

/**
 * A metadata value's `MetadataString` rows at an item's change, as every writer builds them
 * (`metadataFactsOf` of `#timeback/metadata.ts`).
 *
 * @param identifier - The item.
 * @param seq - The change.
 * @param value - The value.
 * @returns The rows.
 */
const stringsOf = (identifier: string, seq: bigint, value: Metadata) =>
  Result.getOrThrow(metadataFactsOf({ identifier, kind: "item", seq }, value)).MetadataString;

/**
 * TimeBack's feedback routes over its table and items, as its code reads: the oracle.
 */
class Upstream {
  readonly rows: Array<{
    identifier: string;
    questionId: string | undefined;
    type: "LESSON" | "QUESTION";
    deleted: boolean;
  }> = [];

  /**
   * Each item's metadata (`undefined`: no metadata) where it is live, and how many times a patch
   * wrote it.
   */
  readonly items = new Map<string, { metadata: Metadata | undefined; writes: number }>();

  /**
   * `markHumanApproved`: `patchMetadata` of the live item, writing it where the patch changes it.
   *
   * @param questionId - The item.
   * @param value - `humanApproved`'s value.
   * @returns The matched count.
   */
  markHumanApproved(questionId: string, value: boolean): number {
    const item = this.items.get(questionId);
    if (item === undefined) {
      return 0;
    }
    const patched = { ...item.metadata, humanApproved: value };
    if (item.metadata === undefined || canonical(item.metadata) !== canonical(patched)) {
      item.metadata = patched;
      item.writes += 1;
    }

    return 1;
  }

  create(
    route: "LESSON" | "QUESTION",
    body: { identifier: string; questionId?: string; humanApproved?: boolean },
  ) {
    if (route === "QUESTION" && body.humanApproved === true && body.questionId !== undefined) {
      this.markHumanApproved(body.questionId, true);
    }
    this.rows.push({
      deleted: false,
      identifier: body.identifier,
      questionId: body.questionId,
      type: route,
    });
  }

  live(questionId: string) {
    return this.rows.filter(
      (row) => row.questionId === questionId && row.type === "QUESTION" && !row.deleted,
    ).length;
  }

  delete(identifier: string): 200 | 404 {
    const found = this.rows.find((row) => row.identifier === identifier && !row.deleted);
    if (found === undefined) {
      return 404;
    }
    found.deleted = true;
    if (found.questionId !== undefined && this.live(found.questionId) === 0) {
      this.markHumanApproved(found.questionId, false);
    }

    return 200;
  }
}

/**
 * An item the generated cases name: its key, and its metadata at its first change (none for
 * `undefined`), or a question no item is keyed by, or an item withdrawn.
 */
const itemsOf = (run: string) =>
  [
    {
      metadata: { humanApproved: true, subject: "math" },
      questionId: `${run}-approved`,
      standing: "live",
    },
    { metadata: { humanApproved: false }, questionId: `${run}-unapproved`, standing: "live" },
    { metadata: undefined, questionId: `${run}-bare`, standing: "live" },
    { metadata: { humanApproved: true }, questionId: `${run}-withdrawn`, standing: "withdrawn" },
    { metadata: undefined, questionId: `${run}-missing`, standing: "missing" },
  ] as const;

/**
 * A step of a generated case: a create on either route, a DELETE, or a mark.
 */
type Step =
  | {
      kind: "create";
      route: "LESSON" | "QUESTION";
      question: number | undefined;
      approved: boolean;
    }
  | { kind: "delete"; target: number }
  | { kind: "mark"; question: number; value: boolean };

/**
 * A small generator of one stream, so every run draws the same steps (the suite's own stream).
 *
 * @param seed - The stream's seed.
 * @returns A function drawing an integer below its bound.
 */
const streamOf = (seed: number) => {
  let state = seed >>> 0;

  return (bound: number) => {
    state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;

    return state % bound;
  };
};

/**
 * The steps of one generated case.
 *
 * @param seed - Its seed.
 * @param length - How many steps.
 * @returns The steps.
 */
const stepsOf = (seed: number, length: number): readonly Step[] => {
  const draw = streamOf(seed);

  return Array.from({ length }, (): Step => {
    const pick = draw(10);
    if (pick < 5) {
      return {
        approved: draw(3) === 0,
        kind: "create",
        question: draw(6) === 0 ? undefined : draw(5),
        route: draw(4) === 0 ? "LESSON" : "QUESTION",
      };
    }
    if (pick < 9) {
      return { kind: "delete", target: draw(12) };
    }

    return { kind: "mark", question: draw(5), value: draw(2) === 0 };
  });
};

describe("the feedback store", () => {
  it.live(
    "answers and stands as TimeBack's routes do, clears approval in the DELETE's own transaction, and holds its laws and its load",
    () =>
      Effect.gen(function* feedbackStore() {
        const { connection } = yield* fileConnections("feedback");
        const writer = gRuntime.DbLayer.make({
          ...connection,
          login: writerLogin,
          pool: { instances: 1, kind: "kept" },
        });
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
        /**
         * An identifier's live feedback as the reader answers it: a create's read-back.
         */
        const liveRowsOf = (identifier: string) =>
          Effect.provide(
            Effect.flatMap(gRuntime.Db.open(readerLogin.roles.reader, {}), (read) =>
              Effect.map(
                read.workload.feedbackOf.once({ facts: {}, params: { identifier } }),
                (rows) => [...rows],
              ),
            ),
            reader,
            { local: true },
          );

        yield* Effect.provide(
          Effect.gen(function* freeze() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            const outcome = yield* db.workload.floorWrite.once({
              facts: {},
              params: { feedbackOrdinal: 10_000n, floor: 0n, ordinal: 0n },
            });
            assert.strictEqual(outcome._tag, "accepted", "the floor is written");
          }).pipe(bounded),
          loader,
          { local: true },
        );

        yield* Effect.provide(
          Effect.gen(function* routes() {
            const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});

            /**
             * Publish an item whose first change holds `metadata`, then withdraw it where asked.
             */
            const itemWith = (
              identifier: string,
              metadata: Metadata | undefined,
              standing: "live" | "withdrawn",
            ) =>
              Effect.gen(function* item() {
                const published = yield* publishedOf(identifier, {
                  bytes: 0,
                  kind: "item",
                  media: 0,
                  stimulusRefs: 0,
                });
                const create = itemCreateOf(published);
                const created = yield* db.workload.createItemPublished.once({
                  facts: {
                    insert: {
                      ...create.facts.insert,
                      DocumentMetadata:
                        metadata === undefined
                          ? []
                          : [
                              {
                                identifier,
                                kind: "item" as const,
                                seq: 0n,
                                strings: BigInt(stringsOf(identifier, 0n, metadata).length),
                                value: canonical(metadata),
                              },
                            ],
                      MetadataString:
                        metadata === undefined ? [] : stringsOf(identifier, 0n, metadata),
                    },
                  },
                  params: { ...create.params, hasMetadata: metadata !== undefined },
                });
                assert.strictEqual(created._tag, "accepted", `${identifier}: published`);
                if (standing === "withdrawn") {
                  const withdrawn = yield* db.workload.continueWrite.once({
                    facts: {
                      insert: {
                        BodyContent: [],
                        BodySlot: [],
                        ChoiceRename: [],
                        ContentJson: [],
                        ContentRawXml: [],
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
                      },
                    },
                    params: {
                      hasMetadata: false,
                      hasOwner: false,
                      hasTools: false,
                      identifier,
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
                  assert.strictEqual(withdrawn._tag, "accepted", `${identifier}: withdrawn`);
                }
              });

            /**
             * The item as the store holds it: its latest change's seq, standing, version and
             * metadata, or none.
             */
            const itemOf = (identifier: string) =>
              Effect.map(
                db.workload.documentOf.once({ facts: {}, params: { identifier, kind: "item" } }),
                (rows) => {
                  const row = [...rows][0];
                  if (row === undefined) {
                    return;
                  }
                  const value = row.metadata[0]?.value;

                  return {
                    metadata: value === undefined ? undefined : metadataOf(JSON.parse(value)),
                    seq: row.seq,
                    standing: row.standing,
                    updatedAt: row.updatedAt,
                    version: row.version,
                  };
                },
              );

            /**
             * MarkHumanApproved as the QTI service makes it: read the item, patch, write one
             * change where the patch changes the metadata (`itemsMetadataWrite` of one edit),
             * reading again where another write took the change it read.
             */
            const markHumanApproved = (questionId: string, value: boolean) =>
              Effect.gen(function* mark() {
                for (;;) {
                  const item = yield* itemOf(questionId);
                  if (item?.standing !== "live") {
                    return 0;
                  }
                  const patched = { ...item.metadata, humanApproved: value };
                  if (
                    item.metadata !== undefined &&
                    canonical(item.metadata) === canonical(patched)
                  ) {
                    return 1;
                  }
                  const seq = item.seq + 1n;
                  const written = yield* Effect.exit(
                    db.workload.itemsMetadataWrite.once({
                      facts: {
                        insert: {
                          DocumentMetadata: [
                            {
                              identifier: questionId,
                              kind: "item" as const,
                              seq,
                              strings: BigInt(stringsOf(questionId, seq, patched).length),
                              value: canonical(patched),
                            },
                          ],
                          MetadataString: stringsOf(questionId, seq, patched),
                        },
                      },
                      params: { edits: [{ identifier: questionId, read: item.seq }] },
                    }),
                  );
                  if (Exit.isSuccess(written) && written.value._tag === "accepted") {
                    return 1;
                  }
                }
              });

            /**
             * Each created feedback's ordinal, as its create read it back.
             */
            const ordinals = new Map<string, bigint>();

            /**
             * What a DELETE reads of a live feedback, or none (its 404).
             */
            const withdrawalRead = (identifier: string) =>
              Effect.gen(function* readWithdrawal() {
                const live = [
                  ...(yield* db.workload.liveFeedbackOf.once({
                    facts: {},
                    params: { identifier },
                  })),
                ][0];
                if (live === undefined) {
                  return;
                }
                const named = [
                  ...(yield* db.workload.feedbackQuestionOf.once({
                    facts: {},
                    params: { identifier, ordinal: live.ordinal },
                  })),
                ][0];
                if (named === undefined) {
                  return {
                    metadata: undefined,
                    read: {
                      identifier,
                      ordinal: live.ordinal,
                      question: { kind: "none" },
                      type: live.type,
                    } satisfies WithdrawalRead,
                  };
                }
                const item = named.questionId === "" ? undefined : yield* itemOf(named.questionId);
                const patched = { ...item?.metadata, humanApproved: false };

                const read = {
                  identifier,
                  ordinal: live.ordinal,
                  question: {
                    item:
                      item === undefined
                        ? { kind: "missing" }
                        : item.standing === "withdrawn"
                          ? { kind: "withdrawn" }
                          : {
                              clears:
                                item.metadata === undefined ||
                                canonical(item.metadata) !== canonical(patched),
                              kind: "live",
                              read: item.seq,
                            },
                    kind: "named",
                    live: named.live,
                    questionId: named.questionId,
                  },
                  type: live.type,
                } satisfies WithdrawalRead;

                return { metadata: item?.metadata, read };
              });

            /**
             * The write a DELETE decided, made: its outcome's tag, or `refused`.
             */
            const withdrawn = ({
              metadata,
              read,
            }: {
              metadata: Metadata | undefined;
              read: WithdrawalRead;
            }) =>
              Effect.gen(function* write() {
                const decided = withdrawalOf(read);
                const made =
                  decided.program === "feedbackWithdraw"
                    ? db.workload.feedbackWithdraw.once({
                        facts: {},
                        params: { identifier: decided.identifier, ordinal: decided.ordinal },
                      })
                    : decided.program === "feedbackWithdrawQuestion"
                      ? db.workload.feedbackWithdrawQuestion.once({
                          facts: {},
                          params: {
                            identifier: decided.identifier,
                            ordinal: decided.ordinal,
                            questionId: decided.questionId,
                            read: decided.read,
                            settled: decided.settled,
                          },
                        })
                      : Effect.gen(function* clearing() {
                          const patched = { ...metadata, humanApproved: false };

                          return yield* db.workload.feedbackWithdrawClearing.once({
                            facts: {
                              insert: {
                                DocumentMetadata: [
                                  {
                                    identifier: decided.questionId,
                                    kind: "item" as const,
                                    seq: decided.seq,
                                    strings: BigInt(
                                      stringsOf(decided.questionId, decided.seq, patched).length,
                                    ),
                                    value: canonical(patched),
                                  },
                                ],
                                MetadataString: stringsOf(decided.questionId, decided.seq, patched),
                              },
                            },
                            params: {
                              identifier: decided.identifier,
                              ordinal: decided.ordinal,
                              questionId: decided.questionId,
                              read: decided.read,
                              seq: decided.seq,
                            },
                          });
                        });
                const exit = yield* Effect.exit(made);

                return Exit.isSuccess(exit) ? exit.value._tag : ("refused" as const);
              });

            /**
             * DELETE as the QTI service makes it: read, decide, write, and read again where the
             * write lost a race.
             */
            const deleteFeedback = (identifier: string) =>
              Effect.gen(function* remove() {
                for (;;) {
                  const read = yield* withdrawalRead(identifier);
                  if (read === undefined) {
                    return 404 as const;
                  }
                  if ((yield* withdrawn(read)) === "accepted") {
                    return 200 as const;
                  }
                }
              });

            /**
             * A create as the QTI service makes it: the question route marks the item first where
             * asked, then the create; its reply's times and `__v`.
             */
            const create = (
              route: "LESSON" | "QUESTION",
              body: { identifier: string; questionId?: string; humanApproved?: boolean },
            ) =>
              Effect.gen(function* created() {
                if (
                  route === "QUESTION" &&
                  body.humanApproved === true &&
                  body.questionId !== undefined
                ) {
                  yield* markHumanApproved(body.questionId, true);
                }
                const text = new TextEncoder().encode(`text of ${body.identifier}`);
                const outcome = yield* db.workload.feedbackCreate.once({
                  facts: { insert: { FeedbackText: [{ text }] } },
                  params: {
                    hasQuestion: body.questionId !== undefined,
                    identifier: body.identifier,
                    lessonId: "lesson",
                    questions:
                      body.questionId === undefined ? [] : [{ questionId: body.questionId }],
                    textDigest: g.Sha256.ofBytes(text),
                    type: route,
                    userId: "user",
                  },
                });
                assert.strictEqual(outcome._tag, "accepted", `${body.identifier}: created`);

                const readBack = outcome._tag === "accepted" ? [...outcome.reads.created] : [];
                const [row] = readBack;
                if (row !== undefined) {
                  ordinals.set(body.identifier, row.ordinal);
                }

                return readBack;
              });

            /**
             * Whether the store stands as the oracle does: each feedback's liveness, each
             * question's live count, each item's approval, writes and `__v`.
             */
            const standsAs = (
              upstream: Upstream,
              run: ReturnType<typeof itemsOf>,
              start: Map<string, bigint>,
              label: string,
            ) =>
              Effect.gen(function* stands() {
                for (const row of upstream.rows) {
                  const live = [
                    ...(yield* db.workload.liveFeedbackOf.once({
                      facts: {},
                      params: { identifier: row.identifier },
                    })),
                  ];
                  assert.strictEqual(
                    live.length === 1,
                    !row.deleted,
                    `${label}: ${row.identifier} live as TimeBack's`,
                  );
                }
                for (const { questionId, standing } of run) {
                  const live = BigInt(upstream.live(questionId));
                  const named = upstream.rows.find((row) => row.questionId === questionId);
                  if (named !== undefined) {
                    const read = [
                      ...(yield* db.workload.feedbackQuestionOf.once({
                        facts: {},
                        params: {
                          identifier: named.identifier,
                          ordinal: ordinals.get(named.identifier) ?? 0n,
                        },
                      })),
                    ];
                    assert.deepStrictEqual(
                      read,
                      [{ live, questionId }],
                      `${label}: ${questionId}'s live QUESTION feedback`,
                    );
                  }
                  const item = yield* itemOf(questionId);
                  const oracle = upstream.items.get(questionId);
                  if (standing === "live" && item !== undefined && oracle !== undefined) {
                    assert.strictEqual(
                      item.metadata?.["humanApproved"],
                      oracle.metadata?.["humanApproved"],
                      `${label}: ${questionId}'s humanApproved`,
                    );
                    assert.strictEqual(
                      item.seq - (start.get(questionId) ?? 0n),
                      BigInt(oracle.writes),
                      `${label}: ${questionId} written where TimeBack writes it`,
                    );
                    assert.strictEqual(item.version, 0n, `${label}: ${questionId}'s __v kept`);
                  }
                }
              });

            /**
             * One generated case: fresh items and feedback under its own name, its steps run
             * against both.
             */
            const generatedCase = (seed: number) =>
              Effect.gen(function* generated() {
                const run = `g${String(seed)}`;
                const items = itemsOf(run);
                const upstream = new Upstream();
                const start = new Map<string, bigint>();
                for (const { metadata, questionId, standing } of items) {
                  if (standing !== "missing") {
                    yield* itemWith(questionId, metadata, standing);
                    start.set(questionId, standing === "withdrawn" ? 1n : 0n);
                  }
                  if (standing === "live") {
                    upstream.items.set(questionId, { metadata, writes: 0 });
                  }
                }
                const created: string[] = [];
                for (const [k, step] of stepsOf(seed, 24).entries()) {
                  const label = `case ${String(seed)}, step ${String(k)} (${JSON.stringify(step)})`;
                  if (step.kind === "create") {
                    const identifier = `${run}-f${String(created.length)}`;
                    const body = {
                      identifier,
                      ...(step.question === undefined
                        ? {}
                        : { questionId: items[step.question]?.questionId ?? "" }),
                      ...(step.approved ? { humanApproved: true } : {}),
                    };
                    const reply = yield* create(step.route, body);
                    upstream.create(step.route, body);
                    created.push(identifier);
                    assert.strictEqual(reply.length, 1, `${label}: one feedback read back`);
                    assert.strictEqual(reply[0]?.version, 0n, `${label}: __v 0`);
                    assert.strictEqual(
                      reply[0]?.createdAt,
                      reply[0]?.updatedAt,
                      `${label}: createdAt = updatedAt`,
                    );
                  } else if (step.kind === "delete") {
                    const identifier = created[step.target] ?? `${run}-unknown`;
                    assert.strictEqual(
                      yield* deleteFeedback(identifier),
                      upstream.delete(identifier),
                      `${label}: its status`,
                    );
                  } else {
                    const questionId = items[step.question]?.questionId ?? "";
                    assert.strictEqual(
                      yield* markHumanApproved(questionId, step.value),
                      upstream.markHumanApproved(questionId, step.value),
                      `${label}: matched`,
                    );
                  }
                  yield* standsAs(upstream, items, start, label);
                }
              });

            yield* Effect.forEach([1, 2, 3, 4, 5, 6], (seed) => generatedCase(seed).pipe(bounded), {
              discard: true,
            });

            yield* Effect.gen(function* races() {
              const race = "race";
              const question = (name: string) => `${race}-${name}`;
              const feedbackOn = (name: string, ids: readonly string[]) =>
                Effect.forEach(
                  ids,
                  (identifier) =>
                    create("QUESTION", {
                      identifier: `${race}-${identifier}`,
                      questionId: question(name),
                    }),
                  { discard: true },
                );

              yield* itemWith(question("two"), { humanApproved: true }, "live");
              yield* feedbackOn("two", ["x", "y"]);
              const readX = yield* withdrawalRead(`${race}-x`);
              const readY = yield* withdrawalRead(`${race}-y`);
              assert.isDefined(readX);
              assert.isDefined(readY);
              assert.strictEqual(
                yield* withdrawn(readX),
                "accepted",
                "the first DELETE withdraws, its question's other feedback live",
              );
              assert.strictEqual(
                yield* withdrawn(readY),
                "unchanged",
                "the second, decided on the other live, inserts nothing",
              );
              assert.strictEqual(
                yield* deleteFeedback(`${race}-y`),
                200,
                "read again, it withdraws",
              );
              assert.strictEqual(
                (yield* itemOf(question("two")))?.metadata?.["humanApproved"],
                false,
                "and clears the approval: no live QUESTION feedback names it",
              );

              yield* itemWith(question("create"), { humanApproved: true }, "live");
              yield* feedbackOn("create", ["last"]);
              const readLast = yield* withdrawalRead(`${race}-last`);
              yield* feedbackOn("create", ["new"]);
              assert.isDefined(readLast);
              assert.strictEqual(
                withdrawalOf(readLast.read).program,
                "feedbackWithdrawClearing",
                "decided as the last live",
              );
              assert.strictEqual(
                yield* withdrawn(readLast),
                "refused",
                "a create since: the clearing is refused whole",
              );
              assert.strictEqual(
                yield* deleteFeedback(`${race}-last`),
                200,
                "read again, it withdraws",
              );
              assert.strictEqual(
                (yield* itemOf(question("create")))?.metadata?.["humanApproved"],
                true,
                "and keeps the approval: the new feedback names it",
              );

              yield* itemWith(question("item"), { humanApproved: true, subject: "a" }, "live");
              yield* feedbackOn("item", ["only"]);
              const readOnly = yield* withdrawalRead(`${race}-only`);
              const before = yield* itemOf(question("item"));
              const moved = yield* db.workload.itemsMetadataWrite.once({
                facts: {
                  insert: {
                    DocumentMetadata: [
                      {
                        identifier: question("item"),
                        kind: "item" as const,
                        seq: 1n,
                        strings: BigInt(
                          stringsOf(question("item"), 1n, { humanApproved: true, subject: "b" })
                            .length,
                        ),
                        value: canonical({ humanApproved: true, subject: "b" }),
                      },
                    ],
                    MetadataString: stringsOf(question("item"), 1n, {
                      humanApproved: true,
                      subject: "b",
                    }),
                  },
                },
                params: { edits: [{ identifier: question("item"), read: before?.seq ?? 0n }] },
              });
              assert.strictEqual(moved._tag, "accepted", "the item's own write commits first");
              assert.isDefined(readOnly);
              assert.strictEqual(
                yield* withdrawn(readOnly),
                "refused",
                "the clearing read a change since followed: refused whole",
              );
              assert.strictEqual(
                yield* deleteFeedback(`${race}-only`),
                200,
                "read again, it withdraws",
              );
              const after = yield* itemOf(question("item"));
              assert.deepStrictEqual(
                after?.metadata,
                { humanApproved: false, subject: "b" },
                "clearing the approval over the item's own write",
              );
              assert.strictEqual(after?.version, before?.version, "the item's __v kept");
              assert.isTrue(
                (after?.updatedAt ?? 0n) >= (before?.updatedAt ?? 0n),
                "its updatedAt never falls",
              );

              yield* create("QUESTION", { identifier: `${race}-empty`, questionId: "" });
              assert.strictEqual(
                yield* deleteFeedback(`${race}-empty`),
                200,
                "a feedback naming the empty question is withdrawn",
              );
              assert.strictEqual(yield* deleteFeedback(`${race}-empty`), 404, "then gone");

              yield* feedbackOn("two", ["law"]);
              const skipped = yield* Effect.exit(
                db.workload.feedbackWithdraw.once({
                  facts: {},
                  params: { identifier: `${race}-law`, ordinal: ordinals.get(`${race}-law`) ?? 0n },
                }),
              );
              assert.isTrue(
                Exit.isFailure(skipped),
                "a question's feedback withdrawn as one of no question is refused",
              );
              assert.strictEqual(
                yield* deleteFeedback(`${race}-law`),
                200,
                "withdrawn as its question's",
              );
              assert.strictEqual(yield* deleteFeedback(`${race}-law`), 404, "then gone");
              const twice = yield* Effect.exit(
                db.workload.feedbackWithdrawQuestion.once({
                  facts: {},
                  params: {
                    identifier: `${race}-law`,
                    ordinal: ordinals.get(`${race}-law`) ?? 0n,
                    questionId: question("two"),
                    read: 0n,
                    settled: false,
                  },
                }),
              );
              assert.isTrue(
                Exit.isFailure(twice) || twice.value._tag === "unchanged",
                "a second withdrawal changes nothing",
              );
              yield* create("LESSON", { identifier: `${race}-plain` });
              const createdOf = (identifier: string, hasQuestion: boolean) => {
                const text = new TextEncoder().encode(identifier);

                return db.workload.feedbackCreate.once({
                  facts: { insert: { FeedbackText: [{ text }] } },
                  params: {
                    hasQuestion,
                    identifier,
                    lessonId: "lesson",
                    questions: [],
                    textDigest: g.Sha256.ofBytes(text),
                    type: "LESSON",
                    userId: "user",
                  },
                });
              };
              const again = yield* Effect.exit(createdOf(`${race}-plain`, false));
              assert.isTrue(Exit.isFailure(again), "a second live row of an identifier is refused");
              const plain = yield* liveRowsOf(`${race}-plain`);
              assert.deepStrictEqual(
                plain.map((row) => [
                  row.identifier,
                  row.ordinal,
                  row.userId,
                  row.lessonId,
                  row.type,
                  new TextDecoder().decode(row.feedback),
                  g.Sha256.toHex(row.textDigest),
                  row.hasQuestion,
                  row.question,
                ]),
                [
                  [
                    `${race}-plain`,
                    ordinals.get(`${race}-plain`) ?? 0n,
                    "user",
                    "lesson",
                    "LESSON",
                    `text of ${race}-plain`,
                    g.Sha256.toHex(
                      g.Sha256.ofBytes(new TextEncoder().encode(`text of ${race}-plain`)),
                    ),
                    false,
                    [],
                  ],
                ],
                "a retry of a create's identifier stores no second feedback: the reader answers the one row the create stored (feedbackOf)",
              );
              const unnamed = yield* Effect.exit(createdOf(`${race}-unnamed`, true));
              assert.isTrue(
                Exit.isFailure(unnamed),
                "a feedback that names a question without it is refused",
              );
              yield* itemWith(question("facts"), { humanApproved: true }, "live");
              yield* feedbackOn("facts", ["bare"]);
              const bare = yield* withdrawalRead(`${race}-bare`);
              assert.isDefined(bare);
              assert.deepStrictEqual(
                (yield* liveRowsOf(`${race}-bare`)).map((row) => [row.hasQuestion, row.question]),
                [[true, [{ questionId: question("facts") }]]],
                "a question's feedback answers its question",
              );
              const decided = withdrawalOf(bare.read);
              assert.strictEqual(
                decided.program,
                "feedbackWithdrawClearing",
                "decided as the last live",
              );
              const factless = yield* Effect.exit(
                db.workload.feedbackWithdrawClearing.once({
                  facts: { insert: { DocumentMetadata: [], MetadataString: [] } },
                  params: {
                    identifier: `${race}-bare`,
                    ordinal: ordinals.get(`${race}-bare`) ?? 0n,
                    questionId: question("facts"),
                    read: 0n,
                    seq: 1n,
                  },
                }),
              );
              assert.isTrue(
                Exit.isFailure(factless),
                "a clearing that states no metadata is refused whole",
              );
              assert.strictEqual(
                yield* deleteFeedback(`${race}-bare`),
                200,
                "the DELETE then withdraws and clears",
              );
            }).pipe(bounded);
          }),
          writer,
          { local: true },
        );

        const unique: readonly TimebackFeedbackRow[] = Array.from({ length: 40 }, (_, k) => ({
          createdAt: 1_600_000_000_000_000n + BigInt(k) * 1_000n,
          deletedAt: k % 3 === 0 ? 1_700_000_000_000_000n + BigInt(k) * 1_000n : null,
          feedback: ["café", "\u{1D465}\r\n", "", "Å plain", "ok"][k % 5] ?? "",
          id: BigInt(k + 1),
          identifier: `00000000-0000-4000-8000-${String(k).padStart(12, "0")}`,
          lessonId: k % 7 === 0 ? "" : `lesson-${String(k % 4)}`,
          questionId: k % 4 === 0 ? null : `loaded-q${String(k % 5)}`,
          type: k % 6 === 0 ? "LESSON" : "QUESTION",
          updatedAt: 1_600_000_000_000_000n + BigInt(k) * 3_000n,
          userId: `user-${String(k % 9)}`,
          version: BigInt(k % 4),
        }));
        const copies = unique
          .filter((_, k) => k % 5 === 1)
          .map((row, k) => ({
            ...row,
            deletedAt: 1_650_000_000_000_000n + BigInt(k),
            feedback: `an earlier copy of ${row.identifier}`,
            id: 1_000n + BigInt(k),
          }));
        const rows = [...unique, ...copies];
        const facts = feedbackFactsOf(rows);
        const [twice] = unique.filter((row) => row.deletedAt === null);
        assert.isDefined(twice);
        const doubled = feedbackFactsOf([...rows, { ...twice, id: 5_000n }]);

        yield* Effect.provide(
          Effect.gen(function* load() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            const broken = yield* Effect.exit(
              db.workload.feedbackLoad.once({
                facts: {
                  insert: {
                    ...facts,
                    FeedbackQuestionWithdrawn: facts.FeedbackQuestionWithdrawn.slice(1),
                  },
                },
                params: {},
              }),
            );
            assert.isTrue(
              Exit.isFailure(broken),
              "a withdrawn question's feedback without its question's record is refused",
            );
            const twoLive = yield* Effect.exit(
              db.workload.feedbackLoad.once({ facts: { insert: doubled }, params: {} }),
            );
            assert.isTrue(Exit.isFailure(twoLive), "two live rows of one identifier are refused");
            const loaded = yield* db.workload.feedbackLoad.once({
              facts: { insert: facts },
              params: {},
            });
            assert.strictEqual(loaded._tag, "accepted", "the rows load, copies and all");
            const stored = [
              ...(yield* db.workload.feedbackRowsOf.once({
                facts: {},
                params: { keys: unique.map(({ identifier }) => ({ identifier })) },
              })),
            ];
            assert.strictEqual(stored.length, rows.length, "every row, each copy its own");
            const decoder = new TextDecoder("utf-8", { fatal: true });
            assertThat(
              stored.map((one) => ({ ...one, feedback: decoder.decode(one.feedback) })),
              multisetOf(
                rows.map((row) => ({
                  createdAt: row.createdAt,
                  feedback: row.feedback,
                  hasQuestion: row.questionId !== null,
                  identifier: row.identifier,
                  lessonId: row.lessonId,
                  ordinal: row.id,
                  ordinalFloor: 0n,
                  type: row.type,
                  updatedAt: row.updatedAt,
                  userId: row.userId,
                  version: row.version,
                })),
              ),
            );
          }).pipe(bounded),
          loader,
          { local: true },
        );

        yield* Effect.provide(
          Effect.gen(function* loadedStanding() {
            const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});
            const lives = yield* Effect.forEach(unique, (row) =>
              Effect.map(
                db.workload.liveFeedbackOf.once({
                  facts: {},
                  params: { identifier: row.identifier },
                }),
                (found) => ({ identifier: row.identifier, live: [...found] }),
              ),
            );
            assert.deepStrictEqual(
              lives,
              unique.map((row) => ({
                identifier: row.identifier,
                live: row.deletedAt === null ? [{ ordinal: row.id, type: row.type }] : [],
              })),
              "each identifier's live row exactly where TimeBack's findLive finds one",
            );
            const questions = yield* Effect.forEach(rows, (row) =>
              Effect.map(
                db.workload.feedbackQuestionOf.once({
                  facts: {},
                  params: { identifier: row.identifier, ordinal: row.id },
                }),
                (found) => ({ identifier: row.identifier, ordinal: row.id, question: [...found] }),
              ),
            );
            assert.deepStrictEqual(
              questions,
              rows.map((row) => {
                const questionId = row.questionId;

                return {
                  identifier: row.identifier,
                  ordinal: row.id,
                  question:
                    questionId === null
                      ? []
                      : [
                          {
                            live: BigInt(
                              rows.filter(
                                (other) =>
                                  other.questionId === questionId &&
                                  other.type === "QUESTION" &&
                                  other.deletedAt === null,
                              ).length,
                            ),
                            questionId,
                          },
                        ],
                };
              }),
              "each row's question and TimeBack's countLiveForQuestion",
            );
          }).pipe(bounded),
          writer,
          { local: true },
        );
      }).pipe(Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
