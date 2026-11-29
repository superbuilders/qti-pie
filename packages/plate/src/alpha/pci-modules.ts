/**
 * Alpha's Portable Custom Interaction modules, the ones the assessment lead's K–5
 * mastery forms name. Each is a module file an item's package holds, at the path the item's
 * `qti-interaction-module` names, which the package's loader writes there from
 * {@link AlphaPciModule.script} (the "Module held" law admits a PCI item only when its module is a
 * file of its package), and which a PCI frame host loads by QTI 3.0.1's own module resolution like
 * any author's module. Core plate knows none of them: `alpha/` holds them, and no module outside it
 * imports one.
 *
 * **Why a script with types.** A module file is a classic script the frame's AMD loader runs, so it
 * loads nothing and its text is the code. Its source, `pci-modules/<id>.ts` beside the file, is
 * that script with types: it imports no value and exports nothing, its one statement is the
 * anonymous AMD `define` asking for the `qtiCustomInteractionContext` bridge, and every helper is
 * inside the factory, which registers one factory under the module's type identifier. The file,
 * `pci-modules/<id>.js`, is the source with its types stripped by the machine's Node
 * (`stripTypeScriptTypes`, strip mode, `pnpm --dir packages/plate run generate:alpha-pci-modules`),
 * which blanks each piece of type syntax and keeps every other character where it stands, so a
 * frame's stack trace names the source's own lines and columns, and the bytes depend on the source
 * alone, never on what compiles plate. `#plate/alpha/pci-modules.test.ts` holds each file to its
 * source byte for byte and to its SHA-256 pin, which the same script writes into
 * `pci-module-pins.generated.ts`, so a change to a file's bytes is a change in review.
 *
 * **Why one press recognizer, written in.** The modules that drag (build-with-blocks and
 * count-placements) read every press through one recognizer, `pci-press.part`, a fragment of the
 * factory's body: since no module file can import, the generator writes it between the
 * `/// <shared press>` marks of each source that holds them, before it strips the types, and the
 * test holds each copy to the fragment byte for byte, so the modules share one implementation of
 * a tap, a drag, a flick and a lost release, and none follows a pointer anywhere else.
 *
 * **Why the floor.** A module file runs as written, in the learner's browser, with no polyfill: so
 * it uses only what the hosts' browser floor (`#plate/browser-floor.ts`) fully supports, which
 * the test holds in each file, and specimen's suites where it runs, in Chrome.
 *
 * **Adding a module.** Its source in `pci-modules/` and its entry here, written with
 * {@link alphaPciModule} and listed in {@link alphaPciModules}; the generator writes its file and
 * pin.
 *
 * **Why a leaf.** This module imports nothing, so a host outside qti-pie (AlphaTest's player,
 * through its qti-pie submodule) imports it as TypeScript from its path, with none of plate's
 * dependencies installed, and reads each module's file from its {@link AlphaPciModule.script}.
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/impl
 * @see https://www.rfc-editor.org/rfc/rfc4198
 */

/**
 * The text a property's value may be, as the module reading it accepts it alone: one of an
 * enumeration's values; an integer from `least` to `most` in decimal digits, with no sign, no
 * leading zero and no grouping; a text of `least` to `most` characters with no space at either end;
 * a name, a text of at least one character with no space at either end, which the module writes
 * verbatim as one part's accessible name and nothing else; or names, one name for each of a
 * module's like parts in place order, each entry followed by the next after
 * {@link alphaPciNameSeparator}, as many as the record's `count` property says (an integer or an
 * enumeration of whole numbers always written), the module setting each part's accessible name from
 * its own entry. A value outside it refuses the item, naming the property.
 *
 * **Why names are properties.** A module writes no word of its own for a screen reader: every
 * `aria-label` it sets is the value of one `name` property, never composed with another text, so
 * every accessible name an item's PCI shows is the item's own text, under its author's audits, and
 * a module that says a part some other way has no text to say it with. A name has no layout to
 * fit, so its grammar bounds no length. A host finds every name a module needs from its record
 * alone, the properties of kind `name`.
 */
export type AlphaPciGrammar =
  | {
      readonly kind: "enumeration";
      readonly values: readonly [string, ...string[]];
    }
  | { readonly kind: "integer"; readonly least: number; readonly most: number }
  | { readonly kind: "name" }
  | { readonly count: string; readonly kind: "names" }
  | { readonly kind: "text"; readonly least: number; readonly most: number };

/**
 * What parts the entries of a `names` property: a vertical bar, `|`. No accessible name needs one:
 * a screen reader says a name's words and a bar is no word, so a name holding one is no name, and
 * since the bar parts the entries, a list whose name holds one has an entry more than its count and
 * is refused by its length. A bar is plain in an attribute's value, needing no escape in HTML or
 * XML, as a line break would (attribute normalization reads a written line break as a space).
 */
export const alphaPciNameSeparator = "|";

/**
 * Whether an item writes a property: always (`required`); as it likes, with the rest of its
 * `group` (`optional`); or, decided by the value of another property (`property`, an enumeration
 * of the same record that is always written), always when that value is one of `values`
 * (`required-when`) or as it likes then, with the rest of its group (`optional-when`), and never
 * otherwise. The properties of one group a form writes are written all together or not at all, so
 * a property alone in its group is written as the item likes. A property written where it is never
 * written, left out where it is always written, or left out of a group the item writes refuses the
 * item. At most one property of a record decides the others' presence.
 */
export type AlphaPciPresence =
  | { readonly kind: "optional"; readonly group: string }
  | { readonly kind: "required" }
  | {
      readonly kind: "optional-when";
      readonly group: string;
      readonly property: string;
      readonly values: readonly [string, ...string[]];
    }
  | {
      readonly kind: "required-when";
      readonly property: string;
      readonly values: readonly [string, ...string[]];
    };

/**
 * One property a module reads: its value's grammar and whether an item writes it.
 */
export interface AlphaPciProperty {
  readonly grammar: AlphaPciGrammar;
  readonly presence: AlphaPciPresence;
}

/**
 * A module's properties: every `data-*` attribute of its `qti-portable-custom-interaction` it
 * reads, by the name HTML's `dataset` gives it (`supplyRods` for `data-supply-rods`). The record is
 * closed: a module refuses any property outside it, naming it, but the two QTI 3.0.1's schema
 * itself declares on the element (`data-catalog-idref`, `data-qti-suppress-tts`), the delivery
 * system's, which every module passes over. A rule that ties one property's value to another's
 * (a row length no longer than the count, an end past the start) is the module's own, refused by
 * it, and stated in its source.
 */
export type AlphaPciProperties = Readonly<Record<string, AlphaPciProperty>>;

/**
 * One of Alpha's PCI modules, as its loader writes it into an item's package and a host serves it.
 */
export interface AlphaPciModule<
  Id extends string,
  Properties extends AlphaPciProperties = AlphaPciProperties,
> {
  /**
   * The module's id, a kebab-case name: the PCI's `module` attribute, its
   * `qti-interaction-module`'s `id`, and the name of its file.
   */
  readonly id: Id;
  /**
   * Where an item's package holds the module's file: its `qti-interaction-module`'s `primary-path`
   * with `.js` appended.
   */
  readonly path: `modules/${Id}.js`;
  /**
   * Every property the module reads ({@link AlphaPciProperties}). The module file cannot import
   * this record, so its source holds the same names, and its suite holds the module to the record.
   */
  readonly properties: Properties;
  /**
   * The module's file beside this module, `pci-modules/<id>.js`, emitted from its typed source, as
   * a URL: Node reads it with `readFile`, and a bundler that follows `new URL(…, import.meta.url)`
   * serves it as an asset.
   */
  readonly script: URL;
  /**
   * The factory's type identifier, which the item writes as its
   * `custom-interaction-type-identifier` and the module registers with the bridge: a Federated
   * Content URN (RFC 4198), QTI 3.0's recommended form, under Alpha School's namespace.
   */
  readonly typeIdentifier: `urn:fdc:alpha.school:2026:${Id}`;
}

/**
 * Write one of Alpha's PCI modules' entries from its id, its file's URL and its properties, the
 * URL written out, since a bundler finds a module's asset only by a literal
 * `new URL(…, import.meta.url)`:
 *
 * ```ts
 * export const countPlacements = alphaPciModule(
 *   "count-placements",
 *   new URL("pci-modules/count-placements.js", import.meta.url),
 *   {
 *     mat: {
 *       grammar: { kind: "enumeration", values: ["double-ten-frame", "open"] },
 *       presence: { kind: "required" },
 *     },
 *     supply: {
 *       grammar: { kind: "integer", least: 1, most: 20 },
 *       presence: { kind: "required" },
 *     },
 *   },
 * );
 * ```
 *
 * @param id The module's id.
 * @param script The URL of `pci-modules/<id>.js` beside this module.
 * @param properties Every property the module reads.
 * @returns The module.
 */
export const alphaPciModule = <
  const Id extends string,
  const Properties extends AlphaPciProperties,
>(
  id: Id,
  script: URL,
  properties: Properties,
): AlphaPciModule<Id, Properties> => ({
  id,
  path: `modules/${id}.js`,
  properties,
  script,
  typeIdentifier: `urn:fdc:alpha.school:2026:${id}`,
});

/**
 * Base-ten blocks: a number built from flats, rods and cubes, its response the count of each kind
 * on the mat (`#plate/alpha/pci-modules/build-with-blocks.ts`).
 *
 * Its properties: the cubes and the rods the supply offers, each always written, and the flats,
 * written exactly when it offers flats; and the names of the mat, the tray and each kind of piece
 * on the mat and in the tray, a flat's with the flats.
 */
export const buildWithBlocks = alphaPciModule(
  "build-with-blocks",
  new URL("pci-modules/build-with-blocks.js", import.meta.url),
  {
    cubeInTrayName: { grammar: { kind: "name" }, presence: { kind: "required" } },
    cubeOnMatName: { grammar: { kind: "name" }, presence: { kind: "required" } },
    flatInTrayName: { grammar: { kind: "name" }, presence: { group: "flats", kind: "optional" } },
    flatOnMatName: { grammar: { kind: "name" }, presence: { group: "flats", kind: "optional" } },
    matName: { grammar: { kind: "name" }, presence: { kind: "required" } },
    rodInTrayName: { grammar: { kind: "name" }, presence: { kind: "required" } },
    rodOnMatName: { grammar: { kind: "name" }, presence: { kind: "required" } },
    supplyCubes: {
      grammar: { kind: "integer", least: 1, most: 19 },
      presence: { kind: "required" },
    },
    supplyFlats: {
      grammar: { kind: "integer", least: 1, most: 9 },
      presence: { group: "flats", kind: "optional" },
    },
    supplyRods: {
      grammar: { kind: "integer", least: 1, most: 19 },
      presence: { kind: "required" },
    },
    trayName: { grammar: { kind: "name" }, presence: { kind: "required" } },
  },
);

/**
 * The counter tray: a set built from a tray of identical counters, its response the count on the
 * mat (`#plate/alpha/pci-modules/count-placements.ts`).
 *
 * Its properties: the mat, and the counters in the tray, the double ten frame's cells at most; and
 * the names of the mat, the tray, and a counter on each.
 */
export const countPlacements = alphaPciModule(
  "count-placements",
  new URL("pci-modules/count-placements.js", import.meta.url),
  {
    mat: {
      grammar: { kind: "enumeration", values: ["open", "double-ten-frame"] },
      presence: { kind: "required" },
    },
    matCounterName: { grammar: { kind: "name" }, presence: { kind: "required" } },
    matName: { grammar: { kind: "name" }, presence: { kind: "required" } },
    supply: { grammar: { kind: "integer", least: 1, most: 20 }, presence: { kind: "required" } },
    trayCounterName: { grammar: { kind: "name" }, presence: { kind: "required" } },
    trayName: { grammar: { kind: "name" }, presence: { kind: "required" } },
  },
);

/**
 * Type numbers into the boxes of a line: a fraction, a mixed number or a decimal scored on its
 * value as its numerator and denominator in lowest terms, or two to four whole-number boxes scored
 * as one answer (`#plate/alpha/pci-modules/enter-numbers.ts`).
 *
 * Its properties: the entry's kind, and the most digits a box holds, at most 4 for a fraction or
 * a mixed number (the module's own rule); the names of the keypad and its backspace key; and the
 * name of each box the entry draws: a whole entry's first and second, and its third and fourth
 * where its markup marks them (the module's own rule: as many as its marks), a fraction's
 * numerator and denominator, a mixed number's whole number besides, a decimal's number.
 */
export const enterNumbers = alphaPciModule(
  "enter-numbers",
  new URL("pci-modules/enter-numbers.js", import.meta.url),
  {
    backspaceName: { grammar: { kind: "name" }, presence: { kind: "required" } },
    denominatorName: {
      grammar: { kind: "name" },
      presence: { kind: "required-when", property: "entry", values: ["fraction", "mixed"] },
    },
    digits: { grammar: { kind: "integer", least: 1, most: 9 }, presence: { kind: "required" } },
    entry: {
      grammar: { kind: "enumeration", values: ["whole", "fraction", "mixed", "decimal"] },
      presence: { kind: "required" },
    },
    firstBoxName: {
      grammar: { kind: "name" },
      presence: { kind: "required-when", property: "entry", values: ["whole"] },
    },
    fourthBoxName: {
      grammar: { kind: "name" },
      presence: { group: "fourth", kind: "optional-when", property: "entry", values: ["whole"] },
    },
    keypadName: { grammar: { kind: "name" }, presence: { kind: "required" } },
    numberName: {
      grammar: { kind: "name" },
      presence: { kind: "required-when", property: "entry", values: ["decimal"] },
    },
    numeratorName: {
      grammar: { kind: "name" },
      presence: { kind: "required-when", property: "entry", values: ["fraction", "mixed"] },
    },
    secondBoxName: {
      grammar: { kind: "name" },
      presence: { kind: "required-when", property: "entry", values: ["whole"] },
    },
    thirdBoxName: {
      grammar: { kind: "name" },
      presence: { group: "third", kind: "optional-when", property: "entry", values: ["whole"] },
    },
    wholeName: {
      grammar: { kind: "name" },
      presence: { kind: "required-when", property: "entry", values: ["mixed"] },
    },
  },
);

/**
 * Mark objects: identical objects a tap rings and a second tap unrings, its response the count
 * ringed (`#plate/alpha/pci-modules/mark-objects.ts`).
 *
 * Its properties: the layout, the objects, at most 10 scattered, and for rows the row's length,
 * at most the objects (the module's own rules).
 */
export const markObjects = alphaPciModule(
  "mark-objects",
  new URL("pci-modules/mark-objects.js", import.meta.url),
  {
    layout: {
      grammar: { kind: "enumeration", values: ["rows", "scatter"] },
      presence: { kind: "required" },
    },
    objects: { grammar: { kind: "integer", least: 1, most: 20 }, presence: { kind: "required" } },
    perRow: {
      grammar: { kind: "integer", least: 1, most: 10 },
      presence: { kind: "required-when", property: "layout", values: ["rows"] },
    },
  },
);

/**
 * Tap to shade the parts of a partitioned shape or of a set of one pictured object, the Grade 3
 * fraction items' PCI (`#plate/alpha/pci-modules/shade-parts.ts`): the response is the number of
 * parts shaded.
 *
 * Its properties: the figure and its parts, a rectangle's rows dividing them, and for the
 * equivalence form the shown model's parts, a proper divisor of the parts, and its shaded parts,
 * fewer than its parts, with a rectangle's shown rows, written all together or not at all, a
 * rectangle's two models aligned and cut along their length (the module's own rules); and the
 * names of the whole the child shades, of each of its parts by place, as many as its parts, and of
 * the shown model, with the shown model's properties.
 */
export const shadeParts = alphaPciModule(
  "shade-parts",
  new URL("pci-modules/shade-parts.js", import.meta.url),
  {
    partNames: { grammar: { count: "parts", kind: "names" }, presence: { kind: "required" } },
    parts: {
      grammar: { kind: "enumeration", values: ["2", "3", "4", "6", "8"] },
      presence: { kind: "required" },
    },
    rows: {
      grammar: { kind: "enumeration", values: ["1", "2", "3", "4", "6", "8"] },
      presence: { kind: "required-when", property: "whole", values: ["rectangle"] },
    },
    shownName: {
      grammar: { kind: "name" },
      presence: {
        group: "shown",
        kind: "optional-when",
        property: "whole",
        values: ["circle", "rectangle"],
      },
    },
    shownParts: {
      grammar: { kind: "enumeration", values: ["2", "3", "4"] },
      presence: {
        group: "shown",
        kind: "optional-when",
        property: "whole",
        values: ["circle", "rectangle"],
      },
    },
    shownRows: {
      grammar: { kind: "integer", least: 1, most: 2 },
      presence: { group: "shown", kind: "optional-when", property: "whole", values: ["rectangle"] },
    },
    shownShaded: {
      grammar: { kind: "integer", least: 1, most: 3 },
      presence: {
        group: "shown",
        kind: "optional-when",
        property: "whole",
        values: ["circle", "rectangle"],
      },
    },
    whole: {
      grammar: { kind: "enumeration", values: ["rectangle", "circle", "set"] },
      presence: { kind: "required" },
    },
    wholeName: { grammar: { kind: "name" }, presence: { kind: "required" } },
  },
);

/**
 * Tap a point: a tick of a number line labelled only at its ends, or an intersection of a
 * first-quadrant grid, its response the tick's place or the point's coordinates
 * (`#plate/alpha/pci-modules/tap-point.ts`).
 *
 * Its properties: the kind; for a line its start, its end past the start and its parts; for a
 * grid its size, and its two axes' titles, both or neither (the module's own rules); the figure's
 * name with nothing marked and with a point marked; and for a line the names of its start tick,
 * its end tick and every other tick alike, for a grid the name of every intersection alike.
 */
export const tapPoint = alphaPciModule(
  "tap-point",
  new URL("pci-modules/tap-point.js", import.meta.url),
  {
    end: {
      grammar: { kind: "integer", least: 1, most: 1_000_000 },
      presence: { kind: "required-when", property: "kind", values: ["line"] },
    },
    endTickName: {
      grammar: { kind: "name" },
      presence: { kind: "required-when", property: "kind", values: ["line"] },
    },
    kind: {
      grammar: { kind: "enumeration", values: ["line", "grid"] },
      presence: { kind: "required" },
    },
    markedName: { grammar: { kind: "name" }, presence: { kind: "required" } },
    parts: {
      grammar: { kind: "integer", least: 2, most: 12 },
      presence: { kind: "required-when", property: "kind", values: ["line"] },
    },
    pointName: {
      grammar: { kind: "name" },
      presence: { kind: "required-when", property: "kind", values: ["grid"] },
    },
    size: {
      grammar: { kind: "integer", least: 1, most: 10 },
      presence: { kind: "required-when", property: "kind", values: ["grid"] },
    },
    start: {
      grammar: { kind: "integer", least: 0, most: 999_999 },
      presence: { kind: "required-when", property: "kind", values: ["line"] },
    },
    startTickName: {
      grammar: { kind: "name" },
      presence: { kind: "required-when", property: "kind", values: ["line"] },
    },
    tickName: {
      grammar: { kind: "name" },
      presence: { kind: "required-when", property: "kind", values: ["line"] },
    },
    unmarkedName: { grammar: { kind: "name" }, presence: { kind: "required" } },
    xTitle: {
      grammar: { kind: "text", least: 1, most: 40 },
      presence: { group: "titles", kind: "optional-when", property: "kind", values: ["grid"] },
    },
    yTitle: {
      grammar: { kind: "text", least: 1, most: 40 },
      presence: { group: "titles", kind: "optional-when", property: "kind", values: ["grid"] },
    },
  },
);

/**
 * Every one of Alpha's PCI modules.
 */
export const alphaPciModules = [
  buildWithBlocks,
  countPlacements,
  enterNumbers,
  markObjects,
  shadeParts,
  tapPoint,
] as const satisfies readonly AlphaPciModule<string>[];

/**
 * The id of one of Alpha's PCI modules.
 */
export type AlphaPciModuleId = (typeof alphaPciModules)[number]["id"];

/**
 * The declarations every module's board carries, the element a child presses, taps or drags on, so
 * no press selects text, raises iOS's long-press callout over a picture, or flashes a tap colour
 * (an iPad's long press on a counter mid-drag raised the image callout where one module had none).
 * A module file is a leaf that imports nothing, so each board's rule writes this text itself;
 * `pci-modules.test.ts` holds every module file to it, so no module can lack a declaration.
 * `touch-action` stays each module's own: `none` where a finger drags, `manipulation` where it
 * taps.
 */
export const alphaPciBoardStyle =
  "user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent";

/**
 * The record of properties of one of Alpha's PCI modules, by its id.
 */
export type PropertiesRecordOf<Id extends AlphaPciModuleId> = Extract<
  (typeof alphaPciModules)[number],
  { readonly id: Id }
>["properties"];

/**
 * The text an item writes for a property of a grammar: one of an enumeration's values, an
 * integer's digits, or a text.
 */
type ValueOf<Grammar extends AlphaPciGrammar> = Grammar extends {
  readonly kind: "enumeration";
  readonly values: readonly (infer Value)[];
}
  ? Value
  : Grammar extends { readonly kind: "integer" }
    ? `${bigint}`
    : string;

/**
 * The property that decides another's presence in a record, none when no property does.
 */
type DeciderOf<Record extends AlphaPciProperties> = {
  readonly [Name in keyof Record]: Record[Name]["presence"] extends {
    readonly property: infer Decider;
  }
    ? Decider
    : never;
}[keyof Record];

/**
 * Whether a property is written, given the deciding property's value: `required`, `optional` or
 * `absent`.
 */
type WrittenOf<Presence extends AlphaPciPresence, Decided> = Presence extends {
  readonly kind: "optional" | "required";
}
  ? Presence["kind"]
  : Presence extends { readonly values: readonly (infer Value)[] }
    ? Decided extends Value
      ? Presence["kind"] extends "required-when"
        ? "required"
        : "optional"
      : "absent"
    : never;

/**
 * Flatten an intersection of structs into one struct.
 */
type Struct<Fields> = { readonly [Name in keyof Fields]: Fields[Name] };

/**
 * The struct with no member: what a form writes for a group it leaves out.
 */
type Nothing = { readonly [Name in never]: never };

/**
 * The properties of a record a form always writes, where the deciding property `Decider`, if any,
 * has the value `Decided`.
 */
type RequiredOf<Record extends AlphaPciProperties, Decider, Decided> = {
  readonly [
    Name in keyof Record as WrittenOf<Record[Name]["presence"], Decided> extends "required"
      ? Name
      : never
  ]: Name extends Decider ? Decided : ValueOf<Record[Name]["grammar"]>;
};

/**
 * The groups of a record's properties a form writes as the item likes.
 */
type GroupsOf<Record extends AlphaPciProperties, Decided> = {
  readonly [Name in keyof Record]: WrittenOf<Record[Name]["presence"], Decided> extends "optional"
    ? Record[Name]["presence"] extends { readonly group: infer Group }
      ? Group
      : never
    : never;
}[keyof Record];

/**
 * The properties of one group a form writes, each a member, written together.
 */
type GroupOf<Record extends AlphaPciProperties, Decided, Group> = {
  readonly [
    Name in keyof Record as WrittenOf<Record[Name]["presence"], Decided> extends "optional"
      ? Record[Name]["presence"] extends { readonly group: Group }
        ? Name
        : never
      : never
  ]: ValueOf<Record[Name]["grammar"]>;
};

/**
 * What a form writes of its groups: for each, none of its properties or all of them, the choices
 * of every group together, as a union of intersections.
 */
type ChoicesOf<Record extends AlphaPciProperties, Decided> = [GroupsOf<Record, Decided>] extends [
  never,
]
  ? Nothing
  : {
        readonly [Group in GroupsOf<Record, Decided> & string]: (
          choice: GroupOf<Record, Decided, Group> | Nothing,
        ) => void;
      }[GroupsOf<Record, Decided> & string] extends (choice: infer Chosen) => void
    ? Chosen
    : never;

/**
 * Close each member of a union of intersections over a record: one struct of its own members,
 * with every other property of the record a member that holds no value (`?: never`), so an object
 * literal that writes a property the member leaves out (a group written in part, another form's
 * property) is assignable to no member, as an object of the member's keys alone would be under
 * excess-property checking, which TypeScript runs against the keys of every member a literal's
 * discriminant selects together, never one member alone.
 */
type Closed<Record extends AlphaPciProperties, Fields> = Fields extends unknown
  ? Struct<Fields & { readonly [Name in Exclude<keyof Record, keyof Fields>]?: never }>
  : never;

/**
 * The property sets of a record an item writes, where the deciding property `Decider`, if any,
 * has the value `Decided`: each property always written a member, each group written as the item
 * likes either wholly members or wholly absent, and every other property of the record absent.
 */
type FormOf<Record extends AlphaPciProperties, Decider, Decided> = Closed<
  Record,
  RequiredOf<Record, Decider, Decided> & ChoicesOf<Record, Decided>
>;

/**
 * Every property set a record admits, as exact structs: one struct where no property decides
 * another's presence, and otherwise one for each value of the deciding property.
 */
type FormsOf<Record extends AlphaPciProperties> = [DeciderOf<Record>] extends [never]
  ? FormOf<Record, never, never>
  : DeciderOf<Record> extends infer Decider extends keyof Record & string
    ? ValueOf<Record[Decider]["grammar"]> extends infer Decided
      ? Decided extends unknown
        ? FormOf<Record, Decider, Decided>
        : never
      : never
    : never;

/**
 * The properties an item writes for one of Alpha's PCI modules, by the module's id, as a union of
 * closed structs by the names HTML's `dataset` gives them, one for each form and each choice of its
 * groups: `PropertiesOf<"count-placements">` is `{ readonly mat: "open" | "double-ten-frame";
 * readonly supply: `${bigint}` }`, and in a struct every property of the record it leaves out is
 * `?: never`. So an object literal with a stray property, another form's, or a group written in
 * part is refused, as is a typed object holding another form's property or part of a group. A
 * host's union of every module with its properties is `{ [Id in AlphaPciModuleId]: { module: Id;
 * properties: PropertiesOf<Id> } }[AlphaPciModuleId]`.
 */
export type PropertiesOf<Id extends AlphaPciModuleId> = FormsOf<PropertiesRecordOf<Id>>;
