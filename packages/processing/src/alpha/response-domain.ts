/**
 * A keyed text entry's response domain (reading `response-domain`): one arm of a closed union,
 * typed data, which the item states as the string literal of its one `equivalent` custom operator,
 * and which compiles into the item's own `qti-response-processing` through QTI's operators and that
 * one operator ({@link armedProcessingXml}). Each domain has exactly one spelling: {@link domainOf}
 * reads only what {@link domainLiteral} writes, so a literal names one domain and a domain one
 * literal.
 *
 * @module
 */
import { regex } from "arkregex";
import { alphaDefinitionPrefix } from "#processing/operator.ts";

/**
 * The `definition` of the one equivalence operator, under the registry's prefix.
 */
export const equivalentDefinition = `${alphaDefinitionPrefix}equivalent` as const;

/**
 * The `class` the equivalence operator's elements write, the ledger roster's name for it.
 */
export const equivalentClass = "equivalent";

/**
 * What a number arm's answer must be written as: any numeric expression, a numeral of an integer
 * value, a numeral, a quotient of two integer numerals, or a whole number and such a quotient.
 */
export const numberForms = ["any", "integer", "decimal", "fraction", "mixed-number"] as const;

/**
 * A number arm's form.
 */
export type NumberForm = (typeof numberForms)[number];

/**
 * Whether an equation's answer may write its sides in either order, or only in the key's.
 */
export const equationSides = ["as-keyed", "either"] as const;

/**
 * An equation arm's sides.
 */
export type EquationSides = (typeof equationSides)[number];

/**
 * Whether an equation's answer must write its left side (the dependent variable), or may write the
 * expression alone.
 */
export const equationLefts = ["required", "optional"] as const;

/**
 * An equation arm's left side.
 */
export type EquationLeft = (typeof equationLefts)[number];

/**
 * What the letter `e` names in an expression or equation arm, key and answer alike: Euler's number
 * (`e^{rt}` is `\exp(rt)`), or a variable like any other letter.
 */
export const letterEs = ["e-euler", "e-variable"] as const;

/**
 * An arm's reading of the letter `e`.
 */
export type LetterE = (typeof letterEs)[number];

/**
 * Whether an exact-text arm compares case, or folds it.
 */
export const textCases = ["case-sensitive", "case-insensitive"] as const;

/**
 * An exact-text arm's case.
 */
export type TextCase = (typeof textCases)[number];

/**
 * A response domain: the closed union of arms, each with its typed parameters (reading
 * `response-domain` states each one's meaning).
 */
export type ResponseDomain =
  | { readonly kind: "number"; readonly form: NumberForm; readonly tolerance: number }
  | { readonly kind: "expression"; readonly letterE: LetterE }
  | {
      /**
       * The dependent variable's spellings, each one ASCII letter, in ascending code-point order.
       */
      readonly dependent: readonly [string, ...string[]];
      readonly kind: "equation";
      readonly left: EquationLeft;
      readonly letterE: LetterE;
      readonly sides: EquationSides;
    }
  | { readonly kind: "solutions" }
  | { readonly kind: "tuple" }
  | { readonly kind: "interval" }
  | { readonly kind: "quantity"; readonly tolerance: number }
  | { readonly kind: "exact-text"; readonly letterCase: TextCase };

/**
 * Every arm's kind, in the union's order: what a form-level law reads of an entry.
 */
export const domainKinds = [
  "number",
  "expression",
  "equation",
  "solutions",
  "tuple",
  "interval",
  "quantity",
  "exact-text",
] as const satisfies readonly ResponseDomain["kind"][];

/**
 * An arm's kind.
 */
export type DomainKind = (typeof domainKinds)[number];

/**
 * Whether an arm is a math arm: every arm but exact text.
 *
 * @param domain - The arm.
 * @returns Whether it is math.
 */
export const isMathDomain = (domain: ResponseDomain): boolean => domain.kind !== "exact-text";

/**
 * A tolerance's lexical: an `xs:double` at least 0 in ECMAScript's `String` spelling.
 */
const toleranceLexical = regex("^(?:0|[1-9][0-9]*)(?:[.][0-9]+)?(?:e[-+][0-9]+)?$", "u");

/**
 * One ASCII letter, the whole text.
 */
const asciiLetter = regex("^[A-Za-z]$", "u");

/**
 * A tolerance as its one spelling reads it.
 *
 * @param text - The token.
 * @returns The tolerance, or none where the token is not its value's ECMAScript spelling of a
 *   finite double at least 0.
 */
const toleranceOf = (text: string): number | undefined => {
  if (!toleranceLexical.test(text)) {
    return undefined;
  }

  const value = Number(text);

  return Number.isFinite(value) && value >= 0 && String(value) === text ? value : undefined;
};

/**
 * A token of a closed vocabulary.
 *
 * @param vocabulary - The vocabulary.
 * @param token - The token.
 * @returns The token as a member, or none.
 */
const memberOf = <const T extends string>(
  vocabulary: readonly T[],
  token: string | undefined,
): T | undefined => vocabulary.find((member) => member === token);

/**
 * An equation's dependent spellings, as `|` joins them: distinct ASCII letters in ascending
 * code-point order, at least one.
 *
 * @param token - The token.
 * @returns The spellings, or none.
 */
const dependentOf = (token: string | undefined): readonly [string, ...string[]] | undefined => {
  if (token === undefined) {
    return undefined;
  }

  const [first, ...rest] = token.split("|");
  if (first === undefined) {
    return undefined;
  }

  const spellings: readonly [string, ...string[]] = [first, ...rest];
  const ascending = spellings.every(
    (spelling, at) => at === 0 || (spellings[at - 1] ?? "") < spelling,
  );

  return ascending && spellings.every((spelling) => asciiLetter.test(spelling))
    ? spellings
    : undefined;
};

/**
 * A domain's one spelling: its kind, then its parameters in order, one space between tokens.
 *
 * @param domain - The domain.
 * @returns Its literal.
 */
export const domainLiteral = (domain: ResponseDomain): string => {
  switch (domain.kind) {
    case "number": {
      return `number ${domain.form} ${String(domain.tolerance)}`;
    }
    case "equation": {
      return `equation ${domain.dependent.join("|")} ${domain.sides} ${domain.left} ${domain.letterE}`;
    }
    case "quantity": {
      return `quantity ${String(domain.tolerance)}`;
    }
    case "exact-text": {
      return `exact-text ${domain.letterCase}`;
    }
    case "expression": {
      return `expression ${domain.letterE}`;
    }
    case "interval":
    case "solutions":
    case "tuple": {
      return domain.kind;
    }
  }
};

/**
 * Each arm's reader of its parameters, as its spelling's tokens after its kind give them, whether
 * or not they are its one spelling.
 */
const parameterReaders: {
  readonly [Kind in DomainKind]: (parameters: readonly string[]) => ResponseDomain | undefined;
} = {
  equation: (parameters) => {
    const dependent = dependentOf(parameters[0]);
    const sides = memberOf(equationSides, parameters[1]);
    const left = memberOf(equationLefts, parameters[2]);
    const letterE = memberOf(letterEs, parameters[3]);

    return dependent === undefined ||
      sides === undefined ||
      left === undefined ||
      letterE === undefined ||
      parameters.length !== 4 ||
      (letterE === "e-euler" && dependent.includes("e"))
      ? undefined
      : { dependent, kind: "equation", left, letterE, sides };
  },
  "exact-text": (parameters) => {
    const letterCase = memberOf(textCases, parameters[0]);

    return letterCase === undefined || parameters.length !== 1
      ? undefined
      : { kind: "exact-text", letterCase };
  },
  expression: (parameters) => {
    const letterE = memberOf(letterEs, parameters[0]);

    return letterE === undefined || parameters.length !== 1
      ? undefined
      : { kind: "expression", letterE };
  },
  interval: (parameters) => (parameters.length === 0 ? { kind: "interval" } : undefined),
  number: (parameters) => {
    const form = memberOf(numberForms, parameters[0]);
    const tolerance = toleranceOf(parameters[1] ?? "");

    return form === undefined || tolerance === undefined || parameters.length !== 2
      ? undefined
      : { form, kind: "number", tolerance };
  },
  quantity: (parameters) => {
    const tolerance = toleranceOf(parameters[0] ?? "");

    return tolerance === undefined || parameters.length !== 1
      ? undefined
      : { kind: "quantity", tolerance };
  },
  solutions: (parameters) => (parameters.length === 0 ? { kind: "solutions" } : undefined),
  tuple: (parameters) => (parameters.length === 0 ? { kind: "tuple" } : undefined),
};

/**
 * A domain from its one spelling ({@link domainLiteral}).
 *
 * @param literal - The literal as written.
 * @returns The domain, or none where the literal is no domain's spelling.
 */
export const domainOf = (literal: string): ResponseDomain | undefined => {
  const [first, ...parameters] = literal.split(" ");
  const kind = memberOf(domainKinds, first);
  const read = kind === undefined ? undefined : parameterReaders[kind](parameters);

  return read !== undefined && domainLiteral(read) === literal ? read : undefined;
};

/**
 * One keyed text entry's arm: the response it grades and its domain.
 */
export interface Arm {
  readonly domain: ResponseDomain;
  readonly response: string;
}

/**
 * Escape a text for an XML attribute value or character data.
 *
 * @param text - The text.
 * @returns It, escaped.
 */
const escaped = (text: string): string =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

/**
 * The equivalence operator's call for an arm, as reading `response-domain` writes it: the
 * response, its declaration's key and the domain's literal.
 *
 * @param arm - The arm.
 * @returns The `qti-custom-operator` element's text.
 */
export const armOperatorXml = (arm: Arm): string => {
  const response = escaped(arm.response);

  return `<qti-custom-operator class="${equivalentClass}" definition="${equivalentDefinition}"><qti-variable identifier="${response}"/><qti-correct identifier="${response}"/><qti-base-value base-type="string">${escaped(domainLiteral(arm.domain))}</qti-base-value></qti-custom-operator>`;
};

/**
 * An arm's rule: where the response is its key's equivalent in its domain, add 1 to the outcome.
 *
 * @param arm - The arm.
 * @param outcome - The outcome the arm scores into.
 * @returns The `qti-response-condition` element's text.
 */
export const armConditionXml = (arm: Arm, outcome: string): string => {
  const scored = escaped(outcome);

  return `<qti-response-condition><qti-response-if>${armOperatorXml(arm)}<qti-set-outcome-value identifier="${scored}"><qti-sum><qti-variable identifier="${scored}"/><qti-base-value base-type="float">1</qti-base-value></qti-sum></qti-set-outcome-value></qti-response-if></qti-response-condition>`;
};

/**
 * An item's response processing for its keyed text entries: one condition an arm, each adding 1
 * to the outcome, so the outcome is the number of entries answered in their domain. The outcome's
 * declaration (a single float, `normal-maximum` the number of arms) is the item's.
 *
 * @param arms - The arms, in the item's order.
 * @param outcome - The outcome they score into.
 * @returns The `qti-response-processing` element's text.
 */
export const armedProcessingXml = (arms: readonly Arm[], outcome: string): string =>
  `<qti-response-processing>${arms.map((arm) => armConditionXml(arm, outcome)).join("")}</qti-response-processing>`;
