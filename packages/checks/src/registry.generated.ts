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
  "packages/crust/src/scan.ts",
  "packages/crust/src/sentinels.ts",
  "packages/crust/src/tour.ts",
  "packages/crust/src/tree.ts",
  "packages/crust/src/uri.ts",
  "packages/plate/src/alpha/checks.ts",
  "packages/plate/src/alpha/mastery-gate.ts",
  "packages/plate/src/alpha/record-keys.ts",
  "packages/plate/src/alpha/test-part-modes.ts",
  "packages/plate/src/xs-boolean.ts",
  "vendor/grizzle/packages/text/src/base/invariant.ts",
  "vendor/grizzle/packages/text/src/base/nonempty.ts",
  "vendor/grizzle/packages/text/src/base/result.ts",
  "vendor/grizzle/packages/text/src/decode.ts",
  "vendor/grizzle/packages/text/src/lower.generated.ts",
  "vendor/grizzle/packages/text/src/text.ts",
  "vendor/grizzle/packages/text/src/uri.ts",
] as const;

/**
 * The installed packages the closure names, each its name and version; the hash covers their
 * lockfile entries.
 */
export const rulesPackages = [
  "arkregex@0.0.21(patch_hash=9afab86a59716bc2aa6fb05b0f8030bb8b0db2931a173246f4b1a0e60f4e7a8c)",
  "effect@4.1.7",
] as const;

/**
 * The closure's hash, 32 bytes: its files, packages, built-ins and Node runtime.
 */
export const rulesDigest: readonly number[] = [
  52, 44, 241, 212, 62, 14, 255, 234, 99, 139, 96, 250, 103, 80, 202, 167, 158, 242, 147, 246, 148,
  161, 62, 255, 225, 29, 236, 108, 232, 94, 191, 35,
];
