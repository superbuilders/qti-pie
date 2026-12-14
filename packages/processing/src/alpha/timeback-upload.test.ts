/**
 * TimeBack's upload items, graded by the core's own compile of the converted content as TimeBack's
 * entry graded them as stored: an item of the store's shape (`base-type="file"` response, a
 * `qti-upload-interaction`, SCORE declared, no response processing), and each answer TimeBack's
 * client posts for it (a file's name, a base64 payload, nothing), bound by TimeBack's binding,
 * graded and summarised. The oracle is TimeBack's entry, run beside the core over the same answers
 * in the commit before its deletion (`test(processing): TimeBack's upload items grade every posted
 * answer ...`), whose summary for every answer is the fixture here: score 0, incorrect, full marks
 * 1 (the full-marks repair's), feedback Incorrect.
 */
import { assert, describe, it } from "@effect/vitest";
import { repairedItem } from "#processing/alpha/test/timeback.ts";
import { timeBackResponses, timeBackSummary } from "#processing/alpha/service.ts";
import type { CompiledItem } from "#processing/program.ts";
import type { Summary } from "#processing/summary.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { gradedOnce } from "#processing/test/xml.ts";

/**
 * QTI 3.0.1's namespace, as an item writes it.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * A service that hands no attempt off: the item holds no AsyncScore.
 *
 * @returns No.
 */
const noGraderHost = (): boolean => false;

/**
 * An upload item as TimeBack's store holds it (`Upload Interaction`, a letter's sound recorded).
 */
const upload = `<qti-assessment-item xmlns="${ns}" identifier="u" title="Upload Interaction" adaptive="false" time-dependent="false" xml:lang="en-US"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="file" /><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-item-body><qti-upload-interaction response-identifier="RESPONSE"><qti-prompt><div class="prompt-upload-interaction"><p>What is the sound for this letter?</p></div><p>G</p></qti-prompt></qti-upload-interaction></qti-item-body></qti-assessment-item>`;

/**
 * The answers TimeBack's client posts for an upload: a file's name, a base64 payload, nothing.
 */
const answers = [
  { RESPONSE: "essay.pdf" },
  { RESPONSE: "data:application/pdf;base64,JVBERi0xLjQKJcOkw7zDtsOfCjIgMCBvYmoK" },
  { RESPONSE: "" },
  {},
] as const satisfies readonly Readonly<Record<string, string>>[];

/**
 * An answer's summary: bound by TimeBack's binding, graded, summarised.
 *
 * @param item - The compiled item.
 * @param posted - The posted answer.
 * @returns The summary.
 */
const summarised = (item: CompiledItem, posted: Readonly<Record<string, string>>): Summary => {
  const bound = timeBackResponses(item, posted);
  if (bound.kind === "refused") {
    return assert.fail("an upload's answer is never refused");
  }

  const grade = gradedOnce(item, bound.values, new Map());

  return timeBackSummary(item, "failure" in grade ? grade : grade.result, new Map());
};

/**
 * TimeBack's entry's summary of every answer to the upload, before its deletion.
 */
const entrySummary: Summary = {
  correct: false,
  feedback: { identifier: "incorrect", value: "Incorrect" },
  fullMarks: 1,
  kind: "graded",
  score: 0,
};

describe("TimeBack's upload items", () => {
  it.effect(
    "grade every posted answer on the core over the converted content as TimeBack's entry did",
    (ctx) => {
      const converted = repairedItem(upload, { sha256: "a".repeat(64) }, noGraderHost);
      const item = converted.ok ? converted.value : assert.fail(converted.refusal.detail);

      return everyMember(
        ctx,
        {
          box: "a file's name, a base64 payload, an empty text, and no response posted",
          members: answers,
          oracle:
            "TimeBack's entry, compileTimeBackItem, on the item as stored, recorded before its deletion",
          suite: "processing/alpha/timeback-upload",
        },
        (posted) => {
          assert.deepStrictEqual(summarised(item, posted), entrySummary);
        },
      );
    },
  );
});
