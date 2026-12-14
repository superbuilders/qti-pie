/**
 * A Hotspot's or Hottext's limit messages are messages for limits the interaction writes:
 * `data-max-selections-message` where `max-choices` limits the picks (QTI 3.0.1: `max-choices` 0
 * means no limit), `data-min-selections-message` where `min-choices` is written. Every setting of
 * both kinds' picks, limits and messages is written and read back.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Option } from "effect";
import { attributeOf, bodyOf, interactionsOf, kindQuery, rootOf } from "#specimen/test/kinds.ts";

describe("limit messages", () => {
  it("writes each limit message only for a limit its Hotspot or Hottext writes", () => {
    const free = ["areas", "hottexts", "least", "messages", "picks", "right"];
    const misplaced = (["hotspot", "hottext"] as const).flatMap((name) =>
      interactionsOf(name, kindQuery(name, free, {})).flatMap((interaction) => {
        const body = rootOf(bodyOf(interaction));
        const most = Number(Option.getOrElse(attributeOf(body, "max-choices"), () => "1"));
        const least = attributeOf(body, "min-choices");
        const max = Option.isSome(attributeOf(body, "data-max-selections-message"));
        const min = Option.isSome(attributeOf(body, "data-min-selections-message"));

        return [
          ...(max && most === 0 ? [`${name}: a max message with no max-choices`] : []),
          ...(min && Option.isNone(least) ? [`${name}: a min message with no min-choices`] : []),
        ];
      }),
    );

    assert.deepStrictEqual(misplaced, []);
  });
});
