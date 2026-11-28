/**
 * The composition the result relations' database suite (`#ledger/results.db.test.ts`, its AI-graded
 * essay, its templated item's take, its operators item and its adaptive item's attempts) runs on,
 * and its one login: pantry's QTI levels, the registry of qti-pie's general-purpose operators with
 * one grader version of `rubric-score` and the `ext:criteria` rubric use registered, as an
 * application that grades essays registers its own (metis's alphatest-operators;
 * `#ledger/evaluations.test.ts` composes the same), and the ledger and the delivery level over
 * them: the Delivery relations every application reads, here with a grader in force.
 * `grizzle.result.config.ts` installs it in a run's own database on the shared test cluster, and
 * nothing else does.
 *
 * The login publishes a package (pantry's `insertWrite`), writes an attempt's session facts as host
 * rows (`facts`, one insert of each relation it names, its rows the call's), grades the attempt's
 * sitting as the write that records it does (`grade`, P4's `gradeAttemptOf` over the sitting of the
 * session the call names, `sittingOfSessionOf`), records each application's evaluation through the
 * ledger's own evaluator write (`recordEvaluations`, `evaluationProgramsOf`) and a person's value
 * through its own person's-value write (`evaluate`, `personValueOf`'s `recordValue` over the call's
 * `scorer`), each grading and settling the attempt's sitting in its own transaction; begins every
 * item stage's session as an application's decision does (`begin`: its item session and seed, the
 * session the call names, and `takeValuesOf` over it, in one stratum, so what template processing
 * set and the record it begins with are the machine's), reading both what the take
 * stored and the machine's own run of it (`templateProcessingOf` over `takeArgumentsOf`); takes a
 * test's sitting through the test runtime's own take (`takeSitting`, and `takeGuarded` under the
 * guard an application states in its `taken`), writes an attempt of a member
 * as host rows (`sittingFacts`), then enters, presents in, saves in, answers in, beacons in (on the
 * database's clock), pauses (a beacon, then a suspension, in one
 * transaction), suspends and ends it through the test runtime's own programs (`sittingProgramsOf`),
 * writes a presence window as host rows, each over the sitting the call names, a timed entry with
 * the first budget the call gives, as an application's level writes it from its applied limit, and
 * an end followed by the finish (`finishTest`, `finishTestOf` sequenced after `endTest`, as every
 * application ends a sitting); and reads the Delivery relations the suite holds to its table, the
 * tests it delivers, each attempt's completion status and outcomes as its response processing wrote
 * them, each attempt's string values, its candidate sessions' budgets, each item session's control
 * and state as every application reads them (`sessionControlOf`), each sitting's item sessions at
 * their latest attempts as a review reads them (`attemptRowsOf`), and its presence windows,
 * present time and last beacons, one child's at a time.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { EntryPath, PackageName } from "@qti-pie/pantry/qti/limits.ts";
import { authorWrites, insertWrite } from "@qti-pie/pantry/qti/logins.ts";
import { QtiLom } from "@qti-pie/pantry/qti/lom.ts";
import { deliveryOf } from "#ledger/delivery.ts";
import {
  evaluationProgramsOf,
  evaluationWrites,
  personValueOf,
  personValueWrites,
} from "#ledger/evaluation-programs.ts";
import { finishTestOf } from "#ledger/finish.ts";
import {
  gradeAttemptOf,
  gradeAttemptWrites,
  takeArgumentsOf,
  takeValuesOf,
  takeValuesWrites,
} from "#ledger/grade.ts";
import { templateProcessingOf } from "#ledger/grading.ts";
import { LearnerId, SittingKey } from "#ledger/keys.ts";
import { ledgerOf, sessionWrites } from "#ledger/ledger.ts";
import { microsKey, Moment, readingKey } from "#ledger/sittings.ts";
import type { GraderVersion } from "#ledger/registry/contract.ts";
import { registryOf } from "#ledger/registry/levels.ts";
import { customOperators } from "#ledger/registry/operators.ts";
import { sessionControlOf } from "#ledger/session-control.ts";
import { presenceWrites, sittingProgramsOf, sittingWrites } from "#ledger/sitting-programs.ts";
import { attemptRowsOf } from "#ledger/attempt-rows.ts";
import { savedRowsOf } from "#ledger/saved-rows.ts";
import { sittingHeading, sittingOfSessionOf, takenHeading } from "#ledger/sitting-queries.ts";
import { settleWrites } from "#ledger/test-run-writes.ts";
import { itemRowsOf } from "#ledger/served-reads.ts";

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
  model: "grader",
  prompt: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  vendor: "grader",
  version: "rubric-score-1",
} as const satisfies GraderVersion;

/**
 * The rubric use the composition registers, the one an item's scorer rubric block names for
 * `rubric-score`.
 */
export const rubricUse = "ext:criteria";

/**
 * The delivery level over a registry with {@link grader} and {@link rubricUse}.
 */
export const ResultLevel = deliveryOf(
  ledgerOf(
    registryOf(QtiLom, {
      bindings: [],
      graders: [grader],
      operators: customOperators,
      rubricUses: [rubricUse],
      tables: [],
    }).Registry,
  ),
);

const {
  ApplicationDraw,
  ApplicationMaximum,
  ApplicationOperands,
  AttemptCredit,
  AwaitingEvaluation,
  AwaitingHumanEvaluation,
  DeliveredTest,
  HumanOperatorValue,
  ItemDuration,
  ItemSession,
  ItemSessionStatus,
  ItemSessionValue,
  ItemSessionValueSingle,
  LastPresence,
  MemberPlace,
  OutcomeInForceSingle,
  Package,
  PendingApplication,
  Presence,
  PresentTime,
  ProcessedAttempt,
  ResponseSnapshot,
  RubricGrader,
  SessionSeed,
  SittingFinal,
  SnapshotMultiple,
  SnapshotSingle,
  StartVariable,
  TestBudget,
  TestOutcomeSingle,
  TestPresented,
  TestSession,
  TestVisit,
  UnendedSitting,
  UnsettledSitting,
} = ResultLevel.relations;

/**
 * The session facts a case writes as host rows, one insert of each relation it names, with no row
 * of its own, its rows the call's: an attempt with its response, every instant the insert's own;
 * and, for history, the grading an import carries with it, the attempt's `ProcessedAttempt` and its
 * outcomes, in the same write. A fact that names a stored instant (an evaluation of the attempt, a
 * person's value) is no host row (grizzle's insert stamps every instant it is given none of), so
 * each is written by its own program below. An item session is no fact of it: a session begins by
 * {@link begin} or a sitting's take, so the machine writes its start ("Start of every session").
 */
const facts = g.ChangeSet.empty(ResultLevel).insertAll({
  ProcessedAttempt: [],
  ResponseSnapshot: [],
  SnapshotMultiple: [],
  SnapshotSingle: [],
});

/**
 * The suite's role: every relation to read, and each family it writes by the mode the ledger
 * exports it in (pantry's `authorWrites` and the ledger's `*Writes`): a package's relations, an
 * item session's, the evaluations and a person's value, the take's values, grading's, what settling
 * a sitting writes, and what the test runtime's programs write of a sitting. The presence window is
 * {@link PresenceRunner}'s.
 */
const Suite = g.role(ResultLevel, "result_runner", g.wholeEntriesOf(ResultLevel), {
  insert: [
    ...authorWrites.insert,
    ...sessionWrites.insert,
    ...evaluationWrites.insert,
    ...personValueWrites.insert,
    ...takeValuesWrites.insert,
    ...gradeAttemptWrites.insert,
    ...settleWrites.insert,
    ...sittingWrites.insert,
  ],
  write: [
    ...authorWrites.write,
    ...sessionWrites.write,
    ...evaluationWrites.write,
    ...personValueWrites.write,
    ...takeValuesWrites.write,
    ...gradeAttemptWrites.write,
    ...settleWrites.write,
    ...sittingWrites.write,
  ],
});

/**
 * The suite's presence role, a role of its own: every relation to read, and the ledger's presence
 * grants alone (`presenceWrites`), the beacon's window and a pause's suspension. An insert into
 * Presence, whose key holds a span, has no READ COMMITTED form, so this role runs SERIALIZABLE;
 * {@link Suite} holds every other write.
 */
const PresenceRunner = g.role(
  ResultLevel,
  "presence_runner",
  g.wholeEntriesOf(ResultLevel),
  presenceWrites,
);

/**
 * The test runtime's programs over the composition.
 */
const sittingPrograms = sittingProgramsOf(ResultLevel);

/**
 * The sitting a call names by its key, `child` and `stage`: what every sitting program's
 * `sittings` is bound to.
 */
const namedSitting = g
  .query(ResultLevel)
  .rule((r) => r.find({ child: r.param("child", LearnerId), stage: r.param("stage", SittingKey) }));

/**
 * An attempt of a sitting's member as host rows: its snapshot, of kind `attempt`, every instant the
 * insert's own.
 */
const sittingFacts = g.ChangeSet.empty(ResultLevel).insertAll({
  ResponseSnapshot: [],
});

/**
 * A timed sitting's first budget, `remaining`, beside its start: what an application's level
 * writes from its applied limit (edullm's `firstBudget`), here the call's.
 */
const firstBudget = g.ChangeSet.empty(ResultLevel).insert(
  TestBudget,
  g.query(ResultLevel).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const { child, stage } = g.v(sittings, "budgetedSitting");

    return r
      .match(sittings, { child, stage })
      .match(TestSession, { child, stage })
      .where(r.not(TestVisit, { child, stage }))
      .find({
        child,
        k: 0n,
        remaining: g.Type.cast(
          r.param("remaining", g.numeric(20, 0)),
          TestBudget.fields.remaining,
          microsKey,
        ),
        stage,
      });
  }),
);

/**
 * The sitting of the session a call names (`child`, `package`, `path`, `n`), the one every write
 * over a session binds `sittings` to.
 */
const sessionSitting = sittingOfSessionOf(ResultLevel);

/**
 * The item stage's session a call names, by its key, its stage and the seed its processing draws
 * under, as an application's decision makes one: what {@link begin} writes and takes.
 */
const namedSession = g.query(ResultLevel).rule((r) =>
  r.find({
    child: r.param("child", LearnerId),
    package: r.param("package", ItemSession.fields.package),
    path: r.param("path", ItemSession.fields.path),
    seed: r.param("seed", SessionSeed.fields.seed),
    stage: r.param("stage", ItemSession.fields.stage),
  }),
);

/**
 * An item stage's session, begun as an application's decision begins one (edullm's decideStage),
 * in one stratum: its item session and the seed its processing draws under ({@link namedSession}),
 * the control its stage states as host rows, and its take (`takeValuesOf`) over the same session,
 * so what its template processing set and the record it begins with are the machine's, as "Start
 * of every session" and "Item stage control" hold.
 */
const begin = g.ChangeSet.union(
  g.ChangeSet.empty(ResultLevel)
    .insert(
      ItemSession,
      g.query(ResultLevel).rule((r) =>
        r.find({
          child: r.param("child", LearnerId),
          package: r.param("package", ItemSession.fields.package),
          path: r.param("path", ItemSession.fields.path),
          stage: r.param("stage", ItemSession.fields.stage),
        }),
      ),
    )
    .insert(SessionSeed, namedSession)
    .insertAll({ StageControl: [] }),
  takeValuesOf(ResultLevel).bind({ takenSessions: namedSession }),
);

/**
 * The sitting a call names as an application's decision makes one, by its key, its test and its
 * decision's seed (`takenHeading`): what the test runtime's take reads.
 */
const namedTaken = g.query(ResultLevel).rule((r) =>
  r.find({
    child: r.param("child", takenHeading.child),
    package: r.param("package", takenHeading.package),
    path: r.param("path", takenHeading.path),
    seed: r.param("seed", takenHeading.seed),
    stage: r.param("stage", takenHeading.stage),
  }),
);

/**
 * The sitting a call names as {@link namedTaken} does, only where the child holds no unended sitting
 * of the test (`UnendedSitting`): the guard an application states in the query it binds `taken` to,
 * as edullm's QTI app (`appTaken`) and metis (`ownTaken`) do, which the sitting the take writes
 * makes false.
 */
const guardedTaken = g.query(ResultLevel).rule((r) => {
  const child = r.param("child", takenHeading.child);
  const pkg = r.param("package", takenHeading.package);
  const path = r.param("path", takenHeading.path);

  return r
    .match(DeliveredTest, { package: pkg, path })
    .where(r.not(UnendedSitting, { child, package: pkg, path }))
    .find({
      child,
      package: pkg,
      path,
      seed: r.param("seed", takenHeading.seed),
      stage: r.param("stage", takenHeading.stage),
    });
});

/**
 * The machine's own run of the template processing of the call's `sittings` (`sittingHeading`),
 * over takeArgumentsOf's readers bound to them as the take binds them, the registry's tables
 * unbound as the take passes them: what the take's stored values are held to
 * (`templateProcessingOf`, its seed the session's `SessionSeed`, its label `templateLabel` of the
 * item's identifier, no given value).
 */
const takeArguments = takeArgumentsOf(ResultLevel);

/**
 * The item sessions of the call's `sittings`, each with the seed its processing draws under, as the
 * take stored them: what the machine's own run of their template processing is given, as the take
 * gave its run the sessions it wrote.
 */
const storedSessions = g.query(ResultLevel).rule((r) => {
  const sittings = r.relation("sittings", sittingHeading);
  const { child, stage } = g.v(sittings, "storedSitting");
  const { package: pkg, path, seed } = g.v(SessionSeed, "storedSeed");

  return r
    .match(sittings, { child, stage })
    .match(SessionSeed, { child, package: pkg, path, seed, stage })
    .find({ child, package: pkg, path, seed, stage });
});

/**
 * The run's values once it ends, by holder, each single at its place a cell, keyed to the call's
 * sitting by its run key (child and stage, with package and path): the template variable's drawn
 * value among them.
 */
const takeRunValuesOf = g.query(ResultLevel).rule((r) => {
  const sittings = r.relation("sittings", sittingHeading);
  const sitting = { takenSessions: storedSessions.bind({ sittings }) };
  const run = g.Fn.row(templateProcessingOf, {
    area_coords: takeArguments.area_coords.bind(sitting),
    area_entries: takeArguments.area_entries.bind(sitting),
    area_mappings: takeArguments.area_mappings.bind(sitting),
    declaration_attributes: takeArguments.declaration_attributes.bind(sitting),
    declaration_texts: takeArguments.declaration_texts.bind(sitting),
    declarations: takeArguments.declarations.bind(sitting),
    declared_values: takeArguments.declared_values.bind(sitting),
    fields: takeArguments.fields.bind(sitting),
    interpolation_entries: takeArguments.interpolation_entries.bind(sitting),
    kinds: takeArguments.kinds.bind(sitting),
    lookups: takeArguments.lookups.bind(sitting),
    map_entries: takeArguments.map_entries.bind(sitting),
    mappings: takeArguments.mappings.bind(sitting),
    match_entries: takeArguments.match_entries.bind(sitting),
    multiples: takeArguments.multiples.bind(sitting),
    ordereds: takeArguments.ordereds.bind(sitting),
    programs: takeArguments.programs.bind(sitting),
    replies: takeArguments.replies.bind(sitting),
    runs: takeArguments.runs.bind(sitting),
    singles: takeArguments.singles.bind(sitting),
    table_bindings: takeArguments.table_bindings,
    table_entries: takeArguments.table_entries,
    table_values: takeArguments.table_values,
    vars: takeArguments.vars.bind(sitting),
    walk_areas: takeArguments.walk_areas.bind(sitting),
    walk_categories: takeArguments.walk_categories.bind(sitting),
    walk_coords: takeArguments.walk_coords.bind(sitting),
    walk_customs: takeArguments.walk_customs.bind(sitting),
    walk_equals: takeArguments.walk_equals.bind(sitting),
    walk_filters: takeArguments.walk_filters.bind(sitting),
    walk_floats: takeArguments.walk_floats.bind(sitting),
    walk_idents: takeArguments.walk_idents.bind(sitting),
    walk_integers: takeArguments.walk_integers.bind(sitting),
    walk_literals: takeArguments.walk_literals.bind(sitting),
    walk_names: takeArguments.walk_names.bind(sitting),
    walk_patterns: takeArguments.walk_patterns.bind(sitting),
    walk_refs: takeArguments.walk_refs.bind(sitting),
    walk_rounds: takeArguments.walk_rounds.bind(sitting),
    walk_texts: takeArguments.walk_texts.bind(sitting),
  });
  const { child, stage } = g.v(sittings, "runSitting");
  const { holds, identifier, package: pkg, path, place, value } = g.v(run.values, "runValue");

  return r
    .match(sittings, { child, stage })
    .match(run.values, { child, holds, identifier, package: pkg, path, place, stage, value })
    .find({ holds, identifier, path, place, value });
});

/**
 * What the take stored of the child's sessions: each value's header, by the rule that set it.
 */
const takenHeadersOf = g.query(ResultLevel).rule((r) => {
  const { package: pkg, path, stage, kind, variable } = g.v(ItemSessionValue, "takenHeader");

  return r
    .match(ItemSessionValue, {
      child: r.param("child", LearnerId),
      kind,
      package: pkg,
      path,
      stage,
      variable,
    })
    .find({ kind, path, variable });
});

/**
 * Its singles, each a cell.
 */
const takenSinglesOf = g.query(ResultLevel).rule((r) => {
  const {
    package: pkg,
    path,
    stage,
    kind,
    variable,
    value,
  } = g.v(ItemSessionValueSingle, "takenSingle");

  return r
    .match(ItemSessionValueSingle, {
      child: r.param("child", LearnerId),
      kind,
      package: pkg,
      path,
      stage,
      value,
      variable,
    })
    .find({ kind, path, value, variable });
});

/**
 * The ledger's evaluator write, `recordEvaluations` { replies, feedbacks, declines }, each grading
 * and settling the sitting its rows name in the strata after it, and its read-back of what still
 * waits for a person, which the suite's workload puts over its role as every application does.
 */
const evaluations = evaluationProgramsOf(ResultLevel);

/**
 * The suite's scorer: the call's `scorer`, whom the suite's role admits, as an application binds
 * the scorers it admits.
 */
const suiteScorer = g
  .query(ResultLevel)
  .rule((r) => r.find({ scorer: r.param("scorer", HumanOperatorValue.fields.scorer) }));

/**
 * A person's value of a rubric group while it waits for one (`AwaitingHumanEvaluation`), through
 * the ledger's own person's-value write (`personValueOf`'s `recordValue`), as every application
 * records one, over the suite's scorer: then the grading and settling of its attempt's sitting in
 * the same transaction. A group that does not wait finds no row, records nothing and answers
 * `unchanged`. It reads back what of the attempt still waits after it.
 */
const evaluate = personValueOf(ResultLevel).recordValue.bind({ scorers: suiteScorer });

/**
 * The child's attempts, each with its status and its item session's stage.
 */
const statusesOf = g.query(ResultLevel).rule((r) => {
  const { package: pkg, path, n, at, stage, status } = g.v(ItemSessionStatus, "status");

  return r
    .match(ItemSessionStatus, {
      at,
      child: r.param("child", LearnerId),
      n,
      package: pkg,
      path,
      stage,
      status,
    })
    .find({ at, n, package: pkg, path, stage, status });
});

/**
 * The child's recorded applications that wait for their evaluation.
 */
const applicationsOf = g.query(ResultLevel).rule((r) => {
  const { package: pkg, path, n, at, operator, stage } = g.v(PendingApplication, "application");

  return r
    .match(PendingApplication, {
      at,
      child: r.param("child", LearnerId),
      n,
      operator,
      package: pkg,
      path,
      stage,
    })
    .find({ at, n, operator, package: pkg, path, stage });
});

/**
 * The child's rubric groups that wait for a person's value.
 */
const awaitingOf = g.query(ResultLevel).rule((r) => {
  const { package: pkg, path, n, at, rubric, stage } = g.v(AwaitingHumanEvaluation, "group");

  return r
    .match(AwaitingHumanEvaluation, {
      at,
      child: r.param("child", LearnerId),
      n,
      package: pkg,
      path,
      rubric,
      stage,
    })
    .find({ at, n, package: pkg, path, rubric, stage });
});

/**
 * The child's recorded applications' request operands, each by the response its essay operand
 * names.
 */
const operandsOf = g.query(ResultLevel).rule((r) => {
  const {
    package: pkg,
    path,
    n,
    at,
    operator,
    identifier,
    stage,
    response,
    rubric,
    grader: version,
  } = g.v(ApplicationOperands, "operands");

  return r
    .match(ApplicationOperands, {
      at,
      child: r.param("child", LearnerId),
      grader: version,
      identifier,
      n,
      operator,
      package: pkg,
      path,
      response,
      rubric,
      stage,
    })
    .find({
      at,
      grader: version,
      identifier,
      n,
      operator,
      package: pkg,
      path,
      response,
      rubric,
      stage,
    });
});

/**
 * A package's `rubric-score` graders, each by its item's document and rubric group (the registry's
 * `RubricGrader`): one a group, however many applications name it and however many assemblies
 * place its document.
 */
const gradersOf = g.query(ResultLevel).rule((r) => {
  const { path, rubric, block, use, grader: version } = g.v(RubricGrader, "grader");

  return r
    .match(RubricGrader, {
      block,
      grader: version,
      package: r.param("package", ItemSession.fields.package),
      path,
      rubric,
      use,
    })
    .find({ block, grader: version, path, rubric, use });
});

/**
 * The child's recorded applications' maxima.
 */
const maximaOf = g.query(ResultLevel).rule((r) => {
  const { package: pkg, path, n, at, operator, maximum } = g.v(ApplicationMaximum, "maximum");

  return r
    .match(ApplicationMaximum, {
      at,
      child: r.param("child", LearnerId),
      maximum,
      n,
      operator,
      package: pkg,
      path,
    })
    .find({ at, maximum, n, operator, package: pkg, path });
});

/**
 * A package's recorded applications' draws.
 */
const drawsOf = g.query(ResultLevel).rule((r) => {
  const { path, operator, draw } = g.v(ApplicationDraw, "draw");

  return r
    .match(ApplicationDraw, {
      draw,
      operator,
      package: r.param("package", Package.fields.package),
      path,
    })
    .find({ draw, operator, path });
});

/**
 * The child's single outcomes in force, each a cell.
 */
const inForceSinglesOf = g.query(ResultLevel).rule((r) => {
  const { package: pkg, path, n, at, variable, value } = g.v(OutcomeInForceSingle, "inForce");

  return r
    .match(OutcomeInForceSingle, {
      at,
      child: r.param("child", LearnerId),
      n,
      package: pkg,
      path,
      value,
      variable,
    })
    .find({ at, n, package: pkg, path, value, variable });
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
      child: r.param("child", LearnerId),
      earned,
      kind,
      maximum,
      n: r.param("n", ItemSession.fields.n),
      package: r.param("package", ItemSession.fields.package),
      path: r.param("path", ItemSession.fields.path),
    })
    .find({ at, earned, kind, maximum });
});

/**
 * The child's processed attempts, each with the completion status its response processing left.
 */
const completionsOf = g.query(ResultLevel).rule((r) => {
  const { package: pkg, path, n, at, completionStatus } = g.v(ProcessedAttempt, "processed");

  return r
    .match(ProcessedAttempt, {
      at,
      child: r.param("child", LearnerId),
      completionStatus,
      n,
      package: pkg,
      path,
    })
    .find({ at, completionStatus, n, package: pkg, path });
});

/**
 * The child's snapshots' single values, each a cell, as they hold them.
 */
const snapshotSinglesOf = g.query(ResultLevel).rule((r) => {
  const { package: pkg, path, n, at, variable, value } = g.v(SnapshotSingle, "single");

  return r
    .match(SnapshotSingle, {
      at,
      child: r.param("child", LearnerId),
      n,
      package: pkg,
      path,
      value,
      variable,
    })
    .find({ at, n, package: pkg, path, value, variable });
});

/**
 * The child's attempts' multiple values, each distinct value a cell with its count, as their
 * snapshots hold them.
 */
const snapshotMultiplesOf = g.query(ResultLevel).rule((r) => {
  const { package: pkg, path, n, at, variable, value, count } = g.v(SnapshotMultiple, "bag");

  return r
    .match(SnapshotMultiple, {
      at,
      child: r.param("child", LearnerId),
      count,
      n,
      package: pkg,
      path,
      value,
      variable,
    })
    .find({ at, count, n, package: pkg, path, value, variable });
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
      child: r.param("child", LearnerId),
      stage,
      value,
      variable,
    })
    .find({ at, stage, value, variable });
});

/**
 * The child's attempts, each by its item session and its instant.
 */
const attemptsOf = g.query(ResultLevel).rule((r) => {
  const { package: pkg, path, n, at } = g.v(ResponseSnapshot, "attempt");

  return r
    .match(ResponseSnapshot, {
      at,
      child: r.param("child", LearnerId),
      kind: "attempt",
      n,
      package: pkg,
      path,
    })
    .find({ at, n, package: pkg, path });
});

/**
 * The child's members' built-in `duration` (`ItemDuration`), in microseconds, each by its sitting
 * and its item.
 */
const durationsOf = g.query(ResultLevel).rule((r) => {
  const { stage, package: pkg, path, micros } = g.v(ItemDuration, "duration");

  return r
    .match(ItemDuration, { child: r.param("child", LearnerId), micros, package: pkg, path, stage })
    .find({ micros, package: pkg, path, stage });
});

/**
 * The child's sittings' presence windows (`Presence`), each by its sitting and its ends, half-open
 * in microseconds on the database's clock.
 */
const windowsOf = g.query(ResultLevel).rule((r) => {
  const { stage, during } = g.v(Presence, "window");

  return r.match(Presence, { child: r.param("child", LearnerId), during, stage }).find({
    from: g.Range.lower(during, Moment),
    stage,
    to: g.Range.upper(during, Moment),
  });
});

/**
 * The child's present time (`PresentTime`), each by its sitting, its question visit's instant
 * read as microseconds, and its UTC day.
 */
const presentTimesOf = g.query(ResultLevel).rule((r) => {
  const { stage, at, day, micros, path } = g.v(PresentTime, "presentTime");

  return r
    .match(PresentTime, { at, child: r.param("child", LearnerId), day, micros, path, stage })
    .find({ at: g.Type.base(at), day, micros, path, stage });
});

/**
 * The child's sittings' last beacons (`LastPresence`).
 */
const lastPresencesOf = g.query(ResultLevel).rule((r) => {
  const { stage, at } = g.v(LastPresence, "lastPresence");

  return r
    .match(LastPresence, { at, child: r.param("child", LearnerId), stage })
    .find({ at, stage });
});

/**
 * A presence window as host rows, written as no beacon writes one: the overlap its key refuses.
 */
const windowFacts = g.ChangeSet.empty(ResultLevel).insert(Presence, []);

/**
 * The child's sittings' candidate session budgets (`TestBudget`), each by its sitting and place.
 */
const budgetsOf = g.query(ResultLevel).rule((r) => {
  const { stage, k, remaining } = g.v(TestBudget, "budgetRow");

  return r
    .match(TestBudget, { child: r.param("child", LearnerId), k, remaining, stage })
    .find({ k, remaining, stage });
});

/**
 * The child's item sessions, each with its control and its state as every application reads them
 * (`sessionControlOf`, the read an application attaches under its own read of a session).
 */
const sessionsOf = g
  .query(ResultLevel)
  .rule((r) => {
    const { package: pkg, path, n, stage } = g.v(ItemSession, "served");

    return r
      .match(ItemSession, { child: r.param("child", LearnerId), n, package: pkg, path, stage })
      .find({ child: r.param("child", LearnerId), n, package: pkg, path, stage });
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
      .match(TestSession, { child: r.param("child", LearnerId), stage })
      .find({ child: r.param("child", LearnerId), stage });
  })
  .attach("saves", savedRowsOf(ResultLevel), "array");

/**
 * The sitting a call names by its key, `child` and `stage`, with each of its item sessions at its
 * latest attempt, its values as they stand, its credit and its marks (`attemptRowsOf`, the read an
 * application attaches under its own read of a sitting, as a review of it reads it).
 */
const reviewOf = g
  .query(ResultLevel)
  .rule((r) => r.find({ child: r.param("child", LearnerId), stage: r.param("stage", SittingKey) }))
  .attach("attempts", attemptRowsOf(ResultLevel).sitting, "array");

/**
 * The child's item sessions' start records (`StartVariable`), each variable by its session's
 * sitting and item.
 */
const startsOf = g.query(ResultLevel).rule((r) => {
  const { stage, path, variable } = g.v(StartVariable, "start");

  return r
    .match(StartVariable, {
      child: r.param("child", LearnerId),
      package: r.param("package", StartVariable.fields.package),
      path,
      stage,
      variable,
    })
    .find({ path, stage, variable });
});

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
    .match(TestPresented, { at, child: r.param("child", LearnerId), k, path, stage })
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
      .match(MemberPlace, { child: r.param("child", LearnerId), path, place, stage })
      .find({ path, place, stage });
  })
  .orderBy(["stage", "asc"], ["place", "asc"]);

/**
 * The child's final sittings (`SittingFinal`), each by its stage: an ended sitting none of whose
 * attempts waits for its response processing or an external score.
 */
const finalsOf = g.query(ResultLevel).rule((r) => {
  const { stage } = g.v(SittingFinal, "final");

  return r.match(SittingFinal, { child: r.param("child", LearnerId), stage }).find({ stage });
});

/**
 * The child's sittings awaiting evaluation (`AwaitingEvaluation`), each by its stage: ended and not
 * final, the fact a screen reads.
 */
const awaitingEvaluationsOf = g.query(ResultLevel).rule((r) => {
  const { stage } = g.v(AwaitingEvaluation, "awaiting");

  return r.match(AwaitingEvaluation, { child: r.param("child", LearnerId), stage }).find({ stage });
});

/**
 * The child's sittings that hold an attempt not final (`UnsettledSitting`), each by its stage: the
 * derivation "Unfinal ended" reads, which {@link awaitingEvaluationsOf} is held equal to on every
 * ended sitting.
 */
const unsettledSittingsOf = g.query(ResultLevel).rule((r) => {
  const { stage } = g.v(UnsettledSitting, "unsettled");

  return r.match(UnsettledSitting, { child: r.param("child", LearnerId), stage }).find({ stage });
});

/**
 * The item document the call names, as opening it reads it (`itemRowsOf`, the read every
 * application attaches under its own read of the item it serves): what served-item opens and
 * routes its PCIs from.
 */
const servedItemOf = g
  .query(ResultLevel)
  .rule((r) =>
    r.find({ package: r.param("package", PackageName), path: r.param("path", EntryPath) }),
  )
  .attach("item", (found) => itemRowsOf(found), "array");

/**
 * The tests of the call's package this runtime delivers (`DeliveredTest`), by their path.
 */
const deliveredTestsOf = g.query(ResultLevel).rule((r) => {
  const { path } = g.v(DeliveredTest, "delivered");

  return r.match(DeliveredTest, { package: r.param("package", PackageName), path }).find({ path });
});

/**
 * The open candidate session's presence beacon on the database's clock.
 */
const beaconTest = g.clocked(
  sittingPrograms.beaconTest.bind({ sittings: namedSitting }),
  { now: "micros" },
  { now: readingKey },
);

/**
 * The end of the sitting the call names.
 */
const endTest = sittingPrograms.endTest.bind({ sittings: namedSitting });

/**
 * A start at the member the call names.
 */
const startTest = namedStart.bind({ sittings: namedSitting });

/**
 * A timed start, with the first budget the call gives.
 */
const startTimedTest = g.ChangeSet.union(namedStart, firstBudget).bind({ sittings: namedSitting });

/**
 * A resumption at the member the call names.
 */
const resumeTest = namedResume.bind({ sittings: namedSitting });

/**
 * The end followed by the finish, as every application ends a sitting.
 */
const finishTest = g.ChangeSet.sequence(sittingPrograms.endTest, finishTestOf(ResultLevel)).bind({
  sittings: namedSitting,
});

/**
 * A pause: a beacon, then a suspension, in one transaction, on the database's clock.
 */
const pauseTest = g.clocked(
  g.ChangeSet.sequence(sittingPrograms.beaconTest, sittingPrograms.suspendTest).bind({
    sittings: namedSitting,
  }),
  { now: "micros" },
  { now: readingKey },
);

/**
 * A presentation of the member the call names.
 */
const presentItem = sittingPrograms.presentItem.bind({ sittings: namedSitting });

/**
 * A save of the member the call names.
 */
const saveTestItem = sittingPrograms.saveTestItem.bind({ sittings: namedSitting });

/**
 * The suspension of the sitting the call names.
 */
const suspendTest = sittingPrograms.suspendTest.bind({ sittings: namedSitting });

/**
 * The test runtime's own take of the sitting the call names.
 */
const takeSitting = sittingPrograms.take.bind({ taken: namedTaken });

/**
 * The presence role's workload: the beacon, the pause and a window written as host rows, each an
 * insert into Presence. The login's own, and compiled for a moved clock beside
 * {@link clockedWorkload} (`#ledger/test/result-clock.ts`).
 */
export const presenceWorkload = g.workload(PresenceRunner, { beaconTest, pauseTest, windowFacts });

/**
 * The suite's login, `result_suite`, acting as two roles: `result_runner`, and `presence_runner`,
 * the beacons, a pause and a window written as host rows, each an insert into Presence.
 */
export const ResultSuite = g.login(ResultLevel, "result_suite", [Suite, PresenceRunner], {
  workload: [
    g.workload(Suite, {
      answerTestItem: sittingPrograms.answerTestItem.bind({ sittings: namedSitting }),
      applicationsOf,
      attemptsOf,
      awaitingEvaluationsOf,
      awaitingOf,
      begin,
      budgetsOf,
      completionsOf,
      creditsOf,
      deliveredTestsOf,
      drawsOf,
      durationsOf,
      endTest,
      evaluate,
      facts,
      finalsOf,
      finishTest,
      grade: gradeAttemptOf(ResultLevel).bind({ sittings: sessionSitting }),
      gradersOf,
      inForceSinglesOf,
      lastPresencesOf,
      maximaOf,
      operandsOf,
      placesOf,
      presentItem,
      presentTimesOf,
      presentationsOf,
      publish: g.ChangeSet.union(insertWrite, g.ChangeSet.empty(ResultLevel)),
      recordEvaluations: g.ChangeSet.over(Suite, evaluations.recordEvaluations),
      resumeLastTest: lastResume.bind({ sittings: namedSitting }),
      resumeTest,
      reviewOf,
      saveTestItem,
      savesOf,
      servedItemOf,
      sessionsOf,
      sittingFacts,
      snapshotMultiplesOf,
      snapshotSinglesOf,
      startFirstTest: firstStart.bind({ sittings: namedSitting }),
      startTest,
      startTimedTest,
      startsOf,
      statusesOf,
      suspendTest,
      takeGuarded: sittingPrograms.take.bind({ taken: guardedTaken }),
      takeRunValuesOf,
      takeSitting,
      takenHeadersOf,
      takenSinglesOf,
      testOutcomeSinglesOf,
      unsettledSittingsOf,
      windowsOf,
    }),
    presenceWorkload,
  ],
});

/**
 * The programs of the suite's runner its families over a moved clock call
 * (`#ledger/test/result-clock.ts`): a sitting's take, its entries, suspension, saves, presentation
 * and end, written as host rows where the family writes them, and the reads that hold their time;
 * the beacon and the pause are the presence role's ({@link presenceWorkload}). A workload of no
 * login's: `#ledger/test/result-clock.ts` compiles the login with it and the presence workload in
 * the place of the login's own, so the file `grizzle generate` writes for the login is untouched
 * by it.
 */
export const clockedWorkload = g.workload(Suite, {
  attemptsOf,
  budgetsOf,
  durationsOf,
  endTest,
  finishTest,
  lastPresencesOf,
  presentItem,
  presentTimesOf,
  resumeTest,
  saveTestItem,
  sittingFacts,
  snapshotSinglesOf,
  startTest,
  startTimedTest,
  suspendTest,
  takeSitting,
  windowsOf,
});

/**
 * The suite's login as its families over a moved clock serve it: the same login and role, with the
 * clocked workload in the place of its own, the file `#ledger/test/result-clock.ts` compiles for a
 * moved clock, so a run compiles the programs those families call and no other.
 */
export type ClockedSuite = g.Login<
  typeof ResultLevel,
  "result_suite",
  readonly [typeof Suite, typeof PresenceRunner],
  readonly [typeof clockedWorkload, typeof presenceWorkload]
>;
