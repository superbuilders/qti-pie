/**
 * A package's bundle text (`bundleTextOf` of `#timeback/bundle.ts`) against the two invariants a
 * reuse rests on, over every bundle of a small space that reaches each part: two digests, two
 * extractors, every set of media files over two paths and two file digests (a path at most once),
 * and every set of reference targets over two positions, two attributes, two keys and two served
 * hrefs (a reference at most once). Equal bundles, as sets, have one text whatever order their
 * parts are listed in, and unequal bundles have different texts, so a stored bundle names one
 * package and a package that resolves to anything else is never reused.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { assert, describe, it } from "@effect/vitest";
import type { Bundle, BundleMedia, BundleTarget } from "#timeback/bundle.ts";
import { bundleDigestOf, bundleTextOf, noStructure } from "#timeback/bundle.ts";

/**
 * Two distinct file and text digests.
 */
const digests: readonly g.Sha256[] = [
  g.Sha256.ofBytes(new Uint8Array([0])),
  g.Sha256.ofBytes(new Uint8Array([1])),
];

/**
 * Every subset of `items`, each in its listed order.
 *
 * @param items - The items.
 * @returns The subsets.
 */
const subsets = <A>(items: readonly A[]): readonly (readonly A[])[] => {
  const [first, ...others] = items;

  return first === undefined ? [[]] : subsets(others).flatMap((rest) => [rest, [first, ...rest]]);
};

/**
 * Every order of `items`.
 *
 * @param items - The items.
 * @returns Their permutations.
 */
const orders = <A>(items: readonly A[]): readonly (readonly A[])[] =>
  items.length === 0
    ? [[]]
    : items.flatMap((item, at) =>
        orders(items.filter((_, other) => other !== at)).map((rest) => [item, ...rest]),
      );

/**
 * Every set of media files over two paths, each path at most once, with either digest.
 */
const mediaSets: readonly (readonly BundleMedia[])[] = subsets(["a.png", "b/c.png"]).flatMap(
  (paths) =>
    paths.reduce<readonly (readonly BundleMedia[])[]>(
      (sets, path) =>
        sets.flatMap((set) => digests.map((mediaDigest) => [...set, { mediaDigest, path }])),
      [[]],
    ),
);

/**
 * Every set of reference targets over two positions and two attributes, each reference at most
 * once, naming either of two keys, each served in either of two hrefs.
 */
const targetSets: readonly (readonly BundleTarget[])[] = subsets([
  { name: "href", start: 2n },
  { name: "href", start: 10n },
  { name: "src", start: 2n },
]).flatMap((references) =>
  references.reduce<readonly (readonly BundleTarget[])[]>(
    (sets, reference) =>
      sets.flatMap((set) => [
        [...set, { ...reference, identifier: "k-1", kind: "item", served: "stimuli/k-1" }],
        [...set, { ...reference, identifier: "k-1", kind: "item", served: "https://x.test/k-1" }],
        [...set, { ...reference, identifier: "k-2", kind: "stimulus", served: "stimuli/k-2" }],
        [
          ...set,
          { ...reference, identifier: "k-2", kind: "stimulus", served: "https://x.test/k-2" },
        ],
      ]),
    [[]],
  ),
);

/**
 * Every bundle of the space.
 */
const bundles: readonly Bundle[] = digests.flatMap((digest) =>
  ["t1", "t2"].flatMap((extractor) =>
    mediaSets.flatMap((media) =>
      targetSets.map((targets) => ({ digest, extractor, media, structure: noStructure, targets })),
    ),
  ),
);

describe("a package's bundle", () => {
  it("is one text for every order of its parts", () => {
    for (const bundle of bundles) {
      const text = bundleTextOf(bundle);

      for (const media of orders(bundle.media)) {
        for (const targets of orders(bundle.targets)) {
          assert.strictEqual(bundleTextOf({ ...bundle, media, targets }), text);
        }
      }
    }
  });

  it("is a different text and digest for every different bundle", () => {
    const texts = new Set(bundles.map(bundleTextOf));
    const hexes = new Set(bundles.map((bundle) => g.Sha256.toHex(bundleDigestOf(bundle))));

    assert.strictEqual(texts.size, bundles.length);
    assert.strictEqual(hexes.size, bundles.length);
  });
});
