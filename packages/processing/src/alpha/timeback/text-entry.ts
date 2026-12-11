/**
 * Converter `text-entry-normalise` (docs/spec-readings.md, reading
 * `census-retired-timeback-fallbacks`; DR-F1, DEV-RULINGS §1): TimeBack's binding read every posted
 * text of a string response a text-entry or extended-text interaction binds through
 * `textEntryNormal`, a blank text as no value (`#processing/alpha/timeback-responses.ts`), and
 * fallback `text-entry-keys` read the keys it is compared with alike. This writes both into the
 * item, so it grades the plain binding of the posted text as TimeBack's binding graded it:
 *
 * - A published template its response processing names, where the template reads such a response, is
 *   written out as its rules (`templateWritten`), so the reads below are in the content.
 * - Each such response's mapping keys, and each string literal compared whole with a read of it
 *   (`qti-match`, `qti-string-match` but a substring's, `qti-member`, `qti-contains`,
 *   `qti-delete`), are read as its text is (`keysRead`, the fallback's own reading). Its correct
 *   response is left as written: the answer key a child is shown never changes.
 * - Each single such response's `qti-map-response` is written as the rules that compute it from the
 *   read value (`mapResponsesWritten`), since `qti-map-response` reads the response by identifier
 *   alone. A container's is left as written.
 * - Every other read of such a response in the response processing, its `qti-variable` and its
 *   `qti-correct` (its correct response read as the fallback read it), is read through
 *   `normalize-text` (`#processing/alpha/operators/normalize-text.ts`), whose value is the
 *   binding's: the text read, NULL where it was blank, a container's texts each read. Where some
 *   correct value is one `normalize-text` reads as no answer (blank, or empty math boxes), the
 *   fallback's reading of the correct response stands in for each `qti-correct` as a literal, since
 *   `normalize-text` would make that value NULL where the fallback kept a text.
 *
 * The essay operand of a recorded operator (`rubric-score`'s response, an outside grader's) is left
 * the plain read of its response: the compile reads it as the essay the grader judges, and the
 * operator checks a blank essay itself.
 *
 * A response `typed-number-reading` converted (its interaction marked `plate-typed-integer` or
 * `plate-typed-float`) holds a number, not typed text, and is left alone. A read already through
 * `normalize-text`, `read-number` or `read-integer` is never read again, so
 * the converter changes nothing it has written (and nothing `typed-number-reading` wrote): the item
 * itself where nothing changes.
 *
 * @module
 */
import { normalizeText } from "#processing/alpha/operators/normalize-text.ts";
import { keyOf, keysRead } from "#processing/alpha/timeback/text-entry-keys.ts";
import {
  baseValue,
  declared,
  isQtiNamed,
  isReader,
  mapResponsesWritten,
  mappedUnder,
  mappingOf,
  placesPast,
  processingOf,
  qtiElement,
  readerDefinitions,
  readThrough,
  templateWritten,
  typedDeclarations,
  typedNumberResponses,
  withProcessing,
} from "#processing/alpha/timeback/response-reads.ts";
import type { MapEntryRead } from "#processing/alpha/timeback/response-reads.ts";
import type { Places } from "#processing/alpha/timeback/tree.ts";
import { withChildren } from "#processing/alpha/timeback/tree.ts";
import { customOperatorOf } from "#processing/registry.ts";
import { attributeOf, qtiChildren, textOf } from "#processing/xml.ts";
import type { XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * The cardinalities the binding read a typed string response in.
 */
const readCardinalities: ReadonlySet<string> = new Set(["multiple", "ordered", "single"]);

/**
 * Whether a declaration's correct response reads as the fallback read it once each value is read
 * through `normalize-text`: none of its values reads as blank.
 *
 * @param declaration - The response declaration.
 * @returns Whether it does.
 */
const correctReads = (declaration: XmlElement): boolean =>
  correctValues(declaration).every((value) => normalizeText(value) !== undefined);

/**
 * The texts of a declaration's correct response, in order.
 *
 * @param declaration - The response declaration.
 * @returns The texts of its `qti-value`s.
 */
const correctValues = (declaration: XmlElement): readonly string[] =>
  qtiChildren(declaration)
    .filter((child) => child.local === "qti-correct-response")
    .flatMap((correct) => qtiChildren(correct))
    .map((value) => textOf(value));

/**
 * The correct response as the fallback read it, written as a literal of the declaration's
 * cardinality: each value read as a text-entry's ({@link keyOf}), or as written where that reads as
 * nothing. What a `qti-correct` of a declaration some correct value of which `normalize-text`
 * reads as no answer (blank, or empty math boxes) is replaced by, since `normalize-text` would read
 * it as NULL where the fallback kept a text.
 *
 * @param places - The places.
 * @param declaration - The response declaration.
 * @returns The literal.
 */
const correctLiteral = (places: Places, declaration: XmlElement): XmlElement => {
  const values = correctValues(declaration).map((value) =>
    baseValue(places, "string", keyOf(value) ?? value),
  );
  const cardinality = attributeOf(declaration, "cardinality");
  const [only] = values;

  return cardinality === "single" && only !== undefined
    ? only
    : qtiElement(places, cardinality === "ordered" ? "qti-ordered" : "qti-multiple", {}, values);
};

/**
 * Whether a declaration's correct response declares no key: it holds values, and every one is a
 * text `normalize-text` reads as no answer (empty, white space, zero-width characters, empty math
 * boxes), which no child's answer is ever read as, so no answer was ever credited by it.
 *
 * @param declaration - The response declaration.
 * @returns Whether it does.
 */
const keyless = (declaration: XmlElement): boolean => {
  const values = correctValues(declaration);

  return values.length > 0 && values.every((value) => normalizeText(value) === undefined);
};

/**
 * An item with each keyless correct response ({@link keyless}) of some typed responses dropped: a
 * value no answer is read as is no key, and the core's key gate would hold the item to it. Every
 * `qti-correct` of such a response still reads the NULL literal it read before
 * ({@link correctLiteral}), so no child is credited, as before.
 *
 * @param root - The item.
 * @param responses - The typed responses.
 * @returns The item.
 */
const keylessDropped = (root: XmlElement, responses: ReadonlySet<string>): XmlElement =>
  withChildren(
    root,
    root.children.map((child): XmlNode =>
      child.kind === "element" &&
      isQtiNamed(child, "qti-response-declaration") &&
      responses.has(attributeOf(child, "identifier") ?? "") &&
      keyless(child)
        ? withChildren(
            child,
            child.children.filter(
              (node) => node.kind !== "element" || !isQtiNamed(node, "qti-correct-response"),
            ),
          )
        : child,
    ),
  );

/**
 * The test that a read text is a map entry's key: `qti-match` where the entry is case-sensitive,
 * `qti-string-match` without case where it is not, the core's two comparisons of a string key
 * (`#processing/operators/mapping.ts`, `keysString`).
 *
 * @param places - The places.
 * @returns The test.
 */
const textKeys =
  (places: Places) =>
  (read: XmlElement, entry: MapEntryRead): XmlElement =>
    entry.folded
      ? qtiElement(places, "qti-string-match", { "case-sensitive": "false" }, [
          read,
          qtiElement(places, "qti-base-value", { "base-type": "string" }, [
            { kind: "text", value: entry.key },
          ]),
        ])
      : qtiElement(places, "qti-match", {}, [
          read,
          qtiElement(places, "qti-base-value", { "base-type": "string" }, [
            { kind: "text", value: entry.key },
          ]),
        ]);

/**
 * Whether an element is the essay operand of a recorded operator (`rubric-score`'s response among
 * them), as its registry entry places it: such an operand stays the plain read of the response,
 * since the compile reads it as the essay a grader judges (the rubric law, the essay law) and the
 * operator makes its own blank check.
 *
 * @param element - The element.
 * @param parent - Its parent.
 * @returns Whether it is.
 */
const isEssayOperand = (element: XmlElement, parent: XmlElement): boolean => {
  if (!isQtiNamed(parent, "qti-custom-operator")) {
    return false;
  }

  const entry = customOperatorOf({
    class: attributeOf(parent, "class"),
    definition: attributeOf(parent, "definition"),
  });

  return (
    entry?.kind === "recorded" &&
    entry.essay.kind === "operand" &&
    qtiChildren(parent)[entry.essay.at] === element
  );
};

/**
 * Converter `text-entry-normalise`: TimeBack's reading of a typed text, and of its keys, written
 * into the item.
 *
 * @param root - The item.
 * @returns The item, its typed string responses read in its content; itself where none is read.
 */
export const textEntryNormalise = (root: XmlElement): XmlElement => {
  const numbers = typedNumberResponses(root);
  const typed = new Map(
    [...typedDeclarations(root)].filter(
      ([identifier, declaration]) =>
        !numbers.has(identifier) &&
        attributeOf(declaration, "base-type") === "string" &&
        readCardinalities.has(attributeOf(declaration, "cardinality") ?? ""),
    ),
  );
  const responses: ReadonlySet<string> = new Set(typed.keys());
  if (responses.size === 0) {
    return root;
  }

  const places = placesPast(root);
  const keyed = keylessDropped(
    keysRead(templateWritten(root, responses, places), responses, false),
    responses,
  );
  const processing = processingOf(keyed);
  if (processing === undefined) {
    return keyed;
  }

  const normalized = (identifier: string) => (): XmlElement =>
    readThrough(
      places,
      readerDefinitions.normalizeText,
      qtiElement(places, "qti-variable", { identifier }, []),
    );
  const keyedDeclarations = typedDeclarations(keyed);
  const singles = new Map(
    [...keyedDeclarations].flatMap(([identifier, declaration]) => {
      const mapping = mappingOf(declaration);

      return mapping === undefined ||
        !responses.has(identifier) ||
        attributeOf(declaration, "cardinality") !== "single"
        ? []
        : [
            [
              identifier,
              { keys: textKeys(places), mapping, read: normalized(identifier) },
            ] as const,
          ];
    }),
  );
  const taken = new Set(
    qtiChildren(keyed).flatMap((child) =>
      child.local.endsWith("-declaration") ? [attributeOf(child, "identifier") ?? ""] : [],
    ),
  );
  const unmapped = mapResponsesWritten(processing, singles, taken, places);
  const correctRead = new Set(
    [...typed].filter(([, declaration]) => correctReads(declaration)).map(([id]) => id),
  );
  const correctFixed = new Map(
    [...typed].flatMap(([identifier, declaration]) =>
      correctReads(declaration) || correctValues(declaration).length === 0
        ? []
        : [[identifier, declaration] as const],
    ),
  );
  const read = mappedUnder(unmapped.processing, (element, parent) => {
    if (isEssayOperand(element, parent)) {
      return element;
    }

    const identifier = attributeOf(element, "identifier") ?? "";
    const reads =
      (isQtiNamed(element, "qti-variable") && responses.has(identifier)) ||
      (isQtiNamed(element, "qti-correct") && correctRead.has(identifier));

    const fixed = isQtiNamed(element, "qti-correct") ? correctFixed.get(identifier) : undefined;
    if (fixed !== undefined) {
      return correctLiteral(places, fixed);
    }

    return reads && !isReader(parent)
      ? readThrough(places, readerDefinitions.normalizeText, element)
      : element;
  });

  return declared(withProcessing(keyed, processing, read), unmapped.declarations);
};
