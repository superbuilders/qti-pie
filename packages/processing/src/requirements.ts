/**
 * What a whole answer of each of an item's responses needs (`Requirement`,
 * `#processing/completion.ts`), derived from the interaction that binds it, as QTI 3.0.1 states it:
 *
 * - Each `min-*` it states, and at least one value (`min-choices`, `min-associations`, `min-strings`,
 *   each choice's `match-min`, each gap's `required`);
 * - Every part it presents to be filled, as many as the interaction can hold (its `max-associations`,
 *   the other side's `match-max`): a table's every row (a Match presented as `qti-match-tabular`),
 *   a Gap Match's every gap (a gap holds one choice) but where it offers one choice alone (a
 *   marking task: its gaps are where to mark, not blanks to fill); an Order's or a Graphic Order's
 *   every choice where no `min-choices` lowers it (QTI's own default).
 * - A Match presented as cards to place whose every target holds one card: every target, as a gap
 *   (each a slot the presentation asks to fill), as far as the cards can fill them.
 *
 * Any other Match of cards to place, and a Graphic Gap Match (images to place on areas), have no
 * part of their own: a card left out may be the answer (a decoy, or a card that belongs nowhere),
 * and a target or an area left empty may be too, so only their `min-*` and `match-min` hold. A
 * part is what the presentation itself asks to be filled, never what the key happens to fill: the
 * key never reaches a page.
 *
 * An End Attempt binds no answer, and a Media interaction's play count is no answer a candidate
 * gives, so neither has a requirement. An interaction is read as presented whatever gates its
 * content: a page counts what it may show.
 *
 * @module
 */
import type { Interaction } from "#processing/compile/body.ts";
import type { Member, Need, Requirement } from "#processing/completion.ts";

/**
 * At least one, as a number: a whole answer is never no value.
 *
 * @param least - A `min-*`.
 * @returns It, but 1 where it is 0.
 */
const oneOrMore = (least: bigint): number => Math.max(1, Number(least));

/**
 * How many associations a side can take: unbounded (`Number.POSITIVE_INFINITY`) where any of its
 * choices is (`match-max` 0, or none written), else the sum of their `match-max`.
 *
 * @param choices - The side's choices.
 * @returns Its capacity.
 */
const capacityOf = (choices: readonly { readonly matchMax: bigint | undefined }[]): number =>
  choices.reduce(
    (total, { matchMax }) =>
      matchMax === undefined || matchMax === 0n
        ? Number.POSITIVE_INFINITY
        : total + Number(matchMax),
    0,
  );

/**
 * An interaction's `max-associations` as a bound: 0 is unbounded.
 *
 * @param most - `max-associations`.
 * @returns The bound.
 */
const boundOf = (most: bigint): number => (most === 0n ? Number.POSITIVE_INFINITY : Number(most));

/**
 * The `uses` needs of the choices that state a `match-min` above 0.
 *
 * @param choices - The choices.
 * @param member - Where a pair names them.
 * @returns The needs.
 */
const matchMinNeeds = (
  choices: readonly { readonly identifier: string; readonly matchMin: bigint }[],
  member: Member,
): readonly Need[] =>
  choices
    .filter(({ matchMin }) => matchMin > 0n)
    .map(({ identifier, matchMin }) => ({
      atLeast: Number(matchMin),
      choice: identifier,
      kind: "uses" as const,
      member,
    }));

/**
 * The needs of a pairing interaction whose second members are its parts: at least
 * `min-associations` (one) pairs, every part covered as far as the interaction can hold them, and
 * each `match-min`.
 *
 * @param minAssociations - Its `min-associations`.
 * @param parts - The parts every whole answer covers.
 * @param member - Where a pair names a part.
 * @param held - How many parts it can cover at most.
 * @param choiceNeeds - Its choices' `match-min` and `required` needs.
 * @returns The needs.
 */
const pairingNeeds = (
  minAssociations: bigint,
  parts: readonly string[],
  member: Member,
  held: number,
  choiceNeeds: readonly Need[],
): Requirement["needs"] => [
  { atLeast: oneOrMore(minAssociations), kind: "values" },
  { among: parts, atLeast: Math.min(parts.length, held), kind: "cover", member },
  ...choiceNeeds,
];

/**
 * What a whole answer of an interaction's response needs, or none for an interaction that takes no
 * answer (End Attempt, Media).
 *
 * @param interaction - The interaction.
 * @returns Its needs.
 */
const needsOf = (interaction: Interaction): Requirement["needs"] | undefined => {
  switch (interaction.kind) {
    case "end-attempt":
    case "media":
      return undefined;
    case "choice":
    case "hotspot":
    case "hottext":
    case "inline-choice":
    case "position-object":
    case "select-point":
      return [{ atLeast: oneOrMore(interaction.minChoices), kind: "values" }];
    case "text-entry":
    case "slider":
    case "portable-custom":
      return [{ atLeast: 1, kind: "values" }];
    case "extended-text":
      return [{ atLeast: oneOrMore(interaction.minStrings), kind: "values" }];
    case "order":
      return [
        {
          atLeast: oneOrMore(interaction.minChoices ?? BigInt(interaction.choices.length)),
          kind: "values",
        },
      ];
    case "graphic-order":
      return [
        {
          atLeast: oneOrMore(interaction.minChoices ?? BigInt(interaction.areas.length)),
          kind: "values",
        },
      ];
    case "associate":
      return [
        { atLeast: oneOrMore(interaction.minAssociations), kind: "values" },
        ...matchMinNeeds(interaction.choices, "either"),
      ];
    case "graphic-associate":
      return [
        { atLeast: oneOrMore(interaction.minAssociations), kind: "values" },
        ...matchMinNeeds(interaction.areas, "either"),
      ];
    case "match": {
      const choiceNeeds = [
        ...matchMinNeeds(interaction.sources, "first"),
        ...matchMinNeeds(interaction.targets, "second"),
      ];
      return interaction.tabular
        ? pairingNeeds(
            interaction.minAssociations,
            interaction.sources.map(({ identifier }) => identifier),
            "first",
            Math.min(boundOf(interaction.maxAssociations), capacityOf(interaction.targets)),
            choiceNeeds,
          )
        : interaction.targets.length > 0 &&
            interaction.targets.every(({ matchMax }) => matchMax === 1n)
          ? pairingNeeds(
              interaction.minAssociations,
              interaction.targets.map(({ identifier }) => identifier),
              "second",
              Math.min(boundOf(interaction.maxAssociations), capacityOf(interaction.sources)),
              choiceNeeds,
            )
          : [{ atLeast: oneOrMore(interaction.minAssociations), kind: "values" }, ...choiceNeeds];
    }
    case "gap-match": {
      const choiceNeeds = [
        ...matchMinNeeds(interaction.sources, "first"),
        ...interaction.gaps
          .filter(({ required }) => required)
          .map(({ identifier }) => ({
            atLeast: 1,
            choice: identifier,
            kind: "uses" as const,
            member: "second" as const,
          })),
      ];
      return interaction.sources.length === 1
        ? [{ atLeast: oneOrMore(interaction.minAssociations), kind: "values" }, ...choiceNeeds]
        : pairingNeeds(
            interaction.minAssociations,
            interaction.gaps.map(({ identifier }) => identifier),
            "second",
            Math.min(boundOf(interaction.maxAssociations), capacityOf(interaction.sources)),
            choiceNeeds,
          );
    }
    case "graphic-gap-match":
      return [
        { atLeast: oneOrMore(interaction.minAssociations), kind: "values" },
        ...matchMinNeeds(interaction.choices, "first"),
        ...matchMinNeeds(interaction.areas, "second"),
      ];
  }
};

/**
 * What a whole answer of each response an item's interactions bind needs, in the interactions'
 * document order: one requirement per interaction that takes an answer.
 *
 * @param interactions - The item's interactions (`CompiledItem.interactions`).
 * @returns Their requirements.
 */
export const requirementsOf = (interactions: readonly Interaction[]): readonly Requirement[] =>
  interactions.flatMap((interaction) => {
    const needs = needsOf(interaction);
    return needs === undefined ? [] : [{ needs, response: interaction.response }];
  });
