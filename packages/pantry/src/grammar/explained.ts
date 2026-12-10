/**
 * How a breach of a law is worded for the reader who must repair it: where it broke, and what of
 * the value the law refused. One implementation, which the import's refusals by the database
 * (`#pantry/import/refusal.ts`) and the law oracle's breaches (`#pantry/test/oracle.ts`) both
 * write, so an author reads one wording whichever judge names the breach.
 *
 * @module
 */
import { regex } from "arkregex";
import { Option } from "effect";
import type { ValueDomain } from "#pantry/grammar/attributes.ts";
import type { ComposedGrammar } from "#pantry/grammar/compose.ts";
import { enumerationKept, patternFlags } from "#pantry/grammar/domains.ts";
import type { DoubleBound } from "#pantry/grammar/domains.ts";
import { textDomainOf } from "#pantry/grammar/views.ts";
import type { GoverningKey } from "#pantry/grammar/views.ts";

/**
 * The bound a lexical form's typed value breaks under a domain whose pattern it matches, as the
 * caller reads typed values: the law oracle with its own reader, the import's refusals with none,
 * since the database names a broken bound under a law of its own ("Double bound"), never under a
 * pattern's.
 */
export type BoundOf = (domain: ValueDomain, form: string) => Option.Option<DoubleBound>;

/**
 * No bound broken: what the import's refusals read of a form a pattern law refused.
 *
 * @returns None.
 */
export const noBound: BoundOf = () => Option.none();

/**
 * Explain a value against the domain it is read under: the values an enumeration admits where it
 * is outside them, the pattern it misses, or the bound its typed value lies outside.
 *
 * @param grammar - The composed grammar.
 * @param handle - The domain's handle, none when no cell gives one.
 * @param form - The lexical form as written.
 * @param where - What the value is read for, as `cp:resource@type` or `cp:schemaversion's text`.
 * @param boundOf - The bound the form's typed value breaks, where it matches the pattern.
 * @returns The explanation, as `"3.0.0" is not among the 1 values of cp:schemaversion's text:
 *   3.0.1`.
 */
export const domainExplained = (
  grammar: ComposedGrammar,
  handle: Option.Option<string>,
  form: string,
  where: string,
  boundOf: BoundOf,
): string =>
  Option.match(
    handle.pipe(
      Option.flatMap((held) =>
        Option.fromNullishOr(grammar.attributes.domains.find((domain) => domain.handle === held)),
      ),
    ),
    {
      onNone: () => `${JSON.stringify(form)} is read under no value domain`,
      onSome: (domain) => {
        if (regex.as(domain.pattern, patternFlags).test(form)) {
          return `${JSON.stringify(form)} is outside ${domain.handle}'s ${Option.match(
            boundOf(domain, form),
            { onNone: () => "", onSome: ({ facet, value }) => `${facet} ${String(value)}` },
          )}`;
        }

        const kept = enumerationKept(domain.definition, domain.pattern);

        return kept.length > 0
          ? `${JSON.stringify(form)} is not among the ${String(kept.length)} values of ${where}: ${kept.join(", ")}`
          : `${JSON.stringify(form)} is outside ${domain.handle}, whose pattern is ${domain.pattern}`;
      },
    },
  );

/**
 * Explain an element's text against the domain its kind or its governing type reads it in
 * (`TextDomain`): {@link domainExplained} of its string value, read for `<kind>'s text`.
 *
 * @param grammar - The composed grammar.
 * @param key - The element's kind and governing type.
 * @param text - Its string value.
 * @param boundOf - The bound the text's typed value breaks, where it matches the pattern.
 * @returns The explanation.
 */
export const textExplained = (
  grammar: ComposedGrammar,
  key: GoverningKey,
  text: string,
  boundOf: BoundOf,
): string =>
  domainExplained(
    grammar,
    textDomainOf(grammar.attributes, key),
    text,
    `${key.kind}'s text`,
    boundOf,
  );

/**
 * A breach as a reader is shown it, in one line: its law, its rule, its document and the path of
 * its node there, and its explanation.
 *
 * @param breach - The breach.
 * @param breach.document - Its document's path in the package.
 * @param breach.explanation - What of the value the law refused.
 * @param breach.law - The law's name.
 * @param breach.node - Its node's path in the document, as `/cp:manifest[0]/cp:schemaversion[3]`,
 *   each step a kind and its place among its siblings; empty for a breach of the document.
 * @param breach.rule - The law's rule.
 * @returns The line, as `TextDomain (text-copy) at imsmanifest.xml/cp:manifest[0]/...: "3.0.0" is
 *   not among the 1 values of cp:schemaversion's text: 3.0.1`.
 */
export const breachLine = (breach: {
  readonly document: string;
  readonly explanation: string;
  readonly law: string;
  readonly node: string;
  readonly rule: string;
}): string =>
  `${breach.law} (${breach.rule}) at ${breach.document}${breach.node}: ${breach.explanation}`;
