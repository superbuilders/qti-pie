/**
 * The pictures to describe (`#plate/speech/pictures.ts`) over an invented item: an `img` with no
 * `alt` and one whose `alt` is a placeholder (WCAG 2.2 F30) are listed with their choice, their
 * interaction, its choices and the stem; a described picture, a decorative `alt=""` and a silenced
 * picture are not.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import { readSource } from "#plate/document/read.ts";
import { picturesToDescribe } from "#plate/speech/pictures.ts";

describe("picturesToDescribe", () => {
  it.effect("lists the pictures with no alternative, with their context", () =>
    Effect.gen(function* pictures() {
      const source = yield* Effect.orDie(
        readSource(
          "item.xml",
          new TextEncoder().encode(
            '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="a" title="A" adaptive="false" time-dependent="false" xml:lang="en-US"><qti-item-body>' +
              '<p>Look at the picture. <img src="scene.png"/></p>' +
              '<qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-prompt>Which one is red?</qti-prompt>' +
              '<qti-simple-choice identifier="A"><img src="a.png" alt="Image"/></qti-simple-choice>' +
              '<qti-simple-choice identifier="B"><img src="b.png" alt="a green leaf"/></qti-simple-choice>' +
              '<qti-simple-choice identifier="C"><img src="c.png" alt=""/></qti-simple-choice>' +
              '<qti-simple-choice identifier="D" data-qti-suppress-tts="all"><img src="d.png"/></qti-simple-choice>' +
              "</qti-choice-interaction></qti-item-body></qti-assessment-item>",
          ),
        ),
      );
      const listed = picturesToDescribe(source);

      assert.deepStrictEqual(
        listed.map((picture) => [picture.src, picture.alt ?? null, picture.choice ?? null]),
        [
          ["scene.png", null, null],
          ["a.png", "Image", "A"],
        ],
      );
      assert.deepStrictEqual(listed[1]?.interaction, "qti-choice-interaction");
      assert.deepStrictEqual(
        listed[1]?.choices.map((choice) => choice.identifier),
        ["A", "B", "C", "D"],
      );
      assert.deepStrictEqual(listed[0]?.stem, ["Look at the picture.", "Which one is red?"]);
    }),
  );
});
