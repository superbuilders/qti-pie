/**
 * Plate's colour vocabulary: the closed set of renderer classes (`rendererClasses` in
 * `#plate/vocabulary.ts`) that colour the body's text, by role, for a converter to write in place
 * of an authored colour whose meaning one names: four colours of word, three highlights and the
 * inverse. A converter maps each authored colour it reads to one of them and refuses, counting it,
 * any colour outside its table, so a new colour in content is a question for this vocabulary, never
 * a fallback; it writes no colour value itself. Greys and white grounds are no colour of meaning
 * and map to none.
 *
 * `styles/base.css` draws every class, so every host shows the colour an item's prose may name.
 * The page and each ground, a highlight or the inverse, set four inks, one for each colour of word,
 * that hold WCAG 2.2's 4.5:1 for text (1.4.3) on it, so a coloured word holds it however the
 * classes nest; a highlight inside a coloured run keeps the run's colour, in its own ink of it.
 * Under forced colours a word takes its ground's text and a ground the system's own pair, Mark and
 * MarkText for a highlight, Canvas on CanvasText for the inverse: forced colours keep no hue, so a
 * ground stands apart there, the three highlights as one, a coloured word reads as its ground's
 * other words, and a colour's name is the content's to say. A ground draws only on an
 * element that holds no part of plate's but a formula, since a part paints its own surface.
 *
 * A class names a hue an item's prose may name, "the word in red", "the yellow highlight": a host
 * that draws the classes in its own rules may shade a colour for its surfaces but keeps its hue,
 * and sets every ink on every ground it draws, at 4.5:1.
 *
 * Each value is AlphaTest's own where it holds 4.5:1, and otherwise AlphaTest's shaded at its OKLCH
 * hue and chroma by the least lightness that does, on the grounds below: the page's three, white,
 * plate's muted #f5f5f5 and qti-app's recessed #edf0f6 (the least of the three ratios given), and
 * each fill. Every ratio is WCAG 2's, which `vocabulary.test.ts` holds the sheet to.
 *
 * | Class                                | AlphaTest                          | Plate                              | Ratio                  |
 * | ------------------------------------ | ---------------------------------- | ---------------------------------- | ---------------------- |
 * | `plate-text-red` on the page         | #b91c1c                            | #b91c1c                            | 5.67                   |
 * | `plate-text-green` on the page       | #047857                            | #047857                            | 4.81                   |
 * | `plate-text-blue` on the page        | #2969b0                            | #2969b0                            | 4.92                   |
 * | `plate-text-purple` on the page      | #8064a2 (4.32)                     | #7d619f                            | 4.51                   |
 * | `plate-highlight-yellow` fill, words | #f7da64                            | #f7da64, #111111                   | 13.64                  |
 * | its red, green, blue, purple         | page inks: 4.67, 3.96, 4.05, 3.72  | #b91c1c, #036e50, #2061a8, #705491 | 4.67, 4.53, 4.55, 4.51 |
 * | `plate-highlight-green` fill, words  | #70ce70 (also #4caf50, #61bd6d)    | #70ce70, #111111                   | 9.67                   |
 * | its red, green, blue, purple         | page inks: 3.31, 2.81, 2.87, 2.63  | #9a010b, #01553d, #014a8e, #593e78 | 4.51, 4.54, 4.53, 4.51 |
 * | `plate-highlight-blue` fill, words   | #bee3f8                            | #bee3f8, #111111                   | 13.97                  |
 * | its red, green, blue, purple         | page inks: 4.79, 4.06, 4.15, 3.80  | #b91c1c, #007051, #2363aa, #715592 | 4.79, 4.52, 4.52, 4.55 |
 * | `plate-inverse` ground, words        | #111111, #000000 or #2563eb; white | #111111, #ffffff                   | 18.88                  |
 * | its red, green, blue, purple         | (none)                             | #de453d, #298c69, #3f7ec7, #8c70af | 4.52, 4.54, 4.51, 4.54 |
 *
 * @module
 * @see https://www.w3.org/TR/WCAG22/#contrast-minimum
 * @see https://www.w3.org/TR/css-color-adjust-1/#forced-colors-properties
 */
/**
 * The colours of word, by name.
 */
export const textColours = ["blue", "green", "purple", "red"] as const;

/**
 * A colour of word, one of {@link textColours}.
 */
export type TextColour = (typeof textColours)[number];

/**
 * The colours of highlight, by name.
 */
export const highlightColours = ["blue", "green", "yellow"] as const;

/**
 * A colour of highlight, one of {@link highlightColours}.
 */
export type HighlightColour = (typeof highlightColours)[number];

/**
 * The classes of a word's colour, by the colour's name: its words drawn in its ink on whatever
 * ground they stand on. Each key names its own class, so no two can be swapped.
 */
export const textColourClasses: { readonly [C in TextColour]: `plate-text-${C}` } = {
  blue: "plate-text-blue",
  green: "plate-text-green",
  purple: "plate-text-purple",
  red: "plate-text-red",
};

/**
 * The classes of a highlight, by the colour's name: its run filled behind the words, as a
 * highlighter marks it. Each key names its own class, so no two can be swapped.
 */
export const highlightClasses: { readonly [C in HighlightColour]: `plate-highlight-${C}` } = {
  blue: "plate-highlight-blue",
  green: "plate-highlight-green",
  yellow: "plate-highlight-yellow",
};

/**
 * The inverse's class: light words on a dark ground, a filled label or banner.
 */
export const inverseClass = "plate-inverse";

/**
 * A word's colour class, one of {@link textColourClasses}.
 */
export type TextColourClass = `plate-text-${TextColour}`;

/**
 * A highlight's class, one of {@link highlightClasses}.
 */
export type HighlightClass = `plate-highlight-${HighlightColour}`;

/**
 * A class that lays a ground behind the words: a highlight or the inverse.
 */
export type GroundClass = HighlightClass | typeof inverseClass;

/**
 * A class of the colour vocabulary.
 */
export type ColourClass = TextColourClass | GroundClass;

/**
 * Every class that lays a ground: the highlights, then the inverse.
 */
export const groundClasses: readonly GroundClass[] = [
  ...Object.values(highlightClasses),
  inverseClass,
];

/**
 * Every class of the colour vocabulary: the words' colours, then the grounds.
 */
export const colourClasses: readonly ColourClass[] = [
  ...Object.values(textColourClasses),
  ...groundClasses,
];

/**
 * The colour vocabulary's classes, each with its meaning, in key order: the entries plate's
 * renderer vocabulary (`rendererClasses` in `#plate/vocabulary.ts`) takes for them, so each class
 * is named once. The AlphaTest value each says is the colour it stands for.
 */
export const colourClassMeanings = {
  /**
   * On an element of the body's text that holds no part of plate's but a formula: its run
   * highlighted in blue, its words in the highlight's own inks (AlphaTest's #bee3f8, its light
   * blue).
   */
  "plate-highlight-blue": "a run highlighted in blue",
  /**
   * On an element of the body's text that holds no part of plate's but a formula: its run
   * highlighted in green, its words in the highlight's own inks (AlphaTest's #70ce70, its green
   * fill).
   */
  "plate-highlight-green": "a run highlighted in green",
  /**
   * On an element of the body's text that holds no part of plate's but a formula: its run
   * highlighted in yellow, its words in the highlight's own inks (AlphaTest's #f7da64, its
   * highlighter yellow).
   */
  "plate-highlight-yellow": "a run highlighted in yellow",
  /**
   * On an element of the body's text that holds no part of plate's but a formula: light words on a
   * dark ground, a filled label or banner, its coloured words in the ground's own light inks
   * (AlphaTest's white on black, #111111 or #2563eb).
   */
  "plate-inverse": "light words on a dark ground",
  /**
   * On an element of the body's text: its words in blue, in the ink of blue its ground holds at
   * 4.5:1 (AlphaTest's #2969b0).
   */
  "plate-text-blue": "words in blue",
  /**
   * On an element of the body's text: its words in green, in the ink of green its ground holds at
   * 4.5:1 (AlphaTest's #047857).
   */
  "plate-text-green": "words in green",
  /**
   * On an element of the body's text: its words in purple, in the ink of purple its ground holds at
   * 4.5:1 (AlphaTest's #8064a2).
   */
  "plate-text-purple": "words in purple",
  /**
   * On an element of the body's text: its words in red, in the ink of red its ground holds at 4.5:1
   * (AlphaTest's #b91c1c).
   */
  "plate-text-red": "words in red",
} as const satisfies Readonly<Record<ColourClass, string>>;
