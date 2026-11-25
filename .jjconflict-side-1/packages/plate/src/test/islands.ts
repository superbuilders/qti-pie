/**
 * Every island of plate's, for a harness that walks a server render: each `"use client"` module,
 * whole, under its path below `src/`, the very module the server shell loads, so each export is the
 * value the shell's elements carry as their type. A page loads an island's code, so no product
 * module imports this one, which would load all of them; and it holds every client module, every
 * export with it. Both hold by the root's module-graph suite (`tools/module-graph.test.ts`).
 *
 * @module
 */
import * as associate from "#plate/ui/associate/associate.tsx";
import * as choice from "#plate/ui/choice/choice.tsx";
import * as endAttempt from "#plate/ui/end-attempt/end-attempt.tsx";
import * as extendedText from "#plate/ui/extended-text/extended-text.tsx";
import * as gapMatch from "#plate/ui/gap-match/gap-match.tsx";
import * as graphicAssociate from "#plate/ui/graphic-associate/graphic-associate.tsx";
import * as graphicGapMatch from "#plate/ui/graphic-gap-match/graphic-gap-match.tsx";
import * as graphicOrder from "#plate/ui/graphic-order/graphic-order.tsx";
import * as graphicStage from "#plate/ui/graphic/stage.tsx";
import * as hotspot from "#plate/ui/hotspot/hotspot.tsx";
import * as hottext from "#plate/ui/hottext/hottext.tsx";
import * as inlineChoice from "#plate/ui/inline-choice/inline-choice.tsx";
import * as match from "#plate/ui/match/match.tsx";
import * as matchTable from "#plate/ui/match/table.tsx";
import * as media from "#plate/ui/media/media.tsx";
import * as order from "#plate/ui/order/order.tsx";
import * as passagesPassageTabs from "#plate/ui/passages/passage-tabs.tsx";
import * as picksEliminated from "#plate/ui/picks/eliminated.tsx";
import * as picksPicksGroup from "#plate/ui/picks/picks-group.tsx";
import * as placementBoxes from "#plate/ui/placement/boxes.tsx";
import * as placementParts from "#plate/ui/placement/parts.tsx";
import * as portableCustomFailures from "#plate/ui/portable-custom/failures.tsx";
import * as portableCustom from "#plate/ui/portable-custom/portable-custom.tsx";
import * as positionObject from "#plate/ui/position-object/position-object.tsx";
import * as presenceBeacon from "#plate/ui/presence/beacon.ts";
import * as readAloud from "#plate/ui/read-aloud/read-aloud.tsx";
import * as readAloudSession from "#plate/ui/read-aloud/session.tsx";
import * as responses from "#plate/ui/responses.tsx";
import * as selectPoint from "#plate/ui/select-point/select-point.tsx";
import * as slider from "#plate/ui/slider/slider.tsx";
import * as textEntryMathEntry from "#plate/ui/text-entry/math-entry.tsx";
import * as textEntry from "#plate/ui/text-entry/text-entry.tsx";

/**
 * Each client module's exports, by the module's path below `src/`.
 */
export const islands = {
  "ui/associate/associate.tsx": associate,
  "ui/choice/choice.tsx": choice,
  "ui/end-attempt/end-attempt.tsx": endAttempt,
  "ui/extended-text/extended-text.tsx": extendedText,
  "ui/gap-match/gap-match.tsx": gapMatch,
  "ui/graphic-associate/graphic-associate.tsx": graphicAssociate,
  "ui/graphic-gap-match/graphic-gap-match.tsx": graphicGapMatch,
  "ui/graphic-order/graphic-order.tsx": graphicOrder,
  "ui/graphic/stage.tsx": graphicStage,
  "ui/hotspot/hotspot.tsx": hotspot,
  "ui/hottext/hottext.tsx": hottext,
  "ui/inline-choice/inline-choice.tsx": inlineChoice,
  "ui/match/match.tsx": match,
  "ui/match/table.tsx": matchTable,
  "ui/media/media.tsx": media,
  "ui/order/order.tsx": order,
  "ui/passages/passage-tabs.tsx": passagesPassageTabs,
  "ui/picks/eliminated.tsx": picksEliminated,
  "ui/picks/picks-group.tsx": picksPicksGroup,
  "ui/placement/boxes.tsx": placementBoxes,
  "ui/placement/parts.tsx": placementParts,
  "ui/portable-custom/failures.tsx": portableCustomFailures,
  "ui/portable-custom/portable-custom.tsx": portableCustom,
  "ui/position-object/position-object.tsx": positionObject,
  "ui/presence/beacon.ts": presenceBeacon,
  "ui/read-aloud/read-aloud.tsx": readAloud,
  "ui/read-aloud/session.tsx": readAloudSession,
  "ui/responses.tsx": responses,
  "ui/select-point/select-point.tsx": selectPoint,
  "ui/slider/slider.tsx": slider,
  "ui/text-entry/math-entry.tsx": textEntryMathEntry,
  "ui/text-entry/text-entry.tsx": textEntry,
} as const;
