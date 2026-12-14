/**
 * The types of `timeback-codemod.js` beside this file: STORE-DECLARE's composed TimeBack codemod
 * (one dependency-free ES module, built for the browser so it reaches no Node API), vendored from
 * its build and owned by qti-pie since 2026-12-11, its source being in no repository: edited in
 * place, its bytes pinned by `codemodSha256` in `timeback-repairs.ts`.
 * It is every STORE-DECLARE rule in the order its `compose.ts` composes them, each a pure,
 * synchronous function of an item's text that splices the original string. The rules whose path is
 * `content` are what TimeBack's store writes carry; each rule whose path is `shim` runs after every
 * content rule, and a converter now writes those too (`codemodShims`).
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
 * One rule: a pure, synchronous function of an item's text.
 */
export interface Rule {
  /**
   * The normative QTI 3.0.1 clause the rule's corrected form rests on.
   */
  readonly clause: string;
  /**
   * The rule's id, its class.
   */
  readonly id: string;
  /**
   * `content` where TimeBack's store writes carry it, `shim` where it is applied in memory only.
   */
  readonly path?: "content" | "shim";
  /**
   * The rule on an item's text.
   *
   * @param xml - The item's text.
   * @returns The rewritten text, or null where the item is outside the rule's class.
   */
  readonly apply: (xml: string) => string | null;
}

/**
 * Every rule, in the order STORE-DECLARE's `compose.ts` composes them. A rule declaring no path is
 * `content`, but `full-marks`, a shim.
 */
export declare const RULES: readonly Rule[];

/**
 * The rules `compose.ts` orders that the build did not find: none in a build that may be vendored.
 */
export declare const MISSING: readonly string[];

/**
 * The content rules alone, in order: the text TimeBack's store write of the item carries.
 *
 * @param xml - The item's text.
 * @returns The rewritten text and the rules that changed it, or null where no rule changed it.
 */
export declare const codemodContent: (xml: string) => Codemodded | null;

/**
 * The content rules, then the shims, in order: the text a converter writes.
 *
 * @param xml - The item's text.
 * @returns The rewritten text and the rules that changed it, or null where no rule changed it.
 */
export declare const codemodTimeBack: (xml: string) => Codemodded | null;
