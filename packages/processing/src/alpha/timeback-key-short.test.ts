/**
 * Items whose own key earns less than their maximum (`key-short`, METIS-CARRY's G17) are compiled
 * and graded, a warning beside their program, never a refusal (QTI-service's ruling of
 * 2026-12-12): TimeBack's old service graded every such item, so a child's answer is graded as it
 * was, and the authors are told. The oracle is real fixtures with known answers: items of
 * TimeBack's store (DEC31's census) that the core refused `key-short` and upstream (beyond-qti-2
 * 9d08345 over qti-pie 9b4f7067) graded, each with the key upstream posted and the score and
 * correctness it replied (`alpha/fixtures/key-short/upstream.tsv`), one item of each shape the
 * census found most: text entries, inline choices, a choice beside a text entry, a graphic gap
 * match, a choice. QTI-service's census over all 5,545 holds the rest.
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
import { summaryOf } from "#processing/summary.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { gradedOnce } from "#processing/test/xml.ts";

/**
 * The feedback of a grade no outside grader decided: none.
 */
const noGraderFeedback: string | undefined = undefined;

/**
 * One fixture: the item, the key upstream posted, and what upstream replied.
 */
interface Fixture {
  readonly correct: boolean;
  readonly item: string;
  readonly posted: Readonly<Record<string, string | readonly string[]>>;
  readonly score: number;
}

/**
 * A fixture file's text.
 *
 * @param name - The file, in `alpha/fixtures/key-short/`.
 * @returns Its text.
 */
const fixture = (name: string): string =>
  readFileSync(new URL(`fixtures/key-short/${name}`, import.meta.url), "utf8");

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
    const [item = "", posted = "{}", score = "", correct = ""] = line.split("\t");

    return {
      correct: correct === "true",
      item,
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

describe("an item whose own key falls short of its maximum", () => {
  it.effect(
    "compiles with a key-short warning and grades the key at upstream's score and correctness",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "a TimeBack store item of each shape DEC31's census found refused key-short: text entries scoring 1 and 0, inline choices scoring 0 and 0.9999, a choice beside a text entry, three blanks of mixed kinds, a graphic gap match, a choice",
          members: members(),
          oracle:
            "upstream's reply to each item's key (beyond-qti-2 9d08345, qti-pie 9b4f7067), recorded by QTI-service's compile census over DEC31",
          suite: "processing/alpha/key-short-graded",
        },
        ({ correct, item, posted, score }) => {
          const stored = fixture(`${item}.xml`);
          const compiled = repairedItem(stored, { sha256: "0".repeat(64) }, () => true);
          if (!compiled.ok) {
            assert.fail(`${item}: ${compiled.refusal.code}: ${compiled.refusal.detail}`);
          }

          assert.deepStrictEqual(
            compiled.value.warnings.map(({ code }) => code),
            ["key-short"],
            item,
          );
          const identity = choiceIdentity(gapBins(repeatedGaps(repairedRoot(stored)).root).root);
          const answer =
            identity.kind === "renamed" ? renamedAnswers(identity.renames, posted) : posted;
          const bound = timeBackResponses(compiled.value, answer);
          if (bound.kind !== "responses") {
            assert.fail(`${item}: the key's binding refused`);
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
        },
      ),
  );
});
