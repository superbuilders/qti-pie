/**
 * The responses whose mapping SCORE reads: what the scoring law bounds (reading
 * `score-read-mappings`). A mapping's bounds hold the value it maps a response to (§5.88.1,
 * §5.88.2), and SCORE's `normal-maximum` holds the item's credit (§5.108); the law relates the two
 * so that credit cannot leave [0, maximum] through a mapping. A mapping read only where reading it
 * can move nothing, neither SCORE, nor a later draw, nor whether the run is graded at all, moves no
 * credit, so the law has nothing to bound in it: a feedback bitmask, compared in conditions that
 * set a feedback outcome to a constant, keeps its own bounds.
 *
 * The reading is an allow-list, so an operator it does not know reaches SCORE by construction. A
 * rule is inert, and what it reads is not read by SCORE, only where it sets an outcome declared by
 * the item (no built-in: `completionStatus` refuses most values) that SCORE does not read, to a
 * constant (`qti-base-value` or `qti-null`, whose type the compiler checks against the outcome's,
 * so the set cannot fail), under conditions built only of {@link pureOperators}, which read and
 * compare and never draw, call a grader, build a container or compute a number that could fail the
 * run. Every branch's condition is a site of its own, a branch with no rules among them, since the
 * run evaluates it either way. Every other site reaches SCORE: an assignment of SCORE or of an
 * outcome such a site reads (closed over every outcome read, where every attribute value, each of
 * its space-separated tokens and each `{X}` inside it counts as a name read, since an attribute may
 * name a variable), a lookup, an exit, an unknown rule, and anything that is not pure. A fragment's
 * rules are its parent's. A mapping template processing maps counts as read.
 *
 * A response's marks follow the same closure narrowed to SCORE's value (`scoreReadsOf`): only the
 * assignments it flows from, the lookups into them and the exits, with their guards, so a mapping
 * a feedback outcome reads, by a constant or by its sum, never marks a response.
 *
 * @module
 */
import { collapsed } from "@bjornpagen/grizzle-text/text";
import { regex } from "arkregex";
import { attributeOf, qtiChildren } from "#processing/xml.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * One place the rules can reach SCORE from: an outcome's constant assignment (`set`), a branch's
 * condition alone (`guard`), or anything else (`other`, which reaches SCORE whatever it holds); the
 * outcome it assigns, the expressions it evaluates and the conditions that guard it, its own
 * condition last for a `guard`.
 */
interface Site {
  readonly kind: "guard" | "other" | "set";
  readonly target: string | undefined;
  readonly evaluated: readonly XmlElement[];
  readonly guards: readonly XmlElement[];
}

/**
 * The operators a condition of an inert rule may hold: each reads a variable or a declaration, or
 * compares or combines what it reads, and none draws from the run's stream, calls a grader, builds
 * a container or computes a number, so evaluating one never moves a later draw and never fails the
 * run (`#processing/run.ts`, `ProcessingFailure`).
 */
const pureOperators: ReadonlySet<string> = new Set([
  "qti-and",
  "qti-base-value",
  "qti-correct",
  "qti-default",
  "qti-equal",
  "qti-gt",
  "qti-gte",
  "qti-is-null",
  "qti-lt",
  "qti-lte",
  "qti-map-response",
  "qti-map-response-point",
  "qti-match",
  "qti-member",
  "qti-not",
  "qti-null",
  "qti-or",
  "qti-variable",
]);

/**
 * The built-in outcomes, which a set can fail to hold or which the session reads.
 */
const builtIns: ReadonlySet<string> = new Set(["completionStatus", "duration", "numAttempts"]);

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
 * branch by its own condition and every earlier branch's, an else by all of them, in the order
 * QTI fixes and the compiler holds (reading `condition-order`); and a condition's conditions
 * together are a site of their own, since the run may evaluate any of them whether or not a branch
 * has rules.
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
      case "qti-set-outcome-value": {
        sites.push({
          evaluated: qtiChildren(rule),
          guards,
          kind: "set",
          target: identifierOf(rule),
        });
        break;
      }
      case "qti-response-condition": {
        const branches = qtiChildren(rule);
        const conditions = branches.flatMap((branch) =>
          branch.local === "qti-response-else" ? [] : qtiChildren(branch).slice(0, 1),
        );
        sites.push({
          evaluated: [],
          guards: [...guards, ...conditions],
          kind: "guard",
          target: undefined,
        });
        let reached = guards;
        for (const branch of branches) {
          if (branch.local === "qti-response-else") {
            collectSites(qtiChildren(branch), [...guards, ...conditions], sites);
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
        sites.push({ evaluated: [rule], guards, kind: "other", target: identifierOf(rule) });
      }
    }
  }
};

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
    for (const child of qtiChildren(next)) {
      pending.push(child);
    }
  }

  return found;
};

/**
 * A variable reference written inside an attribute's value, as `qti-pattern-match`'s `pattern`
 * writes `{X}`.
 */
const bracedReference = regex("\\{([^{}]*)\\}", "g");

/**
 * Every name an element may read a variable by: its every attribute's value, each of its
 * space-separated tokens, and each `{X}` inside it. A `qti-variable` names its variable in
 * `identifier`, and an attribute that takes a number or a variable (`qti-index`'s `n`,
 * `qti-repeat`'s `number-repeats`, a tolerance's either value, a random bound:
 * `#processing/operators/attributes.ts`) names one in its value, so reading every value as a name
 * over-counts, never misses (reading `score-read-mappings`).
 *
 * @param element - The element.
 * @returns The names, white space collapsed.
 */
const namesRead = (element: XmlElement): readonly string[] =>
  element.attributes.flatMap((attribute) => [
    collapsed(attribute.value),
    ...collapsed(attribute.value).split(" "),
    ...[...attribute.value.matchAll(bracedReference)].map((match) => collapsed(match[1] ?? "")),
  ]);

/**
 * Whether a site can move nothing SCORE reads, whatever it reads: a branch's condition, or a set
 * of an outcome declared by the item to a constant, guarded only by pure conditions. Whether its
 * target is read by SCORE is the closure's to judge.
 *
 * @param site - The site.
 * @returns Whether it is inert.
 */
const inert = (site: Site): boolean => {
  const [only, ...rest] = site.evaluated;
  const constant =
    site.kind === "guard" ||
    (site.kind === "set" &&
      site.target !== undefined &&
      !builtIns.has(site.target) &&
      rest.length === 0 &&
      only !== undefined &&
      (only.local === "qti-base-value" || only.local === "qti-null"));

  return (
    constant && elementsUnder(site.guards).every((element) => pureOperators.has(element.local))
  );
};

/**
 * The responses a `qti-map-response` or `qti-map-response-point` names in some trees.
 *
 * @param roots - The trees.
 * @returns The responses' identifiers.
 */
const mappedIn = (roots: readonly XmlElement[]): readonly string[] =>
  elementsUnder(roots).flatMap((element) => {
    const identifier =
      element.local === "qti-map-response" || element.local === "qti-map-response-point"
        ? identifierOf(element)
        : undefined;

    return identifier === undefined ? [] : [identifier];
  });

/**
 * The sites that reach the seeds, closed over every name a reaching site reads: each site `reaches`
 * holds of, given the names reached so far, and every site that assigns a name reached.
 *
 * @param sites - The rules' sites.
 * @param seeds - The names reached to begin with.
 * @param reaches - Whether a site reaches, given the names reached so far.
 * @returns The sites that reach.
 */
const reachingSites = (
  sites: readonly Site[],
  seeds: readonly string[],
  reaches: (site: Site, reaching: ReadonlySet<string>) => boolean,
): ReadonlySet<Site> => {
  const reaching = new Set<string>(seeds);
  const relevant = new Set<Site>();
  for (let grown = true; grown;) {
    grown = false;
    for (const site of sites) {
      if (relevant.has(site) || !reaches(site, reaching)) {
        continue;
      }

      relevant.add(site);
      grown = true;
      for (const element of elementsUnder([...site.evaluated, ...site.guards])) {
        for (const name of namesRead(element)) {
          reaching.add(name);
        }
      }
    }
  }

  return relevant;
};

/**
 * The sites of some rules.
 *
 * @param rules - The rules.
 * @returns Their sites.
 */
const sitesOf = (rules: readonly XmlElement[]): readonly Site[] => {
  const sites: Site[] = [];
  collectSites(rules, [], sites);

  return sites;
};

/**
 * The responses whose mapping (`qti-mapping` or `qti-area-mapping`) SCORE reads: each a
 * `qti-map-response` or `qti-map-response-point` names in a site that reaches SCORE, what it
 * evaluates or a condition guarding it (reading `score-read-mappings`).
 *
 * @param rules - The response processing's rules, as written or as its published template writes
 *   them.
 * @param elsewhere - The item's other processing (its `qti-template-processing`), every mapping
 *   it maps counted as read, since what it sets (a template variable, a default) SCORE may read.
 * @param gated - The variables the item's body shows an interaction or a choice by
 *   (`gatesOf`), read like SCORE, since what sets them decides what the next attempt can answer.
 * @returns The identifiers of the responses whose mapping SCORE reads.
 */
export const scoreReadMappings = (
  rules: readonly XmlElement[],
  elsewhere: readonly XmlElement[],
  gated: readonly string[],
): ReadonlySet<string> => {
  const relevant = reachingSites(
    sitesOf(rules),
    ["SCORE", ...gated],
    (site, reaching) => !inert(site) || (site.target !== undefined && reaching.has(site.target)),
  );

  return new Set([
    ...[...relevant].flatMap((site) => mappedIn([...site.evaluated, ...site.guards])),
    ...mappedIn(elsewhere),
  ]);
};

/**
 * How SCORE's own value reads each response, the reading a response's marks follow (reading
 * `score-read-mappings`): by `qti-map-response-point` against its area mapping (`area`), by
 * `qti-map-response` against its mapping (`mapped`), against its correct response by
 * `qti-correct` (`correct`).
 */
export interface ScoreReads {
  readonly area: ReadonlySet<string>;
  readonly correct: ReadonlySet<string>;
  readonly mapped: ReadonlySet<string>;
}

/**
 * The responses some trees name in an element of a kind.
 *
 * @param roots - The trees.
 * @param local - The element's local name.
 * @returns The responses' identifiers.
 */
const namedIn = (roots: readonly XmlElement[], local: string): readonly string[] =>
  elementsUnder(roots).flatMap((element) => {
    const identifier = element.local === local ? identifierOf(element) : undefined;

    return identifier === undefined ? [] : [identifier];
  });

/**
 * How SCORE's value reads each response: the reads of the sites SCORE's value flows from, each an
 * assignment of SCORE or of an outcome such a site reads (closed as the law closes it), a lookup
 * into one, or an exit, which decides whether a later assignment runs, with the conditions that
 * guard each. Where the law counts a rule as reaching SCORE because it could fail the run or move
 * a draw, the marks do not: a rule that sets a feedback outcome, constant or computed, from a
 * mapping moves which outcome the item shows, never how SCORE reads the response, so a feedback
 * bitmask never marks a response (reading `score-read-mappings`).
 *
 * @param rules - The response processing's rules, as written or as its published template writes
 *   them.
 * @returns SCORE's reads.
 */
export const scoreReadsOf = (rules: readonly XmlElement[]): ScoreReads => {
  const relevant = reachingSites(sitesOf(rules), ["SCORE"], (site, reaching) =>
    site.target === undefined
      ? site.kind === "other"
      : site.kind !== "guard" && reaching.has(site.target),
  );
  const read = [...relevant].flatMap((site) => [...site.evaluated, ...site.guards]);

  return {
    area: new Set(namedIn(read, "qti-map-response-point")),
    correct: new Set(namedIn(read, "qti-correct")),
    mapped: new Set(namedIn(read, "qti-map-response")),
  };
};
