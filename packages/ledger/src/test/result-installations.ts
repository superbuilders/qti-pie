/**
 * The installations of the result suite's grizzle configuration (`grizzle.result.config.ts`), which
 * only `grizzle generate`, `check` and `draft-key` import: the result composition under the level
 * of the learned child's test, its top level, and its four logins: three of
 * `#ledger/test/result-level.ts`, and pantry's uploader.
 *
 * @module
 */
import { UploaderApp } from "@qti-pie/pantry/qti/logins.ts";
import { ResultPublisher, ResultSuite, SeatedLogin, Seating } from "#ledger/test/result-level.ts";

/**
 * The configuration's one schema, by its top level: the learned child's test's seats over the
 * composition.
 */
export const schemas = [Seating] as const;

/**
 * The configuration's logins: the suite's, the publisher's, the learned child's test's, and
 * pantry's uploader, which the publisher's suite (`#ledger/publisher.db.test.ts`) holds refused
 * where the ledger is installed.
 */
export const logins = [ResultSuite, ResultPublisher, SeatedLogin, UploaderApp] as const;
