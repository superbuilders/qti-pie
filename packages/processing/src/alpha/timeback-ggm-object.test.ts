/**
 * TimeBack's graph widgets whose background is a `qti-object` (QTI-service's ruling of
 * 2026-12-11, choice (a)): the codemod's `ggm-image` writes it an HTML `object`, which QTI 3.0.1
 * §5.60.7 admits as a graphic gap match's image, with its `data` and size as written, and adds no
 * second image. The oracle is upstream's own reply to each item's posted key, real store items
 * (`alpha/fixtures/ggm-object/upstream.tsv`); over QTICONVERT's list of 196 such items, the 109
 * upstream graded each grade their key 1 as upstream did.
 */
import { readFileSync } from "node:fs";
import { assert, describe, it } from "@effect/vitest";
import { timeBackResponses } from "#processing/alpha/service.ts";
import { repairedItem } from "#processing/alpha/test/timeback.ts";
import { summaryOf } from "#processing/summary.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { postedOnce } from "#processing/test/xml.ts";

/**
 * No outside grader's feedback: these items call none.
 */
const noGraderFeedback: string | undefined = undefined;

/**
 * One fixture: the item, its posted key, and upstream's reply to it.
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
 * @param name - The file, in `alpha/fixtures/ggm-object/`.
 * @returns Its text.
 */
const fixture = (name: string): string =>
  readFileSync(new URL(`fixtures/ggm-object/${name}`, import.meta.url), "utf8");

/**
 * A posting as the manifest writes it, JSON: each response's text or texts.
 *
 * @param text - The JSON.
 * @returns The posting.
 */
const postingOf = (text: string): Fixture["posted"] => {
  const read: unknown = JSON.parse(text);
  if (typeof read !== "object" || read === null) {
    return assert.fail("a posting is an object");
  }

  return Object.fromEntries(
    Object.entries(read).map(([response, given]: [string, unknown]) => [
      response,
      typeof given === "string"
        ? given
        : Array.isArray(given)
          ? given.map(String)
          : assert.fail("a posting holds texts"),
    ]),
  );
};

/**
 * The manifest's fixtures, at least one.
 *
 * @returns Them.
 */
const fixtures = (): readonly [Fixture, ...Fixture[]] => {
  const [first, ...rest] = fixture("upstream.tsv")
    .split("\n")
    .slice(1)
    .filter((line) => line !== "")
    .map((line): Fixture => {
      const [item = "", posted = "{}", score = "", correct = ""] = line.split("\t");

      return { correct: correct === "true", item, posted: postingOf(posted), score: Number(score) };
    });

  return first === undefined ? assert.fail("no fixtures") : [first, ...rest];
};

describe("a graph widget whose background is a qti-object", () => {
  it.effect(
    "compiles with the background written an object and grades its posted key as upstream",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "TimeBack store items whose graphic gap match draws its background as a qti-object holding a data: SVG",
          members: fixtures(),
          oracle:
            "upstream's reply to each item's posted key (beyond-qti-2 9d08345 over qti-pie 9b4f7067), QTI-service's compile census over DEC31",
          suite: "processing/alpha/ggm-object-fixtures",
        },
        ({ correct, item, posted, score }) => {
          const compiled = repairedItem(
            fixture(`${item}.xml`),
            { sha256: "0".repeat(64) },
            () => true,
          );
          const value = compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
          const bound = timeBackResponses(value, posted);
          const grade = postedOnce(
            value,
            bound.kind === "responses" ? bound.values : assert.fail("the key binds"),
            new Map(),
          );
          const summary = summaryOf(
            value,
            "failure" in grade ? grade : grade.result,
            noGraderFeedback,
          );
          assert.deepStrictEqual(
            summary.kind === "graded"
              ? { correct: summary.correct, score: summary.score }
              : summary.kind,
            { correct, score },
          );
        },
      ),
  );
});
