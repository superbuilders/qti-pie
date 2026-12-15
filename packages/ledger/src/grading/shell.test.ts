/**
 * The graded write's stale arm (`#ledger/grading/shell.ts` gradedWrite): a write refused by a
 * constraint `#ledger/stale.ts` names stale answers `Stale`, naming it; every other failure of the
 * write, a refusal by any other constraint among them, passes as it is; and a failure of the read
 * is the caller's, passing as it is: no grade was made on it, so nothing read is stale. Each case
 * runs the shell once, so a retry would show as a second write.
 *
 * @module
 */
import * as gRun from "@bjornpagen/grizzle/run";
import { assert, describe, it } from "@effect/vitest";
import { Effect, Result } from "effect";
import { gradedWrite } from "#ledger/grading/shell.ts";
import type { WriteFailure } from "#ledger/grading/shell.ts";

/**
 * The id grizzle Next gives "Graded its latest save" (L1) in an installation whose ledger schema is
 * `qti_ledger`: a stale constraint, as the specification of the stale arm lists it.
 */
const staleId = "constraint qti_ledger.Graded_latest_save";

/**
 * A write refused because the state moved under its grade: refused by a stale constraint, its
 * violating rows supplied by the concurrent change that moved it.
 */
const stale: WriteFailure = new gRun.Refused({
  constraint: staleId,
  violating: { tag: "ConcurrentChange" },
});

/**
 * A write refused by a constraint that says nothing of a moved state: a session's own key.
 */
const refused: WriteFailure = new gRun.Refused({
  constraint: "key qti_ledger.ItemSession",
  violating: { tag: "ConcurrentChange" },
});

/**
 * A failure that says nothing of a moved state: the server could not be reached.
 */
const unavailable: WriteFailure = new gRun.Unavailable({
  detail: "connection refused",
  phase: "connect",
  retry: "safe",
});

/**
 * The shell run once over a read and a write, counting the writes.
 *
 * @param read - The read's outcome.
 * @param write - The write's outcome.
 * @returns The shell's result and how many writes it sent.
 */
const runOnce = (
  read: Effect.Effect<number, WriteFailure>,
  write: Effect.Effect<string, WriteFailure>,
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
  it.effect("a write refused by a stale constraint answers Stale, naming it, written once", () =>
    Effect.gen(function* staleWrite() {
      const { result, writes } = yield* runOnce(Effect.succeed(1), Effect.fail(stale));

      assert.deepStrictEqual(result, Result.succeed({ _tag: "stale", constraint: staleId }));
      assert.strictEqual(writes, 1);
    }),
  );

  it.effect("a refusal by any other constraint passes as it is", () =>
    Effect.gen(function* otherRefusal() {
      const { result, writes } = yield* runOnce(Effect.succeed(1), Effect.fail(refused));

      assert.deepStrictEqual(result, Result.fail(refused));
      assert.strictEqual(writes, 1);
    }),
  );

  it.effect("any other failure of the write passes as it is", () =>
    Effect.gen(function* other() {
      const { result, writes } = yield* runOnce(Effect.succeed(1), Effect.fail(unavailable));

      assert.deepStrictEqual(result, Result.fail(unavailable));
      assert.strictEqual(writes, 1);
    }),
  );

  it.effect("a read's failure is the caller's, no write sent, even a stale refusal's", () =>
    Effect.gen(function* read() {
      const { result, writes } = yield* runOnce(Effect.fail(stale), Effect.succeed("written"));

      assert.deepStrictEqual(result, Result.fail(stale));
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
