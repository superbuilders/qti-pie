/**
 * A sitting's child learned from a stored row: the test runtime's start (`startTest`, the one
 * `#ledger/test/result-level.ts` serves as `startTest`), its sitting's child learned from a seat's
 * row (`seatedStartWorkload`) rather than named by the call, compiles under grizzle's borrow check,
 * each statement that reads or writes the learner's unit at the child a query of more than one rule
 * passes on, the sitting's open part (`openPart`, two rules), the windows a sign is read against
 * (`signWindows`, three) and the part clocks it extends (`presenceClocks`, five) among them
 * (`#ledger/sitting-programs.ts`), bound to the unit's key by the seat's key, a parameter, as it is
 * past a query of one rule. metis learns its student's child so (its `ownOpenSitting`), and its
 * start, show, save, answer and lift are no longer refused for the learned child (grizzle
 * `6a84bf56`).
 *
 * Until grizzle `98379d3c` and `6a84bf56` the start was refused (`BorrowRefused`, each fault a key
 * of the learner's unit missing its `child`): `docs/grizzle-findings.md`, "A child learned from a
 * stored row binds no key past a query of more than one rule", fixed there. This test was that
 * finding's witness and is now its regression test.
 *
 * Its positive control comes first: the test runtime's suspension of the same seated sitting
 * (`seatedSuspendWorkload`), its child learned from the seat's row as the start's is and passed on
 * by no query of more than one rule, compiled by the same compile under the same login and
 * snapshot, must compile. A level that refuses every learned child, or the seat's unit itself, such
 * as a lock order that does not rank the seat's unit before the learner's (`UnrankedLock`), refuses
 * the control, so a refused start is the start's own only where the control compiles. Oracle:
 * grizzle's own compile of the login, which refuses a read of a unit no borrow proves. It reads the
 * snapshot the ledger's global setup generates (`grizzle.result.config.ts`) and runs only where a
 * lane names its lease, as every database suite does.
 */
import * as gCompile from "@bjornpagen/grizzle/compile";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { Effect, FileSystem, Option, Schema } from "effect";
import { resultMigrations } from "#ledger/test/result-database.ts";
import {
  SeatedLogin,
  seatedStartWorkload,
  seatedSuspendWorkload,
} from "#ledger/test/result-level.ts";
import { lease } from "#ledger/test/result-suite.ts";

/**
 * A compile's failure as text, its bigints as decimal strings.
 *
 * @param failure The failure.
 * @returns Its JSON.
 */
const failureText = (failure: unknown) =>
  JSON.stringify(failure, (_, value: unknown) =>
    typeof value === "bigint" ? String(value) : value,
  );

describe.skipIf(Option.isNone(lease))("a sitting's child learned from a stored row", () => {
  it.effect(
    "compiles under grizzle's borrow check in the start, its reads past a query of more than one rule bound by the seat's key, as the suspension it learns alike compiles",
    () =>
      Effect.gen(function* learnedChild() {
        const fs = yield* FileSystem.FileSystem;
        const snapshot = yield* Schema.decodeEffect(Schema.fromJsonString(Schema.Unknown))(
          yield* fs.readFileString(`${resultMigrations}/qti/snapshot.json`),
        );
        const control = yield* Effect.result(
          gCompile.compileServed(SeatedLogin, snapshot, [seatedSuspendWorkload]),
        );

        assert.strictEqual(
          control._tag,
          "Success",
          control._tag === "Failure"
            ? `the control, the suspension of the seat's sitting, is refused, so the level, not the start, refuses a learned child: ${failureText(control.failure)}`
            : "",
        );

        const compiled = yield* Effect.result(
          gCompile.compileServed(SeatedLogin, snapshot, [seatedStartWorkload]),
        );

        assert.strictEqual(
          compiled._tag,
          "Success",
          compiled._tag === "Failure"
            ? `the start of the seat's sitting is refused: ${failureText(compiled.failure)}`
            : "",
        );
      }).pipe(Effect.provide(NodeServices.layer)),
  );
});
