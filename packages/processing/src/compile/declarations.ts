/**
 * The compiler of a document's variable declarations (§5.29, §5.80, §5.110, §5.144): each
 * declaration's type, its declared default and correct values, a response's mapping and area
 * mapping, an outcome's bounds and lookup table, and the built-in variables QTI declares implicitly
 * (§4.5.1).
 *
 * @module
 */
import { collapsed } from "@bjornpagen/grizzle-text/text";
import type { Area, AreaMapping, MapEntry, Mapping, VariableRole } from "#processing/ir.ts";
import { regex } from "arkregex";
import { resolveArea } from "#processing/compile/area.ts";
import type { ImageSize } from "#processing/compile/area.ts";
import { readBoolean, readDouble, readInteger, readSingle } from "#processing/lexical.ts";
import { checked, refused } from "#processing/operators/operator.ts";
import type { Checked } from "#processing/operators/operator.ts";
import { views } from "#processing/program.ts";
import type {
  BuiltInDeclaration,
  Declaration,
  LookupTable,
  OutcomeDeclaration,
  ResponseDeclaration,
  View,
} from "#processing/program.ts";
import { baseTypes, container, nullOf, recordOf, textValue } from "#processing/value.ts";
import type { BaseType, Null, RecordField, Single, Value, ValueType } from "#processing/value.ts";
import { attributeOf, qtiChildren, textOf } from "#processing/xml.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * A tab, line feed or carriage return, which an `xs:normalizedString` reads as a space.
 */
const lineBreakOrTab = regex("[\\t\\n\\r]", "gu");

/**
 * A part a declaration does not write.
 */
const absent = { ok: true, value: undefined } as const;

/**
 * The bound an outcome declares where it writes none.
 */
const noBound: number | undefined = undefined;

/**
 * The cardinalities a declaration may write.
 */
const cardinalities = ["multiple", "ordered", "record", "single"] as const;

/**
 * The first child of a name.
 *
 * @param element - The element.
 * @param local - The child's local name.
 * @returns The child, or `undefined`.
 */
export const childNamed = (element: XmlElement, local: string): XmlElement | undefined =>
  qtiChildren(element).find((child) => child.local === local);

/**
 * The children of a name.
 *
 * @param element - The element.
 * @param local - The children's local name.
 * @returns The children, in document order.
 */
export const childrenNamed = (element: XmlElement, local: string): readonly XmlElement[] =>
  qtiChildren(element).filter((child) => child.local === local);

/**
 * Who a declaration is intended for: an outcome's `view`, a list of views (QTI 3.0.1 §4.5.4; the
 * XSD makes it a space-separated `xs:list`, reading `rubric-view-list`), in the vocabulary's order;
 * every view where it writes none, since "If no view is specified the outcome is treated as
 * relevant to all views". Our box programs' working outcomes are `view="author"`, and hold
 * normalised answer keys, so they are no candidate's.
 *
 * @param element - The declaration.
 * @param place - Its place.
 * @returns The views, or the refusal of a view QTI does not name.
 */
const viewsOf = (element: XmlElement, place: number): Checked<readonly View[]> => {
  const written = attributeOf(element, "view");
  if (written === undefined) {
    return checked(views);
  }

  const listed = collapsed(written)
    .split(" ")
    .filter((view) => view !== "");
  const unknown = listed.find((view) => !views.some((each) => each === view));

  return unknown === undefined && listed.length > 0
    ? checked(views.filter((view) => listed.includes(view)))
    : refused(
        "attribute",
        place,
        `write each view as QTI 3.0.1 names one; it names no "${unknown ?? ""}"`,
      );
};

/**
 * A float attribute (`xs:double`), or its default where unwritten.
 *
 * @param element - The element.
 * @param name - The attribute.
 * @param fallback - Its default.
 * @param place - The element's place.
 * @returns The float.
 */
const doubleAttribute = (
  element: XmlElement,
  name: string,
  fallback: number | undefined,
  place: number,
): Checked<number | undefined> => {
  const written = attributeOf(element, name);
  if (written === undefined) {
    return checked(fallback);
  }

  const value = readDouble(collapsed(written));

  return value === undefined
    ? refused("attribute", place, `write ${name} as a float`)
    : checked(value);
};

/**
 * A declaration's type: its cardinality and, but for a record, its base type.
 *
 * @param element - The declaration.
 * @param place - Its place.
 * @returns The type.
 */
const declaredType = (element: XmlElement, place: number): Checked<ValueType> => {
  const cardinality = cardinalities.find(
    (each) => each === collapsed(attributeOf(element, "cardinality") ?? ""),
  );
  if (cardinality === undefined) {
    return refused("attribute", place, "write the declaration's cardinality");
  }

  if (cardinality === "record") {
    return checked({ cardinality });
  }

  const base = baseTypes.find(
    (each) => each === collapsed(attributeOf(element, "base-type") ?? ""),
  );

  return base === undefined
    ? refused("attribute", place, "write the declaration's base-type")
    : checked({ base, cardinality });
};

/**
 * The single a `qti-value` of a base type writes: NULL for an empty string (§2.2.2).
 *
 * @param base - The base type.
 * @param value - The `qti-value`.
 * @param place - Its place.
 * @returns The single, or NULL.
 */
const singleOf = (
  base: BaseType,
  value: XmlElement,
  place: number,
): Checked<Single | undefined> => {
  const read = readSingle(base, textOf(value));
  if (read === undefined) {
    return refused(
      "attribute",
      place,
      `write each qti-value as a value of base type ${base}: "${textOf(value)}" is none (QTI 3.0.1 BaseTypeEnum)`,
    );
  }

  return checked(read.kind === "null" ? undefined : read);
};

/**
 * A map entry's key read in its response's base type, its tabs and line ends read as spaces
 * (`map-key` is an `xs:normalizedString`, reading `typed-value-whitespace`).
 *
 * @param base - The response's base type.
 * @param entry - The `qti-map-entry`.
 * @returns The key, NULL, or `undefined` where the base type reads none.
 */
const mapKeyOf = (base: BaseType, entry: XmlElement): Null | Single | undefined =>
  readSingle(base, (attributeOf(entry, "map-key") ?? "").replaceAll(lineBreakOrTab, " "));

/**
 * Whether a single or container declaration's base type reads every copy it writes: each
 * `qti-value` of its correct response and its default, and each map entry's key. Where one is not
 * read, the core refuses the declaration (`attribute`, as upstream's compile refused it).
 *
 * @param declaration - The declaration.
 * @param base - Its base type.
 * @returns Whether every copy reads.
 */
export const readsItsCopies = (declaration: XmlElement, base: BaseType): boolean => {
  const values = ["qti-correct-response", "qti-default-value"].flatMap((local) => {
    const holder = childNamed(declaration, local);

    return holder === undefined ? [] : childrenNamed(holder, "qti-value");
  });
  const mapping = childNamed(declaration, "qti-mapping");
  const entries = mapping === undefined ? [] : childrenNamed(mapping, "qti-map-entry");

  return (
    values.every((value) => readSingle(base, textOf(value)) !== undefined) &&
    entries.every((entry) => {
      const key = mapKeyOf(base, entry);

      return key !== undefined && key.kind !== "null";
    })
  );
};

/**
 * A container of singles of one base type.
 *
 * @param kind - The container's cardinality.
 * @param base - The base type.
 * @param members - The singles, each of that base type.
 * @returns The container, or its NULL.
 */
export const containerOfSingles = (
  kind: "multiple" | "ordered",
  base: BaseType,
  members: readonly Single[],
): Value => {
  switch (base) {
    case "boolean": {
      return container(
        kind,
        base,
        members.flatMap((member) => (member.base === base ? [member.value] : [])),
      );
    }
    case "directedPair": {
      return container(
        kind,
        base,
        members.flatMap((member) => (member.base === base ? [member.value] : [])),
      );
    }
    case "duration": {
      return container(
        kind,
        base,
        members.flatMap((member) => (member.base === base ? [member.value] : [])),
      );
    }
    case "file": {
      return container(
        kind,
        base,
        members.flatMap((member) => (member.base === base ? [member.value] : [])),
      );
    }
    case "float": {
      return container(
        kind,
        base,
        members.flatMap((member) => (member.base === base ? [member.value] : [])),
      );
    }
    case "identifier": {
      return container(
        kind,
        base,
        members.flatMap((member) => (member.base === base ? [member.value] : [])),
      );
    }
    case "integer": {
      return container(
        kind,
        base,
        members.flatMap((member) => (member.base === base ? [member.value] : [])),
      );
    }
    case "pair": {
      return container(
        kind,
        base,
        members.flatMap((member) => (member.base === base ? [member.value] : [])),
      );
    }
    case "point": {
      return container(
        kind,
        base,
        members.flatMap((member) => (member.base === base ? [member.value] : [])),
      );
    }
    case "string": {
      return container(
        kind,
        base,
        members.flatMap((member) => (member.base === base ? [member.value] : [])),
      );
    }
    case "uri": {
      return container(
        kind,
        base,
        members.flatMap((member) => (member.base === base ? [member.value] : [])),
      );
    }
  }
};

/**
 * The value a container of `qti-value`s (a default or a correct response) writes, of a declared
 * type: NULL where it writes none, or where every member is NULL.
 *
 * @param holder - The `qti-default-value` or `qti-correct-response`, or `undefined`.
 * @param type - The declared type.
 * @param placeOf - Where each element stands.
 * @returns The value.
 */
export const valuesOf = (
  holder: XmlElement | undefined,
  type: ValueType,
  placeOf: (element: XmlElement) => number,
): Checked<Value> => {
  if (holder === undefined) {
    return checked(nullOf(type));
  }

  const values = childrenNamed(holder, "qti-value");
  if (type.cardinality === "record") {
    const fields: RecordField[] = [];
    for (const value of values) {
      const name = collapsed(attributeOf(value, "field-identifier") ?? "");
      const base = baseTypes.find(
        (each) => each === collapsed(attributeOf(value, "base-type") ?? ""),
      );
      if (name === "" || base === undefined) {
        return refused(
          "attribute",
          placeOf(value),
          "write each record field's field-identifier and base-type",
        );
      }

      const read = singleOf(base, value, placeOf(value));
      if (!read.ok) {
        return read;
      }

      if (read.value !== undefined && !fields.some((field) => field.name === name)) {
        fields.push({ name, value: read.value });
      }
    }

    return checked(recordOf(fields));
  }

  const [, second] = values;
  if (type.cardinality === "single" && second !== undefined) {
    return refused(
      "value-cardinality",
      placeOf(second),
      `write one qti-value for a variable of single cardinality, which holds "a single value" (QTI 3.0.1 §8.17, CardinalityEnum); ${holder.local} writes ${String(values.length)}`,
    );
  }

  const members: Single[] = [];
  for (const value of values) {
    const read = singleOf(type.base, value, placeOf(value));
    if (!read.ok) {
      return read;
    }

    if (read.value !== undefined) {
      members.push(read.value);
    }
  }

  const [first] = members;
  if (type.cardinality === "single") {
    return checked(first ?? nullOf(type));
  }

  return checked(containerOfSingles(type.cardinality, type.base, members));
};

/**
 * A response's `qti-mapping` (§5.88): QTI's defaults 0, −INF and +INF where unwritten; each entry's
 * key read in the response's base type, its tabs and line ends read as spaces (`map-key` is an
 * `xs:normalizedString`, reading `typed-value-whitespace`), and its case sensitivity false where
 * unwritten (§7.21.3).
 *
 * @param mapping - The mapping element.
 * @param base - The response's base type.
 * @param placeOf - Where each element stands.
 * @returns The mapping.
 */
const mappingOf = (
  mapping: XmlElement,
  base: BaseType,
  placeOf: (element: XmlElement) => number,
): Checked<Mapping> => {
  const place = placeOf(mapping);
  const defaultValue = doubleAttribute(mapping, "default-value", 0, place);
  const lowerBound = doubleAttribute(mapping, "lower-bound", Number.NEGATIVE_INFINITY, place);
  const upperBound = doubleAttribute(mapping, "upper-bound", Number.POSITIVE_INFINITY, place);
  if (!defaultValue.ok || !lowerBound.ok || !upperBound.ok) {
    return refused("attribute", place, "write the mapping's default-value and bounds as floats");
  }

  const entries: MapEntry[] = [];
  for (const entry of childrenNamed(mapping, "qti-map-entry")) {
    const at = placeOf(entry);
    const key = mapKeyOf(base, entry);
    if (key === undefined || key.kind === "null") {
      return refused(
        "attribute",
        at,
        `write each map entry's map-key as a value of base type ${base}: "${attributeOf(entry, "map-key") ?? ""}" is none (QTI 3.0.1 BaseTypeEnum)`,
      );
    }

    const value = readDouble(collapsed(attributeOf(entry, "mapped-value") ?? ""));
    const caseSensitive = readBoolean(collapsed(attributeOf(entry, "case-sensitive") ?? "false"));
    if (value === undefined || caseSensitive === undefined) {
      return refused("attribute", at, "write each map entry's mapped-value and case-sensitive");
    }

    entries.push({ caseSensitive, key, value });
  }

  return checked({
    defaultValue: defaultValue.value ?? 0,
    entries,
    lowerBound: lowerBound.value ?? Number.NEGATIVE_INFINITY,
    upperBound: upperBound.value ?? Number.POSITIVE_INFINITY,
  });
};

/**
 * How a pass over the declarations reads area mappings: not at all (the pass that types the
 * responses the body's interactions bind), or resolved against the size of each response's image.
 */
export type AreaReading =
  | { readonly imageOf: (response: string) => ImageSize | undefined; readonly kind: "resolve" }
  | { readonly kind: "skip" };

/**
 * A response's `qti-area-mapping` (§5.6), with QTI's defaults, each area resolved against the
 * response's image.
 *
 * @param mapping - The area mapping element.
 * @param image - The size of the image the response's interaction shows, where known.
 * @param placeOf - Where each element stands.
 * @returns The area mapping.
 */
const areaMappingOf = (
  mapping: XmlElement,
  image: ImageSize | undefined,
  placeOf: (element: XmlElement) => number,
): Checked<AreaMapping> => {
  const place = placeOf(mapping);
  const defaultValue = doubleAttribute(mapping, "default-value", 0, place);
  const lowerBound = doubleAttribute(mapping, "lower-bound", Number.NEGATIVE_INFINITY, place);
  const upperBound = doubleAttribute(mapping, "upper-bound", Number.POSITIVE_INFINITY, place);
  if (!defaultValue.ok || !lowerBound.ok || !upperBound.ok) {
    return refused(
      "attribute",
      place,
      "write the area mapping's default-value and bounds as floats",
    );
  }

  const entries: { readonly area: Area; readonly value: number }[] = [];
  for (const entry of childrenNamed(mapping, "qti-area-map-entry")) {
    const area = resolveArea(entry, image, placeOf(entry));
    const value = readDouble(collapsed(attributeOf(entry, "mapped-value") ?? ""));
    if (!area.ok) {
      return area;
    }

    if (value === undefined) {
      return refused("attribute", placeOf(entry), "write each area map entry's mapped-value");
    }

    entries.push({ area: area.value, value });
  }

  return checked({
    defaultValue: defaultValue.value ?? 0,
    entries,
    lowerBound: lowerBound.value ?? Number.NEGATIVE_INFINITY,
    upperBound: upperBound.value ?? Number.POSITIVE_INFINITY,
  });
};

/**
 * An outcome's lookup table (§5.78, §5.90), its targets and its default in the outcome's base type,
 * every entry reachable, and a default given (reading `lookup-table-reachable`): a table maps "by
 * finding the first" entry that matches, so a match table's entry after one of its source-value,
 * and an interpolation table's entry whose range is within an earlier one's (its source-value not
 * below the earlier one's, the one exception an equal source-value after an earlier entry that
 * excludes its boundary while it includes its own), is never reached; and a table without a default
 * leaves its outcome NULL wherever no entry matches.
 *
 * @param declaration - The outcome declaration.
 * @param type - Its type.
 * @param placeOf - Where each element stands.
 * @returns The table, or `undefined` where it declares none.
 */
const lookupOf = (
  declaration: XmlElement,
  type: ValueType,
  placeOf: (element: XmlElement) => number,
): Checked<LookupTable | undefined> => {
  const match = childNamed(declaration, "qti-match-table");
  const interpolation = childNamed(declaration, "qti-interpolation-table");
  const table = match ?? interpolation;
  if (table === undefined) {
    return absent;
  }

  const place = placeOf(table);
  if (type.cardinality !== "single") {
    return refused(
      "attribute",
      place,
      "give a lookup table to a single outcome alone (reading `lookup-sets-single-outcome`)",
    );
  }

  const target = (text: string | undefined): Single | undefined => {
    const read = text === undefined ? undefined : readSingle(type.base, text);

    return read?.kind === "single" ? read : undefined;
  };
  const writtenDefault = attributeOf(table, "default-value");
  const defaultValue = target(writtenDefault);
  if (writtenDefault === undefined) {
    return refused(
      "attribute",
      place,
      `give the ${table.local} a default-value, the value no entry gives, or a lookup leaves its outcome NULL where none matches (reading \`lookup-table-reachable\`)`,
    );
  }

  if (defaultValue === undefined) {
    return refused(
      "attribute",
      place,
      "write the table's default-value in the outcome's base type",
    );
  }

  if (match !== undefined) {
    const entries: { readonly source: bigint; readonly target: Single }[] = [];
    for (const entry of childrenNamed(match, "qti-match-table-entry")) {
      const source = readInteger(collapsed(attributeOf(entry, "source-value") ?? ""));
      const mapped = target(attributeOf(entry, "target-value"));
      if (source === undefined || mapped === undefined) {
        return refused(
          "attribute",
          placeOf(entry),
          "write each match table entry's source-value and target-value",
        );
      }

      if (entries.some((earlier) => earlier.source === source)) {
        return refused(
          "attribute",
          placeOf(entry),
          `write each match table entry's source-value once: the first entry of source-value ${source} is the one a lookup finds, so this one is never reached (reading \`lookup-table-reachable\`)`,
        );
      }

      entries.push({ source, target: mapped });
    }

    return checked({ defaultValue, entries, kind: "match" });
  }

  const entries: {
    readonly includeBoundary: boolean;
    readonly source: number;
    readonly target: Single;
  }[] = [];
  for (const entry of childrenNamed(table, "qti-interpolation-table-entry")) {
    const source = readDouble(collapsed(attributeOf(entry, "source-value") ?? ""));
    const includeBoundary = readBoolean(
      collapsed(attributeOf(entry, "include-boundary") ?? "true"),
    );
    const mapped = target(attributeOf(entry, "target-value"));
    if (source === undefined || includeBoundary === undefined || mapped === undefined) {
      return refused(
        "attribute",
        placeOf(entry),
        "write each interpolation table entry's source-value and target-value",
      );
    }

    if (Number.isNaN(source) || (source === Number.POSITIVE_INFINITY && !includeBoundary)) {
      return refused(
        "attribute",
        placeOf(entry),
        "write the interpolation table entry's source-value as a number some value is at or above: NaN is at most no value, and no value is above INF, so the entry is never reached (reading `lookup-table-reachable`)",
      );
    }

    const previous = entries.at(-1);
    if (
      previous !== undefined &&
      !(
        source < previous.source ||
        (source === previous.source && !previous.includeBoundary && includeBoundary)
      )
    ) {
      return refused(
        "attribute",
        placeOf(entry),
        `write the interpolation table's entries in strictly descending source-value: a lookup takes the first entry whose source-value is at most its value, so this entry of source-value ${source} after one of ${previous.source} is never reached (§5.78, reading \`lookup-table-reachable\`)`,
      );
    }

    entries.push({ includeBoundary, source, target: mapped });
  }

  return checked({ defaultValue, entries, kind: "interpolation" });
};

/**
 * A response's area mapping as a pass reads it: none where it writes none or the pass skips area
 * mappings, else resolved against the response's image.
 *
 * @param element - The declaration.
 * @param identifier - Its identifier.
 * @param areas - How the pass reads area mappings.
 * @param placeOf - Where each element stands.
 * @returns The area mapping, or none.
 */
const declaredAreaMapping = (
  element: XmlElement,
  identifier: string,
  areas: AreaReading,
  placeOf: (element: XmlElement) => number,
): Checked<AreaMapping | undefined> => {
  const mapping = childNamed(element, "qti-area-mapping");

  return mapping === undefined || areas.kind === "skip"
    ? absent
    : areaMappingOf(mapping, areas.imageOf(identifier), placeOf);
};

/**
 * The roles a declaration element declares.
 */
const roles = {
  "qti-context-declaration": "context",
  "qti-outcome-declaration": "outcome",
  "qti-response-declaration": "response",
  "qti-template-declaration": "template",
} as const satisfies Readonly<Record<string, VariableRole>>;

/**
 * Whether an element is a declaration.
 *
 * @param local - Its local name.
 * @returns Whether it declares a variable.
 */
const isDeclaration = (local: string): local is keyof typeof roles => Object.hasOwn(roles, local);

/**
 * What every declaration writes: its identifier, its type and its default.
 */
interface Common {
  readonly default: Value;
  readonly identifier: string;
  readonly type: ValueType;
}

/**
 * A response declaration: its correct response, its mapping and its area mapping, each where
 * written.
 *
 * @param element - The declaration.
 * @param common - Its identifier, type and default.
 * @param placeOf - Where each element stands.
 * @param areas - How the pass reads area mappings.
 * @returns The declaration, or the first refusal.
 */
const responseDeclarationOf = (
  element: XmlElement,
  common: Common,
  placeOf: (element: XmlElement) => number,
  areas: AreaReading,
): Checked<ResponseDeclaration> => {
  const correct = valuesOf(childNamed(element, "qti-correct-response"), common.type, placeOf);
  if (!correct.ok) {
    return correct;
  }

  const mappingElement = childNamed(element, "qti-mapping");
  const mapping =
    mappingElement === undefined || common.type.cardinality === "record"
      ? absent
      : mappingOf(mappingElement, common.type.base, placeOf);
  if (!mapping.ok) {
    return mapping;
  }

  const areaMapping = declaredAreaMapping(element, common.identifier, areas, placeOf);

  return areaMapping.ok
    ? checked({
        ...common,
        areaMapping: areaMapping.value,
        correct: correct.value,
        mapping: mapping.value,
        role: "response",
      })
    : areaMapping;
};

/**
 * An outcome declaration's `external-scored`, its text collapsed: one of its two tokens, or none
 * where it writes none.
 *
 * @param element - The declaration.
 * @param place - Its place.
 * @returns The token, or the refusal of any other text.
 */
const externalScoredOf = (
  element: XmlElement,
  place: number,
): Checked<OutcomeDeclaration["externalScored"]> => {
  const written = attributeOf(element, "external-scored");
  const token = written === undefined ? undefined : collapsed(written);
  if (token === undefined || token === "externalMachine" || token === "human") {
    return checked(token);
  }

  return refused("attribute", place, "write external-scored as human or externalMachine");
};

/**
 * An outcome declaration: its lookup table where it declares one, its `normal-maximum`,
 * `normal-minimum` and `mastery-value`, each an `xs:double` where written, its views, its
 * `interpretation` (an `xs:string`, kept as written), its `external-scored` and its
 * `variable-identifier-ref` (an `xs:IDREF`, collapsed).
 *
 * @param element - The declaration.
 * @param common - Its identifier, type and default.
 * @param place - Its place.
 * @param placeOf - Where each element stands.
 * @returns The declaration, or the first refusal.
 */
const outcomeDeclarationOf = (
  element: XmlElement,
  common: Common,
  place: number,
  placeOf: (element: XmlElement) => number,
): Checked<OutcomeDeclaration> => {
  const lookup = lookupOf(element, common.type, placeOf);
  if (!lookup.ok) {
    return lookup;
  }

  const normalMaximum = doubleAttribute(element, "normal-maximum", noBound, place);
  if (!normalMaximum.ok) {
    return normalMaximum;
  }

  const normalMinimum = doubleAttribute(element, "normal-minimum", noBound, place);
  if (!normalMinimum.ok) {
    return normalMinimum;
  }

  const masteryValue = doubleAttribute(element, "mastery-value", noBound, place);
  if (!masteryValue.ok) {
    return masteryValue;
  }

  const externalScored = externalScoredOf(element, place);
  if (!externalScored.ok) {
    return externalScored;
  }

  const reference = attributeOf(element, "variable-identifier-ref");
  const viewed = viewsOf(element, place);

  return viewed.ok
    ? checked({
        ...common,
        externalScored: externalScored.value,
        interpretation: attributeOf(element, "interpretation"),
        lookup: lookup.value,
        masteryValue: masteryValue.value,
        normalMaximum: normalMaximum.value,
        normalMinimum: normalMinimum.value,
        role: "outcome",
        variableIdentifierRef: reference === undefined ? undefined : collapsed(reference),
        views: viewed.value,
      })
    : viewed;
};

/**
 * One declaration, of the role its element declares, holding what QTI lets that element write.
 *
 * @param element - The declaration element.
 * @param placeOf - Where each element stands.
 * @param areas - How the pass reads area mappings.
 * @returns The declaration, or `undefined` for an element that declares none.
 */
const declarationOf = (
  element: XmlElement,
  placeOf: (element: XmlElement) => number,
  areas: AreaReading,
): Checked<Declaration> | undefined => {
  if (!isDeclaration(element.local)) {
    return undefined;
  }

  const role = roles[element.local];
  const place = placeOf(element);
  const identifier = collapsed(attributeOf(element, "identifier") ?? "");
  const type = declaredType(element, place);
  if (identifier === "") {
    return refused("attribute", place, "write the declaration's identifier");
  }

  if (!type.ok) {
    return type;
  }

  const declared = valuesOf(childNamed(element, "qti-default-value"), type.value, placeOf);
  if (!declared.ok) {
    return declared;
  }

  const common: Common = { default: declared.value, identifier, type: type.value };
  switch (role) {
    case "response": {
      return responseDeclarationOf(element, common, placeOf, areas);
    }
    case "outcome": {
      return outcomeDeclarationOf(element, common, place, placeOf);
    }
    case "context": {
      return checked({ ...common, role });
    }
    case "template": {
      return checked({ ...common, role });
    }
  }
};

/**
 * A built-in variable's declaration (§4.5.1): no default.
 *
 * @param identifier - Its identifier.
 * @param role - Its role: `completion-status` for `completionStatus`, which a rule may set, and
 *   `built-in` for every other.
 * @param type - Its type.
 * @returns The declaration.
 */
const builtIn = <R extends "built-in" | "completion-status">(
  identifier: string,
  role: R,
  type: ValueType,
): BuiltInDeclaration<R> => ({ default: nullOf(type), identifier, role, type });

/**
 * Every declaration of a document's root, with the built-ins it holds: an item's `numAttempts`
 * (single integer), `duration` (single float, reading `duration-variable-type`) and
 * `completionStatus` (single identifier); a test's `duration` (single duration).
 *
 * @param root - The item's or test's root element.
 * @param document - Which it is.
 * @param placeOf - Where each element stands.
 * @param areas - How the pass reads area mappings.
 * @returns The declarations by identifier.
 */
export const declarationsOf = (
  root: XmlElement,
  document: "item" | "test",
  placeOf: (element: XmlElement) => number,
  areas: AreaReading,
): Checked<ReadonlyMap<string, Declaration>> => {
  const declarations = new Map<string, Declaration>(
    document === "item"
      ? [
          [
            "completionStatus",
            builtIn("completionStatus", "completion-status", {
              base: "identifier",
              cardinality: "single",
            }),
          ],
          ["duration", builtIn("duration", "built-in", { base: "float", cardinality: "single" })],
          [
            "numAttempts",
            builtIn("numAttempts", "built-in", { base: "integer", cardinality: "single" }),
          ],
        ]
      : [
          [
            "duration",
            builtIn("duration", "built-in", { base: "duration", cardinality: "single" }),
          ],
        ],
  );
  for (const child of qtiChildren(root)) {
    const declaration = declarationOf(child, placeOf, areas);
    if (declaration !== undefined) {
      if (!declaration.ok) {
        return declaration;
      }

      declarations.set(declaration.value.identifier, declaration.value);
    }
  }

  return checked(declarations);
};

/**
 * The text value of an identifier, as a `textValue` reads it.
 */
export const identifierValue = (text: string): Value => textValue("identifier", text);
