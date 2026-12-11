/**
 * The converter of TimeBack's gap bins (`gapBins`): each item here has the shape of one class of
 * TimeBack's store (a picture graph whose bins are boxes over an image, purses with no image, a
 * sort into labelled groups), and the oracle is the old service's grading of the item as written
 * (beyond-qti-2 0f3d7b96: the key as a multiset of pairs, its rules over the posted pairs, the body
 * never read), written out per item as a plain function of the answer and searched over every
 * answer of the space. The rewritten item compiles on the core's own `compileItem` and grades every
 * answer, its pairs unchanged, as the oracle does. The items are synthetic: their shape is the
 * store's, their text made up.
 */
import { assert, describe, it } from "@effect/vitest";
import { binsSvg, gapBins } from "#processing/alpha/timeback/gap-bins.ts";
import type { GapBins } from "#processing/alpha/timeback/gap-bins.ts";
import { containerOfSingles } from "#processing/compile/declarations.ts";
import { compileItem } from "#processing/entries.ts";
import { readValue } from "#processing/lexical.ts";
import type { CompiledItem } from "#processing/program.ts";
import { noRubrics } from "#processing/rubric.ts";
import { hexOf, sha256, utf8Bytes } from "#processing/sha256.ts";
import { summaryOf } from "#processing/summary.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { compiledFrom, gradedOnce, rootOf } from "#processing/test/xml.ts";
import type { Single } from "#processing/value.ts";
import { attributeOf, qtiChildren } from "#processing/xml.ts";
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
 * An item's text: one directed-pair response, its key, the body and the rules given.
 *
 * @param key - The key's pairs.
 * @param body - The body's content.
 * @param rules - The response processing.
 * @returns The text.
 */
const itemOf = (key: readonly string[], body: string, rules: string): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="item-1" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="directedPair"><qti-correct-response>${key.map((pair) => `<qti-value>${pair}</qti-value>`).join("")}</qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration><qti-item-body>${body}</qti-item-body>${rules}</qti-assessment-item>`;

/**
 * A row's rule of a picture graph: a third of a point where the response holds exactly `count`
 * symbols in the row.
 *
 * @param row - The row's gap.
 * @param count - The symbols the row takes.
 * @returns The rule.
 */
const rowRule = (row: string, count: number): string => {
  const symbols = (n: number): string =>
    `<qti-multiple>${Array.from({ length: n }, () => `<qti-base-value base-type="directedPair">S ${row}</qti-base-value>`).join("")}</qti-multiple>`;

  return `<qti-response-condition><qti-response-if><qti-and><qti-contains><qti-variable identifier="RESPONSE"/>${symbols(count)}</qti-contains><qti-not><qti-contains><qti-variable identifier="RESPONSE"/>${symbols(count + 1)}</qti-contains></qti-not></qti-and><qti-set-outcome-value identifier="SCORE"><qti-sum><qti-variable identifier="SCORE"/><qti-base-value base-type="float">0.5</qti-base-value></qti-sum></qti-set-outcome-value></qti-response-if></qti-response-condition>`;
};

/**
 * A picture graph as TimeBack's store holds it: one symbol `S` dragged into two rows drawn as
 * boxes over an image, row R1 taking 2 and row R2 taking 1 (capacity 3 each), half a point a row.
 */
const pictureGraph = itemOf(
  ["S R1", "S R1", "S R2"],
  `<qti-gap-match-interaction response-identifier="RESPONSE" shuffle="true" max-associations="0"><qti-prompt>Complete the graph.</qti-prompt><qti-gap-text identifier="S" match-max="0">*</qti-gap-text><div style="position: relative; display: inline-block;"><img src="graph.png" alt="graph" width="400" height="200"/><div style="position: absolute; top: 20px; left: 160px; width: 220px; height: 58.5px;"><qti-gap identifier="R1" match-max="3"/></div><div style="position: absolute; top: 100px; left: 160px; width: 220px; height: 60px;"><qti-gap identifier="R2" match-max="3"/></div></div></qti-gap-match-interaction>`,
  `<qti-response-processing>${rowRule("R1", 2)}${rowRule("R2", 1)}</qti-response-processing>`,
);

/**
 * The old service's score of an answer to {@link pictureGraph}.
 *
 * @param pairs - The posted pairs.
 * @returns The score.
 */
const pictureGraphScore = (pairs: readonly string[]): number =>
  (pairs.filter((pair) => pair === "S R1").length === 2 ? 0.5 : 0) +
  (pairs.filter((pair) => pair === "S R2").length === 1 ? 0.5 : 0);

/**
 * Purses as TimeBack's store holds them, no image: a 10-cent coin dragged into Purse A three times
 * and Purse B once (capacity 5 each), scored by a mapping that credits each pair once.
 */
const purses = itemOf(
  ["C A", "C A", "C A", "C B"],
  `<qti-gap-match-interaction response-identifier="RESPONSE" shuffle="false"><qti-prompt>Make 40 cents.</qti-prompt><qti-gap-text identifier="C" match-max="0">10c</qti-gap-text><p>Purse A: <qti-gap identifier="A" match-max="5"/></p><p>Purse B: <qti-gap identifier="B" match-max="5"/></p></qti-gap-match-interaction>`,
  `<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/>`,
);

/**
 * The old service's score of an answer to {@link purses}: match_correct, the key's multiset.
 *
 * @param pairs - The posted pairs.
 * @returns The score.
 */
const pursesScore = (pairs: readonly string[]): number =>
  pairs.length === 4 &&
  pairs.filter((pair) => pair === "C A").length === 3 &&
  pairs.filter((pair) => pair === "C B").length === 1
    ? 1
    : 0;

/**
 * A sort into labelled groups as TimeBack's store holds it: four cards, two to each group
 * (capacity 2), scored by match_correct.
 */
const sort = itemOf(
  ["L2 G1", "L3 G1", "L1 G2", "L4 G2"],
  `<qti-gap-match-interaction response-identifier="RESPONSE" shuffle="true" max-associations="10">${["L1", "L2", "L3", "L4"].map((card) => `<qti-gap-text identifier="${card}" match-max="1">card ${card}</qti-gap-text>`).join("")}<p>Traits: <span style="display:inline-block"><qti-gap identifier="G1" match-max="2"/></span></p><p>Surroundings: <qti-gap identifier="G2" match-max="2"/></p></qti-gap-match-interaction>`,
  `<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/>`,
);

/**
 * The old service's score of an answer to {@link sort}.
 *
 * @param pairs - The posted pairs.
 * @returns The score.
 */
const sortScore = (pairs: readonly string[]): number =>
  pairs.length === 4 && ["L2 G1", "L3 G1", "L1 G2", "L4 G2"].every((pair) => pairs.includes(pair))
    ? 1
    : 0;

/**
 * The item rewritten.
 *
 * @param xml - The item's text.
 * @returns The rewrite.
 */
const binsOf = (xml: string): GapBins => gapBins(rootOf(xml));

/**
 * An item compiled on the core's own entry, the test failing on a refusal.
 *
 * @param root - The item.
 * @returns The compiled item.
 */
const core = (root: XmlElement): CompiledItem => {
  const item = compileItem(root, { sha256: "8".repeat(64) }, noRubrics);

  return item.ok ? item.value : assert.fail(item.refusal.detail);
};

/**
 * An answer's score on the core: 0 where admission refuses it (a bin filled past its capacity,
 * which neither TimeBack's player nor the old one-choice gaps let a child post), as the service
 * answers a refused answer.
 *
 * @param item - The item.
 * @param pairs - The posted pairs.
 * @returns The score.
 */
const scored = (item: CompiledItem, pairs: readonly string[]): number => {
  const read = pairs.flatMap((pair): readonly Single[] => {
    const value = readValue("directedPair", pair);

    return value.kind === "read" && value.value.kind === "single" ? [value.value] : [];
  });
  const graded = gradedOnce(
    item,
    new Map([["RESPONSE", containerOfSingles("multiple", "directedPair", read)]]),
    new Map(),
  );
  if ("failure" in graded) {
    return assert.fail("the answer is graded");
  }

  if (graded.result.kind === "refused") {
    return 0;
  }

  const summary = summaryOf(item, graded.result, noGraderFeedback);

  return summary.kind === "graded" ? summary.score : assert.fail(summary.kind);
};

/**
 * Every multiset of some pairs, each pair taken 0 to `most` times.
 *
 * @param pairs - The pairs.
 * @param most - The most of each.
 * @returns The multisets.
 */
const multisets = (pairs: readonly string[], most: number): readonly (readonly string[])[] => {
  const [first, ...rest] = pairs;
  if (first === undefined) {
    return [[]];
  }

  const others = multisets(rest, most);

  return Array.from({ length: most + 1 }, (_, count) => count).flatMap((count) =>
    others.map((other) => [...Array.from({ length: count }, () => first), ...other]),
  );
};

/**
 * A list as a non-empty one, the test failing on an empty one.
 *
 * @param items - The list.
 * @returns It.
 */
const nonEmpty = <A>(items: readonly A[]): readonly [A, ...A[]] => {
  const [first, ...rest] = items;

  return first === undefined ? assert.fail("members") : [first, ...rest];
};

/**
 * Every answer to the sort: each card in no group or one of the two.
 */
const sortAnswers = nonEmpty(
  ["L1", "L2", "L3", "L4"].reduce<readonly (readonly string[])[]>(
    (answers, card) =>
      answers.flatMap((answer) => [answer, [...answer, `${card} G1`], [...answer, `${card} G2`]]),
    [[]],
  ),
);

/**
 * The QTI children of the item's body's one interaction.
 *
 * @param root - The item.
 * @returns The interaction.
 */
const interactionOf = (root: XmlElement): XmlElement =>
  qtiChildren(qtiChildren(root).find((child) => child.local === "qti-item-body") ?? root)[0] ??
  assert.fail("an interaction");

describe("gapBins: TimeBack's gap bins written as QTI 3.0.1", () => {
  it.effect("the core refuses each item as stored", (ctx) =>
    everyMember(
      ctx,
      {
        box: "the three stored items",
        members: [pictureGraph, purses, sort],
        oracle: "QTI 3.0.1: a gap holds one choice, so a key filling one twice is unenterable",
        suite: "processing/alpha/gap-bins-stored",
      },
      (xml) => {
        const item = compiledFrom(xml);
        assert.strictEqual(item.ok ? undefined : item.refusal.code, "unenterable-key");
      },
    ),
  );

  it.effect("grades every answer to the picture graph as the old service did", (ctx) => {
    const done = binsOf(pictureGraph);
    assert.deepStrictEqual(done.rewrites, [
      {
        bins: [
          { capacity: 3, identifier: "R1", label: "" },
          { capacity: 3, identifier: "R2", label: "" },
        ],
        form: "graphic-gap-match",
        image: "item",
        response: "RESPONSE",
      },
    ]);
    assert.deepStrictEqual(done.images, []);
    const interaction = interactionOf(done.root);
    assert.deepStrictEqual(
      qtiChildren(interaction)
        .filter((child) => child.local === "qti-associable-hotspot")
        .map((hotspot) => attributeOf(hotspot, "coords")),
      ["160,20,380,79", "160,100,380,160"],
    );
    const item = core(done.root);

    return everyMember(
      ctx,
      {
        box: "every answer placing the symbol 0 to 3 times in each row",
        members: nonEmpty(multisets(["S R1", "S R2"], 3)),
        oracle: "the old service: half a point a row holding exactly its count",
        suite: "processing/alpha/gap-bins-picture-graph",
      },
      (pairs) => {
        assert.strictEqual(scored(item, pairs), pictureGraphScore(pairs));
      },
    );
  });

  it.effect("draws the purses' bins and grades every answer as the old service did", (ctx) => {
    const done = binsOf(purses);
    const bins = [
      { capacity: 5, identifier: "A", label: "Purse A" },
      { capacity: 5, identifier: "B", label: "Purse B" },
    ];
    assert.deepStrictEqual(done.rewrites, [
      { bins, form: "graphic-gap-match", image: "drawn", response: "RESPONSE" },
    ]);
    const { svg } = binsSvg(bins);
    assert.deepStrictEqual(done.images, [
      { path: `media/${hexOf(sha256(utf8Bytes(svg)))}.svg`, svg },
    ]);
    assert.strictEqual(attributeOf(interactionOf(done.root), "max-associations"), "0");
    const item = core(done.root);

    return everyMember(
      ctx,
      {
        box: "every answer placing the coin 0 to 4 times in each purse",
        members: nonEmpty(multisets(["C A", "C B"], 4)),
        oracle: "the old service: match_correct, the key's multiset",
        suite: "processing/alpha/gap-bins-purses",
      },
      (pairs) => {
        assert.strictEqual(scored(item, pairs), pursesScore(pairs));
      },
    );
  });

  it.effect("sorts distinct cards into a Match and grades every answer as before", (ctx) => {
    const done = binsOf(sort);
    assert.deepStrictEqual(done.rewrites, [
      {
        bins: [
          { capacity: 2, identifier: "G1", label: "Traits" },
          { capacity: 2, identifier: "G2", label: "Surroundings" },
        ],
        form: "match",
        image: "item",
        response: "RESPONSE",
      },
    ]);
    const item = core(done.root);

    return everyMember(
      ctx,
      {
        box: "every answer placing each card in no group or one",
        members: sortAnswers,
        oracle: "the old service: match_correct, the key's multiset",
        suite: "processing/alpha/gap-bins-sort",
      },
      (pairs) => {
        assert.strictEqual(scored(item, pairs), sortScore(pairs));
      },
    );
  });

  it("labels each bin by the text just before its gap, two bins in one paragraph apart", () => {
    const oneLine = purses.replace(
      `<p>Purse A: <qti-gap identifier="A" match-max="5"/></p><p>Purse B: <qti-gap identifier="B" match-max="5"/></p>`,
      `<p>Purse A: <qti-gap identifier="A" match-max="5"/><br/> Purse B: <qti-gap identifier="B" match-max="5"/></p>`,
    );
    assert.notStrictEqual(oneLine, purses);
    assert.deepStrictEqual(
      binsOf(oneLine).rewrites.flatMap((rewrite) => rewrite.bins.map((bin) => bin.label)),
      ["Purse A", "Purse B"],
    );
  });

  it("is idempotent: a rewritten item is returned itself", () => {
    const once = binsOf(purses);
    const again = gapBins(once.root);
    assert.strictEqual(again.root, once.root);
    assert.deepStrictEqual(again.rewrites, []);
  });

  it("sorts distinct cards a whole key places in one unbounded gap, leaves alternatives a mapping credits, and lists a duplicated key entry", () => {
    const twoCards = itemOf(
      ["L1 G1", "L2 G1"],
      `<qti-gap-match-interaction response-identifier="RESPONSE"><qti-gap-text identifier="L1" match-max="1">a</qti-gap-text><qti-gap-text identifier="L2" match-max="1">b</qti-gap-text><p>Blank: <qti-gap identifier="G1"/></p></qti-gap-match-interaction>`,
      `<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/>`,
    );
    const whole = binsOf(twoCards);
    assert.deepStrictEqual(whole.rewrites, [
      {
        bins: [{ capacity: 2, identifier: "G1", label: "Blank" }],
        form: "match",
        image: "item",
        response: "RESPONSE",
      },
    ]);
    core(whole.root);

    const alternatives = rootOf(
      twoCards
        .replace(
          "</qti-correct-response>",
          `</qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="L1 G1" mapped-value="1"/><qti-map-entry map-key="L2 G1" mapped-value="1"/></qti-mapping>`,
        )
        .replace("rptemplates/match_correct", "rptemplates/map_response"),
    );
    assert.deepStrictEqual(gapBins(alternatives), {
      images: [],
      listed: [],
      rewrites: [],
      root: alternatives,
    });

    const duplicated = rootOf(
      itemOf(
        ["comma P1", "comma P1"],
        `<qti-gap-match-interaction response-identifier="RESPONSE" max-associations="5"><qti-gap-text identifier="comma" match-max="5">,</qti-gap-text><p>One<qti-gap identifier="P1"/> two</p></qti-gap-match-interaction>`,
        `<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/>`,
      ),
    );
    const listed = gapBins(duplicated);
    assert.strictEqual(listed.root, duplicated);
    assert.deepStrictEqual(
      listed.listed.map((each) => each.response),
      ["RESPONSE"],
    );
    assert.include(listed.listed[0]?.detail ?? "", "duplicated key entry");
  });
});
