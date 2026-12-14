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

export type QtiSingle = g.VariantValueOf<typeof QtiValue.arms>;
