/**
 * `rubric-score` through a whole answer (the rubric design of 2026-12-09, C6's answers): the
 * essay item of `#processing/test/rubric-item.ts`, graded against its rubric version (ideas top 2
 * weight 1, conventions top 1 weight 2, conventions capped at 0 while ideas is 0):
 *
 * - A blank essay (NULL, empty, white space alone, markup holding only white space, zero-width
 *   characters alone, empty math boxes alone) and the given sentence typed back (its markup and
 *   white space aside, its punctuation exact) score 0 with their zero-check and ask the grader
 *   nothing; blank is read as TimeBack's old service read an essay, its binding's `normalize-text`
 *   (beyond-qti-2 0f3d7b96 `normalize-text.ts`) before the item's `markup-text` and
 *   `normalize-space`, so an empty math box inside markup is an essay, as it was there;
 * - Any other essay, a punctuation fix of the given sentence among them, is sent for grading: the
 *   attempt is pending on its one demand, which carries its rubric version;
 * - The grader's reply is a level for each criterion, scored by the version's arithmetic, or a
 *   zero-check of its own (`refusal`, `copied`, `wrong-sentence`), which scores 0 with its reason;
 * - Any other reply (a criterion missing, unknown or twice; a level outside its range, which is never
 *   clamped, or no whole number; a score) is a decline, which leaves the demand open.
 *
 * Each expectation is written by hand from the design and QTI 3.0.1.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { rubricReply } from "#processing/alpha/operators/rubric-score.ts";
import type { RecordedReply } from "#processing/operator.ts";
import {
  rubricItemXml,
  essayRubric,
  essayRubrics,
  gradedRules,
} from "#processing/test/rubric-item.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { compiledAgainst, gradedOnce } from "#processing/test/xml.ts";
import { nullOf, textValue } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";

/**
 * The sentence the question gives.
 */
const given = "Dad freed the pup.";

/**
 * What an answer gave: its SCORE and zero-check where done, or that it waits on one demand.
 */
type Outcome =
  | { readonly kind: "done"; readonly score: number; readonly zeroCheck: string | undefined }
  | { readonly kind: "pending"; readonly rubric: string }
  | { readonly kind: string };

/**
 * The outcome of one answer to the essay, the grader's reply recorded where given.
 *
 * @param response - The response, none for NULL.
 * @param reply - The grader's reply, if recorded.
 * @returns The outcome.
 */
const answered = (response: string | undefined, reply: RecordedReply | undefined): Outcome => {
  const compiled = compiledAgainst(rubricItemXml(gradedRules(given), "4", ""), essayRubrics);
  const item = compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
  const value: Value =
    response === undefined
      ? nullOf({ base: "string", cardinality: "single" })
      : textValue("string", response);
  const first = gradedOnce(
    item,
    new Map([
      ["OTHER", nullOf({ base: "string", cardinality: "single" })],
      ["RESPONSE", value],
    ]),
    new Map(),
  );
  if ("failure" in first) {
    return { kind: `failed: ${first.failure.kind}` };
  }

  const outcomeOf = (result: typeof first.result): Outcome => {
    switch (result.kind) {
      case "done": {
        const score = result.outcomes.get("SCORE");
        const grade = result.outcomes.get("GRADE");
        const check =
          grade?.kind === "record"
            ? grade.fields.find((field) => field.name === "zero-check")?.value
            : undefined;

        return score?.kind === "single" && score.base === "float"
          ? {
              kind: "done",
              score: score.value,
              zeroCheck:
                check?.kind === "single" && check.base === "identifier" ? check.value : undefined,
            }
          : { kind: `SCORE ${score?.kind ?? "absent"}` };
      }
      case "pending": {
        const [demand, ...more] = result.demands;

        return demand === undefined || more.length > 0
          ? { kind: `${String(result.demands.length)} demands` }
          : {
              kind: "pending",
              rubric: `${demand.rubric?.family ?? "none"} ${String(demand.rubric?.version ?? 0n)}`,
            };
      }
      case "refused":
      case "unscored": {
        return { kind: result.kind };
      }
    }
  };
  const before = outcomeOf(first.result);
  if (reply === undefined || first.result.kind !== "pending") {
    return before;
  }

  const [demand] = first.result.demands;
  const answer = rubricReply(essayRubric, reply);
  if (demand === undefined || answer.kind === "decline") {
    return answer.kind === "decline" ? { kind: `decline: ${answer.reason}` } : before;
  }

  const second = gradedOnce(
    item,
    new Map([
      ["OTHER", nullOf({ base: "string", cardinality: "single" })],
      ["RESPONSE", value],
    ]),
    new Map([[demand.place, { kind: "answered", value: answer.value }]]),
  );

  return "failure" in second
    ? { kind: `failed: ${second.failure.kind}` }
    : outcomeOf(second.result);
};

/**
 * A levels reply.
 *
 * @param ideas - The ideas level.
 * @param conventions - The conventions level.
 * @returns The reply.
 */
const levels = (ideas: number, conventions: number): RecordedReply => ({
  feedback: "Clear thesis.",
  kind: "levels",
  levels: [
    { criterion: "ideas", level: ideas },
    { criterion: "conventions", level: conventions },
  ],
});

/**
 * Each case: a response, the reply recorded (none where the grader is never asked, or not yet),
 * and what the answer must give.
 */
const cases: readonly (readonly [
  string,
  string | undefined,
  RecordedReply | undefined,
  Outcome,
])[] = [
  ["NULL", undefined, undefined, { kind: "done", score: 0, zeroCheck: "blank" }],
  ["empty", "", undefined, { kind: "done", score: 0, zeroCheck: "blank" }],
  ["white space alone", "  \n\t ", undefined, { kind: "done", score: 0, zeroCheck: "blank" }],
  [
    "markup holding white space",
    "<p> </p>",
    undefined,
    { kind: "done", score: 0, zeroCheck: "blank" },
  ],
  [
    "zero-width characters alone, as normalize-text reads a typed text",
    "\u200B\u200C\u200D\uFEFF",
    undefined,
    { kind: "done", score: 0, zeroCheck: "blank" },
  ],
  [
    "empty math boxes and spaces alone, no answer to normalize-text",
    "\u25A2 \u25A2",
    undefined,
    { kind: "done", score: 0, zeroCheck: "blank" },
  ],
  [
    "markup holding a zero-width space",
    "<p>\u200B</p>",
    undefined,
    { kind: "done", score: 0, zeroCheck: "blank" },
  ],
  [
    "an empty math box in markup, which TimeBack's old service read as an essay",
    "<p>\u25A2</p>",
    undefined,
    { kind: "pending", rubric: "essay 1" },
  ],
  [
    "the given sentence typed back",
    given,
    undefined,
    { kind: "done", score: 0, zeroCheck: "repeat" },
  ],
  [
    "the given sentence in markup, its spaces doubled",
    "<p>Dad  freed the\npup.</p>",
    undefined,
    { kind: "done", score: 0, zeroCheck: "repeat" },
  ],
  [
    "a punctuation fix of the given sentence",
    "Dad freed the pup!",
    undefined,
    { kind: "pending", rubric: "essay 1" },
  ],
  [
    "a real essay",
    "At dawn, Dad freed the pup from the fence.",
    undefined,
    { kind: "pending", rubric: "essay 1" },
  ],
  [
    "a real essay, every level at its top",
    "At dawn, Dad freed the pup from the fence.",
    levels(2, 1),
    { kind: "done", score: 4, zeroCheck: undefined },
  ],
  [
    "a real essay, conventions capped while ideas is 0",
    "At dawn, Dad freed the pup from the fence.",
    levels(0, 1),
    { kind: "done", score: 0, zeroCheck: undefined },
  ],
  [
    "a real essay, ideas 1 and conventions 1",
    "At dawn, Dad freed the pup from the fence.",
    levels(1, 1),
    { kind: "done", score: 3, zeroCheck: undefined },
  ],
  ...(["refusal", "copied", "wrong-sentence", "off-prompt"] as const).map(
    (check) =>
      [
        `a copied passage, a refusal or a wrong sentence, judged by the grader: ${check}`,
        "Once upon a time the pup ran through the gate, as the passage says.",
        { check, feedback: "", kind: "zero-check" },
        { kind: "done", score: 0, zeroCheck: check },
      ] as const,
  ),
  [
    "a reply missing a criterion",
    "At dawn, Dad freed the pup.",
    { feedback: "", kind: "levels", levels: [{ criterion: "ideas", level: 2 }] },
    { kind: "decline: criteria" },
  ],
  [
    "a reply naming an unknown criterion",
    "At dawn, Dad freed the pup.",
    {
      feedback: "",
      kind: "levels",
      levels: [
        { criterion: "ideas", level: 2 },
        { criterion: "voice", level: 1 },
      ],
    },
    { kind: "decline: criteria" },
  ],
  [
    "a reply naming a criterion twice",
    "At dawn, Dad freed the pup.",
    {
      feedback: "",
      kind: "levels",
      levels: [
        { criterion: "ideas", level: 2 },
        { criterion: "ideas", level: 2 },
        { criterion: "conventions", level: 1 },
      ],
    },
    { kind: "decline: criteria" },
  ],
  [
    "a level above its top",
    "At dawn, Dad freed the pup.",
    levels(3, 1),
    { kind: "decline: out-of-range" },
  ],
  [
    "a level below 0",
    "At dawn, Dad freed the pup.",
    levels(2, -1),
    { kind: "decline: out-of-range" },
  ],
  [
    "a fractional level",
    "At dawn, Dad freed the pup.",
    levels(1.5, 1),
    { kind: "decline: out-of-range" },
  ],
  [
    "a level no number",
    "At dawn, Dad freed the pup.",
    levels(Number.NaN, 1),
    { kind: "decline: not-finite" },
  ],
  [
    "a score",
    "At dawn, Dad freed the pup.",
    { feedback: "", kind: "score", score: 4 },
    { kind: "decline: kind" },
  ],
];

describe("rubric-score through an answer", () => {
  it.effect(
    "scores a blank essay and the given sentence typed back 0 with their zero-check and no request, sends any other essay for grading against its rubric version, and scores the grader's levels or zero-check, declining any other reply",
    (ctx) => {
      const [first, ...rest] = cases.map(([name]) => name);

      return everyMember(
        ctx,
        {
          box: "seven blank essays, an empty math box in markup, the given sentence typed back twice, its punctuation fix, a real essay over three replies, each grader zero-check, and seven malformed replies",
          members: [first ?? assert.fail("a case"), ...rest],
          oracle:
            "the rubric design of 2026-12-09 with C6's answers: the zero-checks, the reply's tagged union, decline never clamp",
          suite: "processing/alpha/rubric-score-answer",
        },
        (name) => {
          const [, response, reply, expected] =
            cases.find(([each]) => each === name) ?? assert.fail(name);
          assert.deepStrictEqual(answered(response, reply), expected, name);
        },
      );
    },
  );
});
