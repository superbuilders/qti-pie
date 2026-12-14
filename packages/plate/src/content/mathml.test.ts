import { assert, describe, it } from "@effect/vitest";
import { readFileSync } from "node:fs";
import { Effect, Option, Result } from "effect";
import { mathmlModule } from "#plate/content/mathml.ts";
import type { MathChild, MathNode } from "#plate/content/mathml.ts";
import { mathmlNamespace } from "#plate/document/source.ts";
import type { SourceChild, SourceElement } from "#plate/document/source.ts";
import { admitted, admittedItem } from "#plate/test/admitted.ts";
import type { BodyNode } from "#plate/model/item.ts";
import { redactItem } from "#plate/redact/walk.ts";
import { integer } from "#plate/test/fixtures.ts";
import { shownToCandidate, underRecord } from "#plate/test/page.ts";
import { recordOf } from "#plate/test/records.ts";
import { attr, doc, el, elIn, text } from "#plate/test/source.ts";
import { acceptForTest, acceptedItem } from "#plate/validate/verdict.ts";

/**
 * Construct a MathML element.
 *
 * @param local Its local name.
 * @param children Its children, none by default.
 * @returns The element, in the MathML namespace.
 */
const math = (local: string, children: readonly SourceChild[]): SourceElement =>
  elIn(mathmlNamespace, local, [], children);

/**
 * Construct a template declaration of a single integer whose default is given.
 *
 * @param identifier Its identifier.
 * @param value Its default, as written.
 * @param mathVariable Its `math-variable`, none for an absent one.
 * @returns The declaration.
 */
const template = (
  identifier: string,
  value: string,
  mathVariable: Option.Option<string>,
): SourceElement =>
  el(
    "qti-template-declaration",
    [
      attr("base-type", "integer"),
      attr("cardinality", "single"),
      attr("identifier", identifier),
      ...Option.match(mathVariable, {
        onNone: () => [],
        onSome: (variable) => [attr("math-variable", variable)],
      }),
    ],
    [el("qti-default-value", [], [el("qti-value", [], [text(value)])])],
  );

/**
 * Give the MathML trees a redacted body holds, in document order.
 *
 * @param nodes The body nodes.
 * @returns Each `math` element's tree.
 */
const mathIn = (nodes: readonly BodyNode[]): readonly MathNode[] =>
  nodes.flatMap((node): readonly MathNode[] => {
    if (node.kind === "content" && node.element === "math") {
      return [node.node];
    }

    return node.kind === "element" ? mathIn(node.children) : [];
  });

/**
 * Construct a MathML token as the model holds it.
 *
 * @param local Its local name.
 * @param content Its text.
 * @returns The token.
 */
const token = (local: string, content: string): MathChild<BodyNode> => ({
  attributes: [],
  children: [{ kind: "text", text: content }],
  kind: "element",
  local,
});

describe("MathML's template variables", () => {
  it("replaces each mi and ci naming a math-variable template variable with an mn or cn holding its value, and leaves every other token as written", () => {
    /**
     * The information model, section 2.3.3: "If mathVariable is set in a template variable's
     * declaration then all instances of 'mi' and 'ci' that match the name of the template variable
     * must be replaced by 'mn' and 'cn' respectively with the template variable's value as their
     * content." A token's content matches without the whitespace at its ends, which "is removed"
     * (MathML 3, section 2.1.7). `PLAIN` is a template variable with no `math-variable`, so its
     * token stays an `mi`.
     */
    const built = admittedItem(
      doc(
        "items/calc.xml",
        el(
          "qti-assessment-item",
          [attr("identifier", "calc"), attr("time-dependent", "false"), attr("title", "Calc")],
          [
            template("CALC0", "7", Option.some("true")),
            template("PLAIN", "3", Option.none()),
            el(
              "qti-item-body",
              [],
              [
                el(
                  "p",
                  [],
                  [
                    math("math", [
                      math("mi", [text(" CALC0 ")]),
                      math("mo", [text("+")]),
                      math("mi", [text("PLAIN")]),
                    ]),
                    math("math", [
                      math("apply", [
                        math("plus", []),
                        math("ci", [text("CALC0")]),
                        math("cn", [text("1")]),
                      ]),
                    ]),
                  ],
                ),
              ],
            ),
          ],
        ),
      ),
    );
    /**
     * The template values the database's take gives the item session (its record), which the page
     * shows: plate draws none.
     */
    const record = recordOf({ templates: { CALC0: integer(7n), PLAIN: integer(3n) } });
    const trees = mathIn(
      Result.getOrThrow(redactItem(acceptForTest(built), shownToCandidate, underRecord(record)))
        .body,
    );

    assert.deepStrictEqual(
      trees.map((tree) => tree.children),
      [
        [token("mn", "7"), token("mo", "+"), token("mi", "PLAIN")],
        [
          {
            attributes: [],
            children: [
              { attributes: [], children: [], kind: "element", local: "plus" },
              token("cn", "7"),
              token("cn", "1"),
            ],
            kind: "element",
            local: "apply",
          },
        ],
      ],
    );
  });
});

describe("MathML's maction", () => {
  it.effect("holds an maction as its selected sub-expression alone, in an mrow", () =>
    Effect.gen(function* selectedAlone() {
      /**
       * MathML 3, section 3.7.1: MathML applications "should render the selected subexpression",
       * and section 3.7.1.1: the `selection` "should be a positive integer that indicates one of
       * the subexpressions of the maction element, numbered from 1 to the number of children of the
       * element", 1 by default. The fixture's `maction actiontype="toggle" selection="1"` holds
       * `s` then `w`: the tree holds `s` alone, so the page, its drawing and its speech show the
       * one sub-expression MathML selects, whatever MathML Core displays of an `maction` (its
       * first child, section 3.1.1).
       */
      const location = "fixtures/m3e/items/mathml-valid.xml";
      const verdict = yield* admitted(location, readFileSync(location));
      const accepted = Option.getOrElse(acceptedItem(verdict), () =>
        assert.fail(`${location} is not accepted: ${verdict.kind}`),
      );
      const trees = mathIn(
        Result.getOrThrow(redactItem(accepted, shownToCandidate, underRecord(recordOf({})))).body,
      );
      const elementsOf = (children: readonly MathChild<BodyNode>[]) =>
        children.flatMap((child) => (child.kind === "element" ? [child] : []));
      const styled = trees
        .flatMap((tree) => elementsOf(tree.children))
        .filter((child) => child.local === "mstyle")
        .flatMap((style) => elementsOf(style.children));

      assert.deepStrictEqual(styled[0], {
        attributes: [],
        children: [token("mi", "s")],
        kind: "element",
        local: "mrow",
      });
    }),
  );
});

describe("MathML's mfenced", () => {
  it("takes a no-break space in separators as a separator, ignoring only XML's white space", () => {
    /**
     * MathML 3, section 3.3.8.1: in `separators`, "white space is ignored", and section 2.1.7 names
     * MathML's white space: space, tab, newline and carriage return. U+00A0 is no such character,
     * so it separates the two arguments.
     */
    const expanded = mathmlModule.normalise(
      math("math", [
        elIn(
          mathmlNamespace,
          "mfenced",
          [attr("separators", " \u00A0 ")],
          [math("mi", [text("a")]), math("mi", [text("b")])],
        ),
      ]),
    );
    const [fenced] = expanded.children;
    const [, inner] = fenced?.kind === "element" ? fenced.children : [];
    const [, separator] = inner?.kind === "element" ? inner.children : [];

    assert.deepStrictEqual(separator?.kind === "element" ? separator.children : [], [
      { kind: "text", text: "\u00A0" },
    ]);
  });
});
