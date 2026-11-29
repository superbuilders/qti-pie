/**
 * A stored document's element tree is read from its rows with each element at its own `start`
 * (`#pantry/export/element.ts` xmlElementOf), the tree `@qti-pie/processing` compiles. The oracle
 * is stated over the tree the rows are flattened from, apart from the rows: a recursive pre-order
 * count over the document node's family (the document node at 0) gives each element its place;
 * an element is named by its kind through the vocabulary's names or by the name it carries, its
 * attributes by their names in Canonical XML's order with their lexical forms, its children in
 * document order, each text or whitespace node a text child and each comment, instruction and
 * entity reference a node of its kind.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { drawn, explore } from "@bjornpagen/testing/explore";
import { required } from "@bjornpagen/testing/features";
import { notesOnly } from "@bjornpagen/testing/sense";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { Effect, Formatter, Order, Result } from "effect";
import { codePointOrder } from "@qti-pie/crust/charset.ts";
import { treeElementOf } from "#pantry/export/element.ts";
import type { RowAttribute, RowElement, RowNode } from "#pantry/export/element.ts";
import { composed } from "#pantry/grammar/compose.ts";
import type { Composed } from "#pantry/model/composed.ts";
import { names } from "#pantry/model/names.ts";
import { documentFamily } from "#pantry/model/xdm.ts";
import type { XdmAttribute, XdmChild, XdmElement } from "#pantry/model/xdm.ts";
import { caseHang, featuresOf, xdmDocument } from "#pantry/test/gen/xdm.ts";
import type { XdmFeature } from "#pantry/test/gen/xdm.ts";

/**
 * The trees every case is drawn from, over the composed grammar.
 */
const documents = xdmDocument(Result.getOrThrow(composed()), new Set(), () => true);

/**
 * An attribute as the oracle names it.
 *
 * @param attribute - The attribute in the tree.
 * @returns Its local name, namespace name and lexical form.
 */
const attributeOf = ({ lexical, name }: XdmAttribute<Composed>): RowAttribute => {
  switch (name._tag) {
    case "closed": {
      return { ...names.attribute(name.handle), value: lexical };
    }
    case "data-*":
    case "no-namespace": {
      return { local: name.local, namespace: "", value: lexical };
    }
    case "own-namespace":
    case "foreign": {
      return { local: name.local, namespace: name.uri, value: lexical };
    }
    default: {
      return name satisfies never;
    }
  }
};

/**
 * Canonical XML's attribute order, by namespace name then local name, as code points compare.
 */
const canonical: Order.Order<RowAttribute> = Order.combine(
  Order.mapInput(codePointOrder, ({ namespace }: RowAttribute) => namespace),
  Order.mapInput(codePointOrder, ({ local }: RowAttribute) => local),
);

/**
 * An element's tree as the oracle gives it, and the next position after its last node.
 */
interface Expected {
  readonly element: RowElement;
  readonly next: number;
}

/**
 * The oracle's tree of an element and the next position after its last node, by a recursive
 * pre-order count.
 *
 * @param element - The element.
 * @param at - Its position.
 * @returns Its tree and the next position.
 */
const expectedOf = (element: XdmElement<Composed>, at: number): Expected => {
  let next = at + 1;
  const children: RowNode[] = [];
  for (const child of element.children satisfies readonly XdmChild<Composed>[]) {
    switch (child._tag) {
      case "text":
      case "ws": {
        children.push({ kind: "text", value: child.value });
        next += 1;
        break;
      }
      case "comment":
      case "entityRef":
      case "pi": {
        children.push({ kind: child._tag });
        next += 1;
        break;
      }
      default: {
        const { element: held, next: after } = expectedOf(child, next);
        children.push(held);
        next = after;
      }
    }
  }

  return {
    element: {
      attributes: element.attributes.map(attributeOf).toSorted(canonical),
      children,
      kind: "element",
      ...(element._tag === "element" ? names.element(element.kind) : element.name),
      start: at,
    },
    next,
  };
};

describe("xmlElementOf", () => {
  it.effect(
    "reads every generated document's tree from its rows, each element at its pre-order place",
    (ctx) =>
      // Oracle: a universal one, the recursive pre-order count over the tree the rows are
      // flattened from, apart from the rows. Bound: the generator's drawn bounds, up to 200
      // nodes and depth 7 a tree.
      searched(
        ctx,
        explore(
          {
            caseHang,
            concurrency: 1,
            coverage: required<XdmFeature>(
              ["element", "wildcard", "text", "ws", "comment", "pi", "entityRef", "attribute"],
              { cases: 200, sense: notesOnly },
            ),
            draw: drawn(documents),
            kept: [],
            literal: Formatter.format,
            oracle: {
              kind: "universal",
              name: "each element at its recursive pre-order place, named and holding as the tree",
            },
            runs: 100,
            shrink: completeShrink,
            steerEvery: 16,
            suite: "export/element-places",
          },
          (generated, c) =>
            Effect.sync(() => {
              c.noteAll(featuresOf(generated.document));

              const family = documentFamily(generated.document);
              const rootAt = family.indexOf(generated.document.root) + 1;

              assert.deepStrictEqual(
                treeElementOf(generated.document),
                expectedOf(generated.document.root, rootAt).element,
              );
            }),
        ),
      ),
  );
});
