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
 * the commit then pins its three digests, the cases', their keys' and their secret's, and carries
 * its list. The
 * pinned keys' digest makes every key change show in the commit. A script's ellipsis is read's
 * pause and is graded as one, like a comma or a colon. Each case's needed reading passes its own
 * key and read's form.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect } from "effect";
import { boxHolds } from "#plate/test/box.ts";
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
 * What a reading gets wrong, by kind: nothing (right), a refusal (principled), or misses (wrong).
 */
const ranks = ["right", "refused", "wrong"] as const;

/**
 * A {@link ranks} member.
 */
type Rank = (typeof ranks)[number];

/**
 * Every shape a reading's misses take in the order's box: right; two principled refusals; an
 * unsourced refusal; and wrong readings that miss critical and absent spans, alone and together.
 */
const shapes: readonly (readonly string[])[] = [
  [],
  ["refused U+0031"],
  ["refused U+0041"],
  ["refused U+0031", "unsourced"],
  ["c0"],
  ["c1"],
  ["a0"],
  ["c0", "c1"],
  ["c0", "a0"],
];

/**
 * The rank of a reading's misses, stated apart from the order's code: none is right, exactly one
 * `refused` miss is a principled refusal, anything else is wrong.
 *
 * @param misses The misses.
 * @returns Its rank.
 */
const rankOf = (misses: readonly string[]): Rank =>
  misses.length === 0
    ? "right"
    : misses.length === 1 && misses[0]?.startsWith("refused") === true
      ? "refused"
      : "wrong";

/**
 * The transitions of the order's box, a floor's rank to today's, each a situation the box must
 * reach.
 */
const transitions = [
  "right to right",
  "right to refused",
  "right to wrong",
  "refused to right",
  "refused to refused",
  "refused to wrong",
  "wrong to right",
  "wrong to refused",
  "wrong to wrong",
] as const;

/**
 * A {@link transitions} member.
 */
type Transition = (typeof transitions)[number];

/**
 * The order's box: today's misses and a floor's, each of {@link shapes}.
 */
const pairs = element(
  ((all) => {
    const [first, ...rest] = all;
    if (first === undefined) {
      throw new Error("the order's box is empty");
    }
    return [first, ...rest] as const;
  })(shapes.flatMap((floor) => shapes.map((today) => ({ floor, today })))),
);

/**
 * The pinned cases and their secret, read once.
 */
const pinned = Effect.runSync(Effect.cached(pinnedCases));

describe("the order of a case's readings", () => {
  it.effect(
    `is right, then a principled refusal, then wrong, a wrong reading worse by each miss its floor lacks: ${String(shapes.length * shapes.length)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(pairs, shapes.length * shapes.length),
        searched(
          ctx,
          exhaust(
            {
              box: "every pair of a floor's misses and today's, each right, a principled or unsourced refusal, or wrong by critical and absent spans alone and together",
              caseHang: Duration.seconds(30),
              coverage: requiredInSpace<Transition>(transitions),
              generator: pairs,
              literal: (drawn) => JSON.stringify(drawn),
              oracle: {
                kind: "specification",
                name: "a principled refusal ranks above a wrong reading and below a right one: wrong audio is the harm, a refusal costs only a recording",
              },
              suite: "plate/speech/read-golden/order",
            },
            ({ floor, today }, c) =>
              Effect.sync(() => {
                const from = rankOf(floor);
                const to = rankOf(today);
                c.note(`${from} to ${to}` satisfies Transition);
                const worse = worseOf(today, floor);
                const lower = ranks.indexOf(to) > ranks.indexOf(from);
                const newMisses = today.filter((miss) => !floor.includes(miss));
                if (from === "wrong" && to === "wrong") {
                  assert.deepStrictEqual(
                    worse,
                    newMisses,
                    "a wrong reading is worse by each miss its floor lacks",
                  );
                } else {
                  assert.strictEqual(
                    worse.length > 0,
                    lower,
                    `${from} to ${to} is worse exactly when it ranks lower`,
                  );
                }
              }),
          ),
        ),
      ),
  );
});

describe("the read-aloud golden", { tags: ["read-aloud-golden"] }, () => {
  it.effect("is the pinned freeze with the pinned keys, and each needed reading is sound", () =>
    Effect.gen(function* () {
      const { cases, secretDigest } = yield* pinned;
      assert.isAbove(cases.length, 0);
      assert.strictEqual(
        new Set(cases.map((c) => c.id)).size,
        cases.length,
        "each case's id is its own",
      );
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
