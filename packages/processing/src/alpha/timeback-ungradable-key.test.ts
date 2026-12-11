/**
 * Items whose key cannot be graded refuse at compile, typed, as upstream's compile refused them
 * (QTI-service's ruling for LOAD: admission takes every TimeBack item, and one whose key cannot be
 * graded refuses at compile, never at admission). The oracle is real fixtures with known answers:
 * items of TimeBack's store (DEC31) that upstream (beyond-qti-2 9d08345 over qti-pie 9b4f7067)
 * refused, each with upstream's refusal as QTI-service's compile census recorded it and the
 * refusal the core gives now (`alpha/fixtures/ungradable-key/upstream.tsv`):
 *
 * - A key its declared base type does not read (`9.15 x 10^-19`, `2.6*10^2` or `The 3rd President`
 *   under `float` or `integer`, a directed pair written with a comma): `attribute`, upstream's
 *   compile refusal, or pantry's admission `typed-copy`. `typed-number-reading` leaves such a
 *   response as written, so it never makes the key readable.
 * - An item of several parts whose processing never reads a typed number response, an empty `qti-or`
 *   among them (QTICONVERT's empty-or list): `undeclared-scoring`. `typed-number-reading` leaves a
 *   response its processing never reads as written, so its refusal rule is not that response's only
 *   read, and an item whose parts are all numbers refuses as one with a string part does.
 * - An item whose interaction binds an undeclared response that its processing reads beside the one
 *   declared response no interaction binds, which the processing also reads under its own key:
 *   `unknown-identifier`. The codemod's `identifiers` rebinds the interaction only where that does
 *   not merge two responses the processing reads apart, so the merged key (`7` where the processing
 *   matches `2` and `7`) never contradicts the processing.
 *
 * Over QTI-service's lists: the 32 typed-copy, 466 admission typed-copy, 6 unkeyed, 8
 * key-contradicted and 23 empty-or items each refuse so.
 */
import { readFileSync } from "node:fs";
import { assert, describe, it } from "@effect/vitest";
import { repairedItem } from "#processing/alpha/test/timeback.ts";
import { everyMember } from "#processing/test/exhausted.ts";

/**
 * One fixture: the item, upstream's refusal as the census recorded it, and the core's code now.
 */
interface Fixture {
  readonly item: string;
  readonly refusal: string;
  readonly upstream: string;
}

/**
 * A fixture file's text.
 *
 * @param name - The file, in `alpha/fixtures/ungradable-key/`.
 * @returns Its text.
 */
const fixture = (name: string): string =>
  readFileSync(new URL(`fixtures/ungradable-key/${name}`, import.meta.url), "utf8");

/**
 * The manifest's fixtures, at least one.
 *
 * @returns Them.
 */
const members = (): readonly [Fixture, ...Fixture[]] => {
  const [first, ...rest] = fixture("upstream.tsv")
    .split("\n")
    .slice(1)
    .filter((line) => line !== "")
    .map((line): Fixture => {
      const [item = "", upstream = "", refusal = ""] = line.split("\t");

      return { item, refusal, upstream };
    });

  return first === undefined ? assert.fail("no fixtures") : [first, ...rest];
};

describe("an item whose key cannot be graded", () => {
  it.effect("refuses at compile with upstream's refusal, typed", (ctx) =>
    everyMember(
      ctx,
      {
        box: "a TimeBack store item of each shape QTI-service's lists hold: an integer key of words, float keys in a power-of-ten notation, a directed pair written with a comma, a typed number response its processing never reads, an empty qti-or over number parts and over a string part, and a rebind that would merge two responses",
        members: members(),
        oracle:
          "upstream's refusal of each item (beyond-qti-2 9d08345, qti-pie 9b4f7067), recorded by QTI-service's compile census over DEC31",
        suite: "processing/alpha/ungradable-key-refused",
      },
      ({ item, refusal, upstream }) => {
        const compiled = repairedItem(
          fixture(`${item}.xml`),
          { sha256: "0".repeat(64) },
          () => true,
        );
        assert.strictEqual(
          compiled.ok ? "compiled" : compiled.refusal.code,
          refusal,
          `${item}: upstream refused ${upstream}`,
        );
      },
    ),
  );
});
