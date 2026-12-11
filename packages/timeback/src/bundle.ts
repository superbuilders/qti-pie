/**
 * A Timeback package's bundle (`PackageBundle` of `#timeback/schema.ts`): the SHA-256 of everything
 * a stored package resolves to, so a write reuses a stored package (`bundleOf` of
 * `#timeback/logins.ts`) only where the package it would publish is that package in every part a
 * read can see: its document's canonical text (by `Content`'s digest), the extractor that wrote its
 * facts, each media file (its entry path and the digest of its bytes), each external reference's
 * target key and the href it serves, and a test's structure as its source holds it (`TestStructure`
 * and its kin), which the canonical text need not determine (an item ref's identifier renamed there
 * where two refs share one). The same text beside another image, under another extractor, naming
 * another version's key or of another source structure is another bundle, so it is published as a
 * package of its own (design T, Neon round 2 A-3; Neon, TIMEBACK-STRUCT r1 s1 #4).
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
 * A test's structure as its package stores it: each row of its parts, direct sections, item refs,
 * rules and outcome declarations, the fields a read serves (`StructurePart` and its kin of
 * `#timeback/schema.ts`), without the package and path that key them. An item's or a stimulus's is
 * empty.
 */
export interface BundleStructure {
  readonly outcomes: readonly { readonly json: Uint8Array<ArrayBuffer>; readonly place: bigint }[];
  readonly parts: readonly {
    readonly identifier: string;
    readonly navigationMode: Uint8Array<ArrayBuffer>;
    readonly part: bigint;
    readonly start: bigint;
    readonly submissionMode: Uint8Array<ArrayBuffer>;
  }[];
  readonly refs: readonly {
    readonly direct: boolean;
    readonly identifier: string;
    readonly ordinal: bigint;
    readonly part: bigint;
    readonly section: string;
    readonly start: bigint;
  }[];
  readonly rules: readonly {
    readonly json: Uint8Array<ArrayBuffer>;
    readonly owner: bigint;
    readonly place: bigint;
    readonly rule: string;
  }[];
  readonly sections: readonly {
    readonly fixed: boolean;
    readonly identifier: string;
    readonly ordinal: bigint;
    readonly part: bigint;
    readonly partStart: bigint;
    readonly required: boolean;
    readonly start: bigint;
    readonly title: Uint8Array<ArrayBuffer>;
    readonly visible: boolean;
  }[];
}

/**
 * The structure of a document that holds none: an item's or a stimulus's.
 */
export const noStructure: BundleStructure = {
  outcomes: [],
  parts: [],
  refs: [],
  rules: [],
  sections: [],
};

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
  readonly structure: BundleStructure;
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
 * Order two rows by their decimal keys, field by field.
 *
 * @param a - A row's key, as decimal texts.
 * @param b - Another's.
 * @returns Negative, zero or positive, as `a` sorts before, with or after `b`.
 */
const byKey = (a: readonly string[], b: readonly string[]): number =>
  a.reduce((order, field, k) => order || byStart(field, b[k] ?? "0"), 0);

/**
 * A byte text's hex, the form a bundle's JSON writes it in.
 *
 * @param bytes - The bytes.
 * @returns Their lowercase hex.
 */
const hexOf = (bytes: Uint8Array): string => Buffer.from(bytes).toString("hex");

/**
 * The canonical text of a test's structure: each family a sorted array of fixed-arity rows, sorted
 * by its key (parts by ordinal, sections by part and ordinal, refs by position, rules by holder,
 * kind and place, outcomes by place), each byte text as its hex.
 *
 * @param structure - The structure.
 * @returns Its rows, as JSON values.
 */
const structureRowsOf = (structure: BundleStructure) => [
  structure.parts
    .map((p) => [
      p.part.toString(),
      p.start.toString(),
      p.identifier,
      hexOf(p.navigationMode),
      hexOf(p.submissionMode),
    ])
    .toSorted((a, b) => byKey(a.slice(0, 1), b.slice(0, 1))),
  structure.sections
    .map((c) => [
      c.part.toString(),
      c.ordinal.toString(),
      c.start.toString(),
      c.partStart.toString(),
      c.identifier,
      hexOf(c.title),
      c.visible,
      c.required,
      c.fixed,
    ])
    .toSorted((a, b) => byKey(a.slice(0, 2) as string[], b.slice(0, 2) as string[])),
  structure.refs
    .map((r) => [
      r.start.toString(),
      r.identifier,
      r.part.toString(),
      r.ordinal.toString(),
      r.direct,
      r.section,
    ])
    .toSorted((a, b) => byKey(a.slice(0, 1) as string[], b.slice(0, 1) as string[])),
  structure.rules
    .map((r) => [r.owner.toString(), r.rule, r.place.toString(), hexOf(r.json)])
    .toSorted(
      (a, b) =>
        byStart(a[0] ?? "0", b[0] ?? "0") ||
        byUnits(a[1] ?? "", b[1] ?? "") ||
        byStart(a[2] ?? "0", b[2] ?? "0"),
    ),
  structure.outcomes
    .map((o) => [o.place.toString(), hexOf(o.json)])
    .toSorted((a, b) => byKey(a.slice(0, 1), b.slice(0, 1))),
];

/**
 * The canonical text of a bundle: `["timeback-bundle-3", digest, extractor, media, targets,
 * structure]`, each digest as its hex, the media sorted by path, the targets by `(start, name)` and
 * each structure family by its key, each row a fixed-arity array, so `JSON.stringify` writes one
 * text for one bundle and no two bundles share one.
 *
 * @param bundle - The bundle.
 * @returns Its text.
 */
export const bundleTextOf = (bundle: Bundle): string =>
  JSON.stringify([
    "timeback-bundle-3",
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
    structureRowsOf(bundle.structure),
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
