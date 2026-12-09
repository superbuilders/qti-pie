/**
 * The extension-rules deriver's tests (spec reading `extension-attribute-lists`), each against an
 * independent oracle:
 *
 * - **The pinned XSDs, read as text.** Over the cache, the leaf is what a re-run prints, after `vp
 *   fmt`, byte for byte, and its elements are exactly the `//qti:<local>` contexts a regular
 *   expression finds in the raw text of the three data-extension patterns, with no XML reader
 *   between: 127, as reading `extension-attribute-lists` counts them. Skipped, with its reason,
 *   without the pinned cache.
 * - **The Schematron rules for namespaces and patterns.** Small documents written here: a prefix two
 *   `sch:ns` elements bind otherwise, an `sch:ns` with no uri, and a document missing one of the
 *   three rule sets are refused, since each leaves the rules unreadable or the covered elements
 *   short; a document of the three rule sets is read.
 */
import path from "node:path";
import * as NodeChildProcessSpawner from "@effect/platform-node/NodeChildProcessSpawner";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, beforeAll, describe, it, layer } from "@effect/vitest";
import { Effect, FileSystem, Layer, Option, Result } from "effect";
import { Digest } from "effect/crypto";
import { oxfmt } from "#pantry/test/oxfmt.ts";
import { readXml } from "@qti-pie/crust/read.ts";
import { coveredIn, loadCovered, renderExtensions } from "#pantry/vocab/derive/extensions.ts";
import { asiNamespace, mathmlNamespace } from "#pantry/vocab/namespaces.ts";
import { xsdCachePresent } from "#pantry/test/xsd-catalog.ts";

/**
 * The package folder, `packages/pantry`, which the committed leaf and oxfmt are relative to.
 */
const packageRoot = path.resolve(import.meta.dirname, "../../..");

/**
 * The leaf, relative to {@link packageRoot}.
 */
const leafPath = "src/vocab/inventory/extensions.ts";

/**
 * The services the cache-gated tests read through: the file system, SHA-256 and oxfmt.
 */
const SuiteLayer = Layer.mergeAll(
  NodeServices.layer,
  Digest.layerWebCrypto,
  NodeChildProcessSpawner.layer,
).pipe(Layer.provide(NodeServices.layer));

describe("vocab/derive/extensions.ts over the pinned XSDs", () => {
  beforeAll(xsdCachePresent);

  layer(SuiteLayer)("from the cache", (cached) => {
    cached.effect("regenerates the leaf byte for byte after oxfmt", () =>
      Effect.gen(function* regenerate() {
        const fs = yield* FileSystem.FileSystem;

        assert.strictEqual(
          yield* oxfmt(renderExtensions(yield* loadCovered()), leafPath),
          yield* fs.readFileString(`${packageRoot}/${leafPath}`),
        );
      }),
    );
  });
});

/**
 * The three rule sets' ids, as the ASI binding names them.
 */
const ruleSets = [
  "RULESET_ROOTELEMENT_DATAEXTENSIONRULES",
  "RULESET_GLOBALELEMENT_DATAEXTENSIONRULES",
  "RULESET_LOCALELEMENT_DATAEXTENSIONRULES",
] as const;

/**
 * Read a schema document whose appinfo holds Schematron, as the pinned ASI XSD, every element
 * placed at line 1.
 *
 * @param schematron - The `sch:ns` and `sch:pattern` elements.
 * @returns The covered elements' local names, or the reading's refusal detail.
 */
const coveredByText = (schematron: string) =>
  Effect.map(
    Effect.orDie(
      readXml(
        new TextEncoder().encode(
          `<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema" xmlns:sch="http://purl.oclc.org/dsdl/schematron" targetNamespace="${asiNamespace}"><xs:annotation><xs:appinfo>${schematron}</xs:appinfo></xs:annotation></xs:schema>`,
        ),
      ),
    ),
    (document) =>
      Result.mapError(
        Result.map(
          coveredIn({
            document,
            file: "imsqti_asiv3p0p1_v1p0.xsd",
            sourceOf: () =>
              Option.some({ _tag: "xsd", file: "imsqti_asiv3p0p1_v1p0.xsd", line: 1 }),
          }),
          (covered) => covered.map(({ local }) => local),
        ),
        ({ detail }) => detail,
      ),
  );

/**
 * The three rule sets, each with one rule over `//qti:<local>`.
 *
 * @param locals - Each rule set's element, in {@link ruleSets} order.
 * @returns The patterns.
 */
const patternsOf = (locals: readonly string[]): string =>
  locals
    .map(
      (local, index) =>
        `<sch:pattern id="${ruleSets[index] ?? ""}"><sch:rule context="//qti:${local}"/></sch:pattern>`,
    )
    .join("");

describe("coveredIn reads the Schematron as ISO/IEC 19757-3 binds it", () => {
  const qti = `<sch:ns prefix="qti" uri="${asiNamespace}"/>`;

  it.effect("the three rule sets, each prefix bound once, are read", () =>
    Effect.gen(function* read() {
      assert.deepStrictEqual(
        yield* coveredByText(`${qti}${qti}${patternsOf(["a", "b", "c"])}`),
        Result.succeed(["a", "b", "c"]),
      );
    }),
  );

  it.effect("a missing rule set, which would leave its elements uncovered, is refused", () =>
    Effect.gen(function* missingRuleSet() {
      const result = yield* coveredByText(`${qti}${patternsOf(["a", "b"])}`);

      assert.isTrue(
        Result.isFailure(result) && result.failure.includes(ruleSets[2]),
        "the reading names the rule set it lacks",
      );
    }),
  );

  it.effect("an sch:ns with no uri is refused", () =>
    Effect.gen(function* noUri() {
      const result = yield* coveredByText(
        `${qti}<sch:ns prefix="m"/>${patternsOf(["a", "b", "c"])}`,
      );

      assert.isTrue(Result.isFailure(result), "an sch:ns binds a prefix to a uri");
    }),
  );

  it.effect("a prefix two sch:ns bind to two vocabularies' namespaces is refused", () =>
    Effect.gen(function* rebound() {
      const result = yield* coveredByText(
        `${qti}<sch:ns prefix="qti" uri="${mathmlNamespace}"/>${patternsOf(["a", "b", "c"])}`,
      );

      assert.isTrue(
        Result.isFailure(result) && result.failure.includes(mathmlNamespace),
        "the reading names both bindings",
      );
    }),
  );
});
