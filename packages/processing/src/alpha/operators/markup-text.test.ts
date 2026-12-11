/**
 * `markup-text` against HTML's tokenizer (HTML Living Standard §13.2.5.6, tag open state): a `<`
 * opens markup only before an ASCII letter, `/`, `!` or `?`; before anything else it is text.
 */
import { assert, describe, it } from "@effect/vitest";
import { markupText } from "#processing/alpha/operators/markup-text.ts";

describe("markup-text", () => {
  it("deletes start and end tags, comments and declarations", () => {
    assert.strictEqual(markupText("<p>a <b>bold</b> word</p>"), "a bold word");
    assert.strictEqual(markupText("x<!-- note -->y<?pi?>z<!DOCTYPE html>"), "xyz");
    assert.strictEqual(markupText("a</ x>b"), "ab");
  });
  it("keeps a < that opens no tag: a plain-text inequality is text", () => {
    assert.strictEqual(markupText("a < b and c > d"), "a < b and c > d");
    assert.strictEqual(markupText("3<5 and 7>2"), "3<5 and 7>2");
    assert.strictEqual(markupText("x <= 4, y >= 1"), "x <= 4, y >= 1");
  });
  it("decodes the five entities after the tags are gone, &amp; last", () => {
    assert.strictEqual(markupText("&lt;b&gt; &amp;lt;"), "<b> &lt;");
  });
});
