/**
 * Fallback `value-literal`, one of the dated TimeBack fallbacks (docs/spec-readings.md, reading
 * `dated-timeback-fallbacks`), applied by `#processing/alpha/timeback.ts` alone and removed with
 * them: a `qti-value` written where response processing takes an expression reads as the
 * `qti-base-value` it spells. QTI 3.0.1 has no `qti-value` expression (§5.113's expression group
 * names `qti-base-value`); TimeBack's old service read one as `qti-base-value` (beyond-qti-2
 * 0f3d7b96, `expressions/built-in.ts:31-32`, both bound to `baseValue`), its `base-type` required
 * (`baseValue` refuses one without it, which is left as written and refused here too). Inside
 * `qti-response-processing` no element holds a value list, so every `qti-value` there stands where
 * an expression stands.
 *
 * @module
 */
import { qtiNamespace } from "#processing/xml.ts";
import type { XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * Whether an element is a QTI element of a local name.
 *
 * @param element - The element.
 * @param local - The local name.
 * @returns Whether it is.
 */
const isQti = (element: XmlElement, local: string): boolean =>
  element.namespace === qtiNamespace && element.local === local;

/**
 * A response processing's tree, each `qti-value` that writes a `base-type` read as
 * `qti-base-value`.
 *
 * @param element - An element inside the response processing.
 * @returns It, its literals read; the element itself where it holds none.
 */
const literalsRead = (element: XmlElement): XmlElement => {
  const children = element.children.map((child): XmlNode =>
    child.kind === "element" ? literalsRead(child) : child,
  );
  const literal =
    isQti(element, "qti-value") &&
    element.attributes.some((each) => each.namespace === "" && each.local === "base-type");

  const same = !literal && children.every((child, at) => child === element.children[at]);

  return same
    ? element
    : { ...element, children, local: literal ? "qti-base-value" : element.local };
};

/**
 * An item whose response processing writes `qti-value` where an expression stands, each read as
 * the `qti-base-value` it spells; any other item as it is.
 *
 * @param root - The item.
 * @returns The item.
 */
export const valueLiterals = (root: XmlElement): XmlElement => ({
  ...root,
  children: root.children.map((child): XmlNode =>
    child.kind === "element" && isQti(child, "qti-response-processing")
      ? literalsRead(child)
      : child,
  ),
});
