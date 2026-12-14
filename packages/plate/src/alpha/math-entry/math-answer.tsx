/**
 * A math entry's answer in a review, drawn as math: the LaTeX the field posted, as MathLive reads
 * it into MathML (`convertLatexToMathMl` of `mathlive/ssr`, the field's own reader, so the review
 * shows what the field showed), written element for element in the MathML namespace, which the
 * engines lay out natively and a screen reader voices.
 *
 * The answer is the candidate's, and MathLive writes a `\text`'s characters into its MathML as they
 * are, `<` and all (0.105.3), so the MathML is never markup the page takes as written: it is read
 * as XML (`readXml` of crust), and only the presentation elements MathLive writes are written
 * ({@link answerElements}), each with only its own attributes of MathML 3's (`elementAttributes` of
 * `#plate/content/mathml-attributes.ts`), none of those every element shares (`class`, `href`,
 * `id`, `xref`, `other`, `cdbase`) and none that names a URL, every text as React writes text, and
 * an undeclared entity's reference as the text it was written. An element of any other name (a
 * nested `math`, `semantics` and its annotations, `maction`, `mglyph`, Content MathML, any HTML
 * element) is dropped with all it holds, so a `\text` holding markup cannot restructure the drawing
 * and no HTML element stands inside the `math`, where the HTML parser would take one out of MathML.
 * An answer whose MathML is no XML, or that MathLive cannot read, is shown as the text it is; an
 * empty answer draws nothing.
 *
 * Server-only: the server shell's Text Entry review imports it, and no island does.
 *
 * @module
 */
import { readXml } from "@qti-pie/crust/read.ts";
import type { Child, Element } from "@qti-pie/crust/tree.ts";
import { Effect, Option } from "effect";
import { convertLatexToMathMl } from "mathlive/ssr";
import { createElement } from "react";
import type { ReactNode } from "react";
import { elementAttributes } from "#plate/content/mathml-attributes.ts";
import { mathmlNamespace } from "#plate/document/source.ts";

/**
 * The elements an answer's MathML is written with: MathML 3's presentation tokens, layout, scripts
 * and tables, the elements MathLive writes a formula with. No `math` (the review writes the one
 * root), no `semantics`, `annotation` or `annotation-xml`, no `maction` or `mglyph`, and no Content
 * MathML.
 *
 * @see https://www.w3.org/TR/MathML3/chapter3.html
 */
const answerElements: ReadonlySet<string> = new Set([
  "mi",
  "mn",
  "mo",
  "ms",
  "mspace",
  "mtext",
  "menclose",
  "merror",
  "mfenced",
  "mfrac",
  "mpadded",
  "mphantom",
  "mroot",
  "mrow",
  "msqrt",
  "mstyle",
  "mmultiscripts",
  "mover",
  "mprescripts",
  "msub",
  "msubsup",
  "msup",
  "munder",
  "munderover",
  "none",
  "mlabeledtr",
  "mtable",
  "mtd",
  "mtr",
]);

/**
 * The attributes no answer's element is written with: those every MathML element shares, which
 * name, link or class it, and those that name a URL a browser would fetch.
 */
const withheld: ReadonlySet<string> = new Set([
  "altimg",
  "cdbase",
  "class",
  "definitionURL",
  "href",
  "id",
  "other",
  "src",
  "xref",
]);

/**
 * Give the attributes an answer's element is written with: each MathML 3 admits on it but the
 * {@link withheld}, in document order.
 *
 * @param element The element.
 * @param admitted The attributes MathML 3 admits on it.
 * @returns The props.
 */
const propsOf = (
  element: Element,
  admitted: ReadonlySet<string>,
): Readonly<Record<string, string>> =>
  Object.fromEntries(
    element.attributes
      .filter(
        ({ local, namespace }) => namespace === "" && !withheld.has(local) && admitted.has(local),
      )
      .map(({ local, value }) => [local, value]),
  );

/**
 * Write an element of an answer's MathML: one of {@link answerElements} in the MathML namespace as
 * that element, and any other as nothing, with all it holds.
 *
 * @param element The element.
 * @param key Its place among its siblings.
 * @returns The nodes.
 */
const elementNodes = (element: Element, key: number): readonly ReactNode[] => {
  const admitted = elementAttributes.get(element.local);

  return element.namespace === mathmlNamespace &&
    answerElements.has(element.local) &&
    admitted !== undefined
    ? [
        createElement(
          element.local,
          { ...propsOf(element, admitted), key },
          nodesOf(element.children),
        ),
      ]
    : [];
};

/**
 * Write the children of an answer's element: each text as text, an undeclared entity's reference as
 * the text it was written (`&name;`), each element as {@link elementNodes} writes it, and no comment
 * or processing instruction, the rest of crust's `Child`. An element's key is its place among its
 * siblings: the children are the MathML's own, in document order, and never reorder.
 *
 * @param children The children.
 * @returns The nodes.
 */
const nodesOf = (children: readonly Child[]): readonly ReactNode[] =>
  children.flatMap((child, index): readonly ReactNode[] => {
    if (child.kind === "text") {
      return [child.value];
    }

    if (child.kind === "entityRef") {
      return [`&${child.name};`];
    }

    return child.kind === "element" ? elementNodes(child, index) : [];
  });

/**
 * Read an answer's LaTeX into the `math` element a review writes, as MathLive reads it.
 *
 * @param latex The answer.
 * @returns The `math` element, none when MathLive cannot read the answer or its MathML is no XML.
 */
const formulaOf = (latex: string): Option.Option<Element> =>
  Effect.runSync(
    Effect.try(() => convertLatexToMathMl(latex)).pipe(
      Effect.flatMap((mathml) =>
        readXml(new TextEncoder().encode(`<math xmlns="${mathmlNamespace}">${mathml}</math>`)),
      ),
      Effect.map((document) => document.root),
      Effect.option,
    ),
  );

/**
 * Draw a math entry's answer: the `alpha-math-entry-answer` part, a `span` holding the answer's
 * `math`, inline in the sentence but in display style, so a fraction stands as tall as the field
 * drew it, or its text where MathLive cannot draw it (the module's rules); an empty answer, one the
 * child never gave, draws no `math`, an empty part.
 *
 * @param latex The answer, as the field posted it.
 * @returns The part.
 */
export const MathAnswer = ({ latex }: { readonly latex: string }): ReactNode => (
  <span data-slot="alpha-math-entry-answer">
    {latex === ""
      ? null
      : Option.match(formulaOf(latex), {
          onNone: () => latex,
          onSome: (formula) =>
            createElement(
              "math",
              { display: "inline", displaystyle: "true" },
              nodesOf(formula.children),
            ),
        })}
  </span>
);
