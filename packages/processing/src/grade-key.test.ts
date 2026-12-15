/**
 * A grade is a `Graded` value only as an entry minted it (`#processing/grade.ts`): no literal of
 * its fields, no grade spread with its score or its outcomes replaced, and no plain result passed
 * where a grade is required is one, so the ledger's write of a grade writes only what the
 * evaluator computed. Oracle: the compiler, each negative a `@ts-expect-error` tsc refuses where
 * no error follows it; the positive, a match_correct item's grade, minted by `gradeAnswerWith`.
 */
import { assert, describe, it } from "@effect/vitest";
import type { AnswerGrade, Graded, SittingGrade, SittingInput } from "#processing/grade.ts";
import { completePendingWith, proofOf } from "#processing/grade.ts";
import { operatorTable } from "#processing/operators/table.ts";
import { compiledFrom, gradedOnce } from "#processing/test/xml.ts";
import { single, textValue } from "#processing/value.ts";

/**
 * A one-choice item scored by match_correct, its correct response `A`.
 */
const xml = `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="I" title="I" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration><qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">a</qti-simple-choice><qti-simple-choice identifier="B">b</qti-simple-choice></qti-choice-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/></qti-assessment-item>`;

describe("a grade's key", () => {
  it("only an entry mints a grade", () => {
    const item = compiledFrom(xml);
    if (!item.ok) {
      return assert.fail(`${item.refusal.code}: ${item.refusal.detail}`);
    }

    const grade = gradedOnce(
      item.value,
      new Map([["RESPONSE", textValue("identifier", "B")]]),
      new Map(),
    );
    if ("failure" in grade || grade.result.kind !== "done") {
      return assert.fail("the item grades done");
    }

    const { result } = grade;
    const fields: AnswerGrade = { responses: grade.responses, result };

    // @ts-expect-error a grade's fields are no grade: only an entry mints one
    const handBuilt: Graded<AnswerGrade> = fields;
    // @ts-expect-error a grade spread with its score replaced is no grade: the spread drops its key
    const rescored: Graded<AnswerGrade> = {
      ...grade,
      result: { ...result, credit: { earned: 1, kind: "full", maximum: 1 } },
    };
    // @ts-expect-error a grade spread with its outcomes replaced is no grade: the spread drops its key
    const reoutcomed: Graded<AnswerGrade> = {
      ...grade,
      result: { ...result, outcomes: new Map([["SCORE", single("float", 1)]]) },
    };
    // @ts-expect-error proofOf reads a minted grade's proof, never a result built by hand
    const proof = proofOf(fields);
    const sitting: SittingGrade = { demands: [], kind: "pending", members: [] };
    const complete = (input: SittingInput) =>
      completePendingWith(operatorTable, {
        ...input,
        // @ts-expect-error a completion takes the pending grade an entry minted, never one built by hand
        pendingGrade: sitting,
      });

    assert.strictEqual(proofOf(grade).responses[0]?.saved.kind, "posted");
    assert.isDefined([handBuilt, rescored, reoutcomed, proof, complete]);
  });
});
