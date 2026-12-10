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
 * polarity). A host fills it from a PNP ({@link supportsOf} of what {@link pnpSupportsOf} reads),
 * from a testing program's choice for every candidate, or by hand.
 *
 * {@link PnpSupports} is everything a PNP asks for, as {@link pnpSupportsOf} reads it from the
 * profile `read.ts` reads (reading `pnp-sets`): each of the 38 features in one state, unstated,
 * available to the candidate, prohibited, or active with the settings its class gives
 * ({@link FeatureState}, {@link ToggleState}); whether breaks are allowed; the hazards to avoid;
 * and the extension elements no field reads. A state holds exactly its own fields, so a prohibited
 * feature has no settings and an active one has all of its own, and every value of the type is one
 * a profile reads into.
 *
 * Each type is its Schema's, and a value either Schema decodes is the value it was given:
 * {@link SupportsSchema} checks a value a host built, such as one cast from untyped code, before it
 * reaches a page, and {@link PnpSupportsSchema} checks a {@link PnpSupports}. A {@link PnpSupports}
 * has one JSON form, which a server writes with {@link pnpSupportsJson} and a player reads with
 * {@link pnpSupportsFromJson}: every set a sorted array of its members, each once; every option its
 * value or `null`; every state an object tagged by its `_tag`; the field names the Schema's own.
 * Its decode reads only the form its encode writes: a property it does not name, an unsorted or
 * repeated set member, or a value the Schema refuses is refused.
 *
 * @module
 */
import { regex } from "arkregex";
import { Option, Result, Schema, SchemaTransformation } from "effect";
import type {
  AccessForAllPnp,
  Braille,
  Feature,
  LanguageMode,
  Listing,
  MagnificationZoom,
  Spoken,
  TextAppearance,
  ZoomAmount,
} from "#afa-pnp/model.ts";
import {
  ControlFlexibilityValue,
  ExtensionString,
  FontFace,
  HazardValue,
  Hex,
  Language,
  LocalName,
  RestrictionType,
  SafeInteger,
  TestingTimeAllowance,
  Volume,
  XsdFloat,
  assignmentOf,
  brailleTypes,
  calculatorTypes,
  deliveryModes,
  grades,
  linkIndications,
  mathTypes,
  readingTypes,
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
 * Whether each member of an array comes before the one after it, in the order of their UTF-16
 * code units, the order `Array.prototype.sort` gives strings: the members sorted, each once.
 *
 * @param members The members.
 * @returns Whether they are sorted, each once.
 */
const sortedOnce = (members: readonly string[]): boolean =>
  members.every((member, at) => members.slice(at + 1, at + 2).every((next) => member < next));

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
 * A value of a PNP vocabulary, or an `ext:` extension of it.
 *
 * @param values The vocabulary's values.
 * @returns The Schema of a value or an extension.
 */
const extensible = <const Values extends readonly string[]>(values: Values) =>
  Schema.Union([Schema.Literals(values), ExtensionString]);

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
 * The pattern of `SupportExtStringDType`, `(ext:)[a-zA-Z0-9_\.\-]+` (the ASI XSD), anchored.
 */
const supportExtensionPattern = regex("^ext:[a-zA-Z0-9_.-]+$", "u");

/**
 * A catalog support outside the predefined vocabulary, named by the `ext:` convention in the form a
 * card's `support` takes, `SupportExtStringDType`'s pattern `(ext:)[a-zA-Z0-9_\.\-]+` (the ASI
 * XSD), so a host enables no support no card can name.
 */
export const ExtensionSupport = Schema.TemplateLiteral(["ext:", Schema.String])
  .check(Schema.isPattern(supportExtensionPattern))
  .pipe(Schema.brand("ExtensionSupport"));

/**
 * A catalog support named by the `ext:` convention.
 */
export type ExtensionSupport = typeof ExtensionSupport.Type;

/**
 * A magnification factor: a zoom amount (IM §7.6.1, an `xs:float`) that is a finite number above 0,
 * the amounts a magnification is read as.
 */
export const ZoomFactor = XsdFloat.check(Schema.isFinite(), Schema.isGreaterThan(0)).pipe(
  Schema.brand("ZoomFactor"),
);

/**
 * A magnification factor, finite and above 0.
 */
export type ZoomFactor = typeof ZoomFactor.Type;

/**
 * The `braille` feature's settings (IM §5.7): its braille type, delivery mode, grade, language and
 * math type, the delivery mode and grade the guide's defaults where the profile gives none.
 */
const braillePreferences = Schema.Struct({
  brailleType: option(extensible(brailleTypes)),
  deliveryMode: Schema.Literals(deliveryModes),
  grade: Schema.Literals(grades),
  language: option(Language),
  mathType: option(extensible(mathTypes)),
});

/**
 * The checks of a {@link Supports}: every field present, each catalog support predefined or an
 * {@link ExtensionSupport}, each braille value the schema's spelling or an `ext:` value where the
 * vocabulary takes one, each magnification a {@link ZoomFactor}. A value it decodes is the value
 * it was given. Its fields, which the catalog cards (`#plate/content/catalog-info.ts`) read each
 * but the display, which `<Item>` and the low-vision rule read:
 *
 * - `braille`: the braille support's preferences, none when it is off; a card entry's
 *   `data-braille-type` is matched against its braille type;
 * - `catalog`: the catalog supports enabled, predefined or `ext:`; a card naming one shows its
 *   content;
 * - `display`: the display preferences the contract carries: keyword emphasis, which `<Item>` writes
 *   on the item's root, and the magnification factor (none for no magnification) and inverted
 *   display polarity, which show low-vision indications (reading `pnp-low-vision`, `carriedClass`
 *   in `#plate/vocabulary.ts`);
 * - `keywordTranslationLanguage`: the language of `keyword-translation`, its `xml:lang` as written,
 *   none when the feature is off or names none; a keyword-translation card entry's `xml:lang` is
 *   matched against it;
 * - `readAloud`: the spoken support's reading type, none when the spoken support is off;
 * - `signLanguage`: the sign language chosen, `sign-language`'s `xml:lang` as written (a BCP 47 tag
 *   such as `ase`), none when the feature is off or names none; a sign-language card entry's
 *   `xml:lang` is matched against it.
 */
export const SupportsSchema = Schema.Struct({
  braille: option(braillePreferences),
  catalog: setOf(Schema.Union([Schema.Literals(catalogSupports), ExtensionSupport])),
  display: Schema.Struct({
    invertDisplayPolarity: Schema.Boolean,
    keywordEmphasis: Schema.Boolean,
    magnification: option(ZoomFactor),
  }),
  keywordTranslationLanguage: option(Language),
  readAloud: option(Schema.Literals(readingTypes)),
  signLanguage: option(Language),
});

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
 * A `font-size` under this value is a factor; any other is points.
 */
const fontSizeFactorLimit = 4;

/**
 * A `font-size` as the document gives it: the information model's points (IM §5.18.3) or the
 * guide's factor "relative to the base font size" (IG §5.2.9.7.4). A value under 4 is a factor, any
 * other is points, NaN among them, since no readable text is 3 points tall and no candidate asks
 * for text 4 times the base.
 */
const FontSize = Schema.Union([
  Schema.TaggedStruct("factor", {
    value: XsdFloat.check(
      Schema.makeFilter((value: number) =>
        value < fontSizeFactorLimit ? undefined : "a factor is under 4; 4 and above is points",
      ),
    ).pipe(Schema.brand("FontSizeFactor")),
  }),
  Schema.TaggedStruct("points", {
    value: XsdFloat.check(
      Schema.makeFilter((value: number) =>
        value < fontSizeFactorLimit ? "a size under 4 is a factor, not points" : undefined,
      ),
    ).pipe(Schema.brand("FontSizePoints")),
  }),
]);

/**
 * The `text-appearance` feature's settings: each child of TextAppearance as the profile gives it
 * (IM §5.18.1 to §5.18.10), the font size read as a factor or points.
 */
const textPreferences = Schema.Struct({
  backgroundColor: option(Hex),
  fontColor: option(Hex),
  fontFace: option(FontFace),
  fontSize: option(FontSize),
  letterSpacing: option(XsdFloat),
  lineHeight: option(XsdFloat),
  lineSpacing: option(XsdFloat),
  uniformFontSizing: Schema.Boolean,
  wordSpacing: option(XsdFloat),
  wordWrapping: Schema.Boolean,
});

/**
 * The settings of a `spoken` element (IM §5.17): its reading type, link indication and typing
 * echo, each [1], its restrictions, and its pitch, speech rate and volume, the guide's defaults
 * where the profile gives none (IG §5.2.1.4 to §5.2.1.6).
 */
const spokenPreferences = Schema.Struct({
  linkIndication: Schema.Literals(linkIndications),
  pitch: XsdFloat,
  readingType: Schema.Literals(readingTypes),
  restrictions: setOf(RestrictionType),
  speechRate: SafeInteger,
  typingEcho: Schema.Literals(typingEchoes),
  volume: Volume,
});

/**
 * The states of a feature the profile does not turn on (reading `pnp-sets`): `unstated`, which the
 * profile states nothing of, neither assigning it nor naming it in a set (reading
 * `afa-pnp-unstated`); `available`, which `activate-as-option-set` names and
 * `activate-at-initialization-set` does not, so the candidate may turn it on and it is off at
 * start; and `prohibited`, which `prohibit-set` names (IG §5.3.3).
 */
const off = [
  Schema.TaggedStruct("unstated", {}),
  Schema.TaggedStruct("available", {}),
  Schema.TaggedStruct("prohibited", {}),
] as const;

/**
 * The Schema of a {@link ToggleState}.
 */
const toggle = Schema.Union([...off, Schema.TaggedStruct("active", { asOption: Schema.Boolean })]);

/**
 * The state of a feature whose element holds nothing a reader of supports reads, one of the
 * fifteen ReplacesAccessMode supports (their `replace-access-mode-*` children unread) or the nine
 * Empty tools: unstated, available, prohibited, or `active`, which the profile turns on, and
 * `asOption` whether `activate-as-option-set` names it too.
 */
export type ToggleState = typeof toggle.Type;

/**
 * The Schema of a {@link FeatureState} of the given settings.
 *
 * @param settings The settings' Schema.
 * @returns The state's Schema.
 */
const configured = <S extends Schema.Top>(settings: S) =>
  Schema.Union([...off, Schema.TaggedStruct("active", { asOption: Schema.Boolean, settings })]);

/**
 * The state of a feature whose element holds settings: unstated, available, prohibited, or
 * `active`, which the profile turns on, `asOption` whether `activate-as-option-set` names it too,
 * and `settings` the settings its element gives, read with the guide's defaults where the profile
 * gives no element of its own.
 */
export type FeatureState<Settings> =
  | { readonly _tag: "unstated" }
  | { readonly _tag: "available" }
  | { readonly _tag: "prohibited" }
  | { readonly _tag: "active"; readonly asOption: boolean; readonly settings: Settings };

/**
 * The settings of an active feature, none while it is off.
 *
 * @param state The feature's state.
 * @returns Its settings.
 */
export const activeSettings = <Settings>(
  state: FeatureState<Settings>,
): Option.Option<Settings> => {
  switch (state._tag) {
    case "unstated":
    case "available":
    case "prohibited": {
      return Option.none();
    }
    case "active": {
      return Option.some(state.settings);
    }
  }
};

/**
 * The state of each feature, by its name. A feature whose element holds settings has them in its
 * active state, each as exact as its class:
 *
 * - `additional-testing-time`: its one option (IM §5.6, "Only one of the available options can be
 *   selected"), none where a set activates it and the profile writes no element of it;
 * - `braille`: its preferences, refreshable and grade 2 where the profile gives none (IG §5.2.2);
 * - `calculator-on-screen`: its calculator type, none where it names none;
 * - `input-requirements`: its one input system (IM §4.1.6), none where it has no element;
 * - `invert-display-polarity`: its background and foreground colours, each none where not given;
 * - `item-translation`, `keyword-translation` and `sign-language`: the language its `xml:lang` names,
 *   and `language-of-interface` the first one's, none where it has no element;
 * - `line-reader`: its highlight colour, none where not given;
 * - `long-description`: whether it is `visible`, the negation of its `hide-visually`, which defaults
 *   to true;
 * - `magnification`: the first of its zoom amounts, `all-content`'s, then `text`'s, then
 *   `non-text`'s, that is a {@link ZoomFactor}, none where none is;
 * - `spoken`: its preferences, none where it has no element, which reads as the screen reader;
 * - `text-appearance`: its settings, none or false each where not given.
 */
const features = Schema.Struct({
  "additional-directions": toggle,
  "additional-testing-time": configured(option(TestingTimeAllowance)),
  "alternative-text": toggle,
  "answer-masking": toggle,
  "audio-description": toggle,
  braille: configured(braillePreferences),
  "calculator-on-screen": configured(option(extensible(calculatorTypes))),
  captions: toggle,
  "dictionary-on-screen": toggle,
  encouragement: toggle,
  "glossary-on-screen": toggle,
  "high-contrast": toggle,
  "homophone-checker-on-screen": toggle,
  "input-requirements": configured(option(ControlFlexibilityValue)),
  "invert-display-polarity": configured(
    Schema.Struct({ background: option(Hex), foreground: option(Hex) }),
  ),
  "item-translation": configured(option(Language)),
  "keyboard-directions": toggle,
  "keyword-emphasis": toggle,
  "keyword-translation": configured(option(Language)),
  "language-of-interface": configured(option(Language)),
  "layout-single-column": toggle,
  "line-reader": configured(option(Hex)),
  "linguistic-guidance": toggle,
  "long-description": configured(Schema.Struct({ visible: Schema.Boolean })),
  magnification: configured(option(ZoomFactor)),
  "note-taking-on-screen": toggle,
  "outliner-on-screen": toggle,
  "peer-interaction-on-screen": toggle,
  "sign-language": configured(option(Language)),
  "simplified-graphics": toggle,
  "simplified-language-portions": toggle,
  "spell-checker-on-screen": toggle,
  spoken: configured(option(spokenPreferences)),
  tactile: toggle,
  "text-appearance": configured(textPreferences),
  "thesaurus-on-screen": toggle,
  transcript: toggle,
  "visual-organizer-on-screen": toggle,
} satisfies { readonly [F in Feature]: Schema.Top });

/**
 * The checks of a {@link PnpSupports}: every field present, each state one of its feature's, each
 * vocabulary value the schema's spelling or an `ext:` value where the vocabulary takes one, each
 * leaf of its model type. A value it decodes is the value it was given. Its fields:
 *
 * - `breaks`: whether the candidate may take breaks, `environment`'s `breaks` (IM §5.8.5), none where
 *   the profile holds no environment or its environment does not say;
 * - `features`: each feature's state (reading `pnp-sets`);
 * - `hazards`: the hazards to avoid (IM §4.1.5);
 * - `ignored`: the profile's extension elements (IM §4.1.52), which no field reads, each by its local
 *   name and namespace, in document order.
 */
export const PnpSupportsSchema = Schema.Struct({
  breaks: option(Schema.Boolean),
  features,
  hazards: setOf(HazardValue),
  ignored: Schema.Array(Schema.Struct({ local: LocalName, namespace: Schema.String })),
});

/**
 * The supports a PNP asks for, every feature in the state the profile's sets and elements give it.
 * {@link supportsOf} gives the {@link Supports} a host passes to `<Item>` and `redact`.
 */
export type PnpSupports = typeof PnpSupportsSchema.Type;

/**
 * The state a profile's listing of a feature gives it (reading `pnp-sets`): a feature
 * `activate-at-initialization-set` names is active, with or without an element of its own; one
 * `activate-as-option-set` names and the at-initialization set does not is available, its element's
 * settings unread; one the profile assigns and no set names is active, which is every other
 * permitted listing (`Permitted`, `#afa-pnp/model.ts`); one `prohibit-set` names is prohibited,
 * which the reader holds is its only listing (IG §5.3.3); and one the profile states nothing of is
 * unstated.
 *
 * @param listing The listing.
 * @returns The state.
 */
const toggleOf = <Held>(listing: Listing<Held>): ToggleState => {
  switch (listing._tag) {
    case "unstated": {
      return { _tag: "unstated" };
    }
    case "prohibited": {
      return { _tag: "prohibited" };
    }
    case "permitted": {
      if (listing.atInitialization) {
        return { _tag: "active", asOption: listing.asOption };
      }

      if (listing.asOption) {
        return { _tag: "available" };
      }

      return { _tag: "active", asOption: false };
    }
  }
};

/**
 * The state a profile's listing of a feature gives it ({@link toggleOf}), the settings of an
 * active one read from its element.
 *
 * @param listing The listing.
 * @param settingsOf The settings of the element, none where the profile gives none.
 * @returns The state.
 */
const configuredOf = <Held, Settings>(
  listing: Listing<Held>,
  settingsOf: (assigned: Option.Option<Held>) => Settings,
): FeatureState<Settings> => {
  const state = toggleOf(listing);

  switch (state._tag) {
    case "unstated":
    case "available":
    case "prohibited": {
      return state;
    }
    case "active": {
      const assignment = assignmentOf(listing);

      return {
        ...state,
        settings: settingsOf(
          assignment._tag === "assigned" ? Option.some(assignment.element) : Option.none(),
        ),
      };
    }
  }
};

/**
 * The braille preferences, with the guide's defaults: refreshable (IG §5.2.2, "The default
 * assumption ... is that braille will be available ... via a refreshable braille display") and
 * grade 2 ("If no grade value is provided, the expectation is that the braille is grade 2").
 *
 * @param braille The profile's braille, none when a set alone activates it.
 * @returns The preferences.
 */
const brailleOf = (braille: Option.Option<Braille>): typeof braillePreferences.Type => ({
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
 * The spoken preferences of a `spoken` element, with the guide's defaults
 * ({@link spokenDefaults}).
 *
 * @param spoken The element.
 * @returns The preferences.
 */
const spokenOf = (spoken: Spoken): typeof spokenPreferences.Type => ({
  linkIndication: spoken.linkIndication,
  pitch: Option.getOrElse(spoken.pitch, () => spokenDefaults.pitch),
  readingType: spoken.readingType,
  restrictions: new Set(spoken.restrictionTypes),
  speechRate: Option.getOrElse(spoken.speechRate, () => spokenDefaults.speechRate),
  typingEcho: spoken.typingEcho,
  volume: Option.getOrElse(spoken.volume, () => spokenDefaults.volume),
});

/**
 * A `font-size` read as a factor or points, the one place a {@link FontSize} is made.
 *
 * @param value The size as written.
 * @returns The size.
 */
const fontSizeOf = (value: XsdFloat): typeof FontSize.Type =>
  Schema.decodeSync(FontSize)({ _tag: value < fontSizeFactorLimit ? "factor" : "points", value });

/**
 * The text appearance settings.
 *
 * @param text The profile's text appearance, none when a set alone activates it.
 * @returns The settings.
 */
const textPreferencesOf = (text: Option.Option<TextAppearance>): typeof textPreferences.Type => {
  const field = <A>(pick: (held: TextAppearance) => Option.Option<A>) => Option.flatMap(text, pick);

  return {
    backgroundColor: field((held) => held.backgroundColor),
    fontColor: field((held) => held.fontColor),
    fontFace: field((held) => held.fontFace),
    fontSize: Option.map(
      field((held) => held.fontSize),
      fontSizeOf,
    ),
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
 * The magnification factor a selection gives: the first of its zoom amounts that is a
 * {@link ZoomFactor}.
 *
 * @param zoom The selection.
 * @returns The factor, none where no zoom amount is one.
 */
const zoomFactorOf = (zoom: MagnificationZoom): Option.Option<ZoomFactor> =>
  Option.firstSomeOf(
    zoomAmountsOf(zoom).map((amount) =>
      Option.flatMap(amount.zoomAmount, (value) => Schema.decodeOption(ZoomFactor)(value)),
    ),
  );

/**
 * The language a LanguageMode element names.
 *
 * @param mode The element, none where the profile gives none.
 * @returns Its language.
 */
const languageOf = (mode: Option.Option<LanguageMode>): Option.Option<Language> =>
  Option.map(mode, (held) => held.language);

/**
 * Read a profile into the supports it asks for: each feature's state from its listing (reading
 * `pnp-sets`), an active feature's settings from its element, with the guide's defaults where it
 * has none; `breaks` from the environment; the hazards to avoid; and each extension element's
 * name.
 *
 * @param profile The profile.
 * @returns The supports.
 */
export const pnpSupportsOf = (profile: AccessForAllPnp): PnpSupports => {
  const listings = profile.features;

  return {
    breaks: Option.flatMap(profile.environment, (environment) => environment.breaks),
    features: {
      "additional-directions": toggleOf(listings["additional-directions"]),
      "additional-testing-time": configuredOf(listings["additional-testing-time"], (held) =>
        Option.map(held, (time) => time.allowance),
      ),
      "alternative-text": toggleOf(listings["alternative-text"]),
      "answer-masking": toggleOf(listings["answer-masking"]),
      "audio-description": toggleOf(listings["audio-description"]),
      braille: configuredOf(listings.braille, brailleOf),
      "calculator-on-screen": configuredOf(listings["calculator-on-screen"], (held) =>
        Option.flatMap(held, (calculator) => calculator.calculatorType),
      ),
      captions: toggleOf(listings.captions),
      "dictionary-on-screen": toggleOf(listings["dictionary-on-screen"]),
      encouragement: toggleOf(listings.encouragement),
      "glossary-on-screen": toggleOf(listings["glossary-on-screen"]),
      "high-contrast": toggleOf(listings["high-contrast"]),
      "homophone-checker-on-screen": toggleOf(listings["homophone-checker-on-screen"]),
      "input-requirements": configuredOf(listings["input-requirements"], (held) => held),
      "invert-display-polarity": configuredOf(listings["invert-display-polarity"], (held) => ({
        background: Option.flatMap(held, (colors) => colors.background),
        foreground: Option.flatMap(held, (colors) => colors.foreground),
      })),
      "item-translation": configuredOf(listings["item-translation"], languageOf),
      "keyboard-directions": toggleOf(listings["keyboard-directions"]),
      "keyword-emphasis": toggleOf(listings["keyword-emphasis"]),
      "keyword-translation": configuredOf(listings["keyword-translation"], languageOf),
      "language-of-interface": configuredOf(listings["language-of-interface"], (held) =>
        Option.map(held, (modes) => modes[0].language),
      ),
      "layout-single-column": toggleOf(listings["layout-single-column"]),
      "line-reader": configuredOf(listings["line-reader"], (held) =>
        Option.flatMap(held, (reader) => reader.highlightColor),
      ),
      "linguistic-guidance": toggleOf(listings["linguistic-guidance"]),
      "long-description": configuredOf(listings["long-description"], (held) => ({
        visible: Option.exists(held, (description) => !description.hideVisually),
      })),
      magnification: configuredOf(listings.magnification, (held) =>
        Option.flatMap(
          Option.flatMap(held, (magnification) => magnification.zoom),
          zoomFactorOf,
        ),
      ),
      "note-taking-on-screen": toggleOf(listings["note-taking-on-screen"]),
      "outliner-on-screen": toggleOf(listings["outliner-on-screen"]),
      "peer-interaction-on-screen": toggleOf(listings["peer-interaction-on-screen"]),
      "sign-language": configuredOf(listings["sign-language"], languageOf),
      "simplified-graphics": toggleOf(listings["simplified-graphics"]),
      "simplified-language-portions": toggleOf(listings["simplified-language-portions"]),
      "spell-checker-on-screen": toggleOf(listings["spell-checker-on-screen"]),
      spoken: configuredOf(listings.spoken, (held) => Option.map(held, spokenOf)),
      tactile: toggleOf(listings.tactile),
      "text-appearance": configuredOf(listings["text-appearance"], textPreferencesOf),
      "thesaurus-on-screen": toggleOf(listings["thesaurus-on-screen"]),
      transcript: toggleOf(listings.transcript),
      "visual-organizer-on-screen": toggleOf(listings["visual-organizer-on-screen"]),
    },
    hazards: new Set(profile.hazardAvoidance),
    ignored: profile.extensions.map((extension) => ({
      local: extension.local,
      namespace: extension.namespace,
    })),
  };
};

/**
 * The supports a host enables for what a PNP asks for: the catalog supports whose feature is
 * active; braille's preferences, the keyword translation and sign languages and the magnification
 * factor of their active features; the reading type of the active spoken support, the screen
 * reader where it has no element of its own (`reading-type`'s default, XSD `SpokenDType`); and
 * keyword emphasis and inverted display polarity on while their features are active.
 *
 * @param supports What the PNP asks for.
 * @returns The supports.
 */
export const supportsOf = (supports: PnpSupports): Supports => {
  const held = supports.features;

  return {
    braille: activeSettings(held.braille),
    catalog: new Set(catalogSupports.filter((support) => held[support]._tag === "active")),
    display: {
      invertDisplayPolarity: held["invert-display-polarity"]._tag === "active",
      keywordEmphasis: held["keyword-emphasis"]._tag === "active",
      magnification: Option.flatten(activeSettings(held.magnification)),
    },
    keywordTranslationLanguage: Option.flatten(activeSettings(held["keyword-translation"])),
    readAloud: Option.map(activeSettings(held.spoken), (spoken) =>
      Option.match(spoken, {
        onNone: () => "screen-reader" as const,
        onSome: (preferences) => preferences.readingType,
      }),
    ),
    signLanguage: Option.flatten(activeSettings(held["sign-language"])),
  };
};

/**
 * The one JSON form of a {@link PnpSupports}, as a codec: its encoded side is the JSON a server
 * sends, its decoded side the value.
 */
const PnpSupportsJson = Schema.toCodecJson(PnpSupportsSchema);

/**
 * Encode supports into their one JSON form.
 *
 * @param supports The supports, as {@link pnpSupportsOf} reads them or a Schema decodes them.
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
