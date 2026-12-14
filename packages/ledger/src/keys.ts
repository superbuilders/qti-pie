/**
 * The ledger's keys and texts its writers brand their values with, which load no schema: a
 * learner's id, a sitting's key, a scorer's id and any text.
 */
import * as g from "@bjornpagen/grizzle/schema";








import { DecisionSeed, SittingKey } from "./keys.schema.ts"
export * from "./keys.schema.ts"

/**
 * A sitting's key: the opaque key the application assigns the sitting it serves a learner in (its
 * stage), one of the learner's, which every ledger relation of a sitting and of its item sessions
 * holds as `stage` beside the learner (`child`), and which QTI names nowhere. An application keys
 * its own facts of a sitting by this same scalar, so a join of its sittings and the ledger's is one
 * variable: edullm's is its decision's instant, in microseconds since the Unix epoch, a nonnegative
 * bigint; any nonnegative bigint is one.
 */
export const sittingKeyKey = Symbol("SittingKey");



/**
 * A sitting's key as an application states it: edullm's decision's instant, any nonnegative bigint.
 */
export const toSittingKey = (<V>(value: V): V => value);

/**
 * A sitting's key as a value: a bigint minted under the key's contract.
 */
export type SittingKeyValue = g.Marked<bigint, typeof sittingKeyKey>;

/**
 * A decision's seed: the version 4 UUID an application's decision draws for a sitting, which every
 * draw the sitting makes keys from (a member's processing seed, a shuffling section's ranks), so
 * the same sitting draws the same at every read.
 */
export const decisionSeedKey = Symbol("DecisionSeed");



/**
 * A decision's seed as an application draws it: a version 4 UUID in its canonical lowercase text.
 */
export const toDecisionSeed = (<V>(value: V): V => value);


