/**
 * An item session's processing: its take (template processing at the session's start) and each
 * attempt (response processing on the responses submitted), as QTI defines the session's variables
 * around them.
 *
 * - **At the take** (§5.156, IM 2.2.2): template variables start at their defaults (a test's template
 *   default before that, §5.152), template processing sets them and may set correct responses and
 *   defaults, drawing under `served␟template␟<identifier>`.
 * - **At an attempt**: `numAttempts` is one more (§2.2.2.3), but for an attempt ended through an End
 *   Attempt that does not count one (reading `end-attempt-count`); responses take the values
 *   submitted, a response submitted without one its default (a default submission); outcomes start
 *   at their defaults, else a single numeric one at 0 (reading `numeric-outcome-default`), or, in
 *   an adaptive item after its first attempt, where its last processed attempt left them (§5.7);
 *   `completionStatus` is `unknown` at the first attempt and where the last attempt left it after;
 *   response processing draws under `served␟response␟<numAttempts>`.
 *
 * @module
 */
import { creditOf, marksOf } from "#processing/credit.ts";
import { endOf, exceeds } from "#processing/least-real.ts";
import type { Rational } from "#processing/least-real.ts";
import type { Credit, Mark } from "#processing/credit.ts";
import { runProcessing, runTemplateProcessing, steppedOver } from "#processing/engine.ts";
import type { Variables } from "#processing/engine.ts";
import type { ExpressionKind } from "#processing/ir.ts";
import type { OperatorTable } from "#processing/operators/operator.ts";
import type { Instant } from "#processing/graded.ts";
import { invariant } from "#processing/invariant.ts";
import { alikeIn, ownReadsOf } from "#processing/own-reads.ts";
import type { Walker } from "#processing/own-reads.ts";
import { partsOf } from "#processing/parts.ts";
import type { Earning, Parts } from "#processing/parts.ts";
import { correctOrDeclared, declaredAs, orDeclared } from "#processing/program.ts";
import type { CompiledItem, Declaration, OutcomeDeclaration } from "#processing/program.ts";
import type { Demand, Evaluation, ProcessingFailure } from "#processing/run.ts";
import { drawStream, responseLabel, templateLabel } from "#processing/stream.ts";
import type { Seed } from "#processing/stream.ts";
import { nullOf, single, textValue } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";

/**
 * What template processing set at an item session's take: its template values, and the correct
 * responses and defaults it set, by identifier.
 */
export interface Take {
  readonly correct: ReadonlyMap<string, Value>;
  readonly defaults: ReadonlyMap<string, Value>;
  readonly templates: ReadonlyMap<string, Value>;
}

/**
 * A run that failed: a stated limit reached, or a value no variable may hold. Never a grade.
 */
export interface Failed {
  readonly failure: ProcessingFailure;
  readonly kind: "failed";
}

/**
 * The value an outcome starts an attempt at, where no earlier attempt carries one.
 *
 * @param declaration - The outcome's declaration.
 * @param defaults - The defaults template processing set.
 * @returns Its starting value: its default, else for a single integer or float outcome 0 (reading
 *   `numeric-outcome-default`), else NULL.
 */
export const startOf = (
  declaration: OutcomeDeclaration,
  defaults: ReadonlyMap<string, Value>,
): Value => {
  const declared = orDeclared(defaults, declaration);
  if (declared.kind !== "null") {
    return declared;
  }

  const { type } = declaration;
  if (type.cardinality === "single" && type.base === "integer") {
    return single("integer", 0n);
  }

  return type.cardinality === "single" && type.base === "float" ? single("float", 0) : declared;
};

/**
 * The values in force between an item session's attempts, which admission's gates read (§5.148,
 * the SQL grader's `start_of`): each outcome where the session's last processed attempt left it,
 * else at its start; each template variable at its take's value, else its default. Before the
 * first attempt of a session with no take yet (an item's key, judged at compile), every outcome
 * starts and every template variable stands at its default.
 *
 * @param item - The item.
 * @param prior - The processed attempt the session follows, or none.
 * @param take - What its template processing set.
 * @returns The values, by identifier.
 */
export const valuesInForce = (
  item: CompiledItem,
  prior: Prior,
  take: Take,
): ReadonlyMap<string, Value> =>
  new Map([
    ...declaredAs(item.declarations, "template").map(
      (declaration) => [declaration.identifier, orDeclared(take.templates, declaration)] as const,
    ),
    ...declaredAs(item.declarations, "outcome").map(
      (declaration) =>
        [
          declaration.identifier,
          (prior.kind === "processed" ? prior.outcomes.get(declaration.identifier) : undefined) ??
            startOf(declaration, take.defaults),
        ] as const,
    ),
  ]);

/**
 * Run an item's template processing at its take.
 *
 * @param table - The standard operators.
 * @param item - The item.
 * @param seed - The item's processing seed.
 * @param templateDefaults - The test's template defaults for the item, by template identifier.
 * @param context - The context variables' values, by identifier.
 * @returns What it set, or the failure.
 */
export const takeWith = <K extends ExpressionKind>(
  table: OperatorTable<K>,
  item: CompiledItem,
  seed: Seed,
  templateDefaults: ReadonlyMap<string, Value>,
  context: ReadonlyMap<string, Value>,
): Failed | Take => {
  const values = new Map<string, Value>([
    ...declaredAs(item.declarations, "template").map(
      (declaration) => [declaration.identifier, orDeclared(templateDefaults, declaration)] as const,
    ),
    ...declaredAs(item.declarations, "context").map(
      (declaration) => [declaration.identifier, orDeclared(context, declaration)] as const,
    ),
  ]);

  const ran = runTemplateProcessing(table, item.templateProcessing, {
    declarations: item.declarations,
    draw: drawStream(seed, templateLabel(item.identifier)),
    members: [],
    recorded: new Map(),
    variables: { correct: new Map(), defaults: new Map(), values },
  });
  if (ran.kind === "failed") {
    return ran;
  }

  const templates = new Map(
    declaredAs(item.declarations, "template").map(
      (declaration) =>
        [declaration.identifier, orDeclared(ran.variables.values, declaration)] as const,
    ),
  );

  return { correct: ran.variables.correct, defaults: ran.variables.defaults, templates };
};

/**
 * The processed attempt an attempt follows, or none.
 */
export type Prior =
  | { readonly kind: "none" }
  | {
      readonly at: Instant;
      readonly kind: "processed";
      readonly outcomes: ReadonlyMap<string, Value>;
    };

/**
 * One attempt of an item session.
 */
export interface Attempt {
  readonly context: ReadonlyMap<string, Value>;
  /**
   * The item's duration at the attempt, in seconds (reading `duration-variable-type`).
   */
  readonly duration: number;
  /**
   * What is in for the recorded operators, by place: each answer, or its decline.
   */
  readonly evaluations: ReadonlyMap<number, Evaluation>;
  readonly item: CompiledItem;
  /**
   * The session's attempts before this one.
   */
  readonly numAttempts: bigint;
  readonly prior: Prior;
  /**
   * The responses submitted, by identifier; one not submitted takes its default.
   */
  readonly responses: ReadonlyMap<string, Value>;
  readonly seed: Seed;
  readonly take: Take;
}

/**
 * A processed attempt's result.
 */
export type ItemResult =
  | {
      readonly completionStatus: Value;
      readonly credit: Credit | undefined;
      readonly kind: "done";
      /**
       * Each response's marks, by identifier.
       */
      readonly marks: ReadonlyMap<string, readonly Mark[]>;
      readonly numAttempts: bigint;
      /**
       * Every outcome's value, by identifier.
       */
      readonly outcomes: ReadonlyMap<string, Value>;
      /**
       * Each response's part, right or not by the item's own processing (`#processing/parts.ts`),
       * or unjudged.
       */
      readonly parts: Parts;
    }
  | { readonly demands: readonly Demand[]; readonly kind: "pending"; readonly numAttempts: bigint }
  | {
      /**
       * `completed`: the attempt is over, with nothing left to wait for.
       */
      readonly completionStatus: Value;
      /**
       * The recorded places it reached, every one declined.
       */
      readonly declined: readonly number[];
      readonly kind: "unscored";
      readonly marks: ReadonlyMap<string, readonly Mark[]>;
      readonly numAttempts: bigint;
      /**
       * Every outcome NULL, never a default or 0, since any may derive from the score that never
       * came; `completionStatus` alone `completed`.
       */
      readonly outcomes: ReadonlyMap<string, Value>;
    };

/**
 * The values an attempt's response processing starts from.
 *
 * @param attempt - The attempt.
 * @param numAttempts - The attempt's `numAttempts`.
 * @returns The variables.
 */
const startingVariables = (attempt: Attempt, numAttempts: bigint): Variables => {
  const { item, prior, take } = attempt;
  const values = new Map<string, Value>();
  for (const declaration of item.declarations.values()) {
    const { identifier } = declaration;
    switch (declaration.role) {
      case "response": {
        const response = attempt.responses.get(identifier);
        invariant(response !== undefined, "an attempt's responses name every declared response");
        values.set(identifier, response);
        break;
      }
      case "outcome": {
        const carried =
          item.adaptive && prior.kind === "processed" ? prior.outcomes.get(identifier) : undefined;
        values.set(identifier, carried ?? startOf(declaration, take.defaults));
        break;
      }
      case "template": {
        values.set(identifier, orDeclared(take.templates, declaration));
        break;
      }
      case "context": {
        values.set(identifier, orDeclared(attempt.context, declaration));
        break;
      }
      case "built-in":
      case "completion-status": {
        break;
      }
    }
  }

  const status =
    prior.kind === "processed" && attempt.numAttempts > 0n
      ? prior.outcomes.get("completionStatus")
      : undefined;
  values.set("numAttempts", single("integer", numAttempts));
  values.set("duration", single("float", attempt.duration));
  values.set("completionStatus", status ?? textValue("identifier", "unknown"));

  return { correct: take.correct, defaults: take.defaults, values };
};

/**
 * The credit of an attempt's outcomes: SCORE against the item's maximum, the one source the scoring
 * law fixed when it was compiled; none for an item that scores no response; and
 * a failure for a SCORE outside [0, maximum], or none, which the item declares it never reaches.
 * A SCORE past the maximum is judged as the compile's `score-above-maximum` law judges it
 * (`#processing/least-real.ts`): where the least real it may stand for is within the most the
 * maximum may mean, no reals its literals and sums stand for take it past, so it is full credit,
 * SCORE kept as computed (nine ninths written 0.1111111111111111 summing to 1.0000000000000002
 * against 1), and an item the law admits never fails the bound by float addition.
 *
 * @param item - The item.
 * @param outcomes - The outcomes.
 * @param scoreLeast - The least real SCORE may stand for, `undefined` for its value as computed.
 * @returns The credit, `undefined`, or the failure.
 */
const creditOfOutcomes = (
  item: CompiledItem,
  outcomes: ReadonlyMap<string, Value>,
  scoreLeast: Rational | undefined,
): Credit | Failed | undefined => {
  const { maximum } = item;
  if (maximum === undefined) {
    return undefined;
  }

  const score = outcomes.get("SCORE");
  const value =
    score?.kind === "single" && (score.base === "float" || score.base === "integer")
      ? Number(score.value)
      : Number.NaN;
  const credit =
    value > maximum && scoreLeast !== undefined && !exceeds(scoreLeast, endOf(maximum, 1n))
      ? creditOf(maximum, maximum)
      : creditOf(value, maximum);

  return credit.kind === "out-of-range"
    ? { failure: { kind: "score-bound", maximum, score: credit.score }, kind: "failed" }
    : credit;
};

/**
 * Whether an attempt counts (reading `end-attempt-count`): it does unless the candidate ended it
 * through an End Attempt written `count-attempt="false"`, whose response is then true (§5.45), as a
 * hint button ends an attempt without spending one.
 *
 * @param item - The attempt's item.
 * @param responses - The attempt's responses.
 * @returns Whether `numAttempts` rises by one.
 */
export const countsAttempt = (item: CompiledItem, responses: ReadonlyMap<string, Value>): boolean =>
  !item.interactions.some((interaction) => {
    if (interaction.kind !== "end-attempt" || interaction.countAttempt) {
      return false;
    }

    const pressed = responses.get(interaction.response);

    return pressed?.kind === "single" && pressed.base === "boolean" && pressed.value;
  });

/**
 * What an attempt of an item with a handoff waits for before any rule runs: the handoff's demand,
 * until its answer or its decline is in at its place.
 *
 * @param attempt - The attempt.
 * @returns The demand, or `undefined` where the attempt waits for none.
 */
const handoffDemand = (attempt: Attempt): Demand | undefined => {
  const { handoff } = attempt.item;

  return handoff === undefined || attempt.evaluations.has(handoff.place) ? undefined : handoff;
};

/**
 * What one run of an attempt's response processing gives over other responses: the attempt's run
 * in all but its responses (its seed, take, prior, numAttempts and draw stream), with no recorded
 * answer in, so a run that reaches a recorded operator waits and judges nothing.
 *
 * @param table - The standard operators.
 * @param attempt - The attempt.
 * @param numAttempts - The attempt's `numAttempts`.
 * @param responses - The responses to run over, each declared response named.
 * @returns SCORE at the item's maximum, short of it by what it earns, or unjudged where the run
 *   waits, fails or credits nothing.
 */
const earningOf = <K extends ExpressionKind>(
  table: OperatorTable<K>,
  attempt: Attempt,
  numAttempts: bigint,
  responses: ReadonlyMap<string, Value>,
): Earning => {
  const ran = runProcessing(table, attempt.item.responseProcessing, {
    declarations: attempt.item.declarations,
    draw: drawStream(attempt.seed, responseLabel(numAttempts)),
    members: [],
    recorded: new Map(),
    variables: startingVariables({ ...attempt, responses }, numAttempts),
  });
  if (ran.kind === "failed" || ran.demands.length > 0) {
    return { kind: "unjudged" };
  }

  const credit = creditOfOutcomes(attempt.item, ran.variables.values, ran.scoreLeast);
  if (credit === undefined || credit.kind === "failed") {
    return { kind: "unjudged" };
  }

  return credit.kind === "full" ? { kind: "maximum" } : { earned: credit.earned, kind: "short" };
};

/**
 * How a response's walk is taken over an attempt (`#processing/own-reads.ts`): from the attempt's
 * starting variables with the response at a value, copied once, each expression evaluated and each
 * set run as the attempt's run would over them; `undefined` where one fails, draws or waits on an
 * input.
 *
 * @param table - The standard operators.
 * @param attempt - The attempt.
 * @param numAttempts - The attempt's `numAttempts`.
 * @returns The walker.
 */
const walkerOf = <K extends ExpressionKind>(
  table: OperatorTable<K>,
  attempt: Attempt,
  numAttempts: bigint,
): Walker => ({
  start: (identifier, value) => {
    const draws: number[] = [];
    const drew = (): boolean => draws.length > 0;
    const stepping = steppedOver(table, {
      declarations: attempt.item.declarations,
      draw: () => {
        draws.push(0);

        return 0;
      },
      members: [],
      recorded: new Map(),
      variables: startingVariables(
        { ...attempt, responses: new Map(attempt.responses).set(identifier, value) },
        numAttempts,
      ),
    });

    return {
      evaluate: (expression) => {
        const evaluated = drew() ? undefined : stepping.evaluate(expression);

        return drew() ? undefined : evaluated;
      },
      run: (rule) => !drew() && stepping.run(rule) && !drew(),
    };
  },
});

/**
 * A processed attempt's result before its parts are judged: a done one without them.
 */
type Processed =
  | Exclude<ItemResult, { readonly kind: "done" }>
  | Omit<Extract<ItemResult, { readonly kind: "done" }>, "parts">;

/**
 * Process one attempt, its parts not judged: what its key earns at compile
 * (`#processing/compile/key.ts`) needs its outcomes alone. An item with a handoff
 * (`CompiledItem.handoff`) is pending on it before any rule runs, until its answer, or its decline,
 * is in at the handoff's place.
 *
 * @param table - The standard operators.
 * @param attempt - The attempt.
 * @returns Its result, or the failure.
 */
export const processedWith = <K extends ExpressionKind>(
  table: OperatorTable<K>,
  attempt: Attempt,
): Failed | Processed => {
  const numAttempts = countsAttempt(attempt.item, attempt.responses)
    ? attempt.numAttempts + 1n
    : attempt.numAttempts;
  const handoff = handoffDemand(attempt);
  if (handoff !== undefined) {
    return { demands: [handoff], kind: "pending", numAttempts };
  }

  const variables = startingVariables(attempt, numAttempts);
  const ran = runProcessing(table, attempt.item.responseProcessing, {
    declarations: attempt.item.declarations,
    draw: drawStream(attempt.seed, responseLabel(numAttempts)),
    members: [],
    recorded: attempt.evaluations,
    variables,
  });
  if (ran.kind === "failed") {
    return ran;
  }

  if (ran.demands.length > 0) {
    return { demands: ran.demands, kind: "pending", numAttempts };
  }

  const valueOf = (declaration: Declaration): Value =>
    ran.variables.values.get(declaration.identifier) ?? nullOf(declaration.type);
  const outcomes = new Map<string, Value>(
    declaredAs(attempt.item.declarations, "outcome").map(
      (declaration) => [declaration.identifier, valueOf(declaration)] as const,
    ),
  );
  const marks = new Map<string, readonly Mark[]>(
    declaredAs(attempt.item.declarations, "response").map(
      (declaration) =>
        [
          declaration.identifier,
          marksOf(
            valueOf(declaration),
            correctOrDeclared(attempt.take.correct, declaration),
            attempt.item.marking.get(declaration.identifier) ?? { kind: "none" },
          ),
        ] as const,
    ),
  );

  if (ran.declined.length > 0 && ran.answered.length === 0) {
    const completed = textValue("identifier", "completed");
    const unscored = new Map<string, Value>(
      declaredAs(attempt.item.declarations, "outcome").map((declaration) => [
        declaration.identifier,
        nullOf(declaration.type),
      ]),
    );
    unscored.set("completionStatus", completed);

    return {
      completionStatus: completed,
      declined: ran.declined,
      kind: "unscored",
      marks,
      numAttempts,
      outcomes: unscored,
    };
  }

  const completionStatus =
    ran.variables.values.get("completionStatus") ?? textValue("identifier", "unknown");
  outcomes.set("completionStatus", completionStatus);

  const credit = creditOfOutcomes(attempt.item, outcomes, ran.scoreLeast);
  if (credit?.kind === "failed") {
    return credit;
  }

  return {
    completionStatus,
    credit,
    kind: "done",
    marks,
    numAttempts,
    outcomes,
  };
};

/**
 * Process one attempt and, where it is done, judge its parts (`#processing/parts.ts`), each run as
 * the attempt ran and each value proved alike to its key, or not, by the response's walk through
 * the rules (`#processing/own-reads.ts`). An item with a handoff (`CompiledItem.handoff`) is
 * pending on it before any rule runs, until its answer, or its decline, is in at the handoff's
 * place.
 *
 * @param table - The standard operators.
 * @param attempt - The attempt.
 * @returns Its result, or the failure.
 */
export const attemptWith = <K extends ExpressionKind>(
  table: OperatorTable<K>,
  attempt: Attempt,
): Failed | ItemResult => {
  const result = processedWith(table, attempt);
  if (result.kind !== "done") {
    return result;
  }

  const { credit, numAttempts } = result;
  const reads = ownReadsOf(attempt.item.responseProcessing);

  return {
    ...result,
    parts: partsOf({
      alike: alikeIn(reads, walkerOf(table, attempt, numAttempts)),
      credit,
      earns: (responses) => earningOf(table, attempt, numAttempts, responses),
      responses: declaredAs(attempt.item.declarations, "response").map((declaration) => {
        const given = attempt.responses.get(declaration.identifier);
        invariant(given !== undefined, "an attempt's responses name every declared response");

        return {
          correct: correctOrDeclared(attempt.take.correct, declaration),
          declaration,
          given,
        };
      }),
    }),
  };
};
