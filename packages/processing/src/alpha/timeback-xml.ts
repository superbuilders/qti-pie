/**
 * TimeBack's dated content readings at the text of a stored item (docs/spec-readings.md, reading
 * `dated-timeback-fallbacks`): STORE-DECLARE's content rules, each a pure function of an item's XML
 * that splices the original text, ported in their algorithms, so an item TimeBack's store still
 * holds as written reads in memory exactly as the rule will write it, and a written item and an
 * unwritten one grade alike. The host reads the stored XML through {@link timeBackXml}, parses the
 * result, and compiles it with `compileTimeBackItem`. They go with the other dated fallbacks, by
 * `removeLegacyMaximumBy`.
 *
 * @module
 */
import { identifiers } from "#processing/alpha/timeback-xml/identifiers.ts";
import { multiCorrectSingle } from "#processing/alpha/timeback-xml/multi-correct-single.ts";
import { scoreDecl } from "#processing/alpha/timeback-xml/score-decl.ts";
import { templateUrl } from "#processing/alpha/timeback-xml/template-url.ts";

/**
 * The content readings, in the order STORE-DECLARE composes their rules (rules/compose.ts's ORDER,
 * the ones ported here): identifiers before any rule keys on an identifier, template URLs before a
 * rule reads the program, multi-correct-single before score-decl, which owns the outcome
 * declarations.
 */
const readings: readonly ((xml: string) => string | undefined)[] = [
  identifiers,
  templateUrl,
  multiCorrectSingle,
  scoreDecl,
];

/**
 * An item's stored XML as TimeBack's dated content readings read it: each applied once, in order,
 * to the previous one's output.
 *
 * @param xml - The item's XML, as the store holds it.
 * @returns The XML the host parses and compiles.
 */
export const timeBackXml = (xml: string): string => {
  let read = xml;
  for (const reading of readings) {
    read = reading(read) ?? read;
  }

  return read;
};
