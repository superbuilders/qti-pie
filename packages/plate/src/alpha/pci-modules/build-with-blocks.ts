/**
 * Base-ten blocks, `urn:fdc:alpha.school:2026:build-with-blocks`: the Portable Custom Interaction
 * (Q-16) in which a child builds a number from flats, rods and cubes, as the K–2 mastery forms'
 * interaction specification states it (section 3, "Build a number with base-ten blocks, scored by
 * kind"). This file is, with types, the AMD module script a content package carries at
 * `modules/build-with-blocks.js`, which an item names by QTI 3.0.1's own module resolution: the
 * PCI's `module` attribute and a `qti-interaction-module` whose `primary-path` is
 * `modules/build-with-blocks`. Plate's frame host loads it like any PCI's module and chooses its
 * factory by the item's `custom-interaction-type-identifier`, which it registers.
 *
 * What the child sees and does:
 *
 * - **Two mats, side by side.** The tray on the left holds the item's supply, the count of each kind
 *   its properties give (`data-supply-rods="9" data-supply-cubes="12"`, or with
 *   `data-supply-flats="5"` too); the mat on the right starts empty. Both mats are drawn for the
 *   whole supply, so neither changes size, and every piece is drawn to one scale: ten cubes in a
 *   line match a rod, and ten rods side by side match a flat.
 * - **Moving a piece, tap then tap.** A piece is dragged onto the other mat, or tapped, which chooses
 *   it, and then the other mat tapped, anywhere on it, its pieces included: a piece goes onto the
 *   mat that way and back to the tray the same way, never by a single tap (the owner's ruling,
 *   2026-11-25: tap-then-tap for placing and returning). A chosen piece is ringed; tapping a piece
 *   in its own mat chooses that piece instead, tapping it again keeps it chosen, and a tap on its
 *   own mat's floor or beside the mats lets it go. Enter or Space on a focused piece or mat is a
 *   tap, and Escape lets the chosen piece go. A press that travels is a drag wherever it began:
 *   from a piece it carries the piece, and from a mat's floor or beside the mats it moves nothing,
 *   so a missed grab is never read as a tap where it began. The drawing takes every touch itself
 *   (`touch-action: none` on the `svg`, where the browser reads it), so a finger drags a piece and
 *   never pans or swipes the page, and one press is open at a time.
 * - **A double tap is one tap.** A tap moves a piece only when one is chosen and the tap lands on the
 *   other mat, and the move lets it go; and the tap after a move that lands on the same mat, the
 *   second tap of a double tap, does nothing at all (the hand, {@link Hand}, has just set a piece
 *   down there). So a double tap never moves two pieces, nor chooses a piece on the mat it set one
 *   down on, whose next tap on the other mat would carry it off again. The price is one tap: right
 *   after a tap puts a piece on a mat, a piece there is chosen by the second tap on it, never the
 *   first, as when a child takes a piece back and then picks another from the tray. A swallowed tap
 *   changes nothing and the child taps again, where a tap read as a double tap's second could move
 *   a piece the child never meant to move.
 * - **A lost release is no move.** A drag whose release the frame never hears (the pointer let go
 *   outside the frame, the window left) moves nothing: the piece stays where it lay.
 * - **A piece lies where it is set down.** A piece dragged onto a mat, or along it, lies where it was
 *   let go, anywhere on the mat, kept inside the mat and a cube apart from every other piece: where
 *   another piece stands in the way, it lies at the nearest free place beside it. So no line the
 *   child cannot see divides a mat, and a rod let go among the cubes stays among them. A piece a
 *   tap moves takes the first free slot of its kind, so tapped pieces stand in tidy groups: flats
 *   in rows of the square root of their supply rounded up, rods in rows of ten, cubes in rows of
 *   five, the rods and cubes beside each other on one floor under the flats, rows filling upwards.
 *   A piece arriving moves no other piece. A drag is let go on the mat its piece is drawn over,
 *   judged by the piece's middle, not the pointer, and the drawing divides between the two mats
 *   only at the middle of the gap between them, so a piece let go past a mat's outer edge lands on
 *   that mat.
 * - **Nothing counts.** No numeral, count or word is drawn, and the mat looks the same whether the
 *   number is reached or not. The pieces and mats have names for a screen reader alone ("rod in the
 *   tray", "mat"), none with a count.
 *
 * The response is an `ordered` list of integers, the count on the mat of each kind the supply
 * offers, in descending place value: `[rods, cubes]` (`[3, 8]`) or `[flats, rods, cubes]`
 * (`[1, 5, 3]`), in the Appendix C binding `{ list: { integer: [...] } }`. An empty mat is NULL,
 * `{ list: null }`, the same as a mat never touched, so a number built and taken apart again is no
 * answer. The supply bounds every count, so a number made of cubes alone past the supply
 * (`[0, 38]`) cannot be posted, and the item's `match_correct`, run in the database, compares the
 * lists member by member in order, so the standard decomposition is the one right answer.
 *
 * Its properties are the element's `data-*` attributes, one a kind of piece the supply offers:
 * `data-supply-rods` and `data-supply-cubes`, each required, each a whole number from 1 to 19, and
 * `data-supply-flats`, present exactly when flats are offered, a whole number from 1 to 9, each
 * written in decimal digits without a sign or a leading zero. The two `data-*` attributes the QTI
 * 3.0.1 ASI schema declares on the element, `data-catalog-idref` and `data-qti-suppress-tts`, are
 * the delivery system's, passed over. Beside them, the accessible names, each a text of at least
 * one character with no space at either end, set verbatim and joined to nothing, so the module says
 * no word of its own (`#plate/alpha/pci-modules.ts`, the `name` grammar): `data-mat-name` and
 * `data-tray-name`, the two mats; `data-cube-on-mat-name`, `data-cube-in-tray-name`,
 * `data-rod-on-mat-name` and `data-rod-in-tray-name`, every cube and every rod on each mat, each
 * required; and `data-flat-on-mat-name` and `data-flat-in-tray-name`, written exactly when
 * `data-supply-flats` is. Any other property, a required one left out, or a count or a name that is
 * no such text refuses the item: `getInstance` throws, naming it, and the frame host reports the
 * PCI failed.
 *
 * They are the properties its entry in `#plate/alpha/pci-modules.ts` records
 * (`buildWithBlocks.properties`), which this script cannot import, so its reader holds the same
 * names, and its suite holds the module to the record: a property outside it is refused naming it
 * and every name the module reads.
 *
 * The PCI is bound to the response its host holds (`boundTo`), or to `state` when a host gives one:
 * both are the response's own JSON, so a child who comes back finds as many pieces of each kind on
 * the mat as they left there, in its first slots (the count is the response; where a piece lay is
 * not). A bound value the PCI could not have posted (one past the supply, or every count zero,
 * which it posts as NULL) is no interaction: `getInstance` returns none, the frame host reports
 * the PCI failed, and a broken item is seen, never shown wrong.
 *
 * **Why a script.** This file is the module file with types (`#plate/alpha/pci-modules.ts` says
 * why): it runs in the PCI's sandboxed frame, which loads none of plate's modules or styles, so it
 * imports no value and exports nothing, its one statement is the AMD `define` the frame's loader
 * runs, and every helper is inside the factory, which reaches nothing but the frame's globals and
 * the context its `define` hands it.
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/impl
 */
import type { PciJson } from "#plate/pci/json.ts";
import type { BoundConfiguration } from "#plate/ui/portable-custom/protocol.ts";

/**
 * A kind of base-ten piece, by the name the supply gives it.
 */
type Kind = "cubes" | "flats" | "rods";

/**
 * Where a piece lies: in the tray, or on the mat.
 */
type Place = "mat" | "tray";

/**
 * One piece of the supply: its kind and the group that draws it, which keeps its identity, and so
 * its focus, wherever it moves.
 */
interface Piece {
  readonly element: SVGGElement;
  readonly kind: Kind;
  /**
   * The piece's accessible name in each place, as the item writes it.
   */
  readonly names: Readonly<Record<Place, string>>;
}

/**
 * A point in the drawing's own units.
 */
interface Point {
  readonly x: number;
  readonly y: number;
}

/**
 * A kind's block of slots in a mat, in cubes from the mat's inner corner: its top left corner, the
 * slots in a row, its rows, and its whole width and height.
 */
interface Slots {
  readonly columns: number;
  readonly height: number;
  readonly rows: number;
  readonly width: number;
  readonly x: number;
  readonly y: number;
}

/**
 * What a press began on: a piece, one of the two mats, or nothing of the interaction's.
 */
type Target =
  | { readonly kind: "beside" }
  | { readonly kind: "piece"; readonly piece: Piece }
  | { readonly kind: "place"; readonly place: Place };

/**
 * What the child's hand holds between taps: nothing; a chosen piece, ringed, which the next tap on
 * the other mat moves there; or nothing, having just set a piece down on a mat by a tap, so the
 * next tap there is that gesture's second tap, a double tap's, which does nothing but empty the
 * hand.
 */
type Hand =
  | { readonly kind: "chosen"; readonly piece: Piece }
  | { readonly kind: "empty" }
  | { readonly kind: "set-down"; readonly place: Place };

/**
 * A piece of a kind laid at a corner, in cubes.
 */
interface Laid {
  readonly at: Point;
  readonly kind: Kind;
}

/**
 * Where a piece lies: its place, and its top left corner there, in cubes.
 */
interface Spot {
  readonly at: Point;
  readonly place: Place;
}

/**
 * The gesture that moves a piece: a tap on the other mat, or a drop at the corner its copy was let
 * go at, in cubes.
 */
type Moved = { readonly at: Point; readonly kind: "dropped" } | { readonly kind: "tapped" };

/**
 * What a press began on, and the offset from the pressed piece's corner to the pointer.
 */
interface Pressed {
  readonly grab: Point;
  readonly target: Target;
}

/**
 * The PCI object `getInstance` returns, as the PCI contract names its members.
 */
interface Interaction {
  readonly checkValidity: () => boolean;
  readonly getCustomValidity: () => string;
  readonly getResponse: () => PciJson;
  readonly getState: () => PciJson;
  readonly oncompleted: () => void;
  readonly setStatus: (status: string) => void;
}

/**
 * The configuration the frame's bridge hands `getInstance`: the island's, with the bridge's own
 * `onready` and `ondone`.
 */
interface Configuration extends BoundConfiguration {
  readonly ondone: (
    interaction: Interaction,
    response: PciJson,
    state: PciJson,
    status: string,
  ) => void;
  readonly onready: (interaction: Interaction, state: PciJson) => void;
}

/**
 * The `qtiCustomInteractionContext` the module's `define` is handed: `register` takes the factory.
 */
interface InteractionContext {
  readonly register: (factory: {
    readonly getInstance: (
      dom: HTMLElement,
      configuration: Configuration,
      state: unknown,
    ) => Interaction | undefined;
    readonly typeIdentifier: string;
  }) => void;
}

/**
 * AMD's `define` as the frame's loader gives it to a module's script
 * (`#plate/ui/portable-custom/frame-boot.ts`): the module is anonymous, named by the route that
 * loads it, and its one dependency is the bridge.
 *
 * @param dependencies The module's dependencies, by id.
 * @param factory What the loader calls with them.
 */
declare function define(
  dependencies: readonly ["qtiCustomInteractionContext"],
  factory: (context: InteractionContext) => void,
): void;

define(["qtiCustomInteractionContext"], (context) => {
  "use strict";
  /// <shared press>
  /**
   * What a module that moves things by dragging hands the one press recognizer: its board, how far
   * a press travels on the screen, in CSS pixels, before it is a drag, and what each gesture does.
   * Every point it hands back is in the board's own units.
   */
  interface PressHandlers<T> {
    readonly board: SVGSVGElement;
    readonly dragDistance: number;
    readonly pressable: (event: PointerEvent, at: DOMPoint) => T | undefined;
    readonly onTap: (pressed: T) => void;
    readonly onLift: (pressed: T, at: DOMPoint) => void;
    readonly onCarry: (pressed: T, at: DOMPoint) => void;
    readonly onDrop: (pressed: T, at: DOMPoint, event: PointerEvent) => void;
    readonly onAbandon: (pressed: T) => void;
  }

  /**
   * A press under way: its pointer, what it began on, where on the screen it began, whether it has
   * become a drag, the matrix from the screen to the board read once as it began (the board does
   * not move under a press, so no move reads the layout), the pointer's newest point on the board,
   * and the animation frame that will next carry the drag there, 0 for none.
   */
  interface PressUnderWay<T> {
    readonly pointer: number;
    readonly pressed: T;
    readonly start: { readonly x: number; readonly y: number };
    readonly toBoard: DOMMatrix | undefined;
    dragging: boolean;
    frame: number;
    newest: DOMPoint;
  }

  /**
   * The one press recognizer of Alpha's PCI modules that drag (generated into each from
   * `alpha/pci-press.part`, byte for byte): Pointer Events alone, so a mouse, a finger and
   * a pen are one pointer, with the board's capture from the press on (the board's style gives it
   * `touch-action: none`, so the browser takes no touch that starts on it).
   *
   * - A press begins with the main button, or a finger or a pen, on what `pressable` names, by any
   *   pointer; a press beginning while another stands ends that one first, with no gesture, so one
   *   press is open at a time and a press whose release was lost never holds off the next.
   * - A press is a tap until it travels `dragDistance` from where it went down, on the screen, read
   *   at every move and at the release, so a flick whose moves the browser folded into its release
   *   is a drag all the same; past it, the press is a drag: `onLift` once, then `onCarry` once an
   *   animation frame at the pointer's newest point, then `onDrop` at the release.
   * - A press ends with no gesture (`onAbandon`) when its pointer moves with no button held (its
   *   release was taken by something outside the frame), is cancelled, loses the board's capture,
   *   or the window loses focus; and the board refuses the context menu, so none takes a release.
   *
   * @param handlers What the module's gestures do.
   * @param signal Ends every listener, as when the host completes the PCI.
   * @returns The press under way's end, with no gesture, for a status that takes no input.
   */
  const pressRecognizer = <T>(handlers: PressHandlers<T>, signal: AbortSignal): (() => void) => {
    const { board } = handlers;
    const view = board.ownerDocument.defaultView;
    let press: PressUnderWay<T> | undefined;

    const boardPoint = (event: PointerEvent, toBoard: DOMMatrix | undefined): DOMPoint =>
      new DOMPoint(event.clientX, event.clientY).matrixTransform(toBoard);

    const travelled = (event: PointerEvent, under: PressUnderWay<T>): boolean =>
      under.dragging ||
      Math.hypot(event.clientX - under.start.x, event.clientY - under.start.y) >=
        handlers.dragDistance;

    const close = (): PressUnderWay<T> | undefined => {
      const closed = press;

      if (closed !== undefined && closed.frame !== 0) {
        view?.cancelAnimationFrame(closed.frame);
      }

      press = undefined;

      return closed;
    };

    const abandon = (): void => {
      const closed = close();

      if (closed !== undefined) {
        handlers.onAbandon(closed.pressed);
      }
    };

    board.addEventListener(
      "pointerdown",
      (event: PointerEvent) => {
        if (event.button !== 0) {
          return;
        }

        const toBoard = board.getScreenCTM()?.inverse();
        const at = boardPoint(event, toBoard);
        const pressed = handlers.pressable(event, at);

        if (pressed === undefined) {
          return;
        }

        abandon();
        board.setPointerCapture(event.pointerId);
        press = {
          dragging: false,
          frame: 0,
          newest: at,
          pointer: event.pointerId,
          pressed,
          start: { x: event.clientX, y: event.clientY },
          toBoard,
        };
      },
      { signal },
    );

    board.ownerDocument.addEventListener(
      "pointermove",
      (event: PointerEvent) => {
        const under = press;

        if (under?.pointer !== event.pointerId) {
          return;
        }

        if (event.buttons === 0) {
          abandon();

          return;
        }

        under.newest = boardPoint(event, under.toBoard);

        if (!under.dragging) {
          if (travelled(event, under)) {
            under.dragging = true;
            handlers.onLift(under.pressed, under.newest);
          }

          return;
        }

        if (under.frame === 0) {
          under.frame =
            view?.requestAnimationFrame(() => {
              under.frame = 0;
              handlers.onCarry(under.pressed, under.newest);
            }) ?? 0;
        }
      },
      { signal },
    );

    board.addEventListener(
      "pointerup",
      (event: PointerEvent) => {
        const under = press;

        if (under?.pointer !== event.pointerId) {
          return;
        }

        const dragged = travelled(event, under);
        const at = boardPoint(event, under.toBoard);

        close();

        if (dragged) {
          handlers.onDrop(under.pressed, at, event);
        } else {
          handlers.onTap(under.pressed);
        }
      },
      { signal },
    );

    const endUnseen = (event: PointerEvent): void => {
      if (press?.pointer === event.pointerId) {
        abandon();
      }
    };

    board.addEventListener("pointercancel", endUnseen, { signal });
    board.addEventListener("lostpointercapture", endUnseen, { signal });
    view?.addEventListener("blur", abandon, { signal });
    board.addEventListener(
      "contextmenu",
      (event: MouseEvent) => {
        event.preventDefault();
      },
      { signal },
    );

    return abandon;
  };
  /// </shared press>
  const svgNamespace = "http://www.w3.org/2000/svg";
  /**
   * The kinds, in place order, the order a response lists their counts in.
   */
  const kinds: readonly Kind[] = ["flats", "rods", "cubes"];
  /**
   * The places, the tray first: the order the mats stand in, left to right.
   */
  const places: readonly Place[] = ["tray", "mat"];
  /**
   * Each kind's size in cubes, the step from one slot to the next across and down, and its slots
   * in a row given its supply.
   */
  const extents = {
    cubes: {
      across: 2,
      columns: (count: number) => Math.min(count, 5),
      down: 2,
      height: 1,
      width: 1,
    },
    flats: {
      across: 11,
      columns: (count: number) => Math.ceil(Math.sqrt(count)),
      down: 11,
      height: 10,
      width: 10,
    },
    rods: {
      across: 2,
      columns: (count: number) => Math.min(count, 10),
      down: 11,
      height: 10,
      width: 1,
    },
  } as const;
  /**
   * The viewBox units a cube's side takes, so the outlines' widths read as pixels at that size.
   */
  const unit = 20;
  /**
   * The most CSS pixels a cube's side takes, however wide the frame is.
   */
  const largestCube = 24;
  /**
   * The cubes the child's own placing keeps between two pieces and between a piece and its mat's
   * edge, a ring's half cube on each side, so no piece's ring, which takes its presses, ever
   * reaches over another piece's; the cubes between a mat's edge and its pieces as they start,
   * between the two mats, between the rods and the cubes, and between the flats and the band of
   * rods and cubes below them.
   */
  const spacing = { apart: 1, band: 1.5, between: 2, mat: 1.5 } as const;
  /**
   * The colours: the blocks' blue and their outline (drawing guide, rule 8), the mats' surface and
   * edges, and the ring of a chosen piece and of the mat it can go to.
   */
  const colours = {
    block: "#4aa3df",
    chosen: "#1d6fd1",
    mat: "#333333",
    outline: "#333333",
    surface: "#ffffff",
    tray: "#bbbbbb",
  } as const;
  /**
   * How far, in CSS pixels, a press moves before it is a drag rather than a tap.
   */
  const dragDistance = 8;
  /**
   * The frame's own styles: no margin round the drawing, the ring of a chosen or focused piece and
   * of the mat a piece can go to, and the piece a drag lifted.
   */
  const styles = `
    body { margin: 0; }
    svg { display: block; width: 100%; height: auto; user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent; touch-action: none; }
    [data-piece] { cursor: grab; outline: none; }
    [data-ring] { fill: transparent; stroke: none; }
    [data-piece][aria-pressed="true"] [data-ring] { stroke: ${colours.chosen}; stroke-width: 4; }
    [data-piece]:focus-visible [data-ring] { stroke: ${colours.chosen}; stroke-width: 3; stroke-dasharray: 6 4; }
    [data-piece][data-lifted] { opacity: 0.35; }
    [data-place] { cursor: pointer; outline: none; }
    [data-place]:focus-visible { stroke-dasharray: 10 6; }
    [data-place][data-ready] { stroke: ${colours.chosen}; stroke-width: 6; }
    [aria-disabled="true"] [data-piece], [aria-disabled="true"] [data-place] { cursor: default; }
  `;

  /**
   * Report whether a value is a JSON object whose members can be read.
   *
   * @param value The value.
   * @returns Whether it is.
   */
  const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
    typeof value === "object" && value !== null && !Array.isArray(value);

  /**
   * The `data-*` attributes the QTI 3.0.1 ASI schema declares on a portable custom interaction
   * (`data-catalog-idref`, `data-qti-suppress-tts`, of `BasePromptInteractionDType`), by the name
   * HTML's `dataset` gives each: the delivery system's, never this module's, so passed over.
   */
  const qtiOwn: ReadonlySet<string> = new Set(["catalogIdref", "qtiSuppressTts"]);

  /**
   * Each kind's property, by the name HTML's `dataset` gives its `data-*` attribute, with the most
   * pieces of that kind a supply may offer, and whether every supply offers it.
   */
  const supplied: Readonly<
    Record<Kind, { readonly most: number; readonly name: string; readonly required: boolean }>
  > = {
    cubes: { most: 19, name: "supplyCubes", required: true },
    flats: { most: 9, name: "supplyFlats", required: false },
    rods: { most: 19, name: "supplyRods", required: true },
  };

  /**
   * The properties naming each kind's pieces in each place, by dataset name, written exactly when
   * the supply offers the kind.
   */
  const pieceNames: Readonly<Record<Kind, Readonly<Record<Place, string>>>> = {
    cubes: { mat: "cubeOnMatName", tray: "cubeInTrayName" },
    flats: { mat: "flatOnMatName", tray: "flatInTrayName" },
    rods: { mat: "rodOnMatName", tray: "rodInTrayName" },
  };

  /**
   * The properties naming the two mats, by dataset name.
   */
  const placeNames: Readonly<Record<Place, string>> = { mat: "matName", tray: "trayName" };

  /**
   * The item's properties refused: one is neither a kind's nor QTI's own, a kind every supply
   * offers is left out, or a count is no such number. `getInstance` throwing is the PCI contract's
   * one failure: the frame host reports the PCI `failed`.
   */
  class BuildWithBlocksRefusedError extends Error {
    override readonly name = "BuildWithBlocksRefusedError";
  }

  /**
   * Refuse the item's properties: the frame host reports the error as the reason the PCI cannot
   * run.
   *
   * @param reason One sentence naming what is wrong.
   * @returns Never.
   * @throws {BuildWithBlocksRefusedError} Always.
   */
  const refuse = (reason: string): never => {
    throw new BuildWithBlocksRefusedError(`build-with-blocks: ${reason}`);
  };

  /**
   * Write a property's dataset name as the attribute an item writes, `supplyRods` as
   * `data-supply-rods`.
   *
   * @param name The dataset name.
   * @returns The attribute's name.
   */
  const attributeOf = (name: string): string =>
    `data-${Array.from(name, (character) =>
      character >= "A" && character <= "Z" ? `-${character.toLowerCase()}` : character,
    ).join("")}`;

  /**
   * List attributes as a sentence writes them: `a`, `a and b`, `a, b and c`.
   *
   * @param attributes The attributes.
   * @returns The list.
   */
  const listOf = (attributes: readonly string[]): string =>
    attributes.length < 2
      ? attributes.join("")
      : `${attributes.slice(0, -1).join(", ")} and ${attributes.slice(-1).join("")}`;

  /**
   * Read the item's supply from its properties, by the name HTML's `dataset` gives each `data-*`
   * attribute: `supplyRods` and `supplyCubes`, each required, from 1 to 19, and `supplyFlats` when
   * flats are offered, from 1 to 9, each in decimal digits without a sign or a leading zero, and no
   * property beside them but QTI's own.
   *
   * @param properties The element's `data-*` attributes, by dataset name.
   * @returns Each kind the properties offer with its count, in place order.
   * @throws {BuildWithBlocksRefusedError} When a property is neither a kind's nor QTI's own, when a required kind is
   *   missing, or when a count is no such number, naming it.
   */
  const supplyOf = (properties: Readonly<Record<string, string>>): ReadonlyMap<Kind, number> => {
    const reads = [
      ...kinds.flatMap((kind) => [
        supplied[kind].name,
        pieceNames[kind].mat,
        pieceNames[kind].tray,
      ]),
      placeNames.mat,
      placeNames.tray,
    ];
    const stray = Object.keys(properties).filter(
      (name) => !reads.includes(name) && !qtiOwn.has(name),
    );

    if (stray.length > 0) {
      refuse(
        `the properties ${stray.map(attributeOf).join(", ")} are not this module's; it reads ${listOf(reads.map(attributeOf))} alone.`,
      );
    }

    return new Map(
      kinds.flatMap((kind) => {
        const { most, name, required } = supplied[kind];
        const written = properties[name];

        if (written === undefined) {
          return required
            ? refuse(`${attributeOf(name)} is absent; every supply offers ${kind}.`)
            : [];
        }

        return /^[1-9]\d?$/u.test(written) && Number(written) <= most
          ? [[kind, Number(written)] as const]
          : refuse(
              `${attributeOf(name)} is "${written}", not a whole number from 1 to ${String(most)} without a sign or a leading zero.`,
            );
      }),
    );
  };

  /**
   * Read a property that writes an accessible name, which the module sets verbatim.
   *
   * @param properties The element's `data-*` attributes, by dataset name.
   * @param name The property's dataset name.
   * @returns The name.
   * @throws {BuildWithBlocksRefusedError} When it is absent, empty or padded, naming it.
   */
  const nameOf = (properties: Readonly<Record<string, string>>, name: string): string => {
    const written = properties[name];

    return written !== undefined && written !== "" && written.trim() === written
      ? written
      : refuse(
          `${attributeOf(name)} is ${written === undefined ? "absent" : `"${written}"`}, no accessible name: write at least one character with no space at either end.`,
        );
  };

  /**
   * Read the item's names: the two mats', and each offered kind's pieces' in each place; a kind the
   * supply does not offer names none of its pieces.
   *
   * @param properties The element's `data-*` attributes, by dataset name.
   * @param supply The supply.
   * @returns The names.
   * @throws {BuildWithBlocksRefusedError} When a name is absent, empty or padded, or names the
   *   pieces of a kind the supply does not offer, naming it.
   */
  const namesOf = (
    properties: Readonly<Record<string, string>>,
    supply: ReadonlyMap<Kind, number>,
  ) => {
    const pieces = new Map(
      kinds.flatMap((kind) => {
        const { mat, tray } = pieceNames[kind];

        if (supply.has(kind)) {
          return [
            [
              kind,
              { mat: nameOf(properties, mat), tray: nameOf(properties, tray) } satisfies Record<
                Place,
                string
              >,
            ] as const,
          ];
        }

        const unoffered = [mat, tray].find((name) => properties[name] !== undefined);

        return unoffered === undefined
          ? []
          : refuse(
              `${attributeOf(unoffered)} names the ${kind}, but ${attributeOf(supplied[kind].name)} is absent; write both, or neither.`,
            );
      }),
    );

    return {
      mat: nameOf(properties, placeNames.mat),
      pieces,
      tray: nameOf(properties, placeNames.tray),
    };
  };

  /**
   * Read the counts on the mat from a response's Appendix C JSON, as plate reads an `ordered`
   * integer response (`#plate/pci/json.ts`, J4 and J6): nothing bound, a `list` of `null` or an
   * empty `integer` list is NULL, an empty mat; a list of integers is the count of each kind of the
   * supply, in place order, none past its kind's supply, and not every one zero, since the PCI
   * posts an empty mat as NULL. Any other JSON, a NULL form of another cardinality among it, is a
   * value the PCI could not have posted: none.
   *
   * @param bound The JSON, as the host binds the response or gives the state.
   * @param supply The supply.
   * @returns The count on the mat of each kind of the supply; none when the JSON is no such value.
   */
  const placedOf = (
    bound: unknown,
    supply: ReadonlyMap<Kind, number>,
  ): ReadonlyMap<Kind, number> | undefined => {
    const empty = new Map([...supply.keys()].map((kind) => [kind, 0] as const));

    if (bound === undefined) {
      return empty;
    }

    if (!isRecord(bound)) {
      return undefined;
    }

    const list = Object.keys(bound).length === 1 ? bound["list"] : undefined;

    if (list === null) {
      return empty;
    }

    const members = isRecord(list) && Object.keys(list).length === 1 ? list["integer"] : undefined;
    const counts: readonly unknown[] = Array.isArray(members) ? members : [];

    if (Array.isArray(members) && counts.length === 0) {
      return empty;
    }

    const placed = new Map(
      [...supply].flatMap(([kind, most], index) => {
        const count = counts[index];

        return Number.isSafeInteger(count) && Number(count) >= 0 && Number(count) <= most
          ? [[kind, Number(count)] as const]
          : [];
      }),
    );

    return counts.length === supply.size &&
      placed.size === supply.size &&
      [...placed.values()].some((count) => count > 0)
      ? placed
      : undefined;
  };

  /**
   * Build one instance into its `dom`.
   *
   * @param dom The element the PCI is handed.
   * @param configuration Its configuration.
   * @param state The state the host gives, if any.
   * @returns The PCI object; none when the bound response does not decode.
   * @throws {BuildWithBlocksRefusedError} When the supply does not decode, naming why.
   */
  const instanceOf = (
    dom: HTMLElement,
    configuration: Configuration,
    state: unknown,
  ): Interaction | undefined => {
    const supply = supplyOf(configuration.properties);
    const names = namesOf(configuration.properties, supply);
    const placed = placedOf(
      state ?? configuration.boundTo[configuration.responseIdentifier],
      supply,
    );

    if (placed === undefined) {
      return undefined;
    }

    const page = dom.ownerDocument;
    const present = [...supply.keys()];

    /**
     * Give a kind's supply.
     *
     * @param kind The kind.
     * @returns Its count, 0 for a kind the supply does not name.
     */
    const countOf = (kind: Kind): number => supply.get(kind) ?? 0;

    /**
     * Lay out a kind's block of slots for its whole supply, at a corner.
     *
     * @param kind The kind.
     * @param x The block's left edge, in cubes.
     * @param bottom The block's bottom edge, in cubes.
     * @returns The block.
     */
    const slotsOf = (kind: Kind, x: number, bottom: number): Slots => {
      const extent = extents[kind];
      const columns = extent.columns(countOf(kind));
      const rows = columns === 0 ? 0 : Math.ceil(countOf(kind) / columns);
      const height = rows === 0 ? 0 : (rows - 1) * extent.down + extent.height;
      const width = columns === 0 ? 0 : (columns - 1) * extent.across + extent.width;

      return { columns, height, rows, width, x, y: bottom - height };
    };

    const measured = {
      cubes: slotsOf("cubes", 0, 0),
      flats: slotsOf("flats", 0, 0),
      rods: slotsOf("rods", 0, 0),
    } as const;
    const rodsGap = measured.rods.width === 0 || measured.cubes.width === 0 ? 0 : spacing.between;
    const bottom =
      (measured.flats.height === 0 ? 0 : measured.flats.height + spacing.band) +
      Math.max(measured.rods.height, measured.cubes.height);
    const blocks: Readonly<Record<Kind, Slots>> = {
      cubes: slotsOf("cubes", measured.rods.width + rodsGap, bottom),
      flats: slotsOf("flats", 0, measured.flats.height),
      rods: slotsOf("rods", 0, bottom),
    };
    const matWidth =
      Math.max(measured.flats.width, measured.rods.width + rodsGap + measured.cubes.width) +
      2 * spacing.mat;
    const matHeight = bottom + 2 * spacing.mat;
    const corners: Readonly<Record<Place, number>> = { mat: matWidth + spacing.between, tray: 0 };
    const wholeWidth = 2 * matWidth + spacing.between;
    /**
     * Where the drawing divides between the two mats, in cubes: the middle of the gap between them,
     * so every point of the drawing belongs to the mat on its side and no line the child cannot see
     * divides a mat.
     */
    const divide = matWidth + spacing.between / 2;

    /**
     * Give the top left corner of a slot of a kind in a place, in cubes.
     *
     * @param kind The kind.
     * @param place The place.
     * @param slot The slot's number, from the bottom row's left end.
     * @returns The corner.
     */
    const slotCorner = (kind: Kind, place: Place, slot: number): Point => {
      const extent = extents[kind];
      const block = blocks[kind];

      return {
        x: corners[place] + spacing.mat + block.x + (slot % block.columns) * extent.across,
        y:
          spacing.mat + block.y + (block.rows - 1 - Math.floor(slot / block.columns)) * extent.down,
      };
    };
    let { status } = configuration;
    let hand: Hand = { kind: "empty" };
    let dragged: Piece | undefined;
    /**
     * The press recognizer's listeners, ended when the host completes the PCI, and its end of the
     * press under way, with no gesture, which a status that takes no input calls; set once the
     * recognizer listens.
     */
    const listening = new AbortController();
    const pressing = { end: (): void => {} };

    /**
     * Make an SVG element with its attributes, appended to its parent.
     *
     * @param name The element's name.
     * @param attributes Its attributes.
     * @param parent Its parent.
     * @returns The element.
     */
    const svgElement = <K extends keyof SVGElementTagNameMap>(
      name: K,
      attributes: Readonly<Record<string, number | string>>,
      parent: Element,
    ): SVGElementTagNameMap[K] => {
      const made = page.createElementNS(svgNamespace, name);

      for (const [key, value] of Object.entries(attributes)) {
        made.setAttribute(key, String(value));
      }

      parent.append(made);

      return made;
    };

    /**
     * Draw a piece of a kind at the origin: its body and the lines between its cubes.
     *
     * @param kind The kind.
     * @param parent The group it is drawn in.
     */
    const drawPiece = (kind: Kind, parent: Element): void => {
      const extent = extents[kind];

      svgElement(
        "rect",
        {
          fill: colours.block,
          height: extent.height * unit,
          stroke: colours.outline,
          "stroke-width": 2,
          width: extent.width * unit,
        },
        parent,
      );

      for (let line = 1; line < extent.height; line += 1) {
        svgElement(
          "line",
          {
            stroke: colours.outline,
            "stroke-width": kind === "flats" ? 1 : 1.5,
            x1: 0,
            x2: extent.width * unit,
            y1: line * unit,
            y2: line * unit,
          },
          parent,
        );
      }

      for (let line = 1; line < extent.width; line += 1) {
        svgElement(
          "line",
          {
            stroke: colours.outline,
            "stroke-width": 1,
            x1: line * unit,
            x2: line * unit,
            y1: 0,
            y2: extent.height * unit,
          },
          parent,
        );
      }
    };

    const style = page.createElement("style");

    style.textContent = styles;
    page.head.append(style);
    dom.replaceChildren();

    const svg = svgElement(
      "svg",
      {
        role: "group",
        viewBox: [-unit / 4, -unit / 4, (wholeWidth + 0.5) * unit, (matHeight + 0.5) * unit].join(
          " ",
        ),
      },
      dom,
    );

    svg.style.maxWidth = `${String((wholeWidth + 0.5) * largestCube)}px`;

    const mats: Readonly<Record<Place, SVGRectElement>> = {
      mat: svgElement(
        "rect",
        {
          "aria-label": names.mat,
          "data-place": "mat",
          fill: colours.surface,
          height: matHeight * unit,
          role: "button",
          rx: unit,
          stroke: colours.mat,
          "stroke-width": 3,
          tabindex: 0,
          width: matWidth * unit,
          x: corners.mat * unit,
          y: 0,
        },
        svg,
      ),
      tray: svgElement(
        "rect",
        {
          "aria-label": names.tray,
          "data-place": "tray",
          fill: colours.surface,
          height: matHeight * unit,
          role: "button",
          rx: unit,
          stroke: colours.tray,
          "stroke-width": 3,
          tabindex: 0,
          width: matWidth * unit,
          x: 0,
          y: 0,
        },
        svg,
      ),
    };
    /**
     * Each piece of the supply, by the group that draws it.
     */
    const owners = new Map<Element, Piece>();
    /**
     * Where each piece lies: its place and its top left corner there, in cubes. The first `placed`
     * pieces of each kind start in the mat's first slots, the rest in the tray's; after that a
     * piece lies wherever the child set it down.
     */
    const spots = new Map<Piece, Spot>();

    for (const [kind, named] of names.pieces) {
      const extent = extents[kind];
      const onMat = placed.get(kind) ?? 0;

      for (let index = 0; index < countOf(kind); index += 1) {
        const element = svgElement(
          "g",
          { "data-kind": kind, "data-piece": "", role: "button" },
          svg,
        );
        const piece = { element, kind, names: named };

        svgElement(
          "rect",
          {
            "data-ring": "",
            height: (extent.height + 1) * unit,
            rx: unit / 3,
            width: (extent.width + 1) * unit,
            x: -unit / 2,
            y: -unit / 2,
          },
          element,
        );
        drawPiece(kind, element);
        owners.set(element, piece);
        spots.set(
          piece,
          index < onMat
            ? { at: slotCorner(kind, "mat", index), place: "mat" }
            : { at: slotCorner(kind, "tray", index - onMat), place: "tray" },
        );
      }
    }

    const overlay = svgElement("g", { "aria-hidden": "true", "pointer-events": "none" }, svg);

    /**
     * Give where a piece lies now.
     *
     * @param piece The piece.
     * @returns Its place.
     */
    const placeOf = (piece: Piece): Place => (spots.get(piece)?.place === "mat" ? "mat" : "tray");

    /**
     * Report whether the child may move pieces now.
     *
     * @returns Whether the PCI is interacting.
     */
    const interacting = (): boolean => status === "interacting";

    /**
     * Put every piece where it lies, with its name, focus and chosen state.
     */
    const settle = (): void => {
      for (const [piece, { at, place }] of spots) {
        piece.element.setAttribute(
          "transform",
          `translate(${String(at.x * unit)} ${String(at.y * unit)})`,
        );
        piece.element.setAttribute("aria-label", piece.names[place]);
        piece.element.setAttribute("tabindex", interacting() ? "0" : "-1");
        piece.element.setAttribute(
          "aria-pressed",
          String(hand.kind === "chosen" && piece === hand.piece),
        );
      }
    };

    /**
     * Put every piece where it lies, and mark the mat the chosen or dragged piece can go to.
     */
    const layout = (): void => {
      settle();

      const chosen = hand.kind === "chosen" ? hand.piece : undefined;
      const moving = dragged ?? chosen;
      const from = moving === undefined ? undefined : placeOf(moving);

      for (const place of places) {
        mats[place].toggleAttribute("data-ready", from !== undefined && from !== place);
      }

      svg.setAttribute("aria-disabled", String(!interacting()));
    };

    /**
     * Give the response: the count on the mat of each kind the supply offers, in place order, as an
     * ordered list of integers, or NULL for an empty mat.
     *
     * @returns The response in the Appendix C binding.
     */
    const response = (): PciJson => {
      const counts = present.map(
        (kind) =>
          [...spots].filter(([piece, spot]) => piece.kind === kind && spot.place === "mat").length,
      );

      return counts.every((count) => count === 0) ? { list: null } : { list: { integer: counts } };
    };

    /**
     * End a press: drop the dragged piece's copy, and set the lifted piece down.
     */
    const release = (): void => {
      overlay.replaceChildren();

      for (const piece of owners.values()) {
        delete piece.element.dataset["lifted"];
      }

      dragged = undefined;
    };

    const interaction: Interaction = {
      checkValidity: () => true,
      getCustomValidity: () => "",
      getResponse: response,
      getState: response,
      oncompleted: () => {
        status = "closed";
        hand = { kind: "empty" };
        pressing.end();
        listening.abort();
        release();
        layout();
        configuration.ondone(interaction, response(), response(), "closed");
      },
      setStatus: (next) => {
        status = next;
        hand = { kind: "empty" };
        pressing.end();
        release();
        layout();
      },
    };

    /**
     * Report whether two pieces' boxes, each a corner and a kind, stand closer than
     * {@link spacing}'s apart.
     *
     * @param a One piece's kind and corner.
     * @param b The other's.
     * @returns Whether they do.
     */
    const crowd = (a: Laid, b: Laid): boolean =>
      a.at.x < b.at.x + extents[b.kind].width + spacing.apart &&
      b.at.x < a.at.x + extents[a.kind].width + spacing.apart &&
      a.at.y < b.at.y + extents[b.kind].height + spacing.apart &&
      b.at.y < a.at.y + extents[a.kind].height + spacing.apart;

    /**
     * Give where a piece lands on a place: the corner nearest the one it was meant for at which it
     * lies inside the mat, {@link spacing}'s apart from its edge, and crowds no other piece there,
     * searched over the mat in steps of that spacing. After a drag the corner meant is the one it
     * was let go at, so it lies where the child set it down, or beside the pieces in the way; after
     * a tap, the first of its kind's slots that no piece crowds, so tapped pieces stand in tidy
     * groups. Where no corner is free, it lies at the one meant, kept inside the mat.
     *
     * @param piece The piece.
     * @param place Where it goes.
     * @param by The gesture.
     * @returns The corner, in cubes.
     */
    const landing = (piece: Piece, place: Place, by: Moved): Point => {
      const { kind } = piece;
      const extent = extents[kind];
      const others = [...spots].flatMap(([other, spot]) =>
        other !== piece && spot.place === place ? [{ at: spot.at, kind: other.kind }] : [],
      );
      const free = (at: Point): boolean => others.every((other) => !crowd({ at, kind }, other));
      const slotted = Array.from({ length: countOf(kind) }, (_, slot) =>
        slotCorner(kind, place, slot),
      );
      const meant =
        by.kind === "dropped" ? by.at : (slotted.find(free) ?? slotCorner(kind, place, 0));
      const left = corners[place] + spacing.apart;
      const right = corners[place] + matWidth - spacing.apart - extent.width;
      const lowest = matHeight - spacing.apart - extent.height;
      const within = {
        x: Math.min(Math.max(meant.x, left), right),
        y: Math.min(Math.max(meant.y, spacing.apart), lowest),
      };

      if (free(within)) {
        return within;
      }

      let nearest: Point | undefined;
      let distance = Number.POSITIVE_INFINITY;

      for (let x = left; x <= right; x += spacing.apart) {
        for (let y = spacing.apart; y <= lowest; y += spacing.apart) {
          const away = Math.hypot(x - within.x, y - within.y);

          if (away < distance && free({ x, y })) {
            nearest = { x, y };
            distance = away;
          }
        }
      }

      return nearest ?? within;
    };

    /**
     * Move a piece to a place, where it lands there ({@link landing}), leave the hand as the move
     * leaves it, and tell the host when the response changed, by
     * the PCI contract's event on the `dom`.
     *
     * @param piece The piece.
     * @param place Where it goes.
     * @param by The gesture: a tap, which leaves the hand set down on the place, or a drop at the
     *   corner the piece was let go at, in cubes, which leaves it empty.
     */
    const move = (piece: Piece, place: Place, by: Moved): void => {
      const from = placeOf(piece);

      spots.set(piece, { at: landing(piece, place, by), place });
      hand = by.kind === "dropped" ? { kind: "empty" } : { kind: "set-down", place };

      layout();

      if (from !== place) {
        dom.dispatchEvent(
          new CustomEvent("qti-interaction-changed", {
            bubbles: true,
            detail: { interaction, responseIdentifier: configuration.responseIdentifier },
          }),
        );
      }
    };

    /**
     * Give the mat a tap on a target lands on: a piece's place, or the mat tapped.
     *
     * @param target What was tapped.
     * @returns The place; none beside the mats.
     */
    const placeTapped = (target: Target): Place | undefined => {
      if (target.kind === "piece") {
        return placeOf(target.piece);
      }

      return target.kind === "place" ? target.place : undefined;
    };

    /**
     * Do what a tap on a target does, tap then tap: with a piece chosen, a tap on the other mat, on
     * its floor or on a piece lying on it, moves the chosen piece there and leaves the hand set
     * down on that mat; with the hand set down on a mat, the next tap there, a double tap's second,
     * only empties it; otherwise a tap on a piece chooses it (the chosen piece tapped again stays
     * chosen), and a tap on a mat's floor or beside the mats empties the hand.
     *
     * @param target What was tapped.
     */
    const tap = (target: Target): void => {
      const into = placeTapped(target);

      if (hand.kind === "chosen" && into !== undefined && into !== placeOf(hand.piece)) {
        move(hand.piece, into, { kind: "tapped" });
      } else {
        hand =
          target.kind === "piece" && !(hand.kind === "set-down" && hand.place === into)
            ? { kind: "chosen", piece: target.piece }
            : { kind: "empty" };
        layout();
      }
    };

    /**
     * Give up a press whose end the frame never heard, or that the browser cancelled: the piece a
     * drag lifted stays where it lay, so the mats show what the response says.
     */
    const abandon = (): void => {
      release();
      layout();
    };

    /**
     * Read what an event's target is part of.
     *
     * @param node The event's target.
     * @returns The piece or mat it is in, or beside them.
     */
    const targetOf = (node: EventTarget | null): Target => {
      const element = node instanceof Element ? node : undefined;
      const piece = owners.get(element?.closest("[data-piece]") ?? svg);
      const place = element?.closest("[data-place]");

      if (piece !== undefined) {
        return { kind: "piece", piece };
      }

      if (place === mats.mat || place === mats.tray) {
        return { kind: "place", place: place === mats.mat ? "mat" : "tray" };
      }

      return { kind: "beside" };
    };

    /**
     * Draw the dragged piece's copy at a point: its corner where the pointer holds it.
     *
     * @param point The pointer, in the drawing's units.
     * @param grab The offset from the piece's corner to the pointer.
     */
    const drawCopy = (point: Point, grab: Point): void => {
      overlay.firstElementChild?.setAttribute(
        "transform",
        `translate(${String(point.x - grab.x)} ${String(point.y - grab.y)})`,
      );
    };

    /**
     * Give where a dragged piece is let go: the corner its copy is drawn at, in cubes, and the
     * place its middle lies on, the drawing divided between the mats at {@link divide}, so a piece
     * is set down on the mat the child sees it over, wherever on that mat and wherever the pointer
     * holds it.
     *
     * @param piece The piece.
     * @param point The pointer, in the drawing's units.
     * @param grab The offset from the piece's corner to the pointer, in the drawing's units.
     * @returns The place and the corner.
     */
    const letGo = (piece: Piece, point: Point, grab: Point) => {
      const at = { x: (point.x - grab.x) / unit, y: (point.y - grab.y) / unit };

      const place: Place = at.x + extents[piece.kind].width / 2 >= divide ? "mat" : "tray";

      return { at, place };
    };

    pressing.end = pressRecognizer<Pressed>(
      {
        board: svg,
        dragDistance,
        onAbandon: abandon,
        onCarry: ({ grab }, at) => {
          drawCopy(at, grab);
        },
        onDrop: ({ grab, target }, at) => {
          release();

          if (target.kind === "piece") {
            const landed = letGo(target.piece, at, grab);

            move(target.piece, landed.place, { at: landed.at, kind: "dropped" });
          }
        },
        onLift: ({ grab, target }, at) => {
          if (target.kind === "piece") {
            hand = { kind: "empty" };
            dragged = target.piece;
            drawPiece(target.piece.kind, svgElement("g", {}, overlay));
            drawCopy(at, grab);
            target.piece.element.dataset["lifted"] = "";
            layout();
          }
        },
        onTap: ({ target }) => {
          tap(target);
        },
        pressable: (event, at) => {
          if (!interacting()) {
            return;
          }

          const target = targetOf(event.target);
          const corner =
            target.kind === "piece"
              ? target.piece.element.transform.baseVal.consolidate()?.matrix
              : undefined;

          if (target.kind === "piece") {
            event.preventDefault();
          }

          return { grab: { x: at.x - (corner?.e ?? at.x), y: at.y - (corner?.f ?? at.y) }, target };
        },
      },
      listening.signal,
    );

    svg.addEventListener("keydown", (event) => {
      if (!interacting()) {
        return;
      }

      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        tap(targetOf(event.target));
      } else if (event.key === "Escape") {
        hand = { kind: "empty" };
        layout();
      }
    });

    layout();
    configuration.onready(interaction, response());

    return interaction;
  };

  context.register({
    getInstance: instanceOf,
    typeIdentifier: "urn:fdc:alpha.school:2026:build-with-blocks",
  });
});
