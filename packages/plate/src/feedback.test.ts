/**
 * Feedback as a candidate sees it: `qti-modal-feedback`, `qti-feedback-block` and
 * `qti-feedback-inline` shown, hidden or withheld by the outcome values of the attempt a page
 * shows, through the host's own round trip: the record the database returns after an attempt,
 * `restore`, then `redact(…)` and the page it gives in review. Each case states the outcomes the
 * item's response processing sets for its answer, which the QTI database computes.
 *
 * The rule each case holds, from the information model: a
 * feedback element's outcome value matches its `identifier` when it holds a single of base type
 * identifier equal to it, as the value for single cardinality or as a member for multiple
 * (FeedbackBlock `show-hide`, 5.49.3, FeedbackInline 5.52.3, ModalFeedback 5.93.2); `show`, a
 * block's and an inline's default, shows it exactly when the value matches, and `hide` exactly when
 * it does not. Once response processing has run (`attempt` `submitted`) feedback reads the record's
 * outcomes; before, the body is the one "displayed to the candidate at the start of each attempt",
 * "with the visibility of any integrated feedback determined by the default values of the outcome
 * variables" (ItemSessionControl `allow-review`, 7.19.3). Modal feedback "is shown to the candidate
 * directly following response processing" (5.93), so never before. Hidden content never reaches the
 * page, and an interaction inside hidden feedback "must also be hidden. The candidate must not be
 * able to set or update the value of the associated response variables" (5.49).
 *
 * The 1EdTech cases read the corpus, which the suite's global setup fetches before the first test.
 *
 * @module
 */
import { regex } from "arkregex";
import { assert, describe, expectTypeOf, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { array, constant, element, map, oneOf } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter, Option, Result } from "effect";
import { configure } from "#plate/configuration.ts";
import type { Configuration } from "#plate/configuration.ts";
import { qtiNamespace } from "#plate/document/source.ts";
import type { BodyNode, FeedbackContent } from "#plate/model/item.ts";
import type { ItemRecord, Showing } from "#plate/model/record.ts";
import { container, isText, nullOf, single } from "@qti-pie/processing/value.ts";
import type { Value } from "@qti-pie/processing/value.ts";
import { singlesIn } from "#plate/model/values.ts";
import { shownResponses } from "#plate/starting.ts";
import { redact } from "#plate/redact.ts";
import { feedbackBlockTag } from "#plate/redact/walk.ts";
import type { Redacted } from "#plate/redact/walk.ts";
import { restore } from "#plate/restore.ts";
import { readCorpusFile, readCorpusPackage } from "#plate/test/corpus.ts";
import { float, identifier, identifiers, jsonField } from "#plate/test/fixtures.ts";
import { showingOf, shownToCandidate, textOf } from "#plate/test/page.ts";
import { recordOf, takenRecord } from "#plate/test/records.ts";
import { admitted } from "#plate/test/admitted.ts";
import { boxHolds } from "#plate/test/box.ts";
import { acceptedItem } from "#plate/validate/verdict.ts";
import type { Accepted } from "#plate/validate/verdict.ts";
import { previewSeed } from "#plate/seed.ts";

/**
 * The three feedback elements, as an item's verdict names a feature.
 */
const feedbackFeatures: ReadonlySet<string> = new Set([
  "qti-feedback-block",
  "qti-feedback-inline",
  "qti-modal-feedback",
]);

/**
 * Open an item's text, which `checkAdmitted` must accept as an item.
 *
 * @param location The location `admitted` takes.
 * @param xml The item's XML.
 * @returns The accepted item.
 */
const openXml = Effect.fnUntraced(function* openXml(location: string, xml: string) {
  const verdict = yield* admitted(location, new TextEncoder().encode(xml));

  return Option.getOrElse(acceptedItem(verdict), () =>
    assert.fail(`${location} is ${verdict.kind}, not an accepted item`),
  );
});

/**
 * Open a corpus item as it is, which `check` must accept.
 *
 * @param location The item's path under the corpus root.
 * @returns The accepted item.
 */
const openCorpusItem = Effect.fnUntraced(function* openCorpusItem(location: string) {
  const bytes = yield* readCorpusFile(location);

  return yield* openXml(location, new TextDecoder().decode(bytes));
});

/**
 * What one page shows: the redacted item, the payload the page is given, its text, its notices and
 * its modal feedback.
 */
interface Shown {
  /**
   * The text of each modal feedback the page shows, in order.
   */
  readonly modal: readonly string[];
  /**
   * The feature of each notice the page shows, in its body and its modal feedback, in order.
   */
  readonly notices: readonly string[];
  readonly redacted: Redacted;
  /**
   * The page's text, its body's then its modal feedback's, whitespace collapsed.
   */
  readonly text: string;
}

/**
 * List the body nodes below some nodes, each before its descendants, an element's children and a
 * Choice's choices' content among them.
 *
 * @param nodes The nodes.
 * @returns Every node they hold.
 */
const nodesIn = (nodes: readonly BodyNode[]): readonly BodyNode[] =>
  nodes.flatMap((node): readonly BodyNode[] => {
    if (node.kind === "element") {
      return [node, ...nodesIn(node.children)];
    }

    return node.kind === "choice"
      ? [node, ...nodesIn(node.choices.flatMap((choice) => choice.content))]
      : [node];
  });

/**
 * List the model's nodes below some nodes, each before its descendants, through every element's
 * children, a Choice's choices' content, and template and feedback content whatever its
 * visibility, which the model holds whatever an attempt's values.
 *
 * @param nodes The model's nodes.
 * @returns Every node they hold.
 */
const modelNodesIn = (nodes: readonly BodyNode[]): readonly BodyNode[] =>
  nodes.flatMap((node): readonly BodyNode[] => {
    if (node.kind === "element") {
      return [node, ...modelNodesIn(node.children)];
    }

    if (node.kind === "choice") {
      return [node, ...modelNodesIn(node.choices.flatMap((choice) => choice.content))];
    }

    return node.kind === "template-block" ||
      node.kind === "template-inline" ||
      node.kind === "feedback-block" ||
      node.kind === "feedback-inline"
      ? [node, ...modelNodesIn(node.content)]
      : [node];
  });

/**
 * List the feedback blocks and inlines below some of the model's nodes, at any depth.
 *
 * @param nodes The model's nodes.
 * @returns Each, in document order.
 */
const feedbackIn = (nodes: readonly BodyNode[]): readonly FeedbackContent[] =>
  modelNodesIn(nodes).flatMap((node) =>
    node.kind === "feedback-block" || node.kind === "feedback-inline" ? [node] : [],
  );

/**
 * Give the text runs below some of the model's nodes, each with its whitespace collapsed as a
 * page's text is and trimmed, the empty ones left out, the subtrees of `skipped` left out too.
 *
 * @param nodes The model's nodes.
 * @param skipped The nodes whose subtrees are left out.
 * @returns The runs, in document order.
 */
const modelTexts = (
  nodes: readonly BodyNode[],
  skipped: ReadonlySet<BodyNode>,
): readonly string[] =>
  nodes.flatMap((node): readonly string[] => {
    if (skipped.has(node)) {
      return [];
    }

    if (node.kind === "text") {
      const text = node.text.replaceAll(regex("\\s+", "gu"), " ").trim();

      return text === "" ? [] : [text];
    }

    if (node.kind === "element") {
      return modelTexts(node.children, skipped);
    }

    if (node.kind === "choice") {
      return modelTexts(
        node.choices.flatMap((choice) => choice.content),
        skipped,
      );
    }

    return node.kind === "template-block" ||
      node.kind === "template-inline" ||
      node.kind === "feedback-block" ||
      node.kind === "feedback-inline"
      ? modelTexts(node.content, skipped)
      : [];
  });

/**
 * Tell whether a body node is an Inline Choice or holds one below its elements.
 *
 * @param node The node.
 * @returns Whether an Inline Choice is at or below it.
 */
const isInlineChoiceIn = (node: BodyNode): boolean =>
  node.kind === "inline-choice" ||
  (node.kind === "element" && node.children.some(isInlineChoiceIn));

/**
 * Build the page of an item as an app shows it to a candidate: `redact` as `showing` says, which
 * the server shell renders node for node.
 *
 * @param accepted The accepted item.
 * @param configuration The configuration.
 * @param showing What the page is shown by.
 * @returns What the page shows.
 */
const pageShown = (accepted: Accepted, configuration: Configuration, showing: Showing): Shown => {
  const redacted = Result.getOrThrow(
    redact(accepted, { ...shownToCandidate, configuration }, showing),
  );
  const modal = redacted.modalFeedback.map((feedback) => feedback.content);

  return {
    modal: modal.map(textOf),
    notices: nodesIn([...redacted.body, ...modal.flat()]).flatMap((node) =>
      node.kind === "unsupported" ? [node.feature] : [],
    ),
    redacted,
    text: textOf([...redacted.body, ...modal.flat()]),
  };
};

/**
 * Build the page of an item whose test shows feedback, by the record the page shows, or of one
 * that shows no feedback and has no record ({@link showingOf}).
 *
 * @param accepted The accepted item.
 * @param configuration The configuration.
 * @param record The record the page shows feedback by; none for a page that shows no feedback and
 *   has no record.
 * @returns What the page shows.
 */
const shownBy = (
  accepted: Accepted,
  configuration: Configuration,
  record: Option.Option<ItemRecord>,
): Shown => pageShown(accepted, configuration, showingOf(record));

/**
 * The record each corpus item the database refuses to take begins with, by corpus path, stated from
 * the item's declarations as a take states a start (`startOf` in `@qti-pie/processing`: an outcome
 * at its default, a numeric single one with none at 0, a response at its default):
 * Example03-feedbackBlock-solution declares SCORE's normal-maximum 10.0 while its response
 * processing awards 2, and `@qti-pie/processing` refuses an item whose declarations state two
 * maximums (`undeclared-scoring`, QTI 3.0.1 §5.108).
 */
const refusedStarts: ReadonlyMap<string, ItemRecord> = new Map([
  [
    "QTI3_BPIG_Examples/items/Example03-feedbackBlock-solution.xml",
    recordOf({
      outcomes: {
        ASKSOLUTION: identifier("asksolution"),
        EMPTY: nullOf({ base: "identifier", cardinality: "single" }),
        FEEDBACK: nullOf({ base: "identifier", cardinality: "multiple" }),
        SCORE: float(0),
        seenSolution: single("boolean", false),
      },
      responses: {
        RESPONSE: nullOf({ base: "float", cardinality: "single" }),
        SOLREQUEST: nullOf({ base: "boolean", cardinality: "single" }),
      },
    }),
  ],
]);

/**
 * Give an item's record before its first attempt, as the database's take returns it, and restore
 * it, as a host shows an item's first attempt: for a corpus item, the record a take of its
 * document begins with (`takenRecord`), which holds every outcome and response at the start the
 * database gives it, or, for one the database refuses to take, the start the suite states of it
 * (`refusedStarts`); for an item the corpus does not hold, as a hand-built grid, no value
 * (`recordOf`), each case stating the values it shows.
 *
 * @param accepted The accepted item.
 * @returns The record, attempt `none`.
 */
const begun = Effect.fnUntraced(function* begun(accepted: Accepted) {
  const { document } = accepted.item;
  const bytes = yield* Effect.option(readCorpusFile(document));
  const start = Option.match(bytes, {
    onNone: () => recordOf({}),
    onSome: (read) =>
      Option.getOrElse(
        Option.orElse(takenRecord(read), () => Option.fromUndefinedOr(refusedStarts.get(document))),
        () =>
          assert.fail(
            `no take of ${document} gives a record, and the suite states no start of it: state its declared start in refusedStarts`,
          ),
      ),
  });

  return restore(accepted, start).record;
});

/**
 * Give the record an attempt leaves, as the database returns it after grading the answer, and
 * restore it, as a host does between the post and the next page: the item's first record with the
 * answer's responses and the outcomes its response processing set.
 *
 * @param accepted The accepted item.
 * @param responses The responses posted.
 * @param outcomes The outcomes the item's response processing sets for them.
 * @returns The restored record and responses.
 */
const answered = Effect.fnUntraced(function* answered(
  accepted: Accepted,
  responses: Readonly<Record<string, Value>>,
  outcomes: Readonly<Record<string, Value>>,
) {
  const start = yield* begun(accepted);

  return restore(accepted, {
    ...start,
    attempt: "submitted",
    outcomes: { ...start.outcomes, ...outcomes },
    responses: { ...start.responses, ...responses },
  });
});

/**
 * Give a record whose response processing has run with an outcome set, or left out.
 *
 * @param record The record.
 * @param outcome The outcome's identifier.
 * @param value Its value; none to leave the outcome out of the record.
 * @returns The record, attempt `submitted`.
 */
const submittedWith = (
  record: ItemRecord,
  outcome: string,
  value: Option.Option<Value>,
): ItemRecord => ({
  ...record,
  attempt: "submitted",
  outcomes: Option.match(value, {
    onNone: () =>
      Object.fromEntries(Object.entries(record.outcomes).filter(([key]) => key !== outcome)),
    onSome: (held) => ({ ...record.outcomes, [outcome]: held }),
  }),
});

/**
 * The BPIG items the information model's feedback examples are, by corpus path.
 */
const bpig = {
  adaptive: "QTI3_BPIG_Examples/items/Example05-feedbackBlock-adaptive.xml",
  inline: "QTI3_BPIG_Examples/items/Example02-feedbackInline.xml",
  modal: "QTI3_BPIG_Examples/items/Example01-modalFeedback.xml",
  solution: "QTI3_BPIG_Examples/items/Example03-feedbackBlock-solution.xml",
  templateBlock: "QTI3_BPIG_Examples/items/Example04-feedbackBlock-templateBlock.xml",
} as const;

describe("the BPIG feedback examples", () => {
  it.effect(
    "Example01-modalFeedback shows only correct after the right answer, only incorrect after a wrong one, and neither before scoring",
    () =>
      Effect.gen(function* modalExample() {
        const configuration = yield* configure({ seed: previewSeed("") });
        const accepted = yield* openCorpusItem(bpig.modal);
        const right = yield* answered(
          accepted,
          { RESPONSE: identifier("true") },
          { FEEDBACK: identifier("correct") },
        );
        const wrong = yield* answered(
          accepted,
          { RESPONSE: identifier("false") },
          { FEEDBACK: identifier("incorrect") },
        );

        assert.deepStrictEqual(accepted.item.unsupported, []);
        assert.deepStrictEqual(shownBy(accepted, configuration, Option.some(right.record)).modal, [
          "correct",
        ]);
        assert.deepStrictEqual(shownBy(accepted, configuration, Option.some(wrong.record)).modal, [
          "incorrect",
        ]);
        assert.deepStrictEqual(
          shownBy(accepted, configuration, Option.some(yield* begun(accepted))).modal,
          [],
        );
        assert.deepStrictEqual(shownBy(accepted, configuration, Option.none()).modal, []);
      }),
  );

  it.effect(
    "Example01-modalFeedback shows the same modal feedback in answering as in review, with no title when it has none",
    () =>
      Effect.gen(function* modalModes() {
        const configuration = yield* configure({ seed: previewSeed("") });
        const accepted = yield* openCorpusItem(bpig.modal);
        const right = yield* answered(
          accepted,
          { RESPONSE: identifier("true") },
          { FEEDBACK: identifier("correct") },
        );
        const redacted = Result.getOrThrow(
          redact(
            accepted,
            { ...shownToCandidate, configuration },
            { record: right.record, showFeedback: true },
          ),
        );
        const answering = redacted;
        const reviewed = shownBy(accepted, configuration, Option.some(right.record));

        assert.deepStrictEqual(
          answering.modalFeedback.map((feedback) => textOf(feedback.content)),
          ["correct"],
        );
        assert.deepStrictEqual(reviewed.modal, ["correct"]);
        assert.deepStrictEqual(
          reviewed.redacted.modalFeedback.map((feedback) => feedback.title),
          [Option.none()],
        );
      }),
  );

  it.effect(
    "Example02-feedbackInline shows neither choice's inline feedback before scoring, only That's correct after true, and only That's not correct after false",
    () =>
      Effect.gen(function* inlineExample() {
        const configuration = yield* configure({ seed: previewSeed("") });
        const accepted = yield* openCorpusItem(bpig.inline);
        const right = yield* answered(
          accepted,
          { RESPONSE: identifier("true") },
          { FEEDBACK: identifier("true") },
        );
        const wrong = yield* answered(
          accepted,
          { RESPONSE: identifier("false") },
          { FEEDBACK: identifier("false") },
        );
        const shownRight = shownBy(accepted, configuration, Option.some(right.record)).text;
        const shownWrong = shownBy(accepted, configuration, Option.some(wrong.record)).text;

        assert.deepStrictEqual(accepted.item.unsupported, []);

        const unscored = shownBy(accepted, configuration, Option.none()).text;
        const started = shownBy(accepted, configuration, Option.some(yield* begun(accepted))).text;

        assert.notInclude(unscored, "That's", "no record: no inline feedback");
        assert.include(unscored, "True", "no record: the choices");
        assert.notInclude(started, "That's", "the first record: no inline feedback");
        assert.include(started, "True", "the first record: the choices");

        assert.include(shownRight, "That's correct");
        assert.notInclude(shownRight, "That's not correct");
        assert.include(shownWrong, "That's not correct");
        assert.notInclude(shownWrong, "That's correct");
      }),
  );

  it.effect(
    "Example03-feedbackBlock-solution shows a block or inline when the multiple FEEDBACK contains its identifier, and its solution button's block until processing clears ASKSOLUTION",
    () =>
      Effect.gen(function* solutionExample() {
        const configuration = yield* configure({ seed: previewSeed("") });
        const accepted = yield* openCorpusItem(bpig.solution);
        const start = shownBy(accepted, configuration, Option.some(yield* begun(accepted)));
        const ended = {
          ASKSOLUTION: identifier("null"),
          completionStatus: identifier("completed"),
        };
        const right = yield* answered(
          accepted,
          { RESPONSE: float(7.389) },
          { ...ended, FEEDBACK: identifiers("CORRECT"), SCORE: float(2) },
        );
        const wrong = yield* answered(
          accepted,
          { RESPONSE: float(1) },
          { ...ended, FEEDBACK: identifiers("INCORRECT"), SCORE: float(0) },
        );
        const shownRight = shownBy(accepted, configuration, Option.some(right.record));
        const shownWrong = shownBy(accepted, configuration, Option.some(wrong.record));
        const solution = shownBy(
          accepted,
          configuration,
          Option.some(
            submittedWith(
              right.record,
              "FEEDBACK",
              Option.some(identifiers("SOLUTION", "SEEN-SOLUTION")),
            ),
          ),
        );

        assert.include(
          start.redacted.responses.map((response) => response.identifier),
          "SOLREQUEST",
          "at the start, ASKSOLUTION holds its default, asksolution, and FEEDBACK is NULL: the response the shown asksolution block's End Attempt binds is given",
        );
        assert.notInclude(start.text, "Correct");
        assert.notInclude(start.text, "No, that is not the correct answer");
        assert.notInclude(start.text, "your score for this question will be 0");

        assert.include(shownRight.text, "Correct");
        assert.notInclude(shownRight.text, "No, that is not the correct answer");
        assert.include(shownWrong.text, "No, that is not the correct answer");
        assert.notInclude(
          shownRight.redacted.responses.map((response) => response.identifier),
          "SOLREQUEST",
          "after the right answer, the response only the hidden block binds is hidden-only",
        );
        assert.notInclude(
          shownWrong.redacted.responses.map((response) => response.identifier),
          "SOLREQUEST",
          "after a wrong answer, the response only the hidden block binds is hidden-only",
        );

        assert.include(solution.text, "your score for this question will be 0");
        assert.notInclude(solution.text, "Correct");
        assert.notInclude(solution.text, "No, that is not the correct answer");
      }),
  );

  it.effect(
    "Example04-feedbackBlock-templateBlock shows no feedback block or inline on a page that shows no feedback, naming none of the template parts inside them, and under its first record shows only the blocks its outcome defaults show",
    () =>
      Effect.gen(function* templateBlockExample() {
        const configuration = yield* configure({ seed: previewSeed("") });
        const accepted = yield* openCorpusItem(bpig.templateBlock);
        const unshown = shownBy(accepted, configuration, Option.none());
        const start = shownBy(accepted, configuration, Option.some(yield* begun(accepted)));

        assert.notInclude(unshown.text, "Incorrect");
        assert.deepStrictEqual(
          unshown.notices.filter((feature) => feedbackFeatures.has(feature)),
          [],
        );

        assert.include(
          start.redacted.responses.map((response) => response.identifier),
          "SOLREQUEST",
          "the response the shown asksolution block's End Attempt binds is given",
        );

        const hidden = new Set<BodyNode>(
          feedbackIn(accepted.item.body).filter(
            ({ feedbackVisibility }) =>
              feedbackVisibility.outcomeIdentifier === "FEEDBACK" &&
              feedbackVisibility.showHide === "show",
          ),
        );
        const outside = modelTexts(accepted.item.body, hidden).join(" ");
        const evidence = [...hidden]
          .flatMap((node) => modelTexts([node], new Set()))
          .filter((text) => !outside.includes(text) && regex("\\p{L}", "u").test(text));

        assert.isNotEmpty(
          evidence,
          "the runs only FEEDBACK's show elements hold, each with a letter, so a run of punctuation alone tells nothing of where it came from",
        );
        assert.deepStrictEqual(
          evidence.filter((text) => start.text.includes(text)),
          [],
          "FEEDBACK, declared with no default, is NULL before processing and matches no identifier, so no show element over it shows: none of the text only they hold is on the page",
        );
      }),
  );

  it.effect(
    "Example05-feedbackBlock-adaptive posts only the interaction of the part its BODY shows: RESPONSE1 at the start, the drop-downs of option2 after choosing them",
    () =>
      Effect.gen(function* adaptiveExample() {
        const configuration = yield* configure({ seed: previewSeed("") });
        const accepted = yield* openCorpusItem(bpig.adaptive);
        const start = yield* begun(accepted);
        const chosen = yield* answered(
          accepted,
          { RESPONSE1: identifier("OPTION2") },
          { BODY: identifiers("part2", "option2") },
        );
        const posted = (record: ItemRecord): readonly string[] =>
          shownResponses(accepted, { record, showFeedback: true });
        const second = shownBy(accepted, configuration, Option.some(chosen.record)).text;

        assert.deepStrictEqual(posted(start), ["RESPONSE1"]);
        assert.deepStrictEqual(posted(chosen.record), ["RESPONSE22", "RESPONSE23", "RESPONSE24"]);
        assert.include(second, "OK, this is the type of input you have chosen");
        assert.notInclude(second, "Which of these input methods");
        assert.notInclude(second, "Choose the correct saying");
      }),
  );
});

/**
 * The cardinality of the outcome a grid item's feedback reads.
 */
type GridCardinality = "multiple" | "single";

/**
 * The grid's elements, each by the marker its content holds: a block, an inline and a modal
 * feedback, each with `show-hide` `show` (the block's and the inline's left to the default) and
 * `hide`, all over the outcome `FB` and the identifier `A`.
 */
const gridMarkers = [
  "BLOCKSHOW",
  "BLOCKHIDE",
  "INLINESHOW",
  "INLINEHIDE",
  "MODALSHOW",
  "MODALHIDE",
] as const;

/**
 * Write the grid item: {@link gridMarkers}' six elements over `FB`, an identifier outcome of a
 * cardinality, with a declared default or none.
 *
 * @param cardinality `FB`'s cardinality.
 * @param initial `FB`'s declared default, none for no default.
 * @returns The item's XML.
 */
const gridXml = (cardinality: GridCardinality, initial: Option.Option<string>): string =>
  [
    `<qti-assessment-item xmlns="${qtiNamespace}" identifier="grid" title="Grid" adaptive="false" time-dependent="false">`,
    `<qti-outcome-declaration identifier="FB" cardinality="${cardinality}" base-type="identifier">`,
    Option.match(initial, {
      onNone: () => "",
      onSome: (value) => `<qti-default-value><qti-value>${value}</qti-value></qti-default-value>`,
    }),
    "</qti-outcome-declaration>",
    "<qti-item-body>",
    '<qti-feedback-block outcome-identifier="FB" identifier="A"><qti-content-body><p>BLOCKSHOW</p></qti-content-body></qti-feedback-block>',
    '<qti-feedback-block outcome-identifier="FB" identifier="A" show-hide="hide"><qti-content-body><p>BLOCKHIDE</p></qti-content-body></qti-feedback-block>',
    '<p>Inline: <qti-feedback-inline outcome-identifier="FB" identifier="A">INLINESHOW</qti-feedback-inline> <qti-feedback-inline outcome-identifier="FB" identifier="A" show-hide="hide">INLINEHIDE</qti-feedback-inline></p>',
    "</qti-item-body>",
    '<qti-modal-feedback outcome-identifier="FB" identifier="A" show-hide="show"><qti-content-body>MODALSHOW</qti-content-body></qti-modal-feedback>',
    '<qti-modal-feedback outcome-identifier="FB" identifier="A" show-hide="hide"><qti-content-body>MODALHIDE</qti-content-body></qti-modal-feedback>',
    "</qti-assessment-item>",
  ].join("");

/**
 * The cardinalities of the grid's `FB`: single, where a value matches as itself, and multiple,
 * where it matches as a member (FeedbackBlock `show-hide`, 5.49.3).
 */
const GRID_CARDINALITIES = ["single", "multiple"] as const;

/**
 * The identifiers a value of `FB` holds: `A`, the one every grid element names, and `B` and `C`,
 * which match none.
 */
const GRID_IDENTIFIERS = ["A", "B", "C"] as const;

/**
 * Draw a value of `FB` of a cardinality: for single, NULL or `A` or `B`; for multiple, a container
 * of 0 to 2 of {@link GRID_IDENTIFIERS} in any order, the empty one NULL.
 *
 * @param cardinality `FB`'s cardinality.
 * @returns The value's generator.
 */
const gridValue = (cardinality: GridCardinality): Gen<Value> =>
  cardinality === "single"
    ? oneOf([
        constant(nullOf({ base: "identifier", cardinality: "single" })),
        map(element(["A", "B"]), identifier),
      ])
    : map(array(element(GRID_IDENTIFIERS), { max: 2, min: 0 }), (members: readonly string[]) =>
        container("multiple", "identifier", members.filter(isText)),
      );

/**
 * A page of the grid box: one with no record; one under a record whose attempt response processing
 * has not run, `FB` at a start value the database gives; or one after it has run, `FB` set or left
 * out.
 */
type GridPage =
  | { readonly kind: "no record" }
  | { readonly kind: "before processing"; readonly value: Value }
  | { readonly kind: "processed"; readonly value: Option.Option<Value> };

/**
 * A case of the grid box: `FB`'s cardinality and the page.
 */
interface GridCase {
  readonly cardinality: GridCardinality;
  readonly page: GridPage;
}

/**
 * Draw a case of the grid box: each cardinality, and a page with no record, before processing at
 * each of its values, or after processing at each of its values or with `FB` left out.
 */
const gridCase: Gen<GridCase> = (source) => {
  const cardinality = source.draw(element(GRID_CARDINALITIES));
  const value = gridValue(cardinality);
  const page = source.draw(
    oneOf([
      constant<GridPage>({ kind: "no record" }),
      map(value, (held): GridPage => ({ kind: "before processing", value: held })),
      map(oneOf([constant(Option.none()), map(value, Option.some)]), (held): GridPage => ({
        kind: "processed",
        value: held,
      })),
    ]),
  );

  return { cardinality, page };
};

/**
 * How many cases {@link gridCase} draws: single's 3 values and multiple's 1 + 3 + 9, each page
 * with no record, before processing at each value, and after it at each value or with `FB` left
 * out.
 */
const GRID_CASES = 1 + 3 + (3 + 1) + (1 + 13 + (13 + 1));

/**
 * Decide, as the rule says and never from plate's code, which of the grid's markers the page shows
 * for a value of `FB`: `A` matches when the value holds it as itself or a member; `show` shows its
 * element exactly when it matches and `hide` exactly when it does not; and a modal feedback only
 * once response processing has run.
 *
 * @param value `FB`'s value.
 * @param submitted Whether response processing has run in the attempt shown.
 * @returns The markers shown, in {@link gridMarkers}' order.
 */
const gridExpected = (value: Value, submitted: boolean): readonly string[] => {
  const matches = singlesIn(value).some(
    (member) => member.base === "identifier" && member.value === "A",
  );

  return gridMarkers.filter(
    (marker) =>
      (submitted || !marker.startsWith("MODAL")) && (marker.endsWith("SHOW") ? matches : !matches),
  );
};

/**
 * The markers a page of the grid box shows where its test shows feedback: none with no record,
 * which shows no feedback; {@link gridExpected}'s before and after processing; and none where
 * processing left `FB` out, whose elements are withheld.
 *
 * @param page The page.
 * @returns The markers shown, in {@link gridMarkers}' order.
 */
const gridPageExpected = (page: GridPage): readonly string[] => {
  switch (page.kind) {
    case "no record": {
      return [];
    }
    case "before processing": {
      return gridExpected(page.value, false);
    }
    case "processed": {
      return Option.match(page.value, {
        onNone: () => [],
        onSome: (value) => gridExpected(value, true),
      });
    }
  }
};

/**
 * Give the record a page of the grid box is shown by: none, the database's record of an attempt
 * not yet processed with `FB` at the value, or the record after processing with `FB` set or left
 * out.
 *
 * @param accepted The grid item.
 * @param page The page.
 * @returns The record, none for no record.
 */
const gridRecord = Effect.fnUntraced(function* gridRecord(accepted: Accepted, page: GridPage) {
  switch (page.kind) {
    case "no record": {
      return Option.none<ItemRecord>();
    }
    case "before processing": {
      return Option.some(recordOf({ outcomes: { FB: page.value } }));
    }
    case "processed": {
      return Option.some(submittedWith(yield* begun(accepted), "FB", page.value));
    }
  }
});

/**
 * Give the grid's markers a render shows.
 *
 * @param shown The render.
 * @returns The markers, in {@link gridMarkers}' order.
 */
const gridShown = (shown: Shown): readonly string[] =>
  gridMarkers.filter((marker) => shown.text.includes(marker));

/**
 * The pages of the grid box, by their kind, every one of which a search reaches.
 */
const gridPageKinds = ["no record", "before processing", "processed"] as const;

/**
 * A case of the grid box may run this long before it is stopped and reported.
 */
const caseHang = Duration.seconds(30);

describe("feedback visibility over a grid of values", () => {
  it.effect(
    `shows each block, inline and modal feedback over FB exactly as the rule decides, at every value before and after processing, with FB left out and with no record: ${String(GRID_CASES)} pages`,
    (ctx) =>
      Effect.andThen(
        boxHolds(gridCase, GRID_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "FB single, NULL, A or B, or multiple, 0 to 2 of A, B and C; each page with no record, before processing at each value, and after processing at each value or with FB left out",
              caseHang,
              coverage: requiredInSpace<GridPage["kind"]>(gridPageKinds),
              generator: gridCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "the information model's show-hide rule (FeedbackBlock 5.49.3, FeedbackInline 5.52.3, ModalFeedback 5.93.2): A matches as the value or a member, show shows exactly on a match and hide exactly on none, modal feedback only after processing (5.93), as gridExpected transcribes it; no feedback with no record, and none of an element whose outcome processing left out",
              },
              suite: "plate/feedback/grid-shown",
            },
            (drawn, c) =>
              Effect.gen(function* gridShows() {
                c.note(drawn.page.kind);

                const configuration = yield* configure({ seed: previewSeed("") });
                const accepted = yield* openXml(
                  "items/grid.xml",
                  gridXml(drawn.cardinality, Option.none()),
                );

                assert.deepStrictEqual(accepted.item.unsupported, []);
                assert.deepStrictEqual(
                  gridShown(
                    shownBy(accepted, configuration, yield* gridRecord(accepted, drawn.page)),
                  ),
                  gridPageExpected(drawn.page),
                  Formatter.format(drawn),
                );
              }),
          ),
        ),
      ),
  );

  it.effect(
    "withholds a block and an inline whose outcome a submitted record holds no value of as their notices, and a modal feedback as a section holding only its notice",
    () =>
      Effect.gen(function* withheldGrid() {
        const configuration = yield* configure({ seed: previewSeed("") });
        const accepted = yield* openXml("items/grid.xml", gridXml("single", Option.none()));
        const shown = shownBy(
          accepted,
          configuration,
          Option.some(submittedWith(yield* begun(accepted), "FB", Option.none())),
        );
        assert.deepStrictEqual(gridShown(shown), []);
        assert.deepStrictEqual(
          shown.redacted.modalFeedback.map((feedback) => [
            feedback.content.map((node) =>
              node.kind === "unsupported" ? node.feature : node.kind,
            ),
            feedback.title,
          ]),
          [
            [["qti-modal-feedback"], Option.none()],
            [["qti-modal-feedback"], Option.none()],
          ],
        );
      }),
  );
});

describe("a page whose test shows no feedback", () => {
  it("is a type error without showFeedback, and without its record where it shows feedback", () => {
    expectTypeOf<{ readonly record: ItemRecord }>().not.toExtend<Showing>();
    expectTypeOf<{ readonly showFeedback: true }>().not.toExtend<Showing>();
    expectTypeOf<{ readonly showFeedback: boolean }>().not.toExtend<Showing>();
    expectTypeOf<{
      readonly record: ItemRecord;
      readonly showFeedback: true;
    }>().toExtend<Showing>();
    expectTypeOf<{ readonly showFeedback: false }>().not.toExtend<Showing>();
    expectTypeOf<{
      readonly record: Option.Option<ItemRecord>;
      readonly showFeedback: false;
    }>().toExtend<Showing>();
  });

  it.effect(
    `shows no block, inline or modal feedback over FB, and no notice of one, at every value before and after processing, with FB left out, and with no record: ${String(GRID_CASES)} pages`,
    (ctx) =>
      Effect.andThen(
        boxHolds(gridCase, GRID_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "FB single, NULL, A or B, or multiple, 0 to 2 of A, B and C; each page with no record, before processing at each value, and after processing at each value or with FB left out",
              caseHang,
              coverage: requiredInSpace<GridPage["kind"]>(gridPageKinds),
              generator: gridCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "a test that shows no feedback (show-feedback false) shows none of an item's feedback elements whatever the outcomes, so no marker, no notice and no modal section reaches the page",
              },
              suite: "plate/feedback/grid-hidden",
            },
            (drawn, c) =>
              Effect.gen(function* gridHidden() {
                c.note(drawn.page.kind);

                const configuration = yield* configure({ seed: previewSeed("") });
                const accepted = yield* openXml(
                  "items/grid.xml",
                  gridXml(drawn.cardinality, Option.none()),
                );
                const record = yield* gridRecord(accepted, drawn.page);
                const shown = pageShown(accepted, configuration, { record, showFeedback: false });

                assert.deepStrictEqual(gridShown(shown), [], Formatter.format(drawn));
                assert.deepStrictEqual(shown.notices, []);
                assert.deepStrictEqual(shown.redacted.modalFeedback, []);
              }),
          ),
        ),
      ),
  );
});

/**
 * Write an item whose template processing runs: it sets `FB`'s default to `B` over its declared
 * `A`, and it shows a feedback block for each.
 *
 * @returns The item's XML.
 */
const templatedXml = (): string =>
  [
    `<qti-assessment-item xmlns="${qtiNamespace}" identifier="templated" title="Templated" adaptive="false" time-dependent="false">`,
    '<qti-outcome-declaration identifier="FB" cardinality="single" base-type="identifier"><qti-default-value><qti-value>A</qti-value></qti-default-value></qti-outcome-declaration>',
    '<qti-template-processing><qti-set-default-value identifier="FB"><qti-base-value base-type="identifier">B</qti-base-value></qti-set-default-value></qti-template-processing>',
    "<qti-item-body>",
    '<qti-feedback-block outcome-identifier="FB" identifier="A"><qti-content-body><p>SHOWS-A</p></qti-content-body></qti-feedback-block>',
    '<qti-feedback-block outcome-identifier="FB" identifier="B"><qti-content-body><p>SHOWS-B</p></qti-content-body></qti-feedback-block>',
    "</qti-item-body>",
    "</qti-assessment-item>",
  ].join("");

/**
 * Write an adaptive item whose feedback holds content plate shows as a notice, a Custom
 * interaction, and nests: a feedback inline in a feedback block, and a feedback block in a template
 * block, each over its own outcome.
 *
 * @returns The item's XML.
 */
const nestedXml = (): string =>
  [
    `<qti-assessment-item xmlns="${qtiNamespace}" identifier="nested" title="Nested" adaptive="true" time-dependent="false">`,
    '<qti-response-declaration identifier="WORK" cardinality="single" base-type="identifier"/>',
    '<qti-outcome-declaration identifier="OUTER" cardinality="single" base-type="identifier"/>',
    '<qti-outcome-declaration identifier="INNER" cardinality="single" base-type="identifier"/>',
    '<qti-template-declaration identifier="T" cardinality="single" base-type="identifier"><qti-default-value><qti-value>on</qti-value></qti-default-value></qti-template-declaration>',
    "<qti-item-body>",
    '<qti-feedback-block outcome-identifier="OUTER" identifier="O" id="tip" class="tip" xml:lang="fr"><qti-content-body>',
    '<p>OUTER-TEXT <qti-feedback-inline outcome-identifier="INNER" identifier="I">INNER-TEXT</qti-feedback-inline></p>',
    '<qti-custom-interaction response-identifier="WORK"/>',
    "</qti-content-body></qti-feedback-block>",
    '<qti-template-block template-identifier="T" identifier="on"><qti-content-body>',
    '<qti-feedback-block outcome-identifier="INNER" identifier="I"><qti-content-body><p>TEMPLATED-TEXT</p></qti-content-body></qti-feedback-block>',
    "</qti-content-body></qti-template-block>",
    "</qti-item-body>",
    "</qti-assessment-item>",
  ].join("");

/**
 * The record {@link nestedXml}'s take returns: its template value `T` at its declared `on`, and
 * both outcomes NULL.
 */
const nestedStart: ItemRecord = recordOf({
  outcomes: {
    INNER: nullOf({ base: "identifier", cardinality: "single" }),
    OUTER: nullOf({ base: "identifier", cardinality: "single" }),
  },
  templates: { T: identifier("on") },
});

/**
 * Give the markers of {@link nestedXml}'s three feedback contents a render shows.
 *
 * @param shown The render.
 * @returns The markers, in document order.
 */
const nestedShown = (shown: Shown): readonly string[] =>
  ["OUTER-TEXT", "INNER-TEXT", "TEMPLATED-TEXT"].filter((marker) => shown.text.includes(marker));

/**
 * Give the identifiers of the responses a redaction lists.
 *
 * @param redacted The redacted item.
 * @returns The identifiers, in its order.
 */
const responsesOf = (redacted: Redacted): readonly string[] =>
  redacted.responses.map((response) => response.identifier);

describe("feedback in its place", () => {
  it.effect(
    "before an attempt, feedback reads the outcome the take's record holds, the default template processing set, and a page that shows no feedback shows no block",
    () =>
      Effect.gen(function* templatedDefault() {
        const configuration = yield* configure({ seed: previewSeed("") });
        const accepted = yield* openXml("items/templated.xml", templatedXml());
        const { record } = restore(
          accepted,
          recordOf({ defaults: { FB: identifier("B") }, outcomes: { FB: identifier("B") } }),
        );
        const started = shownBy(accepted, configuration, Option.some(record));
        const unrecorded = shownBy(accepted, configuration, Option.none());

        assert.include(started.text, "SHOWS-B");
        assert.notInclude(started.text, "SHOWS-A");
        assert.notInclude(unrecorded.text, "SHOWS-A");
        assert.notInclude(unrecorded.text, "SHOWS-B");
      }),
  );

  it.effect(
    "shows a feedback inline inside a feedback block only where both show, and a feedback block inside a template block only where the template block shows",
    () =>
      Effect.gen(function* nested() {
        const configuration = yield* configure({ seed: previewSeed("") });
        const accepted = yield* openXml("items/nested.xml", nestedXml());
        const { record } = restore(accepted, nestedStart);
        const both = submittedWith(
          submittedWith(record, "OUTER", Option.some(identifier("O"))),
          "INNER",
          Option.some(identifier("I")),
        );
        const innerOnly = submittedWith(both, "OUTER", Option.some(identifier("X")));
        const templateOff: ItemRecord = { ...both, templates: { T: identifier("off") } };

        assert.deepStrictEqual(nestedShown(shownBy(accepted, configuration, Option.some(both))), [
          "OUTER-TEXT",
          "INNER-TEXT",
          "TEMPLATED-TEXT",
        ]);
        assert.deepStrictEqual(
          nestedShown(shownBy(accepted, configuration, Option.some(innerOnly))),
          ["TEMPLATED-TEXT"],
        );
        assert.deepStrictEqual(
          nestedShown(shownBy(accepted, configuration, Option.some(templateOff))),
          ["OUTER-TEXT", "INNER-TEXT"],
        );
      }),
  );

  it.effect(
    "lists the response of a notice inside a shown feedback block, and not one inside a hidden block, whose response is then hidden-only",
    () =>
      Effect.gen(function* noticeInFeedback() {
        const configuration = yield* configure({ seed: previewSeed("") });
        const accepted = yield* openXml("items/nested.xml", nestedXml());
        const { record } = restore(accepted, nestedStart);
        const shown = shownBy(
          accepted,
          configuration,
          Option.some(submittedWith(record, "OUTER", Option.some(identifier("O")))),
        );
        const hidden = shownBy(
          accepted,
          configuration,
          Option.some(submittedWith(record, "OUTER", Option.some(identifier("X")))),
        );

        assert.include(responsesOf(shown.redacted), "WORK");
        assert.notInclude(responsesOf(hidden.redacted), "WORK");
      }),
  );

  it.effect(
    "gives a shown block's content in its place inside its own element, which carries its identifier alone, so the page gets none of its id, class or lang, and the redacted JSON no hidden content",
    () =>
      Effect.gen(function* contentInPlace() {
        const configuration = yield* configure({ seed: previewSeed("") });
        const accepted = yield* openXml("items/nested.xml", nestedXml());
        const { record } = restore(accepted, nestedStart);
        const shown = shownBy(
          accepted,
          configuration,
          Option.some(submittedWith(record, "OUTER", Option.some(identifier("O")))),
        );
        const hidden = shownBy(
          accepted,
          configuration,
          Option.some(submittedWith(record, "OUTER", Option.some(identifier("X")))),
        );
        const json = JSON.stringify(hidden.redacted, jsonField);

        const blocks = shown.redacted.body.flatMap((node) =>
          node.kind === "element" && node.tag === feedbackBlockTag ? [node] : [],
        );

        assert.include(shown.text, "OUTER-TEXT");
        assert.deepStrictEqual(
          blocks.map((block) => [block.attributes, textOf(block.children).includes("OUTER-TEXT")]),
          [[[{ name: "identifier", value: "O" }], true]],
          "the shown block is one element holding its content, with its identifier alone",
        );
        assert.isFalse(
          nodesIn(shown.redacted.body).some(
            (node) =>
              node.kind === "element" &&
              node.attributes.some(
                ({ name, value }) =>
                  (name === "id" && value.endsWith("tip")) ||
                  (name === "class" && value.includes("tip")) ||
                  ((name === "lang" || name === "xml:lang") && value === "fr"),
              ),
          ),
          "the block's own id, class and lang are not given",
        );
        assert.notInclude(hidden.text, "OUTER-TEXT");
        assert.notInclude(json, "OUTER-TEXT");
        assert.notInclude(json, "feedback");
      }),
  );

  it.effect(
    "gives a titled modal feedback its title, and shows a hide modal feedback once processing has run and not before",
    () =>
      Effect.gen(function* titledModal() {
        const configuration = yield* configure({ seed: previewSeed("") });
        const accepted = yield* openXml(
          "items/titled.xml",
          [
            `<qti-assessment-item xmlns="${qtiNamespace}" identifier="titled" title="Titled" adaptive="false" time-dependent="false">`,
            '<qti-outcome-declaration identifier="FB" cardinality="single" base-type="identifier"/>',
            "<qti-item-body><p>Body</p></qti-item-body>",
            '<qti-modal-feedback outcome-identifier="FB" identifier="never" show-hide="hide" title="Well done"><qti-content-body><p>KEEP GOING</p></qti-content-body></qti-modal-feedback>',
            "</qti-assessment-item>",
          ].join(""),
        );
        const record = yield* begun(accepted);
        const after = shownBy(
          accepted,
          configuration,
          Option.some(submittedWith(record, "FB", Option.some(identifier("other")))),
        );

        assert.deepStrictEqual(shownBy(accepted, configuration, Option.none()).modal, []);
        assert.deepStrictEqual(shownBy(accepted, configuration, Option.some(record)).modal, []);
        assert.deepStrictEqual(after.modal, ["KEEP GOING"]);
        assert.deepStrictEqual(
          after.redacted.modalFeedback.map((feedback) => feedback.title),
          [Option.some("Well done")],
        );
      }),
  );

  it.effect(
    "shows a feedback inline inside an Inline Choice's choice by its outcome, the interaction built",
    () =>
      Effect.gen(function* inlineChoiceFeedback() {
        const configuration = yield* configure({ seed: previewSeed("") });
        const accepted = yield* openXml(
          "items/picker.xml",
          [
            `<qti-assessment-item xmlns="${qtiNamespace}" identifier="picker" title="Picker" adaptive="false" time-dependent="false">`,
            '<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"/>',
            '<qti-outcome-declaration identifier="FB" cardinality="single" base-type="identifier"/>',
            "<qti-item-body><p>Pick ",
            '<qti-inline-choice-interaction response-identifier="RESPONSE">',
            '<qti-inline-choice identifier="a">Ant<qti-feedback-inline outcome-identifier="FB" identifier="a"> (six legs)</qti-feedback-inline></qti-inline-choice>',
            '<qti-inline-choice identifier="b">Bee</qti-inline-choice>',
            "</qti-inline-choice-interaction></p></qti-item-body>",
            "</qti-assessment-item>",
          ].join(""),
        );
        const record = yield* begun(accepted);
        const before = shownBy(accepted, configuration, Option.some(record));
        const after = shownBy(
          accepted,
          configuration,
          Option.some(submittedWith(record, "FB", Option.some(identifier("a")))),
        );

        assert.deepStrictEqual(accepted.item.unsupported, []);
        assert.isTrue(before.redacted.body.some(isInlineChoiceIn));
        assert.notInclude(before.text, "six legs");
        assert.include(after.text, "Ant (six legs)");
      }),
  );
});

/**
 * The feedback test package, the directory its zip was extracted into, under the corpus root.
 */
const feedbackPackage = "qtiv3-examples/packaging/feedbackTest/feedbackTest.zip.d";

describe("feedbackTest.zip", () => {
  it.effect(
    "opens every item of the package as it is, with no feedback element marked or noticed",
    () =>
      Effect.gen(function* feedbackTest() {
        const files = yield* readCorpusPackage(feedbackPackage);
        const items = [...files.keys()].filter(
          (file) => file.startsWith("id-") && file.endsWith(".xml"),
        );
        assert.lengthOf(items, 6);
        for (const file of items) {
          const accepted = yield* openXml(file, new TextDecoder().decode(files.get(file)));

          assert.deepStrictEqual(
            accepted.item.unsupported.filter((feature) => feedbackFeatures.has(feature.feature)),
            [],
            file,
          );
        }
      }),
  );
});
