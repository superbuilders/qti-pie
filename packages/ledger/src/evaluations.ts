import * as g from "@bjornpagen/grizzle/schema";













/**
 * A grader's reply as the ledger holds it, a `GraderReply` cell's value.
 */
import { GraderReply } from "./evaluations.schema.ts"
export * from "./evaluations.schema.ts"

export type GraderReplyValue = g.VariantValueOf<typeof GraderReply.arms>;
