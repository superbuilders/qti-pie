/**
 * Every relation the CAT strata write (`#ledger/cat-writes.ts` catStrataOf) is named, once, by the
 * lists that say whether a graded write claims its keys (catStrataWrites): a session's claims
 * (catClaims), a sitting's (sittingClaims), the latest feeds it puts (catPuts), or unclaimed, keyed
 * by the write's own instant (catUnclaimed). The strata's writes are read from their own type, the
 * union of the stored relations their outcome counts (grizzle's `OutcomeOf`), so a relation the
 * strata come to write that no list names fails the typecheck, and so does one a list names that
 * the strata do not write: no claim a racing write makes is ever left out of what the shell answers
 * as stale (`#ledger/grading/shell.ts`).
 *
 * @module
 */
import type * as gRuntime from "@bjornpagen/grizzle/runtime";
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
 * The stored relations a ChangeSet writes, the keys of its accepted outcome's counts (grizzle's
 * `OutcomeOf`), one per relation it writes.
 */
type WritesOf<C> = keyof Extract<gRuntime.OutcomeOf<C>, { readonly _tag: "accepted" }>["counts"];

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
