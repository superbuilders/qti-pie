import { regex } from "arkregex";
import { availableParallelism } from "node:os";
import { assert, describe, it } from "@effect/vitest";
import { drawn, explore } from "@bjornpagen/testing/explore";
import { required } from "@bjornpagen/testing/features";
import { notesOnly } from "@bjornpagen/testing/sense";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { Effect, Formatter, Option } from "effect";
import { readXml } from "#crust/read.ts";
import { bare, caseHang, generatedTree, situationsOf } from "#crust/test/trees.ts";
import type { Bounds, TreeFeature, TreeSituation } from "#crust/test/trees.ts";
import type { Child, Element } from "#crust/tree.ts";
import { writeXml } from "#crust/write.ts";

/**
 * Each element's name and namespace in document order, then each of its attributes'.
 *
 * @param root - The tree.
 * @returns The names, `qname namespace` and `@qname namespace`.
 */
const namesOf = (root: Element): readonly string[] => [
  `${root.qname} ${root.namespace}`,
  ...root.attributes.map((attribute) => `@${attribute.qname} ${attribute.namespace}`),
  ...root.children.flatMap((child) => (child.kind === "element" ? namesOf(child) : [])),
];

/**
 * The floor stream's cases each run's search reads beside its steered witnesses and its rotating
 * stream, a quarter of the 400 rotating cases it stated before its rotating stream ran to its
 * bound, and the bounds each case draws its own within.
 */
const FLOOR = 100;

const CASE_BOUNDS: Bounds = { depth: 12, nodes: 64, width: 6 };

/**
 * The features the round trip draws: every one of `treeFeatures` but entity references, in an
 * attribute value or as a child, since the reader refuses an entity the document does not declare.
 */
const roundTripFeatures = [
  "text",
  "element",
  "cdata",
  "comment",
  "pi",
  "attribute",
  "declaration",
  "wild",
] as const satisfies readonly TreeFeature[];

/**
 * The situations the round trip's witnesses must reach: every one of `treeSituations` but those of
 * entity references.
 */
const roundTripSituations = [
  "text",
  "element",
  "cdata",
  "comment",
  "pi",
  "attribute",
  "bare root",
  "declaration",
  "deep",
  "escaped declaration",
  "wild",
] as const satisfies readonly TreeSituation[];

/**
 * Make line ends line feeds, as a parser does before it reads markup (XML 1.0 section 2.11): a
 * comment or a processing instruction cannot escape a carriage return, so it reads back this way.
 *
 * @param text - The characters as written.
 * @returns Them as read.
 */
const lineFeeds = (text: string): string => text.replaceAll("\r\n", "\n").replaceAll("\r", "\n");

/**
 * A tree's children as XML's information set holds them (XML Infoset 1.0, sections 2.4, 2.6 and
 * 2.7; XML 1.0 section 2.11): each run of adjacent text, CDATA sections among it, is one run of
 * characters, and an empty run is none, since a CDATA boundary is no information item and the
 * writer splits a section around `]]>` and each carriage return; a comment's text and a processing
 * instruction's data with their line ends made line feeds; and the instruction's data without the
 * white space that follows its target, which its `[content]` excludes. An element-only tree is its
 * own form.
 *
 * @param element - The tree.
 * @returns It in that form.
 */
const infosetOf = (element: Element): Element => {
  const children: Child[] = [];
  for (const child of element.children) {
    const last = children.at(-1);
    switch (child.kind) {
      case "text": {
        if (last?.kind === "text") {
          children[children.length - 1] = { ...last, value: last.value + child.value };
        } else {
          children.push({ cdata: false, kind: "text", value: child.value });
        }

        break;
      }
      case "comment": {
        children.push({ kind: "comment", text: lineFeeds(child.text) });
        break;
      }
      case "pi": {
        children.push({
          ...child,
          data: lineFeeds(child.data).replace(regex("^[ \t\n]+", "u"), ""),
        });
        break;
      }
      case "element": {
        children.push(infosetOf(child));
        break;
      }
      case "entityRef": {
        children.push(child);
        break;
      }
    }
  }

  return {
    ...element,
    children: children.filter((child) => child.kind !== "text" || child.value !== ""),
  };
};

/**
 * Test whether a tree holds an empty plain text run anywhere: the reader never makes one, since
 * its scan reports no empty text (`#crust/scan.ts`), though a written tree may hold one. An
 * empty CDATA section is a run of its own and stays, as the document wrote it.
 *
 * @param root - The tree.
 * @returns Whether some plain text run below it is empty.
 */
const holdsEmptyRun = (root: Element): boolean =>
  root.children.some((child) =>
    child.kind === "element"
      ? holdsEmptyRun(child)
      : child.kind === "text" && !child.cdata && child.value === "",
  );

describe("readXml resolves every namespace as the generator's namespace model does", () => {
  it.effect(
    `and reads back the tree, by the generator's namespace model and XML's information set, for swarmed trees of elements, text, CDATA, comments and processing instructions, each within ${CASE_BOUNDS.nodes} nodes, depth ${CASE_BOUNDS.depth} and width ${CASE_BOUNDS.width}: a rotating stream to its bound beside the witnesses`,
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            caseHang,
            concurrency: availableParallelism(),
            coverage: required<TreeSituation>(roundTripSituations, {
              cases: 200,
              sense: notesOnly,
            }),
            draw: drawn(generatedTree(CASE_BOUNDS, roundTripFeatures)),
            floor: FLOOR,
            kept: [],
            literal: Formatter.format,
            oracle: {
              kind: "universal",
              name: "read ∘ write = id in the information set's form (infosetOf), each element's and attribute's namespace the one the generator's namespace model gave it",
            },
            shrink: completeShrink,
            steerEvery: 16,
            suite: "crust/read/namespaces",
          },
          ({ root: tree }, c) =>
            Effect.gen(function* roundTrip() {
              c.noteAll(situationsOf(tree));

              const text = yield* writeXml(bare(tree), Option.none());
              const doc = yield* readXml(new TextEncoder().encode(text));

              assert.isFalse(
                holdsEmptyRun(doc.root),
                "the reader puts no empty plain text run in a tree",
              );
              assert.deepStrictEqual(infosetOf(doc.root), infosetOf(tree));
            }),
        ),
      ),
  );
});

/**
 * Every name a plain object or a function inherits a property under, written as a prefix: the own
 * property names of `Object.prototype` and `Function.prototype`, and `__proto__`, which the suite's
 * `--disable-proto=delete` removes from `Object.prototype` but a production runtime keeps. Each is
 * an NCName, so each is a prefix a document may write.
 */
const inheritedNames = [
  ...new Set([
    ...Object.getOwnPropertyNames(Object.prototype),
    ...Object.getOwnPropertyNames(Function.prototype),
    "__proto__",
  ]),
].toSorted();

describe("readXml holds every prefix to Namespaces in XML's constraint Prefix Declared", () => {
  it.effect(
    `refuses each of the ${inheritedNames.length} names an object inherits as an undeclared prefix, on an element and on an attribute, and binds it when it is declared`,
    () =>
      Effect.gen(function* inheritedPrefixes() {
        const encoded = (text: string): Uint8Array => new TextEncoder().encode(text);
        for (const name of inheritedNames) {
          const element = yield* Effect.flip(readXml(encoded(`<${name}:a/>`)));
          assert.strictEqual(element._tag, "WellFormednessError", `<${name}:a/>`);

          const attribute = yield* Effect.flip(readXml(encoded(`<a ${name}:b="v"/>`)));
          assert.strictEqual(attribute._tag, "WellFormednessError", `<a ${name}:b="v"/>`);

          const declared = yield* readXml(
            encoded(`<${name}:a xmlns:${name}="urn:p" ${name}:b="v"/>`),
          );
          assert.deepStrictEqual(
            namesOf(declared.root),
            [`${name}:a urn:p`, `@xmlns:${name} http://www.w3.org/2000/xmlns/`, `@${name}:b urn:p`],
            `${name} declared`,
          );
        }
      }),
  );
});
