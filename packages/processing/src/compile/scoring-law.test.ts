/**
 * The scoring law (the ruling of 2026-11-28: partial credit is kept and is declared by the item
 * alone; the grader infers, defaults and patches none): an item declares its response processing
 * (QTI 3.0.1 §5.113); a scored item declares a single numeric SCORE; a partial-capable one declares
 * its maximum above 0, SCORE's `normal-maximum` (§5.108) or MAXSCORE's default (§4.5, reading
 * `declared-maximum`), the one source of its credit, and bounds every mapping within it (§5.83); a
 * multi-part item writes inline rules that read every part; and a score the scoring reaches
 * outside [0, maximum] is a failure, never a grade.
 */
import { assert, describe, it } from "@effect/vitest";
import { compileItemOver } from "#processing/compile/document.ts";
import { compileItem, gradeAnswer } from "#processing/entries.ts";
import type { ItemSession } from "#processing/grade.ts";
import { alphaDefinitionPrefix, asked, recordedOperator } from "#processing/operator.ts";
import type { CustomOperator } from "#processing/operator.ts";
import { operatorTable } from "#processing/operators/table.ts";
import { processingSeed } from "#processing/stream.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { element, floatReply, text } from "#processing/test/run.ts";
import { textValue } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";
import { noRubrics, rubricsOf } from "#processing/rubric.ts";
import type { Rubric, Rubrics } from "#processing/rubric.ts";
import {
  essayRubric,
  essayRubrics,
  rubricCall,
  rubricItemXml,
} from "#processing/test/rubric-item.ts";
import { compiledAgainst } from "#processing/test/xml.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * A published template's URI.
 */
const template = (name: string): string =>
  `https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/${name}`;

/**
 * A text entry bound to a response.
 */
const entry = (response: string): XmlElement =>
  element("qti-text-entry-interaction", { "response-identifier": response }, []);

/**
 * A single string response keyed to a word, and its mapping, if any.
 */
const response = (identifier: string, key: string, mapping: readonly XmlElement[]): XmlElement =>
  element(
    "qti-response-declaration",
    { "base-type": "string", cardinality: "single", identifier },
    [element("qti-correct-response", {}, [element("qti-value", {}, [text(key)])]), ...mapping],
  );

/**
 * SCORE, with no normal-maximum.
 */
const bareScore: XmlElement = element(
  "qti-outcome-declaration",
  { "base-type": "float", cardinality: "single", identifier: "SCORE" },
  [],
);

/**
 * SCORE with a normal-maximum.
 */
const score = (maximum: string): XmlElement =>
  element(
    "qti-outcome-declaration",
    { "base-type": "float", cardinality: "single", identifier: "SCORE", "normal-maximum": maximum },
    [],
  );

/**
 * STEP, an outcome holding 1 by its default.
 */
const step: XmlElement = element(
  "qti-outcome-declaration",
  { "base-type": "float", cardinality: "single", identifier: "STEP" },
  [element("qti-default-value", {}, [element("qti-value", {}, [text("1")])])],
);

/**
 * SCORE raised by STEP for each part whose response matches its key: a sum the compile's
 * `score-above-maximum` law, reading literals alone, leaves to the run.
 */
const stepSumOf = (parts: readonly string[]): XmlElement =>
  element(
    "qti-response-processing",
    {},
    parts.map((part) =>
      element("qti-response-condition", {}, [
        element("qti-response-if", {}, [
          element("qti-match", {}, [
            element("qti-variable", { identifier: part }, []),
            element("qti-correct", { identifier: part }, []),
          ]),
          element("qti-set-outcome-value", { identifier: "SCORE" }, [
            element("qti-sum", {}, [
              element("qti-variable", { identifier: "SCORE" }, []),
              element("qti-variable", { identifier: "STEP" }, []),
            ]),
          ]),
        ]),
      ]),
    ),
  );

/**
 * SCORE raised by 1 for each part whose response matches its key.
 */
const sumOf = (parts: readonly string[]): XmlElement =>
  element(
    "qti-response-processing",
    {},
    parts.map((part) =>
      element("qti-response-condition", {}, [
        element("qti-response-if", {}, [
          element("qti-match", {}, [
            element("qti-variable", { identifier: part }, []),
            element("qti-correct", { identifier: part }, []),
          ]),
          element("qti-set-outcome-value", { identifier: "SCORE" }, [
            element("qti-sum", {}, [
              element("qti-variable", { identifier: "SCORE" }, []),
              element("qti-base-value", { "base-type": "float" }, [text("1")]),
            ]),
          ]),
        ]),
      ]),
    ),
  );

/**
 * An item of declarations, a body and a response processing.
 */
const itemOf = (children: readonly XmlElement[], body: readonly XmlElement[]) =>
  compileItem(
    element("qti-assessment-item", { adaptive: "false", identifier: "law" }, [
      ...children,
      element("qti-item-body", {}, body),
    ]),
    { sha256: "7".repeat(64) },
    noRubrics,
  );

/**
 * The refusal code of a compile, or `ok`.
 */
const codeOf = (compiled: ReturnType<typeof itemOf>): string =>
  compiled.ok ? "ok" : compiled.refusal.code;

/**
 * An outcome set to a value.
 */
const set = (identifier: string, value: XmlElement): XmlElement =>
  element("qti-set-outcome-value", { identifier }, [value]);

/**
 * Rules run where a condition holds.
 */
const when = (condition: XmlElement, rules: readonly XmlElement[]): XmlElement =>
  element("qti-response-condition", {}, [element("qti-response-if", {}, [condition, ...rules])]);

/**
 * The law's code for a Select Point item whose point response maps an area to 16, out of 31, SCORE
 * out of 1, under the rules given.
 */
const pointOf = (rules: readonly XmlElement[]): string =>
  codeOf(
    itemOf(
      [
        element(
          "qti-response-declaration",
          { "base-type": "point", cardinality: "single", identifier: "RESPONSE" },
          [
            element("qti-area-mapping", { "lower-bound": "0", "upper-bound": "31" }, [
              element(
                "qti-area-map-entry",
                Object.fromEntries([
                  ["coords", "50,50,25"],
                  ["mapped-value", "16"],
                  ["shape", "circle"],
                ]),
                [],
              ),
            ]),
          ],
        ),
        score("1"),
        element(
          "qti-outcome-declaration",
          { "base-type": "identifier", cardinality: "single", identifier: "FEEDBACK" },
          [],
        ),
        element("qti-response-processing", {}, rules),
      ],
      [
        element("qti-select-point-interaction", { "response-identifier": "RESPONSE" }, [
          {
            attributes: [
              { local: "height", namespace: "", value: "100" },
              { local: "src", namespace: "", value: "a.png" },
              { local: "width", namespace: "", value: "100" },
            ],
            children: [],
            kind: "element",
            local: "img",
            namespace: "http://www.w3.org/1999/xhtml",
            start: 0,
          },
        ]),
      ],
    ),
  );

/**
 * A recorded operator of the tests' with no operands: its service is posted the item whole, so it
 * reads every part.
 */
const wholeItemScore = recordedOperator({
  essay: { kind: "none" },
  handoff: false,
  key: { definition: `${alphaDefinitionPrefix}test-whole`, kind: "uri" },
  operands: [],
  reply: floatReply,
  result: { base: "float", cardinality: "single" },
  rubric: undefined,
  settle: () => asked,
});

/**
 * A recorded operator of the tests' with an operand: it reads only the part its operand names.
 */
const partScore = recordedOperator({
  essay: { at: 0, kind: "operand" },
  handoff: false,
  key: { definition: `${alphaDefinitionPrefix}test-part`, kind: "uri" },
  operands: [
    { form: "expression", name: "essay", type: { base: "string", cardinality: "single" } },
  ],
  reply: floatReply,
  result: { base: "float", cardinality: "single" },
  rubric: undefined,
  settle: () => asked,
});

const testOperators: ReadonlyMap<string, CustomOperator> = new Map(
  [wholeItemScore, partScore].map((operator) => [operator.key.definition, operator] as const),
);

/**
 * A response processing that sets SCORE to one expression.
 *
 * @param expression - The expression.
 * @returns The processing.
 */
const scoredBy = (expression: XmlElement): XmlElement =>
  element("qti-response-processing", {}, [
    element("qti-set-outcome-value", { identifier: "SCORE" }, [expression]),
  ]);

/**
 * A rule adding 1 to SCORE where a part, its space normalised, matches its key: a computed custom
 * operator reading that part alone.
 *
 * @param part - The part.
 * @returns The rule.
 */
const spacedPoint = (part: string): XmlElement =>
  element("qti-response-condition", {}, [
    element("qti-response-if", {}, [
      element("qti-match", {}, [
        element("qti-custom-operator", { definition: `${alphaDefinitionPrefix}normalize-space` }, [
          element("qti-variable", { identifier: part }, []),
        ]),
        element("qti-correct", { identifier: part }, []),
      ]),
      element("qti-set-outcome-value", { identifier: "SCORE" }, [
        element("qti-sum", {}, [
          element("qti-variable", { identifier: "SCORE" }, []),
          element("qti-base-value", { "base-type": "float" }, [text("1")]),
        ]),
      ]),
    ]),
  ]);

/**
 * The refusal code, or ok, of an item of two parts A and B, compiled against the tests' recorded
 * operators.
 *
 * @param processing - Its response processing.
 * @returns The code.
 */
const twoPartsOver = (processing: XmlElement): string => {
  const compiled = compileItemOver(
    element("qti-assessment-item", { adaptive: "false", identifier: "law" }, [
      response("A", "a", []),
      response("B", "b", []),
      score("2"),
      processing,
      element("qti-item-body", {}, [entry("A"), entry("B")]),
    ]),
    { sha256: "7".repeat(64) },
    operatorTable,
    ({ definition }) => (definition === undefined ? undefined : testOperators.get(definition)),
    noRubrics,
  );

  return compiled.ok ? "ok" : compiled.refusal.code;
};

/**
 * The law's code for an item whose B is answered only where its body shows B, or always: A's
 * mapping, out of 16 with SCORE out of 1, opens FEEDBACK, and B's match scores 1.
 */
const gatedOf = (gated: boolean): string => {
  const second = entry("B");
  const opened = (isOpen: XmlElement) =>
    when(
      element("qti-gte", {}, [
        element("qti-map-response", { identifier: "A" }, []),
        element("qti-base-value", { "base-type": "float" }, [text("16")]),
      ]),
      [set("FEEDBACK", isOpen)],
    );

  return codeOf(
    itemOf(
      [
        response("A", "a", [
          element("qti-mapping", { "default-value": "0", "upper-bound": "16" }, [
            element("qti-map-entry", { "map-key": "a", "mapped-value": "16" }, []),
          ]),
        ]),
        response("B", "b", []),
        score("1"),
        element(
          "qti-outcome-declaration",
          { "base-type": "identifier", cardinality: "single", identifier: "FEEDBACK" },
          [],
        ),
        element("qti-response-processing", {}, [
          opened(element("qti-base-value", { "base-type": "identifier" }, [text("OPEN")])),
          when(
            element("qti-match", {}, [
              element("qti-variable", { identifier: "B" }, []),
              element("qti-correct", { identifier: "B" }, []),
            ]),
            [set("SCORE", element("qti-base-value", { "base-type": "float" }, [text("1")]))],
          ),
        ]),
      ],
      [
        entry("A"),
        gated
          ? element(
              "qti-feedback-block",
              { identifier: "OPEN", "outcome-identifier": "FEEDBACK", "show-hide": "show" },
              [second],
            )
          : second,
      ],
    ),
  );
};

/**
 * What the MAXSCORE tests are checked against: QTI 3.0.1's OutcomeDeclaration, "Items that declare
 * a maximum score (in multiple response choice interactions, for example) should do so by declaring
 * the MAXSCORE variable. MAXSCORE MUST be a float.", and §5.108's `normal-maximum`, read by reading
 * `declared-maximum`: an item's declared maximum is SCORE's `normal-maximum` or, failing that, the
 * default of a single float MAXSCORE whose `qti-default-value` is a finite constant above 0; where
 * both are declared, `normal-maximum` governs, whatever MAXSCORE says; a partial-capable item
 * declares one; an all-or-nothing item's maximum is the constant it awards, which MAXSCORE neither
 * bounds nor refuses. The two-part item the space compiles earns 2 at its key, so a declared
 * maximum above 2 is one no candidate can earn, warned `key-short` (METIS-CARRY's G17), never
 * refused.
 */
const maxScoreOracle =
  "QTI 3.0.1 ASI §4.5 OutcomeDeclaration (MAXSCORE, a float, declares an item's maximum score) and §5.108 (normal-maximum), reading `declared-maximum`; G17, a maximum the key does not earn is warned key-short";

/**
 * MAXSCORE as an item may declare it: its cardinality, base type and default, none where it
 * writes no `qti-default-value`; and the maximum it declares by the oracle, none where it declares
 * none.
 */
interface MaxScoreForm {
  readonly base: string;
  readonly cardinality: string;
  readonly declares: number | undefined;
  readonly written: string | undefined;
}

/**
 * The MAXSCORE declarations the tests cover, by what each is: the two that declare a maximum (2
 * and 4), and each way a MAXSCORE declares none (not a float, not single, a default of 0, below 0
 * or infinite, no default).
 */
const maxScoreForms: Readonly<Record<string, MaxScoreForm>> = {
  container: { base: "float", cardinality: "multiple", declares: undefined, written: "2" },
  four: { base: "float", cardinality: "single", declares: 4, written: "4" },
  infinite: { base: "float", cardinality: "single", declares: undefined, written: "INF" },
  integer: { base: "integer", cardinality: "single", declares: undefined, written: "2" },
  negative: { base: "float", cardinality: "single", declares: undefined, written: "-1" },
  noDefault: { base: "float", cardinality: "single", declares: undefined, written: undefined },
  two: { base: "float", cardinality: "single", declares: 2, written: "2" },
  zero: { base: "float", cardinality: "single", declares: undefined, written: "0" },
};

/**
 * MAXSCORE declared in a form.
 *
 * @param form - The form.
 * @returns Its declaration.
 */
const maxScoreOf = (form: MaxScoreForm): XmlElement =>
  element(
    "qti-outcome-declaration",
    { "base-type": form.base, cardinality: form.cardinality, identifier: "MAXSCORE" },
    form.written === undefined
      ? []
      : [element("qti-default-value", {}, [element("qti-value", {}, [text(form.written)])])],
  );

/**
 * SCORE's `normal-maximum` as the tests write it: none, or the number written.
 */
const normalMaxima: readonly (number | undefined)[] = [undefined, 2, 4];

/**
 * The compiled maximum, or the refusal code, of an item whose credit can be partial (two parts,
 * SCORE raised by 1 for each), SCORE and MAXSCORE declared as given.
 *
 * @param normalMaximum - SCORE's `normal-maximum`, if written.
 * @param maxScore - MAXSCORE's form, if declared.
 * @returns The maximum, or the code.
 */
const twoPartMaximum = (
  normalMaximum: number | undefined,
  maxScore: MaxScoreForm | undefined,
): number | string => {
  const compiled = itemOf(
    [
      response("A", "a", []),
      response("B", "b", []),
      normalMaximum === undefined ? bareScore : score(String(normalMaximum)),
      ...(maxScore === undefined ? [] : [maxScoreOf(maxScore)]),
      sumOf(["A", "B"]),
    ],
    [entry("A"), entry("B")],
  );

  return compiled.ok
    ? (compiled.value.warnings[0]?.code ?? compiled.value.maximum ?? "none")
    : compiled.refusal.code;
};

/**
 * An item that maps its one response under `map_response`, the entry's value given, SCORE with no
 * `normal-maximum` and MAXSCORE declaring 1.
 *
 * @param value - The mapped value.
 * @returns The compiled warning code where it warns, else its maximum; or the refusal code.
 */
const mappedUnderMaxScore = (value: string): number | string => {
  const compiled = itemOf(
    [
      response("RESPONSE", "a", [
        element("qti-mapping", { "default-value": "0" }, [
          element("qti-map-entry", { "map-key": "a", "mapped-value": value }, []),
        ]),
      ]),
      bareScore,
      maxScoreOf({ base: "float", cardinality: "single", declares: 1, written: "1" }),
      element("qti-response-processing", { template: template("map_response") }, []),
    ],
    [entry("RESPONSE")],
  );

  return compiled.ok
    ? (compiled.value.warnings[0]?.code ?? compiled.value.maximum ?? "none")
    : compiled.refusal.code;
};

/**
 * What the tests of a MAXSCORE its response processing sets are checked against: QTI 3.0.1's
 * OutcomeDeclaration, "Items that declare a maximum score (in multiple response choice
 * interactions, for example) should do so by declaring the MAXSCORE variable. MAXSCORE MUST be a
 * float.", read by reading `declared-maximum`: a single float MAXSCORE states the item's maximum by
 * the constant its default holds, where that is above 0, and by each constant its response
 * processing sets it to; the item states one maximum where those are one number, and none where
 * its rules compute MAXSCORE or the numbers differ, which an item whose credit can be partial and
 * that declares no `normal-maximum` is refused for (`undeclared-scoring`); SCORE's
 * `normal-maximum`, where declared, governs whatever MAXSCORE is. The two-part item the space
 * compiles earns 2 at its key, so a stated maximum above 2 is warned `key-short` (G17).
 */
const setMaxScoreOracle =
  "QTI 3.0.1 ASI §4.5 OutcomeDeclaration (declaring the MAXSCORE variable: its default or the constant its response processing sets) and §5.108 (normal-maximum), reading `declared-maximum`; G17; and the law `score-above-maximum`: both parts at their keys reach 2, so a maximum below 2 is refused";

/**
 * A set of MAXSCORE to a constant of a base type.
 *
 * @param base - The constant's base type.
 * @param value - The constant, as written.
 * @returns The rule.
 */
const setMaxScore = (base: string, value: string): XmlElement =>
  set("MAXSCORE", element("qti-base-value", { "base-type": base }, [text(value)]));

/**
 * A condition on part A's match, setting MAXSCORE to one constant where it holds and another where
 * it does not.
 *
 * @param matched - MAXSCORE where A matches.
 * @param otherwise - MAXSCORE where it does not.
 * @returns The rule.
 */
const maxScoreByPath = (matched: string, otherwise: string): XmlElement =>
  element("qti-response-condition", {}, [
    element("qti-response-if", {}, [
      element("qti-match", {}, [
        element("qti-variable", { identifier: "A" }, []),
        element("qti-correct", { identifier: "A" }, []),
      ]),
      setMaxScore("float", matched),
    ]),
    element("qti-response-else", {}, [setMaxScore("float", otherwise)]),
  ]);

/**
 * How a response processing may set MAXSCORE: its rules, each constant they set it to, and
 * whether they compute it.
 */
interface MaxScoreSetting {
  readonly computed: boolean;
  readonly constants: readonly number[];
  readonly rules: readonly XmlElement[];
}

/**
 * The settings the tests cover, by what each is: none; a constant and a smaller one set on every
 * path (an integer one is no set a float MAXSCORE takes, `set-type`, §5.130); one constant on both
 * of two paths; two constants on two paths; a sum and a variable, each computed.
 */
const maxScoreSettings: Readonly<Record<string, MaxScoreSetting>> = {
  bothPaths: { computed: false, constants: [2], rules: [maxScoreByPath("2", "2")] },
  float: { computed: false, constants: [2], rules: [setMaxScore("float", "2")] },
  none: { computed: false, constants: [], rules: [] },
  one: { computed: false, constants: [1], rules: [setMaxScore("float", "1")] },
  sum: {
    computed: true,
    constants: [],
    rules: [
      set(
        "MAXSCORE",
        element("qti-sum", {}, [
          element("qti-base-value", { "base-type": "float" }, [text("1")]),
          element("qti-base-value", { "base-type": "float" }, [text("1")]),
        ]),
      ),
    ],
  },
  twoPaths: { computed: false, constants: [1, 2], rules: [maxScoreByPath("2", "1")] },
  variable: {
    computed: true,
    constants: [],
    rules: [set("MAXSCORE", element("qti-variable", { identifier: "SCORE" }, []))],
  },
};

/**
 * MAXSCORE's defaults the tests cover: none, 0 (no maximum), the 2 the float settings set, and 1,
 * another.
 */
const maxScoreDefaults: readonly (string | undefined)[] = [undefined, "0", "1", "2"];

/**
 * The compiled maximum, or the refusal code, of the two-part item whose SCORE is raised by 1 for
 * each part, MAXSCORE a single float with the default given, set by the rules given before the
 * scoring, and SCORE's `normal-maximum` as given.
 *
 * @param normalMaximum - SCORE's `normal-maximum`, if written.
 * @param written - MAXSCORE's default, if written.
 * @param setting - How the response processing sets MAXSCORE.
 * @returns The maximum, or the code.
 */
const setMaximum = (
  normalMaximum: string | undefined,
  written: string | undefined,
  setting: MaxScoreSetting,
): number | string => {
  const compiled = itemOf(
    [
      response("A", "a", []),
      response("B", "b", []),
      normalMaximum === undefined ? bareScore : score(normalMaximum),
      maxScoreOf({ base: "float", cardinality: "single", declares: undefined, written }),
      element("qti-response-processing", {}, [...setting.rules, ...sumOf(["A", "B"]).children]),
    ],
    [entry("A"), entry("B")],
  );

  return compiled.ok
    ? (compiled.value.warnings[0]?.code ?? compiled.value.maximum ?? "none")
    : compiled.refusal.code;
};

/**
 * The oracle of the container mapping search: the information model's own definition of the map
 * response expression and of a mapping, applied by enumeration.
 */
const containerMappingOracle =
  "QTI 3.0.1 info model §2.11.1.5 (a container maps to the sum of its distinct values' mapped values), §5.88.1-§5.88.3 (lower-bound and upper-bound bound a container's result, none where unspecified; default-value maps a value no entry maps), §5.30.2 (max-choices), reading `response-limits` (only presented choices, each once, at most max-choices); every response enumerated";

/**
 * A mapping of the container search: each choice's entry value (none: unmapped), an extra entry,
 * the default, the choice interaction's `max-choices` and the bounds written.
 */
interface ContainerMapping {
  readonly defaultValue: number;
  readonly entries: readonly (number | undefined)[];
  readonly extra: "none" | "repeat" | "unpresented";
  readonly lowerBound: number | undefined;
  readonly maxChoices: number;
  readonly upperBound: number | undefined;
}

/**
 * The choices the search's interaction presents.
 */
const presentedChoices = ["A", "B", "C"] as const;

/**
 * The search's mapping as keyed entries in document order: each mapped choice, then the extra
 * entry: A again (a later entry its first never lets reach), or D, which no choice presents.
 *
 * @param mapping - The mapping.
 * @returns Its entries.
 */
const keyedEntries = (mapping: ContainerMapping): readonly (readonly [string, number])[] => [
  ...presentedChoices.flatMap((choice, index) => {
    const value = mapping.entries[index];

    return value === undefined ? [] : [[choice, value] as const];
  }),
  ...(mapping.extra === "repeat" ? [["A", 5] as const] : []),
  ...(mapping.extra === "unpresented" ? [["D", 5] as const] : []),
];

/**
 * Whether every response the candidate can give maps within [0, maximum], by enumeration: each
 * set of distinct presented choices of at most `max-choices`, the empty one the NULL response,
 * mapped by the first entry keyed to each choice or by the default, summed, then held to the bounds
 * written.
 *
 * @param mapping - The mapping.
 * @param maximum - The item's maximum.
 * @returns Whether every response does.
 */
const everyResponseWithin = (mapping: ContainerMapping, maximum: number): boolean => {
  const entries = keyedEntries(mapping);
  const subsets: (readonly string[])[] = [[]];
  for (const choice of presentedChoices) {
    for (const subset of subsets.slice()) {
      subsets.push([...subset, choice]);
    }
  }

  return subsets
    .filter((subset) => subset.length <= mapping.maxChoices)
    .every((subset) => {
      const sum = subset.reduce(
        (total, choice) =>
          total + (entries.find(([key]) => key === choice)?.[1] ?? mapping.defaultValue),
        0,
      );
      const held = Math.min(
        mapping.upperBound ?? Number.POSITIVE_INFINITY,
        Math.max(mapping.lowerBound ?? Number.NEGATIVE_INFINITY, sum),
      );

      return held >= 0 && held <= maximum;
    });
};

/**
 * The law's code for a Choice item whose multiple response is mapped and scored by
 * `map_response`, SCORE out of 2.
 *
 * @param mapping - The mapping.
 * @returns The code, or `ok`.
 */
const containerMappingCode = (mapping: ContainerMapping): string =>
  codeOf(
    itemOf(
      [
        element(
          "qti-response-declaration",
          { "base-type": "identifier", cardinality: "multiple", identifier: "RESPONSE" },
          [
            element(
              "qti-mapping",
              {
                "default-value": String(mapping.defaultValue),
                ...(mapping.lowerBound === undefined
                  ? {}
                  : { "lower-bound": String(mapping.lowerBound) }),
                ...(mapping.upperBound === undefined
                  ? {}
                  : { "upper-bound": String(mapping.upperBound) }),
              },
              keyedEntries(mapping).map(([key, value]) =>
                element("qti-map-entry", { "map-key": key, "mapped-value": String(value) }, []),
              ),
            ),
          ],
        ),
        score("2"),
        element("qti-response-processing", { template: template("map_response") }, []),
      ],
      [
        element(
          "qti-choice-interaction",
          { "max-choices": String(mapping.maxChoices), "response-identifier": "RESPONSE" },
          presentedChoices.map((choice) =>
            element("qti-simple-choice", { identifier: choice }, [text(choice)]),
          ),
        ),
      ],
    ),
  );

describe("the scoring law", () => {
  it("does not judge a writing item, whose verdict is an input (D8)", () => {
    const essay = element(
      "qti-response-declaration",
      { "base-type": "string", cardinality: "single", identifier: "RESPONSE" },
      [],
    );
    const compiled = itemOf(
      [essay, score("4")],
      [element("qti-extended-text-interaction", { "response-identifier": "RESPONSE" }, [])],
    );
    assert.strictEqual(compiled.ok ? compiled.value.maximum : undefined, 4);
  });

  it("refuses an item with no response processing, or one with neither rules nor a template (§5.113)", () => {
    assert.strictEqual(
      codeOf(itemOf([response("RESPONSE", "a", []), score("1")], [entry("RESPONSE")])),
      "no-response-processing",
    );
    assert.strictEqual(
      codeOf(
        itemOf(
          [response("RESPONSE", "a", []), score("1"), element("qti-response-processing", {}, [])],
          [entry("RESPONSE")],
        ),
      ),
      "no-response-processing",
    );
  });

  it("takes an all-or-nothing item's maximum from the constant it awards, and refuses a normal-maximum that is another (§5.108)", () => {
    const rp = element("qti-response-processing", { template: template("match_correct") }, []);
    assert.strictEqual(
      codeOf(itemOf([response("RESPONSE", "a", []), bareScore, rp], [entry("RESPONSE")])),
      "ok",
    );
    assert.strictEqual(
      codeOf(itemOf([response("RESPONSE", "a", []), score("1"), rp], [entry("RESPONSE")])),
      "ok",
    );
    assert.strictEqual(
      codeOf(itemOf([response("RESPONSE", "a", []), score("2"), rp], [entry("RESPONSE")])),
      "undeclared-scoring",
    );
  });

  it("refuses an item whose credit can be partial and whose SCORE declares no normal-maximum above 0 (§5.108)", () => {
    const declared = [response("A", "a", []), response("B", "b", [])];
    const body = [entry("A"), entry("B")];
    assert.strictEqual(
      codeOf(itemOf([...declared, bareScore, sumOf(["A", "B"])], body)),
      "undeclared-scoring",
    );
    assert.strictEqual(
      codeOf(itemOf([...declared, score("0"), sumOf(["A", "B"])], body)),
      "undeclared-scoring",
    );
    assert.strictEqual(codeOf(itemOf([...declared, score("2"), sumOf(["A", "B"])], body)), "ok");
  });

  it("refuses a single response's mapping whose default or mapped value leaves [0, maximum], its bounds never applying (§5.83, reading `mapping-bounds`)", () => {
    const rp = element("qti-response-processing", { template: template("map_response") }, []);
    const mapped = (defaultValue: string, value: string) =>
      codeOf(
        itemOf(
          [
            response("RESPONSE", "a", [
              element(
                "qti-mapping",
                { "default-value": defaultValue, "lower-bound": "0", "upper-bound": "1" },
                [element("qti-map-entry", { "map-key": "a", "mapped-value": value }, [])],
              ),
            ]),
            score("1"),
            rp,
          ],
          [entry("RESPONSE")],
        ),
      );
    assert.strictEqual(mapped("-1", "1"), "undeclared-scoring");
    assert.strictEqual(mapped("0", "2"), "undeclared-scoring");
    assert.strictEqual(mapped("0", "1"), "ok");
  });

  it("bounds only a mapping SCORE reads: a feedback bitmask keeps its own bounds, a mapping that reaches SCORE through a value, an outcome, a guard or an exit is bounded (reading `score-read-mappings`)", () => {
    const bitmask = element("qti-mapping", { "default-value": "0", "upper-bound": "31" }, [
      element("qti-map-entry", { "map-key": "a", "mapped-value": "16" }, []),
    ]);
    const mapped = element("qti-map-response", { identifier: "RESPONSE" }, []);
    const isSixteen = element("qti-equal", {}, [
      mapped,
      element("qti-base-value", { "base-type": "float" }, [text("16")]),
    ]);
    const feedback = set(
      "FEEDBACK",
      element("qti-base-value", { "base-type": "identifier" }, [text("SIXTEEN")]),
    );
    const one = element("qti-base-value", { "base-type": "float" }, [text("1")]);
    const matched = when(
      element("qti-match", {}, [
        element("qti-variable", { identifier: "RESPONSE" }, []),
        element("qti-correct", { identifier: "RESPONSE" }, []),
      ]),
      [set("SCORE", one)],
    );
    const lawOf = (rules: readonly XmlElement[], declared: readonly XmlElement[]) =>
      codeOf(
        itemOf(
          [
            response("RESPONSE", "a", [bitmask]),
            score("1"),
            element(
              "qti-outcome-declaration",
              { "base-type": "identifier", cardinality: "single", identifier: "FEEDBACK" },
              [],
            ),
            ...declared,
            element("qti-response-processing", {}, rules),
          ],
          [entry("RESPONSE")],
        ),
      );
    const part = element(
      "qti-outcome-declaration",
      { "base-type": "float", cardinality: "single", identifier: "PART" },
      [],
    );

    assert.strictEqual(lawOf([when(isSixteen, [feedback]), matched], []), "ok");
    assert.strictEqual(
      lawOf(
        [element("qti-response-processing-fragment", {}, [when(isSixteen, [feedback])]), matched],
        [],
      ),
      "ok",
    );
    assert.strictEqual(lawOf([when(isSixteen, [set("SCORE", one)])], []), "undeclared-scoring");
    assert.strictEqual(
      lawOf([when(isSixteen, [feedback]), set("SCORE", mapped)], []),
      "undeclared-scoring",
    );
    assert.strictEqual(
      lawOf(
        [set("PART", mapped), set("SCORE", element("qti-variable", { identifier: "PART" }, []))],
        [part],
      ),
      "undeclared-scoring",
    );

    const count = element(
      "qti-outcome-declaration",
      { "base-type": "integer", cardinality: "single", identifier: "COUNT" },
      [],
    );
    const counted = set("COUNT", element("qti-truncate", {}, [mapped]));
    assert.strictEqual(
      lawOf(
        [
          counted,
          set(
            "SCORE",
            element("qti-index", { n: "COUNT" }, [
              element("qti-ordered", {}, [one, one, one, one, one, one, one, one, one, one]),
            ]),
          ),
        ],
        [count],
      ),
      "undeclared-scoring",
    );
    assert.strictEqual(
      lawOf(
        [
          counted,
          set(
            "SCORE",
            element("qti-sum", {}, [element("qti-repeat", { "number-repeats": " COUNT " }, [one])]),
          ),
        ],
        [count],
      ),
      "undeclared-scoring",
    );
    assert.strictEqual(
      lawOf(
        [
          counted,
          when(
            element("qti-pattern-match", { pattern: "{COUNT}" }, [
              element("qti-base-value", { "base-type": "string" }, [text("16")]),
            ]),
            [set("SCORE", one)],
          ),
        ],
        [count],
      ),
      "undeclared-scoring",
    );
    assert.strictEqual(
      lawOf([element("qti-lookup-outcome-value", { identifier: "SCORE" }, [mapped])], []),
      "undeclared-scoring",
    );
    assert.strictEqual(
      codeOf(
        itemOf(
          [
            response("RESPONSE", "a", [bitmask]),
            score("1"),
            element("qti-response-processing", { template: template("map_response") }, []),
          ],
          [entry("RESPONSE")],
        ),
      ),
      "undeclared-scoring",
    );

    const drawn = element("qti-random-float", { max: "1", min: "0" }, []);
    assert.strictEqual(
      lawOf(
        [
          when(isSixteen, [
            set("FEEDBACK", element("qti-base-value", { "base-type": "identifier" }, [text("D")])),
            set("PART", drawn),
          ]),
          set("SCORE", drawn),
        ],
        [part],
      ),
      "undeclared-scoring",
    );
    assert.strictEqual(
      lawOf(
        [
          when(isSixteen, [
            set(
              "FEEDBACK",
              element("qti-custom-operator", { definition: "https://grader.example/feedback" }, []),
            ),
          ]),
          matched,
        ],
        [],
      ),
      "undeclared-scoring",
    );
    assert.strictEqual(
      lawOf(
        [
          set("PART", mapped),
          when(
            element("qti-equal", { tolerance: "0 PART", "tolerance-mode": "absolute" }, [
              one,
              element("qti-base-value", { "base-type": "float" }, [text("1")]),
            ]),
            [set("SCORE", one)],
          ),
        ],
        [part],
      ),
      "undeclared-scoring",
    );
    assert.strictEqual(
      codeOf(
        itemOf(
          [
            response("RESPONSE", "a", [bitmask]),
            score("1"),
            element(
              "qti-template-declaration",
              { "base-type": "float", cardinality: "single", identifier: "T" },
              [],
            ),
            element("qti-template-processing", {}, [
              element("qti-set-template-value", { identifier: "T" }, [mapped]),
            ]),
            element("qti-response-processing", {}, [
              set("SCORE", element("qti-variable", { identifier: "T" }, [])),
            ]),
          ],
          [entry("RESPONSE")],
        ),
      ),
      "undeclared-scoring",
    );

    assert.strictEqual(
      lawOf(
        [
          element("qti-response-condition", {}, [
            element("qti-response-if", {}, [isSixteen, feedback]),
            element("qti-response-else-if", {}, [
              element("qti-gt", {}, [
                drawn,
                element("qti-base-value", { "base-type": "float" }, [text("2")]),
              ]),
            ]),
          ]),
          set("SCORE", drawn),
        ],
        [],
      ),
      "undeclared-scoring",
    );
    assert.strictEqual(
      lawOf(
        [
          when(isSixteen, [
            set(
              "completionStatus",
              element("qti-base-value", { "base-type": "identifier" }, [text("bogus")]),
            ),
          ]),
          matched,
        ],
        [],
      ),
      "undeclared-scoring",
    );
    assert.strictEqual(
      lawOf([set("PART", element("qti-round", {}, [mapped])), matched], [part]),
      "undeclared-scoring",
    );

    assert.strictEqual(
      lawOf(
        [
          element("qti-response-condition", {}, [
            element("qti-response-else", {}, [set("SCORE", one)]),
            element("qti-response-if", {}, [isSixteen, feedback]),
          ]),
        ],
        [],
      ),
      "undeclared-scoring",
    );

    assert.strictEqual(
      lawOf(
        [
          element("qti-response-condition", {}, [
            element("qti-response-if", {}, [
              element("qti-match", {}, [
                element("qti-variable", { identifier: "RESPONSE" }, []),
                element("qti-correct", { identifier: "RESPONSE" }, []),
              ]),
              set("SCORE", one),
            ]),
            element("qti-response-else-if", {}, [isSixteen, feedback]),
          ]),
        ],
        [],
      ),
      "ok",
    );
    assert.strictEqual(
      lawOf(
        [
          element("qti-response-condition", {}, [
            element("qti-response-if", {}, [isSixteen, feedback]),
            element("qti-response-else", {}, [set("SCORE", one)]),
          ]),
        ],
        [],
      ),
      "undeclared-scoring",
    );

    assert.strictEqual(
      lawOf([when(isSixteen, [feedback, element("qti-exit-response", {}, [])]), matched], []),
      "undeclared-scoring",
    );
    assert.strictEqual(
      lawOf(
        [
          element("qti-response-condition", {}, [
            element("qti-response-if", {}, [isSixteen, feedback]),
            element("qti-response-else", {}, [set("SCORE", one)]),
          ]),
        ],
        [],
      ),
      "undeclared-scoring",
    );
  });

  it("bounds an area mapping SCORE reads through qti-map-response-point, and keeps a feedback-only one's bounds (reading `score-read-mappings`)", () => {
    const pointed = element("qti-map-response-point", { identifier: "RESPONSE" }, []);
    const one = element("qti-base-value", { "base-type": "float" }, [text("1")]);
    const isSixteen = element("qti-equal", {}, [
      pointed,
      element("qti-base-value", { "base-type": "float" }, [text("16")]),
    ]);
    const hit = element("qti-not", {}, [
      element("qti-is-null", {}, [element("qti-variable", { identifier: "RESPONSE" }, [])]),
    ]);

    assert.strictEqual(pointOf([set("SCORE", pointed)]), "undeclared-scoring");
    assert.strictEqual(
      pointOf([
        when(isSixteen, [
          set("FEEDBACK", element("qti-base-value", { "base-type": "identifier" }, [text("IN")])),
        ]),
        when(hit, [set("SCORE", one)]),
        set(
          "SCORE",
          element("qti-sum", {}, [
            element("qti-variable", { identifier: "SCORE" }, []),
            element("qti-base-value", { "base-type": "float" }, [text("0")]),
          ]),
        ),
      ]),
      "ok",
    );
  });

  it("counts a variable the body shows an interaction by as read by SCORE: a feedback block over an interaction is no feedback-only outcome (reading `score-read-mappings`)", () => {
    assert.strictEqual(gatedOf(true), "undeclared-scoring");
    assert.strictEqual(gatedOf(false), "ok");
  });

  it("refuses a multi-part item scored by a template or by rules that leave a part unread, and admits one that reads every part", () => {
    const declared = [response("A", "a", []), response("B", "b", []), score("2")];
    const body = [entry("A"), entry("B")];
    assert.strictEqual(
      codeOf(
        itemOf(
          [
            ...declared,
            element("qti-response-processing", { template: template("match_correct") }, []),
          ],
          body,
        ),
      ),
      "undeclared-scoring",
    );
    assert.strictEqual(codeOf(itemOf([...declared, sumOf(["A"])], body)), "undeclared-scoring");
    assert.strictEqual(codeOf(itemOf([...declared, sumOf(["A", "B"])], body)), "ok");
  });

  it("refuses at compile a score its literals reach above normal-maximum, and fails at run time one only the run reaches, clamping none", () => {
    assert.strictEqual(
      codeOf(
        itemOf(
          [response("A", "a", []), response("B", "b", []), score("1"), sumOf(["A", "B"])],
          [entry("A"), entry("B")],
        ),
      ),
      "undeclared-scoring",
    );
    const compiled = itemOf(
      [response("A", "a", []), response("B", "b", []), score("1"), step, stepSumOf(["A", "B"])],
      [entry("A"), entry("B")],
    );
    const item = compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
    const session: ItemSession = {
      duration: 1,
      numAttempts: 0n,
      prior: { kind: "none" },
      seed: processingSeed("d", "p", "law"),
      take: {
        correct: new Map<string, Value>(),
        defaults: new Map<string, Value>(),
        templates: new Map<string, Value>(),
      },
    };
    const graded = (a: string, b: string) =>
      gradeAnswer({
        answered: { item, kind: "item" },
        context: new Map(),
        evaluations: new Map(),
        readAt: { microseconds: 2n },
        responses: {
          at: { microseconds: 1n },
          kind: "save",
          values: new Map([
            ["A", textValue("string", a)],
            ["B", textValue("string", b)],
          ]),
        },
        session,
      });
    const half = graded("a", "x");
    assert.deepStrictEqual(
      "result" in half && half.result.kind === "done" ? half.result.credit : undefined,
      {
        earned: 1,
        kind: "full",
        maximum: 1,
      },
    );

    const both = graded("a", "b");
    assert.deepStrictEqual("failure" in both ? both.failure : undefined, {
      kind: "score-bound",
      maximum: 1,
      score: 2,
    });
  });

  it("admits a multi-part item an operator answered from the item whole scores, and no other unread part: not one read by an operator with operands, recorded or computed", () => {
    assert.strictEqual(
      twoPartsOver(
        scoredBy(element("qti-custom-operator", { definition: wholeItemScore.key.definition }, [])),
      ),
      "ok",
    );
    assert.strictEqual(
      twoPartsOver(
        scoredBy(
          element("qti-custom-operator", { definition: partScore.key.definition }, [
            element("qti-variable", { identifier: "A" }, []),
          ]),
        ),
      ),
      "undeclared-scoring",
    );

    const declared = [response("A", "a", []), response("B", "b", []), score("2")];
    const body = [entry("A"), entry("B")];
    assert.strictEqual(
      codeOf(
        itemOf([...declared, element("qti-response-processing", {}, [spacedPoint("A")])], body),
      ),
      "undeclared-scoring",
    );
    assert.strictEqual(
      codeOf(
        itemOf(
          [
            ...declared,
            element("qti-response-processing", {}, [spacedPoint("A"), spacedPoint("B")]),
          ],
          body,
        ),
      ),
      "ok",
    );
  });

  it.effect(
    "takes a partial-capable item's maximum from SCORE's normal-maximum or, failing that, MAXSCORE's default, normal-maximum governing where both are declared, and refuses an item that declares neither (§4.5, §5.108, reading `declared-maximum`)",
    (ctx) => {
      const forms = [undefined, ...Object.values(maxScoreForms)];
      const [first, ...rest] = normalMaxima.flatMap((normalMaximum) =>
        forms.map((maxScore) => ({ maxScore, normalMaximum })),
      );

      return everyMember(
        ctx,
        {
          box: "SCORE's normal-maximum none, 2 or 4, by MAXSCORE undeclared or in each form",
          members: [first ?? assert.fail("a member is listed"), ...rest],
          oracle: maxScoreOracle,
          suite: "processing/compile/declared-maximum",
        },
        ({ maxScore, normalMaximum }) => {
          const declares = maxScore?.declares;
          const declared = normalMaximum ?? declares;
          const expected =
            declared === undefined ? "undeclared-scoring" : declared > 2 ? "key-short" : declared;
          assert.strictEqual(
            twoPartMaximum(normalMaximum, maxScore),
            expected,
            `normal-maximum ${String(normalMaximum)}, MAXSCORE ${JSON.stringify(maxScore)}`,
          );
        },
      );
    },
  );

  it("takes an all-or-nothing item's maximum from its award whatever MAXSCORE declares, and bounds a partial-capable item's mapping within MAXSCORE (§4.5, §5.83, readings `declared-maximum` and `mapping-bounds`)", () => {
    const rp = element("qti-response-processing", { template: template("match_correct") }, []);
    const awarded = (form: MaxScoreForm) => {
      const compiled = itemOf(
        [response("RESPONSE", "a", []), bareScore, maxScoreOf(form), rp],
        [entry("RESPONSE")],
      );

      return compiled.ok ? compiled.value.maximum : compiled.refusal.code;
    };
    assert.strictEqual(
      awarded({ base: "float", cardinality: "single", declares: 1, written: "1" }),
      1,
    );
    assert.strictEqual(awarded(maxScoreForms["two"] ?? assert.fail("listed")), 1);
    assert.strictEqual(awarded(maxScoreForms["zero"] ?? assert.fail("listed")), 1);

    assert.strictEqual(mappedUnderMaxScore("1"), 1);
    assert.strictEqual(mappedUnderMaxScore("2"), "undeclared-scoring");
  });

  it.effect(
    "takes the constant a response processing sets MAXSCORE to as the item's maximum, as its default is, and refuses a partial-capable item whose MAXSCORE is computed or is two numbers, normal-maximum governing where declared (§4.5, reading `declared-maximum`)",
    (ctx) => {
      const settings = Object.values(maxScoreSettings);
      const [first, ...rest] = [undefined, "2"].flatMap((normalMaximum) =>
        maxScoreDefaults.flatMap((written) =>
          settings.map((setting) => ({ normalMaximum, setting, written })),
        ),
      );

      return everyMember(
        ctx,
        {
          box: "SCORE's normal-maximum none or 2, by MAXSCORE's default none, 0, 1 or 2, by each way its response processing sets it",
          members: [first ?? assert.fail("a member is listed"), ...rest],
          oracle: setMaxScoreOracle,
          suite: "processing/compile/set-maximum",
        },
        ({ normalMaximum, setting, written }) => {
          const byDefault = written !== undefined && Number(written) > 0 ? [Number(written)] : [];
          const stated = [...new Set([...byDefault, ...setting.constants])];
          const [one, ...more] = stated;
          const maximum =
            normalMaximum === undefined
              ? setting.computed || more.length > 0 || one === undefined || !(one > 0)
                ? undefined
                : one
              : Number(normalMaximum);
          const expected =
            maximum === undefined || maximum < 2
              ? "undeclared-scoring"
              : maximum > 2
                ? "key-short"
                : maximum;
          assert.strictEqual(
            setMaximum(normalMaximum, written, setting),
            expected,
            `normal-maximum ${String(normalMaximum)}, default ${String(written)}, ${JSON.stringify(setting.constants)}${setting.computed ? " computed" : ""}`,
          );
        },
      );
    },
  );

  it("takes no maximum from a computed MAXSCORE where the item needs none: an all-or-nothing item's is its award, a writing item has none (§4.5, reading `declared-maximum`)", () => {
    const computed = maxScoreSettings["sum"] ?? assert.fail("listed");
    const declared = maxScoreOf({
      base: "float",
      cardinality: "single",
      declares: undefined,
      written: undefined,
    });
    const allOrNothing = itemOf(
      [
        response("RESPONSE", "a", []),
        bareScore,
        declared,
        element("qti-response-processing", {}, [
          ...computed.rules,
          when(
            element("qti-match", {}, [
              element("qti-variable", { identifier: "RESPONSE" }, []),
              element("qti-correct", { identifier: "RESPONSE" }, []),
            ]),
            [set("SCORE", element("qti-base-value", { "base-type": "float" }, [text("1")]))],
          ),
        ]),
      ],
      [entry("RESPONSE")],
    );
    assert.strictEqual(allOrNothing.ok ? allOrNothing.value.maximum : allOrNothing.refusal.code, 1);

    const writing = itemOf(
      [
        element(
          "qti-response-declaration",
          { "base-type": "string", cardinality: "single", identifier: "RESPONSE" },
          [],
        ),
        bareScore,
        declared,
        element("qti-response-processing", {}, computed.rules),
      ],
      [element("qti-extended-text-interaction", { "response-identifier": "RESPONSE" }, [])],
    );
    assert.strictEqual(writing.ok ? writing.value.maximum : writing.refusal.code, undefined);
  });
  it.effect(
    "admits a container mapping exactly where every response the candidate can give maps within [0, maximum], an absent bound bounding nothing (§2.11.1.5, §5.88, readings `mapping-bounds` and `response-limits`)",
    (ctx) => {
      const values = [undefined, -1, 1, 2];
      const entries = values.flatMap((a) =>
        values.flatMap((b) => values.map((c) => [a, b, c] as const)),
      );
      const [first, ...rest] = entries.flatMap((mapped) =>
        (["none", "repeat", "unpresented"] as const).flatMap((extra) =>
          [-1, 0, 1].flatMap((defaultValue) =>
            [1, 2, 3].flatMap((maxChoices) =>
              [undefined, -1, 0].flatMap((lowerBound) =>
                [undefined, 2, 3].map((upperBound): ContainerMapping => ({
                  defaultValue,
                  entries: mapped,
                  extra,
                  lowerBound,
                  maxChoices,
                  upperBound,
                })),
              ),
            ),
          ),
        ),
      );

      return everyMember(
        ctx,
        {
          box: "a Choice of A, B and C, its multiple response mapped A, B and C each unmapped, -1, 1 or 2, then A again or D at 5 or no entry, default -1, 0 or 1, max-choices 1 to 3, lower-bound none, -1 or 0, upper-bound none, 2 or 3, SCORE out of 2 by map_response",
          members: [first ?? assert.fail("a member is listed"), ...rest],
          oracle: containerMappingOracle,
          suite: "processing/compile/container-mapping",
        },
        (mapping) => {
          const code = containerMappingCode(mapping);
          if (everyResponseWithin(mapping, 2)) {
            assert.notStrictEqual(code, "undeclared-scoring", JSON.stringify(mapping));
          } else {
            assert.strictEqual(code, "undeclared-scoring", JSON.stringify(mapping));
          }
        },
      );
    },
  );

  it("refuses a container mapping whose default no limit on the response's values bounds, and names why (§5.88.3, reading `mapping-bounds`)", () => {
    const portable = (defaultValue: string) => {
      const compiled = itemOf(
        [
          element(
            "qti-response-declaration",
            { "base-type": "identifier", cardinality: "multiple", identifier: "RESPONSE" },
            [
              element("qti-mapping", { "default-value": defaultValue }, [
                element("qti-map-entry", { "map-key": "A", "mapped-value": "1" }, []),
                element("qti-map-entry", { "map-key": "B", "mapped-value": "1" }, []),
              ]),
            ],
          ),
          score("2"),
          element("qti-response-processing", { template: template("map_response") }, []),
        ],
        [
          element(
            "qti-portable-custom-interaction",
            { "custom-interaction-type-identifier": "x", "response-identifier": "RESPONSE" },
            [],
          ),
        ],
      );

      return compiled.ok ? "ok" : `${compiled.refusal.code}: ${compiled.refusal.detail}`;
    };
    assert.notInclude(portable("0"), "undeclared-scoring");
    assert.include(portable("-0.5"), "nothing limits how many values the response holds");
    assert.include(portable("0.5"), "nothing limits how many values the response holds");
  });
});

/**
 * The rubric law's cases: the rules of the essay item (`#processing/test/rubric-item.ts`), SCORE's
 * `normal-maximum`, the rubric versions its publication carries, and the compile's maximum or
 * refusal code the law gives.
 */
const rubricLawCases: readonly (readonly [
  string,
  string,
  string | undefined,
  Rubrics,
  number | string,
])[] = (() => {
  const grade = (outcome: string, graded: string) =>
    `<qti-set-outcome-value identifier="${outcome}">${rubricCall(graded, undefined, "1")}</qti-set-outcome-value>`;
  const scoreOf = (outcome: string) =>
    `<qti-field-value field-identifier="score"><qti-variable identifier="${outcome}"/></qti-field-value>`;
  const scoreSet = (expression: string) =>
    `<qti-set-outcome-value identifier="SCORE">${expression}</qti-set-outcome-value>`;
  const constant = (value: string) =>
    scoreSet(`<qti-base-value base-type="float">${value}</qti-base-value>`);
  const graded = `${grade("GRADE", "RESPONSE")}${scoreSet(scoreOf("GRADE"))}`;
  const blank = `<qti-response-condition><qti-response-if><qti-is-null><qti-variable identifier="RESPONSE"/></qti-is-null>${constant("0")}</qti-response-if></qti-response-condition>`;
  const matchCorrect = `<qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-match>${constant("1")}</qti-response-if><qti-response-else>${constant("0")}</qti-response-else></qti-response-condition>`;
  const misfit: Rubric = {
    ...essayRubric,
    combine: { kind: "weighted", weights: new Map([["ideas", 1]]) },
  };

  return [
    ["the one form: the call into GRADE, SCORE its score", graded, "4", essayRubrics, 4],
    [
      "one call for each of two rubric-scored responses, SCORE the sum of their scores",
      `${grade("GRADE", "RESPONSE")}${grade("SECOND", "OTHER")}${scoreSet(`<qti-sum>${scoreOf("GRADE")}${scoreOf("SECOND")}</qti-sum>`)}`,
      "8",
      essayRubrics,
      8,
    ],
    [
      "match_correct's rules beside the call",
      `${grade("GRADE", "RESPONSE")}${matchCorrect}`,
      "4",
      essayRubrics,
      "undeclared-scoring",
    ],
    [
      "SCORE = 0, then its score",
      `${grade("GRADE", "RESPONSE")}${constant("0")}${scoreSet(scoreOf("GRADE"))}`,
      "4",
      essayRubrics,
      "undeclared-scoring",
    ],
    [
      "SCORE = 0 alone beside the call",
      `${grade("GRADE", "RESPONSE")}${constant("0")}`,
      "4",
      essayRubrics,
      "undeclared-scoring",
    ],
    [
      "a blank essay's 0 before the one form",
      `${blank}${graded}`,
      "4",
      essayRubrics,
      "undeclared-scoring",
    ],
    [
      "two calls for one response, SCORE the better",
      `${grade("GRADE", "RESPONSE")}${grade("SECOND", "RESPONSE")}${scoreSet(`<qti-max><qti-multiple>${scoreOf("GRADE")}${scoreOf("SECOND")}</qti-multiple></qti-max>`)}`,
      "4",
      essayRubrics,
      "undeclared-scoring",
    ],
    [
      "the call under a condition",
      `<qti-response-condition><qti-response-if><qti-not><qti-is-null><qti-variable identifier="RESPONSE"/></qti-is-null></qti-not>${graded}</qti-response-if></qti-response-condition>`,
      "4",
      essayRubrics,
      "undeclared-scoring",
    ],
    [
      "GRADE set by a second rule too",
      `${graded}<qti-set-outcome-value identifier="GRADE"><qti-variable identifier="SECOND"/></qti-set-outcome-value>`,
      "4",
      essayRubrics,
      "undeclared-scoring",
    ],
    [
      "SCORE a criterion's level, not the score",
      `${grade("GRADE", "RESPONSE")}${scoreSet(`<qti-field-value field-identifier="ideas"><qti-variable identifier="GRADE"/></qti-field-value>`)}`,
      "4",
      essayRubrics,
      "undeclared-scoring",
    ],
    ["a normal-maximum below the rubric's", graded, "2", essayRubrics, "undeclared-scoring"],
    ["a normal-maximum above the rubric's", graded, "5", essayRubrics, "undeclared-scoring"],
    ["no normal-maximum", graded, undefined, essayRubrics, "undeclared-scoring"],
    [
      "a rubric version its publication does not carry",
      graded,
      "4",
      noRubrics,
      "unknown-identifier",
    ],
    [
      "a rubric version whose parts do not fit",
      graded,
      "4",
      rubricsOf([misfit]),
      "unknown-identifier",
    ],
  ];
})();

describe("the rubric law", () => {
  it.effect(
    "compiles an essay whose rules are one rubric-score call a response, set once, and SCORE its score once against the rubric's derived maximum, and refuses any other",
    (ctx) => {
      const [first, ...rest] = rubricLawCases.map(([name]) => name);

      return everyMember(
        ctx,
        {
          box: "the one form, for one response and for two, and each planted violation: match_correct, a constant SCORE, a blank essay's guard, two calls for one response, a condition, a second setter, another field, three maximums, an unpublished and a misfit rubric version",
          members: [first ?? assert.fail("a case"), ...rest],
          oracle:
            "the brief of car C5 R10-QTIPIE and the rubric design of 2026-12-09: no dummy processing, one try, the rubric's maximum the outcome's normal-maximum",
          suite: "processing/compile/rubric-law",
        },
        (name) => {
          const [, rules, normalMaximum, rubrics, expected] =
            rubricLawCases.find(([each]) => each === name) ?? assert.fail(name);
          const compiled = compiledAgainst(rubricItemXml(rules, normalMaximum, ""), rubrics);
          assert.strictEqual(
            compiled.ok ? (compiled.value.maximum ?? "none") : compiled.refusal.code,
            expected,
            name,
          );
        },
      );
    },
  );
});

/**
 * The rubric text law's cases: the rubric blocks the essay item holds, the versions its rules name,
 * and the compile's maximum or refusal code.
 */
const rubricTextCases: readonly (readonly [string, string, "one" | "two", number | string])[] =
  (() => {
    const { body } = essayRubric.text;
    const block = (use: string, view: string, content: string) =>
      `<qti-rubric-block use="${use}" view="${view}"><qti-content-body>${content}</qti-content-body></qti-rubric-block>`;

    return [
      ["no rubric block", "", "one", 4],
      ["its version's text", block("ext:criteria", "scorer", body), "one", 4],
      [
        "its version's text in a pre, indented",
        block("ext:criteria", "scorer", `\n  <pre>${body}</pre>\n`),
        "one",
        4,
      ],
      [
        "its version's one-line text cut into two blocks",
        `${block("ext:criteria", "scorer", body.slice(0, 10))}${block("ext:criteria", "scorer", body.slice(10))}`,
        "one",
        "undeclared-scoring",
      ],
      [
        "another text",
        block("ext:criteria", "scorer", `${body} Kindly.`),
        "one",
        "undeclared-scoring",
      ],
      [
        "its version's text, a word of it in a span",
        block("ext:criteria", "scorer", `<span>${body.slice(0, 5)}</span>${body.slice(5)}`),
        "one",
        "element",
      ],
      [
        "its version's text in a pre with a class",
        block("ext:criteria", "scorer", `<pre class="x">${body}</pre>`),
        "one",
        "element",
      ],
      [
        "the other form's use",
        block("ext:grading-prompt", "scorer", body),
        "one",
        "undeclared-scoring",
      ],
      [
        "shown to the candidate",
        block("ext:criteria", "candidate", body),
        "one",
        "undeclared-scoring",
      ],
      [
        "its version's text beside another text's block",
        `${block("ext:criteria", "scorer", body)}${block("ext:criteria", "scorer", "Another.")}`,
        "one",
        "undeclared-scoring",
      ],
      ["a block of another use, any text", block("ext:notes", "scorer", "Notes."), "one", 4],
      ["two versions named, no block", "", "two", 8],
      [
        "two versions named, a block",
        block("ext:criteria", "scorer", body),
        "two",
        "undeclared-scoring",
      ],
    ];
  })();

describe("the rubric text law", () => {
  it.effect(
    "compiles an essay whose rubric blocks of a rubric text's use show its one version's text exactly, and refuses any other",
    (ctx) => {
      const [first, ...rest] = rubricTextCases.map(([name]) => name);
      const second: Rubric = {
        ...essayRubric,
        text: { body: "Judge the ideas again.", form: "criteria" },
        version: 2n,
      };
      const grade = (outcome: string, graded: string, version: string) =>
        `<qti-set-outcome-value identifier="${outcome}">${rubricCall(graded, undefined, version)}</qti-set-outcome-value>`;
      const scoreOf = (outcome: string) =>
        `<qti-field-value field-identifier="score"><qti-variable identifier="${outcome}"/></qti-field-value>`;
      const rulesOf = (named: "one" | "two") =>
        named === "one"
          ? `${grade("GRADE", "RESPONSE", "1")}<qti-set-outcome-value identifier="SCORE">${scoreOf("GRADE")}</qti-set-outcome-value>`
          : `${grade("GRADE", "RESPONSE", "1")}${grade("SECOND", "OTHER", "2")}<qti-set-outcome-value identifier="SCORE"><qti-sum>${scoreOf("GRADE")}${scoreOf("SECOND")}</qti-sum></qti-set-outcome-value>`;

      return everyMember(
        ctx,
        {
          box: "no block, the version's text plain and in a pre, split in two, another text, another form, the candidate's view, a second block, a block of another use, two versions with and without a block",
          members: [first ?? assert.fail("a case"), ...rest],
          oracle:
            "the rubric design of 2026-12-10: a version's text is the grader's one source, its blocks display it exactly, to the scorer alone",
          suite: "processing/compile/rubric-text-law",
        },
        (name) => {
          const [, blocks, named, expected] =
            rubricTextCases.find(([each]) => each === name) ?? assert.fail(name);
          const compiled = compiledAgainst(
            rubricItemXml(rulesOf(named), named === "one" ? "4" : "8", blocks),
            rubricsOf([essayRubric, second]),
          );
          assert.strictEqual(
            compiled.ok ? (compiled.value.maximum ?? "none") : compiled.refusal.code,
            expected,
            name,
          );
        },
      );
    },
  );
});
