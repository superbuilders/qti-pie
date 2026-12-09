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
 * Run as a command (`node src/database.ts <database> <owner> <template>`, as pantry's
 * `scripts/db.sh create` runs it), it writes the two statements, one per line, for a database, its
 * owner and its template, each as SQL writes it. Its command line is read once: three arguments,
 * none empty. Any other is refused ({@link UsageRefused}), its message written to standard error,
 * the exit code 2, and no statement written.
 *
 * @module
 * @see https://www.postgresql.org/docs/19/runtime-config-client.html#GUC-SESSION-PRELOAD-LIBRARIES
 */
import { Array as Arr, Option, Result, Schema } from "effect";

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

/**
 * What repairs each way the command line is refused.
 */
const usageRepairs = {
  count:
    "Name the database, its owner and its template: node src/database.ts <database> <owner> <template>.",
  empty: "Name each of the database, its owner and its template by a non-empty name.",
} as const;

/**
 * The command line refused: not three arguments (`count`), or one of them empty (`empty`).
 */
class UsageRefused extends Schema.TaggedError<UsageRefused>()("UsageRefused", {
  detail: Schema.String,
  rule: Schema.Literals(["count", "empty"]),
}) {
  /**
   * What the command takes, what it was given, and the repair.
   */
  override get message(): string {
    return `database.ts takes three arguments, the database, its owner and its template, each as SQL writes it, and ${this.detail}. ${usageRepairs[this.rule]}`;
  }
}

/**
 * The command's three arguments.
 */
const Arguments = Schema.Tuple([Schema.String, Schema.String, Schema.String]);

/**
 * The statements the command writes, read once from its arguments.
 *
 * @param argv - The arguments after the script.
 * @returns The statements; refused where there are not three arguments, or one is empty.
 */
const statementsOf = (
  argv: readonly string[],
): Result.Result<readonly [create: string, preload: string], UsageRefused> =>
  Option.match(Schema.decodeUnknownOption(Arguments)(argv), {
    onNone: () =>
      Result.fail(new UsageRefused({ detail: `${String(argv.length)} were given`, rule: "count" })),
    onSome: ([database, owner, template]) =>
      Arr.contains([database, owner, template], "")
        ? Result.fail(new UsageRefused({ detail: "one given is empty", rule: "empty" }))
        : Result.succeed(createDatabaseStatements(database, { owner, template })),
  });

if (import.meta.main) {
  Result.match(statementsOf(process.argv.slice(2)), {
    onFailure: (refused) => {
      process.stderr.write(`${refused.message}\n`);
      process.exitCode = 2;
    },
    onSuccess: (statements) => {
      process.stdout.write(`${statements.join("\n")}\n`);
    },
  });
}
