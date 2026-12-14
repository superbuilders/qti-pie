/**
 * What the server shell hands the interactions' seam (`renderInteraction` in
 * `#plate/ui/item/interactions/index.tsx`) at each interaction of an item's body, beside the
 * interaction paired with its payload node and the mode: an island's context, and a review's.
 *
 * The shell renders plate's own redaction (`redact`) node for node, and pairs each interaction with
 * its payload node (`interactionPayload` in `#plate/payload.ts`), so by the time an interaction is
 * handed over the core has settled everything QTI and the host decide: the seeded shuffle (the
 * configuration's `seed`, the instance and the response), the declaration of each response an
 * island writes, the value each restores, and the template and feedback content the record shows.
 *
 * @module
 */
import type { FileAddress } from "#plate/ui/item/played.ts";
import type { SpokenPart } from "#plate/read-aloud/naming.ts";
import type { Option } from "effect";
import type { Key, ReactNode } from "react";
import type { TextEntryKeypad } from "#plate/configuration.ts";
import type { Instance } from "#plate/instance.ts";
import type { Locale } from "#plate/messages.ts";
import type { BodyElement, RedactedLevel, RedactedNode } from "#plate/model/item.ts";
import type { Value } from "@qti-pie/processing/value.ts";
import type { PartMark } from "#plate/ui/item/interactions/marks.ts";
import type { RecordedPart } from "#plate/speech/said.ts";
import type { Writing } from "#plate/ui/item/html.ts";

/**
 * What read-aloud gives one page: for a said sentence of a document the page shows
 * (`RecordedPart` in `#plate/speech/voiced.ts`), read-aloud's control playing its recording, at
 * the address the host gives its key, named by the part it reads and its place among the page's
 * controls of that part, which the page's one namer gives (`#plate/read-aloud/naming.ts`), and
 * keyed among its siblings. A page that presents no read-aloud plans no control, so asks for none.
 */
export type ReadsAloud = (sentence: RecordedPart, part: SpokenPart, key: Key) => ReactNode;

/**
 * Where a run of content stands, which decides a notice's element: `phrasing`, a `span`, where
 * only phrasing content may stand (a prompt, a choice's content, a label); `flow`, a `div`, where
 * flow content may (the item body, gap match's sentence).
 */
export type Position = "flow" | "phrasing";

/**
 * How a run of content writes its formulas: `drawn`, as plate draws a formula on its page
 * (`content` in `#plate/ui/item/contents/mathml.tsx`); `authored`, each `math` element alone as
 * written, for a Portable Custom Interaction's markup, which QTI 3.0.1 makes available to the PCI's
 * module at runtime as authored (IM 5.106.4): the module's frame shows it with the browser's own
 * MathML, and finds in its markup nothing but what its author wrote.
 */
export type Formulas = "authored" | "drawn";

/**
 * How {@link IslandContext.content} writes a run of an interaction's own content.
 */
export interface ContentOptions {
  /**
   * Render an element the walk cannot render itself: it is called only for an element outside the
   * XSD's HTML subset (`htmlSubset` in `#plate/ui/item/html.ts`), such as gap match's `qti-gap`,
   * which an interaction owns. An element in the subset always renders the walk's way, its
   * children walked, and never reaches here.
   *
   * @param element The element as the redacted body holds it, its attributes and children as
   *   written.
   * @returns The node to stand in its place; undefined drops the element with its subtree, as the
   *   walk drops every element outside the subset when no `own` is given.
   */
  readonly own?: (element: BodyElement<RedactedLevel>) => ReactNode;
  /**
   * Where the content stands, `phrasing` by default.
   */
  readonly position?: Position;
  /**
   * Which writing of the content this is, `original` by default; `copy` for a second writing of
   * content the page shows elsewhere too, which writes none of the author's `id`s
   * (`Addressing.writing` in `#plate/ui/item/html.ts`) and none of the read-aloud controls its
   * elements hold, which the original holds: an element of an interaction's own content holds its
   * control after its own content wherever the run is written, made as the walk writes it, so the
   * page's namer names them in the order the page shows them (`Holding` in
   * `#plate/ui/item/content.tsx`).
   */
  readonly writing?: Writing;
  /**
   * How the content writes its formulas, `drawn` by default ({@link Formulas}).
   */
  readonly formulas?: Formulas;
}

/**
 * What an island is handed of the shell's context, beside its payload node and the redacted model
 * node: what the page may know of the render, and none of the server data the shell holds.
 *
 * It has no field for the item model, the record's outcomes, the values a review shows or the
 * solution, so an island's props, which are built from it, the payload node and the model node
 * alone, cannot hold a correct response, a mapping or a template value the redaction withheld:
 * the payload node holds none of them (`#plate/payload.ts`), the redacted body holds none
 * (`redactItem` copies no declaration), the model node of an interaction declares none, and its
 * module's `parse` reaches nothing of the declaration but its type (`BoundDeclaration` in
 * `#plate/interactions/contract.ts`), so a value of any type, a number as much as a string, has no
 * way in. An island reaches nothing else. The shell has no server data to hand while the child
 * answers: `<Item>`'s `answering` mode carries no values and no grade (`ModeProps` in
 * `#plate/ui/props.ts`), and the seam renders an island only from an {@link Rendering}'s
 * `answering` arm, which holds this context and no {@link ReviewContext}, so no object an island
 * is handed holds a field of one.
 */
export interface IslandContext {
  /**
   * The redacted body the render writes, which the shell's names and numberings read
   * (`#plate/ui/item/interactions/labels.ts`).
   */
  readonly body: readonly RedactedNode[];
  /**
   * The author's `class` on this interaction, as written, none when absent or left with no class
   * (`carriedClass` in `#plate/vocabulary.ts`): the island's root carries it, or the review
   * markup's root, since QTI's vocabulary classes (`qti-orientation-*`, `qti-labels-*`,
   * `qti-choices-stacking-*`) style the interaction.
   */
  readonly className: Option.Option<string>;
  /**
   * Write a run of the interaction's own content, a prompt, a choice's content or gap match's
   * sentence, as server React elements, with the body's mapping: the XSD's HTML subset and the
   * attributes it declares, `xml:lang` as `lang`, every id and IDREF scoped
   * (`#plate/ui/item/ids.ts`), every package URL as its address in the configuration's `assets`,
   * the item's heading shift, and a notice as plate's Notice part. An interaction among the nodes,
   * which QTI's schema admits nowhere in an interaction's content, is a defect.
   *
   * @param nodes The body nodes, in document order.
   * @param options The elements the interaction owns, and where the content stands.
   * @returns The content.
   */
  readonly content: (nodes: readonly RedactedNode[], options: ContentOptions) => ReactNode;
  /**
   * The signed address of a package file the item names, by the one resolver (`addressOf` in
   * `#plate/speech/spoken.ts`): a Media's sources and tracks, which the player plays from it
   * (`playedOf`, `#plate/ui/item/played.ts`). A file the configuration's assets give no address,
   * or withhold, throws `AssetMissing`: the item fails closed.
   */
  readonly fileAddress: FileAddress;
  /**
   * The instance the host named, which scopes every id and names the entry the item's End Attempts
   * post in.
   */
  readonly instance: Instance;
  /**
   * The locale of plate's own text, which `message` in `#plate/messages.ts` writes the catalog in.
   */
  readonly locale: Locale;
  /**
   * Give read-aloud's control for a choice of the interaction, by its identifier, which the island
   * writes beside the choice: the control playing the choice's said sentence, its whole content
   * (`#plate/speech/said.ts`), where the page's plan places it there (`planOf` in
   * `#plate/read-aloud/placement.ts`), named by the part given and keyed by the key given; none
   * where the page presents no read-aloud and where the choice says nothing.
   *
   * @param identifier The choice's identifier.
   * @param part What the choice is to the child, which names the control.
   * @param key The control's key among its siblings.
   * @returns The control.
   */
  readonly spokenChoice: (
    identifier: string,
    part: SpokenPart,
    key: Key,
  ) => Option.Option<ReactNode>;
  /**
   * Read-aloud's control for the interaction's prompt, playing the prompt's said sentence, its
   * whole content, which `promptAt` writes after the prompt
   * (`#plate/ui/item/interactions/labels.ts`); none where the page presents no read-aloud and where
   * the interaction has no prompt that says anything.
   */
  readonly spokenPrompt: Option.Option<ReactNode>;
  /**
   * The configuration's `textEntryKeypad`: whether a Text Entry's island shows an on-screen keypad
   * under its box.
   */
  readonly textEntryKeypad: TextEntryKeypad;
  /**
   * The configuration's `bankCaption`: whether a Gap Match's and a Graphic Gap Match's bank writes
   * the caption that tells a child to drag a choice into place.
   */
  readonly bankCaption: boolean;
  /**
   * Whether the item references a stimulus, the passage plate shows beside or inside it, which
   * changes the words AlphaTest's player captioned a number line's bank with (`bankCaptionKeyOf` in
   * `#plate/interactions/plot-roles.ts`).
   */
  readonly stimulus: boolean;
}

/**
 * How much of the item's score the attempt shown earned, as the QTI database's credit gives it
 * (the ledger's `AttemptCredit`): `full` when the score reaches its maximum, `none` when it is 0 or
 * below, and `partial` between. Plate computes no credit: the host hands it.
 */
export type Credit = "full" | "none" | "partial";

/**
 * What a review that marks the candidate's answers shows of the correct response: `solution`, all
 * of it, each part the candidate did not give marked `missed` and a Control's right answer written
 * after it; `own`, none of it, so only the candidate's own answers are marked, each right or wrong,
 * and no correct response they did not give appears. "A review that hides the solution marks only
 * the candidate's own response, right or wrong, and never reveals a correct response" (Bjorn's
 * restatement of plate's UI suite's M2, 2026-11-18; spec reading `review-without-solution`). The
 * host shows the solution only where the item session control lets the candidate see it
 * (`show-solution`, information model 7.19.4).
 */
export type Reveals = "own" | "solution";

/**
 * The marks a review draws, as the host hands them: the database's `AttemptMark` rows for the
 * attempt it shows, by response identifier, and what the review shows of the correct response.
 */
export interface GradedMarks {
  readonly parts: Readonly<Record<string, readonly PartMark[]>>;
  readonly reveals: Reveals;
}

/**
 * How the attempt a review shows did, as the host hands it to `<Item>` (`graded` of its `review`
 * mode): the credit its verdict says, and the marks it draws on the candidate's answers. The review
 * shows what it is handed and grades nothing itself: it reads no score, and it judges no answer.
 */
export interface Graded {
  /**
   * The credit the attempt earned, which the review's verdict says (`verdictOf` in
   * `#plate/ui/item/feedback.tsx`) and each feedback part it shows carries; none where the review
   * says none, as where the host hides its feedback (`show-feedback`, information model 7.19.2) or
   * the item's scores cannot say.
   */
  readonly credit: Option.Option<Credit>;
  /**
   * The marks the review draws; none where it marks none.
   */
  readonly marks: Option.Option<GradedMarks>;
}

/**
 * What a review or a solution shows of each response: `answers`, a review's, the candidate's
 * answers, with the marks the host handed (`marks`, none where it handed none); `solution`, the
 * correct responses, which it marks nothing on. Only `<Item>`'s mode decides its kind
 * (`#plate/ui/item/item.tsx`).
 */
export type Shows =
  | { readonly kind: "answers"; readonly marks: Option.Option<GradedMarks> }
  | { readonly kind: "solution" };

/**
 * What the shell hands a review or a solution of an interaction: the island's context and the
 * server data a review reads besides. Only a render in `review` or `solution` makes one
 * ({@link Rendering}); an island is handed its {@link IslandContext}.
 */
export interface ReviewContext extends IslandContext {
  /**
   * What the render shows of each response, and what it marks the shown answers against.
   */
  readonly shows: Shows;
  /**
   * The responses shown, by response identifier: in `review` the candidate's, in `solution` the
   * correct ones.
   */
  readonly values: ReadonlyMap<string, Value>;
}

/**
 * What the shell renders an interaction in: in `answering` its island, from the
 * {@link IslandContext} alone; in `review` and `solution` its server markup, from the
 * {@link ReviewContext}. The mode decides which context exists, so an island's arm holds no server
 * data to leak.
 */
export type Rendering =
  | { readonly context: IslandContext; readonly mode: "answering" }
  | { readonly context: ReviewContext; readonly mode: "review" | "solution" };
