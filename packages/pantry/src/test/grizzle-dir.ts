/**
 * The grizzle checkout this package's tests hand `scripts/db.sh` as `QTI_PIE_GRIZZLE_DIR`: the root
 * of the checkout that holds the `@bjornpagen/grizzle` package this package resolves, so the script
 * reads the pin of the very grizzle the package runs (qti-pie's `vendor/grizzle`; the one grizzle
 * of a repository that folds qti-pie in).
 *
 * @module
 */
import path from "node:path";
import { Effect, FileSystem } from "effect";

/**
 * The root of the grizzle checkout `@bjornpagen/grizzle` resolves into: its package folder's real
 * path, two levels up (`<root>/packages/grizzle`).
 */
export const grizzleDir = Effect.gen(function* grizzleDir() {
  const fs = yield* FileSystem.FileSystem;
  const linked = path.resolve(
    import.meta.dirname,
    "..",
    "..",
    "node_modules",
    "@bjornpagen",
    "grizzle",
  );
  const real = yield* fs.realPath(linked);

  return path.resolve(real, "..", "..");
});
