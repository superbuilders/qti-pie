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
import { standInName } from "#ledger/test/package-name.ts";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { subset } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect } from "effect";
import { withReplies } from "#ledger/grading/completion.ts";
import type { Reply } from "#ledger/grading/completion.ts";
import { cellOf } from "#ledger/evaluation-programs.ts";
import type { RubricReply } from "#ledger/evaluation-programs.ts";
import { latestReplies } from "#ledger/grading/sitting-input.ts";
import type { PendingRows } from "#ledger/grading/sitting-input.ts";

/**
 * The package the case's rows stand for, by a name computed from its label.
 */
const STAND_IN_OTHER = standInName("other");

/**
 * The package the case's rows stand for, by a name computed from its label.
 */
const STAND_IN_PKG = standInName("pkg");

/**
 * The attempt the replies answer: an essay's at instant 10, with no values of its own.
 */
const attemptOf = (recorded: readonly Reply[]): PendingRows => ({
  at: 10n,
  count: { count: 0n },
  declines: [],
  demands: [],
  duration: 0n,
  ends: [],
  evaluations: recorded.map(({ operator, reply }, place) => ({
    evaluated: BigInt(place + 1),
    operator,
    reply: cellOf(reply),
  })),
  feedbacks: recorded.flatMap(({ operator, reply }, place) =>
    reply.feedback === ""
      ? []
      : [{ evaluated: BigInt(place + 1), feedback: reply.feedback, operator }],
  ),
  inputDigest: new Uint8Array(32),
  levels: recorded.flatMap(({ operator, reply }, place) =>
    reply.kind === "levels"
      ? reply.levels.map(({ criterion, level }) => ({
          criterion,
          evaluated: BigInt(place + 1),
          level: BigInt(level),
          operator,
        }))
      : [],
  ),
  multiple: [],
  ordered: [],
  package: STAND_IN_PKG,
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
 * A levels reply of two criteria.
 *
 * @param feedback - Its feedback.
 * @param ideas - The ideas level.
 * @param conventions - The conventions level.
 * @returns The reply.
 */
const levels = (feedback: string, ideas: number, conventions: number): RubricReply => ({
  feedback,
  kind: "levels",
  levels: [
    { criterion: "conventions", level: conventions },
    { criterion: "ideas", level: ideas },
  ],
});

/**
 * Its three replies, one an operator: two levels replies and a zero-check.
 */
const replies: readonly Reply[] = [
  {
    at: 10n,
    operator: 3n,
    package: STAND_IN_PKG,
    path: "items/essay.xml",
    reply: levels("Named with its direction.", 2, 1),
  },
  {
    at: 10n,
    operator: 7n,
    package: STAND_IN_PKG,
    path: "items/essay.xml",
    reply: levels("", 1, 0),
  },
  {
    at: 10n,
    operator: 9n,
    package: STAND_IN_PKG,
    path: "items/essay.xml",
    reply: { check: "copied", feedback: "The passage typed back.", kind: "zero-check" },
  },
];

/**
 * Replies to another attempt, another document and the same document of another package (an item
 * is its package and its document, SV-KEY-01), which no merge reads.
 */
const strangers: readonly Reply[] = [
  {
    at: 11n,
    operator: 3n,
    package: STAND_IN_PKG,
    path: "items/essay.xml",
    reply: levels("Another attempt.", 0, 0),
  },
  {
    at: 10n,
    operator: 3n,
    package: STAND_IN_PKG,
    path: "items/other.xml",
    reply: levels("Another item.", 1, 1),
  },
  {
    at: 10n,
    operator: 3n,
    package: STAND_IN_OTHER,
    path: "items/essay.xml",
    reply: levels("Another package's item at the same document.", 1, 1),
  },
];

/**
 * A recorded reply delivered again with other levels and feedback, which the evaluator's write
 * records nothing of: its operator has a reply already (`#ledger/evaluation-programs.ts`, "a
 * redelivered reply finds nothing").
 *
 * @param reply - The recorded reply.
 * @returns It, redelivered.
 */
const redelivered = (reply: Reply): Reply => ({
  ...reply,
  reply: levels("Redelivered.", 0, 0),
});

/**
 * A reply as a grade reads it.
 */
const readOf = ({ operator, reply }: Reply) => ({ operator, reply });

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
const splits = subset(replies, { max: replies.length, min: 0 });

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
