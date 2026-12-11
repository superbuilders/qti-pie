/**
 * How many processes the ledger's suite runs against the result composition's installation at once,
 * and the connection limit that installation states for each of its logins: its Vitest
 * configuration's workers (`vite.config.ts` `maxWorkers`), the instances of each login's kept pool
 * (`#ledger/test/result-suite.ts` workerPool), each holding one session of each login it opens. A
 * constant of the suite, never the machine's count of processors, since every generated migration
 * states the limit.
 *
 * @module
 */

/**
 * The suite's workers.
 */
export const resultWorkers = 16;

/**
 * The sessions of each login the composition's installation admits at once: one for each worker.
 */
export const resultConnections = resultWorkers;
