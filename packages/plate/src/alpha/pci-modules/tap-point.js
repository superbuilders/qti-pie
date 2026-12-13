/**
 * Tap a point (`urn:fdc:alpha.school:2026:tap-point`): the Portable Custom Interaction of the
 * mastery gates' tap-a-point items, as the assessment lead specifies them (her K–5 TEI list of
 * 2026-11-19, rows 8 and 9): a tick tapped on a number line labelled only at its ends (a fraction's
 * tick, Grade 3), and an intersection tapped on a first-quadrant grid with labelled
 * axes (Grade 5), written as the AMD module a content package carries and the frame host loads by
 * QTI 3.0.1's own module resolution (`modules/tap-point.js`). The module draws the line or the grid
 * itself: the item holds no picture of it.
 *
 * - **The screen.** As `kind` says: `line`, a number line from `start` to `end` cut into `parts`
 *   equal parts by ticks, a numeral under its two end ticks and nothing under any other; or `grid`,
 *   a first-quadrant grid from 0 to `size` on both axes, every unit numbered on both axes, and,
 *   where the item gives titles, the x-axis titled `x-title` beneath and the y-axis titled
 *   `y-title` beside it. A numeral from 1,000 up is grouped in threes with a comma (`4,200`), as a
 *   stem writes a number. Nothing is marked at the start, and nothing else is drawn.
 * - **The interaction.** A tap on a tick rings it, a tap on an intersection sets a dot on it; a tap
 *   on the marked one takes the mark away, and a tap on another moves it there: one point at most.
 *   Each tick and intersection is a target of at least 44 px (WCAG 2.2's Target Size, Enhanced), a
 *   button named by the numeral printed at it and otherwise by its kind: an end tick "a tick,
 *   labelled " and the numeral under it, every other tick "a tick" and every intersection "a
 *   point", the same for every one, since nothing is printed at it. To a keyboard the figure is one
 *   tab stop: the arrows along it move a dashed focus square over the ticks (Left and Right) or the
 *   intersections (all four), Up and Down on a line left to the page, and Enter or Space taps the
 *   one it is on, once per press, none with Alt, Control or Meta. A screen reader hears the point
 *   the square is on (`aria-activedescendant`) and whether it is marked (a tick `aria-pressed`, an
 *   intersection `aria-selected`).
 * - **The response.** The point marked, NULL `{ base: null }` / `{ list: null }` for none (an
 *   interaction left untouched sends no answer, owner's ruling Q6, and a mark taken away again is
 *   the same screen): on a line the tick's place from `start`, 0 to `parts`, `{ base: { integer: k
 *   } }` for a `single` `integer` declaration; on a grid its coordinates, `{ list: { integer: [x,
 *   y] } }` for an `ordered` `integer` declaration, so `match_correct` scores `(3, 6)` right and
 *   its swap `(6, 3)` wrong.
 * - **Coming back.** The state, which is the response's JSON text (opaque to the host, QTI 3.0.1 Impl
 *   3.7.19.3; a state stored as the response object reads the same), or else the response the PCI
 *   is bound to, marks its point; NULL or nothing marks none. A value no point of the figure has is
 *   refused.
 *
 * **Properties.** A closed set, each a `data-*` attribute of the `qti-portable-custom-interaction`:
 * `data-kind` (`line` or `grid`); for a line `data-start` and `data-end` (whole numbers from 0, no
 * leading zero and no grouping, the end past the start, at most 1,000,000, the elementary grades'
 * whole numbers) and `data-parts` (2 to 12); for a grid `data-size` (1 to 10), and `data-x-title`
 * and `data-y-title`, both or neither (each a non-empty title of at most 40 characters; an item
 * that says its titles carries them as its own text, so a grid without them draws no word). It
 * passes over the two QTI 3.0.1's schema declares on the element
 * (`data-catalog-idref`, `data-qti-suppress-tts`) and refuses any other, one of the other kind's,
 * and one absent or malformed. The markup is empty: anything in it refuses.
 *
 * They are the properties its entry in `#plate/alpha/pci-modules.ts` records
 * (`tapPoint.properties`), which `generate-pci-modules.ts` writes the module's reader of
 * (`propertiesOf`) from: a property outside the record is refused naming it and every name the
 * module reads. The module holds the rule tying two of them: a line's end past its start.
 *
 * **Why a script.** This file is the module file with types (`#plate/alpha/pci-modules.ts` says
 * why): it imports no value and exports nothing, its one statement is the AMD `define` the frame's
 * loader runs, and every helper is inside the factory.
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/impl
 * @see https://github.com/amdjs/amdjs-api/blob/master/AMD.md
 * @see https://www.w3.org/TR/WCAG22/#target-size-enhanced
 */
                                                                    
                                                                          

/**
 * The configuration the frame's bridge hands a PCI's `getInstance`: the page's, with the response's
 * bound value under its identifier, and the bridge's own `onready`.
 */
                                                               
                                                      
                                                                           
 

/**
 * The Appendix C JSON of the response: a line's tick, a grid's coordinates, NULL for none.
 */
                       
                           
                                                   
                           
                                                                       

/**
 * The PCI object `getInstance` returns: the two readers the host calls (the state is the
 * response's JSON text), and `oncompleted`, which the host calls before the PCI's markup goes.
 */
                            
                                               
                                  
                                   
 

/**
 * The factory the module registers with the bridge.
 */
                           
                         
                     
                                         
                   
                        
                                  
 

/**
 * The `qtiCustomInteractionContext` bridge, as this module uses it.
 */
                      
                                                        
 

/**
 * The figure: a number line from `start` to `end` in `parts` equal parts, or a grid from 0 to
 * `size` on both axes with its axes' titles.
 */
             
                                                                                                   
     
                            
                            
                              
      

/**
 * The room about a figure for its numerals and titles, in CSS pixels.
 */
                   
                          
                        
                         
                       
 

/**
 * A grid's axis titles: none, or both, drawn beneath the x-axis and beside the y-axis.
 */
             
                             
                                                                       

/**
 * What a line prints, each numeral as drawn with the tick it stands under: its start's under tick
 * 0, its end's under tick `parts`, and nothing under any other.
 */
                                                                                 

/**
 * What a grid prints, each word as drawn: its x-axis's numerals, its y-axis's numerals, both 0 to
 * `size`, and its titles.
 */
                      
                          
                                
                                
 

/**
 * A point of the figure: a line's tick by its place from the start, `[k, 0]`, or a grid's
 * intersection `[x, y]`.
 */
                                       

/**
 * What is marked: nothing, or one point.
 */
                                                                                       

/**
 * Where the PCI is: answering, with the point a keyboard's focus square is on, or closed, when the
 * host has completed it and it takes no tap or key.
 */
                                                                                                  

/**
 * AMD's `define` as the frame's loader gives it to a module's script
 * (`#plate/ui/portable-custom/frame-boot.ts`): the module is anonymous, named by the route that
 * loads it, and its one dependency is the bridge.
 *
 * @param dependencies The module's dependencies, by id.
 * @param factory What the loader calls with them.
 */
                        
                                                         
                                                             
        

define(["qtiCustomInteractionContext"], (qtiCustomInteractionContext) => {
  "use strict";

  /// <properties>
  /**
   * The module's id, its entry's in `#plate/alpha/pci-modules.ts`, which a refusal names it by.
   */
  const moduleId = "tap-point";

  /**
   * The type identifier the factory serves, the items' `custom-interaction-type-identifier`.
   */
  const typeIdentifier = "urn:fdc:alpha.school:2026:tap-point";

  /**
   * The properties an item writes on the PCI's element, its `data-*` attributes, by the name HTML's
   * `dataset` gives each, as the bridge hands them.
   */
                                                  

  /**
   * The item's configuration of the PCI refused: a property, the markup, or the state or the
   * response the PCI is handed, is none it reads. `getInstance` throwing is the PCI contract's one
   * failure: the frame's boot reports the PCI `failed`, with the message as its reason where the
   * browser shares the module script's errors with the frame (a frame of opaque origin sees a
   * cross-origin script's error as "Script error.").
   */
  class AlphaPciRefusedError extends Error {
                      name = "AlphaPciRefusedError";
  }

  /**
   * Refuse the item's configuration: throw {@link AlphaPciRefusedError}, its message the PCI's
   * name, what breaks the rule, and the repair.
   *
   * @param detail What breaks the rule, and the repair.
   * @returns Never.
   * @throws {AlphaPciRefusedError} Always.
   */
  const refuse = (detail        )        => {
    throw new AlphaPciRefusedError(`The ${moduleId} PCI (${typeIdentifier}) cannot run: ${detail}`);
  };

  /**
   * The properties QTI 3.0.1's schema declares on the element itself, by dataset name
   * (`data-catalog-idref`, `data-qti-suppress-tts`): the delivery system's, never the PCI's, so it
   * passes them over.
   */
  const qtiOwn                      = new Set(["catalogIdref", "qtiSuppressTts"]);

  /**
   * Write a property's dataset name as the attribute an item writes, `perRow` as `data-per-row`.
   *
   * @param name The dataset name.
   * @returns The attribute's name.
   */
  const attributeOf = (name        )         =>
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
  const listOf = (names                   , last              )         =>
    names.length < 2
      ? names.join("")
      : `${names.slice(0, -1).join(", ")} ${last} ${names.slice(-1).join("")}`;

  /**
   * Name a property's text as a refusal names it: `absent`, or the text in quotes.
   *
   * @param text The text, `undefined` when the item writes none.
   * @returns Its name.
   */
  const writingOf = (text                    )         =>
    text === undefined ? "absent" : `"${text}"`;

  /**
   * Read a whole number written as decimal digits, with no sign, no leading zero and no grouping.
   *
   * @param text The text.
   * @returns The number, `undefined` for a text that writes none.
   */
  const wholeIn = (text        )                     =>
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
  const straysIn = (written         , reads                   )       => {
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
  const enumerationIn =                       (
    written         ,
    name        ,
    values                  ,
  )        => {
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
  const integerIn = (written         , name        , least        , most        )         => {
    const text = written[name];
    const value = text === undefined ? undefined : wholeIn(text);

    return value !== undefined && value >= least && value <= most
      ? value
      : refuse(
          `its property ${attributeOf(name)} is ${writingOf(text)}; write a whole number from ${String(least)} to ${String(most)}, with no sign, no leading zero and no grouping.`,
        );
  };

  /**
   * Read a property that writes a text of `least` to `most` characters with no space at either end.
   *
   * @param written The PCI's properties.
   * @param name The property's dataset name.
   * @param least Its least length.
   * @param most Its greatest length.
   * @returns The text.
   * @throws {AlphaPciRefusedError} When it is absent, padded, too short or too long.
   */
  const textIn = (written         , name        , least        , most        )         => {
    const text = written[name];

    return text !== undefined && text.length >= least && text.length <= most && text.trim() === text
      ? text
      : refuse(
          `its property ${attributeOf(name)} is ${writingOf(text)}; write ${String(least)} to ${String(most)} characters, with no space at either end.`,
        );
  };

  /**
   * Refuse a property of the record that the form the deciding property names does not read.
   *
   * @param written The PCI's properties, none outside the record.
   * @param decider The deciding property's dataset name.
   * @param decided Its value.
   * @param reads The properties the form reads.
   * @throws {AlphaPciRefusedError} When another form's property is written.
   */
  const formIn = (
    written         ,
    decider        ,
    decided        ,
    reads                   ,
  )       => {
    const other = Object.keys(written).find((name) => !reads.includes(name) && !qtiOwn.has(name));

    if (other !== undefined) {
      refuse(
        `its property ${attributeOf(other)} belongs to another ${decider} than ${decided}; remove it.`,
      );
    }
  };

  /**
   * Whether an item writes a group of properties, which it writes all together or not at all.
   *
   * @param written The PCI's properties.
   * @param members The group's properties.
   * @returns Whether it writes them.
   * @throws {AlphaPciRefusedError} When it writes some of them and not the rest.
   */
  const groupIn = (written         , members                   )          => {
    const left = members.find((name) => written[name] === undefined);

    if (left === undefined || members.every((name) => written[name] === undefined)) {
      return left === undefined;
    }

    return refuse(
      `its property ${attributeOf(left)} is absent; write ${listOf(members.map(attributeOf), "and")} together, or none of them.`,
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
  const propertiesOf = (written         )                                => {
    straysIn(written, ["end", "kind", "parts", "size", "start", "xTitle", "yTitle"]);

    const decided = enumerationIn(written, "kind", ["line", "grid"]);

    if (decided === "line") {
      formIn(written, "kind", decided, ["end", "kind", "parts", "start"]);

      return {
        end: integerIn(written, "end", 1, 1_000_000),
        kind: decided,
        parts: integerIn(written, "parts", 2, 12),
        start: integerIn(written, "start", 0, 999_999),
      };
    }

    formIn(written, "kind", decided, ["kind", "size", "xTitle", "yTitle"]);

    if (!groupIn(written, ["xTitle", "yTitle"])) {
      return { kind: decided, size: integerIn(written, "size", 1, 10) };
    }

    return {
      kind: decided,
      size: integerIn(written, "size", 1, 10),
      xTitle: textIn(written, "xTitle", 1, 40),
      yTitle: textIn(written, "yTitle", 1, 40),
    };
  };
  /// </properties>

  /**
   * The look: the line, its ticks and the grid's axes `#333` at 3 px, the grid's lines `#9ca3af` at
   * 1 px, numerals and titles `#111827`, the mark `#1d6fd1` (Alpha's PCIs' ring and dot).
   *
   * @formatConstant
   */
  const look = { axis: "#333", grid: "#9ca3af", ink: "#111827", mark: "#1d6fd1", stroke: 3 };

  /**
   * The smallest target a point holds, in CSS pixels: WCAG 2.2's Target Size (Enhanced), 44 px.
   * Every size below is derived from it.
   *
   * @formatConstant
   */
  const target = 44;

  /**
   * A line: its length, twelve targets, so its finest cut leaves a target between ticks and the
   * whole line with its numerals fits a frame 700 px wide, as AlphaTest's question column gives
   * one; a tick's half height; the numerals' size and their baseline below the line; the ring's
   * radius and width.
   */
  const line = {
    length: 12 * target,
    numeral: 32,
    numeralBelow: 52,
    ring: { r: 16, width: 4 },
    tick: 14,
  };

  /**
   * A grid: a unit, a target and a margin; the numerals' size; the titles' size; the dot's radius.
   */
  const grid = { dot: 9, numeral: 18, title: 22, unit: target + 4 };

  /**
   * The room about a figure for its numerals and titles, in CSS pixels.
   */
  const margin = { bottom: 84, left: 84, right: 28, top: 24 };

  /**
   * The room about a grid without titles: its y numerals end 12 px left of the axis and its x
   * numerals' baseline is 26 px below it, each at most two digits at `grid.numeral`; and at least
   * half a unit on every side, so a point on an edge keeps its whole target, focus square and dot
   * inside the drawing.
   */
  const untitled = { bottom: 44, left: 48, right: 28, top: 24 };

  /**
   * A whole number's numeral as a stem writes it: its digits, grouped in threes with a comma from
   * 1,000 up.
   *
   * @param value The number.
   * @returns Its numeral.
   */
  const numeralOf = (value        )         => {
    const digits = String(value);
    const lead = digits.length % 3 === 0 ? 3 : digits.length % 3;
    const groups = [digits.slice(0, lead)];

    for (let at = lead; at < digits.length; at += 3) {
      groups.push(digits.slice(at, at + 3));
    }

    return groups.join(",");
  };

  /**
   * The namespace the drawing is made in.
   */
  const svgNamespace = "http://www.w3.org/2000/svg";

  /**
   * Read the figure from the PCI's properties, holding a line's end past its start.
   *
   * @param properties The PCI's properties.
   * @returns The figure.
   * @throws {AlphaPciRefusedError} When a line's end is not past its start.
   */
  const figureOf = (properties                               )         => {
    if (properties.kind === "grid") {
      return {
        kind: "grid",
        size: properties.size,
        titles:
          properties.xTitle === undefined
            ? { kind: "none" }
            : { kind: "drawn", x: properties.xTitle, y: properties.yTitle },
      };
    }

    return properties.end > properties.start
      ? { end: properties.end, kind: "line", parts: properties.parts, start: properties.start }
      : refuse(
          `its property data-end is ${String(properties.end)}, not past its data-start, ${String(properties.start)}; write an end past the start.`,
        );
  };

  /**
   * Whether a point is one of the figure's: a tick from 0 to `parts`, an intersection from 0 to
   * `size` on each axis.
   *
   * @param figure The figure.
   * @param point The point.
   * @returns Whether it is the figure's.
   */
  const isPointOf = (figure        , [x, y]       )          => {
    const [xMost, yMost] = figure.kind === "line" ? [figure.parts, 0] : [figure.size, figure.size];

    return (
      Number.isSafeInteger(x) &&
      Number.isSafeInteger(y) &&
      x >= 0 &&
      y >= 0 &&
      x <= xMost &&
      y <= yMost
    );
  };

  /**
   * Read the integer member of a response's Appendix C JSON as the figure writes it: a line's `{
   * base: { integer: k } }` as the point `[k, 0]`, a grid's `{ list: { integer: [x, y] } }` as `[x,
   * y]`; NULL, an empty grid's list (an empty container is NULL) or nothing as no point. Any other
   * JSON reads as `NaN` coordinates, which no figure holds.
   *
   * @param figure The figure.
   * @param given The JSON, or its text.
   * @returns The point, `undefined` for none.
   */
  const pointOfJson = (figure        , given         )                    => {
    const record          = typeof given === "string" ? JSON.parse(given) : given;
    const field = figure.kind === "line" ? "base" : "list";
    const value          =
      typeof record === "object" && record !== null
        ? Object.getOwnPropertyDescriptor(record, field)?.value
        : undefined;

    if (record === undefined || record === null || value === null) {
      return undefined;
    }

    const integer          =
      typeof value === "object"
        ? Object.getOwnPropertyDescriptor(value, "integer")?.value
        : undefined;
    if (figure.kind === "grid" && Array.isArray(integer) && integer.length === 0) {
      return undefined;
    }

    const members                     = Array.isArray(integer) ? integer : [integer, 0];
    const written = figure.kind === "line" ? !Array.isArray(integer) : members.length === 2;
    const [x, y] = members.map((member) => (typeof member === "number" ? member : Number.NaN));

    return written ? [x ?? Number.NaN, y ?? Number.NaN] : [Number.NaN, Number.NaN];
  };

  /**
   * Read what is marked from a response's Appendix C JSON, as the state or the bound response gives
   * it.
   *
   * @param figure The figure.
   * @param given The JSON.
   * @returns The mark.
   * @throws {AlphaPciRefusedError} When the JSON is no point of the figure.
   */
  const markOf = (figure        , given         )       => {
    const point = pointOfJson(figure, given);

    if (point === undefined) {
      return { kind: "none" };
    }

    return isPointOf(figure, point)
      ? { kind: "at", point }
      : refuse(
          `the response or state it is handed is no ${figure.kind === "line" ? "tick of the line" : "intersection of the grid"}; hand it the response it gave.`,
        );
  };

  /**
   * Make an SVG element with its attributes.
   *
   * @param document The frame's document.
   * @param name The element's name.
   * @param attributes Its attributes, by name.
   * @returns The element.
   */
  const svgElement = (
    document          ,
    name        ,
    attributes                                           ,
  )             => {
    const element = document.createElementNS(svgNamespace, name);

    for (const [attribute, value] of Object.entries(attributes)) {
      element.setAttribute(attribute, String(value));
    }

    return element;
  };

  /**
   * Make a numeral or a title as SVG text.
   *
   * @param document The frame's document.
   * @param content Its text.
   * @param attributes Its place and look.
   * @returns The element.
   */
  const svgText = (
    document          ,
    content        ,
    attributes                                           ,
  )             => {
    const element = svgElement(document, "text", {
      fill: look.ink,
      "text-anchor": "middle",
      ...attributes,
    });

    element.textContent = content;

    return element;
  };

  /**
   * The numerals a line prints, each written as drawn with the tick it stands under: its start's
   * under its first tick, its end's under its last. The drawing draws exactly these and the names
   * name exactly these ({@link nameOf}, {@link pointName}), so no name can say a numeral the child
   * does not see, and none says how many parts the line is cut into.
   *
   * @param figure The line.
   * @returns Its printed numerals.
   */
  const lineLabels = (figure                                   )             => [
    { numeral: numeralOf(figure.start), tick: 0 },
    { numeral: numeralOf(figure.end), tick: figure.parts },
  ];

  /**
   * The words a grid prints, each written as drawn: its x-axis's numerals 0 to `size`, its y-axis's
   * numerals 0 to `size`, and its titles. The drawing draws exactly these and its name names
   * exactly these ({@link nameOf}), so no name can say a word the child does not see.
   *
   * @param figure The grid.
   * @returns Its printed words.
   */
  const gridLabels = (figure                                   )             => {
    const numerals = Array.from({ length: figure.size + 1 }, (_unused, unit) => String(unit));

    return { titles: figure.titles, x: numerals, y: numerals };
  };

  /**
   * Write labels as one clause: each as printed, separated by ", " with " and " before the last,
   * none shortened or merged.
   *
   * @param labels The labels, in order.
   * @returns The clause.
   */
  const clauseOf = (labels                   )         =>
    labels.length < 2
      ? labels.join("")
      : `${labels.slice(0, -1).join(", ")} and ${labels.at(-1) ?? ""}`;

  /**
   * The room about a figure: a grid without titles keeps room for its numerals alone, every other
   * figure the margins it always had (a line's numerals that pass them widen the drawing as drawn,
   * `fitNumerals`).
   *
   * @param figure The figure.
   * @returns Its margins.
   */
  const marginOf = (figure        )          =>
    figure.kind === "grid" && figure.titles.kind === "none" ? untitled : margin;

  /**
   * Where a point is drawn, in the drawing's pixels.
   *
   * @param figure The figure.
   * @param point The point.
   * @returns Its centre.
   */
  const placeOf = (figure        , [x, y]       )                                               => {
    const room = marginOf(figure);

    return figure.kind === "line"
      ? {
          cx: room.left + (x * line.length) / figure.parts,
          cy: room.top + line.tick + line.ring.r,
        }
      : {
          cx: room.left + x * grid.unit,
          cy: room.top + (figure.size - y) * grid.unit,
        };
  };

  /**
   * Draw the figure, beneath its targets: the line with its ticks and its end numerals, or the grid
   * with its lines, axes, numerals and titles.
   *
   * @param document The frame's document.
   * @param figure The figure.
   * @returns The SVG, sized to the drawing.
   */
  const drawFigure = (document          , figure        )                => {
    const svg = document.createElementNS(svgNamespace, "svg");
    const parts               = [];
    const room = marginOf(figure);
    const stroke = { stroke: look.axis, "stroke-linecap": "round", "stroke-width": look.stroke };
    const [width, height] =
      figure.kind === "line"
        ? [
            room.left + line.length + room.right,
            room.top + 2 * (line.tick + line.ring.r) + line.numeralBelow,
          ]
        : [
            room.left + figure.size * grid.unit + room.right,
            room.top + figure.size * grid.unit + room.bottom,
          ];

    if (figure.kind === "line") {
      const y = placeOf(figure, [0, 0]).cy;

      parts.push(
        svgElement(document, "line", {
          x1: room.left,
          x2: room.left + line.length,
          y1: y,
          y2: y,
          ...stroke,
        }),
      );

      for (let tick = 0; tick <= figure.parts; tick += 1) {
        const { cx } = placeOf(figure, [tick, 0]);

        parts.push(
          svgElement(document, "line", {
            x1: cx,
            x2: cx,
            y1: y - line.tick,
            y2: y + line.tick,
            ...stroke,
          }),
        );
      }

      for (const { numeral, tick } of lineLabels(figure)) {
        parts.push(
          svgText(document, numeral, {
            "font-size": line.numeral,
            "font-weight": 600,
            x: placeOf(figure, [tick, 0]).cx,
            y: y + line.numeralBelow,
          }),
        );
      }
    } else {
      const far = figure.size * grid.unit;
      const origin = placeOf(figure, [0, 0]);
      const printed = gridLabels(figure);

      for (let unit = 0; unit <= figure.size; unit += 1) {
        const { cx } = placeOf(figure, [unit, 0]);
        const { cy } = placeOf(figure, [0, unit]);

        parts.push(
          svgElement(document, "line", {
            stroke: look.grid,
            "stroke-width": 1,
            x1: cx,
            x2: cx,
            y1: room.top,
            y2: room.top + far,
          }),
          svgElement(document, "line", {
            stroke: look.grid,
            "stroke-width": 1,
            x1: room.left,
            x2: room.left + far,
            y1: cy,
            y2: cy,
          }),
          svgText(document, printed.x[unit] ?? "", {
            "font-size": grid.numeral,
            x: cx,
            y: origin.cy + 26,
          }),
          svgText(document, printed.y[unit] ?? "", {
            "dominant-baseline": "central",
            "font-size": grid.numeral,
            "text-anchor": "end",
            x: origin.cx - 12,
            y: cy,
          }),
        );
      }

      parts.push(
        svgElement(document, "line", {
          x1: origin.cx,
          x2: origin.cx + far,
          y1: origin.cy,
          y2: origin.cy,
          ...stroke,
        }),
        svgElement(document, "line", {
          x1: origin.cx,
          x2: origin.cx,
          y1: origin.cy,
          y2: room.top,
          ...stroke,
        }),
      );

      if (printed.titles.kind === "drawn") {
        parts.push(
          svgText(document, printed.titles.x, {
            "font-size": grid.title,
            "font-weight": 600,
            x: origin.cx + far / 2,
            y: origin.cy + 64,
          }),
          svgText(document, printed.titles.y, {
            "font-size": grid.title,
            "font-weight": 600,
            transform: `rotate(-90 ${String(room.left - 52)} ${String(room.top + far / 2)})`,
            x: room.left - 52,
            y: room.top + far / 2,
          }),
        );
      }
    }

    svg.setAttribute("viewBox", `0 0 ${String(width)} ${String(height)}`);
    svg.setAttribute("width", String(width));
    svg.setAttribute("height", String(height));
    svg.dataset["tap"] = "figure";

    for (const part of parts) {
      part.setAttribute("aria-hidden", "true");
      svg.append(part);
    }

    return svg;
  };

  /**
   * Name the figure for a screen reader by exactly the labels it prints, never where any of them
   * stands: a line by the numerals under its ends, "a number line, labelled 0 and 2", never its
   * parts; a grid by its x numerals, its y numerals, then its titles when drawn, "a grid, labelled
   * 0, 1, 2, 0, 1 and 2".
   *
   * @param figure The figure.
   * @returns The name.
   */
  const nameOf = (figure        )         => {
    if (figure.kind === "line") {
      return `a number line, labelled ${clauseOf(lineLabels(figure).map(({ numeral }) => numeral))}`;
    }

    const printed = gridLabels(figure);

    return `a grid, labelled ${clauseOf([
      ...printed.x,
      ...printed.y,
      ...(printed.titles.kind === "drawn" ? [printed.titles.x, printed.titles.y] : []),
    ])}`;
  };

  /**
   * Name a point for a screen reader by the numeral printed at it, and otherwise by its kind: a
   * line's end tick "a tick, labelled 0" by the numeral under it, every other tick "a tick", never
   * its place; a grid's intersection "a point", every one the same, since nothing is printed at an
   * intersection and its place is what the child reads off the axes.
   *
   * @param figure The figure.
   * @param point The point.
   * @returns The name.
   */
  const pointName = (figure        , [x]       )         => {
    if (figure.kind === "grid") {
      return "a point";
    }

    const printed = lineLabels(figure)
      .filter(({ tick }) => tick === x)
      .map(({ numeral }) => numeral);

    return printed.length === 0 ? "a tick" : `a tick, labelled ${clauseOf(printed)}`;
  };

  /**
   * What is marked, named after the figure's name by its figure's noun and never which: on a line
   * "no tick marked" or "a tick marked", on a grid "no point marked" or "a point marked".
   */
  const markNames                                                                           = {
    grid: { at: "a point marked", none: "no point marked" },
    line: { at: "a tick marked", none: "no tick marked" },
  };

  /**
   * Name what is marked, after the figure's name ({@link markNames}).
   *
   * @param figure The figure.
   * @param mark What is marked.
   * @returns The name.
   */
  const markName = (figure        , mark      )         => markNames[figure.kind][mark.kind];

  /**
   * Write the PCI's stylesheet into the frame's document, keyed on its `data-tap` parts.
   *
   * @param document The frame's document.
   */
  const style = (document          )       => {
    const sheet = document.createElement("style");
    const part = (name        )         => `[data-tap="${name}"]`;

    sheet.textContent = [
      `${part("figure")}{display:block;max-width:100%;height:auto;overflow:visible;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;outline:none;touch-action:manipulation}`,
      `${part("target")}{fill:transparent;cursor:pointer}`,
      `${part("figure")}[aria-disabled="true"] ${part("target")}{cursor:default}`,
      `${part("cursor")}{fill:none;stroke:#555;stroke-width:3px;stroke-dasharray:6 4;visibility:hidden}`,
      `${part("figure")}:focus-visible ${part("cursor")}{visibility:visible}`,
    ].join("\n");
    document.head.append(sheet);
  };

  /**
   * Widen a line's drawing to hold its end numerals as the frame's own font draws them: each is
   * centred under its end tick, and its measured box (`getBBox`, in the drawing's units) may pass
   * the side margins in a wide face, so the view box and the width grow to hold both, and no
   * numeral is cut, whatever the font. It only ever grows, so it runs again whenever the drawing's
   * box changes (a frame shown after it was hidden measures nothing at first), in the next frame,
   * so growing the drawing never loops its observer. A grid's numerals are at most two digits and
   * never pass its margins.
   *
   * @param svg The drawing, in the frame's document.
   * @param figure The figure.
   */
  const fitNumerals = (svg               , figure        )       => {
    if (figure.kind !== "line") {
      return;
    }

    const [x = 0, y = 0, width = 0, height = 0] = (svg.getAttribute("viewBox") ?? "")
      .split(" ")
      .map(Number);
    let left = x;
    let right = x + width;

    for (const text of svg.querySelectorAll                ("text")) {
      const box = text.getBBox();

      left = Math.min(left, Math.floor(box.x));
      right = Math.max(right, Math.ceil(box.x + box.width));
    }

    if (left < x || right > x + width) {
      svg.setAttribute(
        "viewBox",
        `${String(left)} ${String(y)} ${String(right - left)} ${String(height)}`,
      );
      svg.setAttribute("width", String(right - left));
    }
  };

  /**
   * Render the PCI into its `dom`: the figure, a target over each of its points, the point it
   * comes back with marked, and the host told it is ready.
   *
   * @param dom The element the frame hands it, holding the markup.
   * @param configuration The configuration: the properties, the response identifier, the status,
   *   the bound response and `onready`.
   * @param state The state to restore, `undefined` (or `null`) for none.
   * @returns The PCI object.
   * @throws {AlphaPciRefusedError} When the configuration does not fit the PCI.
   */
  const getInstance = (
    dom             ,
    configuration                       ,
    state         ,
  )                   => {
    const { responseIdentifier } = configuration;
    const figure = figureOf(propertiesOf(configuration.properties));
    const loose = [...dom.childNodes].some(
      (node) => node.nodeType !== node.TEXT_NODE || (node.textContent ?? "").trim() !== "",
    );

    if (loose) {
      refuse("its markup holds content; the markup is empty, the module draws the figure.");
    }

    const document = dom.ownerDocument;
    const svg = drawFigure(document, figure);
    let mark = markOf(figure, state ?? configuration.boundTo[responseIdentifier]);
    let phase        =
      configuration.status === "interacting"
        ? { cursor: [0, 0], kind: "answering" }
        : { kind: "closed" };
    const [xMost, yMost] = figure.kind === "line" ? [figure.parts, 0] : [figure.size, figure.size];
    const drawnMark =
      figure.kind === "line"
        ? svgElement(document, "circle", {
            fill: "none",
            r: line.ring.r,
            stroke: look.mark,
            "stroke-width": line.ring.width,
          })
        : svgElement(document, "circle", {
            fill: look.mark,
            r: grid.dot,
            stroke: "#fff",
            "stroke-width": 2,
          });
    const focus = svgElement(document, "rect", { height: target, width: target });

    /**
     * The id of a point's target, unique in the frame's document by the response it answers: the
     * figure, a grid or a line, names its focused square by it (`aria-activedescendant`), so moving
     * the square says it.
     *
     * @param point The point.
     * @returns The id.
     */
    const cellId = (point       )         =>
      `tap-point-${responseIdentifier}-${String(point[0])}-${String(point[1])}`;

    focus.dataset["tap"] = "cursor";
    drawnMark.setAttribute("pointer-events", "none");
    drawnMark.setAttribute("aria-hidden", "true");

    /**
     * Give the response: the point marked, NULL for none.
     *
     * @returns The Appendix C JSON.
     */
    const getResponse = ()                   => {
      if (figure.kind === "line") {
        return mark.kind === "none" ? { base: null } : { base: { integer: mark.point[0] } };
      }

      return mark.kind === "none"
        ? { list: null }
        : { list: { integer: [mark.point[0], mark.point[1]] } };
    };

    /**
     * Show the mark where the point is, or none, the focus square on the keyboard's point, and
     * whether the figure takes taps; which point is marked, a grid's square `aria-selected` and a
     * line's tick `aria-pressed`, and which one the focus square names, on either figure, so a
     * screen reader says both (ARIA 1.2 allows `aria-activedescendant` on a `group` as on a
     * `grid`).
     */
    const show = ()       => {
      if (mark.kind === "none") {
        drawnMark.remove();
      } else {
        const { cx, cy } = placeOf(figure, mark.point);

        drawnMark.setAttribute("cx", String(cx));
        drawnMark.setAttribute("cy", String(cy));
        svg.append(drawnMark);
      }

      if (phase.kind === "answering") {
        const at = placeOf(figure, phase.cursor);

        focus.setAttribute("x", String(at.cx - target / 2));
        focus.setAttribute("y", String(at.cy - target / 2));
      }

      for (const cell of svg.querySelectorAll            ('[data-tap="target"]')) {
        const marked =
          mark.kind === "at" &&
          cell.dataset["x"] === String(mark.point[0]) &&
          cell.dataset["y"] === String(mark.point[1]);

        cell.setAttribute(
          figure.kind === "grid" ? "aria-selected" : "aria-pressed",
          String(marked),
        );
      }

      if (phase.kind === "answering") {
        svg.setAttribute("aria-activedescendant", cellId(phase.cursor));
      } else {
        svg.removeAttribute("aria-activedescendant");
      }

      svg.setAttribute("aria-disabled", String(phase.kind === "closed"));
      svg.setAttribute("tabindex", phase.kind === "answering" ? "0" : "-1");
      svg.setAttribute("aria-label", `${nameOf(figure)}; ${markName(figure, mark)}`);
    };

    const instance                   = {
      getResponse,
      getState: () => JSON.stringify(getResponse()),
      oncompleted: () => {
        phase = { kind: "closed" };
        show();
      },
    };

    /**
     * Tap a point: mark it, or take the mark away where it is marked, and tell the host the
     * response changed; nothing once the PCI no longer takes taps.
     *
     * @param point The point.
     */
    const tap = (point       )       => {
      if (phase.kind === "closed") {
        return;
      }

      const same = mark.kind === "at" && mark.point[0] === point[0] && mark.point[1] === point[1];

      mark = same ? { kind: "none" } : { kind: "at", point };
      phase = { cursor: point, kind: "answering" };
      show();
      dom.dispatchEvent(
        new CustomEvent("qti-interaction-changed", {
          bubbles: true,
          cancelable: true,
          detail: { interaction: instance, responseIdentifier, value: getResponse() },
        }),
      );
    };

    for (let y = yMost; y >= 0; y -= 1) {
      const row = svgElement(document, "g", {});

      row.setAttribute("role", figure.kind === "grid" ? "row" : "presentation");

      for (let x = 0; x <= xMost; x += 1) {
        const { cx, cy } = placeOf(figure, [x, y]);
        const [width, height] =
          figure.kind === "line" ? [target, 2 * target] : [grid.unit, grid.unit];
        const hit = svgElement(document, "rect", {
          height,
          width,
          x: cx - width / 2,
          y: cy - height / 2,
        });

        hit.dataset["tap"] = "target";
        hit.id = cellId([x, y]);
        hit.setAttribute("role", figure.kind === "grid" ? "gridcell" : "button");
        hit.setAttribute("aria-label", pointName(figure, [x, y]));
        hit.dataset["x"] = String(x);
        hit.dataset["y"] = String(y);
        hit.addEventListener("click", () => {
          tap([x, y]);
        });
        row.append(hit);
      }

      svg.append(row);
    }

    /**
     * The arrows a line moves its point by: along it alone, so Up and Down are left to the page.
     */
    const lineArrows                                                      = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
    };
    /**
     * The arrows a grid moves its point by, across and up.
     */
    const gridArrows                                                      = {
      ...lineArrows,
      ArrowDown: [0, -1],
      ArrowUp: [0, 1],
    };

    svg.append(focus);
    svg.setAttribute("role", figure.kind === "grid" ? "grid" : "group");
    svg.addEventListener("keydown", (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }

      const step = (figure.kind === "grid" ? gridArrows : lineArrows)[event.key];

      if (phase.kind === "closed") {
        return;
      }

      const { cursor } = phase;

      if (step !== undefined) {
        event.preventDefault();
        phase = {
          cursor: [
            Math.min(xMost, Math.max(0, cursor[0] + step[0])),
            Math.min(yMost, Math.max(0, cursor[1] + step[1])),
          ],
          kind: "answering",
        };
        show();

        return;
      }

      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();

        if (!event.repeat) {
          tap(cursor);
        }
      }
    });

    style(document);
    dom.replaceChildren(svg);
    fitNumerals(svg, figure);
    new ResizeObserver(() => {
      requestAnimationFrame(() => {
        fitNumerals(svg, figure);
      });
    }).observe(svg);
    show();
    configuration.onready(instance, instance.getState());

    return instance;
  };

  qtiCustomInteractionContext.register({ getInstance, typeIdentifier });
});
