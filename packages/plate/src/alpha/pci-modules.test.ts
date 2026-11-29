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
 * - Each module's entry is the one {@link alphaPciModule} writes from its id, a kebab-case name, so
 *   its id, path and type identifier agree.
 * - Each module file writes the board style every module shares ({@link alphaPciBoardStyle}).
 * - Each module's properties are a well-formed record: each grammar admits a value, a `names`
 *   property's count is a whole number its record always writes, and at most one property, an
 *   enumeration always written, decides the others' presence, by its own values. The types derived
 *   from a record are its property sets, pinned exactly, each closed over the record, every
 *   accessible name a module writes among them as a `name` property; and the compiler itself
 *   (`#plate/test/refusals.ts`) refuses an object literal with a stray property (TS2353), one
 *   lacking a property its form or a group it writes holds, a name among them (TS2741, TS2739), and
 *   a literal or a typed object with another form's property or a group written in part (TS2322),
 *   assigned to a module's `PropertiesOf` or to a host's union, while each whole set compiles. The
 *   module holds to its record in its suite (`@qti-pie/specimen`'s `src/alpha/`), which boots it on
 *   the record's sets.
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
import { assert, describe, expectTypeOf, it } from "@effect/vitest";
import { regex } from "arkregex";
import { Effect } from "effect";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import { alphaPciBoardStyle, alphaPciModule, alphaPciModules } from "#plate/alpha/pci-modules.ts";
import type {
  AlphaPciGrammar,
  AlphaPciModuleId,
  AlphaPciProperties,
  PropertiesOf,
} from "#plate/alpha/pci-modules.ts";
import { pinned } from "#plate/alpha/pci-module-pins.generated.ts";
import { lackedIn } from "#plate/test/browser-floor.ts";
import { refusedCalls } from "#plate/test/refusals.ts";

/**
 * Each module's board, the element a child presses, taps or drags on, by the selector its file's
 * stylesheet spells it with: the one rule that must carry {@link alphaPciBoardStyle}. A module this
 * table does not name fails to compile, so a new module names its board here.
 */
const board: Readonly<Record<AlphaPciModuleId, string>> = {
  "build-with-blocks": "svg {",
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
    .map((entry) => path.basename(entry))
    .toSorted();

/**
 * A module file's source: the file beside it named `.ts`.
 *
 * @param file A module file, by its path.
 * @returns Its source, by its path.
 */
const sourceOf = (file: string): string => file.replace(/\.js$/u, ".ts");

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
 * TypeScript's diagnostic for an object lacking several properties its target's type requires.
 */
const missingProperties = 2739;

/**
 * TypeScript's diagnostic for a value not assignable to its target's type.
 */
const notAssignable = 2322;

/**
 * Whether a grammar admits a value: an enumeration of values none written twice, a range whose
 * least is no more than its most, from 0 for an integer and from 1 for a text, or a name, which
 * admits every text of a character or more.
 *
 * @param grammar The grammar.
 * @returns Whether it admits one.
 */
const admitsAValue = (grammar: AlphaPciGrammar): boolean => {
  switch (grammar.kind) {
    case "enumeration": {
      return new Set(grammar.values).size === grammar.values.length;
    }
    case "name":
    case "names": {
      return true;
    }
    case "integer":
    case "text": {
      return (
        Number.isSafeInteger(grammar.least) &&
        Number.isSafeInteger(grammar.most) &&
        grammar.least >= (grammar.kind === "integer" ? 0 : 1) &&
        grammar.least <= grammar.most
      );
    }
  }
};

/**
 * Whether a property a `names` property counts by is a whole number its record always writes: an
 * integer, or an enumeration of whole numbers, always written.
 *
 * @param record The record.
 * @param count The counting property's dataset name.
 * @returns Whether it is.
 */
const countsWhole = (record: AlphaPciProperties, count: string): boolean => {
  const counted = record[count];

  if (counted?.presence.kind !== "required") {
    return false;
  }

  return (
    counted.grammar.kind === "integer" ||
    (counted.grammar.kind === "enumeration" &&
      counted.grammar.values.every((value) => regex("^[1-9]\\d*$", "u").test(value)))
  );
};

/**
 * A factory as a module registers it with the bridge, as far as this suite reads one.
 */
interface Registration {
  readonly getInstance: unknown;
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

describe("Alpha's PCI modules", () => {
  it("are each written from their id, a kebab-case name", () => {
    for (const entry of alphaPciModules) {
      assert.match(entry.id, /^[a-z][a-z\d]*(?:-[a-z\d]+)*$/u);
      assert.deepStrictEqual(entry, alphaPciModule(entry.id, entry.script, entry.properties));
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

      for (const count of Object.values(record).flatMap(({ grammar }) =>
        grammar.kind === "names" ? [grammar.count] : [],
      )) {
        assert.isTrue(
          countsWhole(record, count),
          `${id}: a names property's count, ${count}, is a whole number its record always writes`,
        );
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
          readonly cubeInTrayName: string;
          readonly cubeOnMatName: string;
          readonly flatInTrayName?: never;
          readonly flatOnMatName?: never;
          readonly matName: string;
          readonly rodInTrayName: string;
          readonly rodOnMatName: string;
          readonly supplyCubes: `${bigint}`;
          readonly supplyFlats?: never;
          readonly supplyRods: `${bigint}`;
          readonly trayName: string;
        }
      | {
          readonly cubeInTrayName: string;
          readonly cubeOnMatName: string;
          readonly flatInTrayName: string;
          readonly flatOnMatName: string;
          readonly matName: string;
          readonly rodInTrayName: string;
          readonly rodOnMatName: string;
          readonly supplyCubes: `${bigint}`;
          readonly supplyFlats: `${bigint}`;
          readonly supplyRods: `${bigint}`;
          readonly trayName: string;
        }
    >();
    expectTypeOf<PropertiesOf<"count-placements">>().toEqualTypeOf<{
      readonly mat: "double-ten-frame" | "open";
      readonly matCounterName: string;
      readonly matName: string;
      readonly supply: `${bigint}`;
      readonly trayCounterName: string;
      readonly trayName: string;
    }>();
    expectTypeOf<PropertiesOf<"enter-numbers">>().toEqualTypeOf<
      | {
          readonly backspaceName: string;
          readonly denominatorName?: never;
          readonly digits: `${bigint}`;
          readonly entry: "decimal";
          readonly firstBoxName?: never;
          readonly fourthBoxName?: never;
          readonly keypadName: string;
          readonly numberName: string;
          readonly numeratorName?: never;
          readonly secondBoxName?: never;
          readonly thirdBoxName?: never;
          readonly wholeName?: never;
        }
      | {
          readonly backspaceName: string;
          readonly denominatorName: string;
          readonly digits: `${bigint}`;
          readonly entry: "fraction";
          readonly firstBoxName?: never;
          readonly fourthBoxName?: never;
          readonly keypadName: string;
          readonly numberName?: never;
          readonly numeratorName: string;
          readonly secondBoxName?: never;
          readonly thirdBoxName?: never;
          readonly wholeName?: never;
        }
      | {
          readonly backspaceName: string;
          readonly denominatorName: string;
          readonly digits: `${bigint}`;
          readonly entry: "mixed";
          readonly firstBoxName?: never;
          readonly fourthBoxName?: never;
          readonly keypadName: string;
          readonly numberName?: never;
          readonly numeratorName: string;
          readonly secondBoxName?: never;
          readonly thirdBoxName?: never;
          readonly wholeName: string;
        }
      | {
          readonly backspaceName: string;
          readonly denominatorName?: never;
          readonly digits: `${bigint}`;
          readonly entry: "whole";
          readonly firstBoxName: string;
          readonly fourthBoxName?: never;
          readonly keypadName: string;
          readonly numberName?: never;
          readonly numeratorName?: never;
          readonly secondBoxName: string;
          readonly thirdBoxName?: never;
          readonly wholeName?: never;
        }
      | {
          readonly backspaceName: string;
          readonly denominatorName?: never;
          readonly digits: `${bigint}`;
          readonly entry: "whole";
          readonly firstBoxName: string;
          readonly fourthBoxName: string;
          readonly keypadName: string;
          readonly numberName?: never;
          readonly numeratorName?: never;
          readonly secondBoxName: string;
          readonly thirdBoxName?: never;
          readonly wholeName?: never;
        }
      | {
          readonly backspaceName: string;
          readonly denominatorName?: never;
          readonly digits: `${bigint}`;
          readonly entry: "whole";
          readonly firstBoxName: string;
          readonly fourthBoxName?: never;
          readonly keypadName: string;
          readonly numberName?: never;
          readonly numeratorName?: never;
          readonly secondBoxName: string;
          readonly thirdBoxName: string;
          readonly wholeName?: never;
        }
      | {
          readonly backspaceName: string;
          readonly denominatorName?: never;
          readonly digits: `${bigint}`;
          readonly entry: "whole";
          readonly firstBoxName: string;
          readonly fourthBoxName: string;
          readonly keypadName: string;
          readonly numberName?: never;
          readonly numeratorName?: never;
          readonly secondBoxName: string;
          readonly thirdBoxName: string;
          readonly wholeName?: never;
        }
    >();
    expectTypeOf<PropertiesOf<"mark-objects">>().toEqualTypeOf<
      | { readonly layout: "rows"; readonly objects: `${bigint}`; readonly perRow: `${bigint}` }
      | { readonly layout: "scatter"; readonly objects: `${bigint}`; readonly perRow?: never }
    >();
    expectTypeOf<PropertiesOf<"shade-parts">>().toEqualTypeOf<
      | {
          readonly partNames: string;
          readonly parts: ShadeParts;
          readonly rows?: never;
          readonly shownName?: never;
          readonly shownParts?: never;
          readonly shownRows?: never;
          readonly shownShaded?: never;
          readonly whole: "circle";
          readonly wholeName: string;
        }
      | {
          readonly partNames: string;
          readonly parts: ShadeParts;
          readonly rows?: never;
          readonly shownName: string;
          readonly shownParts: "2" | "3" | "4";
          readonly shownRows?: never;
          readonly shownShaded: `${bigint}`;
          readonly whole: "circle";
          readonly wholeName: string;
        }
      | {
          readonly partNames: string;
          readonly parts: ShadeParts;
          readonly rows: ShadeRows;
          readonly shownName?: never;
          readonly shownParts?: never;
          readonly shownRows?: never;
          readonly shownShaded?: never;
          readonly whole: "rectangle";
          readonly wholeName: string;
        }
      | {
          readonly partNames: string;
          readonly parts: ShadeParts;
          readonly rows: ShadeRows;
          readonly shownName: string;
          readonly shownParts: "2" | "3" | "4";
          readonly shownRows: `${bigint}`;
          readonly shownShaded: `${bigint}`;
          readonly whole: "rectangle";
          readonly wholeName: string;
        }
      | {
          readonly partNames: string;
          readonly parts: ShadeParts;
          readonly rows?: never;
          readonly shownName?: never;
          readonly shownParts?: never;
          readonly shownRows?: never;
          readonly shownShaded?: never;
          readonly whole: "set";
          readonly wholeName: string;
        }
    >();
    expectTypeOf<PropertiesOf<"tap-point">>().toEqualTypeOf<
      | {
          readonly end: `${bigint}`;
          readonly endTickName: string;
          readonly kind: "line";
          readonly markedName: string;
          readonly parts: `${bigint}`;
          readonly pointName?: never;
          readonly size?: never;
          readonly start: `${bigint}`;
          readonly startTickName: string;
          readonly tickName: string;
          readonly unmarkedName: string;
          readonly xTitle?: never;
          readonly yTitle?: never;
        }
      | {
          readonly end?: never;
          readonly endTickName?: never;
          readonly kind: "grid";
          readonly markedName: string;
          readonly parts?: never;
          readonly pointName: string;
          readonly size: `${bigint}`;
          readonly start?: never;
          readonly startTickName?: never;
          readonly tickName?: never;
          readonly unmarkedName: string;
          readonly xTitle?: never;
          readonly yTitle?: never;
        }
      | {
          readonly end?: never;
          readonly endTickName?: never;
          readonly kind: "grid";
          readonly markedName: string;
          readonly parts?: never;
          readonly pointName: string;
          readonly size: `${bigint}`;
          readonly start?: never;
          readonly startTickName?: never;
          readonly tickName?: never;
          readonly unmarkedName: string;
          readonly xTitle: string;
          readonly yTitle: string;
        }
    >();
    expectTypeOf<Hosted>().toEqualTypeOf<
      | {
          readonly module: "build-with-blocks";
          readonly properties: PropertiesOf<"build-with-blocks">;
        }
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
          'const widened = { parts: "4", shownParts: "2", whole: "circle", partNames: "a|b|c|d", wholeName: "a" } as const;',
          'const widenedWhole = { parts: "4", shownParts: "2", shownShaded: "1", whole: "circle", partNames: "a|b|c|d", wholeName: "a", shownName: "a" } as const;',
        ];
        const whole = [
          'export const w1: PropertiesOf<"count-placements"> = { mat: "open", supply: "5", matCounterName: "a", matName: "a", trayCounterName: "a", trayName: "a" };',
          'export const w2: PropertiesOf<"build-with-blocks"> = { supplyCubes: "9", supplyRods: "9", cubeInTrayName: "a", cubeOnMatName: "a", matName: "a", rodInTrayName: "a", rodOnMatName: "a", trayName: "a" };',
          'export const w3: PropertiesOf<"build-with-blocks"> = { supplyCubes: "9", supplyFlats: "1", supplyRods: "9", cubeInTrayName: "a", cubeOnMatName: "a", matName: "a", rodInTrayName: "a", rodOnMatName: "a", trayName: "a", flatInTrayName: "a", flatOnMatName: "a" };',
          'export const w4: PropertiesOf<"enter-numbers"> = { digits: "2", entry: "whole", backspaceName: "a", firstBoxName: "a", secondBoxName: "a", keypadName: "a" };',
          'export const w5: PropertiesOf<"mark-objects"> = { layout: "rows", objects: "5", perRow: "5" };',
          'export const w6: PropertiesOf<"mark-objects"> = { layout: "scatter", objects: "5" };',
          'export const w7: PropertiesOf<"shade-parts"> = { parts: "4", whole: "circle", partNames: "a|b|c|d", wholeName: "a" };',
          'export const w8: PropertiesOf<"shade-parts"> = { parts: "4", shownParts: "2", shownShaded: "1", whole: "circle", partNames: "a|b|c|d", wholeName: "a", shownName: "a" };',
          'export const w9: PropertiesOf<"shade-parts"> = { parts: "4", rows: "1", shownParts: "2", shownRows: "1", shownShaded: "1", whole: "rectangle", partNames: "a|b|c|d", wholeName: "a", shownName: "a" };',
          'export const w10: PropertiesOf<"shade-parts"> = { parts: "4", whole: "set", partNames: "a|b|c|d", wholeName: "a" };',
          'export const w11: PropertiesOf<"tap-point"> = { end: "5", kind: "line", parts: "5", start: "0", endTickName: "a", markedName: "a", startTickName: "a", tickName: "a", unmarkedName: "a" };',
          'export const w12: PropertiesOf<"tap-point"> = { kind: "grid", size: "5", markedName: "a", pointName: "a", unmarkedName: "a" };',
          'export const w13: PropertiesOf<"tap-point"> = { kind: "grid", size: "5", xTitle: "x", yTitle: "y", markedName: "a", pointName: "a", unmarkedName: "a" };',
          'export const w14: PropertiesOf<"shade-parts"> = widenedWhole;',
          'export const w15: Hosted = { module: "tap-point", properties: { kind: "grid", size: "5", xTitle: "x", yTitle: "y", markedName: "a", pointName: "a", unmarkedName: "a" } };',
        ];
        const strays = [
          'export const s1: PropertiesOf<"count-placements"> = { mat: "open", supply: "5", target: "7", matCounterName: "a", matName: "a", trayCounterName: "a", trayName: "a" };',
          'export const s2: PropertiesOf<"build-with-blocks"> = { supplyCubes: "9", supplyRods: "9", supplyTens: "9", cubeInTrayName: "a", cubeOnMatName: "a", matName: "a", rodInTrayName: "a", rodOnMatName: "a", trayName: "a" };',
          'export const s3: PropertiesOf<"enter-numbers"> = { digits: "2", entry: "whole", ssml: "x", backspaceName: "a", firstBoxName: "a", secondBoxName: "a", keypadName: "a" };',
          'export const s4: PropertiesOf<"shade-parts"> = { colour: "red", parts: "4", whole: "circle", partNames: "a|b|c|d", wholeName: "a" };',
          'export const s5: Hosted = { module: "count-placements", properties: { mat: "open", supply: "5", target: "7", matCounterName: "a", matName: "a", trayCounterName: "a", trayName: "a" } };',
        ];
        const lacking = [
          'export const p3: PropertiesOf<"tap-point"> = { kind: "grid", size: "5", xTitle: "x", markedName: "a", pointName: "a", unmarkedName: "a" };',
          'export const l1: PropertiesOf<"count-placements"> = { mat: "open", supply: "5", matCounterName: "a", matName: "a", trayName: "a" };',
          'export const p12: PropertiesOf<"build-with-blocks"> = { supplyCubes: "9", supplyRods: "9", cubeInTrayName: "a", cubeOnMatName: "a", matName: "a", rodInTrayName: "a", rodOnMatName: "a", trayName: "a", flatInTrayName: "a", flatOnMatName: "a" };',
          'export const p14: PropertiesOf<"shade-parts"> = { parts: "4", shownParts: "2", shownShaded: "1", whole: "circle", partNames: "a|b|c|d", wholeName: "a" };',
        ];
        const lackingSeveral = [
          'export const p1: PropertiesOf<"shade-parts"> = { parts: "4", shownParts: "2", whole: "circle", partNames: "a|b|c|d", wholeName: "a" };',
          'export const p2: PropertiesOf<"shade-parts"> = { parts: "4", rows: "2", shownRows: "1", whole: "rectangle", partNames: "a|b|c|d", wholeName: "a" };',
          'export const p4: PropertiesOf<"shade-parts"> = { parts: "4", rows: "1", shownParts: "2", shownShaded: "1", whole: "rectangle", partNames: "a|b|c|d", wholeName: "a" };',
          'export const p11: PropertiesOf<"shade-parts"> = widened;',
        ];
        const parted = [
          'export const l2: PropertiesOf<"tap-point"> = { kind: "grid", size: "5", markedName: "a", unmarkedName: "a" };',
          'export const l3: PropertiesOf<"enter-numbers"> = { digits: "2", entry: "fraction", backspaceName: "a", denominatorName: "a", keypadName: "a" };',
          'export const p5: PropertiesOf<"mark-objects"> = { layout: "scatter", objects: "5", perRow: "5" };',
          'export const p6: PropertiesOf<"tap-point"> = { kind: "grid", parts: "4", size: "5", markedName: "a", pointName: "a", unmarkedName: "a" };',
          'export const p7: Hosted = { module: "shade-parts", properties: { parts: "4", shownParts: "2", whole: "circle", partNames: "a|b|c|d", wholeName: "a" } };',
          'export const p8: Hosted = { module: "shade-parts", properties: { parts: "4", rows: "2", shownRows: "1", whole: "rectangle", partNames: "a|b|c|d", wholeName: "a" } };',
          'export const p9: Hosted = { module: "tap-point", properties: { kind: "grid", size: "5", xTitle: "x", markedName: "a", pointName: "a", unmarkedName: "a" } };',
          'export const p10: Hosted = { module: "shade-parts", properties: { parts: "4", rows: "1", shownParts: "2", shownShaded: "1", whole: "rectangle", partNames: "a|b|c|d", wholeName: "a" } };',
          'export const p13: PropertiesOf<"enter-numbers"> = { digits: "2", entry: "fraction", backspaceName: "a", firstBoxName: "a", denominatorName: "a", keypadName: "a", numeratorName: "a" };',
        ];

        assert.deepStrictEqual(
          yield* refusedCalls(head, [
            ...whole,
            ...strays,
            ...lacking,
            ...lackingSeveral,
            ...parted,
          ]),
          [
            ...strays.map((line) => ({ code: excessProperty, line })),
            ...lacking.map((line) => ({ code: missingProperty, line })),
            ...lackingSeveral.map((line) => ({ code: missingProperties, line })),
            ...parted.map((line) => ({ code: notAssignable, line })),
          ],
          "each whole set compiles; each stray is an excess property (TS2353); a set lacking one property the member it is read against holds (a grid's other title, a counter's name, a group's last property) lacks it (TS2741), and one lacking several lacks them (TS2739); and each other set with another form's property, part of a group or no name a form always writes is assignable to no member (TS2322)",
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

  it("each hash to their pin", () => {
    assert.deepStrictEqual(
      Object.fromEntries(alphaPciModules.map(({ id, script }) => [id, pinOf(script)])),
      pinned,
      "A module file's bytes changed, or a module has no pin: run `pnpm run generate:alpha-pci-modules` in packages/plate, which writes each pin.",
    );
  });

  it("that drag each hold the one press recognizer, byte for byte, and follow a pointer nowhere else", () => {
    const shared = readFileSync(path.join(import.meta.dirname, "pci-press.part"), "utf-8");
    const marks = { close: "  /// </shared press>\n", open: "  /// <shared press>\n" };
    const held = alphaPciModules.flatMap(({ id, script }) => {
      const source = readFileSync(sourceOf(fileURLToPath(script)), "utf-8");
      const open = source.indexOf(marks.open);
      const close = source.indexOf(marks.close);
      const outside =
        open === -1 ? source : source.slice(0, open) + source.slice(close + marks.close.length);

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
        source.slice(open + marks.open.length, close),
        shared,
        `${id}'s press recognizer is not pci-press.part's: run \`pnpm run generate:alpha-pci-modules\` in packages/plate.`,
      );

      return [id];
    });

    assert.deepStrictEqual(held, ["build-with-blocks", "count-placements"]);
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
    assert.deepStrictEqual(
      folderFiles(),
      alphaPciModules
        .flatMap(({ path: inPackage }) => [
          path.basename(inPackage),
          sourceOf(path.basename(inPackage)),
        ])
        .toSorted(),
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
