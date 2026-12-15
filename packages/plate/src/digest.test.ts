/**
 * The keyed digest pinned to the bit: HMAC-SHA-256 (RFC 2104) of a key's UTF-8 bytes over the
 * fields' UTF-8 bytes joined by U+001F. The oracle is RFC 4231's own test vectors; two vectors more
 * fix the ledger's `orderingRank` message (`ordering` ␟ the package's 64 hex digits ␟ an item ref's
 * identifier, under a decision seed), one of them non-ASCII. The ledger computes the same digest in
 * PostgreSQL (`@qti-pie/ledger/ordering.schema.ts` keyedDigest, a stored rank's, ShuffleRank's, and
 * recomputed live by the CAT reads), so these are the bytes it holds too: a change of either
 * primitive goes red here, before any stored rank disagrees with a recomputed one.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { keyedDigest } from "#plate/digest.ts";

/**
 * A digest's lowercase hex.
 */
const hexOf = (key: string, fields: readonly string[]): string =>
  keyedDigest(key, fields).toString("hex");

describe("keyedDigest", () => {
  it("is HMAC-SHA-256: RFC 4231's test cases 1 and 2", () => {
    assert.strictEqual(
      hexOf("\u000b".repeat(20), ["Hi There"]),
      "b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7",
    );
    assert.strictEqual(
      hexOf("Jefe", ["what do ya want for nothing?"]),
      "5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843",
    );
  });

  it("gives the ledger's ordering ranks their pinned bytes", () => {
    assert.strictEqual(
      hexOf("00000000-0000-4000-8000-000000000001", ["ordering", "ab".repeat(32), "item-1"]),
      "0c7d350e860f8b9106c5115268569abd4298ed85154deebfd1a3bc72a3131546",
    );
    assert.strictEqual(
      hexOf("7f3c2a10-5b6e-4d8f-9a21-c4e5f6a7b8c9", [
        "ordering",
        "0123456789abcdef".repeat(4),
        "choice_été",
      ]),
      "18db959d4dbdd828a1e27aca52971e3967d96f04c204920014fa34755650e5f1",
    );
  });
});
