/**
 * How many processes pantry's database suite runs against its installation at once, within the
 * installation's connection limits (`#pantry/db/pool.ts` `authorConnections` and
 * `uploaderConnections`, the smaller bounding them): its Vitest
 * configuration's workers (`vitest.database.config.ts` `maxWorkers`), each of which may spawn one
 * child that opens the logins too (`#pantry/test/admission.db.test.ts`), so twice the workers
 * open them at once, `QTI_PIE_PG_PROCESSES` for every one (`#pantry/test/run-database.ts`), each
 * holding its share. A constant of the suite and its installation, never the machine's count of
 * processors, so the committed migrations state no machine.
 *
 * @module
 */
import { authorConnections, Processes, uploaderConnections } from "#pantry/db/pool.ts";

/**
 * The processes that may open a login for each worker: the worker and one child it spawns.
 */
const processesPerWorker = 2;

/**
 * The suite's workers: as many as leave each of them, and the child it may spawn, one session of
 * each login.
 */
export const databaseWorkers = Math.floor(
  Math.min(authorConnections, uploaderConnections) / processesPerWorker,
);

/**
 * The processes that open the installation's logins at once in a run of the suite, its
 * `QTI_PIE_PG_PROCESSES`.
 */
export const databaseProcesses = Processes.make(databaseWorkers * processesPerWorker);
