/**
 * The laws of a profile's sets and its XSD defaults, over the whole finite space of features:
 * IG §5.3.3 ("The only listing of the support MUST be in the prohibit-set") for every feature a
 * set can name, each with the least element that assigns it; a set that names nothing states
 * nothing; and each XSD element default (`SpokenDType`, `BrailleDType`, `TextAppearanceDType`) for
 * an element written empty.
 *
 * @module
 */
import type { Source } from "@bjornpagen/testing/source";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { boolean, element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Option, Result } from "effect";
import { assignmentOf, features, profileStating } from "#afa-pnp/model.ts";
import type { AccessForAllPnp, Listing } from "#afa-pnp/model.ts";
import { readPnpDocument } from "#afa-pnp/read.ts";
import { writePnpDocument } from "#afa-pnp/write.ts";
import { leastAssignment, profile } from "#afa-pnp/test/fixtures.ts";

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

/**
 * A set written empty: which set, and whether the profile assigns a feature beside it.
 */
interface EmptySet {
  readonly beside: boolean;
  readonly set: "activate-as-option-set" | "activate-at-initialization-set" | "prohibit-set";
}

/**
 * Every set written empty, alone and beside an assignment.
 */
const emptySets = (source: Source): EmptySet => ({
  beside: boolean(source),
  set: element<EmptySet["set"]>([
    "activate-at-initialization-set",
    "activate-as-option-set",
    "prohibit-set",
  ])(source),
});

describe("a set that names nothing", () => {
  it.effect(
    "reads as no set, since a set states only the features it names (IM §5.9, §4.1.49 to §4.1.51)",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "each of the three sets written empty, alone and beside an assigned keyword-emphasis",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"alone" | "beside an assignment">([
              "alone",
              "beside an assignment",
            ]),
            generator: emptySets,
            literal: ({ beside, set }) => `{ beside: ${String(beside)}, set: "${set}" }`,
            oracle: {
              kind: "specification",
              name: "AfA PNP 3.0 IM §5.9 and §4.1.49 to §4.1.51: a set states the features it names, so one that names none states nothing",
            },
            suite: "afa-pnp/empty-set",
          },
          ({ beside, set }, c) =>
            Effect.sync(() => {
              const assignment = beside ? "<keyword-emphasis/>" : "";

              c.note(beside ? "beside an assignment" : "alone");
              assert.deepStrictEqual(read(`${assignment}<${set}/>`), read(assignment), set);
            }),
        ),
      ),
  );
});

/**
 * The element a listing assigns; a listing that assigns none fails the test.
 *
 * @param listing The listing.
 * @returns Its element.
 */
const elementOf = <Held>(listing: Listing<Held>): Held => {
  const assignment = assignmentOf(listing);

  return assignment._tag === "assigned" ? assignment.element : assert.fail("no element assigned");
};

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
    const voice = elementOf(held.features.spoken);
    const braille = elementOf(held.features.braille);
    const plain = read(
      "<spoken><reading-type>screen-reader</reading-type><link-indication>none</link-indication><typing-echo>none</typing-echo></spoken>",
    );
    const bare = Result.isSuccess(plain)
      ? elementOf(plain.success.features.spoken)
      : assert.fail("no spoken");

    assert.strictEqual(voice.readingType, "screen-reader");
    assert.deepStrictEqual(voice.restrictionTypes, ["unrestricted"]);
    assert.deepStrictEqual(voice.speechRate, Option.some(180));
    assert.deepStrictEqual(voice.pitch, Option.some(0.5));
    assert.deepStrictEqual(voice.volume, Option.some(0.5));
    assert.deepStrictEqual(braille.deliveryMode, Option.some("refreshable"));
    assert.deepStrictEqual(braille.grade, Option.some(2));
    assert.deepStrictEqual(elementOf(held.features["text-appearance"]).fontSize, Option.some(12));
    assert.deepStrictEqual(bare.speechRate, Option.none());
    assert.deepStrictEqual(bare.pitch, Option.none());
    assert.deepStrictEqual(bare.volume, Option.none());
    assert.deepStrictEqual(bare.restrictionTypes, []);
  });
});

/**
 * A profile's children read, or the test fails.
 *
 * @param children The children.
 * @returns The profile.
 */
const profileOf = (children: string): AccessForAllPnp =>
  Result.getOrElse(read(children), (rule) => assert.fail(`refused under ${rule}`));

describe("profileStating", () => {
  it("states nothing when given nothing: the empty profile", () => {
    assert.deepStrictEqual(profileStating({}), profileOf(""));
  });

  it("states the guide's at-initialization example and nothing else (IG §5.3.2)", () => {
    const children =
      "<spoken><reading-type>computer-read-aloud</reading-type><link-indication>none</link-indication><typing-echo>none</typing-echo></spoken><additional-testing-time><unlimited/></additional-testing-time><activate-at-initialization-set><spoken/></activate-at-initialization-set>";
    const held = profileOf(children);
    const stated = profileStating({
      "additional-testing-time": {
        _tag: "permitted",
        asOption: false,
        assigned: {
          _tag: "assigned",
          element: elementOf(held.features["additional-testing-time"]),
        },
        atInitialization: false,
      },
      spoken: {
        _tag: "permitted",
        asOption: false,
        assigned: { _tag: "assigned", element: elementOf(held.features.spoken) },
        atInitialization: true,
      },
    });

    assert.deepStrictEqual(stated, held);
    assert.strictEqual(
      writePnpDocument({ _tag: "access-for-all-pnp", profile: stated }),
      writePnpDocument({ _tag: "access-for-all-pnp", profile: held }),
    );
  });

  it("states the guide's prohibit-set example and nothing else (IG §5.3.3)", () => {
    const children =
      "<additional-testing-time><unlimited/></additional-testing-time><prohibit-set><magnification/><answer-masking/><text-appearance/></prohibit-set>";
    const held = profileOf(children);

    assert.deepStrictEqual(
      profileStating({
        "additional-testing-time": {
          _tag: "permitted",
          asOption: false,
          assigned: {
            _tag: "assigned",
            element: elementOf(held.features["additional-testing-time"]),
          },
          atInitialization: false,
        },
        "answer-masking": { _tag: "prohibited" },
        magnification: { _tag: "prohibited" },
        "text-appearance": { _tag: "prohibited" },
      }),
      held,
    );
  });

  it("states a feature a set names with no element of its own", () => {
    assert.deepStrictEqual(
      profileStating({
        "glossary-on-screen": {
          _tag: "permitted",
          asOption: true,
          assigned: { _tag: "unassigned" },
          atInitialization: false,
        },
      }),
      profileOf("<activate-as-option-set><glossary-on-screen/></activate-as-option-set>"),
    );
  });
});
