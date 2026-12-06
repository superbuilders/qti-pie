/**
 * The Hotspot interaction (`qti-hotspot-interaction`) under plate's two stylesheets in headless
 * Google Chrome, as a host's server renders `<Item>` in each of its three modes, on two of
 * 1EdTech's own examples of one map of four airports, an `object` its author sized 206 by 280, so
 * the server draws its areas over it: "UK Airports (Take 1)"
 * (`qtiv3-examples/packaging/items/hotspot.xml`), one `single` `identifier` response, its correct
 * response `A`; and "Composite UK Airports 3" (`Item_QTI3_Hotspot_03` of the shared vocabulary),
 * one `multiple` response of at most three, its correct response `A`, `B` and `D`.
 *
 * Held to the owner's ruling (Bjorn, 2026-12-03: "it should NOT show the multi select, because
 * only the part shading should be showed") and to QTI's reading of a hotspot, an area of the image
 * that its `hotspot-label` names for assistive technology (information model 5.67), written down
 * here by hand, never from plate's code:
 *
 * - HL1, the list of areas is out of sight in every mode: its group's box is clipped to at most 1 by
 *   1 px, so the areas on the image are the control the eye sees.
 * - HL2, and only out of sight: answering, each row's control is in the accessibility tree, a radio
 *   for one pick and a checkbox for several, named by the row's hotspot label; in a review or a
 *   solution, each row's label is in the accessibility tree.
 * - HL3, a review's marks are on the image: each area the review marks carries a badge of its mark in
 *   its corner, filled with the mark's colour, a tick where right, a cross where wrong, and a light
 *   disc with a tick in the right colour where missed; an area picked and unmarked carries the
 *   check badge; any other, none. The marks are the ones the host hands (`handedMarks` in
 *   `#specimen/ui/showing.ts`, the database's `AttemptMark` rule restated): a given identifier the
 *   correct response holds is right, one it does not is wrong, and a correct one not given is
 *   missed, drawn only where the review reveals the solution.
 * - HL4, an area the host has eliminated, a test's cross-out, is veiled on the image, as its row is
 *   faded: its mark's light-tone shape is filled where every other area's is not, and its hit shape
 *   shows the not-allowed cursor where every other's shows the pointer's.
 *
 * @module
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element, subset } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Array as Arr, Duration, Effect, Formatter, Option } from "effect";
import type { Browser, Page } from "playwright-core";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { restore, solution, startingResponses } from "@qti-pie/plate";
import type { ItemRecord } from "@qti-pie/plate";
import { recordOf } from "@qti-pie/plate/test/records";
import { Item, pageNamer, standardRenderers } from "@qti-pie/plate/ui";
import type { ItemProps, Reveals } from "@qti-pie/plate/ui";
import { heldOf } from "@qti-pie/plate/ui/client";
import { container, isText, nullOf, textValue } from "@qti-pie/processing/value.ts";
import type { Value } from "@qti-pie/processing/value.ts";
import { answeringServed, crossedOut } from "#specimen/ui/answering.tsx";
import { chromeFor } from "#specimen/ui/chrome.ts";
import { corpusItems } from "#specimen/ui/corpus.ts";
import { handedMarks } from "#specimen/ui/showing.ts";
import { boxHolds } from "#specimen/test/box.ts";

/**
 * 1EdTech's Hotspot examples the suite renders, each by its corpus file, its response, its
 * cardinality and its correct response, as their XML writes them.
 */
const examples = {
  airports: {
    cardinality: "single",
    correct: ["A"],
    location: "qtiv3-examples/packaging/items/hotspot.xml",
    response: "RESPONSE",
  },
  cities: {
    cardinality: "multiple",
    correct: ["A", "B", "D"],
    location: "qtiv3-examples/items/shared-vocabulary/Items/Item_QTI3_Hotspot_03/hotspot-qti3.xml",
    response: "RESPONSE1",
  },
} as const;

/**
 * An example's name.
 */
type Example = keyof typeof examples;

/**
 * The examples' areas, the same in both, in document order.
 */
const areas = ["A", "B", "C", "D"] as const;

/**
 * Each area's circle's centre, as the examples' XML writes it, by which the page's marks, drawn in
 * the stage's painting order, are told apart.
 */
const centres: Readonly<Record<string, (typeof areas)[number]>> = {
  "118,184": "B",
  "150,235": "C",
  "77,115": "A",
  "96,114": "D",
};

/**
 * Plate's two stylesheets, as a host imports them.
 */
const sheets = ["styles/base.css", "styles/theme.css"].map((sheet) =>
  readFileSync(fileURLToPath(import.meta.resolve(`@qti-pie/plate/${sheet}`)), "utf-8"),
);

/**
 * One case: an example, and the mode it is shown in, with what that mode draws besides: answering,
 * the areas the host has eliminated; a review, the identifiers the candidate gave, at most as many
 * as the response takes, and whether it reveals the solution.
 */
type Shown =
  | {
      readonly eliminated: readonly string[];
      readonly example: Example;
      readonly mode: "answering";
    }
  | {
      readonly example: Example;
      readonly given: readonly string[];
      readonly mode: "review";
      readonly reveals: Reveals;
    }
  | { readonly example: Example; readonly mode: "solution" };

/**
 * Draw a case: either example, in each mode, each area eliminated or not, and each response a
 * review may show under either reveal.
 */
const shownCase: Gen<Shown> = (source) => {
  const example = source.draw(element(["airports", "cities"] as const));
  const mode = source.draw(element(["answering", "review", "solution"] as const));

  switch (mode) {
    case "answering": {
      return { eliminated: source.draw(subset(areas, { max: 4, min: 0 })), example, mode };
    }
    case "review": {
      const most = examples[example].cardinality === "single" ? 1 : 3;

      return {
        example,
        given: source.draw(subset(areas, { max: most, min: 0 })),
        mode,
        reveals: source.draw(element(["own", "solution"] as const)),
      };
    }
    case "solution": {
      return { example, mode };
    }
  }
};

/**
 * How many cases {@link shownCase} draws: answering, 2 examples by 16 sets of eliminated areas; a
 * review, by either reveal, of UK Airports' 5 responses (none, or one area) and Composite UK
 * Airports' 15 (none, or one to three areas); and a solution of each.
 */
const SHOWN = 2 * 16 + 2 * (5 + 15) + 2;

/**
 * What an area carries in its corner: nothing, the check badge of a pick, or the badge of a
 * review's mark.
 */
type Badge = "check" | "missed" | "right" | "wrong";

/**
 * Give the badge the ruling puts in each area's corner (HL3), in the areas' order, none for an area
 * with nothing: a review's marks as the host hands them, a pick the check badge.
 *
 * @param drawn The case.
 * @returns Each area's badge, or none.
 */
const expectedBadges = (drawn: Shown): readonly (Badge | undefined)[] => {
  const correct: ReadonlySet<string> = new Set(examples[drawn.example].correct);

  if (drawn.mode !== "review") {
    return areas.map((area) => (correct.has(area) ? "check" : undefined));
  }

  return areas.map((area): Badge | undefined => {
    if (drawn.given.includes(area)) {
      return correct.has(area) ? "right" : "wrong";
    }

    return correct.has(area) && drawn.reveals === "solution" ? "missed" : undefined;
  });
};

/**
 * Give a response of an example's cardinality holding the identifiers given, NULL for none.
 *
 * @param example The example.
 * @param identifiers The identifiers.
 * @returns The value.
 */
const valueOf = (example: Example, identifiers: readonly string[]): Value => {
  const texts = identifiers.filter(isText);

  if (examples[example].cardinality === "multiple") {
    return container("multiple", "identifier", texts);
  }

  const [first] = texts;

  return first === undefined
    ? nullOf({ base: "identifier", cardinality: "single" })
    : textValue("identifier", first);
};

/**
 * Chrome, through the suites' one launcher (`#specimen/ui/chrome.ts`): a failure of its is a defect
 * of the test.
 */
const launched = chromeFor((_step, cause) => cause);

/**
 * `<Item>` as a host's page draws it, with plate's standard renderers and a namer of its own.
 *
 * @param props The item's props.
 * @returns The element.
 */
const itemOf = (props: ItemProps) =>
  createElement(Item, { ...props, namer: pageNamer(), renderers: standardRenderers });

/**
 * Render a case's item as a host's server renders it, on one page with plate's sheets: answering
 * under `<Responses>` holding the correct response, the areas drawn crossed out; a
 * review of the response drawn, with the marks the host hands for it; or the solution.
 *
 * @param drawn The case.
 * @returns The page's HTML.
 */
const pageOf = Effect.fnUntraced(function* pageOf(drawn: Shown) {
  const { location, response } = examples[drawn.example];
  const corpus = yield* corpusItems;
  const item = yield* Effect.orDie(
    Effect.fromOption(Arr.findFirst(corpus, (each) => each.location === location)),
  );
  const { accepted, configuration, stimuli } = item;
  const record: ItemRecord = Option.getOrElse(item.taken, () =>
    recordOf({
      outcomes: Object.fromEntries(
        Array.from(accepted.item.outcomes, ([identifier, declared]) => [
          identifier,
          nullOf({ base: declared.baseType, cardinality: declared.cardinality }),
        ]),
      ),
    }),
  );
  const shownBy = { record, showFeedback: false } as const;
  const base = { ...shownBy, configuration, instance: "suite", item: accepted, stimuli } as const;
  const correct = valueOf(drawn.example, examples[drawn.example].correct);

  switch (drawn.mode) {
    case "answering": {
      const props: ItemProps = { ...base, mode: "answering" };
      const held = heldOf({ ...startingResponses(accepted, shownBy), [response]: correct });

      return renderToStaticMarkup(
        answeringServed(
          crossedOut(
            itemOf(props),
            drawn.eliminated.map((area) => [response, area] as const),
          ),
          held,
        ),
      );
    }
    case "review": {
      const given = valueOf(drawn.example, drawn.given);
      const restored = restore(accepted, {
        ...record,
        attempt: "submitted",
        responses: { ...record.responses, [response]: given },
      });
      const props: ItemProps = {
        ...base,
        graded: {
          marks: { parts: { [response]: handedMarks(given, correct) }, reveals: drawn.reveals },
        },
        mode: "review",
        record: restored.record,
        values: restored.values,
      };

      return renderToStaticMarkup(itemOf(props));
    }
    case "solution": {
      const props: ItemProps = { ...base, mode: "solution", values: solution(accepted, record) };

      return renderToStaticMarkup(itemOf(props));
    }
  }
});

/**
 * What the page shows of its Hotspot: its list's group's box, each row's label, each area's mark,
 * its circle's centre, whether it is eliminated, its light-tone shape's fill and its hit shape's
 * cursor, none where it draws none, and each badge in its corners, in the pins' order, with its
 * disc's fill, its glyph's stroke and its glyph's strokes, beside the colours plate's tokens
 * resolve to.
 */
interface Read {
  readonly badges: readonly {
    readonly disc: string;
    readonly glyph: string;
    readonly kind: string;
    readonly strokes: number;
  }[];
  readonly group: { readonly height: number; readonly width: number } | undefined;
  readonly labels: readonly string[];
  readonly marks: readonly {
    readonly centre: string;
    readonly cursor: string | undefined;
    readonly eliminated: boolean;
    readonly fill: string;
  }[];
  readonly tokens: { readonly light: string; readonly right: string; readonly wrong: string };
}

/**
 * Read the page, in the page: run by Chrome, so it holds no reference outside itself.
 *
 * @returns What it shows.
 */
const readPage = (): Read => {
  const root = document.querySelector('[data-slot="plate-hotspot"]');
  const group = root?.querySelector(
    ':scope > :is([data-slot="radio-group"], [data-slot="checkbox-group"])',
  );
  const box = group?.getBoundingClientRect();
  const resolved = (token: string): string => {
    const probe = document.createElement("span");
    probe.style.color = `var(${token})`;
    (root ?? document.body).append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();

    return color;
  };

  return {
    badges: Array.from(
      document.querySelectorAll(
        '[data-slot="plate-graphic-pins"] :is([data-slot="plate-graphic-check"], [data-slot="plate-graphic-mark-badge"])',
      ),
      (badge) => {
        const disc = badge.querySelector("circle");
        const glyph = badge.querySelector("path");

        return {
          disc: disc === null ? "" : getComputedStyle(disc).fill,
          glyph: glyph === null ? "" : getComputedStyle(glyph).stroke,
          kind:
            badge.getAttribute("data-slot") === "plate-graphic-check"
              ? "check"
              : (badge.getAttribute("data-mark") ?? ""),
          strokes: (glyph?.getAttribute("d") ?? "").split("M").length - 1,
        };
      },
    ),
    group: box === undefined ? undefined : { height: box.height, width: box.width },
    labels: Array.from(
      document.querySelectorAll('[data-slot="plate-hotspot-label"]'),
      (label) => label.textContent,
    ),
    marks: Array.from(
      document.querySelectorAll(
        '[data-slot="plate-graphic-overlay"] [data-slot="plate-graphic-mark"]',
      ),
      (mark) => {
        const light = mark.querySelector(':scope > [data-tone="light"]');
        const hit = mark.querySelector(':scope > [data-slot="plate-graphic-area"]');

        return {
          centre: `${light?.getAttribute("cx") ?? ""},${light?.getAttribute("cy") ?? ""}`,
          cursor: hit === null ? undefined : getComputedStyle(hit).cursor,
          eliminated: mark.hasAttribute("data-eliminated"),
          fill: light === null ? "" : getComputedStyle(light).fill,
        };
      },
    ),
    tokens: {
      light: resolved("--plate-tone-light"),
      right: resolved("--plate-right"),
      wrong: resolved("--plate-wrong"),
    },
  };
};

/**
 * Give how many of a role's elements the accessibility tree holds of each label, as Playwright's
 * role query reads it: exactly the label, hidden from it by nothing of ARIA's or CSS's but a clip.
 *
 * @param page The page.
 * @param role The role.
 * @param labels The labels.
 * @returns Each label's count.
 */
const namedCounts = (page: Page, role: "checkbox" | "radio", labels: readonly string[]) =>
  Effect.forEach(labels, (label) =>
    Effect.promise(() => page.getByRole(role, { exact: true, name: label }).count()),
  );

describe("plate's Hotspot under its stylesheets", () => {
  it.live(
    `HL1-HL4: the list of areas is out of sight in every mode and in the accessibility tree, a review's marks are badges on the image, and an eliminated area is veiled: ${String(SHOWN)} pages`,
    (ctx) =>
      Effect.gen(function* listHidden() {
        const browser: Browser = yield* Effect.orDie(launched.browser);

        yield* boxHolds(shownCase, SHOWN);
        yield* searched(
          ctx,
          exhaust(
            {
              box: "1EdTech's UK Airports, one pick and several, answering with every set of areas eliminated, reviewed with every response it takes revealing the solution or not, and its solution",
              caseHang: Duration.minutes(2),
              coverage: requiredInSpace<"answering" | "review" | "solution">([
                "answering",
                "review",
                "solution",
              ]),
              generator: shownCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "information model 5.67, a hotspot is an area of the image its hotspot-label names for assistive technology, and the owner's ruling that its areas are the only control the eye sees: Chrome's layout and accessibility tree, independent of plate, find the list clipped out of sight and its rows named, a review's marks (the AttemptMark rule) as badges on the image, and an eliminated area veiled",
              },
              suite: "plate-ui/hotspot-sheets",
            },
            (drawn, c) =>
              Effect.gen(function* rendered() {
                c.note(drawn.mode);

                const html = yield* pageOf(drawn);
                const page = yield* Effect.orDie(launched.pageOf(browser, {}));
                yield* Effect.promise(() =>
                  page.setContent(
                    `<!doctype html><html lang="en"><head><meta charset="utf-8">${sheets.map((sheet) => `<style>${sheet}</style>`).join("")}</head><body>${html}</body></html>`,
                  ),
                );

                const read = yield* Effect.promise(() => page.evaluate(readPage));
                const role =
                  examples[drawn.example].cardinality === "single" ? "radio" : "checkbox";
                const named =
                  drawn.mode === "answering"
                    ? yield* namedCounts(page, role, read.labels)
                    : yield* Effect.promise(() =>
                        page
                          .locator(
                            '[data-slot="plate-hotspot"] > :is([data-slot="radio-group"], [data-slot="checkbox-group"])',
                          )
                          .ariaSnapshot(),
                      ).pipe(
                        Effect.map((snapshot) =>
                          read.labels.map((label) => (snapshot.includes(label) ? 1 : 0)),
                        ),
                      );
                yield* Effect.promise(() => page.close());

                assert.isDefined(read.group, "HL1: the Hotspot writes its list's group");
                assert.isAtMost(read.group.width, 1, "HL1: the list's box is at most 1 px wide");
                assert.isAtMost(read.group.height, 1, "HL1: the list's box is at most 1 px tall");
                assert.strictEqual(read.labels.length, areas.length, "HL2: a row per area");
                assert.deepStrictEqual(
                  named,
                  read.labels.map(() => 1),
                  `HL2: each row's ${drawn.mode === "answering" ? role : "label"} is in the accessibility tree`,
                );

                const badges = expectedBadges(drawn).flatMap((badge) =>
                  badge === undefined ? [] : [badge],
                );
                assert.deepStrictEqual(
                  read.badges.map((badge) => badge.kind),
                  badges,
                  "HL3: each area's badge, in the areas' order",
                );
                for (const badge of read.badges) {
                  switch (badge.kind) {
                    case "right": {
                      assert.strictEqual(badge.disc, read.tokens.right, "HL3: right's disc");
                      assert.strictEqual(badge.glyph, read.tokens.light, "HL3: right's tick");
                      assert.strictEqual(badge.strokes, 1, "HL3: right's glyph is a tick");
                      break;
                    }
                    case "wrong": {
                      assert.strictEqual(badge.disc, read.tokens.wrong, "HL3: wrong's disc");
                      assert.strictEqual(badge.glyph, read.tokens.light, "HL3: wrong's cross");
                      assert.strictEqual(badge.strokes, 2, "HL3: wrong's glyph is a cross");
                      break;
                    }
                    case "missed": {
                      assert.strictEqual(badge.disc, read.tokens.light, "HL3: missed's disc");
                      assert.strictEqual(badge.glyph, read.tokens.right, "HL3: missed's tick");
                      assert.strictEqual(badge.strokes, 1, "HL3: missed's glyph is a tick");
                      break;
                    }
                  }
                }

                assert.strictEqual(read.marks.length, areas.length, "an area's mark per area");
                if (drawn.mode === "answering") {
                  assert.deepStrictEqual(
                    areas.map(
                      (area) =>
                        read.marks.find((mark) => centres[mark.centre] === area)?.eliminated,
                    ),
                    areas.map((area) => drawn.eliminated.includes(area)),
                    "HL4: the eliminated areas' marks say so",
                  );
                  for (const mark of read.marks) {
                    if (mark.eliminated) {
                      assert.notStrictEqual(mark.fill, "none", "HL4: an eliminated area is veiled");
                      assert.strictEqual(mark.cursor, "not-allowed", "HL4: its cursor");
                    } else {
                      assert.strictEqual(mark.fill, "none", "HL4: any other area is not veiled");
                      assert.strictEqual(mark.cursor, "pointer", "HL4: its cursor");
                    }
                  }
                }
              }),
          ),
        );
      }),
  );
});
