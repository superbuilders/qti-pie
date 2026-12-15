/**
 * Every relation the CAT strata write is named once by the lists that say whether a graded write
 * claims its keys (catStrataWrites, `#ledger/cat-writes.ts`): a session's claims (catClaims), a
 * sitting's (sittingClaims), the latest feeds it puts (catPuts), or unclaimed, keyed by the write's
 * own instant (catUnclaimed). A relation two lists named would be claimed and unclaimed at once.
 *
 * Grizzle Next exposes no transition's write set (a program is its name, layer, parameters and
 * declaration), so the strata's own writes are no oracle here, and nothing holds the lists to them
 * until it does (requested of grizzle: a program's write set).
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { catStrataWrites } from "#ledger/cat-writes.schema.ts";

describe("the CAT strata's claims", () => {
  it("name each relation once, claimed or not", () => {
    assert.strictEqual(new Set(catStrataWrites).size, catStrataWrites.length);
  });
});
