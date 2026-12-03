/**
 * A test's declared outcomes, as a host reports a sitting's: each outcome the test declares, in
 * document order, with who it is intended for, its label and its normal range, so a host shows
 * exactly the outcomes whose views hold its reader's audience, labelled by their interpretation,
 * and reads no outcome by a fixed name. "Systems may exclude outcomes from result reports on the
 * basis of their declared view if appropriate" (QTI 3.0.1 §4.5.4); a declaration that writes no
 * view "is treated as relevant to all views", so it holds every view here and a host applies no
 * rule of its own.
 *
 * Each outcome also says what it is over: one test part, or the whole test. That is a fact of its
 * processing, read where it is compiled: an outcome is over a part when every item-subset filter it
 * depends on (`qti-number-correct`'s `section-identifier` and the other seven expressions' that
 * select items, §7.39) names a section of that one part. It depends on the filters of the
 * expressions that set it and of every condition that decides whether a setting of it runs (each
 * branch's up to the one it stands in, every branch's for the else, at every depth, and those that
 * decide whether an earlier `qti-exit-test` ends the processing first), and, through each test
 * variable those read, on that variable's. An outcome that depends on no section, on a filter that
 * names none, or on sections of several parts is over the test (reading `outcome-part`).
 *
 * @module
 */
import type { Expression, ItemFilter, VariableRef } from "#processing/ir.ts";
import type { CompiledTest, OutcomeRule, View } from "#processing/program.ts";
import type { ValueType } from "#processing/value.ts";

/**
 * What an outcome is over: one test part, by its identifier, or the whole test.
 */
export type Over = { readonly part: string } | "test";

/**
 * One declared test outcome.
 *
 * - `views`: its `view`, every view where it writes none (§4.5.4).
 * - `interpretation`: its `interpretation`, "a human interpretation of the variable's value"
 *   (§4.5.5), none where it writes none.
 * - `normalMinimum`, `normalMaximum`: its `normal-minimum` and `normal-maximum` (§4.5.8, §4.5.7),
 *   none where it writes none.
 * - `over`: the test part it is over, or the test (the module's rule).
 */
export interface DeclaredOutcome {
  readonly identifier: string;
  readonly interpretation: string | undefined;
  readonly normalMaximum: number | undefined;
  readonly normalMinimum: number | undefined;
  readonly over: Over;
  readonly type: ValueType;
  readonly views: readonly View[];
}

/**
 * What an expression depends on directly: the item filters it and its operands select by, and the
 * test's own variables they read.
 */
interface Reads {
  readonly filters: readonly ItemFilter[];
  readonly variables: readonly string[];
}

/**
 * Whether a value is a variable reference ({@link VariableRef}).
 *
 * @param value - The value.
 * @returns Whether it is.
 */
const isReference = (value: unknown): value is VariableRef =>
  typeof value === "object" &&
  value !== null &&
  "scope" in value &&
  (value.scope === "own" || value.scope === "member") &&
  "role" in value;

/**
 * The test's own variables an attribute of an expression names, at any depth of its arrays and
 * plain objects: a reference, a literal-or-variable (`LiteralOr`) that is a variable, a tuple of
 * them, or one inside any record an attribute holds. A map, a class's object or a function is no
 * attribute's record and names none.
 *
 * @param value - The attribute's value.
 * @returns The variables' identifiers.
 */
const namedBy = (value: unknown): readonly string[] => {
  if (Array.isArray(value)) {
    return value.flatMap((each: unknown) => namedBy(each));
  }

  if (isReference(value)) {
    return value.scope === "own" ? [value.identifier] : [];
  }

  if (typeof value !== "object" || value === null) {
    return [];
  }

  const prototype: unknown = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null
    ? Object.values(value).flatMap((each: unknown) => namedBy(each))
    : [];
};

/**
 * What an expression depends on directly, its operands' included: every attribute of every node is
 * read, so no kind's filter or variable is passed over.
 *
 * @param expression - The expression.
 * @returns Its reads.
 */
const readsOf = (expression: Expression): Reads => {
  const below = expression.operands.map((operand: Expression) => readsOf(operand));
  const attributes = Object.entries(expression).filter(([name]) => name !== "operands");

  return {
    filters: [
      ...("filter" in expression ? [expression.filter] : []),
      ...below.flatMap((reads) => reads.filters),
    ],
    variables: [
      ...attributes.flatMap(([, value]) => namedBy(value)),
      ...below.flatMap((reads) => reads.variables),
    ],
  };
};

/**
 * A walk of outcome processing: each setting of an outcome with the expressions that decide it, and
 * the conditions that decide whether the walk's rules exit the test.
 */
interface Walked {
  readonly exits: ReadonlySet<Expression>;
  readonly settings: readonly (readonly [string, readonly Expression[]])[];
}

/**
 * Each setting of an outcome, with what decides it: the expression that sets it, and every
 * condition that decides whether the setting runs. Those are the `when` of each branch up to and
 * including its own (an earlier branch that holds runs instead; the else stands under them all),
 * at every depth, and those that decide whether an earlier `qti-exit-test` ends the processing
 * before it.
 *
 * @param rules - The rules, in order.
 * @param under - What decides whether they run.
 * @returns The settings, and what decides the exits among the rules.
 */
const walkOf = (rules: readonly OutcomeRule[], under: ReadonlySet<Expression>): Walked => {
  const settings: (readonly [string, readonly Expression[]])[] = [];
  const exits = new Set<Expression>();
  const deciding = new Set(under);
  for (const rule of rules) {
    if (rule.kind === "condition") {
      const whens = rule.branches.map((branch) => branch.when);
      const walks = [
        ...rule.branches.map((branch, at) =>
          walkOf(branch.rules, new Set([...deciding, ...whens.slice(0, at + 1)])),
        ),
        walkOf(rule.otherwise, new Set([...deciding, ...whens])),
      ];
      for (const walked of walks) {
        for (const setting of walked.settings) {
          settings.push(setting);
        }

        for (const condition of walked.exits) {
          exits.add(condition);
          deciding.add(condition);
        }
      }
    } else if (rule.kind === "exit-test") {
      for (const condition of deciding) {
        exits.add(condition);
      }
    } else {
      settings.push([
        rule.target.scope === "own" ? rule.target.identifier : rule.target.variable,
        [rule.expression, ...deciding],
      ]);
    }
  }

  return { exits, settings };
};

/**
 * What each of a test's outcomes is over (the module's rule). Each outcome's direct reads are found
 * once; the parts its filters name ("" for a filter over the whole test, or over a section no part
 * holds) then flow along its reads of other outcomes until none grows, so an outcome is visited a
 * bounded number of times however its reads are shared or cycle.
 *
 * @param test - The test.
 * @returns Each set outcome's {@link Over}; an outcome no rule sets depends on nothing, so is over
 *   the test.
 */
const oversOf = (test: CompiledTest): ReadonlyMap<string, Over> => {
  const parts = new Map<string, Set<string>>();
  const reads = new Map<string, Set<string>>();
  for (const [outcome, expressions] of walkOf(test.outcomeProcessing, new Set()).settings) {
    const own = parts.get(outcome) ?? new Set<string>();
    const read = reads.get(outcome) ?? new Set<string>();
    for (const found of expressions.map(readsOf)) {
      for (const filter of found.filters) {
        own.add(filter.section === undefined ? "" : (test.sectionParts.get(filter.section) ?? ""));
      }

      for (const variable of found.variables) {
        read.add(variable);
      }
    }

    parts.set(outcome, own);
    reads.set(outcome, read);
  }

  for (let grown = true; grown;) {
    grown = false;
    for (const [outcome, read] of reads) {
      const own = parts.get(outcome) ?? new Set<string>();
      for (const part of [...read].flatMap((variable) => [...(parts.get(variable) ?? [])])) {
        if (!own.has(part)) {
          own.add(part);
          grown = true;
        }
      }
    }
  }

  return new Map(
    [...parts].map(([outcome, own]): readonly [string, Over] => {
      const [part] = own;

      return [outcome, own.size === 1 && part !== undefined && part !== "" ? { part } : "test"];
    }),
  );
};

/**
 * Every outcome a test declares, in document order; the built-in `duration` is none of them. A
 * sitting's values are its grade's (`SittingGrade`'s `test`) or its host's stored copies of them,
 * by the same identifiers.
 *
 * @param test - The sitting's test.
 * @returns Its declared outcomes.
 */
export const declaredOutcomes = (test: CompiledTest): readonly DeclaredOutcome[] => {
  const overs = oversOf(test);

  return [...test.declarations.values()].flatMap((declaration) =>
    declaration.role === "outcome"
      ? [
          {
            identifier: declaration.identifier,
            interpretation: declaration.interpretation,
            normalMaximum: declaration.normalMaximum,
            normalMinimum: declaration.normalMinimum,
            over: overs.get(declaration.identifier) ?? "test",
            type: declaration.type,
            views: declaration.views,
          },
        ]
      : [],
  );
};
