/**
 * The digest of the rules the check ETL runs, written by `#checks/registry.generate.ts`: the
 * SHA-256 of the framed paths and bytes of every file below, by path from the repository's root,
 * then every installed package's name and version. Do not edit; run `pnpm run generate`.
 *
 * @module
 */

/**
 * The files the digest covers, by path from the repository's root, vendored ones among them.
 */
export const rulesFiles = [
  "packages/checks/src/check.ts",
  "packages/checks/src/identifier.ts",
  "packages/crust/src/charset.ts",
  "packages/crust/src/decode.ts",
  "packages/crust/src/dtd.ts",
  "packages/crust/src/errors.ts",
  "packages/crust/src/names.ts",
  "packages/crust/src/namespaces.ts",
  "packages/crust/src/position.ts",
  "packages/crust/src/read.ts",
  "packages/crust/src/sentinels.ts",
  "packages/crust/src/tour.ts",
  "packages/crust/src/tree.ts",
  "packages/crust/src/uri.ts",
  "packages/plate/src/alpha/checks.ts",
  "packages/plate/src/alpha/mastery-gate.ts",
  "packages/plate/src/alpha/record-keys.ts",
  "packages/plate/src/alpha/test-part-modes.ts",
  "packages/plate/src/xs-boolean.ts",
  "vendor/grizzle/packages/text/src/text.ts",
  "vendor/grizzle/packages/text/src/uri.ts",
] as const;

/**
 * The installed packages the digest covers, each its name and version.
 */
export const rulesPackages = [
  "@ark/util@0.56.9",
  "arkregex@0.0.15",
  "effect@4.1.4",
  "saxes@6.0.0",
  "xmlchars@2.2.0",
] as const;

/**
 * The rules' digest, 32 bytes.
 */
export const rulesDigest: readonly number[] = [
  189, 232, 194, 214, 77, 88, 149, 60, 98, 20, 220, 211, 60, 191, 13, 150, 111, 206, 13, 134, 230,
  16, 235, 240, 128, 183, 236, 45, 254, 200, 162, 145,
];
