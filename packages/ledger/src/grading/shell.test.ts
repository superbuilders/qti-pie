/**
 * The graded write's stale arm (`#ledger/grading/shell.ts` gradedWrite): a write that met a
 * concurrent one (`transient`) answers `Stale`, every other failure of the write passes as it is,
 * and a failure of the read is the caller's, passing as it is, a read's `transient` among them: no
 * grade was made on it, so nothing read is stale. Each case runs the shell once, so a retry would
 * show as a second write.
 *
 * @module
 */
import type * as gRuntime from "@bjornpagen/grizzle/runtime";
import { assert, describe, it } from "@effect/vitest";
import { Effect, Result } from "effect";
import { gradedWrite } from "#ledger/grading/shell.ts";

/**
 * A write that met a concurrent one, as a call fails with it: a deadlock, one of the transient
 * reasons grizzle names under READ COMMITTED.
 */
const transient: gRuntime.CallError = {
  _tag: "transient",
  message: "deadlock detected",
  reason: { _tag: "Deadlock" },
  retry: "safe",
};

/**
 * A failure that says nothing of a moved state.
 */
const failed: gRuntime.CallError = { _tag: "failed", message: "refused", retry: "never" };

/**
 * The shell run once over a read and a write, counting the writes.
 *
 * @param read - The read's outcome.
 * @param write - The write's outcome.
 * @returns The shell's result and how many writes it sent.
 */
const runOnce = (
  read: Effect.Effect<number, gRuntime.CallError>,
  write: Effect.Effect<string, gRuntime.CallError>,
) =>
  Effect.gen(function* run() {
    let writes = 0;
    const result = yield* Effect.result(
      gradedWrite(
        {
          read,
          write: () =>
            Effect.suspend(() => {
              writes += 1;

              return write;
            }),
        },
        (rows: number) => Effect.succeed(rows + 1),
      ),
    );

    return { result, writes };
  });

describe("a graded write's stale arm", () => {
  it.effect("a write that met a concurrent one answers Stale, written once", () =>
    Effect.gen(function* stale() {
      const { result, writes } = yield* runOnce(Effect.succeed(1), Effect.fail(transient));

      assert.deepStrictEqual(result, Result.succeed({ _tag: "stale", keys: [], laws: [] }));
      assert.strictEqual(writes, 1);
    }),
  );

  it.effect("any other failure of the write passes as it is", () =>
    Effect.gen(function* other() {
      const { result, writes } = yield* runOnce(Effect.succeed(1), Effect.fail(failed));

      assert.deepStrictEqual(result, Result.fail(failed));
      assert.strictEqual(writes, 1);
    }),
  );

  it.effect("a read's transient is the caller's, no write sent", () =>
    Effect.gen(function* read() {
      const { result, writes } = yield* runOnce(Effect.fail(transient), Effect.succeed("written"));

      assert.deepStrictEqual(result, Result.fail(transient));
      assert.strictEqual(writes, 0);
    }),
  );

  it.effect("a write that succeeds answers its outcome", () =>
    Effect.gen(function* written() {
      const { result } = yield* runOnce(Effect.succeed(1), Effect.succeed("written"));

      assert.deepStrictEqual(result, Result.succeed("written"));
    }),
  );
});
