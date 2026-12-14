/**
 * The host's state under its contract (`#plate/held.ts`): its test of whether a response changed
 * (`sameResponse`), against the invariant every identity test holds, a value is the same as
 * itself, NaN included, whatever its cardinality; and `changed`, held against two invariants of
 * the contract itself, by exhaustive search over every order a host may receive a small set of
 * changes in:
 *
 * - **No write is lost.** Changes applied with `changed` to the latest state, in any order, leave
 *   each response at the value the last change to write it wrote, and every response no change
 *   wrote at its start: what the islands wrote, response by response, as a map of last writes gives
 *   it, independently of how the changes interleave with the host's renders.
 * - **A restore is told by `from` alone.** Every state `changed` gives keeps the restore it descends
 *   from, and each `heldOf` mints another, so `<Responses>` replaces what the islands show exactly
 *   at a restore.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter, Option, Result } from "effect";
import { answerOf, changed, EndedUnheld, endedOf, heldOf, sameResponse } from "#plate/held.ts";
import type { Change, Held } from "#plate/held.ts";
import type { Responses } from "#plate/model/values.ts";
import { endedName, parseInstance } from "#plate/instance.ts";
import { recordOf, single, textValue } from "@qti-pie/processing/value.ts";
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

describe("answerOf and endedOf", () => {
  it("fail with EndedUnheld, never throw, for a press naming a response no End Attempt holds, the form's own input", () => {
    const held = heldOf({ RESPONSE: textValue("identifier", "A") });

    assert.deepStrictEqual(
      Result.getFailure(answerOf(held, Option.some("RESPONSE"))),
      Option.some(new EndedUnheld({ response: "RESPONSE" })),
      "the press's entry is the form's input, so naming a response that is no single boolean is a failure the host answers, not a defect (error-messages: a defect is a bug in the caller's composition, never in the input)",
    );
    assert.deepStrictEqual(
      Result.getFailure(answerOf(held, Option.some("ABSENT"))),
      Option.some(new EndedUnheld({ response: "ABSENT" })),
    );
  });

  it("reads a file under the End Attempt's name as no press, since plate's button posts text alone", () => {
    const instance = Result.getOrThrow(parseInstance("item-1"));
    const form = new FormData();
    form.set(endedName(instance), new File(["x"], "x.txt"));

    assert.deepStrictEqual(endedOf(form, instance), Option.none());
  });
});

/**
 * The state the host starts from: three responses, each at 0.
 */
const start: Responses = {
  A: single("integer", 0n),
  B: single("integer", 0n),
  C: single("integer", 0n),
};

/**
 * The changes islands hand the host: two islands' writes of their own responses, and one of a
 * typed response's box beside its value.
 */
const changes: readonly Change[] = [
  { responses: { A: single("integer", 1n) }, typed: {} },
  { responses: { B: single("integer", 2n) }, typed: {} },
  {
    responses: { A: single("integer", 3n), C: single("integer", 4n) },
    typed: { C: { texts: ["4"], unread: false } },
  },
];

/**
 * Every order of a list.
 *
 * @param items The list.
 * @returns Its permutations.
 */
const orders = <A>(items: readonly A[]): readonly (readonly A[])[] =>
  items.length === 0
    ? [[]]
    : items.flatMap((item, index) =>
        orders([...items.slice(0, index), ...items.slice(index + 1)]).map((rest) => [
          item,
          ...rest,
        ]),
      );

describe("changed", () => {
  it("keeps every write, in every order the host receives the changes", () => {
    for (const order of orders(changes)) {
      const before = heldOf(start);
      const after = order.reduce<Held>((latest, change) => changed(latest, change), before);
      const lastWrites = new Map<string, unknown>(Object.entries(start));
      const lastTyped = new Map<string, unknown>();

      for (const change of order) {
        for (const [identifier, value] of Object.entries(change.responses)) {
          lastWrites.set(identifier, value);
        }

        for (const [identifier, typed] of Object.entries(change.typed)) {
          lastTyped.set(identifier, typed);
        }
      }

      assert.deepStrictEqual(new Map(Object.entries(after.responses)), lastWrites);
      assert.deepStrictEqual(new Map(Object.entries(after.typed)), lastTyped);
      assert.strictEqual(after.from, before.from);
    }
  });

  it("is told from a restore by from alone", () => {
    const first = heldOf(start);
    const restored = heldOf(start);

    assert.notStrictEqual(first.from, restored.from);
    const written = changed(restored, { responses: { A: single("integer", 1n) }, typed: {} });

    assert.strictEqual(written.from, restored.from);
  });
});
