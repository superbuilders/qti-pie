/**
 * The Hotspot interaction (`qti-hotspot-interaction`) hydrated in headless Google Chrome
 * (`#specimen/ui/hydrated.ts`) and driven as a child drives it, on 1EdTech's own example, "UK
 * Airports (Take 1)" (`qtiv3-examples/packaging/items/hotspot.xml`): a map of four airports, each a
 * circle of radius 8, one `single` `identifier` response, its correct response `A` the child's, so
 * the page opens with one area picked.
 *
 * Held to plate's island as its module states it (`#plate/ui/hotspot/hotspot.tsx`), written down
 * here by hand, never from the island's code:
 *
 * - HS1, a tap on the picked area takes it back, and a tap on another picks it: a tap on `A` writes
 *   NULL, a tap on `B` then writes `B`, and a tap on `C` moves the pick to `C`.
 * - HS2, read-only, as a host's review or a completed attempt shows it: the stage draws no area's hit
 *   shape, and a tap on another area's place in the picture, a press on its row and an arrow key on
 *   the picked row's radio change nothing, the arrow key moving the focus to the next row, and the
 *   radio group reads as read-only. The suite draws it read-only through renderers of its own,
 *   plate's standard ones with the Hotspot's island given `readOnly`, as a host outside plate's
 *   shell draws it (`@qti-pie/plate/ui/hotspot`).
 *
 * Every page hydrates with no error React reports, none the page throws and none its console logs
 * but a picture's failed load, and none is reported, thrown or logged after any key or tap a case
 * sends, by the time the page has settled.
 *
 * Kills are in this suite's commit: each slip planted in plate that breaks a rule fails it.
 *
 * @module
 */
import { assert, layer } from "@effect/vitest";
import { Array as Arr, Context, Effect, Layer, Option, Schema } from "effect";
import { cloneElement, isValidElement } from "react";
import type { Responses as ResponseValues } from "@qti-pie/plate";
import { renderersOf, standardRenderers } from "@qti-pie/plate/ui";
import type { Renderers } from "@qti-pie/plate/ui";
import { corpusItems } from "#specimen/ui/corpus.ts";
import { HydrationFailure, hydratedPages, solved } from "#specimen/ui/hydrated.ts";
import type { Answering, Hydrated } from "#specimen/ui/hydrated.ts";

/**
 * How long the suite's harness may take to start before vitest fails it bare: a hang guard, never a
 * budget. Once for the file, Vite bundles React, Chrome starts, and the corpus is opened, which a
 * loaded machine takes a minute or more over.
 */
const harnessHang = "300 seconds";

/**
 * How long one case may run before vitest stops it: a hang guard, never a budget. A case loads and
 * hydrates a page and sends a few taps and keys: seconds alone, a minute or more on a loaded
 * machine.
 */
const caseHang = 300_000;

/**
 * The corpus file of 1EdTech's Hotspot example the suite drives.
 */
const location = "qtiv3-examples/packaging/items/hotspot.xml";

/**
 * The example's response.
 */
const response = "RESPONSE";

/**
 * The example's areas, in document order: each identifier and its circle's centre, as its XML
 * writes them. `A` is the correct response.
 */
const areas = [
  { identifier: "A", x: 77, y: 115 },
  { identifier: "B", x: 118, y: 184 },
  { identifier: "C", x: 150, y: 235 },
  { identifier: "D", x: 96, y: 114 },
] as const;

/**
 * Plate's standard renderers with the Hotspot's island given `readOnly`, as a host outside plate's
 * shell draws it for a review or a completed attempt. The island plate's shell renders is the
 * Hotspot's element, whose `readOnly` alone changes.
 */
const readOnlyRenderers: Renderers = renderersOf(standardRenderers, [
  {
    hotspot: {
      ...standardRenderers.hotspot,
      island: (paired, context) => {
        const island = standardRenderers.hotspot.island(paired, context);

        return isValidElement<{ readonly readOnly: boolean }>(island)
          ? cloneElement(island, { readOnly: true })
          : island;
      },
    },
  },
]);

/**
 * What the suite's cases share, made once for the file: the pages, to open an item in, hydrated;
 * and 1EdTech's example, solved, as plate's shell draws it and read-only.
 */
interface Shared {
  readonly airports: Answering;
  readonly open: Effect.Success<typeof hydratedPages>;
}

/**
 * The service that holds what the suite's cases share.
 */
class Pages extends Context.Service<Pages, Shared>()("specimen/ui/hotspot.test/Pages") {}

/**
 * What the suite's cases share, made once for the file.
 */
const shared = Layer.effect(
  Pages,
  Effect.gen(function* sharing() {
    const open = yield* hydratedPages;
    const items = yield* corpusItems;
    const item = Arr.findFirst(items, (each) => each.location === location);

    if (Option.isNone(item)) {
      return yield* new HydrationFailure({
        cause: location,
        step: "found the example in the corpus",
      });
    }

    return { airports: solved(item.value), open } satisfies Shared;
  }),
);

/**
 * Open the example, solved, in a page of its own, drawn by the renderers given.
 *
 * @param renderers The renderers: plate's standard ones, or the read-only Hotspot's.
 * @returns The page.
 */
const opened = (renderers: Renderers) =>
  Effect.gen(function* openedPage() {
    const { airports, open } = yield* Pages;

    return yield* open({ ...airports, renderers });
  });

/**
 * Run a step of Playwright's on the page as an effect that fails with the step it was.
 *
 * @param name What it does.
 * @param run The step.
 * @returns The effect.
 */
const step = <A>(name: string, run: () => Promise<A>): Effect.Effect<A, HydrationFailure> =>
  Effect.tryPromise({ catch: (cause) => new HydrationFailure({ cause, step: name }), try: run });

/**
 * An `identifier` response as the suite reads it: its identifiers, in order.
 */
const IdentifierResponse = Schema.Struct({
  values: Schema.Array(Schema.Struct({ value: Schema.String })),
});

/**
 * Read the response's identifiers from responses.
 *
 * @param responses The responses.
 * @returns The identifiers, none for NULL.
 */
const picksIn = (responses: ResponseValues): Effect.Effect<readonly string[], HydrationFailure> =>
  Effect.mapError(
    Schema.decodeUnknownEffect(IdentifierResponse)(responses[response]),
    (cause) => new HydrationFailure({ cause, step: "read the response's identifiers" }),
  ).pipe(Effect.map(({ values }) => values.map(({ value }) => value)));

/**
 * The responses each change wrote, in order, as their identifiers.
 *
 * @param hydrated The page.
 * @returns Each change's identifiers.
 */
const writes = (hydrated: Hydrated) =>
  Effect.flatMap(hydrated.changes, (changes) => Effect.forEach(changes, picksIn));

/**
 * Tap an area's place in the picture: the centre of its mark's circle, which the stage draws in
 * the image's pixels at the circle's own centre, scrolled into view. The mark takes no pointer,
 * so the tap lands on what lies under it, the area's hit shape where the stage draws one.
 *
 * @param hydrated The page.
 * @param at The area's place among the areas.
 * @returns The effect.
 */
const tapped = (hydrated: Hydrated, at: number) =>
  Effect.gen(function* tap() {
    const area = areas[at];

    if (area === undefined) {
      return yield* new HydrationFailure({ cause: at, step: "found the area" });
    }

    yield* step(`tapped ${area.identifier} on the stage`, () =>
      hydrated.page
        .locator(
          `[data-slot="plate-graphic-mark"] > circle[data-tone="ink"][cx="${String(area.x)}"][cy="${String(area.y)}"]`,
        )
        .click({ force: true }),
    );
    yield* hydrated.settle;
  });

/**
 * Read the page's Hotspot: the rows' radios checked, the radio focused, none for focus elsewhere,
 * the areas' hit shapes drawn, and whether the radio group reads as read-only.
 *
 * @param hydrated The page.
 * @returns What the page shows.
 */
const shown = (hydrated: Hydrated) =>
  step("read the Hotspot", () =>
    hydrated.page.evaluate(() => {
      const radios = [...document.querySelectorAll('[data-slot="radio"]')];

      return {
        checked: radios.map((each) => each.getAttribute("aria-checked") === "true"),
        focused: radios.indexOf(document.activeElement ?? document.body),
        hitTargets: document.querySelectorAll('[data-slot="plate-graphic-area"]').length,
        readOnly:
          document.querySelector('[data-slot="radio-group"]')?.getAttribute("aria-readonly") ===
          "true",
      };
    }),
  );

/**
 * Give every area false but one, true.
 *
 * @param at The area's place.
 * @returns The flags, in the areas' order.
 */
const onlyAt = (at: number): readonly boolean[] => areas.map((_, each) => each === at);

layer(shared, { excludeTestServices: true, timeout: harnessHang })(
  "Hotspot hydrated in Chrome, on 1EdTech's UK Airports with its correct area picked",
  (it) => {
    it.effect(
      "HS1: a tap on the picked area takes it back to NULL, a tap on another picks it, and a tap on a third moves the pick",
      () =>
        Effect.scoped(
          Effect.gen(function* takesBack() {
            const hydrated = yield* opened(standardRenderers);

            assert.deepStrictEqual((yield* shown(hydrated)).checked, onlyAt(0));
            yield* tapped(hydrated, 0);
            yield* tapped(hydrated, 1);
            yield* tapped(hydrated, 2);
            assert.deepStrictEqual(yield* writes(hydrated), [[], ["B"], ["C"]]);
            assert.deepStrictEqual((yield* shown(hydrated)).checked, onlyAt(2));
          }),
        ),
      caseHang,
    );

    it.effect(
      "HS2: read-only, the stage draws no hit shape, and a tap on another area, a press on its row and an arrow key on the picked row change nothing, the arrow moving the focus",
      () =>
        Effect.scoped(
          Effect.gen(function* readOnly() {
            const hydrated = yield* opened(readOnlyRenderers);
            const before = yield* shown(hydrated);

            assert.deepStrictEqual(before.checked, onlyAt(0));
            assert.strictEqual(before.hitTargets, 0, "a read-only stage draws no hit shape");
            assert.isTrue(before.readOnly, "the radio group reads as read-only");
            yield* tapped(hydrated, 1);
            yield* step("pressed C's row", () =>
              hydrated.page.locator('[data-slot="plate-hotspot-option"]').nth(2).click(),
            );
            yield* hydrated.settle;
            yield* step("focused A's radio", () =>
              hydrated.page.locator('[data-slot="radio"]').nth(0).focus(),
            );
            yield* step("pressed ArrowDown", () => hydrated.page.keyboard.press("ArrowDown"));
            yield* hydrated.settle;
            const after = yield* shown(hydrated);

            assert.deepStrictEqual(yield* writes(hydrated), []);
            assert.deepStrictEqual(after.checked, onlyAt(0));
            assert.strictEqual(after.focused, 1, "the arrow key moves the focus to the next row");
          }),
        ),
      caseHang,
    );
  },
);
