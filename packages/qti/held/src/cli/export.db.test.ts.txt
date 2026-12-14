import path from "node:path";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { boolean, element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { codePointOrder } from "@qti-pie/crust/charset.ts";
import {
  Cause,
  Duration,
  Effect,
  Exit,
  FileSystem,
  Formatter,
  Layer,
  Option,
  Schema,
} from "effect";
import { describe, inject } from "vitest";
import { TargetNotEmpty } from "#pantry/cli/args.ts";
import { describeFailure } from "#pantry/cli/errors.ts";
import { ExportData } from "#pantry/cli/export.ts";
import { ErrorObject, successEnvelope } from "#pantry/cli/output.ts";
import { RoundtripData } from "#pantry/cli/roundtrip.ts";
import { AuthorAppLayer, UploaderAppLayer } from "#pantry/db/layer.ts";
import { localMediaStore } from "#pantry/package/media.ts";
import { PackageNotFound } from "#pantry/export/package.ts";
import { boxHolds } from "#pantry/test/box.ts";
import { importDir } from "#pantry/test/import-dir.ts";
import { readPackage } from "#pantry/import/admit.ts";
import { packageNameOf, textDigestOf } from "#pantry/import/extract.ts";
import { PackageLocation } from "#pantry/package/read.ts";
import { nameHexOf } from "#pantry/qti/limits.ts";
import { exitCodeOf } from "#pantry/cli/run.ts";
import { qtiExport } from "#pantry/qti-export.ts";
import { qtiRoundtrip } from "#pantry/qti-roundtrip.ts";
import { captureCli } from "#pantry/test/cli.ts";
import { fileDatabaseOf } from "#pantry/test/writing-files.ts";
import { bounded } from "#pantry/test/deadline.ts";

const fixtures = inject("fixtures");

/**
 * The folder every case here works under, `packages/pantry/work/cli-export-db`. Each case uses its
 * own folders under it, and no other test file writes there.
 */
const root = path.resolve(import.meta.dirname, "..", "..", "work", "cli-export-db");

/**
 * A package name's hex that no package a test here imports has, the digest of a text no package
 * is, so the run's database holds no package under it.
 */
const absentIdentifier = textDigestOf("no package has this").toHex();

/**
 * Import the `simple` fixture and give its name's hex, as `qti-import` prints it.
 */
const importedSimple = Effect.map(importDir(fixtures.simple), ({ package: name }) =>
  nameHexOf(name),
);

/**
 * The `simple` fixture's name's hex, the name its content gives it, read without importing it.
 */
const simpleHex = Effect.map(
  readPackage(PackageLocation.Directory({ path: fixtures.simple })),
  (pkg) => nameHexOf(packageNameOf(pkg)),
);

/**
 * Draw a mode of the absent-package box: a real export, which writes, or a dry run, which only
 * lists.
 */
const exportMode: Gen<{ readonly dryRun: boolean }> = (source) => ({
  dryRun: source.draw(boolean),
});

/**
 * How many modes {@link exportMode} draws: the export and its dry run.
 */
const EXPORT_MODES = 2;

/**
 * The envelope of `export`, as a reader decodes it from a line of standard output.
 */
const exportEnvelope = Schema.fromJsonString(successEnvelope("export", ExportData));

/**
 * The envelope of `roundtrip`, as a reader decodes it from a line of standard output.
 */
const roundtripEnvelope = Schema.fromJsonString(successEnvelope("roundtrip", RoundtripData));

/**
 * One case of the export-form box: the program that writes the export, whether `--zip` is given,
 * and whether the path it is named by, `qti-export`'s `<dir>` or `qti-roundtrip`'s
 * `work/export/<name>`, already ends `.zip`.
 */
interface FormCase {
  readonly program: "export" | "roundtrip";
  readonly suffixed: boolean;
  readonly zip: boolean;
}

/**
 * Draw a case of the export-form box.
 */
const formCase: Gen<FormCase> = (source) => ({
  program: source.draw(element(["export", "roundtrip"] as const)),
  suffixed: source.draw(boolean),
  zip: source.draw(boolean),
});

/**
 * How many cases {@link formCase} draws: two programs, with and without `--zip`, each named by a
 * path with and without `.zip`.
 */
const FORM_CASES = 8;

/**
 * The first bytes of a zip file that opens with an entry, as every export does with its manifest:
 * a local file header's signature, `PK\x03\x04` (PKWARE's APPNOTE.TXT, section 4.3.7).
 */
const zipSignature = [0x50, 0x4b, 0x03, 0x04] as const;

/**
 * Make `work/cli-export-db/<name>` an empty folder and return it.
 */
const fresh = Effect.fn("test.export.db.fresh")(function* fresh(name: string) {
  const fs = yield* FileSystem.FileSystem;
  const folder = path.join(root, name);

  yield* fs.remove(folder, { force: true, recursive: true });
  yield* fs.makeDirectory(folder, { recursive: true });

  return folder;
});

/**
 * The files under `folder`, as paths relative to it, in code point order: the order of an `Entry`
 * read's key, by path.
 */
const filesUnder = Effect.fn("test.export.db.filesUnder")(function* filesUnder(folder: string) {
  const fs = yield* FileSystem.FileSystem;
  const found = yield* fs.readDirectory(folder, { recursive: true });
  const files: string[] = [];

  for (const entry of found) {
    if ((yield* fs.stat(path.join(folder, entry))).type === "File") {
      files.push(entry);
    }
  }

  return files.toSorted(codePointOrder);
});

/**
 * The media store the command line uses (`localMediaStore`), so a package the test imports
 * directly and one the command line imports meet one store, which the export reads.
 */
const cliMediaStore = localMediaStore.pipe(Layer.provide(NodeServices.layer));

describe("cli/export.db.test.ts, on the run's database", () => {
  layer(
    Layer.mergeAll(UploaderAppLayer, AuthorAppLayer, NodeServices.layer, cliMediaStore).pipe(
      Layer.provideMerge(fileDatabaseOf("export")),
    ),
    {
      excludeTestServices: true,
    },
  )("export on the run's database", (it) => {
    it.effect("--dry-run writes nothing and lists the files a real export writes", () =>
      Effect.gen(function* dryRunLists() {
        const fs = yield* FileSystem.FileSystem;
        const folder = yield* fresh("dry-run");
        const absent = path.join(folder, "absent");
        const real = path.join(folder, "real");
        const id = yield* importedSimple;

        const text = yield* captureCli(qtiExport, ["--dry-run", absent, id], Option.none());

        assert.isTrue(Exit.isSuccess(text.exit), text.stderr);
        assert.isFalse(yield* fs.exists(absent));

        const json = yield* captureCli(
          qtiExport,
          ["--json", "--dry-run", absent, id],
          Option.none(),
        );
        const written = yield* captureCli(qtiExport, [real, id], Option.none());

        assert.isTrue(Exit.isSuccess(json.exit), json.stderr);
        assert.isTrue(Exit.isSuccess(written.exit), written.stderr);
        assert.isFalse(yield* fs.exists(absent));

        const { data } = Schema.decodeUnknownSync(exportEnvelope)(json.stdout);

        assert.isTrue("dry_run" in data);
        assert.deepStrictEqual(
          data.entries.map((entry) => entry.path),
          yield* filesUnder(real),
          "the dry run lists the files a real export writes, in the order its Entry read's key gives them, by path in code point order",
        );
      }).pipe(bounded),
    );

    it.effect(
      "--json --dry-run decodes with the envelope and says the target would be created",
      () =>
        Effect.gen(function* dryRunJson() {
          const folder = yield* fresh("dry-run-json");
          const absent = path.join(folder, "absent");
          const id = yield* importedSimple;
          const { exit, stderr, stdout } = yield* captureCli(
            qtiExport,
            ["--json", "--dry-run", absent, id],
            Option.none(),
          );

          assert.isTrue(Exit.isSuccess(exit), stderr);
          assert.strictEqual(stdout.split("\n").length, 1);

          const envelope = Schema.decodeUnknownSync(exportEnvelope)(stdout);

          assert.isTrue(envelope.ok);
          assert.deepStrictEqual(
            { ...envelope.data, entries: undefined },
            {
              dry_run: true,
              entries: undefined,
              package: id,
              target: absent,
              target_action: "create",
            },
          );
        }).pipe(bounded),
    );

    it.effect("--dry-run onto a non-empty folder without --yes refuses and writes nothing", () =>
      Effect.gen(function* dryRunRefused() {
        const fs = yield* FileSystem.FileSystem;
        const folder = yield* fresh("dry-run-refused");
        const id = yield* importedSimple;
        const file = path.join(folder, "a.txt");

        yield* fs.writeFileString(file, "kept");

        const { exit } = yield* captureCli(qtiExport, ["--dry-run", folder, id], Option.none());
        const failure = Exit.isFailure(exit) ? Cause.squash(exit.cause) : undefined;

        assert.instanceOf(failure, TargetNotEmpty);
        assert.strictEqual(describeFailure(failure).kind, "target-not-empty");
        assert.strictEqual(exitCodeOf(exit), 1);
        assert.deepStrictEqual(yield* fs.readDirectory(folder), ["a.txt"]);
        assert.strictEqual(yield* fs.readFileString(file), "kept");
      }).pipe(bounded),
    );

    it.effect("--yes --dry-run onto a non-empty folder reports replace and writes nothing", () =>
      Effect.gen(function* dryRunReplace() {
        const fs = yield* FileSystem.FileSystem;
        const folder = yield* fresh("dry-run-replace");
        const id = yield* importedSimple;
        const file = path.join(folder, "a.txt");

        yield* fs.writeFileString(file, "kept");

        const { exit, stderr, stdout } = yield* captureCli(
          qtiExport,
          ["--json", "--yes", "--dry-run", folder, id],
          Option.none(),
        );

        assert.isTrue(Exit.isSuccess(exit), stderr);

        const { data } = Schema.decodeUnknownSync(exportEnvelope)(stdout);

        assert.strictEqual("target_action" in data ? data.target_action : undefined, "replace");
        assert.deepStrictEqual(yield* fs.readDirectory(folder), ["a.txt"]);
        assert.strictEqual(yield* fs.readFileString(file), "kept");
      }).pipe(bounded),
    );

    it.effect("--yes onto a symlink replaces the link and leaves what it pointed to", () =>
      Effect.gen(function* replacesLink() {
        const fs = yield* FileSystem.FileSystem;
        const folder = yield* fresh("link");
        const linked = path.join(folder, "linked");
        const link = path.join(folder, "link");
        const id = yield* importedSimple;

        yield* fs.makeDirectory(linked, { recursive: true });
        yield* fs.writeFileString(path.join(linked, "kept.txt"), "kept");
        yield* fs.symlink(linked, link);

        const { exit, stderr } = yield* captureCli(qtiExport, ["--yes", link, id], Option.none());

        assert.isTrue(Exit.isSuccess(exit), stderr);
        assert.strictEqual((yield* fs.lstat(link)).type, "Directory");
        assert.include(yield* filesUnder(link), "imsmanifest.xml");
        assert.deepStrictEqual(yield* filesUnder(linked), ["kept.txt"]);
        assert.strictEqual(yield* fs.readFileString(path.join(linked, "kept.txt")), "kept");
      }).pipe(bounded),
    );

    it.effect(
      `an export is a zip file under --zip alone, .zip added where its path lacks it: ${String(FORM_CASES)} cases`,
      (ctx) =>
        Effect.andThen(
          boxHolds(formCase, FORM_CASES),
          searched(
            ctx,
            exhaust(
              {
                box: "qti-export and qti-roundtrip, with and without --zip, named by a path with and without .zip",
                caseHang: Duration.minutes(1),
                coverage: noCoverage,
                generator: formCase,
                literal: Formatter.format,
                oracle: {
                  kind: "specification",
                  name: "qti's help: --zip writes the export as a .zip file, adding .zip to the path when it lacks it; without it qti-export writes the directory <dir>, whatever the path ends with, and qti-roundtrip the directory work/export/<name>, <name> the package name's hex. The written file is a zip by its first bytes, PKWARE's local file header signature",
                },
                suite: "pantry/cli/export-form",
              },
              ({ program, suffixed, zip }) =>
                Effect.gen(function* exportForm() {
                  const fs = yield* FileSystem.FileSystem;
                  const label = `form-${zip ? "zip" : "folder"}-${suffixed ? "named.zip" : "named"}`;
                  const folder = yield* fresh(`${program}-${label}`);
                  const named =
                    program === "export"
                      ? path.join(folder, suffixed ? "out.zip" : "out")
                      : path.join("work", "export", yield* simpleHex);
                  const expected =
                    zip && !(program === "export" && suffixed) ? `${named}.zip` : named;
                  const written = [named, `${named}.zip`, `${named}.zip.zip`];

                  yield* Effect.forEach(
                    written,
                    (each) => fs.remove(each, { force: true, recursive: true }),
                    { discard: true },
                  );

                  const flags = ["--json", ...(zip ? ["--zip"] : [])];
                  const { exit, stderr, stdout } =
                    program === "export"
                      ? yield* captureCli(
                          qtiExport,
                          [...flags, named, yield* importedSimple],
                          Option.none(),
                        )
                      : yield* captureCli(qtiRoundtrip, [...flags, fixtures.simple], Option.none());

                  assert.isTrue(Exit.isSuccess(exit), stderr);
                  assert.strictEqual(
                    program === "export"
                      ? Schema.decodeUnknownSync(exportEnvelope)(stdout).data.target
                      : Schema.decodeUnknownSync(roundtripEnvelope)(stdout).data.export_dir,
                    expected,
                    "the path the run says it wrote",
                  );
                  assert.deepStrictEqual(
                    yield* Effect.filter(written, (each) => fs.exists(each)),
                    [expected],
                    "the run wrote its export at that path and nowhere else",
                  );

                  if (zip) {
                    assert.strictEqual((yield* fs.stat(expected)).type, "File");
                    assert.deepStrictEqual(
                      [...(yield* fs.readFile(expected)).subarray(0, zipSignature.length)],
                      [...zipSignature],
                      "the file is a zip",
                    );
                  } else {
                    assert.strictEqual((yield* fs.stat(expected)).type, "Directory");
                    assert.include(yield* filesUnder(expected), "imsmanifest.xml");
                  }
                }).pipe(bounded),
            ),
          ),
        ),
    );

    it.effect(
      `export, real or dry, of a name no package has fails as not-found, exit 1, naming it: ${String(EXPORT_MODES)} modes`,
      (ctx) =>
        Effect.andThen(
          boxHolds(exportMode, EXPORT_MODES),
          searched(
            ctx,
            exhaust(
              {
                box: "qti-export of a name no package has, real and --dry-run",
                caseHang: Duration.minutes(1),
                coverage: noCoverage,
                generator: exportMode,
                literal: Formatter.format,
                oracle: {
                  kind: "specification",
                  name: "qti's failure kinds: an export of a name no package has fails as not-found with exit 1, naming the package, before it writes anything, whether the export is real or a dry run",
                },
                suite: "pantry/cli/export-absent",
              },
              ({ dryRun }) =>
                Effect.gen(function* absentPackage() {
                  const fs = yield* FileSystem.FileSystem;
                  const folder = yield* fresh(`absent-${dryRun ? "dry-run" : "export"}`);
                  const target = path.join(folder, "target");
                  const { exit, stderr } = yield* captureCli(
                    qtiExport,
                    [...(dryRun ? ["--dry-run"] : []), target, absentIdentifier],
                    Option.none(),
                  );
                  const failure = Exit.isFailure(exit) ? Cause.squash(exit.cause) : undefined;

                  assert.strictEqual(exitCodeOf(exit), 1);
                  assert.instanceOf(failure, PackageNotFound);
                  assert.strictEqual(
                    failure instanceof PackageNotFound ? failure.package : "",
                    absentIdentifier,
                  );
                  assert.strictEqual(describeFailure(failure).kind, "not-found");
                  assert.isTrue(stderr.startsWith("error[not-found]:"), stderr);
                  assert.include(stderr, absentIdentifier);
                  assert.notInclude(stderr, "error[internal]");
                  assert.isFalse(yield* fs.exists(target));
                }),
            ),
          ),
        ),
    );

    it.effect("--yes onto a folder holding a file, of a name no package has, keeps it", () =>
      Effect.gen(function* absentPackageKeeps() {
        const fs = yield* FileSystem.FileSystem;
        const folder = yield* fresh("absent-yes");
        const target = path.join(folder, "target");
        const file = path.join(target, "a.txt");

        yield* fs.makeDirectory(target, { recursive: true });
        yield* fs.writeFileString(file, "kept");

        const { exit } = yield* captureCli(
          qtiExport,
          ["--yes", target, absentIdentifier],
          Option.none(),
        );
        const failure = Exit.isFailure(exit) ? Cause.squash(exit.cause) : undefined;

        assert.strictEqual(exitCodeOf(exit), 1);
        assert.strictEqual(describeFailure(failure).kind, "not-found");
        assert.strictEqual(yield* fs.readFileString(file), "kept");
        assert.deepStrictEqual(yield* fs.readDirectory(target), ["a.txt"]);
        assert.deepStrictEqual(yield* fs.readDirectory(folder), ["target"]);
      }),
    );

    it.effect(
      "an export of a name no package has, onto a target under folders that do not exist, creates none of them",
      () =>
        Effect.gen(function* absentPackageCreatesNothing() {
          const fs = yield* FileSystem.FileSystem;
          const folder = yield* fresh("absent-parents");
          const target = path.join(folder, "new", "deep", "target");

          const { exit } = yield* captureCli(qtiExport, [target, absentIdentifier], Option.none());
          const failure = Exit.isFailure(exit) ? Cause.squash(exit.cause) : undefined;

          assert.strictEqual(describeFailure(failure).kind, "not-found");
          assert.deepStrictEqual(
            yield* fs.readDirectory(folder),
            [],
            "the export failed before it wrote, so it made no folder for what it would have written",
          );
        }),
    );

    it.effect("--json export --dry-run of a name no package has prints one error object", () =>
      Effect.gen(function* absentPackageJson() {
        const folder = yield* fresh("absent-json");
        const { exit, stderr } = yield* captureCli(
          qtiExport,
          ["--json", "--dry-run", path.join(folder, "target"), absentIdentifier],
          Option.none(),
        );

        assert.strictEqual(exitCodeOf(exit), 1);
        assert.strictEqual(stderr.trimEnd().split("\n").length, 1);

        const error = Schema.decodeUnknownSync(Schema.fromJsonString(ErrorObject))(stderr);

        assert.strictEqual(error.kind, "not-found");
        assert.strictEqual(error.exit_code, 1);
      }),
    );
  });
});
