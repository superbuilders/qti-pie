/**
 * Admission of a Portable Custom Interaction's files (`#qti/import/admit.ts` and the facts
 * `#qti/import/extract.ts` writes of it), held to two oracles: the bytes each file was sent in,
 * digested by Node's own SHA-256 (`node:crypto`), and the QTI 3.0.1 implementation guide's module
 * resolution example (§3.7.12.4), whose configuration `modules/maths_config.js` names its modules'
 * locations in `paths`. A configuration's `paths` are the delivery engine's module loader's to
 * resolve, never a document's media references: so no file a configuration's `paths` names is a
 * `MediaReference` of the item, and the module code and the configuration are stored as sent, by
 * the digest of the sent bytes.
 *
 * @module
 */
import { createHash } from "node:crypto";
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { assert, describe, it } from "@effect/vitest";
import { Effect, Exit } from "effect";

import { admitEntries, heldEntriesOf } from "#qti/import/admit.ts";
import { factsOf, packageNameOf } from "#qti/import/extract.ts";
import { MediaStore, memoryMediaStore } from "#qti/package/media.ts";
import type { HeldFile } from "#qti/package/read.ts";
import { PackagePath } from "#qti/qti/limits.ts";
import { asi, itemResource, manifestOf } from "#qti/test/probe.ts";

/**
 * The implementation guide's module resolution file, `modules/maths_config.js`, as §3.7.12.4 writes
 * it, sent with a byte-order mark, CRLF line ends and a decomposed `é` in a member no reader
 * reads, so a rewrite of its text (a BOM dropped, line ends or Unicode normalized) changes its
 * bytes.
 *
 * @see {@link https://www.imsglobal.org/spec/qti/v3p0/impl | QTI 3.0.1 implementation guide §3.7.12.4, modules/maths_config.js}
 */
const mathsConfig =
  '﻿{\r\n  "waitSeconds": 10,\r\n  "note": "résumé",\r\n  "paths": {\r\n    "exampleLikertScale": "modules/likert",\r\n    "exampleGraphing": "modules/graphing",\r\n    "handlebars": "modules/lib/handlebarsv101.min"\r\n  }\r\n}\r\n';

/**
 * The files the configuration's `paths` name, each `.js` appended as a module loader appends it:
 * each is in the package, so only the law, never a missing file, keeps it from being a reference.
 */
const configuredFiles = [
  "modules/graphing.js",
  "modules/likert.js",
  "modules/lib/handlebarsv101.min.js",
] as const;

/**
 * The guide's §3.7.12.4 item, its entry module listed as admission's strict subset asks
 * (`pci-entry-module`), with no location of its own, so its loader finds it through the
 * configuration's `paths`, and an image beside the interaction.
 */
const pciItem = `<qti-assessment-item xmlns="${asi}" identifier="graphingPCI" title="Equation graphing example" xml:lang="en" time-dependent="false">
  <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/>
  <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>
  <qti-item-body>
    <div>
      <p>How well do you think you have mastered the concepts introduced in this module?</p>
      <img src="images/graph.png" alt="A graph"/>
      <qti-portable-custom-interaction response-identifier="RESPONSE" module="exampleGraphing" custom-interaction-type-identifier="urn:fdc:example.com:2023:pci:graphing" data-label-min="Very Poorly" data-label-max="Very Well" class="qti-orientation-horizontal">
        <qti-interaction-modules primary-configuration="modules/maths_config.js">
          <qti-interaction-module id="exampleGraphing"/>
          <qti-interaction-module id="handlebars" primary-path="modules/lib/handlebarsV2.min"/>
        </qti-interaction-modules>
        <qti-interaction-markup/>
      </qti-portable-custom-interaction>
    </div>
  </qti-item-body>
</qti-assessment-item>`;

/**
 * Module code as a PCI's author sends it: a BOM, CRLF line ends, a decomposed character and an
 * HTML entity's spelling inside a string, none of which a stored module may lose.
 *
 * @param name - The module's name, written into its code.
 * @returns Its bytes.
 */
const moduleCode = (name: string): Uint8Array =>
  new TextEncoder().encode(
    `﻿"use strict";\r\ndefine("${name}", [], function () {\r\n  return { label: "café &nbsp;" };\r\n});\r\n`,
  );

/**
 * The image's bytes: a PNG signature and bytes no UTF-8 decoder keeps.
 */
const pngBytes = Uint8Array.of(
  0x89,
  0x50,
  0x4e,
  0x47,
  0x0d,
  0x0a,
  0x1a,
  0x0a,
  0xff,
  0xfe,
  0x00,
  0x80,
);

/**
 * The package as sent: the manifest, the item, the configuration, each module the item and the
 * configuration name, and the image, each with its bytes.
 */
const sent: ReadonlyMap<string, Uint8Array> = new Map([
  ["imsmanifest.xml", new TextEncoder().encode(manifestOf(itemResource))],
  ["item.xml", new TextEncoder().encode(pciItem)],
  ["modules/maths_config.js", new TextEncoder().encode(mathsConfig)],
  ["modules/lib/handlebarsV2.min.js", moduleCode("handlebars")],
  ...configuredFiles.map((path) => [path, moduleCode(path)] as const),
  ["images/graph.png", pngBytes],
]);

/**
 * The SHA-256 of bytes in hex, by Node's own implementation.
 *
 * @param bytes - The bytes.
 * @returns The digest.
 */
const sha256Hex = (bytes: Uint8Array): string => createHash("sha256").update(bytes).digest("hex");

/**
 * Whether two byte arrays hold the same bytes.
 *
 * @param left - One.
 * @param right - The other.
 * @returns Whether they are equal.
 */
const sameBytes = (left: Uint8Array, right: Uint8Array): boolean =>
  left.length === right.length && left.every((byte, at) => byte === right[at]);

describe("import/admit.ts, a PCI's module code and configuration", () => {
  it.effect(
    "stores every module and the configuration as sent, by the digest of the sent bytes, and references no file a configuration's paths name",
    () =>
      Effect.gen(function* pciFiles() {
        const held = [...sent].map(([path, bytes]): HeldFile => ({
          bytes,
          kind: path === "imsmanifest.xml" ? "manifest" : "file",
          path: PackagePath.make(path),
        }));
        const entries = yield* heldEntriesOf(held);
        const exit = yield* Effect.exit(admitEntries(entries));
        if (Exit.isFailure(exit)) {
          return assert.fail(`the guide's PCI package was refused: ${String(exit.cause)}`);
        }

        const pkg = exit.value;
        const store = yield* MediaStore;
        const media = [...sent.keys()].filter(
          (path) => path !== "imsmanifest.xml" && path !== "item.xml",
        );
        assertThat(
          pkg.media.map(({ path }) => path),
          multisetOf(media),
          "every file but the manifest and the item is a media entry",
        );
        for (const entry of pkg.media) {
          const bytes = sent.get(entry.path) ?? assert.fail(`${entry.path} was not sent`);
          assert.strictEqual(
            entry.digest.toHex(),
            sha256Hex(bytes),
            `${entry.path} is held under the SHA-256 of the bytes sent`,
          );
          assert.isTrue(
            sameBytes(yield* store.get(entry.digest), bytes),
            `${entry.path}'s stored bytes are the bytes sent`,
          );
        }

        const name = packageNameOf(pkg);
        const { insert } = factsOf(pkg, name);
        assertThat(
          insert.Media.map(({ mediaDigest, path }) => `${path} ${mediaDigest.toHex()}`),
          multisetOf(
            media.map((path) => `${path} ${sha256Hex(sent.get(path) ?? new Uint8Array())}`),
          ),
          "each Media row holds its file by the digest of the bytes sent",
        );
        const targets = insert.MediaReference.map(({ target }) => target);
        assertThat(
          targets,
          multisetOf([
            "images/graph.png",
            "modules/lib/handlebarsV2.min.js",
            "modules/maths_config.js",
          ]),
          "the item references the files its own attributes name: its image, its module's primary-path and its configuration",
        );
        for (const path of configuredFiles) {
          assert.notInclude(
            targets,
            path,
            `${path}, which only the configuration's paths name, is no media reference of the item`,
          );
        }
      }).pipe(Effect.provide(memoryMediaStore)),
  );
});
