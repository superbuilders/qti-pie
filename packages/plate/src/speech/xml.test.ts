/**
 * The bytes entries of `#plate/speech/xml.ts`, held to the functions they compose: over the same
 * bytes, `saidOfXml` gives what `saidOf` gives over `readSource`'s document, and `spokenCardsOfXml`
 * what `spokenCardsOf` gives, for an uncarded draft (plate's feedback item,
 * `fixtures/read-aloud/items/feedback.xml`, which names no catalog) and a carded one (the Elara
 * item copied from AlphaTest's math mastery gate, `fixtures/read-aloud/items/recorded-card.xml`,
 * whose stem is a recorded spoken card); and bytes that are no well-formed document (XML 1.0
 * section 2.1: one root element, whose end tag matches its start) fail with the reader's
 * `WellFormednessError`.
 *
 * `shownPartsOfXml` is held to known answers read off each item by hand: every part the page
 * shows, in document order, with whether `data-qti-suppress-tts` (implementation guide 5.2.1.9)
 * keeps the computer from saying it. Two are AlphaTest's gap match items as delivered
 * (`src/alpha/fixtures/gap-match/`), whose stems are recorded cards and whose draggable numbers
 * and symbols are silenced, a measured reading; one is the uncarded feedback item, which silences
 * nothing; one an invented draft that silences a whole run and some words of another. Over each,
 * the parts not silenced stand exactly where `saidOfXml`'s parts stand, and the findings are
 * `saidOfXml`'s but those of its cards.
 *
 * @module
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import { readSource } from "#plate/document/read.ts";
import { saidOf } from "#plate/speech/said.ts";
import { spokenCardsOf } from "#plate/speech/spoken.ts";
import { saidOfXml, shownPartsOfXml, spokenCardsOfXml } from "#plate/speech/xml.ts";
import { fixturesDirectory } from "#plate/test/scratch.ts";

/**
 * The bytes of a read-aloud fixture item.
 *
 * @param name The item's file name.
 * @returns Its bytes.
 */
const itemBytes = (name: string): Uint8Array =>
  readFileSync(path.join(fixturesDirectory, "read-aloud", "items", name));

/**
 * The bytes of one of AlphaTest's gap match items as delivered.
 *
 * @param name The item's file name.
 * @returns Its bytes.
 */
const gapMatchBytes = (name: string): Uint8Array =>
  readFileSync(path.join(import.meta.dirname, "..", "alpha", "fixtures", "gap-match", name));

/**
 * The path of an item body's element, as `walk` names it.
 *
 * @param steps The steps below the body.
 * @returns The path.
 */
const bodyPath = (steps: string): string => `qti-assessment-item/qti-item-body/${steps}`;

/**
 * The finding kinds of a part's reading by its card, which shown parts never carry.
 */
const cardKinds: ReadonlySet<string> = new Set(["both", "orphan", "portion", "twice"]);

/**
 * Read a document's bytes as shown and as said, hold the shown parts to their known answer, and
 * hold the said parts to the shown ones not silenced, place for place, and the findings to the
 * said ones but those of its cards.
 *
 * @param location The document's location.
 * @param bytes The document's bytes.
 * @param expected The shown parts, read off the document by hand.
 * @returns The said parts' texts, for a known answer of their own.
 */
const shownAsKnown = Effect.fn("shownAsKnown")(function* shownAsKnown(
  location: string,
  bytes: Uint8Array,
  expected: readonly { path: string; run: number; silenced: boolean; text: string }[],
) {
  const shown = yield* shownPartsOfXml(location, bytes);
  const said = yield* saidOfXml(location, bytes);

  assert.deepStrictEqual(shown.parts, expected);
  assert.deepStrictEqual(
    said.parts.map((part) => [part.path, part.run]),
    shown.parts.filter((part) => !part.silenced).map((part) => [part.path, part.run]),
  );
  assert.deepStrictEqual(
    shown.findings,
    said.findings.filter((finding) => !cardKinds.has(finding.kind)),
  );

  return said.parts.map((part) => part.text);
});

/**
 * Read a draft's bytes both ways and hold the entries to the functions they compose.
 *
 * @param location The draft's location.
 * @param bytes The draft's bytes.
 * @returns What `saidOfXml` gave, once it equals `saidOf` and its cards `spokenCardsOf`.
 */
const sameAsSource = Effect.fn("sameAsSource")(function* sameAsSource(
  location: string,
  bytes: Uint8Array,
) {
  const source = yield* readSource(location, bytes);
  const said = yield* saidOfXml(location, bytes);

  assert.deepStrictEqual(said, saidOf(source));
  assert.deepStrictEqual(yield* spokenCardsOfXml(location, bytes), spokenCardsOf(source));
  assert.isAbove(said.parts.length, 0);

  return said;
});

describe("saidOfXml and spokenCardsOfXml", () => {
  it.effect("give what saidOf and spokenCardsOf give over an uncarded draft's source", () =>
    Effect.gen(function* uncarded() {
      const said = yield* sameAsSource("items/feedback.xml", itemBytes("feedback.xml"));

      assert.isTrue(said.parts.every((part) => part.reading === "uncarded"));
    }),
  );

  it.effect("give what saidOf and spokenCardsOf give over a carded draft's source", () =>
    Effect.gen(function* carded() {
      const said = yield* sameAsSource("items/recorded-card.xml", itemBytes("recorded-card.xml"));

      assert.isTrue(said.parts.every((part) => part.reading === "recorded"));
    }),
  );

  it.effect("fail with the reader's WellFormednessError on a document whose root never ends", () =>
    Effect.gen(function* malformed() {
      const bytes = new TextEncoder().encode(
        '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0"><qti-item-body>',
      );

      assert.strictEqual(
        (yield* Effect.flip(saidOfXml("items/broken.xml", bytes)))._tag,
        "WellFormednessError",
      );
      assert.strictEqual(
        (yield* Effect.flip(spokenCardsOfXml("items/broken.xml", bytes)))._tag,
        "WellFormednessError",
      );
    }),
  );
});

describe("shownPartsOfXml", () => {
  it.effect(
    "shows a carded gap match item's silenced symbols and sentence beside its said stem",
    () =>
      Effect.gen(function* comparison() {
        const interaction = "qti-gap-match-interaction";
        const said = yield* shownAsKnown("items/comparison.xml", gapMatchBytes("comparison.xml"), [
          {
            path: bodyPath("p"),
            run: 0,
            silenced: false,
            text: "Which symbol goes in the box? Move it there.",
          },
          { path: bodyPath(`${interaction}/qti-gap-text[1]`), run: 0, silenced: true, text: ">" },
          { path: bodyPath(`${interaction}/qti-gap-text[2]`), run: 0, silenced: true, text: "=" },
          { path: bodyPath(`${interaction}/qti-gap-text[3]`), run: 0, silenced: true, text: "<" },
          { path: bodyPath(`${interaction}/p`), run: 0, silenced: true, text: "47 __ 74" },
        ]);

        assert.deepStrictEqual(said, ["Which symbol goes in the box? Move it there."]);
      }),
  );

  it.effect("shows a carded gap match item's silenced numbers beside its said stem and line", () =>
    Effect.gen(function* numberLine() {
      const interaction = "qti-gap-match-interaction";
      const stem = "Move each number to its place on the line, from least to greatest.";
      const line = "least __ __ __ greatest";
      const said = yield* shownAsKnown("items/number-line.xml", gapMatchBytes("number-line.xml"), [
        { path: bodyPath("p"), run: 0, silenced: false, text: stem },
        { path: bodyPath(`${interaction}/qti-gap-text[1]`), run: 0, silenced: true, text: "106" },
        { path: bodyPath(`${interaction}/qti-gap-text[2]`), run: 0, silenced: true, text: "36" },
        { path: bodyPath(`${interaction}/qti-gap-text[3]`), run: 0, silenced: true, text: "63" },
        { path: bodyPath(`${interaction}/p`), run: 0, silenced: false, text: line },
      ]);

      assert.deepStrictEqual(said, [stem, line]);
    }),
  );

  it.effect("shows every part of an uncarded draft that silences nothing, as said", () =>
    Effect.gen(function* uncarded() {
      const shown = yield* shownPartsOfXml("items/feedback.xml", itemBytes("feedback.xml"));
      const said = yield* saidOfXml("items/feedback.xml", itemBytes("feedback.xml"));

      assert.isAbove(shown.parts.length, 0);
      assert.isTrue(shown.parts.every((part) => !part.silenced));
      assert.deepStrictEqual(
        shown.parts.map((part) => [part.path, part.run, part.text]),
        said.parts.map((part) => [part.path, part.run, part.text]),
      );
    }),
  );

  it.effect(
    "shows a run silenced whole as silenced and one silenced in some words with them all",
    () =>
      Effect.gen(function* partly() {
        const bytes = new TextEncoder().encode(
          [
            '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="partly" title="Partly" time-dependent="false" xml:lang="en">',
            "<qti-item-body>",
            '<p>What is <span data-qti-suppress-tts="all">12</span> plus 3?</p>',
            '<p><span data-qti-suppress-tts="computer-read-aloud">47</span></p>',
            '<p data-qti-suppress-tts="screen-reader">Show your work.</p>',
            "</qti-item-body>",
            "</qti-assessment-item>",
          ].join(""),
        );
        const said = yield* shownAsKnown("items/partly.xml", bytes, [
          { path: bodyPath("p[1]"), run: 0, silenced: false, text: "What is 12 plus 3?" },
          { path: bodyPath("p[2]"), run: 0, silenced: true, text: "47" },
          { path: bodyPath("p[3]"), run: 0, silenced: false, text: "Show your work." },
        ]);

        assert.deepStrictEqual(said, ["What is plus 3?", "Show your work."]);
      }),
  );
});
