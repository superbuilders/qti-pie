/**
 * The parts of a document's body that may hold read-aloud's control, each where the server
 * shell's body walk (`#plate/ui/item/content.tsx`) stands it, in the body's order: the references
 * `planOf` in `#plate/read-aloud/placement.ts` places the document's said sentences at. Pure: it
 * reads the redacted body through what the walk reaches of it (`#plate/ui/item/reach.ts`), and
 * renders nothing.
 *
 * @module
 */
import { Option } from "effect";
import { copyContent } from "#plate/content/modules.ts";
import { hottextTag, partOf } from "#plate/interactions/hottext.ts";
import { isInteraction, referencingChoicesOf, regionsOf } from "#plate/model/interactions.ts";
import type { Region } from "#plate/model/interactions.ts";
import type {
  Interaction,
  RedactedLevel,
  RedactedNode,
  ReferencingChoice,
} from "#plate/model/item.ts";
import type { Reference } from "#plate/read-aloud/placement.ts";
import { feedbackBlockTag } from "#plate/redact/walk.ts";
import type { ShownModalFeedback } from "#plate/redact/walk.ts";
import { writtenTag } from "#plate/ui/item/html.ts";
import {
  contentBodyOf,
  elementsWithin,
  positionOf,
  slotPlan,
  standingBelow,
} from "#plate/ui/item/reach.ts";
import type { Standing } from "#plate/ui/item/reach.ts";

/**
 * Where a node of a document's body stands, as the body's walk stands it: its standing, the tags
 * of the elements it stands inside, outermost first, and the ids of the interactions a formula of
 * the body draws in its slots, which stand where no control stands beside them.
 */
interface Where {
  readonly slotted: ReadonlySet<string>;
  readonly standing: Standing;
  readonly within: readonly string[];
}

/**
 * Give the references of one region of an interaction's own content, in document order: the
 * region's own reference first, the prompt's for its prompt and the choice's for a choice's
 * content (`RegionOf` in `#plate/interactions/contract.ts`), as the document writes each on the
 * element that holds the region; then each element of the region, in the run its island writes it
 * in (`Region.controls`), and a Hot Text's hottext that its island shows as a choice where it
 * stands among them (`partOf` in `#plate/interactions/hottext.ts`), since its reference is the
 * hottext's own and its island speaks it beside it.
 *
 * @param interaction The interaction.
 * @param region The region.
 * @param within The tags of the elements the interaction stands inside.
 * @param choices The interaction's choices its module reads, by identifier.
 * @returns The references, in document order.
 */
const regionReferences = (
  interaction: Interaction<RedactedLevel>,
  region: Region<RedactedLevel>,
  within: readonly string[],
  choices: ReadonlyMap<string, ReferencingChoice>,
): readonly Reference[] => {
  const own = ((): readonly Reference[] => {
    switch (region.of.kind) {
      case "prompt": {
        return [{ interaction, kind: "prompt" }];
      }
      case "choice": {
        const choice = choices.get(region.of.identifier);

        return choice === undefined ? [] : [{ choice, interaction, kind: "choice" }];
      }
      case "part": {
        return [];
      }
    }
  })();

  return [
    ...own,
    ...elementsWithin(region.nodes, false, within).flatMap(
      ([element, inside]): readonly Reference[] => {
        const part =
          interaction.kind === "hottext" && element.tag === hottextTag
            ? partOf(element)
            : undefined;

        return [
          {
            element,
            kind: "element",
            run: region.controls,
            standing: "phrasing",
            within: inside,
          },
          ...(part?.kind === "choice"
            ? [{ choice: part, interaction, kind: "choice" } as const]
            : []),
        ];
      },
    ),
  ];
};

/**
 * Give the references an interaction holds ({@link referencesIn}), in document order: its root, at
 * its position, or at a phrasing one where a formula draws it in its slot; then each region of its
 * own content as the document holds it ({@link regionReferences}); then each choice its module
 * reads that holds no region of its own, such as a hotspot, which the document writes after the
 * interaction's image.
 *
 * @param interaction The interaction.
 * @param where Where it stands.
 * @returns Its references, in document order.
 */
const interactionReferences = (
  interaction: Interaction<RedactedLevel>,
  where: Where,
): readonly Reference[] => {
  const slotted = Option.isSome(interaction.id) && where.slotted.has(interaction.id.value);
  const regions = regionsOf<RedactedLevel>(interaction);
  const choices = new Map(
    referencingChoicesOf(interaction).map((choice) => [choice.identifier, choice]),
  );
  const held = new Set(
    regions.flatMap((region) => (region.of.kind === "choice" ? [region.of.identifier] : [])),
  );

  return [
    {
      interaction,
      kind: "interaction",
      standing: slotted ? "phrasing" : positionOf(where.standing),
    },
    ...regions.flatMap((region) => regionReferences(interaction, region, where.within, choices)),
    ...[...choices.values()]
      .filter((choice) => !held.has(choice.identifier))
      .map((choice): Reference => ({ choice, interaction, kind: "choice" })),
  ];
};

/**
 * Give the references one body node holds, as {@link referencesIn} gives them.
 *
 * @param node The node.
 * @param where Where it stands.
 * @returns Its references, in the body's order.
 */
const referencesAt = (node: RedactedNode, where: Where): readonly Reference[] => {
  if (isInteraction(node)) {
    return interactionReferences(node, where);
  }

  switch (node.kind) {
    case "element": {
      const self: Reference = {
        element: node,
        kind: "element",
        run: "body",
        standing: positionOf(where.standing),
        within: where.within,
      };
      const within = [...where.within, node.tag];

      if (node.tag === feedbackBlockTag) {
        return [self, ...referencesWithin(node.children, { ...where, within })];
      }

      return writtenTag(node.tag)
        ? [
            self,
            ...referencesWithin(node.children, {
              ...where,
              standing: standingBelow(node.tag, where.standing),
              within,
            }),
          ]
        : [self];
    }
    case "container": {
      return [
        { container: node, kind: "container", standing: positionOf(where.standing) },
        ...referencesWithin(node.children, where),
      ];
    }
    case "content": {
      return copyContent(node).element === "math"
        ? [
            {
              formula: node,
              kind: "formula",
              standing: positionOf(where.standing),
              within: where.within,
            },
          ]
        : [
            {
              kind: "block",
              path: node.path,
              run: "body",
              standing: positionOf(where.standing),
              tag: "qti-rubric-block",
              within: where.within,
            },
            ...referencesWithin(contentBodyOf(node), where),
          ];
    }
    case "text":
    case "unsupported": {
      return [];
    }
  }
};

/**
 * Give the references among body nodes, as {@link referencesIn} gives them.
 *
 * @param nodes The nodes.
 * @param where Where they stand.
 * @returns Their references, in the body's order.
 */
const referencesWithin = (nodes: readonly RedactedNode[], where: Where): readonly Reference[] =>
  nodes.flatMap((node) => referencesAt(node, where));

/**
 * Give every part of a document's body, an item's or a stimulus's, or of a modal feedback's
 * content, that may hold read-aloud's control, in the body's order, each where the body's walk
 * stands it (`Reference` in `#plate/read-aloud/placement.ts`): each element the walk writes and
 * each it drops, though none below one it drops, a feedback block's content where the block stands,
 * a rubric block's block and its content, each formula, though none inside it, which the page
 * draws; each module's container, before its content; and each interaction's root, prompt, choices
 * and the elements of its own content ({@link interactionReferences}).
 *
 * @param body The body's nodes.
 * @returns The references.
 */
export const referencesIn = (body: readonly RedactedNode[]): readonly Reference[] =>
  referencesWithin(body, {
    slotted: new Set(slotPlan(body, "body").keys()),
    standing: "flow",
    within: [],
  });

/**
 * Give the parts of a modal feedback the page shows that may hold read-aloud's control: its
 * Feedback part, at a flow position after the body, which holds its content body's own runs, then
 * its content's ({@link referencesIn}); none for one the page shows only as its notice.
 *
 * @param shown The modal feedback, as the redaction shows it.
 * @returns The references.
 */
export const modalReferences = (shown: ShownModalFeedback): readonly Reference[] =>
  shown.content.every((node) => node.kind === "unsupported")
    ? []
    : [
        {
          kind: "block",
          path: shown.path,
          run: "body",
          standing: "flow",
          tag: "qti-modal-feedback",
          within: [],
        },
        ...referencesIn(shown.content),
      ];
