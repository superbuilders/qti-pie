/**
 * A CAT 1.0 step of a sitting (docs/cat/qti-bridge.md): what an answer, or a start, makes of the
 * sitting's candidate sessions, computed between the write's read (`#ledger/cat-reads.ts`
 * catInputsOf) and the write itself, every engine called in process (`#ledger/cat/seam.ts`). A
 * step is the rows of its write's CAT strata (`#ledger/cat-writes.ts` CatParams) and the member
 * the write presents next, which the engine, not the candidate, decides.
 *
 * - **Entering a section** ({@link catStartStep}, or an answer to the last member before it): its
 *   request, on the registration usable now, with the prior data the application gives it, and
 *   `createSession`; a success is the session, its first stage, and the stage's first effective
 *   item presented and placed. With no usable registration the session ends `unavailable` and no
 *   engine is called; a failure or an invalid answer ends it `abandoned`, an `unknownobject`
 *   `section` (reading `cat-unknownobject`), each with its incident, and the candidate moves past
 *   the section (reading `cat-engine-failure`).
 * - **An answer in a section** ({@link catAnswerStep}): the stage's next effective item while the
 *   stage has presented fewer than its count (readings `cat-repeats`, `cat-stage-length`); after
 *   its last, the submission (reading `cat-flow`), once every item it reports is processed (reading
 *   `cat-processed-before-submit`; until then the candidate waits): its report
 *   (`#ledger/cat-report.ts`), `submitResults`, and on a success its outcomes and context in the
 *   engine's datestamp order (reading `cat-engine-outcomes`) and the next stage, or the session's
 *   end `engine` where it stages nothing (reading `cat-session-end`); an `unknownobject` ends it
 *   `lost`, a failure or an invalid answer `abandoned`.
 * - **Moving past a section**: the write that ends a session places the static members after it, up
 *   to the next adaptive section, in the test's order (a shuffling section's by rank, as the take
 *   ranks them), and presents the first of them, or enters the next section where none stands
 *   between.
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
import type { AnswerGrade } from "@qti-pie/processing";
import { readValue } from "@qti-pie/processing/lexical.ts";
import type { Value } from "@qti-pie/processing/value.ts";
import type * as g from "@bjornpagen/grizzle";
import type * as gRuntime from "@bjornpagen/grizzle/runtime";
import { Effect, Option, Schema } from "effect";
import { CatEngineUnbound } from "#ledger/cat/registrations.ts";
import type { CatIncidentKindTerm, CatSessionEndBy } from "#ledger/cat/rosters.ts";
import { CatEngines } from "#ledger/cat/seam.ts";
import type { CatSessionOperationTerm, OutcomeVariable, Section } from "#ledger/cat/seam.ts";
import { effectiveStage, stageCount } from "#ledger/cat/stage.ts";
import { checkSubmitResults, compareInstants, draftCreateSession } from "#ledger/cat/validate.ts";
import type {
  CheckedIncident,
  Datestamp,
  ValidAssessmentResult,
  ValidStage,
} from "#ledger/cat/validate.ts";
import { catValuesOf, itemResultOf } from "#ledger/cat-report.ts";
import type { ReportedItem } from "#ledger/cat-report.ts";
import { noCat } from "#ledger/cat-writes.ts";
import type { CatParams } from "#ledger/cat-writes.ts";
import { gradedWrite } from "#ledger/grading/shell.ts";
import { declaredOf } from "#ledger/grading/sitting-input.ts";
import type { Programs } from "#ledger/grading/sitting-input.ts";
import type { SittingKeyValue } from "#ledger/keys.ts";
import { cellOf, valuesOf } from "#ledger/value-cells.ts";
import type { ValueRows } from "#ledger/value-cells.ts";

/**
 * How a candidate session ended (`CatSessionEndBy`).
 */
type EndBy = (typeof CatSessionEndBy.handles)[number];

/**
 * The CAT read's row (`#ledger/cat-reads.ts` catInputsOf), as a step reads it: the sitting, its
 * test's members and shape, its places and ranks, its sections' registrations, its candidate
 * sessions' rows, each by its section's place, its item sessions' latest attempts, and the prior
 * data the application gives each section.
 */
export interface CatRows {
  readonly adaptive: readonly { readonly section: bigint }[];
  readonly attempts: readonly (ValueRows & {
    readonly at: bigint;
    readonly path: string;
    readonly processed: Option.Option<{ readonly completionStatus: string }>;
  })[];
  readonly child: string;
  readonly counts: readonly { readonly count: bigint; readonly path: string }[];
  readonly durations: readonly { readonly micros: bigint; readonly path: string }[];
  readonly ends: readonly { readonly by: EndBy; readonly s: bigint; readonly section: bigint }[];
  readonly incidents: readonly { readonly i: bigint; readonly section: bigint }[];
  readonly linear: readonly { readonly start: bigint }[];
  readonly members: readonly {
    readonly item: string;
    readonly part: bigint;
    readonly path: string;
    readonly section: bigint;
    readonly start: bigint;
  }[];
  readonly package: string;
  readonly places: readonly { readonly path: string; readonly place: bigint }[];
  readonly priorData: readonly {
    readonly k: bigint;
    readonly key: string;
    readonly section: bigint;
    readonly value: string;
  }[];
  readonly ranks: readonly { readonly path: string; readonly rank: g.Sha256 }[];
  readonly registrations: readonly {
    readonly engine: string;
    readonly identifier: string;
    readonly n: bigint;
    readonly section: bigint;
  }[];
  readonly reported: readonly { readonly path: string; readonly section: bigint }[];
  readonly requests: readonly { readonly section: bigint }[];
  readonly sessions: readonly {
    readonly engine: string;
    readonly identifier: string;
    readonly section: bigint;
  }[];
  readonly shuffled: readonly { readonly section: bigint }[];
  readonly stage: SittingKeyValue;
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
  readonly testPackage: string;
}

/**
 * What a step reads beside its row, each a call of the application's: whether an engine returned
 * an identifier before (`#ledger/cat-reads.ts` catLuidOf), the compiled programs, and the
 * `Section` a registration sent (`#ledger/cat/registrations.ts` catSectionOf of its files).
 */
export interface CatEnv<E, R> {
  readonly luidTaken: (engine: string, luid: string) => Effect.Effect<boolean, E, R>;
  readonly programs: Programs<E, R>;
  readonly sectionOf: (registration: SectionRef) => Effect.Effect<Section, E, R>;
}

/**
 * An answer's result, admitted.
 */
export type Admitted = Exclude<AnswerGrade["result"], { readonly kind: "refused" }>;

/**
 * The answer a step follows, as its write records it: the answered member's item document, its
 * presented time in microseconds, the responses graded and the grade's result, the instant the
 * answer was read, and the member the candidate named next.
 */
export interface CatAnswered {
  readonly duration: bigint;
  readonly next: readonly { readonly item: string }[];
  readonly path: string;
  readonly readAt: bigint;
  readonly responses: ReadonlyMap<string, Value>;
  readonly result: Admitted;
}

/**
 * A step's move: the member its write presents next, by its item ref (none where the candidate
 * waits or nothing follows), and the rows of the write's CAT strata.
 */
export interface CatMove {
  readonly next: readonly { readonly item: string }[];
  readonly params: CatParams;
}

/**
 * A sitting's CAT rows that break its laws (a stage its presented items do not follow, a pool
 * item missing, a presented item with no attempt): the ledger's defect, never the candidate's.
 */
export class CatStepBroken extends Schema.TaggedError<CatStepBroken>()("CatStepBroken", {
  reason: Schema.String,
}) {}

/**
 * The CAT strata's rows as a step accumulates them.
 */
type StepParams = { -readonly [K in keyof CatParams]: CatParams[K][number][] };

/**
 * The member a write presents next, by its item ref: one, or none.
 */
type Next = readonly { readonly item: string }[];

/**
 * A start's parameters (`#ledger/cat-writes.ts` catStartOf): the rows of its CAT strata and the
 * member it presents, by its item ref, none where it presents the member the take places first,
 * which no step decides, or where nothing follows the section it failed to enter.
 */
export type CatStartParams = CatParams & { readonly next: Next };

/**
 * A step's rows before any call.
 *
 * @returns Every relation empty.
 */
const freshParams = (): StepParams => ({
  catAnswers: [],
  catContexts: [],
  catDemographics: [],
  catEnds: [],
  catIncidentDescriptions: [],
  catIncidentInvalids: [],
  catIncidentMinors: [],
  catIncidentStatuses: [],
  catIncidents: [],
  catOutcomeBaseTypes: [],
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
  catPriorGlossaries: [],
  catRanks: [],
  catReported: [],
  catRequests: [],
  catSessions: [],
  catStageItems: [],
  catStageLengths: [],
  catStages: [],
  catStates: [],
  catSubmissions: [],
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
  const ranks = new Map(rows.ranks.map(({ path, rank }) => [path, rank.toHex()]));
  const placed = new Map(rows.places.map(({ path, place }) => [path, place]));
  const entered = new Set([...rows.requests, ...rows.ends].map(({ section }) => section));
  const ended = new Set(rows.ends.map(({ section }) => section));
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
   * The order the take places static members in (`#ledger/sitting-programs.ts` takenCounts): by
   * item ref, but a shuffling section's members at the section's place, by rank among themselves.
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
    byText(ranks.get(a.path) ?? "", ranks.get(b.path) ?? "") ||
    byBig(a.start, b.start);

  /**
   * Place a member next in the sitting's order, ranked where its section shuffles.
   *
   * @param member - The member.
   */
  const place = (member: Member): void => {
    const prior = last;
    last += 1n;
    placed.set(member.path, last);
    params.catPlaces.push({
      path: member.path,
      place: last,
      prior,
      ref: member.start,
      section: member.section,
    });
    if (shuffled.has(member.section)) {
      params.catRanks.push({ path: member.path, ref: member.start, section: member.section });
    }
  };

  /**
   * Present a section's pool item: placed now, the write's next member.
   *
   * @param section - The section's place.
   * @param item - The item's identifier, as its engine staged it.
   * @returns The next member.
   */
  const present = (section: bigint, item: string | undefined): Effect.Effect<Next> => {
    const member = poolOf(section).find((each) => each.item === item);
    if (member === undefined) {
      return broken(`section ${section} presents ${String(item)}, which is none of its pool`);
    }

    place(member);
    return Effect.succeed([{ item: member.item }]);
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
      for (const [index, field] of (status.codeMinor?.fields ?? []).entries()) {
        params.catIncidentMinors.push({
          ...at,
          field: field.name,
          m: BigInt(index + 1),
          value: field.value,
        });
      }

      if (status.description !== undefined) {
        params.catIncidentDescriptions.push({ ...at, text: status.description });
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
   * @param state - The state, where the answer carried one.
   */
  const staged = (section: bigint, s: bigint, stage: ValidStage, state: string | undefined) => {
    params.catStages.push({ s, section });
    for (const [index, item] of stage.itemIdentifiers.entries()) {
      params.catStageItems.push({ i: BigInt(index + 1), item, s, section });
    }

    if (stage.stageLength !== undefined) {
      params.catStageLengths.push({ length: BigInt(stage.stageLength), s, section });
    }

    if (state !== undefined) {
      params.catStates.push({ s, section, state });
    }
  };

  /**
   * The registration a section's session calls on: its request's, or, unrequested, the one
   * usable now.
   *
   * @param section - The section's place.
   * @returns The registration.
   */
  const registrationOf = (section: bigint) => {
    const registration = rows.registrations.find((each) => each.section === section);

    return registration === undefined
      ? broken(`section ${section} has no registration to call on`)
      : Effect.succeed({ ...registration, path: rows.test, testPackage: rows.package });
  };

  /**
   * Move past a section whose session has ended: place the static members after it, up to the
   * next adaptive section, in the test's order, and present the first; where none stands between,
   * enter the next section, unless it was entered before; else present nothing.
   *
   * @param section - The section's place.
   * @returns The next member.
   */
  const movePast = (section: bigint): Effect.Effect<Next, E | CatEngineUnbound, R | CatEngines> =>
    Effect.suspend(() => {
      const following = adaptive.find((each) => each > section);
      const run = rows.members
        .filter(
          (member) =>
            !adaptiveSet.has(member.section) &&
            !placed.has(member.path) &&
            member.start > section &&
            (following === undefined || member.start < following),
        )
        .toSorted(inTestOrder);
      for (const member of run) {
        place(member);
      }

      const [first] = run;
      if (first !== undefined) {
        return Effect.succeed([{ item: first.item }]);
      }

      return following === undefined || entered.has(following)
        ? Effect.succeed([])
        : enter(following);
    });

  /**
   * Enter a section: its session's request and `createSession` on its usable registration, with
   * the prior data the application gives it renumbered from 1 in its order; a success presents its
   * first stage's first effective item. No usable registration ends the session `unavailable`
   * with no call; an `unknownobject` ends it `section`, a failure or an invalid answer
   * `abandoned`, each moving past the section.
   *
   * @param section - The section's place.
   * @returns The next member.
   */
  const enter = (section: bigint): Effect.Effect<Next, E | CatEngineUnbound, R | CatEngines> =>
    Effect.gen(function* entering() {
      entered.add(section);
      if (!usable.has(section)) {
        end(section, "unavailable", 0n);
        return yield* movePast(section);
      }

      const registration = yield* registrationOf(section);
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

      const engine = yield* engineOf(registration.engine);
      const raw = engine.createSession({
        section: yield* env.sectionOf(registration),
        sectionIdentifier: registration.identifier,
        session:
          prior.length === 0 ? {} : { priorData: prior.map(({ key, value }) => ({ key, value })) },
      });
      const draft = draftCreateSession(raw, {
        pool: new Set(poolOf(section).map(({ item }) => item)),
      });
      const checked =
        draft._tag === "checked"
          ? draft.checked
          : draft.finish(yield* env.luidTaken(registration.engine, draft.luid));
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
          const at = placed.get(member.path);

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
          ...(length === undefined ? {} : { stageLength: Number(length.length) }),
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
   * stored closing attempt, processed, with its values, attempts and presented time.
   *
   * @param member - The pool item.
   * @param at - Its place.
   * @returns The item, or none where its attempt is not processed yet.
   */
  const storedOf = (member: Member, at: bigint) =>
    Effect.gen(function* stored() {
      const attempt = rows.attempts.find((each) => each.path === member.path);
      if (attempt === undefined) {
        return yield* broken(`${member.path} was presented and has no attempt`);
      }

      if (Option.isNone(attempt.processed)) {
        return Option.none<ReportedItem>();
      }

      const item = yield* env.programs.item({ package: rows.package, path: member.path });
      const values = yield* valuesOf(declaredOf(item, ["response", "outcome"]), attempt);
      const micros = rows.durations.find((each) => each.path === member.path)?.micros ?? 0n;

      return Option.some<ReportedItem>({
        closedAt: attempt.at,
        completionStatus: attempt.processed.value.completionStatus,
        duration: Number(micros) / 1_000_000,
        identifier: member.item,
        item,
        numAttempts: rows.counts.find((each) => each.path === member.path)?.count ?? 0n,
        place: at,
        values,
      });
    });

  /**
   * Record one outcome variable an answer reported: its identifier and cardinality, its item where
   * an item result reported it, its base type, views, interpretations, normal range and mastery
   * value where given, and its values from `v` = 0, each a record's with its field (reading
   * `cat-value-forms`).
   *
   * @param at - The outcome's section, submission and number.
   * @param at.o - Its number.
   * @param at.s - Its submission.
   * @param at.section - Its section's place.
   * @param variable - The outcome variable.
   * @param path - Its item's document, none for the test's.
   */
  const outcome = (
    at: { readonly o: bigint; readonly s: bigint; readonly section: bigint },
    variable: OutcomeVariable,
    path: string | undefined,
  ) => {
    params.catOutcomes.push({
      ...at,
      cardinality: variable.cardinality,
      identifier: variable.identifier,
    });
    if (path !== undefined) {
      params.catOutcomeItems.push({ ...at, path });
    }

    if (variable.baseType !== undefined) {
      params.catOutcomeBaseTypes.push({ ...at, baseType: variable.baseType });
    }

    for (const view of new Set(variable.view ?? [])) {
      params.catOutcomeViews.push({ ...at, view });
    }

    if (variable.interpretation !== undefined) {
      params.catOutcomeInterpretations.push({ ...at, text: variable.interpretation });
    }

    if (variable.longInterpretation !== undefined) {
      params.catOutcomeLongInterpretations.push({ ...at, uri: variable.longInterpretation });
    }

    if (variable.masteryValue !== undefined) {
      params.catOutcomeMasteryValues.push({ ...at, value: variable.masteryValue });
    }

    if (variable.normalMaximum !== undefined) {
      params.catOutcomeNormalMaximums.push({ ...at, value: variable.normalMaximum });
    }

    if (variable.normalMinimum !== undefined) {
      params.catOutcomeNormalMinimums.push({ ...at, value: variable.normalMinimum });
    }

    let v = 0n;
    for (const value of variable.value ?? []) {
      const base = value.baseType ?? variable.baseType;
      const read = base === undefined ? undefined : readValue(base, value.value);
      if (read?.kind !== "read" || read.value.kind !== "single" || read.value.base === "file") {
        continue;
      }

      params.catOutcomeValues.push({ ...at, v, value: cellOf(read.value) });
      if (value.fieldIdentifier !== undefined) {
        params.catOutcomeValueFields.push({ ...at, field: value.fieldIdentifier, v });
      }

      v += 1n;
    }
  };

  /**
   * Record what a valid answer to submission `s` reported: its outcome variables, the test's and
   * each item result's, in the engine's datestamp order, `o` from 1 (reading
   * `cat-engine-outcomes`), and its context's session identifiers, `j` from 1.
   *
   * @param section - The section's place.
   * @param s - The submission.
   * @param result - The answer's `AssessmentResult`, where it carried one.
   * @returns Nothing, or the defect of an item result outside the pool.
   */
  const reportedOutcomes = (
    section: bigint,
    s: bigint,
    result: ValidAssessmentResult | undefined,
  ) =>
    Effect.gen(function* outcomes() {
      if (result === undefined) {
        return;
      }

      const pool = poolOf(section);
      const scoped: {
        readonly datestamp: Datestamp;
        readonly path: string | undefined;
        readonly variables: readonly OutcomeVariable[];
      }[] = [];
      if (result.testResult !== undefined) {
        scoped.push({
          datestamp: result.testResult.datestamp,
          path: undefined,
          variables: result.testResult.outcomeVariables ?? [],
        });
      }

      for (const item of result.itemResult ?? []) {
        const member = pool.find((each) => each.item === item.identifier);
        if (member === undefined) {
          return yield* broken(`an answer reports ${item.identifier}, none of section ${section}`);
        }

        scoped.push({
          datestamp: item.datestamp,
          path: member.path,
          variables: item.outcomeVariables ?? [],
        });
      }

      let o = 0n;
      const inOrder = scoped.toSorted((a, b) =>
        compareInstants(a.datestamp.instant, b.datestamp.instant),
      );
      for (const each of inOrder) {
        for (const variable of each.variables) {
          o += 1n;
          outcome({ o, s, section }, variable, each.path);
        }
      }

      for (const [index, held] of (result.context?.sessionIdentifiers ?? []).entries()) {
        params.catContexts.push({
          identifier: held.identifier,
          j: BigInt(index + 1),
          s,
          section,
          sourceId: held.sourceID,
        });
      }
    });

  /**
   * An answer to a pool item of a section whose session lives: the stage's next effective item
   * while it has presented fewer than its count; else the submission, held while an item it would
   * report awaits its processing, and the move its answer makes.
   *
   * @param section - The section's place.
   * @param session - Its session.
   * @param session.engine - The session's engine.
   * @param session.identifier - The session's identifier.
   * @param member - The answered pool item.
   * @param answered - The answer.
   * @returns The next member, none where the candidate waits.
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
        return [];
      }

      const presentedPool = poolOf(section)
        .flatMap((each) => {
          const memberPlace = placed.get(each.path);

          return memberPlace === undefined ? [] : [{ member: each, place: memberPlace }];
        })
        .toSorted((a, b) => byBig(a.place, b.place));
      const items: ReportedItem[] = [];
      for (const each of presentedPool) {
        if (each.member.path === member.path) {
          const [completion] = catValuesOf(result.completionStatus);
          if (completion === undefined) {
            return yield* broken(`${member.path}'s grade holds no completion status`);
          }

          items.push({
            closedAt: answered.readAt,
            completionStatus: completion.value,
            duration: Number(answered.duration) / 1_000_000,
            identifier: member.item,
            item: yield* env.programs.item({ package: rows.package, path: member.path }),
            numAttempts: result.numAttempts,
            place: each.place,
            values: new Map([...answered.responses, ...result.outcomes]),
          });
        } else {
          const stored = yield* storedOf(each.member, each.place);
          if (Option.isNone(stored)) {
            return [];
          }

          items.push(stored.value);
        }
      }

      const s = at.s + 1n;
      params.catSubmissions.push({ s, section });
      const reported = new Set(rows.reported.map(({ path }) => path));
      for (const { member: each } of presentedPool) {
        if (!reported.has(each.path)) {
          params.catReported.push({ path: each.path, s, section });
        }
      }

      const state = rows.states.find((each) => each.section === section && each.s === at.s);
      const registration = yield* registrationOf(section);
      const engine = yield* engineOf(session.engine);
      const raw = engine.submitResults({
        resultSet: {
          assessmentResult: { itemResult: items.map(itemResultOf) },
          ...(state === undefined ? {} : { sessionState: state.state }),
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
          yield* reportedOutcomes(section, s, out.assessmentResult);
          if (out._tag === "end") {
            end(section, "engine", s);
            return yield* movePast(section);
          }

          staged(section, s, out.nextItems, out.sessionState);
          const [first] = effectiveStage(out.nextItems.itemIdentifiers, at.shown);

          return yield* present(section, first);
        }
        case "unknownobject": {
          incident(section, "submitResults", checked);
          end(section, "lost", s);
          return yield* movePast(section);
        }
        case "failure":
        case "invalid": {
          incident(section, "submitResults", checked);
          end(section, "abandoned", s);
          return yield* movePast(section);
        }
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
      const member = rows.members.find((each) => each.path === answered.path);
      if (member === undefined) {
        return yield* broken(`${answered.path} was answered and is no member of the test`);
      }

      const stays =
        rows.unlimited.some(({ start }) => start === member.start) && answered.next.length === 0;
      if (placed.get(member.path) !== last || stays) {
        return Option.none<Next>();
      }

      if (adaptiveSet.has(member.section)) {
        const session = rows.sessions.find((each) => each.section === member.section);

        return session === undefined || ended.has(member.section)
          ? Option.none<Next>()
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
        ? Option.none<Next>()
        : Option.some(yield* enter(following));
    });

  /**
   * The step a start makes, if any: the entry of the test's first adaptive section where no member
   * stands before it, so the take placed none (`#ledger/sitting-programs.ts` pastAdaptive), read
   * from the test's members, which a read before the take holds as one after it does.
   *
   * @returns The next member, or none where the start presents the take's first member.
   */
  const start = () =>
    Effect.gen(function* starting() {
      const [first] = adaptive;

      return first === undefined ||
        entered.has(first) ||
        rows.members.some((member) => member.start < first)
        ? Option.none<Next>()
        : Option.some(yield* enter(first));
    });

  return { answer, params, start };
};

/**
 * The CAT step an answer makes (the module's "An answer in a section", and an answer to the last
 * member before a section): the member its write presents next and the rows of its CAT strata,
 * or none where the step is not the engine's and the answer moves as the candidate named.
 *
 * @param env - What the step reads beside its row.
 * @param rows - The CAT read's row, at the answer's read.
 * @param answered - The answer, graded and admitted.
 * @returns The move, or none.
 */
export const catAnswerStep = <E, R>(env: CatEnv<E, R>, rows: CatRows, answered: CatAnswered) =>
  Effect.gen(function* catAnswer() {
    const step = stepOf(env, rows);
    const next = yield* step.answer(answered);

    return Option.map(next, (each): CatMove => ({ next: each, params: step.params }));
  });

/**
 * The CAT step a start makes (the module's "Entering a section"): where the test begins with an
 * adaptive section, its entry, the member the start presents and the rows of its CAT strata; or
 * none where the start presents the take's first member.
 *
 * @param env - What the step reads beside its row.
 * @param rows - The CAT read's row, at the start's read.
 * @returns The move, or none.
 */
export const catStartStep = <E, R>(env: CatEnv<E, R>, rows: CatRows) =>
  Effect.gen(function* catStart() {
    const step = stepOf(env, rows);
    const next = yield* step.start();

    return Option.map(next, (each): CatMove => ({ next: each, params: step.params }));
  });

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
 * start's write at the member the step presents, with the step's rows (`#ledger/cat-writes.ts`
 * catStartOf), once, a stale read answered as its own arm (`#ledger/grading/shell.ts`
 * gradedWrite). Where no step decides the start it writes nothing and answers
 * {@link StaticStart}.
 *
 * @param call - The application's CAT read of the sitting, its one row or none where its test has
 *   no adaptive section, and its write of the start, over the step's parameters.
 * @param env - What the step reads beside its row.
 * @returns The write's outcome, or the static start, which wrote nothing.
 */
export const catStart = <Outcome, E, W extends gRuntime.CallError, RR, WR, PR>(
  call: {
    readonly read: Effect.Effect<Option.Option<CatRows>, E, RR>;
    readonly write: (params: CatStartParams) => Effect.Effect<Outcome, W, WR>;
  },
  env: CatEnv<E, PR>,
) =>
  gradedWrite<
    Option.Option<CatRows>,
    CatMove | StaticStart,
    Outcome | StaticStart,
    E | CatEngineUnbound,
    W,
    RR,
    WR,
    PR | CatEngines
  >(
    {
      read: call.read,
      write: (built) =>
        "_tag" in built ? Effect.succeed(built) : call.write({ ...built.params, next: built.next }),
    },
    (rows) =>
      Option.match(rows, {
        onNone: () => Effect.succeed(staticStart),
        onSome: (found) =>
          Effect.map(
            catStartStep(env, found),
            Option.getOrElse((): CatMove | StaticStart => staticStart),
          ),
      }),
  );

/**
 * The parameters of a start written after its take in one write (metis's open, SERVE D46: its pin,
 * the take and the start), built before that write from the sitting's CAT read there
 * (`#ledger/cat-reads.ts` catOpenInputsOf, under the seed the take is given): where the test begins
 * with an adaptive section, the step's entry of it, its engine called in process
 * ({@link catStartStep}); else no CAT row and no `next`, so the start presents the member the take
 * places first (`#ledger/cat-writes.ts` catStartOf).
 *
 * @param env - What the step reads beside its row.
 * @param rows - The CAT read's row before the take, none where the test has no adaptive section or
 *   the sitting was taken before.
 * @returns The start's parameters.
 */
export const catOpenParamsOf = <E, R>(env: CatEnv<E, R>, rows: Option.Option<CatRows>) =>
  Effect.gen(function* catOpening() {
    const move = Option.isNone(rows)
      ? Option.none<CatMove>()
      : yield* catStartStep(env, rows.value);

    return Option.match(move, {
      onNone: (): CatStartParams => ({ ...noCat, next: [] }),
      onSome: (each): CatStartParams => ({ ...each.params, next: each.next }),
    });
  });

/**
 * A sitting taken and started in one write (SERVE D46): its CAT read before the write
 * (`#ledger/cat-reads.ts` catOpenInputsOf), the start's parameters ({@link catOpenParamsOf}), and
 * the application's write of its take with the start sequenced after it
 * (`#ledger/cat-writes.ts` catStartOf), once, a stale write answered as its own arm
 * (`#ledger/grading/shell.ts` gradedWrite).
 *
 * @param call - The application's CAT read of the sitting before its take, its one row or none,
 *   and its write of the take and the start, over the start's parameters.
 * @param env - What the step reads beside its row.
 * @returns The write's outcome.
 */
export const catOpen = <Outcome, E, W extends gRuntime.CallError, RR, WR, PR>(
  call: {
    readonly read: Effect.Effect<Option.Option<CatRows>, E, RR>;
    readonly write: (params: CatStartParams) => Effect.Effect<Outcome, W, WR>;
  },
  env: CatEnv<E, PR>,
) =>
  gradedWrite<
    Option.Option<CatRows>,
    CatStartParams,
    Outcome,
    E | CatEngineUnbound,
    W,
    RR,
    WR,
    PR | CatEngines
  >(call, (rows) => catOpenParamsOf(env, rows));
