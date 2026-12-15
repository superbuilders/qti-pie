/**
 * The Sessions level: a learner's item sessions, derived, never written, above the ledger's stored
 * relations and below the delivery level.
 *
 * - **ItemSession** `(child, stage, package, path)`: an item a sitting serves, QTI's item session: a
 *   test's sitting's (`TestSession`) one per member of its test, by the member's item, its own
 *   package and its document (`TestMember`'s `itemPackage` and `document`: the test's package, or
 *   another a `qti-package:` item ref names, spec reading `package-item-ref`; §2.2.1: "In effect,
 *   item sessions are created in the initial state for all items at the start of the test"), but an
 *   adaptive section's pool items (`AdaptivePoolItem`) each only once its sitting placed it
 *   (`MemberPlace`), which the write that first presents it does: an adaptive section's selected
 *   items are the items it presents, so a pool item never presented has no item session, no
 *   snapshot and no attempt (reading `cat-selected-presented`, "Adaptive members are presented");
 *   and an item stage's (`ItemStage`) its one item. What happens in a session (a snapshot, an
 *   attempt, a value its template processing set, the record it begins with) is stored, each keyed
 *   by it and contained in it.
 * - **SittingStage** `(child, stage) → test`: whether a stage is a test's sitting or an item stage,
 *   never both ("One sitting a stage").
 * - CAT 1.0's registrations' derived relations (`#ledger/cat/registrations.ts`):
 *   **CatSectionUsable**, the registration of an adaptive section a candidate session opens on, and
 *   the joins its laws read.
 *
 * None is a stored relation the take writes: the take writes a sitting's test session and the
 * places of its members it owes, and an item session's facts arrive only as its candidate acts.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import { catRegistrationViewsOf } from "#ledger/cat/registrations.schema.ts";
import { named } from "#ledger/laws.schema.ts";
import { type Declaration, layerName, levelOver } from "@qti-pie/qti/level.schema.ts";
import type { LedgerLevel, AnyLearnerBinding } from "#ledger/ledger.schema.ts";

/**
 * The Sessions level over the ledger's stored relations.
 *
 * @param root - The installation's root, which names its layer (`${root}_sessions`).
 * @param ledger - The Ledger level.
 * @returns The level with ItemSession and the laws that hold each session's facts
 *   to it, and `declarations`, every declaration the levels to it build, its own layer among them.
 */
export const itemSessionsOf = <const Root extends string, const Learner extends AnyLearnerBinding>(
  root: Root,
  ledger: LedgerLevel<Root, Learner>,
) => {
  const {
    AdaptivePoolItem,
    ItemStage,
    MemberPlace,
    ResponseSnapshot,
    TestMember,
    TestPresented,
    TestSession,
  } = ledger.relations;

  /**
   * Each sitting's item sessions with the decision seed its sitting draws under: a test's
   * sitting's one per member of its test but a pool item, by the member's item, its package and
   * its document (`TestMember`'s `itemPackage` and `document`, the test's own package or the one
   * its item ref names, spec reading `package-item-ref`); one per pool item its sitting placed; and
   * an item stage's its one item.
   */
  const stagedItems = g
    .query("stagedItems", ledger.layer)
    .rule((r) => {
      const {
        child,
        stage,
        package: testPackage,
        path: test,
        seed,
      } = r.vars({ testSitting: TestSession }).testSitting;
      const { document, itemPackage, start } = r.vars({ sittingMember: TestMember }).sittingMember;

      return r
        .atom(TestSession, { child, package: testPackage, path: test, seed, stage })
        .atom(TestMember, { document, itemPackage, package: testPackage, path: test, start })
        .select(r.antijoin(AdaptivePoolItem, { package: testPackage, path: test, start }))
        .project({ child, package: itemPackage, path: document, seed, stage });
    })
    .rule((r) => {
      const {
        child,
        stage,
        package: testPackage,
        path: test,
        seed,
      } = r.vars({ poolSitting: TestSession }).poolSitting;
      const { package: itemPackage, path } = r.vars({ placedPoolItem: MemberPlace }).placedPoolItem;

      return r
        .atom(TestSession, { child, package: testPackage, path: test, seed, stage })
        .atom(MemberPlace, { child, package: itemPackage, path, stage })
        .atom(AdaptivePoolItem, { document: path, itemPackage, package: testPackage, path: test })
        .project({ child, package: itemPackage, path, seed, stage });
    })
    .rule((r) => {
      const { child, stage, package: pkg, path, seed } = r.vars({ itemStage: ItemStage }).itemStage;

      return r
        .atom(ItemStage, { child, package: pkg, path, seed, stage })
        .project({ child, package: pkg, path, seed, stage });
    });

  /**
   * The rules of SittingStage, one per arm of its union.
   */
  const SittingStageRules = g
    .query("SittingStageRules", ledger.layer)
    .rule((r) => {
      const { child, stage } = r.vars({ testStage: TestSession }).testStage;

      return r.atom(TestSession, { child, stage }).project({ child, stage, test: g.bool.of(true) });
    })
    .rule((r) => {
      const { child, stage } = r.vars({ itemStage: ItemStage }).itemStage;

      return r.atom(ItemStage, { child, stage }).project({ child, stage, test: g.bool.of(false) });
    });

  /**
   * Each stage by what it delivers: a test's sitting (`test` true) or an item stage (`test` false).
   * A stage is one of them, never both ("One sitting a stage"), so its item sessions are one
   * sitting's.
   */
  const SittingStage = g.derivedRelation("SittingStage", (r) => {
    const source = SittingStageRules.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, { child: row.child, stage: row.stage, test: row.test })
      .project({ child: row.child, stage: row.stage, test: row.test });
  });

  const ItemSession = g.derivedRelation("ItemSession", (r) => {
    const { child, stage, package: pkg, path } = r.vars({ session: stagedItems.bind({}) }).session;

    return r
      .atom(stagedItems.bind({}), { child, package: pkg, path, stage })
      .project({ child, package: pkg, path, stage });
  });

  /**
   * CAT 1.0's registrations' derived relations and laws (`#ledger/cat/registrations.ts`).
   */
  const catRegistrations = catRegistrationViewsOf(ledger);

  /**
   * The sessions level's own: its layer over the ledger's, and the record of its relations and its
   * bases'.
   */
  const level = levelOver(
    layerName(root, "sessions"),
    [ledger],
    [SittingStage, ItemSession, ...catRegistrations.relations],
    [
      named(
        "One sitting a stage",
        g.key(
          "SittingStage_child_stage_key",
          g.hidden,
          g.on(SittingStage, (x) => [x.child, x.stage]),
        ),
      ),
      named(
        "Snapshot of its session",
        g.inclusion(
          "ResponseSnapshot_child_stage_package_path_in_ItemSession",
          g.hidden,
          g.on(ResponseSnapshot, (x) => [x.child, x.stage, x.package, x.path]),
          g.on(ItemSession, (x) => [x.child, x.stage, x.package, x.path]),
        ),
      ),
      named(
        "Presented item session",
        g.inclusion(
          "TestPresented_child_stage_package_path_in_ItemSession",
          g.hidden,
          g.on(TestPresented, (x) => [x.child, x.stage, x.package, x.path]),
          g.on(ItemSession, (x) => [x.child, x.stage, x.package, x.path]),
        ),
      ),
      ...catRegistrations.laws,
    ],
  );

  /**
   * The declarations the level builds, its base's first: its own layer, and every query its
   * relations and laws read.
   */
  const declarations: ReadonlyArray<Declaration> = [
    ...ledger.declarations,
    level.layer,
    stagedItems,
    SittingStageRules,
    ...catRegistrations.declarations,
  ];

  return {
    ...level,
    declarations,
    /**
     * The registry's roster enumerations, carried up so a level built on this one reads them.
     */
    enumerations: ledger.enumerations,
    /**
     * The application's type of a learner, carried up so a level built on this one types its
     * learners by it.
     */
    learner: ledger.learner,
  };
};

/**
 * The sessions level: the ledger's stored relations with its derived item sessions, the level the
 * delivery level is built over.
 */
export type SessionsLevel<Root extends string, Learner extends AnyLearnerBinding> = ReturnType<
  typeof itemSessionsOf<Root, Learner>
>;
