/**
 * A stored document as an element tree, each element carrying its own `start`, its pre-order
 * position among its document's nodes (the document node at 0), read from the rows the document is
 * stored as and never recounted: the tree `@qti-pie/processing` compiles (its `XmlElement`), so
 * every place the compiler names, a refusal's, an operator's demand's and an evaluation's key, is
 * the `start` of a `Node` row, and the package and the ledger number a document one way by
 * construction.
 *
 * It reads the rows a scan folded (`#pantry/export/pages.ts` `Scan`) and the rows the import writes
 * before storing them (`#pantry/model/xdm.ts` `FlatRows`) alike: the node rows, the attributes,
 * open and closed, the foreign elements' names and the character data. An element is named as the
 * export writes it (`#pantry/model/unshred.ts`), a closed kind through the vocabulary's names, a
 * foreign element by the name its row carries; its attributes in Canonical XML's order, its
 * namespace declarations, which no compiler reads, left out; each text, whitespace and entity
 * reference node its own text child, of the characters `Node.chars` holds of it
 * (`nodeCharactersOf`, `#pantry/model/characters.ts`), which the compiler joins (`textOf`): an
 * unexpanded reference is `&name;` there as it is in the string value the database judges (spec
 * reading `undetermined-infoset`), so what the database admits of an element's text and what a
 * grader scores of it are one text.
 *
 * @module
 */
import { codePointOrder } from "@qti-pie/crust/charset.ts";
import { Option, Order } from "effect";
import { isForeignKind, isNonElementKind } from "#pantry/grammar/kinds.ts";
import type { Composed } from "#pantry/model/composed.ts";
import { names } from "#pantry/model/names.ts";
import { nodeCharactersOf } from "#pantry/model/characters.ts";
import { flatten } from "#pantry/model/xdm.ts";
import type { FlatRows, XdmDocument } from "#pantry/model/xdm.ts";

/**
 * The rows an element tree is read from: what a scan folds and what the import writes alike.
 */
export type ElementRows = Pick<
  FlatRows<Composed>,
  | "attributes"
  | "entityRefs"
  | "nodes"
  | "openAttributes"
  | "openElementNames"
  | "texts"
  | "whitespace"
>;

/**
 * An attribute: its local name, its namespace name (`""` for none) and its lexical form.
 */
export interface RowAttribute {
  readonly local: string;
  readonly namespace: string;
  readonly value: string;
}

/**
 * An element read from its rows, with its `start`.
 */
export interface RowElement {
  readonly attributes: readonly RowAttribute[];
  readonly children: readonly RowNode[];
  readonly kind: "element";
  readonly local: string;
  readonly namespace: string;
  /**
   * The element's `Node.start`.
   */
  readonly start: number;
}

/**
 * What an element holds: an element, character data (a text, whitespace or entity reference node's
 * characters), or a comment or processing instruction, which the compiler skips.
 */
export type RowNode =
  | RowElement
  | { readonly kind: "comment" | "pi" }
  | { readonly kind: "text"; readonly value: string };

/**
 * Canonical XML 1.0's attribute order: by namespace name, then local name.
 */
const attributeOrder: Order.Order<RowAttribute> = Order.combine(
  Order.mapInput(codePointOrder, ({ namespace }: RowAttribute) => namespace),
  Order.mapInput(codePointOrder, ({ local }: RowAttribute) => local),
);

/**
 * Rows grouped by the node they are of.
 *
 * @param rows - The rows.
 * @param valueOf - What each row gives its node.
 * @returns Each node's values, in the rows' order.
 */
const byStart = <Row extends { readonly start: bigint }, T>(
  rows: readonly Row[],
  valueOf: (row: Row) => T,
): ReadonlyMap<bigint, readonly T[]> => {
  const grouped = new Map<bigint, T[]>();
  for (const row of rows) {
    const held = grouped.get(row.start);
    if (held === undefined) {
      grouped.set(row.start, [valueOf(row)]);
    } else {
      held.push(valueOf(row));
    }
  }

  return grouped;
};

/**
 * The defect of rows that miss a row a node of theirs owns.
 *
 * @param start - The node's `start`.
 * @param what - What its rows miss.
 * @returns The defect.
 */
const missing = (start: bigint, what: string) =>
  new Error(`The document's rows hold no ${what} of its node at ${start}.`);

/**
 * A document's root element from its rows, each element at its own `start`.
 *
 * @param rows - The document's rows, every row of it: a whole scan's, or the import's.
 * @returns The root element.
 * @throws {Error} When the rows hold no root element, or an element or character-data node without
 *   its row: the laws give every stored document both, so either is a defect of the read.
 */
export const xmlElementOf = (rows: ElementRows): RowElement => {
  const attributes = new Map<bigint, RowAttribute[]>();
  for (const { lexical, name, start } of rows.attributes) {
    const { local, namespace } = names.attribute(name);
    const held = attributes.get(start) ?? [];
    held.push({ local, namespace, value: lexical });
    attributes.set(start, held);
  }

  for (const { lexical, local, start, uri } of rows.openAttributes) {
    const held = attributes.get(start) ?? [];
    held.push({ local, namespace: uri, value: lexical });
    attributes.set(start, held);
  }

  const foreignNames = byStart(rows.openElementNames, ({ local, namespace }) => ({
    local,
    namespace,
  }));
  const characters = nodeCharactersOf(rows);
  const children = new Map<bigint, RowNode[]>();

  const childrenOf = (start: bigint): RowNode[] => {
    const held = children.get(start);
    if (held !== undefined) {
      return held;
    }

    const own: RowNode[] = [];
    children.set(start, own);

    return own;
  };

  for (const { kind, parent, start } of rows.nodes.toSorted((left, right) =>
    left.start < right.start ? -1 : 1,
  )) {
    if (kind === "document" || kind === "doctype") {
      continue;
    }

    if (kind === "text" || kind === "ws" || kind === "entityRef") {
      childrenOf(parent).push({
        kind: "text",
        value: Option.getOrThrowWith(Option.fromNullishOr(characters.get(start)), () =>
          missing(start, "characters"),
        ),
      });
      continue;
    }

    if (isNonElementKind(kind)) {
      childrenOf(parent).push({ kind });
      continue;
    }

    const element: RowElement = {
      attributes: (attributes.get(start) ?? []).toSorted(attributeOrder),
      children: childrenOf(start),
      kind: "element",
      ...(isForeignKind(kind)
        ? Option.getOrThrowWith(Option.fromNullishOr(foreignNames.get(start)?.[0]), () =>
            missing(start, "name"),
          )
        : names.element(kind)),
      start: Number(start),
    };
    childrenOf(parent).push(element);
  }

  return Option.getOrThrowWith(
    Option.fromNullishOr(
      childrenOf(0n).find((child): child is RowElement => child.kind === "element"),
    ),
    () => new Error("The document's rows hold no root element."),
  );
};

/**
 * A document's root element from its tree as the import read it, before any row of it is stored:
 * the rows the import writes of it (`flatten`), read as {@link xmlElementOf} reads a scan's, so a
 * publishing host compiles each element at the `start` it is stored at.
 *
 * @param tree - The document's tree, as the import read it.
 * @returns The root element.
 */
export const treeElementOf = (tree: XdmDocument<Composed>): RowElement =>
  xmlElementOf(flatten(tree));
