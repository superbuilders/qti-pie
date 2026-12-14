/**
 * A test's rubric for the candidate (`buildTestRubrics` in `#plate/model/item.ts`,
 * `redactTestRubric` in `#plate/redact/walk.ts`, `saidOf` in `#plate/speech/said.ts`): which rubric
 * blocks of a test, of its parts and of its sections the candidate is shown on entering a
 * structure, in what order, what read-aloud says of them, what the redaction
 * gives the page of them, and what their printed variables print.
 *
 * The rules each case holds, from QTI 3.0.1: a rubric block's content is shown in "The views in
 * which the rubric block's content are to be shown" (information model §5.160.1, TestRubricBlock
 * `view`); "Test content rubric block content (including parts and sections) must be presented to
 * the candidate ... when they initially enter the structure they are defined in" (implementation
 * guide §4.6.1), while a section's rubric "is presented to the candidate with each item contained
 * (directly or indirectly) by the section" (information model §4.2.14), so it is no page of its own
 * (reading `section-rubric-display`), and plate, which writes no such page yet, names each one the
 * candidate is shown as a feature not delivered; "any text or alternative text ... is by default
 * expected to be read aloud to spoken candidates" (implementation guide §5.2.1), so the content a
 * candidate is shown is said; and a printed variable's
 * `format` is "The format conversion specifier to use when converting numerical values to
 * strings" (information model PrintedVariable), ISO C's.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { array, element, int, subset } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter, Option, Result } from "effect";
import { configure } from "#plate/configuration.ts";
import { walk } from "#plate/document/source.ts";
import type { SourceChild, SourceDocument, SourceElement } from "#plate/document/source.ts";
import { rubricViews } from "#plate/model/item.dictionary.ts";
import type { RedactedNode, TestStructure } from "#plate/model/item.ts";
import { redactTestRubric } from "#plate/redact/walk.ts";
import { saidOf } from "#plate/speech/said.ts";
import { noSupports } from "@qti-pie/afa-pnp/supports.ts";
import { admittedSource } from "#plate/test/admitted.ts";
import { boxHolds } from "#plate/test/box.ts";
import { integer } from "#plate/test/fixtures.ts";
import { textOf } from "#plate/test/page.ts";
import { attr, declaration, doc, el, text } from "#plate/test/source.ts";
import { acceptedTest } from "#plate/validate/verdict.ts";
import type { AcceptedTest } from "#plate/validate/verdict.ts";
import { previewSeed } from "#plate/seed.ts";

/**
 * The most one case may take before the explorer names it hung.
 */
const caseHang = Duration.seconds(30);

/**
 * The words of the block a case varies.
 */
const directions = "Read the directions.";

/**
 * Construct a `qti-rubric-block` of a test holding one paragraph, and what follows the content
 * body.
 *
 * @param view The block's `view`, as written.
 * @param content The paragraph's children.
 * @param after The block's children after its `qti-content-body`, its own printed variable.
 * @returns The block.
 */
const rubricBlock = (
  view: string,
  content: readonly SourceChild[],
  after: readonly SourceElement[],
): SourceElement =>
  el(
    "qti-rubric-block",
    [attr("use", "instructions"), attr("view", view)],
    [el("qti-content-body", [], [el("p", [], content)]), ...after],
  );

/**
 * A part of a test a case builds: its identifier, its own blocks, and the sections it holds.
 */
interface PartSource {
  readonly blocks: readonly SourceElement[];
  readonly identifier: string;
  readonly sections: readonly SourceElement[];
}

/**
 * Construct an assessment section holding rubric blocks and sections.
 *
 * @param identifier The section's identifier.
 * @param children Its blocks, then its sections.
 * @returns The section.
 */
const section = (identifier: string, children: readonly SourceElement[]): SourceElement =>
  el(
    "qti-assessment-section",
    [attr("identifier", identifier), attr("title", "Section"), attr("visible", "true")],
    children,
  );

/**
 * Construct a test document: its outcome declarations, the test's own rubric blocks, and its parts.
 *
 * @param parts The test's declarations, own blocks and parts.
 * @returns The document at `tests/test.xml`.
 */
const test = (parts: {
  readonly declarations: readonly SourceElement[];
  readonly parts: readonly PartSource[];
  readonly test: readonly SourceElement[];
}): SourceDocument =>
  doc(
    "tests/test.xml",
    el(
      "qti-assessment-test",
      [attr("identifier", "T"), attr("title", "Test")],
      [
        ...parts.declarations,
        ...parts.test,
        ...parts.parts.map((part) =>
          el(
            "qti-test-part",
            [
              attr("identifier", part.identifier),
              attr("navigation-mode", "linear"),
              attr("submission-mode", "individual"),
            ],
            [...part.blocks, ...(part.sections.length === 0 ? [section("S0", [])] : part.sections)],
          ),
        ),
      ],
    ),
  );

/**
 * Open a test document a case builds, which `checkAdmitted` must accept as a test.
 *
 * @param source The document.
 * @returns The accepted test.
 */
const openTest = (source: SourceDocument): AcceptedTest =>
  Option.getOrElse(acceptedTest(admittedSource(source)), () =>
    assert.fail(`${source.location} is not accepted as a test`),
  );

/**
 * Give the text of each block of a structure's redacted rubric, in order.
 *
 * @param body The redacted rubric's blocks.
 * @returns Each kept block's text.
 */
const blockTexts = (body: readonly RedactedNode[]): readonly string[] =>
  body.flatMap((node) =>
    node.kind === "content" && node.element === "qti-rubric-block"
      ? [textOf(node.node.content)]
      : [],
  );

/**
 * Give the features of every notice a structure's redacted rubric holds, at any depth.
 *
 * @param nodes The nodes.
 * @returns The notices' features, in document order.
 */
const noticesIn = (nodes: readonly RedactedNode[]): readonly string[] =>
  nodes.flatMap((node): readonly string[] => {
    if (node.kind === "unsupported") {
      return [node.feature];
    }

    if (node.kind === "element") {
      return noticesIn(node.children);
    }

    return node.kind === "content" && node.element === "qti-rubric-block"
      ? noticesIn(node.node.content)
      : [];
  });

/**
 * The paths of the elements of a document a predicate holds, as the document's walk names them.
 *
 * @param source The document.
 * @param holds The predicate.
 * @returns Their paths, in document order.
 */
const pathsWhere = (
  source: SourceDocument,
  holds: (element: SourceElement) => boolean,
): readonly string[] =>
  Array.from(walk(source)).flatMap((visit) => (holds(visit.element) ? [visit.path] : []));

/**
 * The structures a case of the views box puts the block in.
 */
const placements = ["test", "test-part"] as const;

/**
 * One case of the views box: the structure its block stands in, and the views its `view` lists.
 */
interface Placed {
  readonly placement: (typeof placements)[number];
  readonly views: readonly string[];
}

/**
 * Draw a case of the views box: every structure, and every nonempty set of the XSD's six views in
 * its order.
 */
const placed: Gen<Placed> = (source) => ({
  placement: source.draw(element(placements)),
  views: source.draw(subset(rubricViews, { max: 6, min: 1 })),
});

/**
 * How many cases {@link placed} draws: two structures by every nonempty subset of six views.
 */
const PLACED = 2 * (2 ** 6 - 1);

/**
 * The views a block of the order box is written for: the candidate's, or the scorer's alone.
 */
const orderViews = ["candidate", "scorer"] as const;

/**
 * One case of the order box: the views of the test's own blocks, of the first part's and of the
 * second part's, each list in document order.
 */
interface Ordered {
  readonly first: readonly (typeof orderViews)[number][];
  readonly second: readonly (typeof orderViews)[number][];
  readonly test: readonly (typeof orderViews)[number][];
}

/**
 * Draw a case of the order box: up to two blocks in the test, up to two in the first part and up
 * to one in the second, each for the candidate or the scorer.
 */
const ordered: Gen<Ordered> = (source) => ({
  first: source.draw(array(element(orderViews), { max: 2, min: 0 })),
  second: source.draw(array(element(orderViews), { max: 1, min: 0 })),
  test: source.draw(array(element(orderViews), { max: 2, min: 0 })),
});

/**
 * How many cases {@link ordered} draws: 1 + 2 + 4 lists of up to two blocks, twice, by 1 + 2
 * lists of up to one.
 */
const ORDERED = 7 * 7 * 3;

/**
 * Where a case of the printed box puts its printed variable: inside the block's paragraph, or as
 * the block's own last child, where TestRubricBlockDType places one.
 */
const printedPlacements = ["content", "block"] as const;

/**
 * The formats a case of the printed box writes, none among them, each with the text ISO C's
 * `printf` gives an `int` under it: `i` and `d` signed decimal, `+` a sign always, `0` with a
 * width pads with zeros after the sign to the width. With no `format`, the value prints in its
 * default form, an integer's decimal digits.
 */
const formats = [
  { format: Option.none<string>(), printed: (n: number) => String(n) },
  { format: Option.some("%i"), printed: (n: number) => String(n) },
  { format: Option.some("%+d"), printed: (n: number) => (n < 0 ? String(n) : `+${String(n)}`) },
  {
    format: Option.some("%03i"),
    printed: (n: number) =>
      n < 0 ? `-${String(-n).padStart(2, "0")}` : String(n).padStart(3, "0"),
  },
] as const;

/**
 * One case of the printed box: where the variable stands, its format, and the outcome's value.
 */
interface Printed {
  readonly format: (typeof formats)[number];
  readonly placement: (typeof printedPlacements)[number];
  readonly value: number;
}

/**
 * Draw a case of the printed box: both placements, every format, every integer from -3 to 3.
 */
const printedCases: Gen<Printed> = (source) => ({
  format: source.draw(element(formats)),
  placement: source.draw(element(printedPlacements)),
  value: source.draw(int(-3, 3)),
});

/**
 * How many cases {@link printedCases} draws.
 */
const PRINTED = 2 * formats.length * 7;

describe("a test's rubric for the candidate", () => {
  it.effect(
    `shows a test's or part's block exactly when its view names the candidate, and names each section's block for the candidate unshown, over both structures and every nonempty view set: ${String(PLACED)} documents`,
    (ctx) =>
      Effect.gen(function* views() {
        const configuration = yield* configure({ seed: previewSeed("") });
        const options = { configuration, supports: noSupports, view: "candidate" as const };

        yield* boxHolds(placed, PLACED);
        yield* searched(
          ctx,
          exhaust(
            {
              box: "a block in the test or in its part, its view every nonempty set of View.Type's six views in the XSD's order, beside a section's block for the candidate",
              caseHang,
              coverage: requiredInSpace<"shown" | "left out">(["shown", "left out"]),
              generator: placed,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "TestRubricBlock view (information model 5.160.1) and implementation guide 4.6.1: a test's or part's block is presented on entry exactly when its view lists candidate; a section's is shown with its items (4.2.14), never on entry, so it is a feature not delivered; and what is shown is said (guide 5.2.1)",
              },
              suite: "plate/test-rubric/views",
            },
            (drawn, c) =>
              Effect.sync(() => {
                const block = rubricBlock(` ${drawn.views.join("\t")} `, [text(directions)], []);
                const sectionBlock = rubricBlock("candidate", [text("Section directions.")], []);
                const source = test({
                  declarations: [],
                  parts: [
                    {
                      blocks: drawn.placement === "test-part" ? [block] : [],
                      identifier: "P1",
                      sections: [section("S1", [sectionBlock])],
                    },
                  ],
                  test: drawn.placement === "test" ? [block] : [],
                });
                const accepted = openTest(source);
                const shown = drawn.views.includes("candidate");
                const label = `${drawn.placement}: ${drawn.views.join(" ")}`;
                c.note(shown ? "shown" : "left out");

                const structure: TestStructure =
                  drawn.placement === "test"
                    ? { kind: "test" }
                    : { identifier: "P1", kind: "test-part" };
                assert.deepStrictEqual(
                  accepted.test.rubrics.map((rubric) => ({
                    structure: rubric.structure,
                    texts: blockTexts(
                      Result.getOrThrow(redactTestRubric(accepted, rubric, options, {})).body,
                    ),
                  })),
                  shown ? [{ structure, texts: [directions] }] : [],
                  label,
                );
                assert.strictEqual(
                  accepted.test.unsupported[0]?.feature,
                  "root:qti-assessment-test",
                  label,
                );
                assert.deepStrictEqual(
                  accepted.test.unsupported.flatMap((feature) =>
                    feature.feature === "qti-rubric-block" ? [feature.path] : [],
                  ),
                  pathsWhere(source, (each) => each === sectionBlock),
                  label,
                );
                assert.strictEqual(JSON.stringify(accepted).includes(directions), shown, label);
                assert.isFalse(JSON.stringify(accepted).includes("Section directions."), label);
                assert.deepStrictEqual(
                  saidOf(source).parts.map((part) => part.text),
                  shown ? [directions] : [],
                  label,
                );
              }),
          ),
        );
      }),
  );

  it.effect(
    `lists each structure's candidate blocks in document order, the test's first, then each part's by its identifier, and marks every section's candidate block at any depth: ${String(ORDERED)} documents`,
    (ctx) =>
      Effect.gen(function* order() {
        const configuration = yield* configure({ seed: previewSeed("") });
        const options = { configuration, supports: noSupports, view: "candidate" as const };

        yield* boxHolds(ordered, ORDERED);
        yield* searched(
          ctx,
          exhaust(
            {
              box: "up to two blocks in the test, up to two in part P1 and up to one in part P2, each for the candidate or the scorer alone, beside sections nested in P1 holding blocks for both",
              caseHang,
              coverage: requiredInSpace<"several" | "one" | "none">(["several", "one", "none"]),
              generator: ordered,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "implementation guide 4.6.1: a structure's blocks are presented on entering it, the test before its parts and each part in its turn, each block for the views its view names (information model 5.160.1); a section's for the candidate is shown with its items (4.2.14), a feature plate does not deliver",
              },
              suite: "plate/test-rubric/order",
            },
            (drawn, c) =>
              Effect.sync(() => {
                const blocksOf = (
                  name: string,
                  views: readonly (typeof orderViews)[number][],
                ): readonly SourceElement[] =>
                  views.map((view, index) =>
                    rubricBlock(view, [text(`${name} block ${String(index + 1)} for ${view}`)], []),
                  );
                const outer = rubricBlock("candidate", [text("S1 for the candidate")], []);
                const inner = rubricBlock("candidate", [text("S2 for the candidate")], []);
                const source = test({
                  declarations: [],
                  parts: [
                    {
                      blocks: blocksOf("P1", drawn.first),
                      identifier: "P1",
                      sections: [
                        section("S1", [
                          outer,
                          rubricBlock("scorer", [text("S1 for the scorer")], []),
                          section("S2", [inner]),
                        ]),
                      ],
                    },
                    {
                      blocks: blocksOf("P2", drawn.second),
                      identifier: "P2",
                      sections: [],
                    },
                  ],
                  test: blocksOf("T", drawn.test),
                });
                const accepted = openTest(source);
                const expected = [
                  { name: "T", structure: { kind: "test" } as const, views: drawn.test },
                  {
                    name: "P1",
                    structure: { identifier: "P1", kind: "test-part" } as const,
                    views: drawn.first,
                  },
                  {
                    name: "P2",
                    structure: { identifier: "P2", kind: "test-part" } as const,
                    views: drawn.second,
                  },
                ].flatMap(({ name, structure, views }) => {
                  const texts = views.flatMap((view, index) =>
                    view === "candidate"
                      ? [`${name} block ${String(index + 1)} for candidate`]
                      : [],
                  );

                  return texts.length === 0 ? [] : [{ structure, texts }];
                });
                const shown = expected.flatMap(({ texts }) => texts).length;
                c.note(shown > 1 ? "several" : shown === 1 ? "one" : "none");

                assert.deepStrictEqual(
                  accepted.test.rubrics.map((rubric) => ({
                    structure: rubric.structure,
                    texts: blockTexts(
                      Result.getOrThrow(redactTestRubric(accepted, rubric, options, {})).body,
                    ),
                  })),
                  expected,
                );
                assert.deepStrictEqual(
                  accepted.test.unsupported.flatMap((feature) =>
                    feature.feature === "qti-rubric-block" ? [feature.path] : [],
                  ),
                  pathsWhere(source, (each) => each === outer || each === inner),
                );
              }),
          ),
        );
      }),
  );

  it.effect(
    `prints a test outcome in a block, inside its content or as the block's own printed variable, as ISO C prints the integer under its format, and leaves it its notice where the host hands no value: ${String(PRINTED)} cases`,
    (ctx) =>
      Effect.gen(function* printed() {
        const configuration = yield* configure({ seed: previewSeed("") });
        const options = { configuration, supports: noSupports, view: "candidate" as const };
        const declared = [declaration("qti-outcome-declaration", "SCORE", "integer", "single", [])];

        yield* boxHolds(printedCases, PRINTED);
        yield* searched(
          ctx,
          exhaust(
            {
              box: "a printed variable inside the block's paragraph or as the block's last child, its format none, %i, %+d or %03i, the outcome every integer from -3 to 3",
              caseHang,
              coverage: requiredInSpace<(typeof printedPlacements)[number]>(printedPlacements),
              generator: printedCases,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "TestRubricBlockDType's last child qti-printed-variable (information model 5.160.6) and PrintedVariable format, an ISO C conversion specifier: i and d signed decimal, + a sign always, 0 with a width zero padding after the sign; no format the default decimal form",
              },
              suite: "plate/test-rubric/printed",
            },
            (drawn, c) =>
              Effect.sync(() => {
                c.note(drawn.placement);
                const variable = el(
                  "qti-printed-variable",
                  [
                    ...Option.toArray(Option.map(drawn.format.format, (f) => attr("format", f))),
                    attr("identifier", "SCORE"),
                  ],
                  [],
                );
                const block =
                  drawn.placement === "content"
                    ? rubricBlock("candidate", [text("Your score: "), variable], [])
                    : rubricBlock("candidate", [text("Your score: ")], [variable]);
                const accepted = openTest(
                  test({
                    declarations: declared,
                    parts: [{ blocks: [], identifier: "P1", sections: [] }],
                    test: [block],
                  }),
                );
                const [rubric] = accepted.test.rubrics;
                if (rubric === undefined) {
                  return assert.fail("the test lists no rubric for the candidate");
                }

                const unprinted = Result.getOrThrow(
                  redactTestRubric(accepted, rubric, options, {}),
                );
                assert.deepStrictEqual(noticesIn(unprinted.body), ["qti-printed-variable"]);

                const shown = Result.getOrThrow(
                  redactTestRubric(accepted, rubric, options, {
                    SCORE: integer(BigInt(drawn.value)),
                  }),
                );
                assert.deepStrictEqual(blockTexts(shown.body), [
                  `Your score: ${drawn.format.printed(drawn.value)}`,
                ]);
                assert.deepStrictEqual(noticesIn(shown.body), []);
              }),
          ),
        );
      }),
  );
});
