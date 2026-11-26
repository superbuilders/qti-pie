/**
 * The installation the ledger's work budget measures (`budget/work-budget.db.test.ts`): the result
 * composition, generated from nothing into a scratch folder of its own for each run (`pnpm run
 * budget:generate`) and installed afresh in a lane's work budget database
 * (`#ledger/test/result-database.ts`), both by the work budget's global setup
 * (`budget/install.ts`). It is the budget's alone and never deployed, so nothing commits it.
 */
import { budgetMigrations, budgetSuffix } from "#ledger/test/result-database.ts";
import { resultConfigOf } from "#ledger/test/result-config.ts";

export default resultConfigOf(budgetMigrations, budgetSuffix);
