/**
 * The work budget's statement bound (`@qti-pie/plan-budget/statements.ts`): the
 * `pg_stat_statements.max` a cluster that measures the work budget starts with, read from the
 * composition `budget:generate` drafted, printed alone on stdout, and its parts on stderr. The
 * setup (`budget/install.ts`) refuses a cluster below it.
 *
 * @module
 */
import path from "node:path";
import { statementBoundOf } from "@qti-pie/plan-budget/statements.ts";
import { budgetMigrations } from "#ledger/test/result-database.ts";

const bound = statementBoundOf(path.join(budgetMigrations, "qti"), "result_suite");

process.stderr.write(
  `the runtime's ${String(bound.runtime)}, the largest program's ${String(bound.program)}, the functions' ${String(bound.functions)}, ${String(bound.foreignKeys)} foreign keys' referential queries\n`,
);

process.stdout.write(`${String(bound.total)}\n`);
