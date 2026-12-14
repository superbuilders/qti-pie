/**
 * `sourceBytesMax`, held to its derivation from the rules it rests on, recomputed here
 * independently: munge's slot rule (QTICONVERT int2 a78c2ab8, `munge.ts` `admitsSlot`; the per-kind
 * floors below) over every attribute pantry's reference census types (`referenceAttributes`, read
 * by element local name as munge's byte scan reads it), beside the media attributes munge reads on
 * any element. For each element, the best set of its slot attributes, each at its kind's floor,
 * packed in one self-closing tag, gives the most growth a sent byte carries; the maximum over every
 * element, and over a card's text, is the bound's ratio, so a new slot kind or census attribute
 * that raises it fails here.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { referenceAttributes } from "@qti-pie/qti/import/reference-attributes.ts";
import { assert, describe, it } from "@effect/vitest";
import {
  growthPerSentByte,
  maxBodyBytes,
  maxDocumentBytes,
  placeholderBytes,
  sourceBytesMax,
} from "#qti-history/source-bound.schema.ts";

/**
 * The shortest value munge's slot rule slots in an attribute of each reference form (`admitsSlot`):
 * a URI an absolute address naming a one-letter host, `ttp://a` (7 bytes, `SLOT_ABSOLUTE`; `data:`
 * 16 and a digest path 72 are longer), a srcset candidate a digest-named address (72), a PCI
 * module's or configuration's path a non-empty relative path (1).
 */
const floorOf: Readonly<Record<string, number>> = { module: 1, package: 1, srcset: 72, uri: 7 };

/**
 * A packing's growth and bytes, compared as fractions.
 */
interface Packing {
  readonly bytes: number;
  readonly growth: number;
  readonly label: string;
}

/**
 * Whether one packing carries more growth a byte than another.
 *
 * @param a - A packing.
 * @param b - Another.
 * @returns Whether `a`'s ratio exceeds `b`'s.
 */
const denser = (a: Packing, b: Packing) => a.growth * b.bytes > b.growth * a.bytes;

/**
 * The densest packing of one element's slot attributes in one self-closing tag: its attributes by
 * their own growth a byte, the best prefix of that order (a ratio of sums is maximized by such a
 * prefix).
 *
 * @param element - The element's local name.
 * @param attributes - Its slot attributes, each with its floor.
 * @returns The packing.
 */
const packingOf = (element: string, attributes: readonly { name: string; floor: number }[]) => {
  const each = attributes
    .map(({ floor, name }) => ({
      bytes: ` ${name}=""`.length + floor,
      growth: placeholderBytes - floor,
    }))
    .toSorted((a, b) => b.growth * a.bytes - a.growth * b.bytes);
  let best: Packing = { bytes: 1, growth: 0, label: element };
  let bytes = `<${element}/>`.length;
  let growth = 0;
  for (const one of each) {
    bytes += one.bytes;
    growth += one.growth;
    const packing = { bytes, growth, label: element };
    if (denser(packing, best)) {
      best = packing;
    }
  }
  return best;
};

describe("a stored source's bound", () => {
  it("is upstream's body plus the densest slot packing's growth over upstream's document bound, within grizzle's UTF-8 bytea", () => {
    const local = (kind: string) => kind.split(":").at(-1)?.split(".")[0] ?? kind;
    const byElement = new Map<string, Map<string, number>>();
    for (const row of referenceAttributes) {
      const floor = floorOf[row.form];
      if (floor === undefined) {
        continue;
      }
      const element = local(row.kind);
      const attributes = byElement.get(element) ?? new Map<string, number>();
      attributes.set(row.name, Math.min(attributes.get(row.name) ?? floor, floor));
      byElement.set(element, attributes);
    }
    const media = new Map(
      ["src", "data", "poster", "href"].map((name) => [name, floorOf["uri"] ?? 7] as const),
    );
    const packings = [...byElement.keys(), "a"].map((element) => {
      const attributes = new Map([
        ...[...media].filter(([name]) => !(name === "href" && element.endsWith("-ref"))),
        ...(byElement.get(element) ?? []),
      ]);
      return packingOf(
        element,
        [...attributes].map(([name, floor]) => ({ floor, name })),
      );
    });
    const card = {
      bytes: "<qti-html-content>ttp://a</qti-html-content>".length,
      growth: placeholderBytes - 7,
      label: "card text",
    };
    const densest = [...packings, card].reduce((best, one) => (denser(one, best) ? one : best));

    assert.strictEqual(
      placeholderBytes,
      "urn:timeback:media:".length + 64,
      "a placeholder is its urn's prefix and 64 hex digits",
    );
    assert.deepStrictEqual(
      { bytes: densest.bytes, growth: densest.growth, label: densest.label },
      { bytes: 63, growth: 304, label: "q" },
      "the densest packing is four 7-byte absolute addresses on HTML's quotation, its cite among them",
    );
    assert.strictEqual(
      densest.growth * growthPerSentByte.denominator,
      growthPerSentByte.numerator * densest.bytes,
      "the bound's ratio is the densest packing's",
    );
    assert.strictEqual(
      sourceBytesMax,
      maxBodyBytes + Math.ceil((maxDocumentBytes * densest.growth) / densest.bytes),
      "the bound is the body plus the growth over the document's bytes, rounded up",
    );
    assert.strictEqual(
      sourceBytesMax,
      103_026_754,
      "the bound, 52,428,800 + ⌈10,485,760 × 304 / 63⌉",
    );
    assert.isAtMost(
      sourceBytesMax,
      g.utf8ByteaMaxBytes,
      "within the longest UTF-8 bytea grizzle checks",
    );
  });
});
