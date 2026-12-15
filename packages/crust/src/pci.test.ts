/**
 * A PCI's module resolution (`pci.ts`), held to its conformance cases
 * (`#crust/test/pci-conformance.ts`): each location names the file, or none, that the QTI 3.0.1
 * words quoted beside it decide, and each module's locations are its own paths, else its
 * configurations' `paths`. Oracle: the specification, each case's expected file written from the
 * words it quotes.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Option } from "effect";
import {
  configurationFileOf,
  configurationOf,
  moduleFileOf,
  moduleLocationsOf,
} from "#crust/pci.ts";
import { hostedModuleDigestOf } from "#crust/pci.ts";
import { locationCases, routeCases } from "#crust/test/pci-conformance.ts";

describe("a PCI location names the file QTI 3.0.1 says it names", () => {
  for (const { citation, file, form, name, written } of locationCases) {
    it(`${name} (${citation.source})`, () => {
      const resolution = form === "module" ? moduleFileOf(written) : configurationFileOf(written);

      assert.deepStrictEqual(
        resolution.scope === "entry" ? Option.some(resolution.path) : Option.none(),
        file,
        `${JSON.stringify(written)}: "${citation.quote}"`,
      );
    });
  }
});

describe("a PCI module's locations are its own paths, else its configurations'", () => {
  for (const { citation, fallback, id, name, own, primary, ...configurations } of routeCases) {
    it(`${name} (${citation.source})`, () => {
      assert.deepStrictEqual(
        moduleLocationsOf(
          id,
          own,
          configurations.primaryConfiguration,
          configurations.secondaryConfiguration,
        ),
        { fallback, primary },
        `"${citation.quote}"`,
      );
    });
  }
});

describe("a configuration file is the guide's JSON document", () => {
  it("reads the guide's §3.7.12.2 example, its waitSeconds and its paths", () => {
    assert.deepStrictEqual(
      configurationOf(
        '{ "waitSeconds": 15, "paths": { "module1": "https://example.com/js/modules/graph1.01/graph", "module2": "https://foobar.com/foo/bar1.2/foo" } }',
      ),
      Option.some({
        paths: {
          module1: "https://example.com/js/modules/graph1.01/graph",
          module2: "https://foobar.com/foo/bar1.2/foo",
        },
        waitSeconds: 15,
      }),
    );
  });

  it("reads none from a text that is no JSON object, or a negative waitSeconds", () => {
    assert.deepStrictEqual(configurationOf("define({ paths: {} })"), Option.none());
    assert.deepStrictEqual(configurationOf('{ "waitSeconds": -1 }'), Option.none());
    assert.deepStrictEqual(configurationOf('{ "paths": { "a": 1 } }'), Option.none());
  });
});

describe("a hosted module is pinned by the digest its path names", () => {
  it("reads the 64 lowercase hex digits of media/<sha256>.js, and none of any other path", () => {
    const digest = "0123456789abcdef".repeat(4);

    assert.deepStrictEqual(hostedModuleDigestOf(`media/${digest}.js`), Option.some(digest));
    assert.deepStrictEqual(hostedModuleDigestOf(`media/${digest.toUpperCase()}.js`), Option.none());
    assert.deepStrictEqual(hostedModuleDigestOf(`media/${digest}.json`), Option.none());
    assert.deepStrictEqual(hostedModuleDigestOf(`modules/${digest}.js`), Option.none());
    assert.deepStrictEqual(hostedModuleDigestOf(`media/${digest.slice(1)}.js`), Option.none());
  });
});
