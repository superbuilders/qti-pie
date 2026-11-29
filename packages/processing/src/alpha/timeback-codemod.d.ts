/**
 * The types of `timeback-codemod.js` beside this file: STORE-DECLARE's composed TimeBack codemod,
 * vendored byte for byte as its build emits it (one dependency-free ES module, built for the
 * browser so it reaches no Node API), its bytes pinned by {@link codemodSha256} in
 * `timeback-xml.ts`. It is every STORE-DECLARE rule in the order its `compose.ts` composes them,
 * each a pure, synchronous function of an item's text that splices the original string. The rules
 * whose path is `content` are what TimeBack's store writes carry; the rules whose path is `shim`
 * (full marks) are applied in memory only, after every content rule.
 *
 * @module
 */

/**
 * An item's text after the rules, and the rules that changed it, in the order applied.
 */
export interface Codemodded {
  /**
   * The rules that changed the text, by id, in the order applied.
   */
  readonly fired: readonly string[];
  /**
   * The text after every rule.
   */
  readonly xml: string;
}

/**
 * Every rule's id, in the order the codemod applies them.
 */
export declare const ORDER: readonly string[];

/**
 * The ids of the rules whose path is `content`: what TimeBack's store writes carry.
 */
export declare const CONTENT: readonly string[];

/**
 * The ids of the rules whose path is `shim`: applied in memory, never written.
 */
export declare const SHIMS: readonly string[];

/**
 * The content rules alone, in order: the text TimeBack's store write of the item carries.
 *
 * @param xml - The item's text.
 * @returns The rewritten text and the rules that changed it, or null where no rule changed it.
 */
export declare const codemodContent: (xml: string) => Codemodded | null;

/**
 * The content rules, then the shims, in order: the text TimeBack's entry reads.
 *
 * @param xml - The item's text.
 * @returns The rewritten text and the rules that changed it, or null where no rule changed it.
 */
export declare const codemodTimeBack: (xml: string) => Codemodded | null;
