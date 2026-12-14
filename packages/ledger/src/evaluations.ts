/**
 * The evaluations the ledger records (`#ledger/evaluations.schema.ts`), and a grader's reply as
 * the ledger holds it on the host.
 *
 * @module
 */
import type { SumValueOf } from "#ledger/scalars.ts";
import type { GraderReply } from "#ledger/evaluations.schema.ts"
export * from "#ledger/evaluations.schema.ts"

/**
 * A grader's reply as the ledger holds it, a `GraderReply` cell's value.
 */
export type GraderReplyValue = SumValueOf<typeof GraderReply.arms>;
