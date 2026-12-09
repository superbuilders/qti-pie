/**
 * The one least-squares fit the planning budget reads: a line of `y` on `x`, which the growth
 * verdict fits in log pages on log size (#plan-budget/growth.ts) and the ceiling's calibration in
 * log CPU on log memory (#plan-budget/calibrate.ts).
 *
 * @module
 */
import { Array as Arr, Option } from "effect";

/**
 * One point of a fit.
 */
interface Point {
  readonly x: number;
  readonly y: number;
}

/**
 * A fitted line: its slope and intercept, and each point's residual, its `y` less the line's, in
 * the points' order.
 */
interface Line {
  readonly intercept: number;
  readonly residuals: Arr.NonEmptyReadonlyArray<number>;
  readonly slope: number;
}

/**
 * The mean of some values.
 *
 * @param values - The values.
 * @returns Their mean.
 */
const meanOf = (values: Arr.NonEmptyReadonlyArray<number>): number =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

/**
 * The least-squares line of `y` on `x` through some points.
 *
 * @param points - The points.
 * @returns The line; none where the points hold fewer than two distinct `x`, through which no one
 *   line is the least.
 */
export const lineOf = (points: readonly Point[]): Option.Option<Line> => {
  if (!Arr.isReadonlyArrayNonEmpty(points)) {
    return Option.none();
  }

  const meanX = meanOf(Arr.map(points, ({ x }) => x));
  const meanY = meanOf(Arr.map(points, ({ y }) => y));
  const sxx = points.reduce((sum, { x }) => sum + (x - meanX) ** 2, 0);
  const sxy = points.reduce((sum, { x, y }) => sum + (x - meanX) * (y - meanY), 0);

  if (sxx === 0) {
    return Option.none();
  }

  const slope = sxy / sxx;
  const intercept = meanY - slope * meanX;

  return Option.some({
    intercept,
    residuals: Arr.map(points, ({ x, y }) => y - (intercept + slope * x)),
    slope,
  });
};
