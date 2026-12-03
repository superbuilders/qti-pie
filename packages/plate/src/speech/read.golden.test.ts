/**
 * The read-aloud golden: every pinned case of the read-aloud bench read by {@link read} and held
 * to its floor, as `src/test/read-golden.ts` states the cases, their pin and their grading.
 *
 * A case's floor is its reading when it was frozen: its lock and what it got wrong. Readings are
 * ordered right, then a refusal, then wrong (worseOf): wrong audio is the harm, a refusal costs
 * only a recording, so a wrong case that read now refuses is no worse, and a right one is. Today's
 * reading must equal it exactly, so any change to any case's reading fails: a right one's words,
 * marks, letter case or extra material, and a pending one's, better or worse. A change that is
 * meant is accepted only by a new freeze (`pnpm run read-golden freeze`), which refuses a dropped
 * case, an unnamed key change and any case that reads worse than its floor, and lists every change;
 * the commit then pins its two digests, the cases' and their keys', and carries its list. The
 * pinned keys' digest makes every key change show in the commit. A script's ellipsis is read's
 * pause and is graded as one, like a comma or a colon. Each case's needed reading passes its own
 * key and read's form.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import {
  formMissesOf,
  keyMissesOf,
  keysDigestOf,
  pinnedCases,
  readGoldenKeysDigest,
  readGoldenSecretDigest,
  readingOf,
  worseOf,
} from "#plate/test/read-golden.ts";

/**
 * The pinned cases and their secret, read once.
 */
const pinned = Effect.runSync(Effect.cached(pinnedCases));

describe("the read-aloud golden", { tags: ["read-aloud-golden"] }, () => {
  it.effect("is the pinned freeze with the pinned keys, and each needed reading is sound", () =>
    Effect.gen(function* () {
      const { cases, secretDigest } = yield* pinned;
      assert.isAbove(cases.length, 0);
      assert.strictEqual(
        secretDigest,
        readGoldenSecretDigest,
        "the freeze's secret is not the pinned one",
      );
      assert.strictEqual(
        keysDigestOf(cases),
        readGoldenKeysDigest,
        "the cases' keys are not the pinned keys",
      );
      for (const c of cases) {
        assert.deepStrictEqual(
          [...keyMissesOf(c, c.needed), ...formMissesOf(c.needed)],
          [],
          `${c.id}'s needed reading fails its own key or read's form`,
        );
      }
    }),
  );

  it.effect("reads every case exactly as its floor", () =>
    Effect.gen(function* () {
      const { cases, secret } = yield* pinned;
      const worse: string[] = [];
      const changed: string[] = [];
      for (const c of cases) {
        const { lock, misses, script } = readingOf(c, secret);
        const added = worseOf(misses, c.floor.misses);
        const same =
          lock === c.floor.lock &&
          misses.length === c.floor.misses.length &&
          misses.every((miss, at) => miss === c.floor.misses[at]);
        if (added.length > 0) {
          worse.push(
            `${c.id} (${c.group} ${c.cls}) reads worse than its floor ${JSON.stringify(c.floor.misses)}, it misses ${JSON.stringify(added)}: ${JSON.stringify(script)}`,
          );
        } else if (!same) {
          changed.push(
            `${c.id} (${c.group} ${c.cls}) misses ${JSON.stringify(misses)}, its floor ${JSON.stringify(c.floor.misses)}: ${JSON.stringify(script)}`,
          );
        }
      }
      assert.deepStrictEqual(worse, [], "regressions: fix the reading; no freeze accepts them");
      assert.deepStrictEqual(
        changed,
        [],
        "readings that differ from their floor: if the change is meant, re-freeze with pnpm run read-golden freeze, review the changes it lists, and pin its digest",
      );
    }),
  );
});
