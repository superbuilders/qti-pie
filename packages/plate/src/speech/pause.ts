/**
 * The marks {@link read} says where its text holds none, and the law that holds every reading to
 * them. Each such mark is a named part ({@link pause}, {@link marked}) whose rule is one of
 * {@link PAUSE_RULES}; read joins a script and beside it the same script with every named part's
 * mark left out, and refuses a text whose script with no named mark says a comma, a semicolon, a
 * colon or a full stop its text does not hold ({@link unheldMarksOf}). So a mark a reading says
 * that its text does not hold is said by one of these rules, or the text is not read.
 *
 * @module
 */

/**
 * The rules by which a reading says a mark its text does not hold, each and where it says one: the
 * one list of them.
 */
export const PAUSE_RULES = {
  bullet:
    "a comma for a bullet a space or the text's edge sets apart on one side at least, opening an item or between items, only one a letter or its line's edge is nearest on one side at least, or a sentence's mark before it (“• one”, “red • green”)",
  cases: "a comma between a function's cases drawn in a brace",
  credit: "a comma after a copyright credit's year before what it dates, and between its years",
  dash: "a comma for a dash said as a pause, and for the dash between a run of angles",
  end: "a full stop ending a sentence whose text has none: a script's last; a number or a measure before the capital of givens run together (“AB = 6 BC = 8”); a formula's close before a sentence's opener",
  group:
    "a comma setting off mathematics: a group's opening and close, an interval's close, a chemical formula's group and charge, a fraction's “over” between groups, a differential",
  list: "a comma between numbers, negative numbers or formulas a list sets one after another with only a space between (“3 4 5”)",
  matrix:
    "a comma between a matrix's or a vector's cells and rows, and around a product of matrices",
  meridiem: "the points of “a.m.” and “p.m.” written “am” and “pm”",
  options: "a comma around the “over” of a slash after options",
  phone: "a comma between a phone number's digit groups",
  repeating: "a comma around a repeating decimal's “with … repeating”",
  table: "a semicolon for a bar between a table's rows (“x: 0, 1 | y: 2, 3”)",
} as const;

/**
 * A rule of {@link PAUSE_RULES}.
 */
export type PauseRule = keyof typeof PAUSE_RULES;

/**
 * The character a named part opens with, and the one between its fields: private-use ones read
 * refuses in any text, so no text can write a named part.
 */
const [OPENS, APART] = ["", ""] as const;

/**
 * Give a part said with marks its text does not hold: its words as said, its words with those
 * marks left out, and the rule that says them.
 *
 * @param rule The rule.
 * @param said The part as said.
 * @param bare The part with no mark its text does not hold.
 * @returns The part.
 */
const namedPart = (rule: PauseRule, said: string, bare: string): string =>
  `${OPENS}${said}${APART}${bare}${APART}${rule}`;

/**
 * Give the part a pause is said by: its mark, said where the text holds none, by the rule named.
 *
 * @param rule The rule that says it.
 * @param mark Its mark: a comma, a full stop that ends a sentence, or a semicolon between rows.
 * @returns The part.
 */
export const pause = (rule: PauseRule, mark: "," | "." | ";"): string => namedPart(rule, mark, "");

/**
 * Give the part a meridiem is said by ("pm" "p.m."): the word with its points, which its text may
 * not hold, beside it as written.
 *
 * @param rule The rule that says it: `meridiem`, the one rule that says a word's own marks.
 * @param said The word as said.
 * @param written The word as its text writes it.
 * @returns The part.
 */
export const marked = (rule: "meridiem", said: string, written: string): string =>
  namedPart(rule, said, written);

/**
 * Give what a part says: a named part's words as said, else the part itself.
 *
 * @param part The part.
 * @returns What it says.
 */
export const saidOfPart = (part: string): string =>
  part.startsWith(OPENS) ? part.slice(1, part.indexOf(APART)) : part;

/**
 * Give what a part says with no mark a rule says: a named part's bare words, else the part itself.
 *
 * @param part The part.
 * @returns What it says with no named mark.
 */
export const bareOfPart = (part: string): string =>
  part.startsWith(OPENS) ? (part.split(APART)[1] ?? "") : part;

/**
 * The marks the law holds a reading to: a comma, a semicolon, a colon and a full stop.
 */
const HELD_MARKS: readonly string[] = [",", ";", ":", "."];

/**
 * Give the marks of a script with no named mark that its text does not hold: each comma,
 * semicolon, colon or full stop of the script that does not stand, in order, among the text's
 * (matched left to right, each of the text's marks once). The law says only this: a reading says
 * no such mark but by a rule of {@link PAUSE_RULES}. It does not say where a rule may fire, and it
 * holds order, not place: a mark the reading leaves out may let a later one of the same kind
 * stand.
 *
 * @param text The text.
 * @param bare Its script with no named mark.
 * @returns The marks of the script its text does not hold, in the script's order.
 */
export const unheldMarksOf = (text: string, bare: string): readonly string[] => {
  const places = new Map<string, number[]>(HELD_MARKS.map((mark) => [mark, []]));
  for (let at = 0; at < text.length; at += 1) {
    places.get(text.charAt(at))?.push(at);
  }

  const next = new Map<string, number>(HELD_MARKS.map((mark) => [mark, 0]));
  const unheld: string[] = [];
  let from = 0;
  for (let at = 0; at < bare.length; at += 1) {
    const character = bare.charAt(at);
    const held = places.get(character);
    if (held === undefined) {
      continue;
    }

    let nth = next.get(character) ?? 0;
    while (nth < held.length && (held[nth] ?? 0) < from) {
      nth += 1;
    }

    const place = held[nth];
    next.set(character, place === undefined ? nth : nth + 1);
    if (place === undefined) {
      unheld.push(character);
    } else {
      from = place + 1;
    }
  }

  return unheld;
};
