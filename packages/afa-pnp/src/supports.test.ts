/**
 * The supports a profile asks for (`pnpSupportsOf`, reading `pnp-sets`), its additional testing
 * time among them (IM §5.6), and their one JSON form (`pnpSupportsJson`, `pnpSupportsFromJson`):
 * the form a server sends and a player decodes, read back exactly, every other form refused.
 *
 * @module
 */
import { has } from "@bjornpagen/grizzle-text/regex/charset";
import { nameChar, nameStart } from "@bjornpagen/grizzle-text/regex/xml";
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { Effect, Option, Result, Schema } from "effect";
import { LocalName, emptyProfile, pnpNamespace } from "#afa-pnp/model.ts";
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
import { floatText } from "#afa-pnp/float.ts";
import { everyChild, fixtures } from "#afa-pnp/test/fixtures.ts";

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
    assert.isFalse(
      refused({
        ...gateJson,
        features: ["item-translation"],
        languages: { "item-translation": "es" },
      }),
    );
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

/**
 * The gate wire with one field changed, as JSON.
 *
 * @param changes The fields to change.
 * @returns The wire.
 */
const wireWith = (changes: Readonly<Record<string, unknown>>): unknown => ({
  ...gateJson,
  ...changes,
});

/**
 * The spoken preferences' wire, with the guide's defaults.
 */
const spokenWire = {
  linkIndication: null,
  pitch: 0.5,
  readingType: "screen-reader",
  restrictions: [],
  speechRate: 180,
  typingEcho: null,
  volume: 0.5,
} as const;

/**
 * The gate wire with the spoken support active, its preferences changed.
 *
 * @param changes The spoken preferences to change.
 * @returns The wire.
 */
const spokenWith = (changes: Readonly<Record<string, unknown>>): unknown =>
  wireWith({
    catalog: ["spoken"],
    features: ["spoken"],
    readAloud: "screen-reader",
    spoken: { ...spokenWire, ...changes },
  });

/**
 * The `text-appearance` preferences beyond the colours' wire, with nothing given.
 */
const textWire = {
  fontNames: [],
  fontSize: null,
  genericFontFace: null,
  letterSpacing: null,
  lineHeight: null,
  lineSpacing: null,
  uniformFontSizing: false,
  wordSpacing: null,
  wordWrapping: false,
} as const;

/**
 * The gate wire with text appearance active, its preferences beyond the colours changed.
 *
 * @param changes The text preferences to change.
 * @returns The wire.
 */
const textWith = (changes: Readonly<Record<string, unknown>>): unknown =>
  wireWith({
    display: { ...gateJson.display, text: { ...textWire, ...changes } },
    features: ["text-appearance"],
  });

/**
 * The gate wire with its display preferences changed and the given features active.
 *
 * @param changes The display preferences to change.
 * @param features The active features.
 * @returns The wire.
 */
const displayWith = (
  changes: Readonly<Record<string, unknown>>,
  features: readonly string[],
): unknown => wireWith({ display: { ...gateJson.display, ...changes }, features });

describe("the one JSON form refuses what no PNP reads into", () => {
  it("accepts the controls it is built from", () => {
    assert.isFalse(refused(spokenWith({})));
    assert.isFalse(refused(textWith({ fontSize: { kind: "points", value: 18 } })));
    assert.isFalse(refused(textWith({ fontSize: { kind: "factor", value: 1.5 } })));
    assert.isFalse(
      refused(spokenWith({ pitch: "NaN" })),
      "an xs:float may be NaN, as the reader reads it",
    );
  });

  it("refuses a number outside its model type: Volume, xs:integer, binary32, no -0", () => {
    assert.isTrue(refused(spokenWith({ volume: 2 })), "a volume above 1.0 (VolumeDType)");
    assert.isTrue(refused(spokenWith({ volume: "Infinity" })), "an infinite volume");
    assert.isTrue(refused(spokenWith({ speechRate: 1.5 })), "a speech rate that is no integer");
    assert.isTrue(refused(spokenWith({ speechRate: 1e300 })), "a speech rate past a safe integer");
    assert.isTrue(refused(spokenWith({ speechRate: "-Infinity" })), "an infinite speech rate");
    assert.isTrue(refused(spokenWith({ pitch: 0.1 })), "a pitch that is no binary32 value");
    assert.isTrue(refused(spokenWith({ pitch: -0 })), "a pitch of -0, which the model holds as 0");
    assert.isTrue(
      refused(displayWith({ magnification: 0.1 }, ["magnification"])),
      "a magnification that is no binary32 value",
    );
    assert.isTrue(
      refused(displayWith({ magnification: 0 }, ["magnification"])),
      "a magnification of 0",
    );
    assert.isTrue(
      refused(displayWith({ magnification: "NaN" }, ["magnification"])),
      "a magnification that is NaN",
    );
    assert.isTrue(refused(textWith({ fontSize: { kind: "points", value: 1 } })), "points under 4");
    assert.isTrue(
      refused(textWith({ fontSize: { kind: "factor", value: 100 } })),
      "a factor of 4 or more",
    );
    assert.isTrue(refused(textWith({ letterSpacing: 0.1 })), "a spacing that is no binary32 value");
    assert.isTrue(
      refused(textWith({ fontNames: ["a\tb"] })),
      "a font name that is no normalizedString",
    );
  });

  it("refuses a text outside its model type: a language tag, a hex colour, an extension's name", () => {
    assert.isTrue(
      refused(
        wireWith({
          catalog: ["sign-language"],
          features: ["sign-language"],
          signLanguage: "!!! not bcp47",
        }),
      ),
      "no language tag",
    );
    assert.isTrue(
      refused(
        wireWith({
          catalog: ["keyword-translation"],
          features: ["keyword-translation"],
          keywordTranslationLanguage: "",
        }),
      ),
      "an empty language",
    );
    assert.isTrue(
      refused(wireWith({ features: ["item-translation"], languages: { "item-translation": "" } })),
      "an empty language in the map",
    );
    assert.isTrue(
      refused(
        displayWith(
          { text: textWire, textAppearance: { backgroundColor: "url(x)", fontColor: null } },
          ["text-appearance"],
        ),
      ),
      "a colour that is no hex colour",
    );
    assert.isTrue(
      refused(
        wireWith({
          features: ["line-reader"],
          toolSettings: { calculatorType: null, highlightColor: "red" },
          tools: ["line-reader"],
        }),
      ),
      "a highlight colour that is no hex colour",
    );
    assert.isTrue(
      refused(wireWith({ ignored: ["not-a-qname"] })),
      "an extension name without a namespace",
    );
    assert.isTrue(
      refused(wireWith({ ignored: ["{urn:x}1a"] })),
      "an extension name whose local name is no NCName",
    );
    assert.isFalse(refused(wireWith({ ignored: ["{urn:program}own"] })));
  });

  it("refuses a map key outside its vocabulary, a prototype key among them, never dropping it", () => {
    assert.isTrue(refused(wireWith({ languages: JSON.parse('{"__proto__":"en"}') })), "__proto__");
    assert.isTrue(refused(wireWith({ languages: { constructor: "en" } })), "constructor");
    assert.isTrue(
      refused(wireWith({ languages: { "keyword-translation": "en" } })),
      "another feature",
    );
  });

  it("refuses fields that disagree with each other as no profile can make them", () => {
    assert.isTrue(
      refused(
        wireWith({
          catalog: ["spoken"],
          features: ["spoken"],
          prohibited: ["spoken"],
          readAloud: "screen-reader",
          spoken: spokenWire,
        }),
      ),
      "a feature both prohibited and active",
    );
    assert.isTrue(refused(wireWith({ readAloud: "screen-reader" })), "readAloud without spoken");
    assert.isTrue(
      refused(spokenWith({ readingType: "computer-read-aloud" })),
      "readAloud not spoken's reading type",
    );
    assert.isTrue(
      refused(wireWith({ catalog: ["braille"] })),
      "a catalog support whose feature is not active",
    );
    assert.isTrue(
      refused(wireWith({ features: ["braille"] })),
      "an active catalog feature missing from the catalog",
    );
    assert.isTrue(
      refused(wireWith({ tools: ["line-reader"] })),
      "a tool whose feature is not active",
    );
    assert.isTrue(
      refused(wireWith({ atStart: ["tactile"] })),
      "a feature active at start that is not active",
    );
    assert.isTrue(refused(wireWith({ hazards: ["flashing"] })), "hazards without hazard avoidance");
    assert.isTrue(refused(wireWith({ captions: true })), "captions on without its feature");
    assert.isTrue(
      refused(wireWith({ optional: ["spoken"], prohibited: ["spoken"] })),
      "a feature both prohibited and optional",
    );
    assert.isTrue(
      refused(displayWith({ layoutSingleColumn: true }, [])),
      "a single column without its feature",
    );
    assert.isTrue(
      refused(wireWith({ features: ["tactile"] })),
      "an active catalog feature the catalog leaves out",
    );
    assert.isTrue(
      refused(wireWith({ features: ["line-reader"] })),
      "an active tool the tools leave out",
    );
    assert.isTrue(
      refused(wireWith({ additionalTestingTime: { _tag: "unlimited" } })),
      "additional testing time without its feature",
    );
    assert.isTrue(
      refused(displayWith({ keywordEmphasis: true }, [])),
      "keyword emphasis on without its feature",
    );
  });

  it("refuses a field given while the feature that gates it is off, as no profile gives it (IG §5.3.3)", () => {
    assert.isTrue(
      refused(wireWith({ keywordTranslationLanguage: "fr" })),
      "a keyword translation language without its feature",
    );
    assert.isTrue(
      refused(wireWith({ signLanguage: "ase" })),
      "a sign language without its feature",
    );
    assert.isTrue(
      refused(wireWith({ languages: { "item-translation": "es" } })),
      "an item translation language without its feature",
    );
    assert.isTrue(
      refused(wireWith({ inputRequirements: ["full-keyboard-control"] })),
      "an input requirement without its feature",
    );
    assert.isTrue(
      refused(wireWith({ longDescriptionVisible: true })),
      "a visible long description without its feature",
    );
    assert.isTrue(refused(wireWith({ breaks: true })), "breaks without its feature");
    assert.isTrue(
      refused(wireWith({ toolSettings: { calculatorType: "basic", highlightColor: null } })),
      "a calculator type without its feature",
    );
    assert.isTrue(
      refused(wireWith({ toolSettings: { calculatorType: null, highlightColor: "#ffff00" } })),
      "a highlight colour without its feature",
    );
    assert.isTrue(
      refused(displayWith({ languageOfInterface: "en" }, [])),
      "an interface language without its feature",
    );
    assert.isTrue(
      refused(displayWith({ magnification: 2 }, [])),
      "a magnification without its feature",
    );
    assert.isTrue(
      refused(displayWith({ text: textWire }, [])),
      "text preferences without its feature",
    );
    assert.isTrue(
      refused(displayWith({ textAppearance: { backgroundColor: "#000000", fontColor: null } }, [])),
      "text colours without its feature",
    );
    assert.isTrue(
      refused(displayWith({ invertedColors: { background: null, foreground: null } }, [])),
      "inverted colours without its feature",
    );
  });

  it("refuses an active feature's preferences in a form no profile reads into", () => {
    assert.isTrue(
      refused(displayWith({}, ["text-appearance"])),
      "text appearance active without its preferences",
    );
    assert.isTrue(
      refused(
        displayWith(
          { text: textWire, textAppearance: { backgroundColor: null, fontColor: null } },
          ["text-appearance"],
        ),
      ),
      "text colours that name no colour, the form no colours never takes",
    );
    assert.isFalse(
      refused(
        displayWith(
          { text: textWire, textAppearance: { backgroundColor: "#000000", fontColor: null } },
          ["text-appearance"],
        ),
      ),
    );
    assert.isTrue(
      refused(displayWith({ invertDisplayPolarity: true }, ["invert-display-polarity"])),
      "inverted display polarity without its colours",
    );
    assert.isFalse(
      refused(
        displayWith(
          { invertDisplayPolarity: true, invertedColors: { background: null, foreground: null } },
          ["invert-display-polarity"],
        ),
      ),
    );
    assert.isTrue(
      refused(
        wireWith({
          features: ["input-requirements"],
          inputRequirements: ["full-keyboard-control", "full-mouse-control"],
        }),
      ),
      "two input requirements, of which a profile holds one (IM §4.1.6, [0..1])",
    );
    assert.isFalse(
      refused(
        wireWith({
          features: ["input-requirements"],
          inputRequirements: ["full-keyboard-control"],
        }),
      ),
    );
  });
});

describe("LocalName is xs:NCName over XML 1.0 Second Edition's tables (readings `ncname-characters`, `ncname-names`)", () => {
  it("refuses the code points Fifth Edition's name test would take", () => {
    const isLocal = Schema.is(LocalName);

    assert.isTrue(isLocal("own"));
    assert.isTrue(isLocal("_a-b.c"));
    assert.isFalse(isLocal("a:b"));
    assert.isFalse(isLocal(""));

    const secondEdition = (point: number, start: boolean): boolean =>
      point !== 0x3a && has(start ? nameStart : nameChar, point);

    for (let point = 0; point <= 0x10ffff; point += 1) {
      if (point >= 0xd800 && point <= 0xdfff) {
        continue;
      }

      const character = String.fromCodePoint(point);

      assert.strictEqual(
        isLocal(character),
        secondEdition(point, true),
        `U+${point.toString(16)} first`,
      );
      assert.strictEqual(
        isLocal(`a${character}`),
        secondEdition(point, false),
        `U+${point.toString(16)} after a`,
      );
    }

    assert.isFalse(
      [0x132, 0x17f, 0x1c4, 0x1cc, 0x37f, 0x200c, 0x3005, 0xf900, 0x10000].some((point) =>
        isLocal(String.fromCodePoint(point)),
      ),
      "Fifth Edition's name characters that Second Edition's tables refuse",
    );
  });
});

describe("pnpSupportsOf reads the moved laws", () => {
  it("leaves a prohibited feature out of atStart, optional and features, even of a profile built by hand", () => {
    const prohibitSet = Option.some({ extensions: [], features: ["spoken" as const] });
    const supports = pnpSupportsOf({
      ...emptyProfile,
      activateAsOptionSet: prohibitSet,
      activateAtInitializationSet: prohibitSet,
      prohibitSet,
    });

    assert.deepStrictEqual(supports.atStart, new Set());
    assert.deepStrictEqual(supports.optional, new Set());
    assert.deepStrictEqual(supports.features, new Set());
    assert.deepStrictEqual(supports.prohibited, new Set(["spoken"]));
  });

  it("shows the long description exactly where hide-visually is false", () => {
    assert.isTrue(supportsOf('<long-description hide-visually="false"/>').longDescriptionVisible);
    assert.isFalse(supportsOf('<long-description hide-visually="true"/>').longDescriptionVisible);
    assert.isFalse(supportsOf("<long-description/>").longDescriptionVisible);
  });

  it("reads breaks from an assigned environment", () => {
    assert.isTrue(supportsOf("<environment><breaks>true</breaks></environment>").breaks);
    assert.isFalse(supportsOf("<environment><breaks>false</breaks></environment>").breaks);
    assert.isFalse(supportsOf("").breaks);
  });
});

/**
 * The name of the element a child of a profile opens with.
 */
const elementName = regex("^<(?<name>[a-z-]+)", "u");

/**
 * The ways a profile can hold a feature's element: assigned alone, also named by
 * activate-at-initialization-set or by activate-as-option-set, or the set alone.
 *
 * @param child The feature's element.
 * @returns The profiles' children.
 */
const dispositions = (child: string): string[] => {
  const name = elementName.exec(child)?.groups.name ?? "";

  return [
    child,
    `${child}<activate-at-initialization-set><${name}/></activate-at-initialization-set>`,
    `${child}<activate-as-option-set><${name}/></activate-as-option-set>`,
    `<activate-at-initialization-set><${name}/></activate-at-initialization-set>`,
    `<activate-as-option-set><${name}/></activate-as-option-set>`,
    `<prohibit-set><${name}/></prohibit-set>`,
  ];
};

describe("encode, JSON text and decode are the identity on every value the reader reads", () => {
  it("for every class's element in every way a profile holds it, and for every class at once", () => {
    let read = 0;

    const profilesHeld = everyChild.flatMap(dispositions);

    profilesHeld.push(everyChild.join(""));

    for (const children of profilesHeld) {
      const document = Effect.runSync(Effect.result(readPnpDocument(profileBytes(children))));

      if (Result.isFailure(document) || document.success._tag !== "access-for-all-pnp") {
        continue;
      }

      const supports = pnpSupportsOf(document.success.profile);
      const wire: unknown = JSON.parse(JSON.stringify(pnpSupportsJson(supports)));

      assert.deepStrictEqual(Result.getOrThrow(pnpSupportsFromJson(wire)), supports, children);
      read += 1;
    }

    assert.isAbove(read, everyChild.length * 3);
  });

  it("for the binary32 values at a float's edges, as pitch, spacing, font size and zoom", () => {
    const largest = (2 - 2 ** -23) * 2 ** 127;
    const edges = [2 ** -149, 2 ** -126, Math.fround(0.1), 1, Math.fround(4 - 2 ** -21), 4, largest]
      .flatMap((value) => [floatText(value), floatText(-value)])
      .concat(["0", "-0", "INF", "-INF", "NaN"]);

    for (const edge of edges) {
      const children = `<spoken><reading-type>screen-reader</reading-type><pitch>${edge}</pitch><link-indication>none</link-indication><typing-echo>none</typing-echo></spoken><text-appearance><font-size>${edge}</font-size><letter-spacing>${edge}</letter-spacing></text-appearance><magnification><all-content zoom-amount="${edge}"/></magnification>`;
      const document = Effect.runSync(Effect.result(readPnpDocument(profileBytes(children))));

      assert.isTrue(Result.isSuccess(document), edge);

      if (Result.isFailure(document) || document.success._tag !== "access-for-all-pnp") {
        continue;
      }

      const supports = pnpSupportsOf(document.success.profile);
      const wire: unknown = JSON.parse(JSON.stringify(pnpSupportsJson(supports)));

      assert.deepStrictEqual(Result.getOrThrow(pnpSupportsFromJson(wire)), supports, edge);
    }
  });
});
