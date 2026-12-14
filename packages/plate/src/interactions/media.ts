/**
 * Media (Q-14, the `media` kind): `qti-media-interaction` read into its model node, copied into its
 * payload node, and checked.
 *
 * {@link mediaModule}'s `redact` gives the page the Prompt, the author's own `audio`, `video` or
 * `object` with its `source` and `track` children (captions, descriptions and subtitles stay the
 * author's), `loop`, `min-plays` and `max-plays`, the declaration of the response the
 * count of plays writes, and the count to restore; the server shell renders it
 * (`#plate/ui/item/interactions/`), and the count of plays is the response.
 *
 * The facts this module keeps to, from the information model and the schema:
 *
 * - The interaction binds a response of base type `integer` and cardinality `single`, the number of
 *   times the media was experienced; any other binding is the notice naming the one it breaks, as
 *   the shipped kinds give one.
 * - `autostart` (required) is read as nothing, as the media element's own `autoplay` is: the media
 *   starts only at the candidate's press, so nothing sounds that a child did not ask for (spec
 *   reading `media-starts-at-a-press`; 5.92.1 says the media "should begin", a recommendation, and
 *   HTML leaves a user agent to decline automatic playback). The model holds no `autostart`, so no
 *   page can be handed one. `loop` is the native `loop`, the interaction's deciding, so a written
 *   `loop` on the element itself never repeats what the interaction did not ask for.
 * - The XSD spells the element's `controls`, `muted`, `autoplay` and `loop` as `true`, `false` or
 *   their own name, to bridge HTML's boolean attributes into XML, and a browser reads any value of
 *   a boolean attribute as set. So `controls` and `muted` are set only when the author did not
 *   write `false`: a `video` or `audio` written `controls="false"` has no controls, the operator's
 *   settled rule for media; the island's own Play control plays it with or without them.
 * - `min-plays` and `max-plays` default to 0; `max-plays="0"` is no limit (reading
 *   `least-at-most-most`), and the Schematron's least-at-most rule is the database's. "Failure to
 *   play the media object the minimum number of times constitutes an invalid response" (information
 *   model 5.92.2), so the QTI database refuses a count under `min-plays` in tier (b), under
 *   `validate-responses` alone, and NULL, a response that reports no play, counts as 0 (reading
 *   `media-no-play`). "It must not be possible for the candidate to play the media object more than
 *   max-play times" (5.92.3), so a count over a `max-plays` that is not 0 is none a candidate can
 *   have played, and is refused in tier (a). A negative count is no number of times, and is refused
 *   in tier (a) as malformed, with the message a text that is no number earns.
 * - A Media never played writes nothing, and its response stays where the attempt started it, at its
 *   default, else NULL, never 0 (reading `media-unplayed`), so the module gives no `absentValue`:
 *   only its admission reads NULL as no play.
 * - `coords`, the deprecated rectangle of an `object`'s place, is read and ignored with a mark, and
 *   so is the deprecated `object` element, written as the author wrote it: a browser cannot report
 *   plays of one, so its count is never written.
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/info#Root_MediaInteraction
 * @see https://www.w3.org/WAI/WCAG22/Understanding/audio-control.html
 */
import { regex } from "arkregex";
import { Array as Arr, Option } from "effect";
import type { SourceElement } from "#plate/document/source.ts";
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
  ModuleParseContext,
  OwnRegion,
  Parsed,
} from "#plate/interactions/contract.ts";
import type { BodyNode, Level, ModelLevel, Nodes, RedactedLevel } from "#plate/model/item.ts";
import { writeValue } from "@qti-pie/processing/lexical.ts";
import { trimmed } from "@qti-pie/crust/text.ts";
import type { Declared } from "#plate/model/values.ts";

/**
 * Media's identifier in the QTI 3.0 conformance list, Appendix A.
 */
const feature = "Q-14";

/**
 * The QTI element Media is read from, which its notice names.
 */
const element = "qti-media-interaction";

/**
 * The binding Media renders with: the response "must be of base-type integer and single
 * cardinality" (section 5.92).
 */
const binding = bindingOf({ baseTypes: ["integer"], cardinalities: ["single"] });

/**
 * The declaration {@link binding} parses.
 */
type Bound = BoundOf<typeof binding>;

/**
 * The elements the interaction's one media child may be, which the XSD lists.
 */
const mediaElements = ["audio", "object", "video"] as const;

/**
 * A `qti-media-interaction` (Q-14, the `media` kind): its Prompt, its one media element, and the
 * plays it asks for, bound to a single `integer` response, the count of plays.
 *
 * @template L The level of its content.
 */
interface MediaInteraction<L extends Level = ModelLevel> extends ModuleInteraction<"media"> {
  /**
   * The author's `class`, as written, none when absent.
   */
  readonly class: Option.Option<string>;
  /**
   * `loop`, false when absent: the media plays continuously once started, still within
   * `max-plays`.
   */
  readonly loop: boolean;
  /**
   * `max-plays`, 0 when absent: the most plays a response may count; 0 is no limit.
   */
  readonly maxPlays: bigint;
  /**
   * The media element, `audio`, `video` or the deprecated `object`, as the body walk read it, with
   * its `source` and `track` children.
   */
  readonly media: Nodes<L>;
  /**
   * `min-plays`, 0 when absent: the fewest plays a valid response counts.
   */
  readonly minPlays: bigint;
  readonly prompt: Option.Option<Nodes<L>>;
}

/**
 * A Media's model node at each level.
 */
interface MediaByLevel extends ByLevel {
  readonly node: MediaInteraction<this["level"]>;
}

/**
 * A Media (Q-14, the `media` kind) as the page may know it: its Prompt and media element copied
 * through the payload, the limits on its plays, the declaration of the response its count writes,
 * and the count to restore. It holds no correct response.
 */
interface MediaPayload {
  readonly ariaLabel: Option.Option<string>;
  readonly ariaLabelledby: Option.Option<string>;
  /**
   * The author's `class`, as written, none when absent.
   */
  readonly class: Option.Option<string>;
  /**
   * The response its count of plays writes, as its declaration types it: a single `integer`.
   */
  readonly declared: Declared<"integer", "single">;
  readonly loop: boolean;
  /**
   * `max-plays`, written or defaulted (0 is no limit).
   */
  readonly maxPlays: bigint;
  readonly media: Nodes<RedactedLevel>;
  /**
   * `min-plays`, written or defaulted.
   */
  readonly minPlays: bigint;
  readonly prompt: Option.Option<Nodes<RedactedLevel>>;
  /**
   * The identifier of the response it binds.
   */
  readonly response: string;
  /**
   * The count the plays continue from, as decimal digits: the value the view shows; none when that
   * is no count.
   */
  readonly restore: Option.Option<string>;
}

/**
 * Pick the count the plays continue from: the first of the candidates that is a count, as decimal
 * digits, written back without leading zeros.
 *
 * @param candidates The strings the view gives, in order: the values it shows.
 * @returns The count, none when no candidate is one.
 */
const countOf = (candidates: readonly string[]): Option.Option<string> =>
  Option.fromUndefinedOr(
    candidates.map(trimmed).find((candidate) => regex("^[0-9]+$", "u").test(candidate)),
  ).pipe(Option.map((digits) => String(BigInt(digits))));

/**
 * Read a `qti-media-interaction` into its model node, through the kit.
 *
 * The body walk has bound it to a single `integer` response ({@link binding}). The Prompt and the
 * media element are read by the body walk. The XSD requires the one media element, and the database
 * refuses an interaction without it before any item is built, so its absence is refused here as
 * the document's. The features it reads and does not render are recorded as marks: `coords` on the
 * interaction, and `object` for the deprecated element, whose plays a browser cannot report.
 *
 * @param source The interaction's source element.
 * @param context The element's path, the reader kit and the declaration it is bound to.
 * @returns The model node.
 * @throws {InadmissibleDocument} When the interaction holds no media element.
 */
const parse = (
  source: SourceElement,
  context: ModuleParseContext<Bound>,
): Parsed<MediaInteraction> => {
  const { bound, read } = context;
  const response = bound.identifier;

  read.markElement(source);

  if (Option.isSome(read.valueOf(source, "coords"))) {
    read.mark(source, "coords");
  }

  const loop = read.xsBoolean(source, "loop", false);
  const maxPlays = read.countAttribute(source, "max-plays");
  const minPlays = read.countAttribute(source, "min-plays");
  const prompt = read.content(source, "qti-prompt");
  const child = Option.getOrElse(
    Arr.findFirst(read.elementsOf(source), (candidate) =>
      mediaElements.some((tag) => read.isQti(candidate, tag)),
    ),
    () =>
      read.inadmissible("child-count", context.path, {
        child: mediaElements.join("|"),
        element: read.nameOf(source),
        required: "exactly one",
      }),
  );

  if (child.local === "object") {
    read.mark(child, "object");
  }

  return {
    ariaLabel: read.valueOf(source, "aria-label"),
    ariaLabelledby: read.valueOf(source, "aria-labelledby"),
    class: read.valueOf(source, "class"),
    kind: "media",
    loop,
    maxPlays: Option.getOrElse(maxPlays, () => 0n),
    media: read.nodes(source, { children: [child] }),
    minPlays: Option.getOrElse(minPlays, () => 0n),
    path: context.path,
    prompt,
    response,
  };
};

/**
 * The regions of a Media's own content, in document order: its Prompt, when it has one, then the
 * media element, with its `source` and `track` children and its fallback content.
 *
 * @template L The level of its content.
 * @param interaction The model node.
 * @returns The regions, without their owner.
 */
const ownRegions = <L extends Level>(
  interaction: MediaInteraction<L>,
): readonly OwnRegion<MediaInteraction<L>, BodyNode<L>>[] => [
  ...promptRegion(interaction),
  contentRegion<MediaInteraction<L>, BodyNode<L>>(
    interaction.media,
    (each, media) => ({
      ...each,
      media,
    }),
    "inside",
  ),
];

/**
 * The Media module (Q-14, the `media` kind): `qti-media-interaction` parsed, copied into its
 * payload node, and checked; the server shell renders the payload node.
 */
export const mediaModule: InteractionModule<"media", MediaByLevel, MediaPayload> = {
  element,
  feature,
  /**
   * The Media with its Prompt's and its media element's content emptied.
   */
  hollow: (interaction) => ({
    ...interaction,
    media: [],
    prompt: interaction.prompt.pipe(Option.map(() => [])),
  }),
  kind: "media",
  read: boundRead(binding, parse),
  /**
   * Copy the Media into its payload node: its content through the kit, and the count the view
   * shows.
   */
  redact: (interaction, kit) => ({
    ariaLabel: interaction.ariaLabel,
    ariaLabelledby: interaction.ariaLabelledby,
    class: interaction.class,
    declared: { baseType: "integer", cardinality: "single", identifier: interaction.response },
    loop: interaction.loop,
    maxPlays: interaction.maxPlays,
    media: interaction.media,
    minPlays: interaction.minPlays,
    prompt: interaction.prompt,
    response: interaction.response,
    restore: countOf(kit.shown(interaction.response).map(writeValue)),
  }),
  referencingChoices: noReferencingChoices,
  /**
   * The regions of the node's own content, in document order: its Prompt, then the media element.
   */
  regions: ownRegions,
};
