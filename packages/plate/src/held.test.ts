/**
 * The host's test of whether a response changed (`sameResponse` in `#plate/held.ts`), against the
 * invariant every identity test holds: a value is the same as itself, NaN included, whatever its
 * cardinality.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { sameResponse } from "#plate/held.ts";
import { recordOf, single } from "@qti-pie/processing/value.ts";
import type { Value } from "@qti-pie/processing/value.ts";
import { boxHolds } from "#plate/test/box.ts";

/**
 * The numbers a value of the identity box holds: NaN, both zeros, a fraction and an infinity.
 */
const numbers = [Number.NaN, -0, 0, 2.5, Number.POSITIVE_INFINITY] as const;

/**
 * The shapes a value of the identity box takes: a single, a container of each kind holding the
 * number after a 1, and a record whose `floatValue` is the number.
 */
const shapes = ["single", "multiple", "ordered", "record"] as const;

/**
 * Draw a value of the identity box: a float or a duration of each of {@link numbers}, in each of
 * {@link shapes} (a record's field is a float).
 */
const identityCase: Gen<Value> = (source) => {
  const base = source.draw(element(["float", "duration"] as const));
  const number = source.draw(element(numbers));

  const shape = source.draw(element(shapes));
  switch (shape) {
    case "single": {
      return single(base, number);
    }
    case "multiple":
    case "ordered": {
      return { base, kind: shape, values: [1, number] };
    }
    case "record": {
      return recordOf([{ name: "floatValue", value: single("float", number) }]);
    }
  }
};

/**
 * How many values {@link identityCase} draws: two base types by five numbers by four shapes.
 */
const IDENTITY_CASES = 2 * 5 * 4;

describe("sameResponse", () => {
  it.effect(
    `holds every value the same as itself, NaN included: ${String(IDENTITY_CASES)} values`,
    (ctx) =>
      Effect.andThen(
        boxHolds(identityCase, IDENTITY_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every float and duration of NaN, -0, 0, 2.5 and Infinity, as a single, in a multiple and an ordered container after a 1, and as a record's floatValue",
              caseHang: Duration.seconds(30),
              coverage: requiredInSpace<"NaN" | "a number">(["NaN", "a number"]),
              generator: identityCase,
              literal: Formatter.format,
              oracle: {
                kind: "universal",
                name: "an identity test is reflexive: a value is the same as itself, so the host never reads an untouched response as changed",
              },
              suite: "plate/held/same-response-reflexive",
            },
            (value, c) =>
              Effect.sync(() => {
                c.note(Formatter.format(value).includes("NaN") ? "NaN" : "a number");

                assert.isTrue(sameResponse(value, value));
              }),
          ),
        ),
      ),
  );
});
