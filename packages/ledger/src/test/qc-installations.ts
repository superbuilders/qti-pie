/**
 * The installations of the read-aloud host's grizzle configuration (`grizzle.qc.config.ts`), which
 * only `grizzle generate`, `check` and `draft-key` import: the host's level over the result
 * composition's delivery level, its top level, and the ledger's publisher, its one login.
 *
 * @module
 */
import { ReadAloudHost } from "#ledger/test/qc-level.ts";
import { ResultPublisher } from "#ledger/test/result-level.ts";

/**
 * The configuration's one schema, by its top level.
 */
export const schemas = [ReadAloudHost] as const;

/**
 * The configuration's one login, the ledger's publisher over the delivery level, the result
 * composition's (`#ledger/publication.ts` publisherOf): a law of the host's level above it refuses
 * its publish as `refused` of kind `above`.
 */
export const logins = [ResultPublisher] as const;
