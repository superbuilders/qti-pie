/**
 * A Position Object stage's placed copies as its island holds them: each interaction's points, the
 * places on the stage its object's centre point lands on, each a whole pixel of the stage image
 * (`Pixel` in `#plate/ui/graphic/pixels.ts`), one `point` value of its response, in the order the
 * copies were placed. Pure, and safe to import on the server and the client.
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/info/index.html#Root_PositionObjectInteraction
 */
import type { Pixel } from "#plate/ui/graphic/pixels.ts";

/**
 * The placed copies of every interaction of a stage, by the identifier of the response each binds,
 * each interaction's points in the order its copies were placed.
 */
export type Placements = ReadonlyMap<string, readonly Pixel[]>;

/**
 * Replace one response's points among a stage's placements, keeping every other response's points
 * as they are.
 *
 * @param placements Every interaction's placed copies.
 * @param response The identifier of the response whose points change.
 * @param points The response's points now.
 * @returns The placements.
 */
export const withPoints = (
  placements: Placements,
  response: string,
  points: readonly Pixel[],
): Placements => new Map([...placements, [response, points]]);
