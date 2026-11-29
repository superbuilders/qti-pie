/**
 * The legacy maximum's analysis, STORE-DECLARE's RULE-FULL-MARKS (lane STORE-DECLARE,
 * `rules/full-marks/rule.ts`, 2026-11-29) ported onto the package's tree: the full marks TimeBack's
 * old service (beyond-qti-2 0f3d7b96) inferred for an item that declares neither SCORE's
 * `normal-maximum` nor MAXSCORE, declared as SCORE's `normal-maximum`, so the core's scoring law,
 * which reads declarations alone, grades every request as the old service did. One of the dated
 * TimeBack fallbacks (docs/spec-readings.md, reading `dated-timeback-fallbacks`), applied by
 * `#processing/alpha/timeback.ts` alone, and removed with them.
 *
 * The old service's full marks (`process.ts:317-385`, `summarize`, `fullMarks`,
 * `largestLiteralScore`) are a fact of each run of the program, not of the item: a positive
 * MAXSCORE as the run left it; else, where a `qti-map-response` over a mapped response ran, the
 * first declared mapping's maximum (`templates.ts:127-141`), plus the maximum of each area mapping
 * SCORE's last value was mapped through; else the largest literal SCORE where every SCORE
 * assignment is a numeric `qti-base-value`; else none, read as "correct iff SCORE is 1". A run that
 * assigns no SCORE but evaluated a `qti-and` or `qti-or` is judged by that last and/or instead.
 *
 * So the program is interpreted abstractly over every path (each branch taken or not), tracking
 * what decides the ceiling and an interval for every numeric outcome. Every path whose SCORE can
 * end above 0 must give one ceiling, which is declared; an item where none works is left as it is.
 * A program that assigns SCORE nowhere and decides by an and/or condition gains `SCORE = 1` after
 * each such condition where that reproduces the old verdict on every run, and an item with such a
 * program that declares no SCORE gains its declaration.
 *
 * The analysis gives up (the item is left as it is) past {@link maxStates} distinct runs, the bound
 * the rule states. The package is effect-free, so where the rule throws its give-up, the analysis
 * records it in its context and stops.
 *
 * @module
 */
import { regex } from "arkregex";
import { qtiNamespace } from "#processing/xml.ts";
import type { XmlAttribute, XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * An element as the old service reads it: its local name, its attributes in no namespace by name,
 * its element children of any namespace, its own character data, its parent, and the stored element
 * it reads (none for a published template's).
 */
interface View {
  readonly attributes: ReadonlyMap<string, string>;
  readonly children: View[];
  readonly local: string;
  readonly parent: View | undefined;
  readonly source: XmlElement | undefined;
  readonly text: string;
}

/**
 * The parent of a document's root: none.
 */
const noParent: View | undefined = undefined;

/**
 * The view of a stored element and everything under it.
 *
 * @param element - The element.
 * @param parent - Its parent's view.
 * @returns Its view.
 */
const viewOfElement = (element: XmlElement, parent: View | undefined): View => {
  const view: View = {
    attributes: new Map(
      element.attributes.map((attribute) => [
        attribute.namespace === "" ? attribute.local : `${attribute.namespace}|${attribute.local}`,
        attribute.value,
      ]),
    ),
    children: [],
    local: element.local,
    parent,
    source: element,
    text: element.children.map((node) => (node.kind === "text" ? node.value : "")).join(""),
  };
  for (const child of element.children) {
    if (child.kind === "element") {
      view.children.push(viewOfElement(child, view));
    }
  }

  return view;
};

/**
 * A template's element, built.
 *
 * @param local - Its local name.
 * @param attributes - Its attributes.
 * @param children - Its children.
 * @param text - Its character data.
 * @returns Its view.
 */
const built = (
  local: string,
  attributes: Readonly<Record<string, string>>,
  children: readonly View[],
  text: string,
): View => {
  const view: View = {
    attributes: new Map(Object.entries(attributes)),
    children: [],
    local,
    parent: undefined,
    source: undefined,
    text,
  };
  for (const child of children) {
    view.children.push({ ...child, parent: view });
  }

  return view;
};

/**
 * `qti-set-outcome-value` of an identifier to an expression.
 *
 * @param identifier - The outcome.
 * @param value - The expression.
 * @returns The rule.
 */
const setOf = (identifier: string, value: View): View =>
  built("qti-set-outcome-value", { identifier }, [value], "");

/**
 * A `qti-base-value`.
 *
 * @param base - Its base type.
 * @param text - Its value.
 * @returns The expression.
 */
const baseOf = (base: string, text: string): View =>
  built("qti-base-value", { "base-type": base }, [], text);

/**
 * An if-else condition.
 *
 * @param condition - The condition.
 * @param then - The if's rules.
 * @param otherwise - The else's rules.
 * @returns The rule.
 */
const ifElse = (condition: View, then: readonly View[], otherwise: readonly View[]): View =>
  built(
    "qti-response-condition",
    {},
    [
      built("qti-response-if", {}, [condition, ...then], ""),
      built("qti-response-else", {}, otherwise, ""),
    ],
    "",
  );

/**
 * `RESPONSE` read.
 *
 * @returns The expression.
 */
const response = (): View => built("qti-variable", { identifier: "RESPONSE" }, [], "");

/**
 * `RESPONSE` is NULL.
 *
 * @returns The expression.
 */
const isNullResponse = (): View => built("qti-is-null", {}, [response()], "");

/**
 * `RESPONSE` matches its correct response.
 *
 * @returns The expression.
 */
const matchResponse = (): View =>
  built(
    "qti-match",
    {},
    [response(), built("qti-correct", { identifier: "RESPONSE" }, [], "")],
    "",
  );

/**
 * A response processing of rules.
 *
 * @param rules - The rules.
 * @returns The program.
 */
const program = (rules: readonly View[]): View => built("qti-response-processing", {}, rules, "");

/**
 * The six programs the old service publishes (1edtech's rptemplates at 0f3d7b96), reduced to their
 * rules, by the last path segment of their URI without `.xml` (`templates.ts:46-53`).
 */
const templates: ReadonlyMap<string, View> = new Map([
  [
    "match_correct",
    program([
      ifElse(
        matchResponse(),
        [setOf("SCORE", baseOf("float", "1"))],
        [setOf("SCORE", baseOf("float", "0"))],
      ),
    ]),
  ],
  [
    "CC2_match",
    program([
      ifElse(
        matchResponse(),
        [setOf("SCORE", baseOf("float", "1"))],
        [setOf("SCORE", baseOf("float", "0"))],
      ),
    ]),
  ],
  [
    "map_response",
    program([
      ifElse(
        isNullResponse(),
        [setOf("SCORE", baseOf("float", "0.0"))],
        [setOf("SCORE", built("qti-map-response", { identifier: "RESPONSE" }, [], ""))],
      ),
    ]),
  ],
  [
    "CC2_map_response",
    program([
      ifElse(
        isNullResponse(),
        [setOf("SCORE", baseOf("float", "0.0"))],
        [setOf("SCORE", built("qti-map-response", { identifier: "RESPONSE" }, [], ""))],
      ),
      ifElse(
        built(
          "qti-equal",
          { "tolerance-mode": "exact" },
          [
            built("qti-variable", { identifier: "MAXSCORE" }, [], ""),
            built("qti-variable", { identifier: "SCORE" }, [], ""),
          ],
          "",
        ),
        [setOf("FEEDBACK", baseOf("identifier", "correct"))],
        [setOf("FEEDBACK", baseOf("identifier", "incorrect"))],
      ),
    ]),
  ],
  [
    "map_response_point",
    program([
      ifElse(
        isNullResponse(),
        [setOf("SCORE", baseOf("float", "0"))],
        [setOf("SCORE", built("qti-map-response-point", { identifier: "RESPONSE" }, [], ""))],
      ),
    ]),
  ],
  [
    "CC2_match_basic",
    program([
      ifElse(
        matchResponse(),
        [
          setOf("SCORE", built("qti-variable", { identifier: "MAXSCORE" }, [], "")),
          setOf("FEEDBACKBASIC", baseOf("identifier", "correct")),
        ],
        [setOf("FEEDBACKBASIC", baseOf("identifier", "incorrect"))],
      ),
    ]),
  ],
]);

/**
 * The program an item with no response processing and some declared response runs: 1 when every
 * response matches (`templates.ts:78-121`), the match_correct program.
 */
const matchEveryResponse = templates.get("match_correct");

/**
 * The program an item with no response processing and no response runs: SCORE 0.
 */
const scoreZero = program([setOf("SCORE", baseOf("float", "0"))]);

/**
 * The least of numbers, +Infinity of none (ECMAScript's `Math.min` of them).
 *
 * @param numbers - The numbers.
 * @returns The least.
 */
const least = (numbers: readonly number[]): number => {
  let found = Number.POSITIVE_INFINITY;
  for (const each of numbers) {
    found = Math.min(found, each);
  }

  return found;
};

/**
 * The greatest of numbers, -Infinity of none (ECMAScript's `Math.max` of them).
 *
 * @param numbers - The numbers.
 * @returns The greatest.
 */
const greatest = (numbers: readonly number[]): number => {
  let found = Number.NEGATIVE_INFINITY;
  for (const each of numbers) {
    found = Math.max(found, each);
  }

  return found;
};

/**
 * An attribute's value.
 *
 * @param view - The element.
 * @param name - The attribute.
 * @returns Its value.
 */
const attr = (view: View, name: string): string | undefined => view.attributes.get(name);

/**
 * Every descendant of an element, not itself, in document order.
 *
 * @param view - The element.
 * @returns Its descendants.
 */
const descendants = (view: View): readonly View[] =>
  view.children.flatMap((child) => [child, ...descendants(child)]);

/**
 * The first descendant of a local name.
 *
 * @param view - The element.
 * @param local - The name.
 * @returns It.
 */
const firstDeep = (view: View, local: string): View | undefined =>
  descendants(view).find((each) => each.local === local);

/**
 * Every descendant of a local name.
 *
 * @param view - The element.
 * @param local - The name.
 * @returns Them.
 */
const allDeep = (view: View, local: string): readonly View[] =>
  descendants(view).filter((each) => each.local === local);

/**
 * A declaration as the old service reads it.
 */
interface Declared {
  readonly baseType: string | undefined;
  readonly cardinality: string | undefined;
  readonly identifier: string;
  readonly view: View;
}

/**
 * The item as the old service reads it (`assessment-item.ts`'s `readItem`): every declaration
 * anywhere, the first of a name.
 */
interface ItemView {
  readonly customOperators: readonly View[];
  readonly outcomeOf: ReadonlyMap<string, Declared>;
  readonly outcomes: readonly Declared[];
  readonly programs: readonly View[];
  readonly responseOf: ReadonlyMap<string, Declared>;
  readonly responses: readonly Declared[];
  readonly root: View;
}

/**
 * A declaration's reading.
 *
 * @param view - The declaration.
 * @returns It.
 */
const declared = (view: View): Declared => ({
  baseType: attr(view, "base-type"),
  cardinality: attr(view, "cardinality"),
  identifier: attr(view, "identifier") ?? "",
  view,
});

/**
 * The first declaration of each name.
 *
 * @param list - The declarations.
 * @returns Them by name.
 */
const firstOf = (list: readonly Declared[]): ReadonlyMap<string, Declared> => {
  const byName = new Map<string, Declared>();
  for (const each of list) {
    if (each.identifier !== "" && !byName.has(each.identifier)) {
      byName.set(each.identifier, each);
    }
  }

  return byName;
};

/**
 * The item's reading.
 *
 * @param root - The item.
 * @returns It.
 */
const itemOf = (root: View): ItemView => {
  const all = [root, ...descendants(root)];
  const responses = all
    .filter((each) => each.local === "qti-response-declaration")
    .map((each) => declared(each));
  const outcomes = all
    .filter((each) => each.local === "qti-outcome-declaration")
    .map((each) => declared(each));

  return {
    customOperators: all.filter((each) => each.local === "qti-custom-operator"),
    outcomeOf: firstOf(outcomes),
    outcomes,
    programs: all.filter((each) => each.local === "qti-response-processing"),
    responseOf: firstOf(responses),
    responses,
    root,
  };
};

/**
 * The longest prefix of a text, past its leading white space, that ECMAScript's `parseFloat` reads.
 */
const floatLexical = regex(
  "^[\\s\\uFEFF]*([+-]?(?:Infinity|(?:[0-9]+[.]?[0-9]*|[.][0-9]+)(?:[eE][+-]?[0-9]+)?))",
  "u",
);

/**
 * ECMAScript's `parseFloat` of a text: the number its longest numeric prefix writes, NaN where it
 * writes none.
 *
 * @param text - The text.
 * @returns The number.
 */
const floatPrefix = (text: string): number => {
  const prefix = floatLexical.exec(text)?.[1];

  return prefix === undefined ? Number.NaN : Number(prefix);
};

/**
 * `parseFloat`, as the old service reads mapped values and bounds (`assessment-item.ts:577-626`).
 *
 * @param value - The attribute's value.
 * @param fallback - Its default.
 * @returns The number.
 */
const parsed = (value: string | undefined, fallback: number): number =>
  value === undefined ? fallback : floatPrefix(value);

/**
 * `calculateMaxScoreFromMapping` (`templates.ts:127-141`): the first declared mapping's positive
 * values, capped.
 *
 * @param item - The item.
 * @returns The maximum.
 */
const firstMappingMaximum = (item: ItemView): number | undefined => {
  const mapping = item.responses
    .map((each) => firstDeep(each.view, "qti-mapping"))
    .find((each) => each !== undefined);
  if (mapping === undefined) {
    return undefined;
  }

  let maximum = 0;
  for (const entry of allDeep(mapping, "qti-map-entry")) {
    maximum += Math.max(0, parsed(attr(entry, "mapped-value"), 0));
  }

  const upper = attr(mapping, "upper-bound");

  return upper === undefined ? maximum : Math.min(maximum, floatPrefix(upper));
};

/**
 * `areaMappingMaximum` (`process.ts:394-408`) of a response's area mapping.
 *
 * @param each - The response.
 * @returns Its maximum.
 */
const areaMaximum = (each: Declared): number => {
  const mapping = firstDeep(each.view, "qti-area-mapping");
  const positive =
    mapping === undefined
      ? []
      : allDeep(mapping, "qti-area-map-entry").map((entry) =>
          Math.max(0, parsed(attr(entry, "mapped-value"), 0)),
        );
  if (each.cardinality !== "multiple" && each.cardinality !== "ordered") {
    return greatest([0, ...positive]);
  }

  let sum = 0;
  for (const value of positive) {
    sum += value;
  }

  const upper = mapping === undefined ? undefined : attr(mapping, "upper-bound");

  return upper === undefined ? sum : Math.min(sum, floatPrefix(upper));
};

/**
 * `largestLiteralScore` (`process.ts:413-437`), over the program the old service runs.
 *
 * @param rules - The program.
 * @returns The largest literal SCORE.
 */
const largestLiteralScore = (rules: View): number | undefined => {
  let maximum: number | undefined;
  const scores = allDeep(rules, "qti-set-outcome-value").filter(
    (each) => attr(each, "identifier") === "SCORE",
  );
  for (const node of scores) {
    const [literal, extra] = node.children;
    const base = literal === undefined ? undefined : attr(literal, "base-type");
    const value = literal === undefined ? Number.NaN : Number(literal.text.trim());
    if (
      literal?.local !== "qti-base-value" ||
      extra !== undefined ||
      (base !== "float" && base !== "integer") ||
      !Number.isFinite(value)
    ) {
      return undefined;
    }

    maximum = maximum === undefined || value > maximum ? value : maximum;
  }

  return maximum !== undefined && maximum > 0 ? maximum : undefined;
};

/**
 * An interval of numbers.
 */
type Interval = readonly [number, number];

/**
 * Every number.
 */
const top: Interval = [Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY];

/**
 * A run's abstract state.
 */
interface State {
  /**
   * The area-mapped responses each outcome's last value was mapped through.
   */
  readonly areas: ReadonlyMap<string, readonly string[]>;
  /**
   * With correlation on: the value each pure condition (by its text) took on this run.
   */
  readonly known: ReadonlyMap<string, boolean>;
  /**
   * A `qti-map-response` over a mapped response has run.
   */
  readonly mapped: boolean;
  /**
   * SCORE has been assigned.
   */
  readonly scoreAssigned: boolean;
  /**
   * The run took a branch the caller marked.
   */
  readonly through: boolean;
  /**
   * Each numeric single outcome's value.
   */
  readonly values: ReadonlyMap<string, Interval>;
  /**
   * The last `qti-and` or `qti-or`'s verdict: none ran, true, false, or not known.
   */
  readonly verdict: "false" | "none" | "true" | "unknown";
}

/**
 * The most distinct runs the analysis follows before it gives up.
 */
export const maxStates = 20_000;

/**
 * What an analysis runs in: the item, the marked branches, whether conditions correlate, and why it
 * gave up, once it has.
 */
interface Context {
  /**
   * Correlate conditions: a run takes only the branches consistent with what it decided.
   */
  readonly correlate: boolean;
  failure: string | undefined;
  readonly item: ItemView;
  readonly marked: ReadonlySet<View>;
  /**
   * The runs of one rule (`runRule`, which a condition's branches reach back to).
   */
  readonly rule: (context: Context, rule: View, states: readonly State[]) => Runs;
}

/**
 * A state's key, equal for equal states.
 *
 * @param state - The state.
 * @returns Its key.
 */
const keyOf = (state: State): string =>
  [
    `${String(Number(state.mapped))}${state.verdict}${String(Number(state.scoreAssigned))}${String(Number(state.through))}`,
    [...state.known].map(([key, value]) => `${String(Number(value))}${key}`).join("\u0001"),
    [...state.values]
      .map(([key, [low, high]]) => `${key}:${String(low)}:${String(high)}`)
      .join(","),
    [...state.areas].map(([key, areas]) => `${key}:${areas.join("+")}`).join(","),
  ].join("|");

/**
 * Distinct states; none, and the analysis given up, past {@link maxStates}.
 *
 * @param context - The analysis.
 * @param states - The states.
 * @returns The distinct states.
 */
const dedupe = (context: Context, states: readonly State[]): State[] => {
  const byKey = new Map<string, State>();
  for (const state of states) {
    byKey.set(keyOf(state), state);
  }

  if (byKey.size > maxStates) {
    context.failure ??= "too many paths";

    return [];
  }

  return [...byKey.values()];
};

/**
 * An element as text, the key of a pure condition.
 *
 * @param view - The element.
 * @returns Its text.
 */
const textOf = (view: View): string =>
  `<${view.local}${[...view.attributes].map(([name, value]) => ` ${name}=${JSON.stringify(value)}`).join("")}>${view.text.trim()}${view.children.map((child) => textOf(child)).join("")}</>`;

/**
 * Whether a condition reads only responses, correct responses and constants.
 *
 * @param context - The analysis.
 * @param view - The condition.
 * @returns Whether it is pure.
 */
const pure = (context: Context, view: View): boolean =>
  [view, ...descendants(view)].every(
    (each) =>
      !each.local.startsWith("qti-random") &&
      each.local !== "qti-custom-operator" &&
      (each.local !== "qti-variable" ||
        context.item.responseOf.has(attr(each, "identifier") ?? "")),
  );

/**
 * A condition's value where the run decided it: by its text, or an and, or or not of decided ones.
 *
 * @param view - The condition.
 * @param known - What the run decided.
 * @returns Its value, where decided.
 */
const decided = (view: View, known: ReadonlyMap<string, boolean>): boolean | undefined => {
  const recorded = known.get(textOf(view));
  if (recorded !== undefined) {
    return recorded;
  }

  const values = view.children.map((child) => decided(child, known));
  const [only] = values;
  if (view.local === "qti-and") {
    if (values.includes(false)) {
      return false;
    }

    return values.every((value) => value === true) ? true : undefined;
  }

  if (view.local === "qti-or") {
    if (values.includes(true)) {
      return true;
    }

    return values.every((value) => value === false) ? false : undefined;
  }

  return view.local === "qti-not" && values.length === 1 && only !== undefined ? !only : undefined;
};

/**
 * The runs on which a condition can take a value, each with that recorded.
 *
 * @param context - The analysis.
 * @param condition - The condition.
 * @param states - The runs.
 * @param value - The value.
 * @returns The runs.
 */
const assume = (
  context: Context,
  condition: View,
  states: readonly State[],
  value: boolean,
): readonly State[] => {
  if (!context.correlate || !pure(context, condition)) {
    return states;
  }

  const key = textOf(condition);

  return states.flatMap((state) => {
    const known = decided(condition, state.known);
    if (known !== undefined) {
      return known === value ? [state] : [];
    }

    return [{ ...state, known: new Map([...state.known, [key, value]]) }];
  });
};

/**
 * Whether a declaration is of a single number.
 *
 * @param each - The declaration.
 * @returns Whether it is.
 */
const isNumericSingle = (each: Declared | undefined): boolean =>
  each !== undefined &&
  (each.cardinality === "single" || each.cardinality === undefined) &&
  (each.baseType === "float" || each.baseType === "integer");

/**
 * The value a rule's expression tells of itself: none (a condition's branch tells its own).
 */
const noOutcome: boolean | undefined = undefined;

/**
 * The effects an expression's evaluation has on the run: whether a mapping ran, and the last
 * and/or's verdict (every operand evaluated, children before their parent, `boolean.ts:20-56`).
 *
 * @param context - The analysis.
 * @param expression - The expression.
 * @param state - The run.
 * @param outcome - The value a condition's branch tells, where it does.
 * @returns The run after it.
 */
const effects = (
  context: Context,
  expression: View,
  state: State,
  outcome: boolean | undefined,
): State => {
  let { mapped, verdict } = state;
  for (const each of [expression, ...descendants(expression)]) {
    if (each.local === "qti-and" || each.local === "qti-or") {
      verdict = "unknown";
    }

    if (each.local === "qti-map-response") {
      const read = context.item.responseOf.get(attr(each, "identifier") ?? "");
      if (read !== undefined && firstDeep(read.view, "qti-mapping") !== undefined) {
        mapped = true;
      }
    }
  }

  if ((expression.local === "qti-and" || expression.local === "qti-or") && outcome !== undefined) {
    verdict = outcome ? "true" : "false";
  }

  return mapped === state.mapped && verdict === state.verdict
    ? state
    : { ...state, mapped, verdict };
};

/**
 * The product of two intervals, a NaN product read as 0.
 *
 * @param left - One.
 * @param right - The other.
 * @returns The product.
 */
const times = (left: Interval, right: Interval): Interval => {
  const products = [
    left[0] * right[0],
    left[0] * right[1],
    left[1] * right[0],
    left[1] * right[1],
  ].map((each) => (Number.isNaN(each) ? 0 : each));

  return [least(products), greatest(products)];
};

/**
 * A `qti-map-response`'s interval.
 *
 * @param context - The analysis.
 * @param view - The expression.
 * @returns Its interval.
 */
const mappedInterval = (context: Context, view: View): Interval => {
  const read = context.item.responseOf.get(attr(view, "identifier") ?? "");
  const mapping = read === undefined ? undefined : firstDeep(read.view, "qti-mapping");
  if (read === undefined || mapping === undefined) {
    return [0, 0];
  }

  const values = [
    parsed(attr(mapping, "default-value"), 0),
    ...allDeep(mapping, "qti-map-entry").map((entry) => parsed(attr(entry, "mapped-value"), 0)),
  ];
  const single = read.cardinality !== "multiple" && read.cardinality !== "ordered";
  const lower = attr(mapping, "lower-bound");
  const upper = attr(mapping, "upper-bound");
  let low = single ? least(values) : Number.NEGATIVE_INFINITY;
  let high = single ? greatest(values) : Number.POSITIVE_INFINITY;
  if (lower !== undefined) {
    low = Math.max(low, floatPrefix(lower));
  }

  if (upper !== undefined) {
    high = Math.min(high, floatPrefix(upper));
  }

  return [low, high];
};

/**
 * The interval of an arithmetic expression: a sum, difference, product, minimum or maximum.
 *
 * @param local - The expression's local name.
 * @param each - Its operands' intervals.
 * @returns Its interval.
 */
const arithmetic = (local: string, each: readonly Interval[]): Interval => {
  switch (local) {
    case "qti-sum": {
      let sum: Interval = [0, 0];
      for (const [low, high] of each) {
        sum = [sum[0] + low, sum[1] + high];
      }

      return sum;
    }
    case "qti-subtract": {
      const [left, right] = each;

      return each.length === 2 && left !== undefined && right !== undefined
        ? [left[0] - right[1], left[1] - right[0]]
        : top;
    }
    case "qti-product": {
      let product: Interval = [1, 1];
      for (const factor of each) {
        product = times(product, factor);
      }

      return product;
    }
    default: {
      if (each.length === 0) {
        return top;
      }

      const pick = local === "qti-min" ? least : greatest;

      return [pick(each.map(([low]) => low)), pick(each.map(([, high]) => high))];
    }
  }
};

/**
 * An interval holding every number an expression can take (NULL read as no number: every number).
 *
 * @param context - The analysis.
 * @param view - The expression.
 * @param state - The run.
 * @returns Its interval.
 */
const interval = (context: Context, view: View, state: State): Interval => {
  const kids = view.children;
  switch (view.local) {
    case "qti-base-value": {
      const base = attr(view, "base-type");
      const value = Number(view.text.trim());

      return (base === "float" || base === "integer") && Number.isFinite(value)
        ? [value, value]
        : top;
    }
    case "qti-variable": {
      const identifier = attr(view, "identifier") ?? "";

      return context.item.responseOf.has(identifier) ? top : (state.values.get(identifier) ?? top);
    }
    case "qti-sum":
    case "qti-subtract":
    case "qti-product":
    case "qti-min":
    case "qti-max": {
      return arithmetic(
        view.local,
        kids.map((kid) => interval(context, kid, state)),
      );
    }
    case "qti-round":
    case "qti-truncate":
    case "qti-integer-to-float": {
      const [only] = kids;
      if (kids.length !== 1 || only === undefined) {
        return top;
      }

      const [low, high] = interval(context, only, state);

      return [Math.floor(low), Math.ceil(high)];
    }
    case "qti-map-response": {
      return mappedInterval(context, view);
    }
    default: {
      return top;
    }
  }
};

/**
 * The area-mapped responses an expression's value is mapped through (`response-rules.ts:120-140`).
 *
 * @param context - The analysis.
 * @param expression - The expression.
 * @param state - The run.
 * @returns Them, sorted.
 */
const areasRead = (context: Context, expression: View, state: State): string[] => {
  const read = new Set<string>();
  for (const each of [expression, ...descendants(expression)]) {
    const identifier = attr(each, "identifier") ?? "";
    if (each.local === "qti-map-response-point") {
      const declaration = context.item.responseOf.get(identifier);
      if (
        declaration !== undefined &&
        firstDeep(declaration.view, "qti-area-mapping") !== undefined
      ) {
        read.add(identifier);
      }
    }

    if (each.local === "qti-variable") {
      for (const area of state.areas.get(identifier) ?? []) {
        read.add(area);
      }
    }
  }

  return [...read].toSorted();
};

/**
 * A run with an outcome set.
 *
 * @param context - The analysis.
 * @param state - The run.
 * @param identifier - The outcome.
 * @param value - Its value.
 * @param areas - The area mappings its value was mapped through.
 * @returns The run.
 */
const setValue = (
  context: Context,
  state: State,
  identifier: string,
  value: Interval,
  areas: readonly string[],
): State => {
  const values = new Map(state.values);
  if (isNumericSingle(context.item.outcomeOf.get(identifier))) {
    values.set(identifier, value);
  }

  const mappedAreas = new Map(state.areas);
  if (areas.length > 0) {
    mappedAreas.set(identifier, areas);
  } else {
    mappedAreas.delete(identifier);
  }

  return {
    ...state,
    areas: mappedAreas,
    scoreAssigned: state.scoreAssigned || identifier === "SCORE",
    values,
  };
};

/**
 * The runs a sequence of rules leaves: those that go on, and those that exited.
 */
interface Runs {
  readonly exited: State[];
  readonly open: State[];
}

/**
 * No runs.
 *
 * @returns None.
 */
const noRuns = (): Runs => ({ exited: [], open: [] });

/**
 * The runs of a sequence of rules.
 *
 * @param context - The analysis.
 * @param rules - The rules.
 * @param start - The runs entering it.
 * @returns The runs leaving it.
 */
const runRules = (context: Context, rules: readonly View[], start: readonly State[]): Runs => {
  let open = [...start];
  const exited: State[] = [];
  for (const rule of rules) {
    const next = context.rule(context, rule, open);
    for (const each of next.exited) {
      exited.push(each);
    }
    open = dedupe(context, next.open);
    if (open.length === 0) {
      break;
    }
  }

  return { exited: dedupe(context, exited), open };
};

/**
 * The runs of a `qti-lookup-outcome-value`.
 *
 * @param context - The analysis.
 * @param rule - The rule.
 * @param states - The runs entering it.
 * @returns The runs leaving it.
 */
const runLookup = (context: Context, rule: View, states: readonly State[]): Runs => {
  const identifier = attr(rule, "identifier") ?? "";
  const [value] = rule.children;
  const declaration = context.item.outcomeOf.get(identifier);
  const table = declaration?.view.children.find(
    (child) => child.local === "qti-match-table" || child.local === "qti-interpolation-table",
  );
  if (value === undefined || table === undefined) {
    context.failure ??= "lookup-outcome-value without a table";

    return noRuns();
  }

  const targets = [
    attr(table, "default-value"),
    ...table.children.map((child) => attr(child, "target-value")),
  ];
  const numbers = targets
    .map((target) => (target === undefined ? Number.NaN : Number(target)))
    .filter((each) => !Number.isNaN(each));
  const read: Interval =
    numbers.length === targets.length ? [least(numbers), greatest(numbers)] : top;

  return {
    exited: [],
    open: states.map((entering) => {
      const state = effects(context, value, entering, noOutcome);
      const values = new Map(state.values);
      if (isNumericSingle(declaration)) {
        values.set(identifier, read);
      }

      const areas = new Map(state.areas);
      areas.delete(identifier);

      return {
        ...state,
        areas,
        scoreAssigned: state.scoreAssigned || identifier === "SCORE",
        values,
      };
    }),
  };
};

/**
 * The runs of a `qti-response-condition`.
 *
 * @param context - The analysis.
 * @param rule - The rule.
 * @param states - The runs entering it.
 * @returns The runs leaving it.
 */
const runCondition = (context: Context, rule: View, states: readonly State[]): Runs => {
  const open: State[] = [];
  const exited: State[] = [];
  let reached: readonly State[] = states;
  let hasElse = false;
  for (const branch of rule.children) {
    if (branch.local === "qti-response-else") {
      hasElse = true;
      const ran = runRules(context, branch.children, reached);
      for (const each of ran.open) {
        open.push(each);
      }
      for (const each of ran.exited) {
        exited.push(each);
      }
      break;
    }

    if (branch.local === "qti-response-if" || branch.local === "qti-response-else-if") {
      const [condition, ...body] = branch.children;
      if (condition === undefined) {
        context.failure ??= "branch without a condition";

        return noRuns();
      }

      const taken = dedupe(
        context,
        assume(context, condition, reached, true).map((state) => {
          const after = effects(context, condition, state, true);

          return context.marked.has(branch) && !after.through ? { ...after, through: true } : after;
        }),
      );
      const ran = runRules(context, body, taken);
      for (const each of ran.open) {
        open.push(each);
      }
      for (const each of ran.exited) {
        exited.push(each);
      }
      reached = dedupe(
        context,
        assume(context, condition, reached, false).map((state) =>
          effects(context, condition, state, false),
        ),
      );
    }
  }

  if (!hasElse) {
    for (const each of reached) {
      open.push(each);
    }
  }

  return { exited: dedupe(context, exited), open: dedupe(context, open) };
};

/**
 * The runs of one rule.
 *
 * @param context - The analysis.
 * @param rule - The rule.
 * @param states - The runs entering it.
 * @returns The runs leaving it.
 */
const runRule = (context: Context, rule: View, states: readonly State[]): Runs => {
  switch (rule.local) {
    case "qti-set-outcome-value": {
      const identifier = attr(rule, "identifier") ?? "";
      const [value] = rule.children;
      if (value === undefined) {
        context.failure ??= "set-outcome-value without an expression";

        return noRuns();
      }

      return {
        exited: [],
        open: states.map((entering) =>
          setValue(
            context,
            effects(context, value, entering, noOutcome),
            identifier,
            interval(context, value, entering),
            areasRead(context, value, entering),
          ),
        ),
      };
    }
    case "qti-lookup-outcome-value": {
      return runLookup(context, rule, states);
    }
    case "qti-exit-response": {
      return { exited: [...states], open: [] };
    }
    case "qti-response-processing-fragment": {
      return runRules(context, rule.children, states);
    }
    case "qti-response-condition": {
      return runCondition(context, rule, states);
    }
    default: {
      if (rule.local.startsWith("qti-")) {
        return {
          exited: [],
          open: states.map((state) => effects(context, rule, state, noOutcome)),
        };
      }

      context.failure ??= `unknown rule ${rule.local}`;

      return noRuns();
    }
  }
};

/**
 * The analysis of an item: outside the class, a maximum to declare, or a conflict no one maximum
 * resolves.
 */
type Analysis =
  | { readonly kind: "conflict"; readonly why: string }
  | { readonly kind: "declare"; readonly maximum: number }
  | { readonly kind: "outside"; readonly why: string };

/**
 * Whether SCORE has a usable maximum: a positive `normal-maximum`, or a single float MAXSCORE
 * declared.
 *
 * @param item - The item.
 * @param score - SCORE's declaration.
 * @returns Whether it has.
 */
const hasMaximum = (item: ItemView, score: Declared): boolean => {
  const written = attr(score.view, "normal-maximum")?.trim();
  const value = written === undefined || written === "" ? Number.NaN : Number(written);
  const maxscore = item.outcomeOf.get("MAXSCORE");

  return (
    (Number.isFinite(value) && value > 0) ||
    (maxscore?.cardinality === "single" && maxscore.baseType === "float")
  );
};

/**
 * The old service's initial value of a numeric single outcome (`process.ts:507-513`): its default,
 * else 0.
 *
 * @param declaration - The outcome.
 * @returns Its interval.
 */
const initial = (declaration: Declared): Interval => {
  const written = firstDeep(declaration.view, "qti-default-value");
  const value = written === undefined ? undefined : firstDeep(written, "qti-value");
  if (value === undefined) {
    return [0, 0];
  }

  const number = Number(value.text.trim());

  return Number.isFinite(number) ? [number, number] : top;
};

/**
 * An item prepared for the analysis: its reading, SCORE's declaration and the program the old
 * service runs, and whether the item writes that program's rules itself.
 */
interface Prepared {
  readonly inline: boolean;
  readonly item: ItemView;
  readonly rules: View;
  readonly score: Declared;
}

/**
 * The program the old service runs for an item (`process.ts:209-263`).
 *
 * @param item - The item.
 * @param score - SCORE's declaration.
 * @returns The prepared item, or why it is outside the class.
 */
const programOf = (item: ItemView, score: Declared): Analysis | Prepared => {
  const [declaredProgram] = item.programs;
  if (declaredProgram === undefined) {
    const rules = item.responses.some((each) => each.identifier !== "")
      ? matchEveryResponse
      : scoreZero;

    return rules === undefined
      ? { kind: "outside", why: "no program" }
      : { inline: false, item, rules, score };
  }

  const template = attr(declaredProgram, "template");
  if (declaredProgram.children.length > 0 || template === undefined) {
    return { inline: true, item, rules: declaredProgram, score };
  }

  const segment = template.trim().slice(template.trim().lastIndexOf("/") + 1);
  const name = segment.endsWith(".xml") ? segment.slice(0, -".xml".length) : segment;
  const rules = templates.get(name);

  return rules === undefined
    ? { kind: "outside", why: `template ${name} the old service does not publish` }
    : { inline: false, item, rules, score };
};

/**
 * An item prepared for the analysis, or why it is outside the class.
 *
 * @param root - The item.
 * @returns The prepared item, or the analysis.
 */
const prepare = (root: View): Analysis | Prepared => {
  if (root.local !== "qti-assessment-item") {
    return { kind: "outside", why: "not an item" };
  }

  const item = itemOf(root);
  const score = item.outcomeOf.get("SCORE");
  if (score === undefined) {
    return { kind: "outside", why: "no SCORE declaration" };
  }

  if (!isNumericSingle(score)) {
    return { kind: "outside", why: "SCORE is not a single number" };
  }

  if (hasMaximum(item, score)) {
    return { kind: "outside", why: "SCORE has a maximum" };
  }

  if (item.outcomes.filter((each) => each.identifier === "SCORE").length > 1) {
    return { kind: "conflict", why: "SCORE declared twice" };
  }

  if (item.programs.length > 1) {
    return { kind: "conflict", why: "two response processings" };
  }

  if (
    item.customOperators.some(
      (operator) => attr(operator, "class") !== "com.alpha-1edtech.AlgebraicEquivalence",
    )
  ) {
    return {
      kind: "outside",
      why: "an outside grader or an operator the old service does not run decides",
    };
  }

  return programOf(item, score);
};

/**
 * Every final run of an item's program, or why it cannot be read.
 *
 * @param prepared - The item.
 * @param marked - The branches marked.
 * @param correlate - Whether conditions correlate.
 * @returns The runs, or the conflict.
 */
const runsOf = (
  prepared: Prepared,
  marked: ReadonlySet<View>,
  correlate: boolean,
): Analysis | State[] => {
  const values = new Map<string, Interval>();
  for (const outcome of prepared.item.outcomeOf.values()) {
    if (isNumericSingle(outcome)) {
      values.set(outcome.identifier, initial(outcome));
    }
  }

  const context: Context = {
    correlate,
    failure: undefined,
    item: prepared.item,
    marked,
    rule: runRule,
  };
  const ran = runRules(context, prepared.rules.children, [
    {
      areas: new Map(),
      known: new Map(),
      mapped: false,
      scoreAssigned: false,
      through: false,
      values,
      verdict: "none",
    },
  ]);

  return context.failure === undefined
    ? [...ran.open, ...ran.exited]
    : { kind: "conflict", why: `unanalyzable: ${context.failure}` };
};

/**
 * The ceiling a run's state gives, as the old service reads it: undefined where it gives none, or
 * the conflict.
 *
 * @param prepared - The item.
 * @param state - The run.
 * @param literal - The largest literal SCORE.
 * @param mappingMaximum - The first mapping's maximum.
 * @returns The ceiling.
 */
const ceilingOf = (
  prepared: Prepared,
  state: State,
  literal: number | undefined,
  mappingMaximum: number | undefined,
): Analysis | { readonly ceiling: number } => {
  const score = state.values.get("SCORE") ?? top;
  const maxscore = state.values.get("MAXSCORE");
  if (maxscore !== undefined && maxscore[0] > 0 && maxscore[0] === maxscore[1]) {
    return { ceiling: maxscore[0] };
  }

  if (maxscore !== undefined && maxscore[1] > 0) {
    return { kind: "conflict", why: "MAXSCORE is computed" };
  }

  let mapped = state.mapped ? (mappingMaximum ?? 0) : 0;
  for (const area of state.areas.get("SCORE") ?? []) {
    const declaration = prepared.item.responseOf.get(area);
    mapped += declaration === undefined ? 0 : areaMaximum(declaration);
  }

  if (mapped > 0) {
    return { ceiling: mapped };
  }

  if (literal !== undefined) {
    return { ceiling: literal };
  }

  return score[1] > 1
    ? {
        kind: "conflict",
        why: `a path reads correct iff SCORE === 1 but SCORE can reach ${String(score[1])}`,
      }
    : { ceiling: 1 };
};

/**
 * The maximum every run agrees on, or the conflict.
 *
 * @param prepared - The item.
 * @param finals - Its final runs.
 * @returns The analysis.
 */
const judge = (prepared: Prepared, finals: readonly State[]): Analysis => {
  const literal = largestLiteralScore(prepared.rules);
  const mappingMaximum = firstMappingMaximum(prepared.item);
  const ceilings = new Set<number>();
  for (const state of finals) {
    const score = state.values.get("SCORE") ?? top;
    if (!state.scoreAssigned && state.verdict !== "none") {
      if (state.verdict !== "false" || score[1] > 0) {
        return {
          kind: "conflict",
          why: `a path assigns no SCORE and is judged by its last and/or (${state.verdict})`,
        };
      }
    } else if (score[1] > 0) {
      const ceiling = ceilingOf(prepared, state, literal, mappingMaximum);
      if ("kind" in ceiling) {
        return ceiling;
      }

      ceilings.add(ceiling.ceiling);
    }
  }

  if (ceilings.size > 1) {
    return { kind: "conflict", why: "paths give different full marks" };
  }

  const [only] = ceilings;
  const fallback = mappingMaximum !== undefined && mappingMaximum > 0 ? mappingMaximum : 1;
  const maximum = only ?? literal ?? fallback;
  const mastery = attr(prepared.score.view, "mastery-value");

  return mastery !== undefined && Number(mastery.trim()) > maximum
    ? { kind: "conflict", why: "mastery-value is above full marks" }
    : { kind: "declare", maximum };
};

/**
 * Whether an analysis is the conflict of a path judged by its and/or with no SCORE.
 *
 * @param analysis - The analysis.
 * @returns Whether it is.
 */
const verdictConflict = (analysis: Analysis): boolean =>
  analysis.kind === "conflict" && analysis.why.startsWith("a path assigns no SCORE");

/**
 * The analysis of an item.
 *
 * @param root - The item.
 * @returns Its analysis.
 */
const analyze = (root: View): Analysis => {
  const prepared = prepare(root);
  if (!("rules" in prepared)) {
    return prepared;
  }

  const finals = runsOf(prepared, new Set(), false);
  const first = Array.isArray(finals) ? judge(prepared, finals) : finals;
  if (!verdictConflict(first)) {
    return first;
  }

  const correlated = runsOf(prepared, new Set(), true);

  return Array.isArray(correlated) ? judge(prepared, correlated) : first;
};

/**
 * Where new elements stand: past every stored element's start, counted up.
 */
interface Places {
  next: number;
}

/**
 * The places past a tree's last start.
 *
 * @param root - The tree.
 * @returns The places.
 */
const placesPast = (root: XmlElement): Places => {
  let last = root.start;
  const visit = (element: XmlElement): void => {
    last = Math.max(last, element.start);
    for (const child of element.children) {
      if (child.kind === "element") {
        visit(child);
      }
    }
  };
  visit(root);

  return { next: last + 1 };
};

/**
 * A new element in QTI's namespace, at the next places.
 *
 * @param places - The places.
 * @param local - Its local name.
 * @param attributes - Its attributes.
 * @param children - Its children.
 * @returns The element.
 */
const newElement = (
  places: Places,
  local: string,
  attributes: Readonly<Record<string, string>>,
  children: readonly XmlNode[],
): XmlElement => {
  const start = places.next;
  places.next += 1;

  return {
    attributes: Object.entries(attributes).map(([name, value]): XmlAttribute => ({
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
 * A tree with elements replaced, each found by identity.
 *
 * @param element - The tree.
 * @param replace - The replacement of a stored element, given it and its children already
 *   replaced; the element with those children where it has none.
 * @returns The tree.
 */
const rebuilt = (
  element: XmlElement,
  replace: (original: XmlElement, children: readonly XmlNode[]) => XmlElement,
): XmlElement =>
  replace(
    element,
    element.children.map((child) => (child.kind === "element" ? rebuilt(child, replace) : child)),
  );

/**
 * A tree with one element's attribute in no namespace set, the element found by identity.
 *
 * @param root - The tree.
 * @param target - The element.
 * @param name - The attribute.
 * @param value - Its value.
 * @returns The tree.
 */
const withAttributeOn = (
  root: XmlElement,
  target: XmlElement,
  name: string,
  value: string,
): XmlElement => {
  const set: XmlAttribute = { local: name, namespace: "", value };
  const visit = (element: XmlElement): XmlElement => {
    if (element === target) {
      const at = element.attributes.findIndex(
        (each) => each.namespace === "" && each.local === name,
      );

      return {
        ...element,
        attributes: at === -1 ? [...element.attributes, set] : element.attributes.with(at, set),
      };
    }

    return {
      ...element,
      children: element.children.map((child) => (child.kind === "element" ? visit(child) : child)),
    };
  };

  return visit(root);
};

/**
 * The verdict path: a program that assigns SCORE nowhere live and decides by an and/or condition
 * gains `SCORE = 1` after each such condition, where on every run the run went through such a
 * branch exactly when its last and/or held and no mapping or MAXSCORE makes full marks other than
 * 1; the rewritten tree, where it applies.
 *
 * @param root - The item's tree.
 * @param places - Where new elements stand.
 * @returns The rewritten tree.
 */
const verdictRewrite = (root: XmlElement, places: Places): XmlElement | undefined => {
  const prepared = prepare(viewOfElement(root, noParent));
  if (!("rules" in prepared) || !prepared.inline) {
    return undefined;
  }

  const { rules } = prepared;
  const branchLocals = new Set(["qti-response-if", "qti-response-else-if", "qti-response-else"]);
  const live = (view: View): boolean => {
    for (
      let child = view, up = view.parent;
      up !== undefined && child !== rules;
      child = up, up = up.parent
    ) {
      if (up.local === "qti-response-condition" && !branchLocals.has(child.local)) {
        return false;
      }
    }

    return true;
  };
  const all = descendants(rules);
  if (
    all.some(
      (each) =>
        (each.local === "qti-set-outcome-value" || each.local === "qti-lookup-outcome-value") &&
        attr(each, "identifier") === "SCORE" &&
        live(each),
    )
  ) {
    return undefined;
  }

  const branches = all.filter(
    (each) =>
      (each.local === "qti-response-if" || each.local === "qti-response-else-if") &&
      (each.children[0]?.local === "qti-and" || each.children[0]?.local === "qti-or"),
  );
  const finals = branches.length === 0 ? undefined : runsOf(prepared, new Set(branches), true);
  if (
    !Array.isArray(finals) ||
    !finals.every(
      (state) => (state.verdict === "true") === state.through && state.verdict !== "unknown",
    ) ||
    finals.some((state) => state.through && (state.values.get("SCORE") ?? top)[1] > 0)
  ) {
    return undefined;
  }

  const base = prepared.score.baseType === "integer" ? "integer" : "float";
  const sources = new Set(
    branches.flatMap((branch) => (branch.source === undefined ? [] : [branch.source])),
  );
  const rewritten = rebuilt(root, (original, children) => {
    if (!sources.has(original)) {
      return { ...original, children };
    }

    const condition = children.findIndex((child) => child.kind === "element");
    const set = newElement(places, "qti-set-outcome-value", { identifier: "SCORE" }, [
      newElement(places, "qti-base-value", { "base-type": base }, [{ kind: "text", value: "1" }]),
    ]);

    return { ...original, children: children.toSpliced(condition + 1, 0, set) };
  });
  const after = analyze(viewOfElement(rewritten, noParent));

  return after.kind === "declare" && after.maximum === 1 ? rewritten : undefined;
};

/**
 * A verdict program on an item that declares no SCORE at all (the old service reads the undeclared
 * SCORE as 0, `process.ts:321`): SCORE declared a single float where QTI's order puts outcome
 * declarations (after the last outcome declaration, else the last response declaration, else the
 * last context declaration, else first in the item), only where the program names SCORE nowhere.
 *
 * @param root - The item.
 * @param places - Where new elements stand.
 * @returns The tree with SCORE declared, where it applies.
 */
const declareScore = (root: XmlElement, places: Places): XmlElement | undefined => {
  const view = viewOfElement(root, noParent);
  const item = itemOf(view);
  const [only] = item.programs;
  if (
    item.outcomeOf.has("SCORE") ||
    item.programs.length !== 1 ||
    only === undefined ||
    descendants(only).some((each) => attr(each, "identifier") === "SCORE")
  ) {
    return undefined;
  }

  const lastOf = (local: string): number =>
    root.children.findLastIndex((child) => child.kind === "element" && child.local === local);
  const after = [
    lastOf("qti-outcome-declaration"),
    lastOf("qti-response-declaration"),
    lastOf("qti-context-declaration"),
  ].find((at) => at !== -1);
  const declaration = newElement(
    places,
    "qti-outcome-declaration",
    { "base-type": "float", cardinality: "single", identifier: "SCORE" },
    [],
  );

  return { ...root, children: root.children.toSpliced((after ?? -1) + 1, 0, declaration) };
};

/**
 * SCORE's full marks declared on a tree, its first SCORE outcome declaration's `normal-maximum`
 * set.
 *
 * @param root - The tree.
 * @param maximum - The full marks.
 * @returns The tree.
 */
const declared1 = (root: XmlElement, maximum: number): XmlElement => {
  const score = itemOf(viewOfElement(root, noParent)).outcomeOf.get("SCORE")?.view.source;

  return score === undefined
    ? root
    : withAttributeOn(root, score, "normal-maximum", String(maximum));
};

/**
 * The legacy maximum (RULE-FULL-MARKS's `apply`): the item with SCORE's full marks declared as the
 * old service inferred them, the verdict rewrite and SCORE's declaration added where the rule adds
 * them; `undefined` where the item is outside the class or no one maximum resolves it.
 *
 * @param root - The item's tree.
 * @returns The tree, or `undefined` where it is left as it is.
 */
export const inferredMaximum = (root: XmlElement): XmlElement | undefined => {
  const analysis = analyze(viewOfElement(root, noParent));
  if (analysis.kind === "declare") {
    return declared1(root, analysis.maximum);
  }

  const places = placesPast(root);
  if (verdictConflict(analysis)) {
    const rewritten = verdictRewrite(root, places);

    return rewritten === undefined ? undefined : declared1(rewritten, 1);
  }

  if (analysis.kind === "outside" && analysis.why === "no SCORE declaration") {
    const withScore = declareScore(root, places);
    const rewritten = withScore === undefined ? undefined : verdictRewrite(withScore, places);

    return rewritten === undefined ? undefined : declared1(rewritten, 1);
  }

  return undefined;
};
