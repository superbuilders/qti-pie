/**
 * The result composition's two installations, each generated from nothing into the package's
 * scratch folder for each run, since the composition is the ledger's tests' alone and never
 * deployed, and installed in a database of its own whose name is its lane's lease's with a suffix
 * after it, so each lane's installations are its own and their names are derived from the lease,
 * never chosen: the result suite's (`grizzle.result.config.ts`, {@link resultSuffix}), and the work
 * budget's (`grizzle.budget.config.ts`, {@link budgetSuffix}), which the gate runs beside the
 * ledger's suites in the same tree, so neither's generation removes the folder the other installs
 * from.
 *
 * @module
 */
import path from "node:path";

/**
 * The result composition's migrations, one `_init` generated from nothing into the package's
 * git-ignored `work/` (`pnpm run result:generate`, which the ledger's global setup runs).
 */
export const resultMigrations = path.join(
  import.meta.dirname,
  "..",
  "..",
  "work",
  "result-migrations",
);

/**
 * What follows a lease's name in its result database's name.
 */
export const resultSuffix = "_r";

/**
 * The work budget's migrations (`budget/work-budget.db.test.ts`), one `_init` generated from
 * nothing into the package's git-ignored `work/` (`pnpm run budget:generate`, which the work
 * budget's global setup runs).
 */
export const budgetMigrations = path.join(
  import.meta.dirname,
  "..",
  "..",
  "work",
  "budget-migrations",
);

/**
 * What follows a lease's name in its work budget database's name.
 */
export const budgetSuffix = "_w";

/**
 * The result database of a lane's lease: the lease's name, then {@link resultSuffix}.
 *
 * @param lease - The lease, pantry's `QTI_PIE_PG_DATABASE`.
 * @returns The result database's name, which is also its installation's role prefix.
 */
export const resultDatabaseOf = (lease: string): string => `${lease}${resultSuffix}`;

/**
 * The lane's settings pointed at a database of its lease's: pantry's `QTI_PIE_PG_DATABASE`, the
 * lease's name with `suffix` after it, and its `QTI_PIE_PG_SECRETS`, the folder of its logins'
 * password files, the lease's folder with `suffix` after its name, as the database's name follows
 * the lease's. Each database's logins keep their passwords in a folder of their own, so
 * `scripts/db.sh drop` of one, which removes its `QTI_PIE_PG_SECRETS`, reaches no file of
 * another's: the lease's owner password, its logins' passwords and its media store stay. Where a
 * password command gives every password, no folder is named, for the suffixed database either.
 *
 * @param suffix - What follows the lease's name.
 * @returns The settings of the lane's `process.env` and lease, the suffixed database's in place of
 *   the lease's.
 */
const suffixedSettingsOf =
  (suffix: string) =>
  (environment: NodeJS.ProcessEnv, lease: string): NodeJS.ProcessEnv => {
    const secrets = environment["QTI_PIE_PG_SECRETS"];
    const database = { ...environment, QTI_PIE_PG_DATABASE: `${lease}${suffix}` };

    return secrets === undefined
      ? database
      : {
          ...database,
          QTI_PIE_PG_SECRETS: path.join(
            path.dirname(secrets),
            `${path.basename(secrets)}${suffix}`,
          ),
        };
  };

/**
 * The lane's settings pointed at its lease's result database ({@link resultDatabaseOf}).
 */
export const resultSettingsOf = suffixedSettingsOf(resultSuffix);

/**
 * The lane's settings pointed at its lease's work budget database, the lease's name with
 * {@link budgetSuffix} after it, which the work budget installs afresh for each run.
 */
export const budgetSettingsOf = suffixedSettingsOf(budgetSuffix);
