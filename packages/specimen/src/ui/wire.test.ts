/**
 * The wire plate's UI suite hydrates pages with (`#specimen/ui/wire.ts`), held to carrying a page's
 * values through JSON's text as the server rendered them:
 *
 * - WR1, numbers: every number a prop holds, NaN, either infinity and minus zero among them, which
 *   `JSON.stringify` writes as `null` or `0`, reads back as the same number (`Object.is`) once
 *   wired, written as JSON text and read through the page's schema.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Schema } from "effect";
import { createElement } from "react";
import { WireSchema, toWire, treeFromWire } from "#specimen/ui/wire.ts";

describe("the wire", () => {
  it("WR1: a number reads back as itself through JSON's text, NaN, the infinities and -0 among them", () => {
    const numbers = [
      Number.NaN,
      Number.POSITIVE_INFINITY,
      Number.NEGATIVE_INFINITY,
      -0,
      0,
      1.5,
      -2,
      Number.MAX_VALUE,
    ];
    const text = JSON.stringify(toWire(createElement("div", { numbers }), new Map(), "the root"));
    const tree = treeFromWire(
      Schema.decodeUnknownSync(Schema.fromJsonString(WireSchema))(text),
      new Map(),
    );
    const props = Schema.decodeUnknownSync(Schema.Struct({ numbers: Schema.Array(Schema.Number) }))(
      tree.props,
    );

    assert.deepStrictEqual(
      props.numbers.map((each, index) => Object.is(each, numbers[index])),
      numbers.map(() => true),
      JSON.stringify(props.numbers.map(String)),
    );
  });
});
