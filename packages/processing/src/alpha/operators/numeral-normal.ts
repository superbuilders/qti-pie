/**
 * `numeral-normal` (composable-operators.md §2.1 P3): canonical numerals, the SQL grader's
 * `p3.numeral_normal` with its meaning-changing joins read away, so it is idempotent and never
 * fuses two numerals.
 *
 * 1. Every decimal numeral without its trailing fractional zeros, and its point where none is left:
 *    each maximal run of digits and points that is digits, one point and digits ending in 0
 *    (`6.50t` is `6.5t`, `3.00` is `3`; `10.05`, `.50` and `8.0.09` stay).
 * 2. Parentheses holding exactly one fraction n/m, n and m each one numeral (`[0-9]+(.[0-9]+)?`) or
 *    one letter (`\p{L}`), white space allowed inside, are deleted with the white space inside them
 *    only where they are redundant: on each side, white space skipped, the text's edge or an
 *    operator that binds no tighter than `/` (a bracket opening on the left or closing on the
 *    right, `+ - − * × · = < > ≤ ≥ , ;`; a sign on the left only where no `/ ÷ ^ _` stands before
 *    it); repeated, so a fraction wrapped twice loses both. Each round judges every such pair on
 *    the text as it stood at the round's start (`x*( 1/2 )` is `x*1/2`; `(1/2)/3`, `2(1/2)`,
 *    `x(1/2)`, `(1/2)(3/4)`, `(1/2).5`, `3/-(1/2)` and `(1/2)^2` keep theirs).
 * 3. A numeric-ish text (a decimal digit, no letter and no `[` or `]`) is read before steps 1 and 2:
 *    `$` is deleted but between two numerals (`$5` and `5$` are 5, `5$2` stays); every white space
 *    run is deleted but for a mixed number's one space, a run between an integer numeral (digits,
 *    fractional zeros allowed, after the text's start or a character no digit or point, the text
 *    before it read so far) and a fraction of digits whose numerator is not zero (V-24: `2 1/2` is
 *    not `21/2`; `1 0 1/2` is `10 1/2`, `1 0/3` is `10/3`, `1.5 1/2` is `1.51/2`, `1.0 0` is
 *    `1.00`, so 1). After steps 1 and 2, a comma between a digit and exactly three digits that end
 *    the text or precede a non-digit is deleted (`(1, 500)` and `(1,500)` are both 1500), and a
 *    pair of parentheses enclosing the whole text is deleted, repeatedly (`((42))` is 42, `(1)+(2)`
 *    stays).
 *
 * @module
 */
import { regex } from "arkregex";
import { charsOf, lengthOf, slice, whiteSpace } from "#processing/alpha/text.ts";
import { alphaDefinitionPrefix, inlineOperator } from "#processing/operator.ts";
import { textValue } from "#processing/value.ts";

/**
 * Runs of digits and points, and runs of anything else.
 */
const numeralRuns = regex("[0-9.]+|[^0-9.]+", "gsu");

/**
 * A decimal numeral that ends in a fractional zero.
 */
const trailingZero = regex("^[0-9]+[.][0-9]*0$", "u");

/**
 * Trailing zeros.
 */
const zeros = regex("0+$", "u");

/**
 * Step 1: every decimal numeral without its trailing fractional zeros.
 *
 * @param text - The text.
 * @returns It with each such numeral shortened.
 */
export const withoutTrailingZeros = (text: string): string =>
  text.replace(numeralRuns, (run) => {
    if (!trailingZero.test(run)) {
      return run;
    }

    const [whole = "", fraction = ""] = run.split(".");
    const kept = fraction.replace(zeros, "");

    return kept === "" ? whole : `${whole}.${kept}`;
  });

/**
 * The pieces a round reads: runs without `(`, innermost pairs of parentheses, and a lone `(`.
 */
const parenthesisPieces = regex("[^(]+|[(][^()]*[)]|[(]", "gsu");

/**
 * One part of a lone fraction: a numeral, or any one character that is neither white space nor `/`.
 */
const part = `([0-9]+(?:[.][0-9]+)?|[^${whiteSpace}/])`;

/**
 * A pair of parentheses holding one fraction, its two parts captured.
 */
const loneFraction = regex(
  `^\\([${whiteSpace}]*${part}[${whiteSpace}]*/[${whiteSpace}]*${part}[${whiteSpace}]*\\)$`,
  "su",
);

/**
 * Trailing white space.
 */
const trailingSpace = regex(`[${whiteSpace}]+$`, "su");

/**
 * Leading white space.
 */
const leadingSpace = regex(`^[${whiteSpace}]+`, "su");

/**
 * One letter, the whole text.
 */
const oneLetter = regex("^\\p{L}$", "su");

/**
 * A digit at the start.
 */
const digitFirst = regex("^[0-9]", "u");

/**
 * Whether a part is a numeral or one letter.
 *
 * @param text - The part.
 * @returns Whether it is.
 */
const isNumeralOrLetter = (text: string): boolean => digitFirst.test(text) || oneLetter.test(text);

/**
 * A space character.
 */
const isSpace = regex(`^[${whiteSpace}]$`, "u");

/**
 * What may stand before a lone fraction's `(` for its parentheses to be redundant: an opening
 * bracket, or an operator that binds no tighter than the fraction's `/` and groups left (`+ - * ×
 * · =`, a comparison, a separator), so `x*(1/2)` is `x*1/2` and `3-(1/2)` is `3-1/2`.
 */
const looseBefore: ReadonlySet<string> = new Set([
  "(",
  "[",
  "{",
  "+",
  "-",
  "\u2212",
  "*",
  "\u00d7",
  "\u00b7",
  "=",
  "<",
  ">",
  "\u2264",
  "\u2265",
  ",",
  ";",
]);

/**
 * What may stand after a lone fraction's `)` for its parentheses to be redundant: a closing
 * bracket, or an operator that binds no tighter than the fraction's `/`.
 */
const looseAfter: ReadonlySet<string> = new Set([
  ")",
  "]",
  "}",
  "+",
  "-",
  "\u2212",
  "*",
  "\u00d7",
  "\u00b7",
  "=",
  "<",
  ">",
  "\u2264",
  "\u2265",
  ",",
  ";",
]);

/**
 * A sign.
 */
const signs: ReadonlySet<string> = new Set(["+", "-", "\u2212"]);

/**
 * What binds tighter than a sign after it: before one of these a sign is the operand's own, so
 * `3/-(1/2)` is 3 over −½, and deleting the parentheses would make it (3/−1)/2.
 */
const tighterThanSign: ReadonlySet<string> = new Set(["/", "\u00f7", "^", "_"]);

/**
 * Whether a lone fraction's parentheses are redundant on their left: nothing stands before them,
 * or a loose operator does ({@link looseBefore}); a sign counts only where nothing that binds
 * tighter ({@link tighterThanSign}) stands before it, so `3/-(1/2)` keeps them, `a-(1/2)`,
 * `3*-(1/2)` and `-(1/2)` do not.
 *
 * @param before - The characters before the `(`, white space dropped, in order.
 * @returns Whether they are.
 */
const looseOnLeft = (before: readonly string[]): boolean => {
  const last = before.at(-1);
  if (last === undefined) {
    return true;
  }

  if (!signs.has(last)) {
    return looseBefore.has(last);
  }

  return !tighterThanSign.has(before.at(-2) ?? "");
};

/**
 * One round of step 2: every lone fraction's parentheses deleted where they are redundant, a
 * loose operator or the text's edge on both sides ({@link looseOnLeft}, {@link looseAfter}), judged
 * on the text as the round finds it; the white space inside them goes with them.
 *
 * @param text - The text.
 * @returns It after the round.
 */
const unwrapRound = (text: string): string => {
  const pieces = Array.from(text.matchAll(parenthesisPieces), ([piece]) => piece);
  const visible = pieces.map((piece) => charsOf(piece).filter((c) => !isSpace.test(c)));

  return pieces
    .map((piece, at) => {
      const parts = loneFraction.exec(piece);
      if (parts === null) {
        return piece;
      }

      const [, numerator = "", denominator = ""] = parts;
      if (!(isNumeralOrLetter(numerator) && isNumeralOrLetter(denominator))) {
        return piece;
      }

      const after = visible.slice(at + 1).flat()[0];
      if (
        !looseOnLeft(visible.slice(0, at).flat()) ||
        !(after === undefined || looseAfter.has(after))
      ) {
        return piece;
      }

      return slice(piece, 2, lengthOf(piece) - 2)
        .replace(leadingSpace, "")
        .replace(trailingSpace, "");
    })
    .join("");
};

/**
 * Step 2: lone fractions' parentheses deleted, round after round until a round changes nothing.
 *
 * @param text - The text.
 * @returns It with every redundant lone fraction's parentheses deleted.
 */
const loneFractionsUnwrapped = (text: string): string => {
  if (!(text.includes("/") && text.includes("("))) {
    return text;
  }

  let current = text;
  for (;;) {
    const next = unwrapRound(current);
    if (next === current) {
      return current;
    }

    current = next;
  }
};

/**
 * A digit anywhere.
 */
const anyDigit = regex("[0-9]", "u");

/**
 * A letter anywhere.
 */
const anyLetter = regex("\\p{L}", "u");

/**
 * A bracket anywhere.
 */
const anyBracket = regex("[\\][]", "u");

/**
 * A thousands comma: after a digit, before exactly three digits that end the text or a non-digit
 * follows.
 */
const thousandsComma = regex("(?<=[0-9]),(?=[0-9]{3}(?:[^0-9]|$))", "gsu");

/**
 * Runs of white space, and runs of anything else.
 */
const spaceRuns = regex(`[${whiteSpace}]+|[^${whiteSpace}]+`, "gsu");

/**
 * A white space run.
 */
const spaceFirst = regex(`^[${whiteSpace}]`, "u");

/**
 * A text that ends in an integer numeral, its fractional zeros allowed (step 1 reads `2.0` as 2),
 * after its start or after a character no digit or point.
 */
const endsInInteger = regex("(?:^|[^0-9.])[0-9]+(?:[.]0*)?$", "su");

/**
 * A text that starts with a fraction of digits whose numerator is not zero.
 */
const startsWithFraction = regex("^0*[1-9][0-9]*/[0-9]", "u");

/**
 * A digit or a point.
 */
const digitOrPoint = regex("^[0-9.]$", "u");

/**
 * A text's `$` deleted, but where a numeral stands on both its sides, white space skipped: a
 * currency sign before or after an amount is read as nothing (`$5`, `-$5`, `5$`), and `5$2` is no
 * amount.
 *
 * @param text - The text.
 * @returns It without its currency signs.
 */
const withoutCurrency = (text: string): string => {
  const chars = charsOf(text);
  const neighbour = (from: number, step: 1 | -1): string | undefined => {
    for (let i = from + step; i >= 0 && i < chars.length; i += step) {
      const c = chars[i] ?? "";
      if (!isSpace.test(c)) {
        return c;
      }
    }

    return undefined;
  };

  return chars
    .filter(
      (c, at) =>
        c !== "$" ||
        (digitOrPoint.test(neighbour(at, -1) ?? "") && digitOrPoint.test(neighbour(at, 1) ?? "")),
    )
    .join("");
};

/**
 * A numeric-ish text's white space deleted, but for a mixed number's one space: a run between an
 * integer numeral, as the text before it stands once its own runs are read, and a fraction of
 * digits whose numerator is not zero.
 *
 * @param text - The text.
 * @returns It without its white space.
 */
const withoutSpaces = (text: string): string => {
  const runs = Array.from(text.matchAll(spaceRuns), (m) => m[0]);
  let current = "";
  for (const [at, run] of runs.entries()) {
    current +=
      !spaceFirst.test(run) ||
      (endsInInteger.test(current) && startsWithFraction.test(runs[at + 1] ?? ""))
        ? spaceFirst.test(run)
          ? " "
          : run
        : "";
  }

  return current;
};

/**
 * A text whose first `(` and last `)` are one pair, enclosing the whole of it: none where they are
 * not, so `(1)+(2)` has none.
 *
 * @param text - The text.
 * @returns Its inside, or none.
 */
const insideOfEnclosing = (text: string): string | undefined => {
  const chars = charsOf(text);
  if (chars[0] !== "(" || chars.at(-1) !== ")") {
    return undefined;
  }

  let depth = 0;
  for (const [at, c] of chars.entries()) {
    depth += c === "(" ? 1 : c === ")" ? -1 : 0;
    if (depth === 0 && at < chars.length - 1) {
      return undefined;
    }
  }

  return chars.slice(1, -1).join("");
};

/**
 * A numeric-ish text's canonical numerals: its currency signs and white space read away first
 * ({@link withoutCurrency}, {@link withoutSpaces}), so no numeral is shortened beside another its
 * white space then joins (`1.0 0` is 1.00, so 1); then steps 1 and 2; then its thousands commas;
 * then the parentheses enclosing it, repeatedly.
 *
 * @param text - The text.
 * @returns It with its numerals canonical.
 */
const numericNormal = (text: string): string => {
  let current = loneFractionsUnwrapped(
    withoutTrailingZeros(withoutSpaces(withoutCurrency(text))),
  ).replace(thousandsComma, "");
  for (let inside = insideOfEnclosing(current); inside !== undefined;) {
    current = inside;
    inside = insideOfEnclosing(current);
  }

  return current;
};

/**
 * A text's canonical numerals.
 *
 * @param text - The text.
 * @returns Its numerals canonical; empty where nothing is left.
 */
export const numeralNormal = (text: string): string =>
  anyDigit.test(text) && !anyLetter.test(text) && !anyBracket.test(text)
    ? numericNormal(text)
    : loneFractionsUnwrapped(withoutTrailingZeros(text));

/**
 * The `numeral-normal` operator's registry entry.
 */
export const numeralNormalOperator = inlineOperator({
  apply: ([text]) => textValue("string", numeralNormal(text.value)),
  definition: `${alphaDefinitionPrefix}numeral-normal`,
  operands: [{ form: "expression", name: "text", type: { base: "string", cardinality: "single" } }],
  result: { base: "string", cardinality: "single" },
});
