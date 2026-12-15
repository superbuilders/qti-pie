/**
 * A source slot's position (`slotPositionsOf` of `#qti-history/json-slots.ts`) against the content
 * JSON's own builder as its oracle: each document is read as a write reads it (`readTree`) and
 * shaped as a write's content (`contentOf` of `#qti-history/sent.ts`), and every attribute value a
 * slot covers, whole or as a `srcset` candidate's URL, is found at the slot's pointer by RFC 6901's
 * resolution of that tree; a slot outside every attribute value is refused. The documents hold what
 * the position's pass must step over: comments, CDATA and processing instructions holding markup,
 * attribute values holding `>` and the other quote, repeated and single children, prefixed names,
 * and the root's own attributes.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import { assert, describe, it } from "@effect/vitest";
import { Effect, Option } from "effect";
import { slotPositionsOf } from "#qti-history/json-slots.ts";
import type { MungedSourceSlot } from "#qti-history/munged.ts";
import { contentOf, readTree } from "#qti-history/sent.ts";

/**
 * The documents, each with the attribute values its slots cover: `whole` values, and `srcset`
 * values whose every candidate URL is a slot.
 */
const documents = [
  {
    srcset: [] as string[],
    text: `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i" data-x="https://a.test/root.png"><!-- <img src="https://a.test/comment.png"/> --><qti-item-body><p>https://a.test/one.png</p><img src="https://a.test/one.png" alt="a > b"/><img src='https://a.test/two.png' alt='say "x"'/><![CDATA[<img src="https://a.test/cdata.png"/>]]><?pi <img src="x"?><div><object data="https://a.test/obj.svg"><img src="https://a.test/three.png"/></object></div></qti-item-body></qti-assessment-item>`,
    whole: [
      "https://a.test/root.png",
      "https://a.test/one.png",
      "https://a.test/two.png",
      "https://a.test/obj.svg",
      "https://a.test/three.png",
    ],
  },
  {
    srcset: ["https://a.test/s1.png", "https://a.test/s,2.png", "https://a.test/s3.png"],
    text: `<qti-assessment-item identifier="j"><qti-item-body><picture><source srcset="https://a.test/s1.png 1x, https://a.test/s,2.png 2x,https://a.test/s3.png (w) 3x"/><img xlink:href="https://a.test/x.png" xmlns:xlink="http://www.w3.org/1999/xlink"/></picture><picture><img src="https://a.test/p2.png"/></picture></qti-item-body></qti-assessment-item>`,
    whole: ["https://a.test/x.png", "https://a.test/p2.png"],
  },
] as const;

/**
 * Resolve an RFC 6901 pointer in a parsed JSON value.
 *
 * @param value - The value.
 * @param pointer - The pointer.
 * @returns The value it names, or undefined.
 */
const resolved = (value: unknown, pointer: string): unknown =>
  pointer
    .split("/")
    .slice(1)
    .map((token) => token.replaceAll("~1", "/").replaceAll("~0", "~"))
    .reduce<unknown>(
      (at, token) =>
        at !== null && typeof at === "object" ? (at as Record<string, unknown>)[token] : undefined,
      value,
    );

/**
 * The slot of each occurrence of a value in a text, by its UTF-8 byte range.
 *
 * @param bytes - The text's UTF-8.
 * @param value - The value.
 * @returns The value's slots.
 */
const slotsOf = (bytes: Uint8Array, value: string): MungedSourceSlot[] => {
  const needle = new TextEncoder().encode(value);
  const slots: MungedSourceSlot[] = [];
  for (let at = 0; at + needle.length <= bytes.length; at++) {
    if (needle.every((byte, k) => bytes[at + k] === byte)) {
      slots.push({
        address: value,
        digest: g.Sha256.ofBytes(needle),
        from: at,
        to: at + needle.length,
      });
    }
  }

  return slots;
};

describe("a source slot's position", () => {
  it.effect("is where the content JSON holds the slot's attribute value", () =>
    Effect.gen(function* positions() {
      for (const document of documents) {
        const bytes = new TextEncoder().encode(document.text);
        const content: unknown = JSON.parse(
          JSON.stringify(yield* contentOf(yield* readTree(document.text))),
        );
        const whole = document.whole.flatMap((value) =>
          slotsOf(bytes, `"${value}"`)
            .concat(slotsOf(bytes, `'${value}'`))
            .map((slot) => ({ ...slot, address: value, from: slot.from + 1, to: slot.to - 1 })),
        );
        const candidates = document.srcset.flatMap((value) => slotsOf(bytes, value));
        const slots = [...whole, ...candidates].toSorted((left, right) => left.from - right.from);
        const positions = Option.getOrThrow(slotPositionsOf(bytes, slots));
        const placed = [...positions].flatMap(([pointer, specs]) =>
          specs.map((spec) => ({ pointer, spec })),
        );
        assert.strictEqual(placed.length, slots.length, "every slot has a position");
        for (const { pointer, spec } of placed) {
          const value = resolved(content, pointer);
          assert.isString(value, pointer);
          if (spec.candidate === 0 && value === spec.address) {
            continue;
          }
          assert.include(String(value), spec.address, pointer);
          assert.isTrue(pointer.endsWith("/_attributes/srcset"), pointer);
          assert.strictEqual(document.srcset.indexOf(spec.address), spec.candidate, pointer);
        }
      }
    }),
  );

  it("refuses a slot in no attribute value", () => {
    const text = `<a><p>https://a.test/t.png</p></a>`;
    const bytes = new TextEncoder().encode(text);

    assert.isTrue(Option.isNone(slotPositionsOf(bytes, slotsOf(bytes, "https://a.test/t.png"))));
  });
});
