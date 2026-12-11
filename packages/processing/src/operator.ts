/**
 * The interface every custom operator implements, and the registry entry it becomes.
 *
 * QTI 3.0.1 gives `qti-custom-operator` no semantics of its own: its `definition` URI names the
 * operator, and "an engine that does not know it gives NULL" (§5.37, reading `container-operands`).
 * This package knows exactly the operators `#processing/registry.ts` lists, each keyed by its
 * `definition` URI and never by redefining a QTI element; publication refuses any other (D10).
 *
 * Two kinds:
 *
 * - **inline**: a pure, total, synchronous function of its operands.
 * - **recorded**: an answer computed outside the evaluator (an AI rubric verdict) and handed in as
 *   input, read by the operator's place in the document. Where none is recorded the run records a
 *   demand and its result is Pending (D7, D8).
 *
 * An operand has one of two forms:
 *
 * - **expression**: computed at run time, of a declared type. QTI's NULL law covers it: a NULL
 *   expression operand gives NULL of the declared result type, and the function never sees one.
 * - **literal**: written in the spelling its declared cardinality has ({@link LiteralType}): a single
 *   as a `qti-base-value`, a multiple as a `qti-multiple` and an ordered as a `qti-ordered` of
 *   `qti-base-value`s, or any of them as a `qti-null`, and parsed when the document is compiled, by
 *   the module's own `parse`, which reads NULL as the module defines it (a NULL literal may mean
 *   the empty string or the empty set). A literal its `parse` refuses refuses the document at
 *   publication. The compiled program holds the parsed value, and the function is handed it
 *   (docs/spec-readings.md, `literal-operands`).
 *
 * A module is written against its typed operands ({@link InlineOperator}); {@link inlineOperator}
 * turns it into the uniform {@link CustomOperator} entry the registry lists, which the compiler
 * binds to an element's literals ({@link InlineEntry.bind}) and the evaluator calls.
 *
 * @module
 */
import { invariant } from "#processing/invariant.ts";
import type { Rubric } from "#processing/rubric.ts";
import type { Demand } from "#processing/run.ts";
import { nullOf, sameValueType, valueTypeOf } from "#processing/value.ts";
import type {
  BaseType,
  ContainerCardinality,
  ContainerOf,
  Null,
  Present,
  RecordValue,
  SingleOf,
  Value,
  ValueType,
} from "#processing/value.ts";

/**
 * The type an expression operand or a result is declared with: a cardinality and base type, a
 * record, a base type in any cardinality but a record's (`single-or-container`: a single, a
 * multiple or an ordered of it), or any present value.
 */
export type TypeSpec =
  | ValueType
  | { readonly base: BaseType; readonly cardinality: "single-or-container" }
  | { readonly cardinality: "any" };

/**
 * An operand computed at run time, of a declared type.
 */
export interface ExpressionOperand<T extends TypeSpec = TypeSpec> {
  readonly form: "expression";
  readonly name: string;
  readonly type: T;
}

/**
 * The type a literal operand is declared in: one a document can spell. A single is a
 * `qti-base-value`; a multiple or an ordered is a `qti-multiple` or a `qti-ordered` of
 * `qti-base-value`s (§2.11.3.8, §2.11.3.9). QTI writes no record as a constant expression, and a
 * file has no lexical form (`#processing/lexical.ts`), so neither is a literal's type.
 */
export interface LiteralType {
  readonly base: Exclude<BaseType, "file">;
  readonly cardinality: "single" | ContainerCardinality;
}

/**
 * An operand the document writes as a literal, parsed when the document is compiled.
 */
interface LiteralOperand<P = unknown> {
  readonly form: "literal";
  readonly name: string;
  /**
   * The literal's meaning: from the value written (NULL for a `qti-null`, or a value of `type`),
   * the parsed value the function is handed, or `undefined` where the document is to be refused.
   */
  readonly parse: (value: Value) => P | undefined;
  /**
   * The type the literal is written in, which fixes its spelling.
   */
  readonly type: LiteralType;
}

/**
 * One operand of a custom operator.
 */
export type OperandSpec = ExpressionOperand | LiteralOperand;

/**
 * The single of each base type of a union of them.
 */
type SingleFor<B> = B extends BaseType ? SingleOf<B> : never;

/**
 * The container of each base type and cardinality of unions of them.
 */
type ContainerFor<B, C> = B extends BaseType
  ? C extends ContainerCardinality
    ? ContainerOf<B, C>
    : never
  : never;

/**
 * The present value of a declared type.
 */
type PresentOf<S extends TypeSpec> = S extends {
  readonly base: infer B;
  readonly cardinality: "single";
}
  ? SingleFor<B>
  : S extends { readonly base: infer B; readonly cardinality: "single-or-container" }
    ? SingleFor<B> | ContainerFor<B, ContainerCardinality>
    : S extends { readonly base: infer B; readonly cardinality: infer C }
      ? ContainerFor<B, C>
      : S extends { readonly cardinality: "record" }
        ? RecordValue
        : Present;

/**
 * What the function is handed for an operand: a literal's parsed value, or an expression operand's
 * present value.
 */
type ArgumentOf<O extends OperandSpec> =
  O extends LiteralOperand<infer P>
    ? P
    : O extends ExpressionOperand<infer T>
      ? PresentOf<T>
      : never;

/**
 * The operands an inline operator's function is handed, in declared order.
 */
export type ArgumentsOf<Operands extends readonly OperandSpec[]> = {
  readonly [I in keyof Operands]: ArgumentOf<Operands[I]>;
};

/**
 * A result's declared type: a fixed type, or the type of one of its expression operands, by
 * position (a literal operand's parsed value is no value a result can follow).
 */
export type ResultSpec = ValueType | { readonly operand: number };

/**
 * The value an inline operator gives: present of its result's type, or NULL.
 */
export type ResultOf<R extends ResultSpec, Operands extends readonly OperandSpec[]> =
  | Null
  | (R extends { readonly operand: infer I extends number }
      ? Operands[I] extends ExpressionOperand<infer T>
        ? PresentOf<T>
        : never
      : R extends ValueType
        ? PresentOf<R>
        : never);

/**
 * The `definition` URI prefix of Alpha's operators (`tag:` URIs, RFC 4151).
 */
export const alphaDefinitionPrefix = "tag:superbuilders.school,2026:qti/custom-operator/";

/**
 * How a registry entry is found from what a `qti-custom-operator` writes: by its `definition` URI
 * itself (Alpha's own `tag:` operators); by the SHA-256 of that URI's UTF-8 bytes, in lowercase
 * hex, where the URI must not appear in this public repository (an external grader's endpoint),
 * with a generic name that every message, refusal and demand carries in the URI's place; or by its
 * `class`, for the three sub-classes TimeBack's items name by it alone (`#processing/registry.ts`
 * says why that is QTI 3.0.1's reading and how it leaves the definition-keyed entries whole).
 */
export type OperatorKey =
  | { readonly class: string; readonly kind: "class" }
  | { readonly definition: string; readonly kind: "uri" }
  | { readonly digest: string; readonly kind: "sha256"; readonly name: string };

/**
 * What a `qti-custom-operator` names its operator by: its `class` and its `definition`, each as
 * written, `undefined` where it writes none.
 */
export interface OperatorNames {
  readonly class: string | undefined;
  readonly definition: string | undefined;
}

/**
 * The name an entry's messages carry: its URI where it is keyed by one, else its generic name.
 *
 * @param key - The entry's key.
 * @returns Its name.
 */
export const keyName = (key: OperatorKey): string => {
  switch (key.kind) {
    case "class": {
      return key.class;
    }
    case "uri": {
      return key.definition;
    }
    case "sha256": {
      return key.name;
    }
  }
};

/**
 * A recorded operator's answer's type: a fixed type, or `target`, the type of the outcome the
 * operator's parent sets (a single float or a record), for a service whose answer its items set
 * into either (TimeBack's outside graders, whose reply is a score or a record of one as the outcome
 * it is for has it).
 */
export type RecordedResult = ValueType | "target";

/**
 * An inline operator as its module writes it: a pure, total function of its operands.
 */
export interface InlineOperator<
  Definition extends string,
  Operands extends readonly OperandSpec[],
  R extends ResultSpec,
> {
  /**
   * The function: synchronous, total, reading nothing but its operands and the module's own
   * constants.
   */
  readonly apply: (operands: ArgumentsOf<Operands>) => ResultOf<R, Operands>;
  readonly definition: Definition;
  readonly operands: Operands;
  readonly result: R;
}

/**
 * A recorded operator's essay operand: the operand at a position, whose every response read must
 * be bound to a `qti-extended-text-interaction` of its item, or none, for an operator written with
 * no operands. Closed, so each operator's choice is made where it is declared.
 */
export type EssayOperand =
  | { readonly at: number; readonly kind: "operand" }
  | { readonly kind: "none" };

/**
 * The zero-checks a grader replies, beside those its operator computes with no request
 * (`rubric-score`'s blank and repeat): the student refused the task or did not try it, an unfilled
 * template placeholder among the non-attempts (`refusal`); typed the passage back beyond a short
 * quotation used as evidence (`copied`); edited a sentence other than the one the question gives
 * (`wrong-sentence`); or answered beside the task asked, off its topic, a joke, missing the
 * question, or a sentence of the wrong type (`off-prompt`). Each scores 0; a later check appends.
 */
export const graderChecks = ["refusal", "copied", "wrong-sentence", "off-prompt"] as const;

/**
 * A zero-check a grader replies.
 */
export type GraderCheck = (typeof graderChecks)[number];

/**
 * One criterion's level in a grader's reply: the criterion's identifier and the level it judged.
 */
export interface CriterionLevel {
  readonly criterion: string;
  readonly level: number;
}

/**
 * A grader's reply to a recorded operator's demand as its host records it, with the feedback it
 * wrote, empty where it wrote none: a score (an outside grader's); a level for each criterion it
 * judged (`rubric-score`'s); or a zero-check it found failed, which scores 0 (`rubric-score`'s).
 * Which kinds an operator takes is its reply rule's: any other is a decline.
 */
export type RecordedReply =
  | { readonly feedback: string; readonly kind: "score"; readonly score: number }
  | {
      readonly feedback: string;
      readonly kind: "levels";
      readonly levels: readonly CriterionLevel[];
    }
  | { readonly check: GraderCheck; readonly feedback: string; readonly kind: "zero-check" };

/**
 * Why a reply is a decline, each a fact of the reply its host can report: a score that is no finite
 * number, or one outside the range its operator takes (a criterion's level among them); levels
 * that are not its application's criteria, each once (`criteria`); or a reply of a kind its
 * operator does not take (`kind`).
 */
export type DeclineReason = "criteria" | "kind" | "not-finite" | "out-of-range";

/**
 * What a grader's reply is to a recorded operator: the value its place takes, which the run reads;
 * or a decline, which is no input, so the demand keeps waiting.
 */
export type RecordedAnswer =
  | { readonly kind: "decline"; readonly reason: DeclineReason }
  | { readonly kind: "reply"; readonly value: Value };

/**
 * What a recorded operator's operands settle alone: the value its place takes, with no request, or
 * that only its grader can answer.
 */
export type Settled =
  | { readonly kind: "ask" }
  | { readonly kind: "settled"; readonly value: Value };

/**
 * A recorded operator's settling rule, given each operand's value, a literal's as written, and the
 * rubric version its call is compiled against, where it grades against one.
 */
export type Settle = (operands: readonly Value[], rubric: Rubric | undefined) => Settled;

/**
 * The positions of a recorded operator's literal operands that name a rubric version: its family's
 * and its version's.
 */
export interface RubricOperands {
  readonly family: number;
  readonly version: number;
}

/**
 * What an operator whose every answer is its grader's settles: nothing.
 */
export const asked: Settled = { kind: "ask" };

/**
 * A recorded operator's reply rule: a grader's reply to one of its demands as the value its place
 * takes, of the demand's result type, or the decline it is. The demand carries all the rule reads
 * beside the reply: the operator's name, the most its answer may score and its answer's type.
 */
export type ReplyRule = (demand: Demand, reply: RecordedReply) => RecordedAnswer;

/**
 * A recorded operator as its module writes it: its operands and result type, which operand is the
 * most its answer may score, and how a grader's reply becomes the value its place takes. A literal
 * operand is checked by its `parse` at publication, as an inline operator's is, and its value as
 * written is carried into the demand.
 */
export interface RecordedOperator<
  Key extends OperatorKey,
  Operands extends readonly OperandSpec[],
  R extends RecordedResult,
> {
  /**
   * Which operand is the essay it grades, a decision each operator states (METIS-CARRY's G40): an
   * operand whose every response read must be bound to a `qti-extended-text-interaction` of its
   * item, or none, for an operator written with no operands (an outside grader's).
   */
  readonly essay: EssayOperand;
  /**
   * Whether the operator hands its item's every attempt off to the service that answers it: its
   * presence anywhere in an item, reached or not, makes each attempt pending on it before any rule
   * runs (TimeBack's AsyncScore); false for an operator whose answer is asked where it is reached.
   */
  readonly handoff: boolean;
  readonly key: Key;
  readonly operands: Operands;
  /**
   * A grader's reply as the value its place takes, or the decline it is: one home for the
   * operator's reply rule, which every host's recorded reply goes through.
   */
  readonly reply: ReplyRule;
  readonly result: R;
  /**
   * The positions of the literals naming the rubric version it grades against (`rubric-score`'s
   * family and version), which the compile resolves and refuses where it holds none, or
   * `undefined` for an operator that grades against none (an outside grader's: the item's own SCORE
   * declaration bounds its score).
   */
  readonly rubric: RubricOperands | undefined;
  /**
   * The value its place takes from its operands alone, with no request, before the NULL law reads
   * them (`rubric-score`'s zero-checks it computes: a blank essay, NULL among them, or the given
   * sentence typed back), or {@link asked} where only its grader can answer. Given each operand's
   * value, a literal's as written.
   */
  readonly settle: Settle;
}

/**
 * An inline operator bound to one element's literals: what the compiled program holds.
 */
export interface BoundOperator {
  /**
   * The operator applied to its expression operands' values, in order: NULL of the declared result
   * type where one is NULL, or is not of its declared type (a value only a dynamic expression,
   * `qti-null` or a record field, can give), else the function's result, a NULL result of the
   * declared type.
   */
  readonly evaluate: (operands: readonly Value[]) => Value;
}

/**
 * An inline operator's registry entry.
 */
export interface InlineEntry<Key extends OperatorKey = OperatorKey> {
  /**
   * Bind the operator to an element's operands as written: at each literal position the value
   * written there, at each expression position `undefined`. It gives `undefined` where a literal's
   * `parse` refuses its value, or where an operand stands in the wrong form, and publication then
   * refuses the document.
   */
  readonly bind: (written: readonly (Value | undefined)[]) => BoundOperator | undefined;
  readonly key: Key;
  readonly kind: "inline";
  /**
   * What its messages call it ({@link keyName}).
   */
  readonly name: string;
  readonly operands: readonly OperandSpec[];
  readonly result: ResultSpec;
}

/**
 * A recorded operator's registry entry: its declaration, since its answer is an input.
 */
export interface RecordedEntry<Key extends OperatorKey = OperatorKey> {
  /**
   * Whether an element's operands as written suit the operator: at each literal position a value
   * its `parse` takes, at each expression position `undefined`. Publication refuses a document
   * where they do not.
   */
  readonly admits: (written: readonly (Value | undefined)[]) => boolean;
  readonly essay: EssayOperand;
  readonly handoff: boolean;
  readonly key: Key;
  readonly kind: "recorded";
  /**
   * What its messages call it ({@link keyName}).
   */
  readonly name: string;
  readonly operands: readonly OperandSpec[];
  /**
   * A grader's reply as the value its place takes, or its decline.
   */
  readonly reply: ReplyRule;
  readonly result: RecordedResult;
  /**
   * The positions of the literals naming the rubric version it grades against, if any.
   */
  readonly rubric: RubricOperands | undefined;
  /**
   * The value its place takes from its operands alone, or {@link asked} where its grader answers.
   */
  readonly settle: Settle;
}

/**
 * A registry entry: a custom operator of any kind.
 */
export type CustomOperator<Key extends OperatorKey = OperatorKey> =
  | InlineEntry<Key>
  | RecordedEntry<Key>;

/**
 * Whether a value is present and of a declared type.
 *
 * @param value - The value.
 * @param type - The declared type.
 * @returns Whether it is.
 */
export const conforms = (value: Value, type: TypeSpec): value is Present => {
  if (value.kind === "null") {
    return false;
  }

  switch (type.cardinality) {
    case "any": {
      return true;
    }
    case "single-or-container": {
      return value.kind !== "record" && value.base === type.base;
    }
    case "multiple":
    case "ordered":
    case "record":
    case "single": {
      return sameValueType(valueTypeOf(value), type);
    }
  }
};

/**
 * Whether arguments are the tuple an operator's function takes: one a position, and at each
 * expression position the present value that conformed there, in order; each literal position holds
 * the value its `parse` gave, which {@link inlineOperator}'s binding put there and nothing else can.
 *
 * @param operands - The declared operands.
 * @param handed - The arguments.
 * @param presents - The expression operands' present values, in order.
 * @returns Whether they are.
 */
const areArguments = <Operands extends readonly OperandSpec[]>(
  operands: Operands,
  handed: readonly unknown[],
  presents: readonly Present[],
): handed is ArgumentsOf<Operands> => {
  let next = 0;

  return (
    handed.length === operands.length &&
    operands.every((operand, index) => {
      if (operand.form === "literal") {
        return true;
      }

      const present = presents[next];
      next += 1;

      return present !== undefined && handed[index] === present;
    })
  );
};

/**
 * The NULL an operator gives: of its declared result type, or of the type of the expression operand
 * its result follows, as that operand's value has it.
 *
 * @param result - The declared result.
 * @param operands - The declared operands.
 * @param values - The expression operands' values, in order.
 * @returns The NULL.
 */
const nullResult = (
  result: ResultSpec,
  operands: readonly OperandSpec[],
  values: readonly Value[],
): Null => {
  if (!("operand" in result)) {
    return nullOf(result);
  }

  const position = operands
    .slice(0, result.operand)
    .filter((operand) => operand.form === "expression").length;
  const followed = values[position];
  invariant(followed !== undefined, "a result follows an expression operand the operator declares");

  return nullOf(valueTypeOf(followed));
};

/**
 * A literal position's parse, or an expression position's mark, as {@link InlineEntry.bind} reads
 * an element's operands.
 */
type Parsed =
  | { readonly kind: "expression" }
  | { readonly kind: "literal"; readonly meaning: unknown }
  | { readonly kind: "refused" };

/**
 * Make an inline operator's registry entry under a key, checking its function against its declared
 * operands and result: {@link inlineOperator}'s, for an operator keyed otherwise than by its URI.
 *
 * @param operator - The operator, as its module writes it, but its definition.
 * @param key - Its key.
 * @returns Its entry.
 */
export const inlineEntry = <
  const Key extends OperatorKey,
  const Operands extends readonly OperandSpec[],
  const R extends ResultSpec,
>(
  operator: Omit<InlineOperator<string, Operands, R>, "definition">,
  key: Key,
): InlineEntry<Key> => ({
  bind: (written) => {
    if (written.length !== operator.operands.length) {
      return;
    }

    const parsed = operator.operands.map((operand, index): Parsed => {
      const value = written[index];
      if (operand.form === "expression") {
        return value === undefined ? { kind: "expression" } : { kind: "refused" };
      }

      const meaning = value === undefined ? undefined : operand.parse(value);

      return meaning === undefined ? { kind: "refused" } : { kind: "literal", meaning };
    });
    if (parsed.some((each) => each.kind === "refused")) {
      return;
    }

    return {
      evaluate: (values) => {
        const handed: unknown[] = [];
        const presents: Present[] = [];
        for (const [index, slot] of parsed.entries()) {
          if (slot.kind === "literal") {
            handed.push(slot.meaning);
          } else {
            const value = values[presents.length];
            const operand = operator.operands[index];
            invariant(
              value !== undefined && operand !== undefined,
              "an expression operand has its value",
            );
            if (!conforms(value, operand.type)) {
              return nullResult(operator.result, operator.operands, values);
            }

            handed.push(value);
            presents.push(value);
          }
        }

        invariant(
          areArguments(operator.operands, handed, presents),
          "the arguments are the declared tuple",
        );

        const value = operator.apply(handed);

        return value.kind === "null"
          ? nullResult(operator.result, operator.operands, values)
          : value;
      },
    };
  },
  key,
  kind: "inline",
  name: keyName(key),
  operands: operator.operands,
  result: operator.result,
});

/**
 * Make an inline operator's registry entry, checking its function against its declared operands
 * and result.
 *
 * @param operator - The operator, as its module writes it.
 * @returns Its entry.
 */
export const inlineOperator = <
  const Definition extends string,
  const Operands extends readonly OperandSpec[],
  const R extends ResultSpec,
>(
  operator: InlineOperator<Definition, Operands, R>,
): InlineEntry<{ readonly definition: Definition; readonly kind: "uri" }> =>
  inlineEntry(operator, { definition: operator.definition, kind: "uri" });

/**
 * Make a recorded operator's registry entry.
 *
 * @param operator - The operator, as its module writes it.
 * @returns Its entry.
 */
export const recordedOperator = <
  const Key extends OperatorKey,
  const Operands extends readonly OperandSpec[],
  const R extends RecordedResult,
>(
  operator: RecordedOperator<Key, Operands, R>,
): RecordedEntry<Key> => ({
  admits: (written) =>
    written.length === operator.operands.length &&
    operator.operands.every((operand, index) => {
      const value = written[index];
      if (operand.form === "expression") {
        return value === undefined;
      }

      return value !== undefined && operand.parse(value) !== undefined;
    }),
  essay: operator.essay,
  handoff: operator.handoff,
  key: operator.key,
  kind: "recorded",
  name: keyName(operator.key),
  operands: operator.operands,
  reply: operator.reply,
  result: operator.result,
  rubric: operator.rubric,
  settle: operator.settle,
});
