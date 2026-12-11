/**
 * A run of processing as an operator sees it: the reads, the draw stream, the recorded answers and
 * the failures and demands it records. The evaluator makes one per processing run; an operator
 * reads its operands through {@link Run.evaluate}, in the order QTI evaluates them, so the draws a
 * run makes follow evaluation order (the stream's contract).
 *
 * @module
 */
import type { PatternRead } from "#processing/pattern.ts";
import type { Digest } from "#processing/graded.ts";
import type { Rubric } from "#processing/rubric.ts";
import type { Expression, ItemFilter, LiteralOr, VariableRef } from "#processing/ir.ts";
import { toFloat } from "#processing/numbers.ts";
import { single } from "#processing/value.ts";
import type { Value, ValueType } from "#processing/value.ts";

/**
 * Why a run failed: a stated limit reached, or a value no variable may hold. A failed run is never
 * a grade; the attempt it graded stays unprocessed (reading `engine-size-limit`, reading
 * `completion-status-values`).
 */
export type ProcessingFailure =
  | {
      readonly bound: "container-members" | "integer-bits";
      readonly kind: "computation-bound";
      readonly place: number;
    }
  | {
      readonly actual: ValueType;
      readonly expected: ValueType;
      readonly identifier: string;
      readonly kind: "set-type";
      readonly place: number;
    }
  | { readonly kind: "completion-status"; readonly place: number; readonly value: Value }
  | {
      /**
       * SCORE left the range its item declares, [0, SCORE's normal-maximum]: the item's scoring
       * reached a value its declaration says it never reaches, a defect of the content, never a
       * grade.
       */
      readonly kind: "score-bound";
      readonly maximum: number;
      readonly score: number;
    }
  | {
      /**
       * The digest of the completion's input, but its recorded answers.
       */
      readonly given: Digest;
      /**
       * A completion of a pending grade read another input than the pending grade did: the
       * digest of the input the pending grade read.
       */
      readonly kind: "completion-mismatch";
      readonly pending: Digest;
    };

/**
 * Where a recorded operator stands in its item, as a service that answers it reads it: the
 * operator's `definition` as written (an outside grader's URL, which its host fetches), the outcome
 * its parent sets (a `qti-set-outcome-value`'s or `qti-lookup-outcome-value`'s, the outcome a
 * grader's score is for), and the item's first declared response (the one a free-response grader
 * reads); each `undefined` where there is none.
 */
export interface OperatorSite {
  readonly definition: string | undefined;
  readonly outcome: string | undefined;
  readonly response: string | undefined;
}

/**
 * A recorded operator the run reached whose answer is not in: what the answer is asked for.
 */
export interface Demand {
  /**
   * The rubric version the answer judges against (`rubric-score`'s), whole: its text, the words
   * the shell asks the grader to judge by, and its criteria, each identifier and range the reply
   * must name, which its reply rule holds a reply to; so what the grader judges by is the
   * version's, never the item's rubric blocks, which only display it. The rest of the request is
   * the shell's: the response (`operands`), the item's question and passage, and the version's
   * model, which the ledger holds beside it by the same key. `undefined` for an operator that
   * grades against none (the item's SCORE declaration bounds its answer).
   */
  readonly rubric: Rubric | undefined;
  /**
   * The operator's name: its `definition` URI, or the generic name of an entry keyed by the URI's
   * SHA-256 or by its class, never an endpoint's URI.
   */
  readonly operator: string;
  readonly operands: readonly Value[];
  readonly place: number;
  /**
   * The type its answer must have, the operator's result type.
   */
  readonly result: ValueType;
  readonly site: OperatorSite;
}

/**
 * One response of a test's member, as outcome processing's item expressions read it.
 */
export interface MemberResponse {
  readonly correct: Value;
  readonly default: Value;
  readonly identifier: string;
  readonly value: Value;
}

/**
 * One outcome of a test's member, with the bounds it declares.
 */
export interface MemberOutcome {
  readonly identifier: string;
  readonly normalMaximum: number | undefined;
  readonly normalMinimum: number | undefined;
  readonly value: Value;
}

/**
 * One item session of a test, as the outcome-processing-only expressions read it (§2.11.2).
 */
export interface MemberState {
  readonly categories: readonly string[];
  /**
   * The built-in `completionStatus`: where its last attempt left it, `not_attempted` before one.
   */
  readonly completionStatus: Value;
  /**
   * The built-in `duration`, in seconds (reading `duration-variable-type`).
   */
  readonly duration: number;
  /**
   * The item ref's identifier.
   */
  readonly identifier: string;
  readonly numAttempts: bigint;
  /**
   * The occurrence of the item ref, 1 and up.
   */
  readonly occurrence: bigint;
  readonly outcomes: readonly MemberOutcome[];
  readonly presented: boolean;
  readonly responses: readonly MemberResponse[];
  /**
   * The identifiers of every section that holds the item ref, nested ones included.
   */
  readonly sections: readonly string[];
  readonly selected: boolean;
  /**
   * The item ref's weights by identifier.
   */
  readonly weights: ReadonlyMap<string, number>;
}

/**
 * A member's value of an item variable it names: an outcome's, a response's, or a built-in's
 * (`numAttempts`, `duration`, `completionStatus`, §2.2.2), one read for every reader of a member.
 *
 * @param member - The item session.
 * @param variable - The variable's identifier.
 * @returns Its value; `undefined` where the item names no such variable.
 */
export const memberVariableOf = (member: MemberState, variable: string): Value | undefined => {
  switch (variable) {
    case "completionStatus": {
      return member.completionStatus;
    }
    case "duration": {
      return single("float", member.duration);
    }
    case "numAttempts": {
      return single("integer", member.numAttempts);
    }
    default: {
      return (
        member.outcomes.find((held) => held.identifier === variable)?.value ??
        member.responses.find((held) => held.identifier === variable)?.value
      );
    }
  }
};

/**
 * What is in for a recorded operator's place: its answer, the value the run reads; or its decline,
 * where the shell has no reply left to wait for (every draw it asked declined), so the operator
 * gives NULL. A place with neither is not in, and the run demands its answer.
 */
export type Evaluation =
  | { readonly kind: "answered"; readonly value: Value }
  | { readonly kind: "declined" };

/**
 * A processing run, as an operator reads it.
 */
export interface Run {
  /**
   * The current value of a variable's correct response, NULL where it has none.
   */
  readonly correctOf: (variable: VariableRef) => Value;
  /**
   * Record that a recorded operator the run reached is declined at its place: it gives NULL, and
   * a run whose every recorded place is declined is unscored.
   */
  readonly decline: (place: number) => void;
  /**
   * The current default of a variable, NULL where it has none.
   */
  readonly defaultOf: (variable: VariableRef) => Value;
  /**
   * Record a recorded operator the run reached whose answer is not in. The run's result is then
   * Pending.
   */
  readonly demand: (demand: Demand) => void;
  /**
   * The stream's next draw, an unsigned 32-bit integer.
   */
  readonly draw: () => number;
  /**
   * Evaluate an operand. Operators evaluate their operands in document order, each once, but where
   * QTI re-evaluates one (`qti-repeat`'s passes).
   */
  readonly evaluate: (expression: Expression) => Value;
  /**
   * Record that the run failed. The first failure ends the run; the operator gives NULL meanwhile.
   */
  readonly fail: (failure: ProcessingFailure) => void;
  /**
   * The test's item sessions an item filter keeps, in the test's order. Only outcome processing
   * compiles an expression that reads them.
   */
  readonly members: (filter: ItemFilter) => readonly MemberState[];
  /**
   * The read of a pattern a variable holds at run time (`#processing/pattern.ts`), each distinct
   * text read once a run: a read is bounded, but a run that matches against one text many times
   * builds its matcher once.
   */
  readonly patternOf: (pattern: string) => PatternRead;
  /**
   * The variable's value: its current value, NULL of its declared type where the run holds none,
   * and for a member's integer or float read with a weight, the value times the weight, a float
   * (§7.47.2).
   */
  readonly read: (variable: VariableRef) => Value;
  /**
   * What is in for the recorded operator at a place, or `undefined` where nothing is.
   */
  readonly recorded: (place: number) => Evaluation | undefined;
}

/**
 * The most bits an integer a run computes may take (reading `engine-size-limit`).
 */
export const integerBitBound = 1_000_000;

/**
 * The most members a container a run computes may hold (reading `engine-size-limit`).
 */
export const containerMemberBound = 1_000_000;

/**
 * Hold a computed integer to {@link integerBitBound}: past it the run fails, `computation-bound`.
 *
 * @param run - The run.
 * @param place - The place of the expression that computed it.
 * @param integer - The integer.
 * @returns The integer, or `undefined` where the run failed.
 */
export const boundedInteger = (run: Run, place: number, integer: bigint): bigint | undefined => {
  const magnitude = integer < 0n ? -integer : integer;
  if (magnitude.toString(2).length <= integerBitBound) {
    return integer;
  }

  run.fail({ bound: "integer-bits", kind: "computation-bound", place });

  return undefined;
};

/**
 * Hold a computed container's size to {@link containerMemberBound}: past it the run fails,
 * `computation-bound`.
 *
 * @param run - The run.
 * @param place - The place of the expression that computed it.
 * @param size - The number of members.
 * @returns Whether the size is within the bound.
 */
export const withinContainerBound = (run: Run, place: number, size: number): boolean => {
  if (size <= containerMemberBound) {
    return true;
  }

  run.fail({ bound: "container-members", kind: "computation-bound", place });

  return false;
};

/**
 * The value an attribute that may name a variable holds at run time: its literal, or the variable's
 * single value of the literal's type (an integer for an integer attribute, a float or an integer
 * for a float one, a string for a string one); NULL or any other value is `undefined`.
 *
 * @param run - The run.
 * @param attribute - The attribute.
 * @returns The value.
 */
export const integerAttribute = (run: Run, attribute: LiteralOr<bigint>): bigint | undefined => {
  if (attribute.kind === "literal") {
    return attribute.value;
  }

  const value = run.read(attribute.variable);

  return value.kind === "single" && value.base === "integer" ? value.value : undefined;
};

/**
 * The value a float attribute that may name a variable holds at run time: its literal, or the
 * variable's single float, or its single integer as the nearest finite double (reading
 * `integer-unbounded`).
 *
 * @param run - The run.
 * @param attribute - The attribute.
 * @returns The value, or `undefined` for NULL or any other value.
 */
export const floatAttribute = (run: Run, attribute: LiteralOr<number>): number | undefined => {
  if (attribute.kind === "literal") {
    return attribute.value;
  }

  const value = run.read(attribute.variable);
  if (value.kind !== "single") {
    return undefined;
  }

  if (value.base === "float") {
    return value.value;
  }

  return value.base === "integer" ? toFloat(value.value) : undefined;
};

/**
 * The value a string attribute that may name a variable holds at run time: its literal, or the
 * variable's single string.
 *
 * @param run - The run.
 * @param attribute - The attribute.
 * @returns The value, or `undefined` for NULL or any other value.
 */
export const stringAttribute = (run: Run, attribute: LiteralOr<string>): string | undefined => {
  if (attribute.kind === "literal") {
    return attribute.value;
  }

  const value = run.read(attribute.variable);

  return value.kind === "single" && value.base === "string" ? value.value : undefined;
};
