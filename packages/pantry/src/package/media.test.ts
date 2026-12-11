/**
 * The media stores hold their laws (`#pantry/package/media-laws.ts`), and the importer writes each
 * `Media` row under the digest of its own bytes (C21): over drawn bytes, the memory store and the
 * folder store each return the SHA-256 Web Crypto computes, give the bytes back by it and return it
 * again for the same bytes; a store whose `put` names another digest breaks the first law; and a
 * package of drawn media files is written with each row's digest the SHA-256 of that file's bytes.
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { explore, drawn } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { array, bytes } from "@bjornpagen/testing/gen";
import { boundedShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, layer } from "@effect/vitest";
import * as g from "@bjornpagen/grizzle";
import { Duration, Effect, FileSystem, Layer, Path, PlatformError } from "effect";
import { readPackage } from "#pantry/import/admit.ts";
import { admitPackage } from "#pantry/import/program.ts";
import { mediaStoreBreaches } from "#pantry/package/media-laws.ts";
import {
  digestOf,
  directoryMediaStore,
  MediaStore,
  memoryMediaStore,
} from "#pantry/package/media.ts";
import { scopedPackage } from "#pantry/test/gen/every-relation.ts";
import { nameOf } from "#pantry/test/package-name.ts";
import { PackageLocation } from "#pantry/package/read.ts";

/**
 * Bytes of up to 64 octets, the empty file among them.
 */
const samples = bytes({ max: 64, min: 0 });

/**
 * A store that holds bytes in memory but names every file by one digest, the store the first law
 * exists to refuse.
 */
const constantStore = Layer.sync(MediaStore, () => {
  const held = new Map<string, Uint8Array>();
  const one = g.Sha256.ofBytes(new Uint8Array([0]));

  return {
    get: () => Effect.succeed(held.get(one.toHex()) ?? new Uint8Array()),
    put: (written) =>
      Effect.sync(() => {
        held.set(one.toHex(), written);

        return one;
      }),
  };
});

/**
 * Check every law over drawn samples against one store.
 *
 * @param ctx - The test's context.
 * @param suite - The search's name.
 * @param store - The store's layer.
 * @returns The search.
 */
const storeHolds = (
  ctx: Parameters<typeof searched>[0],
  suite: string,
  store: Layer.Layer<MediaStore>,
) =>
  Effect.asVoid(
    searched(
      ctx,
      explore(
        {
          caseHang: Duration.seconds(30),
          coverage: noCoverage,
          draw: drawn(samples),
          floor: 50,
          kept: [],
          literal: (sample) => `[${sample.join(",")}]`,
          oracle: { kind: "second-implementation", name: "Web Crypto's SHA-256" },
          shrink: boundedShrink(64),
          steerEvery: 16,
          suite,
        },
        (sample) =>
          Effect.map(mediaStoreBreaches(sample).pipe(Effect.provide(store)), (breaches) => {
            assert.deepStrictEqual(breaches, [], `[${sample.join(",")}]`);
          }),
      ),
    ),
  );

/**
 * Text as UTF-8.
 *
 * @param text - The text.
 * @returns Its bytes.
 */
const encode = (text: string): Uint8Array => new TextEncoder().encode(text);

/**
 * A package of one item and the drawn media files beside it, under `media/`.
 *
 * @param files - Each media file's bytes.
 * @returns The package's entries.
 */
const packageOf = (files: readonly Uint8Array[]): ReadonlyMap<string, Uint8Array> => {
  const listed = files.map((_, at) => `<file href="media/f${String(at)}.bin"/>`).join("");

  return new Map([
    [
      "imsmanifest.xml",
      encode(
        `<?xml version="1.0" encoding="UTF-8"?>\n<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="R0" type="imsqti_item_xmlv3p0" href="item.xml"><file href="item.xml"/>${listed}</resource></resources></manifest>\n`,
      ),
    ],
    [
      "item.xml",
      encode(
        `<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item" title="Item" adaptive="false" time-dependent="false"><qti-item-body><p>x</p></qti-item-body></qti-assessment-item>\n`,
      ),
    ],
    ...files.map((file, at) => [`media/f${String(at)}.bin`, file] as const),
  ]);
};

describe("a media store", () => {
  layer(NodeServices.layer, { excludeTestServices: true })("over drawn bytes", (it) => {
    it.effect("held in memory returns each file's SHA-256 and gives the file back by it", (ctx) =>
      storeHolds(ctx, "pantry/media/memory-store", memoryMediaStore),
    );

    it.effect("in a folder returns each file's SHA-256 and gives the file back by it", (ctx) =>
      Effect.scoped(
        Effect.gen(function* folderStore() {
          const fs = yield* FileSystem.FileSystem;
          const path = yield* Path.Path;
          const root = path.join(import.meta.dirname, "..", "..", "work", "media-store");
          yield* fs.makeDirectory(root, { recursive: true });

          const folder = yield* fs.makeTempDirectoryScoped({ directory: root });

          return yield* storeHolds(
            ctx,
            "pantry/media/folder-store",
            directoryMediaStore(folder).pipe(Layer.provide(NodeServices.layer)),
          );
        }),
      ),
    );

    it.effect("that names a file by another digest breaks the first law", () =>
      Effect.map(
        mediaStoreBreaches(new Uint8Array([1, 2, 3])).pipe(Effect.provide(constantStore)),
        (breaches) => {
          assert.deepStrictEqual(
            breaches.map((breach) => breach.split(" ")[0]),
            ["put", "get"],
            "it names every file by one digest, so it answers a digest no put returned too",
          );
        },
      ),
    );

    it.effect(
      "is filled by an import whose Media rows each state the SHA-256 of their file",
      (ctx) =>
        Effect.asVoid(
          searched(
            ctx,
            explore(
              {
                caseHang: Duration.seconds(60),
                coverage: noCoverage,
                draw: drawn(array(samples, { max: 3, min: 1 })),
                floor: 5,
                kept: [],
                literal: (files) => JSON.stringify(files.map((file) => [...file])),
                oracle: { kind: "second-implementation", name: "Web Crypto's SHA-256" },
                shrink: boundedShrink(32),
                steerEvery: 8,
                suite: "pantry/media/import-digests",
              },
              (files) =>
                Effect.scoped(
                  Effect.gen(function* importDigests() {
                    const dir = yield* scopedPackage(packageOf(files));
                    const rows = yield* admitPackage(
                      yield* readPackage(
                        PackageLocation.Directory({ path: dir }),
                        nameOf(dir),
                      ).pipe(Effect.provide(memoryMediaStore)),
                    );
                    const stated = yield* Effect.forEach(files, (file, at) =>
                      Effect.gen(function* stateOf() {
                        const row = [...rows.insert.Media].find(
                          (media) => media.path === `media/f${String(at)}.bin`,
                        );
                        const breaches = yield* Effect.map(
                          Effect.promise(() =>
                            crypto.subtle.digest("SHA-256", Uint8Array.from(file)),
                          ),
                          (digest) =>
                            Array.from(new Uint8Array(digest), (byte) =>
                              byte.toString(16).padStart(2, "0"),
                            ).join(""),
                        );

                        return row?.mediaDigest.toHex() === breaches;
                      }),
                    );
                    assert.deepStrictEqual(
                      stated,
                      files.map(() => true),
                    );
                  }),
                ),
            ),
          ),
        ),
    );

    it.effect(
      "in a folder fails a get of a file it cannot read with the platform's error, and names only an absent file missing",
      () =>
        Effect.scoped(
          Effect.gen(function* unreadable() {
            const fs = yield* FileSystem.FileSystem;
            const path = yield* Path.Path;
            const root = path.join(import.meta.dirname, "..", "..", "work", "media-store");
            yield* fs.makeDirectory(root, { recursive: true });
            const folder = yield* fs.makeTempDirectoryScoped({ directory: root });
            const held = new Uint8Array([9, 8, 7]);
            yield* fs.makeDirectory(path.join(folder, "sha256", digestOf(held).toHex()), {
              recursive: true,
            });
            const store = yield* Effect.provide(
              Effect.gen(function* opened() {
                return yield* MediaStore;
              }),
              directoryMediaStore(folder).pipe(Layer.provide(NodeServices.layer)),
            );
            const failed = yield* Effect.flip(store.get(digestOf(held)));
            const absent = yield* Effect.flip(store.get(digestOf(new Uint8Array([1]))));

            assert.strictEqual(
              failed._tag,
              "PlatformError",
              "a folder where the file should be is no file the store lacks: reading it fails as the platform says",
            );
            assert.strictEqual(absent._tag, "MediaMissing");
          }),
        ),
    );

    it.effect(
      "in a folder leaves nothing staged behind a put, whether it fails or holds the file",
      () =>
        Effect.scoped(
          Effect.gen(function* stagedRemoved() {
            const fs = yield* FileSystem.FileSystem;
            const path = yield* Path.Path;
            const root = path.join(import.meta.dirname, "..", "..", "work", "media-store");
            yield* fs.makeDirectory(root, { recursive: true });
            const folder = yield* fs.makeTempDirectoryScoped({ directory: root });
            const renameFails = Layer.succeed(FileSystem.FileSystem, {
              ...fs,
              rename: (from: string) =>
                Effect.fail(
                  PlatformError.systemError({
                    _tag: "PermissionDenied",
                    method: "rename",
                    module: "FileSystem",
                    pathOrDescriptor: from,
                  }),
                ),
            });
            const store = yield* Effect.provide(
              Effect.gen(function* opened() {
                return yield* MediaStore;
              }),
              directoryMediaStore(folder).pipe(
                Layer.provide(renameFails),
                Layer.provide(NodeServices.layer),
              ),
            );
            const failed = yield* Effect.flip(store.put(new Uint8Array([4, 5, 6])));

            assert.strictEqual(failed._tag, "MediaUnstored");
            assert.deepStrictEqual(
              yield* fs.readDirectory(path.join(folder, "sha256")),
              [],
              "the put staged a file of its own to rename into place, so its failure removes it",
            );

            const live = yield* Effect.provide(
              Effect.gen(function* opened() {
                return yield* MediaStore;
              }),
              directoryMediaStore(folder).pipe(Layer.provide(NodeServices.layer)),
            );
            const digest = yield* live.put(new Uint8Array([4, 5, 6]));

            assert.deepStrictEqual(
              yield* fs.readDirectory(path.join(folder, "sha256")),
              [digest.toHex()],
              "a put that holds the file leaves the file alone, named by its digest",
            );
          }),
        ),
    );
  });
});
