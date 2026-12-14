/**
 * The renderers' composition (`renderersOf`, `@qti-pie/plate/ui`), over plate's standard renderers:
 *
 * - **the base alone** gives every kind its standard renderer, the same object;
 * - **an extension** gives each kind it names its own renderer, whole, and every other kind the
 *   standard one, whichever order disjoint extensions come in, however it holds the renderer (its
 *   own key or a getter of its class);
 * - **a kind two extensions name** stops the composition, `RendererClaimedTwice` naming the kind,
 *   wherever the two stand among the extensions, whichever renderer each gives it and however each
 *   holds it: every list of up to three extensions, each naming Choice and Slider each not at all,
 *   with a renderer of its own or with the standard one, by its own keys or by getters of its
 *   class, is refused exactly when it names a kind twice, and otherwise composed;
 * - **a key that is no kind**, a misspelt kind handed through a variable, stops it,
 *   `RendererKindUnknown` naming the key.
 *
 * The suite sits here, not beside the composition: plate's UI has no tests of its own (AGENTS.md).
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { array, element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Array as Arr, Effect, Formatter, Option, Result } from "effect";
import {
  RendererClaimedTwice,
  RendererKindUnknown,
  renderersOf,
  standardRenderers,
} from "@qti-pie/plate/ui";
import type { Renderer, RendererExtension, Renderers } from "@qti-pie/plate/ui";
import { boxHolds } from "#specimen/test/box.ts";

/**
 * Every kind, as the standard renderers name them.
 */
const kinds = Object.keys(standardRenderers).filter(
  (kind): kind is keyof Renderers => kind in standardRenderers,
);

/**
 * A renderer of Choice of its own, not the standard one.
 */
const choiceRenderer: Renderer<"choice"> = { island: () => "choice", review: () => "choice" };

/**
 * A renderer of Slider of its own, not the standard one.
 */
const sliderRenderer: Renderer<"slider"> = { island: () => "slider", review: () => "slider" };

/**
 * An extension of Choice.
 */
const choiceOwn: RendererExtension = { choice: choiceRenderer };

/**
 * An extension of Slider.
 */
const sliderOwn: RendererExtension = { slider: sliderRenderer };

/**
 * An extension that gives Choice its renderer by a getter of its class, as a host's class might.
 */
class ChoiceByGetter {
  /**
   * The renderer the getter gives.
   */
  readonly #renderer: Renderer<"choice">;

  /**
   * Hold Choice's renderer for the getter.
   *
   * @param renderer The renderer.
   */
  constructor(renderer: Renderer<"choice">) {
    this.#renderer = renderer;
  }

  /**
   * Choice's renderer.
   *
   * @returns The renderer.
   */
  get choice(): Renderer<"choice"> {
    return this.#renderer;
  }
}

/**
 * An extension that gives Slider its renderer by a getter of its class.
 */
class SliderByGetter {
  /**
   * The renderer the getter gives.
   */
  readonly #renderer: Renderer<"slider">;

  /**
   * Hold Slider's renderer for the getter.
   *
   * @param renderer The renderer.
   */
  constructor(renderer: Renderer<"slider">) {
    this.#renderer = renderer;
  }

  /**
   * Slider's renderer.
   *
   * @returns The renderer.
   */
  get slider(): Renderer<"slider"> {
    return this.#renderer;
  }
}

/**
 * An extension that gives Choice and Slider their renderers by getters of its class.
 */
class BothByGetters {
  /**
   * The renderer Choice's getter gives.
   */
  readonly #choice: Renderer<"choice">;

  /**
   * The renderer Slider's getter gives.
   */
  readonly #slider: Renderer<"slider">;

  /**
   * Hold the two renderers for the getters.
   *
   * @param choice Choice's renderer.
   * @param slider Slider's renderer.
   */
  constructor(choice: Renderer<"choice">, slider: Renderer<"slider">) {
    this.#choice = choice;
    this.#slider = slider;
  }

  /**
   * Choice's renderer.
   *
   * @returns The renderer.
   */
  get choice(): Renderer<"choice"> {
    return this.#choice;
  }

  /**
   * Slider's renderer.
   *
   * @returns The renderer.
   */
  get slider(): Renderer<"slider"> {
    return this.#slider;
  }
}

/**
 * The kinds the suite has renderers of its own for, which its extensions name.
 */
type Claimable = "choice" | "slider";

/**
 * A renderer of each kind the suite's extensions name.
 */
type ClaimableRenderers = { readonly [K in Claimable]: Renderer<K> };

/**
 * The renderer of its own the suite gives each kind it names.
 */
const own: ClaimableRenderers = {
  choice: choiceRenderer,
  slider: sliderRenderer,
};

/**
 * What an extension gives a kind: no renderer, or a renderer, its own or the standard one.
 */
type Claim = "none" | "own" | "standard";

/**
 * One extension of a list the composition is handed: what it gives Choice and Slider, and how it
 * holds what it gives, its own keys or getters of its class.
 */
interface Offer {
  readonly choice: Claim;
  readonly holding: "getter" | "key";
  readonly slider: Claim;
}

/**
 * Draw an extension: what it gives each kind, and, where it gives one a renderer, how it holds it;
 * an extension naming no kind holds nothing, so it is drawn once, by its keys.
 */
const offers: Gen<Offer> = (source) => {
  const choice = source.draw(element(["none", "own", "standard"]));
  const slider = source.draw(element(["none", "own", "standard"]));

  return {
    choice,
    holding:
      choice === "none" && slider === "none" ? "key" : source.draw(element(["key", "getter"])),
    slider,
  };
};

/**
 * Draw a list the composition is handed: up to three extensions.
 */
const lists: Gen<readonly Offer[]> = array(offers, { max: 3, min: 0 });

/**
 * How many cases {@link lists} draws: every list of up to three of the 17 extensions (the one that
 * names no kind, and each of the 8 that name some, by keys or by getters).
 */
const LISTS = 1 + 17 + 17 ** 2 + 17 ** 3;

/**
 * Give the renderer an extension gives a kind, none where it names the kind not at all.
 *
 * @param kind The kind.
 * @param claim What the extension gives it.
 * @returns The renderer.
 */
const claimed = <K extends Claimable>(kind: K, claim: Claim): Option.Option<Renderer<K>> =>
  claim === "none"
    ? Option.none()
    : Option.some(claim === "own" ? own[kind] : standardRenderers[kind]);

/**
 * Give an extension the way a host writes it: an object of its own keys, or an instance of a class
 * whose getters give its renderers.
 *
 * @param offer The extension.
 * @returns The extension, as the composition is handed it.
 */
const extensionOf = (offer: Offer): RendererExtension => {
  const choice = claimed("choice", offer.choice);
  const slider = claimed("slider", offer.slider);

  if (offer.holding === "key") {
    return {
      ...Option.match(choice, { onNone: () => ({}), onSome: (renderer) => ({ choice: renderer }) }),
      ...Option.match(slider, { onNone: () => ({}), onSome: (renderer) => ({ slider: renderer }) }),
    };
  }

  return Option.match(choice, {
    onNone: () =>
      Option.match(slider, {
        onNone: () => ({}),
        onSome: (renderer) => new SliderByGetter(renderer),
      }),
    onSome: (chosen) =>
      Option.match(slider, {
        onNone: () => new ChoiceByGetter(chosen),
        onSome: (renderer) => new BothByGetters(chosen, renderer),
      }),
  });
};

/**
 * What composing a list over plate's standard renderers must give, written from the suite's rules
 * apart from the composition: the kinds two extensions or more name, any of which stops it; and,
 * where none is named twice, each kind the renderer of the one extension naming it, or the standard
 * renderer.
 */
interface Composed {
  readonly expected: Renderers;
  readonly twice: readonly string[];
}

/**
 * Compose a list as the suite's rules do ({@link Composed}).
 *
 * @param list The extensions.
 * @returns The kinds named twice, and the renderers composed.
 */
const composedBy = (list: readonly Offer[]): Composed => {
  const rendererOf = <K extends Claimable>(kind: K): Renderer<K> =>
    Option.getOrElse(
      Arr.findFirst(list, (offer) => claimed(kind, offer[kind])),
      () => standardRenderers[kind],
    );

  return {
    expected: { ...standardRenderers, choice: rendererOf("choice"), slider: rendererOf("slider") },
    twice: (["choice", "slider"] as const).filter(
      (kind) => list.filter((offer) => offer[kind] !== "none").length > 1,
    ),
  };
};

/**
 * List the kinds a composition gives another renderer than the one expected of it.
 *
 * @param composed The composition.
 * @param expected The renderer of each kind it should give.
 * @returns Each kind whose renderer is not the expected object.
 */
const differing = (composed: Renderers, expected: Renderers): readonly string[] =>
  kinds.filter((kind) => composed[kind] !== expected[kind]);

describe("renderersOf", () => {
  it("gives each kind an extension names that extension's renderer, whole, in either order", () => {
    const expected: Renderers = {
      ...standardRenderers,
      choice: choiceRenderer,
      slider: sliderRenderer,
    };

    assert.notStrictEqual(expected.choice, standardRenderers.choice);
    assert.notStrictEqual(expected.slider, standardRenderers.slider);
    assert.deepStrictEqual(
      differing(renderersOf(standardRenderers, [choiceOwn, sliderOwn]), expected),
      [],
    );
    assert.deepStrictEqual(
      differing(renderersOf(standardRenderers, [sliderOwn, choiceOwn]), expected),
      [],
    );
    assert.deepStrictEqual(
      differing(
        renderersOf(standardRenderers, [new ChoiceByGetter(choiceRenderer), sliderOwn]),
        expected,
      ),
      [],
    );
  });

  it.effect(
    `refuses exactly the lists that name a kind twice, naming one, and composes every other: every list of up to three extensions, ${String(LISTS)}`,
    (ctx) =>
      Effect.gen(function* claimedTwice() {
        yield* boxHolds(lists, LISTS);

        return yield* searched(
          ctx,
          exhaust(
            {
              box: "every list of up to three extensions, each giving Choice and Slider each no renderer, a renderer of its own or the standard renderer, by its own keys or by getters of its class",
              caseHang: "30 seconds",
              coverage: requiredInSpace<"composed" | "refused">(["composed", "refused"]),
              generator: lists,
              literal: (list) => Formatter.format(list),
              oracle: {
                kind: "specification",
                name: "the suite's rules of the composition: a kind two extensions or more give a renderer, whichever renderer and however held, stops it with RendererClaimedTwice naming such a kind; otherwise each kind has the renderer of the one extension giving it one, whole, and every other kind the standard renderer",
              },
              suite: "plate-ui/renderers-claimed-twice",
            },
            (list, c) =>
              Effect.sync(() => {
                const { expected, twice } = composedBy(list);

                Result.match(
                  Result.try(() => renderersOf(standardRenderers, list.map(extensionOf))),
                  {
                    onFailure: (thrown) => {
                      assert.instanceOf(
                        thrown,
                        RendererClaimedTwice,
                        "the composition stops only on a kind named twice",
                      );
                      assert.include(
                        twice,
                        thrown.kind,
                        "the refusal names a kind two extensions name",
                      );
                      c.note("refused");
                    },
                    onSuccess: (composed) => {
                      assert.deepStrictEqual(twice, [], "a list naming a kind twice is refused");
                      assert.deepStrictEqual(
                        differing(composed, expected),
                        [],
                        "each kind has the renderer of the one extension naming it, or the standard one",
                      );
                      c.note("composed");
                    },
                  },
                );
              }),
          ),
        );
      }),
  );

  it("refuses a key that is no kind, naming it", () => {
    const misspelt = { chioce: choiceRenderer, slider: sliderRenderer };

    assert.throws(
      () => {
        renderersOf(standardRenderers, [misspelt]);
      },
      RendererKindUnknown,
      `a renderer for "chioce",`,
    );
  });
});
