/**
 * The creation of a database a grizzle installation of qti-pie runs in, the one implementation
 * every creation goes through: pantry's test-file copies (`#pantry/test/file-database.ts`),
 * pantry's `scripts/db.sh create`, which the ledger's result install runs too, the planning
 * budget's install (`#plan-budget/install.ts`) and the ledger's test of the result setup's clear.
 *
 * Grizzle refuses every session in which `pg_plan_advice` is not loaded: a statement's plan is
 * fixed by the advice it was compiled with, and the server holds it to that advice only where the
 * library is loaded. grizzle requires it database-wide or server-wide, never per role. A database's
 * own settings are not copied by `CREATE DATABASE … TEMPLATE`, so each creation sets the library on
 * the database it creates, right after creating it, on the same connection. Setting
 * `session_preload_libraries` is a superuser's, or a role's that holds `SET` on the parameter
 * (`GRANT SET ON PARAMETER session_preload_libraries`).
 *
 * @module
 * @see https://www.postgresql.org/docs/19/runtime-config-client.html#GUC-SESSION-PRELOAD-LIBRARIES
 */

/**
 * The libraries every session of a created database preloads.
 */
export const preloadedLibraries = "pg_plan_advice";

/**
 * The statements that create a database: `CREATE DATABASE` with the caller's clauses, then the
 * libraries its sessions preload ({@link preloadedLibraries}). Each runs on its own, outside any
 * transaction block, since `CREATE DATABASE` refuses one.
 *
 * @param database - The database's name as SQL writes it, quoted where it must be.
 * @param clauses - What follows the name: its owner, template, strategy, encoding and locale.
 * @returns The two statements, in the order they run.
 */
export const createDatabaseStatements = (
  database: string,
  clauses: string,
): readonly [create: string, preload: string] => [
  `CREATE DATABASE ${database} ${clauses}`.trimEnd(),
  `ALTER DATABASE ${database} SET session_preload_libraries = '${preloadedLibraries}'`,
];

if (import.meta.main) {
  const [database = "", clauses = ""] = process.argv.slice(2);
  process.stdout.write(`${createDatabaseStatements(database, clauses).join("\n")}\n`);
}
