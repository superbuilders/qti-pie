/**
 * `@qti-pie/processing/alpha/timeback-repairs.ts`: the TimeBack fallbacks (docs/spec-readings.md,
 * reading `census-retired-timeback-fallbacks`) as repairs a converter writes into the content, each
 * by its census id, so the converter records exactly which ones changed an item. Two kinds, applied
 * in the order TimeBack's entry (`#processing/alpha/timeback.ts`) applies them, since each was
 * written against the output of those before it:
 *
 * - STORE-DECLARE's text rules (`RULES`): {@link codemodContent} applies the `content` rules,
 *   {@link codemodTimeBack} those and then the `shim` rules, each giving the text and the ids of
 *   the rules that changed it.
 * - The tree's fallbacks ({@link treeFallbacks}), on the tree read from that text:
 *   {@link repairedTree} applies those a converter chooses, in their array's order, and names the
 *   ones that changed it. Each one's `apply` returns its argument itself where it changes nothing,
 *   so a fallback changed an item exactly where its result is another object.
 *
 * The typed readings among the tree's fallbacks (`text-entry-normalise`,
 * `string-number-comparison`, `typed-number-reading`) write the operators `normalize-text`,
 * `read-number` and `read-integer` into the content; their functions ({@link normalizeText},
 * {@link readNumber}, {@link readInteger}) are exported here too, the very ones the registry
 * entries call, for a converter that reads a text as the content will.
 *
 * Writing a repaired tree back as text needs a reader and writer of XML that keeps what this
 * package's `XmlElement` drops (comments, prefixes, the prolog); processing reads no text, so that
 * route lives with crust's reader and writer, in `@qti-pie/plate/alpha/timeback-repairs`.
 *
 * @module
 */
import { treeFallbacks } from "#processing/alpha/timeback/stored-tree.ts";
import type { TreeFallbackId } from "#processing/alpha/timeback/stored-tree.ts";
import type { XmlElement } from "#processing/xml.ts";

export { codemodContent, codemodTimeBack, RULES } from "#processing/alpha/timeback-codemod.js";
export type { Codemodded, Rule } from "#processing/alpha/timeback-codemod.js";
export { codemodSha256 } from "#processing/alpha/timeback-xml.ts";
export { treeFallbacks } from "#processing/alpha/timeback/stored-tree.ts";
export { normalizeText } from "#processing/alpha/operators/normalize-text.ts";
export { readInteger, readNumber } from "#processing/alpha/operators/read-number.ts";
export { stringNumberComparison } from "#processing/alpha/timeback/string-number.ts";
export { textEntryNormalise } from "#processing/alpha/timeback/text-entry.ts";
export { typedNumberReading } from "#processing/alpha/timeback/typed-number.ts";
export type { TreeFallback, TreeFallbackId } from "#processing/alpha/timeback/stored-tree.ts";
export type { FallbackId } from "#processing/alpha/timeback/census.ts";
export { qtiNamespace } from "#processing/xml.ts";
export type { XmlAttribute, XmlElement, XmlNode, XmlText } from "#processing/xml.ts";

/**
 * A tree after the fallbacks a converter chose, and the ones that changed it.
 */
export interface RepairedTree {
  /**
   * The ids of the fallbacks that changed the tree, in the order applied.
   */
  readonly fired: readonly TreeFallbackId[];
  /**
   * The tree after every chosen fallback; the tree given, the same object, where none changed it.
   */
  readonly root: XmlElement;
}

/**
 * An item's tree after the tree's fallbacks a converter chose, each applied once, in
 * {@link treeFallbacks}' order whatever order the choice lists them in, to the previous one's
 * output. The tree is read from the item's text after STORE-DECLARE's rules, as TimeBack's entry
 * reads it.
 *
 * @param root - The item's tree.
 * @param chosen - The ids of the fallbacks to apply; an id that names none of them is refused by
 *   the type.
 * @returns The tree, and the fallbacks that changed it.
 */
export const repairedTree = (
  root: XmlElement,
  chosen: ReadonlySet<TreeFallbackId>,
): RepairedTree => {
  let tree = root;
  const fired: TreeFallbackId[] = [];
  for (const { apply, id } of treeFallbacks) {
    if (!chosen.has(id)) {
      continue;
    }

    const next = apply(tree);
    if (next !== tree) {
      fired.push(id);
      tree = next;
    }
  }

  return { fired, root: tree };
};
