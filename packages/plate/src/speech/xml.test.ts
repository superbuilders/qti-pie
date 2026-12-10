/**
 * The bytes entries of `#plate/speech/xml.ts`, held to the functions they compose: over the same
 * bytes, `saidOfXml` gives what `saidOf` gives over `readSource`'s document, and `spokenCardsOfXml`
 * what `spokenCardsOf` gives, for an uncarded draft (plate's feedback item,
 * `fixtures/read-aloud/items/feedback.xml`, which names no catalog) and a carded one (the Elara
 * item copied from AlphaTest's math mastery gate, `fixtures/read-aloud/items/recorded-card.xml`,
 * whose stem is a recorded spoken card); and bytes that are no well-formed document (XML 1.0
 * section 2.1: one root element, whose end tag matches its start) fail with the reader's
 * `WellFormednessError`.
 *
 * @module
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import { readSource } from "#plate/document/read.ts";
import { saidOf } from "#plate/speech/said.ts";
import { spokenCardsOf } from "#plate/speech/spoken.ts";
import { saidOfXml, spokenCardsOfXml } from "#plate/speech/xml.ts";
import { fixturesDirectory } from "#plate/test/scratch.ts";

/**
 * The bytes of a read-aloud fixture item.
 *
 * @param name The item's file name.
 * @returns Its bytes.
 */
const itemBytes = (name: string): Uint8Array =>
  readFileSync(path.join(fixturesDirectory, "read-aloud", "items", name));

/**
 * Read a draft's bytes both ways and hold the entries to the functions they compose.
 *
 * @param location The draft's location.
 * @param bytes The draft's bytes.
 * @returns What `saidOfXml` gave, once it equals `saidOf` and its cards `spokenCardsOf`.
 */
const sameAsSource = Effect.fn("sameAsSource")(function* sameAsSource(
  location: string,
  bytes: Uint8Array,
) {
  const source = yield* readSource(location, bytes);
  const said = yield* saidOfXml(location, bytes);

  assert.deepStrictEqual(said, saidOf(source));
  assert.deepStrictEqual(yield* spokenCardsOfXml(location, bytes), spokenCardsOf(source));
  assert.isAbove(said.parts.length, 0);

  return said;
});

describe("saidOfXml and spokenCardsOfXml", () => {
  it.effect("give what saidOf and spokenCardsOf give over an uncarded draft's source", () =>
    Effect.gen(function* uncarded() {
      const said = yield* sameAsSource("items/feedback.xml", itemBytes("feedback.xml"));

      assert.isTrue(said.parts.every((part) => part.reading === "uncarded"));
    }),
  );

  it.effect("give what saidOf and spokenCardsOf give over a carded draft's source", () =>
    Effect.gen(function* carded() {
      const said = yield* sameAsSource("items/recorded-card.xml", itemBytes("recorded-card.xml"));

      assert.isTrue(said.parts.every((part) => part.reading === "recorded"));
    }),
  );

  it.effect("fail with the reader's WellFormednessError on a document whose root never ends", () =>
    Effect.gen(function* malformed() {
      const bytes = new TextEncoder().encode(
        '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0"><qti-item-body>',
      );

      assert.strictEqual(
        (yield* Effect.flip(saidOfXml("items/broken.xml", bytes)))._tag,
        "WellFormednessError",
      );
      assert.strictEqual(
        (yield* Effect.flip(spokenCardsOfXml("items/broken.xml", bytes)))._tag,
        "WellFormednessError",
      );
    }),
  );
});
