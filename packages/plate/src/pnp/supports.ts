/**
 * The supports a candidate's AfA PNP 3.0 profile asks for: {@link pnpSupportsOf} turns the one
 * typed profile `@qti-pie/afa-pnp` reads (`readPnpDocument`, and `profileFor` for a records file)
 * into the {@link PnpSupports} a host passes `<Item>` and `redact`.
 *
 * The profile is already the specification's: every value in the schema's spelling, every law
 * held. What this module adds is plate's reading of it: which features are active (reading
 * `pnp-sets`), and the guide's defaults for a preference the profile leaves out (IG §5.2.1.4 to
 * §5.2.1.6, §5.2.2).
 *
 * @module
 */
import { Option } from "effect";
import type { AccessForAllPnp, Braille, Spoken, TextAppearance } from "@qti-pie/afa-pnp/model.ts";
import { assigns } from "@qti-pie/afa-pnp/model.ts";
import { catalogSupports, pnpFeatures, toolPreferences } from "#plate/supports.ts";
import type {
  BraillePreferences,
  CatalogSupport,
  DisplayPreferences,
  PnpFeature,
  PnpSupports,
  SpokenPreferences,
  TextPreferences,
  ToolPreference,
} from "#plate/supports.ts";

/**
 * A `font-size` under this value is a factor; any other is points.
 */
const fontSizeFactorLimit = 4;

/**
 * The features a profile assigns: each whose element it holds (`assigns`, IG §5.3.3's "assigned to
 * the candidate"), `hazard-avoidance` and `environment`, which no set names, among them.
 *
 * @param profile The profile.
 * @returns The features.
 */
const assignedOf = (profile: AccessForAllPnp): ReadonlySet<PnpFeature> =>
  new Set(
    pnpFeatures.filter((feature) => {
      if (feature === "hazard-avoidance") {
        return profile.hazardAvoidance.length > 0;
      }

      if (feature === "environment") {
        return Option.isSome(profile.environment);
      }

      return assigns(profile, feature);
    }),
  );

/**
 * The features a set names, none for an absent set.
 *
 * @param set The set.
 * @returns Its features, as PNP features.
 */
const namedBy = (set: AccessForAllPnp["prohibitSet"]): ReadonlySet<PnpFeature> =>
  new Set(
    Option.match(set, {
      onNone: () => [],
      onSome: (held) => held.features,
    }),
  );

/**
 * The members of one set that another does not hold, without Node 22's `Set.prototype.difference`
 * (a host runs plate on Node 20).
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
 * The spoken preferences, with the guide's defaults: a speech rate of 180, a pitch and a volume of
 * 0.5 (IG §5.2.1.4 to §5.2.1.6), the screen reader where a set alone activates the support.
 *
 * @param spoken The profile's spoken support, none when a set alone activates it.
 * @returns The preferences.
 */
const spokenOf = (spoken: Option.Option<Spoken>): SpokenPreferences => ({
  linkIndication: Option.map(spoken, (held) => held.linkIndication),
  pitch: Option.getOrElse(
    Option.flatMap(spoken, (held) => held.pitch),
    () => 0.5,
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
    () => 180,
  ),
  typingEcho: Option.map(spoken, (held) => held.typingEcho),
  volume: Option.getOrElse(
    Option.flatMap(spoken, (held) => held.volume),
    () => 0.5,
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
  const field = (pick: (held: TextAppearance) => Option.Option<number>) =>
    Option.flatMap(text, pick);

  return {
    fontNames: Option.match(face, { onNone: () => [], onSome: (held) => held.fontNames }),
    fontSize: Option.map(
      field((held) => held.fontSize),
      (value) => ({
        kind: value < fontSizeFactorLimit ? ("factor" as const) : ("points" as const),
        value,
      }),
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
 * The magnification factor a profile's magnification gives: `all-content`'s zoom amount, else
 * `text`'s, else `non-text`'s, the first that is a finite number above 0.
 *
 * @param magnification The profile's magnification.
 * @returns The factor.
 */
const magnificationOf = (magnification: AccessForAllPnp["magnification"]): Option.Option<number> =>
  Option.flatMap(
    Option.flatMap(magnification, (held) => held.zoom),
    (zoom) =>
      Option.firstSomeOf(
        (zoom._tag === "all-content"
          ? [Option.some(zoom.allContent)]
          : [zoom.text, zoom.nonText]
        ).map((amount) =>
          Option.filter(
            Option.flatMap(amount, (held) => held.zoomAmount),
            (value) => Number.isFinite(value) && value > 0,
          ),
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
  const prohibited = namedBy(profile.prohibitSet);
  const atStart = without(namedBy(profile.activateAtInitializationSet), prohibited);
  const optional = without(namedBy(profile.activateAsOptionSet), prohibited);
  const features: ReadonlySet<PnpFeature> = new Set([
    ...atStart,
    ...without(without(assignedOf(profile), optional), prohibited),
  ]);
  const active = <A>(feature: PnpFeature, value: Option.Option<A>): Option.Option<A> =>
    features.has(feature) ? value : Option.none();
  const on = <A>(feature: PnpFeature, value: Option.Option<A>): Option.Option<Option.Option<A>> =>
    features.has(feature) ? Option.some(value) : Option.none();
  const textAppearance = on("text-appearance", profile.textAppearance);
  const polarity = on("invert-display-polarity", profile.invertDisplayPolarity);
  const lang = (feature: "item-translation" | "keyword-translation" | "sign-language") =>
    Option.map(active(feature, profile.languages[feature]), (mode) => mode.language);
  const display: DisplayPreferences = {
    invertDisplayPolarity: features.has("invert-display-polarity"),
    invertedColors: Option.map(polarity, (held) => ({
      background: Option.flatMap(held, (colors) => colors.background),
      foreground: Option.flatMap(held, (colors) => colors.foreground),
    })),
    keywordEmphasis: features.has("keyword-emphasis"),
    languageOfInterface: features.has("language-of-interface")
      ? Option.map(Option.fromNullishOr(profile.languageOfInterface[0]), (mode) => mode.language)
      : Option.none(),
    layoutSingleColumn: features.has("layout-single-column"),
    magnification: magnificationOf(active("magnification", profile.magnification)),
    text: Option.map(textAppearance, textPreferencesOf),
    textAppearance: Option.flatMap(textAppearance, (held) => {
      const backgroundColor = Option.flatMap(held, (text) => text.backgroundColor);
      const fontColor = Option.flatMap(held, (text) => text.fontColor);

      return Option.isSome(backgroundColor) || Option.isSome(fontColor)
        ? Option.some({ backgroundColor, fontColor })
        : Option.none();
    }),
  };
  const spoken = Option.map(on("spoken", profile.spoken), spokenOf);
  const itemTranslation = lang("item-translation");

  return {
    alternativeText: features.has("alternative-text"),
    answerMasking: features.has("answer-masking"),
    atStart,
    braille: Option.map(on("braille", profile.braille), brailleOf),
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
      Option.toArray(active("input-requirements", profile.inputRequirements)),
    ),
    keywordTranslationLanguage: lang("keyword-translation"),
    languages: new Map(
      Option.match(itemTranslation, {
        onNone: () => [],
        onSome: (tag) => [["item-translation", tag] as const],
      }),
    ),
    longDescriptionVisible: Option.exists(
      active("long-description", profile.longDescription),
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
        active("calculator-on-screen", profile.calculatorOnScreen),
        (held) => held.calculatorType,
      ),
      highlightColor: Option.flatMap(
        active("line-reader", profile.lineReader),
        (held) => held.highlightColor,
      ),
    },
    tools: new Set(toolPreferences.filter((tool): tool is ToolPreference => features.has(tool))),
  };
};
