/**
 * Plate's disclosure pair, read as HTML's own: a `div` of class `plate-details` whose first child
 * is a `div` of class `plate-summary` is, from the moment plate reads the document, a `details`
 * whose `summary` is that child, the pair's two classes dropped ({@link foldedDetails}). The reader
 * adapter (`readSource` in `#plate/document/read.ts`) applies it, so every reader after it, the
 * page's walk, securing, the item model, said text and read-aloud's placement, meets a native
 * `details` and treats it as it treats one authored where it stands: shown closed, its summary the
 * control that opens it, named and announced by the browser; said, summary and body, as one part
 * with its control before it (`wholeParts` in `#plate/speech/said.ts`), or, inside a feedback
 * block, within the feedback's own one part.
 *
 * The pair exists because QTI 3.0.1's XSD admits `details` only in a modal feedback, never in a
 * feedback block's content, while a `div` with a class stands anywhere flow content does. A
 * converter writes the pair where a source held a `details` the XSD refuses there.
 *
 * The pair is closed, and the rewrite is all or nothing: a document whose every pair is lawful
 * ({@link detailsBreachOf}) is read with each rewritten, and no class of the pair stays anywhere in
 * it; a document holding any other use of either class, a pair that breaks a rule, a summary
 * outside a pair, or a class on any other element, is read as written, and `checkAdmitted` leaves
 * it `unchecked` (reason `plate-details`, at each element {@link isStrayDetails} finds), so plate
 * never renders a malformed pair, never shows its fold open, never guesses its summary and never
 * reads a document half rewritten.
 *
 * @module
 * @see https://html.spec.whatwg.org/multipage/interactive-elements.html#the-details-element
 */
import { regex } from "arkregex";
import { Option } from "effect";
import { qtiNamespace, xmlNamespace, xmlnsNamespace } from "#plate/document/source.ts";
import type { SourceAttribute, SourceChild, SourceElement } from "#plate/document/source.ts";
import { tables } from "#plate/validate/tables.ts";
import { carriesRendererClass, classTokensOf, isAuthorData } from "#plate/vocabulary.ts";

/**
 * The classes of the pair.
 */
const pairClasses = ["plate-details", "plate-summary"] as const;

/**
 * The rule a `plate-details` pair breaks:
 *
 * - `summary-first`: the `plate-details` class stands on an element other than a `div`, or on one
 *   that carries `plate-summary` too, or the pair's first child, XML whitespace aside, is no `div`
 *   carrying `plate-summary` alone of the pair's classes;
 * - `summary-content`: the summary holds, at any depth, an element HTML's `summary` takes no part of
 *   here ({@link summaryElements});
 * - `interaction`: the pair stands inside an interaction or holds one, so a closed disclosure would
 *   hide a control of the question from the child, or a press on a choice would open it (an
 *   interaction's own content holds its choices, hottexts and gaps among them);
 * - `conditional`: the pair holds a feedback's or a template's conditional content (a
 *   `qti-feedback-block`, `qti-feedback-inline`, `qti-template-block` or `qti-template-inline`),
 *   which said text and the page show apart, by the outcomes, and a disclosure would hide or say
 *   with its own words;
 * - `body-content`: an element child after the summary is one QTI 3.0.1's XSD does not admit as a
 *   child of `details` ({@link detailsChildren}), so the rewrite would stand it where no
 *   declaration governs it and securing would strip its attributes (below its children, each
 *   element is governed by the same global declaration as under the `div`);
 * - `attribute`: either `div` carries an attribute other than those {@link isKeptAttribute} keeps:
 *   `role` and ARIA's states and properties would override the native disclosure's own role, name
 *   and expanded state, which ARIA in HTML leaves to the browser (no `role` on `details` or
 *   `summary`, and a written `aria-expanded` never follows the fold), and an attribute the XSD
 *   declares on `div` but not on `details` or `summary` (`data-ssml`, `xml:base`) would stand where
 *   no declaration admits it.
 *
 * @see https://www.w3.org/TR/html-aria/#el-details
 * @see https://www.w3.org/TR/html-aria/#el-summary
 */
export type DetailsBreach =
  | "attribute"
  | "body-content"
  | "conditional"
  | "interaction"
  | "summary-content"
  | "summary-first";

/**
 * The elements a `plate-summary` may hold at any depth: those QTI 3.0.1's XSD admits in `summary`
 * (`imsqti_asiv3p0p1_v1p0.xsd`, the `summary` element's content), less the interactive content a
 * summary's own press would contend with (`a`, `audio`, `label`, `object`, `video`), with the parts
 * `picture` and `ruby` hold (`source`; `rb`, `rp`, `rt`, `rtc`). HTML's `summary` takes phrasing
 * content; `details.test.ts` holds this set to the XSD's table.
 *
 * @see https://html.spec.whatwg.org/multipage/interactive-elements.html#the-summary-element
 */
export const summaryElements: ReadonlySet<string> = new Set([
  "abbr",
  "b",
  "bdi",
  "bdo",
  "br",
  "cite",
  "code",
  "dfn",
  "em",
  "i",
  "img",
  "kbd",
  "picture",
  "q",
  "rb",
  "rp",
  "rt",
  "rtc",
  "ruby",
  "samp",
  "small",
  "source",
  "span",
  "strong",
  "sub",
  "sup",
  "var",
]);

/**
 * The children QTI 3.0.1's XSD admits in a `details`, each keyed `{namespace}local`: HTML's flow
 * content, the `summary`, and SSML's elements; no QTI element of its own, no MathML.
 */
const detailsChildren: Readonly<Record<string, unknown>> =
  tables.elements["details"]?.children ?? {};

/**
 * Tell whether an attribute of either `div` of a pair is one the rewrite keeps: a namespace
 * declaration, `xml:lang`, `class`, `id`, `dir`, `lang`, `data-qti-suppress-tts`, or an author
 * `data-*` ({@link isAuthorData}) but `data-ssml`, which the XSD declares on `div` and not on
 * `details` or `summary`; none of these changes what a native disclosure is or does.
 *
 * @param attribute The attribute.
 * @returns Whether the rewrite keeps it.
 */
const isKeptAttribute = (attribute: SourceAttribute): boolean =>
  attribute.namespace === xmlnsNamespace ||
  (attribute.namespace === xmlNamespace && attribute.local === "lang") ||
  (attribute.namespace === "" &&
    (["class", "id", "dir", "lang", "data-qti-suppress-tts"].includes(attribute.local) ||
      (isAuthorData(attribute.local) && attribute.local !== "data-ssml")));

/**
 * The conditional content a body holds in place, shown or hidden by the outcomes.
 */
const conditionals: ReadonlySet<string> = new Set([
  "qti-feedback-block",
  "qti-feedback-inline",
  "qti-template-block",
  "qti-template-inline",
]);

/**
 * Tell whether an attribute is an element's `class`.
 *
 * @param attribute The attribute.
 * @returns Whether it is.
 */
const isClass = (attribute: SourceAttribute): boolean =>
  attribute.namespace === "" && attribute.local === "class";

/**
 * Read an element's `class` as written, none when absent.
 *
 * @param element The element.
 * @returns Its `class`.
 */
const classOf = (element: SourceElement): Option.Option<string> =>
  Option.fromUndefinedOr(element.attributes.find(isClass)?.value);

/**
 * Tell whether an element is a QTI `div` carrying one class of the pair and not the other.
 *
 * @param element The element.
 * @param name The class.
 * @returns Whether it is.
 */
const isPairDiv = (element: SourceElement, name: (typeof pairClasses)[number]): boolean => {
  const classes = classOf(element);

  return (
    element.namespace === qtiNamespace &&
    element.local === "div" &&
    pairClasses.every((each) => carriesRendererClass(classes, each) === (each === name))
  );
};

/**
 * Tell whether a child is XML whitespace, which stands between elements without being content.
 *
 * @param child The child.
 * @returns Whether it is text of spaces, tabs and line ends alone.
 */
const isSpace = (child: SourceChild): boolean =>
  child.kind === "text" && regex("^[ \t\r\n]*$", "u").test(child.text);

/**
 * Tell whether an element below an element, at any depth, meets a test, stopping at the first.
 *
 * @param element The element.
 * @param test The test.
 * @returns Whether one does.
 */
const anyBelow = (element: SourceElement, test: (below: SourceElement) => boolean): boolean =>
  element.children.some(
    (child) => child.kind === "element" && (test(child) || anyBelow(child, test)),
  );

/**
 * Tell whether an element is an interaction: a QTI element whose name ends `-interaction`, the
 * end attempt and the portable custom interaction among them.
 *
 * @param element The element.
 * @returns Whether it is.
 */
const isInteraction = (element: SourceElement): boolean =>
  element.namespace === qtiNamespace && element.local.endsWith("-interaction");

/**
 * Judge an element that carries `plate-details` against the pair's rules, in the order
 * {@link DetailsBreach} lists them. It judges the pair alone: a pair whose rules hold may still
 * stand in a document another use of the classes leaves unread ({@link foldedDetails}).
 *
 * @param element The element carrying `plate-details`.
 * @param withinInteraction Whether it stands inside an interaction.
 * @returns The first rule it breaks, none for a lawful pair.
 */
export const detailsBreachOf = (
  element: SourceElement,
  withinInteraction: boolean,
): Option.Option<DetailsBreach> => {
  const first = element.children.find((child) => !isSpace(child));
  if (
    !isPairDiv(element, "plate-details") ||
    first?.kind !== "element" ||
    !isPairDiv(first, "plate-summary")
  ) {
    return Option.some("summary-first");
  }

  if (
    anyBelow(
      first,
      (below) => below.namespace !== qtiNamespace || !summaryElements.has(below.local),
    )
  ) {
    return Option.some("summary-content");
  }

  if (withinInteraction || anyBelow(element, isInteraction)) {
    return Option.some("interaction");
  }

  if (
    anyBelow(element, (below) => below.namespace === qtiNamespace && conditionals.has(below.local))
  ) {
    return Option.some("conditional");
  }

  if (
    element.children.some(
      (child) =>
        child !== first &&
        child.kind === "element" &&
        !Object.hasOwn(detailsChildren, `{${child.namespace}}${child.local}`),
    )
  ) {
    return Option.some("body-content");
  }

  if (!element.attributes.every(isKeptAttribute) || !first.attributes.every(isKeptAttribute)) {
    return Option.some("attribute");
  }

  return Option.none();
};

/**
 * Rename an element of a pair, the pair's classes dropped from its `class`, the attribute dropped
 * where it held no other.
 *
 * @param element The element.
 * @param local The element's new local name.
 * @param children Its new children.
 * @returns The element renamed, with those children.
 */
const renamed = (
  element: SourceElement,
  local: "details" | "summary",
  children: readonly SourceChild[],
): SourceElement => ({
  ...element,
  attributes: element.attributes.flatMap((attribute) => {
    if (!isClass(attribute)) {
      return [attribute];
    }

    const kept = classTokensOf(attribute.value).filter(
      (token) => !pairClasses.some((each) => each === token),
    );

    return kept.length === 0 ? [] : [{ ...attribute, value: kept.join(" ") }];
  }),
  children,
  local,
});

/**
 * Rewrite every lawful `plate-details` pair at and below an element as HTML's own `details` and
 * `summary`, leaving everything else as written.
 *
 * @param element The element.
 * @param withinInteraction Whether it stands inside an interaction.
 * @returns The element with each lawful pair rewritten; the same element where it holds none.
 */
const folded = (element: SourceElement, withinInteraction: boolean): SourceElement => {
  const within = withinInteraction || isInteraction(element);
  const children = element.children.map((child) =>
    child.kind === "element" ? folded(child, within) : child,
  );

  if (
    isPairDiv(element, "plate-details") &&
    Option.isNone(detailsBreachOf(element, withinInteraction))
  ) {
    const summary = children.findIndex((child) => child.kind === "element");

    return renamed(
      element,
      "details",
      children.map((child, index) =>
        index === summary && child.kind === "element"
          ? renamed(child, "summary", child.children)
          : child,
      ),
    );
  }

  return children.some((child, index) => child !== element.children[index])
    ? { ...element, children }
    : element;
};

/**
 * Tell whether an element carries a class of the pair, on any element of any namespace. Once a
 * document is read ({@link foldedDetails}), such an element is a stray: a pair that broke a rule,
 * a summary outside a pair, or either class anywhere else, and `checkAdmitted` leaves its document
 * unchecked.
 *
 * @param element The element.
 * @returns Whether it carries `plate-details` or `plate-summary`.
 */
export const isStrayDetails = (element: SourceElement): boolean =>
  pairClasses.some((name) => carriesRendererClass(classOf(element), name));

/**
 * Read a document's root with its disclosure pairs as HTML's own, all or nothing: each pair
 * rewritten where every use of the pair's classes in the document is a lawful pair, so none is
 * left; the root as written otherwise, every use left for `checkAdmitted` to find
 * ({@link isStrayDetails}).
 *
 * @param root The document's root, as read.
 * @returns The root with every pair rewritten, or as written.
 */
export const foldedDetails = (root: SourceElement): SourceElement => {
  const rewritten = folded(root, false);

  return isStrayDetails(rewritten) || anyBelow(rewritten, isStrayDetails) ? root : rewritten;
};

/**
 * A stray of the pair: where it stands, as each element's local name and its slot among its
 * parent's element children from 0, and, for an element that carries `plate-details`, the first
 * rule its pair breaks ({@link detailsBreachOf}); none for an element that carries `plate-summary`
 * alone, and none for a lawful pair another use of the classes in the document leaves unread.
 */
export interface StrayDetails {
  readonly breach: Option.Option<DetailsBreach>;
  readonly path: string;
}

/**
 * List the strays of a document read with its pairs folded ({@link foldedDetails}): each element
 * {@link isStrayDetails} finds, in document order, the very elements `checkAdmitted` leaves the
 * document unchecked at (reason `plate-details`).
 *
 * @param root The document's root, as {@link foldedDetails} gives it.
 * @returns The strays, none for a document plate reads every pair of.
 */
export const straysIn = (root: SourceElement): readonly StrayDetails[] => {
  const strays: StrayDetails[] = [];
  const visit = (element: SourceElement, path: string, withinInteraction: boolean): void => {
    if (isStrayDetails(element)) {
      strays.push({
        breach: carriesRendererClass(classOf(element), "plate-details")
          ? detailsBreachOf(element, withinInteraction)
          : Option.none(),
        path,
      });
    }

    const within = withinInteraction || isInteraction(element);
    let slot = 0;
    for (const child of element.children) {
      if (child.kind === "element") {
        visit(child, `${path}/${child.local}[${String(slot)}]`, within);
        slot += 1;
      }
    }
  };
  visit(root, root.local, false);

  return strays;
};
