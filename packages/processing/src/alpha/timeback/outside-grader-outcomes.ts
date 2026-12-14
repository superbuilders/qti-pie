/**
 * Two TimeBack fallbacks (docs/spec-readings.md, reading `census-retired-timeback-fallbacks`) for
 * the outcomes an outside grader's answer reaches, each read from TimeBack's QTI service
 * (beyond-qti-2 0f3d7b96) and written by a converter after `outside-grader-operands`
 * (`#processing/alpha/timeback-repairs.ts`):
 *
 * - `outside-grader-unread-default`: an outcome whose default no grade reads declares none: one a
 *   top-level rule sets whichever way it runs (a set, or a condition with an else setting it in
 *   every branch), before which no rule may read it or end the processing, which no `qti-default`
 *   reads, and not MAXSCORE (the reply's full marks read its default). Dropping a default nothing
 *   reads changes no grade; it admits the defaults TimeBack's AP essays write that no value of
 *   their type can be (a record's `qti-value` naming no field, a float with no number in its text,
 *   an identifier with no text), which the old service read without refusing
 *   (`assessment-item.ts`'s `declaredDefault`: record fields kept only where written with a
 *   `field-identifier`, a number's text by `parseFloat`) and the core refuses.
 * - `outside-grader-null-score`: SCORE left NULL by the rules is set to 0, last, as the old service's
 *   summary read a NULL SCORE (`process.ts`'s `summarize`: `toNumberOrNull(SCORE) ?? 0`); the reply
 *   is the item's SCORE out of its full marks (`timeBackSummary`). TimeBack's AP essays set SCORE
 *   to the field `score` of the grader's record, which holds `SCORE`, `feedback` and `FEEDBACK`, so
 *   SCORE is NULL on every attempt; the core reads a NULL SCORE of an item with a maximum as a
 *   failure (score-bound).
 *
 * Each is a pure function of the tree and touches only items whose response processing holds an
 * ExternalApiScore operator.
 *
 * @module
 */
import { externalApiScoreClass } from "#processing/alpha/operators/outside-graders.ts";
import { isOperatorOf, lastPlace, withChildren } from "#processing/alpha/timeback/tree.ts";
import { attributeOf, qtiChildren, qtiNamespace } from "#processing/xml.ts";
import type { XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * ExternalApiScore's class, as a set.
 */
const externalApiScoreClasses: ReadonlySet<string> = new Set([externalApiScoreClass]);

/**
 * Whether an element is ExternalApiScore's `qti-custom-operator`.
 *
 * @param element - The element.
 * @returns Whether it is.
 */
const isExternalApiScore = (element: XmlElement): boolean =>
  isOperatorOf(element, externalApiScoreClasses);

/**
 * Whether a tree holds an ExternalApiScore operator.
 *
 * @param element - The tree's root.
 * @returns Whether it does.
 */
const holdsGrader = (element: XmlElement): boolean =>
  isExternalApiScore(element) || qtiChildren(element).some((child) => holdsGrader(child));

/**
 * The item's `qti-response-processing`, where it writes one.
 *
 * @param root - The item.
 * @returns It.
 */
const processingOf = (root: XmlElement): XmlElement | undefined =>
  qtiChildren(root).find((child) => child.local === "qti-response-processing");

/**
 * Whether a tree may read a variable: any attribute of any element of it writes the variable's
 * identifier as its value, or as a `{...}` reference within it (a `qti-variable`, `qti-default`,
 * `qti-correct`, a lookup, and every attribute the core resolves against a declared variable:
 * `tolerance`, `figures`, `n`, `number-repeats`, `min`, `max`, `pattern`, ...), but the
 * `identifier` of a `qti-set-outcome-value` (which sets it) and a `field-identifier` or `field` (a
 * record's field's name).
 *
 * @param element - The tree's root.
 * @param identifier - The variable's identifier.
 * @returns Whether it may.
 */
const reads = (element: XmlElement, identifier: string): boolean =>
  element.attributes.some(
    (each) =>
      each.namespace === "" &&
      each.local !== "field-identifier" &&
      each.local !== "field" &&
      !(element.local === "qti-set-outcome-value" && each.local === "identifier") &&
      (each.value === identifier || each.value.includes(`{${identifier}}`)),
  ) || qtiChildren(element).some((child) => reads(child, identifier));

/**
 * Whether a tree can end response processing: it holds a `qti-exit-response`.
 *
 * @param element - The tree's root.
 * @returns Whether it does.
 */
const exits = (element: XmlElement): boolean =>
  element.local === "qti-exit-response" || qtiChildren(element).some((child) => exits(child));

/**
 * Whether a rule sets an outcome whichever way it runs: it is a `qti-set-outcome-value` of it, or a
 * `qti-response-condition` with a `qti-response-else` each of whose branches holds a rule, at its
 * top, that sets it whichever way it runs.
 *
 * @param rule - The rule.
 * @param identifier - The outcome's identifier.
 * @returns Whether it does.
 */
const setsSurely = (rule: XmlElement, identifier: string): boolean => {
  if (rule.local === "qti-set-outcome-value") {
    return attributeOf(rule, "identifier") === identifier;
  }

  const branches = qtiChildren(rule);

  return (
    rule.local === "qti-response-condition" &&
    branches.some((branch) => branch.local === "qti-response-else") &&
    branches.every((branch) => qtiChildren(branch).some((inner) => setsSurely(inner, identifier)))
  );
};

/**
 * Whether a tree reads an outcome's default: a `qti-default` of it.
 *
 * @param element - The tree's root.
 * @param identifier - The outcome's identifier.
 * @returns Whether it does.
 */
const readsDefault = (element: XmlElement, identifier: string): boolean =>
  (element.local === "qti-default" && attributeOf(element, "identifier") === identifier) ||
  qtiChildren(element).some((child) => readsDefault(child, identifier));

/**
 * The outcomes whose default no grade reads: each a top-level rule of the response processing sets
 * whichever way it runs, which may read it nowhere and can end the processing nowhere, nor can any
 * rule before it; which no `qti-default` reads; and which is not MAXSCORE, whose default the
 * reply's full marks read.
 *
 * @param root - The item.
 * @param processing - Its response processing.
 * @returns Their identifiers.
 */
const unreadDefaults = (root: XmlElement, processing: XmlElement): ReadonlySet<string> => {
  const declared = qtiChildren(root)
    .filter((child) => child.local === "qti-outcome-declaration")
    .flatMap((declaration) => attributeOf(declaration, "identifier") ?? []);
  const rules = qtiChildren(processing);

  return new Set(
    declared.filter((identifier) => {
      const at = rules.findIndex((rule) => setsSurely(rule, identifier));

      return (
        at !== -1 &&
        identifier !== "MAXSCORE" &&
        !rules.slice(0, at + 1).some((rule) => reads(rule, identifier) || exits(rule)) &&
        !readsDefault(root, identifier)
      );
    }),
  );
};

/**
 * Fallback `outside-grader-unread-default`: in an item an ExternalApiScore operator scores, each
 * outcome whose default no grade reads declares none.
 *
 * @param root - The item.
 * @returns The item, those outcomes' defaults dropped.
 */
export const outsideGraderUnreadDefault = (root: XmlElement): XmlElement => {
  const processing = processingOf(root);
  const targets =
    processing === undefined || !holdsGrader(processing)
      ? new Set<string>()
      : unreadDefaults(root, processing);
  if (targets.size === 0) {
    return root;
  }

  return withChildren(
    root,
    root.children.map((child): XmlNode =>
      child.kind === "element" &&
      child.namespace === qtiNamespace &&
      child.local === "qti-outcome-declaration" &&
      targets.has(attributeOf(child, "identifier") ?? "")
        ? withChildren(
            child,
            child.children.filter(
              (node) =>
                node.kind !== "element" ||
                node.namespace !== qtiNamespace ||
                node.local !== "qti-default-value",
            ),
          )
        : child,
    ),
  );
};

/**
 * A QTI element, its attributes in no namespace.
 *
 * @param start - Its place.
 * @param local - Its local name.
 * @param attributes - Its attributes, by name.
 * @param children - Its children.
 * @returns The element.
 */
const qti = (
  start: number,
  local: string,
  attributes: Readonly<Record<string, string>>,
  children: readonly XmlNode[],
): XmlElement => ({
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
});

/**
 * Whether a rule is the one `outside-grader-null-score` adds: SCORE set to 0 where it is NULL, so
 * the fallback adds it once.
 *
 * @param rule - The rule.
 * @returns Whether it is.
 */
const isNullScoreRule = (rule: XmlElement): boolean => {
  const [branch, ...others] = qtiChildren(rule);
  const [test, set, ...rest] = branch === undefined ? [] : qtiChildren(branch);
  const [variable] = test === undefined ? [] : qtiChildren(test);
  const [zero] = set === undefined ? [] : qtiChildren(set);

  return (
    rule.local === "qti-response-condition" &&
    others.length === 0 &&
    branch?.local === "qti-response-if" &&
    rest.length === 0 &&
    test?.local === "qti-is-null" &&
    variable?.local === "qti-variable" &&
    attributeOf(variable, "identifier") === "SCORE" &&
    set?.local === "qti-set-outcome-value" &&
    attributeOf(set, "identifier") === "SCORE" &&
    zero?.local === "qti-base-value" &&
    zero.children.map((node) => (node.kind === "text" ? node.value : "")).join("") === "0"
  );
};

/**
 * Fallback `outside-grader-null-score`: an item holding an ExternalApiScore operator and declaring
 * SCORE a single number sets SCORE to 0 where its rules leave it NULL: before each
 * `qti-exit-response` and last, so on every path, since the old service summarised whichever way
 * the processing ended.
 *
 * @param root - The item.
 * @returns The item, that rule added after its others.
 */
export const outsideGraderNullScore = (root: XmlElement): XmlElement => {
  const processing = processingOf(root);
  const score = qtiChildren(root).find(
    (child) =>
      child.local === "qti-outcome-declaration" && attributeOf(child, "identifier") === "SCORE",
  );
  const base = score === undefined ? undefined : attributeOf(score, "base-type");
  const single =
    score !== undefined && (attributeOf(score, "cardinality") ?? "single") === "single";
  if (
    processing === undefined ||
    !single ||
    (base !== "float" && base !== "integer") ||
    !holdsGrader(processing)
  ) {
    return root;
  }

  /**
   * Places past every node's of the document (pantry numbers its text and other nodes too), so no
   * place the item names moves or is shared.
   */
  let past = lastPlace(root);
  const zeroRule = (): XmlElement => {
    const at = past;
    past += 6;

    return qti(at + 1, "qti-response-condition", {}, [
      qti(at + 2, "qti-response-if", {}, [
        qti(at + 3, "qti-is-null", {}, [qti(at + 4, "qti-variable", { identifier: "SCORE" }, [])]),
        qti(at + 5, "qti-set-outcome-value", { identifier: "SCORE" }, [
          qti(at + 6, "qti-base-value", { "base-type": base }, [{ kind: "text", value: "0" }]),
        ]),
      ]),
    ]);
  };

  /**
   * Every path of the processing ends at a `qti-exit-response` or at its end: the rule stands
   * before each exit, at any depth (in a condition's branches and in a fragment), and last, once
   * each (so a second application adds none). A fragment's rules run in its place (the core's
   * `spliced`, the old service's response-rules.ts), so an exit inside it ends the processing too.
   */
  const guarded = (rules: readonly XmlNode[], last: boolean): readonly XmlNode[] => {
    const out: XmlNode[] = [];
    const previous = (): XmlNode | undefined => out.findLast((node) => node.kind === "element");
    for (const node of rules) {
      if (node.kind !== "element") {
        out.push(node);
      } else if (node.local === "qti-exit-response") {
        const before = previous();
        if (!(before?.kind === "element" && isNullScoreRule(before))) {
          out.push(zeroRule());
        }
        out.push(node);
      } else if (node.local === "qti-response-processing-fragment") {
        out.push(withChildren(node, guarded(node.children, false)));
      } else if (node.local === "qti-response-condition") {
        out.push(
          withChildren(
            node,
            node.children.map((branch): XmlNode =>
              branch.kind === "element"
                ? withChildren(branch, guarded(branch.children, false))
                : branch,
            ),
          ),
        );
      } else {
        out.push(node);
      }
    }

    const end = previous();

    return last && !(end?.kind === "element" && isNullScoreRule(end)) ? [...out, zeroRule()] : out;
  };

  return withChildren(
    root,
    root.children.map((child): XmlNode =>
      child === processing ? withChildren(processing, guarded(processing.children, true)) : child,
    ),
  );
};
