/**
 * The rule a tap and a tap is held to on the placement machine (`#plate/placement/machine.ts`),
 * written apart from it, and the walk that holds the machine to it: plate's own in the property
 * (`#plate/placement/taps.test.ts`), and each kill's mutant copy in a program of its own.
 *
 * The rule is every native interaction's that moves things, Match, Gap Match and Order alike, since
 * the machine's only moves are a pick and a place, and a drag is the same two: a tap on a chip
 * holds it, and a tap on a place then puts it there. On a board of pairs, a chip from the bank put
 * on a target is one association more, the pair `chip target` of the response; a placed chip put on
 * another target leaves its first, which is empty again; and a placed chip put on the bank leaves
 * the response. On an order laid out as a list it is a swap of two positions, whose full order the
 * list posts. A tap on a place with nothing held is refused as `pickFirst` and changes nothing. A
 * tap on the held chip's own position puts it down, and the list posts nothing.
 *
 * @module
 */
import { isDeepStrictEqual } from "node:util";
import type { gapBoardOf } from "#plate/placement/gap-board.ts";
import type { Limit } from "#plate/placement/limit.ts";
import type { Arrangement, Bank, pick, place, Place, Position } from "#plate/placement/machine.ts";
import type { matchBoardOf } from "#plate/placement/match-board.ts";
import type { listResponse } from "#plate/placement/order-list.ts";

/**
 * What a walk takes: the machine and the native boards under test, plate's or a mutant copy's.
 */
export interface Subject {
  readonly gapBoardOf: typeof gapBoardOf;
  readonly listResponse: typeof listResponse;
  readonly matchBoardOf: typeof matchBoardOf;
  readonly pick: typeof pick;
  readonly place: typeof place;
}

/**
 * No limit: QTI's 0, as the server writes a `match-max` or `max-associations` of 0.
 */
const unlimited: Limit = { kind: "none" };

/**
 * The bank, as a place.
 */
const bank: Bank = { kind: "bank" };

/**
 * What one tap and a tap left: the refusal a tap on the target with nothing held gave, `ok` where
 * it went through; the chip the tap on a chip held, or its refusal; and the response after the tap
 * on the target, or its refusal.
 */
interface Tapped {
  readonly first: string;
  readonly held: string;
  readonly response: readonly string[] | string | null;
}

/**
 * A move of a board of pairs, its chip by its place among the chips and its target by its place
 * among the targets: `place`, a tap on the chip in the bank and a tap on an empty target; `move`, a
 * tap on the chip where it is placed and a tap on another empty target; `return`, a tap on the chip
 * where it is placed and a tap on the bank.
 */
type PairMove =
  | { readonly chip: number; readonly kind: "move" | "place"; readonly target: number }
  | { readonly chip: number; readonly kind: "return" };

/**
 * Where each chip of a board of pairs is, by the rule: its target's place among the targets, or
 * `null` in the bank.
 */
type PairState = readonly (number | null)[];

/**
 * A move of an order: the position tapped first, whose chip is held, and the position tapped next.
 */
type OrderMove = readonly [number, number];

/**
 * Every sequence of `length` moves from `moves`.
 *
 * @param moves The moves.
 * @param length How many moves.
 * @returns Every sequence.
 */
const sequences = <A>(moves: readonly A[], length: number): readonly (readonly A[])[] =>
  length === 0
    ? [[]]
    : sequences(moves, length - 1).flatMap((rest) => moves.map((move) => [...rest, move]));

/**
 * Every pair of places from 0 to `size` - 1, each first.
 *
 * @param size How many places.
 * @returns Every pair.
 */
const placesOf = (size: number): readonly (readonly [number, number])[] =>
  Array.from({ length: size }, (_unused, first) =>
    Array.from({ length: size }, (_also, second) => [first, second] as const),
  ).flat();

/**
 * How many chips and targets each board of pairs has.
 */
const pairSize = 3;

/**
 * Every move the rule allows from where the chips are: a chip in the bank onto any empty target, a
 * placed chip onto any other empty target or back to the bank. A target is empty while no chip is
 * on it, so no move ever fills a filled one.
 *
 * @param state Where the chips are.
 * @returns The moves.
 */
const pairMovesFrom = (state: PairState): readonly PairMove[] => {
  const empty = Array.from({ length: pairSize }, (_unused, target) => target).filter(
    (target) => !state.includes(target),
  );

  return state.flatMap((at, chip): readonly PairMove[] =>
    at === null
      ? empty.map((target) => ({ chip, kind: "place", target }))
      : [
          ...empty.map((target) => ({ chip, kind: "move" as const, target })),
          { chip, kind: "return" },
        ],
  );
};

/**
 * Where the chips are after a move, by the rule.
 *
 * @param state Where the chips are.
 * @param move The move.
 * @returns Where they are after it.
 */
const afterPairMove = (state: PairState, move: PairMove): PairState =>
  state.with(move.chip, move.kind === "return" ? null : move.target);

/**
 * Every script of one to `depth` moves the rule allows from where the chips are.
 *
 * @param state Where the chips are.
 * @param depth The most moves.
 * @returns The scripts.
 */
const pairScripts = (state: PairState, depth: number): readonly (readonly PairMove[])[] =>
  depth === 0
    ? []
    : pairMovesFrom(state).flatMap((move) => [
        [move],
        ...pairScripts(afterPairMove(state, move), depth - 1).map((rest) => [move, ...rest]),
      ]);

/**
 * The boards of pairs a walk taps on, as Match and Gap Match build them from synthetic choices,
 * every `match-max` and `max-associations` 0, with their chips and targets in presented order.
 *
 * @param subject The machine under test.
 * @returns Each board's name, its arrangement with nothing placed, and its chips and targets.
 */
const pairBoards = (subject: Subject) => {
  const choice = (identifier: string) => ({
    identifier,
    matchGroup: { kind: "any" } as const,
    matchMax: unlimited,
  });
  const sources = ["S1", "S2", "S3"];
  const targets = ["T1", "T2", "T3"];
  const gapTexts = ["W1", "W2", "W3"];
  const gaps = ["G1", "G2", "G3"];

  return [
    {
      arrangement: {
        ...subject.matchBoardOf(sources.map(choice), targets.map(choice), unlimited),
        placements: [],
      } satisfies Arrangement,
      chips: sources,
      name: "match",
      targets,
    },
    {
      arrangement: {
        ...subject.gapBoardOf(
          gapTexts.map(choice),
          gaps.map((identifier) => ({ identifier, matchGroup: { kind: "any" } as const })),
          unlimited,
        ),
        placements: [],
      } satisfies Arrangement,
      chips: gapTexts,
      name: "gap match",
      targets: gaps,
    },
  ];
};

/**
 * Tap the place a move puts its chip with nothing held, then the chip where the machine shows it,
 * then the place, by the machine under test, for each move of a script on a board of pairs.
 *
 * @param subject The machine under test.
 * @param start The board, nothing placed.
 * @param chips Its chips.
 * @param targets Its targets.
 * @param script The moves.
 * @returns What each move's taps left, until one is refused.
 */
const tappedPairs = (
  subject: Subject,
  start: Arrangement,
  chips: readonly string[],
  targets: readonly string[],
  script: readonly PairMove[],
): readonly Tapped[] => {
  const taps: Tapped[] = [];
  let arrangement = start;

  for (const move of script) {
    const chip = chips[move.chip] ?? "";
    const to: Place =
      move.kind === "return" ? bank : { id: targets[move.target] ?? "", kind: "target" };
    const placed =
      arrangement.kind === "pairs"
        ? arrangement.placements.find((pair) => pair.chip === chip)
        : undefined;
    const from: Place =
      move.kind === "place" || placed === undefined ? bank : { id: placed.target, kind: "target" };
    const first = subject.place(arrangement, null, to);
    const picking = subject.pick(arrangement, chip, from);

    if (!picking.ok) {
      taps.push({
        first: first.ok ? "ok" : first.refusal.reason,
        held: picking.refusal.reason,
        response: null,
      });

      return taps;
    }

    const step = subject.place(arrangement, picking.picked, to);

    if (!step.ok || step.arrangement.kind !== "pairs") {
      taps.push({
        first: first.ok ? "ok" : first.refusal.reason,
        held: picking.picked.chip,
        response: step.ok ? step.arrangement.kind : step.refusal.reason,
      });

      return taps;
    }

    taps.push({
      first: first.ok ? "ok" : first.refusal.reason,
      held: picking.picked.chip,
      response: step.arrangement.placements.map((pair) => `${pair.chip} ${pair.target}`).toSorted(),
    });
    ({ arrangement } = step);
  }

  return taps;
};

/**
 * What each move of a script on a board of pairs leaves, by the rule: the place tapped first
 * refused, the chip held, and every chip on a target, as the response's `chip target` pairs.
 *
 * @param chips The board's chips.
 * @param targets The board's targets.
 * @param script The moves.
 * @returns What each move's taps leave.
 */
const pairsRule = (
  chips: readonly string[],
  targets: readonly string[],
  script: readonly PairMove[],
): readonly Tapped[] => {
  const taps: Tapped[] = [];
  let state: PairState = chips.map(() => null);

  for (const move of script) {
    state = afterPairMove(state, move);
    taps.push({
      first: "pickFirst",
      held: chips[move.chip] ?? "",
      response: state
        .flatMap((at, chip) => (at === null ? [] : [`${chips[chip] ?? ""} ${targets[at] ?? ""}`]))
        .toSorted(),
    });
  }

  return taps;
};

/**
 * The order a walk taps on, laid out as a list: four synthetic choices in presented order, one to
 * a position.
 */
const presented: readonly string[] = ["C1", "C2", "C3", "C4"];

/**
 * Tap a position with nothing held, a position's chip, then the position, by the machine under
 * test, for each move of a script on an order laid out as a list, from its presented order; the
 * list shows the order each move posts.
 *
 * @param subject The machine under test.
 * @param script The moves.
 * @returns What each move's taps left, until one is refused.
 */
const tappedOrder = (subject: Subject, script: readonly OrderMove[]): readonly Tapped[] => {
  const taps: Tapped[] = [];
  let shown = presented;

  for (const [from, to] of script) {
    const arrangement: Arrangement = {
      bank: "none",
      chips: presented,
      kind: "sequence",
      placements: shown,
    };
    const source: Position = { index: from, kind: "position" };
    const target: Position = { index: to, kind: "position" };
    const first = subject.place(arrangement, null, target);
    const picking = subject.pick(arrangement, shown[from] ?? "", source);

    if (!picking.ok) {
      taps.push({
        first: first.ok ? "ok" : first.refusal.reason,
        held: picking.refusal.reason,
        response: null,
      });

      return taps;
    }

    const step = subject.place(arrangement, picking.picked, target);

    if (!step.ok || step.arrangement.kind !== "sequence") {
      taps.push({
        first: first.ok ? "ok" : first.refusal.reason,
        held: picking.picked.chip,
        response: step.ok ? step.arrangement.kind : step.refusal.reason,
      });

      return taps;
    }

    const posted = subject.listResponse(step.arrangement.placements, shown) ?? null;

    taps.push({
      first: first.ok ? "ok" : first.refusal.reason,
      held: picking.picked.chip,
      response: posted,
    });
    shown = posted ?? shown;
  }

  return taps;
};

/**
 * What each move of a script on an order laid out as a list leaves, by the rule: the position
 * tapped first refused, the first position's chip held, and the order the swap leaves posted, none
 * where both taps are on one position.
 *
 * @param script The moves.
 * @returns What each move's taps leave.
 */
const orderRule = (script: readonly OrderMove[]): readonly Tapped[] => {
  const taps: Tapped[] = [];
  let shown = presented;

  for (const [from, to] of script) {
    const held = shown[from] ?? "";
    const swapped = shown.with(from, shown[to] ?? "").with(to, held);

    taps.push({ first: "pickFirst", held, response: from === to ? null : swapped });
    shown = swapped;
  }

  return taps;
};

/**
 * Walk every script of one to four taps-and-taps on a Match's and a Gap Match's board of three
 * chips and three targets, each a chip from the bank onto an empty target, a placed chip onto
 * another empty target, or a placed chip back to the bank, and every script of one or two on an
 * order of four laid out as a list, and give the first whose taps leave other than the rule says.
 *
 * @param subject The machine under test.
 * @returns The first disagreement, as JSON, or undefined when there is none.
 */
export const walkTaps = (subject: Subject): string | undefined => {
  const pairs = pairBoards(subject).flatMap(({ arrangement, chips, name, targets }) =>
    pairScripts(
      chips.map(() => null),
      4,
    ).flatMap((script) => {
      const shown = tappedPairs(subject, arrangement, chips, targets, script);
      const rule = pairsRule(chips, targets, script);

      return isDeepStrictEqual(shown, rule) ? [] : [JSON.stringify({ name, rule, script, shown })];
    }),
  );
  const order = [1, 2].flatMap((length) =>
    sequences(placesOf(presented.length), length).flatMap((script) => {
      const shown = tappedOrder(subject, script);
      const rule = orderRule(script);

      return isDeepStrictEqual(shown, rule)
        ? []
        : [JSON.stringify({ name: "order", rule, script, shown })];
    }),
  );

  return [...pairs, ...order].at(0);
};
