/**
 * The ledger's scalar types: QTI's float ({@link QtiFloat}), and the one cell every value of the
 * ledger is held in ({@link QtiValue}), typed by pantry's `BaseType` roster, its integers exact at
 * any size (grizzle's `exactInteger`).
 */







/**
 * One single as the ledger holds it on the host, a {@link QtiValue}'s value: its tag, the base type,
 * and its arm's fields (`{ tag: "pair", greatest: "B", least: "A" }`).
 */
import { QtiValue } from "#ledger/scalars.schema.ts"
/**
 * A field type's host value as a row carries it: a float's a `number` (grizzle Next's wire decodes `float8` and
 * `float4` cells to numbers, run/wire.ts float8, while a float literal's `of` takes its text), a timestamp's a
 * `bigint` of microseconds since the Unix epoch (run/wire.ts timestamp and run/json.ts read its text to one, while a
 * timestamp literal's `of` takes text), any other what its `of` takes (grizzle's own reading of a host, rule.ts
 * HostOf).
 */
type HostOfField<F> = F extends { readonly ty: readonly ["prim", "float8" | "float4"] }
  ? number
  : F extends { readonly ty: readonly ["prim", "timestamp"] }
    ? bigint
    : F extends { readonly of: (value: infer V) => unknown }
      ? V
      : never;

/**
 * A host value of a sum (`g.sum`) whose arms are `Arms`: its tag and that arm's fields, each at its host value. Next's
 * schema API states no sum host type (generated modules do), so the ledger's own code reads it from the arms.
 */
export type SumValueOf<Arms> = {
  readonly [K in keyof Arms & string]: { readonly tag: K } & {
    readonly [F in keyof Arms[K]]: HostOfField<Arms[K][F]>;
  };
}[keyof Arms & string];

/**
 * One single as the ledger holds it on the host, a {@link QtiValue}'s value.
 */
export type QtiSingle = SumValueOf<typeof QtiValue.arms>;
