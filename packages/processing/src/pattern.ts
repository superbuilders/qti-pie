/**
 * An author's pattern read into its matcher: the one compiler every `qti-pattern-match` and
 * `pattern-mask` reads its text by, at compile time and at grading alike. A text is read by XML
 * Schema's grammar (Appendix F, grizzle-text's `xsdPattern`) into its automaton, built whole and
 * bounded (grizzle-text's `WholeMatcher`, a deterministic counter automaton every stage of whose
 * construction is charged to the text analysis's limits), so no pattern, however its author wrote
 * it, makes a matcher whose building or matching runs past those limits: a pattern past them is
 * refused with the bound it met and what its construction spent, never built lazily as it reads a
 * text. Matching then reads one table cell per code point, linear in the text.
 *
 * @module
 */
import type { DfaBounded } from "@bjornpagen/grizzle-text/regex/dfa";
import { buildNfa } from "@bjornpagen/grizzle-text/regex/nfa";
import { WholeMatcher } from "@bjornpagen/grizzle-text/regex/whole";
import { xsdPattern } from "@bjornpagen/grizzle-text/regex/xsd";

/**
 * What an author's pattern reads as: its matcher; no pattern of Appendix F's grammar; or one whose
 * automaton passes the text analysis's limits, with the limit it met and what was spent.
 */
export type PatternRead =
  | { readonly kind: "admitted"; readonly matcher: WholeMatcher }
  | { readonly kind: "malformed" }
  | { readonly kind: "bounded"; readonly bound: DfaBounded };

/**
 * Read a pattern.
 *
 * @param pattern - The pattern, XML Schema's syntax.
 * @returns What it reads as.
 */
export const patternRead = (pattern: string): PatternRead => {
  const read = xsdPattern(pattern);
  if (!read.ok) {
    return { kind: "malformed" };
  }

  const built = WholeMatcher.of(buildNfa(read.value));

  return built.ok
    ? { kind: "admitted", matcher: built.value }
    : { bound: built.error, kind: "bounded" };
};

/**
 * A reader of patterns that reads each distinct text once, however often it is asked: a document's
 * literal patterns at compile time, or a run's patterns its variables hold at grading. A read is a
 * pure function of its text, so one serves every asker; the memo lives as long as the reader its
 * caller holds, a document's compile or a run, never the process.
 *
 * @returns The reader.
 */
export const patternReader = (): ((pattern: string) => PatternRead) => {
  const made = new Map<string, PatternRead>();

  return (pattern) => {
    const known = made.get(pattern);
    if (known !== undefined) {
      return known;
    }

    const read = patternRead(pattern);
    made.set(pattern, read);

    return read;
  };
};

/**
 * The repair a refused pattern's compile refusal names: the grammar for a malformed one, the bound
 * and what was spent for one past the limits.
 *
 * @param attribute - The attribute that writes it, `pattern` or `pattern-mask`.
 * @param read - The refused read.
 * @returns The repair.
 */
export const patternRepair = (
  attribute: string,
  read: Exclude<PatternRead, { readonly kind: "admitted" }>,
): string =>
  read.kind === "malformed"
    ? `write ${attribute} as an XML Schema regular expression`
    : `write ${attribute} within the matcher's bound: its automaton passed ${read.bound.limit} (${String(read.bound.spent.states)} states, ${String(read.bound.spent.work)} visits spent); write its counted repetitions so that no two of them can count the same text`;
