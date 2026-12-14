/**
 * The sittings a read factory is built over: a served query of the application's whose head is exactly the sitting
 * heading (`#ledger/sitting-queries.schema.ts` sittingHeading, `{ stage }`), each a sitting of the session's own
 * learner (metis's claim-pinned `sessionOpenSitting`). A read takes it at its construction, not as a relation parameter
 * (a served query's relation parameter is bound to no query: `.bind` gives a source, not a served query), and its
 * served parameters are the sittings query's with the read's own after them. The head is held exactly by type: a column
 * beside `stage`, the learner's among them, is a tsc error at the factory's call, so no query carrying a learner can be
 * passed, and a read's learner is the session's alone, pinned (`learnerPinOf`).
 *
 * @module
 */
import type * as g from "@bjornpagen/grizzle/schema";
import type { SittingKey } from "#ledger/keys.schema.ts";

/** The heading a query's bound source has: its projection's. */
type HeadOf<Q> = Q extends { readonly bind: (...args: never) => { readonly heading: infer H } } ? H : never;

/** Whether two types are each other's. */
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;

/** Whether a heading is exactly the sitting heading: `stage` alone, of the sitting key's type. */
type IsSittingHead<H> =
  Same<keyof H, "stage"> extends true
    ? H extends { readonly stage: { readonly ty: (typeof SittingKey)["ty"] } }
      ? true
      : false
    : false;

/**
 * A served query whose head is exactly the sitting heading; any other is refused at the call by the property it is
 * missing, which names the rule.
 */
export type SittingsQuery<Q extends g.AnyQueryProgram> = Q &
  (IsSittingHead<HeadOf<Q>> extends true
    ? unknown
    : { readonly "a sittings query's head is exactly { stage: SittingKey }, no learner column": never });
