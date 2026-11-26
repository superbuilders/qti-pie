/**
 * The installation the result relations' database suites (`src/*.db.test.ts`) run on, generated
 * from nothing into the package's scratch folder for each run (`pnpm run result:generate`) and
 * installed in a lane's result database (`#ledger/test/result-database.ts`), both by the ledger's
 * global setup. It is the suites' alone and never deployed, so nothing commits it.
 */
import { resultMigrations, resultSuffix } from "#ledger/test/result-database.ts";
import { resultConfigOf } from "#ledger/test/result-config.ts";

export default resultConfigOf(resultMigrations, resultSuffix);
