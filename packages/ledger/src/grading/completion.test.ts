/**
 * A completion's replies are its sitting's recorded ones and the call's, laid over by operator
 * (`#ledger/grading/completion.ts` withReplies): so a completion that runs after every reply is
 * recorded, passed none, reads what one passed them all reads (2026-11-27, the sitting root's one
 * finish). The oracle is the merge's statement, apart from the code: the replies a grade reads
 * (`latestReplies`) are the union of the recorded and the call's replies to the attempt, one an
 * operator, each with its own feedback, a call's reply to another attempt or another item document
 * none of them, and a call's reply to an operator with a reply recorded none of them either, the
 * recorded one standing as the evaluator's write keeps it. Exhaustive over every split of three
 * replies between the recorded and the call's, each recorded one redelivered.
 *
 * @module
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { finite, subset } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect } from "effect";
import { withReplies } from "#ledger/grading/completion.ts";
import type { Reply } from "#ledger/grading/completion.ts";
import { latestReplies } from "#ledger/grading/sitting-input.ts";
import type { PendingRows } from "#ledger/grading/sitting-input.ts";

/**
 * The attempt the replies answer: an essay's at instant 10, with no values of its own.
 */
const attemptOf = (recorded: readonly Reply[]): PendingRows => ({
  at: 10n,
  count: [],
  declines: [],
  demands: [],
  duration: 0n,
  ends: [],
  evaluations: recorded.map(({ operator, score }, place) => ({
    evaluated: BigInt(place + 1),
    operator,
    score,
  })),
  feedbacks: recorded.flatMap(({ feedback, operator }, place) =>
    feedback === "" ? [] : [{ evaluated: BigInt(place + 1), feedback, operator }],
  ),
  inputDigest: new Uint8Array(32),
  maximums: [],
  multiple: [],
  ordered: [],
  package: "pkg",
  path: "items/essay.xml",
  pendingIn: [],
  prior: { tag: "first" },
  priorMultiple: [],
  priorOrdered: [],
  priorRecord: [],
  priorSingle: [],
  processing: { tag: "pending" },
  readAt: 10n,
  record: [],
  savedMultiple: [],
  savedOrdered: [],
  savedRecord: [],
  savedSingle: [],
  single: [],
  submission: { tag: "posted" },
});

/**
 * Its three replies, one an operator.
 */
const replies: readonly Reply[] = [
  {
    at: 10n,
    feedback: "Named with its direction.",
    operator: 3n,
    package: "pkg",
    path: "items/essay.xml",
    score: 1,
  },
  { at: 10n, feedback: "", operator: 7n, package: "pkg", path: "items/essay.xml", score: 0.5 },
  {
    at: 10n,
    feedback: "No force named.",
    operator: 9n,
    package: "pkg",
    path: "items/essay.xml",
    score: 0,
  },
];

/**
 * Replies to another attempt, another document and the same document of another package (an item
 * is its package and its document, SV-KEY-01), which no merge reads.
 */
const strangers: readonly Reply[] = [
  {
    at: 11n,
    feedback: "Another attempt.",
    operator: 3n,
    package: "pkg",
    path: "items/essay.xml",
    score: 0.25,
  },
  {
    at: 10n,
    feedback: "Another item.",
    operator: 3n,
    package: "pkg",
    path: "items/other.xml",
    score: 0.75,
  },
  {
    at: 10n,
    feedback: "Another package's item at the same document.",
    operator: 3n,
    package: "other",
    path: "items/essay.xml",
    score: 0.75,
  },
];

/**
 * A recorded reply delivered again with another score and feedback, which the evaluator's write
 * records nothing of: its operator has a reply already (`#ledger/evaluation-programs.ts`, "a
 * redelivered reply finds nothing").
 *
 * @param reply - The recorded reply.
 * @returns It, redelivered.
 */
const redelivered = (reply: Reply): Reply => ({
  ...reply,
  feedback: "Redelivered.",
  score: reply.score + 1,
});

/**
 * A reply as a grade reads it.
 */
const readOf = ({ feedback, operator, score }: Reply) => ({ feedback, operator, score });

/**
 * The situations a split reaches: how many of the replies it records, none, every one or some.
 */
type Situation = "none recorded" | "every one recorded" | "some recorded";

/**
 * How many of the replies a split records.
 *
 * @param recorded - The replies it records.
 * @returns None, every one or some.
 */
const extentOf = (recorded: readonly Reply[]): Situation => {
  if (recorded.length === 0) {
    return "none recorded";
  }

  return recorded.length === replies.length ? "every one recorded" : "some recorded";
};

/**
 * Every split of the replies between the recorded and the call's: each subset of them recorded,
 * the rest passed.
 */
const splits = finite(subset(replies, { max: replies.length, min: 0 }));

describe("a completion's replies", () => {
  it.effect(
    "are the recorded ones and the call's alike, every split of three replies between them",
    (ctx) => {
      const whole = latestReplies(withReplies(attemptOf(replies), [], []));
      assert.deepStrictEqual(
        whole,
        replies.map(readOf),
        "every reply recorded, none passed: the attempt's replies, each with its feedback",
      );

      return searched(
        ctx,
        exhaust(
          {
            box: "every subset of three replies recorded, the rest passed with the call beside three strangers and each recorded one redelivered",
            caseHang: Duration.minutes(1),
            coverage: requiredInSpace<Situation>([
              "none recorded",
              "every one recorded",
              "some recorded",
            ]),
            generator: splits,
            literal: (recorded) => recorded.map(({ operator }) => operator.toString(10)).join(","),
            oracle: {
              kind: "specification",
              name: "the merge's statement: the union of the recorded and the call's replies, one an operator",
            },
            suite: "ledger/completion-replies",
          },
          (recorded, c) =>
            Effect.sync(() => {
              c.note(extentOf(recorded));
              const passed = replies.filter((reply) => !recorded.includes(reply));
              assert.deepStrictEqual(
                latestReplies(
                  withReplies(
                    attemptOf(recorded),
                    [...passed, ...strangers, ...recorded.map(redelivered)],
                    [],
                  ),
                ),
                whole,
                `${String(recorded.length)} recorded, ${String(passed.length)} passed`,
              );
            }),
        ),
      );
    },
  );
});
