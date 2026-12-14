/**
 * The supports a profile asks for (`pnpSupportsOf`, reading `pnp-sets`): each feature's state and
 * an active feature's settings, its additional testing time among them (IM §5.6); the supports a
 * host enables for them (`supportsOf`); and their one JSON form (`pnpSupportsJson`,
 * `pnpSupportsFromJson`), the form a server sends and a player decodes, read back exactly, every
 * other form refused. Each expected value is read off the profile's text, a float as the binary32
 * value `Math.fround` gives it.
 *
 * @module
 */
import { has } from "@bjornpagen/grizzle-text/regex/charset";
import { nameChar, nameStart } from "@bjornpagen/grizzle-text/regex/xml";
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { Effect, Option, Result, Schema } from "effect";
import { Feature, LocalName } from "#afa-pnp/model.ts";
import { readPnpDocument } from "#afa-pnp/read.ts";
import type { InvalidPnp } from "#afa-pnp/read.ts";
import {
  PnpSupportsSchema,
  SupportsSchema,
  noSupports,
  pnpSupportsFromJson,
  pnpSupportsJson,
  pnpSupportsOf,
  supportsOf,
} from "#afa-pnp/supports.ts";
import type { PnpSupports } from "#afa-pnp/supports.ts";
import { floatText } from "#afa-pnp/float.ts";
import { everyChild, fixtures, profile } from "#afa-pnp/test/fixtures.ts";
import { extensionNamespace } from "#afa-pnp/test/xsd.ts";

/**
 * Read a profile of the given children.
 *
 * @param children The profile's children.
 * @returns The reading.
 */
const readProfile = (children: string) =>
  readPnpDocument(new TextEncoder().encode(profile(children)));

/**
 * Read a profile's children into its supports, checked by {@link PnpSupportsSchema}.
 *
 * @param children The profile's children.
 * @returns The supports.
 */
const readSupports = (children: string): PnpSupports => {
  const document = Effect.runSync(Effect.orDie(readProfile(children)));

  assert.strictEqual(document._tag, "access-for-all-pnp", children);

  const supports =
    document._tag === "access-for-all-pnp" ? pnpSupportsOf(document.profile) : undefined;

  assert.isDefined(supports);

  return Schema.decodeUnknownSync(PnpSupportsSchema)(supports);
};

/**
 * The JSON form of the supports a profile's children ask for.
 *
 * @param children The profile's children.
 * @returns The JSON form.
 */
const wireOf = (children: string): unknown => pnpSupportsJson(readSupports(children));

/**
 * The refusal of a profile of the given children.
 *
 * @param children The profile's children.
 * @returns The refusal.
 */
const refusalOf = (children: string): InvalidPnp =>
  Effect.runSync(Effect.flip(readProfile(children)));

/**
 * Whether a JSON value is refused as supports.
 *
 * @param json The JSON value.
 * @returns Whether `pnpSupportsFromJson` refuses it.
 */
const refused = (json: unknown): boolean => Result.isFailure(pnpSupportsFromJson(json));

/**
 * The JSON form of a feature the profile states nothing of.
 */
const unstated = { _tag: "unstated" } as const;

/**
 * The JSON form of an available feature.
 */
const available = { _tag: "available" } as const;

/**
 * The JSON form of a prohibited feature.
 */
const prohibited = { _tag: "prohibited" } as const;

/**
 * The JSON form of an active feature no other set names, of a feature without settings.
 */
const active = { _tag: "active", asOption: false } as const;

/**
 * The JSON form of an active feature no other set names, with its settings.
 *
 * @param settings The settings' JSON form.
 * @returns The state's JSON form.
 */
const activeWith = <Settings>(settings: Settings) => ({ ...active, settings });

/**
 * Every feature unstated, in JSON form: the features of a profile that asks for nothing.
 */
const emptyFeatures = {
  "additional-directions": unstated,
  "additional-testing-time": unstated,
  "alternative-text": unstated,
  "answer-masking": unstated,
  "audio-description": unstated,
  braille: unstated,
  "calculator-on-screen": unstated,
  captions: unstated,
  "dictionary-on-screen": unstated,
  encouragement: unstated,
  "glossary-on-screen": unstated,
  "high-contrast": unstated,
  "homophone-checker-on-screen": unstated,
  "input-requirements": unstated,
  "invert-display-polarity": unstated,
  "item-translation": unstated,
  "keyboard-directions": unstated,
  "keyword-emphasis": unstated,
  "keyword-translation": unstated,
  "language-of-interface": unstated,
  "layout-single-column": unstated,
  "line-reader": unstated,
  "linguistic-guidance": unstated,
  "long-description": unstated,
  magnification: unstated,
  "note-taking-on-screen": unstated,
  "outliner-on-screen": unstated,
  "peer-interaction-on-screen": unstated,
  "sign-language": unstated,
  "simplified-graphics": unstated,
  "simplified-language-portions": unstated,
  "spell-checker-on-screen": unstated,
  spoken: unstated,
  tactile: unstated,
  "text-appearance": unstated,
  "thesaurus-on-screen": unstated,
  transcript: unstated,
  "visual-organizer-on-screen": unstated,
} as const;

/**
 * The supports of a profile that asks for nothing, in JSON form.
 */
const emptyJson = { breaks: null, features: emptyFeatures, hazards: [], ignored: [] } as const;

/**
 * The JSON form of the supports of a profile that asks for nothing but the given features' states
 * and fields.
 *
 * @param features The features' states, by name.
 * @param rest The other fields.
 * @returns The JSON form.
 */
const jsonWith = (
  features: Readonly<Record<string, unknown>>,
  rest: Readonly<Record<string, unknown>>,
): unknown => ({ ...emptyJson, ...rest, features: { ...emptyFeatures, ...features } });

/**
 * The gate's PNP, which prohibits the on-screen note taking tool and asks for nothing else.
 */
const gatePnp = "<prohibit-set><note-taking-on-screen/></prohibit-set>";

/**
 * The gate PNP's supports in their JSON form, the wire a player decodes, field for field.
 */
const gateJson = {
  breaks: null,
  features: { ...emptyFeatures, "note-taking-on-screen": prohibited },
  hazards: [],
  ignored: [],
} as const;

/**
 * A spoken element of its three required children.
 */
const spokenChild =
  "<spoken><reading-type>computer-read-aloud</reading-type><link-indication>none</link-indication><typing-echo>words</typing-echo></spoken>";

/**
 * The JSON form of the spoken preferences of a spoken element of its three required children, the
 * reading type the screen reader and the guide's defaults.
 */
const spokenWire = {
  linkIndication: "none",
  pitch: 0.5,
  readingType: "screen-reader",
  restrictions: [],
  speechRate: 180,
  typingEcho: "none",
  volume: 0.5,
} as const;

/**
 * The JSON form of the supports of a profile whose spoken support alone is active, its
 * preferences changed.
 *
 * @param changes The spoken preferences to change.
 * @returns The JSON form.
 */
const spokenWith = (changes: Readonly<Record<string, unknown>>): unknown =>
  jsonWith({ spoken: activeWith({ ...spokenWire, ...changes }) }, {});

/**
 * The JSON form of the settings of a `text-appearance` with no child.
 */
const textWire = {
  backgroundColor: null,
  fontColor: null,
  fontFace: null,
  fontSize: null,
  letterSpacing: null,
  lineHeight: null,
  lineSpacing: null,
  uniformFontSizing: false,
  wordSpacing: null,
  wordWrapping: false,
} as const;

/**
 * The JSON form of the supports of a profile whose text appearance alone is active, its settings
 * changed.
 *
 * @param changes The settings to change.
 * @returns The JSON form.
 */
const textWith = (changes: Readonly<Record<string, unknown>>): unknown =>
  jsonWith({ "text-appearance": activeWith({ ...textWire, ...changes }) }, {});

/**
 * An `additional-testing-time` of the given children.
 *
 * @param children Its children.
 * @returns The element.
 */
const testingTime = (children: string): string =>
  `<additional-testing-time>${children}</additional-testing-time>`;

/**
 * The supports of {@link everyChild} in JSON form, read off its text: every feature it assigns
 * active; `spoken` and `line-reader` active too, which `activate-at-initialization-set` names
 * beside their elements; `magnification` and `text-appearance` available, which
 * `activate-as-option-set` alone names; `note-taking-on-screen` prohibited; the first
 * `language-of-interface`'s language; the hazards and the spoken restrictions sorted; and the one
 * extension element outside a set.
 */
const everyClassJson = {
  breaks: true,
  features: {
    "additional-directions": active,
    "additional-testing-time": activeWith({ _tag: "time-multiplier", multiplier: 1.5 }),
    "alternative-text": active,
    "answer-masking": active,
    "audio-description": active,
    braille: activeWith({
      brailleType: "ueb",
      deliveryMode: "embossed",
      grade: 1,
      language: "en-US",
      mathType: "nemeth",
    }),
    "calculator-on-screen": activeWith("scientific"),
    captions: active,
    "dictionary-on-screen": active,
    encouragement: active,
    "glossary-on-screen": active,
    "high-contrast": active,
    "homophone-checker-on-screen": active,
    "input-requirements": activeWith("full-keyboard-control"),
    "invert-display-polarity": activeWith({ background: "#000000", foreground: "#FFF" }),
    "item-translation": activeWith("ko"),
    "keyboard-directions": active,
    "keyword-emphasis": active,
    "keyword-translation": activeWith("es"),
    "language-of-interface": activeWith("de"),
    "layout-single-column": active,
    "line-reader": activeWith("#336699"),
    "linguistic-guidance": active,
    "long-description": activeWith({ visible: true }),
    magnification: available,
    "note-taking-on-screen": prohibited,
    "outliner-on-screen": active,
    "peer-interaction-on-screen": active,
    "sign-language": activeWith("ase"),
    "simplified-graphics": active,
    "simplified-language-portions": active,
    "spell-checker-on-screen": active,
    spoken: activeWith({
      linkIndication: "different-voice",
      pitch: Math.fround(0.7),
      readingType: "computer-read-aloud",
      restrictions: ["ext:local_policy", "skip-math-equations"],
      speechRate: 240,
      typingEcho: "words",
      volume: Math.fround(0.7),
    }),
    tactile: active,
    "text-appearance": available,
    "thesaurus-on-screen": active,
    transcript: active,
    "visual-organizer-on-screen": active,
  },
  hazards: ["ext:strobe_light", "flashing"],
  ignored: [{ local: "any-content", namespace: extensionNamespace }],
} as const;

describe("pnpSupportsOf", () => {
  it("reads every class at once, each feature in the state its listing gives it with the settings its element gives", () => {
    assert.deepStrictEqual(wireOf(everyChild.join("")), everyClassJson);
  });

  it("reads magnification's first factor and every setting of text appearance where they are active", () => {
    const children = everyChild
      .filter((child) => !child.startsWith("<activate-as-option-set>"))
      .join("");

    assert.deepStrictEqual(wireOf(children), {
      ...everyClassJson,
      features: {
        ...everyClassJson.features,
        magnification: activeWith(1.5),
        "text-appearance": activeWith({
          backgroundColor: "#00008B",
          fontColor: "#FFFF00",
          fontFace: { fontNames: ["Atkinson Hyperlegible"], genericFontFace: "sans serif" },
          fontSize: { _tag: "points", value: 18 },
          letterSpacing: 2,
          lineHeight: 1.5,
          lineSpacing: 1.5,
          uniformFontSizing: true,
          wordSpacing: Math.fround(1.4),
          wordWrapping: true,
        }),
      },
    });
  });

  it("gives a feature the state its listing gives it (reading `pnp-sets`)", () => {
    const element = "<tactile/>";
    const atInitialization =
      "<activate-at-initialization-set><tactile/></activate-at-initialization-set>";
    const asOption = "<activate-as-option-set><tactile/></activate-as-option-set>";
    const listings = {
      "as option": { children: asOption, state: available },
      assigned: { children: element, state: active },
      "assigned and as option": { children: `${element}${asOption}`, state: available },
      "assigned and at initialization": {
        children: `${element}${atInitialization}`,
        state: active,
      },
      "assigned and in both sets": {
        children: `${element}${atInitialization}${asOption}`,
        state: { ...active, asOption: true },
      },
      "at initialization": { children: atInitialization, state: active },
      "in both sets": {
        children: `${atInitialization}${asOption}`,
        state: { ...active, asOption: true },
      },
      neither: { children: "", state: unstated },
      prohibited: { children: "<prohibit-set><tactile/></prohibit-set>", state: prohibited },
    };

    for (const [listing, { children, state }] of Object.entries(listings)) {
      assert.deepStrictEqual(wireOf(children), jsonWith({ tactile: state }, {}), listing);
    }
  });

  it("reads a profile that asks for nothing as every feature unstated", () => {
    assert.deepStrictEqual(wireOf(""), emptyJson);
  });

  it("names each extension element outside a set, in document order", () => {
    assert.deepStrictEqual(
      wireOf('<x:own xmlns:x="urn:program"/><y:b xmlns:y="urn:other"><y:c/></y:b>'),
      jsonWith(
        {},
        {
          ignored: [
            { local: "own", namespace: "urn:program" },
            { local: "b", namespace: "urn:other" },
          ],
        },
      ),
    );
  });

  it("reads breaks from the environment, none where it does not say (IM §5.8.5)", () => {
    const environments = {
      "": null,
      "<environment><breaks>false</breaks></environment>": false,
      "<environment><breaks>true</breaks></environment>": true,
      "<environment><description>A quiet room.</description></environment>": null,
    };

    for (const [children, breaks] of Object.entries(environments)) {
      assert.deepStrictEqual(wireOf(children), jsonWith({}, { breaks }), children);
    }
  });
});

describe("pnpSupportsOf's settings of an active feature", () => {
  it("reads the guide's defaults where a spoken element gives none (IG §5.2.1.4 to §5.2.1.6)", () => {
    assert.deepStrictEqual(
      wireOf(spokenChild),
      spokenWith({ readingType: "computer-read-aloud", typingEcho: "words" }),
    );
  });

  it("reads no spoken preferences where a set activates the spoken support without its element", () => {
    assert.deepStrictEqual(
      wireOf("<activate-at-initialization-set><spoken/></activate-at-initialization-set>"),
      jsonWith({ spoken: activeWith(null) }, {}),
    );
  });

  it("reads braille's defaults, refreshable and grade 2, where the profile gives none (IG §5.2.2)", () => {
    const defaults = {
      brailleType: null,
      deliveryMode: "refreshable",
      grade: 2,
      language: null,
      mathType: null,
    };

    assert.deepStrictEqual(
      wireOf("<activate-at-initialization-set><braille/></activate-at-initialization-set>"),
      jsonWith({ braille: activeWith(defaults) }, {}),
    );
    assert.deepStrictEqual(
      wireOf('<braille xml:lang="fr"/>'),
      jsonWith({ braille: activeWith({ ...defaults, language: "fr" }) }, {}),
    );
  });

  it("reads no settings of an available feature", () => {
    assert.deepStrictEqual(
      wireOf(`${spokenChild}<activate-as-option-set><spoken/></activate-as-option-set>`),
      jsonWith({ spoken: available }, {}),
    );
  });

  it("reads a font size under 4 as a factor and any other as points", () => {
    const sizes = {
      "1.5": { _tag: "factor", value: 1.5 },
      "18": { _tag: "points", value: 18 },
      "3.9999995": { _tag: "factor", value: Math.fround(3.9999995) },
      "4": { _tag: "points", value: 4 },
      NaN: { _tag: "points", value: "NaN" },
    };

    for (const [size, fontSize] of Object.entries(sizes)) {
      assert.deepStrictEqual(
        wireOf(`<text-appearance><font-size>${size}</font-size></text-appearance>`),
        textWith({ fontSize }),
        size,
      );
    }
  });

  it("reads the first zoom amount that is a factor above 0, all content's, then text's, then non-text's", () => {
    const zooms = {
      "all content": { children: '<all-content zoom-amount="3"/>', factor: 3 },
      negative: { children: '<all-content zoom-amount="-1"/>', factor: null },
      "neither a factor": {
        children: '<text zoom-amount="NaN"/><non-text zoom-amount="INF"/>',
        factor: null,
      },
      "no amount": { children: "<text/>", factor: null },
      "no selection": { children: "", factor: null },
      "non-text alone": { children: '<non-text zoom-amount="1.25"/>', factor: 1.25 },
      "text before non-text": {
        children: '<text zoom-amount="1.5"/><non-text zoom-amount="2"/>',
        factor: 1.5,
      },
      "text not a factor": {
        children: '<text zoom-amount="0"/><non-text zoom-amount="2"/>',
        factor: 2,
      },
    };

    for (const [zoom, { children, factor }] of Object.entries(zooms)) {
      assert.deepStrictEqual(
        wireOf(`<magnification>${children}</magnification>`),
        jsonWith({ magnification: activeWith(factor) }, {}),
        zoom,
      );
    }
  });

  it("shows the long description exactly where hide-visually is false", () => {
    const descriptions = {
      "<activate-at-initialization-set><long-description/></activate-at-initialization-set>": false,
      '<long-description hide-visually="false"/>': true,
      '<long-description hide-visually="true"/>': false,
      "<long-description/>": false,
    };

    for (const [children, visible] of Object.entries(descriptions)) {
      assert.deepStrictEqual(
        wireOf(children),
        jsonWith({ "long-description": activeWith({ visible }) }, {}),
        children,
      );
    }
  });
});

describe("pnpSupportsOf's additional testing time, AfA PNP 3.0's AdditionalTestingTime (IM §5.6)", () => {
  it("reads each option of an active feature as its allowance", () => {
    const options = {
      "a multiplier": {
        allowance: { _tag: "time-multiplier", multiplier: 1.5 },
        children: "<time-multiplier>1.5</time-multiplier>",
      },
      "a multiplier of 1": {
        allowance: { _tag: "time-multiplier", multiplier: 1 },
        children: "<time-multiplier>1</time-multiplier>",
      },
      "fixed minutes": {
        allowance: { _tag: "fixed-minutes", minutes: 45 },
        children: "<fixed-minutes> 45 </fixed-minutes>",
      },
      "no minutes": {
        allowance: { _tag: "fixed-minutes", minutes: 0 },
        children: "<fixed-minutes>0</fixed-minutes>",
      },
      unlimited: { allowance: { _tag: "unlimited" }, children: "<unlimited/>" },
      "unlimited, replacing access modes": {
        allowance: { _tag: "unlimited" },
        children: "<replace-access-mode-visual/><replace-access-mode-auditory/><unlimited/>",
      },
    };

    for (const [option, { allowance, children }] of Object.entries(options)) {
      assert.deepStrictEqual(
        wireOf(testingTime(children)),
        jsonWith({ "additional-testing-time": activeWith(allowance) }, {}),
        option,
      );
    }
  });

  it("gives no allowance where the feature is unstated, prohibited, available, or active with no element of its own", () => {
    const listings = {
      "active without an element": {
        children:
          "<activate-at-initialization-set><additional-testing-time/></activate-at-initialization-set>",
        state: activeWith(null),
      },
      available: {
        children: `${testingTime("<unlimited/>")}<activate-as-option-set><additional-testing-time/></activate-as-option-set>`,
        state: available,
      },
      prohibited: {
        children: "<prohibit-set><additional-testing-time/></prohibit-set>",
        state: prohibited,
      },
      unstated: { children: "", state: unstated },
    };

    for (const [listing, { children, state }] of Object.entries(listings)) {
      assert.deepStrictEqual(
        wireOf(children),
        jsonWith({ "additional-testing-time": state }, {}),
        listing,
      );
    }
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

describe("supportsOf", () => {
  it("enables each catalog support whose feature is active, and the preferences of the active features", () => {
    assert.deepStrictEqual(
      supportsOf(readSupports(everyChild.join(""))),
      Schema.decodeUnknownSync(SupportsSchema)({
        braille: Option.some({
          brailleType: Option.some("ueb"),
          deliveryMode: "embossed",
          grade: 1,
          language: Option.some("en-US"),
          mathType: Option.some("nemeth"),
        }),
        catalog: new Set([
          "additional-directions",
          "audio-description",
          "braille",
          "glossary-on-screen",
          "high-contrast",
          "keyboard-directions",
          "keyword-translation",
          "linguistic-guidance",
          "long-description",
          "sign-language",
          "simplified-language-portions",
          "simplified-graphics",
          "spoken",
          "tactile",
          "transcript",
        ]),
        display: {
          invertDisplayPolarity: true,
          keywordEmphasis: true,
          magnification: Option.none(),
        },
        keywordTranslationLanguage: Option.some("es"),
        readAloud: Option.some("computer-read-aloud"),
        signLanguage: Option.some("ase"),
      }),
    );
  });

  it("enables nothing for a profile that asks for nothing, or for a feature available or prohibited", () => {
    assert.deepStrictEqual(supportsOf(readSupports("")), noSupports);
    assert.deepStrictEqual(
      supportsOf(
        readSupports(`${spokenChild}<activate-as-option-set><spoken/></activate-as-option-set>`),
      ),
      noSupports,
    );
    assert.deepStrictEqual(
      supportsOf(readSupports("<prohibit-set><braille/><magnification/></prohibit-set>")),
      noSupports,
    );
  });

  it("reads the spoken support with no element of its own as the screen reader (XSD `SpokenDType`)", () => {
    assert.deepStrictEqual(
      supportsOf(
        readSupports("<activate-at-initialization-set><spoken/></activate-at-initialization-set>"),
      ),
      Schema.decodeUnknownSync(SupportsSchema)({
        ...noSupports,
        catalog: new Set(["spoken"]),
        readAloud: Option.some("screen-reader"),
      }),
    );
  });

  it("gives an active magnification's factor", () => {
    assert.deepStrictEqual(
      supportsOf(readSupports('<magnification><all-content zoom-amount="2"/></magnification>')),
      Schema.decodeUnknownSync(SupportsSchema)({
        ...noSupports,
        display: { ...noSupports.display, magnification: Option.some(2) },
      }),
    );
  });
});

describe("the one JSON form of PnpSupports", () => {
  it("is the gate PNP's agreed wire, field for field", () => {
    assert.deepStrictEqual(wireOf(gatePnp), gateJson);
    assert.deepStrictEqual(Result.getOrThrow(pnpSupportsFromJson(gateJson)), readSupports(gatePnp));
  });

  it("writes a set as its members sorted, an option as its value or null, a state as an object tagged by `_tag`", () => {
    assert.deepStrictEqual(
      wireOf(
        `${spokenChild}<hazard-avoidance>motion-simulation</hazard-avoidance><hazard-avoidance>flashing</hazard-avoidance><item-translation xml:lang="es"/>${testingTime("<time-multiplier>1.5</time-multiplier>")}`,
      ),
      jsonWith(
        {
          "additional-testing-time": activeWith({ _tag: "time-multiplier", multiplier: 1.5 }),
          "item-translation": activeWith("es"),
          spoken: activeWith({
            ...spokenWire,
            readingType: "computer-read-aloud",
            typingEcho: "words",
          }),
        },
        { hazards: ["flashing", "motion-simulation"] },
      ),
    );
  });

  it("accepts the controls the refusals are built from", () => {
    assert.isFalse(refused(gateJson));
    assert.isFalse(refused(spokenWith({})));
    assert.isFalse(refused(jsonWith({ spoken: activeWith(null) }, {})));
    assert.isFalse(refused(textWith({ fontSize: { _tag: "points", value: 18 } })));
    assert.isFalse(refused(textWith({ fontSize: { _tag: "factor", value: 1.5 } })));
    assert.isFalse(
      refused(spokenWith({ pitch: "NaN" })),
      "an xs:float may be NaN, as the reader reads it",
    );
    assert.isFalse(refused(jsonWith({ magnification: activeWith(2) }, {})));
    assert.isFalse(
      refused(jsonWith({}, { ignored: [{ local: "own", namespace: "urn:program" }] })),
    );
  });

  it("reads only the form it writes: an unnamed property, a set unsorted or repeated, an option or a state in any other form", () => {
    const { tactile: _tactile, ...withoutTactile } = emptyFeatures;
    const { breaks: _breaks, ...withoutBreaks } = gateJson;

    assert.isTrue(refused({ ...gateJson, unknown: true }), "a property the form does not name");
    assert.isTrue(
      refused(jsonWith({ tactile: { ...unstated, on: true } }, {})),
      "a property a state does not name",
    );
    assert.isTrue(refused(spokenWith({ rate: 1 })), "a property the settings do not name");
    assert.isTrue(
      refused(jsonWith({ "spell-checker": unstated }, {})),
      "a property that names no feature",
    );
    assert.isTrue(refused({ ...emptyJson, features: withoutTactile }), "a feature left out");
    assert.isTrue(refused(withoutBreaks), "a field left out");
    assert.isTrue(
      refused(jsonWith({}, { hazards: ["flashing", "ext:strobe_light"] })),
      "a set's members unsorted",
    );
    assert.isTrue(refused(jsonWith({}, { hazards: ["flashing", "flashing"] })), "a member twice");
    assert.isTrue(
      refused(spokenWith({ restrictions: ["skip-math-equations", "ext:local_policy"] })),
      "a nested set's members unsorted",
    );
    assert.isTrue(
      refused(jsonWith({}, { breaks: { _tag: "Some", value: true } })),
      "an option in Effect's tagged form",
    );
    assert.isTrue(
      refused(jsonWith({}, { breaks: undefined })),
      "an option neither its value nor null",
    );
    assert.isTrue(refused(jsonWith({ tactile: { _tag: "on" } }, {})), "a state no feature takes");
    assert.isTrue(refused(jsonWith({ tactile: "unstated" }, {})), "a state that is no object");
  });

  it("refuses a state with fields not its own, as no profile reads into", () => {
    assert.isTrue(
      refused(jsonWith({ tactile: { ...active, settings: null } }, {})),
      "settings of a feature that has none",
    );
    assert.isTrue(
      refused(jsonWith({ spoken: { ...available, settings: null } }, {})),
      "settings of an available feature",
    );
    assert.isTrue(
      refused(jsonWith({ spoken: { ...prohibited, settings: null } }, {})),
      "settings of a prohibited feature",
    );
    assert.isTrue(
      refused(jsonWith({ tactile: { ...prohibited, asOption: false } }, {})),
      "a prohibited feature named by a set",
    );
    assert.isTrue(
      refused(jsonWith({ tactile: { _tag: "active" } }, {})),
      "an active feature that does not say whether it is an option too",
    );
    assert.isTrue(
      refused(jsonWith({ spoken: active }, {})),
      "an active feature without its settings",
    );
    assert.isTrue(
      refused(jsonWith({ braille: activeWith(null) }, {})),
      "active braille without its preferences, which always has them",
    );
    assert.isTrue(
      refused(
        jsonWith(
          {
            "input-requirements": activeWith(["full-keyboard-control", "full-mouse-control"]),
          },
          {},
        ),
      ),
      "two input requirements, of which a profile holds one (IM §4.1.6, [0..1])",
    );
  });

  it("refuses a number outside its model type: Volume, xs:integer, binary32, no -0, a zoom factor, a font size's kind", () => {
    assert.isTrue(refused(spokenWith({ volume: 2 })), "a volume above 1.0 (VolumeDType)");
    assert.isTrue(refused(spokenWith({ volume: "Infinity" })), "an infinite volume");
    assert.isTrue(refused(spokenWith({ speechRate: 1.5 })), "a speech rate that is no integer");
    assert.isTrue(refused(spokenWith({ speechRate: 1e300 })), "a speech rate past a safe integer");
    assert.isTrue(refused(spokenWith({ speechRate: "-Infinity" })), "an infinite speech rate");
    assert.isTrue(refused(spokenWith({ pitch: 0.1 })), "a pitch that is no binary32 value");
    assert.isTrue(refused(spokenWith({ pitch: -0 })), "a pitch of -0, which the model holds as 0");

    const magnified = (factor: unknown) => jsonWith({ magnification: activeWith(factor) }, {});

    assert.isTrue(refused(magnified(0.1)), "a magnification that is no binary32 value");
    assert.isTrue(refused(magnified(0)), "a magnification of 0");
    assert.isTrue(refused(magnified(-1)), "a magnification under 0");
    assert.isTrue(refused(magnified("NaN")), "a magnification that is NaN");
    assert.isTrue(refused(magnified("Infinity")), "an infinite magnification");
    assert.isTrue(refused(textWith({ fontSize: { _tag: "points", value: 1 } })), "points under 4");
    assert.isTrue(refused(textWith({ fontSize: { _tag: "factor", value: 4 } })), "a factor of 4");
    assert.isTrue(
      refused(textWith({ fontSize: { _tag: "factor", value: 100 } })),
      "a factor above 4",
    );
    assert.isTrue(refused(textWith({ letterSpacing: 0.1 })), "a spacing that is no binary32 value");

    const allowed = (allowance: unknown) =>
      jsonWith({ "additional-testing-time": activeWith(allowance) }, {});

    assert.isTrue(refused(allowed({ _tag: "fixed-minutes", minutes: -1 })), "minutes taken away");
    assert.isTrue(
      refused(allowed({ _tag: "time-multiplier", multiplier: 0.5 })),
      "a multiplier under 1",
    );
  });

  it("refuses a text outside its model type: a vocabulary's term, a language tag, a hex colour, a name", () => {
    assert.isTrue(
      refused(textWith({ fontFace: { fontNames: ["a\tb"], genericFontFace: "serif" } })),
      "a font name that is no normalizedString",
    );
    assert.isTrue(
      refused(textWith({ fontFace: { fontNames: [], genericFontFace: "sans-serif" } })),
      "a generic font face FontFaceEnum does not spell so",
    );
    assert.isTrue(refused(jsonWith({}, { hazards: ["sound"] })), "a hazard no term names");
    assert.isTrue(
      refused(jsonWith({ "calculator-on-screen": activeWith("abacus") }, {})),
      "a calculator type no term names",
    );
    assert.isTrue(
      refused(jsonWith({ "calculator-on-screen": activeWith("ext:no-hyphen") }, {})),
      "an extension ExtensionStringDType refuses",
    );
    assert.isTrue(
      refused(jsonWith({ "sign-language": activeWith("!!! not bcp47") }, {})),
      "no language tag",
    );
    assert.isTrue(
      refused(jsonWith({ "keyword-translation": activeWith("") }, {})),
      "an empty language",
    );
    assert.isTrue(
      refused(jsonWith({ "line-reader": activeWith("red") }, {})),
      "a highlight colour that is no hex colour",
    );
    assert.isTrue(
      refused(
        jsonWith(
          { "invert-display-polarity": activeWith({ background: "url(x)", foreground: null }) },
          {},
        ),
      ),
      "a background that is no hex colour",
    );
    assert.isTrue(
      refused(jsonWith({}, { ignored: [{ local: "1a", namespace: "urn:x" }] })),
      "an extension whose local name is no NCName",
    );
    assert.isTrue(
      refused(jsonWith({}, { ignored: ["{urn:program}own"] })),
      "an extension named as one text",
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

/**
 * Encode supports, write them as JSON text, parse and decode them, and check that what comes back
 * is the supports and encodes to the same JSON.
 *
 * @param supports The supports.
 * @param label What the supports were read from.
 */
const assertRoundTrip = (supports: PnpSupports, label: string): void => {
  const wire: unknown = JSON.parse(JSON.stringify(pnpSupportsJson(supports)));
  const back = Result.getOrThrow(pnpSupportsFromJson(wire));

  assert.deepStrictEqual(back, supports, label);
  assert.deepStrictEqual(pnpSupportsJson(back), wire, label);
};

/**
 * The name of the element a child of a profile opens with.
 */
const elementName = regex("^<(?<name>[a-z-]+)", "u");

/**
 * The ways a profile can hold a feature's element: assigned alone, also named by
 * `activate-at-initialization-set`, by `activate-as-option-set` or by both, a set alone, or
 * prohibited. A child that is no feature's element has none.
 *
 * @param child The child.
 * @returns The profiles' children.
 */
const dispositions = (child: string): readonly string[] =>
  Option.match(
    Option.flatMap(Option.fromNullishOr(elementName.exec(child)), (match) =>
      Schema.decodeUnknownOption(Feature)(match.groups.name),
    ),
    {
      onNone: () => [],
      onSome: (name) => {
        const atInitialization = `<activate-at-initialization-set><${name}/></activate-at-initialization-set>`;
        const asOption = `<activate-as-option-set><${name}/></activate-as-option-set>`;

        return [
          child,
          `${child}${atInitialization}`,
          `${child}${asOption}`,
          `${child}${atInitialization}${asOption}`,
          atInitialization,
          asOption,
          `<prohibit-set><${name}/></prohibit-set>`,
        ];
      },
    },
  );

describe("encode, JSON text and decode are the identity on every value the reader reads", () => {
  it("for every fixture profile", () => {
    let profiles = 0;

    for (const fixture of fixtures) {
      const read = Effect.runSync(
        Effect.result(readPnpDocument(new TextEncoder().encode(fixture.text))),
      );

      if (Result.isFailure(read) || read.success._tag !== "access-for-all-pnp") {
        continue;
      }

      assertRoundTrip(pnpSupportsOf(read.success.profile), fixture.name);
      profiles += 1;
    }

    assert.isAbove(profiles, 10);
  });

  it("for every feature's element in every way a profile holds it, and for every class at once", () => {
    const held = everyChild.flatMap(dispositions);

    assert.isAbove(held.length, everyChild.length * 4);

    for (const children of held) {
      assertRoundTrip(readSupports(children), children);
    }

    assertRoundTrip(readSupports(everyChild.join("")), "every class");
  });

  it("for the binary32 values at a float's edges, as pitch, spacing, font size and zoom", () => {
    const largest = (2 - 2 ** -23) * 2 ** 127;
    const edges = [2 ** -149, 2 ** -126, Math.fround(0.1), 1, Math.fround(4 - 2 ** -21), 4, largest]
      .flatMap((value) => [floatText(value), floatText(-value)])
      .concat(["0", "-0", "INF", "-INF", "NaN"]);

    for (const edge of edges) {
      assertRoundTrip(
        readSupports(
          `<spoken><reading-type>screen-reader</reading-type><pitch>${edge}</pitch><link-indication>none</link-indication><typing-echo>none</typing-echo></spoken><text-appearance><font-size>${edge}</font-size><letter-spacing>${edge}</letter-spacing></text-appearance><magnification><all-content zoom-amount="${edge}"/></magnification>`,
        ),
        edge,
      );
    }
  });
});
