/**
 * The item traits metis's pooled-item laws read (`ItemMode.hasPartialCredit`, `hasAutoplay`), as
 * extraction states them and a batch's tests state them of its items (`batchTraitsOf`), on real
 * items: the processing fixtures' mapped response item, which declares a `qti-mapping` and
 * applies `qti-map-response`, against their unmapped one; and the 1EdTech BPIG media example's
 * video, as written (no `autoplay`) and with `autoplay` written on it. Oracle: QTI 3.0.1 §5.79 and
 * §5.80 (a mapping and its application) and HTML's media elements (`autoplay`).
 */
import { readFileSync } from "node:fs";
import nodePath from "node:path";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Effect } from "effect";
import { noJudgeWork } from "#qti/grammar/judge.ts";
import { canonicalOf } from "#qti/import/admit.ts";
import type { QtiPackage } from "#qti/import/admit.ts";
import { factsOf, packageNameOf } from "#qti/import/extract.ts";
import { admitPackage, batchTraitsOf } from "#qti/import/program.ts";
import { nameHexOf, PackagePath } from "#qti/qti/limits.ts";
import { materializeCorpus } from "#qti/test/fixtures.ts";
import { base } from "#qti/test/probe.ts";

/**
 * A one-item package of an item's text, its manifest the probe's, every other entry left out:
 * extraction reads the item alone.
 *
 * @param text - The item's text.
 * @returns The package.
 */
const itemPackageOf = (text: string) =>
  Effect.gen(function* itemPackage() {
    const encode = (value: string) => new TextEncoder().encode(value);
    const manifest = yield* canonicalOf({
      bytes: encode(base["imsmanifest.xml"]),
      path: PackagePath.make("imsmanifest.xml"),
    });
    const document = yield* canonicalOf({
      bytes: encode(text),
      path: PackagePath.make("item.xml"),
    });
    const pkg: QtiPackage = {
      documents: [{ ...document, identifier: "item", root: "item" }],
      judgeWork: noJudgeWork,
      manifest,
      media: [],
      usageDataRoots: new Map(),
    };

    return pkg;
  });

/**
 * The item mode's two traits and the traits a batch states of the item.
 *
 * @param text - The item's text.
 * @returns `{ autoplay, partialCredit, traits }`.
 */
const traitsOf = (text: string) =>
  Effect.gen(function* traits() {
    const pkg = yield* itemPackageOf(text);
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
        assert.deepStrictEqual(yield* traitsOf(processingFixture("response-mapped.xml")), {
          autoplay: false,
          partialCredit: true,
          traits: ["partialCredit"],
        });
        assert.deepStrictEqual(yield* traitsOf(processingFixture("response.xml")), {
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
      assert.deepStrictEqual(yield* traitsOf(media), {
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
        ),
        { autoplay: true, partialCredit: false, traits: ["autoplay"] },
      );
    }),
  );
});
