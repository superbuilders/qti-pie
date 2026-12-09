/**
 * The host's one fold of a document's tree fields: the values the laws derive along the tree, which
 * the importer writes on every `Node` row (the W5 amendment's §C) and the overlay builders read.
 *
 * Each node folds from its parent's fold and the elements among its siblings before it:
 *
 * - `ancestry`, its parent's with the flags its kind enters, within its document: the document node's
 *   none, since its document's context is its `Document`'s (`Document.context`), which a law unites
 *   with it;
 * - `nearest` and `nearestKind`, its parent where the parent is an interaction, else its parent's
 *   (N8), within its document: the document node's itself, of kind `document`. Where none of its
 *   document encloses it, its nearest interaction is its document's context's (spec reading
 *   `fragment-placement`), which a reader takes from the context ({@link nearestUnder});
 * - `elements`, the elements among its parent's children up to it, itself included where it is one,
 *   the document node's 0, and `elementChildren`, the elements among its own children, which the
 *   rules over a query that count an element's children read from `Node`.
 *
 * An import flattens and folds each document once ({@link DocumentView}), and every row builder
 * reads that one view. The law oracle folds the same fields with its own fold
 * (`#pantry/model/folds.ts`), so the two implementations stay apart and a host-against-oracle
 * differential compares them.
 */
import { Option } from "effect";
import type { Kind, Name } from "#pantry/grammar/compose.ts";
import { nonElementKinds } from "#pantry/grammar/kinds.ts";
import { Enters, GoverningOf, interactionKinds } from "#pantry/grammar/install.ts";
import type { Flag } from "#pantry/grammar/install.ts";
import { keyTextOf } from "#pantry/import/key-text.ts";
import type { Composed } from "#pantry/model/composed.ts";
import { flatten } from "#pantry/model/xdm.ts";
import type { AttributeRow, FlatRows, NodeRow, XdmDocument } from "#pantry/model/xdm.ts";

/**
 * An ancestry flag's handle.
 */
export type FlagHandle = (typeof Flag.handles)[number];

/**
 * What one node folds to, within its document: `nearest` is its nearest interaction's position
 * there, an ancestor, or its document node, of kind `document`, where none of its ancestors is an
 * interaction; its ancestry the flags it holds there, its ancestors' and those its own kind enters
 * (the law's `parentAncestry ∪ Enters(kind)`, `#pantry/qti/node.ts`).
 */
export interface Folded {
  readonly ancestry: ReadonlySet<FlagHandle>;
  readonly elementChildren: bigint;
  readonly elements: bigint;
  /**
   * The node's own kind, which steps its children's automaton and names their nearest interaction.
   */
  readonly kind: Kind;
  readonly nearest: bigint;
  readonly nearestKind: Kind;
}

/**
 * What the fold keeps of a node for its children: its fold, before its own children are counted.
 */
type Held = Omit<Folded, "elementChildren">;

/**
 * What the fold keeps of a node's children so far, its cursor as each child is folded: the
 * elements among them.
 */
interface Under {
  elements: bigint;
}

/**
 * The installed `GoverningOf`, by the key text of its `(kind, governs)`.
 */
const governorAt: ReadonlyMap<string, string> = new Map(
  GoverningOf.rows.map(({ governor, governs, kind }) => [keyTextOf(kind, governs), governor]),
);

/**
 * Read a node's governor, `Node.governor`: what its attributes and text are judged under, as the
 * law states it (`typeGovernorOf` of `#pantry/qti/node.ts`, and `E1_derived` on `Node`). Under a
 * named type it is `GoverningOf`'s of (kind, type); with no type, and under a type
 * `GoverningOf` holds no row of (an `xsi:type` its kind's declared type does not derive, which
 * `XsiType derived` refuses), its kind's own, `KindGovernor`'s, which spells the kind's handle
 * (`#pantry/grammar/install.ts` `Governor`: each `NodeKind` handle first).
 *
 * @param kind - The node's kind.
 * @param governs - Its governing type, none where no named type governs it.
 * @returns The governor's `Governor` handle.
 */
export const governorOf = (kind: string, governs: Option.Option<string>): string =>
  Option.match(
    governs.pipe(
      Option.flatMap((type) => Option.fromNullishOr(governorAt.get(keyTextOf(kind, type)))),
    ),
    { onNone: () => kind, onSome: (governor) => governor },
  );

/**
 * The installed `Enters`, the flags each node kind enters, which its own ancestry holds and so its
 * descendants' too, by kind: a kind that enters none holds no group.
 */
const entersAt: ReadonlyMap<Kind, readonly FlagHandle[]> = new Map(
  [...Map.groupBy(Enters.rows, ({ kind }) => kind)].map(
    ([kind, rows]) => [kind, rows.map(({ flag }) => flag)] as const,
  ),
);

/**
 * Read the flags a node's kind enters, its own ancestry's beside its parent's.
 *
 * @param kind - The node's kind.
 * @returns Its flags, none for a kind that enters none.
 */
const flagsEnteredBy = (kind: Kind): readonly FlagHandle[] => entersAt.get(kind) ?? [];

/**
 * A node's ancestry from its parent's and the flags its kind enters: the parent's own set where its
 * kind enters none, which no fold writes to, so a subtree that enters no flag shares one set.
 *
 * @param parent - The parent's ancestry.
 * @param entered - The flags the node's kind enters.
 * @returns The node's ancestry.
 */
const ancestryOf = (
  parent: ReadonlySet<FlagHandle>,
  entered: readonly FlagHandle[],
): ReadonlySet<FlagHandle> => (entered.length === 0 ? parent : new Set([...parent, ...entered]));

/**
 * The interaction kinds, whose children take them as their nearest interaction (N8).
 */
const interactions: ReadonlySet<string> = new Set(interactionKinds);

/**
 * The kinds that are no element, which the element counts step over.
 */
const nonElements: ReadonlySet<string> = new Set(nonElementKinds);

/**
 * The position of a document's document node, `flatten`'s node 0, which is its own parent.
 */
const documentStart = 0n;

/**
 * A document's context: the flags its document node's ancestry holds, and `interaction`, the
 * interaction a site that names it stands in, named by its position (`nearest`) in the document at
 * `nearestPath`, with its kind. Where no site places it in an interaction there is none, and its
 * nearest is its own document node, so `Document`'s `contextPath` is its own path and
 * `contextNearest` the position 0, of kind `document` ({@link contextNearestOf}). The contexts of a
 * package's documents are judged in `#pantry/import/context.ts`; a view reads them here.
 */
export interface DocumentContext {
  readonly ancestry: ReadonlySet<FlagHandle>;
  readonly interaction: Option.Option<Nearest>;
}

/**
 * The context of a document no site names, its fold's seed: no ancestry, and no interaction, so its
 * own document node is its nearest ({@link contextNearestOf}).
 */
export const ownContext: DocumentContext = { ancestry: new Set(), interaction: Option.none() };

/**
 * The key a document's folds are held under in {@link Folds}: this module's alone, so no reader but
 * {@link foldAt} reaches them.
 */
const byNode: unique symbol = Symbol("folds");

/**
 * A document's folds, as {@link foldOf} gives them: opaque, each node's read by {@link foldAt}, the
 * one reader, which is total.
 */
export interface Folds {
  readonly [byNode]: ReadonlyMap<bigint, Folded>;
}

/**
 * Read one node's fold: total, since {@link foldOf} folds every node it is given or throws.
 *
 * @param folds - A document's folds, as {@link foldOf} gives them.
 * @param start - The position of a node of that document.
 * @returns The node's fold.
 * @throws {Error} When the document holds no node there: a defect of the caller, which read a node
 *   of one document in another's folds.
 */
export const foldAt = (folds: Folds, start: bigint): Folded => {
  const folded = folds[byNode].get(start);
  if (folded === undefined) {
    throw new Error(
      `The folded document holds no node at ${String(start)}, and foldOf folds every node it is given. Read each node in the folds of its own document.`,
    );
  }

  return folded;
};

/**
 * Fold a document's nodes, within the document: its context is no part of any node's fold
 * (`Document.context` and `contextNearest` hold it, once).
 *
 * The nodes come in document order, so each node's parent is folded before it, and its siblings
 * before it in slot order. The document node, its own parent, folds to no ancestry and itself as
 * its nearest; every other node from its parent's fold and the elements among its siblings before
 * it.
 *
 * @param nodes - The document's node rows as `flatten` writes them, in document order.
 * @returns Each node's fold, which {@link foldAt} reads.
 * @throws {Error} When a node comes before its parent, which `flatten`'s document order rules out:
 *   a defect of the caller, never of the document.
 */
export const foldOf = (nodes: readonly NodeRow<Composed>[]): Folds => {
  const folded = new Map<bigint, { readonly held: Held; readonly under: Under }>();

  for (const node of nodes) {
    const { kind, start } = node;
    if (node.parent === start) {
      folded.set(start, {
        held: {
          ancestry: new Set(),
          elements: 0n,
          kind,
          nearest: documentStart,
          nearestKind: "document",
        },
        under: { elements: 0n },
      });
      continue;
    }

    const parentFold = folded.get(node.parent);
    if (parentFold === undefined) {
      throw new Error(
        `The node at ${String(start)} comes before its parent at ${String(node.parent)}, but a document's nodes are folded in document order. Fold flatten's rows as it writes them.`,
      );
    }

    const { held: parent, under } = parentFold;
    const fromInteraction = interactions.has(parent.kind);
    under.elements += nonElements.has(kind) ? 0n : 1n;
    folded.set(start, {
      held: {
        ancestry: ancestryOf(parent.ancestry, flagsEnteredBy(kind)),
        elements: under.elements,
        kind,
        nearest: fromInteraction ? node.parent : parent.nearest,
        nearestKind: fromInteraction ? parent.kind : parent.nearestKind,
      },
      under: { elements: 0n },
    });
  }

  return {
    [byNode]: new Map(
      [...folded].map(([at, { held, under }]) => [
        at,
        { ...held, elementChildren: under.elements },
      ]),
    ),
  };
};

/**
 * A node's nearest interaction as the laws read it (spec reading `fragment-placement`): its fold's,
 * in its own document, where an interaction of its document encloses it, else its document's
 * context's, in the document at `nearestPath` (its own document node, where the context names no
 * interaction).
 */
export interface Nearest {
  readonly nearest: bigint;
  readonly nearestKind: Kind;
  readonly nearestPath: string;
}

/**
 * Read a document's nearest interaction under its context, as its `Document` row states it
 * (`contextNearest`, `contextNearestKind`, `contextPath`): the interaction a site that names it
 * stands in, else its own document node, the position 0 of kind `document` in its own document.
 *
 * @param context - The document's context.
 * @param path - The document's path.
 * @returns Its nearest interaction.
 */
export const contextNearestOf = (context: DocumentContext, path: string): Nearest =>
  Option.getOrElse(context.interaction, (): Nearest => ({
    nearest: documentStart,
    nearestKind: "document",
    nearestPath: path,
  }));

/**
 * Read a node's nearest interaction under its document's context: its fold's where its document
 * holds one above it, else the context's ({@link contextNearestOf}).
 *
 * @param folded - The node's fold, within its document.
 * @param context - Its document's context.
 * @param path - Its document's path.
 * @returns Its nearest interaction.
 */
export const nearestUnder = (folded: Folded, context: DocumentContext, path: string): Nearest =>
  folded.nearestKind === "document"
    ? contextNearestOf(context, path)
    : { nearest: folded.nearest, nearestKind: folded.nearestKind, nearestPath: path };

/**
 * A document's closed attributes, each element's by their name: `Attribute`'s key within its
 * document, `(start, name)`, since an element writes each closed name once (Namespaces in XML 1.0,
 * §6.3). It is read by any name of the roster; an open class's names no closed attribute.
 */
export type AttributeIndex = ReadonlyMap<bigint, ReadonlyMap<Name, AttributeRow<Composed>>>;

/**
 * A document flattened: its rows as `flatten` writes them, each node at its position, its closed
 * attributes by their element and name, indexed once, and its nodes' folds, which depend on the
 * document alone, never on its context ({@link flatDocumentOf}). The contexts read it before the
 * document is judged (`#pantry/import/context.ts`), and its view holds the same value after.
 */
export interface FlatDocument {
  readonly attributes: AttributeIndex;
  readonly folds: Folds;
  readonly rows: FlatRows<Composed>;
}

/**
 * Flatten a document's tree, index its closed attributes and fold its nodes, once per document.
 *
 * @param tree - The document's tree, as shred gives it.
 * @returns The document flattened.
 */
export const flatDocumentOf = (tree: XdmDocument<Composed>): FlatDocument => {
  const rows = flatten(tree);

  return {
    attributes: new Map(
      [...Map.groupBy(rows.attributes, ({ start }) => start)].map(
        ([start, held]) => [start, new Map(held.map((row) => [row.name, row]))] as const,
      ),
    ),
    folds: foldOf(rows.nodes),
    rows,
  };
};

/**
 * One document as every row builder reads it: its tree, the document flattened, and the nodes'
 * folds under the context it is judged in. An import builds one view per document ({@link viewOf})
 * and hands that one value to the tree's writer and to every overlay builder, so each document is
 * flattened, indexed and folded once and every row names each node by the same position.
 */
export interface DocumentView extends FlatDocument {
  readonly context: DocumentContext;
  readonly tree: XdmDocument<Composed>;
}

/**
 * Read an element's attribute of one closed name: its row as written, none where the element
 * writes none. Every overlay builder reads a document's attributes here, through its view's one
 * index.
 *
 * @param view - The document, by its index.
 * @param start - The element's position.
 * @param name - The attribute's name.
 * @returns The attribute's row.
 */
export const attributeOf = (
  view: Pick<DocumentView, "attributes">,
  start: bigint,
  name: Name,
): Option.Option<AttributeRow<Composed>> =>
  Option.fromUndefinedOr(view.attributes.get(start)?.get(name));

/**
 * Read an element's attribute of one closed name as written: its lexical form, none where the
 * element writes none ({@link attributeOf}).
 *
 * @param view - The document, by its index.
 * @param start - The element's position.
 * @param name - The attribute's name.
 * @returns The lexical form.
 */
export const lexicalOf = (
  view: Pick<DocumentView, "attributes">,
  start: bigint,
  name: Name,
): Option.Option<string> => Option.map(attributeOf(view, start, name), ({ lexical }) => lexical);

/**
 * View a flattened document under the context it is judged in, its folds the flattening's.
 *
 * @param tree - The document's tree, as shred gives it.
 * @param flat - The document flattened ({@link flatDocumentOf} of the tree).
 * @param context - The context it is judged in (spec reading `fragment-placement`).
 * @returns Its view.
 */
export const viewOf = (
  tree: XdmDocument<Composed>,
  { attributes, folds, rows }: FlatDocument,
  context: DocumentContext,
): DocumentView => ({ attributes, context, folds, rows, tree });

/**
 * View a document no site names: flattened and judged in its own context ({@link ownContext}), as
 * the read judges the manifest and every document it reads before their contexts are known.
 *
 * @param tree - The document's tree, as shred gives it.
 * @returns Its view.
 */
export const ownViewOf = (tree: XdmDocument<Composed>): DocumentView =>
  viewOf(tree, flatDocumentOf(tree), ownContext);
