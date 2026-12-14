/**
 * The DELETE's decision and the load's facts, against TimeBack's own route logic.
 *
 * - {@link withdrawalOf}, on every read a DELETE of a live feedback can make: the oracle is
 *   TimeBack's `deleteFeedback` (beyond-qti-2 `src/routes/feedback.ts`), restated by hand below as
 *   `upstreamClears`: after the soft delete, `markHumanApproved(questionId, false)` runs where the
 *   feedback names a question and no live QUESTION row names it, and `patchMetadata` writes only a
 *   live item whose metadata the patch changes. The write the decision picks must make that same
 *   change of the item, and its guard (`#qti-history/feedback.ts`'s A to D, or the clearing guard)
 *   must hold in the state the DELETE read, so an undisturbed DELETE is never answered
 *   `unchanged`.
 * - {@link feedbackFactsOf}, on generated rows of TimeBack's table (never a real one: its rows are
 *   PII): each row is one feedback with its text's exact UTF-8, a question exactly where the row
 *   names one, a withdrawal at `deleted_at` exactly where it has one, and the question's record of
 *   it exactly where both hold.
 *
 * @module
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { dictionary, word } from "@bjornpagen/testing/dictionary";
import { followed, int, map, option } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import * as g from "@bjornpagen/grizzle";
import { Duration, Effect, Option } from "effect";
import type { TimebackFeedbackRow, WithdrawalRead } from "#qti-history/feedback.ts";
import { feedbackFactsOf, withdrawalOf } from "#qti-history/feedback.ts";
import { documentTimeKey } from "#qti-history/schema.ts";

/**
 * A time as the store holds one.
 */
const time = g.mintOf(documentTimeKey);

/**
 * The item a DELETE read, as the decision takes it.
 */
type ItemRead = Extract<WithdrawalRead["question"], { kind: "named" }>["item"];

/**
 * Every item a DELETE can read, the values the decision branches on: none, withdrawn, or live with
 * a patch that changes its metadata or leaves it as it is.
 */
const items = dictionary<ItemRead>([
  { kind: "missing" },
  { kind: "withdrawn" },
  { clears: true, kind: "live", read: 4n },
  { clears: false, kind: "live", read: 4n },
]);

/**
 * A feedback's types.
 */
const types = dictionary(["LESSON", "QUESTION"] as const);

/**
 * The most live QUESTION feedback a read counts: past 2 the decision branches no further.
 */
const liveMost = 3;

/**
 * Every read of a live feedback: its type, then no question, or a question with 0 to
 * {@link liveMost} live QUESTION feedback, the feedback itself among them where it is one (so at
 * least 1 then), and the item.
 */
const reads = map(
  followed(word(types), (type) =>
    option(followed(int(type === "QUESTION" ? 1 : 0, liveMost), () => word(items))),
  ),
  ([type, named]): WithdrawalRead => ({
    identifier: "f",
    ordinal: 7n,
    question: Option.match(named, {
      onNone: () => ({ kind: "none" as const }),
      onSome: ([live, item]) => ({
        item,
        kind: "named" as const,
        live: BigInt(live),
        questionId: "q",
      }),
    }),
    type,
  }),
);

/**
 * TimeBack's DELETE on the state read: whether it writes the item's `humanApproved: false`.
 *
 * @param read - The read.
 * @returns Whether TimeBack's patch writes the item.
 */
const upstreamClears = (read: WithdrawalRead): boolean => {
  if (read.question.kind === "none") {
    return false;
  }
  const liveAfter = read.type === "QUESTION" ? read.question.live - 1n : read.question.live;
  const marked = liveAfter === 0n;
  const { item } = read.question;

  return marked && item.kind === "live" && item.clears;
};

/**
 * Whether the write's guard holds in the state read: the state's facts, as the programs read them.
 *
 * @param read - The read.
 * @returns Whether the write the decision picks inserts its rows there.
 */
const guardHolds = (read: WithdrawalRead): boolean => {
  const write = withdrawalOf(read);
  if (write.program === "feedbackWithdraw") {
    return read.question.kind === "none";
  }
  if (read.question.kind === "none") {
    return false;
  }
  const { item, live } = read.question;
  const others = read.type === "QUESTION" ? live - 1n : live;
  const atRead = item.kind === "live" && item.read === write.read;
  if (write.program === "feedbackWithdrawClearing") {
    return others === 0n && atRead && write.seq === write.read + 1n;
  }

  return (
    others > 0n || item.kind === "missing" || item.kind === "withdrawn" || (write.settled && atRead)
  );
};

describe("a DELETE's write", () => {
  it.effect(
    "is the one whose guard holds where it read, and clears the item exactly where TimeBack's DELETE writes it",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every read of a live feedback: no question, or 0 to 3 live QUESTION feedback, each type, the item missing, withdrawn or live with a patch that changes it or not",
            caseHang: Duration.seconds(10),
            coverage: noCoverage,
            generator: reads,
            literal: (read) =>
              JSON.stringify(read, (_, value: unknown) =>
                typeof value === "bigint" ? `${String(value)}n` : value,
              ),
            oracle: {
              kind: "second-implementation",
              name: "TimeBack's deleteFeedback and patchMetadata (beyond-qti-2 9d08345), restated by hand",
            },
            suite: "timeback/feedback-withdrawal",
          },
          (read) =>
            Effect.sync(() => {
              const write = withdrawalOf(read);
              assert.isTrue(guardHolds(read), "its guard holds in the state read");
              assert.strictEqual(
                write.program === "feedbackWithdrawClearing",
                upstreamClears(read),
                "it clears the approval exactly where TimeBack's DELETE writes it",
              );
            }),
        ),
      ),
  );
});

/**
 * A generated row's question, soft delete and type.
 */
interface RowShape {
  readonly questionId: string | null;
  readonly deletedAt: bigint | null;
  readonly type: "LESSON" | "QUESTION";
}

/**
 * Each generated row's question, soft delete and type: with and without a question (the empty one
 * among them), live and soft-deleted, each type.
 */
const shapes: readonly RowShape[] = [
  { deletedAt: null, questionId: null, type: "QUESTION" },
  { deletedAt: null, questionId: "q-1", type: "QUESTION" },
  { deletedAt: 1_700_000_000_123_000n, questionId: "q-1", type: "QUESTION" },
  { deletedAt: null, questionId: "q-2", type: "LESSON" },
  { deletedAt: 1_700_000_000_456_000n, questionId: null, type: "LESSON" },
  { deletedAt: 1_700_000_000_789_000n, questionId: "", type: "LESSON" },
];

/**
 * Generated rows of TimeBack's table, one of each shape, with an empty user and lesson id, and
 * texts no NFC form keeps (a decomposed `é`, a CRLF, an astral character, the Angstrom sign).
 */
const rows: readonly TimebackFeedbackRow[] = shapes.map((shape, k) => ({
  ...shape,
  createdAt: 1_600_000_000_000_000n + BigInt(k) * 1000n,
  feedback: ["Unclear", "café\r\nline", "", "\u{1D465} > y", "Å", "ok"][k] ?? "",
  id: BigInt(k + 1),
  identifier: `00000000-0000-4000-8000-00000000000${String(k)}`,
  lessonId: k === 2 ? "" : `lesson-${String(k)}`,
  updatedAt: 1_600_000_000_000_000n + BigInt(k) * 2000n,
  userId: k === 3 ? "" : `user-${String(k)}`,
  version: BigInt(k % 3),
}));

describe("the facts of TimeBack's feedback rows", () => {
  it("hold each row's fields exactly, its question, withdrawal and question's record where it has them", () => {
    const facts = feedbackFactsOf(rows);
    const decoder = new TextDecoder("utf-8", { fatal: true });

    assert.strictEqual(facts.Feedback.length, rows.length, "one feedback a row");
    for (const row of rows) {
      const text = new TextEncoder().encode(row.feedback);
      assert.deepStrictEqual(
        facts.Feedback.filter((one) => one.identifier === row.identifier),
        [
          {
            createdAt: time(row.createdAt),
            hasQuestion: row.questionId !== null,
            identifier: row.identifier,
            lessonId: row.lessonId,
            ordinal: row.id,
            ordinalFloor: 0n,
            textDigest: g.Sha256.ofBytes(text),
            type: row.type,
            updatedAt: time(row.updatedAt),
            userId: row.userId,
            version: row.version,
          },
        ],
        `${row.identifier}: its fields, its text by its digest, its ordinal its row id, its floor 0`,
      );
      assert.isTrue(
        facts.FeedbackText.some((one) => decoder.decode(one.text) === row.feedback),
        `${row.identifier}: its text, byte for byte`,
      );
      assert.deepStrictEqual(
        facts.FeedbackQuestion.filter((one) => one.identifier === row.identifier),
        row.questionId === null
          ? []
          : [
              {
                identifier: row.identifier,
                ordinal: row.id,
                questionId: row.questionId,
                type: row.type,
              },
            ],
        `${row.identifier}: its question exactly where it names one`,
      );
      assert.deepStrictEqual(
        facts.FeedbackWithdrawn.filter((one) => one.identifier === row.identifier),
        row.deletedAt === null
          ? []
          : [{ at: row.deletedAt, identifier: row.identifier, ordinal: row.id }],
        `${row.identifier}: withdrawn at deleted_at exactly where it was deleted`,
      );
      assert.deepStrictEqual(
        facts.FeedbackQuestionWithdrawn.filter((one) => one.identifier === row.identifier),
        row.questionId === null || row.deletedAt === null
          ? []
          : [{ identifier: row.identifier, ordinal: row.id, questionId: row.questionId }],
        `${row.identifier}: its question's record exactly where both hold`,
      );
    }
  });

  it("holds rows that share an identifier as its rows, each by TimeBack's row id", () => {
    const [live] = rows;
    assert.isDefined(live);
    const copy = { ...live, deletedAt: 1_700_000_000_999_000n, id: 99n };
    const facts = feedbackFactsOf([...rows, copy]);
    assert.deepStrictEqual(
      facts.Feedback.filter((one) => one.identifier === live.identifier).map((one) => one.ordinal),
      [live.id, copy.id],
      "both rows, by their ids",
    );
    assert.deepStrictEqual(
      facts.FeedbackWithdrawn.filter((one) => one.identifier === live.identifier),
      [{ at: copy.deletedAt, identifier: live.identifier, ordinal: copy.id }],
      "the copy alone withdrawn",
    );
  });
});
