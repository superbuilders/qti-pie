"use client";

/**
 * The Graphic Gap Match interaction's client island (`qti-graphic-gap-match-interaction`): a bank
 * of gap texts and gap images the child places on the hotspots of the author's image, by a drag, a
 * tap on a choice and then a hotspot, or the keyboard, and each choice on a hotspot is one
 * `directedPair` of the response, the choice first.
 *
 * It stands on two shared pieces. The placement primitive (`#plate/ui/placement/parts.tsx`) holds
 * the bank, the targets and every rule, as it does for Gap Match. The graphic stage
 * (`#plate/ui/graphic/stage.tsx`) draws the image and each hotspot's area over it, and here each
 * area is a target of the primitive: a tap on it while a choice is held, or a drag released on it,
 * puts the choice there, the first listed of two overlapping areas taking the point (QTI 3.0
 * information model 5.60, after 5.67). The stage is given no `onPress`, so it takes no press and
 * holds no pointer, and a tap on an area reaches the area's target. The areas are pointer targets
 * only: the image's overlay is
 * hidden from assistive technology, and below the image every hotspot is a target again, a row
 * named by its `hotspot-label` holding the choices placed there and a place to put one, which a
 * keyboard, a screen reader and a finger use alike, at a K–3 target's full size, and the only way
 * to a hotspot whose area the stage cannot draw. While a row's control has keyboard focus, its area
 * on the image shows it too.
 *
 * QTI decides the board (5.60): the gap choices are the sources and the hotspots the targets. A
 * hotspot holds up to its `match-max` choices, 0 being no limit; a choice goes to up to its
 * `match-max` hotspots, and "the same choice may be associated with an qti-associable-hotspot
 * multiple times, in which case the corresponding directed pair appears multiple times in the value
 * of the response variable" (QTI 3.0 implementation guide), each repeat counting against the
 * choice's `match-max`; `max-associations` caps the pairs; and a pair stands only where the
 * `match-group` of each side, when it lists any, names the other. A drop on a hotspot that holds
 * its one choice trades places, as a half of an associate's box does, where a Gap Match's gap
 * refuses (`gapBoardOf` in `#plate/placement/gap-board.ts`); a hotspot that holds more refuses once
 * full, since which choice would leave is not the child's to guess.
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/info/index.html#Data_GraphicGapMatchInteraction
 */
import { Option } from "effect";
import { useMemo, useState } from "react";
import type { FocusEvent, ReactNode } from "react";
import type { Value } from "@qti-pie/processing/value.ts";
import type { Declared } from "#plate/model/values.ts";
import { singlesIn } from "#plate/model/values.ts";
import { flag } from "#plate/ui/attributes.ts";
import type { Authored, NameAttributes, Named } from "#plate/ui/attributes.ts";
import type { ArrowDirection } from "#plate/interactions/area.ts";
import type { MatchGroup } from "#plate/interactions/match-group.ts";
import { HotspotArrows } from "#plate/ui/graphic-gap-match/arrows.tsx";
import { PlotMarks, PlotPins } from "#plate/ui/graphic-gap-match/figures.tsx";
import { figuresOf, shadeDirectionOf } from "#plate/graphic/plot.ts";
import type { PlotChoice, ShadeLink } from "#plate/graphic/plot.ts";
import type { PlotKind, ShadeDirection, Statistic } from "#plate/interactions/plot-roles.ts";
import type { GraphicGapMatchLabels } from "#plate/ui/graphic-gap-match/labels.ts";
import type { ChoiceMeasure } from "#plate/ui/graphic-gap-match/fit.ts";
import { PlacedChoices, placedOnPlot } from "#plate/ui/graphic-gap-match/placed.tsx";
import type { PlacedIn } from "#plate/ui/graphic-gap-match/placed.tsx";
import { DrawnArea, GraphicMark } from "#plate/ui/graphic/drawn.tsx";
import type { AuthoredSize } from "#plate/interactions/image-size.ts";
import { GraphicStage, useGraphicStage } from "#plate/ui/graphic/stage.tsx";
import type { StageArea } from "#plate/ui/graphic/stage.tsx";
import type { TargetFloor } from "#plate/graphic/scale.ts";
import { isOne } from "#plate/placement/limit.ts";
import type { Limit } from "#plate/placement/limit.ts";
import { directedPairsOf, placementsOf } from "#plate/ui/placement/associable.ts";
import { chipRuleOf } from "#plate/placement/rules.ts";
import type { AssociableChoice } from "#plate/ui/placement/associable.ts";
import type { Pairs, PairsBoard } from "#plate/placement/machine.ts";
import {
  PlacementBank,
  PlacementChip,
  PlacementMessage,
  PlacementRoot,
  PlacementSlot,
  PlacementTarget,
  PlacementTargetLabel,
} from "#plate/ui/placement/parts.tsx";
import { PromptPart } from "#plate/ui/prompt.tsx";
import type { Prompt } from "#plate/ui/prompt.tsx";
import { spokenBeside } from "#plate/ui/read-aloud/spoken.tsx";
import type { Spoken } from "#plate/ui/read-aloud/spoken.tsx";
import {
  directedPairSingles,
  identifierSingles,
  useResponse,
  useResponseValue,
} from "#plate/ui/responses.tsx";

/**
 * One `qti-gap-text` or `qti-gap-img` as the island takes it: an associable choice; its content
 * measured, which decides whether a hotspot's box on the image has room for it
 * (`#plate/ui/graphic-gap-match/fit.ts`); and what it is to the plot, the dot its class asks for
 * and the statistic its class says it places (`PlotChoice` in
 * `#plate/graphic/plot.ts`).
 */
export interface GapChoice extends AssociableChoice, Omit<PlotChoice, "identifier"> {
  readonly measure: ChoiceMeasure;
}

/**
 * One `qti-associable-hotspot` as the island takes it: its area's shape, as the core read its
 * `shape` and `coords`, which the stage draws once it knows the image's size; its identifier, the
 * target of the pairs that name it; its name; its limits; and its read-aloud, which stands after
 * its name in its row.
 */
export interface GraphicGapHotspot extends StageArea, Spoken {
  /**
   * The arrow its author's class `plate-arrow-up` or `plate-arrow-down` asks the stage to draw
   * beside it; undefined for none.
   */
  readonly arrow: ArrowDirection | undefined;
  /**
   * The hotspot's name, which its row shows and announcements say: the author's `hotspot-label`
   * where it is written and not blank, else plate's "Area n of count", its place among the
   * hotspots in document order, so every target has a name (WCAG 1.1.1).
   */
  readonly label: string;
  /**
   * The hotspot's `match-group`, the choices it takes.
   */
  readonly matchGroup: MatchGroup;
  /**
   * The hotspot's `match-max`, how many choices it holds, a repeat counting each time; the server
   * writes 0 as no limit (see {@link Limit}).
   */
  readonly matchMax: Limit;
  /**
   * The box plot's statistic its class says is given on it, none for none
   * (`PlotSpot` in `#plate/graphic/plot.ts`).
   */
  readonly statistic: Statistic | undefined;
  /**
   * Whether `label` is plate's "Area n of count", the author having named the hotspot nothing,
   * which its row writes as `data-unnamed`.
   */
  readonly unnamed: boolean;
}

/**
 * What the server gives a Graphic Gap Match's island, as QTI's
 * `qti-graphic-gap-match-interaction` and plate's presentation of it say.
 *
 * @see https://www.imsglobal.org/spec/qti/v3p0/info/index.html#Data_GraphicGapMatchInteraction
 */
export interface GraphicGapMatchProps extends Authored<NameAttributes> {
  /**
   * The words over the bank where the host asks for them (`bankCaption`), AlphaTest's "DRAG & DROP
   * THE ANSWER"; undefined for none.
   */
  readonly caption: string | undefined;
  /**
   * The gap texts and gap images, in display order, the server's: each one chip in the bank, in
   * each row that holds it, and on the image. A gap image's `label` is its `object-label`, else
   * its image's alternative text, else plate's "Choice n of count" (WCAG 1.1.1). A `matchMax` other
   * than 1 makes the chip a stack of copies.
   */
  readonly gapChoices: readonly GapChoice[];
  /**
   * The hotspots in document order, the order the list below the image shows them in and the
   * order QTI gives them priority in where their areas overlap. They never shuffle, and a
   * Graphic Gap Match has no `default` hotspot.
   */
  readonly hotspots: readonly GraphicGapHotspot[];
  /**
   * The author's image, its `img`, `picture` or `object`, as the server rendered it, its URL
   * resolved and its alternative text kept.
   */
  readonly image: ReactNode;
  /**
   * The placement primitive's words, the author's `data-max-selections-message` as
   * `totalReached` where the interaction has one, and the stage's.
   */
  readonly labels: GraphicGapMatchLabels;
  /**
   * `max-associations`: how many pairs the hotspots hold in all. The server writes the XSD's
   * default of 1 when the author wrote none, and no limit for 0 (see {@link Limit}).
   * `min-associations` and `match-min` are not props: they decide whether a submitted response is
   * valid, which the server judges, and a child is never stopped short of them.
   */
  /**
   * The target size the hotspots keep on the stage (`TargetFloor` in
   * `#plate/graphic/scale.ts`): `minimum`, 24 px, for a tiled lattice (plate's class
   * `plate-lattice`), else `enhanced`, 44 px.
   */
  readonly floor: TargetFloor;
  readonly maxAssociations: Limit;
  /**
   * What the plot draws beyond the interaction, by the root's class (`plotKindOf` in
   * `#plate/interactions/plot-roles.ts`).
   */
  readonly plot: PlotKind;
  /**
   * The item's shading interaction, where the plot is a number line and the item holds one
   * (`plate-shade` on a `qti-choice-interaction`): its response's declaration and its choices that
   * run the ray left and right, which the island reads from the item's `<Responses>` to draw the
   * ray as the child picks. Undefined for none.
   */
  readonly shade: ShadeLink | undefined;
  /**
   * The response, as its declaration types it: a `multiple` `directedPair` response, each pair a
   * choice and the hotspot it went to.
   */
  readonly response: Declared<"directedPair", "multiple">;
  /**
   * The `qti-prompt`, server-rendered; none where the interaction has none.
   */
  readonly prompt: Prompt | undefined;
  /**
   * The `width` and `height` the author wrote on the image, the pixel space its areas' coordinates
   * are in; where one or both are absent the stage takes the image's natural size once it loads.
   */
  readonly size: AuthoredSize;
  /**
   * What names the stage's region, always named, as the server resolved it: the interaction's
   * group's name, else its image's own, else the catalog's word for a picture (`stageNameOf` in
   * `#plate/ui/item/interactions/labels.ts`).
   */
  readonly stageNaming: Named;
}

/**
 * Build a Graphic Gap Match's placement board from what the server gave the island.
 *
 * @param gapChoices The gap choices, the chips, each placed up to its `match-max`, a repeat
 *   counting each time, and only on the hotspots its `match-group` lists, when it lists any.
 * @param hotspots The hotspots, the targets, each holding up to its `match-max` choices, and only
 *   the ones its `match-group` lists, when it lists any.
 * @param maxAssociations `max-associations`, the total.
 * @returns The board: a pair may repeat, and a drop on a full hotspot that holds one choice swaps.
 */
const boardOf = (
  gapChoices: GraphicGapMatchProps["gapChoices"],
  hotspots: GraphicGapMatchProps["hotspots"],
  maxAssociations: Limit,
): PairsBoard => ({
  chips: gapChoices.map(chipRuleOf),
  kind: "pairs",
  repeats: true,
  swap: true,
  targets: hotspots.map(({ identifier, matchGroup, matchMax }) => ({
    capacity: matchMax,
    chips: matchGroup,
    id: identifier,
  })),
  total: maxAssociations,
});

/**
 * Lay the placements out by hotspot, for the image: each hotspot with the choices it holds, in the
 * order placed, a repeat as often as it repeats, and the most it holds. A placement of a choice the
 * island does not show draws nothing.
 *
 * @param hotspots The hotspots.
 * @param gapChoices The gap choices, by identifier.
 * @param placements The placements.
 * @returns Each hotspot, its choices and its `match-max`.
 */
const placedOf = (
  hotspots: readonly GraphicGapHotspot[],
  gapChoices: ReadonlyMap<string, GapChoice>,
  placements: Pairs,
): readonly (PlacedIn & { readonly capacity: Limit })[] =>
  hotspots.map((hotspot) => ({
    area: hotspot,
    capacity: hotspot.matchMax,
    choices: placements.flatMap(({ chip, target }, index) => {
      const choice = gapChoices.get(chip);

      return target !== hotspot.identifier || choice === undefined
        ? []
        : [
            {
              content: choice.content,
              key: `${chip} ${String(index)}`,
              mark: undefined,
              measure: choice.measure,
            },
          ];
    }),
    identifier: hotspot.identifier,
  }));

/**
 * Draw the choices each hotspot holds on the image, the same on the server and in the browser, the
 * page's width choosing which stand there, each alone in its step of its column on a dot plot
 * ({@link placedOnPlot}). It reads the stage's image size and floor width, so it renders only
 * inside the stage's pins.
 *
 * @param props.placed The hotspots, the choices each holds and its `match-max`.
 * @param props.plot The plot.
 * @returns The drawn choices.
 */
const StagePlaced = (props: {
  readonly placed: readonly (PlacedIn & { readonly capacity: Limit })[];
  readonly plot: PlotKind;
}) => {
  const { floor, size } = useGraphicStage();

  return (
    <PlacedChoices
      floor={floor}
      placed={placedOnPlot(props.plot, props.placed, size)}
      size={size}
    />
  );
};

/**
 * Pin an arrow beside each hotspot whose author asks for one, at the stage's pixel space
 * ({@link HotspotArrows}).
 *
 * @param props.hotspots The hotspots.
 * @returns The arrows.
 */
const StageArrows = (props: { readonly hotspots: readonly GraphicGapHotspot[] }) => {
  const { size } = useGraphicStage();

  return <HotspotArrows hotspots={props.hotspots} size={size} />;
};

/**
 * What the plot's stage parts draw from: the plot, its gap texts, its hotspots and the
 * placements.
 */
interface StagePlot {
  readonly choices: readonly PlotChoice[];
  readonly hotspots: readonly GraphicGapHotspot[];
  readonly placements: Pairs;
  readonly plot: PlotKind;
  readonly shade: ShadeDirection | undefined;
}

/**
 * Draw the plot's figures that scale with the image, at the stage's pixel space
 * (`PlotMarks` in `#plate/ui/graphic-gap-match/figures.tsx`).
 *
 * @param props What the plot draws from.
 * @returns The figures.
 */
const StagePlotMarks = (props: StagePlot) => {
  const { size } = useGraphicStage();

  return (
    <PlotMarks
      figures={figuresOf(
        props.plot,
        props.choices,
        props.hotspots,
        props.placements,
        size,
        props.shade,
      )}
    />
  );
};

/**
 * Pin the plot's dots, at the stage's pixel space (`PlotPins` in
 * `#plate/ui/graphic-gap-match/figures.tsx`).
 *
 * @param props What the plot draws from.
 * @returns The dots.
 */
const StagePlotPins = (props: StagePlot) => {
  const { size } = useGraphicStage();

  return (
    <PlotPins
      figures={figuresOf(
        props.plot,
        props.choices,
        props.hotspots,
        props.placements,
        size,
        props.shade,
      )}
      size={size}
    />
  );
};

/**
 * Give the identifiers the shading interaction's response holds, the choices the child picked
 * there, which tell which way the ray runs.
 *
 * @param value The shading interaction's response, as the item's state holds it.
 * @returns Its identifiers, in order; none for a value of another type.
 */
const picksIn = (value: Value): readonly string[] =>
  singlesIn(value).flatMap((member) => Option.toArray(identifierSingles.read(member)));

/**
 * Render a Graphic Gap Match for the child to answer, holding its response in the item's
 * `<Responses>`.
 *
 * The parts:
 *
 * - `plate-graphic-gap-match`, the root, a group named by `naming`, with the author's `data-*` and
 *   `class`;
 * - `plate-prompt`, the prompt, when there is one;
 * - `plate-placement`, the primitive's root, holding the rest;
 * - `plate-placement-bank`, the bank, a chip per gap choice in display order, which stays as a
 *   placeholder once it has no uses left, a choice the candidate hears read aloud standing with its
 *   control in `plate-graphic-gap-match-choice`, and its `plate-placement-slot`, named by the
 *   `bankSlot` label, which puts a placed choice back;
 * - The graphic stage's parts, `plate-graphic`, the region named as the root is, and below it: each
 *   hotspot's `plate-graphic-mark`, its two-tone outline, `data-placed` while the hotspot holds a
 *   choice and `data-focus-visible` while its row's control has keyboard focus, holding a `g` that
 *   is the primitive's `plate-placement-target` for the hotspot, out of the tab order but taking
 *   focus where a tap or a drag places a choice on it, so the page never scrolls to the list, with
 *   `data-over` and `data-refuses` while a drag is over it, around the area's hit shape,
 *   `plate-graphic-area`; and in the stage's pins an arrow beside each hotspot whose author's class
 *   asks for one, `plate-graphic-arrow` ({@link HotspotArrows}), and the choices each hotspot holds
 *   (`#plate/ui/graphic-gap-match/placed.tsx`);
 * - `plate-graphic-gap-match-targets`, the list of hotspots below the image, in document order: each
 *   hotspot a `plate-placement-target`, a group named by the hotspot's name through `aria-label`,
 *   `data-unnamed` where that name is plate's "Area n of count", the author having named the
 *   hotspot nothing, so a theme can hide such a row from the eye and keep it for a screen reader,
 *   so it and its slot are named in the server's markup too, before the primitive reads the page,
 *   showing the name in its `plate-placement-target-label`, hidden from assistive technology since
 *   it repeats the group's name, then, where the candidate hears the hotspot read aloud,
 *   read-aloud's control, which a press places nothing by, then a `plate-placement-chip` per choice
 *   placed there and, unless it holds the one choice it takes, a `plate-placement-slot` that puts
 *   the held choice there, named by the `slot` label with the hotspot's name;
 * - `plate-placement-message`, the latest refusal, as the primitive announced it.
 *
 * Every change goes through the primitive's machine, which refuses a move before any state changes
 * and announces why: a choice with no uses left (`chipUsedUp`), a hotspot full past its
 * `match-max` (`targetFull`), a pair past `max-associations` (`totalReached`), and a pair either
 * side's `match-group` leaves out (`notInGroup`). The response is written whole on every change.
 *
 * @param props The interaction, its response and its labels ({@link GraphicGapMatchProps}).
 * @returns The Graphic Gap Match, its placements bound to the response.
 */
export const GraphicGapMatch = (props: GraphicGapMatchProps) => {
  const {
    caption,
    floor,
    gapChoices,
    hotspots,
    image,
    labels,
    maxAssociations,
    naming,
    plot,
    prompt,
    response,
    root,
    shade,
    size,
    stageNaming,
  } = props;
  const [pairs, set] = useResponse(response, directedPairSingles);
  const [shading] = useResponseValue(shade?.response ?? response);
  const toward = shade === undefined ? undefined : shadeDirectionOf(shade, picksIn(shading));
  const [focused, setFocused] = useState<string>();
  const board = useMemo(
    () => boardOf(gapChoices, hotspots, maxAssociations),
    [gapChoices, hotspots, maxAssociations],
  );
  const choices = useMemo(
    () => new Map(gapChoices.map((choice) => [choice.identifier, choice])),
    [gapChoices],
  );
  const placements = useMemo(() => placementsOf(pairs), [pairs]);
  const placed = new Set(placements.map(({ target }) => target));

  /**
   * Show a row's focus on its area while the control that took it shows a keyboard focus.
   *
   * @param identifier The row's hotspot.
   * @param event The focus that entered the row.
   */
  const focusRow = (identifier: string, event: FocusEvent) => {
    setFocused(event.target.matches(":focus-visible") ? identifier : undefined);
  };

  /**
   * Stop showing a row's focus on its area once focus leaves its control.
   *
   * @param identifier The row's hotspot.
   */
  const blurRow = (identifier: string) => {
    setFocused((shown) => (shown === identifier ? undefined : shown));
  };

  return (
    <div {...naming} {...root} data-slot="plate-graphic-gap-match" role="group">
      <PromptPart prompt={prompt} />
      <PlacementRoot
        board={board}
        labels={labels}
        placements={placements}
        onPlacementsChange={(next: Pairs) => {
          set(directedPairsOf(next));
        }}
      >
        <PlacementBank caption={caption}>
          {gapChoices.map((choice) =>
            spokenBeside(
              <PlacementChip
                key={choice.identifier}
                aria-label={choice.label}
                value={choice.identifier}
              >
                {choice.content}
              </PlacementChip>,
              choice,
              { key: choice.identifier, slot: "plate-graphic-gap-match-choice" },
            ),
          )}
          <PlacementSlot />
        </PlacementBank>
        <GraphicStage
          labels={labels}
          marks={
            <StagePlotMarks
              choices={gapChoices}
              hotspots={hotspots}
              placements={placements}
              plot={plot}
              shade={toward}
            />
          }
          pins={
            <>
              <StageArrows hotspots={hotspots} />
              <StagePlotPins
                choices={gapChoices}
                hotspots={hotspots}
                placements={placements}
                plot={plot}
                shade={toward}
              />
              <StagePlaced placed={placedOf(hotspots, choices, placements)} plot={plot} />
            </>
          }
          naming={stageNaming}
          size={size}
          targets={{
            areas: hotspots,
            floor,
            kind: "areas",
            renderArea: (area, drawing) => (
              <GraphicMark
                data-focus-visible={flag(focused === area.identifier)}
                data-placed={flag(placed.has(area.identifier))}
                drawing={drawing}
              >
                <PlacementTarget
                  name={{ by: "aria-label", text: area.label }}
                  render={<g />}
                  spot={{ id: area.identifier, kind: "target" }}
                  tabIndex={-1}
                >
                  <DrawnArea drawing={drawing} />
                </PlacementTarget>
              </GraphicMark>
            ),
            selected: [],
          }}
        >
          {image}
        </GraphicStage>
        <div data-slot="plate-graphic-gap-match-targets">
          {hotspots.map((hotspot) => (
            <PlacementTarget
              key={hotspot.identifier}
              data-unnamed={flag(hotspot.unnamed)}
              name={{ by: "aria-label", text: hotspot.label }}
              spot={{ id: hotspot.identifier, kind: "target" }}
              onBlur={() => {
                blurRow(hotspot.identifier);
              }}
              onFocus={(event) => {
                focusRow(hotspot.identifier, event);
              }}
            >
              {({ chips }) => (
                <>
                  <PlacementTargetLabel aria-hidden="true">{hotspot.label}</PlacementTargetLabel>
                  {hotspot.readAloud}
                  {chips.map((chip, index) => (
                    <PlacementChip
                      key={`${chip} ${String(index)}`}
                      aria-label={choices.get(chip)?.label}
                      value={chip}
                    >
                      {choices.get(chip)?.content}
                    </PlacementChip>
                  ))}
                  {isOne(hotspot.matchMax) && chips.length > 0 ? null : <PlacementSlot />}
                </>
              )}
            </PlacementTarget>
          ))}
        </div>
        <PlacementMessage />
      </PlacementRoot>
    </div>
  );
};
