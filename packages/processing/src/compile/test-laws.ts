/**
 * A test's scoring laws, held where the test is compiled, so every host that grades a sitting
 * refuses the content they forbid and none grades it by a default (reading `test-scoring-laws`):
 *
 * - **One name each**: no two of a test's parts, sections, section refs and item refs share an
 *   identifier: "The identifier of the test part must be unique within the test and must not be the
 *   identifier of any qti-assessment-section or qti-assessment-item-ref" (QTI 3.0.1 §5.159.1), and
 *   "The identifier of the section or item reference must be unique within the test and must not be
 *   the identifier of any testPart" (§4.2.1; reading `test-identifier-namespace`).
 * - **A section filter names a section**: an item-subset expression's `section-identifier` names a
 *   `qti-assessment-section` of the test, "only variables from items in the qti-assessment-section
 *   with matching identifier are matched" (§7.27.1, §7.28.1, §7.39.1), so a filter that names none
 *   counts nothing for every candidate.
 * - **Counted items are keyed**: every item a `qti-number-correct` or `qti-number-incorrect` keeps
 *   declares a response, and each response it declares has its own `qti-correct-response`, which
 *   its template processing does not set (a set may leave it NULL, or a branch or an exit pass it
 *   by, so the key would be fixed only at the take). Number correct counts the items "for which the
 *   all defined response variables match their associated qti-correct-response. Only items for
 *   which all declared response variables have correct responses defined are considered"
 *   (§2.11.2.1, §2.11.2.2), so an unkeyed item is one no candidate can get right, which the count
 *   would pass over silently.
 * - **A count's bounds are its range**: an outcome every setter of which is a `qti-number-correct` or
 *   `qti-number-incorrect`, and which declares `normal-maximum` or `normal-minimum`, declares the
 *   count's range: its `normal-maximum` "defines the maximum magnitude" of the outcome (§4.5.7),
 *   the most items one setter's filter keeps (each keyed by the law above, so each can be right),
 *   and its `normal-minimum` "the minimum value" (§4.5.8), 0; its default, which it keeps where no
 *   setter runs, is in that range; and a count of no item declares no `normal-maximum`, which "must
 *   be a positive value". A filter over items a selection draws is refused, since its range is the
 *   selection's, not its item refs'.
 *
 * @module
 */
import { collapsed } from "@bjornpagen/grizzle-text/text";
import { filterOf, keeps } from "#processing/operators/test-level.ts";
import { checked, refused } from "#processing/operators/operator.ts";
import type { Checked } from "#processing/operators/operator.ts";
import { declarationOf } from "#processing/program.ts";
import type { CompiledItem, CompiledTest, OutcomeRule, TemplateRule } from "#processing/program.ts";
import { attributeOf, qtiChildren } from "#processing/xml.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * The elements that name a test's parts, sections and item refs.
 */
const named: ReadonlySet<string> = new Set([
  "qti-assessment-item-ref",
  "qti-assessment-section",
  "qti-assessment-section-ref",
  "qti-test-part",
]);

/**
 * The expressions that keep a subset of a test's items by a filter (§7.27, §7.28, §7.39).
 */
const filtering: ReadonlySet<string> = new Set([
  "qti-number-correct",
  "qti-number-incorrect",
  "qti-number-presented",
  "qti-number-responded",
  "qti-number-selected",
  "qti-outcome-maximum",
  "qti-outcome-minimum",
  "qti-test-variables",
]);

/**
 * The counts that judge items against their correct responses (§2.11.2.1, §2.11.2.2).
 */
const judging: ReadonlySet<string> = new Set(["qti-number-correct", "qti-number-incorrect"]);

/**
 * Every QTI element below an element, in document order.
 *
 * @param element - The element.
 * @returns Its descendants.
 */
const descendantsOf = (element: XmlElement): readonly XmlElement[] =>
  qtiChildren(element).flatMap((child) => [child, ...descendantsOf(child)]);

/**
 * An element's identifier, collapsed.
 *
 * @param element - The element.
 * @returns Its identifier.
 */
const identifierOf = (element: XmlElement): string =>
  collapsed(attributeOf(element, "identifier") ?? "");

/**
 * The responses an item's template processing sets a correct response of, at any depth.
 *
 * @param rules - The rules.
 * @returns Their identifiers.
 */
const correctSet = (rules: readonly TemplateRule[]): readonly string[] =>
  rules.flatMap((rule): readonly string[] => {
    if (rule.kind === "condition") {
      return [
        ...rule.branches.flatMap((branch) => correctSet(branch.rules)),
        ...correctSet(rule.otherwise),
      ];
    }

    return rule.kind === "set-correct"
      ? [rule.target.scope === "own" ? rule.target.identifier : rule.target.variable]
      : [];
  });

/**
 * Why an item is not keyed for a count: it declares no response, or one of its responses declares
 * no correct response, or its template processing may set one (to NULL among other values, or not
 * at all where a branch or an exit passes it by), so its key is fixed only at its take; none where
 * every response's key is the one it declares.
 *
 * @param item - The item.
 * @returns The unkeyed response and why, `""` for an item with no response, or `undefined`.
 */
const unkeyedOf = (item: CompiledItem): string | undefined => {
  const responses = [...item.declarations.values()].filter(
    (declaration) => declaration.role === "response",
  );
  if (responses.length === 0) {
    return "";
  }

  const templated = correctSet(item.templateProcessing);
  for (const response of responses) {
    if (response.correct.kind === "null") {
      return `whose response ${response.identifier} declares no qti-correct-response`;
    }

    if (templated.includes(response.identifier)) {
      return `whose template processing sets the correct response of ${response.identifier}, so its key is fixed only at its take`;
    }
  }

  return undefined;
};

/**
 * The setters of each outcome in a test's outcome processing, at any depth: a set's expression, or
 * `lookup` for a lookup.
 *
 * @param rules - The rules.
 * @returns Each setter with the outcome it sets.
 */
const settersOf = (
  rules: readonly OutcomeRule[],
): readonly {
  readonly outcome: string;
  readonly setter: Extract<OutcomeRule, { readonly kind: "lookup-outcome" | "set-outcome" }>;
}[] =>
  rules.flatMap((rule) => {
    if (rule.kind === "condition") {
      return [
        ...rule.branches.flatMap((branch) => settersOf(branch.rules)),
        ...settersOf(rule.otherwise),
      ];
    }

    return rule.kind === "exit-test"
      ? []
      : [
          {
            outcome: rule.target.scope === "own" ? rule.target.identifier : rule.target.variable,
            setter: rule,
          },
        ];
  });

/**
 * "One name each": the first part, section, section ref or item ref whose identifier an earlier one
 * has.
 *
 * @param root - The test.
 * @param placeOf - Where each element stands.
 * @returns The refusal, or none.
 */
const sharedName = (
  root: XmlElement,
  placeOf: (element: XmlElement) => number,
): Checked<never> | undefined => {
  const seen = new Map<string, string>();
  for (const element of descendantsOf(root).filter((each) => named.has(each.local))) {
    const identifier = identifierOf(element);
    const earlier = seen.get(identifier);
    if (earlier !== undefined) {
      return refused(
        "duplicate-identifier",
        placeOf(element),
        `name this ${element.local} other than ${identifier}, the identifier of a ${earlier} of the test: a test part's, section's and item ref's identifiers are each unique within the test (§5.159.1, §4.2.1)`,
      );
    }

    seen.set(identifier, element.local);
  }

  return undefined;
};

/**
 * "A section filter names a section" and "Counted items are keyed".
 *
 * @param root - The test.
 * @param test - The compiled test.
 * @param placeOf - Where each element stands.
 * @returns The first refusal, or none.
 */
const filterRefusal = (
  root: XmlElement,
  test: CompiledTest,
  placeOf: (element: XmlElement) => number,
): Checked<never> | undefined => {
  const descendants = descendantsOf(root);
  const sections = new Set(
    descendants
      .filter((element) => element.local === "qti-assessment-section")
      .map((element) => identifierOf(element)),
  );
  for (const element of descendants.filter((each) => filtering.has(each.local))) {
    const filter = filterOf(element);
    if (filter.section !== undefined && !sections.has(filter.section)) {
      return refused(
        "unknown-identifier",
        placeOf(element),
        `name a qti-assessment-section of the test in ${element.local}'s section-identifier; the test document has none named ${filter.section}, and a section ref's sections are not read here, since compileTest grades the test document's own item refs (§7.27.1)`,
      );
    }

    if (judging.has(element.local)) {
      for (const ref of test.itemRefs.filter((each) => keeps(each, filter))) {
        const unkeyed = unkeyedOf(ref.item);
        if (unkeyed !== undefined) {
          return refused(
            "undeclared-scoring",
            placeOf(element),
            `${element.local} counts item ref ${ref.identifier}, ${unkeyed === "" ? "which declares no response" : unkeyed}: give every response of every item it counts its own qti-correct-response, or filter the item out, since "only items for which all declared response variables have correct responses defined are considered" (§2.11.2.1)`,
          );
        }
      }
    }
  }

  return undefined;
};

/**
 * "A count's bounds are its range".
 *
 * @param root - The test.
 * @param test - The compiled test.
 * @param placeOf - Where each element stands.
 * @returns The first refusal, or none.
 */
const boundRefusal = (
  root: XmlElement,
  test: CompiledTest,
  placeOf: (element: XmlElement) => number,
): Checked<never> | undefined => {
  const drawn = new Set(
    descendantsOf(root)
      .filter(
        (element) =>
          element.local === "qti-assessment-section" &&
          qtiChildren(element).some((child) => child.local === "qti-selection"),
      )
      .map((element) => identifierOf(element)),
  );
  const setters = settersOf(test.outcomeProcessing);
  for (const element of qtiChildren(root).filter(
    (each) => each.local === "qti-outcome-declaration",
  )) {
    const declaration = declarationOf(test.declarations, identifierOf(element), "outcome");
    const own = setters.filter((each) => each.outcome === declaration?.identifier);
    const filters = own.flatMap(({ setter }) =>
      setter.kind === "set-outcome" &&
      (setter.expression.kind === "number-correct" || setter.expression.kind === "number-incorrect")
        ? [setter.expression.filter]
        : [],
    );
    if (
      declaration === undefined ||
      (declaration.normalMaximum === undefined && declaration.normalMinimum === undefined) ||
      own.length === 0 ||
      filters.length < own.length
    ) {
      continue;
    }

    const kept = filters.map((filter) => test.itemRefs.filter((ref) => keeps(ref, filter)));
    const selected = kept.flat().find((ref) => ref.sections.some((section) => drawn.has(section)));
    if (selected !== undefined) {
      return refused(
        "attribute",
        placeOf(element),
        `${declaration.identifier} counts item ref ${selected.identifier}, which a qti-selection draws, so its range is the selection's: declare no normal-maximum or normal-minimum on it`,
      );
    }

    const most = kept.reduce((found, refs) => Math.max(found, refs.length), 0);
    if (declaration.normalMaximum !== undefined && most === 0) {
      return refused(
        "attribute",
        placeOf(element),
        `${declaration.identifier}'s count counts no item, so it has no maximum magnitude, which "must be a positive value" (§4.5.7): declare no normal-maximum on it`,
      );
    }

    if (declaration.normalMaximum !== undefined && declaration.normalMaximum !== most) {
      return refused(
        "attribute",
        placeOf(element),
        `declare ${declaration.identifier}'s normal-maximum as ${most}, the most items its count counts, not ${declaration.normalMaximum} (§4.5.7)`,
      );
    }

    if (declaration.normalMinimum !== undefined && declaration.normalMinimum !== 0) {
      return refused(
        "attribute",
        placeOf(element),
        `declare ${declaration.identifier}'s normal-minimum as 0, the fewest items its count counts, not ${declaration.normalMinimum} (§4.5.8)`,
      );
    }

    const start = declaration.default;
    const started =
      start.kind === "single" && (start.base === "integer" || start.base === "float")
        ? Number(start.value)
        : 0;
    if (started < 0 || started > most) {
      return refused(
        "attribute",
        placeOf(element),
        `declare ${declaration.identifier}'s default within 0 to ${most}, the range of its count, not ${started}: an outcome no setter reaches keeps its default (§5.102)`,
      );
    }
  }

  return undefined;
};

/**
 * Hold a compiled test to its scoring laws.
 *
 * @param root - The test's `qti-assessment-test`.
 * @param test - The test as compiled.
 * @param placeOf - Where each element stands.
 * @returns The test, or the first refusal.
 */
export const testLawsOf = (
  root: XmlElement,
  test: CompiledTest,
  placeOf: (element: XmlElement) => number,
): Checked<CompiledTest> =>
  sharedName(root, placeOf) ??
  filterRefusal(root, test, placeOf) ??
  boundRefusal(root, test, placeOf) ??
  checked(test);
