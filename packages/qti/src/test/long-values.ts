/**
 * The long values `qti/long-values.db.test.ts` stores and exports, with PostgreSQL as the judge,
 * and the table sites whose identifier keys it holds to their bound.
 */
import * as gSchema from "@bjornpagen/grizzle/schema";

/**
 * The UTF-8 bytes of each case's correct response: 433, the served item's; one past what a lone
 * B-tree entry holds of a text as itself; and 64 KiB. Each length is its own case, so each imports
 * one package.
 */
export const longValueLengths = [433, __v1_g_keyTextBytes__awaits_port(/* v1: g.keyTextBytes([]) */) + 1, 65_536] as const;

/**
 * Where an item's identifier-typed declarations hold a key a table keys: a response declaration's
 * mapping as a map entry's `map-key`, or an outcome declaration's match table as an entry's
 * `target-value`.
 */
export const keyedSites = ["map-key", "target-value"] as const;
