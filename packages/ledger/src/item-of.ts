/**
 * An item of a sitting as every row of its item session names it: its own package and its
 * document, `(package, path)` (SV-KEY-01). A test's member is in the test's package or, through a
 * `qti-package:` item ref, in another (spec reading `package-item-ref`), so two members of one test
 * may share a document in two packages, and nothing names a member by its document alone.
 *
 * @module
 */

/**
 * An item session's item within its sitting, its own package and its document.
 */
export interface ItemOf {
  readonly package: string;
  readonly path: string;
}

/**
 * Whether two rows name one item.
 *
 * @param a - A row of an item.
 * @param b - Another.
 * @returns Whether their packages and documents are equal.
 */
export const sameItem = (a: ItemOf, b: ItemOf): boolean =>
  a.package === b.package && a.path === b.path;

/**
 * An item's key in a map or set of a sitting's items: its package and document, joined by a NUL,
 * which neither holds.
 *
 * @param item - A row of an item.
 * @returns Its key.
 */
export const itemKeyOf = (item: ItemOf): string => `${item.package}\u0000${item.path}`;
