/**
 * A Timeback package's bundle (`PackageBundle` of `#timeback/schema.ts`): the SHA-256 of everything
 * a stored package resolves to, so a write reuses a stored package (`bundleOf` of
 * `#timeback/logins.ts`) only where the package it would publish is that package in every part a
 * read can see: its document's canonical text (by `Content`'s digest), the extractor that wrote its
 * facts, each media file (its entry path and the digest of its bytes) and each external reference's
 * target key and the href it serves. The same text beside another image, under another extractor,
 * or naming another version's key is another bundle, so it is published as a package of its own
 * (design T, Neon round 2 A-3).
 *
 * The digest is of one canonical text, a JSON array that names each part once and sorts each set
 * by its key, so the same bundle always has the same digest, whatever order its parts were read
 * in, and two bundles that differ in any part have different texts.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";

/**
 * A media file of the package: its entry path and the digest of its bytes (`Media`).
 */
export interface BundleMedia {
  readonly mediaDigest: g.Sha256;
  readonly path: string;
}

/**
 * An external reference's target (`ReferenceTarget`): the reference by its element's preorder
 * position and attribute, and the key it names.
 */
export interface BundleTarget {
  readonly identifier: string;
  readonly kind: string;
  readonly name: string;
  /**
   * The href as the source document had it, which every reply serves in place of the stored one.
   */
  readonly served: string;
  readonly start: bigint;
}

/**
 * Everything a package's bundle digest reads.
 */
export interface Bundle {
  /**
   * The SHA-256 of the document's canonical text, `Content.digest`.
   */
  readonly digest: g.Sha256;
  /**
   * The extractor version that wrote the document's facts, `Document.extractor`.
   */
  readonly extractor: string;
  readonly media: readonly BundleMedia[];
  readonly targets: readonly BundleTarget[];
}

/**
 * Order two texts by their UTF-16 code units, the one order every JavaScript host agrees on.
 *
 * @param a - A text.
 * @param b - Another.
 * @returns Negative, zero or positive, as `a` sorts before, with or after `b`.
 */
const byUnits = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/**
 * Order two preorder positions, written as decimal texts, by their numbers.
 *
 * @param a - A position's decimal text.
 * @param b - Another.
 * @returns Negative, zero or positive, as `a` is below, equal to or above `b`.
 */
const byStart = (a: string, b: string): number => {
  const [x, y] = [BigInt(a), BigInt(b)];

  return x < y ? -1 : x > y ? 1 : 0;
};

/**
 * The canonical text of a bundle: `["timeback-bundle-2", digest, extractor, media, targets]`,
 * each digest as its hex, the media sorted by path and the targets by `(start, name)`, each a
 * fixed-arity array, so `JSON.stringify` writes one text for one bundle and no two bundles share
 * one.
 *
 * @param bundle - The bundle.
 * @returns Its text.
 */
export const bundleTextOf = (bundle: Bundle): string =>
  JSON.stringify([
    "timeback-bundle-2",
    g.Sha256.toHex(bundle.digest),
    bundle.extractor,
    bundle.media
      .map((file) => [file.path, g.Sha256.toHex(file.mediaDigest)] as const)
      .toSorted((a, b) => byUnits(a[0], b[0])),
    bundle.targets
      .map(
        (target) =>
          [
            target.start.toString(),
            target.name,
            target.kind,
            target.identifier,
            target.served,
          ] as const,
      )
      .toSorted((a, b) => byStart(a[0], b[0]) || byUnits(a[1], b[1])),
  ]);

/**
 * A bundle's digest, `PackageBundle.bundle`: the SHA-256 of the UTF-8 of {@link bundleTextOf}'s
 * text. That text is JSON, which writes an unpaired surrogate of any part as an escape, so its
 * UTF-8 is exact.
 *
 * @param bundle - The bundle.
 * @returns Its digest.
 */
export const bundleDigestOf = (bundle: Bundle): g.Sha256 =>
  g.Sha256.ofBytes(new TextEncoder().encode(bundleTextOf(bundle)));
