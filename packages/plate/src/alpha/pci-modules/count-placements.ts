/**
 * The counter tray, `urn:fdc:alpha.school:2026:count-placements`: a Portable Custom Interaction
 * (Q-16) module in which a child builds a set by moving identical counters from a tray onto a mat,
 * and which reports how many stand on the mat: the kindergarten mastery forms' counting item, whose
 * score is the count placed when the child submits.
 *
 * The module is content, not plate: an item names it through QTI 3.0.1's own module resolution, its
 * `module` attribute and a `qti-interaction-module` whose `primary-path` locates its file in the
 * item's package (`modules/count-placements` there, `.js` appended), and the frame host loads that
 * file in the PCI's sandboxed frame like any author's module. This file is that module with types
 * (`#plate/alpha/pci-modules.ts` says why): its one statement is the anonymous AMD `define` the
 * frame's loader runs, asking for the `qtiCustomInteractionContext` bridge, and every helper is
 * inside the factory, which reaches nothing but the bridge and the frame's globals.
 *
 * What the child sees and does:
 *
 * - **The screen.** The mat: an open dark rounded rectangle, or a double ten frame; a dashed arrow
 *   up; and the tray, which starts with `supply` identical counters. A counter is a picture, the
 *   item's: the interaction's markup is exactly one `img`, the counter, which the module shows as
 *   every counter at the picture's own size (its `width`, equal to its `height`, 44 to 64 CSS
 *   pixels, so a counter is never smaller than a finger's 44 pixel touch target; the board drawn to
 *   that scale, or narrower in a column too narrow for it, and never below 44 pixels a counter in
 *   the narrowest column the tray is drawn in), and never as a counter of its own. A picture the
 *   child is asked to match is the item body's, before the interaction, never the module's.
 * - **The answer is a count.** The one fact the tray reports is how many counters stand on the mat,
 *   from none to the whole supply; every counter is the same, so which one moved is no fact. Where
 *   each stands is the board's, never the answer's. A tray as it starts, or one bound to a stored
 *   count, draws its zones' own layout of their counts: groups of ten, five over five, as a ten
 *   frame holds them: rows of five, the group a child counts by, so a second row begins at the
 *   sixth counter, every row centred in its group; a supply over ten takes a second group beside
 *   the first, its eleventh counter beginning the second group's top row, so every board is two
 *   rows high whatever its supply, as tall as a supply of ten's, and grows only in width, its
 *   counters at the picture's size; the groups a zone's counters fill are centred across, their
 *   rows top to bottom.
 * - **A counter stays where it is let go** (R142), on the open mat and in the tray, by one rule for
 *   both (`setDownIn`): it stands where it was let go, moved only to keep the whole counter inside
 *   the zone and, as little as it must, to overlap no other counter; the counters already there do
 *   not move. A counter moved by a tap or the keyboard, which is let go nowhere, takes the first
 *   free place of the zone's layout. On the double ten frame the counters always fill the first
 *   cells, frame one before frame two, each top row first, left to right, its order being how a
 *   child counts it: frame two begun while frame one has an empty cell cannot be drawn, and a
 *   counter taken from the middle closes the cells up. The double ten frame holds twenty counters,
 *   and a supply is at most twenty, so every counter of the tray has a cell: no mat is ever full
 *   while the tray holds one.
 * - **Moving a counter.** Drag it from the tray and drop it on the mat, or tap it and then tap the
 *   mat; a counter on the mat goes back to the tray the same two ways. Mouse, touch and pen are one
 *   pointer, one gesture at a time (a finger resting off the board takes no part), read by one
 *   recognizer: a press on any of the board's buttons, a counter or a zone's background, is a tap
 *   of the button pressed until the pointer travels half a counter's side as the screen draws it
 *   (half the picture's width, in CSS pixels) from where it went down, read on every move and at
 *   the release. Past that, a press on a counter is a drag, which sets the counter down where it is
 *   let go over a zone, its own or the other, and puts it back anywhere else; a press on a
 *   background that travels is no gesture. A tap on a counter of the other zone while one is chosen
 *   counts as a tap on that zone. The board takes every touch that starts on it as the child's
 *   (`touch-action: none`), so a finger's drag moves a counter rather than the page. Each counter,
 *   and each zone, is a button for the keyboard (Enter or Space taps it).
 * - **The drawn box is the drop area.** A drag is let go over a zone when the counter, as it is drawn
 *   under the pointer (centred on it), touches the zone's drawn box, its outline included: a
 *   counter set down overlapping any edge of the mat lands on the mat, wherever its middle is. The
 *   test is the board's own geometry, the one rectangle each zone's outline is drawn on and the
 *   counter's side, never an element under the pointer or a margin of its own; the zones stand
 *   further apart than a counter's side, so no counter touches both. A counter let go touching
 *   neither goes back.
 * - **No count.** Nothing on the screen or in an accessible name is a numeral or a count, and the
 *   module is never told the target, so the mat cannot change when the target is reached.
 * - **A press that ends unseen.** A press whose pointer is cancelled or loses the board's capture,
 *   moves with no button held, or that another press on the board begins, ends with no gesture, so
 *   no press outlives its release; and no context menu opens on the board.
 * - **Completion.** Once the host completes the PCI (`oncompleted()`), a drag under way ends where it
 *   is, and the tray hears no more input.
 * - **Not interacting.** A tray the host shows in any status but `interacting` (a submitted test's
 *   review, closed, solution, suspended) shows the counters it is bound to (the child's answer, or
 *   in solution the correct response) and takes no input: its board says it is disabled, no part
 *   offers a hand or holds a tab stop, and it fires no change, not even for a stored answer it
 *   cannot read.
 *
 * Its response is the count, a single integer in the Appendix C binding (`{ "base": { "integer": n
 * } }`), which it fires as `qti-interaction-changed` on each move and returns from `getResponse()`;
 * the item's `match_correct` scores it. An empty mat is the tray as it starts, so its response is
 * the one an untouched tray gives, NULL (`{ "base": null }`): no answer, whenever the host reads
 * it, as a counter only chosen, or every counter placed and taken back, leaves the mat. A child who
 * comes back to the item (the configuration's `boundTo`) finds that many counters on the mat.
 *
 * Its properties are the element's `data-*` attributes, exactly two, each required (the attributes
 * QTI 3.0.1's schema itself gives the element, `data-catalog-idref` and `data-qti-suppress-tts`,
 * are the delivery system's, passed over; `data-ssml` is not among them, and is refused):
 * `data-supply`, the counters in the tray, a whole number from 1 to 20 (the double ten frame's
 * cells, the largest set a counter item builds); and `data-mat`, `open` or `double-ten-frame`. Any
 * other property, one malformed, or markup that is not the counter's one picture with `src`, `alt`,
 * `width`, `height` and `data-qti-suppress-tts="computer-read-aloud"` (an item carries exactly
 * these; a host may add its own), is the item's defect: `getInstance` throws, naming it, and the
 * frame host says the PCI cannot run.
 *
 * They are the properties its entry in `#plate/alpha/pci-modules.ts` records
 * (`countPlacements.properties`), which `generate-pci-modules.ts` writes the module's reader of
 * (`propertiesOf`) from: a property outside the record is refused naming it and every name the
 * module reads. The record's greatest supply is the double ten frame's twenty cells.
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/impl
 */
import type { PropertiesReadOf } from "#plate/alpha/pci-modules.ts";
import type { PciJson } from "#plate/pci/json.ts";
import type { BoundConfiguration } from "#plate/ui/portable-custom/protocol.ts";

/**
 * A PCI object as this module makes it: the readers the host calls and the completion it asks for.
 */
interface CounterTray {
  readonly getResponse: () => PciJson;
  readonly getState: () => PciJson;
  readonly oncompleted: () => void;
}

/**
 * The configuration the host hands `getInstance`: the bound configuration, and the host's own
 * `onready`, which the module calls once it is drawn.
 */
interface GivenConfiguration extends BoundConfiguration {
  readonly onready: (interaction: CounterTray, state: PciJson) => void;
}

/**
 * The `qtiCustomInteractionContext` bridge, as this module uses it: `register` alone.
 */
interface PciContext {
  readonly register: (factory: {
    readonly getInstance: (dom: HTMLElement, configuration: GivenConfiguration) => CounterTray;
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
  factory: (context: PciContext) => void,
): void;

define(["qtiCustomInteractionContext"], (context) => {
  "use strict";
  /// <properties>
  /**
   * The module's id, its entry's in `#plate/alpha/pci-modules.ts`, which a refusal names it by.
   */
  const moduleId = "count-placements";

  /**
   * The type identifier the factory serves, the items' `custom-interaction-type-identifier`.
   */
  const typeIdentifier = "urn:fdc:alpha.school:2026:count-placements";

  /**
   * The properties an item writes on the PCI's element, its `data-*` attributes, by the name HTML's
   * `dataset` gives each, as the bridge hands them.
   */
  type Written = Readonly<Record<string, string>>;

  /**
   * The item's configuration of the PCI refused: a property, the markup, or the state or the
   * response the PCI is handed, is none it reads. `getInstance` throwing is the PCI contract's one
   * failure: the frame's boot reports the PCI `failed`, with the message as its reason where the
   * browser shares the module script's errors with the frame (a frame of opaque origin sees a
   * cross-origin script's error as "Script error.").
   */
  class AlphaPciRefusedError extends Error {
    override readonly name = "AlphaPciRefusedError";
  }

  /**
   * Refuse the item's configuration: throw {@link AlphaPciRefusedError}, its message the PCI's
   * name, what breaks the rule, and the repair.
   *
   * @param detail What breaks the rule, and the repair.
   * @returns Never.
   * @throws {AlphaPciRefusedError} Always.
   */
  const refuse = (detail: string): never => {
    throw new AlphaPciRefusedError(`The ${moduleId} PCI (${typeIdentifier}) cannot run: ${detail}`);
  };

  /**
   * The properties QTI 3.0.1's schema declares on the element itself, by dataset name
   * (`data-catalog-idref`, `data-qti-suppress-tts`): the delivery system's, never the PCI's, so it
   * passes them over.
   */
  const qtiOwn: ReadonlySet<string> = new Set(["catalogIdref", "qtiSuppressTts"]);

  /**
   * Write a property's dataset name as the attribute an item writes, `perRow` as `data-per-row`.
   *
   * @param name The dataset name.
   * @returns The attribute's name.
   */
  const attributeOf = (name: string): string =>
    `data-${Array.from(name, (character) =>
      character >= "A" && character <= "Z" ? `-${character.toLowerCase()}` : character,
    ).join("")}`;

  /**
   * List names as a sentence writes them: `a`, `a and b`, `a, b and c`, or with `or`.
   *
   * @param names The names.
   * @param last The word before the last.
   * @returns The list.
   */
  const listOf = (names: readonly string[], last: "and" | "or"): string =>
    names.length < 2
      ? names.join("")
      : `${names.slice(0, -1).join(", ")} ${last} ${names.slice(-1).join("")}`;

  /**
   * Name a property's text as a refusal names it: `absent`, or the text in quotes.
   *
   * @param text The text, `undefined` when the item writes none.
   * @returns Its name.
   */
  const writingOf = (text: string | undefined): string =>
    text === undefined ? "absent" : `"${text}"`;

  /**
   * Read a whole number written as decimal digits, with no sign, no leading zero and no grouping.
   *
   * @param text The text.
   * @returns The number, `undefined` for a text that writes none.
   */
  const wholeIn = (text: string): number | undefined =>
    text !== "" &&
    (text === "0" || !text.startsWith("0")) &&
    Array.from(text).every((character) => character >= "0" && character <= "9")
      ? Number(text)
      : undefined;

  /**
   * Refuse the properties outside the module's record and QTI's own in one refusal, which names
   * each of them and every property the record holds.
   *
   * @param written The PCI's properties.
   * @param reads Every property the record holds.
   * @throws {AlphaPciRefusedError} When any is outside them.
   */
  const straysIn = (written: Written, reads: readonly string[]): void => {
    const strays = Object.keys(written).filter(
      (name) => !reads.includes(name) && !qtiOwn.has(name),
    );

    if (strays.length > 0) {
      refuse(
        `it writes ${listOf(strays.map(attributeOf), "and")}, which the PCI does not read: it reads ${listOf(reads.map(attributeOf), "and")} alone; remove each, or correct its name.`,
      );
    }
  };

  /**
   * Read a property that writes one of an enumeration's values.
   *
   * @param written The PCI's properties.
   * @param name The property's dataset name.
   * @param values The enumeration's values.
   * @returns The value.
   * @throws {AlphaPciRefusedError} When it is absent or none of the values.
   */
  const enumerationIn = <Value extends string>(
    written: Written,
    name: string,
    values: readonly Value[],
  ): Value => {
    const text = written[name];

    return (
      values.find((value) => value === text) ??
      refuse(
        `its property ${attributeOf(name)} is ${writingOf(text)}; write ${listOf(values, "or")}.`,
      )
    );
  };

  /**
   * Read a property that writes an integer from `least` to `most`: decimal digits with no sign,
   * no leading zero and no grouping.
   *
   * @param written The PCI's properties.
   * @param name The property's dataset name.
   * @param least Its least value.
   * @param most Its greatest value.
   * @returns The integer.
   * @throws {AlphaPciRefusedError} When it is absent, malformed or out of range.
   */
  const integerIn = (written: Written, name: string, least: number, most: number): number => {
    const text = written[name];
    const value = text === undefined ? undefined : wholeIn(text);

    return value !== undefined && value >= least && value <= most
      ? value
      : refuse(
          `its property ${attributeOf(name)} is ${writingOf(text)}; write a whole number from ${String(least)} to ${String(most)}, with no sign, no leading zero and no grouping.`,
        );
  };

  /**
   * Read the PCI's properties: each set its entry's record admits, and no other, each refusal
   * naming a property; written from the record by `generate-pci-modules.ts`. The module's rules
   * tying one property to another are its own.
   *
   * @param written The PCI's properties.
   * @returns The properties, each integer read as its number.
   * @throws {AlphaPciRefusedError} When they are no set the record admits.
   */
  const propertiesOf = (written: Written): PropertiesReadOf<"count-placements"> => {
    straysIn(written, ["mat", "supply"]);

    return {
      mat: enumerationIn(written, "mat", ["open", "double-ten-frame"]),
      supply: integerIn(written, "supply", 1, 20),
    };
  };
  /// </properties>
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
  const outline = "#333";
  const faint = "#c7cdd3";
  const chosen = "#1d6fd1";

  /**
   * A counter's side, on the mat, in a cell of the double ten frame and in the tray, and the gap
   * between two counters, in board units. The board is drawn so that a counter's side is the
   * counter's picture's own size in CSS pixels (its `width`), so every other length scales with it,
   * in any column at least as wide as the board drawn so.
   */
  const counterSide = 100;
  const gap = 36;
  const pitch = counterSide + gap;

  /**
   * The least and the greatest side of the counter's picture, in CSS pixels: a counter no smaller
   * than a finger's touch target, 44 pixels, and a tray of twenty that still fits a page.
   */
  const faceSides = { greatest: 64, least: 44 } as const;

  /**
   * The narrowest column the tray is drawn in, in CSS pixels: the player's item column in a 768 by
   * 1024 window, a tablet held upright. A board too wide to draw its counters at {@link faceSides}'s
   * least in it is refused, so in every column the tray is drawn in a counter is a touch target.
   */
  const narrowestColumn = 682;

  /**
   * The attributes the counter's picture carries, each required: what `img` needs to be drawn and
   * named, and QTI's own `data-qti-suppress-tts`, which keeps a reader from saying it.
   */
  const faceAttributes: ReadonlySet<string> = new Set([
    "alt",
    "data-qti-suppress-tts",
    "height",
    "src",
    "width",
  ]);

  /**
   * A zone's border and padding, its corner radius, and its least size, in board units: the open
   * mat two rows high and the tray one, the ten-frame mat its two frames and a margin. The open mat
   * and the tray are as wide as their groups ({@link groupZoneWidthOf}).
   */
  const border = 10;
  const padding = 40;
  const radius = 60;
  const inset = border + padding;
  const openHeight = 2 * pitch - gap + 2 * inset + 24;
  const tenFrameWidth = 1420;
  const tenFrameHeight = 360;
  const trayHeight = counterSide + 2 * inset + 20;

  /**
   * A ten frame's cell side, its two frames' gap, and the arrow's length, in board units.
   */
  const cell = 124;
  const frameGap = 70;
  const arrowLength = 120;

  /**
   * A ten frame's shape: two rows of five cells; the mat holds two frames side by side, twenty
   * cells.
   */
  const frameColumns = 5;
  const frameRows = 2;
  const frameCells = frameColumns * frameRows;
  const frameCount = 2;
  const tenFrameCells = frameCount * frameCells;

  /**
   * The counters a row of the tray or the open mat holds: five, the group a child counts by, so a
   * second row begins at the sixth counter whatever the supply: a row of six reads as six, not as
   * five and one more.
   */
  const perRow = 5;

  /**
   * The counters a group of the tray or the open mat holds, and its rows: ten, five over five, as a
   * ten frame holds them. A supply over ten takes a second group beside the first, never a third
   * row, so every board is as tall as a supply of ten's (a taller board pushed the counters, and
   * the question's own buttons, out of a 1280 by 800 window) and its counters stay at the picture's
   * size (a board drawn smaller to stay as tall drew them under a touch target).
   */
  const groupRows = 2;
  const perGroup = groupRows * perRow;

  /**
   * A group's width, in board units: a row of {@link perRow} counters at their pitch.
   */
  const groupWidth = perRow * pitch - gap;

  /**
   * The heights of a board's mat and tray, in board units.
   */
  interface ZoneHeights {
    readonly mat: number;
    readonly tray: number;
  }

  /**
   * The heights of the mat and the tray, in board units, when their counters stand in `rowsHigh`
   * rows: the open mat and the tray as tall as their rows, the ten-frame mat its frames.
   *
   * @param tenFrame Whether the mat is the double ten frame.
   * @param rowsHigh The rows the zone's counters stand in.
   * @returns The mat's and the tray's heights.
   */
  const zoneHeightsOf = (tenFrame: boolean, rowsHigh: number): ZoneHeights => {
    const block = rowsHigh * pitch - gap + 2 * inset;

    return {
      mat: tenFrame ? tenFrameHeight : Math.max(openHeight, block),
      tray: Math.max(trayHeight, block),
    };
  };

  /**
   * The board's height, in board units: the mat, the arrow and the tray, a gap either side of the
   * arrow and half a border at the top and the bottom.
   *
   * @param heights The mat's and the tray's heights.
   * @returns The board's height.
   */
  const boardHeightOf = (heights: ZoneHeights): number =>
    border / 2 + heights.mat + gap + arrowLength + gap + heights.tray + border / 2;

  /**
   * The width of the tray, and of the open mat, in board units: its groups side by side, a ten
   * frame's gap between two, and the zone's inset either side.
   *
   * @param groups The groups the zone's counters stand in.
   * @returns The zone's width.
   */
  const groupZoneWidthOf = (groups: number): number =>
    groups * groupWidth + (groups - 1) * frameGap + 2 * inset;

  /**
   * The board's two zones, the one list every zone-wide reading walks.
   */
  const zones = ["mat", "tray"] as const;

  type Zone = (typeof zones)[number];

  /**
   * Where a counter stands, its centre on the board.
   */
  interface Point {
    readonly x: number;
    readonly y: number;
  }

  /**
   * How a moved counter is set down: let go at a point of the board (a drag), or moved by a tap or
   * a key, with no point to go to.
   */
  type SetDown = { readonly at: Point; readonly kind: "let go" } | { readonly kind: "tapped" };

  /**
   * A counter moved by a tap or a key ({@link SetDown}).
   */
  const byTap: SetDown = { kind: "tapped" };

  /**
   * A rectangle of the board: a zone's inside, which its counters are laid out in, or the line a
   * zone's outline is drawn on.
   */
  interface Inside {
    readonly height: number;
    readonly left: number;
    readonly top: number;
    readonly width: number;
  }

  /**
   * One counter on the screen: its zone, and its index among the counters drawn there.
   */
  interface Place {
    readonly slot: number;
    readonly zone: Zone;
  }

  /**
   * One of the board's buttons a press can start on: a counter, with its element and its place, or
   * a zone's background.
   */
  type Pressed =
    | { readonly element: SVGElement; readonly kind: "counter"; readonly place: Place }
    | { readonly kind: "zone"; readonly zone: Zone };

  /**
   * Read the response a tray is bound to as the counters on its mat: none for no response or NULL
   * (`{ "base": null }`), the integer of `{ "base": { "integer": n } }` for a whole number from 1
   * to the supply (the module never reports 0: an empty mat is NULL). A value of another
   * cardinality than single, or a single value of another base type than integer, can only come
   * from a declaration that is not the single integer the tray answers: the item's defect, refused.
   * A single integer the tray could not have left (0 or below, past the supply, or no whole number)
   * is a stored answer gone wrong: the tray starts with an empty mat, says why on the console, and
   * is unreadable, so it tells the host its empty mat once it is ready; a wrong stored answer never
   * keeps the child from the item.
   *
   * @param bound The bound response, if any.
   * @param supply The tray's supply.
   * @returns The counters on the mat, and whether the bound value was unreadable.
   */
  const boundCount = (bound: unknown, supply: number) => {
    if (bound === undefined) {
      return { count: 0, unreadable: false };
    }

    const base =
      typeof bound === "object" &&
      bound !== null &&
      "base" in bound &&
      Object.keys(bound).length === 1
        ? bound.base
        : refuse(
            "the response it is bound to is no single value: its declaration is no single integer.",
          );

    if (base === null) {
      return { count: 0, unreadable: false };
    }

    const integer =
      typeof base === "object" && "integer" in base && Object.keys(base).length === 1
        ? base.integer
        : refuse(
            "the response it is bound to is no integer: its declaration is no single integer.",
          );

    if (
      typeof integer === "number" &&
      Number.isInteger(integer) &&
      integer >= 1 &&
      integer <= supply
    ) {
      return { count: integer, unreadable: false };
    }

    console.warn(
      `count-placements: the response it is bound to, ${JSON.stringify(integer)}, is no number of counters its tray holds. It starts with an empty mat.`,
    );

    return { count: 0, unreadable: true };
  };

  /**
   * Read the counter's picture, the interaction's markup: exactly one `img` and nothing else, with
   * every attribute {@link faceAttributes} names (an item carries exactly these, which its audit
   * holds; a host may add its own, as plate marks a picture not yet loaded), its
   * `data-qti-suppress-tts` `computer-read-aloud`, and a whole-number `width` equal to its
   * `height`, from {@link faceSides}'s least to its greatest; anything else refuses the item.
   *
   * @param dom The element the host hands the PCI, holding the markup.
   * @returns The picture, its address and its side.
   */
  const faceOf = (dom: HTMLElement) => {
    const elements = [...dom.children];
    const [img] = elements;
    const text = [...dom.childNodes].some(
      (node) => node.nodeType === Node.TEXT_NODE && (node.textContent ?? "").trim() !== "",
    );

    if (elements.length !== 1 || text || !(img instanceof HTMLImageElement)) {
      return refuse(
        "its qti-interaction-markup is not exactly one img, the counter's picture, and nothing else.",
      );
    }

    const missing = [...faceAttributes].filter((name) => !img.hasAttribute(name));

    if (missing.length > 0) {
      return refuse(
        `the counter's picture has ${missing.map((name) => `no ${name}`).join(", ")}: it carries src, alt, width, height and data-qti-suppress-tts.`,
      );
    }

    const width = img.getAttribute("width") ?? "";
    const side = wholeIn(width);

    if (img.dataset["qtiSuppressTts"] !== "computer-read-aloud") {
      return refuse(
        `the counter's picture's data-qti-suppress-tts is "${img.dataset["qtiSuppressTts"] ?? ""}", not computer-read-aloud.`,
      );
    }

    if (
      side === undefined ||
      img.getAttribute("height") !== width ||
      side < faceSides.least ||
      side > faceSides.greatest
    ) {
      return refuse(
        `the counter's picture is ${width} by ${img.getAttribute("height") ?? ""}, not square with a whole-number side from ${String(faceSides.least)} to ${String(faceSides.greatest)}.`,
      );
    }

    const src = img.getAttribute("src") ?? "";

    if (src.trim() === "") {
      return refuse("the counter's picture has an empty src.");
    }

    return { img, side, src };
  };

  /**
   * Lay out counters in a zone's inside in groups of {@link perGroup}, side by side a ten frame's
   * gap apart, the groups the counters fill centred across: in each group rows of {@link perRow},
   * top row first, each row centred in its group, the rows centred top to bottom.
   *
   * @param count The counters.
   * @param inside The zone's inside.
   * @returns Each counter's centre, in reading order.
   */
  const groupsOf = (count: number, inside: Inside): readonly Point[] => {
    const groups = Math.ceil(count / perGroup);
    const rowsHigh = Math.min(groupRows, Math.ceil(count / perRow));
    const first = inside.top + (inside.height - (rowsHigh * pitch - gap)) / 2 + counterSide / 2;
    const groupsLeft =
      inside.left + (inside.width - (groups * groupWidth + (groups - 1) * frameGap)) / 2;

    return Array.from({ length: count }, (_, at) => {
      const group = Math.floor(at / perGroup);
      const inGroup = at % perGroup;
      const row = Math.floor(inGroup / perRow);
      const inRow = Math.min(perRow, count - group * perGroup - row * perRow);
      const across =
        groupsLeft +
        group * (groupWidth + frameGap) +
        (groupWidth - (inRow * pitch - gap)) / 2 +
        counterSide / 2;

      return { x: across + (inGroup % perRow) * pitch, y: first + row * pitch };
    });
  };

  /**
   * Where a counter stands that is set down in a zone whose counters stay where they are let go
   * (the open mat, the tray): the one placement rule of every such zone. Let go at a point, it
   * stands there, its centre clamped so the whole counter is inside the zone, and moved only as far
   * as it must be to overlap no counter already standing there (`others`): the nearest such centre
   * to the clamped one, read on a grid of an eighth of a counter's side over the inside. Set down
   * with no point to go to (a tap, the keyboard), it takes the first place of the zone's own
   * layout, {@link groupsOf} at its capacity, that overlaps none. Two counters overlap when their
   * squares do; touching is not overlapping. When no place is free of overlap (counters left so
   * scattered that none fits), the zone's counters are laid out again in its own layout with this
   * one among them, so the count is always what the child made it.
   *
   * @param inside The zone's inside.
   * @param capacity The most counters the zone can hold, its layout's size.
   * @param others The centres of the counters already standing in the zone.
   * @param want How it is set down: where it was let go, or by a tap or a key.
   * @returns Every counter's centre in the zone after it: `others` unchanged with the new one last,
   *   or, when none is free, the zone's own layout of them all.
   */
  const setDownIn = (
    inside: Inside,
    capacity: number,
    others: readonly Point[],
    want: SetDown,
  ): readonly Point[] => {
    const half = counterSide / 2;
    const clear = (at: Point): boolean =>
      others.every(
        (other) =>
          Math.abs(other.x - at.x) >= counterSide || Math.abs(other.y - at.y) >= counterSide,
      );
    const left = inside.left + half;
    const right = inside.left + inside.width - half;
    const top = inside.top + half;
    const bottom = inside.top + inside.height - half;
    const clamp = (value: number, low: number, high: number): number =>
      Math.min(high, Math.max(low, value));
    let found: Point | undefined;

    if (want.kind === "tapped") {
      found = groupsOf(capacity, inside).find(clear);
    } else {
      const at = { x: clamp(want.at.x, left, right), y: clamp(want.at.y, top, bottom) };

      if (clear(at)) {
        found = at;
      } else {
        const step = counterSide / 8;
        let best = Number.POSITIVE_INFINITY;

        for (let y = top; y <= bottom + step / 2; y += step) {
          for (let x = left; x <= right + step / 2; x += step) {
            const candidate = { x: Math.min(x, right), y: Math.min(y, bottom) };
            const distance = Math.hypot(candidate.x - at.x, candidate.y - at.y);

            if (distance < best && clear(candidate)) {
              best = distance;
              found = candidate;
            }
          }
        }
      }
    }

    return found === undefined ? groupsOf(others.length + 1, inside) : [...others, found];
  };

  /**
   * Make an SVG element with its attributes.
   *
   * @param name The element's local name.
   * @param attributes Its attributes.
   * @returns The element.
   */
  const svg = <K extends keyof SVGElementTagNameMap>(
    name: K,
    attributes: Readonly<Record<string, string | number>>,
  ): SVGElementTagNameMap[K] => {
    const made = document.createElementNS(svgNamespace, name);

    for (const [key, value] of Object.entries(attributes)) {
      made.setAttribute(key, String(value));
    }

    return made;
  };

  /**
   * Draw a counter centred on the origin: the counter's picture, at the counter's side.
   *
   * @param src The picture's address.
   * @returns The counter, to be placed by a transform.
   */
  const counterDrawing = (src: string): SVGElement =>
    svg("image", {
      "aria-hidden": "true",
      height: counterSide,
      href: src,
      width: counterSide,
      x: -counterSide / 2,
      y: -counterSide / 2,
    });

  /**
   * Render one counter tray into its `dom`, whose markup is the counter's picture, and give its PCI
   * object.
   *
   * @param dom The element the host hands the PCI, holding the markup.
   * @param configuration The configuration.
   * @returns The PCI object.
   */
  const render = (dom: HTMLElement, configuration: GivenConfiguration): CounterTray => {
    const { mat, supply } = propertiesOf(configuration.properties);
    const tenFrame = mat === "double-ten-frame";
    /**
     * Whether the child may move counters: only while the host shows the PCI `interacting`. In any
     * other status (a submitted test's review, closed, solution, suspended) the tray shows the
     * counters it is bound to, takes no input, holds no tab stop, offers no hand (the style's last
     * rule, so it wins the rules of equal specificity before it) and tells the host nothing.
     */
    const interacting = configuration.status === "interacting";

    /**
     * The markup's picture: what every counter shows, never a counter of its own, so it leaves the
     * markup.
     */
    const face = faceOf(dom);

    face.img.remove();

    const groupZoneWidth = groupZoneWidthOf(Math.ceil(supply / perGroup));
    const width = tenFrame ? Math.max(tenFrameWidth, groupZoneWidth) : groupZoneWidth;

    if ((width * faceSides.least) / counterSide > narrowestColumn) {
      refuse(
        `its data-supply ${String(supply)} draws a board ${String(width)} units wide, too wide for a counter of ${String(faceSides.least)} pixels in a column of ${String(narrowestColumn)}.`,
      );
    }

    const zoneHeights = zoneHeightsOf(tenFrame, Math.min(groupRows, Math.ceil(supply / perRow)));
    const matHeight = zoneHeights.mat;
    const trayZoneHeight = zoneHeights.tray;
    const matTop = border / 2;
    const arrowTop = matTop + matHeight + gap;
    const trayTop = arrowTop + arrowLength + gap;
    const trayLeft = (width - groupZoneWidth) / 2;
    const height = boardHeightOf(zoneHeights);

    /**
     * How far a press travels on the screen, in CSS pixels, before it is no tap: half the picture's
     * side, as the board draws a counter at its greatest width. It is
     * measured on the screen, not on the board, since a finger drifts as far whatever the board's
     * scale; nearer, the press taps, so a finger that drifts while it taps still taps. The other
     * zone stands an arrow's length and two gaps (192 board units, nearly two counters) past any
     * counter's own zone, so no drag that could move a counter reads as a tap while the board is
     * drawn at more than about a quarter of its size.
     */
    const tapTravel = face.side / 2;

    const frameWidth = frameColumns * cell;
    const framesLeft = (width - (2 * frameWidth + frameGap)) / 2;
    const framesTop = matTop + (matHeight - frameRows * cell) / 2;
    const cells: readonly Point[] = Array.from({ length: tenFrameCells }, (_, at) => ({
      x:
        framesLeft +
        Math.floor(at / frameCells) * (frameWidth + frameGap) +
        ((at % frameColumns) + 0.5) * cell,
      y: framesTop + (Math.floor((at % frameCells) / frameColumns) + 0.5) * cell,
    }));
    const matInside: Inside = {
      height: matHeight - 2 * inset,
      left: inset,
      top: matTop + inset,
      width: groupZoneWidth - 2 * inset,
    };
    const trayInside: Inside = {
      height: trayZoneHeight - 2 * inset,
      left: trayLeft + inset,
      top: trayTop + inset,
      width: groupZoneWidth - 2 * inset,
    };

    /**
     * The rectangle each zone's outline is drawn on, the middle of its stroke: what the board
     * draws as the zone's box, and what a dropped counter must touch to land in it.
     */
    const outlines: Readonly<Record<Zone, Inside>> = {
      mat: { height: matHeight, left: border / 2, top: matTop, width: width - border },
      tray: {
        height: trayZoneHeight,
        left: trayLeft + border / 2,
        top: trayTop,
        width: groupZoneWidth - border,
      },
    };

    /**
     * Where the counters of a zone stand when it holds some: the mat's in its first cells or its
     * rows, the tray's in its rows.
     */
    const standing: Record<Zone, (count: number) => readonly Point[]> = {
      mat: tenFrame ? (count) => cells.slice(0, count) : (count) => groupsOf(count, matInside),
      tray: (count) => groupsOf(count, trayInside),
    };

    /**
     * The stored answer the host binds, as a count of counters on the mat. When it is unreadable
     * the mat starts empty while the host still holds that answer, so once the tray has told the
     * host it is ready, it tells the host the empty mat the child sees, while interacting: a tray
     * in review never asks the host to change a submitted answer.
     */
    const bound = boundCount(configuration.boundTo[configuration.responseIdentifier], supply);

    /**
     * Where each zone's counters stand now, one centre a counter: the count on the mat is the mat's
     * length, the rest of the supply the tray's, so the count is the board's own state. They start
     * in each zone's own layout of its count (a tray as it starts, or one bound to a stored count,
     * whose places are no part of the answer). A ten frame's counters always stand in its first
     * cells, its order being how a child counts it; the open mat's and the tray's stay where they
     * are let go ({@link setDownIn}).
     */
    const spots: Record<Zone, readonly Point[]> = {
      mat: standing.mat(bound.count),
      tray: standing.tray(supply - bound.count),
    };

    /**
     * The counters on the mat.
     *
     * @returns The count.
     */
    const placedCount = (): number => spots.mat.length;

    /**
     * Each zone's inside and the most counters it can hold: what {@link setDownIn} places a counter
     * in. A ten frame is no such zone: its counters stand in its first cells.
     */
    const freeZone: Readonly<
      Record<Zone, { readonly inside: Inside; readonly capacity: number } | undefined>
    > = {
      mat: tenFrame ? undefined : { capacity: supply, inside: matInside },
      tray: { capacity: supply, inside: trayInside },
    };

    /**
     * Take a counter out of a zone and set it down in a zone, the same or the other: the counters
     * left behind stay where they stand (a ten frame's close up into its first cells), and the one
     * moved stands where {@link setDownIn} puts it (a ten frame's in its next cell).
     *
     * @param from The zone it leaves.
     * @param slot Its index among that zone's counters.
     * @param to The zone it is set down in.
     * @param want How it is set down: where it was let go, or by a tap or a key.
     */
    const relocate = (from: Zone, slot: number, to: Zone, want: SetDown): void => {
      const left = spots[from].filter((_, at) => at !== slot);

      spots[from] = freeZone[from] === undefined ? standing[from](left.length) : left;

      const into = freeZone[to];
      const others = to === from ? spots[from] : spots[to];

      spots[to] =
        into === undefined
          ? standing[to](others.length + 1)
          : setDownIn(into.inside, into.capacity, others, want);
    };

    /**
     * Each zone's accessible names: its background's, and each of its counters'.
     */
    const named: Readonly<Record<Zone, { readonly counter: string; readonly zone: string }>> = {
      mat: { counter: "a counter on the mat", zone: "the mat" },
      tray: { counter: "a counter in the tray", zone: "the tray" },
    };

    /**
     * Each zone's outline: the mat's dark, the tray's faint.
     */
    const zoneStroke: Readonly<Record<Zone, string>> = { mat: outline, tray: faint };

    const board = svg("svg", {
      "data-board": "",
      role: "group",
      viewBox: `0 0 ${String(width)} ${String(height)}`,
    });
    const style = document.createElement("style");

    style.textContent = [
      `[data-board] { display: block; width: 100%; max-width: ${String((width * face.side) / counterSide)}px; height: auto; touch-action: none; user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent; }`,
      "[data-board] [data-slot] { cursor: grab; }",
      "[data-board] [data-zone] { cursor: pointer; }",
      `[data-board] :focus { outline: none; } [data-board] :focus-visible { outline: 3px solid ${chosen}; outline-offset: 2px; }`,
      "[data-board] [data-dragged] { cursor: grabbing; }",
      '[data-board][aria-disabled="true"], [data-board][aria-disabled="true"] * { cursor: default; }',
    ].join("\n");

    /**
     * A zone's background, a button: the mat's open rectangle, or its frame around the ten frames,
     * and the tray's faint rectangle, each drawn on its outline.
     *
     * @param zone The zone.
     * @returns The background.
     */
    const zoneOf = (zone: Zone): SVGElement =>
      svg("rect", {
        "aria-label": named[zone].zone,
        "data-zone": zone,
        fill: "#fff",
        height: outlines[zone].height,
        role: "button",
        rx: radius,
        stroke: zoneStroke[zone],
        "stroke-width": border,
        tabindex: interacting ? 0 : -1,
        width: outlines[zone].width,
        x: outlines[zone].left,
        y: outlines[zone].top,
      });

    const matZone = zoneOf("mat");
    const trayZone = zoneOf("tray");
    const frames = svg("g", { "aria-hidden": "true", "pointer-events": "none" });

    if (tenFrame) {
      for (let frame = 0; frame < frameCount; frame += 1) {
        const left = framesLeft + frame * (frameWidth + frameGap);

        frames.append(
          svg("rect", {
            fill: "#fff",
            height: frameRows * cell,
            stroke: outline,
            "stroke-width": 9,
            width: frameWidth,
            x: left,
            y: framesTop,
          }),
          svg("path", {
            d: [
              ...Array.from({ length: frameColumns - 1 }, (_, at) => at + 1).map(
                (line) =>
                  `M${String(left + line * cell)} ${String(framesTop)}v${String(frameRows * cell)}`,
              ),
              ...Array.from({ length: frameRows - 1 }, (_, at) => at + 1).map(
                (line) =>
                  `M${String(left)} ${String(framesTop + line * cell)}h${String(frameWidth)}`,
              ),
            ].join(""),
            fill: "none",
            stroke: outline,
            "stroke-width": 5,
          }),
        );
      }
    }

    const arrowX = width / 2;
    const arrow = svg("g", { "aria-hidden": "true", "pointer-events": "none" });

    arrow.append(
      svg("path", {
        d: `M${String(arrowX)} ${String(arrowTop + arrowLength - 10)}V${String(arrowTop + 34)}`,
        fill: "none",
        stroke: chosen,
        "stroke-dasharray": "22 16",
        "stroke-linecap": "round",
        "stroke-width": 10,
      }),
      svg("path", {
        d: `M${String(arrowX - 26)} ${String(arrowTop + 44)}L${String(arrowX)} ${String(arrowTop + 6)}L${String(arrowX + 26)} ${String(arrowTop + 44)}Z`,
        fill: chosen,
      }),
    );

    /**
     * One counter of a zone: a button holding the counter's drawing and the ring that shows it
     * chosen, shown while the zone holds more counters than its index.
     *
     * @param zone The zone.
     * @param slot Its index among the zone's counters.
     * @returns The counter, placed when drawn.
     */
    const counterOf = (zone: Zone, slot: number): SVGElement => {
      const side = counterSide;
      const made = svg("g", {
        "aria-label": named[zone].counter,
        "aria-pressed": "false",
        "data-slot": slot,
        "data-zone-of": zone,
        display: "none",
        role: "button",
        tabindex: interacting ? 0 : -1,
      });

      made.append(
        svg("circle", {
          cx: 0,
          cy: 0,
          "data-ring": "",
          fill: "none",
          "pointer-events": "none",
          r: side / 2 + 7,
          stroke: chosen,
          "stroke-width": 10,
          visibility: "hidden",
        }),
        counterDrawing(face.src),
      );

      return made;
    };

    const counters: Readonly<Record<Zone, readonly SVGElement[]>> = {
      mat: Array.from({ length: supply }, (_, slot) => counterOf("mat", slot)),
      tray: Array.from({ length: supply }, (_, slot) => counterOf("tray", slot)),
    };

    /**
     * Each counter's button, by its element, with its place: a counter is drawn once and keeps
     * its zone and slot, so a press or a key names its counter by the element it passes through.
     */
    const placeByButton: ReadonlyMap<EventTarget, Place> = new Map(
      zones.flatMap((zone) =>
        counters[zone].map((element, slot) => [element, { slot, zone }] as const),
      ),
    );

    /**
     * Each zone's background, by its element, with its zone.
     */
    const zoneByBackground: ReadonlyMap<EventTarget, Zone> = new Map([
      [matZone, "mat"],
      [trayZone, "tray"],
    ] as const);
    const ghost = svg("g", {
      "aria-hidden": "true",
      "pointer-events": "none",
      visibility: "hidden",
    });

    ghost.append(counterDrawing(face.src));
    board.append(matZone, frames, trayZone, arrow);

    for (const counter of [...counters.mat, ...counters.tray]) {
      board.append(counter);
    }

    board.append(ghost);
    dom.append(style, board);

    /**
     * The tray's input, aborted once the host completes the PCI, which removes every listener, and
     * from the start when the host shows the PCI in any status but `interacting` (a submitted
     * test's review): the child sees the counters they left and moves none.
     */
    const listening = new AbortController();
    const { signal } = listening;
    let choice: Place | undefined;

    /**
     * The response: the counters on the mat, a single integer in the Appendix C binding, and NULL
     * for an empty mat, which is the tray as it starts.
     *
     * @returns The response.
     */
    const response = (): PciJson => {
      const placed = placedCount();

      return placed === 0 ? { base: null } : { base: { integer: placed } };
    };

    /**
     * Draw the count: each zone's first counters standing where its layout puts that many, the rest
     * hidden, and the ring on the chosen one.
     */
    const draw = (): void => {
      const chosenCounter = choice === undefined ? undefined : counters[choice.zone][choice.slot];

      for (const zone of zones) {
        const at = spots[zone];

        for (const [slot, counter] of counters[zone].entries()) {
          const point = at[slot];
          const isChosen = counter === chosenCounter;

          if (point === undefined) {
            counter.setAttribute("display", "none");
          } else {
            counter.setAttribute("display", "inline");
            counter.setAttribute("transform", `translate(${String(point.x)} ${String(point.y)})`);
          }

          counter.setAttribute("aria-pressed", String(isChosen));
          counter
            .querySelector("[data-ring]")
            ?.setAttribute("visibility", isChosen ? "inherit" : "hidden");
        }
      }
    };

    /**
     * The counter a drag lifted, hidden where it stood while the one that follows the pointer is
     * drawn; none while no drag is under way.
     */
    let lifted: SVGElement | undefined;

    /**
     * The press recognizer's end of the press under way, with no gesture; set once it listens.
     */
    const pressing = { end: (): void => {} };

    /**
     * Set a lifted counter down: show it again where it stood and hide the one that followed the
     * pointer.
     */
    const setDown = (): void => {
      if (lifted !== undefined) {
        lifted.removeAttribute("visibility");
        delete lifted.dataset["dragged"];
        ghost.setAttribute("visibility", "hidden");
      }

      lifted = undefined;
    };

    const instance: CounterTray = {
      getResponse: response,
      getState: response,
      oncompleted: () => {
        pressing.end();
        listening.abort();
        setDown();
        choice = undefined;
        draw();
      },
    };

    /**
     * Tell the host the tray's response: `qti-interaction-changed`, at the `dom`.
     */
    const changed = (): void => {
      dom.dispatchEvent(
        new CustomEvent("qti-interaction-changed", {
          bubbles: true,
          detail: {
            interaction: instance,
            responseIdentifier: configuration.responseIdentifier,
            value: response(),
          },
        }),
      );
    };

    /**
     * Move a counter, standing on the screen, into a zone ({@link relocate}), and tell the host
     * when it changed zone: the count stays between none and the supply, and a counter moved within
     * its own zone changes no count.
     *
     * @param from The zone it leaves.
     * @param slot Its index among that zone's counters.
     * @param to The zone it is set down in.
     * @param want How it is set down: where it was let go, or by a tap or a key.
     */
    const move = (from: Zone, slot: number, to: Zone, want: SetDown): void => {
      relocate(from, slot, to, want);
      choice = undefined;
      draw();

      if (to !== from) {
        changed();
      }
    };

    /**
     * Act on a tap of a counter: choose it, or let it go when it is the one chosen; and when the
     * chosen counter stands in the other zone, the tap is a tap on this zone, which takes it.
     *
     * @param tapped The tapped counter's place.
     */
    const tapCounter = (tapped: Place): void => {
      if (choice !== undefined && choice.zone !== tapped.zone) {
        move(choice.zone, choice.slot, tapped.zone, byTap);

        return;
      }

      choice =
        choice !== undefined && choice.zone === tapped.zone && choice.slot === tapped.slot
          ? undefined
          : tapped;
      draw();
    };

    /**
     * Act on a tap of a zone: it takes the chosen counter from the other zone; a tap on the chosen
     * counter's own zone lets it go.
     *
     * @param zone The tapped zone.
     */
    const tapZone = (zone: Zone): void => {
      if (choice !== undefined && choice.zone !== zone) {
        move(choice.zone, choice.slot, zone, byTap);

        return;
      }

      choice = undefined;
      draw();
    };

    /**
     * Read the counter an event passes through on its way to the board.
     *
     * @param event The event.
     * @returns Its counter's place, none for an event in no counter.
     */
    const placeOf = (event: Event): Place | undefined =>
      event
        .composedPath()
        .map((target) => placeByButton.get(target))
        .find((place) => place !== undefined);

    /**
     * Read the zone whose background an event passes through on its way to the board.
     *
     * @param event The event.
     * @returns The zone, none for an event on no zone's background.
     */
    const zoneAt = (event: Event): Zone | undefined =>
      event
        .composedPath()
        .map((target) => zoneByBackground.get(target))
        .find((zone) => zone !== undefined);

    /**
     * Read the button an event passes through, as a press starts on it.
     *
     * @param event The press.
     * @returns The counter or the zone's background, none for an event in neither.
     */
    const pressedAt = (event: Event): Pressed | undefined => {
      const place = placeOf(event);
      const element = place === undefined ? undefined : counters[place.zone][place.slot];

      if (place !== undefined && element !== undefined) {
        return { element, kind: "counter", place };
      }

      const zone = zoneAt(event);

      return zone === undefined ? undefined : { kind: "zone", zone };
    };

    /**
     * The zone a drag is let go over: the one whose drawn box, its outline's outer edge, the
     * counter touches as it is drawn at the release, a square of its side centred on the pointer;
     * none when it touches neither.
     *
     * @param at The pointer at the release, on the board.
     * @returns The zone, none when the counter touches neither box.
     */
    const zoneOfRelease = (at: DOMPoint): Zone | undefined => {
      const reach = (counterSide + border) / 2;

      return zones.find((zone) => {
        const box = outlines[zone];

        return (
          at.x > box.left - reach &&
          at.x < box.left + box.width + reach &&
          at.y > box.top - reach &&
          at.y < box.top + box.height + reach
        );
      });
    };

    pressing.end = pressRecognizer<Pressed>(
      {
        board,
        dragDistance: tapTravel,
        onAbandon: setDown,
        onCarry: (pressed, at) => {
          if (pressed.kind === "counter") {
            ghost.setAttribute("transform", `translate(${String(at.x)} ${String(at.y)})`);
          }
        },
        onDrop: (pressed, at) => {
          const over = zoneOfRelease(at);

          setDown();

          if (pressed.kind === "counter") {
            if (over === undefined) {
              choice = undefined;
              draw();
            } else {
              move(pressed.place.zone, pressed.place.slot, over, {
                at: { x: at.x, y: at.y },
                kind: "let go",
              });
            }
          }
        },
        onLift: (pressed, at) => {
          if (pressed.kind !== "counter") {
            return;
          }

          lifted = pressed.element;
          pressed.element.setAttribute("visibility", "hidden");
          pressed.element.dataset["dragged"] = "";
          ghost.setAttribute("transform", `translate(${String(at.x)} ${String(at.y)})`);
          ghost.setAttribute("visibility", "visible");
        },
        onTap: (pressed) => {
          if (pressed.kind === "zone") {
            tapZone(pressed.zone);
          } else {
            tapCounter(pressed.place);
          }
        },
        pressable: (event) => {
          const pressed = pressedAt(event);

          if (pressed !== undefined) {
            event.preventDefault();
          }

          return pressed;
        },
      },
      signal,
    );

    board.addEventListener(
      "keydown",
      (event: KeyboardEvent) => {
        if (lifted !== undefined || event.repeat || (event.key !== "Enter" && event.key !== " ")) {
          return;
        }

        const place = placeOf(event);
        const zone = zoneAt(event);

        if (place !== undefined) {
          event.preventDefault();
          tapCounter(place);
        } else if (zone !== undefined) {
          event.preventDefault();
          tapZone(zone);
        }
      },
      { signal },
    );

    draw();

    if (!interacting) {
      listening.abort();
      board.setAttribute("aria-disabled", "true");
    }

    configuration.onready(instance, response());

    if (interacting && bound.unreadable) {
      changed();
    }

    return instance;
  };

  context.register({
    getInstance: (dom, configuration) => render(dom, configuration),
    typeIdentifier,
  });
});
