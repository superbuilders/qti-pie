/**
 * The graded writes (G5 §3, step 3): what a TypeScript grade's result writes, in one statement, its
 * rows carried as relation parameters, which only the ledger's `…ParamsOf` builds from a `Graded`
 * result, so no other value reaches them. The database stamps every instant, so a grade's rows join
 * the attempts an earlier stratum of the same write inserted, by their item session.
 *
 * - {@link endPartGradedOf}: an end through a part the call names (`#ledger/sitting-programs.schema.ts`
 *   endPart, every unended part through it, at one instant), then {@link closeOf};
 *   {@link catEndPartGradedOf}, the same with a CAT 1.0 step's facts beside its end and its reports
 *   after its grades, where the end meets candidate sessions.
 * - {@link presentGradedOf}: a presentation (`presentItem`), which ends every part it leaves, then
 *   {@link closeOf}.
 * - {@link showGradedOf}: a page's show (`showTest`), a suspended sitting's resumption at the member
 *   the call names or, in an open candidate session, the move to it, which ends every part it
 *   leaves, then {@link closeOf}.
 * - {@link answerGradedOf}: an answer or a skip in an individual part: its attempt, values and move,
 *   which ends every part a move into a later part leaves, then {@link closeOf}, which grades the
 *   answer's attempt with every attempt the ends write; {@link catAnswerGradedOf}, the same with a
 *   CAT 1.0 step's facts beside its answer and its reports after its grades, where an engine
 *   decides the move.
 * - {@link catStartGradedOf}: a start whose first member a CAT 1.0 step decides, its facts beside the
 *   start.
 * - {@link finishEndOf}: in a CAT 1.0 step's answer or start, the test's end where the step finished
 *   it, nothing following the section whose session the write ended: the end of its last part by
 *   `event`, beside the end's read, its pending members and their presented times, so the sitting
 *   settles and turns final in the same write.
 * - {@link closeOf}: what each part's end the write stored submits: an attempt for each member its
 *   end submits (the close rule, `#ledger/sitting-queries.schema.ts` closeReadsParamsOf), naming the save
 *   it submitted (`SubmittedSave`, X9) or submitting its defaults (`DefaultSubmission`), its values
 *   never copied, beside the end's read (`EndRead`, one a part's end: no part's end is stored
 *   ungraded, "Ended on a read") and its pending members (`EndPending`), and, at the sitting's end
 *   (`SittingEnd`, its last part's), its members' presented times (`EndDuration`); each attempt's
 *   grade; and, at the sitting's end where nothing is pending, the test's outcome run and the
 *   sitting turning final.
 * - {@link evaluationGradedOf}: the evaluator's replies, feedbacks and declines, then the completion
 *   of every attempt whose grade waited on them, and the sitting's run and finality where it is
 *   done.
 *
 * No program here takes the learner in any form: each one's learner is the session's own, pinned
 * through the application's binding (`#ledger/ledger.schema.ts` learnerPinOf), and every
 * learner-keyed row a write inserts is over that pinned learner, its rule joining the pin. Its
 * `sittings` and `parts` relation parameters name no learner (`#ledger/sitting-queries.schema.ts`
 * sittingHeading, partHeading), and no head of a query here carries one. An instant a write records
 * of a read (`readAt`, a grade's `GradedRead` and a part's end's `EndRead`) is that read's own, the
 * database's clock at the read: a past fact the write stores, from which it decides nothing.
 *
 * Every grade writes, of each attempt it graded, the read it was computed from (`GradedRead`), the
 * processed attempt it followed (`GradedOn`, `GradedFirst`), its processing or its demands, its
 * credit and marks, and its outcomes' cells. An attempt is written only for a member the close
 * rule submits and the grade graded, so the grade can neither add nor drop a member ("Submitted
 * together", "Graded with its attempt"); its save is the one the grade read ("Graded its latest
 * save").
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema"
import { declaring, perLevel } from "#ledger/declaring.schema.ts";
import { catStrataOf } from "#ledger/cat-writes.schema.ts";
import { evaluationProgramsOf } from "#ledger/evaluation-programs.schema.ts";
import { learnerPinOf, SnapshotKind } from "#ledger/ledger.schema.ts";
import { snapshotClockOf, snapshotStampOf } from "#ledger/snapshot-stamp.schema.ts";
import { PartEndBy } from "#ledger/sittings.schema.ts";
import { responseTargetParamsOf, sittingProgramsOf } from "#ledger/sitting-programs.schema.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.schema.ts";
import { closeReadsParamsOf, partHeading, sittingHeading } from "#ledger/sitting-queries.schema.ts";
import { QtiIdentifier } from "@qti-pie/qti/qti/limits.schema.ts";

/**
 * The relations the graded writes insert beside the sitting programs'
 * (`#ledger/sitting-programs.schema.ts` sittingWrites), by name and by the mode a role writes each by,
 * each closed, so a role's insert list names it: an attempt and a save (`ResponseSnapshot`), a
 * default submission, the processed attempt a grade followed or none, an attempt's processing, its
 * demands, its credit and marks and its outcomes' cells, and a sitting's run, its test outcomes'
 * cells and its turning final. A sitting's member's and an item stage's attempts alike.
 */
export const gradeWrites = {
  ApplicationDemand: "insert",
  ApplicationRubric: "insert",
  AttemptCredit: "insert",
  AttemptMark: "insert",
  AttemptUnscored: "insert",
  DefaultSubmission: "insert",
  EndDuration: "insert",
  EndPending: "insert",
  EndRead: "insert",
  GradedFirst: "insert",
  GradedOn: "insert",
  GradedRead: "insert",
  ProcessedAttempt: "insert",
  ResponseSnapshot: "insert",
  SittingFinal: "insert",
  SnapshotMultiple: "insert",
  SnapshotOrdered: "insert",
  SnapshotRecord: "insert",
  SnapshotSingle: "insert",
  TestOutcomeMultiple: "insert",
  TestOutcomeOrdered: "insert",
  TestOutcomeRecord: "insert",
  TestOutcomeRun: "insert",
  TestOutcomeSingle: "insert",
} as const;

/**
 * Each of the call's sittings turning final, in the statement that makes it so, one stratum after
 * every row that may settle it: it is settled (`SettledSitting`: ended, and no item session of its
 * stage waiting on anything, Results Reporting, Table 2.7.7, `final`), and it holds no
 * `SittingFinal` yet; the row stamped at the call's instant.
 *
 * @param delivery - The Delivery level.
 * @returns The stratum, over the call's `sittings`.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
const finalOf = perLevel((delivery: DeliveryLevel) => {
  const { SettledSitting, SittingFinal } = delivery.relations;

  const built = g
    .transition(delivery.layer)
    .params({ sittings: g.relationParam(sittingHeading) })
    .changes((u) => [
      u.insert(SittingFinal, (r, p) => {
        const sittings = p.sittings;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(r.vars({ finalLearner: pin.mapping }).finalLearner);
        const { stage } = r.vars({ finalSitting: sittings }).finalSitting;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
          .atom(SettledSitting, { child, stage })
          .select(r.antijoin(SittingFinal, { child, stage }))
          .project({ child, stage });
      }),
    ]);

  return declaring(built, []);
});

/**
 * The grade of the attempts a write inserts (G5 §3, step 3), one stratum after them: for each
 * attempt of the call's sittings no grade has written yet, by its item document, what the grade's
 * relation parameters give of it: its processing (`processed`, with its completion status) or the
 * demands it waits on (`demands`), the processed attempt its grade followed (`gradedOn`, its
 * instant in microseconds, L4) or none (`gradedFirst`), its credit (`credits`) and its marks
 * (`marks`), and its outcomes' cells (`outcomeSingles`, `outcomeMultiples`, `outcomeOrdereds`,
 * `outcomeFields`). The one grade stratum every graded write sequences, a sitting's member's and an
 * item stage's ({@link itemAnswerGradedOf}) alike, so every attempt is held to the same graded
 * laws by the same rows.
 *
 * @param delivery - The Delivery level.
 * @returns The stratum, over the call's `sittings` and those parameters.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const gradesOf = perLevel((delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const processedHeading = {
    completionStatus: f.ProcessedAttempt.heading.completionStatus,
    package: f.ProcessedAttempt.heading.package,
    path: f.ProcessedAttempt.heading.path,
  } as const;
  const demandHeading = {
    operator: f.ApplicationDemand.heading.operator,
    package: f.ApplicationDemand.heading.package,
    path: f.ApplicationDemand.heading.path,
  } as const;
  const rubricHeading = {
    family: f.ApplicationRubric.heading.family,
    operator: f.ApplicationRubric.heading.operator,
    package: f.ApplicationRubric.heading.package,
    path: f.ApplicationRubric.heading.path,
    version: f.ApplicationRubric.heading.version,
  } as const;
  const { package: packageField, path: pathField } = f.ResponseSnapshot.heading;
  const { variable } = f.SnapshotSingle.heading;
  const cell = f.SnapshotSingle.heading.value;
  const outcomeHeadings = {
    fields: {
      field: f.SnapshotRecord.heading.field,
      package: packageField,
      path: pathField,
      value: cell,
      variable,
    },
    multiples: {
      count: f.SnapshotMultiple.heading.count,
      package: packageField,
      path: pathField,
      value: cell,
      variable,
    },
    ordereds: {
      package: packageField,
      path: pathField,
      place: f.SnapshotOrdered.heading.place,
      value: cell,
      variable,
    },
    singles: { package: packageField, path: pathField, value: cell, variable },
  } as const;
  const unscoredHeading = { package: packageField, path: pathField } as const;
  const creditHeading = {
    earned: f.AttemptCredit.heading.earned,
    kind: f.AttemptCredit.heading.kind,
    maximum: f.AttemptCredit.heading.maximum,
    package: packageField,
    path: pathField,
  } as const;
  const markHeading = {
    copies: f.AttemptMark.heading.copies,
    mark: f.AttemptMark.heading.mark,
    package: packageField,
    path: pathField,
    place: f.AttemptMark.heading.place,
    value: cell,
    variable,
  } as const;
  const gradedOnHeading = { package: packageField, path: pathField, prior: g.int8 } as const;
  const gradedFirstHeading = { package: packageField, path: pathField } as const;
  const readHeading = {
    duration: f.GradedRead.heading.duration,
    inputDigest: f.GradedRead.heading.inputDigest,
    package: packageField,
    path: pathField,
    readAt: f.GradedRead.heading.readAt,
  } as const;
  /**
   * Each attempt of one of the call's sittings no grade has written, of a member the grade's
   * `reads` names (keyed by its item document, so a write that grades nothing reads no attempt):
   * neither processed nor waiting on a demand. Every write of an attempt grades it ("Graded with
   * its attempt"), so these are the attempts an earlier stratum of this write inserted.
   */
  const ungradedAttempt = g
    .query("ungradedAttempt", delivery.layer)
    .params({ reads: g.relationParam(readHeading), sittings: g.relationParam(sittingHeading) })
    .rule((r, p) => {
      const sittings = p.sittings;
      const graded = p.reads;
      const pin = learnerPinOf(delivery.learner);
      const { bindings, child } = pin.of(r.vars({ gradedLearner: pin.mapping }).gradedLearner);
      const { path } = r.vars({ gradedPath: graded }).gradedPath;
      const { stage } = r.vars({ gradedSitting: sittings }).gradedSitting;
      const { at, package: pkg } = r.vars({ ungradedAttempt: f.ResponseSnapshot }).ungradedAttempt;

      return r
        .atom(pin.mapping, bindings)
        .atom(graded, { package: pkg, path })
        .atom(sittings, { stage })
        .atom(f.ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
        .select(
          g.and(
            r.antijoin(f.ProcessedAttempt, { at, child, package: pkg, path, stage }),
            r.antijoin(f.ApplicationDemand, { at, child, package: pkg, path, stage }),
          ),
        )
        .project({ at, package: pkg, path, stage });
    });

  /**
   * What a grade's result writes of each attempt the call's `attempt` read names: its processing,
   * credit, marks and outcomes' cells.
   *
   * @param attempt - The attempts, over the call's `sittings`.
   * @returns The inserts.
   */
  const resultParams = {
    credits: g.relationParam(creditHeading),
    marks: g.relationParam(markHeading),
    outcomeFields: g.relationParam(outcomeHeadings.fields),
    outcomeMultiples: g.relationParam(outcomeHeadings.multiples),
    outcomeOrdereds: g.relationParam(outcomeHeadings.ordereds),
    outcomeSingles: g.relationParam(outcomeHeadings.singles),
    processed: g.relationParam(processedHeading),
    reads: g.relationParam(readHeading),
    sittings: g.relationParam(sittingHeading),
    unscored: g.relationParam(unscoredHeading),
  } as const;

  /**
   * A transition's start over the grade's result's parameters, which {@link resultsOf}'s changes
   * are typed over.
   */
  const overResults = g.transition(delivery.layer).params(resultParams);

  const resultsOf =
    (target: typeof ungradedAttempt): Parameters<typeof overResults.changes>[0] =>
    (u) => [
      u.insert(f.ProcessedAttempt, (r, p) => {
        const attempt = target.bind({
          reads: p.reads,
          sittings: p.sittings,
        });
        const processed = p.processed;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ processedAttemptLearner: pin.mapping }).processedAttemptLearner,
        );
        const {
          at,
          stage,
          package: pkg,
          path,
        } = r.vars({ processedAttempt: attempt }).processedAttempt;
        const { completionStatus } = r.vars({ processedStatus: processed }).processedStatus;

        return r
          .atom(pin.mapping, bindings)
          .atom(attempt, { at, package: pkg, path, stage })
          .atom(processed, { completionStatus, package: pkg, path })
          .project({ at, child, completionStatus, package: pkg, path, stage });
      }),
      u.insert(f.AttemptUnscored, (r, p) => {
        const attempt = target.bind({
          reads: p.reads,
          sittings: p.sittings,
        });
        const unscored = p.unscored;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ unscoredAttemptLearner: pin.mapping }).unscoredAttemptLearner,
        );
        const {
          at,
          stage,
          package: pkg,
          path: item,
        } = r.vars({ unscoredAttempt: attempt }).unscoredAttempt;

        return r
          .atom(pin.mapping, bindings)
          .atom(attempt, { at, package: pkg, path: item, stage })
          .atom(unscored, { package: pkg, path: item })
          .project({ at, child, package: pkg, path: item, stage });
      }),
      u.insert(f.AttemptCredit, (r, p) => {
        const attempt = target.bind({
          reads: p.reads,
          sittings: p.sittings,
        });
        const credits = p.credits;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ creditedAttemptLearner: pin.mapping }).creditedAttemptLearner,
        );
        const {
          at,
          stage,
          package: pkg,
          path: item,
        } = r.vars({ creditedAttempt: attempt }).creditedAttempt;
        const { earned, kind, maximum } = r.vars({ credit: credits }).credit;

        return r
          .atom(pin.mapping, bindings)
          .atom(attempt, { at, package: pkg, path: item, stage })
          .atom(credits, { earned, kind, maximum, package: pkg, path: item })
          .project({ at, child, earned, kind, maximum, package: pkg, path: item, stage });
      }),
      u.insert(f.AttemptMark, (r, p) => {
        const attempt = target.bind({
          reads: p.reads,
          sittings: p.sittings,
        });
        const marks = p.marks;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ markedAttemptLearner: pin.mapping }).markedAttemptLearner,
        );
        const {
          at,
          stage,
          package: pkg,
          path: item,
        } = r.vars({ markedAttempt: attempt }).markedAttempt;
        const { copies, mark, place, value, variable: name } = r.vars({ mark: marks }).mark;

        return r
          .atom(pin.mapping, bindings)
          .atom(attempt, { at, package: pkg, path: item, stage })
          .atom(marks, { copies, mark, package: pkg, path: item, place, value, variable: name })
          .project({
            at,
            child,
            copies,
            mark,
            package: pkg,
            path: item,
            place,
            stage,
            value,
            variable: name,
          });
      }),
      u.insert(f.SnapshotSingle, (r, p) => {
        const attempt = target.bind({
          reads: p.reads,
          sittings: p.sittings,
        });
        const values = p.outcomeSingles;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ singleAttemptLearner: pin.mapping }).singleAttemptLearner,
        );
        const {
          at,
          stage,
          package: pkg,
          path: item,
        } = r.vars({ singleAttempt: attempt }).singleAttempt;
        const { value, variable: name } = r.vars({ single: values }).single;

        return r
          .atom(pin.mapping, bindings)
          .atom(attempt, { at, package: pkg, path: item, stage })
          .atom(values, { package: pkg, path: item, value, variable: name })
          .project({ at, child, package: pkg, path: item, stage, value, variable: name });
      }),
      u.insert(f.SnapshotMultiple, (r, p) => {
        const attempt = target.bind({
          reads: p.reads,
          sittings: p.sittings,
        });
        const values = p.outcomeMultiples;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ multipleAttemptLearner: pin.mapping }).multipleAttemptLearner,
        );
        const {
          at,
          stage,
          package: pkg,
          path: item,
        } = r.vars({ multipleAttempt: attempt }).multipleAttempt;
        const { count, value, variable: name } = r.vars({ multiple: values }).multiple;

        return r
          .atom(pin.mapping, bindings)
          .atom(attempt, { at, package: pkg, path: item, stage })
          .atom(values, { count, package: pkg, path: item, value, variable: name })
          .project({ at, child, count, package: pkg, path: item, stage, value, variable: name });
      }),
      u.insert(f.SnapshotOrdered, (r, p) => {
        const attempt = target.bind({
          reads: p.reads,
          sittings: p.sittings,
        });
        const values = p.outcomeOrdereds;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ orderedAttemptLearner: pin.mapping }).orderedAttemptLearner,
        );
        const {
          at,
          stage,
          package: pkg,
          path: item,
        } = r.vars({ orderedAttempt: attempt }).orderedAttempt;
        const { place, value, variable: name } = r.vars({ ordered: values }).ordered;

        return r
          .atom(pin.mapping, bindings)
          .atom(attempt, { at, package: pkg, path: item, stage })
          .atom(values, { package: pkg, path: item, place, value, variable: name })
          .project({ at, child, package: pkg, path: item, place, stage, value, variable: name });
      }),
      u.insert(f.SnapshotRecord, (r, p) => {
        const attempt = target.bind({
          reads: p.reads,
          sittings: p.sittings,
        });
        const values = p.outcomeFields;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ fieldAttemptLearner: pin.mapping }).fieldAttemptLearner,
        );
        const {
          at,
          stage,
          package: pkg,
          path: item,
        } = r.vars({ fieldAttempt: attempt }).fieldAttempt;
        const { field, value, variable: name } = r.vars({ field: values }).field;

        return r
          .atom(pin.mapping, bindings)
          .atom(attempt, { at, package: pkg, path: item, stage })
          .atom(values, { field, package: pkg, path: item, value, variable: name })
          .project({ at, child, field, package: pkg, path: item, stage, value, variable: name });
      }),
    ];

  /**
   * Each attempt of one of the call's sittings whose grade waits on a demand, of a member the
   * completion's `reads` names: not processed, with a demand recorded. A completion grades these.
   */
  const pendingAttempt: typeof ungradedAttempt = g
    .query("pendingAttempt", delivery.layer)
    .params({ reads: g.relationParam(readHeading), sittings: g.relationParam(sittingHeading) })
    .rule((r, p) => {
      const sittings = p.sittings;
      const graded = p.reads;
      const pin = learnerPinOf(delivery.learner);
      const { bindings, child } = pin.of(r.vars({ gradedLearner: pin.mapping }).gradedLearner);
      const { path } = r.vars({ gradedPath: graded }).gradedPath;
      const { stage } = r.vars({ gradedSitting: sittings }).gradedSitting;
      const { at, package: pkg } = r.vars({ ungradedAttempt: f.ResponseSnapshot }).ungradedAttempt;

      return r
        .atom(pin.mapping, bindings)
        .atom(graded, { package: pkg, path })
        .atom(sittings, { stage })
        .atom(f.ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
        .atom(f.ApplicationDemand, { at, child, package: pkg, path, stage })
        .select(r.antijoin(f.ProcessedAttempt, { at, child, package: pkg, path, stage }))
        .project({ at, package: pkg, path, stage });
    });

  const grades = g
    .transition(delivery.layer)
    .params({
      ...resultParams,
      demands: g.relationParam(demandHeading),
      gradedFirst: g.relationParam(gradedFirstHeading),
      gradedOn: g.relationParam(gradedOnHeading),
      rubrics: g.relationParam(rubricHeading),
    })
    .changes((u, p) => [
      ...resultsOf(ungradedAttempt)(u, p),
      u.insert(f.ApplicationDemand, (r, q) => {
        const attempt = ungradedAttempt.bind({
          reads: q.reads,
          sittings: q.sittings,
        });
        const demands = q.demands;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ demandedAttemptLearner: pin.mapping }).demandedAttemptLearner,
        );
        const {
          at,
          stage,
          package: pkg,
          path,
        } = r.vars({ demandedAttempt: attempt }).demandedAttempt;
        const { operator } = r.vars({ demand: demands }).demand;

        return r
          .atom(pin.mapping, bindings)
          .atom(attempt, { at, package: pkg, path, stage })
          .atom(demands, { operator, package: pkg, path })
          .project({ at, child, operator, package: pkg, path, stage });
      }),
      u.insert(f.ApplicationRubric, (r, q) => {
        const attempt = ungradedAttempt.bind({
          reads: q.reads,
          sittings: q.sittings,
        });
        const rubrics = q.rubrics;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ rubricAttemptLearner: pin.mapping }).rubricAttemptLearner,
        );
        const { at, stage, package: pkg, path } = r.vars({ rubricAttempt: attempt }).rubricAttempt;
        const { family, operator, version } = r.vars({ rubric: rubrics }).rubric;

        return r
          .atom(pin.mapping, bindings)
          .atom(attempt, { at, package: pkg, path, stage })
          .atom(rubrics, { family, operator, package: pkg, path, version })
          .project({ at, child, family, operator, package: pkg, path, stage, version });
      }),
      u.insert(f.GradedOn, (r, q) => {
        const attempt = ungradedAttempt.bind({
          reads: q.reads,
          sittings: q.sittings,
        });
        const graded = q.gradedOn;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ gradedAttemptLearner: pin.mapping }).gradedAttemptLearner,
        );
        const {
          at,
          stage,
          package: pkg,
          path: item,
        } = r.vars({ gradedAttempt: attempt }).gradedAttempt;
        const { prior: read } = r.vars({ gradedPrior: graded }).gradedPrior;
        const { at: prior } = r.vars({ priorAttempt: f.ProcessedAttempt }).priorAttempt;

        return r
          .atom(pin.mapping, bindings)
          .atom(attempt, { at, package: pkg, path: item, stage })
          .atom(graded, { package: pkg, path: item, prior: read })
          .atom(f.ProcessedAttempt, { at: prior, child, package: pkg, path: item, stage })
          .select(g.eq(g.epochMicros(prior), read))
          .project({ at, child, package: pkg, path: item, prior, stage });
      }),
      u.insert(f.GradedFirst, (r, q) => {
        const attempt = ungradedAttempt.bind({
          reads: q.reads,
          sittings: q.sittings,
        });
        const graded = q.gradedFirst;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ firstAttemptLearner: pin.mapping }).firstAttemptLearner,
        );
        const {
          at,
          stage,
          package: pkg,
          path: item,
        } = r.vars({ firstAttempt: attempt }).firstAttempt;

        return r
          .atom(pin.mapping, bindings)
          .atom(attempt, { at, package: pkg, path: item, stage })
          .atom(graded, { package: pkg, path: item })
          .project({ at, child, package: pkg, path: item, stage });
      }),
      u.insert(f.GradedRead, (r, q) => {
        const attempt = ungradedAttempt.bind({
          reads: q.reads,
          sittings: q.sittings,
        });
        const reads = q.reads;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ readAttemptLearner: pin.mapping }).readAttemptLearner,
        );
        const {
          at,
          stage,
          package: pkg,
          path: item,
        } = r.vars({ readAttempt: attempt }).readAttempt;
        const { duration, inputDigest, readAt } = r.vars({ read: reads }).read;

        return r
          .atom(pin.mapping, bindings)
          .atom(attempt, { at, package: pkg, path: item, stage })
          .atom(reads, { duration, inputDigest, package: pkg, path: item, readAt })
          .project({ at, child, duration, inputDigest, package: pkg, path: item, readAt, stage });
      }),
    ]);

  const built = { completed: overResults.changes(resultsOf(pendingAttempt)), grades } as const;

  return declaring(built, [ungradedAttempt, pendingAttempt]);
});

/**
 * The test's outcome processing a done sitting's grade ran for each of the call's ended sittings,
 * one stratum
 * after the grade: the run, one row where the grade's `run` parameter holds the sitting's stage,
 * and the test's outcomes' cells (`runSingles`, `runMultiples`, `runOrdereds`, `runFields`).
 *
 * @param delivery - The Delivery level.
 * @returns The stratum, over the call's `sittings` and those parameters.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
const settledOf = perLevel((delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const runHeading = { stage: f.PartEnd.heading.stage } as const;
  const { variable } = f.SnapshotSingle.heading;
  const cell = f.SnapshotSingle.heading.value;
  const runHeadings = {
    fields: { field: f.TestOutcomeRecord.heading.field, value: cell, variable },
    multiples: { count: f.TestOutcomeMultiple.heading.count, value: cell, variable },
    ordereds: { place: f.TestOutcomeOrdered.heading.place, value: cell, variable },
    singles: { value: cell, variable },
  } as const;

  /**
   * Each of the call's ended sittings (`SittingEnd`, its last part's: the test's outcome processing
   * runs only after it, "Run after the end") the grade ran the test's outcome processing for, and
   * not yet final: a final sitting's outcomes are the run of the write that made it final, and no
   * run follows it ("Final at its run"), so a reply or a decline redelivered after it, which
   * changes nothing, writes no run.
   */
  const runSitting = g
    .query("runSitting", delivery.layer)
    .params({ run: g.relationParam(runHeading), sittings: g.relationParam(sittingHeading) })
    .rule((r, p) => {
      const sittings = p.sittings;
      const run = p.run;
      const pin = learnerPinOf(delivery.learner);
      const { bindings, child } = pin.of(r.vars({ runLearner: pin.mapping }).runLearner);
      const { stage } = r.vars({ runSitting: sittings }).runSitting;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(f.SittingEnd, { child, stage })
        .atom(run, { stage })
        .select(r.antijoin(f.SittingFinal, { child, stage }))
        .project({ stage });
    });
  const built = g
    .transition(delivery.layer)
    .params({
      run: g.relationParam(runHeading),
      runFields: g.relationParam(runHeadings.fields),
      runMultiples: g.relationParam(runHeadings.multiples),
      runOrdereds: g.relationParam(runHeadings.ordereds),
      runSingles: g.relationParam(runHeadings.singles),
      sittings: g.relationParam(sittingHeading),
    })
    .changes((u) => [
      u.insert(f.TestOutcomeRun, (r, p) => {
        const sitting = runSitting.bind({ run: p.run, sittings: p.sittings });
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(r.vars({ runLearner: pin.mapping }).runLearner);
        const { stage } = r.vars({ run: sitting }).run;

        return r.atom(pin.mapping, bindings).atom(sitting, { stage }).project({ child, stage });
      }),
      u.insert(f.TestOutcomeSingle, (r, p) => {
        const sitting = runSitting.bind({ run: p.run, sittings: p.sittings });
        const values = p.runSingles;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ singleRunLearner: pin.mapping }).singleRunLearner,
        );
        const { stage } = r.vars({ singleRun: sitting }).singleRun;
        const { value, variable: name } = r.vars({ runSingle: values }).runSingle;

        return r
          .atom(pin.mapping, bindings)
          .atom(sitting, { stage })
          .atom(values, { value, variable: name })
          .project({ child, stage, value, variable: name });
      }),
      u.insert(f.TestOutcomeMultiple, (r, p) => {
        const sitting = runSitting.bind({ run: p.run, sittings: p.sittings });
        const values = p.runMultiples;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ multipleRunLearner: pin.mapping }).multipleRunLearner,
        );
        const { stage } = r.vars({ multipleRun: sitting }).multipleRun;
        const { count, value, variable: name } = r.vars({ runMultiple: values }).runMultiple;

        return r
          .atom(pin.mapping, bindings)
          .atom(sitting, { stage })
          .atom(values, { count, value, variable: name })
          .project({ child, count, stage, value, variable: name });
      }),
      u.insert(f.TestOutcomeOrdered, (r, p) => {
        const sitting = runSitting.bind({ run: p.run, sittings: p.sittings });
        const values = p.runOrdereds;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ orderedRunLearner: pin.mapping }).orderedRunLearner,
        );
        const { stage } = r.vars({ orderedRun: sitting }).orderedRun;
        const { place, value, variable: name } = r.vars({ runOrdered: values }).runOrdered;

        return r
          .atom(pin.mapping, bindings)
          .atom(sitting, { stage })
          .atom(values, { place, value, variable: name })
          .project({ child, place, stage, value, variable: name });
      }),
      u.insert(f.TestOutcomeRecord, (r, p) => {
        const sitting = runSitting.bind({ run: p.run, sittings: p.sittings });
        const values = p.runFields;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ fieldRunLearner: pin.mapping }).fieldRunLearner,
        );
        const { stage } = r.vars({ fieldRun: sitting }).fieldRun;
        const { field, value, variable: name } = r.vars({ runField: values }).runField;

        return r
          .atom(pin.mapping, bindings)
          .atom(sitting, { stage })
          .atom(values, { field, value, variable: name })
          .project({ child, field, stage, value, variable: name });
      }),
    ]);

  return declaring(built, [runSitting]);
});

/**
 * The headings of an end grade's relation parameters, one each across a write, whichever stratum
 * reads it: each part's end's read (`endReads`, by the part's place), each attempt the grade read
 * as pending (`endPending`, its instant in microseconds) and, at the sitting's end, each member's
 * presented time (`endDurations`).
 *
 * @param delivery - The Delivery level.
 * @returns The headings.
 */
const endHeadingsOf = (delivery: DeliveryLevel) => {
  const f = delivery.relations;

  return {
    endDurationHeading: {
      micros: f.EndDuration.heading.micros,
      package: f.EndDuration.heading.package,
      path: f.EndDuration.heading.path,
    },
    endPendingHeading: {
      at: g.int8,
      package: f.EndPending.heading.package,
      part: f.EndPending.heading.part,
      path: f.EndPending.heading.path,
    },
    endReadHeading: {
      inputDigest: f.EndRead.heading.inputDigest,
      part: f.EndRead.heading.part,
      readAt: f.EndRead.heading.readAt,
    },
  } as const;
};

/**
 * What each part's end a write makes submits, over a Delivery level: the close stratum of a graded
 * write that may end parts. The ends it closes are the write's own: the parts of the call's
 * sittings ended with no read yet (`EndRead`), every one of them this write's, since every part's
 * end has its read ("Ended on a read"), where a stratum before this one stored them (an end through
 * a part, a presentation); and the parts the move to the call's `next` crosses
 * (`#ledger/sitting-programs.schema.ts` crossedParts), where this stratum is the answer's own, which ends
 * them, since a call stamps a response snapshot's instant in one stratum alone. Each is closed by
 * the close rule (`#ledger/sitting-queries.schema.ts` closeReadsParamsOf), each member it submits an
 * attempt the grade graded, beside each end's read and pending members and, at the sitting's end,
 * each member's presented time. A write that ends no part closes nothing and writes no read.
 *
 * @param delivery - The Delivery level.
 * @returns The stratum, over the call's `sittings` and `next` and the grade's relation parameters:
 *   `closedSaves` (a member graded on a save, by item document, with the save's instant in
 *   microseconds, the one the grade read: the write names that save, so a later one is refused,
 *   "Graded its latest save"), `closedDefaults` (a member graded on its defaults), `endReads` (each
 *   part's end's read, by the part's place), `endPending` (each attempt an end's grade read as
 *   pending, by the part's place) and `endDurations` (at the sitting's end, each member's presented
 *   time).
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
const closeOf = perLevel((delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const stamp = snapshotStampOf(delivery);
  const { closing } = closeReadsParamsOf(delivery);
  const { crossedParts } = sittingProgramsOf(delivery);
  const nextHeading = { item: QtiIdentifier } as const;

  /**
   * Each part of the call's sittings the write ends: ended with no read, or crossed by the move to
   * the call's `next`.
   */
  const unreadEnds = g
    .query("unreadEnds", delivery.layer)
    .params({ next: g.relationParam(nextHeading), sittings: g.relationParam(sittingHeading) })
    .rule((r, p) => {
      const sittings = p.sittings;
      const pin = learnerPinOf(delivery.learner);
      const { bindings, child } = pin.of(r.vars({ endingLearner: pin.mapping }).endingLearner);
      const { stage } = r.vars({ endingSitting: sittings }).endingSitting;
      const { part } = r.vars({ unreadEnd: f.PartEnd }).unreadEnd;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(f.PartEnd, { child, part, stage })
        .select(r.antijoin(f.EndRead, { child, part, stage }))
        .project({ part, stage });
    })
    .rule((r, p) => {
      const next = p.next;
      const { item } = r.vars({ closedNext: next }).closedNext;
      const crossed = crossedParts.bind({
        item,
        sittings: p.sittings,
      });
      const { part, stage } = r.vars({ crossedEnd: crossed }).crossedEnd;

      return r.atom(next, { item }).atom(crossed, { part, stage }).project({ part, stage });
    });
  const savedHeading = {
    package: f.ResponseSnapshot.heading.package,
    path: f.ResponseSnapshot.heading.path,
    saved: g.int8,
  } as const;
  const defaultedHeading = {
    package: f.ResponseSnapshot.heading.package,
    path: f.ResponseSnapshot.heading.path,
  } as const;
  /**
   * Each member an end of one of the call's sittings submits that the grade graded on its save,
   * with that save's instant.
   */
  const closedSave = g
    .query("closedSave", delivery.layer)
    .params({
      closedSaves: g.relationParam(savedHeading),
      parts: g.relationParam(partHeading),
      sittings: g.relationParam(sittingHeading),
    })
    .rule((r, p) => {
      const graded = p.closedSaves;
      const closingAt = closing.bind({ parts: p.parts, sittings: p.sittings });
      const pin = learnerPinOf(delivery.learner);
      const { bindings, child } = pin.of(r.vars({ savedLearner: pin.mapping }).savedLearner);
      const { stage, package: pkg, path } = r.vars({ savedMember: closingAt }).savedMember;
      const { saved: read } = r.vars({ gradedSave: graded }).gradedSave;
      const { at: saved } = r.vars({ submittedSave: f.ResponseSnapshot }).submittedSave;

      return r
        .atom(pin.mapping, bindings)
        .atom(closingAt, { package: pkg, path, stage })
        .atom(graded, { package: pkg, path, saved: read })
        .atom(f.ResponseSnapshot, { at: saved, child, kind: "save", package: pkg, path, stage })
        .select(g.eq(g.epochMicros(saved), read))
        .project({ package: pkg, path, saved, stage });
    });

  /**
   * Each member an end of one of the call's sittings submits that the grade graded on its
   * defaults.
   */
  const closedDefault = g
    .query("closedDefault", delivery.layer)
    .params({
      closedDefaults: g.relationParam(defaultedHeading),
      parts: g.relationParam(partHeading),
      sittings: g.relationParam(sittingHeading),
    })
    .rule((r, p) => {
      const graded = p.closedDefaults;
      const closingAt = closing.bind({ parts: p.parts, sittings: p.sittings });
      const { stage, package: pkg, path } = r.vars({ defaultedMember: closingAt }).defaultedMember;

      return r
        .atom(closingAt, { package: pkg, path, stage })
        .atom(graded, { package: pkg, path })
        .project({ package: pkg, path, stage });
    });

  /**
   * Each member the grade graded, on its save or its defaults: the attempts the ends write.
   */
  const closed = g
    .query("closed", delivery.layer)
    .params({
      closedDefaults: g.relationParam(defaultedHeading),
      closedSaves: g.relationParam(savedHeading),
      parts: g.relationParam(partHeading),
      sittings: g.relationParam(sittingHeading),
    })
    .rule((r, p) => {
      const saved = closedSave.bind({
        closedSaves: p.closedSaves,
        parts: p.parts,
        sittings: p.sittings,
      });
      const { stage, package: pkg, path, saved: at } = r.vars({ closedOnSave: saved }).closedOnSave;

      return r
        .atom(saved, { package: pkg, path, saved: at, stage })
        .project({ package: pkg, path, stage });
    })
    .rule((r, p) => {
      const defaulted = closedDefault.bind({
        closedDefaults: p.closedDefaults,
        parts: p.parts,
        sittings: p.sittings,
      });
      const {
        stage,
        package: pkg,
        path,
      } = r.vars({ closedOnDefaults: defaulted }).closedOnDefaults;

      return r
        .atom(defaulted, { package: pkg, path, stage })
        .project({ package: pkg, path, stage });
    });

  const { endDurationHeading, endPendingHeading, endReadHeading } = endHeadingsOf(delivery);
  /**
   * The close over the parts it closes (`parts`), which {@link closeOf} binds to the parts the
   * write ends ({@link unreadEnds}), read once where the close's stratum starts.
   */
  const close = g
    .transition(delivery.layer)
    .params({
      closedDefaults: g.relationParam(defaultedHeading),
      closedSaves: g.relationParam(savedHeading),
      endDurations: g.relationParam(endDurationHeading),
      endPending: g.relationParam(endPendingHeading),
      endReads: g.relationParam(endReadHeading),
      parts: g.relationParam(partHeading),
      sittings: g.relationParam(sittingHeading),
    })
    .changes((u) => [
      u.insert(f.EndPending, (r, p) => {
        const ends = p.parts;
        const pending = p.endPending;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(r.vars({ pendingLearner: pin.mapping }).pendingLearner);
        const { stage, part } = r.vars({ pendingEnd: ends }).pendingEnd;
        const { at: read, path: item } = r.vars({ endPending: pending }).endPending;
        const { at, package: pkg } = r.vars({ pendingDemand: f.ApplicationDemand }).pendingDemand;

        return r
          .atom(pin.mapping, bindings)
          .atom(ends, { part, stage })
          .atom(pending, { at: read, package: pkg, part, path: item })
          .atom(f.ApplicationDemand, { at, child, package: pkg, path: item, stage })
          .select(g.eq(g.epochMicros(at), read))
          .project({ at, child, package: pkg, part, path: item, stage });
      }),
      u.insert(f.EndRead, (r, p) => {
        const ends = p.parts;
        const read = p.endReads;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(r.vars({ readLearner: pin.mapping }).readLearner);
        const { stage, part } = r.vars({ readEnd: ends }).readEnd;
        const { inputDigest, readAt } = r.vars({ endRead: read }).endRead;

        return r
          .atom(pin.mapping, bindings)
          .atom(ends, { part, stage })
          .atom(read, { inputDigest, part, readAt })
          .project({ child, inputDigest, part, readAt, stage });
      }),
      u.insert(f.ResponseSnapshot, (r, p) => {
        const member = closed.bind({
          closedDefaults: p.closedDefaults,
          closedSaves: p.closedSaves,
          parts: p.parts,
          sittings: p.sittings,
        });
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(r.vars({ attemptLearner: pin.mapping }).attemptLearner);
        const stamped = stamp.bind({});
        const { at: stampAt } = r.vars({ responseSnapshotStamp: stamped }).responseSnapshotStamp;
        const { stage, package: pkg, path } = r.vars({ attemptSnapshot: member }).attemptSnapshot;

        return r
          .atom(pin.mapping, bindings)
          .atom(stamped, { at: stampAt, child })
          .atom(member, { package: pkg, path, stage })
          .project({ at: stampAt, child, kind: SnapshotKind.value.attempt, package: pkg, path, stage });
      }),
      u.insert(f.SubmittedSave, (r, p) => {
        const saved = closedSave.bind({
          closedSaves: p.closedSaves,
          parts: p.parts,
          sittings: p.sittings,
        });
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ submittedLearner: pin.mapping }).submittedLearner,
        );
        const stamped = stamp.bind({});
        const { at: stampAt } = r.vars({ submittedSaveStamp: stamped }).submittedSaveStamp;
        const {
          stage,
          package: pkg,
          path,
          saved: at,
        } = r.vars({ submittedSave: saved }).submittedSave;

        return r
          .atom(pin.mapping, bindings)
          .atom(stamped, { at: stampAt, child })
          .atom(saved, { package: pkg, path, saved: at, stage })
          .project({ at: stampAt, child, package: pkg, path, saved: at, stage });
      }),
      u.insert(f.DefaultSubmission, (r, p) => {
        const defaulted = closedDefault.bind({
          closedDefaults: p.closedDefaults,
          parts: p.parts,
          sittings: p.sittings,
        });
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(r.vars({ defaultLearner: pin.mapping }).defaultLearner);
        const stamped = stamp.bind({});
        const { at: stampAt } = r.vars({ defaultSubmissionStamp: stamped }).defaultSubmissionStamp;
        const {
          stage,
          package: pkg,
          path,
        } = r.vars({ defaultSubmission: defaulted }).defaultSubmission;

        return r
          .atom(pin.mapping, bindings)
          .atom(stamped, { at: stampAt, child })
          .atom(defaulted, { package: pkg, path, stage })
          .project({ at: stampAt, child,
            package: pkg,
            path,
            stage,
          });
      }),
      u.insert(f.EndDuration, (r, p) => {
        const sittings = p.sittings;
        const durations = p.endDurations;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ durationLearner: pin.mapping }).durationLearner,
        );
        const { stage } = r.vars({ durationSitting: sittings }).durationSitting;
        const { micros, package: pkg, path: item } = r.vars({ endDuration: durations }).endDuration;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
          .atom(f.SittingEnd, { child, stage })
          .atom(f.TestSession, { child, stage })
          .atom(durations, { micros, package: pkg, path: item })
          .project({ child, micros, package: pkg, path: item, stage });
      }),
    ]);

  const built = close.bind({ parts: unreadEnds });

  return declaring(built, [
    stamp,
    closeReadsParamsOf(delivery),
    sittingProgramsOf(delivery),
    unreadEnds,
    closedSave,
    closedDefault,
    closed,
  ]);
});

/**
 * The heading of a finish's section (`#ledger/cat-step.ts` FinishParams `finish`): the place of
 * the section past which nothing follows, one row where the step finished the test.
 *
 * @param delivery - The Delivery level.
 * @returns The heading.
 */
const finishHeadingOf = (delivery: DeliveryLevel) =>
  ({ section: delivery.relations.CatSessionEnd.heading.section }) as const;

/**
 * The test's end a CAT 1.0 step's finish makes (`#ledger/cat-step.ts` CatFinish), over a Delivery
 * level, one stratum after the presence its write signs: where the call's `finish` names a section
 * whose session the write ended (its `CatSessionEnd`, the write's CAT facts'), the end of every
 * part of the test not ended, the section's, the test's last, since nothing follows the section,
 * in the open candidate session and at the sitting's presence (`#ledger/sitting-programs.schema.ts`
 * endReaches), by the delivery's expected event (`event`; QTI 3.0.1 §2.5: "some expected event,
 * such as the end of a test"), at the instant of the session's end, the write's; beside each end's
 * read (`endReads`), its pending attempts, each stored one its grade read as pending
 * (`endPending`) and the write's own (`finishPending`, at the write's instant), and each member's
 * presented time (`endDurations`), the sitting's end's. No member and no session is left to
 * present, so nobody is left to submit the part, and its end is no candidate's; no live session
 * is withdrawn at it, since the section's ended first, in the same write ("Test ends with its last
 * section").
 *
 * @param delivery - The Delivery level.
 * @returns The stratum, over the call's `sittings`, `finish`, `finishPending` and the end grade's
 *   `endReads`, `endPending` and `endDurations`.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
const finishEndOf = perLevel((delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const { endReaches, openVisit } = sittingProgramsOf(delivery);
  const { endDurationHeading, endPendingHeading, endReadHeading } = endHeadingsOf(delivery);
  const finishHeading = finishHeadingOf(delivery);
  const finishPendingHeading = {
    package: f.EndPending.heading.package,
    part: f.EndPending.heading.part,
    path: f.EndPending.heading.path,
  } as const;

  /**
   * Each part of the call's sittings a finish ends: of the test of a sitting whose open candidate
   * session the session of its `finish` section ended in, not ended, with that end's instant.
   */
  const finishing = g
    .query("finishing", delivery.layer)
    .params({ finish: g.relationParam(finishHeading), sittings: g.relationParam(sittingHeading) })
    .rule((r, p) => {
      const open = openVisit.bind({ sittings: p.sittings });
      const finish = p.finish;
      const pin = learnerPinOf(delivery.learner);
      const { bindings, child } = pin.of(
        r.vars({ finishingLearner: pin.mapping }).finishingLearner,
      );
      const { k, stage } = r.vars({ finishingVisit: open }).finishingVisit;
      const { section } = r.vars({ finishedSection: finish }).finishedSection;
      const { at } = r.vars({ finishedSession: f.CatSessionEnd }).finishedSession;
      const { package: pkg, path: test } = r.vars({ finishedTest: f.TestSession }).finishedTest;
      const { start: part } = r.vars({ finishedPart: f.TestPart }).finishedPart;

      return r
        .atom(pin.mapping, bindings)
        .atom(open, { k, stage })
        .atom(finish, { section })
        .atom(f.CatSessionEnd, { at, child, section, stage })
        .atom(f.TestSession, { child, package: pkg, path: test, stage })
        .atom(f.TestPart, { package: pkg, path: test, start: part })
        .select(r.antijoin(f.PartEnd, { child, part, stage }))
        .project({ at, k, package: pkg, part, stage });
    });

  const built = g
    .transition(delivery.layer)
    .params({
      endDurations: g.relationParam(endDurationHeading),
      endPending: g.relationParam(endPendingHeading),
      endReads: g.relationParam(endReadHeading),
      finish: g.relationParam(finishHeading),
      finishPending: g.relationParam(finishPendingHeading),
      sittings: g.relationParam(sittingHeading),
    })
    .changes((u) => [
      u.insert(f.PartEnd, (r, p) => {
        const ending = finishing.bind({ finish: p.finish, sittings: p.sittings });
        const reaches = endReaches.bind({ sittings: p.sittings });
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ finishedLearner: pin.mapping }).finishedLearner,
        );
        const { at, k, part, stage } = r.vars({ finished: ending }).finished;
        const { reach, window } = r.vars({ finishedReach: reaches }).finishedReach;

        return r
          .atom(pin.mapping, bindings)
          .atom(ending, { at, k, part, stage })
          .atom(reaches, { reach, stage, window })
          .project({ at, by: PartEndBy.value.event, child, k, part, reach, stage, window });
      }),
      u.insert(f.EndRead, (r, p) => {
        const ending = finishing.bind({ finish: p.finish, sittings: p.sittings });
        const read = p.endReads;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ finishedReadLearner: pin.mapping }).finishedReadLearner,
        );
        const { part, stage } = r.vars({ finishedRead: ending }).finishedRead;
        const { inputDigest, readAt } = r.vars({ finishRead: read }).finishRead;

        return r
          .atom(pin.mapping, bindings)
          .atom(ending, { part, stage })
          .atom(read, { inputDigest, part, readAt })
          .project({ child, inputDigest, part, readAt, stage });
      }),
      u.insert(f.EndPending, (r, p) => {
        const ending = finishing.bind({ finish: p.finish, sittings: p.sittings });
        const pending = p.endPending;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ finishedPendingLearner: pin.mapping }).finishedPendingLearner,
        );
        const { package: pkg, part, stage } = r.vars({ finishedPending: ending }).finishedPending;
        const { at: read, path: item } = r.vars({ finishPending: pending }).finishPending;
        const { at } = r.vars({ finishPendingDemand: f.ApplicationDemand }).finishPendingDemand;

        return r
          .atom(pin.mapping, bindings)
          .atom(ending, { package: pkg, part, stage })
          .atom(pending, { at: read, package: pkg, part, path: item })
          .atom(f.ApplicationDemand, { at, child, package: pkg, path: item, stage })
          .select(g.eq(g.epochMicros(at), read))
          .project({ at, child, package: pkg, part, path: item, stage });
      }),
      u.insert(f.EndPending, (r, p) => {
        const ending = finishing.bind({ finish: p.finish, sittings: p.sittings });
        const pending = p.finishPending;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ finishedOwnLearner: pin.mapping }).finishedOwnLearner,
        );
        const { at, package: pkg, part, stage } = r.vars({ finishedOwn: ending }).finishedOwn;
        const { path: item } = r.vars({ finishOwnPending: pending }).finishOwnPending;

        return r
          .atom(pin.mapping, bindings)
          .atom(ending, { at, package: pkg, part, stage })
          .atom(pending, { package: pkg, part, path: item })
          .atom(f.ApplicationDemand, { at, child, package: pkg, path: item, stage })
          .project({ at, child, package: pkg, part, path: item, stage });
      }),
      u.insert(f.EndDuration, (r, p) => {
        const ending = finishing.bind({ finish: p.finish, sittings: p.sittings });
        const durations = p.endDurations;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ finishedDurationLearner: pin.mapping }).finishedDurationLearner,
        );
        const { stage } = r.vars({ finishedDuration: ending }).finishedDuration;
        const {
          micros,
          package: pkg,
          path: item,
        } = r.vars({ finishDuration: durations }).finishDuration;

        return r
          .atom(pin.mapping, bindings)
          .atom(ending, { stage })
          .atom(durations, { micros, package: pkg, path: item })
          .project({ child, micros, package: pkg, path: item, stage });
      }),
    ]);

  return declaring(built, [sittingProgramsOf(delivery), finishing]);
});

/**
 * A finish's candidate session at a start (`#ledger/cat-step.ts` CatFinish): where the call's
 * `finish` names a section, the sitting never entered and not ended has its first candidate session
 * (`k` 0), which presents nothing, so the finish's end ({@link finishEndOf}) is written in a
 * session, at the sitting's one presence its start signs. A start that presents a member opens its
 * session itself (`#ledger/sitting-programs.schema.ts` startTest), and a start that finishes presents
 * none.
 *
 * @param delivery - The Delivery level.
 * @returns The stratum, over the call's `sittings` and `finish`.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
const finishStartOf = perLevel((delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const finishHeading = finishHeadingOf(delivery);

  const built = g
    .transition(delivery.layer)
    .params({ finish: g.relationParam(finishHeading), sittings: g.relationParam(sittingHeading) })
    .changes((u) => [
      u.insert(f.TestVisit, (r, p) => {
        const sittings = p.sittings;
        const finish = p.finish;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ finishedStartLearner: pin.mapping }).finishedStartLearner,
        );
        const { stage } = r.vars({ finishedStart: sittings }).finishedStart;
        const { section } = r.vars({ finishedStartSection: finish }).finishedStartSection;

        return r
          .atom(pin.mapping, bindings)
          .atom(sittings, { stage })
          .atom(finish, { section })
          .atom(f.TestSession, { child, stage })
          .select(
            g.and(
              r.antijoin(f.TestVisit, { child, stage }),
              r.antijoin(f.SittingEnd, { child, stage }),
            ),
          )
          .project({ child, k: f.TestVisit.heading.k.of(0n), stage });
      }),
    ]);

  return declaring(built, []);
});

/**
 * An end through the part the call's `part` names (`#ledger/sitting-programs.schema.ts` endPart: every
 * unended part through it, at one instant), graded ({@link closeOf}), over a Delivery level:
 * the candidate's submission of a part, or a forced end through the test's last part. An end is no
 * sign of presence: the candidate's last sign before it is.
 *
 * @param delivery - The Delivery level.
 * @returns The write, over the call's `sittings`, its `part`, an empty `next` (it moves to no
 *   member, so its close is of the ends it stores, {@link closeOf}) and the grade's parameters.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const endPartGradedOf = perLevel((delivery: DeliveryLevel) =>
  declaring(g.sequential(endPartStrataOf(delivery), finalOf(delivery)), [
    endPartStrataOf(delivery),
    finalOf(delivery),
  ]),
);

/**
 * The strata of {@link endPartGradedOf} before its last, the sitting turning final ({@link
 * finalOf}): the end, its close, its grades and what settles. The graded end sequences them with
 * the final stratum; a test that ends a sitting without it plants the write "Unfinal ended" refuses
 * (SettledSitting ⊆ SittingFinal).
 *
 * @param delivery - The Delivery level.
 * @returns The strata, over the call's `sittings`, its `part`, an empty `next` and the grade's
 *   parameters.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const endPartStrataOf = perLevel((delivery: DeliveryLevel) =>
  declaring(
    g.sequential(
      sittingProgramsOf(delivery).endPart,
      closeOf(delivery),
      g.parallel(gradesOf(delivery).grades, snapshotClockOf(delivery)),
      settledOf(delivery),
    ),
    [sittingProgramsOf(delivery), closeOf(delivery), gradesOf(delivery), settledOf(delivery)],
  ),
);

/**
 * A part's end whose sessions a CAT 1.0 step meets (`#ledger/cat-step.ts` catEndPart), graded,
 * over a Delivery level: {@link endPartGradedOf}'s write with the step's CAT strata
 * (`#ledger/cat-writes.ts` catStrataOf), its facts in the end's stratum, whose moment stamps their
 * claims, and its reports one stratum after the grades, so a closing submission reports the
 * attempts the end stored and their processing, each before what settles, so a session's end is
 * in by then.
 *
 * @param delivery - The Delivery level.
 * @returns The write, over {@link endPartGradedOf}'s parameters and the strata's (`CatParams`).
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const catEndPartGradedOf = perLevel((delivery: DeliveryLevel) => {
  const { facts, reports } = catStrataOf(delivery);

  const built = g.sequential(
    g.parallel(sittingProgramsOf(delivery).endPart, facts),
    closeOf(delivery),
    g.parallel(gradesOf(delivery).grades, snapshotClockOf(delivery)),
    reports,
    settledOf(delivery),
    finalOf(delivery),
  );

  return declaring(built, [
    catStrataOf(delivery),
    sittingProgramsOf(delivery),
    closeOf(delivery),
    gradesOf(delivery),
    settledOf(delivery),
    finalOf(delivery),
  ]);
});

/**
 * A presentation of the member the call's `item` names (`#ledger/sitting-programs.schema.ts`
 * presentItem), which ends every part the move leaves, graded ({@link closeOf}), over a
 * Delivery level.
 *
 * @param delivery - The Delivery level.
 * @returns The write, over the call's `sittings`, its `item`, an empty `next` (its move is its
 *   `item`'s, whose ends it stores before its close, {@link closeOf}) and the grade's parameters.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const presentGradedOf = perLevel((delivery: DeliveryLevel) =>
  declaring(
    g.sequential(
      sittingProgramsOf(delivery).presentItem,
      closeOf(delivery),
      g.parallel(gradesOf(delivery).grades, snapshotClockOf(delivery)),
      settledOf(delivery),
      finalOf(delivery),
    ),
    [
      sittingProgramsOf(delivery),
      closeOf(delivery),
      gradesOf(delivery),
      settledOf(delivery),
      finalOf(delivery),
    ],
  ),
);

/**
 * A page's show of the member the call's `item` names (`#ledger/sitting-programs.ts` showTest): a
 * suspended sitting's resumption presenting it, or the move to it in an open candidate session,
 * which ends every part the move leaves, graded ({@link closeOf}), over a Delivery level. It signs
 * presence and reads back `standing` once, in `showTest`; no stratum after it does either.
 *
 * @param delivery - The Delivery level.
 * @returns The write, over the call's `sittings`, its `item`, an empty `next` (its move is its
 *   `item`'s, whose ends it stores before its close, {@link closeOf}) and the grade's parameters.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const showGradedOf = perLevel((delivery: DeliveryLevel) =>
  declaring(
    g.sequential(
      sittingProgramsOf(delivery).showTest,
      closeOf(delivery),
      g.parallel(gradesOf(delivery).grades, snapshotClockOf(delivery)),
      settledOf(delivery),
      finalOf(delivery),
    ),
    [
      sittingProgramsOf(delivery),
      closeOf(delivery),
      gradesOf(delivery),
      settledOf(delivery),
      finalOf(delivery),
    ],
  ),
);

/**
 * The strata of an answer or a skip in an individual part through its grades: the attempt, its
 * values and the move (`#ledger/sitting-programs.schema.ts` answerAttempt and snapshotValues, over the
 * call's `sittings`, `item`, `given`, `next` and the value lists, the responses the grade graded, a
 * response the values in force hide holding none), which ends every part a move into a later part
 * leaves, a skip's default submission, and, after it, what each of those ends submits and the grade
 * of every attempt the write inserted, the answer's among them ({@link closeOf}), and the answer's
 * sign of presence (`#ledger/sitting-programs.schema.ts` presenceAt, at the database's clock, the
 * transaction's instant).
 *
 * @param delivery - The Delivery level.
 * @returns The strata, over those parameters, `submittedDefaults` and the grade's.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
const answerStrataOf = perLevel((delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const stamp = snapshotStampOf(delivery);
  const { answerAttempt, presenceAt, snapshotValues } = sittingProgramsOf(delivery);
  const responseTarget = responseTargetParamsOf(delivery);

  /**
   * A skip's default submission, of the response's item session ({@link responseTarget}), where
   * the grade graded its defaults (`submittedDefaults`, one row).
   */
  const defaults = g
    .transition(delivery.layer)
    .params({
      item: QtiIdentifier,
      sittings: g.relationParam(sittingHeading),
      submittedDefaults: g.relationParam({
        package: f.ResponseSnapshot.heading.package,
        path: f.ResponseSnapshot.heading.path,
      }),
    })
    .changes((u) => [
      u.insert(f.DefaultSubmission, (r, p) => {
        const response = responseTarget.bind({ item: p.item, sittings: p.sittings });
        const defaulted = p.submittedDefaults;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ defaultedLearner: pin.mapping }).defaultedLearner,
        );
        const stamped = stamp.bind({});
        const { at: stampAt } = r.vars({ defaultSubmissionStamp: stamped }).defaultSubmissionStamp;
        const { package: pkg, path, stage } = r.vars({ defaulted: response }).defaulted;

        return r
          .atom(pin.mapping, bindings)
          .atom(stamped, { at: stampAt, child })
          .atom(response, { package: pkg, path, stage })
          .atom(defaulted, { package: pkg, path })
          .project({ at: stampAt, child, package: pkg, path, stage });
      }),
    ]);
  const answer = g.parallel(answerAttempt, snapshotValues, defaults);

  const built = g.sequential(
    g.parallel(answer, closeOf(delivery)),
    g.parallel(presenceAt, snapshotClockOf(delivery)),
    gradesOf(delivery).grades,
  );

  return declaring(built, [
    sittingProgramsOf(delivery),
    responseTarget,
    stamp,
    closeOf(delivery),
    gradesOf(delivery),
  ]);
});

/**
 * An answer or a skip in an individual part, graded, over a Delivery level: its strata through its
 * grades ({@link answerStrataOf}), then what settles and the sitting turning final. The grade
 * admitted the answer: a refused one is never written.
 *
 * @param delivery - The Delivery level.
 * @returns The write, over the call's `sittings`, `item`, `given`, `next` and value lists,
 *   `submittedDefaults` (the session's item document, one row where the grade graded its defaults,
 *   a skip) and the grade's.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const answerGradedOf = perLevel((delivery: DeliveryLevel) =>
  declaring(g.sequential(answerStrataOf(delivery), settledOf(delivery), finalOf(delivery)), [
    answerStrataOf(delivery),
    settledOf(delivery),
    finalOf(delivery),
  ]),
);

/**
 * An answer whose move a CAT 1.0 step decides (`#ledger/cat-step.ts`), graded, over a Delivery
 * level: {@link answerGradedOf}'s write with the step's CAT strata (`#ledger/cat-writes.ts`
 * catStrataOf), its facts in the answer's stratum, whose moment stamps their claims, and its
 * reports one stratum after the grades, so a submission reports the attempts and the processing
 * they stored, each before what settles, so a session's end is in by then. Its `next` is the member
 * the step presents, the engine's choice, not the candidate's.
 *
 * @param delivery - The Delivery level.
 * @returns The write, over {@link answerGradedOf}'s parameters and the strata's (`CatParams`).
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const catAnswerGradedOf = perLevel((delivery: DeliveryLevel) => {
  const { facts, reports } = catStrataOf(delivery);

  const built = g.sequential(
    g.parallel(answerStrataOf(delivery), facts),
    g.parallel(reports, finishEndOf(delivery)),
    settledOf(delivery),
    finalOf(delivery),
  );

  return declaring(built, [
    catStrataOf(delivery),
    answerStrataOf(delivery),
    finishEndOf(delivery),
    settledOf(delivery),
    finalOf(delivery),
  ]);
});

/**
 * A start whose first member a CAT 1.0 step decides (`#ledger/cat-step.ts` catStartStep), graded,
 * over a Delivery level: the sitting's start (`#ledger/sitting-programs.schema.ts` startTest) at the
 * member the call's `next` names, by its item ref's identifier, the member the engine's first
 * stage presents (or, where the section's entry failed, the first static member after it), with
 * the step's CAT facts in its stratum (`#ledger/cat-writes.ts` catStrataOf), which place that
 * member, then the strata's reports, none at a start. The member its take placed first
 * (`firstEntries`) starts it too, where the take placed one: then no step decides the start, since
 * a member stands before the test's first adaptive section or the test has none, and `next` has no
 * row; where a step decides it the take placed none. Where the section's entry failed and nothing
 * follows it, the step finished the test (`finish`): the start opens its candidate session
 * ({@link finishStartOf}), presenting nothing, and ends the test in it ({@link finishEndOf}), then
 * what settles and the sitting turning final, so a sitting left nothing to present is never left
 * live ("Test ends with its last section").
 *
 * It reads the take's rows, never its read's, so it sequences after the take in one write
 * (`g.sequential(take, catStartGradedOf(delivery))`, the start's `sittings` bound to the
 * sitting taken, in the stratum after the take): metis's open (SERVE D46), its parameters built
 * before the write from the sitting's CAT read there, under the seed the caller draws and gives the
 * take (`#ledger/cat-step.ts` catOpenParamsOf, `#ledger/cat-reads.schema.ts` catOpenInputsOf).
 *
 * @param delivery - The Delivery level.
 * @returns The write, over the call's `sittings`, `next`, the strata's parameters and the
 *   finish's (`#ledger/cat-step.ts` CatStartParams).
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const catStartGradedOf = perLevel((delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const programs = sittingProgramsOf(delivery);
  const entries = g
    .query("entries", delivery.layer)
    .params({
      next: g.relationParam({ item: QtiIdentifier }),
      sittings: g.relationParam(sittingHeading),
    })
    .rule((r, p) => {
      const sittings = p.sittings;
      const next = p.next;
      const pin = learnerPinOf(delivery.learner);
      const { bindings, child } = pin.of(
        r.vars({ catEnteredLearner: pin.mapping }).catEnteredLearner,
      );
      const { stage } = r.vars({ catEntered: sittings }).catEntered;
      const { item } = r.vars({ catEntry: next }).catEntry;
      const { package: pkg, path: test } = r.vars({ catEntryTest: f.TestSession }).catEntryTest;
      const { document, itemPackage } = r.vars({ catEntryMember: f.TestMember }).catEntryMember;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(next, { item })
        .atom(f.TestSession, { child, package: pkg, path: test, stage })
        .atom(f.TestMember, { document, item, itemPackage, package: pkg, path: test })
        .project({ package: itemPackage, path: document, stage });
    })
    .rule((r, p) => {
      const firsts = programs.firstEntries.bind({
        sittings: p.sittings,
      });
      const { package: pkg, path, stage } = r.vars({ catFirstEntry: firsts }).catFirstEntry;

      return r.atom(firsts, { package: pkg, path, stage }).project({ package: pkg, path, stage });
    });

  const { facts, reports } = catStrataOf(delivery);

  const built = g.sequential(
    g.parallel(programs.startTest.bind({ entries }), facts, finishStartOf(delivery)),
    g.parallel(reports, finishEndOf(delivery)),
    settledOf(delivery),
    finalOf(delivery),
  );

  return declaring(built, [
    programs,
    entries,
    catStrataOf(delivery),
    finishStartOf(delivery),
    finishEndOf(delivery),
    settledOf(delivery),
    finalOf(delivery),
  ]);
});

/**
 * The evaluator's call, graded, over a Delivery level: its replies, feedbacks and declines
 * (`#ledger/evaluation-programs.ts` record), then, one stratum after them, the completion of each
 * attempt of the call's `sittings` whose grade waited on a demand ({@link gradesOf}' `completed`:
 * its processing, credit, marks and outcomes, by the completion's parameters), the test's outcome
 * processing where the sitting's grade is done ({@link settledOf}) and the sitting turning final
 * ({@link finalOf}). A call whose replies leave an application unanswered completes nothing.
 *
 * @param delivery - The Delivery level.
 * @returns The write, over the call's rows, its `sittings` and the completion's parameters.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const evaluationGradedOf = perLevel((delivery: DeliveryLevel) => {
  const { record } = evaluationProgramsOf(delivery);

  const built = g.sequential(
    record,
    gradesOf(delivery).completed,
    settledOf(delivery),
    finalOf(delivery),
  );

  return declaring(built, [
    evaluationProgramsOf(delivery),
    gradesOf(delivery),
    settledOf(delivery),
    finalOf(delivery),
  ]);
});

/**
 * An answer or a skip of an item stage's item, graded, over a Delivery level: the attempt of the
 * item session of the call's `package` and `path` in one of the call's `sittings` that is an item
 * stage (`ItemStage`) and takes another attempt (`ItemSessionOpen`, under the stage's
 * `StageControl`), its values (the call's `singles`, `multiples`, `ordereds` and `fields`, the
 * responses the grade graded), its default submission where the grade graded its defaults
 * (`submittedDefaults`), and, one stratum after it, its grade ({@link gradesOf}, the sitting
 * writes' one). An item stage is no test's sitting: it ends no part and runs no test outcome
 * processing, so nothing settles it. A session that takes no other attempt writes nothing. The
 * grade admitted the answer: a refused one is never written.
 *
 * @param delivery - The Delivery level.
 * @returns The write, over those parameters and the grade's.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const itemAnswerGradedOf = perLevel((delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const stamp = snapshotStampOf(delivery);
  /**
   * The item session the answer is given in: the item stage's, open for another attempt.
   */
  const target = g
    .query("target", delivery.layer)
    .params({
      package: f.ItemStage.heading.package,
      path: f.ItemStage.heading.path,
      sittings: g.relationParam(sittingHeading),
    })
    .rule((r, p) => {
      const sittings = p.sittings;
      const pin = learnerPinOf(delivery.learner);
      const { bindings, child } = pin.of(r.vars({ itemLearner: pin.mapping }).itemLearner);
      const { stage } = r.vars({ itemSitting: sittings }).itemSitting;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(f.ItemStage, { child, package: p.package, path: p.path, stage })
        .atom(f.ItemSessionOpen, { child, package: p.package, path: p.path, stage })
        .project({ package: p.package, path: p.path, stage });
    });

  const answer = g
    .transition(delivery.layer)
    .params({
      fields: g.relationParam({
        field: f.SnapshotRecord.heading.field,
        value: f.SnapshotRecord.heading.value,
        variable: f.SnapshotRecord.heading.variable,
      }),
      multiples: g.relationParam({
        count: f.SnapshotMultiple.heading.count,
        value: f.SnapshotMultiple.heading.value,
        variable: f.SnapshotMultiple.heading.variable,
      }),
      ordereds: g.relationParam({
        place: f.SnapshotOrdered.heading.place,
        value: f.SnapshotOrdered.heading.value,
        variable: f.SnapshotOrdered.heading.variable,
      }),
      package: f.ItemStage.heading.package,
      path: f.ItemStage.heading.path,
      singles: g.relationParam({
        value: f.SnapshotSingle.heading.value,
        variable: f.SnapshotSingle.heading.variable,
      }),
      sittings: g.relationParam(sittingHeading),
      submittedDefaults: g.relationParam({
        package: f.ResponseSnapshot.heading.package,
        path: f.ResponseSnapshot.heading.path,
      }),
    })
    .changes((u) => [
      u.insert(f.ResponseSnapshot, (r, p) => {
        const session = target.bind({ package: p.package, path: p.path, sittings: p.sittings });
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ attemptedLearner: pin.mapping }).attemptedLearner,
        );
        const stamped = stamp.bind({});
        const { at: stampAt } = r.vars({ responseSnapshotStamp: stamped }).responseSnapshotStamp;
        const { package: pkg, path, stage } = r.vars({ attempted: session }).attempted;

        return r
          .atom(pin.mapping, bindings)
          .atom(stamped, { at: stampAt, child })
          .atom(session, { package: pkg, path, stage })
          .project({ at: stampAt, child, kind: SnapshotKind.value.attempt, package: pkg, path, stage });
      }),
      u.insert(f.SnapshotSingle, (r, p) => {
        const session = target.bind({ package: p.package, path: p.path, sittings: p.sittings });
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(r.vars({ valuedLearner: pin.mapping }).valuedLearner);
        const stamped = stamp.bind({});
        const { at: stampAt } = r.vars({ snapshotSingleStamp: stamped }).snapshotSingleStamp;
        const { package: pkg, path, stage } = r.vars({ valued: session }).valued;
        const given = p.singles;
        const { value, variable } = r.vars({ given: given }).given;

        return r
          .atom(pin.mapping, bindings)
          .atom(stamped, { at: stampAt, child })
          .atom(session, { package: pkg, path, stage })
          .atom(given, { value, variable })
          .project({ at: stampAt, child, package: pkg, path, stage, value, variable });
      }),
      u.insert(f.SnapshotMultiple, (r, p) => {
        const session = target.bind({ package: p.package, path: p.path, sittings: p.sittings });
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(r.vars({ valuedLearner: pin.mapping }).valuedLearner);
        const stamped = stamp.bind({});
        const { at: stampAt } = r.vars({ snapshotMultipleStamp: stamped }).snapshotMultipleStamp;
        const { package: pkg, path, stage } = r.vars({ valued: session }).valued;
        const given = p.multiples;
        const { count, value, variable } = r.vars({ given: given }).given;

        return r
          .atom(pin.mapping, bindings)
          .atom(stamped, { at: stampAt, child })
          .atom(session, { package: pkg, path, stage })
          .atom(given, { count, value, variable })
          .project({ at: stampAt, child, count, package: pkg, path, stage, value, variable });
      }),
      u.insert(f.SnapshotOrdered, (r, p) => {
        const session = target.bind({ package: p.package, path: p.path, sittings: p.sittings });
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(r.vars({ valuedLearner: pin.mapping }).valuedLearner);
        const stamped = stamp.bind({});
        const { at: stampAt } = r.vars({ snapshotOrderedStamp: stamped }).snapshotOrderedStamp;
        const { package: pkg, path, stage } = r.vars({ valued: session }).valued;
        const given = p.ordereds;
        const { place, value, variable } = r.vars({ given: given }).given;

        return r
          .atom(pin.mapping, bindings)
          .atom(stamped, { at: stampAt, child })
          .atom(session, { package: pkg, path, stage })
          .atom(given, { place, value, variable })
          .project({ at: stampAt, child, package: pkg, path, place, stage, value, variable });
      }),
      u.insert(f.SnapshotRecord, (r, p) => {
        const session = target.bind({ package: p.package, path: p.path, sittings: p.sittings });
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(r.vars({ valuedLearner: pin.mapping }).valuedLearner);
        const stamped = stamp.bind({});
        const { at: stampAt } = r.vars({ snapshotRecordStamp: stamped }).snapshotRecordStamp;
        const { package: pkg, path, stage } = r.vars({ valued: session }).valued;
        const given = p.fields;
        const { field, value, variable } = r.vars({ given: given }).given;

        return r
          .atom(pin.mapping, bindings)
          .atom(stamped, { at: stampAt, child })
          .atom(session, { package: pkg, path, stage })
          .atom(given, { field, value, variable })
          .project({ at: stampAt, child, field, package: pkg, path, stage, value, variable });
      }),
      u.insert(f.DefaultSubmission, (r, p) => {
        const session = target.bind({ package: p.package, path: p.path, sittings: p.sittings });
        const defaulted = p.submittedDefaults;
        const pin = learnerPinOf(delivery.learner);
        const { bindings, child } = pin.of(
          r.vars({ defaultedLearner: pin.mapping }).defaultedLearner,
        );
        const stamped = stamp.bind({});
        const { at: stampAt } = r.vars({ defaultSubmissionStamp: stamped }).defaultSubmissionStamp;
        const { package: pkg, path, stage } = r.vars({ defaulted: session }).defaulted;

        return r
          .atom(pin.mapping, bindings)
          .atom(stamped, { at: stampAt, child })
          .atom(session, { package: pkg, path, stage })
          .atom(defaulted, { package: pkg, path })
          .project({ at: stampAt, child, package: pkg, path, stage });
      }),
      u.readBack("attempt", (q) =>
        q.rule((r) => {
          const {
            child,
            package: pkg,
            path,
            stage,
            at,
          } = r.vars({ written: g.added(f.ResponseSnapshot) }).written;

          return r
            .atom(g.added(f.ResponseSnapshot), { at, child, package: pkg, path, stage })
            .project({ at, package: pkg, path, stage });
        }),
      ),
    ]);

  const built = g.sequential(answer, g.parallel(gradesOf(delivery).grades, snapshotClockOf(delivery)));

  return declaring(built, [target, stamp, gradesOf(delivery), snapshotClockOf(delivery)]);
});
