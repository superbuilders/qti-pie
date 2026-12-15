/**
 * The compiler of a stored document: an item (`qti-assessment-item`) or a test
 * (`qti-assessment-test`) into its compiled program, every expression typed and every reference
 * resolved, or the first refusal. The compiler is pure, so the shell caches a program by its
 * document's digest.
 *
 * @module
 */
import { collapsed } from "@qti-pie/crust/text.ts";
import { regex } from "arkregex";
import type { Digest } from "#processing/value.ts";
import type { Expression, ExpressionKind, VariableRef } from "#processing/ir.ts";
import { gatesOf, interactionsOf, repeatedChoice } from "#processing/compile/body.ts";
import { resolveArea } from "#processing/compile/area.ts";
import type { ImageSize } from "#processing/compile/area.ts";
import type { Interaction } from "#processing/compile/body.ts";
import { childNamed, childrenNamed, declarationsOf } from "#processing/compile/declarations.ts";
import { mappedRangeOf } from "#processing/compile/mapped-range.ts";
import { expressionCompiler } from "#processing/compile/expression.ts";
import { earningKey, enterableKey } from "#processing/compile/key.ts";
import { scoreWithinMaximum } from "#processing/compile/score-laws.ts";
import { outcomeRulesOf, responseRulesOf, templateRulesOf } from "#processing/compile/rules.ts";
import { testLawsOf } from "#processing/compile/test-laws.ts";
import { scoreReadMappings } from "#processing/compile/score-reads.ts";
import type { RulesContext } from "#processing/compile/rules.ts";
import { readBoolean, readDouble, readSingle } from "#processing/lexical.ts";
import { markingOf } from "#processing/marking.ts";
import { checked, refused } from "#processing/operators/operator.ts";
import type {
  Checked,
  CompileContext,
  DeclaredResponse,
  OperatorTable,
} from "#processing/operators/operator.ts";
import { declarationOf, declaredAs } from "#processing/program.ts";
import type {
  CompiledItem,
  CompiledItemRef,
  CompiledTest,
  Declaration,
  ResponseRule,
} from "#processing/program.ts";
import type { CustomOperator, OperatorNames } from "#processing/operator.ts";
import type { Demand, OperatorSite } from "#processing/run.ts";
import { customOperatorOf } from "#processing/registry.ts";
import {
  maximumOf,
  rubricBlockMisfit,
  rubricBlockMismatch,
  noRubrics,
  rubricKey,
  rubricMisfit,
} from "#processing/rubric.ts";
import { rubricForms } from "#processing/rubric.schema.ts";
import type { Rubric, RubricBlock, RubricNode, Rubrics } from "#processing/rubric.ts";
import { publishedTemplates } from "#processing/templates.generated.ts";
import { optionalName } from "#processing/operators/attributes.ts";
import { documentMatchers } from "#processing/operators/strings.ts";
import { attributeOf, qtiChildren, qtiNamespace, textOf } from "#processing/xml.ts";
import type { XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * The two prefixes a published template is named under (reading `built-in-templates`).
 */
const templatePrefixes = [
  "https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/",
  "https://www.imsglobal.org/question/qti_v3p0/rptemplates/",
] as const;

/**
 * The published template a `template` URI names: one of the two prefixes followed by the template's
 * name, with or without `.xml`, its white space collapsed (reading `built-in-templates`).
 *
 * @param uri - The URI as written.
 * @returns The template's `qti-response-processing`, or `undefined` where it names none.
 */
export const publishedTemplate = (uri: string): XmlElement | undefined => {
  const written = collapsed(uri);
  const prefix = templatePrefixes.find((each) => written.startsWith(each));
  if (prefix === undefined) {
    return undefined;
  }

  const file = written.slice(prefix.length);
  const name = file.endsWith(".xml") ? file.slice(0, -".xml".length) : file;

  return Object.hasOwn(publishedTemplates, name)
    ? Object.entries(publishedTemplates).find(([each]) => each === name)?.[1]
    : undefined;
};

/**
 * The refusal of a response processing the package cannot resolve, so no item is served with its
 * outcomes left at their defaults: where no rules are written inline and `template` names none of
 * QTI 3.0.1's published templates, a `template-location` (where to fetch the rules of a template
 * the delivery system does not know; the package fetches nothing), else the unknown `template`
 * (reading `built-in-templates`). A published template compiles to its rules, its
 * `template-location` a hint the package never needs; rules written inline compile as written;
 * no response processing at all is no rules.
 *
 * @param processing - The item's `qti-response-processing`.
 * @param place - Where it stands.
 * @param inline - How many rules it writes.
 * @param uri - Its `template`, if any.
 * @param template - The published template `uri` names, if any.
 * @returns The refusal, or `undefined` where the processing resolves.
 */
const unresolvedProcessing = (
  processing: XmlElement,
  place: number,
  inline: number,
  uri: string | undefined,
  template: XmlElement | undefined,
): Checked<never> | undefined => {
  const location = attributeOf(processing, "template-location");
  if (location !== undefined && inline === 0 && template === undefined) {
    return refused(
      "template-location",
      place,
      `write the response processing inline or name a published template: the package fetches no template-location (${location})`,
    );
  }

  return inline === 0 && uri !== undefined && template === undefined
    ? refused(
        "unknown-template",
        place,
        `name one of QTI 3.0.1's published response processing templates, or write the rules inline: ${uri} is none`,
      )
    : undefined;
};

/**
 * The elements a response processing reads a response through: its value, its correct response, its
 * default, and its mapping (§5.113, §5.21, §5.38, §5.83, §5.84).
 */
const responseReaders: ReadonlySet<string> = new Set([
  "qti-correct",
  "qti-default",
  "qti-map-response",
  "qti-map-response-point",
  "qti-variable",
]);

/**
 * Every response identifier a response processing's rules read: each a reader names, and every
 * response of the item where a rule holds an operator answered from the item whole (a recorded
 * operator with no operands, whose service is posted every response: an outside grader).
 *
 * @param rules - The rules, as written.
 * @param parts - The item's scored responses.
 * @param wholeItem - Whether an element is an operator answered from the item whole.
 * @returns The identifiers they read.
 */
const responsesRead = (
  rules: readonly XmlElement[],
  parts: readonly string[],
  wholeItem: (element: XmlElement) => boolean,
): ReadonlySet<string> => {
  const read = new Set<string>();
  const pending = [...rules];
  for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
    const identifier = attributeOf(next, "identifier");
    if (responseReaders.has(next.local) && identifier !== undefined) {
      read.add(collapsed(identifier));
    }

    if (wholeItem(next)) {
      return new Set(parts);
    }

    for (const child of qtiChildren(next)) {
      pending.push(child);
    }
  }

  return read;
};

/**
 * What a response processing's rules set an outcome to.
 */
interface Settings {
  /**
   * Each constant the rules set it to.
   */
  readonly constants: readonly number[];
  /**
   * Whether they also set it to anything else, or look it up.
   */
  readonly computed: boolean;
}

/**
 * What a response processing's rules set an outcome to: each constant (`qti-set-outcome-value`
 * whose one child is a `qti-base-value` naming a finite number), and whether they also set it to
 * anything else or look it up (`qti-lookup-outcome-value`).
 *
 * @param rules - The rules, as written or as the published template writes them.
 * @param identifier - The outcome.
 * @returns Its constants and whether it is set by anything else.
 */
const settingsOf = (rules: readonly XmlElement[], identifier: string): Settings => {
  const constants: number[] = [];
  let computed = false;
  const pending = [...rules];
  for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
    const target = collapsed(attributeOf(next, "identifier") ?? "");
    if (next.local === "qti-lookup-outcome-value" && target === identifier) {
      computed = true;
    } else if (next.local === "qti-set-outcome-value" && target === identifier) {
      const [only, ...rest] = qtiChildren(next);
      const written = only?.local === "qti-base-value" ? Number(textOf(only)) : Number.NaN;
      if (rest.length === 0 && Number.isFinite(written)) {
        constants.push(written);
      } else {
        computed = true;
      }
    }

    for (const child of qtiChildren(next)) {
      pending.push(child);
    }
  }

  return { computed, constants };
};

/**
 * Whether rules map a response anywhere (`qti-map-response`, `qti-map-response-point`, §5.83,
 * §5.84).
 *
 * @param rules - The rules.
 * @returns Whether they do.
 */
const mapsResponse = (rules: readonly XmlElement[]): boolean => {
  const pending = [...rules];
  for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
    if (next.local === "qti-map-response" || next.local === "qti-map-response-point") {
      return true;
    }

    for (const child of qtiChildren(next)) {
      pending.push(child);
    }
  }

  return false;
};

/**
 * What a response processing's rules set SCORE to: each constant it sets SCORE to, and whether it
 * also sets SCORE to anything else or maps a response, which makes its score able to fall between
 * its constants.
 *
 * @param rules - The rules, as written or as the published template writes them.
 * @returns Its constants and whether it scores by anything else.
 */
const scoreSettings = (rules: readonly XmlElement[]): Settings => {
  const settings = settingsOf(rules, "SCORE");

  return { computed: settings.computed || mapsResponse(rules), constants: settings.constants };
};

/**
 * SCORE where it is declared as QTI's score is: one single float or integer outcome (§5.108).
 *
 * @param declaration - The declaration named SCORE, if any.
 * @returns It, or `undefined` where it is no such outcome.
 */
const numericScore = (declaration: Declaration | undefined): Declaration | undefined =>
  declaration?.role === "outcome" &&
  declaration.type.cardinality === "single" &&
  (declaration.type.base === "float" || declaration.type.base === "integer")
    ? declaration
    : undefined;

/**
 * A multi-part item's parts each declared: its rules written inline, since every published
 * template reads `RESPONSE` alone, and reading every part (§5.113).
 *
 * @param parts - Its scored responses.
 * @param rules - The rules written inline.
 * @param template - The published template it names, if any.
 * @param processing - Its `qti-response-processing`.
 * @param wholeItem - Whether an element is an operator answered from the item whole.
 * @returns The parts, or the refusal.
 */
const partsDeclared = (
  parts: readonly string[],
  rules: readonly XmlElement[],
  template: XmlElement | undefined,
  processing: XmlElement,
  wholeItem: (element: XmlElement) => boolean,
): Checked<readonly string[]> => {
  if (parts.length <= 1) {
    return checked(parts);
  }

  if (template !== undefined) {
    return refused(
      "undeclared-scoring",
      processing.start,
      `declare how each of the item's ${String(parts.length)} parts scores: write the response processing inline, since a published template scores RESPONSE alone (QTI 3.0.1 §5.113)`,
    );
  }

  const read = responsesRead(rules, parts, wholeItem);
  const unread = parts.filter((part) => !read.has(part));

  return unread.length === 0
    ? checked(parts)
    : refused(
        "undeclared-scoring",
        processing.start,
        `declare how every part scores: the response processing reads no ${unread.join(", ")} (QTI 3.0.1 §5.113)`,
      );
};

/**
 * An all-or-nothing item's maximum: the one constant above 0 its rules set SCORE to, which a
 * declared `normal-maximum` must equal. A MAXSCORE it declares neither bounds nor refuses it: the
 * constant is its maximum and its full marks (reading `declared-maximum`).
 *
 * @param award - The constant above 0, if any.
 * @param normalMaximum - SCORE's `normal-maximum`, if declared.
 * @param processing - Its `qti-response-processing`.
 * @returns The maximum, or the refusal.
 */
const awardOf = (
  award: number | undefined,
  normalMaximum: number | undefined,
  processing: XmlElement,
): Checked<number> => {
  if (award === undefined) {
    return refused(
      "undeclared-scoring",
      processing.start,
      "declare what the item awards: its response processing sets SCORE to no value above 0 (QTI 3.0.1 §5.113)",
    );
  }

  return normalMaximum === undefined || normalMaximum === award
    ? checked(award)
    : refused(
        "undeclared-scoring",
        processing.start,
        "declare one maximum: SCORE's normal-maximum is not the constant the response processing awards (QTI 3.0.1 §5.108)",
      );
};

/**
 * An item's declared maximum, as the scoring law reads it: a number, none, or a MAXSCORE that
 * states no one maximum (why, as the refusal names it).
 */
type DeclaredMaximum =
  | { readonly kind: "declared"; readonly value: number }
  | { readonly kind: "none" }
  | { readonly kind: "unstated"; readonly detail: string };

/**
 * MAXSCORE where it states an item's maximum: "Items that declare a maximum score (in multiple
 * response choice interactions, for example) should do so by declaring the MAXSCORE variable.
 * MAXSCORE MUST be a float." (QTI 3.0.1, OutcomeDeclaration). A single float MAXSCORE states it by
 * the constant its `qti-default-value` holds, where that is finite and above 0, or by the constant
 * its response processing sets it to (`qti-set-outcome-value` of one `qti-base-value`); where both
 * are written they are one number. A MAXSCORE its rules compute (any other expression, or a
 * lookup), set to two constants on two paths, or set to a constant other than its default above 0,
 * states no one maximum (reading `declared-maximum`). Any other MAXSCORE (not a single float, or
 * neither a default above 0 nor a set) declares none, as does a stated constant not above 0.
 *
 * @param declaration - The declaration named MAXSCORE, if any.
 * @param rules - The item's response processing, as written or as its template writes it.
 * @returns What it declares.
 */
const maxScoreOf = (
  declaration: Declaration | undefined,
  rules: readonly XmlElement[],
): DeclaredMaximum => {
  if (
    declaration?.role !== "outcome" ||
    declaration.type.cardinality !== "single" ||
    declaration.type.base !== "float"
  ) {
    return { kind: "none" };
  }

  const written = declaration.default;
  const byDefault =
    written.kind === "single" &&
    written.base === "float" &&
    Number.isFinite(written.value) &&
    written.value > 0
      ? written.value
      : undefined;
  const settings = settingsOf(rules, "MAXSCORE");
  const set = [...new Set(settings.constants)];
  if (settings.computed) {
    return {
      detail:
        "state the item's maximum as a constant: its response processing computes MAXSCORE (reading `declared-maximum`)",
      kind: "unstated",
    };
  }

  const [first, ...others] = set;
  if (
    others.length > 0 ||
    (first !== undefined && byDefault !== undefined && first !== byDefault)
  ) {
    return {
      detail: `state one maximum: MAXSCORE is ${[...(byDefault === undefined ? [] : [byDefault]), ...set].map(String).join(" and ")} on different paths (reading \`declared-maximum\`)`,
      kind: "unstated",
    };
  }

  const stated = first ?? byDefault;

  return stated !== undefined && stated > 0
    ? { kind: "declared", value: stated }
    : { kind: "none" };
};

/**
 * An item's declared maximum: SCORE's `normal-maximum` (§5.108), or, failing that, the maximum
 * MAXSCORE states (`maxScoreOf`), QTI's two declarations of an item's maximum. Where it declares
 * both, `normal-maximum` governs, whatever MAXSCORE says (reading `declared-maximum`).
 *
 * @param declarations - The item's declarations.
 * @param rules - Its response processing, as written or as its template writes it.
 * @returns What it declares.
 */
const declaredMaximumOf = (
  declarations: ReadonlyMap<string, Declaration>,
  rules: readonly XmlElement[],
): DeclaredMaximum => {
  const normalMaximum = declarationOf(declarations, "SCORE", "outcome")?.normalMaximum;

  return normalMaximum === undefined
    ? maxScoreOf(declarations.get("MAXSCORE"), rules)
    : { kind: "declared", value: normalMaximum };
};

/**
 * A maximum where the law takes it as declared or as none: a MAXSCORE that states no one maximum
 * gives none (reading `declared-maximum`).
 *
 * @param declared - The declared maximum.
 * @returns Its number, if any.
 */
const declaredOrNone = (declared: DeclaredMaximum): number | undefined =>
  declared.kind === "declared" ? declared.value : undefined;

/**
 * A partial-capable item's maximum: its declared maximum (`declaredMaximumOf`), above 0, with
 * every mapping SCORE reads giving only values within it: the range `mappedRangeOf` proves of the
 * response, from its entries, its default, the values its interaction presents and the most it
 * holds, held for a container to its `lower-bound` and `upper-bound`, each unbounded where
 * unwritten (§5.88.1, §5.88.2), lies within [0, maximum] (reading `mapping-bounds`). A mapping
 * SCORE reads by no path moves no credit and keeps its own bounds (reading
 * `score-read-mappings`).
 *
 * @param stated - The item's declared maximum.
 * @param declarations - The item's declarations.
 * @param scored - The responses whose mapping SCORE reads.
 * @param interactions - The item's interactions.
 * @param processing - Its `qti-response-processing`.
 * @returns The maximum, or the refusal.
 */
const partialMaximumOf = (
  stated: DeclaredMaximum,
  declarations: ReadonlyMap<string, Declaration>,
  scored: ReadonlySet<string>,
  interactions: readonly Interaction[],
  processing: XmlElement,
): Checked<number> => {
  if (stated.kind === "unstated") {
    return refused("undeclared-scoring", processing.start, stated.detail);
  }

  const declared = declaredOrNone(stated);
  if (declared === undefined || !(declared > 0)) {
    return refused(
      "undeclared-scoring",
      processing.start,
      "declare the maximum of an item whose credit can be partial: SCORE's normal-maximum above 0, or a single float MAXSCORE stated above 0, by its default or by the constant its response processing sets (reading `declared-maximum`)",
    );
  }

  const outside = [...declarations].flatMap(([identifier, declaration]) => {
    if (
      !scored.has(identifier) ||
      declaration.role !== "response" ||
      declaration.type.cardinality === "record"
    ) {
      return [];
    }

    const response = {
      base: declaration.type.base,
      container: declaration.type.cardinality !== "single",
      interactions: interactions.filter((interaction) => interaction.response === identifier),
    };
    const ranges = [
      ...(declaration.mapping === undefined
        ? []
        : [mappedRangeOf(response, { kind: "mapping", mapping: declaration.mapping })]),
      ...(declaration.areaMapping === undefined
        ? []
        : [mappedRangeOf(response, { areas: declaration.areaMapping, kind: "area" })]),
    ];

    return ranges
      .filter((range) => !(range.lower >= 0 && range.upper <= declared))
      .map((range) => ({ identifier, range }));
  });
  const [first] = outside;
  if (first === undefined) {
    return checked(declared);
  }

  const { identifier, range } = first;
  const endless =
    range.endless && !(Number.isFinite(range.lower) && Number.isFinite(range.upper))
      ? ", since its default-value, or an entry that is not case-sensitive, maps every distinct value it reaches and nothing limits how many values the response holds"
      : "";

  return refused(
    "undeclared-scoring",
    processing.start,
    `bound every mapping within the item's maximum: the mapping of ${identifier} can give from ${String(range.lower)} to ${String(range.upper)}, outside [0, ${String(declared)}]${endless}; write a lower-bound and an upper-bound that hold a container's sum within [0, ${String(declared)}], or entries and a default-value that keep every response it can hold there (reading \`mapping-bounds\`)`,
  );
};

/**
 * A rubric-graded call as the rubric law reads it: its element, the rubric version its literals
 * name where the compile holds it, and the response its essay operand reads.
 */
interface GradedCall {
  readonly element: XmlElement;
  readonly response: string | undefined;
  readonly rubric: Rubric | undefined;
}

/**
 * The rubric-graded calls of rules, wherever they stand in them.
 *
 * @param written - The rules, as written or as their template writes them.
 * @param graded - The call an element is, where it is a rubric-graded one.
 * @returns The calls.
 */
const gradedCallsOf = (
  written: readonly XmlElement[],
  graded: (element: XmlElement) => GradedCall | undefined,
): readonly GradedCall[] => {
  const calls: GradedCall[] = [];
  const pending = [...written];
  for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
    const call = graded(next);
    if (call !== undefined) {
      calls.push(call);
    }

    for (const child of qtiChildren(next)) {
      pending.push(child);
    }
  }

  return calls;
};

/**
 * The rubric law (car C5 R10-QTIPIE, Andy's second email and the rubric design of 2026-12-09: no
 * dummy processing on rubric items; one try): an item whose response processing asks a grader for
 * an essay's judgment against a rubric version (`rubric-score`, a recorded operator that grades
 * against one) is scored by that judgment alone, so its rules are exactly:
 *
 * - One call for each rubric-scored response (the response its essay operand reads): two calls of one
 *   response are refused, so no rule keeps the better of two;
 * - Each call the whole expression of a top-level `qti-set-outcome-value` of a record outcome that no
 *   other rule sets, so the judgment is set once, on every path, never under a condition;
 * - SCORE set by exactly one rule, at the top level: the `score` field (`qti-field-value`) of that
 *   outcome, or, where several responses are rubric-scored, the `qti-sum` of each one's; no
 *   constant, no lookup and no other rule sets it, so no `match_correct` 1 or 0, no dummy 0 and no
 *   blank essay's 0 stands beside the grader (a blank essay is the operator's own zero-check, which
 *   scores 0 with no request);
 * - SCORE's `normal-maximum` the sum of the maximums its rubric versions derive
 *   (`#processing/rubric.ts` maximumOf), which the item declares (§5.108): the rubric's top is full
 *   credit, and no judgment lies outside the credit's range.
 * - Its `qti-rubric-block`s of a rubric text's use (`ext:criteria`, `ext:grading-prompt`), display
 *   only, show its rubric version's text exactly ({@link rubricBlocksOf}), so what a scorer reads
 *   is what the grader judges by: an item that holds any names one version, and the blocks, in
 *   document order, are its text (`#processing/rubric.ts` rubricBlockMismatch). An item that holds
 *   none shows no text to drift.
 *
 * A published template writes no rules, so it holds no grader to be judged here. An Extended Text
 * interaction no grader is asked of (an outside grader's, answered from the item whole; a keyed
 * one, scored as a text entry is) is outside the law. A call whose version the compile does not
 * hold, or whose version does not fit, is refused where the call compiles, so the law leaves it.
 *
 * @param root - The item.
 * @param processing - The item's `qti-response-processing`.
 * @param written - Its rules, as written or as its template writes them.
 * @param declarations - The item's declarations.
 * @param graded - The call an element is, where it is a rubric-graded one.
 * @returns The refusal, or `undefined` where the item keeps the law.
 */
const rubricScoringOf = (
  root: XmlElement,
  processing: XmlElement | undefined,
  written: readonly XmlElement[],
  declarations: ReadonlyMap<string, Declaration>,
  graded: (element: XmlElement) => GradedCall | undefined,
): Checked<never> | undefined => {
  const calls = gradedCallsOf(written, graded);
  const unresolved = calls.some(
    ({ rubric }) => rubric === undefined || rubricMisfit(rubric) !== undefined,
  );
  if (processing === undefined || calls.length === 0 || unresolved) {
    return undefined;
  }

  const refusal = (place: number, detail: string): Checked<never> =>
    refused("undeclared-scoring", place, `score the essay by its rubric alone: ${detail}`);
  const responses = calls.map((call) => call.response);
  const twice = responses.find((response, index) => responses.indexOf(response) !== index);
  if (twice !== undefined) {
    return refusal(
      processing.start,
      `ask its grader once for ${twice}: the response processing calls rubric-score for it more than once`,
    );
  }

  const target = (rule: XmlElement): string => collapsed(attributeOf(rule, "identifier") ?? "");
  const setters = (identifier: string): readonly XmlElement[] => {
    const found: XmlElement[] = [];
    const walk = [...written];
    for (let next = walk.pop(); next !== undefined; next = walk.pop()) {
      if (
        (next.local === "qti-set-outcome-value" || next.local === "qti-lookup-outcome-value") &&
        target(next) === identifier
      ) {
        found.push(next);
      }

      for (const child of qtiChildren(next)) {
        walk.push(child);
      }
    }

    return found;
  };
  const judgments: string[] = [];
  for (const call of calls) {
    const rule = written.find(
      (each) =>
        each.local === "qti-set-outcome-value" &&
        qtiChildren(each).length === 1 &&
        qtiChildren(each)[0] === call.element,
    );
    const outcome = rule === undefined ? undefined : target(rule);
    const declared = outcome === undefined ? undefined : declarations.get(outcome);
    if (
      outcome === undefined ||
      declared?.role !== "outcome" ||
      declared.type.cardinality !== "record" ||
      setters(outcome).length !== 1
    ) {
      return refusal(
        call.element.start,
        "set each rubric-score call, whole, into a record outcome by a rule of its own at the top level of the response processing, which no other rule sets",
      );
    }

    judgments.push(outcome);
  }

  const scoreSetters = setters("SCORE");
  const [scoreRule] = scoreSetters;
  const scoreRead = (expression: XmlElement | undefined): string | undefined => {
    const [read, ...rest] = expression === undefined ? [] : qtiChildren(expression);

    return expression?.local === "qti-field-value" &&
      collapsed(attributeOf(expression, "field-identifier") ?? "") === "score" &&
      read?.local === "qti-variable" &&
      rest.length === 0
      ? collapsed(attributeOf(read, "identifier") ?? "")
      : undefined;
  };
  const [expression, ...more] = scoreRule === undefined ? [] : qtiChildren(scoreRule);
  const summed =
    judgments.length === 1
      ? [expression]
      : expression?.local === "qti-sum"
        ? qtiChildren(expression)
        : [];
  const read = summed.map(scoreRead);
  if (
    scoreSetters.length !== 1 ||
    scoreRule?.local !== "qti-set-outcome-value" ||
    !written.includes(scoreRule) ||
    more.length > 0 ||
    read.length !== judgments.length ||
    !judgments.every((judgment) => read.includes(judgment))
  ) {
    return refusal(
      processing.start,
      `set SCORE once, at the top level, to the score field of ${judgments.join(" and ")}${judgments.length > 1 ? ", summed" : ""}, and by no other rule: no constant, no condition, no lookup`,
    );
  }

  const normalMaximum = declarationOf(declarations, "SCORE", "outcome")?.normalMaximum;
  const derived = calls.reduce(
    (sum, call) => sum + (call.rubric === undefined ? 0 : maximumOf(call.rubric)),
    0,
  );

  if (normalMaximum !== derived) {
    return refusal(
      processing.start,
      `declare SCORE's normal-maximum as the ${String(derived)} its rubric versions derive; it is ${normalMaximum === undefined ? "undeclared" : String(normalMaximum)} (QTI 3.0.1 §5.108)`,
    );
  }

  const [first, ...rest] = rubricBlocksOf(root);
  if (first === undefined) {
    return undefined;
  }

  const versions = new Map(
    calls.flatMap(({ rubric }) =>
      rubric === undefined ? [] : [[rubricKey(rubric.family, rubric.version), rubric] as const],
    ),
  );
  const [version, ...others] = versions.values();
  if (version === undefined || others.length > 0) {
    return refusal(
      first.start,
      `show one rubric version's text in the item's rubric blocks: its rubric-score calls name ${[...versions.keys()].join(" and ")}`,
    );
  }

  const mismatch = rubricBlockMismatch([first.block, ...rest.map(({ block }) => block)], version);

  return mismatch === undefined ? undefined : refusal(first.start, mismatch);
};

/**
 * The `use`s a rubric block that shows a rubric version's text carries, one a form.
 */
const rubricTextUses: ReadonlySet<string> = new Set(rubricForms.map((form) => `ext:${form}`));

/**
 * An element's character data, its descendants' in document order.
 *
 * @param element - The element.
 * @returns Its text.
 */
const textWithin = (element: XmlElement): string =>
  element.children
    .map((child) =>
      child.kind === "text" ? child.value : child.kind === "element" ? textWithin(child) : "",
    )
    .join("");

/**
 * The namespace XML binds `xmlns` to, a namespace declaration's as the reader keeps it.
 */
const xmlnsNamespace = "http://www.w3.org/2000/xmlns/";

/**
 * A node as the rubric text block law reads it (`#processing/rubric.ts` rubricBlockMisfit): a
 * namespace declaration, which the reader keeps as an attribute in XML's `xmlns` namespace, is a
 * declaration, never an attribute.
 *
 * @param node - The node.
 * @returns It, so read.
 */
const rubricNodeOf = (node: XmlNode): RubricNode => {
  switch (node.kind) {
    case "text": {
      return { kind: "text", value: node.value };
    }
    case "comment":
    case "pi": {
      return { kind: "other" };
    }
    case "element": {
      return {
        attributes: node.attributes
          .filter(({ namespace }) => namespace !== xmlnsNamespace)
          .map(({ local, namespace }) => (namespace === "" ? local : `{${namespace}}${local}`)),
        children: node.children.map(rubricNodeOf),
        declares: node.attributes.some(({ namespace }) => namespace === xmlnsNamespace),
        kind: "element",
        local: node.local,
        namespace: node.namespace,
      };
    }
  }
};

/**
 * Why an item's rubric text blocks show more than their text (`#processing/rubric.ts`
 * rubricBlockMisfit), the first in document order, or none: every block of a rubric text's use,
 * wherever it stands, each placed where it stands directly in the item's `qti-item-body`.
 *
 * @param root - The item.
 * @returns The refusal, or `undefined`.
 */
const rubricTextBlocksOf = (root: XmlElement): Checked<never> | undefined => {
  const body = childNamed(root, "qti-item-body");
  const pending: { readonly element: XmlElement; readonly parent: XmlElement | undefined }[] = [
    { element: root, parent: undefined },
  ];
  for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
    const { element, parent } = next;
    const use = collapsed(attributeOf(element, "use") ?? "");
    if (element.local === "qti-rubric-block" && rubricTextUses.has(use)) {
      const node = rubricNodeOf(element);
      const why =
        node.kind === "element"
          ? rubricBlockMisfit(node, parent !== undefined && parent === body)
          : undefined;
      if (why !== undefined) {
        return refused("element", element.start, why);
      }
    }

    for (const child of qtiChildren(element).toReversed()) {
      pending.push({ element: child, parent: element });
    }
  }

  return undefined;
};

/**
 * An item's rubric blocks of a rubric text's use, in document order, each as
 * `#processing/rubric.ts` rubricBlockMismatch reads it, with its place.
 *
 * @param root - The item.
 * @returns The blocks.
 */
export const rubricBlocksOf = (
  root: XmlElement,
): readonly { readonly block: RubricBlock; readonly start: number }[] => {
  const found: { readonly block: RubricBlock; readonly start: number }[] = [];
  const pending = [root];
  for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
    const use = collapsed(attributeOf(next, "use") ?? "");
    if (next.local === "qti-rubric-block" && rubricTextUses.has(use)) {
      const body = qtiChildren(next).find((child) => child.local === "qti-content-body");
      found.push({
        block: {
          text: body === undefined ? "" : textWithin(body),
          use,
          view: collapsed(attributeOf(next, "view") ?? "").split(" "),
        },
        start: next.start,
      });
    }

    for (const child of qtiChildren(next).toReversed()) {
      pending.push(child);
    }
  }

  return found;
};

/**
 * The scoring law (the ruling of 2026-11-28: partial credit is kept, and is declared by the item
 * alone; the grader infers, defaults and patches none), and the maximum it fixes, the one source of
 * the item's credit:
 *
 * - An item's declared maximum is SCORE's `normal-maximum` (§5.108) or, failing that, the one
 *   constant above 0 a single float MAXSCORE holds, by its default or as its response processing
 *   sets it (§4.5, OutcomeDeclaration); where both are declared, `normal-maximum` governs (reading
 *   `declared-maximum`). A MAXSCORE computed, or set to different constants on different paths,
 *   states none: an item that needs it is refused, any other takes no maximum from it.
 * - A writing item, one with an Extended Text interaction, is scored outside the rules of its
 *   response processing (an essay's verdict is an input, D8), so the rest of the law does not judge
 *   it; where it asks a grader for the essay's judgment against a rubric version, the rubric law
 *   does ({@link rubricScoringOf}): one call a response, set once, SCORE its score once, and
 *   SCORE's `normal-maximum` the rubric's derived maximum. Its maximum is its declared maximum,
 *   where it declares one (GC-PARTIAL's PARTIAL-1).
 * - An item that scores a response declares its response processing (§5.113,
 *   `qti-response-processing`: "the process by which the values of response variables are used to
 *   assign values to outcome variables"): rules written inline or a published template. Without one
 *   no outcome is assigned and the item would be served at its defaults, so it is refused.
 * - A scored item, one with a response bound to an interaction that is scored (an End Attempt's,
 *   which ends an attempt, a Media interaction's, which counts plays, and a tool's Portable Custom
 *   Interaction, which computes for the learner, are not: a tool is a module whose role Alpha's
 *   registry states as `tool`, `#processing/pci-roles.ts`, Bjorn's extension of 2026-12-12),
 *   declares a single numeric SCORE; an item that scores no response has no maximum.
 * - A multi-part item, two scored responses or more, declares how every part scores: its rules are
 *   written inline, since every published template reads `RESPONSE` alone and would leave a part
 *   unscored, and they read each part; an operator answered from the item whole (a recorded one
 *   with no operands, an outside grader, whose service is posted every response) reads every part.
 * - An item whose credit can be partial (multi-part, a mapping declared or applied, or SCORE set to
 *   anything but constants, or to two different positive ones) declares its maximum, above 0, by a
 *   `normal-maximum` or a MAXSCORE that states one, and every mapping SCORE reads gives only values
 *   within [0, maximum]: the range its entries, default and bounds give every response the item
 *   lets the candidate give, each bound unbounded where unwritten (§5.88; reading `mapping-bounds`;
 *   a mapping SCORE reads by no path, such as a feedback bitmask, moves no credit: reading
 *   `score-read-mappings`).
 * - An all-or-nothing item (one part, no mapping, SCORE set only to constants, one of them above 0,
 *   as `match_correct` sets 1) takes that constant as its maximum, read from the document; a
 *   `normal-maximum` it also declares is that constant, and a MAXSCORE neither bounds nor refuses
 *   it.
 *
 * @param root - The item.
 * @param processing - Its `qti-response-processing`, if any.
 * @param rules - The rules written inline.
 * @param template - The published template it names, if any.
 * @param interactions - Its interactions.
 * @param declarations - Its declarations.
 * @param wholeItem - Whether an element is an operator answered from the item whole.
 * @param graded - The rubric-graded call an element is, where it is one.
 * @returns Its maximum (none for an item that scores no response), or the refusal.
 */
const scoringOf = (
  root: XmlElement,
  processing: XmlElement | undefined,
  rules: readonly XmlElement[],
  template: XmlElement | undefined,
  interactions: readonly Interaction[],
  declarations: ReadonlyMap<string, Declaration>,
  wholeItem: (element: XmlElement) => boolean,
  graded: (element: XmlElement) => GradedCall | undefined,
): Checked<number | undefined> => {
  const written = template === undefined ? rules : qtiChildren(template);
  const declared = declaredMaximumOf(declarations, written);
  if (interactions.some((interaction) => interaction.kind === "extended-text")) {
    return (
      rubricScoringOf(root, processing, written, declarations, graded) ??
      checked(declaredOrNone(declared))
    );
  }

  const parts = [
    ...new Set(
      interactions
        .filter(
          (interaction) =>
            interaction.kind !== "end-attempt" &&
            interaction.kind !== "media" &&
            !(interaction.kind === "portable-custom" && interaction.tool),
        )
        .map((interaction) => interaction.response),
    ),
  ];
  if (parts.length === 0) {
    return checked(declaredOrNone(declared));
  }

  if (processing === undefined || (rules.length === 0 && template === undefined)) {
    return refused(
      "no-response-processing",
      processing?.start ?? root.start,
      "declare the item's scoring: write its qti-response-processing, inline or as a published template (QTI 3.0.1 §5.113)",
    );
  }

  if (numericScore(declarations.get("SCORE")) === undefined) {
    return refused(
      "undeclared-scoring",
      processing.start,
      "declare the item's score: a single numeric SCORE (QTI 3.0.1 §5.108)",
    );
  }

  const parted = partsDeclared(parts, rules, template, processing, wholeItem);
  if (!parted.ok) {
    return parted;
  }

  const settings = scoreSettings(written);
  const mapped = declaredAs(declarations, "response").some(
    (declaration) => declaration.mapping !== undefined || declaration.areaMapping !== undefined,
  );
  const positive = [...new Set(settings.constants.filter((constant) => constant > 0))];
  const allOrNothing =
    parts.length === 1 &&
    !mapped &&
    !settings.computed &&
    positive.length <= 1 &&
    settings.constants.every((constant) => constant >= 0);

  return allOrNothing
    ? awardOf(
        positive[0],
        declarationOf(declarations, "SCORE", "outcome")?.normalMaximum,
        processing,
      )
    : partialMaximumOf(
        declared,
        declarations,
        scoreReadMappings(
          written,
          childrenNamed(root, "qti-template-processing"),
          interactions.flatMap((interaction) => gatesOf(interaction).map((gate) => gate.variable)),
        ),
        interactions,
        processing,
      );
};

/**
 * Where a test's element stands: its `start`, pantry's.
 *
 * @param element - The element.
 * @returns Its place.
 */
const placeAtStart = (element: XmlElement): number => element.start;

/**
 * Every element of a tree, itself among them.
 *
 * @param root - The tree's root.
 * @returns Its elements.
 */
const elementsOf = (root: XmlElement): ReadonlySet<XmlElement> => {
  const elements = new Set<XmlElement>();
  const pending: XmlElement[] = [root];
  for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
    elements.add(next);
    for (const child of next.children) {
      if (child.kind === "element") {
        pending.push(child);
      }
    }
  }

  return elements;
};

/**
 * Where each element stands: a document's element at its `start`, pantry's, and a published
 * template's elements, which no stored document holds, after the document's every element, each
 * at its own start past the document's last.
 *
 * @param root - The document's root.
 * @param template - The published template its response processing names, if any.
 * @returns The place of each element.
 */
const placesWith = (
  root: XmlElement,
  template: XmlElement | undefined,
): ((element: XmlElement) => number) => {
  const own = elementsOf(root);
  let past = 0;
  for (const element of own) {
    past = Math.max(past, element.start + 1);
  }

  return (element) =>
    own.has(element) || template === undefined ? element.start : past + element.start;
};

/**
 * What an item's weighted read names: nothing, since weights are a test's (reading
 * `weight-identifier-placement`).
 */
const noVariable: VariableRef | undefined = undefined;

/**
 * What a test's map-response names: nothing, since a test maps no response.
 */
const noResponse: DeclaredResponse | undefined = undefined;

/**
 * The weight an unweighted read takes: none.
 */
const noWeight: string | undefined = undefined;

/**
 * The size of the image each point response's interaction shows: a Select Point's image, a Position
 * Object's stage.
 *
 * @param interactions - The item's interactions.
 * @returns Each response's image size.
 */
const imagesOf = (interactions: readonly Interaction[]): ReadonlyMap<string, ImageSize> =>
  new Map(
    interactions.flatMap((interaction): readonly (readonly [string, ImageSize])[] => {
      if (interaction.kind === "select-point") {
        return [[interaction.response, interaction.image]];
      }

      return interaction.kind === "position-object"
        ? [[interaction.response, interaction.stage]]
        : [];
    }),
  );

/**
 * The size of the image a `qti-inside`'s area lies on: the image of the interaction whose response
 * its operand reads, where its operand is a `qti-variable` of a point response.
 *
 * @param element - The `qti-inside`.
 * @param images - Each response's image size.
 * @returns The size, where known.
 */
const imageOfOperand = (
  element: XmlElement,
  images: ReadonlyMap<string, ImageSize>,
): ImageSize | undefined => {
  const [operand] = qtiChildren(element);

  return operand?.local === "qti-variable"
    ? images.get(collapsed(attributeOf(operand, "identifier") ?? ""))
    : undefined;
};

/**
 * A variable's reference to a declaration of the program's own.
 *
 * @param declaration - The declaration.
 * @returns The reference.
 */
const ownRef = (declaration: Declaration): VariableRef => ({
  identifier: declaration.identifier,
  role: declaration.role,
  scope: "own",
  type: declaration.type,
});

/**
 * An item's response processing: its element, the rules it writes inline, and the published
 * template it names where it writes none; or the refusal of a template it names that resolves to
 * none.
 *
 * @param root - The item.
 * @returns Its program.
 */
const programOf = (
  root: XmlElement,
): Checked<{
  readonly processing: XmlElement | undefined;
  readonly rules: readonly XmlElement[];
  readonly template: XmlElement | undefined;
}> => {
  const processing = childNamed(root, "qti-response-processing");
  if (processing === undefined) {
    return checked({ processing, rules: [], template: undefined });
  }

  const rules = qtiChildren(processing);
  const templateUri = attributeOf(processing, "template");
  const template =
    rules.length === 0 && templateUri !== undefined ? publishedTemplate(templateUri) : undefined;
  const unresolved = unresolvedProcessing(
    processing,
    processing.start,
    rules.length,
    templateUri,
    template,
  );

  return unresolved ?? checked({ processing, rules, template });
};

/**
 * Where a test's element stands, as an item's service reads it: nowhere.
 */
const noSite: OperatorSite = {
  definition: undefined,
  outcome: undefined,
  response: undefined,
};

/**
 * An item's handoff: the demand of its first operator, in document order, whose entry hands each
 * attempt off (TimeBack's AsyncScore), reached or not; none where it holds none. Such an entry
 * takes no operands, so its demand is whole without a run.
 *
 * @param root - The item.
 * @param customOperator - The lookup of operators.
 * @param site - Where each element stands.
 * @returns The handoff.
 */
const handoffOf = (
  root: XmlElement,
  customOperator: CustomOperatorOf,
  site: (element: XmlElement) => OperatorSite,
): Demand | undefined => {
  const handoffs = [...elementsOf(root)].flatMap((element) => {
    if (element.namespace !== qtiNamespace || element.local !== "qti-custom-operator") {
      return [];
    }

    const entry = customOperator({
      class: optionalName(element, "class"),
      definition: optionalName(element, "definition"),
    });

    return entry?.kind === "recorded" && entry.handoff && entry.result !== "target"
      ? [
          {
            operands: [],
            operator: entry.name,
            place: element.start,
            result: entry.result,
            rubric: undefined,
            site: site(element),
          } satisfies Demand,
        ]
      : [];
  });

  return handoffs.toSorted((left, right) => left.place - right.place)[0];
};

/**
 * Each element's parent, of every element under a root.
 *
 * @param root - The root.
 * @returns The parents.
 */
const parentsOf = (root: XmlElement): ReadonlyMap<XmlElement, XmlElement> => {
  const parents = new Map<XmlElement, XmlElement>();
  for (const element of elementsOf(root)) {
    for (const child of element.children) {
      if (child.kind === "element") {
        parents.set(child, element);
      }
    }
  }

  return parents;
};

/**
 * Where a recorded operator stands in an item (`OperatorSite`): its `definition` as written, the
 * declared outcome its parent sets where its parent is a `qti-set-outcome-value` or
 * `qti-lookup-outcome-value`, and the item's first declared response, in document order.
 *
 * @param root - The item.
 * @param operator - The operator's element.
 * @param parent - Its parent.
 * @param declarations - The item's declarations.
 * @returns The site.
 */
const siteOf = (
  root: XmlElement,
  operator: XmlElement,
  parent: XmlElement | undefined,
  declarations: ReadonlyMap<string, Declaration>,
): OperatorSite => {
  const setter =
    parent?.namespace === qtiNamespace &&
    (parent.local === "qti-set-outcome-value" || parent.local === "qti-lookup-outcome-value");
  const target = setter ? declarations.get(optionalName(parent, "identifier") ?? "") : undefined;
  const [response] = childrenNamed(root, "qti-response-declaration");

  return {
    definition: attributeOf(operator, "definition"),
    outcome: target?.role === "outcome" ? target.identifier : undefined,
    response: response === undefined ? undefined : optionalName(response, "identifier"),
  };
};

/**
 * The custom operator an element's `class` and `definition` name, at compile time: the registry's,
 * which every entry binds; a test binds its own operators.
 */
export type CustomOperatorOf = (names: OperatorNames) => CustomOperator | undefined;

/**
 * Compile an item against the custom operators a lookup names.
 *
 * @param root - The item's `qti-assessment-item`.
 * @param digest - The stored document's digest.
 * @param table - The standard operators.
 * @param customOperator - The custom operator each element's names name.
 * @param rubrics - The rubric versions its rubric-graded operators may name.
 * @returns The compiled item, or the first refusal. Its entry checks the item's choice identifiers
 *   first (QTI 3.0.1's {@link repeatedChoice}).
 */
export const compileItemOver = <K extends ExpressionKind>(
  root: XmlElement,
  digest: Digest,
  table: OperatorTable<K>,
  customOperator: CustomOperatorOf,
  rubrics: Rubrics,
): Checked<CompiledItem> => {
  if (root.namespace !== qtiNamespace || root.local !== "qti-assessment-item") {
    return refused("element", 0, "compile a qti-assessment-item");
  }

  const program = programOf(root);
  if (!program.ok) {
    return program;
  }

  const { processing, rules, template } = program.value;
  const placeOf = placesWith(root, template);
  const typed = declarationsOf(root, "item", placeOf, { kind: "skip" });
  if (!typed.ok) {
    return typed;
  }

  const patterns = documentMatchers();
  const interactions = interactionsOf(
    childNamed(root, "qti-item-body"),
    typed.value,
    placeOf,
    patterns,
  );
  if (!interactions.ok) {
    return interactions;
  }

  const images = imagesOf(interactions.value);
  const declarations = declarationsOf(root, "item", placeOf, {
    imageOf: (response) => images.get(response),
    kind: "resolve",
  });
  if (!declarations.ok) {
    return declarations;
  }

  const declared = declarations.value;
  const essays = new Set(
    interactions.value
      .filter((interaction) => interaction.kind === "extended-text")
      .map((interaction) => interaction.response),
  );
  const wholeItem = (element: XmlElement): boolean => {
    if (element.local !== "qti-custom-operator") {
      return false;
    }

    const entry = customOperator({
      class: optionalName(element, "class"),
      definition: optionalName(element, "definition"),
    });

    return entry?.kind === "recorded" && entry.operands.length === 0;
  };
  const graded = (element: XmlElement): GradedCall | undefined => {
    if (element.local !== "qti-custom-operator") {
      return undefined;
    }

    const entry = customOperator({
      class: optionalName(element, "class"),
      definition: optionalName(element, "definition"),
    });
    if (entry?.kind !== "recorded" || entry.rubric === undefined) {
      return undefined;
    }

    const operands = qtiChildren(element);
    const literal = (at: number): string => collapsed(textOf(operands[at] ?? element));
    const version = readSingle("integer", literal(entry.rubric.version));
    const essay = entry.essay.kind === "operand" ? operands[entry.essay.at] : undefined;

    return {
      element,
      response:
        essay?.local === "qti-variable"
          ? collapsed(attributeOf(essay, "identifier") ?? "")
          : undefined,
      rubric:
        version?.kind === "single" && version.base === "integer"
          ? rubrics.get(rubricKey(literal(entry.rubric.family), version.value))
          : undefined,
    };
  };
  const textBlocks = rubricTextBlocksOf(root);
  if (textBlocks !== undefined) {
    return textBlocks;
  }

  const scoring = scoringOf(
    root,
    processing,
    rules,
    template,
    interactions.value,
    declared,
    wholeItem,
    graded,
  );
  if (!scoring.ok) {
    return scoring;
  }

  const applied = new Map<string, Rubric>();
  const parents = parentsOf(root);
  const site = (element: XmlElement): OperatorSite =>
    siteOf(root, element, parents.get(element), declared);

  const context: CompileContext = {
    area: (element, place) => resolveArea(element, imageOfOperand(element, images), place),
    customOperator,
    document: "item",
    essay: (identifier) => essays.has(identifier),
    matcher: patterns,
    response: (identifier) => {
      const declaration = declared.get(identifier);

      return declaration?.role === "response"
        ? {
            areaMapping: declaration.areaMapping,
            mapping: declaration.mapping,
            variable: ownRef(declaration),
          }
        : undefined;
    },
    rubric: (family, version) => {
      const key = rubricKey(family, version);
      const resolved = rubrics.get(key);
      if (resolved !== undefined) {
        applied.set(key, resolved);
      }

      return resolved;
    },
    site,
    variable: (identifier) => {
      const declaration = declared.get(identifier);

      return declaration === undefined ? undefined : ownRef(declaration);
    },
    weightedVariable: () => noVariable,
  };
  const rulesContext: RulesContext = {
    compileExpression: expressionCompiler(table, context, placeOf),
    context,
    declarations: declared,
    placeOf,
  };
  const templateProcessing = childNamed(root, "qti-template-processing");
  const templates = templateRulesOf(
    templateProcessing === undefined ? [] : qtiChildren(templateProcessing),
    rulesContext,
    true,
  );
  if (!templates.ok) {
    return templates;
  }

  const responses: Checked<readonly ResponseRule[]> =
    template === undefined
      ? responseRulesOf(rules, rulesContext)
      : responseRulesOf(qtiChildren(template), rulesContext);
  if (!responses.ok) {
    return responses;
  }

  const adaptive = readBoolean(collapsed(attributeOf(root, "adaptive") ?? "false"));

  return adaptive === undefined
    ? refused("attribute", 0, "write the item's adaptive as true or false")
    : checked({
        adaptive,
        declarations: declared,
        digest,
        handoff: handoffOf(root, customOperator, site),
        identifier: collapsed(attributeOf(root, "identifier") ?? ""),
        interactions: interactions.value,
        kind: "item",
        marking: markingOf(template === undefined ? rules : qtiChildren(template), declared),
        maximum: scoring.value,
        responseProcessing: responses.value,
        rubrics: new Map(applied),
        templateProcessing: templates.value,
        warnings: [],
      });
};

/**
 * Compile an item against the registry, its choice identifiers first held to QTI 3.0.1's law
 * ({@link repeatedChoice}), its key held to what a candidate can enter (`enterableKey`), its
 * processing held to the scoring law `score-above-maximum`
 * (`#processing/compile/score-laws.ts`), and a key
 * that does not earn the item's maximum reported as a warning beside its program (`earningKey`,
 * `#processing/compile/key.ts`), never a refusal: the core's verdict,
 * and the one compile of an item every export reaches, TimeBack's repaired content's among them.
 *
 * @param root - The item's `qti-assessment-item`.
 * @param digest - The stored document's digest.
 * @param table - The standard operators.
 * @param rubrics - The rubric versions its rubric-graded operators may name: those its
 *   publication carries.
 * @returns The compiled item, or the first refusal.
 */
export const compileItemWith = <K extends ExpressionKind>(
  root: XmlElement,
  digest: Digest,
  table: OperatorTable<K>,
  rubrics: Rubrics,
): Checked<CompiledItem> => {
  const repeated = repeatedChoice(root);

  if (repeated !== undefined) {
    return { ok: false, refusal: repeated };
  }

  const compiled = compileItemOver(root, digest, table, customOperatorOf, rubrics);

  const enterable = compiled.ok ? enterableKey(compiled.value) : compiled;
  const bounded = enterable.ok ? scoreWithinMaximum(enterable.value) : enterable;

  return bounded.ok ? checked(earningKey(table, bounded.value)) : bounded;
};

/**
 * The item session control in force: whether the test part submits individually, and the nearest
 * `validate-responses` written, if any.
 */
interface SessionControl {
  readonly individual: boolean;
  readonly validate: boolean | undefined;
}

/**
 * The control in force under an element: a test part's `submission-mode`, and the
 * `validate-responses` of its `qti-item-session-control` where it writes one (QTI 3.0.1 §7.19: "a
 * setting at qti-test-part level affects all items in that part unless the setting is overridden
 * at the qti-assessment-section level or ultimately at the individual qti-assessment-item-ref").
 *
 * @param element - A test part, a section or an item ref.
 * @param control - The control in force around it.
 * @returns The control in force under it.
 */
const controlOf = (element: XmlElement, control: SessionControl): SessionControl => {
  const session = childNamed(element, "qti-item-session-control");
  const written = session === undefined ? undefined : attributeOf(session, "validate-responses");
  const validate = written === undefined ? control.validate : readBoolean(collapsed(written));
  const individual =
    element.local === "qti-test-part"
      ? collapsed(attributeOf(element, "submission-mode") ?? "") === "individual"
      : control.individual;

  return { individual, validate };
};

/**
 * Every item ref of a test with the test part and the sections that hold it, in document order.
 *
 * @param element - The test, a test part or a section.
 * @param part - The test part that holds it ("" at the test).
 * @param sections - The sections that hold it.
 * @param control - The item session control in force.
 * @returns Each item ref element, its part and its sections.
 */
const itemRefsOf = (
  element: XmlElement,
  part: string,
  sections: readonly string[],
  control: SessionControl,
): readonly {
  readonly element: XmlElement;
  readonly part: string;
  readonly sections: readonly string[];
  readonly validate: boolean;
}[] =>
  qtiChildren(element).flatMap((child) => {
    const held = controlOf(child, control);
    if (child.local === "qti-assessment-item-ref") {
      return [
        { element: child, part, sections, validate: held.individual && held.validate === true },
      ];
    }

    if (child.local === "qti-test-part") {
      return itemRefsOf(child, collapsed(attributeOf(child, "identifier") ?? ""), sections, held);
    }

    return child.local === "qti-assessment-section"
      ? itemRefsOf(
          child,
          part,
          [...sections, collapsed(attributeOf(child, "identifier") ?? "")],
          held,
        )
      : [];
  });

/**
 * Each section of a test, a test part or a section, at any depth, with the test part that holds it.
 *
 * @param element - The test, a test part or a section.
 * @param part - The test part that holds it ("" at the test).
 * @returns Each section's identifier and its part, in document order.
 */
const sectionPartsOf = (
  element: XmlElement,
  part: string,
): readonly (readonly [string, string])[] =>
  qtiChildren(element).flatMap((child): readonly (readonly [string, string])[] => {
    if (child.local === "qti-test-part") {
      return sectionPartsOf(child, collapsed(attributeOf(child, "identifier") ?? ""));
    }

    return child.local === "qti-assessment-section"
      ? [[collapsed(attributeOf(child, "identifier") ?? ""), part], ...sectionPartsOf(child, part)]
      : [];
  });

/**
 * An occurrence number and the variable after it, as `N.VAR` writes them.
 */
const occurrencePrefix = regex("^(?<occurrence>[1-9][0-9]*)\\.(?<variable>.+)$", "u");

/**
 * The member variable a prefixed identifier names: `ITEMREF.VAR` or `ITEMREF.N.VAR` (reading
 * `numbered-reference`), the longest item ref identifier that prefixes it first, since identifiers
 * may hold `.` (reading `identifier-dot`).
 *
 * @param identifier - The identifier.
 * @param members - The test's item refs by identifier.
 * @param weight - The weight a `weight-identifier` names, if any.
 * @returns The reference, or `undefined` where it names no item's variable.
 */
const memberRef = (
  identifier: string,
  members: ReadonlyMap<string, CompiledItem>,
  weight: string | undefined,
): VariableRef | undefined => {
  const refs = [...members.keys()]
    .filter((ref) => identifier.startsWith(`${ref}.`))
    .toSorted((left, right) => right.length - left.length);
  for (const ref of refs) {
    const item = members.get(ref);
    const rest = identifier.slice(ref.length + 1);
    const numbered = occurrencePrefix.exec(rest)?.groups;
    const occurrence = numbered?.occurrence;
    const numberedVariable = numbered?.variable;
    const variable =
      numberedVariable !== undefined && item?.declarations.has(numberedVariable) === true
        ? numberedVariable
        : rest;
    const declaration = item?.declarations.get(variable);
    if (declaration !== undefined) {
      return {
        item: ref,
        occurrence:
          variable === numberedVariable && occurrence !== undefined
            ? BigInt(occurrence)
            : undefined,
        role: declaration.role,
        scope: "member",
        type: declaration.type,
        variable,
        weight,
      };
    }
  }

  return undefined;
};

/**
 * Compile a test, against its items' compiled programs, held to its scoring laws
 * (`#processing/compile/test-laws.ts`).
 *
 * @param root - The test's `qti-assessment-test`.
 * @param digest - The stored document's digest.
 * @param items - Each item ref's compiled item, by the ref's identifier.
 * @param table - The standard operators.
 * @returns The compiled test, or the first refusal.
 */
export const compileTestWith = <K extends ExpressionKind>(
  root: XmlElement,
  digest: Digest,
  items: ReadonlyMap<string, CompiledItem>,
  table: OperatorTable<K>,
): Checked<CompiledTest> => {
  if (root.namespace !== qtiNamespace || root.local !== "qti-assessment-test") {
    return refused("element", 0, "compile a qti-assessment-test");
  }

  const declarations = declarationsOf(root, "test", placeAtStart, { kind: "skip" });
  if (!declarations.ok) {
    return declarations;
  }

  const declared = declarations.value;
  const context: CompileContext = {
    area: (element, place) => resolveArea(element, undefined, place),
    customOperator: customOperatorOf,
    document: "test",
    essay: () => false,
    matcher: documentMatchers(),
    response: () => noResponse,
    rubric: (family, version) => noRubrics.get(rubricKey(family, version)),
    site: () => noSite,
    variable: (identifier) => {
      const declaration = declared.get(identifier);

      return declaration === undefined
        ? memberRef(identifier, items, noWeight)
        : ownRef(declaration);
    },
    weightedVariable: (identifier, weight) => memberRef(identifier, items, weight),
  };
  const compileExpression = expressionCompiler(table, context, placeAtStart);
  const rulesContext: RulesContext = {
    compileExpression,
    context,
    declarations: declared,
    placeOf: placeAtStart,
  };
  const itemRefs: CompiledItemRef[] = [];
  for (const { element, part, sections, validate } of itemRefsOf(root, "", [], {
    individual: false,
    validate: undefined,
  })) {
    const identifier = collapsed(attributeOf(element, "identifier") ?? "");
    const item = items.get(identifier);
    if (item === undefined) {
      return refused(
        "unknown-identifier",
        placeAtStart(element),
        `compile the item ${identifier} refers to first`,
      );
    }

    const templateDefaults: CompiledItemRef["templateDefaults"][number][] = [];
    for (const templateDefault of childrenNamed(element, "qti-template-default")) {
      const [expressionElement] = qtiChildren(templateDefault);
      const expression: Checked<Expression> =
        expressionElement === undefined
          ? refused(
              "arity",
              placeAtStart(templateDefault),
              "give the template default its expression",
            )
          : compileExpression(expressionElement);
      if (!expression.ok) {
        return expression;
      }

      templateDefaults.push({
        expression: expression.value,
        template: collapsed(attributeOf(templateDefault, "template-identifier") ?? ""),
      });
    }

    const weights = new Map<string, number>();
    for (const weight of childrenNamed(element, "qti-weight")) {
      const factor = readDouble(collapsed(attributeOf(weight, "value") ?? ""));
      if (factor === undefined) {
        return refused("attribute", placeAtStart(weight), "write each weight's value as a float");
      }

      weights.set(collapsed(attributeOf(weight, "identifier") ?? ""), factor);
    }

    itemRefs.push({
      categories: collapsed(attributeOf(element, "category") ?? "")
        .split(" ")
        .filter((category) => category !== ""),
      identifier,
      item,
      part,
      sections,
      templateDefaults,
      validate,
      weights,
    });
  }

  const processing = childNamed(root, "qti-outcome-processing");
  const outcomes = outcomeRulesOf(
    processing === undefined ? [] : qtiChildren(processing),
    rulesContext,
  );

  return outcomes.ok
    ? testLawsOf(
        root,
        {
          declarations: declared,
          digest,
          identifier: collapsed(attributeOf(root, "identifier") ?? ""),
          itemRefs,
          kind: "test",
          outcomeProcessing: outcomes.value,
          sectionParts: new Map(sectionPartsOf(root, "")),
        },
        placeAtStart,
      )
    : outcomes;
};
