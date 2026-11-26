/**
 * The graded writes (G5 §3, step 3): what a TypeScript grade's result writes, in one statement, its
 * rows carried as relation parameters, which only the ledger's `…ParamsOf` builds from a `Graded`
 * result, so no other value reaches them. The database stamps every instant, so a grade's rows join
 * the attempts an earlier stratum of the same write inserted, by their item session.
 *
 * - {@link submitGradedOf}: a sitting's submit: its end; an attempt for each member the end submits
 *   (the close rule, `#ledger/sitting-queries.ts` closeReadsOf), naming the save it submitted
 *   (`SubmittedSave`, X9) or submitting its defaults (`DefaultSubmission`), its values never
 *   copied; each attempt's processing (`ProcessedAttempt`) or the demands it waits on; and, where
 *   nothing is pending, the test's outcome run and the sitting turning final.
 *
 * An attempt is written only for a member the close rule submits and the grade graded, so the grade
 * can neither add nor drop a member ("Submitted together", "Graded with its end"); its save is the
 * one the grade read ("Graded its latest save").
 *
 * @module
 */
import { ChangeSet, pg, query, Type, v } from "@bjornpagen/grizzle";
import { SnapshotKind } from "#ledger/ledger.ts";
import { sittingProgramsOf } from "#ledger/sitting-programs.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";
import { closeReadsOf, endedSittingOf, sittingHeading } from "#ledger/sitting-queries.ts";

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

  const savedHeading = { path: f.Save.fields.path, saved: pg.bigint } as const;
  const defaultedHeading = { path: f.Attempt.fields.path } as const;
  const processedHeading = {
    completionStatus: f.ProcessedAttempt.fields.completionStatus,
    path: f.ProcessedAttempt.fields.path,
  } as const;
  const demandHeading = {
    operator: f.ApplicationDemand.fields.operator,
    path: f.ApplicationDemand.fields.path,
  } as const;
  const runHeading = { stage: f.TestEnd.fields.stage } as const;

  /**
   * Each member the end of one of the call's sittings submits that the grade graded on its save,
   * with that save's instant.
   */
  const submittedSave = query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const graded = r.relation("submittedSaves", savedHeading);
    const closingAt = closing.bind({ sittings });
    const { child, stage, package: pkg, path } = v(closingAt, "savedMember");
    const { saved: read } = v(graded, "gradedSave");
    const { at: saved } = v(f.Save, "submittedSave");

    return r
      .match(closingAt, { child, package: pkg, path, stage })
      .match(graded, { path, saved: read })
      .match(f.Save, { at: saved, child, package: pkg, path, stage })
      .where(r.eq(Type.base(saved), read))
      .find({ child, package: pkg, path, saved, stage });
  });

  /**
   * Each member the end of one of the call's sittings submits that the grade graded on its
   * defaults.
   */
  const submittedDefault = query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const graded = r.relation("submittedDefaults", defaultedHeading);
    const closingAt = closing.bind({ sittings });
    const { child, stage, package: pkg, path } = v(closingAt, "defaultedMember");

    return r
      .match(closingAt, { child, package: pkg, path, stage })
      .match(graded, { path })
      .find({ child, package: pkg, path, stage });
  });

  /**
   * Each member the grade graded, on its save or its defaults: the attempts the end writes.
   */
  const submitted = query(delivery)
    .rule((r) => {
      const saved = submittedSave.bind({
        sittings: r.relation("sittings", sittingHeading),
        submittedSaves: r.relation("submittedSaves", savedHeading),
      });
      const { child, stage, package: pkg, path, saved: at } = v(saved, "submittedOnSave");

      return r
        .match(saved, { child, package: pkg, path, saved: at, stage })
        .find({ child, package: pkg, path, stage });
    })
    .rule((r) => {
      const defaulted = submittedDefault.bind({
        sittings: r.relation("sittings", sittingHeading),
        submittedDefaults: r.relation("submittedDefaults", defaultedHeading),
      });
      const { child, stage, package: pkg, path } = v(defaulted, "submittedOnDefaults");

      return r.match(defaulted, { child, package: pkg, path, stage }).find({
        child,
        package: pkg,
        path,
        stage,
      });
    });

  const attempts = ChangeSet.empty(delivery)
    .insert(
      f.ResponseSnapshot,
      query(delivery).rule((r) => {
        const member = submitted.bind({
          sittings: r.relation("sittings", sittingHeading),
          submittedDefaults: r.relation("submittedDefaults", defaultedHeading),
          submittedSaves: r.relation("submittedSaves", savedHeading),
        });
        const { child, stage, package: pkg, path } = v(member, "attemptSnapshot");

        return r
          .match(member, { child, package: pkg, path, stage })
          .find({ child, kind: SnapshotKind.handle("attempt"), package: pkg, path, stage });
      }),
    )
    .insert(
      f.Attempt,
      query(delivery).rule((r) => {
        const member = submitted.bind({
          sittings: r.relation("sittings", sittingHeading),
          submittedDefaults: r.relation("submittedDefaults", defaultedHeading),
          submittedSaves: r.relation("submittedSaves", savedHeading),
        });
        const { child, stage, package: pkg, path } = v(member, "attempt");

        return r.match(member, { child, package: pkg, path, stage }).find({
          child,
          package: pkg,
          path,
          stage,
        });
      }),
    )
    .insert(
      f.SubmittedSave,
      query(delivery).rule((r) => {
        const saved = submittedSave.bind({
          sittings: r.relation("sittings", sittingHeading),
          submittedSaves: r.relation("submittedSaves", savedHeading),
        });
        const { child, stage, package: pkg, path, saved: at } = v(saved, "submittedSave");

        return r
          .match(saved, { child, package: pkg, path, saved: at, stage })
          .find({ child, package: pkg, path, saved: at, stage });
      }),
    )
    .insert(
      f.DefaultSubmission,
      query(delivery).rule((r) => {
        const defaulted = submittedDefault.bind({
          sittings: r.relation("sittings", sittingHeading),
          submittedDefaults: r.relation("submittedDefaults", defaultedHeading),
        });
        const { child, stage, package: pkg, path } = v(defaulted, "defaultSubmission");

        return r.match(defaulted, { child, package: pkg, path, stage }).find({
          child,
          package: pkg,
          path,
          stage,
        });
      }),
    );

  /**
   * Each attempt the end of one of the call's sittings wrote, by its item session: the one at the
   * end's instant, which the end's attempts share.
   */
  const endAttempt = query(delivery).rule((r) => {
    const endedAt = ended.bind({ sittings: r.relation("sittings", sittingHeading) });
    const { child, stage, at } = v(endedAt, "endedSitting");
    const { package: pkg, path } = v(f.Attempt, "endAttempt");

    return r
      .match(endedAt, { at, child, stage })
      .match(f.Attempt, { at, child, package: pkg, path, stage })
      .find({ at, child, package: pkg, path, stage });
  });

  const grades = ChangeSet.empty(delivery)
    .insert(
      f.ProcessedAttempt,
      query(delivery).rule((r) => {
        const attempt = endAttempt.bind({ sittings: r.relation("sittings", sittingHeading) });
        const processed = r.relation("processed", processedHeading);
        const { at, child, stage, package: pkg, path } = v(attempt, "processedAttempt");
        const { completionStatus } = v(processed, "processedStatus");

        return r
          .match(attempt, { at, child, package: pkg, path, stage })
          .match(processed, { completionStatus, path })
          .find({ at, child, completionStatus, package: pkg, path, stage });
      }),
    )
    .insert(
      f.ApplicationDemand,
      query(delivery).rule((r) => {
        const attempt = endAttempt.bind({ sittings: r.relation("sittings", sittingHeading) });
        const demands = r.relation("demands", demandHeading);
        const { at, child, stage, package: pkg, path } = v(attempt, "demandedAttempt");
        const { operator } = v(demands, "demand");

        return r
          .match(attempt, { at, child, package: pkg, path, stage })
          .match(demands, { operator, path })
          .find({ at, child, operator, package: pkg, path, stage });
      }),
    );

  const settled = ChangeSet.empty(delivery).insert(
    f.TestOutcomeRun,
    query(delivery).rule((r) => {
      const endedAt = ended.bind({ sittings: r.relation("sittings", sittingHeading) });
      const run = r.relation("run", runHeading);
      const { child, stage, at } = v(endedAt, "runSitting");

      return r.match(endedAt, { at, child, stage }).match(run, { stage }).find({ child, stage });
    }),
  );

  return ChangeSet.sequence(
    ChangeSet.sequence(ChangeSet.sequence(endTest, attempts), grades),
    settled,
  );
};
