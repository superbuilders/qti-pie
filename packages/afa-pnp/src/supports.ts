/**
 * The supports a candidate's AfA PNP 3.0 profile asks for, and the one JSON form they travel in.
 *
 * {@link Supports} is the accessibility supports a host enables for one candidate, which plate's
 * `<Item>` and `redact` take as their `supports`, and {@link noSupports} enables none. Two layers
 * live in it. The catalog layer names the supports whose catalog content an item holds dormant
 * until one is enabled: the fifteen predefined names of QTI's card `support` vocabulary, each an
 * AfA PNP 3.0 feature, and its `ext:` extensions. The delivery layer holds the preferences of a
 * Personal Needs and Preferences document, a separate AfA PNP 3.0 document QTI never references:
 * the read-aloud, braille, sign language and keyword translation preferences the catalog cards are
 * chosen by, keyword emphasis, and the low-vision indications (magnification, inverted display
 * polarity). A host fills it from a PNP ({@link pnpSupportsOf}, over the profile `read.ts` reads),
 * from a testing program's choice for every candidate, or by hand.
 *
 * {@link PnpSupports} widens it with the preferences a PNP gives that no renderer reads yet, as
 * {@link pnpSupportsOf} reads them (reading `pnp-sets`): the additional testing time, answer
 * masking, alternative text, captions, breaks, the long description's visibility, text-to-speech
 * suppression, the tools, and the display preferences beyond the three the contract keeps.
 * {@link noPnpSupports} sets none of them.
 *
 * Each type is its Schema's: {@link SupportsSchema} checks a value a host built, such as one cast
 * from untyped code, before it reaches a page, and {@link PnpSupportsSchema} checks the wider value
 * {@link pnpSupportsOf} reads. A value either decodes is the value it was given.
 * {@link PnpSupportsJson} is the one JSON form of a {@link PnpSupports}, which a server sends and a
 * player decodes: every set a sorted array of its members, each once; every option its value or
 * `null`; every map an object; the field names the Schema's own. Its decode reads only the form its
 * encode writes: a property it does not name, an unsorted or repeated set member, or a value the
 * Schema refuses is refused.
 *
 * @module
 */
import { regex } from "arkregex";
import { Option, Result, Schema, SchemaTransformation } from "effect";
import type {
  AccessForAllPnp,
  Braille,
  Listing,
  Magnification,
  MagnificationZoom,
  Spoken,
  TextAppearance,
  ZoomAmount,
} from "#afa-pnp/model.ts";
import {
  ExtensionString,
  Hex,
  Language,
  LocalName,
  NormalizedString,
  SafeInteger,
  TestingTimeAllowance,
  Volume,
  XsdFloat,
  assignedOf,
  brailleTypes,
  calculatorTypes,
  controlFlexibilities,
  deliveryModes,
  features as profileFeatures,
  genericFontFaces,
  grades,
  hazards,
  linkIndications,
  mathTypes,
  readingTypes,
  restrictionTypes,
  typingEchoes,
} from "#afa-pnp/model.ts";

/**
 * An optional value, none or one: `Schema.Option`, whose JSON form is the value, or `null` for
 * none.
 *
 * @param value The value's Schema.
 * @returns The Schema of the option.
 */
const option = <S extends Schema.Top>(value: S) =>
  Schema.Option(value).annotate({
    toCodecJson: ([held]: readonly [Schema.Codec<S["Encoded"]>]) =>
      Schema.link<Option.Option<S["Encoded"]>>()(
        Schema.NullOr(held),
        SchemaTransformation.optionFromNullOr<S["Encoded"]>(),
      ),
  });

/**
 * Whether each member of an array comes after the one before it, in the order of their UTF-16
 * code units, the order `Array.prototype.sort` gives strings: the members sorted, each once.
 *
 * @param members The members.
 * @returns Whether they are sorted, each once.
 */
const sortedOnce = (members: readonly string[]): boolean =>
  members.every((member, at) => at === 0 || (members[at - 1] ?? member) < member);

/**
 * A set of strings: `Schema.ReadonlySet`, whose JSON form is its members as an array, sorted, each
 * once. A decode refuses an array in any other order, or with a member twice.
 *
 * @param member The member's Schema.
 * @returns The Schema of the set.
 */
const setOf = <S extends Schema.Top & { readonly Encoded: string }>(member: S) =>
  Schema.ReadonlySet(member).annotate({
    toCodecJson: ([held]: readonly [Schema.Codec<S["Encoded"]>]) =>
      Schema.link<ReadonlySet<S["Encoded"]>>()(
        Schema.Array(held).check(
          Schema.makeFilter((members: readonly S["Encoded"][]) =>
            sortedOnce(members) ? undefined : "a set's members, sorted, each once",
          ),
        ),
        SchemaTransformation.transform<ReadonlySet<S["Encoded"]>, readonly S["Encoded"][]>({
          decode: (members) => new Set(members),
          encode: (kept) => [...kept].toSorted(),
        }),
      ),
  });

/**
 * A map from strings: `Schema.ReadonlyMap`, whose JSON form is an object of its entries.
 *
 * @param key The key's Schema.
 * @param value The value's Schema.
 * @returns The Schema of the map.
 */
const map = <K extends Schema.Top & { readonly Encoded: string }, V extends Schema.Top>(
  key: K,
  value: V,
) =>
  Schema.ReadonlyMap(key, value).annotate({
    toCodecJson: ([, held]: readonly [Schema.Codec<K["Encoded"]>, Schema.Codec<V["Encoded"]>]) => {
      const isKey = Schema.is(key);
      const keyed = (
        entry: readonly [string, V["Encoded"]],
      ): entry is readonly [K["Encoded"], V["Encoded"]] => isKey(entry[0]);

      return Schema.link<ReadonlyMap<K["Encoded"], V["Encoded"]>>()(
        Schema.Record(
          Schema.String.check(
            Schema.makeFilter((name: string) => (isKey(name) ? undefined : "a key of the map")),
          ),
          held,
        ),
        SchemaTransformation.transform<
          ReadonlyMap<K["Encoded"], V["Encoded"]>,
          { readonly [name: string]: V["Encoded"] }
        >({
          decode: (entries) => new Map(Object.entries(entries).filter(keyed)),
          encode: (kept) => Object.fromEntries(kept),
        }),
      );
    },
  });

/**
 * The predefined catalog supports, the card `support` vocabulary of QTI's information model in its
 * own order: a `qti-card` names one of these or an `ext:` extension, and its content stays dormant
 * until a host enables that support.
 *
 * @see https://www.imsglobal.org/spec/qti/v3p0/info, the SupportEnum vocabulary ("an extensible
 *   enumerated vocabulary. Extending the vocabulary makes use of a naming convention").
 */
export const catalogSupports = [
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
] as const;

/**
 * A predefined catalog support.
 */
export type CatalogSupport = (typeof catalogSupports)[number];

/**
 * A catalog support outside the predefined vocabulary, named by the `ext:` convention.
 */
export type ExtensionSupport = `ext:${string}`;

/**
 * The on-screen tools a PNP can ask for, by their AfA PNP 3.0 feature names.
 */
export const toolPreferences = [
  "calculator-on-screen",
  "dictionary-on-screen",
  "homophone-checker-on-screen",
  "line-reader",
  "note-taking-on-screen",
  "outliner-on-screen",
  "peer-interaction-on-screen",
  "spell-checker-on-screen",
  "thesaurus-on-screen",
  "visual-organizer-on-screen",
] as const;

/**
 * An on-screen tool a PNP can ask for.
 */
export type ToolPreference = (typeof toolPreferences)[number];

/**
 * The feature elements an AfA PNP 3.0 profile may hold, by the schema's local names, the three
 * sets excluded: the names a profile assigns and a set names.
 */
export const pnpFeatures = [
  "additional-directions",
  "additional-testing-time",
  "alternative-text",
  "answer-masking",
  "audio-description",
  "braille",
  "calculator-on-screen",
  "captions",
  "dictionary-on-screen",
  "encouragement",
  "environment",
  "glossary-on-screen",
  "hazard-avoidance",
  "high-contrast",
  "homophone-checker-on-screen",
  "input-requirements",
  "invert-display-polarity",
  "item-translation",
  "keyboard-directions",
  "keyword-emphasis",
  "keyword-translation",
  "language-of-interface",
  "layout-single-column",
  "line-reader",
  "linguistic-guidance",
  "long-description",
  "magnification",
  "note-taking-on-screen",
  "outliner-on-screen",
  "peer-interaction-on-screen",
  "sign-language",
  "simplified-graphics",
  "simplified-language-portions",
  "spell-checker-on-screen",
  "spoken",
  "tactile",
  "text-appearance",
  "thesaurus-on-screen",
  "transcript",
  "visual-organizer-on-screen",
] as const;

/**
 * A PNP feature, by the schema's local name (`spell-checker-on-screen`, never the guide's
 * `spell-checker`).
 */
export type PnpFeature = (typeof pnpFeatures)[number];

/**
 * The features whose `xml:lang` {@link PnpSupports.languages} keeps: `language-of-interface`'s
 * goes to {@link DisplayPreferences.languageOfInterface}, `keyword-translation`'s to
 * {@link Supports.keywordTranslationLanguage} and `sign-language`'s to
 * {@link Supports.signLanguage}.
 */
export const languageFeatures = ["item-translation"] as const;

/**
 * A feature that names a language.
 */
export type LanguageFeature = (typeof languageFeatures)[number];

/**
 * A magnification: an `xs:float` zoom amount that is a finite number above 0, the amounts
 * {@link pnpSupportsOf} reads.
 */
const positive = XsdFloat.check(
  Schema.makeFilter((value: number) =>
    Number.isFinite(value) && value > 0 ? undefined : "a magnification is a finite number above 0",
  ),
);

/**
 * The pattern of `SupportExtStringDType`, `(ext:)[a-zA-Z0-9_\.\-]+` (the ASI XSD), anchored.
 */
const supportExtensionPattern = regex("^ext:[a-zA-Z0-9_.-]+$", "u");

/**
 * A catalog support: a predefined name, or an `ext:` extension in the form a card's `support`
 * takes, `SupportExtStringDType`'s pattern `(ext:)[a-zA-Z0-9_\.\-]+` (the ASI XSD), so a host
 * enables no support no card can name.
 */
const catalogSupport = Schema.Union([
  Schema.Literals(catalogSupports),
  Schema.TemplateLiteral(["ext:", Schema.String]).check(Schema.isPattern(supportExtensionPattern)),
]);

/**
 * An optional language, a language tag as the model holds one (`Language`, IM §5.12.1).
 */
const language = option(Language);

/**
 * An optional colour, a hex colour as the model holds one (`Hex`, IM §7.3).
 */
const colour = option(Hex);

/**
 * The text and background colours a candidate chose, each a hex colour, none for the default.
 */
const textAppearance = Schema.Struct({ backgroundColor: colour, fontColor: colour });

/**
 * A value of a PNP vocabulary, or an `ext:` extension of it.
 *
 * @param values The vocabulary's values.
 * @returns The Schema of a value or an extension.
 */
const extensible = <const Values extends readonly string[]>(values: Values) =>
  Schema.Union([Schema.Literals(values), ExtensionString]);

/**
 * A `font-size` under this value is a factor; any other is points.
 */
const fontSizeFactorLimit = 4;

/**
 * The colours of `invert-display-polarity`, each a hex colour.
 */
const polarityColors = Schema.Struct({ background: colour, foreground: colour });

/**
 * A `font-size` as the document gives it: the information model's points (IM §5.18.3) or the
 * guide's factor "relative to the base font size" (IG §5.2.9.7.4). A value under 4 is a factor, any
 * other is points, since no readable text is 3 points tall and no candidate asks for text 4 times
 * the base.
 */
const fontSize = Schema.Union([
  Schema.Struct({
    kind: Schema.Literal("factor"),
    value: XsdFloat.check(
      Schema.makeFilter((value: number) =>
        value < fontSizeFactorLimit ? undefined : "a factor is under 4; 4 and above is points",
      ),
    ),
  }),
  Schema.Struct({
    kind: Schema.Literal("points"),
    value: XsdFloat.check(
      Schema.makeFilter((value: number) =>
        value < fontSizeFactorLimit ? "a size under 4 is a factor, not points" : undefined,
      ),
    ),
  }),
]);

/**
 * The Schema of {@link TextPreferences}.
 *
 * `fontNames` are the `font-name` values of `font-face`, in order. `letterSpacing`, `lineSpacing`,
 * `lineHeight` and `wordSpacing` are the `xs:float` values as written.
 */
const textPreferences = Schema.Struct({
  fontNames: Schema.Array(NormalizedString),
  fontSize: option(fontSize),
  genericFontFace: option(Schema.Literals(genericFontFaces)),
  letterSpacing: option(XsdFloat),
  lineHeight: option(XsdFloat),
  lineSpacing: option(XsdFloat),
  uniformFontSizing: Schema.Boolean,
  wordSpacing: option(XsdFloat),
  wordWrapping: Schema.Boolean,
});

/**
 * The `text-appearance` feature's preferences beyond the colours {@link textAppearance} carries.
 */
export type TextPreferences = typeof textPreferences.Type;

/**
 * The Schema of {@link DisplayPreferences}, field by field:
 *
 * - `invertDisplayPolarity`: whether the presentation colours are inverted;
 * - `invertedColors`: the colours `invert-display-polarity` names, each as written, none when the
 *   feature is off;
 * - `keywordEmphasis`: whether text of the class `qti-keyword-emphasis` is given more emphasis ;
 * - `languageOfInterface`: the language of the interface's own text, as a BCP 47 tag, none for the
 *   configuration's locale;
 * - `layoutSingleColumn`: whether content is laid out in a single column where it can be;
 * - `magnification`: the magnification factor, none for no magnification;
 * - `text`: the `text-appearance` preferences beyond the two colours, none when the feature is off;
 * - `textAppearance`: the text and background colours, none for the defaults.
 */
const displayPreferences = Schema.Struct({
  invertDisplayPolarity: Schema.Boolean,
  invertedColors: option(polarityColors),
  keywordEmphasis: Schema.Boolean,
  languageOfInterface: language,
  layoutSingleColumn: Schema.Boolean,
  magnification: option(positive),
  text: option(textPreferences),
  textAppearance: option(textAppearance),
});

/**
 * The display preferences of the A family a PNP gives.
 */
export type DisplayPreferences = typeof displayPreferences.Type;

/**
 * The {@link DisplayPreferences} a reader reads, the display preferences the contract carries:
 * keyword emphasis, which `<Item>` writes on the item's root, and magnification and inverted
 * display polarity, which show low-vision indications (reading `pnp-low-vision`, `carriedClass` in
 * `#plate/vocabulary.ts`).
 */
const displaySupports = displayPreferences.mapFields((fields) => ({
  invertDisplayPolarity: fields.invertDisplayPolarity,
  keywordEmphasis: fields.keywordEmphasis,
  magnification: fields.magnification,
}));

/**
 * The Schema of {@link BraillePreferences}; `language` is the braille's `xml:lang` as written.
 */
const braillePreferences = Schema.Struct({
  brailleType: option(extensible(brailleTypes)),
  deliveryMode: Schema.Literals(deliveryModes),
  grade: Schema.Literals(grades),
  language,
  mathType: option(extensible(mathTypes)),
});

/**
 * The `braille` feature's preferences, with the schema's defaults where the document says nothing.
 */
export type BraillePreferences = typeof braillePreferences.Type;

/**
 * The fields of a {@link Supports}, which {@link SupportsSchema} checks and
 * {@link PnpSupportsSchema} widens. The catalog cards (`#plate/content/catalog-info.ts`) read each
 * but the display, which `<Item>` and the low-vision rule read.
 *
 * - `braille`: the braille support's preferences, none when it is off; a card entry's
 *   `data-braille-type` is matched against its braille type;
 * - `catalog`: the catalog supports enabled, predefined or `ext:`; a card naming one shows its
 *   content;
 * - `keywordTranslationLanguage`: the language of `keyword-translation`, its `xml:lang` as written,
 *   none when the feature is off or names none; a keyword-translation card entry's `xml:lang` is
 *   matched against it;
 * - `readAloud`: the spoken support's reading type, none when the spoken support is off;
 * - `signLanguage`: the sign language chosen, `sign-language`'s `xml:lang` as written (a BCP 47 tag
 *   such as `ase`), none when the feature is off or names none; a sign-language card entry's
 *   `xml:lang` is matched against it.
 */
const supportsFields = {
  braille: option(braillePreferences),
  catalog: setOf(catalogSupport),
  display: displaySupports,
  keywordTranslationLanguage: language,
  readAloud: option(Schema.Literals(readingTypes)),
  signLanguage: language,
} as const;

/**
 * The checks of a {@link Supports}: every field present, each catalog support predefined or
 * `ext:`, each braille value the schema's spelling or an `ext:` value where the vocabulary takes
 * one, each factor, number of minutes and magnification a finite number above 0. A value it
 * decodes is the value it was given.
 */
export const SupportsSchema = Schema.Struct(supportsFields);

/**
 * The supports a host enables for one candidate: the catalog supports whose dormant content
 * shows, and the PNP's delivery preferences.
 */
export type Supports = typeof SupportsSchema.Type;

/**
 * Every support off: no catalog support, no preference, no tool. `<Item>` and `redact` read an
 * absent `supports` as this value, and catalog content stays dormant under it.
 */
export const noSupports: Supports = {
  braille: Option.none(),
  catalog: new Set(),
  display: { invertDisplayPolarity: false, keywordEmphasis: false, magnification: Option.none() },
  keywordTranslationLanguage: Option.none(),
  readAloud: Option.none(),
  signLanguage: Option.none(),
};

/**
 * The Schema of {@link SpokenPreferences}: the pitch is 0.5 by default, the speech rate 180 and
 * the volume 0.5.
 */
const spokenPreferences = Schema.Struct({
  linkIndication: option(Schema.Literals(linkIndications)),
  pitch: XsdFloat,
  readingType: Schema.Literals(readingTypes),
  restrictions: setOf(extensible(restrictionTypes)),
  speechRate: SafeInteger,
  typingEcho: option(Schema.Literals(typingEchoes)),
  volume: Volume,
});

/**
 * The `spoken` feature's preferences, with the schema's defaults where the document says nothing.
 */
export type SpokenPreferences = typeof spokenPreferences.Type;

/**
 * The settings of the on-screen tools that take one: `calculator-on-screen`'s `calculator-type`,
 * and `line-reader`'s `highlight-color` as written.
 */
const toolSettings = Schema.Struct({
  calculatorType: option(extensible(calculatorTypes)),
  highlightColor: colour,
});

/**
 * A PNP feature, by the schema's local name.
 */
const pnpFeature = Schema.Literals(pnpFeatures);

/**
 * An extension element's name as `ignored` writes it, `{namespace}local`: its namespace, any
 * text, and its local name, an NCName, after the last brace.
 */
const ignoredPattern = regex("^\\{.*\\}(?<local>[^{}]+)$", "u");

/**
 * An extension element's name, `{namespace}local`, the form {@link pnpSupportsOf} writes.
 */
const ignoredName = Schema.String.check(
  Schema.makeFilter((name: string) =>
    Schema.is(LocalName)(ignoredPattern.exec(name)?.groups.local ?? "")
      ? undefined
      : "an extension's name is {namespace}local, its local name an NCName",
  ),
);

/**
 * Facts a {@link PnpSupports}'s fields state of each other, as {@link pnpSupportsOf} derives
 * them, so a value that breaks one is refused: a prohibited feature is in no other set
 * (IG §5.3.3); a feature active at start is active; the catalog supports and the tools are the
 * active features of their vocabularies, so a PNP's catalog holds no `ext:` support, which a host's
 * {@link Supports} may; the spoken support, braille, the text preferences and the inverted colours
 * are given exactly while their feature is active, and every other field a feature gates (the
 * additional testing time, the hazards, the languages, the interface language, the magnification,
 * the text colours, the input requirement, the tools' settings, breaks and a visible long
 * description) only while it is; `readAloud` is the spoken support's reading type; given text
 * colours name at least one colour, and the input requirements hold at most one (IM §4.1.6,
 * [0..1]); each on-or-off preference is on exactly while its feature is active.
 *
 * @param supports The supports, each field already checked.
 * @returns Undefined when they agree, else what disagrees.
 */
const coherent = (supports: {
  readonly additionalTestingTime: Option.Option<unknown>;
  readonly alternativeText: boolean;
  readonly answerMasking: boolean;
  readonly atStart: ReadonlySet<PnpFeature>;
  readonly braille: Option.Option<unknown>;
  readonly breaks: boolean;
  readonly captions: boolean;
  readonly catalog: ReadonlySet<string>;
  readonly display: {
    readonly invertDisplayPolarity: boolean;
    readonly invertedColors: Option.Option<unknown>;
    readonly keywordEmphasis: boolean;
    readonly languageOfInterface: Option.Option<unknown>;
    readonly layoutSingleColumn: boolean;
    readonly magnification: Option.Option<unknown>;
    readonly text: Option.Option<unknown>;
    readonly textAppearance: Option.Option<{
      readonly backgroundColor: Option.Option<unknown>;
      readonly fontColor: Option.Option<unknown>;
    }>;
  };
  readonly features: ReadonlySet<PnpFeature>;
  readonly hazards: ReadonlySet<string>;
  readonly inputRequirements: ReadonlySet<string>;
  readonly keywordTranslationLanguage: Option.Option<unknown>;
  readonly languages: ReadonlyMap<PnpFeature, unknown>;
  readonly longDescriptionVisible: boolean;
  readonly optional: ReadonlySet<PnpFeature>;
  readonly prohibited: ReadonlySet<PnpFeature>;
  readonly readAloud: Option.Option<string>;
  readonly signLanguage: Option.Option<unknown>;
  readonly spoken: Option.Option<{ readonly readingType: string }>;
  readonly toolSettings: {
    readonly calculatorType: Option.Option<unknown>;
    readonly highlightColor: Option.Option<unknown>;
  };
  readonly tools: ReadonlySet<string>;
}): string | undefined => {
  const { display, features } = supports;
  const active: ReadonlySet<string> = features;
  const sameAs = (held: ReadonlySet<string>, vocabulary: readonly string[]) =>
    held.size === vocabulary.filter((name) => active.has(name)).length &&
    [...held].every((name) => vocabulary.includes(name) && active.has(name));
  const facts: readonly (readonly [boolean, string])[] = [
    [
      [...supports.prohibited].every(
        (feature) =>
          !features.has(feature) &&
          !supports.atStart.has(feature) &&
          !supports.optional.has(feature),
      ),
      "a prohibited feature is in no other set",
    ],
    [
      [...supports.atStart].every((feature) => features.has(feature)),
      "a feature active at start is active",
    ],
    [
      sameAs(supports.catalog, catalogSupports),
      "the catalog supports are the active catalog features",
    ],
    [sameAs(supports.tools, toolPreferences), "the tools are the active tool features"],
    [
      Option.isSome(supports.spoken) === features.has("spoken"),
      "spoken is given exactly while it is active",
    ],
    [
      Option.isSome(supports.braille) === features.has("braille"),
      "braille is given exactly while it is active",
    ],
    [
      Option.isSome(display.text) === features.has("text-appearance"),
      "the text preferences are given exactly while text appearance is active",
    ],
    [
      Option.isSome(display.invertedColors) === display.invertDisplayPolarity,
      "the inverted colours are given exactly while inverted display polarity is on",
    ],
    [
      Option.isNone(supports.additionalTestingTime) || features.has("additional-testing-time"),
      "additional testing time is given only while it is active",
    ],
    [
      supports.hazards.size === 0 || features.has("hazard-avoidance"),
      "hazards are given only while hazard avoidance is active",
    ],
    [
      [...supports.languages.keys()].every((feature) => features.has(feature)),
      "a language is given only while its feature is active",
    ],
    [
      Option.isNone(supports.keywordTranslationLanguage) || features.has("keyword-translation"),
      "the keyword translation language is given only while keyword translation is active",
    ],
    [
      Option.isNone(supports.signLanguage) || features.has("sign-language"),
      "the sign language is given only while sign language is active",
    ],
    [
      Option.isNone(display.languageOfInterface) || features.has("language-of-interface"),
      "the interface language is given only while language of interface is active",
    ],
    [
      Option.isNone(display.magnification) || features.has("magnification"),
      "the magnification is given only while magnification is active",
    ],
    [
      Option.isNone(display.textAppearance) || features.has("text-appearance"),
      "the text colours are given only while text appearance is active",
    ],
    [
      !Option.exists(
        display.textAppearance,
        (held) => Option.isNone(held.backgroundColor) && Option.isNone(held.fontColor),
      ),
      "given text colours name at least one colour",
    ],
    [
      supports.inputRequirements.size === 0 || features.has("input-requirements"),
      "the input requirement is given only while input requirements is active",
    ],
    [supports.inputRequirements.size <= 1, "the input requirements hold at most one"],
    [
      Option.isNone(supports.toolSettings.calculatorType) || features.has("calculator-on-screen"),
      "the calculator type is given only while the on-screen calculator is active",
    ],
    [
      Option.isNone(supports.toolSettings.highlightColor) || features.has("line-reader"),
      "the highlight colour is given only while the line reader is active",
    ],
    [
      !supports.breaks || features.has("environment"),
      "breaks are on only while environment is active",
    ],
    [
      !supports.longDescriptionVisible || features.has("long-description"),
      "the long description is visible only while long description is active",
    ],
    [
      Option.getOrUndefined(supports.readAloud) ===
        Option.getOrUndefined(Option.map(supports.spoken, (held) => held.readingType)),
      "readAloud is the spoken support's reading type",
    ],
    [
      supports.alternativeText === features.has("alternative-text"),
      "alternativeText is its feature's",
    ],
    [supports.answerMasking === features.has("answer-masking"), "answerMasking is its feature's"],
    [supports.captions === features.has("captions"), "captions is its feature's"],
    [
      supports.display.invertDisplayPolarity === features.has("invert-display-polarity"),
      "invertDisplayPolarity is its feature's",
    ],
    [
      supports.display.keywordEmphasis === features.has("keyword-emphasis"),
      "keywordEmphasis is its feature's",
    ],
    [
      supports.display.layoutSingleColumn === features.has("layout-single-column"),
      "layoutSingleColumn is its feature's",
    ],
  ];

  return facts.find(([holds]) => !holds)?.[1];
};

/**
 * The checks of a {@link PnpSupports}: the checks of {@link SupportsSchema}, and every PNP-only
 * field present, each feature one of the PNP's, each vocabulary value the schema's spelling or an
 * `ext:` value where the vocabulary takes one. A value it decodes is the value it was given, the
 * contract's fields and the PNP's alike.
 *
 * Its PNP-only fields, beside the contract's:
 *
 * - `additionalTestingTime`: `additional-testing-time`'s one option (AfA PNP 3.0 IM §5.6, "Only one
 *   of the available options can be selected"): a multiplier of the set time, a number of minutes,
 *   or unlimited time; none when the feature is not active, or a set activates it and the profile
 *   writes no element of it. Its `replace-access-mode-*` children are not read, as no field reads a
 *   feature's;
 * - `alternativeText` and `captions`: whether the PNP feature of that name is on, which a PNP turns
 *   on by assigning it without `prohibit-set` naming it;
 * - `answerMasking`: whether a Choice's choices start covered, each uncovered by the candidate;
 * - `breaks`: `environment`'s `breaks`;
 * - `catalog`: the contract's catalog narrowed to the predefined supports, the active catalog
 *   features, as a PNP names no `ext:` support;
 * - `display`: every display preference, the contract's three among them;
 * - `longDescriptionVisible`: whether `long-description` is shown rather than hidden visually, the
 *   negation of its `hide-visually`, which defaults to true;
 * - `suppressTts`: whether text-to-speech is suppressed for the whole item, as
 *   `data-qti-suppress-tts` suppresses it for the content it marks;
 * - `tools`: the on-screen tools the PNP asks for;
 * - `atStart`: the features `activate-at-initialization-set` names, which `prohibit-set` never names
 *   (IG §5.3.3): those the profile turns on when the test begins. Each is in `features`, whether or
 *   not the profile assigns it.
 * - `features`: the active features, every feature in `atStart`, and every feature the profile
 *   assigns that neither `activate-as-option-set` nor `prohibit-set` names, the features the
 *   contract has no field for (`item-translation`, `encouragement`) included.
 * - `ignored`: the profile's extension elements, which no field reads, each as `{namespace}local`.
 * - `languages`: the `xml:lang` of each language feature, as written.
 * - `optional`: the features `activate-as-option-set` names that `prohibit-set` does not: those the
 *   test taker may turn on. One that `atStart` also holds is active; any other is off at start and
 *   not in `features`, and its settings are not read, even where the profile assigns it.
 * - `prohibited`: the features of `prohibit-set`.
 */
export const PnpSupportsSchema = Schema.Struct({
  ...supportsFields,
  additionalTestingTime: option(TestingTimeAllowance),
  alternativeText: Schema.Boolean,
  answerMasking: Schema.Boolean,
  atStart: setOf(pnpFeature),
  breaks: Schema.Boolean,
  captions: Schema.Boolean,
  catalog: setOf(Schema.Literals(catalogSupports)),
  display: displayPreferences,
  features: setOf(pnpFeature),
  hazards: setOf(extensible(hazards)),
  ignored: Schema.Array(ignoredName),
  inputRequirements: setOf(extensible(controlFlexibilities)),
  languages: map(Schema.Literals(languageFeatures), Language),
  longDescriptionVisible: Schema.Boolean,
  optional: setOf(pnpFeature),
  prohibited: setOf(pnpFeature),
  spoken: option(spokenPreferences),
  suppressTts: Schema.Boolean,
  toolSettings,
  tools: setOf(Schema.Literals(toolPreferences)),
}).check(Schema.makeFilter(coherent));

/**
 * The supports a PNP asks for: the contract's {@link Supports}, every field of it as the PNP sets
 * it, and the preferences a PNP gives that no renderer reads yet. A `PnpSupports` is a `Supports`,
 * so a host passes it to `<Item>` and `redact` as it is, and they read only the contract's fields.
 *
 * The profile's sets decide which features are active (spec-readings reading `pnp-sets`). A feature
 * `activate-at-initialization-set` names is active whether or not the profile assigns it; a
 * feature the profile assigns is active unless `activate-as-option-set` names it and the
 * at-initialization set does not, which leaves it off at start; and `prohibit-set` wins over both
 * sets and over an assignment: a prohibited feature is in `prohibited` and in no other field, and
 * sets nothing. Only an active feature's settings are read, one the profile gives no element of
 * its own reading with the guide's defaults. Every vocabulary value is in the schema's spelling.
 */
export type PnpSupports = typeof PnpSupportsSchema.Type;

/**
 * Every support off and no PNP preference given: {@link noSupports} with every PNP-only field
 * empty, the value `pnpSupportsOf` reads from an empty profile.
 */
export const noPnpSupports: PnpSupports = {
  ...noSupports,
  additionalTestingTime: Option.none(),
  alternativeText: false,
  answerMasking: false,
  atStart: new Set(),
  breaks: false,
  captions: false,
  catalog: new Set(),
  display: {
    ...noSupports.display,
    invertedColors: Option.none(),
    languageOfInterface: Option.none(),
    layoutSingleColumn: false,
    text: Option.none(),
    textAppearance: Option.none(),
  },
  features: new Set(),
  hazards: new Set(),
  ignored: [],
  inputRequirements: new Set(),
  languages: new Map(),
  longDescriptionVisible: false,
  optional: new Set(),
  prohibited: new Set(),
  spoken: Option.none(),
  suppressTts: false,
  toolSettings: { calculatorType: Option.none(), highlightColor: Option.none() },
  tools: new Set(),
};

/**
 * The features whose listing a predicate holds of, such as those a set names.
 *
 * @param profile The profile.
 * @param holds The predicate.
 * @returns The features, as PNP features.
 */
const listed = (
  profile: AccessForAllPnp,
  holds: (listing: Listing<unknown>) => boolean,
): ReadonlySet<PnpFeature> =>
  new Set(profileFeatures.filter((feature) => holds(profile.features[feature])));

/**
 * The features a profile assigns: each whose element it holds (IG §5.3.3's "assigned to the
 * candidate"), `hazard-avoidance` and `environment`, which no set names, among them.
 *
 * @param profile The profile.
 * @returns The features.
 */
const assignedFeatures = (profile: AccessForAllPnp): ReadonlySet<PnpFeature> =>
  new Set<PnpFeature>([
    ...(profile.hazardAvoidance.length > 0 ? (["hazard-avoidance"] as const) : []),
    ...(Option.isSome(profile.environment) ? (["environment"] as const) : []),
    ...listed(
      profile,
      (listing) => listing._tag === "permitted" && Option.isSome(listing.assigned),
    ),
  ]);

/**
 * The members of one set that another does not hold, without `Set.prototype.difference`, which
 * Firefox ships from 127 and the hosts' browser floor (`@qti-pie/plate/browser-floor`) admits
 * Firefox 126.
 *
 * @param from The set.
 * @param left What to leave out.
 * @returns The members of `from` not in `without`.
 */
const without = <A>(from: ReadonlySet<A>, left: ReadonlySet<A>): ReadonlySet<A> =>
  new Set([...from].filter((member) => !left.has(member)));

/**
 * The braille preferences, with the guide's defaults: refreshable (IG §5.2.2, "The default
 * assumption ... is that braille will be available ... via a refreshable braille display") and
 * grade 2 ("If no grade value is provided, the expectation is that the braille is grade 2").
 *
 * @param braille The profile's braille, none when a set alone activates it.
 * @returns The preferences.
 */
const brailleOf = (braille: Option.Option<Braille>): BraillePreferences => ({
  brailleType: Option.flatMap(braille, (held) => held.brailleType),
  deliveryMode: Option.getOrElse(
    Option.flatMap(braille, (held) => held.deliveryMode),
    () => "refreshable" as const,
  ),
  grade: Option.getOrElse(
    Option.flatMap(braille, (held) => held.grade),
    () => 2 as const,
  ),
  language: Option.flatMap(braille, (held) => held.language),
  mathType: Option.flatMap(braille, (held) => held.mathType),
});

/**
 * The guide's defaults of the spoken preferences a profile omits (IG §5.2.1.4 to §5.2.1.6): a
 * speech rate of 180, a pitch and a volume of 0.5.
 */
const spokenDefaults = {
  pitch: Schema.decodeSync(XsdFloat)(0.5),
  speechRate: Schema.decodeSync(SafeInteger)(180),
  volume: Schema.decodeSync(Volume)(0.5),
} as const;

/**
 * The spoken preferences, with the guide's defaults ({@link spokenDefaults}), the screen reader
 * where a set alone activates the support.
 *
 * @param spoken The profile's spoken support, none when a set alone activates it.
 * @returns The preferences.
 */
const spokenOf = (spoken: Option.Option<Spoken>): SpokenPreferences => ({
  linkIndication: Option.map(spoken, (held) => held.linkIndication),
  pitch: Option.getOrElse(
    Option.flatMap(spoken, (held) => held.pitch),
    () => spokenDefaults.pitch,
  ),
  readingType: Option.match(spoken, {
    onNone: () => "screen-reader" as const,
    onSome: (held) => held.readingType,
  }),
  restrictions: new Set(
    Option.match(spoken, { onNone: () => [], onSome: (held) => held.restrictionTypes }),
  ),
  speechRate: Option.getOrElse(
    Option.flatMap(spoken, (held) => held.speechRate),
    () => spokenDefaults.speechRate,
  ),
  typingEcho: Option.map(spoken, (held) => held.typingEcho),
  volume: Option.getOrElse(
    Option.flatMap(spoken, (held) => held.volume),
    () => spokenDefaults.volume,
  ),
});

/**
 * The text appearance preferences beyond the colours.
 *
 * @param text The profile's text appearance, none when a set alone activates it.
 * @returns The preferences.
 */
const textPreferencesOf = (text: Option.Option<TextAppearance>): TextPreferences => {
  const face = Option.flatMap(text, (held) => held.fontFace);
  const field = (pick: (held: TextAppearance) => Option.Option<XsdFloat>) =>
    Option.flatMap(text, pick);

  return {
    fontNames: Option.match(face, { onNone: () => [], onSome: (held) => held.fontNames }),
    fontSize: Option.map(
      field((held) => held.fontSize),
      (value) =>
        value < fontSizeFactorLimit
          ? ({ kind: "factor", value } as const)
          : ({ kind: "points", value } as const),
    ),
    genericFontFace: Option.map(face, (held) => held.genericFontFace),
    letterSpacing: field((held) => held.letterSpacing),
    lineHeight: field((held) => held.lineHeight),
    lineSpacing: field((held) => held.lineSpacing),
    uniformFontSizing: Option.exists(text, (held) => held.uniformFontSizing),
    wordSpacing: field((held) => held.wordSpacing),
    wordWrapping: Option.exists(text, (held) => held.wordWrapping),
  };
};

/**
 * The zoom amounts a magnification selects, `text`'s before `non-text`'s.
 *
 * @param zoom The selection.
 * @returns Its zoom amounts.
 */
const zoomAmountsOf = (zoom: MagnificationZoom): readonly ZoomAmount[] => {
  switch (zoom._tag) {
    case "all-content": {
      return [zoom.allContent];
    }
    case "text": {
      return [zoom.text];
    }
    case "non-text": {
      return [zoom.nonText];
    }
    case "text-and-non-text": {
      return [zoom.text, zoom.nonText];
    }
  }
};

/**
 * The magnification factor a profile's magnification gives: `all-content`'s zoom amount, else
 * `text`'s, else `non-text`'s, the first that is a finite number above 0.
 *
 * @param magnification The profile's magnification.
 * @returns The factor.
 */
const magnificationOf = (magnification: Option.Option<Magnification>): Option.Option<XsdFloat> =>
  Option.flatMap(
    Option.flatMap(magnification, (held) => held.zoom),
    (zoom) =>
      Option.firstSomeOf(
        zoomAmountsOf(zoom).map((amount) =>
          Option.filter(amount.zoomAmount, (value) => Number.isFinite(value) && value > 0),
        ),
      ),
  );

/**
 * Read a profile into the supports it asks for.
 *
 * The three sets decide which features are active (AfA PNP 3.0 IM §4.1.49 to §4.1.51; spec reading
 * `pnp-sets`): a feature `activate-at-initialization-set` names is active at start, with or
 * without an element of its own, one without reading with the guide's defaults; a feature
 * `activate-as-option-set` names and the at-initialization set does not is available to the
 * candidate and off at start, in `optional` alone, its element's settings unread; a feature the
 * profile assigns and no set names is active. A prohibited feature is listed in `prohibit-set`
 * alone (IG §5.3.3, which the reader holds), so it is in `prohibited` and in no other field.
 * `ignored` names each extension element of the profile, as `{namespace}local`.
 *
 * @param profile The profile.
 * @returns The supports.
 */
export const pnpSupportsOf = (profile: AccessForAllPnp): PnpSupports => {
  const prohibited = listed(profile, (listing) => listing._tag === "prohibited");
  const atStart = listed(
    profile,
    (listing) => listing._tag === "permitted" && listing.atInitialization,
  );
  const optional = listed(profile, (listing) => listing._tag === "permitted" && listing.asOption);
  const features: ReadonlySet<PnpFeature> = new Set([
    ...atStart,
    ...without(assignedFeatures(profile), optional),
  ]);
  const listings = profile.features;
  const active = <A>(feature: PnpFeature, value: Option.Option<A>): Option.Option<A> =>
    features.has(feature) ? value : Option.none();
  const on = <A>(feature: PnpFeature, value: Option.Option<A>): Option.Option<Option.Option<A>> =>
    features.has(feature) ? Option.some(value) : Option.none();
  const appearance = on("text-appearance", assignedOf(listings["text-appearance"]));
  const polarity = on("invert-display-polarity", assignedOf(listings["invert-display-polarity"]));
  const lang = (feature: "item-translation" | "keyword-translation" | "sign-language") =>
    Option.map(active(feature, assignedOf(listings[feature])), (mode) => mode.language);
  const display: DisplayPreferences = {
    invertDisplayPolarity: features.has("invert-display-polarity"),
    invertedColors: Option.map(polarity, (held) => ({
      background: Option.flatMap(held, (colors) => colors.background),
      foreground: Option.flatMap(held, (colors) => colors.foreground),
    })),
    keywordEmphasis: features.has("keyword-emphasis"),
    languageOfInterface: Option.map(
      active("language-of-interface", assignedOf(listings["language-of-interface"])),
      (modes) => modes[0].language,
    ),
    layoutSingleColumn: features.has("layout-single-column"),
    magnification: magnificationOf(active("magnification", assignedOf(listings.magnification))),
    text: Option.map(appearance, textPreferencesOf),
    textAppearance: Option.flatMap(appearance, (held) => {
      const backgroundColor = Option.flatMap(held, (text) => text.backgroundColor);
      const fontColor = Option.flatMap(held, (text) => text.fontColor);

      return Option.isSome(backgroundColor) || Option.isSome(fontColor)
        ? Option.some({ backgroundColor, fontColor })
        : Option.none();
    }),
  };
  const spoken = Option.map(on("spoken", assignedOf(listings.spoken)), spokenOf);
  const itemTranslation = lang("item-translation");

  return {
    additionalTestingTime: Option.map(
      active("additional-testing-time", assignedOf(listings["additional-testing-time"])),
      (held) => held.allowance,
    ),
    alternativeText: features.has("alternative-text"),
    answerMasking: features.has("answer-masking"),
    atStart,
    braille: Option.map(on("braille", assignedOf(listings.braille)), brailleOf),
    breaks: Option.getOrElse(
      Option.flatMap(
        active("environment", profile.environment),
        (environment) => environment.breaks,
      ),
      () => false,
    ),
    captions: features.has("captions"),
    catalog: new Set(
      catalogSupports.filter((support): support is CatalogSupport => features.has(support)),
    ),
    display,
    features,
    hazards: new Set(features.has("hazard-avoidance") ? profile.hazardAvoidance : []),
    ignored: profile.extensions.map((extension) => `{${extension.namespace}}${extension.local}`),
    inputRequirements: new Set(
      Option.toArray(active("input-requirements", assignedOf(listings["input-requirements"]))),
    ),
    keywordTranslationLanguage: lang("keyword-translation"),
    languages: new Map(
      Option.match(itemTranslation, {
        onNone: () => [],
        onSome: (tag) => [["item-translation", tag] as const],
      }),
    ),
    longDescriptionVisible: Option.exists(
      active("long-description", assignedOf(listings["long-description"])),
      (held) => !held.hideVisually,
    ),
    optional,
    prohibited,
    readAloud: Option.map(spoken, (held) => held.readingType),
    signLanguage: lang("sign-language"),
    spoken,
    suppressTts: false,
    toolSettings: {
      calculatorType: Option.flatMap(
        active("calculator-on-screen", assignedOf(listings["calculator-on-screen"])),
        (held) => held.calculatorType,
      ),
      highlightColor: Option.flatMap(
        active("line-reader", assignedOf(listings["line-reader"])),
        (held) => held.highlightColor,
      ),
    },
    tools: new Set(toolPreferences.filter((tool): tool is ToolPreference => features.has(tool))),
  };
};

/**
 * The one JSON form of a {@link PnpSupports}, as a codec: its encoded side is the JSON a server
 * sends, every set a sorted array of its members, each once, every option its value or `null`,
 * every map an object, the field names the Schema's own; its decoded side is the value.
 */
export const PnpSupportsJson = Schema.toCodecJson(PnpSupportsSchema);

/**
 * Encode supports into their one JSON form.
 *
 * @param supports The supports, as {@link pnpSupportsOf} reads them or a host builds them.
 * @returns Their JSON form, for `JSON.stringify`.
 */
export const pnpSupportsJson = (supports: PnpSupports): Schema.Json =>
  Schema.encodeSync(PnpSupportsJson)(supports);

/**
 * Decode supports from their one JSON form, as `JSON.parse` gives it. It reads only the form
 * {@link pnpSupportsJson} writes: a property the form does not name, a set's members unsorted or
 * one twice, an option written other than as its value or `null`, or a value
 * {@link PnpSupportsSchema} refuses fails, naming its path.
 *
 * @param json The JSON value.
 * @returns The supports, or the refusal.
 */
export const pnpSupportsFromJson = (
  json: unknown,
): Result.Result<PnpSupports, Schema.SchemaError> =>
  Schema.decodeUnknownResult(PnpSupportsJson)(json, { onExcessProperty: "error" });
