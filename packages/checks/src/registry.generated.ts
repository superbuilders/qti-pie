/**
 * The digest of the rules the check ETL runs, written by `#checks/registry.generate.ts`: the
 * SHA-256 of the framed paths and bytes of every file below, then every package's name and
 * version. Do not edit; run `pnpm run generate`.
 *
 * @module
 */

/**
 * The files the digest covers, by path under `packages/`.
 */
export const rulesFiles = [
  "checks/src/check.ts",
  "checks/src/identifier.ts",
  "crust/src/charset.ts",
  "crust/src/decode.ts",
  "crust/src/dtd.ts",
  "crust/src/errors.ts",
  "crust/src/names.ts",
  "crust/src/namespaces.ts",
  "crust/src/position.ts",
  "crust/src/read.ts",
  "crust/src/sentinels.ts",
  "crust/src/tour.ts",
  "crust/src/tree.ts",
  "crust/src/uri.ts",
  "plate/src/alpha/checks.ts",
  "plate/src/alpha/mastery-gate.ts",
  "plate/src/alpha/record-keys.ts",
  "plate/src/alpha/test-part-modes.ts",
  "plate/src/xs-boolean.ts",
] as const;

/**
 * The packages outside the repository the digest covers, each its name and version.
 */
export const rulesPackages = [
  "@ark/util@0.56.9",
  "@bjornpagen/grizzle-text@vendor/grizzle@26760a212ce0f81e3bbc65e0fd942cd19b4bc1b3",
  "arkregex@0.0.15",
  "effect@4.1.4",
  "saxes@6.0.0",
  "xmlchars@2.2.0",
] as const;

/**
 * The rules' digest, 32 bytes.
 */
export const rulesDigest: readonly number[] = [
  158, 251, 28, 43, 153, 161, 225, 121, 162, 129, 188, 212, 247, 212, 89, 185, 14, 88, 72, 155, 16,
  85, 181, 151, 222, 149, 7, 164, 101, 197, 119, 86,
];
