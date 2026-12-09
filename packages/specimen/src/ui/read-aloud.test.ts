/**
 * Plate's UI suite over read-aloud: a synthetic Choice item, English throughout, whose stem, prompt
 * and two choices are its said parts, each naming a catalog of one recorded `spoken` card, opened
 * as content the database admitted and shown while the candidate answers, under the candidate's
 * supports and without them, and in review; and the same item with no cards, which the Carded law
 * refuses.
 *
 * Each rule is read from the page against the specification it cites, never against plate's code:
 *
 * - RA1, off: with no support enabled the page holds no read-aloud control and no recording.
 * - RA2, one control per said part: under the reading type `computer-read-aloud` each part of the
 *   item the child is shown has its one control, and nothing else does: "any text or alternative
 *   text ... is by default expected to be read aloud" (implementation guide 5.2.1).
 * - RA3, beside what it reads: the stem's control stands before the stem, at its top, the prompt's
 *   follows the prompt, and each choice's stands beside that choice's option, outside its `label`,
 *   which holds no labelable element but its own control (HTML, the `label` element's content
 *   model).
 * - RA4, the recording: each control's `audio` holds one `source`, the address the configuration's
 *   `assets` gives the part's card's file, typed as the card's `mime-type`: the audio "an
 *   alternative to the written text provided in the default content" (implementation guide
 *   5.2.8.3), and every sound a student hears a recording baked into the content (Bjorn's ruling of
 *   2026-12-09, spec reading `read-aloud-recorded-cards`).
 * - RA5, operable and named: each control is a native `button`, which Tab reaches and Enter and Space
 *   press (WCAG 2.1.1), with `aria-pressed` for whether it plays (WAI-ARIA 1.2, `button`'s pressed
 *   state) and an accessible name no other control on the page shares (WCAG 2.4.6), by the
 *   Accessible Name computation as HTML-AAM gives it; and the page keeps I1, I2 and A1.
 * - RA6, the computer reads: under the reading type `screen-reader` the candidate's own screen reader
 *   reads the page, so it holds no read-aloud control.
 * - RA7, review: a review ships no island but a Media's replay (the suite's J1), so it holds no
 *   control and lists no recording.
 * - RA9, named once: the suite's own render of a page (`render`, `#specimen/ui/rendered.ts`), which
 *   both walks the page's islands and writes its markup, names the controls as the page does, from
 *   1 in each part (spec reading `read-aloud-controls`), its walk counting none of the markup's.
 * - RA8, uncarded: the same item with no card refuses read-aloud's verdict (the Carded law), so its
 *   page holds no control and no recording; and no card of the carded item is listed.
 * - RA9, withheld: a said part whose card's file the host withholds has no control, and the page's
 *   namer counts the others alone: the first choice withheld, the second is choice 1 (WCAG 2.4.6
 *   still holds: no two names alike, and none for a control that is not there).
 *
 * @module
 */
import { regex } from "arkregex";
import { assert, describe, it } from "@effect/vitest";
import { Effect, Option } from "effect";
import { parseHTML } from "linkedom";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { acceptedItem, configure, startingResponses } from "@qti-pie/plate";
import type { Accepted, Configuration } from "@qti-pie/plate";
import { admitted } from "@qti-pie/plate/test/admitted";
import { Item, pageNamer, standardRenderers } from "@qti-pie/plate/ui";
import type { ItemProps } from "@qti-pie/plate/ui";
import { heldOf } from "@qti-pie/plate/ui/client";
import { answeringServed } from "#specimen/ui/answering.tsx";
import { catalogXml, recordings } from "#specimen/ui/read-aloud-carded.ts";
import { clientExports } from "#specimen/ui/clients.ts";
import { factsOf, islandsIn, render } from "#specimen/ui/rendered.ts";
import type { Page } from "#specimen/ui/rendered.ts";
import { previewSeed } from "@qti-pie/plate";

/**
 * The supports a host enables for one candidate, `<Item>`'s `supports`.
 */
type Supports = NonNullable<ItemProps["supports"]>;

/**
 * The instance every page of the test renders under.
 */
const instance = "suite";

/**
 * The synthetic item with no card (RA8): a stem, and a Choice of a prompt and two choices.
 */
const itemXml = `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="read_aloud" title="Read aloud" adaptive="false" time-dependent="false" xml:lang="en-US">
  <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier">
    <qti-correct-response><qti-value>B</qti-value></qti-correct-response>
  </qti-response-declaration>
  <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>
  <qti-item-body>
    <p>Canada and the United States share four of the five Great Lakes.</p>
    <qti-choice-interaction response-identifier="RESPONSE" max-choices="1">
      <qti-prompt><p>Which lake is entirely within the United States?</p></qti-prompt>
      <qti-simple-choice identifier="A"><p>Erie</p></qti-simple-choice>
      <qti-simple-choice identifier="B"><p>Michigan</p></qti-simple-choice>
    </qti-choice-interaction>
  </qti-item-body>
  <qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/>
</qti-assessment-item>
`;

/**
 * The address the configuration's `assets` gives a recording: the CDN's, by its digest.
 *
 * @param path The recording's package path.
 * @returns Its address.
 */
const addressOf = (path: string): string =>
  `https://cdn.edullm.ai/sha256/${path.slice("media/".length, -".mp3".length)}`;

/**
 * The source a control of a part plays: the address `assets` gives its card's file, typed as the
 * card writes it.
 *
 * @param part The part, by its recording's name.
 * @returns The source's address and type.
 */
const recordingAt = (part: keyof typeof recordings): readonly [string, string] => [
  addressOf(recordings[part]),
  "audio/mpeg",
];

/**
 * The items' location in their package, at its root, so each recording's href, resolved against it
 * (RFC 3986 §5.2), is the recording's own package path.
 */
const location = "read-aloud.xml";

/**
 * The supports of a candidate who hears content read aloud, at a reading type, every other support
 * off.
 *
 * @param readingType The reading type.
 * @returns The supports.
 */
const spokenAt = (readingType: "computer-read-aloud" | "screen-reader"): Supports => ({
  braille: Option.none(),
  catalog: new Set(),
  display: { invertDisplayPolarity: false, keywordEmphasis: false, magnification: Option.none() },
  keywordTranslationLanguage: Option.none(),
  readAloud: Option.some(readingType),
  signLanguage: Option.none(),
});

/**
 * An item as a host opens it: accepted from the database's admitted set, configured once, its
 * recordings' addresses in `assets`, but the one the host withholds.
 *
 * @param xml The item.
 * @param withheld The recording the host withholds, none where absent.
 * @returns The accepted item and its configuration.
 */
const opened = (
  xml: string,
  withheld: string | undefined,
): Effect.Effect<{
  readonly accepted: Accepted;
  readonly configuration: Configuration;
}> =>
  Effect.gen(function* openedItem() {
    const verdict = yield* admitted(location, new TextEncoder().encode(xml));
    const accepted = yield* Effect.fromOption(acceptedItem(verdict));
    const configuration = yield* configure({
      assets: Object.values(recordings).map(
        (path) => [path, path === withheld ? null : addressOf(path)] as const,
      ),
      seed: previewSeed("read-aloud"),
    });

    return { accepted, configuration };
  }).pipe(Effect.orDie);

/**
 * What a page is rendered with: its mode, the supports enabled, none where absent, the part whose
 * recording the host withholds, none where absent, and the item, {@link catalogXml} where absent.
 */
interface Rendering {
  readonly mode: "answering" | "review";
  readonly supports: Option.Option<Supports>;
  readonly withheld?: keyof typeof recordings;
  readonly xml?: string;
}

/**
 * Render an item and parse its page.
 *
 * @param rendering What the page is rendered with.
 * @returns The page's document, its facts and its islands.
 */
const page = (rendering: Rendering) =>
  Effect.gen(function* rendered() {
    const { accepted, configuration } = yield* opened(
      rendering.xml ?? catalogXml,
      rendering.withheld === undefined ? undefined : recordings[rendering.withheld],
    );
    const clients = yield* clientExports;
    const props: ItemProps = {
      configuration,
      instance,
      item: accepted,
      mode: rendering.mode,
      record: Option.none(),
      showFeedback: false,
      ...Option.match(rendering.supports, {
        onNone: () => ({}),
        onSome: (enabled) => ({ supports: enabled }),
      }),
    };
    /**
     * `<Item>`, each time with a namer of its own, so the markup and the island walk each name
     * their controls from 1, as a page rendered once does.
     */
    const itemOf = () =>
      createElement(Item, { ...props, namer: pageNamer(), renderers: standardRenderers });
    const item = itemOf();
    const html = renderToStaticMarkup(
      rendering.mode === "answering"
        ? answeringServed(item, heldOf(startingResponses(accepted, props)))
        : item,
    );
    const { document } = parseHTML(`<!doctype html><html><body>${html}</body></html>`);

    return {
      document,
      facts: factsOf(html),
      islands: islandsIn(itemOf(), clients),
      props,
      responses: startingResponses(accepted, props),
    };
  });

/**
 * The selector of plate's read-aloud part, the control that plays a said part's recording.
 */
const readAloudPart = '[data-slot="plate-read-aloud"]';

/**
 * The read-aloud controls of a page, in document order.
 *
 * @param document The page.
 * @returns Each control's part.
 */
const controlsOf = (document: Document): readonly Element[] => [
  ...document.querySelectorAll(readAloudPart),
];

/**
 * The sources of a control's recording, each as its address and type.
 *
 * @param control The control's part.
 * @returns Its sources, in document order.
 */
const sourcesOf = (control: Element): readonly (readonly [string | null, string | null])[] =>
  [...control.querySelectorAll("audio > source")].map((source) => [
    source.getAttribute("src"),
    source.getAttribute("type"),
  ]);

/**
 * The text of an element, its white space collapsed.
 *
 * @param element The element.
 * @returns Its text.
 */
const textOf = (element: Element): string =>
  element.textContent.replaceAll(regex("\\s+", "gu"), " ").trim();

describe("read-aloud", () => {
  it.effect("RA1: with no support enabled the page reads nothing aloud", () =>
    Effect.gen(function* unsupported() {
      const { document } = yield* page({
        mode: "answering",
        supports: Option.none(),
      });

      assert.deepStrictEqual(controlsOf(document), []);
      assert.strictEqual(document.querySelectorAll("audio").length, 0);
    }),
  );

  it.effect(
    "RA2-RA5: each said part has one named, pressable control beside it, playing its card's recording",
    () =>
      Effect.gen(function* presented() {
        const { document, facts } = yield* page({
          mode: "answering",
          supports: Option.some(spokenAt("computer-read-aloud")),
        });
        const controls = controlsOf(document);

        assert.strictEqual(controls.length, 4, "the stem, the prompt and the two choices");

        const stem = document.querySelector('[data-slot="plate-item"] > div');
        const prompt = document.querySelector('[data-slot="plate-prompt"]');
        const rows = [...document.querySelectorAll('[data-slot="plate-choice-row"]')];

        assert.isTrue(
          stem?.previousElementSibling?.matches(readAloudPart),
          "the stem's control precedes it",
        );
        assert.deepStrictEqual(sourcesOf(stem.previousElementSibling), [recordingAt("stem")]);
        assert.isTrue(
          prompt?.nextElementSibling?.matches(readAloudPart),
          "the prompt's control follows it",
        );
        assert.deepStrictEqual(sourcesOf(prompt.nextElementSibling), [recordingAt("prompt")]);
        assert.deepStrictEqual(
          rows.map((row) => [
            textOf(row.querySelector('[data-slot="plate-choice-option"]') ?? row),
            sourcesOf(row.querySelector(readAloudPart) ?? row),
          ]),
          [
            ["Erie", [recordingAt("optionA")]],
            ["Michigan", [recordingAt("optionB")]],
          ],
        );
        assert.strictEqual(
          document.querySelectorAll(`label ${readAloudPart}`).length,
          0,
          "no control stands in a label",
        );

        const buttons = controls.map((control) => control.querySelector("button"));
        assert.isTrue(buttons.every((button) => button?.getAttribute("aria-pressed") === "false"));

        const names = facts.controls
          .filter(
            (control) => control.element.startsWith("button") && control.name.startsWith("Listen"),
          )
          .map((control) => control.name);
        assert.strictEqual(names.length, 4, JSON.stringify(facts.controls));
        assert.strictEqual(new Set(names).size, 4, `names: ${names.join(", ")}`);
        assert.isTrue(
          facts.controls.every((control) => control.name !== ""),
          "A1",
        );

        const ids = facts.ids.map((each) => each.id);
        assert.strictEqual(new Set(ids).size, ids.length, "I1");
        assert.isTrue(
          facts.references.every((reference) => ids.includes(reference.id)),
          "I2",
        );
      }),
  );

  it.effect(
    "RA9: a said part whose recording the host withholds has no control, and the page's names skip it",
    () =>
      Effect.gen(function* unrecorded() {
        const { document, facts } = yield* page({
          mode: "answering",
          supports: Option.some(spokenAt("computer-read-aloud")),
          withheld: "optionA",
        });
        const prompt = document.querySelector('[data-slot="plate-prompt"]');
        const options = [...document.querySelectorAll('[data-slot="plate-choice-option"]')];

        assert.deepStrictEqual(
          controlsOf(document).map(sourcesOf),
          [[recordingAt("stem")], [recordingAt("prompt")], [recordingAt("optionB")]],
          "the stem, the prompt and the second choice, in document order, and nothing for the first",
        );
        assert.isNotNull(prompt, "the page shows the prompt");
        assert.isTrue(
          prompt.nextElementSibling?.matches(readAloudPart),
          "the prompt's control follows it",
        );
        assert.deepStrictEqual(
          options.map((option) => [
            textOf(option),
            sourcesOf(
              option.closest('[data-slot="plate-choice-row"]')?.querySelector(readAloudPart) ??
                option,
            ),
          ]),
          [
            ["Erie", []],
            ["Michigan", [recordingAt("optionB")]],
          ],
          "the first choice stands in no row of a control, the second beside its own",
        );
        assert.deepStrictEqual(
          facts.controls
            .filter(
              (control) =>
                control.element.startsWith("button") && control.name.startsWith("Listen"),
            )
            .map((control) => control.name),
          ["Listen to text 1", "Listen to question 1", "Listen to choice 1"],
          "the namer counts the recorded choice alone",
        );
      }),
  );

  it.effect("RA6: under a screen reader the page holds no read-aloud control", () =>
    Effect.gen(function* screenReader() {
      const { document } = yield* page({
        mode: "answering",
        supports: Option.some(spokenAt("screen-reader")),
      });

      assert.deepStrictEqual(controlsOf(document), []);
      assert.strictEqual(document.querySelectorAll("audio").length, 0);
    }),
  );

  it.effect(
    "RA9: the suite's render names the page's controls from 1 in each part, as the page does",
    () =>
      Effect.gen(function* namedOnce() {
        const shown = yield* page({
          mode: "answering",
          supports: Option.some(spokenAt("computer-read-aloud")),
        });
        const namesOf = (controls: Page["facts"]["controls"]) =>
          controls.filter((control) => control.name.startsWith("Listen")).map(({ name }) => name);
        const rendered = render(
          { mode: "answering", props: shown.props, responses: shown.responses },
          yield* clientExports,
        );

        assert.deepStrictEqual(namesOf(rendered.facts.controls), namesOf(shown.facts.controls));
        assert.isTrue(
          namesOf(rendered.facts.controls).every((name) => regex("\\b[12]$", "u").test(name)),
          `the namer counts from 1 in each part: ${namesOf(rendered.facts.controls).join(", ")}`,
        );
      }),
  );

  it.effect("RA7: a review holds no control and ships no island", () =>
    Effect.gen(function* review() {
      const { document, islands } = yield* page({
        mode: "review",
        supports: Option.some(spokenAt("computer-read-aloud")),
      });

      assert.deepStrictEqual(controlsOf(document), []);
      assert.deepStrictEqual(islands, []);
    }),
  );

  it.effect("RA8: the item with no card refuses read-aloud's verdict and reads nothing", () =>
    Effect.gen(function* uncarded() {
      const { document } = yield* page({
        mode: "answering",
        supports: Option.some(spokenAt("computer-read-aloud")),
        xml: itemXml,
      });
      const carded = yield* page({
        mode: "answering",
        supports: Option.some(spokenAt("computer-read-aloud")),
      });

      assert.deepStrictEqual(controlsOf(document), []);
      assert.strictEqual(document.querySelectorAll("audio").length, 0);
      assert.strictEqual(
        carded.document.querySelectorAll('[data-slot="plate-catalog"]').length,
        0,
        "no spoken card is listed",
      );
    }),
  );
});
