/**
 * An order laid out as one list (`plate-order-list`, `#plate/placement/order-list.ts`) on the
 * placement machine (`#plate/placement/machine.ts`): the list has no bank, every chip stands in a
 * position from the start, and every position stays filled, so a placed chip put on the bank, as
 * Delete or Backspace on a chip asks, is put down where it stood and nothing moves, and no chip is
 * picked from a bank. The oracle is the list's own rule, written apart from the machine: one chip
 * to a position, every position filled, the order changed by swaps alone (Bjorn's board rule,
 * 2026-11-15).
 *
 * Over every list of one to four choices and every chip of it.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { int } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter } from "effect";
import { bank, hasBank, pick, place } from "#plate/placement/machine.ts";
import type { SequenceArrangement } from "#plate/placement/machine.ts";
import { boxHolds } from "#plate/test/box.ts";

/**
 * How long one case may run before it is stopped and reported: a hang guard, never a budget.
 */
const caseHang = Duration.seconds(30);

/**
 * One case: a list of `choices` choices in presented order, and the position of the chip the child
 * acts on.
 */
interface Case {
  readonly at: number;
  readonly choices: number;
}

/**
 * Draw one case.
 *
 * @param source The source drawn from.
 * @returns The case.
 */
const cases: Gen<Case> = (source) => {
  const choices = source.draw(int(1, 4));

  return { at: source.draw(int(0, choices - 1)), choices };
};

/**
 * How many cases the box holds: one per chip of each list of one to four choices.
 */
const CASES = 1 + 2 + 3 + 4;

describe("an order list on the placement machine", () => {
  it.effect(
    `has no bank: a placed chip put on the bank is put down where it stood, and none is picked from a bank: ${String(CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(cases, CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every chip of every order list of one to four choices, in presented order",
              caseHang,
              coverage: requiredInSpace<"first" | "later">(["first", "later"]),
              generator: cases,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "an order laid out as one list has no bank: one chip to a position, every position filled, its order changed by swaps alone (order-list.ts; Bjorn's board rule, 2026-11-15)",
              },
              suite: "plate/placement/order-list-bank",
            },
            ({ at, choices }, c) =>
              Effect.sync(() => {
                const chips = Array.from({ length: choices }, (_, index) => `C${String(index)}`);
                const chip = chips[at] ?? "";
                const arrangement: SequenceArrangement = {
                  bank: "none",
                  chips,
                  kind: "sequence",
                  placements: chips,
                };
                const lifted = pick(arrangement, chip, { index: at, kind: "position" });

                c.note(at === 0 ? "first" : "later");
                assert.isFalse(hasBank(arrangement));
                assert.isTrue(lifted.ok, "a placed chip is picked up");
                assert.isFalse(pick(arrangement, chip, bank).ok, "no chip is picked from a bank");

                const step = place(arrangement, lifted.picked, bank);

                assert.isTrue(step.ok);
                assert.deepStrictEqual(
                  [step.move.kind, step.arrangement.placements],
                  ["canceled", chips],
                  "the chip is put down where it stood, and every position stays filled",
                );
              }),
          ),
        ),
      ),
  );
});
