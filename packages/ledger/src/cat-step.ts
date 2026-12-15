/**
 * A CAT 1.0 step of a sitting (docs/cat/qti-bridge.md): what an answer, or a start, makes of the
 * sitting's candidate sessions, computed between the write's read (`#ledger/cat-reads.schema.ts`
 * catInputsOf) and the write itself, every engine called in process (`#ledger/cat/seam.ts`). A
 * step is the rows of its write's CAT strata (`#ledger/cat-writes.ts` CatParams) and the member
 * the write presents next, which the engine, not the candidate, decides.
 *
 * - **Entering a section** ({@link catStartStep}, or an answer to the last member before it): its
 *   request, on the registration usable now, with the child's PNP and the prior data the
 *   application gives it, and `createSession`; a success is the session, its first stage, and the
 *   stage's first effective item presented and placed. With no usable registration the session ends
 *   `unavailable` and no engine is called; a failure or an invalid answer ends it `abandoned`, an
 *   `unknownobject` `section` (reading `cat-unknownobject`), each with its incident, and the
 *   candidate moves past the section (reading `cat-engine-failure`). The step writes no
 *   registration's row: the registration an `unknownobject` finds the engine holds no more is the
 *   application's to retire after the write (`#ledger/cat-reads.schema.ts` catUnknownSectionsOf;
 *   ruling B8).
 * - **An answer in a section** ({@link catAnswerStep}): the stage's next effective item while the
 *   stage has presented fewer than its count (readings `cat-repeats`, `cat-stage-length`); after
 *   its last, the submission (reading `cat-flow`), every item it reports processed (a delivered
 *   pool item's processing awaits no evaluation, "Delivered shape", reading
 *   `cat-processed-before-submit`): its report (`#ledger/cat-report.ts`), `submitResults`, and on a
 *   success its outcomes and context in the engine's datestamp order (reading
 *   `cat-engine-outcomes`) and the next stage, or the session's end `engine` where it stages
 *   nothing (reading `cat-session-end`); an `unknownobject` ends it `lost`, a failure or an invalid
 *   answer `abandoned`.
 * - **Aborting a session** qti-pie ends (`abandoned` after a submission, `platform`, `withdrawn`):
 *   the `endSession` it owes, sent in the step that ends it (reading `cat-end-operations`), its
 *   `CatSessionAbort`, or its incident where it failed, never sent again.
 * - **Ending a part** ({@link catEndStep}, reading `cat-part-end`): each live session of a section of
 *   a part the end ends. An administration's end (`PartEnd.by` `event`) ends it `withdrawn`, its
 *   `endSession` sent, nothing more reported; the candidate's (or a time run out) claims the
 *   closing submission (`CatSubmissionClosing`) of every item it presented, the end's closed items
 *   as the end's grade left them, and ends it `platform` after its answer unless the engine ended
 *   it, or ends it `platform` at once where every item it presented was reported. The end places
 *   every static member it leaves after no open adaptive section, presenting none: the part is
 *   over, so its sections hold the sequence no more, live or not ("Members placed").
 * - **A registration ended mid-section**: a session whose registration the step's read finds ended
 *   calls nothing more and ends `section` where it would have called. One that ends after the read
 *   refuses the call's write, which reads the end again under the end row's lock (`CatSessionCall`,
 *   `#ledger/cat-writes.ts`), as stale, and the write's retry reads it ended.
 * - **Moving past a section**: the write that ends a session places the static members after it, up
 *   to the next adaptive section, in the test's order (a shuffling section's by rank, as the take
 *   ranks them), and presents the first of them, or enters the next section where none stands
 *   between.
 * - **Finishing the test** ({@link CatFinish}): where nothing follows the section, no member and no
 *   part, the write that ends its session ends the sitting too, every part of its test not ended,
 *   at the session's end's instant, by the delivery's expected event (`PartEnd.by` `event`, QTI
 *   3.0.1 §2.5: "in response to some expected event, such as the end of a test"), graded as any end
 *   of the test's last part, the sitting's, with the step's answer as the write grades it
 *   (`#ledger/grading/end.ts` endGradesWith), so the sitting settles and turns final in that write
 *   (`#ledger/grading/writes.schema.ts` finishEndOf). Nobody is left to submit it: a `candidate`
 *   end would claim a submission the candidate never made and hold the end to the part's minimum
 *   time (`#ledger/delivery.ts` "Ended past its minimum"), which binds the candidate alone. No
 *   session lives at it, so it withdraws none, unlike an administration's end of a sitting nobody
 *   finished (`#ledger/cat-session-laws.schema.ts`).
 *
 * Nothing is sent twice (reading `cat-not-idempotent`): a call's write commits its claim with its
 * answer, or neither. A read the step finds inconsistent with the sitting's laws is a defect
 * ({@link CatStepBroken}), never the candidate's. An answer's step is driven by its graded write
 * (`#ledger/grading/answer.ts` answerItem), a start's by {@link catStart}, after its take's write,
 * or by {@link catOpen}, in it: the take's sitting read before the write, under the seed the
 * caller draws and gives both the take and the read, the engine called in process and its answer
 * the write's parameters ({@link catOpenParamsOf}), so a sitting is taken and entered in one write
 * (metis's open, SERVE D46).
 *
 * @module
 */
import { nameHexOf } from "@qti-pie/qti/qti/limits.ts";
import { declaredAs, gradeSitting, processingSeed, startOf } from "@qti-pie/processing";
import type { AnswerGrade, CompiledTest, MemberRef, Submitted } from "@qti-pie/processing";
import { readValue } from "@qti-pie/processing/lexical.ts";
import type { Value, ValueType } from "@qti-pie/processing/value.ts";
import * as gRun from "@bjornpagen/grizzle/run";
import type { AccessForAllPnp } from "@qti-pie/afa-pnp/model.ts";
import { writePnpDocument } from "@qti-pie/afa-pnp/write.ts";
import { choiceSequences, shuffleSeed } from "@qti-pie/plate";
import { Effect, Option, Schema } from "effect";
import { Base64 } from "effect/encoding";
import { CatEngineUnbound } from "#ledger/cat/registrations.ts";
import type { CatIncidentKindTerm, CatSessionEndBy } from "#ledger/cat/rosters.schema.ts";
import { baseTypeTerms, CatEngines, stated, unstated } from "#ledger/cat/seam.ts";
import type {
  BaseTypeTerm,
  CardinalityTerm,
  CatSessionOperationTerm,
  OutcomeVariable,
  Reported,
  Section,
  SessionState,
  Stated,
  ViewTerm,
} from "#ledger/cat/seam.ts";
import { effectiveStage, stageCount } from "#ledger/cat/stage.ts";
import {
  checkEndSession,
  checkSubmitResults,
  compareInstants,
  draftCreateSession,
} from "#ledger/cat/validate.ts";
import type {
  CheckedIncident,
  Datestamp,
  ValidAssessmentResult,
  ValidStage,
} from "#ledger/cat/validate.ts";
import { mergedOf, mergedRowsOf } from "#ledger/cat-merge.ts";
import type {
  OutcomeBaseType,
  OutcomeInterpretation,
  OutcomeLongInterpretation,
  OutcomeMasteryValue,
  OutcomeNormalMaximum,
  OutcomeNormalMinimum,
} from "#ledger/cat-sessions.schema.ts";
import type { MergedOutcome, MergeScope } from "#ledger/cat-merge.ts";
import { catValuesOf, itemResultOf, testResultOf } from "#ledger/cat-report.ts";
import type { AnsweredItem, ReportedItem, SkippedItem } from "#ledger/cat-report.ts";
import { noCat } from "#ledger/cat-writes.ts";
import type { CatParams } from "#ledger/cat-writes.ts";
import { endGradesOf, endGradesWith, endsNothing } from "#ledger/grading/end.ts";
import type { EndClosed, EndParams, OwnMember, PartsEnded } from "#ledger/grading/end.ts";
import type { SumValueOf } from "#ledger/scalars.ts";
import {
  closed as closedArm,
  committedOf,
  endsCommittedOf,
  gradedWrite,
  type WriteFailure,
} from "#ledger/grading/shell.ts";
import type { Closed, Committed, Found } from "#ledger/grading/shell.ts";
import {
  builtInStatus,
  declaredOf,
  fedValueOf,
  sittingInputOf,
  sittingProgramsFor,
  takeOf,
} from "#ledger/grading/sitting-input.ts";
import type { FedRows, Programs, SubmitRows } from "#ledger/grading/sitting-input.ts";
import { cellOf, valuesOf } from "#ledger/value-cells.ts";
import { itemKeyOf, sameItem } from "#ledger/item-of.ts";
import type { ItemOf } from "#ledger/item-of.ts";

/**
 * How a candidate session ended (`CatSessionEndBy`).
 */
type EndBy = keyof typeof CatSessionEndBy.value;

/**
 * A variable an engine fed, at its latest feed, as the CAT read gives it
 * (`#ledger/cat-reads.schema.ts` keptTest, keptItems): its identifier (`target`) and its feed's
 * values, and the outcome that fed it, by its section, submission and number, with its name
 * (`identifier`, the target's or the name a `variable-identifier-ref` maps), its cardinality and
 * what else the engine gave it.
 */
export interface KeptRows extends FedRows {
  readonly baseType: SumValueOf<typeof OutcomeBaseType.arms>;
  readonly cardinality: CardinalityTerm;
  readonly identifier: string;
  readonly interpretation: SumValueOf<typeof OutcomeInterpretation.arms>;
  readonly longInterpretation: SumValueOf<typeof OutcomeLongInterpretation.arms>;
  readonly masteryValue: SumValueOf<typeof OutcomeMasteryValue.arms>;
  readonly normalMaximum: SumValueOf<typeof OutcomeNormalMaximum.arms>;
  readonly normalMinimum: SumValueOf<typeof OutcomeNormalMinimum.arms>;
  readonly o: bigint;
  readonly s: bigint;
  readonly section: bigint;
  readonly views: readonly { readonly view: ViewTerm }[];
}

/**
 * The CAT read's row (`#ledger/cat-reads.schema.ts` catInputsOf), as a step reads it: the sitting,
 * its seed, its test's members, parts and shape, its parts ended, its places and ranks, its
 * sections' registrations, its candidate sessions' rows, each by its section's place, its item
 * sessions' latest attempts, its context values, its pending attempts and its start, the variables
 * its engines fed at their latest feeds, the prior data the application gives each section, the
 * instant of the read each item session's latest attempt was graded on (`graded`), and the read's
 * instant.
 */
export interface CatRows {
  readonly adaptive: readonly { readonly section: bigint }[];
  readonly attempts: SubmitRows["attempts"];
  readonly child: string;
  readonly contexts: SubmitRows["contexts"];
  readonly counts: SubmitRows["counts"];
  readonly durations: SubmitRows["durations"];
  readonly ends: readonly { readonly by: EndBy; readonly s: bigint; readonly section: bigint }[];
  readonly graded: readonly (ItemOf & { readonly readAt: bigint })[];
  readonly incidents: readonly { readonly i: bigint; readonly section: bigint }[];
  readonly keptItems: readonly (KeptRows & ItemOf)[];
  readonly keptTest: readonly (KeptRows & { readonly engine: string })[];
  readonly linear: readonly { readonly start: bigint }[];
  readonly members: readonly (ItemOf & {
    readonly item: string;
    readonly part: bigint;
    readonly section: bigint;
    readonly start: bigint;
  })[];
  readonly package: gRun.Sha256;
  readonly partEnds: readonly { readonly part: bigint }[];
  readonly parts: SubmitRows["parts"];
  readonly pending: SubmitRows["pending"];
  readonly places: readonly (ItemOf & { readonly place: bigint })[];
  readonly priorData: readonly {
    readonly k: bigint;
    readonly key: string;
    readonly section: bigint;
    readonly value: string;
  }[];
  readonly ranks: readonly (ItemOf & { readonly rank: gRun.Sha256 })[];
  readonly readAt: bigint;
  readonly registrations: readonly {
    readonly engine: string;
    readonly identifier: string;
    readonly n: bigint;
    readonly section: bigint;
  }[];
  readonly reported: readonly (ItemOf & { readonly section: bigint })[];
  readonly requests: readonly { readonly section: bigint }[];
  readonly seed: string;
  readonly sessions: readonly {
    readonly engine: string;
    readonly identifier: string;
    readonly section: bigint;
  }[];
  readonly shuffled: readonly { readonly section: bigint }[];
  readonly stage: bigint;
  readonly stageItems: readonly {
    readonly i: bigint;
    readonly item: string;
    readonly s: bigint;
    readonly section: bigint;
  }[];
  readonly stageLengths: readonly {
    readonly length: bigint;
    readonly s: bigint;
    readonly section: bigint;
  }[];
  readonly stages: readonly { readonly s: bigint; readonly section: bigint }[];
  readonly started: readonly { readonly at: bigint }[];
  readonly states: readonly {
    readonly s: bigint;
    readonly section: bigint;
    readonly state: string;
  }[];
  readonly test: string;
  readonly unlimited: readonly { readonly start: bigint }[];
  readonly usable: readonly { readonly section: bigint }[];
}

/**
 * A section's registration as a session's calls name it: its engine and identifier, its number,
 * and the section it registers, by the test's package and document and the section's place.
 */
export interface SectionRef {
  readonly engine: string;
  readonly identifier: string;
  readonly n: bigint;
  readonly path: string;
  readonly section: bigint;
  readonly testPackage: gRun.Sha256;
}

/**
 * What a step reads beside its row, each a call of the application's: whether an engine returned an
 * identifier before (`#ledger/cat-reads.schema.ts` catLuidOf), the child's PNP ({@link ChildPnp}:
 * `stated`, one profile, AfA PNP IM §3.1, or `unstated` where the application holds none for the
 * child, reading `cat-pnp-demographics-prior`), the compiled programs, and the `Section` a
 * registration sent (`#ledger/cat/registrations.ts` catSectionOf of its files).
 */
/**
 * A child's PNP as the application holds it, where it enters a CAT section's request: `stated`,
 * one profile (AfA PNP IM §3.1), sent as the request's `personalNeedsAndPreferences` and recorded
 * by its digest, or `unstated`, the application holding none for the child, which sends none.
 */
export type ChildPnp =
  | { readonly kind: "stated"; readonly pnp: AccessForAllPnp }
  | { readonly kind: "unstated" };

export interface CatEnv<E, R> {
  /**
   * Whether the session's own learner already holds a CAT session under this engine's identifier:
   * the read is learner-scoped (`#ledger/cat-reads.schema.ts` catLuidOf), and reuse across learners
   * is refused at the write by CatSession's (engine, identifier) key, whatever the read saw.
   */
  readonly luidTaken: (child: string, engine: string, luid: string) => Effect.Effect<boolean, E, R>;
  readonly pnpOf: (child: string) => Effect.Effect<ChildPnp, E, R>;
  readonly programs: Programs<E, R>;
  readonly sectionOf: (registration: SectionRef) => Effect.Effect<Section, E, R>;
}

/**
 * A PNP as a `createSession` request carries it (IM §7.1.15.1, "Base64 encoded XML ... AfA PNP 3.0
 * XML Binding"; reading `cat-pnp-demographics-prior`): afa-pnp's canonical text of the profile as
 * an `access-for-all-pnp` document, in UTF-8, its Base64 in RFC 4648's alphabet with padding and
 * no line breaks, and the SHA-256 of those UTF-8 bytes, which `CatSessionPnp` keeps.
 *
 * @param profile - The child's PNP.
 * @returns The text sent and its digest.
 */
const sentPnpOf = (
  profile: AccessForAllPnp,
): { readonly digest: gRun.Sha256; readonly text: string } => {
  const bytes = new TextEncoder().encode(writePnpDocument({ _tag: "access-for-all-pnp", profile }));
  return { digest: gRun.Sha256.ofBytes(bytes), text: Base64.encode(bytes) };
};

/**
 * An item a submission reports as its close leaves it, before the report adds what its page showed
 * (an answered item's choice sequences, `#ledger/cat-report.ts` ReportedItem).
 */
type ClosedItem = Omit<AnsweredItem, "choiceSequences"> | SkippedItem;

/**
 * An item a submission reports as its close leaves it, by what its closing attempt submitted
 * (reading `cat-skipped-item`): skipped where it submitted its defaults (`DefaultSubmission`),
 * answered, with its responses, where it submitted a save or posted responses.
 *
 * @param closed - What every reported item holds.
 * @param submitted - What its closing attempt submitted.
 * @param responses - Its responses, as its closing attempt holds them.
 * @returns The item.
 */
const closedItemOf = (
  closed: Omit<SkippedItem, "kind">,
  submitted: Submitted["kind"],
  responses: ReadonlyMap<string, Value>,
): ClosedItem => {
  switch (submitted) {
    case "default": {
      return { ...closed, kind: "skipped" };
    }
    case "posted":
    case "save": {
      return { ...closed, kind: "answered", responses };
    }
  }
};

/**
 * An answer's result, admitted.
 */
export type Admitted = Exclude<AnswerGrade["result"], { readonly kind: "refused" }>;

/**
 * The member a write presents next, by its item ref: `next`, that member, or `last`, where none
 * follows (the candidate named none, nothing follows a section, or a start presents the member the
 * take places first). Decided where the next member is read.
 */
export type NextMember =
  | { readonly kind: "next"; readonly item: string }
  | { readonly kind: "last" };

/**
 * A write's `next` relation, the rows its served statement takes
 * (`#ledger/grading/writes.schema.ts`): the member's one row, or none where it is the last.
 *
 * @param next - The next member.
 * @returns The rows.
 */
export const nextRowsOf = (next: NextMember): readonly { readonly item: string }[] =>
  next.kind === "last" ? [] : [{ item: next.item }];

/**
 * The answer a step follows, as its write records it: the answered member's item document, its
 * presented time in microseconds, the responses graded and the grade's result, what the candidate
 * submitted (`default`, a skip, reading `cat-skipped-item`, or `posted`), the instant the answer
 * was read, and the member the candidate named next.
 */
export interface CatAnswered extends ItemOf {
  readonly duration: bigint;
  readonly next: NextMember;
  readonly readAt: bigint;
  readonly responses: ReadonlyMap<string, Value>;
  readonly result: Admitted;
  readonly submitted: Submitted["kind"];
}

/**
 * The test's end a step makes where nothing follows the session of its last adaptive section (the
 * module's "Finishing the test"): the end read its write grades (`#ledger/grading/end.ts`
 * endGradesWith), every part of the sitting's test not ended yet, as the write leaves the sitting
 * (its members placed, the variables its engines fed in force), at the instant its step read; and
 * the section's place.
 */
export interface CatFinish {
  readonly rows: SubmitRows;
  readonly section: bigint;
}

/**
 * Whether a step finished the test: `finished`, with the test's end ({@link CatFinish}), or
 * `unfinished`, the sitting going on.
 */
export type CatFinishing =
  | { readonly kind: "finished"; readonly finish: CatFinish }
  | { readonly kind: "unfinished" };

/**
 * A step's move: the member its write presents next, by its item ref, none where nothing follows,
 * the rows of the write's CAT strata, and whether it finished the test.
 */
export interface CatMove {
  readonly finish: CatFinishing;
  readonly next: NextMember;
  readonly params: CatParams;
}

/**
 * What a CAT step makes of an answer or a start: `decided`, the engine's move, or `undecided`,
 * the step not the engine's, so the answer moves as the candidate named and a start presents the
 * take's first member.
 */
export type CatStep =
  | { readonly kind: "decided"; readonly move: CatMove }
  | { readonly kind: "undecided" };

/**
 * The step that decides nothing.
 */
export const undecided: CatStep = { kind: "undecided" };

/**
 * A step's move as the step's decision, `undecided` where the step names no next member.
 *
 * @param next - The next member, none where the step is not the engine's.
 * @param moveOf - The move to the next member.
 * @returns The step.
 */
const stepOfNext = (
  next: Option.Option<NextMember>,
  moveOf: (next: NextMember) => CatMove,
): CatStep =>
  Option.match(next, {
    onNone: () => undecided,
    onSome: (each) => ({ kind: "decided", move: moveOf(each) }),
  });

/**
 * A sitting's CAT rows that break its laws (a stage its presented items do not follow, a pool
 * item missing, a presented item with no attempt): the ledger's defect, never the candidate's.
 */
export class CatStepBroken extends Schema.TaggedError<CatStepBroken>()("CatStepBroken", {
  reason: Schema.String,
}) {}

/**
 * A run of the test's outcome processing at a submission's claim the pure grader could not make:
 * a stated limit reached or a value no variable may hold, never the candidate's, so the step dies
 * on it, as an end's grade does (`#ledger/grading/end.ts`).
 */
export class ClaimRunFailed extends Schema.TaggedError<ClaimRunFailed>()("ClaimRunFailed", {
  reason: Schema.String,
}) {}

/**
 * The CAT strata's rows as a step accumulates them.
 */
type StepParams = { -readonly [K in keyof CatParams]: CatParams[K][number][] };

/**
 * A finish's parameters (`#ledger/grading/writes.schema.ts` finishEndOf): the end strata's rows of
 * the parts it ends, as its grade builds them (`#ledger/grading/end.ts` EndParams), each part's
 * end's read, each stored attempt that grade read as pending, each member's presented time and the
 * test's outcome run; `finish`, the section past which nothing follows, one row where the step
 * finished the test, none else; and `finishPending`, the write's own attempt, where that grade read
 * it as pending, by the part's place, its instant the write's.
 */
export type FinishParams = Pick<
  EndParams,
  | "endDurations"
  | "endPending"
  | "endReads"
  | "run"
  | "runFields"
  | "runMultiples"
  | "runOrdereds"
  | "runSingles"
> & {
  readonly finish: readonly { readonly section: bigint }[];
  readonly finishPending: readonly (ItemOf & { readonly part: bigint })[];
};

/**
 * The parameters of a write that finishes no test.
 */
export const noFinish: FinishParams = {
  endDurations: [],
  endPending: [],
  endReads: [],
  finish: [],
  finishPending: [],
  run: [],
  runFields: [],
  runMultiples: [],
  runOrdereds: [],
  runSingles: [],
};

/**
 * A start's parameters (`#ledger/grading/writes.schema.ts` catStartGradedOf): the rows of its CAT
 * strata, its finish's ({@link FinishParams}), and the member it presents, by its item ref, none
 * where it presents the member the take places first, which no step decides, or where nothing
 * follows the section it failed to enter.
 */
export type CatStartParams = CatParams &
  FinishParams & { readonly next: readonly { readonly item: string }[] };

/**
 * A step's rows before any call.
 *
 * @returns Every relation empty.
 */
const freshParams = (): StepParams => ({
  catAborts: [],
  catAnswers: [],
  catCalls: [],
  catClosings: [],
  catContexts: [],
  catEnds: [],
  catIncidentDescriptions: [],
  catIncidentInvalids: [],
  catIncidentMinors: [],
  catIncidentStatuses: [],
  catIncidents: [],
  catItemOutcomeLatest: [],
  catOutcomeBaseTypes: [],
  catOutcomeFeeds: [],
  catOutcomeIgnored: [],
  catOutcomeInterpretations: [],
  catOutcomeItems: [],
  catOutcomeLongInterpretations: [],
  catOutcomeMasteryValues: [],
  catOutcomeNormalMaximums: [],
  catOutcomeNormalMinimums: [],
  catOutcomeValueFields: [],
  catOutcomeValues: [],
  catOutcomeViews: [],
  catOutcomes: [],
  catPlaces: [],
  catPnps: [],
  catPriorData: [],
  catRanks: [],
  catReported: [],
  catRequests: [],
  catSessions: [],
  catStageItems: [],
  catStageLengths: [],
  catStages: [],
  catStates: [],
  catSubmissions: [],
  catTestOutcomeLatest: [],
});

/**
 * Two bigints' order.
 *
 * @param a - The one.
 * @param b - The other.
 * @returns Negative, zero or positive.
 */
const byBig = (a: bigint, b: bigint): number => (a < b ? -1 : a > b ? 1 : 0);

/**
 * Two texts' order, by code unit.
 *
 * @param a - The one.
 * @param b - The other.
 * @returns Negative, zero or positive.
 */
const byText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/**
 * A defect of the sitting's rows.
 *
 * @param reason - What broke.
 * @returns The defect, as a dying effect.
 */
const broken = (reason: string) => Effect.die(new CatStepBroken({ reason }));

/**
 * The code that answers for an engine, by its roster name.
 *
 * @param engine - The engine's roster name.
 * @returns The engine, or `CatEngineUnbound`.
 */
const engineOf = (engine: string) =>
  Effect.gen(function* boundEngine() {
    const engines = yield* CatEngines;
    const bound = engines.get(engine);
    if (bound === undefined) {
      return yield* new CatEngineUnbound({ engine });
    }

    return bound;
  });

/**
 * An outcome's key in a sitting's step: its section's place, its submission and its number.
 */
interface OutcomeAt {
  readonly o: bigint;
  readonly s: bigint;
  readonly section: bigint;
}

/**
 * Whether two rows are of one outcome.
 *
 * @param at - The one's key.
 * @returns Whether the other's is the same.
 */
const sameOutcome =
  (at: OutcomeAt) =>
  (each: OutcomeAt): boolean =>
    each.section === at.section && each.s === at.s && each.o === at.o;

/**
 * A sitting's end or move read with the variables a CAT step fed in force: each variable whose
 * latest feed the step put (`CatTestOutcomeLatest`, `CatItemOutcomeLatest`) at that feed's values,
 * as the write leaves them, so an end the write also grades reads the engines' latest values
 * (reading `cat-processing-order`), every other at the read's.
 *
 * @param rows - The read's row.
 * @param params - The step's rows.
 * @returns The row, its fed variables the write's.
 */
export const withFed = (rows: SubmitRows, params: CatParams): SubmitRows => {
  const fedRowsOf = (at: OutcomeAt, target: string): FedRows => {
    const here = sameOutcome(at);

    return {
      fields: params.catOutcomeValueFields.filter(here).map(({ field, v }) => ({ field, v })),
      target,
      values: params.catOutcomeValues.filter(here).map(({ v, value }) => ({ v, value })),
    };
  };

  return {
    ...rows,
    fedItems: [
      ...rows.fedItems.filter(
        (each) =>
          !params.catItemOutcomeLatest.some(
            (put) => sameItem(put, each) && put.target === each.target,
          ),
      ),
      ...params.catItemOutcomeLatest.map((put) => ({
        ...fedRowsOf(put, put.target),
        package: put.package,
        path: put.path,
      })),
    ],
    fedTest: [
      ...rows.fedTest.filter(
        (each) => !params.catTestOutcomeLatest.some((put) => put.target === each.target),
      ),
      ...params.catTestOutcomeLatest.map((put) => fedRowsOf(put, put.target)),
    ],
  };
};

/**
 * A reported outcome variable's type, as its merge reads it (IM §7.1.9): its cardinality, and its
 * base type where it is no record.
 *
 * @param variable - The outcome variable.
 * @returns Its type.
 */
const reportedTypeOf = (variable: OutcomeVariable): ValueType =>
  variable.cardinality === "record"
    ? { cardinality: "record" }
    : { base: variable.baseType, cardinality: variable.cardinality };

/**
 * A step over a sitting's CAT row: its state as the write's earlier calls leave it, and the calls
 * that move it, each adding its rows.
 *
 * @param env - What the step reads beside its row.
 * @param rows - The CAT read's row.
 * @returns The step's moves and its rows.
 */
const stepOf = <E, R>(env: CatEnv<E, R>, rows: CatRows) => {
  const params = freshParams();
  const adaptive = rows.adaptive.map(({ section }) => section).toSorted(byBig);
  const adaptiveSet = new Set(adaptive);
  const shuffled = new Set(rows.shuffled.map(({ section }) => section));
  const usable = new Set(rows.usable.map(({ section }) => section));
  const ranks = new Map(rows.ranks.map((each) => [itemKeyOf(each), each.rank.toHex()]));
  const placed = new Map(rows.places.map((each) => [itemKeyOf(each), each.place]));
  const entered = new Set([...rows.requests, ...rows.ends].map(({ section }) => section));
  const ended = new Set(rows.ends.map(({ section }) => section));
  const called = new Set<bigint>();
  const owners = new Map(rows.keptTest.map(({ engine, target }) => [target, engine]));
  /**
   * The members the write grades before a claim: an answer's, and those a part's end closes.
   */
  const own: EndClosed[] = [];
  /**
   * The section past which the step finished the test ({@link movePast}), where it did.
   */
  let finished: bigint | undefined;
  const lastIncident = new Map<bigint, bigint>();
  for (const { i, section } of rows.incidents) {
    if (i > (lastIncident.get(section) ?? 0n)) {
      lastIncident.set(section, i);
    }
  }

  let last = rows.places.reduce((max, { place }) => (place > max ? place : max), 0n);

  type Member = CatRows["members"][number];

  /**
   * A section's pool items: the members whose section it is.
   *
   * @param section - The section's place.
   * @returns Its pool items.
   */
  const poolOf = (section: bigint) => rows.members.filter((member) => member.section === section);

  /**
   * The order the take places static members in (`#ledger/sitting-programs.schema.ts` takenCounts):
   * by item ref, but a shuffling section's members at the section's place, by rank among
   * themselves.
   *
   * @param a - The one.
   * @param b - The other.
   * @returns Negative, zero or positive.
   */
  const inTestOrder = (a: Member, b: Member): number =>
    byBig(
      shuffled.has(a.section) ? a.section : a.start,
      shuffled.has(b.section) ? b.section : b.start,
    ) ||
    byText(ranks.get(itemKeyOf(a)) ?? "", ranks.get(itemKeyOf(b)) ?? "") ||
    byBig(a.start, b.start);

  /**
   * Place a member next in the sitting's order, ranked where its section shuffles.
   *
   * @param member - The member.
   */
  const place = (member: Member): void => {
    const prior = last;
    last += 1n;
    placed.set(itemKeyOf(member), last);
    params.catPlaces.push({
      package: member.package,
      path: member.path,
      place: last,
      prior,
      ref: member.start,
      section: member.section,
    });
    if (shuffled.has(member.section)) {
      params.catRanks.push({
        package: member.package,
        path: member.path,
        ref: member.start,
        section: member.section,
      });
    }
  };

  /**
   * Present a section's pool item: placed now, the write's next member.
   *
   * @param section - The section's place.
   * @param item - The item's identifier, as its engine staged it.
   * @returns The next member.
   */
  const present = (section: bigint, item: string | undefined): Effect.Effect<NextMember> => {
    const member = poolOf(section).find((each) => each.item === item);
    if (member === undefined) {
      return broken(`section ${section} presents ${String(item)}, which is none of its pool`);
    }

    place(member);
    return Effect.succeed({ item: member.item, kind: "next" });
  };

  /**
   * Record an answer that is no plain success as its session's next incident: its kind, its status
   * where it carried one, its code minor fields in order, its description, and the rule it broke
   * where it was invalid (reading `cat-status`).
   *
   * @param section - The session's section.
   * @param operation - The call answered.
   * @param checked - The checked answer, a warning, a failure or invalid.
   */
  const incident = (
    section: bigint,
    operation: CatSessionOperationTerm,
    checked: CheckedIncident,
  ) => {
    const i = (lastIncident.get(section) ?? 0n) + 1n;
    lastIncident.set(section, i);
    const at = { i, section };
    const kind: CatIncidentKindTerm =
      checked.outcome === "invalid" || checked.outcome === "warning" ? checked.outcome : "failure";
    params.catIncidents.push({ ...at, kind, operation });
    if (checked.outcome === "invalid") {
      params.catIncidentInvalids.push({ ...at, rule: checked.rule });
    }

    if ("status" in checked) {
      const { status } = checked;
      params.catIncidentStatuses.push({
        ...at,
        codeMajor: status.codeMajor,
        severity: status.severity,
      });
      for (const [index, field] of status.codeMinor.entries()) {
        params.catIncidentMinors.push({
          ...at,
          field: field.name,
          m: BigInt(index + 1),
          value: field.value,
        });
      }

      if (status.description.kind === "stated") {
        params.catIncidentDescriptions.push({ ...at, text: status.description.value });
      }
    }
  };

  /**
   * End a section's session after `s` submissions.
   *
   * @param section - The section's place.
   * @param by - How it ended.
   * @param s - Its submissions.
   */
  const end = (section: bigint, by: EndBy, s: bigint): void => {
    entered.add(section);
    ended.add(section);
    params.catEnds.push({ by, s, section });
  };

  /**
   * Record a stage that arrived: its items in order, `i` from 1, its length and the session state
   * that came with it.
   *
   * @param section - The section's place.
   * @param s - The stage's number.
   * @param stage - The stage.
   * @param state - The state the answer carried, or none.
   */
  const staged = (section: bigint, s: bigint, stage: ValidStage, state: SessionState) => {
    params.catStages.push({ s, section });
    for (const [index, item] of stage.itemIdentifiers.entries()) {
      params.catStageItems.push({ i: BigInt(index + 1), item, s, section });
    }

    if (stage.stageLength.kind === "count") {
      params.catStageLengths.push({ length: BigInt(stage.stageLength.count), s, section });
    }

    if (state.kind === "carried") {
      params.catStates.push({ s, section, state: state.state });
    }
  };

  /**
   * The registration a section's session calls on, its request's, or, unrequested, the one usable
   * now, with the call recorded, once in a step however many calls it makes of the session
   * (`CatSessionCall`): the write reads that registration's end under the end row's lock and
   * refuses the call where it ended (`#ledger/cat-writes.ts`, "Nothing after a registration's
   * end").
   *
   * @param section - The section's place.
   * @returns The registration.
   */
  const callOn = (section: bigint) => {
    const registration = rows.registrations.find((each) => each.section === section);
    if (registration === undefined) {
      return broken(`section ${section} has no registration to call on`);
    }

    const ref = { ...registration, path: rows.test, testPackage: rows.package };
    if (!called.has(section)) {
      called.add(section);
      params.catCalls.push({ n: ref.n, path: ref.path, section, testPackage: ref.testPackage });
    }

    return Effect.succeed(ref);
  };

  /**
   * End a section's session qti-pie ends (`abandoned`, `platform` or `withdrawn`) after `s`
   * submissions, and send the `endSession` it owes in the same step, in process (reading
   * `cat-end-operations`): a success or `unknownobject`, the session already over at the engine,
   * records its `CatSessionAbort`, a warning its incident too; a failure or an invalid answer
   * settles it with its incident, never sent again.
   *
   * @param section - The section's place.
   * @param session - Its session.
   * @param session.engine - The session's engine.
   * @param session.identifier - The session's identifier.
   * @param by - How it ended.
   * @param s - Its submissions.
   * @returns Nothing; the end, its abort or its incident are the step's rows.
   */
  const abort = (
    section: bigint,
    session: { readonly engine: string; readonly identifier: string },
    by: Extract<EndBy, "abandoned" | "platform" | "withdrawn">,
    s: bigint,
  ) =>
    Effect.gen(function* aborting() {
      end(section, by, s);
      const registration = yield* callOn(section);
      const engine = yield* engineOf(session.engine);
      const checked = checkEndSession(
        engine.endSession({
          section: yield* env.sectionOf(registration),
          sectionIdentifier: registration.identifier,
          sessionIdentifier: session.identifier,
        }),
      );
      switch (checked.outcome) {
        case "success":
        case "unknownobject": {
          params.catAborts.push({ section });
          return;
        }
        case "warning": {
          incident(section, "endSession", checked);
          params.catAborts.push({ section });
          return;
        }
        case "failure":
        case "invalid": {
          incident(section, "endSession", checked);
        }
      }
    });

  /**
   * Move past a section whose session has ended: place the static members after it, up to the
   * next adaptive section, in the test's order, and present the first; where none stands between,
   * enter the next section, unless it was entered before; where nothing follows, no member and no
   * part, finish the test ({@link finishOf}), presenting nothing.
   *
   * @param section - The section's place.
   * @returns The next member.
   */
  const movePast = (
    section: bigint,
  ): Effect.Effect<NextMember, E | CatEngineUnbound, R | CatEngines> =>
    Effect.suspend(() => {
      const following = adaptive.find((each) => each > section);
      const run = rows.members
        .filter(
          (member) =>
            !adaptiveSet.has(member.section) &&
            !placed.has(itemKeyOf(member)) &&
            member.start > section &&
            (following === undefined || member.start < following),
        )
        .toSorted(inTestOrder);
      for (const member of run) {
        place(member);
      }

      const [first] = run;
      if (first !== undefined) {
        return Effect.succeed({ item: first.item, kind: "next" });
      }

      if (following === undefined && !rows.parts.some(({ start }) => start > section)) {
        finished = section;
        return Effect.succeed({ kind: "last" });
      }

      return following === undefined || entered.has(following)
        ? Effect.succeed<NextMember>({ kind: "last" })
        : enter(following);
    });

  /**
   * Enter a section: its session's request and `createSession` on its usable registration, with
   * the child's PNP where the application gives one, and the prior data the application gives the
   * section renumbered from 1 in its order, no demographics (reading `cat-pnp-demographics-prior`);
   * a success presents its first stage's first effective item. No usable registration ends the
   * session `unavailable` with no call; an `unknownobject` ends it `section`, a failure or an
   * invalid answer `abandoned`, each moving past the section.
   *
   * @param section - The section's place.
   * @returns The next member.
   */
  const enter = (
    section: bigint,
  ): Effect.Effect<NextMember, E | CatEngineUnbound, R | CatEngines> =>
    Effect.gen(function* entering() {
      entered.add(section);
      if (!usable.has(section)) {
        end(section, "unavailable", 0n);
        return yield* movePast(section);
      }

      const registration = yield* callOn(section);
      params.catRequests.push({
        n: registration.n,
        path: registration.path,
        section,
        testPackage: registration.testPackage,
      });
      const prior = rows.priorData
        .filter((pair) => pair.section === section)
        .toSorted((a, b) => byBig(a.k, b.k));
      for (const [index, pair] of prior.entries()) {
        params.catPriorData.push({
          k: BigInt(index + 1),
          key: pair.key,
          section,
          value: pair.value,
        });
      }

      const childPnp = yield* env.pnpOf(rows.child);
      const sent = childPnp.kind === "stated" ? sentPnpOf(childPnp.pnp) : childPnp;
      if ("digest" in sent) {
        params.catPnps.push({ digest: sent.digest, section });
      }

      const engine = yield* engineOf(registration.engine);
      const raw = engine.createSession({
        section: yield* env.sectionOf(registration),
        sectionIdentifier: registration.identifier,
        session: {
          personalNeedsAndPreferences:
            "text" in sent ? { kind: "stated", pnp: sent.text } : { kind: "unstated" },
          priorData: prior.map(({ key, value }) => ({ key, value })),
        },
      });
      const draft = draftCreateSession(raw, {
        pool: new Set(poolOf(section).map(({ item }) => item)),
      });
      const checked =
        draft._tag === "checked"
          ? draft.checked
          : draft.finish(yield* env.luidTaken(rows.child, registration.engine, draft.luid));
      switch (checked.outcome) {
        case "success":
        case "warning": {
          if (checked.outcome === "warning") {
            incident(section, "createSession", checked);
          }

          const { nextItems, sessionIdentifier, sessionState } = checked.out;
          params.catSessions.push({
            engine: registration.engine,
            identifier: sessionIdentifier,
            section,
          });
          staged(section, 0n, nextItems, sessionState);
          const [first] = effectiveStage(nextItems.itemIdentifiers, new Set());

          return yield* present(section, first);
        }
        case "unknownobject": {
          incident(section, "createSession", checked);
          end(section, "section", 0n);
          return yield* movePast(section);
        }
        case "failure":
        case "invalid": {
          incident(section, "createSession", checked);
          end(section, "abandoned", 0n);
          return yield* movePast(section);
        }
      }
    });

  /**
   * Where a section's session stands: its last stage, that stage's effective items and count, how
   * many of them it has presented, and every pool item presented, each by identifier. The stages
   * are rebuilt from the items presented in the sitting's order: each stage before the last
   * presented exactly its count of its effective items, in order, and the last a first run of
   * them.
   *
   * @param section - The section's place.
   * @returns The session's position.
   */
  const positionOf = (section: bigint) =>
    Effect.gen(function* position() {
      const presented = poolOf(section)
        .flatMap((member) => {
          const at = placed.get(itemKeyOf(member));

          return at === undefined ? [] : [{ at, item: member.item }];
        })
        .toSorted((a, b) => byBig(a.at, b.at))
        .map(({ item }) => item);
      const numbers = rows.stages
        .filter((each) => each.section === section)
        .map(({ s }) => s)
        .toSorted(byBig);
      const shown = new Set<string>();
      let taken = 0;
      for (const [index, s] of numbers.entries()) {
        if (s !== BigInt(index)) {
          return yield* broken(`section ${section}'s stages skip stage ${index}`);
        }

        const listed = rows.stageItems
          .filter((each) => each.section === section && each.s === s)
          .toSorted((a, b) => byBig(a.i, b.i))
          .map(({ item }) => item);
        const length = rows.stageLengths.find((each) => each.section === section && each.s === s);
        const [head, ...rest] = listed;
        if (head === undefined) {
          return yield* broken(`section ${section}'s stage ${s} lists no item`);
        }

        const effective = effectiveStage(listed, shown);
        const count = stageCount(effective.length, {
          itemIdentifiers: [head, ...rest],
          stageLength:
            length === undefined
              ? { kind: "whole" }
              : { count: Number(length.length), kind: "count" },
        });
        const lastStage = index === numbers.length - 1;
        const here = lastStage ? presented.length - taken : count;
        if (here < 0 || here > count) {
          return yield* broken(`section ${section}'s stage ${s} presented ${here} of ${count}`);
        }

        for (const [offset, item] of presented.slice(taken, taken + here).entries()) {
          if (effective[offset] !== item) {
            return yield* broken(`section ${section}'s stage ${s} never staged ${item} there`);
          }

          shown.add(item);
        }

        taken += here;
        if (lastStage) {
          return { count, effective, here, s, shown };
        }
      }

      return yield* broken(`section ${section}'s session has no stage`);
    });

  /**
   * The item a submission reports of a presented pool item other than the one answered: its
   * stored closing attempt, processed, answered or skipped by what it submitted (its
   * `DefaultSubmission` a skip's), with its values, attempts and presented time, dated at the
   * read its grade was computed from (`GradedRead`; reading `cat-datestamps`). Every one is
   * processed: a delivered pool item's processing awaits no evaluation ("Delivered shape", reading
   * `cat-processed-before-submit`).
   *
   * @param member - The pool item.
   * @param at - Its place.
   * @returns The item.
   */
  const storedOf = (member: Member, at: bigint) =>
    Effect.gen(function* stored() {
      const attempt = rows.attempts.find((each) => sameItem(each, member));
      if (attempt === undefined) {
        return yield* broken(`${member.path} was presented and has no attempt`);
      }

      const { processing } = attempt;
      if (processing.tag === "pending") {
        return yield* broken(`${member.path}'s closing attempt awaits its processing`);
      }

      const graded = rows.graded.find((each) => sameItem(each, member));
      if (graded === undefined) {
        return yield* broken(`${member.path}'s closing attempt was graded on no read`);
      }

      const item = yield* env.programs.item({ package: member.package, path: member.path });
      const outcomes = yield* valuesOf(declaredOf(item, ["outcome"]), attempt);
      const responses = yield* valuesOf(declaredOf(item, ["response"]), attempt);
      const micros = rows.durations.find((each) => sameItem(each, member))?.micros ?? 0n;
      const submitted: Submitted["kind"] = attempt.submission.tag;

      return closedItemOf(
        {
          completionStatus: processing.completionStatus,
          duration: Number(micros) / 1_000_000,
          identifier: member.item,
          item,
          numAttempts: rows.counts.find((each) => sameItem(each, member))?.count ?? 0n,
          outcomes,
          place: at,
          takenAt: graded.readAt,
          undeclared: [],
        },
        submitted,
        responses,
      );
    });

  /**
   * Record one outcome variable an answer reported: its identifier and cardinality, its item where
   * an item result reported it, its base type, views, interpretations, normal range and mastery
   * value where given, and its values from `v` = 0, each a record's with its field (reading
   * `cat-value-forms`). A value that is no text of its base type is no value, a file's among them:
   * the engine writes a file as its name, which names no stored octets.
   *
   * @param at - The outcome's section, submission and number.
   * @param at.o - Its number.
   * @param at.s - Its submission.
   * @param at.section - Its section's place.
   * @param variable - The outcome variable.
   * @param item - Its item, none for the test's.
   */
  const outcome = (
    at: { readonly o: bigint; readonly s: bigint; readonly section: bigint },
    variable: OutcomeVariable,
    item: ItemOf | undefined,
  ) =>
    Effect.gen(function* catOutcome() {
      params.catOutcomes.push({
        ...at,
        cardinality: variable.cardinality,
        identifier: variable.identifier,
      });
      if (item !== undefined) {
        params.catOutcomeItems.push({ ...at, package: item.package, path: item.path });
      }

      if (variable.cardinality !== "record") {
        params.catOutcomeBaseTypes.push({ ...at, baseType: variable.baseType });
      }

      for (const view of new Set(variable.view)) {
        params.catOutcomeViews.push({ ...at, view });
      }

      if (variable.interpretation.kind === "stated") {
        params.catOutcomeInterpretations.push({ ...at, text: variable.interpretation.value });
      }

      if (variable.longInterpretation.kind === "stated") {
        params.catOutcomeLongInterpretations.push({
          ...at,
          uri: variable.longInterpretation.value,
        });
      }

      if (variable.masteryValue.kind === "stated") {
        params.catOutcomeMasteryValues.push({ ...at, value: variable.masteryValue.value });
      }

      if (variable.normalMaximum.kind === "stated") {
        params.catOutcomeNormalMaximums.push({ ...at, value: variable.normalMaximum.value });
      }

      if (variable.normalMinimum.kind === "stated") {
        params.catOutcomeNormalMinimums.push({ ...at, value: variable.normalMinimum.value });
      }

      const texts: readonly {
        readonly base: BaseTypeTerm;
        readonly field: Stated<string>;
        readonly text: string;
      }[] =
        variable.cardinality === "record"
          ? variable.value.map((value) => ({
              base: value.baseType,
              field: stated(value.fieldIdentifier),
              text: value.value,
            }))
          : variable.value.map((value) => ({
              base: variable.baseType,
              field: unstated,
              text: value.value,
            }));
      let v = 0n;
      for (const { base, field, text } of texts) {
        const read = readValue(base, text);
        if (read.kind !== "read" || read.value.kind !== "single") {
          continue;
        }

        params.catOutcomeValues.push({ ...at, v, value: yield* cellOf(read.value) });
        if (field.kind === "stated") {
          params.catOutcomeValueFields.push({ ...at, field: field.value, v });
        }

        v += 1n;
      }
    });

  let compiledTest: CompiledTest | undefined;

  /**
   * The test's program, compiled once in a step with its members' programs
   * (`#ledger/grading/sitting-input.ts` sittingProgramsFor).
   *
   * @returns The program.
   */
  const testOf = () =>
    Effect.gen(function* compiled() {
      if (compiledTest === undefined) {
        const { test } = yield* sittingProgramsFor(
          { members: rows.members, package: rows.package, test: rows.test },
          env.programs,
        );
        compiledTest = test;
      }

      return compiledTest;
    });

  /**
   * The scope an answer's result reports in, merged there (`#ledger/cat-merge.ts`): an item
   * result's item, with whether the session presented it before the submission's claim, or the
   * test, with the answering session's engine and every test-level variable's owner so far.
   *
   * @param of - The item, none for the test's result.
   * @param identifier - The item result's identifier.
   * @param engine - The answering session's engine.
   * @param presented - The pool items the session presented, by identifier.
   * @returns The scope.
   */
  const scopeOf = (
    of: ItemOf | undefined,
    identifier: string,
    engine: string,
    presented: ReadonlySet<string>,
  ) =>
    Effect.gen(function* scope() {
      if (of === undefined) {
        return {
          declarations: (yield* testOf()).declarations,
          engine,
          level: "test",
          owners,
        } satisfies MergeScope;
      }

      const item = yield* env.programs.item({ package: of.package, path: of.path });

      return {
        declarations: item.declarations,
        level: "item",
        presented: presented.has(identifier),
      } satisfies MergeScope;
    });

  /**
   * Put an answer's merges: each outcome's feeds and causes, and each variable's latest feed,
   * replacing the one an earlier answer of the step put (sessions run in their sections' order,
   * so a later answer's outcome is the later); a test-level variable first fed is the engine's.
   *
   * @param section - The section's place.
   * @param s - The submission.
   * @param engine - The answering session's engine.
   * @param merges - The answer's outcomes, merged.
   */
  const putMerged = (
    section: bigint,
    s: bigint,
    engine: string,
    merges: readonly MergedOutcome[],
  ): void => {
    const merged = mergedRowsOf(merges);
    for (const { o, target } of merged.feeds) {
      params.catOutcomeFeeds.push({ o, s, section, target });
    }

    for (const { cause, o } of merged.ignored) {
      params.catOutcomeIgnored.push({ cause, o, s, section });
    }

    for (const { o, owner, target } of merged.latest) {
      if (owner.kind === "test") {
        params.catTestOutcomeLatest = [
          ...params.catTestOutcomeLatest.filter((each) => each.target !== target),
          { o, s, section, target },
        ];
        if (!owners.has(target)) {
          owners.set(target, engine);
        }

        continue;
      }

      const { item } = owner;
      params.catItemOutcomeLatest = [
        ...params.catItemOutcomeLatest.filter(
          (each) => !sameItem(each, item) || each.target !== target,
        ),
        { o, package: item.package, path: item.path, s, section, target },
      ];
    }
  };

  /**
   * Record what a valid answer to submission `s` reported: its outcome variables, the test's and
   * each item result's, in the engine's datestamp order, `o` from 1 (reading
   * `cat-engine-outcomes`), each merged into its scope ({@link putMerged}), and its context's
   * session identifiers, `j` from 1.
   *
   * @param section - The section's place.
   * @param s - The submission.
   * @param reported - The answer's `AssessmentResult`, where it reported one.
   * @param engine - The answering session's engine.
   * @param presented - The pool items the session presented at the submission's claim, by
   *   identifier.
   * @returns Nothing, or the defect of an item result outside the pool.
   */
  const reportedOutcomes = (
    section: bigint,
    s: bigint,
    reported: Reported<ValidAssessmentResult>,
    engine: string,
    presented: ReadonlySet<string>,
  ) =>
    Effect.gen(function* outcomes() {
      if (reported.kind === "unreported") {
        return;
      }

      const { result } = reported;
      const pool = poolOf(section);
      const scoped: {
        readonly datestamp: Datestamp;
        readonly identifier: string;
        readonly item: ItemOf | undefined;
        readonly variables: readonly OutcomeVariable[];
      }[] = [];
      if (result.testResult.kind === "reported") {
        const test = result.testResult.result;
        scoped.push({
          datestamp: test.datestamp,
          identifier: test.identifier,
          item: undefined,
          variables: test.outcomeVariables,
        });
      }

      for (const item of result.itemResult) {
        const member = pool.find((each) => each.item === item.identifier);
        if (member === undefined) {
          return yield* broken(`an answer reports ${item.identifier}, none of section ${section}`);
        }

        scoped.push({
          datestamp: item.datestamp,
          identifier: item.identifier,
          item: { package: member.package, path: member.path },
          variables: item.outcomeVariables,
        });
      }

      let o = 0n;
      const merges: MergedOutcome[] = [];
      const inOrder = scoped.toSorted((a, b) =>
        compareInstants(a.datestamp.instant, b.datestamp.instant),
      );
      for (const each of inOrder) {
        const scope = yield* scopeOf(each.item, each.identifier, engine, presented);
        for (const variable of each.variables) {
          o += 1n;
          yield* outcome({ o, s, section }, variable, each.item);
          const type = reportedTypeOf(variable);
          merges.push({
            merged: mergedOf(scope, { identifier: variable.identifier, type }),
            o,
            owner: each.item === undefined ? { kind: "test" } : { item: each.item, kind: "item" },
          });
        }
      }

      putMerged(section, s, engine, merges);

      const held = result.context.kind === "stated" ? result.context.value.sessionIdentifiers : [];
      for (const [index, identified] of held.entries()) {
        params.catContexts.push({
          identifier: identified.identifier,
          j: BigInt(index + 1),
          s,
          section,
          sourceId: identified.sourceID,
        });
      }
    });

  /**
   * The variable an outcome the step recorded feeds, at that feed ({@link KeptRows}, as the CAT
   * read gives an earlier write's): the outcome's name, cardinality and what else the engine gave
   * it, and its values, from the step's rows.
   *
   * @param at - The outcome's section, submission and number.
   * @param at.o - Its number.
   * @param at.s - Its submission.
   * @param at.section - Its section's place.
   * @param target - The variable it feeds.
   * @returns The variable, or the defect of an outcome the step never recorded.
   */
  const keptAt = (at: OutcomeAt, target: string) => {
    const here = sameOutcome(at);
    const found = params.catOutcomes.find(here);
    if (found === undefined) {
      return broken(`section ${at.section}'s outcome ${at.o} of ${at.s} feeds and was never kept`);
    }

    const baseType = params.catOutcomeBaseTypes.find(here);
    const interpretation = params.catOutcomeInterpretations.find(here);
    const longInterpretation = params.catOutcomeLongInterpretations.find(here);
    const masteryValue = params.catOutcomeMasteryValues.find(here);
    const normalMaximum = params.catOutcomeNormalMaximums.find(here);
    const normalMinimum = params.catOutcomeNormalMinimums.find(here);

    return Effect.succeed<KeptRows>({
      baseType:
        baseType === undefined
          ? { tag: "unstated" }
          : { baseType: baseType.baseType, tag: "stated" },
      cardinality: found.cardinality,
      fields: params.catOutcomeValueFields.filter(here).map(({ field, v }) => ({ field, v })),
      identifier: found.identifier,
      interpretation:
        interpretation === undefined
          ? { tag: "unstated" }
          : { tag: "stated", text: interpretation.text },
      longInterpretation:
        longInterpretation === undefined
          ? { tag: "unstated" }
          : { tag: "stated", uri: longInterpretation.uri },
      masteryValue:
        masteryValue === undefined
          ? { tag: "unstated" }
          : { tag: "stated", value: masteryValue.value },
      normalMaximum:
        normalMaximum === undefined
          ? { tag: "unstated" }
          : { tag: "stated", value: normalMaximum.value },
      normalMinimum:
        normalMinimum === undefined
          ? { tag: "unstated" }
          : { tag: "stated", value: normalMinimum.value },
      o: at.o,
      s: at.s,
      section: at.section,
      target,
      values: params.catOutcomeValues.filter(here).map(({ v, value }) => ({ v, value })),
      views: params.catOutcomeViews.filter(here).map(({ view }) => ({ view })),
    });
  };

  /**
   * Each test-level variable an engine fed, at its latest feed as the write stands: the read's,
   * but where the step put a later one, the step's, with its owner.
   *
   * @returns The variables.
   */
  const keptTestNow = () =>
    Effect.gen(function* keptTest() {
      const kept: (KeptRows & { readonly engine: string })[] = rows.keptTest.filter(
        (each) => !params.catTestOutcomeLatest.some((put) => put.target === each.target),
      );
      for (const put of params.catTestOutcomeLatest) {
        const engine = owners.get(put.target);
        if (engine === undefined) {
          return yield* broken(`the step fed ${put.target} and gave it no owner`);
        }

        kept.push({ ...(yield* keptAt(put, put.target)), engine });
      }

      return kept;
    });

  /**
   * Each variable of an item an engine fed, at its latest feed as the write stands: the read's,
   * but where the step put a later one, the step's.
   *
   * @param of - The item.
   * @returns The variables.
   */
  const keptItemNow = (of: ItemOf) =>
    Effect.gen(function* keptItem() {
      const kept: KeptRows[] = rows.keptItems.filter(
        (each) =>
          sameItem(each, of) &&
          !params.catItemOutcomeLatest.some(
            (put) => sameItem(put, of) && put.target === each.target,
          ),
      );
      for (const put of params.catItemOutcomeLatest) {
        if (sameItem(put, of)) {
          kept.push(yield* keptAt(put, put.target));
        }
      }

      return kept;
    });

  /**
   * An undeclared variable an engine set, as a report carries it (reading `cat-maximal-report`):
   * its name, and the type, views, interpretation and bounds the engine gave it, at its value in
   * force, its latest feed's.
   *
   * @param kept - The variable at its latest feed.
   * @returns The variable.
   */
  const undeclaredOf = (kept: KeptRows) =>
    Effect.gen(function* undeclared() {
      const keptBase = kept.baseType;
      const baseType =
        keptBase.tag === "stated"
          ? Option.fromNullishOr(baseTypeTerms.find((term) => term === keptBase.baseType))
          : Option.none();
      const type: ValueType | undefined =
        kept.cardinality === "record"
          ? { cardinality: "record" }
          : Option.isSome(baseType)
            ? { base: baseType.value, cardinality: kept.cardinality }
            : undefined;
      if (type === undefined) {
        return yield* broken(`${kept.target} was kept with no base type`);
      }

      const typed = catValuesOf(yield* fedValueOf(type, kept));
      const shared = {
        identifier: kept.target,
        interpretation:
          kept.interpretation.tag === "stated" ? stated(kept.interpretation.text) : unstated,
        longInterpretation:
          kept.longInterpretation.tag === "stated" ? stated(kept.longInterpretation.uri) : unstated,
        masteryValue:
          kept.masteryValue.tag === "stated" ? stated(kept.masteryValue.value) : unstated,
        normalMaximum:
          kept.normalMaximum.tag === "stated" ? stated(kept.normalMaximum.value) : unstated,
        normalMinimum:
          kept.normalMinimum.tag === "stated" ? stated(kept.normalMinimum.value) : unstated,
        view: kept.views.map(({ view }) => view),
      };

      return (
        typed.cardinality === "record"
          ? { ...shared, cardinality: "record", value: typed.value }
          : {
              ...shared,
              baseType: typed.baseType,
              cardinality: typed.cardinality,
              value: typed.value,
            }
      ) satisfies OutcomeVariable;
    });

  /**
   * An item a submission reports with what its engine fed it and what its page showed (reading
   * `cat-maximal-report`): each outcome it declares that its engine fed at the engine's latest
   * value, and each it declares none of, as the engine gave it; and the choice sequence of each
   * response its shuffled interaction binds, the order plate presents its choices in under the
   * item session's shuffle seed as the served opening draws it (`#ledger/served-item.ts`
   * openSessionItem: `shuffleSeed` of the decision's seed, the item document's package and the
   * item's identifier), none for an item plate leaves unchecked, which no page shows.
   *
   * @param reported - The item, as its closing attempt holds it.
   * @param of - Its item, by its package and document.
   * @returns The item.
   */
  const withKept = (reported: ClosedItem, of: ItemOf) =>
    Effect.gen(function* kept() {
      const outcomes = new Map(reported.outcomes);
      const undeclared: OutcomeVariable[] = [];
      for (const each of (yield* keptItemNow(of)).toSorted((a, b) => byText(a.target, b.target))) {
        const declaration = reported.item.declarations.get(each.target);
        if (declaration === undefined) {
          undeclared.push(yield* undeclaredOf(each));
        } else if (declaration.role === "outcome") {
          outcomes.set(each.target, yield* fedValueOf(declaration.type, each));
        }
      }

      switch (reported.kind) {
        case "answered": {
          const opened = yield* env.programs.accepted({ package: of.package, path: of.path });
          const sequences: ReadonlyMap<string, readonly string[]> =
            opened.kind === "unchecked"
              ? new Map()
              : choiceSequences(
                  opened.accepted,
                  shuffleSeed(rows.seed, {
                    identifier: reported.item.identifier,
                    package: nameHexOf(of.package),
                  }),
                );

          return {
            ...reported,
            choiceSequences: sequences,
            outcomes,
            undeclared,
          } satisfies ReportedItem;
        }
        case "skipped": {
          return { ...reported, outcomes, undeclared } satisfies ReportedItem;
        }
      }
    });

  /**
   * The sitting as a grade over it reads it, with the step's places: its item sessions as the read
   * found them, its pool items unplaced its unselected, ending nothing and closing nothing.
   *
   * @param now - The grade's instant.
   * @param started - The instant of the sitting's start.
   * @returns The rows.
   */
  const sittingRowsOf = (now: bigint, started: bigint): SubmitRows => ({
    attempts: rows.attempts,
    child: rows.child,
    closing: [],
    contexts: rows.contexts,
    counts: rows.counts,
    durations: rows.durations,
    ending: [],
    fedItems: rows.keptItems,
    fedTest: rows.keptTest,
    members: rows.members,
    package: rows.package,
    parts: [],
    pending: rows.pending,
    readAt: now,
    saves: [],
    seed: rows.seed,
    stage: rows.stage,
    started,
    test: rows.test,
    unselected: rows.members
      .filter((member) => adaptiveSet.has(member.section) && !placed.has(itemKeyOf(member)))
      .map((member) => ({ package: member.package, path: member.path })),
  });

  /**
   * The test's outcomes at one run of its outcome processing at a submission's claim (reading
   * `cat-processing-order`): over its members' sessions as the write stands, those it grades
   * itself (`own`) at their grades, and the variables its engines fed at their latest feeds
   * as the write stands ({@link withFed}), with the claim's instant; none where a member's
   * processing waits, so the run cannot complete, beside what the engines fed the test.
   *
   * @param now - The claim's instant.
   * @returns The run's test outcomes, where it completed, and the test's fed values.
   */
  const claimRunOf = (now: bigint) =>
    Effect.gen(function* claimRun() {
      const [visit] = rows.started;
      if (visit === undefined) {
        return yield* broken("a submission was claimed in a sitting never started");
      }

      const input = yield* sittingInputOf(
        withFed(sittingRowsOf(now, visit.at), params),
        env.programs,
      );
      const gradedHere = new Set(own.map(({ identifier }) => identifier));
      const elsewhere = (member: { readonly ref: MemberRef }) =>
        !gradedHere.has(member.ref.identifier);
      const carried = input.carried.filter(elsewhere);
      for (const each of own) {
        const { result } = each;
        if (result.kind === "pending") {
          return { fed: input.fed.test, run: Option.none<ReadonlyMap<string, Value>>() };
        }

        const seed = processingSeed(rows.seed, nameHexOf(each.package), each.identifier);
        carried.push({
          duration: Number(each.duration) / 1_000_000,
          item: each.item,
          numAttempts: result.numAttempts,
          outcomes: new Map([...result.outcomes, [builtInStatus, result.completionStatus]]),
          ref: { identifier: each.identifier, occurrence: 1n },
          responses: each.responses,
          take: yield* takeOf(input.test, each.item, each.identifier, input.context, seed),
        });
      }

      const grade = gradeSitting({
        ...input,
        carried,
        pending: input.pending.filter(elsewhere),
        unpresented: input.unpresented.filter(elsewhere),
      });
      if (grade.kind === "failed") {
        return yield* Effect.die(new ClaimRunFailed({ reason: grade.failure.kind }));
      }

      return {
        fed: input.fed.test,
        run:
          grade.kind === "done"
            ? Option.some<ReadonlyMap<string, Value>>(grade.test)
            : Option.none<ReadonlyMap<string, Value>>(),
      };
    });

  /**
   * The test a submission reports (reading `cat-maximal-report`): the outcomes it declares that no
   * other engine owns, at one run of its outcome processing at the claim ({@link claimRunOf}), or,
   * where that run cannot complete, at the values a run starts them at (an engine's latest, else
   * the default); then each outcome the session's engine set that it declares none of, as the
   * engine gave it, in code-unit order of their names.
   *
   * @param engine - The session's engine.
   * @param now - The claim's instant.
   * @returns The test's result.
   */
  const testReportOf = (engine: string, now: bigint) =>
    Effect.gen(function* testReport() {
      const test = yield* testOf();
      const declarations = declaredAs(test.declarations, "outcome").filter(
        (declaration) => (owners.get(declaration.identifier) ?? engine) === engine,
      );
      const { fed, run } = yield* claimRunOf(now);
      const values = Option.getOrElse(
        run,
        (): ReadonlyMap<string, Value> =>
          new Map(
            declarations.map((declaration) => [
              declaration.identifier,
              fed.get(declaration.identifier) ?? startOf(declaration, new Map()),
            ]),
          ),
      );
      const undeclared: OutcomeVariable[] = [];
      for (const each of (yield* keptTestNow()).toSorted((a, b) => byText(a.target, b.target))) {
        if (each.engine === engine && !test.declarations.has(each.target)) {
          undeclared.push(yield* undeclaredOf(each));
        }
      }

      return testResultOf({
        declarations,
        identifier: test.identifier,
        takenAt: now,
        undeclared,
        values,
      });
    });

  /**
   * Claim submission `s` + 1 of a section's session, after its stage `s`, with the report of every
   * pool item it presented (`items`, in their places), and call `submitResults`: a success records
   * its outcomes and context, then the next stage, or the session's end `engine` where it stages
   * nothing; an `unknownobject` ends the session `lost`; a failure or an invalid answer ends it
   * `abandoned`, its `endSession` sent ({@link abort}). A closing submission, at its part's end
   * (`CatSubmissionClosing`; reading `cat-part-end`), records no stage: a session its engine did
   * not end ends `platform`, its `endSession` sent. A session whose registration the step's read
   * finds ended claims nothing and ends `section`: its engine holds the section no more.
   *
   * @param section - The section's place.
   * @param session - Its session.
   * @param session.engine - The session's engine.
   * @param session.identifier - The session's identifier.
   * @param at - Where it stands: its last stage and the pool items it presented.
   * @param at.s - Its last stage.
   * @param at.shown - Its pool items presented, by identifier.
   * @param items - The report's items, as their closing attempts hold them.
   * @param claim - The claim: whether the submission is its part's end's, and its instant.
   * @param claim.closing - Whether it is its part's end's.
   * @param claim.now - Its instant, the write's read's.
   * @returns The next stage, none where the session ended.
   */
  const submit = (
    section: bigint,
    session: { readonly engine: string; readonly identifier: string },
    at: { readonly s: bigint; readonly shown: ReadonlySet<string> },
    items: readonly ClosedItem[],
    claim: { readonly closing: boolean; readonly now: bigint },
  ) =>
    Effect.gen(function* submitting() {
      if (!usable.has(section)) {
        end(section, "section", at.s);
        return Option.none<ValidStage>();
      }

      const { closing } = claim;
      const s = at.s + 1n;
      params.catSubmissions.push({ s, section, takenAt: claim.now });
      if (closing) {
        params.catClosings.push({ s, section });
      }

      const reported = new Set(rows.reported.map(itemKeyOf));
      for (const each of poolOf(section)) {
        if (placed.has(itemKeyOf(each)) && !reported.has(itemKeyOf(each))) {
          params.catReported.push({ package: each.package, path: each.path, s, section });
        }
      }

      const state = rows.states.find((each) => each.section === section && each.s === at.s);
      const registration = yield* callOn(section);
      const engine = yield* engineOf(session.engine);
      const pool = poolOf(section);
      const reportedItems: ReportedItem[] = [];
      for (const each of items) {
        const member = pool.find((one) => one.item === each.identifier);
        if (member === undefined) {
          return yield* broken(`a report holds ${each.identifier}, none of section ${section}`);
        }

        reportedItems.push(yield* withKept(each, member));
      }

      const testResult = yield* testReportOf(session.engine, claim.now);
      const raw = engine.submitResults({
        resultSet: {
          assessmentResult: {
            context: { kind: "unstated" },
            itemResult: reportedItems.map(itemResultOf),
            testResult: { kind: "reported", result: testResult },
          },
          sessionState:
            state === undefined ? { kind: "stateless" } : { kind: "carried", state: state.state },
        },
        section: yield* env.sectionOf(registration),
        sectionIdentifier: registration.identifier,
        sessionIdentifier: session.identifier,
      });
      const checked = checkSubmitResults(raw, {
        pool: new Set(poolOf(section).map(({ item }) => item)),
        presented: at.shown,
        staged: new Set(
          rows.stageItems.filter((each) => each.section === section).map(({ item }) => item),
        ),
      });
      switch (checked.outcome) {
        case "success":
        case "warning": {
          if (checked.outcome === "warning") {
            incident(section, "submitResults", checked);
          }

          params.catAnswers.push({ s, section });
          const { out } = checked;
          yield* reportedOutcomes(section, s, out.assessmentResult, session.engine, at.shown);
          if (out.kind === "end") {
            end(section, "engine", s);
            return Option.none<ValidStage>();
          }

          if (closing) {
            yield* abort(section, session, "platform", s);
            return Option.none<ValidStage>();
          }

          staged(section, s, out.nextItems, out.sessionState);

          return Option.some(out.nextItems);
        }
        case "unknownobject": {
          incident(section, "submitResults", checked);
          end(section, "lost", s);
          return Option.none<ValidStage>();
        }
        case "failure":
        case "invalid": {
          incident(section, "submitResults", checked);
          yield* abort(section, session, "abandoned", s);
          return Option.none<ValidStage>();
        }
      }
    });

  /**
   * The pool items a section's session presented, each with its place, in their places.
   *
   * @param section - The section's place.
   * @returns The items.
   */
  const presentedOf = (section: bigint) =>
    poolOf(section)
      .flatMap((each) => {
        const memberPlace = placed.get(itemKeyOf(each));

        return memberPlace === undefined ? [] : [{ member: each, place: memberPlace }];
      })
      .toSorted((a, b) => byBig(a.place, b.place));

  /**
   * An answer to a pool item of a section whose session lives: the stage's next effective item
   * while it has presented fewer than its count; else the submission ({@link submit}), every item
   * it reports processed ({@link storedOf}), and the move its answer makes: the next stage's first
   * effective item, or past the section where the session ended.
   *
   * @param section - The section's place.
   * @param session - Its session.
   * @param session.engine - The session's engine.
   * @param session.identifier - The session's identifier.
   * @param member - The answered pool item.
   * @param answered - The answer.
   * @returns The next member, none where nothing follows.
   */
  const within = (
    section: bigint,
    session: { readonly engine: string; readonly identifier: string },
    member: Member,
    answered: CatAnswered,
  ) =>
    Effect.gen(function* inSection() {
      const at = yield* positionOf(section);
      if (at.here < at.count) {
        return yield* present(section, at.effective[at.here]);
      }

      const { result } = answered;
      if (result.kind === "pending") {
        return yield* broken(`${member.path}'s answer awaits its processing`);
      }

      const item = yield* env.programs.item({ package: member.package, path: member.path });
      own.push({
        duration: answered.duration,
        identifier: member.item,
        item,
        package: member.package,
        path: member.path,
        readAt: answered.readAt,
        responses: answered.responses,
        result,
        submitted: answered.submitted,
      });
      const items: ClosedItem[] = [];
      for (const each of presentedOf(section)) {
        if (sameItem(each.member, member)) {
          const [completion] = catValuesOf(result.completionStatus).value;
          if (completion === undefined) {
            return yield* broken(`${member.path}'s grade holds no completion status`);
          }

          items.push(
            closedItemOf(
              {
                completionStatus: completion.value,
                duration: Number(answered.duration) / 1_000_000,
                identifier: member.item,
                item,
                numAttempts: result.numAttempts,
                outcomes: result.outcomes,
                place: each.place,
                takenAt: answered.readAt,
                undeclared: [],
              },
              answered.submitted,
              answered.responses,
            ),
          );
        } else {
          items.push(yield* storedOf(each.member, each.place));
        }
      }

      const next = yield* submit(section, session, at, items, {
        closing: false,
        now: answered.readAt,
      });
      if (Option.isNone(next)) {
        return yield* movePast(section);
      }

      const [first] = effectiveStage(next.value.itemIdentifiers, at.shown);

      return yield* present(section, first);
    });

  /**
   * A part's end as it meets each session of a section of a part it ends that still lives
   * (reading `cat-part-end`): at an administration's end (`event`) the session ends `withdrawn`
   * after the submissions it made, its `endSession` sent, and nothing more is reported; at an end
   * by the candidate or by time, the closing submission of every pool item it presented
   * ({@link submit}), the end's closed items as the end's grade left them, each processed (reading
   * `cat-processed-before-submit`); where every item it presented was reported, the session ends
   * `platform`, its `endSession` sent. A session whose registration the step's read finds ended
   * ends `section`, with no call: its engine holds the section no more. Nothing is presented: the
   * part is over. Every static member unplaced with no open adaptive section before it, neither its
   * session nor its part ended, is placed in the test's order, as {@link movePast} places them: a
   * part's end leaves each of its sections open no more (`#ledger/test-laws.schema.ts` OwedMember).
   *
   * @param partEnd - The end.
   * @returns Nothing; the step's rows.
   */
  const endParts = (partEnd: CatEnded) =>
    Effect.gen(function* ending() {
      const parts = new Set(partEnd.parts);
      for (const closed of partEnd.closed) {
        own.push(closed);
      }

      const closedBy = new Map(partEnd.closed.map((each) => [itemKeyOf(each), each]));
      const reported = new Set(rows.reported.map(itemKeyOf));
      for (const session of rows.sessions.toSorted((a, b) => byBig(a.section, b.section))) {
        const { section } = session;
        const part = poolOf(section)[0]?.part;
        if (ended.has(section) || part === undefined || !parts.has(part)) {
          continue;
        }

        const at = yield* positionOf(section);
        if (!usable.has(section)) {
          end(section, "section", at.s);
          continue;
        }

        if (partEnd.by === "event") {
          yield* abort(section, session, "withdrawn", at.s);
          continue;
        }

        const presented = presentedOf(section);
        if (presented.every(({ member }) => reported.has(itemKeyOf(member)))) {
          yield* abort(section, session, "platform", at.s);
          continue;
        }

        const items: ClosedItem[] = [];
        for (const each of presented) {
          const closed = closedBy.get(itemKeyOf(each.member));
          if (closed === undefined) {
            items.push(yield* storedOf(each.member, each.place));
            continue;
          }

          const { result } = closed;
          if (result.kind === "pending") {
            return yield* broken(`${closed.path}'s closing attempt awaits its processing`);
          }

          const [completion] = catValuesOf(result.completionStatus).value;
          if (completion === undefined) {
            return yield* broken(`${closed.path}'s grade holds no completion status`);
          }

          items.push(
            closedItemOf(
              {
                completionStatus: completion.value,
                duration: Number(closed.duration) / 1_000_000,
                identifier: closed.identifier,
                item: closed.item,
                numAttempts: result.numAttempts,
                outcomes: result.outcomes,
                place: each.place,
                takenAt: closed.readAt,
                undeclared: [],
              },
              closed.submitted,
              closed.responses,
            ),
          );
        }

        yield* submit(section, session, at, items, { closing: true, now: partEnd.readAt });
      }

      const over = new Set([...parts, ...rows.partEnds.map(({ part }) => part)]);
      const [open] = adaptive.filter((section) => {
        const part = poolOf(section)[0]?.part;

        return !ended.has(section) && (part === undefined || !over.has(part));
      });
      const owed = rows.members
        .filter(
          (member) =>
            !adaptiveSet.has(member.section) &&
            !placed.has(itemKeyOf(member)) &&
            (open === undefined || member.start < open),
        )
        .toSorted(inTestOrder);
      for (const member of owed) {
        place(member);
      }
    });

  /**
   * The step an answer makes, if any: an answer to the sitting's last placed member, unless it
   * takes another attempt after each and the candidate named no next member. To a pool item of a
   * section whose session lives, the move within it ({@link within}); to a static member of a
   * linear, individual part with no static member between it and the next adaptive section,
   * unentered, that section's entry. Every other answer moves as the candidate named.
   *
   * @param answered - The answer.
   * @returns The next member, or none where the step is not the engine's.
   */
  const answer = (answered: CatAnswered) =>
    Effect.gen(function* answering() {
      const member = rows.members.find((each) => sameItem(each, answered));
      if (member === undefined) {
        return yield* broken(`${answered.path} was answered and is no member of the test`);
      }

      const stays =
        rows.unlimited.some(({ start }) => start === member.start) && answered.next.kind === "last";
      if (placed.get(itemKeyOf(member)) !== last || stays) {
        return Option.none<NextMember>();
      }

      if (adaptiveSet.has(member.section)) {
        const session = rows.sessions.find((each) => each.section === member.section);

        return session === undefined || ended.has(member.section)
          ? Option.none<NextMember>()
          : Option.some(yield* within(member.section, session, member, answered));
      }

      const following = adaptive.find((each) => each > member.start);
      const between = rows.members.some(
        (each) =>
          !adaptiveSet.has(each.section) &&
          each.start > member.start &&
          (following === undefined || each.start < following),
      );

      return following === undefined ||
        entered.has(following) ||
        between ||
        !rows.linear.some(({ start }) => start === member.part)
        ? Option.none<NextMember>()
        : Option.some(yield* enter(following));
    });

  /**
   * The step a start makes, if any: the entry of the test's first adaptive section where no member
   * stands before it, so the take placed none (`#ledger/sitting-programs.schema.ts` pastAdaptive),
   * read from the test's members, which a read before the take holds as one after it does.
   *
   * @returns The next member, or none where the start presents the take's first member.
   */
  const start = () =>
    Effect.gen(function* starting() {
      const [first] = adaptive;

      return first === undefined ||
        entered.has(first) ||
        rows.members.some((member) => member.start < first)
        ? Option.none<NextMember>()
        : Option.some(yield* enter(first));
    });

  /**
   * The test's end, where the step finished it ({@link movePast}; the module's "Finishing the
   * test"): the end read of every part of the test not ended, as the write leaves the sitting
   * ({@link sittingRowsOf}, with the variables the step fed in force, {@link withFed}), at the
   * step's instant and with each member's presented time as the write grades it. Called once the
   * step has made its calls.
   *
   * @param now - The step's instant: its answer's read's, or its start's.
   * @param durations - Each item session's presented time.
   * @returns The finish, `unfinished` where the step finished nothing.
   */
  const finishOf = (now: bigint, durations: SubmitRows["durations"]): CatFinishing => {
    if (finished === undefined) {
      return { kind: "unfinished" };
    }

    const partsEnded = new Set(rows.partEnds.map(({ part }) => part));

    return {
      finish: {
        rows: withFed(
          {
            ...sittingRowsOf(now, rows.started[0]?.at ?? now),
            durations,
            ending: rows.parts
              .filter((each) => !partsEnded.has(each.start))
              .map((each) => ({ part: each.start })),
            parts: rows.parts,
          },
          params,
        ),
        section: finished,
      },
      kind: "finished",
    };
  };

  return { answer, endParts, finishOf, params, start };
};

/**
 * The CAT step an answer makes (the module's "An answer in a section", and an answer to the last
 * member before a section): the member its write presents next and the rows of its CAT strata,
 * or `undecided` where the step is not the engine's and the answer moves as the candidate named.
 *
 * @param env - What the step reads beside its row.
 * @param rows - The CAT read's row, at the answer's read.
 * @param answered - The answer, graded and admitted.
 * @returns The step.
 */
export const catAnswerStep = <E, R>(env: CatEnv<E, R>, rows: CatRows, answered: CatAnswered) =>
  Effect.gen(function* catAnswer() {
    const step = stepOf(env, rows);
    const next = yield* step.answer(answered);

    return stepOfNext(next, (each) => ({
      finish: step.finishOf(answered.readAt, [
        ...rows.durations.filter((duration) => !sameItem(duration, answered)),
        { micros: answered.duration, package: answered.package, path: answered.path },
      ]),
      next: each,
      params: step.params,
    }));
  });

/**
 * The CAT step a start makes (the module's "Entering a section"): where the test begins with an
 * adaptive section, its entry, the member the start presents and the rows of its CAT strata; or
 * `undecided` where the start presents the take's first member.
 *
 * @param env - What the step reads beside its row.
 * @param rows - The CAT read's row, at the start's read.
 * @returns The step.
 */
export const catStartStep = <E, R>(env: CatEnv<E, R>, rows: CatRows) =>
  Effect.gen(function* catStart() {
    const step = stepOf(env, rows);
    const next = yield* step.start();

    return stepOfNext(next, (each) => ({
      finish: step.finishOf(rows.readAt, rows.durations),
      next: each,
      params: step.params,
    }));
  });

/**
 * A part's end as a CAT 1.0 step meets it (the module's "Ending a part"): who wrote it
 * (`PartEnd.by`: `candidate`, the candidate's submission or a time run out, or `event`, an
 * administration's), the places of the parts it ends, each member it closes as its grade left
 * it (`#ledger/grading/end.ts` endGradesOf), and its read's instant, a closing submission's.
 */
export interface CatEnded {
  readonly by: "candidate" | "event";
  readonly closed: readonly EndClosed[];
  readonly parts: readonly bigint[];
  readonly readAt: bigint;
}

/**
 * The CAT step a part's end makes (the module's "Ending a part"): the rows of its write's CAT
 * strata, each session of a section of a part it ends closed, held or aborted.
 *
 * @param env - What the step reads beside its row.
 * @param rows - The CAT read's row, at the end's read.
 * @param partEnd - The end.
 * @returns The rows.
 */
export const catEndStep = <E, R>(env: CatEnv<E, R>, rows: CatRows, partEnd: CatEnded) =>
  Effect.gen(function* catEnd() {
    const step = stepOf(env, rows);
    yield* step.endParts(partEnd);

    return step.params satisfies CatParams;
  });

/**
 * What a part's end builds: the end's parameters alone, where its sitting's test has no adaptive
 * section, or with its CAT step's.
 */
type EndBuilt =
  | { readonly _tag: "end"; readonly params: EndParams }
  | { readonly _tag: "cat"; readonly params: EndParams & CatParams }
  | Closed;

/**
 * A part's end, graded in TypeScript and written in one statement: its end read and its CAT read,
 * the grades of the parts it ends (`#ledger/grading/end.ts` endGradesOf), then, where its test has
 * an adaptive section, the CAT step of the end ({@link catEndStep}) over the members it closes, its
 * engines called in process, the grades again where the step fed a variable, at the values the
 * write leaves fed ({@link withFed}; the members' grades are the same, since what an engine feeds
 * reaches the test's outcome processing, never an item's own; reading `cat-processing-order`), and
 * the write, the end's alone or with the step's strata (`#ledger/grading/writes.schema.ts`
 * catEndPartGradedOf), once, a stale read answered as its own arm (`#ledger/grading/shell.ts`
 * gradedWrite).
 *
 * @param call - The application's reads and writes: who ends the part (`PartEnd.by`), its CAT read
 *   of the sitting, its one row `found`, or `absent` where its test has no adaptive section, its
 *   end read (`#ledger/grading/reads.schema.ts` endInputsOf), its one row `found` or `absent`, and
 *   its writes, the end's and the end's with a CAT step's, over the parameters, each answering at
 *   least its read-back `ended` (`#ledger/grading/end.ts` PartsEnded).
 * @param env - What the step reads beside its row.
 * @returns The committed end, every part it ended beside the write's outcome; or the closed arm,
 *   its read-back empty, an end that lost to a concurrent end or move and wrote nothing
 *   (`#ledger/grading/shell.ts` endsCommittedOf); or the stale arm.
 */
export const catEndPart = <Outcome extends PartsEnded, E, W extends WriteFailure, RR, WR, PR>(
  call: {
    readonly by: CatEnded["by"];
    readonly cat: Effect.Effect<Found<CatRows>, E, RR>;
    readonly catWrite: (params: EndParams & CatParams) => Effect.Effect<Outcome, W, WR>;
    readonly read: Effect.Effect<Found<SubmitRows>, E, RR>;
    readonly write: (params: EndParams) => Effect.Effect<Outcome, W, WR>;
  },
  env: CatEnv<E, PR>,
) =>
  gradedWrite<
    { readonly cat: Found<CatRows>; readonly end: Found<SubmitRows> },
    EndBuilt,
    Committed<readonly [Outcome["ended"][number], ...Outcome["ended"][number][]], Outcome> | Closed,
    E | CatEngineUnbound,
    W,
    RR,
    WR,
    PR | CatEngines
  >(
    {
      read: Effect.all({ cat: call.cat, end: call.read }),
      write: (built) =>
        built._tag === "closed"
          ? Effect.succeed(built)
          : Effect.flatMap(
              built._tag === "cat" ? call.catWrite(built.params) : call.write(built.params),
              (outcome) => endsCommittedOf(outcome, outcome.ended),
            ),
    },
    ({ cat, end }) =>
      Effect.gen(function* catEnding() {
        if (endsNothing(end)) {
          return closedArm;
        }

        const graded = yield* endGradesOf(end.rows, env.programs);
        if (cat.kind === "absent") {
          return { _tag: "end", params: graded.params } as const;
        }

        const params = yield* catEndStep(env, cat.rows, {
          by: call.by,
          closed: graded.closed,
          parts: end.rows.ending.map(({ part }) => part),
          readAt: end.rows.readAt,
        });
        const fed = params.catTestOutcomeLatest.length + params.catItemOutcomeLatest.length > 0;
        const ended = fed ? yield* endGradesOf(withFed(end.rows, params), env.programs) : graded;

        return { _tag: "cat", params: { ...ended.params, ...params } } as const;
      }),
  );

/**
 * A finish's parameters from the grade of the parts it ends (`#ledger/grading/end.ts`
 * endGradesWith, over its end read, {@link CatFinish}, and the members its write grades itself):
 * the end strata's rows its finish writes ({@link FinishParams}), beside the whole grade's, which
 * an answer's write takes as its ends' (`#ledger/grading/answer.ts` answerItem).
 *
 * @param programs - The compiled programs.
 * @param finish - The finish.
 * @param own - The members its write grades itself: an answer's, none of a start's.
 * @returns The finish's parameters and the grade's end strata parameters.
 */
export const finishParamsOf = Effect.fnUntraced(function* finishParamsOf<E, R>(
  programs: Programs<E, R>,
  finish: CatFinish,
  own: readonly OwnMember[],
) {
  const { ownPending, params: ends } = yield* endGradesWith(finish.rows, programs, own);

  return {
    ends,
    finish: {
      endDurations: ends.endDurations,
      endPending: ends.endPending,
      endReads: ends.endReads,
      finish: [{ section: finish.section }],
      finishPending: ownPending,
      run: ends.run,
      runFields: ends.runFields,
      runMultiples: ends.runMultiples,
      runOrdereds: ends.runOrdereds,
      runSingles: ends.runSingles,
    } satisfies FinishParams,
  } as const;
});

/**
 * A start's parameters from its step's move: the rows of its CAT strata, the member it presents,
 * and, where the step finished the test, the finish's ({@link finishParamsOf}), the start
 * answering nothing.
 *
 * @param env - What the step read beside its row.
 * @param move - The move.
 * @returns The start's parameters.
 */
const startParamsOf = <E, R>(env: CatEnv<E, R>, move: CatMove) =>
  Effect.map(
    move.finish.kind === "unfinished"
      ? Effect.succeed(noFinish)
      : Effect.map(finishParamsOf(env.programs, move.finish.finish, []), (built) => built.finish),
    (finish): CatStartParams => ({ ...move.params, ...finish, next: nextRowsOf(move.next) }),
  );

/**
 * A row of a start's read-back `entered` (`#ledger/sitting-programs.schema.ts` startTest): the
 * member the start presented, by its item ref, in the sitting's candidate session `k`, at its
 * instant.
 */
export interface EnteredMember {
  readonly at: bigint;
  readonly item: string;
  readonly k: bigint;
  readonly stage: bigint;
}

/**
 * What an application's start write answers: at least its read-back `entered`, the member the
 * start presented, which the driver reads as committed or closed (`committedOf`): every row of a
 * start is gated on a sitting never entered, so a start that lost to a concurrent start writes
 * nothing and answers closed.
 */
export interface MemberEntered {
  readonly entered: readonly EnteredMember[];
}

/**
 * A start no CAT 1.0 step decides: the take placed the sitting's first member, or its test has no
 * adaptive section, so the application starts it at the member it names, as any start.
 */
export interface StaticStart {
  readonly _tag: "static";
}

/**
 * The start no step decides.
 */
const staticStart: StaticStart = { _tag: "static" };

/**
 * A start of a sitting, written in one statement: its CAT read, the step's entry of the test's
 * first adaptive section where the take placed nothing before it ({@link catStartStep}), and the
 * start's write at the member the step presents, with the step's rows and, where it finished the
 * test, its finish's ({@link startParamsOf}; `#ledger/grading/writes.schema.ts` catStartGradedOf),
 * once, a stale read answered as its own arm (`#ledger/grading/shell.ts` gradedWrite). Where no
 * step decides the start it writes nothing and answers {@link StaticStart}.
 *
 * @param call - The application's CAT read of the sitting, its one row `found`, or `absent` where
 *   its test has no adaptive section, and its write of the start, over the step's parameters,
 *   answering at least its read-back `entered` ({@link MemberEntered}).
 * @param env - What the step reads beside its row.
 * @returns The committed start, its one read-back row beside the write's outcome; the closed arm,
 *   a start that lost to a concurrent start and wrote nothing; the static start, which wrote
 *   nothing; or the stale arm.
 */
export const catStart = <Outcome extends MemberEntered, E, W extends WriteFailure, RR, WR, PR>(
  call: {
    readonly read: Effect.Effect<Found<CatRows>, E, RR>;
    readonly write: (params: CatStartParams) => Effect.Effect<Outcome, W, WR>;
  },
  env: CatEnv<E, PR>,
) =>
  gradedWrite<
    Found<CatRows>,
    CatStartParams | StaticStart,
    Committed<Outcome["entered"][number], Outcome> | Closed | StaticStart,
    E | CatEngineUnbound,
    W,
    RR,
    WR,
    PR | CatEngines
  >(
    {
      read: call.read,
      write: (built) =>
        "_tag" in built
          ? Effect.succeed(built)
          : Effect.flatMap(call.write(built), (outcome) => committedOf(outcome, outcome.entered)),
    },
    (found) =>
      found.kind === "absent"
        ? Effect.succeed<CatStartParams | StaticStart>(staticStart)
        : Effect.flatMap(catStartStep(env, found.rows), (step) =>
            step.kind === "undecided"
              ? Effect.succeed<CatStartParams | StaticStart>(staticStart)
              : startParamsOf(env, step.move),
          ),
  );

/**
 * The parameters of a start written after its take in one write (metis's open, SERVE D46: its pin,
 * the take and the start), built before that write from the sitting's CAT read there
 * (`#ledger/cat-reads.schema.ts` catOpenInputsOf, under the seed the take is given): where the test
 * begins with an adaptive section, the step's entry of it, its engine called in process ({@link
 * catStartStep}), with its finish's where nothing follows a section it failed to enter ({@link
 * startParamsOf}); else no CAT row and no `next`, so the start presents the member the take places
 * first (`#ledger/grading/writes.schema.ts` catStartGradedOf).
 *
 * @param env - What the step reads beside its row.
 * @param rows - The CAT read's row before the take, `found`, or `absent` where the test has no
 *   adaptive section or the sitting was taken before.
 * @returns The start's parameters.
 */
export const catOpenParamsOf = <E, R>(env: CatEnv<E, R>, rows: Found<CatRows>) =>
  Effect.gen(function* catOpening() {
    const step = rows.kind === "absent" ? undecided : yield* catStartStep(env, rows.rows);

    return step.kind === "undecided"
      ? ({ ...noCat, ...noFinish, next: [] } satisfies CatStartParams)
      : yield* startParamsOf(env, step.move);
  });

/**
 * A sitting taken and started in one write (SERVE D46): its CAT read before the write
 * (`#ledger/cat-reads.schema.ts` catOpenInputsOf), the start's parameters ({@link
 * catOpenParamsOf}), and the application's write of its take with the start sequenced after it
 * (`#ledger/grading/writes.schema.ts` catStartGradedOf), once, a stale write answered as its own
 * arm (`#ledger/grading/shell.ts` gradedWrite).
 *
 * @param call - The application's CAT read of the sitting before its take, its one row `found`
 *   or `absent`, and its write of the take and the start, over the start's parameters,
 *   answering at least its read-back `entered` ({@link MemberEntered}).
 * @param env - What the step reads beside its row.
 * @returns The committed start, its one read-back row beside the write's outcome; the closed arm,
 *   where its start entered no member, which wrote no start; or the stale arm.
 */
export const catOpen = <Outcome extends MemberEntered, E, W extends WriteFailure, RR, WR, PR>(
  call: {
    readonly read: Effect.Effect<Found<CatRows>, E, RR>;
    readonly write: (params: CatStartParams) => Effect.Effect<Outcome, W, WR>;
  },
  env: CatEnv<E, PR>,
) =>
  gradedWrite<
    Found<CatRows>,
    CatStartParams,
    Committed<Outcome["entered"][number], Outcome> | Closed,
    E | CatEngineUnbound,
    W,
    RR,
    WR,
    PR | CatEngines
  >(
    {
      read: call.read,
      write: (params) =>
        Effect.flatMap(call.write(params), (outcome) => committedOf(outcome, outcome.entered)),
    },
    (rows) => catOpenParamsOf(env, rows),
  );
