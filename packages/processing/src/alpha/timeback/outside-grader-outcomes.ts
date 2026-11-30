/**
 * Three dated TimeBack fallbacks (docs/spec-readings.md, reading `dated-timeback-fallbacks`) for
 * the outcomes an outside grader's answer reaches, each read from TimeBack's QTI service
 * (beyond-qti-2 0f3d7b96) and applied by `timeBackTree` after `outside-grader-operands`:
 *
 * - `outside-grader-record-field`: a `qti-variable` of a record outcome writing a `field` attribute
 *   (no QTI attribute) is NULL, as the old service, which set the outcome to the whole record, read
 *   it.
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
import { qtiChildren, qtiNamespace } from "#processing/xml.ts";
import type { XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * ExternalApiScore's class.
 */
const externalApiScoreClass = "com.alpha-1edtech.ExternalApiScore";

/**
 * The value of an element's attribute in no namespace.
 *
 * @param element - The element.
 * @param name - The attribute's name.
 * @returns Its value, as written.
 */
const attribute = (element: XmlElement, name: string): string | undefined =>
  element.attributes.find((each) => each.namespace === "" && each.local === name)?.value;

/**
 * Whether an element is ExternalApiScore's `qti-custom-operator`.
 *
 * @param element - The element.
 * @returns Whether it is.
 */
const isExternalApiScore = (element: XmlElement): boolean =>
  element.namespace === qtiNamespace &&
  element.local === "qti-custom-operator" &&
  attribute(element, "class") === externalApiScoreClass;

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
    return attribute(rule, "identifier") === identifier;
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
  (element.local === "qti-default" && attribute(element, "identifier") === identifier) ||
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
    .flatMap((declaration) => attribute(declaration, "identifier") ?? []);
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

  return {
    ...root,
    children: root.children.map((child): XmlNode =>
      child.kind === "element" &&
      child.namespace === qtiNamespace &&
      child.local === "qti-outcome-declaration" &&
      targets.has(attribute(child, "identifier") ?? "")
        ? {
            ...child,
            children: child.children.filter(
              (node) =>
                node.kind !== "element" ||
                node.namespace !== qtiNamespace ||
                node.local !== "qti-default-value",
            ),
          }
        : child,
    ),
  };
};

/**
 * The last place of a tree: the largest `start` of its elements, of every namespace (MathML's and
 * any other's among them).
 *
 * @param element - The tree's root.
 * @returns The place.
 */
const lastPlace = (element: XmlElement): number =>
  element.children.reduce(
    (last, child) => Math.max(last, child.kind === "element" ? lastPlace(child) : 0),
    element.start,
  );

/**
 * The number of a tree's nodes below its root, of every kind: an element's place is its pre-order
 * position among them, so no node of the tree has a place past its root's by more.
 *
 * @param element - The tree's root.
 * @returns The number.
 */
const nodeCount = (element: XmlElement): number =>
  element.children.reduce(
    (count, child) => count + 1 + (child.kind === "element" ? nodeCount(child) : 0),
    0,
  );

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
    attribute(variable, "identifier") === "SCORE" &&
    set?.local === "qti-set-outcome-value" &&
    attribute(set, "identifier") === "SCORE" &&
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
      child.local === "qti-outcome-declaration" && attribute(child, "identifier") === "SCORE",
  );
  const base = score === undefined ? undefined : attribute(score, "base-type");
  const single = score !== undefined && (attribute(score, "cardinality") ?? "single") === "single";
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
  let past = Math.max(lastPlace(root), root.start + nodeCount(root));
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
        out.push({ ...node, children: guarded(node.children, false) });
      } else if (node.local === "qti-response-condition") {
        out.push({
          ...node,
          children: node.children.map((branch): XmlNode =>
            branch.kind === "element"
              ? { ...branch, children: guarded(branch.children, false) }
              : branch,
          ),
        });
      } else {
        out.push(node);
      }
    }

    const end = previous();

    return last && !(end?.kind === "element" && isNullScoreRule(end)) ? [...out, zeroRule()] : out;
  };

  return {
    ...root,
    children: root.children.map((child): XmlNode =>
      child === processing
        ? { ...processing, children: guarded(processing.children, true) }
        : child,
    ),
  };
};

/**
 * Whether an element is a `qti-variable` of a record outcome writing a `field` attribute.
 *
 * @param element - The element.
 * @param records - The item's record outcomes.
 * @returns Whether it is.
 */
const isFieldRead = (element: XmlElement, records: ReadonlySet<string>): boolean =>
  element.namespace === qtiNamespace &&
  element.local === "qti-variable" &&
  attribute(element, "field") !== undefined &&
  records.has(attribute(element, "identifier") ?? "");

/**
 * Fallback `outside-grader-record-field`: in an item an ExternalApiScore operator scores, a
 * `qti-variable` of a record outcome writing a `field` attribute (no QTI attribute: TimeBack's AP
 * essays write `<qti-variable identifier="API_RESPONSE" field="SCORE"/>`) is read as the old
 * service read it, which ignored `field`: the whole record, its `field` dropped. Where it is the
 * expression a `qti-set-outcome-value` of an outcome that is no record sets, the old service stored
 * the record there unchecked (`response-rules.ts`'s `setOutcomeValue`), a value no QTI expression
 * can give, and read it as no number: its summary read such a SCORE as 0 (`toNumberOrNull`), and
 * where the grader gave a score its verdict stood whatever SCORE was (`scoredBy`); TimeBack's reply
 * is the item's SCORE (`timeBackSummary`), which STORE-DECLARE's content rule `grader-points` reads
 * from the record's SCORE field. There, where no rule reads the outcome (only the summary and the
 * reply's outcomes see it), it is NULL, so no grader score sets SCORE past its maximum; the reply's
 * `outcomes` show no value there, where the old service showed the record. Where a rule reads the
 * outcome, which a record answers otherwise than NULL (`qti-is-null`), the item stays refused, as a
 * field read in an operand stays (a record no operator takes).
 *
 * @param root - The item.
 * @returns The item, each such variable read so.
 */
export const outsideGraderRecordField = (root: XmlElement): XmlElement => {
  const processing = processingOf(root);
  const declarations = qtiChildren(root).filter(
    (child) => child.local === "qti-outcome-declaration",
  );
  const records = new Set(
    declarations
      .filter((declaration) => attribute(declaration, "cardinality") === "record")
      .flatMap((declaration) => attribute(declaration, "identifier") ?? []),
  );
  if (processing === undefined || records.size === 0 || !holdsGrader(processing)) {
    return root;
  }

  /**
   * Each element is read with the rules that run from its top-level rule on, its own among them:
   * the rules that can read what it sets.
   */
  const read = (element: XmlElement, from: readonly XmlElement[]): XmlElement => {
    if (isFieldRead(element, records)) {
      return {
        ...element,
        attributes: element.attributes.filter(
          (each) => each.namespace !== "" || each.local !== "field",
        ),
      };
    }

    const [expression, ...rest] = qtiChildren(element);
    const target = attribute(element, "identifier") ?? "";
    if (
      element.local === "qti-set-outcome-value" &&
      expression !== undefined &&
      rest.length === 0 &&
      isFieldRead(expression, records) &&
      !records.has(target) &&
      !from.some((rule) => reads(rule, target))
    ) {
      return {
        ...element,
        children: element.children.map((child): XmlNode =>
          child === expression ? qti(expression.start, "qti-null", {}, []) : child,
        ),
      };
    }

    return {
      ...element,
      children: element.children.map((child): XmlNode =>
        child.kind === "element" ? read(child, from) : child,
      ),
    };
  };

  const rules = qtiChildren(processing);
  const rewritten: XmlElement = {
    ...processing,
    children: processing.children.map((child): XmlNode =>
      child.kind === "element"
        ? read(child, rules.slice(Math.max(0, rules.indexOf(child))))
        : child,
    ),
  };

  return {
    ...root,
    children: root.children.map((child): XmlNode => (child === processing ? rewritten : child)),
  };
};
