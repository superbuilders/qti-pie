/**
 * The rules the check ETL runs, written by `#checks/registry.generate.ts`: the closure of
 * `#checks/check.ts` (the toolchain's `closuresAt`), its files by path from the repository's root,
 * the packages it names, and its hash. Do not edit; run `pnpm run generate`.
 *
 * @module
 */

/**
 * The files the closure holds, by path from the repository's root, vendored ones among them.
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
  "vendor/grizzle/packages/text/src/lower.generated.ts",
  "vendor/grizzle/packages/text/src/text.ts",
  "vendor/grizzle/packages/text/src/uri.ts",
  "vendor/grizzle/packages/text/src/utf8.ts",
] as const;

/**
 * The installed packages the closure names, each its name and version; the hash covers their
 * lockfile entries.
 */
export const rulesPackages = ["arkregex@0.0.15", "effect@4.1.4", "saxes@6.0.0"] as const;

/**
 * The closure's hash, 32 bytes: its files, packages, built-ins and Node runtime.
 */
export const rulesDigest: readonly number[] = [
  186, 202, 161, 48, 207, 145, 215, 208, 66, 124, 132, 230, 150, 140, 55, 34, 59, 79, 249, 17, 24,
  212, 240, 92, 252, 93, 246, 179, 108, 245, 28, 19,
];
