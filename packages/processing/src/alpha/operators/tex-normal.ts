/**
 * `tex-normal` (composable-operators.md §2.1 P2): the presentation normal form of typed math and
 * TeX, rewritten to a fixpoint, innermost first; it never reorders, evaluates or drops a grouping
 * that carries meaning. Each pass applies T-1, T-2, T-3, T-4, T-9, T-5, T-7, T-6 and T-8 in that
 * order (empty templates before arguments are braced; spacing before fractions, so "one numeral"
 * never depends on the order rules happened to run in). A command is a control word, a backslash
 * and a maximal run of ASCII letters, so `\left` never matches `\leftarrow`; an unbraced argument
 * is one TeX token after optional spaces (one digit, one ASCII letter, one Greek letter or one
 * Greek command), and T-6's "one numeral or one name" also a numeral `[0-9]+(\.[0-9]+)?`; every
 * rule, T-8 included, runs inside the fixpoint.
 *
 * Every character a rule deletes or rewrites is one the rule names: white space, the presentation
 * commands, the zero-width characters, the synonyms, the empty templates and V-25's answer
 * punctuation. No rule deletes a character for being outside an alphabet, so a character no rule
 * names (`#`, `@`, `?`, an emoji, an unpaired bracket) stays where it was written, and an answer
 * that holds one is never read as the answer without it (`6#` is not `6`; the ruling of 2026-11-28,
 * which withdrew V-28's edge junk).
 *
 * The rules are the SQL grader's `p3.tex_normal`, its places counted in code points as PostgreSQL
 * counts them; the differential against it on every LaTeX key and box row is their oracle. The
 * fixpoint needs its passes: T-5's bracing and T-6's fraction take one `\frac` a pass, T-8 one
 * character of an edge a pass, T-9 one level of `{}` a pass, text commands unwrap innermost first,
 * and a rule's deletion joins neighbours into a site of a rule earlier in the pass (`\lef\left t`
 * is `\left`, `= >` is `=>`, `\\\\` halves). The results hang on that interleaving: a vulgar
 * fraction is placed while the `\frac` before it is still unbraced (`\frac ½` is `\frac(1/2)`,
 * whose numerator T-5 then reads as `(`), so no single pass of the same rules reaches the same
 * normal form.
 *
 * So the passes run as written, and a pass costs what changed. The text is a linked list of its
 * code points, never reordered, and every rewrite logs the characters it wrote and their
 * neighbours. A rule that rewrites every site of the text re-examines only the windows around what
 * was logged since it last ran: its last run left no site that touches none of its own rewrites
 * (it rewrote every site its input held), and a site is decided by a bounded window, by a run of
 * white space, letters or backslashes it consumes, or by structures every rewrite keeps exact (each
 * `\frac` and `\sqrt`'s arguments, the braces' pairs and order, the `\frac` places in order). T-5
 * and T-6, which rewrite only the first site, read it from sets ordered by the characters' places
 * in the input, which no rewrite reorders; a command's backslash is always an input character (a
 * rewrite keeps the first character it replaces). Vulgar fractions are written by no rule, so T-6
 * places them in the first pass alone. Each pass is therefore exactly the pass the rules define,
 * and the fixpoint is the same text; a differential against the pass-by-pass port is its proof
 * beside this argument.
 *
 * The bound: a text of n code points takes O(n) work. Every rewrite deletes or writes characters
 * a rule names, and the characters written over the whole fixpoint are O(n) (each rule writes a
 * bounded text per character it consumes, and nothing writes the characters that start a chain:
 * no rule writes `=`, `π`, `√` or a vulgar fraction; T-5 braces a `\frac` once); each logged
 * character costs each rule a bounded window, and each pass a constant per rule, and every pass
 * rewrites something. The one exception is a brace whose escape changes (a backslash run before it
 * changes parity, which only a deletion between a backslash and a brace does): its pass re-pairs
 * the braces, O(n).
 *
 * @module
 */
import { regex } from "arkregex";
import { isGreekCommand } from "#processing/alpha/greek.ts";
import { OrderSet } from "#processing/alpha/order-set.ts";
import { charsOf, whiteSpace } from "#processing/alpha/text.ts";
import { invariant } from "#processing/invariant.ts";
import { alphaDefinitionPrefix, inlineOperator } from "#processing/operator.ts";
import { textValue } from "#processing/value.ts";

/**
 * One white space character, the whole text.
 */
const oneSpace = regex(`^[${whiteSpace}]$`, "u");

/**
 * Whether a character is white space.
 *
 * @param c - The character, or "" for none.
 * @returns Whether it is.
 */
const isSpace = (c: string): boolean => c !== "" && oneSpace.test(c);

/**
 * Whether a character is an ASCII digit.
 *
 * @param c - The character, or "" for none.
 * @returns Whether it is.
 */
const isDigit = (c: string): boolean => c.length === 1 && c >= "0" && c <= "9";

/**
 * Whether a character is an ASCII letter.
 *
 * @param c - The character, or "" for none.
 * @returns Whether it is.
 */
const isAsciiLetter = (c: string): boolean =>
  c.length === 1 && ((c >= "A" && c <= "Z") || (c >= "a" && c <= "z"));

/**
 * Whether a character is a brace.
 *
 * @param c - The character, or "" for none.
 * @returns Whether it is.
 */
const isBrace = (c: string): boolean => c === "{" || c === "}";

/**
 * One Greek letter, the whole text: Α-Ρ, Σ-Ω, α-ω and the variants ϑ ϕ ϖ ϱ ϵ.
 */
const oneGreekLetter = regex(
  "^[\\u0391-\\u03a1\\u03a3-\\u03a9\\u03b1-\\u03c9\\u03d1\\u03d5\\u03d6\\u03f1\\u03f5]$",
  "u",
);

/**
 * One numeral, signed, the whole text.
 */
const oneNumeral = regex("^-?[0-9]+(?:[.][0-9]+)?$", "u");

/**
 * One letter, the whole text.
 */
const oneLetter = regex("^\\p{L}$", "u");

/**
 * Whether a text is one TeX token, as an unbraced argument is read: one digit, one ASCII letter,
 * one Greek letter or one Greek command (T-5).
 *
 * @param text - The text.
 * @returns Whether it is one.
 */
const isOneToken = (text: string): boolean =>
  (text.startsWith("\\") && isGreekCommand(text.slice(1))) ||
  isDigit(text) ||
  isAsciiLetter(text) ||
  oneGreekLetter.test(text);

/**
 * The longest one TeX token is: a backslash and the longest Greek command's name, `varepsilon`.
 */
const tokenMost = 11;

/**
 * The longest text command's name, `operatorname`.
 */
const textCommandMost = 12;

/**
 * The characters a ws-free answer operator is (T-7): white space beside one is deleted.
 */
const operators = "-+*/=<>÷";

/**
 * The opening brackets: white space after one is deleted (T-7).
 */
const openings = "([{";

/**
 * The closing brackets: white space before one is deleted (T-7).
 */
const closings = "])}";

/**
 * Whether a character is one of a list's.
 *
 * @param list - The list.
 * @param c - The character, or "" for none.
 * @returns Whether it is.
 */
const among = (list: string, c: string): boolean => c !== "" && list.includes(c);

/**
 * A thin space's character after its backslash (`\,` `\:` `\;` `\!`).
 */
const thinMarks = ",:;!";

/**
 * The text commands whose braced content T-2 keeps without them.
 */
const textCommands: ReadonlySet<string> = new Set([
  "mathbf",
  "mathit",
  "mathrm",
  "mbox",
  "operatorname",
  "text",
  "textrm",
]);

/**
 * A character that, before a fraction, regroups it.
 */
const regroupingBefore = ")]}*/÷^_!%";

/**
 * A character that, after a fraction, regroups it.
 */
const regroupingAfter = regex("^[0-9^_!%]$", "u");

/**
 * A character a term may start after (T-6's mixed number, G's): an opening bracket, a sign, a
 * relation or `,`.
 */
const termOpenings = "([{+-±=<>≤≥≠,";

/**
 * The vulgar fraction characters, each as a/b.
 */
const vulgarFractions = {
  "¼": "1/4",
  "½": "1/2",
  "¾": "3/4",
  "⅐": "1/7",
  "⅑": "1/9",
  "⅒": "1/10",
  "⅓": "1/3",
  "⅔": "2/3",
  "⅕": "1/5",
  "⅖": "2/5",
  "⅗": "3/5",
  "⅘": "4/5",
  "⅙": "1/6",
  "⅚": "5/6",
  "⅛": "1/8",
  "⅜": "3/8",
  "⅝": "5/8",
  "⅞": "7/8",
} as const satisfies Readonly<Record<string, string>>;

/**
 * Whether a character is a vulgar fraction character.
 *
 * @param c - The character.
 * @returns Whether it is.
 */
const isVulgarFraction = (c: string): c is keyof typeof vulgarFractions =>
  Object.hasOwn(vulgarFractions, c);

/**
 * What must follow a literal alternative for it to match: anything, no ASCII letter, or an ASCII
 * letter (`(?![A-Za-z])`, `(?=[A-Za-z])`).
 */
type Ahead = "any" | "no letter" | "letter";

/**
 * One alternative of a literal rule: its characters and what must follow them.
 */
interface Alternative {
  readonly ahead: Ahead;
  readonly chars: readonly string[];
}

/**
 * A rule that rewrites each match of literal alternatives, tried in order at each place and read
 * left to right without overlap, as a global JavaScript replace reads them: the text it writes,
 * whether a match takes the white space after it, the characters its alternatives hold and start
 * with, their first two characters, and its reach, the longest alternative.
 */
interface LiteralRule {
  readonly alternatives: readonly Alternative[];
  readonly chars: ReadonlySet<string>;
  readonly firsts: ReadonlySet<string>;
  readonly openings: readonly string[];
  readonly reach: number;
  readonly to: string;
  readonly trailingSpace: boolean;
}

/**
 * A literal alternative.
 *
 * @param text - Its characters.
 * @param ahead - What must follow them.
 * @returns The alternative.
 */
const literal = (text: string, ahead: Ahead): Alternative => ({ ahead, chars: charsOf(text) });

/**
 * A literal rule.
 *
 * @param alternatives - Its alternatives, in the order they are tried.
 * @param to - The text a match is rewritten to.
 * @param trailingSpace - Whether a match takes the white space after it.
 * @returns The rule.
 */
const literalRule = (
  alternatives: readonly Alternative[],
  to: string,
  trailingSpace: boolean,
): LiteralRule => ({
  alternatives,
  chars: new Set(alternatives.flatMap((each) => each.chars)),
  firsts: new Set(alternatives.map((each) => each.chars[0] ?? "")),
  openings: alternatives.map((each) => each.chars.slice(0, 2).join("")),
  reach: alternatives.reduce((most, each) => Math.max(most, each.chars.length), 0),
  to,
  trailingSpace,
});

/**
 * T-1's escapes after the halving, and T-2's `\left` and `\right` with the white space after them.
 */
const escapesAndSizing: readonly LiteralRule[] = [
  literalRule([literal("\\%", "any")], "%", false),
  literalRule([literal("\\$", "any")], "$", false),
  literalRule([literal("\\left", "no letter"), literal("\\right", "no letter")], "", true),
];

/**
 * T-2's thin spaces, quads, `\ `, `~` and zero-width characters, then T-3's synonyms up to the
 * relations: `\dfrac` `\tfrac`, `\cdot` `\times` and the multiplication signs, `√`, `\div`, `\geq`
 * `\leq` `\neq`, `\lbrack` `\rbrack`, the dashes, `=>` `=<`, `\gt` `\lt`, `≥` `≤` `≠` and their
 * ASCII forms, each with a space where a letter follows.
 */
const presentationAndSynonyms: readonly LiteralRule[] = [
  literalRule(
    [literal("\\,", "any"), literal("\\:", "any"), literal("\\;", "any"), literal("\\!", "any")],
    "",
    false,
  ),
  literalRule([literal("\\qquad", "no letter"), literal("\\quad", "no letter")], " ", false),
  literalRule([literal("\\ ", "any")], " ", false),
  literalRule([literal("~", "any")], " ", false),
  literalRule(
    [
      literal("​", "any"),
      literal("‌", "any"),
      literal("‍", "any"),
      literal("⁠", "any"),
      literal("﻿", "any"),
    ],
    "",
    false,
  ),
  literalRule([literal("\\dfrac", "no letter"), literal("\\tfrac", "no letter")], "\\frac", false),
  literalRule([literal("\\cdot", "no letter"), literal("\\times", "no letter")], "*", false),
  literalRule(
    [literal("×", "any"), literal("·", "any"), literal("⋅", "any"), literal("∙", "any")],
    "*",
    false,
  ),
  literalRule([literal("√", "any")], "\\sqrt ", false),
  literalRule([literal("\\div", "no letter")], "÷", false),
  literalRule([literal("\\geqslant", "no letter"), literal("\\geq", "no letter")], "\\ge", false),
  literalRule([literal("\\leqslant", "no letter"), literal("\\leq", "no letter")], "\\le", false),
  literalRule([literal("\\neq", "no letter")], "\\ne", false),
  literalRule([literal("\\lbrack", "no letter")], "[", false),
  literalRule([literal("\\rbrack", "no letter")], "]", false),
  literalRule(
    [
      literal("−", "any"),
      literal("‐", "any"),
      literal("‑", "any"),
      literal("‒", "any"),
      literal("–", "any"),
      literal("—", "any"),
      literal("﹣", "any"),
      literal("－", "any"),
    ],
    "-",
    false,
  ),
  literalRule([literal("=>", "letter")], "\\ge ", false),
  literalRule([literal("=>", "any")], "\\ge", false),
  literalRule([literal("=<", "letter")], "\\le ", false),
  literalRule([literal("=<", "any")], "\\le", false),
  literalRule([literal("\\gt", "no letter")], ">", false),
  literalRule([literal("\\lt", "no letter")], "<", false),
  literalRule([literal("≥", "letter"), literal(">=", "letter")], "\\ge ", false),
  literalRule([literal("≥", "any"), literal(">=", "any")], "\\ge", false),
  literalRule([literal("≤", "letter"), literal("<=", "letter")], "\\le ", false),
  literalRule([literal("≤", "any"), literal("<=", "any")], "\\le", false),
  literalRule([literal("≠", "letter"), literal("!=", "letter")], "\\ne ", false),
  literalRule([literal("≠", "any"), literal("!=", "any")], "\\ne", false),
];

/**
 * T-3's synonyms after the relations: π, ², ³, and the degree, double prime and prime symbols.
 */
const symbols: readonly LiteralRule[] = [
  literalRule([literal("π", "letter")], "\\pi ", false),
  literalRule([literal("π", "any")], "\\pi", false),
  literalRule([literal("²", "any")], "^2", false),
  literalRule([literal("³", "any")], "^3", false),
  literalRule(
    [
      literal("^{\\circ}", "any"),
      literal("^\\circ", "no letter"),
      literal("\\circ", "no letter"),
      literal("\\degree", "no letter"),
      literal("º", "any"),
    ],
    "°",
    false,
  ),
  literalRule(
    [
      literal("^{\\prime\\prime}", "any"),
      literal("^\\prime\\prime", "no letter"),
      literal("\\prime\\prime", "no letter"),
      literal("''", "any"),
      literal("”", "any"),
    ],
    "″",
    false,
  ),
  literalRule(
    [
      literal("^{\\prime}", "any"),
      literal("^\\prime", "no letter"),
      literal("\\prime", "no letter"),
      literal("’", "any"),
      literal("'", "any"),
    ],
    "′",
    false,
  ),
];

/**
 * T-9's empty templates deleted with their commands: `\frac{}{}`, then `\sqrt{}` and `\sqrt[]{}`,
 * then `^{}` and `_{}`.
 */
const emptyTemplates: readonly LiteralRule[] = [
  literalRule([literal("\\frac{}{}", "any")], "", false),
  literalRule([literal("\\sqrt[]{}", "any"), literal("\\sqrt{}", "any")], "", false),
  literalRule([literal("^{}", "any"), literal("_{}", "any")], "", false),
];

/**
 * Every literal rule, in the order a pass applies them: a rule's place here is its queue's.
 */
const literalRules: readonly LiteralRule[] = [
  ...escapesAndSizing,
  ...presentationAndSynonyms,
  ...symbols,
  ...emptyTemplates,
];

/**
 * For each character a literal rule's alternatives hold, the rules that hold it, by their place
 * in {@link literalRules}.
 */
const literalRulesHolding: ReadonlyMap<string, readonly number[]> = (() => {
  const holding = new Map<string, number[]>();
  for (const [i, rule] of literalRules.entries()) {
    for (const c of rule.chars) {
      const rules = holding.get(c) ?? [];
      rules.push(i);
      holding.set(c, rules);
    }
  }

  return holding;
})();

/**
 * The text's start, a node before every character.
 */
const start = 0;

/**
 * The text's end, a node after every character.
 */
const end = 1;

/**
 * One macro argument as TeX reads it from a place: white space skipped, then a brace group, a
 * control word or symbol, or one character. `from` is the place reading started, `first` and
 * `last` its first and last characters (a group's braces), `endsAt` the character after it.
 */
interface Argument {
  readonly braced: boolean;
  readonly endsAt: number;
  readonly first: number;
  readonly from: number;
  readonly last: number;
}

/**
 * A `\frac`'s arguments, as T-5, T-6 and T-9 read them, and whether it is written as T-5 writes
 * it, braced and side by side.
 */
interface FracArguments {
  readonly a: Argument | undefined;
  readonly b: Argument | undefined;
  readonly canonical: boolean;
}

/**
 * A `\sqrt`'s argument as T-5 reads it (white space, an index `[...]` to the first `]`, white
 * space, the argument) and whether it is written as T-5 writes it.
 */
interface SqrtArguments {
  readonly a: Argument | undefined;
  readonly afterCommand: number;
  readonly canonical: boolean;
  readonly index: number;
}

/**
 * Where T-6 places a fraction: after an integer numeral that starts a term, one space before it (a
 * mixed number); wrapped as (a/b) where left-to-right reading would regroup it; or as it is.
 * `kept` is the last character before it that is not white space.
 */
interface Placement {
  readonly kept: number;
  readonly mode: "mixed" | "plain" | "wrapped";
}

/**
 * A fraction part's content less the white space at its edges: its first and last characters.
 */
interface Trimmed {
  readonly first: number;
  readonly last: number;
}

/**
 * Which characters of a run are white space inside a numeral: a run of it between two digits.
 *
 * @param cs - The run's characters.
 * @returns Whether each is.
 */
const spacesInside = (cs: readonly string[]): readonly boolean[] => {
  const masked = cs.map(() => false);
  let i = 0;
  while (i < cs.length) {
    if (!isSpace(cs[i] ?? "")) {
      i += 1;
      continue;
    }

    let j = i;
    while (j < cs.length && isSpace(cs[j] ?? "")) {
      j += 1;
    }
    if (i > 0 && isDigit(cs[i - 1] ?? "") && isDigit(cs[j] ?? "")) {
      masked.fill(true, i, j);
    }

    i = j;
  }

  return masked;
};

/**
 * Where a numeral's digits and its `,ddd` groups run to from a place: the place after them.
 *
 * @param w - The characters read.
 * @param wm - Which are white space inside a numeral.
 * @param from - The place, from 0.
 * @returns The place after the numeral's digits.
 */
const digitsEnd = (w: readonly string[], wm: readonly boolean[], from: number): number => {
  let q = from;
  while (q < w.length && (isDigit(w[q] ?? "") || wm[q] === true)) {
    q += 1;
  }
  while (
    w[q] === "," &&
    isDigit(w[q + 1] ?? "") &&
    isDigit(w[q + 2] ?? "") &&
    isDigit(w[q + 3] ?? "") &&
    !isDigit(w[q + 4] ?? "")
  ) {
    q += 4;
  }

  return q;
};

/**
 * Where, reading a run of digits, commas and white space left to right as G's lexer reads numerals,
 * the numeral that ends exactly at `stop` starts; none where no numeral ends there.
 *
 * @param w - The run, then the characters after it.
 * @param wm - Which are white space inside a numeral.
 * @param stop - The place, from 0, after the run.
 * @returns The place, from 0, its numeral starts, or none.
 */
const numeralEnd = (
  w: readonly string[],
  wm: readonly boolean[],
  stop: number,
): number | undefined => {
  let pos = 0;
  while (pos < stop) {
    if (w[pos] === ",") {
      pos += 1;
      continue;
    }

    const q = digitsEnd(w, wm, pos);
    if (q === stop) {
      return pos;
    }

    if (q > stop) {
      return undefined;
    }

    pos = q;
  }

  return undefined;
};

/**
 * A digit, a comma or white space: a character of a numeral's tail, the whole text.
 */
const numeralTailChar = regex(`^[0-9,${whiteSpace}]$`, "u");

/**
 * One digit or comma, the whole text.
 */
const digitOrComma = regex("^[0-9,]$", "u");

/**
 * A character where a term may start after it.
 */
const termOpening = regex("^[(\\[{+\\-±=<>≤≥≠,]$", "u");

/**
 * A relation command, the whole text.
 */
const relationCommandEnd = regex("^\\\\(?:le|ge|ne)$", "u");

/**
 * Whether a term may start at place `at`, judged on the text before it, white space skipped: the
 * text's start, an opening bracket, `+`, `-`, `±`, `=`, a relation (a sign, or `\le`, `\ge`, `\ne`)
 * or `,`. T-6's mixed number and G's take this one condition.
 *
 * @param at - The place of the term's first character.
 * @param chars - The text's characters.
 * @returns Whether a term may start there.
 */
export const termStartsAt = (at: number, chars: readonly string[]): boolean => {
  let stop = Math.min(at - 1, chars.length);
  while (stop > 0 && oneSpace.test(chars[stop - 1] ?? "")) {
    stop -= 1;
  }

  return (
    stop === 0 ||
    termOpening.test(chars[stop - 1] ?? "") ||
    relationCommandEnd.test(chars.slice(Math.max(stop - 3, 0), stop).join(""))
  );
};

/**
 * The place of the first character of the integer numeral whose last character is at `last`, as G's
 * lexer reads numerals left to right (digits, then each `,ddd` group no digit follows; a stray
 * comma skipped), white space between two of its digits inside it (`1 0` is the numeral 10,
 * starting at `1`), or none where the digits there are no such numeral's end, or a decimal's
 * fraction (a `.` before the numeral). `1,000` is one numeral; `3,2` is `3`, a list comma, then
 * `2`; `1 ,000` is `1`, white space, `,000`.
 *
 * @param last - The place of the numeral's last character.
 * @param chars - The text's characters.
 * @returns The place of its first character, or none.
 */
export const integerNumeralStart = (last: number, chars: readonly string[]): number | undefined => {
  const stop = Math.min(last, chars.length);
  let from = stop;
  while (from > 0 && numeralTailChar.test(chars[from - 1] ?? "")) {
    from -= 1;
  }
  const cs = chars.slice(from, stop);
  const masked = spacesInside(cs);
  let r = cs.length;
  while (r > 0 && (digitOrComma.test(cs[r - 1] ?? "") || masked[r - 1] === true)) {
    r -= 1;
  }
  const after = chars.slice(last, last + 5);
  const pos = numeralEnd(
    [...cs.slice(r), ...after],
    [...masked.slice(r), ...after.map(() => false)],
    cs.length - r,
  );
  if (pos === undefined) {
    return undefined;
  }

  const first = last - cs.length + r + pos + 1;

  return first > 1 && chars[first - 2] === "." ? undefined : first;
};

/**
 * A text's TeX normal form computed: the text as a linked list of its code points, the log of
 * every rewrite, each rule's place in that log, and the structures the rules that reach past a
 * window read (each `\frac` and `\sqrt`'s arguments, the braces' pairs and order, the ordered sets
 * of `\frac`, `\sqrt` and `]` places). Node 0 is the text's start and node 1 its end; the input's
 * character i is node i + 2, and a character a rewrite writes is a new node.
 */
class TexNormalForm {
  /**
   * Each node's character ("" for the start and the end).
   */
  private readonly ch: string[] = ["", ""];

  /**
   * Each node's next node.
   */
  private readonly nx: number[] = [end, end];

  /**
   * Each node's previous node.
   */
  private readonly pv: number[] = [start, start];

  /**
   * Each node's place in the input, or -1 for a written one.
   */
  private readonly origin: number[] = [-1, -1];

  /**
   * Each node's anchor: the input place of the last input character at or before it when it was
   * written (its own place for an input character), -1 before every input character. Characters
   * never reorder, so a written node lies after its anchor and before every later input character.
   */
  private readonly anchor: number[] = [-1, -1];

  /**
   * Whether each node is deleted.
   */
  private readonly gone: boolean[] = [false, false];

  /**
   * The log: each rewrite's written or changed nodes and the neighbours of each.
   */
  private readonly log: number[] = [];

  /**
   * How many rewrites have changed the text.
   */
  private changes = 0;

  /**
   * Each rule's place in the log: the entries before it it has read.
   */
  private readonly cursors: number[] = [];

  /**
   * Each literal rule's queue: the logged nodes it may be in a match with, as {@link entries}
   * reads them, filled as each is logged.
   */
  private readonly literalQueues: number[][] = literalRules.map(() => []);

  /**
   * The structures' place in the log.
   */
  private kept = 0;

  /**
   * A counter that names each scan, and the two stamps scans mark nodes with.
   */
  private scan = 0;

  /**
   * One stamp each node carries: the scan that last listed it as a rule's entry.
   */
  private readonly listed: number[] = [0, 0];

  /**
   * One stamp each node carries: the scan that last visited it.
   */
  private readonly visited: number[] = [0, 0];

  /**
   * Each active brace's pair (-1 for none), as TeX pairs braces a backslash does not escape.
   */
  private readonly pair: number[] = [-1, -1];

  /**
   * Each brace's activity as last read: 1 where an even run of backslashes precedes it, 0 where
   * an odd one escapes it, -1 for a node that is no brace.
   */
  private readonly active: number[] = [-1, -1];

  /**
   * Whether the pairs must be read again before an argument is: a brace changed its escape, or
   * one brace of a pair was deleted alone.
   */
  private pairsStale = true;

  /**
   * Each brace's previous and next brace in the text, escaped or not (the text's start and end for
   * none).
   */
  private readonly braceBefore: number[] = [start, start];

  /**
   * Each brace's next brace in the text.
   */
  private readonly braceAfter: number[] = [end, end];

  /**
   * The ranks that hold a brace, and the last brace of each such rank.
   */
  private readonly braceRanks: OrderSet;

  /**
   * The last brace of each rank, -1 for none.
   */
  private readonly lastBraceOfRank: number[];

  /**
   * The brace before each deleted brace, as it was deleted: where a text command's content may
   * have lost its last brace.
   */
  private readonly braceGaps: number[] = [];

  /**
   * The braces' gaps the text commands' rule has read.
   */
  private gapsRead = 0;

  /**
   * The input places of every `\frac` written as a substring, as T-6 reads "holds a `\frac`".
   */
  private readonly fracSubstrings: OrderSet;

  /**
   * The input places of every `\frac` command.
   */
  private readonly fracs: OrderSet;

  /**
   * The input places of every `\sqrt` command.
   */
  private readonly sqrts: OrderSet;

  /**
   * The input places of every `]`.
   */
  private readonly closingBrackets: OrderSet;

  /**
   * The `\frac` commands T-5 braces next: their arguments read, not written as T-5 writes them.
   */
  private readonly fracsToBrace: OrderSet;

  /**
   * The `\frac` commands T-6 may write: written as T-5 writes them, holding no `\frac`.
   */
  private readonly fracsToWrite: OrderSet;

  /**
   * The `\sqrt` commands T-5 braces next.
   */
  private readonly sqrtsToBrace: OrderSet;

  /**
   * Each `\frac`'s arguments, by its backslash.
   */
  private readonly fracArguments = new Map<number, FracArguments>();

  /**
   * Each `\sqrt`'s argument, by its backslash.
   */
  private readonly sqrtArguments = new Map<number, SqrtArguments>();

  /**
   * The commands whose arguments must be read again.
   */
  private readonly stale = new Set<number>();

  /**
   * The nodes that each node's change makes stale: pairs of a command's backslash and its reading's
   * version.
   */
  private readonly watchers: (number[] | undefined)[] = [undefined, undefined];

  /**
   * Each command's reading's version.
   */
  private readonly version: number[] = [0, 0];

  /**
   * How many arguments name each `{` as theirs (T-9 keeps such a `{}`).
   */
  private readonly argumentOf: number[] = [0, 0];

  /**
   * The `{` nodes each command's reading names as its arguments'.
   */
  private readonly argumentBraces = new Map<number, readonly number[]>();

  /**
   * The `{` nodes whose argument count changed since T-9 last read: where a `{}` may have lost or
   * gained its keeping.
   */
  private readonly keepingChanged: number[] = [];

  /**
   * The input places whose `\frac` substring appeared or went since the structures last read.
   */
  private readonly fracSubstringsChanged: number[] = [];

  /**
   * Every character, and every two neighbouring characters, the text has held: a literal rule none
   * of whose alternatives starts with one has no match.
   */
  private readonly written = new Set<string>();

  /**
   * Whether the first pass is running: vulgar fractions are placed in it alone.
   */
  private firstPass = true;

  /**
   * @param input - The text.
   */
  constructor(input: string) {
    const chars = charsOf(input);
    let previous = start;
    for (const [i, c] of chars.entries()) {
      const node = this.node(c, i, i);
      this.nx[previous] = node;
      this.pv[node] = previous;
      previous = node;
    }
    this.nx[previous] = end;
    this.pv[end] = previous;
    for (let x = this.next(start); x !== end; x = this.next(x)) {
      this.log.push(x);
      this.written.add(this.char(x));
      this.written.add(this.char(x) + this.char(this.next(x)));
    }
    const places = Math.max(chars.length, 1);
    this.fracSubstrings = new OrderSet(places);
    this.fracs = new OrderSet(places);
    this.sqrts = new OrderSet(places);
    this.closingBrackets = new OrderSet(places);
    this.fracsToBrace = new OrderSet(places);
    this.fracsToWrite = new OrderSet(places);
    this.sqrtsToBrace = new OrderSet(places);
    this.braceRanks = new OrderSet(2 * places + 3);
    this.lastBraceOfRank = Array.from({ length: 2 * places + 3 }, () => -1);
    let brace = start;
    for (let x = this.next(start); x !== end; x = this.next(x)) {
      if (!isBrace(this.char(x))) {
        continue;
      }

      this.braceAfter[brace] = x;
      this.braceBefore[x] = brace;
      brace = x;
      this.braceRanks.add(this.rank(x));
      this.lastBraceOfRank[this.rank(x)] = x;
    }
    this.braceAfter[brace] = end;
    this.braceBefore[end] = brace;
  }

  /**
   * The normal form: the passes run until one changes nothing.
   *
   * @returns The text.
   */
  normalForm(): string {
    for (;;) {
      const before = this.changes;
      this.pass();
      this.firstPass = false;
      if (this.changes === before) {
        return this.text();
      }
    }
  }

  /**
   * One pass: T-1 escapes; T-2 presentation commands (`\left` and `\right` with the white space
   * after them, `\,` `\:` `\;` `\!` deleted but for a run of them right after a command and before
   * a letter, one space, since a space terminates a control word; `\quad`, `\qquad`, `\ ` and `~`
   * a space; the zero-width characters deleted); T-3 synonyms (`⋅` and `∙` as `*`, `√` as
   * `\sqrt`, `=>` `=<` `\gt` `\lt`, the relations, π, ², ³, degree and prime symbols among them);
   * T-4 unwrapping, innermost first; T-9 empty templates; T-5 arguments; T-7 spacing; T-6
   * fractions (the vulgar fraction characters first); T-8 answer punctuation (V-25: a leading `=`,
   * an `e.g.` frame, a final `.`, `,` or `;`). Each rule reads the text as the rules before it in
   * the pass left it.
   */
  private pass(): void {
    let rule = 0;
    let queue = 0;
    this.halving(rule++);
    for (const each of escapesAndSizing) {
      this.literals(queue++, each);
    }
    this.thinAfterCommand(rule++);
    for (const each of presentationAndSynonyms) {
      this.literals(queue++, each);
    }
    this.relations(rule++);
    for (const each of symbols) {
      this.literals(queue++, each);
    }
    this.textCommands(rule++);
    for (const each of emptyTemplates) {
      this.literals(queue++, each);
    }
    this.keep();
    this.emptyGroups(rule++);
    this.keep();
    this.braced();
    this.scripts(rule++);
    this.spacing(rule++);
    if (this.firstPass) {
      this.vulgar();
    }
    this.keep();
    this.fraction();
    this.edges();
  }

  /**
   * The text the nodes spell.
   *
   * @returns It.
   */
  private text(): string {
    let out = "";
    for (let x = this.next(start); x !== end; x = this.next(x)) {
      out += this.char(x);
    }

    return out;
  }

  /**
   * A node's next node.
   *
   * @param x - The node.
   * @returns Its next.
   */
  private next(x: number): number {
    return this.nx[x] ?? end;
  }

  /**
   * A node's previous node.
   *
   * @param x - The node.
   * @returns Its previous.
   */
  private prev(x: number): number {
    return this.pv[x] ?? start;
  }

  /**
   * A node's character.
   *
   * @param x - The node.
   * @returns Its character, "" for the start and the end.
   */
  private char(x: number): string {
    return this.ch[x] ?? "";
  }

  /**
   * An input character's node.
   *
   * @param place - Its place in the input.
   * @returns The node.
   */
  private static nodeOf(place: number): number {
    return place + 2;
  }

  /**
   * A node's input place, which every structure keyed by place reads: a command's backslash and a
   * `]` are always input characters.
   *
   * @param x - The node.
   * @returns Its place.
   */
  private placeOf(x: number): number {
    const place = this.origin[x] ?? -1;
    invariant(place >= 0, "a command's backslash and a ] are input characters");

    return place;
  }

  /**
   * A node's rank: its order in the text, ties only among written nodes with one anchor. An input
   * character i ranks 2i + 1, a written node with anchor a ranks 2a + 2, the end above all.
   *
   * @param x - The node.
   * @returns The rank.
   */
  private rank(x: number): number {
    if (x === end) {
      return Number.POSITIVE_INFINITY;
    }

    const place = this.origin[x] ?? -1;

    return place >= 0 ? 2 * place + 1 : 2 * (this.anchor[x] ?? -1) + 2;
  }

  /**
   * A new node, unlinked.
   *
   * @param c - Its character.
   * @param place - Its input place, -1 for a written one.
   * @param anchor - Its anchor.
   * @returns The node.
   */
  private node(c: string, place: number, anchor: number): number {
    const x = this.ch.length;
    this.ch.push(c);
    this.nx.push(end);
    this.pv.push(start);
    this.origin.push(place);
    this.anchor.push(anchor);
    this.gone.push(false);
    this.listed.push(0);
    this.visited.push(0);
    this.pair.push(-1);
    this.active.push(-1);
    this.braceBefore.push(start);
    this.braceAfter.push(end);
    this.watchers.push(undefined);
    this.version.push(0);
    this.argumentOf.push(0);

    return x;
  }

  /**
   * Log nodes: in the log every rule but the literal ones reads, and in the queue of each literal
   * rule that holds a node's character or the character before it (a node a match ends before).
   *
   * @param nodes - The nodes.
   */
  private logged(...nodes: readonly number[]): void {
    for (const x of nodes) {
      this.log.push(x);
      for (const c of [this.char(x), this.char(this.prev(x))]) {
        for (const rule of literalRulesHolding.get(c) ?? []) {
          this.literalQueues[rule]?.push(x);
        }
      }
    }
  }

  /**
   * Delete a node, logging it and its neighbours.
   *
   * @param x - The node.
   */
  private remove(x: number): void {
    if (isBrace(this.char(x))) {
      this.unlinkBrace(x);
    }

    const p = this.prev(x);
    const q = this.next(x);
    this.nx[p] = q;
    this.pv[q] = p;
    this.gone[x] = true;
    this.written.add(this.char(p) + this.char(q));
    this.logged(x, p, q);
    this.changes += 1;
  }

  /**
   * Write a character after a node, logging it and its neighbours.
   *
   * @param p - The node.
   * @param c - The character.
   * @returns The new node.
   */
  private insertAfter(p: number, c: string): number {
    const place = this.origin[p] ?? -1;
    const z = this.node(c, -1, place >= 0 ? place : (this.anchor[p] ?? -1));
    const q = this.next(p);
    this.nx[p] = z;
    this.pv[z] = p;
    this.nx[z] = q;
    this.pv[q] = z;
    this.written.add(c);
    this.written.add(this.char(p) + c);
    this.written.add(c + this.char(q));
    this.logged(z, p, q);
    this.changes += 1;
    if (isBrace(c)) {
      this.linkBrace(z);
    }

    return z;
  }

  /**
   * Write a text after a node.
   *
   * @param p - The node.
   * @param text - The text.
   * @returns The last node written, or `p` for none.
   */
  private insertTextAfter(p: number, text: string): number {
    let at = p;
    for (const c of text) {
      at = this.insertAfter(at, c);
    }

    return at;
  }

  /**
   * Change a node's character, logging it and its neighbours. No rule changes a brace in place.
   *
   * @param x - The node.
   * @param c - The character.
   */
  private change(x: number, c: string): void {
    if (this.char(x) === c) {
      return;
    }

    invariant(!isBrace(c) && !isBrace(this.char(x)), "no rule changes a brace in place");
    this.ch[x] = c;
    this.written.add(c);
    this.written.add(this.char(this.prev(x)) + c);
    this.written.add(c + this.char(this.next(x)));
    this.logged(x, this.prev(x), this.next(x));
    this.changes += 1;
  }

  /**
   * Rewrite matched nodes, in order, as a text: the characters they share with it at either end
   * kept, those between reused in order, then the rest written or deleted. A rewrite thereby keeps
   * the first character it replaces, so a command it writes starts on an input character.
   *
   * @param nodes - The nodes, not empty.
   * @param text - The text.
   */
  private rewrite(nodes: readonly number[], text: string): void {
    const want = charsOf(text);
    let shared = 0;
    while (
      shared < nodes.length &&
      shared < want.length &&
      this.char(nodes[shared] ?? end) === want[shared]
    ) {
      shared += 1;
    }
    let tail = 0;
    while (
      tail < nodes.length - shared &&
      tail < want.length - shared &&
      this.char(nodes[nodes.length - 1 - tail] ?? end) === want[want.length - 1 - tail]
    ) {
      tail += 1;
    }
    const middle = nodes.slice(shared, nodes.length - tail);
    const written = want.slice(shared, want.length - tail);
    let last = shared > 0 ? (nodes[shared - 1] ?? start) : this.prev(nodes[0] ?? end);
    const reused = Math.min(middle.length, written.length);
    for (let i = 0; i < reused; i += 1) {
      const x = middle[i] ?? end;
      this.change(x, written[i] ?? "");
      last = x;
    }
    for (const c of written.slice(reused)) {
      last = this.insertAfter(last, c);
    }
    for (const x of middle.slice(reused)) {
      this.remove(x);
    }
  }

  /**
   * Unlink a deleted brace from the braces' order, noting the brace before it.
   *
   * @param x - The brace.
   */
  private unlinkBrace(x: number): void {
    const p = this.braceBefore[x] ?? start;
    const q = this.braceAfter[x] ?? end;
    this.braceAfter[p] = q;
    this.braceBefore[q] = p;
    const r = this.rank(x);
    if (this.lastBraceOfRank[r] === x) {
      if (p !== start && this.rank(p) === r) {
        this.lastBraceOfRank[r] = p;
      } else {
        this.lastBraceOfRank[r] = -1;
        this.braceRanks.remove(r);
      }
    }
    this.braceGaps.push(p);
  }

  /**
   * Link a written brace into the braces' order: the brace before it is the first one met walking
   * back over written characters, or, at an input character, the last brace of the greatest rank
   * below that character's.
   *
   * @param z - The brace.
   */
  private linkBrace(z: number): void {
    let y = this.prev(z);
    while (y !== start && (this.origin[y] ?? -1) < 0 && !isBrace(this.char(y))) {
      y = this.prev(y);
    }
    let before = start;
    if (isBrace(this.char(y))) {
      before = y;
    } else if (y !== start) {
      const r = this.braceRanks.previous(this.rank(y) - 1);
      before = r < 0 ? start : (this.lastBraceOfRank[r] ?? start);
    }

    const after = this.braceAfter[before] ?? end;
    this.braceAfter[before] = z;
    this.braceBefore[z] = before;
    this.braceAfter[z] = after;
    this.braceBefore[after] = z;
    const r = this.rank(z);
    this.braceRanks.add(r);
    if (this.lastBraceOfRank[r] === -1 || this.lastBraceOfRank[r] === before) {
      this.lastBraceOfRank[r] = z;
    }
  }

  /**
   * A rule's entries: the live nodes logged since it last ran, each once.
   *
   * @param rule - The rule's place in the pass.
   * @returns The nodes.
   */
  private entries(rule: number): number[] {
    const from = this.cursors[rule] ?? 0;
    const to = this.log.length;
    this.cursors[rule] = to;
    this.scan += 1;
    const out: number[] = [];
    for (let i = from; i < to; i += 1) {
      const d = this.log[i] ?? start;
      if (d !== start && d !== end && this.gone[d] !== true && this.listed[d] !== this.scan) {
        this.listed[d] = this.scan;
        out.push(d);
      }
    }

    return out;
  }

  /**
   * The matches a left-to-right scan finds that hold, or look at, one of the entries. A match is
   * at most `reach` characters and looks one further, so every match touching an entry starts at
   * most `reach` before it; entries within `2 * reach + 1` of each other share one scan from the
   * first's `reach` before, which tests every start up to the last and is then past every match
   * the next scan could start, so the scans' alignment is the global scan's. A rule's last run left
   * no match that touches none of the entries since, so these are all its matches.
   *
   * @param entries - The entries.
   * @param reach - The longest match.
   * @param matchAt - The match starting at a node, its last node and what to rewrite.
   * @returns What to rewrite, each match's.
   */
  private scanned<T>(
    entries: readonly number[],
    reach: number,
    matchAt: (p: number) => { readonly last: number; readonly site: T } | undefined,
  ): T[] {
    const sites: T[] = [];
    this.scan += 1;
    const marked = this.scan;
    for (const d of entries) {
      this.listed[d] = marked;
    }
    this.scan += 1;
    const seen = this.scan;
    const gap = 2 * reach + 1;
    for (const d of entries) {
      if (this.visited[d] === seen || this.markedBefore(d, gap, marked)) {
        continue;
      }

      let from = d;
      for (let i = 0; i < reach && this.prev(from) !== start; i += 1) {
        from = this.prev(from);
      }
      let last = d;
      let scout = d;
      let since = 0;
      while (since < gap && this.next(scout) !== end) {
        scout = this.next(scout);
        since += 1;
        if (this.listed[scout] === marked) {
          last = scout;
          since = 0;
        }
      }
      let p = from;
      while (p !== end && this.visited[last] !== seen) {
        const match = matchAt(p);
        if (match === undefined) {
          this.visited[p] = seen;
          p = this.next(p);
          continue;
        }

        sites.push(match.site);
        for (let z = p; ; z = this.next(z)) {
          this.visited[z] = seen;
          if (z === match.last) {
            break;
          }
        }
        p = this.next(match.last);
      }
    }

    return sites;
  }

  /**
   * Whether an entry lies within `gap` after another.
   *
   * @param d - The entry.
   * @param gap - The distance.
   * @param marked - The entries' stamp.
   * @returns Whether one does.
   */
  private markedBefore(d: number, gap: number, marked: number): boolean {
    let y = d;
    for (let i = 0; i < gap; i += 1) {
      y = this.prev(y);
      if (y === start) {
        return false;
      }

      if (this.listed[y] === marked) {
        return true;
      }
    }

    return false;
  }

  /**
   * The match of a literal rule starting at a node: its first alternative that matches there.
   *
   * @param p - The node.
   * @param rule - The rule.
   * @returns The match's nodes and last node, or none.
   */
  private literalAt(
    p: number,
    rule: LiteralRule,
  ): { readonly last: number; readonly site: readonly number[] } | undefined {
    for (const alternative of rule.alternatives) {
      const nodes: number[] = [];
      let x = p;
      for (const c of alternative.chars) {
        if (this.char(x) !== c) {
          break;
        }

        nodes.push(x);
        x = this.next(x);
      }
      if (nodes.length < alternative.chars.length) {
        continue;
      }

      const letter = isAsciiLetter(this.char(x));
      if (
        (alternative.ahead === "no letter" && letter) ||
        (alternative.ahead === "letter" && !letter)
      ) {
        continue;
      }

      if (rule.trailingSpace) {
        while (isSpace(this.char(x))) {
          nodes.push(x);
          x = this.next(x);
        }
      }

      return { last: nodes.at(-1) ?? p, site: nodes };
    }

    return undefined;
  }

  /**
   * Apply a literal rule: every match rewritten, the first pass's found by a scan of the whole
   * text. A logged node is in a match only where it or the node before it holds one of the rule's
   * characters (the node before, where the entry is what follows a match), so the rule's queue
   * holds only those.
   *
   * @param rule - The rule's queue.
   * @param each - The rule.
   */
  private literals(rule: number, each: LiteralRule): void {
    const queue = this.literalQueues[rule] ?? [];
    if (this.firstPass) {
      queue.length = 0;
      if (!each.openings.some((opening) => this.written.has(opening))) {
        return;
      }

      const sites: (readonly number[])[] = [];
      for (let p = this.next(start); p !== end;) {
        const match = each.firsts.has(this.char(p)) ? this.literalAt(p, each) : undefined;
        if (match === undefined) {
          p = this.next(p);
        } else {
          sites.push(match.site);
          p = this.next(match.last);
        }
      }
      for (const nodes of sites) {
        this.rewrite(nodes, each.to);
      }

      return;
    }

    if (queue.length === 0) {
      return;
    }

    this.scan += 1;
    const entries: number[] = [];
    for (const d of queue.splice(0)) {
      if (this.gone[d] !== true && this.listed[d] !== this.scan) {
        this.listed[d] = this.scan;
        entries.push(d);
      }
    }

    const sites = this.scanned(entries, each.reach, (p) =>
      each.firsts.has(this.char(p)) ? this.literalAt(p, each) : undefined,
    );
    for (const nodes of sites) {
      this.rewrite(nodes, each.to);
    }
  }

  /**
   * T-1's halving: each `\\` is `\`, so a run of n backslashes is ⌈n/2⌉ of them.
   *
   * @param rule - The rule's place in the pass.
   */
  private halving(rule: number): void {
    const entries = this.entries(rule);
    this.scan += 1;
    const seen = this.scan;
    const runs: number[][] = [];
    for (const d of entries) {
      if (this.char(d) !== "\\" || this.visited[d] === seen) {
        continue;
      }

      let s = d;
      while (this.char(this.prev(s)) === "\\") {
        s = this.prev(s);
      }
      const run: number[] = [];
      for (let x = s; this.char(x) === "\\"; x = this.next(x)) {
        this.visited[x] = seen;
        run.push(x);
      }
      if (run.length > 1) {
        runs.push(run);
      }
    }
    for (const run of runs) {
      for (let i = 1; i < run.length; i += 2) {
        this.remove(run[i] ?? end);
      }
    }
  }

  /**
   * Whether a thin space starts at a node.
   *
   * @param x - The node.
   * @returns Whether one does.
   */
  private thinAt(x: number): boolean {
    return this.char(x) === "\\" && among(thinMarks, this.char(this.next(x)));
  }

  /**
   * T-2's thin spaces after a command and before a letter: a command, a run of thin spaces, then an
   * ASCII letter, the run written as one space.
   *
   * @param rule - The rule's place in the pass.
   */
  private thinAfterCommand(rule: number): void {
    const entries = this.entries(rule);
    this.scan += 1;
    const seen = this.scan;
    const runs: number[][] = [];
    const tryRun = (from: number): void => {
      if (this.visited[from] === seen) {
        return;
      }

      let t = from;
      this.visited[t] = seen;
      while (
        among(thinMarks, this.char(this.prev(t))) &&
        this.char(this.prev(this.prev(t))) === "\\"
      ) {
        t = this.prev(this.prev(t));
        if (this.visited[t] === seen) {
          return;
        }

        this.visited[t] = seen;
      }
      const run = [t, this.next(t)];
      let e = this.next(t);
      while (this.thinAt(this.next(e))) {
        const thin = this.next(e);
        this.visited[thin] = seen;
        e = this.next(thin);
        run.push(thin, e);
      }
      if (!isAsciiLetter(this.char(this.next(e)))) {
        return;
      }

      let letter = this.prev(t);
      if (!isAsciiLetter(this.char(letter))) {
        return;
      }

      while (isAsciiLetter(this.char(this.prev(letter)))) {
        letter = this.prev(letter);
      }
      if (this.char(this.prev(letter)) === "\\") {
        runs.push(run);
      }
    };
    for (const d of entries) {
      const c = this.char(d);
      if (this.thinAt(d)) {
        tryRun(d);
      } else if (among(thinMarks, c) && this.char(this.prev(d)) === "\\") {
        tryRun(this.prev(d));
      }

      if (isAsciiLetter(c) || c === "\\") {
        let m = c === "\\" ? this.next(d) : d;
        while (isAsciiLetter(this.char(m))) {
          m = this.next(m);
        }
        if (this.thinAt(m)) {
          tryRun(m);
        }
      }

      const p = this.prev(d);
      if (isAsciiLetter(c) && among(thinMarks, this.char(p)) && this.char(this.prev(p)) === "\\") {
        tryRun(this.prev(p));
      }
    }
    for (const run of runs) {
      this.rewrite(run, " ");
    }
  }

  /**
   * Whether a relation command (`\ge`, `\le`, `\ne`, no letter after) starts at a node.
   *
   * @param x - The node.
   * @returns Whether one does.
   */
  private relationAt(x: number): boolean {
    if (this.char(x) !== "\\") {
      return false;
    }

    const name = this.next(x);
    const e = this.next(name);
    const c = this.char(name);

    return (
      (c === "g" || c === "l" || c === "n") &&
      this.char(e) === "e" &&
      !isAsciiLetter(this.char(this.next(e)))
    );
  }

  /**
   * T-3's relation commands: `\ge`, `\le` and `\ne` with no white space around them, and one space
   * after where the text after the white space starts with a letter. A command's white space
   * changes only at its edges, so a logged white space node is read only at the edge of its run.
   *
   * @param rule - The rule's place in the pass.
   */
  private relations(rule: number): void {
    const entries = this.entries(rule);
    this.scan += 1;
    const seen = this.scan;
    const found: number[] = [];
    const take = (x: number): void => {
      if (x !== start && x !== end && this.visited[x] !== seen && this.relationAt(x)) {
        this.visited[x] = seen;
        found.push(x);
      }
    };
    const endingAt = (e: number): void => {
      take(this.prev(this.prev(e)));
    };
    for (const d of entries) {
      let x = d;
      for (let i = 0; i < 4 && x !== start; i += 1) {
        take(x);
        x = this.prev(x);
      }
      const space = isSpace(this.char(d));
      if (space && !isSpace(this.char(this.prev(d)))) {
        endingAt(this.prev(d));
      }

      if (space && !isSpace(this.char(this.next(d)))) {
        take(this.next(d));
      }

      const lastSpace = space ? d : this.prev(d);
      if (isSpace(this.char(lastSpace)) && !isSpace(this.char(this.next(lastSpace)))) {
        let p = lastSpace;
        while (isSpace(this.char(p))) {
          p = this.prev(p);
        }
        endingAt(p);
      }
    }
    this.scan += 1;
    const deleted = this.scan;
    const deletions: number[] = [];
    const spaced: number[] = [];
    const drop = (y: number): void => {
      if (this.visited[y] !== deleted) {
        this.visited[y] = deleted;
        deletions.push(y);
      }
    };
    for (const x of found) {
      const e = this.next(this.next(x));
      for (let y = this.prev(x); isSpace(this.char(y)); y = this.prev(y)) {
        drop(y);
      }
      const after: number[] = [];
      let y = this.next(e);
      for (; isSpace(this.char(y)); y = this.next(y)) {
        after.push(y);
      }
      const wanted = isAsciiLetter(this.char(y)) ? " " : "";
      if (after.map((each) => this.char(each)).join("") === wanted) {
        continue;
      }

      for (const each of after) {
        drop(each);
      }
      if (wanted !== "") {
        spaced.push(e);
      }
    }
    for (const e of spaced) {
      this.insertAfter(e, " ");
    }
    for (const y of deletions) {
      this.remove(y);
    }
  }

  /**
   * The last letter of a text command whose backslash is a node, or -1.
   *
   * @param x - The node.
   * @returns The letter's node, or -1.
   */
  private textCommandEnd(x: number): number {
    if (this.char(x) !== "\\") {
      return -1;
    }

    let name = "";
    let last = -1;
    let y = this.next(x);
    while (isAsciiLetter(this.char(y)) && name.length <= textCommandMost) {
      name += this.char(y);
      last = y;
      y = this.next(y);
    }

    return !isAsciiLetter(this.char(y)) && textCommands.has(name) ? last : -1;
  }

  /**
   * Whether a `{` opens a text command's content: white space and a text command before it.
   *
   * @param o - The `{`.
   * @returns Whether it does.
   */
  private opensTextCommand(o: number): boolean {
    if (this.char(o) !== "{") {
      return false;
    }

    let q = this.prev(o);
    while (isSpace(this.char(q))) {
      q = this.prev(q);
    }
    let x = q;
    for (let i = 0; i <= textCommandMost && isAsciiLetter(this.char(x)); i += 1) {
      x = this.prev(x);
    }

    return x !== q && this.textCommandEnd(x) === q;
  }

  /**
   * T-2's text commands: `\text`, `\textrm`, `\mathrm`, `\mathbf`, `\mathit`, `\operatorname` and
   * `\mbox`, white space, then a brace group holding no brace, written as its content. Such a site
   * appears where its command, white space or `{` changed (a logged node within a command's reach
   * of it, or at an edge of its white space), or where the brace after its `{` went (a brace gap).
   *
   * @param rule - The rule's place in the pass.
   */
  private textCommands(rule: number): void {
    const entries = this.entries(rule);
    const gaps = this.braceGaps.slice(this.gapsRead);
    this.gapsRead = this.braceGaps.length;
    this.scan += 1;
    const tried = this.scan;
    this.scan += 1;
    const spaces = this.scan;
    const found: { readonly closing: number; readonly opening: number }[] = [];
    const tryOpening = (o: number): void => {
      if (o === start || this.gone[o] === true || this.visited[o] === tried) {
        return;
      }

      this.visited[o] = tried;
      const closing = this.braceAfter[o] ?? end;
      if (this.opensTextCommand(o) && this.char(closing) === "}") {
        found.push({ closing, opening: o });
      }
    };
    const fromCommand = (last: number): void => {
      let o = this.next(last);
      while (isSpace(this.char(o))) {
        o = this.next(o);
      }
      if (this.char(o) === "{") {
        tryOpening(o);
      }
    };
    for (const d of entries) {
      const c = this.char(d);
      if (isAsciiLetter(c) || c === "\\" || c === "{") {
        let x = d;
        for (let i = 0; i <= textCommandMost + 1 && x !== start; i += 1) {
          const last = this.textCommandEnd(x);
          if (last >= 0) {
            fromCommand(last);
          }

          x = this.prev(x);
        }
      }

      if (c === "{") {
        tryOpening(d);
      }

      if (isSpace(c) && this.visited[d] !== spaces) {
        let o = d;
        while (isSpace(this.char(o))) {
          this.visited[o] = spaces;
          o = this.next(o);
        }
        if (this.char(o) === "{") {
          tryOpening(o);
        }
      }
    }
    for (const p of gaps) {
      if (this.char(p) === "{") {
        tryOpening(p);
      }
    }
    for (const { closing, opening } of found) {
      const deletions = [opening, closing];
      let q = this.prev(opening);
      while (isSpace(this.char(q))) {
        deletions.push(q);
        q = this.prev(q);
      }
      while (this.char(q) !== "\\") {
        deletions.push(q);
        q = this.prev(q);
      }
      deletions.push(q);
      for (const y of deletions) {
        this.remove(y);
      }
    }
  }

  /**
   * T-9's other empty groups: each `{}` but one after `\`, `^` or `_`, or a brace argument of a
   * `\frac` or `\sqrt` (deleted only with its command). Its window is the pair and the character
   * before it, and the `{` nodes whose keeping changed.
   *
   * @param rule - The rule's place in the pass.
   */
  private emptyGroups(rule: number): void {
    const entries = this.entries(rule);
    const changed = this.keepingChanged.splice(0);
    this.scan += 1;
    const seen = this.scan;
    const found: number[] = [];
    const tryAt = (o: number): void => {
      if (o === start || o === end || this.gone[o] === true || this.visited[o] === seen) {
        return;
      }

      if (this.char(o) !== "{" || this.char(this.next(o)) !== "}") {
        return;
      }

      const before = this.char(this.prev(o));
      if (before === "\\" || before === "^" || before === "_" || (this.argumentOf[o] ?? 0) > 0) {
        return;
      }

      this.visited[o] = seen;
      found.push(o);
    };
    for (const d of [...entries, ...changed]) {
      tryAt(d);
      tryAt(this.prev(d));
      tryAt(this.next(d));
    }
    for (const o of found) {
      const closing = this.next(o);
      this.remove(o);
      this.remove(closing);
    }
  }

  /**
   * T-5's unwrapping: each `^{t}` and `_{t}` of one token t becomes `^t`, `_t`, unless a letter
   * after a command would extend it. Only a one-token content changes anything, so a match is at
   * most `^{`, a token and `}`.
   *
   * @param rule - The rule's place in the pass.
   */
  private scripts(rule: number): void {
    const entries = this.entries(rule);
    if (entries.length === 0) {
      return;
    }

    const sites = this.scanned(entries, tokenMost + 3, (p) => {
      const op = this.char(p);
      const o = this.next(p);
      if ((op !== "^" && op !== "_") || this.char(o) !== "{") {
        return;
      }

      let content = "";
      let x = this.next(o);
      for (;;) {
        const c = this.char(x);
        if (x === end || c === "{" || (c !== "}" && content.length >= tokenMost * 2)) {
          return;
        }

        if (c === "}") {
          break;
        }

        content += c;
        x = this.next(x);
      }
      const after = this.char(this.next(x));
      const unwrapped = isOneToken(content) && !(content.startsWith("\\") && isAsciiLetter(after));

      return unwrapped ? { last: x, site: [o, x] as const } : undefined;
    });
    for (const [o, closing] of sites) {
      this.remove(o);
      this.remove(closing);
    }
  }

  /**
   * T-7's spacing: each run of white space beside an operator, after an opening bracket or before a
   * closing one, deleted. A run's case changes only with its edges' neighbours, so a logged node is
   * read only at the edge of its run, or as such a neighbour.
   *
   * @param rule - The rule's place in the pass.
   */
  private spacing(rule: number): void {
    const entries = this.entries(rule);
    this.scan += 1;
    const seen = this.scan;
    const runs: number[][] = [];
    const runAt = (d: number): void => {
      if (this.visited[d] === seen) {
        return;
      }

      let s = d;
      while (isSpace(this.char(this.prev(s)))) {
        s = this.prev(s);
      }
      const nodes: number[] = [];
      for (let x = s; isSpace(this.char(x)); x = this.next(x)) {
        this.visited[x] = seen;
        nodes.push(x);
      }
      const left = this.char(this.prev(s));
      const right = this.char(this.next(nodes.at(-1) ?? s));
      if (
        among(operators, left) ||
        among(openings, left) ||
        among(operators, right) ||
        among(closings, right)
      ) {
        runs.push(nodes);
      }
    };
    for (const d of entries) {
      const c = this.char(d);
      const before = this.char(this.prev(d));
      const after = this.char(this.next(d));
      if (isSpace(c)) {
        if (
          (!isSpace(before) && (among(operators, before) || among(openings, before))) ||
          (!isSpace(after) && (among(operators, after) || among(closings, after)))
        ) {
          runAt(d);
        }

        continue;
      }

      if ((among(operators, c) || among(openings, c)) && isSpace(after)) {
        runAt(this.next(d));
      }

      if ((among(operators, c) || among(closings, c)) && isSpace(before)) {
        runAt(this.prev(d));
      }
    }
    for (const nodes of runs) {
      for (const x of nodes) {
        this.remove(x);
      }
    }
  }

  /**
   * TeX's reading of one macro argument from a node: white space skipped, then a brace group (its
   * pair, a backslash escaping the character after it), or a control word or symbol, or one
   * character; none at the end of the text, before a `}`, or for an unpaired group. An argument's
   * `{` is never escaped: it follows a command, white space, `]` or an argument.
   *
   * @param from - The node.
   * @returns The argument, or none.
   */
  private argumentAt(from: number): Argument | undefined {
    let j = from;
    while (isSpace(this.char(j))) {
      j = this.next(j);
    }
    const c = this.char(j);
    if (j === end || c === "}") {
      return undefined;
    }

    if (c === "{") {
      const closing = this.pair[j] ?? -1;

      return closing < 0
        ? undefined
        : { braced: true, endsAt: this.next(closing), first: j, from, last: closing };
    }

    if (c !== "\\") {
      return { braced: false, endsAt: this.next(j), first: j, from, last: j };
    }

    const k = this.next(j);
    if (k === end) {
      return undefined;
    }

    let last = k;
    if (isAsciiLetter(this.char(k))) {
      while (isAsciiLetter(this.char(this.next(last)))) {
        last = this.next(last);
      }
    }

    return { braced: false, endsAt: this.next(last), first: j, from, last };
  }

  /**
   * Watch nodes for a command's reading: a change to any of them, or to the node after the last,
   * makes the reading stale.
   *
   * @param command - The command's backslash.
   * @param from - The first node.
   * @param to - The last node.
   */
  private watch(command: number, from: number, to: number): void {
    const v = this.version[command] ?? 0;
    for (let x = from; ; x = this.next(x)) {
      (this.watchers[x] ??= []).push(command, v);
      if (x === to || x === end) {
        break;
      }
    }
    (this.watchers[this.next(to)] ??= []).push(command, v);
  }

  /**
   * Watch an argument for a command's reading: the white space before it, and its characters (a
   * group's braces).
   *
   * @param command - The command's backslash.
   * @param argument - The argument.
   */
  private watchArgument(command: number, argument: Argument): void {
    if (argument.from !== argument.first) {
      this.watch(command, argument.from, this.prev(argument.first));
    }

    if (argument.braced) {
      this.watch(command, argument.first, argument.first);
      this.watch(command, argument.last, argument.last);
    } else {
      this.watch(command, argument.first, argument.last);
    }
  }

  /**
   * Name a command's argument braces, which T-9 keeps.
   *
   * @param command - The command's backslash.
   * @param braces - The `{` nodes of its braced arguments.
   */
  private nameArgumentBraces(command: number, braces: readonly number[]): void {
    for (const o of this.argumentBraces.get(command) ?? []) {
      this.argumentOf[o] = (this.argumentOf[o] ?? 0) - 1;
      this.keepingChanged.push(o);
    }
    for (const o of braces) {
      this.argumentOf[o] = (this.argumentOf[o] ?? 0) + 1;
      this.keepingChanged.push(o);
    }
    if (braces.length === 0) {
      this.argumentBraces.delete(command);
    } else {
      this.argumentBraces.set(command, braces);
    }
  }

  /**
   * The node after a command's four letters.
   *
   * @param x - The command's backslash.
   * @returns The node after `\frac` or `\sqrt`.
   */
  private afterCommand(x: number): number {
    return this.next(this.next(this.next(this.next(this.next(x)))));
  }

  /**
   * Read a `\frac`'s arguments, as T-5, T-6 and T-9 read them: its first argument after it, its
   * second after the first.
   *
   * @param x - Its backslash.
   */
  private readFrac(x: number): void {
    this.version[x] = (this.version[x] ?? 0) + 1;
    const j = this.afterCommand(x);
    this.watch(x, x, this.prev(j));
    const a = this.argumentAt(j);
    const b = a === undefined ? undefined : this.argumentAt(a.endsAt);
    if (a === undefined) {
      this.watch(x, j, j);
    } else {
      this.watchArgument(x, a);
      if (b === undefined) {
        this.watch(x, a.endsAt, a.endsAt);
      } else {
        this.watchArgument(x, b);
      }
    }
    const canonical =
      a?.braced === true && b?.braced === true && a.first === j && b.first === a.endsAt;
    this.fracArguments.set(x, { a, b, canonical });
    this.nameArgumentBraces(
      x,
      [a, b].flatMap((each) => (each?.braced === true ? [each.first] : [])),
    );
    const place = this.placeOf(x);
    if (a !== undefined && b !== undefined && !canonical) {
      this.fracsToBrace.add(place);
    } else {
      this.fracsToBrace.remove(place);
    }
    this.judgeInnermost(x);
  }

  /**
   * Judge whether T-6 may write a `\frac`: written as T-5 writes it, and the next `\frac`
   * substring after it past its second argument.
   *
   * @param x - Its backslash.
   */
  private judgeInnermost(x: number): void {
    const place = this.placeOf(x);
    const read = this.fracArguments.get(x);
    if (read?.canonical !== true || read.b === undefined) {
      this.fracsToWrite.remove(place);
      return;
    }

    const inner = this.fracSubstrings.next(place + 1);
    if (inner >= 0 && this.rank(TexNormalForm.nodeOf(inner)) < this.rank(read.b.last)) {
      this.fracsToWrite.remove(place);
    } else {
      this.fracsToWrite.add(place);
    }
  }

  /**
   * The first `]` after a `[`.
   *
   * @param opening - The `[`.
   * @returns The `]`, or -1 for none.
   */
  private closingBracketAfter(opening: number): number {
    const place = this.closingBrackets.next(this.placeOf(opening) + 1);

    return place < 0 ? -1 : TexNormalForm.nodeOf(place);
  }

  /**
   * Read a `\sqrt`'s argument twice: as T-5 reads it (white space, an index to the first `]`,
   * white space, the argument) and as T-9 reads it (an index only right after the command).
   *
   * @param x - Its backslash.
   */
  private readSqrt(x: number): void {
    this.version[x] = (this.version[x] ?? 0) + 1;
    const k = this.afterCommand(x);
    this.watch(x, x, this.prev(k));
    let bracket = k;
    while (isSpace(this.char(bracket))) {
      bracket = this.next(bracket);
    }
    this.watch(x, k, bracket);
    let index = -1;
    let from = k;
    let read = true;
    if (this.char(bracket) === "[") {
      index = this.closingBracketAfter(bracket);
      read = index >= 0;
      if (read) {
        this.watch(x, index, index);
        from = this.next(index);
      }
    }

    const a = read ? this.argumentAt(from) : undefined;
    if (a === undefined) {
      this.watch(x, from, from);
    } else {
      this.watchArgument(x, a);
    }
    const canonical =
      a?.braced === true &&
      (index >= 0 ? bracket === k && a.first === this.next(index) : a.first === k);
    this.sqrtArguments.set(x, { a, afterCommand: k, canonical, index: bracket });
    let kept = k;
    if (this.char(k) === "[") {
      const closing = this.closingBracketAfter(k);
      if (closing >= 0) {
        kept = this.next(closing);
        this.watch(x, closing, closing);
      }
    }

    const argument = this.argumentAt(kept);
    if (argument === undefined) {
      this.watch(x, kept, kept);
    } else {
      this.watchArgument(x, argument);
    }
    this.nameArgumentBraces(x, argument?.braced === true ? [argument.first] : []);
    const place = this.placeOf(x);
    if (a !== undefined && !canonical) {
      this.sqrtsToBrace.add(place);
    } else {
      this.sqrtsToBrace.remove(place);
    }
  }

  /**
   * Forget a command that is one no more.
   *
   * @param x - Its backslash.
   */
  private forget(x: number): void {
    const place = this.placeOf(x);
    this.version[x] = (this.version[x] ?? 0) + 1;
    this.fracArguments.delete(x);
    this.sqrtArguments.delete(x);
    this.fracsToBrace.remove(place);
    this.fracsToWrite.remove(place);
    this.sqrtsToBrace.remove(place);
    this.nameArgumentBraces(x, []);
  }

  /**
   * Whether a node starts a text, its characters in order.
   *
   * @param x - The node.
   * @param text - The text.
   * @returns Whether it does.
   */
  private spells(x: number, text: string): boolean {
    let y = x;
    for (const c of text) {
      if (this.char(y) !== c) {
        return false;
      }

      y = this.next(y);
    }

    return true;
  }

  /**
   * Bring a node's place in the ordered sets up to date: a `\frac` substring, a `\frac` or
   * `\sqrt` command (no letter after it), or a `]`.
   *
   * @param x - The node.
   */
  private recheck(x: number): void {
    if (x === start || x === end) {
      return;
    }

    const c = this.char(x);
    const place = this.origin[x] ?? -1;
    if (
      c !== "\\" &&
      c !== "]" &&
      (place < 0 ||
        !(
          this.fracSubstrings.has(place) ||
          this.sqrts.has(place) ||
          this.closingBrackets.has(place)
        ))
    ) {
      return;
    }

    const live = this.gone[x] !== true;
    const substring = live && this.spells(x, "\\frac");
    const frac = substring && !isAsciiLetter(this.char(this.afterCommand(x)));
    const sqrt =
      live && this.spells(x, "\\sqrt") && !isAsciiLetter(this.char(this.afterCommand(x)));
    const bracket = live && this.char(x) === "]";
    if (!substring && !sqrt && !bracket && place < 0) {
      return;
    }

    invariant(place >= 0, "a command's backslash and a ] are input characters");
    if (substring !== this.fracSubstrings.has(place)) {
      if (substring) {
        this.fracSubstrings.add(place);
      } else {
        this.fracSubstrings.remove(place);
      }
      this.fracSubstringsChanged.push(place);
    }

    if (frac !== this.fracs.has(place)) {
      if (frac) {
        this.fracs.add(place);
        this.stale.add(x);
      } else {
        this.fracs.remove(place);
        this.forget(x);
      }
    }

    if (sqrt !== this.sqrts.has(place)) {
      if (sqrt) {
        this.sqrts.add(place);
        this.stale.add(x);
      } else {
        this.sqrts.remove(place);
        this.forget(x);
      }
    }

    if (bracket !== this.closingBrackets.has(place)) {
      if (bracket) {
        this.closingBrackets.add(place);
      } else {
        this.closingBrackets.remove(place);
      }
      for (const each of this.sqrtArguments.keys()) {
        this.stale.add(each);
      }
    }
  }

  /**
   * A brace's activity: 1 where an even run of backslashes precedes it, 0 where an odd one does.
   *
   * @param b - The brace.
   * @returns Its activity.
   */
  private activityOf(b: number): number {
    let run = 0;
    for (let y = this.prev(b); this.char(y) === "\\"; y = this.prev(y)) {
      run += 1;
    }

    return run % 2 === 0 ? 1 : 0;
  }

  /**
   * Read a brace's activity again: a change makes the pairs stale.
   *
   * @param b - The node.
   */
  private recheckBrace(b: number): void {
    if (!isBrace(this.char(b))) {
      return;
    }

    const a = this.activityOf(b);
    if (a !== this.active[b]) {
      this.active[b] = a;
      this.pairsStale = true;
    }
  }

  /**
   * Pair the active braces again, as TeX does left to right, and read every command again.
   */
  private repair(): void {
    const open: number[] = [];
    for (let x = this.braceAfter[start] ?? end; x !== end; x = this.braceAfter[x] ?? end) {
      this.pair[x] = -1;
      const a = this.activityOf(x);
      this.active[x] = a;
      if (a === 0) {
        continue;
      }

      if (this.char(x) === "{") {
        open.push(x);
        continue;
      }

      const o = open.pop();
      if (o !== undefined) {
        this.pair[o] = x;
        this.pair[x] = o;
      }
    }
    this.pairsStale = false;
    for (const each of this.fracArguments.keys()) {
      this.stale.add(each);
    }
    for (const each of this.sqrtArguments.keys()) {
      this.stale.add(each);
    }
  }

  /**
   * Bring the structures up to date with the log: the ordered sets around each logged node, the
   * braces' activity and pairs, and every stale command's reading.
   */
  private keep(): void {
    const to = this.log.length;
    this.scan += 1;
    const seen = this.scan;
    for (let i = this.kept; i < to; i += 1) {
      const d = this.log[i] ?? start;
      if (d === start || d === end) {
        continue;
      }

      for (let k = 0; k < (this.watchers[d]?.length ?? 0); k += 2) {
        const command = this.watchers[d]?.[k] ?? start;
        if (this.version[command] === this.watchers[d]?.[k + 1]) {
          this.stale.add(command);
        }
      }
      this.watchers[d] = undefined;
      if (this.gone[d] === true) {
        this.recheck(d);
        const p = this.pair[d] ?? -1;
        if (isBrace(this.char(d)) && p >= 0 && this.gone[p] !== true) {
          this.pairsStale = true;
        }

        continue;
      }

      let x = d;
      for (let k = 0; k < 6 && x !== start; k += 1) {
        this.recheck(x);
        x = this.prev(x);
      }
      const c = this.char(d);
      if (isBrace(c)) {
        this.recheckBrace(d);
      } else if (c === "\\" && this.visited[d] !== seen) {
        let y = d;
        while (this.char(y) === "\\") {
          this.visited[y] = seen;
          y = this.next(y);
        }
        this.recheckBrace(y);
      }
    }
    this.kept = to;
    if (this.pairsStale) {
      this.repair();
    }

    for (const x of this.stale) {
      if (this.gone[x] === true) {
        continue;
      }

      const place = this.placeOf(x);
      if (this.fracs.has(place)) {
        this.readFrac(x);
      } else if (this.sqrts.has(place)) {
        this.readSqrt(x);
      }
    }
    this.stale.clear();
    for (const place of this.fracSubstringsChanged.splice(0)) {
      const before = this.fracSubstrings.previous(place - 1);
      if (before >= 0 && this.fracs.has(before)) {
        this.judgeInnermost(TexNormalForm.nodeOf(before));
      }
    }
  }

  /**
   * Brace an argument as T-5 writes it: the white space before it deleted, braces written around
   * it where it has none, paired.
   *
   * @param argument - The argument.
   */
  private braceArgument(argument: Argument): void {
    for (let y = argument.from; y !== argument.first;) {
      const z = this.next(y);
      this.remove(y);
      y = z;
    }
    if (argument.braced) {
      return;
    }

    const o = this.insertAfter(this.prev(argument.first), "{");
    const closing = this.insertAfter(argument.last, "}");
    this.pair[o] = closing;
    this.pair[closing] = o;
    this.active[o] = 1;
    this.active[closing] = 1;
  }

  /**
   * T-5's argument bracing: the first `\frac` or `\sqrt` (an index `[n]` kept) whose arguments are
   * not written braced and side by side, so written; the spaces between them dropped. One rewrite a
   * pass, every `\frac` before any `\sqrt`.
   */
  private braced(): void {
    const frac = this.fracsToBrace.first();
    if (frac >= 0) {
      const read = this.fracArguments.get(TexNormalForm.nodeOf(frac));
      invariant(read?.a !== undefined && read.b !== undefined, "a \\frac to brace has arguments");
      this.braceArgument(read.a);
      this.braceArgument(read.b);
      return;
    }

    const sqrt = this.sqrtsToBrace.first();
    if (sqrt < 0) {
      return;
    }

    const read = this.sqrtArguments.get(TexNormalForm.nodeOf(sqrt));
    invariant(read?.a !== undefined, "a \\sqrt to brace has an argument");
    if (this.char(read.index) === "[") {
      for (let y = read.afterCommand; y !== read.index;) {
        const z = this.next(y);
        this.remove(y);
        y = z;
      }
    }

    this.braceArgument(read.a);
  }

  /**
   * The place of the first character of the integer numeral whose last character is a node, as
   * {@link integerNumeralStart} reads it: none where the digits there end no such numeral, or end a
   * decimal's fraction.
   *
   * @param last - The node.
   * @returns The first character's node, or -1.
   */
  private numeralStart(last: number): number {
    const nodes: number[] = [];
    for (let y = last; y !== start; y = this.prev(y)) {
      const c = this.char(y);
      if (!(isDigit(c) || c === "," || isSpace(c))) {
        break;
      }

      nodes.push(y);
    }
    const run = nodes.toReversed();
    const cs = run.map((y) => this.char(y));
    const masked = spacesInside(cs);
    let r = cs.length;
    while (r > 0 && (isDigit(cs[r - 1] ?? "") || cs[r - 1] === "," || masked[r - 1] === true)) {
      r -= 1;
    }
    const pos = numeralEnd([...cs.slice(r), ""], [...masked.slice(r), false], cs.length - r);
    if (pos === undefined) {
      return -1;
    }

    const first = run[r + pos] ?? end;

    return this.char(this.prev(first)) === "." ? -1 : first;
  }

  /**
   * Whether a term may start at a node, as {@link termStartsAt} judges it.
   *
   * @param first - The node.
   * @returns Whether one may.
   */
  private termStarts(first: number): boolean {
    let p = this.prev(first);
    while (isSpace(this.char(p))) {
      p = this.prev(p);
    }
    const c = this.char(p);
    if (p === start || among(termOpenings, c)) {
      return true;
    }

    const name = this.prev(p);

    return (
      c === "e" && ["l", "g", "n"].includes(this.char(name)) && this.char(this.prev(name)) === "\\"
    );
  }

  /**
   * T-6's placing of a fraction that replaces the nodes from `at` to `last`, judged on the text
   * around it, white space skipped: (1) directly after an integer numeral that starts a term, one
   * space before it, a mixed number (`2\frac12` and `2 ½` are `2 1/2`); (2) wrapped as (a/b)
   * wherever left-to-right reading would regroup it, after a letter, any other digit, a closing
   * bracket, `*`, `/`, `÷`, `^`, `_`, `!` or `%`, or before a digit, `^`, `_`, `!` or `%`; (3)
   * otherwise a/b.
   *
   * @param at - The first node.
   * @param last - The last node.
   * @param first - The fraction's first character.
   * @returns The placement.
   */
  private placement(at: number, last: number, first: string): Placement {
    let kept = this.prev(at);
    while (isSpace(this.char(kept))) {
      kept = this.prev(kept);
    }
    let following = this.next(last);
    while (isSpace(this.char(following))) {
      following = this.next(following);
    }
    const before = this.char(kept);
    const after = this.char(following);
    if (isDigit(before) && first !== "-") {
      const numeral = this.numeralStart(kept);
      if (numeral >= 0 && this.termStarts(numeral)) {
        return { kept, mode: "mixed" };
      }
    }

    const wrapped =
      among(regroupingBefore, before) ||
      isDigit(before) ||
      regroupingAfter.test(after) ||
      (before !== "" && oneLetter.test(before));

    return { kept, mode: wrapped ? "wrapped" : "plain" };
  }

  /**
   * Write a mixed number's one space: the white space between the numeral and the fraction as one
   * space.
   *
   * @param kept - The numeral's last node.
   * @param at - The fraction's first node.
   */
  private mixedSpace(kept: number, at: number): void {
    const run: number[] = [];
    for (let y = this.next(kept); y !== at; y = this.next(y)) {
      run.push(y);
    }
    if (run.length === 1 && this.char(run[0] ?? end) === " ") {
      return;
    }

    this.insertAfter(kept, " ");
    for (const y of run) {
      this.remove(y);
    }
  }

  /**
   * T-6's vulgar fractions: each of U+00BC-U+00BE and U+2150-U+215E as a/b, left to right, each
   * placed on the text as it stands at its turn.
   */
  private vulgar(): void {
    const found: number[] = [];
    for (let x = this.next(start); x !== end; x = this.next(x)) {
      if (isVulgarFraction(this.char(x))) {
        found.push(x);
      }
    }
    for (const v of found) {
      const c = this.char(v);
      const fraction = isVulgarFraction(c) ? charsOf(vulgarFractions[c]) : [c];
      const { kept, mode } = this.placement(v, v, fraction[0] ?? "");
      if (mode === "mixed") {
        this.mixedSpace(kept, v);
      }

      if (mode === "wrapped") {
        this.insertAfter(this.prev(v), "(");
      }

      this.change(v, fraction[0] ?? "");
      const last = this.insertTextAfter(v, fraction.slice(1).join(""));
      if (mode === "wrapped") {
        this.insertAfter(last, ")");
      }
    }
  }

  /**
   * A group's content less the white space at its edges.
   *
   * @param argument - The group.
   * @returns Its first and last characters, or none where nothing is left.
   */
  private trimmed(argument: Argument): Trimmed | undefined {
    let first = this.next(argument.first);
    while (first !== argument.last && isSpace(this.char(first))) {
      first = this.next(first);
    }
    if (first === argument.last) {
      return undefined;
    }

    let last = this.prev(argument.last);
    while (isSpace(this.char(last))) {
      last = this.prev(last);
    }

    return { first, last };
  }

  /**
   * Whether a part is one numeral or one name (T-6): a numeral may run to several digits, since `/`
   * delimits it, and carry a sign. A longer part is a numeral only if every character is a digit,
   * `.` or `-`, read from both ends until one fails or they meet, so a part holding a written
   * fraction is refused within its edges' runs.
   *
   * @param part - The part.
   * @returns Whether it is one.
   */
  private isOneName(part: Trimmed | undefined): boolean {
    if (part === undefined) {
      return false;
    }

    let short = "";
    let x = part.first;
    for (let i = 0; i <= tokenMost; i += 1) {
      short += this.char(x);
      if (x === part.last) {
        return isOneToken(short) || oneNumeral.test(short);
      }

      x = this.next(x);
    }
    const numeric = (c: string): boolean => isDigit(c) || c === "." || c === "-";
    let l = part.first;
    let r = part.last;
    for (;;) {
      if (!numeric(this.char(l)) || !numeric(this.char(r))) {
        return false;
      }

      if (l === r || this.next(l) === r) {
        break;
      }

      l = this.next(l);
      r = this.prev(r);
    }
    let all = "";
    for (let y = part.first; ; y = this.next(y)) {
      all += this.char(y);
      if (y === part.last) {
        break;
      }
    }

    return oneNumeral.test(all);
  }

  /**
   * A group's content's edges: the white space at either end of its content, or all of it where
   * nothing else is left.
   *
   * @param argument - The group.
   * @param part - Its trimmed content.
   * @returns The nodes.
   */
  private edgesOf(argument: Argument, part: Trimmed | undefined): number[] {
    const out: number[] = [];
    const stopAt = part?.first ?? argument.last;
    for (let y = this.next(argument.first); y !== stopAt; y = this.next(y)) {
      out.push(y);
    }
    if (part !== undefined) {
      for (let y = this.next(part.last); y !== argument.last; y = this.next(y)) {
        out.push(y);
      }
    }

    return out;
  }

  /**
   * T-6: the first innermost `\frac{a}{b}` (written braced, as T-5 writes it, and holding no
   * `\frac`) as a/b, a compound part parenthesised, placed. One rewrite a pass.
   */
  private fraction(): void {
    const place = this.fracsToWrite.first();
    if (place < 0) {
      return;
    }

    const x = TexNormalForm.nodeOf(place);
    const read = this.fracArguments.get(x);
    invariant(read?.a !== undefined && read.b !== undefined, "a \\frac to write has arguments");
    const { a, b } = read;
    const partA = this.trimmed(a);
    const partB = this.trimmed(b);
    const nameA = this.isOneName(partA);
    const nameB = this.isOneName(partB);
    const { kept, mode } = this.placement(
      x,
      b.last,
      nameA && partA !== undefined ? this.char(partA.first) : "(",
    );
    const command: number[] = [];
    for (let y = x; y !== a.first; y = this.next(y)) {
      command.push(y);
    }
    if (mode === "mixed") {
      this.mixedSpace(kept, x);
    }

    const wrapped = mode === "wrapped";
    const openA = nameA ? "" : partA === undefined ? "()" : "(";
    const closeA = nameA || partA === undefined ? "" : ")";
    const openB = nameB ? "" : partB === undefined ? "()" : "(";
    const closeB = nameB || partB === undefined ? "" : ")";
    this.insertTextAfter(this.prev(a.first), (wrapped ? "(" : "") + openA);
    this.insertTextAfter(a.last, `${closeA}/${openB}`);
    this.insertTextAfter(b.last, closeB + (wrapped ? ")" : ""));
    for (const y of [
      command,
      [a.first],
      this.edgesOf(a, partA),
      [a.last, b.first],
      this.edgesOf(b, partB),
      [b.last],
    ].flat()) {
      this.remove(y);
    }
  }

  /**
   * T-8's answer punctuation (V-25): a leading `=`, an `e.g.` frame (parenthesised, then bare), a
   * final `.`, `,` or `;`.
   */
  private edges(): void {
    const first = this.next(start);
    if (this.char(first) === "=") {
      this.remove(first);
    }

    const framed = this.frame("(e.g.");
    const closing = this.prev(end);
    if (framed !== undefined && framed.after !== end && this.char(closing) === ")") {
      for (const y of framed.nodes) {
        this.remove(y);
      }
      this.remove(closing);
    }

    const bare = this.frame("e.g.");
    if (bare !== undefined) {
      for (const y of bare.nodes) {
        this.remove(y);
      }
    }

    const last = this.prev(end);
    if (last !== start && among(".,;", this.char(last))) {
      this.remove(last);
    }
  }

  /**
   * The text's `e.g.` frame: the prefix, an optional `,`, and the white space after.
   *
   * @param prefix - The prefix.
   * @returns Its nodes and the node after, or none where the text does not start with it.
   */
  private frame(prefix: string): { readonly after: number; readonly nodes: number[] } | undefined {
    const nodes: number[] = [];
    let y = this.next(start);
    for (const c of prefix) {
      if (this.char(y) !== c) {
        return undefined;
      }

      nodes.push(y);
      y = this.next(y);
    }
    if (this.char(y) === ",") {
      nodes.push(y);
      y = this.next(y);
    }

    while (isSpace(this.char(y))) {
      nodes.push(y);
      y = this.next(y);
    }

    return { after: y, nodes };
  }
}

/**
 * A text's TeX normal form: the passes' fixpoint.
 *
 * @param input - The text.
 * @returns Its normal form; empty where nothing is left.
 */
export const texNormal = (input: string): string => new TexNormalForm(input).normalForm();

/**
 * The `tex-normal` operator's registry entry.
 */
export const texNormalOperator = inlineOperator({
  apply: ([text]) => textValue("string", texNormal(text.value)),
  definition: `${alphaDefinitionPrefix}tex-normal`,
  operands: [{ form: "expression", name: "text", type: { base: "string", cardinality: "single" } }],
  result: { base: "string", cardinality: "single" },
});
