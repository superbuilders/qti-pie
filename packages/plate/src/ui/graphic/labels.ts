/**
 * The words the image stage says: the hint that describes its region while it scrolls. Its region's
 * name of last resort, the catalog's word for a picture, the server resolves with the rest of its
 * name (`stageNameOf` in `#plate/ui/item/interactions/labels.ts`). The server fills them from
 * plate's message catalog (`labelsOf`) and an island passes them to its stage as plain strings, so
 * no wording ships in the client's code.
 *
 * @module
 */
import type { LabelKeys, Labels } from "#plate/ui/item/interactions/labels.ts";

/**
 * The catalog's message for every text the image stage writes for the child, which each graphic
 * kind's own record spreads.
 */
export const graphicKeys = {
  /**
   * The description of the stage's region while it scrolls across: its container is narrower
   * than the width its targets need, so the child scrolls it to see the whole image.
   */
  scroll: "graphicScroll",
} as const satisfies LabelKeys<"scroll">;

/**
 * Every text the image stage writes for the child, as the server filled it.
 */
export type GraphicLabels = Labels<typeof graphicKeys>;
