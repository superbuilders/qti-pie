/**
 * The typo policy `unit-near` and `phrase-distance` share (`#processing/alpha/typo.ts`), held to a
 * second statement of it written here (G38): an optimal string alignment distance computed whole,
 * and the allowance by the target's length as composable-operators.md states it (0 below 4
 * letters, 1 for 4 to 8, 2 for 9 or more), a typed word of fewer than 3 letters or another first
 * letter given none, and a 4-letter target's typo only a permutation of it. Both operators call
 * `typoDistance` for their typo and `editDistance` for their rivals, so this bound is theirs.
 */
import { explore, drawn } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { array, characterOf, element, int, string } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { boundedShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect } from "effect";
import { charsOf } from "#processing/alpha/text.ts";
import { editDistance, typoDistance } from "#processing/alpha/typo.ts";

/**
 * Letters a target and its edits are written in: few, so swaps and repeats are common.
 */
const letters = ["a", "b", "c", "d", "é"] as const;

/**
 * One edit of a word: what it does, where (taken modulo the word's length), and the letter it
 * writes.
 */
interface Edit {
  readonly at: number;
  readonly letter: string;
  readonly op: "delete" | "insert" | "substitute" | "swap";
}

/**
 * A target of 3 to 12 letters and up to 3 edits that make the typed word from it.
 */
const cases: Gen<{ readonly edits: readonly Edit[]; readonly target: string }> = (source) => ({
  edits: source.draw(
    array(
      (each) => ({
        at: each.draw(int(0, 12)),
        letter: each.draw(characterOf(letters)),
        op: each.draw(element(["delete", "insert", "substitute", "swap"])),
      }),
      { max: 3, min: 0 },
    ),
  ),
  target: source.draw(string(characterOf(letters), { max: 12, min: 3 })),
});

/**
 * A word with one edit made.
 *
 * @param chars - The word's characters.
 * @param edit - The edit.
 * @returns The edited characters.
 */
const edited = (chars: readonly string[], edit: Edit): readonly string[] => {
  const at = chars.length === 0 ? 0 : edit.at % chars.length;
  switch (edit.op) {
    case "delete": {
      return chars.toSpliced(at, 1);
    }
    case "insert": {
      return chars.toSpliced(at, 0, edit.letter);
    }
    case "substitute": {
      return chars.toSpliced(at, 1, edit.letter);
    }
    case "swap": {
      const next = chars[at + 1];
      const here = chars[at];

      return next === undefined || here === undefined ? chars : chars.toSpliced(at, 2, next, here);
    }
  }
};

/**
 * The optimal string alignment distance, computed over the whole table with no bound.
 *
 * @param a - One word's characters.
 * @param b - The other's.
 * @returns The distance.
 */
const osa = (a: readonly string[], b: readonly string[]): number => {
  const table: number[][] = [Array.from({ length: b.length + 1 }, (_, j) => j)];
  const at = (i: number, j: number): number => table[i]?.[j] ?? 0;
  for (const [i, x] of a.entries()) {
    const row = [i + 1];
    for (const [j, y] of b.entries()) {
      const swapped =
        i > 0 && j > 0 && x === b[j - 1] && a[i - 1] === y
          ? at(i - 1, j - 1) + 1
          : Number.POSITIVE_INFINITY;
      row.push(
        Math.min(at(i, j + 1) + 1, (row[j] ?? 0) + 1, at(i, j) + (x === y ? 0 : 1), swapped),
      );
    }
    table.push(row);
  }

  return at(a.length, b.length);
};

/**
 * The allowance, as composable-operators.md states it.
 *
 * @param length - The target's length.
 * @returns The allowance.
 */
const allowance = (length: number): number => {
  if (length < 4) {
    return 0;
  }

  return length <= 8 ? 1 : 2;
};

/**
 * The typo the policy gives a typed word against a target, stated apart from `typoDistance`.
 *
 * @param typed - The typed word's characters.
 * @param target - The target's characters.
 * @returns The distance, or none.
 */
const expectedTypo = (typed: readonly string[], target: readonly string[]): number | undefined => {
  const d = osa(typed, target);
  const permutation =
    typed.length === target.length && typed.toSorted().join("") === target.toSorted().join("");

  return typed.length >= 3 &&
    typed[0] === target[0] &&
    d <= allowance(target.length) &&
    (target.length !== 4 || permutation)
    ? d
    : undefined;
};

describe("the typo policy", () => {
  it.effect(
    "gives a typed word its edit count exactly within the target's allowance, and the bounded distance is the distance up to its bound (G38)",
    (ctx) =>
      Effect.asVoid(
        searched(
          ctx,
          explore(
            {
              caseHang: Duration.seconds(30),
              coverage: noCoverage,
              draw: drawn(cases),
              floor: 1000,
              kept: [],
              literal: (drawnCase) => JSON.stringify(drawnCase),
              oracle: {
                kind: "second-implementation",
                name: "an unbounded OSA table and composable-operators.md's allowance, first letter, 3-letter floor and 4-letter permutation rule",
              },
              shrink: boundedShrink(256),
              steerEvery: 16,
              suite: "processing/alpha/typo-policy",
            },
            ({ edits, target }) =>
              Effect.sync(() => {
                const targetChars = charsOf(target);
                let typedChars = targetChars;
                for (const edit of edits) {
                  typedChars = edited(typedChars, edit);
                }
                const typed = typedChars.join("");
                const label = `${JSON.stringify(typed)} for ${JSON.stringify(target)}`;
                assert.strictEqual(
                  typoDistance(typed, target),
                  expectedTypo(typedChars, targetChars),
                  label,
                );

                const d = osa(typedChars, targetChars);
                assert.deepStrictEqual(
                  [0, 1, 2, 3].map((bound) => editDistance(typed, target, bound)),
                  [0, 1, 2, 3].map((bound) => Math.min(d, bound + 1)),
                  label,
                );
              }),
          ),
        ),
      ),
  );
});
