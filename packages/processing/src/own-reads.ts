/**
 * What an item's response processing reads of each response on its own, from its compiled rules:
 * the outcomes it keeps of the response alone, the pieces it reads the response through, and the
 * walk that gives every piece's value in the order a run meets it.
 *
 * - **An outcome kept of a response** is one every set of which, and every condition guarding one,
 *   reads that response and nothing a run changes or draws but outcomes kept of it (`QU0` set to
 *   the response translated, a normalisation of it chained through outcomes). SCORE is kept of
 *   none: it is what a run gives. **A fixed outcome** is kept of no response: every set of it, and
 *   every condition guarding one, reads no response and nothing a run changes (a feedback outcome
 *   set from literals); one no rule sets is fixed at its start. So where a run stands, an outcome
 *   kept of a response holds what the response's sets before it gave, each set under its guards,
 *   which read that response alone too, and a fixed outcome holds what its sets before it gave,
 *   whatever the responses hold.
 * - **A piece** of a response is a largest sub-expression that reads the response, or outcomes kept
 *   of it, and nothing a run changes or draws: no other response, no other outcome or built-in, no
 *   draw from the stream, no recorded answer, no test's member. A fixed outcome, a template or
 *   context variable, a correct response, a default and a literal read no response and nothing a
 *   run changes. Pieces are read where the rest of the run sees the response: in every set of an
 *   outcome not kept of it, and in every test of a condition that holds such a set or an exit.
 * - **A response's walk** is its own rules in order: the sets of outcomes kept of it run, and those
 *   of the fixed outcomes it needs, the conditions guarding them decided (their tests read it
 *   alone, or nothing a run changes), the pieces read where they stand. A walk needs a fixed
 *   outcome its pieces, the tests it decides or the sets it runs read, and each one a set of a
 *   fixed outcome it needs reads, or a test guarding such a set, so each holds where the walk reads
 *   it what it holds in a run. A condition whose test reads more is walked through every branch: no
 *   set of an outcome kept of the response, nor of a fixed one, stands under it. Two values whose
 *   walks give every piece the same, in order, end every run with every outcome the same but those
 *   kept of the response, whatever the other responses hold, so with the same SCORE: every rule but
 *   the sets of outcomes kept of the response evaluates alike over them, and those reach the rest
 *   of the run through pieces alone (`alikeIn`). An outcome kept of the response that no piece
 *   reads after may end apart.
 * - **Opaque** is a response read where no piece holds it: an attribute naming it, or an outcome kept
 *   of it (`qti-index`'s `n`, a tolerance, `qti-pattern-match`'s pattern, `qti-random-integer`'s
 *   bounds), on an expression that reads something else too, so no piece stands between the
 *   response and what the run changes, and no value but its key's is proved alike.
 *
 * It costs one pass over the rules to find what each outcome reads, and two for each response's
 * walk, once for a list of rules however many attempts are graded over it (`ownReadsOf` keeps what
 * it found by the list): each outcome and each branch of a condition is one node of a graph, each
 * holding what it is known to read, fixed, kept of a response or changing, and each rises at most
 * twice as the graph settles, so O(n) for rules of n nodes, and O(k·n) for k responses' walks. A
 * walk is one pass over its steps, each evaluated over one copy of the attempt's variables, so
 * O(n). A fixed outcome's sets are walked only by the responses whose walks read it: a prefix of
 * them shared by every walk would not do, as a fixed outcome set anew between two pieces holds
 * another value at each.
 *
 * @module
 */
import { invariant } from "#processing/invariant.ts";
import type { Expression, ExpressionKind, LiteralOr, Node, VariableRef } from "#processing/ir.ts";
import type { Condition, LookupRule, ResponseRule, SetRule } from "#processing/program.ts";
import { identicalSingle, singlesOf } from "#processing/value.ts";
import type { Single, Value } from "#processing/value.ts";

/**
 * What an expression reads: the responses, by identifier; whether it reads anything else a run
 * changes or draws; and the item's own outcomes it reads, by identifier, whatever they read.
 */
interface Reads {
  readonly changing: boolean;
  readonly outcomes: ReadonlySet<string>;
  readonly responses: ReadonlySet<string>;
}

/**
 * Nothing a run changes: a literal, a template or context variable, a correct response, a default,
 * a fixed outcome.
 */
const fixed: Reads = { changing: false, outcomes: new Set(), responses: new Set() };

/**
 * What a run changes or draws: an outcome kept of no response alone, a built-in, the stream, a
 * recorded answer, a member.
 */
const changing: Reads = { changing: true, outcomes: new Set(), responses: new Set() };

/**
 * What each outcome the rules set reads, by identifier: the response it is kept of, none, or what a
 * run changes. An outcome absent is set by no rule, so fixed.
 */
type Outcomes = ReadonlyMap<string, Reads>;

/**
 * What the reads of a list of rules are worked out over: what each outcome reads, and what each
 * node read is known to read.
 */
interface Analysis {
  readonly known: WeakMap<Expression, Reads>;
  readonly outcomes: Outcomes;
}

/**
 * What a variable reference reads: its response; an outcome itself, and what it is kept of or what
 * a run changes; a built-in or a test's member what a run changes; a template or context variable
 * nothing a run changes.
 *
 * @param variable - The reference.
 * @param outcomes - What each outcome reads.
 * @returns What it reads.
 */
const referenceReads = (variable: VariableRef, outcomes: Outcomes): Reads => {
  if (variable.scope === "member") {
    return changing;
  }

  switch (variable.role) {
    case "response": {
      return { changing: false, outcomes: new Set(), responses: new Set([variable.identifier]) };
    }
    case "outcome": {
      const held = outcomes.get(variable.identifier) ?? fixed;

      return {
        changing: held.changing,
        outcomes: new Set([variable.identifier]),
        responses: held.responses,
      };
    }
    case "built-in":
    case "completion-status": {
      return changing;
    }
    case "context":
    case "template": {
      return fixed;
    }
  }
};

/**
 * What an attribute that is a literal or a variable reads.
 *
 * @param attribute - The attribute.
 * @param outcomes - What each outcome reads.
 * @returns What it reads.
 */
const attributeReads = <A>(attribute: LiteralOr<A>, outcomes: Outcomes): Reads =>
  attribute.kind === "variable" ? referenceReads(attribute.variable, outcomes) : fixed;

/**
 * What several reads read together.
 *
 * @param reads - The reads.
 * @returns Them together.
 */
const together = (reads: readonly Reads[]): Reads => ({
  changing: reads.some((each) => each.changing),
  outcomes: new Set(reads.flatMap((each) => [...each.outcomes])),
  responses: new Set(reads.flatMap((each) => [...each.responses])),
});

/**
 * An expression that reads nothing itself, only through its operands.
 *
 * @returns Nothing.
 */
const readsNone = (): Reads => fixed;

/**
 * An expression that reads a test's items, or draws from the stream by attributes that are
 * literals.
 *
 * @returns What a run changes.
 */
const readsChanging = (): Reads => changing;

/**
 * What each kind reads itself, not through its operands: a variable or a response it names, an
 * attribute naming a variable, a draw, a recorded answer, a test's items. Every kind is listed, so
 * a new one is read by choice.
 */
const ownReads: {
  readonly [K in ExpressionKind]: (node: Node<K>, outcomes: Outcomes) => Reads;
} = {
  and: readsNone,
  "any-n": (node, outcomes) =>
    together([attributeReads(node.min, outcomes), attributeReads(node.max, outcomes)]),
  "base-value": readsNone,
  "container-size": readsNone,
  contains: readsNone,
  correct: (node) => (node.variable.scope === "member" ? changing : fixed),
  "custom-operator": (node) => (node.call.kind === "recorded" ? changing : fixed),
  default: (node) => (node.variable.scope === "member" ? changing : fixed),
  delete: readsNone,
  divide: readsNone,
  "duration-gte": readsNone,
  "duration-lt": readsNone,
  equal: (node, outcomes) =>
    together((node.tolerance ?? []).map((each) => attributeReads(each, outcomes))),
  "equal-rounded": (node, outcomes) => attributeReads(node.figures, outcomes),
  "field-value": readsNone,
  gcd: readsNone,
  gt: readsNone,
  gte: readsNone,
  index: (node, outcomes) => attributeReads(node.n, outcomes),
  inside: readsNone,
  "integer-divide": readsNone,
  "integer-modulus": readsNone,
  "integer-to-float": readsNone,
  "is-null": readsNone,
  lcm: readsNone,
  lt: readsNone,
  lte: readsNone,
  "map-response": (node, outcomes) => referenceReads(node.response, outcomes),
  "map-response-point": (node, outcomes) => referenceReads(node.response, outcomes),
  match: readsNone,
  "math-constant": readsNone,
  "math-operator": readsNone,
  max: readsNone,
  member: readsNone,
  min: readsNone,
  multiple: readsNone,
  not: readsNone,
  null: readsNone,
  "number-correct": readsChanging,
  "number-incorrect": readsChanging,
  "number-presented": readsChanging,
  "number-responded": readsChanging,
  "number-selected": readsChanging,
  or: readsNone,
  ordered: readsNone,
  "outcome-maximum": readsChanging,
  "outcome-minimum": readsChanging,
  "pattern-match": (node, outcomes) => attributeReads(node.pattern, outcomes),
  power: readsNone,
  product: readsNone,
  random: readsChanging,
  "random-float": (node, outcomes) =>
    together([changing, attributeReads(node.min, outcomes), attributeReads(node.max, outcomes)]),
  "random-integer": (node, outcomes) =>
    together([
      changing,
      attributeReads(node.min, outcomes),
      attributeReads(node.max, outcomes),
      attributeReads(node.step, outcomes),
    ]),
  repeat: (node, outcomes) => attributeReads(node.numberRepeats, outcomes),
  round: readsNone,
  "round-to": (node, outcomes) => attributeReads(node.figures, outcomes),
  "stats-operator": readsNone,
  "string-match": readsNone,
  substring: readsNone,
  subtract: readsNone,
  sum: readsNone,
  "test-variables": readsChanging,
  truncate: readsNone,
  variable: (node, outcomes) => referenceReads(node.variable, outcomes),
};

/**
 * What a node reads itself, by its kind.
 *
 * @param kind - The node's kind.
 * @param node - The node.
 * @param outcomes - What each outcome reads.
 * @returns What it reads.
 */
const readsItself = <K extends ExpressionKind>(
  kind: K,
  node: Node<K>,
  outcomes: Outcomes,
): Reads => {
  const reader: (node: Node<K>, outcomes: Outcomes) => Reads = ownReads[kind];

  return reader(node, outcomes);
};

/**
 * What an expression reads, itself and through its operands, each node's once.
 *
 * @param expression - The expression.
 * @param analysis - What the reads are worked out over.
 * @returns What it reads.
 */
const readsOf = (expression: Expression, analysis: Analysis): Reads => {
  const found = analysis.known.get(expression);
  if (found !== undefined) {
    return found;
  }

  const operands: readonly Expression[] = expression.operands;
  const reads = together([
    readsItself(expression.kind, expression, analysis.outcomes),
    ...operands.map((operand) => readsOf(operand, analysis)),
  ]);
  analysis.known.set(expression, reads);

  return reads;
};

/**
 * A response's pieces in an expression, added to: its largest sub-expressions that read it, or
 * outcomes kept of it, and nothing a run changes.
 *
 * @param expression - The expression.
 * @param response - The response.
 * @param analysis - What the reads are worked out over.
 * @param pieces - The pieces found, added to.
 * @returns Whether every read of the response lies in a piece: false where a node that is no piece
 *   reads it, or an outcome kept of it, itself.
 */
const piecesIn = (
  expression: Expression,
  response: string,
  analysis: Analysis,
  pieces: Expression[],
): boolean => {
  const reads = readsOf(expression, analysis);
  if (!reads.responses.has(response)) {
    return true;
  }

  if (!reads.changing && reads.responses.size === 1) {
    pieces.push(expression);

    return true;
  }

  if (readsItself(expression.kind, expression, analysis.outcomes).responses.has(response)) {
    return false;
  }

  const operands: readonly Expression[] = expression.operands;

  return operands.every((operand) => piecesIn(operand, response, analysis, pieces));
};

/**
 * A rule that sets an outcome: a set, or a lookup.
 */
export type Setting = LookupRule | SetRule<"set-outcome">;

/**
 * The outcome a setting sets, where it is one of the item's own outcomes (not `completionStatus`).
 *
 * @param setting - The setting.
 * @returns Its identifier, or `undefined`.
 */
const outcomeOf = (setting: Setting): string | undefined =>
  setting.target.scope === "own" && setting.target.role === "outcome"
    ? setting.target.identifier
    : undefined;

/**
 * Whether reads read no response and nothing a run changes.
 *
 * @param reads - The reads.
 * @returns Whether they do.
 */
const isFixed = (reads: Reads): boolean => !reads.changing && reads.responses.size === 0;

/**
 * Reads as an outcome is kept: what a run changes where they read it or two responses, else the
 * one response they read, or none.
 *
 * @param reads - The reads.
 * @returns Them kept.
 */
const keptOf = (reads: Reads): Reads => {
  if (reads.changing || reads.responses.size > 1) {
    return changing;
  }

  return reads.responses.size === 0
    ? fixed
    : { changing: false, outcomes: new Set(), responses: reads.responses };
};

/**
 * What a node kept as {@link keptOf} reads once it reads more too: the very reads it held where
 * the more adds nothing, so a node that rises is told by identity.
 *
 * @param held - What it holds, kept.
 * @param more - What it reads more.
 * @returns What it reads, kept.
 */
const joined = (held: Reads, more: Reads): Reads =>
  held.changing ||
  (!more.changing && [...more.responses].every((response) => held.responses.has(response)))
    ? held
    : keptOf(together([held, more]));

/**
 * A node of the graph the outcomes' reads settle over: an outcome the rules set, or a branch of a
 * condition, standing for the tests that guard the rules under it (its own, every earlier
 * branch's, and those guarding the condition). It holds what it is known to read, kept, which only
 * rises.
 */
interface Cell {
  /**
   * The nodes that read what it does: the outcomes set under a branch, the branch after it and the
   * first of each condition under it, and, for an outcome, the outcomes and branches whose
   * expressions read it.
   */
  readonly dependents: Cell[];
  /**
   * The branches whose tests guard it: for an outcome, the innermost guarding each of its sets; for
   * a branch, the one before it, or the one its condition stands under.
   */
  readonly guards: Cell[];
  /**
   * The item's own outcomes its expressions read: an outcome's sets', a branch's test's.
   */
  readonly named: Set<string>;
  reads: Reads;
}

/**
 * The graph the outcomes' reads settle over, built in one pass over the rules.
 */
interface Graph {
  /**
   * Every node.
   */
  readonly cells: Cell[];
  /**
   * Each outcome the rules set, by identifier.
   */
  readonly outcomes: Map<string, Cell>;
  /**
   * What each node read reads, every outcome taken as fixed but named.
   */
  readonly raw: Analysis;
  /**
   * Every response the rules read.
   */
  readonly read: Set<string>;
}

/**
 * A new node of a graph, reading nothing yet.
 *
 * @param graph - The graph.
 * @returns The node.
 */
const cellIn = (graph: Graph): Cell => {
  const cell: Cell = { dependents: [], guards: [], named: new Set(), reads: fixed };
  graph.cells.push(cell);

  return cell;
};

/**
 * Add an expression's reads to a node: the responses and what a run changes, kept, and the
 * outcomes it names.
 *
 * @param cell - The node.
 * @param expression - The expression.
 * @param graph - The graph.
 */
const readInto = (cell: Cell, expression: Expression, graph: Graph): void => {
  const reads = readsOf(expression, graph.raw);
  cell.reads = joined(cell.reads, reads);
  for (const outcome of reads.outcomes) {
    cell.named.add(outcome);
  }

  for (const response of reads.responses) {
    graph.read.add(response);
  }
};

/**
 * Add one rule to a graph: a condition's branches, each a node guarded by the one before it, and
 * the rules under each; a set's expression to its outcome's node, guarded by the branch it stands
 * under. SCORE reads what a run changes.
 *
 * @param rule - The rule.
 * @param within - The branch it stands under, `undefined` at the top.
 * @param graph - The graph.
 */
const ruleGraph = (rule: ResponseRule, within: Cell | undefined, graph: Graph): void => {
  switch (rule.kind) {
    case "condition": {
      let guard = within;
      for (const branch of rule.branches) {
        const cell = cellIn(graph);
        if (guard !== undefined) {
          cell.guards.push(guard);
        }

        readInto(cell, branch.when, graph);
        graphOf(branch.rules, cell, graph);
        guard = cell;
      }

      graphOf(rule.otherwise, guard, graph);

      return;
    }
    case "exit-response": {
      return;
    }
    case "lookup-outcome":
    case "set-outcome": {
      const outcome = outcomeOf(rule);
      if (outcome === undefined) {
        for (const response of readsOf(rule.expression, graph.raw).responses) {
          graph.read.add(response);
        }

        return;
      }

      const known = graph.outcomes.get(outcome);
      const cell = known ?? cellIn(graph);
      if (known === undefined) {
        graph.outcomes.set(outcome, cell);
        cell.reads = outcome === "SCORE" ? changing : fixed;
      }

      if (within !== undefined) {
        cell.guards.push(within);
      }

      readInto(cell, rule.expression, graph);
    }
  }
};

/**
 * Add a list of rules to a graph ({@link ruleGraph}).
 *
 * @param rules - The rules.
 * @param within - The branch they stand under, `undefined` at the top.
 * @param graph - The graph.
 */
const graphOf = (rules: readonly ResponseRule[], within: Cell | undefined, graph: Graph): void => {
  for (const rule of rules) {
    ruleGraph(rule, within, graph);
  }
};

/**
 * The graph of a list of rules, settled: each node reads what its own expressions do and what
 * every node it reads does (its guards, the outcomes it names), the least reads that hold. Each
 * node rises at most twice (fixed, kept of a response, changing), and each rise is passed to the
 * nodes that read it, so the graph settles in a pass over its edges, three times at most.
 *
 * @param rules - The rules.
 * @returns The graph.
 */
const settledGraph = (rules: readonly ResponseRule[]): Graph => {
  const graph: Graph = {
    cells: [],
    outcomes: new Map(),
    raw: { known: new WeakMap(), outcomes: new Map() },
    read: new Set(),
  };
  graphOf(rules, undefined, graph);
  for (const cell of graph.cells) {
    for (const guard of cell.guards) {
      guard.dependents.push(cell);
    }

    for (const outcome of cell.named) {
      graph.outcomes.get(outcome)?.dependents.push(cell);
    }
  }

  const pending = [...graph.cells];
  for (let cell = pending.pop(); cell !== undefined; cell = pending.pop()) {
    for (const dependent of cell.dependents) {
      const risen = joined(dependent.reads, cell.reads);
      if (risen !== dependent.reads) {
        dependent.reads = risen;
        pending.push(dependent);
      }
    }
  }

  return graph;
};

/**
 * What the outcome a setting sets is kept of, where it is kept of one response or none.
 *
 * @param setting - The setting.
 * @param outcomes - What each outcome reads.
 * @returns Its reads, or `undefined` where it is no outcome kept.
 */
const keptReads = (setting: Setting, outcomes: Outcomes): Reads | undefined => {
  const outcome = outcomeOf(setting);
  const reads = outcome === undefined ? undefined : outcomes.get(outcome);

  return reads === undefined || reads.changing ? undefined : reads;
};

/**
 * One step of a response's walk: a condition to choose a branch of, pieces to read, or a set of an
 * outcome kept of the response, or of a fixed one, to run.
 */
export type Step =
  | {
      readonly branches: readonly Choice[];
      readonly kind: "choose";
      readonly otherwise: readonly Step[];
    }
  | { readonly kind: "look"; readonly pieces: readonly Expression[] }
  | { readonly kind: "run"; readonly rule: Setting };

/**
 * A branch of a condition in a response's walk: its test where the walk decides it (the test reads
 * the response alone, or nothing a run changes, as every earlier one does), else `undefined`; and
 * its steps.
 */
export interface Choice {
  readonly steps: readonly Step[];
  readonly when: Expression | undefined;
}

/**
 * What a response's walk is built over: the reads, which conditions let the run see more than
 * outcomes kept of one response, and the fixed outcomes whose sets it runs.
 */
interface Building {
  readonly analysis: Analysis;
  readonly escapes: (condition: Condition<ResponseRule>) => boolean;
  readonly needed: ReadonlySet<string>;
  readonly response: string;
}

/**
 * The step reading a response's pieces in some expressions, none where they hold none.
 *
 * @param expressions - The expressions.
 * @param building - What the walk is built over.
 * @returns The steps, or `undefined` where a read of the response lies in no piece.
 */
const lookIn = (
  expressions: readonly Expression[],
  building: Building,
): readonly Step[] | undefined => {
  const pieces: Expression[] = [];
  const held = expressions.every((expression) =>
    piecesIn(expression, building.response, building.analysis, pieces),
  );
  if (!held) {
    return undefined;
  }

  return pieces.length === 0 ? [] : [{ kind: "look", pieces }];
};

/**
 * Whether a response's walk decides a test: it reads the response alone, or nothing a run changes.
 *
 * @param test - The test.
 * @param building - What the walk is built over.
 * @returns Whether it does.
 */
const decides = (test: Expression, building: Building): boolean => {
  const reads = readsOf(test, building.analysis);

  return !reads.changing && [...reads.responses].every((each) => each === building.response);
};

/**
 * The steps of a condition in a response's walk: its tests' pieces where it lets the run see more
 * than outcomes kept of one response, then its branches, each decided while every test up to it
 * is; none where no branch holds a step.
 *
 * @param condition - The condition.
 * @param building - What the walk is built over.
 * @param decided - Whether the walk decides where the condition stands.
 * @returns The steps, or `undefined` where a read of the response lies in no piece.
 */
const conditionSteps = (
  condition: Condition<ResponseRule>,
  building: Building,
  decided: boolean,
): readonly Step[] | undefined => {
  const looked = building.escapes(condition)
    ? lookIn(
        condition.branches.map((branch) => branch.when),
        building,
      )
    : [];
  if (looked === undefined) {
    return undefined;
  }

  let deciding = decided;
  const branches: Choice[] = [];
  for (const branch of condition.branches) {
    deciding &&= decides(branch.when, building);
    const steps = stepsOf(branch.rules, building, deciding);
    if (steps === undefined) {
      return undefined;
    }

    branches.push({ steps, when: deciding ? branch.when : undefined });
  }

  const otherwise = stepsOf(condition.otherwise, building, deciding);
  if (otherwise === undefined) {
    return undefined;
  }

  return otherwise.length > 0 || branches.some((branch) => branch.steps.length > 0)
    ? [...looked, { branches, kind: "choose", otherwise }]
    : looked;
};

/**
 * The steps of one rule in a response's walk: a condition's; an exit's none (a walk past it only
 * reads more); a set of an outcome kept of the response, or of a fixed one the walk needs, run; one
 * kept of another response, or a fixed one it does not need, none; any other set's pieces read.
 *
 * @param rule - The rule.
 * @param building - What the walk is built over.
 * @param decided - Whether the walk decides where the rule stands.
 * @returns The steps, or `undefined` where a read of the response lies in no piece.
 */
const ruleSteps = (
  rule: ResponseRule,
  building: Building,
  decided: boolean,
): readonly Step[] | undefined => {
  switch (rule.kind) {
    case "condition": {
      return conditionSteps(rule, building, decided);
    }
    case "exit-response": {
      return [];
    }
    case "lookup-outcome":
    case "set-outcome": {
      const kept = keptReads(rule, building.analysis.outcomes);
      if (kept === undefined) {
        return lookIn([rule.expression], building);
      }

      const outcome = outcomeOf(rule);
      const runs =
        kept.responses.size === 0
          ? outcome !== undefined && building.needed.has(outcome)
          : kept.responses.has(building.response);
      if (!runs) {
        return [];
      }

      invariant(
        decided,
        "an outcome kept of a response, or a fixed one, is set where walks decide",
      );

      return [{ kind: "run", rule }];
    }
  }
};

/**
 * The steps of a list of rules in a response's walk.
 *
 * @param rules - The rules.
 * @param building - What the walk is built over.
 * @param decided - Whether the walk decides where the rules stand.
 * @returns The steps, or `undefined` where a read of the response lies in no piece.
 */
const stepsOf = (
  rules: readonly ResponseRule[],
  building: Building,
  decided: boolean,
): readonly Step[] | undefined => {
  const steps: Step[] = [];
  for (const rule of rules) {
    const found = ruleSteps(rule, building, decided);
    if (found === undefined) {
      return undefined;
    }

    for (const step of found) {
      steps.push(step);
    }
  }

  return steps;
};

/**
 * The pieces one step of a walk reads, in order, every branch's.
 *
 * @param step - The step.
 * @returns Its pieces.
 */
const stepPieces = (step: Step): Expression[] => {
  switch (step.kind) {
    case "choose": {
      return [
        ...step.branches.flatMap((branch) => piecesOfSteps(branch.steps)),
        ...piecesOfSteps(step.otherwise),
      ];
    }
    case "look": {
      return [...step.pieces];
    }
    case "run": {
      return [];
    }
  }
};

/**
 * The pieces a walk reads, in order, every branch's.
 *
 * @param steps - The walk's steps.
 * @returns Its pieces.
 */
const piecesOfSteps = (steps: readonly Step[]): Expression[] => steps.flatMap(stepPieces);

/**
 * The outcomes a walk's steps read, added to: its pieces', the tests it decides', the sets' it
 * runs.
 *
 * @param steps - The steps.
 * @param analysis - What the reads are worked out over.
 * @param named - The outcomes found, added to.
 */
const namedIn = (steps: readonly Step[], analysis: Analysis, named: Set<string>): void => {
  const read = (expression: Expression): void => {
    for (const outcome of readsOf(expression, analysis).outcomes) {
      named.add(outcome);
    }
  };
  for (const step of steps) {
    switch (step.kind) {
      case "choose": {
        for (const branch of step.branches) {
          if (branch.when !== undefined) {
            read(branch.when);
          }

          namedIn(branch.steps, analysis, named);
        }

        namedIn(step.otherwise, analysis, named);
        break;
      }
      case "look": {
        for (const piece of step.pieces) {
          read(piece);
        }

        break;
      }
      case "run": {
        read(step.rule.expression);
        break;
      }
    }
  }
};

/**
 * The fixed outcomes a walk needs, its steps found without any: those its steps read, and each
 * fixed outcome a set of one it needs reads, or a test guarding such a set (every test of the
 * branches up to the set's, and of the conditions it stands in), each node of the graph met once.
 *
 * @param steps - The walk's steps, no fixed outcome's set run.
 * @param analysis - What the reads are worked out over.
 * @param graph - The settled graph.
 * @returns The fixed outcomes.
 */
const neededBy = (
  steps: readonly Step[],
  analysis: Analysis,
  graph: Graph,
): ReadonlySet<string> => {
  const named = new Set<string>();
  namedIn(steps, analysis, named);
  const needed = new Set<string>();
  const met = new Set<Cell>();
  const pending: Cell[] = [];
  const meet = (cell: Cell): void => {
    if (!met.has(cell)) {
      met.add(cell);
      pending.push(cell);
    }
  };
  const need = (outcome: string): void => {
    const cell = graph.outcomes.get(outcome);
    if (cell !== undefined && isFixed(cell.reads)) {
      needed.add(outcome);
      meet(cell);
    }
  };
  for (const outcome of named) {
    need(outcome);
  }

  for (let cell = pending.pop(); cell !== undefined; cell = pending.pop()) {
    for (const outcome of cell.named) {
      need(outcome);
    }

    for (const guard of cell.guards) {
      meet(guard);
    }
  }

  return needed;
};

/**
 * What an item's response processing reads of each response on its own.
 */
export interface OwnReads {
  /**
   * Each response the rules read: its pieces, every branch's, or `opaque` where a read of it lies
   * in no piece. A response the rules never read is absent.
   */
  readonly pieces: ReadonlyMap<string, readonly Expression[] | "opaque">;
  /**
   * Each response the rules read: its walk, or `opaque`. A response the rules never read is absent.
   */
  readonly walks: ReadonlyMap<string, readonly Step[] | "opaque">;
}

/**
 * What each list of rules was found to read, by the list: a compiled item's response processing is
 * one list however many attempts are graded over it.
 */
const readsFound = new WeakMap<readonly ResponseRule[], OwnReads>();

/**
 * What an item's response processing reads of each response on its own: the outcomes kept of it,
 * its pieces and its walk, found once for a list of rules.
 *
 * @param rules - The item's response processing.
 * @returns What it reads.
 */
export const ownReadsOf = (rules: readonly ResponseRule[]): OwnReads => {
  const known = readsFound.get(rules);
  if (known !== undefined) {
    return known;
  }

  const graph = settledGraph(rules);
  const analysis: Analysis = {
    known: new WeakMap(),
    outcomes: new Map(
      [...graph.outcomes].map(([outcome, cell]): readonly [string, Reads] => [outcome, cell.reads]),
    ),
  };
  const escaping = new WeakMap<Condition<ResponseRule>, boolean>();
  const ruleEscapes = (rule: ResponseRule): boolean => {
    switch (rule.kind) {
      case "condition": {
        return escapes(rule);
      }
      case "exit-response": {
        return true;
      }
      case "lookup-outcome":
      case "set-outcome": {
        return keptReads(rule, analysis.outcomes) === undefined;
      }
    }
  };
  const escapesIn = (each: readonly ResponseRule[]): boolean => each.some(ruleEscapes);
  const escapes = (condition: Condition<ResponseRule>): boolean => {
    const held = escaping.get(condition);
    if (held !== undefined) {
      return held;
    }

    const escaped =
      condition.branches.some((branch) => escapesIn(branch.rules)) ||
      escapesIn(condition.otherwise);
    escaping.set(condition, escaped);

    return escaped;
  };
  const walkOf = (response: string): readonly Step[] | "opaque" => {
    const bare = stepsOf(rules, { analysis, escapes, needed: new Set(), response }, true);
    if (bare === undefined) {
      return "opaque";
    }

    const needed = neededBy(bare, analysis, graph);

    return needed.size === 0
      ? bare
      : (stepsOf(rules, { analysis, escapes, needed, response }, true) ?? "opaque");
  };
  const walks = new Map(
    [...graph.read].map((response): readonly [string, readonly Step[] | "opaque"] => [
      response,
      walkOf(response),
    ]),
  );
  const pieces = new Map(
    [...walks].map(([response, steps]): readonly [string, readonly Expression[] | "opaque"] => [
      response,
      steps === "opaque" ? "opaque" : piecesOfSteps(steps),
    ]),
  );
  const reads = { pieces, walks };
  readsFound.set(rules, reads);

  return reads;
};

/**
 * A value's members, in order: the one single, or a container's.
 *
 * @param value - A single or a container.
 * @returns Its members.
 */
const membersOf = (
  value: Exclude<Value, { readonly kind: "null" | "record" }>,
): readonly Single[] => (value.kind === "single" ? [value] : singlesOf(value));

/**
 * Whether two values are the same to every expression that reads them: both NULL, or of one
 * cardinality with the same members in the same order, each an identical single (`identicalSingle`:
 * a float's or a duration's −0 not its 0, a pair in its order, as an operator may read them). A
 * record is never held the same.
 *
 * @param left - One value.
 * @param right - The other.
 * @returns Whether they are.
 */
export const sameToEveryReader = (left: Value, right: Value): boolean => {
  if (left.kind === "null" || right.kind === "null") {
    return left.kind === right.kind;
  }

  if (left.kind === "record" || right.kind === "record" || left.kind !== right.kind) {
    return false;
  }

  const lefts = membersOf(left);
  const rights = membersOf(right);

  return (
    lefts.length === rights.length &&
    lefts.every((member, index) => {
      const other = rights[index];

      return other !== undefined && identicalSingle(member, other);
    })
  );
};

/**
 * One walk taken over an attempt's variables, from its start, each step over the variables the
 * steps before it left.
 */
export interface Walking {
  /**
   * An expression's value where the walk stands, or `undefined` where it fails, draws or waits on
   * an input.
   */
  readonly evaluate: (expression: Expression) => Value | undefined;
  /**
   * Run a set where the walk stands: whether it ran, false where it fails, draws or waits on an
   * input.
   */
  readonly run: (rule: Setting) => boolean;
}

/**
 * How a response's walk is taken over an attempt's variables.
 */
export interface Walker {
  /**
   * A walk from the attempt's starting variables with one response at a value.
   */
  readonly start: (identifier: string, value: Value) => Walking;
}

/**
 * Whether a value is the single boolean true, as a branch's test must be to run it (§5.114).
 *
 * @param value - The value.
 * @returns Whether it is.
 */
const isTrue = (value: Value): boolean =>
  value.kind === "single" && value.base === "boolean" && value.value;

/**
 * Take steps of a walk, each piece's value added in order.
 *
 * @param steps - The steps.
 * @param walking - The walk.
 * @param looks - The pieces' values, added to.
 * @returns Whether every step was taken, false where one fails.
 */
const walk = (steps: readonly Step[], walking: Walking, looks: Value[]): boolean =>
  steps.every((step) => walkStep(step, walking, looks));

/**
 * Take one step of a walk: read its pieces, run its set, or walk the branch its condition chooses,
 * each test decided in order, and every branch from the first it does not decide on, with the
 * else, where the walk cannot tell which runs.
 *
 * @param step - The step.
 * @param walking - The walk.
 * @param looks - The pieces' values, added to.
 * @returns Whether it was taken, false where it fails.
 */
const walkStep = (step: Step, walking: Walking, looks: Value[]): boolean => {
  switch (step.kind) {
    case "choose": {
      for (const [index, branch] of step.branches.entries()) {
        if (branch.when === undefined) {
          return (
            step.branches.slice(index).every((each) => walk(each.steps, walking, looks)) &&
            walk(step.otherwise, walking, looks)
          );
        }

        const test = walking.evaluate(branch.when);
        if (test === undefined) {
          return false;
        }

        if (isTrue(test)) {
          return walk(branch.steps, walking, looks);
        }
      }

      return walk(step.otherwise, walking, looks);
    }
    case "look": {
      return step.pieces.every((piece) => {
        const value = walking.evaluate(piece);
        if (value === undefined) {
          return false;
        }

        looks.push(value);

        return true;
      });
    }
    case "run": {
      return walking.run(step.rule);
    }
  }
};

/**
 * Whether every run of an item's processing ends alike over a response's value and its key,
 * whatever the other responses hold, every outcome the same but those kept of the response (SCORE
 * is never one): the response's walks over both give every piece the same, in order. True where
 * the rules never read the response; false where they read it outside a piece, or where either
 * walk fails. The key's walk is taken once, however many values are asked of it.
 *
 * @param reads - What the rules read of each response on its own.
 * @param walker - How a walk is taken over the attempt's variables.
 * @returns For a response and its key, whether a value is alike to the key.
 */
export const alikeIn =
  (reads: OwnReads, walker: Walker) =>
  (identifier: string, key: Value): ((value: Value) => boolean) => {
    const steps = reads.walks.get(identifier);
    if (steps === undefined) {
      return () => true;
    }

    if (steps === "opaque") {
      return () => false;
    }

    const looksOf = (value: Value): readonly Value[] | undefined => {
      const looks: Value[] = [];

      return walk(steps, walker.start(identifier, value), looks) ? looks : undefined;
    };
    const keyed: { looks?: readonly Value[] | undefined; taken: boolean } = { taken: false };

    return (value) => {
      if (!keyed.taken) {
        keyed.looks = looksOf(key);
        keyed.taken = true;
      }

      const { looks } = keyed;
      const given = looksOf(value);

      return (
        looks !== undefined &&
        given !== undefined &&
        given.length === looks.length &&
        given.every((each, index) => {
          const other = looks[index];

          return other !== undefined && sameToEveryReader(each, other);
        })
      );
    };
  };
