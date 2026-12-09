/**
 * The 1EdTech Access for All Personal Needs and Preferences (AfA PNP) 3.0 model, as QTI 3.0.1
 * carries it: every class of the QTI 3.0 profile of the information model, each as an Effect
 * Schema whose `Type` is the typed value {@link readPnpDocument} reads and {@link writePnpDocument}
 * writes (`#afa-pnp/read.ts`, `#afa-pnp/write.ts`).
 *
 * The sources, and how this module cites them:
 *
 * - IM: the AfA PNP 3.0 Information Model, IMS Candidate Final v2.0 of 18 January 2021,
 *   https://www.imsglobal.org/accessibility/afav3p0pd/AfA3p0_PNPinfoModel_v2p0pd.html. Its section
 *   and table numbers are cited as `IM §5.17.1`.
 * - XSD: the QTI 3.0 profile of it, `imsqtiv3p0_afa3p0pnp_v1p0.xsd`
 *   (https://purl.imsglobal.org/spec/qti/v3p0/schema/xsd/), namespace {@link pnpNamespace}, cited
 *   by its type names (`SpokenDType`). It is the judge of a document's validity (spec reading
 *   `afa-pnp-profile`).
 * - IG: the QTI 3.0.1 Best Practices and Implementation Guide,
 *   https://www.imsglobal.org/spec/qti/v3p0/impl/, cited as `IG §5.2.4`.
 *
 * The profile drops eight attributes of the IM's AccessForAllPNP class (`access-mode-required`,
 * `adaptation-type-required`, `at-interoperable`, `educational-complexity-of-adaptation`,
 * `language-of-adaptation`, `adaptation-detail-required`, `adaptation-media-required`,
 * `educational-level-of-adaptation`; IM §4.1.1 to §4.1.11), and binds `extensions`
 * (IM §4.1.52), as elements of other namespaces. A profile "must only increase the constraints"
 * (IM §10.2), so those eight have multiplicity 0 here and are no part of this model
 * ({@link profileDroppedAttributes}).
 *
 * A value is the instance as its schema reads it: an element the document omits is `Option.none()`,
 * an XSD element default applies only to an element written empty (`<speech-rate/>` is 180), as XML
 * Schema applies it, and an attribute default applies to an absent attribute (`hide-visually` is
 * true). The guide's defaults for an omitted preference (IG §5.2.1.4 to §5.2.1.6, §5.2.2) are its
 * reader's to apply, as `pnpSupportsOf` (`supports.ts`) does.
 *
 * Every Schema here checks the laws its class carries, so a value one decodes is a value the writer
 * can write and the reader reads back as itself.
 *
 * @module
 */
import { regex } from "arkregex";
import { Option, Schema } from "effect";
import { isNcName } from "@bjornpagen/grizzle-text/regex/xml";
import { isFloatValue } from "#afa-pnp/float.ts";

/**
 * The namespace of every element of the QTI 3.0 profile of AfA PNP 3.0: the XSD's
 * `targetNamespace`.
 */
export const pnpNamespace = "http://www.imsglobal.org/xsd/qti/qtiv3p0/imsafa3p0pnp_v1p0";

/**
 * The eight attributes of the IM's AccessForAllPNP class (IM §4.1.1 to §4.1.11) that the QTI 3.0
 * profile does not declare, so a document holding one in {@link pnpNamespace} is invalid.
 */
export const profileDroppedAttributes = [
  "access-mode-required",
  "adaptation-type-required",
  "at-interoperable",
  "educational-complexity-of-adaptation",
  "language-of-adaptation",
  "adaptation-detail-required",
  "adaptation-media-required",
  "educational-level-of-adaptation",
] as const;

/**
 * The pattern of `ExtensionStringDType`, `(ext:)[a-z|A-Z|.|_]+`, anchored as XML Schema anchors
 * every pattern: `ext:` then one or more ASCII letters, `|`, `.` or `_` (IM §7.2: "The extensions
 * must be strings that start with the sub-string of 'ext:'"). A hyphen or a digit is no part of it.
 */
export const extensionPattern = regex("^ext:[a-z|A-Z._]+$", "u");

/**
 * An extension of an extensible vocabulary (IM §7.2, ExtensionString; XSD
 * `ExtensionStringDType`).
 */
export const ExtensionString = Schema.TemplateLiteral(["ext:", Schema.String]).check(
  Schema.isPattern(extensionPattern),
);

/**
 * An extension of a vocabulary, `ext:` and its name (IM §7.2).
 */
export type ExtensionString = typeof ExtensionString.Type;

/**
 * The pattern of `HexDType`, `(#)([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})`, anchored (IM §7.3, Hex: "A
 * data-type that constrains the value to a hex number").
 */
export const hexPattern = regex("^#(?:[A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$", "u");

/**
 * A colour as a hex number, `#` and three or six hex digits (IM §7.3; XSD `HexDType`).
 */
export const Hex = Schema.String.check(Schema.isPattern(hexPattern));

/**
 * The pattern of XML Schema's `language`, the type of `xml:lang` beside the empty string
 * (`xml.xsd`; XML Schema 1.0 Part 2 §3.3.3).
 */
export const languagePattern = regex("^[a-zA-Z]{1,8}(?:-[a-zA-Z0-9]{1,8})*$", "u");

/**
 * A language tag, the value of an `xml:lang` that names a language (IM §5.12.1, LanguageMode's
 * `language`, "Identification of the language", per RFC 3066; spec reading `afa-pnp-language`).
 */
export const Language = Schema.String.check(Schema.isPattern(languagePattern));

/**
 * Whether every character of a text is one XML 1.0 can carry (production [2], `Char`): tab, line
 * feed, carriage return, U+0020 to U+D7FF, U+E000 to U+FFFD and U+10000 up; a lone surrogate is
 * none.
 *
 * @param text The text.
 * @returns Whether it is.
 */
export const isXmlCharacters = (text: string): boolean => {
  for (const character of text) {
    const code = character.codePointAt(0) ?? 0;
    const legal =
      code === 0x9 ||
      code === 0xa ||
      code === 0xd ||
      (code >= 0x20 && code <= 0xd7ff) ||
      (code >= 0xe000 && code <= 0xfffd) ||
      code >= 0x10000;

    if (!legal) {
      return false;
    }
  }

  return true;
};

/**
 * The check that a text holds only characters XML can carry, so the writer can write it.
 */
const xmlCharacters = Schema.makeFilter((text: string) =>
  isXmlCharacters(text)
    ? undefined
    : "the text holds a character XML cannot carry (a control character other than tab, line feed and carriage return, U+FFFE, U+FFFF or a lone surrogate); remove it",
);

/**
 * A text XML can carry.
 */
export const XmlText = Schema.String.check(xmlCharacters);

/**
 * An XML name without a colon, as Namespaces in XML 1.0 production [4] writes a local name.
 */
export const LocalName = Schema.String.check(
  Schema.makeFilter((name: string) =>
    isNcName(name)
      ? undefined
      : "a local name is an NCName: a letter or _ first, then no space or colon",
  ),
);

/**
 * A normalized string, XML Schema's `normalizedString`: no tab, line feed or carriage return
 * (XML Schema 1.0 Part 2 §3.3.1), the type of a person's id, an appointment id, a font name and the
 * environment's descriptions.
 */
export const NormalizedString = Schema.String.check(
  Schema.isPattern(regex("^[^\\t\\n\\r]*$", "u")),
).check(xmlCharacters);

/**
 * An `xs:integer` within the integers a JavaScript number holds exactly, the stated limit of spec
 * reading `afa-pnp-safe-integer`.
 */
export const SafeInteger = Schema.Number.check(
  Schema.makeFilter((value: number) =>
    Number.isSafeInteger(value)
      ? undefined
      : "an integer here must lie within ±(2^53 − 1), the integers a JavaScript number holds exactly",
  ),
);

/**
 * An `xs:float`: a binary32 value, the infinities and NaN among them (XML Schema 1.1 Part 2
 * §3.3.4; `#afa-pnp/float.ts`), held as the JavaScript number equal to it.
 */
export const XsdFloat = Schema.Number.check(
  Schema.makeFilter((value: number) =>
    isFloatValue(value) && !Object.is(value, -0)
      ? undefined
      : "an xs:float here is a binary32 value (Math.fround leaves it as it is), and 0 rather than -0",
  ),
);

/**
 * The access modes whose operation a support replaces, one per `replace-access-mode-*` child of
 * ReplacesAccessMode, in the IM's order (IM §5.16.1 to §5.16.10, the AccessModeEnum terms of IM
 * §9.1).
 */
export const accessModes = [
  "auditory",
  "color",
  "item-size",
  "olfactory",
  "orientation",
  "position",
  "tactile",
  "text-on-image",
  "textual",
  "visual",
] as const;

/**
 * An access mode a support replaces (IM §5.16).
 */
export const AccessMode = Schema.Literals(accessModes);

/**
 * An access mode a support replaces (IM §5.16, §9.1).
 */
export type AccessMode = typeof AccessMode.Type;

/**
 * The access modes of a ReplacesAccessMode, each once, in {@link accessModes}' order: "The
 * presence of a child attribute means that the parent preference is to be applied to that
 * attribute" (IM §5.16), and each child is [0..1].
 */
export const ReplacesAccessModes = Schema.Array(AccessMode).check(
  Schema.makeFilter((modes: readonly AccessMode[]) =>
    modes.every(
      (mode, at) =>
        at === 0 || accessModes.indexOf(modes[at - 1] ?? mode) < accessModes.indexOf(mode),
    )
      ? undefined
      : "list each access mode once, in the information model's order",
  ),
);

/**
 * The fields every class derived from ReplacesAccessMode holds (IM §5.16; XSD
 * `ReplacesAccessModeDType`, the base of every extension that names it).
 */
const replacing = { replacesAccessModes: ReplacesAccessModes } as const;

/**
 * ReplacesAccessMode (IM §5.16): a support that may name the access modes it replaces, and holds
 * nothing else. The type of `linguistic-guidance`, `keyword-emphasis`,
 * `simplified-language-portions`, `simplified-graphics`, `encouragement`, `tactile`,
 * `answer-masking`, `keyboard-directions`, `additional-directions`, `captions`, `transcript`,
 * `alternative-text`, `audio-description`, `high-contrast` and `layout-single-column` (IM §4.1.12
 * to §4.1.37).
 */
export const ReplacesAccessMode = Schema.Struct(replacing);

/**
 * A support that holds only the access modes it replaces (IM §5.16).
 */
export type ReplacesAccessMode = typeof ReplacesAccessMode.Type;

/**
 * LanguageMode (IM §5.12; XSD `LanguageModeDType`): a support for one language, its `xml:lang`
 * [1] (IM §5.12.1). The type of `language-of-interface`, `keyword-translation`, `item-translation`
 * and `sign-language` (IM §4.1.8, §4.1.14, §4.1.17, §4.1.18).
 */
export const LanguageMode = Schema.Struct({ ...replacing, language: Language });

/**
 * A support for one language (IM §5.12).
 */
export type LanguageMode = typeof LanguageMode.Type;

/**
 * The HazardVocabulary terms of the QTI 3.0 profile (IM §9.12): the XSD's `hazard-avoidance`
 * enumeration, in its order, but the two its header says the profile prohibits
 * ({@link profileProhibitedHazards}); IG Appendix A lists these two alone.
 */
export const hazards = ["flashing", "motion-simulation"] as const;

/**
 * The HazardVocabulary terms the QTI 3.0 profile prohibits, by the XSD's header: 'The
 * "HazardValue" class/complexType has been modified by:- The "sound" attribute has been prohibited;
 * The "olfactory-hazard" attribute has been prohibited' (spec reading `afa-pnp-profile`). Its
 * enumeration keeps them, so libxml2 validates them; the reader refuses them under
 * `profile-prohibited`.
 */
export const profileProhibitedHazards = ["sound", "olfactory-hazard"] as const;

/**
 * A hazard to avoid: a term of HazardVocabulary, or an extension (IM §4.1.5, HazardValue §8.9).
 */
export const HazardValue = Schema.Union([Schema.Literals(hazards), ExtensionString]);

/**
 * A hazard to avoid (IM §4.1.5, §8.9).
 */
export type HazardValue = typeof HazardValue.Type;

/**
 * The ControlFlexibility vocabulary's terms (IM §9.7; XSD's `input-requirements` enumeration).
 */
export const controlFlexibilities = ["full-keyboard-control", "full-mouse-control"] as const;

/**
 * The single input system sufficient to control a resource: a ControlFlexibility term or an
 * extension (IM §4.1.6, ControlFlexibilityValue §8.7).
 */
export const ControlFlexibilityValue = Schema.Union([
  Schema.Literals(controlFlexibilities),
  ExtensionString,
]);

/**
 * A single sufficient input system (IM §4.1.6, §8.7).
 */
export type ControlFlexibilityValue = typeof ControlFlexibilityValue.Type;

/**
 * The additional testing time, exactly one of three (IM §5.6, "Only one of the available options
 * can be selected"; XSD `AdditionalTestingTimeDType`'s choice):
 *
 * - `time-multiplier` (IM §5.6.1, Float): "the additional testing time as a multiplier of the set
 *   time", 1.5 giving 90 minutes for 60 (IG §5.2.4);
 * - `fixed-minutes` (IM §5.6.2, Integer): "an additional number of minutes";
 * - `unlimited` (IM §5.6.3, Empty): "an unlimited time".
 *
 * A multiplier is a finite number of at least 1 and a number of minutes at least 0, since either is
 * time "allowed additional" to the set time (IM §4.1.20; spec reading `afa-pnp-additional-time`).
 */
export const TestingTimeAllowance = Schema.Union([
  Schema.TaggedStruct("time-multiplier", {
    multiplier: XsdFloat.check(Schema.isFinite(), Schema.isGreaterThanOrEqualTo(1)),
  }),
  Schema.TaggedStruct("fixed-minutes", {
    minutes: SafeInteger.check(Schema.isGreaterThanOrEqualTo(0)),
  }),
  Schema.TaggedStruct("unlimited", {}),
]);

/**
 * One of the three additional testing time options (IM §5.6.1 to §5.6.3).
 */
export type TestingTimeAllowance = typeof TestingTimeAllowance.Type;

/**
 * AdditionalTestingTime (IM §5.6; XSD `AdditionalTestingTimeDType`, an extension of
 * `ReplacesAccessModeDType`): "If a test has a time limit, the user will be allowed additional
 * time to complete the test" (IM §4.1.20).
 */
export const AdditionalTestingTime = Schema.Struct({
  ...replacing,
  allowance: TestingTimeAllowance,
});

/**
 * The additional testing time a candidate is allowed (IM §5.6).
 */
export type AdditionalTestingTime = typeof AdditionalTestingTime.Type;

/**
 * LineReader (IM §5.13): the highlight colour of the line reader, [0..1] (IM §5.13.1).
 */
export const LineReader = Schema.Struct({ ...replacing, highlightColor: Schema.Option(Hex) });

/**
 * The line reader's preferences (IM §5.13).
 */
export type LineReader = typeof LineReader.Type;

/**
 * InvertDisplayPolarity (IM §5.11): the new foreground and background colours, each [0..1]
 * (IM §5.11.1, §5.11.2).
 */
export const InvertDisplayPolarity = Schema.Struct({
  ...replacing,
  background: Schema.Option(Hex),
  foreground: Schema.Option(Hex),
});

/**
 * The inverted display polarity's colours (IM §5.11).
 */
export type InvertDisplayPolarity = typeof InvertDisplayPolarity.Type;

/**
 * ZoomAmount (IM §7.6): the zoom amount, a float, [0..1] (IM §7.6.1).
 */
export const ZoomAmount = Schema.Struct({ zoomAmount: Schema.Option(XsdFloat) });

/**
 * A magnification and its optional zoom amount (IM §7.6).
 */
export type ZoomAmount = typeof ZoomAmount.Type;

/**
 * The magnification a Magnification selects (IM §5.15, a Selection; XSD `MagnificationDType`'s
 * choice): `all-content` (IM §5.15.1), or the SelectMagnification of `text` and `non-text`, in
 * that order, at least one of them (IM §5.15.2, §6.1). A `magnification` that selects neither is
 * `Option.none()` in {@link Magnification.zoom}.
 */
export const MagnificationZoom = Schema.Union([
  Schema.TaggedStruct("all-content", { allContent: ZoomAmount }),
  Schema.TaggedStruct("select-magnification", {
    nonText: Schema.Option(ZoomAmount),
    text: Schema.Option(ZoomAmount),
  }).check(
    Schema.makeFilter(
      (select: {
        readonly nonText: Option.Option<ZoomAmount>;
        readonly text: Option.Option<ZoomAmount>;
      }) =>
        Option.isSome(select.text) || Option.isSome(select.nonText)
          ? undefined
          : "a select magnification names text, non-text or both; with neither, the magnification selects nothing",
    ),
  ),
]);

/**
 * What a magnification selects (IM §5.15, §6.1).
 */
export type MagnificationZoom = typeof MagnificationZoom.Type;

/**
 * Magnification (IM §5.15): "the use of the magnification settings for the user" (IM §4.1.23).
 */
export const Magnification = Schema.Struct({
  ...replacing,
  zoom: Schema.Option(MagnificationZoom),
});

/**
 * The magnification preferences (IM §5.15).
 */
export type Magnification = typeof Magnification.Type;

/**
 * The ReadingTypeEnum terms (IM §9.15), in the XSD's order; `screen-reader` is the default of an
 * empty `reading-type` (XSD `SpokenDType`).
 */
export const readingTypes = ["screen-reader", "computer-read-aloud"] as const;

/**
 * The RestrictionTypeEnum terms (IM §9.16), in the XSD's order; `unrestricted` is the default of
 * an empty `restriction-type`.
 */
export const restrictionTypes = [
  "unrestricted",
  "word-by-word",
  "directions-only",
  "skip-math-equations",
  "skip-chemistry-equations",
] as const;

/**
 * A restriction on what is read: a RestrictionTypeEnum term or an extension (IM §5.17.2,
 * RestrictionType §8.11).
 */
export const RestrictionType = Schema.Union([Schema.Literals(restrictionTypes), ExtensionString]);

/**
 * A restriction on what is read (IM §5.17.2, §8.11).
 */
export type RestrictionType = typeof RestrictionType.Type;

/**
 * The LinkIndicationEnum terms (IM §9.13), in the XSD's order.
 */
export const linkIndications = ["speak-link", "different-voice", "sound-effect", "none"] as const;

/**
 * The TypingEchoEnum terms (IM §9.17), in the XSD's order.
 */
export const typingEchoes = ["characters", "words", "characters-and-words", "none"] as const;

/**
 * Volume (IM §7.5; XSD `VolumeDType`): a float at most 1.0, its value a binary32, so the literal
 * 1.00000001 is 1.0.
 */
export const Volume = XsdFloat.check(
  Schema.makeFilter((value: number) => (value <= 1 ? undefined : "a volume is at most 1.0")),
);

/**
 * Spoken (IM §5.17; XSD `SpokenDType`): "the ways in which information is 'spoken'". Its
 * `reading-type`, `link-indication` and `typing-echo` are each [1] (IM §5.17.1, §5.17.6, §5.17.7;
 * spec reading `afa-pnp-multiplicity`); `restriction-type` is [0..unbounded] (IM §5.17.2), in
 * document order; `speech-rate` (Integer), `pitch` (Float) and `volume` (Volume) are each [0..1]
 * (IM §5.17.3 to §5.17.5).
 */
export const Spoken = Schema.Struct({
  ...replacing,
  linkIndication: Schema.Literals(linkIndications),
  pitch: Schema.Option(XsdFloat),
  readingType: Schema.Literals(readingTypes),
  restrictionTypes: Schema.Array(RestrictionType),
  speechRate: Schema.Option(SafeInteger),
  typingEcho: Schema.Literals(typingEchoes),
  volume: Schema.Option(Volume),
});

/**
 * The spoken support's preferences (IM §5.17).
 */
export type Spoken = typeof Spoken.Type;

/**
 * The DeliveryModeEnum terms (IM §9.8), in the XSD's order; `refreshable` is the default of an
 * empty `delivery-mode`.
 */
export const deliveryModes = ["refreshable", "embossed"] as const;

/**
 * The GradeEnum terms (IM §9.11); 2 is the default of an empty `grade`.
 */
export const grades = [1, 2, 3] as const;

/**
 * The BrailleTypeEnum terms (IM §9.5).
 */
export const brailleTypes = ["ebae", "ueb"] as const;

/**
 * The MathTypeEnum terms (IM §9.14).
 */
export const mathTypes = ["nemeth", "ueb"] as const;

/**
 * Braille (IM §5.7; XSD `BrailleDType`): its `xml:lang` [0..1] (IM §5.7.1), and its delivery
 * mode, grade, braille type and math type, each [0..1] (IM §5.7.2 to §5.7.5); a braille or math
 * type is a term or an extension (IM §8.5, §8.10).
 */
export const Braille = Schema.Struct({
  ...replacing,
  brailleType: Schema.Option(Schema.Union([Schema.Literals(brailleTypes), ExtensionString])),
  deliveryMode: Schema.Option(Schema.Literals(deliveryModes)),
  grade: Schema.Option(Schema.Literals(grades)),
  language: Schema.Option(Language),
  mathType: Schema.Option(Schema.Union([Schema.Literals(mathTypes), ExtensionString])),
});

/**
 * The braille preferences (IM §5.7).
 */
export type Braille = typeof Braille.Type;

/**
 * LongDescription (IM §5.14): whether the long description is hidden from view by default
 * (IM §5.14.1), the XSD's default true where the attribute is absent.
 */
export const LongDescription = Schema.Struct({ ...replacing, hideVisually: Schema.Boolean });

/**
 * The long description preferences (IM §5.14).
 */
export type LongDescription = typeof LongDescription.Type;

/**
 * Environment (IM §5.8): human-readable descriptions of the environment, medical support,
 * software and hardware, and whether the candidate may take breaks, each [0..1] (IM §5.8.1 to
 * §5.8.5).
 */
export const Environment = Schema.Struct({
  ...replacing,
  breaks: Schema.Option(Schema.Boolean),
  description: Schema.Option(NormalizedString),
  hardware: Schema.Option(NormalizedString),
  medical: Schema.Option(NormalizedString),
  software: Schema.Option(NormalizedString),
});

/**
 * The environment preferences (IM §5.8).
 */
export type Environment = typeof Environment.Type;

/**
 * The FontFaceEnum terms (IM §9.10), in the XSD's order, `sans serif` with its space.
 */
export const genericFontFaces = [
  "serif",
  "sans serif",
  "monospaced",
  "cursive",
  "fantasy",
] as const;

/**
 * FontFace (IM §5.10): the font names, [0..unbounded] in document order (IM §5.10.1), and the
 * generic font face, [1] (IM §5.10.2; spec reading `afa-pnp-multiplicity` reads the IM's [1]
 * over the XSD's repeating choice).
 */
export const FontFace = Schema.Struct({
  fontNames: Schema.Array(NormalizedString),
  genericFontFace: Schema.Literals(genericFontFaces),
});

/**
 * The font face preferences (IM §5.10).
 */
export type FontFace = typeof FontFace.Type;

/**
 * TextAppearance (IM §5.18): each child [0..1] (IM §5.18.1 to §5.18.10). `uniform-font-sizing`
 * and `word-wrapping` are Empty: present or not.
 */
export const TextAppearance = Schema.Struct({
  ...replacing,
  backgroundColor: Schema.Option(Hex),
  fontColor: Schema.Option(Hex),
  fontFace: Schema.Option(FontFace),
  fontSize: Schema.Option(XsdFloat),
  letterSpacing: Schema.Option(XsdFloat),
  lineHeight: Schema.Option(XsdFloat),
  lineSpacing: Schema.Option(XsdFloat),
  uniformFontSizing: Schema.Boolean,
  wordSpacing: Schema.Option(XsdFloat),
  wordWrapping: Schema.Boolean,
});

/**
 * The text appearance preferences (IM §5.18).
 */
export type TextAppearance = typeof TextAppearance.Type;

/**
 * The CalculatorTypeEnum terms (IM §9.6), in the XSD's order: the `calculator-type` values of
 * `calculator-on-screen`, which a PNP may extend with `ext:`, and the closed enumeration of a QTI
 * companion calculator's `qti-calculator-type` (CalculatorDType).
 */
export const calculatorTypes = ["basic", "standard", "scientific", "graphing"] as const;

/**
 * A calculator type, one of {@link calculatorTypes}.
 */
export type CalculatorType = (typeof calculatorTypes)[number];

/**
 * Calculator (IM §7.1): the calculator type, a term or an extension, [0..1] (IM §7.1.1).
 */
export const Calculator = Schema.Struct({
  calculatorType: Schema.Option(Schema.Union([Schema.Literals(calculatorTypes), ExtensionString])),
});

/**
 * The on-screen calculator's preferences (IM §7.1).
 */
export type Calculator = typeof Calculator.Type;

/**
 * The features a FeatureSet may name, in the IM's order (IM §5.9.1 to §5.9.38; XSD
 * `FeatureSetDType`). `hazard-avoidance` and `environment` are no feature of a set.
 */
export const features = [
  "linguistic-guidance",
  "keyword-emphasis",
  "keyword-translation",
  "simplified-language-portions",
  "simplified-graphics",
  "item-translation",
  "sign-language",
  "encouragement",
  "additional-testing-time",
  "line-reader",
  "invert-display-polarity",
  "magnification",
  "spoken",
  "tactile",
  "braille",
  "answer-masking",
  "keyboard-directions",
  "additional-directions",
  "long-description",
  "captions",
  "transcript",
  "alternative-text",
  "audio-description",
  "high-contrast",
  "input-requirements",
  "language-of-interface",
  "layout-single-column",
  "text-appearance",
  "calculator-on-screen",
  "dictionary-on-screen",
  "glossary-on-screen",
  "thesaurus-on-screen",
  "homophone-checker-on-screen",
  "note-taking-on-screen",
  "visual-organizer-on-screen",
  "outliner-on-screen",
  "peer-interaction-on-screen",
  "spell-checker-on-screen",
] as const;

/**
 * A feature a set names.
 */
export const Feature = Schema.Literals(features);

/**
 * A feature a set names (IM §5.9).
 */
export type Feature = typeof Feature.Type;

/**
 * The on-screen tools whose element is Empty (IM §4.1.40 to §4.1.48), in the IM's order.
 */
export const emptyTools = [
  "dictionary-on-screen",
  "glossary-on-screen",
  "thesaurus-on-screen",
  "homophone-checker-on-screen",
  "note-taking-on-screen",
  "visual-organizer-on-screen",
  "outliner-on-screen",
  "peer-interaction-on-screen",
  "spell-checker-on-screen",
] as const;

/**
 * An on-screen tool whose element is Empty (IM §4.1.40 to §4.1.48).
 */
export type EmptyTool = (typeof emptyTools)[number];

/**
 * The ReplacesAccessMode supports of an AccessForAllPNP, in the IM's order (IM §4.1.12 to
 * §4.1.37).
 */
export const replacingSupports = [
  "linguistic-guidance",
  "keyword-emphasis",
  "simplified-language-portions",
  "simplified-graphics",
  "encouragement",
  "tactile",
  "answer-masking",
  "keyboard-directions",
  "additional-directions",
  "captions",
  "transcript",
  "alternative-text",
  "audio-description",
  "high-contrast",
  "layout-single-column",
] as const;

/**
 * A ReplacesAccessMode support of an AccessForAllPNP (IM §4.1.12 to §4.1.37).
 */
export type ReplacingSupport = (typeof replacingSupports)[number];

/**
 * The LanguageMode supports of an AccessForAllPNP that are [0..1], in the IM's order (IM §4.1.14,
 * §4.1.17, §4.1.18); `language-of-interface` is [0..unbounded] (IM §4.1.8).
 */
export const languageSupports = [
  "keyword-translation",
  "item-translation",
  "sign-language",
] as const;

/**
 * A [0..1] LanguageMode support (IM §4.1.14, §4.1.17, §4.1.18).
 */
export type LanguageSupport = (typeof languageSupports)[number];

/**
 * An attribute of an element of another namespace, as written: its namespace (empty for none),
 * its local name and its value.
 */
export const ForeignAttribute = Schema.Struct({
  local: LocalName,
  namespace: XmlText,
  value: XmlText,
}).check(
  Schema.makeFilter((attribute: { readonly local: string; readonly namespace: string }) =>
    attribute.namespace !== "http://www.w3.org/2000/xmlns/" &&
    !(attribute.namespace === "" && attribute.local === "xmlns")
      ? undefined
      : "a namespace declaration is no attribute of the element; the writer declares namespaces itself",
  ),
);

/**
 * An attribute of an extension element (IM §4.1.52).
 */
export type ForeignAttribute = typeof ForeignAttribute.Type;

/**
 * An element of a namespace that is neither {@link pnpNamespace} nor none: an extension
 * (IM §4.1.52 and §5.9.39, `extensions`, "a placeholder ... for the inclusion that extend the
 * parent class"; XSD `grpStrict.any`, `##other`), with its attributes, its element children and its
 * text, in order. Its content is its own schema's, which this model does not read.
 */
export interface ForeignElement {
  readonly attributes: readonly ForeignAttribute[];
  readonly children: readonly ForeignChild[];
  readonly local: string;
  readonly namespace: string;
}

/**
 * A child of an extension element: an element, or a run of text.
 */
export type ForeignChild = ForeignElement | { readonly _tag: "text"; readonly text: string };

/**
 * The Schema of {@link ForeignElement}. Its own namespace is never {@link pnpNamespace} or none;
 * its descendants' may be any.
 */
export const ForeignElement: Schema.Codec<ForeignElement> = Schema.Struct({
  attributes: Schema.Array(ForeignAttribute).check(
    Schema.makeFilter((attributes: readonly ForeignAttribute[]) =>
      new Set(attributes.map((attribute) => JSON.stringify([attribute.namespace, attribute.local])))
        .size === attributes.length
        ? undefined
        : "an element names each attribute once (XML 1.0, Well-formedness constraint: Unique Att Spec)",
    ),
  ),
  children: Schema.Array(
    Schema.Union([
      Schema.suspend(() => ForeignElement),
      Schema.TaggedStruct("text", { text: XmlText.check(Schema.isNonEmpty()) }),
    ]),
  ).check(
    Schema.makeFilter((children: readonly ForeignChild[]) =>
      children.every(
        (child, at) => !("_tag" in child) || at === 0 || !("_tag" in (children[at - 1] ?? child)),
      )
        ? undefined
        : "a run of text is one child, never two side by side",
    ),
  ),
  local: LocalName,
  namespace: XmlText.check(
    Schema.makeFilter((namespace: string) =>
      namespace === "http://www.w3.org/2000/xmlns/"
        ? "no element is in the namespace of namespace declarations (Namespaces in XML 1.0 §3)"
        : undefined,
    ),
  ),
});

/**
 * An extension: an element of another namespace than {@link pnpNamespace}, never of none.
 */
export const Extension = ForeignElement.check(
  Schema.makeFilter((element: ForeignElement) =>
    element.namespace !== "" && element.namespace !== pnpNamespace
      ? undefined
      : "an extension is an element of a namespace other than the PNP's, never of no namespace",
  ),
);

/**
 * FeatureSet (IM §5.9; XSD `FeatureSetDType`): the features it names, each once ([0..1] each,
 * IM §5.9.1 to §5.9.38), in {@link features}' order, and its extensions (IM §5.9.39).
 */
export const FeatureSet = Schema.Struct({
  extensions: Schema.Array(Extension),
  features: Schema.Array(Feature).check(
    Schema.makeFilter((named: readonly Feature[]) =>
      named.every(
        (feature, at) =>
          at === 0 || features.indexOf(named[at - 1] ?? feature) < features.indexOf(feature),
      )
        ? undefined
        : "name each feature once, in the information model's order",
    ),
  ),
});

/**
 * A set of features (IM §5.9).
 */
export type FeatureSet = typeof FeatureSet.Type;

/**
 * The fields of an {@link AccessForAllPnp}, before its sets' law is checked.
 */
const accessForAllPnpFields = {
  activateAsOptionSet: Schema.Option(FeatureSet),
  activateAtInitializationSet: Schema.Option(FeatureSet),
  additionalTestingTime: Schema.Option(AdditionalTestingTime),
  braille: Schema.Option(Braille),
  calculatorOnScreen: Schema.Option(Calculator),
  environment: Schema.Option(Environment),
  extensions: Schema.Array(Extension),
  hazardAvoidance: Schema.Array(HazardValue),
  inputRequirements: Schema.Option(ControlFlexibilityValue),
  invertDisplayPolarity: Schema.Option(InvertDisplayPolarity),
  languageOfInterface: Schema.Array(LanguageMode),
  languages: Schema.Struct({
    "item-translation": Schema.Option(LanguageMode),
    "keyword-translation": Schema.Option(LanguageMode),
    "sign-language": Schema.Option(LanguageMode),
  }),
  lineReader: Schema.Option(LineReader),
  longDescription: Schema.Option(LongDescription),
  magnification: Schema.Option(Magnification),
  prohibitSet: Schema.Option(FeatureSet),
  replacing: Schema.Struct({
    "additional-directions": Schema.Option(ReplacesAccessMode),
    "alternative-text": Schema.Option(ReplacesAccessMode),
    "answer-masking": Schema.Option(ReplacesAccessMode),
    "audio-description": Schema.Option(ReplacesAccessMode),
    captions: Schema.Option(ReplacesAccessMode),
    encouragement: Schema.Option(ReplacesAccessMode),
    "high-contrast": Schema.Option(ReplacesAccessMode),
    "keyboard-directions": Schema.Option(ReplacesAccessMode),
    "keyword-emphasis": Schema.Option(ReplacesAccessMode),
    "layout-single-column": Schema.Option(ReplacesAccessMode),
    "linguistic-guidance": Schema.Option(ReplacesAccessMode),
    "simplified-graphics": Schema.Option(ReplacesAccessMode),
    "simplified-language-portions": Schema.Option(ReplacesAccessMode),
    tactile: Schema.Option(ReplacesAccessMode),
    transcript: Schema.Option(ReplacesAccessMode),
  }),
  spoken: Schema.Option(Spoken),
  textAppearance: Schema.Option(TextAppearance),
  tools: Schema.Struct({
    "dictionary-on-screen": Schema.Boolean,
    "glossary-on-screen": Schema.Boolean,
    "homophone-checker-on-screen": Schema.Boolean,
    "note-taking-on-screen": Schema.Boolean,
    "outliner-on-screen": Schema.Boolean,
    "peer-interaction-on-screen": Schema.Boolean,
    "spell-checker-on-screen": Schema.Boolean,
    "thesaurus-on-screen": Schema.Boolean,
    "visual-organizer-on-screen": Schema.Boolean,
  }),
} as const;

/**
 * The profile's value before its sets' law is checked.
 */
type AccessForAllPnpShape = Schema.Struct<typeof accessForAllPnpFields>["Type"];

/**
 * Decide whether a profile assigns a feature: whether it holds the feature's element
 * (IG §5.3.3's "included in the PNP as assigned to the candidate").
 *
 * @param pnp The profile.
 * @param feature The feature.
 * @returns Whether it holds the feature's element.
 */
export const assigns = (pnp: AccessForAllPnpShape, feature: Feature): boolean => {
  switch (feature) {
    case "additional-testing-time": {
      return Option.isSome(pnp.additionalTestingTime);
    }
    case "braille": {
      return Option.isSome(pnp.braille);
    }
    case "calculator-on-screen": {
      return Option.isSome(pnp.calculatorOnScreen);
    }
    case "input-requirements": {
      return Option.isSome(pnp.inputRequirements);
    }
    case "invert-display-polarity": {
      return Option.isSome(pnp.invertDisplayPolarity);
    }
    case "language-of-interface": {
      return pnp.languageOfInterface.length > 0;
    }
    case "line-reader": {
      return Option.isSome(pnp.lineReader);
    }
    case "long-description": {
      return Option.isSome(pnp.longDescription);
    }
    case "magnification": {
      return Option.isSome(pnp.magnification);
    }
    case "spoken": {
      return Option.isSome(pnp.spoken);
    }
    case "text-appearance": {
      return Option.isSome(pnp.textAppearance);
    }
    case "item-translation":
    case "keyword-translation":
    case "sign-language": {
      return Option.isSome(pnp.languages[feature]);
    }
    case "dictionary-on-screen":
    case "glossary-on-screen":
    case "homophone-checker-on-screen":
    case "note-taking-on-screen":
    case "outliner-on-screen":
    case "peer-interaction-on-screen":
    case "spell-checker-on-screen":
    case "thesaurus-on-screen":
    case "visual-organizer-on-screen": {
      return pnp.tools[feature];
    }
    case "additional-directions":
    case "alternative-text":
    case "answer-masking":
    case "audio-description":
    case "captions":
    case "encouragement":
    case "high-contrast":
    case "keyboard-directions":
    case "keyword-emphasis":
    case "layout-single-column":
    case "linguistic-guidance":
    case "simplified-graphics":
    case "simplified-language-portions":
    case "tactile":
    case "transcript": {
      return Option.isSome(pnp.replacing[feature]);
    }
  }
};

/**
 * The features a set names, none for an absent set.
 *
 * @param set The set.
 * @returns Its features.
 */
const namedBy = (set: AccessForAllPnpShape["prohibitSet"]): readonly Feature[] =>
  Option.match(set, { onNone: () => [], onSome: (held) => held.features });

/**
 * Find the first prohibited feature a profile also assigns or names in another set: IG §5.3.3,
 * "For the prohibit-set, the support SHOULD NOT be included in the PNP as assigned to the
 * candidate. The only listing of the support MUST be in the prohibit-set."
 *
 * @param pnp The profile.
 * @returns The feature and where else it is listed, none when every prohibited feature is listed
 *   only in `prohibit-set`.
 */
export const prohibitedElsewhere = (
  pnp: AccessForAllPnpShape,
):
  | {
      readonly feature: Feature;
      readonly where: "assigned" | "activate-as-option-set" | "activate-at-initialization-set";
    }
  | undefined => {
  for (const feature of namedBy(pnp.prohibitSet)) {
    if (assigns(pnp, feature)) {
      return { feature, where: "assigned" };
    }

    if (namedBy(pnp.activateAtInitializationSet).includes(feature)) {
      return { feature, where: "activate-at-initialization-set" };
    }

    if (namedBy(pnp.activateAsOptionSet).includes(feature)) {
      return { feature, where: "activate-as-option-set" };
    }
  }

  return undefined;
};

/**
 * AccessForAllPNP (IM §4.1; XSD `AccessForAllPNPDType`), the profile: "A collection of
 * information that states how a user prefers digital learning resources to be supplied". Its
 * fields, each an attribute of IM §4.1 the profile declares:
 *
 * - `hazardAvoidance` (IM §4.1.5, [0..unbounded], in document order) and `inputRequirements` (IM
 *   §4.1.6, [0..1]);
 * - `languageOfInterface` (IM §4.1.8, [0..unbounded]) and `languages`, the [0..1] LanguageMode
 *   supports by name (IM §4.1.14, §4.1.17, §4.1.18);
 * - `replacing`, the [0..1] ReplacesAccessMode supports by name (IM §4.1.12 to §4.1.37);
 * - `additionalTestingTime` (§4.1.20), `lineReader` (§4.1.21), `invertDisplayPolarity` (§4.1.22),
 *   `magnification` (§4.1.23), `spoken` (§4.1.24), `braille` (§4.1.26), `longDescription`
 *   (§4.1.30), `environment` (§4.1.32), `textAppearance` (§4.1.38) and `calculatorOnScreen`
 *   (§4.1.39), each [0..1];
 * - `tools`, whether each Empty on-screen tool is present (IM §4.1.40 to §4.1.48);
 * - The three sets, each [0..1]: `activateAtInitializationSet`, the features that "MUST be activated
 *   during initalization" (IM §4.1.49), `activateAsOptionSet`, those that "MAY be activated during
 *   the learning activity by the user" (IM §4.1.50), and `prohibitSet`, those that "MUST be
 *   prohibited" (IM §4.1.51);
 * - `extensions` (IM §4.1.52), in document order.
 *
 * Its law: a feature `prohibit-set` names is assigned nowhere and named in no other set
 * (IG §5.3.3; {@link prohibitedElsewhere}).
 */
export const AccessForAllPnp = Schema.Struct(accessForAllPnpFields).check(
  Schema.makeFilter((pnp: AccessForAllPnpShape) => {
    const found = prohibitedElsewhere(pnp);

    return found === undefined
      ? undefined
      : `${found.feature} is in prohibit-set and ${found.where === "assigned" ? "assigned" : `named in ${found.where}`}; a prohibited support is listed only in prohibit-set (IG §5.3.3)`;
  }),
);

/**
 * A candidate's profile of needs and preferences (IM §4.1).
 */
export type AccessForAllPnp = typeof AccessForAllPnp.Type;

/**
 * PersonSourcedId (IM §7.4; XSD `PersonSourcedIdDType`): the person's `sourcedId`, a normalized
 * string, and the `source-system` that allocated it, [1] (IM §7.4.1; IG §5.5: "The source-system
 * attribute ... is required, and it represents the system that generated the id value"). A person
 * is the pair (spec reading `afa-pnp-records`).
 */
export const PersonSourcedId = Schema.Struct({
  sourceSystem: NormalizedString,
  sourcedId: NormalizedString,
});

/**
 * A person, by the system that allocated their id and the id (IM §7.4).
 */
export type PersonSourcedId = typeof PersonSourcedId.Type;

/**
 * AccessForAllPNPRecord (IM §5.1; XSD `AccessForAllPNPRecordDType`, a sequence): the person [1]
 * (IM §5.1.1), the appointment ids [0..unbounded] (IM §5.1.2), and the profile [1] (IM §5.1.3). A
 * record with no appointment id "is considered a universal profile" (IG §5.5).
 */
export const AccessForAllPnpRecord = Schema.Struct({
  accessForAllPnp: AccessForAllPnp,
  appointmentIds: Schema.Array(NormalizedString),
  personSourcedId: PersonSourcedId,
});

/**
 * One record of a bulk file (IM §5.1).
 */
export type AccessForAllPnpRecord = typeof AccessForAllPnpRecord.Type;

/**
 * The key of a person, for comparing two records' persons.
 *
 * @param person The person.
 * @returns A string two persons share exactly when both their parts are equal.
 */
export const personKey = (person: PersonSourcedId): string =>
  JSON.stringify([person.sourceSystem, person.sourcedId]);

/**
 * Find the first context two records of a file both give a person: the universal context (IG
 * §5.5: "there can only be a single universal profile for an individual test taker within the
 * bulk records file") or an appointment ("A bulk records file should never contain multiple
 * profiles for a specific candidate (same person-sourced-id) for the same appointment-id"). A
 * record that names one appointment twice is one profile for it.
 *
 * @param records The records.
 * @returns The person and the context given twice, none when each pair is given once.
 */
export const repeatedContext = (
  records: readonly AccessForAllPnpRecord[],
): { readonly appointmentId: string | undefined; readonly person: PersonSourcedId } | undefined => {
  const seen = new Set<string>();

  for (const record of records) {
    const contexts =
      record.appointmentIds.length === 0 ? [undefined] : [...new Set(record.appointmentIds)];

    for (const appointmentId of contexts) {
      const key = JSON.stringify([personKey(record.personSourcedId), appointmentId ?? null]);

      if (seen.has(key)) {
        return { appointmentId, person: record.personSourcedId };
      }

      seen.add(key);
    }
  }

  return undefined;
};

/**
 * AccessForAllPNPRecords (IM §4.2; XSD `AccessForAllPNPRecordsDType`): "There must be at least one
 * record and the order of the records is not significant" (IM §4.2, §4.2.1 [1..unbounded]). Its
 * law: each (person, context) pair is given once ({@link repeatedContext}).
 */
export const AccessForAllPnpRecords = Schema.Struct({
  records: Schema.NonEmptyArray(AccessForAllPnpRecord),
}).check(
  Schema.makeFilter((file: { readonly records: readonly AccessForAllPnpRecord[] }) => {
    const found = repeatedContext(file.records);

    return found === undefined
      ? undefined
      : `person ${found.person.sourcedId} of ${found.person.sourceSystem} has two profiles for ${found.appointmentId === undefined ? "the universal context" : `appointment ${found.appointmentId}`} (IG §5.5)`;
  }),
);

/**
 * A bulk file of records (IM §4.2).
 */
export type AccessForAllPnpRecords = typeof AccessForAllPnpRecords.Type;

/**
 * A PNP document: one profile, rooted at `access-for-all-pnp` (IM §3.1), or a bulk file, rooted at
 * `access-for-all-pnp-records` (IM §3.2).
 */
export const PnpDocument = Schema.Union([
  Schema.TaggedStruct("access-for-all-pnp", { profile: AccessForAllPnp }),
  Schema.TaggedStruct("access-for-all-pnp-records", { file: AccessForAllPnpRecords }),
]);

/**
 * A PNP document (IM §3).
 */
export type PnpDocument = typeof PnpDocument.Type;

/**
 * The profile that asks for nothing: no support, no set, no extension (IM §4.1, every attribute
 * [0..1] or [0..unbounded] and absent).
 */
export const emptyProfile: AccessForAllPnp = {
  activateAsOptionSet: Option.none(),
  activateAtInitializationSet: Option.none(),
  additionalTestingTime: Option.none(),
  braille: Option.none(),
  calculatorOnScreen: Option.none(),
  environment: Option.none(),
  extensions: [],
  hazardAvoidance: [],
  inputRequirements: Option.none(),
  invertDisplayPolarity: Option.none(),
  languageOfInterface: [],
  languages: {
    "item-translation": Option.none(),
    "keyword-translation": Option.none(),
    "sign-language": Option.none(),
  },
  lineReader: Option.none(),
  longDescription: Option.none(),
  magnification: Option.none(),
  prohibitSet: Option.none(),
  replacing: {
    "additional-directions": Option.none(),
    "alternative-text": Option.none(),
    "answer-masking": Option.none(),
    "audio-description": Option.none(),
    captions: Option.none(),
    encouragement: Option.none(),
    "high-contrast": Option.none(),
    "keyboard-directions": Option.none(),
    "keyword-emphasis": Option.none(),
    "layout-single-column": Option.none(),
    "linguistic-guidance": Option.none(),
    "simplified-graphics": Option.none(),
    "simplified-language-portions": Option.none(),
    tactile: Option.none(),
    transcript: Option.none(),
  },
  spoken: Option.none(),
  textAppearance: Option.none(),
  tools: {
    "dictionary-on-screen": false,
    "glossary-on-screen": false,
    "homophone-checker-on-screen": false,
    "note-taking-on-screen": false,
    "outliner-on-screen": false,
    "peer-interaction-on-screen": false,
    "spell-checker-on-screen": false,
    "thesaurus-on-screen": false,
    "visual-organizer-on-screen": false,
  },
};
