/**
 * A rubric version's arithmetic and its fit (`#processing/rubric.ts`), over every small rubric:
 * every version of one to three criteria, tops 1 or 2, each arm with its parts drawn over a small
 * range, and every set of caps between their criteria that fits, each checked over every
 * assignment of levels, by brute force:
 *
 * - The levels scored are the greatest assignment at or below the levels judged that keeps every cap
 *   (a cap: the capped level at most `atMost` whenever the `by` level is at most `whenByAtMost`),
 *   which exists since such assignments are closed under pointwise maximum;
 * - Each arm's score is its definition over those levels (the rubric design of 2026-12-09, C6's
 *   answers: weighted, Σ weight × level; all-of-any-of, points where every required criterion and
 *   one optional one are met; k-of-n, the number met, at most k);
 * - The maximum is the greatest score over every assignment.
 *
 * And each planted misfit is refused by the fit's judge.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { cappedLevels, maximumOf, rubricMisfit, scoreOf } from "#processing/rubric.ts";
import type { Cap, Combine, Rubric } from "#processing/rubric.ts";
import { everyMember } from "#processing/test/exhausted.ts";

/**
 * A rubric as a case writes it, in plain data.
 */
interface Spec {
  readonly caps: readonly Cap[];
  readonly combine:
    | { readonly kind: "all-of-any-of"; readonly points: number; readonly roles: readonly string[] }
    | { readonly k: number; readonly kind: "k-of-n" }
    | { readonly kind: "weighted"; readonly weights: readonly number[] };
  readonly tops: readonly number[];
}

/**
 * The criteria's names, by position.
 */
const names = ["a", "b", "c"] as const;

/**
 * The rubric a spec writes.
 *
 * @param spec - The spec.
 * @returns The rubric.
 */
const rubricOf = (spec: Spec): Rubric => {
  const criteria = spec.tops.map((top, index) => ({ criterion: names[index] ?? "z", top }));
  const [first, ...rest] = criteria;
  const by = <V>(values: readonly V[]) =>
    new Map(values.map((value, index) => [names[index] ?? "z", value] as const));
  const { combine } = spec;
  const built: Combine =
    combine.kind === "weighted"
      ? { kind: "weighted", weights: by(combine.weights) }
      : combine.kind === "k-of-n"
        ? combine
        : {
            kind: "all-of-any-of",
            points: combine.points,
            roles: by(combine.roles.map((role) => (role === "r" ? "required" : "optional"))),
          };

  return {
    caps: spec.caps,
    combine: built,
    criteria: [first ?? assert.fail("a criterion"), ...rest],
    family: "f",
    text: { body: "Judge the ideas and the conventions.", form: "criteria" },
    version: 1n,
  };
};

/**
 * Every list of a length whose members are drawn from a range.
 *
 * @param length - The length.
 * @param values - The range.
 * @returns The lists.
 */
const lists = <V>(length: number, values: readonly V[]): readonly (readonly V[])[] =>
  length === 0
    ? [[]]
    : lists(length - 1, values).flatMap((list) => values.map((value) => [...list, value]));

/**
 * Every subset of a list of at most two members.
 *
 * @param list - The list.
 * @returns Its subsets of at most two.
 */
const pairsOf = <V>(list: readonly V[]): readonly (readonly V[])[] => [
  [],
  ...list.map((value) => [value]),
  ...list.flatMap((value, index) => list.slice(index + 1).map((other) => [value, other])),
];

/**
 * Every cap between two of the criteria of the tops given, within their ranges.
 *
 * @param tops - The criteria's tops.
 * @returns The caps.
 */
const capsOver = (tops: readonly number[]): readonly Cap[] =>
  tops.flatMap((cappedTop, capped) =>
    tops.flatMap((byTop, by) =>
      capped === by
        ? []
        : [...Array.from({ length: cappedTop }).keys()].flatMap((atMost) =>
            [...Array.from({ length: byTop }).keys()].map((whenByAtMost) => ({
              atMost,
              by: names[by] ?? "z",
              capped: names[capped] ?? "z",
              whenByAtMost,
            })),
          ),
    ),
  );

/**
 * Every small spec: each arm over one to three criteria, and, for each, every set of at most two
 * caps (each a pair's), the misfits among them left to the fit.
 */
const specs: readonly Spec[] = [1, 2, 3].flatMap((count) => {
  const unitTops = lists(count, [1]);
  const weighted = lists(count, [1, 2]).flatMap((tops) =>
    lists(count, [0, 2]).map((weights): Spec => ({
      caps: [],
      combine: { kind: "weighted", weights },
      tops,
    })),
  );
  const allAny = unitTops.flatMap((tops) =>
    lists(count, ["r", "o"]).map((roles): Spec => ({
      caps: [],
      combine: { kind: "all-of-any-of", points: 2, roles },
      tops,
    })),
  );
  const kOfN = unitTops.flatMap((tops) =>
    [...Array.from({ length: count }).keys()].map((k): Spec => ({
      caps: [],
      combine: { k: k + 1, kind: "k-of-n" },
      tops,
    })),
  );

  return [...weighted, ...allAny, ...kOfN].flatMap((spec) =>
    pairsOf(capsOver(spec.tops)).map((caps) => ({ ...spec, caps })),
  );
});

/**
 * Every assignment of levels to a rubric's criteria, each from 0 to its top.
 *
 * @param rubric - The rubric.
 * @returns The assignments.
 */
const assignments = (rubric: Rubric): readonly ReadonlyMap<string, number>[] =>
  rubric.criteria
    .reduce<readonly (readonly (readonly [string, number])[])[]>(
      (partial, { criterion, top }) =>
        partial.flatMap((pairs) =>
          [...Array.from({ length: top + 1 }).keys()].map((level) => [
            ...pairs,
            [criterion, level] as const,
          ]),
        ),
      [[]],
    )
    .map((pairs) => new Map(pairs));

/**
 * The greatest assignment at or below the judged one that keeps every cap, by brute force.
 *
 * @param rubric - The rubric.
 * @param judged - The levels judged.
 * @returns The greatest such assignment.
 */
const greatestKept = (
  rubric: Rubric,
  judged: ReadonlyMap<string, number>,
): ReadonlyMap<string, number> => {
  const level = (levels: ReadonlyMap<string, number>, criterion: string) =>
    levels.get(criterion) ?? 0;
  const kept = assignments(rubric).filter(
    (levels) =>
      rubric.criteria.every(
        ({ criterion }) => level(levels, criterion) <= level(judged, criterion),
      ) &&
      rubric.caps.every(
        (cap) =>
          level(levels, cap.by) > cap.whenByAtMost || level(levels, cap.capped) <= cap.atMost,
      ),
  );
  const greatest = new Map(
    rubric.criteria.map(({ criterion }) => [
      criterion,
      kept.reduce((most, levels) => Math.max(most, level(levels, criterion)), 0),
    ]),
  );
  assert.isTrue(
    kept.some((levels) =>
      rubric.criteria.every(({ criterion }) => levels.get(criterion) === greatest.get(criterion)),
    ),
    "the kept assignments' pointwise maximum is kept",
  );

  return greatest;
};

/**
 * Each arm's score over levels already capped, as the design defines it.
 *
 * @param rubric - The rubric.
 * @param levels - The levels scored.
 * @returns The score.
 */
const definedScore = (rubric: Rubric, levels: ReadonlyMap<string, number>): number => {
  const met = rubric.criteria.filter(({ criterion, top }) => levels.get(criterion) === top);
  const { combine } = rubric;
  switch (combine.kind) {
    case "weighted": {
      let sum = 0;
      for (const { criterion } of rubric.criteria) {
        sum += (combine.weights.get(criterion) ?? 0) * (levels.get(criterion) ?? 0);
      }

      return sum;
    }
    case "all-of-any-of": {
      const isMet = (criterion: string) => met.some((each) => each.criterion === criterion);
      const roles = [...combine.roles];
      const every = roles.every(([criterion, role]) => role === "optional" || isMet(criterion));
      const one = roles.some(([criterion, role]) => role === "optional" && isMet(criterion));

      return every && one ? combine.points : 0;
    }
    case "k-of-n": {
      return met.length < combine.k ? met.length : combine.k;
    }
  }
};

describe("a rubric version's arithmetic", () => {
  it.effect(
    "scores the greatest capped assignment by its arm's definition, and derives its maximum as the greatest score over every assignment",
    (ctx) => {
      const fitting = specs.filter((spec) => rubricMisfit(rubricOf(spec)) === undefined);
      const [first, ...rest] = fitting;

      return everyMember(
        ctx,
        {
          box: "every rubric of one to three criteria, tops 1 or 2, each arm's parts over a small range, and every fitting set of at most two caps, each over every assignment of levels",
          members: [first ?? assert.fail("a rubric fits"), ...rest],
          oracle:
            "the rubric design of 2026-12-09 with C6's answers (each arm's definition, a cap's meaning), by brute force over every assignment",
          suite: "processing/rubric-arithmetic",
        },
        (spec) => {
          const rubric = rubricOf(spec);
          const scores = assignments(rubric).map((judged) => {
            const kept = greatestKept(rubric, judged);
            const capped = cappedLevels(rubric, judged);
            for (const { criterion } of rubric.criteria) {
              assert.strictEqual(
                capped.get(criterion),
                kept.get(criterion),
                `${JSON.stringify(spec)}: ${criterion}'s level scored of ${JSON.stringify([...judged])}`,
              );
            }
            const score = scoreOf(rubric, judged);
            assert.strictEqual(
              score,
              definedScore(rubric, kept),
              `${JSON.stringify(spec)}: the score`,
            );

            return score;
          });
          assert.strictEqual(
            maximumOf(rubric),
            scores.reduce((most, score) => Math.max(most, score), 0),
            `${JSON.stringify(spec)}: the maximum`,
          );
        },
      );
    },
  );

  it.effect("refuses every version whose parts do not fit one another", (ctx) => {
    const one = { caps: [], combine: { kind: "weighted", weights: [1] }, tops: [2] } as const;
    const texted = (body: string): Rubric => ({
      ...rubricOf(one),
      text: { body, form: "criteria" },
    });
    const planted: readonly (readonly [string, Rubric])[] = [
      ["an empty body", texted("")],
      ["a body with a CR LF line end", texted("Judge it.\r\nWell.")],
      ["a body with a CR line end", texted("Judge it.\rWell.")],
      ["a body starting with a space", texted(" Judge it.")],
      ["a body ending with a line feed", texted("Judge it.\n")],
      ["a body starting with a tab", texted("\tJudge it.")],
      ["a body of white space alone", texted("\n")],
      [
        "a criterion named twice",
        {
          ...rubricOf(one),
          criteria: [
            { criterion: "a", top: 1 },
            { criterion: "a", top: 1 },
          ],
        },
      ],
      ["a criterion named score", { ...rubricOf(one), criteria: [{ criterion: "score", top: 1 }] }],
      [
        "a criterion named zero-check",
        { ...rubricOf(one), criteria: [{ criterion: "zero-check", top: 1 }] },
      ],
      [
        "a criterion named feedback",
        { ...rubricOf(one), criteria: [{ criterion: "feedback", top: 1 }] },
      ],
      [
        "a criterion that is no NCName",
        { ...rubricOf(one), criteria: [{ criterion: "1a", top: 1 }] },
      ],
      ["a top of 0", rubricOf({ ...one, tops: [0] })],
      ["a weight missing", rubricOf({ ...one, combine: { kind: "weighted", weights: [] } })],
      [
        "a weight of another criterion",
        rubricOf({ ...one, combine: { kind: "weighted", weights: [1, 1] } }),
      ],
      ["a negative weight", rubricOf({ ...one, combine: { kind: "weighted", weights: [-1] } })],
      ["a fractional weight", rubricOf({ ...one, combine: { kind: "weighted", weights: [0.5] } })],
      [
        "an all-of-any-of with no optional criterion",
        rubricOf({
          caps: [],
          combine: { kind: "all-of-any-of", points: 1, roles: ["r"] },
          tops: [1],
        }),
      ],
      [
        "an all-of-any-of top of 2",
        rubricOf({
          caps: [],
          combine: { kind: "all-of-any-of", points: 1, roles: ["o"] },
          tops: [2],
        }),
      ],
      [
        "an all-of-any-of of no points",
        rubricOf({
          caps: [],
          combine: { kind: "all-of-any-of", points: 0, roles: ["o"] },
          tops: [1],
        }),
      ],
      ["a k-of-n top of 2", rubricOf({ caps: [], combine: { k: 1, kind: "k-of-n" }, tops: [2] })],
      ["a k of 0", rubricOf({ caps: [], combine: { k: 0, kind: "k-of-n" }, tops: [1] })],
      ["a k above n", rubricOf({ caps: [], combine: { k: 2, kind: "k-of-n" }, tops: [1] })],
      [
        "a cap of a criterion by itself",
        rubricOf({ ...one, caps: [{ atMost: 0, by: "a", capped: "a", whenByAtMost: 0 }] }),
      ],
      [
        "a cap naming no criterion",
        rubricOf({ ...one, caps: [{ atMost: 0, by: "b", capped: "a", whenByAtMost: 0 }] }),
      ],
      [
        "two caps between one pair",
        rubricOf({
          caps: [
            { atMost: 0, by: "b", capped: "a", whenByAtMost: 0 },
            { atMost: 0, by: "a", capped: "b", whenByAtMost: 0 },
          ],
          combine: { kind: "weighted", weights: [1, 1] },
          tops: [1, 1],
        }),
      ],
      [
        "a cap at the capped top",
        rubricOf({
          caps: [{ atMost: 1, by: "b", capped: "a", whenByAtMost: 0 }],
          combine: { kind: "weighted", weights: [1, 1] },
          tops: [1, 1],
        }),
      ],
      [
        "a cap when by is at its top",
        rubricOf({
          caps: [{ atMost: 0, by: "b", capped: "a", whenByAtMost: 1 }],
          combine: { kind: "weighted", weights: [1, 1] },
          tops: [1, 1],
        }),
      ],
      [
        "caps in a cycle",
        rubricOf({
          caps: [
            { atMost: 0, by: "b", capped: "a", whenByAtMost: 0 },
            { atMost: 0, by: "c", capped: "b", whenByAtMost: 0 },
            { atMost: 0, by: "a", capped: "c", whenByAtMost: 0 },
          ],
          combine: { kind: "weighted", weights: [1, 1, 1] },
          tops: [1, 1, 1],
        }),
      ],
    ];
    const [first, ...rest] = planted.map(([name]) => name);

    return everyMember(
      ctx,
      {
        box: "each planted misfit of a rubric version's parts",
        members: [first ?? assert.fail("a misfit"), ...rest],
        oracle:
          "the rubric design of 2026-12-09 with C6's answers: what a version's parts must fit",
        suite: "processing/rubric-misfits",
      },
      (name) => {
        const rubric = planted.find(([each]) => each === name)?.[1] ?? assert.fail(name);
        assert.isDefined(rubricMisfit(rubric), name);
      },
    );
  });
});

describe("chained caps", () => {
  it.effect(
    "apply in the cap graph's order, whatever order they are declared in: a chain of three caps over four criteria, each by-level read after its own caps",
    (ctx) => {
      const chain: readonly Cap[] = [
        { atMost: 0, by: "b", capped: "a", whenByAtMost: 0 },
        { atMost: 0, by: "c", capped: "b", whenByAtMost: 0 },
        { atMost: 1, by: "d", capped: "c", whenByAtMost: 0 },
      ];
      const orders: readonly (readonly number[])[] = [
        [0, 1, 2],
        [0, 2, 1],
        [1, 0, 2],
        [1, 2, 0],
        [2, 0, 1],
        [2, 1, 0],
      ];
      const [first, ...rest] = orders;

      return everyMember(
        ctx,
        {
          box: "the six declaration orders of a chain a ← b ← c ← d, every assignment of levels 0 to 2",
          members: [first ?? assert.fail("an order"), ...rest],
          oracle:
            "C6's answers (Q3, a cap's meaning; caps in dependency order, a by-level read after its own caps), by brute force: the greatest assignment at or below the judged one that keeps every cap",
          suite: "processing/rubric-cap-chain",
        },
        (order) => {
          const rubric: Rubric = {
            caps: order.map((index) => chain[index] ?? assert.fail("a cap")),
            combine: {
              kind: "weighted",
              weights: new Map(["a", "b", "c", "d"].map((name) => [name, 1])),
            },
            criteria: [
              { criterion: "a", top: 2 },
              { criterion: "b", top: 2 },
              { criterion: "c", top: 2 },
              { criterion: "d", top: 2 },
            ],
            family: "chain",
            text: { body: "Judge the ideas and the conventions.", form: "criteria" },
            version: 1n,
          };
          assert.isUndefined(rubricMisfit(rubric), "the chain fits");
          for (const judged of assignments(rubric)) {
            const kept = greatestKept(rubric, judged);
            const capped = cappedLevels(rubric, judged);
            for (const { criterion } of rubric.criteria) {
              assert.strictEqual(
                capped.get(criterion),
                kept.get(criterion),
                `order ${order.join("")}: ${criterion} of ${JSON.stringify([...judged])}`,
              );
            }
          }
        },
      );
    },
  );
});

describe("conventions gated on content", () => {
  it.effect(
    "is a conditional cap: conventions at most 0 whenever content is at most 0, and otherwise as judged",
    (ctx) => {
      const rubric: Rubric = {
        caps: [{ atMost: 0, by: "content", capped: "conventions", whenByAtMost: 0 }],
        combine: {
          kind: "weighted",
          weights: new Map([
            ["content", 2],
            ["conventions", 1],
          ]),
        },
        criteria: [
          { criterion: "content", top: 2 },
          { criterion: "conventions", top: 2 },
        ],
        family: "gated",
        text: { body: "Judge the ideas and the conventions.", form: "criteria" },
        version: 1n,
      };
      const [first, ...rest] = [0, 1, 2].flatMap((content) =>
        [0, 1, 2].map((conventions) => ({ content, conventions })),
      );

      return everyMember(
        ctx,
        {
          box: "every assignment of content 0 to 2 and conventions 0 to 2",
          members: [first ?? assert.fail("an assignment"), ...rest],
          oracle:
            "Andy's sweep of real responses (via alphatest): conventions earn nothing unless the content does, RubricCap(conventions, content, 0, 0)",
          suite: "processing/rubric-gated-conventions",
        },
        ({ content, conventions }) => {
          const judged = new Map([
            ["content", content],
            ["conventions", conventions],
          ]);
          const scored = content === 0 ? 0 : conventions;
          assert.strictEqual(cappedLevels(rubric, judged).get("conventions"), scored);
          assert.strictEqual(scoreOf(rubric, judged), 2 * content + scored);
        },
      );
    },
  );
});
