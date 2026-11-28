/**
 * Test support: block-count growth checks, which tell a computation that grows linearly with its
 * input from one that grows quadratically, by how many more blocks of JavaScript it runs on
 * `growthFactor` (`@qti-pie/crust/test/growth.ts`) times the input. {@link blockGrowth} counts the
 * blocks of JavaScript one run of it takes, through V8's block coverage (crust's `blocksOf`), a
 * number that is the same on every run and under any load. Block coverage counts no step a builtin
 * takes inside itself, such as bigint arithmetic or the regex engine, so a computation whose growth
 * lives inside one is timed by crust's `growthRatio` instead, in thread CPU time.
 *
 * @module
 */
import { fileURLToPath } from "node:url";
import { blocksOf } from "@qti-pie/crust/test/blocks.ts";
import { growthFactor } from "@qti-pie/crust/test/growth.ts";
import { Effect } from "effect";
import type { SubjectName } from "#plate/test/counted.ts";

/**
 * The ratio of blocks that tells linear growth from quadratic: the geometric mean of the ratios
 * the two read on {@link growthFactor} times the input, `growthFactor` and `growthFactor ** 2`,
 * which is `growthFactor ** 1.5`, about 22.6. A ratio `r` grows the work by about the power
 * `log(r) / log(growthFactor)` of the input, and below this limit that power is nearer 1 than 2. A
 * block count is exact, so the limit needs no margin for noise: a linear computation's fixed work
 * only lowers its ratio below `growthFactor`, and a quadratic one's ratio nears `growthFactor ** 2`
 * as its input grows.
 */
export const blockGrowthLimit = Math.sqrt(growthFactor * growthFactor ** 2);

/**
 * Plate's counting process, `#plate/test/blocks.ts`.
 */
const blocksScript = fileURLToPath(new URL("blocks.ts", import.meta.url));

/**
 * Measure how a computation's blocks of JavaScript grow with its input: count the blocks one run
 * of a subject (`#plate/test/counted.ts`) takes on `fewer` parts and on {@link growthFactor} times
 * as many, in plate's counting process (crust's `blocksOf`). The count is exact, so one run of each
 * size tells the growth.
 *
 * @param subject The subject: the computation and the input it builds.
 * @param fewer How many parts the smaller input holds.
 * @returns How many times as many blocks the run on the larger input took as the run on the
 *   smaller.
 */
export const blockGrowth = (subject: SubjectName, fewer: number): Effect.Effect<number> =>
  Effect.map(
    blocksOf(blocksScript, subject, [fewer, fewer * growthFactor]),
    // Two sizes give two counts; a missing one reads NaN, which every comparison a check makes fails.
    (counts) => (counts[1] ?? Number.NaN) / (counts[0] ?? Number.NaN),
  );
