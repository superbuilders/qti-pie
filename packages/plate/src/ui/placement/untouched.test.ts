/**
 * An Order, a Match and a Gap Match the child has not touched leave their response NULL, "the
 * candidate has not offered a response" (QTI 3.0 information model 5.115), on plate's native arm
 * as a Portable Custom Interaction's untouched `getResponse()` does on its own (the Appendix C
 * binding's J4, `#plate/pci/json.test.ts`):
 *
 * - **Order**, laid out as one numbered list (`#plate/placement/order-list.ts`): with no response the
 *   list shows the presented order, and that order, unmoved, posts nothing, so the response stays
 *   NULL; the child's first swap is the first post.
 * - **Match** and **Gap Match** (`#plate/placement/match-board.ts`, `#plate/placement/gap-board.ts`):
 *   their islands bind the board to the response's pairs (`placementsOf`, `directedPairsOf` in
 *   `#plate/ui/placement/associable.ts`) and write only on a move, so a NULL response is a board
 *   with nothing in any target, which writes back as no pair, NULL.
 *
 * Over every board of one to six choices on each side. The oracle is QTI's NULL, written by hand.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element, int } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter } from "effect";
import { gapBoardOf } from "#plate/placement/gap-board.ts";
import { chipsIn } from "#plate/placement/machine.ts";
import type { PairsArrangement } from "#plate/placement/machine.ts";
import { matchBoardOf } from "#plate/placement/match-board.ts";
import { listPlacements, listResponse } from "#plate/placement/order-list.ts";
import type { Associable } from "#plate/placement/rules.ts";
import { directedPairsOf, placementsOf } from "#plate/ui/placement/associable.ts";
import { boxHolds } from "#plate/test/box.ts";

/**
 * How long one case may run before it is stopped and reported: a hang guard, never a budget.
 */
const caseHang = Duration.seconds(30);

/**
 * The native interactions an untouched case stands in, by kind.
 */
type Kind = "gap" | "match" | "order";

/**
 * One case: an interaction of a kind, with as many choices (an Order's, a Match's sources, a Gap
 * Match's gap texts) and as many targets (a Match's second set, a Gap Match's gaps).
 */
interface Untouched {
  readonly choices: number;
  readonly kind: Kind;
  readonly targets: number;
}

/**
 * Draw one case: an Order of one to six choices, or a Match or a Gap Match of one to six on each
 * side.
 *
 * @param source The source drawn from.
 * @returns The case.
 */
const untouched: Gen<Untouched> = (source) => {
  const kind = source.draw(element(["order", "match", "gap"] as const));
  const choices = source.draw(int(1, 6));

  return { choices, kind, targets: kind === "order" ? 0 : source.draw(int(1, 6)) };
};

/**
 * How many cases the box holds: six Orders, and thirty-six Matches and Gap Matches each.
 */
const UNTOUCHED_CASES = 6 + 36 + 36;

/**
 * Name `count` identifiers with a prefix.
 *
 * @param prefix The prefix.
 * @param count How many.
 * @returns The identifiers, `prefix0` first.
 */
const named = (prefix: string, count: number): readonly string[] =>
  Array.from({ length: count }, (_, index) => `${prefix}${String(index)}`);

/**
 * Give a choice of a Match or a Gap Match with no limit and no `match-group`.
 *
 * @param identifier The choice's identifier.
 * @returns The choice.
 */
const associable = (identifier: string): Associable => ({
  identifier,
  matchGroup: { kind: "any" },
  matchMax: { kind: "none" },
});

/**
 * Give the arrangement an untouched Match or Gap Match shows: its board, its placements read from
 * the NULL response, no pair.
 *
 * @param kind A Match or a Gap Match.
 * @param choices Its sources or gap texts.
 * @param targets Its second set or gaps.
 * @returns The arrangement.
 */
const untouchedBoard = (
  kind: "gap" | "match",
  choices: readonly string[],
  targets: readonly string[],
): PairsArrangement => {
  const board =
    kind === "match"
      ? matchBoardOf(choices.map(associable), targets.map(associable), { kind: "none" })
      : gapBoardOf(
          choices.map(associable),
          targets.map((identifier) => ({ identifier, matchGroup: { kind: "any" } as const })),
          { kind: "none" },
        );

  return { ...board, placements: placementsOf([]) };
};

describe("an untouched native interaction", () => {
  it.effect(
    `leaves its response NULL: an Order's unmoved list posts nothing, and a Match's and a Gap Match's empty board is no pair: ${String(UNTOUCHED_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(untouched, UNTOUCHED_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every Order of one to six choices laid out as a list, and every Match and Gap Match of one to six choices and one to six targets",
              caseHang,
              coverage: requiredInSpace<Kind>(["order", "match", "gap"]),
              generator: untouched,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "QTI 3.0 information model 5.115: a response the candidate has not offered is NULL; an Order shows its presented order and a Match or Gap Match shows no pair until the child moves",
              },
              suite: "plate/native/untouched",
            },
            ({ choices, kind, targets }, c) =>
              Effect.sync(() => {
                const chips = named("C", choices);

                c.note(kind);

                if (kind === "order") {
                  const shown = listPlacements([], chips);

                  assert.deepStrictEqual(
                    shown,
                    chips,
                    "an untouched list shows the presented order",
                  );
                  assert.isUndefined(
                    listResponse(shown, shown),
                    "and that order, unmoved, posts nothing, so the response stays NULL",
                  );

                  return;
                }

                const spots = named("T", targets);
                const arrangement = untouchedBoard(kind, chips, spots);

                assert.deepStrictEqual(
                  spots.map((id) => chipsIn(arrangement, { id, kind: "target" })),
                  spots.map(() => []),
                  `an untouched ${kind} shows nothing in any target`,
                );
                assert.deepStrictEqual(
                  directedPairsOf(arrangement.placements),
                  [],
                  `and writes back no pair, NULL`,
                );
              }),
          ),
        ),
      ),
  );
});
