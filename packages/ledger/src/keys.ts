/**
 * The ledger's keys and texts its writers brand their values with, which load no schema: a
 * learner's id, a sitting's key, a scorer's id and any text.
 */
import { contract, Num, pg, str, uuid } from "@bjornpagen/grizzle";
import { named } from "#ledger/laws.ts";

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
const learnerIdBytes = 69;

/**
 * A text of one character or more: a text single's value (`identifier`, `string`, `uri`), since QTI
 * reads the empty string as NULL (information model, isNull), a file's name, since an empty name
 * names no file (plate's `parseLexical`), a learner's id and a scorer's id.
 */
export const someText = named("Nonempty text", str.regex("^.+$", "su"));

/**
 * A learner's id: an opaque text of one byte or more the application assigns, which QTI names
 * nowhere (a candidate is the delivery system's own), of at most {@link learnerIdBytes} UTF-8 bytes.
 * An application's own level states what it is (edullm's Identity level: a Clerk user).
 */
export const LearnerId = named("Learner id", str.bytes(learnerIdBytes, someText));

/**
 * A sitting's key: the opaque key the application assigns the sitting it serves a learner in (its
 * stage), one of the learner's, which every ledger relation of a sitting and of its item sessions
 * holds as `stage` beside the learner (`child`), and which QTI names nowhere. An application keys
 * its own facts of a sitting by this same scalar, so a join of its sittings and the ledger's is one
 * variable: edullm's is its decision's instant, in microseconds since the Unix epoch, a nonnegative
 * bigint; any nonnegative bigint is one.
 */
export const SittingKey = named(
  "Sitting key",
  contract("SittingKey", pg.bigint, (k) => Num.within(k, 0n, 2n ** 63n - 1n)),
);

/**
 * A decision's seed: the version 4 UUID an application's decision draws for a sitting, which every
 * draw the sitting makes keys from (a member's processing seed, a shuffling section's ranks), so
 * the same sitting draws the same at every read.
 */
export const DecisionSeed = named("Decision seed", contract("DecisionSeed", uuid));

/**
 * The most UTF-8 bytes of a scorer's id: the widest id an installation names a person who scores
 * by. edullm's are Clerk user ids, `user_` and at most 64 ASCII letters or digits, 69 bytes.
 *
 * @limitKind derived
 * @owner the QTI ledger
 * @unit UTF-8 bytes
 * @scope every scorer id an assertion or a person's value holds
 * @derivation `user_` (5 bytes) and Clerk's at most 64 ASCII letters or digits, the bound edullm's Clerk user id states
 */
const scorerIdBytes = 69;

/**
 * A scorer's id: the person who scores an external-scored outcome or a rubric group by hand, an
 * opaque text of one byte or more the application assigns, of at most {@link scorerIdBytes} UTF-8
 * bytes. QTI names the human scorer ("a human must score the Item", information model Table 8.21)
 * and no form of their identity; an application's own level states who may score (edullm's admin
 * rule over its Clerk users). A scorer is no learner: {@link LearnerId} is another fact, whatever
 * text the two admit.
 */
export const ScorerId = named("Scorer id", str.bytes(scorerIdBytes, someText));

/**
 * Any text: a value of a text base type (`identifier`, `uri`, a pair's sides, a file's type), or an
 * email, which no law reads. Its pattern admits everything, so grizzle installs it as plain text.
 */
export const anyText = str.regex("^.*$", "su");
