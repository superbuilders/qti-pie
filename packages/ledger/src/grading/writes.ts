/**
 * The graded writes (G5 §3, step 3): what a TypeScript grade's result writes, in one statement, its
 * rows carried as relation parameters, which only the ledger's `…ParamsOf` builds from a `Graded`
 * result, so no other value reaches them. The database stamps every instant, so a grade's rows join
 * the attempts an earlier stratum of the same write inserted, by their item session.
 *
 * - {@link answerGradedOf}: an answer or a skip in an individual part: its attempt, values and move,
 *   then the attempt's grade ({@link gradesOf}).
 * - {@link submitGradedOf}: a sitting's submit: its end; an attempt for each member the end submits
 *   (the close rule, `#ledger/sitting-queries.ts` closeReadsOf), naming the save it submitted
 *   (`SubmittedSave`, X9) or submitting its defaults (`DefaultSubmission`), its values never
 *   copied, beside the end's read (`EndRead`), its members' presented times (`EndDuration`) and its
 *   pending members (`EndPending`); each attempt's grade; and, where nothing is pending, the test's
 *   outcome run and the sitting turning final.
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
import * as g from "@bjornpagen/grizzle";
import { evaluationProgramsOf } from "#ledger/evaluation-programs.ts";
import { SnapshotKind } from "#ledger/ledger.ts";
import { sittingProgramsOf } from "#ledger/sitting-programs.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";
import { closeReadsOf, endedSittingOf, sittingHeading } from "#ledger/sitting-queries.ts";

/**
 * The relations the graded writes insert beside the sitting programs'
 * (`#ledger/sitting-programs.ts` sittingWrites), by name and by the mode a role writes each by,
 * each closed, so a role's insert list names it: an attempt's processing, its demands, its credit
 * and marks and its outcomes' cells, and a sitting's run, its test outcomes' cells and its turning
 * final.
 */
export const gradeWrites = {
  insert: [
    "ApplicationDemand",
    "ApplicationMaximum",
    "AttemptCredit",
    "AttemptMark",
    "AttemptUnscored",
    "EndDuration",
    "EndPending",
    "EndRead",
    "GradedRead",
    "ProcessedAttempt",
    "SnapshotMultiple",
    "SnapshotOrdered",
    "SnapshotRecord",
    "SnapshotSingle",
    "SittingFinal",
    "TestOutcomeMultiple",
    "TestOutcomeOrdered",
    "TestOutcomeRecord",
    "TestOutcomeRun",
    "TestOutcomeSingle",
  ],
  write: [],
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

  return g.ChangeSet.empty(delivery).insert(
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
  );
};

/**
 * The grade of the attempts a write inserts (G5 §3, step 3), one stratum after them: for each
 * attempt of the call's sittings no grade has written yet, by its item document, what the grade's
 * relation parameters give of it: its processing (`processed`, with its completion status) or the
 * demands it waits on (`demands`), the processed attempt its grade followed (`gradedOn`, its
 * instant in microseconds, L4) or none (`gradedFirst`), its credit (`credits`) and its marks
 * (`marks`), and its outcomes' cells (`outcomeSingles`, `outcomeMultiples`, `outcomeOrdereds`,
 * `outcomeFields`).
 *
 * @param delivery - The Delivery level.
 * @returns The stratum, over the call's `sittings` and those parameters.
 */
const gradesOf = (delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const processedHeading = {
    completionStatus: f.ProcessedAttempt.fields.completionStatus,
    path: f.ProcessedAttempt.fields.path,
  } as const;
  const demandHeading = {
    operator: f.ApplicationDemand.fields.operator,
    path: f.ApplicationDemand.fields.path,
  } as const;
  const maximumHeading = {
    maximum: f.ApplicationMaximum.fields.maximum,
    operator: f.ApplicationMaximum.fields.operator,
    path: f.ApplicationMaximum.fields.path,
  } as const;
  const { path: pathField } = f.ResponseSnapshot.fields;
  const { variable } = f.SnapshotSingle.fields;
  const cell = f.SnapshotSingle.fields.value;
  const outcomeHeadings = {
    fields: { field: f.SnapshotRecord.fields.field, path: pathField, value: cell, variable },
    multiples: { count: f.SnapshotMultiple.fields.count, path: pathField, value: cell, variable },
    ordereds: { path: pathField, place: f.SnapshotOrdered.fields.place, value: cell, variable },
    singles: { path: pathField, value: cell, variable },
  } as const;
  const unscoredHeading = { path: pathField } as const;
  const creditHeading = {
    earned: f.AttemptCredit.fields.earned,
    kind: f.AttemptCredit.fields.kind,
    maximum: f.AttemptCredit.fields.maximum,
    path: pathField,
  } as const;
  const markHeading = {
    copies: f.AttemptMark.fields.copies,
    mark: f.AttemptMark.fields.mark,
    path: pathField,
    place: f.AttemptMark.fields.place,
    value: cell,
    variable,
  } as const;
  const gradedOnHeading = { path: pathField, prior: g.int8 } as const;
  const gradedFirstHeading = { path: pathField } as const;
  const readHeading = {
    duration: f.GradedRead.fields.duration,
    inputDigest: f.GradedRead.fields.inputDigest,
    path: pathField,
    readAt: f.GradedRead.fields.readAt,
  } as const;
  /**
   * Each attempt of one of the call's sittings no grade has written: neither processed nor waiting
   * on a demand. Every write of an attempt grades it ("Graded with its attempt"), so these are the
   * attempts an earlier stratum of this write inserted.
   */
  const ungradedAttempt = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const { child, stage } = g.v(sittings, "gradedSitting");
    const { at, package: pkg, path } = g.v(f.ResponseSnapshot, "ungradedAttempt");

    return r
      .match(sittings, { child, stage })
      .match(f.ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
      .where(
        r.not(f.ProcessedAttempt, { at, child, package: pkg, path, stage }),
        r.not(f.ApplicationDemand, { at, child, package: pkg, path, stage }),
      )
      .find({ at, child, package: pkg, path, stage });
  });

  /**
   * What a grade's result writes of each attempt the call's `attempt` read names: its processing,
   * credit, marks and outcomes' cells.
   *
   * @param attempt - The attempts, over the call's `sittings`.
   * @returns The inserts.
   */
  const resultsOf = (target: typeof ungradedAttempt) =>
    g.ChangeSet.empty(delivery)
      .insert(
        f.ProcessedAttempt,
        g.query(delivery).rule((r) => {
          const attempt = target.bind({ sittings: r.relation("sittings", sittingHeading) });
          const processed = r.relation("processed", processedHeading);
          const { at, child, stage, package: pkg, path } = g.v(attempt, "processedAttempt");
          const { completionStatus } = g.v(processed, "processedStatus");

          return r
            .match(attempt, { at, child, package: pkg, path, stage })
            .match(processed, { completionStatus, path })
            .find({ at, child, completionStatus, package: pkg, path, stage });
        }),
      )
      .insert(
        f.AttemptUnscored,
        g.query(delivery).rule((r) => {
          const attempt = target.bind({ sittings: r.relation("sittings", sittingHeading) });
          const unscored = r.relation("unscored", unscoredHeading);
          const { at, child, stage, package: pkg, path: item } = g.v(attempt, "unscoredAttempt");

          return r
            .match(attempt, { at, child, package: pkg, path: item, stage })
            .match(unscored, { path: item })
            .find({ at, child, package: pkg, path: item, stage });
        }),
      )
      .insert(
        f.AttemptCredit,
        g.query(delivery).rule((r) => {
          const attempt = target.bind({ sittings: r.relation("sittings", sittingHeading) });
          const credits = r.relation("credits", creditHeading);
          const { at, child, stage, package: pkg, path: item } = g.v(attempt, "creditedAttempt");
          const { earned, kind, maximum } = g.v(credits, "credit");

          return r
            .match(attempt, { at, child, package: pkg, path: item, stage })
            .match(credits, { earned, kind, maximum, path: item })
            .find({ at, child, earned, kind, maximum, package: pkg, path: item, stage });
        }),
      )
      .insert(
        f.AttemptMark,
        g.query(delivery).rule((r) => {
          const attempt = target.bind({ sittings: r.relation("sittings", sittingHeading) });
          const marks = r.relation("marks", markHeading);
          const { at, child, stage, package: pkg, path: item } = g.v(attempt, "markedAttempt");
          const { copies, mark, place, value, variable: name } = g.v(marks, "mark");

          return r
            .match(attempt, { at, child, package: pkg, path: item, stage })
            .match(marks, { copies, mark, path: item, place, value, variable: name })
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
          const attempt = target.bind({ sittings: r.relation("sittings", sittingHeading) });
          const values = r.relation("outcomeSingles", outcomeHeadings.singles);
          const { at, child, stage, package: pkg, path: item } = g.v(attempt, "singleAttempt");
          const { value, variable: name } = g.v(values, "single");

          return r
            .match(attempt, { at, child, package: pkg, path: item, stage })
            .match(values, { path: item, value, variable: name })
            .find({ at, child, package: pkg, path: item, stage, value, variable: name });
        }),
      )
      .insert(
        f.SnapshotMultiple,
        g.query(delivery).rule((r) => {
          const attempt = target.bind({ sittings: r.relation("sittings", sittingHeading) });
          const values = r.relation("outcomeMultiples", outcomeHeadings.multiples);
          const { at, child, stage, package: pkg, path: item } = g.v(attempt, "multipleAttempt");
          const { count, value, variable: name } = g.v(values, "multiple");

          return r
            .match(attempt, { at, child, package: pkg, path: item, stage })
            .match(values, { count, path: item, value, variable: name })
            .find({ at, child, count, package: pkg, path: item, stage, value, variable: name });
        }),
      )
      .insert(
        f.SnapshotOrdered,
        g.query(delivery).rule((r) => {
          const attempt = target.bind({ sittings: r.relation("sittings", sittingHeading) });
          const values = r.relation("outcomeOrdereds", outcomeHeadings.ordereds);
          const { at, child, stage, package: pkg, path: item } = g.v(attempt, "orderedAttempt");
          const { place, value, variable: name } = g.v(values, "ordered");

          return r
            .match(attempt, { at, child, package: pkg, path: item, stage })
            .match(values, { path: item, place, value, variable: name })
            .find({ at, child, package: pkg, path: item, place, stage, value, variable: name });
        }),
      )
      .insert(
        f.SnapshotRecord,
        g.query(delivery).rule((r) => {
          const attempt = target.bind({ sittings: r.relation("sittings", sittingHeading) });
          const values = r.relation("outcomeFields", outcomeHeadings.fields);
          const { at, child, stage, package: pkg, path: item } = g.v(attempt, "fieldAttempt");
          const { field, value, variable: name } = g.v(values, "field");

          return r
            .match(attempt, { at, child, package: pkg, path: item, stage })
            .match(values, { field, path: item, value, variable: name })
            .find({ at, child, field, package: pkg, path: item, stage, value, variable: name });
        }),
      );

  /**
   * Each attempt of one of the call's sittings whose grade waits on a demand: not processed, with a
   * demand recorded. A completion grades these.
   */
  const pendingAttempt: typeof ungradedAttempt = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const { child, stage } = g.v(sittings, "gradedSitting");
    const { at, package: pkg, path } = g.v(f.ResponseSnapshot, "ungradedAttempt");

    return r
      .match(sittings, { child, stage })
      .match(f.ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
      .match(f.ApplicationDemand, { at, child, package: pkg, path, stage })
      .where(r.not(f.ProcessedAttempt, { at, child, package: pkg, path, stage }))
      .find({ at, child, package: pkg, path, stage });
  });

  const grades = resultsOf(ungradedAttempt)
    .insert(
      f.ApplicationDemand,
      g.query(delivery).rule((r) => {
        const attempt = ungradedAttempt.bind({ sittings: r.relation("sittings", sittingHeading) });
        const demands = r.relation("demands", demandHeading);
        const { at, child, stage, package: pkg, path } = g.v(attempt, "demandedAttempt");
        const { operator } = g.v(demands, "demand");

        return r
          .match(attempt, { at, child, package: pkg, path, stage })
          .match(demands, { operator, path })
          .find({ at, child, operator, package: pkg, path, stage });
      }),
    )
    .insert(
      f.ApplicationMaximum,
      g.query(delivery).rule((r) => {
        const attempt = ungradedAttempt.bind({ sittings: r.relation("sittings", sittingHeading) });
        const maximums = r.relation("maximums", maximumHeading);
        const { at, child, stage, package: pkg, path } = g.v(attempt, "boundedAttempt");
        const { maximum, operator } = g.v(maximums, "maximum");

        return r
          .match(attempt, { at, child, package: pkg, path, stage })
          .match(maximums, { maximum, operator, path })
          .find({ at, child, maximum, operator, package: pkg, path, stage });
      }),
    )
    .insert(
      f.GradedOn,
      g.query(delivery).rule((r) => {
        const attempt = ungradedAttempt.bind({ sittings: r.relation("sittings", sittingHeading) });
        const graded = r.relation("gradedOn", gradedOnHeading);
        const { at, child, stage, package: pkg, path: item } = g.v(attempt, "gradedAttempt");
        const { prior: read } = g.v(graded, "gradedPrior");
        const { at: prior } = g.v(f.ProcessedAttempt, "priorAttempt");

        return r
          .match(attempt, { at, child, package: pkg, path: item, stage })
          .match(graded, { path: item, prior: read })
          .match(f.ProcessedAttempt, { at: prior, child, package: pkg, path: item, stage })
          .where(r.eq(g.Type.base(prior), read))
          .find({ at, child, package: pkg, path: item, prior, stage });
      }),
    )
    .insert(
      f.GradedFirst,
      g.query(delivery).rule((r) => {
        const attempt = ungradedAttempt.bind({ sittings: r.relation("sittings", sittingHeading) });
        const graded = r.relation("gradedFirst", gradedFirstHeading);
        const { at, child, stage, package: pkg, path: item } = g.v(attempt, "firstAttempt");

        return r
          .match(attempt, { at, child, package: pkg, path: item, stage })
          .match(graded, { path: item })
          .find({ at, child, package: pkg, path: item, stage });
      }),
    )
    .insert(
      f.GradedRead,
      g.query(delivery).rule((r) => {
        const attempt = ungradedAttempt.bind({ sittings: r.relation("sittings", sittingHeading) });
        const reads = r.relation("reads", readHeading);
        const { at, child, stage, package: pkg, path: item } = g.v(attempt, "readAttempt");
        const { duration, inputDigest, readAt } = g.v(reads, "read");

        return r
          .match(attempt, { at, child, package: pkg, path: item, stage })
          .match(reads, { duration, inputDigest, path: item, readAt })
          .find({ at, child, duration, inputDigest, package: pkg, path: item, readAt, stage });
      }),
    );

  return { completed: resultsOf(pendingAttempt), grades } as const;
};

/**
 * The test's outcome processing a done grade ran for each of the call's ended sittings, one stratum
 * after the grade: the run, one row where the grade's `run` parameter holds the sitting's stage,
 * and the test's outcomes' cells (`runSingles`, `runMultiples`, `runOrdereds`, `runFields`).
 *
 * @param delivery - The Delivery level.
 * @returns The stratum, over the call's `sittings` and those parameters.
 */
const settledOf = (delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const ended = endedSittingOf(delivery);
  const runHeading = { stage: f.TestEnd.fields.stage } as const;
  const { variable } = f.SnapshotSingle.fields;
  const cell = f.SnapshotSingle.fields.value;
  const runHeadings = {
    fields: { field: f.TestOutcomeRecord.fields.field, value: cell, variable },
    multiples: { count: f.TestOutcomeMultiple.fields.count, value: cell, variable },
    ordereds: { place: f.TestOutcomeOrdered.fields.place, value: cell, variable },
    singles: { value: cell, variable },
  } as const;

  /**
   * Each of the call's ended sittings the grade ran the test's outcome processing for.
   */
  const runSitting = g.query(delivery).rule((r) => {
    const endedAt = ended.bind({ sittings: r.relation("sittings", sittingHeading) });
    const run = r.relation("run", runHeading);
    const { child, stage, at } = g.v(endedAt, "runSitting");

    return r.match(endedAt, { at, child, stage }).match(run, { stage }).find({ child, stage });
  });
  const runIn = (r: g.Rule<DeliveryLevel>) =>
    runSitting.bind({
      run: r.relation("run", runHeading),
      sittings: r.relation("sittings", sittingHeading),
    });

  const settled = g.ChangeSet.empty(delivery)
    .insert(
      f.TestOutcomeRun,
      g.query(delivery).rule((r) => {
        const sitting = runIn(r);
        const { child, stage } = g.v(sitting, "run");

        return r.match(sitting, { child, stage }).find({ child, stage });
      }),
    )
    .insert(
      f.TestOutcomeSingle,
      g.query(delivery).rule((r) => {
        const sitting = runIn(r);
        const values = r.relation("runSingles", runHeadings.singles);
        const { child, stage } = g.v(sitting, "singleRun");
        const { value, variable: name } = g.v(values, "runSingle");

        return r
          .match(sitting, { child, stage })
          .match(values, { value, variable: name })
          .find({ child, stage, value, variable: name });
      }),
    )
    .insert(
      f.TestOutcomeMultiple,
      g.query(delivery).rule((r) => {
        const sitting = runIn(r);
        const values = r.relation("runMultiples", runHeadings.multiples);
        const { child, stage } = g.v(sitting, "multipleRun");
        const { count, value, variable: name } = g.v(values, "runMultiple");

        return r
          .match(sitting, { child, stage })
          .match(values, { count, value, variable: name })
          .find({ child, count, stage, value, variable: name });
      }),
    )
    .insert(
      f.TestOutcomeOrdered,
      g.query(delivery).rule((r) => {
        const sitting = runIn(r);
        const values = r.relation("runOrdereds", runHeadings.ordereds);
        const { child, stage } = g.v(sitting, "orderedRun");
        const { place, value, variable: name } = g.v(values, "runOrdered");

        return r
          .match(sitting, { child, stage })
          .match(values, { place, value, variable: name })
          .find({ child, place, stage, value, variable: name });
      }),
    )
    .insert(
      f.TestOutcomeRecord,
      g.query(delivery).rule((r) => {
        const sitting = runIn(r);
        const values = r.relation("runFields", runHeadings.fields);
        const { child, stage } = g.v(sitting, "fieldRun");
        const { field, value, variable: name } = g.v(values, "runField");

        return r
          .match(sitting, { child, stage })
          .match(values, { field, value, variable: name })
          .find({ child, field, stage, value, variable: name });
      }),
    );

  return settled;
};

/**
 * A sitting's submit, graded, over a Delivery level.
 *
 * @param delivery - The Delivery level.
 * @returns The write, over the call's `sittings` and the grade's relation parameters:
 *   `submittedSaves` (a member graded on a save, by item document, with the save's instant in
 *   microseconds, the one the grade read: the write names that save, so a later one is refused,
 *   "Graded its latest save"), `submittedDefaults` (a member graded on its defaults), `processed`
 *   (a member whose attempt's processing is done, with its completion status), `demands` (a
 *   recorded operator an attempt waits on, by its place) and `run` (one row where the grade is done
 *   and the test's outcome processing ran).
 */
export const submitGradedOf = (delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const { endTest } = sittingProgramsOf(delivery);
  const { closing } = closeReadsOf(delivery);
  const ended = endedSittingOf(delivery);

  const savedHeading = { path: f.ResponseSnapshot.fields.path, saved: g.int8 } as const;
  const defaultedHeading = { path: f.ResponseSnapshot.fields.path } as const;
  /**
   * Each member the end of one of the call's sittings submits that the grade graded on its save,
   * with that save's instant.
   */
  const submittedSave = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const graded = r.relation("submittedSaves", savedHeading);
    const closingAt = closing.bind({ sittings });
    const { child, stage, package: pkg, path } = g.v(closingAt, "savedMember");
    const { saved: read } = g.v(graded, "gradedSave");
    const { at: saved } = g.v(f.ResponseSnapshot, "submittedSave");

    return r
      .match(closingAt, { child, package: pkg, path, stage })
      .match(graded, { path, saved: read })
      .match(f.ResponseSnapshot, { at: saved, child, kind: "save", package: pkg, path, stage })
      .where(r.eq(g.Type.base(saved), read))
      .find({ child, package: pkg, path, saved, stage });
  });

  /**
   * Each member the end of one of the call's sittings submits that the grade graded on its
   * defaults.
   */
  const submittedDefault = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const graded = r.relation("submittedDefaults", defaultedHeading);
    const closingAt = closing.bind({ sittings });
    const { child, stage, package: pkg, path } = g.v(closingAt, "defaultedMember");

    return r
      .match(closingAt, { child, package: pkg, path, stage })
      .match(graded, { path })
      .find({ child, package: pkg, path, stage });
  });

  /**
   * Each member the grade graded, on its save or its defaults: the attempts the end writes.
   */
  const submitted = g
    .query(delivery)
    .rule((r) => {
      const saved = submittedSave.bind({
        sittings: r.relation("sittings", sittingHeading),
        submittedSaves: r.relation("submittedSaves", savedHeading),
      });
      const { child, stage, package: pkg, path, saved: at } = g.v(saved, "submittedOnSave");

      return r
        .match(saved, { child, package: pkg, path, saved: at, stage })
        .find({ child, package: pkg, path, stage });
    })
    .rule((r) => {
      const defaulted = submittedDefault.bind({
        sittings: r.relation("sittings", sittingHeading),
        submittedDefaults: r.relation("submittedDefaults", defaultedHeading),
      });
      const { child, stage, package: pkg, path } = g.v(defaulted, "submittedOnDefaults");

      return r.match(defaulted, { child, package: pkg, path, stage }).find({
        child,
        package: pkg,
        path,
        stage,
      });
    });

  const endDurationHeading = {
    micros: f.EndDuration.fields.micros,
    path: f.EndDuration.fields.path,
  } as const;
  const endPendingHeading = { at: g.int8, path: f.EndPending.fields.path } as const;
  const endReadHeading = {
    inputDigest: f.EndRead.fields.inputDigest,
    readAt: f.EndRead.fields.readAt,
  } as const;

  const attempts = g.ChangeSet.empty(delivery)
    .insert(
      f.EndPending,
      g.query(delivery).rule((r) => {
        const endedAt = ended.bind({ sittings: r.relation("sittings", sittingHeading) });
        const pending = r.relation("endPending", endPendingHeading);
        const { child, stage } = g.v(endedAt, "pendingSitting");
        const { at: read, path: item } = g.v(pending, "endPending");
        const { at, package: pkg } = g.v(f.ApplicationDemand, "pendingDemand");

        return r
          .match(endedAt, { child, stage })
          .match(pending, { at: read, path: item })
          .match(f.ApplicationDemand, { at, child, package: pkg, path: item, stage })
          .where(r.eq(g.Type.base(at), read))
          .find({ at, child, package: pkg, path: item, stage });
      }),
    )
    .insert(
      f.EndRead,
      g.query(delivery).rule((r) => {
        const endedAt = ended.bind({ sittings: r.relation("sittings", sittingHeading) });
        const read = r.relation("endRead", endReadHeading);
        const { child, stage, at } = g.v(endedAt, "readSitting");
        const { inputDigest, readAt } = g.v(read, "endRead");

        return r
          .match(endedAt, { at, child, stage })
          .match(read, { inputDigest, readAt })
          .find({ child, inputDigest, readAt, stage });
      }),
    )
    .insert(
      f.ResponseSnapshot,
      g.query(delivery).rule((r) => {
        const member = submitted.bind({
          sittings: r.relation("sittings", sittingHeading),
          submittedDefaults: r.relation("submittedDefaults", defaultedHeading),
          submittedSaves: r.relation("submittedSaves", savedHeading),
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
        const saved = submittedSave.bind({
          sittings: r.relation("sittings", sittingHeading),
          submittedSaves: r.relation("submittedSaves", savedHeading),
        });
        const { child, stage, package: pkg, path, saved: at } = g.v(saved, "submittedSave");

        return r
          .match(saved, { child, package: pkg, path, saved: at, stage })
          .find({ child, package: pkg, path, saved: at, stage });
      }),
    )
    .insert(
      f.DefaultSubmission,
      g.query(delivery).rule((r) => {
        const defaulted = submittedDefault.bind({
          sittings: r.relation("sittings", sittingHeading),
          submittedDefaults: r.relation("submittedDefaults", defaultedHeading),
        });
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
        const endedAt = ended.bind({ sittings: r.relation("sittings", sittingHeading) });
        const durations = r.relation("endDurations", endDurationHeading);
        const { child, stage, at } = g.v(endedAt, "durationSitting");
        const { package: pkg } = g.v(f.TestSession, "durationTest");
        const { micros, path: item } = g.v(durations, "endDuration");

        return r
          .match(endedAt, { at, child, stage })
          .match(f.TestSession, { child, package: pkg, stage })
          .match(durations, { micros, path: item })
          .find({ child, micros, package: pkg, path: item, stage });
      }),
    );

  return g.ChangeSet.sequence(
    g.ChangeSet.sequence(
      g.ChangeSet.sequence(g.ChangeSet.sequence(endTest, attempts), gradesOf(delivery).grades),
      settledOf(delivery),
    ),
    finalOf(delivery),
  );
};

/**
 * An answer or a skip in an individual part, graded, over a Delivery level: the attempt, its values
 * and the move (`#ledger/sitting-programs.ts` answerAttempt and snapshotValues, over the call's
 * `sittings`, `item`, `given`, `next` and the value lists, the responses the grade graded, a
 * response the values in force hide holding none), a skip's default submission, and the grade of
 * the attempt one stratum after it ({@link gradesOf}). The grade admitted the answer: a refused one
 * is never written.
 *
 * @param delivery - The Delivery level.
 * @returns The write, over those parameters, `submittedDefaults` (the session's item document, one
 *   row where the grade graded its defaults, a skip) and the grade's.
 */
export const answerGradedOf = (delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const { answerAttempt, responseTarget, snapshotValues } = sittingProgramsOf(delivery);

  const answer = g.ChangeSet.union(answerAttempt, snapshotValues).insert(
    f.DefaultSubmission,
    g.query(delivery).rule((r) => {
      const response = responseTarget.bind({
        item: r.param("item", f.Named.fields.identifier),
        sittings: r.relation("sittings", sittingHeading),
      });
      const defaulted = r.relation("submittedDefaults", { path: f.ResponseSnapshot.fields.path });
      const { child, package: pkg, path, stage } = g.v(response, "defaulted");

      return r
        .match(response, { child, package: pkg, path, stage })
        .match(defaulted, { path })
        .find({ child, package: pkg, path, stage });
    }),
  );

  return g.ChangeSet.sequence(answer, gradesOf(delivery).grades);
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

  return g.ChangeSet.sequence(
    g.ChangeSet.sequence(
      g.ChangeSet.sequence(record, gradesOf(delivery).completed),
      settledOf(delivery),
    ),
    finalOf(delivery),
  );
};
