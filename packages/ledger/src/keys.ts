/**
 * The ledger's keys and texts as their writers hold them, which load no schema: a sitting's key, a
 * scorer's id and any text. A learner's type is the application's own, `ledgerOf`'s `learner`. Each
 * host value is a plain type: grizzle Next brands no host value of a domain here (its generated
 * module states each domain's alias), so the brands and mints v1 gave them are gone, a hard cutover.
 */
export * from "#ledger/keys.schema.ts"

/**
 * A sitting's key: the opaque key the application assigns the sitting it serves a learner in (its
 * stage), one of the learner's, which every ledger relation of a sitting and of its item sessions
 * holds as `stage` beside the learner (`child`), and which QTI names nowhere. An application keys
 * its own facts of a sitting by this same scalar, so a join of its sittings and the ledger's is one
 * variable: edullm's is its decision's instant, in microseconds since the Unix epoch, a nonnegative
 * bigint; any nonnegative bigint is one.
 */
export type SittingKeyValue = bigint;
