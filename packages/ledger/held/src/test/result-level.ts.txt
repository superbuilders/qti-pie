/**
 * The composition the result relations' database suite (`#ledger/results.db.test.ts`) runs on, and
 * its one login: pantry's QTI levels, the registry of qti-pie's general-purpose operators with one
 * grader version of `rubric-score` and the `ext:criteria` rubric use registered, as an application
 * that grades essays registers its own (metis's alphatest-operators; `#ledger/evaluations.test.ts`
 * composes the same), and the ledger and the delivery level over them.
 * `grizzle.result.config.ts` installs it in a run's own database on the shared test cluster, and
 * nothing else does.
 *
 * A package is published through the ledger's own door, {@link ResultPublisher}
 * (`#ledger/publication.ts` publisherOf), never through the suite's login, which writes no row of a
 * package. The suite's login reads each document as it is stored (`storedDocumentOf`), every
 * program a graded call runs compiled from it as an application's grade compiles it; takes a test's
 * sitting through the test runtime's own take (`takeSitting`, and `takeGuarded` under the guard an
 * application states in its `taken`); enters, presents in, saves in and suspends it through the
 * test runtime's own programs (`sittingProgramsOf`); answers it, presents across its parts and ends
 * its parts graded in TypeScript, each a clocked read (`answerInputs` with `moveInputs`,
 * `moveInputs`, `endInputs`) and one graded write (`answerGraded`, `presentGraded`,
 * `endPartGraded`); records an evaluator's replies, feedbacks and declines with the completion of
 * what they answer (`evaluationInputs`, the stored reads a pending grade was computed from, and
 * `evaluationGraded`), each of which `#ledger/test/graded-calls.ts` composes around the pure grade;
 * takes a timed sitting with the applied limits the call gives (`takeTimed`), as an application's
 * level writes them at the take; and reads the Delivery
 * relations the suite holds to its table, its parts' clocks (`partClockOf`) beside their
 * definition (`OnScreenTime`, `OnScreenRunOut`), one child's at a time. It registers CAT 1.0
 * sections as a host's publish step does (`#ledger/cat/registrations.ts`,
 * `#ledger/cat/registrations.db.test.ts`): it reads an adaptive section's files, media, engine and
 * usability (`catSectionFilesOf`, `catSectionMediaOf`, `catSectionEnginesOf`,
 * `catSectionsUsableOf`) and its registrations' state (`catRegistrationReadsOf`), and writes one
 * call's rows (`catRegistrationWrites`), or rows a host states, through `catRecord`. It delivers a
 * test with an adaptive section as an application does (`#ledger/cat-step.ts`): its answers and its
 * start read the sitting's CAT rows (`catInputs`) and the identifiers its engines returned
 * (`catLuid`), and where a step calls an engine its one write is the answer's, the start's or the
 * part's end's with the step's strata (`catAnswerGraded`, `catStart`, `catEndPartGraded`, an end
 * read beside its CAT read); and it takes and starts a sitting in one write, as metis's open does
 * (`catOpen`, the take and the start after it), its step built from the read of the sitting before
 * the take (`catOpenInputs`). Its roster names two CAT engines, `scripted`, by two hrefs, and
 * `second`. Its presence role beacons and pauses on the database's clock, writes a presence window
 * and a part clock as host rows and deletes a sitting's latest window ({@link presenceWorkload}).
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { documentTextOf } from "@qti-pie/pantry/export/text.ts";
import { EntryPath, PackageName } from "@qti-pie/pantry/qti/limits.ts";
import {
  catRegistrationReadsOf,
  catRegistrationRecordOf,
  catRegistrationWrites,
  catSectionEnginesOf,
  catSectionFilesOf,
  catSectionMediaOf,
  catSectionsUsableOf,
} from "#ledger/cat/registrations.ts";
import {
  catInputsOf,
  catLuidOf,
  catOpenInputsOf,
  catUnknownSectionsOf,
} from "#ledger/cat-reads.ts";
import { catWrites } from "#ledger/cat-writes.ts";
import { deliveryOf } from "#ledger/delivery.ts";
import { evaluationWrites } from "#ledger/evaluation-programs.ts";
import {
  answerEndingOf,
  answerInputsOf,
  endInputsOf,
  itemAnswerInputsOf,
  evaluationInputsOf,
  moveEndingOf,
  moveInputsOf,
} from "#ledger/grading/reads.ts";
import {
  answerGradedOf,
  catAnswerGradedOf,
  catEndPartGradedOf,
  catStartGradedOf,
  endPartGradedOf,
  endPartStrataOf,
  evaluationGradedOf,
  gradeWrites,
  itemAnswerGradedOf,
  presentGradedOf,
} from "#ledger/grading/writes.ts";
import { LearnerId, SittingKey } from "#ledger/keys.ts";
import { ledgerOf, sessionWrites } from "#ledger/ledger.ts";
import { Reading, readingKey } from "#ledger/sittings.ts";
import type { GraderVersion, Roster } from "#ledger/registry/contract.ts";
import { registryOf } from "#ledger/registry/levels.ts";
import { customOperators } from "#ledger/registry/operators.ts";
import { sessionControlOf } from "#ledger/session-control.ts";
import { presenceWrites, sittingProgramsOf, sittingWrites } from "#ledger/sitting-programs.ts";
import { publisherOf } from "#ledger/publication.ts";
import { resultConnections } from "#ledger/test/result-connections.ts";
import { attemptRowsOf } from "#ledger/attempt-rows.ts";
import { partClockOf } from "#ledger/part-clock.ts";
import { savedRowsOf } from "#ledger/saved-rows.ts";
import { Rubrics, rubricRowsOf } from "#ledger/rubrics.ts";
import { takenHeading } from "#ledger/sitting-queries.ts";
import { itemRowsOf, testRowsOf } from "#ledger/served-reads.ts";

/**
 * The grader version of `rubric-score` the composition registers, in force for every item that
 * applies it.
 */
export const grader = {
  class: "rubric-score",
  criteria: "{{rubric}} {{response}}",
  effort: "high",
  endpoint: "https://grader.invalid/v1",
  instructions: "Score from 0 to {{maximum}}.",
  maxOutputTokens: 1,
  vendor: "grader",
  version: "rubric-score-1",
} as const satisfies GraderVersion;

/**
 * The CAT 1.0 engines the composition rosters: two scripted engines
 * (`#ledger/cat/registrations.db.test.ts`), the first named by two hrefs, so a test's engine ref
 * may name either, and an href no entry holds names no engine (`UnrosteredEngine`).
 */
export const catEngines = [
  {
    engine: "scripted",
    hrefs: ["https://engine.invalid/cat/v1", "https://engine.invalid/cat/v1/"],
  },
  { engine: "second", hrefs: ["https://second.invalid/cat"] },
] as const satisfies Roster["catEngines"];

/**
 * The delivery level over a registry with {@link grader} and {@link catEngines}.
 */
export const ResultLevel = deliveryOf(
  ledgerOf(
    registryOf(Rubrics, {
      catEngines,
      graders: [grader],
      operators: customOperators,
    }).Registry,
  ),
);

const {
  ApplicationOperands,
  ApplicationRubric,
  AttemptCredit,
  AwaitingEvaluation,
  DeliveredTest,
  ItemDuration,
  ItemSession,
  ItemSessionStatus,
  LastPresence,
  MemberPlace,
  OnScreenRunOut,
  OnScreenTime,
  PendingApplication,
  Presence,
  PresentTime,
  ProcessedAttempt,
  ResponseSnapshot,
  SettledSitting,
  SittingFinal,
  SnapshotMultiple,
  SnapshotSingle,
  SubmittedSave,
  TestOutcomeRun,
  TestOutcomeSingle,
  TestPart,
  TestPresented,
  TestSession,
  UnendedSitting,
} = ResultLevel.relations;

/**
 * The suite's role: every relation to read, and each family it writes by the mode the ledger
 * exports it in (the ledger's `*Writes`): an item session's, the evaluations and a person's value,
 * the take's values, grading's, what settling a sitting writes, what the test runtime's programs
 * write of a sitting, its signs of presence among them.
 */
const Suite = g.role(ResultLevel, "result_runner", g.wholeEntriesOf(ResultLevel), {
  contexts: [],
  scope: {},
  writes: {
    ...sessionWrites,
    ...evaluationWrites,
    ...gradeWrites,
    ...sittingWrites,
    ...catRegistrationWrites,
    ...catWrites,
  },
});

/**
 * The composition's publisher, the one door a package and its compile's verdicts are published
 * through, as every installation of the ledger publishes
 * (`#ledger/publication.ts` publisherOf): its login, `publisher_app`.
 */
export const ResultPublisher = publisherOf(ResultLevel, {
  connections: resultConnections,
}).PublisherApp;

/**
 * The suite's presence role, a role of its own: every relation to read, and the ledger's presence
 * grants alone (`presenceWrites`), the beacon's window and clocks and a pause's suspension, each
 * put under the child's exclusive borrow, as {@link Suite}'s entries, starts, saves and
 * presentations, signs of presence too, put them.
 */
const PresenceRunner = g.role(ResultLevel, "presence_runner", g.wholeEntriesOf(ResultLevel), {
  contexts: [],
  scope: {},
  writes: presenceWrites,
});

/**
 * The test runtime's programs over the composition.
 */
const sittingPrograms = sittingProgramsOf(ResultLevel);

/**
 * The one learner a host-row write of the suite's is of, its parameter `child`: every row it
 * writes is that learner's, stated once, so the write borrows one key of the Learner unit, which
 * is no bulk unit (grizzle F-BORROW).
 */
const learnerParam = g.param("child", LearnerId);

/**
 * The sitting a call names by its key, `child` and `stage`: what every sitting program's
 * `sittings` is bound to.
 */
const namedSitting = g
  .query(ResultLevel)
  .rule((r) => r.find({ child: g.param("child", LearnerId), stage: g.param("stage", SittingKey) }));

/**
 * A timed sitting's applied limits, as host rows: each timed part's `PartBudget` or
 * `PartUnlimited`, what an application's level writes at the take, computed with AfA PNP 3.0's one
 * function (`@qti-pie/afa-pnp/time.ts` maxTimeWithAdditionalTime), here the call's, which the
 * suite computes with the same function.
 */
const budgetFacts = g.ChangeSet.empty(ResultLevel).insertAllComputed(
  { PartBudget: [], PartUnlimited: [] },
  { child: learnerParam },
);

/**
 * The sitting a call names as an application's decision makes one, by its key, its test and its
 * decision's seed (`takenHeading`): what the test runtime's take reads.
 */
const namedTaken = g.query(ResultLevel).rule((r) =>
  r.find({
    child: g.param("child", takenHeading.child),
    package: g.param("package", takenHeading.package),
    path: g.param("path", takenHeading.path),
    seed: g.param("seed", takenHeading.seed),
    stage: g.param("stage", takenHeading.stage),
  }),
);

/**
 * The sitting a call names as {@link namedTaken} does, only where the child holds no unended sitting
 * of the test (`UnendedSitting`): the guard an application states in the query it binds `taken` to,
 * as edullm's QTI app (`appTaken`) and metis (`ownTaken`) do, which the sitting the take writes
 * makes false.
 */
const guardedTaken = g.query(ResultLevel).rule((r) => {
  const child = g.param("child", takenHeading.child);
  const pkg = g.param("package", takenHeading.package);
  const path = g.param("path", takenHeading.path);

  return r
    .match(DeliveredTest, { package: pkg, path })
    .where(r.not(UnendedSitting, { child, package: pkg, path }))
    .find({
      child,
      package: pkg,
      path,
      seed: g.param("seed", takenHeading.seed),
      stage: g.param("stage", takenHeading.stage),
    });
});

/**
 * The child's attempts, each with its status and its item session's stage.
 */
const statusesOf = g.query(ResultLevel).rule((r) => {
  const { package: pkg, path, at, stage, status } = g.v(ItemSessionStatus, "status");

  return r
    .match(ItemSessionStatus, {
      at,
      child: g.param("child", LearnerId),
      package: pkg,
      path,
      stage,
      status,
    })
    .find({ at, package: pkg, path, stage, status });
});

/**
 * The child's recorded applications that wait for their evaluation.
 */
const applicationsOf = g.query(ResultLevel).rule((r) => {
  const { package: pkg, path, at, operator, stage } = g.v(PendingApplication, "application");

  return r
    .match(PendingApplication, {
      at,
      child: g.param("child", LearnerId),
      operator,
      package: pkg,
      path,
      stage,
    })
    .find({ at, operator, package: pkg, path, stage });
});

/**
 * The child's recorded applications' request operands, each by the response its essay operand
 * names.
 */
const operandsOf = g.query(ResultLevel).rule((r) => {
  const {
    package: pkg,
    path,
    at,
    operator,
    identifier,
    stage,
    response,
    family,
    version: rubricVersion,
    model,
    grader: version,
  } = g.v(ApplicationOperands, "operands");

  return r
    .match(ApplicationOperands, {
      at,
      child: g.param("child", LearnerId),
      family,
      grader: version,
      identifier,
      model,
      operator,
      package: pkg,
      path,
      response,
      stage,
      version: rubricVersion,
    })
    .find({
      at,
      family,
      grader: version,
      identifier,
      model,
      operator,
      package: pkg,
      path,
      response,
      stage,
      version: rubricVersion,
    });
});

/**
 * The rubric version each of the child's demanded applications grades against, as the grade
 * stored it (`ApplicationRubric`).
 */
const applicationRubricsOf = g.query(ResultLevel).rule((r) => {
  const {
    package: pkg,
    path,
    stage,
    at,
    operator,
    family,
    version,
  } = g.v(ApplicationRubric, "rubric");

  return r
    .match(ApplicationRubric, {
      at,
      child: g.param("child", LearnerId),
      family,
      operator,
      package: pkg,
      path,
      stage,
      version,
    })
    .find({ at, family, operator, package: pkg, path, stage, version });
});

/**
 * The credit of the attempts of the item session a call names (`child`, `package`, `path`, `n`),
 * the session it graded.
 */
const creditsOf = g.query(ResultLevel).rule((r) => {
  const { at, earned, maximum, kind } = g.v(AttemptCredit, "credit");

  return r
    .match(AttemptCredit, {
      at,
      child: g.param("child", LearnerId),
      earned,
      kind,
      maximum,
      package: g.param("package", ResponseSnapshot.fields.package),
      path: g.param("path", ResponseSnapshot.fields.path),
      stage: g.param("stage", ResponseSnapshot.fields.stage),
    })
    .find({ at, earned, kind, maximum });
});

/**
 * The child's processed attempts, each with the completion status its response processing left.
 */
const completionsOf = g.query(ResultLevel).rule((r) => {
  const { package: pkg, path, stage, at, completionStatus } = g.v(ProcessedAttempt, "processed");

  return r
    .match(ProcessedAttempt, {
      at,
      child: g.param("child", LearnerId),
      completionStatus,
      package: pkg,
      path,
      stage,
    })
    .find({ at, completionStatus, package: pkg, path, stage });
});

/**
 * The child's snapshots' single values, each a cell, as they hold them.
 */
const snapshotSinglesOf = g.query(ResultLevel).rule((r) => {
  const { package: pkg, path, stage, at, variable, value } = g.v(SnapshotSingle, "single");

  return r
    .match(SnapshotSingle, {
      at,
      child: g.param("child", LearnerId),
      package: pkg,
      path,
      stage,
      value,
      variable,
    })
    .find({ at, package: pkg, path, stage, value, variable });
});

/**
 * The child's attempts' multiple values, each distinct value a cell with its count, as their
 * snapshots hold them.
 */
const snapshotMultiplesOf = g.query(ResultLevel).rule((r) => {
  const { package: pkg, path, stage, at, variable, value, count } = g.v(SnapshotMultiple, "bag");

  return r
    .match(SnapshotMultiple, {
      at,
      child: g.param("child", LearnerId),
      count,
      package: pkg,
      path,
      stage,
      value,
      variable,
    })
    .find({ at, count, package: pkg, path, stage, value, variable });
});

/**
 * The child's test outcome runs' single values (`TestOutcomeSingle`), each a cell, by its
 * sitting's stage, its run's instant and its variable.
 */
const testOutcomeSinglesOf = g.query(ResultLevel).rule((r) => {
  const { stage, at, variable, value } = g.v(TestOutcomeSingle, "single");

  return r
    .match(TestOutcomeSingle, {
      at,
      child: g.param("child", LearnerId),
      stage,
      value,
      variable,
    })
    .find({ at, stage, value, variable });
});

/**
 * The save each of the child's attempts submitted (`SubmittedSave`), by the attempt and the save's
 * instant: an end's attempt names the save its values are, and copies none of them.
 */
const submittedSavesOf = g.query(ResultLevel).rule((r) => {
  const { package: pkg, path, stage, at, saved } = g.v(SubmittedSave, "submitted");

  return r
    .match(SubmittedSave, {
      at,
      child: g.param("child", LearnerId),
      package: pkg,
      path,
      saved,
      stage,
    })
    .find({ at, package: pkg, path, saved, stage });
});

/**
 * The child's attempts, each by its item session and its instant.
 */
const attemptsOf = g.query(ResultLevel).rule((r) => {
  const { package: pkg, path, stage, at } = g.v(ResponseSnapshot, "attempt");

  return r
    .match(ResponseSnapshot, {
      at,
      child: g.param("child", LearnerId),
      kind: "attempt",
      package: pkg,
      path,
      stage,
    })
    .find({ at, package: pkg, path, stage });
});

/**
 * The child's members' built-in `duration` (`ItemDuration`), in microseconds, each by its sitting
 * and its item.
 */
const durationsOf = g.query(ResultLevel).rule((r) => {
  const { stage, package: pkg, path, micros } = g.v(ItemDuration, "duration");

  return r
    .match(ItemDuration, { child: g.param("child", LearnerId), micros, package: pkg, path, stage })
    .find({ micros, package: pkg, path, stage });
});

/**
 * The child's sittings' presence windows (`Presence`), each by its sitting, its ordinal and its
 * ends, half-open in microseconds on the database's clock, with its candidate session, that
 * session's start and what it holds of the window before it.
 */
const windowsOf = g.query(ResultLevel).rule((r) => {
  const { began, stage, during, k, n, priorEnd, priorK } = g.v(Presence, "window");

  return r
    .match(Presence, {
      began,
      child: g.param("child", LearnerId),
      during,
      k,
      n,
      priorEnd,
      priorK,
      stage,
    })
    .find({
      began,
      from: g.Range.lower(during),
      k,
      n,
      priorEnd,
      priorK,
      stage,
      to: g.Range.upper(during),
    });
});

/**
 * The child's present time (`PresentTime`), each by its sitting, its question visit's instant
 * read as microseconds, and its UTC day.
 */
const presentTimesOf = g.query(ResultLevel).rule((r) => {
  const { stage, at, day, micros, path } = g.v(PresentTime, "presentTime");

  return r
    .match(PresentTime, { at, child: g.param("child", LearnerId), day, micros, path, stage })
    .find({ at: g.Type.base(at), day, micros, path, stage });
});

/**
 * The child's sittings' last beacons (`LastPresence`).
 */
const lastPresencesOf = g.query(ResultLevel).rule((r) => {
  const { stage, at } = g.v(LastPresence, "lastPresence");

  return r
    .match(LastPresence, { at, child: g.param("child", LearnerId), stage })
    .find({ at, stage });
});

/**
 * A presence window as host rows of the call's one learner, written as no beacon writes one: the
 * overlap its key refuses.
 */
const windowFacts = g.ChangeSet.empty(ResultLevel).insertAllComputed(
  { Presence: [] },
  { child: learnerParam },
);

/**
 * A part clock as host rows, written as no sign of presence writes one: its current stretch
 * (`PartClock`, a put), a window (`Presence`, a put) and the latest windows (puts), each row
 * stating its child, and an earlier stretch (`PartStretch`, an insert) of the call's one learner
 * (`child`, stated once), each a fact the clock's laws judge ("Clock on screen", "Banked time",
 * "Stretches in turn", "Windows in turn", "Latest window", "Rolled below its budget"). The puts
 * state their child in each row: grizzle 47f03b72's putAllComputed refuses host rows given at the
 * call at the type (`types/changeset/changeset.ts` MemberShapeFit checks them against the whole
 * relation's facts, the computed child among them).
 */
const clockFacts = g.ChangeSet.empty(ResultLevel)
  .put(ResultLevel.relations.PartClock, [])
  .put(Presence, [])
  .put(ResultLevel.relations.PresenceLatest, [])
  .put(ResultLevel.relations.PresenceSessionLast, [])
  .insertAllComputed({ PartStretch: [] }, { child: learnerParam });

/**
 * The latest window of the sitting a call names by its key, `child` and `stage`, deleted, as no
 * sign of presence deletes one: its windows left with no latest window, which "Latest window"
 * refuses, a containment of `Presence` in `PresenceLatest` by the sitting. Every other law that
 * reads the latest window checks rows that match it, so a sitting with none breaks that one law
 * alone.
 */
const latestCleared = g.ChangeSet.empty(ResultLevel).deleteWhere({
  PresenceLatest: { child: g.param("child", LearnerId), stage: g.param("stage", SittingKey) },
});

/**
 * A part's end as host rows, written as no end writes one: an end at a window its statement did not
 * read, which "End at a window" judges, at the moment of the sitting the same statement stamps
 * (`TestMoment`), with the read its grade names (`EndRead`), as every end is written with one
 * ("Ended on a read"); then, one stratum after, the named sitting (`child`, `stage`) turning final
 * where the end settles it, with its test outcome run at the same instant, as a graded end writes
 * them (`#ledger/grading/writes.ts` settledOf and finalOf, "Unfinal ended", "Final has its run",
 * "Final at its run"), so an end of a sitting's last part breaks only the law its rows are
 * written to break.
 */
const endFacts = g.ChangeSet.sequence(
  g.ChangeSet.empty(ResultLevel).insertAllComputed(
    { EndRead: [], PartEnd: [], TestMoment: [] },
    { child: learnerParam },
  ),
  g.ChangeSet.empty(ResultLevel)
    .insert(
      ResultLevel.relations.TestOutcomeRun,
      g.query(ResultLevel).rule((r) => {
        const child = g.param("child", LearnerId);
        const stage = g.param("stage", SittingKey);

        return r
          .match(SettledSitting, { child, stage })
          .where(r.not(SittingFinal, { child, stage }))
          .find({ child, stage });
      }),
    )
    .insert(
      SittingFinal,
      g.query(ResultLevel).rule((r) => {
        const child = g.param("child", LearnerId);
        const stage = g.param("stage", SittingKey);

        return r
          .match(SettledSitting, { child, stage })
          .where(r.not(SittingFinal, { child, stage }))
          .find({ child, stage });
      }),
    ),
);

/**
 * An application's decision of an item stage as host rows, as its decision writes them
 * (`sessionWrites`): the stage of one item (`ItemStage`) and the control it states beside it
 * (`StageControl`).
 */
const stageFacts = g.ChangeSet.empty(ResultLevel).insertAllComputed(
  { ItemStage: [], StageControl: [] },
  { child: learnerParam },
);

/**
 * The item-stage answer read, clocked on the database's instant: what an answer of an item stage's
 * item reads of its item session.
 */
const itemAnswerInputs = g.clocked(itemAnswerInputsOf(ResultLevel), { readAt: "micros" });

/**
 * The parts of the sitting a call names with their clocks, as every application reads them every
 * second (`#ledger/part-clock.ts` partClockOf).
 */
const partClocksOf = g
  .query(ResultLevel)
  .rule((r) => r.find({ child: g.param("child", LearnerId), stage: g.param("stage", SittingKey) }))
  .attach("parts", partClockOf(ResultLevel), "array");

/**
 * What a sign of presence reads of the sitting a call names at the database's instant, the clocks
 * it moves by the window it puts (`#ledger/sitting-programs.ts` presenceClocks, which reads
 * signWindows), one statement: the read the suite counts the rows of, the one every sign, a
 * beacon's and a save's alike, makes before it writes, by the sitting's child and stage as
 * parameters, as the sign's own statement takes them.
 */
const signOf = g.clocked(
  g.query(ResultLevel).rule((r) => {
    const clocks = sittingPrograms.presenceClocks.bind({
      now: g.param("now", Reading),
      sittings: namedSitting.bind({
        child: g.param("child", LearnerId),
        stage: g.param("stage", SittingKey),
      }),
    });
    const { banked, child, during, n, part, stage, window } = g.v(clocks, "signClock");

    return r
      .match(clocks, { banked, child, during, n, part, stage, window })
      .find({ banked, child, during, n, part, stage, window });
  }),
  { now: { keys: [readingKey], unit: "micros" } },
);

/**
 * The parts of the test the call names (`TestPart`), each by its identifier with its element's
 * place, the key a part's applied limit is stated at (`PartBudget`).
 */
const testPartsOf = g.query(ResultLevel).rule((r) => {
  const { part, start } = g.v(TestPart, "testPart");

  return r
    .match(TestPart, {
      package: g.param("package", PackageName),
      part,
      path: g.param("path", TestSession.fields.path),
      start,
    })
    .find({ part, start });
});

/**
 * The child's parts' on-screen time by its definition (`OnScreenTime`), linear in the sitting's
 * windows, which the stored clock is held equal to.
 */
const onScreenTimesOf = g.query(ResultLevel).rule((r) => {
  const { stage, part, micros } = g.v(OnScreenTime, "onScreen");

  return r
    .match(OnScreenTime, { child: g.param("child", LearnerId), micros, part, stage })
    .find({ micros, part, stage });
});

/**
 * The child's parts' run-outs by their definition (`OnScreenRunOut`).
 */
const onScreenRunOutsOf = g.query(ResultLevel).rule((r) => {
  const { stage, part, at } = g.v(OnScreenRunOut, "onScreenRunOut");

  return r
    .match(OnScreenRunOut, { at, child: g.param("child", LearnerId), part, stage })
    .find({ at, part, stage });
});

/**
 * The child's item sessions, each with its control and its state as every application reads them
 * (`sessionControlOf`, the read an application attaches under its own read of a session).
 */
const sessionsOf = g
  .query(ResultLevel)
  .rule((r) => {
    const { package: pkg, path, stage } = g.v(ItemSession, "served");

    return r
      .match(ItemSession, { child: g.param("child", LearnerId), package: pkg, path, stage })
      .find({ child: g.param("child", LearnerId), package: pkg, path, stage });
  })
  .attach("control", sessionControlOf(ResultLevel), "array");

/**
 * The child's sittings, each with the latest save of each of its item sessions and every value it
 * holds (`savedRowsOf`, the read an application attaches under its own read of a sitting).
 */
const savesOf = g
  .query(ResultLevel)
  .rule((r) => {
    const { stage } = g.v(TestSession, "savedSitting");

    return r
      .match(TestSession, { child: g.param("child", LearnerId), stage })
      .find({ child: g.param("child", LearnerId), stage });
  })
  .attach("saves", savedRowsOf(ResultLevel), "array");

/**
 * The sitting a call names by its key, `child` and `stage`, with each of its item sessions at its
 * latest attempt, its values as they stand, its credit and its marks (`attemptRowsOf`, the read an
 * application attaches under its own read of a sitting, as a review of it reads it).
 */
const reviewOf = g
  .query(ResultLevel)
  .rule((r) => r.find({ child: g.param("child", LearnerId), stage: g.param("stage", SittingKey) }))
  .attach("attempts", attemptRowsOf(ResultLevel).sitting, "array");

/**
 * A start and a resumption at the member a call names (`namedEntries`, its `item`), a start at the
 * member its sitting places first (`firstEntries`), and a resumption where its candidate left the
 * sitting (`lastEntries`): each the ledger's one start or resumption, its `entries` bound on its
 * own part.
 */
const namedStart = sittingPrograms.startTest.bind({ entries: sittingPrograms.namedEntries });

const namedResume = sittingPrograms.resumeTest.bind({ entries: sittingPrograms.namedEntries });

const firstStart = sittingPrograms.startTest.bind({ entries: sittingPrograms.firstEntries });

const lastResume = sittingPrograms.resumeTest.bind({ entries: sittingPrograms.lastEntries });

/**
 * The child's presentations (`TestPresented`), each by its sitting, its candidate session and its
 * item document.
 */
const presentationsOf = g.query(ResultLevel).rule((r) => {
  const { stage, at, k, path } = g.v(TestPresented, "presentation");

  return r
    .match(TestPresented, { at, child: g.param("child", LearnerId), k, path, stage })
    .find({ at, k, path, stage });
});

/**
 * The members of the child's sittings in the order each presents them (`MemberPlace`): by stage,
 * then place, each with its item's document.
 */
const placesOf = g
  .query(ResultLevel)
  .rule((r) => {
    const { stage, place, path } = g.v(MemberPlace, "placed");

    return r
      .match(MemberPlace, { child: g.param("child", LearnerId), path, place, stage })
      .find({ path, place, stage });
  })
  .orderBy(["stage", "asc"], ["place", "asc"]);

/**
 * The child's runs of their tests' outcome processing (`TestOutcomeRun`), each by its stage and its
 * instant: none before the sitting's end ("Run after the end").
 */
const testRunsOf = g.query(ResultLevel).rule((r) => {
  const { stage, at } = g.v(TestOutcomeRun, "run");

  return r
    .match(TestOutcomeRun, { at, child: g.param("child", LearnerId), stage })
    .find({ at, stage });
});

/**
 * The child's final sittings (`SittingFinal`), each by its stage: an ended sitting none of whose
 * attempts waits for its response processing or an external score.
 */
const finalsOf = g.query(ResultLevel).rule((r) => {
  const { stage } = g.v(SittingFinal, "final");

  return r.match(SittingFinal, { child: g.param("child", LearnerId), stage }).find({ stage });
});

/**
 * The sections of a sitting whose candidate session's abort is recorded (`CatSessionAbort`), each
 * by its place: a session qti-pie ended, its `endSession` answered.
 */
const catAbortsOf = g.query(ResultLevel).rule((r) => {
  const { CatSessionAbort } = ResultLevel.relations;
  const { section } = g.v(CatSessionAbort, "abort");

  return r
    .match(CatSessionAbort, {
      child: g.param("child", LearnerId),
      section,
      stage: g.param("stage", SittingKey),
    })
    .find({ section });
});

/**
 * The PNP digests a sitting's session requests sent (`CatSessionPnp`), each by its section's place.
 */
const catPnpsOf = g.query(ResultLevel).rule((r) => {
  const { CatSessionPnp } = ResultLevel.relations;
  const { digest, section } = g.v(CatSessionPnp, "pnp");

  return r
    .match(CatSessionPnp, {
      child: g.param("child", LearnerId),
      digest,
      section,
      stage: g.param("stage", SittingKey),
    })
    .find({ digest, section });
});

/**
 * The child's sittings awaiting evaluation (`AwaitingEvaluation`), each by its stage: ended and not
 * final, the fact a screen reads.
 */
const awaitingEvaluationsOf = g.query(ResultLevel).rule((r) => {
  const { stage } = g.v(AwaitingEvaluation, "awaiting");

  return r.match(AwaitingEvaluation, { child: g.param("child", LearnerId), stage }).find({ stage });
});

/**
 * The child's settled sittings (`SettledSitting`), each by its stage: ended with no attempt not
 * final, the derivation SittingFinal is held to both ways, so an ended sitting awaits evaluation
 * ({@link awaitingEvaluationsOf}) exactly where it is not here.
 */
const settledSittingsOf = g.query(ResultLevel).rule((r) => {
  const { stage } = g.v(SettledSitting, "settled");

  return r.match(SettledSitting, { child: g.param("child", LearnerId), stage }).find({ stage });
});

/**
 * The item document the call names, as opening it reads it (`itemRowsOf`, the read every
 * application attaches under its own read of the item it serves): what served-item opens and
 * routes its PCIs from.
 */
const servedItemOf = g
  .query(ResultLevel)
  .rule((r) =>
    r.find({ package: g.param("package", PackageName), path: g.param("path", EntryPath) }),
  )
  .attach("item", (found) => itemRowsOf(found), "array");

/**
 * The test document the call names, as opening its rubric reads it (`testRowsOf`, the read every
 * application attaches under its own read of the sitting it serves): what served-item opens each
 * structure's rubric from.
 */
const servedTestOf = g
  .query(ResultLevel)
  .rule((r) =>
    r.find({ package: g.param("package", PackageName), path: g.param("path", EntryPath) }),
  )
  .attach("test", (found) => testRowsOf(found), "array");

/**
 * The document the call names as it is stored: its canonical text (pantry's `documentTextOf`, what
 * every application's read of a published document attaches), none for a document the package does
 * not hold. What a grade compiles the document's program from (`#ledger/grading/programs.ts`
 * storedInputOf), as the graded calls compile it
 * (`#ledger/test/graded-calls.ts` storedProgramsOf).
 */
const storedDocumentOf = g
  .query(ResultLevel)
  .rule((r) =>
    r.find({ package: g.param("package", PackageName), path: g.param("path", EntryPath) }),
  )
  .attach("document", (found) => documentTextOf(found), "array")
  .attach("rubrics", (found) => rubricRowsOf(found), "array");

/**
 * The tests of the call's package this runtime delivers (`DeliveredTest`), by their path.
 */
const deliveredTestsOf = g.query(ResultLevel).rule((r) => {
  const { path } = g.v(DeliveredTest, "delivered");

  return r.match(DeliveredTest, { package: g.param("package", PackageName), path }).find({ path });
});

/**
 * The open candidate session's presence beacon on the database's clock.
 */
const beaconTest = g.clocked(sittingPrograms.beaconTest.bind({ sittings: namedSitting }), {
  now: { keys: [readingKey], unit: "micros" },
});

/**
 * An end's read, served clocked: the sitting the call names as the grade of its end through the
 * part the call names reads it.
 */
const endInputs = g.clocked(endInputsOf(ResultLevel), { readAt: "micros" });

/**
 * A move's read, served clocked: the sitting the call names as the grade of a move to the member
 * the call names reads it, the parts it leaves the parts it ends.
 */
const moveInputs = g.clocked(moveInputsOf(ResultLevel), { readAt: "micros" });

/**
 * Whether a move to the member the call names ends a part: the parts it would end, read before the
 * move's read, so a move that ends none reads nothing more.
 */
const moveEnding = moveEndingOf(ResultLevel);

/**
 * Whether an answer's move on ends a part: the parts it would end, where the member answered is of
 * an individual part, read before the move's read.
 */
const answerEnding = answerEndingOf(ResultLevel);

/**
 * The answer read, clocked on the database's instant: what an answer and a save read of a member's
 * item session.
 */
const answerInputs = g.clocked(answerInputsOf(ResultLevel), { readAt: "micros" });

/**
 * An end's write, graded: the end of the sitting the call names through the part the call names,
 * its attempts, their grades and, at the sitting's end, the run.
 */
const endPartGraded = endPartGradedOf(ResultLevel).bind({ sittings: namedSitting });

/**
 * The graded end without its final stratum (`endPartStrataOf`): a sitting it leaves settled holds
 * no SittingFinal row, the write "Unfinal ended" refuses, which the suite plants as that law's
 * kill.
 */
const endPartUnfinal = endPartStrataOf(ResultLevel).bind({ sittings: namedSitting });

/**
 * A test outcome run of the named sitting (`child`, `stage`) once it is final, written as no grade
 * writes one (`#ledger/grading/writes.ts` settledOf runs none for a final sitting): a run after
 * the final, the write "Final at its run" refuses, which the suite plants as that law's kill.
 */
const runAfterFinal = g.ChangeSet.empty(ResultLevel).insert(
  ResultLevel.relations.TestOutcomeRun,
  g.query(ResultLevel).rule((r) => {
    const child = g.param("child", LearnerId);
    const stage = g.param("stage", SittingKey);

    return r.match(SittingFinal, { child, stage }).find({ child, stage });
  }),
);

/**
 * A presentation's write, graded: the presentation of the member the call names and the ends of
 * every part it leaves, over the sitting the call names.
 */
const presentGraded = g.clocked(presentGradedOf(ResultLevel).bind({ sittings: namedSitting }), {
  now: { keys: [readingKey], unit: "micros" },
});

/**
 * A start at the member the call names.
 */
const startTest = g.clocked(namedStart.bind({ sittings: namedSitting }), {
  now: { keys: [readingKey], unit: "micros" },
});

/**
 * A resumption at the member the call names.
 */
const resumeTest = g.clocked(namedResume.bind({ sittings: namedSitting }), {
  now: { keys: [readingKey], unit: "micros" },
});

/**
 * A pause: a beacon, then a suspension, in one transaction, on the database's clock.
 */
const pauseTest = g.clocked(
  g.ChangeSet.sequence(sittingPrograms.beaconTest, sittingPrograms.suspendTest).bind({
    sittings: namedSitting,
  }),
  { now: { keys: [readingKey], unit: "micros" } },
);

/**
 * A save of the member the call names.
 */
const saveTestItem = g.clocked(sittingPrograms.saveTestItem.bind({ sittings: namedSitting }), {
  now: { keys: [readingKey], unit: "micros" },
});

/**
 * The suspension of the sitting the call names.
 */
const suspendTest = sittingPrograms.suspendTest.bind({ sittings: namedSitting });

/**
 * The test runtime's own take of the sitting the call names.
 */
const takeSitting = sittingPrograms.take.bind({ taken: namedTaken });

/**
 * The test runtime's own take of the sitting the call names, with its timed parts' applied limits
 * as host rows ({@link budgetFacts}), in the take's one transaction, as an application's take
 * writes them.
 */
const takeTimed = g.ChangeSet.union(sittingPrograms.take, budgetFacts).bind({ taken: namedTaken });

/**
 * The presence role's workload: the beacon, the pause, a window and a part clock written as host
 * rows, each a write of Presence, and a sitting's latest window deleted ({@link latestCleared}).
 * The login's own, compiled with it for a moved clock (`#ledger/test/result-clock.ts`).
 */
export const presenceWorkload = g.workload(PresenceRunner, {
  beaconTest,
  clockFacts,
  latestCleared,
  pauseTest,
  windowFacts,
});

/**
 * The most one call of `result_suite` may take, its SLA: PostgreSQL ends a transaction of the
 * login past it (grizzle CONN-SLA: idle_in_transaction_session_timeout at it, transaction_timeout
 * one millisecond past it), so a call longer than it is killed, never waited on.
 *
 * Rule: an interactive login: twice the measured local worst server time, the fresh session's first
 * call (planning and compile) among the calls measured. Arithmetic: the end's read of a sitting of
 * that 5,208-member test, cold, every member presented and saved, 15,099.7 ms (takeSitting cold
 * 12,577; a present or save about 22 median); 2 x 15,099.7 = 30,199.4, rounded up. A CAT step is
 * not measured: no real CAT corpus exists locally.
 *
 * @limitKind provisional
 * @owner the ledger result suite's result_suite (`#ledger/test/result-level.ts`)
 * @unit milliseconds
 * @scope one call (transaction) of the login, on any installation of it
 * @guards a call whose client vanished holding its locks and session; a call past it is killed (25P03, 25P04)
 * @measure the worst server time of any call of the login, cold or warm
 * @evidence ~/.cache/qti-pie/sla-measure/ledger/spans.jsonl (prefix qtitest_3575fdad87c2, field ms) and sla-ledger-5208.json (packages/ledger/src/sla.db.test.ts under QTI_PIE_SLA=1)
 * @observed 2026-12-11 (SLA-MEASURE's worst-input pass), host load 250-400 on 64 cores
 * @environment metis-box under load (shared, 64 cores), PostgreSQL 19 local; PlanetScale PS-1280 is expected faster
 * @revalidate the PS-1280 run on Saturday 2026-12-13, then PIN6
 * @origin the coordinator's rule (2026-12-11): twice the measured worst, Bjorn's 2x compute headroom, plus the batch's bytes at 100 Mbit/s for a login the load uses
 * @recorded 2026-12-11
 */
export const resultSuiteSla = { millis: 30200 } as const;

/**
 * The suite's login, `result_suite`, acting as two roles: `result_runner`, and `presence_runner`,
 * the beacons, a pause, a window and a part clock written as host rows, each a write of Presence,
 * and a sitting's latest window deleted.
 */
export const ResultSuite = g.login(ResultLevel, "result_suite", [Suite, PresenceRunner], {
  connections: resultConnections,
  sla: resultSuiteSla,
  workload: [
    g.workload(Suite, {
      answerEnding,
      answerGraded: g.clocked(answerGradedOf(ResultLevel).bind({ sittings: namedSitting }), {
        now: { keys: [readingKey], unit: "micros" },
      }),
      answerInputs,
      applicationRubricsOf,
      applicationsOf,
      attemptsOf,
      awaitingEvaluationsOf,
      catAbortsOf,
      catAnswerGraded: g.clocked(catAnswerGradedOf(ResultLevel).bind({ sittings: namedSitting }), {
        now: { keys: [readingKey], unit: "micros" },
      }),
      catEndPartGraded: catEndPartGradedOf(ResultLevel).bind({ sittings: namedSitting }),
      catInputs: g.clocked(catInputsOf(ResultLevel), { readAt: "micros" }),
      catLuid: catLuidOf(ResultLevel),
      catOpen: g.clocked(
        g.ChangeSet.sequence(
          takeSitting,
          catStartGradedOf(ResultLevel).bind({ sittings: namedSitting }),
        ),
        { now: { keys: [readingKey], unit: "micros" } },
      ),
      catOpenInputs: g.clocked(catOpenInputsOf(ResultLevel), { readAt: "micros" }),
      catPnpsOf,
      ...catRegistrationReadsOf(ResultLevel),
      catRecord: catRegistrationRecordOf(ResultLevel),
      catSectionEnginesOf: catSectionEnginesOf(ResultLevel),
      catSectionFilesOf: catSectionFilesOf(ResultLevel),
      catSectionMediaOf: catSectionMediaOf(ResultLevel),
      catSectionsUsableOf: catSectionsUsableOf(ResultLevel),
      catStart: g.clocked(catStartGradedOf(ResultLevel).bind({ sittings: namedSitting }), {
        now: { keys: [readingKey], unit: "micros" },
      }),
      catUnknownSections: catUnknownSectionsOf(ResultLevel),
      completionsOf,
      creditsOf,
      deliveredTestsOf,
      durationsOf,
      endFacts,
      endInputs,
      endPartGraded,
      endPartUnfinal,
      evaluationGraded: evaluationGradedOf(ResultLevel).bind({ sittings: namedSitting }),
      evaluationInputs: evaluationInputsOf(ResultLevel),
      finalsOf,
      itemAnswerGraded: itemAnswerGradedOf(ResultLevel).bind({ sittings: namedSitting }),
      itemAnswerInputs,
      lastPresencesOf,
      moveEnding,
      moveInputs,
      onScreenRunOutsOf,
      onScreenTimesOf,
      operandsOf,
      partClocksOf,
      placesOf,
      presentGraded,
      presentTimesOf,
      presentationsOf,
      resumeLastTest: g.clocked(lastResume.bind({ sittings: namedSitting }), {
        now: { keys: [readingKey], unit: "micros" },
      }),
      resumeTest,
      reviewOf,
      runAfterFinal,
      saveTestItem,
      savesOf,
      servedItemOf,
      servedTestOf,
      sessionsOf,
      settledSittingsOf,
      signOf,
      snapshotMultiplesOf,
      snapshotSinglesOf,
      stageFacts,
      startFirstTest: g.clocked(firstStart.bind({ sittings: namedSitting }), {
        now: { keys: [readingKey], unit: "micros" },
      }),
      startTest,
      statusesOf,
      storedDocumentOf,
      submittedSavesOf,
      suspendTest,
      takeGuarded: sittingPrograms.take.bind({ taken: guardedTaken }),
      takeSitting,
      takeTimed,
      testOutcomeSinglesOf,
      testPartsOf,
      testRunsOf,
      windowsOf,
    }),
    presenceWorkload,
  ],
});

/**
 * A seat's key: a text of its own an application keys its account by, `seat_` and at most 64 ASCII
 * letters or digits, as metis's Clerk user is (`ClerkUser`), so the seat's unit leads with a key
 * no other field shares.
 */
const SeatId = g.str.regex("^seat_[0-9A-Za-z]{1,64}$");

/**
 * A seat: a learner an application knows by a key of its own (`seat`), the child learned from a
 * stored row rather than named by the call, as metis learns its signed-in student's child from its
 * Clerk account (`ClerkAccount`, its session's `sub`). Open, under a unit of its own key
 * ({@link Seating}'s `Seat`), outside the learner's (`#ledger/ledger.ts` learnerUnit), its key
 * leading with no `child`, as metis's account is, under its Clerk user's unit.
 */
const Seat = g.relation("Seat", { child: LearnerId, seat: SeatId }, ["seat"]);

/**
 * The level of the learned child's test (`#ledger/learned-child.db.test.ts`): the composition
 * and its seats, each seat a unit and open, as metis's `ClerkAccount` is (`g.unit("ClerkUser")`,
 * `g.mutable(ClerkAccount)`), the test level an application's own level over the delivery level
 * stands for.
 */
export const Seating = g.schema.extend(
  [ResultLevel],
  "Seating",
  [Seat],
  [g.unit("Seat", { seat: SeatId }, "keyed"), g.mutable(Seat)],
);

/**
 * The sitting a call names by its seat and its stage: the child its seat holds, learned from the
 * row, never a parameter, as metis's `ownOpenSitting` learns it.
 */
const seatedSitting = g.query(Seating).rule((r) => {
  const { child } = g.v(Seat, "seat");

  return r
    .match(Seat, { child, seat: g.param("seat", SeatId) })
    .find({ child, stage: g.param("stage", SittingKey) });
});

/**
 * The role of the learned child's test: every relation to read, and the test runtime's writes of
 * a sitting (`sittingWrites`), its seats among them, written as metis's Identity writes its
 * accounts.
 */
const SeatRunner = g.role(Seating, "seat_runner", g.wholeEntriesOf(Seating), {
  contexts: [],
  scope: {},
  writes: { ...sittingWrites, Seat: "write" },
});

/**
 * The seat a call names, its child: a member of {@link SeatedLogin}, which compiles.
 */
const seatOf = g.query(Seating).rule((r) => {
  const { child } = g.v(Seat, "seatOf");

  return r.match(Seat, { child, seat: g.param("seat", SeatId) }).find({ child });
});

/**
 * The test runtime's suspension of the sitting a call names by its seat and its stage ({@link
 * seatedSitting}), as {@link ResultSuite} serves it (`suspendTest`): the positive control of the
 * learned child's test, its child learned from the seat's row as the start's is, and passed on by
 * no query of more than one rule, so the borrow check binds it to the seat's key. Served by {@link
 * SeatedLogin}, so the installation's lock order ranks the seat's unit before the learner's, which
 * a write of a seated sitting holds under it: a write compiled beside the served ones borrows only
 * what that order ranks (grizzle's `UnrankedLock`).
 */
const seatedSuspend = sittingPrograms.suspendTest.bind({ sittings: seatedSitting });

/**
 * The most one call of `seated` may take, its SLA: PostgreSQL ends a transaction of the
 * login past it (grizzle CONN-SLA: idle_in_transaction_session_timeout at it, transaction_timeout
 * one millisecond past it), so a call longer than it is killed, never waited on.
 *
 * Rule: an interactive login: twice the measured local worst server time, the fresh session's first
 * call (planning and compile) among the calls measured. Arithmetic: suspendTest of the 5,208-member
 * sitting, cold first call, 688.0 ms (155 calls, median 138; seatOf under 1 ms); 2 x 688.0 =
 * 1,376.
 *
 * @limitKind provisional
 * @owner the ledger result suite's seated (`#ledger/test/result-level.ts`)
 * @unit milliseconds
 * @scope one call (transaction) of the login, on any installation of it
 * @guards a call whose client vanished holding its locks and session; a call past it is killed (25P03, 25P04)
 * @measure the worst server time of any call of the login, cold or warm
 * @evidence ~/.cache/qti-pie/sla-measure/ledger/spans.jsonl (prefix qtitest_3575fdad87c2, field ms) and sla-ledger-5208.json (packages/ledger/src/sla.db.test.ts under QTI_PIE_SLA=1)
 * @observed 2026-12-11 (SLA-MEASURE's worst-input pass), host load 250-400 on 64 cores
 * @environment metis-box under load (shared, 64 cores), PostgreSQL 19 local; PlanetScale PS-1280 is expected faster
 * @revalidate the PS-1280 run on Saturday 2026-12-13, then PIN6
 * @origin the coordinator's rule (2026-12-11): twice the measured worst, Bjorn's 2x compute headroom, plus the batch's bytes at 100 Mbit/s for a login the load uses
 * @recorded 2026-12-11
 */
export const seatedSla = { millis: 1376 } as const;

/**
 * The login of the learned child's test, `seated`: its role, its seat's read and its positive
 * control ({@link seatedSuspend}), so it generates; the start the test compiles in their place is
 * {@link seatedStartWorkload}.
 */
export const SeatedLogin = g.login(Seating, "seated", [SeatRunner], {
  connections: resultConnections,
  sla: seatedSla,
  workload: [g.workload(SeatRunner, { seatOf, suspendTest: seatedSuspend })],
});

/**
 * The positive control alone ({@link seatedSuspend}), which the learned child's test compiles in
 * its login's place before the start.
 */
export const seatedSuspendWorkload = g.workload(SeatRunner, { suspendTest: seatedSuspend });

/**
 * The test runtime's start at the member the call names, of the sitting its seat holds ({@link
 * seatedSitting}): the start {@link ResultSuite} serves (`startTest`) with its child learned from a
 * row, as metis's entry learns it.
 */
export const seatedStartWorkload = g.workload(SeatRunner, {
  startTest: g.clocked(namedStart.bind({ sittings: seatedSitting }), {
    now: { keys: [readingKey], unit: "micros" },
  }),
});
