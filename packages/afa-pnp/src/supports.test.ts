/**
 * The supports a profile asks for (`pnpSupportsOf`, reading `pnp-sets`), its additional testing
 * time among them (IM §5.6), and their one JSON form (`pnpSupportsJson`, `pnpSupportsFromJson`):
 * the form a server sends and a player decodes, read back exactly, every other form refused.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect, Option, Result, Schema } from "effect";
import { pnpNamespace } from "#afa-pnp/model.ts";
import type { TestingTimeAllowance } from "#afa-pnp/model.ts";
import { readPnpDocument } from "#afa-pnp/read.ts";
import type { InvalidPnp } from "#afa-pnp/read.ts";
import {
  PnpSupportsSchema,
  noPnpSupports,
  pnpSupportsFromJson,
  pnpSupportsJson,
  pnpSupportsOf,
} from "#afa-pnp/supports.ts";
import type { PnpSupports } from "#afa-pnp/supports.ts";
import { fixtures } from "#afa-pnp/test/fixtures.ts";

/**
 * A profile of the given children, as bytes.
 *
 * @param children The profile's children.
 * @returns The profile's bytes.
 */
const profileBytes = (children: string): Uint8Array =>
  new TextEncoder().encode(
    `<access-for-all-pnp xmlns="${pnpNamespace}">${children}</access-for-all-pnp>`,
  );

/**
 * Read a profile's children into its supports, checked by {@link PnpSupportsSchema}.
 *
 * @param children The profile's children.
 * @returns The supports.
 */
const supportsOf = (children: string): PnpSupports => {
  const document = Effect.runSync(Effect.orDie(readPnpDocument(profileBytes(children))));

  assert.strictEqual(document._tag, "access-for-all-pnp");

  const supports =
    document._tag === "access-for-all-pnp" ? pnpSupportsOf(document.profile) : undefined;

  assert.isDefined(supports);

  return Schema.decodeUnknownSync(PnpSupportsSchema)(supports);
};

/**
 * The refusal of a profile of the given children.
 *
 * @param children The profile's children.
 * @returns The refusal.
 */
const refusalOf = (children: string): InvalidPnp =>
  Effect.runSync(Effect.flip(readPnpDocument(profileBytes(children))));

/**
 * The spoken support's three required children.
 */
const spoken =
  "<spoken><reading-type>computer-read-aloud</reading-type><link-indication>none</link-indication><typing-echo>words</typing-echo></spoken>";

/**
 * An `additional-testing-time` of the given children.
 *
 * @param children Its children.
 * @returns The element.
 */
const testingTime = (children: string): string =>
  `<additional-testing-time>${children}</additional-testing-time>`;

/**
 * The gate's PNP, which prohibits the on-screen note taking tool and asks for nothing else.
 */
const gatePnp = "<prohibit-set><note-taking-on-screen/></prohibit-set>";

/**
 * The gate PNP's supports in their JSON form, the wire a player decodes, field for field.
 */
const gateJson = {
  additionalTestingTime: null,
  alternativeText: false,
  answerMasking: false,
  atStart: [],
  braille: null,
  breaks: false,
  captions: false,
  catalog: [],
  display: {
    invertDisplayPolarity: false,
    invertedColors: null,
    keywordEmphasis: false,
    languageOfInterface: null,
    layoutSingleColumn: false,
    magnification: null,
    text: null,
    textAppearance: null,
  },
  features: [],
  hazards: [],
  ignored: [],
  inputRequirements: [],
  keywordTranslationLanguage: null,
  languages: {},
  longDescriptionVisible: false,
  optional: [],
  prohibited: ["note-taking-on-screen"],
  readAloud: null,
  signLanguage: null,
  spoken: null,
  suppressTts: false,
  toolSettings: { calculatorType: null, highlightColor: null },
  tools: [],
} as const;

/**
 * Whether a JSON value is refused as supports.
 *
 * @param json The JSON value.
 * @returns Whether `pnpSupportsFromJson` refuses it.
 */
const refused = (json: unknown): boolean => Result.isFailure(pnpSupportsFromJson(json));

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

  it("reads an empty profile as noPnpSupports", () => {
    assert.deepStrictEqual(supportsOf(""), noPnpSupports);
  });
});

describe("pnpSupportsOf's additional testing time, AfA PNP 3.0's AdditionalTestingTime (IM §5.6)", () => {
  it("reads each option of an active feature as its allowance", () => {
    const allowanceOf = (children: string) => {
      const supports = supportsOf(testingTime(children));

      assert.isTrue(supports.features.has("additional-testing-time"), children);

      return supports.additionalTestingTime;
    };
    const unlimited: TestingTimeAllowance = { _tag: "unlimited" };

    assert.deepStrictEqual(
      allowanceOf("<time-multiplier>1.5</time-multiplier>"),
      Option.some<TestingTimeAllowance>({ _tag: "time-multiplier", multiplier: 1.5 }),
    );
    assert.deepStrictEqual(
      allowanceOf("<time-multiplier>1</time-multiplier>"),
      Option.some<TestingTimeAllowance>({ _tag: "time-multiplier", multiplier: 1 }),
    );
    assert.deepStrictEqual(
      allowanceOf("<fixed-minutes> 45 </fixed-minutes>"),
      Option.some<TestingTimeAllowance>({ _tag: "fixed-minutes", minutes: 45 }),
    );
    assert.deepStrictEqual(
      allowanceOf("<fixed-minutes>0</fixed-minutes>"),
      Option.some<TestingTimeAllowance>({ _tag: "fixed-minutes", minutes: 0 }),
    );
    assert.deepStrictEqual(allowanceOf("<unlimited/>"), Option.some(unlimited));
    assert.deepStrictEqual(
      allowanceOf("<replace-access-mode-visual/><replace-access-mode-auditory/><unlimited/>"),
      Option.some(unlimited),
    );
  });

  it("gives none where the feature is absent, prohibited, optional alone, or active with no element of its own", () => {
    const atStart = supportsOf(
      "<activate-at-initialization-set><additional-testing-time/></activate-at-initialization-set>",
    );
    const optional = supportsOf(
      `${testingTime("<unlimited/>")}<activate-as-option-set><additional-testing-time/></activate-as-option-set>`,
    );
    const prohibited = supportsOf("<prohibit-set><additional-testing-time/></prohibit-set>");

    assert.deepStrictEqual(supportsOf("").additionalTestingTime, Option.none());
    assert.deepStrictEqual(atStart.additionalTestingTime, Option.none());
    assert.isTrue(atStart.features.has("additional-testing-time"));
    assert.deepStrictEqual(optional.additionalTestingTime, Option.none());
    assert.deepStrictEqual(optional.optional, new Set(["additional-testing-time"]));
    assert.deepStrictEqual(prohibited.additionalTestingTime, Option.none());
  });

  it("is never read from a profile with no option, two options, or the feature twice", () => {
    const options = refusalOf(testingTime("<time-multiplier>2</time-multiplier><unlimited/>"));
    const none = refusalOf(testingTime(""));
    const twice = refusalOf(`${testingTime("<unlimited/>")}${testingTime("<unlimited/>")}`);

    assert.include(["unexpected-element", "repeated-element"], options.rule);
    assert.strictEqual(none.rule, "missing-element");
    assert.include(["unexpected-element", "repeated-element"], twice.rule);
  });

  it("is never read as time taken away or as no multiple (reading `afa-pnp-additional-time`)", () => {
    const ruleOf = (option: string) => refusalOf(testingTime(option)).rule;

    assert.strictEqual(ruleOf("<time-multiplier>0.5</time-multiplier>"), "additional-time");
    assert.strictEqual(ruleOf("<time-multiplier>INF</time-multiplier>"), "additional-time");
    assert.strictEqual(ruleOf("<time-multiplier>NaN</time-multiplier>"), "additional-time");
    assert.strictEqual(ruleOf("<fixed-minutes>-10</fixed-minutes>"), "additional-time");
  });
});

describe("the one JSON form of PnpSupports", () => {
  it("is the gate PNP's agreed wire, field for field", () => {
    assert.deepStrictEqual(pnpSupportsJson(supportsOf(gatePnp)), gateJson);
    assert.deepStrictEqual(Result.getOrThrow(pnpSupportsFromJson(gateJson)), supportsOf(gatePnp));
  });

  it("writes a set as its members sorted, an option as its value or null, a map as an object", () => {
    const supports = supportsOf(
      `${spoken}<hazard-avoidance>motion-simulation</hazard-avoidance><hazard-avoidance>flashing</hazard-avoidance><item-translation xml:lang="es"/>${testingTime("<time-multiplier>1.5</time-multiplier>")}`,
    );
    const json = pnpSupportsJson(supports);

    assert.deepStrictEqual(json, {
      ...gateJson,
      additionalTestingTime: { _tag: "time-multiplier", multiplier: 1.5 },
      catalog: ["spoken"],
      features: ["additional-testing-time", "hazard-avoidance", "item-translation", "spoken"],
      hazards: ["flashing", "motion-simulation"],
      languages: { "item-translation": "es" },
      prohibited: [],
      readAloud: "computer-read-aloud",
      spoken: {
        linkIndication: "none",
        pitch: 0.5,
        readingType: "computer-read-aloud",
        restrictions: [],
        speechRate: 180,
        typingEcho: "words",
        volume: 0.5,
      },
    });
  });

  it("reads back every fixture profile's supports exactly, through JSON text", () => {
    let profiles = 0;

    for (const fixture of fixtures) {
      const read = Effect.runSync(
        Effect.result(readPnpDocument(new TextEncoder().encode(fixture.text))),
      );

      if (Result.isFailure(read) || read.success._tag !== "access-for-all-pnp") {
        continue;
      }

      const supports = pnpSupportsOf(read.success.profile);
      const wire: unknown = JSON.parse(JSON.stringify(pnpSupportsJson(supports)));
      const back = Result.getOrThrow(pnpSupportsFromJson(wire));

      assert.deepStrictEqual(back, supports, fixture.name);
      assert.deepStrictEqual(pnpSupportsJson(back), wire, fixture.name);
      profiles += 1;
    }

    assert.isAbove(profiles, 10);
  });

  it("reads only the form it writes: an unnamed property, a set unsorted or repeated, an option in any other form, a value the Schema refuses", () => {
    assert.isFalse(refused(gateJson));
    assert.isFalse(
      refused({ ...gateJson, prohibited: ["note-taking-on-screen", "spell-checker-on-screen"] }),
    );
    assert.isTrue(refused({ ...gateJson, unknown: true }), "a property the form does not name");
    assert.isTrue(
      refused({ ...gateJson, display: { ...gateJson.display, zoom: 2 } }),
      "a nested property the form does not name",
    );
    assert.isTrue(
      refused({ ...gateJson, prohibited: ["spell-checker-on-screen", "note-taking-on-screen"] }),
      "a set's members unsorted",
    );
    assert.isTrue(
      refused({ ...gateJson, prohibited: ["note-taking-on-screen", "note-taking-on-screen"] }),
      "a set's member twice",
    );
    assert.isTrue(
      refused({ ...gateJson, readAloud: { _tag: "Some", value: "screen-reader" } }),
      "an option in Effect's tagged form",
    );
    assert.isTrue(
      refused({ ...gateJson, readAloud: undefined }),
      "an option neither its value nor null",
    );
    assert.isTrue(refused({ ...gateJson, prohibited: ["spell-checker"] }), "no feature's name");
    assert.isFalse(refused({ ...gateJson, languages: { "item-translation": "es" } }));
    assert.isTrue(
      refused({ ...gateJson, languages: { "keyword-translation": "es" } }),
      "a map key outside the language features, refused, never dropped",
    );
    assert.isTrue(
      refused({ ...gateJson, languages: { "item-translation": "es", other: "de" } }),
      "a second map key outside the language features",
    );
    assert.isTrue(
      refused({ ...gateJson, additionalTestingTime: { _tag: "fixed-minutes", minutes: -1 } }),
      "minutes taken away",
    );
    assert.isTrue(
      refused({ ...gateJson, additionalTestingTime: { _tag: "time-multiplier", multiplier: 0.5 } }),
      "a multiplier under 1",
    );

    const { tools: _tools, ...withoutTools } = gateJson;

    assert.isTrue(refused(withoutTools), "a field left out");
  });
});
