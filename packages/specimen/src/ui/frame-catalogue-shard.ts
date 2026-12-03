/**
 * The catalogue's test, dealt in shards, each a test file of its own (`frame-catalogue-1.test.ts`
 * to `frame-catalogue-4.test.ts`), which Vitest runs at once, each in a worker and a Chrome of its
 * own: a frame page for each value of each longhand of the catalogue Chrome derives
 * (`#specimen/ui/frame-catalogue.ts`), declared on the root, the body and the body's `div`, the
 * catalogue's floor (`floorOf`), and pages drawn from it (`drawnOf`), sixteen the same every run
 * and thirty-two by the run's seed, which `TEST_SEED` replays, a shard laying out every fourth
 * page of them from its own place on; and each declaration the catalogue lists as one the frame
 * does not hold (`unheld`), laid out alone, and each it lists as one the frame holds alone
 * (`heldAlone`), laid out beside its partner, each on a page whose content grows later and on one
 * whose content shrinks, a shard laying out every fourth declaration of each list. On each page of
 * the floor and each drawn, the frame holds what the PCI drew, all of it shown
 * (`#specimen/ui/frame-laid.ts`, `fitOf`); each declaration listed as unheld fails on one of its
 * two pages at least, so the list holds none the frame holds, and each listed as held alone fails
 * so beside its partner.
 *
 * Test support for the suites of `src/ui/`.
 *
 * @module
 */
import { assert } from "@effect/vitest";
import { element, int, subset } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { floorSeed, rotatingSeed } from "@bjornpagen/testing/random";
import { sample } from "@bjornpagen/testing/source";
import { runOfProcess } from "@bjornpagen/testing/vitest/run";
import { Effect } from "effect";
import { Digest } from "effect/crypto";
import type { Browser } from "playwright-core";
import {
  admitted,
  declaredOn,
  heldAlone,
  pools,
  ruleOf,
  unheld,
  unmeasured,
} from "#specimen/ui/frame-catalogue.ts";
import type { Catalogue, Declaration } from "#specimen/ui/frame-catalogue.ts";
import { chrome, drawing, fitOf, laidIn, sheeted, steadyMarkup } from "#specimen/ui/frame-laid.ts";
import type { Framed } from "#specimen/ui/frame-laid.ts";
import { framePage } from "@qti-pie/plate/ui/pci-frame";

/**
 * How a catalogue page's PCI changes once the frame's posts stop: its resizable block grown from
 * 100 px to 633.3 px, or shrunk from 700 px to 100 px, by `[data-later]`'s height.
 */
const changes = {
  grow: { from: 100, to: "633.3px" },
  shrink: { from: 700, to: "100px" },
} as const;

/**
 * A catalogue page: a stylesheet of declarations, a rule for each selector of {@link declaredOn}
 * that carries any, under a PCI whose content no viewport moves ({@link steadyMarkup}), its block
 * then grown or shrunk ({@link changes}), named by the sheet and the change.
 *
 * @param declarations The declarations.
 * @param change How the PCI's content changes.
 * @returns The page.
 */
const declaredPage = (
  declarations: readonly Declaration[],
  change: keyof typeof changes,
): Framed => {
  const sheet = declaredOn
    .map((selector) => {
      const own = declarations.filter(([on]) => on === selector);

      return own.length === 0
        ? ""
        : `${selector}{${own.map(([, property, value]) => `${property}:${value}`).join(";")}}`;
    })
    .join("");
  const { from, to } = changes[change];

  return {
    ...sheeted(sheet, drawing(steadyMarkup(from), "")),
    later: `document.querySelector("[data-later]").style.height = "${to}"`,
    name: `${sheet} then ${change}`,
  };
};

/**
 * The rules of the declarations the frame does not hold ({@link unheld}), which no page but each
 * one's own lays out.
 */
const unheldRules: ReadonlySet<string> = new Set(unheld.flatMap(({ rules }) => rules.map(ruleOf)));

/**
 * The rules of the declarations the frame holds alone but not beside a partner each
 * ({@link heldAlone}), which no page drawn from the catalogue lays out.
 */
const heldAloneRules: ReadonlySet<string> = new Set(
  heldAlone.flatMap(({ rules }) => rules.map(ruleOf)),
);

/**
 * The catalogue's floor, the same on every run in one Chrome: for each longhand, a page for each of
 * its values, the `k`th declaring the longhand's `k`th value on the root, the next on the body and
 * the one after on the body's `div`, its values taken in a ring, so each of its values is declared
 * on each selector on one page of the longhand's (a Latin square), each page one longhand's alone;
 * a declaration the frame does not hold left out, and a page left with none dropped. A longhand's
 * pages shrink their PCI's block from 700 px to 100 px once the frame's posts stop, and grow it
 * from 100 px to 633.3 px, in turn, its first page shrinking it, so a declaration is laid out under
 * content that grows later on one page of its longhand's and under content that shrinks on another.
 *
 * @param catalogue The catalogue, as Chrome derives it.
 * @returns The pages.
 */
const floorOf = (catalogue: Catalogue): readonly Framed[] =>
  catalogue.flatMap(([property, values]) =>
    values.flatMap((_, at) => {
      const declarations = declaredOn.flatMap((selector, offset) => {
        const declaration = [
          selector,
          property,
          values[(at + offset) % values.length] ?? "",
        ] as const;

        return unheldRules.has(ruleOf(declaration)) ? [] : [declaration];
      });

      return declarations.length === 0
        ? []
        : [declaredPage(declarations, at % 2 === 0 ? "shrink" : "grow")];
    }),
  );

/**
 * Draw a page from the catalogue: for each selector of {@link declaredOn}, one to six of its
 * longhands, each with any of its values the frame holds there alike, but those it holds alone
 * only ({@link heldAlone}), under a PCI whose block then grows or shrinks alike
 * ({@link declaredPage}).
 *
 * @param catalogue The catalogue, as Chrome derives it.
 * @returns The page's generator.
 */
const drawnOf = (catalogue: Catalogue): Gen<Framed> => {
  const held = declaredOn.map(
    (selector) =>
      [
        selector,
        catalogue.flatMap(([property, values]) => {
          const kept = values.filter((value) => {
            const rule = ruleOf([selector, property, value]);

            return !unheldRules.has(rule) && !heldAloneRules.has(rule);
          });

          return kept.length === 0 ? [] : [[property, kept] as const];
        }),
      ] as const,
  );

  return (source) =>
    declaredPage(
      held.flatMap(([selector, longhands]) =>
        subset(longhands, { max: 6, min: 1 })(source).map(
          ([property, values]) =>
            [selector, property, values[int(0, values.length - 1)(source)] ?? ""] as const,
        ),
      ),
      element(["grow", "shrink"] as const)(source),
    );
};

/**
 * The label that fixes the drawn pages' floor, the pages every run draws alike, and, with the
 * run's seed, its rotating pages.
 */
const drawnLabel = "specimen/frame-parent/drawn-pages";

/**
 * How many pages each run draws on the floor, the same on every run in one Chrome, so a failure
 * there is found on every run.
 */
const floorPages = 16;

/**
 * How many pages each run draws beside the floor, fresh each run from its seed, which `TEST_SEED`
 * replays.
 */
const drawnPages = 32;

/**
 * How many pages a shard lays out at once, each in a browser context of its own in its Chrome, each
 * judged once its own posts stop: sixteen, as a shard lays out some four hundred and sixty.
 */
const catalogueAtOnce = 16;

/**
 * The catalogue's shards, each a test file of its own, `frame-catalogue-1.test.ts` to
 * `frame-catalogue-4.test.ts`, by its number.
 */
const shards = [1, 2, 3, 4] as const;

/**
 * A shard of the catalogue, by its number.
 */
type Shard = (typeof shards)[number];

/**
 * A shard's part of a list: every {@link shards}' count'th item, from the shard's own place on, so
 * the shards together take each item once.
 *
 * @param items The list.
 * @param shard The shard.
 * @returns Its part, in the list's order.
 */
const dealt = <A>(items: readonly A[], shard: Shard): readonly A[] =>
  items.filter((_, at) => at % shards.length === shard - 1);

/**
 * Derive the catalogue in Chrome ({@link admitted}), in a blank page of a context of its own: each
 * longhand Chrome exposes but those left out, with the values of the pools it admits, and every
 * longhand it exposes.
 *
 * @param browser The browser.
 * @returns The catalogue, and the longhands.
 */
const derivedIn = (browser: Browser) =>
  Effect.scoped(
    Effect.gen(function* derived() {
      const tab = yield* Effect.orDie(chrome.pageOf(browser, {}));

      return yield* Effect.promise(async () => {
        await tab.setContent("<!DOCTYPE html><html><head></head><body><div></div></body></html>");

        return await tab.evaluate(admitted, {
          pools,
          unmeasured: unmeasured.flatMap(({ properties }) => properties),
        });
      });
    }),
  );

/**
 * Lay out a shard of the catalogue, and judge it: its part of the catalogue's floor and of the
 * pages drawn from it, each of which the frame holds; and its part of the declarations the
 * catalogue lists as unheld, each laid out alone, and of those it lists as held alone, each laid
 * out beside its partner, each on a page whose content grows later and on one whose content
 * shrinks, none of which the frame holds both ways. The catalogue it derives is checked whole
 * against its lists, as every shard's is.
 *
 * @param shard The shard.
 * @returns Once judged.
 */
export const catalogued = (shard: Shard) =>
  Effect.scoped(
    Effect.gen(function* catalogueShard() {
      const run = yield* runOfProcess;
      const browser = yield* Effect.orDie(chrome.browser);
      const page = yield* Effect.promise(() =>
        Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto))),
      );
      const { catalogue, known } = yield* derivedIn(browser);
      const drawn = drawnOf(catalogue);
      const floor = floorOf(catalogue);
      const sampled = [
        ...sample(drawn, floorSeed(drawnLabel), floorPages),
        ...sample(drawn, rotatingSeed(run.seed, floorSeed(drawnLabel)), drawnPages),
      ];
      const pages = [...dealt(floor, shard), ...dealt(sampled, shard)];
      const alone = dealt(
        unheld.flatMap(({ rules }) => rules),
        shard,
      ).flatMap((rule) => [declaredPage([rule], "grow"), declaredPage([rule], "shrink")]);
      const beside = dealt(
        heldAlone.flatMap(({ partner, rules }) => rules.map((rule) => [rule, partner] as const)),
        shard,
      ).flatMap((pair) => [declaredPage(pair, "grow"), declaredPage(pair, "shrink")]);
      const verdicts = yield* Effect.forEach(
        [...pages, ...alone, ...beside],
        (framed) =>
          Effect.map(
            laidIn(browser, framed.page(page.html), page.headers, framed),
            (laid) => `${framed.name}: ${fitOf(laid)}`,
          ),
        { concurrency: catalogueAtOnce },
      );
      const exposed = new Set(known);
      const declarable = new Set(
        catalogue.flatMap(([property, values]) =>
          declaredOn.flatMap((selector) =>
            values.map((value) => ruleOf([selector, property, value])),
          ),
        ),
      );
      const values = catalogue.reduce((count, [, each]) => count + each.length, 0);

      assert.deepStrictEqual(
        unmeasured.flatMap(({ properties }) => properties).filter((name) => !exposed.has(name)),
        [],
        "every longhand the catalogue leaves out is one Chrome exposes",
      );
      assert.deepStrictEqual(
        catalogue.filter(([, each]) => each.length === 0).map(([property]) => property),
        [],
        "every longhand the catalogue lays out admits a value of its pools",
      );
      assert.deepStrictEqual(
        [...unheldRules].filter((rule) => !declarable.has(rule)),
        [],
        "every declaration the catalogue lists as unheld is one of the catalogue's",
      );
      assert.deepStrictEqual(
        [...heldAloneRules, ...heldAlone.map(({ partner }) => ruleOf(partner))].filter(
          (rule) => !declarable.has(rule) || unheldRules.has(rule),
        ),
        [],
        "every declaration the catalogue lists as held alone, and each one's partner, is one of the catalogue's and none it lists as unheld, so the catalogue's floor lays each out alone",
      );
      assert.deepStrictEqual(
        verdicts.slice(0, pages.length).filter((verdict) => !verdict.endsWith(": fits")),
        [],
        `whatever a page declares of the catalogue Chrome derives, ${String(catalogue.length)} longhands of the ${String(known.length)} it exposes with ${String(values)} values, on the root, the body and the body's div, but the declarations the catalogue lists as unheld, the frame presents its PCI, fails nothing, stops posting, is as tall as what the PCI drew or taller and posted so last, shows the child the content's top, middle, bottom, left and right, no box over any of them transparent, ends the root's box within a pixel of the frame's bottom, and, where the content grows or shrinks once the frame's posts stop, follows it with at most a pixel more room below it than before; on shard ${String(shard)} of ${String(shards.length)}, every ${String(shards.length)}th page from its own place on: ${String(dealt(floor, shard).length)} of the ${String(floor.length)} pages of the catalogue's floor, each of a longhand's values on each selector once, its content grown or shrunk in turn, and ${String(dealt(sampled, shard).length)} of the ${String(floorPages + drawnPages)} pages drawn from it, none with a declaration the catalogue lists as held alone, ${String(floorPages)} the same each run and ${String(drawnPages)} TEST_SEED=${String(run.seed)} draws. Each page that does not fit is listed here by its name and verdict`,
      );
      const aloneVerdicts = verdicts.slice(pages.length, pages.length + alone.length);
      const besideVerdicts = verdicts.slice(pages.length + alone.length);

      assert.deepStrictEqual(
        aloneVerdicts.filter(
          (verdict, at) =>
            at % 2 === 0 &&
            verdict.endsWith(": fits") &&
            aloneVerdicts[at + 1]?.endsWith(": fits") === true,
        ),
        [],
        `each declaration the catalogue lists as unheld, laid out alone, clips, hides or moves the content where the content grows once the frame's posts stop, or where it shrinks, so the list holds no declaration the frame holds: one listed here fits both ways, and leaves the list (shard ${String(shard)} of ${String(shards.length)}, every ${String(shards.length)}th declaration from its own place on)`,
      );
      assert.deepStrictEqual(
        besideVerdicts.filter(
          (verdict, at) =>
            at % 2 === 0 &&
            verdict.endsWith(": fits") &&
            besideVerdicts[at + 1]?.endsWith(": fits") === true,
        ),
        [],
        `each declaration the catalogue lists as held alone, laid out beside its partner, clips, hides or moves the content where the content grows once the frame's posts stop, or where it shrinks, so the list holds no declaration the frame holds beside its partner: one listed here fits both ways beside it, and leaves the list (shard ${String(shard)} of ${String(shards.length)}, every ${String(shards.length)}th declaration from its own place on)`,
      );
    }),
  );
