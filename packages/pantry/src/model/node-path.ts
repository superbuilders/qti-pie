/**
 * Where a node sits in its document, as a refusal and the law oracle's breach name it: each step
 * from the document node down, a kind and its place among its siblings. Apart from the XDM model
 * (`#pantry/model/xdm.ts`), which an app that writes documents loads, since only a reader of a
 * refusal or a breach reads a path.
 *
 * @module
 */

/**
 * What a node's path in its document reads of each node: its kind, its place among its siblings,
 * its parent and its own position.
 */
export interface PathStep {
  readonly at: bigint;
  readonly kind: string;
  readonly parent: bigint;
  readonly start: bigint;
}

/**
 * Follow parent links up from a node: the node, then each parent in turn, ending after the first
 * node at start 0, the document node. The walk stops before a node it has already met, so a cycle
 * of parent links, which the tree's laws refuse, ends rather than growing without bound.
 *
 * @param byStart - The document's nodes, by position.
 * @param start - The node to start at, none for no chain.
 * @param met - The positions the walk is not to enter again.
 * @returns The chain, nearest first.
 */
export const nodeChainOf = <Link extends PathStep>(
  byStart: ReadonlyMap<bigint, Link>,
  start: Link | undefined,
  met: ReadonlySet<bigint>,
): readonly Link[] => {
  const chain: Link[] = [];
  const seen = new Set(met);
  let at = start;
  while (at !== undefined && !seen.has(at.start)) {
    seen.add(at.start);
    chain.push(at);
    at = at.start > 0n ? byStart.get(at.parent) : undefined;
  }

  return chain;
};

/**
 * Write where a node sits in its document: each step from the document node down, as `kind[at]`,
 * the path a refusal and the law oracle's breach name a node by.
 *
 * @param byStart - The document's nodes, by position.
 * @param start - The node's position.
 * @returns The path, `/` for the document node; on a cycle of parent links, the steps up to the
 *   first node met twice.
 */
export const nodePathOf = (byStart: ReadonlyMap<bigint, PathStep>, start: bigint): string =>
  `/${nodeChainOf(byStart, byStart.get(start), new Set())
    .filter((at) => at.start > 0n)
    .map((at) => `${at.kind}[${String(at.at)}]`)
    .toReversed()
    .join("/")}`;
