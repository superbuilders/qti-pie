/**
 * A node's own characters as `Node.chars` holds them, read from a document's rows: the one
 * implementation the import writes `Node.chars` by and the element tree a grader compiles reads its
 * text by, so the text the database folds into an element's string value and the text the grader
 * scores are one. Apart from the XDM model (`#pantry/model/xdm.ts`), which an app that writes
 * documents loads and which writes no `Node.chars`.
 *
 * @module
 */
import type { CharacterRow, EntityRefRow } from "#pantry/model/xdm.ts";

/**
 * An entity reference's characters as `Node.chars` holds them, the reference as written, `&name;`
 * (XML 1.0, EntityRef): what the string value the database judges reads of an unexpanded
 * reference, and what the element tree a grader compiles holds in its place.
 *
 * @param name - The entity's name.
 * @returns The reference.
 * @see {@link https://www.w3.org/TR/xml/#NT-EntityRef | XML 1.0, EntityRef}
 */
export const entityRefCharacters = (name: string): string => `&${name};`;

/**
 * Read the characters of every node of a document's rows that holds some, by its position, as
 * `Node.chars` holds them: a text or whitespace node's own, and an entity reference's
 * {@link entityRefCharacters}. Every other node holds none. The import writes `Node.chars` from it,
 * and the element tree a grader compiles reads each character node's text from it, so the text the
 * database folds into an element's string value and the text the grader scores are one.
 *
 * @param rows - The document's character rows.
 * @returns Each such node's characters.
 */
export const nodeCharactersOf = (rows: {
  readonly entityRefs: readonly EntityRefRow[];
  readonly texts: readonly CharacterRow[];
  readonly whitespace: readonly CharacterRow[];
}): ReadonlyMap<bigint, string> =>
  new Map([
    ...[...rows.texts, ...rows.whitespace].map(({ start, value }) => [start, value] as const),
    ...rows.entityRefs.map(({ name, start }) => [start, entityRefCharacters(name)] as const),
  ]);
