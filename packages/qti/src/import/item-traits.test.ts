/**
 * The item traits metis's pooled-item laws read (`ItemMode.hasPartialCredit`, `hasAutoplay`), as
 * extraction states them and a batch's tests state them of its items (`batchTraitsOf`), on real
 * items: the processing fixtures' mapped response item, which declares a `qti-mapping` and
 * applies `qti-map-response`, against their template item, which declares no mapping (their
 * unmapped response item writes an `xi:include`, which admission refuses); and the 1EdTech BPIG
 * media example's video, as written (no `autoplay`) and with `autoplay` written on it. Oracle: QTI
 * 3.0.1 §5.79 and §5.80 (a mapping and its application) and HTML's media elements (`autoplay`).
 */
import { readFileSync } from "node:fs";
import nodePath from "node:path";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Effect } from "effect";
import { factsOf, packageNameOf } from "#qti/import/extract.ts";
import { admitPackage, batchTraitsOf } from "#qti/import/program.ts";
import { admitHeldEntries } from "#qti/import/admit.ts";
import { memoryMediaStore } from "#qti/package/media.ts";
import type { HeldFile } from "#qti/package/read.ts";
import { nameHexOf, PackagePath } from "#qti/qti/limits.ts";
import { materializeCorpus } from "#qti/test/fixtures.ts";

/**
 * The one-item package's manifest: its item `item.xml`, QTI 3.0.1.
 */
const manifest = `<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="R" type="imsqti_item_xmlv3p0" href="item.xml"><file href="item.xml"/></resource></resources></manifest>`;

/**
 * A one-item package of an item's text, admitted (`admitHeldEntries` of `#qti/import/admit.ts`,
 * its media in a store in memory): its manifest {@link manifest} and every other file the item
 * names, each with its text.
 *
 * @param text - The item's text.
 * @param others - The text of each other file the item names, by path.
 * @returns The package.
 */
const itemPackageOf = (text: string, others: Readonly<Record<string, string>>) => {
  const encode = (value: string) => new TextEncoder().encode(value);
  const held: readonly HeldFile[] = [
    { bytes: encode(manifest), kind: "manifest", path: PackagePath.make("imsmanifest.xml") },
    { bytes: encode(text), kind: "file", path: PackagePath.make("item.xml") },
    ...Object.entries(others).map(([path, other]): HeldFile => ({
      bytes: encode(other),
      kind: "file",
      path: PackagePath.make(path),
    })),
  ];

  return admitHeldEntries(held).pipe(Effect.provide(memoryMediaStore));
};

/**
 * The item mode's two traits and the traits a batch states of the item.
 *
 * @param text - The item's text.
 * @param others - The text of each other file the item names, by path.
 * @returns `{ autoplay, partialCredit, traits }`.
 */
const traitsOf = (text: string, others: Readonly<Record<string, string>>) =>
  Effect.gen(function* traits() {
    const pkg = yield* itemPackageOf(text, others);
    const name = packageNameOf(pkg);
    const [mode] = factsOf(pkg, name).insert.ItemMode;
    const program = yield* admitPackage(pkg, name);

    return {
      autoplay: mode?.hasAutoplay,
      partialCredit: mode?.hasPartialCredit,
      traits: (batchTraitsOf([program]).get(nameHexOf(name)) ?? [])
        .map(({ trait }) => trait)
        .filter((trait) => trait === "autoplay" || trait === "partialCredit"),
    };
  });

/**
 * A processing fixture's text.
 *
 * @param file - The fixture's file name.
 * @returns Its text.
 */
const processingFixture = (file: string) =>
  readFileSync(
    nodePath.join(import.meta.dirname, "..", "test", "fixtures", "processing", "valid", file),
    "utf8",
  );

layer(NodeServices.layer, { excludeTestServices: true })("item traits on real items", (it) => {
  it.effect(
    "states partialCredit of an item that declares and applies a mapping, and of no other",
    () =>
      Effect.gen(function* partialCredit() {
        assert.deepStrictEqual(
          yield* traitsOf(processingFixture("response-mapped.xml"), { "images/sign.png": "png" }),
          { autoplay: false, partialCredit: true, traits: ["partialCredit"] },
        );
        assert.deepStrictEqual(yield* traitsOf(processingFixture("template.xml"), {}), {
          autoplay: false,
          partialCredit: false,
          traits: [],
        });
      }),
  );

  it.effect("states autoplay of an item whose video autoplays, and of no other", () =>
    Effect.gen(function* autoplay() {
      const corpus = yield* materializeCorpus();
      const bpig = corpus.find(({ name }) => name === "BPIG_22April");
      if (bpig === undefined) {
        return assert.fail("the corpus holds BPIG_22April");
      }

      const media = readFileSync(nodePath.join(bpig.dir, "items", "media-example-1.xml"), "utf8");
      assert.include(media, '<video width="320" height="240" >');
      const sources = { "images/bubble.mp4": "mp4", "images/bubble.ogv": "ogv" };
      assert.deepStrictEqual(yield* traitsOf(media, sources), {
        autoplay: false,
        partialCredit: false,
        traits: [],
      });
      assert.deepStrictEqual(
        yield* traitsOf(
          media.replace(
            '<video width="320" height="240" >',
            '<video width="320" height="240" autoplay="autoplay">',
          ),
          sources,
        ),
        { autoplay: true, partialCredit: false, traits: ["autoplay"] },
      );
    }),
  );
});
