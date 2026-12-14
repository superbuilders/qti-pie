/**
 * A test's `toolsEnabled` admitted as Timeback stores it (`toolsFactsOf` of
 * `#qti-history/tools.ts`), against the old service's own replies and its write schema. Every
 * `toolsEnabled` production served in QTI-service's recorded reads of TimeBack's tests
 * (`read.recorded.fixtures.ts` of QTISVC-TESTS, beyond-qti-2 9d08345's replies) is admitted, and
 * its rows give back the same tools, each with its value; every shape `z.record(z.string(),
 * z.boolean())` refuses (a scalar, `null`, an array, a member of no boolean) is refused whole, as
 * is a tool name the store cannot hold.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { dictionary, word } from "@bjornpagen/testing/dictionary";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Result } from "effect";
import type { MetadataValue } from "#qti-history/metadata.ts";
import { toolsFactsOf } from "#qti-history/tools.ts";

/**
 * The test's key and change every case's facts are written at.
 */
const change = { identifier: "test-1", kind: "test", seq: 0n } as const;

/**
 * Each tool name the old service's recorded replies of TimeBack's tests hold.
 */
const toolNames = dictionary(["a", "calculator", "highlighter", "ruler"]);

/**
 * What a `toolsEnabled` holds of one tool: nothing, or its value.
 */
const toolStates = dictionary<"absent" | boolean>(["absent", true, false]);

/**
 * Every `toolsEnabled` over {@link toolNames}, each tool absent, enabled or disabled: every one the
 * old service served (`{}`, `{ calculator: false }`, `{ a: true }`, `{ highlighter: true }`,
 * `{ a: true, highlighter: true }`, `{ ruler: true }`, `{ calculator: true, highlighter: true }`,
 * `{ calculator: false, highlighter: false }`) among them.
 */
const servedSpace: Gen<Readonly<Record<string, boolean>>> = (source) =>
  Object.fromEntries(
    toolNames.flatMap((name) => {
      const state = source.draw(word(toolStates));

      return state === "absent" ? [] : [[name, state] as const];
    }),
  );

/**
 * A `toolsEnabled` that is no object: each JSON kind but an object.
 */
const notObjects = dictionary<MetadataValue>([
  null,
  true,
  "calculator",
  1,
  [],
  [{ calculator: true }],
]);

/**
 * A member value that is no boolean: each JSON kind but a boolean.
 */
const notBooleans = dictionary<MetadataValue>(["true", 1, null, {}, []]);

/**
 * A tool name the store's `ToolName` cannot hold: with U+0000, a lone surrogate either half, not
 * NFC, past 255 UTF-8 bytes.
 */
const badNames = dictionary(["a\u0000", "\ud800", "\udc00", "é", "x".repeat(256)]);

/**
 * Why a `toolsEnabled` is refused.
 */
const reasons = dictionary(["enabled", "name", "shape"] as const);

/**
 * Every refused `toolsEnabled`, with the reason a refusal names: no object; an object one of whose
 * members is no boolean, beside a valid one or alone; an object of a name the store cannot hold.
 */
const refusedSpace: Gen<readonly [MetadataValue, "enabled" | "name" | "shape"]> = (source) => {
  const reason = source.draw(word(reasons));
  const beside = source.draw(word(toolStates));
  const valid: Record<string, MetadataValue> = beside === "absent" ? {} : { calculator: beside };
  switch (reason) {
    case "shape":
      return [source.draw(word(notObjects)), reason];
    case "enabled":
      return [{ ...valid, ruler: source.draw(word(notBooleans)) }, reason];
    case "name":
      return [{ ...valid, [source.draw(word(badNames))]: true }, reason];
  }
};

describe("toolsFactsOf", () => {
  it.effect(
    "admits every toolsEnabled the old service served, its rows giving back each tool",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every toolsEnabled over the four tool names of the old service's recorded replies, each absent, true or false: every one it served",
            caseHang: Duration.seconds(10),
            coverage: requiredInSpace<"disabled" | "empty" | "enabled">([
              "disabled",
              "empty",
              "enabled",
            ]),
            generator: servedSpace,
            literal: (tools) => JSON.stringify(tools),
            oracle: {
              kind: "universal",
              name: "a round trip: the rows read back are the object admitted",
            },
            suite: "timeback/tools/served",
          },
          (tools, c) =>
            Effect.sync(() => {
              const values = Object.values(tools);
              if (values.length === 0) {
                c.note("empty");
              }
              for (const enabled of values) {
                c.note(enabled ? "enabled" : "disabled");
              }
              const facts = toolsFactsOf(change, tools);
              assert.isTrue(Result.isSuccess(facts), JSON.stringify(tools));
              if (Result.isSuccess(facts)) {
                const count = BigInt(values.length);
                assert.deepStrictEqual(facts.success.TestTools, [{ ...change, tools: count }]);
                assertThat(
                  facts.success.TestTool.map((row) => row.place),
                  setOf(values.map((_, place) => BigInt(place))),
                  "each tool placed below the count, once",
                );
                assert.isTrue(
                  facts.success.TestTool.every((row) => row.tools === count),
                  "each tool row names the count of tools",
                );
                assert.deepStrictEqual(
                  Object.fromEntries(facts.success.TestTool.map((row) => [row.tool, row.enabled])),
                  tools,
                );
              }
            }),
        ),
      ),
  );

  it.effect(
    "refuses whole every shape the old service's write schema refuses, and names it cannot hold",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "each JSON kind but an object; an object of a member of each JSON kind but a boolean, alone or beside a valid one; an object of a name with U+0000, a lone surrogate, not NFC or past 255 bytes",
            caseHang: Duration.seconds(10),
            coverage: requiredInSpace<"enabled" | "name" | "shape">(["enabled", "name", "shape"]),
            generator: refusedSpace,
            literal: ([tools]) => JSON.stringify(tools),
            oracle: {
              kind: "specification",
              name: "the old service's write schema, z.record(z.string(), z.boolean()), and the store's ToolName",
            },
            suite: "timeback/tools/refused",
          },
          ([tools, reason], c) =>
            Effect.sync(() => {
              c.note(reason);
              const facts = toolsFactsOf(change, tools);
              assert.isTrue(Result.isFailure(facts), JSON.stringify(tools));
              if (Result.isFailure(facts)) {
                assert.strictEqual(facts.failure.reason, reason, JSON.stringify(tools));
              }
            }),
        ),
      ),
  );
});
