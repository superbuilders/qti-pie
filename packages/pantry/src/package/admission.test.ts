/**
 * The package `writePackageOf` writes around documents (`#pantry/package/admission.ts`), read back
 * by pantry's reader.
 *
 * Oracle: XML 1.0's well-formedness and IMS Content Packaging 1.1's manifest, read by pantry's own
 * reader (`readPackage`): a document at a path that holds `&` is listed at that path, and a file
 * of no ASI root among the candidates is a file of the main resource, no resource of a type of its
 * own.
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Effect, Option } from "effect";
import { readPackage } from "#pantry/import/admit.ts";
import { writePackageOf } from "#pantry/package/admission.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";
import { PackageLocation } from "#pantry/package/read.ts";
import { StoredName } from "#pantry/qti/limits.ts";
import { item } from "#pantry/test/probe.ts";
import { scratchDirectory } from "#pantry/test/scratch.ts";

layer(NodeServices.layer, { excludeTestServices: true })("writePackageOf", (it) => {
  it.effect(
    "lists a document whose path holds markup's own characters, and a candidate of no ASI root as a plain file",
    () =>
      Effect.scoped(
        Effect.gen(function* written() {
          const out = `${yield* scratchDirectory("admission-")}/package`;
          const at = "items/a&b's.xml";
          yield* writePackageOf(out, [
            { at, bytes: new TextEncoder().encode(item), folder: Option.none() },
            { at: "notes.txt", bytes: new TextEncoder().encode("notes\n"), folder: Option.none() },
          ]);
          const read = yield* readPackage(
            PackageLocation.Directory({ path: out }),
            StoredName.make("admission"),
          ).pipe(Effect.provide(memoryMediaStore));

          assert.deepStrictEqual(
            read.documents.map(({ path }) => path),
            [at],
            "the listed documents",
          );
          assert.isTrue(
            read.media.some(({ path }) => path === "notes.txt"),
            "notes.txt is a file of the package",
          );
        }),
      ),
  );
});
