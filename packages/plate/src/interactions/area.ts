/**
 * An area of a graphic interaction's image, as the four kinds whose areas are drawn on an image
 * read it (Hotspot, Graphic Gap Match, Graphic Order and Graphic Associate): its shape and its
 * name, each by one rule. A `qti-hotspot-choice` and a `qti-associable-hotspot` are empty elements,
 * so an area's name is an attribute of its own or nothing.
 *
 * An area's `shape` and `coords` (QTI 3.0 information model 7.9, Coords, and 8.29, ShapeEnum) are
 * read here once, into the figure they draw, each coordinate kept as written, a number and whether
 * it is a percentage of the image, whose size only the page knows. Coordinates that do not fit
 * their shape are read as the HTML Standard's image-map processing reads an `area`'s (reading
 * `area-coords-fit`): a `circle` without three or with a radius not above 0, a `rect` or an
 * `ellipse` without four or an `ellipse` with a radius not above 0, and a `poly` under three
 * vertices hold no point; a `poly`'s odd last coordinate is dropped, and every coordinate past what
 * a shape takes is ignored. A `default` area is the whole image, whatever its `coords` say, which
 * are read all the same, as every shape carries a `CoordsDType`.
 *
 * @module
 * @see https://www.w3.org/TR/accname-1.2/#comp_label
 * @see https://html.spec.whatwg.org/multipage/image-maps.html#image-map-processing-model
 */
import { Array as Arr, Option } from "effect";
import type { SourceElement } from "#plate/document/source.ts";
import type { ReaderKit } from "#plate/interactions/contract.ts";
import { trimmed } from "@qti-pie/crust/text.ts";
import { areaGeometries, carriesRendererClass } from "#plate/vocabulary.ts";
import type { AreaGeometry } from "#plate/vocabulary.ts";

/**
 * One coordinate of an area's `coords`, as written: its number, and whether it was written with
 * `%`, a percentage of the image (QTI 3.0 information model 7.9, Coords).
 */
export interface AreaCoordinate {
  readonly percent: boolean;
  readonly value: number;
}

/**
 * Two coordinates of an area's `coords` that name one point, or one extent on each axis: the
 * first of the image's width when a percentage, the second of its height.
 */
export interface AreaPoint {
  readonly x: AreaCoordinate;
  readonly y: AreaCoordinate;
}

/**
 * The figure an area's coordinates draw, every shape but `default`, each holding a point: a
 * `circle`'s centre and radius, above 0, which as a percentage is of the smaller of the image's
 * width and height (7.9; reading `circle-percentage-radius`); an `ellipse`'s centre and its two
 * radii, each above 0, the one across and the one down; a `poly`'s vertices, three or more; and a
 * `rect`'s two opposite corners, in either order.
 */
export type AreaFigure =
  | { readonly centre: AreaPoint; readonly geometry: "circle"; readonly radius: AreaCoordinate }
  | { readonly centre: AreaPoint; readonly geometry: "ellipse"; readonly radii: AreaPoint }
  | {
      readonly geometry: "poly";
      readonly vertices: readonly [AreaPoint, AreaPoint, AreaPoint, ...AreaPoint[]];
    }
  | { readonly corner: AreaPoint; readonly geometry: "rect"; readonly opposite: AreaPoint };

/**
 * The shape of an area: its figure ({@link AreaFigure}), or `default`, the whole image.
 */
export type AreaShape = AreaFigure | { readonly geometry: "default" };

/**
 * The shapes that draw a figure: every value of `shape` but `default`.
 */
const figureGeometries = ["circle", "ellipse", "poly", "rect"] as const satisfies readonly Exclude<
  AreaGeometry,
  "default"
>[];

/**
 * The two directions of the arrow an area's author asks the page to draw beside it, by plate's
 * classes `plate-arrow-up` and `plate-arrow-down` (`rendererClasses` in `#plate/vocabulary.ts`),
 * which metis's converter writes on the `qti-associable-hotspot` an AlphaTest drop zone becomes,
 * where AlphaTest's player drew an arrow above the zone pointing up, or below it pointing down
 * (mastery-track-player 941a86a, `GapMatchInteraction.tsx` 434 and 457). It lays nothing out and
 * answers nothing.
 */
const arrowDirections = ["down", "up"] as const;

/**
 * One of {@link arrowDirections}.
 */
export type ArrowDirection = (typeof arrowDirections)[number];

/**
 * Read the arrow an area's author asks for from its `class`: up where it holds `plate-arrow-up`,
 * down where it holds `plate-arrow-down`, and none where it holds neither, or both, which asks for
 * no one direction.
 *
 * @param classes The area's `class` as written, none when absent.
 * @returns The arrow's direction, none for no arrow.
 */
export const arrowOf = (classes: Option.Option<string>): Option.Option<ArrowDirection> => {
  const up = carriesRendererClass(classes, "plate-arrow-up");

  if (up === carriesRendererClass(classes, "plate-arrow-down")) {
    return Option.none();
  }

  return Option.some(up ? "up" : "down");
};

/**
 * Read an area's `coords`, each coordinate as written, in written order.
 *
 * @param read The reader kit.
 * @param area The `qti-hotspot-choice` or `qti-associable-hotspot`.
 * @returns The coordinates.
 */
const coordinatesOf = (read: ReaderKit, area: SourceElement): readonly AreaCoordinate[] =>
  read.coordsOf(area).map(([value, percent]): AreaCoordinate => ({ percent, value }));

/**
 * Give the figure a shape's coordinates draw, as the HTML Standard's image map reads them (the
 * module's account).
 *
 * @param geometry The shape.
 * @param coords Its coordinates, in written order.
 * @returns The figure, none where the coordinates hold no point.
 */
const figureFrom = (
  geometry: (typeof figureGeometries)[number],
  coords: readonly AreaCoordinate[],
): Option.Option<AreaFigure> => {
  switch (geometry) {
    case "circle": {
      const [x, y, radius] = coords;

      return x === undefined || y === undefined || radius === undefined || radius.value <= 0
        ? Option.none()
        : Option.some({ centre: { x, y }, geometry, radius });
    }
    case "ellipse": {
      const [x, y, across, down] = coords;

      return x === undefined ||
        y === undefined ||
        across === undefined ||
        down === undefined ||
        across.value <= 0 ||
        down.value <= 0
        ? Option.none()
        : Option.some({ centre: { x, y }, geometry, radii: { x: across, y: down } });
    }
    case "poly": {
      const [first, second, third, ...rest] = Arr.chunksOf(coords, 2).flatMap(
        ([x, y]): readonly AreaPoint[] => (y === undefined ? [] : [{ x, y }]),
      );

      return first === undefined || second === undefined || third === undefined
        ? Option.none()
        : Option.some({ geometry, vertices: [first, second, third, ...rest] });
    }
    case "rect": {
      const [left, top, right, bottom] = coords;

      return left === undefined || top === undefined || right === undefined || bottom === undefined
        ? Option.none()
        : Option.some({
            corner: { x: left, y: top },
            geometry,
            opposite: { x: right, y: bottom },
          });
    }
  }
};

/**
 * Give the shape an area's `shape` and coordinates draw ({@link AreaShape}): `default`, the whole
 * image, as itself; any other geometry its figure, as the HTML Standard's image map reads it. Pure:
 * the one reading of an area's shape, which {@link shapeOf} applies to an area it reads and a
 * renderer applies to the geometry and coordinates it holds.
 *
 * @param geometry The area's `shape`.
 * @param coords Its coordinates, in written order.
 * @returns The shape, none where a figure's coordinates hold no point.
 */
export const shapeFrom = (
  geometry: AreaGeometry,
  coords: readonly AreaCoordinate[],
): Option.Option<AreaShape> =>
  geometry === "default" ? Option.some({ geometry }) : figureFrom(geometry, coords);

/**
 * Read an area's `shape` and `coords` into its shape ({@link AreaShape}), once, as the module
 * reads them ({@link shapeFrom}).
 *
 * @param read The reader kit.
 * @param area The `qti-hotspot-choice` or `qti-associable-hotspot`.
 * @returns The shape, none for coordinates that hold no point, an area nothing draws and no point
 *   falls in, which its interaction's list alone offers.
 */
export const shapeOf = (read: ReaderKit, area: SourceElement): Option.Option<AreaShape> => {
  const geometry = read.listed(
    area,
    "shape",
    read.requiredAttribute(area, "shape"),
    areaGeometries,
  );

  return shapeFrom(geometry, coordinatesOf(read, area));
};

/**
 * Read the `shape` and `coords` of an area whose `shape` is never `default`, a Graphic Gap Match's
 * `qti-associable-hotspot`, whose `default` the database refuses (reading `default-hotspot`), into
 * its figure ({@link AreaFigure}), once.
 *
 * @param read The reader kit.
 * @param area The `qti-associable-hotspot`.
 * @returns The figure, none for coordinates that hold no point.
 */
export const figureOf = (read: ReaderKit, area: SourceElement): Option.Option<AreaFigure> =>
  figureFrom(
    read.listed(area, "shape", read.requiredAttribute(area, "shape"), figureGeometries),
    coordinatesOf(read, area),
  );

/**
 * The verdict's key for an area with no name of the author's, marked at its `qti-hotspot-choice`
 * or `qti-associable-hotspot`.
 */
const unlabelledArea = "hotspot-label:missing";

/**
 * Read an area's name, and mark the item's verdict when it has none: its `hotspot-label`, else its
 * `aria-label`, which the accessible-name computation takes as an element's name (accname 1.2,
 * step 2C), each counting only when it holds more than XML whitespace, as a blank `aria-label`
 * names nothing there. An area with neither is marked {@link unlabelledArea}: the name plate gives
 * it in place of one, its position among the areas, is no text alternative for the area (WCAG 2.2,
 * 1.1.1 Non-text Content), and the content admin who reads the verdict writes one.
 *
 * @param read The reader kit, whose `mark` records the verdict's mark.
 * @param area The `qti-hotspot-choice` or `qti-associable-hotspot`.
 * @returns The name as written, none when the author named the area neither way.
 */
export const areaLabel = (read: ReaderKit, area: SourceElement): Option.Option<string> => {
  const written = (attribute: string): Option.Option<string> =>
    read.valueOf(area, attribute).pipe(Option.filter((value) => trimmed(value) !== ""));
  const label = Option.orElse(written("hotspot-label"), () => written("aria-label"));

  if (Option.isNone(label)) {
    read.mark(area, unlabelledArea);
  }

  return label;
};
