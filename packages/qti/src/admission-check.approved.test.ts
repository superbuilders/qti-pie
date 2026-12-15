import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Effect, Option } from "effect";
import { verdictOf } from "#qti/admission-check.ts";
import type { Verdict } from "#qti/admission-check.ts";
import { admitHeldEntries } from "#qti/import/admit.ts";
import { packageNameOf } from "#qti/import/extract.ts";
import { admitPackage } from "#qti/import/program.ts";
import { memoryMediaStore } from "#qti/package/media.ts";
import { entriesOf } from "#qti/test/pci-admission.ts";
import type { PciPackage } from "#qti/test/pci-admission.ts";

/**
 * A module file's text, an AMD module with no dependency.
 */
const moduleText = "define([], function () { return {}; });\n";

/**
 * The SHA-256 of a text's UTF-8 bytes, as hex, by Node's own hash: the oracle of every digest here,
 * read apart from the store's.
 *
 * @param text - The text.
 * @returns Its digest's hex.
 */
const sha256Of = (text: string): string => createHash("sha256").update(text, "utf8").digest("hex");

/**
 * A package whose PCI loads `modules/entry.js` from its own primary-path.
 */
const ownPath: PciPackage = {
  files: { "modules/entry.js": moduleText },
  itemPath: "item.xml",
  pci: `<qti-portable-custom-interaction response-identifier="RESPONSE" custom-interaction-type-identifier="urn:example:demo" module="entry"><qti-interaction-modules><qti-interaction-module id="entry" primary-path="modules/entry"/></qti-interaction-modules><qti-interaction-markup><div>m</div></qti-interaction-markup></qti-portable-custom-interaction>`,
};

/**
 * A package whose PCI lists no module, its default configuration mapping `entry` to
 * `modules/entry.js` and `shared` to `modules/shared.js`.
 */
const configured: PciPackage = {
  files: {
    "modules/entry.js": moduleText,
    "modules/module_resolution.js":
      '{ "paths": { "entry": "modules/entry", "shared": "modules/shared" } }',
    "modules/shared.js": `${moduleText}// shared\n`,
  },
  itemPath: "item.xml",
  pci: `<qti-portable-custom-interaction response-identifier="RESPONSE" custom-interaction-type-identifier="urn:example:demo" module="entry"><qti-interaction-markup><div>m</div></qti-interaction-markup></qti-portable-custom-interaction>`,
};

/**
 * The rules a verdict refuses under, none for an accepted package.
 *
 * @param verdict - The verdict.
 * @returns Its rules.
 */
const rulesOf = (verdict: Verdict): readonly string[] =>
  verdict.kind === "refused" ? verdict.rules : [];

/**
 * Write a package to a fresh folder under the package's `work/`, run `use` on it, and remove it.
 *
 * @param pkg - The package.
 * @param use - What to run on the folder.
 * @returns What `use` gives.
 */
const inFolder = <A, E, R>(pkg: PciPackage, use: (folder: string) => Effect.Effect<A, E, R>) =>
  Effect.acquireUseRelease(
    Effect.sync(() => {
      const root = path.resolve(import.meta.dirname, "../work");
      mkdirSync(root, { recursive: true });
      const folder = mkdtempSync(path.join(root, "approved-"));
      for (const entry of entriesOf(pkg)) {
        mkdirSync(path.dirname(path.join(folder, entry.path)), { recursive: true });
        writeFileSync(path.join(folder, entry.path), entry.bytes);
      }

      return folder;
    }),
    use,
    (folder) => Effect.sync(() => rmSync(folder, { force: true, recursive: true })),
  );

layer(NodeServices.layer, { excludeTestServices: true })("PCI module approval", (it) => {
  it.effect(
    "states each module file a PCI loads, by its own path or its configuration's paths, with its bytes' SHA-256, and no configuration",
    () =>
      Effect.gen(function* moduleFiles() {
        const rowsOf = (pkg: PciPackage) =>
          Effect.map(
            Effect.flatMap(admitHeldEntries(entriesOf(pkg)), (admitted) =>
              admitPackage(admitted, packageNameOf(admitted)),
            ),
            ({ insert }) =>
              insert.PciModuleFile.map(({ digest, path: document, target }) => ({
                digest: digest.toHex(),
                document,
                target,
              })).toSorted((a, b) => a.target.localeCompare(b.target)),
          ).pipe(Effect.provide(memoryMediaStore));

        assert.deepStrictEqual(yield* rowsOf(ownPath), [
          { digest: sha256Of(moduleText), document: "item.xml", target: "modules/entry.js" },
        ]);
        assert.deepStrictEqual(yield* rowsOf(configured), [
          { digest: sha256Of(moduleText), document: "item.xml", target: "modules/entry.js" },
          {
            digest: sha256Of(`${moduleText}// shared\n`),
            document: "item.xml",
            target: "modules/shared.js",
          },
        ]);
      }),
  );

  it.effect(
    "accepts a package every module file of which is approved, and refuses one with a module file approved nowhere, under the law's rule",
    () =>
      Effect.gen(function* approval() {
        const verdict = (pkg: PciPackage, approved: readonly string[]) =>
          inFolder(pkg, (folder) => verdictOf(folder, Option.some(new Set(approved))));

        assert.deepStrictEqual(yield* verdict(ownPath, [sha256Of(moduleText)]), {
          kind: "accepted",
        });
        assert.deepStrictEqual(rulesOf(yield* verdict(ownPath, [])), ["pci-module-approved"]);
        assert.deepStrictEqual(
          rulesOf(yield* verdict(configured, [sha256Of(moduleText)])),
          ["pci-module-approved"],
          "a module its configuration maps needs approval too",
        );
        assert.deepStrictEqual(
          yield* verdict(configured, [sha256Of(moduleText), sha256Of(`${moduleText}// shared\n`)]),
          { kind: "accepted" },
        );
        assert.deepStrictEqual(
          yield* inFolder(ownPath, (folder) => verdictOf(folder, Option.none())),
          {
            kind: "accepted",
          },
        );
      }),
  );
});
