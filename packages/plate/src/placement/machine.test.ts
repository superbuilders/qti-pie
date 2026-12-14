/**
 * The placement machine's pick from the bank at `max-associations` (`pick` in
 * `#plate/placement/machine.ts`), held to the rule its doc states, written apart from it: a chip
 * is lifted from the bank only where some place would then take it, so "a child learns before
 * choosing a target that nothing can take it". A place takes the chip when the step goes through
 * and the placements it leaves differ from the ones before; a drop that trades a chip with a copy
 * of itself goes through and changes nothing, so it takes nothing.
 *
 * The oracle is an exhaustive search over small boards of pairs that swap and of boxes: every
 * lawful set of placements, every chip in the bank, every place. Whether a step changes the
 * placements is judged here, on the placements alone, as sorted lists, never by the step's own
 * `move`.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import type { Limit } from "#plate/placement/limit.ts";
import { bank, pick, place } from "#plate/placement/machine.ts";
import type {
  Boxes,
  BoxesArrangement,
  Half,
  Pairs,
  PairsArrangement,
  Step,
  Target,
} from "#plate/placement/machine.ts";

/**
 * At most `n`.
 *
 * @param n The bound.
 * @returns The limit.
 */
const atMost = (n: number): Limit => ({ kind: "at-most", n });

/**
 * A board of pairs' placements as a sorted list of `chip target`, so two bags compare by value.
 *
 * @param pairs The placements.
 * @returns Their words, sorted.
 */
const pairsWords = (pairs: Pairs): readonly string[] =>
  pairs.map((pair) => `${pair.chip} ${pair.target}`).toSorted();

/**
 * A board of boxes' placements as a list of `first second`, in box order, so two lists compare by
 * value.
 *
 * @param boxes The placements.
 * @returns Their words.
 */
const boxesWords = (boxes: Boxes): readonly string[] =>
  boxes.map(([first, second]) => `${first ?? "-"} ${second ?? "-"}`);

/**
 * Tell whether two lists of words differ.
 *
 * @param before The words before.
 * @param after The words after.
 * @returns Whether they differ.
 */
const differ = (before: readonly string[], after: readonly string[]): boolean =>
  after.length !== before.length || after.some((word, index) => word !== before[index]);

/**
 * Tell whether a step on a board of pairs went through and changed its placements, judged on the
 * placements alone.
 *
 * @param before The placements' words before the step.
 * @param step The step.
 * @returns Whether a chip moved.
 */
const pairsChange = (before: readonly string[], step: Step): boolean =>
  step.ok &&
  step.arrangement.kind === "pairs" &&
  differ(before, pairsWords(step.arrangement.placements));

/**
 * Tell whether a step on a board of boxes went through and changed its boxes, judged on the boxes
 * alone.
 *
 * @param before The boxes' words before the step.
 * @param step The step.
 * @returns Whether a chip moved.
 */
const boxesChange = (before: readonly string[], step: Step): boolean =>
  step.ok &&
  step.arrangement.kind === "boxes" &&
  differ(before, boxesWords(step.arrangement.placements));

/**
 * Every bag of at most `size` pairs from the chips and targets, each bag once.
 *
 * @param chips The chips.
 * @param targets The targets.
 * @param size The most pairs.
 * @returns The bags.
 */
const bagsOf = (
  chips: readonly string[],
  targets: readonly string[],
  size: number,
): readonly Pairs[] => {
  const pairs = chips.flatMap((chip) => targets.map((target) => ({ chip, target })));
  const grow = (from: number, bag: Pairs): readonly Pairs[] =>
    bag.length === size
      ? [bag]
      : [bag, ...pairs.slice(from).flatMap((pair, at) => grow(from + at, [...bag, pair]))];

  return grow(0, []);
};

describe("a pick from the bank at max-associations", () => {
  it("refuses the chip on a board that swaps when the only target holding it would trade it with its own copy", () => {
    const arrangement: PairsArrangement = {
      chips: [{ id: "A", targets: { kind: "any" }, uses: atMost(2) }],
      kind: "pairs",
      placements: [{ chip: "A", target: "T1" }],
      repeats: true,
      swap: true,
      targets: [
        { capacity: atMost(1), chips: { kind: "any" }, id: "T1" },
        { capacity: atMost(1), chips: { kind: "any" }, id: "T2" },
      ],
      total: atMost(1),
    };
    const picking = pick(arrangement, "A", bank);

    assert.strictEqual(picking.ok ? "ok" : picking.refusal.reason, "totalReached");
  });

  it("refuses the chip on a board of boxes when the only half it could enter holds its own copy", () => {
    const arrangement: BoxesArrangement = {
      chips: [
        { id: "A", partners: { kind: "any" }, uses: atMost(2) },
        { id: "B", partners: { kind: "any" }, uses: atMost(2) },
      ],
      kind: "boxes",
      placements: [["A", "B"]],
      total: atMost(1),
    };
    const picking = pick(arrangement, "A", bank);

    assert.strictEqual(picking.ok ? "ok" : picking.refusal.reason, "totalReached");
  });

  it("lifts a chip from the bank of a board of pairs exactly when some target would take it and change the placements, for every lawful bag on small boards that swap", () => {
    const chips = ["A", "B"];
    const targets = ["T1", "T2"];
    const misses = [true, false].flatMap((repeats) =>
      [1, 2, 3].flatMap((total) =>
        bagsOf(chips, targets, total).flatMap((placements) => {
          const arrangement: PairsArrangement = {
            chips: [
              { id: "A", targets: { kind: "any" }, uses: atMost(2) },
              { id: "B", targets: { kind: "any" }, uses: atMost(1) },
            ],
            kind: "pairs",
            placements,
            repeats,
            swap: true,
            targets: targets.map((id) => ({ capacity: atMost(1), chips: { kind: "any" }, id })),
            total: atMost(total),
          };
          const lawful =
            targets.every((target) => placements.filter((p) => p.target === target).length <= 1) &&
            placements.filter((p) => p.chip === "A").length <= 2 &&
            placements.filter((p) => p.chip === "B").length <= 1 &&
            (repeats || new Set(pairsWords(placements)).size === placements.length);

          if (!lawful) {
            return [];
          }

          const before = pairsWords(placements);

          return chips.flatMap((chip) => {
            const picking = pick(arrangement, chip, bank);
            const taken = targets.some((id) => {
              const to: Target = { id, kind: "target" };

              return pairsChange(before, place(arrangement, { chip, from: bank }, to));
            });
            const lifted = picking.ok;
            const usedUp = !lifted && picking.refusal.reason === "chipUsedUp";

            return usedUp || lifted === taken
              ? []
              : [`${JSON.stringify({ chip, placements, repeats, total })} lifted ${lifted}`];
          });
        }),
      ),
    );

    assert.deepStrictEqual(misses, []);
  });

  it("lifts a chip from the bank of a board of boxes exactly when some half would take it and change the boxes, for every lawful list of boxes on a small board", () => {
    const chips = ["A", "B", "C"];
    const halves = (count: number): readonly Half[] =>
      Array.from({ length: count }, (_, box) =>
        ([0, 1] as const).map((side): Half => ({ box, kind: "half", side })),
      ).flat();
    const boxesOf = (size: number): readonly Boxes[] => {
      const box = chips.flatMap((first) =>
        chips.filter((second) => second !== first).map((second) => [first, second] as const),
      );
      const grow = (bag: Boxes): readonly Boxes[] =>
        bag.length === size ? [bag] : [bag, ...box.flatMap((each) => grow([...bag, each]))];

      return grow([]);
    };
    const misses = [1, 2].flatMap((total) =>
      boxesOf(total).flatMap((placements) => {
        const arrangement: BoxesArrangement = {
          chips: chips.map((id) => ({ id, partners: { kind: "any" }, uses: atMost(2) })),
          kind: "boxes",
          placements,
          total: atMost(total),
        };
        const before = boxesWords(placements);

        return chips.flatMap((chip) => {
          const picking = pick(arrangement, chip, bank);
          const taken = halves(placements.length + 1).some((to) =>
            boxesChange(before, place(arrangement, { chip, from: bank }, to)),
          );
          const lifted = picking.ok;
          const usedUp = !lifted && picking.refusal.reason === "chipUsedUp";

          return usedUp || lifted === taken
            ? []
            : [`${JSON.stringify({ chip, placements, total })} lifted ${lifted}`];
        });
      }),
    );

    assert.deepStrictEqual(misses, []);
  });
});
