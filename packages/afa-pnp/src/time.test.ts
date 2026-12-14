/**
 * The max-time a candidate is allowed, against the implementation guide's own numbers (IG §5.2.4):
 * 1.5 times 60 minutes is 90 and 30 minutes, 45; 30 more minutes on 60 is 90 and on 30, 60;
 * unlimited is no max-time. A product past the largest finite double is no time at all (IEEE 754
 * overflows it to infinity), so it is refused, never handed on as a budget.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Option, Result, Schema } from "effect";
import { TestingTimeAllowance } from "#afa-pnp/model.ts";
import { Seconds, maxTimeWithAdditionalTime } from "#afa-pnp/time.ts";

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

/**
 * A number of seconds.
 *
 * @param seconds The number.
 * @returns It, as seconds.
 */
const secondsOf = (seconds: number): Seconds => Schema.decodeSync(Seconds)(seconds);

/**
 * The time allowed, or the test fails with the refusal.
 *
 * @param maxTime The max-time.
 * @param additional The additional testing time.
 * @returns The time allowed, none for unlimited.
 */
const allowedTime = (
  maxTime: number,
  additional: Option.Option<TestingTimeAllowance>,
): Option.Option<number> =>
  Result.getOrElse(maxTimeWithAdditionalTime(secondsOf(maxTime), additional), (refused) =>
    assert.fail(refused.message),
  );

describe("maxTimeWithAdditionalTime", () => {
  it("multiplies the max-time by a time-multiplier", () => {
    assert.deepStrictEqual(
      allowedTime(3600, allowed({ _tag: "time-multiplier", multiplier: 1.5 })),
      Option.some(5400),
    );
    assert.deepStrictEqual(
      allowedTime(1800, allowed({ _tag: "time-multiplier", multiplier: 1.5 })),
      Option.some(2700),
    );
  });

  it("adds sixty seconds a minute of fixed-minutes", () => {
    assert.deepStrictEqual(
      allowedTime(3600, allowed({ _tag: "fixed-minutes", minutes: 30 })),
      Option.some(5400),
    );
    assert.deepStrictEqual(
      allowedTime(1800, allowed({ _tag: "fixed-minutes", minutes: 30 })),
      Option.some(3600),
    );
  });

  it("gives no max-time for unlimited, and the max-time itself without additional time", () => {
    assert.deepStrictEqual(allowedTime(3600, allowed({ _tag: "unlimited" })), Option.none());
    assert.deepStrictEqual(allowedTime(3600, Option.none()), Option.some(3600));
  });

  it("refuses a time-multiplier whose product with the max-time is past every finite double", () => {
    const refused = maxTimeWithAdditionalTime(
      secondsOf(Number.MAX_VALUE),
      allowed({ _tag: "time-multiplier", multiplier: 2 }),
    );

    assert.strictEqual(
      Result.isFailure(refused) ? refused.failure._tag : "allowed",
      "AllowedTimeOverflow",
    );
  });
});
