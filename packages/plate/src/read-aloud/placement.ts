/**
 * Where read-aloud's controls stand in a document's body, an item's or a stimulus's: which
 * reference to a catalog holds the catalog's one control, and where it stands. Pure. Every part
 * that can reference a catalog is a {@link Reference}: an element (its `data-catalog-idref`), an
 * interaction's root, its `qti-prompt`, and a choice. One rule places each ({@link placeOf}), total
 * over positions, and one plan keeps, for each catalog, its first placed reference in the body's
 * order ({@link planOf}), so a document draws one control per catalog, however often its body
 * references it: a second reference is valid QTI and reads the same card, so it keeps its words and
 * takes no control. The places:
 *
 * - **Before** an element or an interaction of the body proper at a flow position, outside every
 *   table cell: the control stands as its previous sibling, at the top of what it reads, as
 *   AlphaTest's player put a passage's and a question's control, an interaction's the control for
 *   its prompt; where flow content may stand a `span` may, so the page stays valid whatever the
 *   element is.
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
 * No control stands anywhere below an element that bars every control below it (`barsControls`), a
 * link, a label, a media element and the others there, nor in a run its island writes inside a
 * control, where a control would stand inside another: a choice's content, a chip, a hotspot's
 * image, a Portable Custom Interaction's markup. Such a reference is unplaced.
 *
 * The walk writes each placed control where the catalog keeps a spoken card that gives audio
 * (`#plate/ui/item/content.tsx`).
 *
 * @module
 */
import { Option } from "effect";
import type {
  BodyElement,
  Interaction,
  RedactedLevel,
  ReferencingChoice,
} from "#plate/model/item.ts";
import type { RegionControls } from "#plate/interactions/contract.ts";
import { barsControls, fixedInParent, holdsPhrasing, htmlSubset } from "#plate/ui/item/html.ts";

/**
 * A part of a document's body that may reference a catalog, with where it stands:
 *
 * - `element`: an element, at a `flow` or a `phrasing` position, with the tags of the elements it
 *   stands inside, outermost first, from the body, and the run it stands in: the body proper
 *   (`body`), or a region of an interaction's own content that stands outside or inside every
 *   control of the interaction;
 * - `interaction`: an interaction's root, at a `flow` or a `phrasing` position, `phrasing` too for
 *   one a formula draws in its slot, which no control stands beside;
 * - `prompt`: an interaction's `qti-prompt`;
 * - `choice`: a choice of an interaction, a hotspot or a hottext among them.
 */
export type Reference =
  | {
      readonly element: BodyElement<RedactedLevel>;
      readonly kind: "element";
      readonly run: "body" | RegionControls;
      readonly standing: "flow" | "phrasing";
      readonly within: readonly string[];
    }
  | {
      readonly interaction: Interaction<RedactedLevel>;
      readonly kind: "interaction";
      readonly standing: "flow" | "phrasing";
    }
  | { readonly interaction: Interaction<RedactedLevel>; readonly kind: "prompt" }
  | {
      readonly choice: ReferencingChoice;
      readonly interaction: Interaction<RedactedLevel>;
      readonly kind: "choice";
    };

/**
 * Where a reference's control stands: `before` the element or the interaction, `after` the
 * element's own content, or `beside` the prompt or the choice, which the island writes.
 */
export type Place = "after" | "before" | "beside";

/**
 * The control a placed reference holds: the catalog it reads, and where it stands.
 */
export interface Spoken {
  readonly catalog: string;
  readonly place: Place;
}

/**
 * The controls of a document: each by its reference's key ({@link referenceKey}), the first placed
 * reference to each catalog in the body's order, so no two share a catalog.
 */
export type Plan = ReadonlyMap<string, Spoken>;

/**
 * No control, for a walk that writes none: a copy's, a modal feedback's, a disclosure's.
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
 * Give an interaction's root's key in a plan: its path, which no element shares.
 *
 * @param interaction The interaction.
 * @returns Its root's key.
 */
export const interactionKey = (interaction: Pick<Interaction<RedactedLevel>, "path">): string =>
  interaction.path;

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
    case "prompt": {
      return promptKey(reference.interaction);
    }
    case "choice": {
      return choiceKey(reference.interaction, reference.choice.identifier);
    }
  }
};

/**
 * Give the catalog a reference names: an element's `data-catalog-idref`, an interaction root's,
 * its prompt's and a choice's; none where it names none.
 *
 * @param reference The reference.
 * @returns The catalog.
 */
export const catalogOf = (reference: Reference): Option.Option<string> => {
  switch (reference.kind) {
    case "element": {
      return Option.fromUndefinedOr(reference.element.catalog);
    }
    case "interaction": {
      return reference.interaction.catalog;
    }
    case "prompt": {
      return reference.interaction.promptCatalog;
    }
    case "choice": {
      return reference.choice.catalog;
    }
  }
};

/**
 * Tell whether a tag is a table cell's.
 *
 * @param tag The tag.
 * @returns Whether it is `td` or `th`.
 */
const isCell = (tag: string): boolean => tag === "td" || tag === "th";

/**
 * Give where an element's control stands, as the module tells: none in a run inside a control or
 * below an element that bars controls; `before` one the walk writes as itself at a flow position,
 * which only the body proper gives, outside every cell, and whose parent leaves its place free
 * (`fixedInParent` in `#plate/ui/item/html.ts`: no `span` may stand before a `figcaption` or a
 * `dt`); `after` any other that may hold phrasing content; none for the rest, a void element, a
 * table's or a list's structure and an element the walk does not write as itself among them.
 *
 * @param element The element and where it stands.
 * @returns Its place, none where it holds none.
 */
const elementPlace = (
  element: Extract<Reference, { readonly kind: "element" }>,
): Option.Option<Place> => {
  if (element.run === "inside" || element.within.some(barsControls)) {
    return Option.none();
  }

  if (
    element.standing === "flow" &&
    htmlSubset.has(element.element.tag) &&
    !fixedInParent(element.element.tag) &&
    !element.within.some(isCell)
  ) {
    return Option.some("before");
  }

  return holdsPhrasing(element.element.tag) ? Option.some("after") : Option.none();
};

/**
 * Give where a reference's control stands, by the rule the module tells, whether or not it names a
 * catalog: an element's by {@link elementPlace}; an interaction root's `before` it at a flow
 * position, none at a phrasing one, whose parent may admit no control beside it; a prompt's
 * `beside` it; a choice's `beside` it, but an Inline Choice's, whose `option` admits only text.
 *
 * @param reference The reference.
 * @returns Its place, none where it holds no control.
 */
export const placeOf = (reference: Reference): Option.Option<Place> => {
  switch (reference.kind) {
    case "element": {
      return elementPlace(reference);
    }
    case "interaction": {
      return reference.standing === "flow" ? Option.some("before") : Option.none();
    }
    case "prompt": {
      return Option.some("beside");
    }
    case "choice": {
      return reference.interaction.kind === "inline-choice" ? Option.none() : Option.some("beside");
    }
  }
};

/**
 * Plan a document's controls from its references in the body's order: each that names a catalog
 * and holds a control ({@link placeOf}) whose catalog no reference before it holds, so each catalog
 * holds one control, at its first placed reference.
 *
 * @param references The document's references, in the body's order.
 * @returns The plan.
 */
export const planOf = (references: readonly Reference[]): Plan => {
  const given = new Set<string>();
  const plan = new Map<string, Spoken>();

  for (const reference of references) {
    const spoken = Option.flatMap(catalogOf(reference), (catalog) =>
      given.has(catalog)
        ? Option.none()
        : Option.map(placeOf(reference), (place): Spoken => ({ catalog, place })),
    );

    if (Option.isSome(spoken)) {
      given.add(spoken.value.catalog);
      plan.set(referenceKey(reference), spoken.value);
    }
  }

  return plan;
};
