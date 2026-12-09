/**
 * Where read-aloud's controls stand in a document's body, an item's or a stimulus's: which part of
 * the body holds the control of each of the document's said sentences (`saidSentences` in
 * `#plate/speech/voiced.ts`), and where it stands. Pure. Every part of the body that may hold a
 * control is a {@link Reference}: an element, a formula, an interaction's root, a module's
 * container, an interaction's `qti-prompt`, and a choice. Each said part names its host, the
 * nearest seat above it, itself among them, that holds a control (`SaidPart.host` in
 * `#plate/speech/said.ts`), by one rule of seats both readers hold ({@link placeAt}), and by the
 * reference's key ({@link referenceKey}); a part no seat would hold is refused at the QC level. So
 * one plan gives each sentence the reference its host names ({@link planOf}), and the page draws
 * one control for each said part it shows, and none for anything else: a control's recording is the
 * part's recorded `spoken` card (`#plate/speech/spoken.ts`). The places:
 *
 * - **Before** an element or an interaction of the body proper at a flow position, outside every
 *   table cell, and a module's container: the control stands as its previous sibling, at the top of
 *   what it reads, an interaction's the control for the words of its picture; where flow content
 *   may stand a `span` may, so the page stays valid whatever the element is. An element whose own
 *   text stands in more than one run, around a block, holds one control for each run, in order.
 * - **After** the own content of an element at any other position, inside a table cell, at a phrasing
 *   position, or in a run of an interaction's own content that stands outside every control of the
 *   interaction (`RegionControls` in `#plate/interactions/contract.ts`), as a slot's label holds
 *   its play icon ("least ▷"): the control, a `span`, stands inside the element, where its parent's
 *   content model never sees it, so the element keeps its place in its line, its cell and its row.
 *   Only an element that may hold phrasing content takes one there (`holdsPhrasing` in
 *   `#plate/ui/item/html.ts`).
 * - **Beside** a prompt or a choice, which its interaction's island writes: after the prompt, and
 *   beside the choice's own part, never an Inline Choice's, whose option admits only text.
 *
 * A feedback block the page shows keeps its element (`feedbackBlockTag` in
 * `#plate/redact/walk.ts`), a block: its control stands before it at a flow position outside every
 * cell, and after its content anywhere else, so it shows only while the block does; inside a
 * choice, whose content holds no control, the choice holds it beside its own. A template block, a
 * template inline and a feedback inline the page shows leave their content in their place with no
 * element of their own (`shownInPlace` of `Redacted`): the seat above holds its part, or, where
 * none above holds one, a body's root among them, the first seat of its content that does. One the
 * page hides holds none: the plan gives a part a control only where the page shows every
 * conditional its path passes through.
 *
 * No control stands anywhere below an element that bars every control below it (`barsControls`), a
 * link, a label, a media element and the others there, nor in a run its island writes inside a
 * control, where a control would stand inside another: a choice's content, a chip, a hotspot's
 * image, a Portable Custom Interaction's markup. A part that stands there names the nearest seat
 * above that holds one. Where none is above, as for a run a body's, a content body's or a rubric
 * block's own children hold, the run's first element is its seat, its control before the run: a
 * picture, an interaction, or a formula, which is a part of its own there. So every said part the
 * page shows is placed, which `placement.test.ts` beside this file holds over every fixture item
 * and every generated one.
 *
 * @module
 */
import { regex } from "arkregex";
import { Option } from "effect";
import type { ContentNode } from "#plate/content/modules.ts";
import type { ContainerKind, RegionControls } from "#plate/interactions/contract.ts";
import type {
  BodyElement,
  ContainerNode,
  Interaction,
  RedactedLevel,
  ReferencingChoice,
} from "#plate/model/item.ts";
import { feedbackBlockTag } from "#plate/redact/walk.ts";
import type { RecordedPart } from "#plate/speech/said.ts";
import { barsControls, fixedInParent, holdsPhrasing, htmlSubset } from "#plate/ui/item/html.ts";

/**
 * A part of a document's body that may hold read-aloud's control, with where it stands:
 *
 * - `element`: an element, with the tags of the elements it stands inside, outermost first, from the
 *   body, and the run it stands in ({@link Run}): the body proper, at a `flow` or a `phrasing`
 *   position, or a region of an interaction's own content that stands outside or inside every
 *   control of the interaction;
 * - `interaction`: an interaction's root, at a `flow` or a `phrasing` position, `phrasing` too for
 *   one a formula draws in its slot, which no control stands beside;
 * - `container`: a module's container, such as a Position Object stage, at a `flow` or a `phrasing`
 *   position;
 * - `block`: the block the page draws for a rubric block or a modal feedback, which holds its content
 *   body's own runs, at its path, as a feedback block's element does, in the body proper;
 * - `formula`: a MathML `math` of the body proper, at a `flow` or a `phrasing` position, with the
 *   tags of the elements it stands inside, whose part is its own where it stands as a block
 *   (`#plate/speech/said.ts`);
 * - `prompt`: an interaction's `qti-prompt`;
 * - `choice`: a choice of an interaction, a hotspot or a hottext among them.
 */
export type Reference =
  | (Run & {
      readonly element: BodyElement<RedactedLevel>;
      readonly kind: "element";
      readonly within: readonly string[];
    })
  | {
      readonly interaction: Interaction<RedactedLevel>;
      readonly kind: "interaction";
      readonly standing: "flow" | "phrasing";
    }
  | {
      readonly container: ContainerNode<ContainerKind, RedactedLevel>;
      readonly kind: "container";
      readonly standing: "flow" | "phrasing";
    }
  | {
      readonly kind: "block";
      readonly path: string;
      readonly standing: "flow" | "phrasing";
      readonly tag: BlockSeat;
      readonly within: readonly string[];
    }
  | {
      readonly formula: ContentNode<RedactedLevel>;
      readonly kind: "formula";
      readonly standing: "flow" | "phrasing";
      readonly within: readonly string[];
    }
  | { readonly interaction: Interaction<RedactedLevel>; readonly kind: "prompt" }
  | {
      readonly choice: ReferencingChoice;
      readonly interaction: Interaction<RedactedLevel>;
      readonly kind: "choice";
    };

/**
 * The run an element stands in: the body proper (`body`), at a `flow` or a `phrasing` position; or
 * a region of an interaction's own content that stands outside or inside every control of the
 * interaction (`RegionControls`), which is phrasing content of the interaction, its island's to
 * lay out, so it holds no standing of its own and no control stands before an element there.
 */
export type Run =
  | { readonly run: "body"; readonly standing: "flow" | "phrasing" }
  | { readonly run: RegionControls };

/**
 * Where a reference's controls stand: `before` the element, the interaction or the container,
 * `after` the element's own content, `beside` the prompt or the choice, which the island writes,
 * or `next` to an element that names a visually hidden description, as its next sibling
 * ({@link describedKey}).
 */
export type Place = "after" | "before" | "beside" | "next";

/**
 * The controls a placed reference holds: where they stand, and the sentence each plays, in
 * document order, one or more.
 */
export interface Spoken {
  readonly place: Place;
  readonly sentences: readonly [RecordedPart, ...RecordedPart[]];
}

/**
 * The controls of a document: each placed reference's, by its key ({@link referenceKey}), so no
 * sentence has two controls.
 */
export type Plan = ReadonlyMap<string, Spoken>;

/**
 * No control, for a walk that writes none: a copy's, a disclosure's, and every walk of a page that
 * presents no read-aloud.
 */
export const noPlan: Plan = new Map();

/**
 * Give an element's key in a plan: its path.
 *
 * @param path The element's path.
 * @returns Its key.
 */
export const elementKey = (path: string): string => path;

/**
 * Give the key in a plan of the controls an element holds for the visually hidden description it
 * names, apart from its own: its path and `described`, apart by a space, which no path holds.
 *
 * @param path The element's path.
 * @returns Its description's key.
 */
export const describedKey = (path: string): string => `${path} described`;

/**
 * Give an interaction's root's key in a plan: its path, which no element shares.
 *
 * @param interaction The interaction.
 * @returns Its root's key.
 */
export const interactionKey = (interaction: Pick<Interaction<RedactedLevel>, "path">): string =>
  interaction.path;

/**
 * Give a container's key in a plan: its path, which no element shares.
 *
 * @param container The container.
 * @returns Its key.
 */
export const containerKey = (container: Pick<ContainerNode, "path">): string => container.path;

/**
 * Give an interaction's prompt's key in a plan: its path and `prompt`, apart by a space, which no
 * path holds.
 *
 * @param interaction The interaction.
 * @returns Its prompt's key.
 */
export const promptKey = (interaction: Pick<Interaction<RedactedLevel>, "path">): string =>
  `${interaction.path} prompt`;

/**
 * Give a choice's key in a plan: its interaction's path and its identifier, which no other choice
 * of the item shares (reading `choice-identifier-scope`).
 *
 * @param interaction The interaction.
 * @param identifier The choice's identifier.
 * @returns Its key.
 */
export const choiceKey = (
  interaction: Pick<Interaction<RedactedLevel>, "path">,
  identifier: string,
): string => `${interaction.path} choice ${identifier}`;

/**
 * Give a reference's key in a plan.
 *
 * @param reference The reference.
 * @returns Its key.
 */
export const referenceKey = (reference: Reference): string => {
  switch (reference.kind) {
    case "element": {
      return elementKey(reference.element.path);
    }
    case "interaction": {
      return interactionKey(reference.interaction);
    }
    case "container": {
      return containerKey(reference.container);
    }
    case "block": {
      return elementKey(reference.path);
    }
    case "formula": {
      return elementKey(reference.formula.path);
    }
    case "prompt": {
      return promptKey(reference.interaction);
    }
    case "choice": {
      return choiceKey(reference.interaction, reference.choice.identifier);
    }
  }
};

/**
 * The steps of every conditional, a feedback's or a template's, a block or an inline: the page
 * shows a part inside one only while it shows the conditional.
 */
const conditionalSteps: ReadonlySet<string> = new Set([
  "qti-template-block",
  "qti-template-inline",
  "qti-feedback-block",
  "qti-feedback-inline",
]);

/**
 * Give a path's last step's name, its index removed.
 *
 * @param path The path.
 * @returns Its last step's name.
 */
const stepOf = (path: string): string => {
  const step = path.slice(path.lastIndexOf("/") + 1);
  const index = step.indexOf("[");

  return index === -1 ? step : step.slice(0, index);
};

/**
 * Give a path's parent's, none for a root's.
 *
 * @param path The path.
 * @returns The parent's path.
 */
const parentOf = (path: string): string | undefined => {
  const slash = path.lastIndexOf("/");

  return slash === -1 ? undefined : path.slice(0, slash);
};

/**
 * Tell whether a tag is a table cell's.
 *
 * @param tag The tag.
 * @returns Whether it is `td` or `th`.
 */
const isCell = (tag: string): boolean => tag === "td" || tag === "th";

/**
 * The blocks the page draws around content of their own, whose control stands before them at a
 * flow position outside every cell and after their content anywhere else: a feedback block's
 * element (`feedbackBlockTag`), a rubric block's `plate-rubric` part and a modal feedback's
 * Feedback part.
 */
export type BlockSeat = typeof feedbackBlockTag | "qti-modal-feedback" | "qti-rubric-block";

/**
 * The {@link BlockSeat}s, by tag.
 */
export const blockSeats: ReadonlySet<string> = new Set<BlockSeat>([
  feedbackBlockTag,
  "qti-modal-feedback",
  "qti-rubric-block",
]);

/**
 * What may hold read-aloud's control, as both readers of a document see it: the body's references
 * (`referencesIn` in `#plate/read-aloud/references.ts`) and the said parts, each of which names
 * the nearest one that holds a control as its host (`#plate/speech/said.ts`). Each is a
 * {@link Reference} without its node: an element by its tag, an interaction's root, a container,
 * a formula, a prompt, a choice.
 */
export type Seat =
  | (Run & {
      readonly kind: "element";
      readonly tag: string;
      readonly within: readonly string[];
    })
  | {
      readonly kind: "formula";
      readonly standing: "flow" | "phrasing";
      readonly within: readonly string[];
    }
  | { readonly inline: boolean; readonly kind: "choice" }
  | { readonly kind: "container" | "interaction"; readonly standing: "flow" | "phrasing" }
  | { readonly kind: "prompt" };

/**
 * Give where a seat's controls stand, the one rule both readers of a document hold: none in a run
 * inside a control or below an element that bars controls (`barsControls`); for an element,
 * `before` one the walk writes as itself at a flow position, which only the body proper gives,
 * outside every cell, and whose parent leaves its place free (`fixedInParent` in
 * `#plate/ui/item/html.ts`: no `span` may stand before a `figcaption` or a `dt`), a block ({@link
 * blockSeats}) `before` at a flow position outside every cell and `after` its content anywhere
 * else, and `after` any other that may hold phrasing content; for a formula, `before` it at a flow
 * position outside every cell, and none elsewhere, since no control stands inside a `math`; for an
 * interaction's root and a container, `before` at a flow position, none at a phrasing one, whose
 * parent may admit no control beside it; for an element of an interaction's own content, which
 * stands at a phrasing position there, `after` a block's content or the content of one that may
 * hold phrasing content; for a prompt `beside` it; for a choice `beside` it, but an Inline
 * Choice's, whose `option` admits only text.
 *
 * @param seat The seat.
 * @returns Its place, none where it holds no control.
 */
export const placeAt = (seat: Seat): Option.Option<Place> => {
  switch (seat.kind) {
    case "element": {
      if (seat.run === "inside" || seat.within.some(barsControls)) {
        return Option.none();
      }

      const flow = seat.run === "body" && seat.standing === "flow";

      if (blockSeats.has(seat.tag)) {
        return flow && !seat.within.some(isCell) ? Option.some("before") : Option.some("after");
      }

      if (
        flow &&
        htmlSubset.has(seat.tag) &&
        !fixedInParent(seat.tag) &&
        !seat.within.some(isCell)
      ) {
        return Option.some("before");
      }

      return holdsPhrasing(seat.tag) ? Option.some("after") : Option.none();
    }
    case "formula": {
      return seat.standing === "flow" &&
        !seat.within.some(barsControls) &&
        !seat.within.some(isCell)
        ? Option.some("before")
        : Option.none();
    }
    case "interaction":
    case "container": {
      return seat.standing === "flow" ? Option.some("before") : Option.none();
    }
    case "prompt": {
      return Option.some("beside");
    }
    case "choice": {
      return seat.inline ? Option.none() : Option.some("beside");
    }
  }
};

/**
 * Give a reference's seat: the reference without its node.
 *
 * @param reference The reference.
 * @returns Its seat.
 */
const seatOf = (reference: Reference): Seat => {
  switch (reference.kind) {
    case "element": {
      return {
        ...(reference.run === "body"
          ? { run: "body", standing: reference.standing }
          : { run: reference.run }),
        kind: "element",
        tag: reference.element.tag,
        within: reference.within,
      };
    }
    case "block": {
      return {
        kind: "element",
        run: "body",
        standing: reference.standing,
        tag: reference.tag,
        within: reference.within,
      };
    }
    case "formula": {
      return { kind: "formula", standing: reference.standing, within: reference.within };
    }
    case "interaction":
    case "container": {
      return { kind: reference.kind, standing: reference.standing };
    }
    case "prompt": {
      return { kind: "prompt" };
    }
    case "choice": {
      return { inline: reference.interaction.kind === "inline-choice", kind: "choice" };
    }
  }
};

/**
 * Give where a reference's controls stand, by the one rule of seats ({@link placeAt}), whatever it
 * locates.
 *
 * @param reference The reference.
 * @returns Its place, none where it holds no control.
 */
export const placeOf = (reference: Reference): Option.Option<Place> => placeAt(seatOf(reference));

/**
 * The class that hides an element from the eye alone (QTI 3.0.1's shared vocabulary,
 * `qti-visually-hidden`), as an image's long description is written (implementation guide 5.1.2:
 * `<div id="…" class="qti-visually-hidden">` that the image's `aria-details` names). Its content is
 * said all the same, since visual hiding is no silence (`#plate/speech/said.ts`), but no control
 * may stand inside it, where none could be seen or pressed.
 */
const visuallyHidden = "qti-visually-hidden";

/**
 * The attributes by which an element names the description of it another element holds, each a
 * list of IDREFs (WAI-ARIA 1.2).
 */
const describing: readonly string[] = ["aria-details", "aria-describedby"];

/**
 * Give an element's attribute as the redacted body holds it, none where it writes none.
 *
 * @param element The element.
 * @param name The attribute's name.
 * @returns Its value.
 */
const attributeOf = (element: BodyElement<RedactedLevel>, name: string): string | undefined =>
  element.attributes.find((attribute) => attribute.name === name)?.value;

/**
 * HTML's ASCII whitespace, which separates a token list's tokens (HTML, "set of space-separated
 * tokens").
 */
const asciiSpaces = regex("[ \\t\\n\\f\\r]+", "u");

/**
 * Give the tokens of a whitespace-separated list.
 *
 * @param value The list, none where there is none.
 * @returns Its tokens.
 */
const tokensOf = (value: string | undefined): readonly string[] =>
  (value ?? "").split(asciiSpaces).filter((token) => token !== "");

/**
 * Give the path of the part of the body a reference stands at: an element's, an interaction's (its
 * root's, its prompt's and its choices') and a container's.
 *
 * @param reference The reference.
 * @returns Its path.
 */
const pathOf = (reference: Reference): string => {
  switch (reference.kind) {
    case "element": {
      return reference.element.path;
    }
    case "block": {
      return reference.path;
    }
    case "formula": {
      return reference.formula.path;
    }
    case "container": {
      return reference.container.path;
    }
    case "interaction":
    case "prompt":
    case "choice": {
      return reference.interaction.path;
    }
  }
};

/**
 * Tell whether a path is an element's own or below it.
 *
 * @param path The path.
 * @param element The element's path.
 * @returns Whether it is.
 */
const isWithin = (path: string, element: string): boolean =>
  path === element || path.startsWith(`${element}/`);

/**
 * Tell whether an element may hold a control as its next sibling: one written as itself, in a run
 * outside every control and below no element that bars controls, whose parent leaves the place
 * after it free (`fixedInParent` in `#plate/ui/item/html.ts`), so a `span` may stand there.
 *
 * @param element The element and where it stands.
 * @returns Whether it may.
 */
const takesNext = (element: Extract<Reference, { readonly kind: "element" }>): boolean =>
  element.run !== "inside" &&
  !element.within.some(barsControls) &&
  htmlSubset.has(element.element.tag) &&
  !fixedInParent(element.element.tag);

/**
 * A visually hidden element of a body ({@link visuallyHidden}), outermost, and the element that
 * names it as its description, where one may hold its controls ({@link takesNext}).
 */
interface Hidden {
  readonly describes: Option.Option<Extract<Reference, { readonly kind: "element" }>>;
  readonly element: Extract<Reference, { readonly kind: "element" }>;
}

/**
 * Find a body's visually hidden elements, each outermost, with the first element in the body's
 * order that names it by its `id` in its `aria-details` or `aria-describedby` and may hold its
 * controls, itself outside every hidden element.
 *
 * @param references The body's references, in the body's order.
 * @returns The hidden elements, in the body's order.
 */
const hiddenIn = (references: readonly Reference[]): readonly Hidden[] => {
  const elements = references.filter(
    (reference): reference is Extract<Reference, { readonly kind: "element" }> =>
      reference.kind === "element",
  );
  const hidden = elements.filter((reference) =>
    tokensOf(attributeOf(reference.element, "class")).includes(visuallyHidden),
  );
  const outermost = hidden.filter(
    (reference) =>
      !hidden.some(
        (other) => other !== reference && isWithin(reference.element.path, other.element.path),
      ),
  );
  const shown = elements.filter(
    (reference) =>
      !outermost.some((each) => isWithin(reference.element.path, each.element.path)) &&
      takesNext(reference),
  );

  return outermost.map((element) => {
    const id = attributeOf(element.element, "id")?.trim();

    return {
      describes: Option.fromUndefinedOr(
        id === undefined || id === ""
          ? undefined
          : shown.find((reference) =>
              describing.some((name) =>
                tokensOf(attributeOf(reference.element, name)).includes(id),
              ),
            ),
      ),
      element,
    };
  });
};

/**
 * Plan a document's controls from its references in the body's order and its said sentences: each
 * reference that holds a control ({@link placeOf}) holds one for each sentence whose host it is
 * (`SaidPart.host`, its {@link referenceKey}) that no reference before it holds, and that stands
 * in no conditional the page hides, so each sentence has one control at most.
 *
 * No control stands inside a visually hidden element, an image's long description
 * ({@link visuallyHidden}): every sentence it holds is held `next` to the element that names it
 * as its description ({@link describedKey}), beside the image it describes, after those of any
 * description before it in the body's order that the same element names, or, where none names
 * it or none that names it may hold a control, by the hidden element itself, where its own place
 * puts them, before it at a flow position.
 *
 * @param references The document's references, in the body's order (`referencesIn` in
 *   `#plate/read-aloud/references.ts`).
 * @param sentences The document's said sentences, in document order.
 * @param inPlace The paths of the conditionals the page shows in place, whose parts the host of
 *   each holds (`shownInPlace` of `Redacted` in `#plate/redact/walk.ts`): none for a stimulus.
 * @returns The plan.
 */
export const planOf = (
  references: readonly Reference[],
  sentences: readonly RecordedPart[],
  inPlace: ReadonlySet<string>,
): Plan => {
  const byHost = new Map<string, RecordedPart[]>();

  for (const sentence of sentences) {
    if (Option.isSome(sentence.host)) {
      const host = sentence.host.value;

      byHost.set(host, [...(byHost.get(host) ?? []), sentence]);
    }
  }

  const given = new Set<RecordedPart>();
  const plan = new Map<string, Spoken>();
  const hidden = hiddenIn(references);
  const blocks = new Set(
    references.flatMap((reference) =>
      reference.kind === "element" && reference.element.tag === feedbackBlockTag
        ? [reference.element.path]
        : [],
    ),
  );
  /**
   * Whether the page shows a sentence's conditionals: each feedback or template element its path
   * passes through is a feedback block the body keeps or a conditional shown in place.
   */
  const shownAt = (path: string): boolean => {
    for (let at: string | undefined = path; at !== undefined; at = parentOf(at)) {
      if (conditionalSteps.has(stepOf(at)) && !inPlace.has(at) && !blocks.has(at)) {
        return false;
      }
    }

    return true;
  };

  for (const { describes, element } of hidden) {
    const [first, ...rest] = sentences.filter(
      (sentence) => isWithin(sentence.path, element.element.path) && shownAt(sentence.path),
    );
    const at = Option.match(describes, {
      onNone: (): Option.Option<{ readonly key: string; readonly place: Place }> =>
        Option.map(
          Option.filter(placeOf(element), (place) => place === "before"),
          (place) => ({ key: referenceKey(element), place }),
        ),
      onSome: (named) => Option.some({ key: describedKey(named.element.path), place: "next" }),
    });

    if (first === undefined || Option.isNone(at)) {
      continue;
    }

    const held = [first, ...rest] as const;

    for (const sentence of held) {
      given.add(sentence);
    }

    const prior = plan.get(at.value.key);

    plan.set(at.value.key, {
      place: at.value.place,
      sentences: prior === undefined ? held : [...prior.sentences, ...held],
    });
  }

  for (const reference of references) {
    if (hidden.some(({ element }) => isWithin(pathOf(reference), element.element.path))) {
      continue;
    }

    const place = placeOf(reference);

    if (Option.isSome(place)) {
      const [first, ...rest] = (byHost.get(referenceKey(reference)) ?? []).filter(
        (sentence) => !given.has(sentence) && shownAt(sentence.path),
      );

      if (first !== undefined) {
        const held = [first, ...rest] as const;

        for (const sentence of held) {
          given.add(sentence);
        }

        plan.set(referenceKey(reference), { place: place.value, sentences: held });
      }
    }
  }

  return plan;
};
