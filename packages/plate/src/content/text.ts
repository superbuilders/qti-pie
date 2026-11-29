/**
 * What an interaction's content says as text, read from its body nodes as the page shows them:
 * whether a chip's or a choice's content shows any text, the text a select's typeahead finds, an
 * image's alternative text, and whether a label's content names anything. The server names a part
 * from these when its content alone would leave it nameless.
 *
 * Two readers are told apart. The placement primitive's announcements and a select's typeahead read
 * a part's text, as `textContent` gives it, then its `aria-label`, and never an image's `alt`, so a
 * chip whose content is a picture needs a `label` of its own ({@link showsText}). A label element,
 * an Inline Choice's `qti-label`, names its control through the accessible-name computation, which
 * does read `alt` and `aria-label` ({@link namesSomething}).
 *
 * @module
 * @see https://www.w3.org/TR/accname-1.2/#comp_name_from_content
 */
import { regex } from "arkregex";
import { Option } from "effect";
import { fractionName, mixedName } from "#plate/content/fraction-names.ts";
import { message, numeral } from "#plate/messages.ts";
import type { Locale } from "#plate/messages.ts";
import { bodyAttributeOf } from "#plate/model/attributes.ts";
import type { MathChild } from "#plate/content/mathml.ts";
import type { BodyAttribute, RedactedNode } from "#plate/model/item.ts";
import { collapsedText } from "#plate/model/whitespace.ts";

/**
 * Tell whether an element is hidden from assistive technology, with all below it.
 *
 * @param attributes The element's attributes.
 * @returns Whether it carries `aria-hidden="true"`.
 */
const hidden = (attributes: readonly BodyAttribute[]): boolean =>
  Option.contains(bodyAttributeOf(attributes, "aria-hidden"), "true");

/**
 * Decimal digits, and nothing else.
 */
const digits = regex("^[0-9]+$", "u");

/**
 * A `linethickness` of zero, a number of zero with or without a unit ("0", "0px", "0.0em"): an
 * `mfrac` drawn with no line is no fraction but a binomial coefficient or a stacked pair, as TeX's
 * `\binom` writes one (MathML 3 §3.3.2.2, `linethickness`), so its tokens are said as written.
 */
const noLine = regex("^[+-]?(?:0+(?:\\.0*)?|\\.0+)[a-z%]*$", "iu");

/**
 * Give the whole number an operand of a fraction writes: an `mn`, alone or as the one child of an
 * `mrow`, whose text is decimal digits alone; none for any other operand.
 *
 * @param operand The operand.
 * @returns The number, undefined where it writes none.
 */
const wholeOf = (operand: MathChild<unknown> | undefined): number | undefined => {
  if (operand?.kind !== "element") {
    return undefined;
  }

  const inner = operand.children.filter(
    (child) => !(child.kind === "text" && child.text.trim() === ""),
  );

  if (operand.local === "mrow") {
    return inner.length === 1 ? wholeOf(inner[0]) : undefined;
  }

  const text = inner.length === 1 && inner[0]?.kind === "text" ? inner[0].text.trim() : "";

  return operand.local === "mn" && digits.test(text) ? Number(text) : undefined;
};

/**
 * Give an `mfrac`'s numerator and denominator where it is a common fraction: two operands, each a
 * whole number ({@link wholeOf}), drawn with a line ({@link noLine}).
 *
 * @param fraction The `mfrac`.
 * @param fraction.attributes Its attributes.
 * @param fraction.children Its children.
 * @returns Its numerator and denominator, undefined where it is no common fraction.
 */
const fractionTerms = (fraction: {
  readonly attributes: readonly { readonly name: string; readonly value: string }[];
  readonly children: readonly MathChild<unknown>[];
}): readonly [number, number] | undefined => {
  const operands = fraction.children.filter((child) => child.kind !== "text");
  const [numerator, denominator] = operands.map(wholeOf);
  const thickness = fraction.attributes.find(({ name }) => name === "linethickness")?.value;

  return operands.length === 2 &&
    numerator !== undefined &&
    denominator !== undefined &&
    !(thickness !== undefined && noLine.test(thickness.trim()))
    ? [numerator, denominator]
    : undefined;
};

/**
 * Name an `mfrac` by its children, a common fraction's numerator and denominator, as one says it
 * (`fractionName` in `#plate/content/fraction-names.ts`): "three fourths" for 3 over 4, where its
 * tokens would say "3 4". None for one whose operands are not each a whole number the table names,
 * and none for one drawn with no line ({@link noLine}), a binomial, which is no fraction.
 *
 * @param fraction The `mfrac`.
 * @param fraction.attributes Its attributes.
 * @param fraction.children Its children.
 * @returns The name, undefined where the table names none.
 */
const fractionNameOf = (fraction: {
  readonly attributes: readonly { readonly name: string; readonly value: string }[];
  readonly children: readonly MathChild<unknown>[];
}): string | undefined => {
  const terms = fractionTerms(fraction);

  return terms === undefined ? undefined : fractionName(terms[0], terms[1]);
};

/**
 * Tell whether a child of a MathML element is text of spaces alone, which separates nothing.
 *
 * @param child The child.
 * @returns Whether it is such text.
 */
const blank = (child: MathChild<unknown>): boolean =>
  child.kind === "text" && child.text.trim() === "";

/**
 * Give a mixed number's name where children begin with one: an `mn` of a whole number whose next
 * sibling but spaces is a common fraction, with no operator between, which MathML writes a mixed
 * number as and a listener hears as "two and three fourths" (`mixedName` in
 * `#plate/content/fraction-names.ts`), never "2 three fourths", which could be 2 times three
 * fourths; with the children after the fraction.
 *
 * @param first The first child.
 * @param rest The children after it.
 * @returns The name and the children after the fraction, undefined where the children begin with
 *   no mixed number the table names.
 */
const mixedAt = (
  first: MathChild<unknown>,
  rest: readonly MathChild<unknown>[],
): readonly [string, readonly MathChild<unknown>[]] | undefined => {
  const whole = first.kind === "element" && first.local === "mn" ? wholeOf(first) : undefined;
  const at = rest.findIndex((child) => !blank(child));
  const next = rest[at];
  const terms =
    whole !== undefined && next?.kind === "element" && next.local === "mfrac"
      ? fractionTerms(next)
      : undefined;
  const named =
    whole === undefined || terms === undefined ? undefined : mixedName(whole, terms[0], terms[1]);

  return named === undefined ? undefined : [named, rest.slice(at + 1)];
};

/**
 * The MathML elements whose children are a row's terms, read one after another, among which a whole
 * number and a fraction may form a mixed number: `mrow`, the elements that lay out their content as
 * one inferred row (`mstyle`, `mpadded`, `mphantom`, `menclose`, `msqrt`, `merror`, `mtd`; MathML 3
 * §3.1.3.1), and the `math` element itself. Every other element's children are a schema's
 * positional operands (`msup`'s base and exponent, `mfrac`'s numerator and denominator, `mroot`'s
 * radicand and index, a script's base and scripts), or tokens' text.
 */
const rowElements: ReadonlySet<string> = new Set([
  "menclose",
  "merror",
  "mpadded",
  "mphantom",
  "mrow",
  "msqrt",
  "mstyle",
  "mtd",
]);

/**
 * Give the words of a formula's tokens, in document order, which is the order MathML reads them in:
 * each text collapsed, one of spaces alone dropped, a no-break space among them (TeX's `\ `). An
 * `annotation` and an `annotation-xml` are another encoding of the formula, never read, an
 * `maction` says the child its `selection` names (MathML 3 §3.7.1, from 1, the first by default),
 * the child it draws, a common fraction says its name ({@link fractionNameOf}), and, among the
 * terms of a row alone ({@link rowElements}), a whole number right before one says a mixed number's
 * ({@link mixedAt}): never among a schema's positional operands, where 2 and one half below an
 * `msup` are a base and its exponent, "2 to the one half", and below an `mfrac` a numerator and its
 * denominator.
 *
 * @param children The children.
 * @param row Whether they are a row's terms: the `math` element's, or a {@link rowElements}' own.
 * @returns The words.
 */
const tokensOf = (children: readonly MathChild<unknown>[], row: boolean): readonly string[] => {
  const [child, ...rest] = children;

  if (child === undefined) {
    return [];
  }

  const mixed = row ? mixedAt(child, rest) : undefined;

  if (mixed !== undefined) {
    return [mixed[0], ...tokensOf(mixed[1], row)];
  }

  const own = ((): readonly string[] => {
    if (child.kind === "text") {
      const text = collapsedText(child.text);

      return text.trim() === "" ? [] : [text];
    }

    if (child.kind !== "element" || child.local === "annotation") {
      return [];
    }

    if (child.local === "mfrac") {
      const named = fractionNameOf(child);

      return named === undefined ? tokensOf(child.children, false) : [named];
    }

    if (child.local !== "maction") {
      return tokensOf(child.children, rowElements.has(child.local));
    }

    const selection = Number(
      child.attributes.find(({ name }) => name === "selection")?.value ?? "1",
    );
    const selected = child.children.filter((each) => each.kind === "element")[selection - 1];

    return selected === undefined ? [] : tokensOf([selected], row);
  })();

  return [...own, ...tokensOf(rest, row)];
};

/**
 * Give the text a formula says: its `alttext`, collapsed and not blank, the text MathML gives a
 * formula for a reader that does not render it (MathML 3 §2.2.1); else its tokens' words, one space
 * between each, a common fraction said by its name, "three fourths", as its recording says it,
 * never by its digits, "3 4". It is every formula's accessible name on the page (`content` in
 * `#plate/ui/item/contents/mathml.tsx`), so a name Chrome computes from content holding a formula,
 * an option's, a label's, a prompt's, says it: Chrome reads no MathML into such a name, `alttext`
 * included, but it reads an element's `aria-label`.
 *
 * @param formula The formula's `math` element.
 * @param formula.attributes Its attributes.
 * @param formula.children Its children.
 * @returns The text, empty for a formula that says nothing.
 */
export const formulaText = (formula: {
  readonly attributes: readonly { readonly name: string; readonly value: string }[];
  readonly children: readonly MathChild<unknown>[];
}): string => {
  const alttext = collapsedText(
    formula.attributes.find(({ name }) => name === "alttext")?.value ?? "",
  );

  return alttext === "" ? tokensOf(formula.children, true).join(" ") : alttext;
};

/**
 * How a reading of content takes its formulas: `said`, each as the text it says
 * ({@link formulaText}); `unread`, as nothing, as Chrome reads a name from content, which takes no
 * MathML, `alttext` included.
 */
type Formulas = "said" | "unread";

/**
 * Give the text nodes show, at any depth, as the page writes them: each text as written, a notice
 * as plate's Notice part writes it, a formula as its reading takes it, set apart by spaces, nothing
 * below an element hidden from assistive technology, and nothing of an interaction's or another
 * content module's node, which no choice's content holds.
 *
 * @param nodes The content, as the redacted body holds it.
 * @param locale The locale a notice's text is written in.
 * @param formulas How the reading takes a formula.
 * @returns The text, concatenated, its whitespace as written.
 */
const textOf = (nodes: readonly RedactedNode[], locale: Locale, formulas: Formulas): string =>
  nodes
    .map((node) => {
      if (node.kind === "text") {
        return node.text;
      }

      if (node.kind === "element") {
        return hidden(node.attributes) ? "" : textOf(node.children, locale, formulas);
      }

      if (node.kind === "content" && node.element === "math") {
        return formulas === "said" ? ` ${formulaText(node.node)} ` : "";
      }

      return node.kind === "unsupported"
        ? message(locale, "notice", { feature: node.feature })
        : "";
    })
    .join("");

/**
 * Give the text content shows, collapsed as a name is, each formula as it says it: what the
 * placement primitive and a select's typeahead read of a part holding it, where the server names
 * the part by it.
 *
 * @param nodes The content.
 * @param locale The locale a notice's text is written in.
 * @returns The text, collapsed; empty when the content shows none, a picture alone.
 */
export const shownText = (nodes: readonly RedactedNode[], locale: Locale): string =>
  collapsedText(textOf(nodes, locale, "said"));

/**
 * Tell whether content shows text a name computed from it reads, so the part holding it is named
 * by it: none from a formula, which Chrome reads into no such name.
 *
 * @param nodes The content.
 * @param locale The locale a notice's text is written in.
 * @returns Whether the content shows text outside its formulas.
 */
const showsText = (nodes: readonly RedactedNode[], locale: Locale): boolean =>
  collapsedText(textOf(nodes, locale, "unread")) !== "";

/**
 * Give the alternative text of the first image the content shows that has one: an `img`'s `alt`,
 * collapsed and not blank, below no element hidden from assistive technology.
 *
 * @param nodes The content.
 * @returns The alternative text, undefined when no image shown has one.
 */
export const imageText = (nodes: readonly RedactedNode[]): string | undefined => {
  for (const node of nodes) {
    if (!(node.kind === "element" && !hidden(node.attributes))) {
      continue;
    }

    const alt =
      node.tag === "img"
        ? Option.match(bodyAttributeOf(node.attributes, "alt"), {
            onNone: () => "",
            onSome: collapsedText,
          })
        : "";
    const found = alt === "" ? imageText(node.children) : alt;

    if (found !== undefined) {
      return found;
    }
  }

  return undefined;
};

/**
 * Give the first `aria-label` an element the content shows carries, collapsed and not blank, below
 * no element hidden from assistive technology.
 *
 * @param nodes The content.
 * @returns The label, undefined when no element shown carries one.
 */
const labelText = (nodes: readonly RedactedNode[]): string | undefined => {
  for (const node of nodes) {
    if (!(node.kind === "element" && !hidden(node.attributes))) {
      continue;
    }

    const label = Option.match(bodyAttributeOf(node.attributes, "aria-label"), {
      onNone: () => "",
      onSome: collapsedText,
    });
    const found = label === "" ? labelText(node.children) : label;

    if (found !== undefined) {
      return found;
    }
  }

  return undefined;
};

/**
 * Tell whether content names what it labels through the accessible-name computation: it shows
 * text outside its formulas, or an element shown in it carries an `aria-label`, or an image an
 * `alt`, that is not blank. A formula names nothing there: Chrome reads no MathML, its `alttext`
 * included, into a name it computes from content.
 *
 * @param nodes The content, such as an Inline Choice's `qti-label`.
 * @param locale The locale a notice's text is written in.
 * @returns Whether a name computed from the content is not empty.
 */
export const namesSomething = (nodes: readonly RedactedNode[], locale: Locale): boolean =>
  showsText(nodes, locale) || imageText(nodes) !== undefined || labelText(nodes) !== undefined;

/**
 * A choice's place among its set as presented: `n`, from 1, of `count`.
 */
export interface Place {
  readonly count: number;
  readonly n: number;
}

/**
 * Give the text a choice is known by: its content's text, each formula as it says it; else, for
 * content that shows none, its `object-label`, else its image's alternative text, else the
 * `aria-label` an element of it carries, else "Choice n of count", `n` its place among its set as
 * presented. A select's typeahead finds an Inline Choice's choice by it, and a review's
 * "Right answer: …" names one by it.
 *
 * @param content The choice's content.
 * @param objectLabel A `qti-gap-img`'s `object-label`, none for any other choice.
 * @param place The choice's place among its set as presented.
 * @param locale The locale of plate's own text.
 * @returns The text, never empty.
 */
export const choiceText = (
  content: readonly RedactedNode[],
  objectLabel: Option.Option<string>,
  place: Place,
  locale: Locale,
): string => {
  const text = shownText(content, locale);
  const label = collapsedText(Option.getOrElse(objectLabel, () => ""));

  if (text !== "") {
    return text;
  }

  if (label !== "") {
    return label;
  }

  return (
    imageText(content) ??
    labelText(content) ??
    message(locale, "choiceOf", {
      count: numeral(locale, place.count),
      n: numeral(locale, place.n),
    })
  );
};

/**
 * Tell whether content shows a formula, below no element hidden from assistive technology.
 *
 * @param nodes The content.
 * @returns Whether it does.
 */
export const holdsFormula = (nodes: readonly RedactedNode[]): boolean =>
  nodes.some(
    (node) =>
      (node.kind === "content" && node.element === "math") ||
      (node.kind === "element" && !hidden(node.attributes) && holdsFormula(node.children)),
  );

/**
 * Name a chip or a target whose content shows no text, as UI SDK's announcements read a part's
 * text and never an image's `alt`, or shows a formula, whose text on the page runs its tokens
 * together ("1250×24×60" for a fraction): its {@link choiceText}, which says each formula as
 * {@link formulaText} does.
 *
 * @param content The choice's content.
 * @param objectLabel A `qti-gap-img`'s `object-label`, none for any other choice.
 * @param place The choice's place among its set as presented.
 * @param locale The locale of plate's own text.
 * @returns The name, undefined where the content shows text and no formula, which names the part.
 */
export const chipName = (
  content: readonly RedactedNode[],
  objectLabel: Option.Option<string>,
  place: Place,
  locale: Locale,
): string | undefined =>
  showsText(content, locale) && !holdsFormula(content)
    ? undefined
    : choiceText(content, objectLabel, place, locale);
