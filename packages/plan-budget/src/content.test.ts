/**
 * The measured content's `next` (`#plan-budget/content.ts` nextOf), held to the tests the package
 * writes: an item's next is the item after it in both choice tests' documents, as written; the
 * last has none, and an item neither test holds, a drill's or any other text, has none.
 *
 * @module
 */
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter } from "effect";
import {
  choiceItems,
  drillItems,
  nextOf,
  rateTest,
  stdTest,
  writeChoicePackage,
} from "#plan-budget/content.ts";

/**
 * An item reference's start as a test document writes it, its identifier after it up to its
 * closing quote.
 */
const itemRef = '<qti-assessment-item-ref identifier="';

/**
 * Where an item stands in the choice tests: first, between, last, or in neither.
 */
type Standing = "first" | "last" | "middle" | "neither";

/**
 * The items a case draws: three texts no test holds, every choice item, and a drill's first and
 * last.
 */
const drawn = [
  "q00",
  "q21",
  "",
  ...choiceItems,
  ...drillItems.slice(0, 1),
  ...drillItems.slice(-1),
] as const;

describe("an item's next", () => {
  it.effect("is the item after it in both choice tests' documents, and none past them", (ctx) =>
    Effect.acquireUseRelease(
      Effect.sync(() => mkdtempSync(path.join(os.tmpdir(), "plan-budget-content-"))),
      (dir) =>
        Effect.gen(function* nextHeld() {
          yield* Effect.sync(() => writeChoicePackage(dir));

          const orderOf = (test: string) =>
            readFileSync(path.join(dir, test), "utf8")
              .split(itemRef)
              .slice(1)
              .map((rest) => rest.slice(0, rest.indexOf('"')));
          const std = orderOf(stdTest);
          const rate = orderOf(rateTest);

          yield* searched(
            ctx,
            exhaust(
              {
                box: "three texts neither test holds, every choice item, and the drill's first and last",
                caseHang: Duration.seconds(60),
                coverage: requiredInSpace<Standing>([
                  "first",
                  "last",
                  "middle",
                  "neither",
                ] as const),
                generator: (source) => ({ item: source.draw(element(drawn)) }),
                literal: Formatter.format,
                oracle: {
                  kind: "specification",
                  name: "the item references of std.xml and rate.xml as the package writes them, in document order",
                },
                suite: "plan-budget/content-next",
              },
              ({ item }, c) =>
                Effect.sync(() => {
                  const afterIn = (order: readonly string[]) => {
                    const at = order.indexOf(item);

                    return at === -1 ? [] : order.slice(at + 1, at + 2);
                  };
                  const at = std.indexOf(item);

                  c.note(
                    at === -1
                      ? "neither"
                      : at === 0
                        ? "first"
                        : at === std.length - 1
                          ? "last"
                          : "middle",
                  );
                  assert.deepStrictEqual(afterIn(std), afterIn(rate));
                  const [following] = afterIn(std);
                  assert.deepStrictEqual(
                    nextOf(item),
                    following === undefined ? { kind: "last" } : { item: following, kind: "next" },
                  );
                }),
            ),
          );
        }),
      (dir) => Effect.sync(() => rmSync(dir, { force: true, recursive: true })),
    ),
  );
});
