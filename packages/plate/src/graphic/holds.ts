/**
 * Whether an area's figure, in the image's pixels, holds a point, its boundary included (reading
 * `area-mapping`): the graphic islands' hit test (`#plate/graphic/geometry.ts`), the test the QTI
 * database's scoring states too.
 *
 * Every test is decided exactly, at any size: a `rect` only compares floats, and a `circle`, an
 * `ellipse` and a `poly` compute on exact integers ({@link onIntegers}), so no test rounds or
 * overflows. A page loads it through the hit test, so it takes nothing from `effect`, as qti-pie's
 * lint holds a client module to.
 *
 * @module
 * @see https://html.spec.whatwg.org/multipage/image-maps.html#image-map-processing-model
 */

/**
 * A point in the image's pixels.
 */
interface Point {
  readonly x: number;
  readonly y: number;
}

/**
 * A finite float as an integer over a power of two: `[integer, bits]` is `integer / 2^bits`.
 */
type Dyadic = readonly [bigint, number];

/**
 * Give a finite float exactly as an integer over a power of two, by doubling it until it is an
 * integer: 0 doublings for an integer, at most 1074 (the smallest subnormal). Doubling a float that
 * is not an integer is exact, since it is below 2^52 and cannot overflow.
 *
 * @param value The finite float.
 * @returns The integer and the number of doublings.
 */
const dyadicOf = (value: number): Dyadic => {
  let scaled = value;
  let bits = 0;
  while (!Number.isInteger(scaled)) {
    scaled *= 2;
    bits += 1;
  }

  return [BigInt(scaled), bits];
};

/**
 * Decide a test on exact integers: every number it reads, each multiplied by one power of two, the
 * least that makes all of them integers (1 when they are, as QTI's pixel coordinates always are:
 * `coords` are digits and a point is two integers). Each test below is homogeneous, its two sides
 * of one degree in the numbers, so multiplying every number by one positive factor keeps its
 * answer, and the integer arithmetic then decides it exactly at any size.
 *
 * A number that is not finite holds no point. None reaches here: a `coords` beyond the largest
 * float reads as that float, and `toFloat` clamps a point's coordinate.
 *
 * @param numbers Every number the test reads, the figure's and the point's.
 * @param test The test, given each number's integer, `exact`, which it reads of those numbers
 *   alone.
 * @returns The test's answer.
 */
const onIntegers = (
  numbers: readonly number[],
  test: (exact: (value: number) => bigint) => boolean,
): boolean => {
  if (!numbers.every(Number.isFinite)) {
    return false;
  }

  let scale = 0;
  for (const value of numbers) {
    scale = Math.max(scale, dyadicOf(value)[1]);
  }

  return test((value) => {
    const [integer, bits] = dyadicOf(value);

    return integer * 2n ** BigInt(scale - bits);
  });
};

/**
 * Report whether an integer lies between two ends, in either order, the ends included.
 *
 * @param value The integer.
 * @param end One end.
 * @param otherEnd The other end.
 * @returns Whether `value` is between them.
 */
const between = (value: bigint, end: bigint, otherEnd: bigint): boolean =>
  end <= otherEnd ? end <= value && value <= otherEnd : otherEnd <= value && value <= end;

/**
 * Report whether a point lies on the segment between two vertices, its ends included: on their line
 * (their cross-product is 0) and within their box.
 *
 * @param x The point's x coordinate.
 * @param y The point's y coordinate.
 * @param from One end, as `[x, y]`.
 * @param to The other end.
 * @returns Whether the point is on the segment.
 */
const onSegment = (
  x: bigint,
  y: bigint,
  from: readonly [bigint, bigint],
  to: readonly [bigint, bigint],
): boolean => {
  const [x1, y1] = from;
  const [x2, y2] = to;

  return (x2 - x1) * (y - y1) === (y2 - y1) * (x - x1) && between(x, x1, x2) && between(y, y1, y2);
};

/**
 * Report whether a polygon of integer vertices holds an integer point: on an edge, or inside by the
 * even-odd rule, as HTML's polygon area is. The last vertex joins the first, so a polygon that is
 * not closed is closed.
 *
 * An edge that spans the point's y crosses the ray to the point's right when the point is left of
 * the edge, `x - x1 < (x2 - x1)(y - y1) / (y2 - y1)`; multiplied through by `y2 - y1`, whose sign
 * turns the comparison, that is the sign of one cross-product, so nothing divides.
 *
 * @param vertices The polygon's vertices, in order.
 * @param x The point's x coordinate.
 * @param y The point's y coordinate.
 * @returns Whether the polygon holds the point.
 * @see https://html.spec.whatwg.org/multipage/image-maps.html#attr-area-shape-poly
 */
const evenOddHolds = (
  vertices: readonly (readonly [bigint, bigint])[],
  x: bigint,
  y: bigint,
): boolean => {
  let inside = false;
  for (const [index, to] of vertices.entries()) {
    const from = vertices.at(index - 1) ?? to;
    if (onSegment(x, y, from, to)) {
      return true;
    }

    const [x1, y1] = from;
    const [x2, y2] = to;
    if (y1 > y !== y2 > y) {
      const left = (x2 - x1) * (y - y1) - (x - x1) * (y2 - y1);
      if (y2 > y1 ? left > 0n : left < 0n) {
        inside = !inside;
      }
    }
  }

  return inside;
};

/**
 * Report whether a `rect` holds a point: between its edges, each included.
 *
 * @param box The rect's edges, ordered: `left` at most `right`, `top` at most `bottom`.
 * @param point The point.
 * @returns Whether the rect holds the point.
 */
export const rectHolds = (
  box: {
    readonly bottom: number;
    readonly left: number;
    readonly right: number;
    readonly top: number;
  },
  point: Point,
): boolean =>
  box.left <= point.x && point.x <= box.right && box.top <= point.y && point.y <= box.bottom;

/**
 * Report whether a `circle` holds a point: (x - cx)² + (y - cy)² <= r².
 *
 * @param circle The circle's centre and radius.
 * @param point The point.
 * @returns Whether the circle holds the point.
 */
export const circleHolds = (
  circle: { readonly cx: number; readonly cy: number; readonly r: number },
  point: Point,
): boolean =>
  onIntegers(
    [circle.cx, circle.cy, circle.r, point.x, point.y],
    (exact) =>
      (exact(point.x) - exact(circle.cx)) ** 2n + (exact(point.y) - exact(circle.cy)) ** 2n <=
      exact(circle.r) ** 2n,
  );

/**
 * Report whether an `ellipse` holds a point: (dx / rx)² + (dy / ry)² <= 1, multiplied through by
 * (rx · ry)² so nothing divides, since in floats (12 / 13)² + (5 / 13)² is 1.0000000000000002,
 * though 12,5 is on the boundary.
 *
 * @param ellipse The ellipse's centre and its radii, across and down.
 * @param point The point.
 * @returns Whether the ellipse holds the point.
 */
export const ellipseHolds = (
  ellipse: { readonly cx: number; readonly cy: number; readonly rx: number; readonly ry: number },
  point: Point,
): boolean =>
  onIntegers([ellipse.cx, ellipse.cy, ellipse.rx, ellipse.ry, point.x, point.y], (exact) => {
    const across = exact(ellipse.rx);
    const down = exact(ellipse.ry);

    return (
      ((exact(point.x) - exact(ellipse.cx)) * down) ** 2n +
        ((exact(point.y) - exact(ellipse.cy)) * across) ** 2n <=
      (across * down) ** 2n
    );
  });

/**
 * Report whether a `poly` holds a point: on an edge, or inside by the even-odd rule
 * ({@link evenOddHolds}).
 *
 * @param vertices The polygon's vertices, in order.
 * @param point The point.
 * @returns Whether the polygon holds the point.
 */
export const polygonHolds = (
  vertices: readonly (readonly [number, number])[],
  point: Point,
): boolean =>
  onIntegers([...vertices.flat(), point.x, point.y], (exact) =>
    evenOddHolds(
      vertices.map(([x, y]) => [exact(x), exact(y)] as const),
      exact(point.x),
      exact(point.y),
    ),
  );
