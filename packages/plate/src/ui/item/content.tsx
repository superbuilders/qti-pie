/**
 * The server shell's body walk: a redacted item's body nodes as server React elements, the XHTML
 * the author wrote mapped exactly, each notice as plate's Notice part, each feedback block the page
 * shows as plate's Feedback part, each interaction and each module's container handed to the
 * interactions' seam through the item, and each content module's node to its view in
 * `#plate/ui/item/contents/`.
 *
 * It is the one walk of an item's content: the body and each modal feedback through `<Item>`, and
 * an interaction's own content (a prompt, a choice, gap match's sentence) through the seam's
 * `context.content`, so both are written by the same rules. Nothing is written as an HTML string.
 *
 * The seam's files import this one, so it imports none of them: the item hands it the seam's
 * renderers through the walk (the `body` arm of its {@link Scope}: `interaction`, `answer` and
 * `container`). A content view walks what its node holds through
 * {@link ContentWalk.nodes} and imports nothing of this file, so this file imports each view.
 *
 * @module
 */
import { Array as Arr, Option, Predicate } from "effect";
import { createElement, Fragment } from "react";
import type { Attributes, Key, ReactNode } from "react";
import { formulaName } from "#plate/content/text.ts";
import { copyContent } from "#plate/content/modules.ts";
import type { ContentNode } from "#plate/content/modules.ts";
import type { ContainerKind } from "#plate/interactions/contract.ts";
import { message } from "#plate/messages.ts";
import type { Locale } from "#plate/messages.ts";
import { isInteraction } from "#plate/model/interactions.ts";
import type {
  BodyElement,
  ContainerNode,
  Interaction,
  RedactedLevel,
  RedactedNode,
} from "#plate/model/item.ts";
import type { SpokenPart } from "#plate/read-aloud/naming.ts";
import {
  containerKey,
  describedKey,
  elementKey,
  interactionKey,
  noPlan,
} from "#plate/read-aloud/placement.ts";
import type { Place, Plan } from "#plate/read-aloud/placement.ts";
import type { RecordedPart } from "#plate/speech/said.ts";
import { feedbackBlockTag } from "#plate/redact/walk.ts";
import type { Glossary, Glossed } from "#plate/ui/item/contents/catalog.tsx";
import {
  authored as mathmlAuthored,
  content as mathmlContent,
  missingInMath,
} from "#plate/ui/item/contents/mathml.tsx";
import { content as rubricContent } from "#plate/ui/item/contents/rubric.tsx";
import type { SlotSize } from "#plate/content/math-slots.ts";
import type { Credit, Formulas, Position, ReadsAloud } from "#plate/ui/item/context.ts";
import { NestedInteraction, UnrenderedNode } from "#plate/ui/item/errors.ts";
import { playedOf, setOn } from "#plate/ui/item/played.ts";
import type { FileAddress } from "#plate/ui/item/played.ts";
import { Played } from "#plate/ui/player/player.tsx";
import { feedbackBlockOf, isExplanation } from "#plate/ui/item/feedback.tsx";
import {
  headingLevelOf,
  htmlSubset,
  missingIn,
  propsOf,
  textless,
  voidElements,
} from "#plate/ui/item/html.ts";
import type { Addressing } from "#plate/ui/item/html.ts";
import { collapsedText } from "#plate/model/whitespace.ts";
import {
  contentBodyOf,
  contentsIn,
  elementsIn,
  positionOf,
  slotPlan,
  standingBelow,
} from "#plate/ui/item/reach.ts";
import type { Standing } from "#plate/ui/item/reach.ts";

/**
 * Hand an interaction of the body to the seam: its model node, as the redacted body holds it, and
 * the key it stands under among its siblings.
 */
export type InteractionAt = (interaction: Interaction<RedactedLevel>, key: Key) => ReactNode;

/**
 * What the walk hands a module's container view with the container's node: its children to
 * render, its key, and the walk where it stands.
 */
export interface ContainerWalk {
  /**
   * Render the container's children as the walk renders an element's: each element the walk's
   * way, each interaction through the seam.
   *
   * @returns The children, in order.
   */
  readonly children: () => readonly ReactNode[];
  /**
   * The container's key among its siblings, which the view's root carries.
   */
  readonly key: Key;
  /**
   * The walk where the container stands.
   */
  readonly walk: Walk;
}

/**
 * Hand a module's container to the seam (`renderContainer` in
 * `#plate/ui/item/interactions/index.tsx`): its node, and what the walk gives with it.
 */
export type ContainerAt = (
  node: ContainerNode<ContainerKind, RedactedLevel>,
  walk: ContainerWalk,
) => ReactNode;

/**
 * What the walk hands a content module's view with its payload node: the way to write the nodes
 * the node holds, its key, and the walk where it stands.
 */
export interface ContentWalk {
  /**
   * The node's key among its siblings, which the view's root carries.
   */
  readonly key: Key;
  /**
   * Write body nodes the content node holds, as the walk writes an interaction's own content, so
   * an interaction among them is a defect.
   *
   * @param nodes The body nodes, in document order.
   * @returns The nodes, in order.
   */
  readonly nodes: (nodes: readonly RedactedNode[]) => readonly ReactNode[];
  /**
   * The walk where the node stands.
   */
  readonly walk: Walk;
}

/**
 * What the walk carries into every node, and where those nodes stand.
 */
export interface Walk {
  readonly addressing: Addressing;
  /**
   * The signed address of a file a media element of the walk names, by the one resolver
   * (`addressOf` in `#plate/speech/spoken.ts`): a file the configuration's assets give no address,
   * or withhold, fails the page with the document's own refusal, never drawn silent.
   */
  readonly fileAddress: FileAddress;
  /**
   * The credit the attempt shown earned, which each feedback part carries ({@link feedbackOf}):
   * the redacted item's `credit`.
   */
  readonly credit: Option.Option<Credit>;
  /**
   * How the walk writes its formulas ({@link Formulas}): `authored` in a Portable Custom
   * Interaction's markup, `drawn` everywhere else.
   */
  readonly formulas: Formulas;
  /**
   * The amount added to an authored heading's level ({@link headingOffsetOf}).
   */
  readonly headingOffset: number;
  readonly locale: Locale;
  /**
   * What the walk renders beyond the HTML subset ({@link Scope}).
   */
  readonly scope: Scope;
  /**
   * The interactions and gaps a formula of the walk draws in its slots, each by the `id` its slot's
   * `xref` names ({@link slotsIn}): the walk writes none of them where it stands, and the formula
   * draws each in its slot (`content` in `#plate/ui/item/contents/mathml.tsx`).
   */
  readonly slots: ReadonlyMap<string, Slotted>;
  /**
   * The read-aloud controls of the document the walk writes, by the part each stands at, and the
   * read-aloud that makes each as the walk writes it ({@link Holding}).
   */
  readonly spoken: Holding;
  readonly standing: Standing;
}

/**
 * An interaction or a gap a formula draws in its slot (`#plate/content/math-slots.ts`): its
 * slot's size, and the interaction as the walk would render it where it stands.
 */
export interface Slotted {
  readonly render: () => ReactNode;
  readonly size: SlotSize;
}

/**
 * No slots, for a walk none of whose formulas draws an interaction: a notice's, the catalog
 * listing's, a modal feedback's; the walk of each run of content fills its own ({@link nodesOf}).
 */
export const noSlots: ReadonlyMap<string, Slotted> = new Map();

/**
 * No control, for a walk that writes none: a copy's, whose original writes them, a disclosure's,
 * and every walk of a page that presents no read-aloud. Its plan places nothing, so its read-aloud
 * is never asked for a control.
 */
export const noSpoken: Holding = { plan: noPlan, readAloud: () => null };

/**
 * What a walk renders beyond the HTML subset, by what it walks:
 *
 * - `body`, the item's body: each interaction and module's container among the nodes through the
 *   seam, the right answer a review writes for an interaction apart from it after the block that
 *   holds it ({@link answersAfter}), nothing where the interaction writes none, the glossary of the
 *   page (`glossaryOf` in `#plate/ui/item/contents/catalog.tsx`), the disclosure it presents after
 *   the block of each term that references a catalog keeping a glossary card, and the verdict the
 *   review's feedback opens with, where the host handed a credit, with the feedback block whose run
 *   it heads, the first the body shows at a flow position ({@link firstFeedbackIn}); and the
 *   stimulus an element of the body places by `data-stimulus-idref`, after the element's children;
 * - `owned`, the content of an interaction that owns elements outside the subset
 *   (`ContentOptions.own` in `#plate/ui/item/context.ts`), which it renders;
 * - `plain`, any other content: an interaction's that owns none, a modal feedback's, a disclosure's
 *   or the catalog listing's, where an interaction or a container is a defect, no term is presented
 *   and an element outside the subset is dropped with its subtree.
 */
export type Scope =
  | {
      readonly answer: InteractionAt;
      readonly container: ContainerAt;
      readonly glossary: Glossary;
      readonly interaction: InteractionAt;
      readonly kind: "body";
      /**
       * The stimulus the item places inside an element of its body by `data-stimulus-idref`,
       * written after the element's own children (`placementsOf` in `#plate/ui/item/stimuli.tsx`);
       * none for every other element, and in a stimulus's own body.
       */
      readonly stimulus: (element: BodyElement<RedactedLevel>) => Option.Option<ReactNode>;
      readonly verdict: Option.Option<VerdictAt>;
    }
  | {
      readonly kind: "owned";
      readonly own: (element: BodyElement<RedactedLevel>) => ReactNode;
    }
  | { readonly kind: "plain" };

/**
 * The verdict a review's feedback opens with (`verdictOf` in `#plate/ui/item/feedback.tsx`), and
 * the feedback block whose run of feedback it heads.
 */
export interface VerdictAt {
  readonly at: BodyElement<RedactedLevel>;
  readonly part: ReactNode;
}

/**
 * The read-aloud controls of the document a walk writes, its plan (`planOf` in
 * `#plate/read-aloud/placement.ts`), and the read-aloud that makes each control of the page. The
 * walk makes each control as it writes the part it stands at, so the page's namer names them in
 * the order the page shows them, a passage the body places among them where it stands.
 */
export interface Holding {
  readonly plan: Plan;
  readonly readAloud: ReadsAloud;
}

/**
 * Give the sentences whose controls the plan places at a part of a walk's document, by the part's
 * key, where they stand as `place`, in document order; none elsewhere.
 *
 * @param key The part's key.
 * @param place Where the walk writes them.
 * @param walk The walk.
 * @returns The sentences.
 */
const plannedAt = (
  key: string,
  place: Place,
  walk: Pick<Walk, "spoken">,
): readonly RecordedPart[] => {
  const spoken = walk.spoken.plan.get(key);

  return spoken?.place === place ? spoken.sentences : [];
};

/**
 * Make the controls the plan places at a part of a walk's document, now, as the walk writes them,
 * each named as reading `part` by the page's namer and keyed `read-aloud-<n>` by its place among
 * them.
 *
 * @param key The part's key.
 * @param place Where the walk writes them.
 * @param part The part they read, which names them.
 * @param walk The walk.
 * @returns The controls, none where the plan places none there.
 */
const controlsAt = (
  key: string,
  place: Place,
  part: SpokenPart,
  walk: Pick<Walk, "spoken">,
): readonly ReactNode[] =>
  plannedAt(key, place, walk).map((sentence, index) =>
    walk.spoken.readAloud(sentence, part, `read-aloud-${String(index)}`),
  );

/**
 * Make the controls an element of a walk holds after its own content: each a `readAloudLabel`
 * ({@link controlsAt}); none for an element the plan places none after.
 *
 * @param element The element.
 * @param walk The walk where it stands.
 * @returns The controls.
 */
const heldBy = (element: BodyElement<RedactedLevel>, walk: Walk): readonly ReactNode[] =>
  controlsAt(elementKey(element.path), "after", "readAloudLabel", walk);

/**
 * Make the controls a holding places beside an interaction's prompt or one of its choices, which
 * the island writes there: none where the plan places none. A prompt's and a choice's whole
 * content is one said part (`#plate/speech/said.ts`), so its control stands first, then one for
 * each feedback or template inline it shows in place, its own part, at its end; more than one
 * stand together, as one node.
 *
 * @param holding The document's holding.
 * @param at The prompt or the choice: its key in the plan (`promptKey` and `choiceKey` in
 *   `#plate/read-aloud/placement.ts`).
 * @param part The part it reads, which names it.
 * @param key Its key among its siblings.
 * @returns The control.
 */
export const spokenBeside = (
  holding: Holding,
  at: string,
  part: SpokenPart,
  key: Key,
): Option.Option<ReactNode> => {
  const sentences = plannedAt(at, "beside", { spoken: holding });

  return Option.map(Arr.head(sentences), (first) =>
    sentences.length === 1
      ? holding.readAloud(first, part, key)
      : createElement(
          Fragment,
          { key },
          sentences.map((sentence, index) =>
            holding.readAloud(sentence, part, `read-aloud-${String(index)}`),
          ),
        ),
  );
};

/**
 * Find the first file body nodes name that `assets` gives no address, resolved against the
 * document the nodes are written for: a package URL of an element, through the elements a dropped
 * element holds too, then a MathML formula's own URLs, so the page is refused before any of it is
 * written.
 *
 * @param nodes Every body node a document writes.
 * @param addressing The document's location and the assets.
 * @returns The file's path from the package root, or undefined when every file has an address.
 */
export const missingInNodes = (
  nodes: readonly RedactedNode[],
  addressing: Pick<Addressing, "assets" | "document">,
): string | undefined => {
  for (const element of elementsIn(nodes, true)) {
    const path = missingIn(element, addressing);

    if (path !== undefined) {
      return path;
    }
  }

  for (const node of contentsIn(nodes)) {
    const path = node.element === "math" ? missingInMath(node.node, addressing) : undefined;

    if (path !== undefined) {
      return path;
    }
  }

  return undefined;
};

/**
 * Give the amount every authored heading shifts by: the item's shallowest written heading lands at
 * the configured heading level, and every other keeps its distance from it, so an item that starts
 * at `h2` still starts at the level the host gave (the host owns `h1`).
 *
 * @param nodes Every body node the item writes: its body, then its modal feedback's content.
 * @param headingLevel The configured heading level.
 * @returns The offset, 0 for an item with no heading.
 */
export const headingOffsetOf = (nodes: readonly RedactedNode[], headingLevel: number): number => {
  const levels = elementsIn(nodes, false).flatMap((element) => {
    const level = headingLevelOf(element.tag);

    return level === undefined ? [] : [level];
  });

  return levels.length === 0
    ? 0
    : headingLevel -
        Arr.reduce(levels, Number.POSITIVE_INFINITY, (least, each) => Math.min(least, each));
};

/**
 * Give the tag an authored element renders as: a heading shifted by the offset and capped at
 * `h6`, any other tag unchanged.
 *
 * @param tag The authored local name.
 * @param headingOffset The amount added to a heading's level.
 * @returns The tag to write.
 */
const tagFor = (tag: string, headingOffset: number): string => {
  const level = headingLevelOf(tag);

  return level === undefined ? tag : `h${String(Math.min(6, level + headingOffset))}`;
};

/**
 * Render plate's Notice part: a note naming a feature plate does not show, in the locale's text.
 *
 * @param feature The feature's key in QTI's own spelling, such as `qti-hottext-interaction`.
 * @param locale The locale of plate's text.
 * @param position Where it stands: a `div` at a flow position, a `span` at a phrasing one.
 * @returns The `plate-notice` part.
 */
export const noticeOf = (feature: string, locale: Locale, position: Position): ReactNode =>
  createElement(
    position === "flow" ? "div" : "span",
    { "data-slot": "plate-notice", role: "note" },
    message(locale, "notice", { feature }),
  );

/**
 * Render plate's Feedback part, feedback the item's outcomes show, set apart from the question,
 * with the credit the host graded the attempt by as `data-credit`: one panel for a run of adjacent
 * feedback blocks in their place ({@link feedbackRunOf}), one for the modal feedback after the
 * body, or the review's verdict alone; or a feedback block at a phrasing position, a run of its
 * sentence. Its words are the item's own, but for the verdict and the title of the item's
 * explanation (`#plate/ui/item/feedback.tsx`).
 *
 * @param element Its element: a `div`, a `span` at a phrasing position.
 * @param key Its key among its siblings.
 * @param walk The walk where it stands, whose credit it carries.
 * @param content Its content, rendered.
 * @returns The `plate-feedback` part.
 */
export const feedbackOf = (
  element: "div" | "span",
  key: Key,
  walk: Pick<Walk, "credit">,
  content: readonly ReactNode[],
): ReactNode =>
  createElement(
    element,
    {
      "data-credit": Option.getOrUndefined(walk.credit),
      "data-slot": "plate-feedback",
      key,
    },
    content,
  );

/**
 * One child of an element, with its index among the element's children, which keys it.
 */
interface Placed {
  readonly index: number;
  readonly node: RedactedNode;
}

/**
 * Place body nodes at their indices, every one: the nodes at the top of a walk, or under a parent
 * whose whitespace text stands where it is.
 *
 * @param nodes The body nodes.
 * @returns The placed nodes, in order.
 */
const placed = (nodes: readonly RedactedNode[]): readonly Placed[] =>
  nodes.map((node, index) => ({ index, node }));

/**
 * Place an element's child nodes at their indices: a table's structure drops whitespace text,
 * which HTML moves out of it.
 *
 * @param nodes The child nodes.
 * @param parent The parent element's tag.
 * @returns The placed nodes, in order.
 */
const placedIn = (nodes: readonly RedactedNode[], parent: string): readonly Placed[] =>
  nodes.flatMap((node, index) =>
    textless.has(parent) && node.kind === "text" && collapsedText(node.text) === ""
      ? []
      : [{ index, node }],
  );

/**
 * Tell whether a placed node is an element of a tag.
 *
 * @param entry The placed node.
 * @param tag The tag.
 * @returns Whether its node is an element of that tag.
 */
const isTag = (entry: Placed, tag: string): boolean =>
  entry.node.kind === "element" && entry.node.tag === tag;

/**
 * The wrapper the HTML parser opens around each run of a table's direct children of a tag: a
 * `tbody` around rows, a `colgroup` around columns.
 */
const tableWrappers: readonly (readonly [member: string, wrapper: string])[] = [
  ["tr", "tbody"],
  ["col", "colgroup"],
];

/**
 * A feedback block the page shows, placed among its siblings.
 */
interface PlacedBlock {
  readonly index: number;
  readonly node: BodyElement<RedactedLevel>;
}

/**
 * Placed nodes as a walk at a flow position renders them: each node alone, or a run of adjacent
 * feedback blocks the page shows, which stand in one Feedback part.
 */
type Run =
  | { readonly entry: Placed; readonly kind: "node" }
  | {
      readonly blocks: Arr.NonEmptyReadonlyArray<PlacedBlock>;
      readonly kind: "feedback";
    };

/**
 * Give a placed node as a feedback block the page shows, when it is one.
 *
 * @param entry The placed node.
 * @returns The block, or none.
 */
const blockOf = ({ index, node }: Placed): Option.Option<PlacedBlock> =>
  node.kind === "element" && node.tag === feedbackBlockTag
    ? Option.some({ index, node })
    : Option.none();

/**
 * Group placed nodes into runs: each run of feedback blocks adjacent to one another, with nothing
 * between them but whitespace, which the run drops, is one run; every other node is its own.
 * Whitespace after a run's last block stays after it.
 *
 * @param entries The placed nodes, in order.
 * @returns The runs, in order.
 */
const runsOf = (entries: readonly Placed[]): readonly Run[] => {
  const runs: Run[] = [];
  let blocks: PlacedBlock[] = [];
  let between: Placed[] = [];
  const close = (): void => {
    if (Arr.isArrayNonEmpty(blocks)) {
      runs.push({ blocks, kind: "feedback" });
    }

    for (const each of between.map((entry): Run => ({ entry, kind: "node" }))) {
      runs.push(each);
    }
    blocks = [];
    between = [];
  };

  for (const entry of entries) {
    const block = blockOf(entry);

    if (Option.isSome(block)) {
      between = [];
      blocks.push(block.value);
    } else if (
      blocks.length > 0 &&
      entry.node.kind === "text" &&
      collapsedText(entry.node.text) === ""
    ) {
      between.push(entry);
    } else {
      close();
      runs.push({ entry, kind: "node" });
    }
  }

  close();

  return runs;
};

/**
 * Render placed nodes in order; at a flow position each run of adjacent feedback blocks the page
 * shows stands in one Feedback part ({@link feedbackRunOf}).
 *
 * @param entries The placed nodes.
 * @param walk What the walk carries.
 * @returns The rendered nodes.
 */
const renderedOf = (entries: readonly Placed[], walk: Walk): readonly ReactNode[] =>
  walk.standing === "flow"
    ? runsOf(entries).map((run) =>
        run.kind === "node"
          ? nodeOf(run.entry.node, run.entry.index, walk)
          : feedbackRunOf(run.blocks, walk),
      )
    : entries.map(({ index, node }) => nodeOf(node, index, walk));

/**
 * Render a run of adjacent feedback blocks the page shows at a flow position as one Feedback part,
 * in their place, so the blocks the attempt shows read as one panel rather than a card each: the
 * review's verdict first where the run holds the body's first feedback block (the `verdict` of
 * {@link Scope}'s `body` arm), then each block in the author's order, the item's explanation after
 * its title (`feedbackBlockOf` in `#plate/ui/item/feedback.tsx`), each block's read-aloud control
 * at the top of its content where the plan places it before the block, or after its content where
 * it places it there, inside a table cell. The blocks' content and visibility are the item's: the
 * run only groups and titles them.
 *
 * @param blocks The blocks, in order.
 * @param walk The walk where they stand.
 * @returns The `plate-feedback` part.
 */
const feedbackRunOf = (blocks: Arr.NonEmptyReadonlyArray<PlacedBlock>, walk: Walk): ReactNode => {
  const [first] = blocks;
  const verdict =
    walk.scope.kind === "body"
      ? walk.scope.verdict.pipe(Option.filter(({ at }) => at === first.node))
      : Option.none();

  return feedbackOf("div", `feedback-${String(first.index)}`, walk, [
    ...verdict.pipe(
      Option.map(({ part }) => part),
      Option.toArray,
    ),
    ...blocks.flatMap(({ index, node }) =>
      feedbackBlockOf("div", index, isExplanation(node), Option.none(), walk.locale, [
        ...spokenBefore(elementKey(node.path), walk),
        ...renderedOf(placed(node.children), walk),
        ...heldBy(node, walk),
      ]),
    ),
  ]);
};

/**
 * Render a table's children, each run of rows in a `tbody` and each run of columns in a
 * `colgroup`, as the HTML parser would place them, so the server's elements hydrate as
 * themselves.
 *
 * @param entries The table's children, whitespace already dropped.
 * @param walk The walk below the table.
 * @returns The rendered children.
 */
const tableChildren = (entries: readonly Placed[], walk: Walk): readonly ReactNode[] => {
  const result: ReactNode[] = [];
  let run: Placed[] = [];
  let wrapper: string | undefined;
  const close = (): void => {
    const [first] = run;

    if (wrapper !== undefined && first !== undefined) {
      result.push(
        createElement(wrapper, { key: `${wrapper}-${String(first.index)}` }, renderedOf(run, walk)),
      );
    }

    run = [];
    wrapper = undefined;
  };

  for (const entry of entries) {
    const row = tableWrappers.find(([member]) => isTag(entry, member));

    if (row === undefined) {
      close();
      for (const each of renderedOf([entry], walk)) {
        result.push(each);
      }
    } else {
      const [, around] = row;

      if (around !== wrapper) {
        close();
        wrapper = around;
      }

      run.push(entry);
    }
  }

  close();

  return result;
};

/**
 * The nodes one node below a phrasing position holds itself to, as {@link heldBelow} gives them: the
 * node, and what stands below it at a phrasing position too.
 *
 * @param node The node.
 * @param standing Where it stands.
 * @returns The nodes, in document order.
 */
const heldAt = (node: RedactedNode, standing: Standing): readonly RedactedNode[] => {
  if (isInteraction(node)) {
    return [node];
  }

  switch (node.kind) {
    case "element": {
      if (node.tag === feedbackBlockTag) {
        return [node, ...heldBelow(node.children, standing)];
      }

      return htmlSubset.has(node.tag)
        ? [node, ...heldBelow(node.children, standingBelow(node.tag, standing))]
        : [];
    }
    case "container": {
      return [node, ...heldBelow(node.children, standing)];
    }
    case "content": {
      return [node, ...heldBelow(contentBodyOf(node), standing)];
    }
    case "text":
    case "unsupported": {
      return [node];
    }
  }
};

/**
 * Give the nodes an element at a flow position is the nearest block of: every node below it the
 * walk writes at a phrasing position, in document order, reached through phrasing positions alone.
 * The walk below an element is where {@link standingBelow} stands it, a feedback block's content
 * and a module's container's children stand where the block or container does, and a content
 * node's body where the node does. It stops at a node that stands at a flow position again, such as
 * a table cell's content below the phrasing of its row, since that node, or the block it is, is
 * the nearest block of what it holds, and at an interaction, whose own content is walked apart. So
 * each node below a block has one nearest block, and whatever a block writes after itself for the
 * nodes it holds, a right answer or a glossary disclosure, is written once.
 *
 * @param nodes The nodes, as the redacted body holds them.
 * @param standing Where they stand.
 * @returns The nodes, in document order.
 */
const heldBelow = (nodes: readonly RedactedNode[], standing: Standing): readonly RedactedNode[] =>
  positionOf(standing) === "flow" ? [] : nodes.flatMap((node) => heldAt(node, standing));

/**
 * Give the terms an element at a flow position owns, whose disclosures follow it: the element
 * itself when it references a catalog, and each term it is the nearest block of
 * ({@link heldBelow}).
 *
 * @param element The element.
 * @param inner The walk below it, whose position its children stand at.
 * @returns The terms, in document order.
 */
const ownedTerms = (
  element: BodyElement<RedactedLevel>,
  inner: Walk,
): readonly BodyElement<RedactedLevel>[] =>
  [element, ...heldBelow(element.children, inner.standing)].flatMap((node) =>
    node.kind === "element" && Option.isSome(node.catalog) ? [node] : [],
  );

/**
 * Keep a rendered node that writes something.
 *
 * @param node The node.
 * @returns The node, or none for `null` and `undefined`, which write nothing.
 */
const writtenOf = (node: ReactNode): readonly ReactNode[] =>
  node === null || node === undefined ? [] : [node];

/**
 * Give the right answers that follow an element at a flow position, each the seam writes for an
 * interaction apart from it (`answer` in {@link Scope}'s `body` arm): the answer of each interaction
 * the element is the nearest block of ({@link heldBelow}), in document order, as with the
 * glossary's terms ({@link ownedTerms}). A `p` holding a Text Entry is such an element, so the Text
 * Entry's right answer follows the paragraph and the sentence keeps its shape; a table is none for
 * a Text Entry in one of its cells, which stands at a flow position, its own block, and writes its
 * answer there.
 *
 * @param element The element.
 * @param inner The walk below it, whose position its children stand at.
 * @param walk The walk where it stands, which renders the answers.
 * @returns The answers written, in document order.
 */
const answersAfter = (
  element: BodyElement<RedactedLevel>,
  inner: Walk,
  walk: Walk,
): readonly ReactNode[] => {
  if (walk.scope.kind !== "body") {
    return [];
  }

  const { answer } = walk.scope;

  return heldBelow(element.children, inner.standing)
    .filter(isInteraction)
    .flatMap((interaction, index) => writtenOf(answer(interaction, `answer-${String(index)}`)));
};

/**
 * Give the glossary's disclosures that follow an element at a flow position: one for each term it
 * owns ({@link ownedTerms}) that references a card the glossary keeps, none in a walk with no
 * glossary.
 *
 * @param element The element.
 * @param inner The walk below it, whose position its children stand at.
 * @param walk The walk where it stands.
 * @returns The disclosures, in document order.
 */
const disclosuresAfter = (
  element: BodyElement<RedactedLevel>,
  inner: Walk,
  walk: Walk,
): readonly ReactNode[] => {
  if (walk.scope.kind !== "body") {
    return [];
  }

  const { glossary } = walk.scope;
  const after: Walk = {
    addressing: walk.addressing,
    credit: walk.credit,
    fileAddress: walk.fileAddress,
    formulas: walk.formulas,
    headingOffset: walk.headingOffset,
    locale: walk.locale,
    scope: { kind: "plain" },
    slots: noSlots,
    spoken: noSpoken,
    standing: "flow",
  };

  return ownedTerms(element, inner).flatMap((term, index) =>
    Option.toArray(
      Option.map(glossary(term), (presented) =>
        presented.disclosure(
          (content) => renderedOf(placed(content), after),
          `glossary-${String(index)}`,
        ),
      ),
    ),
  );
};

/**
 * Make read-aloud's controls the plan places before an element, an interaction or a module's
 * container, each as a previous sibling, at the top of what it reads (`placeOf` in
 * `#plate/read-aloud/placement.ts`), as `readAloudText` ({@link controlsAt}): an element's text,
 * an interaction's picture's words; none where the plan places none there. The plan is the one
 * judge of where a control stands, its positions computed once from the body (`referencesIn` in
 * `#plate/read-aloud/references.ts`); the walk asks it at every element, interaction and container
 * it writes, wherever it writes it, a formula's slot among them, and draws what it places whatever
 * the walk's own standing, so no control the plan places is lost and none is drawn where it places
 * none.
 *
 * @param key The element's, the interaction's or the container's key in the plan.
 * @param walk The walk where it stands.
 * @returns The controls, or nothing.
 */
export const spokenBefore = (key: string, walk: Pick<Walk, "spoken">): readonly ReactNode[] =>
  controlsAt(key, "before", "readAloudText", walk);

/**
 * Write the props a term takes from the glossary: the id its disclosure's `summary` is named by,
 * where the author wrote none, and `aria-details` naming the disclosure after any the author named.
 *
 * @param props The props the element writes.
 * @param glossed What the glossary gives the term.
 * @returns The props with the term's.
 */
export const termProps = (props: ReturnType<typeof propsOf>, glossed: Glossed) => {
  const authored = props["aria-details"];

  return {
    ...props,
    "aria-details": Predicate.isString(authored)
      ? `${authored} ${glossed.details}`
      : glossed.details,
    id: glossed.term,
  };
};

/**
 * The elements that may stand as the referent of an `aria-labelledby` and be named from what they
 * hold: text containers, whose role, generic or a paragraph or a label or an inline phrase, takes
 * no name of its own a reader announces in reading, so a name on them is read only where another
 * element's `aria-labelledby` names them. A table, a figure, a list, a heading or a picture names
 * itself, and none of them is labelled from its formulas here.
 */
const referentTags: ReadonlySet<string> = new Set([
  "abbr",
  "b",
  "cite",
  "code",
  "dfn",
  "div",
  "em",
  "i",
  "label",
  "p",
  "q",
  "small",
  "span",
  "strong",
  "sub",
  "sup",
  "var",
]);

/**
 * Name an element that another's `aria-labelledby` may name (it carries an `id`: its author's, or a
 * glossary term's, which its disclosure's summary names) and whose content shows a formula: its
 * content's text with each formula said (`formulaName` in `#plate/content/text.ts`), as its own
 * `aria-label`, never on the `math`. Chrome reads no MathML into a name, `alttext` included, but
 * it reads a referent's own `aria-label` first (accessible name computation, steps 2B and 2C), so
 * the labelled element takes the formula's reading. An author's own `aria-label` stands.
 *
 * @param props The element's props as written.
 * @param element The element, as the redacted body holds it.
 * @param locale The locale of plate's own text.
 * @returns The props, with the name where it is due.
 */
export const referentProps = (
  props: Readonly<Record<string, boolean | string>>,
  element: Pick<BodyElement<RedactedLevel>, "children" | "tag">,
  locale: Locale,
): Readonly<Record<string, boolean | string>> => {
  if (
    !Predicate.isString(props["id"]) ||
    props["aria-label"] !== undefined ||
    !referentTags.has(element.tag)
  ) {
    return props;
  }

  const name = formulaName(element.children, locale);

  return name === undefined ? props : { ...props, "aria-label": name };
};

/**
 * The media elements, which only the one player draws (`Played`, `#plate/ui/player/player.tsx`):
 * the walk hands it each as data (`playedOf`, `#plate/ui/item/played.ts`), its `loop` the
 * author's and no `autoplay`, so nothing sounds that the candidate did not start. A Media hands
 * the player its own media, never to the walk.
 */
const mediaTags: ReadonlySet<string> = new Set(["audio", "video"]);

/**
 * Render an authored element and its subtree, a table inside plate's Table part (`plate-table`),
 * or, for one outside the HTML subset, what the interaction whose content it is renders in its
 * place, else nothing; a feedback block the page shows ({@link feedbackBlockTag}) is plate's
 * Feedback part ({@link feedbackOf}), its content walked where the block stands: here only at a
 * phrasing position, since at a flow position a block stands in its run ({@link renderedOf}). An
 * element at a flow position is preceded by the read-aloud control the plan places before it
 * ({@link spokenBefore}), and in a walk of the body followed by the right answers the seam writes
 * apart from the interactions it holds ({@link answersAfter}), then the glossary's disclosure of
 * each term it owns ({@link ownedTerms}), and a term names its disclosure. An element the plan
 * places a control after holds it after its own children ({@link heldBy}), and one that names a
 * visually hidden description is followed, wherever the walk writes it, by that description's
 * controls (`describedKey` in `#plate/read-aloud/placement.ts`). A picture, in any walk,
 * carries the line `data-plate-unloaded`, the catalog's `pictureUnloaded`, which the stylesheet
 * shows under the picture's words where it fails to load.
 *
 * @param element The element, as the redacted body holds it.
 * @param key Its key among its siblings.
 * @param walk What the walk carries.
 * @returns The element.
 */
const elementOf = (element: BodyElement<RedactedLevel>, key: Key, walk: Walk): ReactNode => {
  if (mediaTags.has(element.tag)) {
    return createElement(Played, {
      key,
      media: playedOf(element, setOn(element, "loop"), walk.fileAddress),
    });
  }

  if (element.tag === feedbackBlockTag) {
    return feedbackOf("span", key, walk, [
      ...renderedOf(placed(element.children), walk),
      ...heldBy(element, walk),
    ]);
  }

  const declared = htmlSubset.get(element.tag);

  if (declared === undefined) {
    return createElement(
      Fragment,
      { key },
      walk.scope.kind === "owned" ? walk.scope.own(element) : undefined,
    );
  }

  const inner: Walk = {
    ...walk,
    standing: standingBelow(element.tag, walk.standing),
  };
  const entries = placedIn(element.children, element.tag);
  const authored = propsOf(element, declared, walk.addressing);
  /**
   * A picture carries the line the stylesheet shows under its words where it fails to load.
   */
  const written =
    element.tag === "img"
      ? { ...authored, "data-plate-unloaded": message(walk.locale, "pictureUnloaded") }
      : authored;
  const glossed = walk.scope.kind === "body" ? walk.scope.glossary(element) : Option.none();
  const attributes = referentProps(
    Option.match(glossed, {
      onNone: () => written,
      onSome: (term) => termProps(written, term),
    }),
    element,
    walk.locale,
  );
  const tag = tagFor(element.tag, walk.headingOffset);
  const below = (): readonly ReactNode[] =>
    element.tag === "table" ? tableChildren(entries, inner) : renderedOf(entries, inner);
  /**
   * The controls the plan places before the element, made before its children's, so the page's
   * namer names them in the order the page shows them.
   */
  const preceding = spokenBefore(elementKey(element.path), walk);
  /**
   * The element's children, none for a void element: its own, then a stimulus the item places
   * here, since "the stimulus is injected into" the element that names it (implementation guide
   * §3.7.7), then the control the element holds after them, each written in that order, so the
   * page makes, and its namer names, the controls in the order it shows them.
   */
  const children = voidElements.has(element.tag)
    ? undefined
    : [
        ...below(),
        ...(walk.scope.kind === "body" ? Option.toArray(walk.scope.stimulus(element)) : []),
        ...heldBy(element, walk),
      ];
  const writtenAt = (at: Key): ReactNode => {
    /**
     * `satisfies` gives the literal React's `Attributes` as its contextual type, so `key` stays a
     * `Key`: without one, React's experimental types (Next loads them) widen `optimisticKey`'s
     * unique symbol to `symbol`, which `Attributes.key` refuses.
     */
    const props = { ...attributes, key: at } satisfies Attributes;

    return children === undefined ? createElement(tag, props) : createElement(tag, props, children);
  };
  /**
   * A table stands in plate's Table part, the box it scrolls sideways in when it is wider than the
   * item, so the page never does (WCAG 1.4.10); the table keeps its own display, and so its
   * semantics, which some engines drop from a table displayed otherwise.
   */
  const elementAt = (at: Key): ReactNode =>
    element.tag === "table"
      ? createElement("div", { "data-slot": "plate-table", key: at }, writtenAt("table"))
      : writtenAt(at);
  /**
   * The controls for the visually hidden description the element names follow it wherever the
   * walk writes it, beside the picture they describe; the right answers and the glossary's
   * disclosures follow an element at a flow position alone; the control the plan places before it
   * precedes it wherever the walk writes it.
   */
  const following = [
    ...controlsAt(describedKey(element.path), "next", "readAloudText", walk),
    ...(walk.standing === "flow"
      ? [...answersAfter(element, inner, walk), ...disclosuresAfter(element, inner, walk)]
      : []),
  ];

  return preceding.length === 0 && following.length === 0
    ? elementAt(key)
    : createElement(Fragment, { key }, preceding, elementAt("block"), following);
};

/**
 * Render an interaction of the walk through the seam: at a flow position it is its own block, so
 * the right answer the seam writes for it apart from it (`answer` in {@link Scope}'s `body` arm)
 * follows it there, and read-aloud's controls for the said parts of its own children, the words of
 * its picture, precede it where the plan places them there ({@link spokenBefore}). At a phrasing
 * position it stands alone: its parent may admit no control beside it.
 *
 * @param interaction The interaction, as the redacted body holds it.
 * @param key Its key among its siblings.
 * @param walk What the walk carries.
 * @returns What the seam renders.
 * @throws {NestedInteraction} In a walk of an interaction's own content.
 */
const interactionOf = (
  interaction: Interaction<RedactedLevel>,
  key: Key,
  walk: Walk,
): ReactNode => {
  if (walk.scope.kind !== "body") {
    throw new NestedInteraction({ kind: interaction.kind });
  }

  /**
   * The controls before it are made first, so the page's namer names them before any the
   * interaction's island holds, in the order the page shows them.
   */
  const preceding = spokenBefore(interactionKey(interaction), walk);
  const rendered = walk.scope.interaction(interaction, key);
  /**
   * The right answer the seam writes apart follows an interaction at a flow position alone; the
   * control the plan places before it precedes it wherever the walk writes it.
   */
  const following =
    walk.standing === "flow" ? writtenOf(walk.scope.answer(interaction, "answer")) : [];

  return preceding.length === 0 && following.length === 0
    ? rendered
    : createElement(Fragment, { key }, preceding, rendered, following);
};

/**
 * Render a module's container through the seam.
 *
 * @param node The container's node.
 * @param key Its key among its siblings.
 * @param walk What the walk carries.
 * @returns What the seam renders.
 * @throws {UnrenderedNode} In a walk with no container view, which is a walk of an interaction's
 *   own content.
 */
const containerOf = (
  node: ContainerNode<ContainerKind, RedactedLevel>,
  key: Key,
  walk: Walk,
): ReactNode => {
  if (walk.scope.kind !== "body") {
    throw new UnrenderedNode({ detail: `a container of ${node.module}` });
  }

  /**
   * The controls before it are made first, so the page's namer names them before its children's.
   */
  const preceding = spokenBefore(containerKey(node), walk);
  const rendered = walk.scope.container(node, {
    children: () => renderedOf(placed(node.children), walk),
    key,
    walk,
  });

  return preceding.length === 0 ? rendered : createElement(Fragment, { key }, preceding, rendered);
};

/**
 * Render a body-placed content module's node through its view in `#plate/ui/item/contents/`, by
 * its element, with the payload node its module's `copy` gives: one case per module of
 * `bodyModules` (`#plate/content/modules.ts`); a formula after the controls the plan places before
 * it ({@link spokenBefore}), where it is a part of its own, and a rubric block between the controls
 * the plan places before it and those it places after its content, which its content body's own
 * runs hold.
 *
 * @param node The content module's node.
 * @param key Its key among its siblings.
 * @param walk What the walk carries.
 * @returns What the view renders.
 */
const contentNodeOf = (node: ContentNode<RedactedLevel>, key: Key, walk: Walk): ReactNode => {
  const view: ContentWalk = {
    key,
    nodes: (nodes) => renderedOf(placed(nodes), walk),
    walk,
  };
  const payload = copyContent(node);

  switch (payload.element) {
    case "math": {
      return createElement(Fragment, { key }, [
        ...spokenBefore(elementKey(node.path), walk),
        walk.formulas === "authored" ? mathmlAuthored(payload, view) : mathmlContent(payload, view),
      ]);
    }
    case "qti-rubric-block": {
      return createElement(Fragment, { key }, [
        ...spokenBefore(elementKey(node.path), walk),
        rubricContent(payload, {
          ...view,
          nodes: (nodes) => [
            ...renderedOf(placed(nodes), walk),
            ...controlsAt(elementKey(node.path), "after", "readAloudLabel", walk),
          ],
        }),
      ]);
    }
  }
};

/**
 * Give the slots a run of content's walk draws: the walk's own, and each target of the run that
 * exactly one slot of its formulas names (`slotPlan` in `#plate/ui/item/reach.ts`, by the one rule
 * `slotRun` in `#plate/content/math-slots.ts`), drawn as the walk would draw it where it stands: an
 * interaction through the seam, a gap by its interaction's `own`. A copy writes no slot, so no
 * interaction stands twice on the page.
 *
 * @param nodes The run's body nodes.
 * @param walk The walk where they stand.
 * @returns The slots.
 */
const slotsIn = (nodes: readonly RedactedNode[], walk: Walk): ReadonlyMap<string, Slotted> => {
  const { scope } = walk;

  if (walk.addressing.writing === "copy" || scope.kind === "plain") {
    return walk.slots;
  }

  const planned = [...slotPlan(nodes, scope.kind)].flatMap(
    ([id, target]): readonly (readonly [string, Slotted])[] => {
      if (target.kind === "gap") {
        return scope.kind === "owned"
          ? [[id, { render: () => scope.own(target.node), size: target.size }]]
          : [];
      }

      return scope.kind === "body"
        ? [
            [
              id,
              {
                render: () => [
                  ...spokenBefore(interactionKey(target.node), walk),
                  scope.interaction(target.node, `slot-${id}`),
                ],
                size: target.size,
              },
            ],
          ]
        : [];
    },
  );

  return new Map([...walk.slots, ...planned]);
};

/**
 * Tell whether a formula of the walk draws a body node in its slot, so the walk writes nothing
 * where it stands.
 *
 * @param node The node.
 * @param walk What the walk carries.
 * @returns Whether it is an interaction or a gap the walk's slots hold by its id.
 */
const slottedElsewhere = (node: RedactedNode, walk: Walk): boolean => {
  if (isInteraction(node)) {
    return Option.isSome(node.id) && walk.slots.has(node.id.value);
  }

  if (node.kind !== "element" || node.tag !== "qti-gap") {
    return false;
  }

  const id = node.attributes.find(({ name }) => name === "id")?.value;

  return id !== undefined && walk.slots.has(id);
};

/**
 * Render one body node.
 *
 * @param node The body node, as the redacted body holds it.
 * @param key Its key among its siblings.
 * @param walk What the walk carries.
 * @returns Nothing for a node a formula draws in its slot ({@link slottedElsewhere}); text as
 *   itself, an element ({@link elementOf}), a notice as the Notice part (none in a copy, whose
 *   original tells it: `Addressing.writing`), an interaction or a module's container through the
 *   seam ({@link interactionOf}, {@link containerOf}), a content module's node through its view
 *   ({@link contentNodeOf}).
 */
const nodeOf = (node: RedactedNode, key: Key, walk: Walk): ReactNode => {
  if (slottedElsewhere(node, walk)) {
    return null;
  }

  if (isInteraction(node)) {
    return interactionOf(node, key, walk);
  }

  switch (node.kind) {
    case "element": {
      return elementOf(node, key, walk);
    }
    case "text": {
      return node.text;
    }
    case "unsupported": {
      return walk.addressing.writing === "copy"
        ? null
        : createElement(
            Fragment,
            { key },
            noticeOf(node.feature, walk.locale, positionOf(walk.standing)),
          );
    }
    case "container": {
      return containerOf(node, key, walk);
    }
    case "content": {
      return contentNodeOf(node, key, walk);
    }
  }
};

/**
 * Render a run of body nodes, its formulas drawing in their slots the interactions and gaps of
 * the run they name ({@link slotsIn}).
 *
 * @param nodes The body nodes, as the redacted body holds them.
 * @param walk What the walk carries.
 * @returns The rendered nodes, in order.
 */
export const nodesOf = (nodes: readonly RedactedNode[], walk: Walk): readonly ReactNode[] =>
  renderedOf(placed(nodes), { ...walk, slots: slotsIn(nodes, walk) });

/**
 * Give the first feedback block the page shows at a flow position among body nodes, in document
 * order, as the body walk meets it: below each element the walk writes, each where the walk stands
 * it ({@link standingBelow}), and in each module's container and content node, but in no
 * interaction's own content, whose walk carries no verdict. The review's verdict heads the run
 * that holds it (`verdict` in {@link Scope}'s `body` arm).
 *
 * @param nodes The body nodes.
 * @param standing Where they stand: `"flow"` for the body's own nodes.
 * @returns The block, or none where the body shows none at a flow position.
 */
export const firstFeedbackIn = (
  nodes: readonly RedactedNode[],
  standing: Standing,
): Option.Option<BodyElement<RedactedLevel>> =>
  Arr.findFirst(nodes, (node): Option.Option<BodyElement<RedactedLevel>> => {
    if (isInteraction(node)) {
      return Option.none();
    }

    switch (node.kind) {
      case "element": {
        if (node.tag === feedbackBlockTag) {
          return standing === "flow" ? Option.some(node) : Option.none();
        }

        return htmlSubset.has(node.tag)
          ? firstFeedbackIn(node.children, standingBelow(node.tag, standing))
          : Option.none();
      }
      case "container": {
        return firstFeedbackIn(node.children, standing);
      }
      case "content": {
        return firstFeedbackIn(contentBodyOf(node), standing);
      }
      case "text":
      case "unsupported": {
        return Option.none();
      }
    }
  });
