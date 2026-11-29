/**
 * Plate's UI suite over where read-aloud's controls stand: synthetic items of one body that holds
 * every position a body may reference a catalog at
 * (`#specimen/ui/read-aloud-placement.dictionary.ts`), one or two of them referencing the item's
 * one catalog, of one `spoken` card, rendered while the candidate answers under the `spoken`
 * support. Each position states its own oracle, read from HTML's content models and the QTI
 * information model, never from plate's code: whether a control can stand for it, and where.
 *
 * - RP1, one control per reference, total over positions: an item that references the catalog from
 *   one position draws exactly one control where that position can hold one, at its place, and none
 *   where it cannot: below a link, a label or a `details`, in a choice's content, which stands
 *   inside the choice's own control, in an Inline Choice's option, which admits only text, beside
 *   an interaction at a phrasing position or in a formula's slot, and in content the child is not
 *   shown, a hidden feedback block or a rubric block for the scorer. A reference at a phrasing
 *   position, in a list item, a cell, a figure's caption, a definition's term, a prompt, a Gap
 *   Match's sentence or a Hot Text's passage holds its control after its own words.
 * - RP2, one control per catalog, in document order: an item that references the catalog from two
 *   positions draws one control, at the first of them in document order that can hold one, two of
 *   one interaction among them (a prompt's words before its choice, a passage's words before its
 *   hottext, a Hotspot's prompt before its hotspot): "A catalog is referenced from a specific
 *   portion of the content body by a specific, unique identifier" (information model §5.28), so a
 *   second reference reads the same card, keeps its words and takes no control.
 * - RP3, never inside another control: no control stands inside a `label`, a `button` or an `a`.
 *
 * The places: `before` a body block, its previous sibling; `after` the referencing element's own
 * content, its last child; `prompt`, after its interaction's prompt; `within` its interaction,
 * beside the choice; or none.
 *
 * Kills: placing per reference rather than per catalog fails RP2 (two controls); a reference at a
 * phrasing position that takes no control fails RP1 at `phrase`; a prompt's or a passage's words
 * listed after the interaction's choices fail RP2 at `prompt-word + choice`; choices that hold no
 * region listed before the regions fail RP2 at `hotspot-prompt + hotspot`; a control before an
 * element whose parent fixes its place fails RP1 at `figcaption`; no barrier at `label` fails RP3;
 * and a slotted or an inline interaction's root planned as standing at a flow position takes the
 * catalog's control where no control may stand, failing RP1 at `slotted` and `inline-root` and RP2
 * at each with a later position.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { int, map } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Effect, Option } from "effect";
import { parseHTML } from "linkedom";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { acceptedItem, configure, startingResponses } from "@qti-pie/plate";
import { admitted } from "@qti-pie/plate/test/admitted";
import { Item, standardRenderers } from "@qti-pie/plate/ui";
import type { ItemProps } from "@qti-pie/plate/ui";
import { heldOf, Responses } from "@qti-pie/plate/ui/client";
import { boxHolds } from "#specimen/test/box.ts";
import {
  bodyOf,
  declarations,
  picture,
  positions,
} from "#specimen/ui/read-aloud-placement.dictionary.ts";
import type { Position } from "#specimen/ui/read-aloud-placement.dictionary.ts";

/**
 * The one catalog every reference names, and its recording's package path.
 */
const catalog = "tts-said";

/**
 * The recording's package path.
 */
const recording = "audio/said.wav";

/**
 * Write a synthetic item: the body of every position, those named referencing the catalog and
 * every other silent ({@link bodyOf}).
 *
 * @param referencing The names of the positions that reference the catalog.
 * @returns The item's XML.
 */
const itemOf = (referencing: ReadonlySet<string>): string =>
  `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="placed" title="Placed" adaptive="false" time-dependent="false" xml:lang="en">
  ${declarations}
  <qti-item-body>${bodyOf((name) => (referencing.has(name) ? `data-catalog-idref="${catalog}"` : ""))}</qti-item-body>
  <qti-catalog-info><qti-catalog id="${catalog}"><qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud" default="true"><qti-file-href mime-type="audio/wav">${recording}</qti-file-href></qti-card-entry></qti-card></qti-catalog></qti-catalog-info>
</qti-assessment-item>`;

/**
 * The supports of a candidate who hears content read aloud.
 */
const spoken: NonNullable<ItemProps["supports"]> = {
  braille: Option.none(),
  catalog: new Set(["spoken"]),
  display: { invertDisplayPolarity: false, keywordEmphasis: false, magnification: Option.none() },
  keywordTranslationLanguage: Option.none(),
  readAloud: Option.some("computer-read-aloud"),
  signLanguage: Option.none(),
};

/**
 * Keep no change: the `onChange` a server render's `<Responses>` is given, which it never calls.
 */
const keepNothing = (): void => {};

/**
 * Render an item while the candidate answers under the `spoken` support, and parse its page.
 *
 * @param xml The item.
 * @returns The page's document.
 */
const pageOf = (xml: string) =>
  Effect.gen(function* rendered() {
    const verdict = yield* admitted("placed.xml", new TextEncoder().encode(xml));
    const accepted = yield* Effect.fromOption(acceptedItem(verdict));
    const configuration = yield* configure({
      assets: [
        [recording, "https://example.com/said.wav"],
        [picture, "https://example.com/map.png"],
      ],
      seed: "placed",
    });
    const props: ItemProps = {
      configuration,
      instance: "suite",
      item: accepted,
      mode: "answering",
      showFeedback: false,
      supports: spoken,
    };
    const html = renderToStaticMarkup(
      createElement(Responses, {
        children: createElement(Item, { ...props, renderers: standardRenderers }),
        onChange: keepNothing,
        value: heldOf(startingResponses(accepted, props)),
      }),
    );

    return parseHTML(`<!doctype html><html><body>${html}</body></html>`).document;
  }).pipe(Effect.orDie);

/**
 * The selector of plate's read-aloud part.
 */
const readAloudPart = '[data-slot="plate-read-aloud"]';

/**
 * Tell whether a control stands at a position's place.
 *
 * @param document The page.
 * @param position The position.
 * @param control The control's part.
 * @returns Whether it stands there.
 */
const standsAt = (document: Document, position: Position, control: Element): boolean => {
  const probe = document.querySelector(`[data-probe="${position.of ?? position.name}"]`);
  const prompt = probe?.querySelector('[data-slot="plate-prompt"]')?.nextElementSibling;

  switch (position.place) {
    case "before": {
      return probe?.previousElementSibling === control;
    }
    case "after": {
      return probe?.lastElementChild === control;
    }
    case "prompt": {
      return prompt === control;
    }
    case "within": {
      return probe?.contains(control) === true && prompt !== control;
    }
    case "none": {
      return false;
    }
  }
};

/**
 * Check an item's page against its positions: one control where the first position that can hold
 * one stands, none where none can (RP1, RP2), and none inside another control (RP3).
 *
 * @param referencing The positions that reference the catalog, in the body's order.
 * @returns Nothing; fails where the page breaks a rule.
 */
const placed = (referencing: readonly Position[]) =>
  Effect.gen(function* checked() {
    const document = yield* pageOf(itemOf(new Set(referencing.map((position) => position.name))));
    const controls = [...document.querySelectorAll(readAloudPart)];
    const holder = referencing.find((position) => position.place !== "none");
    const label = referencing.map((position) => position.name).join(" + ");

    assert.strictEqual(controls.length, holder === undefined ? 0 : 1, `RP1-RP2: ${label}`);

    if (holder !== undefined) {
      assert.isTrue(
        standsAt(document, holder, controls[0] ?? document.body),
        `RP1: ${label}: the control stands ${holder.place} ${holder.name}`,
      );
    }

    assert.strictEqual(
      document.querySelectorAll(
        `label ${readAloudPart}, button ${readAloudPart}, a ${readAloudPart}`,
      ).length,
      0,
      `RP3: ${label}`,
    );
  });

/**
 * Every position alone.
 */
const singles: Gen<readonly Position[]> = map(int(0, positions.length - 1), (at) =>
  positions.slice(at, at + 1),
);

/**
 * Every pair of distinct positions, in the body's order.
 *
 * @param source The draws.
 * @returns The pair.
 */
const pairs: Gen<readonly Position[]> = (source) => {
  const first = int(0, positions.length - 2)(source);
  const second = int(first + 1, positions.length - 1)(source);

  return [...positions.slice(first, first + 1), ...positions.slice(second, second + 1)];
};

/**
 * The cases of {@link pairs}: n choose 2 of the positions.
 */
const PAIRS = (positions.length * (positions.length - 1)) / 2;

describe("read-aloud placement", () => {
  it.effect(`RP1, RP3: each of the ${String(positions.length)} positions alone`, (ctx) =>
    Effect.andThen(
      boxHolds(singles, positions.length),
      searched(
        ctx,
        exhaust(
          {
            box: "every position a synthetic body references its one catalog at, alone",
            caseHang: "2 minutes",
            coverage: noCoverage,
            generator: singles,
            literal: (each) => each.map((position) => position.name).join(" + "),
            oracle: {
              kind: "specification",
              name: "HTML's content models (a, label, button, option) and QTI 3.0.1 information model §5.28: a part that references a spoken catalog holds its one control where a control can stand, and none where none can",
            },
            suite: "plate-ui/read-aloud-placement-single",
          },
          placed,
        ),
      ),
    ),
  );

  it.effect(`RP2, RP3: every pair of positions referencing one catalog: ${String(PAIRS)}`, (ctx) =>
    Effect.andThen(
      boxHolds(pairs, PAIRS),
      searched(
        ctx,
        exhaust(
          {
            box: "every pair of distinct positions of a synthetic body, both referencing one catalog",
            caseHang: "2 minutes",
            coverage: noCoverage,
            generator: pairs,
            literal: (each) => each.map((position) => position.name).join(" + "),
            oracle: {
              kind: "specification",
              name: "QTI 3.0.1 information model §5.28: a catalog is one card a part references by its identifier, so two references draw one control, at the first that can hold one in the body's order",
            },
            suite: "plate-ui/read-aloud-placement-pair",
          },
          placed,
        ),
      ),
    ),
  );

  it.effect("RP2: a stem and a prompt naming one catalog draw one control, before the stem", () =>
    placed(positions.filter((position) => position.name === "stem" || position.name === "prompt")),
  );
});
