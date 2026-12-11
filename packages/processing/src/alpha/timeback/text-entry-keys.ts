/**
 * TimeBack fallback `text-entry-keys` (docs/spec-readings.md, reading
 * `census-retired-timeback-fallbacks`; DR-F1's key side, DEV-RULINGS §1): the keys a text-entry's
 * text is compared with are read as that text is. The old service normalised BOTH operands of a
 * comparison (`normalize-text.ts:18-40`, `:85-110`, at qti-match, string-match, member, contains,
 * delete and the mapping, `comparison.ts`, `containers.ts`, `assessment-item.ts:600-635`);
 * TimeBack's binding reads the posted text through {@link textEntryNormal} (`timeBackResponses`),
 * so a key the store writes with that leniency's slack (`(8 * 1) + (3 * 0.1)`, a line break inside
 * a two-line answer, a typographic minus) is read through the same function here, and a child who
 * types the key as written is right, as before.
 *
 * For each string response a text-entry or extended-text interaction binds (the responses the
 * binding normalises, and only those):
 *
 * - Each `qti-value` of its `qti-correct-response`, and each `map-key` of its `qti-mapping`, is
 *   {@link textEntryNormal} of itself. Where two map keys then read as one lookup key of the old
 *   service's (`assessment-item.ts:600-635`: a case-sensitive map by key, a case-insensitive one by
 *   folded key, each keeping the last entry, the case-sensitive one asked first), the entries are
 *   laid out in that order, since the core takes the first entry that matches.
 * - Each string `qti-base-value` written beside a `qti-variable` or `qti-correct` naming it, as an
 *   operand of `qti-match`, `qti-string-match`, `qti-member`, `qti-contains` or `qti-delete` (or a
 *   member of a `qti-multiple` or `qti-ordered` operand there), is {@link textEntryNormal} of
 *   itself. A substring's literal (`qti-substring`, `qti-string-match substring="true"`) is left as
 *   written: the old service never read arithmetic spelling there, and a literal made tighter would
 *   no longer occur in an answer typed with spaces.
 *
 * Where the old service read no arithmetic spelling (the mapping, member, contains, delete), the
 * binding already reads the posted text so; reading the key alike only lets an answer typed with
 * different spacing around a sign match, never stops one matching.
 *
 * A key that normalises to nothing (white space alone) is left as written: no posted text binds
 * to the empty text, and the core refuses an empty map key.
 *
 * @module
 */
import { regex } from "arkregex";
import { textEntryNormal } from "#processing/alpha/operators/normalize-text.ts";
import { mapped, withChildren } from "#processing/alpha/timeback/tree.ts";
import { attributeOf, qtiChildren, qtiNamespace, textOf } from "#processing/xml.ts";
import type { XmlAttribute, XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * The interactions whose string responses the binding normalises.
 */
const typedInteractions: ReadonlySet<string> = new Set([
  "qti-extended-text-interaction",
  "qti-text-entry-interaction",
]);

/**
 * The operators whose literal operands are read as the response they are compared with.
 */
const comparisons: ReadonlySet<string> = new Set([
  "qti-contains",
  "qti-delete",
  "qti-match",
  "qti-member",
  "qti-string-match",
]);

/**
 * A map entry's name.
 */
const mapEntry: ReadonlySet<string> = new Set(["qti-map-entry"]);

/**
 * A literal's name.
 */
const baseValue: ReadonlySet<string> = new Set(["qti-base-value"]);

/**
 * A correct response's value's name.
 */
const correctValue: ReadonlySet<string> = new Set(["qti-value"]);

/**
 * The operands that read a response.
 */
const responseReads: ReadonlySet<string> = new Set(["qti-correct", "qti-variable"]);

/**
 * A run of XML white space.
 */
const xmlWhiteRun = regex("[\\t\\n\\r ]+", "g");

/**
 * The containers a literal operand is written in.
 */
const literalContainers: ReadonlySet<string> = new Set(["qti-multiple", "qti-ordered"]);

/**
 * Every element of a tree, in document order.
 *
 * @param element - The tree's root.
 * @returns Its elements.
 */
const elementsOf = (element: XmlElement): readonly XmlElement[] => [
  element,
  ...element.children.flatMap((child) => (child.kind === "element" ? elementsOf(child) : [])),
];

/**
 * Whether an element is QTI's, of a name.
 *
 * @param element - The element.
 * @param names - The names.
 * @returns Whether it is.
 */
const isQti = (element: XmlElement, names: ReadonlySet<string>): boolean =>
  element.namespace === qtiNamespace && names.has(element.local);

/**
 * A text as the binding reads a text-entry's, or `undefined` where it reads as nothing.
 *
 * @param text - The text as written.
 * @returns It, read.
 */
export const keyOf = (text: string): string | undefined => {
  const read = textEntryNormal(text);

  return read === "" ? undefined : read;
};

/**
 * An element whose character data is a text read as a text-entry's: its text children replaced by
 * one, where it holds text and that text reads as something else.
 *
 * @param element - The element.
 * @returns It, read.
 */
const withReadText = (element: XmlElement): XmlElement => {
  const written = textOf(element);
  const read = keyOf(written);
  const holdsElements = element.children.some((child) => child.kind === "element");

  return read === undefined || read === written || holdsElements
    ? element
    : { ...element, children: [{ kind: "text", value: read }] };
};

/**
 * An attribute set to a value.
 *
 * @param element - The element.
 * @param name - The attribute's local name, in no namespace.
 * @param value - Its value.
 * @returns The element.
 */
const withAttribute = (element: XmlElement, name: string, value: string): XmlElement =>
  attributeOf(element, name) === value
    ? element
    : {
        ...element,
        attributes: element.attributes.map((each): XmlAttribute =>
          each.namespace === "" && each.local === name ? { ...each, value } : each,
        ),
      };

/**
 * Whether an `xs:boolean` is true: `true` or `1` once collapsed.
 *
 * @param value - The value as written.
 * @returns Whether it is.
 */
const writesTrue = (value: string | undefined): boolean => {
  const collapsed = value?.replace(xmlWhiteRun, " ").trim();

  return collapsed === "true" || collapsed === "1";
};

/**
 * Whether an `xs:boolean` is false as the old service read it: `false` or `0` once collapsed.
 *
 * @param value - The value as written.
 * @returns Whether it is.
 */
const writesFalse = (value: string | undefined): boolean => {
  const collapsed = value?.replace(xmlWhiteRun, " ").trim();

  return collapsed === "false" || collapsed === "0";
};

/**
 * Text with case ignored as the old service read a case-insensitive map key (`caseFold`,
 * `normalize-text.ts`): lower-cased, upper-cased and lower-cased again, the final sigma as σ.
 *
 * @param text - The text.
 * @returns It, folded.
 */
const caseFold = (text: string): string =>
  text.toLowerCase().toUpperCase().toLowerCase().replaceAll("ς", "σ");

/**
 * The key a map entry's lookup reads it by in the old service (`assessment-item.ts:600-635`): its
 * key in the case-sensitive map, or its folded key in the case-insensitive one.
 *
 * @param entry - The `qti-map-entry`.
 * @returns Its lookup key.
 */
const lookupKey = (entry: XmlElement): string => {
  const key = attributeOf(entry, "map-key") ?? "";

  return writesFalse(attributeOf(entry, "case-sensitive"))
    ? `folded ${caseFold(key)}`
    : `exact ${key}`;
};

/**
 * Whether a node is a `qti-map-entry`.
 *
 * @param node - The node.
 * @returns Whether it is.
 */
const isEntry = (node: XmlNode): node is XmlElement =>
  node.kind === "element" && isQti(node, mapEntry);

/**
 * A mapping with its keys read as a text-entry's. Where two keys then read as one lookup key, the
 * entries are laid out as the old service looked them up, so the core, which takes the first entry
 * that matches, finds what it found: every case-sensitive entry before every case-insensitive one,
 * and of entries sharing a lookup key the last alone. A mapping whose read keys collide nowhere
 * keeps its order.
 *
 * @param mapping - The `qti-mapping`.
 * @returns It, read.
 */
const readMapping = (mapping: XmlElement): XmlElement => {
  const read = mapping.children.map((child): XmlNode => {
    if (!isEntry(child)) {
      return child;
    }

    const key = keyOf(attributeOf(child, "map-key") ?? "");

    return key === undefined ? child : withAttribute(child, "map-key", key);
  });
  const entries = read.filter(isEntry);
  const last = new Map(entries.map((entry) => [lookupKey(entry), entry]));
  if (last.size === entries.length) {
    return withChildren(mapping, read);
  }

  const kept = new Set(last.values());
  const exact = entries.filter(
    (entry) => kept.has(entry) && !writesFalse(attributeOf(entry, "case-sensitive")),
  );
  const folded = entries.filter(
    (entry) => kept.has(entry) && writesFalse(attributeOf(entry, "case-sensitive")),
  );

  return {
    ...mapping,
    children: [...read.filter((child) => !isEntry(child)), ...exact, ...folded],
  };
};

/**
 * A response declaration with its mapping, and where asked its correct response, read as a
 * text-entry's.
 *
 * @param declaration - The declaration.
 * @param correct - Whether its correct response is read too.
 * @returns It, read.
 */
const readDeclaration = (declaration: XmlElement, correct: boolean): XmlElement =>
  withChildren(
    declaration,
    declaration.children.map((child): XmlNode => {
      if (child.kind !== "element" || child.namespace !== qtiNamespace) {
        return child;
      }

      if (child.local === "qti-correct-response") {
        return correct
          ? withChildren(
              child,
              child.children.map((value): XmlNode =>
                value.kind === "element" && isQti(value, correctValue)
                  ? withReadText(value)
                  : value,
              ),
            )
          : child;
      }

      return child.local === "qti-mapping" ? readMapping(child) : child;
    }),
  );

/**
 * Whether an operand reads one of some responses: a `qti-variable` or `qti-correct` naming it.
 *
 * @param operand - The operand.
 * @param responses - The responses.
 * @returns Whether it does.
 */
const readsResponse = (operand: XmlElement, responses: ReadonlySet<string>): boolean =>
  isQti(operand, responseReads) && responses.has(attributeOf(operand, "identifier") ?? "");

/**
 * A string `qti-base-value` read as a text-entry's; any other operand as it is, a literal
 * container's string members read.
 *
 * @param operand - The operand.
 * @returns It, read.
 */
const readLiteral = (operand: XmlElement): XmlElement => {
  if (isQti(operand, baseValue)) {
    return attributeOf(operand, "base-type") === "string" ? withReadText(operand) : operand;
  }

  return isQti(operand, literalContainers)
    ? withChildren(
        operand,
        operand.children.map((member): XmlNode =>
          member.kind === "element" ? readLiteral(member) : member,
        ),
      )
    : operand;
};

/**
 * An item with the keys some text-entry responses are compared with read as their texts are: each
 * one's mapping (and, where asked, its correct response), and each string literal beside a read of
 * one as an operand of a whole-value comparison.
 *
 * @param root - The item.
 * @param responses - The responses, each a string response a text-entry or extended-text
 *   interaction binds.
 * @param correct - Whether their correct responses are read too.
 * @returns The item, those keys read.
 */
export const keysRead = (
  root: XmlElement,
  responses: ReadonlySet<string>,
  correct: boolean,
): XmlElement => {
  if (responses.size === 0) {
    return root;
  }

  const declared = withChildren(
    root,
    root.children.map((child): XmlNode =>
      child.kind === "element" &&
      child.namespace === qtiNamespace &&
      child.local === "qti-response-declaration" &&
      responses.has(attributeOf(child, "identifier") ?? "")
        ? readDeclaration(child, correct)
        : child,
    ),
  );

  return mapped(declared, (element) =>
    isQti(element, comparisons) &&
    !writesTrue(attributeOf(element, "substring")) &&
    qtiChildren(element).some((operand) => readsResponse(operand, responses))
      ? withChildren(
          element,
          element.children.map((operand): XmlNode =>
            operand.kind === "element" ? readLiteral(operand) : operand,
          ),
        )
      : element,
  );
};

/**
 * Fallback `text-entry-keys` as TimeBack's binding read it, the converter's replay's oracle
 * (`#processing/alpha/timeback/text-entry.test.ts`): the keys a text-entry's text is compared with
 * read as that text is, its correct response among them. The interactions are the item body's
 * alone, as the binding reads them (`compile/document.ts`,
 * `interactionsOf(childNamed(root, "qti-item-body"))`): one in a modal feedback binds nothing.
 *
 * @param root - The item.
 * @returns The item, those keys read.
 */
export const textEntryKeys = (root: XmlElement): XmlElement => {
  const bound = new Set(
    qtiChildren(root)
      .filter((child) => child.local === "qti-item-body")
      .flatMap((body) => elementsOf(body))
      .filter((element) => isQti(element, typedInteractions))
      .map((element) => attributeOf(element, "response-identifier") ?? ""),
  );

  return keysRead(
    root,
    new Set(
      qtiChildren(root)
        .filter(
          (child) =>
            child.local === "qti-response-declaration" &&
            attributeOf(child, "base-type") === "string" &&
            bound.has(attributeOf(child, "identifier") ?? ""),
        )
        .map((child) => attributeOf(child, "identifier") ?? ""),
    ),
    true,
  );
};
