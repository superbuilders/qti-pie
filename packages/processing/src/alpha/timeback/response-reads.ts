/**
 * What the two converters of a typed response's reading share (`text-entry-normalise`,
 * `#processing/alpha/timeback/text-entry.ts`, and `typed-number-reading`,
 * `#processing/alpha/timeback/typed-number.ts`): each writes into an item's response processing the
 * reading TimeBack's binding gave a posted response, so the item reads every value of the response
 * through an operator where the binding read the posted text, and grades the plain binding of the
 * posted text (QTI 3.0.1's: the text read by its declared type) as TimeBack's binding graded it.
 *
 * Here: the responses typed interactions bind; a published template written out as the rules it
 * stands for, so a reading can be written around its reads; new QTI elements, at places past the
 * tree's; and a single response's `qti-map-response` written as the rules that compute it from the
 * read value, entry by entry, since `qti-map-response` reads the response by identifier alone and
 * no operator can stand between it and the value.
 *
 * @module
 */
import { regex } from "arkregex";
import { copiedAt, lastPlace, withChildren } from "#processing/alpha/timeback/tree.ts";
import type { Places } from "#processing/alpha/timeback/tree.ts";
import { publishedTemplate } from "#processing/compile/document.ts";
import { alphaDefinitionPrefix } from "#processing/operator.ts";
import { attributeOf, qtiChildren, qtiNamespace } from "#processing/xml.ts";
import type { XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * The interactions whose posted texts TimeBack's binding read as typed.
 */
const typedInteractions: ReadonlySet<string> = new Set([
  "qti-extended-text-interaction",
  "qti-text-entry-interaction",
]);

/**
 * The `definition` of each operator a converter reads a response through.
 */
export const readerDefinitions = {
  normalizeText: `${alphaDefinitionPrefix}normalize-text`,
  readInteger: `${alphaDefinitionPrefix}read-integer`,
  readNumber: `${alphaDefinitionPrefix}read-number`,
} as const;

/**
 * The definitions of every reader, which a converter never reads through again.
 */
const readers: ReadonlySet<string> = new Set(Object.values(readerDefinitions));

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
 * @param local - The name.
 * @returns Whether it is.
 */
export const isQtiNamed = (element: XmlElement, local: string): boolean =>
  element.namespace === qtiNamespace && element.local === local;

/**
 * Whether an element is a reader of a converter: a `qti-custom-operator` whose definition is one of
 * {@link readerDefinitions}.
 *
 * @param element - The element.
 * @returns Whether it is.
 */
export const isReader = (element: XmlElement): boolean =>
  isQtiNamed(element, "qti-custom-operator") &&
  readers.has(attributeOf(element, "definition") ?? "");

/**
 * The response declarations a text-entry or extended-text interaction of the item body binds (the
 * binding's, `compile/document.ts`'s `interactionsOf(childNamed(root, "qti-item-body"))`: one in a
 * modal feedback binds nothing), by identifier.
 *
 * @param root - The item.
 * @returns The declarations.
 */
export const typedDeclarations = (root: XmlElement): ReadonlyMap<string, XmlElement> => {
  const bound = new Set(
    qtiChildren(root)
      .filter((child) => child.local === "qti-item-body")
      .flatMap((body) => elementsOf(body))
      .filter(
        (element) => element.namespace === qtiNamespace && typedInteractions.has(element.local),
      )
      .map((element) => attributeOf(element, "response-identifier") ?? ""),
  );

  return new Map(
    qtiChildren(root)
      .filter((child) => child.local === "qti-response-declaration")
      .flatMap((child) => {
        const identifier = attributeOf(child, "identifier") ?? "";

        return bound.has(identifier) ? [[identifier, child] as const] : [];
      }),
  );
};

/**
 * The white space a `class` attribute's tokens are separated by (HTML's ASCII white space).
 */
const classSpaces = regex("[\\t\\n\\f\\r ]+", "u");

/**
 * The classes `typed-number-reading` marks a converted interaction with, which `@qti-pie/plate`
 * reads a `string` box marked as typing a number of a base type by (`typedNumberClasses` in its
 * `#plate/model/typed-text.ts`).
 */
export const typedNumberClasses = {
  float: "plate-typed-float",
  integer: "plate-typed-integer",
} as const;

/**
 * The responses `typed-number-reading` converted: those a typed interaction of the item body marked
 * with one of {@link typedNumberClasses} binds. Their `string` declarations hold numbers, read
 * through `read-integer` or `read-number`, so no reading of typed text applies to them.
 *
 * @param root - The item.
 * @returns The responses.
 */
export const typedNumberResponses = (root: XmlElement): ReadonlySet<string> => {
  const marks: ReadonlySet<string> = new Set(Object.values(typedNumberClasses));

  return new Set(
    qtiChildren(root)
      .filter((child) => child.local === "qti-item-body")
      .flatMap((body) => elementsOf(body))
      .filter(
        (element) =>
          element.namespace === qtiNamespace &&
          typedInteractions.has(element.local) &&
          (attributeOf(element, "class") ?? "")
            .split(classSpaces)
            .some((token) => marks.has(token)),
      )
      .map((element) => attributeOf(element, "response-identifier") ?? ""),
  );
};

/**
 * A new QTI element, at the next place past the tree's.
 *
 * @param places - The places.
 * @param local - Its name.
 * @param attributes - Its attributes, in no namespace, in order.
 * @param children - Its children.
 * @returns The element.
 */
export const qtiElement = (
  places: Places,
  local: string,
  attributes: Readonly<Record<string, string>>,
  children: readonly XmlNode[],
): XmlElement => {
  const start = places.next;
  places.next += 1;

  return {
    attributes: Object.entries(attributes).map(([name, value]) => ({
      local: name,
      namespace: "",
      value,
    })),
    children,
    kind: "element",
    local,
    namespace: qtiNamespace,
    start,
  };
};

/**
 * A `qti-base-value`.
 *
 * @param places - The places.
 * @param base - Its base type.
 * @param text - Its text.
 * @returns The element.
 */
export const baseValue = (places: Places, base: string, text: string): XmlElement =>
  qtiElement(places, "qti-base-value", { "base-type": base }, [{ kind: "text", value: text }]);

/**
 * A read through one of {@link readerDefinitions}.
 *
 * @param places - The places.
 * @param definition - The reader's definition.
 * @param operand - What it reads.
 * @returns The `qti-custom-operator`.
 */
export const readThrough = (places: Places, definition: string, operand: XmlElement): XmlElement =>
  qtiElement(places, "qti-custom-operator", { definition }, [operand]);

/**
 * The places past a tree's: where a converter places what it writes.
 *
 * @param root - The tree.
 * @returns The places.
 */
export const placesPast = (root: XmlElement): Places => ({ next: lastPlace(root) + 1 });

/**
 * The identifiers a response processing's rules read a response by: each `qti-variable`,
 * `qti-correct`, `qti-default` and `qti-map-response` names.
 *
 * @param processing - The `qti-response-processing`.
 * @returns The identifiers.
 */
export const readIdentifiers = (processing: XmlElement): ReadonlySet<string> =>
  new Set(
    elementsOf(processing)
      .filter(
        (element) =>
          element.namespace === qtiNamespace &&
          ["qti-correct", "qti-default", "qti-map-response", "qti-variable"].includes(
            element.local,
          ),
      )
      .map((element) => attributeOf(element, "identifier") ?? ""),
  );

/**
 * An item with its `qti-response-processing` replaced.
 *
 * @param root - The item.
 * @param processing - Its `qti-response-processing`.
 * @param next - The replacement.
 * @returns The item.
 */
export const withProcessing = (
  root: XmlElement,
  processing: XmlElement,
  next: XmlElement,
): XmlElement =>
  next === processing
    ? root
    : withChildren(
        root,
        root.children.map((child) => (child === processing ? next : child)),
      );

/**
 * The item's `qti-response-processing`.
 *
 * @param root - The item.
 * @returns It, or `undefined` where the item writes none.
 */
export const processingOf = (root: XmlElement): XmlElement | undefined =>
  qtiChildren(root).find((child) => child.local === "qti-response-processing");

/**
 * An item whose response processing names a published template and writes no rule, and whose
 * template reads one of some responses, with the template's rules written in its place (copied at
 * places past the tree's, as the core places a published template's) and its `template` and
 * `template-location` dropped: the rules the core runs for it, so a reading can be written around
 * their reads. Any other item as it is.
 *
 * @param root - The item.
 * @param responses - The responses.
 * @param places - The places.
 * @returns The item.
 */
export const templateWritten = (
  root: XmlElement,
  responses: ReadonlySet<string>,
  places: Places,
): XmlElement => {
  const processing = processingOf(root);
  const uri = processing === undefined ? undefined : attributeOf(processing, "template");
  const template = uri === undefined ? undefined : publishedTemplate(uri);
  if (
    processing === undefined ||
    template === undefined ||
    qtiChildren(processing).length > 0 ||
    ![...readIdentifiers(template)].some((identifier) => responses.has(identifier))
  ) {
    return root;
  }

  return withProcessing(root, processing, {
    ...processing,
    attributes: processing.attributes.filter(
      (attribute) =>
        attribute.namespace !== "" ||
        (attribute.local !== "template" && attribute.local !== "template-location"),
    ),
    children: copiedAt(template, places).children,
  });
};

/**
 * A response processing with every element a function maps mapped, parents first, each element
 * handed its parent: the processing itself where the function maps nothing. An element the function
 * replaces is not descended into.
 *
 * @param processing - The processing.
 * @param map - The function: an element and its parent to its replacement, or itself.
 * @returns The processing.
 */
export const mappedUnder = (
  processing: XmlElement,
  map: (element: XmlElement, parent: XmlElement) => XmlElement,
): XmlElement => {
  const visit = (element: XmlElement): XmlElement =>
    withChildren(
      element,
      element.children.map((child): XmlNode => {
        if (child.kind !== "element") {
          return child;
        }

        const next = map(child, element);

        return next === child ? visit(child) : next;
      }),
    );

  return visit(processing);
};

/**
 * One entry of a mapping, as its rule tests it.
 */
export interface MapEntryRead {
  /**
   * Whether its key is compared without case.
   */
  readonly folded: boolean;
  /**
   * Its key, as written.
   */
  readonly key: string;
  /**
   * Its mapped value, as written.
   */
  readonly value: string;
}

/**
 * A mapping's entries, default and bounds, as written.
 */
export interface MappingRead {
  readonly defaultValue: string;
  readonly entries: readonly MapEntryRead[];
}

/**
 * Whether an `xs:boolean` is false: `false` or `0` once trimmed.
 *
 * @param value - The value as written.
 * @returns Whether it is.
 */
const writesFalse = (value: string | undefined): boolean => {
  const trimmed = value?.trim();

  return trimmed === "false" || trimmed === "0";
};

/**
 * A declaration's mapping, as written.
 *
 * @param declaration - The response declaration.
 * @returns Its mapping, or `undefined` where it writes none.
 */
export const mappingOf = (declaration: XmlElement): MappingRead | undefined => {
  const mapping = qtiChildren(declaration).find((child) => child.local === "qti-mapping");

  return mapping === undefined
    ? undefined
    : {
        defaultValue: attributeOf(mapping, "default-value") ?? "0",
        entries: qtiChildren(mapping)
          .filter((child) => child.local === "qti-map-entry")
          .map((entry) => ({
            folded: writesFalse(attributeOf(entry, "case-sensitive")),
            key: attributeOf(entry, "map-key") ?? "",
            value: attributeOf(entry, "mapped-value") ?? "",
          })),
      };
};

/**
 * The rules a single response's `qti-map-response` stands for, setting an outcome: its value is 0
 * where the read value is NULL, else the mapped value of the first entry whose key it matches, else
 * the mapping's default, as `mappedResponseOf` computes a single's
 * (`#processing/operators/mapping.ts`: entries in order, the first that keys the value; a single's
 * sum never held to the bounds).
 *
 * @param places - The places.
 * @param target - The outcome the value is set into.
 * @param read - A new copy of the read value, each call.
 * @param mapping - The mapping.
 * @param keys - The test that a read value is an entry's key.
 * @returns The `qti-response-condition`.
 */
export const mappingRules = (
  places: Places,
  target: string,
  read: () => XmlElement,
  mapping: MappingRead,
  keys: (read: XmlElement, entry: MapEntryRead) => XmlElement,
): XmlElement => {
  const set = (value: string): XmlElement =>
    qtiElement(places, "qti-set-outcome-value", { identifier: target }, [
      baseValue(places, "float", value),
    ]);

  return qtiElement(places, "qti-response-condition", {}, [
    qtiElement(places, "qti-response-if", {}, [
      qtiElement(places, "qti-is-null", {}, [read()]),
      set("0"),
    ]),
    ...mapping.entries.map((entry) =>
      qtiElement(places, "qti-response-else-if", {}, [keys(read(), entry), set(entry.value)]),
    ),
    qtiElement(places, "qti-response-else", {}, [set(mapping.defaultValue)]),
  ]);
};

/**
 * A response processing with each `qti-map-response` of some single responses written as the rules
 * that compute it ({@link mappingRules}): where it is the whole value a `qti-set-outcome-value`
 * sets, that rule is replaced by them; anywhere else, they set a new single float outcome at the
 * head of the processing (the response, and so its mapped value, never changes while it runs), and
 * the `qti-map-response` reads that outcome. The new outcomes' declarations are returned for the
 * caller to declare, each `view="author"`, a working outcome no candidate is shown
 * (`candidateOutcomes`), so the reply's outcomes are the item's own.
 *
 * @param processing - The processing.
 * @param mapped - Each response whose `qti-map-response` is written out: its mapping, and how its
 *   read value and an entry's test are written.
 * @param taken - The identifiers the item already declares.
 * @param places - The places.
 * @returns The processing, and the outcome declarations it now needs.
 */
export const mapResponsesWritten = (
  processing: XmlElement,
  mapped: ReadonlyMap<
    string,
    {
      readonly keys: (read: XmlElement, entry: MapEntryRead) => XmlElement;
      readonly mapping: MappingRead;
      readonly read: () => XmlElement;
    }
  >,
  taken: ReadonlySet<string>,
  places: Places,
): { readonly declarations: readonly XmlElement[]; readonly processing: XmlElement } => {
  const hoisted = new Map<string, string>();
  const named = (element: XmlElement) =>
    isQtiNamed(element, "qti-map-response")
      ? mapped.get(attributeOf(element, "identifier") ?? "")
      : undefined;
  const written = mappedUnder(processing, (element) => {
    if (isQtiNamed(element, "qti-set-outcome-value")) {
      const children = qtiChildren(element);
      const [only] = children;
      const reading = children.length === 1 && only !== undefined ? named(only) : undefined;

      return reading === undefined
        ? element
        : mappingRules(
            places,
            attributeOf(element, "identifier") ?? "",
            reading.read,
            reading.mapping,
            reading.keys,
          );
    }

    const identifier = attributeOf(element, "identifier") ?? "";
    if (named(element) === undefined) {
      return element;
    }

    let outcome = hoisted.get(identifier);
    if (outcome === undefined) {
      let candidate = `${identifier}_MAPPED`;
      while (taken.has(candidate) || [...hoisted.values()].includes(candidate)) {
        candidate = `${candidate}_`;
      }

      outcome = candidate;
      hoisted.set(identifier, outcome);
    }

    return qtiElement(places, "qti-variable", { identifier: outcome }, []);
  });
  const heads = [...hoisted].flatMap(([identifier, outcome]) => {
    const reading = mapped.get(identifier);

    return reading === undefined
      ? []
      : [mappingRules(places, outcome, reading.read, reading.mapping, reading.keys)];
  });

  return {
    declarations: [...hoisted.values()].map((outcome) =>
      qtiElement(
        places,
        "qti-outcome-declaration",
        { "base-type": "float", cardinality: "single", identifier: outcome, view: "author" },
        [],
      ),
    ),
    processing:
      heads.length === 0 ? written : withChildren(written, [...heads, ...written.children]),
  };
};

/**
 * An item with outcome declarations added after its last outcome declaration, or its last response
 * declaration where it declares no outcome, so the declarations stay in the order QTI's schema
 * gives them.
 *
 * @param root - The item.
 * @param declarations - The declarations.
 * @returns The item; itself where there are none.
 */
export const declared = (root: XmlElement, declarations: readonly XmlElement[]): XmlElement => {
  if (declarations.length === 0) {
    return root;
  }

  const lastOf = (local: string): number =>
    root.children.findLastIndex((child) => child.kind === "element" && isQtiNamed(child, local));
  const outcomes = lastOf("qti-outcome-declaration");
  const last = outcomes === -1 ? lastOf("qti-response-declaration") : outcomes;

  return withChildren(
    root,
    root.children.slice(0, last + 1).concat(declarations, root.children.slice(last + 1)),
  );
};
