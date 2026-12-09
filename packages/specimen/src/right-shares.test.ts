/**
 * No two settings of a kind write one interaction (`#specimen/kind.ts`: "an enumeration of its
 * cases holds no two alike"), whatever share of right choices they name: every Choice, Hotspot and
 * Hottext of several picks, at every count of choices and every share, its declarations and
 * markup written and compared.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { interactionsOf, itemPartOf, kindQuery } from "#specimen/test/kinds.ts";

describe("right shares", () => {
  it("writes no two Choice, Hotspot or Hottext settings alike, at every count of choices", () => {
    const counts = { choice: "options", hotspot: "areas", hottext: "hottexts" } as const;
    const twice = (["choice", "hotspot", "hottext"] as const).flatMap((name) =>
      (["any", "at-most"] as const).flatMap((picks) => {
        const parts = interactionsOf(name, kindQuery(name, [counts[name], "right"], { picks })).map(
          itemPartOf,
        );

        return parts.length === new Set(parts).size ? [] : [`${name} with ${picks} picks`];
      }),
    );

    assert.deepStrictEqual(twice, []);
  });
});
