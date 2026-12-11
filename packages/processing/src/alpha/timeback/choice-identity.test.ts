/**
 * The converter of TimeBack's repeated choice identifiers (`choiceIdentity`, `renamedAnswers`):
 * each item here repeats choice identifiers across interactions as TimeBack's store holds them, and
 * the oracle is the old service's grading (beyond-qti-2 0f3d7b96: each response bound to its own
 * declaration and graded by its own interaction's key), written out per item as a plain function
 * of the answer and searched over every answer the item admits. The renamed item compiles on the
 * core's own entry (QTI 3.0.1's document-wide law, reading `choice-identifier-scope`) and grades
 * every recorded answer, renamed by the recorded table, exactly as the oracle does. The items are
 * synthetic: their shape is the store's, their text made up.
 */
import { assert, describe, it } from "@effect/vitest";
import { choiceIdentity, renamedAnswers } from "#processing/alpha/timeback/choice-identity.ts";
import type { ChoiceIdentity } from "#processing/alpha/timeback/choice-identity.ts";
import { containerOfSingles } from "#processing/compile/declarations.ts";
import { compileItem } from "#processing/entries.ts";
import { readValue } from "#processing/lexical.ts";
import type { CompiledItem } from "#processing/program.ts";
import { noRubrics } from "#processing/rubric.ts";
import { summaryOf } from "#processing/summary.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { compiledFrom, gradedOnce, rootOf } from "#processing/test/xml.ts";
import { nullOf } from "#processing/value.ts";
import type { Single, Value } from "#processing/value.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * QTI 3.0.1's namespace, as an item writes it.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * No outside grader's feedback: these items call none.
 */
const noGraderFeedback: string | undefined = undefined;

/**
 * An item's text from its declarations, body and response processing.
 *
 * @param declarations - Its declarations.
 * @param body - Its body's content.
 * @param rules - Its response processing's content.
 * @returns The text.
 */
const itemOf = (declarations: string, body: string, rules: string): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="item-1" title="T" adaptive="false" time-dependent="false">${declarations}<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration><qti-item-body>${body}</qti-item-body><qti-response-processing>${rules}</qti-response-processing></qti-assessment-item>`;

/**
 * A response condition adding points where a test holds.
 *
 * @param test - The test.
 * @param points - The points.
 * @returns Its text.
 */
const credit = (test: string, points: string): string =>
  `<qti-response-condition><qti-response-if>${test}<qti-set-outcome-value identifier="SCORE"><qti-sum><qti-variable identifier="SCORE"/><qti-base-value base-type="float">${points}</qti-base-value></qti-sum></qti-set-outcome-value></qti-response-if></qti-response-condition>`;

/**
 * An Inline Choice interaction, its choices `option_0`..`option_<n-1>`.
 *
 * @param response - Its response.
 * @param count - Its choices' number.
 * @returns Its text.
 */
const dropdown = (response: string, count: number): string =>
  `<qti-inline-choice-interaction response-identifier="${response}">${Array.from(
    { length: count },
    (_, n) => `<qti-inline-choice identifier="option_${n}">word ${n}</qti-inline-choice>`,
  ).join("")}</qti-inline-choice-interaction>`;

/**
 * The store's shape: blanks A and B present `option_0`..`option_2`, C `option_0` and `option_1`;
 * A is right at `option_0` (half a point, by a literal), B at `option_2` (a quarter, by its
 * declared key), C at `option_1` (a quarter, by its mapping).
 */
const dropdowns = itemOf(
  `<qti-response-declaration identifier="A" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>option_0</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="B" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>option_2</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="C" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>option_1</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="option_1" mapped-value="0.25"/></qti-mapping></qti-response-declaration>`,
  `<p>One ${dropdown("A", 3)} two ${dropdown("B", 3)} three ${dropdown("C", 2)}</p>`,
  `${credit(`<qti-match><qti-variable identifier="A"/><qti-base-value base-type="identifier">option_0</qti-base-value></qti-match>`, "0.5")}${credit(`<qti-match><qti-variable identifier="B"/><qti-correct identifier="B"/></qti-match>`, "0.25")}<qti-set-outcome-value identifier="SCORE"><qti-sum><qti-variable identifier="SCORE"/><qti-map-response identifier="C"/></qti-sum></qti-set-outcome-value>`,
);

/**
 * The old service's score of an answer to {@link dropdowns}.
 *
 * @param answer - Each blank's identifier, where answered.
 * @returns The score.
 */
const dropdownsScore = (answer: Readonly<Record<string, string>>): number =>
  (answer["A"] === "option_0" ? 0.5 : 0) +
  (answer["B"] === "option_2" ? 0.25 : 0) +
  (answer["C"] === "option_1" ? 0.25 : 0);

/**
 * A Gap Match interaction: word tiles `W1`, `W2` and gaps `G1`, `G2`.
 *
 * @param response - Its response.
 * @returns Its text.
 */
const gapMatch = (response: string): string =>
  `<qti-gap-match-interaction response-identifier="${response}" max-associations="2"><qti-gap-text identifier="W1" match-max="1">cat</qti-gap-text><qti-gap-text identifier="W2" match-max="1">dog</qti-gap-text><p>The <qti-gap identifier="G1"/> chased the <qti-gap identifier="G2"/>.</p></qti-gap-match-interaction>`;

/**
 * Two Gap Match interactions repeating each other's tiles and gaps: P keyed `W1 G1`, `W2 G2` and
 * scored by its key; Q keyed `W2 G1`, `W1 G2` and scored by its mapping, half a point a pair.
 */
const gapMatches = itemOf(
  `<qti-response-declaration identifier="P" cardinality="multiple" base-type="directedPair"><qti-correct-response><qti-value>W1 G1</qti-value><qti-value>W2  G2</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="Q" cardinality="multiple" base-type="directedPair"><qti-mapping default-value="0"><qti-map-entry map-key="W2 G1" mapped-value="0.25"/><qti-map-entry map-key="W1 G2" mapped-value="0.25"/></qti-mapping></qti-response-declaration>`,
  `${gapMatch("P")}${gapMatch("Q")}`,
  `${credit(`<qti-match><qti-variable identifier="P"/><qti-correct identifier="P"/></qti-match>`, "0.5")}<qti-set-outcome-value identifier="SCORE"><qti-sum><qti-variable identifier="SCORE"/><qti-map-response identifier="Q"/></qti-sum></qti-set-outcome-value>`,
);

/**
 * The old service's score of an answer to {@link gapMatches}.
 *
 * @param answer - Each response's pairs.
 * @returns The score.
 */
const gapMatchesScore = (answer: Readonly<Record<string, readonly string[]>>): number => {
  const p = new Set(answer["P"] ?? []);
  const q = new Set(answer["Q"] ?? []);

  return (
    (p.size === 2 && p.has("W1 G1") && p.has("W2 G2") ? 0.5 : 0) +
    (q.has("W2 G1") ? 0.25 : 0) +
    (q.has("W1 G2") ? 0.25 : 0)
  );
};

/**
 * A Match interaction whose two sets repeat each other's identifiers: sources `X`, `Y`, targets
 * `X`, `Y`, keyed `X Y` (the source X with the target Y) by a literal in the rules.
 */
const selfMatch = itemOf(
  `<qti-response-declaration identifier="M" cardinality="multiple" base-type="directedPair"/>`,
  `<qti-match-interaction response-identifier="M" max-associations="1"><qti-simple-match-set><qti-simple-associable-choice identifier="X" match-max="1">x</qti-simple-associable-choice><qti-simple-associable-choice identifier="Y" match-max="1">y</qti-simple-associable-choice></qti-simple-match-set><qti-simple-match-set><qti-simple-associable-choice identifier="X" match-max="1">x'</qti-simple-associable-choice><qti-simple-associable-choice identifier="Y" match-max="1">y'</qti-simple-associable-choice></qti-simple-match-set></qti-match-interaction>`,
  credit(
    `<qti-member><qti-base-value base-type="directedPair">X Y</qti-base-value><qti-variable identifier="M"/></qti-member>`,
    "1",
  ),
);

/**
 * The renamed item, the test failing on a refusal.
 *
 * @param xml - The item's text.
 * @returns The renamed item.
 */
const renamedOf = (xml: string): Extract<ChoiceIdentity, { kind: "renamed" }> => {
  const done = choiceIdentity(rootOf(xml));

  return done.kind === "renamed" ? done : assert.fail(done.detail);
};

/**
 * An item compiled on the core's own entry, the test failing on a refusal.
 *
 * @param root - The item.
 * @returns The compiled item.
 */
const core = (root: XmlElement): CompiledItem => {
  const item = compileItem(root, { sha256: "6".repeat(64) }, noRubrics);

  return item.ok ? item.value : assert.fail(item.refusal.detail);
};

/**
 * An answer's texts bound to an item's responses by their declared types.
 *
 * @param item - The item.
 * @param posted - Each response's text or texts.
 * @returns The values.
 */
const bound = (
  item: CompiledItem,
  posted: Readonly<Record<string, string | readonly string[]>>,
): ReadonlyMap<string, Value> =>
  new Map(
    [...item.declarations.values()].flatMap((declaration) => {
      if (declaration.role !== "response" || declaration.type.cardinality === "record") {
        return [];
      }

      const { base, cardinality } = declaration.type;
      const texts = [posted[declaration.identifier] ?? []].flat();
      const read = texts.flatMap((text): readonly Single[] => {
        const value = readValue(base, text);

        return value.kind === "read" && value.value.kind === "single" ? [value.value] : [];
      });
      const [first] = read;

      return [
        [
          declaration.identifier,
          cardinality === "single"
            ? (first ?? nullOf(declaration.type))
            : containerOfSingles(cardinality, base, read),
        ] as const,
      ];
    }),
  );

/**
 * An answer's score on the core.
 *
 * @param item - The item.
 * @param posted - Each response's text or texts.
 * @returns The score, or the admission's refusal codes.
 */
const scored = (
  item: CompiledItem,
  posted: Readonly<Record<string, string | readonly string[]>>,
): number | string => {
  const graded = gradedOnce(item, bound(item, posted), new Map());
  if ("failure" in graded) {
    return assert.fail("the answer is graded");
  }

  if (graded.result.kind === "refused") {
    return graded.result.admission.reasons.map((reason) => reason.code).join(",");
  }

  const summary = summaryOf(item, graded.result, noGraderFeedback);

  return summary.kind === "graded" ? summary.score : assert.fail(summary.kind);
};

/**
 * Every subset of some items.
 *
 * @param items - The items.
 * @returns The subsets.
 */
const subsets = <A>(items: readonly A[]): readonly (readonly A[])[] => {
  const [first, ...rest] = items;
  if (first === undefined) {
    return [[]];
  }

  const others = subsets(rest);

  return [...others, ...others.map((subset) => [first, ...subset])];
};

/**
 * An answer to the dropdowns: each blank's choice, where answered.
 */
type Dropdowns = Readonly<Record<string, string>>;

/**
 * A blank's answers: unanswered, or one of its choices `option_0`..`option_<n-1>`.
 *
 * @param count - Its choices' number.
 * @returns Each answer, as the texts it posts.
 */
const blankAnswers = (count: number): readonly (readonly string[])[] => [
  [],
  ...Array.from({ length: count }, (_, n) => [`option_${n}`]),
];

/**
 * Every answer to the dropdowns, a blank unanswered among them: 4 x 4 x 3.
 */
const dropdownAnswers = ((): readonly [Dropdowns, ...Dropdowns[]] => {
  const [first, ...rest] = blankAnswers(3).flatMap((a) =>
    blankAnswers(3).flatMap((b) =>
      blankAnswers(2).map((c): Dropdowns =>
        Object.fromEntries([
          ...a.map((value) => ["A", value] as const),
          ...b.map((value) => ["B", value] as const),
          ...c.map((value) => ["C", value] as const),
        ]),
      ),
    ),
  );

  return first === undefined ? assert.fail("answers") : [first, ...rest];
})();

/**
 * Every answer to the gap matches: each response a set of pairs filling no tile or gap twice.
 */
const gapAnswers = ((): readonly [
  Readonly<Record<string, readonly string[]>>,
  ...Readonly<Record<string, readonly string[]>>[],
] => {
  const legal = subsets(["W1 G1", "W1 G2", "W2 G1", "W2 G2"]).filter((chosen) => {
    const tiles = chosen.map((pair) => pair.split(" ")[0]);
    const gaps = chosen.map((pair) => pair.split(" ")[1]);

    return new Set(tiles).size === tiles.length && new Set(gaps).size === gaps.length;
  });
  const [first, ...rest] = legal.flatMap((p) => legal.map((q) => ({ P: p, Q: q })));

  return first === undefined ? assert.fail("answers") : [first, ...rest];
})();

/**
 * Every one-pair answer to the self-matching Match.
 */
const matchAnswers: readonly [
  Readonly<Record<"M", readonly string[]>>,
  ...Readonly<Record<"M", readonly string[]>>[],
] = [{ M: ["X X"] }, { M: ["X Y"] }, { M: ["Y X"] }, { M: ["Y Y"] }];

describe("choiceIdentity: TimeBack's repeated choice identifiers written out", () => {
  it.effect("the core refuses each item as stored", (ctx) =>
    everyMember(
      ctx,
      {
        box: "the three stored items",
        members: [dropdowns, gapMatches, selfMatch],
        oracle: "QTI 3.0.1's document-wide choice law (reading choice-identifier-scope)",
        suite: "processing/alpha/choice-identity-stored",
      },
      (xml) => {
        const item = compiledFrom(xml);
        assert.strictEqual(item.ok ? undefined : item.refusal.code, "duplicate-identifier");
      },
    ),
  );

  it("records the dropdowns' renames by response, each later blank's choices renamed", () => {
    assert.deepStrictEqual(renamedOf(dropdowns).renames, [
      {
        pool: [
          { from: "option_0", to: "tb_c_2_option_0" },
          { from: "option_1", to: "tb_c_2_option_1" },
          { from: "option_2", to: "tb_c_2_option_2" },
        ],
        response: "B",
        shape: "identifier",
      },
      {
        pool: [
          { from: "option_0", to: "tb_c_3_option_0" },
          { from: "option_1", to: "tb_c_3_option_1" },
        ],
        response: "C",
        shape: "identifier",
      },
    ]);
  });

  it.effect("grades every answer to the dropdowns, renamed, as the old service did", (ctx) => {
    const { renames, root } = renamedOf(dropdowns);
    const item = core(root);

    return everyMember(
      ctx,
      {
        box: "every answer to the three blanks, each unanswered or one of its choices",
        members: dropdownAnswers,
        oracle: "the old service: each blank graded by its own interaction's key",
        suite: "processing/alpha/choice-identity-dropdowns",
      },
      (answer) => {
        assert.strictEqual(scored(item, renamedAnswers(renames, answer)), dropdownsScore(answer));
      },
    );
  });

  it.effect(
    "renames a directed pair's sources and targets by their own tables, in key and mapping",
    (ctx) => {
      const { renames, root } = renamedOf(gapMatches);
      assert.deepStrictEqual(renames, [
        {
          response: "Q",
          shape: "directed-pair",
          source: [
            { from: "W1", to: "tb_c_2_W1" },
            { from: "W2", to: "tb_c_2_W2" },
          ],
          target: [
            { from: "G1", to: "tb_c_2_G1" },
            { from: "G2", to: "tb_c_2_G2" },
          ],
        },
      ]);
      const item = core(root);

      return everyMember(
        ctx,
        {
          box: "every pair of answers to the two gap matches, no tile or gap filled twice",
          members: gapAnswers,
          oracle: "the old service: each gap match graded by its own key or mapping",
          suite: "processing/alpha/choice-identity-gap-matches",
        },
        (answer) => {
          assert.strictEqual(
            scored(item, renamedAnswers(renames, answer)),
            gapMatchesScore(answer),
          );
        },
      );
    },
  );

  it.effect("renames one Match interaction's target set apart from its source set", (ctx) => {
    const { renames, root } = renamedOf(selfMatch);
    assert.deepStrictEqual(renames, [
      {
        response: "M",
        shape: "directed-pair",
        source: [],
        target: [
          { from: "X", to: "tb_c_1_X" },
          { from: "Y", to: "tb_c_1_Y" },
        ],
      },
    ]);
    const item = core(root);

    return everyMember(
      ctx,
      {
        box: "every one-pair answer to the match",
        members: matchAnswers,
        oracle: "the old service: credit where the source X is matched with the target Y",
        suite: "processing/alpha/choice-identity-self-match",
      },
      (answer) => {
        assert.strictEqual(
          scored(item, renamedAnswers(renames, answer)),
          answer.M[0] === "X Y" ? 1 : 0,
        );
      },
    );
  });

  it("is deterministic and idempotent: a converted item is returned itself, with no renames", () => {
    const once = renamedOf(dropdowns);
    assert.deepStrictEqual(renamedOf(dropdowns), once);

    const again = choiceIdentity(once.root);
    assert.deepStrictEqual(again, { feedback: [], kind: "renamed", renames: [], root: once.root });
    assert.strictEqual(again.kind === "renamed" ? again.root : undefined, once.root);
  });

  it("mints past every identifier the item already uses", () => {
    const xml = dropdowns.replace(
      `<qti-outcome-declaration identifier="SCORE"`,
      `<qti-outcome-declaration identifier="tb_c_2_option_0" cardinality="single" base-type="float"/><qti-outcome-declaration identifier="SCORE"`,
    );
    const { renames, root } = renamedOf(xml);
    assert.deepStrictEqual(renames[0]?.shape === "identifier" ? renames[0].pool[0] : undefined, {
      from: "option_0",
      to: "tb_c_2_option_0_2",
    });
    core(root);
  });

  it("keeps a recorded answer's unrenamed and unoffered texts, and never changes the answer given", () => {
    const { renames } = renamedOf(dropdowns);
    const posted = Object.freeze({ A: "option_0", B: ["option_1", "stray_7"], Z: "option_0" });
    assert.deepStrictEqual(renamedAnswers(renames, posted), {
      A: "option_0",
      B: ["tb_c_2_option_1", "stray_7"],
      Z: "option_0",
    });
    assert.deepStrictEqual(posted, { A: "option_0", B: ["option_1", "stray_7"], Z: "option_0" });
  });

  it("refuses what no rename keeps exact, naming the place", () => {
    const refusalOf = (xml: string): string => {
      assert.notStrictEqual(xml, dropdowns);
      const done = choiceIdentity(rootOf(xml));

      return done.kind === "refused" ? done.detail : assert.fail("refused");
    };
    assert.include(
      refusalOf(
        dropdowns.replace(
          `<qti-inline-choice identifier="option_1">word 1</qti-inline-choice></qti-inline-choice-interaction></p>`,
          `<qti-inline-choice identifier="option_1">word 1</qti-inline-choice><qti-inline-choice identifier="option_1">again</qti-inline-choice></qti-inline-choice-interaction></p>`,
        ),
      ),
      "pool",
    );
    assert.include(
      refusalOf(
        dropdowns.replace(
          `<qti-set-outcome-value identifier="SCORE"><qti-sum><qti-variable identifier="SCORE"/><qti-map-response identifier="C"/>`,
          `<qti-set-outcome-value identifier="FEEDBACK"><qti-variable identifier="B"/></qti-set-outcome-value><qti-set-outcome-value identifier="SCORE"><qti-sum><qti-variable identifier="FEEDBACK"/><qti-map-response identifier="C"/>`,
        ),
      ),
      "read FEEDBACK only to show feedback",
    );
    assert.include(
      refusalOf(
        dropdowns.replace(
          `<qti-match><qti-variable identifier="B"/><qti-correct identifier="B"/></qti-match>`,
          `<qti-match><qti-variable identifier="B"/><qti-variable identifier="C"/></qti-match>`,
        ),
      ),
      "names no renamed choice exactly",
    );
    assert.include(
      refusalOf(
        dropdowns.replace(
          `</p></qti-item-body>`,
          `</p><p><qti-hottext identifier="h1">x</qti-hottext> <qti-hottext identifier="h1">y</qti-hottext></p></qti-item-body>`,
        ),
      ),
      "no interaction holds",
    );
  });

  describe("choiceIdentity: a renamed response carried into a feedback outcome", () => {
    /**
     * A tree's QTI elements, in document order.
     *
     * @param element - The tree's root.
     * @returns Its elements.
     */
    const qtiDescendantsOf = (element: XmlElement): readonly XmlElement[] =>
      element.children.flatMap((child) =>
        child.kind === "element" ? [child, ...qtiDescendantsOf(child)] : [],
      );

    /**
     * {@link dropdowns} with B's value carried into FEEDBACK, shown by feedback naming B's choices,
     * and FEEDBACK set to a literal in one branch, as TimeBack's EBSR items write it.
     */
    const carried = dropdowns
      .replace(
        `<qti-response-declaration identifier="A"`,
        `<qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="identifier"/><qti-response-declaration identifier="A"`,
      )
      .replace(
        `</p></qti-item-body>`,
        `</p><qti-feedback-block outcome-identifier="FEEDBACK" identifier="option_2" show-hide="show"><p>Right.</p></qti-feedback-block><qti-feedback-block outcome-identifier="FEEDBACK" identifier="option_0" show-hide="show"><p>No.</p></qti-feedback-block><qti-feedback-block outcome-identifier="FEEDBACK" identifier="CORRECT" show-hide="show"><p>Kept.</p></qti-feedback-block></qti-item-body>`,
      )
      .replace(
        `<qti-set-outcome-value identifier="SCORE"><qti-sum><qti-variable identifier="SCORE"/><qti-map-response identifier="C"/>`,
        `<qti-set-outcome-value identifier="FEEDBACK"><qti-variable identifier="B"/></qti-set-outcome-value><qti-response-condition><qti-response-if><qti-is-null><qti-variable identifier="B"/></qti-is-null><qti-set-outcome-value identifier="FEEDBACK"><qti-base-value base-type="identifier">option_0</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition><qti-set-outcome-value identifier="SCORE"><qti-sum><qti-variable identifier="SCORE"/><qti-map-response identifier="C"/>`,
      );

    it("renames the feedback and the literals by the response's renames, and records them", () => {
      assert.notStrictEqual(carried, dropdowns);
      const done = renamedOf(carried);
      assert.deepStrictEqual(done.feedback, [
        {
          copies: [],
          kept: [],
          outcome: "FEEDBACK",
          renames: [
            { from: "option_0", to: "tb_c_2_option_0" },
            { from: "option_2", to: "tb_c_2_option_2" },
          ],
        },
      ]);
      const shown = qtiDescendantsOf(done.root)
        .filter((element) => element.local === "qti-feedback-block")
        .map((element) => element.attributes.find((each) => each.local === "identifier")?.value);
      assert.deepStrictEqual(shown, ["tb_c_2_option_2", "tb_c_2_option_0", "CORRECT"]);
      const literal = qtiDescendantsOf(done.root)
        .filter(
          (element) =>
            element.local === "qti-set-outcome-value" &&
            element.attributes.some(
              (each) => each.local === "identifier" && each.value === "FEEDBACK",
            ),
        )
        .flatMap((setter) => qtiDescendantsOf(setter))
        .find((element) => element.local === "qti-base-value");
      assert.include(
        literal?.children.map((child) => (child.kind === "text" ? child.value : "")).join(""),
        "tb_c_2_option_0",
        "FEEDBACK's literal renamed as B's choice",
      );
    });

    it("copies the feedback a choice both kept and renamed shows, each copy by the renamed form", () => {
      const shared = carried
        .replace(
          `<qti-set-outcome-value identifier="FEEDBACK"><qti-variable identifier="B"/></qti-set-outcome-value>`,
          `<qti-set-outcome-value identifier="FEEDBACK"><qti-multiple><qti-variable identifier="A"/><qti-variable identifier="B"/></qti-multiple></qti-set-outcome-value>`,
        )
        .replace(
          `<qti-set-outcome-value identifier="FEEDBACK"><qti-base-value base-type="identifier">option_0</qti-base-value></qti-set-outcome-value>`,
          `<qti-set-outcome-value identifier="FEEDBACK"><qti-multiple><qti-base-value base-type="identifier">option_0</qti-base-value></qti-multiple></qti-set-outcome-value>`,
        )
        .replace(
          `identifier="FEEDBACK" cardinality="single"`,
          `identifier="FEEDBACK" cardinality="multiple"`,
        );
      assert.notStrictEqual(shared, carried);
      const done = renamedOf(shared);
      assert.deepStrictEqual(done.feedback, [
        {
          copies: [
            { from: "option_2", to: "tb_c_2_option_2" },
            { from: "option_0", to: "tb_c_2_option_0" },
          ],
          kept: ["option_0"],
          outcome: "FEEDBACK",
          renames: [],
        },
      ]);
      const shown = qtiDescendantsOf(done.root)
        .filter((element) => element.local === "qti-feedback-block")
        .map((element) => element.attributes.find((each) => each.local === "identifier")?.value);
      assert.deepStrictEqual(shown, [
        "option_2",
        "tb_c_2_option_2",
        "option_0",
        "tb_c_2_option_0",
        "CORRECT",
      ]);
      const after = compileItem(done.root, { sha256: "6".repeat(64) }, noRubrics);
      assert.isTrue(after.ok, after.ok ? "" : after.refusal.detail);
    });

    it("renames a choice that holds the feedback it shows, the feedback renamed with it", () => {
      const choices = (response: string): string =>
        `<qti-choice-interaction response-identifier="${response}" max-choices="1">${["X", "Y"].map((id) => `<qti-simple-choice identifier="${id}">${id}<qti-feedback-inline outcome-identifier="FB_${response}" identifier="${id}" show-hide="show">about ${id}</qti-feedback-inline></qti-simple-choice>`).join("")}</qti-choice-interaction>`;
      const declared = (response: string): string =>
        `<qti-response-declaration identifier="${response}" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>X</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="FB_${response}" cardinality="single" base-type="identifier"/>`;
      const xml = `<qti-assessment-item xmlns="${ns}" identifier="f" title="T" adaptive="false" time-dependent="false">${declared("P")}${declared("Q")}<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body>${choices("P")}${choices("Q")}</qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-and><qti-match><qti-variable identifier="P"/><qti-correct identifier="P"/></qti-match><qti-match><qti-variable identifier="Q"/><qti-correct identifier="Q"/></qti-match></qti-and><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition><qti-set-outcome-value identifier="FB_P"><qti-variable identifier="P"/></qti-set-outcome-value><qti-set-outcome-value identifier="FB_Q"><qti-variable identifier="Q"/></qti-set-outcome-value></qti-response-processing></qti-assessment-item>`;
      const done = renamedOf(xml);
      const named = (local: string): readonly (string | undefined)[] =>
        qtiDescendantsOf(done.root)
          .filter((element) => element.local === local)
          .map((element) => element.attributes.find((each) => each.local === "identifier")?.value);
      assert.deepStrictEqual(named("qti-simple-choice"), ["X", "Y", "tb_c_2_X", "tb_c_2_Y"]);
      assert.deepStrictEqual(named("qti-feedback-inline"), ["X", "Y", "tb_c_2_X", "tb_c_2_Y"]);
      const after = compileItem(done.root, { sha256: "6".repeat(64) }, noRubrics);
      assert.isTrue(after.ok, after.ok ? "" : after.refusal.detail);
    });

    it("compiles on the core's entry once renamed, where the core refuses it as stored", () => {
      const done = renamedOf(carried);
      const before = compiledFrom(carried);
      assert.isFalse(before.ok, "the core refuses the item as stored");
      const after = compileItem(done.root, { sha256: "6".repeat(64) }, noRubrics);
      assert.isTrue(after.ok, after.ok ? "" : after.refusal.detail);
    });
  });
});
