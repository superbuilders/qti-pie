/**
 * Rubric-score's draws through a whole answer: which draws an item's processing reaches, and the
 * SCORE once their replies are in. Two items, each answered once as the member of a test whose
 * item session control validates responses (QTI 3.0.1 §7.19.7), with the replies recorded for
 * each draw (by its ordinal among the document's `rubric-score` operators, first is 0):
 *
 * - The essay: a response its own rule finds empty (NULL, or nothing but whitespace and markup once
 *   `markup-text` and `normalize-space` read it) scores 0 and reaches no draw; any other is scored
 *   by two draws, pending on each unrecorded, else done with the better reply.
 * - The wave: pending on its first draw until it is recorded; under 1, done at 0; at 1 or more,
 *   pending on its second draw until it is recorded, then done at its reply.
 *
 * The expectations were written by hand from QTI 3.0.1 and the operator's contract (they came from
 * ledger's results suite, by way of the deleted differential oracle), never read back from a
 * grader.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { compileItemWith } from "#processing/compile/document.ts";
import { gradeAnswerWith } from "#processing/grade.ts";
import { operatorTable } from "#processing/operators/table.ts";
import type { Evaluation } from "#processing/run.ts";
import { takeWith } from "#processing/session.ts";
import { processingSeed } from "#processing/stream.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { validatingMember } from "#processing/test/members.ts";
import { rootOf } from "#processing/test/xml.ts";
import { nullOf, recordOf, single, textValue } from "#processing/value.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * QTI 3.0.1's assessment item namespace.
 */
const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * Alpha's custom operators' definition prefix.
 */
const alpha = "tag:superbuilders.school,2026:qti/custom-operator/";

/**
 * Both items' MAXSCORE default, every draw's `maximum` operand.
 */
const essayMaximum = 2;

/**
 * One draw of `rubric-score` into `DRAW_<n>`: the response, the rubric group, the maximum and the
 * draw's number.
 *
 * @param n The draw's number, from 1.
 * @returns The rule.
 */
const draw = (n: number): string =>
  `<qti-set-outcome-value identifier="DRAW_${String(n)}"><qti-custom-operator class="rubric-score" definition="${alpha}rubric-score"><qti-variable identifier="RESPONSE"/><qti-base-value base-type="identifier">RUBRIC</qti-base-value><qti-default identifier="MAXSCORE"/><qti-base-value base-type="integer">${String(n)}</qti-base-value></qti-custom-operator></qti-set-outcome-value>`;

/**
 * The declarations and body both items share.
 *
 * @param identifier The item's identifier.
 * @returns The item's text up to its response processing.
 */
const head = (identifier: string): string =>
  `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="${identifier}" title="${identifier}" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>${String(essayMaximum)}</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="DRAW_1" cardinality="record" view="author"/><qti-outcome-declaration identifier="DRAW_2" cardinality="record" view="author"/><qti-item-body><qti-rubric-block use="ext:criteria" view="scorer" id="RUBRIC"><qti-content-body><p>Award 2 for a force named with its direction.</p></qti-content-body></qti-rubric-block><qti-extended-text-interaction response-identifier="RESPONSE"/></qti-item-body>`;

/**
 * The essay: an empty response scores 0 and reaches no draw; any other is scored by two draws,
 * SCORE the better reply.
 */
const essayXml = `${head("essay")}<qti-response-processing><qti-response-condition><qti-response-if><qti-is-null><qti-custom-operator class="normalize-space" definition="${alpha}normalize-space"><qti-custom-operator class="markup-text" definition="${alpha}markup-text"><qti-variable identifier="RESPONSE"/></qti-custom-operator></qti-custom-operator></qti-is-null><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else>${draw(1)}${draw(2)}<qti-set-outcome-value identifier="SCORE"><qti-max><qti-multiple><qti-field-value field-identifier="score"><qti-variable identifier="DRAW_1"/></qti-field-value><qti-field-value field-identifier="score"><qti-variable identifier="DRAW_2"/></qti-field-value></qti-multiple></qti-max></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing>
</qti-assessment-item>`;

/**
 * The wave: its second draw is reached only where the first draw's reply is 1 or more, SCORE then
 * the second's; under 1, SCORE 0.
 */
const waveXml = `${head("wave")}<qti-response-processing>${draw(1)}<qti-response-condition><qti-response-if><qti-gte><qti-field-value field-identifier="score"><qti-variable identifier="DRAW_1"/></qti-field-value><qti-base-value base-type="float">1</qti-base-value></qti-gte>${draw(2)}<qti-set-outcome-value identifier="SCORE"><qti-field-value field-identifier="score"><qti-variable identifier="DRAW_2"/></qti-field-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing>
</qti-assessment-item>`;

/**
 * What the answer must give: pending on the draws it reached unrecorded (by ordinal), or done with
 * SCORE.
 */
type Expected =
  | { readonly kind: "done"; readonly score: number }
  | { readonly draws: readonly number[]; readonly kind: "pending" };

/**
 * One case: its item, its response (none is NULL), the reply recorded for each draw by ordinal
 * (none unrecorded), and what the answer must give.
 */
interface DrawCase {
  readonly expected: Expected;
  readonly item: "essay" | "wave";
  readonly replies: readonly [number | undefined, number | undefined];
  readonly response: string | undefined;
}

/**
 * The essay's responses, each with whether its rule finds it empty.
 */
const essayResponses: readonly (readonly [string | undefined, boolean])[] = [
  ["A push.", false],
  [undefined, true],
  ["  \n\t ", true],
  ["<p> </p>", true],
];

/**
 * The replies a draw may be recorded with, or none.
 */
const replies: readonly (number | undefined)[] = [undefined, 0, 1, 1.5, 2];

/**
 * The essay's expectation: an empty response scores 0 and demands nothing; another is pending on
 * each draw unrecorded, else done with the better reply.
 *
 * @param empty Whether the response is empty.
 * @param first The first draw's reply.
 * @param second The second draw's reply.
 * @returns The expectation.
 */
const essayExpectedOf = (
  empty: boolean,
  first: number | undefined,
  second: number | undefined,
): Expected => {
  if (empty) {
    return { kind: "done", score: 0 };
  }

  if (first === undefined || second === undefined) {
    return {
      draws: [first === undefined ? [0] : [], second === undefined ? [1] : []].flat(),
      kind: "pending",
    };
  }

  return { kind: "done", score: Math.max(first, second) };
};

/**
 * The wave's expectation: pending on the first draw until it is recorded; under 1, done at 0; at 1
 * or more, pending on the second until it is recorded, then done at its reply.
 *
 * @param first The first draw's reply.
 * @param second The second draw's reply.
 * @returns The expectation.
 */
const waveExpectedOf = (first: number | undefined, second: number | undefined): Expected => {
  if (first === undefined) {
    return { draws: [0], kind: "pending" };
  }

  if (first < 1) {
    return { kind: "done", score: 0 };
  }

  return second === undefined ? { draws: [1], kind: "pending" } : { kind: "done", score: second };
};

/**
 * Every case: the essay over each response and each pair of replies, the wave over each pair.
 */
const drawCases: readonly DrawCase[] = [
  ...essayResponses.flatMap(([response, empty]) =>
    replies.flatMap((first) =>
      replies.map((second): DrawCase => ({
        expected: essayExpectedOf(empty, first, second),
        item: "essay",
        replies: [first, second],
        response,
      })),
    ),
  ),
  ...replies.flatMap((first) =>
    replies.map((second): DrawCase => ({
      expected: waveExpectedOf(first, second),
      item: "wave",
      replies: [first, second],
      response: "A push.",
    })),
  ),
];

/**
 * The places of a document's `rubric-score` operators in document order, each at its element's
 * `start`, the place an answer keys their replies and demands by.
 *
 * @param root The document's root.
 * @returns The places, the first draw's first.
 */
const drawPlaces = (root: XmlElement): readonly number[] => {
  const places: number[] = [];
  const visit = (element: XmlElement): void => {
    if (
      element.local === "qti-custom-operator" &&
      element.attributes.some((held) => held.local === "class" && held.value === "rubric-score")
    ) {
      places.push(element.start);
    }

    for (const child of element.children) {
      if (child.kind === "element") {
        visit(child);
      }
    }
  };
  visit(root);

  return places;
};

/**
 * What a case's answer gave, in the form its expectation states one.
 *
 * @param held The case.
 * @returns The result, or why there is none.
 */
const resultOf = (held: DrawCase): Expected | { readonly kind: string } => {
  const root = rootOf(held.item === "essay" ? essayXml : waveXml);
  const places = drawPlaces(root);
  const compiled = compileItemWith(root, { sha256: "2".repeat(64) }, operatorTable);
  const item = compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
  const seed = processingSeed("00000000-0000-4000-8000-000000000000", "draws", item.identifier);
  const take = takeWith(operatorTable, item, seed, new Map(), new Map());
  if ("failure" in take) {
    return { kind: `take failed: ${take.failure.kind}` };
  }

  const evaluations = new Map<number, Evaluation>(
    held.replies.flatMap((reply, ordinal) => {
      const place = places[ordinal];

      return reply === undefined || place === undefined
        ? []
        : [
            [
              place,
              {
                kind: "answered",
                value: recordOf([{ name: "score", value: single("float", reply) }]),
              },
            ] as const,
          ];
    }),
  );
  const graded = gradeAnswerWith(operatorTable, {
    answered: validatingMember(item),
    context: new Map(),
    evaluations,
    readAt: { microseconds: 0n },
    responses: {
      at: { microseconds: 0n },
      kind: "save",
      values: new Map([
        [
          "RESPONSE",
          held.response === undefined
            ? nullOf({ base: "string", cardinality: "single" })
            : textValue("string", held.response),
        ],
      ]),
    },
    session: { duration: 0, numAttempts: 0n, prior: { kind: "none" }, seed, take },
  });
  if ("failure" in graded) {
    return { kind: `failed: ${graded.failure.kind}` };
  }

  const { result } = graded;
  switch (result.kind) {
    case "pending": {
      return {
        draws: result.demands.map((demand) => places.indexOf(demand.place)),
        kind: "pending",
      };
    }
    case "done": {
      const score = result.outcomes.get("SCORE");

      return score?.kind === "single" && score.base === "float"
        ? { kind: "done", score: score.value }
        : { kind: `SCORE ${score?.kind ?? "absent"}` };
    }
    case "refused":
    case "unscored": {
      return { kind: result.kind };
    }
  }
};

describe("rubric-score's draws through an answer", () => {
  it.effect(
    "pend on exactly the draws the item's processing reaches unrecorded, else give the SCORE its replies make, for the essay over each response and the wave",
    (ctx) => {
      const [first, ...rest] = drawCases;

      return first === undefined
        ? assert.fail("no case")
        : everyMember(
            ctx,
            {
              box: "the essay over four responses (one written, three its rule finds empty) and the wave over one, each draw unrecorded or replied 0, 1, 1.5 or 2",
              members: [first, ...rest],
              oracle:
                "QTI 3.0.1's response processing and rubric-score's contract, each expectation written by hand",
              suite: "processing/rubric-score-draws",
            },
            (held) => {
              assert.deepStrictEqual(resultOf(held), held.expected);
            },
          );
    },
  );
});
