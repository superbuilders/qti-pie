/**
 * A player's posting graded as TimeBack's grading endpoint grades it, as the old service did
 * (beyond-qti-2 9d08345 `process.ts`; reading `service-posting`): bound by `timeBackResponses` and
 * graded with the item kind, so an answer admission refuses (a choice or a pair's member naming a
 * choice or gap the interaction does not hold, alone in its response) is never graded, and
 * `timeBackSummary` replies it 0, incorrect, out of the item's full marks, whatever the item's
 * other responses hold; an unoffered identifier posted beside an offered one is dropped by the
 * binding, and the answer is graded. The oracle is the old service's recorded replies: the fixtures
 * (`alpha/fixtures/posting/`) are a recorded grading of QTISVC-GRADE's (`OAS-ELA-_a`: `option_9`
 * alone in one response, the other correct, 0 and incorrect) and TimeBack store items (DEC31) with
 * upstream's reply to their posted key (`0.5` to an inline choice; two of the 91 incept gap matches
 * whose tiles name gaps the item does not hold); and, for each interaction that posts identifiers,
 * match_correct: the key scores 1, a posting naming what the interaction does not offer 0.
 */
import { readFileSync } from "node:fs";
import { assert, describe, it } from "@effect/vitest";
import { timeBackResponses, timeBackSummary } from "#processing/alpha/service.ts";
import { repairedItem } from "#processing/alpha/test/timeback.ts";
import type { CompiledItem } from "#processing/program.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { compiledFrom, gradedOnce } from "#processing/test/xml.ts";

/**
 * QTI 3.0.1's namespace, as an item writes it.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * One interaction under test: its item's response declaration and body, its key as TimeBack posts
 * it, and the postings that name something it does not offer, each with one member changed.
 */
interface Case {
  readonly body: string;
  readonly declaration: string;
  readonly key: string | readonly string[];
  readonly name: string;
  readonly unoffered: (spelling: string) => readonly (string | readonly string[])[];
}

/**
 * Spellings no interaction here offers: a letter past the choices, a choice's identifier in another
 * case, another item's choice, and a numeral TimeBack's client posts to an inline choice.
 */
const spellings = ["Z", "b", "choice_9", "0.5"] as const;

/**
 * A response declaration keyed with values.
 *
 * @param cardinality - Its cardinality.
 * @param base - Its base type.
 * @param values - Its correct response.
 * @returns The declaration.
 */
const declared = (cardinality: string, base: string, values: readonly string[]): string =>
  `<qti-response-declaration identifier="RESPONSE" cardinality="${cardinality}" base-type="${base}"><qti-correct-response>${values.map((value) => `<qti-value>${value}</qti-value>`).join("")}</qti-correct-response></qti-response-declaration>`;

/**
 * Simple choices.
 *
 * @param local - Their element's name.
 * @param identifiers - Their identifiers.
 * @returns The choices.
 */
const choices = (local: string, identifiers: readonly string[]): string =>
  identifiers.map((id) => `<${local} identifier="${id}">${id}</${local}>`).join("");

/**
 * Each interaction that posts identifiers, keyed and posted as TimeBack posts it.
 */
const cases: readonly [Case, ...Case[]] = [
  {
    body: `<qti-choice-interaction response-identifier="RESPONSE" max-choices="1">${choices("qti-simple-choice", ["A", "B", "C"])}</qti-choice-interaction>`,
    declaration: declared("single", "identifier", ["B"]),
    key: "B",
    name: "a choice interaction",
    unoffered: (spelling) => [spelling],
  },
  {
    body: `<qti-choice-interaction response-identifier="RESPONSE" max-choices="0">${choices("qti-simple-choice", ["A", "B", "C"])}</qti-choice-interaction>`,
    declaration: declared("multiple", "identifier", ["A", "B"]),
    key: ["A", "B"],
    name: "a choice interaction of several choices",
    unoffered: (spelling) => [
      ["A", spelling],
      [spelling, "B"],
    ],
  },
  {
    body: `<p>Pick <qti-inline-choice-interaction response-identifier="RESPONSE">${choices("qti-inline-choice", ["A", "B", "C"])}</qti-inline-choice-interaction>.</p>`,
    declaration: declared("single", "identifier", ["B"]),
    key: "B",
    name: "an inline choice interaction",
    unoffered: (spelling) => [spelling],
  },
  {
    body: `<qti-hottext-interaction response-identifier="RESPONSE" max-choices="1"><p>${choices("qti-hottext", ["A", "B", "C"])}</p></qti-hottext-interaction>`,
    declaration: declared("single", "identifier", ["B"]),
    key: "B",
    name: "a hottext interaction",
    unoffered: (spelling) => [spelling],
  },
  {
    body: `<qti-order-interaction response-identifier="RESPONSE">${choices("qti-simple-choice", ["A", "B", "C"])}</qti-order-interaction>`,
    declaration: declared("ordered", "identifier", ["A", "B", "C"]),
    key: ["A", "B", "C"],
    name: "an order interaction",
    unoffered: (spelling) => [["A", spelling, "C"]],
  },
  {
    body: `<qti-match-interaction response-identifier="RESPONSE" max-associations="2"><qti-simple-match-set><qti-simple-associable-choice identifier="A" match-max="1">A</qti-simple-associable-choice><qti-simple-associable-choice identifier="B" match-max="1">B</qti-simple-associable-choice></qti-simple-match-set><qti-simple-match-set><qti-simple-associable-choice identifier="X" match-max="1">X</qti-simple-associable-choice><qti-simple-associable-choice identifier="Y" match-max="1">Y</qti-simple-associable-choice></qti-simple-match-set></qti-match-interaction>`,
    declaration: declared("multiple", "directedPair", ["A X", "B Y"]),
    key: ["A X", "B Y"],
    name: "a match interaction",
    unoffered: (spelling) => [
      [`A ${spelling}`, "B Y"],
      [`${spelling} X`, "B Y"],
    ],
  },
  {
    body: `<qti-associate-interaction response-identifier="RESPONSE" max-associations="1">${["A", "B", "C"].map((id) => `<qti-simple-associable-choice identifier="${id}" match-max="1">${id}</qti-simple-associable-choice>`).join("")}</qti-associate-interaction>`,
    declaration: declared("multiple", "pair", ["A B"]),
    key: ["A B"],
    name: "an associate interaction",
    unoffered: (spelling) => [[`A ${spelling}`]],
  },
  {
    body: `<qti-gap-match-interaction response-identifier="RESPONSE" max-associations="2"><qti-gap-text identifier="T1" match-max="1">one</qti-gap-text><qti-gap-text identifier="T2" match-max="1">two</qti-gap-text><p>First <qti-gap identifier="G1"/> then <qti-gap identifier="G2"/>.</p></qti-gap-match-interaction>`,
    declaration: declared("multiple", "directedPair", ["T1 G1", "T2 G2"]),
    key: ["T1 G1", "T2 G2"],
    name: "a gap match interaction",
    unoffered: (spelling) => [
      [`T1 ${spelling}`, "T2 G2"],
      [`${spelling} G1`, "T2 G2"],
    ],
  },
];

/**
 * Each case with each posting that names something it does not offer.
 *
 * @returns The postings, at least one.
 */
const postings = (): readonly [
  { readonly each: Case; readonly posted: string | readonly string[] },
  ...{ readonly each: Case; readonly posted: string | readonly string[] }[],
] => {
  const [first, ...rest] = cases.flatMap((each) =>
    spellings.flatMap((spelling) => each.unoffered(spelling).map((posted) => ({ each, posted }))),
  );

  return first === undefined ? assert.fail("no postings") : [first, ...rest];
};

/**
 * An item of one case, scored by match_correct.
 *
 * @param each - The case.
 * @returns Its text.
 */
const itemOf = (each: Case): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="i" title="T" adaptive="false" time-dependent="false">${each.declaration}<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body>${each.body}</qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/></qti-assessment-item>`;

/**
 * A posting's score and verdict, bound as TimeBack binds it, graded, and replied as the service
 * replies it.
 *
 * @param item - The item.
 * @param posted - Each response's text or texts.
 * @returns The score and whether it is correct.
 */
const gradedPosting = (
  item: CompiledItem,
  posted: Readonly<Record<string, string | readonly string[]>>,
): { readonly correct: boolean; readonly score: number } => {
  const bound = timeBackResponses(item, posted);
  const values = bound.kind === "responses" ? bound.values : assert.fail("the posting binds");
  const grade = gradedOnce(item, values, new Map());
  if ("failure" in grade) {
    return assert.fail("the posting is graded");
  }

  const summary = timeBackSummary(item, grade.result, new Map());

  return summary.kind === "graded"
    ? { correct: summary.correct, score: summary.score }
    : assert.fail(`the posting is graded, not ${summary.kind}`);
};

/**
 * RESPONSE's posting's score and verdict on a synthetic item.
 *
 * @param xml - The item.
 * @param posted - RESPONSE's text or texts.
 * @returns The score and whether it is correct.
 */
const graded = (
  xml: string,
  posted: string | readonly string[],
): { readonly correct: boolean; readonly score: number } => {
  const compiled = compiledFrom(xml);

  return gradedPosting(compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail), {
    RESPONSE: posted,
  });
};

/**
 * A fixture: the item, its posted key, and upstream's reply to it.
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
 * @param name - The file, in `alpha/fixtures/posting/`.
 * @returns Its text.
 */
const fixture = (name: string): string =>
  readFileSync(new URL(`fixtures/posting/${name}`, import.meta.url), "utf8");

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

describe("a posting TimeBack's grading endpoint takes", () => {
  it.effect(
    "replies a posting of an identifier the interaction does not offer 0 and incorrect, the key 1",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "each interaction that posts identifiers × an unoffered spelling × each member it replaces",
          members: postings(),
          oracle:
            "the old service (beyond-qti-2 9d08345 process.ts refusedReply): an answer admission refuses is 0 and incorrect; match_correct scores the key 1",
          suite: "processing/alpha/timeback-posting-unoffered",
        },
        ({ each, posted }) => {
          const xml = itemOf(each);
          assert.deepStrictEqual(graded(xml, each.key), { correct: true, score: 1 });
          assert.deepStrictEqual(graded(xml, posted), { correct: false, score: 0 });
        },
      ),
  );

  it.effect("grades a store item's posted key as upstream replied to it", (ctx) =>
    everyMember(
      ctx,
      {
        box: "a recorded grading and TimeBack store items posting a value the interaction does not offer: alone in one response beside a correct one, 0.5 to an inline choice, tiles to gaps the gap match does not hold",
        members: fixtures(),
        oracle:
          "upstream's recorded reply to each item's posted key (beyond-qti-2 9d08345 over qti-pie 9b4f7067), QTI-service's census",
        suite: "processing/alpha/timeback-posting-fixtures",
      },
      ({ correct, item, posted, score }) => {
        const compiled = repairedItem(
          fixture(`${item}.xml`),
          { sha256: "0".repeat(64) },
          () => true,
        );
        assert.deepStrictEqual(
          gradedPosting(
            compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail),
            posted,
          ),
          { correct, score },
        );
      },
    ),
  );
});
