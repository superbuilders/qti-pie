/**
 * Converter `typed-number-reading` (docs/spec-readings.md, reading
 * `census-retired-timeback-fallbacks`; DR-F2, DEV-RULINGS §2): TimeBack's binding read the posted
 * text of an integer or float response as the old service's `canonicalNumeric`, and refused the
 * whole answer (score 0, incorrect) where a text that was not blank read as no number
 * (`typed-number`), never binding NULL. This writes that reading into the item for each single
 * integer or float response a text-entry or extended-text interaction binds, so it grades the plain
 * binding of the posted text as TimeBack's binding graded it:
 *
 * - Each text-entry or extended-text interaction binding it is marked with `@qti-pie/plate`'s class
 *   `plate-typed-integer` or `plate-typed-float`, so plate asks for the keyboard and shows the keys
 *   it showed for the number box, and takes every text that begins a number the reader reads.
 * - The declaration's base type becomes `string`, what the interaction posts: QTI 3.0.1's binding
 *   reads an integer or float text by its lexical form before any rule runs, so `1,000` or `12.0`
 *   for an integer would be NULL where the old service read a number. Its correct response, mapping
 *   and default stay as written (a numeral is a string's text as written), so the answer key a
 *   child is shown never changes.
 * - A published template its response processing names, where the template reads the response, is
 *   written out as its rules (`templateWritten`).
 * - At the head of the response processing, for each such response, the refusal: where its text reads
 *   as an answer (`normalize-text` gives a value: it is not blank) and `read-integer` or
 *   `read-number` reads no number from it, SCORE (where the item declares it) is set to 0 and the
 *   processing ends (`qti-exit-response`), every such response's refusal before any other rule, so
 *   one refused response refuses the answer whole, as the binding refused it.
 * - Its `qti-map-response` is written as the rules that compute it from the number read, each entry's
 *   key a literal of the response's former base type compared by `qti-match`, as the core maps a
 *   number (`mapResponsesWritten`).
 * - Every other read of it in the response processing, its `qti-variable`, `qti-correct` and
 *   `qti-default`, is read through `read-integer` for a former integer and `read-number` for a
 *   former float (`#processing/alpha/operators/read-number.ts`, typedNumber's semantics exactly),
 *   so every operator reads the value of the type it read before.
 *
 * The refusal is a rule, so it needs rules to stand beside: a published template the response
 * processing names is written out whichever responses it reads, and an item whose response
 * processing writes no rule even then (none at all, or a template the package does not hold, which
 * the core refuses) is left as written. So is a response whose declared type does not read a copy
 * it writes (a correct response, default or map key of `9.15 x 10^-19` or `The 3rd President`
 * under `integer` or `float`): the core refuses it (`attribute`) as upstream's compile refused it,
 * and the converter never makes such a key readable. So is a response the item's processing never
 * reads: the refusal would be its only read, and the core refuses an item of several parts whose
 * processing reads one of them not at all (`undeclared-scoring`), as upstream's compile refused it.
 * A container response, and a number response no typed interaction binds (a slider's), is left as
 * written: the slider posts a numeral of its type. The converter runs after `text-entry-normalise`,
 * which reads only string responses, and changes nothing it has written: the item itself where
 * nothing changes.
 *
 * @module
 */
import {
  baseValue,
  typedNumberClasses,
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
  readIdentifiers,
  readThrough,
  templateWritten,
  typedDeclarations,
  withProcessing,
} from "#processing/alpha/timeback/response-reads.ts";
import type { MapEntryRead } from "#processing/alpha/timeback/response-reads.ts";
import type { Places } from "#processing/alpha/timeback/tree.ts";
import { readsItsCopies } from "#processing/compile/declarations.ts";
import { mapped, withChildren } from "#processing/alpha/timeback/tree.ts";
import { attributeOf, qtiChildren } from "#processing/xml.ts";
import type { XmlAttribute, XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * The reads of a response a converted number response's reader wraps.
 */
const valueReads: ReadonlySet<string> = new Set(["qti-correct", "qti-default", "qti-variable"]);

/**
 * A declaration with its base type `string`.
 *
 * @param declaration - The response declaration.
 * @returns It.
 */
const asString = (declaration: XmlElement): XmlElement => ({
  ...declaration,
  attributes: declaration.attributes.map((attribute): XmlAttribute =>
    attribute.namespace === "" && attribute.local === "base-type"
      ? { ...attribute, value: "string" }
      : attribute,
  ),
});

/**
 * What a refusal clears, as the old refusal's reply had it (score 0, incorrect, no feedback of the
 * item's): SCORE set to 0 where the item declares it a single number, and FEEDBACK to NULL where
 * the item declares it a single, so the reply's feedback is the incorrect one, not a default.
 */
interface Cleared {
  readonly feedback: boolean;
  readonly score: "float" | "integer" | undefined;
}

/**
 * The refusal of one response, at the head of the processing.
 *
 * @param places - The places.
 * @param identifier - The response.
 * @param reader - Its reader's definition.
 * @param cleared - What the refusal clears.
 * @returns The `qti-response-condition`.
 */
const refusal = (
  places: Places,
  identifier: string,
  reader: string,
  cleared: Cleared,
): XmlElement => {
  const variable = (): XmlElement => qtiElement(places, "qti-variable", { identifier }, []);

  return qtiElement(places, "qti-response-condition", {}, [
    qtiElement(places, "qti-response-if", {}, [
      qtiElement(places, "qti-and", {}, [
        qtiElement(places, "qti-not", {}, [
          qtiElement(places, "qti-is-null", {}, [
            readThrough(places, readerDefinitions.normalizeText, variable()),
          ]),
        ]),
        qtiElement(places, "qti-is-null", {}, [readThrough(places, reader, variable())]),
      ]),
      ...(cleared.score === undefined
        ? []
        : [
            qtiElement(places, "qti-set-outcome-value", { identifier: "SCORE" }, [
              baseValue(places, cleared.score, "0"),
            ]),
          ]),
      ...(cleared.feedback
        ? [
            qtiElement(places, "qti-set-outcome-value", { identifier: "FEEDBACK" }, [
              qtiElement(places, "qti-null", {}, []),
            ]),
          ]
        : []),
      qtiElement(places, "qti-exit-response", {}, []),
    ]),
  ]);
};

/**
 * The declaration of one of an item's outcomes.
 *
 * @param root - The item.
 * @param identifier - The outcome.
 * @returns Its declaration, if the item declares it.
 */
const outcomeOf = (root: XmlElement, identifier: string): XmlElement | undefined =>
  qtiChildren(root).find(
    (child) =>
      isQtiNamed(child, "qti-outcome-declaration") &&
      attributeOf(child, "identifier") === identifier,
  );

/**
 * What an item's refusals clear ({@link Cleared}).
 *
 * @param root - The item.
 * @returns What they clear.
 */
const clearedOf = (root: XmlElement): Cleared => {
  const score = outcomeOf(root, "SCORE");
  const scoreBase = score === undefined ? undefined : attributeOf(score, "base-type");
  const feedback = outcomeOf(root, "FEEDBACK");

  return {
    feedback:
      feedback !== undefined && (attributeOf(feedback, "cardinality") ?? "single") === "single",
    score:
      score !== undefined &&
      attributeOf(score, "cardinality") === "single" &&
      (scoreBase === "float" || scoreBase === "integer")
        ? scoreBase
        : undefined,
  };
};

/**
 * The interactions typing some responses.
 */
const typedInteractions: ReadonlySet<string> = new Set([
  "qti-extended-text-interaction",
  "qti-text-entry-interaction",
]);

/**
 * An item body with each text-entry or extended-text interaction binding one of some responses
 * marked with its number type's class, appended to the classes it writes.
 *
 * @param root - The item.
 * @param bases - Each response's former base type, by identifier.
 * @returns The item.
 */
const marked = (root: XmlElement, bases: ReadonlyMap<string, "float" | "integer">): XmlElement =>
  withChildren(
    root,
    root.children.map((child): XmlNode =>
      child.kind === "element" && isQtiNamed(child, "qti-item-body")
        ? mapped(child, (element) => {
            const base = bases.get(attributeOf(element, "response-identifier") ?? "");
            if (
              base === undefined ||
              element.namespace !== child.namespace ||
              !typedInteractions.has(element.local)
            ) {
              return element;
            }

            const written = attributeOf(element, "class");
            const value =
              written === undefined
                ? typedNumberClasses[base]
                : `${written.trim()} ${typedNumberClasses[base]}`.trim();

            return written === undefined
              ? {
                  ...element,
                  attributes: [...element.attributes, { local: "class", namespace: "", value }],
                }
              : {
                  ...element,
                  attributes: element.attributes.map((attribute): XmlAttribute =>
                    attribute.namespace === "" && attribute.local === "class"
                      ? { ...attribute, value }
                      : attribute,
                  ),
                };
          })
        : child,
    ),
  );

/**
 * Converter `typed-number-reading`: TimeBack's reading of a typed number, and its refusal, written
 * into the item.
 *
 * @param root - The item.
 * @returns The item, its typed number responses read in its content; itself where none is read.
 */
export const typedNumberReading = (root: XmlElement): XmlElement => {
  const typed = new Map(
    [...typedDeclarations(root)].flatMap(([identifier, declaration]) => {
      const base = attributeOf(declaration, "base-type");

      return (base === "integer" || base === "float") &&
        attributeOf(declaration, "cardinality") === "single" &&
        readsItsCopies(declaration, base)
        ? [[identifier, { base, declaration }] as const]
        : [];
    }),
  );
  if (typed.size === 0) {
    return root;
  }

  const places = placesPast(root);
  const expanded = templateWritten(root, new Set(typed.keys()), places);
  const unwritten = processingOf(expanded);
  if (unwritten === undefined || qtiChildren(unwritten).length === 0) {
    return root;
  }

  const readByProcessing = readIdentifiers(unwritten);
  const numbers = new Map([...typed].filter(([identifier]) => readByProcessing.has(identifier)));
  if (numbers.size === 0) {
    return root;
  }

  const responses: ReadonlySet<string> = new Set(numbers.keys());

  const written = marked(
    expanded,
    new Map([...numbers].map(([identifier, { base }]) => [identifier, base])),
  );
  const item = withChildren(
    written,
    written.children.map((child): XmlNode =>
      child.kind === "element" &&
      [...numbers.values()].some(({ declaration }) => declaration === child)
        ? asString(child)
        : child,
    ),
  );
  const processing = processingOf(item);
  if (processing === undefined) {
    return root;
  }

  const readerOf = (identifier: string): string =>
    numbers.get(identifier)?.base === "integer"
      ? readerDefinitions.readInteger
      : readerDefinitions.readNumber;
  const mappings = new Map(
    [...numbers].flatMap(([identifier, { base, declaration }]) => {
      const mapping = mappingOf(declaration);

      return mapping === undefined
        ? []
        : [
            [
              identifier,
              {
                keys: (read: XmlElement, entry: MapEntryRead): XmlElement =>
                  qtiElement(places, "qti-match", {}, [read, baseValue(places, base, entry.key)]),
                mapping,
                read: (): XmlElement =>
                  readThrough(
                    places,
                    readerOf(identifier),
                    qtiElement(places, "qti-variable", { identifier }, []),
                  ),
              },
            ] as const,
          ];
    }),
  );
  const taken = new Set(
    qtiChildren(item).flatMap((child) =>
      child.local.endsWith("-declaration") ? [attributeOf(child, "identifier") ?? ""] : [],
    ),
  );
  const unmapped = mapResponsesWritten(processing, mappings, taken, places);
  const cleared = clearedOf(item);
  const refusals = [...numbers.keys()].map((identifier) =>
    refusal(places, identifier, readerOf(identifier), cleared),
  );
  const guarded = declared(
    withProcessing(
      item,
      processing,
      withChildren(unmapped.processing, [...refusals, ...unmapped.processing.children]),
    ),
    unmapped.declarations,
  );

  return mappedUnder(guarded, (element, parent) =>
    element.namespace === processing.namespace &&
    valueReads.has(element.local) &&
    responses.has(attributeOf(element, "identifier") ?? "") &&
    !isReader(parent)
      ? readThrough(places, readerOf(attributeOf(element, "identifier") ?? ""), element)
      : element,
  );
};
