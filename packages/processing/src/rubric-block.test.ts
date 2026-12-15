/**
 * An item's rubric blocks against their version's text (`#processing/rubric.ts`
 * rubricBlockMismatch), over real blocks: AlphaTest's Writing, Vocabulon, Social Studies and CBE
 * essay rubrics as they are authored (`*-source.xml`) and as the converter emits them
 * (`*-converted.xml`), each in `alpha/fixtures/rubric-blocks/`. A version's body is a block's
 * text, so CBE's, Social Studies' and Vocabulon's emitted blocks, which keep their sources' text,
 * equal their sources' versions; Writing's adds a relevance gate (alphatest's declared edit of
 * 2026-12-11), so its source is version 1 and its emitted block version 2 of one family, each block
 * equal to its own version and not the other's. Each emitted block written otherwise is refused or
 * admitted as the design states: the white space at a block's ends is its writer's layout, every
 * other character is the grader's text, and a carriage return that survives an XML reader is a
 * `&#13;` (XML 1.0 §2.11), never a line end.
 *
 * @module
 */
import { readFileSync } from "node:fs";
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import {
  blockSeparator,
  rubricBlockMismatch,
  rubricBodyOf,
  rubricBlockMisfit,
  rubricMisfit,
} from "#processing/rubric.ts";
import { rubricForms } from "#processing/rubric.schema.ts";
import type { Rubric, RubricBlock, RubricForm, RubricNode } from "#processing/rubric.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { rootOf } from "#processing/test/xml.ts";
import { attributeOf, qtiNamespace } from "#processing/xml.ts";
import type { XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * The fixtures' rubrics, each with whether its emitted block keeps its source's text.
 */
const rubrics = [
  { kept: true, name: "cbe" },
  { kept: true, name: "social-studies" },
  { kept: true, name: "vocabulon" },
  { kept: false, name: "writing" },
] as const;

/**
 * The fixtures' blocks, each a source's or an emitted one.
 */
const files = rubrics.flatMap(({ name }) => [`${name}-source.xml`, `${name}-converted.xml`]);

/**
 * An element's character data, its descendants' in document order.
 *
 * @param element - The element.
 * @returns Its text.
 */
const textWithin = (element: XmlElement): string =>
  element.children
    .map((child) =>
      child.kind === "text" ? child.value : child.kind === "element" ? textWithin(child) : "",
    )
    .join("");

/**
 * A fixture's block, as an XML reader gives it.
 *
 * @param file - The fixture's file name.
 * @returns The block.
 */
const blockIn = (file: string): RubricBlock => {
  const root = rootOf(
    readFileSync(new URL(`alpha/fixtures/rubric-blocks/${file}`, import.meta.url), "utf8"),
  );
  const body =
    root.children.find(
      (child): child is XmlElement =>
        child.kind === "element" && child.local === "qti-content-body",
    ) ?? assert.fail(`${file}: a qti-content-body`);

  return {
    text: textWithin(body),
    use: attributeOf(root, "use") ?? assert.fail(`${file}: a use`),
    view: (attributeOf(root, "view") ?? "").split(" "),
  };
};

/**
 * The namespace XML binds `xmlns` to, a namespace declaration's as the reader keeps it.
 */
const xmlns = "http://www.w3.org/2000/xmlns/";

/**
 * A node as the rubric text block law reads it, read here from the XML reader's tree.
 *
 * @param node - The node.
 * @returns It, so read.
 */
const nodeOf = (node: XmlNode): RubricNode =>
  node.kind === "text"
    ? { kind: "text", value: node.value }
    : node.kind === "element"
      ? {
          attributes: node.attributes.flatMap(({ local, namespace }) =>
            namespace === xmlns ? [] : [local],
          ),
          children: node.children.map(nodeOf),
          declares: node.attributes.some(
            ({ namespace }, index) => namespace === xmlns && index > 0,
          ),
          kind: "element",
          local: node.local,
          namespace: node.namespace,
        }
      : { kind: "other" };

/**
 * The version a block authors: one criterion, its body the block's text as its author wrote it,
 * the white space its markup lays it out in left out.
 *
 * @param file - The block's file name.
 * @returns The version.
 */
const versionOf = (file: string): Rubric => {
  const block = blockIn(file);
  const form =
    rubricForms.find((each: RubricForm) => block.use === `ext:${each}`) ??
    assert.fail(`${file}: a use of a form`);

  return {
    caps: [],
    combine: { kind: "weighted", weights: new Map([["judged", 1]]) },
    criteria: [{ criterion: "judged", top: 1 }],
    family: file,
    text: { body: block.text.trim(), form },
    version: 1n,
  };
};

/**
 * A word.
 */
const firstWord = regex("[A-Za-z]+", "u");

/**
 * A line feed between two characters of a line, the end of a line no blank line follows.
 */
const loneLineFeed = regex("[^\n]\n[^\n]", "u");

/**
 * How a case writes a rubric's emitted block over, as the blocks an item holds, and whether they
 * show the same text as the block emitted.
 */
const variants: readonly (readonly [
  string,
  boolean,
  (block: RubricBlock) => readonly [RubricBlock, ...RubricBlock[]],
])[] = [
  ["as emitted", true, (block) => [block]],
  ["indented", true, (block) => [{ ...block, text: `\n    ${block.text.trim()}\n  ` }]],
  [
    "split into two blocks at its first blank line, each indented",
    true,
    (block) => {
      const text = block.text.trim();
      const at = text.indexOf(blockSeparator);

      return [
        { ...block, text: `\n  ${text.slice(0, at)}\n` },
        { ...block, text: `\n  ${text.slice(at + blockSeparator.length)}\n` },
      ];
    },
  ],
  [
    "a view of the scorer among others",
    true,
    (block) => [{ ...block, view: ["proctor", "scorer"] }],
  ],
  [
    "a word changed",
    false,
    (block) => [{ ...block, text: block.text.replace(firstWord, "Changed") }],
  ],
  [
    "a line break within it a space",
    false,
    (block) => [{ ...block, text: block.text.trim().replace("\n", " ") }],
  ],
  [
    "its line ends &#13;&#10;",
    false,
    (block) => [{ ...block, text: block.text.replaceAll("\n", "\r\n") }],
  ],
  ["a character added at its end", false, (block) => [{ ...block, text: `${block.text.trim()}.` }]],
  [
    "the other form's use",
    false,
    (block) => [
      { ...block, use: block.use === "ext:criteria" ? "ext:grading-prompt" : "ext:criteria" },
    ],
  ],
  ["shown to the candidate too", false, (block) => [{ ...block, view: ["scorer", "candidate"] }]],
  ["shown to the candidate alone", false, (block) => [{ ...block, view: ["candidate"] }]],
  [
    "split into two blocks at a line feed alone",
    false,
    (block) => {
      const text = block.text.trim();
      const at = text.search(loneLineFeed) + 1;

      return [
        { ...block, text: text.slice(0, at) },
        { ...block, text: text.slice(at + 1) },
      ];
    },
  ],
];

describe("a rubric block against its version's text", () => {
  it("is a version that fits for each real block, in each form", () => {
    const versions = files.map(versionOf);
    for (const version of versions) {
      assert.isUndefined(rubricMisfit(version), version.family);
    }

    assert.deepStrictEqual(
      new Set(versions.map(({ text }) => text.form)),
      new Set(rubricForms),
      "the fixtures hold both forms",
    );
  });

  it.effect(
    "equals its source's version where the conversion keeps its text, and is the next version where it does not",
    (ctx) => {
      const [first, ...rest] = rubrics;

      return everyMember<{ readonly kept: boolean; readonly name: string }>(
        ctx,
        {
          box: "the four real rubrics, each source block and emitted block against each one's own version",
          members: [first, ...rest],
          oracle:
            "alphatest's fixtures of 2026-12-11: the converter keeps CBE's, Social Studies' and Vocabulon's text, and Writing's emitted block is its source with a declared edit, its version 2",
          suite: "processing/rubric-block-conversion",
        },
        ({ kept, name }) => {
          const emitted = blockIn(`${name}-converted.xml`);
          const authored = blockIn(`${name}-source.xml`);
          const source = versionOf(`${name}-source.xml`);
          const own = versionOf(`${name}-converted.xml`);
          assert.isUndefined(rubricBlockMismatch([emitted], own), `${name}: its own version`);
          assert.strictEqual(
            rubricBodyOf([emitted]),
            own.text.body,
            `${name}: the body its emitted block shows, as a converter publishes it`,
          );
          assert.isUndefined(rubricBlockMismatch([authored], source), `${name}: the source's own`);
          assert.strictEqual(
            rubricBlockMismatch([emitted], source) === undefined,
            kept,
            `${name}: the emitted block is the source's version exactly where it keeps the text`,
          );
          assert.strictEqual(
            rubricBlockMismatch([authored], own) === undefined,
            kept,
            `${name}: the source's block is the emitted version exactly where the text is kept`,
          );
        },
      );
    },
  );

  it.effect(
    "shows its text alone, as each real block does, placed in its item's body, and nothing more",
    (ctx) => {
      const planted: readonly (readonly [string, (xml: string) => string, boolean, boolean])[] = [
        ["as written", (xml) => xml, true, true],
        ["placed elsewhere than in an item's body", (xml) => xml, false, false],
        [
          "a span before its text",
          (xml) => xml.replace("<qti-content-body>", "<qti-content-body><span>Note</span>"),
          true,
          false,
        ],
        [
          "an image after its text",
          (xml) =>
            xml.replace("</qti-content-body>", '<img src="a.png" alt="A"/></qti-content-body>'),
          true,
          false,
        ],
        [
          "a comment after its text",
          (xml) => xml.replace("</qti-content-body>", "<!-- hidden --></qti-content-body>"),
          true,
          false,
        ],
        [
          "a stylesheet beside its body",
          (xml) =>
            xml.replace(
              "<qti-content-body>",
              '<qti-stylesheet href="a.css" type="text/css"/><qti-content-body>',
            ),
          true,
          false,
        ],
        [
          "a class on its body",
          (xml) => xml.replace("<qti-content-body>", '<qti-content-body class="x">'),
          true,
          false,
        ],
        [
          "a label on the block",
          (xml) => xml.replace("<qti-rubric-block ", '<qti-rubric-block label="x" '),
          true,
          false,
        ],
      ];
      const [first, ...rest] = files.flatMap((file) =>
        planted.map(([variant]) => ({ file, variant })),
      );

      return everyMember(
        ctx,
        {
          box: "the eight real blocks, each as written, placed elsewhere, and with an element, a comment, a stylesheet or an attribute planted in it",
          members: [first ?? assert.fail("a case"), ...rest],
          oracle:
            "alphatest's fixtures of 2026-12-11 (text alone, or Writing's one bare pre); the rule of 2026-12-11: a rubric text block shows its text and nothing more",
          suite: "processing/rubric-text-block",
        },
        ({ file, variant }) => {
          const [, written, placed, holds] =
            planted.find(([each]) => each === variant) ?? assert.fail(variant);
          const body = rootOf(
            `<qti-item-body xmlns="${qtiNamespace}">${written(
              readFileSync(
                new URL(`alpha/fixtures/rubric-blocks/${file}`, import.meta.url),
                "utf8",
              ),
            )}</qti-item-body>`,
          );
          const block =
            body.children.find(
              (child): child is XmlElement =>
                child.kind === "element" && child.local === "qti-rubric-block",
            ) ?? assert.fail(`${file}: a block`);
          const node = nodeOf(block);
          assert.strictEqual(
            node.kind === "element" && rubricBlockMisfit(node, placed) === undefined,
            holds,
            `${file}, ${variant}`,
          );
        },
      );
    },
  );

  it.effect(
    "admits each block that keeps its source's text and its re-layouts, and refuses each other text, use or view",
    (ctx) => {
      const [first, ...rest] = rubrics.flatMap((rubric) =>
        variants.map(([variant]) => ({ rubric: rubric.name, variant })),
      );

      return everyMember(
        ctx,
        {
          box: "the four real rubrics, each emitted block written over each way",
          members: [first ?? assert.fail("a case"), ...rest],
          oracle:
            "XML 1.0 §2.11; the design: a block's outer white space is layout, every other character is the grader's text, the text is the scorer's alone, several blocks one blank line apart",
          suite: "processing/rubric-block",
        },
        ({ rubric, variant }) => {
          const [, same, written] =
            variants.find(([each]) => each === variant) ?? assert.fail(variant);
          const file = `${rubric}-converted.xml`;
          const mismatch = rubricBlockMismatch(written(blockIn(file)), versionOf(file));
          if (same) {
            assert.isUndefined(mismatch, `${rubric}, ${variant}`);
          } else {
            assert.isDefined(mismatch, `${rubric}, ${variant}`);
          }
        },
      );
    },
  );
});
