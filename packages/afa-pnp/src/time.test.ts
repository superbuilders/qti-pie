/**
 * The max-time a candidate is allowed, against the implementation guide's own numbers (IG §5.2.4):
 * 1.5 times 60 minutes is 90 and 30 minutes, 45; 30 more minutes on 60 is 90 and on 30, 60;
 * unlimited is no max-time.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Option, Schema } from "effect";
import { TestingTimeAllowance } from "#afa-pnp/model.ts";
import { maxTimeWithAdditionalTime } from "#afa-pnp/time.ts";

/**
 * An additional testing time of one allowance, decoded from its encoded form.
 *
 * @param allowance The allowance's encoded form.
 * @returns The additional testing time.
 */
const allowed = (
  allowance: typeof TestingTimeAllowance.Encoded,
): Option.Option<TestingTimeAllowance> =>
  Option.some(Schema.decodeSync(TestingTimeAllowance)(allowance));

describe("maxTimeWithAdditionalTime", () => {
  it("multiplies the max-time by a time-multiplier", () => {
    assert.deepStrictEqual(
      maxTimeWithAdditionalTime(3600, allowed({ _tag: "time-multiplier", multiplier: 1.5 })),
      Option.some(5400),
    );
    assert.deepStrictEqual(
      maxTimeWithAdditionalTime(1800, allowed({ _tag: "time-multiplier", multiplier: 1.5 })),
      Option.some(2700),
    );
  });

  it("adds sixty seconds a minute of fixed-minutes", () => {
    assert.deepStrictEqual(
      maxTimeWithAdditionalTime(3600, allowed({ _tag: "fixed-minutes", minutes: 30 })),
      Option.some(5400),
    );
    assert.deepStrictEqual(
      maxTimeWithAdditionalTime(1800, allowed({ _tag: "fixed-minutes", minutes: 30 })),
      Option.some(3600),
    );
  });

  it("gives no max-time for unlimited, and the max-time itself without additional time", () => {
    assert.deepStrictEqual(
      maxTimeWithAdditionalTime(3600, allowed({ _tag: "unlimited" })),
      Option.none(),
    );
    assert.deepStrictEqual(maxTimeWithAdditionalTime(3600, Option.none()), Option.some(3600));
  });
});
