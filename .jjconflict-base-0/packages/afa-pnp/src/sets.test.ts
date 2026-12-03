/**
 * The laws of a profile's sets and its XSD defaults, over the whole finite space of features:
 * IG §5.3.3 ("The only listing of the support MUST be in the prohibit-set") for every feature a
 * set can name, each with the least element that assigns it, and each XSD element default
 * (`SpokenDType`, `BrailleDType`, `TextAppearanceDType`) for an element written empty.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect, Option, Result } from "effect";
import { features } from "#afa-pnp/model.ts";
import type { AccessForAllPnp, Feature } from "#afa-pnp/model.ts";
import { readPnpDocument } from "#afa-pnp/read.ts";
import { profile } from "#afa-pnp/test/fixtures.ts";

/**
 * The least element that assigns a feature: the empty element, or the one child or attribute its
 * class requires.
 *
 * @param feature The feature.
 * @returns Its markup.
 */
const leastAssignment = (feature: Feature): string => {
  if (
    feature === "keyword-translation" ||
    feature === "item-translation" ||
    feature === "sign-language" ||
    feature === "language-of-interface"
  ) {
    return `<${feature} xml:lang="es"/>`;
  }

  if (feature === "additional-testing-time") {
    return "<additional-testing-time><unlimited/></additional-testing-time>";
  }

  if (feature === "spoken") {
    return "<spoken><reading-type>screen-reader</reading-type><link-indication>none</link-indication><typing-echo>none</typing-echo></spoken>";
  }

  return feature === "input-requirements"
    ? "<input-requirements>full-mouse-control</input-requirements>"
    : `<${feature}/>`;
};

/**
 * Read a profile's children to the profile or the rule it breaks.
 *
 * @param children The children.
 * @returns The verdict.
 */
const read = (children: string): Result.Result<AccessForAllPnp, string> =>
  Result.mapBoth(
    Effect.runSync(Effect.result(readPnpDocument(new TextEncoder().encode(profile(children))))),
    {
      onFailure: (error) => error.rule,
      onSuccess: (document) =>
        document._tag === "access-for-all-pnp" ? document.profile : assert.fail("not a profile"),
    },
  );

describe("a profile's sets", () => {
  it("list a prohibited feature in prohibit-set alone, for every feature a set names (IG §5.3.3)", () => {
    for (const feature of features) {
      const prohibited = `<prohibit-set><${feature}/></prohibit-set>`;

      assert.isTrue(
        Result.isSuccess(read(leastAssignment(feature))),
        `${feature} assigned alone reads`,
      );
      assert.isTrue(Result.isSuccess(read(prohibited)), `${feature} prohibited alone reads`);
      assert.deepStrictEqual(
        read(`${leastAssignment(feature)}${prohibited}`),
        Result.fail("prohibited-elsewhere"),
        `${feature} assigned and prohibited`,
      );
      assert.deepStrictEqual(
        read(
          `<activate-at-initialization-set><${feature}/></activate-at-initialization-set>${prohibited}`,
        ),
        Result.fail("prohibited-elsewhere"),
        `${feature} active at start and prohibited`,
      );
      assert.deepStrictEqual(
        read(`<activate-as-option-set><${feature}/></activate-as-option-set>${prohibited}`),
        Result.fail("prohibited-elsewhere"),
        `${feature} an option and prohibited`,
      );
    }
  });
});

describe("an empty element with an XSD default", () => {
  it("reads as the default, and an absent one as none", () => {
    const spoken = read(
      "<spoken><reading-type/><restriction-type/><speech-rate/><pitch/><volume/><link-indication>none</link-indication><typing-echo>none</typing-echo></spoken><braille><delivery-mode/><grade/></braille><text-appearance><font-size/></text-appearance>",
    );

    assert.isTrue(Result.isSuccess(spoken), "the defaults read");

    if (Result.isFailure(spoken)) {
      return;
    }

    const held = spoken.success;
    const voice = Option.getOrThrow(held.spoken);
    const braille = Option.getOrThrow(held.braille);
    const plain = read(
      "<spoken><reading-type>screen-reader</reading-type><link-indication>none</link-indication><typing-echo>none</typing-echo></spoken>",
    );
    const bare = Result.isSuccess(plain)
      ? Option.getOrThrow(plain.success.spoken)
      : assert.fail("no spoken");

    assert.strictEqual(voice.readingType, "screen-reader");
    assert.deepStrictEqual(voice.restrictionTypes, ["unrestricted"]);
    assert.deepStrictEqual(voice.speechRate, Option.some(180));
    assert.deepStrictEqual(voice.pitch, Option.some(0.5));
    assert.deepStrictEqual(voice.volume, Option.some(0.5));
    assert.deepStrictEqual(braille.deliveryMode, Option.some("refreshable"));
    assert.deepStrictEqual(braille.grade, Option.some(2));
    assert.deepStrictEqual(
      Option.flatMap(held.textAppearance, (value) => value.fontSize),
      Option.some(12),
    );
    assert.deepStrictEqual(bare.speechRate, Option.none());
    assert.deepStrictEqual(bare.pitch, Option.none());
    assert.deepStrictEqual(bare.volume, Option.none());
    assert.deepStrictEqual(bare.restrictionTypes, []);
  });
});
