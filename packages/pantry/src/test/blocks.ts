/**
 * Pantry's counting process: crust's block count (`countBlocks`, `@qti-pie/crust/test/blocks.ts`)
 * over pantry's subjects (`#pantry/test/counted.ts`), which the work budgets
 * (`#pantry/import/work.test.ts`) run.
 *
 * @module
 */
import { countBlocks } from "@qti-pie/crust/test/blocks.ts";
import { subjectNames, subjects } from "#pantry/test/counted.ts";

await countBlocks(subjectNames, subjects);
