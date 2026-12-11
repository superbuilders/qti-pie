/**
 * TimeBack's upload items, graded by the core's own compile of the converted content as TimeBack's
 * entry graded them as stored: an item of the store's shape (`base-type="file"` response, a
 * `qti-upload-interaction`, SCORE declared, no response processing), and each answer TimeBack's
 * client posts for it (a file's name, a base64 payload, nothing), bound by TimeBack's binding,
 * graded and summarised; the summary on the core over the converter's repairs (STORE-DECLARE's
 * rules and shims, every tree repair) equals the summary on TimeBack's entry over the item as
 * stored. The oracle is TimeBack's entry, run beside it while it stands.
 */
import { assert, describe, it } from "@effect/vitest";
import {
  compileTimeBackItem,
  timeBackResponses,
  timeBackSummary,
} from "#processing/alpha/timeback.ts";
import {
  codemodTimeBack,
  repairedTree,
  treeFallbacks,
} from "#processing/alpha/timeback-repairs.ts";
import { compileItem } from "#processing/entries.ts";
import type { CompiledItem } from "#processing/program.ts";
import { noRubrics } from "#processing/rubric.ts";
import type { Summary } from "#processing/summary.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { gradedOnce, rootOf } from "#processing/test/xml.ts";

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

describe("TimeBack's upload items", () => {
  it.effect(
    "grade every posted answer on the core over the converted content as on TimeBack's entry",
    (ctx) => {
      const old = compileTimeBackItem(upload, rootOf, { sha256: "a".repeat(64) }, noGraderHost);
      const stored = old.ok ? old.value : assert.fail(old.refusal.detail);
      const converted = compileItem(
        repairedTree(
          rootOf(codemodTimeBack(upload)?.xml ?? upload),
          new Set(treeFallbacks.map(({ id }) => id)),
        ).root,
        { sha256: "a".repeat(64) },
        noRubrics,
      );
      const item = converted.ok ? converted.value : assert.fail(converted.refusal.detail);

      return everyMember(
        ctx,
        {
          box: "a file's name, a base64 payload, an empty text, and no response posted",
          members: answers,
          oracle: "TimeBack's entry, compileTimeBackItem, on the item as stored",
          suite: "processing/alpha/timeback-upload",
        },
        (posted) => {
          assert.deepStrictEqual(summarised(item, posted), summarised(stored, posted));
        },
      );
    },
  );
});
