/**
 * The splice against an oracle that counts nothing in bytes: the same characters replaced in the
 * text's UTF-16 string, at the indices that start them. Over a text of every UTF-8 length (1 to 4
 * bytes) and U+FEFF, first and after a slot, every slot between two character boundaries is
 * spliced as the oracle splices it, and every slot with an end inside a character is refused.
 *
 * And a JSON content stored with its `rawXml` as a slot (`storedJsonOf` of
 * `#qti-history/publish.ts`) against TimeBack's own replies (two items of beyond-qti-2's fixtures,
 * `src/test/fixtures/`): served, it is the JSON `JSON.stringify` writes of the item, byte for byte,
 * with or without slots in its XML, and its stored text holds no copy of the XML.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { dictionary, word } from "@bjornpagen/testing/dictionary";
import { element, string } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { agree, exact } from "@bjornpagen/testing/oracle";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter, Option, Result, Schema } from "effect";
import { readXml } from "@qti-pie/crust/read.ts";
import { pointerSlotsAt } from "#qti-history/json-slots.ts";
import { storedJsonOf } from "#qti-history/publish.ts";
import { sentSplicesSource, sourcePlaceholderOf, spliced } from "#qti-history/splice.ts";
import * as g from "@bjornpagen/grizzle/schema";

/**
 * A text whose characters take 1, 2, 3 and 4 UTF-8 bytes, with U+FEFF, which a decoder drops at
 * the start of a piece unless told to keep it, first and between the others.
 */
const characters = ["﻿", "a", "×", "﻿", "€", "𝑥", "b"] as const;
const sample = characters.join("");

/**
 * Where each character after the first starts, in UTF-8 bytes and in UTF-16 units, and the text's
 * end; with the text's start, every character boundary.
 */
const boundaries: readonly { readonly byte: number; readonly unit: number }[] = characters.map(
  (_, k) => {
    const before = characters.slice(0, k + 1).join("");

    return { byte: Buffer.byteLength(before, "utf8"), unit: before.length };
  },
);

/**
 * The value every slot is filled with, as an XML attribute writes it.
 */
const filler = "x&y";

describe("spliced", () => {
  it("replaces every slot between character boundaries as a splice of its characters does", () => {
    const all = [{ byte: 0, unit: 0 }, ...boundaries];
    for (const [i, start] of all.entries()) {
      for (const end of all.slice(i + 1)) {
        const served = spliced(sample, [
          {
            slot: { encoding: "xmlAttribute", from: BigInt(start.byte), to: BigInt(end.byte) },
            value: filler,
          },
        ]);

        assert.strictEqual(
          served,
          `${sample.slice(0, start.unit)}x&amp;y${sample.slice(end.unit)}`,
          `[${start.byte}, ${end.byte})`,
        );
      }
    }
  });

  it("refuses every slot that starts or ends inside a character", () => {
    const starts = new Set([0, ...boundaries.map((at) => at.byte)]);
    const size = Buffer.byteLength(sample, "utf8");

    for (let from = 0; from < size; from += 1) {
      for (let to = from + 1; to <= size; to += 1) {
        if (starts.has(from) && starts.has(to)) {
          continue;
        }

        assert.throws(
          () =>
            spliced(sample, [
              {
                slot: { encoding: "xmlAttribute", from: BigInt(from), to: BigInt(to) },
                value: filler,
              },
            ]),
          RangeError,
          undefined,
          `[${from}, ${to})`,
        );
      }
    }
  });

  it("refuses a sample holding a lone surrogate", () => {
    assert.throws(
      () =>
        spliced("a\uD800", [
          { slot: { encoding: "xmlAttribute", from: 0n, to: 1n }, value: filler },
        ]),
      RangeError,
    );
  });
});

/**
 * TimeBack's replies of two items, as its API returned them: each a JSON object whose `rawXml` is
 * the item's XML.
 */
const realItems = ["choice-written-as-json.json", "text-entry.json"] as const;

/**
 * A JSON object as a record of its members.
 */
const JsonObject = Schema.Record(Schema.String, Schema.Unknown);

/**
 * A real item's reply, read from its fixture.
 *
 * @param file - The fixture's name.
 * @returns The reply and its XML.
 */
const realItemOf = (file: string) => {
  const value = Schema.decodeUnknownSync(JsonObject)(
    JSON.parse(readFileSync(path.resolve(import.meta.dirname, "test", "fixtures", file), "utf8")),
  );
  const xml = value["rawXml"];
  if (typeof xml !== "string") {
    throw new TypeError(`${file}: no rawXml`);
  }

  return { value, xml };
};

/**
 * A value to fill an XML attribute's slot with that XML 1.0 can hold: `&`, `<`, `"` and `'`, a tab,
 * a line feed and a carriage return, which attribute-value normalization would turn to spaces, a
 * 2-, 3- and 4-byte character, U+2028 and `/`.
 */
const awkwardXml = "a&b<c\"d'e\tf\ng\rhé€𝑥\u2028/";

/**
 * A value as an XML attribute's value delimited by `"` or `'`, per XML 1.0: `&`, `<`, `"` and `'`
 * as references (§3.1, AttValue), `&` first, and tab, line feed and carriage return as character
 * references, which attribute-value normalization keeps (§3.3.3).
 *
 * @param value - The value.
 * @returns Its attribute text.
 */
const asXmlAttribute = (value: string) =>
  Array.from(value)
    .map(
      (character) =>
        ({
          "\t": "&#x9;",
          "\n": "&#xA;",
          "\r": "&#xD;",
          '"': "&quot;",
          "&": "&amp;",
          "'": "&apos;",
          "<": "&lt;",
        })[character] ?? character,
    )
    .join("");

/**
 * The UTF-8 byte offset of a UTF-16 index of `text`.
 *
 * @param text - The text.
 * @param index - A UTF-16 index within it.
 * @returns Its byte offset.
 */
const bytesBefore = (text: string, index: number) =>
  Buffer.byteLength(text.slice(0, index), "utf8");

/**
 * The characters of a JSON string of `text`, between its quotes, as `JSON.stringify` writes them.
 *
 * @param text - The text.
 * @returns Its JSON string's characters.
 */
const jsonCharacters = (text: string) => JSON.stringify(text).slice(1, -1);

/**
 * Each character an attribute's value is tested with: every one XML 1.0 escapes in an attribute
 * value or normalizes (§3.1, §3.3.3), a 2-, 3- and 4-byte character, U+2028, `/` and a letter.
 */
const attributeCharacters = dictionary([
  "&",
  "<",
  ">",
  '"',
  "'",
  "\t",
  "\n",
  "\r",
  " ",
  "é",
  "€",
  "𝑥",
  "\u2028",
  "/",
  "a",
]);

/**
 * Every value of up to three of {@link attributeCharacters}, each in an attribute delimited by `"`
 * and by `'`.
 */
const attributeSpace: Gen<readonly [string, '"' | "'"]> = (source) => [
  source.draw(string(word(attributeCharacters), { max: 3, min: 0 })),
  source.draw(word(dictionary(['"', "'"] as const))),
];

describe("storedJsonOf", () => {
  it.effect(
    "stores no copy of a real item's XML, and serves TimeBack's JSON byte for byte, its XML's slots filled",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "each of TimeBack's real item replies, its every identifier attribute a slot",
            caseHang: Duration.seconds(60),
            coverage: requiredInSpace<(typeof realItems)[number]>(realItems),
            generator: (source) => ({ file: source.draw(element(realItems)) }),
            literal: Formatter.format,
            oracle: {
              kind: "second-implementation",
              name: "the JSON as TimeBack wrote it, JSON.stringify of the item, its XML's slots filled inside its rawXml",
            },
            suite: "timeback/stored-json",
          },
          ({ file }, c) =>
            Effect.gen(function* realItem() {
              c.note(file);
              const { value: item, xml } = realItemOf(file);
              const whole = JSON.stringify(item);
              const kept = Result.getOrThrow(
                storedJsonOf(whole, pointerSlotsAt(new Map()), Option.some(xml)),
              );
              assert.strictEqual(kept.slots.length, 1, "the JSON's rawXml is its one slot");
              const [xmlSlot] = kept.slots;
              assert.isDefined(xmlSlot, "the JSON's rawXml is a slot");
              assert.isTrue(Option.isNone(xmlSlot.digest), "the slot is the source's");
              const stored = {
                from: xmlSlot.from,
                text: new TextDecoder().decode(kept.bytes),
                to: xmlSlot.to,
              };
              const opening = 'identifier="';
              const ranges: { readonly from: number; readonly to: number }[] = [];
              for (let at = xml.indexOf(opening); at >= 0; at = xml.indexOf(opening, at + 1)) {
                const from = at + opening.length;
                ranges.push({ from, to: xml.indexOf('"', from) });
              }
              const escaped = jsonCharacters(xml);
              const inJson = stored.from + 1;
              const atInJson = (index: number) =>
                BigInt(inJson + bytesBefore(escaped, jsonCharacters(xml.slice(0, index)).length));
              const rawXmlSlot = {
                encoding: "jsonValue",
                from: BigInt(stored.from),
                to: BigInt(stored.to),
              } as const;

              assert.isFalse(stored.text.includes(escaped), "the stored JSON holds no XML");
              assert.isAbove(ranges.length, 1, "the item holds slots");
              yield* agree(
                [
                  [
                    "the stored JSON served",
                    spliced(stored.text, [{ slot: rawXmlSlot, value: xml }]),
                  ],
                  ["TimeBack's JSON", whole],
                ],
                exact,
              );
              yield* agree(
                [
                  [
                    "the stored JSON served with its XML's slots filled",
                    spliced(stored.text, [
                      {
                        slot: rawXmlSlot,
                        value: spliced(
                          xml,
                          ranges.map(
                            ({ from, to }) =>
                              ({
                                slot: {
                                  encoding: "xmlAttribute",
                                  from: BigInt(bytesBefore(xml, from)),
                                  to: BigInt(bytesBefore(xml, to)),
                                },
                                value: awkwardXml,
                              }) as const,
                          ),
                        ),
                      },
                    ]),
                  ],
                  [
                    "TimeBack's JSON with the slots filled inside its rawXml",
                    spliced(
                      whole,
                      ranges.map(
                        ({ from, to }) =>
                          ({
                            slot: {
                              encoding: "jsonString",
                              from: atInJson(from),
                              to: atInJson(to),
                            },
                            value: asXmlAttribute(awkwardXml),
                          }) as const,
                      ),
                    ),
                  ],
                ],
                exact,
              );
            }),
        ),
      ),
  );

  it.effect(
    "writes an attribute's value that XML 1.0's reader gives back exactly, in either quote",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every value of up to three characters, each a character an attribute value escapes or normalizes (&, <, >, \", ', tab, line feed, carriage return, space), a 2-, 3- or 4-byte character, U+2028, / or a letter, in a value delimited by \" and by '",
            caseHang: Duration.seconds(10),
            coverage: requiredInSpace<"apostrophe" | "quote">(["apostrophe", "quote"]),
            generator: attributeSpace,
            literal: ([value, quote]) => `${quote}${JSON.stringify(value)}`,
            oracle: {
              kind: "universal",
              name: "a round trip through crust's XML 1.0 reader: the attribute it reads is the value written",
            },
            suite: "timeback/splice/attribute",
          },
          ([value, quote], c) =>
            Effect.gen(function* attributeRoundTrip() {
              c.note(quote === '"' ? "quote" : "apostrophe");
              const text = spliced(`<a v=${quote}x${quote}/>`, [
                { slot: { encoding: "xmlAttribute", from: 6n, to: 7n }, value },
              ]);
              const document = yield* readXml(new TextEncoder().encode(text));
              assert.strictEqual(document.root.attributes[0]?.value, value, text);
            }),
        ),
      ),
  );

  it("refuses an attribute's value XML 1.0 cannot hold", () => {
    assert.throws(
      () =>
        spliced('<a v="x"/>', [
          { slot: { encoding: "xmlAttribute", from: 6n, to: 7n }, value: "\u0001" },
        ]),
      RangeError,
    );
  });

  it("stores a rawXml that is not the source as it was sent, no slot", () => {
    const text = '{"rawXml":"<a/>"}';
    const stored = Result.getOrThrow(
      storedJsonOf(text, pointerSlotsAt(new Map()), Option.some("<b/>")),
    );

    assert.strictEqual(new TextDecoder().decode(stored.bytes), text);
    assert.isEmpty(stored.slots);
  });

  it("places the slot at the member, not at a rawXml inside another value", () => {
    const text = '{"note":"\\"rawXml\\":\\"<a/>\\"","rawXml":"<a/>"}';
    const stored = Result.getOrThrow(
      storedJsonOf(text, pointerSlotsAt(new Map()), Option.some("<a/>")),
    );
    const [placed] = stored.slots;
    const slot = {
      encoding: "jsonValue",
      from: BigInt(placed?.from ?? 0),
      to: BigInt(placed?.to ?? 0),
    } as const;

    const served = spliced(new TextDecoder().decode(stored.bytes), [{ slot, value: "<a/>" }]);

    assert.strictEqual(stored.slots.length, 1, "only the member is a slot");
    assert.strictEqual(served, text);
  });
});

/**
 * The addresses a sent document's slots are drawn from: an empty one (refused: an address is at
 * least a byte), a signed address with an escaped `&`, a `data:` URI, one holding a multibyte
 * character and one holding a `>`, and the stored pieces between them: each begins with the byte
 * that ends an address (a closing quote, or a `srcset` candidate's space), as munge's slots stand.
 */
const sentAddresses = [
  "",
  "https://cdn.example.test/a.png?X-Amz-Signature=1&amp;v=2",
  "data:image/png;base64,iVBORw0KGgo=",
  "https://média.example.test/é.png",
  "ttps://a",
] as const;
const sentPieces = ['<p><img src="', '" alt="x"/><img src="', '"/>\u00e9</p>', " 2x, "] as const;

describe("sentSplicesSource", () => {
  it.effect(
    "accepts exactly the sent texts a stored source was written from: the same bytes outside its slots, an address of at least one byte at each",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "every document of one to three slots, each slot's address one of five (empty, signed, data:, multibyte, short), the stored pieces between them ending a quote or a srcset candidate, and each such document with one byte outside its slots changed",
            caseHang: Duration.seconds(10),
            coverage: requiredInSpace<"accepted" | "refused">(["accepted", "refused"]),
            generator: (source) => ({
              addresses: [
                source.draw(element(sentAddresses)),
                source.draw(element(sentAddresses)),
                source.draw(element(sentAddresses)),
              ],
              perturbed: source.draw(element([false, true] as const)),
              slots: source.draw(element([1, 2, 3] as const)),
              trailer: source.draw(element(sentPieces)),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "universal",
              name: "the source's definition (storedSourceOf of #qti-history/publish.ts): the sent bytes with each address's range written as its placeholder; a perturbed or empty-addressed text was written from no such source",
            },
            suite: "timeback/splice/sent",
          },
          ({ addresses, perturbed, slots, trailer }, c) =>
            Effect.sync(() => {
              const utf8 = (text: string) => new TextEncoder().encode(text);
              const placeholder = sourcePlaceholderOf(g.Sha256.ofBytes(utf8("x")));
              const chosen = addresses.slice(0, slots);
              const pieces = [...chosen.map((_, k) => sentPieces[k % 2] ?? ""), trailer];
              const sent = pieces
                .map((piece, k) => `${piece}${k < chosen.length ? (chosen[k] ?? "") : ""}`)
                .join("");
              let stored = "";
              const ranges: { from: bigint; to: bigint }[] = [];
              for (const [k, piece] of pieces.entries()) {
                stored += piece;
                if (k >= chosen.length) {
                  continue;
                }
                const from = BigInt(utf8(stored).length);
                stored += placeholder;
                ranges.push({ from, to: BigInt(utf8(stored).length) });
              }
              const changed = perturbed ? sent.replace("<p>", "<q>") : sent;
              const expected = !perturbed && chosen.every((address) => address.length > 0);
              c.note(expected ? "accepted" : "refused");
              assert.strictEqual(
                sentSplicesSource(utf8(stored), ranges, utf8(changed)),
                expected,
                JSON.stringify({ changed, stored }),
              );
            }),
        ),
      ),
  );
});
