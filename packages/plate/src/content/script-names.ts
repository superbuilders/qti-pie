/**
 * The words a formula's powers, roots and scripts are said in, in English, plate's one locale, as
 * ClearSpeak, the speech style written for students, says them (Frankel, Brownstein and
 * Soiffer, "ClearSpeak Rules and Preferences", ETS; MathCAT's `ClearSpeak_Rules.yaml` and its
 * shared `default.yaml`), each at its default preference:
 *
 * - A power (`msup`): an exponent of 2 is "squared" and of 3 "cubed"; another whole number "to the
 *   fourth power", its ordinal, and zero "to the zero power", never "zeroth"; a negative whole
 *   number, an `mn` of "-3" or a minus then a whole number, "to the negative three power"; a single
 *   letter "to the n-th power"; an exponent that is or holds a power "raised to the exponent … end
 *   exponent"; any other exponent "raised to the … power", its own words between, so a fractional
 *   exponent is "raised to the one half power". The two forms are ClearSpeak's own
 *   (`default-exponent-power` for an exponent holding a power, `default` for the rest), both
 *   bounded, so neither reads into what follows.
 * - A root: `msqrt` is "the square root of …"; `mroot`'s index of 2 is "square", 3 "cube", another
 *   whole number its ordinal ("the fifth root of …"), a single letter "n-th" ("the n-th root of
 *   …"), and any other index its own words ("the … root of …"). A radicand that is more than one
 *   token or common fraction ends "end root", ClearSpeak's RootEnd wording, where speech with
 *   pauses would pause: √(x+1)+2 is "the square root of x + 1 end root + 2", √(x+1+2) "the square
 *   root of x + 1 + 2 end root".
 * - A subscript (`msub`): "x sub 1"; a subscript of more than one token "x sub i + 1 end sub", the
 *   shared rules' end of a subscript at their default verbosity, beside its "sub"; a power of a
 *   subscripted base (`msubsup`) says its subscript then its power, "x sub 1 squared", its
 *   subscript ended "end sub" where its base is said "the quantity …", so "the quantity a + b sub 4
 *   end sub squared" is never the words of (a + b₄)², "the quantity a + b sub 4 squared".
 * - An under- or overscript (`munder`, `mover`, `munderover`): "x with z below", "x with y above", "x
 *   with z below and y above".
 * - Pre- and postscripts (`mmultiscripts`): the base, then each prescript pair "pre sub … and pre
 *   super …", then each postscript pair "sub … and super …", a script of more than one token ended
 *   "end sub" or "end super" (the shared rules' literal superscript's end), an empty script
 *   (`none`) unsaid, and "with 2 prescripts" or "with 2 postscripts" first where there is more than
 *   one pair: carbon-14 is "C pre sub 6 and pre super 14". Stated limit: x with a subscript of 1
 *   and an empty superscript says what `msub` of x and 1 says, "x sub 1", as print draws them
 *   alike.
 * - A large operator (∑, ∏, ∫ and the rest of MathCAT's `LargeOperators` that its unicode table
 *   names) with limits, as an under- and overscript or a sub- and superscript: "the sum from i = 1
 *   to n", ClearSpeak's shared `bigop-both`; with a lower limit alone, "the product over i",
 *   `bigop-under`; either followed by "of" where a term follows it in its row. The term ends with
 *   no word, as ClearSpeak gives none and print bounds it by no mark: "the sum from i = 1 to n of i +
 *   1" is the words of both readings print allows.
 * - A base of a power, a subscript or an under- or overscript that is more than one token or common
 *   fraction is said "the quantity …" first, so its scripts belong to the whole of it: (x+1)² is
 *   "the quantity x + 1 squared", x+1² "x + 1 squared".
 *
 * The one table of these words, which a formula's assistive name says them by (`formulaText` in
 * `#plate/content/text.ts`), the numbers' words taken from the one table of number words
 * (`#plate/content/fraction-names.ts`). Pure.
 *
 * @module
 * @see https://raw.githubusercontent.com/NSoiffer/MathCAT/main/Rules/Languages/en/ClearSpeak_Rules.yaml
 * @see https://raw.githubusercontent.com/NSoiffer/MathCAT/main/Rules/Languages/en/SharedRules/default.yaml
 * @see https://raw.githubusercontent.com/NSoiffer/MathCAT/main/Rules/Languages/en/SharedRules/general.yaml
 * @see https://raw.githubusercontent.com/NSoiffer/MathCAT/main/Rules/Languages/en/unicode-full.yaml
 */
import { cardinalName, ordinalName } from "#plate/content/fraction-names.ts";

/**
 * An exponent or an index as its words decide: a whole number, a negative whole number, a single
 * letter, an exponent that is or holds a power (`exponent`, its own words), or anything else, by
 * its own words.
 */
export type Order =
  | { readonly kind: "exponent"; readonly words: readonly string[] }
  | { readonly kind: "letter"; readonly letter: string }
  | { readonly kind: "negative"; readonly n: number }
  | { readonly kind: "whole"; readonly n: number }
  | { readonly kind: "words"; readonly words: readonly string[] };

/**
 * Give the words a power says after its base.
 *
 * @param exponent The exponent.
 * @returns The words: "squared", "cubed", "to the fourth power", "raised to the exponent … end
 *   exponent", "raised to the … power".
 */
export const powerWords = (exponent: Order): readonly string[] => {
  switch (exponent.kind) {
    case "whole": {
      if (exponent.n === 2) {
        return ["squared"];
      }

      if (exponent.n === 3) {
        return ["cubed"];
      }

      const order = exponent.n === 0 ? cardinalName(0) : ordinalName(exponent.n);

      return order === undefined
        ? ["raised", "to", "the", String(exponent.n), "power"]
        : ["to", "the", order, "power"];
    }
    case "negative": {
      const order = cardinalName(exponent.n);

      return ["to", "the", "negative", order ?? String(exponent.n), "power"];
    }
    case "letter": {
      return ["to", "the", `${exponent.letter}-th`, "power"];
    }
    case "exponent": {
      return ["raised", "to", "the", "exponent", ...exponent.words, "end", "exponent"];
    }
    case "words": {
      return ["raised", "to", "the", ...exponent.words, "power"];
    }
  }
};

/**
 * Give the words a root says before its radicand: "the square root of", "the cube root of", "the
 * fifth root of", "the n-th root of", "the … root of".
 *
 * @param index The index, a square root's 2.
 * @returns The words.
 */
export const rootWords = (index: Order): readonly string[] => {
  const order = ((): readonly string[] => {
    switch (index.kind) {
      case "whole": {
        if (index.n === 2) {
          return ["square"];
        }

        if (index.n === 3) {
          return ["cube"];
        }

        const named = index.n === 0 ? cardinalName(0) : ordinalName(index.n);

        return named === undefined ? [String(index.n)] : [named];
      }
      case "negative": {
        return ["negative", cardinalName(index.n) ?? String(index.n)];
      }
      case "letter": {
        return [`${index.letter}-th`];
      }
      case "exponent":
      case "words": {
        return index.words;
      }
    }
  })();

  return ["the", ...order, "root", "of"];
};

/**
 * The word a subscript follows its base with.
 */
export const subscriptWord = "sub";

/**
 * The words a subscript of more than one token ends with.
 */
export const subscriptEndWords: readonly string[] = ["end", "sub"];

/**
 * The words a radicand of more than one token ends with.
 */
export const rootEndWords: readonly string[] = ["end", "root"];

/**
 * Give the words an under- or overscript says after its base: "with z below", "with y above",
 * "with z below and y above".
 *
 * @param scripts The scripts' words.
 * @param scripts.under The underscript's, none for an `mover`.
 * @param scripts.over The overscript's, none for an `munder`.
 * @returns The words.
 */
export const scriptWords = (scripts: {
  readonly over?: readonly string[];
  readonly under?: readonly string[];
}): readonly string[] => [
  "with",
  ...(scripts.under === undefined ? [] : [...scripts.under, "below"]),
  ...(scripts.under !== undefined && scripts.over !== undefined ? ["and"] : []),
  ...(scripts.over === undefined ? [] : [...scripts.over, "above"]),
];

/**
 * The words a base of more than one token is said after, before its words, where a power, a
 * subscript or an under- or overscript follows it.
 */
export const quantityWords: readonly string[] = ["the", "quantity"];

/**
 * The words a superscript of `mmultiscripts` of more than one token ends with, as the shared rules'
 * literal superscript ends ("end super").
 */
export const superscriptEndWords: readonly string[] = ["end", "super"];

/**
 * One pair of an `mmultiscripts`'s scripts that holds a script, each its words with its end already
 * said, none for an empty script (`none`), which is said by no words. A pair of two empty scripts
 * says nothing and is no pair the words count, so it is no `ScriptPair`: its reader leaves it out
 * before it counts a side's pairs.
 */
export type ScriptPair =
  | readonly [sub: readonly string[], sup: readonly string[] | undefined]
  | readonly [sub: undefined, sup: readonly string[]];

/**
 * Give the words of one pair of scripts: its subscript, "and", its superscript, each after its
 * word ("sub", "super", "pre sub", "pre super"), an empty one left unsaid.
 *
 * @param prefix The words before each script's word: "pre" for a prescript, none for a postscript.
 * @param pair The pair.
 * @returns The words.
 */
const pairWords = (prefix: readonly string[], [sub, sup]: ScriptPair): readonly string[] => [
  ...(sub === undefined ? [] : [...prefix, "sub", ...sub]),
  ...(sub !== undefined && sup !== undefined ? ["and"] : []),
  ...(sup === undefined ? [] : [...prefix, "super", ...sup]),
];

/**
 * Give the words of an `mmultiscripts`'s scripts, after its base: each prescript pair, then each
 * postscript pair, each pair's subscript then its superscript, "with 2 prescripts" or "with 2
 * postscripts" first where a side holds more than one pair. Each pair holds a script
 * ({@link ScriptPair}), so the counts are of the pairs said.
 *
 * @param scripts The scripts' pairs.
 * @param scripts.pre The prescript pairs.
 * @param scripts.post The postscript pairs.
 * @returns The words: "pre sub 6 and pre super 14", "sub i and super 2".
 */
export const multiscriptWords = (scripts: {
  readonly post: readonly ScriptPair[];
  readonly pre: readonly ScriptPair[];
}): readonly string[] => [
  ...(scripts.pre.length > 1 ? ["with", String(scripts.pre.length), "prescripts"] : []),
  ...scripts.pre.flatMap((pair) => pairWords(["pre"], pair)),
  ...(scripts.post.length > 1
    ? [
        ...(scripts.pre.length > 0 ? ["and"] : []),
        "with",
        String(scripts.post.length),
        "postscripts",
      ]
    : []),
  ...scripts.post.flatMap((pair) => pairWords([], pair)),
];

/**
 * The large operators a formula says by name where limits stand on them, each by MathCAT's English
 * name (`unicode-full.yaml`), among its `LargeOperators` (`definitions.yaml`).
 */
export const largeOperatorNames: ReadonlyMap<string, readonly string[]> = new Map([
  ["\u2211", ["sum"]],
  ["\u220F", ["product"]],
  ["\u2210", ["co-product"]],
  ["\u222B", ["integral"]],
  ["\u222C", ["double", "integral"]],
  ["\u222D", ["triple", "integral"]],
  ["\u222E", ["contour", "integral"]],
  ["\u22C0", ["logical", "and"]],
  ["\u22C1", ["logical", "or"]],
  ["\u22C2", ["intersection"]],
  ["\u22C3", ["union"]],
  ["\u2A01", ["circled", "plus", "operator"]],
  ["\u2A02", ["circled", "times", "operator"]],
]);

/**
 * Give the words of a large operator with limits: "the sum from i = 1 to n" with both, "the product
 * over i" with a lower limit alone.
 *
 * @param operator The operator's name's words.
 * @param limits The limits' words.
 * @param limits.lower The lower limit's.
 * @param limits.upper The upper limit's, none for a lower limit alone.
 * @returns The words.
 */
export const largeOperatorWords = (
  operator: readonly string[],
  limits: { readonly lower: readonly string[]; readonly upper?: readonly string[] },
): readonly string[] =>
  limits.upper === undefined
    ? ["the", ...operator, "over", ...limits.lower]
    : ["the", ...operator, "from", ...limits.lower, "to", ...limits.upper];

/**
 * The word between a large operator with limits and the term it applies to, where one follows it.
 */
export const largeOperandWord = "of";
