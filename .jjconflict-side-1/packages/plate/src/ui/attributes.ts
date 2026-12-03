/**
 * The attributes plate writes on an interaction's parts: its state attributes, the `data-*`
 * attributes the stylesheet keys on; what names a group or a control; and what the author wrote on
 * the interaction's root; and what a content root carries that a rule of content keys on. Safe to
 * import on the server and in an island alike.
 *
 * @module
 */
import { Option } from "effect";

/**
 * An author's `data-*` attributes, by name, as the shell writes them on an interaction's root:
 * each one securing kept that plate does not reserve (decision D24).
 */
type AuthorData = Readonly<Record<`data-${string}`, string>>;

/**
 * Write a boolean state as a `data-*` attribute: present and empty while it holds, absent
 * otherwise, as `data-picked` and `data-selected` are.
 *
 * @param on Whether the state holds.
 * @returns The attribute's value, or none to leave it off.
 */
export const flag = (on: boolean): "" | undefined => (on ? "" : undefined);

/**
 * The content roots, by the `data-slot` each writes: the item's (`<Item>`) and a test's or test
 * part's rubric for the candidate (`<Rubric>`), each a root of written QTI content.
 */
export const contentRoots = ["plate-item", "plate-test-rubric"] as const;

/**
 * One content root.
 */
export type ContentRoot = (typeof contentRoots)[number];

/**
 * What a content root is written under that a rule of content may key on: whether the host enabled
 * the candidate's keyword emphasis (A-23), under which the stylesheet emphasises the content's
 * `qti-keyword-emphasis` text, and the language that reaches the content, its document's
 * `xml:lang` as it reaches the root.
 */
export interface ContentFacts {
  readonly keywordEmphasis: boolean;
  readonly lang: Option.Option<string>;
}

/**
 * A content root's attributes: its `data-slot`, which names which root it is; the marker
 * `data-plate-content`, present and empty, the one hook plate's stylesheets select a root of
 * written QTI content by; `data-keyword-emphasis` while the candidate's keyword emphasis holds; and
 * `lang`, the content's language, where it has one. Every content root spreads these and only
 * these of what a content rule keys on, so a rule of content is written once and holds both roots
 * alike: a root that wrote one and not the other could not be built.
 *
 * @param slot Which root.
 * @param facts What it is written under.
 * @returns Its attributes.
 */
export const contentRootOf = (
  slot: ContentRoot,
  facts: ContentFacts,
): {
  readonly "data-keyword-emphasis": "" | undefined;
  readonly "data-plate-content": "";
  readonly "data-slot": ContentRoot;
  readonly lang: string | undefined;
} => ({
  "data-keyword-emphasis": flag(facts.keywordEmphasis),
  "data-plate-content": "",
  "data-slot": slot,
  lang: Option.getOrUndefined(facts.lang),
});

/**
 * The attributes of an item's root that only an interaction's rules key on, beside its content
 * root's ({@link contentRootOf}): `data-mode`, the state the item is shown in, and
 * `data-hotspot-list` and `data-hotspot-picks`, how a graphic interaction draws its list and its
 * picks. A test's rubric holds no interaction (reading `test-rubric-feedback-content`), so it
 * writes none of them, and a rule keyed on one styles nothing a rubric holds.
 */
export const interactionStates = ["data-hotspot-list", "data-hotspot-picks", "data-mode"] as const;

/**
 * The attribute that names a group or a control by the text of other elements: the ids of its
 * prompt, or the author's `aria-labelledby` ids that name an element of the item, scoped.
 */
interface LabelledBy {
  readonly "aria-label"?: never;
  readonly "aria-labelledby": string;
}

/**
 * The attribute that names a group or a control by a text of its own: the author's `aria-label`,
 * or plate's own name for a control nothing else names.
 */
export interface Labelled {
  readonly "aria-label": string;
  readonly "aria-labelledby"?: never;
}

/**
 * No attribute: a group nothing names, which a screen reader announces by its role alone.
 */
export interface Unnamed {
  readonly "aria-label"?: never;
  readonly "aria-labelledby"?: never;
}

/**
 * What names a group or a control that something names, the one attribute to spread on it.
 */
export type Named = Labelled | LabelledBy;

/**
 * What names a group or a control, resolved once on the server
 * (`groupNameOf` in `#plate/ui/item/interactions/labels.ts`): at most one attribute, spread on the
 * part it names, so no island or review weighs the author's names again. A kind's own name type
 * holds only the arms it can take: {@link Named} for a control plate always names.
 */
export type NameAttributes = Named | Unnamed;

/**
 * The author's `class` on an interaction's root, as its island's or review's root carries it:
 * QTI's vocabulary classes (`qti-orientation-*`, `qti-labels-*`, `qti-choices-stacking-*`) style
 * the interaction. Undefined where the author wrote none.
 */
export interface ClassRoot {
  readonly className: string | undefined;
}

/**
 * What the author wrote on an interaction's root that its island's or review's root carries: the
 * class, and the author's `data-*` (decision D24), for every kind whose model holds them, all but a
 * Portable Custom Interaction, whose `data-*` are its properties.
 */
export type DataRoot = AuthorData & ClassRoot;

/**
 * The props every island takes of what the author wrote: `root`, spread on its root, and `naming`,
 * spread on the group or control it names.
 *
 * @template N The names the kind's group or control can take.
 * @template R What the kind's root carries: {@link DataRoot}, or {@link ClassRoot} for a kind whose
 *   model holds no author `data-*`.
 */
export interface Authored<N extends NameAttributes, R extends ClassRoot = DataRoot> {
  readonly naming: N;
  readonly root: R;
}
