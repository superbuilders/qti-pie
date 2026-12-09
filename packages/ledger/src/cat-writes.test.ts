/**
 * Every relation the CAT strata write (`#ledger/cat-writes.ts` catStrataOf) is named, once, by the
 * lists that say whether a graded write claims its keys (catStrataWrites): a session's claims
 * (catClaims), a sitting's (sittingClaims), the latest feeds it puts (catPuts), or unclaimed, keyed
 * by the write's own instant (catUnclaimed). The strata's writes are read from their own type, the
 * union of the relation names their members write (grizzle's ChangeSet `Writes`), so a relation the
 * strata come to write that no list names fails the typecheck, and so does one a list names that
 * the strata do not write: no claim a racing write makes is ever left out of what the shell answers
 * as stale (`#ledger/grading/shell.ts`).
 *
 * @module
 */
import type * as g from "@bjornpagen/grizzle";
import { assert, describe, expectTypeOf, it } from "@effect/vitest";
import {
  catClaims,
  catPuts,
  catStrataWrites,
  catUnclaimed,
  sittingClaims,
} from "#ledger/cat-writes.ts";
import type { catStrataOf } from "#ledger/cat-writes.ts";

/**
 * The relations a ChangeSet writes, its type's `Writes`.
 */
type WritesOf<C> = C extends g.ChangeSet<infer _S, infer _P, infer W, infer _R> ? W : never;

/**
 * The CAT strata, over the Delivery level.
 */
type Strata = ReturnType<typeof catStrataOf>;

/**
 * Every relation the strata write, both strata's.
 */
type Written = WritesOf<Strata["facts"]> | WritesOf<Strata["reports"]>;

describe("the CAT strata's claims", () => {
  it("name every relation the strata write and no other", () => {
    expectTypeOf<(typeof catStrataWrites)[number]>().toEqualTypeOf<Written>();
  });

  it("name each relation once, claimed or not", () => {
    assert.strictEqual(new Set(catStrataWrites).size, catStrataWrites.length);
    assert.strictEqual(
      catStrataWrites.length,
      catClaims.length + sittingClaims.length + catPuts.length + catUnclaimed.length,
    );
  });
});
