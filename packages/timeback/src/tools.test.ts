/**
 * A test's `toolsEnabled` admitted as Timeback stores it (`toolsFactsOf` of `#timeback/tools.ts`),
 * against the old service's own replies and its write schema. Every `toolsEnabled` production
 * served in QTI-service's recorded reads of TimeBack's tests (`read.recorded.fixtures.ts` of
 * QTISVC-TESTS, beyond-qti-2 9d08345's replies) is admitted, and its rows give back the same tools,
 * each with its value; every shape `z.record(z.string(), z.boolean())` refuses (a scalar, `null`,
 * an array, a member of no boolean) is refused whole, as is a tool name the store cannot hold.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Result } from "effect";
import type { MetadataValue } from "#timeback/metadata.ts";
import { toolsFactsOf } from "#timeback/tools.ts";

/**
 * The test's key and change every case's facts are written at.
 */
const change = { identifier: "test-1", kind: "test", seq: 0n } as const;

/**
 * Each `toolsEnabled` the old service served in QTI-service's recorded reads of TimeBack's tests.
 */
const served: readonly { readonly [tool: string]: boolean }[] = [
  {},
  { calculator: false },
  { a: true },
  { highlighter: true },
  { a: true, highlighter: true },
  { ruler: true },
  { calculator: true, highlighter: true },
  { calculator: false, highlighter: false },
];

describe("toolsFactsOf", () => {
  it("admits every toolsEnabled the old service served, its rows giving back each tool", () => {
    for (const tools of served) {
      const facts = toolsFactsOf(change, tools);
      assert.isTrue(Result.isSuccess(facts), JSON.stringify(tools));
      if (Result.isSuccess(facts)) {
        assert.deepStrictEqual(facts.success.TestTools, [change]);
        assert.deepStrictEqual(
          Object.fromEntries(facts.success.TestTool.map((row) => [row.tool, row.enabled])),
          tools,
        );
      }
    }
  });

  it("refuses whole every shape the old service's write schema refuses, and names it cannot hold", () => {
    const refused: readonly (readonly [MetadataValue, "enabled" | "name" | "shape"])[] = [
      [null, "shape"],
      [true, "shape"],
      ["calculator", "shape"],
      [1, "shape"],
      [[], "shape"],
      [[{ calculator: true }], "shape"],
      [{ calculator: "true" }, "enabled"],
      [{ calculator: 1 }, "enabled"],
      [{ calculator: null }, "enabled"],
      [{ calculator: true, ruler: {} }, "enabled"],
      [{ "a\u0000": true }, "name"],
      [{ "\ud800": true }, "name"],
      [{ é: true }, "name"],
      [{ ["x".repeat(256)]: true }, "name"],
    ];
    for (const [tools, reason] of refused) {
      const facts = toolsFactsOf(change, tools);
      assert.isTrue(Result.isFailure(facts), JSON.stringify(tools));
      if (Result.isFailure(facts)) {
        assert.strictEqual(facts.failure.reason, reason, JSON.stringify(tools));
      }
    }
  });
});
