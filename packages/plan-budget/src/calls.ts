/**
 * A student action's calls, as a declaration states them: each a served program's call through the
 * composition's own runtime, its failure the action's (`StudentCallFailed`), named by the call and
 * rendered by Effect. A call's defect or interruption is no failure of the action's: it passes as
 * it is, so the run ends by it rather than recording it as a call refused.
 *
 * @module
 */
import type * as gClient from "@bjornpagen/grizzle/client";
import { Cause, Effect } from "effect";
import { CallWatch, StudentCallFailed } from "#plan-budget/actions.ts";

/**
 * A call's failure, as the action's: the call and Effect's rendering of the failure.
 *
 * @param call - The call.
 * @returns The failure's mapping.
 */
const failedAs =
  (call: string) =>
  (failure: unknown): StudentCallFailed =>
    StudentCallFailed.make({ call, outcome: Cause.pretty(Cause.fail(failure)).slice(0, 400) });

/**
 * A read: its answer, or its failure as the action's, its defect or interruption passing as it is;
 * inside a measurement, watched as one call (`CallWatch`).
 *
 * @param call - The program's name.
 * @param effect - The call.
 * @returns The call's answer.
 */
export const read = <A, E, R>(call: string, effect: Effect.Effect<A, E, R>) =>
  CallWatch.pipe(Effect.flatMap((watch) => watch(call, Effect.mapError(effect, failedAs(call)))));

/**
 * A write that must be accepted: its outcome, or the action's failure, a refusal among them, and
 * `unchanged` too, a write that found its child not in the state it needs (a sitting that is not
 * there), so no action is measured over a call that wrote nothing.
 *
 * @param call - The program's name.
 * @param effect - The call.
 * @returns The write's outcome.
 */
export const accepted = <A extends { readonly _tag: string }, E, R>(
  call: string,
  effect: Effect.Effect<A, E, R>,
) =>
  Effect.filterOrFail(
    read(call, effect),
    (outcome) => outcome._tag === "accepted",
    (outcome) => StudentCallFailed.make({ call, outcome: outcome._tag }),
  );

/**
 * A write that must be accepted, or stand unchanged where its facts are already held: content a run
 * before published, whose closed facts the installation holds.
 *
 * @param call - The program's name.
 * @param effect - The call.
 * @returns The write's outcome.
 */
export const acceptedOrHeld = <A extends { readonly _tag: string }, E, R>(
  call: string,
  effect: Effect.Effect<A, E, R>,
) =>
  Effect.filterOrFail(
    read(call, effect),
    (outcome) => outcome._tag === "accepted" || outcome._tag === "unchanged",
    (outcome) => StudentCallFailed.make({ call, outcome: outcome._tag }),
  );

/**
 * The counts of a write's outcome, as its failure states them.
 *
 * @param counts - The outcome's counts.
 * @returns Each relation's added, put and deleted rows.
 */
const countsText = (counts: gClient.WrittenCounts<string>): string => {
  const entries = Object.entries(counts);
  return entries.length === 0
    ? "none"
    : entries
        .map(
          ([relation, { added, deleted, put }]) =>
            `${relation} +${String(added)} ~${String(put)} -${String(deleted)}`,
        )
        .join(", ");
};

/**
 * A write accepted with its effect: a row of `relation` added or put, the fact the write exists to
 * state (an answer's attempt, a take's sitting). Any other outcome is the action's failure:
 * `unchanged`, and an acceptance that wrote other rows but none of `relation`, so a measured write
 * is one that did what its action names.
 *
 * @param call - The program's name.
 * @param relation - The relation the write must add a row of or put one in, as its counts name it.
 * @param effect - The call.
 * @returns The write's outcome.
 */
export const wrote = <Reads, W extends string, E, R>(
  call: string,
  relation: NoInfer<W>,
  effect: Effect.Effect<gClient.WriteOutcome<Reads, W>, E, R>,
) =>
  Effect.flatMap(read(call, effect), (outcome) =>
    outcome._tag === "accepted" &&
    outcome.counts[relation].added + outcome.counts[relation].put > 0n
      ? Effect.succeed(outcome)
      : Effect.fail(
          StudentCallFailed.make({
            call,
            outcome:
              outcome._tag === "accepted"
                ? `accepted with no row of ${relation} (counts ${countsText(outcome.counts)})`
                : outcome._tag,
          }),
        ),
  );

/**
 * A database handle opened, its calls `f`'s: the handle's opening failure the action's.
 *
 * @param open - The handle's opening (`Db.open(role, …)`).
 * @param f - The calls.
 * @returns What `f` answers.
 */
export const opened = <D, A, E, R1, R2>(
  open: Effect.Effect<D, E, R1>,
  f: (db: D) => Effect.Effect<A, StudentCallFailed, R2>,
) => Effect.flatMap(read("Db.open", open), f);
