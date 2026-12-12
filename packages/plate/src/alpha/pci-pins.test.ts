/**
 * The pin of Alpha's PCI modules (`#plate/alpha/pci-pins.ts`), against its specification: a PCI
 * that claims an Alpha module, by type identifier or by `module`, loads that module's pinned bytes
 * from one location of its package, alone, under its own type identifier; any other claim is
 * refused with the rule it breaks, and a PCI that claims none passes.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { Option } from "effect";
import type { AlphaPciClaim } from "#plate/alpha/pci-pins.ts";
import { alphaPciPinRefusals, hexOfPin } from "#plate/alpha/pci-pins.ts";
import { pinned } from "#plate/alpha/pci-module-pins.generated.ts";
import { calculator } from "#plate/alpha/pci-modules.ts";

/**
 * The calculator file's SHA-256 in hex, computed from its bytes apart from the pin.
 */
const fileDigest = createHash("sha256").update(readFileSync(calculator.script)).digest("hex");

/**
 * Where a converted item carries the calculator: `media/<its SHA-256>.js`.
 */
const carried = `media/${fileDigest}.js`;

/**
 * A claim of the calculator as the converter writes it, changed by `change`.
 *
 * @param change What differs from the converter's claim.
 * @returns The claim.
 */
const claim = (change: Partial<AlphaPciClaim>): AlphaPciClaim => ({
  modules: {
    module: Option.some("calculator"),
    modules: [{ fallbackPath: Option.none(), id: "calculator", primaryPath: Option.some(carried) }],
    primaryConfiguration: "modules/module_resolution.js",
    secondaryConfiguration: "modules/fallback_module_resolution.js",
  },
  response: "RESPONSE",
  typeIdentifier: calculator.typeIdentifier,
  ...change,
});

/**
 * The package's files by location as written: the carried calculator, and another script.
 *
 * @param written A location as the item writes it.
 * @returns Its file's SHA-256, none where the package holds none.
 */
const digestOf = (written: string): Option.Option<string> =>
  written === carried
    ? Option.some(fileDigest)
    : written === "media/other.js"
      ? Option.some("0".repeat(64))
      : Option.none();

describe("the pin of Alpha's PCI modules", () => {
  it("writes the pin in hex as the file's own SHA-256", () => {
    assert.strictEqual(hexOfPin(pinned.calculator), fileDigest);
  });

  it("passes the converter's claim, and a PCI that claims no Alpha module", () => {
    assert.deepStrictEqual(alphaPciPinRefusals([claim({})], digestOf), []);
    assert.deepStrictEqual(
      alphaPciPinRefusals(
        [
          claim({
            modules: { ...claim({}).modules, module: Option.some("theirs") },
            typeIdentifier: "urn:x:theirs",
          }),
        ],
        digestOf,
      ),
      [],
    );
  });

  it("refuses other bytes under the module's name, or none", () => {
    const at = (primary: string) =>
      claim({
        modules: {
          ...claim({}).modules,
          modules: [
            { fallbackPath: Option.none(), id: "calculator", primaryPath: Option.some(primary) },
          ],
        },
      });

    assert.deepStrictEqual(alphaPciPinRefusals([at("media/other.js")], digestOf), [
      { code: "digest", module: "calculator", response: "RESPONSE" },
    ]);
    assert.deepStrictEqual(alphaPciPinRefusals([at("media/absent.js")], digestOf), [
      { code: "digest", module: "calculator", response: "RESPONSE" },
    ]);
  });

  it("refuses a fallback, a remote location, a second module or none", () => {
    const modules = (listed: AlphaPciClaim["modules"]["modules"]): AlphaPciClaim =>
      claim({ modules: { ...claim({}).modules, modules: listed } });
    const refused = { code: "modules", module: "calculator", response: "RESPONSE" } as const;

    assert.deepStrictEqual(
      alphaPciPinRefusals(
        [
          modules([
            {
              fallbackPath: Option.some("media/other.js"),
              id: "calculator",
              primaryPath: Option.some(carried),
            },
          ]),
        ],
        digestOf,
      ),
      [refused],
    );
    assert.deepStrictEqual(
      alphaPciPinRefusals(
        [
          modules([
            {
              fallbackPath: Option.some(carried),
              id: "calculator",
              primaryPath: Option.some(
                "https://ai-first-incept-media.s3.amazonaws.com/pci/apchem/calculator_U3_L15_0.js",
              ),
            },
          ]),
        ],
        digestOf,
      ),
      [refused],
    );
    assert.deepStrictEqual(
      alphaPciPinRefusals(
        [
          modules([
            { fallbackPath: Option.none(), id: "calculator", primaryPath: Option.some(carried) },
            {
              fallbackPath: Option.none(),
              id: "helper",
              primaryPath: Option.some("media/other.js"),
            },
          ]),
        ],
        digestOf,
      ),
      [refused],
    );
    assert.deepStrictEqual(alphaPciPinRefusals([modules([])], digestOf), [refused]);
  });

  it("refuses the module under another type identifier, another module under its, and an unknown Alpha one", () => {
    assert.deepStrictEqual(
      alphaPciPinRefusals([claim({ typeIdentifier: "calculator_U3_L15_0" })], digestOf),
      [{ code: "identifier", response: "RESPONSE", written: "calculator_U3_L15_0" }],
    );
    assert.deepStrictEqual(
      alphaPciPinRefusals(
        [claim({ modules: { ...claim({}).modules, module: Option.some("tap-point") } })],
        digestOf,
      ),
      [{ code: "identifier", response: "RESPONSE", written: calculator.typeIdentifier }],
    );
    assert.deepStrictEqual(
      alphaPciPinRefusals(
        [
          claim({
            modules: { ...claim({}).modules, module: Option.none() },
            typeIdentifier: "urn:fdc:alpha.school:2026:abacus",
          }),
        ],
        digestOf,
      ),
      [{ code: "unknown", response: "RESPONSE", written: "urn:fdc:alpha.school:2026:abacus" }],
    );
  });
});
