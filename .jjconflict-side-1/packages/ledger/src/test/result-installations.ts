/**
 * The installations of the result suite's grizzle configuration (`grizzle.result.config.ts`),
 * which only `grizzle generate`, `check` and `draft-key` import: the result composition and its
 * one login (`#ledger/test/result-level.ts`).
 *
 * @module
 */
import { ResultLevel, ResultSuite } from "#ledger/test/result-level.ts";

/**
 * The configuration's one schema.
 */
export const schemas = [ResultLevel] as const;

/**
 * The configuration's one login.
 */
export const logins = [ResultSuite] as const;
