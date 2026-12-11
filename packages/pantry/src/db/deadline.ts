/**
 * Where a deadline is stated for pantry's calls. Every grizzle call (`once`, `explain`, `measure`)
 * requires `CallDeadline`, which only a request's boundary provides (grizzle CONN-DEADLINE): the
 * library's functions carry the requirement in their types and provide none, and a boundary, the
 * command line, a harness or a test, binds each call it makes. A call of a login ends at its
 * login's SLA anyway (its served file's `sla`, the role's `transaction_timeout`), so a boundary
 * whose request is one call binds it by that very SLA ({@link loginSlaOf}), never a number of its
 * own.
 *
 * @module
 */
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { Duration, type Effect, Result } from "effect";
import type { ImportCalls, Named } from "#pantry/import/package.ts";

/**
 * A boundary's binding of one call: the call with its deadline provided, so it requires none.
 */
export type CallBound = <A, E, R>(
  call: Effect.Effect<A, E, R>,
) => Effect.Effect<A, E, Exclude<R, gRuntime.CallDeadline>>;

/**
 * The SLA a login's served file states, the most one call of it may take, as grizzle's `Sla`.
 *
 * @param login - A served login.
 * @param login.file - Its served file.
 * @param login.file.sla - The SLA it states.
 * @param login.file.sla.millis - Its milliseconds.
 * @returns The SLA.
 */
export const loginSlaOf = (login: {
  readonly file: { readonly sla: { readonly millis: number } };
}): gRuntime.Sla => Result.getOrThrow(gRuntime.Sla.parse(Duration.millis(login.file.sla.millis)));

/**
 * Each call bound by `sla`, its own deadline minted as it runs.
 *
 * @param sla - The bound of one call.
 * @returns The binding.
 */
export const boundBy =
  (sla: gRuntime.Sla): CallBound =>
  (call) =>
    gRuntime.Deadline.provide(sla)(call);

/**
 * An import's calls, each bound at the boundary that makes them ({@link boundBy}).
 *
 * @param calls - The import's calls, each requiring a deadline.
 * @param bound - The boundary's binding of one call.
 * @returns The calls, each with its deadline.
 */
export const boundImportCalls = <P extends Named>(
  calls: ImportCalls<P>,
  bound: CallBound,
): ImportCalls<P, never> => ({
  itemTraits: (itemPackages) => bound(calls.itemTraits(itemPackages)),
  storedContent: (digests) => bound(calls.storedContent(digests)),
  write: (insert, packages) => bound(calls.write(insert, packages)),
});
