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
 * - **SessionSeed** `(child, stage, package, path) → seed`: the seed an item session's template and
 *   response processing draw under, the SQL grader's `processingSeed` of its sitting's decision
 *   seed, its package and its item's identifier, so every item session holds one by construction.
 * - **SittingStage** `(child, stage) → test`: whether a stage is a test's sitting or an item stage,
 *   never both ("One sitting a stage").
 *
 * None is a stored relation the take writes: start writes a sitting's test session and nothing
 * per member, and an item session's facts arrive only as its candidate acts.
 *
 * @module
 */
import { contained, derived, Fn, key, on, query, schema, Type, v } from "@bjornpagen/grizzle";
import { processingSeed } from "#ledger/grading.ts";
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
 * @returns The level with ItemSession and SessionSeed and the laws that hold each session's facts
 *   to it.
 */
export const itemSessionsOf = (ledger: StoredLevel) => {
  const {
    ItemSessionValue,
    ItemStage,
    ObjectIdentifier,
    ResponseSnapshot,
    StartVariable,
    TestMember,
    TestPresented,
    TestSession,
  } = ledger.relations;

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

  const SessionSeed = derived(
    "SessionSeed",
    query(ledger).rule((r) => {
      const { child, stage, package: pkg, path, seed: decision } = v(stagedItems, "seeded");
      const { value: identifier } = v(ObjectIdentifier, "seededItem");

      return r
        .match(stagedItems, { child, package: pkg, path, seed: decision, stage })
        .match(ObjectIdentifier, { package: pkg, path, value: identifier })
        .find({
          child,
          package: pkg,
          path,
          seed: Fn.call(processingSeed, {
            decision: Type.base(decision),
            identifier,
            package: pkg,
          }),
          stage,
        });
    }),
  );

  return schema.extend(
    [ledger],
    "Sessions",
    [SittingStage, ItemSession, SessionSeed],
    [
      named("One sitting a stage", key(on(SittingStage, "child", "stage"))),
      named(
        "Value of its session",
        contained(
          on(ItemSessionValue, "child", "stage", "package", "path"),
          on(ItemSession, "child", "stage", "package", "path"),
        ),
      ),
      named(
        "Snapshot of its session",
        contained(
          on(ResponseSnapshot, "child", "stage", "package", "path"),
          on(ItemSession, "child", "stage", "package", "path"),
        ),
      ),
      named(
        "Start of its session",
        contained(
          on(StartVariable, "child", "stage", "package", "path"),
          on(ItemSession, "child", "stage", "package", "path"),
        ),
      ),
      named(
        "Start of every session",
        contained(
          on(ItemSession, "child", "stage", "package", "path"),
          on(StartVariable, "child", "stage", "package", "path"),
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
