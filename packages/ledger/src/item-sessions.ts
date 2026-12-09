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
import * as g from "@bjornpagen/grizzle";
import { catRegistrationViewsOf } from "#ledger/cat/registrations.ts";
import { named } from "#ledger/laws.ts";
import type { ledgerOf } from "#ledger/ledger.ts";

/**
 * The Ledger level the Sessions level extends.
 */
type StoredLevel = ReturnType<typeof ledgerOf>;

/**
 * The Sessions level over the ledger's stored relations.
 *
 * @param ledger The Ledger level.
 * @returns The level with ItemSession and the laws that hold each session's facts
 * to it.
 */
export const itemSessionsOf = (ledger: StoredLevel) => {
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
    .query(ledger)
    .rule((r) => {
      const {
        child,
        stage,
        package: testPackage,
        path: test,
        seed,
      } = g.v(TestSession, "testSitting");
      const { document, itemPackage, start } = g.v(TestMember, "sittingMember");

      return r
        .match(TestSession, { child, package: testPackage, path: test, seed, stage })
        .match(TestMember, { document, itemPackage, package: testPackage, path: test, start })
        .where(r.not(AdaptivePoolItem, { package: testPackage, path: test, start }))
        .find({ child, package: itemPackage, path: document, seed, stage });
    })
    .rule((r) => {
      const {
        child,
        stage,
        package: testPackage,
        path: test,
        seed,
      } = g.v(TestSession, "poolSitting");
      const { package: itemPackage, path } = g.v(MemberPlace, "placedPoolItem");

      return r
        .match(TestSession, { child, package: testPackage, path: test, seed, stage })
        .match(MemberPlace, { child, package: itemPackage, path, stage })
        .match(AdaptivePoolItem, { document: path, itemPackage, package: testPackage, path: test })
        .find({ child, package: itemPackage, path, seed, stage });
    })
    .rule((r) => {
      const { child, stage, package: pkg, path, seed } = g.v(ItemStage, "itemStage");

      return r
        .match(ItemStage, { child, package: pkg, path, seed, stage })
        .find({ child, package: pkg, path, seed, stage });
    });

  /**
   * Each stage by what it delivers: a test's sitting (`test` true) or an item stage (`test` false).
   * A stage is one of them, never both ("One sitting a stage"), so its item sessions are one
   * sitting's.
   */
  const SittingStage = g.derived(
    "SittingStage",
    g
      .query(ledger)
      .rule((r) => {
        const { child, stage } = g.v(TestSession, "testStage");

        return r.match(TestSession, { child, stage }).find({ child, stage, test: true });
      })
      .rule((r) => {
        const { child, stage } = g.v(ItemStage, "itemStage");

        return r.match(ItemStage, { child, stage }).find({ child, stage, test: false });
      }),
  );

  const ItemSession = g.derived(
    "ItemSession",
    g.query(ledger).rule((r) => {
      const { child, stage, package: pkg, path } = g.v(stagedItems, "session");

      return r
        .match(stagedItems, { child, package: pkg, path, stage })
        .find({ child, package: pkg, path, stage });
    }),
  );

  /**
   * CAT 1.0's registrations' derived relations and laws (`#ledger/cat/registrations.ts`).
   */
  const catRegistrations = catRegistrationViewsOf(ledger);

  return g.schema.extend(
    [ledger],
    "Sessions",
    [SittingStage, ItemSession, ...catRegistrations.relations],
    [
      named("One sitting a stage", g.key(g.on(SittingStage, "child", "stage"))),
      named(
        "Snapshot of its session",
        g.contained(
          g.on(ResponseSnapshot, "child", "stage", "package", "path"),
          g.on(ItemSession, "child", "stage", "package", "path"),
        ),
      ),
      named(
        "Presented item session",
        g.contained(
          g.on(TestPresented, "child", "stage", "package", "path"),
          g.on(ItemSession, "child", "stage", "package", "path"),
        ),
      ),
      ...catRegistrations.laws,
    ],
  );
};
