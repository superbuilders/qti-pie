/**
 * The ledger's scalar types: QTI's float ({@link QtiFloat}), and the one cell every value of the
 * ledger is held in ({@link QtiValue}), typed by pantry's `BaseType` roster, its integers exact at
 * any size (grizzle's `exactInteger`).
 */
import * as g from "@bjornpagen/grizzle/schema";







/**
 * One single as the ledger holds it on the host, a {@link QtiValue}'s value: its tag, the base type,
 * and its arm's fields (`{ tag: "pair", greatest: "B", least: "A" }`).
 */
import { QtiValue } from "./scalars.schema.ts"
export * from "./scalars.schema.ts"

/** A field type's host value: what its `of` takes (grizzle's own reading of a host, rule.ts HostOf). */
type HostOfField<F> = F extends { readonly of: (value: infer V) => unknown } ? V : never;

/** The arms of {@link QtiValue}, by tag. */
type QtiArms = typeof QtiValue.arms;

export type QtiSingle = {
  readonly [K in keyof QtiArms & string]: { readonly tag: K } & {
    readonly [F in keyof QtiArms[K]]: HostOfField<QtiArms[K][F]>;
  };
}[keyof QtiArms & string];
