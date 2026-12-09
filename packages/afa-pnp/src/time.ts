/**
 * A part's or a test's max-time with a candidate's additional testing time applied.
 *
 * @module
 */
import { Option } from "effect";
import type { TestingTimeAllowance } from "#afa-pnp/model.ts";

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
 *   `maxTime + 60 × minutes`, `maxTime` without additional time, or none for unlimited.
 */
export const maxTimeWithAdditionalTime = (
  maxTime: number,
  additional: Option.Option<TestingTimeAllowance>,
): Option.Option<number> =>
  Option.match(additional, {
    onNone: () => Option.some(maxTime),
    onSome: (allowance) => {
      switch (allowance._tag) {
        case "time-multiplier": {
          return Option.some(maxTime * allowance.multiplier);
        }
        case "fixed-minutes": {
          return Option.some(maxTime + 60 * allowance.minutes);
        }
        case "unlimited": {
          return Option.none();
        }
      }
    },
  });
