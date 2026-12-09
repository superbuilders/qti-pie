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
 * document. A fragment a fragment includes inherits through the includer's own context, so the
 * contexts are judged in the inclusion graph's order: each document once every document that
 * includes it is judged. A chain that returns to a document on it, which the database refuses as an
 * inclusion cycle, leaves its documents for last: their ancestries are the least fixpoint of the
 * union over their sites, which only grows, and each one's interaction is the first, in listing
 * order, that a site names apart from any context still unjudged, so the refusal names one context
 * whatever the package's size or order of judging.
 */
import { Array as Arr, Option } from "effect";
import type { Kind } from "#pantry/grammar/compose.ts";
import { includeParentKinds } from "#pantry/grammar/install.ts";
import { foldAt, nearestUnder, ownContext } from "#pantry/import/fold.ts";
import type {
  DocumentContext,
  FlagHandle,
  FlatDocument,
  Folded,
  Nearest,
} from "#pantry/import/fold.ts";
import { valueAt } from "#pantry/import/names.ts";
import { entryPathOf, hrefResolverOf } from "#pantry/import/overlays/package.ts";
import type { Composed } from "#pantry/model/composed.ts";
import type { NodeRow, XdmDocument } from "#pantry/model/xdm.ts";
import { assembledRoots, includeKind, sectionRefKind } from "#pantry/vocab/terms/tests.ts";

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
 * "ignore or remove the unsupported data"), as the database's `sites` reads it.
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
 * Where a document stands among its package's assemblies, one of three, since a document a site
 * names is in an assembly:
 *
 * - `standalone`: in no assembly;
 * - `assembled`: a test or a section, or a document that holds a site, and no site names it, with
 *   Q5.13's `AssembledDocument` row (`Document.assembled`);
 * - `targeted`: a site names it, so it is in an assembly and an instance under every document that
 *   places it (Q5.13's `Instance`), and the root of an assembly of its own unless an include
 *   splices it in place (`splicingParents`, spec reading `fragment-placement`).
 */
export type Placement = "assembled" | "standalone" | "targeted";

/**
 * Whether a document of a placement is in an assembly (`Document.assembled`).
 *
 * @param placement - Its placement.
 * @returns Whether it is anything but standalone.
 */
export const isAssembled = (placement: Placement): boolean => placement !== "standalone";

/**
 * One listed document as {@link contextsOf} judges it: the listing as given, its context, and its
 * placement.
 */
export interface Judged<L extends Listed> {
  readonly context: DocumentContext;
  readonly listed: L;
  readonly placement: Placement;
}

/**
 * One listed document as the contexts read it: its sites and whether it holds one or is a test's
 * or a section's.
 */
interface Read {
  readonly assembledRoot: boolean;
  readonly holdsSites: boolean;
  readonly sites: readonly SiteOf[];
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
 * One site that names a listed document, under its including document's present context: the
 * document's path, and the site's ancestry and nearest interaction there, its fold's within the
 * including document joined with that document's context (spec reading `fragment-placement`).
 */
interface Reach {
  readonly ancestry: ReadonlySet<FlagHandle>;
  readonly nearest: Nearest;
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
  nearest: nearestUnder(folded, context, from),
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
const contextUnder = (reaches: readonly Reach[]): DocumentContext => ({
  ancestry: new Set(reaches.flatMap((reach) => [...reach.ancestry])),
  interaction: Option.map(
    Arr.findFirst(reaches, ({ nearest }) => nearest.nearestKind !== "document"),
    ({ nearest }) => nearest,
  ),
});

/**
 * One site that names a listed document, as the judging reads it: its including document, the
 * site's fold there, and the path it names.
 */
interface Edge<L extends Listed> {
  readonly folded: Folded;
  readonly from: L;
  readonly target: string;
}

/**
 * Judge every listed document: its context, and its placement.
 *
 * The sites are read once, in listing order, each document's in its own order, and each site's
 * fold is its document's, folded once ({@link FlatDocument}). A document is judged once every
 * document that includes it is ({@link contextUnder} over its reaches, each through its includer's
 * context), so a package with no inclusion cycle is judged in the inclusion graph's order, each
 * document once. The documents a cycle leaves unjudged are judged last, together: each one's
 * ancestry is the least fixpoint of the union over its reaches, the includers' present ancestries,
 * which only grow, bounded by the flags; and each one's interaction is the first, in listing order,
 * of its reaches whose nearest interaction no unjudged context decides: a site within an
 * interaction of its own document, or a site whose includer is judged. Both are fixed by the
 * package alone, never by the order of a walk.
 *
 * @param documents - The package's documents, one per path, each flattened and folded, and whether
 *   a site may name it.
 * @returns Each document as judged, in the order given.
 */
export const contextsOf = <L extends Listed>(documents: readonly L[]): readonly Judged<L>[] => {
  const read = documents.map((listed) => ({ listed, read: readOf(listed) }));
  const named: ReadonlySet<string> = new Set(
    documents.flatMap(({ named: nameable, path }) => (nameable ? [path] : [])),
  );
  const edges: readonly Edge<L>[] = read.flatMap(({ listed: from, read: { sites } }) =>
    sites.flatMap(({ path, start }) =>
      named.has(path) ? [{ folded: foldAt(from.folds, start), from, target: path }] : [],
    ),
  );
  const into = Map.groupBy(edges, ({ target }) => target);
  const judged = new Map<string, DocumentContext>();
  const reachesUnder = (target: string, contextOf: (path: string) => DocumentContext) =>
    (into.get(target) ?? []).map(({ folded, from }) =>
      reachOf(folded, contextOf(from.path), from.path, target),
    );
  const pending = new Map(
    documents.map(
      (listed) =>
        [listed.path, new Set((into.get(listed.path) ?? []).map(({ from }) => from.path))] as const,
    ),
  );

  for (
    let ready = documents.filter(({ path }) => pending.get(path)?.size === 0);
    ready.length > 0;
  ) {
    for (const { path } of ready) {
      judged.set(path, contextUnder(reachesUnder(path, (from) => judged.get(from) ?? ownContext)));
      pending.delete(path);
    }

    for (const waiting of pending.values()) {
      for (const { path } of ready) {
        waiting.delete(path);
      }
    }

    ready = documents.filter(({ path }) => pending.get(path)?.size === 0);
  }

  const cyclic = documents.filter(({ path }) => pending.has(path));
  let ancestries = new Map(cyclic.map(({ path }) => [path, ownContext.ancestry] as const));
  const presentOf = (path: string): DocumentContext =>
    judged.get(path) ?? {
      ancestry: ancestries.get(path) ?? ownContext.ancestry,
      interaction: Option.none(),
    };
  for (let grown = cyclic.length > 0; grown;) {
    const next = new Map(
      cyclic.map(
        ({ path }) => [path, contextUnder(reachesUnder(path, presentOf)).ancestry] as const,
      ),
    );
    grown = cyclic.some(
      ({ path }) => (next.get(path)?.size ?? 0) > (ancestries.get(path)?.size ?? 0),
    );
    ancestries = next;
  }

  for (const { path } of cyclic) {
    const decided = (into.get(path) ?? []).flatMap(({ folded, from }) =>
      folded.nearestKind !== "document" || judged.has(from.path)
        ? [reachOf(folded, presentOf(from.path), from.path, path)]
        : [],
    );

    judged.set(path, {
      ancestry: ancestries.get(path) ?? ownContext.ancestry,
      interaction: contextUnder(decided).interaction,
    });
  }

  return read.map(({ listed, read: { assembledRoot, holdsSites } }) => {
    const placement: Placement = into.has(listed.path)
      ? "targeted"
      : assembledRoot || holdsSites
        ? "assembled"
        : "standalone";

    return { context: judged.get(listed.path) ?? ownContext, listed, placement };
  });
};
