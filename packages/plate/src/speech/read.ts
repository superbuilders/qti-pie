/**
 * The one reading of a said part's text as English words: the same words, with every numeral said
 * as its number's words and every mathematical sign as the words a teacher says for it, so the
 * script a recording is made from holds no symbol and no digit but a year prose writes, sent as the
 * text writes it, and a reviewer reads exactly what the candidate hears.
 *
 * - **Numbers** are said in American English with no "and" and the tens and ones hyphenated ("one
 *   hundred five", "three hundred fifty-eight"), below a trillion; a year after "year" or "years"
 *   by its hundreds ("nineteen eighty-four"), and so a year in a shape the text settles ("the
 *   election in 1960.") and a year a copyright's sign dates ("© 1968" "copyright nineteen
 *   sixty-eight", every year of the line alike, the sign said once beside the word "Copyright");
 *   four digits after "in" that end a clause, or fronted after "In" or "By" opening a sentence,
 *   whose clause may be about a year or about the number, a count's reading fits as well, and
 *   wherever a year's words and a count's differ they are refused ("rare in 1909.", "are in 1250?",
 *   "In 1871, the war ended.", "In 1984, the eight is worth eighty.", never "in 2005."); four
 *   digits before 2000 that a closed shape shows a year (after a capitalized month or its day,
 *   after "Copyright", after an event's noun and "in", before an event's noun, after a season's
 *   "of": "the summer of 1912", "the 1907 census"), before no noun they may count and with no count
 *   after them whose noun they may share, in a sentence of prose (no numeral but four digits, a
 *   month's day and a count before its noun; no formula but a span's dash; no word "number" or
 *   "digit" or for a digit's place) are sent as the text writes them; anywhere else they are a
 *   count, after a word of time alone too ("the 1908 Zelbin", "Since 1990, the city grew.", "Pia
 *   wrote 1499", "They march 1907 to the coast."), as four digits from 2000 are ("since 2012"
 *   "since two thousand twelve"); a text that reads four digits a year, settled or sent as written,
 *   beside four a count is refused ("The years 1914 to 1918 saw a war.", "The summer of 1912 was
 *   dry. Add 1964 + 1."), but four digits from 2000 a year's place shows are a year in a count's
 *   words ("August 2021"); a span of years a closed shape writes, a dateline's ("Columbus, OH,
 *   1991-2020", "1991–2020" opening its text) or one after "from" in a sentence of prose ("from
 *   1991 to 2020"), is said by its years ("nineteen ninety-one to twenty twenty"); "in" after a
 *   year is the preposition ("August 2021 in Columbus"); a day after a month is said by its ordinal
 *   ("May third"), and so both ends of a range of its days ("April 6-10" "April sixth to tenth"),
 *   and a year after a month's day as the text writes it ("June 12, 1907" "June twelfth, 1907"); a
 *   trademark's mark after its name ("®", "™") is unsaid; a state's two-letter code after its city
 *   and a comma is the state's name ("Columbus, OH" "Columbus, Ohio").
 * - **Signs**: `+` is "plus", `−` and `-` "minus" between operands and "negative" on a number that
 *   follows none, `×` "times", and so a middle dot written closed after a digit and before a
 *   letter, pi, a root or an opening group ("3·x"), refused anywhere else, a decimal point between
 *   two digits ("0·25") among them, `÷` "divided by", `=` "equals" ("equal" in a question asked
 *   with "do" or "does"), `<` "is less than", `>` "is greater than", `≤`, `≥` and `≠` in words; a
 *   dash between two numbers, the second greater, after a word that counts a range ("numbered", or
 *   a noun whose members a number names, singular or plural: "Day 1-3", "pages 4-9"), or after a
 *   month's day ("April 6-10"), or between two years, or in a label opening a text ("P3-6: Sort" "P
 *   three to six: Sort"), is "to", and so is an arrow between two values ("Start 5 → End" "Start
 *   five to End"), "maps to" from a point's two variables to a pair ("(w, z) → (z, −w)"), "to"
 *   between points of numbers or after "As", "When" or "If", but "approaches" after a letter or a
 *   function's argument before infinity or after a limit's opener and its variable before a number
 *   or a fraction ("As t → ∞", "As t → 3" "As T approaches three"; "If p → q" stays "to"), and so
 *   after a letter or an argument anywhere in a sentence holding one ("As t → 3, g(t) → ∞"); after
 *   "maps" or "sends" in its clause an arrow is that map's "to" ("The rule maps w → 2w"); an arrow
 *   after any other group before infinity, and "lim" outside a limit's grammar
 *   (`#plate/speech/formula.ts`), are refused, as is an arrow anywhere else ("Next →", "5 → ∞"); a
 *   hyphen-minus written against two numbers is "minus" only in a chain another sign of operation
 *   goes on ("9-4×2"), else refused ("5-3=2"); a comparison after an expression holding a letter
 *   says its clause's "is" once where the comparison ends the clause ("The domain is w ≥ 7." "The
 *   domain is W greater than or equal to seven"), its own after "inequality" and after "of" only in
 *   "solution set of" or "solutions of" ("the inequality 2k + 6 ≤ 9"); `≅` "is congruent to"
 *   between figures, a numbered angle among them ("∠4 ≅ ∠9"), congruences joined by "and" each with
 *   its verb; `∥` "is parallel to" between two lines' names ("r ∥ s", "JK ∥ LM"), refused beside
 *   anything else.
 * - **Geometry's names**: an angle's sign unsaid after the noun "angle" ("the angle ∠F G H" "the
 *   angle F G H"); a capital delta before a capital alone, no sign or number after it, a triangle
 *   where its sentence carries one such name to another ("Which rotation takes ΔS to ΔT?" "…
 *   triangle S to triangle T", "ΔT is the image of ΔS"), elsewhere "delta"; a triangle's similarity
 *   between three points' names written together or set apart, or blanks to name them ("△F G H ∼ △S
 *   T U", "△F G H ∼ △ __ __ __"), a phrase with "with" after it unread for any tilde; a prime set
 *   apart from its point and a double prime ("K ′" "K prime", "L′′" "L double prime"); a triangle's
 *   criterion by its letters before a noun that names it or after "by" or "for" at a sentence's end
 *   ("the HL theorem" "the H L theorem"), refused elsewhere ("SAS is hard").
 * - **Groups that say what they hold by their notation**: an interval with an endpoint infinity where
 *   a union joins it, a stretch's "on" or "over" takes it, or it is the whole text ("(−∞, 7) ∪ (9,
 *   ∞)", "(−∞, 8)"), and one of two finite ends where its brackets are of two kinds ("[0, 4π)") a
 *   union joins it to one reaching infinity ("(1, 2) ∪ (5, ∞)") or the word "interval" stands right
 *   before it ("the interval [2, 7]"), any other pair of finite ends keeping its symbols, a point's
 *   or a row's; angle brackets holding numbers alone a vector ("⟨5, 9⟩" "the vector five, nine"); a
 *   decimal's repeating digits under a bar after a decimal or "0." ("0.42 ‾6" "zero point four two
 *   six, with six repeating"); a bar between a table's rows written on one line, each a letter and
 *   a colon before its values ("w: 5, 6 | z: 7, 9"), a pause.
 * - **Ordinals, fractions, times and money**: "1st" is "first"; a fraction is its numerator's words
 *   and its denominator's ordinal, plural unless the numerator is one, a denominator of 2 a half
 *   ("3/8" "three eighths", "3/2" "three halves"), a power of ten's ordinal hyphenated ("3/10000"
 *   "three ten-thousandths"), a denominator of 1 "over one" ("2/1" "two over one"), a denominator
 *   whose part has no name a voice hears as one "over" its number ("13/160" "thirteen over one
 *   hundred sixty"); the conjunction "and/or" is "and or"; "4:25" is "four twenty-five", "4:05"
 *   "four oh five", "4:00" "four o'clock", "4:00 p.m." "four p.m." (and so "9:00 P.M ." with its
 *   stop set apart); "10¢" is "ten cents", "$2" "two dollars", "$3.40" "three dollars and forty
 *   cents", "$0.40" "forty cents".
 * - **Decimals, mixed numbers and powers**: "2.07" is "two point zero seven", its digits after the
 *   point one by one, and ".5" with no whole part "point five", its point a decimal's after no
 *   letter, digit or point; "2 3/4" "two and three fourths"; an exponent "squared", "cubed" or "to
 *   the fourth power", a power of ten after `×` by its ordinal ("ten to the third power"),
 *   elsewhere as any base's ("10³" "ten cubed"); the power minus one on a function's letter
 *   "inverse" where its argument follows or the text names it a function ("f⁻¹(x)" "F inverse of
 *   X", "g = f⁻¹" "G equals F inverse"), on a trigonometric function's name its arc ("sin⁻¹ x" "arc
 *   sine of X"), on any other letter "to the negative first power" only where the text shows the
 *   letter a quantity ("If k = 5, find k⁻¹."), else refused ("Find A⁻¹."); a letter in lower case
 *   written straight after a decimal, its variable where the text uses it alone too ("4.7k + 2,
 *   where k" "four point seven K"), and so one after a decimal or a number grouped by commas, or
 *   set apart after a number before an operation's sign where the text writes the letter a variable
 *   too, as a term of a formula of one relation and an operation ("j ≤ 6.83k" "J is less than or
 *   equal to six point eight three K", "12q − 5 > 0.386 q − 1"); alone ("0.386j"), in prose ("6 t
 *   plus crates") or on a chain of two relations ("0.386j − 1 > k ≥ 13") it is refused.
 * - **Units** in full after a number, singular after one ("1 kg" "one kilogram", "5 mL" "five
 *   milliliters", "4 cm²" "four square centimeters", "30 sq yd" "thirty square yards", "8 in.²"
 *   "eight square inches", the unit's stop no sentence's end), and a unit's abbreviation in
 *   parentheses after a word by its letters ("length (cm)" "length, C M"), but after the unit's own
 *   words, which it glosses, as nothing, a rate's and a degree's scale's too ("in yards (yd.)" "in
 *   yards", "miles per hour (mph)" "miles per hour", "kilometers per hour (km/h)", "degrees
 *   Fahrenheit (°F)"), its stop no sentence's end; a whole number and a letter a unit may be that
 *   alone fill parentheses written against pi, a number or a letter ("π(5 h)²", "4(5 m)") may be a
 *   measure or a formula's term, and are refused; "in" is inches only where it ends its sentence or
 *   phrase; a rate by "per" ("5 ft/s" "five feet per second"); any other slash between words is
 *   refused.
 * - **A decade**: of a four-digit year ("1990s" "nineteen nineties"), or of its last two digits after
 *   an apostrophe ("the '80s" "the eighties"); any other "s" written straight against a number may
 *   be a plural, the variable or seconds ("4s", "10s"), and is refused, as is a power written flat
 *   after a unit ("cm2", "m/s2") and a sign standing as an entry of its own ("+, -, x"). The answer
 *   words and the words a direction shouts in capitals ("TRUE", "NOT", "BOTH", "TWO"), said as
 *   words; a word part a hyphen ends or starts ("pre-", "the suffix -ship") said as the part alone;
 *   a coordinate's compound with its hyphen set apart from the letter ("the z -axis") said whole; a
 *   file's name ("sketch.png") by its stem, "dot" and its extension's letters; an ellipsis ("…")
 *   ending a text or a sentence after a word is a pause said as nothing (anywhere else it is
 *   refused); a bullet is a pause ("• one", "red • green") where a space or the text's edge sets it
 *   apart on one side at least and a letter or its line's edge is the nearest character other than
 *   a space on one side at least, or a sentence's mark or a zero-width space before it; any other
 *   ("3 • 4", "2 • π", "12 • ½"), and one written closed between two characters ("m•n"), may be a
 *   product's dot and is refused; and a format character (a soft hyphen, a joiner) is dropped.
 * - **Grouping**: around mathematics "(" is "open parenthesis", ")" "close parenthesis", "[" "open
 *   bracket", "]" "close bracket", each set off by commas; around words a pause ("Shelf widths
 *   (inches)" is "Shelf widths, inches"); a point "(2, 3)" by its parentheses; a root and an
 *   absolute value "the square root of" and "the absolute value of", with "the quantity" where they
 *   reach more than one term; a stacked fraction (`{y + 1}/{4}`) "X over Y" where its terms are
 *   single and hold a letter, else "the fraction with numerator … and denominator …"; "f(x)" "F of
 *   X", "the quantity" where the argument holds an operation outside a group of its own ("f(x − 2)"
 *   "F of the quantity X minus two"), its close a pause, and refused where it holds more than one
 *   entry ("f(x, y + 1)") or where what follows a one-term argument's close does not end the term,
 *   which reads as the argument's own ("f(t)²" as "f(t²)"), "f⁻¹(x)" "F inverse of X"; a ratio
 *   "4:7" "four to seven", "3 : 4 : 5" "three to four to five", "1,250:3" "one thousand two hundred
 *   fifty to three"; a group of numbers and signs inside another after an operation's sign is
 *   mathematics ("(3 × (1/8))"); a caret's group "to the power of", "the quantity" where it holds
 *   an operation ("2^(x+1)" "two to the power of the quantity X plus one"); an interval by its
 *   ends, a bracket's "inclusive" ("[2, ∞)" "the interval from two inclusive to infinity"), one in
 *   parentheses "the open interval" ("The domain is (−∞, 7)." "… the open interval from negative
 *   infinity to seven"), and where the text's word names it, an endpoint a parenthesis leaves out
 *   "not including" ("on the interval (−∞, 6)" "… to six, not including six").
 * - **Letters**: a letter standing alone is said by its name, written as its capital so a voice names
 *   it ("Let k be" is "Let K be"), but "a", "A" and "I", which a voice reads right as written; a
 *   lone "a" is the variable "A" only where its place says so ("a + b", "(a)"), but the article
 *   opening a gloss in parentheses before a noun's words ("a log (a dated record)"), and a text
 *   whose "a" is both is refused; a unit of place value after its count is the word ("1 ten = 10"
 *   "One ten equals ten"); points named by capitals are said letter by letter ("triangle PQR"
 *   "triangle P Q R", "P′" "P prime"); two small letters between two signs of a formula of one
 *   relation a product, said letter by letter ("j ≥ qz − 13" "J is greater than or equal to Q Z
 *   minus thirteen"), but "or" there the word ("7 − or + 3" refused), and between two other signs
 *   of one kind that differ only where the text uses each letter alone; any other run of capitals,
 *   which may be a word, an initialism or an acronym ("SHH", "TV", "NASA"), refused, as is a word
 *   of the closed list said in lower case (the answer words, a direction's shouts, a device's plain
 *   labels: "TRUE", "Pick TWO", "Tap MEMORY") where a letter of it stands alone in its text ("Find
 *   NO if N is 3"), where it stands beside a formula's piece or set apart after a number ("Choose 1
 *   NOT 2.") or where its letters are points the text shows ("NO" beside "Mark N and O"); a Roman
 *   numeral from I to XXXIX is a count after a noun that numbers ("Act III" "Act three", "World War
 *   II" "World War two", "Table IV"), after "Quadrant" only I to IV, a plane's four, one of one
 *   letter only where it ends its phrase and the document writes a longer numeral after the same
 *   noun ("Table I." beside "Table II", but "Quadrant I" anywhere, and "Quadrant V" the letter),
 *   and a rank, two letters or more, after a title and a name or straight after a title ("King Odo
 *   IV" "King Odo the fourth", "Pope IX"); any other run in the letters of the numerals to C ("XL",
 *   "IIII", "IC", "Ode IV", "Hal VIII", "Quadrant VI", "Unit X") is refused; a dash between two
 *   letters or names ("A–B") is refused; a number written straight before a letter is a coefficient
 *   ("4x" "four X") (a paragraph's number is written as a list's, "4. Later", by
 *   `#plate/speech/said.ts` where its document numbers a neighbour too), but one before a word's
 *   letters ("1Then", "1Mr.", "8I swam") may be a paragraph's number or a count, and is refused;
 *   "I" after a capitalized word is a Roman numeral and refused ("Volume I", "Volume I holds
 *   maps"), but read as any numeral of one letter ("Volume I." beside "Volume II") and after a word
 *   that only opens a clause, first in its sentence ("Once I swam"). Every fact a rule takes from
 *   the text's document beside it (which nouns it numbers by longer numerals) is worked out once
 *   from read's own pieces of each text (`documentOf`) and only ever refuses or settles a numeral's
 *   place. A word may hold Latin letters with diacritics ("Brontë"), said as written; in capitals
 *   ("CRÈME") it is refused.
 * - **A number whose digit or units the text asks about** ("the 4 in 4,512", "How many tens are in
 *   370?") is said digit by digit wherever it stands, so its words never name the answer; so is a
 *   whole number written with a leading zero, which no cardinal is ("0101" "zero one zero one",
 *   "Room 042"), but "0" alone and a decimal ("0.5").
 * - **The blank** (`__`, `□`, `☐`, `▢`) is "blank".
 * - **Quotation**: quotation marks are passed silently, a single one closing a number or a letter it
 *   opened too ("Pick '7'"); after a number or a letter alone it may be feet or a prime.
 * - **Sentences**: a numeral or a blank followed by a capitalized word with nothing between ends its
 *   sentence there ("9 = 4 + __ Find the missing number." is "Nine equals four plus blank. Find the
 *   missing number."), but a year a copyright dates and a number an opening quotation mark opens
 *   its phrase with ("“12 Ships and $5,000” by Ann Lee" "Twelve Ships and five thousand dollars by
 *   Ann Lee"); a number opening its sentence before a capitalized word ("4 Later we ran.") may be a
 *   paragraph's number or a count before its noun, and is refused (a paragraph's is written as a
 *   list's where its document numbers its paragraphs); each sentence starts with a capital, marks
 *   before the first word are dropped, and a text that ends with no mark of a sentence's end ends
 *   with "." (a closing colon, comma or semicolon taking its place), so a voice falls at its end.
 * - **Lines**: a line break before a word stays the script's line break ("Hum a\nlong\ntune." "Hum
 *   a\nlong\ntune."), a verse line's end, which a voice pauses at and never ends its sentence at:
 *   no stop and no capital is set there ({@link breakBefore}).
 * - **Stated readings**: a stated reading's alias, which `#plate/speech/said.ts` writes between
 *   {@link STATED_OPEN} and {@link STATED_CLOSE} (Unicode noncharacters, which no document's text
 *   holds) where the page sets it apart from the words beside it, lifts only the text's own refusal
 *   at its words. The text is read without the marks first, and where that reading says it, it
 *   stands: an alias where the text already speaks is not applied. Where the rules refuse it, it is
 *   read again, the pieces of the alias's words spared their own refusals and said as `read` says
 *   the alias alone, every other piece read as before beside the same neighbours ("however long a
 *   storm lasts" with "a storm" stated says the article "a" where the letter's rule refuses it),
 *   but for a run cut beside a number ("4 A end."), which is not read again; a text that is still
 *   refused, or whose marks open no run, is refused as before ({@link statedReadingOf}).
 *
 * Anything else, a character no rule says or a shape the rules read two ways, is refused rather
 * than guessed, a text of marks alone at its marks ("?"): a script never holds a sign a voice would
 * read its own way. Every table is a `Map` or a `Set`, so no word is ever read as a property every
 * object has ("constructor"). The reading is total, deterministic and effect-free.
 *
 * @module
 */
import { regex } from "arkregex";

import {
  drawnBreakOf,
  type Formula,
  formulasOf,
  type Reader,
  unreadFormulaAt,
} from "#plate/speech/formula.ts";
import {
  bareOfPart,
  marked,
  pause,
  type PauseRule,
  saidOfPart,
  unheldMarksOf,
} from "#plate/speech/pause.ts";

/**
 * The brand only {@link read} gives a script.
 */
declare const scriptBrand: unique symbol;

/**
 * A script {@link read} made: the words a voice says for a part's text, each of them sayable as
 * written. No other code makes one, so a script in hand was read.
 */
export type Script = string & { readonly [scriptBrand]: true };

/**
 * A said part's reading: its script, the words a voice says, or the character (or piece) of the
 * text no rule says, with the text it stands in.
 */
export type Read =
  | { readonly ok: true; readonly script: Script }
  | { readonly ok: false; readonly character: string; readonly shown: string };

/**
 * A text refused at a character or a piece no rule says.
 */
type Refused = Extract<Read, { readonly ok: false }>;

/**
 * What a pair of grouping symbols holds: mathematics, whose grouping is said; words, which it only
 * sets apart; a root's radicand, whose marks are the root's reach and unsaid; a function's argument
 * ("f(x)" is "F of X"); or a unit's abbreviation after a word, read by its letters ("length (cm)"
 * is "length, C M"); a named function's argument, whose marks are its reach as a root's
 * are ("sin(t + 4)" "sine of the quantity T plus four"); a power after a caret ("2^(x+1)" "two to
 * the power of the quantity X plus one"); a vector's components after the word "vector"; an
 * interval's endpoints, one of them infinity ("(−∞, 7)") or its symbols a bracket and a parenthesis
 * ("[0, 4π)"); or a probability's events ("P(C | D)").
 */
type Grouped =
  | "mathematics"
  | "words"
  | "radicand"
  | "argument"
  | "abbreviation"
  | "function"
  | "power"
  | "vector"
  | "interval"
  | "probability";

/**
 * The groups that say "the quantity" where they hold an operation, so their reach is heard: a
 * power's, a root's, a named function's and a letter's function's argument ({@link listMarkOf}).
 */
const QUANTITY_GROUPS: ReadonlySet<Grouped> = new Set([
  "power",
  "radicand",
  "function",
  "argument",
]);

/**
 * The part a stacked fraction's brace plays: its opening, the middle between its terms, its close.
 */
type BracePart = "open" | "middle" | "close";

/**
 * What a pair of braces holds: a stacked fraction's term; a set's elements, a comma between each
 * ("{1, 2, 3}" "the set one, two, three"); or one stacked fraction, the braces around it unsaid
 * ("{{π}/{2}}").
 */
type Braced = "fraction" | "set" | "nothing";

/**
 * Each kind of piece a shown text is cut into, and what it holds.
 */
interface Pieces {
  readonly bar: { readonly kind: "bar"; readonly opens: boolean; readonly quantity: boolean };
  readonly blank: { readonly kind: "blank" };
  readonly brace: {
    readonly kind: "brace";
    readonly text: string;
    readonly part: BracePart;
    readonly over: boolean;
    readonly holds: Braced;
  };
  readonly coefficient: {
    readonly kind: "coefficient";
    readonly value: number;
    readonly letters: string;
  };
  readonly decimal: {
    readonly kind: "decimal";
    readonly text: string;
    readonly whole: number;
    readonly digits: string;
  };
  readonly digits: { readonly kind: "digits"; readonly text: string };
  readonly dollars: {
    readonly kind: "dollars";
    readonly text: string;
    readonly value: number;
    readonly cents: string | undefined;
  };
  readonly file: { readonly kind: "file"; readonly stem: string; readonly extension: string };
  readonly formula: { readonly kind: "formula"; readonly formula: Formula };
  readonly exponent: {
    readonly kind: "exponent";
    readonly text: string;
    readonly power: number | string;
    readonly negative: boolean;
  };
  readonly fraction: {
    readonly kind: "fraction";
    readonly numerator: number;
    readonly denominator: number;
    readonly one: string;
    readonly many: string;
  };
  readonly group: {
    readonly kind: "group";
    readonly mark: string;
    readonly around: Grouped;
    readonly tight: boolean;
    readonly quantity: boolean;
  };
  readonly hyphen: { readonly kind: "hyphen"; readonly spaced: boolean };
  readonly mark: {
    readonly kind: "mark";
    readonly mark: string;
    readonly glued: boolean;
    readonly lettered: boolean;
    readonly spaced: boolean;
    readonly rowBar?: true;
  };
  readonly meridiem: { readonly kind: "meridiem"; readonly text: string };
  readonly number: { readonly kind: "number"; readonly value: number; readonly written: string };
  readonly optional: { readonly kind: "optional"; readonly text: string };
  readonly ordinal: { readonly kind: "ordinal"; readonly value: number; readonly suffix: string };
  readonly phone: { readonly kind: "phone"; readonly text: string };
  readonly pause: { readonly kind: "pause"; readonly text: string };
  readonly phrase: { readonly kind: "phrase"; readonly text: string };
  readonly primed: { readonly kind: "primed"; readonly text: string };
  readonly rate: { readonly kind: "rate"; readonly text: string };
  readonly prefix: { readonly kind: "prefix" };
  readonly decade: { readonly kind: "decade"; readonly text: string; readonly year: number };
  readonly ratio: {
    readonly kind: "ratio";
    readonly text: string;
    readonly terms: readonly number[];
  };
  readonly root: { readonly kind: "root"; readonly text: string };
  readonly segment: { readonly kind: "segment"; readonly text: string };
  readonly repeating: {
    readonly kind: "repeating";
    readonly text: string;
    readonly whole: string;
    readonly fixed: string;
    readonly repeated: string;
  };
  readonly slash: { readonly kind: "slash" };
  readonly subscript: { readonly kind: "subscript"; readonly text: string };
  readonly caret: { readonly kind: "caret" };
  readonly function: { readonly kind: "function"; readonly text: string; readonly name: string };
  readonly suffix: { readonly kind: "suffix" };
  readonly sign: {
    readonly kind: "sign";
    readonly sign: string;
    readonly apart: boolean;
    readonly tight: boolean;
  };
  readonly symbol: { readonly kind: "symbol"; readonly text: string };
  readonly time: { readonly kind: "time"; readonly hour: number; readonly minute: number };
  readonly variable: { readonly kind: "variable" };
  readonly word: {
    readonly kind: "word";
    readonly text: string;
    readonly flat: boolean;
    readonly afterDigit: boolean;
    /**
     * Whether the word opens a line of its text, a line break in the white space before it
     * ({@link opensLine}): a verse line's first word, said after the break, never after a space.
     */
    readonly line: boolean;
  };
}

/**
 * A kind of piece.
 */
type Kind = keyof Pieces;

/**
 * A piece of a kind.
 */
type PieceOf<K extends Kind> = Pieces[K];

/**
 * One piece of a shown text, in order.
 */
type Piece = Pieces[Kind];

/**
 * A table of one function per kind of piece, each given its own kind's piece.
 */
type ByKind<C, R> = { readonly [K in Kind]: (piece: PieceOf<K>, context: C) => R };

/**
 * A table of each kind of piece's text as shown, given the piece alone.
 */
type Shown = { readonly [K in Kind]: (piece: PieceOf<K>) => string };

/**
 * A text's pieces, each told what it is where it stands, or the text's refusal. A text read again
 * for its stated readings ({@link liftedPiecesOf}) gives, beside its pieces, the words said for
 * each piece of a stated reading's words: the alias's words for the first, none for the rest.
 */
type Told =
  | Readonly<{ ok: true; pieces: readonly Piece[]; stated?: ReadonlyMap<Piece, readonly string[]> }>
  | Refused;

/**
 * The pieces a text read as written spares the refusals that judge a piece where it stands: none.
 * Only a text read again for its stated readings spares their words ({@link liftedPiecesOf}).
 */
const UNLIFTED: ReadonlySet<Piece> = new Set();

/**
 * A group {@link PIECE} names.
 */
type PieceName =
  | "bar"
  | "blank"
  | "brace"
  | "coefficient"
  | "decimal"
  | "dollars"
  | "exponent"
  | "file"
  | "fraction"
  | "group"
  | "hyphen"
  | "mark"
  | "meridiem"
  | "number"
  | "optional"
  | "ordinal"
  | "phone"
  | "pause"
  | "phrase"
  | "primed"
  | "ratio"
  | "rate"
  | "prefix"
  | "decade"
  | "root"
  | "segment"
  | "repeating"
  | "sign"
  | "slash"
  | "space"
  | "subscript"
  | "caret"
  | "suffix"
  | "symbol"
  | "time"
  | "variable"
  | "word";

/**
 * The groups {@link PIECE} names, each matched or not.
 */
type PieceNames = Record<PieceName, string | undefined>;

/**
 * Where a match of {@link PIECE} stands in its text.
 */
interface Span {
  readonly shown: string;
  readonly at: number;
  readonly end: number;
}

/**
 * Build the piece a match's text holds, none for white space.
 */
type Builder = (text: string, span: Span) => Piece | undefined;

/**
 * The pieces around one piece, as a refusal reads them.
 */
interface Around {
  readonly pieces: readonly Piece[];
  readonly at: number;
  readonly before: Piece | undefined;
  readonly after: Piece | undefined;
  readonly afterAfter: Piece | undefined;
  readonly beforeBefore: Piece | undefined;
  readonly words: number;
  readonly named: ReadonlySet<string>;
  readonly quoted: boolean;
  readonly alone: ReadonlySet<string>;
  readonly powered: boolean;
  readonly letterPower: boolean;
  readonly numbered: ReadonlySet<string>;
}

/**
 * One told piece's place in its text, as its words are said there.
 */
interface Place {
  readonly pieces: readonly Piece[];
  readonly at: number;
  readonly before: Piece | undefined;
  readonly next: Piece | undefined;
  readonly named: ReadonlySet<string>;
  readonly variables: ReadonlySet<string>;
  readonly ends: boolean;
}

/**
 * The code point of Unicode's superscript form of each small Latin letter, a to z: MODIFIER LETTER
 * SMALL A to Z (Spacing Modifier Letters, Phonetic Extensions and their Supplement, and U+107A5
 * MODIFIER LETTER SMALL Q, Latin Extended-F, added in Unicode 14.0), but for i and n SUPERSCRIPT
 * LATIN SMALL LETTER I and N (U+2071, U+207F), which stand for them in Superscripts and
 * Subscripts (the Unicode code charts; each decomposes `<super>` to its letter).
 *
 * @formatConstant
 */
const SUPERSCRIPT_LETTER_POINTS: readonly number[] = [
  0x1d_43, 0x1d_47, 0x1d_9c, 0x1d_48, 0x1d_49, 0x1d_a0, 0x1d_4d, 0x2_b0, 0x20_71, 0x2_b2, 0x1d_4f,
  0x2_e1, 0x1d_50, 0x20_7f, 0x1d_52, 0x1d_56, 0x1_07_a5, 0x2_b3, 0x2_e2, 0x1d_57, 0x1d_58, 0x1d_5b,
  0x2_b7, 0x2_e3, 0x2_b8, 0x1d_bb,
];

/**
 * The superscript letters ({@link SUPERSCRIPT_LETTER_POINTS}), each by the small letter its
 * compatibility decomposition writes (NFKC). A power written in one, alone right after a closing
 * bracket, raises the group to a letter's power ("(1/3)ⁿ" "to the N power") where the sentence
 * defines the letter as a variable ({@link letterPowersOf}); `#plate/speech/said.ts` writes a
 * `sup` of one small letter in it after a closing bracket and leaves that to `read`.
 */
export const SUPERSCRIPT_LETTERS: ReadonlyMap<string, string> = new Map(
  SUPERSCRIPT_LETTER_POINTS.map((point) => {
    const raised = String.fromCodePoint(point);

    return [raised, raised.normalize("NFKC")];
  }),
);

/**
 * The superscript letters as a pattern's class's members ({@link PIECE}).
 */
const RAISED_LETTERS = [...SUPERSCRIPT_LETTERS.keys()].join("");

/**
 * What a letter's power stands right after: a closing bracket.
 */
const LETTER_POWER_BASES: ReadonlySet<string> = new Set([")", "]"]);

/**
 * The closing brackets a letter's power stands after ({@link LETTER_POWER_BASES}) as a pattern's
 * class's members ({@link PIECE}).
 */
const LETTER_POWER_BASE = [...LETTER_POWER_BASES].map((bracket) => `\\${bracket}`).join("");

/**
 * Tell whether a superscript letter written at a text's end would stand where `read` takes it for a
 * power, right after a closing bracket ({@link LETTER_POWER_BASES}); whether it is one, `read`
 * tells by its sentence ({@link letterPowersOf}). `#plate/speech/said.ts` raises a `sup` of one
 * small letter there.
 *
 * @param text The text before it.
 * @returns Whether it would.
 */
export const isLetterPowerPlace = (text: string): boolean =>
  LETTER_POWER_BASES.has(text.at(-1) ?? "");

/**
 * One piece at a time, from where the last ended: a telephone number in North America's shapes, its
 * area code and exchange from 2 ("1-555-310-4477", "555-310-4477", "(555) 310-4477"), no letter,
 * digit, sign or operator before it and no letter, digit, "%" or hyphen after it; a time ("4:25");
 * an ordinal ("3rd"); a coefficient ("4x"); dollars ("$3.40", "$ 32"); a decimal ("2.07"), or with
 * no whole part where its point follows no letter, digit or point (".5", "[.4, 3]"; never a stop
 * before a number set apart: "Add 3. 5 more."); a fraction ("3/4"); a ratio of two terms or more,
 * one separator throughout, each term's thousands set off by commas or not ("4:7", "4 : 7",
 * "3 : 4 : 5", "1,760:1"); a run of digits, its thousands set off by commas ("1,000"); an
 * exponent in superscripts ("²", "⁻³"), or one superscript letter alone right after a closing
 * bracket, where its letter is a variable the text defines ("(1/3)ⁿ" after "f(n) =",
 * {@link SUPERSCRIPT_LETTERS}, {@link letterPowersOf}), but before a root's sign only a single
 * "²", "³" or "⁴" right after a letter or a closing bracket ("7ab²√(2b)", a power times a square
 * root, as main reads it): any other run there ("⁵√(n²)", "¹²√x"), one after a digit ("2³√x", where
 * it writes the root's index "2∛x" more often than a power) or one with nothing to raise writes a
 * root's index no rule says yet, and its first superscript is refused; a blank; Latin's
 * abbreviations and initials ("e.g.", "U.S."); a word's optional ending ("a(n)", "box(es)"); a
 * hyphen joining a number or a word to a word ("3-inch"); a sign; a grouping symbol; a root `√`; an
 * absolute value's bar; a stacked fraction's braces; a segment's bar (`‾PQ`); the symbols `∠ △ π %
 * ° &` and a dollar's sign no amount follows (`$`); a point's name primed ("P′Q′"); "a.m." and
 * "p.m." (or "am" and "pm" after a number); the mathematical italic "𝑎"; a file's name, a word and
 * a file's extension ("sketch.png"); a word (letters, Latin's with diacritics among them but never
 * alone, with the apostrophes and hyphens between them, or the cent's sign); a suffix's hyphen
 * after "suffix" or "ending" ("the suffix -ship"); the marks a voice only pauses at (quotation
 * marks, dashes, a bullet a space or the text's edge sets apart on one side at least, a zero-width
 * space), but only a bullet a letter or its line's edge is nearest on one side at least, or a
 * sentence's mark or a zero-width space before it, never one written closed between two characters
 * ("m•n") or one between numbers ("3 • 4", {@link PAUSES}), which may be a product's dot; a
 * sentence's mark (`.` `,` `?` `!` `;` before no letter, or `:` before a space or the end); a comma
 * before a letter alone ("(m,n)"), which {@link settledOf} reads or refuses; or white space. The
 * first character none of these starts is the one no rule says. The pattern is `regex.as`, its
 * groups named by hand: arkregex's inference of so many groups is too deep to instantiate.
 */
const PIECE = regex.as<string, { names: PieceNames }>(
  `(?<phone>(?<![0-9A-Za-z\\-−+×÷=*/<>.,])(?:(?:1-)?[2-9][0-9]{2}-|\\([2-9][0-9]{2}\\) )[2-9][0-9]{2}-[0-9]{4}(?![0-9A-Za-z%\\-]))|(?<time>[0-9]{1,2}:[0-9]{2})(?![0-9])|(?<ordinal>(?:[0-9]{1,3}(?:,[0-9]{3})+|[0-9]+)(?:[sS][tT]|[nN][dD]|[rR][dD]|[tT][hH]))(?![A-Za-z])|(?<decade>[0-9]+s)(?![A-Za-z'’])|(?<coefficient>[0-9]+(?![ap]m(?![A-Za-z]))[A-RT-Za-rt-z][a-z]*)(?![A-Za-z0-9'’]|-[A-Za-z])|(?<dollars>\\$ ?(?:[0-9]{1,3}(?:,[0-9]{3})+|[0-9]+)(?:\\.[0-9]+)?)|(?<repeating>(?:[0-9]+\\.[0-9]+|0\\.) ?‾[0-9]+)(?![0-9])|(?<decimal>(?:[0-9]{1,3}(?:,[0-9]{3})+|[0-9]+|(?<![0-9A-Za-z.]))\\.[0-9]+)(?![0-9])|(?<fraction>[0-9]+\\/[0-9]+)|(?<ratio>(?:[0-9]{1,3}(?:,[0-9]{3})+|[0-9]+)(?::(?:[0-9]{1,3}(?:,[0-9]{3})+|[0-9]+))+|(?:[0-9]{1,3}(?:,[0-9]{3})+|[0-9]+)(?: : (?:[0-9]{1,3}(?:,[0-9]{3})+|[0-9]+))+)(?![0-9])|(?<number>[0-9]{1,3}(?:,[0-9]{3})+(?![0-9])|[0-9]+)|(?<exponent>⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+(?![⁰¹²³⁴⁵⁶⁷⁸⁹√${RAISED_LETTERS}])|(?<=[A-Za-z)\\]])[²³⁴](?=√)|(?<=[${LETTER_POWER_BASE}])[${RAISED_LETTERS}](?![⁰¹²³⁴⁵⁶⁷⁸⁹⁻√${RAISED_LETTERS}]))|(?<subscript>(?<=[A-Za-zθ]|𝑎)[₀₁₂₃₄₅₆₇₈₉ₙₓᵢⱼₖₘ₋₊]+)|(?<caret>\\^(?=\\())|(?<blank>_+|[□☐▢])|(?<phrase>e\\.g\\.|i\\.e\\.|etc\\.|vs\\.|(?:[A-Z]\\.){2,}['’]s(?![A-Za-z])|[A-Z][a-z]{0,3}\\.['’]s(?![A-Za-z])|(?:[A-Z]\\.){2,})|(?<optional>(?<=\\ba)\\(n\\)|(?<=[A-Za-z]{2})\\((?:s|es)\\))|(?<suffix>(?<=\\b(?:[Ss]uffix(?:es)?|[Ee]nding(?:s)?) (?:[“‘'"]?[\\-–][A-Za-z]+[”’'"]?,? (?:(?:and|or) )?)*[“‘'"]?)[\\-–](?=[A-Za-z]))|(?<prefix>(?<=[A-Za-z]{2})[\\-–](?=\\s+[A-Za-z]|\\s*[(\\[‘“'"]|[,.’”]|$))|(?<hyphen>(?<=[0-9A-Za-z] ?)[\\-‑](?=[A-Za-z]{2})|(?<=[A-Za-z]{2})[\\-‑](?= ?[0-9A-Za-z]))|(?<sign>[+−×÷=<>≤≥≠–→∼±∪∉≅∥\\-]|(?<= )~(?= )|(?<=[0-9])[·⋅](?=[A-Za-z(√∛∜π𝑎]))|(?<slash>\\/)|(?<group>[()\\[\\]⟨⟩])|(?<root>[√∛∜]|(?<![0-9A-Za-z)\\]⁰¹²³⁴⁵⁶⁷⁸⁹])[⁵⁶⁷⁸⁹]√)|(?<bar>[|∣])|(?<brace>\\}\\/\\{|[{}])|(?<segment>‾[A-Z]+)|(?<symbol>[∠△π%°&©®™∞θΔ$])|(?<primed>(?:[A-Z](?:′′| ?′|[′'’])?)*[A-Z](?:′′| ?′|[′'’])(?:[A-Z](?:′′| ?′|[′'’])?)*)(?![A-Za-z])|(?<meridiem>[ap]\\.m\\.|(?<=[0-9] ?)[AP]\\.M ?\\.|(?<=[0-9] ?)[ap]m(?![A-Za-z]))|(?<variable>𝑎)|(?<file>(?<![A-Za-z0-9_\\-'’.\\u200b])(?:[a-z]{3,}|[A-Z][a-z]{2,})\\.(?:png|jpe?g|gif|svg|webp|pdf|txt|csv|wav|docx?))(?![A-Za-z0-9_'’\\-])|(?<rate>[A-Za-z]+\\/[A-Za-z]+)(?![A-Za-z])|(?<word>(?=[À-ÖØ-öø-ÿĀ-ſ]*[A-Za-z])[A-Za-zÀ-ÖØ-öø-ÿĀ-ſ]+(?:['’‘‑\\-][A-Za-zÀ-ÖØ-öø-ÿĀ-ſ]+)*|¢)|(?<pause>[“”"‘’'—…\\u200b]|(?:(?<!\\S)|(?=•(?!\\S)))(?:(?<=(?:^|\\n|[A-Za-zÀ-ÖØ-öø-ÿĀ-ſ.,;:?!\\u200b])[^\\S\\n]*)•|•(?=[^\\S\\n]*(?:$|\\n|[A-Za-zÀ-ÖØ-öø-ÿĀ-ſ]))))|(?<mark>[.,?!;](?![A-Za-z])|:(?=\\s|$)|,(?=[A-Za-z](?![A-Za-z0-9])))|(?<space>\\s+)`,
  "uy",
);

/**
 * White space, one character of it: before a grouping symbol it sets the symbol apart from what
 * comes before.
 */
const SPACE = regex("^\\s$", "u");

/**
 * A letter, where a coefficient's letters start.
 */
const LETTER = regex("[A-Za-z]", "u");

/**
 * A run of two or three letters in lower case, which a voice may read as a word or by its letters
 * ("ab", "sum"); a longer run is a word ("apples").
 */
const LOWER_RUN = regex("^[a-z]{2,3}$", "u");

/**
 * A format character (Unicode's category Cf: a soft hyphen, a joiner, a direction mark), which
 * shows nothing and is dropped; the zero-width space and the zero-width no-break space aside, which
 * part the words they stand between as a pause and as white space do.
 */
const FORMAT = regex("(?![\\u200b\\uFEFF])\\p{Cf}", "gu");

/**
 * A text of format characters alone (Unicode's category Cf, {@link FORMAT}'s, the zero-width space
 * and the zero-width no-break space among them), spaces between: the page draws nothing for it, so
 * `#plate/speech/said.ts` makes no part of it.
 */
export const UNSEEN = regex("^[\\p{Cf} ]+$", "u");

/**
 * A full-width form of an ASCII character (U+FF01 to U+FF5E: "＄", "＜"), whose compatibility
 * decomposition (NFKC) is that character.
 */
const FULL_WIDTH = regex("[\uFF01-\uFF5E]", "gu");

/**
 * How far a full-width form stands above the ASCII character it is compatible with.
 *
 * @formatConstant
 */
const FULL_WIDTH_OFFSET = 0xfe_e0;

/**
 * The mark a stated reading's alias opens with in a part's spoken text, U+FFFE: a noncharacter, a
 * code point "permanently reserved for internal use" (The Unicode Standard, definition D14), which
 * XML's Char excludes (XML 1.0 and XML 1.1, section 2.2), so no document's text holds it, written
 * as itself, by a character reference or through an entity. `#plate/speech/said.ts` writes each
 * alias it says between this mark and {@link STATED_CLOSE}, and {@link read} lifts the text's own
 * refusal at the alias's words, and only that ({@link statedReadingOf}).
 */
export const STATED_OPEN = "\uFFFE";

/**
 * The mark a stated reading's alias closes with ({@link STATED_OPEN}), U+FFFF, a noncharacter too.
 */
export const STATED_CLOSE = "\uFFFF";

/**
 * Either mark of a stated reading's run ({@link STATED_OPEN}, {@link STATED_CLOSE}), each one.
 */
const STATED_MARKS = regex("[\uFFFE\uFFFF]", "gu");

/**
 * Either mark of a stated reading's run, the first a text holds.
 */
const STATED_MARK = regex("[\uFFFE\uFFFF]", "u");

/**
 * Give a text without the marks of its stated readings' runs ({@link STATED_OPEN}): the text as
 * the candidate sees it, which every rule reads first and a refusal names.
 *
 * @param text The text.
 * @returns The text without the marks.
 */
export const unmarkedOf = (text: string): string => text.replaceAll(STATED_MARKS, "");

/**
 * Any character but a mark of a stated reading's run ({@link STATED_OPEN}), each one.
 */
const UNSTATED = regex("[^\uFFFE\uFFFF]", "gu");

/**
 * Give the marks of a text's stated readings' runs, in order, and nothing else of it
 * ({@link STATED_OPEN}, {@link STATED_CLOSE}).
 *
 * @param text The text.
 * @returns Its marks.
 */
export const marksOf = (text: string): string => text.replaceAll(UNSTATED, "");

/**
 * A unit's abbreviation written alone, squared or cubed or not ("cm", "ft²", "cm³"), or a rate of
 * two ("km/h"): a choice that names a unit.
 */
const UNIT_ALONE = regex(
  "^(?<unit>[A-Za-z]{2,})(?<power>[²³]?)$|^(?<rate>[A-Za-z]+/[A-Za-z]+)$",
  "u",
);

/**
 * A line break between rows of a text: a system's equations, one to a row, where each row holds a
 * sign of a relation ({@link ROW_RELATION}, {@link read}).
 */
const ROW_BREAK = regex("\n");

/**
 * A sign of a relation in a row ({@link RELATIONS}): a row that holds one is an equation or an
 * inequality, and a line break between two such rows parts a system's rows ({@link read}).
 */
const ROW_RELATION = regex("[=<>≤≥≠]", "u");

/**
 * The word in small letters of two or more a row opens with, if it opens with one
 * ({@link isRowGoingOn}).
 */
const ROW_WORD = regex.as<string, { names: { word: string } }>("^\\s*(?<word>\\p{Ll}{2,})", "u");

/**
 * Two equations run together on one line, a number ending the first and a letter's coefficient
 * opening the second with only a space between ("p = 5 3p − q = 2"): a system whose line break was
 * lost, its second row's coefficient named. Said as written it would join the two ("five three P"),
 * so it is refused; two numbers set apart are a pause already ("= 6 6 × 3", "six, six times").
 */
const FUSED_ROWS = regex("=\\s?[−\\-]?[0-9]+(?:[.,][0-9]+)* (?<row>[0-9]+)[A-Za-z](?=[^=]*=)", "u");

/**
 * A number opening a text set apart from its words by a margin's gap, three white-space characters
 * or more, before a word in lower case: a poem's line number before a line that runs on from the
 * line before ("15   until dark."), which a voice would read into the line ("Fifteen until"), and
 * a passage's reader never says.
 */
const MARGIN_NUMBER = regex("^\\s*(?<number>[0-9]{1,3})\\s{3,}(?=[a-z])", "u");

/**
 * A digit, which a unit written straight before ("cm2", "m/s2") makes a power written flat.
 */
const DIGIT = regex("^[0-9]$", "u");

/**
 * A letter alone, in lower case.
 */
const LONE_LETTER = regex("^[a-z]$", "u");

/**
 * A capital alone, a point's name where it follows a figure's word ("Kite P Q R S").
 */
const LONE_CAPITAL = regex("^[A-Z]$", "u");

/**
 * A word's first letter, a capital.
 */
const CAPITAL = regex("^[A-Z]", "u");

/**
 * A run of capitals that may name points ("PQR").
 */
const NAME = regex("^[A-Z]{2,6}$", "u");

/**
 * A capital alone, a set's or a point's name ("A ∪ B").
 */
const CAPITAL_ALONE = regex("^[A-Z]$", "u");

/**
 * A word of two capitals or more ("TV", "PQR").
 */
const SHOUTED = regex("^\\p{Lu}{2,}$", "u");

/**
 * A well-formed Roman numeral from 1 to 39 ("IV", "XXXIX"; never "IIII", "VX" or "XL"), its tens
 * and its ones: the numerals a count or a rank is written with that no initials spell.
 */
const ROMAN = regex("^(?<tens>X{0,3})(?<ones>IX|IV|V?I{0,3})$", "u");

/**
 * The words after which a Roman numeral is a count ("Act III" "Act three", "World War II" "World
 * War two"), "war" only after "world", "quadrant" only to {@link QUADRANTS}.
 */
const NUMERAL_NOUNS: ReadonlySet<string> = new Set([
  "act",
  "book",
  "chapter",
  "figure",
  "grade",
  "level",
  "method",
  "option",
  "part",
  "phase",
  "quadrant",
  "statement",
  "table",
  "unit",
  "volume",
  "war",
]);

/**
 * The quadrants a plane has, numbered I to IV ("Quadrant III" "Quadrant three"): after "Quadrant" a
 * greater numeral numbers no quadrant, so its one letter is the letter as written ("Quadrant V")
 * and a run of letters is refused ("Quadrant VI").
 */
const QUADRANTS = 4;

/**
 * The titles a ruler's or a saint's name follows, after which, with the name or straight after the
 * title, a Roman numeral is a rank ("King Odo IV" "King Odo the fourth", "Pope IV" "Pope the
 * fourth").
 */
const TITLES: ReadonlySet<string> = new Set([
  "czar",
  "duchess",
  "duke",
  "emperor",
  "empress",
  "king",
  "pharaoh",
  "pope",
  "prince",
  "princess",
  "queen",
  "saint",
  "sultan",
  "tsar",
]);

/**
 * Give a Roman numeral's value ({@link ROMAN}), or none where the text is no such numeral.
 *
 * @param text The text.
 * @returns Its value, or none.
 */
const romanValueOf = (text: string): number | undefined => {
  const groups = ROMAN.exec(text)?.groups;
  if (text === "" || groups === undefined) {
    return undefined;
  }

  const { ones, tens } = groups;
  const unit = ones.startsWith("IX") ? 9 : ones.startsWith("IV") ? 4 : 0;
  const rest = unit === 0 ? (ones.startsWith("V") ? 5 : 0) + ones.replace("V", "").length : unit;

  return 10 * tens.length + rest;
};

/**
 * Give how a Roman numeral is read where it stands ({@link romanValueOf}): a count after a
 * capitalized noun of {@link NUMERAL_NOUNS} ("Part II" "Part two", "Quadrant I" "Quadrant one"),
 * after "Quadrant" only to IV ({@link QUADRANTS}); a rank after a capitalized title of
 * {@link TITLES}, or after a title and a capitalized name, two letters or more ("King Odo IV" "King
 * Odo the fourth"), a numeral of one letter there ("I", "V", "X") never a rank. None anywhere else
 * ("Hal VIII", "Ode IV", "Quadrant VI"), where a run of letters is refused ({@link isWordRefused}).
 *
 * @param pieces The text's pieces.
 * @param at The numeral's place.
 * @returns Its words, or none.
 */
const numeralOf = (pieces: readonly Piece[], at: number): string | undefined => {
  const [piece, before] = [pieces[at], pieces[at - 1]];
  const value = piece?.kind === "word" ? romanValueOf(piece.text) : undefined;
  if (value === undefined || piece?.kind !== "word" || !isCapitalized(before)) {
    return undefined;
  }

  const noun = lowerOf(before);
  if (NUMERAL_NOUNS.has(noun)) {
    const unnumbered =
      (noun === "war" && lowerOf(pieces[at - 2]) !== "world") ||
      (noun === "quadrant" && value > QUADRANTS);

    return unnumbered ? undefined : numberWords(value);
  }

  const titled =
    TITLES.has(noun) ||
    (isAfterName(pieces, at) &&
      isCapitalized(pieces[at - 2]) &&
      TITLES.has(lowerOf(pieces[at - 2])));

  return piece.text.length > 1 && titled ? `the ${ordinalWords(value)}` : undefined;
};

/**
 * Tell whether a piece follows a name: a capitalized word, no run of capitals, that does not open
 * its sentence ("King Odo IV", "Jo Ames MD").
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it does.
 */
const isAfterName = (pieces: readonly Piece[], at: number): boolean => {
  const before = pieces[at - 1];

  return (
    before?.kind === "word" &&
    isCapitalized(before) &&
    !SHOUTED.test(before.text) &&
    !opensSentence(pieces, at - 1)
  );
};

/**
 * A denominator that is a power of ten from a thousand whose part's words start with no
 * "hundred" ("1000" "thousandths", "10000" "ten-thousandths", "1000000" "millionths"); a part
 * "hundred-thousandths" sounds as a numerator's "hundred" and "thousandths" ("3/100000" as
 * "300/1000").
 */
const POWER_OF_TEN = regex("^1(?:000)+0?$", "u");

/**
 * A power of ten whose part's words start with "ten" ("10000" "ten-thousandths"), which after a
 * numerator's words ending in "hundred" or a scale sounds as a numerator's "ten" ("300/10000" as
 * "310/1000").
 */
const TEN_POWER = regex("^10(?:000)+$", "u");

/**
 * A mark, which follows the word before it with no space.
 */
const MARK = regex("^[.,?!:;]$", "u");

/**
 * A text's end at a sentence's end.
 */
const ENDED = regex("[.?!]$", "u");

/**
 * A round number's leading "one", which a fraction's part leaves unsaid ("3/100" is "three
 * hundredths").
 */
const LEADING_ONE = regex("^one ", "u");

/**
 * Where a number's words break: a space, or the hyphen of its tens and ones.
 */
const WORD_BREAK = regex("[ \\-]", "u");

/**
 * A whole number written with a leading zero and another digit ("0101", "007", "Room 042"): no
 * cardinal is written with a leading zero, so the numeral is a string of digits, a binary
 * number's, a code's or a label's, said digit by digit ("zero one zero one"), as a number asked is
 * ({@link askedOf}). "0" alone and a decimal ("0.5") keep their readings.
 */
const LEADING_ZERO = regex("^0[0-9]", "u");

/**
 * A whole number's head as written: one to three digits.
 */
const HEAD = regex("^[0-9]{1,3}$", "u");

/**
 * A group of a number's thousands: exactly three digits.
 */
const THOUSANDS = regex("^[0-9]{3}$", "u");

/**
 * A mark said twice over, a comma before or after an ending mark, or a full stop before a
 * question's mark, where pauses meet: the ending one stays; "a.m." and "p.m." keep their stop and
 * the mark after them ("eight a.m.,").
 */
const DOUBLED_MARKS = regex(
  ",+([.,?!:;])|(?<=[.?!:;])(?<![ap]\\.m\\.),+|(?<![ap]\\.m)\\.(?=[?!])",
  "gu",
);

/**
 * A full stop after an abbreviation's own ("p.m.."), which is one; an ellipsis ("...") stays.
 */
const DOUBLED_STOPS = regex("(?<!\\.)\\.\\.(?!\\.)", "gu");

/**
 * Marks before the first word, where a text opens with a pause or a mark no word goes before: a
 * script starts with a word.
 */
const LEADING_MARKS = regex("^[,.;:?!\\s]+", "u");

/**
 * A pause a reading ends on, which its ending full stop takes the place of, so a script never ends
 * with two marks: a colon a text ends on, as a heading does ("Steps:"), a comma or a semicolon a
 * line or a stem that runs on ends on ("the kettle hummed,", "past the mill;"), a dash said as a
 * pause ("means—"), or a comma the reading closes a group with ("…, close parenthesis,").
 */
const CLOSING_COLON = regex("[:,;]$", "u");

/**
 * What a voice says as written: letters first (Latin's, with diacritics or not), then letters,
 * spaces, apostrophes, hyphens and the marks of a sentence, a line break between a word or a
 * mark and the next word (a verse line's end, {@link breakBefore}), and a year prose writes
 * ({@link isWrittenYear}): four digits from 1000 to 1999 standing as a word, first or after a
 * space, with no digit, letter, apostrophe or hyphen against them; no other digit and no sign.
 */
const SAYABLE = regex(
  "^(?:[A-Za-zÀ-ÖØ-öø-ÿĀ-ſ]|1[0-9]{3}(?![0-9A-Za-zÀ-ÖØ-öø-ÿĀ-ſ'’\\-]))(?:[A-Za-zÀ-ÖØ-öø-ÿĀ-ſ'’ ,.?!:;\\-]|(?<=[A-Za-zÀ-ÖØ-öø-ÿĀ-ſ'’,.?!:;])\n(?=[A-Za-zÀ-ÖØ-öø-ÿĀ-ſ])|(?<= )1[0-9]{3}(?![0-9A-Za-zÀ-ÖØ-öø-ÿĀ-ſ'’\\-]))*$",
  "u",
);

/**
 * The words of the numbers below twenty.
 */
const SMALL = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
] as const;

/**
 * The words of the tens from twenty, by their tens digit less two.
 */
const TENS = [
  "twenty",
  "thirty",
  "forty",
  "fifty",
  "sixty",
  "seventy",
  "eighty",
  "ninety",
] as const;

/**
 * The suffix of an ordinal by its last digit, 11 to 13 aside.
 */
const SUFFIXES = ["th", "st", "nd", "rd"] as const;

/**
 * The least whole number not said: the words read below a trillion ("nine hundred ninety-nine
 * billion …").
 *
 * @formatConstant
 */
const TRILLION = 1_000_000_000_000;

/**
 * The scales a number's words name its groups of three digits by, largest first, each with its
 * value.
 *
 * @formatConstant
 */
const SCALE_WORDS = [
  [1_000_000_000, "billion"],
  [1_000_000, "million"],
  [1000, "thousand"],
] as const;

/**
 * The most letters written straight after a number that are said as variables, each by its name
 * ("2abc" "two A B C"); a longer run ("3apples") may be a word, never spelled, and is refused.
 */
const MOST_VARIABLES = 3;

/**
 * The words said for each sign but the dashes, whose words depend on where they stand; an arrow is
 * "to", a rule's input to its output ("Start 5 → End __", "(a, b) → (b, a)"), where
 * {@link isArrowBetween} says it stands between two values.
 */
const SIGNS: ReadonlyMap<string, string> = new Map([
  ["+", "plus"],
  ["−", "minus"],
  ["×", "times"],
  ["÷", "divided by"],
  ["=", "equals"],
  ["<", "is less than"],
  [">", "is greater than"],
  ["≤", "is less than or equal to"],
  ["≥", "is greater than or equal to"],
  ["≠", "is not equal to"],
  ["→", "to"],
  ["±", "plus or minus"],
  ["∪", "union"],
  ["∉", "is not an element of"],
  ["≅", "is congruent to"],
  ["∥", "is parallel to"],
  ["|", "given"],
]);

/**
 * The words said for each grouping symbol around mathematics, each set off by commas so a voice
 * pauses where the grouping starts and ends ("2 × [ (9 − 3) × 4 ]" is "two times, open bracket,
 * open parenthesis, nine minus three, close parenthesis, times four, close bracket").
 */
const GROUPS: ReadonlyMap<string, string> = new Map([
  ["(", "open parenthesis"],
  [")", "close parenthesis"],
  ["[", "open bracket"],
  ["]", "close bracket"],
]);

/**
 * Each opening grouping symbol's closing one.
 */
const CLOSING: ReadonlyMap<string, string> = new Map([
  ["(", ")"],
  ["[", "]"],
  ["⟨", "⟩"],
]);

/**
 * The part each of a stacked fraction's braces plays.
 */
const BRACE_PARTS: ReadonlyMap<string, BracePart> = new Map<string, BracePart>([
  ["{", "open"],
  ["}/{", "middle"],
  ["}", "close"],
]);

/**
 * The digit each superscript digit writes.
 */
const SUPERSCRIPT_DIGITS: ReadonlyMap<string, string> = new Map([
  ["⁰", "0"],
  ["¹", "1"],
  ["²", "2"],
  ["³", "3"],
  ["⁴", "4"],
  ["⁵", "5"],
  ["⁶", "6"],
  ["⁷", "7"],
  ["⁸", "8"],
  ["⁹", "9"],
]);

/**
 * The units whose abbreviation alone is no English word, each abbreviation and its words, singular
 * and plural: centimeters, meters, feet and cents. A lone letter after a number is a unit only
 * where it is one of these ("5 m"); any other is refused there ("5 s").
 */
const UNITS: ReadonlyMap<string, readonly [string, string]> = new Map<
  string,
  readonly [string, string]
>([
  ["cm", ["centimeter", "centimeters"]],
  ["m", ["meter", "meters"]],
  ["ft", ["foot", "feet"]],
  ["¢", ["cent", "cents"]],
]);

/**
 * The units read after a number, a decimal, a fraction or a blank, each abbreviation and its words,
 * singular and plural ("20 g" is "twenty grams", "1 mL" "one milliliter"); "in" only where it ends
 * its sentence or phrase ("4 in." is "four inches", "put 4 in the box" holds the word).
 */
const READ_UNITS: ReadonlyMap<string, readonly [string, string]> = new Map<
  string,
  readonly [string, string]
>([
  ...UNITS,
  ["kg", ["kilogram", "kilograms"]],
  ["g", ["gram", "grams"]],
  ["mg", ["milligram", "milligrams"]],
  ["km", ["kilometer", "kilometers"]],
  ["mm", ["millimeter", "millimeters"]],
  ["mL", ["milliliter", "milliliters"]],
  ["ml", ["milliliter", "milliliters"]],
  ["L", ["liter", "liters"]],
  ["lb", ["pound", "pounds"]],
  ["lbs", ["pound", "pounds"]],
  ["oz", ["ounce", "ounces"]],
  ["yd", ["yard", "yards"]],
  ["mi", ["mile", "miles"]],
  ["hr", ["hour", "hours"]],
  ["hrs", ["hour", "hours"]],
  ["min", ["minute", "minutes"]],
  ["sec", ["second", "seconds"]],
  ["in", ["inch", "inches"]],
  ["gal", ["gallon", "gallons"]],
  ["N", ["newton", "newtons"]],
  ["J", ["joule", "joules"]],
]);

/**
 * The units read after a whole number or a decimal alone ("5 s" "five seconds", "2 gal" "two
 * gallons", "60 mph" "sixty miles per hour"), never after a fraction or a blank, where a lone
 * letter is a variable's ("__ s").
 */
const NUMBER_UNITS: ReadonlyMap<string, readonly [string, string]> = new Map<
  string,
  readonly [string, string]
>([
  ["s", ["second", "seconds"]],
  ["h", ["hour", "hours"]],
  ["qt", ["quart", "quarts"]],
  ["mph", ["mile per hour", "miles per hour"]],
]);

/**
 * Every unit a word after a number is read as: {@link READ_UNITS} and {@link NUMBER_UNITS}.
 */
const WORD_UNITS: ReadonlyMap<string, readonly [string, string]> = new Map([
  ...READ_UNITS,
  ...NUMBER_UNITS,
]);

/**
 * The words of every unit read, one and many ("kilogram", "kilograms").
 */
const UNIT_NAMES: ReadonlySet<string> = new Set([...READ_UNITS.values()].flat());

/**
 * A unit squared or cubed, its words after "square" or "cubic" ("cm²" is "square centimeters",
 * "inches³" "cubic inches").
 */
const MEASURES: ReadonlyMap<string, string> = new Map([
  ["cm", "centimeters"],
  ["centimeters", "centimeters"],
  ["m", "meters"],
  ["meters", "meters"],
  ["mm", "millimeters"],
  ["millimeters", "millimeters"],
  ["km", "kilometers"],
  ["kilometers", "kilometers"],
  ["ft", "feet"],
  ["feet", "feet"],
  ["in", "inches"],
  ["inches", "inches"],
  ["yd", "yards"],
  ["yards", "yards"],
  ["mi", "miles"],
  ["miles", "miles"],
  ["unit", "units"],
  ["units", "units"],
]);

/**
 * The ordinals not made by adding "th" to the cardinal; a cardinal ending in "y" makes "ieth"
 * ("twentieth").
 */
const IRREGULAR_ORDINALS: ReadonlyMap<string, string> = new Map([
  ["one", "first"],
  ["two", "second"],
  ["three", "third"],
  ["five", "fifth"],
  ["eight", "eighth"],
  ["nine", "ninth"],
  ["twelve", "twelfth"],
]);

/**
 * The temperature scales a degree's sign is read with ("30° F" is "thirty degrees Fahrenheit").
 */
const SCALES: ReadonlyMap<string, string> = new Map([
  ["F", "Fahrenheit"],
  ["C", "Celsius"],
]);

/**
 * What each symbol says but the degree's sign, whose words depend on where it stands.
 */
const SYMBOLS: ReadonlyMap<string, string> = new Map([
  ["∠", "angle"],
  ["△", "triangle"],
  ["π", "pi"],
  ["%", "percent"],
  ["&", "and"],
  ["©", "copyright"],
  ["∞", "infinity"],
  ["θ", "theta"],
  ["Δ", "delta"],
]);

/**
 * The named functions said before their argument ("sin x" "sine of X", "ln(x)" "natural log of
 * X"), each written in lower case, as {@link functionsOf} finds them.
 */
const FUNCTION_NAMES: ReadonlyMap<string, string> = new Map([
  ["sin", "sine"],
  ["cos", "cosine"],
  ["tan", "tangent"],
  ["sec", "secant"],
  ["csc", "cosecant"],
  ["cot", "cotangent"],
  ["arcsin", "arc sine"],
  ["arccos", "arc cosine"],
  ["arctan", "arc tangent"],
  ["ln", "natural log"],
  ["log", "log"],
]);

/**
 * The names a trigonometric function's inverse is said by where its name is raised to the power
 * minus one before its argument ("sin⁻¹ x" "arc sine of X"), as "arcsin" is
 * ({@link FUNCTION_NAMES}); the other names raised so ("log⁻¹ x", "arcsin⁻¹ x") have no one
 * reading.
 */
const INVERSE_NAMES: ReadonlyMap<string, string> = new Map([
  ["sin", "arc sine"],
  ["cos", "arc cosine"],
  ["tan", "arc tangent"],
  ["sec", "arc secant"],
  ["csc", "arc cosecant"],
  ["cot", "arc cotangent"],
]);

/**
 * The words before a noun that keep a named function's name after them a noun ("the tan coat",
 * "each log", "his sin", "one log x feet long"); "that" only where it opens a sentence ("That log
 * was wet."), elsewhere opening a clause ("Show that sin x = 1."); never "what" or "which", which
 * ask for the function's value ("Find what tan x equals.").
 */
const DETERMINERS: ReadonlySet<string> = new Set([
  "an",
  "another",
  "any",
  "both",
  "each",
  "either",
  "every",
  "her",
  "his",
  "its",
  "my",
  "neither",
  "no",
  "one",
  "our",
  "some",
  "the",
  "their",
  "these",
  "this",
  "those",
  "your",
]);

/**
 * The determiner that opens a clause unless it opens the sentence ({@link DETERMINERS}).
 */
const THAT = "that";

/**
 * A word that owns the word after it ("Kim's", "Kim’s"), which keeps a named function's name after
 * it a noun.
 */
const POSSESSIVE = regex("^\\p{L}+['’]s$", "u");

/**
 * The words that ask for a value, before which a named function's name before a bare number is a
 * function's ("Find log 100."), where another verb leaves a noun and its number ("Read log 3.").
 */
const INSTRUCTIONS: ReadonlySet<string> = new Set([
  "approximate",
  "calculate",
  "compute",
  "estimate",
  "evaluate",
  "find",
  "simplify",
  "solve",
]);

/**
 * The kinds of piece that may stand between one of {@link INSTRUCTIONS} and a named function's
 * name it asks for ("Find 2 log 100."): numbers and signs; any word between ("Find the answer in
 * sec 2.") leaves the name a noun.
 */
const BETWEEN_ASKED: ReadonlySet<Kind> = new Set([
  "number",
  "decimal",
  "fraction",
  "coefficient",
  "sign",
]);

/**
 * The middle dots a product is written with ("3·x", "3⋅√2"), a sign of multiplication only written
 * closed after a digit and before a letter, pi, a root or an opening group ({@link PIECE}): there
 * it is read as "×" is. Between two digits it is the decimal point as Britain writes it ("0·25",
 * "3·14"), and anywhere else it may join words ("l·l"), part a list ("Item · Item"), or multiply a
 * letter's term ("x·y") in a text no other sign shows mathematical, and is refused.
 */
const MIDDLE_DOTS: ReadonlySet<string> = new Set(["·", "⋅"]);

/**
 * The function whose subscript is its base ("log₂ 8" "log base two of eight").
 */
const LOGARITHM = "log";

/**
 * The capital a probability's events follow ("P(C | D)" "the probability of C given D").
 */
const PROBABILITY = "P";

/**
 * The sign a probability's bar is told, said "given" ("P(C | D)" "the probability of C given D").
 */
const GIVEN = "|";

/**
 * The grouping symbols an interval's endpoints stand between, either way ("[2, ∞)").
 */
const ENDPOINTS: ReadonlySet<string> = new Set(["(", ")", "[", "]"]);

/**
 * The sign of delta, said as a variable's change only before a letter alone ("Δx" "delta X");
 * before a run of capitals ("ΔABC") it may write a triangle, and is refused.
 */
const DELTA = "Δ";

/**
 * The sign of infinity.
 */
const INFINITY = "∞";

/**
 * The signs a figure's name follows ("△ABC", "∠P").
 */
const FIGURE_SIGNS: ReadonlySet<string> = new Set(["△", "∠"]);

/**
 * The symbols that are one term ({@link isTerm}): pi, theta and infinity.
 */
const TERM_SYMBOLS: ReadonlySet<string> = new Set(["π", "θ", INFINITY]);

/**
 * The kinds of piece but a term or a closing grouping symbol a caret's power may raise
 * ({@link isPowered}).
 */
const POWERED: ReadonlySet<Kind> = new Set(["variable", "coefficient", "subscript"]);

/**
 * The words a number after a named function may stand before and still be its argument: an
 * angle's measure ("sin 30 degrees"); any other word after the number makes the name a word ("log 3
 * hours", "2 sec." where "sec" is seconds).
 */
const ANGLE_UNITS: ReadonlySet<string> = new Set(["degree", "degrees", "radian", "radians"]);

/**
 * The words that say a pair of angle brackets holds a vector's components ("the vector ⟨2, 3⟩").
 */
const VECTORS: ReadonlySet<string> = new Set(["vector", "vectors"]);

/**
 * The words that name a pair of braces a set ("the set {2, 4}"), which then says no "the set".
 */
const SETS: ReadonlySet<string> = new Set(["set", "sets"]);

/**
 * The words that name a group an interval ("the interval (2, 5)"), which then says no "the
 * interval".
 */
const INTERVAL_NOUNS: ReadonlySet<string> = new Set(["interval", "intervals"]);

/**
 * The words that say a group with infinity as an endpoint is an interval ("the domain is (−∞, 7)");
 * with none of them a text's interval may be a point or a list, and is refused, but not a half-open
 * one ({@link isHalfOpen}), one a union joins ({@link isUnited}) or one where it stands settles it
 * ({@link isIntervalSettled}).
 */
const INTERVALS: ReadonlySet<string> = new Set([
  "interval",
  "intervals",
  "domain",
  "domains",
  "range",
  "ranges",
]);

/**
 * The words each subscript character says after "sub" ("x₁" "X sub one", "aₙ₋₁" "A sub N minus
 * one"): its digits as a number, "ₙ" and "ₓ" their letters, "₋" "negative" first and "minus"
 * between, "₊" "plus".
 */
const SUBSCRIPTS: ReadonlyMap<string, string> = new Map([
  ["₀", "0"],
  ["₁", "1"],
  ["₂", "2"],
  ["₃", "3"],
  ["₄", "4"],
  ["₅", "5"],
  ["₆", "6"],
  ["₇", "7"],
  ["₈", "8"],
  ["₉", "9"],
  ["ₙ", "N"],
  ["ₓ", "X"],
  ["ᵢ", "I"],
  ["ⱼ", "J"],
  ["ₖ", "K"],
  ["ₘ", "M"],
  ["₋", "−"],
  ["₊", "+"],
]);

/**
 * One part of a subscript's text once each character is written as it says ({@link SUBSCRIPTS}):
 * a number, a letter or a sign.
 */
const SUBSCRIPT_PART = regex("[0-9]+|[NXIJKM−+]", "gu");

/**
 * A subscript said: an optional "₋" and a number or "ₙ" or "ₓ", then at most one sign and another
 * ("₁", "₋₁", "ₙ₋₁"); any other run is refused.
 */
const SAID_SUBSCRIPT = regex(
  "^₋?(?:[₀₁₂₃₄₅₆₇₈₉]+|[ₙₓᵢⱼₖₘ])(?:[₋₊](?:[₀₁₂₃₄₅₆₇₈₉]+|[ₙₓᵢⱼₖₘ]))?$",
  "u",
);

/**
 * The index each root's sign writes but the square root's, as an ordinal's number: "∛" a cube
 * root, "∜" a fourth, a superscript digit five or more before "√" its own ("⁵√x" "the fifth root of
 * X").
 */
const ROOT_INDEXES: ReadonlyMap<string, number> = new Map([
  ["∛", 3],
  ["∜", 4],
  ["⁵√", 5],
  ["⁶√", 6],
  ["⁷√", 7],
  ["⁸√", 8],
  ["⁹√", 9],
]);

/**
 * The signs a year right after is dated by, said as a year ("© 1968" "copyright nineteen
 * sixty-eight"), as after the word "year".
 */
const YEAR_SIGNS: ReadonlySet<string> = new Set(["©"]);

/**
 * The marks of a trademark after its name ("Acme®", "Acme™"), which a voice leaves unsaid.
 */
const TRADEMARKS: ReadonlySet<string> = new Set(["®", "™"]);

/**
 * What each Latin abbreviation says; initials ("U.S.") and an abbreviation's possessive ("Jr.'s",
 * "U.S.'s") are said as written.
 */
const PHRASES: ReadonlyMap<string, string> = new Map([
  ["e.g.", "for example"],
  ["i.e.", "that is"],
  ["etc.", "et cetera"],
  ["vs.", "versus"],
]);

/**
 * The places a number's units are counted in.
 */
const PLACES: ReadonlySet<string> = new Set(["ones", "tens", "hundreds", "thousands"]);

/**
 * The places a number of ten or more is counted in where its text asks ("500 ones").
 */
const COUNTED_PLACES: ReadonlySet<string> = new Set(["ones", "tens", "hundreds"]);

/**
 * The words beside "digit" that make a sentence ask a digit's place or value ("the digit in the
 * tens place", "the value of the digit"), not its count ("the digits 1 to 6").
 */
const DIGIT_PLACES: ReadonlySet<string> = new Set([
  "place",
  "value",
  "tenths",
  "hundredths",
  "thousandths",
  "tenth",
  "hundredth",
  "thousandth",
]);

/**
 * The marks that after a number may be feet ("5' long") and after a letter a prime ("f'(x)")
 * rather than a closing quotation mark: refused there.
 */
const FEET_AND_INCHES: ReadonlySet<string> = new Set(["'", "’"]);

/**
 * The pieces that make what a group holds mathematics: a sign, a blank, or a structure of
 * mathematics (a letter's subscript, a caret and a named function among them).
 */
const MATHEMATICAL: ReadonlySet<Kind> = new Set([
  "sign",
  "blank",
  "root",
  "bar",
  "brace",
  "exponent",
  "coefficient",
  "ratio",
  "subscript",
  "caret",
  "function",
]);

/**
 * The pieces a term may be alone: a number in any form, or the italic letter.
 */
const TERMS: ReadonlySet<Kind> = new Set([
  "variable",
  "number",
  "decimal",
  "fraction",
  "coefficient",
  "digits",
  "dollars",
]);

/**
 * The pieces of a stacked fraction that make it a formula rather than numbers: a letter, a
 * coefficient, the italic letter.
 */
const LETTERED: ReadonlySet<Kind> = new Set(["word", "coefficient", "variable"]);

/**
 * The forms of a number a hyphen-minus between two of may be a minus, a range or a hyphen of
 * (a telephone number, "555-1234").
 */
const NUMERALS: ReadonlySet<Kind> = new Set(["number", "decimal", "digits", "fraction", "dollars"]);

/**
 * The forms of a number a list may hold: whole, digit by digit or a decimal.
 */
const LISTED: ReadonlySet<Kind> = new Set(["number", "decimal", "digits"]);

/**
 * The forms of a number a spaced sign stands between ({@link isSpacedSign}): a list's, or a
 * fraction ("4/3 −0.5").
 */
const SPACED: ReadonlySet<Kind> = new Set([...LISTED, "fraction"]);

/**
 * The articles, whose noun follows them: a number straight after one opens the article's phrase
 * and never ends a sentence before a capitalized word ("A 1990 Danish study", "the 2012
 * Olympics").
 */
const ARTICLES: ReadonlySet<string> = new Set(["a", "an", "the"]);

/**
 * The pieces whose words end a sentence where a capitalized word follows them with nothing between:
 * a number in any form, or a blank.
 */
const ENDS_SENTENCE: ReadonlySet<Kind> = new Set([
  "number",
  "digits",
  "coefficient",
  "ordinal",
  "time",
  "dollars",
  "decimal",
  "fraction",
  "blank",
]);

/**
 * The pieces that read as a number, a blank among them: those whose words end a sentence before a
 * capitalized word ({@link ENDS_SENTENCE}), a ratio, a repeating decimal, a decade and a telephone
 * number. A stated reading's run cut beside one is not read again for its alias
 * ({@link liftedPiecesOf}): what a number and the words beside it make is the text's to say (a
 * sentence's end before a capital, "4 A"; a count, "5 A"), and where it refuses, the refusal
 * stands.
 */
const NUMBERED: ReadonlySet<Kind> = new Set([
  ...ENDS_SENTENCE,
  "ratio",
  "repeating",
  "decade",
  "phone",
]);

/**
 * The pieces a unit is read after.
 */
const MEASURED: ReadonlySet<Kind> = new Set(["number", "fraction", "decimal", "blank"]);

/**
 * The words that make the number after them a measure ("a height of 4 in.", "it is 4 in."), where a
 * sentence's last "in." is inches; after any other ("Put 6 in. Then …") it may be the word, and is
 * refused.
 */
const MEASURE_LEADS: ReadonlySet<string> = new Set([
  "of",
  "is",
  "are",
  "was",
  "were",
  "be",
  "measures",
  "measured",
  "about",
  "by",
  "than",
]);

/**
 * The pieces of mathematics a variable stands beside and the article never does: a sign, a group, a
 * bar, a brace, a root, an exponent, a ratio, a subscript, a caret, a named function (a number
 * after "a" is the article's: "a 2-inch nail"; one before it a coefficient's).
 */
const BESIDE_VARIABLE: ReadonlySet<Kind> = new Set([
  "sign",
  "group",
  "bar",
  "brace",
  "root",
  "exponent",
  "ratio",
  "subscript",
  "caret",
  "function",
]);

/**
 * The words the article "a" is never followed by and a variable is: a preposition, a conjunction, a
 * verb of a statement about it, an operation's or a power's word ("Divide a by b", "a and b", "a
 * is", "a squared").
 */
const AFTER_VARIABLE: ReadonlySet<string> = new Set([
  "and",
  "or",
  "is",
  "are",
  "was",
  "were",
  "be",
  "represent",
  "represents",
  "equals",
  "has",
  "have",
  "by",
  "to",
  "in",
  "as",
  "when",
  "squared",
  "cubed",
  "plus",
  "minus",
  "times",
]);

/**
 * The signs of an operation, which need an operand after them: one before a word or a text's end
 * has none ("9− foot", a hyphen or a dropped term), and is refused.
 */
const OPERATIONS: ReadonlySet<string> = new Set(["+", "−", "-", "×", "÷"]);

/**
 * The minus signs, which are "minus", "negative" or "to" by where they stand.
 */
const MINUS: ReadonlySet<string> = new Set(["−", "-"]);

/**
 * The words of an operation or a power, which a variable is followed by, and the article too where
 * a noun follows them ("a plus sign", "a times table", "a squared number").
 */
const OPERATION_WORDS: ReadonlySet<string> = new Set([
  "plus",
  "minus",
  "times",
  "squared",
  "cubed",
]);

/**
 * The letters that name a function ("f(x)"); a capital alone names one too where its parentheses
 * hold one term ("M(n)", "C(5)").
 */
const FUNCTIONS: ReadonlySet<string> = new Set(["f", "g", "h"]);

/**
 * The words that name the letter after them a function's ("the function g", "functions f").
 */
const FUNCTION_NOUNS: ReadonlySet<string> = new Set(["function", "functions"]);

/**
 * The abbreviations no unit of {@link UNITS} reads, in lower case, and their plurals: refused
 * wherever {@link READ_UNITS} gives them no reading. No list of abbreviations is ever whole: one
 * missing here is said as written.
 */
const UNREAD: ReadonlySet<string> = new Set([
  "mm",
  "km",
  "yd",
  "kg",
  "g",
  "lb",
  "oz",
  "ml",
  "l",
  "mi",
  "min",
  "hr",
  "h",
  "sec",
  "s",
  "mms",
  "kms",
  "yds",
  "kgs",
  "gs",
  "lbs",
  "ozs",
  "mls",
  "mins",
  "hrs",
  "secs",
  "cms",
  "fts",
  "qt",
  "qts",
  "pt",
  "pts",
  "gal",
  "gals",
  "c",
  "tsp",
  "tbsp",
  "yr",
  "yrs",
  "wk",
  "wks",
  "mo",
  "mos",
  "mph",
  "doz",
  "sq",
  "mol",
]);

/**
 * The abbreviations that are no English word ("m" a letter alone): one standing anywhere but after
 * a number (a label "cm") has no reading, and is refused.
 */
const ABBREVIATED: ReadonlySet<string> = new Set(["cm", "m", "ft", "¢"]);

/**
 * The lone letters a voice reads right as written: the article, the pronoun, and "A" as a name
 * ("corner A").
 */
const READ_AS_WRITTEN: ReadonlySet<string> = new Set(["a", "A", "I"]);

/**
 * The marks that end a sentence.
 */
const SENTENCE_ENDS: ReadonlySet<string> = new Set([".", "?", "!"]);

/**
 * The marks a voice pauses at as at a comma, each by the rule that says its pause: a dash, and a
 * bullet; quotation marks and a zero-width space it passes silently. {@link PIECE} reads a bullet as
 * a mark of a list only where a space or the text's edge sets it apart on one side at least and the
 * nearest character other than a space on one side at least, within its line, is a letter or the
 * line's edge, or before it a sentence's mark or a zero-width space: opening its line or an item,
 * or standing between items ("• one", "red • green", "Item 4 • Item 5", "m=4 • n=6"). Any other
 * bullet, one written closed between two characters ("(p+q)•r") or one whose nearest characters are
 * a number's, a sign's, a bracket's or a bar's on both sides ("3 • 4 = 12", "3 • −4", "2 • π"), may
 * be a product's dot, as a middle dot is, and no rule tells which, so it starts no piece and is
 * refused. The residue is a spaced bullet with a letter on one side ("x • y", "3 • x"): it is still
 * a pause, as a list's bullet beside a variable may be.
 */
export const PAUSES: ReadonlyMap<string, PauseRule> = new Map([
  ["—", "dash"],
  ["•", "bullet"],
]);

/**
 * The months, after which a day's number is its ordinal ("May 3" is "May third").
 */
const MONTHS: ReadonlySet<string> = new Set([
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
]);

/**
 * The two-letter codes of the United States' fifty states and the District of Columbia, each and
 * its name, as a place's line writes them after its city ("Columbus, OH" "Columbus, Ohio"), said
 * by the name ({@link isStateAt}).
 *
 * @formatConstant
 * @see {@link https://pe.usps.com/text/pub28/28apb.htm | USPS Publication 28, Appendix B: two-letter state and possession abbreviations}
 */
const STATES: ReadonlyMap<string, string> = new Map([
  ["AL", "Alabama"],
  ["AK", "Alaska"],
  ["AZ", "Arizona"],
  ["AR", "Arkansas"],
  ["CA", "California"],
  ["CO", "Colorado"],
  ["CT", "Connecticut"],
  ["DE", "Delaware"],
  ["DC", "District of Columbia"],
  ["FL", "Florida"],
  ["GA", "Georgia"],
  ["HI", "Hawaii"],
  ["ID", "Idaho"],
  ["IL", "Illinois"],
  ["IN", "Indiana"],
  ["IA", "Iowa"],
  ["KS", "Kansas"],
  ["KY", "Kentucky"],
  ["LA", "Louisiana"],
  ["ME", "Maine"],
  ["MD", "Maryland"],
  ["MA", "Massachusetts"],
  ["MI", "Michigan"],
  ["MN", "Minnesota"],
  ["MS", "Mississippi"],
  ["MO", "Missouri"],
  ["MT", "Montana"],
  ["NE", "Nebraska"],
  ["NV", "Nevada"],
  ["NH", "New Hampshire"],
  ["NJ", "New Jersey"],
  ["NM", "New Mexico"],
  ["NY", "New York"],
  ["NC", "North Carolina"],
  ["ND", "North Dakota"],
  ["OH", "Ohio"],
  ["OK", "Oklahoma"],
  ["OR", "Oregon"],
  ["PA", "Pennsylvania"],
  ["RI", "Rhode Island"],
  ["SC", "South Carolina"],
  ["SD", "South Dakota"],
  ["TN", "Tennessee"],
  ["TX", "Texas"],
  ["UT", "Utah"],
  ["VT", "Vermont"],
  ["VA", "Virginia"],
  ["WA", "Washington"],
  ["WV", "West Virginia"],
  ["WI", "Wisconsin"],
  ["WY", "Wyoming"],
]);

/**
 * The words a reply or an exclamation opens with before a comma ("Sure, OK.", "Oh, OK"), none a
 * city's name, after which a state's code ({@link STATES}) may be the word its letters spell.
 */
const REPLY_WORDS: ReadonlySet<string> = new Set([
  "ah",
  "alright",
  "fine",
  "good",
  "great",
  "hey",
  "hi",
  "no",
  "nope",
  "now",
  "oh",
  "okay",
  "ok",
  "please",
  "right",
  "so",
  "sure",
  "thanks",
  "then",
  "uh",
  "um",
  "well",
  "wow",
  "yeah",
  "yep",
  "yes",
]);

/**
 * The standard abbreviations of the months, each and its month's name: a date's month, written with
 * a capital and with or without its point ("Jun 3", "Sept. 3"), is said as its month's name.
 */
const MONTH_ABBREVIATIONS: ReadonlyMap<string, string> = new Map([
  ["Jan", "January"],
  ["Feb", "February"],
  ["Mar", "March"],
  ["Apr", "April"],
  ["Jun", "June"],
  ["Jul", "July"],
  ["Aug", "August"],
  ["Sep", "September"],
  ["Sept", "September"],
  ["Oct", "October"],
  ["Nov", "November"],
  ["Dec", "December"],
]);

/**
 * The words of a figure a run of capitals after them names ("triangle PQR", "segment JK").
 */
const FIGURES: ReadonlySet<string> = new Set([
  "triangle",
  "triangles",
  "segment",
  "segments",
  "side",
  "sides",
  "line",
  "lines",
  "ray",
  "rays",
  "angle",
  "angles",
  "point",
  "points",
  "rectangle",
  "rectangles",
  "square",
  "squares",
  "quadrilateral",
  "quadrilaterals",
  "parallelogram",
  "parallelograms",
  "trapezoid",
  "rhombus",
  "polygon",
  "polygons",
  "pentagon",
  "pentagons",
  "hexagon",
  "hexagons",
  "octagon",
  "figure",
  "image",
  "prism",
  "cube",
  "pyramid",
  "circle",
  "arc",
  "chord",
  "vertex",
  "vertices",
  "diagonal",
  "plane",
  "kite",
]);

/**
 * The nouns whose members a number names, each in the singular ("Day 3", "page 12", "Grade 4"):
 * the Roman numeral's nouns ({@link NUMERAL_NOUNS}) and the nouns of a time, a document's or a
 * lesson's numbered parts and a numbered place. Before a span of two such numbers the noun takes a
 * numbered range ("Day 1-3", "Days 4–10", "Chapters 2-5"), read "to", in the singular or the
 * plural alike: English writes either before an inclusive range.
 *
 * @see {@link https://www.chicagomanualofstyle.org/book/ed17/part2/ch06/psec078.html | Chicago Manual of Style (17th ed.) 6.78, the en dash as "to"}
 */
const NUMBERED_NOUNS: ReadonlySet<string> = new Set([
  ...NUMERAL_NOUNS,
  "age",
  "column",
  "day",
  "exercise",
  "item",
  "lesson",
  "line",
  "month",
  "page",
  "problem",
  "question",
  "room",
  "round",
  "row",
  "scene",
  "section",
  "stage",
  "step",
  "trial",
  "verse",
  "week",
  "year",
]);

/**
 * The words a dash between two numbers after them makes a range: "numbered" and "labeled"
 * ("numbered 2−9" is "numbered two to nine"), and a noun whose members a number names, in the
 * singular or the plural ({@link NUMBERED_NOUNS}: "Day 1-3" "Day one to three", "pages 4-9" "pages
 * four to nine").
 */
const RANGES: ReadonlySet<string> = new Set([
  "numbered",
  "labeled",
  "labelled",
  ...[...NUMBERED_NOUNS].flatMap((noun) => [noun, `${noun}s`]),
]);

/**
 * The words a whole dollar amount or a measure is said before as an amount, none of them a noun it
 * could describe ("$30 in", "$20 per"); before any other word the amount may be a denomination ("a
 * $10 note") or a quantity, and is refused.
 */
const AFTER_AMOUNT: ReadonlySet<string> = new Set([
  "in",
  "to",
  "for",
  "per",
  "on",
  "at",
  "a",
  "an",
  "the",
  "each",
  "from",
  "by",
  "with",
  "of",
  "than",
  "more",
  "less",
  "is",
  "was",
  "are",
  "were",
  "left",
  "if",
  "when",
  "after",
  "before",
  "but",
  "so",
  "as",
  "into",
  "he",
  "she",
  "they",
  "it",
  "every",
]);

/**
 * The words a measure is said before in the plural ("20 cm long", "3 kg and"); before any other
 * word a measure may describe a noun ("a 2.5 kg box") and is refused.
 */
const AFTER_MEASURE: ReadonlySet<string> = new Set([
  "between",
  "across",
  "along",
  "below",
  "above",
  "under",
  "over",
  "down",
  "up",
  "and",
  "or",
  "long",
  "wide",
  "high",
  "tall",
  "deep",
  "away",
  "apart",
  "farther",
  "further",
  "longer",
  "shorter",
  "taller",
  "heavier",
  "lighter",
]);

/**
 * The words "in" after a number is the word before ("Put 2 in the box.", "3 in all"): a determiner
 * or "all".
 */
const IN_LEADS: ReadonlySet<string> = new Set([
  "the",
  "a",
  "an",
  "this",
  "that",
  "these",
  "those",
  "each",
  "every",
  "my",
  "your",
  "his",
  "her",
  "its",
  "our",
  "their",
  "some",
  "any",
  "all",
]);

/**
 * The words "in" after a number is the word before besides {@link IN_LEADS}'s, each the start of a
 * phrase "in" opens that no inches precede ("from 0 to 20 in steps of 2", "4 in order", "0.75 in
 * simplest form", "6.2 in expanded notation"); an entry of two words is a phrase both words open
 * ("vertex form": "13 in vertex form", never "8 in vertex to vertex").
 */
const IN_PHRASES: ReadonlySet<string> = new Set([
  "steps",
  "order",
  "expanded",
  "simplest",
  "standard",
  "lowest",
  "scientific",
  "total",
  "vertex form",
]);

/**
 * The units of two letters or more said after "in" as the unit a quantity is given in ("Give the
 * radius in cm." "in centimeters", "in cm³" "in cubic centimeters"), and after pi as its measure
 * ("8π cm²" "eight pi square centimeters"); never "in" itself, nor "min" and "sec", which may be a
 * minimum or a secant there.
 */
const NAMED_UNITS: ReadonlySet<string> = new Set([
  "cm",
  "mm",
  "km",
  "ft",
  "yd",
  "mi",
  "kg",
  "mg",
  "mL",
  "ml",
  "lb",
  "lbs",
  "oz",
  "gal",
  "hr",
  "hrs",
]);

/**
 * The words a whole dollar amount is said before as an amount, besides {@link AFTER_AMOUNT}'s,
 * none of them a noun it could describe ("$12 plus $3", "$40 total", "$5 off", "$20 that she
 * saved").
 */
const AMOUNT_GOES_ON: ReadonlySet<string> = new Set(["plus", "minus", "total", "off", "that"]);

/**
 * The words a degree's sign is said before as "degrees", none of them a noun it could describe: a
 * turn's direction or centre ("90° clockwise", "90° about the origin") and a verb's helper ("45°
 * can be", "30° has").
 */
const DEGREES_BEFORE: ReadonlySet<string> = new Set([
  "about",
  "around",
  "clockwise",
  "counterclockwise",
  "anticlockwise",
  "can",
  "could",
  "will",
  "would",
  "has",
  "have",
  "had",
]);

/**
 * The nouns a degree's sign before them describes, said "degree" as an angle's are ("a 90°
 * rotation", "180° rotational symmetry", "a 90° turn").
 */
const TURNS: ReadonlySet<string> = new Set([
  "rotation",
  "rotations",
  "rotational",
  "turn",
  "turns",
]);

/**
 * The directions of a turn, said between a degree's sign and the turn it measures ("90° clockwise
 * rotation" "ninety degree clockwise rotation").
 */
const DIRECTIONS: ReadonlySet<string> = new Set(["clockwise", "counterclockwise", "anticlockwise"]);

/**
 * A triangle's nouns: what a run of angles' measures joined by dashes names ("a 40°-70°-70°
 * triangle"), and a figure whose points set apart must be three ("triangle P Q R"; two or four
 * there are a list of letters, refused).
 */
const TRIANGLES: ReadonlySet<string> = new Set(["triangle", "triangles"]);

/**
 * The dashes between the measures of a triangle's angles ({@link TRIANGLES}).
 */
const MEASURE_DASHES: ReadonlySet<string> = new Set(["-", "–", "−"]);

/**
 * The words the dollar's sign standing alone is said before as "dollar" ("the $ sign").
 */
const SIGN_NAMES: ReadonlySet<string> = new Set(["sign", "symbol"]);

/**
 * The verbs' forms a measure is said before in the plural, each telling what was done with it, no
 * noun it describes ("a ribbon of length 6 cm cut in half", "2 kg added to the bag").
 */
const PARTICIPLES: ReadonlySet<string> = new Set([
  "cut",
  "removed",
  "added",
  "taken",
  "shown",
  "drawn",
]);

/**
 * The words after "the" and a measure that start a clause rather than name what the measure
 * describes ("the $20 we saved", "the 5 cm you cut", "the $20 not spent"): pronouns, relatives,
 * helpers, verbs' irregular past forms and adverbs.
 */
const CLAUSE_STARTS: ReadonlySet<string> = new Set([
  "we",
  "you",
  "which",
  "who",
  "whom",
  "whose",
  "should",
  "shall",
  "may",
  "might",
  "must",
  "did",
  "do",
  "not",
  "never",
  "spent",
  "paid",
  "made",
  "won",
  "lost",
  "gave",
  "given",
  "shown",
  "drawn",
  "sold",
  "bought",
  "took",
  "taken",
  "kept",
  "held",
  "grew",
  "grown",
  "put",
  "set",
  "ran",
  "sent",
  "found",
  "got",
  "brought",
  "built",
  "lent",
  "went",
  "also",
  "already",
  "still",
  "just",
  "now",
  "then",
  "there",
  "here",
  "too",
  "yet",
  "alone",
  "instead",
  "back",
  "again",
]);

/**
 * A word whose first two letters are in lower case, a noun a measure may describe ("a 10 cm
 * base"), never a name, a capital alone or a run of capitals.
 */
const LOWER_START = regex("^[a-z]{2}", "u");

/**
 * A word capitalized, its other letters in lower case ("Width"), which after a measure with no
 * mark between starts the next line's sentence.
 */
const TITLE_WORD = regex("^[A-Z][a-z]+$", "u");

/**
 * The words a coefficient's unit letter is said before as the unit ("20g of salt").
 */
const UNIT_LEADS: ReadonlySet<string> = new Set(["of", "per", "each"]);

/**
 * The words a dollar amount before them is a denomination of, said "dollar" ("five dollar bills").
 */
const DENOMINATED: ReadonlySet<string> = new Set(["bill", "bills"]);

/**
 * The words that join two amounts, the second's denomination naming the first's too ("$1 and $20
 * bills"), and that a whole amount or a degree is said before.
 */
const JOINING: ReadonlySet<string> = new Set(["and", "or"]);

/**
 * The words a degree's sign is said before as "degree", one angle's measure.
 */
const ANGLES: ReadonlySet<string> = new Set(["angle", "angles"]);

/**
 * The words before "digit" that make the number after "in" the one it is asked of ("the digit 2 in
 * 7,125.6", "the underlined digit 2 in 125").
 */
const DIGIT_LEADS: ReadonlySet<string> = new Set(["the", "underlined"]);

/**
 * The English words written in capitals that are said as words, in lower case: the answer words
 * ("TRUE or FALSE", "YES"), the words a direction shouts ("Circle NOT", "Pick TWO", "BOTH
 * lists", "x AND y"), the plain words a device's label writes in capitals ("Tap MEMORY",
 * "SELECT", "ANNUAL") and one device name a passage writes in capitals ("TALKALOT", READ-ALOUD's
 * ruling). The list is closed: no dictionary tells any other run of capitals a word
 * ("LANTERN") from an acronym ("NASA"), or an initialism ("TV") from a word ("SHH"), so every
 * other run is refused, never guessed.
 */
const SHOUTED_WORDS: ReadonlySet<string> = new Set([
  "TRUE",
  "FALSE",
  "YES",
  "NO",
  "NOT",
  "ALL",
  "BOTH",
  "EACH",
  "EVERY",
  "BEST",
  "LEAST",
  "MOST",
  "ONLY",
  "EXCEPT",
  "NEVER",
  "ALWAYS",
  "ONE",
  "TWO",
  "THREE",
  "FOUR",
  "FIVE",
  "SIX",
  "SEVEN",
  "EIGHT",
  "NINE",
  "TEN",
  "CORRECT",
  "INCORRECT",
  "AND",
  "MEMORY",
  "SELECT",
  "ANNUAL",
  "TALKALOT",
]);

/**
 * Each single quotation mark that opens a quotation and the one that closes it ("'7'", "‘7’").
 */
const QUOTES: ReadonlyMap<string, string> = new Map([
  ["'", "'"],
  ["‘", "’"],
]);

/**
 * The words after which "in" after a grouped number is inches' measure, never the word: a
 * dimension ("2,000 in tall") or what joins one.
 */
const DIMENSIONS: ReadonlySet<string> = new Set([
  "tall",
  "long",
  "wide",
  "high",
  "deep",
  "thick",
  "by",
  "square",
  "cubic",
  "across",
  "around",
]);

/**
 * The hyphen that joins a number or a word to the word after it ("3-inch" is "three-inch"), said
 * as part of one word; one with a space on either side ("It is -ab.", "3 -inch") is refused, never
 * glued to a word the text sets apart.
 */
const HYPHEN = "-";

/**
 * Refuse a text at a character or a piece.
 *
 * @param shown The text.
 * @param character What of it no rule says.
 * @returns The refusal.
 */
const refused = (shown: string, character: string): Refused => ({ character, ok: false, shown });

/**
 * Write a text's first letter as a capital.
 *
 * @param text The text.
 * @returns It, capitalized.
 */
const capitalize = (text: string): string => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;

/**
 * Give a text's characters, each a code unit: every character a piece's text spells out is one.
 *
 * @param text The text.
 * @returns Its characters.
 */
const charactersOf = (text: string): readonly string[] => text.split("");

/**
 * Give a digit's word.
 *
 * @param digit A digit's character, `0` to `9`.
 * @returns Its word.
 */
const digitWord = (digit: string): string => SMALL[Number(digit)] ?? "";

/**
 * Give the words of a number below a hundred.
 *
 * @param n A whole number from 0 to 99.
 * @returns Its words.
 */
const belowHundred = (n: number): string => {
  if (n < 20) {
    return SMALL[n] ?? "";
  }

  const tens = TENS[Math.floor(n / 10) - 2] ?? "";

  return n % 10 === 0 ? tens : `${tens}-${SMALL[n % 10] ?? ""}`;
};

/**
 * Give the words of a number below a thousand, "zero" for none.
 *
 * @param n A whole number from 0 to 999.
 * @returns Its words.
 */
const belowThousand = (n: number): string => {
  if (n < 100) {
    return belowHundred(n);
  }

  const hundreds = `${belowHundred(Math.floor(n / 100))} hundred`;

  return n % 100 === 0 ? hundreds : `${hundreds} ${belowHundred(n % 100)}`;
};

/**
 * Give the words of a whole number below a trillion: each group of three digits by its scale
 * ({@link SCALE_WORDS}), a group of none unsaid: "one thousand", "six hundred seven",
 * "seventy-six", "two million five", "three billion".
 *
 * @param n A whole number from 0 to 999,999,999,999.
 * @returns Its words.
 */
const numberWords = (n: number): string => {
  if (n < 1000) {
    return belowThousand(n);
  }

  const groups = SCALE_WORDS.flatMap(([value, word]): readonly string[] => {
    const group = Math.floor(n / value) % 1000;
    return group === 0 ? [] : [`${belowThousand(group)} ${word}`];
  });
  const rest = n % 1000;

  return [...groups, ...(rest === 0 ? [] : [belowThousand(rest)])].join(" ");
};

/**
 * Give the words of a whole number's ordinal: its cardinal's words with the last one made ordinal
 * ("21" is "twenty-first", "100" "one hundredth", "12" "twelfth").
 *
 * @param n A whole number from 1 to 999,999,999,999.
 * @returns Its ordinal's words.
 */
const ordinalWords = (n: number): string => {
  const cardinal = numberWords(n);
  const last = cardinal.split(WORD_BREAK).at(-1) ?? cardinal;
  const regular = last.endsWith("y") ? `${last.slice(0, -1)}ieth` : `${last}th`;

  return `${cardinal.slice(0, cardinal.length - last.length)}${IRREGULAR_ORDINALS.get(last) ?? regular}`;
};

/**
 * Give the suffix a number's ordinal is written with: "st", "nd", "rd" after a last digit of 1, 2
 * or 3 (11, 12 and 13 aside), else "th".
 *
 * @param n The number.
 * @returns Its suffix.
 */
const suffixOf = (n: number): string => {
  if (n % 100 >= 11 && n % 100 <= 13) {
    return "th";
  }

  return SUFFIXES[n % 10] ?? "th";
};

/**
 * Give a time's minutes as said: "o'clock" on the hour, "oh" and the digit's word below ten ("4:05"
 * "four oh five"), the number's words else.
 *
 * @param minute The minutes, 0 to 59.
 * @returns Their words.
 */
const minutesOf = (minute: number): string => {
  if (minute === 0) {
    return "o'clock";
  }

  return minute < 10 ? `oh ${numberWords(minute)}` : numberWords(minute);
};

/**
 * Give a year's words: its hundreds and its rest ("1984" is "nineteen eighty-four", "1907"
 * "nineteen oh seven", "1800" "eighteen hundred", "1066" "ten sixty-six"); a year from 2000 to
 * 2009, and 1000, as its number ("two thousand six", "one thousand").
 *
 * @param year The year, 1000 to 2099.
 * @returns Its words.
 */
const yearWords = (year: number): string => {
  if ((year >= 2000 && year < 2010) || year === 1000) {
    return numberWords(year);
  }

  const rest = year % 100;

  return `${numberWords(Math.floor(year / 100))} ${rest === 0 ? "hundred" : minutesOf(rest)}`;
};

/**
 * Make a number's words plural, its last word as English makes it: "y" to "ies" ("twenties"), "x"
 * with "es" ("sixes"), else with "s" ("fives", "hundreds").
 *
 * @param words The number's words.
 * @returns Them, plural.
 */
const pluralOf = (words: string): string => {
  if (words.endsWith("y")) {
    return `${words.slice(0, -1)}ies`;
  }

  return words.endsWith("x") ? `${words}es` : `${words}s`;
};

/**
 * Give a decade's words, its first year's words made plural ("1990s" is "nineteen nineties",
 * "1900s" "nineteen hundreds", "2000s" "two thousands").
 *
 * @param year The decade's first year, 1100 to 2090.
 * @returns Its words.
 */
const decadeWords = (year: number): string => pluralOf(yearWords(year));

/**
 * Give a rate's units ("ft/s"), the unit counted and the unit it is counted per, where both are
 * units a word after a number is read as ({@link WORD_UNITS}).
 *
 * @param piece The rate.
 * @returns Its two units' words, or none.
 */
const rateUnitsOf = (
  piece: Readonly<{ text: string }>,
): readonly [readonly [string, string], readonly [string, string]] | undefined => {
  const [counted, per] = piece.text.split("/");
  const top = WORD_UNITS.get(counted ?? "");
  const bottom = WORD_UNITS.get(per ?? "");

  return top === undefined || bottom === undefined ? undefined : [top, bottom];
};

/**
 * Tell whether a rate's two words are "and" and "or" ("and/or", in any case): the conjunction that
 * joins two things, either or both, said "and or" wherever it stands; it names no unit, so no
 * number before it is needed.
 *
 * @param piece The rate.
 * @returns Whether it is.
 */
const isAndOr = (piece: Readonly<{ text: string }>): boolean =>
  piece.text.toLowerCase() === "and/or";

/**
 * Give a piece's word in lower case.
 *
 * @param piece The piece, or none.
 * @returns Its word in lower case, or nothing where it is no word.
 */
const lowerOf = (piece: Piece | undefined): string =>
  piece?.kind === "word" ? piece.text.toLowerCase() : "";

/**
 * Tell whether a piece is a lone letter, in either case.
 *
 * @param piece The piece, or none.
 * @returns Whether it is a word of one letter.
 */
const isLoneLetter = (piece: Piece | undefined): boolean => LONE_LETTER.test(lowerOf(piece));

/**
 * Tell whether a piece is a word that starts with a capital.
 *
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isCapitalized = (piece: Piece | undefined): boolean =>
  piece?.kind === "word" && CAPITAL.test(piece.text);

/**
 * Tell whether a piece is a word of two to six capitals, which may name points ({@link NAME}: "AB",
 * "PQR"), whatever word its letters may spell too ("NO", "AND"): no list tells them apart.
 *
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isNameRun = (piece: Piece | undefined): boolean =>
  piece?.kind === "word" && NAME.test(piece.text);

/**
 * Tell whether a piece is a run of capitals that may name points ({@link isNameRun}) written
 * against the digit before it, with no space ("2DE", "0.5AB", "2NO"): the number's coefficient's
 * object.
 *
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isGluedNameRun = (piece: Piece | undefined): boolean =>
  piece?.kind === "word" && piece.afterDigit && isNameRun(piece);

/**
 * The signs of a relation, which the givens one to a line set either side of a number and the
 * next given's name ("AB = 6 BC = 8").
 */
const RELATIONS: ReadonlySet<string> = new Set(["=", "<", ">", "≤", "≥", "≠"]);

/**
 * Tell whether a piece is a sign of a relation ({@link RELATIONS}).
 *
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isRelation = (piece: Piece | undefined): boolean =>
  piece?.kind === "sign" && RELATIONS.has(piece.sign);

/**
 * Tell whether a piece is a run of capitals that may name points ({@link isNameRun}) set apart by a
 * space after a number ("AB = 2 BC.", "AB = 2 DE + 1", "2 AB = CD"): read two ways, the number's
 * coefficient's object or a sentence after the number's, and refused. Only the givens one to a line
 * run together, a relation's sign before the number, or before its minus sign
 * ({@link isGivenValue}), and another after the run ("AB = 6 BC = 8", "AB = −6 BC = 8"), open the
 * next sentence, as at main, and only in a text with no tilde ("△ABC ∼ △DEF. AB = 2 DE = 6" is
 * refused). So is any other run of capitals set apart after a number ("5 KM", "60 MPH", "Choose 1
 * NOT 2."): a unit's or a label's, never a sentence of its own, and no rule says which.
 *
 * @param pieces The pieces.
 * @param at The place.
 * @returns Whether it is.
 */
const isSpacedNameRun = (pieces: readonly Piece[], at: number): boolean => {
  const piece = pieces[at];
  const before = pieces[at - 1];

  return (
    before !== undefined &&
    ENDS_SENTENCE.has(before.kind) &&
    piece?.kind === "word" &&
    !piece.afterDigit &&
    SHOUTED.test(piece.text) &&
    !(isGivenValue(pieces, at - 1) && isRelation(pieces[at + 1]) && !hasTilde(pieces))
  );
};

/**
 * Tell whether a number is a given's value: a relation's sign right before it, or a minus sign
 * written against it right after one ("AB = 6", "AB = −6").
 *
 * @param pieces The pieces.
 * @param at The number's place.
 * @returns Whether it is.
 */
const isGivenValue = (pieces: readonly Piece[], at: number): boolean => {
  const before = pieces[at - 1];

  return (
    isRelation(before) ||
    (before?.kind === "sign" &&
      MINUS.has(before.sign) &&
      before.tight &&
      isRelation(pieces[at - 2]))
  );
};

/**
 * Tell whether a text holds a tilde ({@link TILDES}).
 *
 * @param pieces The pieces.
 * @returns Whether it does.
 */
const hasTilde = (pieces: readonly Piece[]): boolean =>
  pieces.some((piece) => piece.kind === "sign" && TILDES.has(piece.sign));

/**
 * Tell whether a piece is a word starting with a capital set apart by a space after a number in a
 * text holding a tilde, but the number's unit ("△ABC ∼ △DEF. AB = 2 NO + 1", "x ∼ 3. AB = 2 Find
 * DE", but "x ∼ 3 N"): the word may be the number's coefficient's object or open a sentence, and
 * beside a similarity or an approximation it is refused, never the sentence's end main says.
 *
 * @param pieces The pieces.
 * @param at The place.
 * @returns Whether it is.
 */
const isSpacedCapitalNearTilde = (pieces: readonly Piece[], at: number): boolean => {
  const piece = pieces[at];
  const before = pieces[at - 1];

  return (
    before !== undefined &&
    before.kind !== "blank" &&
    ENDS_SENTENCE.has(before.kind) &&
    piece?.kind === "word" &&
    !piece.afterDigit &&
    isCapitalized(piece) &&
    !isUnitWord(piece, before, pieces[at + 1]) &&
    hasTilde(pieces)
  );
};

/**
 * Tell whether a piece is of one of some kinds.
 *
 * @param piece The piece, or none.
 * @param kinds The kinds.
 * @returns Whether it is.
 */
const isOf = (piece: Piece | undefined, kinds: ReadonlySet<Kind>): boolean =>
  piece !== undefined && kinds.has(piece.kind);

/**
 * Tell whether a piece is a mark, or the text's end.
 *
 * @param piece The piece, or none for the end.
 * @returns Whether it is.
 */
const isMarkOrEnd = (piece: Piece | undefined): boolean =>
  piece === undefined || piece.kind === "mark";

/**
 * Tell whether a piece is a grouping symbol that opens a group.
 *
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isOpening = (piece: Piece | undefined): boolean =>
  piece?.kind === "group" && CLOSING.has(piece.mark);

/**
 * Tell whether a piece is a grouping symbol that closes a group.
 *
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isClosing = (piece: Piece | undefined): boolean =>
  piece?.kind === "group" && !CLOSING.has(piece.mark);

/**
 * Give a number's or a decimal's digits as the text says them, its thousands' commas aside.
 *
 * @param piece The piece, or none.
 * @returns Its digits, or nothing where it is neither.
 */
const digitsOf = (piece: Piece | undefined): string => {
  if (piece?.kind === "number") {
    return `${piece.value}`;
  }

  return piece?.kind === "decimal" ? piece.text.replaceAll(",", "") : "";
};

/**
 * Give the places of a text's pieces.
 *
 * @param pieces The text's pieces.
 * @returns Their places, in order.
 */
const placesOf = (pieces: readonly Piece[]): readonly number[] => pieces.map((_, at) => at);

/**
 * Give a run's letters set apart, each said by its name ("PQR" is "P Q R").
 *
 * @param run The run.
 * @returns Its letters.
 */
const lettersOf = (run: string): string => charactersOf(run).join(" ");

/**
 * Tell whether a piece is one term: a number in any form, a letter alone, pi, theta or infinity.
 *
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isTerm = (piece: Piece | undefined): boolean =>
  isOf(piece, TERMS) ||
  (piece?.kind === "formula" && piece.formula.operand) ||
  isLoneLetter(piece) ||
  (piece?.kind === "symbol" && TERM_SYMBOLS.has(piece.text));

/**
 * Tell whether a piece is infinity's sign.
 *
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isInfinity = (piece: Piece | undefined): boolean =>
  piece?.kind === "symbol" && piece.text === INFINITY;

/**
 * Tell whether pieces are one term, a sign on it or not ("−10", "x", "1/2"): what a root or a bar
 * reaches needs no "the quantity".
 *
 * @param pieces The pieces.
 * @returns Whether they are.
 */
const isAtom = (pieces: readonly Piece[]): boolean => {
  const [first, second] = pieces;
  if (pieces.length === 1) {
    return isTerm(first);
  }

  return pieces.length === 2 && first?.kind === "sign" && MINUS.has(first.sign) && isTerm(second);
};

/**
 * Tell whether pieces are one angle: one term, a sign on it or not ({@link isAtom}), and the
 * degree's sign after it ("23°", "−x°"), what a named function's argument holds with no "the
 * quantity" ("sin(55°)" "sine of fifty-five degrees").
 *
 * @param pieces The pieces.
 * @returns Whether they are.
 */
const isAngleAtom = (pieces: readonly Piece[]): boolean => {
  const last = pieces.at(-1);

  return last?.kind === "symbol" && last.text === "°" && isAtom(pieces.slice(0, -1));
};

/**
 * Tell whether pieces are one monomial: terms and their exponents, with no sign, group or structure
 * between ("P Q", "x⁴", "2x").
 *
 * @param pieces The pieces.
 * @returns Whether they are.
 */
const isMonomial = (pieces: readonly Piece[]): boolean =>
  pieces.length > 0 && pieces.every((piece) => isTerm(piece) || piece.kind === "exponent");

/**
 * Tell whether what follows a letter's function's close ends the term the function writes, so an
 * argument of one term, which closes with no pause ("f(t²)" "F of T squared"), cannot be heard as
 * running on past it: the end of the text, a sign or a relation, a mark or a pause, a closing
 * group, brace or bar (a bar closing an absolute value the function stands in, "|f(t)|"), or a word
 * that is no letter alone ("Find f(3) and f(4)."). Anything else written after the close would read
 * as the argument's own ("f(t)²", "f(t)^(2)", "f(t)%", "f(t)½",
 * "f(t)1/2", "f(t)|t|", "f(t)θ", "f(3)t", "f(t) w", "f(t)(t + 1)") and is refused; a named
 * function's or a root's close pauses ("sin(t)²" "Sine of T, squared") and tells them apart.
 *
 * @param pieces The text's pieces.
 * @param at The close's place.
 * @returns Whether it does.
 */
const isTermEnded = (pieces: readonly Piece[], at: number): boolean => {
  const next = pieces[at + 1];
  if (next?.kind === "bar") {
    return pieces.slice(0, at).filter((each) => each.kind === "bar").length % 2 === 1;
  }

  return (
    next === undefined ||
    next.kind === "sign" ||
    next.kind === "mark" ||
    next.kind === "pause" ||
    (next.kind === "group" && !isOpening(next)) ||
    (next.kind === "brace" && next.part !== "open") ||
    (next.kind === "word" && !isLoneLetter(next))
  );
};

/**
 * Give the mark that parts a group whose reach must be heard into more than one entry: its first
 * comma or semicolon outside any group of its own ("t, t + 3"; "(t, w)" holds none). "The
 * quantity" covers one entry only, and without it the entries' reach is unheard, so every group
 * that says "the quantity" where it holds an operation (a power's, a root's, a named or a letter's
 * function's argument, an absolute value, a sum's or a limit's body) is refused at this mark:
 * "2^(t, t + 3)", "√(t, t + 3)", "sin(t, t + 3)", "f(t, w)", "|t, t + 3|", "Σ (t, t + 3)".
 *
 * @param pieces The group's pieces.
 * @returns The mark, or none where the group holds one entry.
 */
const listMarkOf = (pieces: readonly Piece[]): string | undefined => {
  let depth = 0;
  for (const each of pieces) {
    if (each.kind === "group") {
      depth += isOpening(each) ? 1 : -1;
    }

    if (depth === 0 && each.kind === "mark" && (each.mark === "," || each.mark === ";")) {
      return each.mark;
    }
  }

  return undefined;
};

/**
 * Tell whether a power's group or a function's argument holds an operation, a sign after its first
 * piece and in no group of its own ("2^(x+7)", "f(x − 2)"), which is said as "the quantity" so
 * where the group ends is heard ("two to the power of the quantity X plus seven", "F of the
 * quantity X minus two, minus one"); a term, signed or not, ends where the group does ("2^(3x)",
 * "e^(−0.5t)", "f(2x)"), and a group's own symbols are said ("6^((y+5))").
 *
 * @param pieces The group's pieces.
 * @returns Whether it does.
 */
const isOperated = (pieces: readonly Piece[]): boolean => {
  let depth = 0;

  return pieces.some((each, at) => {
    if (each.kind === "group") {
      depth += isOpening(each) ? 1 : -1;
    }

    return at > 0 && depth === 0 && each.kind === "sign";
  });
};

/**
 * Tell whether a piece ends an operand (a term, or a unit that ends a quantity: "5 kg − 2 kg"), so
 * a sign after it is an operator and a group or a root after it is multiplied. "and/or" is a rate's
 * shape but a conjunction ({@link isAndOr}), which ends no operand ("x and/or −y").
 *
 * @param piece The piece, or none.
 * @returns Whether it does.
 */
const isOperand = (piece: Piece | undefined): boolean =>
  isTerm(piece) ||
  (piece?.kind === "word" && (WORD_UNITS.has(piece.text) || UNIT_NAMES.has(lowerOf(piece)))) ||
  (piece?.kind === "rate" && !isAndOr(piece)) ||
  piece?.kind === "exponent" ||
  isClosing(piece) ||
  (piece?.kind === "bar" && !piece.opens) ||
  (piece?.kind === "brace" && piece.part === "close") ||
  (piece?.kind === "symbol" && (piece.text === "%" || piece.text === "°"));

/**
 * Tell whether a minus sign written against its numbers stands in a label opening a text: a capital
 * alone written straight against a whole number, the sign, a later whole number and a colon
 * ("P3-6:", "P7−9:"), which names a run of questions or parts, never a difference.
 *
 * @param pieces The text's pieces.
 * @param at The sign's place.
 * @returns Whether it does.
 */
const isLabelRange = (pieces: readonly Piece[], at: number): boolean => {
  const [label, from, sign, to, colon] = pieces.slice(at - 2, at + 3);

  return (
    at === 2 &&
    label?.kind === "word" &&
    label.flat &&
    LONE_CAPITAL.test(label.text) &&
    from?.kind === "number" &&
    sign?.kind === "sign" &&
    !sign.apart &&
    sign.tight &&
    to?.kind === "number" &&
    to.value > from.value &&
    colon?.kind === "mark" &&
    colon.mark === ":"
  );
};

/**
 * Tell whether a minus sign stands for "to": between two whole numbers after a word that counts a
 * range ({@link RANGES}: "Day 1-3", "pages 4-9"), or between a date's day and a later day of the
 * month ({@link isDateDay}: "April 6-10" "April sixth to tenth", the second end a day too,
 * {@link isDayRangeEnd}), or between two years from 1000 to 2099, the second later ("1990−1995"),
 * or in a label opening a text ({@link isLabelRange}: "P3-6:"). A range runs up: its second end is
 * past its first.
 *
 * @param pieces The text's pieces.
 * @param at The sign's place.
 * @returns Whether it does.
 */
const isRange = (pieces: readonly Piece[], at: number): boolean => {
  const [from, to] = [pieces[at - 1], pieces[at + 1]];
  if (from?.kind !== "number" || to?.kind !== "number") {
    return false;
  }

  return (
    (RANGES.has(lowerOf(pieces[at - 2])) && to.value > from.value) ||
    (isDateDay(pieces, at - 1) && isDayNumber(to) && to.value > from.value) ||
    (from.value >= 1000 && from.value < 2100 && to.value > from.value && to.value < 2100) ||
    isLabelRange(pieces, at)
  );
};

/**
 * Tell whether a minus sign stands apart from the number before it and on the number after it ("4
 * −2", "4/3 −0.5"): a sign of that number, or an operation written loosely, which only a list
 * tells apart.
 *
 * @param pieces The text's pieces.
 * @param at The sign's place.
 * @returns Whether it does.
 */
const isSpacedSign = (pieces: readonly Piece[], at: number): boolean => {
  const piece = pieces[at];

  return (
    piece?.kind === "sign" &&
    MINUS.has(piece.sign) &&
    piece.apart &&
    piece.tight &&
    isOf(pieces[at - 1], SPACED) &&
    isOf(pieces[at + 1], SPACED)
  );
};

/**
 * Tell whether a spaced sign stands in a list: a run of three or more numbers set apart only by
 * spaces, each spaced sign on a number of the run its sign ("−6 −2 3 8" is "negative six, negative
 * two, three, eight"); a spaced sign between two numbers alone has no one reading, nor has a run
 * with a fraction ("1/2 −1/4 3/4") or a root or a group against either end ("−6 −2 3 √(5)"), which
 * may be multiplied by the run's number or be an entry of its own.
 *
 * @param pieces The text's pieces.
 * @param at The sign's place.
 * @returns Whether it does.
 */
const isListed = (pieces: readonly Piece[], at: number): boolean => {
  if (!isSpacedSign(pieces, at)) {
    return false;
  }

  const step = (from: number, by: number): readonly [number, number] => {
    if (isOf(pieces[from + by], LISTED)) {
      const [count, end] = step(from + by, by);

      return [1 + count, end];
    }

    return isSpacedSign(pieces, from + by) ? step(from + by, by) : [0, from];
  };
  const [before, first] = step(at - 1, -1);
  const [after, last] = step(at, 1);
  const next = pieces[last + 1];

  return (
    1 + before + after >= 3 &&
    !isClosing(pieces[first - 1]) &&
    next?.kind !== "root" &&
    !isOpening(next)
  );
};

/**
 * Tell whether two numbers set apart only by a space may be one number with its thousands set off
 * by a space ("12 500", "1 000"), the head of one to three digits and the next exactly three: a
 * list of terms and a grouped number read alike there, so the text has no one reading.
 *
 * @param pieces The text's pieces.
 * @param at The first number's place.
 * @returns Whether they may.
 */
const isThousandsLike = (pieces: readonly Piece[], at: number): boolean => {
  const [head, group] = [pieces[at], pieces[at + 1]];

  return (
    head?.kind === "number" &&
    group?.kind === "number" &&
    HEAD.test(head.written) &&
    THOUSANDS.test(group.written)
  );
};

/**
 * A year's four digits written with no separator ("1990"), never a count's thousands set off
 * ("1,990").
 */
const YEAR_DIGITS = regex("^[0-9]{4}$", "u");

/**
 * The nouns for an event a year written straight after the article "a" or "an" names the year of
 * ("a 1907 census"), where a count would stand before a measure or a thing counted ("a 1340-step
 * climb", "a 1340 seat hall"); a noun a count may stand before too ("a 1250 song playlist") is
 * none of them.
 */
const YEAR_NOUNS: ReadonlySet<string> = new Set([
  "census",
  "championship",
  "conference",
  "convention",
  "election",
  "poll",
  "survey",
  "tournament",
  "treaty",
]);

/**
 * The most years a life or a reign spans, the most a span of years after a name may
 * ({@link spanOfYearsOf}).
 */
const LIFE_YEARS = 120;

/**
 * A word of a person's name: a capital and then small letters ("Bo", "Lincoln"), never a capital
 * alone ("Part B", "Room A") or a run of capitals ("NASA").
 */
const NAME_WORD = regex("^\\p{Lu}\\p{Ll}+$", "u");

/**
 * The words of numbers ("Nine", "Twenty", "Hundred"), which name a room's, a page's or a group's
 * number, never a person ("Room Nine (1200–1250)").
 */
const NUMBER_WORDS: ReadonlySet<string> = new Set([
  ...SMALL,
  ...TENS,
  "hundred",
  ...SCALE_WORDS.map(([, word]) => word),
]);

/**
 * The days of the week, which a time, never a year, stands after ("open Monday (1100–1200)").
 */
const WEEKDAYS: ReadonlySet<string> = new Set([
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
]);

/**
 * Tell whether the two words before a place may be a person's given name and surname: two words
 * written as a name is ({@link NAME_WORD}: "Mira Holt"), neither a day's nor a month's name nor a
 * number's word ({@link WEEKDAYS}, {@link MONTHS}, {@link NUMBER_WORDS}: "Room Nine"), the first
 * none of the words a sentence or a clause opens with ({@link SENTENCE_OPENERS},
 * {@link CLAUSE_OPENERS}: "In Vell", "The Oru", "See Part"). It checks only that shape, two
 * capitalized words, never that they name a person: a place's, a firm's or a group's two-word name
 * passes too ("Fort Worth", "Team Red", "Mount Kea"), where a span after it is read as years.
 *
 * @param pieces The text's pieces.
 * @param at The place.
 * @returns Whether they may.
 */
const isPersonNamedBefore = (pieces: readonly Piece[], at: number): boolean => {
  const [given, surname] = pieces.slice(Math.max(0, at - 2), at);

  return (
    at >= 2 &&
    [given, surname].every(
      (each) =>
        each?.kind === "word" &&
        NAME_WORD.test(each.text) &&
        !WEEKDAYS.has(lowerOf(each)) &&
        !MONTHS.has(lowerOf(each)) &&
        !NUMBER_WORDS.has(lowerOf(each)),
    ) &&
    given?.kind === "word" &&
    !SENTENCE_OPENERS.has(given.text) &&
    !CLAUSE_OPENERS.has(given.text)
  );
};

/**
 * Give the place of the opening of a span of years in parentheses right after two capitalized words
 * that may be a person's name, whose ends a number's place is one of: the group holds two numbers
 * of four digits ({@link YEAR_DIGITS}) from 1100 to 2099 a range joins ({@link isRange}) and
 * nothing else, the second after the first by no more than a life or a reign spans
 * ({@link LIFE_YEARS}), after two words of a name's shape ({@link isPersonNamedBefore}: "Ada Byron
 * (1815–1852)", a life's or a reign's years). The test is of shape only, two capitalized words, not
 * of a person: after a place's, a firm's or a group's two-word name a span a life fits is read as
 * years too ("Fort Worth (1849–1873)", "Team Red (1508–1605)"), as such a span there almost always
 * is. A count's or a time's range stands after a word alone with a capital, a label's letter, a
 * number's word or a day's name ("Pages (1200–1300)", "Exit Q (1200–1300)", "Room Nine
 * (1200–1250)", "Monday (1100–1200)") and keeps its count's reading, as does one longer than a life
 * ("Team Red (1200–1500)").
 *
 * @param pieces The text's pieces.
 * @param at The number's place.
 * @returns The opening's place, or none.
 */
const spanOfYearsOf = (pieces: readonly Piece[], at: number): number | undefined => {
  const from = isOpening(pieces[at - 1]) ? at - 1 : at - 3;
  const [opening, start, sign, end, closing] = pieces.slice(from, from + 5);

  return from >= 2 &&
    opening?.kind === "group" &&
    opening.mark === "(" &&
    closing?.kind === "group" &&
    closing.mark === ")" &&
    sign?.kind === "sign" &&
    isRange(pieces, from + 2) &&
    start?.kind === "number" &&
    end?.kind === "number" &&
    [start, end].every(
      (each) => YEAR_DIGITS.test(each.written) && each.value >= 1100 && each.value < 2100,
    ) &&
    end.value > start.value &&
    end.value - start.value <= LIFE_YEARS &&
    isPersonNamedBefore(pieces, from)
    ? from
    : undefined;
};

/**
 * Tell whether a number is a year: from 1100 to 2099, after "year" or "years" as the last word
 * before it; written in four digits ({@link YEAR_DIGITS}) straight after the article "a" or "an"
 * and before one of {@link YEAR_NOUNS}, straight or after one word with a capital ("a 1907 census",
 * "a 1907 Danish survey"), never before any other word, a hyphen or a unit, where a count may
 * stand; a year after "in" in a shape the text settles ({@link isYearAfterWord}); a year a sign
 * dates a work by ({@link isDated}: "© 1968"); an end of a span of years after a name
 * ({@link spanOfYearsOf}); or an end of a span of years a closed shape writes in a sentence of
 * prose ({@link yearSpanOf}: a dateline's, "Columbus, OH, 1991-2020", or one after "from" in a
 * sentence of prose, {@link isProseAt}: "from 1991 to 2020"), both ends said as years ("nineteen
 * ninety-one to twenty twenty").
 *
 * @param pieces The text's pieces.
 * @param at The number's place.
 * @returns Whether it is.
 */
const isYear = (pieces: readonly Piece[], at: number): boolean => {
  const piece = pieces[at];
  if (isYearAfterWord(pieces, at)) {
    return true;
  }

  if (piece?.kind !== "number" || piece.value < 1100 || piece.value >= 2100) {
    return false;
  }

  const word = lowerOf(pieces.findLast((earlier, place) => place < at && earlier.kind === "word"));
  const article = YEAR_DIGITS.test(piece.written) ? lowerOf(pieces[at - 1]) : "";
  const named =
    YEAR_NOUNS.has(lowerOf(pieces[at + 1])) ||
    (isCapitalized(pieces[at + 1]) && YEAR_NOUNS.has(lowerOf(pieces[at + 2])));

  return (
    word === "year" ||
    word === "years" ||
    ((article === "a" || article === "an") && named) ||
    isDated(pieces, at) ||
    spanOfYearsOf(pieces, at) !== undefined ||
    yearSpanOf(pieces, at) === "dateline" ||
    (yearSpanOf(pieces, at) === "from" && isProseAt(pieces, at))
  );
};

/**
 * The marks a year after "in" ends its clause with ({@link isYearAfterWord}).
 */
const YEAR_ENDS: ReadonlySet<string> = new Set([",", ".", "?", "!", ";"]);

/**
 * The marks of a quotation's opening a sentence may start after ("“In 1866, the").
 */
const OPENING_QUOTES: ReadonlySet<string> = new Set(["“", "‘", '"', "'"]);

/**
 * Tell whether a number as written may say a year as well as a count: four digits
 * ({@link YEAR_DIGITS}) from 1000 to 2099, the shape {@link isYearShaped} reads after "in" and a
 * matrix's cell is refused for (`#plate/speech/formula.ts`).
 *
 * @param written The number as written.
 * @param value Its value.
 * @returns Whether it may.
 */
const isYearNumber = (written: string, value: number): boolean =>
  YEAR_DIGITS.test(written) && value >= 1000 && value < 2100;

/**
 * Tell whether a number may be a year after "in", where a count may stand as well ("in 1990", "in
 * 1024 ways"): four digits ({@link YEAR_DIGITS}) from 1000 to 2099 straight after the word, no
 * count the text shows ({@link isCountedYear}). A number after any other word keeps its count's
 * reading ("grew by 1250 cm", "since 1990.") but where a closed shape shows a year
 * ({@link isWrittenYear}: "June 12, 1907"), and one fronted after "In" or "By" is refused
 * ({@link frontedYearOf}).
 *
 * @param pieces The text's pieces.
 * @param at The number's place.
 * @returns Whether it may.
 */
const isYearShaped = (pieces: readonly Piece[], at: number): boolean => {
  const piece = pieces[at];

  return (
    piece?.kind === "number" &&
    isYearNumber(piece.written, piece.value) &&
    lowerOf(pieces[at - 1]) === "in" &&
    !isCountedYear(pieces, at)
  );
};

/**
 * Tell whether a number after "in" is a count the text shows: after a number or "digit" or
 * "digits" ("the 5 in 1500", "the digits in 1500").
 *
 * @param pieces The text's pieces.
 * @param at The number's place.
 * @returns Whether it is.
 */
const isCountedYear = (pieces: readonly Piece[], at: number): boolean => {
  const before = pieces[at - 2];

  return (
    before?.kind === "number" ||
    before?.kind === "decimal" ||
    lowerOf(before) === "digit" ||
    lowerOf(before) === "digits"
  );
};

/**
 * Tell whether a piece opens its sentence: the text's first, or after a mark of a sentence's end,
 * opening quotation marks ({@link OPENING_QUOTES}) between or not, but a date's day after its
 * month abbreviation's point ({@link isMonthPoint}: "Jan. 31").
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it does.
 */
const opensSentence = (pieces: readonly Piece[], at: number): boolean => {
  const before = pieces[at - 1];
  if (before === undefined) {
    return true;
  }

  if (before.kind === "pause" && OPENING_QUOTES.has(before.text)) {
    return opensSentence(pieces, at - 1);
  }

  return (
    before.kind === "mark" &&
    SENTENCE_ENDS.has(before.mark) &&
    !(isMonthPoint(pieces, at - 1) && isDateDay(pieces, at))
  );
};

/**
 * Tell whether a piece stands right after an opening quotation mark ({@link OPENING_QUOTES}): a
 * quoted title's or a quoted speech's first word ("“12 Ships and $5,000” by Ann Lee"), which keeps
 * its phrase; a page sets a paragraph's number before the paragraph's opening quotation mark, never
 * after it.
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it does.
 */
const isQuotedLead = (pieces: readonly Piece[], at: number): boolean => {
  const before = pieces[at - 1];

  return before?.kind === "pause" && OPENING_QUOTES.has(before.text);
};

/**
 * A word's opening that is a word's: a capital and a small letter ("Later", "Mr") or the pronoun
 * "I" ("I", "I’d"); never a run of capitals ("IV") or another letter alone ("A"), which may name
 * points or a letter and which their own rules read.
 */
const WORDED = regex("^(?:[A-Z][a-z]|I(?![\\p{L}\\p{N}]))", "u");

/**
 * A paragraph's number's digits: one to three, written plain, as `#plate/speech/said.ts` numbers a
 * paragraph; never a year's four ({@link YEAR_DIGITS}) or a count's thousands set off
 * ("4,200,316").
 */
const PARAGRAPH_DIGITS = regex("^[0-9]{1,3}$", "u");

/**
 * Tell whether a number opens its sentence before a word ({@link WORDED}), opening quotation marks
 * between or not, where nothing tells its reading: a paragraph's or a heading's number set before
 * its first word ("4 Later we ran.", "6 I’d go.", "4 “We ran,” Kit said.", "12 Ships and $5,000")
 * or a count before its noun ("12 Apples"), read apart ("Four. Later") or in its phrase ("Twelve
 * Apples"). Only a document's run of paragraph numbers tells, and `#plate/speech/said.ts` writes
 * the numbers of such a run as a list's ("4. Later"), so a number left so is refused. Never one
 * before its unit ("12 Feet of rope", {@link isUnitWord}), one right after an opening quotation
 * mark ({@link isQuotedLead}), or one no paragraph is numbered with ({@link PARAGRAPH_DIGITS}: "In
 * 1990", "4,200,316 Trees").
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it does.
 */
const isUnplacedNumber = (pieces: readonly Piece[], at: number): boolean => {
  const piece = pieces[at];
  if (piece?.kind !== "number") {
    return false;
  }

  let first = at + 1;
  while (first < pieces.length && isQuotedLead(pieces, first + 1)) {
    first += 1;
  }
  const word = pieces[first];

  return (
    PARAGRAPH_DIGITS.test(piece.written) &&
    opensSentence(pieces, at) &&
    !isQuotedLead(pieces, at) &&
    word?.kind === "word" &&
    WORDED.test(word.text) &&
    !isUnitWord(word, piece, pieces[first + 1])
  );
};

/**
 * A coefficient's letters that are a word's, a capital and small letters ("Then", "Mr"), never a
 * run of variables, each a letter of one case.
 */
const WORD_LETTERS = regex("^[A-Z][a-z]+$", "u");

/**
 * Tell whether a piece is a number written against a word ("1Then we", "1Mr. Pell", "8I swam"): a
 * coefficient whose letters are a word's ({@link WORD_LETTERS}), or "I" before a word, a
 * paragraph's number written against its first word or a count against its noun, which only a
 * document's run of paragraph numbers tells apart ({@link isUnplacedNumber}); refused.
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it is.
 */
const isNumberedWord = (pieces: readonly Piece[], at: number): boolean => {
  const piece = pieces[at];

  return (
    piece?.kind === "coefficient" &&
    (WORD_LETTERS.test(piece.letters) || (piece.letters === "I" && pieces[at + 1]?.kind === "word"))
  );
};

/**
 * Tell whether a number after "in" ends its clause: the text's end, or a mark of
 * {@link YEAR_ENDS} after it.
 *
 * @param pieces The text's pieces.
 * @param at The number's place.
 * @returns Whether it does.
 */
const numberEndsClause = (pieces: readonly Piece[], at: number): boolean => {
  const next = pieces[at + 1];

  return next === undefined || (next.kind === "mark" && YEAR_ENDS.has(next.mark));
};

/**
 * Tell whether a number is a year after "in" in a shape the text settles ({@link isYearShaped}):
 * after a noun of an event ({@link YEAR_NOUNS}: "the election in 1960."), the clause ending
 * ({@link numberEndsClause}). Every other number after "in" is refused where it ends its clause
 * ({@link unsettledYearOf}: "rare in 1909."), else sent as written where prose writes it
 * ({@link isWrittenYear}: "the election in 1960 was") or keeps its count's reading ("born in 1888
 * and", "in 1024 ways"); a number after any other word is a count's ("grew by 1250 cm") but where
 * prose writes it, and one fronted after "In" or "By" is refused ({@link frontedYearOf}).
 *
 * @param pieces The text's pieces.
 * @param at The number's place.
 * @returns Whether it is.
 */
const isYearAfterWord = (pieces: readonly Piece[], at: number): boolean =>
  isYearShaped(pieces, at) &&
  YEAR_NOUNS.has(lowerOf(pieces[at - 2])) &&
  numberEndsClause(pieces, at);

/**
 * Tell whether a piece is a number a year's words say otherwise than a count's: four digits from
 * 1000 to 2099 ({@link YEAR_DIGITS}) whose year's words ({@link yearWords}: "1871" "eighteen
 * seventy-one") are not its number's ("one thousand eight hundred seventy-one"); never one they
 * say alike ("2005" "two thousand five" either way, "1000").
 *
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isTwoWayNumber = (piece: Piece | undefined): piece is PieceOf<"number"> =>
  piece?.kind === "number" &&
  YEAR_DIGITS.test(piece.written) &&
  piece.value >= 1000 &&
  piece.value < 2100 &&
  yearWords(piece.value) !== numberWords(piece.value);

/**
 * Give the number of a text a year's and a count's readings both fit after "in", read two ways
 * ({@link isTwoWayNumber}): ending its clause ({@link numberEndsClause}: "rare in 1909.", "Penned
 * in 1970, the", "How many groups of 25 are in 1250?"), no year a shape settles
 * ({@link isYearAfterWord}) and no count the text shows ({@link isCountedYear}). It is refused,
 * never guessed. None where there is no such number.
 *
 * @param pieces The text's pieces.
 * @returns The number as written, or none.
 */
const unsettledYearOf = (pieces: readonly Piece[]): string | undefined =>
  pieces.find(
    (piece, at): piece is PieceOf<"number"> =>
      isTwoWayNumber(piece) &&
      isYearShaped(pieces, at) &&
      numberEndsClause(pieces, at) &&
      !isYearAfterWord(pieces, at),
  )?.written;

/**
 * The words a sentence may open with before a number it fronts ("In 1871,", "By 1900,"), where the
 * number may be a year or a count ({@link frontedYearOf}).
 */
const FRONTING_WORDS: ReadonlySet<string> = new Set(["by", "in"]);

/**
 * Give the first number of a text fronted after "In" or "By" opening a sentence
 * ({@link opensSentence}: a quotation's marks before or not), read two ways
 * ({@link isTwoWayNumber}): the clause after may be about a year or about the number ("In 1871,
 * the war ended.", "In 1984, the eight is worth eighty.", "In 1331, the number is a palindrome."),
 * and no word of it settles which, so the number is refused, never guessed, a comma after it or not
 * ("In 1871 the war ended."). None where there is no such number.
 *
 * @param pieces The text's pieces, a number the text asks of still a number.
 * @returns The number as written, or none.
 */
const frontedYearOf = (pieces: readonly Piece[]): string | undefined =>
  pieces.find(
    (piece, at): piece is PieceOf<"number"> =>
      isTwoWayNumber(piece) &&
      FRONTING_WORDS.has(lowerOf(pieces[at - 1])) &&
      opensSentence(pieces, at - 1),
  )?.written;

/**
 * Tell whether a number is a year prose writes, which the voice says as the text writes it ("the
 * summer of 1912", "Copyright 1961", "June 12, 1907"), where a count's words would be wrong: four
 * digits from 1001 to 1999 a year's words and a count's say otherwise ({@link isTwoWayNumber}), a
 * year's place showing them a year ({@link isYearPlaced}), no year a shape settles ({@link
 * isYear}), no hyphen, unit or word written against it ("a 1340-step climb", "1250 cm"), no noun
 * after it they may count ({@link mayCount}: "1340 steps"), in a sentence of prose ({@link
 * isProseBeside}) with no count after them whose noun they may share ({@link countsNoun}: "had 1200
 * and then 1500 people", "1800, 1400, or 120 guests"). Fronted after "In" or "By", or ending a
 * clause after "in", four digits stay refused, prose or not, a year's reading and a count's fitting
 * alike there ({@link frontedYearOf}: "In 1871, the war ended."; {@link unsettledYearOf}: "rare in
 * 1909."). Without a year's place four digits are a count's, said in its words ("Pia wrote 1499 on
 * the slate.", "The sum is 1500.", "the 1908 Zelbin"), and so in a sentence of mathematics ("Since
 * 1024, 512, and 256 are even.", "Find the digits in 1234."); from 2000 a count's words say a year
 * as well ("since 2012" "since two thousand twelve").
 *
 * @param pieces The text's pieces.
 * @param at The number's place.
 * @returns Whether it is.
 */
const isWrittenYear = (pieces: readonly Piece[], at: number): boolean => {
  const piece = pieces[at];
  const [before, after] = [pieces[at - 1], pieces[at + 1]];
  if (
    !isTwoWayNumber(piece) ||
    piece.value >= 2000 ||
    !isYearPlaced(pieces, at) ||
    isYear(pieces, at) ||
    before?.kind === "hyphen" ||
    after?.kind === "hyphen" ||
    (before?.kind === "word" && before.flat) ||
    (after?.kind === "word" &&
      (after.afterDigit || isUnitWord(after, piece, pieces[at + 2]) || mayCount(after)))
  ) {
    return false;
  }

  return isProseAt(pieces, at);
};

/**
 * Tell whether four digits stand in a sentence of prose that keeps them a year's ({@link
 * isWrittenYear}, {@link yearSpanOf}): a sentence with words ({@link WORDED}), every piece of it but
 * the digits keeping it prose ({@link isProseBeside}), and no count after them whose noun they may
 * share ({@link countsNoun}).
 *
 * @param pieces The text's pieces.
 * @param at The number's place.
 * @returns Whether they do.
 */
const isProseAt = (pieces: readonly Piece[], at: number): boolean => {
  const facts = factsOf(pieces);
  const sentence = facts.sentenceAt[at];
  const unprose = sentence === undefined ? 0 : (facts.unprose[sentence] ?? 0);

  return (
    sentence !== undefined &&
    facts.worded[sentence] === true &&
    unprose === (isProseBeside(pieces, at) ? 0 : 1) &&
    (facts.lastCount[sentence] ?? -1) <= at
  );
};

/**
 * The nouns of a time a year is "of" ("the summer of 1912", "the season of 1888").
 */
const SEASONS: ReadonlySet<string> = new Set([
  "spring",
  "summer",
  "autumn",
  "fall",
  "winter",
  "season",
]);

/**
 * Tell whether a piece is a month's name ({@link MONTHS}) written with its capital, as a date
 * writes it ("March 1907"), never a word a small letter writes ("They march 1907 to the coast."):
 * the month a year's place and a month's day need ({@link isYearPlaced}, {@link isProseBeside}).
 *
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isMonthName = (piece: Piece | undefined): boolean =>
  isCapitalized(piece) && MONTHS.has(lowerOf(piece));

/**
 * Tell whether four digits stand where only a year does, the evidence a year prose writes needs
 * ({@link isWrittenYear}), each a closed shape: after "in" after a noun of an event
 * ({@link YEAR_NOUNS}: "the election in 1960 was"); after "Copyright" ("Copyright 1961"); after a
 * month's name ({@link isMonthName}), its day or its day and a comma ("May 1907", "May 4, 1907");
 * before a noun of an event ({@link YEAR_NOUNS}: "the 1907 census"); after "of" after a season
 * ({@link SEASONS}: "the summer of 1912"). A span of years is read by its own rule
 * ({@link spanOfYearsOf}). A word of time alone ("Since 1999", "during 1500") is no evidence:
 * whether a verb after it makes the number a clause's subject ("Since 1999 should be odd") would
 * need an open list of verbs. Anywhere else they are a count ("Pia wrote 1499", "Since 1990, the
 * city grew.", "the 1908 Zelbin", "They march 1907 to the coast.").
 *
 * @param pieces The text's pieces.
 * @param at The number's place.
 * @returns Whether they do.
 */
const isYearPlaced = (pieces: readonly Piece[], at: number): boolean => {
  const [before, after] = [pieces[at - 1], pieces[at + 1]];
  const day = (place: number): boolean => {
    const piece = pieces[place];

    return piece?.kind === "number" && isMonthName(pieces[place - 1]);
  };
  const comma = before?.kind === "mark" && before.mark === ",";

  return (
    (lowerOf(before) === "in" && YEAR_NOUNS.has(lowerOf(pieces[at - 2]))) ||
    lowerOf(before) === "copyright" ||
    isMonthName(before) ||
    day(at - 1) ||
    (comma && day(at - 2)) ||
    YEAR_NOUNS.has(lowerOf(after)) ||
    (lowerOf(before) === "of" && SEASONS.has(lowerOf(pieces[at - 2])))
  );
};

/**
 * Give the shape of a span of years a number is an end of, where a closed shape writes one: two
 * numbers of four digits from 1000 to 2099 ({@link isYearNumber}), the second later, with no
 * hyphen, unit or noun it may count after the span ({@link countsNoun}: "from 1200 to 1300 pages"),
 * either after "from" and joined by "to" or a range's dash ("from 1991 to 2020", "from 1991–2020"),
 * a span a count may write as well ("Count from 1990 to 2000 by tens"), which a sentence of prose
 * settles ({@link isProseAt}); or a dateline's, joined by a range's dash ({@link isRange}) opening
 * its text ("1991–2020", a table's heading or cell) or right after a comma that follows a state's
 * code ({@link isStateAt}: "Columbus, OH, 1991-2020") or a place's or a name's word, a capitalized
 * word no weekday's, month's or number's ({@link WEEKDAYS}, {@link MONTHS}, {@link NUMBER_WORDS}: a
 * time or a count stands there, "Monday, 1100–1200"), the second end after the first by no more
 * than a life or a reign spans ({@link LIFE_YEARS}): a place's or a name's line dates what it
 * heads, and a wider span there is a count's ("Score Range, 1200–1600"). A span in parentheses is
 * read by its own rule ({@link spanOfYearsOf}), and one after a noun whose members a number names
 * is a count's ({@link RANGES}: "pages 1200-1300").
 *
 * @param pieces The text's pieces.
 * @param at The number's place.
 * @returns The span's shape, or none.
 */
const yearSpanOf = (pieces: readonly Piece[], at: number): "from" | "dateline" | undefined => {
  const joins = (place: number): boolean => {
    const piece = pieces[place];

    return lowerOf(piece) === "to" || (piece?.kind === "sign" && isRange(pieces, place));
  };
  const start = joins(at + 1) ? at : joins(at - 1) ? at - 2 : undefined;
  if (start === undefined) {
    return undefined;
  }

  const [from, joint, to] = [pieces[start], pieces[start + 1], pieces[start + 2]];
  const [lead, place, after] = [pieces[start - 1], pieces[start - 2], pieces[start + 3]];
  if (
    from?.kind !== "number" ||
    to?.kind !== "number" ||
    !isYearNumber(from.written, from.value) ||
    !isYearNumber(to.written, to.value) ||
    to.value <= from.value ||
    after?.kind === "hyphen" ||
    countsNoun(pieces, start + 2) ||
    (after?.kind === "word" && isUnitWord(after, to, pieces[start + 4]))
  ) {
    return undefined;
  }

  if (lowerOf(lead) === "from") {
    return "from";
  }

  const headed =
    lead === undefined ||
    (isCommaPiece(lead) &&
      place?.kind === "word" &&
      (isStateAt(pieces, start - 2) ||
        (NAME_WORD.test(place.text) &&
          !WEEKDAYS.has(lowerOf(place)) &&
          !MONTHS.has(lowerOf(place)) &&
          !NUMBER_WORDS.has(lowerOf(place)))));

  return joint?.kind === "sign" && headed && to.value - from.value <= LIFE_YEARS
    ? "dateline"
    : undefined;
};

/**
 * Tell whether a piece is a number before a noun it may count ({@link mayCount}: "300 hats", "40
 * geese"): before four digits it leaves their sentence prose ("sold 300 hats since 1890";
 * {@link isProseBeside}), after them it makes them a count whose noun the text leaves out ("had
 * 1200 and then 1500 people"; {@link isWrittenYear}).
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it is.
 */
const countsNoun = (pieces: readonly Piece[], at: number): boolean => {
  const [piece, after] = [pieces[at], pieces[at + 1]];

  return piece?.kind === "number" && after?.kind === "word" && !after.afterDigit && mayCount(after);
};

/**
 * The words that speak of a numeral, not of what it counts or dates: "number" and "digit" ("the
 * number is even", "what digit repeats?") and a place a digit stands in ({@link COUNTED_PLACES},
 * {@link DIGIT_PLACES}: "round off the tens"); four digits in a sentence holding one are a
 * numeral's ({@link isProseBeside}).
 */
const NUMERAL_WORDS: ReadonlySet<string> = new Set([
  "number",
  "numbers",
  "digit",
  "digits",
  ...COUNTED_PLACES,
  ...DIGIT_PLACES,
]);

/**
 * Tell whether a piece keeps a year's sentence prose ({@link isWrittenYear}): no formula's piece
 * ({@link isFormulaic}) but a dash between two years, a range's "to" ({@link isRange}: "Mira Holt
 * (1841–1897)"); no numeral but four digits from 1000 to 2099 ({@link YEAR_DIGITS}: "the fairs in
 * 1897 and 1902"), a month's day ("June 12, 1907") and a count before a noun it may count
 * ({@link countsNoun}: "sold 300 hats since 1890"); and none of {@link NUMERAL_WORDS}, which make
 * four digits a numeral's ("Which digit of 1999 repeats?").
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it does.
 */
const isProseBeside = (pieces: readonly Piece[], at: number): boolean => {
  const piece = pieces[at];
  if (piece?.kind === "number") {
    const day = isMonthName(pieces[at - 1]) && piece.value >= 1 && piece.value <= 31;

    return (
      day ||
      (YEAR_DIGITS.test(piece.written) && piece.value >= 1000 && piece.value < 2100) ||
      countsNoun(pieces, at)
    );
  }

  if (piece?.kind === "sign") {
    return (piece.sign === "–" || MINUS.has(piece.sign)) && isRange(pieces, at);
  }

  return !isOf(piece, NUMERALS) && !isFormulaic(piece) && !NUMERAL_WORDS.has(lowerOf(piece));
};

/**
 * Tell whether a word after a number may be a noun it counts ("1340 steps", "a 1250 song list"),
 * which makes four digits a count's ({@link isWrittenYear}): a word in small letters, none a
 * quantity is said before ({@link isSaidBefore}: "In 1906 the", "in 1883 and", "1902 had") or that
 * starts a clause ({@link CLAUSE_STARTS}), and no event's noun ({@link YEAR_NOUNS}: "the 1907
 * census").
 *
 * @param piece The word.
 * @returns Whether it may.
 */
const mayCount = (piece: PieceOf<"word">): boolean => {
  const word = lowerOf(piece);

  return (
    !isCapitalized(piece) &&
    !isSaidBefore(word) &&
    !CLAUSE_STARTS.has(word) &&
    !YEAR_NOUNS.has(word)
  );
};

/**
 * Give the first number of a text read two ways ({@link isTwoWayNumber}) the text says as a count
 * where another such number is read a year, one a shape settles ({@link isYear}: "the election in
 * 1960, then since 1990.", "1960" a year, "1990" a count; "The years 1914 to 1918 saw a war.") or
 * one prose writes ({@link isWrittenYear}: "The summer of 1912 was dry. Add 1964 + 1."): a voice
 * would read alike numbers two ways, and a listener could not tell whether the text meant them
 * alike, so the text is refused, never guessed. A count set off by commas ("1,960") is no year's
 * and reads no other way, and a number a year's words say as a count's do ("2000", "two
 * thousand") reads alike either way. Four digits from 2000 a year's place shows ({@link
 * isYearPlaced}: "August 2021") are a year said in a count's words, which say a year as well, never
 * a count beside the years. None where every such number reads alike.
 *
 * @param pieces The text's pieces.
 * @returns The number read as a count, as written, or none.
 */
const mixedYearOf = (pieces: readonly Piece[]): string | undefined => {
  const yearLike = pieces.flatMap((piece, at) =>
    isTwoWayNumber(piece)
      ? [
          {
            written: piece.written,
            year:
              isYear(pieces, at) ||
              isWrittenYear(pieces, at) ||
              (piece.value >= 2000 && isYearPlaced(pieces, at)),
          },
        ]
      : [],
  );

  return yearLike.some((each) => each.year)
    ? yearLike.find((each) => !each.year)?.written
    : undefined;
};

/**
 * Tell whether a piece stands in a credit a copyright's sign opens ({@link YEAR_SIGNS}): after the
 * sign in its sentence, with only years, their separators ("–", "-", "—", ",", ";", "and"), the
 * word "copyright" and the sign again between ("© 1968", "© Copyright 1968", "© 1968—1971",
 * "© 1968, 1970, and 1971", "© 1968 Copyright 1970").
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it does.
 */
const isInCredit = (pieces: readonly Piece[], at: number): boolean => {
  const earlier = pieces[at - 1];
  if (earlier?.kind === "symbol" && YEAR_SIGNS.has(earlier.text)) {
    return true;
  }

  const between =
    (earlier?.kind === "number" && earlier.value >= 1100 && earlier.value < 2100) ||
    (earlier?.kind === "sign" && DASHES.has(earlier.sign)) ||
    (earlier?.kind === "pause" && DASHES.has(earlier.text)) ||
    (earlier?.kind === "mark" && CREDIT_MARKS.has(earlier.mark)) ||
    CREDIT_WORDS.has(lowerOf(earlier));

  return between && isInCredit(pieces, at - 1);
};

/**
 * Tell whether a number opens a credit, right after its sign or the sign and "copyright" ("© 2",
 * "© Copyright 2"): a year there of fewer than four digits is a line cut short, refused.
 *
 * @param around The pieces around the number.
 * @returns Whether it does.
 */
const isCreditStart = (around: Around): boolean => {
  const signed = (each: Piece | undefined): boolean =>
    each?.kind === "symbol" && YEAR_SIGNS.has(each.text);

  return (
    signed(around.before) || (lowerOf(around.before) === "copyright" && signed(around.beforeBefore))
  );
};

/**
 * The marks that part a credit's years ("© 1968, 1970", "© 1968; 1970").
 */
const CREDIT_MARKS: ReadonlySet<string> = new Set([",", ";"]);

/**
 * The words a credit's years stand among: the word the sign says, and the one that joins its last
 * year ("© 1968 Copyright 1970", "© 1968 and 1970").
 */
const CREDIT_WORDS: ReadonlySet<string> = new Set(["copyright", "and"]);

/**
 * Tell whether a number is a year a sign dates a work by: from 1100 to 2099, in a credit the sign
 * opens ({@link isInCredit}), so every year of the credit is said alike.
 *
 * @param pieces The text's pieces.
 * @param at The number's place.
 * @returns Whether it is.
 */
const isDated = (pieces: readonly Piece[], at: number): boolean => {
  const piece = pieces[at];

  return (
    piece?.kind === "number" && piece.value >= 1100 && piece.value < 2100 && isInCredit(pieces, at)
  );
};

/**
 * Tell whether a credit's sign or word "copyright" repeats one said before it: the sign right after
 * the word ("Copyright © 1968"), or the sign or the word inside a credit a sign opened ("©
 * Copyright 1968", "© 1968 ©", "© 1968 Copyright 1970"), so "copyright" is said once per credit.
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it does.
 */
const isCreditRepeat = (pieces: readonly Piece[], at: number): boolean => {
  const piece = pieces[at];
  const sign = piece?.kind === "symbol" && YEAR_SIGNS.has(piece.text);
  if (!sign && lowerOf(piece) !== "copyright") {
    return false;
  }

  return (sign && lowerOf(pieces[at - 1]) === "copyright") || isInCredit(pieces, at);
};

/**
 * Tell whether a dollar amount names a denomination: right before "bill" or "bills", or before
 * "and" or "or" and another amount that does ("$1 and $20 bills").
 *
 * @param pieces The text's pieces.
 * @param at The amount's place.
 * @returns Whether it does.
 */
const isDenomination = (pieces: readonly Piece[], at: number): boolean =>
  DENOMINATED.has(lowerOf(pieces[at + 1])) ||
  (JOINING.has(lowerOf(pieces[at + 1])) &&
    pieces[at + 2]?.kind === "dollars" &&
    isDenomination(pieces, at + 2));

/**
 * Tell whether an equation's sign stands in a question asked with "does" or "do" ("For what x does
 * … = 0?"), where it is the verb "equal".
 *
 * @param pieces The text's pieces.
 * @param at The sign's place.
 * @returns Whether it does.
 */
const isAskedWithDo = (pieces: readonly Piece[], at: number): boolean => {
  for (const earlier of pieces.slice(0, at).toReversed()) {
    if (earlier.kind === "mark" && SENTENCE_ENDS.has(earlier.mark)) {
      return false;
    }

    if (lowerOf(earlier) === "does" || lowerOf(earlier) === "do") {
      return true;
    }
  }

  return false;
};

/**
 * Tell whether a word is the name of a unit read, one or many, in any case ("Newtons", "joule").
 *
 * @param word The word.
 * @returns Whether it is.
 */
const isUnitName = (word: string): boolean => {
  return UNIT_NAMES.has(word.toLowerCase());
};

/**
 * Tell whether a piece closes a vector's angle brackets ("⟨7, −2⟩ N"), whose components a unit
 * after it measures.
 *
 * @param piece The piece, or none.
 * @returns Whether it does.
 */
const isVectorClose = (piece: Piece | undefined): boolean =>
  piece?.kind === "group" && piece.mark === "⟩";

/**
 * Give the unit a word is read as where it stands: an abbreviation of {@link READ_UNITS} right
 * after a number, a decimal, a fraction, a blank or a vector ({@link isVectorClose}: "⟨7, −2⟩ N"
 * "the vector seven, negative two, newtons"; "in" only before a mark or the end), or of
 * {@link NUMBER_UNITS} right after a number or a decimal; or one of {@link NAMED_UNITS} right after
 * pi, a measure's ("8π cm"), or after "in", the unit a quantity is given in ("in cm").
 *
 * @param piece The word.
 * @param before The piece before it.
 * @param after The piece after it.
 * @returns The unit's words, one and many, or none.
 */
const unitOf = (
  piece: PieceOf<"word">,
  before: Piece | undefined,
  after: Piece | undefined,
): readonly [string, string] | undefined => {
  if (
    NAMED_UNITS.has(piece.text) &&
    ((before?.kind === "symbol" && before.text === "π") || lowerOf(before) === "in")
  ) {
    return READ_UNITS.get(piece.text);
  }

  if (
    !(isOf(before, MEASURED) || isVectorClose(before)) ||
    (piece.text === "in" && !isMarkOrEnd(after))
  ) {
    return undefined;
  }

  const afterNumber = before?.kind === "number" || before?.kind === "decimal";

  return READ_UNITS.get(piece.text) ?? (afterNumber ? NUMBER_UNITS.get(piece.text) : undefined);
};

/**
 * Tell whether a piece is a factor parentheses written against it multiply ("π(5 h)²", "4(5 m)",
 * "3.14(2 r)", "a(2 r)"): pi, a number, a decimal or a lone letter.
 *
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isFactor = (piece: Piece | undefined): boolean =>
  (piece?.kind === "symbol" && piece.text === "π") ||
  piece?.kind === "number" ||
  piece?.kind === "decimal" ||
  (piece?.kind === "word" && isLoneLetter(piece));

/**
 * Tell whether a letter alone that a unit may be stands after a number or a decimal, the two alone
 * filling parentheses after a factor ({@link isFactor}), written against it where the factor is a
 * letter (a spaced letter before them, "a (5 h) trip", may be an article or a word): a measure
 * multiplied ("4(5 m) = 20 m", "π(3 m)²") or a formula's term ("V=π(5 h)²", its h a height), which
 * nothing in the shape tells apart, so it is refused; a measure set apart in parentheses after a
 * word keeps its unit ("The walk (3 h) was long.").
 *
 * @param around The pieces around the letter.
 * @returns Whether it does.
 */
const isFactorFilled = (around: Around): boolean => {
  const { after, at, before, beforeBefore, pieces } = around;
  const letter = pieces[at];
  const factor = pieces[at - 3];

  return (
    letter?.kind === "word" &&
    isLoneLetter(letter) &&
    before !== undefined &&
    (before.kind === "number" || before.kind === "decimal") &&
    isUnitWord(letter, before, after) &&
    beforeBefore?.kind === "group" &&
    beforeBefore.mark === "(" &&
    isFactor(factor) &&
    (beforeBefore.tight || factor?.kind !== "word") &&
    after?.kind === "group" &&
    after.mark === ")"
  );
};

/**
 * Tell whether a word after a number is the number's unit, which never starts a sentence of its own
 * however it is capitalized ("250 N", "3 Joules before …"): a unit read there, or a unit's name in
 * any case.
 *
 * @param word The word.
 * @param before The piece before it.
 * @param after The piece after it.
 * @returns Whether it is.
 */
const isUnitWord = (word: PieceOf<"word">, before: Piece, after: Piece | undefined): boolean =>
  unitOf(word, before, after) !== undefined || isUnitName(word.text);

/**
 * Tell whether a word stands as a unit a power can square or cube: a unit's name or an abbreviation
 * of two letters or more anywhere ("inches²", "cm²"), a one-letter abbreviation only after a
 * number, a decimal, a fraction or a blank ("5 m²", "__ m²"), where it is no variable.
 *
 * @param piece The piece, or none.
 * @param before The piece before it.
 * @returns Whether it does.
 */
const isMeasured = (piece: Piece | undefined, before: Piece | undefined): boolean =>
  piece?.kind === "word" &&
  MEASURES.has(piece.text) &&
  (piece.text.length > 1 || isOf(before, MEASURED));

/**
 * Tell whether a piece is a word of two letters or more that may be a noun an operation's word
 * describes ("sign", "table"), no verb, preposition or conjunction ("a squared is").
 *
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isWordAfter = (piece: Piece | undefined): boolean =>
  piece?.kind === "word" &&
  !isLoneLetter(piece) &&
  !AFTER_VARIABLE.has(lowerOf(piece)) &&
  !AFTER_AMOUNT.has(lowerOf(piece));

/**
 * Tell whether a lone "a" is the variable where it stands, by signals only a variable gives: beside
 * a sign or a structure of mathematics ("a + b", "(a)", "c 2 = a 2"), but for a ratio whose article
 * it is ({@link isRatioArticle}) and a gloss in parentheses it opens ({@link isGlossArticle}: "a
 * log (a dated record)"); before a mark or the end (the article never ends a phrase: "the value of
 * a?"), a word the article never precedes ("a by", "a is", "a squared") or another "a" ("Is a a
 * whole number?"); after "let" or "value of". Anywhere else ("a number", "$20 a week") the place
 * does not settle it, and the article it is read as stands only where no other "a" of the text is a
 * variable ({@link isAmbiguousA}).
 *
 * @param pieces The text's pieces.
 * @param at The place of the "a".
 * @returns Whether it is the variable.
 */
const isVariableA = (pieces: readonly Piece[], at: number): boolean => {
  const [before, after] = [pieces[at - 1], pieces[at + 1]];
  const next = lowerOf(after);
  const article = isRatioArticle(pieces, at);

  return (
    (isOf(before, BESIDE_VARIABLE) &&
      !(article && before?.kind === "ratio") &&
      !isGlossArticle(pieces, at)) ||
    (isOf(after, BESIDE_VARIABLE) && !(article && after?.kind === "ratio")) ||
    isMarkOrEnd(after) ||
    (AFTER_VARIABLE.has(next) && !(OPERATION_WORDS.has(next) && isWordAfter(pieces[at + 2]))) ||
    (after?.kind === "word" && after.text === "a") ||
    lowerOf(before) === "let" ||
    (lowerOf(before) === "of" && lowerOf(pieces[at - 2]) === "value")
  );
};

/**
 * Tell whether an "a" opening a parenthesis is the article of a noun phrase the parentheses set
 * apart, a gloss of the words before it ("kept a log (a dated record)", "the apiary (a bee farm)"):
 * an opening parenthesis written straight before it and a word after it that the article stands
 * before, of two letters or more ({@link isWordAfter}), none the article never precedes
 * ({@link NOT_AFTER_ARTICLE}) and none shaped as a plural ({@link isPluralShaped}). A variable
 * there is followed by a sign, a letter, a close or a word that only a variable precedes ("(a)",
 * "(a + b)", "(a b)", "(a is 3)"), so the place settles the article: a list's label "(a)" is
 * closed straight after its letter, and a phrase in parentheses opens with its own article as
 * the words of English do.
 *
 * @param pieces The text's pieces.
 * @param at The place of the "a".
 * @returns Whether it is.
 */
const isGlossArticle = (pieces: readonly Piece[], at: number): boolean => {
  const [before, after] = [pieces[at - 1], pieces[at + 1]];

  return (
    before?.kind === "group" &&
    before.mark === "(" &&
    isWordAfter(after) &&
    !NOT_AFTER_ARTICLE.has(lowerOf(after)) &&
    !isPluralShaped(pieces, at + 1)
  );
};

/**
 * Tell whether an "a" beside a ratio is its article: before it ("mixed in a 1:2:3 ratio") or
 * between it and a noun in the singular ("Is 2:3:5 a simplified ratio?"). A ratio's terms are
 * digits, and a variable beside one is written into it ("a:b"), never set apart from it ("a 1:2");
 * before a plural ("2:3 a cups") it is unsettled ({@link isUnsettledPluralA}).
 *
 * @param pieces The text's pieces.
 * @param at The place of the "a".
 * @returns Whether it is.
 */
const isRatioArticle = (pieces: readonly Piece[], at: number): boolean =>
  pieces[at + 1]?.kind === "ratio" ||
  (pieces[at - 1]?.kind === "ratio" && isWordAfter(pieces[at + 1]));

/**
 * A word in small letters, four or more, that ends in "s" as a plural or a verb does ("cups",
 * "liters", "doubles"), not as most words in the singular do: "-ss", "-us", "-is", "-as" or "-ics"
 * ("class", "radius", "famous", "basis", "canvas", "physics"). A shape only: words in the singular
 * and plurals set before a noun share it ("a thermos", "a hundreds chart").
 */
const PLURAL_WORD = regex("^[a-z]{3,}(?<![aisu]|ic)s$", "u");

/**
 * The marks a possessive's apostrophe is written with.
 */
const APOSTROPHES: ReadonlySet<string> = new Set(["’", "'"]);

/**
 * Tell whether a piece is shaped as a plural or a verb's "-s" form, which a variable stands before
 * ("If a cups are red") and the article too, before a word that only looks so ("a farmers market",
 * "a doubles fact", "a thermos", "Gracias a todos"): a word of {@link PLURAL_WORD}'s shape that may
 * follow a variable ({@link isWordAfter}), no possessive before its noun ("a girls' school").
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it is.
 */
const isPluralShaped = (pieces: readonly Piece[], at: number): boolean => {
  const [piece, after] = [pieces[at], pieces[at + 1]];

  return (
    piece?.kind === "word" &&
    isWordAfter(piece) &&
    PLURAL_WORD.test(piece.text) &&
    !(after?.kind === "pause" && APOSTROPHES.has(after.text))
  );
};

/**
 * Tell whether a piece shows a text's mathematics, a letter read as a letter or a ratio: a variable
 * ("𝑎"), a coefficient ("3m"), a ratio ("1:2"), a lone letter a voice names ("x", "B", but never
 * "I"), or an "a" the variable where it stands ({@link isVariableA}). A number or a sign alone
 * shows none ("Use a doubles fact to find 6 + 7.").
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it does.
 */
const showsLetter = (pieces: readonly Piece[], at: number): boolean => {
  const piece = pieces[at];

  return (
    piece?.kind === "variable" ||
    piece?.kind === "coefficient" ||
    piece?.kind === "ratio" ||
    (piece?.kind === "word" &&
      isLoneLetter(piece) &&
      (piece.text === "a" ? isVariableA(pieces, at) : !READ_AS_WRITTEN.has(piece.text)))
  );
};

/**
 * Tell whether a text holds an "a" before a word shaped as a plural ({@link isPluralShaped}) that
 * no place settles as the variable ({@link isVariableA}: "Let a cups be red."), where another piece
 * shows a letter or a ratio ({@link showsLetter}: "Mix paint in a 1:2 ratio; a cups are red."):
 * there the "a" may be the variable or the article, and is refused, neither guessed. In a text that
 * shows none it is the article ("a farmers market").
 *
 * @param pieces The text's pieces.
 * @returns Whether it does.
 */
const isUnsettledPluralA = (pieces: readonly Piece[]): boolean => {
  const shown = placesOf(pieces).filter((at) => showsLetter(pieces, at));

  return pieces.some(
    (piece, at) =>
      piece.kind === "word" &&
      piece.text === "a" &&
      isPluralShaped(pieces, at + 1) &&
      !isVariableA(pieces, at) &&
      shown.some((place) => place !== at),
  );
};

/**
 * Give the letters a text uses alone, as variables ("what is m?"): such a letter after a number is
 * the variable's coefficient ("3m" is "three M"), never a unit's abbreviation.
 *
 * @param pieces The text's pieces.
 * @returns The letters.
 */
const variablesOf = (pieces: readonly Piece[]): ReadonlySet<string> =>
  new Set(
    pieces.flatMap((piece): readonly string[] => {
      if (piece.kind === "variable") {
        return ["a"];
      }

      return piece.kind === "word" && isLoneLetter(piece) ? [piece.text] : [];
    }),
  );

/**
 * Tell whether a piece stands first in a unit's abbreviation in parentheses ("(cm²)").
 *
 * @param pieces The text's pieces, told.
 * @param at The piece's place.
 * @returns Whether it does.
 */
const isAbbreviated = (pieces: readonly Piece[], at: number): boolean => {
  const before = pieces[at - 1];

  return before?.kind === "group" && before.around === "abbreviation" && isOpening(before);
};

/**
 * Give a word as said: a lone letter by its name, written as its capital so a voice names it ("k"
 * is "K"), but the letters a voice reads right as written; any other word as written, its
 * non-breaking hyphens and opening single quotes written plainly.
 *
 * @param text The word.
 * @returns Its words.
 */
const wordOf = (text: string): string => {
  const plain = text.replaceAll("‘", "’").replaceAll("‑", "-");

  return LONE_LETTER.test(plain.toLowerCase()) && !READ_AS_WRITTEN.has(plain)
    ? plain.toUpperCase()
    : plain;
};

/**
 * Tell whether a run of capitals is made only of the letters a text names points with.
 *
 * @param named The letters.
 * @param run The run.
 * @returns Whether it is.
 */
const isNamed = (named: ReadonlySet<string>, run: string): boolean =>
  charactersOf(run).every((letter) => named.has(letter));

/**
 * Give the letters a text names points with: those of every run of capitals right after a figure's
 * word, an angle's or a triangle's sign, or another such run and "and" or a comma ("Triangles PQR
 * and STU"), or beside a sign ("PQ = PR"); a segment's; and capitals alone after a figure's word
 * ("Kite P Q R S"). A text that names points names them all, so any run of only these letters is a
 * name too ("the length of QS"), and a run with any other letter ("NOT") is a word. A figure
 * names its points without any sign: where `figured` is set, only a figure's word, an angle's or a
 * triangle's sign, a segment and the runs "and" or a comma joins to them count ("△ABC ∼ △DEF").
 *
 * @param pieces The text's pieces.
 * @param figured Whether only a figure's names count.
 * @returns The letters.
 */
const namedOf = (pieces: readonly Piece[], figured: boolean): ReadonlySet<string> => {
  const spelled = (at: number): boolean => {
    const piece = pieces[at];

    return (
      piece?.kind === "word" &&
      LONE_CAPITAL.test(piece.text) &&
      (FIGURES.has(lowerOf(pieces[at - 1])) || spelled(at - 1))
    );
  };
  const strict = (at: number): boolean => {
    const piece = pieces[at];
    if (piece?.kind !== "word" || !NAME.test(piece.text)) {
      return false;
    }

    const [before, after] = [pieces[at - 1], pieces[at + 1]];
    const lower = lowerOf(before);

    return (
      (!figured && (before?.kind === "sign" || after?.kind === "sign")) ||
      FIGURES.has(lower) ||
      (before?.kind === "symbol" && (before.text === "∠" || before.text === "△")) ||
      ((lower === "and" || (before?.kind === "mark" && before.mark === ",")) && strict(at - 2))
    );
  };

  return new Set(
    pieces.flatMap((piece, at): readonly string[] => {
      if (piece.kind === "segment") {
        return charactersOf(piece.text.slice(1));
      }

      return piece.kind === "word" && (strict(at) || spelled(at)) ? charactersOf(piece.text) : [];
    }),
  );
};

/**
 * Apply a table of one function per kind of piece to a piece, its own kind's function.
 *
 * @param table The table.
 * @param kind The piece's kind.
 * @param piece The piece.
 * @param context What the function reads beside the piece.
 * @returns The function's result.
 */
const byKind = <K extends Kind, C, R>(
  table: ByKind<C, R>,
  kind: K,
  piece: PieceOf<K>,
  context: C,
): R => table[kind](piece, context);

/**
 * Give the time a piece shows, as written.
 *
 * @param piece The time.
 * @returns Its text.
 */
const timeText = (piece: PieceOf<"time">): string =>
  `${piece.hour}:${`${piece.minute}`.padStart(2, "0")}`;

/**
 * Each piece as it is shown, which is what a refusal names.
 */
const TEXTS: Shown = {
  bar: () => "|",
  blank: () => "__",
  brace: (piece) => piece.text,
  caret: () => "^",
  coefficient: (piece) => `${piece.value}${piece.letters}`,
  decade: (piece) => piece.text,
  decimal: (piece) => piece.text,
  digits: (piece) => piece.text,
  dollars: (piece) => piece.text,
  exponent: (piece) => piece.text,
  file: (piece) => `${piece.stem}.${piece.extension}`,
  formula: (piece) => piece.formula.text,
  fraction: (piece) => `${piece.numerator}/${piece.denominator}`,
  function: (piece) => piece.text,
  group: (piece) => piece.mark,
  hyphen: () => "-",
  mark: (piece) => piece.mark,
  meridiem: (piece) => piece.text,
  number: (piece) => `${piece.value}`,
  optional: (piece) => piece.text,
  ordinal: (piece) => `${piece.value}${piece.suffix}`,
  pause: (piece) => piece.text,
  phone: (piece) => piece.text,
  phrase: (piece) => piece.text,
  prefix: () => "-",
  primed: (piece) => piece.text,
  rate: (piece) => piece.text,
  ratio: (piece) => piece.text,
  repeating: (piece) => piece.text,
  root: (piece) => piece.text,
  segment: (piece) => piece.text,
  sign: (piece) => piece.sign,
  slash: () => "/",
  subscript: (piece) => piece.text,
  suffix: () => "-",
  symbol: (piece) => piece.text,
  time: timeText,
  variable: () => "a",
  word: (piece) => piece.text,
};

/**
 * Give a piece of a kind as it is shown, by its kind's entry of {@link TEXTS}.
 *
 * @param kind The piece's kind.
 * @param piece The piece.
 * @returns Its text.
 */
const textByKind = <K extends Kind>(kind: K, piece: PieceOf<K>): string => TEXTS[kind](piece);

/**
 * Give a piece as it is shown, which is what a refusal names.
 *
 * @param piece The piece.
 * @returns Its text.
 */
const textOf = (piece: Piece): string => textByKind(piece.kind, piece);

/**
 * Tell whether a word is "am" or "pm" where neither is read: "pm" anywhere (after a number it is a
 * meridiem, never a word), and "am" in capitals or after a number, a time or "o'clock".
 *
 * @param text The word.
 * @param before The piece before it.
 * @returns Whether it is refused.
 */
const isMeridiemWord = (text: string, before: Piece | undefined): boolean => {
  const lower = text.toLowerCase();
  if (lower === "pm") {
    return true;
  }

  return (
    lower === "am" &&
    (text === "AM" ||
      before?.kind === "number" ||
      before?.kind === "time" ||
      lowerOf(before).replaceAll("’", "'") === "o'clock")
  );
};

/**
 * Tell whether a word is an abbreviation no unit reads where it stands: one of {@link UNREAD} but a
 * lone letter; a lone letter after a number or a decimal that is no unit ("5 s"); one of
 * {@link ABBREVIATED} after no number, or after a fraction; a unit in other letters after a number
 * ("6 Cm").
 *
 * @param text The word.
 * @param before The piece before it.
 * @returns Whether it is refused.
 */
const isUnreadAbbreviation = (text: string, before: Piece | undefined): boolean => {
  const lower = text.toLowerCase();
  const lone = LONE_LETTER.test(lower);
  const afterNumber = before?.kind === "number";

  return (
    (UNREAD.has(lower) && !lone) ||
    (lone && (afterNumber || before?.kind === "decimal") && !UNITS.has(text)) ||
    (ABBREVIATED.has(lower) && !lone && !afterNumber) ||
    (before?.kind === "fraction" && ABBREVIATED.has(lower)) ||
    (afterNumber && lower !== text && UNITS.has(lower))
  );
};

/**
 * Tell whether "in" stands after a year, where it is the preposition: after four digits a year's
 * shape holds ({@link isYearNumber}) that a month's name dates ({@link isMonthName}: "August 2021
 * in Columbus") or before a name, a capitalized word ("rain in 2021 in Ohio"). A year is no measure
 * of inches, and a measure in inches that a word follows describes a thing, never a name, so "in"
 * there opens a place's phrase.
 *
 * @param around The pieces around the "in".
 * @returns Whether it does.
 */
const isYearBeforeIn = (around: Around): boolean =>
  around.before?.kind === "number" &&
  isYearNumber(around.before.written, around.before.value) &&
  (isMonthName(around.beforeBefore) || isCapitalized(around.after));

/**
 * Tell whether "in" may be inches or the word. After a number, a decimal or a fraction it is inches
 * only where it ends its sentence or phrase ({@link unitOf}) or is squared or cubed ("4 in²"), and
 * the word only before a determiner or "all" ({@link IN_LEADS}: "Put 2 in the box.", "3 in all"), a
 * phrase no inches precede ({@link IN_PHRASES}: "0.75 in simplest form", "4 in order") or a number
 * ("the 4 in 4,512"), after a year ({@link isYearBeforeIn}: "August 2021 in Columbus"), or, after a
 * number grouped by commas, any word but a dimension
 * ({@link DIMENSIONS}: "47,615 in expanded form"); anywhere else there ("2 in tall", "4 in by 6
 * in") it may be either, and so it is before a mark the unit does not read. Elsewhere it may be
 * either only as a text's one word.
 *
 * @param text The word.
 * @param around The pieces around it.
 * @returns Whether it is refused.
 */
const isInchesOrWord = (text: string, around: Around): boolean => {
  if (text.toLowerCase() !== "in") {
    return false;
  }

  if (!isOf(around.before, MEASURED) || around.before?.kind === "blank") {
    return around.words === 1;
  }

  if (isYearBeforeIn(around)) {
    return false;
  }

  const grouped =
    around.before?.kind === "number" &&
    around.before.written.includes(",") &&
    around.after?.kind === "word" &&
    !DIMENSIONS.has(lowerOf(around.after));

  return (
    isMarkOrEnd(around.after) ||
    (around.after?.kind !== "exponent" &&
      !grouped &&
      !isOf(around.after, NUMERALS) &&
      !IN_LEADS.has(lowerOf(around.after)) &&
      !IN_PHRASES.has(lowerOf(around.after)) &&
      !IN_PHRASES.has(`${lowerOf(around.after)} ${lowerOf(around.afterAfter)}`))
  );
};

/**
 * Tell whether a word is a unit's abbreviation where it stands before a piece: any of
 * {@link READ_UNITS}, "in" only before an exponent or a group's close ("(in²)", "(in)"), where
 * it can be no word.
 *
 * @param text The word.
 * @param after The piece after it.
 * @returns Whether it is.
 */
const isAbbreviationThere = (text: string, after: Piece | undefined): boolean =>
  READ_UNITS.has(text) && (text !== "in" || after?.kind === "exponent" || isClosing(after));

/**
 * A letter alone or a run of capitals, either a name a dash between two of reads as a segment, a
 * range or a minus.
 */
const LETTER_OR_NAME = regex("^(?:[A-Za-z]|[A-Z]{2,})$", "u");

/**
 * A hyphen inside a word, plain or non-breaking.
 */
const WORD_HYPHEN = regex("[\\-‑]", "u");

/**
 * Tell whether a word joins two letters or names with a hyphen ("A-B", "PQ-RS"), which a voice may
 * read as a segment, a range or a minus.
 *
 * @param text The word.
 * @returns Whether it does.
 */
const isLettersHyphenated = (text: string): boolean => {
  const parts = text.split(WORD_HYPHEN);
  return parts.some(
    (part, at) => at > 0 && LETTER_OR_NAME.test(part) && LETTER_OR_NAME.test(parts[at - 1] ?? ""),
  );
};

/**
 * Tell whether a measure stands before a word it may describe ("a 3 kg box"): any word but one an
 * amount or a measure is said before, or a verb's form telling what was done with it
 * ({@link PARTICIPLES}: "6 cm cut in").
 *
 * @param after The piece after the measure.
 * @returns Whether it does.
 */
const isNounAfterMeasure = (after: Piece | undefined): boolean =>
  after?.kind === "word" &&
  !AFTER_AMOUNT.has(lowerOf(after)) &&
  !AFTER_MEASURE.has(lowerOf(after)) &&
  !PARTICIPLES.has(lowerOf(after));

/**
 * Tell whether a piece is a number or a decimal, which a measure's unit or a degree's sign follows.
 *
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isAmount = (piece: Piece | undefined): boolean =>
  piece?.kind === "number" || piece?.kind === "decimal";

/**
 * Give the place a measure ending at a piece starts: whole dollars at their own ("$50"); a unit
 * read where it stands ({@link unitOf}) or a degree's sign at the number or decimal before it ("12
 * cm", "90°").
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns The measure's first place, or none where no measure ends there.
 */
const measureStartOf = (pieces: readonly Piece[], at: number): number | undefined => {
  const [piece, before] = [pieces[at], pieces[at - 1]];
  if (piece?.kind === "dollars") {
    return piece.cents === undefined ? at : undefined;
  }

  const unit = piece?.kind === "word" && unitOf(piece, before, pieces[at + 1]) !== undefined;
  const degree = piece?.kind === "symbol" && piece.text === "°";

  return (unit || degree) && isAmount(before) ? at - 1 : undefined;
};

/**
 * Tell whether a word is one a quantity is said before, none of them a noun it could describe: an
 * amount's, a measure's or a degree's ({@link AFTER_AMOUNT}, {@link AFTER_MEASURE},
 * {@link AMOUNT_GOES_ON}, {@link DEGREES_BEFORE}: "$30 in", "20 cm long", "30° has"), "and" or
 * "or".
 *
 * @param word The word, in lower case.
 * @returns Whether it is.
 */
const isSaidBefore = (word: string): boolean =>
  [AFTER_AMOUNT, AFTER_MEASURE, AMOUNT_GOES_ON, DEGREES_BEFORE, JOINING].some((words) =>
    words.has(word),
  );

/**
 * Tell whether a word after a measure is a noun the measure describes, given the article before the
 * measure: a word in lower case but a verb's "-ing" and a word an amount, a measure or a degree is
 * said before ({@link AFTER_AMOUNT}, {@link AFTER_MEASURE}, {@link AMOUNT_GOES_ON},
 * {@link DEGREES_BEFORE}, "and" and "or"); after "the" ("the $20 we saved", "the $20 spent", "the 5
 * cm sides") neither a plural's or a verb's "-s", "-ed" or "-ly" nor a word that starts a clause
 * ({@link CLAUSE_STARTS}).
 *
 * @param piece The piece after the measure, or none.
 * @param article The article before the measure.
 * @returns Whether it is.
 */
const isDescribed = (piece: Piece | undefined, article: string): boolean => {
  const word = lowerOf(piece);
  const said = isSaidBefore(word);
  const clause =
    word.endsWith("s") ||
    word.endsWith("ed") ||
    word.endsWith("ly") ||
    CLAUSE_STARTS.has(word) ||
    PARTICIPLES.has(word);

  return (
    piece?.kind === "word" &&
    LOWER_START.test(piece.text) &&
    !word.endsWith("ing") &&
    !said &&
    (article !== "the" || !clause)
  );
};

/**
 * Tell whether a measure describes the noun after it, said in the singular ("a $40 bus pass" "a
 * forty dollar bus pass", "the 7 cm side" "the seven centimeter side", "a 90° turn"): whole
 * dollars, a unit read where it stands or a degree's sign ({@link measureStartOf}), measures of
 * units joined by "by" one ("a 6 m by 4 m tarp"), after "a", "an" or "the" and before a
 * noun ({@link isDescribed}).
 *
 * @param pieces The text's pieces.
 * @param at The measure's last place.
 * @returns Whether it does.
 */
const isAttributive = (pieces: readonly Piece[], at: number): boolean => {
  let start = measureStartOf(pieces, at);
  if (start === undefined) {
    return false;
  }

  const unit = pieces[at]?.kind === "word";
  const joined = (place: number): boolean =>
    unit && pieces[place]?.kind === "word" && measureStartOf(pieces, place) === place - 1;
  while (lowerOf(pieces[start - 1]) === "by" && joined(start - 2)) {
    start -= 3;
  }

  let end = at;
  while (lowerOf(pieces[end + 1]) === "by" && joined(end + 3)) {
    end += 3;
  }

  const article = lowerOf(pieces[start - 1]);

  return ARTICLES.has(article) && isDescribed(pieces[end + 1], article);
};

/**
 * Tell whether a unit after a number or a decimal ends its line's sentence, no mark written after
 * it: before a capitalized word no unit names that it may otherwise describe ("Tank A: 9 L Tank
 * B: 5 L", one given to a line run together), no article before the number, which would make
 * the measure the word's ("the 5 ft Wall").
 *
 * @param pieces The text's pieces.
 * @param at The unit's place.
 * @returns Whether it does.
 */
const isMeasureEnd = (pieces: readonly Piece[], at: number): boolean => {
  const [piece, before, next] = [pieces[at], pieces[at - 1], pieces[at + 1]];

  return (
    piece?.kind === "word" &&
    isAmount(before) &&
    unitOf(piece, before, next) !== undefined &&
    next?.kind === "word" &&
    TITLE_WORD.test(next.text) &&
    !isUnitName(next.text) &&
    isNounAfterMeasure(next) &&
    !ARTICLES.has(lowerOf(pieces[at - 2]))
  );
};

/**
 * Tell whether a degree's sign measures a turn, said "degree" before it: before a turn's noun
 * ({@link TURNS}: "180° rotational symmetry"), or a turn's direction and then its noun
 * ({@link DIRECTIONS}: "90° clockwise rotation").
 *
 * @param pieces The text's pieces.
 * @param at The sign's place.
 * @returns Whether it does.
 */
const isTurn = (pieces: readonly Piece[], at: number): boolean =>
  TURNS.has(lowerOf(pieces[at + 1])) ||
  (DIRECTIONS.has(lowerOf(pieces[at + 1])) && TURNS.has(lowerOf(pieces[at + 2])));

/**
 * Tell whether a piece may stand in a run of angles' measures: a number, a decimal, a degree's sign
 * or a dash ({@link MEASURE_DASHES}).
 *
 * @param piece The piece, or none.
 * @returns Whether it may.
 */
const isAngleRunPiece = (piece: Piece | undefined): boolean =>
  isAmount(piece) ||
  (piece?.kind === "symbol" && piece.text === "°") ||
  (piece?.kind === "sign" && MEASURE_DASHES.has(piece.sign));

/**
 * Tell whether a piece stands in a run of angles' measures joined by dashes before a triangle's
 * word ({@link TRIANGLES}: "a 40°-70°-70° triangle", "a 50 ° - 60 ° - 70 ° triangle"), two
 * measures or more, each a number or a decimal and a degree's sign: each sign there is said
 * "degree", one angle's measure, and each dash a pause.
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it does.
 */
const isInAngleRun = (pieces: readonly Piece[], at: number): boolean => {
  if (!isAngleRunPiece(pieces[at])) {
    return false;
  }

  let start = at;
  while (isAngleRunPiece(pieces[start - 1])) {
    start -= 1;
  }

  let end = at;
  while (isAngleRunPiece(pieces[end + 1])) {
    end += 1;
  }

  const run = pieces.slice(start, end + 1);
  const shaped = run.every((piece, place) => {
    switch (place % 3) {
      case 0: {
        return isAmount(piece);
      }
      case 1: {
        return piece.kind === "symbol";
      }
      default: {
        return piece.kind === "sign";
      }
    }
  });

  return (
    shaped && run.length >= 5 && run.length % 3 === 2 && TRIANGLES.has(lowerOf(pieces[end + 1]))
  );
};

/**
 * Tell whether a word is a word in capitals said as a word standing alone ({@link SHOUTED_WORDS}),
 * no digit written against it ("NO2", "3YES" are runs of capitals, refused).
 *
 * @param piece The word.
 * @returns Whether it is.
 */
const isShoutedWord = (piece: PieceOf<"word">): boolean =>
  SHOUTED_WORDS.has(piece.text) && !piece.flat && !piece.afterDigit;

/**
 * The pieces only a formula holds, beside which a run of capitals is the formula's, never prose: a
 * structure of mathematics ({@link MATHEMATICAL}: a sign, a blank, a power, a ratio), a segment's
 * bar, a point primed, the italic letter and a slash.
 */
const FORMULAIC: ReadonlySet<Kind> = new Set([
  ...MATHEMATICAL,
  "segment",
  "primed",
  "variable",
  "slash",
]);

/**
 * The symbols prose writes ("R&D", "Zentro®"); every other symbol is mathematics' ("∠", "π", "%").
 */
const PROSE_SYMBOLS: ReadonlySet<string> = new Set(["&", "©", "®", "™"]);

/**
 * Tell whether a piece holds a formula ({@link FORMULAIC}) or is a symbol of mathematics (any but
 * {@link PROSE_SYMBOLS}), or a colon set apart by spaces, a ratio's ("KM : MN").
 *
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isFormulaic = (piece: Piece | undefined): boolean =>
  isOf(piece, FORMULAIC) ||
  (piece?.kind === "symbol" && !PROSE_SYMBOLS.has(piece.text)) ||
  (piece?.kind === "mark" && piece.mark === ":" && piece.spaced && !piece.glued);

/**
 * Tell whether a piece beside a run of capitals puts it in a formula: a formula's piece
 * ({@link isFormulaic}), or a bracket with one beyond it ("(ABC)²", "f(AB)"), or a number or a
 * letter alone written against it ("2(AB)", "AB(x)"); a bracket only pauses words ("the
 * weekly growth (XYZ) scores").
 *
 * @param side The piece beside the run.
 * @param beyond The piece beyond it.
 * @returns Whether it does.
 */
const isFormulaSide = (side: Piece | undefined, beyond: Piece | undefined): boolean => {
  if (side?.kind !== "group") {
    return isFormulaic(side);
  }

  return (
    isFormulaic(beyond) ||
    (isOpening(side) && side.tight && (isOf(beyond, NUMERALS) || isLoneLetter(beyond)))
  );
};

/**
 * Give the capitals a text shows are points' names: those it names points with ({@link namedOf})
 * and those it writes alone ("Mark K and M", "If A = …"), but "A" and "I", which are the article
 * and the pronoun too, only where it writes another capital alone.
 *
 * @param around The pieces around a run of capitals.
 * @returns The capitals.
 */
const pointedOf = (around: Around): ReadonlySet<string> => {
  const capitals = [...around.alone].filter((letter) => LONE_CAPITAL.test(letter));
  const lettered = capitals.some((letter) => !READ_AS_WRITTEN.has(letter));

  return new Set([
    ...around.named,
    ...capitals.filter((letter) => lettered || !READ_AS_WRITTEN.has(letter)),
  ]);
};

/**
 * The facts of the document a text is read in, which every read of its texts shares
 * ({@link documentOf}).
 */
export interface ReadDocument {
  /**
   * The nouns that number ({@link NUMERAL_NOUNS}) a Roman numeral of two letters or more follows
   * somewhere in the document ({@link numberedOf}: "table" where it writes "Table II"): only after
   * one of them is a numeral of one letter ending its phrase a count ("Table I." beside "Table
   * II"); anywhere else it may be a label or a variable ("Unit X", "Level V", "Book I think"), and
   * is refused ({@link isUnnumberedLetter}).
   */
  readonly numbered: ReadonlySet<string>;
}

/**
 * Give the nouns of a document's pieces that number ({@link NUMERAL_NOUNS}), capitalized, that a
 * well-formed Roman numeral of two letters or more follows ({@link romanValueOf}: "Table II",
 * "Grade VI"), in small letters ({@link ReadDocument}).
 *
 * @param cuts The pieces of each text of the document ({@link cutOf}).
 * @returns The nouns.
 */
const numberedOf = (cuts: readonly (readonly Piece[])[]): ReadonlySet<string> =>
  new Set(
    cuts.flatMap((pieces) =>
      pieces.flatMap((piece, at): readonly string[] => {
        const next = pieces[at + 1];
        const noun = lowerOf(piece);

        return isCapitalized(piece) &&
          NUMERAL_NOUNS.has(noun) &&
          next?.kind === "word" &&
          next.text.length > 1 &&
          romanValueOf(next.text) !== undefined
          ? [noun]
          : [];
      }),
    ),
  );

/**
 * The facts of a document its texts are read in ({@link ReadDocument}), worked out once for all of
 * them from read's own pieces of each ({@link cutOf}).
 *
 * @param texts The texts of the document, as each is read.
 * @returns Its facts.
 */
export const documentOf = (texts: readonly string[]): ReadDocument => {
  const cuts = texts.map((text) => cutOf(plainOf(text), []));
  const pieces = cuts.filter((cut): cut is Piece[] => Array.isArray(cut));

  return { numbered: numberedOf(pieces) };
};

/**
 * Tell whether a word of {@link SHOUTED_WORDS} stands as a prose word, said in lower case
 * ({@link isShoutedWord}: "Pick TWO" "Pick two"): it is in no formula, no digit written against it
 * ("NO2", "3YES"), no formula's piece beside it on either side ({@link isFormulaSide}: "NO = 5",
 * "NO : MN", "∠NOT"), and some letter of it is none the text shows is a point's name
 * ({@link pointedOf}: "NO" beside "Mark N and O" is the points'). A run in the letters of the
 * numerals to C is read only where its place says it ({@link numeralOf}: "Act III").
 *
 * @param piece The run.
 * @param around The pieces around it.
 * @returns Whether it is.
 */
const isProseRun = (piece: PieceOf<"word">, around: Around): boolean => {
  const pointed = pointedOf(around);

  return (
    !piece.flat &&
    !piece.afterDigit &&
    !isFormulaSide(around.before, around.beforeBefore) &&
    !isFormulaSide(around.after, around.afterAfter) &&
    !charactersOf(piece.text).every((letter) => pointed.has(letter))
  );
};

/**
 * The abbreviations of a unit's power written before it, and their words ("30 sq yd" "thirty
 * square yards"); "cu" is none, a word main reads as written.
 */
const MODIFIERS: ReadonlyMap<string, string> = new Map([["sq", "square"]]);

/**
 * Give a unit's power written as a word before its abbreviation ({@link MODIFIERS}), where it
 * stands after a number, a decimal, a fraction or a blank and before a unit's abbreviation a power
 * can raise ("sq ft", "sq in"): its word and the unit's words, one and many. Anywhere else the
 * abbreviation has no reading.
 *
 * @param modifier The piece that may be the power's word.
 * @param before The piece before it.
 * @param after The piece after it.
 * @returns The power's word and the unit's words, or none.
 */
const modifiedOf = (
  modifier: Piece | undefined,
  before: Piece | undefined,
  after: Piece | undefined,
): readonly [string, readonly [string, string]] | undefined => {
  const power = modifier?.kind === "word" ? MODIFIERS.get(modifier.text) : undefined;
  const unit =
    after?.kind === "word" && MEASURES.has(after.text) ? WORD_UNITS.get(after.text) : undefined;

  return power === undefined || unit === undefined || !isOf(before, MEASURED)
    ? undefined
    : [power, unit];
};

/**
 * The kinds of piece a formula's chain of terms and signs holds ({@link chainsOf}): numbers,
 * letters, powers, indices, groups and signs; a mark or a word of two letters or more ends it.
 */
const CHAINED: ReadonlySet<Kind> = new Set([
  "sign",
  "number",
  "decimal",
  "coefficient",
  "exponent",
  "subscript",
  "group",
  "fraction",
  "function",
  "variable",
  "symbol",
]);

/**
 * The numbers a letter set apart after them may be a term's coefficient ({@link isFormulaTerm}): a
 * count or a decimal, never an amount or a fraction.
 */
const COUNTED: ReadonlySet<Kind> = new Set(["number", "decimal"]);

/**
 * Tell whether a piece goes on a formula's chain ({@link CHAINED}), a letter alone among them.
 *
 * @param piece The piece, or none.
 * @returns Whether it does.
 */
const isChained = (piece: Piece | undefined): boolean =>
  isOf(piece, CHAINED) || (piece?.kind === "word" && isLoneLetter(piece));

/**
 * A text's chains of terms and signs ({@link isChained}): each piece's chain, none for a piece no
 * chain holds, how many signs of a relation ({@link RELATIONS}) each chain holds, and whether it
 * holds an operation ({@link isOperation}); the letters the text uses alone ({@link
 * isLetterAlone}), no number before them, and the letters a counting number's coefficient writes
 * ("11q").
 */
interface Chains {
  readonly of: readonly (number | undefined)[];
  readonly relations: readonly number[];
  readonly operated: readonly boolean[];
  readonly alone: ReadonlySet<string>;
  readonly coefficients: ReadonlySet<string>;
}

/**
 * Each text's chains, found once for all its pieces, so a text of many terms is read in one pass.
 */
const CHAINS = new WeakMap<readonly Piece[], Chains>();

/**
 * Give a text's chains ({@link Chains}), found in one pass over its pieces and kept for that
 * pieces' array ({@link CHAINS}), so every later query of the same text costs no second pass.
 *
 * @param pieces The text's pieces.
 * @returns Its chains, the same each time for one array.
 */
export const chainsOf = (pieces: readonly Piece[]): Chains => {
  const known = CHAINS.get(pieces);
  if (known !== undefined) {
    return known;
  }

  const of: (number | undefined)[] = [];
  const relations: number[] = [];
  const operated: boolean[] = [];
  const alone = new Set<string>();
  const coefficients = new Set<string>();
  for (const [at, piece] of pieces.entries()) {
    if (isLetterAlone(piece) && !isOf(pieces[at - 1], NUMERALS)) {
      alone.add(lowerOf(piece));
    }

    if (piece.kind === "coefficient") {
      coefficients.add(piece.letters);
    }

    if (!isChained(piece)) {
      of.push(undefined);
      continue;
    }

    if (!isChained(pieces[at - 1])) {
      relations.push(0);
      operated.push(false);
    }

    const chain = relations.length - 1;
    of.push(chain);
    if (isRelation(piece)) {
      relations[chain] = (relations[chain] ?? 0) + 1;
    }

    if (isOperation(piece)) {
      operated[chain] = true;
    }
  }

  const found = { alone, coefficients, of, operated, relations };
  CHAINS.set(pieces, found);
  return found;
};

/**
 * Tell whether a piece on a chain shows it a formula's operation, beside its relation: a sign of an
 * operation ({@link OPERATIONS}), a group, a coefficient or a letter alone, no digit against it
 * ({@link isLetterAlone}). A chain of a decimal's term, a relation and a number alone ("2.97z =
 * 297%") may write "times" with the letter, and shows none.
 *
 * @param piece The piece.
 * @returns Whether it does.
 */
const isOperation = (piece: Piece): boolean =>
  (piece.kind === "sign" && OPERATIONS.has(piece.sign)) ||
  piece.kind === "group" ||
  piece.kind === "coefficient" ||
  isLetterAlone(piece);

/**
 * Tell whether the chain a piece stands on holds an operation ({@link isOperation}).
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it does.
 */
const isChainOperated = (pieces: readonly Piece[], at: number): boolean => {
  const { of, operated } = chainsOf(pieces);
  const chain = of[at];
  return chain !== undefined && operated[chain] === true;
};

/**
 * Count the signs of a relation ({@link RELATIONS}) on the chains of terms and signs a piece stands
 * on or between ({@link chainsOf}): its own, or the two it parts.
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Their count.
 */
const relationsAround = (pieces: readonly Piece[], at: number): number => {
  const { of, relations } = chainsOf(pieces);
  const chains = new Set([of[at - 1], of[at], of[at + 1]]);
  return [...chains].reduce<number>(
    (sum, chain) => sum + (chain === undefined ? 0 : (relations[chain] ?? 0)),
    0,
  );
};

/**
 * Tell whether a piece stands on a term's side as one formula's operand: a sign of an operation or
 * a relation ({@link OPERATORS}), the group a term opens or closes on that side, a mark or the
 * text's edge.
 *
 * @param piece The piece, or none for the text's edge.
 * @param side The term's side it stands on.
 * @returns Whether it does.
 */
const isTermEdge = (piece: Piece | undefined, side: "before" | "after"): boolean =>
  isMarkOrEnd(piece) ||
  (piece?.kind === "sign" && OPERATORS.has(piece.sign)) ||
  (side === "before" ? isOpening(piece) : isClosing(piece));

/**
 * Tell whether a letter after a number that no coefficient's piece holds is a term of a formula
 * with one relation ({@link relationsAround}): written straight after a decimal or a number grouped
 * by commas ("j ≤ 6.83k", "z > 4,096j − 11", "9(0.386j) > 17", "k ≥ 2.97q³"), or set apart after
 * one before a sign of an operation or a group's close where the text writes the letter a variable
 * too, alone or after a count ("12q − 5 > 0.386 q − 1"; a unit's symbol is written set apart, and
 * "7 j − 2 j > 4 j" is refused); the number's other side and the letter's (its power aside) a sign,
 * a group's edge, a mark or the text's edge ({@link isTermEdge}), and the chain holding an
 * operation ({@link isChainOperated}). Two relations on one chain may be two rows a lost line break
 * ran together, or a chain no rule here reads ("0.386j − 1 > k ≥ 13"), the letter in a phrase
 * holding no relation ("0.386j", "Round 6.83k.", "6 t plus crates") may be an amount's unit, and
 * one beside a relation and a number alone "times" ("2.97z = 297%"); none is a formula's term. A
 * unit read where the letter stands keeps its unit ("6.83m − 1 ≥ 6").
 *
 * @param piece The letter.
 * @param around The pieces around it.
 * @returns Whether it is.
 */
const isFormulaTerm = (piece: PieceOf<"word">, around: Around): boolean => {
  const { after, afterAfter, at, before, pieces } = around;
  const glued =
    piece.afterDigit &&
    (before?.kind === "decimal" || (before?.kind === "number" && before.written.includes(",")));
  const end = after?.kind === "exponent" ? afterAfter : after;
  const { alone, coefficients } = chainsOf(pieces);
  const apart =
    !piece.afterDigit &&
    isOf(before, COUNTED) &&
    ((after?.kind === "sign" && OPERATIONS.has(after.sign)) || isClosing(after)) &&
    (alone.has(piece.text) || coefficients.has(piece.text));

  return (
    (glued || apart) &&
    isTermEdge(pieces[at - 2], "before") &&
    isTermEdge(glued ? end : after, "after") &&
    relationsAround(pieces, at) === 1 &&
    isChainOperated(pieces, at)
  );
};

/**
 * Tell whether a letter alone after a number no coefficient's piece holds is a variable the number
 * multiplies, no unit read where it stands: written straight after a decimal ("4.7k + 2, where k
 * is"), where the text also uses the letter alone in lower case, so it names a variable there, or
 * in a power after a caret ("e^(0.05t)", where no unit stands); or as a formula's term
 * ({@link isFormulaTerm}). Anywhere else ("0.35w" alone, "3.2V", "9 x 7", "6 t plus crates") it may
 * be a unit, an amount's or "by", and is refused; the letters a voice reads as written ("a") aside.
 *
 * @param piece The word.
 * @param around The pieces around it.
 * @returns Whether it is.
 */
const isDecimalVariable = (piece: PieceOf<"word">, around: Around): boolean =>
  LONE_LETTER.test(piece.text) &&
  !READ_AS_WRITTEN.has(piece.text) &&
  unitOf(piece, around.before, around.after) === undefined &&
  ((piece.afterDigit &&
    around.before?.kind === "decimal" &&
    (around.alone.has(piece.text) || around.powered)) ||
    isFormulaTerm(piece, around));

/**
 * The words that open a clause or a question and are never followed by a Roman numeral, after
 * which "I" opening its sentence is the pronoun ("Once I", "Can I", "Today I"): conjunctions
 * (When, After, But, So, If, Because, Before, While, Once, And, Since, Until, Although), the
 * determiners and pronouns a clause opens with (That, This, What, Why, How, Where, Who), the
 * modals and auxiliaries a question opens with (Can, Could, Should, Would, Will, May, Might, Must,
 * Do, Did, Does, Am, Was), and the adverbs and interjections a sentence opens with (Then, Now, Yes,
 * No, Oh, Well, Maybe, Today, Soon, Later, Suddenly, Finally). The list is closed; after any other
 * capitalized word ("Part", "Volume", "Chapter", "Henry") "I" is refused.
 */
const CLAUSE_OPENERS: ReadonlySet<string> = new Set([
  "When",
  "After",
  "But",
  "Then",
  "So",
  "If",
  "Because",
  "Before",
  "While",
  "Once",
  "And",
  "Since",
  "Until",
  "Although",
  "That",
  "This",
  "Can",
  "Could",
  "Should",
  "Would",
  "Will",
  "May",
  "Might",
  "Must",
  "Do",
  "Did",
  "Does",
  "Am",
  "Was",
  "What",
  "Why",
  "How",
  "Where",
  "Who",
  "Now",
  "Yes",
  "No",
  "Oh",
  "Well",
  "Maybe",
  "Today",
  "Soon",
  "Later",
  "Suddenly",
  "Finally",
]);

/**
 * The verbs the pronoun "I" is never the subject of, which a letter naming a point or a variable
 * is ("When I is the midpoint", "If I has"): after them "I" is refused.
 */
const NOT_AFTER_I: ReadonlySet<string> = new Set(["is", "has", "does", "equals", "represents"]);

/**
 * Tell whether an "I" after a capitalized word is the pronoun, no Roman numeral: the word is one
 * that only opens a clause ({@link CLAUSE_OPENERS}: "Once I swam"), standing first in its sentence
 * (after the text's start, a sentence's end, a colon, a quotation mark or a paragraph's number) or
 * first in its line, as a verse line opens ("late,\nAnd I hid"),
 * and a word in lower case follows that the pronoun can be the subject of ({@link NOT_AFTER_I});
 * or the "I" is a point's name after another named alone
 * ("Triangle G I K"). After any other capitalized word ("Volume I", "Chapter I tells", "Table I
 * shows") it may be a Roman numeral, and is refused.
 *
 * @param around The pieces around the "I".
 * @returns Whether it is.
 */
const isPronounI = (around: Around): boolean => {
  const { after, before, beforeBefore } = around;
  const opens =
    beforeBefore === undefined ||
    beforeBefore.kind === "number" ||
    beforeBefore.kind === "pause" ||
    (beforeBefore.kind === "mark" &&
      (SENTENCE_ENDS.has(beforeBefore.mark) || beforeBefore.mark === ":")) ||
    (before?.kind === "word" && before.line);
  const clause =
    opens &&
    before?.kind === "word" &&
    CLAUSE_OPENERS.has(before.text) &&
    after?.kind === "word" &&
    !CAPITAL.test(after.text) &&
    !NOT_AFTER_I.has(after.text);
  const named = before?.kind === "word" && LONE_CAPITAL.test(before.text) && around.named.has("I");

  return clause || named;
};

/**
 * Tell whether an ellipsis stands where it is a pause said as nothing: at the text's end, or right
 * after a word before a sentence's end ("Choose…", "Then…?"); anywhere else ("1, 2, …, 10", "1 + …
 *
 * - 10", "1…5") it stands for terms a voice would have to guess.
 *
 * @param before The piece before it.
 * @param after The piece after it.
 * @returns Whether it does.
 */
const isTrailingEllipsis = (before: Piece | undefined, after: Piece | undefined): boolean =>
  after === undefined ||
  (before?.kind === "word" && after.kind === "mark" && SENTENCE_ENDS.has(after.mark));

/**
 * Tell whether a numeral with "s" written straight against it is a decade: a four-digit year's
 * tens from 1100 to 2090 ("1990s"), or two digits of tens after an apostrophe ("'80s"). Any other
 * ("4s", "10s", "1995s") may be a plural, the variable s or seconds.
 *
 * @param piece The numeral.
 * @param before The piece before it.
 * @returns Whether it is.
 */
const isDecade = (piece: PieceOf<"decade">, before: Piece | undefined): boolean => {
  const digits = piece.text.length - 1;
  if (piece.year % 10 !== 0) {
    return false;
  }

  if (digits === 4) {
    return piece.year >= 1100 && piece.year < 2100;
  }

  return (
    digits === 2 && piece.year >= 10 && before?.kind === "pause" && FEET_AND_INCHES.has(before.text)
  );
};

/**
 * The signs a lone entry of is refused ({@link isLoneEntry}): the minus signs and the en dash,
 * which alone a voice would say "negative" for or drop; any other sign alone is its name, as
 * written ("+" "plus").
 */
const LONE_MINUS: ReadonlySet<string> = new Set(["−", "-", "–"]);

/**
 * The marks that part the entries of a list: a comma, a semicolon.
 */
const ENTRY_MARKS: ReadonlySet<string> = new Set([",", ";"]);

/**
 * Tell whether a sign stands as an entry of its own: between the text's start, a separator
 * ({@link ENTRY_MARKS}) or an opening group before it and the text's end, a separator or a closing
 * group after it ("+, -, x, ÷", "+; -", "( - )", "[+, -]", "-"), an operation's name a voice would
 * guess.
 *
 * @param before The piece before the sign.
 * @param after The piece after it.
 * @returns Whether it does.
 */
const isLoneEntry = (before: Piece | undefined, after: Piece | undefined): boolean =>
  (before === undefined ||
    (before.kind === "mark" && ENTRY_MARKS.has(before.mark)) ||
    isOpening(before)) &&
  (after === undefined ||
    (after.kind === "mark" && ENTRY_MARKS.has(after.mark)) ||
    isClosing(after));

/**
 * The zero-width space, which parts two words as a pause does ("owl\u200blamp" "Owl lamp").
 */
const ZERO_WIDTH_SPACE = "\u200b";

/**
 * A Latin letter with a diacritic, which a word may hold: beside a zero-width space the word may be
 * one written across it ("crè\u200bme"), never told apart, and is refused.
 */
const DIACRITIC = regex("[À-ÖØ-öø-ÿĀ-ſ]", "u");

/**
 * What parts a telephone number's groups: a hyphen, a parenthesis, a space.
 */
const PHONE_BREAK = regex("[\\-() ]+", "u");

/**
 * An area code North America keeps for a service, no place: one whose last two digits are zeros
 * ("500", "900"), but the toll-free 800, which a telephone number reads ({@link TOLL_FREE}); any
 * other such code makes a shape a look-alike ("500-200-1000"), refused.
 */
const SPECIAL_CODE = regex("^[2-79]00$", "u");

/**
 * A code of a service dialled alone ("411", "911"), which no area code or exchange is: refused.
 */
const N11 = regex("^[2-9]11$", "u");

/**
 * The toll-free area code said as its hundreds ("eight hundred"); every other group digit by
 * digit ("eight eight eight").
 */
const TOLL_FREE = "800";

/**
 * Give a telephone number's groups of digits, the leading "1" among them where it is written.
 *
 * @param piece The telephone number.
 * @returns Its groups.
 */
const groupsOf = (piece: PieceOf<"phone">): readonly string[] =>
  piece.text.split(PHONE_BREAK).filter((group) => group !== "");

/**
 * Tell whether a telephone number stands in a sentence that holds an equation's or an
 * operation's sign ("x = 555-310-4477", "555-310-4477 + 1"), or no word that cues a telephone
 * ({@link PHONE_CUES}), where its shape may be arithmetic: refused.
 *
 * @param pieces The text's pieces.
 * @param at The number's place.
 * @returns Whether it does.
 */
const isPhoneInArithmetic = (pieces: readonly Piece[], at: number): boolean =>
  pieces[at]?.kind === "phone" &&
  sentencesOf(pieces).some(
    (sentence) =>
      sentence.includes(at) &&
      (sentence.some((each) => {
        const piece = pieces[each];
        return piece?.kind === "sign" && OPERATORS.has(piece.sign);
      }) ||
        sentence.some((each) => EXTENSIONS.has(lowerOf(pieces[each]))) ||
        !sentence.some((each) => PHONE_CUES.has(lowerOf(pieces[each])))),
  );

/**
 * The words that, right after a telephone's shape, make it an amount or an operand ("212-555-0147
 * minus 1", "… dollars") or begin an extension ("… ext. 4"): refused.
 */
const PHONE_STOPS: ReadonlySet<string> = new Set([
  "minus",
  "plus",
  "times",
  "divided",
  "over",
  "less",
  "more",
  "dollars",
  "dollar",
  "cents",
  "cent",
  "units",
  "percent",
  "ext",
  "extension",
]);

/**
 * The words of a telephone's extension ("Call 555-310-4477, ext. 12"), whose number a stop ends
 * the sentence before: a sentence holding one is refused.
 */
const EXTENSIONS: ReadonlySet<string> = new Set(["ext", "extension"]);

/**
 * The words that say a number is a telephone's ("Call 555-310-4477", "the hotline"): a sentence
 * that holds none ("Compute 723-456-7890.", "… minus 1") may hold a chain of subtractions, and its
 * number is refused.
 */
const PHONE_CUES: ReadonlySet<string> = new Set([
  "call",
  "calls",
  "called",
  "calling",
  "phone",
  "phones",
  "telephone",
  "hotline",
  "fax",
  "dial",
  "dialing",
  "contact",
]);

/**
 * Tell whether a tilde stands where it is no relation {@link tildeAt} reads: refused.
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @param named The letters the text names points with.
 * @returns Whether it does.
 */
const isLoneTilde = (pieces: readonly Piece[], at: number, named: ReadonlySet<string>): boolean => {
  const piece = pieces[at];

  return (
    piece?.kind === "sign" && TILDES.has(piece.sign) && tildeAt(pieces, at, named) === undefined
  );
};

/**
 * Tell whether a credit holds anything but four-digit years, their separators and words: a dash
 * or "and" inside it ({@link isInCredit}) followed by anything but a year of four digits ("©
 * 1968–2", "© 1968–19", "© 1968–2000s"), a comma or a semicolon followed by a numeral that is none
 * ("© 1968, 70"), a year followed by a numeral or an ordinal ("© 1968 3", "© 1968 2nd"), a year
 * after the sign but outside its credit ({@link isUndatedInCredit}: "© 1968 renewed 1996"), or a
 * year or a separator followed
 * by a group or a revision ("© 1968 (rev. 1970)", "© 1968, rev. 1970"), whose second year the year
 * rule does not reach: refused.
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it is.
 */
const isCreditDashCut = (pieces: readonly Piece[], at: number): boolean => {
  const [piece, next] = [pieces[at], pieces[at + 1]];
  const separator =
    (piece?.kind === "sign" && DASHES.has(piece.sign)) ||
    (piece?.kind === "pause" && DASHES.has(piece.text)) ||
    (piece?.kind === "mark" && CREDIT_MARKS.has(piece.mark)) ||
    lowerOf(piece) === "and";
  const year = next?.kind === "number" && next.written.length === 4 && isDated(pieces, at + 1);
  const numeral = isOf(next, NUMERALS) || next?.kind === "decade" || next?.kind === "ordinal";
  const revised =
    (isDated(pieces, at) || (separator && isInCredit(pieces, at))) &&
    (isOpening(next) || lowerOf(next) === "rev");

  return (
    (separator && isInCredit(pieces, at) && (piece?.kind !== "mark" || numeral) && !year) ||
    revised ||
    (isDated(pieces, at) && numeral) ||
    isUndatedInCredit(pieces, at)
  );
};

/**
 * Tell whether a year, an ordinal or a word starting with a digit stands anywhere after a
 * copyright's sign but outside its credit ("© 1968 renewed 1996", "© 2017 Acme 2nd Edition", "©
 * 2017 3M Company", "© 2017 Acme, Inc., and 2018"), or any other number in the sign's sentence
 * ("© 2017 Area 51 Productions", "© 2017 Studio 54"): a voice would say one year by its hundreds
 * and the other as a number, or end a sentence inside a name, and it is refused. A stop after the
 * sign may close a name's abbreviation as well as a sentence ("© 2017 Acme Corp. 2018 edition"),
 * so no stop ends the reach of a year, an ordinal or a glued word; a number other than these
 * reaches only to the sentence's end ("© 2017 Acme. 3 apples are red." reads).
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it does.
 */
const isUndatedInCredit = (pieces: readonly Piece[], at: number): boolean => {
  const piece = pieces[at];
  const year =
    piece?.kind === "number" &&
    piece.written.length === 4 &&
    piece.value >= 1100 &&
    piece.value < 2100 &&
    !isDated(pieces, at);
  const glued = piece?.kind === "coefficient" || (piece?.kind === "word" && piece.afterDigit);
  if (piece?.kind === "number" && !year && !isDated(pieces, at)) {
    return sentencesOf(pieces).some(
      (sentence) =>
        sentence.includes(at) &&
        sentence.some((each) => {
          const earlier = pieces[each];
          return each < at && earlier?.kind === "symbol" && YEAR_SIGNS.has(earlier.text);
        }),
    );
  }

  if (!year && piece?.kind !== "ordinal" && !glued) {
    return false;
  }

  return pieces
    .slice(0, at)
    .some((earlier) => earlier.kind === "symbol" && YEAR_SIGNS.has(earlier.text));
};

/**
 * Tell whether a slash alone stands as a fraction's bar between a blank and a blank or a number
 * ("□ / □", "9 / □", "□ / 4"), whether an inline choice or a text entry gives the blank's term:
 * fraction notation, its numerator over its denominator, "over". Anywhere else ("4 / 2", "x / y",
 * "he / she") a slash alone may be a division, a ratio or "or", and is refused.
 *
 * @param before The piece before the slash.
 * @param after The piece after it.
 * @returns Whether it does.
 */
const isFractionSlash = (before: Piece | undefined, after: Piece | undefined): boolean =>
  (before?.kind === "blank" && (after?.kind === "blank" || after?.kind === "number")) ||
  (after?.kind === "blank" && before?.kind === "number");

/**
 * Tell whether a fraction's slash follows a blank's options, an inline choice's said form ("__,
 * 13, 4, 9 / __"): the blank, then each option after a comma, right before the slash. There the
 * slash is set off by commas ("…, nine, over, blank"), so "over" names the fraction's bar, not the
 * last option's denominator; where nothing intervenes ("__ / __", "3 / __") it is "over" alone.
 *
 * @param pieces The text's pieces.
 * @param at The slash's place.
 * @returns Whether it does.
 */
const isAfterOptions = (pieces: readonly Piece[], at: number): boolean => {
  const step = (from: number): boolean => {
    const [option, comma] = [pieces[from], pieces[from - 1]];
    if (!isOf(option, OPTIONS) || comma?.kind !== "mark" || comma.mark !== ",") {
      return false;
    }

    return pieces[from - 2]?.kind === "blank" || step(from - 2);
  };

  return step(at - 1);
};

/**
 * The pieces an inline choice's option may be in its said form: a number in any form or a word.
 */
const OPTIONS: ReadonlySet<Kind> = new Set(["number", "decimal", "digits", "fraction", "word"]);

/**
 * The signs of similarity and approximation: the tilde operator, and the tilde set apart by spaces.
 */
const TILDES: ReadonlySet<string> = new Set(["∼", "~"]);

/**
 * The words a relation's sentence may open with ({@link tildeAt}): each opens a clause whose one
 * verb the relation's is ("If x ∼ 3, …" is no such clause, its comma being no end the grammar
 * allows). "that" may follow one or stand alone ("Prove that △ABC ∼ △DEF"). The list is closed.
 */
const RELATION_OPENERS: ReadonlySet<string> = new Set([
  "since",
  "because",
  "when",
  "where",
  "then",
  "so",
  "if",
  "prove",
  "show",
  "given",
]);

/**
 * The words a relation's clause may hand its sentence on with, a comma before or not ("x ∼ 3, so
 * y ∼ 6", "x ∼ 3 then y ∼ 6"): each opens a clause of its own.
 */
const RELATION_RESTS: ReadonlySet<string> = new Set(["so", "then"]);

/**
 * Give how many pieces an approximation's unit spans where it starts, after its number: one for a
 * unit's word ("cm"), a percent's sign or a rate ("m/s"), none where no unit starts there. The
 * approximation's close and the "and" that joins a second one ("x ∼ 3 cm and y ∼ 4 cm") both
 * measure the unit with it, so the two mirror each other.
 *
 * @param pieces The text's pieces.
 * @param from The place after the number.
 * @returns The unit's length.
 */
const unitLengthAt = (pieces: readonly Piece[], from: number): number => {
  const piece = pieces[from];
  const unit =
    (piece?.kind === "word" && namesUnit(piece.text)) ||
    (piece?.kind === "symbol" && piece.text === "%") ||
    (piece?.kind === "rate" && rateUnitsOf(piece) !== undefined);

  return unit ? 1 : 0;
};

/**
 * A relation a tilde says: the tilde's place, its words, and the place after its last term.
 */
interface Relation {
  readonly tilde: number;
  readonly words: string;
  readonly end: number;
}

/**
 * The fewest and the most points a figure's name holds where they stand apart, one capital or one
 * blank each ("△F G H", "△ __ __ __"): a segment's two to a polygon's four, as the items name
 * them; one alone is an angle's or a point's name, never a figure's. A segment is named by two
 * points and every figure the items relate by similarity by at most four (a quadrilateral); a
 * longer run is a list of letters, refused.
 */
const POINTS_APART: readonly [number, number] = [2, 4];

/**
 * How many points name a triangle.
 */
const TRIANGLE_POINTS = 3;

/**
 * Give a figure's points' names where they start, and how many there are: one name of its own
 * ({@link relationAt}'s, "△FGH", its letters counted), or a run of capitals alone, each a point,
 * or of blanks, each a point to name ("△F G H ∼ △S T U", "△F G H ∼ △ __ __ __"), within
 * {@link POINTS_APART}; none else.
 *
 * @param pieces The text's pieces.
 * @param from The place the name starts at.
 * @param isName Whether a piece is one name of its own.
 * @returns The points' count and the place after them, or none.
 */
const pointsAt = (
  pieces: readonly Piece[],
  from: number,
  isName: (piece: Piece | undefined) => boolean,
): { readonly count: number; readonly end: number } | undefined => {
  const piece = pieces[from];
  if (piece !== undefined && isName(piece)) {
    return { count: textOf(piece).length, end: from + 1 };
  }

  const isPoint = (each: Piece | undefined): boolean =>
    each?.kind === "blank" || (each?.kind === "word" && CAPITAL_ALONE.test(each.text));
  let end = from;
  while (isPoint(pieces[end])) {
    end += 1;
  }
  const count = end - from;
  const [fewest, most] = POINTS_APART;

  return count >= fewest && count <= most ? { count, end } : undefined;
};

/**
 * Tell whether a figure's word is a plural ("triangles", never "rhombus"): one of {@link FIGURES}
 * whose form without its last "s" or "es" is one too.
 *
 * @param word The word, in small letters.
 * @returns Whether it is.
 */
const isPluralFigure = (word: string): boolean =>
  [word.replace(PLURAL_END, ""), word.replace(PLURAL_S, "")].some(
    (stem) => stem !== word && FIGURES.has(stem),
  );

/**
 * A plural's ending: "es" ("rhombuses"), or "s" alone ({@link PLURAL_S}: "triangles").
 */
const PLURAL_END = regex("es$", "u");

/**
 * A plural's last "s".
 */
const PLURAL_S = regex("s$", "u");

/**
 * Give the relation that starts at a place, or none: a figure's sign or noun in the singular (a
 * plural's "is similar to" would disagree: "triangles ABC ∼ triangles DEF" is refused) and its
 * points' names on each side of a tilde, the same number of points on each side (similarity); or a
 * letter alone (but a, A and I) or pi, a tilde, and a number, a unit, a rate or "%" after it or not
 * (approximation).
 *
 * @param pieces The text's pieces.
 * @param from The place.
 * @param named The letters the text names points with.
 * @returns The relation, or none.
 */
const relationAt = (
  pieces: readonly Piece[],
  from: number,
  named: ReadonlySet<string>,
): Relation | undefined => {
  const isTilde = (piece: Piece | undefined): boolean =>
    piece?.kind === "sign" && TILDES.has(piece.sign);
  const isName = (piece: Piece | undefined): boolean =>
    piece?.kind === "primed" ||
    (piece?.kind === "word" && NAME.test(piece.text) && isNamed(named, piece.text));
  const isFigure = (piece: Piece | undefined): boolean =>
    (piece?.kind === "symbol" && piece.text === "△") ||
    (FIGURES.has(lowerOf(piece)) && !isPluralFigure(lowerOf(piece)));
  const [first, second, third] = pieces.slice(from, from + 3);
  const fits = (
    figure: Piece | undefined,
    at: number,
    points: { readonly count: number; readonly end: number },
  ): boolean =>
    points.end === at + 1 ||
    !((figure?.kind === "symbol" && figure.text === "△") || TRIANGLES.has(lowerOf(figure))) ||
    points.count === TRIANGLE_POINTS;
  const left = isFigure(first) ? pointsAt(pieces, from + 1, isName) : undefined;
  if (
    left !== undefined &&
    fits(first, from + 1, left) &&
    isTilde(pieces[left.end]) &&
    isFigure(pieces[left.end + 1])
  ) {
    const right = pointsAt(pieces, left.end + 2, isName);
    if (
      right !== undefined &&
      right.count === left.count &&
      fits(pieces[left.end + 1], left.end + 2, right)
    ) {
      return { end: right.end, tilde: left.end, words: "is similar to" };
    }
  }

  const constant =
    (first?.kind === "word" && isLoneLetter(first) && !READ_AS_WRITTEN.has(first.text)) ||
    first?.kind === "variable" ||
    (first?.kind === "symbol" && first.text === "π");
  const value = third?.kind === "number" || third?.kind === "decimal";

  return constant && isTilde(second) && value
    ? { end: from + 3 + unitLengthAt(pieces, from + 3), tilde: from + 1, words: "is approximately" }
    : undefined;
};

/**
 * Give the relations of the clause that starts at a place, by the grammar {@link tildeAt} states,
 * or none where it does not hold.
 *
 * @param pieces The text's pieces.
 * @param from The clause's start.
 * @param named The letters the text names points with.
 * @returns The relations, or none.
 */
const clauseAt = (
  pieces: readonly Piece[],
  from: number,
  named: ReadonlySet<string>,
): readonly Relation[] => {
  const opener = RELATION_OPENERS.has(lowerOf(pieces[from])) ? from + 1 : from;
  const start = lowerOf(pieces[opener]) === "that" ? opener + 1 : opener;
  const relations: Relation[] = [];
  let at = start;
  for (;;) {
    const relation = relationAt(pieces, at, named);
    if (relation === undefined) {
      return [];
    }
    relations.push(relation);
    at = relation.end;
    if (lowerOf(pieces[at]) !== "and") {
      break;
    }
    at += 1;
  }

  const piece = pieces[at];
  if (piece === undefined || (piece.kind === "mark" && SENTENCE_ENDS.has(piece.mark))) {
    return relations;
  }
  const rest = piece.kind === "mark" && piece.mark === "," ? at + 1 : at;
  if (
    rest > at &&
    lowerOf(pieces[rest]) === "with" &&
    relations.every((relation) => relation.words === "is similar to") &&
    !pieces.slice(rest).some((each) => each.kind === "sign" && TILDES.has(each.sign))
  ) {
    return relations;
  }

  return RELATION_RESTS.has(lowerOf(pieces[rest]))
    ? [...relations, ...clauseAt(pieces, rest, named)]
    : [];
};

/**
 * Give the words of a tilde as a relation, or none where it is no relation. A tilde is read only
 * where its sentence (from the text's start or a sentence's end mark to the next one or the
 * text's end) is exactly, by one grammar:
 *
 *     sentence := opener? "that"? relation ("and" relation)* (end | ","? ("so" | "then") rest)
 *     relation := figure name "∼" figure name           (similarity: "is similar to")
 *               | constant "∼" value unit?               (approximation: "is approximately")
 *
 * - `opener` is one of {@link RELATION_OPENERS}; `end` is a sentence's end mark or the text's end;
 * - `figure` is "△" or a figure's noun in the singular, `name` its points' names, the same number on
 *   each side ("△ABC ∼ △DEF", "Prove that triangle ABC ∼ triangle DEF.");
 * - `constant` is a letter alone (but a, A and I) or pi, `value` a number, and `unit` a unit, a rate
 *   or "%" ("x ∼ 3.2", "x ∼ 3 cm and y ∼ 4 cm.", "x ∼ 3 m/s");
 * - `rest` is anything; a tilde in it is read only where it is itself a `sentence` with "so" or
 *   "then" for its opener ("x ∼ 3, so y ∼ 6.").
 *
 * So the relation's verb is its clause's one verb. Anything else in the sentence refuses every
 * tilde of it: another clause after "and" ("x ∼ 3 and y = 4 are the solutions."), a "which" clause
 * ("π ∼ 3.14, which is close, is used."), a verb ("π ∼ 3.14 is close."), a comma clause ("If x ∼
 * 3, find y.", "x ∼ 3, rounded, is the estimate"), a word before it ("Let x ∼ 3.2", "Compare 3 and
 * π ∼ 3.14"), two numbers (a range, "5 ∼ 6 hours"), figures of unlike points ("△ABC ∼ △DE"), bare
 * points ("AB ∼ DE", segments), a byline ("Ann ~ Poems"), a tilde alone ("∼ 50").
 *
 * @param pieces The text's pieces.
 * @param at The tilde's place.
 * @param named The letters the text names points with.
 * @returns Its words, or none.
 */
const tildeAt = (
  pieces: readonly Piece[],
  at: number,
  named: ReadonlySet<string>,
): string | undefined => {
  const start =
    pieces
      .slice(0, at)
      .findLastIndex((piece) => piece.kind === "mark" && SENTENCE_ENDS.has(piece.mark)) + 1;

  return clauseAt(pieces, start, named).find((relation) => relation.tilde === at)?.words;
};

/**
 * The arrow, said "to" between two values.
 */
const ARROW = "→";

/**
 * Tell whether an arrow stands between two values, a rule's input and output: after an operand
 * (a number, a letter, a closing group) and before one (a term, an opening group, a blank, a
 * sign), or between a number after a word and a word ("Start 5 → End __"). Anywhere else ("Next
 * →", "the → key", "Press → to go") it names a key or a direction, and is refused.
 *
 * @param around The pieces around the arrow.
 * @returns Whether it does.
 */
const isArrowBetween = (around: Around): boolean => {
  const { after, before, beforeBefore } = around;
  const value =
    isTerm(after) || isOpening(after) || after?.kind === "blank" || after?.kind === "sign";
  const labelled =
    before?.kind === "number" && beforeBefore?.kind === "word" && after?.kind === "word";

  return isOperand(before) && (value || labelled);
};

/**
 * Count the commas a group holds outside any group inside it, the group read from one end
 * ("(x, y)" holds one), or none where the group does not close.
 *
 * @param pieces The text's pieces.
 * @param from The place of the group's end it is read from.
 * @param step 1 from its opening, -1 from its close.
 * @returns The commas, or none.
 */
const commasIn = (pieces: readonly Piece[], from: number, step: 1 | -1): number | undefined => {
  let depth = 0;
  let commas = 0;
  for (let at = from + step; at >= 0 && at < pieces.length; at += step) {
    const piece = pieces[at];
    const inward = step === 1 ? isOpening(piece) : isClosing(piece);
    const outward = step === 1 ? isClosing(piece) : isOpening(piece);
    if (outward && depth === 0) {
      return commas;
    }

    depth += inward ? 1 : outward ? -1 : 0;
    commas += depth === 0 && piece?.kind === "mark" && piece.mark === "," ? 1 : 0;
  }

  return undefined;
};

/**
 * The words that say a map themselves, before which an arrow is only its "to" ("The rule maps
 * (x, y) → (x, 2y)", "maps w → 2w").
 */
const MAPPING_WORDS: ReadonlySet<string> = new Set(["map", "maps", "mapped", "mapping", "sends"]);

/**
 * Give the pieces of a piece's clause before it: from its sentence's start or the last comma
 * outside any group, whichever is later ("As w → ∞, the rule maps g(x, w)" holds "the rule maps
 * g(x, w)" before the arrow after it).
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns The pieces before it in its clause.
 */
const clauseBefore = (pieces: readonly Piece[], at: number): readonly Piece[] => {
  let depth = 0;
  for (let place = at - 1; place >= 0; place -= 1) {
    const piece = pieces[place];
    depth += isClosing(piece) ? 1 : isOpening(piece) ? -1 : 0;
    const ends =
      piece?.kind === "mark" &&
      (SENTENCE_ENDS.has(piece.mark) || (piece.mark === "," && depth === 0));
    if (ends) {
      return pieces.slice(place + 1, at);
    }
  }

  return pieces.slice(0, at);
};

/**
 * Tell whether a word that says a map ({@link MAPPING_WORDS}) stands before a piece in its clause.
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether one does.
 */
const isMappedBefore = (pieces: readonly Piece[], at: number): boolean =>
  clauseBefore(pieces, at).some((each) => MAPPING_WORDS.has(lowerOf(each)));

/**
 * Tell whether an arrow is a transformation's rule ("(w, z) → (w + 3, z − 1)"), said "maps to":
 * a point's two variables, letters alone in parentheses (no function's argument, "f(w, z)"),
 * before it, a pair, one comma, after it, and no word that says the map before it in its clause
 * ({@link isMappedBefore}), after which the arrow is its "to". Between two points of numbers ("(0,
 * 0) → (3, 4)", a path's or a score's) it stays "to".
 *
 * @param pieces The text's pieces, each group told.
 * @param at The arrow's place.
 * @returns Whether it does.
 */
const isPairMap = (pieces: readonly Piece[], at: number): boolean => {
  const [opening, first, comma, second, close] = pieces.slice(at - 5, at);
  const after = pieces[at + 1];

  return (
    opening?.kind === "group" &&
    opening.mark === "(" &&
    opening.around !== "argument" &&
    opening.around !== "function" &&
    isLoneLetter(first) &&
    comma?.kind === "mark" &&
    comma.mark === "," &&
    isLoneLetter(second) &&
    close?.kind === "group" &&
    close.mark === ")" &&
    after?.kind === "group" &&
    after.mark === "(" &&
    commasIn(pieces, at + 1, 1) === 1 &&
    !isMappedBefore(pieces, at) &&
    !LIMIT_OPENERS.has(lowerOf(clauseBefore(pieces, at)[0]))
  );
};

/**
 * Tell whether a piece may stand before a limit's arrow: a letter alone (but a, A and I) or a
 * function's argument's close ("x → ∞", "g(t) → ∞"); a group of anything else ("(w + 1) → ∞") is no
 * variable, refused.
 *
 * @param before The piece before the arrow.
 * @returns Whether it may.
 */
const isApproachFrom = (before: Piece | undefined): boolean =>
  (isLoneLetter(before) && !READ_AS_WRITTEN.has(before?.kind === "word" ? before.text : "")) ||
  (before?.kind === "group" &&
    before.mark === ")" &&
    (before.around === "argument" || before.around === "function"));

/**
 * Tell whether an arrow before infinity follows a group that is no function's argument ("(w + 1) →
 * ∞"), which a limit's variable never is: refused once the groups are told what they hold, as the
 * refusals before them see a group's close alone.
 *
 * @param pieces The text's pieces, each group told.
 * @param at The piece's place.
 * @returns Whether it does.
 */
const isApproachFromGroup = (pieces: readonly Piece[], at: number): boolean => {
  const [before, piece] = [pieces[at - 1], pieces[at]];

  return (
    piece?.kind === "sign" &&
    piece.sign === ARROW &&
    before?.kind === "group" &&
    isApproaching(before, pieces[at + 1], pieces[at + 2]) &&
    !isApproachFrom(before)
  );
};

/**
 * The words that open a limit's clause before the variable that tends ("As x → 3", "When t → 0").
 */
const LIMIT_OPENERS: ReadonlySet<string> = new Set(["as", "when", "if"]);

/**
 * Tell whether a piece after a value makes it a term's coefficient, no limit's value: a letter
 * alone or a word written against the value ("x → 1/2 x", "x → 0.5x").
 *
 * @param piece The piece, or none.
 * @returns Whether it does.
 */
const isTermAfter = (piece: Piece | undefined): boolean =>
  piece?.kind === "word" && (isLoneLetter(piece) || piece.afterDigit);

/**
 * Tell whether an arrow is a limit's by its clause's shape: a limit's opener and a letter alone
 * before it, the whole of its clause before it, and a number after it, signed or not ("As x → 3",
 * "When t → −2"), the value a limit's variable tends to; a letter or an expression after it ("If
 * p → q", "If n → n + 1", "When x → 1/2 x") is no limit's.
 *
 * @param pieces The text's pieces.
 * @param at The arrow's place.
 * @returns Whether it is.
 */
const isOpenedLimit = (pieces: readonly Piece[], at: number): boolean => {
  const [opener, variable, ...rest] = clauseBefore(pieces, at);
  const [after, afterAfter] = pieces.slice(at + 1, at + 3);
  const signed = after?.kind === "sign" && MINUS.has(after.sign) ? afterAfter : after;
  const value =
    signed?.kind === "number" || signed?.kind === "decimal" || signed?.kind === "fraction";
  const valueAt = signed === after ? at + 1 : at + 2;

  return (
    rest.length === 0 &&
    LIMIT_OPENERS.has(lowerOf(opener)) &&
    isApproachFrom(variable) &&
    value &&
    !EXPRESSION.has(pieces[valueAt + 1]?.kind ?? "word") &&
    !isTermAfter(pieces[valueAt + 1])
  );
};

/**
 * Tell whether an arrow's sentence is a limit's: an arrow in it says "approaches", before infinity
 * ({@link isApproaching}) or after a limit's opener and its variable ({@link isOpenedLimit}); a
 * later sentence's arrow is its own ("… g(t) → 0. Then k → 5 in the table.").
 *
 * @param pieces The text's pieces.
 * @param at The arrow's place.
 * @returns Whether it is.
 */
const isLimitSentence = (pieces: readonly Piece[], at: number): boolean => {
  const isEnd = (each: Piece | undefined): boolean =>
    each?.kind === "mark" && SENTENCE_ENDS.has(each.mark);
  const start = pieces.findLastIndex((each, place) => place < at && isEnd(each)) + 1;
  const stop = pieces.findIndex((each, place) => place > at && isEnd(each));

  return pieces
    .slice(start, stop < 0 ? pieces.length : stop)
    .some(
      (each, place) =>
        each.kind === "sign" &&
        each.sign === ARROW &&
        (isApproaching(
          pieces[start + place - 1],
          pieces[start + place + 1],
          pieces[start + place + 2],
        ) ||
          isOpenedLimit(pieces, start + place)),
    );
};

/**
 * Tell whether an arrow is a limit's "approaches": infinity after it, its sign or none ("t → ∞",
 * "t → −∞"), and before it a letter alone or a function's argument's close ("As t → ∞", "g(t) →
 * ∞"), the variable or the value that tends to it. An arrow before infinity after anything else
 * ("5 → ∞", "Next → ∞") stays refused, as does one to a number, which is "to" ({@link
 * isArrowBetween}).
 *
 * @param before The piece before the arrow.
 * @param after The piece after it.
 * @param afterAfter The piece after that.
 * @returns Whether it is.
 */
const isApproaching = (
  before: Piece | undefined,
  after: Piece | undefined,
  afterAfter: Piece | undefined,
): boolean =>
  (isInfinity(after) ||
    (after?.kind === "sign" && MINUS.has(after.sign) && isInfinity(afterAfter))) &&
  (isApproachFrom(before) || (before?.kind === "group" && before.mark === ")"));

/**
 * Tell whether a single quotation mark after a number or a letter alone closes the quotation a
 * mark right before them opened ("Pick '7'", "the letter ‘q’"), the opening one after no number
 * and no letter alone ("5'4'" may be feet and inches): a quotation, passed silently, no foot's mark
 * or prime.
 *
 * @param pieces The text's pieces.
 * @param at The mark's place.
 * @returns Whether it does.
 */
const isQuotedClose = (pieces: readonly Piece[], at: number): boolean => {
  const [close, inner, open, outside] = [
    pieces[at],
    pieces[at - 1],
    pieces[at - 2],
    pieces[at - 3],
  ];
  const lone = (piece: Piece | undefined): boolean =>
    piece?.kind === "number" || isLoneLetter(piece);

  return (
    close?.kind === "pause" &&
    open?.kind === "pause" &&
    QUOTES.get(open.text) === close.text &&
    lone(inner) &&
    !lone(outside)
  );
};

/**
 * Tell whether an en dash stands where it can only be a number's lost sign: with nothing before it
 * that ends a phrase or an operand (the text's start, a mark, a sign, an opening group) and a term
 * after it ("– 3", "(– x)"), where it would go unsaid. Anywhere else it reads as a range's "to",
 * an operation's "minus" or a dash's pause, as written.
 *
 * @param before The piece before it.
 * @param after The piece after it.
 * @returns Whether it does.
 */
const isEnDashSign = (before: Piece | undefined, after: Piece | undefined): boolean =>
  (isMarkOrEnd(before) || before?.kind === "sign" || isOpening(before)) && isTerm(after);

/**
 * Tell whether a unit is written straight before a digit, a power written flat ("cm2", "5 m2"): a
 * unit's abbreviation of two letters or more anywhere, a lone letter only where it is read as a
 * unit there ({@link unitOf}; alone, "m2" may be a variable and its index); never "in", also the
 * word ("7in7").
 *
 * @param piece The word.
 * @param before The piece before it.
 * @param after The piece after it.
 * @returns Whether it is.
 */
const isFlatPower = (
  piece: PieceOf<"word">,
  before: Piece | undefined,
  after: Piece | undefined,
): boolean => {
  if (!piece.flat) {
    return false;
  }

  if (piece.text === "in") {
    return false;
  }

  return piece.text.length > 1
    ? WORD_UNITS.has(piece.text) || MEASURES.has(piece.text)
    : unitOf(piece, before, after) !== undefined;
};

/**
 * A limit's written name where no limit's grammar reads it (`#plate/speech/formula.ts`: "lim x→∞
 * f(x)" "the limit as X approaches infinity of F of X"): refused, so its arrow is never said as a
 * sentence's "approaches".
 */
const LIMIT = "lim";

/**
 * The criteria a triangle's congruence or similarity is proved by, each named by its parts'
 * initials: side-side-side, side-angle-side, angle-side-angle, angle-angle-side, angle-angle and
 * hypotenuse-leg.
 */
const CRITERIA: ReadonlySet<string> = new Set(["SSS", "SAS", "ASA", "AAS", "AA", "HL"]);

/**
 * The nouns a criterion's initials name before them ("SSS criterion", "SAS postulate").
 */
const CRITERION_NOUNS: ReadonlySet<string> = new Set([
  "criterion",
  "criteria",
  "postulate",
  "theorem",
  "similarity",
  "congruence",
]);

/**
 * Tell whether a run of capitals is a triangle's criterion ({@link CRITERIA}), said by its letters
 * as a teacher reads it from the board ("SSS" "S S S"): before a noun that names it
 * ({@link
 * CRITERION_NOUNS}: "the HL theorem"), or after "by" or "for" at its sentence's end
 * ("The two are alike by SSS.", "That one holds for AA."). Anywhere else
 * ("SAS is hard", "AA cells") the run may be a word or a name, and stays refused.
 *
 * @param piece The word.
 * @param before The piece before it.
 * @param after The piece after it.
 * @returns Whether it is.
 */
const isCriterion = (
  piece: PieceOf<"word">,
  before: Piece | undefined,
  after: Piece | undefined,
): boolean =>
  CRITERIA.has(piece.text) &&
  (CRITERION_NOUNS.has(lowerOf(after)) ||
    ((lowerOf(before) === "by" || lowerOf(before) === "for") &&
      (after === undefined || (after.kind === "mark" && SENTENCE_ENDS.has(after.mark)))));

/**
 * Tell whether "and" or "or" joins a series of numbers written with no comma ("12 15 and 18"),
 * which a reading cannot say without a mark its text does not hold: an item may ask where the
 * series' commas go, so it is refused rather than given a pause. Pairs a table writes one after
 * another ("3 and 8 6 and 16") are no series: the first number of the run follows "and" or "or".
 *
 * @param piece The word.
 * @param around The pieces around it.
 * @returns Whether it does.
 */
const isUnmarkedSeries = (piece: PieceOf<"word">, around: Around): boolean => {
  const { after, at, before, beforeBefore, pieces } = around;

  return (
    JOINING.has(lowerOf(piece)) &&
    isOf(before, LISTED) &&
    isOf(beforeBefore, LISTED) &&
    isOf(after, LISTED) &&
    !JOINING.has(lowerOf(pieces[at - 3]))
  );
};

/**
 * Tell whether a word is a Roman numeral of one letter after a noun that numbers ({@link
 * numeralOf}: "Unit X", "Level V", "Volume I") in a document that writes no numeral of two letters
 * or more after that noun ({@link ReadDocument}'s `numbered`): a lone capital there is as often a
 * label or a variable as a count, and a voice saying "ten" for "Unit X" would be wrong, so it is
 * refused; beside "Table II" the document numbers its tables, and "Table I" is "Table one". After
 * "Quadrant", "I" is a count anywhere: a plane's quadrants are only numbered ("Quadrant I"), and
 * no greater letter numbers one ({@link QUADRANTS}: "Quadrant V" is the letter).
 *
 * @param piece The word.
 * @param around The pieces around it.
 * @returns Whether it is.
 */
const isUnnumberedLetter = (piece: PieceOf<"word">, around: Around): boolean => {
  const noun = lowerOf(around.before);

  return (
    piece.text.length === 1 &&
    noun !== "quadrant" &&
    NUMERAL_NOUNS.has(noun) &&
    (!around.numbered.has(noun) || !isMarkOrEnd(around.after)) &&
    numeralOf(around.pieces, around.at) !== undefined
  );
};

/**
 * Tell whether a word has no one reading where it stands. A run of capitals has one where it names
 * points ({@link namedOf}: "triangle PQR") or is a triangle's criterion ({@link isCriterion}: "by
 * SSS."), read letter by letter, where it is a word of {@link SHOUTED_WORDS} standing as prose
 * ({@link isProseRun}: "Pick TWO"), said in lower case, and where its place reads it a Roman
 * numeral ({@link numeralOf}: "Act III", "King Odo IV"); any other run may be a word, an
 * initialism, an acronym, a figure's points, an outcome or a criterion ("SHH", "TV", "NASA",
 * "ABCD", "HH", "SSA"), and is refused, as are a word of the list a letter of which stands alone in
 * its text ("Find NO if N is 3"), a run of Roman letters no place reads ("XL", "IIII", "IC", "Ode
 * IV") and a numeral of one letter after a noun that numbers where its document numbers that noun
 * by no longer numeral or the numeral ends no phrase ({@link isUnnumberedLetter}: "Unit X", "Book I
 * think"). Letters or names joined by a hyphen ("A-B") have none: a segment, a range or a minus;
 * nor has a unit written straight before a digit ("cm2"), a power written flat. A unit's
 * abbreviation opening a group has one only after a word ("length (cm)") or a power's caret
 * ("e^(m)"), or as a letter alone before a sign, a variable ("(m+1)"); a unit read where it stands
 * has one but before a word it may describe ("3 kg box"), unless the measure describes it after an
 * article ({@link isAttributive}: "a 3 kg box") or ends its line's sentence ({@link isMeasureEnd}:
 * "Tank A: 9 L Tank B: 5 L"). Else none has: "I" after a capitalized word, being maybe a Roman
 * numeral ("Volume I"), but where it is a numeral read ({@link numeralOf}: "Quadrant I", "Part I"
 * beside "Part II") and where it is the pronoun or a point's name ({@link isPronounI}); a unit's
 * abbreviation after a fraction; an abbreviation no unit reads where it stands
 * ({@link isUnreadAbbreviation}); "am" or "pm" where neither is read ({@link isMeridiemWord}); and
 * "in" where it may be inches or the word ({@link isInchesOrWord}).
 *
 * @param piece The word.
 * @param around The pieces around it.
 * @returns Whether it is refused.
 */
const isWordRefused = (piece: PieceOf<"word">, around: Around): boolean => {
  const { text } = piece;
  const { after, before, beforeBefore } = around;
  const abbreviation = isAbbreviationThere(text, after);
  if (isStateAt(around.pieces, around.at)) {
    return false;
  }

  if (isFlatPower(piece, before, after) || isUnnumberedLetter(piece, around)) {
    return true;
  }

  if (MODIFIERS.has(text)) {
    return modifiedOf(piece, before, after) === undefined;
  }

  if (modifiedOf(before, beforeBefore, piece) !== undefined) {
    return isNounAfterMeasure(after);
  }

  if (isDecimalVariable(piece, around)) {
    return false;
  }

  if (text === LIMIT) {
    return true;
  }

  if (isFactorFilled(around)) {
    return true;
  }

  if (SHOUTED.test(text)) {
    return (
      !(NAME.test(text) && isNamed(around.named, text)) &&
      !isCriterion(piece, before, after) &&
      ((numeralOf(around.pieces, around.at) === undefined &&
        (!SHOUTED_WORDS.has(text) ||
          charactersOf(text).some(
            (letter) => around.alone.has(letter) && !READ_AS_WRITTEN.has(letter),
          ))) ||
        !isProseRun(piece, around))
    );
  }

  if (isLettersHyphenated(text)) {
    return true;
  }

  if (isOpening(before) && abbreviation) {
    return !(
      beforeBefore?.kind === "word" ||
      beforeBefore?.kind === "exponent" ||
      beforeBefore?.kind === "caret" ||
      (LONE_LETTER.test(text) && after?.kind === "sign")
    );
  }

  if (unitOf(piece, before, after) !== undefined) {
    return (
      isNounAfterMeasure(after) &&
      !isAttributive(around.pieces, around.at) &&
      !isMeasureEnd(around.pieces, around.at)
    );
  }

  return (
    (text === "I" &&
      isCapitalized(before) &&
      numeralOf(around.pieces, around.at) === undefined &&
      !isPronounI(around)) ||
    (before?.kind === "fraction" && abbreviation) ||
    isUnreadAbbreviation(text, before) ||
    isMeridiemWord(text, before) ||
    isInchesOrWord(text, around)
  );
};

/**
 * Tell whether a whole dollar amount stands before a word it may describe ("$20 ticket"): any word
 * but a denomination's, a verb's "-ing", one an amount is said before, "and" and "or", and one it
 * goes on before where no article precedes it ({@link AMOUNT_GOES_ON}: "$12 plus $3", "$40
 * total"); never where it describes the noun after an article ({@link isAttributive}: "a $20
 * ticket").
 *
 * @param piece The amount.
 * @param around The pieces around it.
 * @returns Whether it does.
 */
const isAmountBeforeNoun = (piece: PieceOf<"dollars">, around: Around): boolean => {
  const { after, at, pieces } = around;
  const next = lowerOf(after);
  const goesOn = AMOUNT_GOES_ON.has(next) && !ARTICLES.has(lowerOf(pieces[at - 1]));

  return (
    piece.cents === undefined &&
    after?.kind === "word" &&
    !DENOMINATED.has(next) &&
    !next.endsWith("ing") &&
    !AFTER_AMOUNT.has(next) &&
    !JOINING.has(next) &&
    !goesOn &&
    !isAttributive(pieces, at)
  );
};

/**
 * The hyphens a name joins a digit and a capital with ("3-D", "K-12").
 */
const NAME_HYPHENS: ReadonlySet<string> = new Set(["-", "‑"]);

/**
 * The kinds of piece that write mathematics beside a hyphen between a number and a letter, so the
 * hyphen is a minus there ("(2-x)", "3-x = 1", "y = 2-x").
 */
const MATHEMATICAL_KINDS: ReadonlySet<Piece["kind"]> = new Set([
  "sign",
  "group",
  "bar",
  "brace",
  "root",
  "exponent",
  "slash",
  "fraction",
  "number",
  "decimal",
  "coefficient",
  "variable",
  "blank",
]);

/**
 * Tell whether a hyphen stands glued between a number and a capital, in either order ("3-D",
 * "4-H", "K-12", "B-12", "U-235"), or after a number and before a letter alone in lower case with
 * no mathematics before the number or after the letter ({@link MATHEMATICAL_KINDS}: "Problem 4-a",
 * "a 3-d shape", "Step 3-b: add."): a name's or a label's hyphen, never a minus, and no rule says
 * it: refused. Beside mathematics ("3-x = 1", "(2-x)") it stays a minus.
 *
 * @param piece The sign.
 * @param around The pieces around it.
 * @returns Whether it does.
 */
const isCapitalHyphen = (piece: PieceOf<"sign">, around: Around): boolean => {
  const { after, afterAfter, before, beforeBefore } = around;
  const capital = (each: Piece | undefined, at: number): boolean =>
    each?.kind === "word" && CAPITAL.test(each.text.at(at) ?? "");
  const mathematical = (each: Piece | undefined): boolean =>
    each !== undefined && MATHEMATICAL_KINDS.has(each.kind);
  const label =
    before?.kind === "number" &&
    isLoneLetter(after) &&
    !mathematical(beforeBefore) &&
    !mathematical(afterAfter);

  return (
    NAME_HYPHENS.has(piece.sign) &&
    !piece.apart &&
    piece.tight &&
    ((before?.kind === "number" && capital(after, 0)) ||
      (capital(before, -1) && after?.kind === "number") ||
      label)
  );
};

/**
 * Tell whether an exponent has no one reading where it stands: a unit raised to any power but its
 * square or cube ("cm⁴"), which no unit's words say; a negative power on a named function's name
 * that is no function before its argument ({@link isApplied}: "the sin⁻¹ key", "log⁻¹ x"), which
 * may be its inverse or its reciprocal. A letter raised to the power minus one is told after its
 * text's groups are ({@link unreadInverseOf}).
 *
 * @param piece The exponent.
 * @param around The pieces around it.
 * @returns Whether it is refused.
 */
const isExponentRefused = (piece: PieceOf<"exponent">, around: Around): boolean => {
  const squareOrCube = !piece.negative && (piece.power === 2 || piece.power === 3);
  const { before } = around;

  return (
    (typeof piece.power === "string" && !around.letterPower) ||
    (isMeasured(before, around.beforeBefore) && !squareOrCube) ||
    (piece.negative && before?.kind === "word" && FUNCTION_NAMES.has(before.text))
  );
};

/**
 * Give the places of the letters' powers in a text's pieces, in one pass: a superscript letter
 * right after a closing group is its power only where the group holds no word (a group of words is
 * a note's: "(note)ᵃ") and its sentence, before it, defines the letter as a variable, the argument
 * of a function a letter names in an equation ("f(n) =", "P(k) ="), the same small letter, case and
 * all. Elsewhere a raised small letter may be a degree's sign ("(2x + 10)ᵒ"), a set's complement
 * ("(A ∪ B)ᶜ", "P(C) =" naming an event) or a note's mark ("(n = 25)ᵃ"), and no rule tells which.
 * Each piece is looked at once, the letters defined so far carried as a set and each open group's
 * words as a count, so the pass is linear in the pieces; a sentence's end ({@link SENTENCE_ENDS})
 * ends the definitions.
 *
 * @param pieces The text's pieces.
 * @returns The places.
 */
const letterPowersOf = (pieces: readonly Piece[]): ReadonlySet<number> => {
  const powers = new Set<number>();
  const defined = new Set<string>();
  const opened: number[] = [];
  let words = 0;
  let plainClose: number | undefined;
  for (const [at, piece] of pieces.entries()) {
    if (piece.kind === "mark" && SENTENCE_ENDS.has(piece.mark)) {
      defined.clear();
      opened.length = 0;
    } else if (isOpening(piece)) {
      opened.push(words);
    } else if (isClosing(piece)) {
      const wordsBefore = opened.pop();
      plainClose = wordsBefore === words ? at : undefined;
    } else if ((piece.kind === "word" && !isLoneLetter(piece)) || piece.kind === "phrase") {
      words += 1;
    } else if (piece.kind === "sign" && piece.sign === "=") {
      const [name, opening, argument, closing] = pieces.slice(Math.max(0, at - 4), at);
      if (
        isLoneLetter(name) &&
        isOpening(opening) &&
        argument?.kind === "word" &&
        isLoneLetter(argument) &&
        isClosing(closing)
      ) {
        defined.add(argument.text);
      }
    } else if (
      piece.kind === "exponent" &&
      typeof piece.power === "string" &&
      plainClose === at - 1 &&
      defined.has(piece.power)
    ) {
      powers.add(at);
    }
  }

  return powers;
};

/**
 * Tell whether a piece is the power minus one ("⁻¹"), which raises a function's letter or name to
 * its inverse ("f⁻¹", "sin⁻¹") and a quantity to its reciprocal ("2⁻¹").
 *
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isInverse = (piece: Piece | undefined): boolean =>
  piece?.kind === "exponent" && piece.negative && piece.power === 1;

/**
 * Give the letter a power written after a piece raises: a letter alone ("x⁻¹" "x"), the italic
 * "𝑎", or a coefficient's last letter ("3x⁻¹" "x"); none after anything else (a number, a word, a
 * group's close).
 *
 * @param piece The piece before the power, or none.
 * @returns The letter as written, or none.
 */
const raisedLetterOf = (piece: Piece | undefined): string | undefined => {
  if (piece?.kind === "variable") {
    return "a";
  }

  if (piece?.kind === "coefficient") {
    return piece.letters.at(-1);
  }

  return piece?.kind === "word" && isLoneLetter(piece) ? piece.text : undefined;
};

/**
 * Tell whether a letter may name a function: "f", "g" or "h" ({@link FUNCTIONS}) or its capital.
 *
 * @param letter The letter, or none.
 * @returns Whether it may.
 */
const isFunctionLetter = (letter: string | undefined): letter is string =>
  letter !== undefined && FUNCTIONS.has(letter.toLowerCase());

/**
 * Tell whether a piece ends a side of an equation it stands beside: the text's end, a mark or a
 * word of more than one letter ("Show that g = f⁻¹.").
 *
 * @param piece The piece, or none.
 * @returns Whether it does.
 */
const isSideEnd = (piece: Piece | undefined): boolean =>
  piece === undefined || piece.kind === "mark" || (piece.kind === "word" && !isLoneLetter(piece));

/**
 * Tell whether a letter raised to the power minus one is one side of an equation whose other side
 * is a letter alone that may name a function ({@link isFunctionLetter}): "g = f⁻¹", "f⁻¹ = g".
 *
 * @param pieces The text's pieces.
 * @param at The letter's place.
 * @returns Whether it is.
 */
const isEquatedInverse = (pieces: readonly Piece[], at: number): boolean => {
  const isEquals = (place: number): boolean => {
    const piece = pieces[place];

    return piece?.kind === "sign" && piece.sign === "=";
  };
  const isOther = (place: number): boolean =>
    pieces[place]?.kind === "word" && isFunctionLetter(raisedLetterOf(pieces[place]));

  return (
    isInverse(pieces[at + 1]) &&
    ((isSideEnd(pieces[at - 3]) &&
      isOther(at - 2) &&
      isEquals(at - 1) &&
      isSideEnd(pieces[at + 2])) ||
      (isSideEnd(pieces[at - 1]) &&
        isEquals(at + 2) &&
        isOther(at + 3) &&
        isSideEnd(pieces[at + 4])))
  );
};

/**
 * Give the letters a text's told pieces name functions by, each as written: "f", "g" or "h" or its
 * capital ({@link isFunctionLetter}) before its argument ({@link isArgument}: "f(x)", "F(5)"), its
 * power minus one between or not ("g⁻¹(4)"); after "function" ({@link FUNCTION_NOUNS}: "the
 * function g"); or raised to the power minus one on one side of an equation another such letter
 * alone is the other side of ({@link isEquatedInverse}: "g = f⁻¹").
 *
 * @param pieces The text's pieces, their groups told.
 * @returns The letters.
 */
const functionLettersOf = (pieces: readonly Piece[]): ReadonlySet<string> =>
  new Set(
    pieces.flatMap((piece, at): readonly string[] => {
      const letter = raisedLetterOf(piece);
      if (!isFunctionLetter(letter)) {
        return [];
      }

      const opening = pieces[at + (isInverse(pieces[at + 1]) ? 2 : 1)];
      const applied =
        opening?.kind === "group" && isOpening(opening) && opening.around === "argument";

      return applied ||
        (piece.kind === "word" && FUNCTION_NOUNS.has(lowerOf(pieces[at - 1]))) ||
        (piece.kind === "word" && isEquatedInverse(pieces, at))
        ? [letter]
        : [];
    }),
  );

/**
 * Tell whether a sign of an operation or a relation ({@link OPERATIONS}, {@link RELATIONS}) sets a
 * number in any form ({@link NUMERALS}) beside a letter across it ("x + 1", "k = 5").
 *
 * @param sign The piece beside the letter, or none.
 * @param other The piece across it, or none.
 * @returns Whether it does.
 */
const isCountedAcross = (sign: Piece | undefined, other: Piece | undefined): boolean =>
  sign?.kind === "sign" &&
  (OPERATIONS.has(sign.sign) || RELATIONS.has(sign.sign)) &&
  isOf(other, NUMERALS);

/**
 * Tell whether a letter is a function's argument alone: alone in its told parentheses after a
 * function's letter or a named function ("f(x)", "sin(x)"), or right after a named function, its
 * power or base between or not ("sin x", "sin² x").
 *
 * @param pieces The text's pieces, their groups told.
 * @param at The letter's place.
 * @returns Whether it is.
 */
const isArgumentAlone = (pieces: readonly Piece[], at: number): boolean => {
  const before = pieces[at - 1];

  return (
    (before?.kind === "group" &&
      isOpening(before) &&
      (before.around === "argument" || before.around === "function") &&
      isClosing(pieces[at + 1])) ||
    before?.kind === "function" ||
    (isOf(before, RAISED) && pieces[at - 2]?.kind === "function")
  );
};

/**
 * Give the letters a text's told pieces show are quantities, each as written: a coefficient's
 * ("3x"), and a letter alone or the italic "𝑎" set beside a number across a sign of an operation
 * or a relation, its power or subscript between or not ({@link isCountedAcross}: "x + 1", "k = 5",
 * "2 × y", "x⁻¹ = 0.5"), or a function's argument alone ({@link isArgumentAlone}: "f(x)", "sin x").
 *
 * @param pieces The text's pieces, their groups told.
 * @returns The letters.
 */
const quantityLettersOf = (pieces: readonly Piece[]): ReadonlySet<string> =>
  new Set(
    pieces.flatMap((piece, at): readonly string[] => {
      if (piece.kind === "coefficient") {
        return charactersOf(piece.letters);
      }

      const letter = raisedLetterOf(piece);
      const end = at + (isOf(pieces[at + 1], RAISED) ? 2 : 1);

      return letter !== undefined &&
        (isCountedAcross(pieces[at - 1], pieces[at - 2]) ||
          isCountedAcross(pieces[end], pieces[end + 1]) ||
          isArgumentAlone(pieces, at))
        ? [letter]
        : [];
    }),
  );

/**
 * Tell whether a power minus one raises a function's letter to its inverse ("f⁻¹" "F inverse"):
 * the letter, alone or a coefficient's last, may name a function ({@link isFunctionLetter}), and
 * its argument follows it ("f⁻¹(x)", which {@link aroundOf} tells an argument) or the text names it
 * a function ({@link functionLettersOf}: "g = f⁻¹", "If f(x) = 2x, find f⁻¹.").
 *
 * @param pieces The text's pieces, their groups told.
 * @param at The power's place.
 * @param functions The letters the text names functions by.
 * @returns Whether it does.
 */
const isInverseNamed = (
  pieces: readonly Piece[],
  at: number,
  functions: ReadonlySet<string>,
): boolean => {
  const letter = raisedLetterOf(pieces[at - 1]);
  const next = pieces[at + 1];

  return (
    isInverse(pieces[at]) &&
    isFunctionLetter(letter) &&
    ((next?.kind === "group" && isOpening(next) && next.around === "argument") ||
      functions.has(letter))
  );
};

/**
 * Give the power minus one a text's told pieces raise a letter of no role the text shows to, or
 * none: a letter is a function's inverse where {@link isInverseNamed} says so, and a quantity's
 * reciprocal ("to the negative first power") only where the text shows it a quantity
 * ({@link quantityLettersOf}: "Simplify 3x⁻¹.", "If k = 5, find k⁻¹."); a letter alone of no role
 * shown ("A⁻¹", "Find f⁻¹.") may be either, and is refused, never guessed.
 *
 * @param pieces The text's pieces, their groups told.
 * @returns The power's text, or none.
 */
const unreadInverseOf = (pieces: readonly Piece[]): string | undefined => {
  if (!pieces.some((piece) => isInverse(piece))) {
    return undefined;
  }

  const functions = functionLettersOf(pieces);
  const quantities = quantityLettersOf(pieces);
  const unread = pieces.find((piece, at) => {
    const letter = raisedLetterOf(pieces[at - 1]);

    return (
      isInverse(piece) &&
      letter !== undefined &&
      !isInverseNamed(pieces, at, functions) &&
      !quantities.has(letter)
    );
  });

  return unread === undefined ? undefined : textOf(unread);
};

/**
 * Tell whether a degree's sign stands before a word that is no scale, no word an amount is said
 * before, no "and" or "or" and no angle's ("90° prism"), where it is none of: a turn's direction,
 * centre or a verb's helper after a number no article precedes ({@link DEGREES_BEFORE}: "rotate 90°
 * clockwise"); a turn's measure ({@link isTurn}: "180° rotational symmetry"); a measure in a run
 * of a triangle's angles ({@link isInAngleRun}: "a 50°-60°-70° triangle"); a measure describing the
 * noun after it ({@link isAttributive}: "a 90° bend").
 *
 * @param piece The symbol.
 * @param around The pieces around it.
 * @returns Whether it does.
 */
const isDegreeBeforeNoun = (piece: PieceOf<"symbol">, around: Around): boolean => {
  const { after, at, pieces } = around;
  const next = lowerOf(after);
  const goesOn = DEGREES_BEFORE.has(next) && !ARTICLES.has(lowerOf(pieces[at - 2]));

  return (
    piece.text === "°" &&
    after?.kind === "word" &&
    !SCALES.has(after.text) &&
    !AFTER_AMOUNT.has(next) &&
    !JOINING.has(next) &&
    !ANGLES.has(next) &&
    !goesOn &&
    !isTurn(pieces, at) &&
    !isInAngleRun(pieces, at) &&
    !isAttributive(pieces, at)
  );
};

/**
 * Tell whether a fraction's part has no name a voice hears as one: its denominator is above a
 * hundred and no power of ten {@link POWER_OF_TEN} names, so the part's words would run into its
 * numerator's ("3/120" "three hundred twentieths" heard as "300/20", "3/100000" "three
 * hundred-thousandths" as "300/1000"). Such a fraction is said as its numerator "over" its
 * denominator, each a number's words ("13/160" "thirteen over one hundred sixty"), as a
 * denominator of 1 is ("2/1" "two over one").
 *
 * @param piece The fraction.
 * @returns Whether it does.
 */
const isPartUnnamed = (piece: PieceOf<"fraction">): boolean =>
  piece.denominator > 100 && !POWER_OF_TEN.test(`${piece.denominator}`);

/**
 * Tell whether a fraction said "over" stands beside an operation's sign ({@link OPERATIONS}):
 * before one ("7/250 + 1", "4/1 × 3") or after one an operand stands before ("1 + 7/250"), where
 * "over" leaves unsaid how far the fraction reaches ("one plus seven over two hundred fifty" may be
 * heard as "(1 + 7)/250"). A sign that makes it negative ("−7/250") joins no operand to it.
 *
 * @param around The pieces around the fraction.
 * @returns Whether it does.
 */
const isOverBesideOperation = ({ after, before, beforeBefore }: Around): boolean =>
  (after?.kind === "sign" && OPERATIONS.has(after.sign)) ||
  (before?.kind === "sign" && OPERATIONS.has(before.sign) && isOperand(beforeBefore));

/**
 * Tell whether a fraction has no one reading: a part of a trillion or more; a denominator of 0; a
 * part "ten-…" after a numerator of whole hundreds ({@link TEN_POWER}); or a fraction said "over"
 * (a denominator of 1, or a part with no name, {@link isPartUnnamed}) after a whole number ("2
 * 3/1", "2 13/160"), no mixed number's part, beside an operation's sign
 * ({@link isOverBesideOperation}: "7/250 + 1"), or before a unit or a letter ("5/1 h", "13/160 x"),
 * no rate's; a part with no name before an exponent too ("13/160²", where "over" leaves unsaid
 * whether the power raises the fraction or its denominator); and either a fraction said "over" or
 * one whose denominator is above a thousand with letters written against it ("3/10000th").
 *
 * @param piece The fraction.
 * @param around The pieces around it.
 * @returns Whether it is refused.
 */
const isFractionRefused = (piece: PieceOf<"fraction">, around: Around): boolean =>
  piece.numerator >= TRILLION ||
  piece.denominator === 0 ||
  piece.denominator >= TRILLION ||
  (TEN_POWER.test(`${piece.denominator}`) && piece.numerator > 0 && piece.numerator % 100 === 0) ||
  ((piece.denominator === 1 || isPartUnnamed(piece)) &&
    (around.before?.kind === "number" ||
      isOverBesideOperation(around) ||
      isLoneLetter(around.after) ||
      (around.after?.kind === "word" &&
        (WORD_UNITS.has(around.after.text) || isUnitName(around.after.text))))) ||
  (isPartUnnamed(piece) && around.after?.kind === "exponent") ||
  ((piece.denominator === 1 || isPartUnnamed(piece) || piece.denominator > 1000) &&
    around.after?.kind === "word" &&
    around.after.afterDigit);

/**
 * Tell whether a subscript is refused: one no rule says ({@link SAID_SUBSCRIPT}), or one after
 * anything but a small letter alone, the italic "a", theta or a logarithm ("x₁", "aₙ", "log₂");
 * after a capital ("O₂") or a word it may write a chemical formula, which only chemistry's
 * grammar says (`#plate/speech/formula.ts`: "NO₂" "N O two"), so one left to a piece is refused.
 *
 * @param piece The subscript.
 * @param around The pieces around it.
 * @returns Whether it is.
 */
const isSubscriptRefused = (piece: PieceOf<"subscript">, { before }: Around): boolean =>
  !SAID_SUBSCRIPT.test(piece.text) ||
  !(
    (isLoneLetter(before) && !isCapitalized(before)) ||
    before?.kind === "variable" ||
    (before?.kind === "symbol" && before.text === "θ") ||
    (before?.kind === "function" && before.text === LOGARITHM)
  );

/**
 * Tell whether a piece may be raised to a power after a caret: a term, the italic "a", a
 * coefficient, a letter's subscript or a closing grouping symbol ("e^(2t)", "(x + 1)^(2)"); a caret
 * after anything else (at the start, after a sign) raises nothing.
 *
 * @param before The piece before the caret, or none.
 * @returns Whether it may.
 */
const isPowered = (before: Piece | undefined): boolean =>
  isTerm(before) || isClosing(before) || isOf(before, POWERED);

/**
 * Tell whether a piece names a figure a congruence's sign may stand beside: a point's name primed,
 * a segment, a run of capitals or a capital alone, or a triangle's or an angle's sign before one
 * ("△ABC ≅ △DEF", "‾AB ≅ ‾CD").
 *
 * @param piece The piece, or none.
 * @returns Whether it does.
 */
const isFigure = (piece: Piece | undefined): boolean =>
  piece?.kind === "primed" ||
  piece?.kind === "segment" ||
  (piece?.kind === "word" && (NAME.test(piece.text) || CAPITAL_ALONE.test(piece.text))) ||
  (piece?.kind === "symbol" && FIGURE_SIGNS.has(piece.text));

/**
 * Two capitals, a line's name by two of its points ("AB").
 */
const LINE_THROUGH = regex("^[A-Z]{2}$", "u");

/**
 * Tell whether a piece names a line a parallel's sign may stand beside: a letter alone in lower
 * case, but "a" ("r ∥ s", line r), two capitals ("JK ∥ LM", the line through them), or a segment
 * ("‾JK ∥ ‾LM"). Anything else beside it ("2 ∥ 3", "a ∥ b" whose "a" may be the article) is
 * refused.
 *
 * @param piece The piece, or none.
 * @returns Whether it does.
 */
const isLineName = (piece: Piece | undefined): boolean =>
  piece?.kind === "segment" ||
  (piece?.kind === "word" &&
    ((LONE_LETTER.test(piece.text) && piece.text !== "a") || LINE_THROUGH.test(piece.text)));

/**
 * Tell whether a piece may stand before a congruence's sign: a figure ({@link isFigure}), or a
 * number right after the angle's sign, the angle it numbers ("∠4 ≅ ∠9", angle four); after the sign
 * the angle's own sign stands, a figure already.
 *
 * @param before The piece right before the sign.
 * @param beforeBefore The piece before that.
 * @returns Whether it may.
 */
const isCongruentSide = (before: Piece | undefined, beforeBefore: Piece | undefined): boolean =>
  isFigure(before) ||
  (before?.kind === "number" && beforeBefore?.kind === "symbol" && beforeBefore.text === "∠");

/**
 * Tell whether a piece may stand at a union's or a membership's side: a set's name (a capital
 * alone) or a set's or an interval's grouping symbol, its opening after the sign and its close
 * before it ("A ∪ B", "(−∞, 0) ∪ (0, ∞)", "x ∉ {1, 2}").
 *
 * @param piece The piece, or none.
 * @param opens Whether the piece stands after the sign.
 * @returns Whether it may.
 */
const isSetSide = (piece: Piece | undefined, opens: boolean): boolean =>
  (piece?.kind === "word" && CAPITAL_ALONE.test(piece.text)) ||
  (opens ? isOpening(piece) : isClosing(piece)) ||
  (piece?.kind === "brace" && piece.part === (opens ? "open" : "close"));

/**
 * Tell whether a congruence's, a parallel's, a union's or a membership's sign is refused where it
 * stands: a congruence's not between two figures ({@link isCongruentSide}, {@link isFigure}); a
 * parallel's not between two lines ({@link isLineName}); a union's not between two sets ({@link
 * isSetSide}); a membership's denied not before a set.
 *
 * @param piece The sign.
 * @param around The pieces around it.
 * @returns Whether it is.
 */
const isSetSignRefused = (
  piece: PieceOf<"sign">,
  { after, before, beforeBefore }: Around,
): boolean => {
  switch (piece.sign) {
    case "≅": {
      return !(isCongruentSide(before, beforeBefore) && isFigure(after));
    }
    case "∥": {
      return !(isLineName(before) && isLineName(after));
    }
    case "∪": {
      return !(isSetSide(before, false) && isSetSide(after, true));
    }
    case "∉": {
      return before === undefined || !isSetSide(after, true);
    }
    default: {
      return false;
    }
  }
};

/**
 * Tell whether a piece beside a decimal with no whole part (".5", "−.5") is another operand set
 * apart from it by a space alone: a numeral or a coefficient ("2.5 .5", "−.5 3"), a letter alone
 * but the article ("x .5", ".5 y"), the italic "a", pi; before it a power or a percent too ("2²
 * .5", "50% .5"), which can only be written against what they end. Nothing but the space parts the
 * two, so the digits may be one number's or two of a list, and no rule tells which. A sign, a
 * relation, a comma, a word or a group between ("x = .5", "1, .5, 2", "(.5, 2)") parts them; a
 * letter written against the decimal after it (".5x", a product) is no such operand.
 *
 * @param piece The piece beside the decimal, or none.
 * @param side Which side of the decimal it stands on.
 * @returns Whether it is.
 */
const isOperandApart = (piece: Piece | undefined, side: "before" | "after"): boolean =>
  isOf(piece, NUMERALS) ||
  piece?.kind === "coefficient" ||
  piece?.kind === "variable" ||
  (piece?.kind === "symbol" && (piece.text === "π" || (side === "before" && piece.text === "%"))) ||
  (side === "before" && piece?.kind === "exponent") ||
  (piece?.kind === "word" &&
    isLoneLetter(piece) &&
    lowerOf(piece) !== "a" &&
    !(side === "after" && piece.afterDigit));

/**
 * What may open a formula that no number before it joins: a vulgar fraction ("½", "½kx²"), which
 * after a number may be a mixed number's part or a list's ("7 ½"), and a sum's, an integral's or a
 * limit's sign, which after one is a product no sign writes ("7 ∑ 2"); either is refused there
 * ({@link REFUSALS}).
 */
const UNJOINED_OPENING = regex("^(?:[¼-¾⅐-⅞]|[∑Σ∫]|lim(?![A-Za-z]))", "u");

/**
 * Give what a refused piece's refusal names: its text, a formula's being the opening no number
 * before it joins ({@link UNJOINED_OPENING}: "∑" of "7 ∑ 2").
 *
 * @param piece The piece refused.
 * @returns What the refusal names.
 */
const refusedTextOf = (piece: Piece): string =>
  piece.kind === "formula"
    ? (UNJOINED_OPENING.exec(piece.formula.text)?.[0] ?? piece.formula.text)
    : textOf(piece);

/**
 * A plural's ending on an ordinal's ("tenths" written "10ths").
 */
const PLURAL_ENDING = regex("s$", "u");

/**
 * Tell whether a hyphen stands between a number and an ordinal's ending, singular or plural
 * ("5-th", "2-nd", "10-ths"): an ending {@link PIECE} reads as an ordinal's written against a
 * number ("1th" matches {@link PIECE}'s ordinal, the tokenizer's endings the one list), its
 * plural's "s" aside. The
 * ending is no word a compound may end in, so "five-th" would be said, and the hyphen is refused.
 *
 * @param around The pieces around the hyphen.
 * @returns Whether it does.
 */
const isSuffixAfterNumber = ({ after, before }: Around): boolean => {
  if (before?.kind !== "number" || after?.kind !== "word") {
    return false;
  }

  const written = `1${after.text.replace(PLURAL_ENDING, "")}`;
  const from = PIECE.lastIndex;
  PIECE.lastIndex = 0;
  const ordinal = PIECE.exec(written)?.groups.ordinal;
  PIECE.lastIndex = from;

  return ordinal === written;
};

/**
 * Whether each piece has no one reading where it stands, and is refused rather than guessed: a
 * number of a trillion or more; a fraction as {@link isFractionRefused} says; an ordinal whose
 * suffix is not its number's in lower case ("1th", "3ST"); a time whose hour is not 1 to 12 or
 * whose minutes pass 59; a decimal with no whole part beside another operand on either side with
 * only a space between ({@link isOperandApart}: "−6 .5 3 8", "Find 2.5 .5", "−2 −.5 3 8"), which
 * may be one number's digits written apart or a list's next member; dollars whose cents are one
 * digit ("$2.5") or before a noun ({@link
 * isAmountBeforeNoun}); "a.m." or "p.m." after no time and
 * no hour from 1 to 12; a quotation mark after a number or a lone letter, which may be feet or a
 * prime, but one closing the quotation it opened ({@link isQuotedClose}: "Pick '7'"); a rate after
 * no number; an arrow not between two values ({@link isArrowBetween}); a hyphen after a lone
 * letter or between a number and an ordinal's ending ({@link isSuffixAfterNumber}: "5-th"); an
 * exponent as {@link isExponentRefused} says; a degree's sign before a noun
 * ({@link
 * isDegreeBeforeNoun}); a dollar's sign no amount follows but before a blank or its name
 * ("$ __", "the $ sign"); a comma written against numbers on both sides, which is no grouping of
 * the number's thousands (the number takes a true one into itself: "1,000") and may be one or a
 * list ("3/41,000", "2,5"); and a
 * word as {@link isWordRefused} says, as is a formula after a number that it does not join
 * ({@link
 * UNJOINED_OPENING}).
 */
const REFUSALS: ByKind<Around, boolean> = {
  bar: () => false,
  blank: () => false,
  brace: () => false,
  caret: (_, { before }) => !isPowered(before),
  coefficient: (piece) => piece.value >= TRILLION || piece.letters.length > MOST_VARIABLES,
  decade: (piece, { before }) => !isDecade(piece, before),
  decimal: (piece, { after, before }) =>
    piece.whole >= TRILLION ||
    (piece.text.startsWith(".") &&
      (isOperandApart(before, "before") || isOperandApart(after, "after"))),
  digits: () => false,
  dollars: (piece, around) =>
    (piece.cents !== undefined && piece.cents.length < 2) ||
    piece.value >= TRILLION ||
    isAmountBeforeNoun(piece, around),
  exponent: isExponentRefused,
  file: (piece, { before }) => SHOUTED.test(piece.stem) || before?.kind === "sign",
  formula: (piece, { before }) =>
    UNJOINED_OPENING.test(piece.formula.text) && isOf(before, NUMERALS),
  fraction: isFractionRefused,
  function: () => false,
  group: () => false,
  hyphen: (piece, around) =>
    piece.spaced || isLoneLetter(around.before) || isSuffixAfterNumber(around),
  mark: (piece, { after, before }) =>
    piece.mark === "," && piece.glued && isOf(before, NUMERALS) && isOf(after, NUMERALS),
  meridiem: (_, { before }) =>
    !(
      before?.kind === "time" ||
      (before?.kind === "number" && before.value >= 1 && before.value <= 12)
    ),
  number: (piece, around) =>
    piece.value >= TRILLION ||
    (isCreditStart(around) && piece.written.length < 4) ||
    isDateYear(around.pieces, around.at - 1),
  optional: () => false,
  ordinal: (piece) =>
    piece.value === 0 || piece.value >= TRILLION || piece.suffix !== suffixOf(piece.value),
  pause: (piece, { after, before, quoted }) =>
    (piece.text === ZERO_WIDTH_SPACE &&
      [before, after].some((each) => each?.kind === "word" && DIACRITIC.test(each.text))) ||
    ((before?.kind === "number" || isLoneLetter(before)) &&
      FEET_AND_INCHES.has(piece.text) &&
      !quoted) ||
    (piece.text === "…" && !isTrailingEllipsis(before, after)),
  phone: (piece, { after }) => {
    const groups = groupsOf(piece);
    const [area, exchange] = groups.length === 4 ? groups.slice(1) : groups;

    return (
      SPECIAL_CODE.test(area ?? "") ||
      N11.test(area ?? "") ||
      N11.test(exchange ?? "") ||
      isLoneLetter(after) ||
      (after?.kind === "word" && (namesUnit(after.text) || PHONE_STOPS.has(lowerOf(after)))) ||
      after?.kind === "symbol"
    );
  },
  phrase: () => false,
  prefix: () => false,
  primed: () => false,
  rate: (piece, around) =>
    !isAndOr(piece) &&
    !isRateLabel(piece, around) &&
    (!(around.before?.kind === "number" || around.before?.kind === "decimal") ||
      rateUnitsOf(piece) === undefined ||
      isOf(around.after, NUMERALS)),
  ratio: (piece) => piece.terms.some((term) => term >= TRILLION),
  repeating: (piece) => Number(piece.whole) >= TRILLION,
  root: () => false,
  segment: () => false,
  sign: (piece, around) =>
    isCapitalHyphen(piece, around) ||
    (LONE_MINUS.has(piece.sign) && isLoneEntry(around.before, around.after)) ||
    (piece.sign === "–" && isEnDashSign(around.before, around.after)) ||
    (piece.sign === ARROW &&
      !isApproaching(around.before, around.after, around.afterAfter) &&
      (!isArrowBetween(around) || isInfinity(around.after))) ||
    isSetSignRefused(piece, around),
  slash: (_, { after, before }) => !isFractionSlash(before, after),
  subscript: isSubscriptRefused,
  suffix: () => false,
  symbol: (piece, around) =>
    isDegreeBeforeNoun(piece, around) ||
    (piece.text === "$" &&
      around.after?.kind !== "blank" &&
      !SIGN_NAMES.has(lowerOf(around.after))) ||
    (YEAR_SIGNS.has(piece.text) &&
      [around.before, around.after].some(
        (each) => each?.kind === "symbol" && each.text === piece.text,
      )) ||
    (TRADEMARKS.has(piece.text) && around.before?.kind !== "word") ||
    (piece.text === DELTA && !isLoneLetter(around.after)),
  time: (piece) => piece.hour < 1 || piece.hour > 12 || piece.minute >= 60,
  variable: () => false,
  word: (piece, around) => isUnmarkedSeries(piece, around) || isWordRefused(piece, around),
};

/**
 * Build a fraction's piece, its denominator's part named for one and for several, the words of a
 * power of ten's part joined by a hyphen ("ten-thousandth", "hundred-thousandth").
 *
 * @param text The fraction as written.
 * @returns Its piece.
 */
const fractionOf = (text: string): PieceOf<"fraction"> => {
  const [top, bottom] = text.split("/");
  const denominator = Number(bottom);
  const half = denominator === 2;
  const part = half
    ? "half"
    : ordinalWords(denominator).replace(LEADING_ONE, "").replaceAll(" ", HYPHEN);

  return {
    denominator,
    kind: "fraction",
    many: half ? "halves" : `${part}s`,
    numerator: Number(top),
    one: part,
  };
};

/**
 * Build an exponent's piece, its power read from its superscript digits, or the letter a
 * superscript letter writes ({@link SUPERSCRIPT_LETTERS}).
 *
 * @param text The exponent as written.
 * @returns Its piece.
 */
const exponentOf = (text: string): PieceOf<"exponent"> => ({
  kind: "exponent",
  negative: text.startsWith("⁻"),
  power:
    SUPERSCRIPT_LETTERS.get(text) ??
    Number(
      charactersOf(text.replace("⁻", ""))
        .map((digit) => SUPERSCRIPT_DIGITS.get(digit) ?? "")
        .join(""),
    ),
  text,
});

/**
 * Give a written number's value, its thousands' commas aside.
 *
 * @param written The number as written.
 * @returns Its value.
 */
const valueOf = (written: string | undefined): number =>
  Number((written ?? "").replaceAll(",", ""));

/**
 * The piece each named group of {@link PIECE} builds from the text it matched.
 */
const BUILDERS: readonly (readonly [PieceName, Builder])[] = [
  [
    "time",
    (text) => {
      const [hour, minute] = text.split(":");

      return { hour: Number(hour), kind: "time", minute: Number(minute) };
    },
  ],
  [
    "dollars",
    (text) => {
      const [whole, cents] = text.slice(1).trimStart().split(".");

      return { cents, kind: "dollars", text, value: valueOf(whole) };
    },
  ],
  [
    "decimal",
    (text) => {
      const [whole, digits] = text.split(".");

      return { digits: digits ?? "", kind: "decimal", text, whole: valueOf(whole) };
    },
  ],
  ["meridiem", (text) => ({ kind: "meridiem", text })],
  [
    "coefficient",
    (text) => {
      const at = text.search(LETTER);
      return { kind: "coefficient", letters: text.slice(at), value: Number(text.slice(0, at)) };
    },
  ],
  [
    "ordinal",
    (text) => ({ kind: "ordinal", suffix: text.slice(-2), value: valueOf(text.slice(0, -2)) }),
  ],
  ["fraction", fractionOf],
  [
    "number",
    (text) =>
      LEADING_ZERO.test(text)
        ? { kind: "digits", text }
        : { kind: "number", value: valueOf(text), written: text },
  ],
  ["blank", () => ({ kind: "blank" })],
  [
    "sign",
    (text, { at, end, shown }) => ({
      apart: at > 0 && SPACE.test(shown.slice(at - 1, at)),
      kind: "sign",
      sign: MIDDLE_DOTS.has(text) ? "×" : text,
      tight: !SPACE.test(shown.slice(end, end + 1)),
    }),
  ],
  [
    "group",
    (text, { at, shown }) => ({
      around: "words",
      kind: "group",
      mark: text,
      quantity: false,
      tight: at > 0 && !SPACE.test(shown.slice(at - 1, at)),
    }),
  ],
  ["exponent", exponentOf],
  [
    "ratio",
    (text) => ({
      kind: "ratio",
      terms: text.split(":").map((term) => valueOf(term.trim())),
      text,
    }),
  ],
  ["rate", (text) => ({ kind: "rate", text })],
  [
    "file",
    (text) => {
      const at = text.lastIndexOf(".");

      return { extension: text.slice(at + 1), kind: "file", stem: text.slice(0, at) };
    },
  ],
  ["slash", () => ({ kind: "slash" })],
  ["suffix", () => ({ kind: "suffix" })],
  ["prefix", () => ({ kind: "prefix" })],
  ["decade", (text) => ({ kind: "decade", text, year: Number(text.slice(0, -1)) })],
  ["root", (text) => ({ kind: "root", text })],
  ["subscript", (text) => ({ kind: "subscript", text })],
  ["caret", () => ({ kind: "caret" })],
  ["bar", () => ({ kind: "bar", opens: true, quantity: false })],
  [
    "brace",
    (text) => ({
      holds: "fraction",
      kind: "brace",
      over: false,
      part: BRACE_PARTS.get(text) ?? "middle",
      text,
    }),
  ],
  ["segment", (text) => ({ kind: "segment", text })],
  [
    "repeating",
    (text) => {
      const [whole = "", rest = ""] = text.replaceAll(" ", "").split(".");
      const [fixed = "", repeated = ""] = rest.split("‾");

      return { fixed, kind: "repeating", repeated, text, whole };
    },
  ],
  ["symbol", (text) => ({ kind: "symbol", text })],
  ["primed", (text) => ({ kind: "primed", text })],
  ["phrase", (text) => ({ kind: "phrase", text })],
  ["phone", (text) => ({ kind: "phone", text })],
  ["optional", (text) => ({ kind: "optional", text })],
  ["variable", () => ({ kind: "variable" })],
  [
    "hyphen",
    (_, { at, end, shown }) => ({
      kind: "hyphen",
      spaced: SPACE.test(shown.slice(at - 1, at)) || SPACE.test(shown.slice(end, end + 1)),
    }),
  ],
  ["pause", (text) => ({ kind: "pause", text })],
  [
    "word",
    (text, { at, end, shown }) => ({
      afterDigit: at > 0 && DIGIT.test(shown.slice(at - 1, at)),
      flat: DIGIT.test(shown.slice(end, end + 1)),
      kind: "word",
      line: opensLine(shown, at),
      text,
    }),
  ],
  [
    "mark",
    (text, { at, end, shown }) => ({
      glued: end < shown.length && !SPACE.test(shown.slice(end, end + 1)),
      kind: "mark",
      lettered: LETTER.test(shown.slice(end, end + 1)),
      mark: text,
      spaced: at > 0 && SPACE.test(shown.slice(at - 1, at)),
    }),
  ],
];

/**
 * Give the piece one match of {@link PIECE} names, none for white space (the one group
 * {@link BUILDERS} builds nothing of).
 *
 * @param groups The match's groups.
 * @param span Where the match stands.
 * @returns The piece.
 */
const pieceOf = (groups: PieceNames, span: Span): Piece | undefined => {
  for (const [name, build] of BUILDERS) {
    const text = groups[name];
    if (text !== undefined) {
      return build(text, span);
    }
  }

  return undefined;
};

/**
 * Tell whether a piece is a full stop between "in" and a number ("the value of 3 in. 6,315"): a
 * stray mark, which ends no sentence (no sentence ends on "in") and is dropped, so "in" is never
 * inches there; but a number a stop follows, a list's or a paragraph's ("in. 17. Then"), follows a
 * true one. A unit's abbreviating stop written between it and its power ("31.5 in.²", "4 ft.³")
 * is one too: no sentence ends inside a written unit, so the power squares or cubes it; and so is
 * the stop of a unit's abbreviation alone in parentheses ("A unit (in.) is shown."), which ends
 * no sentence either: the group reads as "(in)" does ({@link isAbbreviation}).
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it is one.
 */
const isStrayStop = (pieces: readonly Piece[], at: number): boolean => {
  const piece = pieces[at];
  const next = pieces[at + 1];
  const listed = pieces[at + 2];
  if (piece?.kind !== "mark" || piece.mark !== ".") {
    return false;
  }

  if (next?.kind === "exponent") {
    return piece.glued && !piece.spaced && isMeasured(pieces[at - 1], pieces[at - 2]);
  }

  const unit = pieces[at - 1];
  if (isClosing(next) && unit?.kind === "word" && isOpening(pieces[at - 2])) {
    return READ_UNITS.has(unit.text);
  }

  return (
    lowerOf(pieces[at - 1]) === "in" &&
    (next?.kind === "number" || next?.kind === "decimal") &&
    !(listed?.kind === "mark" && listed.mark === ".")
  );
};

/**
 * Tell whether a rate of two units read ({@link rateUnitsOf}) stands alone in parentheses after a
 * word, the unit a heading or a label measures in ("Speed (km/h)" "Speed, kilometers per hour",
 * "Wind (mi/h)"): a slash between two units' abbreviations is a rate wherever it stands, and in a
 * label's parentheses it names the unit its quantity is given in, said by its units' words, many,
 * as a measure's unit with no count is. A rate before anything else with no number before it is
 * refused ("Speed ft/s", "Find the mph."), a noun or a unit it may be.
 *
 * @param piece The rate.
 * @param around The pieces around it.
 * @returns Whether it does.
 */
const isRateLabel = (piece: PieceOf<"rate">, around: Around): boolean =>
  rateUnitsOf(piece) !== undefined &&
  isOpening(around.before) &&
  around.before?.kind === "group" &&
  around.before.mark === "(" &&
  around.beforeBefore?.kind === "word" &&
  isClosing(around.after);

/**
 * Give the unit an abbreviation opening a group names, in the words a measure says it, one and
 * many, with the place of its last piece: a unit's abbreviation with its stop or none
 * ({@link WORD_UNITS}: "yd.", "mph"), a rate of two such units ({@link rateUnitsOf}: "km/h"
 * "kilometer per hour", "kilometers per hour"), or a degree's sign and its scale ({@link SCALES}:
 * "°F" "degree Fahrenheit", "degrees Fahrenheit"). None where the group opens with anything else.
 *
 * @param pieces The text's pieces.
 * @param from The place of the piece after the group's opening.
 * @returns The unit's words and its last piece's place, or none.
 */
const abbreviatedUnitOf = (
  pieces: readonly Piece[],
  from: number,
): { readonly names: readonly string[]; readonly last: number } | undefined => {
  const [piece, after] = [pieces[from], pieces[from + 1]];
  if (piece?.kind === "word") {
    const names = WORD_UNITS.get(piece.text);
    const stop = after?.kind === "mark" && after.mark === ".";

    return names === undefined ? undefined : { last: stop ? from + 1 : from, names };
  }

  if (piece?.kind === "rate") {
    const units = rateUnitsOf(piece);

    return units === undefined
      ? undefined
      : { last: from, names: units[0].map((name) => `${name} per ${units[1][0]}`) };
  }

  const scale = after?.kind === "word" ? SCALES.get(after.text) : undefined;

  return piece?.kind === "symbol" && piece.text === "°" && scale !== undefined
    ? { last: from + 1, names: ["degree", "degrees"].map((degree) => `${degree} ${scale}`) }
    : undefined;
};

/**
 * Give the places of the pieces of each gloss a text writes: parentheses right after a unit's
 * words, one or many, holding only that unit's abbreviation ({@link abbreviatedUnitOf}: a unit's,
 * with its stop or none, a rate's or a degree's sign and its scale: "yards (yd.)", "miles per hour
 * (mph)", "kilometers per hour (km/h)", "degrees Fahrenheit (°F)"). A gloss writes again what its
 * words said, so it is said as nothing, its parentheses with it ("mark yards (yd.), then feet"
 * "mark yards, then feet"), and its stop ends no sentence: a reader says an abbreviation's
 * expansion once. An abbreviation no unit's list holds glosses nothing ("Doctor (Dr.)", "total
 * (TT)"): its letters may abbreviate the words or say something else, and no closed list tells
 * which.
 *
 * @param pieces The text's pieces.
 * @returns The places.
 */
const glossedOf = (pieces: readonly Piece[]): ReadonlySet<number> => {
  const glossed = new Set<number>();
  for (const [from, opening] of pieces.entries()) {
    const unit =
      opening.kind === "group" && opening.mark === "("
        ? abbreviatedUnitOf(pieces, from + 1)
        : undefined;
    if (unit === undefined) {
      continue;
    }

    const close = pieces[unit.last + 1];
    const glosses = unit.names.some((name) => {
      const names = name.toLowerCase().split(" ");
      const words = pieces.slice(Math.max(0, from - names.length), from);

      return (
        words.length === names.length &&
        words.every((word, place) => word.kind === "word" && lowerOf(word) === names[place])
      );
    });
    if (close?.kind === "group" && close.mark === ")" && glosses) {
      for (let place = from; place <= unit.last + 1; place += 1) {
        glossed.add(place);
      }
    }
  }

  return glossed;
};

/**
 * The facts of a text's sentences, worked out in one pass over its pieces ({@link factsOf}) and
 * shared by every rule that asks them, so no number and no "a" scans its text again: each
 * sentence's pieces' places, the sentence each place is in, and for each sentence whether it holds
 * a word, how many of its pieces leave it no prose ({@link isProseBeside}) and the last place in it
 * of a count before a noun ({@link countsNoun}).
 */
interface TextFacts {
  readonly sentences: readonly (readonly number[])[];
  readonly sentenceAt: readonly (number | undefined)[];
  readonly worded: readonly boolean[];
  readonly unprose: readonly number[];
  readonly lastCount: readonly number[];
}

/**
 * The facts of each text's pieces already worked out, so each is worked out once.
 */
const FACTS = new WeakMap<readonly Piece[], TextFacts>();

/**
 * Give the facts of a text's sentences ({@link TextFacts}), worked out once for its pieces: the
 * sentences cut at each mark that ends one.
 *
 * @param pieces The text's pieces.
 * @returns Its facts.
 */
const factsOf = (pieces: readonly Piece[]): TextFacts => {
  const known = FACTS.get(pieces);
  if (known !== undefined) {
    return known;
  }

  const sentences: number[][] = [[]];
  const sentenceAt: (number | undefined)[] = [];
  const worded = [false];
  const unprose = [0];
  const lastCount = [-1];
  for (const [at, piece] of pieces.entries()) {
    if (piece.kind === "mark" && SENTENCE_ENDS.has(piece.mark)) {
      sentenceAt.push(undefined);
      sentences.push([]);
      worded.push(false);
      unprose.push(0);
      lastCount.push(-1);
    } else {
      const index = sentences.length - 1;
      sentenceAt.push(index);
      sentences[index]?.push(at);
      worded[index] = worded[index] === true || piece.kind === "word";
      unprose[index] = (unprose[index] ?? 0) + (isProseBeside(pieces, at) ? 0 : 1);
      lastCount[index] = countsNoun(pieces, at) ? at : (lastCount[index] ?? -1);
    }
  }
  const facts = { lastCount, sentenceAt, sentences, unprose, worded };
  FACTS.set(pieces, facts);

  return facts;
};

/**
 * Cut a text's pieces into sentences, at each mark that ends one ({@link factsOf}).
 *
 * @param pieces The text's pieces.
 * @returns Each sentence's pieces' places.
 */
const sentencesOf = (pieces: readonly Piece[]): readonly (readonly number[])[] =>
  factsOf(pieces).sentences;

/**
 * Tell whether a sentence asks a count of a place's units: a blank before "tens" (or ones,
 * hundreds, thousands), "how many (groups of) tens", "the number of tens", "as tens".
 *
 * @param pieces The text's pieces.
 * @param sentence The sentence's pieces' places.
 * @returns Whether it asks one.
 */
const countsUnits = (pieces: readonly Piece[], sentence: readonly number[]): boolean =>
  sentence.some((at) => {
    const [each, next, after] = [pieces[at], lowerOf(pieces[at + 1]), lowerOf(pieces[at + 2])];
    const word = lowerOf(each);

    return (
      (each?.kind === "blank" && PLACES.has(next)) ||
      (word === "how" &&
        next === "many" &&
        (PLACES.has(after) ||
          (after === "groups" &&
            lowerOf(pieces[at + 3]) === "of" &&
            PLACES.has(lowerOf(pieces[at + 4]))))) ||
      ((word === "number" || word === "as") &&
        (PLACES.has(next) || (next === "of" && PLACES.has(after))))
    );
  });

/**
 * Tell whether a sentence holds a digit, a number below ten.
 *
 * @param pieces The text's pieces.
 * @param sentence The sentence's pieces' places.
 * @returns Whether it does.
 */
const holdsDigit = (pieces: readonly Piece[], sentence: readonly number[]): boolean =>
  sentence.some((each) => {
    const piece = pieces[each];

    return piece?.kind === "number" && piece.value < 10;
  });

/**
 * Tell whether a sentence's piece starts "the value of (the) 7" before "in" or the sentence's end.
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it does.
 */
const isValueOfDigit = (pieces: readonly Piece[], at: number): boolean => {
  const the = lowerOf(pieces[at + 2]) === "the" ? 1 : 0;
  const digit = pieces[at + 2 + the];
  const after = pieces[at + 3 + the];

  return (
    lowerOf(pieces[at]) === "value" &&
    lowerOf(pieces[at + 1]) === "of" &&
    digit?.kind === "number" &&
    digit.value < 10 &&
    (lowerOf(after) === "in" || isMarkOrEnd(after))
  );
};

/**
 * Tell whether a sentence asks a digit: it names a digit and a place or a value, "the place value
 * of", "which place" or a blank's place ("the 7 is in the __ place"), a digit's worth ("What is the
 * 7 worth?"), or "the value of (the) 7" before "in" or its end.
 *
 * @param pieces The text's pieces.
 * @param sentence The sentence's pieces' places.
 * @returns Whether it asks one.
 */
const asksDigit = (pieces: readonly Piece[], sentence: readonly number[]): boolean => {
  const words = sentence.map((at) => lowerOf(pieces[at]));
  if (
    words.some((word) => word === "digit" || word === "digits") &&
    words.some((word) => PLACES.has(word) || DIGIT_PLACES.has(word))
  ) {
    return true;
  }

  return sentence.some((at) => {
    const [word, next] = [lowerOf(pieces[at]), lowerOf(pieces[at + 1])];

    return (
      (word === "place" && next === "value" && lowerOf(pieces[at + 2]) === "of") ||
      ((word === "which" || word === "what") && next === "place") ||
      (pieces[at]?.kind === "blank" && next === "place") ||
      (word === "worth" && holdsDigit(pieces, sentence)) ||
      isValueOfDigit(pieces, at)
    );
  });
};

/**
 * Tell whether a number is the one a digit is asked of: "the 4 in 641", "the 4 worth in 641", "the
 * digit 2 in the number 7,125.6".
 *
 * @param pieces The text's pieces.
 * @param at The number's place.
 * @returns Whether it is.
 */
const isDigitAsked = (pieces: readonly Piece[], at: number): boolean => {
  const before = (back: number): Piece | undefined => pieces[at - back];
  const inAt = 1 + (lowerOf(before(1)) === "number" && lowerOf(before(2)) === "the" ? 2 : 0);
  const back = [inAt + 1, inAt + 2, inAt + 3].find((each) => before(each)?.kind === "number");
  if (back === undefined || lowerOf(before(inAt)) !== "in") {
    return false;
  }

  const digit = before(back);
  const lead = lowerOf(before(back + 1));

  return (
    Array.from({ length: back - inAt - 1 }, (_, k) => inAt + 1 + k).every(
      (between) => before(between)?.kind === "word",
    ) &&
    digit?.kind === "number" &&
    digit.value < 10 &&
    (lead === "the" || (lead === "digit" && DIGIT_LEADS.has(lowerOf(before(back + 2)))))
  );
};

/**
 * Give the text's pieces with each number whose digits or units it asks about said digit by digit,
 * so its words never name the answer:
 *
 * - **The number asked.** A sentence asks a count of a place's units where it holds a blank before
 *   "tens" (or ones, hundreds, thousands), "how many tens", "the number of tens" or "as tens"; the
 *   numbers it asks about are its numbers of ten or more and its decimals, but a multiplier ("10
 *   times"); and a number of ten or more counted in a place's units ("500 ones") in a text that
 *   asks.
 * - **The number a digit is asked of.** A sentence asks a digit where it names a digit and a place or
 *   a value ("Which digit is in the hundreds place of 3,184?"), "the place value of", "which
 *   place", a blank's place, a digit's worth, or "the value of (the) 7"; where it names the digit,
 *   every number of the text holding that digit is asked, wherever it stands ("Look at 271. What is
 *   the value of the 7?"); where it names none, its numbers.
 * - **The digit asked** ("the 4 in 4,512", "the 4 worth in 641", "the digit 2 in the number
 *   7,125.6"): its number.
 * - **One number.** Where a text asks a count of units in a sentence that names no number, and the
 *   text names exactly one number of ten or more, that number ("Look at 60. How many tens?").
 * - **Every time.** A number asked is said digit by digit wherever the text shows it, so one text
 *   never names it two ways.
 *
 * @param pieces The text's pieces.
 * @returns They, the numbers asked as digits.
 */
const askedOf = (pieces: readonly Piece[]): readonly Piece[] => {
  const asks = pieces.some(
    (each, place) =>
      each.kind === "blank" ||
      lowerOf(each) === "what" ||
      (lowerOf(each) === "how" && lowerOf(pieces[place + 1]) === "many"),
  );
  const isAskable = (at: number): boolean => {
    const piece = pieces[at];

    return (
      ((piece?.kind === "number" && piece.value >= 10) || piece?.kind === "decimal") &&
      lowerOf(pieces[at + 1]) !== "times"
    );
  };
  const sentences = sentencesOf(pieces);
  const counting = sentences.filter((sentence) => countsUnits(pieces, sentence));
  const digitAsking = sentences.filter((sentence) => asksDigit(pieces, sentence));
  const named = placesOf(pieces).filter(isAskable);
  const digits = digitAsking.flatMap((sentence) =>
    sentence.flatMap((at): readonly string[] => {
      const [piece, next] = [pieces[at], lowerOf(pieces[at + 1])];

      return piece?.kind === "number" && piece.value < 10 && !PLACES.has(next) && next !== "times"
        ? [`${piece.value}`]
        : [];
    }),
  );
  const holding = named.filter((at) =>
    digits.some((digit) => digitsOf(pieces[at]).includes(digit)),
  );
  const countingAsked = counting.flatMap((sentence) => sentence.filter(isAskable));
  const askedIn =
    digits.length > 0
      ? [...holding, ...countingAsked]
      : [...counting, ...digitAsking].flatMap((sentence) => sentence.filter(isAskable));
  const asking = counting.length > 0 || digitAsking.length > 0;
  const lone = asking && askedIn.length === 0 && named.length === 1 ? named : [];
  const counted = placesOf(pieces).filter((at) => {
    const piece = pieces[at];

    return (
      (piece?.kind === "number" &&
        piece.value >= 10 &&
        asks &&
        COUNTED_PLACES.has(lowerOf(pieces[at + 1]))) ||
      isDigitAsked(pieces, at)
    );
  });
  const values = new Set([...askedIn, ...lone, ...counted].map((at) => digitsOf(pieces[at])));

  return pieces.map((piece) =>
    (piece.kind === "number" || piece.kind === "decimal") && values.has(digitsOf(piece))
      ? { kind: "digits", text: digitsOf(piece) }
      : piece,
  );
};

/**
 * Tell whether a group is a unit's abbreviation after a word or its square ("length (cm)",
 * "area (cm²)"), never a letter alone written against a letter alone and set equal to something,
 * a function's name and its variable ("p(m) = 2m").
 *
 * @param opening The group's opening symbol.
 * @param before The piece before the group.
 * @param inner The pieces it holds.
 * @param after The piece after its closing symbol.
 * @returns Whether it is.
 */
const isAbbreviation = (
  opening: PieceOf<"group">,
  before: Piece | undefined,
  inner: readonly Piece[],
  after: Piece | undefined,
): boolean => {
  const [unit, power] = inner;
  const named =
    opening.tight &&
    isLoneLetter(unit) &&
    isLoneLetter(before) &&
    after?.kind === "sign" &&
    after.sign === "=";

  return (
    unit?.kind === "word" &&
    READ_UNITS.has(unit.text) &&
    (inner.length === 1 || (inner.length === 2 && power?.kind === "exponent")) &&
    (before?.kind === "word" || before?.kind === "exponent") &&
    !named
  );
};

/**
 * Tell whether a group is a function's argument: right after "f", "g" or "h", or a capital before
 * one term ("M(n)"); right after a letter that may name a function raised to the power minus one,
 * alone or a coefficient's last ({@link isFunctionLetter}: "f⁻¹(x)", "F⁻¹(x + 1)", "2g⁻¹(3)"), the
 * argument of the function's inverse.
 *
 * @param opening The group's opening symbol.
 * @param before The piece before it.
 * @param beforeBefore The piece before that.
 * @param inner The pieces it holds.
 * @returns Whether it is.
 */
const isArgument = (
  opening: PieceOf<"group">,
  before: Piece | undefined,
  beforeBefore: Piece | undefined,
  inner: readonly Piece[],
): boolean =>
  opening.tight &&
  opening.mark === "(" &&
  ((before?.kind === "word" &&
    (FUNCTIONS.has(before.text) ||
      (CAPITAL.test(before.text) &&
        isLoneLetter(before) &&
        inner.length === 1 &&
        isTerm(inner[0])))) ||
    (isInverse(before) && isFunctionLetter(raisedLetterOf(beforeBefore))));

/**
 * Tell whether pieces are one coordinate of a point: one term ("2", "x", "3/4"), or a number set
 * apart before a lone letter it multiplies ("3/4 s").
 *
 * @param side The pieces.
 * @returns Whether they are.
 */
const isCoordinate = (side: readonly Piece[]): boolean => {
  const [first, second] = side;

  return (
    (side.length === 1 && isTerm(first)) ||
    (side.length === 2 && isOf(first, NUMERALS) && isLoneLetter(second))
  );
};

/**
 * Tell whether a group holds mathematics: a sign, a blank or a structure of mathematics; a point
 * ("(2, 3)", "(3/4 s, 3/4 t)", two coordinates, {@link isCoordinate}); or it is multiplied, written
 * right after an operand, after a stacked fraction, or raised to a power.
 *
 * @param opening The group's opening symbol.
 * @param before The piece before it.
 * @param inner The pieces it holds.
 * @param after The piece after it.
 * @returns Whether it does.
 */
const isMathematics = (
  opening: PieceOf<"group">,
  before: Piece | undefined,
  inner: readonly Piece[],
  after: Piece | undefined,
): boolean => {
  const commas = inner.filter((each) => each.kind === "mark" && each.mark === ",").length;
  const comma = inner.findIndex((each) => each.kind === "mark" && each.mark === ",");

  return (
    inner.some((each) => MATHEMATICAL.has(each.kind)) ||
    (commas === 1 && isCoordinate(inner.slice(0, comma)) && isCoordinate(inner.slice(comma + 1))) ||
    (opening.tight && isOperand(before)) ||
    before?.kind === "brace" ||
    after?.kind === "exponent"
  );
};

/**
 * The kinds of piece a named function's name may carry before its argument: a power or a
 * logarithm's base.
 */
const RAISED: ReadonlySet<Kind> = new Set(["exponent", "subscript"]);

/**
 * The kinds of piece but a term an interval's endpoint may hold ({@link isEndpoint}): an
 * operation's sign, a root, a bar, a group, a power, a subscript, a named function and a
 * coefficient.
 */
const ENDPOINT_KINDS: ReadonlySet<Kind> = new Set([
  "sign",
  "root",
  "bar",
  "group",
  "exponent",
  "subscript",
  "function",
  "coefficient",
]);

/**
 * Tell whether pieces are one operand an interval's endpoint may be: a term or a sign on one
 * ({@link isAtom}), or terms, an operation's signs, roots, absolute values, powers, subscripts,
 * named functions and the groups they hold, no word of two or more letters, no mark and no
 * relation ("√2", "|a|", "f(0)", "2√3"; never "see above").
 *
 * @param pieces The pieces.
 * @returns Whether they are.
 */
const isEndpoint = (pieces: readonly Piece[]): boolean =>
  isAtom(pieces) ||
  (pieces.length > 0 &&
    pieces.every(
      (each) =>
        isTerm(each) ||
        (isOf(each, ENDPOINT_KINDS) && !(each.kind === "sign" && !OPERATIONS.has(each.sign))),
    ));

/**
 * Give the place of the one comma a group's pieces hold outside any group inside them, or none
 * where they hold none or more.
 *
 * @param inner The pieces the group holds.
 * @returns Its place, or none.
 */
const lonelyCommaOf = (inner: readonly Piece[]): number | undefined => {
  let depth = 0;
  const commas: number[] = [];
  for (const [at, each] of inner.entries()) {
    if (each.kind === "group") {
      depth += isOpening(each) ? 1 : -1;
    } else if (depth === 0 && each.kind === "mark" && each.mark === ",") {
      commas.push(at);
    }
  }

  return commas.length === 1 ? commas[0] : undefined;
};

/**
 * Tell whether a group's pieces are an interval's endpoints, one of them infinity, or either where
 * a union's sign stands beside the group ({@link isUnited}: "(a, b) ∪ (c, ∞)", so the two halves
 * of one union read alike), the group is half-open ({@link isHalfOpen}: "[0, 4π)") or the word
 * "interval" stands right before it ("the interval (−3, 9)", "the interval [2, 7]"): an endpoint,
 * a comma and an endpoint, each an operand ({@link isEndpoint}: "(−∞, 7)", "[2, ∞)", "(√2, ∞)",
 * "(f(0), ∞)"); whether a text says it is one is {@link unsaidOf}'s. With none of these, two
 * finite ends in parentheses may be a point and in brackets a row ("(−3, 9)", "[2, 7]"), and keep
 * their symbols.
 *
 * @param inner The pieces the group holds.
 * @param united Whether a union's sign stands beside the group.
 * @param halfOpen Whether the group is half-open.
 * @param named Whether the word "interval" stands right before it ({@link INTERVAL_NOUNS}).
 * @returns Whether they are.
 */
const isInterval = (
  inner: readonly Piece[],
  united: boolean,
  halfOpen: boolean,
  named: boolean,
): boolean => {
  const comma = lonelyCommaOf(inner);
  if (comma === undefined) {
    return false;
  }

  const [left, right] = [inner.slice(0, comma), inner.slice(comma + 1)];

  return (
    isEndpoint(left) &&
    isEndpoint(right) &&
    (united || halfOpen || named || [...left, ...right].some(isInfinity))
  );
};

/**
 * Tell whether a group opens with a bracket and closes with a parenthesis or the other way ("[0,
 * 4π)", "(−2, 7]"): no list, point or other group mixes them, so holding two endpoints it is a
 * half-open interval, said with no word to say it is one.
 *
 * @param opening The group's opening symbol.
 * @param closing Its closing symbol.
 * @returns Whether it does.
 */
const isHalfOpen = (opening: string, closing: string): boolean =>
  ENDPOINTS.has(opening) && ENDPOINTS.has(closing) && CLOSING.get(opening) !== closing;

/**
 * Tell whether infinity stands in a group right beside a union's sign ("(a, b) ∪ (c, ∞)"): a union
 * holding an endpoint at infinity is one of intervals, as no point or list is.
 *
 * @param pieces The text's pieces.
 * @returns Whether it does.
 */
const isUnionUnbounded = (pieces: readonly Piece[]): boolean => {
  const open: number[] = [];
  const unbounded = new Set<number>();
  for (const [at, each] of pieces.entries()) {
    if (isOpening(each)) {
      open.push(at);
    } else if (isClosing(each)) {
      const from = open.pop();
      if (from !== undefined && isInfinityHeld(pieces, from, at)) {
        unbounded.add(from).add(at);
      }
    }
  }

  return pieces.some(
    (each, at) =>
      each.kind === "sign" && each.sign === "∪" && (unbounded.has(at - 1) || unbounded.has(at + 1)),
  );
};

/**
 * Tell whether a union's sign stands right before a group's opening or right after its close, in a
 * text with a word that says it holds intervals ({@link INTERVALS}: "The domain is (a, b) ∪ (c,
 * ∞).") or a union with infinity in it ({@link isUnionUnbounded}: "(a, b) ∪ (c, ∞)"); with
 * neither, a group without infinity is read as written, as at main.
 *
 * @param pieces The text's pieces.
 * @param from The group's opening symbol's place.
 * @param at Its closing symbol's place.
 * @returns Whether it does.
 */
const isUnited = (pieces: readonly Piece[], from: number, at: number): boolean =>
  [pieces[from - 1], pieces[at + 1]].some((each) => each?.kind === "sign" && each.sign === "∪") &&
  (pieces.some((each) => INTERVALS.has(lowerOf(each))) || isUnionUnbounded(pieces));

/**
 * The words that join a probability's events ("P(R and S)", "P(R or S)").
 */
const JOINED_EVENTS: ReadonlySet<string> = new Set(["and", "or"]);

/**
 * Tell whether a group holds events joined: capitals alone, two or more, each next two joined by
 * "and" or "or" ({@link JOINED_EVENTS}: "R and S"), what no point's coordinates and no function's
 * argument are.
 *
 * @param inner The pieces the group holds.
 * @returns Whether it does.
 */
const isJoinedEvents = (inner: readonly Piece[]): boolean =>
  inner.length > 1 &&
  inner.length % 2 === 1 &&
  inner.every(
    (each, at) =>
      each.kind === "word" &&
      (at % 2 === 0 ? LONE_CAPITAL.test(each.text) : JOINED_EVENTS.has(each.text)),
  );

/**
 * Tell whether a group is a probability's events: right after a capital "P", tight, holding a bar
 * between two events, each a word, a term or a run of them ("P(C | D)", "P(rain | clouds)"), or
 * events joined ({@link isJoinedEvents}: "P(R and S)"); or one event in a text where another such
 * group gives "P" its meaning ("P(C | D) = P(C)").
 *
 * @param pieces The text's pieces.
 * @param opening The group's opening symbol.
 * @param before The piece before it.
 * @param inner The pieces it holds.
 * @returns Whether it is.
 */
const isProbability = (
  pieces: readonly Piece[],
  opening: PieceOf<"group">,
  before: Piece | undefined,
  inner: readonly Piece[],
): boolean => {
  const bar = inner.findIndex((each) => each.kind === "bar");
  const events = bar < 0 ? [inner] : [inner.slice(0, bar), inner.slice(bar + 1)];
  const given = placesOf(pieces).some((at) => {
    const [name, group, event, sign] = pieces.slice(at, at + 4);

    return (
      name?.kind === "word" &&
      name.text === PROBABILITY &&
      group?.kind === "group" &&
      group.tight &&
      event !== undefined &&
      sign?.kind === "bar"
    );
  });

  return (
    opening.tight &&
    opening.mark === "(" &&
    before?.kind === "word" &&
    before.text === PROBABILITY &&
    (bar > 0 || given || isJoinedEvents(inner)) &&
    events.every(
      (event) => event.length > 0 && event.every((each) => each.kind === "word" || isTerm(each)),
    )
  );
};

/**
 * Tell whether a piece is a set's closing brace, which says the pause a group before it would.
 *
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isSetClose = (piece: Piece | undefined): boolean =>
  piece?.kind === "brace" && piece.part === "close" && piece.holds === "set";

/**
 * Tell what a group holds: a root's radicand right after a root; a named function's argument right
 * after it or its power or base; a power right after a caret; a vector's components in angle
 * brackets; an interval ({@link isInterval}); a probability's events ({@link isProbability}); a
 * unit's abbreviation
 * ({@link isAbbreviation}); words where it opens apart and holds a word and an equation ("(rule: y
 * = 2x)"); a function's argument ({@link isArgument}); mathematics ({@link isMathematics}); words
 * else ("(2 marks)", "(1, 2, 3, 4)", a list the screen sets apart).
 *
 * @param pieces The text's pieces.
 * @param opening The group's opening symbol.
 * @param from Its place.
 * @param at The closing symbol's place.
 * @returns What it holds.
 */
const aroundOf = (
  pieces: readonly Piece[],
  opening: PieceOf<"group">,
  from: number,
  at: number,
): Grouped => {
  const before = pieces[from - 1];
  const inner = pieces.slice(from + 1, at);
  const [first] = inner;
  if (before?.kind === "root") {
    return "radicand";
  }

  if (
    before?.kind === "function" ||
    (isOf(before, RAISED) && pieces[from - 2]?.kind === "function")
  ) {
    return "function";
  }

  if (before?.kind === "caret") {
    return "power";
  }

  if (opening.mark === "⟨") {
    return "vector";
  }

  const closing = pieces[at];
  const halfOpen = closing?.kind === "group" && isHalfOpen(opening.mark, closing.mark);
  if (
    isInterval(inner, isUnited(pieces, from, at), halfOpen, INTERVAL_NOUNS.has(lowerOf(before)))
  ) {
    return "interval";
  }

  if (isProbability(pieces, opening, before, inner)) {
    return "probability";
  }

  if (isAbbreviation(opening, before, inner, pieces[at + 1])) {
    return "abbreviation";
  }

  if (
    !opening.tight &&
    first?.kind === "word" &&
    !isLoneLetter(first) &&
    inner.some((each) => each.kind === "sign" && each.sign === "=")
  ) {
    return "words";
  }

  if (isArgument(opening, before, pieces[from - 2], inner)) {
    return "argument";
  }

  if (spanOfYearsOf(pieces, from + 1) === from) {
    return "words";
  }

  return isMathematics(opening, before, inner, pieces[at + 1]) ? "mathematics" : "words";
};

/**
 * The pieces a group nested after an operation's sign may hold and be mathematics: numbers in any
 * form, signs, powers and the italic letter (a letter alone counts too), and so every group around
 * it; a word anywhere in them ("(5 × (apples))", "(Note: 6 × (1/8))") keeps the group words',
 * refused inside another.
 */
const OPERANDS: ReadonlySet<Kind> = new Set([
  "number",
  "digits",
  "decimal",
  "fraction",
  "coefficient",
  "sign",
  "exponent",
  "variable",
]);

/**
 * Tell whether a grouping symbol closes the one open: its own partner, or for a half-open interval
 * ({@link isHalfOpen}, {@link isInterval}) a parenthesis or a bracket either way ("[2, ∞)", "[0,
 * 4π)").
 *
 * @param opening The open symbol.
 * @param closing The closing one.
 * @param inner The pieces between them.
 * @returns Whether it does.
 */
const isPartner = (opening: string, closing: string, inner: readonly Piece[]): boolean =>
  CLOSING.get(opening) === closing ||
  (isHalfOpen(opening, closing) && isInterval(inner, false, true, false));

/**
 * Tell whether a group holds infinity's sign itself, not inside a group it holds.
 *
 * @param pieces The text's pieces.
 * @param from The group's opening symbol's place.
 * @param at Its closing symbol's place.
 * @returns Whether it does.
 */
const isInfinityHeld = (pieces: readonly Piece[], from: number, at: number): boolean => {
  let depth = 0;
  for (const each of pieces.slice(from + 1, at)) {
    if (each.kind === "group") {
      depth += isOpening(each) ? 1 : -1;
    } else if (depth === 0 && isInfinity(each)) {
      return true;
    }
  }

  return false;
};

/**
 * The prepositions a stretch of the number line is taken over ("On (−∞, −5)", "over (8, ∞)"):
 * before a group whose endpoint infinity is, it can only be that interval.
 */
const SPANNING: ReadonlySet<string> = new Set(["on", "over"]);

/**
 * Tell whether an interval's group says it is one by where it stands, with no word naming it: a
 * union's side ("(−∞, 7) ∪ (9, ∞)"; a union joins sets, never a point or a list), after a word a
 * span is taken over ({@link SPANNING}: "On (−∞, −5) the curve falls"), or the whole of
 * its text but its marks ("(−∞, 8)" as an answer's choice; a point's coordinate or a list's entry
 * is never infinity, so a group whose endpoint infinity is, standing alone, is the interval it
 * writes).
 *
 * @param pieces The text's pieces.
 * @param from The group's opening symbol's place.
 * @param at Its closing symbol's place.
 * @returns Whether it does.
 */
const isIntervalSettled = (pieces: readonly Piece[], from: number, at: number): boolean => {
  const isUnion = (piece: Piece | undefined): boolean =>
    piece?.kind === "sign" && piece.sign === "∪";

  return (
    isUnion(pieces[from - 1]) ||
    isUnion(pieces[at + 1]) ||
    SPANNING.has(lowerOf(pieces[from - 1])) ||
    [...pieces.slice(0, from), ...pieces.slice(at + 1)].every((each) => each.kind === "mark")
  );
};

/**
 * Tell whether a group's close ends a stretch a preposition takes over ({@link SPANNING}: "On
 * (−∞, −5) the curve falls"): a phrase fronting its clause or closing it, a pause after it.
 *
 * @param pieces The text's pieces.
 * @param at The closing symbol's place.
 * @returns Whether it does.
 */
const isSpanClose = (pieces: readonly Piece[], at: number): boolean => {
  let depth = 0;
  for (let place = at - 1; place >= 0; place -= 1) {
    const each = pieces[place];
    if (isClosing(each)) {
      depth += 1;
    } else if (isOpening(each)) {
      if (depth === 0) {
        return SPANNING.has(lowerOf(pieces[place - 1]));
      }

      depth -= 1;
    }
  }

  return false;
};

/**
 * Tell whether a pair of angle brackets holds numbers alone, a comma between each, each signed or
 * not ("⟨5, 6, 9⟩", "⟨−8, 2⟩"): a vector's components by the notation itself (an inner product's
 * brackets hold vectors' names, "⟨u, v⟩", and a sequence's in school mathematics are braces or
 * parentheses), so no word "vector" need say it.
 *
 * @param inner The pieces the brackets hold.
 * @returns Whether they are.
 */
const isNumbersOnly = (inner: readonly Piece[]): boolean => {
  const entries: Piece[][] = [[]];
  for (const each of inner) {
    if (each.kind === "mark" && each.mark === ",") {
      entries.push([]);
    } else {
      entries.at(-1)?.push(each);
    }
  }

  return (
    entries.length >= 2 &&
    entries.every((entry) => {
      const [first, second] = entry;
      const numeral = (piece: Piece | undefined): boolean =>
        piece?.kind === "number" || piece?.kind === "decimal" || piece?.kind === "fraction";

      return (
        (entry.length === 1 && numeral(first)) ||
        (entry.length === 2 && first?.kind === "sign" && MINUS.has(first.sign) && numeral(second))
      );
    })
  );
};

/**
 * Give the character a group's reading is refused at, or none where it is said: infinity a group
 * holds ({@link isInfinityHeld}) unless the group is an interval and the text has a word that says
 * it is one ({@link INTERVALS}), the group is half-open ({@link isHalfOpen}: "[4, ∞)") or where it
 * stands settles it ({@link isIntervalSettled}: "(−∞, 6) ∪ (8, ∞)"): in any other group, or with
 * none of these, it may be a point, a list or a limit's end, and is said only as an interval's
 * endpoint; a vector's angle bracket with no word "vector" before it, where it may be an inner
 * product or a sequence.
 *
 * @param pieces The text's pieces.
 * @param around What the group holds.
 * @param from The group's opening symbol's place.
 * @param at Its closing symbol's place.
 * @returns The character, or none.
 */
const unsaidOf = (
  pieces: readonly Piece[],
  around: Grouped,
  from: number,
  at: number,
): string | undefined => {
  const [opening, closing] = [pieces[from], pieces[at]];
  if (
    around === "interval"
      ? !pieces.some((each) => INTERVALS.has(lowerOf(each))) &&
        !(
          opening?.kind === "group" &&
          closing?.kind === "group" &&
          isHalfOpen(opening.mark, closing.mark)
        ) &&
        !isIntervalSettled(pieces, from, at)
      : isInfinityHeld(pieces, from, at)
  ) {
    return INFINITY;
  }

  return around === "vector" &&
    !pieces
      .slice(0, from)
      .some(
        (each) => VECTORS.has(lowerOf(each)) || (each.kind === "formula" && each.formula.vector),
      ) &&
    !isNumbersOnly(pieces.slice(from + 1, at))
    ? "⟨"
    : undefined;
};

/**
 * Tell each pair of grouping symbols what it holds ({@link aroundOf}), a group inside another
 * right after an operation's sign mathematics where it and every group around it hold numbers and
 * signs only ({@link OPERANDS}: "(3 × (1/8))", an operand nested), or refuse the
 * text at a
 * symbol with no partner, closed by the other kind, holding nothing, holding words inside another
 * group, or holding only a list of numbers (a list the screen sets apart or a point, read two
 * ways).
 *
 * @param shown The text.
 * @param pieces Its pieces.
 * @returns They, each group told, or the refusal.
 */
const groupedOf = (shown: string, pieces: readonly Piece[]): Told => {
  const grouped: Piece[] = [...pieces];
  const open: number[] = [];
  for (const [at, piece] of pieces.entries()) {
    if (piece.kind !== "group") {
      continue;
    }

    if (CLOSING.has(piece.mark)) {
      open.push(at);
      continue;
    }

    const from = open.pop();
    const opening = from === undefined ? undefined : pieces[from];
    if (
      from === undefined ||
      opening?.kind !== "group" ||
      !isPartner(opening.mark, piece.mark, pieces.slice(from + 1, at)) ||
      at === from + 1
    ) {
      return refused(shown, piece.mark);
    }

    const inner = pieces.slice(from + 1, at);
    const operated = pieces[from - 1];
    const told = aroundOf(pieces, opening, from, at);
    const unsaid = unsaidOf(pieces, told, from, at);
    if (unsaid !== undefined) {
      return refused(shown, unsaid);
    }

    if (told === "probability") {
      const bar = inner.findIndex((each) => each.kind === "bar");
      grouped[from + 1 + bar] = { apart: true, kind: "sign", sign: GIVEN, tight: false };
    }
    const around =
      told === "words" &&
      open.length > 0 &&
      operated?.kind === "sign" &&
      OPERATIONS.has(operated.sign) &&
      pieces
        .slice((open[0] ?? from) + 1, at)
        .every((each) => isOf(each, OPERANDS) || isLoneLetter(each) || each.kind === "group")
        ? "mathematics"
        : told;
    const listed = inner.every(
      (each) => each.kind === "number" || (each.kind === "mark" && each.mark === ","),
    );
    if (around === "words" && (open.length > 0 || listed)) {
      return refused(shown, piece.mark);
    }

    const listMark = QUANTITY_GROUPS.has(around) ? listMarkOf(inner) : undefined;
    if (listMark !== undefined) {
      return refused(shown, listMark);
    }

    if (around === "argument" && !isOperated(inner) && !isTermEnded(pieces, at)) {
      return refused(shown, piece.mark);
    }

    const quantity =
      around === "power" || around === "argument"
        ? isOperated(inner)
        : (around === "radicand" || around === "function") &&
          !isAtom(inner) &&
          !(around === "function" && isAngleAtom(inner));
    grouped[from] = { ...opening, around, quantity };
    grouped[at] = { ...piece, around, quantity };
  }
  const unclosed = open.at(-1);
  if (unclosed === undefined) {
    return { ok: true, pieces: grouped };
  }

  const piece = pieces[unclosed];

  return refused(shown, piece?.kind === "group" ? piece.mark : "(");
};

/**
 * Give the letter that is a variable in both cases in a text ("x + X"), whose two letters no voice
 * tells apart.
 *
 * @param pieces The text's pieces.
 * @returns The capital, or none.
 */
const twiceOf = (pieces: readonly Piece[]): string | undefined => {
  const variables = pieces.flatMap((piece, at): readonly string[] => {
    if (piece.kind === "variable") {
      return ["a"];
    }

    return piece.kind === "word" &&
      isLoneLetter(piece) &&
      (pieces[at - 1]?.kind === "sign" || pieces[at + 1]?.kind === "sign")
      ? [piece.text]
      : [];
  });

  return variables.find(
    (letter) => letter !== letter.toLowerCase() && variables.includes(letter.toLowerCase()),
  );
};

/**
 * Tell whether a text's "a" is the variable in one place and unsettled in another ("Let a be a
 * number."), where the article and the letter are never guessed apart.
 *
 * @param pieces The text's pieces.
 * @returns Whether it is.
 */
const isAmbiguousA = (pieces: readonly Piece[]): boolean => {
  const roles = new Set(
    pieces.flatMap((piece, at): readonly boolean[] => {
      if (piece.kind === "variable") {
        return [true];
      }

      return piece.kind === "word" && piece.text === "a" ? [isVariableA(pieces, at)] : [];
    }),
  );

  return roles.has(true) && roles.has(false);
};

/**
 * Tell whether a lone "a" ends a text after a word, nothing after it and no word before it that
 * makes it the variable ("let", "value of"): the article of a phrase the text breaks off, a line
 * that runs on ("Knit a") or a stem its choices complete ("… shows a"), or a variable that ends a
 * sentence without its mark ("Solve for a"), read two ways and refused.
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it does.
 */
const isBrokenOffA = (pieces: readonly Piece[], at: number): boolean => {
  const [piece, before] = [pieces[at], pieces[at - 1]];

  return (
    piece?.kind === "word" &&
    piece.text === "a" &&
    at === pieces.length - 1 &&
    before?.kind === "word" &&
    lowerOf(before) !== "let" &&
    !(lowerOf(before) === "of" && lowerOf(pieces[at - 2]) === "value")
  );
};

/**
 * Tell whether a lone "a" ends a line of verse the next line runs on from in a phrase a determiner
 * already opens ("the long a\nsound", "the letter a\nin", "my a\nis"): the article never follows
 * its phrase's determiner, so the "a" may name the letter, or open a second phrase ("the dog a\n
 * bone"), read two ways and refused. After a word no determiner opens ("Hum a\nlong tune") it
 * is the article of the line's run-on phrase, but where the next line opens with a word the
 * article never stands before ({@link NOT_AFTER_ARTICLE}: "Cake has a\nthat says its name", "Say
 * a\nlike in ape"), where the "a" is the letter, and is refused.
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it does.
 */
const isLineEndingA = (pieces: readonly Piece[], at: number): boolean => {
  const [piece, before, after] = [pieces[at], pieces[at - 1], pieces[at + 1]];
  const opener = (each: Piece | undefined): boolean =>
    each?.kind === "word" &&
    (ARTICLES.has(lowerOf(each)) || DETERMINERS.has(lowerOf(each)) || POSSESSIVE.test(each.text));

  return (
    piece?.kind === "word" &&
    piece.text === "a" &&
    after?.kind === "word" &&
    after.line &&
    !isVariableA(pieces, at) &&
    (opener(before) ||
      (before?.kind === "word" && opener(pieces[at - 2])) ||
      NOT_AFTER_ARTICLE.has(lowerOf(after)))
  );
};

/**
 * The words the article "a" never stands before, closed classes all: the articles and determiners
 * ({@link ARTICLES}, {@link DETERMINERS}, "that"), the words a variable's "a" is followed by
 * ({@link AFTER_VARIABLE}: prepositions, conjunctions, a statement's verbs), the personal and
 * relative pronouns, and the prepositions and conjunctions of a comparison or a clause ("like",
 * "than", "if"). An open word ("long", "deep", "tall") may follow the article, and is said after
 * it.
 */
const NOT_AFTER_ARTICLE: ReadonlySet<string> = new Set([
  ...ARTICLES,
  ...DETERMINERS,
  THAT,
  ...AFTER_VARIABLE,
  "i",
  "you",
  "he",
  "she",
  "it",
  "we",
  "they",
  "me",
  "him",
  "us",
  "them",
  "who",
  "whom",
  "which",
  "what",
  "like",
  "than",
  "of",
  "on",
  "at",
  "for",
  "with",
  "from",
  "into",
  "onto",
  "if",
  "but",
  "so",
  "because",
  "though",
]);

/**
 * The words before a lone "a" that name a letter's kind or sound ("the long a", "short a sound",
 * "the letter a", "capital a"), after which the "a" may name the letter.
 */
export const LETTER_KINDS: ReadonlySet<string> = new Set([
  "capital",
  "letter",
  "long",
  "lowercase",
  "short",
  "uppercase",
  "vowel",
]);

/**
 * Each quotation mark that opens a quotation and the one that closes it, double or single.
 */
const QUOTATIONS: ReadonlyMap<string, string> = new Map([["“", "”"], ['"', '"'], ...QUOTES]);

/**
 * Tell whether a lone "a" may name the letter, never settled as the variable: after a word naming
 * a letter's kind or sound ({@link LETTER_KINDS}: "the long a sound", "Short a is in cat", "the
 * letter a"), after an article it never follows ("the a sound"), or alone in a quotation ("the
 * sound of 'a'"); the letter and the article are read two ways and refused, wherever the text
 * breaks its lines.
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it may.
 */
const isNamedLetterA = (pieces: readonly Piece[], at: number): boolean => {
  const [piece, before, after] = [pieces[at], pieces[at - 1], pieces[at + 1]];
  if (piece?.kind !== "word" || piece.text !== "a" || isVariableA(pieces, at)) {
    return false;
  }

  const close = before?.kind === "pause" ? QUOTATIONS.get(before.text) : undefined;

  return (
    (before?.kind === "word" &&
      (LETTER_KINDS.has(lowerOf(before)) || ARTICLES.has(lowerOf(before)))) ||
    (close !== undefined && after?.kind === "pause" && after.text === close)
  );
};

/**
 * Tell whether a lone "a" stands right after the close of a pair of braces that holds a set
 * ({@link bracedOf}: "Is {2, 4} a subset of {2, 4, 6}?"), where the close's pause would set it
 * apart as a variable and the article would run into the set, read two ways and refused.
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it does.
 */
const isAAfterSet = (pieces: readonly Piece[], at: number): boolean => {
  const close = pieces[at - 1];
  if (
    !(pieces[at]?.kind === "word" && lowerOf(pieces[at]) === "a") ||
    close?.kind !== "brace" ||
    close.part !== "close"
  ) {
    return false;
  }

  let depth = 0;
  for (let open = at - 2; open >= 0; open -= 1) {
    const each = pieces[open];
    if (each?.kind === "brace" && each.part !== "middle") {
      if (each.part === "open" && depth === 0) {
        return bracedOf(pieces, open, at - 1) === "set";
      }

      depth += each.part === "close" ? 1 : -1;
    }
  }

  return false;
};

/**
 * Tell whether a sign of an operation follows an operand with no operand after it ("9− foot"),
 * outside a range; a product of two letters ({@link isLetterProduct}) is one.
 *
 * @param pieces The text's pieces.
 * @param at The sign's place.
 * @returns Whether it does.
 */
const isDangling = (pieces: readonly Piece[], at: number): boolean => {
  const [piece, next] = [pieces[at], pieces[at + 1]];

  return (
    piece?.kind === "sign" &&
    OPERATIONS.has(piece.sign) &&
    isOperand(pieces[at - 1]) &&
    !isRange(pieces, at) &&
    (isMarkOrEnd(next) ||
      (next?.kind === "word" && !isLoneLetter(next) && !isLetterProduct(pieces, at + 1)))
  );
};

/**
 * The signs of an operation that take an operand before them, never a sign of the number after
 * them: times and divided by ({@link isUnopened}).
 */
const BINARY_SIGNS: ReadonlySet<string> = new Set(["×", "÷"]);

/**
 * Tell whether a sign of {@link BINARY_SIGNS} opens its text or its sentence before a capitalized
 * word, nothing to operate on before it ("× Then she ran", a list's bullet a formula wrote as
 * "\cdot"): it is no operation, and "times" there would be wrong, so it is refused; before a word
 * in small letters it is the sign named ("× equals").
 *
 * @param pieces The text's pieces.
 * @param at The sign's place.
 * @returns Whether it does.
 */
const isUnopened = (pieces: readonly Piece[], at: number): boolean => {
  const [piece, before] = [pieces[at], pieces[at - 1]];

  return (
    piece?.kind === "sign" &&
    BINARY_SIGNS.has(piece.sign) &&
    (before === undefined || (before.kind === "mark" && SENTENCE_ENDS.has(before.mark))) &&
    isCapitalized(pieces[at + 1])
  );
};

/**
 * Tell whether a piece may be a unit or another word: a coefficient's letter that may be a unit's
 * ("2g") before a word but "of", "per", "each" or one a measure is said before, unless the letter
 * is a variable of the text; and "in." after a number before a new sentence where no word makes the
 * number a measure ("Put 6 in. Then …").
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @param letters The letters the text uses alone.
 * @returns Whether it may.
 */
const isUnsure = (pieces: readonly Piece[], at: number, letters: ReadonlySet<string>): boolean => {
  const [piece, next, after] = [pieces[at], pieces[at + 1], pieces[at + 2]];
  if (piece?.kind === "coefficient") {
    return (
      READ_UNITS.has(piece.letters) &&
      !letters.has(piece.letters) &&
      next?.kind === "word" &&
      !AFTER_MEASURE.has(lowerOf(next)) &&
      !UNIT_LEADS.has(lowerOf(next))
    );
  }

  return (
    piece?.kind === "word" &&
    piece.text === "in" &&
    unitOf(piece, pieces[at - 1], next) !== undefined &&
    next?.kind === "mark" &&
    isCapitalized(after) &&
    !MEASURE_LEADS.has(lowerOf(pieces[at - 2]))
  );
};

/**
 * The dashes a voice may read as a segment's, a range's or a minus between two letters or names.
 */
const DASHES: ReadonlySet<string> = new Set(["-", "–", "—"]);

/**
 * Tell whether a piece is a letter or a name a dash may join: a lone letter, a run of capitals, a
 * primed name or the italic letter.
 *
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isLetterOrName = (piece: Piece | undefined): boolean =>
  (piece?.kind === "word" && LETTER_OR_NAME.test(piece.text)) ||
  piece?.kind === "primed" ||
  piece?.kind === "variable";

/**
 * Tell whether a sign is a hyphen-minus (U+002D) with white space on both sides ("3 - 2", "x -
 * 3"), which is "minus" between two operands exactly as U+2212 is: only a hyphen-minus written
 * against a number or a letter ("555-1234", "8 -3") may be a hyphen, a range or a sign.
 *
 * @param piece The sign.
 * @returns Whether it is.
 */
const isSpacedMinus = (piece: PieceOf<"sign">): boolean =>
  piece.sign === "-" && piece.apart && !piece.tight;

/**
 * Tell whether a dash (a hyphen-minus written against a letter, an en dash, an em dash or a word's
 * hyphen) stands between two letters or names ("Segment A–B", "P -Q"), where a voice may read a
 * segment, a range or a minus: no rule reads it, so it is refused.
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it does.
 */
const isDashBetweenNames = (pieces: readonly Piece[], at: number): boolean => {
  const piece = pieces[at];
  const dash =
    piece?.kind === "hyphen" ||
    (piece?.kind === "sign" && DASHES.has(piece.sign) && !isSpacedMinus(piece)) ||
    (piece?.kind === "pause" && DASHES.has(piece.text));
  return dash && isLetterOrName(pieces[at - 1]) && isLetterOrName(pieces[at + 1]);
};

/**
 * The signs of an operation or a relation a run of letters beside is a product of variables or a
 * word, never told apart.
 */
const OPERATORS: ReadonlySet<string> = new Set([
  "+",
  "−",
  "-",
  "×",
  "÷",
  "=",
  "<",
  ">",
  "≤",
  "≥",
  "≠",
]);

/**
 * The signs of a comparison, which "is" right before is the verb of ("x is > 3").
 */
const COMPARING: ReadonlySet<string> = new Set(["<", ">", "≤", "≥", "≠"]);

/**
 * Two lower-case letters, a product of two variables where a formula's signs stand on both sides
 * ({@link isLetterProduct}).
 */
const LETTER_PAIR = regex("^[a-z]{2}$", "u");

/**
 * Tell whether two lower-case letters ({@link LETTER_PAIR}) are a product of two variables, said
 * letter by letter ("j ≥ qz − 13" "J is greater than or equal to Q Z minus thirteen", "11 − jk − 7
 * ≠ 0"): a sign of an operation or a relation ({@link OPERATORS}) on each side, on a chain of one
 * relation ({@link relationsAround}), and no unit's letters. "or" ({@link JOINING}) between two
 * signs is the word that joins them, never letters ("7 − or + 3 > j"); any other pair between two
 * signs of one kind that differ is a product only where the text uses each of its letters alone
 * too ("k³ − qz + 9 > 1. Find q and z."); a word on either side ("j > 4 − up front", "8 − up to")
 * leaves it no product: refused ({@link isRunBesideSign}).
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it is.
 */
const isLetterProduct = (pieces: readonly Piece[], at: number): boolean => {
  const piece = pieces[at];
  const before = pieces[at - 1];
  const after = pieces[at + 1];
  return (
    piece?.kind === "word" &&
    LETTER_PAIR.test(piece.text) &&
    !JOINING.has(piece.text) &&
    !WORD_UNITS.has(piece.text) &&
    !UNREAD.has(piece.text) &&
    !isUnitName(piece.text) &&
    before?.kind === "sign" &&
    after?.kind === "sign" &&
    OPERATORS.has(before.sign) &&
    OPERATORS.has(after.sign) &&
    (before.sign === after.sign ||
      isRelation(before) !== isRelation(after) ||
      charactersOf(piece.text).every((letter) => chainsOf(pieces).alone.has(letter))) &&
    relationsAround(pieces, at) === 1
  );
};

/**
 * The units of place value, one and many, that a numeral counts ("1 ten", "7 hundreds", "4 ones"):
 * the place-value language of whole numbers, a ten a bundle of ten ones and a hundred of ten tens.
 *
 * @see {@link https://www.thecorestandards.org/Math/Content/1/NBT/B/2/ | CCSS 1.NBT.B.2: "10 can be thought of as a bundle of ten ones — called a 'ten'"}
 */
const PLACE_VALUE_UNITS: ReadonlySet<string> = new Set([
  "one",
  "ones",
  "ten",
  "tens",
  "hundred",
  "hundreds",
  "thousand",
  "thousands",
]);

/**
 * Tell whether a word is a unit of place value a numeral or a blank counts
 * ({@link
 * PLACE_VALUE_UNITS}: "1 ten = 10", "711 = 7 hundreds + 1 ten + __ ones"): the word, never
 * a product of letters, as a count's noun stands after its count.
 *
 * @param pieces The text's pieces.
 * @param at The word's place.
 * @returns Whether it is.
 */
const isPlaceValueUnit = (pieces: readonly Piece[], at: number): boolean => {
  const before = pieces[at - 1];

  return (
    PLACE_VALUE_UNITS.has(lowerOf(pieces[at])) &&
    (before?.kind === "number" || before?.kind === "blank")
  );
};

/**
 * Tell whether a run of two or three lower-case letters ({@link LOWER_RUN}) stands right beside a
 * sign of an operation or a relation ("ab = 3", "x + yz"), where it may be a product of variables
 * ("A B") or a word: it is refused, but a unit's word or abbreviation read ("5 cm + 2 cm"), a unit
 * of place value after its count ({@link isPlaceValueUnit}: "1 ten = 10") and "is" before a
 * comparison, its verb ("x is > 3").
 * A product a formula's signs prove ({@link isLetterProduct}) is none.
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it does.
 */
const isRunBesideSign = (pieces: readonly Piece[], at: number): boolean => {
  const piece = pieces[at];
  const next = pieces[at + 1];
  const own = next?.kind === "sign" && MINUS.has(next.sign) && next.tight;
  const besideSign = [pieces[at - 1], own ? undefined : next].some(
    (each) => each?.kind === "sign" && OPERATORS.has(each.sign),
  );
  const verb = next?.kind === "sign" && COMPARING.has(next.sign) && lowerOf(piece) === "is";
  return (
    piece?.kind === "word" &&
    besideSign &&
    !verb &&
    !isLetterProduct(pieces, at) &&
    LOWER_RUN.test(piece.text) &&
    !WORD_UNITS.has(piece.text) &&
    !isUnitName(piece.text) &&
    !isPlaceValueUnit(pieces, at)
  );
};

/**
 * Tell whether "and/or" ({@link isAndOr}) stands right beside a sign of an operation or a relation
 * set apart from it ("x and/or − y"): the conjunction ends no operand, so a minus after it is
 * "negative", yet a minus set apart after a word is "minus" ("cats − dogs"); read two ways, it is
 * refused, as "and" and "or" are there ({@link isRunBesideSign}: "5 and − 3"). A minus written
 * against the number after it is that number's ("x and/or −y" "X and or negative Y").
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it does.
 */
const isAndOrBesideSign = (pieces: readonly Piece[], at: number): boolean => {
  const piece = pieces[at];
  const next = pieces[at + 1];
  const own = next?.kind === "sign" && MINUS.has(next.sign) && next.tight;

  return (
    piece?.kind === "rate" &&
    isAndOr(piece) &&
    [pieces[at - 1], own ? undefined : next].some(
      (each) => each?.kind === "sign" && OPERATORS.has(each.sign),
    )
  );
};

/**
 * The pieces of a mathematical expression between a question's "Is" and its comparison: a number
 * in any form, a sign, a group, a power, a bar, a root, a stacked fraction's brace, the italic
 * letter (a letter standing alone counts too; a word of two letters or more does not).
 */
const EXPRESSION: ReadonlySet<Kind> = new Set([
  "number",
  "digits",
  "decimal",
  "fraction",
  "coefficient",
  "dollars",
  "variable",
  "sign",
  "group",
  "exponent",
  "bar",
  "root",
  "brace",
]);

/**
 * The marks a clause ends at: a sentence's, a comma, a semicolon, a colon.
 */
const CLAUSE_ENDS: ReadonlySet<string> = new Set([".", "?", "!", ",", ";", ":"]);

/**
 * The words that name an expression as their object right before it, its comparison saying its own
 * "is" ("the inequality 3k − 2 ≤ 8"); "of" counts only after "solution set" or "solutions", which
 * name the inequality solved ("the solution set of t² − 4 ≤ 0"). After any other "of" the
 * comparison may restrict what comes before it ("the values of w > 3"), and stays refused.
 */
const EXPRESSION_INTRODUCERS: ReadonlySet<string> = new Set(["inequality", "inequalities"]);

/**
 * Tell whether a comparison's right side ends its clause: after the sign, nothing but an
 * expression's pieces ({@link EXPRESSION}, letters alone) to a clause's end or the text's ("The
 * domain is w ≥ 7.", "For which t is g(t)>9?"), so the clause's "is" is the comparison's alone; a
 * word after it ("What is x > 3 called?") makes "is" the question's verb as well, refused.
 *
 * @param pieces The text's pieces.
 * @param at The sign's place.
 * @returns Whether it does.
 */
const endsClause = (pieces: readonly Piece[], at: number): boolean => {
  const end = pieces.findIndex(
    (later, place) => place > at && later.kind === "mark" && CLAUSE_ENDS.has(later.mark),
  );
  const rest = pieces.slice(at + 1, end < 0 ? pieces.length : end);

  return rest.length > 0 && rest.every((each) => EXPRESSION.has(each.kind) || isLoneLetter(each));
};

/**
 * Tell how a comparison's sign says its "is" where an expression holding a letter stands right
 * before it in its clause ({@link EXPRESSION}, a letter alone or a function's name counting, but
 * not a unit's letter after its number, "5 m > 3 m"), every group it opens closed before the sign
 * (in "What is P(X > 3)?" the comparison is the group's): right after "is", where it ends its
 * clause ({@link endsClause}), the clause's verb is the comparison's, said once ("The domain is w ≥
 * 7." "… is W greater than or equal to seven", "For which t is g(t)>9?"); right after a word that
 * introduces it as an object ({@link EXPRESSION_INTRODUCERS}), it says its own. An expression of
 * numbers alone keeps the refusal ("It is 3 > 2." may be a comparison or a count's "three"), and so
 * does any other word before it.
 *
 * @param pieces The text's pieces.
 * @param start The place of the mark the clause starts after.
 * @param at The sign's place.
 * @returns How the comparison says its "is", or none where no such expression stands before it.
 */
const introducedOf = (
  pieces: readonly Piece[],
  start: number,
  at: number,
): "kept" | "dropped" | undefined => {
  const inRun = (piece: Piece | undefined): boolean =>
    piece !== undefined &&
    (EXPRESSION.has(piece.kind) || isLoneLetter(piece) || piece.kind === "function");
  let from = at;
  while (from - 1 > start && inRun(pieces[from - 1])) {
    from -= 1;
  }

  const run = pieces.slice(from, at);
  const lettered = run.some(
    (each, place) =>
      (isLoneLetter(each) && run[place - 1]?.kind !== "number") ||
      each.kind === "function" ||
      each.kind === "variable" ||
      each.kind === "coefficient",
  );
  const depth = run.reduce(
    (open, each) => (each.kind === "group" ? open + (isOpening(each) ? 1 : -1) : open),
    0,
  );
  const chained = run.some(
    (each) => each.kind === "sign" && (each.sign === "=" || COMPARING.has(each.sign)),
  );
  if (run.length === 0 || !lettered || depth !== 0 || chained) {
    return undefined;
  }

  const before = lowerOf(pieces[from - 1]);
  if (before === "is") {
    return endsClause(pieces, at) ? "dropped" : undefined;
  }

  const solved =
    before === "of" &&
    (lowerOf(pieces[from - 2]) === "solutions" ||
      (lowerOf(pieces[from - 2]) === "set" && lowerOf(pieces[from - 3]) === "solution"));

  return EXPRESSION_INTRODUCERS.has(before) || solved ? "kept" : undefined;
};

/**
 * Tell how a comparison's sign says its "is", by the words "is" in its clause (its sentence, or
 * since the last comma, semicolon or colon): with no "is" before it in the clause, it says its own
 * ("3 > 2" "three is greater than two"); right after "is" ("It is 3 > 2." has none right before,
 * "x is > 3" has), or in a clause that is "Is" and an expression alone ({@link EXPRESSION}, or
 * letters standing alone: "Is 3 > 2?"), it drops it, the clause's "is" its verb; after an "is"
 * anywhere else in the clause ("It is 3 > 2.", "Is the sum 7 > 5?") a voice would say "is" twice
 * or guess which is the verb, and it is refused. Elsewhere, nothing.
 *
 * @param pieces The text's pieces.
 * @param at The sign's place.
 * @returns How the comparison says its "is", or none where the piece is no comparison.
 */
const comparisonIs = (
  pieces: readonly Piece[],
  at: number,
): "kept" | "dropped" | "refused" | undefined => {
  const sign = pieces[at];
  if (sign?.kind !== "sign" || !COMPARING.has(sign.sign)) {
    return undefined;
  }

  if (lowerOf(pieces[at - 1]) === "is") {
    return "dropped";
  }

  const start = pieces.findLastIndex(
    (earlier, place) => place < at && earlier.kind === "mark" && CLAUSE_ENDS.has(earlier.mark),
  );
  const clause = pieces.slice(start + 1, at);
  const [first, ...rest] = clause;
  if (!clause.some((each) => lowerOf(each) === "is")) {
    return "kept";
  }

  const introduced = introducedOf(pieces, start, at);
  if (introduced !== undefined) {
    return introduced;
  }

  return lowerOf(first) === "is" &&
    rest.length > 0 &&
    rest.every((each) => EXPRESSION.has(each.kind) || isLoneLetter(each))
    ? "dropped"
    : "refused";
};

/**
 * Tell whether an equation's sign stands in a sentence that starts "Is" ("Is 2 + 2 = 4?"), where
 * "equals" doubles the question's verb and "equal" would guess its grammar: refused.
 *
 * @param pieces The text's pieces.
 * @param at The sign's place.
 * @returns Whether it does.
 */
const isEqualsAskedWithIs = (pieces: readonly Piece[], at: number): boolean => {
  const sign = pieces[at];
  const start = pieces.findLastIndex(
    (earlier, place) => place < at && earlier.kind === "mark" && SENTENCE_ENDS.has(earlier.mark),
  );

  return sign?.kind === "sign" && sign.sign === "=" && lowerOf(pieces[start + 1]) === "is";
};

/**
 * The signs said with a verb of their own ("is congruent to", "is not an element of") that a
 * word before them in their clause may already hold one for ({@link isRelationVerbDoubled}).
 */
const VERBED_SIGNS: ReadonlySet<string> = new Set(["∉", "≅", "∥"]);

/**
 * Tell whether a congruence's or a membership's sign stands after a word of its clause (since the
 * last end of a clause, {@link CLAUSE_ENDS}) that may hold the clause's verb: the nearest word
 * before it, a figure's name and a letter alone passed over, that is none of
 * {@link
 * RELATION_OPENERS} nor "that", nor an "and" after the same sign earlier in its clause,
 * which joins a second relation of its own ("‾JK ≅ ‾LM and ‾MN ≅ ‾NJ"). "Is △PQR ≅ △STU?" would say
 * "is" twice, "Name ∠P ≅ ∠Q." guess what is named: refused. With no such word ("‾PQ ≅ ‾RS", "Since
 * ∠P ≅ ∠Q, …", "Prove that q ∉ S."), the sign's verb is the clause's.
 *
 * @param pieces The text's pieces.
 * @param at The sign's place.
 * @returns Whether it does.
 */
const isRelationVerbDoubled = (pieces: readonly Piece[], at: number): boolean => {
  const sign = pieces[at];
  if (sign?.kind !== "sign" || !VERBED_SIGNS.has(sign.sign)) {
    return false;
  }

  const start = pieces.findLastIndex(
    (earlier, place) => place < at && earlier.kind === "mark" && CLAUSE_ENDS.has(earlier.mark),
  );
  const word = pieces
    .slice(start + 1, at)
    .findLast((each) => each.kind === "word" && !NAME.test(each.text) && !isLoneLetter(each));
  const said = lowerOf(word);
  const coordinated =
    word !== undefined &&
    said === "and" &&
    pieces
      .slice(start + 1, pieces.lastIndexOf(word, at))
      .some((each) => each.kind === "sign" && each.sign === sign.sign);

  return word !== undefined && said !== "that" && !RELATION_OPENERS.has(said) && !coordinated;
};

/**
 * The signs of an operation that are never a hyphen or a range's dash: every one of
 * {@link OPERATIONS} but the hyphen-minus.
 */
const TRUE_OPERATIONS: ReadonlySet<string> = new Set(
  [...OPERATIONS].filter((sign) => sign !== HYPHEN),
);

/**
 * Tell whether a sign is written against two numerals, one on either side of it ("16-9").
 *
 * @param pieces The text's pieces.
 * @param at The sign's place.
 * @returns Whether it is.
 */
const isWrittenAgainst = (pieces: readonly Piece[], at: number): boolean => {
  const piece = pieces[at];

  return (
    piece?.kind === "sign" &&
    !piece.apart &&
    piece.tight &&
    isOf(pieces[at - 1], NUMERALS) &&
    isOf(pieces[at + 1], NUMERALS)
  );
};

/**
 * Tell whether a hyphen-minus written against its numbers stands in a chain of operations that
 * one of {@link TRUE_OPERATIONS}, written against its numbers too, goes on next to it
 * ("71+16-9", "9-4×2"): an expression, where it is "minus", never a range's "to", a hyphen or a
 * telephone number's.
 *
 * @param pieces The text's pieces.
 * @param at The sign's place.
 * @returns Whether it does.
 */
const isChainedMinus = (pieces: readonly Piece[], at: number): boolean =>
  isWrittenAgainst(pieces, at) &&
  [at - 2, at + 2].some((place) => {
    const sign = pieces[place];

    return (
      sign?.kind === "sign" && TRUE_OPERATIONS.has(sign.sign) && isWrittenAgainst(pieces, place)
    );
  });

/**
 * Tell whether a hyphen-minus (U+002D) written against a number stands between two numbers outside
 * a range a word or two years make ({@link isRange}): "5-3=2", "8 -3" and "555-1234" may be a
 * difference, a range, a sign or a telephone number; spaced on both sides ({@link isSpacedMinus})
 * or in a chain of operations a true sign goes on ({@link isChainedMinus}: "71+16-9") it is
 * "minus".
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it does.
 */
const isHyphenMinus = (pieces: readonly Piece[], at: number): boolean => {
  const piece = pieces[at];
  return (
    piece?.kind === "sign" &&
    piece.sign === "-" &&
    isOf(pieces[at - 1], NUMERALS) &&
    isOf(pieces[at + 1], NUMERALS) &&
    !isSpacedMinus(piece) &&
    !isRange(pieces, at) &&
    !isChainedMinus(pieces, at)
  );
};

/**
 * Give the refusal of a text whose shape the rules read two ways: a dash between two letters or
 * names ({@link isDashBetweenNames}); a hyphen-minus between two numbers ({@link isHyphenMinus}); a
 * run of letters beside a sign ({@link isRunBesideSign}); a run of capitals after a number set
 * apart outside the givens' shape ({@link isSpacedNameRun}); a word starting with a capital set
 * apart after a number in a text holding a tilde ({@link isSpacedCapitalNearTilde}); a comparison
 * after an "is" of its clause it cannot share ({@link comparisonIs}); an "=" in a question asked
 * with "Is" ({@link isEqualsAskedWithIs}); a congruence or a membership after a word that may hold
 * its clause's verb ({@link isRelationVerbDoubled}); the same letter a variable in both cases
 * ({@link twiceOf}); two numbers apart only by a space that may be one with its thousands set off
 * ({@link isThousandsLike}); a minus sign apart from the number before it and on the number after
 * it outside a list ({@link isSpacedSign}); an "a" both variable and unsettled ({@link
 * isAmbiguousA}) or before a plural's shape in a text showing a letter ({@link
 * isUnsettledPluralA}), ending a text after a word ({@link isBrokenOffA}), ending a run-on line in
 * a phrase a determiner opens ({@link isLineEndingA}), that may name the letter ({@link
 * isNamedLetterA}) or right after a set's close ({@link isAAfterSet}); a number opening its
 * sentence before a capitalized word ({@link isUnplacedNumber}) or written against a word's letters
 * ({@link isNumberedWord}), which may be a paragraph's number or a count; a sign of an operation
 * with nothing to operate on ({@link isDangling}, {@link isUnopened}); a piece that may be a unit or
 * another word ({@link isUnsure}); "and/or" beside a sign ({@link isAndOrBesideSign}). A text read
 * again for its stated readings ({@link liftedPiecesOf}) spares the pieces of their words each
 * reading that judges a piece where it stands; its neighbours are judged beside it as before.
 *
 * @param shown The text.
 * @param pieces Its pieces.
 * @param lifted The pieces of its stated readings' words, spared: none ({@link UNLIFTED}) unless
 *   it is read again for them.
 * @returns The refusal, or none.
 */
const ambiguityOf = (
  shown: string,
  pieces: readonly Piece[],
  lifted: ReadonlySet<Piece>,
): Refused | undefined => {
  const named = namedOf(pieces, false);
  const twice = twiceOf(pieces);
  const places =
    lifted.size === 0
      ? placesOf(pieces)
      : placesOf(pieces).filter((at) => !isLifted(lifted, pieces[at]));
  const dashed = places.find(
    (at) =>
      isDashBetweenNames(pieces, at) ||
      isHyphenMinus(pieces, at) ||
      isRunBesideSign(pieces, at) ||
      isAndOrBesideSign(pieces, at) ||
      comparisonIs(pieces, at) === "refused" ||
      isEqualsAskedWithIs(pieces, at) ||
      isRelationVerbDoubled(pieces, at) ||
      isPhoneInArithmetic(pieces, at) ||
      isLoneTilde(pieces, at, named) ||
      isCreditDashCut(pieces, at) ||
      isSpacedNameRun(pieces, at) ||
      isSpacedCapitalNearTilde(pieces, at) ||
      isApproachFromGroup(pieces, at) ||
      isUnplacedNumber(pieces, at) ||
      isNumberedWord(pieces, at),
  );
  const dash = dashed === undefined ? undefined : pieces[dashed];
  if (dash !== undefined) {
    return refused(shown, textOf(dash));
  }

  if (twice !== undefined) {
    return refused(shown, twice);
  }

  if (places.some((at) => isThousandsLike(pieces, at))) {
    return refused(shown, " ");
  }

  if (
    places.some((at) => isSpacedSign(pieces, at) && !isListed(pieces, at) && !isRange(pieces, at))
  ) {
    return refused(shown, "−");
  }

  if (
    isAmbiguousA(pieces) ||
    isUnsettledPluralA(pieces) ||
    places.some(
      (at) =>
        isBrokenOffA(pieces, at) ||
        isLineEndingA(pieces, at) ||
        isNamedLetterA(pieces, at) ||
        isAAfterSet(pieces, at),
    )
  ) {
    return refused(shown, "a");
  }

  const letters = variablesOf(pieces);
  const unsaid =
    places.find((at) => isDangling(pieces, at) || isUnopened(pieces, at)) ??
    places.find((at) => isUnsure(pieces, at, letters));
  const piece = unsaid === undefined ? undefined : pieces[unsaid];

  return piece === undefined ? undefined : refused(shown, textOf(piece));
};

/**
 * Tell a stacked fraction whether it is said "over", or refuse it: "over" where its numerator and
 * its denominator are each one monomial and hold a letter, else said by its parts; refused where it
 * holds only numbers, read two ways.
 *
 * @param pieces The text's pieces.
 * @param open The opening brace's place.
 * @param middle The middle's place.
 * @param at The closing brace's place.
 * @returns Whether it is "over", or none where it is refused.
 */
const overOf = (
  pieces: readonly Piece[],
  open: number,
  middle: number,
  at: number,
): boolean | undefined => {
  const [top, bottom] = [pieces.slice(open + 1, middle), pieces.slice(middle + 1, at)];
  const terms = [...top, ...bottom];
  if (terms.every((each) => TERMS.has(each.kind) && !LETTERED.has(each.kind))) {
    return undefined;
  }

  return isMonomial(top) && isMonomial(bottom) && terms.some((each) => LETTERED.has(each.kind));
};

/**
 * Tell whether a stacked fraction's braces stand open, middle, close.
 *
 * @param opening The piece the opening brace stands at, or none.
 * @param between The piece the middle stands at, or none.
 * @returns Whether they do.
 */
const isStacked = (opening: Piece | undefined, between: Piece | undefined): boolean =>
  opening?.kind === "brace" &&
  opening.part === "open" &&
  between?.kind === "brace" &&
  between.part === "middle";

/**
 * Tell whether the brace last left open opens a pair a close ends at once, no stacked fraction's
 * middle between: a set or braces around one stacked fraction.
 *
 * @param pieces The text's pieces.
 * @param open The open brace's place, or none.
 * @returns Whether it does.
 */
const isSetOpen = (pieces: readonly Piece[], open: number | undefined): boolean => {
  const opening = open === undefined ? undefined : pieces[open];

  return opening?.kind === "brace" && opening.part === "open";
};

/**
 * Tell what a pair of braces with no middle holds: one stacked fraction, all of what they hold
 * ("{{π}/{2}}"), its braces unsaid; or a set, its elements two or more, a comma between each and
 * none empty ("{1, 2, 3}", "{a, b}"), but not right after an operand, where the braces may group a
 * product. Any other pair (one element, "{x}", or none) has no one reading.
 *
 * @param pieces The text's pieces, the braces inside told.
 * @param open The opening brace's place.
 * @param at The closing brace's place.
 * @returns What they hold, or none.
 */
const bracedOf = (pieces: readonly Piece[], open: number, at: number): Braced | undefined => {
  const inner = pieces.slice(open + 1, at);
  const [first, last] = [inner[0], inner.at(-1)];
  const opens = inner.filter((each) => each.kind === "brace" && each.part === "open").length;
  if (first?.kind === "brace" && first.part === "open" && last?.kind === "brace" && opens === 1) {
    return "nothing";
  }

  const commas = placesOf(inner).filter((place) => {
    const each = inner[place];

    return each?.kind === "mark" && each.mark === ",";
  });
  const ends = [-1, ...commas, inner.length];
  const elements = ends.slice(1).map((end, place) => end - (ends[place] ?? 0) - 1);

  return commas.length > 0 && elements.every((size) => size > 0) && !isOperand(pieces[open - 1])
    ? "set"
    : undefined;
};

/**
 * Tell whether a bar parts two rows of a table written on one line, each a letter and a colon
 * before its values ("w: 5, 6 | z: 7, 9"): a number before it, a letter alone and a colon
 * after it, and the text's first row opened the same way before it. It is said as the pause
 * between the rows; a bar anywhere else is an absolute value's or a probability's.
 *
 * @param pieces The text's pieces.
 * @param at The bar's place.
 * @returns Whether it does.
 */
const isRowBar = (pieces: readonly Piece[], at: number): boolean => {
  const labels = (place: number): boolean => {
    const [label, colon] = [pieces[place], pieces[place + 1]];

    return isLoneLetter(label) && colon?.kind === "mark" && colon.mark === ":";
  };
  const before = pieces[at - 1];

  return (
    (before?.kind === "number" || before?.kind === "decimal") &&
    labels(at + 1) &&
    placesOf(pieces).some((place) => place < at && labels(place))
  );
};

/**
 * Tell a text's bars and braces their part: each bar opens an absolute value unless one is open
 * and what comes just before it ends an operand, when it closes it, the value said as "the
 * quantity" where it holds more than one term; each stacked fraction as {@link overOf} tells it. A
 * bar or a brace with no partner has no reading.
 *
 * @param shown The text.
 * @param pieces Its pieces.
 * @returns They, each bar and brace told, or the refusal.
 */
const scopedOf = (shown: string, pieces: readonly Piece[]): Told => {
  const scoped: Piece[] = [...pieces];
  const bars: number[] = [];
  const braces: number[] = [];
  for (const [at, piece] of pieces.entries()) {
    const from = bars.at(-1);
    if (piece.kind === "bar" && isRowBar(pieces, at)) {
      scoped[at] = {
        glued: false,
        kind: "mark",
        lettered: false,
        mark: ";",
        rowBar: true,
        spaced: true,
      };
    } else if (piece.kind === "bar" && from !== undefined && isOperand(scoped[at - 1])) {
      bars.pop();

      const listMark = listMarkOf(pieces.slice(from + 1, at));
      if (listMark !== undefined) {
        return refused(shown, listMark);
      }

      const quantity = !isAtom(pieces.slice(from + 1, at));
      scoped[from] = { kind: "bar", opens: true, quantity };
      scoped[at] = { kind: "bar", opens: false, quantity };
    } else if (piece.kind === "bar") {
      bars.push(at);
    } else if (piece.kind === "brace" && piece.part !== "close") {
      braces.push(at);
    } else if (piece.kind === "brace" && isSetOpen(pieces, braces.at(-1))) {
      const open = braces.pop() ?? -1;
      const opening = pieces[open];
      const holds = bracedOf(scoped, open, at);
      if (opening?.kind !== "brace" || holds === undefined) {
        return refused(shown, "{");
      }

      scoped[open] = { ...opening, holds };
      scoped[at] = { ...piece, holds };
    } else if (piece.kind === "brace") {
      const [middle, open] = [braces.pop() ?? -1, braces.pop() ?? -1];
      const [opening, between] = [pieces[open], pieces[middle]];
      if (opening?.kind !== "brace" || between?.kind !== "brace" || !isStacked(opening, between)) {
        return refused(shown, "}");
      }

      const over = overOf(pieces, open, middle, at);
      if (over === undefined) {
        return refused(shown, "{");
      }

      scoped[open] = { ...opening, over };
      scoped[middle] = { ...between, over };
      scoped[at] = { ...piece, over };
    }
  }
  if (bars.length > 0 || braces.length > 0) {
    return refused(shown, bars.length > 0 ? "|" : "{");
  }

  return { ok: true, pieces: scoped };
};

/**
 * Tell whether letters written straight after a number are a unit's, never a coefficient's
 * variables: a unit read ("5cm", "2kg", "3inches") or one no unit reads ("3mph"), which stays
 * refused as a word.
 *
 * @param letters The letters.
 * @returns Whether they are.
 */
const isUnitLetters = (letters: string): boolean =>
  letters.length > 1 &&
  (WORD_UNITS.has(letters) || UNREAD.has(letters.toLowerCase()) || isUnitName(letters));

/**
 * Give a coefficient whose letters are a unit's ({@link isUnitLetters}) as its number and its
 * unit's word, read as a number and a unit with a space between are; any other piece as it is.
 *
 * @param piece The piece.
 * @returns The pieces it stands for.
 */
const unitSplit = (piece: Piece): readonly Piece[] =>
  piece.kind === "coefficient" && isUnitLetters(piece.letters)
    ? [
        { kind: "number", value: piece.value, written: `${piece.value}` },
        { afterDigit: true, flat: false, kind: "word", line: false, text: piece.letters },
      ]
    : [piece];

/**
 * Three digits alone, what a comma setting off thousands is written before ("1,250").
 */
const THREE_DIGITS = regex("^[0-9]{3}$", "u");

/**
 * A text's pieces, each comma written against what is around it that only a list fits settled
 * ({@link settledOf}), and the first comma or colon written against a letter no rule reads, if any.
 */
interface Settled {
  readonly pieces: readonly Piece[];
  readonly unsettled: string | undefined;
}

/**
 * Tell whether a piece is a letter alone ("m", "N"), no digit written against it either side.
 *
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isLetterAlone = (piece: Piece | undefined): boolean =>
  piece?.kind === "word" && isLoneLetter(piece) && !piece.afterDigit && !piece.flat;

/**
 * Give where an entry of a tuple ends ({@link tupleEndOf}) that starts at a place: a whole number
 * written with no comma, a minus sign before it or not ("5", "−2"), or a letter alone
 * ({@link isLetterAlone}: "m").
 *
 * @param pieces The text's pieces.
 * @param at Where the entry starts.
 * @returns The place of its last piece, or none where no entry starts there.
 */
const entryEndOf = (pieces: readonly Piece[], at: number): number | undefined => {
  const first = pieces[at];
  if (isLetterAlone(first)) {
    return at;
  }

  const end = first?.kind === "sign" && MINUS.has(first.sign) ? at + 1 : at;
  const number = pieces[end];

  return number?.kind === "number" && !number.written.includes(",") ? end : undefined;
};

/**
 * Tell whether a piece sets a tuple apart beside it ({@link tupleEndOf}): the text's start or end,
 * a mark, a pause or a word that is no operand ({@link isOperand}), so the group is no function's
 * argument and no product's factor ("f(5,2)", "(5,2)x").
 *
 * @param piece The piece, or none for the text's start or end.
 * @returns Whether it does.
 */
const isTupleApart = (piece: Piece | undefined): boolean =>
  piece === undefined ||
  piece.kind === "mark" ||
  piece.kind === "pause" ||
  (piece.kind === "word" && !isOperand(piece));

/**
 * Give where a tuple ends that a group opens at a place: two entries or more ({@link entryEndOf})
 * with a comma between each two, closed by the group's own closing symbol ("(5,2)", "[m,−n]"), and
 * set apart from what is around it ({@link isTupleApart}). Its commas list its entries, as they do
 * written with spaces ("(5, 2)").
 *
 * @param pieces The text's pieces.
 * @param from The group's place.
 * @returns The place of its closing symbol, or none where it opens no such tuple.
 */
const tupleEndOf = (pieces: readonly Piece[], from: number): number | undefined => {
  const opening = pieces[from];
  if (opening?.kind !== "group" || !isTupleApart(pieces[from - 1])) {
    return undefined;
  }

  const closing = CLOSING.get(opening.mark);
  let end = entryEndOf(pieces, from + 1);
  let entries = 0;
  while (end !== undefined) {
    entries += 1;
    const after = pieces[end + 1];
    if (after?.kind === "group" && after.mark === closing) {
      return entries > 1 && isTupleApart(pieces[end + 2]) ? end + 1 : undefined;
    }

    end = after?.kind === "mark" && after.mark === "," ? entryEndOf(pieces, end + 2) : undefined;
  }

  return undefined;
};

/**
 * The nouns a coordinate's letter names in a compound ("x-axis", "y-intercept", "x-values"), which
 * no operation takes as a quantity.
 */
const AXIS_NOUNS: ReadonlySet<string> = new Set([
  "axes",
  "axis",
  "coordinate",
  "coordinates",
  "intercept",
  "intercepts",
  "value",
  "values",
]);

/**
 * The letters of a coordinate's axes, in lower case.
 */
const AXIS_LETTERS: ReadonlySet<string> = new Set(["x", "y", "z"]);

/**
 * Join each compound of a coordinate's letter written with its hyphen set apart from the letter
 * ("the z -intercept", "each z -value") into the word written whole ("z-intercept"): a hyphen (the
 * hyphen-minus or the non-breaking hyphen, never the minus sign, which is a sign) after "x", "y"
 * or "z" alone and written against one of {@link AXIS_NOUNS}, the letter after a word, a mark or
 * nothing. After a number, a sign or a group ("y = z -intercept"), where the letter may be an
 * operand, and before any other word, where the hyphen may be a word part's ("z -ful"), the hyphen
 * is refused as before ({@link REFUSALS}).
 *
 * @param pieces The text's pieces.
 * @returns Its pieces, each such compound one word.
 */
const axisJoinedOf = (pieces: readonly Piece[]): readonly Piece[] => {
  const joined: Piece[] = [];
  for (let at = 0; at < pieces.length; at += 1) {
    const [before, letter, hyphen, noun] = [
      pieces[at - 1],
      pieces[at],
      pieces[at + 1],
      pieces[at + 2],
    ];
    if (
      letter?.kind === "word" &&
      AXIS_LETTERS.has(letter.text) &&
      !letter.afterDigit &&
      hyphen?.kind === "hyphen" &&
      hyphen.spaced &&
      noun?.kind === "word" &&
      AXIS_NOUNS.has(noun.text) &&
      (before === undefined || before.kind === "word" || before.kind === "mark")
    ) {
      joined.push({ ...letter, flat: noun.flat, text: `${letter.text}-${noun.text}` });
      at += 2;
    } else if (letter !== undefined) {
      joined.push(letter);
    }
  }

  return joined;
};

/**
 * Settle each comma written against what is around it that only a list fits, read as one written
 * before a space: one in a tuple ({@link tupleEndOf}: "(5,2)", "(m,n)"), but between two numbers
 * before three digits, where it may set off thousands ("(1234,567)"); and one between two letters
 * alone ({@link isLetterAlone}: "p,q"), which no number holds. Give too the first comma written
 * before a letter that is not settled ("so,x", "3,x"): no rule reads it.
 *
 * @param pieces The text's pieces.
 * @returns Its pieces, each such comma settled, and the first comma no rule reads, or none.
 */
const settledOf = (pieces: readonly Piece[]): Settled => {
  const listed = new Set(
    pieces.flatMap((_, from): readonly number[] => {
      const end = tupleEndOf(pieces, from);

      return end === undefined ? [] : Array.from({ length: end - from }, (__, step) => from + step);
    }),
  );
  const settled = pieces.map((piece, at): Piece => {
    const before = pieces[at - 1];
    const after = pieces[at + 1];
    const thousands =
      before?.kind === "number" && after?.kind === "number" && THREE_DIGITS.test(after.written);

    return piece.kind === "mark" &&
      piece.mark === "," &&
      ((listed.has(at) && !thousands) || (isLetterAlone(before) && isLetterAlone(after)))
      ? { ...piece, glued: false }
      : piece;
  });
  const unsettled = settled.find(
    (piece) => piece.kind === "mark" && piece.mark === "," && piece.lettered && piece.glued,
  );

  return { pieces: settled, unsettled: unsettled === undefined ? undefined : textOf(unsettled) };
};

/**
 * Give the words `read` says for a formula's inner text ({@link formulasOf}): a bound, a body or a
 * cell, read by every rule, of mathematics alone (no word but a letter alone or a function's name);
 * none where it is refused or holds any other word.
 *
 * @param text The inner text.
 * @returns Its words, or none.
 */
const formulaSaid = (text: string): readonly string[] | undefined => {
  const told = piecesOf(text, FORMULA_DOCUMENT);
  if (!told.ok || told.pieces.some((piece) => piece.kind === "word" && !isLoneLetter(piece))) {
    return undefined;
  }

  const named = namedOf(told.pieces, false);
  const variables = variablesOf(told.pieces);

  return placesOf(told.pieces).flatMap((at) => saidOf(told.pieces, at, named, variables));
};

/**
 * Give the words `read` says for the inner text of a formula's group whose reach must be heard
 * ({@link formulaSaid}), "the quantity" before them where it holds an operation outside a group of
 * its own ({@link isOperated}), the one rule a power's group and a function's argument follow; none
 * where it is refused, holds any other word, or holds more than one entry ({@link listMarkOf}: "(k,
 * k + 1)").
 *
 * @param text The inner text.
 * @returns Its words, or none.
 */
const formulaGroupSaid = (text: string): readonly string[] | undefined => {
  const words = formulaSaid(text);
  const told = piecesOf(text, FORMULA_DOCUMENT);

  return words === undefined || !told.ok || listMarkOf(told.pieces) !== undefined
    ? undefined
    : isOperated(told.pieces)
      ? ["the quantity", ...words]
      : words;
};

/**
 * The document a formula's inner text is read in, whatever its text's document: no noun numbers a
 * Roman numeral there ({@link ReadDocument}).
 */
const FORMULA_DOCUMENT: ReadDocument = { numbered: new Set() };

/**
 * What a formula's grammar reads its inner texts by ({@link formulasOf}).
 */
const FORMULA_READER: Reader = {
  grouped: formulaGroupSaid,
  number: (value: number) => numberWords(value),
  said: formulaSaid,
  unit: (run: string) => isUnitLetters(run),
  year: (written: string) => isYearNumber(written, Number(written)),
};

/**
 * Cut a text into its pieces as it shows them, each formula read by its own grammar
 * ({@link formulasOf}), before any rule tells what a piece is where it stands ({@link piecesOf});
 * or refuse it at the first character no piece holds or a formula's notation no grammar reads
 * ({@link unreadFormulaAt}). The text is plain ({@link plainOf}).
 *
 * Each piece's span is put on the list given, in the pieces' order: where its formula, or the word
 * or sign its piece was cut from, starts and ends in the text, which a text read again for its
 * stated readings is told by ({@link liftedPiecesOf}).
 *
 * @param text The text, plain.
 * @param spans The list each piece's span is put on.
 * @returns Its pieces, or its refusal.
 */
const cutOf = (text: string, spans: (readonly [at: number, end: number])[]): Piece[] | Refused => {
  const cut: Piece[] = [];
  const found = formulasOf(text, FORMULA_READER);
  PIECE.lastIndex = 0;
  while (PIECE.lastIndex < text.length) {
    const at = PIECE.lastIndex;
    const formula = found.formulas.get(at);
    if (formula !== undefined) {
      cut.push({ formula, kind: "formula" });
      spans.push([at, formula.end]);
      PIECE.lastIndex = formula.end;
      continue;
    }

    const unread = unreadFormulaAt(text, at, found);
    if (unread !== undefined) {
      return refused(text, unread);
    }

    const groups = PIECE.exec(text)?.groups;
    if (groups === undefined) {
      return refused(text, String.fromCodePoint(text.codePointAt(at) ?? 0));
    }

    const piece = pieceOf(groups, { at, end: PIECE.lastIndex, shown: text });
    if (piece !== undefined) {
      for (const each of unitSplit(piece)) {
        cut.push(each);
        spans.push([at, PIECE.lastIndex]);
      }
    }
  }

  return cut;
};

/**
 * Cut a text into its pieces, each told what it is where it stands, its formulas read by their own
 * grammars ({@link formulasOf}), a coordinate's compound written apart joined ({@link
 * axisJoinedOf}), or refuse it at the first character no rule says, a comma written against a
 * letter no rule reads ({@link settledOf}), a formula's
 * notation no formula's grammar reads ({@link unreadFormulaAt}: rows no matrix's shape says, an
 * isotope's mass number no chemical formula reads, a letter after a power of ten, and in a text
 * holding a chemical formula a word of element symbols with no mark or an arrow between no two
 * formulas), the first piece with no one reading ({@link REFUSALS}), a letter's power minus one of
 * no role the text shows ({@link unreadInverseOf}), a number after "in" ending its clause or
 * fronted after "In" or "By" a year's and a count's readings both fit ({@link unsettledYearOf},
 * {@link frontedYearOf}), four digits read a count beside four read a year ({@link mixedYearOf}) or
 * a shape the rules read two ways ({@link ambiguityOf}). The text is plain ({@link plainOf}); its
 * glosses ({@link glossedOf}), which write again what their words said, and its stray stops
 * ({@link isStrayStop}), which end no sentence, are dropped.
 *
 * @param text The text, plain.
 * @param document The facts of the document it is read in ({@link documentOf}).
 * @returns Its pieces, or its refusal.
 */
const piecesOf = (text: string, document: ReadDocument): Told => {
  const cut = cutOf(text, []);

  return Array.isArray(cut) ? toldOf(text, cut, document, UNLIFTED) : cut;
};

/**
 * Tell a text's pieces, cut ({@link cutOf}), what each is where it stands, or refuse it
 * ({@link piecesOf}). A text read again for its stated readings ({@link liftedPiecesOf}) spares
 * the pieces of their words each refusal that judges a piece where it stands ({@link REFUSALS},
 * {@link ambiguityOf}); every other piece is judged as before, beside the same neighbours.
 *
 * @param text The text, plain.
 * @param cut Its pieces as cut.
 * @param document The facts of the document it is read in ({@link documentOf}).
 * @param lifted The pieces of its stated readings' words, spared: none ({@link UNLIFTED}) unless
 *   it is read again for them.
 * @returns Its pieces, or its refusal.
 */
const toldOf = (
  text: string,
  cut: readonly Piece[],
  document: ReadDocument,
  lifted: ReadonlySet<Piece>,
): Told => {
  const { pieces, unsettled } = settledOf(axisJoinedOf(cut));
  if (unsettled !== undefined) {
    return refused(text, unsettled);
  }

  const glossed = glossedOf(pieces);
  const kept = functionsOf(pieces.filter((_, at) => !glossed.has(at) && !isStrayStop(pieces, at)));
  const words = kept.filter((piece) => piece.kind === "word").length;
  const named = namedOf(kept, false);
  const powered = poweredOf(kept);
  const letterPowers = letterPowersOf(kept);
  const alone = new Set(
    kept.flatMap((piece): readonly string[] =>
      piece.kind === "word" && isLoneLetter(piece) && !piece.afterDigit ? [piece.text] : [],
    ),
  );
  const first = kept.find(
    (piece, at) =>
      !isLifted(lifted, piece) &&
      byKind(REFUSALS, piece.kind, piece, {
        after: kept[at + 1],
        afterAfter: kept[at + 2],
        alone,
        at,
        before: kept[at - 1],
        beforeBefore: kept[at - 2],
        letterPower: letterPowers.has(at),
        named,
        numbered: document.numbered,
        pieces: kept,
        powered: powered.has(at),
        quoted: isQuotedClose(kept, at),
        words,
      }),
  );
  if (first !== undefined) {
    return refused(text, refusedTextOf(first));
  }

  const point = pointUnitOf(kept);
  if (point !== undefined) {
    return refused(text, point);
  }

  const asked = askedOf(kept);
  const grouped = groupedOf(text, asked);
  if (!grouped.ok) {
    return grouped;
  }

  const unread =
    unreadInverseOf(grouped.pieces) ?? unsettledYearOf(grouped.pieces) ?? frontedYearOf(kept);
  if (unread !== undefined) {
    return refused(text, unread);
  }

  const told = ambiguityOf(text, grouped.pieces, lifted) ?? scopedOf(text, grouped.pieces);
  const mixed = told.ok ? mixedYearOf(grouped.pieces) : undefined;

  return mixed === undefined ? told : refused(text, mixed);
};

/**
 * Tell whether a piece is one of a stated reading's words a text is read again for
 * ({@link toldOf}), spared the refusals that judge a piece where it stands.
 *
 * @param lifted The pieces of the text's stated readings' words: none ({@link UNLIFTED}) unless it
 *   is read again for them.
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isLifted = (lifted: ReadonlySet<Piece>, piece: Piece | undefined): boolean =>
  piece !== undefined && lifted.has(piece);

/**
 * A stated reading's run in a text ({@link STATED_OPEN}): where its alias stands in the text
 * unmarked ({@link unmarkedOf}), trimmed, and the alias as written.
 */
interface StatedRun {
  /**
   * Where its alias starts in the text unmarked.
   */
  readonly at: number;
  /**
   * Where its alias ends in the text unmarked.
   */
  readonly end: number;
  /**
   * Its alias as written, trimmed.
   */
  readonly written: string;
}

/**
 * Give the stated readings' runs of a text in order, each where its alias stands in the text
 * unmarked ({@link StatedRun}); or refuse the text at a mark that opens no run: a closing mark no
 * opening one goes before, an opening one not closed before the next opens or the text ends, and
 * the opening mark of a run that holds no words. One pass over the text, character by character.
 *
 * @param text The text.
 * @returns Its runs, or its refusal.
 */
const statedRunsOf = (text: string): readonly StatedRun[] | Refused => {
  const runs: StatedRun[] = [];
  let open = -1;
  for (let at = 0; at < text.length; at += 1) {
    const mark = text.charAt(at);
    if (mark === STATED_OPEN) {
      if (open !== -1) {
        return refused(text, STATED_OPEN);
      }

      open = at;
    } else if (mark === STATED_CLOSE) {
      const alias = open === -1 ? "" : text.slice(open + 1, at);
      const written = alias.trim();
      if (written === "") {
        return refused(text, open === -1 ? STATED_CLOSE : STATED_OPEN);
      }

      const start = open - runs.length * 2 + alias.length - alias.trimStart().length;
      runs.push({ at: start, end: start + written.length, written });
      open = -1;
    }
  }

  return open === -1 ? runs : refused(text, STATED_OPEN);
};

/**
 * Give the words a stated reading's alias says ({@link liftedPiecesOf}): the alias as `read` says
 * it alone, a document of its own (`documentOf` of it alone, as `isWords` in
 * `#plate/speech/said.ts`, which admits only an alias `read` gives back as written but for its
 * case, reads it), each piece's words as the rules say them in the alias and in nothing else, one
 * unit never read again with the words around it: "a storm" the article "a" and its noun, where
 * the letter's rule refuses the "a" of "however long a storm lasts"; "h d i" the letters "H D I".
 * SSML says the alias "instead of the enclosed string" (SSML 1.1 section 3.1.11). None where
 * `read` refuses the alias alone, where it is a unit's abbreviation alone, which alone `read` says
 * by its name ({@link unitAloneOf}: "cm" "Centimeters"), and where it says no word but marks.
 *
 * @param written The alias as written, trimmed.
 * @returns The words, or none.
 */
const statedSaidOf = (written: string): readonly string[] | undefined => {
  const document = documentOf([written]);
  if (!read(written, document).ok || unitAloneOf(written) !== undefined) {
    return undefined;
  }

  const told = piecesOf(written, document);
  if (!told.ok) {
    return undefined;
  }

  const named = namedOf(told.pieces, false);
  const variables = variablesOf(told.pieces);
  const said = placesOf(told.pieces).flatMap((at) => saidOf(told.pieces, at, named, variables));

  return said.some((word) => word !== HYPHEN && !MARK.test(saidOfPart(word))) ? said : undefined;
};

/**
 * Tell whether the piece at a place of a text's cut reads as a number ({@link NUMBERED}), or is a
 * sign or a hyphen written against the next piece that does ("-1", "+2", "storm-3"): a stated
 * reading's run cut beside one is not read again ({@link liftedPiecesOf}).
 *
 * @param cut The text's pieces as cut ({@link cutOf}).
 * @param place The place.
 * @returns Whether it does.
 */
const isNumberAt = (cut: readonly Piece[], place: number): boolean => {
  const piece = cut[place];
  const next = cut[place + 1];
  const joined =
    (piece?.kind === "sign" && piece.tight) || (piece?.kind === "hyphen" && !piece.spaced);

  return (
    piece !== undefined &&
    (NUMBERED.has(piece.kind) || (joined && next !== undefined && NUMBERED.has(next.kind)))
  );
};

/**
 * Tell a text's pieces again for its stated readings ({@link statedReadingOf}), the text unmarked
 * and its runs given ({@link statedRunsOf}): cut as `read` cuts any text ({@link cutOf}), each
 * run's pieces those whose spans lie within its alias, and told as `read` tells any text
 * ({@link toldOf}) but that a run's pieces are spared each refusal that judges a piece where it
 * stands; every other piece is judged as before, beside the same neighbours, the run's pieces
 * among them as the text shows them. The first piece of a run says its alias as `read` says it
 * alone ({@link statedSaidOf}), the rest of its pieces nothing ({@link spokenOf}). A run cut beside
 * a piece that reads as a number ({@link isNumberAt}: "4 A", "A 4", "A -1") is not read again: its
 * pieces are judged as any piece is and say what the text says there, so the text's refusal at
 * them stands. Refused at a run's alias where a piece is cut across its edge ("pre" written against
 * a stated "x", the alias no whole pieces of the text), where it holds a line break, where `read`
 * says it alone as no words ({@link statedSaidOf}), and where the rules that join, drop or group
 * pieces leave its pieces other than all kept, in order, side by side.
 *
 * @param shown The text unmarked, plain.
 * @param runs Its stated readings' runs, in order.
 * @param document The facts of the document it is read in ({@link documentOf}).
 * @returns Its pieces and the words of each of its runs' pieces, or its refusal.
 */
const liftedPiecesOf = (
  shown: string,
  runs: readonly StatedRun[],
  document: ReadDocument,
): Told => {
  const spans: (readonly [at: number, end: number])[] = [];
  const cut = cutOf(shown, spans);
  if (!Array.isArray(cut)) {
    return cut;
  }

  const owned: number[][] = runs.map(() => []);
  let runAt = 0;
  for (const [place] of cut.entries()) {
    const [at, end] = spans[place] ?? [0, 0];
    while ((runs[runAt]?.end ?? Number.POSITIVE_INFINITY) <= at) {
      runAt += 1;
    }

    const run = runs[runAt];
    if (run !== undefined && end > run.at) {
      if (at < run.at || end > run.end) {
        return refused(shown, run.written);
      }

      owned[runAt]?.push(place);
    }
  }

  const liftedRuns = runs.flatMap((run, at) => {
    const places = owned[at] ?? [];
    const [first] = places;
    const last = places.at(-1);

    return first !== undefined &&
      last !== undefined &&
      (isNumberAt(cut, first - 1) || isNumberAt(cut, last + 1))
      ? []
      : [{ pieces: places.flatMap((place) => cut[place] ?? []), run }];
  });
  const said = liftedRuns.map(({ run }) =>
    run.written.includes("\n") ? undefined : statedSaidOf(run.written),
  );
  const unsaid = liftedRuns.find(({ pieces }, at) => said[at] === undefined || pieces.length === 0);
  if (unsaid !== undefined) {
    return refused(shown, unsaid.run.written);
  }

  const told = toldOf(shown, cut, document, new Set(liftedRuns.flatMap(({ pieces }) => pieces)));
  if (!told.ok) {
    return told;
  }

  const places = new Map(told.pieces.map((piece, at) => [piece, at]));
  const stated = new Map<Piece, readonly string[]>();
  for (const [at, { pieces, run }] of liftedRuns.entries()) {
    const [head] = pieces;
    const first = head === undefined ? undefined : places.get(head);
    if (
      first === undefined ||
      pieces.some((piece, offset) => places.get(piece) !== first + offset)
    ) {
      return refused(shown, run.written);
    }

    for (const [offset, piece] of pieces.entries()) {
      stated.set(piece, offset === 0 ? (said[at] ?? []) : []);
    }
  }

  return { ok: true, pieces: told.pieces, stated };
};

/**
 * Give the first capital alone a unit's reading would say after a number ("2 N" "two newtons") in
 * a text a figure of which names points ({@link namedOf}: "△ABC ∼ △DEF. AB = 2 N + 1.", "In
 * triangle LMN, LM = 3 N."): there a capital is a point's or a variable's as likely as a unit's,
 * so it is refused, never guessed. None where there is no such capital.
 *
 * @param pieces The text's pieces.
 * @returns The capital, or none.
 */
const pointUnitOf = (pieces: readonly Piece[]): string | undefined => {
  const figured = namedOf(pieces, true);
  if (figured.size === 0) {
    return undefined;
  }

  return pieces.find(
    (piece, at): piece is PieceOf<"word"> =>
      piece.kind === "word" &&
      LONE_CAPITAL.test(piece.text) &&
      unitOf(piece, pieces[at - 1], pieces[at + 1]) !== undefined,
  )?.text;
};

/**
 * Give the places of the pieces inside a power after a caret ("e^(0.05t)"), the groups inside it
 * among them.
 *
 * @param pieces The text's pieces.
 * @returns Their places.
 */
const poweredOf = (pieces: readonly Piece[]): ReadonlySet<number> => {
  const places = new Set<number>();
  const open: boolean[] = [];
  for (const [at, piece] of pieces.entries()) {
    if (isClosing(piece)) {
      open.pop();
    }

    if (open.includes(true)) {
      places.add(at);
    }

    if (isOpening(piece)) {
      open.push(pieces[at - 1]?.kind === "caret");
    }
  }

  return places;
};

/**
 * Tell whether a group holds mathematics rather than words: up to its closing symbol no word of two
 * or more letters but a named function's, no mark but a comma, and something besides such names
 * ("(2p + 1)", "(cos p)"; never "(a fallen tree)", "(ln)" or "(n.)").
 *
 * @param pieces The text's pieces.
 * @param from The group's opening symbol's place.
 * @returns Whether it does; an unclosed group does not.
 */
const isMathematicsHeld = (pieces: readonly Piece[], from: number): boolean => {
  let depth = 0;
  let held = false;
  for (const piece of pieces.slice(from)) {
    if (piece.kind === "group") {
      depth += CLOSING.has(piece.mark) ? 1 : -1;
      if (depth === 0) {
        return held;
      }
    } else if (piece.kind === "mark" && piece.mark !== ",") {
      return false;
    } else if (piece.kind !== "word" || piece.text.length === 1) {
      held = true;
    } else if (!FUNCTION_NAMES.has(piece.text)) {
      return false;
    }
  }

  return false;
};

/**
 * Tell whether a text holds a sign of an operation or a relation ({@link OPERATIONS},
 * {@link RELATIONS}), so it is a formula.
 *
 * @param pieces The text's pieces.
 * @returns Whether it does.
 */
const isFormula = (pieces: readonly Piece[]): boolean =>
  pieces.some(
    (piece) => piece.kind === "sign" && (OPERATIONS.has(piece.sign) || RELATIONS.has(piece.sign)),
  );

/**
 * Tell whether a piece is a group's opening written against what comes before it ("sec(x)").
 *
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isTightGroup = (piece: Piece | undefined): boolean => piece?.kind === "group" && piece.tight;

/**
 * Tell whether a named function's name stands before its argument: after it at most a square or a
 * cube ("sin²x"; never a logarithm's), a trigonometric function's power minus one
 * ({@link INVERSE_NAMES}: "sin⁻¹(x)") or a logarithm's base ("log₂ 8"), then a parenthesis written
 * against it that holds mathematics ({@link isMathematicsHeld}; "Check log (A) daily." keeps the
 * word), a term but the words "a" and "I", the italic "a" or a coefficient. A name is a noun after
 * one of {@link DETERMINERS} or a possessive ("the tan coat"), after "a" in a text that is no
 * formula ({@link isFormula}: "A sec x is enough.", never "a sin x + b cos x"), and "sec" after a
 * number is seconds ("30 sec (0.5 min)", "5 sec (s)") but before a parenthesis written against it
 * that holds mathematics ({@link isTightGroup}: "3 sec(x)"). Before a bare number it is a
 * function's only in a formula, after a logarithm's base, before an angle's unit, right after one
 * of {@link INSTRUCTIONS}, only numbers or signs between ({@link BETWEEN_ASKED}: "Find log 100.",
 * "Find 2 log 100."; "Read log 3." and "Find the entry in log 3." are a noun's number), or paired
 * with a function before it ("Find sin A and cos B."), never before a hyphen ("tan 4-door"); so
 * is it before a capital alone ("Find sin A."; "Look at log B." is a noun's letter); with no
 * argument at all it stays a word too ("2 sec." is seconds).
 *
 * @param pieces The text's pieces.
 * @param at The name's place.
 * @param name The name as written.
 * @param paired Whether a function and its argument stand before it, one of {@link PAIRING}
 *   between.
 * @returns Whether it does.
 */
const isApplied = (
  pieces: readonly Piece[],
  at: number,
  name: string,
  paired: boolean,
): boolean => {
  const previous = pieces[at - 1];
  if (
    DETERMINERS.has(lowerOf(previous)) ||
    (lowerOf(previous) === THAT && isMarkOrEnd(pieces[at - 2])) ||
    POSSESSIVE.test(lowerOf(previous)) ||
    (lowerOf(previous) === "a" && !isFormula(pieces)) ||
    (name === "sec" &&
      previous?.kind === "number" &&
      !(isTightGroup(pieces[at + 1]) && isMathematicsHeld(pieces, at + 1)))
  ) {
    return false;
  }

  const next = pieces[at + 1];
  const raised =
    (next?.kind === "exponent" &&
      name !== LOGARITHM &&
      !next.negative &&
      (next.power === 2 || next.power === 3)) ||
    (next?.kind === "subscript" && name === LOGARITHM) ||
    (isInverse(next) && INVERSE_NAMES.has(name));
  const argument = pieces[at + (raised ? 2 : 1)];
  const after = pieces[at + (raised ? 3 : 2)];
  if (argument?.kind === "group") {
    return (
      argument.mark === "(" && argument.tight && isMathematicsHeld(pieces, at + (raised ? 2 : 1))
    );
  }

  const asked =
    paired ||
    INSTRUCTIONS.has(lowerOf(pieces.slice(0, at).findLast((each) => !isOf(each, BETWEEN_ASKED))));
  if (argument?.kind === "number" || argument?.kind === "decimal") {
    const angle =
      ANGLE_UNITS.has(lowerOf(after)) || (after?.kind === "symbol" && after.text === "°");

    return (
      (angle || !(after?.kind === "word" || after?.kind === "hyphen")) &&
      (angle || asked || isFormula(pieces) || next?.kind === "subscript")
    );
  }

  if (argument?.kind === "word" && (argument.text === "a" || argument.text === "I")) {
    return false;
  }

  if (isCapitalized(argument) && isLoneLetter(argument)) {
    return asked || isFormula(pieces);
  }

  return isTerm(argument) || isOf(argument, POWERED);
};

/**
 * The words that join a function to the next of a pair ("sin A and cos B").
 */
const PAIRING: ReadonlySet<string> = new Set(["and", "or", ","]);

/**
 * Tell whether a piece is one of {@link PAIRING}.
 *
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isPairing = (piece: Piece | undefined): boolean =>
  PAIRING.has(piece?.kind === "mark" ? piece.mark : lowerOf(piece));

/**
 * Tell each named function's name before its argument it is one ({@link isApplied}), said before
 * its argument as {@link functionSaid} says; a name that follows a function and its argument,
 * "and", "or" or a comma between, or a comma and one of the words ("Find sin A, cos B, and tan
 * C."), is one where a function asked for would be ("Find sin A and cos B." says "Find sine of A
 * and cosine of B.", never "… and cos B").
 *
 * @param pieces The text's pieces.
 * @returns They, each such name a function.
 */
const functionsOf = (pieces: readonly Piece[]): readonly Piece[] => {
  const told: Piece[] = [];
  for (const [at, piece] of pieces.entries()) {
    const name = piece.kind === "word" ? FUNCTION_NAMES.get(piece.text) : undefined;
    const joined = isPairing(pieces[at - 1]);
    const comma = pieces[at - 2];
    const listed =
      joined && pieces[at - 1]?.kind === "word" && comma?.kind === "mark" && comma.mark === ",";
    const term = at - (listed ? 3 : 2);
    const paired = joined && told[term - 1]?.kind === "function" && isTerm(pieces[term]);
    told.push(
      piece.kind === "word" && name !== undefined && isApplied(pieces, at, piece.text, paired)
        ? { kind: "function", name, text: piece.text }
        : piece,
    );
  }

  return told;
};

/**
 * Give a piece's words, ending its sentence where its place says so.
 *
 * @param words The words.
 * @param place The piece's place.
 * @returns The words, and a full stop where the sentence ends.
 */
const ended = (words: string, place: Place): readonly string[] =>
  place.ends ? [words, pause("end", ".")] : [words];

/**
 * Give the words said for a unit squared or cubed ("cm²" "square centimeters"), or none where the
 * word is no such unit.
 *
 * @param piece The word.
 * @param place Its place.
 * @returns The words, or none.
 */
const squareOf = (piece: PieceOf<"word">, place: Place): string | undefined => {
  const { before, next } = place;
  const square = MEASURES.get(piece.text);
  if (
    square === undefined ||
    !isMeasured(piece, before) ||
    next?.kind !== "exponent" ||
    next.negative ||
    (next.power !== 2 && next.power !== 3)
  ) {
    return undefined;
  }

  return `${next.power === 3 ? "cubic" : "square"} ${square}`;
};

/**
 * Give the words said for a rate after a number: its counted unit, one or many, "per" and the unit
 * it is counted per ("5 ft/s" "five feet per second", "1 m/s" "one meter per second"), many in a
 * label's parentheses ({@link isRateLabel}: "Speed (km/h)" "Speed, kilometers per hour").
 *
 * @param piece The rate.
 * @param place Its place.
 * @returns The words.
 */
const rateSaid = (piece: PieceOf<"rate">, place: Place): readonly string[] => {
  if (isAndOr(piece)) {
    return ["and or"];
  }

  const units = rateUnitsOf(piece);
  if (units === undefined) {
    return [piece.text];
  }

  const [[one, many], [per]] = units;
  const single = place.before?.kind === "number" && place.before.value === 1;

  return [`${single ? one : many} per ${per}`];
};

/**
 * Give the words said for a word where it stands: "P" before a probability's events "the
 * probability" ({@link isProbability}); a unit's abbreviation in parentheses by its letters; a
 * Roman numeral where its place reads it ({@link numeralOf}: "Part II" "Part two", "King Odo IV"
 * "King Odo the fourth"); "Copyright" a credit already says nothing ({@link isCreditRepeat}: "©
 * 1968 Copyright"); a temperature scale after a degree's sign nothing (the sign says it); a unit
 * squared or cubed ({@link squareOf}); a unit after a number, one or many, one too where the
 * measure describes the noun after it ({@link isAttributive}: "a 3 kg box" "a three kilogram box"),
 * and ending its sentence where its place says so ({@link isMeasureEnd}); "sq" before a unit
 * "square" and the unit ({@link modifiedOf}), which then says nothing; a run of capitals that names
 * points letter by letter; a lone "a" that is the variable "A"; "m" written against an angle's sign
 * "the measure of" ("m∠W" "the measure of angle W"), "measure of" after "the"; else as
 * {@link wordOf} says it, a word in capitals said as a word in lower case ({@link isShoutedWord}).
 *
 * @param piece The word.
 * @param place Its place.
 * @returns The words.
 */
const wordSaid = (piece: PieceOf<"word">, place: Place): readonly string[] => {
  const { at, before, next, pieces } = place;
  const { text } = piece;
  const month = MONTH_ABBREVIATIONS.get(text);
  if (month !== undefined && isDateMonth(pieces, at)) {
    return [month];
  }

  const state = isStateAt(pieces, at) ? STATES.get(text) : undefined;
  if (state !== undefined) {
    return [state];
  }

  const square = squareOf(piece, place);
  const unit = unitOf(piece, before, next);
  if (isOpening(next) && next?.kind === "group" && next.around === "probability") {
    return ["the probability"];
  }

  if (isAbbreviated(pieces, at)) {
    return [lettersOf(text).toUpperCase()];
  }

  if (isLetterProduct(pieces, at)) {
    return [lettersOf(text.toUpperCase())];
  }

  if (isCriterion(piece, before, next)) {
    return [lettersOf(text)];
  }

  const numeral = numeralOf(pieces, at);
  if (numeral !== undefined) {
    return [numeral];
  }

  if (isCreditRepeat(pieces, at)) {
    return isDated(pieces, at - 1) && isDated(pieces, at + 1) ? [pause("credit", ",")] : [];
  }

  if (before?.kind === "symbol" && before.text === "°" && SCALES.has(text)) {
    return [];
  }

  if (square !== undefined) {
    return [square];
  }

  if (unit !== undefined) {
    const one = (before?.kind === "number" && before.value === 1) || isAttributive(pieces, at);
    return ended(one ? unit[0] : unit[1], place);
  }

  const modified = modifiedOf(piece, before, next);
  if (modified !== undefined) {
    const [power, [one, many]] = modified;
    return [`${power} ${before?.kind === "number" && before.value === 1 ? one : many}`];
  }

  if (modifiedOf(before, pieces[at - 2], piece) !== undefined) {
    return [];
  }

  if (NAME.test(text) && isNamed(place.named, text)) {
    return [lettersOf(text)];
  }

  if (text === "a" && isVariableA(pieces, at)) {
    return ["A"];
  }

  if (text === "m" && next?.kind === "symbol" && next.text === "∠") {
    return [lowerOf(before) === "the" ? "measure of" : "the measure of"];
  }

  return [isShoutedWord(piece) ? text.toLowerCase() : wordOf(text)];
};

/**
 * Give the words said for a whole number: a year by its hundreds ({@link isYear}), a year prose
 * writes as written ({@link isWrittenYear}), a day after a month by its ordinal ("Sept. 3"
 * "September third"), and so the day that ends a range of its days ({@link isDayRangeEnd}: "April
 * 6-10" "April sixth to tenth"), else its words; a comma after it where a number follows, a list,
 * but never after a date's day or year ({@link isDateDay}, {@link isDateYear}): a date is said with
 * the marks its text holds and no other ("July 9 2031" "July ninth two thousand thirty-one"), so an
 * item that asks where a date's comma goes is not answered by its reading.
 *
 * @param piece The number.
 * @param place Its place.
 * @returns The words.
 */
const numberSaid = (piece: PieceOf<"number">, place: Place): readonly string[] => {
  if (
    isDated(place.pieces, place.at) &&
    isCapitalized(place.next) &&
    !isCreditRepeat(place.pieces, place.at + 1)
  ) {
    return [yearWords(piece.value), pause("credit", ",")];
  }

  const day =
    isDayNumber(piece) &&
    (isMonthAt(place.pieces, placeBefore(place.pieces, place.at)) ||
      isDayRangeEnd(place.pieces, place.at));
  const listed =
    !isDateDay(place.pieces, place.at) &&
    !isDateYear(place.pieces, place.at) &&
    (place.next?.kind === "number" || place.next?.kind === "digits")
      ? [pause("list", ",")]
      : [];
  if (isWrittenYear(place.pieces, place.at)) {
    return [...ended(piece.written, place), ...listed];
  }

  const words = day ? ordinalWords(piece.value) : numberWords(piece.value);
  const year = isYear(place.pieces, place.at);

  return [...ended(year ? yearWords(piece.value) : words, place), ...listed];
};

/**
 * Give the words said for dollars: whole dollars, "dollar" for one, a denomination or a measure
 * describing the noun after it ({@link isAttributive}: "a $20 ticket" "a twenty dollar ticket");
 * cents alone where there are no dollars; both joined by "and"; an amount past cents, three digits
 * or more after its point, as a decimal of dollars ("$31.875" "thirty-one point eight seven five
 * dollars").
 *
 * @param piece The amount.
 * @param place Its place.
 * @returns The words.
 */
const dollarsSaid = (piece: PieceOf<"dollars">, place: Place): readonly string[] => {
  const one =
    piece.value === 1 ||
    isDenomination(place.pieces, place.at) ||
    isAttributive(place.pieces, place.at);
  const dollars = `${numberWords(piece.value)} ${one ? "dollar" : "dollars"}`;
  if (piece.cents !== undefined && piece.cents.length > 2) {
    const digits = charactersOf(piece.cents).map(digitWord).join(" ");
    return ended(`${numberWords(piece.value)} point ${digits} dollars`, place);
  }

  const cents = Number(piece.cents ?? "0");
  const centsWords = `${numberWords(cents)} ${cents === 1 ? "cent" : "cents"}`;
  if (cents === 0) {
    return ended(dollars, place);
  }

  return ended(piece.value === 0 ? centsWords : `${dollars} and ${centsWords}`, place);
};

/**
 * Tell whether an exponent raises ten in scientific notation, after a times sign ("4 × 10³"), where
 * a power of ten is said by its ordinal ("ten to the third power").
 *
 * @param pieces The text's pieces.
 * @param at The exponent's place.
 * @returns Whether it does.
 */
const isScientific = (pieces: readonly Piece[], at: number): boolean => {
  const [base, times] = [pieces[at - 1], pieces[at - 2]];
  return (
    base?.kind === "number" && base.value === 10 && times?.kind === "sign" && times.sign === "×"
  );
};

/**
 * Give the words a subscript says: its digits as a number, "ₙ" and "ₓ" their letters, a sign first
 * "negative" and between "minus" or "plus" ("₋₁" "negative one", "ₙ₋₁" "N minus one").
 *
 * @param piece The subscript.
 * @returns The words.
 */
const subscriptWords = (piece: PieceOf<"subscript">): readonly string[] => {
  const written = charactersOf(piece.text)
    .map((character) => SUBSCRIPTS.get(character) ?? character)
    .join("");

  return (written.match(SUBSCRIPT_PART) ?? []).map((part, at) => {
    if (part === "−") {
      return at === 0 ? "negative" : "minus";
    }

    if (part === "+") {
      return "plus";
    }

    return LETTER.test(part) ? part : numberWords(Number(part));
  });
};

/**
 * Give the words said for a subscript: nothing after a named function, which says its base
 * ({@link functionSaid}); else "sub" and its words ("x₁" "X sub one").
 *
 * @param piece The subscript.
 * @param place Its place.
 * @returns The words.
 */
const subscriptSaid = (piece: PieceOf<"subscript">, place: Place): readonly string[] =>
  place.before?.kind === "function" ? [] : ["sub", ...subscriptWords(piece)];

/**
 * Give the words said for a named function: its inverse's name where the power minus one follows
 * it ({@link INVERSE_NAMES}: "sin⁻¹ x" "arc sine of X"), else its name, a power right after it
 * ("sin²x" "sine squared of X") or a logarithm's base ("log₂ 8" "log base two of eight"), then
 * "of".
 *
 * @param piece The function.
 * @param place Its place.
 * @returns The words.
 */
const functionSaid = (piece: PieceOf<"function">, place: Place): readonly string[] => {
  const { next } = place;
  if (isInverse(next)) {
    return [INVERSE_NAMES.get(piece.text) ?? piece.name, "of"];
  }

  if (next?.kind === "exponent") {
    return [piece.name, next.power === 3 ? "cubed" : "squared", "of"];
  }

  if (next?.kind === "subscript") {
    return [piece.name, "base", ...subscriptWords(next), "of"];
  }

  return [piece.name, "of"];
};

/**
 * Give the word a root's sign names its root by: "square", or its index's ordinal ("∛" "cube", "⁵√"
 * "fifth").
 *
 * @param piece The root's sign.
 * @returns The word.
 */
const rootNameOf = (piece: PieceOf<"root">): string => {
  const index = ROOT_INDEXES.get(piece.text);
  if (index === undefined) {
    return "square";
  }

  return index === 3 ? "cube" : ordinalWords(index);
};

/**
 * Give the words a root's sign says: "the square root of", or its index's ordinal's ("∛x" "the
 * cube root of X", "⁵√x" "the fifth root of X"); only "of" right after the words that name it
 * already ("the cube root ∛8" "the cube root of eight"), "times" before it after an operand.
 *
 * @param piece The root's sign.
 * @param place Its place.
 * @returns The words.
 */
const rootSaid = (piece: PieceOf<"root">, place: Place): readonly string[] => {
  const { at, before, pieces } = place;
  const name = rootNameOf(piece);
  if (lowerOf(before) === "root" && lowerOf(pieces[at - 2]) === name) {
    return ["of"];
  }

  return [...(isOperand(before) ? ["times"] : []), `the ${name} root of`];
};

/**
 * Give the words said for an exponent: nothing after a unit it squares or cubes (the unit says
 * "square" or "cubic") or after a named function (which says it); "inverse" for the power minus one
 * on a function's letter ({@link isInverseNamed}: "f⁻¹(x)" "F inverse of X"); any other negative
 * power and a power of ten in scientific notation ({@link isScientific}) by its ordinal; a letter's
 * power by its letter ("to the N power"); "squared", "cubed", else by its ordinal.
 *
 * @param piece The exponent.
 * @param place Its place.
 * @returns The words.
 */
const exponentSaid = (piece: PieceOf<"exponent">, place: Place): readonly string[] => {
  const { before, at, pieces } = place;
  const squareOrCube = !piece.negative && (piece.power === 2 || piece.power === 3);
  if (before?.kind === "function") {
    return [];
  }

  if (isMeasured(before, pieces[at - 2]) && squareOrCube && !isAbbreviated(pieces, at - 1)) {
    return [];
  }

  if (isInverse(piece) && isInverseNamed(pieces, at, functionLettersOf(pieces))) {
    return ["inverse"];
  }

  if (typeof piece.power === "string") {
    return [`to the ${piece.power.toUpperCase()} power`];
  }

  if (piece.negative) {
    return [`to the negative ${ordinalWords(piece.power)} power`];
  }

  if (!isScientific(pieces, at) && squareOrCube) {
    return [piece.power === 2 ? "squared" : "cubed"];
  }

  return [`to the ${ordinalWords(piece.power)} power`];
};

/**
 * The words that open a sentence after a formula's close ("Then", "Which", "Find"), each written
 * with its capital; a name or a title ("Jose", "Ms."), a capital alone and any other word may go
 * on the sentence the formula stands in.
 */
const SENTENCE_OPENERS: ReadonlySet<string> = new Set([
  "A",
  "An",
  "Are",
  "Calculate",
  "Choose",
  "Compute",
  "Determine",
  "Do",
  "Does",
  "Evaluate",
  "Explain",
  "Find",
  "Graph",
  "How",
  "If",
  "In",
  "Is",
  "Let",
  "Name",
  "Next",
  "Now",
  "Select",
  "Show",
  "Simplify",
  "So",
  "Solve",
  "The",
  "Then",
  "These",
  "This",
  "Use",
  "What",
  "Which",
  "Who",
  "Why",
  "Write",
]);

/**
 * The words of {@link SENTENCE_OPENERS} a sentence holds mid-way as often as it opens with them,
 * capitalized in a title or naming a letter ("(x + 1) A = 5", "(2015) The Times"): each opens a
 * sentence after a formula's close only before a word in small letters ("(p + 1) The slope").
 */
const MIDWAY_OPENERS: ReadonlySet<string> = new Set(["A", "An", "In", "Is", "So", "The", "This"]);

/**
 * A word in small letters, two or more first ("slope", "is"; never "b").
 */
const SMALL_WORD = regex("^\\p{Ll}{2}", "u");

/**
 * Give the pause the close of a group, an absolute value, a set or a stacked fraction says before
 * what follows it: none before a mark or at the text's end; a full stop where the close ends a
 * formula and one of {@link SENTENCE_OPENERS} follows, the formula's sentence ended ("q = 4(p + 1)
 * Name the slope." "Q equals four, open parenthesis, P plus one, close parenthesis. Name the
 * slope."), one of {@link MIDWAY_OPENERS} only before a word in small letters; else a comma ("The
 * point (2, 3) Jose plotted", "(4 marks) Use", "(x + 1) A = 5").
 *
 * @param next The piece after the close, or none at the text's end.
 * @param after The piece after that, or none.
 * @param formula Whether the close ends a formula: mathematics's, not words'.
 * @returns The pause.
 */
const pauseBefore = (
  next: Piece | undefined,
  after: Piece | undefined,
  formula: boolean,
): readonly string[] => {
  if (isMarkOrEnd(next)) {
    return [];
  }

  const opens =
    next?.kind === "word" &&
    SENTENCE_OPENERS.has(next.text) &&
    (!MIDWAY_OPENERS.has(next.text) || (after?.kind === "word" && SMALL_WORD.test(after.text)));

  return formula && opens ? [pause("end", ".")] : [pause("group", ",")];
};

/**
 * Tell whether an opening stands where a noun before it names what it opens already: right after
 * the noun, or after "is" or "are" right after it ("the set {2, 4}", "The set is {2, 4}."), where
 * its own noun would say it twice.
 *
 * @param pieces The text's pieces.
 * @param at The opening's place.
 * @param nouns The nouns that name it.
 * @returns Whether it does.
 */
const isNamedBefore = (
  pieces: readonly Piece[],
  at: number,
  nouns: ReadonlySet<string>,
): boolean => {
  const before = lowerOf(pieces[at - 1]);

  return (
    nouns.has(before) ||
    ((before === "is" || before === "are") && nouns.has(lowerOf(pieces[at - 2])))
  );
};

/**
 * An interval's places: its opening's, its comma's between the endpoints, and its close's.
 */
interface Ends {
  readonly from: number;
  readonly comma: number;
  readonly to: number;
}

/**
 * Give an interval's places ({@link Ends}) from the place of its opening or its close.
 *
 * @param pieces The text's pieces, told.
 * @param at The place of the opening or the close.
 * @returns Its places, or none where no interval's symbol stands there.
 */
const endsOf = (pieces: readonly Piece[], at: number): Ends | undefined => {
  const opens = isOpening(pieces[at]);
  const step = opens ? 1 : -1;
  let depth = 0;
  for (let other = at + step; other >= 0 && other < pieces.length; other += step) {
    const each = pieces[other];
    if (isOpening(each) === opens && each?.kind === "group") {
      depth += 1;
    } else if (each?.kind === "group" && depth > 0) {
      depth -= 1;
    } else if (each?.kind === "group") {
      const [from, to] = opens ? [at, other] : [other, at];
      const comma = lonelyCommaOf(pieces.slice(from + 1, to));

      return comma === undefined ? undefined : { comma: from + 1 + comma, from, to };
    }
  }

  return undefined;
};

/**
 * Give the places of each endpoint of an interval a parenthesis leaves out: one beside "(" or ")"
 * that is not infinity ("(2, ∞)", "[0, 4π)"), its places in order.
 *
 * @param pieces The text's pieces, told.
 * @param ends The interval's places.
 * @returns Each such endpoint's places.
 */
const excludedOf = (pieces: readonly Piece[], ends: Ends): readonly (readonly number[])[] => {
  const [opening, closing] = [pieces[ends.from], pieces[ends.to]];
  const sides: [boolean, number, number][] = [
    [opening?.kind === "group" && opening.mark === "(", ends.from + 1, ends.comma],
    [closing?.kind === "group" && closing.mark === ")", ends.comma + 1, ends.to],
  ];

  return sides.flatMap(([parenthesis, start, end]) => {
    const places = Array.from({ length: end - start }, (_, offset) => start + offset);

    return parenthesis && !places.some((each) => isInfinity(pieces[each])) ? [places] : [];
  });
};

/**
 * Tell whether a text's own word names an interval before its opening: one of {@link INTERVALS}
 * right before it, or "interval" before it ({@link isNamedBefore}: "on the interval (−∞, 6)").
 *
 * @param pieces The text's pieces, told.
 * @param at The opening's place.
 * @returns Whether it does.
 */
const isIntervalNamed = (pieces: readonly Piece[], at: number): boolean =>
  INTERVALS.has(lowerOf(pieces[at - 1])) || isNamedBefore(pieces, at, INTERVAL_NOUNS);

/**
 * Tell whether an interval is open: both its symbols parentheses and an endpoint not infinity
 * ({@link excludedOf}: "(2, ∞)", "(a, b)"), so `read` names it "the open interval" where no word of
 * the text's does; "(−∞, ∞)" leaves no endpoint out.
 *
 * @param pieces The text's pieces, told.
 * @param ends The interval's places.
 * @returns Whether it is.
 */
const isOpenInterval = (pieces: readonly Piece[], ends: Ends): boolean => {
  const [opening, closing] = [pieces[ends.from], pieces[ends.to]];

  return (
    opening?.kind === "group" &&
    opening.mark === "(" &&
    closing?.kind === "group" &&
    closing.mark === ")" &&
    excludedOf(pieces, ends).length > 0
  );
};

/**
 * Give the words an interval's endpoints a parenthesis leaves out ({@link excludedOf}) are said
 * with after its close: none where `read` names it "the open interval" ({@link isOpenInterval},
 * {@link isIntervalNamed}); else ", not including" and each such endpoint's words, "or" between
 * two ("on the interval (−∞, 6)" "… to six, not including six", "[0, 4π)" "… inclusive to four pi,
 * not including four pi").
 *
 * @param place The close's place.
 * @returns The words.
 */
const excludingOf = (place: Place): readonly string[] => {
  const ends = endsOf(place.pieces, place.at);
  if (
    ends === undefined ||
    (isOpenInterval(place.pieces, ends) && !isIntervalNamed(place.pieces, ends.from))
  ) {
    return [];
  }

  const said = excludedOf(place.pieces, ends).map((places) =>
    places.flatMap((each) => saidOf(place.pieces, each, place.named, place.variables)),
  );

  return said.length === 0
    ? []
    : [
        ",",
        "not including",
        ...said.flatMap((words, side) => (side === 0 ? words : ["or", ...words])),
      ];
};

/**
 * Give the words said for a grouping symbol: a unit's abbreviation's parentheses a pause; a
 * radicand's or a named function's argument's "the quantity" where it holds more than one term, a
 * power's where it holds an operation ({@link isOperated}), and its close a pause; a
 * vector's "the vector" unless the
 * word "vector" says it before ({@link isNamedBefore}); an interval's "the interval from" ("from"
 * where the text names it, {@link isIntervalNamed}; "the open interval from" where it is open,
 * {@link isOpenInterval}), a bracket's endpoint "inclusive", an endpoint a parenthesis leaves out
 * not included after its close ({@link excludingOf}), its close no pause before a word in small
 * letters ({@link SMALL_WORD}: "The interval [2, ∞) is closed." "… to infinity is closed.") but
 * after what it leaves out or a stretch a preposition takes over ({@link isSpanClose}: "On (−∞,
 * −5) the curve falls." "… to negative five, the curve falls."); a probability's "of"; a
 * function's argument's opening "of", its close nothing but before a word that opens a sentence;
 * mathematics's its words ({@link GROUPS}), set off by commas; words' a pause. A close's pause is
 * {@link pauseBefore}'s, none after a mark that ends what it holds ("(a fox ran!) Then"); an
 * opening's a comma alone ("Q(R and S)" "Q, open parenthesis, R and S").
 *
 * @param piece The symbol.
 * @param place Its place.
 * @returns The words.
 */
const groupSaid = (piece: PieceOf<"group">, place: Place): readonly string[] => {
  const { before, next } = place;
  const opens = CLOSING.has(piece.mark);
  const opening =
    before === undefined || before.kind === "group" || before.kind === "mark"
      ? []
      : [pause("group", ",")];
  const closing =
    isSetClose(next) || (!opens && before?.kind === "mark")
      ? []
      : pauseBefore(
          next,
          place.pieces[place.at + 2],
          !opens && piece.around !== "words" && piece.around !== "abbreviation",
        );
  switch (piece.around) {
    case "radicand":
    case "function":
    case "power": {
      if (opens) {
        return piece.quantity ? ["the quantity"] : [];
      }

      return closing;
    }
    case "vector": {
      if (opens) {
        return isNamedBefore(place.pieces, place.at, VECTORS) ? [] : ["the vector"];
      }

      return closing;
    }
    case "interval": {
      const ends = endsOf(place.pieces, place.at);
      if (opens) {
        if (isIntervalNamed(place.pieces, place.at)) {
          return ["from"];
        }

        return ends !== undefined && isOpenInterval(place.pieces, ends)
          ? ["the open interval from"]
          : ["the interval from"];
      }

      const running =
        next?.kind === "word" && SMALL_WORD.test(next.text) && !isSpanClose(place.pieces, place.at);
      const excluding = excludingOf(place);

      return [
        ...(piece.mark === "]" ? ["inclusive"] : []),
        ...excluding,
        ...(running ? (excluding.length > 0 ? [pause("group", ",")] : []) : closing),
      ];
    }
    case "probability": {
      return opens ? ["of"] : closing;
    }
    case "argument": {
      if (opens) {
        return piece.quantity ? ["of", "the quantity"] : ["of"];
      }

      return piece.quantity || closing.some((part) => saidOfPart(part) === ".") ? closing : [];
    }
    case "mathematics": {
      return [...opening, GROUPS.get(piece.mark) ?? piece.mark, ...closing];
    }
    case "abbreviation":
    case "words": {
      return opens ? opening : closing;
    }
  }
};

/**
 * The pieces after which a minus sign is an operation's: a number in any form, a blank, a letter,
 * a unit, a power, a letter's subscript, a point's name, a percent's or a degree's sign, and what
 * closes a group, a bar
 * or a stacked fraction; and a word, a quantity's noun ("5 apples − 2 apples"), where the sign
 * stands apart from what follows it ({@link isAfterOperand}).
 */
const BEFORE_MINUS: ReadonlySet<Kind> = new Set([
  "number",
  "digits",
  "decimal",
  "fraction",
  "coefficient",
  "dollars",
  "ordinal",
  "time",
  "blank",
  "word",
  "variable",
  "exponent",
  "primed",
  "segment",
  "subscript",
]);

/**
 * Tell whether a minus sign follows what ends an operand, so it is "minus": a term, a closing
 * group, bar or brace, a power, a unit ({@link isOperand}) or a blank, a point's name; or a word
 * with the sign apart from what follows ("cats − dogs"), where a sign written against the number
 * after a word is that number's ("Is it true that −3 < 2?"). Anywhere else (a text's or a
 * sentence's start, an opening group, another sign, a comma, "and/or" before the next operand: "5
 * and/or −3") it is "negative".
 *
 * @param before The piece before the sign.
 * @param sign The sign.
 * @returns Whether it does.
 */
const isAfterOperand = (before: Piece | undefined, sign: Piece | undefined): boolean => {
  if (isOperand(before) || (isOf(before, BEFORE_MINUS) && before?.kind !== "word")) {
    return true;
  }

  return before?.kind === "word" && sign?.kind === "sign" && !sign.tight;
};

/**
 * Give the words said for a minus sign (U+2212, or a hyphen-minus): "to" in a range, "negative" on
 * a number of a list, "minus" after an operand ({@link isAfterOperand}), else "negative". It is
 * never dropped.
 *
 * @param place The sign's place.
 * @returns The words.
 */
const minusSaid = (place: Place): readonly string[] => {
  if (isRange(place.pieces, place.at)) {
    return ["to"];
  }

  if (isListed(place.pieces, place.at)) {
    return [pause("list", ","), "negative"];
  }

  return [isAfterOperand(place.before, place.pieces[place.at]) ? "minus" : "negative"];
};

/**
 * The words of each comparison but its "is", which a sentence that already says "is" leaves out
 * ("Is 3 > 2?" is "Is three greater than two?").
 */
const COMPARISONS: ReadonlyMap<string, string> = new Map([
  ["<", "less than"],
  [">", "greater than"],
  ["≤", "less than or equal to"],
  ["≥", "greater than or equal to"],
  ["≠", "not equal to"],
]);

/**
 * Give the words said for a sign: a dash in a run of a triangle's angles' measures a pause
 * ({@link isInAngleRun}: "a 50°-60°-70° triangle"); an en dash "to" between two numbers, "minus"
 * after an operand, else a pause; "=" "equal" in a question asked with "do" or "does"; a comparison
 * without its "is" where its sentence says it ({@link comparisonIs}); a minus sign as
 * {@link minusSaid} says; an arrow a limit's "approaches" ({@link isApproaching}); any other its
 * words ({@link SIGNS}).
 *
 * @param piece The sign.
 * @param place Its place.
 * @returns The words.
 */
const signSaid = (piece: PieceOf<"sign">, place: Place): readonly string[] => {
  const { before, next } = place;
  if (isInAngleRun(place.pieces, place.at)) {
    return [pause("dash", ",")];
  }

  if (piece.sign === "–") {
    if (before?.kind === "number" && next?.kind === "number") {
      return ["to"];
    }

    return isOperand(before) ? ["minus"] : [pause("dash", ",")];
  }

  if (TILDES.has(piece.sign)) {
    return [tildeAt(place.pieces, place.at, place.named) ?? piece.sign];
  }

  if (piece.sign === "=" && isAskedWithDo(place.pieces, place.at)) {
    return ["equal"];
  }

  const comparison = COMPARISONS.get(piece.sign);
  if (comparison !== undefined && comparisonIs(place.pieces, place.at) === "dropped") {
    return [comparison];
  }

  if (MINUS.has(piece.sign)) {
    return minusSaid(place);
  }

  if (piece.sign === ARROW && isPairMap(place.pieces, place.at)) {
    return ["maps to"];
  }

  if (
    piece.sign === ARROW &&
    (isApproaching(before, next, place.pieces[place.at + 2]) ||
      (isApproachFrom(before) &&
        isLimitSentence(place.pieces, place.at) &&
        !isMappedBefore(place.pieces, place.at)))
  ) {
    return ["approaches"];
  }

  return [SIGNS.get(piece.sign) ?? piece.sign];
};

/**
 * Give the opening symbol of the group a piece stands in, groups closed before it passed over.
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns The opening symbol, or none outside any group.
 */
const enclosingOf = (pieces: readonly Piece[], at: number): Piece | undefined => {
  let depth = 0;
  for (const each of pieces.slice(0, at).toReversed()) {
    if (isClosing(each)) {
      depth += 1;
    } else if (isOpening(each)) {
      if (depth === 0) {
        return each;
      }

      depth -= 1;
    }
  }

  return undefined;
};

/**
 * Give the words said for a mark: the comma between an interval's endpoints "to", after a bracket's
 * endpoint "inclusive to" ("[2, ∞)" "the interval from two inclusive to infinity"), the interval's
 * opening being the group it stands in ({@link enclosingOf}), so a comma after the interval closes
 * or inside a group an endpoint holds ("(f(0), ∞)") is a pause; a colon
 * set apart by spaces between two runs of capitals that may name points ({@link isNameRun}) is a
 * ratio's, "to" ("AB : DE" "A B to D E"); a full stop after a unit before a word in lower case is
 * the unit's abbreviation's own ("4 in. long"), unsaid, and so is a date's month abbreviation's
 * ({@link isMonthPoint}: "Sept. 3" "September third"); the semicolon a bar between a table's rows
 * is said as ({@link isRowBar}), a pause; any other mark as written.
 *
 * @param piece The mark.
 * @param place Its place.
 * @returns The words.
 */
const markSaid = (piece: PieceOf<"mark">, place: Place): readonly string[] => {
  const { at, before, next, pieces } = place;
  if (isMonthPoint(pieces, at) && isDateMonth(pieces, at - 1)) {
    return [];
  }

  if (piece.rowBar === true) {
    return [pause("table", ";")];
  }

  const group = enclosingOf(pieces, at);
  if (piece.mark === "," && group?.kind === "group" && group.around === "interval") {
    return group.mark === "[" ? ["inclusive", "to"] : ["to"];
  }

  if (piece.mark === ":" && piece.spaced && !piece.glued && isNameRun(before) && isNameRun(next)) {
    return ["to"];
  }

  return piece.mark === "." &&
    before?.kind === "word" &&
    unitOf(before, pieces[at - 2], piece) !== undefined &&
    next?.kind === "word" &&
    !CAPITAL.test(next.text)
    ? []
    : [piece.mark];
};

/**
 * Give the words said for a symbol: "%" nothing before "percent", a trademark's mark nothing, "©"
 * nothing beside "Copyright" (the word says it), a dollar's sign nothing before a blank (the blank
 * says it: "$ __" "blank dollars") and else "dollar" ("the $ sign"); a degree's sign "degree"
 * after one, before an angle's word, where it measures a turn ({@link isTurn}), an angle of a
 * triangle's ({@link isInAngleRun}) or describes the noun after it ({@link isAttributive}), else
 * "degrees", and the scale after it; any other its word ({@link SYMBOLS}).
 *
 * @param piece The symbol.
 * @param place Its place.
 * @returns The words.
 */
const symbolSaid = (piece: PieceOf<"symbol">, place: Place): readonly string[] => {
  const { at, before, next, pieces } = place;
  if (
    (piece.text === "%" && lowerOf(next) === "percent") ||
    TRADEMARKS.has(piece.text) ||
    isCreditRepeat(pieces, at) ||
    (piece.text === "$" && next?.kind === "blank")
  ) {
    return [];
  }

  if (piece.text === "$") {
    return ["dollar"];
  }

  if (piece.text === "∠" && ANGLE_NOUNS.has(lowerOf(before))) {
    return [];
  }

  if (piece.text === DELTA && isFigureDelta(pieces, at)) {
    return ["triangle"];
  }

  if (piece.text !== "°") {
    return [SYMBOLS.get(piece.text) ?? piece.text];
  }

  const scale = next?.kind === "word" ? SCALES.get(next.text) : undefined;
  const one =
    (before?.kind === "number" && before.value === 1) ||
    ANGLES.has(lowerOf(next)) ||
    isTurn(pieces, at) ||
    isInAngleRun(pieces, at) ||
    isAttributive(pieces, at);

  return [one ? "degree" : "degrees", ...(scale === undefined ? [] : [scale])];
};

/**
 * The noun an angle's sign may follow, which already says it ("the obtuse angle ∠F G H", one
 * "angle"): the sign after it is unsaid. A plural's list keeps each sign ("angles ∠1 and ∠2").
 */
const ANGLE_NOUNS: ReadonlySet<string> = new Set(["angle"]);

/**
 * The verbs that carry a figure to its image, before the first of two triangles' names ("Which
 * rotation takes ΔS to ΔT?", "maps ΔK onto ΔM").
 */
const CARRYING_VERBS: ReadonlySet<string> = new Set([
  "take",
  "takes",
  "map",
  "maps",
  "carry",
  "carries",
  "move",
  "moves",
  "send",
  "sends",
  "reflect",
  "reflects",
  "rotate",
  "rotates",
  "translate",
  "translates",
  "dilate",
  "dilates",
]);

/**
 * The words that name where a carried figure lands, between its name and its image's ("ΔS to
 * ΔT", "ΔK onto ΔM").
 */
const LANDING_WORDS: ReadonlySet<string> = new Set(["to", "onto"]);

/**
 * Tell whether a capital delta stands before a capital alone that no sign, number or decimal
 * follows ("ΔT = 4" is a change's value).
 *
 * @param pieces The text's pieces.
 * @param at The delta's place.
 * @returns Whether it does.
 */
const isDeltaName = (pieces: readonly Piece[], at: number): boolean => {
  const [delta, next, after] = pieces.slice(at, at + 3);

  return (
    delta?.kind === "symbol" &&
    delta.text === DELTA &&
    next?.kind === "word" &&
    CAPITAL_ALONE.test(next.text) &&
    after?.kind !== "sign" &&
    !isOf(after, NUMERALS)
  );
};

/**
 * Tell whether a capital delta names a triangle, a figure and its image in its sentence: a delta's
 * name ({@link isDeltaName}) right after a verb that carries it ({@link CARRYING_VERBS}), and the
 * names in pairs, each pair's second right after the first's last point and "to" or "onto" ("Which
 * rotation takes ΔS to ΔT?", "… ΔS to its image, ΔT", "takes ΔP to ΔQ, and ΔQ to ΔR", "maps ΔF G H
 * onto ΔJ K L"); or one later name right after "the image of" ("ΔT is the image of ΔS"). A "to"
 * elsewhere ("Take ΔH to be negative, so ΔG falls.", "Take ΔU equal to ΔQ.") lands nothing, and
 * names in any other sentence ("During the rotation, compare ΔK and ΔU.") and one alone are
 * changes, "delta".
 *
 * @param pieces The text's pieces.
 * @param at The delta's place.
 * @returns Whether it does.
 */
const isFigureDelta = (pieces: readonly Piece[], at: number): boolean => {
  const isEnd = (each: Piece | undefined): boolean =>
    each?.kind === "mark" && SENTENCE_ENDS.has(each.mark);
  const start = pieces.findLastIndex((each, place) => place < at && isEnd(each)) + 1;
  const stop = pieces.findIndex((each, place) => place > at && isEnd(each));
  const end = stop < 0 ? pieces.length : stop;
  const names = pieces
    .slice(start, end)
    .flatMap((_, place) => (isDeltaName(pieces, start + place) ? [start + place] : []));
  const isPointCapital = (piece: Piece | undefined): boolean =>
    piece?.kind === "word" && CAPITAL_ALONE.test(piece.text);
  const isComma = (piece: Piece | undefined): boolean =>
    piece?.kind === "mark" && piece.mark === ",";
  const endOf = (from: number): number => {
    let last = from + 1;
    while (isPointCapital(pieces[last + 1])) {
      last += 1;
    }

    return last;
  };
  const isLanded = (from: number, name: number): boolean => {
    const close = endOf(from);

    return (
      LANDING_WORDS.has(lowerOf(pieces[close + 1])) &&
      (name === close + 2 ||
        (name === close + 5 &&
          lowerOf(pieces[close + 2]) === "its" &&
          lowerOf(pieces[close + 3]) === "image" &&
          isComma(pieces[close + 4])))
    );
  };
  const isImaged = (name: number): boolean =>
    lowerOf(pieces[name - 1]) === "of" &&
    lowerOf(pieces[name - 2]) === "image" &&
    lowerOf(pieces[name - 3]) === "the";
  const [first, ...later] = names;
  if (first === undefined || later.length === 0 || !names.includes(at)) {
    return false;
  }

  const carried =
    CARRYING_VERBS.has(lowerOf(pieces[first - 1])) &&
    names.length % 2 === 0 &&
    names.every((name, place) => {
      const from = names[place - 1];

      return place % 2 === 0 || (from !== undefined && isLanded(from, name));
    });

  return carried || (later.length === 1 && later.every(isImaged));
};

/**
 * Give the words said for a brace: a stacked fraction "over" between its terms, or "the fraction
 * with numerator … and denominator …" and its close a pause where anything follows, so its
 * denominator's end is heard ("{−5}/{s−4}+7" "… and denominator S minus four, plus seven"); a set's
 * opening "the set", nothing where "set" or "sets" names it already ({@link isNamedBefore}), and
 * its close a pause; the braces around one stacked fraction nothing. A close's pause is
 * {@link pauseBefore}'s.
 *
 * @param piece The brace.
 * @param place Its place.
 * @returns The words.
 */
const braceSaid = (piece: PieceOf<"brace">, place: Place): readonly string[] => {
  if (piece.holds === "nothing") {
    return [];
  }

  if (piece.holds === "set") {
    if (piece.part === "open") {
      return isNamedBefore(place.pieces, place.at, SETS) ? [] : ["the set"];
    }

    return pauseBefore(place.next, place.pieces[place.at + 2], true);
  }

  if (piece.part === "close") {
    return piece.over || place.next?.kind === "brace"
      ? []
      : pauseBefore(place.next, place.pieces[place.at + 2], true);
  }

  if (piece.part === "open") {
    return piece.over ? [] : ["the fraction with numerator"];
  }

  return [piece.over ? "over" : "and denominator"];
};

/**
 * Give the words said for an absolute value's bar: its opening "the absolute value of", "the
 * quantity" where it holds more than one term and "times" after an operand; its close a pause
 * ({@link pauseBefore}), none right before an interval's close, whose words follow the endpoint
 * ("(−∞, |k|]" "…to the absolute value of K inclusive").
 *
 * @param piece The bar.
 * @param place Its place.
 * @returns The words.
 */
const barSaid = (piece: PieceOf<"bar">, place: Place): readonly string[] => {
  const { next } = place;
  if (!piece.opens) {
    return next?.kind === "group" && isClosing(next) && next.around === "interval"
      ? []
      : pauseBefore(next, place.pieces[place.at + 2], true);
  }

  const times = isOperand(place.before) ? ["times"] : [];

  return [
    ...times,
    piece.quantity ? "the absolute value of the quantity" : "the absolute value of",
  ];
};

/**
 * Give the words said for a time: its hour and minutes, the hour alone on the hour before a.m. or
 * p.m.
 *
 * @param piece The time.
 * @param place Its place.
 * @returns The words.
 */
const timeSaid = (piece: PieceOf<"time">, place: Place): readonly string[] =>
  ended(
    piece.minute === 0 && place.next?.kind === "meridiem"
      ? numberWords(piece.hour)
      : `${numberWords(piece.hour)} ${minutesOf(piece.minute)}`,
    place,
  );

/**
 * Give the words said for a coefficient: its number and its letter's unit before a word where the
 * letter is a unit's and no variable of the text ("20g of salt"), else its number and every letter
 * by its name, each a variable ("4x" "four X", "3xy" "three X Y").
 *
 * @param piece The coefficient.
 * @param place Its place.
 * @returns The words.
 */
const coefficientSaid = (piece: PieceOf<"coefficient">, place: Place): readonly string[] => {
  const unit = READ_UNITS.get(piece.letters);
  const number = numberWords(piece.value);
  if (unit !== undefined && place.next?.kind === "word" && !place.variables.has(piece.letters)) {
    return ended(`${number} ${piece.value === 1 ? unit[0] : unit[1]}`, place);
  }

  return ended(`${number} ${lettersOf(piece.letters.toUpperCase())}`, place);
};

/**
 * Give the words said for a word's optional ending: "a(n)" "a or an", "box(es)" "box or boxes".
 *
 * @param piece The ending.
 * @param place Its place.
 * @returns The words.
 */
const optionalSaid = (piece: PieceOf<"optional">, place: Place): readonly string[] => {
  if (piece.text === "(n)") {
    return ["or an"];
  }

  const word = place.before?.kind === "word" ? place.before.text : "";

  return [`or ${word}${piece.text.slice(1, -1)}`];
};

/**
 * Tell whether a formula is one of a list: an operand ({@link Formula}) another operand formula set
 * apart from it or a number ({@link LISTED}) follows with no sign between ("N₂O SO₂", two sums one
 * to a line), as a number a number follows is ({@link numberSaid}), so a pause parts them ("N two
 * O, S O two"); unless its words end with one. A formula written against it multiplies it ("½kx²").
 *
 * @param formula The formula.
 * @param next The piece after it, or none.
 * @returns Whether it is.
 */
const isListedFormula = (formula: Formula, next: Piece | undefined): boolean =>
  formula.operand &&
  ((next?.kind === "formula" && next.formula.operand && next.formula.start > formula.end) ||
    isOf(next, LISTED)) &&
  saidOfPart(formula.parts.at(-1) ?? "") !== ",";

/**
 * The words each piece says where it stands; a blank after a dollar's sign "blank dollars" ("$
 * __").
 */
const SAYERS: ByKind<Place, readonly string[]> = {
  bar: barSaid,
  blank: (_, place) =>
    ended(
      place.before?.kind === "symbol" && place.before.text === "$" ? "blank dollars" : "blank",
      place,
    ),
  brace: braceSaid,
  caret: () => ["to the power of"],
  coefficient: coefficientSaid,
  decade: (piece, place) =>
    ended(piece.year >= 1100 ? decadeWords(piece.year) : pluralOf(numberWords(piece.year)), place),
  decimal: (piece, place) =>
    ended(
      `${piece.text.startsWith(".") ? "" : `${numberWords(piece.whole)} `}point ${charactersOf(piece.digits).map(digitWord).join(" ")}`,
      place,
    ),
  digits: (piece, place) =>
    ended(
      charactersOf(piece.text)
        .map((digit) => (digit === "." ? "point" : digitWord(digit)))
        .join(" "),
      place,
    ),
  dollars: dollarsSaid,
  exponent: exponentSaid,
  file: (piece) => [`${piece.stem} dot ${lettersOf(piece.extension.toUpperCase())}`],
  formula: (piece, place) => [
    ...piece.formula.parts,
    ...(isListedFormula(piece.formula, place.next) ? [pause("list", ",")] : []),
  ],
  fraction: (piece, place) => {
    const numerator = numberWords(piece.numerator);
    if (piece.denominator === 1 || isPartUnnamed(piece)) {
      return ended(`${numerator} over ${numberWords(piece.denominator)}`, place);
    }

    const part = `${numerator} ${piece.numerator === 1 ? piece.one : piece.many}`;

    return ended(place.before?.kind === "number" ? `and ${part}` : part, place);
  },
  function: functionSaid,
  group: groupSaid,
  hyphen: () => [HYPHEN],
  mark: markSaid,
  meridiem: (piece) => [
    marked("meridiem", `${piece.text.slice(0, 1).toLowerCase()}.m.`, piece.text),
  ],
  number: numberSaid,
  optional: optionalSaid,
  ordinal: (piece, place) => ended(ordinalWords(piece.value), place),
  pause: (piece, place) => {
    if (piece.text === "—" && isDated(place.pieces, place.at + 1)) {
      return ["to"];
    }

    const rule = PAUSES.get(piece.text);

    return rule === undefined ? [] : [pause(rule, ",")];
  },
  phone: (piece) =>
    groupsOf(piece).flatMap((group, at) => [
      ...(at === 0 ? [] : [pause("phone", ",")]),
      group === TOLL_FREE ? "eight hundred" : charactersOf(group).map(digitWord).join(" "),
    ]),
  phrase: (piece) => [PHRASES.get(piece.text) ?? piece.text],
  prefix: () => [],
  primed: (piece) => [
    charactersOf(piece.text.replaceAll(" ", ""))
      .map((character) => (LONE_LETTER.test(character.toLowerCase()) ? character : "prime"))
      .join(" ")
      .replaceAll("prime prime", "double prime"),
  ],
  rate: rateSaid,
  ratio: (piece) => [piece.terms.map(numberWords).join(" to ")],
  repeating: (piece, { next }) => {
    const digits = (run: string): string => charactersOf(run).map(digitWord).join(" ");
    const after = digits(`${piece.fixed}${piece.repeated}`);

    return [
      `${numberWords(Number(piece.whole))} point ${after}`,
      pause("repeating", ","),
      `with ${digits(piece.repeated)} repeating`,
      ...(next === undefined || next.kind === "mark" ? [] : [pause("repeating", ",")]),
    ];
  },
  root: rootSaid,
  segment: (piece, { before }) => {
    const letters = lettersOf(piece.text.slice(1));

    return [FIGURES.has(lowerOf(before)) ? letters : `segment ${letters}`];
  },
  sign: signSaid,
  slash: (_, place) =>
    isAfterOptions(place.pieces, place.at)
      ? [pause("options", ","), "over", pause("options", ",")]
      : ["over"],
  subscript: subscriptSaid,
  suffix: () => [],
  symbol: symbolSaid,
  time: timeSaid,
  variable: () => ["A"],
  word: wordSaid,
};

/**
 * Tell whether a number in any form or a blank ends its sentence before the capitalized word after
 * it with nothing between ("AB = 6 BC = 8", givens one to a line run together): never before its
 * unit or a run of capitals that may name points written against it ({@link isGluedNameRun}: "AB =
 * 2DE", "2AB = CD", where the number is the run's coefficient), nor a year a copyright dates, a
 * year after "in" ({@link isYearAfterWord}), a year prose writes ({@link isWrittenYear}), a number
 * after an article ("the 12 Dutch towns"), one right after an opening quotation mark, which opens
 * the quotation's phrase ({@link isQuotedLead}: "“12 Ships and $5,000” by Ann Lee"), a date's day
 * before its month ({@link isDayBeforeMonth}), or a date's day or year ({@link isDateDay},
 * {@link isDateYear}: "On June 3 2031 Sam left." and "On Monday July 9 Sam left." say no stop the
 * text does not hold).
 *
 * @param pieces The text's pieces, told.
 * @param at The piece's place.
 * @returns Whether it does.
 */
const endsBefore = (pieces: readonly Piece[], at: number): boolean => {
  const [piece, next] = [pieces[at], pieces[at + 1]];

  return (
    piece !== undefined &&
    ENDS_SENTENCE.has(piece.kind) &&
    isCapitalized(next) &&
    !isGluedNameRun(next) &&
    !(next?.kind === "word" && isUnitWord(next, piece, pieces[at + 2])) &&
    !isDated(pieces, at) &&
    !isYearAfterWord(pieces, at) &&
    !isWrittenYear(pieces, at) &&
    !ARTICLES.has(lowerOf(pieces[at - 1])) &&
    !isQuotedLead(pieces, at) &&
    !isDayBeforeMonth(pieces, at) &&
    !isDateDay(pieces, at) &&
    !isDateYear(pieces, at)
  );
};

/**
 * Tell whether a number is a date's day written before its month ("9 July 2031"), which ends no
 * sentence: the date is said with the marks its text holds ("On 9 July 2031" "On nine July two
 * thousand thirty-one").
 *
 * @param pieces The text's pieces.
 * @param at The number's place.
 * @returns Whether it is.
 */
const isDayBeforeMonth = (pieces: readonly Piece[], at: number): boolean =>
  isDayNumber(pieces[at]) && isMonthAt(pieces, at + 1);

/**
 * Tell whether a piece is a number a month's day may be: from 1 to 31.
 *
 * @param piece The piece.
 * @returns Whether it is.
 */
const isDayNumber = (piece: Piece | undefined): boolean =>
  piece?.kind === "number" && piece.value >= 1 && piece.value <= 31;

/**
 * The words before a month that make its bare abbreviation a date's ("on Jan 3", "by Dec 9").
 */
const DATE_LEADS: ReadonlySet<string> = new Set(["on", "by"]);

/**
 * Tell whether a piece is a four-digit number, a date's year where a month or a day comes before
 * it.
 *
 * @param piece The piece.
 * @returns Whether it is.
 */
const isYearDigits = (piece: Piece | undefined): boolean =>
  piece?.kind === "number" && YEAR_DIGITS.test(piece.written);

/**
 * Tell whether a word is a state's code after its city, said by the state's name ({@link STATES}:
 * "Columbus, OH" "Columbus, Ohio"): a written comma before it and before that a word written as a
 * name is ({@link NAME_WORD}), none a sentence or a clause opens with ({@link SENTENCE_OPENERS},
 * {@link CLAUSE_OPENERS}) nor a reply's ({@link REPLY_WORDS}: "Sure, OK."). A place's line, the
 * city and its state's code, is how American English writes a city's place, and the code is
 * read as the state it names.
 *
 * @param pieces The text's pieces.
 * @param at The word's place.
 * @returns Whether it is.
 */
const isStateAt = (pieces: readonly Piece[], at: number): boolean => {
  const [piece, comma, city] = [pieces[at], pieces[at - 1], pieces[at - 2]];

  return (
    piece?.kind === "word" &&
    STATES.has(piece.text) &&
    isCommaPiece(comma) &&
    city?.kind === "word" &&
    NAME_WORD.test(city.text) &&
    !SENTENCE_OPENERS.has(city.text) &&
    !CLAUSE_OPENERS.has(city.text) &&
    !REPLY_WORDS.has(lowerOf(city))
  );
};

/**
 * Tell whether a piece is a month's word: its name in any case ({@link MONTHS}), or its standard
 * abbreviation ({@link MONTH_ABBREVIATIONS}), with its point or not, where the date is otherwise
 * proven, as "Jan" or "Jan." may be a name ("Give Jan 3 apples.", "I met Jan. 3 kids came."): "on"
 * or "by" right before it, a year right after it, a written comma between or not ("3 Jan 2031", "3
 * Jan, 2031"), or a day after it that such a year follows ("Jan 3 2031", "Jan. 3, 2031"); a comma
 * after the day with no year after it is a list's ("Jan 3, 4 or 5 apples").
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it is.
 */
const isMonthAt = (pieces: readonly Piece[], at: number): boolean => {
  const piece = pieces[at];
  if (piece?.kind !== "word") {
    return false;
  }

  if (MONTHS.has(lowerOf(piece))) {
    return true;
  }

  if (!MONTH_ABBREVIATIONS.has(piece.text)) {
    return false;
  }

  const from = isMonthPoint(pieces, at + 1) ? at + 2 : at + 1;
  const yearAt = (place: number): boolean =>
    isYearDigits(pieces[place]) || (isCommaPiece(pieces[place]) && isYearDigits(pieces[place + 1]));

  return (
    DATE_LEADS.has(lowerOf(pieces[at - 1])) ||
    yearAt(from) ||
    (isDayNumber(pieces[from]) && yearAt(from + 1))
  );
};

/**
 * Tell whether a piece is a written comma.
 *
 * @param piece The piece.
 * @returns Whether it is.
 */
const isCommaPiece = (piece: Piece | undefined): boolean =>
  piece?.kind === "mark" && piece.mark === ",";

/**
 * Tell whether a piece is a month abbreviation's point, written straight after it ("Sept.").
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it is.
 */
const isMonthPoint = (pieces: readonly Piece[], at: number): boolean => {
  const [piece, before] = [pieces[at], pieces[at - 1]];

  return (
    piece?.kind === "mark" &&
    piece.mark === "." &&
    !piece.spaced &&
    before?.kind === "word" &&
    MONTH_ABBREVIATIONS.has(before.text)
  );
};

/**
 * Give the place of the piece before one, past a month abbreviation's point ({@link
 * isMonthPoint}): the abbreviation's own.
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns The place before it.
 */
const placeBefore = (pieces: readonly Piece[], at: number): number =>
  isMonthPoint(pieces, at - 1) ? at - 2 : at - 1;

/**
 * Tell whether a number is a date's day: a day's number after a month's word ("July 9", "Sept. 9")
 * or before one ("9 July").
 *
 * @param pieces The text's pieces.
 * @param at The number's place.
 * @returns Whether it is.
 */
const isDateDay = (pieces: readonly Piece[], at: number): boolean =>
  isDayNumber(pieces[at]) &&
  (isMonthAt(pieces, placeBefore(pieces, at)) || isMonthAt(pieces, at + 1));

/**
 * Tell whether a number ends a range of a month's days that a date's day opens ({@link isRange}:
 * "April 6-10", "April 6–12"): a day too, said by its ordinal as the first end is ("April sixth to
 * tenth"), as both ends of the span name days of the month.
 *
 * @param pieces The text's pieces.
 * @param at The number's place.
 * @returns Whether it does.
 */
const isDayRangeEnd = (pieces: readonly Piece[], at: number): boolean =>
  pieces[at - 1]?.kind === "sign" && isDateDay(pieces, at - 2) && isRange(pieces, at - 1);

/**
 * Tell whether a month's word is a date's: a day after it or before it ({@link isDateDay}), or a
 * year of four digits after it ("July 2031").
 *
 * @param pieces The text's pieces.
 * @param at The word's place.
 * @returns Whether it is.
 */
const isDateMonth = (pieces: readonly Piece[], at: number): boolean => {
  const after = isMonthPoint(pieces, at + 1) ? at + 2 : at + 1;
  const next = pieces[after];

  return (
    isMonthAt(pieces, at) &&
    (isDateDay(pieces, after) || isDayNumber(pieces[at - 1]) || isYearDigits(next))
  );
};

/**
 * Tell whether a number is a date's year: four digits after a date's day ("July 9 2031", "July 9,
 * 2031") or after a date's month ("9 July 2031", "9 July, 2031", "July 2031").
 *
 * @param pieces The text's pieces.
 * @param at The number's place.
 * @returns Whether it is.
 */
const isDateYear = (pieces: readonly Piece[], at: number): boolean => {
  if (!isYearDigits(pieces[at])) {
    return false;
  }

  const before = pieces[at - 1];
  const lead = before?.kind === "mark" && before.mark === "," ? at - 1 : at;
  const day = lead - 1;
  const month = placeBefore(pieces, lead);

  return (
    (isDateDay(pieces, day) && !isMonthAt(pieces, day + 1)) ||
    (pieces[month]?.kind === "word" && isDateMonth(pieces, month))
  );
};

/**
 * Give the words said for one told piece where it stands, each a word or a mark ({@link HYPHEN}
 * joining the words beside it). A number in any form or a blank before a capitalized word ends its
 * sentence there ({@link endsBefore}: "AB = 6 BC = 8", givens one to a line run together); so does
 * a measure's unit before one ({@link isMeasureEnd}: "Tank A: 9 L Tank B: 5 L").
 *
 * @param pieces The text's pieces, told.
 * @param at The piece's place.
 * @param named The letters the text names points with.
 * @param variables The letters it uses alone.
 * @returns The words.
 */
const saidOf = (
  pieces: readonly Piece[],
  at: number,
  named: ReadonlySet<string>,
  variables: ReadonlySet<string>,
): readonly string[] => {
  const piece = pieces[at];
  if (piece === undefined) {
    return [];
  }

  const next = pieces[at + 1];

  return byKind(SAYERS, piece.kind, piece, {
    at,
    before: pieces[at - 1],
    ends: endsBefore(pieces, at) || isMeasureEnd(pieces, at),
    named,
    next,
    pieces,
    variables,
  });
};

/**
 * An opening mark a line's first word may stand after: a quotation mark or a bracket.
 */
const LINE_OPENER = regex("^[“‘\"'(\\[]$", "u");

/**
 * Tell whether a piece at a place of a text opens a line: the white space right before it, or
 * before the opening marks right before it ({@link LINE_OPENER}: "\n“Pip’s"), holds a line
 * break.
 *
 * @param shown The text.
 * @param at The piece's place.
 * @returns Whether it does.
 */
const opensLine = (shown: string, at: number): boolean => {
  let opened = at;
  while (opened > 0 && LINE_OPENER.test(shown.slice(opened - 1, opened))) {
    opened -= 1;
  }

  let before = opened;
  while (before > 0 && SPACE.test(shown.slice(before - 1, before))) {
    before -= 1;
  }

  return shown.slice(before, opened).includes("\n");
};

/**
 * Give what stands before the first word said for a piece: a line break where the piece is a word
 * that opens a line of its text ({@link opensLine}: "Hum a\nlong"), a verse line's end, else a
 * space. Only a word's line is kept: any other piece's words follow a space, as before.
 *
 * @param piece The piece.
 * @returns The line break or the space.
 */
const breakBefore = (piece: Piece | undefined): string =>
  piece?.kind === "word" && piece.line ? "\n" : " ";

/**
 * Give a text's words joined: marks said twice over where pauses meet made one, marks before the
 * first word dropped, and its first word a capital.
 *
 * @param text The words.
 * @returns The words joined.
 */
const joinedOf = (text: string): string =>
  capitalize(
    text.replaceAll(DOUBLED_MARKS, "$1").replaceAll(DOUBLED_STOPS, ".").replace(LEADING_MARKS, ""),
  );

/**
 * Give the words said for a text's told pieces: each piece's words joined by spaces, a word that
 * opens a line after its line break ({@link breakBefore}), a mark after the word before it, a
 * hyphen joining the words beside it, and each sentence starting with a capital; then marks said
 * twice over where pauses meet made one, and marks before the first word dropped ({@link
 * joinedOf}). The same words with no pause ({@link pause}) are given beside them, the marks a
 * script says only where its text holds them. A text read again for its stated readings
 * ({@link liftedPiecesOf}) says, for each piece of a stated reading's words, the words given for it
 * in place of its own: its alias's words for the first, nothing for the rest.
 *
 * @param pieces The text's pieces, told.
 * @param stated The words of each piece of its stated readings' words, if it is read again for
 *   them.
 * @returns The words, and the words with no pause.
 */
const spokenOf = (
  pieces: readonly Piece[],
  stated: ReadonlyMap<Piece, readonly string[]> | undefined,
): { readonly said: string; readonly bare: string } => {
  const named = namedOf(pieces, false);
  const variables = variablesOf(pieces);
  const wordsAt = (at: number): readonly string[] => {
    const piece = pieces[at];
    const words = stated === undefined || piece === undefined ? undefined : stated.get(piece);

    return words ?? saidOf(pieces, at, named, variables);
  };
  let text = "";
  let bare = "";
  let starts = true;
  let glued = false;
  for (const [part, gap] of placesOf(pieces).flatMap((at) =>
    wordsAt(at).map((each, nth) => [each, nth === 0 ? breakBefore(pieces[at]) : " "] as const),
  )) {
    const [said, unmarked] = [saidOfPart(part), bareOfPart(part)];
    if (said === HYPHEN) {
      text = `${text}-`;
      bare = `${bare}-`;
      glued = true;
    } else if (MARK.test(said)) {
      text = `${text}${said}`;
      bare = `${bare}${unmarked}`;
      starts = SENTENCE_ENDS.has(said);
      glued = false;
    } else {
      const [word, plain] = starts ? [capitalize(said), capitalize(unmarked)] : [said, unmarked];
      text = text === "" || glued ? `${text}${word}` : `${text}${gap}${word}`;
      bare = bare === "" || glued ? `${bare}${plain}` : `${bare}${gap}${plain}`;
      starts = false;
      glued = false;
    }
  }

  return { bare: joinedOf(bare), said: joinedOf(text) };
};

/**
 * Give the words of a text that is a unit's abbreviation alone, a choice naming a unit, before the
 * full stop its row ends with: the unit's plural name ("cm" "Centimeters", "kg" "Kilograms"),
 * "square" or "cubic" before it where it is squared or cubed ("ft²" "Square feet"), a rate by "per"
 * ("km/h" "Kilometers per hour"). A
 * letter alone ("m", "g") is no such text: alone, it is a letter named. With anything around it the
 * text is read by every other rule.
 *
 * @param text The text.
 * @returns Its words, or none where it is no unit alone.
 */
const unitAloneOf = (text: string): string | undefined => {
  const groups = UNIT_ALONE.exec(text.trim())?.groups;
  const units = groups?.rate === undefined ? undefined : rateUnitsOf({ text: groups.rate });
  if (units !== undefined) {
    return capitalize(`${units[0][1]} per ${units[1][0]}`);
  }

  const unit = groups?.unit ?? "";
  const power = groups?.power ?? "";
  if (power === "") {
    const words = WORD_UNITS.get(unit);
    return words === undefined || unit === "in" ? undefined : capitalize(words[1]);
  }

  const measure = MEASURES.get(unit);
  return measure === undefined
    ? undefined
    : capitalize(`${power === "³" ? "cubic" : "square"} ${measure}`);
};

/**
 * Tell whether a word names a unit in any case, as an abbreviation a number is read with, one no
 * unit reads, or a unit's name ("Feet", "INCHES", "kg", "Hours"): no paragraph's first word, which
 * `#plate/speech/said.ts` writes a number before as a list's.
 *
 * @param word The word.
 * @returns Whether it does.
 */
export const namesUnit = (word: string): boolean => {
  const lower = word.toLowerCase();

  return (
    WORD_UNITS.has(word) ||
    WORD_UNITS.has(lower) ||
    UNREAD.has(lower) ||
    MEASURES.has(lower) ||
    isUnitName(word)
  );
};

/**
 * Tell whether a text {@link read} made is a script: what a voice says as written
 * ({@link SAYABLE}). Module-private, so read is the one maker of a {@link Script}; a text with
 * nothing to say (".") is none.
 *
 * @param text The text read made.
 * @returns Whether it is a script.
 */
const isScript = (text: string): text is Script => SAYABLE.test(text);

/**
 * A text's reading ({@link read}) and its script with no pause ({@link spokenOf}): none where it is
 * refused.
 */
type Reading = { readonly read: Read; readonly bare: string };

/**
 * Give a refusal's reading: no script, so nothing with no pause.
 *
 * @param refusal The refusal.
 * @returns The reading.
 */
const refusedReading = (refusal: Read): Reading => ({ bare: "", read: refusal });

/**
 * The full stop a row's script ends with where its text ends with no mark of a sentence's end.
 */
const ROW_END = pause("end", ".");

/**
 * Read one row of a text ({@link read}): a text with no line break, or one row of a system; it
 * ends with {@link ROW_END} where its text ends with no mark of a sentence's end. A row read again
 * for its stated readings ({@link statedReadingOf}) is read unmarked, its pieces told again for
 * its runs ({@link liftedPiecesOf}); a row that holds none is read as any row is.
 *
 * @param text The row.
 * @param document The facts of the document it is read in ({@link documentOf}).
 * @param lifted Whether it is read again for its stated readings.
 * @returns Its reading: its script, or the character or piece no rule says and the row.
 */
const rowRead = (text: string, document: ReadDocument, lifted: boolean): Reading => {
  const runs = lifted ? statedRunsOf(text) : [];
  if ("ok" in runs) {
    return refusedReading(runs);
  }

  const shown = runs.length === 0 ? text : unmarkedOf(text);
  const fused = FUSED_ROWS.exec(shown)?.groups;
  if (fused !== undefined) {
    return refusedReading(refused(shown, fused.row));
  }

  const margin = MARGIN_NUMBER.exec(shown)?.groups;
  if (margin !== undefined) {
    return refusedReading(refused(shown, margin.number));
  }

  const alone = unitAloneOf(shown);
  const aloneScript = `${alone ?? ""}${saidOfPart(ROW_END)}`;
  if (alone !== undefined && isScript(aloneScript)) {
    return { bare: `${alone}${bareOfPart(ROW_END)}`, read: { ok: true, script: aloneScript } };
  }

  const told =
    runs.length === 0 ? piecesOf(shown, document) : liftedPiecesOf(shown, runs, document);
  if (!told.ok) {
    return refusedReading(told);
  }

  const { bare, said } = spokenOf(told.pieces, told.stated);
  const closed = ENDED.test(said);
  const script = closed ? said : `${said.replace(CLOSING_COLON, "")}${saidOfPart(ROW_END)}`;

  if (isScript(script)) {
    return { bare: closed ? bare : `${bare}${bareOfPart(ROW_END)}`, read: { ok: true, script } };
  }

  return refusedReading(refused(shown, SAYS_WORD.test(said) ? "" : shown.trim()));
};

/**
 * A letter or a digit: a script holding none says no word. A text whose reading says none, only
 * marks ("?", "…", "“”"), is refused at what it shows, the marks no rule says alone, so its refusal
 * names them; a lone "?" may stand for a missing value, a question or the mark itself, read three
 * ways.
 */
const SAYS_WORD = regex("[\\p{L}\\p{N}]", "u");

/**
 * Tell whether a row goes on its sentence: it opens with a word in small letters of two or more
 * ({@link ROW_WORD}: "and b = 2", "so y = 6"), never a named function's ({@link FUNCTION_NAMES}:
 * "tan u = 2" is a row of its own), a capital, a number, a sign or a letter alone ("u − v = 4").
 *
 * @param line The row's line.
 * @returns Whether it does.
 */
const isRowGoingOn = (line: string): boolean => {
  const word = ROW_WORD.exec(line)?.groups.word;

  return word !== undefined && !FUNCTION_NAMES.has(word);
};

/**
 * Give a text as every rule of {@link read} judges it, once at its entry: its full-width forms
 * ({@link FULL_WIDTH}) read as the ASCII they are compatible with, and its format characters
 * ({@link FORMAT}) dropped, as they show nothing; so "r＝4 2r−s＝1" is judged as "r=4 2r−s=1" is
 * ({@link FUSED_ROWS}), never let past a rule by its forms.
 *
 * @param text The text as the candidate sees it.
 * @returns The text, plain.
 */
const plainOf = (text: string): string =>
  text
    .replaceAll(FULL_WIDTH, (character) =>
      String.fromCodePoint((character.codePointAt(0) ?? 0) - FULL_WIDTH_OFFSET),
    )
    .replaceAll(FORMAT, "");

/**
 * Read a said part's text as English words: the one reading every script of a part is made from.
 * Its words are said as the module's rules say them, each sentence starting with a capital, and the
 * script ends with a mark of a sentence's end, a text that ends with none (an equation, "5 × 6 =
 * __") ending with "." in place of any closing colon, so a voice falls at its end. A text holding a
 * character no rule says, a shape the rules read two ways, or nothing to say at all, a script that
 * is no {@link Script} or that says a comma, a semicolon, a colon or a full stop its text does not
 * hold but by a named rule ({@link pause}, {@link readingOf}; refused at "", no character), is
 * refused, never guessed. A system's rows, a
 * line break between two rows that each hold a sign of a relation ({@link ROW_RELATION}), the
 * second not going on the first's sentence ({@link isRowGoingOn}), are each read as its own
 * sentence ("p = 5\n3p − q = 2" "P equals five. Three P minus Q equals two."), and so are matrices
 * drawn one under another, a drawn matrix's lower rows and a brace's lower cases going on the line
 * before ({@link drawnBreakOf}); any row refused the text refused; any other line break before a
 * word stays a line break between its words ("The dog\nran home." "The dog\nran home.",
 * {@link breakBefore}), a line break before anything else the space between words; rows run
 * together on one line ({@link FUSED_ROWS}) are refused. Every rule judges the text plain
 * ({@link plainOf}); a refusal names the text as the candidate sees it. A text that holds a stated
 * reading's mark ({@link STATED_OPEN}) is read unmarked, and only where that is refused read again
 * for its stated readings ({@link statedReadingOf}).
 *
 * @param text The part's text as the candidate sees it.
 * @param document The facts of the document it is read in, the same for every text of it
 *   ({@link documentOf}).
 * @returns Its script, or the character or piece no rule says and the text.
 */
export const read = (text: string, document: ReadDocument): Read =>
  (STATED_MARK.test(text) ? statedReadingOf(text, document) : readingOf(text, document)).read;

/**
 * Read a text that holds a stated reading's mark ({@link read}), so that a stated reading lifts
 * only the text's own refusal at its words: the text unmarked ({@link unmarkedOf}) is read first,
 * as `read` reads any text, and where it is said that reading stands: an alias where the text
 * already speaks is not applied. Only where the text unmarked is refused, and its marks open and
 * close its runs ({@link statedRunsOf}), is it read again for its stated readings
 * ({@link liftedPiecesOf}): each run's words spared the refusals that judge them where they stand
 * and said as `read` says the alias alone, every other piece read as before beside the same
 * neighbours; that reading, held to the same law of marks ({@link unheldMarksOf}), stands where it
 * is said, and the refusal of the text unmarked stands wherever that reading is refused, and for a
 * text whose marks open no run. So `read` of a marked text is the unmarked text's script wherever
 * that has one, and never another, and its refusal wherever it is not lifted: a stated reading
 * turns a refusal into a script, and nothing else.
 *
 * @param text The part's text, its stated readings marked.
 * @param document The facts of the document it is read in ({@link documentOf}).
 * @returns Its reading.
 */
const statedReadingOf = (text: string, document: ReadDocument): Reading => {
  const shown = unmarkedOf(text);
  const reading = readingOf(shown, document);
  if (reading.read.ok || "ok" in statedRunsOf(text)) {
    return reading;
  }

  const lifted = rowsReadOf(text, document, true);

  return lifted.read.ok && unheldMarksOf(plainOf(shown), lifted.bare).length === 0
    ? lifted
    : reading;
};

/**
 * Read a text ({@link read}), held to the law of its marks ({@link unheldMarksOf}): a script
 * whose words with no named mark say a comma, a semicolon, a colon or a full stop the text does not
 * hold is a defect of a rule, and the text is refused (at "", no character), never read.
 *
 * @param text The part's text as the candidate sees it.
 * @param document The facts of the document it is read in ({@link documentOf}).
 * @returns Its reading.
 */
const readingOf = (text: string, document: ReadDocument): Reading => {
  const reading = rowsReadOf(text, document, false);

  return reading.read.ok && unheldMarksOf(plainOf(text), reading.bare).length > 0
    ? refusedReading(refused(text, ""))
    : reading;
};

/**
 * Read a text's rows ({@link read}), its script beside the same script with no named mark. A text
 * read again for its stated readings ({@link statedReadingOf}) is cut into rows as it is unmarked,
 * each row read again for its own ({@link rowRead}).
 *
 * @param text The part's text as the candidate sees it.
 * @param document The facts of the document it is read in ({@link documentOf}).
 * @param lifted Whether it is read again for its stated readings.
 * @returns Its reading.
 */
const rowsReadOf = (text: string, document: ReadDocument, lifted: boolean): Reading => {
  const plain = plainOf(text);
  const lines = plain.split(ROW_BREAK).filter((line) => line.trim() !== "");
  const rows: string[] = [];
  for (const [at, written] of lines.entries()) {
    const before = lines[at - 1];
    const [previous, line] = lifted
      ? [before === undefined ? undefined : unmarkedOf(before), unmarkedOf(written)]
      : [before, written];
    const drawn = previous === undefined ? undefined : drawnBreakOf(previous, line);
    if (
      previous === undefined ||
      drawn === "parts" ||
      (drawn === undefined &&
        ROW_RELATION.test(previous) &&
        ROW_RELATION.test(line) &&
        !isRowGoingOn(line))
    ) {
      rows.push(written);
    } else {
      rows.push(`${rows.pop() ?? ""}\n${written}`);
    }
  }

  if (rows.length < 2) {
    const only = rowRead(plain, document, lifted);

    return only.read.ok ? only : refusedReading(refused(text, only.read.character));
  }

  const scripts: string[] = [];
  const bares: string[] = [];
  for (const row of rows) {
    const each = rowRead(row, document, lifted);
    if (!each.read.ok) {
      return refusedReading(refused(text, each.read.character));
    }

    scripts.push(each.read.script);
    bares.push(each.bare);
  }

  const script = scripts.join(" ");

  return isScript(script)
    ? { bare: bares.join(" "), read: { ok: true, script } }
    : refusedReading(refused(text, ""));
};

/**
 * Tell whether a script holds only what a voice says as written, as every script {@link read}
 * gives does.
 *
 * @param script The script.
 * @returns Whether it does.
 */
export const isSayable = (script: string): boolean => SAYABLE.test(script);
