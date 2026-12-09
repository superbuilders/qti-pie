/**
 * The ledger's test installations, the result suite's (`grizzle.result.config.ts`) and the
 * read-aloud host's (`grizzle.qc.config.ts`): each one's migrations, generated from nothing into
 * the package's scratch folder for each run, since each is its suites' alone and never deployed,
 * and the database a run installs them in, the run's database's name with the installation's
 * suffix after it ({@link resultSuffix}, {@link qcSuffix}), so each run's installation is its own
 * and its name is derived from the run's, never chosen.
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
 * What follows a database's name in its result database's name.
 */
export const resultSuffix = "_r";

/**
 * The result database of a run's database: its name, then {@link resultSuffix}.
 *
 * @param run - The run's database, pantry's `QTI_PIE_PG_DATABASE`.
 * @returns The result database's name, which is also its installation's role prefix.
 */
export const resultDatabaseOf = (run: string): string => `${run}${resultSuffix}`;

/**
 * The run's settings pointed at one of its test installations' databases: pantry's
 * `QTI_PIE_PG_DATABASE`, the run's database's name with `suffix` after it, and its
 * `QTI_PIE_PG_SECRETS`, the folder of its logins' password files, the run's folder with `suffix`
 * after its name, as the database's name follows the run's. Each database's logins keep their
 * passwords in a folder of their own, so `scripts/db.sh drop` of one, which removes its
 * `QTI_PIE_PG_SECRETS`, reaches no file of another's: the run's owner password, its logins'
 * passwords and its media store stay. Where a password command gives every password, no folder is
 * named, for this database either.
 *
 * @param environment - The run's settings, `process.env`.
 * @param run - The run's database, pantry's `QTI_PIE_PG_DATABASE`.
 * @param suffix - What follows the run's database's name in the database's name.
 * @returns The run's settings, the database's in place of the run's.
 */
const suffixedSettingsOf = (
  environment: NodeJS.ProcessEnv,
  run: string,
  suffix: string,
): NodeJS.ProcessEnv => {
  const secrets = environment["QTI_PIE_PG_SECRETS"];
  const database = { ...environment, QTI_PIE_PG_DATABASE: `${run}${suffix}` };

  return secrets === undefined
    ? database
    : {
        ...database,
        QTI_PIE_PG_SECRETS: path.join(path.dirname(secrets), `${path.basename(secrets)}${suffix}`),
      };
};

/**
 * The run's settings pointed at its result database, the {@link resultDatabaseOf}, its logins'
 * passwords in the run's folder with {@link resultSuffix} after its name.
 *
 * @param environment - The run's settings, `process.env`.
 * @param run - The run's database, pantry's `QTI_PIE_PG_DATABASE`.
 * @returns The run's settings, the result database's in place of the run's.
 */
export const resultSettingsOf = (environment: NodeJS.ProcessEnv, run: string) =>
  suffixedSettingsOf(environment, run, resultSuffix);

/**
 * The read-aloud host's installation (`grizzle.qc.config.ts`): its migrations, generated from
 * nothing into the package's git-ignored `work/` for each run (`pnpm run qc:generate`, which the
 * ledger's global setup runs), as the result composition's are.
 */
export const qcMigrations = path.join(import.meta.dirname, "..", "..", "work", "qc-migrations");

/**
 * What follows a run's database's name in its read-aloud host's database's name: as long as
 * {@link resultSuffix}, so the host's roles fit the same prefix.
 */
export const qcSuffix = "_q";

/**
 * The read-aloud host's database of a run's database: its name, then {@link qcSuffix}.
 *
 * @param run - The run's database, pantry's `QTI_PIE_PG_DATABASE`.
 * @returns The host database's name, which is also its installation's role prefix.
 */
export const qcDatabaseOf = (run: string): string => `${run}${qcSuffix}`;

/**
 * The run's settings pointed at its read-aloud host database, the {@link qcDatabaseOf}, its
 * logins' passwords in the run's folder with {@link qcSuffix} after its name.
 *
 * @param environment - The run's settings, `process.env`.
 * @param run - The run's database, pantry's `QTI_PIE_PG_DATABASE`.
 * @returns The run's settings, the host database's in place of the run's.
 */
export const qcSettingsOf = (environment: NodeJS.ProcessEnv, run: string) =>
  suffixedSettingsOf(environment, run, qcSuffix);
