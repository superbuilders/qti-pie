/**
 * A sitting's end's read ({@link SubmitRows}, `#ledger/grading/reads.schema.ts` endInputsOf and
 * moveInputsOf) as the pure grader's input (`@qti-pie/processing` SittingInput): every member of
 * the sitting's test once, as a member an end closes now (`closing`), one processed before
 * (`carried`), one whose answer is pending (`pending`) or one never presented (`unpresented`), but
 * a pool item its sitting never placed (`unselected`), which is no member of the sitting; each
 * with its item's compiled program, its session's take, attempts, duration and seed, and the values
 * the ledger holds of it, read by the ledger's one cell codec (`#ledger/value-cells.ts` valuesOf).
 * Seeds are `@qti-pie/processing`'s processingSeed of the sitting's decision seed, the member's
 * item's package (the test's, or the one a `qti-package:` item ref names, spec reading
 * `package-item-ref`) and its item ref, as its served opening draws it (`#ledger/served-item.ts`
 * openSessionItem); the test's of the test's package.
 *
 * @module
 */
import type * as gSchema from "@bjornpagen/grizzle/schema";
import { nameHexOf } from "@qti-pie/qti/qti/limits.ts";
import type { SittingKeyValue } from "#ledger/keys.ts";
import {
  declaredAs,
  gradeAnswer,
  orDeclared,
  processingSeed,
  recordedReply,
  takeItem,
  templateDefaults,
} from "@qti-pie/processing";
import type {
  CarriedMember,
  ClosingMember,
  CompiledItem,
  CompiledTest,
  Declaration,
  Demand,
  Evaluation,
  Fed,
  ItemSession,
  Prior,
  RecordedReply,
  SittingInput,
  Submitted,
  Take,
} from "@qti-pie/processing";
import type { GraderReplyValue } from "#ledger/evaluations.ts";
import { textValue } from "@qti-pie/processing/value.ts";
import type { Value, ValueType } from "@qti-pie/processing/value.ts";
import { Effect, Option, Schema } from "effect";
import type { Accepted } from "@qti-pie/plate";
import type { DocumentKey } from "#ledger/grading/programs.ts";
import type { QtiSingle } from "#ledger/scalars.ts";
import { valueOf, valuesOf } from "#ledger/value-cells.ts";
import type { ValueRows } from "#ledger/value-cells.ts";
import type { AttemptProcessingValue, PriorGradeValue, SubmissionValue } from "#ledger/ledger.ts";
import { itemKeyOf, sameItem } from "#ledger/item-of.ts";
import type { ItemOf } from "#ledger/item-of.ts";

/**
 * What an attempt submitted (`#ledger/grading/reads.schema.ts` submissionOf): its `submission`, a save, a
 * default submission or the values posted with it, and the submitted save's values by cardinality,
 * empty where it submitted no save.
 */
export interface SubmissionRows {
  readonly savedMultiple: ValueRows["multiple"];
  readonly savedOrdered: ValueRows["ordered"];
  readonly savedRecord: ValueRows["record"];
  readonly savedSingle: ValueRows["single"];
  readonly submission: SubmissionValue;
}

/**
 * The submitted save's values of an attempt's rows, as {@link valuesOf} reads value rows.
 *
 * @param rows - The attempt's submission rows.
 * @returns The save's value rows.
 */
const savedRowsOf = (rows: SubmissionRows): ValueRows => ({
  multiple: rows.savedMultiple,
  ordered: rows.savedOrdered,
  record: rows.savedRecord,
  single: rows.savedSingle,
});

/**
 * A variable a CAT 1.0 engine fed, as a sitting's read attaches it (`#ledger/grading/reads.schema.ts`
 * fedTestOf, fedItemsOf): its identifier (`target`) and its latest feed's values, each by its place
 * `v` from 0, with the field of each a record holds.
 */
export interface FedRows {
  readonly fields: readonly { readonly field: string; readonly v: bigint }[];
  readonly target: string;
  readonly values: readonly { readonly v: bigint; readonly value: QtiSingle }[];
}

/**
 * An end's read's row, as `endInputsOf` and `moveInputsOf` give it: the sitting, its test's
 * parts, the parts the end would end (`ending`, by place) and the members their ends would close.
 */
export interface SubmitRows {
  readonly attempts: readonly (ValueRows &
    SubmissionRows & {
      readonly at: bigint;
      readonly package: gSchema.Sha256;
      readonly path: string;
      readonly processing: AttemptProcessingValue;
    })[];
  readonly child: string;
  readonly closing: readonly ItemOf[];
  readonly contexts: readonly {
    readonly identifier: string;
    readonly value: ValueRows["single"][number]["value"];
  }[];
  readonly counts: readonly (ItemOf & { readonly count: bigint })[];
  readonly durations: readonly (ItemOf & { readonly micros: bigint })[];
  readonly ending: readonly { readonly part: bigint }[];
  /**
   * Each item variable a CAT 1.0 engine fed, by its item, at its latest feed.
   */
  readonly fedItems: readonly (FedRows & ItemOf)[];
  /**
   * Each test variable a CAT 1.0 engine fed, at its latest feed.
   */
  readonly fedTest: readonly FedRows[];
  readonly members: readonly (ItemOf & {
    readonly item: string;
    readonly start: bigint;
  })[];
  readonly parts: readonly { readonly part: string; readonly start: bigint }[];
  readonly pending: readonly PendingRows[];
  readonly package: gSchema.Sha256;
  /**
   * The read's instant in microseconds: the database's clock at the read, its transaction's (H13),
   * never a caller's.
   */
  readonly readAt: bigint;
  readonly saves: readonly (ValueRows & ItemOf & { readonly at: bigint })[];
  readonly seed: string;
  readonly stage: SittingKeyValue;
  readonly started: bigint;
  readonly test: string;
  /**
   * The pool items of the test's adaptive sections the sitting never placed, by item: none is a
   * member of the sitting, so none is graded (reading `cat-selected-presented`).
   */
  readonly unselected: readonly ItemOf[];
}

/**
 * An attempt a rebuild of a pending grade reads, as the read gives it (`#ledger/grading/reads.schema.ts`
 * pendingRowsOf): its key, its own values, the end of its own part at its instant (`ends`), the
 * ends that read it as pending (`pendingIn`), its processing, and what a rebuild of its grade
 * reads.
 */
export interface PendingRows extends ValueRows, SubmissionRows {
  readonly at: bigint;
  readonly count: { readonly count: bigint };
  readonly demands: readonly { readonly operator: bigint }[];
  readonly ends: readonly { readonly part: bigint }[];
  readonly evaluations: readonly {
    readonly evaluated: bigint;
    readonly operator: bigint;
    readonly reply: GraderReplyValue;
  }[];
  readonly levels: readonly {
    readonly criterion: string;
    readonly evaluated: bigint;
    readonly level: bigint;
    readonly operator: bigint;
  }[];
  readonly declines: readonly { readonly operator: bigint }[];
  readonly feedbacks: readonly {
    readonly evaluated: bigint;
    readonly feedback: string;
    readonly operator: bigint;
  }[];
  readonly package: gSchema.Sha256;
  readonly path: string;
  readonly pendingIn: readonly { readonly part: bigint }[];
  readonly prior: PriorGradeValue;
  readonly priorMultiple: ValueRows["multiple"];
  readonly priorOrdered: ValueRows["ordered"];
  readonly priorRecord: ValueRows["record"];
  readonly priorSingle: ValueRows["single"];
  readonly processing: AttemptProcessingValue;
  readonly duration: bigint;
  readonly inputDigest: Uint8Array;
  readonly readAt: bigint;
}

/**
 * A sitting's member whose latest attempt waits on a demand the read did not give: a broken
 * contract.
 */
class UnreadAttempt extends Schema.TaggedError<UnreadAttempt>()("UnreadAttempt", {
  package: Schema.String,
  path: Schema.String,
}) {}

/**
 * A fed record value with no field: a broken contract ("Feeds its scope", the merge feeding a
 * record only from a report whose values each carry their field).
 */
class FieldlessFeed extends Schema.TaggedError<FieldlessFeed>()("FieldlessFeed", {
  target: Schema.String,
}) {}

/**
 * A take or a template default the grader refused: a stated limit, never the candidate's.
 */
class TakeFailed extends Schema.TaggedError<TakeFailed>()("TakeFailed", {
  identifier: Schema.String,
  reason: Schema.String,
}) {}

/**
 * An item as plate holds it (`acceptedItem` of the verdict of its exported bytes): `accepted`,
 * plate's accepted item, or `unchecked`, an item plate leaves unchecked.
 */
export type ItemAcceptance =
  | { readonly kind: "accepted"; readonly accepted: Accepted }
  | { readonly kind: "unchecked" };

/**
 * The compiled programs a grade reads, by document key, and each item as plate holds it
 * ({@link ItemAcceptance}; `#ledger/grading/programs.ts` programCache).
 */
export interface Programs<E, R> {
  readonly accepted: (key: DocumentKey) => Effect.Effect<ItemAcceptance, E, R>;
  readonly item: (key: DocumentKey) => Effect.Effect<CompiledItem, E, R>;
  readonly test: (
    key: DocumentKey,
    members: ReadonlyMap<string, CompiledItem>,
  ) => Effect.Effect<CompiledTest, E, R>;
}

/**
 * An item's declared variables of the roles a stored snapshot holds, by role.
 *
 * @param item - The item's program.
 * @param roles - The roles, of the two a snapshot holds: its responses and its outcomes.
 * @returns Each variable with its declared type.
 */
export const declaredOf = (
  item: CompiledItem,
  roles: readonly Extract<Declaration["role"], "outcome" | "response">[],
) =>
  [...item.declarations.values()]
    .filter((declaration) => roles.some((role) => role === declaration.role))
    .map((declaration) => ({ type: declaration.type, variable: declaration.identifier }));

/**
 * A response map as a grade reads it: every response the item declares, each at the value given,
 * else at its current value, the session's own, never a NULL of the boundary's: its value at its
 * latest attempt, else, at the session's first attempt, its start (`orDeclared`: its default where
 * it declares one, which template processing may set, else NULL). The ledger holds no NULL (no row
 * is NULL), so every map a grade reads names every response: the boundary an application's posted
 * values cross, and the shape every read of a snapshot's values has by construction
 * (`#ledger/value-cells.ts` valuesOf).
 *
 * @param item - The item's program.
 * @param values - The values given, by response.
 * @param current - The session's current values ({@link CurrentValues}).
 * @param take - The session's take, whose defaults a first attempt's responses start at.
 * @returns Every response's value.
 */
export const everyResponse = (
  item: CompiledItem,
  values: ReadonlyMap<string, Value>,
  current: CurrentValues,
  take: Take,
): ReadonlyMap<string, Value> =>
  new Map(
    declaredAs(item.declarations, "response").map((declaration) => [
      declaration.identifier,
      values.get(declaration.identifier) ??
        (current.kind === "attempted" ? current.values.get(declaration.identifier) : undefined) ??
        orDeclared(take.defaults, declaration),
    ]),
  );

/**
 * An item session's current values: `attempted`, its latest attempt's, or `unattempted`, before
 * its first attempt.
 */
export type CurrentValues =
  | { readonly kind: "attempted"; readonly values: ReadonlyMap<string, Value> }
  | { readonly kind: "unattempted" };

/**
 * The rows of one item session, by its item.
 *
 * @param rows - Every session's rows.
 * @param item - The session's item.
 * @returns Its row, where it has one.
 */
const atItem = <T extends ItemOf>(rows: readonly T[], item: ItemOf) =>
  Option.fromNullishOr(rows.find((row) => sameItem(row, item)));

/**
 * A pending attempt's replies as its grade reads them: each operator's latest (its greatest
 * `evaluated`), as processing's `RecordedReply` (a levels reply with its levels, or a zero-check),
 * with the feedback recorded with it (empty for none), in operator order.
 *
 * @param pending - The attempt's rows.
 * @returns Each operator's reply.
 */
export const latestReplies = (pending: PendingRows) => {
  const latest = new Map<bigint, PendingRows["evaluations"][number]>();
  for (const each of pending.evaluations) {
    const held = latest.get(each.operator);
    if (held === undefined || held.evaluated < each.evaluated) {
      latest.set(each.operator, each);
    }
  }

  return [...latest.values()]
    .toSorted((left, right) => (left.operator < right.operator ? -1 : 1))
    .map(({ evaluated, operator, reply }) => {
      const feedback =
        pending.feedbacks.find((each) => each.operator === operator && each.evaluated === evaluated)
          ?.feedback ?? "";
      const recorded: RecordedReply =
        reply.tag === "zero-check"
          ? { check: reply.check, feedback, kind: "zero-check" }
          : {
              feedback,
              kind: "levels",
              levels: pending.levels
                .filter((each) => each.operator === operator && each.evaluated === evaluated)
                .map(({ criterion, level }) => ({ criterion, level: Number(level) })),
            };

      return { operator, reply: recorded };
    });
};

/**
 * A pending attempt's recorded answers in, by its operators' places: each place its grade demands
 * (`demands`, processing's own, by the operator's name the demand carries) with its latest reply
 * ({@link latestReplies}), as that operator records a reply to the demand (`@qti-pie/processing`
 * recordedReply, which holds a rubric reply to its demand's rubric version and an outside grader
 * to its own scale); and each place a decline was recorded of and no reply, `declined`: every
 * try of it declined, so no reply is left to wait for. A place with neither stays absent, its
 * demand open. A reply the operator itself declines (a criterion missing, unknown or twice, a level
 * outside its range) is no input; the laws refuse such a reply at its write ("Every criterion
 * judged", "Level of a criterion", "Level within its top"), so a recorded one never does.
 *
 * @param pending - The attempt's rows.
 * @param demands - What its grade demands with no answer in.
 * @returns Its answers in, by place.
 */
const answersOf = (
  pending: PendingRows,
  demands: readonly Demand[],
): ReadonlyMap<number, Evaluation> => {
  const answers = new Map<number, Evaluation>();
  for (const { operator } of pending.declines) {
    answers.set(Number(operator), { kind: "declined" });
  }

  for (const { operator, reply } of latestReplies(pending)) {
    answers.delete(Number(operator));

    const demand = demands.find(({ place }) => BigInt(place) === operator);
    if (demand !== undefined) {
      const answer = recordedReply(demand, reply);
      switch (answer.kind) {
        case "reply": {
          answers.set(Number(operator), { kind: "answered", value: answer.value });
          break;
        }
        case "decline": {
          break;
        }
      }
    }
  }

  return answers;
};

/**
 * A sitting's programs: each member's item's, by its item ref, and its test's.
 *
 * @param rows - The sitting's package, test and members.
 * @param programs - The compiled programs.
 * @returns The items and the test.
 */
export const sittingProgramsFor = Effect.fnUntraced(function* sittingProgramsFor<E, R>(
  rows: Pick<SubmitRows, "members" | "package" | "test">,
  programs: Programs<E, R>,
) {
  const items = new Map<string, CompiledItem>();
  for (const member of rows.members) {
    items.set(member.item, yield* programs.item({ package: member.package, path: member.path }));
  }
  const test = yield* programs.test({ package: rows.package, path: rows.test }, items);

  return { items, test } as const;
});

/**
 * A sitting's context values, by its scope's context declarations: a test's, or an item stage's
 * item's. Only a context the sitting binds, one a row names, has a value here; an unbound one is
 * absent, so processing gives it its declared default ("An optional default value for the
 * variable", QTI 3.0.1 information model, Table 5.34.4), else NULL, as the `SessionContext`
 * relation's contract says: no row is a context the engine does not bind, whose declared default
 * stands. A NULL here would stand in the default's place, since processing falls back to the
 * default only for a context the map does not hold.
 *
 * @param scope - The test's program, or the item stage's item's.
 * @param contexts - The sitting's context rows.
 * @returns The bound contexts' values.
 */
export const contextOf = (
  scope: Pick<CompiledItem | CompiledTest, "declarations">,
  contexts: SubmitRows["contexts"],
) =>
  valuesOf(
    [...scope.declarations.values()]
      .filter(
        (declaration) =>
          declaration.role === "context" &&
          contexts.some(({ identifier }) => identifier === declaration.identifier),
      )
      .map((declaration) => ({ type: declaration.type, variable: declaration.identifier })),
    {
      multiple: [],
      ordered: [],
      record: [],
      single: contexts.map(({ identifier, value }) => ({ value, variable: identifier })),
    },
  );

/**
 * A member's template defaults (§5.146), the test's for its item ref under its session's seed: the
 * one derivation of them, which a grade's take and an opening of the member alike read.
 *
 * @param test - The test's program.
 * @param identifier - The member's item ref.
 * @param context - The sitting's context values.
 * @param seed - The session's seed.
 * @returns The defaults; a refused one dies, a stated limit, never the candidate's.
 */
export const memberDefaultsOf = (
  test: CompiledTest,
  identifier: string,
  context: ReadonlyMap<string, Value>,
  seed: ReturnType<typeof processingSeed>,
) => {
  const defaults = templateDefaults(test, identifier, context, seed);

  return "kind" in defaults
    ? Effect.die(new TakeFailed({ identifier, reason: defaults.failure.kind }))
    : Effect.succeed(defaults);
};

/**
 * A member's take: its template defaults ({@link memberDefaultsOf}) and its template processing
 * under its session's seed.
 *
 * @param test - The test's program.
 * @param item - The member's item's program.
 * @param identifier - The member's item ref.
 * @param context - The sitting's context values.
 * @param seed - The session's seed.
 * @returns The take; a refused one dies, a stated limit, never the candidate's.
 */
export const takeOf = (
  test: CompiledTest,
  item: CompiledItem,
  identifier: string,
  context: ReadonlyMap<string, Value>,
  seed: ReturnType<typeof processingSeed>,
) =>
  Effect.flatMap(memberDefaultsOf(test, identifier, context, seed), (defaults) => {
    const take = takeItem(item, seed, defaults, context);

    return "kind" in take
      ? Effect.die(new TakeFailed({ identifier, reason: take.failure.kind }))
      : Effect.succeed(take);
  });

/**
 * An item stage's item's take: its template processing under its session's seed, with no test's
 * template defaults, since an item stage is no test's member (`#ledger/served-item.ts`
 * openSessionItem, `defaults` none for an item stage's).
 *
 * @param item - The item's program.
 * @param context - The stage's context values.
 * @param seed - The session's seed.
 * @returns The take; a refused one dies, a stated limit, never the candidate's.
 */
export const stageTakeOf = (
  item: CompiledItem,
  context: ReadonlyMap<string, Value>,
  seed: ReturnType<typeof processingSeed>,
) => {
  const take = takeItem(item, seed, new Map(), context);

  return "kind" in take
    ? Effect.die(new TakeFailed({ identifier: item.identifier, reason: take.failure.kind }))
    : Effect.succeed(take);
};

/**
 * The built-in outcome QTI's completion status is (§2.2.2.3), which a processed attempt's
 * `ProcessedAttempt` holds and no value row does.
 */
export const builtInStatus = "completionStatus";

/**
 * The outcomes among an item's values.
 *
 * @param item - The item's program.
 * @param values - Its values.
 * @param completionStatus - The completion status its processing left, its built-in outcome.
 * @returns Its outcome variables and its completion status.
 */
export const outcomesOf = (
  item: CompiledItem,
  values: ReadonlyMap<string, Value>,
  completionStatus: string,
): ReadonlyMap<string, Value> =>
  new Map([
    ...[...values].filter(([variable]) => item.declarations.get(variable)?.role === "outcome"),
    [builtInStatus, textValue("identifier", completionStatus)] as const,
  ]);

/**
 * A carried member's responses as its attempt submitted them: its submitted save's values, its
 * declared defaults where it submitted none (`DefaultSubmission`: a skip, or a member a part's end
 * closed unsaved), else the responses its attempt's own values hold (an answer's). An attempt a
 * part's end writes copies none of its save's values, so its responses are read through the save
 * it names.
 *
 * @param item - The member's item's program.
 * @param attempt - Its latest attempt's submission.
 * @param values - Its latest attempt's own values.
 * @param take - Its session's take, whose defaults a default submission submits.
 * @returns Every response's value.
 */
export const carriedResponsesOf = (
  item: CompiledItem,
  attempt: SubmissionRows,
  values: ReadonlyMap<string, Value>,
  take: Take,
): Effect.Effect<ReadonlyMap<string, Value>> => {
  switch (attempt.submission.tag) {
    case "default": {
      return Effect.succeed(everyResponse(item, new Map(), { kind: "unattempted" }, take));
    }
    case "posted": {
      return Effect.succeed(
        new Map(
          [...values].filter(([variable]) => item.declarations.get(variable)?.role === "response"),
        ),
      );
    }
    case "save": {
      return valuesOf(declaredOf(item, ["response"]), savedRowsOf(attempt));
    }
  }
};

/**
 * A closing member's responses as its end submitted them, what a carried member of a part already
 * graded reads ({@link carriedResponsesOf}, the same read of the same submission): its save's
 * values, its declared defaults, or the values posted.
 *
 * @param member - The member.
 * @returns Every response's value.
 */
export const submittedResponsesOf = (member: ClosingMember): ReadonlyMap<string, Value> => {
  const { responses } = member;
  switch (responses.kind) {
    case "default": {
      return everyResponse(member.item, new Map(), { kind: "unattempted" }, member.session.take);
    }
    case "posted":
    case "save": {
      return responses.values;
    }
  }
};

/**
 * A pending attempt's answers in, found by grading to a fixed point over its stored demands
 * (`ApplicationDemand`, `pending.demands`, each an operator's place): a grade with the answers in
 * so far (`demandsOf`) demands the places it reaches, a reply or decline recorded of a stored one
 * of them is its answer ({@link answersOf}, which needs the grade's own `Demand` of the place: its
 * operator's name, rubric and answer type), and the next grade, with that answer in, reaches the
 * places behind it, a grader guarded on another's score among them. Each pass adds at least one
 * stored place not known before, or the loop stops: at most `|ApplicationDemand places| + 1`
 * gradings, `passes`. One grade with no answer in reaches only the places no answer guards, so a
 * reply to a place behind one would be dropped and the attempt never complete.
 *
 * @param pending - The attempt's rows.
 * @param demandsOf - Its grade's demands with the answers given in.
 * @returns Its answers in, by place, and the gradings made.
 */
export const answersInOf = (
  pending: PendingRows,
  demandsOf: (evaluations: ReadonlyMap<number, Evaluation>) => readonly Demand[],
): { readonly evaluations: ReadonlyMap<number, Evaluation>; readonly passes: number } => {
  const stored = new Set(pending.demands.map(({ operator }) => Number(operator)));
  const known = new Map<number, Demand>();
  let evaluations: ReadonlyMap<number, Evaluation> = new Map();
  let passes = 0;
  for (;;) {
    passes += 1;
    const found = demandsOf(evaluations).filter(
      ({ place }) => stored.has(place) && !known.has(place),
    );
    if (found.length === 0) {
      return { evaluations, passes };
    }

    for (const demand of found) {
      known.set(demand.place, demand);
    }
    evaluations = answersOf(pending, [...known.values()]);
  }
};

/**
 * An attempt waiting on a demand as the grader's member: the attempt as its grade read it (its
 * responses, its session as of its read) with the replies recorded so far, so a rebuild of its
 * grade reads what the pending grade did ("Graded on a read").
 *
 * Its answers in are found by grading to a fixed point over its stored demands
 * ({@link answersInOf}), at most `|ApplicationDemand places| + 1` gradings.
 *
 * @param item - Its item's program.
 * @param ref - Its member's item ref.
 * @param take - Its session's take.
 * @param seed - Its session's seed.
 * @param pending - Its rows.
 * @returns The member.
 */
export const pendingMemberOf = Effect.fnUntraced(function* pendingMemberOf(
  item: CompiledItem,
  ref: { readonly identifier: string; readonly occurrence: bigint },
  take: ItemSession["take"],
  seed: ItemSession["seed"],
  pending: PendingRows,
  scope: { readonly context: ReadonlyMap<string, Value>; readonly test: CompiledTest },
) {
  const responsesDeclared = declaredOf(item, ["response"]);
  const { submission } = pending;
  const responses: Submitted = yield* submission.tag === "default"
    ? Effect.succeed<Submitted>({ kind: "default" })
    : submission.tag === "posted"
      ? Effect.map(valuesOf(responsesDeclared, pending), (values): Submitted => ({
          kind: "posted",
          values,
        }))
      : Effect.map(valuesOf(responsesDeclared, savedRowsOf(pending)), (values): Submitted => ({
          at: { microseconds: submission.at },
          kind: "save",
          values,
        }));
  const { prior: graded } = pending;
  const prior: Prior = yield* graded.tag === "first"
    ? Effect.succeed<Prior>({ kind: "none" })
    : Effect.map(
        valuesOf(declaredOf(item, ["response", "outcome"]), {
          multiple: pending.priorMultiple,
          ordered: pending.priorOrdered,
          record: pending.priorRecord,
          single: pending.priorSingle,
        }),
        (values): Prior => ({
          at: { microseconds: graded.at },
          kind: "processed",
          outcomes: outcomesOf(item, values, graded.completionStatus),
        }),
      );

  const session = {
    duration: Number(pending.duration) / 1_000_000,
    numAttempts: pending.count.count,
    prior,
    seed,
    take,
  };
  const demandsOf = (evaluations: ReadonlyMap<number, Evaluation>) => {
    const pass = gradeAnswer({
      answered: { kind: "member", ref: ref.identifier, test: scope.test },
      context: scope.context,
      evaluations,
      readAt: { microseconds: pending.readAt },
      responses,
      session,
    });

    return !("failure" in pass) && pass.result.kind === "pending" ? pass.result.demands : [];
  };
  const { evaluations } = answersInOf(pending, demandsOf);

  return {
    evaluations,
    item,
    ref,
    responses,
    session,
  } satisfies ClosingMember;
});

/**
 * A fed variable's value, of its declaration's type: its latest feed's values as its rows hold
 * them, a record's each its field's (`#ledger/value-cells.ts` valueOf), NULL of that type where the
 * feed gave none.
 *
 * @param type - The fed declaration's type, the feed's own (`#ledger/cat-merge.ts` mergedOf).
 * @param fed - The feed's rows.
 * @returns The value; a record value with no field dies ({@link FieldlessFeed}).
 */
export const fedValueOf = (type: ValueType, fed: FedRows): Effect.Effect<Value> =>
  Effect.gen(function* fedValue() {
    const variable = fed.target;
    const fieldOf = (v: bigint) =>
      Option.match(Option.fromNullishOr(fed.fields.find((each) => each.v === v)), {
        onNone: () => Effect.die(new FieldlessFeed({ target: variable })),
        onSome: ({ field }) => Effect.succeed(field),
      });
    const rows: ValueRows = {
      multiple:
        type.cardinality === "multiple"
          ? fed.values.map(({ value }) => ({ count: 1n, value, variable }))
          : [],
      ordered:
        type.cardinality === "ordered"
          ? fed.values.map(({ v, value }) => ({ place: v, value, variable }))
          : [],
      record:
        type.cardinality === "record"
          ? yield* Effect.all(
              fed.values.map(({ v, value }) =>
                Effect.map(fieldOf(v), (field) => ({ field, value, variable })),
              ),
            )
          : [],
      single:
        type.cardinality === "single" ? fed.values.map(({ value }) => ({ value, variable })) : [],
    };

    return yield* valueOf(type, rows);
  });

/**
 * The outcome declaration of a scope a fed variable's identifier names, none where the engine fed
 * an outcome the scope does not declare, which reports carry and processing never reads.
 *
 * @param declarations - The scope's declarations.
 * @param target - The fed variable's identifier.
 * @returns Its declaration.
 */
const fedDeclarationOf = (
  declarations: ReadonlyMap<string, Declaration>,
  target: string,
): Option.Option<Declaration> =>
  Option.filter(
    Option.fromNullishOr(declarations.get(target)),
    (declaration) => declaration.role === "outcome",
  );

/**
 * What a sitting's engines fed, as the grader reads it (`@qti-pie/processing` Fed): each declared
 * outcome fed, of the test by its identifier and of a member's item by its item ref's identifier
 * and its own, at its latest feed's value ({@link fedValueOf}). A fed item of no member, or a
 * variable no declaration holds, is none of the grader's.
 *
 * @param rows - The read's fed variables and the test's members.
 * @param items - Each member's compiled item, by its item ref's identifier.
 * @param test - The compiled test.
 * @returns What was fed.
 */
export const fedOf = Effect.fnUntraced(function* fedOf(
  rows: Pick<SubmitRows, "fedItems" | "fedTest" | "members">,
  items: ReadonlyMap<string, CompiledItem>,
  test: CompiledTest,
) {
  const testFed = new Map<string, Value>();
  for (const each of rows.fedTest) {
    const declaration = fedDeclarationOf(test.declarations, each.target);
    if (Option.isSome(declaration)) {
      testFed.set(each.target, yield* fedValueOf(declaration.value.type, each));
    }
  }

  const itemsFed = new Map<string, Map<string, Value>>();
  for (const each of rows.fedItems) {
    const member = rows.members.find((one) => sameItem(one, each));
    const item = member === undefined ? undefined : items.get(member.item);
    if (member === undefined || item === undefined) {
      continue;
    }

    const declaration = fedDeclarationOf(item.declarations, each.target);
    if (Option.isSome(declaration)) {
      const values = itemsFed.get(member.item) ?? new Map<string, Value>();
      itemsFed.set(member.item, values);
      values.set(each.target, yield* fedValueOf(declaration.value.type, each));
    }
  }

  return { items: itemsFed, test: testFed } satisfies Fed;
});

/**
 * The sitting's submit, as the pure grader's input.
 *
 * @param rows - The submit read's row.
 * @param programs - The compiled programs.
 * @returns The grader's input.
 */
export const sittingInputOf = Effect.fnUntraced(function* sittingInputOf<E, R>(
  rows: SubmitRows,
  programs: Programs<E, R>,
) {
  const { items, test } = yield* sittingProgramsFor(rows, programs);
  const context = yield* contextOf(test, rows.contexts);
  const closing = new Set(rows.closing.map(itemKeyOf));
  const unselected = new Set(rows.unselected.map(itemKeyOf));
  const closingMembers: ClosingMember[] = [];
  const carried: CarriedMember[] = [];
  const unpresented: { item: CompiledItem; ref: { identifier: string; occurrence: bigint } }[] = [];
  const pendingMembers: ClosingMember[] = [];

  for (const member of rows.members) {
    const item = items.get(member.item);
    if (item === undefined || unselected.has(itemKeyOf(member))) {
      continue;
    }

    const ref = { identifier: member.item, occurrence: 1n };
    const seed = processingSeed(rows.seed, nameHexOf(member.package), member.item);
    const take = yield* takeOf(test, item, member.item, context, seed);
    const duration = Option.match(atItem(rows.durations, member), {
      onNone: () => 0,
      onSome: ({ micros }) => Number(micros) / 1_000_000,
    });
    const numAttempts = Option.match(atItem(rows.counts, member), {
      onNone: () => 0n,
      onSome: ({ count }) => count,
    });
    const latest = atItem(rows.attempts, member);
    const recorded = declaredOf(item, ["response", "outcome"]);
    const latestValues = yield* Option.match(latest, {
      onNone: () => Effect.succeed(new Map<string, Value>()),
      onSome: (attempt) => valuesOf(recorded, attempt),
    });

    if (closing.has(itemKeyOf(member))) {
      const prior: Prior = Option.match(latest, {
        onNone: () => ({ kind: "none" }),
        onSome: ({ at, processing }) =>
          processing.tag === "processed"
            ? {
                at: { microseconds: at },
                kind: "processed",
                outcomes: outcomesOf(item, latestValues, processing.completionStatus),
              }
            : { kind: "none" },
      });
      const session: ItemSession = { duration, numAttempts, prior, seed, take };
      const save = atItem(rows.saves, member);
      const responses: Submitted = yield* Option.match(save, {
        onNone: () => Effect.succeed<Submitted>({ kind: "default" }),
        onSome: (saved) =>
          Effect.map(valuesOf(declaredOf(item, ["response"]), saved), (values): Submitted => ({
            at: { microseconds: saved.at },
            kind: "save",
            values,
          })),
      });
      closingMembers.push({
        evaluations: new Map(),
        item,
        ref,
        responses,
        session,
      });
    } else if (Option.isSome(latest) && latest.value.processing.tag === "processed") {
      carried.push({
        duration,
        item,
        numAttempts,
        outcomes: outcomesOf(item, latestValues, latest.value.processing.completionStatus),
        ref,
        responses: yield* carriedResponsesOf(item, latest.value, latestValues, take),
        take,
      });
    } else if (Option.isNone(latest)) {
      unpresented.push({ item, ref });
    } else {
      const { at } = latest.value;
      const pending = yield* Option.match(
        Option.fromNullishOr(rows.pending.find((row) => sameItem(row, member) && row.at === at)),
        {
          onNone: () =>
            Effect.die(
              new UnreadAttempt({ package: nameHexOf(member.package), path: member.path }),
            ),
          onSome: Effect.succeed,
        },
      );
      pendingMembers.push(
        yield* pendingMemberOf(item, ref, take, seed, pending, { context, test }),
      );
    }
  }

  return {
    carried,
    closing: closingMembers,
    context,
    fed: yield* fedOf(rows, items, test),
    pending: pendingMembers,
    readAt: { microseconds: rows.readAt },
    startedAt: { microseconds: rows.started },
    test,
    testSeed: processingSeed(rows.seed, nameHexOf(rows.package), test.identifier),
    unpresented,
  } satisfies SittingInput;
});
