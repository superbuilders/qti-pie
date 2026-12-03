/**
 * The one reading of a said part's text as English words: the same words, with every numeral said
 * as its number's words and every mathematical sign as the words a teacher says for it, so the
 * script a recording is made from holds no digit and no symbol, and a reviewer reads exactly what
 * the candidate hears.
 *
 * - **Numbers** are said in American English with no "and" and the tens and ones hyphenated ("one
 *   hundred five", "three hundred fifty-eight"), below a trillion; a year after "year" or "years"
 *   by its hundreds ("nineteen eighty-four"), and so a year in a shape the text settles: "the
 *   election in 1960."; four digits after "in" that end a clause, or fronted after "In" or "By"
 *   opening a sentence, whose clause may be about a year or about the number, a count's reading
 *   fits as well, and wherever a year's words and a count's differ they are refused ("rare in
 *   1909.", "are in 1250?", "In 1871, the war ended.", "In 1984, the eight is worth eighty.", never
 *   "in 2005."), and so is a text that reads four digits a year beside four a count ("the election
 *   in 1960 and the election in 1964?"); and so a year a copyright's sign dates ("© 1968"
 *   "copyright nineteen sixty-eight", every year of the line alike, the sign said once beside the
 *   word "Copyright"), a day after a month by its ordinal ("May third"); a trademark's mark after
 *   its name ("®", "™") is unsaid.
 * - **Signs**: `+` is "plus", `−` and `-` "minus" between operands and "negative" on a number that
 *   follows none, `×` "times", `÷` "divided by", `=` "equals" ("equal" in a question asked with
 *   "do" or "does"), `<` "is less than", `>` "is greater than", `≤`, `≥` and `≠` in words; a dash
 *   between two numbers after a word that counts a range, or between two years, is "to", and so is
 *   an arrow between two values ("Start 5 → End" "Start five to End"), refused anywhere else ("Next
 *   →").
 * - **Ordinals, fractions, times and money**: "1st" is "first"; a fraction is its numerator's words
 *   and its denominator's ordinal, plural unless the numerator is one, a denominator of 2 a half
 *   ("3/8" "three eighths", "3/2" "three halves"), a power of ten's ordinal hyphenated ("3/10000"
 *   "three ten-thousandths"), a denominator of 1 "over one" ("2/1" "two over one"); "4:25" is "four
 *   twenty-five", "4:05" "four oh five", "4:00" "four o'clock", "4:00 p.m." "four p.m." (and so
 *   "9:00 P.M ." with its stop set apart); "10¢" is "ten cents", "$2" "two dollars", "$3.40" "three
 *   dollars and forty cents", "$0.40" "forty cents".
 * - **Decimals, mixed numbers and powers**: "2.07" is "two point zero seven", its digits after the
 *   point one by one; "2 3/4" "two and three fourths"; an exponent "squared", "cubed" or "to the
 *   fourth power", a power of ten after `×` by its ordinal ("ten to the third power"), elsewhere as
 *   any base's ("10³" "ten cubed"); the power minus one on a function's letter "inverse" where its
 *   argument follows or the text names it a function ("f⁻¹(x)" "F inverse of X", "g = f⁻¹" "G
 *   equals F inverse"), on a trigonometric function's name its arc ("sin⁻¹ x" "arc sine of X"), on
 *   any other letter "to the negative first power" only where the text shows the letter a quantity
 *   ("If k = 5, find k⁻¹."), else refused ("Find A⁻¹."); a letter in lower case written straight
 *   after a decimal, its variable where the text uses it alone too ("4.7k + 2, where k" "four point
 *   seven K").
 * - **Units** in full after a number, singular after one ("1 kg" "one kilogram", "5 mL" "five
 *   milliliters", "4 cm²" "four square centimeters", "30 sq yd" "thirty square yards"), and a
 *   unit's abbreviation in parentheses after its words by its letters ("centimeters (cm)"
 *   "centimeters, C M"); "in" is inches only where it ends its sentence or phrase; a rate by "per"
 *   ("5 ft/s" "five feet per second"); any other slash between words is refused.
 * - **A decade**: of a four-digit year ("1990s" "nineteen nineties"), or of its last two digits after
 *   an apostrophe ("the '80s" "the eighties"); any other "s" written straight against a number may
 *   be a plural, the variable or seconds ("4s", "10s"), and is refused, as is a power written flat
 *   after a unit ("cm2", "m/s2") and a sign standing as an entry of its own ("+, -, x"). The answer
 *   words and the words a direction shouts in capitals ("TRUE", "NOT", "BOTH", "TWO"), said as
 *   words; a word part a hyphen ends or starts ("pre-", "the suffix -ship") said as the part alone;
 *   a file's name ("sketch.png") by its stem, "dot" and its extension's letters; an ellipsis ("…")
 *   ending a text or a sentence after a word is a pause said as nothing (anywhere else it is
 *   refused), and a format character (a soft hyphen, a joiner) is dropped.
 * - **Grouping**: around mathematics "(" is "open parenthesis", ")" "close parenthesis", "[" "open
 *   bracket", "]" "close bracket", each set off by commas; around words a pause ("Shelf widths
 *   (inches)" is "Shelf widths, inches"); a point "(2, 3)" by its parentheses; a root and an
 *   absolute value "the square root of" and "the absolute value of", with "the quantity" where they
 *   reach more than one term; a stacked fraction (`{y + 1}/{4}`) "X over Y" where its terms are
 *   single and hold a letter, else "the fraction with numerator … and denominator …"; "f(x)" "F of
 *   X", "f⁻¹(x)" "F inverse of X"; a ratio "4:7" "four to seven", "3 : 4 : 5" "three to four to
 *   five"; a group of numbers and signs inside another after an operation's sign is mathematics
 *   ("(3 × (1/8))").
 * - **Letters**: a letter standing alone is said by its name, written as its capital so a voice names
 *   it ("Let k be" is "Let K be"), but "a", "A" and "I", which a voice reads right as written; a
 *   lone "a" is the variable "A" only where its place says so ("a + b"), and a text whose "a" is
 *   both is refused; points named by capitals are said letter by letter ("triangle PQR" "triangle P
 *   Q R", "P′" "P prime"); any other run of capitals, which may be a word, an initialism or an
 *   acronym ("SHH", "TV", "NASA", "IV"), refused; a dash between two letters or names ("A–B") is
 *   refused; a number written straight before a letter is a coefficient ("4x" "four X") (a
 *   paragraph's number is written as a list's, "4. Later", by `#plate/speech/said.ts` where its
 *   document numbers a neighbour too); "I" after a capitalized word is a Roman numeral and refused
 *   ("Volume I", "Volume I holds maps"), but after a word that only opens a clause, first in its
 *   sentence ("Once I swam"). A word may hold Latin letters with diacritics ("Brontë"), said as
 *   written; in capitals ("CRÈME") it is refused.
 * - **A number whose digit or units the text asks about** ("the 4 in 4,512", "How many tens are in
 *   370?") is said digit by digit wherever it stands, so its words never name the answer.
 * - **The blank** (`__`, `□`, `☐`, `▢`) is "blank".
 * - **Quotation**: quotation marks are passed silently, a single one closing a number or a letter it
 *   opened too ("Pick '7'"); after a number or a letter alone it may be feet or a prime.
 * - **Sentences**: a numeral or a blank followed by a capitalized word with nothing between ends its
 *   sentence there ("9 = 4 + __ Find the missing number." is "Nine equals four plus blank. Find the
 *   missing number."), but a year a copyright dates; each sentence starts with a capital, marks
 *   before the first word are dropped, and a text that ends with no mark of a sentence's end ends
 *   with "." (a closing colon, comma or semicolon taking its place), so a voice falls at its end;
 *   but a text broken off at the article "a" by a dash keeps the dash ("We climb a—"), so a voice
 *   says the article cut off, never the letter, and no script holds the article "a" before a mark
 *   of a sentence's end ("We climb a."), refused.
 *
 * Anything else, a character no rule says or a shape the rules read two ways, is refused rather
 * than guessed: a script never holds a sign a voice would read its own way. Every table is a `Map`
 * or a `Set`, so no word is ever read as a property every object has ("constructor"). The reading
 * is total, deterministic and effect-free.
 *
 * @module
 */
import { regex } from "arkregex";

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
 * ("f(x)" is "F of X"); or a unit's abbreviation after its words, read by its letters ("centimeters
 * (cm)" is "centimeters, C M"); a named function's argument, whose marks are its reach as a root's
 * are ("sin(t + 4)" "sine of the quantity T plus four"); a power after a caret ("2^(x+1)" "two to
 * the power of X plus one"); a vector's components after the word "vector"; an interval's
 * endpoints, one of them infinity ("(−∞, 7)"); or a probability's events ("P(C | D)").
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
  readonly exponent: {
    readonly kind: "exponent";
    readonly text: string;
    readonly power: number;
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
 * A text's pieces, each told what it is where it stands, or the text's refusal.
 */
type Told = Readonly<{ ok: true; pieces: readonly Piece[] }> | Refused;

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
  readonly before: Piece | undefined;
  readonly after: Piece | undefined;
  readonly afterAfter: Piece | undefined;
  readonly beforeBefore: Piece | undefined;
  readonly words: number;
  readonly named: ReadonlySet<string>;
  readonly quoted: boolean;
  readonly alone: ReadonlySet<string>;
  readonly powered: boolean;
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
 * One piece at a time, from where the last ended: a telephone number in North America's shapes, its
 * area code and exchange from 2 ("1-555-310-4477", "555-310-4477", "(555) 310-4477"), no letter,
 * digit, sign or operator before it and no letter, digit, "%" or hyphen after it; a time ("4:25");
 * an ordinal ("3rd"); a coefficient ("4x"); dollars ("$3.40"); a decimal ("2.07"); a fraction
 * ("3/4"); a ratio of two terms or more, one separator throughout ("4:7", "4 : 7", "3 : 4 : 5"),
 * each term's thousands set off by commas as a number's are ("1,250:4"); a run of digits, its
 * thousands set off by commas ("1,000"); an exponent in superscripts ("²", "⁻³"), but before a
 * root's sign only a single "²", "³" or "⁴" right after a letter or a closing
 * bracket ("7ab²√(2b)", a power times a square root, as main reads it): any other run there
 * ("⁵√(n²)", "¹²√x"), one after a digit ("2³√x", where it writes the root's index "2∛x" more often
 * than a power) or one with nothing to raise writes a root's index no rule says yet, and its first
 * superscript is refused; a blank; Latin's abbreviations and initials ("e.g.", "U.S."); a word's
 * optional ending ("a(n)", "box(es)"); a hyphen joining a number or a word to a word ("3-inch"); a
 * sign; a grouping symbol; a root `√`; an absolute value's bar; a stacked fraction's braces; a
 * segment's bar (`‾PQ`); the symbols `∠ △ π % ° &`; a point's name primed ("P′Q′"); "a.m." and
 * "p.m." (or "am" and "pm" after a number); the mathematical italic "𝑎"; a file's name, a word and
 * a file's extension ("sketch.png"); a word (letters, Latin's with diacritics among them but never
 * alone, with the apostrophes and hyphens between them, or the cent's sign); a suffix's hyphen
 * after "suffix" or "ending" ("the suffix -ship"); the marks a voice only pauses at (quotation
 * marks, dashes, a bullet, a zero-width space); a sentence's mark (`.` `,` `?` `!` `;` before no
 * letter, or `:` before a space or the end); a comma before a letter alone ("(m,n)") or a colon
 * between two capitals ("A:B"), which {@link settledOf} reads or refuses; or white space. The
 * first character none of these starts is the one no rule says. The pattern is `regex.as`, its
 * groups named by hand: arkregex's inference of so many groups is too deep to instantiate.
 */
const PIECE = regex.as<string, { names: PieceNames }>(
  "(?<phone>(?<![0-9A-Za-z\\-−+×÷=*/<>.,])(?:(?:1-)?[2-9][0-9]{2}-|\\([2-9][0-9]{2}\\) )[2-9][0-9]{2}-[0-9]{4}(?![0-9A-Za-z%\\-]))|(?<time>[0-9]{1,2}:[0-9]{2})(?![0-9])|(?<ordinal>(?:[0-9]{1,3}(?:,[0-9]{3})+|[0-9]+)(?:[sS][tT]|[nN][dD]|[rR][dD]|[tT][hH]))(?![A-Za-z])|(?<decade>[0-9]+s)(?![A-Za-z'’])|(?<coefficient>[0-9]+(?![ap]m(?![A-Za-z]))[A-RT-Za-rt-z][a-z]*)(?![A-Za-z0-9'’]|-[A-Za-z])|(?<dollars>\\$(?:[0-9]{1,3}(?:,[0-9]{3})+|[0-9]+)(?:\\.[0-9]+)?)|(?<decimal>(?:[0-9]{1,3}(?:,[0-9]{3})+|[0-9]+)\\.[0-9]+)(?![0-9])|(?<fraction>[0-9]+\\/[0-9]+)|(?<ratio>(?:[0-9]{1,3}(?:,[0-9]{3})+(?![0-9])|[0-9]+)(?::(?:[0-9]{1,3}(?:,[0-9]{3})+(?![0-9])|[0-9]+))+|(?:[0-9]{1,3}(?:,[0-9]{3})+(?![0-9])|[0-9]+)(?: : (?:[0-9]{1,3}(?:,[0-9]{3})+(?![0-9])|[0-9]+))+)(?![0-9])|(?<number>[0-9]{1,3}(?:,[0-9]{3})+(?![0-9])|[0-9]+)|(?<exponent>⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+(?![⁰¹²³⁴⁵⁶⁷⁸⁹√])|(?<=[A-Za-z)\\]])[²³⁴](?=√))|(?<subscript>(?<=[A-Za-zθ]|𝑎)[₀₁₂₃₄₅₆₇₈₉ₙₓ₋₊]+)|(?<caret>\\^(?=\\())|(?<blank>_+|[□☐▢])|(?<phrase>e\\.g\\.|i\\.e\\.|etc\\.|vs\\.|(?:[A-Z]\\.){2,}['’]s(?![A-Za-z])|[A-Z][a-z]{0,3}\\.['’]s(?![A-Za-z])|(?:[A-Z]\\.){2,})|(?<optional>(?<=\\ba)\\(n\\)|(?<=[A-Za-z]{2})\\((?:s|es)\\))|(?<suffix>(?<=\\b(?:[Ss]uffix(?:es)?|[Ee]nding(?:s)?) (?:[“‘'\"]?[\\-–][A-Za-z]+[”’'\"]?,? (?:(?:and|or) )?)*[“‘'\"]?)[\\-–](?=[A-Za-z]))|(?<prefix>(?<=[A-Za-z]{2})[\\-–](?=\\s+[A-Za-z]|\\s*[(\\[‘“'\"]|[,.’”]|$))|(?<hyphen>(?<=[0-9A-Za-z] ?)[\\-‑](?=[A-Za-z]{2})|(?<=[A-Za-z]{2})[\\-‑](?= ?[0-9A-Za-z]))|(?<sign>[+−×÷=<>≤≥≠–→∼±∪∉≅\\-]|(?<= )~(?= ))|(?<slash>\\/)|(?<group>[()\\[\\]⟨⟩])|(?<root>[√∛∜]|(?<![0-9A-Za-z)\\]⁰¹²³⁴⁵⁶⁷⁸⁹])[⁵⁶⁷⁸⁹]√)|(?<bar>[|∣])|(?<brace>\\}\\/\\{|[{}])|(?<segment>‾[A-Z]+)|(?<symbol>[∠△π%°&©®™∞θΔ])|(?<primed>(?:[A-Z][′'’]?)*[A-Z][′'’](?:[A-Z][′'’]?)*)(?![A-Za-z])|(?<meridiem>[ap]\\.m\\.|(?<=[0-9] ?)[AP]\\.M ?\\.|(?<=[0-9] ?)[ap]m(?![A-Za-z]))|(?<variable>𝑎)|(?<file>(?<![A-Za-z0-9_\\-'’.\\u200b])(?:[a-z]{3,}|[A-Z][a-z]{2,})\\.(?:png|jpe?g|gif|svg|webp|pdf|txt|csv|wav|docx?))(?![A-Za-z0-9_'’\\-])|(?<rate>[A-Za-z]+\\/[A-Za-z]+)(?![A-Za-z])|(?<word>(?=[À-ÖØ-öø-ÿĀ-ſ]*[A-Za-z])[A-Za-zÀ-ÖØ-öø-ÿĀ-ſ]+(?:['’‘‑\\-][A-Za-zÀ-ÖØ-öø-ÿĀ-ſ]+)*|¢)|(?<pause>[“”\"‘’'—•…\\u200b])|(?<mark>[.,?!;](?![A-Za-z])|:(?=\\s|$)|,(?=[A-Za-z](?![A-Za-z0-9]))|(?<=[A-Z]):(?=[A-Z]))|(?<space>\\s+)",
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
const FORMAT = regex("(?![\u200b\uFEFF])\\p{Cf}", "gu");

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
 * A row that goes on its sentence: it opens with a word in small letters of two or more ("and b =
 * 2", "so y = 6"), never a capital, a number, a sign or a letter alone ("x − y = 1"), and is no
 * system's row of its own ({@link read}).
 */
const ROW_GOES_ON = regex("^\\s*\\p{Ll}{2}", "u");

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
 * A whole number written with a leading zero and another digit ("007"), which may be a code read
 * digit by digit or a number: refused.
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
 * spaces, apostrophes, hyphens and the marks of a sentence; no digit and no sign.
 */
const SAYABLE = regex("^[A-Za-zÀ-ÖØ-öø-ÿĀ-ſ][A-Za-zÀ-ÖØ-öø-ÿĀ-ſ'’ ,.?!:;\\-]*$", "u");

/**
 * A script's end broken off at the article "a" by a dash ("We climb a—"), the one dash a script
 * holds: a voice says the article cut off, its sentence going on in the next part.
 */
const BROKEN_OFF_END = regex("(?<=^|\\s)a—$", "u");

/**
 * The article "a" in small letters before a mark of a sentence's end ("We climb a."), which a
 * voice may say as the letter, the mark closing it: no script holds it.
 */
const ARTICLE_ENDING = regex("(?<=^|\\s)a[.?!](?=\\s|$)", "u");

/**
 * The words said for a text broken off at the article "a" by a dash ({@link isDashedArticle}),
 * the article said and the dash's pause after it ("We climb a,").
 */
const ARTICLE_PAUSED = regex("(?<=^|\\s)a,$", "u");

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
 * with none of them a text's interval may be a point or a list, and is refused.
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
  ["₋", "−"],
  ["₊", "+"],
]);

/**
 * One part of a subscript's text once each character is written as it says ({@link SUBSCRIPTS}):
 * a number, a letter or a sign.
 */
const SUBSCRIPT_PART = regex("[0-9]+|[NX−+]", "gu");

/**
 * A subscript said: an optional "₋" and a number or "ₙ" or "ₓ", then at most one sign and another
 * ("₁", "₋₁", "ₙ₋₁"); any other run is refused.
 */
const SAID_SUBSCRIPT = regex("^₋?(?:[₀₁₂₃₄₅₆₇₈₉]+|[ₙₓ])(?:[₋₊](?:[₀₁₂₃₄₅₆₇₈₉]+|[ₙₓ]))?$", "u");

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
 * The marks a voice pauses at as at a comma; quotation marks and a zero-width space it passes
 * silently.
 */
const PAUSES: ReadonlySet<string> = new Set(["—", "•"]);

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
 * The words a dash between two numbers after them makes a range ("numbered 2−9" is "numbered two to
 * nine").
 */
const RANGES: ReadonlySet<string> = new Set([
  "numbered",
  "labeled",
  "labelled",
  "years",
  "ages",
  "pages",
  "questions",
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
 * ("TRUE or FALSE", "YES") and the words a direction shouts ("Circle NOT", "Pick TWO", "BOTH
 * lists", "x AND y"). The list is closed: no dictionary tells any other run of capitals a word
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
 * Give the letters a text names a figure's points with: those of every run of capitals after "△",
 * "∠" or a figure's noun ({@link FIGURES}: "△MNO" names M, N and O).
 *
 * @param pieces The pieces.
 * @returns The letters.
 */
const figuredOf = (pieces: readonly Piece[]): ReadonlySet<string> =>
  new Set(
    pieces.flatMap((piece, at): readonly string[] => {
      const before = pieces[at - 1];

      return piece.kind === "word" &&
        NAME.test(piece.text) &&
        (FIGURES.has(lowerOf(before)) ||
          (before?.kind === "symbol" && (before.text === "△" || before.text === "∠")))
        ? charactersOf(piece.text)
        : [];
    }),
  );

/**
 * Tell whether a piece is a word of two to six capitals that may name points ({@link NAME}: "AB",
 * "PQR"): no word said in capitals ({@link SHOUTED_WORDS}: "NOT", "AND"), but where it is written
 * against a digit ("2NO") or the text names every letter of it as a figure's point
 * ({@link figuredOf}: "NO" beside "△MNO").
 *
 * @param pieces The text's pieces.
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isNameRun = (pieces: readonly Piece[], piece: Piece | undefined): boolean => {
  if (piece?.kind !== "word" || !NAME.test(piece.text)) {
    return false;
  }

  if (!SHOUTED_WORDS.has(piece.text) || piece.afterDigit) {
    return true;
  }

  const figured = figuredOf(pieces);

  return charactersOf(piece.text).every((letter) => figured.has(letter));
};

/**
 * Tell whether a piece is a run of capitals that may name points ({@link isNameRun}) written
 * against the digit before it, with no space ("2DE", "0.5AB", "2NO"): the number's coefficient's
 * object.
 *
 * @param pieces The text's pieces.
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isGluedNameRun = (pieces: readonly Piece[], piece: Piece | undefined): boolean =>
  piece?.kind === "word" && piece.afterDigit && isNameRun(pieces, piece);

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
 * refused).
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
    isNameRun(pieces, piece) &&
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
 * Tell whether pieces are one monomial: terms and their exponents, with no sign, group or structure
 * between ("P Q", "x⁴", "2x").
 *
 * @param pieces The pieces.
 * @returns Whether they are.
 */
const isMonomial = (pieces: readonly Piece[]): boolean =>
  pieces.length > 0 && pieces.every((piece) => isTerm(piece) || piece.kind === "exponent");

/**
 * Tell whether a piece ends an operand (a term, or a unit that ends a quantity: "5 kg − 2 kg"), so
 * a sign after it is an operator and a group or a root after it is multiplied.
 *
 * @param piece The piece, or none.
 * @returns Whether it does.
 */
const isOperand = (piece: Piece | undefined): boolean =>
  isTerm(piece) ||
  (piece?.kind === "word" && (WORD_UNITS.has(piece.text) || UNIT_NAMES.has(lowerOf(piece)))) ||
  piece?.kind === "rate" ||
  piece?.kind === "exponent" ||
  isClosing(piece) ||
  (piece?.kind === "bar" && !piece.opens) ||
  (piece?.kind === "brace" && piece.part === "close") ||
  (piece?.kind === "symbol" && (piece.text === "%" || piece.text === "°"));

/**
 * Tell whether a minus sign stands for "to": between two whole numbers after a word that counts a
 * range, or between two years from 1000 to 2099, the second later ("1990−1995").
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
    RANGES.has(lowerOf(pieces[at - 2])) ||
    (from.value >= 1000 && from.value < 2100 && to.value > from.value && to.value < 2100)
  );
};

/**
 * Tell whether a minus sign stands apart from the number before it and on the number after it ("4
 * −2"): a sign of that number, or an operation written loosely, which only a list tells apart.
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
    isOf(pieces[at - 1], LISTED) &&
    isOf(pieces[at + 1], LISTED)
  );
};

/**
 * Tell whether a spaced sign stands in a list: a run of three or more numbers set apart only by
 * spaces, each spaced sign on a number of the run its sign ("−6 −2 3 8" is "negative six, negative
 * two, three, eight"); a spaced sign between two numbers alone has no one reading.
 *
 * @param pieces The text's pieces.
 * @param at The sign's place.
 * @returns Whether it does.
 */
const isListed = (pieces: readonly Piece[], at: number): boolean => {
  if (!isSpacedSign(pieces, at)) {
    return false;
  }

  const step = (from: number, by: number): number => {
    if (isOf(pieces[from + by], LISTED)) {
      return 1 + step(from + by, by);
    }

    return isSpacedSign(pieces, from + by) ? step(from + by, by) : 0;
  };

  return 1 + step(at - 1, -1) + step(at, 1) >= 3;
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
 * Tell whether a number is a year: from 1100 to 2099, after "year" or "years" as the last word
 * before it; written in four digits ({@link YEAR_DIGITS}) straight after the article "a" or "an"
 * and before one of {@link YEAR_NOUNS}, straight or after one word with a capital ("a 1907 census",
 * "a 1907 Danish survey"), as a count before any other word, a hyphen or a unit stays a count; a
 * year after "in" in a shape the text settles ({@link isYearAfterWord}); or a year a sign dates a
 * work by ({@link isDated}: "© 1968").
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
    isDated(pieces, at)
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
 * Tell whether a number may be a year after "in", where a count may stand as well ("in 1990", "in
 * 1024 ways"): four digits ({@link YEAR_DIGITS}) from 1000 to 2099 straight after the word, no
 * count the text shows ({@link isCountedYear}). A number after any other word keeps its count's
 * reading ("since 1990", "grew by 1250", "until 1024."), but one fronted after "In" or "By" is
 * refused ({@link frontedYearOf}).
 *
 * @param pieces The text's pieces.
 * @param at The number's place.
 * @returns Whether it may.
 */
const isYearShaped = (pieces: readonly Piece[], at: number): boolean => {
  const piece = pieces[at];

  return (
    piece?.kind === "number" &&
    YEAR_DIGITS.test(piece.written) &&
    piece.value >= 1000 &&
    piece.value < 2100 &&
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
 * opening quotation marks ({@link OPENING_QUOTES}) between or not.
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

  return before.kind === "mark" && SENTENCE_ENDS.has(before.mark);
};

/**
 * Tell whether a number after "in" ends its clause: the text's end, or a mark of
 * {@link YEAR_ENDS} after it.
 *
 * @param pieces The text's pieces.
 * @param at The number's place.
 * @returns Whether it does.
 */
const endsClause = (pieces: readonly Piece[], at: number): boolean => {
  const next = pieces[at + 1];

  return next === undefined || (next.kind === "mark" && YEAR_ENDS.has(next.mark));
};

/**
 * Tell whether a number is a year after "in" in a shape the text settles ({@link isYearShaped}):
 * after a noun of an event ({@link YEAR_NOUNS}: "the election in 1960."), the clause ending
 * ({@link endsClause}). Every other number after "in" keeps its count's reading ("in 1024 ways")
 * or is refused, ending its clause ({@link unsettledYearOf}); a number after any other word is a
 * count's ("since 1990", "grew by 1250", "until 1024."), and one fronted after "In" or "By" is
 * refused ({@link frontedYearOf}).
 *
 * @param pieces The text's pieces.
 * @param at The number's place.
 * @returns Whether it is.
 */
const isYearAfterWord = (pieces: readonly Piece[], at: number): boolean =>
  isYearShaped(pieces, at) && YEAR_NOUNS.has(lowerOf(pieces[at - 2])) && endsClause(pieces, at);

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
 * ({@link isTwoWayNumber}): ending its clause ({@link endsClause}: "rare in 1909.", "Penned in
 * 1970, the", "How many groups of 25 are in 1250?"), no year a shape settles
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
      endsClause(pieces, at) &&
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
 * Give the first number of a text read two ways ({@link isTwoWayNumber}) the text says as a count
 * where another such number is read a year ({@link isYear}: "the election in 1960 and the election
 * in 1964?", "1964" a year, "1960" a count): a voice would read alike numbers two ways, and a
 * listener could not tell whether the text meant them alike, so the text is refused, never
 * guessed. A count set off by commas ("1,960") is no year's and reads no other way, and a number a
 * year's words say as a count's do ("2000", "two thousand") reads alike either way. None where
 * every such number reads alike.
 *
 * @param pieces The text's pieces.
 * @returns The number read as a count, as written, or none.
 */
const mixedYearOf = (pieces: readonly Piece[]): string | undefined => {
  const yearLike = pieces.flatMap((piece, at) =>
    isTwoWayNumber(piece) ? [{ written: piece.written, year: isYear(pieces, at) }] : [],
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
 * Give the unit a word is read as where it stands: an abbreviation of {@link READ_UNITS} right
 * after a number, a decimal, a fraction or a blank ("in" only before a mark or the end), or of
 * {@link NUMBER_UNITS} right after a number or a decimal.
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
  if (!isOf(before, MEASURED) || (piece.text === "in" && !isMarkOrEnd(after))) {
    return undefined;
  }

  const afterNumber = before?.kind === "number" || before?.kind === "decimal";

  return READ_UNITS.get(piece.text) ?? (afterNumber ? NUMBER_UNITS.get(piece.text) : undefined);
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
 * a sign or a structure of mathematics ("a + b", "(a)"), before a mark or the end (the article
 * never ends a phrase: "the value of a?"), before a word the article never precedes ("a by", "a
 * is", "a squared") or another "a" ("Is a a whole number?"), after "let" or "value of"; anywhere
 * else ("a number", "$20 a week") the place does not settle it, and the article it is read as
 * stands only where no other "a" of the text is a variable ({@link isAmbiguousA}).
 *
 * @param pieces The text's pieces.
 * @param at The place of the "a".
 * @returns Whether it is the variable.
 */
const isVariableA = (pieces: readonly Piece[], at: number): boolean => {
  const [before, after] = [pieces[at - 1], pieces[at + 1]];
  const next = lowerOf(after);

  return (
    isOf(before, BESIDE_VARIABLE) ||
    isOf(after, BESIDE_VARIABLE) ||
    isMarkOrEnd(after) ||
    (AFTER_VARIABLE.has(next) && !(OPERATION_WORDS.has(next) && isWordAfter(pieces[at + 2]))) ||
    (after?.kind === "word" && after.text === "a") ||
    lowerOf(before) === "let" ||
    (lowerOf(before) === "of" && lowerOf(pieces[at - 2]) === "value")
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
 * Tell whether "in" may be inches or the word. After a number, a decimal or a fraction it is inches
 * only where it ends its sentence or phrase ({@link unitOf}) or is squared or cubed ("4 in²"), and
 * the word only before a determiner or "all" ({@link IN_LEADS}: "Put 2 in the box.", "3 in all") or
 * a number, which no inches precede ("the 4 in 4,512"), or, after a number grouped by commas, any
 * word but a dimension ({@link DIMENSIONS}: "47,615 in expanded form"); anywhere else there ("2 in
 * tall", "4 in by 6 in") it may be either, and so it is before a mark the unit does not read.
 * Elsewhere it may be either only as a text's one word.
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
      !IN_LEADS.has(lowerOf(around.after)))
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
 * amount or a measure is said before.
 *
 * @param after The piece after the measure.
 * @returns Whether it does.
 */
const isNounAfterMeasure = (after: Piece | undefined): boolean =>
  after?.kind === "word" && !AFTER_AMOUNT.has(lowerOf(after)) && !AFTER_MEASURE.has(lowerOf(after));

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
 * Tell whether a letter alone written straight after a decimal is a variable its coefficient
 * multiplies ("4.7k + 2, where k is"): a letter in lower case the text also uses alone, so it names
 * a variable there, or one in a power after a caret ("e^(0.05t)", where no unit stands), and no
 * unit read where it stands. Anywhere else ("0.35w" alone, "3.2V") it
 * may be a unit or an amount's, and is refused; the letters a voice reads as written ("a") aside.
 *
 * @param piece The word.
 * @param around The pieces around it.
 * @returns Whether it is.
 */
const isDecimalVariable = (piece: PieceOf<"word">, around: Around): boolean =>
  piece.afterDigit &&
  around.before?.kind === "decimal" &&
  LONE_LETTER.test(piece.text) &&
  !READ_AS_WRITTEN.has(piece.text) &&
  (around.alone.has(piece.text) || around.powered) &&
  unitOf(piece, around.before, around.after) === undefined;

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
 * (after the text's start, a sentence's end, a colon, a quotation mark or a paragraph's number),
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
      (SENTENCE_ENDS.has(beforeBefore.mark) || beforeBefore.mark === ":"));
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
  const [first, second, third, fourth, fifth] = pieces.slice(from, from + 5);
  if (
    isFigure(first) &&
    isName(second) &&
    isTilde(third) &&
    isFigure(fourth) &&
    isName(fifth) &&
    second !== undefined &&
    fifth !== undefined &&
    textOf(second).length === textOf(fifth).length
  ) {
    return { end: from + 5, tilde: from + 2, words: "is similar to" };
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
 * Tell whether a word has no one reading where it stands. A run of capitals has one where it names
 * points ({@link namedOf}: "triangle PQR"), read letter by letter, where it is a word said in lower
 * case ({@link isShoutedWord}); any other run may be a word, an initialism or an acronym ("SHH",
 * "TV", "NASA"), and is refused. Letters or names joined by a hyphen ("A-B") have none: a segment,
 * a range or a minus; nor has a unit written straight before a digit ("cm2"), a power written flat.
 * A unit's abbreviation opening a group has one only after the unit's words ("centimeters (cm)"); a
 * unit read where it stands has one but before a word it may describe ("a 3 kg box"). Else none
 * has: "I" after a capitalized word, being maybe a Roman numeral ("Volume I"), but after "Quadrant"
 * and where it is the pronoun or a point's name ({@link isPronounI}); a unit's abbreviation after a
 * fraction; an abbreviation no unit reads where it stands ({@link isUnreadAbbreviation}); "am" or
 * "pm" where
 * neither is read ({@link isMeridiemWord}); and "in" where it may be inches or the word ({@link
 * isInchesOrWord}).
 *
 * @param piece The word.
 * @param around The pieces around it.
 * @returns Whether it is refused.
 */
const isWordRefused = (piece: PieceOf<"word">, around: Around): boolean => {
  const { text } = piece;
  const { after, before, beforeBefore } = around;
  const abbreviation = isAbbreviationThere(text, after);
  if (isFlatPower(piece, before, after)) {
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

  if (SHOUTED.test(text)) {
    return !(NAME.test(text) && isNamed(around.named, text)) && !isShoutedWord(piece);
  }

  if (isLettersHyphenated(text)) {
    return true;
  }

  if (isOpening(before) && abbreviation) {
    return !(beforeBefore?.kind === "word" || beforeBefore?.kind === "exponent");
  }

  if (unitOf(piece, before, after) !== undefined) {
    return isNounAfterMeasure(after);
  }

  return (
    (text === "I" &&
      isCapitalized(before) &&
      lowerOf(before) !== "quadrant" &&
      !isPronounI(around)) ||
    (before?.kind === "fraction" && abbreviation) ||
    isUnreadAbbreviation(text, before) ||
    isMeridiemWord(text, before) ||
    isInchesOrWord(text, around)
  );
};

/**
 * Tell whether a whole dollar amount stands before a word it may describe ("a $20 ticket"): any
 * word but a denomination's, a verb's "-ing", one an amount is said before, "and" and "or".
 *
 * @param piece The amount.
 * @param after The piece after it.
 * @returns Whether it does.
 */
const isAmountBeforeNoun = (piece: PieceOf<"dollars">, after: Piece | undefined): boolean => {
  const next = lowerOf(after);

  return (
    piece.cents === undefined &&
    after?.kind === "word" &&
    !DENOMINATED.has(next) &&
    !next.endsWith("ing") &&
    !AFTER_AMOUNT.has(next) &&
    !JOINING.has(next)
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
    (isMeasured(before, around.beforeBefore) && !squareOrCube) ||
    (piece.negative && before?.kind === "word" && FUNCTION_NAMES.has(before.text))
  );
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
 * before, no "and" or "or" and no angle's ("a 90° turn").
 *
 * @param piece The symbol.
 * @param after The piece after it.
 * @returns Whether it does.
 */
const isDegreeBeforeNoun = (piece: PieceOf<"symbol">, after: Piece | undefined): boolean => {
  const next = lowerOf(after);

  return (
    piece.text === "°" &&
    after?.kind === "word" &&
    !SCALES.has(after.text) &&
    !AFTER_AMOUNT.has(next) &&
    !JOINING.has(next) &&
    !ANGLES.has(next)
  );
};

/**
 * Tell whether a fraction has no one reading: a part of a trillion or more; a denominator of 0; a
 * denominator above a hundred but a power of ten {@link POWER_OF_TEN} names ("3/120" may be heard
 * as "300/20"); a part "ten-…" after a numerator of whole hundreds ({@link TEN_POWER}); or a
 * denominator of 1, said "over one", after a whole number ("2 3/1"), no mixed number's part, or
 * before a unit or a letter ("5/1 h"), no rate's; and
 * either of the two last, 1 or above a thousand, with letters written against it ("3/10000th").
 *
 * @param piece The fraction.
 * @param around The pieces around it.
 * @returns Whether it is refused.
 */
const isFractionRefused = (piece: PieceOf<"fraction">, around: Around): boolean =>
  piece.numerator >= TRILLION ||
  piece.denominator === 0 ||
  piece.denominator >= TRILLION ||
  (piece.denominator > 100 && !POWER_OF_TEN.test(`${piece.denominator}`)) ||
  (TEN_POWER.test(`${piece.denominator}`) && piece.numerator > 0 && piece.numerator % 100 === 0) ||
  (piece.denominator === 1 &&
    (around.before?.kind === "number" ||
      isLoneLetter(around.after) ||
      (around.after?.kind === "word" &&
        (WORD_UNITS.has(around.after.text) || isUnitName(around.after.text))))) ||
  ((piece.denominator === 1 || piece.denominator > 1000) &&
    around.after?.kind === "word" &&
    around.after.afterDigit);

/**
 * Tell whether a subscript is refused: one no rule says ({@link SAID_SUBSCRIPT}), or one after
 * anything but a small letter alone, the italic "a", theta or a logarithm ("x₁", "aₙ", "log₂");
 * after a capital ("H₂O", "O₂") or a word ("CO₂") it may write a chemical formula, which no rule
 * says.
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
 * Tell whether a congruence's, a union's or a membership's sign is refused where it stands: a
 * congruence's not between two figures ({@link isFigure}); a union's not between two sets ({@link
 * isSetSide}); a membership's denied not before a set.
 *
 * @param piece The sign.
 * @param around The pieces around it.
 * @returns Whether it is.
 */
const isSetSignRefused = (piece: PieceOf<"sign">, { after, before }: Around): boolean => {
  switch (piece.sign) {
    case "≅": {
      return !(isFigure(before) && isFigure(after));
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
 * Whether each piece has no one reading where it stands, and is refused rather than guessed: a
 * number of a trillion or more; a fraction as {@link isFractionRefused} says; an ordinal whose
 * suffix is not its number's in lower case ("1th", "3ST"); a time whose hour is not 1 to 12 or
 * whose minutes pass 59; dollars whose cents are not two digits ("$2.5") or before a noun
 * ({@link
 * isAmountBeforeNoun}); "a.m." or "p.m." after no time and no hour from 1 to 12; a
 * quotation mark after a number or a lone letter, which may be feet or a prime, but one closing
 * the quotation it opened ({@link isQuotedClose}: "Pick '7'"); a rate after no number; an arrow
 * not between two values ({@link isArrowBetween}); a hyphen after a
 * lone letter; an exponent as {@link isExponentRefused} says; a degree's sign before a noun
 * ({@link
 * isDegreeBeforeNoun}); a comma written against numbers on both sides, which is no grouping
 * of the number's thousands (the number takes a true one into itself: "1,000") and may be one or a
 * list ("3/41,000", "2,5"); a whole number with a leading zero ({@link LEADING_ZERO}: "007"); and a
 * word as {@link isWordRefused} says.
 */
const REFUSALS: ByKind<Around, boolean> = {
  bar: () => false,
  blank: () => false,
  brace: () => false,
  caret: (_, { before }) => !isPowered(before),
  coefficient: (piece) => piece.value >= TRILLION || piece.letters.length > MOST_VARIABLES,
  decade: (piece, { before }) => !isDecade(piece, before),
  decimal: (piece) => piece.whole >= TRILLION,
  digits: () => false,
  dollars: (piece, around) =>
    (piece.cents !== undefined && piece.cents.length !== 2) ||
    piece.value >= TRILLION ||
    isAmountBeforeNoun(piece, around.after),
  exponent: isExponentRefused,
  file: (piece, { before }) => SHOUTED.test(piece.stem) || before?.kind === "sign",
  fraction: isFractionRefused,
  function: () => false,
  group: () => false,
  hyphen: (piece, around) => piece.spaced || isLoneLetter(around.before),
  mark: (piece, { after, before }) =>
    piece.mark === "," && piece.glued && isOf(before, NUMERALS) && isOf(after, NUMERALS),
  meridiem: (_, { before }) =>
    !(
      before?.kind === "time" ||
      (before?.kind === "number" && before.value >= 1 && before.value <= 12)
    ),
  number: (piece, around) =>
    piece.value >= TRILLION ||
    LEADING_ZERO.test(piece.written) ||
    (isCreditStart(around) && piece.written.length < 4),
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
  rate: (piece, { after, before }) =>
    !(before?.kind === "number" || before?.kind === "decimal") ||
    rateUnitsOf(piece) === undefined ||
    isOf(after, NUMERALS),
  ratio: (piece) => piece.terms.some((term) => term >= TRILLION),
  root: () => false,
  segment: () => false,
  sign: (piece, around) =>
    isCapitalHyphen(piece, around) ||
    (LONE_MINUS.has(piece.sign) && isLoneEntry(around.before, around.after)) ||
    (piece.sign === "–" && isEnDashSign(around.before, around.after)) ||
    (piece.sign === ARROW && !isArrowBetween(around)) ||
    (piece.sign === ARROW && isInfinity(around.after)) ||
    isSetSignRefused(piece, around),
  slash: (_, { after, before }) => !isFractionSlash(before, after),
  subscript: isSubscriptRefused,
  suffix: () => false,
  symbol: (piece, around) =>
    isDegreeBeforeNoun(piece, around.after) ||
    (YEAR_SIGNS.has(piece.text) &&
      [around.before, around.after].some(
        (each) => each?.kind === "symbol" && each.text === piece.text,
      )) ||
    (TRADEMARKS.has(piece.text) && around.before?.kind !== "word") ||
    (piece.text === DELTA && !isLoneLetter(around.after)),
  time: (piece) => piece.hour < 1 || piece.hour > 12 || piece.minute >= 60,
  variable: () => false,
  word: isWordRefused,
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
 * Build an exponent's piece, its power read from its superscript digits.
 *
 * @param text The exponent as written.
 * @returns Its piece.
 */
const exponentOf = (text: string): PieceOf<"exponent"> => ({
  kind: "exponent",
  negative: text.startsWith("⁻"),
  power: Number(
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
      const [whole, cents] = text.slice(1).split(".");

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
  ["number", (text) => ({ kind: "number", value: valueOf(text), written: text })],
  ["blank", () => ({ kind: "blank" })],
  [
    "sign",
    (text, { at, end, shown }) => ({
      apart: at > 0 && SPACE.test(shown.slice(at - 1, at)),
      kind: "sign",
      sign: text,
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
 * true one.
 *
 * @param pieces The text's pieces.
 * @param at The piece's place.
 * @returns Whether it is one.
 */
const isStrayStop = (pieces: readonly Piece[], at: number): boolean => {
  const piece = pieces[at];
  const next = pieces[at + 1];
  const listed = pieces[at + 2];

  return (
    piece?.kind === "mark" &&
    piece.mark === "." &&
    lowerOf(pieces[at - 1]) === "in" &&
    (next?.kind === "number" || next?.kind === "decimal") &&
    !(listed?.kind === "mark" && listed.mark === ".")
  );
};

/**
 * Cut a text's pieces into sentences, at each mark that ends one.
 *
 * @param pieces The text's pieces.
 * @returns Each sentence's pieces' places.
 */
const sentencesOf = (pieces: readonly Piece[]): readonly (readonly number[])[] => {
  const cut: number[][] = [[]];
  for (const [at, piece] of pieces.entries()) {
    if (piece.kind === "mark" && SENTENCE_ENDS.has(piece.mark)) {
      cut.push([]);
    } else {
      cut.at(-1)?.push(at);
    }
  }

  return cut;
};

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
 * Tell whether a group is a unit's abbreviation after its words or its square ("centimeters (cm)",
 * "area (cm²)").
 *
 * @param before The piece before the group.
 * @param inner The pieces it holds.
 * @returns Whether it is.
 */
const isAbbreviation = (before: Piece | undefined, inner: readonly Piece[]): boolean => {
  const [unit, power] = inner;

  return (
    unit?.kind === "word" &&
    READ_UNITS.has(unit.text) &&
    (inner.length === 1 || (inner.length === 2 && power?.kind === "exponent")) &&
    (before?.kind === "word" || before?.kind === "exponent")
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
 * of one union read alike): an endpoint, a comma and an endpoint, each an operand
 * ({@link isEndpoint}: "(−∞, 7)", "[2, ∞)", "(√2, ∞)", "(f(0), ∞)"); whether a text says it is one
 * is {@link unsaidOf}'s.
 *
 * @param inner The pieces the group holds.
 * @param united Whether a union's sign stands beside the group.
 * @returns Whether they are.
 */
const isInterval = (inner: readonly Piece[], united: boolean): boolean => {
  const comma = lonelyCommaOf(inner);
  if (comma === undefined) {
    return false;
  }

  const [left, right] = [inner.slice(0, comma), inner.slice(comma + 1)];

  return isEndpoint(left) && isEndpoint(right) && (united || [...left, ...right].some(isInfinity));
};

/**
 * Tell whether a union's sign stands right before a group's opening or right after its close, in a
 * text with a word that says it holds intervals ({@link INTERVALS}: "The domain is (a, b) ∪ (c,
 * ∞)."); with none, a group without infinity is read as written, as at main.
 *
 * @param pieces The text's pieces.
 * @param from The group's opening symbol's place.
 * @param at Its closing symbol's place.
 * @returns Whether it does.
 */
const isUnited = (pieces: readonly Piece[], from: number, at: number): boolean =>
  [pieces[from - 1], pieces[at + 1]].some((each) => each?.kind === "sign" && each.sign === "∪") &&
  pieces.some((each) => INTERVALS.has(lowerOf(each)));

/**
 * Tell whether a group is a probability's events: right after a capital "P", tight, holding a bar
 * between two events, each a word, a term or a run of them ("P(C | D)", "P(rain | clouds)"); or one
 * event in a text where another such group gives "P" its meaning ("P(C | D) = P(C)").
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
    (bar > 0 || given) &&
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

  if (isInterval(inner, isUnited(pieces, from, at))) {
    return "interval";
  }

  if (isProbability(pieces, opening, before, inner)) {
    return "probability";
  }

  if (isAbbreviation(before, inner)) {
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
 * Tell whether a grouping symbol closes the one open: its own partner, or for an interval
 * ({@link isInterval}) a parenthesis or a bracket either way ("[2, ∞)").
 *
 * @param opening The open symbol.
 * @param closing The closing one.
 * @param inner The pieces between them.
 * @param united Whether a union's sign stands beside them ({@link isUnited}).
 * @returns Whether it does.
 */
const isPartner = (
  opening: string,
  closing: string,
  inner: readonly Piece[],
  united: boolean,
): boolean =>
  CLOSING.get(opening) === closing ||
  (ENDPOINTS.has(opening) && ENDPOINTS.has(closing) && isInterval(inner, united));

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
 * Give the character a group's reading is refused at, or none where it is said: infinity a group
 * holds ({@link isInfinityHeld}) unless the group is an interval and the text has a word that says
 * it is one ({@link INTERVALS}): in any other group, or with no such word, it may be a point, a
 * list or a limit's end, and is said only as an interval's endpoint; a vector's angle bracket with
 * no word "vector" before it, where it may be an inner product or a sequence.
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
  if (
    around === "interval"
      ? !pieces.some((each) => INTERVALS.has(lowerOf(each)))
      : isInfinityHeld(pieces, from, at)
  ) {
    return INFINITY;
  }

  return around === "vector" && !pieces.slice(0, from).some((each) => VECTORS.has(lowerOf(each)))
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
      !isPartner(
        opening.mark,
        piece.mark,
        pieces.slice(from + 1, at),
        isUnited(pieces, from, at),
      ) ||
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

    const quantity = (around === "radicand" || around === "function") && !isAtom(inner);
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
 * outside a range.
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
    (isMarkOrEnd(next) || (next?.kind === "word" && !isLoneLetter(next)))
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
 * Tell whether a run of two or three lower-case letters ({@link LOWER_RUN}) stands right beside a
 * sign of an operation or a relation ("ab = 3", "x + yz"), where it may be a product of variables
 * ("A B") or a word: it is refused, but a unit's word or abbreviation read ("5 cm + 2 cm") and "is"
 * before a comparison, its verb ("x is > 3").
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
    LOWER_RUN.test(piece.text) &&
    !WORD_UNITS.has(piece.text) &&
    !isUnitName(piece.text)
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
const VERBED_SIGNS: ReadonlySet<string> = new Set(["∉", "≅"]);

/**
 * Tell whether a congruence's or a membership's sign stands after a word of its clause (since the
 * last end of a clause, {@link CLAUSE_ENDS}) that may hold the clause's verb: the nearest word
 * before it, a figure's name and a letter alone passed over, that is none of
 * {@link
 * RELATION_OPENERS} nor "that". "Is △PQR ≅ △STU?" would say "is" twice, "Name ∠P ≅ ∠Q."
 * guess what is named: refused. With no such word ("‾PQ ≅ ‾RS", "Since ∠P ≅ ∠Q, …", "Prove that q ∉
 * S."), the sign's verb is the clause's.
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

  return word !== undefined && said !== "that" && !RELATION_OPENERS.has(said);
};

/**
 * Tell whether a hyphen-minus (U+002D) written against a number stands between two numbers outside
 * a range a word or two years make ({@link isRange}): "5-3=2", "8 -3" and "555-1234" may be a
 * difference, a range, a sign or a telephone number; spaced on both sides ({@link isSpacedMinus})
 * it is "minus".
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
    !isRange(pieces, at)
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
 * isAmbiguousA}), ending a text after a word ({@link isBrokenOffA}) or right after a set's close
 * ({@link isAAfterSet}); a sign of an operation with nothing to operate on ({@link isDangling}); a
 * piece that may be a unit or another word ({@link isUnsure}).
 *
 * @param shown The text.
 * @param pieces Its pieces.
 * @returns The refusal, or none.
 */
const ambiguityOf = (shown: string, pieces: readonly Piece[]): Refused | undefined => {
  const named = namedOf(pieces, false);
  const twice = twiceOf(pieces);
  const places = placesOf(pieces);
  const dashed = places.find(
    (at) =>
      isDashBetweenNames(pieces, at) ||
      isHyphenMinus(pieces, at) ||
      isRunBesideSign(pieces, at) ||
      comparisonIs(pieces, at) === "refused" ||
      isEqualsAskedWithIs(pieces, at) ||
      isRelationVerbDoubled(pieces, at) ||
      isPhoneInArithmetic(pieces, at) ||
      isLoneTilde(pieces, at, named) ||
      isCreditDashCut(pieces, at) ||
      isSpacedNameRun(pieces, at) ||
      isSpacedCapitalNearTilde(pieces, at),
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
    places.some((at) => isBrokenOffA(pieces, at) || isAAfterSet(pieces, at))
  ) {
    return refused(shown, "a");
  }

  const letters = variablesOf(pieces);
  const unsaid =
    places.find((at) => isDangling(pieces, at)) ??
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
    if (piece.kind === "bar" && from !== undefined && isOperand(scoped[at - 1])) {
      bars.pop();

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
        { afterDigit: true, flat: false, kind: "word", text: piece.letters },
      ]
    : [piece];

/**
 * Give a text as its pieces are cut from: its full-width forms ({@link FULL_WIDTH}) read as the
 * ASCII they are compatible with, and its format characters ({@link FORMAT}) dropped: they show
 * nothing.
 *
 * @param shown The text.
 * @returns The text, plain.
 */
const plainOf = (shown: string): string =>
  shown
    .replaceAll(FULL_WIDTH, (character) =>
      String.fromCodePoint((character.codePointAt(0) ?? 0) - FULL_WIDTH_OFFSET),
    )
    .replaceAll(FORMAT, "");

/**
 * A stretch of a plain text ({@link plainOf}) cut into pieces ({@link cutFrom}): its pieces, the
 * character no rule says that ends it, if any, and where the text goes on after that character.
 */
interface Cut {
  readonly pieces: readonly Piece[];
  readonly stuck?: string;
  readonly next: number;
}

/**
 * Cut a plain text ({@link plainOf}) into its pieces, each told what it is where it stands, from a
 * place up to the first character no rule says.
 *
 * @param text The text, plain.
 * @param from Where to start.
 * @returns Its pieces up to that character, the character, or none, and where the text goes on.
 */
const cutFrom = (text: string, from: number): Cut => {
  const pieces: Piece[] = [];
  PIECE.lastIndex = from;
  while (PIECE.lastIndex < text.length) {
    const at = PIECE.lastIndex;
    const groups = PIECE.exec(text)?.groups;
    if (groups === undefined) {
      const stuck = String.fromCodePoint(text.codePointAt(at) ?? 0);

      return { next: at + stuck.length, pieces, stuck };
    }

    const piece = pieceOf(groups, { at, end: PIECE.lastIndex, shown: text });
    if (piece !== undefined) {
      for (const each of unitSplit(piece)) {
        pieces.push(each);
      }
    }
  }

  return { next: text.length, pieces };
};

/**
 * Cut a text into its pieces, each told what it is where it stands, up to the first character no
 * rule says ({@link cutFrom}), the text first made plain ({@link plainOf}).
 *
 * @param shown The text.
 * @returns Its pieces up to that character, the character, or none, and where the text goes on.
 */
const cutOf = (shown: string): Cut => cutFrom(plainOf(shown), 0);

/**
 * A word of capitals alone ("XM", "P"), which may name points.
 */
const CAPITALS = regex("^[A-Z]+$", "u");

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
 * Tell whether a piece names a proportion's side ({@link isProportion}): a word of capitals alone
 * ("XM", "P"), or a colon written between two capitals ({@link PIECE}).
 *
 * @param piece The piece, or none.
 * @returns Whether it does.
 */
const isSideName = (piece: Piece | undefined): boolean =>
  (piece?.kind === "word" && CAPITALS.test(piece.text)) ||
  (piece?.kind === "mark" && piece.mark === ":" && piece.lettered);

/**
 * Tell whether a colon written between two capitals ({@link PIECE}) stands in a proportion: the run
 * of words of capitals and such colons around it ({@link isSideName}: "A:B", "X M:M Y") starts and
 * ends on a word, and "=" and a ratio of one term more than the run has colons follow it
 * ("X M:M Y=2:3"), so each colon is the ratio's, "to".
 *
 * @param pieces The text's pieces.
 * @param at The colon's place.
 * @returns Whether it does.
 */
const isProportion = (pieces: readonly Piece[], at: number): boolean => {
  const start = pieces.findLastIndex((piece, place) => place < at && !isSideName(piece)) + 1;
  const past = pieces.findIndex((piece, place) => place > at && !isSideName(piece));
  const end = past === -1 ? pieces.length : past;
  const named = pieces.slice(start, end);
  const colons = named.filter((piece) => piece.kind === "mark").length;
  const sign = pieces[end];
  const ratio = pieces[end + 1];

  return (
    named[0]?.kind === "word" &&
    named.at(-1)?.kind === "word" &&
    sign?.kind === "sign" &&
    sign.sign === "=" &&
    ratio?.kind === "ratio" &&
    ratio.terms.length === colons + 1
  );
};

/**
 * Settle each comma written against what is around it that only a list fits, read as one written
 * before a space: one in a tuple ({@link tupleEndOf}: "(5,2)", "(m,n)"), but between two numbers
 * before three digits, where it may set off thousands ("(1234,567)"); and one between two letters
 * alone ({@link isLetterAlone}: "p,q"), which no number holds. Give too the first comma written
 * before a letter that is not settled ("so,x", "3,x"), and the first colon written between two
 * capitals that stands in no proportion ({@link isProportion}: "NOTE:A"): no rule reads them.
 *
 * @param pieces The text's pieces.
 * @returns Its pieces, each such comma settled, and the first comma or colon no rule reads, or
 *   none.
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
    (piece, at) =>
      piece.kind === "mark" &&
      piece.lettered &&
      (piece.mark === "," ? piece.glued : !isProportion(settled, at)),
  );

  return { pieces: settled, unsettled: unsettled === undefined ? undefined : textOf(unsettled) };
};

/**
 * Cut a text into its pieces, each told what it is where it stands, or refuse it at the first
 * character no rule says, a comma or a colon written against a letter no rule reads
 * ({@link settledOf}), the first piece with no one reading ({@link REFUSALS}), a letter's power
 * minus one of no role the text shows ({@link unreadInverseOf}), a number after "in" ending its
 * clause or fronted after "In" or "By" a year's and a count's readings both fit
 * ({@link unsettledYearOf}, {@link frontedYearOf}), four digits read a count beside four read a
 * year ({@link mixedYearOf}) or a shape the rules read two ways ({@link ambiguityOf}). Its
 * full-width forms ({@link FULL_WIDTH}) are first read as the ASCII they are compatible with, and
 * its format characters ({@link FORMAT}) dropped: they show nothing.
 *
 * @param shown The text.
 * @returns Its pieces, or its refusal.
 */
const piecesOf = (shown: string): Told => {
  const cut = cutOf(shown);
  const { pieces, unsettled } = settledOf(cut.pieces);
  const stuck = unsettled ?? cut.stuck;
  if (stuck !== undefined) {
    return refused(shown, stuck);
  }

  const kept = functionsOf(pieces.filter((_, at) => !isStrayStop(pieces, at)));
  const words = kept.filter((piece) => piece.kind === "word").length;
  const named = namedOf(kept, false);
  const powered = poweredOf(kept);
  const alone = new Set(
    kept.flatMap((piece): readonly string[] =>
      piece.kind === "word" && isLoneLetter(piece) && !piece.afterDigit ? [piece.text] : [],
    ),
  );
  const first = kept.find((piece, at) =>
    byKind(REFUSALS, piece.kind, piece, {
      after: kept[at + 1],
      afterAfter: kept[at + 2],
      alone,
      before: kept[at - 1],
      beforeBefore: kept[at - 2],
      named,
      powered: powered.has(at),
      quoted: isQuotedClose(kept, at),
      words,
    }),
  );
  if (first !== undefined) {
    return refused(shown, textOf(first));
  }

  const point = pointUnitOf(kept);
  if (point !== undefined) {
    return refused(shown, point);
  }

  const asked = askedOf(kept);
  const grouped = groupedOf(shown, asked);
  if (!grouped.ok) {
    return grouped;
  }

  const unread =
    unreadInverseOf(grouped.pieces) ?? unsettledYearOf(grouped.pieces) ?? frontedYearOf(kept);
  if (unread !== undefined) {
    return refused(shown, unread);
  }

  const told = ambiguityOf(shown, grouped.pieces) ?? scopedOf(shown, grouped.pieces);
  const mixed = told.ok ? mixedYearOf(grouped.pieces) : undefined;

  return mixed === undefined ? told : refused(shown, mixed);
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
  place.ends ? [words, "."] : [words];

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
 * it is counted per ("5 ft/s" "five feet per second", "1 m/s" "one meter per second").
 *
 * @param piece The rate.
 * @param place Its place.
 * @returns The words.
 */
const rateSaid = (piece: PieceOf<"rate">, place: Place): readonly string[] => {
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
 * probability" ({@link isProbability}); a unit's abbreviation in parentheses by its letters; "I"
 * after "Quadrant" "one"; "Copyright" a credit already says nothing ({@link isCreditRepeat}: "©
 * 1968 Copyright"); a temperature scale after a degree's sign nothing (the sign says it); a unit
 * squared or cubed ({@link squareOf}); a unit after a number, one or many; "sq" before a unit
 * "square" and the unit ({@link modifiedOf}), which then says nothing; a run of capitals that names
 * points letter by letter; a lone "a" that is the variable "A"; "m" written against an angle's sign
 * "the measure of" ("m∠W" "the measure of angle W"), "measure of" after "the"; a word in capitals
 * said as a word in lower case; else as {@link wordOf} says it.
 *
 * @param piece The word.
 * @param place Its place.
 * @returns The words.
 */
const wordSaid = (piece: PieceOf<"word">, place: Place): readonly string[] => {
  const { at, before, next, pieces } = place;
  const { text } = piece;
  const square = squareOf(piece, place);
  const unit = unitOf(piece, before, next);
  if (isOpening(next) && next?.kind === "group" && next.around === "probability") {
    return ["the probability"];
  }

  if (isAbbreviated(pieces, at)) {
    return [lettersOf(text).toUpperCase()];
  }

  if (text === "I" && lowerOf(before) === "quadrant") {
    return ["one"];
  }

  if (isCreditRepeat(pieces, at)) {
    return isDated(pieces, at - 1) && isDated(pieces, at + 1) ? [","] : [];
  }

  if (before?.kind === "symbol" && before.text === "°" && SCALES.has(text)) {
    return [];
  }

  if (square !== undefined) {
    return [square];
  }

  if (unit !== undefined) {
    return [before?.kind === "number" && before.value === 1 ? unit[0] : unit[1]];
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
 * Give the words said for a whole number: a year by its hundreds ({@link isYear}), a day after a
 * month by its ordinal, else its words; a comma after it where a number follows, a list.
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
    return [yearWords(piece.value), ","];
  }

  const listed = place.next?.kind === "number" || place.next?.kind === "digits" ? [","] : [];
  const day = MONTHS.has(lowerOf(place.before)) && piece.value >= 1 && piece.value <= 31;
  const words = day ? ordinalWords(piece.value) : numberWords(piece.value);
  const year = isYear(place.pieces, place.at);

  return [...ended(year ? yearWords(piece.value) : words, place), ...listed];
};

/**
 * Give the words said for dollars: whole dollars, "dollar" for one or a denomination; cents alone
 * where there are no dollars; both joined by "and".
 *
 * @param piece The amount.
 * @param place Its place.
 * @returns The words.
 */
const dollarsSaid = (piece: PieceOf<"dollars">, place: Place): readonly string[] => {
  const one = piece.value === 1 || isDenomination(place.pieces, place.at);
  const dollars = `${numberWords(piece.value)} ${one ? "dollar" : "dollars"}`;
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
 * power and a power of ten in scientific notation ({@link isScientific}) by its ordinal; "squared",
 * "cubed", else by its ordinal.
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

  return formula && opens ? ["."] : [","];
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
 * Give the words said for a grouping symbol: a unit's abbreviation's parentheses a pause; a
 * radicand's or a named function's argument's "the quantity" where it holds more than one term and
 * its close a pause; a power's nothing but its close's pause; a vector's "the vector" unless the
 * word "vector" says it before ({@link isNamedBefore}); an interval's "the interval from" ("from"
 * right after one of {@link INTERVALS}, or where "interval" says it before), a bracket's endpoint
 * "inclusive", its close no pause before a word in small letters ({@link SMALL_WORD}: "The interval
 * (2, ∞) is open." "… to infinity is open."); a probability's "of"; a function's argument's opening
 * "of", its close nothing but before a word that opens a sentence; mathematics's its words
 * ({@link GROUPS}), set off by commas; words' a pause. A close's pause is {@link pauseBefore}'s,
 * none after a mark that ends what it holds ("(a fox ran!) Then"); an opening's a comma alone ("P(A
 * and B)" "P, open parenthesis, A and B").
 *
 * @param piece The symbol.
 * @param place Its place.
 * @returns The words.
 */
const groupSaid = (piece: PieceOf<"group">, place: Place): readonly string[] => {
  const { before, next } = place;
  const opens = CLOSING.has(piece.mark);
  const opening =
    before === undefined || before.kind === "group" || before.kind === "mark" ? [] : [","];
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
    case "function": {
      if (opens) {
        return piece.quantity ? ["the quantity"] : [];
      }

      return closing;
    }
    case "power": {
      return opens ? [] : closing;
    }
    case "vector": {
      if (opens) {
        return isNamedBefore(place.pieces, place.at, VECTORS) ? [] : ["the vector"];
      }

      return closing;
    }
    case "interval": {
      if (opens) {
        return INTERVALS.has(lowerOf(before)) ||
          isNamedBefore(place.pieces, place.at, INTERVAL_NOUNS)
          ? ["from"]
          : ["the interval from"];
      }

      const running = next?.kind === "word" && SMALL_WORD.test(next.text);

      return [...(piece.mark === "]" ? ["inclusive"] : []), ...(running ? [] : closing)];
    }
    case "probability": {
      return opens ? ["of"] : closing;
    }
    case "argument": {
      if (opens) {
        return ["of"];
      }

      return closing.includes(".") ? closing : [];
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
 * sentence's start, an opening group, another sign, a comma) it is "negative".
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
    return [",", "negative"];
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
 * Give the words said for a sign: an en dash "to" between two numbers, "minus" after an operand,
 * else a pause; "=" "equal" in a question asked with "do" or "does"; a comparison without its
 * "is" where its sentence says it ({@link comparisonIs}); a minus sign as
 * {@link minusSaid} says; any other its words ({@link SIGNS}).
 *
 * @param piece The sign.
 * @param place Its place.
 * @returns The words.
 */
const signSaid = (piece: PieceOf<"sign">, place: Place): readonly string[] => {
  const { before, next } = place;
  if (piece.sign === "–") {
    if (before?.kind === "number" && next?.kind === "number") {
      return ["to"];
    }

    return isOperand(before) ? ["minus"] : [","];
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
 * or inside a group an endpoint holds ("(f(0), ∞)") is a pause; a colon set apart by spaces between
 * two runs of capitals that may name points ({@link isNameRun}) is a ratio's, "to" ("AB : DE" "A B
 * to D E"), as is one written between two capitals, which is read only in a proportion
 * ({@link isProportion}: "A:B=1:2" "A to B equals one to two"); a full stop after a unit before a
 * word in lower case is the unit's abbreviation's own ("4 in. long"), unsaid; any other mark as
 * written.
 *
 * @param piece The mark.
 * @param place Its place.
 * @returns The words.
 */
const markSaid = (piece: PieceOf<"mark">, place: Place): readonly string[] => {
  const { at, before, next, pieces } = place;
  const group = enclosingOf(pieces, at);
  if (piece.mark === "," && group?.kind === "group" && group.around === "interval") {
    return group.mark === "[" ? ["inclusive", "to"] : ["to"];
  }

  if (
    piece.mark === ":" &&
    ((piece.spaced && !piece.glued && isNameRun(pieces, before) && isNameRun(pieces, next)) ||
      piece.lettered)
  ) {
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
 * nothing beside "Copyright" (the word says it); a degree's sign "degree" after
 * one and before an angle's word, else "degrees", and the scale after it; any other its word
 * ({@link SYMBOLS}).
 *
 * @param piece The symbol.
 * @param place Its place.
 * @returns The words.
 */
const symbolSaid = (piece: PieceOf<"symbol">, place: Place): readonly string[] => {
  const { before, next } = place;
  if (
    (piece.text === "%" && lowerOf(next) === "percent") ||
    TRADEMARKS.has(piece.text) ||
    isCreditRepeat(place.pieces, place.at)
  ) {
    return [];
  }

  if (piece.text !== "°") {
    return [SYMBOLS.get(piece.text) ?? piece.text];
  }

  const scale = next?.kind === "word" ? SCALES.get(next.text) : undefined;
  const one = (before?.kind === "number" && before.value === 1) || ANGLES.has(lowerOf(next));

  return [one ? "degree" : "degrees", ...(scale === undefined ? [] : [scale])];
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
 * The words each piece says where it stands.
 */
const SAYERS: ByKind<Place, readonly string[]> = {
  bar: barSaid,
  blank: (_, place) => ended("blank", place),
  brace: braceSaid,
  caret: () => ["to the power of"],
  coefficient: coefficientSaid,
  decade: (piece, place) =>
    ended(piece.year >= 1100 ? decadeWords(piece.year) : pluralOf(numberWords(piece.year)), place),
  decimal: (piece, place) =>
    ended(
      `${numberWords(piece.whole)} point ${charactersOf(piece.digits).map(digitWord).join(" ")}`,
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
  fraction: (piece, place) => {
    const numerator = numberWords(piece.numerator);
    if (piece.denominator === 1) {
      return ended(`${numerator} over one`, place);
    }

    const part = `${numerator} ${piece.numerator === 1 ? piece.one : piece.many}`;

    return ended(place.before?.kind === "number" ? `and ${part}` : part, place);
  },
  function: functionSaid,
  group: groupSaid,
  hyphen: () => [HYPHEN],
  mark: markSaid,
  meridiem: (piece) => [`${piece.text.slice(0, 1).toLowerCase()}.m.`],
  number: numberSaid,
  optional: optionalSaid,
  ordinal: (piece, place) => ended(ordinalWords(piece.value), place),
  pause: (piece, place) => {
    if (piece.text === "—" && isDated(place.pieces, place.at + 1)) {
      return ["to"];
    }

    return PAUSES.has(piece.text) ? [","] : [];
  },
  phone: (piece) => [
    groupsOf(piece)
      .map((group) =>
        group === TOLL_FREE ? "eight hundred" : charactersOf(group).map(digitWord).join(" "),
      )
      .join(", "),
  ],
  phrase: (piece) => [PHRASES.get(piece.text) ?? piece.text],
  prefix: () => [],
  primed: (piece) => [
    charactersOf(piece.text)
      .map((character) => (LONE_LETTER.test(character.toLowerCase()) ? character : "prime"))
      .join(" "),
  ],
  rate: rateSaid,
  ratio: (piece) => [piece.terms.map(numberWords).join(" to ")],
  root: rootSaid,
  segment: (piece, { before }) => {
    const letters = lettersOf(piece.text.slice(1));

    return [FIGURES.has(lowerOf(before)) ? letters : `segment ${letters}`];
  },
  sign: signSaid,
  slash: (_, place) => (isAfterOptions(place.pieces, place.at) ? [",", "over", ","] : ["over"]),
  subscript: subscriptSaid,
  suffix: () => [],
  symbol: symbolSaid,
  time: timeSaid,
  variable: () => ["A"],
  word: wordSaid,
};

/**
 * Give the words said for one told piece where it stands, each a word or a mark ({@link HYPHEN}
 * joining the words beside it). A number in any form or a blank followed by a capitalized word with
 * nothing between, but its unit or a run of capitals that may name points written against it
 * ({@link isGluedNameRun}: "AB = 2DE", "2AB = CD", where the number is the run's coefficient),
 * ends its sentence ("AB = 6 BC = 8", givens one to a line run together).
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
  const ends =
    ENDS_SENTENCE.has(piece.kind) &&
    isCapitalized(next) &&
    !isGluedNameRun(pieces, next) &&
    !(next?.kind === "word" && isUnitWord(next, piece, pieces[at + 2])) &&
    !isDated(pieces, at) &&
    !isYearAfterWord(pieces, at) &&
    !ARTICLES.has(lowerOf(pieces[at - 1]));

  return byKind(SAYERS, piece.kind, piece, {
    at,
    before: pieces[at - 1],
    ends,
    named,
    next,
    pieces,
    variables,
  });
};

/**
 * Give the words said for a text's told pieces: each piece's words joined by spaces, a mark after
 * the word before it, a hyphen joining the words beside it, and each sentence starting with a
 * capital; then marks said twice over where pauses meet made one, and marks before the first word
 * dropped.
 *
 * @param pieces The text's pieces, told.
 * @returns The words.
 */
const spokenOf = (pieces: readonly Piece[]): string => {
  const named = namedOf(pieces, false);
  const variables = variablesOf(pieces);
  let text = "";
  let starts = true;
  let glued = false;
  for (const part of placesOf(pieces).flatMap((at) => saidOf(pieces, at, named, variables))) {
    if (part === HYPHEN) {
      text = `${text}-`;
      glued = true;
    } else if (MARK.test(part)) {
      text = `${text}${part}`;
      starts = SENTENCE_ENDS.has(part);
      glued = false;
    } else {
      const word = starts ? capitalize(part) : part;
      text = text === "" || glued ? `${text}${word}` : `${text} ${word}`;
      starts = false;
      glued = false;
    }
  }

  return capitalize(
    text.replaceAll(DOUBLED_MARKS, "$1").replaceAll(DOUBLED_STOPS, ".").replace(LEADING_MARKS, ""),
  );
};

/**
 * Give the words of a text that is a unit's abbreviation alone, a choice naming a unit: the unit's
 * plural name ("cm" "Centimeters.", "kg" "Kilograms."), "square" or "cubic" before it where it is
 * squared or cubed ("ft²" "Square feet."), a rate by "per" ("km/h" "Kilometers per hour."). A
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
    return capitalize(`${units[0][1]} per ${units[1][0]}.`);
  }

  const unit = groups?.unit ?? "";
  const power = groups?.power ?? "";
  if (power === "") {
    const words = WORD_UNITS.get(unit);
    return words === undefined || unit === "in" ? undefined : capitalize(`${words[1]}.`);
  }

  const measure = MEASURES.get(unit);
  return measure === undefined
    ? undefined
    : capitalize(`${power === "³" ? "cubic" : "square"} ${measure}.`);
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
 * Tell whether a text holds only what a voice says as written ({@link SAYABLE}), a dash only where
 * it breaks the text off at the article "a" ({@link BROKEN_OFF_END}), and never the article before
 * a mark of a sentence's end ({@link ARTICLE_ENDING}).
 *
 * @param text The text.
 * @returns Whether it does.
 */
const isSaid = (text: string): boolean => {
  const said = BROKEN_OFF_END.test(text) ? text.slice(0, -1) : text;

  return SAYABLE.test(said) && !ARTICLE_ENDING.test(said);
};

/**
 * Tell whether a text {@link read} made is a script: what a voice says as written
 * ({@link isSaid}). Module-private, so read is the one maker of a {@link Script}; a text with
 * nothing to say (".") is none.
 *
 * @param text The text read made.
 * @returns Whether it is a script.
 */
const isScript = (text: string): text is Script => isSaid(text);

/**
 * Tell whether a text's pieces end with the article "a" and a dash after it, the text broken off
 * ("We climb a—").
 *
 * @param pieces The text's pieces.
 * @returns Whether they do.
 */
const isDashedArticle = (pieces: readonly Piece[]): boolean => {
  const [article, dash] = [pieces.at(-2), pieces.at(-1)];

  return (
    article?.kind === "word" && article.text === "a" && dash?.kind === "pause" && dash.text === "—"
  );
};

/**
 * Give a row's script from its said words: as said where they end a sentence; with its dash where
 * the row is broken off at the article "a" ({@link isDashedArticle}), said as the article
 * ({@link ARTICLE_PAUSED}: "We climb a—"); else with "." in place of any closing colon, comma or
 * semicolon.
 *
 * @param pieces The row's pieces.
 * @param said Its said words.
 * @returns The script's text.
 */
const endedOf = (pieces: readonly Piece[], said: string): string => {
  if (ENDED.test(said)) {
    return said;
  }

  return isDashedArticle(pieces) && ARTICLE_PAUSED.test(said)
    ? `${said.slice(0, -1)}—`
    : `${said.replace(CLOSING_COLON, "")}.`;
};

/**
 * Read one row of a text ({@link read}): a text with no line break, or one row of a system.
 *
 * @param text The row.
 * @returns Its script, or the character or piece no rule says and the row.
 */
const rowRead = (text: string): Read => {
  const fused = FUSED_ROWS.exec(text)?.groups;
  if (fused !== undefined) {
    return refused(text, fused.row);
  }

  const margin = MARGIN_NUMBER.exec(text)?.groups;
  if (margin !== undefined) {
    return refused(text, margin.number);
  }

  const alone = unitAloneOf(text);
  if (alone !== undefined && isScript(alone)) {
    return { ok: true, script: alone };
  }

  const told = piecesOf(text);
  if (!told.ok) {
    return told;
  }

  const script = endedOf(told.pieces, spokenOf(told.pieces));
  if (ARTICLE_ENDING.test(script)) {
    return refused(text, "a");
  }

  return isScript(script) ? { ok: true, script } : refused(text, "");
};

/**
 * Read a said part's text as English words: the one reading every script of a part is made from.
 * Its words are said as the module's rules say them, each sentence starting with a capital, and the
 * script ends with a mark of a sentence's end, a text that ends with none (an equation, "5 × 6 =
 * __") ending with "." in place of any closing colon, so a voice falls at its end, but a text
 * broken off at the article "a" by a dash ending with the dash ("We climb a—"); a script that would
 * hold the article "a" before a mark of a sentence's end ("We climb a.", {@link ARTICLE_ENDING}),
 * where a voice may say the letter, is refused at "a". A text holding a character no rule says, a
 * shape the rules read two ways, or nothing to say at all, a script that is no {@link Script}
 * (refused at "", no character), is refused, never guessed. A system's rows, a line break between
 * two rows that each hold a sign of a relation ({@link ROW_RELATION}), the second opening no word
 * in small letters ({@link ROW_GOES_ON}), are each read as its own sentence ("p = 5\n3p − q = 2" "P
 * equals five. Three P minus Q equals two."), any row refused the text refused; any other line
 * break is read as the space between words ("The dog\nran home."); rows run together on one line
 * ({@link FUSED_ROWS}) are refused.
 *
 * @param text The part's text as the candidate sees it.
 * @returns Its script, or the character or piece no rule says and the text.
 */
export const read = (text: string): Read => {
  const lines = text.split(ROW_BREAK).filter((line) => line.trim() !== "");
  const rows: string[] = [];
  for (const [at, line] of lines.entries()) {
    const previous = lines[at - 1];
    if (
      previous === undefined ||
      (ROW_RELATION.test(previous) && ROW_RELATION.test(line) && !ROW_GOES_ON.test(line))
    ) {
      rows.push(line);
    } else {
      rows.push(`${rows.pop() ?? ""}\n${line}`);
    }
  }

  if (rows.length < 2) {
    return rowRead(text);
  }

  const scripts: string[] = [];
  for (const row of rows) {
    const each = rowRead(row);
    if (!each.ok) {
      return refused(text, each.character);
    }

    scripts.push(each.script);
  }

  const script = scripts.join(" ");

  return isScript(script) ? { ok: true, script } : refused(text, "");
};

/**
 * Tell whether a script holds only what a voice says as written ({@link isSaid}), as every script
 * {@link read} gives does.
 *
 * @param script The script.
 * @returns Whether it does.
 */
export const isSayable = (script: string): boolean => isSaid(script);

/**
 * A letter, all a character no rule says shows ("𝑥", "α").
 */
const ONE_LETTER = regex("^\\p{L}$", "u");

/**
 * The symbols that are letters: those `read` says ("πr²", "θ", "Δx") and "Σ", which no rule says
 * but which is a letter even with letters after it ("Σx").
 */
const LETTER_SYMBOLS: ReadonlySet<string> = new Set(["π", "θ", "Δ", "Σ"]);

/**
 * A letter, a combining mark or an apostrophe at a stretch's end: what a word a character no rule
 * says stands in shows before it ("Nguyễn").
 */
const WORD_BEFORE = regex("[\\p{L}\\p{M}'’]$", "u");

/**
 * A letter, a combining mark or an apostrophe alone: what a word a character no rule says stands in
 * shows after it.
 */
const WORD_CHARACTER = regex("^[\\p{L}\\p{M}'’]$", "u");

/**
 * Give where the word a character no rule says stands in ends: past every letter, combining mark
 * and apostrophe after it ({@link WORD_CHARACTER}).
 *
 * @param text The text, plain.
 * @param from Where the text goes on after the character.
 * @returns Where the word ends.
 */
const wordEnd = (text: string, from: number): number => {
  let end = from;
  while (end < text.length) {
    const character = String.fromCodePoint(text.codePointAt(end) ?? 0);
    if (!WORD_CHARACTER.test(character)) {
      return end;
    }

    end += character.length;
  }

  return end;
};

/**
 * The stretches of a document's texts `read`'s cut gives ({@link cutFrom}), read on past each
 * character no rule says, and whether one such character is a letter alone.
 */
interface Stretches {
  readonly stretches: readonly (readonly Piece[])[];
  readonly lettered: boolean;
}

/**
 * Cut texts into stretches of pieces between the characters no rule says ({@link cutFrom}), each
 * text made plain first ({@link plainOf}), and tell whether one such character is a letter alone
 * ({@link ONE_LETTER}: "Let 𝑥 be 5", "2α") or a symbol that is a letter ({@link LETTER_SYMBOLS}:
 * "Σx"). Any other letter in a word ("Nguyễn") is none: the word's
 * pieces either side are dropped and the cut goes on after it ({@link WORD_BEFORE},
 * {@link wordEnd}), so no piece of the word is read as a letter alone.
 *
 * @param texts The texts.
 * @returns The stretches, and whether such a letter stands alone.
 */
const stretchesOf = (texts: readonly string[]): Stretches => {
  const stretches: (readonly Piece[])[] = [];
  for (const shown of texts) {
    const text = plainOf(shown);
    let from = 0;
    while (from < text.length) {
      const { next, pieces, stuck = "" } = cutFrom(text, from);
      const at = next - stuck.length;
      const letter = ONE_LETTER.test(stuck);
      const inWord = letter && WORD_BEFORE.test(text.slice(Math.max(0, at - 2), at));
      const end = letter ? wordEnd(text, next) : next;
      if (letter && !inWord && (end === next || LETTER_SYMBOLS.has(stuck))) {
        return { lettered: true, stretches };
      }

      stretches.push(inWord && pieces.at(-1)?.kind === "word" ? pieces.slice(0, -1) : pieces);
      from = end;
    }
  }

  return { lettered: false, stretches };
};

/**
 * Give the capitals stretches of pieces name points or figures with ({@link namedOf}: "Point A",
 * "triangle ABC", "segment AB", "∠A", "PQ = PR"), and every capital alone before a point's
 * coordinates ("A(2, 3)"): such a capital is a letter wherever the document writes it, never a
 * name's initial.
 *
 * @param stretches The stretches.
 * @returns The capitals.
 */
const pointsOf = (stretches: readonly (readonly Piece[])[]): ReadonlySet<string> =>
  new Set(
    stretches.flatMap((pieces) => [
      ...namedOf(pieces, false),
      ...pieces.flatMap((piece, at): readonly string[] => {
        const [open, number] = [pieces[at + 1], pieces[at + 2]];

        return piece.kind === "word" &&
          LONE_CAPITAL.test(piece.text) &&
          open?.kind === "group" &&
          open.mark === "(" &&
          (number?.kind === "number" || number?.kind === "decimal" || number?.kind === "sign")
          ? [piece.text]
          : [];
      }),
    ]),
  );

/**
 * The words a sentence opens with, beside {@link SENTENCE_OPENERS}, that a name never goes on with
 * after an initial and its stop: a pronoun's or a determiner's ("We met Ada Q. It rained").
 */
const SUBJECT_WORDS: ReadonlySet<string> = new Set([
  "He",
  "Her",
  "His",
  "It",
  "Its",
  "My",
  "Our",
  "She",
  "That",
  "Their",
  "They",
  "Those",
  "We",
  "You",
  "Your",
]);

/**
 * A word a capital opens with a small letter after it somewhere ("Ada", "Lane", "McKay"): as a
 * name's word is written.
 */
const NAME_WORD = regex("^\\p{Lu}\\S*\\p{Ll}", "u");

/**
 * Tell whether a piece is a capital alone ("Q").
 *
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isLoneCapital = (piece: Piece | undefined): boolean =>
  piece?.kind === "word" && LONE_CAPITAL.test(piece.text);

/**
 * Tell whether a piece is a word a name may go on with after an initial and its stop: written as
 * a name's word is ({@link NAME_WORD}: "Lane"), never one a sentence opens with
 * ({@link SENTENCE_OPENERS}, {@link SUBJECT_WORDS}: "Then", "It").
 *
 * @param piece The piece, or none.
 * @returns Whether it is.
 */
const isSurname = (piece: Piece | undefined): boolean =>
  piece?.kind === "word" &&
  NAME_WORD.test(piece.text) &&
  !SENTENCE_OPENERS.has(piece.text) &&
  !SUBJECT_WORDS.has(piece.text);

/**
 * Give, at each piece of a stretch, whether it is a stop a name goes on after: a surname right
 * after it ({@link isSurname}: ". Lane"), or an initial and another such stop (". R. Lane"). It is
 * read from the stretch's end back, each piece once.
 *
 * @param pieces The stretch's pieces.
 * @returns Whether each is such a stop.
 */
const nameStopsOf = (pieces: readonly Piece[]): readonly boolean[] => {
  const stops = pieces.map(() => false);
  for (let at = pieces.length - 1; at >= 0; at -= 1) {
    const piece = pieces[at];
    stops[at] =
      piece?.kind === "mark" &&
      piece.mark === "." &&
      (isSurname(pieces[at + 1]) || (isLoneCapital(pieces[at + 1]) && stops[at + 2] === true));
  }

  return stops;
};

/**
 * Tell whether a capital alone is a name's initial, no letter: a stop a name goes on after follows
 * it ({@link nameStopsOf}), and a word written as a name's is before it ({@link NAME_WORD}: "Ada
 * Q. Lane"), another initial and its stop are, or another initial comes after it ("J. R. R.
 * Lane"). A capital anywhere else ("by Q. Lane", "Point Q lies", "Mark Point A. Then"), or one
 * the document names a point or a figure with (`points`), is a letter.
 *
 * @param pieces The stretch's pieces.
 * @param at The capital's place.
 * @param stops Whether each piece is a stop a name goes on after.
 * @param points The capitals the document names points or figures with.
 * @returns Whether it is.
 */
const isInitialAt = (
  pieces: readonly Piece[],
  at: number,
  stops: readonly boolean[],
  points: ReadonlySet<string>,
): boolean => {
  const [piece, before] = [pieces[at], pieces[at - 1]];

  return (
    piece?.kind === "word" &&
    !points.has(piece.text) &&
    stops[at + 1] === true &&
    ((before?.kind === "word" && NAME_WORD.test(before.text)) ||
      (before?.kind === "mark" && before.mark === "." && isLoneCapital(pieces[at - 2])) ||
      isLoneCapital(pieces[at + 2]))
  );
};

/**
 * Tell whether a word is a letter where it stands: a run of capitals of only the letters the
 * document names points with ({@link isNamed}: "AB"), a word with a part of one letter between
 * hyphens ({@link WORD_HYPHEN}: "x-axis"), or a word of one letter that is no word: never "I", "a"
 * only where it is the variable ({@link isVariableA}: "a is 5", never "a line"), "A" never where it
 * opens a sentence as the article ({@link opensSentence}: "A dog ran."), and a capital never where
 * it is a name's initial ({@link isInitialAt}: "Ada Q. Lane").
 *
 * @param pieces The stretch's pieces.
 * @param at The word's place.
 * @param stops Whether each piece is a stop a name goes on after.
 * @param points The capitals the document names points or figures with.
 * @returns Whether it is.
 */
const isLetterWord = (
  pieces: readonly Piece[],
  at: number,
  stops: readonly boolean[],
  points: ReadonlySet<string>,
): boolean => {
  const piece = pieces[at];
  const text = piece?.kind === "word" ? piece.text : "";
  if (!LONE_LETTER.test(text.toLowerCase())) {
    return (
      (NAME.test(text) && isNamed(points, text)) ||
      text.split(WORD_HYPHEN).some((part) => part.length === 1 && part !== "I")
    );
  }

  if (text === "I") {
    return false;
  }

  if (text === "a") {
    return isVariableA(pieces, at);
  }

  return (
    !LONE_CAPITAL.test(text) ||
    (!isInitialAt(pieces, at, stops, points) &&
      !(text === "A" && opensSentence(pieces, at) && !isVariableA(pieces, at)))
  );
};

/**
 * Tell whether a piece is a letter where it stands ({@link isLetterWord}): a coefficient's ("3a"),
 * the variable "𝑎", a point's name primed ("P′") or a segment's ("‾PQ"), a rate with a side of one
 * letter ("x/y"), a symbol that is a letter ({@link LETTER_SYMBOLS}), or a numeral's "s" that
 * writes no decade ({@link isDecade}: "4s", never "1990s").
 *
 * @param pieces The stretch's pieces.
 * @param at The piece's place.
 * @param stops Whether each piece is a stop a name goes on after.
 * @param points The capitals the document names points or figures with.
 * @returns Whether it is.
 */
const isLetterAt = (
  pieces: readonly Piece[],
  at: number,
  stops: readonly boolean[],
  points: ReadonlySet<string>,
): boolean => {
  const piece = pieces[at];

  return (
    piece?.kind === "coefficient" ||
    piece?.kind === "variable" ||
    piece?.kind === "primed" ||
    piece?.kind === "segment" ||
    (piece?.kind === "rate" && piece.text.split("/").some((side) => side.length === 1)) ||
    (piece?.kind === "symbol" && LETTER_SYMBOLS.has(piece.text)) ||
    (piece?.kind === "decade" && !isDecade(piece, pieces[at - 1])) ||
    (piece?.kind === "word" && isLetterWord(pieces, at, stops, points))
  );
};

/**
 * Tell whether a document's texts name a letter anywhere, as `read`'s own cut of them shows
 * ({@link stretchesOf}): a piece that is a letter where it stands ({@link isLetterAt}: "x", "3a",
 * "Let the width be b", "a is 5", "x-axis", "𝑎", never "a line", "A dog ran." or a name's initial,
 * "Ada Q. Lane", though a capital the document names a point or a figure with is no initial:
 * {@link pointsOf}), or a letter no rule says alone ("𝑥"). Each text is cut once and each piece
 * read once, so the time it takes grows with the texts' length alone.
 *
 * @param texts The texts.
 * @returns Whether they do.
 */
export const namesLetterIn = (texts: readonly string[]): boolean => {
  const { lettered, stretches } = stretchesOf(texts);
  if (lettered) {
    return true;
  }

  const points = pointsOf(stretches);

  return stretches.some((pieces) => {
    const stops = nameStopsOf(pieces);

    return pieces.some((_, at) => isLetterAt(pieces, at, stops, points));
  });
};
