/**
 * Hotspot (`qti-hotspot-interaction`): 2 to 6 areas drawn on a picture, and a default area for
 * anywhere else, the child picking one area or several.
 *
 * @module
 */
import { Option } from "effect";
import type { Given } from "#specimen/answer.ts";
import { identifierValue, responding } from "#specimen/posted.ts";
import { mapped } from "#specimen/credit.ts";
import { counted, dimension } from "#specimen/dimension.ts";
import { kind } from "#specimen/kind.ts";
import {
  areasOf,
  pictureOf,
  restAttributes,
  areaAttributes,
  stageDimensions,
  stageOf,
} from "#specimen/kinds/graphic.ts";
import type { Stage } from "#specimen/kinds/graphic.ts";
import {
  cardinalityOf,
  limited,
  maxChoices,
  picks,
  right,
  rightCount,
  shares,
} from "#specimen/picks.ts";
import type { Picks } from "#specimen/picks.ts";
import { correctResponse, declaration, mapping } from "#specimen/response.ts";
import { word } from "#specimen/words.ts";
import { element } from "#specimen/xml.ts";

/**
 * The response's identifier.
 */
const response = "RESPONSE";

/**
 * The default area's identifier and name.
 */
const rest = { identifier: "ELSEWHERE", name: "Anywhere else" } as const;

/**
 * A Hotspot's settings.
 */
interface HotspotSettings {
  readonly areas: number;
  /**
   * `min-choices`: unwritten, or 1.
   */
  readonly least: "none" | "one";
  /**
   * The author's class: none, or `qti-unselected-hidden`, which hides the areas not picked.
   */
  readonly look: "plain" | "unselected-hidden";
  /**
   * The limit messages the author writes, `data-max-selections-message` where `max-choices` limits
   * the picks and `data-min-selections-message` where `min-choices` is written: none where the
   * picks have no limit to break (a single pick, or any number with no `min-choices`).
   */
  readonly messages: "none" | "written";
  readonly picks: Picks;
  /**
   * Whether a default area, anywhere else on the picture, follows the drawn ones.
   */
  readonly rest: "none" | "rest";
  readonly stage: Stage;
}

/**
 * The places of the right areas: as many as the picks make right, from the second, wrapping, so
 * the right one is never always the first.
 *
 * @param settings The settings.
 * @returns The places.
 */
const rightPlaces = (settings: HotspotSettings): readonly number[] =>
  Array.from(
    { length: rightCount(settings.picks, settings.areas) },
    (_, at) => (at + 1) % settings.areas,
  );

/**
 * A drawn area's identifier.
 *
 * @param at Its place, from 0.
 * @returns `H1`, `H2`, …
 */
const idOf = (at: number): string => `H${String(at + 1)}`;

/**
 * The response a set of picks gives: the picked areas' identifiers, in the cardinality the picks
 * bind.
 *
 * @param settings The settings.
 * @param picked The picked areas' identifiers.
 * @returns The response, none for no pick.
 */
const posted = (settings: HotspotSettings, picked: readonly string[]): Given["posted"] =>
  responding(response, identifierValue(cardinalityOf(settings.picks), picked));

export const hotspot = kind("hotspot", {
  answers: (settings: HotspotSettings) => {
    const rights = rightPlaces(settings).map(idOf);
    const wrongs = [
      ...Array.from({ length: settings.areas }, (_, at) => idOf(at)).filter(
        (identifier) => !rights.includes(identifier),
      ),
      ...(settings.rest === "rest" ? [rest.identifier] : []),
    ];
    const half = Math.floor(rights.length / 2);
    const partial: readonly Given[] =
      half === 0
        ? []
        : [{ answer: "partial", posted: posted(settings, rights.slice(0, half)), score: half }];

    return [
      { answer: "right", posted: posted(settings, rights), score: rights.length },
      ...partial,
      { answer: "wrong", posted: posted(settings, wrongs.slice(0, rights.length)), score: 0 },
    ];
  },
  dimensions: {
    ...stageDimensions,
    areas: counted("Areas", 2, 6),
    least: dimension("min-choices", [
      ["none", "Unwritten", "none"],
      ["one", "1", "one"],
    ]),
    look: dimension("Class", [
      ["plain", "None", "plain"],
      ["unselected-hidden", "qti-unselected-hidden", "unselected-hidden"],
    ]),
    messages: dimension("Limit messages", [
      ["none", "None", "none"],
      ["written", "Written", "written"],
    ]),
    picks,
    rest: dimension("Default area", [
      ["none", "None", "none"],
      ["rest", "Anywhere else", "rest"],
    ]),
    right,
  },
  label: "Hotspot",
  settings:
    (pick) =>
    (source): HotspotSettings => {
      const held = source.draw(pick("picks"));
      const areas = source.draw(pick("areas"));
      const least = source.draw(pick("least"));

      return {
        areas,
        least,
        look: source.draw(pick("look")),
        messages: limited(held, least) ? source.draw(pick("messages")) : "none",
        picks:
          held === "one"
            ? { kind: "one" }
            : { kind: held, right: source.draw(pick.among("right", shares(held, areas))) },
        rest: source.draw(pick("rest")),
        stage: source.draw(stageOf(pick)),
      };
    },
  write: (settings: HotspotSettings, context) => {
    const { stage } = settings;
    const areas = areasOf(stage, settings.areas);
    const rights = rightPlaces(settings).map(idOf);
    const most = maxChoices(settings.picks, settings.areas);
    const messages = settings.messages === "written";
    const picture = pictureOf(
      stage,
      `A picture of ${String(settings.areas)} places`,
      areas.map((area, at) => ({ area, name: word(at) })),
    );

    return {
      assets: [picture.asset],
      body: element(
        "qti-hotspot-interaction",
        {
          class:
            settings.look === "unselected-hidden"
              ? Option.some("qti-unselected-hidden")
              : Option.none(),
          "data-max-selections-message":
            messages && most > 0
              ? Option.some(`Pick no more than ${String(most)}.`)
              : Option.none(),
          "data-min-selections-message":
            messages && settings.least === "one"
              ? Option.some("Pick at least one place.")
              : Option.none(),
          "max-choices": most,
          "min-choices": settings.least === "one" ? Option.some(1) : Option.none(),
          "response-identifier": response,
        },
        [
          ...Option.match(context.prompt, {
            onNone: () => [],
            onSome: (prompt) => [element("qti-prompt", {}, [prompt])],
          }),
          picture.markup,
          ...areas.map((area, at) =>
            element(
              "qti-hotspot-choice",
              {
                ...areaAttributes(stage, area),
                "hotspot-label": word(at),
                identifier: idOf(at),
              },
              [],
            ),
          ),
          ...(settings.rest === "rest"
            ? [
                element(
                  "qti-hotspot-choice",
                  {
                    ...restAttributes(stage),
                    "hotspot-label": rest.name,
                    identifier: rest.identifier,
                  },
                  [],
                ),
              ]
            : []),
        ],
      ),
      declarations: [
        declaration(response, cardinalityOf(settings.picks), "identifier", [
          correctResponse(rights),
          mapping(rights),
        ]),
      ],
      host: Option.none(),
      scoring: { kind: "scored", most: rights.length, rules: [mapped(response)] },
    };
  },
});
