/**
 * What an interaction's content says as text, read from its body nodes as the page shows them:
 * whether a chip's or a choice's content shows any text, the text a select's typeahead finds, an
 * image's alternative text, and whether a label's content names anything. The server names a part
 * from these when its content alone would leave it nameless.
 *
 * Two readers are told apart. A select's typeahead reads a part's text, as `textContent` gives
 * it, then its `aria-label`, and never an image's `alt`. A label element, an Inline Choice's
 * `qti-label`, names its control through the accessible-name computation, which does read `alt`
 * and `aria-label` ({@link namesSomething}). Where plate names a part itself, a choice, a chip, a
 * target, a part holding a formula, it names it by one walk of its content in document order, as
 * the accessible-name computation reads content (`named`, {@link choiceText}): each text, each
 * image's `alt`, an element's own `aria-label` in place of what it holds, each formula as it says
 * it, nothing hidden from assistive technology; so "Up arrow 10%" and "Down arrow 10%" are two
 * names, and no hidden formula's tokens leak into one.
 *
 * @module
 * @see https://www.w3.org/TR/accname-1.2/#comp_name_from_content
 */
import { regex } from "arkregex";
import { Option } from "effect";
import { fractionName, mixedName } from "#plate/content/fraction-names.ts";
import {
  largeOperandWord,
  largeOperatorNames,
  largeOperatorWords,
  multiscriptWords,
  powerWords,
  quantityWords,
  rootEndWords,
  rootWords,
  scriptWords,
  subscriptEndWords,
  subscriptWord,
  superscriptEndWords,
} from "#plate/content/script-names.ts";
import type { Order, ScriptPair } from "#plate/content/script-names.ts";
import { message, numeral } from "#plate/messages.ts";
import type { Locale } from "#plate/messages.ts";
import { bodyAttributeOf } from "#plate/model/attributes.ts";
import type { MathChild } from "#plate/content/mathml.ts";
import type { BodyAttribute, RedactedNode } from "#plate/model/item.ts";
import { collapsedText } from "#plate/model/whitespace.ts";
import { trimmed } from "@qti-pie/crust/text.ts";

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
    (child) => !(child.kind === "text" && trimmed(child.text) === ""),
  );

  if (operand.local === "mrow") {
    return inner.length === 1 ? wholeOf(inner[0]) : undefined;
  }

  const text = inner.length === 1 && inner[0]?.kind === "text" ? trimmed(inner[0].text) : "";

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
    !(thickness !== undefined && noLine.test(trimmed(thickness)))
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
  child.kind === "text" && trimmed(child.text) === "";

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
 * Read the words of MathML children, as {@link tokensOf} reads them, whether a row's terms.
 */
type Reader = (children: readonly MathChild<unknown>[], row: boolean) => readonly string[];

/**
 * The MathML token elements, each of which says its own text.
 */
const tokenElements: ReadonlySet<string> = new Set(["mi", "mn", "mo", "ms", "mtext"]);

/**
 * A single letter, an identifier an order names by "-th" ("the n-th root", "to the n-th power").
 */
const letter = regex("^[A-Za-z]$", "u");

/**
 * A negative whole number written in one `mn`, its minus a hyphen-minus or U+2212: "-3".
 */
const negativeDigits = regex("^[-\u2212](?<magnitude>[0-9]+)$", "u");

/**
 * Give the text of a token element, its spaces trimmed, empty for any other node.
 *
 * @param child The node.
 * @param local The token's local name.
 * @returns The text.
 */
const tokenText = (child: MathChild<unknown> | undefined, local: string): string => {
  if (child?.kind !== "element" || child.local !== local) {
    return "";
  }

  const [only, ...rest] = child.children.filter((each) => !blank(each));

  return rest.length === 0 && only?.kind === "text" ? trimmed(only.text) : "";
};

/**
 * Tell whether MathML children are said as one word or one fraction's name, a token or a common
 * fraction (or an `mrow` of one), which need no "the quantity" before them as a base and no end
 * after them as a subscript or a radicand: ClearSpeak's simple operand, where speech pauses
 * briefly.
 *
 * @param children The children.
 * @returns Whether they are one such operand.
 */
const sayAlone = (children: readonly MathChild<unknown>[]): boolean => {
  const [only, ...rest] = children.filter((each) => !blank(each));

  if (only?.kind !== "element" || rest.length > 0) {
    return false;
  }

  if (only.local === "mrow") {
    return sayAlone(only.children);
  }

  return (
    tokenElements.has(only.local) || (only.local === "mfrac" && fractionNameOf(only) !== undefined)
  );
};

/**
 * Tell whether an exponent is a power or a row holding one, which ClearSpeak says "raised to the
 * exponent … end exponent".
 *
 * @param operand The exponent.
 * @returns Whether it is or holds a power.
 */
const holdsPower = (operand: MathChild<unknown>): boolean =>
  operand.kind === "element" &&
  (["msup", "msubsup"].includes(operand.local) ||
    (operand.local === "mrow" &&
      operand.children.some(
        (each) => each.kind === "element" && ["msup", "msubsup"].includes(each.local),
      )));

/**
 * Read an exponent or an index as its words decide (`Order` in `#plate/content/script-names.ts`),
 * an `mrow` of one child as that child, as {@link wholeOf} and {@link sayAlone} read one: a whole
 * number ({@link wholeOf}); a negative one, an `mn` of "-3" or an `mrow` of a minus `mo`
 * and a whole number; a single letter, an `mi`; one that is or holds a power by its own words, as
 * an exponent; anything else by its own words.
 *
 * @param operand The exponent or the index.
 * @param read The reader of the words of anything else.
 * @returns Its order.
 */
const orderOf = (operand: MathChild<unknown>, read: Reader): Order => {
  const [lone, ...others] =
    operand.kind === "element" && operand.local === "mrow"
      ? operand.children.filter((each) => !blank(each))
      : [];

  if (lone !== undefined && others.length === 0) {
    return orderOf(lone, read);
  }

  const whole = wholeOf(operand);

  if (whole !== undefined) {
    return { kind: "whole", n: whole };
  }

  const name = tokenText(operand, "mi");

  if (letter.test(name)) {
    return { kind: "letter", letter: name };
  }

  const written = negativeDigits.exec(tokenText(operand, "mn"))?.groups.magnitude;

  if (written !== undefined) {
    return { kind: "negative", n: Number(written) };
  }

  const inner =
    operand.kind === "element" && operand.local === "mrow"
      ? operand.children.filter((each) => !blank(each))
      : [];
  const [sign, magnitude, ...rest] = inner;
  const n = rest.length === 0 ? wholeOf(magnitude) : undefined;

  if (n !== undefined && ["-", "\u2212"].includes(tokenText(sign, "mo"))) {
    return { kind: "negative", n };
  }

  return {
    kind: holdsPower(operand) ? "exponent" : "words",
    words: read([operand], false),
  };
};

/**
 * Pair one side of an `mmultiscripts`'s scripts, a subscript then a superscript each.
 *
 * @param side The side's scripts.
 * @returns The pairs, undefined for an odd number of scripts.
 */
const paired = (
  side: readonly MathChild<unknown>[],
): readonly (readonly [MathChild<unknown>, MathChild<unknown>])[] | undefined =>
  side.length % 2 === 0
    ? side.flatMap((sub, at) => {
        const sup = side[at + 1];

        return at % 2 === 0 && sup !== undefined ? [[sub, sup] as const] : [];
      })
    : undefined;

/**
 * Pair an `mmultiscripts`'s scripts, a subscript then a superscript each: its postscripts, then,
 * after `mprescripts`, its prescripts.
 *
 * @param scripts The children after the base.
 * @returns The pairs, undefined where a side holds an odd number of scripts.
 */
const scriptPairs = (
  scripts: readonly MathChild<unknown>[],
):
  | {
      readonly post: readonly (readonly [MathChild<unknown>, MathChild<unknown>])[];
      readonly pre: readonly (readonly [MathChild<unknown>, MathChild<unknown>])[];
    }
  | undefined => {
  const split = scripts.findIndex(
    (each) => each.kind === "element" && each.local === "mprescripts",
  );
  const post = split === -1 ? scripts : scripts.slice(0, split);
  const pre = split === -1 ? [] : scripts.slice(split + 1);
  const postPairs = paired(post);
  const prePairs = paired(pre);

  return postPairs === undefined || prePairs === undefined
    ? undefined
    : { post: postPairs, pre: prePairs };
};

/**
 * Give the name of a large operator with limits (`largeOperatorNames` in
 * `#plate/content/script-names.ts`): an `munderover` or an `msubsup` of three operands, or an
 * `munder` or an `msub` of two, whose base is an `mo` of a large operator.
 *
 * @param element The element.
 * @param element.children Its children.
 * @param element.local Its local name.
 * @returns The operator's name's words, undefined where it is no such element.
 */
const largeOperatorOf = (element: {
  readonly children: readonly MathChild<unknown>[];
  readonly local: string;
}): readonly string[] | undefined => {
  const operands = element.children.filter((each) => each.kind === "element");
  const limits = ["munderover", "msubsup"].includes(element.local) ? 2 : 1;
  const scripted = ["munderover", "msubsup", "munder", "msub"].includes(element.local);

  return scripted && operands.length === limits + 1
    ? largeOperatorNames.get(tokenText(operands[0], "mo"))
    : undefined;
};

/**
 * Give the words of a power, a root or a script by its spoken structure
 * (`#plate/content/script-names.ts`): a power's base then its power words, a subscript's base,
 * "sub" and its subscript, a root's words before its radicand, an under- or overscript's base then
 * "with … below" or "with … above", pre- and postscripts after their base; a base of more than one
 * token said "the quantity" first, a subscript or a radicand of more than one token ended "end sub"
 * or "end root", and the subscript of such a base ended "end sub" where a power follows it, so the
 * power belongs to the whole and not to a subscript inside the quantity; none for any other
 * element, or one whose children are not the operands its schema takes, which is read token by
 * token.
 *
 * @param element The element.
 * @param element.children Its children.
 * @param element.local Its local name.
 * @param read The reader of its operands' words.
 * @returns The words, undefined where it is no such schema.
 */
const scriptedTokens = (
  element: { readonly children: readonly MathChild<unknown>[]; readonly local: string },
  read: Reader,
): readonly string[] | undefined => {
  const operands = element.children.filter((each) => each.kind === "element");
  const wordsOf = (operand: MathChild<unknown>): readonly string[] => read([operand], false);
  const baseOf = (operand: MathChild<unknown>): readonly string[] =>
    sayAlone([operand]) ? wordsOf(operand) : [...quantityWords, ...wordsOf(operand)];
  const ended = (
    children: readonly MathChild<unknown>[],
    end: readonly string[],
    row: boolean,
  ): readonly string[] =>
    sayAlone(children) ? read(children, row) : [...read(children, row), ...end];
  const subscriptOf = (sub: MathChild<unknown>, bounded: boolean): readonly string[] => [
    subscriptWord,
    ...(bounded ? [...wordsOf(sub), ...subscriptEndWords] : ended([sub], subscriptEndWords, false)),
  ];
  const scriptOf = (
    script: MathChild<unknown>,
    end: readonly string[],
  ): readonly string[] | undefined =>
    script.kind === "element" && script.local === "none" ? undefined : ended([script], end, false);
  const pairsOf = (
    pairs: readonly (readonly [MathChild<unknown>, MathChild<unknown>])[],
  ): readonly ScriptPair[] =>
    pairs.flatMap(([subscript, superscript]): readonly ScriptPair[] => {
      const sub = scriptOf(subscript, subscriptEndWords);
      const sup = scriptOf(superscript, superscriptEndWords);

      if (sub !== undefined) {
        return [[sub, sup]];
      }

      return sup === undefined ? [] : [[sub, sup]];
    });

  if (element.local === "msqrt") {
    return [...rootWords({ kind: "whole", n: 2 }), ...ended(element.children, rootEndWords, true)];
  }

  const limited = largeOperatorOf(element);

  if (limited !== undefined) {
    const [, lower, upper] = operands;

    if (lower === undefined) {
      return undefined;
    }

    return upper === undefined
      ? largeOperatorWords(limited, { lower: wordsOf(lower) })
      : largeOperatorWords(limited, { lower: wordsOf(lower), upper: wordsOf(upper) });
  }

  /**
   * Each schema's words, by its local name, from its operands, none where it holds other than the
   * operands its schema takes.
   */
  const schemata = {
    mmultiscripts: ([base, ...scripts]) => {
      const pairs = scriptPairs(scripts);

      return base === undefined || pairs === undefined
        ? undefined
        : [
            ...baseOf(base),
            ...multiscriptWords({ post: pairsOf(pairs.post), pre: pairsOf(pairs.pre) }),
          ];
    },
    mover: ([base, over, ...rest]) =>
      base === undefined || over === undefined || rest.length > 0
        ? undefined
        : [...baseOf(base), ...scriptWords({ over: wordsOf(over) })],
    mroot: ([radicand, index, ...rest]) =>
      radicand === undefined || index === undefined || rest.length > 0
        ? undefined
        : [...rootWords(orderOf(index, read)), ...ended([radicand], rootEndWords, false)],
    msub: ([base, sub, ...rest]) =>
      base === undefined || sub === undefined || rest.length > 0
        ? undefined
        : [...baseOf(base), ...subscriptOf(sub, false)],
    msubsup: ([base, sub, sup, ...rest]) =>
      base === undefined || sub === undefined || sup === undefined || rest.length > 0
        ? undefined
        : [
            ...baseOf(base),
            ...subscriptOf(sub, !sayAlone([base])),
            ...powerWords(orderOf(sup, read)),
          ],
    msup: ([base, exponent, ...rest]) =>
      base === undefined || exponent === undefined || rest.length > 0
        ? undefined
        : [...baseOf(base), ...powerWords(orderOf(exponent, read))],
    munder: ([base, under, ...rest]) =>
      base === undefined || under === undefined || rest.length > 0
        ? undefined
        : [...baseOf(base), ...scriptWords({ under: wordsOf(under) })],
    munderover: ([base, under, over, ...rest]) =>
      base === undefined || under === undefined || over === undefined || rest.length > 0
        ? undefined
        : [...baseOf(base), ...scriptWords({ over: wordsOf(over), under: wordsOf(under) })],
  } satisfies Readonly<
    Record<string, (operands: readonly MathChild<unknown>[]) => readonly string[] | undefined>
  >;

  return Object.entries(schemata).find(([name]) => name === element.local)?.[1](operands);
};

/**
 * Give the words of a formula's tokens, in document order, which is the order MathML reads them in:
 * each text collapsed, one of spaces alone dropped, a no-break space among them (TeX's `\ `). An
 * `annotation` and an `annotation-xml` are another encoding of the formula, never read (an
 * `maction` the tree holds as its selected child, `selectedOf` in `#plate/content/mathml.ts`), a
 * common fraction says its name ({@link fractionNameOf}), and, among the
 * terms of a row alone ({@link rowElements}), a whole number right before one says a mixed number's
 * ({@link mixedAt}): never among a schema's positional operands, where 2 and one half below an
 * `msup` are a base and its exponent, "2 to the one half", and below an `mfrac` a numerator and its
 * denominator. Among a row's terms, too, a large operator with limits ({@link largeOperatorOf})
 * says "of" before the term after it, "the sum from i = 1 to n of i".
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

    const scripted = scriptedTokens(child, tokensOf);

    if (scripted !== undefined) {
      return scripted;
    }

    return tokensOf(child.children, rowElements.has(child.local));
  })();
  const operand =
    row && child.kind === "element" && largeOperatorOf(child) !== undefined && opensOperand(rest)
      ? [largeOperandWord]
      : [];

  return [...own, ...operand, ...tokensOf(rest, row)];
};

/**
 * The elements after a large operator that say nothing of a term: a space, and an `annotation`, a
 * formula's other encoding, which is never read.
 */
const unsaidElements: ReadonlySet<string> = new Set(["annotation", "mspace"]);

/**
 * The operators that open a term after a large operator: an opening bracket, as in "the sum from
 * i = 1 to n of (i + 1)".
 */
const openingFences: ReadonlySet<string> = new Set(["(", "[", "{"]);

/**
 * Tell whether what follows a large operator with limits in its row opens its term, so it is said
 * "of" before it, as ClearSpeak's large-operator rule says "of" before the operand it applies to:
 * the first element said is no operator (`mo`) but an opening bracket. A relation, an operator or
 * punctuation after it (∑ from i = 1 to n "= S"), a space or nothing is no term.
 *
 * @param rest The row's children after the operator.
 * @returns Whether a term follows.
 */
const opensOperand = (rest: readonly MathChild<unknown>[]): boolean => {
  const next = rest.find((each) => each.kind === "element" && !unsaidElements.has(each.local));

  return (
    next?.kind === "element" && (next.local !== "mo" || openingFences.has(tokenText(next, "mo")))
  );
};

/**
 * Give the text a formula says: its `alttext`, collapsed and not blank, the text MathML gives a
 * formula for a reader that does not render it (MathML 3 §2.2.1); else its tokens' words, one space
 * between each, a common fraction said by its name, "three fourths", as its recording says it,
 * never by its digits, "3 4". It is plate's own text of a formula, and never set on the formula
 * itself: the rendered `math` carries no `aria-label` (`content` in
 * `#plate/ui/item/contents/mathml.tsx`), since a label overrides what a MathML-aware screen reader
 * generates, its speech and its braille. Chrome reads no MathML into a name computed from content,
 * `alttext` included, so every part whose name comes from content holding a formula, an option, a
 * chip, a target, a group its prompt names, an element another's `aria-labelledby` names, takes its
 * name from this text on the part itself ({@link formulaName}, {@link chipName}).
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
 * How a reading of content takes what it shows: `named`, as the accessible-name computation reads
 * content, each formula as its own `aria-label` or the text it says ({@link formulaText}), an image
 * as its `alt` and an element whose role takes a name and that carries a non-blank `aria-label` as
 * that label in place of what it holds ({@link ownLabel}); `said`, its
 * text and each formula as the text it says, no `alt` and no `aria-label`; `unread`, its text
 * alone, as Chrome reads a name from content, which takes no MathML, `alttext` included.
 */
type Reading = "named" | "said" | "unread";

/**
 * The roles that take no name of their own (ARIA 1.2's roles where naming is prohibited, among them
 * `generic`, the role a `span` or a `div` has, and `presentation` and `none`), so an `aria-label`
 * written on them names nothing, and a name read from content reads what they hold.
 *
 * @see https://www.w3.org/TR/wai-aria-1.2/#namefromprohibited
 */
const unnamedRoles: ReadonlySet<string> = new Set([
  "caption",
  "code",
  "deletion",
  "emphasis",
  "generic",
  "insertion",
  "none",
  "paragraph",
  "presentation",
  "strong",
  "subscript",
  "superscript",
]);

/**
 * The body's elements a name read from content sets apart from what stands beside them, as a
 * browser does a block or a line break (accname 1.2, step 2F: a block's text is joined with a
 * space): the HTML subset's block elements, and `br`.
 */
const blockTags: ReadonlySet<string> = new Set([
  "address",
  "article",
  "aside",
  "blockquote",
  "br",
  "caption",
  "dd",
  "details",
  "div",
  "dl",
  "dt",
  "figcaption",
  "figure",
  "footer",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "header",
  "hr",
  "li",
  "nav",
  "ol",
  "p",
  "pre",
  "section",
  "summary",
  "table",
  "tbody",
  "td",
  "tfoot",
  "th",
  "thead",
  "tr",
  "ul",
]);

/**
 * Give an element's explicit `role`, its first token, empty where it writes none.
 *
 * @param attributes The element's attributes.
 * @returns The role.
 */
const roleOf = (attributes: readonly BodyAttribute[]): string =>
  Option.match(bodyAttributeOf(attributes, "role"), {
    onNone: () => "",
    onSome: (value) => collapsedText(value).split(" ")[0] ?? "",
  });

/**
 * Give the `aria-label` an element is named by, collapsed: its own, where its role takes a name,
 * an explicit role that does or, with none, an `a` or an `img`, whose own roles do; empty where it
 * carries none, a blank one, or its role takes no name ({@link unnamedRoles}).
 *
 * @param element The element.
 * @param element.attributes Its attributes.
 * @param element.tag Its local name.
 * @returns The label.
 */
const ownLabel = ({
  attributes,
  tag,
}: {
  readonly attributes: readonly BodyAttribute[];
  readonly tag: string;
}): string => {
  const role = roleOf(attributes);
  const named = role === "" ? tag === "a" || tag === "img" : !unnamedRoles.has(role);

  return named
    ? Option.match(bodyAttributeOf(attributes, "aria-label"), {
        onNone: () => "",
        onSome: collapsedText,
      })
    : "";
};

/**
 * Give an image's `alt`, collapsed: empty where it has none, or where its role makes it
 * presentational (`presentation`, `none`), which takes it out of every name.
 *
 * @param attributes The image's attributes.
 * @returns The alternative text.
 */
const altOf = (attributes: readonly BodyAttribute[]): string => {
  const role = roleOf(attributes);

  return role === "presentation" || role === "none"
    ? ""
    : Option.match(bodyAttributeOf(attributes, "alt"), { onNone: () => "", onSome: collapsedText });
};

/**
 * Give a formula's own attribute, as written, empty where it carries none.
 *
 * @param formula The formula's `math` element.
 * @param formula.attributes Its attributes.
 * @param name The attribute's name.
 * @returns The value.
 */
const formulaAttribute = (
  formula: { readonly attributes: readonly { readonly name: string; readonly value: string }[] },
  name: string,
): string => formula.attributes.find((attribute) => attribute.name === name)?.value ?? "";

/**
 * Give the text nodes show, at any depth, in document order, as a reading takes it: each text as
 * written, a notice as plate's Notice part writes it, a formula, an image and an element's own
 * `aria-label` as the reading takes them ({@link Reading}), a formula and a block or a line break
 * ({@link blockTags}) set apart by spaces and inline content joined as it stands, nothing below an
 * element or of a formula hidden from assistive technology, and nothing of an interaction's or
 * another content module's node, which no choice's content holds.
 *
 * @param nodes The content, as the redacted body holds it.
 * @param locale The locale a notice's text is written in.
 * @param reading What the reading takes.
 * @returns The text, concatenated, its whitespace as written.
 * @see https://www.w3.org/TR/accname-1.2/#computation-steps
 */
const textOf = (nodes: readonly RedactedNode[], locale: Locale, reading: Reading): string =>
  nodes
    .map((node) => {
      if (node.kind === "text") {
        return node.text;
      }

      if (node.kind === "element") {
        if (hidden(node.attributes)) {
          return "";
        }

        const label = reading === "named" ? ownLabel(node) : "";
        const alt = reading === "named" && node.tag === "img" ? altOf(node.attributes) : "";
        const text = label === "" && alt === "" ? textOf(node.children, locale, reading) : "";
        const own = label === "" ? (alt === "" ? text : alt) : label;

        return blockTags.has(node.tag) ? ` ${own} ` : own;
      }

      if (node.kind === "content" && node.element === "math") {
        const label = collapsedText(formulaAttribute(node.node, "aria-label"));

        return reading === "unread" || formulaAttribute(node.node, "aria-hidden") === "true"
          ? ""
          : ` ${reading === "named" && label !== "" ? label : formulaText(node.node)} `;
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
 * Give the name content gives the part holding it, as the accessible-name computation reads
 * content, in document order: its text, each image's `alt`, an element's own `aria-label` in place
 * of what it holds, each formula as it says it, nothing hidden ({@link textOf}'s `named`).
 *
 * @param nodes The content.
 * @param locale The locale a notice's text is written in.
 * @returns The name, collapsed; empty when the content names nothing.
 */
const namedText = (nodes: readonly RedactedNode[], locale: Locale): string =>
  collapsedText(textOf(nodes, locale, "named"));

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
 * Give the text a choice is known by: for content that shows no text, its `object-label` where it
 * has one; else the name its content gives ({@link namedText}: its text, its images' alternative
 * texts and its elements' own `aria-label`s in document order, each formula as it says it); else
 * "Choice n of count", `n` its place among its set as presented. A select's typeahead finds an
 * Inline Choice's choice by it, and a review's "Right answer: …" names one by it, so two choices
 * that differ only in a picture's `alt` have two names.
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
  const label = collapsedText(Option.getOrElse(objectLabel, () => ""));

  if (label !== "" && shownText(content, locale) === "") {
    return label;
  }

  const named = namedText(content, locale);

  return named === ""
    ? message(locale, "choiceOf", {
        count: numeral(locale, place.count),
        n: numeral(locale, place.n),
      })
    : named;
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
 * Give the name a part takes from content that shows a formula: the name the content gives
 * ({@link namedText}), each formula said by {@link formulaText} and each image by its `alt`, for
 * the part to carry as its own `aria-label`, since a name Chrome computes from the content reads no
 * MathML, `alttext` included, and the rendered `math` carries no label of its own. None for content
 * that shows no formula, whose name a computation from content reads whole.
 *
 * None too where that name is empty, a formula of spaces alone: an empty `aria-label` would name
 * the part nothing.
 *
 * @param nodes The content.
 * @param locale The locale of plate's own text.
 * @returns The name, undefined where the content shows no formula or says nothing.
 */
export const formulaName = (nodes: readonly RedactedNode[], locale: Locale): string | undefined => {
  if (!holdsFormula(nodes)) {
    return undefined;
  }

  const name = namedText(nodes, locale);

  return name === "" ? undefined : name;
};

/**
 * Tell whether content is text alone: text, and elements that hold only text, none hidden from
 * assistive technology, none an image and none carrying an `aria-label`, and no formula or notice.
 * Its part is named by the browser from what it shows, as the page shows it, translated with it
 * and read in the voice of its own `lang`, so plate writes no name over it.
 *
 * @param nodes The content.
 * @returns Whether it is text alone.
 */
const textAlone = (nodes: readonly RedactedNode[]): boolean =>
  nodes.every(
    (node) =>
      node.kind === "text" ||
      (node.kind === "element" &&
        node.tag !== "img" &&
        !hidden(node.attributes) &&
        Option.isNone(bodyAttributeOf(node.attributes, "aria-label")) &&
        textAlone(node.children)),
  );

/**
 * Name a chip or a target whose content is more than text ({@link textAlone}) by its
 * {@link choiceText}: the name its content gives, read in document order, an image by its `alt`, a
 * formula as {@link formulaText} says it, nothing hidden, since its text on the page reads no
 * `alt`, runs a formula's tokens together ("1250×24×60" for a fraction) and holds a hidden
 * formula's tokens. None for text alone, which names the part as it shows.
 *
 * @param content The choice's content.
 * @param objectLabel A `qti-gap-img`'s `object-label`, none for any other choice.
 * @param place The choice's place among its set as presented.
 * @param locale The locale of plate's own text.
 * @returns The name, undefined for content of text alone, which names the part.
 */
export const chipName = (
  content: readonly RedactedNode[],
  objectLabel: Option.Option<string>,
  place: Place,
  locale: Locale,
): string | undefined =>
  textAlone(content) && shownText(content, locale) !== ""
    ? undefined
    : choiceText(content, objectLabel, place, locale);
