/**
 * The witness of a grizzle finding (`docs/grizzle-findings.md`, "A child learned from a stored row
 * binds no key past a query of more than one rule"): the test runtime's start (`startTest`, the
 * one `#ledger/test/result-level.ts` serves as `startTest`), its sitting's child learned from a
 * stored row (`seatedStartWorkload`, a seat's) rather than named by the call, is refused by
 * grizzle's compile of the login (`BorrowRefused`): each statement that reads or writes the
 * learner's unit at the child a query of more than one rule passes on, the sitting's open part
 * (`openPart`, two rules), the windows a sign is read against (`signWindows`, three) and the part
 * clocks it extends (`presenceClocks`, five) among them (`#ledger/sitting-programs.ts`), is judged
 * to bind no key of the unit, though the seat's key, a parameter, determines the child, as it does
 * past a query of one rule. metis learns its student's child so (its `ownOpenSitting`), and its
 * start, show, save, answer and lift are refused alike.
 *
 * Its positive control comes first: the test runtime's suspension of the same seated sitting
 * (`seatedSuspendWorkload`), its child learned from the seat's row as the start's is and passed on
 * by no query of more than one rule, compiled by the same compile under the same login and
 * snapshot, must compile. A level that refuses every learned child, whatever the rules that pass
 * it on, or that refuses the seat's unit itself, such as a lock order that does not rank the
 * seat's unit before the learner's (`UnrankedLock`), refuses the control too, so the start's
 * refusal is the finding's only where the control compiles.
 *
 * The test expects to fail: it fails exactly when the control compiles and grizzle refuses the
 * start for the finding's reason, every fault of every refused member a key of the learner's unit
 * missing its `child`, and the start the one member refused (grizzle's `BorrowRefused` states at
 * least one refused member, each with at least one fault, so neither `every` holds of nothing), so
 * it passes only while the finding stands. A control refused, a compile that admits the start, the
 * finding fixed, or one that refuses it for any other reason succeeds, and the test fails, the
 * reason left on it as an annotation. It reads the snapshot the ledger's global setup generates
 * (`grizzle.result.config.ts`) and runs only where a lane names its lease, as every database suite
 * does.
 */
import * as gCompile from "@bjornpagen/grizzle/compile";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { describe, it } from "@effect/vitest";
import { Data, Effect, FileSystem, Option, Schema } from "effect";
import { resultMigrations } from "#ledger/test/result-database.ts";
import {
  SeatWitness,
  seatedStartWorkload,
  seatedSuspendWorkload,
} from "#ledger/test/result-level.ts";
import { lease } from "#ledger/test/result-suite.ts";

/**
 * The finding standing: grizzle's refusal of the start, every fault of it a key of the learner's
 * unit its child missing.
 */
class LearnedChildUnbound extends Data.TaggedError("LearnedChildUnbound")<{
  readonly faults: string;
}> {}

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
  it.effect.fails(
    "is refused by grizzle's borrow check of the start, its reads past a query of more than one rule unbound, while the suspension it learns alike compiles",
    (ctx) =>
      Effect.gen(function* learnedChild() {
        const fs = yield* FileSystem.FileSystem;
        const snapshot = yield* Schema.decodeEffect(Schema.fromJsonString(Schema.Unknown))(
          yield* fs.readFileString(`${resultMigrations}/qti/snapshot.json`),
        );
        const control = yield* Effect.result(
          gCompile.compileServed(SeatWitness, snapshot, [seatedSuspendWorkload]),
        );

        if (control._tag === "Failure") {
          yield* Effect.promise(() =>
            ctx.annotate(
              `the control, the suspension of the seat's sitting, is refused, so the witness's level, not the finding, is what refuses a learned child: ${failureText(control.failure)}`,
            ),
          );
          return;
        }
        const compiled = yield* Effect.result(
          gCompile.compileServed(SeatWitness, snapshot, [seatedStartWorkload]),
        );

        if (compiled._tag === "Success") {
          yield* Effect.promise(() =>
            ctx.annotate("the start compiles: the finding is fixed, and this witness goes"),
          );
          return;
        }
        const { error } = compiled.failure;
        const reason = error._tag === "CompileError" ? error.reason : undefined;

        if (
          reason?._tag === "BorrowRefused" &&
          reason.refused.every(
            ({ faults, member }) =>
              member.member === "startTest" &&
              faults.every(
                (fault) =>
                  fault.kind === "key" &&
                  fault.unit === "Learner" &&
                  fault.missing.includes("child"),
              ),
          )
        ) {
          return yield* new LearnedChildUnbound({
            faults: reason.refused
              .flatMap(({ faults }) =>
                faults.map((fault) => `statement ${String(fault.statement)} ${fault.relation}`),
              )
              .join(", "),
          });
        }
        yield* Effect.promise(() =>
          ctx.annotate(
            `the start is refused for another reason, so the finding is not known to stand: ${failureText(compiled.failure)}`,
          ),
        );
      }).pipe(Effect.provide(NodeServices.layer)),
  );
});
