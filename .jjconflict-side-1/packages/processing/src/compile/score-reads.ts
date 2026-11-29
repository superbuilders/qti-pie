/**
 * The responses whose mapping SCORE reads: what the scoring law bounds (reading
 * `score-read-mappings`). A mapping's bounds hold the value it maps a response to (§5.88.1,
 * §5.88.2), and SCORE's `normal-maximum` holds the item's credit (§5.108); the law relates the two
 * so that credit cannot leave [0, maximum] through a mapping. A mapping whose value reaches SCORE
 * by no path, neither through what an assignment of SCORE (or of an outcome SCORE is computed
 * from) evaluates nor through a condition guarding such an assignment or an exit, moves no credit,
 * so the law has nothing to bound in it: a mapping used as a feedback bitmask, read only in
 * conditions that choose a feedback outcome, keeps its own bounds.
 *
 * The reading is a dependency closure over the rules as written, conservative wherever a rule is
 * not one it knows: an element standing where a rule stands that is no assignment, condition,
 * fragment or exit counts as reaching SCORE, and so does every condition guarding an exit, since
 * an exit can skip a later assignment of SCORE; and every attribute value of what such a site
 * evaluates counts as a variable it reads, since an attribute may name one.
 *
 * @module
 */
import { collapsed } from "@bjornpagen/grizzle-text/text";
import { regex } from "arkregex";
import { attributeOf, qtiChildren } from "#processing/xml.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * One place the rules can reach an outcome from: what it assigns (an outcome, or `undefined` for
 * an exit or an unknown rule, which reach SCORE whatever they hold), the expressions it evaluates
 * and the conditions that guard it.
 */
interface Site {
  readonly target: string | undefined;
  readonly evaluated: readonly XmlElement[];
  readonly guards: readonly XmlElement[];
}

/**
 * The identifier an element names, its white space collapsed.
 *
 * @param element - The element.
 * @returns The identifier, if it names one.
 */
const identifierOf = (element: XmlElement): string | undefined => {
  const identifier = attributeOf(element, "identifier");

  return identifier === undefined ? undefined : collapsed(identifier);
};

/**
 * Every site of a list of rules, each guarded by the conditions that decide whether it runs: a
 * branch of a condition is guarded by its own condition and by every earlier branch's, which
 * decide whether it is reached.
 *
 * @param rules - The rules.
 * @param guards - The conditions guarding them.
 * @param sites - The sites found, added to.
 */
const collectSites = (
  rules: readonly XmlElement[],
  guards: readonly XmlElement[],
  sites: Site[],
): void => {
  for (const rule of rules) {
    switch (rule.local) {
      case "qti-set-outcome-value":
      case "qti-lookup-outcome-value": {
        sites.push({ evaluated: qtiChildren(rule), guards, target: identifierOf(rule) });
        break;
      }
      case "qti-response-condition": {
        let reached = guards;
        for (const branch of qtiChildren(rule)) {
          if (branch.local === "qti-response-else") {
            collectSites(qtiChildren(branch), reached, sites);
          } else {
            const [condition, ...inside] = qtiChildren(branch);
            reached = condition === undefined ? reached : [...reached, condition];
            collectSites(inside, reached, sites);
          }
        }

        break;
      }
      case "qti-response-processing-fragment": {
        collectSites(qtiChildren(rule), guards, sites);
        break;
      }
      default: {
        sites.push({ evaluated: [rule], guards, target: undefined });
      }
    }
  }
};

/**
 * A variable reference written inside an attribute's value, as `qti-pattern-match`'s `pattern`
 * writes `{X}`.
 */
const bracedReference = regex("\\{([^{}]*)\\}", "g");

/**
 * Every name an element may read a variable by: its every attribute's value, and each `{X}` inside
 * one. A `qti-variable` names its variable in `identifier`, and an attribute that takes a number or
 * a variable (`qti-index`'s `n`, `qti-repeat`'s `number-repeats`, `qti-round-to`'s `figures`, a
 * tolerance, a random bound: `#processing/operators/attributes.ts`) names one in its value, so
 * reading every value as a name over-counts, never misses (reading `score-read-mappings`).
 *
 * @param element - The element.
 * @returns The names, white space collapsed.
 */
const namesRead = (element: XmlElement): readonly string[] =>
  element.attributes.flatMap((attribute) => [
    collapsed(attribute.value),
    ...[...attribute.value.matchAll(bracedReference)].map((match) => collapsed(match[1] ?? "")),
  ]);

/**
 * Every element of some trees, the roots among them.
 *
 * @param roots - The trees.
 * @returns Their elements.
 */
const elementsUnder = (roots: readonly XmlElement[]): readonly XmlElement[] => {
  const found: XmlElement[] = [];
  const pending = [...roots];
  for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
    found.push(next);
    pending.push(...qtiChildren(next));
  }

  return found;
};

/**
 * The responses whose mapping (`qti-mapping` or `qti-area-mapping`) SCORE's value can read: each a
 * `qti-map-response` or `qti-map-response-point` names in what a site reaching SCORE evaluates or
 * in a condition guarding it, closed over the outcomes those read (reading `score-read-mappings`).
 *
 * @param rules - The response processing's rules, as written or as its published template writes
 *   them.
 * @returns The identifiers of the responses whose mapping SCORE reads.
 */
export const scoreReadMappings = (rules: readonly XmlElement[]): ReadonlySet<string> => {
  const sites: Site[] = [];
  collectSites(rules, [], sites);

  const reaching = new Set<string>(["SCORE"]);
  const relevant = new Set<Site>();
  for (let grown = true; grown;) {
    grown = false;
    for (const site of sites) {
      if (!relevant.has(site) && (site.target === undefined || reaching.has(site.target))) {
        relevant.add(site);
        grown = true;
        for (const element of elementsUnder([...site.evaluated, ...site.guards])) {
          for (const name of namesRead(element)) {
            reaching.add(name);
          }
        }
      }
    }
  }

  const read = new Set<string>();
  for (const site of relevant) {
    for (const element of elementsUnder([...site.evaluated, ...site.guards])) {
      const identifier =
        element.local === "qti-map-response" || element.local === "qti-map-response-point"
          ? identifierOf(element)
          : undefined;
      if (identifier !== undefined) {
        read.add(identifier);
      }
    }
  }

  return read;
};
