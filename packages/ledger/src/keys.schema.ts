import * as g from "@bjornpagen/grizzle/schema"
import { named } from "#ledger/laws.schema.ts"

/**
 * The most UTF-8 bytes of a learner's id: the widest id an installation keys a learner by. edullm's
 * are Clerk user ids, `user_` and at most 64 ASCII letters or digits, 69 bytes.
 *
 * @limitKind derived
 * @owner the QTI ledger
 * @unit UTF-8 bytes
 * @scope every learner id a ledger key holds
 * @derivation `user_` (5 bytes) and Clerk's at most 64 ASCII letters or digits, the bound edullm's Clerk user id states
 * @observed REPRKEY's scan of the real ledger keys: a learner's id's p99.9 32 bytes
 */
export const learnerIdBytes = 69;

/**
 * A text of one character or more: a text single's value (`identifier`, `string`, `uri`), since QTI
 * reads the empty string as NULL (information model, isNull), a file's name, since an empty name
 * names no file (plate's `parseLexical`), a learner's id and a scorer's id.
 */
export const someText = named("Nonempty text", g.str.matching(g.regexDotAll("^.+$")));

/**
 * A learner's id: an opaque text of one byte or more the application assigns, which QTI names
 * nowhere (a candidate is the delivery system's own), of at most {@link learnerIdBytes} UTF-8 bytes.
 * An application's own level states what it is (edullm's Identity level: a Clerk user).
 */
export const LearnerId = named("Learner id", g.str.matchingWithin(g.regexDotAll("^.+$"), learnerIdBytes));

/**
 * A sitting's key, a nonnegative bigint (`SittingKeyValue`, `#ledger/keys.ts`).
 */
export const SittingKey = named(
  "Sitting key",
  g.checkedRefinement("SittingKey", g.int8, (k) => g.between(k, 0n, 2n ** 63n - 1n)),
);

/**
 * A decision's seed: the version 4 UUID an application's decision draws for a sitting, in its
 * canonical lowercase text, which every draw the sitting makes keys from (a member's processing
 * seed, a shuffling section's ranks), so the same sitting draws the same at every read.
 */
export const DecisionSeed = named(
  "Decision seed",
  g.refinement("DecisionSeed", g.uuid),
);

/**
 * Any text: a value of a text base type (`identifier`, `uri`, a pair's sides, a file's type), or an
 * email, which no law reads. Its pattern admits everything, so grizzle installs it as plain text.
 */
export const anyText = g.str.matching(g.regexDotAll("^.*$"));
