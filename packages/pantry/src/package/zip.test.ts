/**
 * The zip reader's judgment of an entry's name: a name is read as a path once, where the central
 * directory gives it, and a name that is no entry path, or whose bytes spell no UTF-8 under the
 * UTF-8 flag, refuses the archive. The oracle is the ZIP format's and RFC 3986's statement of a
 * stored path (APPNOTE 6.3.10, sections 4.4.4 and 4.4.17.1, Appendix D.2; RFC 3986, section
 * 5.2.4): a name with a `.` segment, an empty segment or U+0000 names no file a manifest's href
 * resolves to, and two such spellings of one file would collide when the package is exported to a
 * directory. And the container's own layout (section 4.3.6): nothing after the end record's
 * comment, nothing between the central directory's records and the end record, one entry count in
 * a single-file archive; and a file is read only once the bytes it is stored in are within the
 * budget the reader is given, as its declared size must be.
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, layer } from "@effect/vitest";
import { Effect, Exit, FileSystem, Path } from "effect";
import { packageBudget, readZip, writeZip } from "#pantry/package/zip.ts";
import type { ZipBudget } from "#pantry/package/zip.ts";
import { PackagePath } from "#pantry/qti/limits.ts";

/**
 * An archive of the manifest and one file named `stand`, with each byte of `stand`'s name that
 * `edits` names replaced in the local header and the central directory alike, so the archive holds
 * a name `writeZip` would never be handed. A name's bytes are no part of its CRC-32.
 *
 * @param stand - The file's name as written, a path.
 * @param edits - The offsets in the name and the byte each becomes.
 * @returns The archive.
 */
const archiveNaming = (
  stand: string,
  edits: readonly (readonly [at: number, byte: number])[],
): Uint8Array => {
  const bytes = writeZip([
    { bytes: new TextEncoder().encode("<manifest/>"), path: PackagePath.make("imsmanifest.xml") },
    { bytes: new Uint8Array([1, 2, 3]), path: PackagePath.make(stand) },
  ]);
  const name = new TextEncoder().encode(stand);
  const edited = new Uint8Array(bytes);

  for (let at = 0; at + name.length <= edited.length; at += 1) {
    if (name.every((byte, index) => edited[at + index] === byte)) {
      for (const [offset, byte] of edits) {
        edited[at + offset] = byte;
      }
    }
  }

  return edited;
};

/**
 * Read an archive's bytes as a zip file from a scratch folder of `work/` the scope removes.
 *
 * @param archive - The archive.
 * @param budget - The budgets read under.
 * @returns How the read ended: the paths read, or the refusal's rule.
 */
const readArchive = (archive: Uint8Array, budget: ZipBudget) =>
  Effect.scoped(
    Effect.gen(function* readsArchive() {
      const fs = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const root = path.join(import.meta.dirname, "..", "..", "work", "zip-names");
      yield* fs.makeDirectory(root, { recursive: true });
      const folder = yield* fs.makeTempDirectoryScoped({ directory: root });
      const file = path.join(folder, "package.zip");
      yield* fs.writeFile(file, archive);

      return yield* Effect.exit(readZip(file, budget));
    }),
  );

/**
 * The rule an exit refused under, the tag of a refusal with none, or the paths it read.
 *
 * @param exit - How a read ended.
 * @returns The rule or the tag, or the paths joined by a space.
 */
const outcomeOf = (exit: Exit.Exit<readonly { readonly path: string }[], unknown>): string =>
  Exit.match(exit, {
    onFailure: (cause) => {
      const error = cause.reasons.find((reason) => reason._tag === "Fail")?.error;

      if (typeof error !== "object" || error === null) {
        return "other failure";
      }

      return "rule" in error ? String(error.rule) : "_tag" in error ? String(error._tag) : "";
    },
    onSuccess: (entries) => entries.map(({ path }) => path).join(" "),
  });

describe("package/zip names", () => {
  layer(NodeServices.layer, { excludeTestServices: true })("an archive's entry name", (it) => {
    it.effect("is read as its path where it is an entry path", () =>
      Effect.gen(function* plain() {
        assert.strictEqual(
          outcomeOf(yield* readArchive(archiveNaming("a/x/b", []), packageBudget)),
          "a/x/b imsmanifest.xml",
        );
      }),
    );

    it.effect(
      "with a . segment, an empty segment or U+0000 refuses the archive under href-path",
      () =>
        Effect.gen(function* refused() {
          const dot = ".".charCodeAt(0);
          const slash = "/".charCodeAt(0);

          assert.strictEqual(
            outcomeOf(yield* readArchive(archiveNaming("a/x/b", [[2, dot]]), packageBudget)),
            "href-path",
            "a/./b",
          );
          assert.strictEqual(
            outcomeOf(yield* readArchive(archiveNaming("a/xb", [[2, slash]]), packageBudget)),
            "href-path",
            "a//b",
          );
          assert.strictEqual(
            outcomeOf(yield* readArchive(archiveNaming("a/bx", [[3, 0]]), packageBudget)),
            "href-path",
            "a/b and U+0000",
          );
        }),
    );

    it.effect("flagged UTF-8 whose bytes spell none refuses the archive under zip-format", () =>
      Effect.gen(function* undecodable() {
        assert.strictEqual(
          outcomeOf(yield* readArchive(archiveNaming("a/x", [[2, 0xff]]), packageBudget)),
          "zip-format",
        );
      }),
    );

    it.effect(
      "with a byte after its end record, two entry counts, or records that stop short of the end record, refuses the archive under zip-format",
      () =>
        Effect.gen(function* slack() {
          const plain = archiveNaming("a/x", []);
          const end = plain.length - 22;
          const counted = (disk: number, total: number) => {
            const edited = new Uint8Array(plain);
            const view = new DataView(edited.buffer);

            view.setUint16(end + 8, disk, true);
            view.setUint16(end + 10, total, true);

            return edited;
          };

          assert.strictEqual(
            outcomeOf(yield* readArchive(new Uint8Array([...plain, 0]), packageBudget)),
            "zip-format",
            "a byte past the end record's comment",
          );
          assert.strictEqual(
            outcomeOf(yield* readArchive(counted(1, 2), packageBudget)),
            "zip-format",
            "1 entry on this disk, 2 in all",
          );
          assert.strictEqual(
            outcomeOf(yield* readArchive(counted(1, 1), packageBudget)),
            "zip-format",
            "1 entry counted, 2 records in the central directory",
          );
        }),
    );

    it.effect(
      "that stores more bytes than the entry budget is refused before it is read, whatever it declares",
      () =>
        Effect.gen(function* storedPastBudget() {
          let state = 1;
          const noise = Uint8Array.from({ length: 1000 }, () => {
            state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;

            return state >>> 24;
          });
          const archive = writeZip([
            { bytes: noise, path: PackagePath.make("noise.bin") },
            {
              bytes: new TextEncoder().encode("<manifest/>"),
              path: PackagePath.make("imsmanifest.xml"),
            },
          ]);
          const stored = new DataView(
            archive.buffer,
            archive.byteOffset,
            archive.byteLength,
          ).getUint32(18, true);
          const budget = { ...packageBudget, entryBytes: noise.length };

          assert.isAbove(
            stored,
            noise.length,
            "deflate stores the noise in more bytes than it has",
          );
          assert.strictEqual(outcomeOf(yield* readArchive(archive, budget)), "PackageTooLarge");
          assert.strictEqual(
            outcomeOf(
              yield* readArchive(archive, {
                ...budget,
                entryBytes: stored,
                packageBytes: 2 * stored,
              }),
            ),
            "imsmanifest.xml noise.bin",
          );
        }),
    );
  });
});
