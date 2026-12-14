/**
 * crust's regex engine as plate reads it (DECISIONS 56), a copy of grizzle v1's (`#crust/regex/*`),
 * which grizzle Next's grizzle-text no longer carries: XML Schema 1.0's regular expressions
 * read into the IR of every dialect (`xsdPattern`), the automaton of a node's language, a counted
 * repetition its counter (`buildNfa`), and its matcher, built whole within the text analysis's
 * bounds and linear in the text (`WholeMatcher`); and the
 * IR's own constructors and folds, which plate writes a language over the IR with rather than as a
 * pattern's text (`seq`, `set`, `RegexBuilder`, `folded`, `runsOf`, `literal`). The engine is
 * dependency-free and browser-safe, so a page loads it as it loads crust, and plate reads no
 * grizzle package of its own.
 *
 * @module
 */
export {
  RegexBuilder,
  empty,
  end,
  folded,
  never,
  seq,
  set,
  start,
} from "#crust/regex/ir.ts";

export type { LiveNode, RegexNode } from "#crust/regex/ir.ts";

export { WholeMatcher } from "#crust/regex/whole.ts";

export { buildNfa } from "#crust/regex/nfa.ts";

export { literal, runsOf } from "#crust/regex/words.ts";

export { xsdPattern } from "#crust/regex/xsd.ts";
