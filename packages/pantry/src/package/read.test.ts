/**
 * A package directory is held to the budgets a zip is (`packageBudget` of
 * `#pantry/package/zip.ts`), before any of its files is read: a file one byte past the entry bound
 * refuses the package, measured by its size alone. The oracle is the budget's stated bound and a
 * sparse file of that size, which costs the disk nothing and which a reader that read it before
 * judging it would read whole.
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, layer } from "@effect/vitest";
import { Effect, FileSystem, Path } from "effect";
import { PackageLocation, readEntries } from "#pantry/package/read.ts";
import { packageBudget } from "#pantry/package/zip.ts";

describe("package/read budget", () => {
  layer(NodeServices.layer, { excludeTestServices: true })("a package directory", (it) => {
    it.effect(
      "with a file a byte past the entry budget is refused as too large before any file is read",
      () =>
        Effect.scoped(
          Effect.gen(function* tooLarge() {
            const fs = yield* FileSystem.FileSystem;
            const path = yield* Path.Path;
            const root = path.join(import.meta.dirname, "..", "..", "work", "package-budget");
            yield* fs.makeDirectory(root, { recursive: true });
            const dir = yield* fs.makeTempDirectoryScoped({ directory: root });
            yield* fs.writeFileString(path.join(dir, "imsmanifest.xml"), "<manifest/>");
            yield* fs.writeFile(path.join(dir, "large.bin"), new Uint8Array());
            yield* fs.truncate(path.join(dir, "large.bin"), packageBudget.entryBytes + 1);

            const refused = yield* Effect.flip(
              readEntries(PackageLocation.Directory({ path: dir })),
            );

            assert.strictEqual(refused._tag, "PackageTooLarge");
          }),
        ),
    );
  });
});
