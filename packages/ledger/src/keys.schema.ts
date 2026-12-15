import * as gSchema from "@bjornpagen/grizzle/schema";
import { named } from "#ledger/laws.schema.ts"

/**
 * A text of one character or more: a text single's value (`identifier`, `string`, `uri`), since QTI
 * reads the empty string as NULL (information model, isNull), a file's name, since an empty name
 * names no file (plate's `parseLexical`), and a scorer's id.
 */
export const someText = named("Nonempty text", gSchema.str.matching(gSchema.regexDotAll("^.+$")));

/**
 * A sitting's key, a nonnegative bigint (`SittingKeyValue`, `#ledger/keys.ts`).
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
