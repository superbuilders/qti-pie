/**
 * The admitted identifier's characters spelled out (`#checks/identifier.ts`
 * identifierCharacters) are exactly the characters its pattern admits: searched over every code
 * point of the Basic Multilingual Plane but the surrogates, each a one-character text, against the
 * pattern as JavaScript's RegExp reads it in Unicode mode.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { identifierCharacters, identifierPattern } from "#checks/identifier.ts";

/**
 * The pattern, in Unicode mode, as the schema's type reads it.
 */
const admitted = new RegExp(identifierPattern, "u");

/**
 * Every code point of the Basic Multilingual Plane but the surrogates.
 */
const codePoints = Array.from({ length: 0x10000 }, (_, point) => point).filter(
  (point) => point < 0xd800 || point > 0xdfff,
);

describe("an admitted identifier's characters", () => {
  it("are each once", () => {
    assert.strictEqual(new Set(identifierCharacters).size, identifierCharacters.length);
  });

  it("are exactly the code points the pattern admits as a one-character identifier", () => {
    const spelled = new Set(identifierCharacters);
    const wrong = codePoints
      .map((point) => String.fromCodePoint(point))
      .filter((character) => admitted.test(character) !== spelled.has(character));

    assert.deepStrictEqual(wrong, []);
  });
});
