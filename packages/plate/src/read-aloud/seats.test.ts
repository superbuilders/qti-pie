/**
 * The said parts and the page's controls agree by construction: every said part names its host by
 * the one rule of seats (`placeAt` in `#plate/read-aloud/placement.ts`), so a page holds exactly
 * one control for each said part it shows, and none for any other
 * (`#plate/test/read-aloud-pages.ts`). This holds the rule over generated items, each construct of
 * a list in each place of a list, RED's probes among them: a formula a body's, a rubric block's or
 * a modal feedback's own children hold, a block formula and two, an inline feedback below a link, a
 * label or a link's `strong`, and a feedback block inside a choice. An item the QC level refuses
 * holds no sentences, so the invariant binds every item it passes, and RED's probes must be among
 * those.
 *
 * The slot rule's two readings agree too: said.ts reads the source (`slotsOfBody`) and the shell
 * the redacted body (`redactedSlots` in `#plate/ui/item/reach.ts`), each through its own tree, and
 * over generated items with a formula and a box in each place of a list, on the page with feedback
 * hidden and the page with it shown, the boxes each draws are the same, but those the source finds
 * unsettled by conditional content, whose drawing depends on the page.
 *
 * The items are synthetic, judged by plate's verdict alone (`checkAdmitted`), as the database would
 * judge them by the same schema.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect, Option, Result } from "effect";
import { slotsDrawnIn } from "#plate/content/math-slots.ts";
import { readSource } from "#plate/document/read.ts";
import { qtiNamespace } from "#plate/document/source.ts";
import type { SourceDocument } from "#plate/document/source.ts";
import { redact } from "#plate/redact.ts";
import { qcOf } from "#plate/speech/qc.ts";
import { slotsOfBody } from "#plate/speech/said.ts";
import { feedbackHidden, shownToCandidate } from "#plate/test/page.ts";
import { pageFailures, pagesOf, sentencesOf } from "#plate/test/read-aloud-pages.ts";
import { recordOf } from "#plate/test/records.ts";
import { identifier } from "#plate/test/fixtures.ts";
import { redactedSlots } from "#plate/ui/item/reach.ts";
import { tables } from "#plate/validate/tables.ts";
import { acceptedItem, checkAdmitted } from "#plate/validate/verdict.ts";
import type { Accepted } from "#plate/validate/verdict.ts";

/**
 * An item of a body and its modal feedback, declaring a choice's response, a Text Entry's, a Gap
 * Match's and the outcome its feedback shows by.
 *
 * @param body The body's content.
 * @param modal The modal feedback after the body, none written where empty.
 * @returns The item's XML.
 */
const itemOf = (body: string, modal: string): string =>
  '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="a" title="A" adaptive="false" time-dependent="false" xml:lang="en-US">' +
  '<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"/>' +
  '<qti-response-declaration identifier="T" cardinality="single" base-type="string"/>' +
  '<qti-response-declaration identifier="GAPS" cardinality="multiple" base-type="directedPair"/>' +
  '<qti-outcome-declaration identifier="F" cardinality="single" base-type="identifier"/>' +
  `<qti-item-body>${body}</qti-item-body>${modal}</qti-assessment-item>`;

/**
 * Read an item's XML and judge it as plate judges admitted content: none accepted where plate
 * accepts no item, or where the schema refuses the document, which the database would never admit
 * (`checkAdmitted` reads only what the schema holds, and refuses the rest as inadmissible).
 *
 * @param xml The item's XML.
 * @returns Its source, and the item where plate accepts it.
 */
const judged = (
  xml: string,
): Effect.Effect<{ readonly accepted: Option.Option<Accepted>; readonly source: SourceDocument }> =>
  Effect.flatMap(Effect.orDie(readSource("item.xml", new TextEncoder().encode(xml))), (source) =>
    Effect.map(
      Effect.option(Effect.try(() => acceptedItem(checkAdmitted(source, tables)))),
      (accepted) => ({ accepted: Option.flatten(accepted), source }),
    ),
  );

/**
 * Bodies the ASI XSD forbids, whose said parts no seat holds, which the QC level refuses (`host`):
 * text first among a body's own children (`ItemBodyDType` is not `mixed`), and a `qti-prompt`
 * outside its interaction (`ItemBodyDType` admits none).
 */
const schemaRefused: readonly string[] = [
  "Read the question.<p>Go.</p>",
  "<qti-prompt>Read the question.</qti-prompt><p>Go.</p>",
];

/**
 * The words of the QC level's refusal of a part no seat holds (`host` in `#plate/speech/qc.ts`).
 */
const hostRefusal = "said text stands where no read-aloud control can stand";

/**
 * A `math` start tag in MathML's namespace, which every generated formula is written with.
 */
const mathOpen = '<math xmlns="http://www.w3.org/1998/Math/MathML"';

/**
 * A feedback inline that shows on the page with feedback shown.
 */
const feedbackInline =
  '<qti-feedback-inline outcome-identifier="F" identifier="x" show-hide="show">Right.</qti-feedback-inline>';

/**
 * A construct whose said parts the page must place, and the places in which it is one of RED's
 * probes ({@link places}).
 */
interface Construct {
  readonly markup: string;
  readonly name: string;
  readonly red: readonly string[];
}

/**
 * The constructs.
 */
const constructs: readonly Construct[] = [
  {
    markup: '<math display="block" alttext="x plus one"><mi>x</mi></math>',
    name: "a block formula",
    red: ["the body", "a candidate's rubric block", "a modal feedback"],
  },
  {
    markup: '<math alttext="x plus one"><mi>x</mi></math>',
    name: "an inline formula",
    red: ["the body", "a candidate's rubric block", "a modal feedback"],
  },
  {
    markup:
      '<math display="block" alttext="x plus one"><mi>x</mi></math><math display="block" alttext="y plus two"><mi>y</mi></math>',
    name: "two block formulas",
    red: ["the body", "a candidate's rubric block", "a modal feedback"],
  },
  {
    markup: '<p>Go.</p><math display="block" alttext="x plus one"><mi>x</mi></math>',
    name: "a formula after a paragraph",
    red: ["the body", "a candidate's rubric block", "a modal feedback"],
  },
  {
    markup: `<p><a href="https://example.com">Done. ${feedbackInline}</a></p>`,
    name: "a feedback inline in a link",
    red: ["the body"],
  },
  {
    markup: `<p><label>Done. ${feedbackInline}</label></p>`,
    name: "a feedback inline in a label",
    red: ["the body", "a choice"],
  },
  {
    markup: `<p><a href="https://example.com"><strong>Done. ${feedbackInline}</strong></a></p>`,
    name: "a feedback inline in a link's strong",
    red: ["the body"],
  },
  {
    markup:
      '<qti-feedback-block outcome-identifier="F" identifier="x" show-hide="show"><qti-content-body><p>Right.</p></qti-content-body></qti-feedback-block>',
    name: "a feedback block",
    red: ["a choice"],
  },
  {
    markup: '<p>Solve <math display="block" alttext="x plus one"><mi>x</mi></math> now.</p>',
    name: "a block formula inside a paragraph",
    red: [],
  },
  {
    markup:
      '<p>The water cycle is shown.</p><img src="graphics/water_cycle.svg" alt="Picture of the water cycle." aria-describedby="water_cycle_long"/>' +
      '<div id="water_cycle_long" class="qti-visually-hidden long-description"><p>Water evaporates from the sea.</p></div>',
    name: "a picture and its long description among a body's own children",
    red: [],
  },
  {
    markup: "Use a pencil.",
    name: "bare text",
    red: ["a candidate's rubric block", "a modal feedback"],
  },
  {
    markup: '<p>Solve <math display="block" alttext="x plus one"><mi>x</mi></math>.</p>',
    name: "a block formula ending its sentence",
    red: ["the body", "a division"],
  },
  {
    markup: '<ul><li>Solve <math display="block" alttext="x plus one"><mi>x</mi></math>?</li></ul>',
    name: "a block formula ending a list item's question",
    red: ["the body"],
  },
];

/**
 * A place a construct stands in: what wraps it in the body or the modal feedback.
 */
interface Place {
  readonly body: (markup: string) => string;
  readonly modal: (markup: string) => string;
  readonly name: string;
}

/**
 * The places.
 */
const places: readonly Place[] = [
  { body: (markup) => markup, modal: () => "", name: "the body" },
  { body: (markup) => `<div>${markup}</div>`, modal: () => "", name: "a division" },
  {
    body: (markup) =>
      `<qti-rubric-block use="instructions" view="candidate"><qti-content-body>${markup}</qti-content-body></qti-rubric-block>`,
    modal: () => "",
    name: "a candidate's rubric block",
  },
  {
    body: (markup) =>
      `<qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">Apple ${markup}</qti-simple-choice><qti-simple-choice identifier="B">Pear</qti-simple-choice></qti-choice-interaction>`,
    modal: () => "",
    name: "a choice",
  },
  {
    body: () => "<p>Go on.</p>",
    modal: (markup) =>
      `<qti-modal-feedback outcome-identifier="F" identifier="x" show-hide="show"><qti-content-body>${markup}</qti-content-body></qti-modal-feedback>`,
    name: "a modal feedback",
  },
];

/**
 * A place a formula naming the box `box` stands in, apart from the box or beside it.
 */
interface SlotPlace {
  readonly markup: (formula: string, box: string) => string;
  readonly name: string;
}

/**
 * The formula's and the box's places.
 */
const slotPlaces: readonly SlotPlace[] = [
  { markup: (formula, box) => `<p>Find ${formula} ${box}</p>`, name: "one paragraph" },
  { markup: (formula, box) => `<p>Find ${formula}</p><p>Type ${box}</p>`, name: "two paragraphs" },
  {
    markup: (formula, box) => `<div><p>Find ${formula}</p>${box}</div>`,
    name: "a division's paragraph and its own text",
  },
  {
    markup: (formula, box) =>
      `<p data-qti-suppress-tts="all">Find ${formula}</p><table><tr><td>Type ${box}</td></tr></table>`,
    name: "a silenced paragraph and a cell",
  },
  {
    markup: (formula, box) =>
      `<qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">${formula}</qti-simple-choice></qti-choice-interaction><p>Type ${box}</p>`,
    name: "a choice and a paragraph",
  },
  {
    markup: (formula, box) =>
      `<qti-rubric-block use="instructions" view="candidate"><qti-content-body><p>See ${formula}</p></qti-content-body></qti-rubric-block><p>Type ${box}</p>`,
    name: "a rubric block and a paragraph",
  },
  {
    markup: (formula, box) =>
      `<p>Done. <qti-feedback-inline outcome-identifier="F" identifier="x" show-hide="show">See ${formula}</qti-feedback-inline></p><p>Type ${box}</p>`,
    name: "an inline feedback and a paragraph",
  },
  {
    markup: (formula) =>
      `<qti-gap-match-interaction response-identifier="GAPS" max-associations="1"><qti-gap-text identifier="G1" match-max="1">one</qti-gap-text><p>Put <qti-gap identifier="P1" id="box"/> in ${formula}</p></qti-gap-match-interaction>`,
    name: "a Gap Match's gap",
  },
];

/**
 * A formula of slots naming the box, said "x plus blank".
 *
 * @param count How many slots name the box.
 * @returns The formula's markup.
 */
const formulaOf = (count: number): string =>
  `<math alttext="x plus blank"><mi>x</mi><mo>+</mo>${'<mspace xref="box"/>'.repeat(count)}</math>`;

/**
 * The Text Entry the formula names.
 */
const box = '<qti-text-entry-interaction response-identifier="T" id="box"/>';

describe("seats", () => {
  it.effect(
    "gives every said part of every generated item exactly one control on each page that shows it, RED's and COLD's probes all passing the QC level but its Carded law (where a control stands is a part's place, never its card), and the QC level refusing a body no seat holds, which the XSD forbids",
    () =>
      Effect.gen(function* everyPartHeld() {
        const cases = constructs.flatMap((construct) =>
          places.map((place) => ({ construct, place })),
        );
        const results = yield* Effect.forEach(cases, ({ construct, place }) =>
          Effect.map(
            judged(
              itemOf(place.body(construct.markup), place.modal(construct.markup)).replaceAll(
                "<math",
                mathOpen,
              ),
            ),
            ({ accepted, source }) => {
              const name = `${construct.name} in ${place.name}`;
              const red = construct.red.includes(place.name);
              const refusals = qcOf(source)
                .filter((refusal) => refusal.law !== "carded")
                .map((refusal) => `${refusal.path}: ${refusal.why}`);

              if (Option.isNone(accepted) || refusals.length > 0) {
                const why = Option.isNone(accepted) ? ["not accepted"] : refusals;

                return { failures: [], unjudged: red ? [`${name}: ${why.join("; ")}`] : [] };
              }

              return {
                failures: pagesOf(source, accepted.value, sentencesOf(source)).flatMap((page) =>
                  pageFailures(page).map((failure) => `${name}: ${failure}`),
                ),
                unjudged: [],
              };
            },
          ),
        );

        const refusedByHost = yield* Effect.forEach(schemaRefused, (markup) =>
          Effect.map(judged(itemOf(markup, "")), ({ source }) =>
            qcOf(source).some((refusal) => refusal.why === hostRefusal),
          ),
        );

        assert.deepStrictEqual(
          {
            failures: results.flatMap((result) => result.failures),
            refusedByHost,
            unjudged: results.flatMap((result) => result.unjudged),
          },
          {
            failures: [],
            refusedByHost: schemaRefused.map(() => true),
            unjudged: [],
          },
        );
      }),
  );

  it.effect(
    "draws the same boxes from the source as from the redacted body, on both pages, but those conditional content unsettles",
    () =>
      Effect.gen(function* sameSlots() {
        const cases = slotPlaces.flatMap((place) => [1, 2].map((count) => ({ count, place })));
        const results = yield* Effect.forEach(cases, ({ count, place }) =>
          Effect.map(
            judged(itemOf(place.markup(formulaOf(count), box).replaceAll("<math", mathOpen), "")),
            ({ accepted, source }) => {
              const name = `${String(count)} slot(s) in ${place.name}`;
              const body = source.root.children.find(
                (child) =>
                  child.kind === "element" &&
                  child.namespace === qtiNamespace &&
                  child.local === "qti-item-body",
              );

              if (Option.isNone(accepted) || body?.kind !== "element") {
                return [`${name}: not accepted`];
              }

              const fromSource = slotsOfBody(body);
              const settled = (ids: ReadonlySet<string>): readonly string[] =>
                [...ids].filter((id) => !fromSource.unsettled.has(id)).toSorted();
              const outcomes = { F: identifier("x") };

              return [
                feedbackHidden,
                {
                  record: recordOf({ attempt: "submitted", outcomes }),
                  showFeedback: true,
                } as const,
              ].flatMap((showing) => {
                const drawn = slotsDrawnIn(
                  Result.getOrThrow(redact(accepted.value, shownToCandidate, showing)).body,
                  redactedSlots,
                ).drawn;

                return settled(drawn).join() === settled(fromSource.drawn).join()
                  ? []
                  : [
                      `${name}: the source draws ${settled(fromSource.drawn).join()}, the page ${settled(drawn).join()}`,
                    ];
              });
            },
          ),
        );

        assert.deepStrictEqual(results.flat(), []);
      }),
  );
});
