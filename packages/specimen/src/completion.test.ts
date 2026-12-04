/**
 * Completion over every kind specimen writes: each floor case's item compiled by processing, its
 * requirements derived (`requirementsOf`), and the case's response read by them. A response the
 * child left empty is unanswered, and every right one is answered: a whole answer the key gives
 * never reads as partly answered, whatever the kind, so no review screen warns a child whose
 * answer is whole.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import { readXml } from "@qti-pie/crust/read.ts";
import {
  compileItem,
  itemCompletion,
  requirementsOf,
  responseCompletion,
} from "@qti-pie/processing";
import type { Completion } from "@qti-pie/processing";
import { writeValue } from "@qti-pie/processing/lexical.ts";
import { numbered } from "@qti-pie/processing/testing.ts";
import { singlesOf } from "@qti-pie/processing/value.ts";
import type { Single, Value } from "@qti-pie/processing/value.ts";
import { floorCases } from "#specimen/floor.ts";
import type { Case } from "#specimen/specimen.ts";

/**
 * A value's lexical form, none for a file, which has no text.
 *
 * @param single - The value.
 * @returns Its lexical form.
 */
const writtenOf = (single: Single): readonly string[] =>
  single.base === "file" ? [] : [writeValue(single)];

/**
 * A response's values in their lexical forms: none for NULL.
 *
 * @param value - The response's value, or none where the child left it untouched.
 * @returns Its values.
 */
const textsOf = (value: Value | undefined): readonly string[] => {
  if (value === undefined) {
    return [];
  }
  switch (value.kind) {
    case "null":
    case "record":
      return [];
    case "single":
      return writtenOf(value);
    case "multiple":
    case "ordered":
      return singlesOf(value).flatMap(writtenOf);
  }
};

/**
 * A case's completion as its item's requirements read its response, or none where its item takes
 * no answer. A response still at the attempt's start (its declared default, a slider's start)
 * is one the child gave nothing, as a host reads it (metis's `isAnswered`, the AlphaTest player's
 * untouched slider that posts nothing).
 *
 * @param held - The case.
 * @returns Its completion.
 */
const completionOf = (held: Case): Completion | undefined => {
  const root = numbered(Effect.runSync(readXml(new TextEncoder().encode(held.item.xml))).root);
  const compiled = compileItem(root, { sha256: "2".repeat(64) });
  const item = compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
  const [first, ...rest] = requirementsOf(item.interactions).map((requirement) => {
    const posted = textsOf(held.response.posted[requirement.response]);
    const start = textsOf(item.declarations.get(requirement.response)?.default);
    const atStart =
      start.length > 0 &&
      start.length === posted.length &&
      start.every((text, place) => posted[place] === text);
    const given = atStart ? [] : posted;
    return responseCompletion(requirement, given);
  });
  return first === undefined ? undefined : itemCompletion([first, ...rest]);
};

describe("completion over specimen's every kind", () => {
  it("reads an empty response unanswered and a right one answered, on every floor case", () => {
    const misread = floorCases.flatMap((held) => {
      const completion = completionOf(held);
      if (completion === undefined) {
        return [];
      }
      const expected =
        held.description.answer === "empty"
          ? "unanswered"
          : held.description.answer === "right"
            ? "answered"
            : completion;
      return completion === expected
        ? []
        : [
            {
              answer: held.description.answer,
              completion,
              kind: held.description.interaction.kind,
            },
          ];
    });
    assert.deepStrictEqual(misread, []);
  });

  it("reaches every kind but End Attempt and Media, which take no answer", () => {
    const kinds = (answered: boolean): ReadonlySet<string> =>
      new Set(
        floorCases
          .filter((held) => (completionOf(held) !== undefined) === answered)
          .map((held) => held.description.interaction.kind),
      );
    assert.deepStrictEqual(kinds(false), new Set(["end-attempt", "media"]));
    assert.strictEqual(kinds(true).size, 17);
  });
});
