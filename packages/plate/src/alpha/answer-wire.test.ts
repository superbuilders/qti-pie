import { assert, describe, it } from "@effect/vitest";
import { hasResponse, isNoAnswerText } from "#plate/alpha/answer-wire.ts";

describe("AlphaTest's answer wire", () => {
  it("reads a text of white space and empty math boxes alone as no answer", () => {
    assert.isTrue(isNoAnswerText(""));
    assert.isTrue(isNoAnswerText(" \t\n "));
    assert.isTrue(isNoAnswerText("▢▢ ▢"));
    assert.isFalse(isNoAnswerText(" 0 "));
    assert.isFalse(isNoAnswerText("▢x"));
  });

  it("reads null and arrays of no answer at any depth as no response, anything else as one", () => {
    assert.isFalse(hasResponse(null));
    assert.isFalse(hasResponse([]));
    assert.isFalse(hasResponse([" ", ["", ["▢"]], null]));
    assert.isTrue(hasResponse([" ", ["", ["7"]]]));
    assert.isTrue(hasResponse(0));
    assert.isTrue(hasResponse({}));
    assert.isTrue(hasResponse(["skipped"]));
  });
});
