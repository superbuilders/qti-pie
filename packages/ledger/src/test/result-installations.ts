/**
 * The installations of the result suite's grizzle configuration (`grizzle.result.config.ts`), which
 * only `grizzle generate`, `check` and `draft-key` import: the result composition under the learned
 * child's witness level, its top level, and their two logins (`#ledger/test/result-level.ts`).
 *
 * @module
 */
import { ResultSuite, SeatWitness, Seating } from "#ledger/test/result-level.ts";

/**
 * The configuration's one schema, by its top level: the witness's seats over the composition.
 */
export const schemas = [Seating] as const;

/**
 * The configuration's logins: the suite's, and the learned child's witness's.
 */
export const logins = [ResultSuite, SeatWitness] as const;
