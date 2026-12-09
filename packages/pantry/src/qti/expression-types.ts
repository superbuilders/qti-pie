/**
 * The rosters and closed relations expression typing reads (plan §1.7 O4; the W5 amendment's C6,
 * C16 and C17): each a generator's rows from
 * `#pantry/grammar/expression.ts`, declared here beside the laws that read them rather than in
 * `install.ts`, which stays Q5.02's.
 *
 * `ValueBase` and `ValueCardinality` are expression-typing codes, distinct from the declaration
 * codes `BaseType` and `Cardinality` a declaration's attributes spell: an expression's value may
 * also be of `any` base type (`qti-null`) or of a type no declaration says (`unknown`).
 * `ValueBaseOf` and `ValueCardinalityOf` name the mapping from the declaration codes onto them.
 *
 * A singleton set is a diagonal's row (C6): `ValueBaseBit.row(b)` is {b}, and ∅ for `any`, so a
 * `qti-null` operand sets no bit; `ValueCardinalityBit.row(c)` is {c}, and ∅ for `unknown`. A key
 * holds no set (C16), so each per-kind operand rule is a set relation keyed (kind, code) and read
 * by `.row(kind)`.
 *
 * After the rosters, three sections: the diagonals and mappings (C6, C17), from
 * {@link ValueBaseBit}; the per-kind typing (C16), from {@link OperandBase}; and the handle lists
 * (C8), from {@link rootKinds}, whose membership is `Logic.in`, so these sets are lists, never
 * installed.
 */
import * as g from "@bjornpagen/grizzle";

import { openDomain } from "#pantry/grammar/attributes.ts";
import type { Kind } from "#pantry/grammar/compose.ts";
import { ncNamePattern } from "#pantry/grammar/domains.ts";
import {
  conditionKinds,
  kindsTyped,
  languages,
  lookupKind,
  operandBaseRows,
  placeCardinalityRows,
  referenceBaseRows,
  resolutions,
  resultBaseRows,
  resultCardinalityRows,
  setKinds,
  valueBases,
  valueCardinalities,
} from "#pantry/grammar/expression.ts";
import type { ExpressionTyping } from "#pantry/grammar/expression.ts";
import {
  AttributeName,
  BaseType,
  Cardinality,
  DeclarationKind,
  NodeKind,
  ValueDomainOf,
} from "#pantry/grammar/install.ts";
import type { ValueDomain } from "#pantry/grammar/install.ts";
import {
  processingReferences,
  rootLanguages,
  typings,
  valueBaseOf,
  valueCardinalityOf,
  kindOf,
  nameOf,
  referenceDeclarations,
} from "#pantry/vocab/terms/expression-types.ts";

/**
 * The `ValueBase` roster: the base types an expression's value is typed with (`valueBases`).
 */
export const ValueBase = g.closed.ordered("ValueBase", valueBases);

/**
 * The `ValueCardinality` roster: the cardinalities an expression's value is typed with.
 */
export const ValueCardinality = g.closed.ordered("ValueCardinality", valueCardinalities);

/**
 * The `Language` roster: the processing language an expression or a rule is written in.
 */
export const Language = g.closed.ordered("Language", languages);

/**
 * `RootLanguage`: kind → language, the processing language each processing root opens
 * (`rootLanguages`), which every rule and expression below it carries (`Node.language`,
 * `#pantry/qti/node.ts`).
 */
export const RootLanguage = g.closed.relation(
  "RootLanguage",
  { kind: g.closedId(NodeKind), language: g.closedId(Language) },
  ["kind"],
  rootLanguages.map(([kind, language]) => ({ kind, language })),
);

/**
 * The `ReferenceResolution` roster: how a processing reference names its variable (named apart
 * from RG4's per-reference `Resolution` family).
 */
export const ReferenceResolution = g.closed.ordered("ReferenceResolution", resolutions);

/**
 * `ValueBaseBit`: the diagonal of `ValueBase` without `any`, so `ValueBaseBit.row(b)` is the
 * operand bit of base type b: {b}, and ∅ for `qti-null`'s `any`.
 */
export const ValueBaseBit = g.closed.relation(
  "ValueBaseBit",
  { base: g.closedId(ValueBase), bit: g.closedId(ValueBase) },
  ["base", "bit"],
  valueBases.filter((base) => base !== "any").map((base) => ({ base, bit: base })),
);

/**
 * `ValueCardinalityBit`: the diagonal of `ValueCardinality` without `unknown`, so an operand of no
 * known cardinality sets no bit.
 */
export const ValueCardinalityBit = g.closed.relation(
  "ValueCardinalityBit",
  { bit: g.closedId(ValueCardinality), cardinality: g.closedId(ValueCardinality) },
  ["cardinality", "bit"],
  valueCardinalities
    .filter((cardinality) => cardinality !== "unknown")
    .map((cardinality) => ({ bit: cardinality, cardinality })),
);

/**
 * `ValueBaseOf`: base type → value, each declaration base type as the expression-typing base type
 * a reference to its variable has.
 */
export const ValueBaseOf = g.closed.relation(
  "ValueBaseOf",
  { baseType: g.closedId(BaseType), value: g.closedId(ValueBase) },
  ["baseType"],
  BaseType.handles.map((baseType) => ({ baseType, value: valueBaseOf(baseType) })),
);

/**
 * `ValueCardinalityOf`: cardinality → value, each declaration cardinality as its expression-typing
 * code, itself where `ValueCardinality` spells it.
 */
export const ValueCardinalityOf = g.closed.relation(
  "ValueCardinalityOf",
  { cardinality: g.closedId(Cardinality), value: g.closedId(ValueCardinality) },
  ["cardinality"],
  Cardinality.handles.map((cardinality) => ({
    cardinality,
    value: valueCardinalityOf(cardinality),
  })),
);

/**
 * The base types whose values a value domain's pattern judges, and that domain: QTI's base types
 * that are XML Schema's types, as `ValueDomainOf` compiles them with their `whiteSpace` collapse,
 * so outer whitespace is formatting (spec reading `typed-value-whitespace`).
 *
 * - `integer`: `xs:integer`, unbounded (spec reading `integer-unbounded`).
 * - `float` and `duration`: `xs:double` (information model §8.13: a duration is "represented as a
 *   single float that records time in seconds ... using the 'xsd:double' datatype").
 * - `identifier`: QTI's identifier class, `IdentifierDType`.
 * - `uri`: `xs:anyURI` (spec reading `anyuri-lexical`).
 *
 * Stated with Q5.08's `Typed_value` law, whose single source this module is.
 */
export const domainValues = [
  { baseTypes: ["integer"], domain: "xs:integer" },
  { baseTypes: ["float", "duration"], domain: "xs:double" },
  { baseTypes: ["identifier"], domain: "IdentifierDType" },
  { baseTypes: ["uri"], domain: "xs:anyURI" },
] as const satisfies readonly {
  readonly baseTypes: readonly (typeof BaseType.handles)[number][];
  readonly domain: (typeof ValueDomain.handles)[number];
}[];

/**
 * The pattern of a boolean value's text: `xs:boolean`'s lexical space, `true`, `false`, `1` or `0`
 * (spec reading `boolean-lexical`: the information model's boolean base type is "the same as the
 * set of values defined by the boolean primitiveType", §8.14, and the binding types that primitive
 * `xs:boolean`, whose lexical space "{true, false, 1, 0}" is, XML Schema Part 2 §3.2.2.1), outer
 * whitespace formatting (spec reading `typed-value-whitespace`). `1` is `true` and `0` is `false`.
 */
export const booleanValuePattern = "^[\\t\\n\\r ]*(?:true|false|1|0)[\\t\\n\\r ]*$";

/**
 * The pattern of a point value's text: two integers, x then y (information model §8.13),
 * separated by one whitespace character, the space `xs:normalizedString` reads it as.
 */
export const pointValuePattern =
  "^[\\t\\n\\r ]*[+\\-]?[0-9]+[\\t\\n\\r ][+\\-]?[0-9]+[\\t\\n\\r ]*$";

/**
 * The pattern of a pair's or a directed pair's text: two identifiers (information model §8.13),
 * separated by one whitespace character. An identifier is `IdentifierDType`, an `xs:NCName`, so
 * each is the grammar's one NCName ({@link ncNamePattern}), under XML 1.0 Second Edition's name
 * characters (spec reading `ncname-characters`).
 */
export const pairValuePattern = `^[\\t\\n\\r ]*${ncNamePattern}[\\t\\n\\r ]${ncNamePattern}[\\t\\n\\r ]*$`;

/**
 * The base types every text is a value of: `string`, whose whitespace is part of the value (spec
 * reading `typed-value-whitespace`), and `file`, whose octets and content type no text of a value
 * spells.
 */
export const unjudgedBaseTypes = [
  "string",
  "file",
] as const satisfies readonly (typeof BaseType.handles)[number][];

/**
 * The pattern each base type's values take as written, by base type: its domain's installed
 * `ValueDomainOf` pattern ({@link domainValues}), boolean's, point's and the pairs' own, and every
 * text for the {@link unjudgedBaseTypes}.
 *
 * @throws {Error} When a domain {@link domainValues} names is not installed, which the vocabulary
 *   list decides.
 */
const baseTypePatterns: ReadonlyMap<string, string> = new Map<string, string>([
  ...domainValues.flatMap(({ baseTypes, domain }) => {
    const installed = ValueDomainOf.rows.find((row) => row.domain === domain)?.pattern;
    if (installed === undefined) {
      throw new Error(
        `BaseTypePattern reads the value domain ${domain}, which ValueDomainOf does not install. Name an installed domain in domainValues.`,
      );
    }

    return baseTypes.map((baseType) => [baseType, installed] as const);
  }),
  ["boolean", booleanValuePattern],
  ["point", pointValuePattern],
  ["pair", pairValuePattern],
  ["directedPair", pairValuePattern],
  ...unjudgedBaseTypes.map((baseType) => [baseType, openDomain.pattern] as const),
]);

/**
 * The pattern of a base type's values ({@link baseTypePatterns}).
 *
 * @param baseType - The base type.
 * @returns Its pattern.
 * @throws {Error} When {@link baseTypePatterns} states none for it, which a base type the composed
 *   roster gains and this module does not read is.
 */
const patternOfBaseType = (baseType: (typeof BaseType.handles)[number]): string => {
  const pattern = baseTypePatterns.get(baseType);
  if (pattern === undefined) {
    throw new Error(
      `BaseTypePattern states no pattern for the base type ${baseType}. Give it one in baseTypePatterns.`,
    );
  }

  return pattern;
};

/**
 * `BaseTypePattern`: base type → pattern, the lexical form a value of each base type takes as
 * written ({@link patternOfBaseType}), total over `BaseType` so `.at` reads every row. Q5.08's
 * `qti-value` text (`Typed_value`), Q5.11's map keys and this module's `qti-base-value` text
 * (`Literal_lexical`) are judged by it, one language per base type.
 */
export const BaseTypePattern = g.closed.relation(
  "BaseTypePattern",
  { baseType: g.closedId(BaseType), pattern: g.str.pattern },
  ["baseType"],
  BaseType.handles.map((baseType) => ({ baseType, pattern: patternOfBaseType(baseType) })),
);

/**
 * `OperandBase`: the set of (kind, base) where an operand of an expression of the kind may be of
 * the base type, `unknown` always among them (`operand-type`).
 */
export const OperandBase = g.closed.relation(
  "OperandBase",
  { base: g.closedId(ValueBase), kind: g.closedId(NodeKind) },
  ["kind", "base"],
  operandBaseRows(typings).map(({ base, kind }) => ({ base, kind: kindOf(kind) })),
);

/**
 * `LeadCardinality`: the set of (kind, cardinality) an expression's first operand may have
 * (`operand-type`).
 */
export const LeadCardinality = g.closed.relation(
  "LeadCardinality",
  { cardinality: g.closedId(ValueCardinality), kind: g.closedId(NodeKind) },
  ["kind", "cardinality"],
  placeCardinalityRows(typings, "lead").map(({ cardinality, kind }) => ({
    cardinality,
    kind: kindOf(kind),
  })),
);

/**
 * `TailCardinality`: the set of (kind, cardinality) an expression's later operands may have
 * (`operand-type`).
 */
export const TailCardinality = g.closed.relation(
  "TailCardinality",
  { cardinality: g.closedId(ValueCardinality), kind: g.closedId(NodeKind) },
  ["kind", "cardinality"],
  placeCardinalityRows(typings, "tail").map(({ cardinality, kind }) => ({
    cardinality,
    kind: kindOf(kind),
  })),
);

/**
 * `ResultBase`: the set of (kind, base) an expression of the kind may be typed with.
 */
export const ResultBase = g.closed.relation(
  "ResultBase",
  { base: g.closedId(ValueBase), kind: g.closedId(NodeKind) },
  ["kind", "base"],
  resultBaseRows(typings).map(({ base, kind }) => ({ base, kind: kindOf(kind) })),
);

/**
 * `ResultCardinality`: the set of (kind, cardinality) an expression of the kind may be typed with.
 */
export const ResultCardinality = g.closed.relation(
  "ResultCardinality",
  { cardinality: g.closedId(ValueCardinality), kind: g.closedId(NodeKind) },
  ["kind", "cardinality"],
  resultCardinalityRows(typings).map(({ cardinality, kind }) => ({
    cardinality,
    kind: kindOf(kind),
  })),
);

/**
 * `ReferenceDeclaration`: the set of (kind, attribute, declaration) where an element of the kind
 * may name, by the attribute, a variable of that declaration kind ({@link referenceDeclarations}:
 * each processing element's `identifier`; a literal's stand-in is `reference-type`'s,
 * `ReferenceBase`'s).
 */
export const ReferenceDeclaration = g.closed.relation(
  "ReferenceDeclaration",
  {
    attribute: g.closedId(AttributeName),
    declaration: g.closedId(DeclarationKind),
    kind: g.closedId(NodeKind),
  },
  ["kind", "attribute", "declaration"],
  referenceDeclarations.flatMap(({ declarations, kind }) =>
    declarations.map((declaration) => ({ attribute: nameOf("identifier"), declaration, kind })),
  ),
);

/**
 * `ReferenceBase`: (kind, attribute) → base, the base type a variable named in place of a literal
 * must have, single (`reference-type`).
 */
export const ReferenceBase = g.closed.relation(
  "ReferenceBase",
  { attribute: g.closedId(AttributeName), base: g.closedId(ValueBase), kind: g.closedId(NodeKind) },
  ["kind", "attribute"],
  referenceBaseRows(processingReferences).map(({ attribute, base, kind }) => ({
    attribute: nameOf(attribute),
    base,
    kind: kindOf(kind),
  })),
);

/**
 * The roots alone.
 */
export const rootKinds: readonly Kind[] = rootLanguages.map(([kind]) => kind);

/**
 * The rules whose expression is a condition (`condition-type`).
 */
export const conditionKindHandles: readonly Kind[] = conditionKinds.map(kindOf);

/**
 * The rules that set their variable to their expression's value (`set-type`).
 */
export const setKindHandles: readonly Kind[] = setKinds.map(kindOf);

/**
 * The lookup rule (`lookup-type`).
 */
export const lookupKindHandle: Kind = kindOf(lookupKind);

/**
 * The rules whose expression's type a law compares with their variable's: the setters and the
 * lookup.
 */
export const heldKinds: readonly Kind[] = [...setKindHandles, lookupKindHandle];

/**
 * The kinds of one typing.
 *
 * @param typing - The typing.
 * @returns Its kinds.
 */
const typed = (typing: ExpressionTyping["typing"]): readonly Kind[] =>
  kindsTyped(typings, typing).map(kindOf);

/**
 * The kinds typed as the variable they name (Variable, Default, Correct).
 */
export const declaredKinds = typed("declared");

/**
 * The numeric aggregates (Sum, Product, Subtract, Min, Max).
 */
export const numericKinds = typed("numeric");

/**
 * The container constructors (Multiple, Ordered, Repeat).
 */
export const containerKinds = typed("container");

/**
 * The kinds typed as their one operand's base type (Index, Random).
 */
export const firstKinds = typed("first");

/**
 * The kinds typed as their second operand (Delete).
 */
export const secondKinds = typed("second");

/**
 * The kinds whose operands share one base type, unknowns aside.
 */
export const oneBaseKinds: readonly Kind[] = typings
  .filter(({ oneBase }) => oneBase)
  .map(({ kind }) => kindOf(kind));

/**
 * The kinds whose operands share one cardinality, unknowns aside.
 */
export const oneCardinalityKinds: readonly Kind[] = typings
  .filter(({ oneCardinality }) => oneCardinality)
  .map(({ kind }) => kindOf(kind));

/**
 * The kinds only outcome processing admits (`outcome-only`).
 */
export const outcomeOnlyKinds: readonly Kind[] = typings
  .filter(({ outcomeOnly }) => outcomeOnly)
  .map(({ kind }) => kindOf(kind));
