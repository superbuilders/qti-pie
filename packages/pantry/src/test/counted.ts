/**
 * The subjects of pantry's work budgets (`#pantry/import/work.test.ts`), by name: the planning
 * budget's package (`@qti-pie/plan-budget/content.ts`: a manifest, 3 tests and 230 items) read
 * from its entries as the import reads it (`read`, `packageOf`), and its rows built as the import
 * builds them (`rows`, `importRowsOf`). Each subject writes the package to a scratch folder, reads
 * its files into memory and removes the folder before its count begins, so its run touches no file
 * and its count is the reader's own work. The counting process (`#pantry/test/blocks.ts`, crust's
 * `countBlocks`) builds them; Node turns block coverage on before any module loads, so V8 compiles
 * every function a subject runs with block counters. A subject reads no size: the package is the
 * budget's one workload.
 *
 * @module
 */
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { Subjects } from "@qti-pie/crust/test/blocks.ts";
import { choicePackage, writeChoicePackage } from "@qti-pie/plan-budget/content.ts";
import { Effect } from "effect";
import { importRowsOf } from "#pantry/import/program.ts";
import { packageOf } from "#pantry/import/read.ts";
import type { PackageFile } from "#pantry/package/read.ts";
import { manifestPath } from "#pantry/vocab/terms/package.ts";

/**
 * The planning budget's package's entries, in path order: written to a scratch folder under the
 * run's temporary folder, each file read once, the folder removed.
 *
 * @returns The entries, and the folder they were read from, which a refusal would name.
 */
export const budgetEntries = () => {
  const dir = mkdtempSync(path.join(tmpdir(), `${choicePackage}-`));
  try {
    writeChoicePackage(dir);

    const entries = readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => path.relative(dir, path.join(entry.parentPath, entry.name)))
      .toSorted()
      .map((relative): PackageFile => ({
        bytes: readFileSync(path.join(dir, relative)),
        kind: relative === manifestPath ? "manifest" : "file",
        path: relative,
      }));

    return { dir, entries };
  } finally {
    rmSync(dir, { force: true, recursive: true });
  }
};

/**
 * Read the planning budget's package from its entries, as `readPackage` reads it once its entries
 * are read.
 *
 * @param read - Its entries and the folder they were read from.
 * @returns The package; dies on a refusal, which the package's content never meets.
 */
const budgetPackage = ({ dir, entries }: ReturnType<typeof budgetEntries>) =>
  Effect.runSync(Effect.orDie(packageOf(choicePackage, entries, dir)));

/**
 * The subjects' names, the literals the counting process reads its arguments against.
 */
export const subjectNames = ["read", "rows"] as const;

/**
 * The subjects by name: each builds its input, then gives back the one run the counting process
 * counts.
 */
export const subjects = {
  read: () => {
    const read = budgetEntries();

    return () => {
      budgetPackage(read);
    };
  },
  rows: () => {
    const read = budgetPackage(budgetEntries());

    return () => {
      Effect.runSync(importRowsOf(read));
    };
  },
} as const satisfies Subjects<(typeof subjectNames)[number]>;
