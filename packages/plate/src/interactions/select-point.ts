/**
 * Select Point (Q-18, the `select-point` kind): `qti-select-point-interaction` read into its model
 * node, copied into its payload node, and checked.
 *
 * {@link selectPointModule}'s `redact` gives the page the Prompt, the author's image (`img`,
 * `picture` or `object`) and the size that bounds its points, the response's cardinality and the
 * counts, the declaration of the response its points write (each point its two coordinates, x then
 * y), how many points the page offers a place for, and the points the view shows; the server shell
 * renders it (`#plate/ui/item/interactions/`). The response's area mapping is never copied into the
 * payload: the page holds the correct points only in solution mode, as values.
 *
 * It follows three readings of `docs/spec-readings.md`, each cited by its wording, all enforced by
 * the QTI database's area test when its response processing maps the points:
 *
 * - "A point on an area's boundary is inside it." A point on the circle's edge takes its mapped
 *   value.
 * - "A point inside several areas of an area mapping takes the mapped value of the first area that
 *   holds it, in document order, and each area adds its mapped value at most once." Two points in
 *   one area add its value once.
 * - "A point inside no area adds the mapping's `default-value` once per distinct point." Two distinct
 *   points in no area add the default twice, the same point twice adds it once.
 *
 * Beyond those readings, the defaults are issue ei-14's: the page offers `max-choices` points when
 * it is above 0, else `min-choices`, and at least one; a `single` binding offers one whatever the
 * counts say; a shown response with more points than that is offered one per point, so a restored
 * response is never cut. An interaction whose image (`img`, the `img` of a `picture`, or `object`)
 * carries no positive integer `width` and `height` gives its own notice naming the two attributes,
 * since its points have no bounds. The QTI database's admission judges `min-choices` and
 * `max-choices` as written, `max-choices` of 0 being no limit. It refuses a negative coordinate
 * always, and one above the image's width or height only under `validate-responses`, since the
 * corpus scores such a point at the mapping's `default-value`.
 *
 * @module
 * @see https://html.spec.whatwg.org/multipage/image-maps.html#image-map-processing-model
 */
import { Option } from "effect";
import {
  bindingOf,
  boundRead,
  contentRegion,
  noReferencingChoices,
  promptRegion,
} from "#plate/interactions/contract.ts";
import type {
  BoundOf,
  ByLevel,
  InteractionModule,
  ModuleInteraction,
  OwnRegion,
  RedactKit,
} from "#plate/interactions/contract.ts";
import { authoredSizeOf, imageElementOf, sizeCarrierOf } from "#plate/interactions/image-size.ts";
import type { BodyNode, Level, ModelLevel, Nodes, RedactedLevel } from "#plate/model/item.ts";
import type { ImagePoint } from "#plate/graphic/geometry.ts";
import type { Single } from "@qti-pie/processing/value.ts";
import type { Declared } from "#plate/model/values.ts";
import { picksOf } from "#plate/interactions/picks.ts";
import type { Picks } from "#plate/interactions/picks.ts";

/**
 * Select Point's identifier in the QTI 3.0 conformance list, Appendix A.
 */
const feature = "Q-18";

/**
 * The QTI element Select Point is read from, which its notice names.
 */
const element = "qti-select-point-interaction";

/**
 * The binding Select Point renders with: a `point` response of one point, or several, `single` or
 * `multiple`.
 */
const binding = bindingOf({ baseTypes: ["point"], cardinalities: ["multiple", "single"] });

/**
 * The cardinality of a Select Point's response.
 */
type SelectPointCardinality = BoundOf<typeof binding>["cardinality"];

/**
 * A `qti-select-point-interaction` as the item model holds it (Q-18, `select-point`): its Prompt,
 * its image with the size that bounds its points, its response's cardinality, and the counts it
 * wrote.
 *
 * `minChoices` and `maxChoices` are the counts as written, each 0 when absent, the default the XSD
 * gives both (5.128.1, 5.128.2), and 0 constrains nothing. `image` holds the author's image element
 * (`img`, `picture` or `object`) as body nodes, and `width` and `height` the positive integers its
 * `width` and `height` attributes gave, without which `openAdmitted` gives the notice.
 *
 * @template L The level of its content.
 */
interface SelectPointInteraction<
  L extends Level = ModelLevel,
> extends ModuleInteraction<"select-point"> {
  readonly cardinality: SelectPointCardinality;
  /**
   * The author's `class`, as written, none when absent.
   */
  readonly class: Option.Option<string>;
  readonly height: number;
  readonly image: Nodes<L>;
  readonly maxChoices: bigint;
  readonly minChoices: bigint;
  readonly prompt: Option.Option<Nodes<L>>;
  readonly width: number;
}

/**
 * A Select Point's model node at each level.
 */
interface SelectPointByLevel extends ByLevel {
  readonly node: SelectPointInteraction<this["level"]>;
}

/**
 * A Select Point as the page may know it (Q-18, `select-point`): what the model node holds of the
 * image, the declaration of the response its points write, how many points the child marks, and
 * the points the view shows. It holds no correct response and no area:
 * `points` is the stored or solution value the view gave, each point's coordinates in the image's
 * own pixels.
 */
interface SelectPointPayload {
  readonly ariaLabel: Option.Option<string>;
  readonly ariaLabelledby: Option.Option<string>;
  readonly class: Option.Option<string>;
  /**
   * The response its points write, as its declaration types it: a `point` response of the
   * interaction's cardinality, each point two coordinates, x then y.
   */
  readonly declared: Declared<"point", SelectPointCardinality>;
  readonly height: number;
  readonly image: Nodes<RedactedLevel>;
  /**
   * How many points the child marks: one for a `single` response, or a `multiple` one whose
   * `max-choices` is 1; any other up to `max-choices`, whose 0, the XSD's default (5.128.2), is no
   * limit (`picksOf` in `#plate/interactions/picks.ts`).
   */
  readonly picks: Picks;
  /**
   * The points the view shows, in order.
   */
  readonly points: readonly ImagePoint[];
  readonly prompt: Option.Option<Nodes<RedactedLevel>>;
  /**
   * The identifier of the response it binds.
   */
  readonly response: string;
  readonly width: number;
}

/**
 * Give the points the view shows, each point value's coordinates in the image's own pixels.
 *
 * @param singles The values the view shows.
 * @returns One per point among them.
 */
const shownPoints = (singles: readonly Single[]): readonly ImagePoint[] =>
  singles.flatMap((single) =>
    single.base === "point" ? [{ x: Number(single.value.x), y: Number(single.value.y) }] : [],
  );

/**
 * The elements of the content the interaction holds, by the part of the region that holds them.
 *
 * @template L The level of its content.
 * @param interaction The model node.
 * @returns The Prompt's region, when it has a Prompt, then the image's.
 */
const ownRegions = <L extends Level>(
  interaction: SelectPointInteraction<L>,
): readonly OwnRegion<SelectPointInteraction<L>, BodyNode<L>>[] => [
  ...promptRegion(interaction),
  contentRegion<SelectPointInteraction<L>, BodyNode<L>>(
    interaction.image,
    (each, image) => ({
      ...each,
      image,
    }),
    "inside",
  ),
];

/**
 * Copy a Select Point's model node into its payload node: its content through the kit, the
 * response's declaration, how many points the child marks, and the points the view shows
 * ({@link shownPoints}).
 *
 * @param interaction The model node.
 * @param kit What the payload hands a module's `redact`.
 * @returns The payload node.
 */
const redactSelectPoint = (
  interaction: SelectPointInteraction<RedactedLevel>,
  kit: RedactKit,
): SelectPointPayload => {
  return {
    ariaLabel: interaction.ariaLabel,
    ariaLabelledby: interaction.ariaLabelledby,
    class: interaction.class,
    declared: {
      baseType: "point",
      cardinality: interaction.cardinality,
      identifier: interaction.response,
    },
    height: interaction.height,
    image: interaction.image,
    picks: picksOf(interaction),
    points: shownPoints(kit.shown(interaction.response)),
    prompt: interaction.prompt,
    response: interaction.response,
    width: interaction.width,
  };
};

/**
 * The Select Point module: reads `qti-select-point-interaction`, copies and checks it; the server
 * shell renders its payload node.
 */
export const selectPointModule: InteractionModule<
  "select-point",
  SelectPointByLevel,
  SelectPointPayload
> = {
  element,
  feature,
  /**
   * The Select Point with its Prompt's and its image's content emptied.
   */
  hollow: (interaction) => ({
    ...interaction,
    image: [],
    prompt: interaction.prompt.pipe(Option.map(() => [])),
  }),
  kind: "select-point",
  /**
   * Read `qti-select-point-interaction`: its binding, which the body walk has judged
   * ({@link binding}); the notice `element` when
   * it holds no image; the notice `<tag>[width][height]` when its image carries no positive
   * integer `width` and `height`; otherwise its Prompt, its image with its size, and the counts it
   * wrote.
   */
  read: boundRead(binding, (source, context) => {
    const { read } = context;

    return (() => {
      const { cardinality } = context.bound;

      const imageElement = imageElementOf(read, source);
      if (Option.isNone(imageElement)) {
        return context.notice(element);
      }

      const size = authoredSizeOf(read, imageElement.value);
      if (size.kind !== "both") {
        const tag = Option.match(sizeCarrierOf(read, imageElement.value), {
          onNone: () => read.nameOf(imageElement.value),
          onSome: read.nameOf,
        });

        return context.notice(`${tag}[width][height]`);
      }

      read.markElement(source);

      const minChoices = read.countAttribute(source, "min-choices");
      const maxChoices = read.countAttribute(source, "max-choices");
      const prompt = read.content(source, "qti-prompt");
      const image = read.nodes(source, { children: [imageElement.value] });

      return {
        ariaLabel: read.valueOf(source, "aria-label"),
        ariaLabelledby: read.valueOf(source, "aria-labelledby"),
        cardinality,
        class: read.valueOf(source, "class"),
        height: size.size.height,
        image,
        kind: "select-point" as const,
        maxChoices: Option.getOrElse(maxChoices, () => 0n),
        minChoices: Option.getOrElse(minChoices, () => 0n),
        path: context.path,
        prompt,
        response: context.bound.identifier,
        width: size.size.width,
      };
    })();
  }),
  /**
   * Select Point's payload copy: {@link redactSelectPoint}.
   */
  redact: redactSelectPoint,
  /**
   * The Prompt's region, when it has a Prompt, then the image's.
   */
  referencingChoices: noReferencingChoices,
  regions: ownRegions,
};
