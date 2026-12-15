/**
 * A sitting's part ends graded in TypeScript (the graded PartEnd): the parameters of the end strata
 * of a graded write (`#ledger/grading/writes.schema.ts` closeOf), built from the grades alone
 * ({@link endParamsOf}), the one function that turns the pure grades of the parts an end ends into
 * rows, so no other value reaches the write (G5 §4).
 *
 * An end ends every unended part through the part it names, or, a move into a later part, every
 * unended part before the member it moves to, all at one instant
 * (`#ledger/sitting-programs.schema.ts` endPart, crossedParts). Each part it ends but the test's
 * last is graded on its own (`@qti-pie/processing` gradePart: the members its end closes, each an
 * item ref of the part, and its members whose answer is pending, with no test outcome processing,
 * §5.159.5); where it ends the test's last part, that end is the sitting's (`SittingEnd`), graded
 * once over every member (`gradeSitting`): its closing members the last part's, every earlier
 * part's carried (those the same end graded from their part's grade, the others as the ledger holds
 * them), so the test's outcome processing runs once, after every submission (§5.102, "Run after the
 * end"). Each end's read is its grade's proof (`EndRead`, by the part's place): a completion of a
 * pending grade rebuilds it and checks its digest (`#ledger/grading/completion.ts`).
 *
 * @module
 */
import type * as g from "@bjornpagen/grizzle/schema";
import { gradePart, gradeSitting, proofOf } from "@qti-pie/processing";
import type {
  CarriedMember,
  ClosingMember,
  CompiledItem,
  CompiledTest,
  ItemResult,
  MemberGrade,
  MemberRef,
  Submitted,
} from "@qti-pie/processing";
import type { Value } from "@qti-pie/processing/value.ts";
import { Effect, Option, Schema } from "effect";
import { digestOf, GradeMismatch, gradeParamsOf } from "#ledger/grading/params.ts";
import type { GradedAttempt, GradeParams } from "#ledger/grading/params.ts";
import {
  closed,
  committedOf,
  endsCommittedOf,
  gradedWrite,
  type WriteFailure,
} from "#ledger/grading/shell.ts";
import type { Closed, Committed, Found } from "#ledger/grading/shell.ts";
import {
  builtInStatus,
  sittingInputOf,
  submittedResponsesOf,
} from "#ledger/grading/sitting-input.ts";
import type { Programs, SubmitRows } from "#ledger/grading/sitting-input.ts";
import { rowsOf } from "#ledger/value-cells.ts";
import type { CellRows } from "#ledger/value-cells.ts";
import { itemKeyOf, sameItem } from "#ledger/item-of.ts";
import type { ItemOf } from "#ledger/item-of.ts";

/**
 * The end strata's parameters: the grades' of each attempt the ends write; the members graded on a
 * save, by item document, with the save's instant in microseconds, and those graded on their
 * defaults; each part's end's read, by the part's place; each attempt an end's grade read as
 * pending, by the part's place; and, at the sitting's end, each item session's presented time the
 * grade read, and, where the sitting's grade is done, the run, one row, and the test's outcomes'
 * cells.
 */
export interface EndParams extends GradeParams {
  readonly closedDefaults: readonly ItemOf[];
  readonly closedSaves: readonly (ItemOf & { readonly saved: bigint })[];
  readonly endDurations: SubmitRows["durations"];
  readonly endPending: readonly (ItemOf & {
    readonly at: bigint;
    readonly part: bigint;
  })[];
  readonly endReads: readonly {
    readonly inputDigest: g.Sha256;
    readonly part: bigint;
    readonly readAt: bigint;
  }[];
  readonly run: readonly { readonly stage: bigint }[];
  readonly runFields: CellRows["fields"];
  readonly runMultiples: CellRows["multiples"];
  readonly runOrdereds: CellRows["ordereds"];
  readonly runSingles: CellRows["singles"];
}

/**
 * A member an end closes, as its grade left it: its item ref's identifier, its item's program and
 * document, the responses the end submitted and what it submitted them from (`submitted`: its save,
 * or its defaults, a skip's, reading `cat-skipped-item`), its result, and the instant and the
 * presented time its grade read, in microseconds. What a CAT 1.0 step reports of it at a part's end
 * (`#ledger/cat-step.ts` catEndStep).
 */
export interface EndClosed {
  readonly duration: bigint;
  readonly identifier: string;
  readonly item: CompiledItem;
  readonly package: g.Sha256;
  readonly path: string;
  readonly readAt: bigint;
  readonly responses: ReadonlyMap<string, Value>;
  readonly result: ItemResult;
  readonly submitted: Submitted["kind"];
}

/**
 * A part's end the pure grader could not grade: a stated limit reached or a value no variable may
 * hold (`Failed`), never a grade and never the candidate's, so the end dies on it.
 */
class GradeFailed extends Schema.TaggedError<GradeFailed>()("GradeFailed", {
  reason: Schema.String,
}) {}

/**
 * The end strata's parameters of an end that ends no part: nothing to close, grade or write.
 */
export const noEnd: EndParams = {
  closedDefaults: [],
  closedSaves: [],
  credits: [],
  demands: [],
  endDurations: [],
  endPending: [],
  endReads: [],
  gradedFirst: [],
  gradedOn: [],
  marks: [],
  outcomeFields: [],
  outcomeMultiples: [],
  outcomeOrdereds: [],
  outcomeSingles: [],
  processed: [],
  reads: [],
  rubrics: [],
  run: [],
  runFields: [],
  runMultiples: [],
  runOrdereds: [],
  runSingles: [],
  unscored: [],
};

/**
 * The identifier of the test part holding a member's item ref (`CompiledItemRef.part`).
 *
 * @param test - The test's program.
 * @param ref - The member.
 * @returns The part's identifier, or `undefined` for a ref the test holds none of.
 */
const partOfRef = (test: CompiledTest, ref: MemberRef): string | undefined =>
  test.itemRefs.find((each) => each.identifier === ref.identifier)?.part;

/**
 * A result's outcomes as the ledger holds them of a processed attempt: its declared outcomes and
 * its completion status.
 *
 * @param item - The item's program.
 * @param result - The result.
 * @returns The outcomes.
 */
const outcomesOfResult = (
  item: CompiledItem,
  result: Exclude<ItemResult, { readonly kind: "pending" }>,
): ReadonlyMap<string, Value> =>
  new Map([
    ...[...result.outcomes].filter(
      ([variable]) => item.declarations.get(variable)?.role === "outcome",
    ),
    [builtInStatus, result.completionStatus],
  ]);

/**
 * A member a part's end graded done, carried into the sitting's grade as the ledger then holds it:
 * its outcomes, the built-in completion status among them, its attempts counted, and its responses
 * as its end submitted them ({@link submittedResponsesOf}).
 *
 * @param member - The member as the part's end closed it.
 * @param result - Its result there, done or unscored.
 * @returns The carried member.
 */
const carriedOf = (
  member: ClosingMember,
  result: Exclude<ItemResult, { readonly kind: "pending" }>,
): CarriedMember => ({
  duration: member.session.duration,
  item: member.item,
  numAttempts: result.numAttempts,
  outcomes: outcomesOfResult(member.item, result),
  ref: member.ref,
  responses: submittedResponsesOf(member),
  take: member.session.take,
});

/**
 * The end strata's parameters from the attempts the ends graded and the ends' reads.
 *
 * @param graded - Each attempt graded, once.
 * @param rows - The end's read's row: the sitting's stage and each item session's presented time.
 * @param ends - What the ends graded beside the attempts.
 * @param ends.closedDefaults - Each member graded on its defaults.
 * @param ends.closedSaves - Each member graded on a save, with the save's instant.
 * @param ends.endPending - Each attempt an end's grade read as pending.
 * @param ends.endReads - Each end's read.
 * @param ends.run - The test's outcomes, where the sitting's grade is done.
 * @param ends.sittingEnded - Whether the ends reach the test's last part, the sitting's end.
 * @returns The parameters.
 */
const paramsOf = Effect.fnUntraced(function* paramsOf(
  graded: readonly GradedAttempt[],
  rows: Pick<SubmitRows, "durations" | "stage">,
  ends: Pick<EndParams, "closedDefaults" | "closedSaves" | "endPending" | "endReads"> & {
    readonly run: Option.Option<ReadonlyMap<string, Value>>;
    readonly sittingEnded: boolean;
  },
) {
  const params = yield* gradeParamsOf(graded);
  const run = yield* rowsOf(Option.getOrElse(ends.run, () => new Map<string, Value>()));

  return {
    ...params,
    closedDefaults: ends.closedDefaults,
    closedSaves: ends.closedSaves,
    endDurations: ends.sittingEnded ? rows.durations : [],
    endPending: ends.endPending,
    endReads: ends.endReads,
    run: Option.isSome(ends.run) ? [{ stage: rows.stage }] : [],
    runFields: run.fields,
    runMultiples: run.multiples,
    runOrdereds: run.ordereds,
    runSingles: run.singles,
  } satisfies EndParams;
});

/**
 * A member the write that ends parts grades itself, beside the ends: an answer's, whose attempt the
 * write inserts, so the end's read holds none of it. Its member as its grade read it, its item
 * document and its result.
 */
export interface OwnMember extends ItemOf {
  readonly member: ClosingMember;
  readonly result: ItemResult;
}

/**
 * The grades of an end's read beside the members its write grades itself (`own`, the answer of a
 * CAT 1.0 step that finishes the test, `#ledger/cat-step.ts` CatFinish): each read as its grade
 * left it, in place of what the read holds of its item session, a processed one carried and a
 * pending one pending, so the sitting's grade reads it as the write leaves it; its own grade is
 * the write's, never the end's. A pending one read at an end is that end's
 * (`ownPending`, by the part's place, its instant the write's), never a stored attempt's.
 *
 * @param rows - The end's read's row.
 * @param programs - The compiled programs.
 * @param own - The members the write grades itself.
 * @returns The parameters, the closed members and each own member read as pending; an end that
 *   ends no part, {@link noEnd} and none.
 */
export const endGradesWith = Effect.fnUntraced(function* endGradesWith<E, R>(
  rows: SubmitRows,
  programs: Programs<E, R>,
  own: readonly OwnMember[],
) {
  if (rows.ending.length === 0) {
    return { closed: [], ownPending: [], params: noEnd };
  }

  const read = yield* sittingInputOf(rows, programs);
  const ownItems = new Set(own.map(itemKeyOf));
  const ownRefs = new Set(own.map(({ member }) => member.ref.identifier));
  const elsewhere = (member: { readonly ref: MemberRef }) => !ownRefs.has(member.ref.identifier);
  const input = {
    ...read,
    carried: [
      ...read.carried.filter(elsewhere),
      ...own.flatMap(({ member, result }) =>
        result.kind === "pending" ? [] : [carriedOf(member, result)],
      ),
    ],
    closing: read.closing.filter(elsewhere),
    pending: [
      ...read.pending.filter(elsewhere),
      ...own.flatMap(({ member, result }) => (result.kind === "pending" ? [member] : [])),
    ],
    unpresented: read.unpresented.filter(elsewhere),
  };
  const { context, readAt, test } = input;
  const documents = new Map(
    rows.members.map((member): [string, ItemOf] => [
      member.item,
      { package: member.package, path: member.path },
    ]),
  );
  const documentOf = (ref: MemberRef) => {
    const document = documents.get(ref.identifier);

    return document === undefined
      ? Effect.die(new GradeMismatch({ identifier: ref.identifier, reason: "no member" }))
      : Effect.succeed(document);
  };
  const latestAt = (document: ItemOf) => rows.attempts.find((each) => sameItem(each, document))?.at;
  const durationOf = (document: ItemOf) =>
    rows.durations.find((duration) => sameItem(duration, document))?.micros ?? 0n;
  const identifierOf = (start: bigint) =>
    Option.match(Option.fromNullishOr(rows.parts.find((part) => part.start === start)), {
      onNone: () =>
        Effect.die(new GradeMismatch({ identifier: start.toString(10), reason: "no part" })),
      onSome: ({ part }) => Effect.succeed(part),
    });
  let last = 0n;
  for (const { start } of rows.parts) {
    if (start > last) {
      last = start;
    }
  }

  const ending = rows.ending.map(({ part }) => part).toSorted((a, b) => (a < b ? -1 : 1));
  const graded: GradedAttempt[] = [];
  const gradedItems = new Set(ownItems);
  const ownPending: (ItemOf & { readonly part: bigint })[] = [];
  const closedSaves: EndParams["closedSaves"][number][] = [];
  const closedDefaults: EndParams["closedDefaults"][number][] = [];
  const endReads: EndParams["endReads"][number][] = [];
  const endPending: EndParams["endPending"][number][] = [];
  const carriedFromParts: CarriedMember[] = [];
  /**
   * The members of a part this end ended whose part's grade is pending: those its end closed, an
   * attempt this write inserts, which a completion finds at the end's instant, and those whose
   * answer was pending already, each with its attempt, which the sitting's end reads as pending.
   */
  const pendingClosed: ClosingMember[] = [];
  const pendingAnswered: ClosingMember[] = [];
  const endedHere = new Set<string>();
  const closedOf = (attempts: readonly GradedAttempt[]): readonly EndClosed[] =>
    input.closing.flatMap((member): EndClosed[] => {
      const document = documents.get(member.ref.identifier);
      const attempt =
        document === undefined ? undefined : attempts.find((each) => sameItem(each, document));

      return document === undefined || attempt === undefined
        ? []
        : [
            {
              duration: attempt.duration,
              identifier: member.ref.identifier,
              item: member.item,
              ...document,
              readAt: attempt.readAt,
              responses: submittedResponsesOf(member),
              result: attempt.result,
              submitted: member.responses.kind,
            },
          ];
    });
  const gradedOf = Effect.fnUntraced(function* gradedOf(
    members: readonly MemberGrade[],
    inputDigest: g.Sha256,
    at: bigint,
  ) {
    for (const member of members) {
      const document = yield* documentOf(member.ref);
      if (gradedItems.has(itemKeyOf(document))) {
        continue;
      }

      gradedItems.add(itemKeyOf(document));
      const { saved } = member.read;
      if (saved.kind === "save") {
        closedSaves.push({ ...document, saved: saved.at.microseconds });
      } else if (saved.kind === "default") {
        closedDefaults.push(document);
      }
      graded.push({
        duration: durationOf(document),
        identifier: member.ref.identifier,
        inputDigest,
        ...document,
        prior: member.prior,
        readAt: at,
        result: member.result,
      });
    }
  });
  const pendingOf = Effect.fnUntraced(function* pendingOf(
    members: readonly ClosingMember[],
    part: bigint,
  ) {
    for (const member of members) {
      const document = yield* documentOf(member.ref);
      const at = latestAt(document);
      if (ownItems.has(itemKeyOf(document))) {
        ownPending.push({ ...document, part });
      } else if (at !== undefined) {
        endPending.push({ ...document, at, part });
      }
    }
  });

  for (const start of ending.filter((each) => each !== last)) {
    const part = yield* identifierOf(start);
    endedHere.add(part);
    const closing = input.closing.filter((member) => partOfRef(test, member.ref) === part);
    const pending = input.pending.filter((member) => partOfRef(test, member.ref) === part);
    const grade = gradePart({ closing, context, part, pending, readAt, test });
    if (grade.kind === "failed") {
      return yield* Effect.die(new GradeFailed({ reason: grade.failure.kind }));
    }

    const proof = proofOf(grade);
    const inputDigest = yield* digestOf(proof.inputDigest);
    endReads.push({ inputDigest, part: start, readAt: proof.readAt.microseconds });
    yield* pendingOf(pending, start);
    yield* gradedOf(grade.members, inputDigest, proof.readAt.microseconds);
    const resultOf = (member: ClosingMember) =>
      grade.members.find((each) => each.ref.identifier === member.ref.identifier)?.result;
    for (const member of closing) {
      const result = resultOf(member);
      if (result === undefined || result.kind === "pending") {
        pendingClosed.push(member);
      } else {
        carriedFromParts.push(carriedOf(member, result));
      }
    }
    for (const member of pending) {
      const result = resultOf(member);
      if (result === undefined || result.kind === "pending") {
        pendingAnswered.push(member);
      } else {
        carriedFromParts.push(carriedOf(member, result));
      }
    }
  }

  if (!ending.includes(last)) {
    return {
      closed: closedOf(graded),
      ownPending,
      params: yield* paramsOf(graded, rows, {
        closedDefaults,
        closedSaves,
        endPending,
        endReads,
        run: Option.none(),
        sittingEnded: false,
      }),
    };
  }

  const lastPart = yield* identifierOf(last);
  const stillPending = [
    ...input.pending.filter((member) => {
      const part = partOfRef(test, member.ref);

      return part === undefined || !endedHere.has(part);
    }),
    ...pendingAnswered,
  ];
  const sitting = {
    ...input,
    carried: [...input.carried, ...carriedFromParts],
    closing: input.closing.filter((member) => partOfRef(test, member.ref) === lastPart),
    pending: [...stillPending, ...pendingClosed],
  };
  const grade = gradeSitting(sitting);
  if (grade.kind === "failed") {
    return yield* Effect.die(new GradeFailed({ reason: grade.failure.kind }));
  }

  const proof = proofOf(grade);
  const inputDigest = yield* digestOf(proof.inputDigest);
  endReads.push({ inputDigest, part: last, readAt: proof.readAt.microseconds });
  yield* pendingOf(stillPending, last);
  yield* gradedOf(grade.members, inputDigest, proof.readAt.microseconds);

  return {
    closed: closedOf(graded),
    ownPending,
    params: yield* paramsOf(graded, rows, {
      closedDefaults,
      closedSaves,
      endPending,
      endReads,
      run: grade.kind === "done" ? Option.some(grade.test) : Option.none(),
      sittingEnded: true,
    }),
  };
});

/**
 * The grades of an end's read: the end strata's parameters ({@link endParamsOf}) and each member
 * the end closes as its grade left it ({@link EndClosed}).
 *
 * @param rows - The end's read's row (`#ledger/grading/reads.schema.ts` endInputsOf, moveInputsOf).
 * @param programs - The compiled programs.
 * @returns The parameters and the closed members; an end that ends no part, {@link noEnd} and
 * none.
 */
export const endGradesOf = <E, R>(rows: SubmitRows, programs: Programs<E, R>) =>
  endGradesWith(rows, programs, []);

/**
 * The end strata's parameters from an end's read: each part it ends graded, its own or, the last,
 * the sitting's ({@link endParamsOf} module note).
 *
 * @param rows - The end's read's row (`#ledger/grading/reads.schema.ts` endInputsOf, moveInputsOf).
 * @param programs - The compiled programs.
 * @returns The parameters; an end that ends no part, {@link noEnd}.
 */
export const endParamsOf = <E, R>(rows: SubmitRows, programs: Programs<E, R>) =>
  Effect.map(endGradesOf(rows, programs), ({ params }) => params);

/**
 * A row of an end's read-back `ended` (`#ledger/sitting-programs.schema.ts` endPart): a part the
 * end ended, by its place, in its sitting's candidate session `k`.
 */
export interface EndedPart {
  readonly k: bigint;
  readonly part: bigint;
  readonly stage: bigint;
}

/**
 * What an application's graded end write answers: at least its read-back `ended`, the parts the
 * call ended, which the driver reads as committed or closed (`endsCommittedOf`), so no
 * application's end stands for a committed end without its parts.
 */
export interface PartsEnded {
  readonly ended: readonly EndedPart[];
}

/**
 * A row of a presentation's or a show's read-back `presented`
 * (`#ledger/sitting-programs.schema.ts` presentItem, showTest): the member the call presented, by
 * its item document, in its sitting's candidate session `k`.
 */
export interface PresentedMember {
  readonly k: bigint;
  readonly path: string;
  readonly stage: bigint;
}

/**
 * What an application's graded presentation write answers: at least its read-back `presented`,
 * the member the call presented, which the driver reads as committed or closed (`committedOf`).
 */
export interface MemberPresented {
  readonly presented: readonly PresentedMember[];
}

/**
 * A row of a read-back `moved` (`#ledger/sitting-programs.schema.ts` showTest, enterTest): the
 * moment the call added to its sitting, at its instant, the one row every arm of the move writes.
 */
export interface SittingMoved {
  readonly at: bigint;
  readonly stage: bigint;
}

/**
 * What an application's show write and entry write answer: at least their read-back `moved`, the
 * moment the call added, which the driver reads as committed or closed (`committedOf`). A
 * resumption into a part whose time ran out presents nothing (`presented`, `entered` empty) and
 * still opens the candidate session, so the member presented proves no show or entry: its moment
 * does.
 */
export interface Moved {
  readonly moved: readonly SittingMoved[];
}

/**
 * The application's read and write of a graded move, and the grades between them ({@link
 * endParamsOf}), none where its read is absent.
 *
 * @param call - The application's read and write.
 * @param programs - The compiled programs.
 * @returns The write's outcome, or the stale arm.
 */
const movedGraded = <Outcome, E, W extends WriteFailure, RR, WR, PR>(
  call: {
    readonly read: Effect.Effect<Found<SubmitRows>, E, RR>;
    readonly write: (params: EndParams) => Effect.Effect<Outcome, W, WR>;
  },
  programs: Programs<E, PR>,
) =>
  gradedWrite<Found<SubmitRows>, EndParams, Outcome, E, W, RR, WR, PR>(call, (found) =>
    found.kind === "absent" ? Effect.succeed(noEnd) : endParamsOf(found.rows, programs),
  );

/**
 * Whether an end's read found nothing to end: no open candidate session of the sitting (`absent`),
 * or no unended part through the one it names (`ending` empty). Such an end is closed at its read
 * and never writes: its grade graded no part, so a write the state reopened under (a concurrent
 * entry resuming the sitting) would end parts no grade read and be refused raw by "Ended on a
 * read", where the end is closed (lane LA2's Neon review, 2026-12-15).
 *
 * @param found - The end's read.
 * @returns Whether it ends nothing.
 */
export const endsNothing = (found: Found<SubmitRows>): found is { readonly kind: "absent" } =>
  found.kind === "absent" || found.rows.ending.length === 0;

/**
 * An end through a part, graded in TypeScript: the application's end read
 * (`#ledger/grading/reads.schema.ts` endInputsOf), the pure grades of the parts it ends
 * ({@link endParamsOf}), and the application's graded end write
 * (`#ledger/grading/writes.schema.ts` endPartGradedOf), built from the grades alone, once, a state
 * that moved under the grade answered as stale (`#ledger/grading/shell.ts`). The end submits every
 * member it closes without validation (QTI 3.0.1 §4.6: validate-responses governs an individual
 * part's per-item submission alone), and a stored value passed tier (a) at its save
 * (`#ledger/grading/save.ts`), so an end is never refused: its grades have no refused arm.
 *
 * Its write's read-back `ended` decides what it did (`endsCommittedOf`): the parts it ended,
 * committed, or none, closed, since every row of the end, its close and its grades is gated on an
 * unended part it ends ({@link PartsEnded}): an end that lost to a concurrent end, a move across
 * its parts or a suspension writes nothing and answers closed, never the outcome of a write that
 * ended nothing.
 *
 * @param call - The application's read and write.
 * @param call.read - Its end read, served clocked, its one row `found`, or `absent` where the
 *   sitting has no open candidate session; a read that ends nothing ({@link endsNothing}) is
 *   closed and writes nothing.
 * @param call.write - Its write, given the grades' parameters, answering at least `ended`.
 * @param programs - The compiled programs (`#ledger/grading/programs.ts` programCache).
 * @returns The committed end, every part it ended beside the write's outcome; or the closed arm,
 *   which wrote nothing; or the stale arm.
 */
export const endPartGraded = <Outcome extends PartsEnded, E, W extends WriteFailure, RR, WR, PR>(
  call: {
    readonly read: Effect.Effect<Found<SubmitRows>, E, RR>;
    readonly write: (params: EndParams) => Effect.Effect<Outcome, W, WR>;
  },
  programs: Programs<E, PR>,
) =>
  gradedWrite<
    Found<SubmitRows>,
    EndParams | Closed,
    Committed<readonly [Outcome["ended"][number], ...Outcome["ended"][number][]], Outcome> | Closed,
    E,
    W,
    RR,
    WR,
    PR
  >(
    {
      read: call.read,
      write: (params) =>
        "_tag" in params
          ? Effect.succeed(params)
          : Effect.flatMap(call.write(params), (outcome) =>
              endsCommittedOf(outcome, outcome.ended),
            ),
    },
    (found) => (endsNothing(found) ? Effect.succeed(closed) : endParamsOf(found.rows, programs)),
  );

/**
 * A presentation, which ends every part it leaves, graded in TypeScript: the application's move
 * read (`#ledger/grading/reads.schema.ts` moveInputsOf, `absent` where the move ends no part, whose
 * write is then the move alone), the grades of the parts it ends, and its graded write
 * (`#ledger/grading/writes.schema.ts` presentGradedOf), once, a stale read answered as its own
 * arm.
 *
 * Its write's read-back `presented` decides what it did (`committedOf`): the member it presented,
 * committed, or none, closed: every row of the move is gated on the sitting's open candidate
 * session, so a presentation that lost to the end of the sitting's last part or to a suspension
 * writes nothing and answers closed.
 *
 * @param call - The application's read and write, the write answering at least `presented`.
 * @param programs - The compiled programs.
 * @returns The committed presentation, its one read-back row beside the write's outcome; or the
 *   closed arm, which wrote nothing; or the stale arm.
 */
export const presentGraded = <
  Outcome extends MemberPresented,
  E,
  W extends WriteFailure,
  RR,
  WR,
  PR,
>(
  call: {
    readonly read: Effect.Effect<Found<SubmitRows>, E, RR>;
    readonly write: (params: EndParams) => Effect.Effect<Outcome, W, WR>;
  },
  programs: Programs<E, PR>,
) =>
  movedGraded(
    {
      read: call.read,
      write: (params) =>
        Effect.flatMap(call.write(params), (outcome) => committedOf(outcome, outcome.presented)),
    },
    programs,
  );

/**
 * A page's show of a member, graded in TypeScript: a suspended sitting's resumption presenting it,
 * or, in an open candidate session, the move to it, which ends every part it leaves: the
 * application's move read, the grades of the parts it ends, and its graded write
 * (`#ledger/grading/writes.schema.ts` showGradedOf), once, a stale read answered as its own arm.
 *
 * Its write's read-back `moved` decides what it did (`committedOf`): the moment it added,
 * committed, or none, closed: a sitting never entered or ended is neither arm's
 * ({@link Moved}).
 *
 * @param call - The application's read and write, the write answering at least `moved`.
 * @param programs - The compiled programs.
 * @returns The committed show, its one moment beside the write's outcome; or the closed arm, which
 *   wrote nothing; or the stale arm.
 */
export const showGraded = <Outcome extends Moved, E, W extends WriteFailure, RR, WR, PR>(
  call: {
    readonly read: Effect.Effect<Found<SubmitRows>, E, RR>;
    readonly write: (params: EndParams) => Effect.Effect<Outcome, W, WR>;
  },
  programs: Programs<E, PR>,
) =>
  movedGraded(
    {
      read: call.read,
      write: (params) =>
        Effect.flatMap(call.write(params), (outcome) => committedOf(outcome, outcome.moved)),
    },
    programs,
  );
