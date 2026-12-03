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
 * How a database is made: its owner where the caller names one, the template it is copied from, and
 * the copy's strategy where the caller names one.
 */
export interface Creation {
  readonly owner?: string;
  readonly strategy?: "FILE_COPY" | "WAL_LOG";
  readonly template: string;
}

/**
 * The statements that create a database: `CREATE DATABASE` under builtin C.UTF-8 (grizzle assumes
 * every installation's database is builtin C.UTF-8, and checks it nowhere), then the libraries its
 * sessions preload ({@link preloadedLibraries}). Each runs on its own, outside any transaction
 * block, since `CREATE DATABASE` refuses one. A copy of a template made here carries the template's
 * locale, which is this one.
 *
 * @param database - The database's name as SQL writes it, quoted where it must be.
 * @param creation - Its owner, template and strategy, each as SQL writes it.
 * @returns The two statements, in the order they run.
 */
export const createDatabaseStatements = (
  database: string,
  { owner, strategy, template }: Creation,
): readonly [create: string, preload: string] => [
  [
    `CREATE DATABASE ${database}`,
    ...(owner === undefined ? [] : [`OWNER ${owner}`]),
    "LOCALE_PROVIDER builtin LOCALE 'C.UTF-8' ENCODING UTF8",
    `TEMPLATE ${template}`,
    ...(strategy === undefined ? [] : [`STRATEGY ${strategy}`]),
  ].join(" "),
  `ALTER DATABASE ${database} SET session_preload_libraries = '${preloadedLibraries}'`,
];

if (import.meta.main) {
  const [database = "", owner = "", template = ""] = process.argv.slice(2);
  process.stdout.write(`${createDatabaseStatements(database, { owner, template }).join("\n")}\n`);
}
