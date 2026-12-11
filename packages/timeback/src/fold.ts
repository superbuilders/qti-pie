/**
 * The one case folding of a list's search: a text lowered by Unicode's full lowercase mapping,
 * independent of any locale (`String.prototype.toLowerCase`), the fold of TimeBack's
 * `lower(… COLLATE "en_US.utf8")` its lists searched under. Its writers fold each version's title
 * and each key's identifier with it, and a list folds its search term with it, so
 * both sides of a search are folded by this one function, by construction: grizzle folds only
 * ASCII (`Text.lowerAscii`), so the database stores the folds and never computes one. A fold is in
 * NFC, normalized before the lowering and after it, so canonically equivalent texts fold alike
 * and every fold is a text the store holds (grizzle refuses a stored text in no NFC), where a
 * title itself need not be one.
 *
 * @module
 */

/**
 * A text folded for a list's search.
 *
 * @param text - The text.
 * @returns Its fold.
 */
export const folded = (text: string): string =>
  text.normalize("NFC").toLowerCase().normalize("NFC");

/**
 * The byte at and above which a title's order key escapes a byte: `~`, which sorts above every
 * byte the key keeps as itself.
 */
const escapeFrom = 0x7e;

/**
 * A title's order key: its UTF-8 bytes, as its writer sent them, as ASCII text, each byte below
 * `~` itself and each other byte `~` and its two halves as characters of 0x40 to 0x4F. Each byte's
 * code sorts as the byte does and no code is a prefix of another's, so two keys compare as their
 * titles' bytes do, TimeBack's `title COLLATE "C"` order, a prefix first, whatever the bytes hold;
 * and the key is ASCII, a text in NFC, which every stored text must be and a title need not be. A
 * title of ASCII alone is its own key.
 *
 * @param title - The title's bytes.
 * @returns Its order key.
 */
export const titleOrderOf = (title: Uint8Array): string =>
  Array.from(title, (byte) =>
    byte < escapeFrom
      ? String.fromCharCode(byte)
      : `~${String.fromCharCode(0x40 + (byte >> 4), 0x40 + (byte & 0x0f))}`,
  ).join("");
