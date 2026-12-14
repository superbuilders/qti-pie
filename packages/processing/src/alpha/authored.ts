/**
 * Alpha's authored-item laws (reading `response-domain`): the profile every item a host authors or
 * adopts holds before it publishes it, over the item's own document and its compiled program. Each
 * law is a refusal of the item; an item outside the profile stays valid QTI, stored and graded as
 * written, so live items that call the legacy operators keep their grades.
 *
 * - `legacy-equivalence`: a custom operator the registry resolves to `math-canonical` or to
 *   `com.alpha-1edtech.AlgebraicEquivalence`;
 * - `unarmed-entry`: a keyed text entry no `equivalent` names;
 * - `arm-shape`: an arm not of the response, its key and its domain, or a response two arms name;
 * - `math-string-list`: a math arm with a string list beside it;
 * - `grading-proof`: the item's own processing does not credit its key and its generated equivalents
 *   with full marks, or credits a generated wrong form so;
 * - `key-short`: the item's own key does not earn its maximum, which the core reports as a warning
 *   (TimeBack's content grades so) and new content is refused for;
 * - `uncompiled`: an item the compiler refuses, which no proof can run on.
 *
 * The one other law, `non-qti-attribute`, needs the ASI XSD's declarations, which plate holds
 * (`@qti-pie/plate/alpha/attributes`); a host runs both on each item
 * (`@qti-pie/plate/alpha/authored`).
 *
 * @module
 */
import { collapsed } from "@bjornpagen/grizzle-text/text";
import { regex } from "arkregex";
import { atMost, decimalOf, rational, rationalOf } from "#processing/alpha/exact-math.ts";
import type { Rational } from "#processing/alpha/exact-math.ts";
import { keyForm, namesOf, readMath } from "#processing/alpha/math-reading.ts";
import { algebraicEquivalenceOperator } from "#processing/alpha/operators/algebraic-equivalence.ts";
import { equivalent } from "#processing/alpha/operators/equivalent.ts";
import { mathCanonicalOperator } from "#processing/alpha/operators/math-canonical.ts";
import { normalizeSpace } from "#processing/alpha/operators/normalize-space.ts";
import { quantity } from "#processing/alpha/operators/quantity.ts";
import { texNormal } from "#processing/alpha/operators/tex-normal.ts";
import { domainOf, equivalentDefinition, isMathDomain } from "#processing/alpha/response-domain.ts";
import type { Arm, LetterE, ResponseDomain } from "#processing/alpha/response-domain.ts";
import { compileItem, gradeAnswer, takeItem } from "#processing/entries.ts";
import type { RefusalCode } from "#processing/operators/operator.ts";
import type { CompiledItem } from "#processing/program.ts";
import type { Rubrics } from "#processing/rubric.ts";
import { customOperatorOf } from "#processing/registry.ts";
import { processingSeed } from "#processing/stream.ts";
import { textValue } from "#processing/value.ts";
import type { Digest, Value } from "#processing/value.ts";
import { attributeOf, qtiChildren, qtiNamespace, textOf } from "#processing/xml.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * Why an arm is ill-shaped: its response operand is no `qti-variable`, its key operand no
 * `qti-correct` of that response, its domain literal no domain's spelling, its response not
 * declared single and string, or a second arm of a response.
 */
export type ArmShape = "declaration" | "domain" | "key-operand" | "response-operand" | "two-arms";

/**
 * What a math arm's string list is: a mapping, a correct response of other than one value, or a
 * read of the response beside the arm's own operands.
 */
export type StringList = "mapping" | "read" | "values";

/**
 * A generated answer the grading proof gives an entry: its text (empty for a blank entry), what it
 * probes, and whether full marks are its due.
 */
export interface Probe {
  readonly credit: boolean;
  readonly probes: string;
  readonly text: string;
}

/**
 * Why a probe broke the proof: full marks withheld from a credit probe, given to another, or the
 * grade not done (pending on a grader, or a processing failure).
 */
export type ProofBreak = "credited" | "not-done" | "withheld";

/**
 * One refusal of an authored item, each with the element it is at (its `start`) where it has one.
 */
export type AuthoredRefusal =
  | {
      readonly code: RefusalCode;
      readonly detail: string;
      readonly law: "uncompiled";
      readonly place: number;
    }
  | { readonly law: "arm-shape"; readonly place: number; readonly shape: ArmShape }
  | {
      readonly law: "grading-proof";
      readonly probe: Probe;
      readonly response: string;
      readonly why: ProofBreak;
    }
  | { readonly detail: string; readonly law: "key-short" }
  | { readonly law: "legacy-equivalence"; readonly operator: string; readonly place: number }
  | {
      readonly law: "math-string-list";
      readonly list: StringList;
      readonly place: number;
      readonly response: string;
    }
  | { readonly law: "no-maximum" }
  | { readonly law: "unarmed-entry"; readonly place: number; readonly response: string };

/**
 * Every element at or under an element, in document order.
 *
 * @param root - The element.
 * @returns The elements.
 */
const elementsUnder = (root: XmlElement): readonly XmlElement[] => {
  const found: XmlElement[] = [];
  const pending: XmlElement[] = [root];
  for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
    found.push(next);
    const children = next.children.filter((child): child is XmlElement => child.kind === "element");
    for (const child of children.toReversed()) {
      pending.push(child);
    }
  }

  return found;
};

/**
 * The QTI elements of a name at or under an element, in document order.
 *
 * @param root - The element.
 * @param local - Their local name.
 * @returns The elements.
 */
const qtiElements = (root: XmlElement, local: string): readonly XmlElement[] =>
  elementsUnder(root).filter(
    (element) => element.namespace === qtiNamespace && element.local === local,
  );

/**
 * An element's `identifier`, its white space collapsed, none where it writes none.
 *
 * @param element - The element.
 * @param name - The attribute.
 * @returns The identifier.
 */
const identifierOf = (element: XmlElement, name: string): string | undefined => {
  const written = attributeOf(element, name);

  return written === undefined ? undefined : collapsed(written);
};

/**
 * One `equivalent` call of an item's response processing, as written.
 */
interface ArmCall {
  readonly domain: ResponseDomain | undefined;
  readonly element: XmlElement;
  readonly key: XmlElement | undefined;
  readonly response: XmlElement | undefined;
}

/**
 * The item's response processing elements.
 *
 * @param root - The item.
 * @returns Them.
 */
const responseProcessingOf = (root: XmlElement): readonly XmlElement[] =>
  qtiChildren(root).filter((child) => child.local === "qti-response-processing");

/**
 * Every `equivalent` call of an item's response processing, in document order.
 *
 * @param root - The item.
 * @returns The calls.
 */
const armCallsOf = (root: XmlElement): readonly ArmCall[] =>
  responseProcessingOf(root)
    .flatMap((processing) => qtiElements(processing, "qti-custom-operator"))
    .filter((element) => identifierOf(element, "definition") === equivalentDefinition)
    .map((element) => {
      const [response, key, literal] = qtiChildren(element);
      const domain =
        literal?.local === "qti-base-value" && attributeOf(literal, "base-type") === "string"
          ? domainOf(textOf(literal))
          : undefined;

      return { domain, element, key, response };
    });

/**
 * The response an arm call grades: its response operand's `qti-variable`, none where that is no
 * `qti-variable`.
 *
 * @param call - The call.
 * @returns The response's identifier.
 */
const armResponseOf = (call: ArmCall): string | undefined =>
  call.response?.local === "qti-variable" ? identifierOf(call.response, "identifier") : undefined;

/**
 * Each keyed text entry's arm, by its response, as the item's response processing states it: the
 * first `equivalent` call that names the response and a domain. This is what a form-level law reads
 * of an entry (its arm's kind, `domainKinds`).
 *
 * @param root - The item's `qti-assessment-item`.
 * @returns Each armed response's domain.
 */
export const responseDomainsOf = (root: XmlElement): ReadonlyMap<string, ResponseDomain> => {
  const domains = new Map<string, ResponseDomain>();
  for (const call of armCallsOf(root)) {
    const response = armResponseOf(call);
    if (response !== undefined && call.domain !== undefined && !domains.has(response)) {
      domains.set(response, call.domain);
    }
  }

  return domains;
};

/**
 * The response declarations of an item, by identifier.
 *
 * @param root - The item.
 * @returns Them.
 */
const declarationsOf = (root: XmlElement): ReadonlyMap<string, XmlElement> =>
  new Map(
    qtiChildren(root)
      .filter((child) => child.local === "qti-response-declaration")
      .flatMap((child) => {
        const identifier = identifierOf(child, "identifier");

        return identifier === undefined ? [] : [[identifier, child] as const];
      }),
  );

/**
 * The elements of response processing that read a response by its identifier.
 */
const responseReads: ReadonlySet<string> = new Set([
  "qti-variable",
  "qti-correct",
  "qti-map-response",
  "qti-map-response-point",
]);

/**
 * Every element of an item's response processing that reads a response.
 *
 * @param root - The item.
 * @param response - The response.
 * @returns The reads, in document order.
 */
const readsOf = (root: XmlElement, response: string): readonly XmlElement[] =>
  responseProcessingOf(root)
    .flatMap(elementsUnder)
    .filter(
      (element) =>
        element.namespace === qtiNamespace &&
        responseReads.has(element.local) &&
        identifierOf(element, "identifier") === response,
    );

/**
 * Whether an item's response processing is a template: one it names, not one it writes.
 *
 * @param root - The item.
 * @returns Whether it is.
 */
const isTemplated = (root: XmlElement): boolean =>
  responseProcessingOf(root).some(
    (processing) =>
      attributeOf(processing, "template") !== undefined ||
      attributeOf(processing, "template-location") !== undefined,
  );

/**
 * The legacy equivalence operators, which no new content calls.
 */
const legacyOperators: ReadonlySet<unknown> = new Set([
  mathCanonicalOperator,
  algebraicEquivalenceOperator,
]);

/**
 * `legacy-equivalence`'s refusals: every custom operator the registry resolves to a legacy
 * equivalence operator, anywhere in the item.
 *
 * @param root - The item.
 * @returns The refusals.
 */
const legacyRefusals = (root: XmlElement): readonly AuthoredRefusal[] =>
  qtiElements(root, "qti-custom-operator").flatMap((element): AuthoredRefusal[] => {
    const entry = customOperatorOf({
      class: identifierOf(element, "class"),
      definition: identifierOf(element, "definition"),
    });

    return entry !== undefined && legacyOperators.has(entry)
      ? [{ law: "legacy-equivalence", operator: entry.name, place: element.start }]
      : [];
  });

/**
 * Whether a response declaration states its key: a correct response, a mapping or an area mapping.
 *
 * @param declaration - The declaration.
 * @returns Whether it does.
 */
const statesKey = (declaration: XmlElement | undefined): boolean =>
  declaration !== undefined &&
  qtiChildren(declaration).some(
    (child) =>
      child.local === "qti-correct-response" ||
      child.local === "qti-mapping" ||
      child.local === "qti-area-mapping",
  );

/**
 * `unarmed-entry`'s refusals: each text entry whose response is keyed (its declaration states its
 * key, or the response processing reads it or is a template) and no arm names.
 *
 * @param root - The item.
 * @param armed - The armed responses.
 * @returns The refusals.
 */
const unarmedRefusals = (
  root: XmlElement,
  armed: ReadonlySet<string>,
): readonly AuthoredRefusal[] => {
  const declarations = declarationsOf(root);

  return qtiElements(root, "qti-text-entry-interaction").flatMap((entry): AuthoredRefusal[] => {
    const response = identifierOf(entry, "response-identifier");
    if (response === undefined || armed.has(response)) {
      return [];
    }

    const keyed =
      statesKey(declarations.get(response)) ||
      isTemplated(root) ||
      readsOf(root, response).length > 0;

    return keyed ? [{ law: "unarmed-entry", place: entry.start, response }] : [];
  });
};

/**
 * Why an arm call is ill-shaped, if it is: its operands, its domain, and its response's
 * declaration, single and string.
 *
 * @param call - The call.
 * @param declarations - The item's response declarations.
 * @returns The shape it breaks, or none.
 */
const shapeOf = (
  call: ArmCall,
  declarations: ReadonlyMap<string, XmlElement>,
): ArmShape | undefined => {
  const response = armResponseOf(call);
  if (response === undefined) {
    return "response-operand";
  }

  if (call.key?.local !== "qti-correct" || identifierOf(call.key, "identifier") !== response) {
    return "key-operand";
  }

  if (call.domain === undefined) {
    return "domain";
  }

  const declaration = declarations.get(response);

  return declaration !== undefined &&
    attributeOf(declaration, "cardinality") === "single" &&
    attributeOf(declaration, "base-type") === "string"
    ? undefined
    : "declaration";
};

/**
 * The string list beside a math arm, if any: a mapping, a correct response of other than one
 * value, or a read of the response beside the arm's two operands.
 *
 * @param root - The item.
 * @param call - The arm's call.
 * @param declaration - Its response's declaration.
 * @param response - Its response.
 * @returns The list and the element it is at, or none.
 */
const stringListOf = (
  root: XmlElement,
  call: ArmCall,
  declaration: XmlElement,
  response: string,
): { readonly list: StringList; readonly place: number } | undefined => {
  const children = qtiChildren(declaration);
  const mapping = children.find((child) => child.local === "qti-mapping");
  if (mapping !== undefined) {
    return { list: "mapping", place: mapping.start };
  }

  const correct = children.find((child) => child.local === "qti-correct-response");
  const values = correct === undefined ? [] : qtiChildren(correct);
  if (values.length !== 1) {
    return { list: "values", place: correct?.start ?? declaration.start };
  }

  const beside = readsOf(root, response).find(
    (read) => read !== call.response && read !== call.key,
  );

  return beside === undefined ? undefined : { list: "read", place: beside.start };
};

/**
 * The laws over each arm: its shape, a second arm of one response, and a math arm's string list.
 *
 * @param root - The item.
 * @returns The refusals, and the arms that hold to them.
 */
const armLaws = (
  root: XmlElement,
): { readonly arms: readonly Arm[]; readonly refusals: readonly AuthoredRefusal[] } => {
  const declarations = declarationsOf(root);
  const refusals: AuthoredRefusal[] = [];
  const arms: Arm[] = [];
  const named = new Set<string>();
  for (const call of armCallsOf(root)) {
    const shape = shapeOf(call, declarations);
    const response = armResponseOf(call);
    const declaration = response === undefined ? undefined : declarations.get(response);
    if (shape !== undefined || response === undefined || declaration === undefined) {
      refusals.push({ law: "arm-shape", place: call.element.start, shape: shape ?? "declaration" });
      continue;
    }

    if (named.has(response)) {
      refusals.push({ law: "arm-shape", place: call.element.start, shape: "two-arms" });
      continue;
    }

    named.add(response);
    const { domain } = call;
    if (domain === undefined) {
      continue;
    }

    const list = isMathDomain(domain) ? stringListOf(root, call, declaration, response) : undefined;
    if (list === undefined) {
      arms.push({ domain, response });
    } else {
      refusals.push({ law: "math-string-list", ...list, response });
    }
  }

  return { arms, refusals };
};

/**
 * The letters a probe may name in a variable's place, in the order they are tried.
 */
const spareLetters: readonly string[] = Array.from("qzwkjvupmnrsagdhfcbxyl");

/**
 * A letter neither a text nor a list of names uses.
 *
 * @param text - The text.
 * @param names - Names it must not be.
 * @returns The letter, or none where every spare letter is used.
 */
const spareLetter = (text: string, names: readonly string[]): string | undefined =>
  spareLetters.find((letter) => !text.includes(letter) && !names.includes(letter));

/**
 * The words a run of letters may be that name a function, never variables.
 */
const functionWords: ReadonlySet<string> = new Set([
  "sin",
  "cos",
  "tan",
  "sec",
  "csc",
  "cot",
  "arcsin",
  "arccos",
  "arctan",
  "log",
  "ln",
  "exp",
]);

/**
 * A text's command or a run of letters.
 */
const letterRuns = regex("\\\\[A-Za-z]+|[A-Za-z]+", "gu");

/**
 * A math text with one variable named by another letter: every occurrence of the letter outside
 * a command and a function's word.
 *
 * @param text - The text, as tex-normal writes it.
 * @param from - The variable.
 * @param to - The letter in its place.
 * @returns The text renamed.
 */
const renamed = (text: string, from: string, to: string): string =>
  text.replace(letterRuns, (run) =>
    run.startsWith("\\") || functionWords.has(run) ? run : run.replaceAll(from, to),
  );

/**
 * Probes that credit, and probes that do not.
 *
 * @param credit - The texts full marks are due.
 * @param withheld - The texts full marks are not due, each with what it probes.
 * @returns The probes.
 */
const probesFrom = (
  credit: readonly (readonly [string, string])[],
  withheld: readonly (readonly [string, string])[],
): readonly Probe[] => [
  ...credit.map(([probes, text]) => ({ credit: true, probes, text })),
  ...withheld.map(([probes, text]) => ({ credit: false, probes, text })),
];

/**
 * A wrong value's probes kept only where the arm itself reads them as wrong: a degenerate key (an
 * expression identically 0, which twice itself equals) makes a wrong value no wrong value.
 *
 * @param domain - The arm.
 * @param key - The key's text.
 * @param probes - The wrong-value probes.
 * @returns Those the arm reads as wrong.
 */
const wrongValues = (
  domain: ResponseDomain,
  key: string,
  probes: readonly (readonly [string, string])[],
): readonly (readonly [string, string])[] =>
  probes.filter(([, text]) => !equivalent(domain, text, key));

/**
 * One ASCII letter, the whole text: a character of a command's name.
 */
const asciiLetter = regex("^[A-Za-z]$", "u");

/**
 * How an exponential of Euler's number is respelled: as `\exp(X)`, as `e^{X}`, or as another base's
 * power `b^{X}`.
 */
type Respelling =
  | { readonly kind: "base"; readonly base: string }
  | { readonly kind: "exp" }
  | { readonly kind: "power" };

/**
 * The place of the bracket that closes the one opening at a place.
 *
 * @param characters - The text's characters.
 * @param at - The opening bracket's place.
 * @returns The closing bracket's place, or none.
 */
const closingAt = (characters: readonly string[], at: number): number | undefined => {
  const open = characters[at];
  const close = open === "(" ? ")" : "}";
  let depth = 0;
  for (let k = at; k < characters.length; k += 1) {
    if (characters[k] === open) {
      depth += 1;
    } else if (characters[k] === close) {
      depth -= 1;
      if (depth === 0) {
        return k;
      }
    }
  }

  return undefined;
};

/**
 * A text, as tex-normal writes it, with every exponential of Euler's number (`\exp(X)`, `e^{X}`,
 * `e^x`) respelled, and whether it holds one: the letter `e` outside a command is the variable or
 * the base it is wherever it stands, so `re^{x}` is r·e^x.
 *
 * @param text - The text.
 * @param respelling - The spelling each takes.
 * @returns The respelled text, and whether any was respelled.
 */
const respelled = (
  text: string,
  respelling: Respelling,
): { readonly any: boolean; readonly text: string } => {
  const characters = Array.from(text);
  const spell = (inner: string): string => {
    switch (respelling.kind) {
      case "exp": {
        return `\\exp\\left(${inner}\\right)`;
      }
      case "power": {
        return `e^{${inner}}`;
      }
      case "base": {
        return `${respelling.base}^{${inner}}`;
      }
    }
  };
  let written = "";
  let any = false;
  for (let at = 0; at < characters.length; at += 1) {
    const rest = characters.slice(at, at + 5).join("");
    const close = rest === "\\exp(" ? closingAt(characters, at + 4) : undefined;
    if (close !== undefined) {
      written += spell(characters.slice(at + 5, close).join(""));
      any = true;
      at = close;
    } else if (characters[at] === "\\") {
      let end = at + 1;
      while (asciiLetter.test(characters[end] ?? "")) {
        end += 1;
      }

      written += characters.slice(at, Math.max(end, at + 2)).join("");
      at = Math.max(end, at + 2) - 1;
    } else if (characters[at] === "e" && characters[at + 1] === "^") {
      const braced = characters[at + 2] === "{" ? closingAt(characters, at + 2) : undefined;
      const single = characters[at + 2];
      if (braced !== undefined) {
        written += spell(characters.slice(at + 3, braced).join(""));
        at = braced;
      } else if (single !== undefined) {
        written += spell(single);
        at += 2;
      }

      any = true;
    } else {
      written += characters[at] ?? "";
    }
  }

  return { any, text: written };
};

/**
 * The probes an arm that reads `e` as Euler's number adds for a text: each exponential of `e`
 * written as `\exp` and as a power of `e`, each due full marks; and the variable reading of `e`
 * (another letter in its place) and its decimal approximation, neither due them. None for an arm
 * that reads `e` as a variable, or a text with no exponential of `e`.
 *
 * @param letterE - The arm's reading of `e`.
 * @param text - The text, as tex-normal writes it.
 * @param spare - A letter the text does not use, none where there is none.
 * @param framed - The text a respelled text stands in, as a probe writes it.
 * @returns The credited and the withheld probes.
 */
const eulerProbes = (
  letterE: LetterE,
  text: string,
  spare: string | undefined,
  framed: (inner: string) => string,
): {
  readonly credit: readonly (readonly [string, string])[];
  readonly withheld: readonly (readonly [string, string])[];
} => {
  const exp = respelled(text, { kind: "exp" });
  if (letterE !== "e-euler" || !exp.any) {
    return { credit: [], withheld: [] };
  }

  return {
    credit: [
      ["e's powers written as \\exp", framed(exp.text)],
      ["\\exp written as e's powers", framed(respelled(text, { kind: "power" }).text)],
    ],
    withheld: [
      ...(spare === undefined
        ? []
        : [
            [
              "e read as a variable",
              framed(respelled(text, { base: spare, kind: "base" }).text),
            ] as const,
          ]),
      ["e as a decimal", framed(respelled(text, { base: "2.718281828", kind: "base" }).text)],
    ],
  };
};

/**
 * The probes of an expression arm.
 *
 * @param domain - The arm.
 * @param key - The key's text.
 * @returns The probes.
 */
const expressionProbes = (
  domain: Extract<ResponseDomain, { readonly kind: "expression" }>,
  key: string,
): readonly Probe[] => {
  const normal = texNormal(key);
  const read = readMath(key);
  const names = read === undefined ? [] : namesOf(read, { euler: domain.letterE === "e-euler" });
  const [first] = names;
  const spare = spareLetter(normal, names);
  const euler = eulerProbes(domain.letterE, normal, spare, (inner) => inner);

  return probesFrom(
    [
      ["the key", key],
      ["the key in brackets", `\\left(${normal}\\right)`],
      ["the key times 1", `1\\cdot\\left(${normal}\\right)`],
      ...euler.credit,
    ],
    [
      ["a blank", ""],
      ...euler.withheld,
      ...wrongValues(domain, key, [
        ["the key plus 1", `\\left(${normal}\\right)+1`],
        ["twice the key", `2\\left(${normal}\\right)`],
      ]),
      ...(first === undefined || spare === undefined
        ? []
        : [["a wrong variable", renamed(normal, first, spare)] as const]),
    ],
  );
};

/**
 * The probes of an equation arm: the key, its dependent spellings, function notation, its sides
 * reversed and its expression alone where the arm allows them; a wrong value, a wrong variable, a
 * wrong dependent variable, a wrong argument, the sides reversed and the expression alone where it
 * does not, and a blank.
 *
 * @param domain - The arm.
 * @param key - The key's text.
 * @returns The probes.
 */
const equationProbes = (
  domain: Extract<ResponseDomain, { readonly kind: "equation" }>,
  key: string,
): readonly Probe[] => {
  const [left = "", right = ""] = texNormal(key).split("=");
  const keyedLeft = domain.dependent.includes(left.trim());
  const dependent = (keyedLeft ? left : right).trim();
  const expression = (keyedLeft ? right : left).trim();
  const read = readMath(expression);
  const names = read === undefined ? [] : namesOf(read, { euler: domain.letterE === "e-euler" });
  const [first] = names;
  const spare = spareLetter(texNormal(key), [...names, ...domain.dependent]);
  const oriented = (side: string, other: string, asKeyed: boolean): string =>
    keyedLeft === asKeyed ? `${side}=${other}` : `${other}=${side}`;
  const reversed = domain.sides === "either";
  const bare = domain.left === "optional";
  const notation = names.length === 0 ? [] : [`${dependent}(${names.join(",")})`];
  const euler = eulerProbes(domain.letterE, expression, spare, (inner) =>
    oriented(dependent, inner, true),
  );

  return probesFrom(
    [
      ["the key", key],
      ...euler.credit,
      ...domain.dependent.map(
        (spelling) => [`the spelling ${spelling}`, oriented(spelling, expression, true)] as const,
      ),
      ...notation.map((side) => ["function notation", oriented(side, expression, true)] as const),
      ["the expression in brackets", oriented(dependent, `\\left(${expression}\\right)`, true)],
      ...(reversed
        ? [["the sides reversed", oriented(dependent, expression, false)] as const]
        : []),
      ...(bare ? [["the expression alone", expression] as const] : []),
    ],
    [
      ["a blank", ""],
      ...euler.withheld,
      ...wrongValues(domain, key, [
        ["a wrong value", oriented(dependent, `\\left(${expression}\\right)+1`, true)],
        ["a wrong base", oriented(dependent, `2\\left(${expression}\\right)`, true)],
      ]),
      ...(first === undefined || spare === undefined
        ? []
        : [
            [
              "a wrong variable",
              oriented(dependent, renamed(expression, first, spare), true),
            ] as const,
            ["a wrong argument", oriented(`${dependent}(${spare})`, expression, true)] as const,
          ]),
      ...(spare === undefined
        ? []
        : [["a wrong dependent variable", oriented(spare, expression, true)] as const]),
      ...(reversed
        ? []
        : [["the sides reversed", oriented(dependent, expression, false)] as const]),
      ...(bare ? [] : [["the expression alone", expression] as const]),
    ],
  );
};

/**
 * The probes of a solutions arm: the key, its sides reversed, both sides doubled and the equation
 * moved to one side; a blank, a wrong value, one side alone and a wrong variable.
 *
 * @param domain - The arm.
 * @param key - The key's text.
 * @returns The probes.
 */
const solutionsProbes = (
  domain: Extract<ResponseDomain, { readonly kind: "solutions" }>,
  key: string,
): readonly Probe[] => {
  const normal = texNormal(key);
  const [left = "", right = ""] = normal.split("=");
  const read = readMath(key);
  const [first] = read === undefined ? [] : namesOf(read, { euler: false });
  const spare = spareLetter(normal, first === undefined ? [] : [first]);

  return probesFrom(
    [
      ["the key", key],
      ["the sides reversed", `${right}=${left}`],
      ["both sides doubled", `2\\left(${left}\\right)=2\\left(${right}\\right)`],
      ["one side", `${left}-\\left(${right}\\right)=0`],
    ],
    [
      ["a blank", ""],
      ["one side alone", left],
      ...wrongValues(domain, key, [["a wrong value", `${left}=\\left(${right}\\right)+1`]]),
      ...(first === undefined || spare === undefined
        ? []
        : [["a wrong variable", renamed(normal, first, spare)] as const]),
    ],
  );
};

/**
 * The probes of a number arm: the key, and in brackets; a blank, a value past the tolerance, and
 * the key's value in another form where the arm asks for one.
 *
 * @param domain - The arm.
 * @param key - The key's text.
 * @returns The probes.
 */
const numberProbes = (
  domain: Extract<ResponseDomain, { readonly kind: "number" }>,
  key: string,
): readonly Probe[] => {
  const tree = readMath(key);
  const form = tree === undefined ? undefined : keyForm(tree, { euler: false });
  const value = form === undefined ? undefined : rationalOf(form);
  const tolerance = decimalOf(String(domain.tolerance));
  const normal = texNormal(key);
  const step =
    tolerance === undefined || atMost(rational(2n * tolerance.n, tolerance.d), rational(1n, 1n))
      ? rational(1n, 1n)
      : rational(2n * tolerance.n, tolerance.d);
  const past =
    value === undefined
      ? []
      : [texOf(rational(value.n * step.d + step.n * value.d, value.d * step.d))];
  const otherForm =
    value === undefined || domain.form === "any"
      ? []
      : [
          domain.form === "fraction" || domain.form === "mixed-number"
            ? (decimalWritten(value) ?? texOf(value))
            : `\\frac{${String(2n * value.n)}}{${String(2n * value.d)}}`,
        ];

  return probesFrom(
    [
      ["the key", key],
      ["the key in brackets", `\\left(${normal}\\right)`],
    ],
    [
      ["a blank", ""],
      ...wrongValues(
        domain,
        key,
        past.map((text) => ["a value past the tolerance", text] as const),
      ),
      ...wrongValues(
        domain,
        key,
        otherForm.map((text) => ["the value in another form", text] as const),
      ),
    ],
  );
};

/**
 * A rational as TeX writes it: an integer numeral, or a fraction with its sign before it.
 *
 * @param value - The rational.
 * @returns Its text.
 */
const texOf = (value: Rational): string => {
  if (value.d === 1n) {
    return String(value.n);
  }

  const sign = value.n < 0n ? "-" : "";
  const magnitude = value.n < 0n ? -value.n : value.n;

  return `${sign}\\frac{${String(magnitude)}}{${String(value.d)}}`;
};

/**
 * A rational as a decimal numeral, where its denominator has no prime but 2 and 5.
 *
 * @param value - The rational.
 * @returns Its numeral, or none.
 */
const decimalWritten = (value: Rational): string | undefined => {
  let rest = value.d;
  let places = 0;
  for (const prime of [2n, 5n]) {
    let count = 0;
    while (rest % prime === 0n) {
      rest /= prime;
      count += 1;
    }

    places = Math.max(places, count);
  }

  if (rest !== 1n) {
    return undefined;
  }

  const scaled = (value.n * 10n ** BigInt(places)) / value.d;
  const sign = scaled < 0n ? "-" : "";
  const digits = String(scaled < 0n ? -scaled : scaled).padStart(places + 1, "0");
  const point = digits.length - places;

  return places === 0
    ? `${sign}${digits}`
    : `${sign}${digits.slice(0, point)}.${digits.slice(point)}`;
};

/**
 * The places of a bracketed text's commas outside every inner bracket, and its inner text.
 *
 * @param text - The text, as tex-normal writes it.
 * @returns Its brackets and its members' texts, or none where it is not bracketed.
 */
const bracketedOf = (
  text: string,
):
  | { readonly close: string; readonly members: readonly string[]; readonly open: string }
  | undefined => {
  const characters = Array.from(text.trim());
  const open = characters[0];
  const close = characters.at(-1);
  if (open === undefined || close === undefined || characters.length < 3) {
    return undefined;
  }

  const members: string[] = [];
  let depth = 0;
  let member = "";
  for (const character of characters.slice(1, -1)) {
    if (character === "(" || character === "[" || character === "{") {
      depth += 1;
    } else if (character === ")" || character === "]" || character === "}") {
      depth -= 1;
    }

    if (character === "," && depth === 0) {
      members.push(member);
      member = "";
    } else {
      member += character;
    }
  }

  members.push(member);

  return { close, members, open };
};

/**
 * The other bracket of a pair: `(` for `[`, and so on.
 */
const otherBracket: Readonly<Record<string, string>> = { "(": "[", ")": "]", "[": "(", "]": ")" };

/**
 * The probes of a tuple or an interval arm: the key and the key spaced; a blank, each bracket
 * changed, the first member wrong, and for a tuple its members reversed and its last left out.
 *
 * @param domain - The arm.
 * @param key - The key's text.
 * @returns The probes.
 */
const bracketedProbes = (domain: ResponseDomain, key: string): readonly Probe[] => {
  const parts = bracketedOf(texNormal(key));
  if (parts === undefined) {
    return probesFrom([["the key", key]], [["a blank", ""]]);
  }

  const { close, members, open } = parts;
  const written = (opening: string, inner: readonly string[], closing: string): string =>
    `${opening}${inner.join(",")}${closing}`;
  const [first = "", ...rest] = members;

  return probesFrom(
    [
      ["the key", key],
      ["the key spaced", `${open}${members.map((member) => member.trim()).join(", ")}${close}`],
    ],
    [
      ["a blank", ""],
      ["the opening bracket changed", written(otherBracket[open] ?? open, members, close)],
      ["the closing bracket changed", written(open, members, otherBracket[close] ?? close)],
      ...wrongValues(domain, key, [
        ["the first member wrong", written(open, [`\\left(${first}\\right)+1`, ...rest], close)],
        ...(domain.kind === "tuple"
          ? [
              ["the members reversed", written(open, members.toReversed(), close)] as const,
              ["the last member left out", written(open, members.slice(0, -1), close)] as const,
            ]
          : []),
      ]),
    ],
  );
};

/**
 * The probes of a quantity arm: the key, and its unit written without a space; a blank, a value
 * past the tolerance, and the numeral alone.
 *
 * @param domain - The arm.
 * @param key - The key's text.
 * @returns The probes.
 */
const quantityProbes = (
  domain: Extract<ResponseDomain, { readonly kind: "quantity" }>,
  key: string,
): readonly Probe[] => {
  const read = quantity(normalizeSpace(texNormal(key)));
  if (read?.rest === undefined) {
    return probesFrom([["the key", key]], [["a blank", ""]]);
  }

  const { numeral } = read;

  return probesFrom(
    [
      ["the key", key],
      ["the unit unspaced", `${numeral}${read.rest}`],
    ],
    [
      ["a blank", ""],
      ["the numeral alone", numeral],
      ...wrongValues(domain, key, [
        [
          "a value past the tolerance",
          `${String(read.value + Math.max(1, 2 * domain.tolerance))} ${read.rest}`,
        ],
      ]),
    ],
  );
};

/**
 * The probes of an exact-text arm: the key, padded, and in capitals where case is folded; a blank,
 * the key with a letter added, and its case swapped where case is compared.
 *
 * @param domain - The arm.
 * @param key - The key's text.
 * @returns The probes.
 */
const textProbes = (
  domain: Extract<ResponseDomain, { readonly kind: "exact-text" }>,
  key: string,
): readonly Probe[] => {
  const swapped = Array.from(key)
    .map((character) =>
      character === character.toUpperCase() ? character.toLowerCase() : character.toUpperCase(),
    )
    .join("");
  const folds = domain.letterCase === "case-insensitive";

  return probesFrom(
    [
      ["the key", key],
      ["the key padded", `  ${key}  `],
      ...(folds && swapped !== key ? [["the key's case swapped", swapped] as const] : []),
    ],
    [
      ["a blank", ""],
      ["the key with a letter added", `${key}x`],
      ...(!folds && swapped !== key ? [["the key's case swapped", swapped] as const] : []),
    ],
  );
};

/**
 * The generated probes of an arm over its key: the key and its equivalents, each due full marks,
 * and its wrong forms and a blank, none due them.
 *
 * @param domain - The arm.
 * @param key - The key's text.
 * @returns The probes.
 */
export const probesOf = (domain: ResponseDomain, key: string): readonly Probe[] => {
  switch (domain.kind) {
    case "number": {
      return numberProbes(domain, key);
    }
    case "expression": {
      return expressionProbes(domain, key);
    }
    case "equation": {
      return equationProbes(domain, key);
    }
    case "solutions": {
      return solutionsProbes(domain, key);
    }
    case "tuple":
    case "interval": {
      return bracketedProbes(domain, key);
    }
    case "quantity": {
      return quantityProbes(domain, key);
    }
    case "exact-text": {
      return textProbes(domain, key);
    }
  }
};

/**
 * A response's key as the declaration states it: its one single string.
 *
 * @param item - The item.
 * @param response - The response.
 * @returns The key's text, or none.
 */
const keyOf = (item: CompiledItem, response: string): string | undefined => {
  const declaration = item.declarations.get(response);
  const correct = declaration?.role === "response" ? declaration.correct : undefined;

  return correct?.kind === "single" && correct.base === "string" ? correct.value : undefined;
};

/**
 * Every response's value with every response at its key, the one probed at a probe's text.
 *
 * @param item - The item.
 * @param response - The probed response.
 * @param text - The probe's text, empty for a blank.
 * @returns The responses.
 */
const answerOf = (item: CompiledItem, response: string, text: string): ReadonlyMap<string, Value> =>
  new Map(
    [...item.declarations].flatMap(([identifier, declaration]) => {
      if (declaration.role !== "response") {
        return [];
      }

      return [
        [
          identifier,
          identifier === response ? textValue("string", text) : declaration.correct,
        ] as const,
      ];
    }),
  );

/**
 * A number's value as SCORE holds it.
 *
 * @param value - SCORE's value.
 * @returns Its number, 0 for NULL.
 */
const scoreOf = (value: Value | undefined): number | undefined => {
  if (value === undefined || value.kind === "null") {
    return 0;
  }

  if (value.kind !== "single") {
    return undefined;
  }

  if (value.base === "float") {
    return value.value;
  }

  return value.base === "integer" ? Number(value.value) : undefined;
};

/**
 * The SCORE an item's own processing gives one answer, graded as a stateless service grades it: a
 * fresh session, its take, the responses posted.
 *
 * @param item - The item.
 * @param responses - Every response's value.
 * @returns The SCORE, or none where the grade is not done.
 */
const scoreGiven = (
  item: CompiledItem,
  responses: ReadonlyMap<string, Value>,
): number | undefined => {
  const seed = processingSeed("authored", "item", item.identifier);
  const take = takeItem(item, seed, new Map(), new Map());
  if ("failure" in take) {
    return undefined;
  }

  const grade = gradeAnswer({
    answered: { item, kind: "item" },
    context: new Map(),
    evaluations: new Map(),
    readAt: { microseconds: 1n },
    responses: { kind: "posted", values: responses },
    session: { duration: 0, numAttempts: 0n, prior: { kind: "none" }, seed, take },
  });
  if ("failure" in grade || grade.result.kind !== "done") {
    return undefined;
  }

  return scoreOf(grade.result.outcomes.get("SCORE"));
};

/**
 * The grading proof of an item's arms: each arm's probes graded by the item's own processing,
 * every other response at its key, full marks due exactly the credit probes.
 *
 * @param item - The compiled item.
 * @param arms - Its arms.
 * @returns The proof's refusals, none where it holds.
 */
export const gradingProofOf = (
  item: CompiledItem,
  arms: readonly Arm[],
): readonly AuthoredRefusal[] => {
  const full = item.maximum;
  if (full === undefined) {
    return arms.length === 0 ? [] : [{ law: "no-maximum" }];
  }

  return arms.flatMap(({ domain, response }): AuthoredRefusal[] => {
    const key = keyOf(item, response);
    if (key === undefined) {
      return [];
    }

    return probesOf(domain, key).flatMap((probe): AuthoredRefusal[] => {
      const score = scoreGiven(item, answerOf(item, response, probe.text));
      if (score === undefined) {
        return [{ law: "grading-proof", probe, response, why: "not-done" }];
      }

      const credited = score >= full;
      if (credited === probe.credit) {
        return [];
      }

      return [
        { law: "grading-proof", probe, response, why: probe.credit ? "withheld" : "credited" },
      ];
    });
  });
};

/**
 * Every refusal of an authored item but the attribute law (plate's): its compile, the legacy
 * operators, its keyed text entries' arms and its grading proof.
 *
 * @param root - The item's `qti-assessment-item`, each element at its `start`.
 * @param digest - The stored document's digest.
 * @param rubrics - The rubric versions its package's publication carries, which its `rubric-score`
 *   calls compile against (`noRubrics` for content that applies none).
 * @returns The refusals, none where the item holds to the profile.
 */
export const authoredRefusalsOf = (
  root: XmlElement,
  digest: Digest,
  rubrics: Rubrics,
): readonly AuthoredRefusal[] => {
  const legacy = legacyRefusals(root);
  const { arms, refusals } = armLaws(root);
  const unarmed = unarmedRefusals(root, new Set(responseDomainsOf(root).keys()));
  const compiled = compileItem(root, digest, rubrics);
  const proof = compiled.ok
    ? [
        ...compiled.value.warnings.map(({ detail }) => ({ detail, law: "key-short" }) as const),
        ...gradingProofOf(compiled.value, arms),
      ]
    : [
        {
          code: compiled.refusal.code,
          detail: compiled.refusal.detail,
          law: "uncompiled",
          place: compiled.refusal.place,
        } as const,
      ];

  return [...legacy, ...unarmed, ...refusals, ...proof];
};

/**
 * A refusal in words, for the host that reports it: what broke and the repair.
 *
 * @param refusal - The refusal.
 * @returns Its words.
 */
export const authoredRefusalText = (refusal: AuthoredRefusal): string => {
  switch (refusal.law) {
    case "uncompiled": {
      return `The item does not compile (${refusal.code} at element ${String(refusal.place)}: ${refusal.detail}), so no grading proof can run; fix it as the refusal says.`;
    }
    case "key-short": {
      return `The item's own key does not earn its maximum (${refusal.detail}); new content earns its maximum at its key.`;
    }
    case "legacy-equivalence": {
      return `Element ${String(refusal.place)} calls ${refusal.operator}, which new content may not call; grade the entry with equivalent and its declared response domain.`;
    }
    case "unarmed-entry": {
      return `The keyed text entry of ${refusal.response} (element ${String(refusal.place)}) declares no response domain; grade it with one equivalent call naming its domain.`;
    }
    case "arm-shape": {
      return `The equivalent call at element ${String(refusal.place)} breaks its shape (${refusal.shape}): write it as the response's qti-variable, the response's qti-correct and a domain literal, once a response, of a response declared single and string.`;
    }
    case "math-string-list": {
      return `The math entry of ${refusal.response} keeps a string list beside its arm (${refusal.list}, element ${String(refusal.place)}); state one correct value, no mapping, and read the response only through its arm.`;
    }
    case "no-maximum": {
      return "The item declares no full marks, so its grading proof has nothing to hold its grades to; declare SCORE's normal-maximum.";
    }
    case "grading-proof": {
      const due = refusal.probe.credit ? "full marks" : "less than full marks";
      const given =
        refusal.why === "not-done"
          ? "a grade that is not done"
          : refusal.why === "withheld"
            ? "less"
            : "full marks";

      return `The item's own processing gave the entry ${refusal.response}'s probe "${refusal.probe.probes}" (${JSON.stringify(refusal.probe.text)}) ${given}, where ${due} are due: correct its key, its declared domain or its response processing so its key and every equivalent earn full marks and no wrong form does.`;
    }
  }
};
