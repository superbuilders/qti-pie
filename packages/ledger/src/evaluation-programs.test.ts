/**
 * A grader's feedback is stored in Unicode Normalization Form C whatever form the grader wrote it
 * in, and an empty one is no feedback: `feedbackOf`, the one reading of a reply's feedback that
 * the evaluator's write (`evaluationRowsOf`) and the completed grade's rows read it by. The oracle
 * is UAX #15 and QTI's NULL, by hand: café's é written U+00E9 or "e" then U+0301 is one text, its
 * NFC the four code points with U+00E9, and the empty string is NULL (ASI §2.11).
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { feedbackOf } from "#ledger/evaluation-programs.ts";

describe("a grader's feedback", () => {
  it("is read as its NFC, café composed or decomposed alike, and an empty feedback as none", () => {
    assert.deepStrictEqual(
      {
        composed: feedbackOf({ feedback: "café" }),
        decomposed: feedbackOf({ feedback: "café" }),
        empty: feedbackOf({ feedback: "" }),
      },
      { composed: "café", decomposed: "café", empty: undefined },
    );
  });
});
