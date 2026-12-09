/**
 * A rubric version's publication rows (`#ledger/rubrics.ts`): each version held to processing's
 * fit before any row, so a misfit publishes nothing; any model id published, a model since retired
 * among them; the digest the same for the same content and another for any other; and the rows a
 * read delivers back, the version they were written from, so a grade compiles against what was
 * published.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { rubricKey } from "@qti-pie/processing";
import { Effect } from "effect";
import { publishedRubricRowsOf, rubricDigestOf, rubricsFromRows } from "#ledger/rubrics.ts";
import type { PublishedRubric, RubricRows } from "#ledger/rubrics.ts";

/**
 * A version of each arm, a weighted one with a cap, its model retired.
 */
const versions: readonly PublishedRubric[] = [
  {
    caps: [{ atMost: 0, by: "ideas", capped: "conventions", whenByAtMost: 0 }],
    combine: {
      kind: "weighted",
      weights: new Map([
        ["conventions", 2],
        ["ideas", 1],
      ]),
    },
    criteria: [
      { criterion: "ideas", top: 2 },
      { criterion: "conventions", top: 1 },
    ],
    family: "essay",
    model: "openai/gpt-4-0314",
    version: 1n,
  },
  {
    caps: [],
    combine: {
      kind: "all-of-any-of",
      points: 2,
      roles: new Map([
        ["meaning", "required"],
        ["use", "optional"],
      ] as const),
    },
    criteria: [
      { criterion: "meaning", top: 1 },
      { criterion: "use", top: 1 },
    ],
    family: "vocabulary",
    model: "anthropic/claude-2.1",
    version: 3n,
  },
  {
    caps: [],
    combine: { k: 2, kind: "k-of-n" },
    criteria: [
      { criterion: "first", top: 1 },
      { criterion: "second", top: 1 },
      { criterion: "third", top: 1 },
    ],
    family: "social",
    model: "a model id that names no model",
    version: 1n,
  },
];

describe("a rubric version's publication", () => {
  it.effect("writes each version whole, any model id, and reads back as the version it was", () =>
    Effect.gen(function* written() {
      const rows = yield* publishedRubricRowsOf("pkg", versions);
      assert.deepStrictEqual(
        rows.RubricVersion.map(({ model }) => model),
        versions.map(({ model }) => model),
        "every model id published as written",
      );
      const read: RubricRows = rows.RubricVersion.map((version) => {
        const of = <R extends { readonly family: string; readonly version: bigint }>(
          parts: readonly R[],
        ) =>
          parts.filter(
            (part) => part.family === version.family && part.version === version.version,
          );

        return {
          allAny: of(rows.RubricAllAny),
          caps: of(rows.RubricCap),
          combine: version.combine,
          criteria: of(rows.RubricCriterion).toReversed(),
          family: version.family,
          kOfN: of(rows.RubricKOfN),
          model: version.model,
          roles: of(rows.RubricRole),
          version: version.version,
          weights: of(rows.RubricWeight),
        };
      });
      const back = rubricsFromRows(read);
      const asRead = ({ caps, combine, criteria, family, version }: PublishedRubric) => ({
        caps,
        combine,
        criteria,
        family,
        version,
      });
      assert.deepStrictEqual(
        versions.map(({ family, version }) => back.get(rubricKey(family, version))),
        versions.map(asRead),
        "each version's rows read back as the version, its criteria in whatever order they come",
      );
    }),
  );

  it.effect("refuses a version whose parts do not fit, before any row", () =>
    Effect.gen(function* misfit() {
      const [first] = versions;
      const failed = yield* Effect.flip(
        publishedRubricRowsOf("pkg", [
          { ...(first ?? assert.fail("a version")), criteria: [{ criterion: "ideas", top: 0 }] },
        ]),
      );
      assert.strictEqual(failed._tag, "RubricMisfit");
    }),
  );

  it("digests the same content the same, and other content otherwise", () => {
    const [first] = versions;
    const version = first ?? assert.fail("a version");
    const same = rubricDigestOf({ ...version, criteria: [...version.criteria] });
    assert.deepStrictEqual(same, rubricDigestOf(version), "the same content");
    const changed: readonly PublishedRubric[] = [
      { ...version, model: "openai/gpt-6-astra" },
      {
        ...version,
        criteria: [
          { criterion: "ideas", top: 3 },
          { criterion: "conventions", top: 1 },
        ],
      },
      { ...version, caps: [] },
      { ...version, version: 2n },
    ];
    assert.strictEqual(
      new Set([version, ...changed].map((each) => rubricDigestOf(each).toHex())).size,
      changed.length + 1,
      "a changed model, criterion, cap set or version each digests otherwise",
    );
  });
});
