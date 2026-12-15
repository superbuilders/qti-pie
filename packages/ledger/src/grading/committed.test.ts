/**
 * A snapshot write's outcome is read off its read-back of the snapshot it added
 * (`#ledger/grading/shell.ts` committedOf): one row is a committed answer or save carrying exactly
 * that row, and none is closed, since every row such a write adds is gated on its item session
 * taking another attempt, so a write that commits and adds nothing met a session a concurrent
 * attempt closed after its read (review of the item-stage answer, 2026-12-15: a loser on a stage
 * its winner closed committed a 0-row write the driver answered as committed). The oracle is that
 * rule on read-backs of known size; the type cases hold that no application builds a committed arm
 * itself, from an empty read-back or any other, that a read-back of two rows is a defect, and that
 * a driver refuses a write whose outcome drops the read-back.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect, Exit } from "effect";
import type { Programs } from "#ledger/grading/sitting-input.ts";
import { answerStageItem } from "#ledger/grading/answer.ts";
import { closed, committedOf } from "#ledger/grading/shell.ts";
import type { Committed, WrittenSnapshot } from "#ledger/grading/shell.ts";

/**
 * The read-back row of an attempt a write added.
 */
const row = { at: 1_797_480_000_000_001n, path: "items/one.xml", stage: 7n } as const;

/**
 * An application's outcome beside its read-back, as a served write answers it.
 */
const outcomeOf = (attempt: readonly WrittenSnapshot[]) => ({ attempt, standing: [] });

describe("a snapshot write's outcome by its read-back", () => {
  it.effect("one row added is committed, carrying exactly that row and the outcome", () =>
    Effect.gen(function* oneRow() {
      const outcome = outcomeOf([row]);
      const written = yield* committedOf(outcome, outcome.attempt);
      assert.strictEqual(written._tag, "committed");
      if (written._tag === "committed") {
        assert.strictEqual(written.snapshot, row);
        assert.strictEqual(written.outcome, outcome);
      }
    }),
  );

  it.effect("no row added is closed, carrying nothing", () =>
    Effect.gen(function* noRow() {
      const outcome = outcomeOf([]);
      assert.deepStrictEqual(yield* committedOf(outcome, outcome.attempt), closed);
    }),
  );

  it.effect("two rows added of one item session are a defect, never one of them committed", () =>
    Effect.gen(function* twoRows() {
      const outcome = outcomeOf([row, { ...row, at: 1_797_480_000_001_001n }]);
      const exit = yield* Effect.exit(committedOf(outcome, outcome.attempt));
      assert.isTrue(Exit.hasDies(exit));
    }),
  );

  it("no application builds a committed arm itself", () => {
    const empty = outcomeOf([]);
    const accept = (arm: Committed<WrittenSnapshot, typeof empty>) => arm;
    const fromList = { _tag: "committed", outcome: empty, snapshot: empty.attempt } as const;
    const fromFirst = { _tag: "committed", outcome: empty, snapshot: empty.attempt[0] } as const;
    const fromRow = { _tag: "committed", outcome: empty, snapshot: row } as const;
    const built = () => [
      // @ts-expect-error a committed arm carries one row, never the read-back's list
      accept(fromList),
      // @ts-expect-error the empty read-back's first row may be absent
      accept(fromFirst),
      // @ts-expect-error even a row is no committed arm without committedOf's mark
      accept(fromRow),
    ];
    assert.isFunction(built);
  });

  it("a driver refuses a write whose outcome drops its read-back", () => {
    const read = Effect.succeed({ kind: "absent" } as const);
    const built = (programs: Programs<never, never>) =>
      answerStageItem(
        // @ts-expect-error the item-stage write must answer its read-back `attempt`
        { read, write: () => Effect.succeed({ standing: [] }) },
        { kind: "default" },
        programs,
      );
    assert.isFunction(built);
  });
});
