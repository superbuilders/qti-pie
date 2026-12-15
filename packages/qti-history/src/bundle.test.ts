/**
 * A package's bundle text (`bundleTextOf` of `#qti-history/bundle.ts`) against the two invariants a
 * reuse rests on, over every bundle of a small space that reaches each part: two digests, two
 * extractors, every set of media files over two paths and two file digests (a path at most once),
 * every set of reference targets over two positions, two attributes and two keys (a reference at
 * most once), and three test structures, none and two that differ in one title's bytes only. Equal
 * bundles, as sets, have one text whatever order their parts are listed in, and unequal bundles
 * have different texts, so a stored bundle names one package and a package that resolves to
 * anything else is never reused.
 *
 * @module
 */
import * as gSchema from "@bjornpagen/grizzle/schema";
import { assert, describe, it } from "@effect/vitest";
import { Option } from "effect";
import type { Bundle, BundleMedia, BundleStructure, BundleTarget } from "#qti-history/bundle.ts";
import { bundleDigestOf, bundleTextOf, noStructure } from "#qti-history/bundle.ts";

/**
 * Two distinct file and text digests.
 */
const digests: readonly gSchema.Sha256[] = [
  gSchema.Sha256.ofBytes(new Uint8Array([0])),
  gSchema.Sha256.ofBytes(new Uint8Array([1])),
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
 * once, naming either of two keys.
 */
const targetSets: readonly (readonly BundleTarget[])[] = subsets([
  { name: "href", start: 2n },
  { name: "href", start: 10n },
  { name: "src", start: 2n },
]).flatMap((references) =>
  references.reduce<readonly (readonly BundleTarget[])[]>(
    (sets, reference) =>
      sets.flatMap((set) => [
        [...set, { ...reference, identifier: "k-1", kind: "item" }],
        [...set, { ...reference, identifier: "k-2", kind: "stimulus" }],
      ]),
    [[]],
  ),
);

/**
 * A test's structure of one part, one section and one ref, its section titled `title`, or with no
 * title attribute where it is none.
 *
 * @param title - The section's title, or none.
 * @returns The structure.
 */
const structureTitled = (title: Option.Option<string>): BundleStructure => ({
  attributes: [
    { name: "identifier", scopeKind: "part", start: 2n, value: new TextEncoder().encode("P") },
    {
      name: "navigationMode",
      scopeKind: "part",
      start: 2n,
      value: new TextEncoder().encode("linear"),
    },
    { name: "identifier", scopeKind: "section", start: 4n, value: new TextEncoder().encode("S") },
    ...Option.match(title, {
      onNone: () => [],
      onSome: (text) => [
        {
          name: "title" as const,
          scopeKind: "section" as const,
          start: 4n,
          value: new TextEncoder().encode(text),
        },
      ],
    }),
  ],
  nested: [],
  outcomes: [],
  parts: [{ part: 0n, start: 2n }],
  refs: [{ identifier: "k-1", part: 0n, place: 0n, section: 0n, start: 10n }],
  rules: [],
  sections: [
    {
      fixed: false,
      ordinal: 0n,
      part: 0n,
      partStart: 2n,
      required: false,
      start: 4n,
      visible: true,
    },
  ],
});

/**
 * Five structures: none; two that differ in one byte of a section's title (`e` with a combining
 * acute, and `é`, which NFC writes alike and the bundle must not); one whose title is written
 * empty and one with no title attribute, which the old service served apart.
 */
const structures: readonly BundleStructure[] = [
  noStructure,
  structureTitled(Option.some("cafe\u0301")),
  structureTitled(Option.some("caf\u00e9")),
  structureTitled(Option.some("")),
  structureTitled(Option.none()),
];

/**
 * Every bundle of the space.
 */
const bundles: readonly Bundle[] = digests.flatMap((digest) =>
  ["t1", "t2"].flatMap((extractor) =>
    mediaSets.flatMap((media) =>
      targetSets.flatMap((targets) =>
        structures.map((structure) => ({ digest, extractor, media, structure, targets })),
      ),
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
    const hexes = new Set(bundles.map((bundle) => gSchema.Sha256.toHex(bundleDigestOf(bundle))));

    assert.strictEqual(texts.size, bundles.length);
    assert.strictEqual(hexes.size, bundles.length);
  });
});
