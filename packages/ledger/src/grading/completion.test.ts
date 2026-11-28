/**
 * A completion's replies are its sitting's recorded ones and the call's, laid over by operator
 * (`#ledger/grading/completion.ts` withReplies): so a completion that runs after every reply is
 * recorded, passed none, reads what one passed them all reads (2026-11-27, the sitting root's one
 * finish). The oracle is the merge's statement, apart from the code: the replies a grade reads
 * (`latestReplies`) are the union of the recorded and the call's replies to the attempt, one an
 * operator, each with its own feedback, a call's reply to another attempt or another item document
 * none of them. Exhaustive over every split of three replies between the recorded and the call's.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Option } from "effect";
import { withReplies } from "#ledger/grading/completion.ts";
import type { Reply } from "#ledger/grading/completion.ts";
import { latestReplies } from "#ledger/grading/sitting-input.ts";
import type { PendingRows } from "#ledger/grading/sitting-input.ts";

/**
 * The attempt the replies answer: an essay's at instant 10, with no values of its own.
 */
const attemptOf = (recorded: readonly Reply[]): PendingRows => ({
  at: 10n,
  atEnd: false,
  count: [],
  declines: [],
  defaulted: [],
  evaluations: recorded.map(({ operator, score }, place) => ({
    evaluated: BigInt(place + 1),
    operator,
    score,
  })),
  feedbacks: recorded.flatMap(({ feedback, operator }, place) =>
    feedback === "" ? [] : [{ evaluated: BigInt(place + 1), feedback, operator }],
  ),
  maximums: [],
  multiple: [],
  ordered: [],
  path: "items/essay.xml",
  prior: Option.none(),
  read: Option.none(),
  record: [],
  save: Option.none(),
  single: [],
});

/**
 * Its three replies, one an operator.
 */
const replies: readonly Reply[] = [
  {
    at: 10n,
    feedback: "Named with its direction.",
    operator: 3n,
    path: "items/essay.xml",
    score: 1,
  },
  { at: 10n, feedback: "", operator: 7n, path: "items/essay.xml", score: 0.5 },
  { at: 10n, feedback: "No force named.", operator: 9n, path: "items/essay.xml", score: 0 },
];

/**
 * Replies to another attempt and another document, which no merge reads.
 */
const strangers: readonly Reply[] = [
  { at: 11n, feedback: "Another attempt.", operator: 3n, path: "items/essay.xml", score: 0.25 },
  { at: 10n, feedback: "Another item.", operator: 3n, path: "items/other.xml", score: 0.75 },
];

/**
 * A reply as a grade reads it.
 */
const readOf = ({ feedback, operator, score }: Reply) => ({ feedback, operator, score });

describe("a completion's replies", () => {
  it("are the recorded ones and the call's alike, every split of three replies between them", () => {
    const whole = latestReplies(withReplies(attemptOf(replies), [], []));
    assert.deepStrictEqual(
      whole,
      replies.map(readOf),
      "every reply recorded, none passed: the attempt's replies, each with its feedback",
    );

    const splits: (readonly boolean[])[] = [[]];
    for (const _reply of replies) {
      const longer = splits.flatMap((split) => [
        [...split, true],
        [...split, false],
      ]);
      splits.splice(0, splits.length, ...longer);
    }

    for (const [split, held] of splits.entries()) {
      const recorded = replies.filter((_, place) => held[place] === true);
      const passed = replies.filter((_, place) => held[place] !== true);
      assert.deepStrictEqual(
        latestReplies(withReplies(attemptOf(recorded), [...passed, ...strangers], [])),
        whole,
        `split ${String(split)}: ${String(recorded.length)} recorded, ${String(passed.length)} passed`,
      );
    }
  });
});
