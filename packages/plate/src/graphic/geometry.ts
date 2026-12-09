/**
 * The area geometry every graphic interaction shares: hotspot, graphic gap match, graphic order and
 * graphic associate draw their areas with it, place their badges and chips with it, and say which
 * area a point falls in with it. Pure, and safe to import on the server and the client.
 *
 * An area is its shape, QTI's `shape` and `coords` (QTI 3.0 information model 7.9, Coords, and
 * 8.29, ShapeEnum), as the core reads them once (`shapeOf` in `#plate/interactions/area.ts`),
 * undefined for coordinates that hold no point, and it is drawn in the image's own pixels, the
 * space the stage's overlay draws in. A coordinate written with `%` is a percentage of the image:
 * an x coordinate of its width, a y coordinate of its height, an `ellipse`'s radii each on its own
 * axis, and a `circle`'s radius of the smaller of the two, since "When the radius value is a
 * percentage value, user agents should calculate the final radius value based on the associated
 * object's width and height. The radius should be the smaller value of the two" (7.9; spec-readings
 * reading `circle-percentage-radius`).
 *
 * Which points an area holds is the exact test of `#plate/graphic/holds.ts`, the test the QTI
 * database's scoring states too, its boundary included (reading `area-mapping`). Where areas
 * overlap, the one listed first holds the point, since "If hotspots overlap then those listed
 * first hide overlapping hotspots that appear later" (5.67), and a `default` area holds only what
 * no other area holds, wherever it is listed.
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/info#Derived_Coords
 */
import { Array as Arr, Option } from "effect";
import { circleHolds, ellipseHolds, polygonHolds, rectHolds } from "#plate/graphic/holds.ts";
import type { AreaCoordinate, AreaPoint, AreaShape } from "#plate/interactions/area.ts";
import type { ImageSize } from "#plate/interactions/image-size.ts";

/**
 * A point in an image's own pixels.
 */
export interface ImagePoint {
  readonly x: number;
  readonly y: number;
}

/**
 * One area of a graphic interaction, as its island holds it: its shape, undefined where its
 * coordinates hold no point, an area nothing draws and no point falls in. An island's props are
 * plain data, so the shape the core reads as an `Option` arrives as the shape or undefined
 * (`spokenAreasOf` in `#plate/ui/item/interactions/areas.ts`).
 */
export interface GraphicArea {
  readonly shape: AreaShape | undefined;
}

/**
 * A box in the image's pixels: its left, top, right and bottom edges, `left` at most `right` and
 * `top` at most `bottom`.
 */
export interface Box {
  readonly bottom: number;
  readonly left: number;
  readonly right: number;
  readonly top: number;
}

/**
 * A polygon's vertex, in the image's pixels.
 */
type Vertex = readonly [x: number, y: number];

/**
 * An area's shape in the image's pixels, as the overlay draws it and the hit test reads it, by its
 * QTI `shape`: a `circle`, an `ellipse`, a `poly` from its vertices, which its drawing fills by the
 * even-odd rule as HTML's polygon area is (SVG's own default, `nonzero`, would fill the inner star
 * of a pentagram that the area leaves out), a `rect` by its box, its corners ordered, and a
 * `default` area by the box of the whole image.
 *
 * Every drawing holds a point, as the shape it is drawn from does, so what is read from one, its
 * interior, its corner, its region, is there for every drawing.
 */
export type Drawing =
  | {
      readonly cx: number;
      readonly cy: number;
      readonly geometry: "circle";
      readonly r: number;
    }
  | { readonly box: Box; readonly geometry: "default" }
  | {
      readonly cx: number;
      readonly cy: number;
      readonly geometry: "ellipse";
      readonly rx: number;
      readonly ry: number;
    }
  | { readonly geometry: "poly"; readonly vertices: Arr.NonEmptyReadonlyArray<Vertex> }
  | { readonly box: Box; readonly geometry: "rect" };

/**
 * A point inside an area where a badge or a placed chip sits, and its clearance: the distance from
 * the point to the area's boundary, the radius of the largest circle around it the area holds.
 */
export interface Interior {
  readonly clearance: number;
  readonly x: number;
  readonly y: number;
}

/**
 * Resolve one coordinate to the image's pixels: a percentage of the side it is measured along, a
 * pixel coordinate as written.
 *
 * @param coordinate The coordinate.
 * @param side The side of the image it is measured along, in pixels.
 * @returns The coordinate, in pixels.
 */
const lengthOf = (coordinate: AreaCoordinate, side: number): number =>
  coordinate.percent ? (coordinate.value * side) / 100 : coordinate.value;

/**
 * Resolve a point of an area's coordinates to the image's pixels, its x along the width and its y
 * along the height.
 *
 * @param point The point.
 * @param size The image's size.
 * @returns The point, in pixels.
 */
const vertexOf = (point: AreaPoint, size: ImageSize): Vertex => [
  lengthOf(point.x, size.width),
  lengthOf(point.y, size.height),
];

/**
 * Draw an area's shape in the image's pixels ({@link Drawing}).
 *
 * @param shape The shape.
 * @param size The image's size.
 * @returns The drawing.
 */
const pixelsOf = (shape: AreaShape, size: ImageSize): Drawing => {
  switch (shape.geometry) {
    case "circle": {
      const [cx, cy] = vertexOf(shape.centre, size);

      return {
        cx,
        cy,
        geometry: "circle",
        r: lengthOf(shape.radius, Math.min(size.width, size.height)),
      };
    }
    case "default": {
      return {
        box: { bottom: size.height, left: 0, right: size.width, top: 0 },
        geometry: "default",
      };
    }
    case "ellipse": {
      const [cx, cy] = vertexOf(shape.centre, size);
      const [rx, ry] = vertexOf(shape.radii, size);

      return { cx, cy, geometry: "ellipse", rx, ry };
    }
    case "poly": {
      const [first, second, third, ...rest] = shape.vertices;

      return {
        geometry: "poly",
        vertices: [
          vertexOf(first, size),
          vertexOf(second, size),
          vertexOf(third, size),
          ...rest.map((vertex) => vertexOf(vertex, size)),
        ],
      };
    }
    case "rect": {
      const [x1, y1] = vertexOf(shape.corner, size);
      const [x2, y2] = vertexOf(shape.opposite, size);

      return {
        box: {
          bottom: Math.max(y1, y2),
          left: Math.min(x1, x2),
          right: Math.max(x1, x2),
          top: Math.min(y1, y2),
        },
        geometry: "rect",
      };
    }
  }
};

/**
 * Give the drawing of an area in the image's pixels ({@link Drawing}).
 *
 * @param area The area.
 * @param size The image's size.
 * @returns The drawing, none for an area whose coordinates hold no point, which nothing draws and
 *   no point hits.
 */
export const drawingOf = (area: GraphicArea, size: ImageSize): Option.Option<Drawing> =>
  Option.map(Option.fromUndefinedOr(area.shape), (shape) => pixelsOf(shape, size));

/**
 * Report whether a drawing holds a point, its boundary included, by the exact test of
 * `#plate/graphic/holds.ts`: a `default` area holds every point.
 *
 * @param drawing The drawing.
 * @param point The point, in the image's pixels.
 * @returns Whether it holds the point.
 */
const holds = (drawing: Drawing, point: ImagePoint): boolean => {
  switch (drawing.geometry) {
    case "circle": {
      return circleHolds(drawing, point);
    }
    case "default": {
      return true;
    }
    case "ellipse": {
      return ellipseHolds(drawing, point);
    }
    case "poly": {
      return polygonHolds(drawing.vertices, point);
    }
    case "rect": {
      return rectHolds(drawing.box, point);
    }
  }
};

/**
 * Report whether an area is a `default` area, the whole image.
 *
 * @param area The area.
 * @returns Whether its shape is `default`.
 */
const isDefault = (area: GraphicArea): boolean => area.shape?.geometry === "default";

/**
 * An area as the overlay draws it: the area, and its drawing in the image's pixels.
 *
 * @template A The area, with what an interaction holds of it beside its shape.
 */
interface Painted<A extends GraphicArea> {
  readonly area: A;
  readonly drawing: Drawing;
}

/**
 * Find the area a point falls in: the first one listed, `default` areas aside, that holds it
 * ({@link holds}, boundary included), so that where areas overlap the first hides the later ones;
 * else the first `default` area; else none.
 *
 * @template A The areas, with what an interaction holds of each.
 * @param areas The interaction's areas, in document order.
 * @param size The image's size.
 * @param point The point, in the image's pixels.
 * @returns The area, or none.
 */
export const hitOf = <A extends GraphicArea>(
  areas: readonly A[],
  size: ImageSize,
  point: ImagePoint,
): A | undefined =>
  areas.find(
    (area) =>
      area.shape !== undefined &&
      area.shape.geometry !== "default" &&
      holds(pixelsOf(area.shape, size), point),
  ) ?? areas.find(isDefault);

/**
 * Give the areas to draw, bottom first, each with its drawing, so that the area a point falls in
 * ({@link hitOf}) is the topmost drawn there: the `default` areas first, then the others, each
 * group from its last listed to its first. A pointer, which reaches the topmost area under it,
 * then reaches the area scoring would name, and the first-listed area's outline is never painted
 * over by a later one. An area whose coordinates hold no point is left out: nothing draws it and
 * no point hits it.
 *
 * @template A The areas, with what an interaction holds of each.
 * @param areas The interaction's areas, in document order.
 * @param size The image's size.
 * @returns The areas drawn, in drawing order, each with its drawing.
 */
export const paintedOf = <A extends GraphicArea>(
  areas: readonly A[],
  size: ImageSize,
): readonly Painted<A>[] => {
  const reversed = areas.toReversed();

  return [
    ...reversed.filter((area) => isDefault(area)),
    ...reversed.filter((area) => !isDefault(area)),
  ].flatMap((area) =>
    Option.match(drawingOf(area, size), {
      onNone: () => [],
      onSome: (drawing) => [{ area, drawing }],
    }),
  );
};

/**
 * How finely the search for a polygon's deepest point resolves it: the clearance it finds is
 * within the polygon's smaller extent divided by this of the deepest clearance there is.
 */
const refinement = 256;

/**
 * The four offsets from a cell's centre to its quarters' centres, in units of a quarter's half
 * side.
 */
const quarters: readonly Vertex[] = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
];

/**
 * A square cell of the search for a region's deepest point: its centre, half its side, its depth
 * (the signed distance from its centre to the region's boundary, positive inside), and its bound,
 * the most depth any of its points can have, since depth changes no faster than position.
 */
interface Cell {
  readonly bound: number;
  readonly depth: number;
  readonly half: number;
  readonly x: number;
  readonly y: number;
}

/**
 * Add a cell to a binary max-heap of cells by bound, sifting it up from the end.
 *
 * @param heap The heap, its greatest bound at index 0.
 * @param cell The cell.
 */
const pushCell = (heap: Cell[], cell: Cell): void => {
  let at = heap.length;
  heap.push(cell);
  while (at > 0) {
    const parent = (at - 1) >> 1;
    const above = heap[parent];
    if (above === undefined || above.bound >= cell.bound) {
      break;
    }

    heap[at] = above;
    heap[parent] = cell;
    at = parent;
  }
};

/**
 * Take the cell of greatest bound from a binary max-heap of cells, moving its last cell to the top
 * and sifting it down.
 *
 * @param heap The heap, its greatest bound at index 0.
 * @returns The cell, none from an empty heap.
 */
const popCell = (heap: Cell[]): Cell | undefined => {
  const [top] = heap;
  const last = heap.pop();
  if (top === undefined || last === undefined || heap.length === 0) {
    return top;
  }

  heap[0] = last;
  let at = 0;
  for (;;) {
    const left = 2 * at + 1;
    const right = left + 1;
    let largest = at;
    if ((heap[left]?.bound ?? Number.NEGATIVE_INFINITY) > (heap[largest]?.bound ?? 0)) {
      largest = left;
    }

    if ((heap[right]?.bound ?? Number.NEGATIVE_INFINITY) > (heap[largest]?.bound ?? 0)) {
      largest = right;
    }

    const moved = heap[largest];
    if (largest === at || moved === undefined) {
      return top;
    }

    heap[largest] = last;
    heap[at] = moved;
    at = largest;
  }
};

/**
 * Measure the distance from a point to a segment, its ends included.
 *
 * @param x The point's x coordinate.
 * @param y The point's y coordinate.
 * @param from One end of the segment.
 * @param to The other end.
 * @returns The distance.
 */
const segmentDistance = (x: number, y: number, from: Vertex, to: Vertex): number => {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const length = dx * dx + dy * dy;
  const along =
    length === 0 ? 0 : Math.min(1, Math.max(0, ((x - x1) * dx + (y - y1) * dy) / length));

  return Math.hypot(x - (x1 + along * dx), y - (y1 + along * dy));
};

/**
 * Measure the distance from a point to a polygon's boundary, the last vertex joining the first.
 *
 * @param vertices The polygon's vertices.
 * @param x The point's x coordinate.
 * @param y The point's y coordinate.
 * @returns The distance to the nearest edge.
 */
const boundaryDistance = (vertices: readonly Vertex[], x: number, y: number): number => {
  let nearest = Number.POSITIVE_INFINITY;
  for (const [index, to] of vertices.entries()) {
    nearest = Math.min(nearest, segmentDistance(x, y, vertices.at(index - 1) ?? to, to));
  }

  return nearest;
};

/**
 * Find the point where a 1-Lipschitz function is greatest over a box, and positive, by a
 * best-first search of square cells: each cell's bound is the function at its centre plus half its
 * diagonal, the most any of its points can hold since the function moves no faster than position,
 * and the search splits, best bound first from a binary heap, every cell that could still beat the
 * best found, or 0 while none is positive, by more than its resolution, the box's smaller side
 * divided by {@link refinement}. The function is a signed distance, positive where the point stands
 * inside the region it measures and at most 0 outside the box, so the point found is the region's
 * deepest, within that resolution.
 *
 * The search starts from one square, the box's longer side across, centred on the box, never from
 * a tiling at its shorter side, whose cells number its aspect ratio before any is split; the
 * square's part beyond the box is outside the region and holds no positive depth. It stops at the
 * first cell, best bound first, whose bound is within the resolution of the best depth found, or
 * of 0: the heap holds no cell with a higher bound, so no point is deeper than the best by more
 * than the resolution, and a region with no point deeper than that is none. Each split halves a
 * cell's side, so every cell is split at most `log2(longer side / resolution)` levels down, and the
 * cells split are those whose bound passes the best: `O(aspect ratio · refinement)` along a strip,
 * each pushed and popped in `O(log cells)`.
 *
 * @param depth The function: a signed distance, in the image's pixels, at most 0 outside the box.
 * @param box The box searched.
 * @returns The deepest point and its depth; none where no point of the box has a depth above the
 *   resolution's reach, or the box encloses nothing.
 * @see https://github.com/mapbox/polylabel
 */
export const deepestBy = (
  depth: (x: number, y: number) => number,
  box: Box,
): Interior | undefined => {
  const { bottom, left, right, top } = box;
  const width = right - left;
  const height = bottom - top;
  const side = Math.min(width, height);

  if (!(side > 0)) {
    return undefined;
  }

  const cellAt = (x: number, y: number, half: number): Cell => {
    const value = depth(x, y);

    return { bound: value + half * Math.SQRT2, depth: value, half, x, y };
  };
  const precision = side / refinement;
  const heap: Cell[] = [];

  pushCell(heap, cellAt((left + right) / 2, (top + bottom) / 2, Math.max(width, height) / 2));

  let best: Cell | undefined;
  for (let cell = popCell(heap); cell !== undefined; cell = popCell(heap)) {
    if (cell.depth > (best?.depth ?? 0)) {
      best = cell;
    }

    if (cell.bound - (best?.depth ?? 0) <= precision) {
      break;
    }

    const half = cell.half / 2;
    for (const [dx, dy] of quarters) {
      pushCell(heap, cellAt(cell.x + dx * half, cell.y + dy * half, half));
    }
  }

  return best === undefined ? undefined : { clearance: best.depth, x: best.x, y: best.y };
};

/**
 * Give the box a polygon's vertices span.
 *
 * @param vertices The vertices.
 * @returns The box.
 */
const boxOfVertices = (vertices: readonly Vertex[]): Box => {
  const xs = vertices.map(([x]) => x);
  const ys = vertices.map(([, y]) => y);

  return {
    bottom: Arr.reduce(ys, Number.NEGATIVE_INFINITY, (most, each) => Math.max(most, each)),
    left: Arr.reduce(xs, Number.POSITIVE_INFINITY, (least, each) => Math.min(least, each)),
    right: Arr.reduce(xs, Number.NEGATIVE_INFINITY, (most, each) => Math.max(most, each)),
    top: Arr.reduce(ys, Number.POSITIVE_INFINITY, (least, each) => Math.min(least, each)),
  };
};

/**
 * Report whether a polygon holds a point by the even-odd rule, in floats: the search's reading of
 * inside, which only signs a distance ({@link polygonDepth}), so where floats round it wrong the
 * point is on the boundary and its distance 0 either way. The exact test, `polygonHolds` in
 * `#plate/graphic/holds.ts`, stays the hit test's and scoring's; a search that reads thousands of
 * depths pays no exact integers for each.
 *
 * @param vertices The polygon's vertices, the last joining the first.
 * @param x The point's x coordinate.
 * @param y The point's y coordinate.
 * @returns Whether an odd number of edges cross the ray to the point's right.
 */
const evenOddInside = (vertices: readonly Vertex[], x: number, y: number): boolean => {
  let inside = false;
  for (const [index, to] of vertices.entries()) {
    const [x1, y1] = vertices.at(index - 1) ?? to;
    const [x2, y2] = to;
    if (y1 > y !== y2 > y && x < x1 + ((y - y1) * (x2 - x1)) / (y2 - y1)) {
      inside = !inside;
    }
  }

  return inside;
};

/**
 * Measure a point's signed distance to a polygon's boundary: positive inside, by the even-odd
 * reading the hit test makes ({@link evenOddInside}), negative outside.
 *
 * @param vertices The polygon's vertices.
 * @param x The point's x coordinate.
 * @param y The point's y coordinate.
 * @returns The signed distance.
 */
const polygonDepth = (vertices: readonly Vertex[], x: number, y: number): number => {
  const distance = boundaryDistance(vertices, x, y);

  return evenOddInside(vertices, x, y) ? distance : -distance;
};

/**
 * A polygon's drawing.
 */
type PolygonDrawing = Extract<Drawing, { readonly geometry: "poly" }>;

/**
 * Find a polygon's deepest point, its pole of inaccessibility: the point inside it farthest from
 * its boundary, where the largest chip fits. A concave polygon's bounding-box centre can lie
 * outside it, and its vertex average too, so the search covers the bounding box ({@link
 * deepestBy}). Inside is the hit test's even-odd reading, so the point is one the area holds.
 *
 * @param polygon The polygon's drawing.
 * @returns The deepest point and its clearance; the first vertex, with no clearance, when the
 *   polygon encloses nothing, its vertices all on one line.
 */
const deepestOf = (polygon: PolygonDrawing): Interior => {
  const { vertices } = polygon;
  const [[firstX, firstY]] = vertices;

  return (
    deepestBy((x, y) => polygonDepth(vertices, x, y), boxOfVertices(vertices)) ?? {
      clearance: 0,
      x: firstX,
      y: firstY,
    }
  );
};

/**
 * Give the point inside an area where its placed choices' box and a pair's line stand, never its
 * bounding-box centre, which a concave area need not hold: a `rect`'s, a `circle`'s or an
 * `ellipse`'s centre, a `poly`'s deepest point, and for a `default` area the image's centre.
 *
 * @param drawing The area's drawing.
 * @returns The point and its clearance.
 */
export const interiorOf = (drawing: Drawing): Interior => {
  switch (drawing.geometry) {
    case "circle": {
      return { clearance: drawing.r, x: drawing.cx, y: drawing.cy };
    }
    case "ellipse": {
      return { clearance: Math.min(drawing.rx, drawing.ry), x: drawing.cx, y: drawing.cy };
    }
    case "poly": {
      return deepestOf(drawing);
    }
    case "default":
    case "rect": {
      const { bottom, left, right, top } = drawing.box;

      return {
        clearance: Math.min(right - left, bottom - top) / 2,
        x: (left + right) / 2,
        y: (top + bottom) / 2,
      };
    }
  }
};

/**
 * Give the box an area's drawing spans, in the image's pixels: a `rect`'s own, a `circle`'s or an
 * `ellipse`'s about its centre, and a `poly`'s vertices' extent.
 *
 * @param drawing The area's drawing.
 * @returns Its box.
 */
export const boundsOf = (drawing: Drawing): Box => {
  switch (drawing.geometry) {
    case "circle": {
      return {
        bottom: drawing.cy + drawing.r,
        left: drawing.cx - drawing.r,
        right: drawing.cx + drawing.r,
        top: drawing.cy - drawing.r,
      };
    }
    case "ellipse": {
      return {
        bottom: drawing.cy + drawing.ry,
        left: drawing.cx - drawing.rx,
        right: drawing.cx + drawing.rx,
        top: drawing.cy - drawing.ry,
      };
    }
    case "poly": {
      return boxOfVertices(drawing.vertices);
    }
    case "default":
    case "rect": {
      return drawing.box;
    }
  }
};

/**
 * Give the point straight above or below the middle of an area's box ({@link boundsOf}), on the
 * box's top or bottom edge, where an arrow drawn beside the area stands clear of it, as AlphaTest's
 * player stood one centred over or under its drop box: a `rect`'s top or bottom edge at its middle,
 * a `circle`'s or an `ellipse`'s topmost or bottommost point, and the middle of a `poly`'s box's
 * top or bottom edge.
 *
 * @param drawing The area's drawing.
 * @param side The box's edge: its top, or its bottom.
 * @returns The point, in the image's pixels.
 */
export const edgeOf = (drawing: Drawing, side: "bottom" | "top"): ImagePoint => {
  const box = boundsOf(drawing);

  return { x: (box.left + box.right) / 2, y: side === "top" ? box.top : box.bottom };
};

/**
 * Give the point of an area's outline farthest toward the image's top right, where a mark stands
 * clear of what the area outlines, the picture's own label or part, which its middle holds: a
 * `rect`'s top-right corner, for a `default` area the image's; the point of a `circle` or an
 * `ellipse` whose tangent runs from top left to bottom right; and a `poly`'s vertex farthest that
 * way. Each is the outline's point that maximizes `x - y`, so the rule is one for every shape.
 *
 * @param drawing The area's drawing.
 * @returns The point.
 */
export const cornerOf = (drawing: Drawing): ImagePoint => {
  switch (drawing.geometry) {
    case "circle": {
      return { x: drawing.cx + drawing.r / Math.SQRT2, y: drawing.cy - drawing.r / Math.SQRT2 };
    }
    case "ellipse": {
      const reach = Math.hypot(drawing.rx, drawing.ry);

      return { x: drawing.cx + drawing.rx ** 2 / reach, y: drawing.cy - drawing.ry ** 2 / reach };
    }
    case "poly": {
      const [[firstX, firstY], ...rest] = drawing.vertices;
      let corner: ImagePoint = { x: firstX, y: firstY };
      for (const [x, y] of rest) {
        if (x - y > corner.x - corner.y) {
          corner = { x, y };
        }
      }

      return corner;
    }
    case "default":
    case "rect": {
      return { x: drawing.box.right, y: drawing.box.top };
    }
  }
};

/**
 * Keep a diameter that is a target's: one above 0. A region that holds no circle of positive
 * diameter, a `rect` of no width, a `poly` whose vertices lie on one line, or one thinner than the
 * search resolves, is no target, never a target of size 0, which no scale could draw at 44 px.
 *
 * @param diameter The diameter, in the image's pixels.
 * @returns It, none where it is not above 0.
 */
const targetOf = (diameter: number): number | undefined => (diameter > 0 ? diameter : undefined);

/**
 * Give the size of an area as a target: the diameter of the largest circle it holds, which a
 * pointer anywhere inside lands on the area (WCAG 2.2's 2.5.8 measures a target by the circle it
 * holds): a `circle`'s diameter, a `rect`'s shorter side, an `ellipse`'s shorter axis, a `default`
 * area's, the whole image's, shorter side, and a `poly`'s inscribed circle, around its deepest
 * point ({@link interiorOf}). That search finds a point within the polygon's smaller extent divided
 * by {@link refinement} of the deepest, so a polygon's diameter is taken that much short of the
 * search's: a lower bound of the true diameter, never above it, so a stage sized by it never
 * draws a target under its size.
 *
 * @param drawing The area's drawing.
 * @returns The diameter, in the image's pixels; none where it holds no circle of positive diameter
 *   ({@link targetOf}).
 * @see https://www.w3.org/TR/WCAG22/#target-size-minimum
 */
const inscribedDiameterOf = (drawing: Drawing): number | undefined => {
  switch (drawing.geometry) {
    case "circle": {
      return targetOf(2 * drawing.r);
    }
    case "ellipse": {
      return targetOf(2 * Math.min(drawing.rx, drawing.ry));
    }
    case "poly": {
      const box = boxOfVertices(drawing.vertices);
      const side = Math.min(box.right - box.left, box.bottom - box.top);

      return targetOf(2 * (deepestOf(drawing).clearance - side / refinement));
    }
    case "default":
    case "rect": {
      const { bottom, left, right, top } = drawing.box;

      return targetOf(Math.min(right - left, bottom - top));
    }
  }
};

/**
 * The sides of the polygon an ellipse is measured by where its own curve has no closed-form
 * distance: enough that the polygon and the curve part by under an 800th of the ellipse's radius.
 */
const ellipseSides = 64;

/**
 * An area's region as the tap measure reads it: its drawing, but an ellipse's, which is measured
 * as a polygon of {@link ellipseSides} sides.
 */
type Region = Exclude<Drawing, { readonly geometry: "ellipse" }>;

/**
 * Give the polygon an ellipse is measured by: one inside it, its vertices on the curve, where the
 * area's own region is measured, so a tap region is never taken larger than it is; or one around
 * it, its sides touching the curve, where the ellipse takes points from a later area, so the
 * later area's region is never taken larger either.
 *
 * @param drawing The ellipse.
 * @param fit `inside` or `around`.
 * @returns The polygon's region.
 */
const ellipseRegionOf = (
  drawing: Extract<Drawing, { readonly geometry: "ellipse" }>,
  fit: "around" | "inside",
): PolygonDrawing => {
  const grow = fit === "around" ? 1 / Math.cos(Math.PI / ellipseSides) : 1;

  return {
    geometry: "poly",
    vertices: Arr.makeBy(ellipseSides, (index): Vertex => {
      const angle = (2 * Math.PI * index) / ellipseSides;

      return [
        drawing.cx + drawing.rx * grow * Math.cos(angle),
        drawing.cy + drawing.ry * grow * Math.sin(angle),
      ];
    }),
  };
};

/**
 * Give an area's region for the tap measure.
 *
 * @param drawing The area's drawing.
 * @param fit How an ellipse is measured: `inside` for the area's own region, `around` for one that
 *   takes points from it.
 * @returns The region.
 */
const regionOf = (drawing: Drawing, fit: "around" | "inside"): Region =>
  drawing.geometry === "ellipse" ? ellipseRegionOf(drawing, fit) : drawing;

/**
 * Measure a point's signed distance to a box's edge: positive inside, negative outside.
 *
 * @param box The box.
 * @param x The point's x coordinate.
 * @param y The point's y coordinate.
 * @returns The signed distance.
 */
const boxDepth = (box: Box, x: number, y: number): number => {
  const inside = Math.min(x - box.left, box.right - x, y - box.top, box.bottom - y);
  if (inside >= 0) {
    return inside;
  }

  return -Math.hypot(
    Math.max(box.left - x, 0, x - box.right),
    Math.max(box.top - y, 0, y - box.bottom),
  );
};

/**
 * Measure a point's signed distance to a region's boundary: positive inside, negative outside.
 *
 * @param region The region.
 * @param x The point's x coordinate.
 * @param y The point's y coordinate.
 * @returns The signed distance.
 */
const regionDepth = (region: Region, x: number, y: number): number => {
  switch (region.geometry) {
    case "circle": {
      return region.r - Math.hypot(x - region.cx, y - region.cy);
    }
    case "poly": {
      return polygonDepth(region.vertices, x, y);
    }
    case "default":
    case "rect": {
      return boxDepth(region.box, x, y);
    }
  }
};

/**
 * Tell whether two boxes share a point, edges included.
 *
 * @param left One box.
 * @param right The other.
 * @returns Whether they meet.
 */
const boxesMeet = (left: Box, right: Box): boolean =>
  left.left <= right.right &&
  right.left <= left.right &&
  left.top <= right.bottom &&
  right.top <= left.bottom;

/**
 * Give the size of an area as a target where it stands among the interaction's areas: the
 * diameter of the largest circle its tap region holds, the points a tap gives it by {@link hitOf}'s
 * rule. That region is the area's own on the image, less every area listed before it, which takes
 * the points they share, since "If hotspots overlap then those listed first hide overlapping
 * hotspots that appear later" (QTI 3.0 information model 5.67); a `default` area's is the image
 * less every other area, and a second `default` area holds nothing. WCAG 2.2 counts a target by
 * the region that is its alone: where two overlap, the overlap is neither's (2.5.8, the note on
 * targets).
 *
 * An area no earlier area meets, wholly on the image, is its own region, and its size is
 * {@link inscribedDiameterOf}'s; a `rect` or a `default` area no earlier area meets is the box the
 * image clips it to, its size that box's shorter side, at once, however thin the image leaves it.
 * Any other is measured by the deepest point of its region ({@link deepestBy}): its depth there the
 * least of its depth in its own shape, its distance from the image's edge, and its distance from
 * each earlier area, which together are a 1-Lipschitz function the search maximises, and its
 * diameter taken the search's resolution short of twice that, a lower bound. An ellipse is measured
 * as a polygon inside it where it is the area, and one around it where it hides another, so neither
 * region is taken larger than it is.
 *
 * @param areas The interaction's areas, in document order.
 * @param index The area's index among them.
 * @param size The image's size.
 * @returns The diameter, in the image's pixels, above 0; none for an area whose tap region holds no
 *   circle of positive diameter ({@link targetOf}), which is no target: its hotspot is reached
 *   through its interaction's list alone.
 * @see https://www.w3.org/TR/WCAG22/#target-size-minimum
 */
export const tapDiameterOf = (
  areas: readonly GraphicArea[],
  index: number,
  size: ImageSize,
): number | undefined => {
  const area = areas[index];
  const drawing = area === undefined ? Option.none() : drawingOf(area, size);
  if (area === undefined || Option.isNone(drawing)) {
    return undefined;
  }

  const own = regionOf(drawing.value, "inside");
  const fallback = isDefault(area);
  if (fallback && areas.findIndex(isDefault) !== index) {
    return undefined;
  }

  const image: Box = { bottom: size.height, left: 0, right: size.width, top: 0 };
  const reach = boundsOf(own);
  const box: Box = {
    bottom: Math.min(reach.bottom, image.bottom),
    left: Math.max(reach.left, image.left),
    right: Math.min(reach.right, image.right),
    top: Math.max(reach.top, image.top),
  };
  const hiding = areas.flatMap((other, at): readonly Region[] =>
    isDefault(other) || (fallback ? at === index : at >= index)
      ? []
      : Option.match(drawingOf(other, size), {
          onNone: () => [],
          onSome: (hides) => {
            const region = regionOf(hides, "around");

            return boxesMeet(boundsOf(region), box) ? [region] : [];
          },
        }),
  );

  if (hiding.length === 0 && (own.geometry === "rect" || own.geometry === "default")) {
    return targetOf(Math.min(box.right - box.left, box.bottom - box.top));
  }

  if (
    hiding.length === 0 &&
    reach.left >= image.left &&
    reach.top >= image.top &&
    reach.right <= image.right &&
    reach.bottom <= image.bottom
  ) {
    return inscribedDiameterOf(drawing.value);
  }

  const found = deepestBy(
    (x, y) =>
      Arr.reduce(hiding, Math.min(regionDepth(own, x, y), boxDepth(image, x, y)), (least, region) =>
        Math.min(least, -regionDepth(region, x, y)),
      ),
    box,
  );
  const resolution = Math.min(box.right - box.left, box.bottom - box.top) / refinement;

  return found === undefined ? undefined : targetOf(2 * (found.clearance - resolution));
};
