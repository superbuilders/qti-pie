/**
 * The splice against an oracle that counts nothing in bytes: the same characters replaced in the
 * text's UTF-16 string, at the indices that start them. Over a text of every UTF-8 length (1 to 4
 * bytes) and U+FEFF, first and after a slot, every slot between two character boundaries is
 * spliced as the oracle splices it, and every slot with an end inside a character is refused.
 *
 * And a JSON content stored with its `rawXml` as a slot (`storedJsonOf`) against TimeBack's own
 * replies (two items of beyond-qti-2's fixtures, `src/test/fixtures/`): served, it is the JSON
 * `JSON.stringify` writes of the item, byte for byte, with or without slots in its XML, and its
 * stored text holds no copy of the XML.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { agree, exact } from "@bjornpagen/testing/oracle";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter, Schema } from "effect";
import { spliced, storedJsonOf } from "#timeback/splice.ts";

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
 * A value to fill a slot with that every escaping writes: `&`, `<` and `"` for XML, `"`, `\` and
 * a control character for JSON, a 2-, 3- and 4-byte character, U+2028 and `/`.
 */
const awkward = 'a&b<c"d\\e\u0001é€𝑥\u2028/';

/**
 * A value as an XML attribute's value delimited by `"`: `&`, `<` and `"` written as references
 * (XML 1.0 §3.1, AttValue), `&` first. The old JSON slots inside `rawXml` wrote it as a JSON
 * string's characters.
 *
 * @param value - The value.
 * @returns Its attribute text.
 */
const asXmlAttribute = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");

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
              const stored = storedJsonOf(item, xml);
              const whole = JSON.stringify(item);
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
                                value: awkward,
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
                            value: asXmlAttribute(awkward),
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

  it("refuses a JSON whose rawXml is not the stored XML", () => {
    assert.throws(() => storedJsonOf({ rawXml: "<a/>" }, "<b/>"), RangeError);
  });

  it("refuses a JSON JSON.stringify writes otherwise than member by member", () => {
    assert.throws(() => storedJsonOf({ dropped: undefined, rawXml: "<a/>" }, "<a/>"), RangeError);
  });

  it("places the slot at the member, not at a rawXml inside another value", () => {
    const value = { note: '"rawXml":""', rawXml: "<a/>" };
    const stored = storedJsonOf(value, "<a/>");
    const slot = {
      encoding: "jsonValue",
      from: BigInt(stored.from),
      to: BigInt(stored.to),
    } as const;

    const served = spliced(stored.text, [{ slot, value: "<a/>" }]);

    assert.strictEqual(served, '{"note":"\\"rawXml\\":\\"\\"","rawXml":"<a/>"}');
  });
});
