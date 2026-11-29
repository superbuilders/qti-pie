/**
 * Dated TimeBack fallback `choice-identity-per-interaction` (docs/spec-readings.md, reading
 * `dated-timeback-fallbacks`): on TimeBack's entry alone, a choice's identifier is its class's
 * alone within the interaction that holds it, where QTI 3.0.1 makes it the document's (reading
 * `choice-identifier-scope`). TimeBack's store holds items whose interactions repeat one another's
 * choice identifiers (`option_0`..`option_3` in each of five Inline Choice interactions), and its
 * players post those identifiers, each under its own interaction's response; the old service
 * (beyond-qti-2 0f3d7b96) bound each response to its own declaration and never compared choices
 * across interactions. Renaming them would change what the players post, so the item is read as
 * written: each interaction's choices are told apart from one another, and admission already
 * judges a response against its own interaction's choices. Two choices of one class in ONE
 * interaction still share no identifier, and choices no interaction holds keep the document's
 * scope. It goes with the other dated fallbacks, by `removeLegacyMaximumBy`.
 *
 * @module
 */
import type { ChoiceScope } from "#processing/compile/body.ts";

/**
 * The scope of a choice's identifier on TimeBack's entry: the nearest interaction holding it, or
 * the document where none does.
 *
 * @param body - The item's body.
 * @param interaction - The nearest interaction holding the choice, if any.
 * @returns That interaction, or the body (the document).
 */
export const timeBackChoiceScope: ChoiceScope = (body, interaction) => interaction ?? body;
