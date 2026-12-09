/**
 * Opening a case's item reports why plate will not serve it before anything else: a document plate
 * does not accept as an item is refused as such, whatever its configuration holds.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect, Option } from "effect";
import { opened } from "#specimen/open.ts";
import { passage } from "#specimen/ui/read-aloud-items.ts";

describe("opening a case's item", () => {
  it.effect("refuses a document plate accepts as no item before decoding its configuration", () =>
    Effect.gen(function* refusedFirst() {
      const failure = yield* Effect.flip(
        opened(
          {
            configuration: { assets: [["", "https://example.org/x.svg"]], seed: "seed" },
            host: Option.none(),
            location: passage.location,
            xml: passage.xml,
          },
          Option.none(),
        ),
      );

      assert.strictEqual(failure._tag, "SpecimenRefused");
    }),
  );
});
