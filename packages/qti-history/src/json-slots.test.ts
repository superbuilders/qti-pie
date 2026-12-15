/**
 * A source slot's position (`#qti-history/json-slots.ts`) against two oracles.
 *
 * The content JSON's own builder: each document is read as a write reads it (`readTree`) and shaped
 * as a write's content (`contentOf` of `#qti-history/sent.ts`), and every value a slot covers, an
 * attribute's whole value or a `qti-html-content`'s whole text, is found at the slot's pointer by
 * RFC 6901's resolution of that tree; a `srcset` candidate inside a value has none; a slot that is
 * neither is refused. The documents hold what the position's pass must step over: comments, CDATA
 * and processing instructions holding markup, attribute values holding `>` and the other quote,
 * repeated and single children, prefixed names, and the root's own attributes.
 *
 * QTI-service's census of TimeBack's corpus (`test/fixtures/body-census-tails.tsv`, from lane
 * PCI214V's body census, 2026-12-15): each place a corpus JSON held a resolved media address, by
 * the last two tokens of its pointer, classed `media` (a media slot's own place) or `COLLISION` (a
 * string that only equals a media address, 39,811 of them, 51 `data-audio-stimulus` attributes
 * slotted in the exact store today). For each, a document holds the address there, and a source
 * slot names the place only where the census classes it media: a media place is slotted, and a
 * collision place is kept as sent while the same address is slotted at a real media slot of the
 * same document.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import { assert, describe, it } from "@effect/vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { Effect, Option, Result } from "effect";
import {
  bodyPositionsOf,
  contentSlotsAt,
  pointerSlotsAt,
  slotPositionsOf,
} from "#qti-history/json-slots.ts";
import type { MungedSourceSlot } from "#qti-history/munged.ts";
import { storedJsonOf } from "#qti-history/publish.ts";
import { contentOf, readTree } from "#qti-history/sent.ts";
import { sourcePlaceholderOf } from "#qti-history/splice.ts";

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
 * The slot of a marked range of a text: `⟦` and `⟧` around each slotted address, cut from the text.
 *
 * @param marked - The text, each slot's address between `⟦` and `⟧`.
 * @returns The text and its slots, by UTF-8 byte range.
 */
const markedOf = (marked: string) => {
  const encoder = new TextEncoder();
  const slots: MungedSourceSlot[] = [];
  let text = "";
  for (const [k, piece] of marked.split(/[⟦⟧]/).entries()) {
    if (k % 2 === 1) {
      const from = encoder.encode(text).length;
      slots.push({
        address: piece,
        digest: g.Sha256.ofBytes(encoder.encode(piece)),
        from,
        to: from + encoder.encode(piece).length,
      });
    }
    text += piece;
  }

  return { bytes: encoder.encode(text), slots, text };
};

/**
 * A document's content JSON, as a write builds it.
 *
 * @param text - The document.
 * @returns Its content, parsed.
 */
const contentJsonOf = (text: string) =>
  Effect.map(Effect.flatMap(readTree(text), contentOf), (content): unknown =>
    JSON.parse(JSON.stringify(content)),
  );

describe("a source slot's position", () => {
  it.effect("is where the content JSON holds the slot's value", () =>
    Effect.gen(function* positions() {
      const documents = [
        `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i" data-x="⟦https://a.test/root.png⟧"><!-- <img src="https://a.test/comment.png"/> --><qti-item-body><p>https://a.test/one.png</p><img src="⟦https://a.test/one.png⟧" alt="a > b"/><img src='⟦https://a.test/two.png⟧' alt='say "x"'/><![CDATA[<img src="https://a.test/cdata.png"/>]]><?pi <img src="x"?><div><object data="⟦https://a.test/obj.svg⟧"><img src="⟦https://a.test/three.png⟧"/></object></div></qti-item-body></qti-assessment-item>`,
        `<qti-assessment-item identifier="j"><qti-item-body><picture><source srcset="https://a.test/s1.png 1x, https://a.test/s2.png 2x"/><img xlink:href="⟦https://a.test/x.png⟧" xmlns:xlink="http://www.w3.org/1999/xlink"/></picture><picture><img src="⟦https://a.test/p2.png⟧"/></picture></qti-item-body></qti-assessment-item>`,
        `<qti-assessment-stimulus identifier="s"><qti-stimulus-body><p>t</p></qti-stimulus-body><qti-catalog-info><qti-catalog id="tts-audio-title"><qti-card support="audio-text-synchronization"><qti-html-content>
          ⟦https://a.test/title.mp3⟧
        </qti-html-content></qti-card></qti-catalog><qti-catalog id="tts-audio-content"><qti-card support="audio-text-synchronization"><qti-html-content lang="en">⟦https://a.test/content.mp3⟧</qti-html-content></qti-card></qti-catalog></qti-catalog-info></qti-assessment-stimulus>`,
      ];
      for (const marked of documents) {
        const { bytes, slots, text } = markedOf(marked);
        const content = yield* contentJsonOf(text);
        const positions = Option.getOrThrow(slotPositionsOf(bytes, slots));
        assert.strictEqual(positions.content.size, slots.length, "every slot has one position");
        const stored = Result.getOrThrow(
          storedJsonOf(JSON.stringify(content), contentSlotsAt(positions.content), Option.none()),
        );
        assert.strictEqual(stored.slots.length, slots.length, "every position is placed");
        for (const slot of stored.slots) {
          const address = slots.find(
            (one) => g.Sha256.toHex(one.digest) === g.Sha256.toHex(Option.getOrThrow(slot.digest)),
          )?.address;
          assert.strictEqual(resolved(content, slot.pointer), address, slot.pointer);
        }
      }
    }),
  );

  it("gives a srcset candidate inside its value no position, and slots its string nowhere", () => {
    const { bytes, slots, text } = markedOf(
      `<a><img srcset="⟦https://a.test/s1.png⟧ 1x, ⟦https://a.test/s2.png⟧ 2x"/></a>`,
    );
    const positions = Option.getOrThrow(slotPositionsOf(bytes, slots));
    const json = JSON.stringify({
      a: {
        img: {
          _attributes: { srcset: text.slice(text.indexOf('srcset="') + 8, text.indexOf('"/>')) },
        },
      },
    });

    assert.strictEqual(positions.content.size, 0);
    assert.deepStrictEqual(
      Result.map(
        storedJsonOf(json, contentSlotsAt(positions.content), Option.none()),
        (stored) => stored.slots,
      ),
      Result.succeed([]),
    );
  });

  it("refuses a slot that is no whole value or a card's whole text", () => {
    for (const marked of [
      `<a><p>see ⟦https://a.test/t.png⟧ here</p></a>`,
      `<a><p>⟦https://a.test/t.png⟧</p></a>`,
      `<a><qti-html-content>see ⟦https://a.test/t.png⟧</qti-html-content></a>`,
    ]) {
      const { bytes, slots } = markedOf(marked);

      assert.isTrue(Option.isNone(slotPositionsOf(bytes, slots)), marked);
    }
  });
});

/**
 * A row of the census: the JSON it was found in, the address's form, the last two tokens of its
 * pointer, and whether that place is a media slot's or a collision.
 */
interface CensusTail {
  readonly form: string;
  readonly media: boolean;
  readonly part: string;
  readonly tail: readonly [string, string];
}

/**
 * The census's tails, read from its file.
 */
const censusTails: readonly CensusTail[] = readFileSync(
  path.resolve(import.meta.dirname, "test", "fixtures", "body-census-tails.tsv"),
  "utf8",
)
  .trim()
  .split("\n")
  .slice(1)
  .map((line) => {
    const [part = "", form = "", tail = "", place = ""] = line.split("\t");
    const [parent = "", last = ""] = tail.split("/");

    return { form, media: place === "media", part, tail: [parent, last] as const };
  });

/**
 * An address of a census form: a `data:` URI, a package path, or an absolute URL.
 *
 * @param form - The form.
 * @returns An address of it.
 */
const addressOf = (form: string) =>
  form === "data"
    ? "data:image/png;base64,iVBORw0KGgo="
    : form === "pkg"
      ? `media/${"ab".repeat(32)}.png`
      : "https://assets.test/a/26ca460062a10e4122c84f9311ec17178d524b25.mp3";

/**
 * The markup holding an address at a census tail's place, marked as a slot where `slotted`.
 *
 * @param tail - The tail's two tokens.
 * @param address - The address.
 * @param slotted - Whether the place is a source slot.
 * @returns The markup, or none for a tail the xml2js shape never holds.
 */
const placeOf = (tail: readonly [string, string], address: string, slotted: boolean) => {
  const value = slotted ? `⟦${address}⟧` : address;
  const [parent, last] = tail;
  if (parent === "_attributes") {
    return Option.some(`<div ${last}="${value}"/>`);
  }
  if (last === "_") {
    const element = parent === "*" ? "span" : parent;
    const repeat = parent === "*" ? `<${element} lang="en">x</${element}>` : "";

    return Option.some(`${repeat}<${element} lang="en">${value}</${element}>`);
  }
  if (parent === "qti-card" && last === "qti-html-content") {
    return Option.some(
      `<qti-catalog id="c1"><qti-card support="audio-text-synchronization"><qti-html-content>${value}</qti-html-content></qti-card></qti-catalog>`,
    );
  }

  return Option.none();
};

describe("the census's places", () => {
  it.effect("slot each media place, and no collision place, of a content JSON", () =>
    Effect.gen(function* census() {
      const content = censusTails.filter((row) => row.part === "content");
      let collisions = 0;
      for (const row of content) {
        const address = addressOf(row.form);
        const place = placeOf(row.tail, address, row.media);
        if (Option.isNone(place)) {
          // `$/data`: xml2js's default shape, whose eight loaded items the next case reads whole.
          assert.strictEqual(row.tail[0], "$", row.tail.join("/"));
          continue;
        }
        const media = row.media ? "" : `<img src="⟦${address}⟧"/>`;
        const { bytes, slots, text } = markedOf(
          `<qti-assessment-item identifier="i"><qti-item-body>${media}${place.value}</qti-item-body></qti-assessment-item>`,
        );
        const json = JSON.stringify(yield* contentJsonOf(text));
        const positions = Option.getOrThrow(slotPositionsOf(bytes, slots));
        const stored = Result.getOrThrow(
          storedJsonOf(json, contentSlotsAt(positions.content), Option.none()),
        );
        const storedValue: unknown = JSON.parse(new TextDecoder().decode(stored.bytes));
        const placeholder = sourcePlaceholderOf(
          g.Sha256.ofBytes(new TextEncoder().encode(address)),
        );
        const tailOf = (pointer: string) => pointer.split("/").slice(-2).join("/");
        const kept = stored.slots.map((slot) => slot.pointer);
        assert.strictEqual(stored.slots.length, 1, row.tail.join("/"));
        assert.strictEqual(resolved(storedValue, kept[0] ?? ""), placeholder);
        if (row.media) {
          assert.strictEqual(tailOf(kept[0] ?? ""), row.tail.join("/").replace(/^\*\//, "span/"));
        } else {
          collisions += 1;
          const held = JSON.stringify(storedValue).split(JSON.stringify(address)).length - 1;
          assert.strictEqual(held, 1, `the ${row.tail.join("/")} string is kept as sent`);
        }
      }
      assert.isAbove(collisions, 0, "the census's collision places were tried");
    }),
  );

  it("slot a body's card entry, matched by its keys, and no other entry holding the address", () => {
    const [row] = censusTails.filter((one) => one.part === "body");
    assert.isDefined(row);
    assert.deepStrictEqual(row.tail, ["*", "content"]);
    const address = addressOf(row.form);
    const { bytes, slots } = markedOf(
      `<qti-assessment-stimulus identifier="s"><qti-catalog-info><qti-catalog id="tts-audio-title"><qti-card support="audio-text-synchronization"><qti-html-content>⟦${address}⟧</qti-html-content></qti-card></qti-catalog></qti-catalog-info></qti-assessment-stimulus>`,
    );
    const positions = Option.getOrThrow(slotPositionsOf(bytes, slots));
    const body = {
      catalogInfo: [
        { content: address, id: "tts-audio-content", support: "audio-text-synchronization" },
        { content: address, id: "tts-audio-title", support: "audio-text-synchronization" },
      ],
      title: address,
    };
    const slotsAt = Result.getOrThrow(bodyPositionsOf(body, positions.cards));
    const stored = Result.getOrThrow(
      storedJsonOf(JSON.stringify(body), pointerSlotsAt(slotsAt), Option.none()),
    );

    assert.deepStrictEqual([...slotsAt.keys()], ["/catalogInfo/1/content"]);
    assert.deepStrictEqual(
      stored.slots.map((slot) => slot.pointer),
      ["/catalogInfo/1/content"],
    );
    assert.deepStrictEqual(
      bodyPositionsOf({ catalogInfo: [] }, positions.cards),
      Result.fail("unplaced"),
    );
  });
});

/**
 * A row of D5's evidence of the eight loaded items whose content JSON is xml2js's default shape:
 * the item, its version, the pointer of its one slotted string, and the `data:` URI there.
 */
interface DollarRow {
  readonly identifier: string;
  readonly pointer: string;
  readonly value: string;
}

/**
 * The eight rows, read from the census's `dollar-data.tsv`, each held to the offline store's own
 * count of its slots (`dollar-data-store.txt`: one source slot, on `<object data>`, and one content
 * JSON slot).
 */
const dollarRows: readonly DollarRow[] = readFileSync(
  path.resolve(import.meta.dirname, "test", "fixtures", "dollar-data.tsv"),
  "utf8",
)
  .trim()
  .split("\n")
  .map((line) => {
    const [, identifier = "", , pointer = "", value = ""] = line.split("\t");

    return { identifier, pointer, value };
  });

/**
 * Each item's slot counts in the store: its source slots and its content JSON slots.
 */
const dollarStore: ReadonlyMap<string, readonly [number, number]> = new Map(
  readFileSync(
    path.resolve(import.meta.dirname, "test", "fixtures", "dollar-data-store.txt"),
    "utf8",
  )
    .split("\n")
    .flatMap((line) => {
      const [identifier = "", , sources, json] = line.split("|");

      return sources !== undefined && json !== undefined && /^[0-9]+$/.test(json)
        ? [[identifier, [Number(sources), Number(json)] as const] as const]
        : [];
    }),
);

/**
 * The JSON value a pointer names, built: each token an object member, a numeric one an array's
 * element, the string at its end.
 *
 * @param tokens - The pointer's tokens.
 * @param value - The string.
 * @returns The value.
 */
const builtAt = (tokens: readonly string[], value: string): unknown => {
  const [token, ...rest] = tokens;
  if (token === undefined) {
    return value;
  }
  const inner = builtAt(rest, value);

  return /^[0-9]+$/.test(token) ? [inner] : { [token]: inner };
};

describe("the eight loaded items of xml2js's default shape", () => {
  it.effect("slot each one's data: URI at its $ position, and serve it from that slot", () =>
    Effect.sync(() => {
      assert.strictEqual(dollarRows.length, 8);
      for (const row of dollarRows) {
        assert.deepStrictEqual(dollarStore.get(row.identifier), [1, 1], row.identifier);
        const tokens = row.pointer.split("/").slice(1);
        const elements = tokens.filter((token) => !/^[0-9]+$/.test(token) && token !== "$");
        const attribute = elements.pop() ?? "";
        const [root = "", ...inner] = elements;
        const opened = inner.map((name) => `<${name}>`).join("");
        const closed = inner
          .toReversed()
          .map((name) => `</${name}>`)
          .join("");
        const { bytes, slots } = markedOf(
          `<${root} identifier="${row.identifier}">${opened.slice(0, -1)} ${attribute}="⟦${row.value}⟧"/>${closed.slice(closed.indexOf(">") + 1)}</${root}>`,
        );
        const json = JSON.stringify(builtAt(tokens, row.value));
        const positions = Option.getOrThrow(slotPositionsOf(bytes, slots));
        const stored = Result.getOrThrow(
          storedJsonOf(json, contentSlotsAt(positions.content), Option.none()),
        );
        const [slot] = stored.slots;
        assert.strictEqual(stored.slots.length, 1, row.identifier);
        assert.strictEqual(slot?.pointer, row.pointer, row.identifier);
        const storedText = new TextDecoder().decode(stored.bytes);
        const served =
          storedText.slice(0, slot?.from ?? 0) + row.value + storedText.slice(slot?.to ?? 0);
        assert.deepStrictEqual(JSON.parse(served), JSON.parse(json), row.identifier);
        assert.notInclude(storedText, row.value, "the stored text holds the slot, not the URI");
      }
    }),
  );
});
