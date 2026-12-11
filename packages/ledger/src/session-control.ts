/**
 * The item-session control each item session is delivered under, and whether it takes another
 * attempt, at the Delivery level over the ledger, derived and never stored: the one statement of
 * both every application serves an item session by (edullm's QTI app, metis), so none states a
 * setting of its own or decides what a served item shows (`#ledger/served-item.ts` reads them).
 *
 * - **ItemSessionControl** `(child, package, path, n) → maxAttempts, showFeedback, showSolution,
 *   allowReview`: the session's effective `qti-item-session-control`. A test sitting's member's is
 *   its test's, each setting the nearest scope's that writes it, else QTI's default, the Ledger's
 *   `MemberControl` stored at publication (`#ledger/member-controls.ts`), read by the session's
 *   test and item document; an item stage's is its `StageControl`, which the application's decision
 *   states, since no test's scope holds the item.
 * - **ItemSessionOpen** `(child, package, path, n)`: each session that takes another attempt. An
 *   adaptive item's until its `completionStatus` is completed, "the number of attempts is limited
 *   by the value of the completion-status built-in outcome variable"; any other's under
 *   max-attempts 0, "A value of 0 indicates no limit", and else while the attempts `numAttempts`
 *   counts are fewer than its max-attempts (Table 7.19.1); and none of a member whose part has
 *   ended (`#ledger/part-ends.ts`), since the end of its part is the "expected event, such as the
 *   end of a test" after which no attempt is taken (§4.6), its interactions disabled (§5.79). A
 *   session with no row is closed.
 * - **ItemStageSession** `(child, stage)`: each stage that serves an item session and is no test
 *   sitting, an item stage, which "Item stage control" holds to its `StageControl`.
 * - **SittingStageControl** `(child, stage) → held`: each test sitting with a `StageControl`, `held`
 *   false, which "Sitting control from its test" refuses.
 *
 * Each is derived from facts, never stored by a writer: the take's item sessions, the content's
 * scopes, the stage's control the decision inserts, the attempts and the end. A read of a session's
 * control, its openness, its counted attempts and the attempts it has left is by the session's
 * whole key (child, package, path, n), its own rows, and its control is computed once, as its take
 * inserts the session (the read-committed plan's data rules, 2026-11-23).
 *
 * QTI 3.0.1 information model Table 7.19.1, `max-attempts`: "A value of max-attempts greater than
 * 1, by definition, indicates that any applicable feedback must be shown. … However, once the
 * maximum number of allowed attempts have been used (or for adaptive items, completion-status has
 * been set to completed) whether or not feedback is shown is controlled by the show-feedback
 * constraint."
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import type { deliveryOf, LedgerLevel } from "#ledger/delivery.ts";
import type { LearnerId, SittingKey } from "#ledger/keys.ts";
import type { EntryPath, PackageName } from "@qti-pie/pantry/qti/limits.ts";
import { named } from "#ledger/laws.ts";
import { endedMembersOf } from "#ledger/part-ends.ts";
import { completedSessionsOf, countedAttemptsOf } from "#ledger/session-attempts.ts";

/**
 * The Delivery level's relations of each item session's control over the ledger `ledger`, and
 * their laws, for the level to spread.
 *
 * @param ledger - The ledger level.
 * @returns The derived relations and their laws.
 */
export const sessionControlsOf = (ledger: LedgerLevel) => {
  const { ItemMode, ItemSession, MemberControl, StageControl, TestSession } = ledger.relations;

  /**
   * Each item session of a member whose part has ended (`#ledger/part-ends.ts`): closed from its
   * part's end on, whatever its attempts.
   */
  const endedMembers = endedMembersOf(ledger);

  /**
   * Each item session's control: a member's from its test, an item stage's from its stage.
   */
  const controls = g
    .query(ledger)
    .rule((r) => {
      const { child, package: pkg, path, stage } = g.v(ItemSession, "memberSession");
      const { package: testPackage, path: test } = g.v(TestSession, "memberSitting");
      const { allowReview, maxAttempts, showFeedback, showSolution } = g.v(
        MemberControl,
        "memberControl",
      );

      return r
        .match(ItemSession, { child, package: pkg, path, stage })
        .match(TestSession, { child, package: testPackage, path: test, stage })
        .match(MemberControl, {
          allowReview,
          document: path,
          itemPackage: pkg,
          maxAttempts,
          package: testPackage,
          path: test,
          showFeedback,
          showSolution,
        })
        .find({
          allowReview,
          child,
          maxAttempts,
          package: pkg,
          path,
          showFeedback,
          showSolution,
          stage,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = g.v(ItemSession, "stageSession");
      const { allowReview, maxAttempts, showFeedback, showSolution } = g.v(
        StageControl,
        "stageControl",
      );

      return r
        .match(ItemSession, { child, package: pkg, path, stage })
        .match(StageControl, { allowReview, child, maxAttempts, showFeedback, showSolution, stage })
        .find({
          allowReview,
          child,
          maxAttempts: g.Type.base(maxAttempts),
          package: pkg,
          path,
          showFeedback,
          showSolution,
          stage,
        });
    });

  const ItemSessionControl = g.derived("ItemSessionControl", controls);

  const counted = countedAttemptsOf(ledger);
  const completed = completedSessionsOf(ledger);

  /**
   * Each item session's counted attempts, `numAttempts` after its last, where it has one.
   */
  const counts = g.query(ledger).rule((r) => {
    const { child, package: pkg, path, stage, at } = g.v(counted, "countedAttempt");

    return r
      .match(counted, { at, child, package: pkg, path, stage })
      .find({ child, counted: r.count(), package: pkg, path, stage });
  });

  const ItemSessionOpen = g.derived(
    "ItemSessionOpen",
    g
      .query(ledger)
      .rule((r) => {
        const { child, package: pkg, path, stage } = g.v(ItemSession, "adaptiveSession");

        return r
          .match(ItemSession, { child, package: pkg, path, stage })
          .match(ItemMode, { adaptive: true, package: pkg, path })
          .where(
            r.not(completed, { child, package: pkg, path, stage }),
            r.not(endedMembers, { child, package: pkg, path, stage }),
          )
          .find({ child, package: pkg, path, stage });
      })
      .rule((r) => {
        const { child, package: pkg, path, stage } = g.v(ItemSession, "unlimitedSession");
        const { maxAttempts } = g.v(controls, "noLimit");

        return r
          .match(ItemSession, { child, package: pkg, path, stage })
          .match(controls, { child, maxAttempts, package: pkg, path, stage })
          .where(
            g.Logic.eq(maxAttempts, 0n),
            r.not(ItemMode, { adaptive: true, package: pkg, path }),
            r.not(endedMembers, { child, package: pkg, path, stage }),
          )
          .find({ child, package: pkg, path, stage });
      })
      .rule((r) => {
        const { child, package: pkg, path, stage } = g.v(ItemSession, "untriedSession");

        return r
          .match(ItemSession, { child, package: pkg, path, stage })
          .where(
            r.not(ItemMode, { adaptive: true, package: pkg, path }),
            r.not(counted, { child, package: pkg, path, stage }),
            r.not(endedMembers, { child, package: pkg, path, stage }),
          )
          .find({ child, package: pkg, path, stage });
      })
      .rule((r) => {
        const { child, package: pkg, path, stage } = g.v(ItemSession, "triedSession");
        const { counted: made } = g.v(counts, "tried");
        const { maxAttempts } = g.v(controls, "limit");

        return r
          .match(ItemSession, { child, package: pkg, path, stage })
          .match(counts, { child, counted: made, package: pkg, path, stage })
          .match(controls, { child, maxAttempts, package: pkg, path, stage })
          .where(
            r.not(ItemMode, { adaptive: true, package: pkg, path }),
            r.not(endedMembers, { child, package: pkg, path, stage }),
            g.Logic.lt(g.Type.base(made), maxAttempts),
          )
          .find({ child, package: pkg, path, stage });
      }),
  );

  const ItemStageSession = g.derived(
    "ItemStageSession",
    g.query(ledger).rule((r) => {
      const { child, stage } = g.v(ItemSession, "stageSession");

      return r
        .match(ItemSession, { child, stage })
        .where(r.not(TestSession, { child, stage }))
        .find({ child, stage });
    }),
  );

  const SittingStageControl = g.derived(
    "SittingStageControl",
    g.query(ledger).rule((r) => {
      const { child, stage } = g.v(TestSession, "controlledSitting");

      return r
        .match(TestSession, { child, stage })
        .match(StageControl, { child, stage })
        .find({ child, held: g.Type.literal(g.bool, false), stage });
    }),
  );

  const relations = [
    ItemSessionControl,
    ItemSessionOpen,
    ItemStageSession,
    SittingStageControl,
  ] as const;

  const laws = [
    named(
      "Item stage control",
      g.contained(g.on(ItemStageSession, "child", "stage"), g.on(StageControl, "child", "stage")),
    ),
    named(
      "Sitting control from its test",
      g.check("Sitting_control_from_its_test", SittingStageControl, (c) => c.held),
    ),
  ] as const;

  return { laws, relations } as const;
};

/**
 * The Delivery level, whose relations an item session's read reads.
 */
type DeliveryLevel = ReturnType<typeof deliveryOf>;

/**
 * An item session's key as a parent row carries it: its child, its sitting and its item.
 */
export type SessionKey = Readonly<{
  child: g.TermOf<typeof LearnerId, unknown, g.InputOrigin>;
  package: g.TermOf<typeof PackageName, unknown, g.InputOrigin>;
  path: g.TermOf<typeof EntryPath, unknown, g.InputOrigin>;
  stage: g.TermOf<typeof SittingKey, unknown, g.InputOrigin>;
}>;

/**
 * An item session's key alone, out of a row that carries it.
 *
 * @param key The row.
 * @returns Its child, item and place.
 */
const keyOf = (key: SessionKey) => ({
  child: key.child,
  package: key.package,
  path: key.path,
  stage: key.stage,
});

/**
 * Give an item session's control and its state, as a read to attach under an application's read of
 * one item session, by the session's key its parent row carries (edullm's `servedItem`,
 * `decideStage`'s read-back, `sittingItem` and an answer's read-back; metis's member reads): its
 * `ItemSessionControl`, with its facts in the head, each total: `open`, whether it takes another
 * attempt (`ItemSessionOpen` holds its key, `r.exists`), `attempts`, the attempts `numAttempts`
 * counts, 0 before its first, matched at its key, and `during`, whether it is a member of a
 * simultaneous part of a test sitting whose last part has not ended (`r.exists`); and `left`, the
 * attempts its max-attempts leaves it, one row but under
 * max-attempts 0 and for an adaptive item: an `"array"` of at most one, its two rules disjoint by a
 * negation, which grizzle's evidence proves no option of (docs/grizzle-findings.md, "A union of
 * disjoint rules proves no option"). What
 * `#ledger/served-item.ts`'s `sessionFactsOf` reads; no parameter of the reading statement's.
 *
 * @param delivery The Delivery level.
 * @returns The session's control, an `"array"` attachment of one row.
 */
export const sessionControlOf = (delivery: DeliveryLevel) => {
  const {
    CountedAttempt,
    ItemMode,
    ItemSessionControl,
    ItemSessionOpen,
    SittingEnd,
    SubmissionMode,
    TestMember,
    TestPart,
    TestSession,
  } = delivery.relations;

  /**
   * Whether the session's results wait for its sitting's end: it is a member of a simultaneous part
   * of a test sitting whose last part has not ended (`SittingEnd`), one row exactly then. In
   * simultaneous mode "feedback cannot be seen during the test" (Table 5.159.5); a member of an
   * individual part, whose response processing "may take place during the test ... subject to the
   * item-session-control settings in force", and an item stage's session, which has no test
   * session, have none.
   */
  const duringSessions = g.query(delivery).rule((r) => {
    const { child, package: pkg, path, stage } = g.v(ItemSessionControl, "duringSession");
    const { package: testPackage, path: test } = g.v(TestSession, "duringSitting");
    const { part } = g.v(TestMember, "duringMember");

    return r
      .match(ItemSessionControl, { child, package: pkg, path, stage })
      .match(TestSession, { child, package: testPackage, path: test, stage })
      .match(TestMember, {
        document: path,
        itemPackage: pkg,
        package: testPackage,
        part,
        path: test,
      })
      .match(TestPart, {
        package: testPackage,
        path: test,
        start: part,
        submission: SubmissionMode.handle("simultaneous"),
      })
      .where(r.not(SittingEnd, { child, stage }))
      .find({ child, package: pkg, path, stage });
  });

  /**
   * Each item session's counted attempts, where it has one.
   */
  const counts = g.query(delivery).rule((r) => {
    const { child, package: pkg, path, stage, at } = g.v(CountedAttempt, "countedAttempt");

    return r
      .match(CountedAttempt, { at, child, package: pkg, path, stage })
      .find({ attempts: r.count(), child, package: pkg, path, stage });
  });

  /**
   * Each item session's counted attempts, one row a session, its two rules apart by a negation:
   * the attempts `numAttempts` counts, 0 before its first.
   */
  const attemptCounts = g
    .query(delivery)
    .rule((r) => {
      const { attempts, child, package: pkg, path, stage } = g.v(counts, "triedSession");

      return r
        .match(counts, { attempts, child, package: pkg, path, stage })
        .find({ attempts: g.Type.base(attempts), child, package: pkg, path, stage });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = g.v(ItemSessionControl, "untriedSession");

      return r
        .match(ItemSessionControl, { child, package: pkg, path, stage })
        .where(r.not(CountedAttempt, { child, package: pkg, path, stage }))
        .find({ attempts: g.Type.literal(g.int8, 0n), child, package: pkg, path, stage });
    });

  /**
   * The attempts the session's max-attempts leaves it, its limit less the attempts it counts, none
   * before its first: none for an adaptive item or under 0.
   */
  const leftOf = (session: SessionKey) =>
    g
      .query(delivery)
      .rule((r) => {
        const { maxAttempts } = g.v(ItemSessionControl, "untriedLimit");

        return r
          .match(ItemSessionControl, { ...keyOf(session), maxAttempts })
          .where(
            g.Logic.gt(maxAttempts, 0n),
            r.not(ItemMode, { adaptive: true, package: session.package, path: session.path }),
            r.not(CountedAttempt, keyOf(session)),
          )
          .find({ left: g.Num.sub(maxAttempts, 0n) });
      })
      .rule((r) => {
        const { maxAttempts } = g.v(ItemSessionControl, "triedLimit");
        const { attempts } = g.v(counts, "triedCount");

        return r
          .match(ItemSessionControl, { ...keyOf(session), maxAttempts })
          .match(counts, { ...keyOf(session), attempts })
          .where(
            g.Logic.gt(maxAttempts, 0n),
            r.not(ItemMode, { adaptive: true, package: session.package, path: session.path }),
          )
          .find({ left: g.Num.sub(maxAttempts, g.Type.base(attempts)) });
      });

  return (session: SessionKey) =>
    g
      .query(delivery)
      .rule((r) => {
        const { allowReview, maxAttempts, showFeedback, showSolution } = g.v(
          ItemSessionControl,
          "control",
        );
        const { attempts } = g.v(attemptCounts, "controlCounted");

        return r
          .match(ItemSessionControl, {
            ...keyOf(session),
            allowReview,
            maxAttempts,
            showFeedback,
            showSolution,
          })
          .match(attemptCounts, { ...keyOf(session), attempts })
          .find({
            ...keyOf(session),
            allowReview,
            attempts,
            during: r.exists(duringSessions, keyOf(session)),
            maxAttempts,
            open: r.exists(ItemSessionOpen, keyOf(session)),
            showFeedback,
            showSolution,
          });
      })
      .attach("left", (control) => leftOf(control), "array");
};
