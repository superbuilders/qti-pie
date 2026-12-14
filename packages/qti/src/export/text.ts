/**
 * A stored document read back (design T): its canonical text by its key, and that text as the
 * element tree `@qti-pie/processing` compiles, each element at the `start` the extractor numbered
 * its facts by, so every place the compiler names, a refusal's, an operator's demand's and an
 * evaluation's key, is the `start` of the facts the store holds.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import { Effect } from "effect";
import { readXml } from "@qti-pie/crust/read.ts";
import { codePointOrder } from "@qti-pie/crust/charset.ts";
import type { Child, Element } from "@qti-pie/crust/tree.ts";
import { XMLNS_NAMESPACE } from "@qti-pie/crust/tree.ts";
import type { EntryPath, PackageName } from "#qti/qti/limits.ts";
import { Content, Document } from "#qti/qti/package.ts";

/**
 * The relations {@link documentTextOf} reads, by name: a read over any level that holds them nests it.
 */
type TextNames = (typeof Document)["name"] | (typeof Content)["name"];

/**
 * The key of a stored document, as grizzle terms: attributes of the parent read a text is nested
 * in, or parameters.
 */
export interface DocumentTerms {
  readonly package: g.Expr<(typeof PackageName)["ty"], never>;
  readonly path: g.Expr<(typeof EntryPath)["ty"], never>;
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
  <P>(document: DocumentTerms): g.RuleBody<TextNames, P, { readonly text: g.Text }> =>
  (r) => {
    const { digest } = r.vars({ document: Document }).document;
    const { text } = r.vars({ content: Content }).content;

    return r
      .atom(Document, { digest, package: document.package, path: document.path })
      .atom(Content, { digest, text })
      .project({ text });
  };

/**
 * An attribute: its local name, its namespace name (`""` for none) and its value.
 */
export interface RowAttribute {
  readonly local: string;
  readonly namespace: string;
  readonly value: string;
}

/**
 * An element of a stored text, with its `start`.
 */
export interface RowElement {
  readonly attributes: readonly RowAttribute[];
  readonly children: readonly RowNode[];
  readonly kind: "element";
  readonly local: string;
  readonly namespace: string;
  /**
   * The element's preorder position in its document, the document node 0.
   */
  readonly start: number;
}

/**
 * What an element holds: an element, character data, or a comment or processing instruction,
 * which the compiler skips.
 */
export type RowNode =
  | RowElement
  | { readonly kind: "comment" | "pi" }
  | { readonly kind: "text"; readonly value: string };

/**
 * Read a stored canonical text as its root element, every element at its preorder position: the
 * document node 0, then each node of the document in document order, its prolog's comments and
 * instructions, its root and every node below it, character data a node of its own and an attribute
 * none, as the extractor numbers the facts (`walk` of `#qti/grammar/judge.ts`): adjacent text
 * runs are one node and an empty run none, as shred joins them. A stored text holds no DOCTYPE and
 * no unexpanded entity reference (admission refuses one). Its attributes are written in Canonical
 * XML's order, namespace declarations left out, which no compiler reads.
 *
 * @param text - A stored canonical text.
 * @returns Its root element.
 * @throws A defect where the text is no stored text: the store held every one to the reader when it
 *   was admitted.
 */
export const elementOfText = (text: string): Effect.Effect<RowElement> =>
  Effect.suspend(() =>
    Effect.map(Effect.orDie(readXml(utf8.encode(text))), (document) => {
      let next = 1 + document.prolog.length;
      const element = (node: Element): RowElement => {
        const start = next;
        next += 1;
        const children: RowNode[] = [];
        let run: string | undefined;
        const endRun = () => {
          if (run !== undefined && run !== "") {
            next += 1;
            children.push({ kind: "text", value: run });
          }

          run = undefined;
        };
        for (const child of node.children) {
          if (child.kind === "text") {
            run = (run ?? "") + child.value;
            continue;
          }

          endRun();
          children.push(childOf(child));
        }

        endRun();

        return {
          attributes: node.attributes
            .filter((attribute) => attribute.namespace !== XMLNS_NAMESPACE)
            .map(({ local, namespace, value }) => ({ local, namespace, value }))
            .toSorted(
              (left, right) =>
                codePointOrder(left.namespace, right.namespace) ||
                codePointOrder(left.local, right.local),
            ),
          children,
          kind: "element",
          local: node.local,
          namespace: node.namespace,
          start,
        };
      };
      const childOf = (node: Exclude<Child, { readonly kind: "text" }>): RowNode => {
        if (node.kind === "element") {
          return element(node);
        }

        if (node.kind === "entityRef") {
          throw new Error(
            `A stored text holds the unexpanded reference &${node.name};, which admission refuses (a stored text keeps no DOCTYPE to declare it). Report it as a defect of the store.`,
          );
        }

        next += 1;

        return { kind: node.kind };
      };

      return element(document.root);
    }),
  );

/**
 * The UTF-8 encoder a stored text is read by.
 */
const utf8 = new TextEncoder();
