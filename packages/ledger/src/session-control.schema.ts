/**
 * The item-session control each item session is delivered under, and whether it takes another
 * attempt, at the Delivery level over the ledger, derived and never stored: the one statement of
 * both every application serves an item session by (edullm's QTI app, metis), so none states a
 * setting of its own or decides what a served item shows (`#ledger/served-item.ts` reads them).
 *
 * - **ItemSessionControl** `(child, package, path, n) → maxAttempts, showFeedback, showSolution,
 *   allowReview`: the session's effective `qti-item-session-control`. A test sitting's member's is
 *   its test's, each setting the nearest scope's that writes it, else QTI's default, the Ledger's
 *   `MemberControl` stored at publication (`#ledger/member-controls.schema.ts`), read by the
 *   session's test and item document; an item stage's is its `StageControl`, which the
 *   application's decision states, since no test's scope holds the item.
 * - **ItemSessionOpen** `(child, package, path, n)`: each session that takes another attempt. An
 *   adaptive item's until its `completionStatus` is completed, "the number of attempts is limited
 *   by the value of the completion-status built-in outcome variable"; any other's under
 *   max-attempts 0, "A value of 0 indicates no limit", and else while the attempts `numAttempts`
 *   counts are fewer than its max-attempts (Table 7.19.1); and none of a member whose part has
 *   ended (`#ledger/part-ends.schema.ts`), since the end of its part is the "expected event, such
 *   as the end of a test" after which no attempt is taken (§4.6), its interactions disabled
 *   (§5.79). A session with no row is closed.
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
import * as g from "@bjornpagen/grizzle/schema";
import { declaring, perLevel } from "#ledger/declaring.schema.ts";
import type { SessionsLevel } from "#ledger/item-sessions.schema.ts";
import { named } from "#ledger/laws.schema.ts";
import type { Declaration } from "@qti-pie/qti/level.schema.ts";
import { endedMembersOf } from "#ledger/part-ends.schema.ts";
import { completedSessionsOf, countedAttemptsOf } from "#ledger/session-attempts.schema.ts";
import type { ChildRead, AnyLearnerBinding } from "#ledger/ledger.schema.ts";
import type { EntryPath, PackageName } from "@qti-pie/qti/qti/limits.schema.ts";
import { SubmissionMode } from "@qti-pie/qti/qti/rosters.schema.ts";
import type { DeliveryLevel } from "#ledger/delivery.schema.ts";
import type { SittingKey } from "#ledger/keys.schema.ts";

/**
 * The Delivery level's relations of each item session's control over the ledger `ledger`, and
 * their laws, for the level to spread.
 *
 * @param ledger - The ledger level.
 * @returns The derived relations, their laws, and every query built here (`declarations`).
 */
export const sessionControlsOf = (ledger: SessionsLevel<string, AnyLearnerBinding>) => {
  const { ItemMode, ItemSession, MemberControl, StageControl, TestSession } = ledger.relations;

  /**
   * Each item session of a member whose part has ended (`#ledger/part-ends.schema.ts`): closed from
   * its part's end on, whatever its attempts.
   */
  const endedMembersQuery = endedMembersOf("endedMembers", ledger);
  const endedMembers = endedMembersQuery.bind({});

  /**
   * Each item session's control: a member's from its test, an item stage's from its stage.
   */
  const controls = g
    .query("controls", ledger.layer)
    .rule((r) => {
      const {
        child,
        package: pkg,
        path,
        stage,
      } = r.vars({ memberSession: ItemSession }).memberSession;
      const { package: testPackage, path: test } = r.vars({
        memberSitting: TestSession,
      }).memberSitting;
      const { allowReview, maxAttempts, showFeedback, showSolution } = r.vars({
        memberControl: MemberControl,
      }).memberControl;

      return r
        .atom(ItemSession, { child, package: pkg, path, stage })
        .atom(TestSession, { child, package: testPackage, path: test, stage })
        .atom(MemberControl, {
          allowReview,
          document: path,
          itemPackage: pkg,
          maxAttempts,
          package: testPackage,
          path: test,
          showFeedback,
          showSolution,
        })
        .project({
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
      const {
        child,
        package: pkg,
        path,
        stage,
      } = r.vars({ stageSession: ItemSession }).stageSession;
      const { allowReview, maxAttempts, showFeedback, showSolution } = r.vars({
        stageControl: StageControl,
      }).stageControl;

      return r
        .atom(ItemSession, { child, package: pkg, path, stage })
        .atom(StageControl, { allowReview, child, maxAttempts, showFeedback, showSolution, stage })
        .project({
          allowReview,
          child,
          maxAttempts: g.cast(g.int8, maxAttempts),
          package: pkg,
          path,
          showFeedback,
          showSolution,
          stage,
        });
    });

  const ItemSessionControl = g.derivedRelation("ItemSessionControl", (r) => {
    const source = controls.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, {
        allowReview: row.allowReview,
        child: row.child,
        maxAttempts: row.maxAttempts,
        package: row.package,
        path: row.path,
        showFeedback: row.showFeedback,
        showSolution: row.showSolution,
        stage: row.stage,
      })
      .project({
        allowReview: row.allowReview,
        child: row.child,
        maxAttempts: row.maxAttempts,
        package: row.package,
        path: row.path,
        showFeedback: row.showFeedback,
        showSolution: row.showSolution,
        stage: row.stage,
      });
  });

  const countedQueries = countedAttemptsOf("controlCountedAttempts", ledger);
  const completedQuery = completedSessionsOf("controlCompletedSessions", ledger);
  const counted = countedQueries.query.bind({});
  const completed = completedQuery.bind({});

  /**
   * Each item session's counted attempts, `numAttempts` after its last, where it has one.
   */
  const counts = g.query("counts", ledger.layer).rule((r) => {
    const {
      child,
      package: pkg,
      path,
      stage,
      at,
    } = r.vars({ countedAttempt: counted }).countedAttempt;

    return r
      .atom(counted, { at, child, package: pkg, path, stage })
      .project({ child, counted: r.count(), package: pkg, path, stage });
  });

  /**
   * The rules of ItemSessionOpen, one per arm of its union.
   */
  const ItemSessionOpenRules = g
    .query("ItemSessionOpenRules", ledger.layer)
    .rule((r) => {
      const {
        child,
        package: pkg,
        path,
        stage,
      } = r.vars({ adaptiveSession: ItemSession }).adaptiveSession;

      return r
        .atom(ItemSession, { child, package: pkg, path, stage })
        .atom(ItemMode, { adaptive: true, package: pkg, path })
        .select(
          g.and(
            r.antijoin(completed, { child, package: pkg, path, stage }),
            r.antijoin(endedMembers, { child, package: pkg, path, stage }),
          ),
        )
        .project({ child, package: pkg, path, stage });
    })
    .rule((r) => {
      const {
        child,
        package: pkg,
        path,
        stage,
      } = r.vars({ unlimitedSession: ItemSession }).unlimitedSession;
      const { maxAttempts } = r.vars({ noLimit: controls.bind({}) }).noLimit;

      return r
        .atom(ItemSession, { child, package: pkg, path, stage })
        .atom(controls.bind({}), { child, maxAttempts, package: pkg, path, stage })
        .select(
          g.and(
            g.eq(maxAttempts, 0n),
            r.antijoin(ItemMode, { adaptive: true, package: pkg, path }),
            r.antijoin(endedMembers, { child, package: pkg, path, stage }),
          ),
        )
        .project({ child, package: pkg, path, stage });
    })
    .rule((r) => {
      const {
        child,
        package: pkg,
        path,
        stage,
      } = r.vars({ untriedSession: ItemSession }).untriedSession;

      return r
        .atom(ItemSession, { child, package: pkg, path, stage })
        .select(
          g.and(
            r.antijoin(ItemMode, { adaptive: true, package: pkg, path }),
            r.antijoin(counted, { child, package: pkg, path, stage }),
            r.antijoin(endedMembers, { child, package: pkg, path, stage }),
          ),
        )
        .project({ child, package: pkg, path, stage });
    })
    .rule((r) => {
      const {
        child,
        package: pkg,
        path,
        stage,
      } = r.vars({ triedSession: ItemSession }).triedSession;
      const { counted: made } = r.vars({ tried: counts.bind({}) }).tried;
      const { maxAttempts } = r.vars({ limit: controls.bind({}) }).limit;

      return r
        .atom(ItemSession, { child, package: pkg, path, stage })
        .atom(counts.bind({}), { child, counted: made, package: pkg, path, stage })
        .atom(controls.bind({}), { child, maxAttempts, package: pkg, path, stage })
        .select(
          g.and(
            r.antijoin(ItemMode, { adaptive: true, package: pkg, path }),
            r.antijoin(endedMembers, { child, package: pkg, path, stage }),
            g.lt(made, maxAttempts),
          ),
        )
        .project({ child, package: pkg, path, stage });
    });

  const ItemSessionOpen = g.derivedRelation("ItemSessionOpen", (r) => {
    const source = ItemSessionOpenRules.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, { child: row.child, package: row.package, path: row.path, stage: row.stage })
      .project({ child: row.child, package: row.package, path: row.path, stage: row.stage });
  });

  const ItemStageSession = g.derivedRelation("ItemStageSession", (r) => {
    const { child, stage } = r.vars({ stageSession: ItemSession }).stageSession;

    return r
      .atom(ItemSession, { child, stage })
      .select(r.antijoin(TestSession, { child, stage }))
      .project({ child, stage });
  });

  const SittingStageControl = g.derivedRelation("SittingStageControl", (r) => {
    const { child, stage } = r.vars({ controlledSitting: TestSession }).controlledSitting;

    return r
      .atom(TestSession, { child, stage })
      .atom(StageControl, { child, stage })
      .project({ child, held: g.bool.of(false), stage });
  });

  const relations = [
    ItemSessionControl,
    ItemSessionOpen,
    ItemStageSession,
    SittingStageControl,
  ] as const;

  const laws = [
    named(
      "Item stage control",
      g.inclusion(
        "ItemStageSession_child_stage_in_StageControl_child_stage",
        g.hidden,
        g.on(ItemStageSession, (x) => [x.child, x.stage]),
        g.on(StageControl, (x) => [x.child, x.stage]),
      ),
    ),
    named(
      "Sitting control from its test",
      g.tupleConstraint(
        "Sitting_control_from_its_test",
        g.hidden,
        SittingStageControl,
        (c) => c.held,
      ),
    ),
  ] as const;

  /**
   * Every query built here, for the level to carry up to the module that exports it (descOf reaches
   * none other).
   */
  const declarations: ReadonlyArray<Declaration> = [
    endedMembersQuery,
    controls,
    ...countedQueries.declarations,
    completedQuery,
    counts,
    ItemSessionOpenRules,
  ];

  return { declarations, laws, relations } as const;
};

/**
 * The relations of the Delivery level, which an item session's read reads.
 */
type DeliveryName = Extract<keyof DeliveryLevel<string, AnyLearnerBinding>["relations"], string>;

/**
 * An item session's key as a parent row carries it: its child, its sitting and its item, each a
 * term of the parent's attribute.
 */
export type SessionKey = Readonly<{
  child: g.Expr<DeliveryLevel<string, AnyLearnerBinding>["learner"]["type"]["ty"], never>;
  package: g.Expr<(typeof PackageName)["ty"], never>;
  path: g.Expr<(typeof EntryPath)["ty"], never>;
  stage: g.Expr<(typeof SittingKey)["ty"], never>;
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
 * attempt (`ItemSessionOpen` holds its key, `r.semijoin`), `attempts`, the attempts `numAttempts`
 * counts, 0 before its first, matched at its key, and `during`, whether it is a member of a
 * simultaneous part of a test sitting whose last part has not ended (`r.semijoin`); and `left`, the
 * attempts its max-attempts leaves it, one row but under max-attempts 0 and for an adaptive item: a
 * nested relation (`g.many`) of at most one, its two rules disjoint by a negation, which grizzle's
 * evidence proves no option of (docs/grizzle-findings.md, "A union of disjoint rules proves no
 * option"). What `#ledger/served-item.ts`'s `sessionFactsOf` reads; no parameter of the reading
 * statement's.
 *
 * @param delivery The Delivery level.
 * @returns The session's control as a nested relation's rules, given its read and the session's
 *   key its parent row carries: one row, its parent nesting it `g.many`, with `left` nested.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const sessionControlOf = perLevel((delivery: DeliveryLevel<string, AnyLearnerBinding>) => {
  const {
    CountedAttempt,
    ItemMode,
    ItemSessionControl,
    ItemSessionOpen,
    SittingEnd,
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
  const duringSessions = g.query("duringSessions", delivery.layer).rule((r) => {
    const {
      child,
      package: pkg,
      path,
      stage,
    } = r.vars({ duringSession: ItemSessionControl }).duringSession;
    const { package: testPackage, path: test } = r.vars({
      duringSitting: TestSession,
    }).duringSitting;
    const { part } = r.vars({ duringMember: TestMember }).duringMember;

    return r
      .atom(ItemSessionControl, { child, package: pkg, path, stage })
      .atom(TestSession, { child, package: testPackage, path: test, stage })
      .atom(TestMember, {
        document: path,
        itemPackage: pkg,
        package: testPackage,
        part,
        path: test,
      })
      .atom(TestPart, {
        package: testPackage,
        path: test,
        start: part,
        submission: SubmissionMode.value.simultaneous,
      })
      .select(r.antijoin(SittingEnd, { child, stage }))
      .project({ child, package: pkg, path, stage });
  });

  /**
   * Each item session's counted attempts, where it has one.
   */
  const counts = g.query("controlCounts", delivery.layer).rule((r) => {
    const {
      child,
      package: pkg,
      path,
      stage,
      at,
    } = r.vars({ countedAttempt: CountedAttempt }).countedAttempt;

    return r
      .atom(CountedAttempt, { at, child, package: pkg, path, stage })
      .project({ attempts: r.count(), child, package: pkg, path, stage });
  });

  /**
   * Each item session's counted attempts, one row a session, its two rules apart by a negation:
   * the attempts `numAttempts` counts, 0 before its first.
   */
  const attemptCounts = g
    .query("attemptCounts", delivery.layer)
    .rule((r) => {
      const {
        attempts,
        child,
        package: pkg,
        path,
        stage,
      } = r.vars({ triedSession: counts.bind({}) }).triedSession;

      return r
        .atom(counts.bind({}), { attempts, child, package: pkg, path, stage })
        .project({ attempts: attempts, child, package: pkg, path, stage });
    })
    .rule((r) => {
      const {
        child,
        package: pkg,
        path,
        stage,
      } = r.vars({ untriedSession: ItemSessionControl }).untriedSession;

      return r
        .atom(ItemSessionControl, { child, package: pkg, path, stage })
        .select(r.antijoin(CountedAttempt, { child, package: pkg, path, stage }))
        .project({ attempts: g.int8.of(0n), child, package: pkg, path, stage });
    });

  /**
   * The attempts the session's max-attempts leaves it, its limit less the attempts it counts, none
   * before its first: none for an adaptive item or under 0. A nested relation of the session's
   * control, read by the session's key.
   *
   * @param child The nested relation's read.
   * @param session The session's key, its parent's attributes.
   * @returns The rows: at most one, its two rules disjoint by a negation.
   */
  const leftOf = <N extends string, P extends g.ParamSpecs>(
    child: ChildRead<N | DeliveryName, P>,
    session: SessionKey,
  ) =>
    child
      .rule((r) => {
        const { maxAttempts } = r.vars({ untriedLimit: ItemSessionControl }).untriedLimit;

        return r
          .atom(ItemSessionControl, { ...keyOf(session), maxAttempts })
          .select(
            g.and(
              g.gt(maxAttempts, 0n),
              r.antijoin(ItemMode, {
                adaptive: true,
                package: session.package,
                path: session.path,
              }),
              r.antijoin(CountedAttempt, keyOf(session)),
            ),
          )
          .project({ left: g.sub(maxAttempts, 0n) });
      })
      .rule((r) => {
        const { maxAttempts } = r.vars({ triedLimit: ItemSessionControl }).triedLimit;
        const { attempts } = r.vars({ triedCount: counts.bind({}) }).triedCount;

        return r
          .atom(ItemSessionControl, { ...keyOf(session), maxAttempts })
          .atom(counts.bind({}), { ...keyOf(session), attempts })
          .select(
            g.and(
              g.gt(maxAttempts, 0n),
              r.antijoin(ItemMode, {
                adaptive: true,
                package: session.package,
                path: session.path,
              }),
            ),
          )
          .project({ left: g.sub(maxAttempts, attempts) });
      });

  const built = <N extends string, P extends g.ParamSpecs>(
    child: ChildRead<N | DeliveryName, P>,
    session: SessionKey,
  ) =>
    child
      .rule((r) => {
        const { allowReview, maxAttempts, showFeedback, showSolution } = r.vars({
          control: ItemSessionControl,
        }).control;
        const { attempts } = r.vars({ controlCounted: attemptCounts.bind({}) }).controlCounted;

        return r
          .atom(ItemSessionControl, {
            ...keyOf(session),
            allowReview,
            maxAttempts,
            showFeedback,
            showSolution,
          })
          .atom(attemptCounts.bind({}), { ...keyOf(session), attempts })
          .project({
            ...keyOf(session),
            allowReview,
            attempts,
            during: r.semijoin(duringSessions.bind({}), keyOf(session)),
            maxAttempts,
            open: r.semijoin(ItemSessionOpen, keyOf(session)),
            showFeedback,
            showSolution,
          });
      })
      .nest({ left: (left) => leftOf(left, session) }, g.many);

  return declaring(built, [duringSessions, counts, attemptCounts]);
});
