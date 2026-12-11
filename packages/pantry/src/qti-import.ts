/**
 * `qti-import`, the program that imports a QTI package into the database: `import`'s definition
 * (`#pantry/cli/import.ts`) run on the engine, which this module loads statically, so its graph is
 * the import's alone and `qti` never loads it.
 *
 * @module
 */
import { Effect } from "effect";
import { Command } from "effect/cli";
import { databaseNotChecked } from "#pantry/cli/args.ts";
import { requireName, withUploaderApp } from "#pantry/cli/engine.ts";
import { ImportData, importDefinition, reportImported } from "#pantry/cli/import.ts";
import { emitSuccess, OutputModeOfRun } from "#pantry/cli/output.ts";
import { asProgram, runMain } from "#pantry/cli/run.ts";
import { uploaderDb } from "#pantry/db/layer.ts";
import { admitHeldEntries } from "#pantry/import/admit.ts";
import { containerRefusalOf } from "#pantry/import/rules.ts";
import { importCallsOf, importPackagesThrough } from "#pantry/import/package.ts";
import { boundBy, boundImportCalls, loginSlaOf } from "#pantry/db/deadline.ts";
import { UploaderLogin } from "#pantry/db/served.ts";
import { previewPackage } from "#pantry/import/preview.ts";
import { locatePackage, readEntries } from "#pantry/package/read.ts";

/**
 * Import the package in `dir` under `name`, or under `--dry-run` read and check it and print how
 * much it holds ({@link importDefinition} says what each does). The package is read first, before
 * any setting of the database is read, so a package the reader refuses is refused as itself; the
 * importer then runs inside the uploader login's pool (`withUploaderApp`).
 */
const handleImport = Effect.fn("cli.import")(function* importHandler({
  dir,
  dryRun,
  name,
}: {
  readonly dir: string;
  readonly dryRun: boolean;
  readonly name: string;
}) {
  const mode = yield* OutputModeOfRun;

  const location = yield* locatePackage(dir);
  const named = yield* requireName(name);

  if (dryRun) {
    const { relations, rows } = yield* previewPackage(location, named);

    yield* emitSuccess(mode, {
      command: "import",
      data: { database_checked: false, dry_run: true, package_dir: dir, relations, rows },
      dataSchema: ImportData,
      ok: true,
      text: `would import ${dir}: ${rows} rows in ${relations} relations; ${databaseNotChecked}`,
    });

    return;
  }

  const held = yield* readEntries(location).pipe(
    Effect.catchTags({
      PackageReadError: (refused) => Effect.fail(containerRefusalOf(refused)),
      PackageTooLarge: (refused) => Effect.fail(containerRefusalOf(refused)),
      ZipRefusal: (refused) => Effect.fail(containerRefusalOf(refused)),
    }),
  );
  const [stored] = yield* withUploaderApp(
    Effect.gen(function* importOnPool() {
      const pkg = yield* admitHeldEntries(held, named);
      const db = yield* uploaderDb;

      return yield* importPackagesThrough(
        boundImportCalls(importCallsOf(db.workload), boundBy(loginSlaOf(yield* UploaderLogin))),
        [pkg],
      ).pipe(
        Effect.catchTags({
          PackagesRefused: ({ refusal }) => Effect.fail(refusal),
          RepeatedPackageNames: (repeated) => Effect.die(repeated),
        }),
      );
    }),
  );

  yield* reportImported(mode, stored);
});

/**
 * The program: `import`'s definition, named `qti-import`, with its handler and the command line's
 * global flags, shown as `import` in what it prints.
 */
export const qtiImport = asProgram(
  Command.withHandler(importDefinition("qti-import"), handleImport),
  "import",
);

if (import.meta.main) {
  runMain(qtiImport);
}
