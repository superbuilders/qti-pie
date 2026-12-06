"use client";

/**
 * The Hotspot interaction's client island (`qti-hotspot-interaction`): the child picks one or more
 * areas of the author's image, by a tap on the image or, by keyboard or screen reader, from a
 * labelled list of its areas, out of sight wherever the image's areas are drawn, and the picks are
 * the response's identifiers.
 *
 * Two inputs reach one response. On the image, the graphic stage (`#plate/ui/graphic/stage.tsx`)
 * draws each area over the picture and takes a tap as the area it falls in, as scoring's
 * `areaHolds` reads it: where areas overlap the first listed holds the point (QTI 3.0 information
 * model 5.68.6), a `default` area only what no other area holds, and the boundary is the area's
 * own. Below the image, the same areas are the options of a picks group
 * (`#plate/ui/picks/picks-group.tsx`), a radio group or checkboxes, one row per area named by its
 * `hotspot-label`: the path a keyboard and a screen reader use, hidden from the eye wherever the
 * stage draws the areas, so there the areas on the image are the one control a child sees (the
 * base sheet). The list shows while a row's read-aloud control has keyboard focus, so the focused
 * control is seen, and while the image's size is unknown: where the author did not write both its
 * `width` and `height` the stage draws no area until it has measured the image on the client, and
 * never over an image that loads nothing. A tap on the image presses the area's option and the
 * group's one refusal, and a tap on a picked area takes it back (`pressedOf` in
 * `#plate/interactions/picks.ts`), the one pick as one of several, where a radio row, as ARIA's
 * radio group has it, never clears its one checked row.
 *
 * Read-only, as a host's review or a completed attempt shows it, the island draws the response and
 * changes nothing: the stage takes no press and draws no area's hit shape, so no area shows a
 * pointer's cursor or the ring a hovering pointer draws, and the group's rows stay focusable and
 * read as they stand while no press or key changes one.
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/info/index.html#Data_HotspotInteraction
 */
import { useState } from "react";
import type { ReactNode } from "react";
import type { AuthoredSize } from "#plate/interactions/image-size.ts";
import type { Declared } from "#plate/model/values.ts";
import { flag } from "#plate/ui/attributes.ts";
import type { Authored, NameAttributes, Named } from "#plate/ui/attributes.ts";
import { DrawnArea, GraphicMark } from "#plate/ui/graphic/drawn.tsx";
import { GraphicStage } from "#plate/ui/graphic/stage.tsx";
import type { StageArea } from "#plate/ui/graphic/stage.tsx";
import type { HotspotLabels } from "#plate/ui/hotspot/labels.ts";
import { PickOption, PicksGroup, usePicks } from "#plate/ui/picks/picks-group.tsx";
import type { Picks } from "#plate/interactions/picks.ts";
import { PromptPart } from "#plate/ui/prompt.tsx";
import type { Prompt } from "#plate/ui/prompt.tsx";
import { spokenBeside } from "#plate/ui/read-aloud/spoken.tsx";
import type { Spoken } from "#plate/ui/read-aloud/spoken.tsx";

/**
 * One hotspot as the island takes it: its area, its geometry and `coords` as written, in the
 * image's pixels or as percentages of the image, which the stage resolves once it knows the image's
 * size; its identifier, which a pick writes; its name in the list; and its read-aloud, which stands
 * beside its row.
 */
export interface HotspotArea extends StageArea, Spoken {
  /**
   * The hotspot's name, which its row shows and its control is named by: the author's
   * `hotspot-label` where it is written and not blank, else "Area n of count", its place among the
   * hotspots in document order (5.67.6; WCAG 1.1.1).
   */
  readonly label: string;
}

/**
 * What the server gives a Hotspot's island, as QTI's `qti-hotspot-interaction` and plate's
 * presentation of it say: what the author wrote on it (`Authored`), its list's name always given,
 * plate's own where the author named it by nothing.
 *
 * @see https://www.imsglobal.org/spec/qti/v3p0/info/index.html#Data_HotspotInteraction
 */
export interface HotspotProps extends Authored<Named> {
  /**
   * The hotspots in document order, the order QTI gives them priority in where their areas overlap
   * and the order the list shows them in: a Hotspot never shuffles. A `default` hotspot, which
   * QTI's structure rules keep last, holds whatever no other area does.
   */
  readonly hotspots: readonly HotspotArea[];
  /**
   * The author's image, its `img`, `picture` or `object`, as the server rendered it, its URL
   * resolved and its alternative text kept.
   */
  readonly image: ReactNode;
  readonly labels: HotspotLabels;
  /**
   * The response the island writes, as its declaration types it: an `identifier` response of
   * `single` or `multiple` cardinality.
   */
  readonly response: Declared<"identifier", "multiple" | "single">;
  /**
   * How many hotspots the child picks, which the server reads from the bound response's cardinality
   * and `max-choices` (5.68.2), as it reads a Choice's (`picksOf` in
   * `#plate/interactions/picks.ts`): a pick on the image or in the list replaces the last for
   * `one`, a tap on a picked area takes it back for every kind, and a press on a row's checkbox
   * takes it back where the child picks several. The response is a bag, which reads no order.
   *
   * `min-choices` is not a prop: it decides whether a submitted response is valid (5.68.1), which
   * the server judges, and a child is never stopped short of it.
   */
  readonly picks: Picks;
  /**
   * The `qti-prompt`, server-rendered; none where the interaction has none.
   */
  readonly prompt: Prompt | undefined;
  /**
   * Whether the island only shows the response, as a host's review or a completed attempt does: no
   * press on the image or key in the list changes it. Plate's own shell renders a review with no
   * island, so it answers with one that is not read-only.
   */
  readonly readOnly: boolean;
  /**
   * The `width` and `height` the author wrote on the image, the pixel space its areas' coordinates
   * are in; where one or both are absent the stage takes the image's natural size once it loads.
   */
  readonly size: AuthoredSize;
  /**
   * What names the stage's region, as the author named the interaction; the image's own name, then
   * the catalog's word for a picture, name it where this names it by nothing.
   */
  readonly stageNaming: NameAttributes;
}

/**
 * Render the Hotspot's stage inside its picks group, the areas over the image, each picked one
 * selected, each the host has eliminated veiled (`data-eliminated`), and the one whose row has
 * keyboard focus so shown, and press the option of the area a tap falls in; a tap that falls in no
 * area, or on the image before its size is known, presses nothing, and the picks group refuses a
 * tap on an eliminated one.
 *
 * @param props.focused The hotspot whose row's control has keyboard focus, none while no row's
 *   does.
 * @param props.hotspots The hotspots, in document order.
 * @param props.image The author's image, as the server rendered it.
 * @param props.labels The stage's words.
 * @param props.naming What names the stage's region.
 * @param props.readOnly Whether the stage only shows the picks: it takes no press, and draws no
 *   area's hit shape, so no area takes a pointer.
 * @param props.size The size the author wrote on the image.
 * @returns The stage.
 */
const HotspotStage = (props: {
  readonly focused: string | undefined;
  readonly hotspots: readonly HotspotArea[];
  readonly image: ReactNode;
  readonly labels: HotspotLabels;
  readonly naming: NameAttributes;
  readonly readOnly: boolean;
  readonly size: AuthoredSize;
}) => {
  const { focused, hotspots, image, labels, naming, readOnly, size } = props;
  const { eliminated, picked, press } = usePicks();

  return (
    <GraphicStage
      labels={labels}
      naming={naming}
      {...(readOnly
        ? {}
        : {
            onPress: (tap) => {
              if (tap.identifier !== undefined) {
                press(tap.identifier);
              }
            },
          })}
      size={size}
      targets={{
        areas: hotspots,
        floor: "enhanced",
        kind: "areas",
        renderArea: (area, drawing) => (
          <GraphicMark
            area={area}
            data-eliminated={flag(eliminated.identifiers.has(area.identifier))}
            data-focus-visible={flag(focused === area.identifier)}
            data-selected={flag(picked.has(area.identifier))}
            drawing={drawing}
          >
            {readOnly ? null : <DrawnArea area={area} drawing={drawing} />}
          </GraphicMark>
        ),
        selected: [...picked],
      }}
    >
      {image}
    </GraphicStage>
  );
};

/**
 * Render a Hotspot for the child to answer, holding its response in the item's `<Responses>`.
 *
 * The parts:
 *
 * - `plate-hotspot`, the root, with the author's `data-*` and `class`, and `data-full` while
 *   checkboxes with a limit hold `max-choices` identifiers;
 * - `plate-prompt`, the prompt, which names the stage's region and the list where it names something;
 * - The graphic stage's parts, `plate-graphic` and below it, its region named by `stageNaming`, each
 *   area's `plate-graphic-mark` with `data-selected` and a check while it is picked, with
 *   `data-eliminated` while the host has eliminated it, which the stylesheet veils on the image as
 *   it fades the row, and with `data-focus-visible` while its row's control has keyboard focus, so
 *   a sighted keyboard user sees which area the row means;
 * - UI SDK's `radio-group` or `checkbox-group`, named by `naming`;
 * - `plate-hotspot-option`, one `label` per hotspot, with `data-selected` while it is picked. It
 *   wraps the UI SDK `radio` or `checkbox` button and the hotspot's name, so a press anywhere on it
 *   presses the control, and the stylesheet gives it the K–3 minimum height of 64 px;
 * - `plate-hotspot-label`, the hotspot's name;
 * - `plate-hotspot-row`, a hotspot the candidate hears read aloud: its `plate-hotspot-option`, then
 *   read-aloud's control, outside the `label`, so a press on it picks nothing;
 * - `plate-hotspot-limit`, the `limit` label, shown from a refused pick until the next accepted one.
 *
 * A pick past `max-choices`, from the image or the list, is refused by the picks group before the
 * response changes, then announced assertively and shown; every row and area stays live, so the
 * child can always take one back. Read-only, it takes no pick at all.
 *
 * @param props The interaction, its response and its labels ({@link HotspotProps}).
 * @returns The Hotspot, its image and its list bound to the response.
 */
export const Hotspot = (props: HotspotProps) => {
  const {
    hotspots,
    image,
    labels,
    naming,
    picks,
    prompt,
    readOnly,
    response,
    root,
    size,
    stageNaming,
  } = props;
  const [focused, setFocused] = useState<string>();

  return (
    <PicksGroup
      before={
        <>
          <PromptPart prompt={prompt} />
          <HotspotStage
            focused={focused}
            hotspots={hotspots}
            image={image}
            labels={labels}
            naming={stageNaming}
            readOnly={readOnly}
            size={size}
          />
        </>
      }
      eliminated={labels.eliminated}
      limit={labels.limit}
      naming={naming}
      picks={picks}
      readOnly={readOnly}
      response={response}
      root={{ ...root, "data-slot": "plate-hotspot" }}
    >
      {hotspots.map((hotspot) =>
        spokenBeside(
          <PickOption
            key={hotspot.identifier}
            identifier={hotspot.identifier}
            label={undefined}
            slot="plate-hotspot-option"
            onBlur={() => {
              setFocused(undefined);
            }}
            onFocus={(event) => {
              setFocused(event.target.matches(":focus-visible") ? hotspot.identifier : undefined);
            }}
          >
            <span data-slot="plate-hotspot-label">{hotspot.label}</span>
          </PickOption>,
          hotspot,
          { key: hotspot.identifier, slot: "plate-hotspot-row" },
        ),
      )}
    </PicksGroup>
  );
};
