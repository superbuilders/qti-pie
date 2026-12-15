/**
 * A stored document's canonical text by its key (design T), as a rule body an application nests inside its own read:
 * the schema half of `#qti/export/text.ts`, which reads that text into the element tree `@qti-pie/processing`
 * compiles and re-exports this module.
 *
 * @module
 */
import * as gSchema from "@bjornpagen/grizzle/schema";
import type { EntryPath, PackageName } from "#qti/qti/limits.schema.ts";
import { Content, Document } from "#qti/qti/package.schema.ts";

/**
 * The relations {@link documentTextOf} reads, by name: a read over any level that holds them nests it.
 */
type TextNames = (typeof Document)["name"] | (typeof Content)["name"];

/**
 * The key of a stored document, as grizzle terms: attributes of the parent read a text is nested
 * in, or parameters.
 */
export interface DocumentTerms {
  readonly package: gSchema.Expr<(typeof PackageName)["ty"], never>;
  readonly path: gSchema.Expr<(typeof EntryPath)["ty"], never>;
}

/**
 * One document's canonical text, by its key: its `Document` row, then its `Content` row by the
 * digest, two index descents and the text's TOAST read (design T, section (b)). A rule body, which
 * an application nests inside its own read, where the key's terms are in scope:
 * `.nest({ document: (child, served) => child.rule(documentTextOf({ package: served.package,
 * path: served.item })) }, g.many)`.
 *
 * @param document - The document's key.
 * @returns The rule body, one row `{ text }` for a stored document, none for another key.
 */
export const documentTextOf =
  <P>(document: DocumentTerms): gSchema.RuleBody<TextNames, P, { readonly text: gSchema.Text }> =>
  (r) => {
    const { digest } = r.vars({ document: Document }).document;
    const { text } = r.vars({ content: Content }).content;

    return r
      .atom(Document, { digest, package: document.package, path: document.path })
      .atom(Content, { digest, text })
      .project({ text });
  };
