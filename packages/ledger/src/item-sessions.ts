/**
 * The Sessions level: a learner's item sessions, derived, never written, above the ledger's stored
 * relations and below the delivery level.
 *
 * - **ItemSession** `(child, stage, package, path)`: an item a sitting serves, QTI's item session: a
 *   test's sitting's (`TestSession`) one per member of its test, by the member's item document
 *   (§2.2.1: "In effect, item sessions are created in the initial state for all items at the start
 *   of the test"), and an item stage's (`ItemStage`) its one item. What happens in a session (a
 *   snapshot, an attempt, a value its template processing set, the record it begins with) is
 *   stored, each keyed by it and contained in it.
 * - **SittingStage** `(child, stage) → test`: whether a stage is a test's sitting or an item stage,
 *   never both ("One sitting a stage").
 *
 * None is a stored relation the take writes: start writes a sitting's test session and nothing
 * per member, and an item session's facts arrive only as its candidate acts.
 *
 * @module
 */
import { contained, derived, key, on, query, schema, v } from "@bjornpagen/grizzle";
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
  const { ItemStage, ResponseSnapshot, TestMember, TestPresented, TestSession } = ledger.relations;

  /**
   * Each sitting's item sessions with the decision seed its sitting draws under: a test's
   * sitting's one per member of its test, by the member's item document, and an item stage's its
   * one item.
   */
  const stagedItems = query(ledger)
    .rule((r) => {
      const { child, stage, package: pkg, path: test, seed } = v(TestSession, "testSitting");
      const { document } = v(TestMember, "sittingMember");

      return r
        .match(TestSession, { child, package: pkg, path: test, seed, stage })
        .match(TestMember, { document, package: pkg, path: test })
        .find({ child, package: pkg, path: document, seed, stage });
    })
    .rule((r) => {
      const { child, stage, package: pkg, path, seed } = v(ItemStage, "itemStage");

      return r
        .match(ItemStage, { child, package: pkg, path, seed, stage })
        .find({ child, package: pkg, path, seed, stage });
    });

  /**
   * Each stage by what it delivers: a test's sitting (`test` true) or an item stage (`test` false).
   * A stage is one of them, never both ("One sitting a stage"), so its item sessions are one
   * sitting's.
   */
  const SittingStage = derived(
    "SittingStage",
    query(ledger)
      .rule((r) => {
        const { child, stage } = v(TestSession, "testStage");

        return r.match(TestSession, { child, stage }).find({ child, stage, test: true });
      })
      .rule((r) => {
        const { child, stage } = v(ItemStage, "itemStage");

        return r.match(ItemStage, { child, stage }).find({ child, stage, test: false });
      }),
  );

  const ItemSession = derived(
    "ItemSession",
    query(ledger).rule((r) => {
      const { child, stage, package: pkg, path } = v(stagedItems, "session");

      return r
        .match(stagedItems, { child, package: pkg, path, stage })
        .find({ child, package: pkg, path, stage });
    }),
  );

  return schema.extend(
    [ledger],
    "Sessions",
    [SittingStage, ItemSession],
    [
      named("One sitting a stage", key(on(SittingStage, "child", "stage"))),
      named(
        "Snapshot of its session",
        contained(
          on(ResponseSnapshot, "child", "stage", "package", "path"),
          on(ItemSession, "child", "stage", "package", "path"),
        ),
      ),
      named(
        "Presented item session",
        contained(
          on(TestPresented, "child", "stage", "package", "path"),
          on(ItemSession, "child", "stage", "package", "path"),
        ),
      ),
    ],
  );
};
