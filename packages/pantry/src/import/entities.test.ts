import { assert, describe, it } from "@effect/vitest";
import { readFileSync } from "node:fs";
import { Effect } from "effect";
import { readXml } from "@qti-pie/crust/read.ts";
import type { Element } from "@qti-pie/crust/tree.ts";
import { htmlEntitiesRewritten } from "#pantry/import/entities.ts";

/**
 * A real TimeBack item that writes `&nbsp;` with no declaration (DEC31 dump, shard
 * `p00169.jsonl.gz`, line 526): its prompt's code block indents `RETURN x * 2` by two of them.
 */
const nbspItem = readFileSync(new URL("../test/fixtures/timeback/nbsp-item.xml", import.meta.url));

/**
 * Encode a text as UTF-8.
 *
 * @param text - The text.
 * @returns Its bytes.
 */
const utf8 = (text: string): Uint8Array => new TextEncoder().encode(text);

/**
 * Every text run of an element's subtree, in document order.
 *
 * @param element - The element.
 * @returns The runs' values.
 */
const textsOf = (element: Element): readonly string[] =>
  element.children.flatMap((child) =>
    child.kind === "text" ? [child.value] : child.kind === "element" ? textsOf(child) : [],
  );

describe("import/entities.ts", () => {
  it.effect("a TimeBack item's &nbsp; reads as U+00A0 where crust refused it before", () =>
    Effect.gen(function* nbsp() {
      const before = yield* Effect.flip(readXml(nbspItem));
      assert.strictEqual(
        before._tag === "ReaderRefusal" ? before.rule : before._tag,
        "undeclared-entity",
      );

      const tree = yield* readXml(htmlEntitiesRewritten(nbspItem));
      const texts = textsOf(tree.root).join("");
      assert.include(texts, "{  RETURN x * 2}");
      assert.notInclude(texts, "&nbsp;");
    }),
  );

  it("leaves CDATA, comments, processing instructions and a text with nothing to rewrite as written", () => {
    const untouched = utf8(`<a><![CDATA[x&nbsp;y]]><!-- &nbsp; --><?pi &nbsp;?>b &amp; c</a>`);
    assert.strictEqual(htmlEntitiesRewritten(untouched), untouched);

    const mixed = utf8(`<a t="&eacute;"><![CDATA[&nbsp;]]>&nbsp;<!--&nbsp;--></a>`);
    assert.strictEqual(
      new TextDecoder().decode(htmlEntitiesRewritten(mixed)),
      `<a t="é"><![CDATA[&nbsp;]]> <!--&nbsp;--></a>`,
    );
  });

  it.effect("leaves an entity the internal subset declares to the reader", () =>
    Effect.gen(function* declared() {
      const source = `<!DOCTYPE a [<!ENTITY nbsp "N">]><a>&nbsp;</a>`;
      const rewritten = htmlEntitiesRewritten(utf8(source));
      assert.strictEqual(new TextDecoder().decode(rewritten), source);

      const tree = yield* readXml(rewritten);
      assert.deepStrictEqual(textsOf(tree.root), ["N"]);
    }),
  );

  it("writes a markup character as its numeric reference", () => {
    assert.strictEqual(
      new TextDecoder().decode(htmlEntitiesRewritten(utf8(`<a t="&QUOT;">&LT;</a>`))),
      `<a t="&#34;">&#60;</a>`,
    );
  });

  it.effect("leaves a name the HTML list lacks, which the reader still refuses", () =>
    Effect.gen(function* unknown() {
      const source = utf8(`<a>&notanentity;</a>`);
      assert.strictEqual(htmlEntitiesRewritten(source), source);

      const read = yield* Effect.flip(readXml(source));
      assert.strictEqual(
        read._tag === "ReaderRefusal" ? read.rule : read._tag,
        "undeclared-entity",
      );
    }),
  );

  it.effect("rewrites UTF-16 by its byte order mark, in its own order", () =>
    Effect.gen(function* utf16() {
      const text = `<a>&nbsp;</a>`;
      const bytes = new Uint8Array(2 + text.length * 2);
      bytes.set([0xff, 0xfe]);
      for (let index = 0; index < text.length; index += 1) {
        bytes[2 + index * 2] = text.charCodeAt(index);
      }

      const tree = yield* readXml(htmlEntitiesRewritten(bytes));
      assert.deepStrictEqual(textsOf(tree.root), [" "]);
    }),
  );
});
