/**
 * A stored version's body (`#qti-history/body.ts`) is the object beyond-qti-2 9d08345's
 * `toDocument` (src/db/document-rows.ts) built, against that expression itself as the oracle: an
 * item's `{ identifier, title, ...body, type }`, a test's or stimulus's `{ identifier, title,
 * ...body }`, written by `JSON.stringify`, over every order of bodies whose members collide with
 * the row's; and a test's `toolsEnabled` is its tools facts or refused whole, never a tool
 * dropped.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Option, Result } from "effect";
import {
  itemBodyTextOf,
  itemMetadataTextOf,
  type JsonObject,
  stimulusBodyTextOf,
  testBodyTextOf,
  testToolsFactsOf,
} from "#qti-history/body.ts";
import { orderedOf, orderedOfText } from "#qti-history/test/ordered.ts";

/**
 * The members a body may hold, among them each name the row's columns also give.
 */
const members: readonly (readonly [string, JsonObject[string]])[] = [
  ["identifier", "body-identifier"],
  ["title", "Body title"],
  ["type", "body-type"],
  ["qtiVersion", "3.0"],
  ["toolsEnabled", { calculator: true }],
  ["2", "an index-like name"],
];

/**
 * List every ordered selection of the members: each body a write could have stored.
 *
 * @param rest - The members not yet placed.
 * @returns Every ordered selection of them.
 */
const bodiesOf = (
  rest: readonly (readonly [string, JsonObject[string]])[],
): readonly (readonly (readonly [string, JsonObject[string]])[])[] => [
  [],
  ...rest.flatMap((member, at) =>
    bodiesOf([...rest.slice(0, at), ...rest.slice(at + 1)]).map((tail) => [member, ...tail]),
  ),
];

/**
 * Every body, as its object.
 */
const bodies: readonly JsonObject[] = bodiesOf(members).map((body) => Object.fromEntries(body));

describe("body texts", () => {
  it("builds every item, test and stimulus body as upstream's toDocument built it", () => {
    for (const body of bodies) {
      const row = { body, identifier: "row-identifier", title: "Row title" };
      assert.deepStrictEqual(
        orderedOfText(itemBodyTextOf({ ...row, metadata: Option.none(), type: "choice" })),
        orderedOf({ identifier: row.identifier, title: row.title, ...body, type: "choice" }),
      );
      assert.deepStrictEqual(
        orderedOfText(stimulusBodyTextOf(row)),
        orderedOf({ identifier: row.identifier, title: row.title, ...body }),
      );
      const withoutTools = Object.fromEntries(
        Object.entries({ identifier: row.identifier, title: row.title, ...body }).filter(
          ([name]) => name !== "toolsEnabled",
        ),
      );
      assert.deepStrictEqual(orderedOfText(testBodyTextOf(row)), orderedOf(withoutTools));
    }
  });

  it("keeps an item's metadata as RFC 8785 text, JSON null as null and SQL NULL as none", () => {
    const item = { body: {}, identifier: "i", title: "t", type: "choice" };
    assert.deepStrictEqual(itemMetadataTextOf({ ...item, metadata: Option.none() }), Option.none());
    assert.deepStrictEqual(
      itemMetadataTextOf({ ...item, metadata: Option.some(null) }),
      Option.some("null"),
    );
    assert.deepStrictEqual(
      itemMetadataTextOf({
        ...item,
        metadata: Option.some(
          Object.fromEntries([
            ["b", 1],
            ["a", [true, "x"]],
          ]),
        ),
      }),
      Option.some('{"a":[true,"x"],"b":1}'),
    );
  });

  it("gives a test's toolsEnabled as its facts, none where it has none, and refuses it whole", () => {
    const change = { identifier: "test-1", kind: "test", seq: 0n } as const;
    const test = (body: JsonObject) => ({ body, identifier: "test-1", title: "T" });
    assert.deepStrictEqual(testToolsFactsOf(change, test({})), Result.succeed(Option.none()));
    const facts = testToolsFactsOf(
      change,
      test({
        toolsEnabled: Object.fromEntries([
          ["b", false],
          ["a", true],
        ]),
      }),
    );
    assert.strictEqual(facts._tag, "Success", "a toolsEnabled of booleans is admitted");
    if (Result.isSuccess(facts) && Option.isSome(facts.success)) {
      assert.deepStrictEqual(
        facts.success.value.TestTool.map((row) => [row.tool, row.enabled]),
        [
          ["b", false],
          ["a", true],
        ],
      );
    }
    const refused = testToolsFactsOf(change, test({ toolsEnabled: { a: true, b: "true" } }));
    assert.strictEqual(refused._tag, "Failure", "a tool of no boolean refuses the whole value");
    assert.strictEqual(
      testToolsFactsOf(change, test({ toolsEnabled: null }))._tag,
      "Failure",
      "a toolsEnabled of no object is refused",
    );
  });
});
