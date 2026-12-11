/**
 * The scoring path's read of a correct response the item model holds as written
 * (`writtenCorrectOf`): plate renders an item whatever its key holds, and types the key only when
 * asked, through processing's reader, refusing as processing's compile refuses the item.
 *
 * The oracle is QTI 3.0.1's base types (§8.14, BaseTypeEnum: a float is `xs:double`, an
 * identifier an `IdentifierDType`, never empty), their whitespace as reading
 * `typed-value-whitespace` reads it, and §2.2.2's NULL for an empty string: `2.6*10^2` is in no
 * `xs:double`'s lexical space, ` 260 ` is the double 260, and an empty `qti-value` is NULL of a
 * string and no identifier.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Option } from "effect";
import { nullOf, single } from "@qti-pie/processing/value.ts";
import type { ResponseDeclaration } from "#plate/model/item.ts";
import type { DeliveredBaseType } from "#plate/model/values.ts";
import { UnreadableKey, writtenCorrectOf } from "#plate/solution.ts";

/**
 * A single response declaration whose correct response writes one `qti-value`.
 *
 * @param baseType The response's base type.
 * @param text The `qti-value`'s text, as written.
 * @returns The declaration, as the item model holds it.
 */
const keyed = (baseType: DeliveredBaseType, text: string): ResponseDeclaration => ({
  baseType,
  cardinality: "single",
  correct: Option.some([text]),
  defaultValue: Option.none(),
  identifier: "RESPONSE",
});

describe("writtenCorrectOf, the scoring path's read of a correct response", () => {
  it("types a key its base type reads, its outer whitespace formatting", () => {
    assert.deepStrictEqual(writtenCorrectOf("item", keyed("float", " 260 ")), single("float", 260));
  });

  it("refuses a key its base type cannot read, naming the item, the response and the text, as compile refuses the item", () => {
    assert.throws(() => writtenCorrectOf("item", keyed("float", "2.6*10^2")), UnreadableKey);
    assert.throws(() => writtenCorrectOf("item", keyed("identifier", "")), UnreadableKey);
    assert.include(
      new UnreadableKey({ baseType: "float", item: "item", response: "RESPONSE", text: "2.6*10^2" })
        .message,
      '"2.6*10^2", which is no float value',
    );
  });

  it("reads an empty string key as NULL (§2.2.2), and a declaration with no key as NULL of its type", () => {
    assert.deepStrictEqual(
      writtenCorrectOf("item", keyed("string", "")),
      nullOf({ base: "string", cardinality: "single" }),
    );
    assert.deepStrictEqual(
      writtenCorrectOf("item", { ...keyed("float", "1"), correct: Option.none() }),
      nullOf({ base: "float", cardinality: "single" }),
    );
  });
});
