/**
 * `@qti-pie/processing/alpha/timeback.ts`: TimeBack's QTI service's entry point. beyond-qti-2
 * compiles every item it grades here, and nothing else does: AlphaTest compiles through the core's
 * `compileItem`, so nothing below reaches its path.
 *
 * {@link compileTimeBackItem} compiles an item as the core compiles it, after the dated TimeBack
 * fallbacks (docs/spec-readings.md, reading `dated-timeback-fallbacks`): readings of what
 * TimeBack's store holds that the old service tolerated and QTI 3.0.1 does not say, each applied in
 * memory to the item's tree, the stored item never written. They stand until
 * {@link removeLegacyMaximumBy}, when a test fails until they are removed and the store's content is
 * fixed in their place. The core stays strictly QTI 3.0.1: every fallback lives in this module.
 *
 * Each is a pure function of the tree, so a host caches the compiled item by its document's
 * identifier, version and digest, one compile per item version.
 *
 * @module
 */
import { inferredMaximum } from "#processing/alpha/legacy-maximum.ts";
import { compileItem } from "#processing/entries.ts";
import type { Digest } from "#processing/graded.ts";
import type { Checked, RefusalCode } from "#processing/operators/operator.ts";
import type { CompiledItem } from "#processing/program.ts";
import { qtiChildren, qtiNamespace } from "#processing/xml.ts";
import type { XmlAttribute, XmlElement, XmlNode } from "#processing/xml.ts";

export {
  algebraicallyEquivalent,
  algebraicEquivalenceClass,
} from "#processing/alpha/operators/algebraic-equivalence.ts";

export type { GraderReply } from "#processing/alpha/operators/grader-replies.ts";

export { externalApiReply, frqGraderReply } from "#processing/alpha/operators/grader-replies.ts";

export {
  asyncScoreClass,
  frqGraderScoreClass,
} from "#processing/alpha/operators/outside-graders.ts";

/**
 * The day the dated TimeBack fallbacks must be gone (Bjorn, 2026-11-29: two weeks, the constant
 * REMOVE_LEGACY_MAXIMUM_BY). No test of this package reads the clock (the toolchain's
 * `no-wall-clock-verdict`, and the gate keeps a verdict by its inputs), so the host's own suite,
 * which runs on its every build, holds the service to it with {@link legacyFallbacksExpired}.
 */
export const removeLegacyMaximumBy = "2026-12-13";

/**
 * Whether the dated fallbacks are past their day: true from {@link removeLegacyMaximumBy} on, when
 * every fallback of this module must be gone. The instant is the caller's argument, so a host's
 * suite reads it from its clock and fails once this is true.
 *
 * @param today - The day, as `YYYY-MM-DD` in UTC.
 * @returns Whether they are past it.
 */
export const legacyFallbacksExpired = (today: string): boolean => today >= removeLegacyMaximumBy;

/**
 * ExternalApiScore's class, which its items write beside its URL.
 */
const externalApiScoreClass = "com.alpha-1edtech.ExternalApiScore";

/**
 * The classes of the operators whose value a web service computes.
 */
const outsideClasses: ReadonlySet<string> = new Set([
  externalApiScoreClass,
  "com.alpha-1edtech.FRQGraderScore",
  "com.alpha-1edtech.AsyncScore",
]);

/**
 * The value of an element's attribute in no namespace.
 *
 * @param element - The element.
 * @param name - The attribute's name.
 * @returns Its value, as written.
 */
const attribute = (element: XmlElement, name: string): string | undefined =>
  element.attributes.find((each) => each.namespace === "" && each.local === name)?.value;

/**
 * An element with an attribute in no namespace set: its value replaced where it writes one, else
 * added after its others.
 *
 * @param element - The element.
 * @param name - The attribute's name.
 * @param value - Its value.
 * @returns The element.
 */
const withAttribute = (element: XmlElement, name: string, value: string): XmlElement => {
  const set: XmlAttribute = { local: name, namespace: "", value };
  const at = element.attributes.findIndex((each) => each.namespace === "" && each.local === name);

  return {
    ...element,
    attributes: at === -1 ? [...element.attributes, set] : element.attributes.with(at, set),
  };
};

/**
 * A tree with every element a function maps mapped, children first.
 *
 * @param element - The tree's root.
 * @param map - The function: the element, its children mapped, or the element as it is.
 * @returns The tree.
 */
const mapped = (element: XmlElement, map: (element: XmlElement) => XmlElement): XmlElement =>
  map({
    ...element,
    children: element.children.map((child): XmlNode =>
      child.kind === "element" ? mapped(child, map) : child,
    ),
  });

/**
 * Whether an element is a QTI `qti-custom-operator` of one of some classes.
 *
 * @param element - The element.
 * @param classes - The classes.
 * @returns Whether it is.
 */
const isOperatorOf = (element: XmlElement, classes: ReadonlySet<string>): boolean =>
  element.namespace === qtiNamespace &&
  element.local === "qti-custom-operator" &&
  classes.has(attribute(element, "class") ?? "");

/**
 * Whether a tree holds an element a test passes.
 *
 * @param element - The tree's root.
 * @param test - The test.
 * @returns Whether it does.
 */
const holds = (element: XmlElement, test: (element: XmlElement) => boolean): boolean =>
  test(element) || element.children.some((child) => child.kind === "element" && holds(child, test));

/**
 * Fallback `outside-grader-operands`: an ExternalApiScore's operands are dropped. Its items write
 * the grader's prompt as an operand for the grader to read in the item's XML, which the host posts
 * it; the old service never evaluated them (custom-operator.ts:52-61, `graderOperands`, reads the
 * operator's parent and item, never its children), and the family's operators take no operands.
 *
 * @param root - The item.
 * @returns The item, its ExternalApiScore operators without operands.
 */
const outsideGraderOperands = (root: XmlElement): XmlElement =>
  mapped(root, (element) =>
    isOperatorOf(element, new Set([externalApiScoreClass]))
      ? { ...element, children: [] }
      : element,
  );

/**
 * A single numeric declaration's default as a number: its one `qti-value`'s.
 *
 * @param declaration - The declaration.
 * @returns The number, where it writes one.
 */
const declaredNumber = (declaration: XmlElement): number | undefined => {
  const [value] = qtiChildren(declaration)
    .filter((child) => child.local === "qti-default-value")
    .flatMap((written) => qtiChildren(written));
  const text = value?.children.map((node) => (node.kind === "text" ? node.value : "")).join("");
  const number = text === undefined || text.trim() === "" ? Number.NaN : Number(text);

  return Number.isFinite(number) ? number : undefined;
};

/**
 * The full marks an item declares no `normal-maximum` for, as the old service read them where the
 * item gives them (process.ts:317-385, `summarize` and `fullMarks`): MAXSCORE's declared default,
 * where it is above 0; else 1, where an outside grader scores the item (the old service let the
 * grader's own verdict stand; its score is read against 1, the scale of the graders TimeBack's
 * items name).
 *
 * @param root - The item.
 * @returns The full marks, where the item gives them.
 */
const legacyFullMarks = (root: XmlElement): number | undefined => {
  const maxscore = qtiChildren(root).find(
    (child) =>
      child.local === "qti-outcome-declaration" && attribute(child, "identifier") === "MAXSCORE",
  );
  const declared = maxscore === undefined ? undefined : declaredNumber(maxscore);
  if (declared !== undefined && declared > 0) {
    return declared;
  }

  return holds(root, (element) => isOperatorOf(element, outsideClasses)) ? 1 : undefined;
};

/**
 * Whether SCORE declares a usable `normal-maximum`: a number above 0.
 *
 * @param score - SCORE's declaration.
 * @returns Whether it does.
 */
const declaresMaximum = (score: XmlElement): boolean => {
  const written = attribute(score, "normal-maximum")?.trim();
  const value = written === undefined || written === "" ? Number.NaN : Number(written);

  return Number.isFinite(value) && value > 0;
};

/**
 * Fallback `legacy-maximum`: SCORE's `normal-maximum` declared where the item declares none usable,
 * as the old service read its full marks: {@link legacyFullMarks}'s where the item gives them
 * (MAXSCORE's default, an outside grader's scale), else the ceiling RULE-FULL-MARKS's analysis
 * infers from the program (`#processing/alpha/legacy-maximum.ts`), so the core's scoring law, which
 * reads declarations alone, gives the credit the old service gave.
 *
 * @param root - The item.
 * @returns The item, SCORE's full marks declared where it declared none and they can be read.
 */
const legacyMaximum = (root: XmlElement): XmlElement => {
  const score = qtiChildren(root).find(
    (child) =>
      child.local === "qti-outcome-declaration" && attribute(child, "identifier") === "SCORE",
  );
  if (score !== undefined && declaresMaximum(score)) {
    return root;
  }

  const fullMarks = legacyFullMarks(root);
  if (score !== undefined && fullMarks !== undefined) {
    return {
      ...root,
      children: root.children.map((child) =>
        child === score ? withAttribute(score, "normal-maximum", String(fullMarks)) : child,
      ),
    };
  }

  return inferredMaximum(root) ?? root;
};

/**
 * Every dated TimeBack fallback, in the order applied.
 */
const fallbacks: readonly ((root: XmlElement) => XmlElement)[] = [
  outsideGraderOperands,
  legacyMaximum,
];

/**
 * An item's tree after every dated fallback.
 *
 * @param root - The item's `qti-assessment-item`, as the store holds it.
 * @returns The tree the core compiles.
 */
export const timeBackTree = (root: XmlElement): XmlElement => {
  let tree = root;
  for (const fallback of fallbacks) {
    tree = fallback(tree);
  }

  return tree;
};

/**
 * Compile an item TimeBack's service grades: the core's compile, after the dated fallbacks.
 *
 * @param root - The item's `qti-assessment-item`, as the store holds it.
 * @param digest - The stored document's digest.
 * @returns The compiled item, or the first refusal.
 */
export const compileTimeBackItem = (root: XmlElement, digest: Digest): Checked<CompiledItem> =>
  compileItem(timeBackTree(root), digest);

/**
 * The HTTP status the service answers a refused item with: 501 where the item is valid QTI the
 * package does not grade (an operator its registry lists none of, a template it does not hold or
 * would fetch), as the old service's `UnsupportedQti`; 422 for every other refusal, the item's own
 * fault, as its `UngradableItem`.
 *
 * @param code - The refusal's code.
 * @returns The status.
 */
export const refusalStatus = (code: RefusalCode): 422 | 501 =>
  code === "unknown-operator" || code === "unknown-template" || code === "template-location"
    ? 501
    : 422;
