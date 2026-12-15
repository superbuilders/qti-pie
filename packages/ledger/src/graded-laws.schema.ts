import * as gSchema from "@bjornpagen/grizzle/schema";
import { named } from "#ledger/laws.schema.ts"
import type { Declaration } from "@qti-pie/qti/level.schema.ts"

import type { itemSessionsOf } from "#ledger/item-sessions.schema.ts"
import type { AnyLearnerBinding } from "#ledger/ledger.schema.ts";

/**
 * The Sessions level of the installation whose root is `Root`: the ledger's stored relations with
 * its derived item sessions (`#ledger/item-sessions.ts`).
 *
 * MERGE: lane LV exports `SessionsLevel` beside itemSessionsOf; import it from there and drop this.
 */
type SessionsLevel<Root extends string, Learner extends AnyLearnerBinding> = ReturnType<typeof itemSessionsOf<Root, Learner>>

/**
 * The grading laws over the Sessions level.
 *
 * @param ledger - The Sessions level.
 * @returns The derived relations the laws read, the laws, and every query built here (`declarations`).
 */
export const gradedLawsOf = <const Root extends string, const Learner extends AnyLearnerBinding>(ledger: SessionsLevel<Root, Learner>) => {
  const {
    ApplicationDemand,
    GradedFirst,
    GradedOn,
    ProcessedAttempt,
    ResponseSnapshot,
    SavedFirst,
    SavedOn,
    SubmittedSave,
  } = ledger.relations;

  /**
   * Each save naming no admission: none where every save was admitted.
   */
  const UnadmittedSave = gSchema.derivedRelation(
    "UnadmittedSave",
    (r) => {
      const { child, stage, package: pkg, path, at } = r.vars({ unadmitted: ResponseSnapshot }).unadmitted;

      return r
        .atom(ResponseSnapshot, { at, child, kind: "save", package: pkg, path, stage })
        .select(
          gSchema.and(r.antijoin(SavedOn, { at, child, package: pkg, path, stage }),
          r.antijoin(SavedFirst, { at, child, package: pkg, path, stage })),
        )
        .project({
          admitted: gSchema.bool.of(false),
          at,
          child,
          package: pkg,
          path,
          stage,
        });
    },
  );

  /** The rules of MovedUnderSave, one per arm of its union. */
const MovedUnderSaveRules = gSchema
      .query("MovedUnderSaveRules", ledger.layer)
      .rule((r) => {
        const { child, stage, package: pkg, path, at, prior } = r.vars({ savedOn: SavedOn }).savedOn;
        const { at: between } = r.vars({ attemptBetween: ResponseSnapshot }).attemptBetween;

        return r
          .atom(SavedOn, { at, child, package: pkg, path, prior, stage })
          .atom(ResponseSnapshot, {
            at: between,
            child,
            kind: "attempt",
            package: pkg,
            path,
            stage,
          })
          .select(gSchema.and(gSchema.gt(between, prior), gSchema.lt(between, at)))
          .project({ at, between, child, package: pkg, path, stage });
      })
      .rule((r) => {
        const { child, stage, package: pkg, path, at } = r.vars({ savedFirst: SavedFirst }).savedFirst;
        const { at: between } = r.vars({ attemptBefore: ResponseSnapshot }).attemptBefore;

        return r
          .atom(SavedFirst, { at, child, package: pkg, path, stage })
          .atom(ResponseSnapshot, {
            at: between,
            child,
            kind: "attempt",
            package: pkg,
            path,
            stage,
          })
          .select(gSchema.lt(between, at))
          .project({ at, between, child, package: pkg, path, stage });
      })

/**
   * Each attempt between a save and the attempt its admission read, or before a save admitted on
   * none: none where every save was admitted on its session's latest attempt.
   */
  const MovedUnderSave = gSchema.derivedRelation("MovedUnderSave", (r) => { const source = MovedUnderSaveRules.bind({}); const { row } = r.vars({ row: source }); return r.atom(source, { at: row.at, between: row.between, child: row.child, package: row.package, path: row.path, stage: row.stage }).project({ at: row.at, between: row.between, child: row.child, package: row.package, path: row.path, stage: row.stage }) });

  /**
   * Each save of an item session later than the save one of its attempts submitted: none where
   * every attempt submitted its session's latest save.
   */
  const LaterSave = gSchema.derivedRelation(
    "LaterSave",
    (r) => {
      const { child, stage, package: pkg, path, at, saved } = r.vars({ submitted: SubmittedSave }).submitted;
      const { at: later } = r.vars({ later: ResponseSnapshot }).later;

      return r
        .atom(SubmittedSave, { at, child, package: pkg, path, saved, stage })
        .atom(ResponseSnapshot, { at: later, child, kind: "save", package: pkg, path, stage })
        .select(gSchema.gt(later, saved))
        .project({ at, child, later, package: pkg, path, saved, stage });
    },
  );

  /**
   * Each attempt neither processed nor waiting on a demand: none where every write of an attempt
   * graded it.
   */
  const UngradedAttempt = gSchema.derivedRelation(
    "UngradedAttempt",
    (r) => {
      const { child, stage, package: pkg, path, at } = r.vars({ ungraded: ResponseSnapshot }).ungraded;

      return r
        .atom(ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
        .select(
          gSchema.and(r.antijoin(ProcessedAttempt, { at, child, package: pkg, path, stage }),
          r.antijoin(ApplicationDemand, { at, child, package: pkg, path, stage })),
        )
        .project({
          at,
          child,
          graded: gSchema.bool.of(false),
          package: pkg,
          path,
          stage,
        });
    },
  );

  /** The rules of SkippedPredecessor, one per arm of its union. */
const SkippedPredecessorRules = gSchema
      .query("SkippedPredecessorRules", ledger.layer)
      .rule((r) => {
        const { child, stage, package: pkg, path, at, prior } = r.vars({ gradedOn: GradedOn }).gradedOn;
        const { at: between } = r.vars({ between: ProcessedAttempt }).between;

        return r
          .atom(GradedOn, { at, child, package: pkg, path, prior, stage })
          .atom(ProcessedAttempt, { at: between, child, package: pkg, path, stage })
          .select(gSchema.and(gSchema.gt(between, prior), gSchema.lt(between, at)))
          .project({ at, between, child, package: pkg, path, stage });
      })
      .rule((r) => {
        const { child, stage, package: pkg, path, at } = r.vars({ gradedFirst: GradedFirst }).gradedFirst;
        const { at: between } = r.vars({ before: ProcessedAttempt }).before;

        return r
          .atom(GradedFirst, { at, child, package: pkg, path, stage })
          .atom(ProcessedAttempt, { at: between, child, package: pkg, path, stage })
          .select(gSchema.lt(between, at))
          .project({ at, between, child, package: pkg, path, stage });
      })

/**
   * Each processed attempt between a graded attempt and the predecessor its grade followed, or
   * before an attempt graded on none: none where every grade followed its session's latest.
   */
  const SkippedPredecessor = gSchema.derivedRelation("SkippedPredecessor", (r) => { const source = SkippedPredecessorRules.bind({}); const { row } = r.vars({ row: source }); return r.atom(source, { at: row.at, between: row.between, child: row.child, package: row.package, path: row.path, stage: row.stage }).project({ at: row.at, between: row.between, child: row.child, package: row.package, path: row.path, stage: row.stage }) });

  /**
   * Each attempt waiting on a demand with an earlier one of its item session waiting too: none
   * where a session holds at most one pending attempt, since no grade follows a pending
   * predecessor.
   */
  const PendingTwice = gSchema.derivedRelation(
    "PendingTwice",
    (r) => {
      const { child, stage, package: pkg, path, at } = r.vars({ laterPending: ApplicationDemand }).laterPending;
      const { at: earlier } = r.vars({ earlierPending: ApplicationDemand }).earlierPending;

      return r
        .atom(ApplicationDemand, { at, child, package: pkg, path, stage })
        .atom(ApplicationDemand, { at: earlier, child, package: pkg, path, stage })
        .select(
          gSchema.and(gSchema.lt(earlier, at),
          r.antijoin(ProcessedAttempt, { at, child, package: pkg, path, stage }),
          r.antijoin(ProcessedAttempt, { at: earlier, child, package: pkg, path, stage })),
        )
        .project({ at, child, earlier, package: pkg, path, stage });
    },
  );

  /** Every query built here, for the level to carry up to the module that exports it (descOf reaches none other). */
  const declarations: ReadonlyArray<Declaration> = [MovedUnderSaveRules, SkippedPredecessorRules];

  return {
    declarations,
    laws: [
      named(
        "Graded its latest save",
        gSchema.tupleConstraint("Graded_latest_save", gSchema.hidden, LaterSave, (l) => gSchema.le(l.later, l.saved)),
      ),
      named(
        "Graded with its attempt",
        gSchema.tupleConstraint("Graded_with_attempt", gSchema.hidden, UngradedAttempt, (u) => u.graded),
      ),
      named(
        "One pending attempt a session",
        gSchema.tupleConstraint("One_pending_attempt", gSchema.hidden, PendingTwice, (p) => gSchema.ge(p.earlier, p.at)),
      ),
      named(
        "Graded on its predecessor",
        gSchema.tupleConstraint("Graded_on_predecessor", gSchema.hidden, SkippedPredecessor, (s) => gSchema.ge(s.between, s.at)),
      ),
      named(
        "Saved with its admission",
        gSchema.tupleConstraint("Saved_with_admission", gSchema.hidden, UnadmittedSave, (u) => u.admitted),
      ),
      named(
        "Saved on its session's latest attempt",
        gSchema.tupleConstraint("Saved_on_latest_attempt", gSchema.hidden, MovedUnderSave, (m) => gSchema.ge(m.between, m.at)),
      ),
    ],
    relations: [
      LaterSave,
      UngradedAttempt,
      SkippedPredecessor,
      PendingTwice,
      UnadmittedSave,
      MovedUnderSave,
    ],
  } as const;
};
