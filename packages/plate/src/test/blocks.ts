/**
 * Plate's counting process: crust's block count (`countBlocks`, `@qti-pie/crust/test/blocks.ts`)
 * over plate's subjects (`#plate/test/counted.ts`), which `blockGrowth` (`#plate/test/growth.ts`)
 * runs on a subject's two sizes.
 *
 * @module
 */
import { countBlocks } from "@qti-pie/crust/test/blocks.ts";
import { subjectNames, subjects } from "#plate/test/counted.ts";

await countBlocks(subjectNames, subjects);
