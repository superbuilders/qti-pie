import * as g from "@bjornpagen/grizzle/schema"
import type { SessionsLevel } from "#ledger/item-sessions.schema.ts";
import { named } from "#ledger/laws.schema.ts"
import type { Declaration } from "@qti-pie/qti/level.schema.ts"
import { endedMembersOf } from "#ledger/part-ends.schema.ts"
import { completedSessionsOf, countedAttemptsOf } from "#ledger/session-attempts.schema.ts"
import type { AnyLearnerBinding } from "#ledger/ledger.schema.ts";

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
   * Each item session of a member whose part has ended (`#ledger/part-ends.ts`): closed from its
   * part's end on, whatever its attempts.
   */
  const endedMembersQuery = endedMembersOf("endedMembers", ledger);
  const endedMembers = endedMembersQuery.bind({});

  /**
   * Each item session's control: a member's from its test, an item stage's from its stage.
   */
  const controls = g
    .query("controls", ledger.layer)
    .rule((r) => {
      const { child, package: pkg, path, stage } = r.vars({ memberSession: ItemSession }).memberSession;
      const { package: testPackage, path: test } = r.vars({ memberSitting: TestSession }).memberSitting;
      const { allowReview, maxAttempts, showFeedback, showSolution } = r.vars({ memberControl: MemberControl }).memberControl;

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
      const { child, package: pkg, path, stage } = r.vars({ stageSession: ItemSession }).stageSession;
      const { allowReview, maxAttempts, showFeedback, showSolution } = r.vars({ stageControl: StageControl }).stageControl;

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

  const ItemSessionControl = g.derivedRelation("ItemSessionControl", (r) => { const source = controls.bind({}); const { row } = r.vars({ row: source }); return r.atom(source, { allowReview: row.allowReview, child: row.child, maxAttempts: row.maxAttempts, package: row.package, path: row.path, showFeedback: row.showFeedback, showSolution: row.showSolution, stage: row.stage }).project({ allowReview: row.allowReview, child: row.child, maxAttempts: row.maxAttempts, package: row.package, path: row.path, showFeedback: row.showFeedback, showSolution: row.showSolution, stage: row.stage }) });

  const countedQueries = countedAttemptsOf("controlCountedAttempts", ledger);
  const completedQuery = completedSessionsOf("controlCompletedSessions", ledger);
  const counted = countedQueries.query.bind({});
  const completed = completedQuery.bind({});

  /**
   * Each item session's counted attempts, `numAttempts` after its last, where it has one.
   */
  const counts = g.query("counts", ledger.layer).rule((r) => {
    const { child, package: pkg, path, stage, at } = r.vars({ countedAttempt: counted }).countedAttempt;

    return r
      .atom(counted, { at, child, package: pkg, path, stage })
      .project({ child, counted: r.count(), package: pkg, path, stage });
  });

  /** The rules of ItemSessionOpen, one per arm of its union. */
const ItemSessionOpenRules = g
      .query("ItemSessionOpenRules", ledger.layer)
      .rule((r) => {
        const { child, package: pkg, path, stage } = r.vars({ adaptiveSession: ItemSession }).adaptiveSession;

        return r
          .atom(ItemSession, { child, package: pkg, path, stage })
          .atom(ItemMode, { adaptive: true, package: pkg, path })
          .select(
            g.and(r.antijoin(completed, { child, package: pkg, path, stage }),
            r.antijoin(endedMembers, { child, package: pkg, path, stage })),
          )
          .project({ child, package: pkg, path, stage });
      })
      .rule((r) => {
        const { child, package: pkg, path, stage } = r.vars({ unlimitedSession: ItemSession }).unlimitedSession;
        const { maxAttempts } = r.vars({ noLimit: controls.bind({}) }).noLimit;

        return r
          .atom(ItemSession, { child, package: pkg, path, stage })
          .atom(controls.bind({}), { child, maxAttempts, package: pkg, path, stage })
          .select(
            g.and(g.eq(maxAttempts, 0n),
            r.antijoin(ItemMode, { adaptive: true, package: pkg, path }),
            r.antijoin(endedMembers, { child, package: pkg, path, stage })),
          )
          .project({ child, package: pkg, path, stage });
      })
      .rule((r) => {
        const { child, package: pkg, path, stage } = r.vars({ untriedSession: ItemSession }).untriedSession;

        return r
          .atom(ItemSession, { child, package: pkg, path, stage })
          .select(
            g.and(r.antijoin(ItemMode, { adaptive: true, package: pkg, path }),
            r.antijoin(counted, { child, package: pkg, path, stage }),
            r.antijoin(endedMembers, { child, package: pkg, path, stage })),
          )
          .project({ child, package: pkg, path, stage });
      })
      .rule((r) => {
        const { child, package: pkg, path, stage } = r.vars({ triedSession: ItemSession }).triedSession;
        const { counted: made } = r.vars({ tried: counts.bind({}) }).tried;
        const { maxAttempts } = r.vars({ limit: controls.bind({}) }).limit;

        return r
          .atom(ItemSession, { child, package: pkg, path, stage })
          .atom(counts.bind({}), { child, counted: made, package: pkg, path, stage })
          .atom(controls.bind({}), { child, maxAttempts, package: pkg, path, stage })
          .select(
            g.and(r.antijoin(ItemMode, { adaptive: true, package: pkg, path }),
            r.antijoin(endedMembers, { child, package: pkg, path, stage }),
            g.lt(made, maxAttempts)),
          )
          .project({ child, package: pkg, path, stage });
      })

const ItemSessionOpen = g.derivedRelation("ItemSessionOpen", (r) => { const source = ItemSessionOpenRules.bind({}); const { row } = r.vars({ row: source }); return r.atom(source, { child: row.child, package: row.package, path: row.path, stage: row.stage }).project({ child: row.child, package: row.package, path: row.path, stage: row.stage }) });

  const ItemStageSession = g.derivedRelation(
    "ItemStageSession",
    (r) => {
      const { child, stage } = r.vars({ stageSession: ItemSession }).stageSession;

      return r
        .atom(ItemSession, { child, stage })
        .select(r.antijoin(TestSession, { child, stage }))
        .project({ child, stage });
    },
  );

  const SittingStageControl = g.derivedRelation(
    "SittingStageControl",
    (r) => {
      const { child, stage } = r.vars({ controlledSitting: TestSession }).controlledSitting;

      return r
        .atom(TestSession, { child, stage })
        .atom(StageControl, { child, stage })
        .project({ child, held: g.bool.of(false), stage });
    },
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
      g.inclusion("ItemStageSession_child_stage_in_StageControl_child_stage", g.hidden, g.on(ItemStageSession, (x) => [x.child, x.stage]), g.on(StageControl, (x) => [x.child, x.stage])),
    ),
    named(
      "Sitting control from its test",
      g.tupleConstraint("Sitting_control_from_its_test", g.hidden, SittingStageControl, (c) => c.held),
    ),
  ] as const;

  /** Every query built here, for the level to carry up to the module that exports it (descOf reaches none other). */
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
