/**
 * The graded writes (G5 §3, step 3): what a TypeScript grade's result writes, in one statement, its
 * rows carried as relation parameters, which only the ledger's `…ParamsOf` builds from a `Graded`
 * result, so no other value reaches them. The database stamps every instant, so a grade's rows join
 * the attempts an earlier stratum of the same write inserted, by their item session.
 *
 * - {@link endPartGradedOf}: an end through a part the call names (`#ledger/sitting-programs.ts`
 *   endPart, every unended part through it, at one instant), then {@link closeOf};
 *   {@link catEndPartGradedOf}, the same with a CAT 1.0 step's facts beside its end and its reports
 *   after its grades, where the end meets candidate sessions.
 * - {@link presentGradedOf}: a presentation (`presentItem`), which ends every part it leaves, then
 *   {@link closeOf}.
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
 *   end submits (the close rule, `#ledger/sitting-queries.ts` closeReadsOf), naming the save it
 *   submitted (`SubmittedSave`, X9) or submitting its defaults (`DefaultSubmission`), its values
 *   never copied, beside the end's read (`EndRead`, one a part's end: no part's end is stored
 *   ungraded, "Ended on a read") and its pending members (`EndPending`), and, at the sitting's end
 *   (`SittingEnd`, its last part's), its members' presented times (`EndDuration`); each attempt's
 *   grade; and, at the sitting's end where nothing is pending, the test's outcome run and the
 *   sitting turning final.
 * - {@link evaluationGradedOf}: the evaluator's replies, feedbacks and declines, then the completion
 *   of every attempt whose grade waited on them, and the sitting's run and finality where it is
 *   done.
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
import * as g from "@bjornpagen/grizzle/schema";
import { catStrataOf } from "#ledger/cat-writes.ts";
import { evaluationProgramsOf } from "#ledger/evaluation-programs.ts";
import { SnapshotKind } from "#ledger/ledger.ts";
import { sittingProgramsOf } from "#ledger/sitting-programs.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";
import { closeReadsOf, sittingHeading } from "#ledger/sitting-queries.ts";
import { QtiIdentifier } from "@qti-pie/qti/qti/limits.ts";

/**
 * The relations the graded writes insert beside the sitting programs'
 * (`#ledger/sitting-programs.ts` sittingWrites), by name and by the mode a role writes each by,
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
 */
const finalOf = (delivery: DeliveryLevel) => {
  const { SettledSitting, SittingFinal } = delivery.relations;

  return __v1_changeSet_name__awaits_program_name(/* v1: g.ChangeSet.empty(delivery).insert(
    SittingFinal,
    g.query(delivery).rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const { child, stage } = g.v(sittings, "finalSitting");

      return r
        .match(sittings, { child, stage })
        .match(SettledSitting, { child, stage })
        .where(r.not(SittingFinal, { child, stage }))
        .find({ child, stage });
    }),
  ) */);
};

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
 */
export const gradesOf = (delivery: DeliveryLevel) => {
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
  const { package: packageField, path: pathField } = f.ResponseSnapshot.fields;
  const { variable } = f.SnapshotSingle.fields;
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
  const ungradedAttempt = g.query("ungradedAttempt", delivery.layer).params({ sittings: g.relationParam(sittingHeading), reads: g.relationParam(readHeading) }).rule((r, p) => {
    const sittings = p.sittings;
    const graded = p.reads;
    const { path } = r.vars({ gradedPath: graded }).gradedPath;
    const { child, stage } = r.vars({ gradedSitting: sittings }).gradedSitting;
    const { at, package: pkg } = r.vars({ ungradedAttempt: f.ResponseSnapshot }).ungradedAttempt;

    return r
      .atom(graded, { package: pkg, path })
      .atom(sittings, { child, stage })
      .atom(f.ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
      .select(
        g.and(r.antijoin(f.ProcessedAttempt, { at, child, package: pkg, path, stage }),
        r.antijoin(f.ApplicationDemand, { at, child, package: pkg, path, stage })),
      )
      .project({ at, child, package: pkg, path, stage });
  });

  /**
   * What a grade's result writes of each attempt the call's `attempt` read names: its processing,
   * credit, marks and outcomes' cells.
   *
   * @param attempt - The attempts, over the call's `sittings`.
   * @returns The inserts.
   */
  const resultsOf = (target: typeof ungradedAttempt) =>
    __v1_changeSet_name__awaits_program_name(/* v1: g.ChangeSet.empty(delivery)
      .insert(
        f.ProcessedAttempt,
        g.query(delivery).rule((r) => {
          const attempt = target.bind({
            reads: r.relation("reads", readHeading),
            sittings: r.relation("sittings", sittingHeading),
          });
          const processed = r.relation("processed", processedHeading);
          const { at, child, stage, package: pkg, path } = g.v(attempt, "processedAttempt");
          const { completionStatus } = g.v(processed, "processedStatus");

          return r
            .match(attempt, { at, child, package: pkg, path, stage })
            .match(processed, { completionStatus, package: pkg, path })
            .find({ at, child, completionStatus, package: pkg, path, stage });
        }),
      )
      .insert(
        f.AttemptUnscored,
        g.query(delivery).rule((r) => {
          const attempt = target.bind({
            reads: r.relation("reads", readHeading),
            sittings: r.relation("sittings", sittingHeading),
          });
          const unscored = r.relation("unscored", unscoredHeading);
          const { at, child, stage, package: pkg, path: item } = g.v(attempt, "unscoredAttempt");

          return r
            .match(attempt, { at, child, package: pkg, path: item, stage })
            .match(unscored, { package: pkg, path: item })
            .find({ at, child, package: pkg, path: item, stage });
        }),
      )
      .insert(
        f.AttemptCredit,
        g.query(delivery).rule((r) => {
          const attempt = target.bind({
            reads: r.relation("reads", readHeading),
            sittings: r.relation("sittings", sittingHeading),
          });
          const credits = r.relation("credits", creditHeading);
          const { at, child, stage, package: pkg, path: item } = g.v(attempt, "creditedAttempt");
          const { earned, kind, maximum } = g.v(credits, "credit");

          return r
            .match(attempt, { at, child, package: pkg, path: item, stage })
            .match(credits, { earned, kind, maximum, package: pkg, path: item })
            .find({ at, child, earned, kind, maximum, package: pkg, path: item, stage });
        }),
      )
      .insert(
        f.AttemptMark,
        g.query(delivery).rule((r) => {
          const attempt = target.bind({
            reads: r.relation("reads", readHeading),
            sittings: r.relation("sittings", sittingHeading),
          });
          const marks = r.relation("marks", markHeading);
          const { at, child, stage, package: pkg, path: item } = g.v(attempt, "markedAttempt");
          const { copies, mark, place, value, variable: name } = g.v(marks, "mark");

          return r
            .match(attempt, { at, child, package: pkg, path: item, stage })
            .match(marks, { copies, mark, package: pkg, path: item, place, value, variable: name })
            .find({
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
      )
      .insert(
        f.SnapshotSingle,
        g.query(delivery).rule((r) => {
          const attempt = target.bind({
            reads: r.relation("reads", readHeading),
            sittings: r.relation("sittings", sittingHeading),
          });
          const values = r.relation("outcomeSingles", outcomeHeadings.singles);
          const { at, child, stage, package: pkg, path: item } = g.v(attempt, "singleAttempt");
          const { value, variable: name } = g.v(values, "single");

          return r
            .match(attempt, { at, child, package: pkg, path: item, stage })
            .match(values, { package: pkg, path: item, value, variable: name })
            .find({ at, child, package: pkg, path: item, stage, value, variable: name });
        }),
      )
      .insert(
        f.SnapshotMultiple,
        g.query(delivery).rule((r) => {
          const attempt = target.bind({
            reads: r.relation("reads", readHeading),
            sittings: r.relation("sittings", sittingHeading),
          });
          const values = r.relation("outcomeMultiples", outcomeHeadings.multiples);
          const { at, child, stage, package: pkg, path: item } = g.v(attempt, "multipleAttempt");
          const { count, value, variable: name } = g.v(values, "multiple");

          return r
            .match(attempt, { at, child, package: pkg, path: item, stage })
            .match(values, { count, package: pkg, path: item, value, variable: name })
            .find({ at, child, count, package: pkg, path: item, stage, value, variable: name });
        }),
      )
      .insert(
        f.SnapshotOrdered,
        g.query(delivery).rule((r) => {
          const attempt = target.bind({
            reads: r.relation("reads", readHeading),
            sittings: r.relation("sittings", sittingHeading),
          });
          const values = r.relation("outcomeOrdereds", outcomeHeadings.ordereds);
          const { at, child, stage, package: pkg, path: item } = g.v(attempt, "orderedAttempt");
          const { place, value, variable: name } = g.v(values, "ordered");

          return r
            .match(attempt, { at, child, package: pkg, path: item, stage })
            .match(values, { package: pkg, path: item, place, value, variable: name })
            .find({ at, child, package: pkg, path: item, place, stage, value, variable: name });
        }),
      )
      .insert(
        f.SnapshotRecord,
        g.query(delivery).rule((r) => {
          const attempt = target.bind({
            reads: r.relation("reads", readHeading),
            sittings: r.relation("sittings", sittingHeading),
          });
          const values = r.relation("outcomeFields", outcomeHeadings.fields);
          const { at, child, stage, package: pkg, path: item } = g.v(attempt, "fieldAttempt");
          const { field, value, variable: name } = g.v(values, "field");

          return r
            .match(attempt, { at, child, package: pkg, path: item, stage })
            .match(values, { field, package: pkg, path: item, value, variable: name })
            .find({ at, child, field, package: pkg, path: item, stage, value, variable: name });
        }),
      ) */);

  /**
   * Each attempt of one of the call's sittings whose grade waits on a demand, of a member the
   * completion's `reads` names: not processed, with a demand recorded. A completion grades these.
   */
  const pendingAttempt: typeof ungradedAttempt = g.query("pendingAttempt", delivery.layer).params({ sittings: g.relationParam(sittingHeading), reads: g.relationParam(readHeading) }).rule((r, p) => {
    const sittings = p.sittings;
    const graded = p.reads;
    const { path } = r.vars({ gradedPath: graded }).gradedPath;
    const { child, stage } = r.vars({ gradedSitting: sittings }).gradedSitting;
    const { at, package: pkg } = r.vars({ ungradedAttempt: f.ResponseSnapshot }).ungradedAttempt;

    return r
      .atom(graded, { package: pkg, path })
      .atom(sittings, { child, stage })
      .atom(f.ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
      .atom(f.ApplicationDemand, { at, child, package: pkg, path, stage })
      .select(r.antijoin(f.ProcessedAttempt, { at, child, package: pkg, path, stage }))
      .project({ at, child, package: pkg, path, stage });
  });

  const grades = resultsOf(ungradedAttempt)
    .insert(
      f.ApplicationDemand,
      g.query(__v1_query_name__awaits_query_name(), delivery.layer).params({ reads: g.relationParam(readHeading), sittings: g.relationParam(sittingHeading), demands: g.relationParam(demandHeading) }).rule((r, p) => {
        const attempt = ungradedAttempt.bind({
          reads: p.reads,
          sittings: p.sittings,
        });
        const demands = p.demands;
        const { at, child, stage, package: pkg, path } = r.vars({ demandedAttempt: attempt }).demandedAttempt;
        const { operator } = r.vars({ demand: demands }).demand;

        return r
          .atom(attempt, { at, child, package: pkg, path, stage })
          .atom(demands, { operator, package: pkg, path })
          .project({ at, child, operator, package: pkg, path, stage });
      }),
    )
    .insert(
      f.ApplicationRubric,
      g.query(__v1_query_name__awaits_query_name(), delivery.layer).params({ reads: g.relationParam(readHeading), sittings: g.relationParam(sittingHeading), rubrics: g.relationParam(rubricHeading) }).rule((r, p) => {
        const attempt = ungradedAttempt.bind({
          reads: p.reads,
          sittings: p.sittings,
        });
        const rubrics = p.rubrics;
        const { at, child, stage, package: pkg, path } = r.vars({ rubricAttempt: attempt }).rubricAttempt;
        const { family, operator, version } = r.vars({ rubric: rubrics }).rubric;

        return r
          .atom(attempt, { at, child, package: pkg, path, stage })
          .atom(rubrics, { family, operator, package: pkg, path, version })
          .project({ at, child, family, operator, package: pkg, path, stage, version });
      }),
    )
    .insert(
      f.GradedOn,
      g.query(__v1_query_name__awaits_query_name(), delivery.layer).params({ reads: g.relationParam(readHeading), sittings: g.relationParam(sittingHeading), gradedOn: g.relationParam(gradedOnHeading) }).rule((r, p) => {
        const attempt = ungradedAttempt.bind({
          reads: p.reads,
          sittings: p.sittings,
        });
        const graded = p.gradedOn;
        const { at, child, stage, package: pkg, path: item } = r.vars({ gradedAttempt: attempt }).gradedAttempt;
        const { prior: read } = r.vars({ gradedPrior: graded }).gradedPrior;
        const { at: prior } = r.vars({ priorAttempt: f.ProcessedAttempt }).priorAttempt;

        return r
          .atom(attempt, { at, child, package: pkg, path: item, stage })
          .atom(graded, { package: pkg, path: item, prior: read })
          .atom(f.ProcessedAttempt, { at: prior, child, package: pkg, path: item, stage })
          .select(g.eq(prior, read))
          .project({ at, child, package: pkg, path: item, prior, stage });
      }),
    )
    .insert(
      f.GradedFirst,
      g.query(__v1_query_name__awaits_query_name(), delivery.layer).params({ reads: g.relationParam(readHeading), sittings: g.relationParam(sittingHeading), gradedFirst: g.relationParam(gradedFirstHeading) }).rule((r, p) => {
        const attempt = ungradedAttempt.bind({
          reads: p.reads,
          sittings: p.sittings,
        });
        const graded = p.gradedFirst;
        const { at, child, stage, package: pkg, path: item } = r.vars({ firstAttempt: attempt }).firstAttempt;

        return r
          .atom(attempt, { at, child, package: pkg, path: item, stage })
          .atom(graded, { package: pkg, path: item })
          .project({ at, child, package: pkg, path: item, stage });
      }),
    )
    .insert(
      f.GradedRead,
      g.query(__v1_query_name__awaits_query_name(), delivery.layer).params({ reads: g.relationParam(readHeading), sittings: g.relationParam(sittingHeading) }).rule((r, p) => {
        const attempt = ungradedAttempt.bind({
          reads: p.reads,
          sittings: p.sittings,
        });
        const reads = p.reads;
        const { at, child, stage, package: pkg, path: item } = r.vars({ readAttempt: attempt }).readAttempt;
        const { duration, inputDigest, readAt } = r.vars({ read: reads }).read;

        return r
          .atom(attempt, { at, child, package: pkg, path: item, stage })
          .atom(reads, { duration, inputDigest, package: pkg, path: item, readAt })
          .project({ at, child, duration, inputDigest, package: pkg, path: item, readAt, stage });
      }),
    );

  return { completed: resultsOf(pendingAttempt), grades } as const;
};

/**
 * The test's outcome processing a done sitting's grade ran for each of the call's ended sittings,
 * one stratum
 * after the grade: the run, one row where the grade's `run` parameter holds the sitting's stage,
 * and the test's outcomes' cells (`runSingles`, `runMultiples`, `runOrdereds`, `runFields`).
 *
 * @param delivery - The Delivery level.
 * @returns The stratum, over the call's `sittings` and those parameters.
 */
const settledOf = (delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const runHeading = { stage: f.PartEnd.heading.stage } as const;
  const { variable } = f.SnapshotSingle.fields;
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
  const runSitting = g.query("runSitting", delivery.layer).params({ sittings: g.relationParam(sittingHeading), run: g.relationParam(runHeading) }).rule((r, p) => {
    const sittings = p.sittings;
    const run = p.run;
    const { child, stage } = r.vars({ runSitting: sittings }).runSitting;

    return r
      .atom(sittings, { child, stage })
      .atom(f.SittingEnd, { child, stage })
      .atom(run, { stage })
      .select(r.antijoin(f.SittingFinal, { child, stage }))
      .project({ child, stage });
  });
  const runIn = (r: g.Rule<DeliveryLevel>) =>
    runSitting.bind({
      run: r.relation("run", runHeading),
      sittings: r.relation("sittings", sittingHeading),
    });

  const settled = g.updateProgram("settled", delivery, g.call, g.transition(delivery.layer).params({ runSingles: g.relationParam(runHeadings.singles), runMultiples: g.relationParam(runHeadings.multiples), runOrdereds: g.relationParam(runHeadings.ordereds), runFields: g.relationParam(runHeadings.fields) }).changes((u, p) => [u.insert(f.TestOutcomeRun,
      (r) => {
        const sitting = runIn(r);
        const { child, stage } = r.vars({ run: sitting }).run;

        return r.atom(sitting, { child, stage }).project({ child, stage });
      },
    ), u.insert(f.TestOutcomeSingle,
      (r, p) => {
        const sitting = runIn(r);
        const values = p.runSingles;
        const { child, stage } = r.vars({ singleRun: sitting }).singleRun;
        const { value, variable: name } = r.vars({ runSingle: values }).runSingle;

        return r
          .atom(sitting, { child, stage })
          .atom(values, { value, variable: name })
          .project({ child, stage, value, variable: name });
      },
    ), u.insert(f.TestOutcomeMultiple,
      (r, p) => {
        const sitting = runIn(r);
        const values = p.runMultiples;
        const { child, stage } = r.vars({ multipleRun: sitting }).multipleRun;
        const { count, value, variable: name } = r.vars({ runMultiple: values }).runMultiple;

        return r
          .atom(sitting, { child, stage })
          .atom(values, { count, value, variable: name })
          .project({ child, count, stage, value, variable: name });
      },
    ), u.insert(f.TestOutcomeOrdered,
      (r, p) => {
        const sitting = runIn(r);
        const values = p.runOrdereds;
        const { child, stage } = r.vars({ orderedRun: sitting }).orderedRun;
        const { place, value, variable: name } = r.vars({ runOrdered: values }).runOrdered;

        return r
          .atom(sitting, { child, stage })
          .atom(values, { place, value, variable: name })
          .project({ child, place, stage, value, variable: name });
      },
    ), u.insert(f.TestOutcomeRecord,
      (r, p) => {
        const sitting = runIn(r);
        const values = p.runFields;
        const { child, stage } = r.vars({ fieldRun: sitting }).fieldRun;
        const { field, value, variable: name } = r.vars({ runField: values }).runField;

        return r
          .atom(sitting, { child, stage })
          .atom(values, { field, value, variable: name })
          .project({ child, field, stage, value, variable: name });
      },
    )]), [], () => []);

  return settled;
};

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
 * end has its read ("Ended on a read"), where a stratum before this one stored them (an end
 * through a part, a presentation); and the parts the move to the call's `next` crosses
 * (`#ledger/sitting-programs.ts` crossedParts), where this stratum is the answer's own, which ends
 * them, since a call stamps a response snapshot's instant in one stratum alone. Each is closed by
 * the close rule (`#ledger/sitting-queries.ts` closeReadsOf), each member it submits an attempt
 * the grade graded, beside each end's read and pending members and, at the sitting's end, each
 * member's presented time. A write that ends no part closes nothing and writes no read.
 *
 * @param delivery - The Delivery level.
 * @returns The stratum, over the call's `sittings` and `next` and the grade's relation parameters:
 *   `closedSaves` (a member graded on a save, by item document, with the save's instant in
 *   microseconds, the one the grade read: the write names that save, so a later one is refused,
 *   "Graded its latest save"), `closedDefaults` (a member graded on its defaults), `endReads` (each
 *   part's end's read, by the part's place), `endPending` (each attempt an end's grade read as
 *   pending, by the part's place) and `endDurations` (at the sitting's end, each member's presented
 *   time).
 */
const closeOf = (delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const { closing } = closeReadsOf(delivery);
  const { crossedParts } = sittingProgramsOf(delivery);
  const nextHeading = { item: QtiIdentifier } as const;

  /**
   * Each part of the call's sittings the write ends: ended with no read, or crossed by the move to
   * the call's `next`.
   */
  const unreadEnds = g
    .query("unreadEnds", delivery.layer).params({ sittings: g.relationParam(sittingHeading), next: g.relationParam(nextHeading) })
    .rule((r, p) => {
      const sittings = p.sittings;
      const { child, stage } = r.vars({ endingSitting: sittings }).endingSitting;
      const { part } = r.vars({ unreadEnd: f.PartEnd }).unreadEnd;

      return r
        .atom(sittings, { child, stage })
        .atom(f.PartEnd, { child, part, stage })
        .select(r.antijoin(f.EndRead, { child, part, stage }))
        .project({ child, part, stage });
    })
    .rule((r, p) => {
      const next = p.next;
      const { item } = r.vars({ closedNext: next }).closedNext;
      const crossed = crossedParts.bind({
        item,
        sittings: p.sittings,
      });
      const { child, stage, part } = r.vars({ crossedEnd: crossed }).crossedEnd;

      return r
        .atom(next, { item })
        .atom(crossed, { child, part, stage })
        .project({ child, part, stage });
    });
  const closingIn = (r: g.Rule<DeliveryLevel>) => {
    const sittings = r.relation("sittings", sittingHeading);

    return closing.bind({
      parts: unreadEnds.bind({ next: r.relation("next", nextHeading), sittings }),
      sittings,
    });
  };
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
  const closedSave = g.query("closedSave", delivery.layer).params({ closedSaves: g.relationParam(savedHeading) }).rule((r, p) => {
    const graded = p.closedSaves;
    const closingAt = closingIn(r);
    const { child, stage, package: pkg, path } = r.vars({ savedMember: closingAt }).savedMember;
    const { saved: read } = r.vars({ gradedSave: graded }).gradedSave;
    const { at: saved } = r.vars({ submittedSave: f.ResponseSnapshot }).submittedSave;

    return r
      .atom(closingAt, { child, package: pkg, path, stage })
      .atom(graded, { package: pkg, path, saved: read })
      .atom(f.ResponseSnapshot, { at: saved, child, kind: "save", package: pkg, path, stage })
      .select(g.eq(saved, read))
      .project({ child, package: pkg, path, saved, stage });
  });

  /**
   * Each member an end of one of the call's sittings submits that the grade graded on its
   * defaults.
   */
  const closedDefault = g.query("closedDefault", delivery.layer).params({ closedDefaults: g.relationParam(defaultedHeading) }).rule((r, p) => {
    const graded = p.closedDefaults;
    const closingAt = closingIn(r);
    const { child, stage, package: pkg, path } = r.vars({ defaultedMember: closingAt }).defaultedMember;

    return r
      .atom(closingAt, { child, package: pkg, path, stage })
      .atom(graded, { package: pkg, path })
      .project({ child, package: pkg, path, stage });
  });

  const closedSaveIn = (r: g.Rule<DeliveryLevel>) =>
    closedSave.bind({
      closedSaves: r.relation("closedSaves", savedHeading),
      next: r.relation("next", nextHeading),
      sittings: r.relation("sittings", sittingHeading),
    });
  const closedDefaultIn = (r: g.Rule<DeliveryLevel>) =>
    closedDefault.bind({
      closedDefaults: r.relation("closedDefaults", defaultedHeading),
      next: r.relation("next", nextHeading),
      sittings: r.relation("sittings", sittingHeading),
    });

  /**
   * Each member the grade graded, on its save or its defaults: the attempts the ends write.
   */
  const closed = g
    .query("closed", delivery.layer)
    .rule((r) => {
      const saved = closedSaveIn(r);
      const { child, stage, package: pkg, path, saved: at } = r.vars({ closedOnSave: saved }).closedOnSave;

      return r
        .atom(saved, { child, package: pkg, path, saved: at, stage })
        .project({ child, package: pkg, path, stage });
    })
    .rule((r) => {
      const defaulted = closedDefaultIn(r);
      const { child, stage, package: pkg, path } = r.vars({ closedOnDefaults: defaulted }).closedOnDefaults;

      return r.atom(defaulted, { child, package: pkg, path, stage }).project({
        child,
        package: pkg,
        path,
        stage,
      });
    });

  const { endDurationHeading, endPendingHeading, endReadHeading } = endHeadingsOf(delivery);
  const unreadIn = (r: g.Rule<DeliveryLevel>) =>
    unreadEnds.bind({
      next: r.relation("next", nextHeading),
      sittings: r.relation("sittings", sittingHeading),
    });

  return __v1_changeSet_name__awaits_program_name(/* v1: g.ChangeSet.empty(delivery)
    .insert(
      f.EndPending,
      g.query(delivery).rule((r) => {
        const ends = unreadIn(r);
        const pending = r.relation("endPending", endPendingHeading);
        const { child, stage, part } = g.v(ends, "pendingEnd");
        const { at: read, path: item } = g.v(pending, "endPending");
        const { at, package: pkg } = g.v(f.ApplicationDemand, "pendingDemand");

        return r
          .match(ends, { child, part, stage })
          .match(pending, { at: read, package: pkg, part, path: item })
          .match(f.ApplicationDemand, { at, child, package: pkg, path: item, stage })
          .where(g.Logic.eq(g.Type.base(at), read))
          .find({ at, child, package: pkg, part, path: item, stage });
      }),
    )
    .insert(
      f.EndRead,
      g.query(delivery).rule((r) => {
        const ends = unreadIn(r);
        const read = r.relation("endReads", endReadHeading);
        const { child, stage, part } = g.v(ends, "readEnd");
        const { inputDigest, readAt } = g.v(read, "endRead");

        return r
          .match(ends, { child, part, stage })
          .match(read, { inputDigest, part, readAt })
          .find({ child, inputDigest, part, readAt, stage });
      }),
    )
    .insert(
      f.ResponseSnapshot,
      g.query(delivery).rule((r) => {
        const member = closed.bind({
          closedDefaults: r.relation("closedDefaults", defaultedHeading),
          closedSaves: r.relation("closedSaves", savedHeading),
          next: r.relation("next", nextHeading),
          sittings: r.relation("sittings", sittingHeading),
        });
        const { child, stage, package: pkg, path } = g.v(member, "attemptSnapshot");

        return r
          .match(member, { child, package: pkg, path, stage })
          .find({ child, kind: SnapshotKind.handle("attempt"), package: pkg, path, stage });
      }),
    )
    .insert(
      f.SubmittedSave,
      g.query(delivery).rule((r) => {
        const saved = closedSaveIn(r);
        const { child, stage, package: pkg, path, saved: at } = g.v(saved, "submittedSave");

        return r
          .match(saved, { child, package: pkg, path, saved: at, stage })
          .find({ child, package: pkg, path, saved: at, stage });
      }),
    )
    .insert(
      f.DefaultSubmission,
      g.query(delivery).rule((r) => {
        const defaulted = closedDefaultIn(r);
        const { child, stage, package: pkg, path } = g.v(defaulted, "defaultSubmission");

        return r.match(defaulted, { child, package: pkg, path, stage }).find({
          child,
          package: pkg,
          path,
          stage,
        });
      }),
    )
    .insert(
      f.EndDuration,
      g.query(delivery).rule((r) => {
        const sittings = r.relation("sittings", sittingHeading);
        const durations = r.relation("endDurations", endDurationHeading);
        const { child, stage } = g.v(sittings, "durationSitting");
        const { micros, package: pkg, path: item } = g.v(durations, "endDuration");

        return r
          .match(sittings, { child, stage })
          .match(f.SittingEnd, { child, stage })
          .match(f.TestSession, { child, stage })
          .match(durations, { micros, package: pkg, path: item })
          .find({ child, micros, package: pkg, path: item, stage });
      }),
    ) */);
};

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
 * in the open candidate session and at the sitting's presence (`#ledger/sitting-programs.ts`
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
 */
const finishEndOf = (delivery: DeliveryLevel) => {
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
  const finishing = g.query("finishing", delivery.layer).params({ sittings: g.relationParam(sittingHeading), finish: g.relationParam(finishHeading) }).rule((r, p) => {
    const open = openVisit.bind({ sittings: p.sittings });
    const finish = p.finish;
    const { child, k, stage } = r.vars({ finishingVisit: open }).finishingVisit;
    const { section } = r.vars({ finishedSection: finish }).finishedSection;
    const { at } = r.vars({ finishedSession: f.CatSessionEnd }).finishedSession;
    const { package: pkg, path: test } = r.vars({ finishedTest: f.TestSession }).finishedTest;
    const { start: part } = r.vars({ finishedPart: f.TestPart }).finishedPart;

    return r
      .atom(open, { child, k, stage })
      .atom(finish, { section })
      .atom(f.CatSessionEnd, { at, child, section, stage })
      .atom(f.TestSession, { child, package: pkg, path: test, stage })
      .atom(f.TestPart, { package: pkg, path: test, start: part })
      .select(r.antijoin(f.PartEnd, { child, part, stage }))
      .project({ at, child, k, package: pkg, part, stage });
  });
  const finishingIn = (r: g.Rule<DeliveryLevel>) =>
    finishing.bind({
      finish: r.relation("finish", finishHeading),
      sittings: r.relation("sittings", sittingHeading),
    });

  return __v1_changeSet_insert_tuples__awaits_change_tuples_form(/* v1: g.ChangeSet.empty(delivery)
    .insert(
      f.PartEnd,
      g.query(delivery).rule((r) => {
        const ending = finishingIn(r);
        const reaches = endReaches.bind({ sittings: r.relation("sittings", sittingHeading) });
        const { at, child, k, part, stage } = g.v(ending, "finished");
        const { reach, window } = g.v(reaches, "finishedReach");

        return r
          .match(ending, { at, child, k, part, stage })
          .match(reaches, { child, reach, stage, window })
          .find({ at, by: f.PartEndBy.handle("event"), child, k, part, reach, stage, window });
      }),
    )
    .insert(
      f.EndRead,
      g.query(delivery).rule((r) => {
        const ending = finishingIn(r);
        const read = r.relation("endReads", endReadHeading);
        const { child, part, stage } = g.v(ending, "finishedRead");
        const { inputDigest, readAt } = g.v(read, "finishRead");

        return r
          .match(ending, { child, part, stage })
          .match(read, { inputDigest, part, readAt })
          .find({ child, inputDigest, part, readAt, stage });
      }),
    )
    .insert(
      f.EndPending,
      g
        .query(delivery)
        .rule((r) => {
          const ending = finishingIn(r);
          const pending = r.relation("endPending", endPendingHeading);
          const { child, package: pkg, part, stage } = g.v(ending, "finishedPending");
          const { at: read, path: item } = g.v(pending, "finishPending");
          const { at } = g.v(f.ApplicationDemand, "finishPendingDemand");

          return r
            .match(ending, { child, package: pkg, part, stage })
            .match(pending, { at: read, package: pkg, part, path: item })
            .match(f.ApplicationDemand, { at, child, package: pkg, path: item, stage })
            .where(g.Logic.eq(g.Type.base(at), read))
            .find({ at, child, package: pkg, part, path: item, stage });
        })
        .rule((r) => {
          const ending = finishingIn(r);
          const pending = r.relation("finishPending", finishPendingHeading);
          const { at, child, package: pkg, part, stage } = g.v(ending, "finishedOwn");
          const { path: item } = g.v(pending, "finishOwnPending");

          return r
            .match(ending, { at, child, package: pkg, part, stage })
            .match(pending, { package: pkg, part, path: item })
            .match(f.ApplicationDemand, { at, child, package: pkg, path: item, stage })
            .find({ at, child, package: pkg, part, path: item, stage });
        }),
    )
    .insert(
      f.EndDuration,
      g.query(delivery).rule((r) => {
        const ending = finishingIn(r);
        const durations = r.relation("endDurations", endDurationHeading);
        const { child, stage } = g.v(ending, "finishedDuration");
        const { micros, package: pkg, path: item } = g.v(durations, "finishDuration");

        return r
          .match(ending, { child, stage })
          .match(durations, { micros, package: pkg, path: item })
          .find({ child, micros, package: pkg, path: item, stage });
      }),
    ) */);
};

/**
 * A finish's candidate session at a start (`#ledger/cat-step.ts` CatFinish): where the call's
 * `finish` names a section, the sitting never entered and not ended has its first candidate session
 * (`k` 0), which presents nothing, so the finish's end ({@link finishEndOf}) is written in a
 * session, at the sitting's one presence its start signs. A start that presents a member opens its
 * session itself (`#ledger/sitting-programs.ts` startTest), and a start that finishes presents
 * none.
 *
 * @param delivery - The Delivery level.
 * @returns The stratum, over the call's `sittings` and `finish`.
 */
const finishStartOf = (delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const finishHeading = finishHeadingOf(delivery);

  return __v1_changeSet_name__awaits_program_name(/* v1: g.ChangeSet.empty(delivery).insert(
    f.TestVisit,
    g.query(delivery).rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const finish = r.relation("finish", finishHeading);
      const { child, stage } = g.v(sittings, "finishedStart");
      const { section } = g.v(finish, "finishedStartSection");

      return r
        .match(sittings, { child, stage })
        .match(finish, { section })
        .match(f.TestSession, { child, stage })
        .where(r.not(f.TestVisit, { child, stage }), r.not(f.SittingEnd, { child, stage }))
        .find({ child, k: 0n, stage });
    }),
  ) */);
};

/**
 * An end through the part the call's `part` names (`#ledger/sitting-programs.ts` endPart: every
 * unended part through it, at one instant), graded ({@link closeOf}), over a Delivery level:
 * the candidate's submission of a part, or a forced end through the test's last part. An end is no
 * sign of presence: the candidate's last sign before it is.
 *
 * @param delivery - The Delivery level.
 * @returns The write, over the call's `sittings`, its `part`, an empty `next` (it moves to no
 *   member, so its close is of the ends it stores, {@link closeOf}) and the grade's parameters.
 */
export const endPartGradedOf = (delivery: DeliveryLevel) =>
  __v1_g_ChangeSet_sequence__awaits_change_strata(/* v1: g.ChangeSet.sequence(endPartStrataOf(delivery), finalOf(delivery)) */);

/**
 * The strata of {@link endPartGradedOf} before its last, the sitting turning final ({@link
 * finalOf}): the end, its close, its grades and what settles. The graded end sequences them with
 * the final stratum; a test that ends a sitting without it plants the write "Unfinal ended" refuses
 * (SettledSitting ⊆ SittingFinal).
 *
 * @param delivery - The Delivery level.
 * @returns The strata, over the call's `sittings`, its `part`, an empty `next` and the grade's
 *   parameters.
 */
export const endPartStrataOf = (delivery: DeliveryLevel) =>
  __v1_g_ChangeSet_sequence__awaits_change_strata(/* v1: g.ChangeSet.sequence(
    g.ChangeSet.sequence(
      g.ChangeSet.sequence(sittingProgramsOf(delivery).endPart, closeOf(delivery)),
      gradesOf(delivery).grades,
    ),
    settledOf(delivery),
  ) */);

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
 */
export const catEndPartGradedOf = (delivery: DeliveryLevel) => {
  const { facts, reports } = catStrataOf(delivery);

  return __v1_g_ChangeSet_sequence__awaits_change_strata(/* v1: g.ChangeSet.sequence(
    g.ChangeSet.sequence(
      g.ChangeSet.sequence(
        g.ChangeSet.sequence(
          g.ChangeSet.sequence(
            g.ChangeSet.union(sittingProgramsOf(delivery).endPart, facts),
            closeOf(delivery),
          ),
          gradesOf(delivery).grades,
        ),
        reports,
      ),
      settledOf(delivery),
    ),
    finalOf(delivery),
  ) */);
};

/**
 * A presentation of the member the call's `item` names (`#ledger/sitting-programs.ts`
 * presentItem), which ends every part the move leaves, graded ({@link closeOf}), over a
 * Delivery level.
 *
 * @param delivery - The Delivery level.
 * @returns The write, over the call's `sittings`, its `item`, an empty `next` (its move is its
 *   `item`'s, whose ends it stores before its close, {@link closeOf}) and the grade's parameters.
 */
export const presentGradedOf = (delivery: DeliveryLevel) =>
  __v1_g_ChangeSet_sequence__awaits_change_strata(/* v1: g.ChangeSet.sequence(
    g.ChangeSet.sequence(
      g.ChangeSet.sequence(
        g.ChangeSet.sequence(sittingProgramsOf(delivery).presentItem, closeOf(delivery)),
        gradesOf(delivery).grades,
      ),
      settledOf(delivery),
    ),
    finalOf(delivery),
  ) */);

/**
 * The strata of an answer or a skip in an individual part through its grades: the attempt, its
 * values and the move (`#ledger/sitting-programs.ts` answerAttempt and snapshotValues, over the
 * call's `sittings`, `item`, `given`, `next` and the value lists, the responses the grade graded, a
 * response the values in force hide holding none), which ends every part a move into a later part
 * leaves, a skip's default submission, and, after it, what each of those ends submits and the
 * grade of every attempt the write inserted, the answer's among them ({@link closeOf}), and the
 * answer's sign of presence (`#ledger/sitting-programs.ts` presenceAt, at the call's `now`).
 *
 * @param delivery - The Delivery level.
 * @returns The strata, over those parameters, `submittedDefaults` and the grade's.
 */
const answerStrataOf = (delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const { answerAttempt, presenceAt, responseTarget, snapshotValues } = sittingProgramsOf(delivery);

  const answer = __v1_g_ChangeSet_union__awaits_updateProgram_composition(/* v1: g.ChangeSet.union(answerAttempt, snapshotValues) */).insert(
    f.DefaultSubmission,
    g.query(__v1_query_name__awaits_query_name(), delivery.layer).params({ item: QtiIdentifier, sittings: g.relationParam(sittingHeading), submittedDefaults: g.relationParam({
        package: f.ResponseSnapshot.heading.package,
        path: f.ResponseSnapshot.heading.path,
      }) }).rule((r, p) => {
      const response = responseTarget.bind({
        item: p.item,
        sittings: p.sittings,
      });
      const defaulted = p.submittedDefaults;
      const { child, package: pkg, path, stage } = r.vars({ defaulted: response }).defaulted;

      return r
        .atom(response, { child, package: pkg, path, stage })
        .atom(defaulted, { package: pkg, path })
        .project({ child, package: pkg, path, stage });
    }),
  );

  return __v1_g_ChangeSet_sequence__awaits_change_strata(/* v1: g.ChangeSet.sequence(
    g.ChangeSet.sequence(g.ChangeSet.union(answer, closeOf(delivery)), presenceAt),
    gradesOf(delivery).grades,
  ) */);
};

/**
 * An answer or a skip in an individual part, graded, over a Delivery level: its strata through its
 * grades ({@link answerStrataOf}), then what settles and the sitting turning final. The grade
 * admitted the answer: a refused one is never written.
 *
 * @param delivery - The Delivery level.
 * @returns The write, over the call's `sittings`, `item`, `given`, `next`, `now` and value lists,
 *   `submittedDefaults` (the session's item document, one row where the grade graded its defaults,
 *   a skip) and the grade's.
 */
export const answerGradedOf = (delivery: DeliveryLevel) =>
  __v1_g_ChangeSet_sequence__awaits_change_strata(/* v1: g.ChangeSet.sequence(
    g.ChangeSet.sequence(answerStrataOf(delivery), settledOf(delivery)),
    finalOf(delivery),
  ) */);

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
 */
export const catAnswerGradedOf = (delivery: DeliveryLevel) => {
  const { facts, reports } = catStrataOf(delivery);

  return __v1_g_ChangeSet_sequence__awaits_change_strata(/* v1: g.ChangeSet.sequence(
    g.ChangeSet.sequence(
      g.ChangeSet.sequence(
        g.ChangeSet.union(answerStrataOf(delivery), facts),
        g.ChangeSet.union(reports, finishEndOf(delivery)),
      ),
      settledOf(delivery),
    ),
    finalOf(delivery),
  ) */);
};

/**
 * A start whose first member a CAT 1.0 step decides (`#ledger/cat-step.ts` catStartStep), graded,
 * over a Delivery level: the sitting's start (`#ledger/sitting-programs.ts` startTest) at the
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
 * (`ChangeSet.sequence(take, catStartGradedOf(delivery))`, the start's `sittings` bound to the
 * sitting taken, in the stratum after the take): metis's open (SERVE D46), its parameters built
 * before the write from the sitting's CAT read there, under the seed the caller draws and gives the
 * take (`#ledger/cat-step.ts` catOpenParamsOf, `#ledger/cat-reads.ts` catOpenInputsOf).
 *
 * @param delivery - The Delivery level.
 * @returns The write, over the call's `sittings`, `next`, `now`, the strata's parameters and the
 *   finish's (`#ledger/cat-step.ts` CatStartParams).
 */
export const catStartGradedOf = (delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const programs = sittingProgramsOf(delivery);
  const entries = g
    .query("entries", delivery.layer).params({ sittings: g.relationParam(sittingHeading), next: g.relationParam({ item: QtiIdentifier }) })
    .rule((r, p) => {
      const sittings = p.sittings;
      const next = p.next;
      const { child, stage } = r.vars({ catEntered: sittings }).catEntered;
      const { item } = r.vars({ catEntry: next }).catEntry;
      const { package: pkg, path: test } = r.vars({ catEntryTest: f.TestSession }).catEntryTest;
      const { document, itemPackage } = r.vars({ catEntryMember: f.TestMember }).catEntryMember;

      return r
        .atom(sittings, { child, stage })
        .atom(next, { item })
        .atom(f.TestSession, { child, package: pkg, path: test, stage })
        .atom(f.TestMember, { document, item, itemPackage, package: pkg, path: test })
        .project({ child, package: itemPackage, path: document, stage });
    })
    .rule((r, p) => {
      const firsts = programs.firstEntries.bind({
        sittings: p.sittings,
      });
      const { child, package: pkg, path, stage } = r.vars({ catFirstEntry: firsts }).catFirstEntry;

      return r
        .atom(firsts, { child, package: pkg, path, stage })
        .project({ child, package: pkg, path, stage });
    });

  const { facts, reports } = catStrataOf(delivery);

  return __v1_g_ChangeSet_sequence__awaits_change_strata(/* v1: g.ChangeSet.sequence(
    g.ChangeSet.sequence(
      g.ChangeSet.sequence(
        g.ChangeSet.union(
          g.ChangeSet.union(programs.startTest.bind({ entries }), facts),
          finishStartOf(delivery),
        ),
        g.ChangeSet.union(reports, finishEndOf(delivery)),
      ),
      settledOf(delivery),
    ),
    finalOf(delivery),
  ) */);
};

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
 */
export const evaluationGradedOf = (delivery: DeliveryLevel) => {
  const { record } = evaluationProgramsOf(delivery);

  return __v1_g_ChangeSet_sequence__awaits_change_strata(/* v1: g.ChangeSet.sequence(
    g.ChangeSet.sequence(
      g.ChangeSet.sequence(record, gradesOf(delivery).completed),
      settledOf(delivery),
    ),
    finalOf(delivery),
  ) */);
};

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
 */
export const itemAnswerGradedOf = (delivery: DeliveryLevel) => {
  const f = delivery.relations;
  /**
   * The item session the answer is given in: the item stage's, open for another attempt.
   */
  const target = g.query("target", delivery.layer).params({ sittings: g.relationParam(sittingHeading), package: f.ItemStage.heading.package, path: f.ItemStage.heading.path }).rule((r, p) => {
    const sittings = p.sittings;
    const { child, stage } = r.vars({ itemSitting: sittings }).itemSitting;
    return r
      .atom(sittings, { child, stage })
      .atom(f.ItemStage, { child, package: p.package, path: p.path, stage })
      .atom(f.ItemSessionOpen, { child, package: p.package, path: p.path, stage })
      .project({ child, package: p.package, path: p.path, stage });
  });
  const targetIn = (r: g.Rule<DeliveryLevel>) =>
    target.bind({
      package: __v1_g_param__awaits_query_params_in_scope(/* v1: g.param("package", f.ItemStage.fields.package) */),
      path: __v1_g_param__awaits_query_params_in_scope(/* v1: g.param("path", f.ItemStage.fields.path) */),
      sittings: r.relation("sittings", sittingHeading),
    });

  const answer = __v1_changeSet_read__awaits_readBack_over_delta(/* v1: g.ChangeSet.empty(delivery)
    .insert(
      f.ResponseSnapshot,
      g.query(delivery).rule((r) => {
        const session = targetIn(r);
        const { child, package: pkg, path, stage } = g.v(session, "attempted");

        return r
          .match(session, { child, package: pkg, path, stage })
          .find({ child, kind: SnapshotKind.handle("attempt"), package: pkg, path, stage });
      }),
    )
    .insert(
      f.SnapshotSingle,
      g.query(delivery).rule((r) => {
        const session = targetIn(r);
        const { child, package: pkg, path, stage } = g.v(session, "valued");
        const given = r.relation("singles", {
          value: f.SnapshotSingle.fields.value,
          variable: f.SnapshotSingle.fields.variable,
        });
        const { value, variable } = g.v(given, "given");

        return r
          .match(session, { child, package: pkg, path, stage })
          .match(given, { value, variable })
          .find({ child, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      f.SnapshotMultiple,
      g.query(delivery).rule((r) => {
        const session = targetIn(r);
        const { child, package: pkg, path, stage } = g.v(session, "valued");
        const given = r.relation("multiples", {
          count: f.SnapshotMultiple.fields.count,
          value: f.SnapshotMultiple.fields.value,
          variable: f.SnapshotMultiple.fields.variable,
        });
        const { count, value, variable } = g.v(given, "given");

        return r
          .match(session, { child, package: pkg, path, stage })
          .match(given, { count, value, variable })
          .find({ child, count, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      f.SnapshotOrdered,
      g.query(delivery).rule((r) => {
        const session = targetIn(r);
        const { child, package: pkg, path, stage } = g.v(session, "valued");
        const given = r.relation("ordereds", {
          place: f.SnapshotOrdered.fields.place,
          value: f.SnapshotOrdered.fields.value,
          variable: f.SnapshotOrdered.fields.variable,
        });
        const { place, value, variable } = g.v(given, "given");

        return r
          .match(session, { child, package: pkg, path, stage })
          .match(given, { place, value, variable })
          .find({ child, package: pkg, path, place, stage, value, variable });
      }),
    )
    .insert(
      f.SnapshotRecord,
      g.query(delivery).rule((r) => {
        const session = targetIn(r);
        const { child, package: pkg, path, stage } = g.v(session, "valued");
        const given = r.relation("fields", {
          field: f.SnapshotRecord.fields.field,
          value: f.SnapshotRecord.fields.value,
          variable: f.SnapshotRecord.fields.variable,
        });
        const { field, value, variable } = g.v(given, "given");

        return r
          .match(session, { child, package: pkg, path, stage })
          .match(given, { field, value, variable })
          .find({ child, field, package: pkg, path, stage, value, variable });
      }),
    )
    .insert(
      f.DefaultSubmission,
      g.query(delivery).rule((r) => {
        const session = targetIn(r);
        const defaulted = r.relation("submittedDefaults", {
          package: f.ResponseSnapshot.fields.package,
          path: f.ResponseSnapshot.fields.path,
        });
        const { child, package: pkg, path, stage } = g.v(session, "defaulted");

        return r
          .match(session, { child, package: pkg, path, stage })
          .match(defaulted, { package: pkg, path })
          .find({ child, package: pkg, path, stage });
      }),
    )
    .read("attempt", (delta) =>
      g.query(delivery).rule((r) => {
        const {
          child,
          package: pkg,
          path,
          stage,
          at,
        } = g.v(delta.added(f.ResponseSnapshot), "written");

        return r
          .match(delta.added(f.ResponseSnapshot), { at, child, package: pkg, path, stage })
          .find({ at, child, package: pkg, path, stage });
      }),
    ) */);

  return __v1_g_ChangeSet_sequence__awaits_change_strata(/* v1: g.ChangeSet.sequence(answer, gradesOf(delivery).grades) */);
};
