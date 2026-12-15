/**
 * `qti-roundtrip`, the program that imports a package, exports it and compares the two:
 * `roundtrip`'s definition (`#pantry/cli/roundtrip.ts`) run on the engine, which this module loads
 * statically, so its graph is the round trip's alone and `qti` never loads it.
 *
 * @module
 */
import { Effect, Path } from "effect";
import { Command } from "effect/cli";
import { databaseNotChecked, exportTo, replaceWith, requireReplaceable } from "#pantry/cli/args.ts";
import { withUploaderAndAuthorApps } from "#pantry/cli/engine.ts";
import { packageNameOf } from "#pantry/import/extract.ts";
import { nameHexOf } from "#pantry/qti/limits.ts";
import { RoundtripDiffers } from "#pantry/cli/errors.ts";
import { emitSuccess, OutputModeOfRun } from "#pantry/cli/output.ts";
import type { OutputMode } from "#pantry/cli/output.ts";
import {
  RoundtripData,
  roundtripDefinition,
  RoundtripEntry,
  RoundtripSummary,
} from "#pantry/cli/roundtrip.ts";
import { asProgram, runMain } from "#pantry/cli/run.ts";
import { uploaderDb } from "#pantry/db/layer.ts";
import { byPath, comparedEntriesOf, compareSource, renderReport } from "#pantry/export/compare.ts";
import type { Report } from "#pantry/export/compare.ts";
import { exportEntries, writePackage } from "#pantry/export/package.ts";
import { admitHeldEntries } from "#pantry/import/admit.ts";
import { importCallsOf, importPackagesThrough } from "#pantry/import/package.ts";
import { boundBy, boundImportCalls, loginSlaOf } from "#pantry/db/deadline.ts";
import { AuthorLogin, UploaderLogin } from "#pantry/db/served.ts";
import { previewPackage } from "#pantry/import/preview.ts";
import { containerRefusalOf } from "#pantry/import/rules.ts";
import { locatePackage, readEntries } from "#pantry/package/read.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";

/**
 * Print how the export of a stored package compares with it, then fail with
 * {@link RoundtripDiffers} where an entry differs.
 *
 * @param mode - The output mode the run resolved.
 * @param compared - The comparison and where it was made.
 * @param compared.exportDir - Where the export was written.
 * @param compared.report - The comparison of every entry.
 * @param compared.stored - The stored package's name.
 * @returns Completes once it is printed. Fails with `RoundtripDiffers` where an entry differs.
 */
const reportRoundtrip = Effect.fnUntraced(function* reportRoundtrip(
  mode: OutputMode,
  compared: { readonly exportDir: string; readonly report: Report; readonly stored: string },
) {
  const { exportDir, report, stored } = compared;
  const differing = report.filter(({ outcome }) => outcome.kind === "differs").length;

  yield* emitSuccess(mode, {
    command: "roundtrip",
    data: { differing, entries: report, export_dir: exportDir, package: stored },
    dataSchema: RoundtripData,
    ok: differing === 0,
    stream: {
      lineSchema: RoundtripEntry,
      lines: report,
      summary: { differing, export_dir: exportDir, package: stored },
      summarySchema: RoundtripSummary,
    },
    text: renderReport(report),
  });

  if (differing > 0) {
    yield* new RoundtripDiffers({ differing, exportDir });
  }
});

/**
 * Import the package in `dir`, export it to `work/export/<name>`, its name's hex, and compare the
 * two, or under `--dry-run` read and check it and say where the export would go
 * ({@link roundtripDefinition} says what each does). The package is read first, before any setting
 * of the database is read; the import then runs through the uploader login's pool and the export
 * through the author login's (`withUploaderAndAuthorApps`).
 */
const handleRoundtrip = Effect.fn("cli.roundtrip")(function* roundtripHandler({
  dir,
  dryRun,
  yes,
  zip,
}: {
  readonly dir: string;
  readonly dryRun: boolean;
  readonly yes: boolean;
  readonly zip: boolean;
}) {
  const mode = yield* OutputModeOfRun;

  const location = yield* locatePackage(dir);
  const source = yield* readEntries(location).pipe(
    Effect.catchTags({
      PackageReadError: (refused) => Effect.fail(containerRefusalOf(refused)),
      PackageTooLarge: (refused) => Effect.fail(containerRefusalOf(refused)),
      ZipRefusal: (refused) => Effect.fail(containerRefusalOf(refused)),
    }),
  );
  /**
   * The package's name, its content's digest, read before any setting of the database: admitted
   * with its media put in a store of its own, in memory, whose digests are the real store's.
   */
  const named = packageNameOf(
    yield* admitHeldEntries(source).pipe(Effect.provide(memoryMediaStore)),
  );
  const path = yield* Path.Path;
  const target = exportTo(path.join("work", "export", nameHexOf(named)), zip);

  const action = yield* requireReplaceable(target.path, yes);

  if (dryRun) {
    const { relations, rows } = yield* previewPackage(location);

    yield* emitSuccess(mode, {
      command: "roundtrip",
      data: {
        database_checked: false,
        dry_run: true,
        export_dir: target.path,
        export_dir_action: action,
        package_dir: dir,
        relations,
        rows,
      },
      dataSchema: RoundtripData,
      ok: true,
      text: `would import ${dir}: ${rows} rows in ${relations} relations, then ${action} ${target.path}; ${databaseNotChecked}`,
    });

    return;
  }

  const { report, stored } = yield* withUploaderAndAuthorApps(
    Effect.gen(function* roundtripOnPool() {
      const pkg = yield* admitHeldEntries(source);
      const db = yield* uploaderDb;
      const [imported] = yield* importPackagesThrough(
        boundImportCalls(importCallsOf(db.workload), boundBy(loginSlaOf(yield* UploaderLogin))),
        [pkg],
      ).pipe(
        Effect.catchTags({
          PackagesRefused: ({ refusal }) => Effect.fail(refusal),
        }),
      );
      const entries = yield* exportEntries(
        imported.package,
        boundBy(loginSlaOf(yield* AuthorLogin)),
      );
      /**
       * A one-document package stores no manifest, its export's is derived from what is stored
       * (design T), so the two manifests are compared by nothing but the package they list: every
       * other entry is held to its source.
       */
      const compared = yield* replaceWith(target, (staged) =>
        Effect.flatMap(writePackage(entries, staged), (written) =>
          compareSource(
            byPath(comparedEntriesOf(pkg.documents.length, source)),
            byPath(comparedEntriesOf(pkg.documents.length, written)),
          ),
        ),
      );

      return { report: compared, stored: nameHexOf(imported.package) };
    }),
  );

  yield* reportRoundtrip(mode, { exportDir: target.path, report, stored });
});

/**
 * The program: `roundtrip`'s definition, named `qti-roundtrip`, with its handler and the command
 * line's global flags, shown as `roundtrip` in what it prints.
 */
export const qtiRoundtrip = asProgram(
  Command.withHandler(roundtripDefinition("qti-roundtrip"), handleRoundtrip),
  "roundtrip",
);

if (import.meta.main) {
  runMain(qtiRoundtrip);
}
