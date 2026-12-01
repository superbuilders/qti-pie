import { assert, describe, it } from "@effect/vitest";
import { growthFactor } from "@qti-pie/crust/test/growth.ts";
import { pnpNamespace } from "@qti-pie/afa-pnp/model.ts";
import { readPnpDocument } from "@qti-pie/afa-pnp/read.ts";
import { Effect, Option, Schema } from "effect";
import { pnpSupportsOf } from "#plate/pnp/supports.ts";
import { PnpSupportsSchema } from "#plate/supports.ts";
import type { PnpSupports } from "#plate/supports.ts";
import { repeatedProfile } from "#plate/test/counted.ts";
import { blockGrowth, blockGrowthLimit } from "#plate/test/growth.ts";

/**
 * The `hazard-avoidance` children the repeated profile's growth check reads first, before it reads
 * {@link growthFactor} times as many: 10,000.
 */
const fewerRepeats = 1250;

/**
 * Read a profile's children through `@qti-pie/afa-pnp` into its supports, checked by
 * {@link PnpSupportsSchema}.
 *
 * @param children The profile's children.
 * @returns The supports.
 */
const supportsOf = (children: string): PnpSupports => {
  const document = Effect.runSync(
    Effect.orDie(
      readPnpDocument(
        new TextEncoder().encode(
          `<access-for-all-pnp xmlns="${pnpNamespace}">${children}</access-for-all-pnp>`,
        ),
      ),
    ),
  );

  assert.strictEqual(document._tag, "access-for-all-pnp");

  const supports =
    document._tag === "access-for-all-pnp" ? pnpSupportsOf(document.profile) : undefined;

  assert.isDefined(supports);

  return Schema.decodeUnknownSync(PnpSupportsSchema)(supports);
};

/**
 * The spoken support's three required children.
 */
const spoken =
  "<spoken><reading-type>computer-read-aloud</reading-type><link-indication>none</link-indication><typing-echo>words</typing-echo></spoken>";

describe("pnpSupportsOf", () => {
  it("makes an assigned feature active, with its settings and the guide's defaults (reading `pnp-sets`)", () => {
    const supports = supportsOf(spoken);

    assert.deepStrictEqual(supports.features, new Set(["spoken"]));
    assert.deepStrictEqual(supports.readAloud, Option.some("computer-read-aloud"));
    assert.deepStrictEqual(
      supports.spoken,
      Option.some({
        linkIndication: Option.some("none"),
        pitch: 0.5,
        readingType: "computer-read-aloud",
        restrictions: new Set(),
        speechRate: 180,
        typingEcho: Option.some("words"),
        volume: 0.5,
      }),
    );
    assert.isTrue(
      supports.catalog.has("spoken"),
      "the spoken support enables the spoken catalog cards",
    );
  });

  it("leaves a feature activate-as-option-set names off at start, its settings unread", () => {
    const supports = supportsOf(
      `${spoken}<activate-as-option-set><spoken/></activate-as-option-set>`,
    );

    assert.deepStrictEqual(supports.features, new Set());
    assert.deepStrictEqual(supports.optional, new Set(["spoken"]));
    assert.deepStrictEqual(supports.readAloud, Option.none());
  });

  it("activates a feature activate-at-initialization-set names without an element, with the defaults", () => {
    const supports = supportsOf(
      "<activate-at-initialization-set><braille/></activate-at-initialization-set>",
    );

    assert.deepStrictEqual(supports.features, new Set(["braille"]));
    assert.deepStrictEqual(supports.atStart, new Set(["braille"]));
    assert.deepStrictEqual(
      supports.braille,
      Option.some({
        brailleType: Option.none(),
        deliveryMode: "refreshable",
        grade: 2,
        language: Option.none(),
        mathType: Option.none(),
      }),
    );
  });

  it("lists a prohibited feature in prohibited alone", () => {
    const supports = supportsOf("<tactile/><prohibit-set><note-taking-on-screen/></prohibit-set>");

    assert.deepStrictEqual(supports.prohibited, new Set(["note-taking-on-screen"]));
    assert.deepStrictEqual(supports.features, new Set(["tactile"]));
    assert.isFalse(supports.tools.has("note-taking-on-screen"));
  });

  it("names each extension in ignored", () => {
    assert.deepStrictEqual(supportsOf('<x:own xmlns:x="urn:program"/>').ignored, [
      "{urn:program}own",
    ]);
  });

  it("reads a profile that repeats one feature 10,000 times, its blocks growing linearly with the children", () =>
    Effect.runPromise(
      Effect.gen(function* repeated() {
        const document = yield* Effect.orDie(
          readPnpDocument(repeatedProfile(fewerRepeats * growthFactor)),
        );

        assert.strictEqual(document._tag, "access-for-all-pnp");

        if (document._tag === "access-for-all-pnp") {
          assert.deepStrictEqual(
            pnpSupportsOf(document.profile).hazards,
            new Set(["flashing", "motion-simulation", "ext:iowa_reading", "ext:local_hazard"]),
          );
        }

        const growth = yield* blockGrowth("pnpRepeats", fewerRepeats);

        assert.isBelow(
          growth,
          blockGrowthLimit,
          `8 times the children ran ${growth.toFixed(1)} times the blocks: the work, counted, is the blocks of JavaScript one read and one supports reading run (\`blockGrowth\`, V8's block coverage, the same on every run and under any load) on one profile of 1,250 children and one of 8 times as many, where a reader that compared each child with those before it would run about 64 times the blocks`,
        );
      }),
    ));
});
