/**
 * Items that write their response rules as children of the item, outside any
 * `qti-response-processing` (four in TimeBack's store, DEC31's census and T0's), are graded as the
 * old service graded them: by the program the codemod's `rp-declare` inserts (the `match_correct`
 * template), their own rules, which the old service never ran, dropped. So the item holds one
 * processing and declares no outcome those rules set, and its reply reports none (an outcome its
 * rules set, FEEDBACK-INLINE, echoed the learner's answer). The oracle is real fixtures with known
 * answers: each item with its key and one wrong answer, posted to upstream (beyond-qti-2 9d08345
 * over qti-pie 9b4f7067, its own `compileTimeBackItem`), and the score, correctness and outcomes it
 * replied (`alpha/fixtures/item-level-rules/upstream.tsv`).
 */
import { readFileSync } from "node:fs";
import { assert, describe, it } from "@effect/vitest";
import { timeBackResponses } from "#processing/alpha/service.ts";
import { repairedItem, repairedRoot } from "#processing/alpha/test/timeback.ts";
import {
  choiceIdentity,
  gapBins,
  renamedAnswers,
  repeatedGaps,
} from "#processing/alpha/timeback-repairs.ts";
import { candidateOutcomes, summaryOf } from "#processing/summary.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { gradedOnce } from "#processing/test/xml.ts";
import { qtiChildren } from "#processing/xml.ts";

/**
 * The feedback of a grade no outside grader decided: none.
 */
const noGraderFeedback: string | undefined = undefined;

/**
 * One fixture: the item, the answer posted to upstream, and what upstream replied: its score, its
 * correctness and the outcomes its reply reported, by identifier.
 */
interface Fixture {
  readonly correct: boolean;
  readonly item: string;
  readonly outcomes: Readonly<Record<string, unknown>>;
  readonly posted: Readonly<Record<string, string | readonly string[]>>;
  readonly score: number;
}

/**
 * The built-in variables, which upstream's reply leaves out (QTI 3.0.1 §2.2.2; beyond-qti-2
 * 9d08345 `process.ts`, `BUILT_IN`).
 */
const builtIn: ReadonlySet<string> = new Set(["completionStatus", "duration", "numAttempts"]);

/**
 * A fixture file's text.
 *
 * @param name - The file, in `alpha/fixtures/item-level-rules/`.
 * @returns Its text.
 */
const fixture = (name: string): string =>
  readFileSync(new URL(`fixtures/item-level-rules/${name}`, import.meta.url), "utf8");

/**
 * A posted answer as the manifest writes it: each response's text, or texts.
 *
 * @param parsed - The manifest's JSON, parsed.
 * @returns The answer.
 */
const postedOf = (parsed: unknown): Fixture["posted"] => {
  const answer: Record<string, string | readonly string[]> = {};
  if (typeof parsed !== "object" || parsed === null) {
    return assert.fail("a posted answer is an object");
  }

  for (const [response, value] of Object.entries(parsed)) {
    if (typeof value === "string") {
      answer[response] = value;
    } else if (Array.isArray(value) && value.every((each) => typeof each === "string")) {
      answer[response] = value.map(String);
    } else {
      assert.fail(`${response}: a text or texts`);
    }
  }

  return answer;
};

/**
 * Every fixture, from the manifest.
 */
const fixtures: readonly Fixture[] = fixture("upstream.tsv")
  .split("\n")
  .slice(1)
  .filter((line) => line !== "")
  .map((line) => {
    const [item = "", posted = "{}", score = "", correct = "", outcomes = "{}"] = line.split("\t");
    const reported: unknown = JSON.parse(outcomes);

    return {
      correct: correct === "true",
      item,
      outcomes:
        typeof reported === "object" && reported !== null
          ? Object.fromEntries(Object.entries(reported))
          : assert.fail(`${item}: the outcomes are an object`),
      posted: postedOf(JSON.parse(posted)),
      score: Number(score),
    };
  });

/**
 * The manifest's fixtures, at least one.
 *
 * @returns Them.
 */
const members = (): readonly [Fixture, ...Fixture[]] => {
  const [first, ...rest] = fixtures;

  return first === undefined ? assert.fail("no fixtures") : [first, ...rest];
};

describe("an item whose response rules stand outside any processing", () => {
  it.effect(
    "is graded by the program the old service ran, each answer at upstream's score, correctness and outcomes",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "every TimeBack store item DEC31 and T0 hold whose response rules are children of the item: a float, a string list, an identifier and a word, each with its key and one wrong answer",
          members: members(),
          oracle:
            "upstream's reply to each answer (beyond-qti-2 9d08345, qti-pie 9b4f7067's compileTimeBackItem): its score and correctness, recorded by QTI-service's compile census over DEC31, and its outcomes",
          suite: "processing/alpha/item-level-rules-graded",
        },
        ({ correct, item, outcomes, posted, score }) => {
          const stored = fixture(`${item}.xml`);
          const compiled = repairedItem(stored, { sha256: "0".repeat(64) }, () => true);
          if (!compiled.ok) {
            assert.fail(`${item}: ${compiled.refusal.code}: ${compiled.refusal.detail}`);
          }

          assert.deepStrictEqual(
            qtiChildren(repairedRoot(stored))
              .filter(
                (child) =>
                  !child.local.endsWith("-declaration") &&
                  child.local !== "qti-item-body" &&
                  child.local !== "qti-stylesheet",
              )
              .map((child) => child.local),
            ["qti-response-processing"],
            item,
          );
          const identity = choiceIdentity(gapBins(repeatedGaps(repairedRoot(stored)).root).root);
          const answer =
            identity.kind === "renamed" ? renamedAnswers(identity.renames, posted) : posted;
          const bound = timeBackResponses(compiled.value, answer);
          if (bound.kind !== "responses") {
            assert.fail(`${item}: the answer's binding refused`);
          }

          const grade = gradedOnce(compiled.value, bound.values, new Map());
          const summary = summaryOf(
            compiled.value,
            "failure" in grade ? grade : grade.result,
            noGraderFeedback,
          );
          assert.deepStrictEqual(
            summary.kind === "graded" ? [summary.score, summary.correct] : summary.kind,
            [score, correct],
            item,
          );
          const result = "failure" in grade ? grade : grade.result;
          if (result.kind !== "done") {
            assert.fail(`${item}: the answer's grade is done`);
          }

          assert.deepStrictEqual(
            Object.fromEntries(
              [...candidateOutcomes(compiled.value, result)]
                .filter(([identifier]) => !builtIn.has(identifier))
                .map(([identifier, value]) => [
                  identifier,
                  value.kind === "single" ? value.value : value.kind,
                ]),
            ),
            outcomes,
            item,
          );
        },
      ),
  );
});
