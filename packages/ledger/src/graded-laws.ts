/**
 * The laws a TypeScript grade's write is held to (G5 §3): the database cannot see that the pure
 * evaluator ran, so each law states what the grade assumed of the state it read and refuses the
 * write where the state moved (Bjorn's ruling: submit atomicity is HARD, read → pure grade → one
 * write).
 *
 * - **Graded its latest save** (L1): the save an attempt submitted (`SubmittedSave`) is its item
 *   session's latest. A save that committed between the grade's read and its write is later, so the
 *   write is refused, and the shell reads and grades again; no save can follow the end, which
 *   "Inside a candidate session" holds, so a second refusal is a bug.
 * - **Graded with its attempt** (L2): every attempt is processed or waits on a recorded operator's
 *   demand, in the write that records it (an answer's, a skip's, a sitting's end), so a grade that
 *   missed a member cannot leave its attempt ungraded: its write is refused instead.
 * - **Graded on its predecessor** (L4): an attempt's grade followed its item session's latest
 *   processed attempt when it was graded: no processed attempt lies between the one it followed
 *   (`GradedOn`) and it, and none precedes an attempt graded on none (`GradedFirst`). Two answers
 *   graded on one predecessor are one too many, so the second's write is refused and the shell
 *   grades it again on the first.
 * - **One pending attempt a session**: an item session holds at most one attempt waiting on a demand,
 *   so an answer to a session whose attempt pends is refused: no grade follows a pending
 *   predecessor.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import type { LedgerLevel } from "#ledger/delivery.ts";
import { named } from "#ledger/laws.ts";

/**
 * The grading laws over the Sessions level.
 *
 * @param ledger - The Sessions level.
 * @returns The derived relations the laws read and the laws.
 */
export const gradedLawsOf = (ledger: LedgerLevel) => {
  const {
    ApplicationDemand,
    GradedFirst,
    GradedOn,
    ProcessedAttempt,
    ResponseSnapshot,
    SubmittedSave,
  } = ledger.relations;

  /**
   * Each save of an item session later than the save one of its attempts submitted: none where
   * every attempt submitted its session's latest save.
   */
  const LaterSave = g.derived(
    "LaterSave",
    g.query(ledger).rule((r) => {
      const { child, stage, package: pkg, path, at, saved } = g.v(SubmittedSave, "submitted");
      const { at: later } = g.v(ResponseSnapshot, "later");

      return r
        .match(SubmittedSave, { at, child, package: pkg, path, saved, stage })
        .match(ResponseSnapshot, { at: later, child, kind: "save", package: pkg, path, stage })
        .where(r.gt(later, saved))
        .find({ at, child, later, package: pkg, path, saved, stage });
    }),
  );

  /**
   * Each attempt neither processed nor waiting on a demand: none where every write of an attempt
   * graded it.
   */
  const UngradedAttempt = g.derived(
    "UngradedAttempt",
    g.query(ledger).rule((r) => {
      const { child, stage, package: pkg, path, at } = g.v(ResponseSnapshot, "ungraded");

      return r
        .match(ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
        .where(
          r.not(ProcessedAttempt, { at, child, package: pkg, path, stage }),
          r.not(ApplicationDemand, { at, child, package: pkg, path, stage }),
        )
        .find({
          at,
          child,
          graded: g.Type.literal(g.pg.boolean, false),
          package: pkg,
          path,
          stage,
        });
    }),
  );

  /**
   * Each processed attempt between a graded attempt and the predecessor its grade followed, or
   * before an attempt graded on none: none where every grade followed its session's latest.
   */
  const SkippedPredecessor = g.derived(
    "SkippedPredecessor",
    g
      .query(ledger)
      .rule((r) => {
        const { child, stage, package: pkg, path, at, prior } = g.v(GradedOn, "gradedOn");
        const { at: between } = g.v(ProcessedAttempt, "between");

        return r
          .match(GradedOn, { at, child, package: pkg, path, prior, stage })
          .match(ProcessedAttempt, { at: between, child, package: pkg, path, stage })
          .where(r.gt(between, prior), r.lt(between, at))
          .find({ at, between, child, package: pkg, path, stage });
      })
      .rule((r) => {
        const { child, stage, package: pkg, path, at } = g.v(GradedFirst, "gradedFirst");
        const { at: between } = g.v(ProcessedAttempt, "before");

        return r
          .match(GradedFirst, { at, child, package: pkg, path, stage })
          .match(ProcessedAttempt, { at: between, child, package: pkg, path, stage })
          .where(r.lt(between, at))
          .find({ at, between, child, package: pkg, path, stage });
      }),
  );

  /**
   * Each attempt waiting on a demand with an earlier one of its item session waiting too: none
   * where a session holds at most one pending attempt, since no grade follows a pending
   * predecessor.
   */
  const PendingTwice = g.derived(
    "PendingTwice",
    g.query(ledger).rule((r) => {
      const { child, stage, package: pkg, path, at } = g.v(ApplicationDemand, "laterPending");
      const { at: earlier } = g.v(ApplicationDemand, "earlierPending");

      return r
        .match(ApplicationDemand, { at, child, package: pkg, path, stage })
        .match(ApplicationDemand, { at: earlier, child, package: pkg, path, stage })
        .where(
          r.lt(earlier, at),
          r.not(ProcessedAttempt, { at, child, package: pkg, path, stage }),
          r.not(ProcessedAttempt, { at: earlier, child, package: pkg, path, stage }),
        )
        .find({ at, child, earlier, package: pkg, path, stage });
    }),
  );

  return {
    laws: [
      named(
        "Graded its latest save",
        g.check("Graded_latest_save", LaterSave, (l) => l.le(l.later, l.saved)),
      ),
      named(
        "Graded with its attempt",
        g.check("Graded_with_attempt", UngradedAttempt, (u) => u.eq(u.graded, true)),
      ),
      named(
        "One pending attempt a session",
        g.check("One_pending_attempt", PendingTwice, (p) => p.ge(p.earlier, p.at)),
      ),
      named(
        "Graded on its predecessor",
        g.check("Graded_on_predecessor", SkippedPredecessor, (s) => s.ge(s.between, s.at)),
      ),
    ],
    relations: [LaterSave, UngradedAttempt, SkippedPredecessor, PendingTwice],
  } as const;
};
