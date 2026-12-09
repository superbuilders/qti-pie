/**
 * The redaction walk: the allowlist of what the server shell may know about an item.
 *
 * {@link redactItem} copies the parts of an item the page may know into a {@link Redacted}, which
 * the server shell renders node for node. The copy names every field it keeps and never spreads a
 * model object, so a field the model gains reaches the page only when this file names it. It holds
 * no correct response, mapping, processing rule, template rule or feedback content the record
 * hides, nor any outcome or template value but the ones the body's printed variables print, as text
 * and the ones its `param-variable` parameters pass, as their `value`, nor a template or feedback
 * visibility: a template block, inline or choice, and a feedback block, inline or modal feedback,
 * is settled as shown, hidden or withheld before the page sees it. What the page cannot be given,
 * it cannot leak. What each printed variable and parameter prints, and what the record shows, is
 * `#plate/redact/print.ts`'s.
 *
 * A response's default is no secret: it is the value the response holds as its attempt starts,
 * which the candidate sees and may change (spec reading `response-default`). `redactItem` keeps it
 * in the response's binding where an interaction the page shows starts at it, and
 * `startingResponses` (`#plate/starting.ts`) gives the value it starts at, which the host's
 * `<Responses>` starts from.
 *
 * @module
 */
import { Brand, Option, Result } from "effect";
import { defaultView } from "#plate/content/contract.ts";
import type { ContentRedactKit } from "#plate/content/contract.ts";
import {
  contentNodes,
  copyContent,
  redactContent,
  redactItemContent,
} from "#plate/content/modules.ts";
import type { ItemNodesKept } from "#plate/content/modules.ts";
import { outputBudget, textBound } from "#plate/redact/format.ts";
import {
  decideRegions,
  isInteraction,
  redactRegions,
  redactedInteractionsIn,
  referencingChoicesOf,
  regionsOf,
} from "#plate/model/interactions.ts";
import type { Region } from "#plate/model/interactions.ts";
import type {
  BodyElement,
  BodyNode,
  FeedbackContent,
  Interaction,
  Item,
  Nodes,
  PrintedVariable,
  RedactedLevel,
  RedactedNode,
  StructureRubric,
  TemplateContent,
  TestRubrics,
  TestStructure,
} from "#plate/model/item.ts";
import type { RedactRecord, Showing } from "#plate/model/record.ts";
import type { ContainerCardinality, Null, RecordValue, Value } from "@qti-pie/processing/value.ts";
import { own } from "#plate/model/values.ts";
import type { DeliveredBaseType } from "#plate/model/values.ts";
import {
  expandedParameter,
  feedbackShownBy,
  feedbackValuesOf,
  mathText,
  mathValueOf,
  parameterOf,
  parameterText,
  printedText,
  printingOf,
  shownBy,
} from "#plate/redact/print.ts";
import type { Printer } from "#plate/redact/print.ts";
import type { PackagePath } from "#plate/model/url.ts";
import { noSupports } from "@qti-pie/afa-pnp/supports.ts";
import type { Supports } from "@qti-pie/afa-pnp/supports.ts";
import type { OutcomeView } from "#plate/vocabulary.ts";
import type { Accepted, AcceptedStimulus, AcceptedTest } from "#plate/validate/verdict.ts";

/**
 * A response's binding as the page may know it, with no correct response or mapping: for a
 * response of a base type its identifier, base type and cardinality, and for a record response
 * its identifier and the cardinality `record`, since a record has no base type of its own; and the
 * value it starts at, its `defaultValue` ({@link startOf}).
 */
export type ResponseBinding =
  | {
      readonly baseType: DeliveredBaseType;
      readonly cardinality: "single" | ContainerCardinality;
      /**
       * The value the response holds as its attempt starts, which the interaction that binds it
       * shows ({@link startOf}); none for NULL.
       */
      readonly defaultValue: Option.Option<Value>;
      readonly identifier: string;
    }
  | {
      readonly cardinality: "record";
      /**
       * The record the response holds as its attempt starts, which the interaction that binds it
       * shows ({@link startOf}); none for the NULL record.
       */
      readonly defaultValue: Option.Option<Null | RecordValue>;
      readonly identifier: string;
    };

/**
 * The fields of an item the page may know, which {@link redactItem} copies by name.
 *
 * `responses` lists the response bindings, every response but those only content the page does
 * not see binds ({@link RedactedStructure.hiddenOnly}): those of a base type in document order,
 * then the record responses in document order. `src/index.ts` does not export it.
 */
export interface RedactedFields {
  /**
   * The body, at the redacted level: no printed variable, template block or inline, or feedback
   * block or inline at any depth, each settled into its text, its content, nothing or its notice.
   * A feedback block the page shows keeps its place as an element of its own name,
   * {@link feedbackBlockTag}, holding its content, so the page can tell feedback from the question.
   */
  readonly body: readonly RedactedNode[];
  /**
   * The nodes of the elements the item-placed content modules read that the redaction kept, by
   * element, each decided by its module's `redact`; an element's list empty where none was kept.
   */
  readonly content: ItemNodesKept;
  /**
   * The document's location as the host named it.
   */
  readonly document: PackagePath;
  readonly identifier: string;
  /**
   * The root's `xml:lang`.
   */
  readonly lang: Option.Option<string>;
  /**
   * The modal feedback the page shows, in document order ({@link ShownModalFeedback}).
   */
  readonly modalFeedback: readonly ShownModalFeedback[];
  readonly responses: readonly ResponseBinding[];
  /**
   * The paths of the template blocks, template inlines and feedback inlines the page shows, in the
   * body and in the modal feedback shown, whose content stands in their place with no element of
   * their own, as {@link printBody} leaves it, so read-aloud's placement can tell a shown one's
   * said part from a hidden one's (`planOf` in `#plate/read-aloud/placement.ts`). A feedback block
   * the page shows keeps its own element ({@link feedbackBlockTag}) and is not among them.
   */
  readonly shownInPlace: ReadonlySet<string>;
  readonly title: string;
}

/**
 * Why a redaction gives no page: the first printed variable, `param-variable` parameter or
 * `math-variable` MathML token on content the page sees whose text passed a bound and so printed
 * nothing, where the page would show its slot blank. It holds the bound in characters, the
 * variable's identifier (a parameter's or a token's template variable), which limit the bound is,
 * and its path (a token's `math` element's). `limit` is `"text"` with the bound 1,000,000, the
 * most one text may hold, a conversion wider than that included, or `"budget"` with the output
 * budget the redaction ran under, when the printed text passed what remained of it at that
 * variable. It names the limit, not the cause, so it tells the two apart when the budget is
 * 1,000,000 too. `<Item>` refuses such an item with `OutputTooLarge` naming it.
 */
export interface Unprinted {
  readonly bound: number;
  readonly identifier: string;
  readonly limit: "budget" | "text";
  readonly path: string;
}

/**
 * A modal feedback a redaction shows: its content, settled as the body is, its path, and its
 * `title`, none when it has none. One the record shows holds its content; one whose outcome the
 * record holds no value of holds only its notice, `qti-modal-feedback`.
 */
export interface ShownModalFeedback {
  readonly content: readonly RedactedNode[];
  /**
   * Its element's path, the key of the read-aloud control its Feedback part holds.
   */
  readonly path: string;
  readonly title: Option.Option<string>;
}

/**
 * An item with every part the page may not know removed: the body the server shell renders, node
 * for node, and the facts it refuses or titles the page by.
 *
 * The brand is checked in the type: a full {@link Item}, or any object built by hand, does not
 * type-check where a `Redacted` is expected. {@link redactItem} makes one from an item, through
 * {@link brandRedacted}, and the value holds exactly the fields of {@link RedactedFields}.
 */
export type Redacted = Brand.Branded<RedactedFields, "Redacted">;

/**
 * Brand redacted fields as a {@link Redacted}, with no run-time check: the brand is nominal, and
 * gives back the same object.
 *
 * Only {@link redactItem}'s allowlisted copy calls it, and it is private to this module, so no
 * other code can make a `Redacted` the allowlist never saw.
 */
const brandRedacted = Brand.nominal<Redacted>();

/**
 * The feature a printed variable's notice names: its element's name, as for any `qti-*` element
 * the body shows as a notice.
 */
const printedNotice = "qti-printed-variable";

/**
 * The feature a template block's or inline's notice names: its element's name, as for a printed
 * variable.
 */
const templateNotice: Readonly<Record<TemplateContent["kind"], string>> = {
  "template-block": "qti-template-block",
  "template-inline": "qti-template-inline",
};

/**
 * The name of the element a feedback block the page shows stands as in the redacted body, its own
 * name, holding its content in place of its `qti-content-body` and its `identifier` alone, its
 * visibility settled: the server shell writes it in plate's feedback part
 * (`#plate/ui/item/content.tsx`), so the page can tell feedback from the question it follows, where
 * its content alone would read as more of the question, and titles the one whose identifier names
 * the item's explanation (`isExplanation` in `#plate/ui/item/feedback.tsx`).
 */
export const feedbackBlockTag = "qti-feedback-block";

/**
 * The feature a feedback block's or inline's notice names: its element's name, as for a template
 * block.
 */
const feedbackNotice: Readonly<Record<FeedbackContent["kind"], string>> = {
  "feedback-block": feedbackBlockTag,
  "feedback-inline": "qti-feedback-inline",
};

/**
 * Give the element a feedback block the page shows stands as ({@link feedbackBlockTag}).
 *
 * @param path The block's path.
 * @param identifier The block's `identifier`.
 * @param content Its content, as the page sees it.
 * @returns The element, holding the content and the `identifier` alone.
 */
const shownBlock = (
  path: string,
  identifier: string,
  content: Nodes<RedactedLevel>,
): RedactedNode => ({
  attributes: [{ name: "identifier", value: identifier }],
  catalog: Option.none(),
  children: content,
  kind: "element",
  path,
  stimulus: Option.none(),
  tag: feedbackBlockTag,
});

/**
 * The feature a withheld modal feedback's notice names: its element's name.
 */
const modalNotice = "qti-modal-feedback";

/**
 * The path of an item's root, which the item-placed content modules' kit names as the place of a
 * text it writes: none of them holds MathML of its own, so none writes one there, and the MathML in
 * their body content is walked as body content, under its own path.
 */
const itemPath = "qti-assessment-item";

/**
 * The path of a stimulus's root, which its catalog's kit names as {@link itemPath} names an item's.
 */
const stimulusPath = "qti-assessment-stimulus";

/**
 * The path of a test's root, which its rubric catalogs' kit names as {@link itemPath} names an
 * item's.
 */
const testPath = "qti-assessment-test";

/**
 * What {@link printBody} reads of the document it shows: its body, its modal feedback and its
 * item-placed content, and the template declarations a printed math value and a `param-variable`
 * parameter are read through. An item gives its own; a stimulus declares no variable and holds no
 * modal feedback ({@link redactStimulus}).
 */
type Printed = Pick<Item, "body" | "content" | "modalFeedback" | "templates">;

/**
 * The feature a withheld `param`'s notice names: its element's name, as for a printed variable.
 */
const parameterNotice = "param";

/**
 * What a walk of {@link printBody} writes in place of a printed variable and of a `param-variable`
 * parameter the values cover: `"text"` writes the text each prints or passes, through
 * `formatPrinted`, as {@link redactItem} gives the page, at most `budget` characters of it in all;
 * `"structure"` writes none, for the callers that read only which parts the page shows
 * ({@link redactStructure}); `"slots"` writes none and records every place a value could be
 * written, seen or not, for {@link printedSlotsOf}. Each decides every visibility, binding and
 * notice the same way.
 * Content the page does not see is walked as `"structure"` under either, so it formats nothing and
 * spends none of the budget.
 */
type Writing =
  | { readonly budget: number; readonly kind: "text" }
  | { readonly kind: "slots"; readonly slots: PrintedSlot[] }
  | { readonly kind: "structure" };

/**
 * A place in an item where some rendering may write a template or outcome value as text, as
 * {@link printedSlotsOf} finds it: a printed variable (`printed`), by its node, which holds the
 * attributes it prints by; a `param` whose `value` names a `param-variable` template variable
 * (`parameter`); or a MathML `mi` or `ci` naming a `math-variable` one (`math`), each by the
 * variable and its path (a token's, its `math` element's).
 */
export type PrintedSlot =
  | { readonly kind: "math" | "parameter"; readonly identifier: string; readonly path: string }
  | { readonly kind: "printed"; readonly node: PrintedVariable };

/**
 * The walk that writes no text.
 */
const structureOnly: Writing = { kind: "structure" };

/**
 * The walk that writes each printed text within plate's one output budget ({@link outputBudget}).
 */
const textWithin: Writing = { budget: outputBudget, kind: "text" };

/**
 * Give the `data-catalog-idref` of one node of a redacted body and of the parts within it, as
 * {@link catalogReferencesIn} gives a body's, reading the parts within it through the body walk it
 * is handed.
 *
 * @param node The node.
 * @param within The walk of a list of nodes, {@link catalogReferencesIn}.
 * @returns The references, one per part that carries one.
 */
const catalogReferencesAt = (
  node: RedactedNode,
  within: (nodes: readonly RedactedNode[]) => readonly string[],
): readonly string[] => {
  if (isInteraction(node)) {
    return [
      ...Option.toArray(node.catalog),
      ...Option.toArray(node.promptCatalog),
      ...referencingChoicesOf(node).flatMap((choice) => Option.toArray(choice.catalog)),
      ...regionsOf<RedactedLevel>(node).flatMap((region) => within(region.nodes)),
    ];
  }

  switch (node.kind) {
    case "element": {
      return [...Option.toArray(node.catalog), ...within(node.children)];
    }
    case "container": {
      return within(node.children);
    }
    case "content": {
      return within(contentNodes(copyContent(node)));
    }
    case "text":
    case "unsupported": {
      return [];
    }
  }
};

/**
 * Give the `data-catalog-idref` of every part of a redacted body that carries one, as written: an
 * element's and those within it, a module's container's children's, those of the body content a
 * content node gives the page (its module's `copy` and `content`), and an interaction's root's, its
 * prompt's, each part its module reads one for as the redacted node keeps it
 * (`referencingChoicesOf`) and those its regions' content holds. It reads the redacted body alone,
 * so content the redaction withheld names no catalog (`ItemRedactKit.catalogReferences` in
 * `#plate/content/contract.ts`).
 *
 * @param nodes The redacted body's nodes.
 * @returns The references, one per part that carries one.
 */
const catalogReferencesIn = (nodes: readonly RedactedNode[]): readonly string[] =>
  nodes.flatMap((node) => catalogReferencesAt(node, catalogReferencesIn));

/**
 * A redacted body, and the responses only content the page does not see binds.
 */
interface RedactedBody {
  readonly body: readonly RedactedNode[];
  /**
   * The nodes the item-placed content modules read that their `redact` kept, by element:
   * {@link RedactedFields.content}.
   */
  readonly content: ItemNodesKept;
  /**
   * The modal feedback the page shows: {@link RedactedFields.modalFeedback}.
   */
  readonly modalFeedback: readonly ShownModalFeedback[];
  /**
   * The responses some interaction binds that no interaction of `body` binds, in the order the
   * walk first meets them: {@link RedactedStructure.hiddenOnly}.
   */
  readonly hiddenOnly: ReadonlySet<string>;
  /**
   * The conditional content shown in place: {@link RedactedFields.shownInPlace}.
   */
  readonly shownInPlace: ReadonlySet<string>;
  /**
   * The first printed variable or `param-variable` parameter on content the page sees whose text
   * passed its bound ({@link Unprinted}). Always none under `"structure"`.
   */
  readonly unprinted: Option.Option<Unprinted>;
}

/**
 * Show an item's body from the values given.
 *
 * A printed variable whose value, and whose `base`'s and `index`'s where they name variables, the
 * values hold becomes a text node of what it prints, or nothing when that is empty (a NULL value).
 * One the values do not cover, and every one when there are no values, is withheld behind its
 * notice, `qti-printed-variable` at the variable's path.
 *
 * A template block or inline the values show ({@link shownBy}) leaves its content in its
 * place, and one they hide leaves nothing. One whose template variable the values do not hold, and
 * every one when there are no values, is withheld behind its notice, `qti-template-block` or
 * `qti-template-inline` at its path. A choice the values show keeps its identifier, its content
 * and `fixed`, and no template visibility; one they hide is absent from its interaction. One whose
 * template variable they do not hold, and every choice with a template visibility when there are
 * no values, is absent too.
 *
 * A feedback block or inline is hidden where the page shows no feedback, and else shown, hidden or
 * withheld by the outcome values as a template block or inline is by the template values
 * ({@link feedbackShownBy}), its notice `qti-feedback-block` or `qti-feedback-inline` where the
 * values hold none of its outcome. A feedback inline the values show leaves its
 * content in its place, a run of its sentence; a feedback block they show stands as an element of
 * its own name ({@link feedbackBlockTag}) holding its content, and the walk tells whether the page
 * sees one.
 *
 * A `param` whose `value` names a `param-variable` template variable the values hold passes that
 * value, written as {@link parameterText} writes it, in place of the name; its other attributes
 * stay as written. One whose variable the values do not hold, and every one when there are no
 * values, is withheld behind its notice, `param` at its path. A `param` naming anything else keeps
 * its `value` as written.
 *
 * A MathML `mi` or `ci` whose content names a `math-variable` template variable the values hold
 * becomes an `mn` or a `cn` holding the variable's text, written as a printed variable with no
 * `format` writes it (`mathText` in `#plate/redact/print.ts`), and spends from the budget as a
 * printed variable does, recorded by the variable's identifier at its `math` element's path. One
 * the values do not hold, and every one when there are no values or under `"structure"`, stays as
 * written.
 *
 * The same walk tells which responses only content the page does not see binds. A rendered
 * interaction binds its response on content the page sees or on content it does not; a template
 * block or inline whose content the page does not see (hidden, withheld, or inside content it does
 * not see) binds, on content it does not see, every response its source content binds, a notice's
 * interaction included ({@link TemplateContent.responses}). A response bound on content the page
 * does not see and by no interaction it sees is hidden-only. A notice's interaction on content the
 * page sees binds nothing here, so a response only such notices bind, like one no interaction
 * binds, is never hidden-only.
 *
 * Under `"text"` the walk counts, in walk order, the characters each printed variable and
 * `param-variable` parameter on content the page sees writes, against the budget, and gives the
 * formatter what remains as its bound, so it stops building a text as soon as it would pass it. The
 * first text that passes a bound leaves its slot empty, as NULL's does, and is recorded
 * ({@link Unprinted}), a printed variable by its identifier and a parameter by its template
 * variable's, with its path: with {@link textBound} and the limit `"text"` where it passed the most
 * one text may hold (`formatPrinted`'s `text`), and with the budget and the limit `"budget"` where
 * it passed what remained of it (`bound`). From there the walk formats nothing more, every later
 * printed variable writing nothing and every later parameter passing the empty value, since the
 * page refuses the item at the first. So the walk builds at most the budget's characters of printed
 * text, and one member more. Content the page does not see is walked as under `"structure"`, so it
 * formats nothing and records nothing.
 *
 * Under `"structure"` the walk writes no text: a printed variable the values cover leaves nothing
 * in its place, and a `param-variable` parameter they expand keeps its `value` as written. Every
 * other decision, the hidden-only responses and every interaction and choice shown, is the same as
 * under `"text"`, since none of them reads a printed text.
 *
 * @param item The item, or what a stimulus gives in its place ({@link Printed}).
 * @param root The path of the document's root, where the item-placed content modules' kit records
 *   a text past its bound.
 * @param printing The values the body is shown by, none to withhold every printed variable, every
 *   template block and inline, every choice with a template visibility and every `param-variable`
 *   parameter.
 * @param feedbackBy The outcome values feedback shows by, none where the page shows no feedback
 *   ({@link feedbackValuesOf}).
 * @param writing Whether the walk writes each printed variable's and parameter's text (`"text"`),
 *   within its budget, or none (`"structure"`), or records every slot it meets (`"slots"`).
 * @param supports The supports the host enabled, which each content module's `redact` decides by.
 * @param view The view the item is shown to, which each content module's `redact` decides by.
 * @returns The body, every printed variable its text (nothing under `"structure"`) or its notice,
 *   every template block and inline its content, nothing or its notice, every feedback block and
 *   inline its content (a block's in its element), nothing or its notice, and every
 *   `param-variable` parameter its value (as written under `"structure"`) or its notice; the
 *   responses only content the page does not see binds; and the first text on content the page sees
 *   that passed its bound, none under `"structure"`.
 */
const printBody = (
  item: Printed,
  root: string,
  printing: Option.Option<RedactRecord>,
  feedbackBy: Option.Option<RedactRecord["outcomes"]>,
  writing: Writing,
  supports: Supports,
  view: OutcomeView,
): RedactedBody => {
  /**
   * The responses an interaction the page sees binds, and those content it does not see binds.
   */
  const shownBound = new Set<string>();
  const unseenBound = new Set<string>();
  /**
   * The paths of the conditional content the page sees whose content stands in its place.
   */
  const shownInPlace = new Set<string>();
  /**
   * The first printed variable or parameter on content the page sees whose text passed its bound;
   * the characters of text the walk has printed there; and whether a text passed what remained of
   * the budget, after which the walk prints nothing more.
   */
  let unprinted: Option.Option<Unprinted> = Option.none();
  let spent = 0;
  let exhausted = false;
  /**
   * Give the text a printed variable or a parameter writes, formatted within what remains of the
   * budget and spent from it, or the empty text when it passed its bound, recording it and ending
   * the printing, since the page refuses the item at the first: with the budget as the bound and
   * the limit `"budget"` where the text passed what remained of it, and with {@link textBound} and
   * the limit `"text"` where it passed the most one text may hold. The walk asks for text only on
   * content the page sees, so nothing is formatted, spent or recorded for content it does not see;
   * under `"structure"`, and once printing ended, it gives the empty text without formatting.
   *
   * @param print The printer of the text.
   * @param identifier The printed variable's identifier, or the parameter's template variable's.
   * @param path The printed variable's or the `param`'s path.
   * @returns The text, or the empty text past its bound.
   */
  const written = (print: Printer, identifier: string, path: string): string => {
    if (writing.kind !== "text" || exhausted) {
      return "";
    }

    const { budget } = writing;

    return Result.match(print(budget - spent), {
      onFailure: (passed) => {
        exhausted = true;
        unprinted = Option.some({
          bound: passed === "bound" ? budget : textBound,
          identifier,
          limit: passed === "bound" ? "budget" : "text",
          path,
        });

        return "";
      },
      onSuccess: (text) => {
        spent += text.length;

        return text;
      },
    });
  };

  /**
   * Record responses as bound on content the page sees, or on content it does not.
   *
   * @param responses The responses.
   * @param seen Whether the page sees the content that binds them.
   */
  const bind = (responses: readonly string[], seen: boolean): void => {
    for (const response of responses) {
      (seen ? shownBound : unseenBound).add(response);
    }
  };

  /**
   * Tell whether the values show a region of an interaction: always for content with no template
   * visibility, and for a choice with one, where they decide it shown; one they hide or withhold is
   * not shown.
   *
   * @param region The region.
   * @returns Whether the page sees its content.
   */
  const regionShown = (region: Region): boolean =>
    Option.match(region.shownBy, {
      onNone: () => true,
      onSome: ({ choice, visibility }) =>
        Option.getOrElse(shownBy(printing, visibility, choice), () => false),
    });

  /**
   * The walk over the body: its members call one another through `walk`, as body nodes nest in
   * elements, choices, template and feedback content and content modules' nodes.
   */
  const walk = {
    /**
     * Show a template or feedback block or inline as its values decide it: its content where it
     * stands when they show it, nothing when they hide it, and its notice when they withhold it.
     * Content the page does not see is still walked, unseen, so every response it binds is bound on
     * content the page does not see.
     *
     * @param part The block or inline.
     * @param decided Whether the values show it, none when they withhold it.
     * @param feature Its notice's feature.
     * @param seen Whether the page sees where it stands.
     * @param stands What its content stands as in its place when the values show it: the content
     *   itself, which records its path among those shown in place where the page sees it
     *   ({@link RedactedFields.shownInPlace}), or a feedback block's element holding it
     *   ({@link shownBlock}).
     * @returns The nodes the page is given in its place.
     */
    conditional: (
      part: Pick<TemplateContent, "content" | "identifier" | "path" | "responses">,
      decided: Option.Option<boolean>,
      feature: string,
      seen: boolean,
      stands: "block" | "in-place",
    ): Nodes<RedactedLevel> =>
      Option.match(decided, {
        onNone: (): Nodes<RedactedLevel> => {
          bind(part.responses, false);
          walk.nodes(part.content, false);

          return [{ feature, kind: "unsupported", path: part.path }];
        },
        onSome: (visible) => {
          if (!(seen && visible)) {
            bind(part.responses, false);
          }

          const content = walk.nodes(part.content, seen && visible);

          if (!visible) {
            return [];
          }

          if (stands === "block") {
            return [shownBlock(part.path, part.identifier, content)];
          }

          if (seen) {
            shownInPlace.add(part.path);
          }

          return content;
        },
      }),

    /**
     * Give the kit a content module's `redact` decides by: the text a `math-variable` template
     * variable writes in a MathML token, spent from the budget as a printed variable's is; the walk
     * over the nodes it keeps, as the page sees them; the supports and the view. It holds no
     * record: a module reaches an attempt's value only through a mediated reader that spends the
     * budget and holds to what the page sees, as `mathText` does, so no module can read a value the
     * redaction withholds. The content a module withholds comes back in its redaction, and the walk
     * walks it unseen.
     *
     * @param seen Whether the page sees the module's node.
     * @param path The module's node's path, which a text past its bound is recorded at.
     * @returns The kit.
     */
    contentKit: (seen: boolean, path: string): ContentRedactKit => ({
      mathText: (name) => {
        if (writing.kind === "slots") {
          if (item.templates.get(name)?.mathVariable === true) {
            writing.slots.push({ identifier: name, kind: "math", path });
          }

          return Option.none();
        }

        return seen && writing.kind === "text"
          ? Option.map(mathValueOf(item, printing, name), (value) =>
              written((bound) => mathText(value, bound), name, path),
            )
          : Option.none();
      },
      nodes: (nodes) => walk.nodes(nodes, seen),
      supports,
      view,
    }),

    /**
     * Show a body element from the values: a `param` whose `param-variable` parameter the values
     * withhold becomes its notice, its children walked unseen; any other element keeps its place, a
     * `param`'s `value` expanded from its parameter, and its children are walked as it is seen.
     *
     * @param node The element.
     * @param seen Whether the page sees it.
     * @returns The nodes the page is given in its place.
     */
    element: (node: BodyElement, seen: boolean): Nodes<RedactedLevel> => {
      if (writing.kind === "slots") {
        for (const declaration of Option.toArray(parameterOf(item, node))) {
          writing.slots.push({
            identifier: declaration.identifier,
            kind: "parameter",
            path: node.path,
          });
        }
      }

      const parameter = expandedParameter(item, printing, node);
      const withheld = Option.exists(parameter, Option.isNone);
      const children = walk.nodes(node.children, seen && !withheld);
      if (withheld) {
        return [{ feature: parameterNotice, kind: "unsupported", path: node.path }];
      }

      const attributes = Option.match(Option.flatten(parameter), {
        onNone: () => node.attributes,
        onSome: (expanded) => {
          const value =
            seen && writing.kind === "text"
              ? written(
                  (bound) => parameterText(expanded.value, bound),
                  expanded.identifier,
                  node.path,
                )
              : expanded.identifier;

          return node.attributes.map((attribute) =>
            attribute.name === "value" ? { name: attribute.name, value } : attribute,
          );
        },
      });

      return [
        {
          attributes,
          catalog: node.catalog,
          children,
          kind: node.kind,
          path: node.path,
          stimulus: node.stimulus,
          tag: node.tag,
        },
      ];
    },

    /**
     * Show an interaction from the values: each region's content walked as the page sees it, a
     * region whose choice the values hide or withhold walked unseen, then each such choice decided,
     * kept with its visibility settled where they show it and gone where they hide or withhold it.
     *
     * @param node The interaction.
     * @param seen Whether the page sees it.
     * @returns The interaction the page is given.
     */
    interaction: (node: Interaction, seen: boolean): Interaction<RedactedLevel> => {
      bind([node.response], seen);

      const mapped = redactRegions(node, (region) =>
        walk.nodes(region.nodes, seen && regionShown(region)),
      );

      return decideRegions<RedactedLevel>(mapped, regionShown);
    },
    /**
     * Show one body node from the values, walking content the page does not see as well, so its
     * responses are bound.
     *
     * @param node The body node.
     * @param seen Whether the page sees it.
     * @returns The nodes the page is given in its place.
     */
    node: (node: BodyNode, seen: boolean): readonly RedactedNode[] => {
      if (isInteraction(node)) {
        return [walk.interaction(node, seen)];
      }

      switch (node.kind) {
        case "element": {
          return walk.element(node, seen);
        }
        case "unsupported": {
          return [node];
        }
        case "container": {
          return [
            {
              children: walk.nodes(node.children, seen),
              kind: node.kind,
              module: node.module,
              path: node.path,
            },
          ];
        }
        case "content": {
          const { kept, withheld } = redactContent(node, walk.contentKit(seen, node.path));
          walk.nodes(withheld, false);

          return Option.toArray(kept);
        }
        case "printed-variable": {
          if (writing.kind === "slots") {
            writing.slots.push({ kind: "printed", node });
          }

          return Option.match(
            printing.pipe(Option.flatMap((record) => printedText(node, record))),
            {
              onNone: (): readonly RedactedNode[] => [
                { feature: printedNotice, kind: "unsupported", path: node.path },
              ],
              onSome: (print): readonly RedactedNode[] => {
                const printed = seen ? written(print, node.identifier, node.path) : "";

                return printed === "" ? [] : [{ kind: "text", text: printed }];
              },
            },
          );
        }
        case "template-block":
        case "template-inline": {
          return walk.conditional(
            node,
            shownBy(printing, node.templateVisibility, node.identifier),
            templateNotice[node.kind],
            seen,
            "in-place",
          );
        }
        case "feedback-block": {
          return walk.conditional(
            node,
            feedbackShownBy(feedbackBy, node.feedbackVisibility, node.identifier),
            feedbackNotice[node.kind],
            seen,
            "block",
          );
        }
        case "feedback-inline": {
          return walk.conditional(
            node,
            feedbackShownBy(feedbackBy, node.feedbackVisibility, node.identifier),
            feedbackNotice[node.kind],
            seen,
            "in-place",
          );
        }
        case "text": {
          return [node];
        }
      }
    },
    /**
     * Show body nodes from the values, walking content the page does not see as well, so its
     * responses are bound.
     *
     * @param nodes The body nodes.
     * @param seen Whether the page sees them.
     * @returns The nodes the page is given in their place.
     */
    nodes: (nodes: readonly BodyNode[], seen: boolean): Nodes<RedactedLevel> =>
      nodes.flatMap((node) => walk.node(node, seen)),
  };

  const body = walk.nodes(item.body, true);
  /**
   * Each modal feedback after the body, in document order, as the document holds it. Before
   * response processing has run in the attempt shown, and where the page shows no feedback, none is
   * seen, so its content is walked unseen: its printed variables print nothing.
   */
  const submitted = Option.exists(printing, (record) => record.attempt === "submitted");
  const modalFeedback = item.modalFeedback.flatMap((feedback): readonly ShownModalFeedback[] => {
    const decided = submitted
      ? feedbackShownBy(feedbackBy, feedback.feedbackVisibility, feedback.identifier)
      : Option.some(false);

    return Option.match(decided, {
      onNone: () => {
        walk.nodes(feedback.content, false);

        return [
          {
            content: [{ feature: modalNotice, kind: "unsupported", path: feedback.path }],
            path: feedback.path,
            title: Option.none(),
          },
        ];
      },
      onSome: (visible) => {
        const content = walk.nodes(feedback.content, visible);

        return visible ? [{ content, path: feedback.path, title: feedback.title }] : [];
      },
    });
  });

  const { content, withheld } = redactItemContent(item.content, {
    ...walk.contentKit(true, root),
    catalogReferences: [
      ...catalogReferencesIn(body),
      ...modalFeedback.flatMap((feedback) => catalogReferencesIn(feedback.content)),
    ],
  });
  walk.nodes(withheld, false);

  const hiddenOnly = new Set([...unseenBound].filter((response) => !shownBound.has(response)));

  return {
    body,
    content,
    hiddenOnly,
    modalFeedback,
    shownInPlace,
    unprinted,
  };
};

/**
 * Tell whether an interaction starts at the default of the response it binds (spec reading
 * `response-default`). Every kind does, since a response variable "is set to this value at the
 * start of the first attempt" (QTI 3.0 information model, section 2.2.2.2), but two whose own rule
 * says otherwise, each the kind's rule over the general one: a Choice "is always initialized with
 * no choices selected" (section 2.4.1.1), and of an End Attempt's response "The default value of
 * the response variable is always ignored" (section 2.4.5).
 *
 * @param interaction The interaction.
 * @returns Whether it starts at its response's default.
 */
const startsAtDefault = (interaction: Interaction<RedactedLevel>): boolean =>
  interaction.kind !== "choice" && interaction.kind !== "end-attempt";

/**
 * Give the responses a body's interactions start at their defaults: each one whose first
 * interaction in document order, the one `startingResponses` reads a response's start from, starts
 * at its default ({@link startsAtDefault}).
 *
 * @param body The redacted body.
 * @returns The responses' identifiers.
 */
const startingResponses = (body: readonly RedactedNode[]): ReadonlySet<string> => {
  const first = new Map<string, Interaction<RedactedLevel>>();
  for (const interaction of redactedInteractionsIn(body)) {
    if (!first.has(interaction.response)) {
      first.set(interaction.response, interaction);
    }
  }

  return new Set(
    [...first].flatMap(([response, interaction]) =>
      startsAtDefault(interaction) ? [response] : [],
    ),
  );
};

/**
 * Give the value a response starts at, as the page shows it (spec reading `response-default`): the
 * default the record holds for it, which the QTI database's template processing set at the take,
 * else its declared `qti-default-value`. None for NULL, and none for an item with template
 * processing and no record, since its processing may set another default and nothing here runs it.
 *
 * @param item The item, whose template processing's presence decides a record-less start.
 * @param identifier The response.
 * @param declared Its declared default.
 * @param defaults The defaults of the record the redaction prints from ({@link printingOf}), none
 *   for a page with no record.
 * @returns The value it starts at, or none.
 */
const startOf = (
  item: Pick<Item, "templated">,
  identifier: string,
  declared: Option.Option<Value>,
  defaults: Option.Option<RedactRecord["defaults"]>,
): Option.Option<Value> =>
  Option.match(defaults, {
    onNone: () => (item.templated ? Option.none() : declared),
    onSome: (held) => Option.orElse(own(held, identifier), () => declared),
  }).pipe(Option.filter((value) => value.kind !== "null"));

/**
 * Give the part of the record a redaction prints from that a response's start reads: its
 * defaults, the only part {@link startOf} reads, so a binding is built from nothing else of it.
 *
 * @param printing The record the redaction prints from ({@link printingOf}).
 * @returns Its defaults, none for a page with no record.
 */
const defaultsOf = (
  printing: Option.Option<RedactRecord>,
): Option.Option<RedactRecord["defaults"]> => Option.map(printing, (record) => record.defaults);

/**
 * Give the response bindings a redaction lists: each response the item declares but the
 * hidden-only ones, those of a base type in document order, then the record responses in document
 * order. The item keeps the two kinds in two maps, so their order across the two is not kept.
 *
 * Each holds the value it starts at ({@link startOf}) where the body's first interaction that binds
 * it starts at its default ({@link startsAtDefault}), and none where no interaction of the body
 * binds it, or where that interaction starts empty, so no default reaches the page that no
 * interaction shows. A record response starts at its declared default, which template processing
 * never sets (a rule that would is marked `record-set` and does not run).
 *
 * @param item The item.
 * @param hiddenOnly The responses only content the page does not see binds.
 * @param body The redacted body, whose interactions show the defaults.
 * @param defaults The defaults of the record the redaction prints from ({@link printingOf}).
 * @returns The bindings.
 */
const bindingsShown = (
  item: Item,
  hiddenOnly: ReadonlySet<string>,
  body: readonly RedactedNode[],
  defaults: Option.Option<RedactRecord["defaults"]>,
): readonly ResponseBinding[] => {
  const starting = startingResponses(body);

  return [
    ...[...item.responses.values()].flatMap(
      ({ baseType, cardinality, defaultValue, identifier }): readonly ResponseBinding[] =>
        hiddenOnly.has(identifier)
          ? []
          : [
              {
                baseType,
                cardinality,
                defaultValue: starting.has(identifier)
                  ? startOf(item, identifier, defaultValue, defaults)
                  : Option.none(),
                identifier,
              },
            ],
    ),
    ...[...item.records.values()].flatMap(
      ({ defaultValue, identifier }): readonly ResponseBinding[] =>
        hiddenOnly.has(identifier)
          ? []
          : [
              {
                cardinality: "record",
                defaultValue: starting.has(identifier) ? defaultValue : Option.none(),
                identifier,
              },
            ],
    ),
  ];
};

/**
 * The host's inputs to one redaction beside the item and its record: the supports the host enabled
 * for the candidate and the view the item is shown to. Each content module's `redact` decides by
 * them, so content a view or a support does not show never reaches the page.
 */
export interface RedactOptions {
  /**
   * The accessibility supports the host enabled for the candidate, `noSupports` for none, which
   * decide what catalog content the redacted item holds.
   */
  readonly supports: Supports;
  /**
   * The view the item is shown to, which decides which rubric blocks the redacted item holds.
   */
  readonly view: OutcomeView;
}

/**
 * Copy the parts of an item the page may know: the allowlist, and the only way to make a
 * {@link Redacted} from an item.
 *
 * It copies, each by name, the document location, the identifier, the title, `lang`, the body, and
 * each response's binding but the hidden-only ones ({@link RedactedStructure.hiddenOnly}), with the
 * value it starts at where an interaction the page shows starts at it ({@link bindingsShown}). Each
 * printed variable of the body is copied as the text it prints: the value the record holds for the
 * variable it names, its template value else its outcome value, written by `formatPrinted`
 * (`#plate/redact/format.ts`) through its `format`, `base`, `index`, `power-form` and `delimiter`,
 * a `base` or `index` written as a name read from the record too. A NULL value prints nothing. A
 * printed variable whose value, or whose named `base`'s or `index`'s, the record does not hold
 * stays its notice, `qti-printed-variable`.
 *
 * Each template block and inline, and each choice with a `template-identifier`, is shown or hidden
 * by the template value the record holds ({@link shownBy}): a block or inline shown leaves
 * its content in its place, a hidden one nothing; a choice shown keeps its identifier, content and
 * `fixed`, a hidden one is absent from its interaction, so a shuffled interaction presents the
 * choices that remain under the same key, and its start names none of it. One whose template
 * variable the record does not hold is withheld: a block or inline stays its notice,
 * `qti-template-block` or `qti-template-inline`, and a choice is absent. The redacted item lists no
 * response only content the page does not see binds: `responses`
 * keeps, in document order, every response but those, so a response one interaction binds in a
 * hidden block and another the page sees binds stays, and so does one only a notice on content the
 * page sees binds, or no interaction binds.
 *
 * Feedback shows as `showing` says ({@link Showing}): where the page shows no feedback, no feedback
 * block, inline or modal feedback reaches it; where it shows feedback, each shows as the record's
 * outcome values say ({@link feedbackShownBy}), modal feedback only once response processing has
 * run in the attempt shown.
 *
 * Each `param` whose `value` names a template variable declared `param-variable="true"` passes the
 * value the record holds for it in place of the name, converted as the information model's Param
 * `value` says: an integer by `%i`, and a float and a duration by `%G`, through `formatPrinted`, a
 * boolean as `true` or `false`, a point as its coordinates and a pair or a directed pair as its
 * identifiers, each two separated by one space. One whose variable the record does not hold stays
 * its notice, `param`. Any other `param` keeps its `value` as written.
 *
 * A printed variable, or a `param-variable` parameter, on content the page sees whose text would
 * pass `formatPrinted`'s bound of 1,000,000 characters (a conversion wider than that, or a whole
 * text longer) prints nothing, and the redaction fails with the first the walk meets
 * ({@link Unprinted}): the bound, the printed variable's identifier (a parameter's template
 * variable's), the limit `"text"` and its path, since the page would show the slot blank (`<Item>`
 * throws `OutputTooLarge` for it). The walk formats nothing after it. Content the page does not see
 * formats nothing and never fails it.
 *
 * The printed text is held to plate's one output budget, {@link outputBudget}, 16,777,216
 * characters, counted as a string's `length` counts them. It counts the text each printed variable
 * and `param-variable` parameter on content the page sees writes, in document order, and stops
 * printing at the first whose text would pass what remains, and the redaction fails with it, the
 * budget as its bound and the limit `"budget"`. So a redaction never builds more printed text than
 * the budget, and one member more, however much the item would print.
 *
 * With no record, an item has no values: the QTI database gives every value a page shows, so each
 * of its printed variables, template blocks, template inlines and `param-variable` parameters stays
 * its notice, each of its choices with a template visibility is absent, and no outcome-driven
 * content shows.
 *
 * It never copies an outcome declaration, a correct response, a mapping, the default of a response
 * no interaction it shows starts at, a processing rule, a template rule, a template value or an
 * outcome value it does not print or pass to a parameter, a block's, inline's or choice's template
 * visibility, an override template processing set (the record's part it reads holds none), or a
 * field it does not name.
 *
 * @param document The item document `checkAdmitted` accepted, so no hand-built item is redacted
 *   unsecured.
 * @param options The output budget, the supports and the view ({@link RedactOptions}).
 * @param showing Whether the page shows the item's feedback, and the record of the attempt shown,
 *   whose template values and outcome values its printed variables print and its `param-variable`
 *   parameters pass, and which show or hide its template blocks, inlines and choices, and its
 *   feedback where the page shows it ({@link Showing}).
 * @returns The redacted item, or the first printed text on content the page sees that passed its
 *   bound ({@link Unprinted}).
 */
export const redactItem = (
  document: Accepted,
  options: RedactOptions,
  showing: Showing,
): Result.Result<Redacted, Unprinted> => {
  const { item } = document;
  const printing = printingOf(showing);
  const { body, content, hiddenOnly, modalFeedback, shownInPlace, unprinted } = printBody(
    item,
    itemPath,
    printing,
    feedbackValuesOf(showing),
    textWithin,
    options.supports,
    options.view,
  );

  return Option.match(unprinted, {
    onNone: () =>
      Result.succeed(
        brandRedacted({
          body,
          content,
          document: item.document,
          identifier: item.identifier,
          lang: item.lang,
          modalFeedback,
          responses: bindingsShown(item, hiddenOnly, body, defaultsOf(printing)),
          shownInPlace,
          title: item.title,
        }),
      ),
    onSome: Result.fail,
  });
};

/**
 * What the page is shown of an item's structure under a record: what {@link redactItem} decides,
 * with no printed text. Plate's own, for the callers that read only which interactions, choices
 * and responses the page shows; `src/index.ts` does not export it, and it is no {@link Redacted},
 * so `payload` never takes one.
 */
export interface RedactedStructure {
  /**
   * The body as `redactItem` gives it, but that a printed variable the record covers leaves
   * nothing in its place and a `param-variable` parameter it expands keeps its `value` as written.
   */
  readonly body: readonly RedactedNode[];
  /**
   * The responses only content the page does not see binds, in the order the walk first meets
   * them: those some interaction binds, a rendered interaction anywhere in the body or any
   * interaction, rendered or a notice, inside a template block or inline the record hides or
   * withholds (or one inside content the page does not see), and that no interaction of `body`
   * binds. {@link redactItem} lists none of them in `responses`. A response bound only to a notice
   * on content the page sees, or bound by no interaction, is not among them, so a caller that
   * passes such a response through keeps doing so.
   *
   * @example
   *   // A block shown when T holds A binds SHOWN; a block shown when T holds B binds HIDDEN.
   *   // The record's templates hold { T: identifierA }.
   *   const { hiddenOnly } = redactStructure(item, { record, showFeedback: false });
   *   // Set { "HIDDEN" }
   */
  readonly hiddenOnly: ReadonlySet<string>;
  /**
   * The response bindings, as `redactItem` lists them.
   */
  readonly responses: readonly ResponseBinding[];
}

/**
 * Decide what the page is shown of an item under a record without printing it: the walk
 * {@link redactItem} makes, with every visibility, binding and notice decided as it decides them,
 * that formats no printed variable and no `param-variable` parameter's value. So the interactions
 * and choices of its body, its responses and its hidden-only responses are `redactItem`'s, and its
 * cost does not follow the length of what the item prints.
 *
 * It is for plate's own callers that read only what the page shows, such as `results` and a
 * session's skip rule; `src/index.ts` does not export it. It reads the item as the candidate sees
 * it with no support enabled: no content module binds a response, so the supports and the view
 * change none of what it reads.
 *
 * @example
 *   redactedInteractionsIn(redactStructure(accepted, showing).body);
 *   // the interactions redactItem(accepted, options, showing).body holds, each with the same choices
 *
 * @param document The item document `checkAdmitted` accepted.
 * @param showing Whether the page shows feedback, and the record of the attempt shown, as
 *   `redactItem` takes them.
 * @returns The item's structure as the page is shown it, with no printed text.
 */
export const redactStructure = (document: Accepted, showing: Showing): RedactedStructure => {
  const { item } = document;
  const printing = printingOf(showing);
  const { body, hiddenOnly } = printBody(
    item,
    itemPath,
    printing,
    feedbackValuesOf(showing),
    structureOnly,
    noSupports,
    defaultView,
  );

  return {
    body,
    hiddenOnly,
    responses: bindingsShown(item, hiddenOnly, body, defaultsOf(printing)),
  };
};

/**
 * Give every place in an item where some rendering may write a template or outcome value as text
 * ({@link PrintedSlot}), in walk order: the walk {@link redactItem} makes, with no values, so
 * nothing is printed and every template block and inline, every feedback block, inline and modal
 * feedback and every choice with a template visibility is content the page does not see, which
 * the walk still walks, as it walks what a content module withholds under the supports and the
 * view (`ContentRedactKit.withhold`). So every slot of every rendering is found, whatever its
 * values, its feedback, its supports, its view or its order: the order is a shuffle's, which moves
 * slots and adds none.
 *
 * @param item The item.
 * @returns Its slots, a slot inside a catalog card or a rubric block once for each walk of it.
 */
export const printedSlotsOf = (item: Item): readonly PrintedSlot[] => {
  const slots: PrintedSlot[] = [];
  printBody(
    item,
    itemPath,
    Option.none(),
    Option.none(),
    { kind: "slots", slots },
    noSupports,
    defaultView,
  );

  return slots;
};

/**
 * The fields of a stimulus the page may know, which {@link redactStimulus} copies by name.
 */
export interface RedactedStimulusFields {
  /**
   * The stimulus body, at the redacted level, as {@link RedactedFields.body} is the item's.
   */
  readonly body: readonly RedactedNode[];
  /**
   * The catalogs of the stimulus the redaction kept, as `qti-catalog-info`'s module keeps an
   * item's under the supports the host enabled.
   */
  readonly content: Pick<ItemNodesKept, "qti-catalog-info">;
  /**
   * The stimulus document's location as the host named it, its path from the package root.
   */
  readonly document: PackagePath;
  /**
   * The stimulus root's `xml:lang`.
   */
  readonly lang: Option.Option<string>;
  /**
   * The stimulus root's `title`.
   */
  readonly title: string;
}

/**
 * A stimulus with every part the page may not know removed: the body and catalog the server shell
 * renders beside or inside the item that references it. Branded as {@link Redacted} is, so only
 * {@link redactStimulus} makes one.
 */
export type RedactedStimulus = Brand.Branded<RedactedStimulusFields, "RedactedStimulus">;

/**
 * Brand redacted stimulus fields, with no run-time check. Only {@link redactStimulus} calls it.
 */
const brandStimulus = Brand.nominal<RedactedStimulus>();

/**
 * The variables a stimulus declares: none. "The key feature is that this shared stimulus content
 * must be supplied in the same context for each of the Assessment Items that make use of it"
 * (information model §4.3), so nothing in it reads an item's variables, and the XSD gives a
 * stimulus no declaration of its own.
 */
const undeclared: Pick<Item, "templates"> = {
  templates: new Map(),
};

/**
 * Copy the parts of a stimulus the page may know: the allowlist, and the only way to make a
 * {@link RedactedStimulus}.
 *
 * Its body is walked as {@link redactItem} walks an item's with no record: the stimulus declares no
 * variable ({@link undeclared}), so a printed variable, a template block or inline and a
 * `param-variable` parameter in it stays its notice, and nothing is printed, so no text passes a
 * bound. A feedback block or inline in it is hidden where the page shows no feedback, and else
 * stays its notice, since the stimulus holds no value of its outcome. Its catalogs are resolved
 * under the supports the host enabled for the candidate, as the item's are: a card of a support the
 * host did not enable, its spoken card among them, never reaches the page. It copies, each by name,
 * the document location, `lang`, `title`, the body and the kept catalogs.
 *
 * @param document The stimulus document `checkAdmitted` accepted.
 * @param options The output budget, the supports and the view ({@link RedactOptions}).
 * @param showFeedback Whether the page shows feedback, the item's {@link Showing}'s.
 * @returns The redacted stimulus.
 */
export const redactStimulus = (
  document: AcceptedStimulus,
  options: RedactOptions,
  showFeedback: Showing["showFeedback"],
): RedactedStimulus => {
  const { stimulus } = document;
  const { body, content } = printBody(
    {
      ...undeclared,
      body: stimulus.body,
      content: {
        "qti-assessment-stimulus-ref": [],
        "qti-catalog-info": stimulus.content["qti-catalog-info"],
        "qti-companion-materials-info": [],
      },
      modalFeedback: [],
    },
    stimulusPath,
    Option.none(),
    showFeedback ? Option.some({}) : Option.none(),
    textWithin,
    options.supports,
    options.view,
  );

  return brandStimulus({
    body,
    content: { "qti-catalog-info": content["qti-catalog-info"] },
    document: stimulus.document,
    lang: stimulus.lang,
    title: stimulus.title,
  });
};

/**
 * The fields of a structure's rubric the page may know, which {@link redactTestRubric} copies by
 * name.
 */
export interface RedactedTestRubricFields {
  /**
   * The rubric blocks the redaction kept, each the Rubric Block module's node at the redacted
   * level, as an item body's block is kept: in the body walk's order, the structure's blocks in
   * document order.
   */
  readonly body: readonly RedactedNode[];
  /**
   * The test's catalogs the redaction kept for the structure's kept blocks, as
   * `qti-catalog-info`'s module keeps an item's under the supports the host enabled: each card a
   * kept block's content names, wherever in the test's document the card is held.
   */
  readonly content: Pick<ItemNodesKept, "qti-catalog-info">;
  /**
   * The test document's location as the host named it, its path from the package root.
   */
  readonly document: PackagePath;
  /**
   * The test's identifier, which a refusal names.
   */
  readonly identifier: string;
  readonly structure: TestStructure;
}

/**
 * A structure's rubric with every part the page may not know removed: the blocks and catalogs
 * `<Rubric>` writes as the candidate enters the structure. Branded as {@link Redacted} is, so only
 * {@link redactTestRubric} makes one.
 */
export type RedactedTestRubric = Brand.Branded<RedactedTestRubricFields, "RedactedTestRubric">;

/**
 * Brand redacted rubric fields, with no run-time check. Only {@link redactTestRubric} calls it.
 */
const brandTestRubric = Brand.nominal<RedactedTestRubric>();

/**
 * Copy the parts of a structure's rubric the page may know: the allowlist, and the only way to
 * make a {@link RedactedTestRubric}.
 *
 * Its blocks are walked as {@link redactItem} walks an item body's, the same walk over the same
 * Rubric Block module's nodes: each kept for the view the page is shown to where its `view` names
 * it, its content withheld otherwise. A printed variable prints the test's outcome value it names,
 * which the host hands as the test session holds it when the page is shown, through `formatPrinted`
 * within plate's output budget as an item's do; one whose value the host does not hand
 * stays its notice, `qti-printed-variable`. A test rubric holds no template content (reading
 * `test-rubric-feedback-content`), and the test declares no template variable, so none is printed
 * from one. Feedback has no place in it: none shows. Its catalogs are resolved under the supports
 * the host enabled for the candidate, as an item's are, from the document's one set, so a spoken
 * card reaches the page only where the host enabled the spoken support, and a card is kept only
 * where a kept block names it. It copies, each by name, the document location, the test's
 * identifier, the structure, and the kept blocks and catalogs. It fails with the first text past
 * its bound ({@link Unprinted}), as an item's redaction does.
 *
 * @param document The test document `checkAdmitted` accepted, whose catalogs, location and
 *   identifier the rubric is redacted under.
 * @param rubric The structure's rubric, one of its `test.rubrics`.
 * @param options The output budget, the supports and the view ({@link RedactOptions}).
 * @param outcomes The test's outcome values, by identifier, which its printed variables print.
 * @returns The redacted rubric, or the first printed text that passed its bound
 *   ({@link Unprinted}).
 */
export const redactTestRubric = (
  document: AcceptedTest,
  rubric: StructureRubric,
  options: RedactOptions,
  outcomes: RedactRecord["outcomes"],
): Result.Result<RedactedTestRubric, Unprinted> => {
  const { test } = document;
  const { body, content, unprinted } = printBody(
    {
      ...undeclared,
      body: rubric.blocks,
      content: {
        "qti-assessment-stimulus-ref": [],
        "qti-catalog-info": test.content["qti-catalog-info"],
        "qti-companion-materials-info": [],
      },
      modalFeedback: [],
    },
    testPath,
    Option.some<RedactRecord>({ attempt: "none", defaults: {}, outcomes, templates: {} }),
    Option.none(),
    textWithin,
    options.supports,
    options.view,
  );

  return Option.match(unprinted, {
    onNone: () =>
      Result.succeed(
        brandTestRubric({
          body,
          content: { "qti-catalog-info": content["qti-catalog-info"] },
          document: test.document,
          identifier: test.identifier,
          structure: rubric.structure,
        }),
      ),
    onSome: Result.fail,
  });
};

/**
 * Give every place in a structure's rubric where some showing may write a test outcome as text
 * ({@link PrintedSlot}): the walk {@link redactTestRubric} makes, with no values, so every block,
 * of every view, and every catalog card is walked, as {@link printedSlotsOf} walks an item. A test
 * declares no template variable, so only printed variables are found.
 *
 * @param test The test's rubrics: its catalogs.
 * @param rubric The structure's rubric, one of `test.rubrics`.
 * @returns Its slots.
 */
export const rubricSlotsOf = (
  test: Pick<TestRubrics, "content">,
  rubric: StructureRubric,
): readonly PrintedSlot[] => {
  const slots: PrintedSlot[] = [];
  printBody(
    {
      ...undeclared,
      body: rubric.blocks,
      content: {
        "qti-assessment-stimulus-ref": [],
        "qti-catalog-info": test.content["qti-catalog-info"],
        "qti-companion-materials-info": [],
      },
      modalFeedback: [],
    },
    testPath,
    Option.none(),
    Option.none(),
    { kind: "slots", slots },
    noSupports,
    defaultView,
  );

  return slots;
};
