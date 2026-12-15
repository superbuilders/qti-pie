/**
 * `qti-export`, the program that writes an imported package back to files: `export`'s definition
 * (`#pantry/cli/export.ts`) run on the engine, which this module loads statically, so its graph is
 * the export's alone and `qti` never loads it.
 *
 * @module
 */
import { nameHexOf } from "#pantry/qti/limits.ts";
import { Effect } from "effect";
import { Command } from "effect/cli";
import { exportTo, replaceWith, requireReplaceable } from "#pantry/cli/args.ts";
import { requireName, withAuthorApp } from "#pantry/cli/engine.ts";
import { ExportData, exportDefinition, reportExported } from "#pantry/cli/export.ts";
import { emitSuccess, OutputModeOfRun } from "#pantry/cli/output.ts";
import { asProgram, runMain } from "#pantry/cli/run.ts";
import { boundBy, loginSlaOf } from "#pantry/db/deadline.ts";
import { AuthorLogin } from "#pantry/db/served.ts";
import { exportEntries, writePackage } from "#pantry/export/package.ts";

/**
 * Write the package named `name` to `dir`, or under `--dry-run` list what it would write
 * ({@link exportDefinition} says what each does). The exporter runs inside the database's pool
 * (`withAuthorApp`).
 */
const handleExport = Effect.fn("cli.export")(function* exportHandler({
  dir,
  dryRun,
  name,
  yes,
  zip,
}: {
  readonly dir: string;
  readonly dryRun: boolean;
  readonly name: string;
  readonly yes: boolean;
  readonly zip: boolean;
}) {
  const mode = yield* OutputModeOfRun;
  const target = exportTo(dir, zip);

  const named = yield* requireName(name);
  const action = yield* requireReplaceable(target.path, yes);

  if (dryRun) {
    const planned = yield* withAuthorApp(
      Effect.flatMap(AuthorLogin, (login) => exportEntries(named, boundBy(loginSlaOf(login)))),
    );
    const entries = planned.map(({ bytes, path }) => ({ bytes: bytes.byteLength, path }));
    const lines = entries.map(({ bytes, path }) => `  ${path} (${bytes} bytes)`);

    yield* emitSuccess(mode, {
      command: "export",
      data: {
        dry_run: true,
        entries,
        package: nameHexOf(named),
        target: target.path,
        target_action: action,
      },
      dataSchema: ExportData,
      ok: true,
      text: [`would ${action} ${target.path} with ${entries.length} files:`, ...lines].join("\n"),
    });

    return;
  }

  const entries = yield* withAuthorApp(
    Effect.flatMap(AuthorLogin, (login) => exportEntries(named, boundBy(loginSlaOf(login)))),
  );
  const written = yield* replaceWith(target, (staged) => writePackage(entries, staged));

  yield* reportExported(mode, { entries: written, package: nameHexOf(named), target: target.path });
});

/**
 * The program: `export`'s definition, named `qti-export`, with its handler and the command line's
 * global flags, shown as `export` in what it prints.
 */
export const qtiExport = asProgram(
  Command.withHandler(exportDefinition("qti-export"), handleExport),
  "export",
);

if (import.meta.main) {
  runMain(qtiExport);
}
