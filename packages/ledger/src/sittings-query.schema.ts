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
import type * as gSchema from "@bjornpagen/grizzle/schema";
import type { SittingKey } from "#ledger/keys.schema.ts";

/** The heading a query's bound source has: its projection's. */
type HeadOf<Q> = Q extends { readonly bind: (...args: never) => { readonly heading: infer H } } ? H : never;

/** The names of a program's parameters. */
type ParamNames<Q> = Q extends { readonly params: infer P } ? keyof P : never;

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
export type SittingsQuery<Q extends gSchema.AnyQueryProgram> = Q &
  (IsSittingHead<HeadOf<Q>> extends true
    ? unknown
    : { readonly "a sittings query's head is exactly { stage: SittingKey }, no learner column": never });

/** Whether a heading is exactly the part heading: `stage`, of the sitting key's type, and `part`, a natural. */
type IsPartHead<H> =
  Same<keyof H, "stage" | "part"> extends true
    ? H extends {
        readonly part: { readonly ty: (typeof gSchema.natural)["ty"] };
        readonly stage: { readonly ty: (typeof SittingKey)["ty"] };
      }
      ? true
      : false
    : false;

/**
 * A served query whose head is exactly the part heading (`#ledger/sitting-queries.schema.ts` partHeading): a sitting's
 * part by its key and the part's place (`TestPart.start`), the parts a read of a close reads the ends of. Any other
 * head is refused at the call by the property it is missing, which names the rule.
 */
export type PartsQuery<Q extends gSchema.AnyQueryProgram> = Q &
  (IsPartHead<HeadOf<Q>> extends true
    ? unknown
    : { readonly "a parts query's head is exactly { stage: SittingKey, part: natural }, no learner column": never });

/**
 * What a served read over a sitting is built from: the application's sittings query ({@link SittingsQuery}) and the
 * layer its reads are declared at, at or above both delivery's layer and the sittings query's (metis's `Sitting`
 * layer, or its top), which reaches delivery's relations, the learner's binding and the sittings query alike. A grizzle
 * query names no layer of its own, so the source states it.
 */
export interface SittingsSource<N extends string, S extends gSchema.AnyQueryProgram> {
  readonly layer: gSchema.Layer<N>;
  readonly sittings: SittingsQuery<S>;
}

/**
 * A {@link SittingsSource} with the parts a read of a close reads ({@link PartsQuery}). The two queries' parameters
 * are the read's, the sittings query's first, so a name both declare is a tsc error here, never two parameters merged.
 */
export interface SittingPartsSource<N extends string, S extends gSchema.AnyQueryProgram, P extends gSchema.AnyQueryProgram>
  extends SittingsSource<N, S> {
  readonly parts: PartsQuery<P> &
    ([ParamNames<S> & ParamNames<P>] extends [never]
      ? unknown
      : { readonly "a parts query's parameters are named apart from its sittings query's": never });
}

/**
 * The rows of a query bound at a read's parameters, as a rule's atom reads them: a source of the query's head that
 * reads no variable of the rule, as a relation parameter's rows are.
 */
export type RowsOf<Q> = Omit<gSchema.RelationParam<HeadOf<Q> extends gSchema.Heading ? HeadOf<Q> : never>, "param">;

/**
 * A served query's rows at a read's parameters: the query bound with each of its parameters to the read's parameter
 * of the same name, which the read declares (its parameters spread the query's first).
 *
 * @param query - The served query, of scalar parameters alone.
 * @param params - The reading rule's parameters, by name.
 * @returns The rows, for the rule's atoms.
 */
export const rowsAt = <Q extends { readonly params: gSchema.ParamSpecs; readonly bind: (...args: never) => object }>(
  query: Q,
  params: Readonly<Record<string, unknown>>,
): RowsOf<Q> => {
  const bind = query.bind as unknown as (args: Readonly<Record<string, unknown>>) => RowsOf<Q>;

  return bind(Object.fromEntries(Object.keys(query.params).map((name) => [name, params[name]])));
};

/** The rows of the sittings a read is over, as its rules read them: a sitting by its key, of the session's learner. */
export type SittingRows = Omit<gSchema.RelationParam<{ readonly stage: gSchema.FieldType<(typeof SittingKey)["ty"]> }>, "param">;

/** The rows of the parts a read of a close is over: a sitting's part by its key and the part's place. */
export type PartRows = Omit<
  gSchema.RelationParam<{
    readonly part: gSchema.FieldType<(typeof gSchema.natural)["ty"]>;
    readonly stage: gSchema.FieldType<(typeof SittingKey)["ty"]>;
  }>,
  "param"
>;

/**
 * A sittings query's rows at a read's parameters ({@link rowsAt}), as {@link SittingRows}: its head is exactly the
 * sitting heading by its type ({@link SittingsQuery}), which a generic query's bound type does not state.
 *
 * @param sittings - The sittings query.
 * @param params - The reading rule's parameters, by name.
 * @returns The rows.
 */
export const sittingRowsAt = <S extends gSchema.AnyQueryProgram>(
  sittings: SittingsQuery<S>,
  params: Readonly<Record<string, unknown>>,
): SittingRows => rowsAt(sittings as unknown as BindableQuery, params) as unknown as SittingRows;

/**
 * A parts query's rows at a read's parameters ({@link rowsAt}), as {@link PartRows}: its head is exactly the part
 * heading by its type ({@link PartsQuery}).
 *
 * @param parts - The parts query.
 * @param params - The reading rule's parameters, by name.
 * @returns The rows.
 */
export const partRowsAt = <P extends gSchema.AnyQueryProgram>(
  parts: PartsQuery<P>,
  params: Readonly<Record<string, unknown>>,
): PartRows => rowsAt(parts as unknown as BindableQuery, params) as unknown as PartRows;

/** A served query as {@link rowsAt} binds it. */
type BindableQuery = { readonly params: gSchema.ParamSpecs; readonly bind: (...args: never) => object };
