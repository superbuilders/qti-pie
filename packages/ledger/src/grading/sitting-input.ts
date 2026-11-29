/**
 * A sitting's submit read ({@link SubmitRows}, `#ledger/grading/reads.ts` submitInputsOf) as the
 * pure grader's input (`@qti-pie/processing` SittingInput): every member of the sitting's test
 * once, as the member its end closes now (`closing`), one processed before (`carried`) or one never
 * presented (`unpresented`), each with its item's compiled program, its session's take, attempts,
 * duration and seed, and the values the ledger holds of it, read by the ledger's one cell codec
 * (`#ledger/value-cells.ts` valuesOf). Seeds are `@qti-pie/processing`'s processingSeed of the
 * sitting's decision seed, its package and the member's item ref.
 *
 * @module
 */
import type { SittingKeyValue } from "#ledger/keys.ts";
import {
  gradeAnswer,
  processingSeed,
  recordedReply,
  startOf,
  takeItem,
  templateDefaults,
} from "@qti-pie/processing";
import type {
  CarriedMember,
  ClosingMember,
  CompiledItem,
  CompiledTest,
  Demand,
  Evaluation,
  ItemSession,
  Prior,
  SittingInput,
  Submitted,
  Take,
} from "@qti-pie/processing";
import { textValue } from "@qti-pie/processing/value.ts";
import type { Value } from "@qti-pie/processing/value.ts";
import { Effect, Option, Schema } from "effect";
import type { DocumentKey } from "#ledger/grading/programs.ts";
import { valuesOf } from "#ledger/value-cells.ts";
import type { ValueRows } from "#ledger/value-cells.ts";

/**
 * The submit read's row, as `submitInputsOf` gives it.
 */
export interface SubmitRows {
  readonly attempts: readonly (ValueRows & {
    readonly at: bigint;
    readonly path: string;
    readonly processed: Option.Option<{ readonly completionStatus: string }>;
  })[];
  readonly child: string;
  readonly closing: readonly { readonly path: string }[];
  readonly contexts: readonly {
    readonly identifier: string;
    readonly value: ValueRows["single"][number]["value"];
  }[];
  readonly counts: readonly { readonly count: bigint; readonly path: string }[];
  readonly durations: readonly { readonly micros: bigint; readonly path: string }[];
  readonly members: readonly {
    readonly item: string;
    readonly path: string;
    readonly start: bigint;
  }[];
  readonly pending: readonly PendingRows[];
  readonly package: string;
  readonly readAt: bigint;
  readonly saves: readonly (ValueRows & { readonly at: bigint; readonly path: string })[];
  readonly seed: string;
  readonly stage: SittingKeyValue;
  readonly started: bigint;
  readonly test: string;
}

/**
 * An attempt waiting on a demand, as the read gives it (`#ledger/grading/reads.ts` pendingRowsOf):
 * its key, its own values, and what a rebuild of its grade reads.
 */
export interface PendingRows extends ValueRows {
  readonly at: bigint;
  readonly atEnd: boolean;
  readonly count: readonly { readonly count: bigint }[];
  readonly defaulted: readonly { readonly defaulted: boolean }[];
  readonly evaluations: readonly {
    readonly evaluated: bigint;
    readonly operator: bigint;
    readonly score: number;
  }[];
  readonly declines: readonly { readonly operator: bigint }[];
  readonly feedbacks: readonly {
    readonly evaluated: bigint;
    readonly feedback: string;
    readonly operator: bigint;
  }[];
  readonly maximums: readonly {
    readonly definition: string;
    readonly maximum: number;
    readonly operator: bigint;
  }[];
  readonly path: string;
  readonly prior: Option.Option<
    ValueRows & {
      readonly at: bigint;
      readonly processed: Option.Option<{ readonly completionStatus: string }>;
    }
  >;
  readonly read: Option.Option<{
    readonly duration: bigint;
    readonly inputDigest: Uint8Array;
    readonly readAt: bigint;
  }>;
  readonly save: Option.Option<ValueRows & { readonly at: bigint }>;
}

/**
 * A graded attempt the ledger holds no read of, or a sitting's member whose latest attempt waits
 * on a demand the read did not give: a broken contract ("Graded on a read").
 */
class UnreadAttempt extends Schema.TaggedError<UnreadAttempt>()("UnreadAttempt", {
  path: Schema.String,
}) {}

/**
 * A take or a template default the grader refused: a stated limit, never the candidate's.
 */
class TakeFailed extends Schema.TaggedError<TakeFailed>()("TakeFailed", {
  identifier: Schema.String,
  reason: Schema.String,
}) {}

/**
 * The compiled programs a grade reads, by document key.
 */
export interface Programs<E, R> {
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
 * @param roles - The roles.
 * @returns Each variable with its declared type.
 */
export const declaredOf = (item: CompiledItem, roles: readonly string[]) =>
  [...item.declarations.values()]
    .filter((declaration) => roles.includes(declaration.role))
    .map((declaration) => ({ type: declaration.type, variable: declaration.identifier }));

/**
 * A response map as a grade reads it: every response the item declares, each at the value given,
 * else at its current value, the session's own, never a NULL of the boundary's: its value at its
 * latest attempt, else, at the session's first attempt, its start (`startOf`, its default where it
 * declares one, which template processing may set). The ledger holds no NULL (no row is NULL),
 * so every map a grade reads names every response: the boundary an application's posted values
 * cross, and the shape every read of a snapshot's values has by construction
 * (`#ledger/value-cells.ts` valuesOf).
 *
 * @param item - The item's program.
 * @param values - The values given, by response.
 * @param current - The session's current values: its latest attempt's, else none.
 * @param take - The session's take, whose defaults a first attempt's responses start at.
 * @returns Every response's value.
 */
export const everyResponse = (
  item: CompiledItem,
  values: ReadonlyMap<string, Value>,
  current: Option.Option<ReadonlyMap<string, Value>>,
  take: Take,
): ReadonlyMap<string, Value> =>
  new Map(
    [...item.declarations.values()]
      .filter((declaration) => declaration.role === "response")
      .map((declaration) => [
        declaration.identifier,
        values.get(declaration.identifier) ??
          Option.match(current, {
            onNone: () => startOf(declaration, take.defaults),
            onSome: (held) =>
              held.get(declaration.identifier) ?? startOf(declaration, take.defaults),
          }),
      ]),
  );

/**
 * The rows of one item session, by its item document.
 *
 * @param rows - Every session's rows.
 * @param path - The session's item document.
 * @returns Its row, where it has one.
 */
const atPath = <T extends { readonly path: string }>(rows: readonly T[], path: string) =>
  Option.fromNullishOr(rows.find((row) => row.path === path));

/**
 * A pending attempt's replies as its grade reads them: each operator's latest (its greatest
 * `evaluated`), with the feedback recorded with it (empty for none), in operator order.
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
    .map(({ evaluated, operator, score }) => ({
      feedback:
        pending.feedbacks.find((each) => each.operator === operator && each.evaluated === evaluated)
          ?.feedback ?? "",
      operator,
      score,
    }));
};

/**
 * The most a demand's answer may score, as its reply is bounded: its maximum operand's value, else
 * the item's SCORE `normal-maximum`, else none (`@qti-pie/processing` recordedReply).
 *
 * @param demand - The demand.
 * @param item - Its item.
 * @returns The bound, or `undefined`.
 */
const boundOf = (demand: Demand, item: CompiledItem): number | undefined => {
  const { maximum } = demand;

  return maximum !== undefined &&
    maximum.kind === "single" &&
    (maximum.base === "float" || maximum.base === "integer")
    ? Number(maximum.value)
    : item.declarations.get("SCORE")?.normalMaximum;
};

/**
 * A pending attempt's recorded answers in, by its operators' places: each place its grade demands
 * (`demands`, processing's own, by the operator's name the demand carries) with its latest reply
 * ({@link latestReplies}), as that operator records a reply (`@qti-pie/processing`
 * recordedReply) under the demand's bound ({@link boundOf}); and each place a decline was recorded
 * of and no reply, `declined`: every draw of it declined, so no reply is left to wait for. A place
 * with neither stays absent, its demand open. A reply the operator itself declines (a score not
 * finite or outside its bound) is no input; the laws refuse such a reply at its write
 * (`ReplyScore`, "Reply within maximum"), so a recorded one never does.
 *
 * @param pending - The attempt's rows.
 * @param demands - What its grade demands with no answer in.
 * @param item - Its item.
 * @returns Its answers in, by place.
 */
const answersOf = (
  pending: PendingRows,
  demands: readonly Demand[],
  item: CompiledItem,
): ReadonlyMap<number, Evaluation> => {
  const answers = new Map<number, Evaluation>();
  for (const { operator } of pending.declines) {
    answers.set(Number(operator), { kind: "declined" });
  }

  for (const { feedback, operator, score } of latestReplies(pending)) {
    answers.delete(Number(operator));

    const demand = demands.find(({ place }) => BigInt(place) === operator);
    if (demand !== undefined) {
      const answer = recordedReply(demand.operator, {
        feedback,
        maximum: boundOf(demand, item),
        score,
      });
      switch (answer.kind) {
        case "reply": {
          answers.set(Number(operator), { kind: "answered", value: answer.value });
          break;
        }
        case "decline": {
          break;
        }
        default: {
          answer satisfies never;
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
    items.set(member.item, yield* programs.item({ package: rows.package, path: member.path }));
  }
  const test = yield* programs.test({ package: rows.package, path: rows.test }, items);

  return { items, test } as const;
});

/**
 * A sitting's context values, by the test's context declarations.
 *
 * @param test - The test's program.
 * @param contexts - The sitting's context rows.
 * @returns The values.
 */
export const contextOf = (test: CompiledTest, contexts: SubmitRows["contexts"]) =>
  valuesOf(
    [...test.declarations.values()]
      .filter((declaration) => declaration.role === "context")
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
 * The built-in outcome QTI's completion status is (§2.2.2.3), which a processed attempt's
 * `ProcessedAttempt` holds and no value row does.
 */
export const builtInStatus = "completionStatus";

/**
 * The outcomes among an item's values.
 *
 * @param item - The item's program.
 * @param values - Its values.
 * @param processed - Its completion status, where its processing ran, its built-in outcome.
 * @returns Those of its outcome variables., and its completion status
 */
export const outcomesOf = (
  item: CompiledItem,
  values: ReadonlyMap<string, Value>,
  processed: Option.Option<{ readonly completionStatus: string }>,
): ReadonlyMap<string, Value> =>
  new Map([
    ...[...values].filter(([variable]) => item.declarations.get(variable)?.role === "outcome"),
    ...Option.match(processed, {
      onNone: () => [],
      onSome: ({ completionStatus }) => [
        [builtInStatus, textValue("identifier", completionStatus)] as const,
      ],
    }),
  ]);

/**
 * An attempt waiting on a demand as the grader's member: the attempt as its grade read it (its
 * responses, its session as of its read) with the replies recorded so far, so a rebuild of its
 * grade reads what the pending grade did ("Graded on a read").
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
  const read = yield* Option.match(pending.read, {
    onNone: () => Effect.die(new UnreadAttempt({ path: pending.path })),
    onSome: Effect.succeed,
  });
  const responsesDeclared = declaredOf(item, ["response"]);
  const responses: Submitted = yield* Option.match(pending.save, {
    onNone: () =>
      pending.defaulted.length > 0
        ? Effect.succeed<Submitted>({ kind: "default" })
        : Effect.map(valuesOf(responsesDeclared, pending), (values): Submitted => ({
            kind: "posted",
            values,
          })),
    onSome: (save) =>
      Effect.map(valuesOf(responsesDeclared, save), (values): Submitted => ({
        at: { microseconds: save.at },
        kind: "save",
        values,
      })),
  });
  const prior: Prior = yield* Option.match(pending.prior, {
    onNone: () => Effect.succeed<Prior>({ kind: "none" }),
    onSome: (attempt) =>
      Effect.map(valuesOf(declaredOf(item, ["response", "outcome"]), attempt), (values): Prior => ({
        at: { microseconds: attempt.at },
        kind: "processed",
        outcomes: outcomesOf(item, values, attempt.processed),
      })),
  });

  const session = {
    duration: Number(read.duration) / 1_000_000,
    numAttempts: pending.count[0]?.count ?? 0n,
    prior,
    seed,
    take,
  };
  const unanswered = gradeAnswer({
    answered: { kind: "member", ref: ref.identifier, test: scope.test },
    context: scope.context,
    evaluations: new Map(),
    readAt: { microseconds: read.readAt },
    responses,
    session,
  });
  const demands =
    !("failure" in unanswered) && unanswered.result.kind === "pending"
      ? unanswered.result.demands
      : [];

  return {
    evaluations: answersOf(pending, demands, item),
    item,
    ref,
    responses,
    session,
  } satisfies ClosingMember;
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
  const closing = new Set(rows.closing.map(({ path }) => path));
  const closingMembers: ClosingMember[] = [];
  const carried: CarriedMember[] = [];
  const unpresented: { item: CompiledItem; ref: { identifier: string; occurrence: bigint } }[] = [];
  const pendingMembers: ClosingMember[] = [];

  for (const member of rows.members) {
    const item = items.get(member.item);
    if (item === undefined) {
      continue;
    }

    const ref = { identifier: member.item, occurrence: 1n };
    const seed = processingSeed(rows.seed, rows.package, member.item);
    const take = yield* takeOf(test, item, member.item, context, seed);
    const duration = Option.match(atPath(rows.durations, member.path), {
      onNone: () => 0,
      onSome: ({ micros }) => Number(micros) / 1_000_000,
    });
    const numAttempts = Option.match(atPath(rows.counts, member.path), {
      onNone: () => 0n,
      onSome: ({ count }) => count,
    });
    const latest = atPath(rows.attempts, member.path);
    const recorded = declaredOf(item, ["response", "outcome"]);
    const latestValues = yield* Option.match(latest, {
      onNone: () => Effect.succeed(new Map<string, Value>()),
      onSome: (attempt) => valuesOf(recorded, attempt),
    });

    if (closing.has(member.path)) {
      const prior: Prior = Option.match(latest, {
        onNone: () => ({ kind: "none" }),
        onSome: (attempt) =>
          Option.isSome(attempt.processed)
            ? {
                at: { microseconds: attempt.at },
                kind: "processed",
                outcomes: outcomesOf(item, latestValues, attempt.processed),
              }
            : { kind: "none" },
      });
      const session: ItemSession = { duration, numAttempts, prior, seed, take };
      const save = atPath(rows.saves, member.path);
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
    } else if (Option.isSome(latest) && Option.isSome(latest.value.processed)) {
      carried.push({
        duration,
        item,
        numAttempts,
        outcomes: outcomesOf(item, latestValues, latest.value.processed),
        ref,
        responses: new Map(
          [...latestValues].filter(
            ([variable]) => item.declarations.get(variable)?.role === "response",
          ),
        ),
        take,
      });
    } else if (Option.isNone(latest)) {
      unpresented.push({ item, ref });
    } else {
      const pending = yield* Option.match(atPath(rows.pending, member.path), {
        onNone: () => Effect.die(new UnreadAttempt({ path: member.path })),
        onSome: Effect.succeed,
      });
      pendingMembers.push(
        yield* pendingMemberOf(item, ref, take, seed, pending, { context, test }),
      );
    }
  }

  return {
    carried,
    closing: closingMembers,
    context,
    pending: pendingMembers,
    readAt: { microseconds: rows.readAt },
    startedAt: { microseconds: rows.started },
    test,
    testSeed: processingSeed(rows.seed, rows.package, test.identifier),
    unpresented,
  } satisfies SittingInput;
});
