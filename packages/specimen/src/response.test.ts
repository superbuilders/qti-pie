/**
 * A correct response's values are text: each `qti-value` an XML reader reads back holds the value
 * as given, markup characters among it.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import { readXml } from "@qti-pie/crust/read.ts";
import { correctResponse } from "#specimen/response.ts";

describe("a correct response", () => {
  it("holds each value as given, an ampersand and angle brackets among it", () => {
    const values = ["a & b", "<i>c</i>", "d"];
    const root = Effect.runSync(readXml(new TextEncoder().encode(correctResponse(values)))).root;
    const read = root.children.flatMap((child) =>
      child.kind === "element"
        ? [child.children.map((part) => (part.kind === "text" ? part.value : "")).join("")]
        : [],
    );

    assert.deepStrictEqual(read, values);
  });
});
