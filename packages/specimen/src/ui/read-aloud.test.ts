/**
 * Plate's UI suite over read-aloud: a synthetic Choice item, English throughout and passing the
 * read-aloud QC level, whose stem, prompt and two choices are its said parts, opened as content the
 * database admitted and shown while the candidate answers, under the candidate's supports and
 * without them, and in review; and the same item as an earlier read-aloud wrote it, each part
 * naming a catalog of one `spoken` card, which the QC level refuses.
 *
 * Each rule is read from the page against the specification it cites, never against plate's code:
 *
 * - RA1, off: with no support enabled, or with `computer-read-aloud` but a host that gives no
 *   recording (`HostFacts.speech` absent), the page holds no read-aloud control and no recording.
 * - RA2, one control per said part: under the reading type `computer-read-aloud`, with the host's
 *   recording of every said part, each part of the item the child is shown has its one control, and
 *   nothing else does: "any text or alternative text ... is by default expected to be read aloud"
 *   (implementation guide 5.2.1).
 * - RA3, beside what it reads: the stem's control stands before the stem, at its top, the prompt's
 *   follows the prompt, and each choice's stands beside that choice's option, outside its `label`,
 *   which holds no labelable element but its own control (HTML, the `label` element's content
 *   model).
 * - RA4, the recording: each control's `audio` holds one `source`, the address the host gives the
 *   part's key, the lowercase hex SHA-256 of the UTF-8 bytes of its script (RFC 6234), typed
 *   `audio/webm`, so the browser plays the one recording of those words; the scripts are the parts'
 *   words as shown, each ending with a mark of a sentence's end.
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
 * - RA8, recorded: an item whose parts name catalogs of one recorded `spoken` card each (QTI 3.0.1's
 *   implementation guide 5.2.8.3: the audio "an alternative to the written text provided in the
 *   default content"; Bjorn's ruling of 2026-12-09, spec reading `read-aloud-recorded-cards`) is
 *   accepted, and under `computer-read-aloud` each part's control plays its own card's file at the
 *   address `assets` gives it, with no host speech address, and no card is listed.
 * - RA9, unrecorded: a said part whose key the host's speech facts do not hold has no recording, so
 *   it has no control, and the page's namer counts the others alone: the first choice unrecorded,
 *   the second is choice 1 (WCAG 2.4.6 still holds: no two names alike, and none for a control that
 *   is not there).
 *
 * @module
 */
import { createHash } from "node:crypto";
import { regex } from "arkregex";
import { assert, describe, it } from "@effect/vitest";
import { Effect, Option } from "effect";
import { parseHTML } from "linkedom";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { acceptedItem, configure, startingResponses } from "@qti-pie/plate";
import type { Accepted, Configuration } from "@qti-pie/plate";
import { speechFactsOf } from "@qti-pie/plate/speech/facts";
import { admitted } from "@qti-pie/plate/test/admitted";
import { Item, pageNamer, standardRenderers } from "@qti-pie/plate/ui";
import type { ItemProps } from "@qti-pie/plate/ui";
import { heldOf } from "@qti-pie/plate/ui/client";
import { answeringServed } from "#specimen/ui/answering.tsx";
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
 * The synthetic item: a stem, and a Choice of a prompt and two choices.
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
 * The script of each said part of {@link itemXml}: its words as shown, each ending with a mark of
 * a sentence's end.
 */
const scripts = {
  optionA: "Erie.",
  optionB: "Michigan.",
  prompt: "Which lake is entirely within the United States?",
  stem: "Canada and the United States share four of the five Great Lakes.",
} as const;

/**
 * The address the host serves a said sentence's recording at, by its key.
 *
 * @param key The sentence's key.
 * @returns Its address.
 */
const speechAddress = (key: string): string => `https://speech.example.com/${key}.webm`;

/**
 * A said part's key as the host's store names it: the lowercase hex SHA-256 of its script's UTF-8
 * bytes (RFC 6234).
 *
 * @param script The part's script.
 * @returns Its key.
 */
const keyOf = (script: string): string => createHash("sha256").update(script, "utf8").digest("hex");

/**
 * The source a control of a part plays: the host's address of its key ({@link keyOf}), typed
 * `audio/webm`.
 *
 * @param script The part's script.
 * @returns The source's address and type.
 */
const recordingOf = (script: string): readonly [string, string] => [
  speechAddress(keyOf(script)),
  "audio/webm",
];

/**
 * Each recording's package path, `media/` and the SHA-256 of its bytes, as the port's media ETL
 * names it, by the part it reads.
 */
const recordings = {
  optionA: "media/8a1f2c0d9e4b7a6c5d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b7c6d5e4f3a2b1c.mp3",
  optionB: "media/0f1e2d3c4b5a69788796a5b4c3d2e1f00112233445566778899aabbccddeeff0.mp3",
  prompt: "media/58a84aee5484e2177c11a531daed78a8a66bac4158a84aee5484e2177c11a531.mp3",
  stem: "media/9e4c1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5d6e7.mp3",
} as const;

/**
 * The address the configuration's `assets` gives a recording: the CDN's, by its digest.
 *
 * @param path The recording's package path.
 * @returns Its address.
 */
const addressOf = (path: string): string =>
  `https://cdn.edullm.ai/sha256/${path.slice("media/".length, -".mp3".length)}`;

/**
 * The item whose parts are recorded (RA8): each part names a catalog of one `spoken` card, whose
 * `computer-read-aloud` entry holds the part's prerecorded reading.
 */
const catalogXml = `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="read_aloud" title="Read aloud" adaptive="false" time-dependent="false" xml:lang="en-US">
  <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier">
    <qti-correct-response><qti-value>B</qti-value></qti-correct-response>
  </qti-response-declaration>
  <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>
  <qti-item-body>
    <div data-catalog-idref="tts-stem"><p>Canada and the United States share four of the five Great Lakes.</p></div>
    <qti-choice-interaction response-identifier="RESPONSE" max-choices="1">
      <qti-prompt data-catalog-idref="tts-prompt"><p>Which lake is entirely within the United States?</p></qti-prompt>
      <qti-simple-choice identifier="A" data-catalog-idref="tts-option-A"><p>Erie</p></qti-simple-choice>
      <qti-simple-choice identifier="B" data-catalog-idref="tts-option-B"><p>Michigan</p></qti-simple-choice>
    </qti-choice-interaction>
  </qti-item-body>
  <qti-catalog-info>
    <qti-catalog id="tts-stem">
      <qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud"><qti-file-href mime-type="audio/mpeg">${recordings.stem}</qti-file-href></qti-card-entry></qti-card>
    </qti-catalog>
    <qti-catalog id="tts-prompt">
      <qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud" default="true"><qti-file-href mime-type="audio/mpeg">${recordings.prompt}</qti-file-href></qti-card-entry></qti-card>
    </qti-catalog>
    <qti-catalog id="tts-option-A">
      <qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud" default="true"><qti-file-href mime-type="audio/mpeg">${recordings.optionA}</qti-file-href></qti-card-entry></qti-card>
    </qti-catalog>
    <qti-catalog id="tts-option-B">
      <qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud" default="true"><qti-file-href mime-type="audio/mpeg">${recordings.optionB}</qti-file-href></qti-card-entry></qti-card>
    </qti-catalog>
  </qti-catalog-info>
  <qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/>
</qti-assessment-item>
`;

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
 * An item as a host opens it: accepted from the database's admitted set, configured once, the
 * catalog item's recordings' addresses in `assets`.
 *
 * @param xml The item.
 * @returns The accepted item and its configuration.
 */
const opened = (
  xml: string,
): Effect.Effect<{
  readonly accepted: Accepted;
  readonly configuration: Configuration;
}> =>
  Effect.gen(function* openedItem() {
    const verdict = yield* admitted(location, new TextEncoder().encode(xml));
    const accepted = yield* Effect.fromOption(acceptedItem(verdict));
    const configuration = yield* configure({
      assets: Object.values(recordings).map((path) => [path, addressOf(path)] as const),
      seed: previewSeed("read-aloud"),
    });

    return { accepted, configuration };
  }).pipe(Effect.orDie);

/**
 * What a page is rendered with: its mode, the supports enabled, none where absent, whether the
 * host gives recordings, the script of the one said part it holds none of, none where absent, and
 * the item, {@link itemXml} where absent.
 */
interface Rendering {
  readonly mode: "answering" | "review";
  readonly speech: boolean;
  readonly supports: Option.Option<Supports>;
  readonly unrecorded?: string;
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
    const { accepted, configuration } = yield* opened(rendering.xml ?? itemXml);
    const clients = yield* clientExports;
    const props: ItemProps = {
      configuration,
      instance,
      item: accepted,
      mode: rendering.mode,
      record: Option.none(),
      showFeedback: false,
      ...(rendering.speech
        ? {
            host: {
              speech: speechFactsOf([accepted.said], (key) =>
                rendering.unrecorded !== undefined && key === keyOf(rendering.unrecorded)
                  ? Option.none()
                  : Option.some(speechAddress(key)),
              ),
            },
          }
        : {}),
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
        speech: true,
        supports: Option.none(),
      });

      assert.deepStrictEqual(controlsOf(document), []);
      assert.strictEqual(document.querySelectorAll("audio").length, 0);
    }),
  );

  it.effect("RA1: with no speech address from the host the page reads nothing aloud", () =>
    Effect.gen(function* unserved() {
      const { document } = yield* page({
        mode: "answering",
        speech: false,
        supports: Option.some(spokenAt("computer-read-aloud")),
      });

      assert.deepStrictEqual(controlsOf(document), []);
      assert.strictEqual(document.querySelectorAll("audio").length, 0);
    }),
  );

  it.effect(
    "RA2-RA5: each said part has one named, pressable control beside it, playing the host's recording of its words",
    () =>
      Effect.gen(function* presented() {
        const { document, facts } = yield* page({
          mode: "answering",
          speech: true,
          supports: Option.some(spokenAt("computer-read-aloud")),
        });
        const controls = controlsOf(document);

        assert.strictEqual(controls.length, 4, "the stem, the prompt and the two choices");

        const stem = document.querySelector('[data-slot="plate-item"] > p');
        const prompt = document.querySelector('[data-slot="plate-prompt"]');
        const rows = [...document.querySelectorAll('[data-slot="plate-choice-row"]')];

        assert.isTrue(
          stem?.previousElementSibling?.matches(readAloudPart),
          "the stem's control precedes it",
        );
        assert.deepStrictEqual(sourcesOf(stem.previousElementSibling), [recordingOf(scripts.stem)]);
        assert.isTrue(
          prompt?.nextElementSibling?.matches(readAloudPart),
          "the prompt's control follows it",
        );
        assert.deepStrictEqual(sourcesOf(prompt.nextElementSibling), [recordingOf(scripts.prompt)]);
        assert.deepStrictEqual(
          rows.map((row) => [
            textOf(row.querySelector('[data-slot="plate-choice-option"]') ?? row),
            sourcesOf(row.querySelector(readAloudPart) ?? row),
          ]),
          [
            ["Erie", [recordingOf(scripts.optionA)]],
            ["Michigan", [recordingOf(scripts.optionB)]],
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
    "RA9: a said part the host holds no recording of has no control, and the page's names skip it",
    () =>
      Effect.gen(function* unrecorded() {
        const { document, facts } = yield* page({
          mode: "answering",
          speech: true,
          supports: Option.some(spokenAt("computer-read-aloud")),
          unrecorded: scripts.optionA,
        });
        const prompt = document.querySelector('[data-slot="plate-prompt"]');
        const options = [...document.querySelectorAll('[data-slot="plate-choice-option"]')];

        assert.deepStrictEqual(
          controlsOf(document).map(sourcesOf),
          [
            [recordingOf(scripts.stem)],
            [recordingOf(scripts.prompt)],
            [recordingOf(scripts.optionB)],
          ],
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
            ["Michigan", [recordingOf(scripts.optionB)]],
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
        speech: true,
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
          speech: true,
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
        speech: true,
        supports: Option.some(spokenAt("computer-read-aloud")),
      });

      assert.deepStrictEqual(controlsOf(document), []);
      assert.deepStrictEqual(islands, []);
    }),
  );

  it.effect(
    "RA8: an item of recorded spoken cards plays each card's file at its part's control",
    () =>
      Effect.gen(function* recorded() {
        const { document } = yield* page({
          mode: "answering",
          speech: false,
          supports: Option.some(spokenAt("computer-read-aloud")),
          xml: catalogXml,
        });

        assert.deepStrictEqual(
          controlsOf(document).map(sourcesOf),
          [recordings.stem, recordings.prompt, recordings.optionA, recordings.optionB].map(
            (path) => [[addressOf(path), "audio/mpeg"]],
          ),
        );
        assert.strictEqual(document.querySelectorAll('[data-slot="plate-catalog"]').length, 0);
      }),
  );
});
