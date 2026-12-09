/**
 * A tap and a tap on the placement machine (`#plate/placement/machine.ts`), as every native
 * interaction that moves things serves it, held to the rule of `#plate/test/taps.ts`, written apart
 * from it: a tap on a chip holds it and a tap on a place puts it there. On a Match's and a Gap
 * Match's board a chip from the bank put on a target is one pair more of the response, a placed
 * chip put on another target leaves its first, and a placed chip put on the bank leaves the
 * response; on an order laid out as a list it is a swap, its full order posted; and a place tapped
 * with nothing held is refused and changes nothing. A drag is the same pick and place, so this
 * holds both at the machine; the island's own tap and drag handlers are outside it.
 *
 * Each kill runs the walk in a mutant copy of plate with its bug planted, a program of its own
 * (`runKilled` in `#plate/test/kills.ts`): a tap on a bank chip that holds nothing, a tap on a
 * target with nothing held that places the board's first chip, a tap on a placed chip that holds
 * nothing, a moved chip that stays in its first target, a chip put on the bank that stays placed,
 * and a tap on an order's placed chip that holds nothing.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { gapBoardOf } from "#plate/placement/gap-board.ts";
import { pick, place } from "#plate/placement/machine.ts";
import { matchBoardOf } from "#plate/placement/match-board.ts";
import { listResponse } from "#plate/placement/order-list.ts";
import { kill, runKilled } from "#plate/test/kills.ts";
import type { Kill } from "#plate/test/kills.ts";
import { walkTaps } from "#plate/test/taps.ts";

/**
 * The kills: a bank chip's tap holding nothing, a target's tap with nothing held placing a chip, a
 * placed chip's tap holding nothing, a moved chip staying in its first target, a chip put on the
 * bank staying placed, and an order's placed chip's tap holding nothing.
 */
const kills: readonly Kill[] = [
  kill({
    file: "packages/plate/src/placement/machine.ts",
    original:
      '      (rule) => !moves(placePair(arrangement, picked, { id: rule.id, kind: "target" })),\n    )\n    ? refuse("totalReached", chip, null, null)\n    : lifted(picked);',
    replacement:
      '      (rule) => !moves(placePair(arrangement, picked, { id: rule.id, kind: "target" })),\n    )\n    ? refuse("totalReached", chip, null, null)\n    : refuse("chipUsedUp", chip, null, null);',
    why: "a tap on a chip in the bank holds nothing",
  }),
  kill({
    file: "packages/plate/src/placement/machine.ts",
    original: '  if (picked === null) {\n    return refuse("pickFirst", null, null, null);\n  }',
    replacement:
      '  if (picked === null) {\n    return place(arrangement, { chip: arrangement.kind === "pairs" ? (arrangement.chips[0]?.id ?? "") : "", from: bank }, to);\n  }',
    why: "a tap on a target with nothing held places the board's first chip",
  }),
  kill({
    file: "packages/plate/src/placement/machine.ts",
    original:
      "      matching(arrangement.placements, { chip, target: from.id }).length > 0\n      ? lifted(picked)",
    replacement:
      '      matching(arrangement.placements, { chip, target: from.id }).length > 0\n      ? refuse("unknown", chip, from, null)',
    why: "a tap on a placed chip holds nothing",
  }),
  kill({
    file: "packages/plate/src/placement/machine.ts",
    original: "    const left = source === null ? placements : removeOne(placements, source);",
    replacement: "    const left = placements;",
    why: "a chip moved to another target stays in its first",
  }),
  kill({
    file: "packages/plate/src/placement/machine.ts",
    original: "          arrangement: paired(arrangement, removeOne(placements, source)),",
    replacement: "          arrangement: paired(arrangement, placements),",
    why: "a chip put on the bank stays placed",
  }),
  kill({
    file: "packages/plate/src/placement/machine.ts",
    original: "      return arrangement.placements[at] === chip",
    replacement: "      return arrangement.placements[at] === null",
    why: "a tap on an order's placed chip holds nothing",
  }),
];

/**
 * The program a kill runs in its mutant copy: it walks the copy's machine and boards and writes
 * what it found as JSON.
 */
const walkScript = [
  'import { gapBoardOf } from "#plate/placement/gap-board.ts";',
  'import { pick, place } from "#plate/placement/machine.ts";',
  'import { matchBoardOf } from "#plate/placement/match-board.ts";',
  'import { listResponse } from "#plate/placement/order-list.ts";',
  'import { walkTaps } from "#plate/test/taps.ts";',
  "process.stdout.write(JSON.stringify({ found: walkTaps({ gapBoardOf, listResponse, matchBoardOf, pick, place }) ?? null }));",
].join("\n");

describe("a tap and a tap on the placement machine", () => {
  it("puts the chip a tap held where the next tap lands, on a Match's and a Gap Match's board from the bank, between targets and back, and on an order list's, and refuses a place tapped with nothing held, for every script of up to four moves", () => {
    const found = walkTaps({ gapBoardOf, listResponse, matchBoardOf, pick, place });

    assert.isUndefined(found, found);
  });

  it("is failed by each of its kills: each bug planted in a mutant copy of plate breaks the walk", () => {
    const survivors = kills.flatMap((planted) => {
      const run = runKilled(planted, walkScript);

      assert.strictEqual(run.status, 0, run.stderr);

      return run.stdout.includes('"found":null') ? [planted.why] : [];
    });

    assert.deepStrictEqual(survivors, [], "every kill fails the walk");
  });
});
