/**
 * The ledger's keys and texts as their writers hold them: a sitting's key, a scorer's id and any text. A learner's
 * type is the application's own, `ledgerOf`'s `learner`. Each host value is a plain type: grizzle Next brands no host
 * value of a domain here (its generated module states each domain's alias), so the brands and mints v1 gave them are
 * gone, a hard cutover.
 */
import * as gSchema from "@bjornpagen/grizzle/schema";
import { named } from "#ledger/laws.schema.ts"

/**
 * A text of one character or more: a text single's value (`identifier`, `string`, `uri`), since QTI
 * reads the empty string as NULL (information model, isNull), a file's name, since an empty name
 * names no file (plate's `parseLexical`), and a scorer's id.
 */
export const someText = named("Nonempty text", gSchema.str.matching(gSchema.regexDotAll("^.+$")));

/**
 * A sitting's key: the opaque key the application assigns the sitting it serves a learner in (its stage), one of the
 * learner's, which every ledger relation of a sitting and of its item sessions holds as `stage` beside the learner
 * (`child`), and which QTI names nowhere. An application keys its own facts of a sitting by this same scalar, so a
 * join of its sittings and the ledger's is one variable: edullm's is its decision's instant, in microseconds since the
 * Unix epoch, a nonnegative bigint; any nonnegative bigint is one, and a host holds it as a plain `bigint`.
 */
export const SittingKey = named(
  "Sitting key",
  gSchema.checkedRefinement("SittingKey", gSchema.int8, (k) => gSchema.between(k, 0n, 2n ** 63n - 1n)),
);

/**
 * A decision's seed: the version 4 UUID an application's decision draws for a sitting, in its
 * canonical lowercase text, which every draw the sitting makes keys from (a member's processing
 * seed, a shuffling section's ranks), so the same sitting draws the same at every read.
 */
export const DecisionSeed = named(
  "Decision seed",
  gSchema.refinement("DecisionSeed", gSchema.uuid),
);

/**
 * Any text: a value of a text base type (`identifier`, `uri`, a pair's sides, a file's type), or an
 * email, which no law reads. Its pattern admits everything, so grizzle installs it as plain text.
 */
export const anyText = gSchema.str.matching(gSchema.regexDotAll("^.*$"));
