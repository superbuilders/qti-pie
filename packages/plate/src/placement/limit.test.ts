/**
 * A placement interaction's and a picks group's response bound with its limit, held over every
 * cardinality and the counts at and around the edges against the information model:
 *
 * - A `single` response holds one value (QTI 3.0 information model 2.2, "single: a single value"), so
 *   its island allows one pair, whatever `max-associations` the author wrote (0, no limit, or more
 *   than 1), and one pick, whatever `max-choices` says.
 * - A `multiple` one allows what its count says: no limit for 0 ("If max-associations is 0 then there
 *   is no restriction", 5.89.2; `max-choices` 0, 5.30.2), else at most the count, one pick for a
 *   `max-choices` of 1.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter } from "effect";
import { pickedOf } from "#plate/interactions/picks.ts";
import { associationsOf } from "#plate/placement/limit.ts";

/**
 * How long one case may run before it is stopped and reported: a hang guard, never a budget.
 */
const caseHang = Duration.seconds(30);

/**
 * The cardinalities a placement interaction or a picks group binds.
 */
const cardinalities = ["single", "multiple"] as const;

/**
 * A case: a bound cardinality, and the count the author wrote, 0, 1, or more.
 */
interface Bound {
  readonly cardinality: (typeof cardinalities)[number];
  readonly count: bigint;
}

/**
 * Draw a case: each cardinality, under 0, 1 and counts above.
 */
const bound: Gen<Bound> = (source) => ({
  cardinality: source.draw(element(cardinalities)),
  count: source.draw(element([0n, 1n, 2n, 3n, 7n] as const)),
});

describe("associationsOf", () => {
  it.effect("allows a single response one pair, and a multiple one its max-associations", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "a pair response of each cardinality under max-associations 0, 1, 2, 3 and 7",
          caseHang,
          coverage: requiredInSpace<Bound["cardinality"]>(cardinalities),
          generator: bound,
          literal: Formatter.format,
          oracle: {
            kind: "specification",
            name: "information model 2.2: a single response holds one value; 5.89.2: max-associations 0 is no restriction",
          },
          suite: "plate/placement/associations",
        },
        ({ cardinality, count }, c) =>
          Effect.sync(() => {
            c.note(cardinality);

            const { maxAssociations, response } = associationsOf(
              { baseType: "pair", cardinality, identifier: "R" },
              count,
            );

            assert.strictEqual(response.cardinality, cardinality);
            assert.deepStrictEqual(
              maxAssociations,
              cardinality === "single"
                ? { kind: "at-most", n: 1 }
                : count === 0n
                  ? { kind: "none" }
                  : { kind: "at-most", n: Number(count) },
            );
          }),
      ),
    ),
  );
});

describe("pickedOf", () => {
  it.effect(
    "picks one for a single response, and what max-choices says for a multiple one",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "an identifier response of each cardinality under max-choices 0, 1, 2, 3 and 7",
            caseHang,
            coverage: requiredInSpace<Bound["cardinality"]>(cardinalities),
            generator: bound,
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "information model 2.2: a single response holds one value; 5.30.2: max-choices 0 is no restriction",
            },
            suite: "plate/placement/picked",
          },
          ({ cardinality, count }, c) =>
            Effect.sync(() => {
              c.note(cardinality);

              const { picks, response } = pickedOf(
                { baseType: "identifier", cardinality, identifier: "R" },
                count,
              );

              assert.strictEqual(response.cardinality, cardinality);
              assert.deepStrictEqual(
                picks,
                cardinality === "single" || count === 1n
                  ? { kind: "one" }
                  : count === 0n
                    ? { kind: "any" }
                    : { kind: "at-most", n: Number(count) },
              );
            }),
        ),
      ),
  );
});
