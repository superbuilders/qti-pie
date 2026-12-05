/**
 * The installations of the result suite's grizzle configuration (`grizzle.result.config.ts`), which
 * only `grizzle generate`, `check` and `draft-key` import: the result composition under the level
 * of the learned child's test, its top level, and their two logins
 * (`#ledger/test/result-level.ts`).
 *
 * @module
 */
import { ResultSuite, SeatedLogin, Seating } from "#ledger/test/result-level.ts";

/**
 * The configuration's one schema, by its top level: the learned child's test's seats over the
 * composition.
 */
export const schemas = [Seating] as const;

/**
 * The configuration's logins: the suite's, and the learned child's test's.
 */
export const logins = [ResultSuite, SeatedLogin] as const;
