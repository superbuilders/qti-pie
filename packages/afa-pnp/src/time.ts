/**
 * A part's or a test's max-time with a candidate's additional testing time applied.
 *
 * @module
 */
import { Option, Result, Schema } from "effect";
import type { TestingTimeAllowance } from "#afa-pnp/model.ts";

/**
 * A duration in seconds: a finite number of at least 0, as QTI's max-time is one (QTI 3.0.1 IM
 * §2.8.5, `max-time`, an `xs:double` of seconds), never an infinity or NaN.
 */
export const Seconds = Schema.Number.check(
  Schema.isFinite(),
  Schema.isGreaterThanOrEqualTo(0),
).pipe(Schema.brand("Seconds"));

/**
 * A duration in seconds.
 */
export type Seconds = typeof Seconds.Type;

/**
 * A max-time and a time-multiplier whose product is past the largest finite double: no time a
 * clock can hold, so no budget.
 */
export class AllowedTimeOverflow extends Schema.TaggedError<AllowedTimeOverflow>()(
  "AllowedTimeOverflow",
  { maxTime: Seconds, multiplier: Schema.Number },
) {
  /**
   * The two numbers, and the repair.
   */
  override get message(): string {
    return `A max-time of ${String(this.maxTime)} seconds times the additional testing time's multiplier ${String(this.multiplier)} is past the largest finite number of seconds; write a smaller max-time or time-multiplier (AfA PNP 3.0 IM §5.6.1)`;
  }
}

/**
 * Apply a candidate's additional testing time to a max-time.
 *
 * AfA PNP 3.0 IM §4.1.20: "If a test has a time limit, the user will be allowed additional time to
 * complete the test." The options (IM §5.6.1 to §5.6.3, IG §5.2.4): `time-multiplier` multiplies
 * the set time ("the number 1.5 to indicate the candidate should have 90 minutes" for 60);
 * `fixed-minutes` adds that many minutes ("the number 30 ... 90 minutes of testing time" for 60);
 * `unlimited` lets "the candidate ... choose when they feel they have completed the assessment",
 * so there is no max-time. No additional testing time leaves the max-time as it is.
 *
 * It acts on max-time alone: QTI's max-time, in seconds (QTI 3.0.1 IM §2.8.5, `max-time`). What
 * the additional time does to a min-time is not stated here.
 *
 * @param maxTime The max-time, in seconds.
 * @param additional The candidate's additional testing time, none when the profile gives none:
 *   the settings of an active `additional-testing-time` (`supports.ts`, `activeSettings` of
 *   `PnpSupports.features["additional-testing-time"]`, flattened).
 * @returns The max-time the candidate is allowed, in seconds: `maxTime × multiplier`,
 *   `maxTime + 60 × minutes`, `maxTime` without additional time, or none for unlimited; refused
 *   where the multiplied time is past every finite number (a fixed number of minutes, a safe
 *   integer, never takes it there).
 */
export const maxTimeWithAdditionalTime = (
  maxTime: Seconds,
  additional: Option.Option<TestingTimeAllowance>,
): Result.Result<Option.Option<Seconds>, AllowedTimeOverflow> =>
  Option.match(additional, {
    onNone: () => Result.succeed(Option.some(maxTime)),
    onSome: (allowance) => {
      switch (allowance._tag) {
        case "time-multiplier": {
          const allowed = maxTime * allowance.multiplier;

          return Number.isFinite(allowed)
            ? Result.succeed(Option.some(Seconds.make(allowed)))
            : Result.fail(new AllowedTimeOverflow({ maxTime, multiplier: allowance.multiplier }));
        }
        case "fixed-minutes": {
          return Result.succeed(Option.some(Seconds.make(maxTime + 60 * allowance.minutes)));
        }
        case "unlimited": {
          return Result.succeed(Option.none());
        }
      }
    },
  });
