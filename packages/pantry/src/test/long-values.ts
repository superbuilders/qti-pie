/**
 * The long values `qti/long-values.db.test.ts` stores and exports, with PostgreSQL as the judge.
 */
import * as g from "@bjornpagen/grizzle";

/**
 * The UTF-8 bytes of each case's correct response: 433, the served item's; one past what a lone
 * B-tree entry holds of a text as itself; and 64 KiB. Each length is its own case, so each imports
 * one package.
 */
export const longValueLengths = [433, g.keyTextBytes([]) + 1, 65_536] as const;
