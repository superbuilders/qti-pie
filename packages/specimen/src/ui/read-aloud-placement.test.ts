/**
 * Plate's UI suite over where read-aloud's controls stand: one synthetic item whose body holds
 * every kind of part a body says aloud (`#specimen/ui/read-aloud-placement.dictionary.ts`), English
 * throughout and passing the read-aloud QC level, rendered while the candidate answers with the
 * reading type `computer-read-aloud`, each part playing its catalog's recorded `spoken` card's
 * file. Each part states its own oracle, read from HTML's content models, the QTI
 * information model and its implementation guide, never from plate's code: whether a control can
 * stand for it, and where.
 *
 * - RP1, one control per said part, total over parts: each part the child is shown draws exactly one
 *   control at its place, and the page draws no other: none for what the child is not shown, a
 *   hidden feedback block or a rubric block for the scorer, and none for an interaction a formula
 *   draws in its slot. A part at a block of the body proper holds its control before it; a list
 *   item, a cell, a figure's caption, a definition's term and description, a Gap Match's sentence
 *   and a Hot Text's passage hold it after their own words; a prompt's follows the prompt; and a
 *   choice's stands beside its words. A link's, a label's or a `span`'s words and an inline answer
 *   box are words of their paragraph and are said by its control; an Inline Choice's option, a part
 *   of its own (READ-ALOUD contract 67, as amended) whose `option` admits only text, holds its
 *   control before its paragraph, after the paragraph's own; and a `details` is said whole, by a
 *   control before it, since its content shows only while it is open.
 * - RP3, never inside another control: no control stands inside a `label`, a `button` or an `a`.
 *
 * The places: `before` a part's probe, in the run of controls right before it, the part's own
 * among the parts placed before that probe, in document order; `after` its probe's own content, its
 * last child; `prompt`, after its interaction's prompt; `beside` its words, inside its
 * interaction, the control's parent holding those words and the control alone; or none.
 *
 * Kills: a body block whose control stands after it fails RP1 at `stem`; a control before an
 * element whose parent fixes its place fails RP1 at `figcaption` and `term`; a choice whose control
 * stands inside its label fails RP3; a `details` said by parts inside it fails RP1 at `details`; a
 * part that takes a control at every reference rather than once fails RP1's count; a drop-down
 * whose options are said in their sentence, or whose option's control stands before the sentence's,
 * fails RP1 at `inline` and its options; and a slotted interaction's blank said by a control of its
 * own fails RP1 at `slot-box`.
 *
 * @module
 */
import { regex } from "arkregex";
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { word } from "@bjornpagen/testing/dictionary";
import { searched } from "@bjornpagen/testing/vitest";
import { Effect, Option, Result } from "effect";
import { parseHTML } from "linkedom";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { acceptedItem, configure, startingResponses } from "@qti-pie/plate";
import { admitted } from "@qti-pie/plate/test/admitted";
import { Item, pageNamer, parseInstance, standardRenderers } from "@qti-pie/plate/ui";
import type { ItemProps } from "@qti-pie/plate/ui";
import { heldOf } from "@qti-pie/plate/ui/client";
import { answeringServed } from "#specimen/ui/answering.tsx";
import { boxHolds } from "#specimen/test/box.ts";
import {
  body,
  cards,
  declarations,
  parts,
  picture,
  recordings,
} from "#specimen/ui/read-aloud-placement.dictionary.ts";
import type { Part } from "#specimen/ui/read-aloud-placement.dictionary.ts";
import { previewSeed } from "@qti-pie/plate";

/**
 * The synthetic item: the body of every part ({@link body}).
 */
const itemXml = `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="placed" title="Placed" adaptive="false" time-dependent="false" xml:lang="en">
  ${declarations}
  <qti-item-body>${body}</qti-item-body>
  ${cards}
</qti-assessment-item>`;

/**
 * The supports of a candidate who hears content read aloud by computer.
 */
const spoken: NonNullable<ItemProps["supports"]> = {
  braille: Option.none(),
  catalog: new Set(),
  display: { invertDisplayPolarity: false, keywordEmphasis: false, magnification: Option.none() },
  keywordTranslationLanguage: Option.none(),
  readAloud: Option.some("computer-read-aloud"),
  signLanguage: Option.none(),
};

/**
 * The item's page while the candidate answers with read-aloud on, parsed.
 */
const page = Effect.gen(function* rendered() {
  const verdict = yield* admitted("placed.xml", new TextEncoder().encode(itemXml));
  const accepted = yield* Effect.fromOption(acceptedItem(verdict));
  const configuration = yield* configure({
    assets: [
      [picture, "https://example.com/map.png"],
      ...recordings.map((path) => [path, `https://example.com/${path}`] as const),
    ],
    seed: previewSeed("placed"),
  });
  const props: ItemProps = {
    configuration,
    instance: Result.getOrThrow(parseInstance("suite")),
    item: accepted,
    mode: "answering",
    record: Option.none(),
    showFeedback: false,
    supports: spoken,
  };
  const html = renderToStaticMarkup(
    answeringServed(
      createElement(Item, { ...props, namer: pageNamer(), renderers: standardRenderers }),
      heldOf(startingResponses(accepted, props)),
    ),
  );

  return parseHTML(`<!doctype html><html><body>${html}</body></html>`).document;
}).pipe(Effect.orDie);

/**
 * The selector of plate's read-aloud part.
 */
const readAloudPart = '[data-slot="plate-read-aloud"]';

/**
 * The text of an element, its white space collapsed.
 *
 * @param element The element.
 * @returns Its text.
 */
const textOf = (element: Element): string =>
  element.textContent.replaceAll(regex("\\s+", "gu"), " ").trim();

/**
 * The run of read-aloud controls right before an element, in document order.
 *
 * @param element The element.
 * @returns The controls.
 */
const controlsBefore = (element: Element): readonly Element[] => {
  const run: Element[] = [];
  for (
    let sibling = element.previousElementSibling;
    sibling?.matches(readAloudPart) === true;
    sibling = sibling.previousElementSibling
  ) {
    run.unshift(sibling);
  }

  return run;
};

/**
 * Tell whether a control stands at a part's place.
 *
 * @param document The page.
 * @param part The part.
 * @param control The control's part.
 * @returns Whether it stands there.
 */
const standsAt = (document: Document, part: Part, control: Element): boolean => {
  const probe = document.querySelector(`[data-probe="${part.of ?? part.name}"]`);

  switch (part.place) {
    case "before": {
      const run = probe === null ? [] : controlsBefore(probe);
      const sharing = parts.filter(
        (other) => other.place === "before" && (other.of ?? other.name) === (part.of ?? part.name),
      );

      return (
        run.length === sharing.length &&
        run[sharing.findIndex((other) => other.name === part.name)] === control
      );
    }
    case "after": {
      return probe?.lastElementChild === control;
    }
    case "prompt": {
      return probe?.querySelector('[data-slot="plate-prompt"]')?.nextElementSibling === control;
    }
    case "beside": {
      const holder = control.parentElement;

      return (
        probe?.contains(control) === true &&
        holder !== null &&
        textOf(holder).replace(textOf(control), "").trim() === part.words
      );
    }
    case "none": {
      return false;
    }
  }
};

/**
 * Check a part against the page: one control at its place where it has one (RP1), none standing
 * at its probe where it has none, and none inside another control (RP3).
 *
 * @param part The part.
 * @returns Nothing; fails where the page breaks a rule.
 */
const placed = (part: Part) =>
  Effect.gen(function* checked() {
    const document = yield* page;
    const controls = [...document.querySelectorAll(readAloudPart)];

    if (part.place === "none") {
      const probe = document.querySelector(`[data-probe="${part.name}"]`);

      assert.isFalse(
        probe?.previousElementSibling?.matches(readAloudPart) === true ||
          probe?.lastElementChild?.matches(readAloudPart) === true,
        `RP1: ${part.name} holds no control`,
      );
    } else {
      assert.strictEqual(
        controls.filter((control) => standsAt(document, part, control)).length,
        1,
        `RP1: ${part.name}: one control stands ${part.place} it`,
      );
    }

    assert.strictEqual(
      document.querySelectorAll(
        `label ${readAloudPart}, button ${readAloudPart}, a ${readAloudPart}`,
      ).length,
      0,
      `RP3: ${part.name}`,
    );
  });

/**
 * Every part alone.
 */
const singles = word(parts);

describe("read-aloud placement", () => {
  it.effect(`RP1, RP3: each of the ${String(parts.length)} parts`, (ctx) =>
    Effect.andThen(
      boxHolds(singles, parts.length),
      searched(
        ctx,
        exhaust(
          {
            box: "every part of a synthetic body said aloud, its control at its place",
            caseHang: "2 minutes",
            coverage: noCoverage,
            generator: singles,
            literal: (part) => part.name,
            oracle: {
              kind: "specification",
              name: "HTML's content models (a, label, button, option, details) and QTI 3.0.1's implementation guide 5.2.1: every part the child is shown is said, by its one control where a control can stand",
            },
            suite: "plate-ui/read-aloud-placement-part",
          },
          placed,
        ),
      ),
    ),
  );

  it.effect("RP1: the page draws one control for each part that has one, and no other", () =>
    Effect.gen(function* counted() {
      const document = yield* page;

      assert.strictEqual(
        document.querySelectorAll(readAloudPart).length,
        parts.filter((part) => part.place !== "none").length,
      );
    }),
  );
});
