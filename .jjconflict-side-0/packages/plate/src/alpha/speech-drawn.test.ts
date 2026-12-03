/**
 * Alpha's drawn words (`#plate/alpha/speech-drawn.ts`) over invented items: a `data-latex` element
 * in a said part is refused; one silenced by `data-qti-suppress-tts`, or outside what a document
 * shows, is not; an item without one passes.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import { drawnRefusals } from "#plate/alpha/speech-drawn.ts";
import { readSource } from "#plate/document/read.ts";

/**
 * An item around a body.
 *
 * @param body The body's content.
 * @returns The item's bytes.
 */
const itemOf = (body: string): Uint8Array =>
  new TextEncoder().encode(
    `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="a" title="A" adaptive="false" time-dependent="false" xml:lang="en-US"><qti-item-body>${body}</qti-item-body></qti-assessment-item>`,
  );

describe("drawnRefusals", () => {
  it.effect("refuses drawn words that are said, and nothing else", () =>
    Effect.gen(function* drawn() {
      const said = yield* Effect.orDie(
        readSource(
          "a.xml",
          itemOf('<p>A bus goes <span class="m" data-latex="25"></span> miles.</p>'),
        ),
      );
      const silent = yield* Effect.orDie(
        readSource(
          "b.xml",
          itemOf(
            '<p>A bus goes <span data-qti-suppress-tts="all"><span data-latex="25"></span></span> far.</p>',
          ),
        ),
      );
      const plain = yield* Effect.orDie(readSource("c.xml", itemOf("<p>A bus goes 25 miles.</p>")));

      assert.deepStrictEqual(
        drawnRefusals(said).map((refusal) => [refusal.law, refusal.path]),
        [["sayable", "qti-assessment-item/qti-item-body/p/span"]],
      );
      assert.deepStrictEqual(drawnRefusals(silent), []);
      assert.deepStrictEqual(drawnRefusals(plain), []);

      const modal = yield* Effect.orDie(
        readSource(
          "d.xml",
          new TextEncoder().encode(
            '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="a" title="A" adaptive="false" time-dependent="false" xml:lang="en-US"><qti-item-body><p>Read.</p></qti-item-body>' +
              '<qti-modal-feedback outcome-identifier="F" identifier="x" show-hide="show"><p>It is <span data-latex="25"></span>.</p></qti-modal-feedback>' +
              '<qti-response-declaration identifier="R" cardinality="single" base-type="string" data-latex="7"/></qti-assessment-item>',
          ),
        ),
      );
      assert.deepStrictEqual(
        drawnRefusals(modal).map((refusal) => refusal.path),
        ["qti-assessment-item/qti-modal-feedback/p/span"],
      );
    }),
  );
});
