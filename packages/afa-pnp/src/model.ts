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
 * Every Schema here checks the laws its class carries, and its type carries them too: each checked
 * leaf is branded, an extension is branded whole, and a records file is branded by
 * {@link pnpRecords}, so a value of these types is one a Schema decoded or the reader read, the
 * writer writes it as it is, and the reader reads the writing back as the same value.
 *
 * @module
 */
import { regex } from "arkregex";
import { Brand, Option, Schema } from "effect";
import { isNcName } from "@bjornpagen/grizzle-text/regex/xml";
import { codePointOf, isXmlCharacter } from "@qti-pie/crust/charset.ts";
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
const extensionPattern = regex("^ext:[a-z|A-Z._]+$", "u");

/**
 * An extension of an extensible vocabulary (IM §7.2, ExtensionString; XSD
 * `ExtensionStringDType`).
 */
export const ExtensionString = Schema.TemplateLiteral(["ext:", Schema.String])
  .check(Schema.isPattern(extensionPattern))
  .pipe(Schema.brand("ExtensionString"));

/**
 * An extension of a vocabulary, `ext:` and its name (IM §7.2).
 */
export type ExtensionString = typeof ExtensionString.Type;

/**
 * The pattern of `HexDType`, `(#)([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})`, anchored (IM §7.3, Hex: "A
 * data-type that constrains the value to a hex number").
 */
const hexPattern = regex("^#(?:[A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$", "u");

/**
 * A colour as a hex number, `#` and three or six hex digits (IM §7.3; XSD `HexDType`).
 */
export const Hex = Schema.String.check(Schema.isPattern(hexPattern)).pipe(Schema.brand("Hex"));

/**
 * A colour as a hex number (IM §7.3).
 */
export type Hex = typeof Hex.Type;

/**
 * The pattern of XML Schema's `language`, the type of `xml:lang` beside the empty string
 * (`xml.xsd`; XML Schema 1.0 Part 2 §3.3.3).
 */
const languagePattern = regex("^[a-zA-Z]{1,8}(?:-[a-zA-Z0-9]{1,8})*$", "u");

/**
 * A language tag, the value of an `xml:lang` that names a language (IM §5.12.1, LanguageMode's
 * `language`, "Identification of the language", per RFC 3066; spec reading `afa-pnp-language`).
 */
export const Language = Schema.String.check(Schema.isPattern(languagePattern)).pipe(
  Schema.brand("Language"),
);

/**
 * A language tag (IM §5.12.1).
 */
export type Language = typeof Language.Type;

/**
 * The check that a text holds only characters XML 1.0 can carry (production [2], `Char`: tab, line
 * feed, carriage return, U+0020 to U+D7FF, U+E000 to U+FFFD and U+10000 up; a lone surrogate is
 * none), so the writer can write it.
 */
const xmlCharacters = Schema.makeFilter((text: string) =>
  Array.from(text).every((character) => isXmlCharacter(codePointOf(character)))
    ? undefined
    : "the text holds a character XML cannot carry (a control character other than tab, line feed and carriage return, U+FFFE, U+FFFF or a lone surrogate); remove it",
);

/**
 * A text XML can carry.
 */
const XmlText = Schema.String.check(xmlCharacters);

/**
 * An XML name without a colon, as Namespaces in XML 1.0 production [4] writes a local name.
 */
export const LocalName = Schema.String.check(
  Schema.makeFilter((name: string) =>
    isNcName(name)
      ? undefined
      : "a local name is an NCName: a letter or _ first, then no space or colon",
  ),
).pipe(Schema.brand("LocalName"));

/**
 * A local name, an NCName (Namespaces in XML 1.0 production [4]).
 */
export type LocalName = typeof LocalName.Type;

/**
 * A normalized string, XML Schema's `normalizedString`: no tab, line feed or carriage return
 * (XML Schema 1.0 Part 2 §3.3.1), the type of a person's id, an appointment id, a font name and the
 * environment's descriptions.
 */
export const NormalizedString = Schema.String.check(Schema.isPattern(regex("^[^\\t\\n\\r]*$", "u")))
  .check(xmlCharacters)
  .pipe(Schema.brand("NormalizedString"));

/**
 * A normalized string (XML Schema 1.0 Part 2 §3.3.1).
 */
export type NormalizedString = typeof NormalizedString.Type;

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
).pipe(Schema.brand("SafeInteger"));

/**
 * An integer a JavaScript number holds exactly (spec reading `afa-pnp-safe-integer`).
 */
export type SafeInteger = typeof SafeInteger.Type;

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
).pipe(Schema.brand("XsdFloat"));

/**
 * An `xs:float`, as the JavaScript number equal to it (XML Schema 1.1 Part 2 §3.3.4).
 */
export type XsdFloat = typeof XsdFloat.Type;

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
 * The access modes a ReplacesAccessMode names, a set: "The presence of a child attribute means
 * that the parent preference is to be applied to that attribute" (IM §5.16), and each child is
 * [0..1], so a mode is named or not. The writer writes them in {@link accessModes}' order.
 */
export const ReplacesAccessModes = Schema.ReadonlySet(AccessMode);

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
 * A time multiplier that allows additional time: a finite `xs:float` of at least 1, since it
 * multiplies the set time to give the time "allowed additional" (IM §4.1.20, §5.6.1; spec reading
 * `afa-pnp-additional-time`).
 */
export const Multiplier = XsdFloat.check(Schema.isFinite(), Schema.isGreaterThanOrEqualTo(1)).pipe(
  Schema.brand("Multiplier"),
);

/**
 * A multiplier of the set time (IM §5.6.1).
 */
export type Multiplier = typeof Multiplier.Type;

/**
 * A number of additional minutes: an integer of at least 0 (IM §4.1.20, §5.6.2; spec reading
 * `afa-pnp-additional-time`).
 */
export const Minutes = SafeInteger.check(Schema.isGreaterThanOrEqualTo(0)).pipe(
  Schema.brand("Minutes"),
);

/**
 * A number of additional minutes (IM §5.6.2).
 */
export type Minutes = typeof Minutes.Type;

/**
 * The additional testing time, exactly one of three (IM §5.6, "Only one of the available options
 * can be selected"; XSD `AdditionalTestingTimeDType`'s choice):
 *
 * - `time-multiplier` (IM §5.6.1, Float): "the additional testing time as a multiplier of the set
 *   time", 1.5 giving 90 minutes for 60 (IG §5.2.4);
 * - `fixed-minutes` (IM §5.6.2, Integer): "an additional number of minutes";
 * - `unlimited` (IM §5.6.3, Empty): "an unlimited time".
 *
 * A multiplier is a {@link Multiplier} and a number of minutes {@link Minutes}, since either is
 * time "allowed additional" to the set time.
 */
export const TestingTimeAllowance = Schema.Union([
  Schema.TaggedStruct("time-multiplier", { multiplier: Multiplier }),
  Schema.TaggedStruct("fixed-minutes", { minutes: Minutes }),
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
 * choice): `all-content` (IM §5.15.1), or the SelectMagnification of `text`, `non-text` or both, in
 * that order (IM §5.15.2, §6.1), each arm holding exactly the zoom amounts it selects. A
 * `magnification` that selects nothing is `Option.none()` in {@link Magnification.zoom}.
 */
export const MagnificationZoom = Schema.Union([
  Schema.TaggedStruct("all-content", { allContent: ZoomAmount }),
  Schema.TaggedStruct("text", { text: ZoomAmount }),
  Schema.TaggedStruct("non-text", { nonText: ZoomAmount }),
  Schema.TaggedStruct("text-and-non-text", { nonText: ZoomAmount, text: ZoomAmount }),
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
).pipe(Schema.brand("Volume"));

/**
 * A volume, at most 1.0 (IM §7.5).
 */
export type Volume = typeof Volume.Type;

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
 * Empty (IM Appendix A1.3; XSD `EmptyPrimitiveTypeDType`): an element that holds nothing, so its
 * presence is all it states. The type of the nine on-screen tools of IM §4.1.40 to §4.1.48.
 */
export const Empty = Schema.TaggedStruct("empty", {});

/**
 * An element that holds nothing (IM Appendix A1.3).
 */
export type Empty = typeof Empty.Type;

/**
 * Whether a profile assigns a feature's element (IG §5.3.3's "assigned to the candidate"; IG §5.3,
 * "Any candidate preferences for a particular support should be supplied in the assignment portion
 * of the PNP"): `assigned`, its element, or `unassigned`, where no element of the feature is
 * written and only a set names it.
 */
export type Assignment<Held> =
  | { readonly _tag: "assigned"; readonly element: Held }
  | { readonly _tag: "unassigned" };

/**
 * A feature's listing that names it permitted, as one of three shapes, so a permitted feature
 * always states something: an assigned element with any sets, or no element and at least one of
 * the two activating sets. A feature with no element that no set names is
 * {@link Listing}'s `unstated`.
 *
 * - `assigned`: the feature's element, or none ({@link Assignment});
 * - `atInitialization`: whether `activate-at-initialization-set` names it ("MUST be activated during
 *   initalization", IM §4.1.49);
 * - `asOption`: whether `activate-as-option-set` names it ("MAY be activated during the learning
 *   activity by the user", IM §4.1.50).
 */
export type Permitted<Held> =
  | {
      readonly _tag: "permitted";
      readonly asOption: boolean;
      readonly assigned: { readonly _tag: "assigned"; readonly element: Held };
      readonly atInitialization: boolean;
    }
  | {
      readonly _tag: "permitted";
      readonly asOption: boolean;
      readonly assigned: { readonly _tag: "unassigned" };
      readonly atInitialization: true;
    }
  | {
      readonly _tag: "permitted";
      readonly asOption: true;
      readonly assigned: { readonly _tag: "unassigned" };
      readonly atInitialization: false;
    };

/**
 * How a profile lists one feature (IM §4.1.12 to §4.1.51; IG §5.3):
 *
 * - `unstated`: the profile writes no element of the feature and no set names it, so it states
 *   nothing of it. Every feature is [0..1] in AccessForAllPNP (XSD `AccessForAllPNPDType`, each
 *   `minOccurs="0"`), and a set "list[s] which supports are part of the set" (IG §5.3): a support
 *   is "specifically NOT available to the candidate" only where `prohibit-set` lists it (IG
 *   §5.3.3), so an unlisted one is neither prohibited nor permitted;
 * - `prohibited`: `prohibit-set` names it, which is its only listing (IG §5.3.3: "the support SHOULD
 *   NOT be included in the PNP as assigned to the candidate. The only listing of the support MUST
 *   be in the prohibit-set"), so it holds nothing else;
 * - `permitted`: the profile assigns its element, or an activating set names it, or both
 *   ({@link Permitted}).
 */
export type Listing<Held> =
  | { readonly _tag: "unstated" }
  | { readonly _tag: "prohibited" }
  | Permitted<Held>;

/**
 * A listing that states something of its feature: every {@link Listing} but `unstated`.
 */
export type Stated<Held> = Exclude<Listing<Held>, { readonly _tag: "unstated" }>;

/**
 * The listing of a feature the profile states nothing of.
 */
export const unstated: { readonly _tag: "unstated" } = { _tag: "unstated" };

/**
 * Whether a listing assigns its feature's element: a permitted feature's {@link Assignment}, and
 * `unassigned` for one the profile states nothing of or prohibits.
 *
 * @param held The listing.
 * @returns The assignment.
 */
export const assignmentOf = <Held>(held: Listing<Held>): Assignment<Held> =>
  held._tag === "permitted" ? held.assigned : { _tag: "unassigned" };

/**
 * The Schema of a {@link Listing} of a feature whose element is of a class.
 *
 * @param element The class's Schema.
 * @returns The listing's Schema.
 */
const listing = <S extends Schema.Top>(element: S) => {
  const unassigned = Schema.TaggedStruct("unassigned", {});

  return Schema.Union([
    Schema.TaggedStruct("unstated", {}),
    Schema.TaggedStruct("prohibited", {}),
    Schema.TaggedStruct("permitted", {
      asOption: Schema.Boolean,
      assigned: Schema.TaggedStruct("assigned", { element }),
      atInitialization: Schema.Boolean,
    }),
    Schema.TaggedStruct("permitted", {
      asOption: Schema.Boolean,
      assigned: unassigned,
      atInitialization: Schema.Literal(true),
    }),
    Schema.TaggedStruct("permitted", {
      asOption: Schema.Literal(true),
      assigned: unassigned,
      atInitialization: Schema.Literal(false),
    }),
  ]);
};

/**
 * How a profile lists each feature, by its name, each feature's element of its class (IM §4.1.8,
 * §4.1.12 to §4.1.48): the fifteen ReplacesAccessMode supports, the LanguageMode supports
 * (`language-of-interface` one or more, as it is [0..unbounded], IM §4.1.8), `input-requirements`'s
 * ControlFlexibilityValue (IM §4.1.6), the supports of a class of their own and the nine Empty
 * tools.
 */
export const Features = Schema.Struct({
  "additional-directions": listing(ReplacesAccessMode),
  "additional-testing-time": listing(AdditionalTestingTime),
  "alternative-text": listing(ReplacesAccessMode),
  "answer-masking": listing(ReplacesAccessMode),
  "audio-description": listing(ReplacesAccessMode),
  braille: listing(Braille),
  "calculator-on-screen": listing(Calculator),
  captions: listing(ReplacesAccessMode),
  "dictionary-on-screen": listing(Empty),
  encouragement: listing(ReplacesAccessMode),
  "glossary-on-screen": listing(Empty),
  "high-contrast": listing(ReplacesAccessMode),
  "homophone-checker-on-screen": listing(Empty),
  "input-requirements": listing(ControlFlexibilityValue),
  "invert-display-polarity": listing(InvertDisplayPolarity),
  "item-translation": listing(LanguageMode),
  "keyboard-directions": listing(ReplacesAccessMode),
  "keyword-emphasis": listing(ReplacesAccessMode),
  "keyword-translation": listing(LanguageMode),
  "language-of-interface": listing(Schema.NonEmptyArray(LanguageMode)),
  "layout-single-column": listing(ReplacesAccessMode),
  "line-reader": listing(LineReader),
  "linguistic-guidance": listing(ReplacesAccessMode),
  "long-description": listing(LongDescription),
  magnification: listing(Magnification),
  "note-taking-on-screen": listing(Empty),
  "outliner-on-screen": listing(Empty),
  "peer-interaction-on-screen": listing(Empty),
  "sign-language": listing(LanguageMode),
  "simplified-graphics": listing(ReplacesAccessMode),
  "simplified-language-portions": listing(ReplacesAccessMode),
  "spell-checker-on-screen": listing(Empty),
  spoken: listing(Spoken),
  tactile: listing(ReplacesAccessMode),
  "text-appearance": listing(TextAppearance),
  "thesaurus-on-screen": listing(Empty),
  transcript: listing(ReplacesAccessMode),
  "visual-organizer-on-screen": listing(Empty),
} satisfies { readonly [F in Feature]: Schema.Top });

/**
 * How a profile lists each feature (IM §4.1.12 to §4.1.51).
 */
export type Features = typeof Features.Type;

/**
 * The element of a feature: the value of its class a profile assigns.
 */
export type ElementOf<F extends Feature> = Features[F] extends Listing<infer Held> ? Held : never;

/**
 * Build how a profile lists every feature, one feature at a time.
 *
 * @param listingOf How the profile lists a feature.
 * @returns Every feature's listing.
 */
export const featuresFrom = (
  listingOf: <F extends Feature>(feature: F) => Listing<ElementOf<F>>,
): Features => ({
  "additional-directions": listingOf("additional-directions"),
  "additional-testing-time": listingOf("additional-testing-time"),
  "alternative-text": listingOf("alternative-text"),
  "answer-masking": listingOf("answer-masking"),
  "audio-description": listingOf("audio-description"),
  braille: listingOf("braille"),
  "calculator-on-screen": listingOf("calculator-on-screen"),
  captions: listingOf("captions"),
  "dictionary-on-screen": listingOf("dictionary-on-screen"),
  encouragement: listingOf("encouragement"),
  "glossary-on-screen": listingOf("glossary-on-screen"),
  "high-contrast": listingOf("high-contrast"),
  "homophone-checker-on-screen": listingOf("homophone-checker-on-screen"),
  "input-requirements": listingOf("input-requirements"),
  "invert-display-polarity": listingOf("invert-display-polarity"),
  "item-translation": listingOf("item-translation"),
  "keyboard-directions": listingOf("keyboard-directions"),
  "keyword-emphasis": listingOf("keyword-emphasis"),
  "keyword-translation": listingOf("keyword-translation"),
  "language-of-interface": listingOf("language-of-interface"),
  "layout-single-column": listingOf("layout-single-column"),
  "line-reader": listingOf("line-reader"),
  "linguistic-guidance": listingOf("linguistic-guidance"),
  "long-description": listingOf("long-description"),
  magnification: listingOf("magnification"),
  "note-taking-on-screen": listingOf("note-taking-on-screen"),
  "outliner-on-screen": listingOf("outliner-on-screen"),
  "peer-interaction-on-screen": listingOf("peer-interaction-on-screen"),
  "sign-language": listingOf("sign-language"),
  "simplified-graphics": listingOf("simplified-graphics"),
  "simplified-language-portions": listingOf("simplified-language-portions"),
  "spell-checker-on-screen": listingOf("spell-checker-on-screen"),
  spoken: listingOf("spoken"),
  tactile: listingOf("tactile"),
  "text-appearance": listingOf("text-appearance"),
  "thesaurus-on-screen": listingOf("thesaurus-on-screen"),
  transcript: listingOf("transcript"),
  "visual-organizer-on-screen": listingOf("visual-organizer-on-screen"),
});

/**
 * A profile that states exactly the features a host gives and nothing else: each given feature
 * listed as given, every other feature `unstated`, no environment, no hazard to avoid and no
 * extension. A host that knows only some of a candidate's needs states those alone, and the
 * canonical writer writes no element and no set entry for the rest (IG §5.3: a set lists "which
 * supports are part of the set"; IG §5.3.3: only `prohibit-set` makes a support "specifically NOT
 * available").
 *
 * The features are the keys of one object, so each is given once, and a key that is no feature is
 * a type error.
 *
 * @example
 *   profileStating({
 *     "additional-testing-time": {
 *       _tag: "permitted",
 *       asOption: false,
 *       assigned: { _tag: "assigned", element: { allowance, replacesAccessModes: new Set() } },
 *       atInitialization: false,
 *     },
 *     spoken: {
 *       _tag: "permitted",
 *       asOption: false,
 *       assigned: { _tag: "assigned", element: spoken },
 *       atInitialization: true,
 *     },
 *   });
 *
 * @param stated How the profile lists each feature it states.
 * @returns The profile.
 */
export const profileStating = <const Given extends Feature>(stated: {
  readonly [F in Given]: Stated<ElementOf<F>>;
}): AccessForAllPnp => {
  const given: { readonly [F in Feature]?: Stated<ElementOf<F>> } = stated;

  return {
    environment: Option.none(),
    extensions: [],
    features: featuresFrom(<F extends Feature>(feature: F): Listing<ElementOf<F>> =>
      Object.hasOwn(given, feature) ? (given[feature] ?? unstated) : unstated,
    ),
    hazardAvoidance: [],
    setExtensions: { activateAsOption: [], activateAtInitialization: [], prohibit: [] },
  };
};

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
  readonly local: LocalName;
  readonly namespace: string;
}

/**
 * A child of an extension element: an element, or a run of text.
 */
export type ForeignChild = ForeignElement | { readonly _tag: "text"; readonly text: string };

/**
 * A {@link ForeignElement} as written, before its Schema checks it: each name a string.
 */
export interface ForeignElementEncoded {
  readonly attributes: readonly (typeof ForeignAttribute.Encoded)[];
  readonly children: readonly (
    | ForeignElementEncoded
    | { readonly _tag: "text"; readonly text: string }
  )[];
  readonly local: string;
  readonly namespace: string;
}

/**
 * The Schema of {@link ForeignElement}. Its own namespace is never {@link pnpNamespace} or none;
 * its descendants' may be any.
 */
export const ForeignElement: Schema.Codec<ForeignElement, ForeignElementEncoded> = Schema.Struct({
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
      children.some(
        (child, at) =>
          "_tag" in child && children.slice(at + 1, at + 2).some((next) => "_tag" in next),
      )
        ? "a run of text is one child, never two side by side"
        : undefined,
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
 * An extension: an element of another namespace than {@link pnpNamespace}, never of none, whose
 * every descendant keeps the laws of {@link ForeignElement}, so the writer writes it as it is.
 */
export const Extension = ForeignElement.check(
  Schema.makeFilter((element: ForeignElement) =>
    element.namespace !== "" && element.namespace !== pnpNamespace
      ? undefined
      : "an extension is an element of a namespace other than the PNP's, never of no namespace",
  ),
).pipe(Schema.brand("Extension"));

/**
 * An extension element (IM §4.1.52, §5.9.39).
 */
export type Extension = typeof Extension.Type;

/**
 * The extensions each of a profile's sets holds (IM §5.9.39, `extensions`, in document order):
 * `activate-at-initialization-set`'s, `activate-as-option-set`'s and `prohibit-set`'s. The features
 * a set names are in {@link Features}.
 */
export const SetExtensions = Schema.Struct({
  activateAsOption: Schema.Array(Extension),
  activateAtInitialization: Schema.Array(Extension),
  prohibit: Schema.Array(Extension),
});

/**
 * The extensions of a profile's sets (IM §5.9.39).
 */
export type SetExtensions = typeof SetExtensions.Type;

/**
 * AccessForAllPNP (IM §4.1; XSD `AccessForAllPNPDType`), the profile: "A collection of
 * information that states how a user prefers digital learning resources to be supplied". Its
 * fields, each an attribute of IM §4.1 the profile declares:
 *
 * - `hazardAvoidance` (IM §4.1.5, [0..unbounded], in document order);
 * - `environment` (IM §4.1.32, [0..1]);
 * - `features`, how the profile lists each feature a set can name (IM §4.1.6, §4.1.8, §4.1.12 to
 *   §4.1.48): unstated, prohibited (listed in `prohibit-set` alone, IG §5.3.3), or permitted, with
 *   its element assigned or not and the sets that name it (IM §4.1.49 to §4.1.51)
 *   ({@link Listing});
 * - `setExtensions`, the extensions of the three sets (IM §5.9.39);
 * - `extensions` (IM §4.1.52), in document order.
 *
 * A set is written where it names a feature or holds an extension: a set that names nothing states
 * nothing, so a profile holding an empty one is the profile without it.
 */
export const AccessForAllPnp = Schema.Struct({
  environment: Schema.Option(Environment),
  extensions: Schema.Array(Extension),
  features: Features,
  hazardAvoidance: Schema.Array(HazardValue),
  setExtensions: SetExtensions,
});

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
 * The key of a person, for comparing two persons: the pair of their source system and their id
 * (spec reading `afa-pnp-records`).
 *
 * @param person The person, as read or as a host names them.
 * @returns A string two persons share exactly when both their parts are equal.
 */
export const personKey = (person: {
  readonly sourceSystem: string;
  readonly sourcedId: string;
}): string => JSON.stringify([person.sourceSystem, person.sourcedId]);

/**
 * Find the first context two records of a file both give a person: the universal context (IG
 * §5.5: "there can only be a single universal profile for an individual test taker within the
 * bulk records file") or an appointment ("A bulk records file should never contain multiple
 * profiles for a specific candidate (same person-sourced-id) for the same appointment-id"). A
 * record that names one appointment twice is one profile for it.
 *
 * @param records The records.
 * @returns What is given twice and what to do, none when each pair is given once.
 */
const repeatedContext = (records: readonly AccessForAllPnpRecord[]): string | undefined => {
  const seen = new Set<string>();

  for (const record of records) {
    const contexts: readonly (string | null)[] =
      record.appointmentIds.length === 0 ? [null] : [...new Set(record.appointmentIds)];

    for (const appointmentId of contexts) {
      const key = JSON.stringify([personKey(record.personSourcedId), appointmentId]);

      if (seen.has(key)) {
        const { sourceSystem, sourcedId } = record.personSourcedId;

        return `person ${sourcedId} of ${sourceSystem} has two profiles for ${appointmentId === null ? "the universal context (two records without an appointment-id)" : `appointment ${appointmentId}`}; keep one`;
      }

      seen.add(key);
    }
  }

  return undefined;
};

/**
 * A bulk file of records (IM §4.2), each (person, context) pair given once.
 */
export type AccessForAllPnpRecords = {
  readonly records: readonly [AccessForAllPnpRecord, ...AccessForAllPnpRecord[]];
} & Brand.Brand<"AccessForAllPnpRecords">;

/**
 * Make a bulk file of records, refusing one that gives a person two profiles for one context
 * ({@link AccessForAllPnpRecords}' law): the one way to build a file but decoding its Schema.
 */
export const pnpRecords = Brand.check<AccessForAllPnpRecords>(
  Schema.makeFilter((file: Brand.Brand.Unbranded<AccessForAllPnpRecords>) =>
    repeatedContext(file.records),
  ),
);

/**
 * AccessForAllPNPRecords (IM §4.2; XSD `AccessForAllPNPRecordsDType`): "There must be at least one
 * record and the order of the records is not significant" (IM §4.2, §4.2.1 [1..unbounded]). Its
 * law: each (person, context) pair is given once (IG §5.5), which {@link pnpRecords} checks.
 */
export const AccessForAllPnpRecords = Schema.Struct({
  records: Schema.NonEmptyArray(AccessForAllPnpRecord),
}).pipe(Schema.fromBrand("AccessForAllPnpRecords", pnpRecords));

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
