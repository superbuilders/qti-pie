/**
 * The order each shuffled interaction of an item presents its choices in, by the response it
 * binds ({@link choiceSequences}): what a CAT 1.0 results report sends as a response variable's
 * `choiceSequence` (IM §7.1.12.4, "When shuffling is in effect, the sequence of choices should be
 * reported as a sequence of choice identifiers"; reading `cat-maximal-report`).
 *
 * A render presents a shuffled interaction's choices in `presentedOrder`'s order
 * (`#plate/shuffle.ts`) under the served item's shuffle seed, and the sequence is that order, from
 * the functions the renders present by: Choice, Inline Choice, Order and Associate (`presented` in
 * `#plate/interactions/choice.ts`), Gap Match's choices (`#plate/interactions/gap-match.ts`), and
 * Match's two sets, its sources then its targets, document order (`#plate/interactions/match.ts`).
 * No other interaction shuffles: the information model gives Graphic Gap Match, Hottext and the
 * graphic interactions no `shuffle`.
 *
 * @module
 */
import { presented as choicesPresented } from "#plate/interactions/choice.ts";
import { presented as gapChoicesPresented } from "#plate/interactions/gap-match.ts";
import { presented as setPresented } from "#plate/interactions/match.ts";
import { interactionsIn } from "#plate/model/interactions.ts";
import type { Interaction } from "#plate/model/item.ts";
import type { ShuffleSeed } from "#plate/seed.ts";
import type { Accepted } from "#plate/validate/verdict.ts";

/**
 * The identifiers of choices in the order a render presents them, where their interaction
 * shuffles.
 *
 * @param shuffles The interaction's `shuffle`.
 * @param presented Its choices in presented order.
 * @returns Their identifiers, none where it does not shuffle.
 */
const identifiersOf = (
  shuffles: boolean,
  presented: () => readonly { readonly identifier: string }[],
): readonly string[] | undefined =>
  shuffles ? presented().map(({ identifier }) => identifier) : undefined;

/**
 * The identifiers of an interaction's choices in the order a render presents them, where the
 * interaction shuffles: one set's, or a Match's sources then its targets.
 *
 * @param interaction The interaction.
 * @param seed The served item's shuffle seed.
 * @returns The identifiers, none for an interaction that does not shuffle.
 */
const sequenceOf = (interaction: Interaction, seed: ShuffleSeed): readonly string[] | undefined => {
  switch (interaction.kind) {
    case "associate": {
      return identifiersOf(interaction.shuffle, () => choicesPresented(interaction, seed));
    }
    case "choice": {
      return identifiersOf(interaction.shuffle, () => choicesPresented(interaction, seed));
    }
    case "inline-choice": {
      return identifiersOf(interaction.shuffle, () => choicesPresented(interaction, seed));
    }
    case "order": {
      return identifiersOf(interaction.shuffle, () => choicesPresented(interaction, seed));
    }
    case "gap-match": {
      return identifiersOf(interaction.shuffle, () => gapChoicesPresented(interaction, seed));
    }
    case "match": {
      return identifiersOf(interaction.shuffle, () => [
        ...setPresented(interaction, { choices: interaction.sources, name: "sources" }, seed),
        ...setPresented(interaction, { choices: interaction.targets, name: "targets" }, seed),
      ]);
    }
    case "end-attempt":
    case "extended-text":
    case "graphic-associate":
    case "graphic-gap-match":
    case "graphic-order":
    case "hotspot":
    case "hottext":
    case "media":
    case "portable-custom":
    case "position-object":
    case "select-point":
    case "slider":
    case "text-entry":
    case "upload": {
      return undefined;
    }
  }
};

/**
 * Give the choice sequence of each response an item's shuffled interaction binds: the identifiers
 * of its choices in the order the item renders them under `seed`, each fixed choice at its
 * document position, a Match's sources then its targets. A response is the first interaction's
 * that binds it, in document order, as the page's (`shownResponses`); a response whose
 * interaction does not shuffle has none.
 *
 * @example
 *   choiceSequences(accepted, shuffleSeed(decision.seed, { identifier: "q1", package: "pilot" }));
 *   // Map { "RESPONSE" => ["C", "A", "B"] }
 *
 * @param accepted The item, as `openAdmitted` accepted it.
 * @param seed The served item's shuffle seed (`shuffleSeed`).
 * @returns The sequences, by response identifier.
 */
export const choiceSequences = (
  accepted: Accepted,
  seed: ShuffleSeed,
): ReadonlyMap<string, readonly string[]> => {
  const bound = new Set<string>();
  const sequences = new Map<string, readonly string[]>();
  for (const interaction of interactionsIn(accepted.item.body)) {
    if (bound.has(interaction.response)) {
      continue;
    }

    bound.add(interaction.response);
    const sequence = sequenceOf(interaction, seed);
    if (sequence !== undefined) {
      sequences.set(interaction.response, sequence);
    }
  }

  return sequences;
};
