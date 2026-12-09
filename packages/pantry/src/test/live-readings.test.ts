/**
 * Whether a reading still says what a record cites (`live-readings.ts` `stillSays`), over a
 * register written here.
 *
 * Oracle: the module's stated contract, a reading says a sentence only where the reading exists and
 * its text holds the sentence, read off a register whose readings the test writes itself.
 */
import { assert, describe, it } from "@effect/vitest";
import { readingsOf, stillSays } from "#pantry/test/live-readings.ts";

/**
 * A register of one reading, its sentence wrapped across two lines.
 */
const register = readingsOf(
  ["## Readings", "", "1. [`kept`] **Kept.** The value is", "   read as written."].join("\n"),
);

describe("stillSays", () => {
  it("holds of a sentence a reading says, however the register wraps it", () => {
    assert.isTrue(stillSays(register, "kept", "The value is read\nas written."));
  });

  it("holds of no sentence, the empty one included, for a reading the register does not hold", () => {
    assert.isFalse(stillSays(register, "withdrawn", "The value is read as written."));
    assert.isFalse(stillSays(register, "withdrawn", ""));
  });
});
