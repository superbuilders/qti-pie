/**
 * The context each listed document is judged in (spec readings `inclusion-cycles` and
 * `fragment-placement`): the ancestry and the nearest interaction its document node holds, which
 * every node below it inherits.
 *
 * A document no site names is judged as it stands: no ancestry, its own document node as its
 * nearest interaction. A document sites name, an included fragment, is judged where it is placed:
 * its ancestry is the union of the ancestries of the sites that name it (`Document.context`, the
 * database's fold over `Site`), and its nearest interaction is the one interaction a site that
 * names it stands in, else its own document node.
 * Where two sites disagree on the interaction, the first in listing order is written, and the
 * database names the other unplaced (`UnplacedInclude`'s `context`): one written element is one
 * row, judged in one context.
 *
 * A site is an `xi:include` under a parent whose model holds an explicit include particle (spec
 * reading `include-as-information-model`), whose href resolves, as its `ReferencePath` does, to a
 * listed document a resource names: never the manifest, which is no resource's document (reading
 * `include-target`: "Fragments are packaged as separate resources"; reading `manifest-document`: a
 * resource whose href names the manifest names no document), so a site whose href names it names no
 * document. The contexts are a fixpoint over the sites: a fragment a fragment includes inherits
 * through the includer's own context, and a chain that returns to a document on it, which the
 * database refuses as an inclusion cycle, is cut where the walk meets the bound.
 */
import { Array as Arr, Equal, Option } from "effect";
import type { Kind } from "#pantry/grammar/compose.ts";
import { includeParentKinds } from "#pantry/grammar/install.ts";
import type { Flag } from "#pantry/grammar/install.ts";
import { foldAt, foldOf, ownContext } from "#pantry/import/fold.ts";
import type { FlatDocument, Folded } from "#pantry/import/fold.ts";
import { valueAt } from "#pantry/import/names.ts";
import { entryPathOf, hrefResolverOf } from "#pantry/import/overlays/package.ts";
import type { Composed } from "#pantry/model/composed.ts";
import type { NodeRow, XdmDocument } from "#pantry/model/xdm.ts";
import { assembledRoots, includeKind, sectionRefKind } from "#pantry/vocab/terms/tests.ts";

/**
 * An ancestry flag's handle.
 */
export type FlagHandle = (typeof Flag.handles)[number];

/**
 * A document's context: the flags its document node's ancestry holds, and its nearest interaction
 * with that interaction's kind, `document` for the document node itself. The interaction is named
 * by its position (`nearest`) in the document at `nearestPath`, the document's own (none, and the
 * position 0, its document node) where no site places it in an interaction, so `Document`'s
 * `contextPath` is its own path there and `contextNearest` its `nearest`.
 */
export interface DocumentContext {
  readonly ancestry: ReadonlySet<FlagHandle>;
  readonly nearest: bigint;
  readonly nearestKind: Kind;
  readonly nearestPath: Option.Option<string>;
}

/**
 * A listed document a site may name, as the site's row copies it beside the path that names it:
 * its root element's kind and its context.
 */
export interface ListedTarget {
  readonly context: DocumentContext;
  readonly rootKind: Kind;
}

/**
 * The kinds an include is a site under (spec reading `include-as-information-model`).
 */
const includeParents: ReadonlySet<string> = new Set(includeParentKinds);

/**
 * Whether a node is a site: a section ref, which places the section document it refers to in its
 * test's assembly (information model §7.5: it "functions as a facade for the qti-assessment-section
 * to which it refers"; spec reading `inclusion-cycles`), or an include under a parent that holds an
 * explicit include particle (spec reading `include-as-information-model`), that pantry reads. An
 * include that writes an `xpointer`, or a `parse` of `text`, is valid XInclude (XInclude 1.0 Second
 * Edition, §3.1), which pantry neither evaluates nor holds the bytes for, so it is stored as
 * written, no site, and never included (spec reading `inclusion-cycles`; QTI 3.0 Conformance §3,
 * "ignore or remove the unsupported data"), as the database's `ReadInclude` reads it.
 *
 * @param document - The node's document, by its attributes' index.
 * @param node - The node.
 * @param parentKind - Its parent's kind.
 * @returns Whether it is.
 */
export const isSite = (
  document: Pick<FlatDocument, "attributes">,
  node: NodeRow<Composed>,
  parentKind: string,
): boolean =>
  node.kind === sectionRefKind ||
  (node.kind === includeKind &&
    includeParents.has(parentKind) &&
    Option.isNone(valueAt(document, node, "xpointer")) &&
    !Option.contains(valueAt(document, node, "parse"), "text"));

/**
 * One listed document as the contexts read it: its path, its tree, and the document flattened, its
 * rows and its attributes' index.
 */
interface Listed extends FlatDocument {
  /**
   * Whether the document is a resource's, so a site may name it: every listed document but the
   * manifest, which is no resource's (spec reading `manifest-document`).
   */
  readonly named: boolean;
  readonly path: string;
  readonly tree: XdmDocument<Composed>;
}

/**
 * One site as the fixpoint reads it: the site node's position and the path its href names.
 */
interface SiteOf {
  readonly path: string;
  readonly start: bigint;
}

/**
 * One listed document as {@link contextsOf} judges it: the listing as given, its context, and
 * whether it is in an assembly and whether a site names it.
 */
export interface Judged<L extends Listed> {
  /**
   * Whether the document is in an assembly: a test or a section, or a document that holds a site or
   * that a site names, each with Q5.13's `AssembledDocument` row (`Document.assembled`).
   */
  readonly assembled: boolean;
  readonly context: DocumentContext;
  readonly listed: L;
  /**
   * Whether a site names the document, so it is an instance under every document that places it
   * (Q5.13's `Instance`), and the root of an assembly of its own unless an include splices it in
   * place (`splicingParents`, spec reading `fragment-placement`).
   */
  readonly targeted: boolean;
}

/**
 * One listed document as the fixpoint reads it: its nodes, its sites and whether it holds one or is
 * a test's or a section's.
 */
interface Read {
  readonly assembledRoot: boolean;
  readonly holdsSites: boolean;
  readonly nodes: readonly NodeRow<Composed>[];
  readonly sites: readonly SiteOf[];
}

/**
 * One listed document at one step of the fixpoint: the listing as given, its reading, and its
 * present context.
 */
interface Judging<L extends Listed> {
  readonly context: DocumentContext;
  readonly listed: L;
  readonly read: Read;
}

/**
 * Read one listed document's sites: each include the information model reads, written as a site
 * even with no href, as Q5.13's builder writes it, and each resolved as its `ReferencePath` is
 * (`hrefResolverOf`: against the `xml:base` in scope or the document's path).
 *
 * @param listed - The document: its path in the package, its rows and attributes, and its tree.
 * @returns Its reading.
 * @throws {Error} When a node's parent is no node of the document's rows, which `flatten` rules
 *   out: it writes every node's parent, the document node as its own.
 */
const readOf = (listed: Listed): Read => {
  const { path, rows, tree } = listed;
  const kindOf = new Map(rows.nodes.map((node) => [node.start, node.kind] as const));
  const parentKindOf = (node: NodeRow<Composed>): Kind =>
    Option.getOrThrowWith(
      Option.fromUndefinedOr(kindOf.get(node.parent)),
      () =>
        new Error(
          `The parent at ${String(node.parent)} of the node at ${String(node.start)} is no node of its document's rows, but flatten writes every node's parent, the document node as its own. Read each document's sites in the rows flatten wrote for it.`,
        ),
    );
  const resolve = hrefResolverOf(listed, path);
  const written = rows.nodes.filter((node) => isSite(listed, node, parentKindOf(node)));

  return {
    assembledRoot: assembledRoots.some((root) => root === tree.root.kind),
    holdsSites: written.length > 0,
    nodes: rows.nodes,
    sites: written.flatMap((node): readonly SiteOf[] =>
      valueAt(listed, node, "href").pipe(
        Option.flatMap((href) => entryPathOf(resolve(node.start, href))),
        Option.map((resolved) => ({ path: resolved, start: node.start })),
        Option.toArray,
      ),
    ),
  };
};

/**
 * One site that names a listed document: the document's path, and the site's fold under its
 * including document's present context, with that document's path, where the fold's own nearest
 * lies.
 */
interface Reach {
  /**
   * The site's ancestry in its including document's present context: its fold's, within that
   * document, with the context's.
   */
  readonly ancestry: ReadonlySet<FlagHandle>;
  readonly folded: Folded;
  readonly from: string;
  readonly target: string;
}

/**
 * Read one site that names a listed document under its including document's present context.
 *
 * @param folded - The site's fold, within its including document.
 * @param context - Its including document's present context.
 * @param from - Its including document's path.
 * @param target - The path of the document it names.
 * @returns The reach.
 */
const reachOf = (
  folded: Folded,
  context: DocumentContext,
  from: string,
  target: string,
): Reach => ({
  ancestry: new Set([...context.ancestry, ...folded.ancestry]),
  folded,
  from,
  target,
});

/**
 * Judge a document under the sites that name it, in listing order: its ancestry the union of
 * theirs, and its nearest interaction the first one a site stands in, else its own document node.
 * A document no site names is judged as it stands, its own context.
 *
 * @param reaches - The sites that name it, in listing order.
 * @returns Its context.
 */
const contextUnder = (reaches: readonly Reach[]): DocumentContext => {
  const ancestry = new Set(reaches.flatMap((reach) => [...reach.ancestry]));

  return Option.match(
    Arr.findFirst(reaches, ({ folded }) => folded.nearestKind !== "document"),
    {
      onNone: () => ({ ...ownContext, ancestry }),
      onSome: ({ folded: { nearest, nearestKind, nearestPath }, from }) => ({
        ancestry,
        nearest,
        nearestKind,
        nearestPath: Option.orElseSome(nearestPath, () => from),
      }),
    },
  );
};

/**
 * Take one step of the fixpoint: each document's context under every site's, read through its
 * including document's present context. Only a document that holds a site is folded: no other
 * document's fold reaches a context.
 *
 * @param judging - The documents, each with its present context.
 * @param named - The paths of the documents a site may name.
 * @returns The documents, in the same order, each with its next context.
 */
const stepOf = <L extends Listed>(
  judging: readonly Judging<L>[],
  named: ReadonlySet<string>,
): readonly Judging<L>[] => {
  const reached = Map.groupBy(
    judging.flatMap(({ context, listed, read: { nodes, sites } }): readonly Reach[] => {
      if (sites.length === 0) {
        return [];
      }

      const folds = foldOf(nodes, context);

      return sites.flatMap(({ path, start }) =>
        named.has(path) ? [reachOf(foldAt(folds, start), context, listed.path, path)] : [],
      );
    }),
    ({ target }) => target,
  );

  return judging.map(({ listed, read }) => ({
    context: contextUnder(reached.get(listed.path) ?? []),
    listed,
    read,
  }));
};

/**
 * Decide whether two contexts of one document, at two steps of the fixpoint, agree.
 *
 * An ancestry only grows from one step to the next: the walk starts from none, and each step's is
 * the union of its sites' ancestries, each the including document's present ancestry with the flags
 * its path enters within that document (`reachOf`). So the later ancestry is the earlier one
 * exactly where it holds no flag the earlier lacks.
 *
 * @param was - The earlier context.
 * @param next - The later context.
 * @returns Whether they agree.
 */
const settledOn = (was: DocumentContext, next: DocumentContext): boolean =>
  Equal.equals(was.nearestPath, next.nearestPath) &&
  was.nearest === next.nearest &&
  was.nearestKind === next.nearestKind &&
  [...next.ancestry].every((flag) => was.ancestry.has(flag));

/**
 * Judge every listed document: its context, and whether it is in an assembly and a site names it.
 *
 * @param documents - The package's documents, one per path, each with its rows and whether a site
 *   may name it.
 * @returns Each document as judged, in the order given.
 */
export const contextsOf = <L extends Listed>(documents: readonly L[]): readonly Judged<L>[] => {
  let judging: readonly Judging<L>[] = documents.map((listed) => ({
    context: ownContext,
    listed,
    read: readOf(listed),
  }));
  const named: ReadonlySet<string> = new Set(
    documents.flatMap(({ named: nameable, path }) => (nameable ? [path] : [])),
  );
  const targeted: ReadonlySet<string> = new Set(
    judging.flatMap(({ read: { sites } }) =>
      sites.flatMap(({ path }) => (named.has(path) ? [path] : [])),
    ),
  );
  for (let round = 0; round <= documents.length; round += 1) {
    const next = stepOf(judging, named);
    const settled = Arr.zip(judging, next).every(([was, now]) =>
      settledOn(was.context, now.context),
    );
    judging = next;
    if (settled) {
      break;
    }
  }

  return judging.map(({ context, listed, read: { assembledRoot, holdsSites } }) => {
    const isTarget = targeted.has(listed.path);

    return {
      assembled: assembledRoot || holdsSites || isTarget,
      context,
      listed,
      targeted: isTarget,
    };
  });
};
