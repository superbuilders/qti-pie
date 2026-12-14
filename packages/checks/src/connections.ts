/**
 * The sessions of each of its logins the checks installation admits at once: its command line, one
 * process whose calls on either login run one after another, so one session of each, 1 x 1. Its
 * test suite opens the logins from one file (`#checks/load.db.test.ts`), one process.
 *
 * @module
 */

/**
 * Each login's connection limit, and the pool of the one process that opens it.
 */
export const checksConnections = 1;
