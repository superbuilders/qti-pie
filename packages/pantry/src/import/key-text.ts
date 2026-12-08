/**
 * The text of a row's key in a keyed set, which every input of the uploader login's `insertWrite`
 * ChangeSet is keyed by (`#pantry/import/write.ts`), and which the overlay builders and the
 * package's own rows key theirs by alike.
 */
import * as g from "@bjornpagen/grizzle";

/**
 * The text of a row's key in a keyed set: its key's values, in key order, each as its text, as one
 * JSON array, so two keys are one text exactly when their values are equal, whatever text a path
 * holds. A row of a document leads with its place (`Place` of `#pantry/import/write.ts`), its
 * package's name and then its path.
 *
 * @param values - The key's values, in the relation's key order.
 * @returns The text.
 */
export const keyTextOf = (...values: readonly (bigint | boolean | string)[]): string =>
  JSON.stringify(values.map(String));

/**
 * The SHA-256 of a text's UTF-8, as `Crypto.sha256` of the text computes it in PostgreSQL: the
 * digest a row the import writes keys an unbounded text by, where its key cannot hold the text.
 *
 * @param text - The text.
 * @returns Its digest.
 */
export const textDigestOf = (text: string): g.Sha256 =>
  g.Sha256.ofBytes(new TextEncoder().encode(text));
