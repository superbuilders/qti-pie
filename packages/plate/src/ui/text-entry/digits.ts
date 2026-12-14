/**
 * A drill's box: a Text Entry whose author marked it with plate's presentation class
 * {@link digitsClass}, which takes digits alone and asks the device for its number keyboard. The
 * interaction stays a standard `qti-text-entry-interaction`, its response a text as any box's, and
 * no `pattern-mask` or other attribute of QTI's is read for it: the class changes how plate takes
 * what is typed, never what the response is.
 *
 * AlphaTest's player took digits alone in a drill's box (mastery-track-player 941a86a,
 * `FluencyInteraction.tsx` lines 1326–1327, 1403–1404 and 1563), and plate keeps what it kept: each
 * of the ASCII digits 0 to 9, in the order typed, a keystroke of any other character refused, the
 * keyboard's and a keypad's alike (`digitsEntry` in `#plate/model/typed-text.ts`), and the box's
 * keypad holds the digits alone (`keypadOf` in `#plate/ui/text-entry/keypad.ts`).
 *
 * One fate differs from AlphaTest's, counted once: AlphaTest cut a drill's text at the length of
 * the right answer (lines 1330–1332, 1407–1409 and 1564–1566); plate's redacted item never holds
 * the answer, and a cut at its length would tell the child how long it is, so plate cuts nothing,
 * as it limits no Text Entry by its `expected-length` (edullm-bd's ruling, 2026-11-22).
 *
 * The module is imported by the server shell and by client modules.
 *
 * @module
 */

/**
 * The class an author writes on a `qti-text-entry-interaction` for plate to take digits alone in
 * its box. It is in plate's own vocabulary, `plate-*`, as every name plate gives its parts is, not
 * `qti-*`, the prefix of 1EdTech's shared vocabulary.
 */
export const digitsClass = "plate-digits";
