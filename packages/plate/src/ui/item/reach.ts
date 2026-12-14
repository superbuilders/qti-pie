/**
 * What the server shell's body walk and read-aloud's reference walk reach of a redacted body alike,
 * so the two walk the same nodes at the same standing: where a walk stands ({@link Standing},
 * {@link standingBelow}), an interaction's own content, a content module's body content, and the
 * elements, content module nodes and formulas at any depth, and the slot rule's reading of it
 * ({@link redactedSlots}). Pure: it renders nothing, so a module beside the walk
 * (`#plate/read-aloud/references.ts`) reads it without the walk's views.
 *
 * @module
 */
import { contentNodes, copyContent } from "#plate/content/modules.ts";
import type { ContentNode } from "#plate/content/modules.ts";
import { boxTarget, gapSlot, slotRun } from "#plate/content/math-slots.ts";
import type { SlotScope, SlotTarget, SlotTree } from "#plate/content/math-slots.ts";
import type { MathElement } from "#plate/content/mathml.ts";
import { isInteraction, regionsOf } from "#plate/model/interactions.ts";
import type { BodyElement, Interaction, RedactedLevel, RedactedNode } from "#plate/model/item.ts";
import type { Position } from "#plate/ui/item/context.ts";
import { takesFlow, writtenTag } from "#plate/ui/item/html.ts";

/**
 * Where a walk stands: `flow`, where flow content may stand; `phrasing`, where only phrasing
 * content stands, though an element below may hold flow content again; `phrasing-only`, where
 * nothing below may stand at a flow position, since a `p` is open above, which a `div` inside
 * would close in HTML, or the walk started where only phrasing content stands.
 */
export type Standing = Position | "phrasing-only";

/**
 * Give the position content stands at where a walk stands, which decides a notice's element and a
 * feedback block's.
 *
 * @param standing Where the walk stands.
 * @returns `flow`, or `phrasing` for both of the phrasing standings.
 */
export const positionOf = (standing: Standing): Position =>
  standing === "flow" ? "flow" : "phrasing";

/**
 * Give an interaction's own content, the nodes it writes through `context.content`: the nodes of
 * its regions (`regionsOf` in `#plate/model/interactions.ts`), its prompt, label, choices and any
 * other content its module holds, in document order.
 *
 * @param interaction The interaction, as the redacted body holds it.
 * @returns Its content's nodes, in document order.
 */
export const contentOf = (interaction: Interaction<RedactedLevel>): readonly RedactedNode[] =>
  regionsOf<RedactedLevel>(interaction).flatMap((region) => region.nodes);

/**
 * Give the body content a content module's node holds, through its module's `copy` and
 * `content` (`contentNodes` in `#plate/content/modules.ts`), such as a rubric block's.
 *
 * @param node The content module's node.
 * @returns Its body content, in document order.
 */
export const contentBodyOf = (node: ContentNode<RedactedLevel>): readonly RedactedNode[] =>
  contentNodes(copyContent(node));

/**
 * The elements of one body node and below it, each with the tags of the elements it stands inside,
 * as {@link elementsWithin} collects them.
 *
 * @param node The node.
 * @param throughDropped Whether to descend into an element the walk drops.
 * @param within The tags of the elements the node stands inside.
 * @returns Each element, with the tags of the elements it stands inside.
 */
const elementsWithinNode = (
  node: RedactedNode,
  throughDropped: boolean,
  within: readonly string[],
): readonly (readonly [element: BodyElement<RedactedLevel>, within: readonly string[]])[] => {
  if (isInteraction(node)) {
    return elementsWithin(contentOf(node), throughDropped, within);
  }

  switch (node.kind) {
    case "element": {
      return throughDropped || writtenTag(node.tag)
        ? [[node, within], ...elementsWithin(node.children, throughDropped, [...within, node.tag])]
        : [[node, within]];
    }
    case "container": {
      return elementsWithin(node.children, throughDropped, within);
    }
    case "content": {
      return elementsWithin(contentBodyOf(node), throughDropped, within);
    }
    case "text":
    case "unsupported": {
      return [];
    }
  }
};

/**
 * Collect every element among body nodes, at any depth and in document order, each with the tags
 * of the elements it stands inside, outermost first: below each element, in each interaction's own
 * content ({@link contentOf}), and in the body content a content module's node holds, such as a
 * rubric block's. Below an element the walk does not write ({@link writtenTag}) only when
 * `throughDropped` holds, since the walk drops such an element with its subtree.
 *
 * @param nodes The body nodes.
 * @param throughDropped Whether to descend into an element the walk drops.
 * @param within The tags of the elements the nodes stand inside.
 * @returns Each element, with the tags of the elements it stands inside.
 */
export const elementsWithin = (
  nodes: readonly RedactedNode[],
  throughDropped: boolean,
  within: readonly string[],
): readonly (readonly [element: BodyElement<RedactedLevel>, within: readonly string[]])[] =>
  nodes.flatMap((node) => elementsWithinNode(node, throughDropped, within));

/**
 * Collect every element among body nodes, at any depth and in document order, as
 * {@link elementsWithin} does.
 *
 * @param nodes The body nodes.
 * @param throughDropped Whether to descend into an element the walk drops.
 * @returns The elements.
 */
export const elementsIn = (
  nodes: readonly RedactedNode[],
  throughDropped: boolean,
): readonly BodyElement<RedactedLevel>[] =>
  elementsWithin(nodes, throughDropped, []).map(([element]) => element);

/**
 * Give where the content below an element stands: `phrasing-only` below a `p` and anywhere
 * already `phrasing-only`, else `flow` below an element that takes flow content
 * ({@link takesFlow}), else `phrasing`.
 *
 * @param tag The element's local name.
 * @param standing Where the element stands.
 * @returns Where its children stand.
 */
export const standingBelow = (tag: string, standing: Standing): Standing => {
  if (standing === "phrasing-only" || tag === "p") {
    return "phrasing-only";
  }

  return takesFlow(tag) ? "flow" : "phrasing";
};

/**
 * The content module nodes of one body node and below it, as {@link contentsIn} collects them.
 *
 * @param node The node.
 * @returns The content nodes, in document order.
 */
const contentsOf = (node: RedactedNode): readonly ContentNode<RedactedLevel>[] => {
  if (isInteraction(node)) {
    return contentsIn(contentOf(node));
  }

  switch (node.kind) {
    case "element": {
      return writtenTag(node.tag) ? contentsIn(node.children) : [];
    }
    case "container": {
      return contentsIn(node.children);
    }
    case "content": {
      return [node, ...contentsIn(contentBodyOf(node))];
    }
    case "text":
    case "unsupported": {
      return [];
    }
  }
};

/**
 * Collect every content module's node among body nodes, at any depth and in document order: below
 * each element the walk writes, in each interaction's own content and in each content node's own
 * body content, each before the nodes it holds. The shell checks what a node writes beyond its
 * body content, such as MathML's own URLs, through these.
 *
 * @param nodes The body nodes.
 * @returns The content nodes.
 */
export const contentsIn = (nodes: readonly RedactedNode[]): readonly ContentNode<RedactedLevel>[] =>
  nodes.flatMap((node) => contentsOf(node));

/**
 * The redacted body as the slot rule reads it (`slotRun` in `#plate/content/math-slots.ts`), each
 * node as the server shell's walk reaches it: an interaction with its own content ({@link
 * contentOf}), its box ({@link boxTarget}) and a Gap Match's gapped content; an element, written
 * where the walk writes it ({@link writtenTag}), a `qti-gap` with an `id` its gap; a module's
 * container as a region; a formula with the body content inside it, and a rubric block's body
 * content ({@link contentBodyOf}); its conditional content already settled by the redaction.
 */
export const redactedSlots: SlotTree<RedactedNode, MathElement<unknown>, SlotTarget> = {
  math: {
    children: (element) =>
      element.children.filter((child): child is MathElement<unknown> => child.kind === "element"),
    local: (element) => element.local,
    xref: (element) => element.attributes.find(({ name }) => name === "xref")?.value,
  },
  step: (node) => {
    if (isInteraction(node)) {
      return {
        box: boxTarget(node),
        content: contentOf(node),
        gapped: node.kind === "gap-match" ? node.gapped : undefined,
        kind: "interaction",
      };
    }

    switch (node.kind) {
      case "element": {
        const id = node.attributes.find(({ name }) => name === "id")?.value;

        return {
          children: node.children,
          gap:
            node.tag === "qti-gap" && id !== undefined
              ? [id, { kind: "gap", node, size: gapSlot }]
              : undefined,
          kind: "element",
          written: writtenTag(node.tag),
        };
      }
      case "container": {
        return { children: node.children, kind: "region" };
      }
      case "content": {
        const payload = copyContent(node);

        return payload.element === "math"
          ? { kind: "formula", math: payload.payload, within: contentBodyOf(node) }
          : { children: contentBodyOf(node), kind: "content" };
      }
      case "text":
      case "unsupported": {
        return { kind: "none" };
      }
    }
  },
};

/**
 * Plan the slots of a run of the redacted body: each box or gap a formula of the run draws, by the
 * `id` its slot names, with its slot's size (`slotRun` in `#plate/content/math-slots.ts`).
 *
 * @param nodes The run's body nodes.
 * @param scope Where they stand.
 * @returns Each target a formula draws, by its `id`.
 */
export const slotPlan = (
  nodes: readonly RedactedNode[],
  scope: SlotScope,
): ReadonlyMap<string, SlotTarget> => slotRun(nodes, scope, redactedSlots).drawn;
