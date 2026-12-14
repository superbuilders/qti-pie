/**
 * Alpha's PCI modules (`#plate/alpha/pci-modules.ts`) against their typed sources and their pins:
 *
 * - Each module file is its source with the types stripped, byte for byte. The oracle is Node's own
 *   type stripping (`stripTypeScriptTypes` of `node:module`, strip mode), the generator's rule, so
 *   a source edited without `generate:alpha-pci-modules` fails here.
 * - Each module file's SHA-256 is its pin in `pci-module-pins.generated.ts` (Bjorn, Q3: the module
 *   file is generated from typed TypeScript), which the generator writes with the files, so a
 *   change to the bytes an item's package holds changes a pin in the same commit, and a file edited
 *   by hand fails here.
 * - Each module's id is a kebab-case name.
 * - Each module file writes the board style every module shares ({@link alphaPciBoardStyle}).
 * - Each module's properties are a well-formed record: each grammar admits a value, and at most one
 *   property, an enumeration always written, decides the others' presence, by its own values. The
 *   types derived from a record are its property sets, pinned exactly, each closed over the record;
 *   and the compiler itself (`#plate/test/refusals.ts`) refuses an object literal with a stray
 *   property (TS2353), and a literal or a typed object with another form's property or a group
 *   written in part (TS2322), assigned to a module's `PropertiesOf` or to a host's union, while
 *   each whole set compiles. The module holds to its record in its suite (`@qti-pie/specimen`'s
 *   `src/alpha/`), which boots it on the record's sets.
 * - Each module's source holds the reader of its properties written from its entry
 *   (`#plate/alpha/pci-properties.ts`), byte for byte between its marks, so a record changed
 *   without `generate:alpha-pci-modules` fails here; and each module, run as the frame's loader
 *   runs it, refuses an item that leaves out a property its set needs, saying the property is
 *   absent, in the words every module's refusal starts with.
 * - The modules that drag, build-with-blocks and count-placements, each hold the one press
 *   recognizer, `pci-press.part`, byte for byte between its marks, and no module follows a pointer
 *   (its moves, its release, or HTML's drag and drop) anywhere else.
 * - The folder holds each module's source and file, and nothing else, and each module's URL names its
 *   file there.
 * - Each module file, run as the frame's loader runs it, defines one anonymous AMD module asking for
 *   the bridge alone, whose factory registers one factory under the module's type identifier.
 *
 * @module
 */
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { assert, describe, expectTypeOf, it } from "@effect/vitest";
import { regex } from "arkregex";
import { Effect } from "effect";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import type { AlphaPciRoleId } from "@qti-pie/processing/pci-roles.ts";
import { alphaPciBoardStyle, alphaPciModules } from "#plate/alpha/pci-modules.ts";
import type {
  AlphaPciGrammar,
  AlphaPciModuleId,
  AlphaPciProperties,
  PropertiesOf,
} from "#plate/alpha/pci-modules.ts";
import { pinned } from "#plate/alpha/pci-module-pins.generated.ts";
import { propertiesBlockOf } from "#plate/alpha/pci-properties.ts";
import {
  evaluatorBlockOf,
  evaluatorMarks,
  pressMarks,
  propertiesMarks,
  writtenBetween,
} from "#plate/alpha/pci-sources.ts";
import { lackedIn } from "#plate/test/browser-floor.ts";
import { refusedCalls } from "#plate/test/refusals.ts";

/**
 * Each module's board, the element a child presses, taps or drags on, by the selector its file's
 * stylesheet spells it with: the one rule that must carry {@link alphaPciBoardStyle}. A module this
 * table does not name fails to compile, so a new module names its board here.
 */
const board: Readonly<Record<AlphaPciModuleId, string>> = {
  "build-with-blocks": "svg {",
  calculator: `\${part("whole")}{`,
  "count-placements": "[data-board] {",
  "enter-numbers": `\${part("whole")}{`,
  "mark-objects": `\${part("object")}{`,
  "shade-parts": `\${part("model")}{`,
  "tap-point": `\${part("figure")}{`,
};

/**
 * The folder of the module sources and their files.
 */
const folder = path.join(import.meta.dirname, "pci-modules");

/**
 * The files of the module folder, by name: the entries of `alpha/` under it, so a folder that
 * holds no module yet reads as empty.
 *
 * @returns The names, sorted.
 */
const folderFiles = (): readonly string[] =>
  readdirSync(import.meta.dirname, { recursive: true })
    .map(String)
    .filter((entry) => path.dirname(entry) === "pci-modules")
    .map((entry) => path.basename(entry));

/**
 * A module file's source: the file beside it named `.ts`.
 *
 * @param file A module file, by its path.
 * @returns Its source, by its path.
 */
const sourceOf = (file: string): string => file.replace(regex("\\.js$", "u"), ".ts");

/**
 * A module file's pin: its SHA-256, base64, as Subresource Integrity writes it.
 *
 * @param script The module file's URL.
 * @returns The pin.
 */
const pinOf = (script: URL): string =>
  `sha256-${createHash("sha256").update(readFileSync(script)).digest("base64")}`;

/**
 * A host's union of every module with its properties, as the leaf's `PropertiesOf` says to write
 * it.
 */
type Hosted = {
  readonly [Id in AlphaPciModuleId]: { readonly module: Id; readonly properties: PropertiesOf<Id> };
}[AlphaPciModuleId];

/**
 * The parts a shade-parts whole is cut into.
 */
type ShadeParts = "2" | "3" | "4" | "6" | "8";

/**
 * The rows a shade-parts rectangle is cut into.
 */
type ShadeRows = "1" | "2" | "3" | "4" | "6" | "8";

/**
 * TypeScript's diagnostic for an object literal's property its target's type does not hold.
 */
const excessProperty = 2353;

/**
 * TypeScript's diagnostic for an object lacking a property its target's type requires.
 */
const missingProperty = 2741;

/**
 * TypeScript's diagnostic for a value not assignable to its target's type.
 */
const notAssignable = 2322;

/**
 * Whether a grammar admits a value: an enumeration of values none written twice, or a range whose
 * least is no more than its most, from 0 for an integer and from 1 for a text.
 *
 * @param grammar The grammar.
 * @returns Whether it admits one.
 */
const admitsAValue = (grammar: AlphaPciGrammar): boolean =>
  grammar.kind === "enumeration"
    ? new Set(grammar.values).size === grammar.values.length
    : Number.isSafeInteger(grammar.least) &&
      Number.isSafeInteger(grammar.most) &&
      grammar.least >= (grammar.kind === "integer" ? 0 : 1) &&
      grammar.least <= grammar.most;

/**
 * A factory as a module registers it with the bridge, as far as this suite reads and calls one:
 * with an element and a configuration, and no state.
 */
interface Registration {
  readonly getInstance: (dom: object, configuration: Readonly<Record<string, unknown>>) => unknown;
  readonly typeIdentifier: unknown;
}

/**
 * The `qtiCustomInteractionContext` bridge a module's factory is handed.
 */
interface Bridge {
  readonly register: (registration: Registration) => void;
}

/**
 * One `define` call a module file made: its dependencies and its factory.
 */
interface Defined {
  readonly dependencies: readonly string[];
  readonly factory: (bridge: Bridge) => void;
}

/**
 * Run a module file as the frame's loader does, a classic script with `define` as a global, in a
 * context of its own.
 *
 * @param script The module file's text.
 * @returns Each `define` call it made, in order.
 */
const definedBy = (script: string): readonly Defined[] => {
  const calls: Defined[] = [];

  runInNewContext(script, {
    define: (dependencies: Defined["dependencies"], factory: Defined["factory"]) => {
      calls.push({ dependencies, factory });
    },
  });

  return calls;
};

/**
 * Call a module's factory with a bridge that records each factory registered with it.
 *
 * @param defined The module's `define` call.
 * @returns Each factory registered, in order.
 */
const registeredBy = ({ factory }: Defined): readonly Registration[] => {
  const registered: Registration[] = [];

  assert.isFunction(factory);
  factory({
    register: (registration) => {
      registered.push(registration);
    },
  });

  return registered;
};

/**
 * Each module's whole sets, by attribute as an item writes it, each written with every group of
 * two or more properties its form has and no group of one, so that each property is one the set
 * needs: one its form always writes, or one of a group it writes, which it writes all together.
 */
const needing: Readonly<Record<AlphaPciModuleId, readonly Readonly<Record<string, string>>[]>> = {
  "build-with-blocks": [{ "data-supply-cubes": "9", "data-supply-rods": "9" }],
  calculator: [
    { "data-expression": "a", "data-output": "number", "data-sig-figs": "4" },
    { "data-expression": "a", "data-output": "formula" },
  ],
  "count-placements": [{ "data-mat": "open", "data-supply": "5" }],
  "enter-numbers": [{ "data-digits": "2", "data-entry": "whole" }],
  "mark-objects": [
    { "data-layout": "rows", "data-objects": "6", "data-per-row": "3" },
    { "data-layout": "scatter", "data-objects": "6" },
  ],
  "shade-parts": [
    {
      "data-parts": "4",
      "data-shown-parts": "2",
      "data-shown-shaded": "1",
      "data-whole": "circle",
    },
    {
      "data-parts": "4",
      "data-rows": "2",
      "data-shown-parts": "2",
      "data-shown-rows": "1",
      "data-shown-shaded": "1",
      "data-whole": "rectangle",
    },
    { "data-parts": "4", "data-whole": "set" },
  ],
  "tap-point": [
    { "data-end": "5", "data-kind": "line", "data-parts": "5", "data-start": "0" },
    { "data-kind": "grid", "data-size": "5", "data-x-title": "x", "data-y-title": "y" },
  ],
};

/**
 * An attribute's name as HTML's `dataset` gives it: `data-` dropped, and each hyphen before a
 * lowercase letter dropped with the letter raised.
 *
 * @param attribute The attribute's name.
 * @returns Its dataset name.
 */
const datasetNameOf = (attribute: string): string =>
  attribute
    .slice("data-".length)
    .replaceAll(regex("-([a-z])", "gu"), (_hyphen, letter: string) => letter.toUpperCase());

describe("Alpha's PCI modules", () => {
  it("are each written from their id, a kebab-case name", () => {
    for (const entry of alphaPciModules) {
      assert.match(entry.id, regex("^[a-z][a-z\\d]*(?:-[a-z\\d]+)*$", "u"));
    }
  });

  it("each read a well-formed record of properties", () => {
    for (const { id, properties } of alphaPciModules) {
      const record: AlphaPciProperties = properties;
      const deciders = new Set(
        Object.values(record).flatMap(({ presence }) =>
          presence.kind === "optional-when" || presence.kind === "required-when"
            ? [presence.property]
            : [],
        ),
      );

      for (const [name, { grammar }] of Object.entries(record)) {
        assert.match(
          name,
          regex("^[a-z]+(?:[A-Z][a-z]+)*$", "u"),
          `${id}: ${name} is a dataset name`,
        );
        assert.isTrue(admitsAValue(grammar), `${id}: ${name}'s grammar admits a value`);
      }

      assert.isAtMost(deciders.size, 1, `${id}: at most one property decides presence`);

      for (const decider of deciders) {
        const decides = record[decider];

        assert.strictEqual(
          decides?.presence.kind,
          "required",
          `${id}: ${decider} is always written`,
        );
        assert.strictEqual(
          decides?.grammar.kind,
          "enumeration",
          `${id}: ${decider} is an enumeration`,
        );

        for (const { presence } of Object.values(record)) {
          if (presence.kind === "optional-when" || presence.kind === "required-when") {
            for (const value of presence.values) {
              assert.include(
                decides?.grammar.kind === "enumeration" ? decides.grammar.values : [],
                value,
                `${id}: ${decider} can be ${value}`,
              );
            }
          }
        }
      }
    }
  });

  it("type each module's property sets exactly, each a whole form closed over its record", () => {
    expectTypeOf<PropertiesOf<"build-with-blocks">>().toEqualTypeOf<
      | {
          readonly supplyCubes: `${bigint}`;
          readonly supplyFlats?: never;
          readonly supplyRods: `${bigint}`;
        }
      | {
          readonly supplyCubes: `${bigint}`;
          readonly supplyFlats: `${bigint}`;
          readonly supplyRods: `${bigint}`;
        }
    >();
    expectTypeOf<PropertiesOf<"count-placements">>().toEqualTypeOf<{
      readonly mat: "double-ten-frame" | "open";
      readonly supply: `${bigint}`;
    }>();
    expectTypeOf<PropertiesOf<"enter-numbers">>().toEqualTypeOf<{
      readonly digits: `${bigint}`;
      readonly entry: "decimal" | "fraction" | "mixed" | "whole";
    }>();
    expectTypeOf<PropertiesOf<"mark-objects">>().toEqualTypeOf<
      | { readonly layout: "rows"; readonly objects: `${bigint}`; readonly perRow: `${bigint}` }
      | { readonly layout: "scatter"; readonly objects: `${bigint}`; readonly perRow?: never }
    >();
    expectTypeOf<PropertiesOf<"shade-parts">>().toEqualTypeOf<
      | {
          readonly parts: ShadeParts;
          readonly rows?: never;
          readonly shownParts?: never;
          readonly shownRows?: never;
          readonly shownShaded?: never;
          readonly whole: "circle";
        }
      | {
          readonly parts: ShadeParts;
          readonly rows?: never;
          readonly shownParts: "2" | "3" | "4";
          readonly shownRows?: never;
          readonly shownShaded: `${bigint}`;
          readonly whole: "circle";
        }
      | {
          readonly parts: ShadeParts;
          readonly rows: ShadeRows;
          readonly shownParts?: never;
          readonly shownRows?: never;
          readonly shownShaded?: never;
          readonly whole: "rectangle";
        }
      | {
          readonly parts: ShadeParts;
          readonly rows: ShadeRows;
          readonly shownParts: "2" | "3" | "4";
          readonly shownRows: `${bigint}`;
          readonly shownShaded: `${bigint}`;
          readonly whole: "rectangle";
        }
      | {
          readonly parts: ShadeParts;
          readonly rows?: never;
          readonly shownParts?: never;
          readonly shownRows?: never;
          readonly shownShaded?: never;
          readonly whole: "set";
        }
    >();
    expectTypeOf<PropertiesOf<"tap-point">>().toEqualTypeOf<
      | {
          readonly end: `${bigint}`;
          readonly kind: "line";
          readonly parts: `${bigint}`;
          readonly size?: never;
          readonly start: `${bigint}`;
          readonly xTitle?: never;
          readonly yTitle?: never;
        }
      | {
          readonly end?: never;
          readonly kind: "grid";
          readonly parts?: never;
          readonly size: `${bigint}`;
          readonly start?: never;
          readonly xTitle?: never;
          readonly yTitle?: never;
        }
      | {
          readonly end?: never;
          readonly kind: "grid";
          readonly parts?: never;
          readonly size: `${bigint}`;
          readonly start?: never;
          readonly xTitle: string;
          readonly yTitle: string;
        }
    >();
    expectTypeOf<AlphaPciModuleId>().toEqualTypeOf<AlphaPciRoleId>();
    expectTypeOf<Hosted>().toEqualTypeOf<
      | {
          readonly module: "build-with-blocks";
          readonly properties: PropertiesOf<"build-with-blocks">;
        }
      | { readonly module: "calculator"; readonly properties: PropertiesOf<"calculator"> }
      | {
          readonly module: "count-placements";
          readonly properties: PropertiesOf<"count-placements">;
        }
      | { readonly module: "enter-numbers"; readonly properties: PropertiesOf<"enter-numbers"> }
      | { readonly module: "mark-objects"; readonly properties: PropertiesOf<"mark-objects"> }
      | { readonly module: "shade-parts"; readonly properties: PropertiesOf<"shade-parts"> }
      | { readonly module: "tap-point"; readonly properties: PropertiesOf<"tap-point"> }
    >();
  });

  it.effect(
    "refuse, as the compiler reads them, a set with a stray, another form's or part of a group's property",
    () =>
      Effect.gen(function* compiled() {
        const head = [
          'import type { AlphaPciModuleId, PropertiesOf } from "#plate/alpha/pci-modules.ts";',
          "type Hosted = { readonly [Id in AlphaPciModuleId]: { readonly module: Id; readonly properties: PropertiesOf<Id> } }[AlphaPciModuleId];",
          'const widened = { parts: "4", shownParts: "2", whole: "circle" } as const;',
          'const widenedWhole = { parts: "4", shownParts: "2", shownShaded: "1", whole: "circle" } as const;',
        ];
        const whole = [
          'export const w1: PropertiesOf<"count-placements"> = { mat: "open", supply: "5" };',
          'export const w2: PropertiesOf<"build-with-blocks"> = { supplyCubes: "9", supplyRods: "9" };',
          'export const w3: PropertiesOf<"build-with-blocks"> = { supplyCubes: "9", supplyFlats: "1", supplyRods: "9" };',
          'export const w4: PropertiesOf<"enter-numbers"> = { digits: "2", entry: "whole" };',
          'export const w5: PropertiesOf<"mark-objects"> = { layout: "rows", objects: "5", perRow: "5" };',
          'export const w6: PropertiesOf<"mark-objects"> = { layout: "scatter", objects: "5" };',
          'export const w7: PropertiesOf<"shade-parts"> = { parts: "4", whole: "circle" };',
          'export const w8: PropertiesOf<"shade-parts"> = { parts: "4", shownParts: "2", shownShaded: "1", whole: "circle" };',
          'export const w9: PropertiesOf<"shade-parts"> = { parts: "4", rows: "1", shownParts: "2", shownRows: "1", shownShaded: "1", whole: "rectangle" };',
          'export const w10: PropertiesOf<"shade-parts"> = { parts: "4", whole: "set" };',
          'export const w11: PropertiesOf<"tap-point"> = { end: "5", kind: "line", parts: "5", start: "0" };',
          'export const w12: PropertiesOf<"tap-point"> = { kind: "grid", size: "5" };',
          'export const w13: PropertiesOf<"tap-point"> = { kind: "grid", size: "5", xTitle: "x", yTitle: "y" };',
          'export const w14: PropertiesOf<"shade-parts"> = widenedWhole;',
          'export const w15: Hosted = { module: "tap-point", properties: { kind: "grid", size: "5", xTitle: "x", yTitle: "y" } };',
        ];
        const strays = [
          'export const s1: PropertiesOf<"count-placements"> = { mat: "open", supply: "5", target: "7" };',
          'export const s2: PropertiesOf<"build-with-blocks"> = { supplyCubes: "9", supplyRods: "9", supplyTens: "9" };',
          'export const s3: PropertiesOf<"enter-numbers"> = { digits: "2", entry: "whole", ssml: "x" };',
          'export const s4: PropertiesOf<"shade-parts"> = { colour: "red", parts: "4", whole: "circle" };',
          'export const s5: Hosted = { module: "count-placements", properties: { mat: "open", supply: "5", target: "7" } };',
        ];
        const lacking = [
          'export const p3: PropertiesOf<"tap-point"> = { kind: "grid", size: "5", xTitle: "x" };',
        ];
        const parted = [
          'export const p1: PropertiesOf<"shade-parts"> = { parts: "4", shownParts: "2", whole: "circle" };',
          'export const p2: PropertiesOf<"shade-parts"> = { parts: "4", rows: "2", shownRows: "1", whole: "rectangle" };',
          'export const p4: PropertiesOf<"shade-parts"> = { parts: "4", rows: "1", shownParts: "2", shownShaded: "1", whole: "rectangle" };',
          'export const p5: PropertiesOf<"mark-objects"> = { layout: "scatter", objects: "5", perRow: "5" };',
          'export const p6: PropertiesOf<"tap-point"> = { kind: "grid", parts: "4", size: "5" };',
          'export const p7: Hosted = { module: "shade-parts", properties: { parts: "4", shownParts: "2", whole: "circle" } };',
          'export const p8: Hosted = { module: "shade-parts", properties: { parts: "4", rows: "2", shownRows: "1", whole: "rectangle" } };',
          'export const p9: Hosted = { module: "tap-point", properties: { kind: "grid", size: "5", xTitle: "x" } };',
          'export const p10: Hosted = { module: "shade-parts", properties: { parts: "4", rows: "1", shownParts: "2", shownShaded: "1", whole: "rectangle" } };',
          'export const p11: PropertiesOf<"shade-parts"> = widened;',
        ];

        assert.deepStrictEqual(
          yield* refusedCalls(head, [...whole, ...strays, ...lacking, ...parted]),
          [
            ...strays.map((line) => ({ code: excessProperty, line })),
            ...lacking.map((line) => ({ code: missingProperty, line })),
            ...parted.map((line) => ({ code: notAssignable, line })),
          ],
          "each whole set compiles; each stray is an excess property (TS2353); a grid's one title lacks the other, which the member it is read against holds (TS2741); and each other set with another form's property or part of a group is assignable to no member (TS2322)",
        );
      }),
  );

  it("are each their typed source with the types stripped, byte for byte", () => {
    for (const { script } of alphaPciModules) {
      const file = fileURLToPath(script);

      assert.strictEqual(
        readFileSync(file, "utf-8"),
        stripTypeScriptTypes(readFileSync(sourceOf(file), "utf-8")),
        `${path.relative(folder, file)} is not its source with the types stripped: run \`pnpm run generate:alpha-pci-modules\` in packages/plate.`,
      );
    }
  });

  it("each hold the reader of their properties written from their entry, byte for byte", () => {
    const part = readFileSync(path.join(import.meta.dirname, "pci-properties.part"), "utf-8");

    for (const entry of alphaPciModules) {
      const file = sourceOf(fileURLToPath(entry.script));
      const source = readFileSync(file, "utf-8");

      assert.strictEqual(
        writtenBetween(
          path.relative(folder, file),
          source,
          propertiesMarks,
          propertiesBlockOf(entry, part),
          "every",
        ),
        source,
        `${entry.id}'s reader is not the one its entry writes: run \`pnpm run generate:alpha-pci-modules\` in packages/plate.`,
      );
    }
  });

  it("each refuse an item that leaves out a property its set needs, saying it is absent", () => {
    for (const { id, script, typeIdentifier } of alphaPciModules) {
      const registered = definedBy(readFileSync(script, "utf-8")).flatMap(registeredBy);

      assert.lengthOf(registered, 1);

      for (const [{ getInstance }, set] of registered.flatMap((registration) =>
        needing[id].map((needed) => [registration, needed] as const),
      )) {
        for (const left of Object.keys(set)) {
          const properties = Object.fromEntries(
            Object.entries(set)
              .filter(([attribute]) => attribute !== left)
              .map(([attribute, value]) => [datasetNameOf(attribute), value]),
          );

          assert.throws(
            () =>
              getInstance(
                {},
                { boundTo: {}, properties, responseIdentifier: "RESPONSE", status: "interacting" },
              ),
            `The ${id} PCI (${typeIdentifier}) cannot run: its property ${left} is absent`,
            `${id} without ${left}`,
          );
        }
      }
    }
  });

  it("each hash to their pin", () => {
    assert.deepStrictEqual(
      Object.fromEntries(alphaPciModules.map(({ id, script }) => [id, pinOf(script)])),
      pinned,
      "A module file's bytes changed, or a module has no pin: run `pnpm run generate:alpha-pci-modules` in packages/plate, which writes each pin.",
    );
  });

  it("that drag each hold the one press recognizer, byte for byte, and follow a pointer nowhere else", () => {
    const shared = readFileSync(path.join(import.meta.dirname, "pci-press.part"), "utf-8");
    const held = alphaPciModules.flatMap(({ id, script }) => {
      const source = readFileSync(sourceOf(fileURLToPath(script)), "utf-8");
      const open = source.indexOf(pressMarks.open);
      const close = source.indexOf(pressMarks.close);
      const outside =
        open === -1
          ? source
          : source.slice(0, open) + source.slice(close + pressMarks.close.length);

      assert.notMatch(
        outside,
        regex(
          'addEventListener\\(\\s*"(?:pointermove|pointerup|touchmove|touchend|mousemove|mouseup|drag[a-z]*|drop)"',
          "u",
        ),
        `${id} follows a pointer outside the shared press recognizer`,
      );

      if (open === -1) {
        return [];
      }

      assert.strictEqual(
        source.slice(open + pressMarks.open.length, close),
        shared,
        `${id}'s press recognizer is not pci-press.part's: run \`pnpm run generate:alpha-pci-modules\` in packages/plate.`,
      );

      return [id];
    });

    assert.deepStrictEqual(held, ["build-with-blocks", "count-placements"]);
  });

  it("hold the calculator's evaluator byte for byte, so the module runs the evaluator its suite tests", () => {
    const evaluator = evaluatorBlockOf(
      "calculator.ts",
      readFileSync(path.join(import.meta.dirname, "calculator.ts"), "utf-8"),
    );
    const source = readFileSync(
      path.join(import.meta.dirname, "pci-modules", "calculator.ts"),
      "utf-8",
    );

    assert.strictEqual(
      writtenBetween("pci-modules/calculator.ts", source, evaluatorMarks, evaluator, "every"),
      source,
      "the calculator's evaluator is not calculator.ts's: run `pnpm run generate:alpha-pci-modules` in packages/plate.",
    );
  });

  it("each give their board the shared board style", () => {
    assert.deepStrictEqual(
      alphaPciModules.flatMap(({ id, script }) => {
        const rules = readFileSync(script, "utf-8")
          .split("\n")
          .map((line) => line.trimStart())
          .filter((line) => line.startsWith(board[id]) || line.startsWith(`\`${board[id]}`));

        return rules.length === 1 && rules[0]?.includes(alphaPciBoardStyle) === true ? [] : [id];
      }),
      [],
      "each module's one board rule, the line its board's selector starts, writes alphaPciBoardStyle",
    );
  });

  it("are the folder's sources and files, each named by its URL", () => {
    assertThat(
      folderFiles(),
      multisetOf(
        alphaPciModules.flatMap(({ path: inPackage }) => [
          path.basename(inPackage),
          sourceOf(path.basename(inPackage)),
        ]),
      ),
    );

    for (const { path: inPackage, script } of alphaPciModules) {
      assert.strictEqual(fileURLToPath(script), path.join(folder, path.basename(inPackage)));
    }
  });

  it("each define one module that registers its type identifier with the bridge", () => {
    for (const { script, typeIdentifier } of alphaPciModules) {
      const defined = definedBy(readFileSync(script, "utf-8"));
      const registered = defined.flatMap(registeredBy);

      assert.deepStrictEqual(
        defined.map(({ dependencies }) => dependencies),
        [["qtiCustomInteractionContext"]],
      );
      assert.deepStrictEqual(
        registered.map((registration) => registration.typeIdentifier),
        [typeIdentifier],
      );

      for (const { getInstance } of registered) {
        assert.isFunction(getInstance);
      }
    }
  });

  it("each reach no built-in, DOM member or syntax past the hosts' browser floor", () => {
    assert.deepStrictEqual(
      alphaPciModules.flatMap(({ path: inPackage, script }) => {
        const text = readFileSync(script, "utf-8");
        const name = path.basename(inPackage);

        return lackedIn(name, text).map((later) => `${name}: ${later}`);
      }),
      [],
      "A module file runs as written in the learner's browser, with no polyfill, so each global, static member and syntax it names is fully supported at the floor (`#plate/browser-floor.ts`), in MDN's browser compatibility data.",
    );
  });
});
