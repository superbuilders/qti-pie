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
 * - **Graded with its end** (L2): every attempt of an ended sitting is processed or waits on a
 *   recorded operator's demand, so a grade that missed a member cannot leave its attempt ungraded:
 *   its write is refused instead.
 * - **Graded on its predecessor** (L4): an attempt's grade followed its item session's latest
 *   processed attempt when it was graded: no processed attempt lies between the one it followed
 *   (`GradedOn`) and it, and none precedes an attempt graded on none (`GradedFirst`). Two answers
 *   graded on one predecessor are one too many, so the second's write is refused and the shell
 *   grades it again on the first.
 *
 * @module
 */
import { check, derived, pg, query, Type, v } from "@bjornpagen/grizzle";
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
    Attempt,
    GradedFirst,
    GradedOn,
    ProcessedAttempt,
    Save,
    SubmittedSave,
    TestEnd,
  } = ledger.relations;

  /**
   * Each save of an item session later than the save one of its attempts submitted: none where
   * every attempt submitted its session's latest save.
   */
  const LaterSave = derived(
    "LaterSave",
    query(ledger).rule((r) => {
      const { child, stage, package: pkg, path, at, saved } = v(SubmittedSave, "submitted");
      const { at: later } = v(Save, "later");

      return r
        .match(SubmittedSave, { at, child, package: pkg, path, saved, stage })
        .match(Save, { at: later, child, package: pkg, path, stage })
        .where(r.gt(later, saved))
        .find({ at, child, later, package: pkg, path, saved, stage });
    }),
  );

  /**
   * Each attempt of an ended sitting neither processed nor waiting on a demand: none where every
   * attempt the end wrote was graded with it.
   */
  const UngradedAttempt = derived(
    "UngradedAttempt",
    query(ledger).rule((r) => {
      const { child, stage, package: pkg, path, at } = v(Attempt, "ungraded");

      return r
        .match(Attempt, { at, child, package: pkg, path, stage })
        .match(TestEnd, { child, stage })
        .where(
          r.not(ProcessedAttempt, { at, child, package: pkg, path, stage }),
          r.not(ApplicationDemand, { at, child, package: pkg, path, stage }),
        )
        .find({ at, child, graded: Type.literal(pg.boolean, false), package: pkg, path, stage });
    }),
  );

  /**
   * Each processed attempt between a graded attempt and the predecessor its grade followed, or
   * before an attempt graded on none: none where every grade followed its session's latest.
   */
  const SkippedPredecessor = derived(
    "SkippedPredecessor",
    query(ledger)
      .rule((r) => {
        const { child, stage, package: pkg, path, at, prior } = v(GradedOn, "gradedOn");
        const { at: between } = v(ProcessedAttempt, "between");

        return r
          .match(GradedOn, { at, child, package: pkg, path, prior, stage })
          .match(ProcessedAttempt, { at: between, child, package: pkg, path, stage })
          .where(r.gt(between, prior), r.lt(between, at))
          .find({ at, between, child, package: pkg, path, stage });
      })
      .rule((r) => {
        const { child, stage, package: pkg, path, at } = v(GradedFirst, "gradedFirst");
        const { at: between } = v(ProcessedAttempt, "before");

        return r
          .match(GradedFirst, { at, child, package: pkg, path, stage })
          .match(ProcessedAttempt, { at: between, child, package: pkg, path, stage })
          .where(r.lt(between, at))
          .find({ at, between, child, package: pkg, path, stage });
      }),
  );

  return {
    laws: [
      named(
        "Graded its latest save",
        check("Graded_latest_save", LaterSave, (l) => l.le(l.later, l.saved)),
      ),
      named(
        "Graded with its end",
        check("Graded_with_end", UngradedAttempt, (u) => u.eq(u.graded, true)),
      ),
      named(
        "Graded on its predecessor",
        check("Graded_on_predecessor", SkippedPredecessor, (s) => s.ge(s.between, s.at)),
      ),
    ],
    relations: [LaterSave, UngradedAttempt, SkippedPredecessor],
  } as const;
};
