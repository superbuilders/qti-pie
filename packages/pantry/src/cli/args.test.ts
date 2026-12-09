/**
 * `replaceWith`'s one promise about the target it replaces: whatever fails, the target holds the
 * old content or the new, never neither. The oracle is that invariant, read back from the disk: a
 * swap whose rename fails, because the written item is gone when it is placed, leaves the old
 * target's file where it was, and a swap that succeeds leaves the new file alone.
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, layer } from "@effect/vitest";
import { Effect, FileSystem, Path } from "effect";
import { replaceWith } from "#pantry/cli/args.ts";
import { PackageLocation } from "#pantry/package/read.ts";

/**
 * A scratch folder of `work/` the scope removes, holding `target/old.txt`.
 *
 * @returns The target's path.
 */
const heldTarget = Effect.gen(function* heldTarget() {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = path.join(import.meta.dirname, "..", "..", "work", "replace-with");
  yield* fs.makeDirectory(root, { recursive: true });
  const scratch = yield* fs.makeTempDirectoryScoped({ directory: root });
  const target = path.join(scratch, "target");
  yield* fs.makeDirectory(target);
  yield* fs.writeFileString(path.join(target, "old.txt"), "old");

  return target;
});

describe("cli/args replaceWith", () => {
  layer(NodeServices.layer, { excludeTestServices: true })("a target replaced", (it) => {
    it.effect("whose swap fails keeps its old content", () =>
      Effect.scoped(
        Effect.gen(function* swapFails() {
          const fs = yield* FileSystem.FileSystem;
          const path = yield* Path.Path;
          const target = yield* heldTarget;
          const failed = yield* Effect.flip(
            replaceWith(PackageLocation.Directory({ path: target }), (staged) =>
              Effect.gen(function* writesThenLoses() {
                yield* fs.makeDirectory(staged.path);
                yield* fs.writeFileString(path.join(staged.path, "new.txt"), "new");
                yield* fs.remove(staged.path, { recursive: true });
              }),
            ),
          );

          assert.strictEqual(failed._tag, "PlatformError");
          assert.deepStrictEqual(yield* fs.readDirectory(target), ["old.txt"]);
        }),
      ),
    );

    it.effect("whose swap succeeds holds the new content alone", () =>
      Effect.scoped(
        Effect.gen(function* swapSucceeds() {
          const fs = yield* FileSystem.FileSystem;
          const path = yield* Path.Path;
          const target = yield* heldTarget;

          yield* replaceWith(PackageLocation.Directory({ path: target }), (staged) =>
            Effect.gen(function* writesNew() {
              yield* fs.makeDirectory(staged.path);
              yield* fs.writeFileString(path.join(staged.path, "new.txt"), "new");
            }),
          );

          assert.deepStrictEqual(yield* fs.readDirectory(target), ["new.txt"]);
        }),
      ),
    );
  });
});
