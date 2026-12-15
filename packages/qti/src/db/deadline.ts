/**
 * Where a deadline is stated for pantry's calls. Every grizzle call (`R.read`, `R.write`, `R.load`)
 * requires grizzle's `Deadline`, which only a request's boundary provides (`Deadline.within`): the
 * library's functions carry the requirement in their types and provide none, and a boundary, the
 * command line, a harness or a test, binds each call it makes. A call of a login role ends at its
 * deadline anyway (the generated login's `slaMillis`, the role's `transaction_timeout`), so a
 * boundary whose request is one call binds it by that very bound ({@link loginSlaOf}), never a
 * number of its own.
 *
 * @module
 */
import * as gRun from "@bjornpagen/grizzle/run";
import { Duration, type Effect } from "effect";
import type { ImportCalls } from "#qti/import/package.ts";

/**
 * A boundary's binding of one call: the call with its deadline provided, so it requires none.
 */
export type CallBound = <A, E, R>(
  call: Effect.Effect<A, E, R>,
) => Effect.Effect<A, E, Exclude<R, gRun.Deadline>>;

/**
 * The bound a generated login states, the most one call of it may take (`slaMillis`, the login
 * role's declared deadline).
 *
 * @param login - A generated login.
 * @param login.slaMillis - Its bound on one call, in milliseconds.
 * @returns The bound.
 */
export const loginSlaOf = (login: { readonly slaMillis: number }): Duration.Duration =>
  Duration.millis(login.slaMillis);

/**
 * Each call bound by `sla`, its own deadline minted as it runs.
 *
 * @param sla - The bound of one call.
 * @returns The binding.
 */
export const boundBy =
  (sla: Duration.Duration): CallBound =>
  (call) =>
    gRun.Deadline.within(sla)(call);

/**
 * An import's calls, each bound at the boundary that makes them ({@link boundBy}).
 *
 * @param calls - The import's calls, each requiring a deadline.
 * @param bound - The boundary's binding of one call.
 * @returns The calls, each with its deadline, requiring what else they did (the uploader's login's
 *   session).
 */
export const boundImportCalls = <P, Rq>(
  calls: ImportCalls<P, Rq>,
  bound: CallBound,
): ImportCalls<P, Exclude<Rq, gRun.Deadline>> => ({
  itemTraits: (itemPackages) => bound(calls.itemTraits(itemPackages)),
  storedContent: (digests) => bound(calls.storedContent(digests)),
  storedPackages: (names) => bound(calls.storedPackages(names)),
  write: (insert, packages) => bound(calls.write(insert, packages)),
});
