/**
 * The slots a formula holds for the interactions it draws inside itself: an empty `mspace` whose
 * `xref` names a Text Entry's, an Inline Choice's or a gap's `id` (MathML 3 §5.4.2's
 * cross-reference) is that interaction's place in the formula, as AlphaTest's player placed an
 * answer box inside a formula (mastery-track-player 941a86a, `embedded-math-entries.ts` and
 * `math-gap-slots.ts`). The server shell sizes the slot here, MathJax lays the formula out around
 * it, and the interaction is drawn over the slot (`#plate/ui/item/contents/mathml.tsx`), not at its
 * place in the body.
 *
 * A slot's size is in MathJax's em, the formula's own, so the formula reflows around it as it
 * reflows around a glyph. Every slot is as tall as plate's control inside a sentence: 48 px
 * (`--plate-control-size`) at the 20 px text (`--plate-text-size`) is 2.4 text em, which at the
 * x-height MathJax matches (0.442 of its em against about half an em of the page's sans-serif)
 * is about 2.2 of MathJax's em, centred on the math axis (0.25 em above the baseline). A Text Entry
 * is as wide as AlphaTest made it: 150 px for an expected length of four characters or fewer, about
 * 7 em at the 18 px text it drew at, and otherwise a zero's width (0.5 em) for each character it
 * expects, with the input's padding beside them (1.5 em); none stated is AlphaTest's floor of 8.
 * An Inline Choice is as wide as its longest choice's text at about half an em a character, a
 * formula's drawn characters among it, with
 * its trigger's padding and chevron (2.5 em), and at least as wide as a Text Entry's input
 * (`min-inline-size: 6rem` in the base sheet, about 4.5 em). A gap is as wide as five em, room for
 * a short gap text's chip.
 *
 * A slot in a fraction's numerator or denominator, or in a script, is drawn at the size MathJax
 * draws that part at, TeX's script style, about 0.71 of the formula's size outside a display
 * formula, as AlphaTest's player drew it: 38 px tall where a slot at the formula's own size is 53,
 * as a hydrated drive of the converted corpus measured. Kept, a counted fate: 31 of the 65 anchored
 * slots of run 20261122T104633Z's 44 items stand so, 30 in a fraction and 1 in a power. 38 px is
 * above the 24 px floor WCAG 2.2 sets a target (2.5.8), and plate's 48 px control size is a
 * standalone control's, not a slot's the size of the glyphs around it (edullm-bd, 2026-11-22:
 * "Slots sized in the formula's em are AlphaTest parity, and 38 px is above WCAG 2.5.8's 24 px
 * floor").
 *
 * Which interactions and gaps a formula draws is one rule, {@link slotRun}, read by every reader
 * of a page alike: the server shell's walk, which draws them (`slotsIn` in
 * `#plate/ui/item/content.tsx`, over the redacted body: `redactedSlots` in
 * `#plate/ui/item/reach.ts`); read-aloud's references, which stand no control beside one
 * (`#plate/read-aloud/references.ts`); and the said parts, which say a drawn box nowhere it is
 * written (`#plate/speech/said.ts`, over the source). Each reader gives the rule its own tree
 * through a {@link SlotTree}, which says what each node is to the rule and decides nothing.
 *
 * @module
 */
import { Array as Arr, Option } from "effect";
import type { BodyElement, Interaction, RedactedLevel, RedactedNode } from "#plate/model/item.ts";
import { trimmed } from "@qti-pie/crust/text.ts";
import type { MathChild } from "#plate/content/mathml.ts";

/**
 * A slot's size in MathJax's em: its width, and how far it reaches above and below the baseline.
 */
export interface SlotSize {
  readonly depth: number;
  readonly height: number;
  readonly width: number;
}

/**
 * How far every slot reaches above the baseline: half of its 2.2 em, above the axis at 0.25 em.
 */
const slotHeight = 1.35;

/**
 * How far every slot reaches below the baseline: half of its 2.2 em, less the axis's 0.25 em.
 */
const slotDepth = 0.85;

/**
 * A slot of a width, as tall as every slot.
 *
 * @param width Its width, in MathJax's em.
 * @returns The slot's size.
 */
const slotOf = (width: number): SlotSize => ({ depth: slotDepth, height: slotHeight, width });

/**
 * The expected length AlphaTest's player took for a Text Entry that states none
 * (`DEFAULT_TEXT_ENTRY_EXPECTED_LENGTH`).
 */
const unstatedLength = 8n;

/**
 * The longest expected length AlphaTest's player drew at its fixed short width
 * (`SHORT_EMBEDDED_MATH_ENTRY_MAX_LENGTH`).
 */
const shortLength = 4n;

/**
 * Size a Text Entry's slot from its expected length.
 *
 * @param expectedLength The author's `expected-length`, none where it states none.
 * @returns The slot's size.
 */
export const textEntrySlot = (expectedLength: Option.Option<bigint>): SlotSize => {
  const length = Option.getOrElse(expectedLength, () => unstatedLength);

  return slotOf(length <= shortLength ? 7 : Number(length) * 0.5 + 1.5);
};

/**
 * Size an Inline Choice's slot from its longest choice.
 *
 * @param longest The number of characters of its longest choice's text.
 * @returns The slot's size.
 */
export const inlineChoiceSlot = (longest: number): SlotSize =>
  slotOf(Math.max(4.5, longest * 0.55 + 2.5));

/**
 * A gap's slot.
 */
export const gapSlot: SlotSize = slotOf(5);

/**
 * What a formula can draw in its slot, with the slot's size: in a body, a Text Entry or an Inline
 * Choice; in an interaction's own content, a `qti-gap`.
 */
export type SlotTarget =
  | {
      readonly kind: "gap";
      readonly node: BodyElement<RedactedLevel>;
      readonly size: SlotSize;
    }
  | {
      readonly kind: "interaction";
      readonly node: Interaction<RedactedLevel>;
      readonly size: SlotSize;
    };

/**
 * Where a run of content stands: in an item's or a stimulus's body, whose interactions a formula
 * can draw; or in an interaction's own content, whose gaps it can.
 */
export type SlotScope = "body" | "owned";

/**
 * Count the characters a formula draws: the text of its tokens, each trimmed as MathML trims a
 * token's content (MathML 3, section 2.1.7), at any depth; an `annotation`'s and an
 * `annotation-xml`'s, another encoding MathJax never draws, left out.
 *
 * @param children The formula's children.
 * @returns How many characters it draws.
 */
const formulaLengthOf = (children: readonly MathChild<RedactedNode>[]): number => {
  let length = 0;

  for (const child of children) {
    if (child.kind === "text") {
      length += trimmed(child.text).length;
    } else if (child.kind === "element" && child.local !== "annotation") {
      length += formulaLengthOf(child.children);
    }
  }

  return length;
};

/**
 * Count the characters of body nodes' text, at any depth below elements, each text's XML white
 * space trimmed at its ends, so a no-break space, which takes room, is counted, and each formula's
 * drawn characters ({@link formulaLengthOf}), so a choice that is a formula alone is as wide as the
 * formula it shows.
 *
 * @param nodes The nodes.
 * @returns How many characters their text holds.
 */
const textLengthOf = (nodes: readonly RedactedNode[]): number => {
  let length = 0;

  for (const node of nodes) {
    if (node.kind === "text") {
      length += trimmed(node.text).length;
    } else if (node.kind === "element") {
      length += textLengthOf(node.children);
    } else if (node.kind === "content" && node.element === "math") {
      length += formulaLengthOf(node.node.children);
    }
  }

  return length;
};

/**
 * Give the box a formula of a body can draw that an interaction of the redacted body is, with its
 * slot's size: a Text Entry or an Inline Choice that writes an `id`.
 *
 * @param node The interaction.
 * @returns Its `id` and its target, none for an interaction of any other kind or with no `id`.
 */
export const boxTarget = (
  node: Interaction<RedactedLevel>,
): readonly [id: string, target: SlotTarget] | undefined => {
  if (Option.isNone(node.id)) {
    return undefined;
  }

  if (node.kind === "inline-choice") {
    const longest = Arr.reduce(
      node.choices.map(({ content }) => textLengthOf(content)),
      0,
      (most, each) => Math.max(most, each),
    );

    return [node.id.value, { kind: "interaction", node, size: inlineChoiceSlot(longest) }];
  }

  return node.kind === "text-entry"
    ? [node.id.value, { kind: "interaction", node, size: textEntrySlot(node.expectedLength) }]
    : undefined;
};

/**
 * A formula's elements as the slot rule reads them: each element's children that are elements
 * (none inside an `annotation-xml`), its local name, and the `xref` it writes.
 *
 * @template M The formula's element.
 */
export interface MathView<M> {
  readonly children: (element: M) => readonly M[];
  readonly local: (element: M) => string;
  readonly xref: (element: M) => string | undefined;
}

/**
 * Tell whether an element is a table MathJax 3.2.2 widens to its container: one with a labeled row
 * (`CommonMtable.getPercentageWidth`, a full width). Its width passes up through the rows above
 * it, and MathJax's SVG output writes such a formula's `svg` at a percentage width with no
 * `viewBox` (`SVG.createRoot`), the table at the top of the formula in nested viewports of its own
 * (`SVGmtable.topTable`), so where a box inside the formula falls depends on the width the page
 * gives it. A table of a percentage `width` is not one: MathJax resolves it against the container
 * width it typesets in, so its formula keeps its `viewBox`.
 *
 * @template M The formula's element.
 * @param element The element.
 * @param view How the formula's elements are read.
 * @returns Whether it is such a table.
 */
const widenedTable = <M>(element: M, view: MathView<M>): boolean =>
  view.local(element) === "mtable" &&
  view.children(element).some((row) => view.local(row) === "mlabeledtr");

/**
 * Tell whether an element is or holds a table MathJax widens to its container
 * ({@link widenedTable}), at any depth.
 *
 * @template M The formula's element.
 * @param element The element.
 * @param view How the formula's elements are read.
 * @returns Whether it does.
 */
const holdsWidened = <M>(element: M, view: MathView<M>): boolean =>
  widenedTable(element, view) || view.children(element).some((child) => holdsWidened(child, view));

/**
 * Give the `id`s the `mspace`s below an element name, at any depth, in document order.
 *
 * @template M The formula's element.
 * @param element The element.
 * @param view How its elements are read.
 * @returns The ids.
 */
const spacesBelow = <M>(element: M, view: MathView<M>): readonly string[] =>
  view.children(element).flatMap((child) => {
    const xref = view.xref(child);

    return [
      ...(view.local(child) === "mspace" && xref !== undefined ? [xref] : []),
      ...spacesBelow(child, view),
    ];
  });

/**
 * Give the `id`s a formula's slots name, one for each slot, in document order: every `mspace`
 * below it that writes an `xref`, at any depth; none in a formula that holds a table MathJax widens
 * to its container ({@link holdsWidened}), whose boxes have no place a drawing fixes beforehand,
 * so the interactions they name stay where they stand.
 *
 * @template M The formula's element.
 * @param formula The formula's `math` element.
 * @param view How its elements are read.
 * @returns The ids, one for each slot.
 */
export const slotsOf = <M>(formula: M, view: MathView<M>): readonly string[] =>
  holdsWidened(formula, view) ? [] : spacesBelow(formula, view);

/**
 * What one node of a tree is to the slot rule, as its reader's {@link SlotTree} tells it; the rule
 * decides the rest ({@link slotRun}):
 *
 * - `formula`: a `math`, with the body content inside it (an `annotation-xml`'s);
 * - `interaction`: an interaction, its own content, the box it is where it is one
 *   ({@link boxTarget}), and its gapped content where its own content holds gaps (a Gap Match's);
 * - `element`: an element, its children, whether the walk writes it (below one it drops, no formula
 *   is drawn), and the gap it is where it is a `qti-gap` with an `id`;
 * - `region`: what holds content the walk writes in its place, both a formula's and a box's: a
 *   module's container, a prompt, a choice, a content body;
 * - `content`: a content module's node that holds body content, a rubric block: its formulas are
 *   drawn, but it holds no box a formula draws;
 * - `conditional`: content an attempt's values show or hide, a feedback's or a template's, which only
 *   a source tree holds; a redacted tree has settled each;
 * - `none`: anything else, which holds neither.
 *
 * @template N The tree's node.
 * @template M The formula's element.
 * @template T What the reader keeps of a box or a gap.
 */
export type SlotStep<N, M, T> =
  | {
      readonly box: readonly [id: string, target: T] | undefined;
      readonly content: readonly N[];
      readonly gapped: readonly N[] | undefined;
      readonly kind: "interaction";
    }
  | {
      readonly children: readonly N[];
      readonly gap: readonly [id: string, target: T] | undefined;
      readonly kind: "element";
      readonly written: boolean;
    }
  | { readonly children: readonly N[]; readonly kind: "conditional" | "content" | "region" }
  | { readonly kind: "formula"; readonly math: M; readonly within: readonly N[] }
  | { readonly kind: "none" };

/**
 * A tree as the slot rule reads it: what each node is ({@link SlotStep}) and how its formulas are
 * read ({@link MathView}).
 *
 * @template N The tree's node.
 * @template M The formula's element.
 * @template T What the reader keeps of a box or a gap.
 */
export interface SlotTree<N, M, T> {
  readonly math: MathView<M>;
  readonly step: (node: N) => SlotStep<N, M, T>;
}

/**
 * The slots of one run of content ({@link slotRun}): each box or gap a formula of the run draws,
 * by its `id`; each whose drawing depends on conditional content; and the gapped content of each
 * interaction of the run, each a run of its own.
 *
 * @template N The tree's node.
 * @template T What the reader keeps of a box or a gap.
 */
interface SlotRun<N, T> {
  readonly drawn: ReadonlyMap<string, T>;
  readonly gapped: readonly (readonly N[])[];
  readonly unsettled: ReadonlySet<string>;
}

/**
 * How far a run's walk reaches where it stands: whether a formula here is drawn (none is below an
 * element the walk drops), whether a box or a gap here is the run's (none is in an interaction's
 * own content, nor in a content module's), and the conditional content it stands inside, each by
 * its number in the run.
 */
interface Reach {
  readonly conditions: readonly number[];
  readonly formulas: boolean;
  readonly targets: boolean;
}

/**
 * Tell whether one slot in conditional content can be the only slot of its box the page holds:
 * under the values that show exactly the conditional content it stands in, no other slot stands,
 * so none stands inside content that holds it. The fewest conditions shown are the best case,
 * since showing more only adds slots.
 *
 * @param slot The conditional content the slot stands in, beyond its box's.
 * @param slots Every such slot of its box, each as the content it stands in.
 * @param at The slot's place among them.
 * @returns Whether some values show it alone.
 */
const aloneUnder = (
  slot: readonly number[],
  slots: readonly (readonly number[])[],
  at: number,
): boolean =>
  slots.every((other, index) => index === at || !other.every((each) => slot.includes(each)));

/**
 * Decide the slots of a run of content, the one rule every reader of a page reads: a box (in a
 * body, a Text Entry or an Inline Choice that writes an `id`) or a gap (in an interaction's own
 * content, a `qti-gap` that writes one) is drawn in a formula of the run exactly when one slot of
 * the run's formulas names it: an `mspace` whose `xref` is its `id`, at any depth of the formula,
 * whatever silence or stated reading stands over it, since the page draws the slot all the same.
 * One named by no slot stays where it stands; one named by two or more stays there too, as
 * AlphaTest's player kept its standalone box for a token written twice, and its slots stay empty.
 * The run's formulas are those its walk draws: below every element it writes, in each
 * interaction's own content and in each content module's body content; its boxes and gaps are
 * those below its elements and containers, none in an interaction's own content or a content
 * module's.
 *
 * A source tree holds conditional content, whose slots the page holds only while an attempt's
 * values show it. A slot counts toward a box wherever the page holds the box, so a slot in
 * conditional content counts only where the box stands inside the same content. A box is unsettled
 * where some values the page holds it under give it exactly one slot and other values do not: it
 * is drawn in a formula for some attempts and where it stands for others, so it is neither drawn
 * nor not. Slots in the same conditional content appear and go together, so two of them in content
 * that holds no other slot of the box never draw it, and the box stays where it stands. A redacted
 * tree, its conditional content settled, holds none.
 *
 * @template N The tree's node.
 * @template M The formula's element.
 * @template T What the reader keeps of a box or a gap.
 * @param nodes The run's nodes.
 * @param scope Where they stand.
 * @param tree What each node is to the rule.
 * @returns The run's slots.
 */
export const slotRun = <N, M, T>(
  nodes: readonly N[],
  scope: SlotScope,
  tree: SlotTree<N, M, T>,
): SlotRun<N, T> => {
  const slots = new Map<string, (readonly number[])[]>();
  const targets: {
    readonly conditions: readonly number[];
    readonly id: string;
    readonly target: T;
  }[] = [];
  const gapped: (readonly N[])[] = [];
  let conditionals = 0;
  const visitFormula = (formula: M, conditions: readonly number[]): void => {
    for (const xref of slotsOf(formula, tree.math)) {
      slots.set(xref, [...(slots.get(xref) ?? []), conditions]);
    }
  };
  const visit = (each: readonly N[], reach: Reach): void => {
    for (const node of each) {
      const step = tree.step(node);

      switch (step.kind) {
        case "formula": {
          if (reach.formulas) {
            visitFormula(step.math, reach.conditions);
          }

          visit(step.within, { ...reach, targets: false });
          break;
        }
        case "interaction": {
          if (scope === "body" && reach.targets && step.box !== undefined) {
            targets.push({ conditions: reach.conditions, id: step.box[0], target: step.box[1] });
          }

          if (step.gapped !== undefined) {
            gapped.push(step.gapped);
          }

          visit(step.content, { ...reach, targets: false });
          break;
        }
        case "element": {
          if (scope === "owned" && reach.targets && step.gap !== undefined) {
            targets.push({ conditions: reach.conditions, id: step.gap[0], target: step.gap[1] });
          }

          visit(step.children, { ...reach, formulas: reach.formulas && step.written });
          break;
        }
        case "region": {
          visit(step.children, reach);
          break;
        }
        case "content": {
          visit(step.children, { ...reach, targets: false });
          break;
        }
        case "conditional": {
          conditionals += 1;
          visit(step.children, { ...reach, conditions: [...reach.conditions, conditionals] });
          break;
        }
        case "none": {
          break;
        }
      }
    }
  };

  visit(nodes, { conditions: [], formulas: true, targets: true });

  const drawn = new Map<string, T>();
  const unsettled = new Set<string>();

  for (const { conditions, id, target } of targets) {
    const naming = slots.get(id) ?? [];
    const held = naming.filter((slot) => slot.every((each) => conditions.includes(each))).length;
    const varying = naming
      .filter((slot) => !slot.every((each) => conditions.includes(each)))
      .map((slot) => slot.filter((each) => !conditions.includes(each)));

    if (held === 1 && varying.length === 0) {
      drawn.set(id, target);
    } else if (
      (held === 1 && varying.length > 0) ||
      (held === 0 && varying.some((slot, at) => aloneUnder(slot, varying, at)))
    ) {
      unsettled.add(id);
    }
  }

  return { drawn, gapped, unsettled };
};

/**
 * The runs of a body, as {@link slotsDrawnIn} reads them: the body's own, then the gapped content
 * of each interaction in it, each a run of its own.
 *
 * @template N The tree's node.
 * @template M The formula's element.
 * @template T What the reader keeps of a box or a gap.
 * @param nodes The run's nodes.
 * @param scope Where they stand.
 * @param tree What each node is to the rule.
 * @returns The runs.
 */
const runsOf = <N, M, T>(
  nodes: readonly N[],
  scope: SlotScope,
  tree: SlotTree<N, M, T>,
): readonly SlotRun<N, T>[] => {
  const run = slotRun(nodes, scope, tree);

  return [run, ...run.gapped.flatMap((content) => runsOf(content, "owned", tree))];
};

/**
 * Decide every slot of a body, an item's or a stimulus's, by {@link slotRun}: the ids of the boxes
 * and gaps a formula draws, in the body's own run or in an interaction's gapped content, and the
 * ids of those whose drawing depends on conditional content.
 *
 * @template N The tree's node.
 * @template M The formula's element.
 * @template T What the reader keeps of a box or a gap.
 * @param body The body's nodes.
 * @param tree What each node is to the rule.
 * @returns The drawn ids and the unsettled ids.
 */
export const slotsDrawnIn = <N, M, T>(
  body: readonly N[],
  tree: SlotTree<N, M, T>,
): { readonly drawn: ReadonlySet<string>; readonly unsettled: ReadonlySet<string> } => {
  const runs = runsOf(body, "body", tree);

  return {
    drawn: new Set(runs.flatMap((run) => [...run.drawn.keys()])),
    unsettled: new Set(runs.flatMap((run) => [...run.unsettled])),
  };
};
