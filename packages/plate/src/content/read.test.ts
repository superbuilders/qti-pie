/**
 * The content modules read their elements as the QTI 3.0.1 XSD and MathML 3 type them, each held
 * to an item the database admitted:
 *
 * - A rubric block's `dir` and `id` (BaseSequenceXBaseDType) reach its payload, which the server
 *   shell writes on the block's `div`;
 * - A catalog card's `qti-file-href`, an `xs:anyURI`, is read with its white space collapsed, as the
 *   XSD's `collapse` facet reads it;
 * - A MathML expression inside an `annotation-xml` (`annotation-xml.model = (MathExpression |
 *   anyElement)*`, MathML 3 section 5.2.3) is read as MathML, not as body content, so it is no
 *   notice.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Option, Result } from "effect";
import { copyContent, copyItemContent } from "#plate/content/modules.ts";
import { mathmlNamespace } from "#plate/document/source.ts";
import type { SourceChild, SourceElement } from "#plate/document/source.ts";
import type { BodyNode } from "#plate/model/item.ts";
import { redactItem } from "#plate/redact/walk.ts";
import { admittedItem } from "#plate/test/admitted.ts";
import { shownToCandidate, underRecord } from "#plate/test/page.ts";
import { recordOf } from "#plate/test/records.ts";
import { attr, el, elIn, item, text } from "#plate/test/source.ts";
import { acceptForTest } from "#plate/validate/verdict.ts";

/**
 * Construct a MathML element.
 *
 * @param local Its local name.
 * @param children Its children.
 * @returns The element, in the MathML namespace.
 */
const math = (local: string, children: readonly SourceChild[]): SourceElement =>
  elIn(mathmlNamespace, local, [], children);

/**
 * Redact an admitted item for the candidate under an empty record.
 *
 * @param built The item.
 * @returns The redaction.
 */
const redacted = (built: ReturnType<typeof admittedItem>) =>
  Result.getOrThrow(redactItem(acceptForTest(built), shownToCandidate, underRecord(recordOf({}))));

describe("the content modules' reading of their elements", () => {
  it("gives a rubric block's dir and id to its payload", () => {
    const built = admittedItem(
      item({
        body: [
          el(
            "qti-rubric-block",
            [
              attr("dir", "rtl"),
              attr("id", "r1"),
              attr("use", "instructions"),
              attr("view", "candidate"),
            ],
            [el("qti-content-body", [], [el("p", [], [text("Read the passage.")])])],
          ),
        ],
        declarations: [],
      }),
    );
    const [block] = redacted(built).body;
    const payload =
      block?.kind === "content" && block.element === "qti-rubric-block"
        ? copyContent(block)
        : assert.fail("The body holds no rubric block.");

    assert.deepStrictEqual(
      payload.element === "qti-rubric-block" ? [payload.payload.dir, payload.payload.id] : [],
      [Option.some("rtl"), Option.some("r1")],
    );
  });

  it("reads a catalog card's qti-file-href collapsed, as xs:anyURI's white space facet reads it", () => {
    const built = admittedItem(
      item({
        after: [
          el(
            "qti-catalog-info",
            [],
            [
              el(
                "qti-catalog",
                [attr("id", "c1")],
                [
                  el(
                    "qti-card",
                    [attr("support", "glossary-on-screen")],
                    [
                      el(
                        "qti-file-href",
                        [attr("mime-type", "text/html")],
                        [text("\n          glossary/prism.html\n        ")],
                      ),
                    ],
                  ),
                ],
              ),
            ],
          ),
        ],
        body: [el("p", [attr("data-catalog-idref", "c1")], [text("A prism.")])],
        declarations: [],
      }),
    );
    const content = copyItemContent(
      Result.getOrThrow(
        redactItem(
          acceptForTest(built),
          {
            ...shownToCandidate,
            supports: {
              ...shownToCandidate.supports,
              catalog: new Set(["glossary-on-screen"] as const),
            },
          },
          underRecord(recordOf({})),
        ),
      ).content,
    );

    assert.deepStrictEqual(
      content["qti-catalog-info"].flatMap((info) =>
        info.catalogs.flatMap((catalog) =>
          catalog.cards.flatMap((card) => card.files.map((file) => file.href)),
        ),
      ),
      ["glossary/prism.html"],
    );
  });

  it("reads Content MathML inside an annotation-xml as MathML, which holds no notice", () => {
    const built = admittedItem(
      item({
        body: [
          el(
            "p",
            [],
            [
              text("Half: "),
              math("math", [
                math("semantics", [
                  math("mfrac", [math("mn", [text("1")]), math("mn", [text("2")])]),
                  elIn(
                    mathmlNamespace,
                    "annotation-xml",
                    [attr("encoding", "MathML-Content")],
                    [
                      math("apply", [
                        math("divide", []),
                        math("cn", [text("1")]),
                        math("cn", [text("2")]),
                      ]),
                    ],
                  ),
                ]),
              ]),
            ],
          ),
        ],
        declarations: [],
      }),
    );
    const [paragraph] = built.body;
    const formula = (paragraph?.kind === "element" ? paragraph.children : []).find(
      (node: BodyNode) => node.kind === "content" && node.element === "math",
    );
    const [semantics] = formula?.kind === "content" ? formula.node.children : [];
    const [, annotation] = semantics?.kind === "element" ? semantics.children : [];

    assert.deepStrictEqual(built.unsupported, []);
    assert.deepStrictEqual(
      annotation?.kind === "annotation-xml"
        ? annotation.children.map((child) => (child.kind === "element" ? child.local : child.kind))
        : [],
      ["apply"],
    );
  });
});
