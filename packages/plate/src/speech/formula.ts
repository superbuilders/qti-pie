/**
 * The formulas `#plate/speech/read.ts` reads as one piece each, by their own notation's grammar
 * rather than piece by piece:
 *
 * - **Chemistry**: a formula of element symbols, each one of the periodic table's ({@link ELEMENTS}),
 *   with subscript counts, parenthesized groups with their counts, a leading coefficient, a charge,
 *   a state of matter and an isotope's mass number ("4NH₃" "four N H three", "Mg(OH)₂" "M G, O H,
 *   two", "PO₄³⁻" "P O four, three minus", "CaCO₃(s)" "C A C O three solid", "the ¹⁵N" "the N
 *   fifteen"); a group's count is set apart from what follows it ("(NH₄)₂SO₄" "N H four, two, S O
 *   four"). A formula is one where it holds two elements or more and a mark of chemistry (a count,
 *   a group, a charge, a state), or an isotope's mass number on one element inside a sentence,
 *   after nothing it raises ("Count the ¹²C atoms."; "(x+1)²Y" is a power); a single element with
 *   its mark ("Br₂") is one only in a text that holds such a formula. A mass number opening a
 *   sentence, where a note's mark reads as well ("¹⁵N decays." "¹In this…"), or before more than
 *   one element ("¹⁵NO₃") is refused, never said as a power. A charge a sum's sign follows is set
 *   apart from it ("Fe³⁺ + 3OH⁻" "F E, three plus, plus three O H minus"). An arrow between two
 *   formulas is "yields", "⇌" "is in equilibrium with". In a text that holds a formula, what reads
 *   another way is refused, never said as chemistry or as a word: a word of two element symbols or
 *   more with no mark ("KBr": a formula written without its marks, or a word in capitals), a
 *   formula's shape holding a capital no element's symbol is ("X₂Y₃", "AB₂": variables), a small
 *   letter's subscript ("x₂": a variable's), and an arrow between no two formulas.
 * - **Sums, integrals and limits**: "∑" (or "Σ") with its bounds written in subscripts and
 *   superscripts or as `_(…)^(…)` ("∑ₖ₌₂⁶(2k+3)" "the sum from K equals two to six of two K plus
 *   three"), "∫" with its bounds and its differentials ("∫₁³ 4x³ dx" "the integral from one to
 *   three of four X cubed, D X", "∫₀¹ x dy dx" "… of X, D Y, D X"), and "lim" with its approach
 *   ("lim h→1 (h³ − 1)/(h − 1)" "the limit as H approaches one of the quantity H cubed minus one,
 *   over the quantity H minus one"). A sum's or a limit's body runs to the line's end, a relation's
 *   sign or a mark before a space; a body with a sum or a difference outside any group is refused
 *   (where the operator ends is read two ways), but one group alone or a quotient of two groups; so
 *   is a body another operator comes in, where each scan stops.
 * - **Matrices**: rows set apart by ";" and cells by "," inside square brackets closed by their own
 *   kind ("[8, 3; 5, 2]" "the matrix with rows eight, three and five, two", "[6; 9]" "the column
 *   vector six, nine"), or drawn on lines in the bracket pieces "⎡ ⎢ ⎣" and "⎤ ⎥ ⎦", cells set
 *   apart by spaces; every row as wide as the others and every cell one atom, a number or a letter
 *   said as its name; a noun naming it just before ("The matrix [8, 3; 5, 2]") is said once.
 *   Nothing may bind to a matrix's first cell or its last: a power, a sign, a relation, a number or
 *   a letter alone after it, or a letter, digit or closing bracket against it before, refuses it.
 *   Any other bracketed list of rows, a square bracket's or another's that holds no word ("[8 3; 5
 *   2]", "[u = 1; v = 2]", "[8, 3; 5, 2)", "(8, 3; 5, 2)", "{8, 3; 5, 2}"), is refused at its
 *   bracket.
 * - **Cases**: a function's cases drawn on lines in the brace pieces "⎧ ⎨ ⎪ ⎩", each a value and a
 *   condition holding a relation's sign after its last ",", said with "when" between them ("⎧3x, x
 *   < 1" over "⎩x − 4, x ≥ 1" "three X when X is less than one, and X minus four when X is greater
 *   than or equal to one"); a case with no such condition ("otherwise") refuses them.
 * - **Physics**: a product of two or three small letters a vulgar fraction multiplies ("½kx²" "one
 *   half K X squared"), a vulgar fraction ("½" "one half"), a quotient of changes ("Δx/Δt" "delta X
 *   over delta T"), a letter with a vector's arrow ("B⃗" "vector B") and the ohm after a number
 *   ("47 Ω" "forty-seven ohms", "1 Ω" "one ohm"). A letter alone a space after a power of ten ("5 ×
 *   10² m") is a unit's symbol or a variable, and is refused.
 * - **Derivatives and statistics**: a derivative in Leibniz's notation ("dv/dt" "D V over D T",
 *   "∂g/∂s" "partial G over partial S"), an operator with its body ("d/dt (t³)" "the derivative
 *   with respect to T of T cubed"), a small letter's prime ("h′(t)" "H prime of T"), its argument
 *   one atom or refused; a small letter with a combining bar ("q̄" "Q bar") where the two have no
 *   precomposed form, never a vowel with its macron ("ū").
 *
 * Every inner text (a bound, a body, a cell) is read by `read`'s own rules through the
 * {@link Reader} it is given; one it refuses refuses the formula, so the text is refused at the
 * formula's first character, never guessed.
 *
 * @module
 */
import { regex } from "arkregex";

/**
 * A formula a text holds: where it starts and ends, its text, the words it says, whether it is an
 * operand a sign after it operates on, and whether it names a vector.
 */
export interface Formula {
  readonly start: number;
  readonly end: number;
  readonly text: string;
  readonly parts: readonly string[];
  readonly operand: boolean;
  readonly vector: boolean;
}

/**
 * What a text's grammars find: its formulas, by where each starts, and the places they refuse the
 * text at, by where each is, with the character refused there.
 */
export interface Formulas {
  readonly formulas: ReadonlyMap<number, Formula>;
  readonly refused: ReadonlyMap<number, string>;
}

/**
 * What a formula's grammar reads its inner texts by: `read`'s words for a text of mathematics
 * (none where it refuses it or the text holds words), a whole number's words, whether a run of
 * small letters is a unit's abbreviation, and whether a number as written may say a year as well
 * as a count (`read`'s own test, so a matrix holds no such cell).
 */
export interface Reader {
  readonly said: (text: string) => readonly string[] | undefined;
  readonly number: (value: number) => string;
  readonly unit: (run: string) => boolean;
  readonly year: (written: string) => boolean;
}

/**
 * A count of a chemical formula: a subscript number of two or more.
 */
const COUNT = "(?:[₂-₉][₀-₉]*|₁[₀-₉]+)";

/**
 * An element's symbol, with its count or none.
 */
const ELEMENT = `[A-Z][a-z]?${COUNT}?`;

/**
 * A chemical formula: an isotope's mass number in superscripts, a coefficient, elements and
 * parenthesized groups of them with their counts, a charge and a state of matter; neither a letter,
 * a digit nor a script before or after it.
 */
const CHEMISTRY = regex.as<
  string,
  {
    names: {
      isotope: string | undefined;
      coefficient: string | undefined;
      body: string;
      charge: string | undefined;
      state: string | undefined;
    };
  }
>(
  `(?<![\\p{L}\\p{N}\\p{M}₀-₉⁰¹²³⁴-⁹'’._^\\\\])(?<isotope>[⁰¹²³⁴-⁹]+(?=[A-Z]))?(?<coefficient>[1-9][0-9]*(?=[A-Z(]))?(?<body>(?:${ELEMENT}|\\((?:${ELEMENT})+\\)${COUNT})+)(?<charge>[⁰¹²³⁴-⁹]*[⁺⁻])?(?:\\((?<state>s|l|g|aq)\\))?(?![\\p{L}\\p{N}\\p{M}₀-₉⁰¹²³⁴-⁹ₐ-ₜᵢⱼ('’_^])`,
  "gu",
);

/**
 * One token of a chemical formula's body: an element and its count, or a group and its count.
 */
const CHEMISTRY_TOKEN = regex.as<
  string,
  {
    names: {
      element: string | undefined;
      count: string | undefined;
      group: string | undefined;
      times: string | undefined;
    };
  }
>(
  `(?<element>[A-Z][a-z]?)(?<count>${COUNT})?|\\((?<group>(?:${ELEMENT})+)\\)(?<times>${COUNT})`,
  "gu",
);

/**
 * The chemical elements' symbols, the periodic table's 118 (IUPAC): a closed standard set. A
 * formula's every symbol is one of them; a capital that is none ("X₂Y₃", "AB₂") is a variable.
 */
const ELEMENTS: ReadonlySet<string> = new Set(
  (
    "H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se " +
    "Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb " +
    "Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm " +
    "Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og"
  ).split(" "),
);

/**
 * An element's symbol in a formula's body.
 */
const SYMBOL = regex("[A-Z][a-z]?", "gu");

/**
 * A letter in small letters with a subscript digit after it, after no capital: a variable's
 * subscript ("x₂"), never an element's count ("Cl₂").
 */
const SUBSCRIPTED = regex("(?<![A-Za-z])[a-z][₀-₉]", "gu");

/**
 * An element's symbol alone, with no count.
 */
const LONE_ELEMENT = regex("^[A-Z][a-z]?$");

/**
 * Superscript digits before a capital: an isotope's mass number before its element, or a note's
 * mark before a word.
 */
const RAISED_CAPITAL = regex("[⁰¹²³⁴-⁹]+[A-Z]", "y");

/**
 * What a power's base ends with: a letter, a digit, a mark on one, a script, a group's close.
 */
const RAISABLE = regex("[\\p{L}\\p{N}\\p{M}₀-₉⁰¹²³⁴-⁹)\\]}]", "u");

/**
 * A letter alone, with its power or none, a space after a power of ten ("6 × 10² m", "10⁻³ s²"):
 * neither a letter, a digit nor "/" after it, and "10" with neither a letter, a digit, "." nor ","
 * before it.
 */
const LETTER_AFTER_TEN = regex(
  "(?<=(?<![\\p{L}\\p{N}.,])10⁻?[⁰¹²³⁴-⁹]+[ \\t\u00a0]+)[A-Za-z][⁰¹²³⁴-⁹]*(?![\\p{L}\\p{N}/])",
  "uy",
);

/**
 * The marks that end a sentence, and the closes that may follow one.
 */
const SENTENCE_ENDS: ReadonlySet<string> = new Set([".", "!", "?"]);
const SENTENCE_CLOSES: ReadonlySet<string> = new Set([")", "]", '"', "”", "’"]);

/**
 * The states of matter a formula's parenthesized letters write.
 */
const STATES: ReadonlyMap<string, string> = new Map([
  ["s", "solid"],
  ["l", "liquid"],
  ["g", "gas"],
  ["aq", "aqueous"],
]);

/**
 * The arrows of a reaction between two chemical formulas, and what each says.
 */
const REACTIONS: ReadonlyMap<string, string> = new Map([
  ["→", "yields"],
  ["⇌", "is in equilibrium with"],
]);

/**
 * A character in subscript or superscript.
 */
const SCRIPT = regex("[₀-ₜᵢ-ᵪⱼ⁰¹²³⁴-ⁿ]", "u");

/**
 * A sum's or an integral's sign, one character.
 */
const SIGNS: ReadonlySet<string> = new Set(["∑", "Σ", "∫"]);

/**
 * A letter, one character, of any script.
 */
const LETTER = regex("\\p{L}", "u");

/**
 * A letter of the Latin alphabet, one character.
 */
const LATIN = regex("[A-Za-z]", "u");

/**
 * A sum's or an integral's sign.
 */
const BIG = regex("[∑Σ∫]|(?<![A-Za-z])lim(?![A-Za-z])", "gu");

/**
 * Bounds written in subscripts and then superscripts right after the operator ("ₖ₌₂⁶").
 */
const SCRIPTED = regex.as<
  string,
  { names: { below: string | undefined; above: string | undefined } }
>("(?<below>[₀-ₜᵢ-ᵪⱼ]+)?(?<above>[⁰¹²³⁴-ⁿ]+)?", "uy");

/**
 * Bounds written after "_" and "^", each in parentheses or braces or a single letter or number
 * ("_(k=2)^(6)").
 */
const WRITTEN = regex.as<
  string,
  {
    names: {
      below: string | undefined;
      braced: string | undefined;
      bare: string | undefined;
      above: string | undefined;
      raised: string | undefined;
      top: string | undefined;
    };
  }
>(
  "_(?:\\((?<below>[^()]+)\\)|\\{(?<braced>[^{}]+)\\}|(?<bare>[A-Za-z0-9]))(?:\\^(?:\\((?<above>[^()]+)\\)|\\{(?<raised>[^{}]+)\\}|(?<top>[A-Za-z0-9∞]+)))?",
  "uy",
);

/**
 * A sum's lower bound: its index and the index's first value, or the index alone.
 */
const INDEX = regex.as<string, { names: { index: string; value: string | undefined } }>(
  "^\\s*(?<index>[a-z])\\s*(?:=\\s*(?<value>\\S.*?))?\\s*$",
  "u",
);

/**
 * A limit's approach after "lim": in parentheses after "_" or after a space, a letter, an arrow
 * and the value it approaches, then the body's space.
 */
const APPROACH = regex.as<string, { names: { letter: string; value: string } }>(
  "(?:_\\(|\\s+)(?<letter>[a-z])\\s?→\\s?(?<value>[−-]?(?:∞|[0-9]+(?:\\.[0-9]+)?|[a-z]))\\)?\\s+",
  "uy",
);

/**
 * An integral's differential at a place: "d" and a letter, no letter after them.
 */
const DIFFERENTIAL = regex("d[a-zθ](?![A-Za-z])", "uy");

/**
 * The sign of a relation, where a body ends.
 */
const RELATION = regex("[=<>≤≥≠≈]", "u");

/**
 * A mark of a clause's end, where a body ends before white space or the text's end.
 */
const CLAUSE_MARK = regex("[,;.?!:]", "u");

/**
 * White space, one character.
 */
const SPACE = regex("\\s", "u");

/**
 * A sign of a sum or a difference.
 */
const ADDITIVE = regex("[+−\\-±]", "u");

/**
 * The opening brackets, each with its closing one.
 */
const OPENING: ReadonlyMap<string, string> = new Map([
  ["(", ")"],
  ["[", "]"],
  ["{", "}"],
  ["⟨", "⟩"],
]);

/**
 * The brackets whose rows are refused whatever they hold ({@link rowListsOf}): a square bracket's,
 * a brace's.
 */
const SQUARE_OR_BRACE: ReadonlySet<string> = new Set(["[", "{"]);

/**
 * The closing brackets.
 */
const CLOSING: ReadonlySet<string> = new Set(OPENING.values());

/**
 * A matrix drawn on lines: its top row in "⎡ ⎤", its middle rows in "⎢ ⎥", its bottom row in "⎣
 * ⎦".
 */
const DRAWN = regex("⎡[^⎤\n]*⎤[ \\t]*\n[ \\t]*(?:⎢[^⎥\n]*⎥[ \\t]*\n[ \\t]*)*⎣[^⎦\n]*⎦", "gu");

/**
 * A function's cases drawn in a brace: its top case after "⎧", its middle ones after "⎨" or "⎪",
 * its bottom one after "⎩", each to its line's end, the bottom line's closing mark left out.
 */
const CASES = regex(
  "⎧[^\n]*\n[ \\t]*(?:[⎨⎪][^\n]*\n[ \\t]*)*⎩[^\n]*?(?=[ \\t]*[.?!]?[ \\t]*(?:\n|$))",
  "gu",
);

/**
 * One case of a brace's: what follows its brace piece on its line.
 */
const CASE = regex.as<string, { names: { body: string } }>("[⎧⎨⎪⎩](?<body>[^\n]*)", "gu");

/**
 * A line that opens with a drawn matrix's middle or bottom row ("⎢", "⎣") or a brace's middle or
 * bottom case ("⎨", "⎪", "⎩"), which goes on the matrix or the brace the line before opened
 * ({@link drawnBreakOf}).
 */
const DRAWN_GOES_ON = regex("^\\s*[⎢⎣⎨⎪⎩]", "u");

/**
 * A line that opens with a drawn matrix's top row ("⎡").
 */
const DRAWN_OPENS = regex("^\\s*⎡", "u");

/**
 * A line that ends with a drawn matrix's bottom row ("⎦").
 */
const DRAWN_ENDS = regex("⎦\\s*$", "u");

/**
 * Two matrices side by side, nothing but spaces between them: a product.
 */
const SIDE_BY_SIDE = regex("^[ \\t]*$", "u");

/**
 * One drawn row's cells.
 */
const DRAWN_ROW = regex.as<string, { names: { cells: string } }>(
  "[⎡⎢⎣](?<cells>[^⎤⎥⎦]*)[⎤⎥⎦]",
  "gu",
);

/**
 * The spaces between a drawn row's cells.
 */
const SPACES = regex("\\s+", "u");

/**
 * A matrix's cell: one atom, a number (a sign on it or not) or a letter alone.
 */
const CELL = regex("^[−-]?(?:[0-9]+(?:\\.[0-9]+)?|[A-Za-z])$", "u");

/**
 * The words a matrix's reading opens with: a matrix's, a column vector's.
 */
const MATRIX_HEAD = "the matrix with rows";
const VECTOR_HEAD = "the column vector";

/**
 * The nouns that name a matrix just before it, each with the reading's opening it names: a
 * matrix's, a column vector's ({@link unnamedOf}).
 */
const MATRIX_NOUNS: ReadonlyMap<string, string> = new Map([
  ["matrix", MATRIX_HEAD],
  ["matrices", MATRIX_HEAD],
  ["vector", VECTOR_HEAD],
  ["column", VECTOR_HEAD],
  ["vectors", VECTOR_HEAD],
]);

/**
 * A matrix's cell that is a letter alone, said as its name (never as the article "a").
 */
const CELL_LETTER = regex("^[A-Za-z]$", "u");

/**
 * A product of two or three small letters a vulgar fraction multiplies ("½kx²").
 */
const MULTIPLIED = regex.as<string, { names: { run: string; power: string } }>(
  "(?<=[¼-¾⅐-⅞])(?<run>[a-z]{2,3})(?<power>[²³]?)(?![\\p{L}\\p{N}])",
  "gu",
);

/**
 * A vulgar fraction, after no digit.
 */
const VULGAR = regex("(?<![0-9])[¼-¾⅐-⅞]", "gu");

/**
 * A quotient of two changes ("Δx/Δt").
 */
const CHANGES = regex.as<string, { names: { top: string; bottom: string } }>(
  "(?<![\\p{L}\\p{N}])Δ(?<top>[A-Za-z])\\/Δ(?<bottom>[A-Za-z])(?![\\p{L}\\p{N}])",
  "gu",
);

/**
 * A derivative in Leibniz's notation, a change "d" or a partial "∂" of a letter over one of a
 * letter, of the first order or the second or third, the order's power on the top's "d" and the
 * bottom's letter alike ("dv/dt", "d²u/dt²", "∂g/∂s"); neither a letter nor a digit before or
 * after.
 */
const LEIBNIZ = regex.as<
  string,
  { names: { sign: string; order: string; top: string; bottom: string } }
>(
  "(?<![\\p{L}\\p{N}])(?<sign>[d∂])(?<order>[²³]?)(?<top>[a-z])\\/\\k<sign>(?<bottom>[a-z])\\k<order>(?![\\p{L}\\p{N}⁰¹²³⁴-⁹])",
  "gu",
);

/**
 * A derivative's operator: "d/dx" or "∂/∂x", a letter below, and white space or a group after it,
 * where its body starts ("d/dt (t³)", "∂/∂s s²").
 */
const DERIVATIVE = regex.as<string, { names: { sign: string; letter: string } }>(
  "(?<![\\p{L}\\p{N}])(?<sign>[d∂])\\/\\k<sign>(?<letter>[a-z])(?=\\s|\\()",
  "gu",
);

/**
 * The words a derivative's operator may not follow, which would name it twice ("the derivative
 * d/dt", "the partial ∂/∂s"): it is refused there ({@link calculusOf}).
 */
const NAMING_BEFORE: ReadonlySet<string> = new Set(["derivative", "partial"]);

/**
 * A small letter's prime, one or two ("f′", "g″", "y′′"), a function's derivative or a variable's
 * name, its argument after it in parentheses or none ("h′(t)").
 */
const PRIMED = regex.as<
  string,
  { names: { letter: string; marks: string; argument: string | undefined } }
>(
  "(?<![\\p{L}\\p{N}])(?<letter>[a-z])(?<marks>′′|″|′)(?:\\((?<argument>[^()]*)\\))?(?![\\p{L}\\p{N}′″(])(?!\\s+\\()",
  "gu",
);

/**
 * A small letter alone with a bar over it, the combining macron, a sample's mean ("q̄"); read only
 * where the two have no precomposed form ({@link statisticsOf}), and a bar on anything else is
 * refused.
 */
const BARRED = regex.as<string, { names: { letter: string } }>(
  "(?<![\\p{L}\\p{N}\\p{M}])(?<letter>[a-z])\\u0304(?![\\p{L}\\p{N}\\p{M}])",
  "gu",
);

/**
 * A letter with a vector's arrow over it ("B⃗").
 */
const ARROWED = regex.as<string, { names: { letter: string } }>(
  "(?<![\\p{L}\\p{N}])(?<letter>[A-Za-z])⃗",
  "gu",
);

/**
 * The ohm's sign after a number, a space between or none.
 */
const OHMS = regex("(?<=[0-9] ?)Ω(?![\\p{L}\\p{N}])", "gu");

/**
 * A number as written before a unit's sign, its digits, points and commas.
 */
const WRITTEN_NUMBER = regex("[0-9.,]", "u");

/**
 * Give a text's formulas, by where each starts: those its grammars find, the first of any two
 * that overlap kept; and the places the grammars refuse the text at.
 *
 * @param text The text, plain.
 * @param reader What the grammars read inner texts by.
 * @returns The formulas and the places.
 */
export const formulasOf = (text: string, reader: Reader): Formulas => {
  const chemistry = chemistryOf(text, reader);
  const groups = groupsOf(text);
  const found = [
    ...chemistry.formulas,
    ...operatorsOf(text, reader),
    ...matricesOf(text, groups, reader),
    ...casesOf(text, reader),
    ...physicsOf(text, reader),
    ...calculusOf(text, reader),
    ...statisticsOf(text),
  ].toSorted((one, other) => one.start - other.start);
  const formulas = new Map<number, Formula>();
  let reached = 0;
  for (const formula of found) {
    if (formula.start >= reached) {
      formulas.set(formula.start, formula);
      reached = formula.end;
    }
  }

  return {
    formulas,
    refused: new Map(
      [...chemistry.refused, ...rowListsOf(text, groups)].map(
        (at) => [at, text.charAt(at)] as const,
      ),
    ),
  };
};

/**
 * A bracketed group of a text: where its bracket of the same kind closes it (none where none
 * does, or another kind's closes first: "[8, 3; 5, 2)"), whether it holds rows (a ";" outside any
 * group it holds), a word (two letters together), and a group of its own.
 */
interface Group {
  readonly close: number | undefined;
  readonly rows: boolean;
  readonly words: boolean;
  readonly nested: boolean;
}

/**
 * Give a text's bracketed groups by where each opens, in one pass with one stack: each closing
 * bracket closes the group open last if it is of that group's kind, and else leaves that group
 * unclosed; a group no bracket closes is unclosed.
 *
 * @param text The text.
 * @returns The groups.
 */
const groupsOf = (text: string): ReadonlyMap<number, Group> => {
  const groups = new Map<number, Group>();
  const open: { at: number; rows: boolean; words: boolean; nested: boolean }[] = [];
  const settle = (
    group: { at: number; rows: boolean; words: boolean; nested: boolean },
    close: number | undefined,
  ): void => {
    groups.set(group.at, { close, nested: group.nested, rows: group.rows, words: group.words });
    const parent = open.at(-1);
    if (parent !== undefined) {
      parent.nested = true;
      parent.words ||= group.words;
    }
  };
  for (let at = 0; at < text.length; at += 1) {
    const character = text.charAt(at);
    const top = open.at(-1);
    if (OPENING.has(character)) {
      open.push({ at, nested: false, rows: false, words: false });
    } else if (CLOSING.has(character)) {
      if (top !== undefined) {
        open.pop();
        settle(top, OPENING.get(text.charAt(top.at)) === character ? at : undefined);
      }
    } else if (top !== undefined) {
      top.rows ||= character === ";";
      top.words ||= LETTER.test(character) && LETTER.test(text.charAt(at - 1));
    }
  }
  for (let top = open.pop(); top !== undefined; top = open.pop()) {
    settle(top, undefined);
  }

  return groups;
};

/**
 * Give where a text's groups that hold rows open, which no grammar but a proven matrix's reads
 * ({@link matrixFormulasOf}): every square bracket's; every brace's, as a set's members are set
 * apart by "," alone, so one holding ";" is cases or rows, never a set ("{8, 3; 5, 2}", "{ u², if
 * u < 0; 1, if u ≥ 0 }"); and every other bracket's that holds no word ("(8, 3; 5, 2)"); a
 * parenthesis of words keeps its sentences' ";" ("(We sat; we ate.)"). Each is refused at its
 * bracket, unless a matrix reads it.
 *
 * @param text The text.
 * @param groups Its groups.
 * @returns The places.
 */
const rowListsOf = (text: string, groups: ReadonlyMap<number, Group>): readonly number[] =>
  [...groups].flatMap(([at, group]) =>
    group.rows && (SQUARE_OR_BRACE.has(text.charAt(at)) || !group.words) ? [at] : [],
  );

/**
 * Give a formula that is a run of words, an operand naming no vector.
 *
 * @param text The text.
 * @param start Where the formula starts.
 * @param end Where it ends.
 * @param parts Its words.
 * @returns The formula.
 */
const formulaOf = (
  text: string,
  start: number,
  end: number,
  parts: readonly string[],
): Formula => ({
  end,
  operand: true,
  parts,
  start,
  text: text.slice(start, end),
  vector: false,
});

/**
 * Give a superscript or subscript run's characters as their compatible ASCII ("ₖ₌₀" "k=0").
 *
 * @param run The run.
 * @returns Its characters.
 */
const scriptText = (run: string): string => run.normalize("NFKC");

/**
 * Give a run of subscript or superscript digits' number.
 *
 * @param run The run.
 * @returns The number.
 */
const scriptNumber = (run: string): number => Number(scriptText(run));

/**
 * Give an element symbol's words: its letters, capitals ("Cl" "C L").
 *
 * @param symbol The symbol.
 * @returns Its words.
 */
const elementWords = (symbol: string): string => symbol.toUpperCase().split("").join(" ");

/**
 * Give the words of a chemical formula's body: each element's letters and its count, a group set
 * apart by commas on both sides, its count after it and inside them ("Mg(OH)₂" "M G, O H, two",
 * "(NH₄)₂SO₄" "N H four, two, S O four"), so a group's count never runs on to the element after it
 * as a coefficient's does.
 *
 * @param body The body.
 * @param reader What numbers are said by.
 * @returns The words.
 */
const bodyWords = (body: string, reader: Reader): readonly string[] =>
  [...body.matchAll(CHEMISTRY_TOKEN)].flatMap(({ groups, index, 0: whole }): readonly string[] => {
    if (groups?.["group"] !== undefined) {
      return [
        ",",
        ...bodyWords(groups["group"], reader),
        ",",
        reader.number(scriptNumber(groups["times"] ?? "")),
        ...(index + whole.length < body.length ? [","] : []),
      ];
    }

    const element = elementWords(groups?.["element"] ?? "");

    return groups?.["count"] === undefined
      ? [element]
      : [element, reader.number(scriptNumber(groups["count"]))];
  });

/**
 * A chemical formula found, with whether it has a mark of chemistry, whether it holds two elements
 * or more and a mark, and whether it holds two or more and no mark.
 */
interface Chemical {
  readonly alien: boolean;
  readonly formula: Formula;
  readonly marked: boolean;
  readonly strong: boolean;
  readonly bare: boolean;
}

/**
 * What a grammar finds in a text: its formulas and the places it refuses the text at.
 */
interface Found {
  readonly formulas: readonly Formula[];
  readonly refused: readonly number[];
}

/**
 * Give a text's chemical formulas ({@link CHEMISTRY}) and the reaction arrows between them
 * ({@link REACTIONS}), and in a text that holds one the places it is refused at: a word of two
 * element symbols or more with no mark ("NaCl", a formula written without its marks, or a word in
 * capitals), and an arrow between no two formulas, a reaction's with a side no formula reads or
 * another's.
 *
 * @param text The text.
 * @param reader What numbers are said by.
 * @returns The formulas and the places.
 */
const chemistryOf = (text: string, reader: Reader): Found => {
  const found = [...text.matchAll(CHEMISTRY)].flatMap(
    ({ groups, index, 0: whole }): readonly Chemical[] => {
      const body = groups?.["body"] ?? "";
      const elements = body
        .split("")
        .filter((character) => character >= "A" && character <= "Z").length;
      const charge = groups?.["charge"] ?? "";
      const marked =
        body.includes("(") || SCRIPT.test(body) || charge !== "" || groups?.["state"] !== undefined;
      const isotope = groups?.["isotope"];
      if ([...body.matchAll(SYMBOL)].some(([symbol]) => !ELEMENTS.has(symbol))) {
        return marked || elements >= 2 || isotope !== undefined
          ? [
              {
                alien: true,
                bare: false,
                formula: formulaOf(text, index, index + whole.length, []),
                marked: false,
                strong: false,
              },
            ]
          : [];
      }

      if (
        isotope !== undefined &&
        (!LONE_ELEMENT.test(body) ||
          groups?.["coefficient"] !== undefined ||
          RAISABLE.test(text.charAt(index - 1)) ||
          opensSentence(text, index))
      ) {
        return [];
      }

      const words = [
        ...(groups?.["coefficient"] === undefined
          ? []
          : [reader.number(Number(groups["coefficient"]))]),
        ...bodyWords(body, reader),
        ...(isotope === undefined ? [] : [reader.number(scriptNumber(isotope))]),
        ...chargeWords(charge, body, reader),
        ...(groups?.["state"] === undefined ? [] : [STATES.get(groups["state"]) ?? ""]),
        ...(charge !== "" &&
        groups?.["state"] === undefined &&
        ADDITIVE.test(text.charAt(pastSpace(text, index + whole.length)))
          ? [","]
          : []),
      ];

      return [
        {
          alien: false,
          bare: elements >= 2 && !marked && isotope === undefined,
          formula: formulaOf(text, index, index + whole.length, words),
          marked: marked || isotope !== undefined,
          strong: (elements >= 2 && marked) || isotope !== undefined,
        },
      ];
    },
  );
  if (!found.some((each) => each.strong)) {
    return { formulas: [], refused: [] };
  }

  const formulas = found.filter((each) => each.marked).map((each) => each.formula);
  const reactions = reactionsOf(text, formulas);
  const arrows = new Set(reactions.map((reaction) => reaction.start));

  return {
    formulas: [...formulas, ...reactions],
    refused: [
      ...found.filter((each) => each.bare || each.alien).map((each) => each.formula.start),
      ...[...text.matchAll(SUBSCRIPTED)].map(({ index }) => index),
      ...text
        .split("")
        .flatMap((character, at) => (REACTIONS.has(character) && !arrows.has(at) ? [at] : [])),
    ],
  };
};

/**
 * Tell whether a place opens a sentence: the text's start, or white space after a sentence's end
 * and the closes after it.
 *
 * @param text The text.
 * @param at The place.
 * @returns Whether it does.
 */
const opensSentence = (text: string, at: number): boolean => {
  let place = at;
  while (place > 0 && text.charAt(place - 1).trim() === "") {
    place -= 1;
  }
  if (place === 0) {
    return true;
  }

  if (place === at) {
    return false;
  }

  while (place > 0 && SENTENCE_CLOSES.has(text.charAt(place - 1))) {
    place -= 1;
  }

  return SENTENCE_ENDS.has(text.charAt(place - 1));
};

/**
 * Give a chemical formula's charge's words: its number and "plus" or "minus", set apart by a comma
 * where it has a number or the body ends with a count ("PO₄³⁻" "P O four, three minus", "Na⁺"
 * "N A plus").
 *
 * @param charge The charge's superscripts.
 * @param body The formula's body.
 * @param reader What numbers are said by.
 * @returns The words.
 */
const chargeWords = (charge: string, body: string, reader: Reader): readonly string[] => {
  if (charge === "") {
    return [];
  }

  const sign = charge.endsWith("⁺") ? "plus" : "minus";
  const digits = charge.slice(0, -1);
  const counted = SCRIPT.test(body.at(-1) ?? "");
  const words = digits === "" ? [sign] : [reader.number(scriptNumber(digits)), sign];

  return digits === "" && !counted ? words : [",", ...words];
};

/**
 * Give the reaction arrows between two chemical formulas, white space alone between each and them.
 *
 * @param text The text.
 * @param formulas Its chemical formulas.
 * @returns The arrows, as formulas of their words.
 */
const reactionsOf = (text: string, formulas: readonly Formula[]): readonly Formula[] => {
  const starts = new Set(formulas.map((formula) => formula.start));

  return formulas.flatMap((formula): readonly Formula[] => {
    let at = formula.end;
    while (SPACE.test(text.charAt(at))) {
      at += 1;
    }

    const said = REACTIONS.get(text.charAt(at));
    let next = at + 1;
    while (SPACE.test(text.charAt(next))) {
      next += 1;
    }

    return said !== undefined && starts.has(next)
      ? [{ ...formulaOf(text, at, at + 1, [said]), operand: false }]
      : [];
  });
};

/**
 * Give where a body that starts at a place ends: at the line's end, a relation's sign, a mark of a
 * clause's end before white space or the text's end, or a closing bracket with no partner, all
 * outside any group; none where another sum, integral or limit comes first ({@link isOperatorAt}),
 * so each operator's scan stops at the next one's and the scans of a text together pass over it
 * once.
 *
 * @param text The text.
 * @param from Where the body starts.
 * @returns Where it ends, or none.
 */
const bodyEnd = (text: string, from: number): number | undefined => {
  let depth = 0;
  let at = from;
  for (; at < text.length; at += 1) {
    const character = text.charAt(at);
    if (OPENING.has(character)) {
      depth += 1;
    } else if (CLOSING.has(character)) {
      if (depth === 0) {
        break;
      }

      depth -= 1;
    } else if (isOperatorAt(text, at)) {
      return undefined;
    } else if (
      depth === 0 &&
      (character === "\n" ||
        RELATION.test(character) ||
        (CLAUSE_MARK.test(character) &&
          (at + 1 === text.length || SPACE.test(text.charAt(at + 1)))))
    ) {
      break;
    }
  }

  return at;
};

/**
 * Tell whether a sum's, an integral's or a limit's sign starts at a place: "∑", "Σ", "∫", or "lim"
 * with no letter before or after it.
 *
 * @param text The text.
 * @param at The place.
 * @returns Whether it does.
 */
const isOperatorAt = (text: string, at: number): boolean =>
  SIGNS.has(text.charAt(at)) ||
  ((text.startsWith("d/d", at) || text.startsWith("∂/∂", at)) &&
    !LATIN.test(text.charAt(at - 1))) ||
  (text.startsWith("lim", at) &&
    !LATIN.test(text.charAt(at - 1)) &&
    !LATIN.test(text.charAt(at + 3)));

/**
 * Tell whether an integral's differential starts at a place ({@link DIFFERENTIAL}).
 *
 * @param text The text.
 * @param at The place.
 * @returns Whether it does.
 */
const isDifferentialAt = (text: string, at: number): boolean => {
  DIFFERENTIAL.lastIndex = at;

  return DIFFERENTIAL.test(text);
};

/**
 * Give the word that ends a text before a place, white space between or none, in small letters.
 *
 * @param text The text.
 * @param at The place.
 * @returns The word, or "".
 */
const wordBefore = (text: string, at: number): string => {
  let end = at;
  while (end > 0 && SPACE.test(text.charAt(end - 1))) {
    end -= 1;
  }

  let start = end;
  while (start > 0 && LATIN.test(text.charAt(start - 1))) {
    start -= 1;
  }

  return text.slice(start, end).toLowerCase();
};

/**
 * Tell whether a text has a sign of a sum or a difference between two operands outside any group.
 *
 * @param text The text.
 * @returns Whether it does.
 */
const isAdditive = (text: string): boolean => {
  let depth = 0;
  let operand = false;
  for (const character of text) {
    if (OPENING.has(character)) {
      depth += 1;
    } else if (CLOSING.has(character)) {
      depth -= 1;
    } else if (depth === 0 && ADDITIVE.test(character) && operand) {
      return true;
    }

    if (!SPACE.test(character)) {
      operand = !ADDITIVE.test(character) || depth > 0;
    }
  }

  return false;
};

/**
 * Give the words of an operator's body: a quotient of two groups said "over" between them, a group
 * holding a sum or a difference said as "the quantity" ({@link quantityOf}: "(h³ − 1)/(h − 1)" "the
 * quantity H cubed minus one, over the quantity H minus one"), one group alone said as what it
 * holds, or a body with no sum or difference outside any group ({@link isAdditive}) as `read` says
 * it; none for any other body, or one `read` refuses.
 *
 * @param body The body.
 * @param reader What the body is read by.
 * @returns The words, or none.
 */
const bodyWordsOf = (body: string, reader: Reader): readonly string[] | undefined => {
  if (body === "") {
    return undefined;
  }

  const groups = groupsOf(body);
  const close = body.startsWith("(") ? groups.get(0)?.close : undefined;
  if (close !== undefined && close === body.length - 1) {
    return reader.said(body.slice(1, -1));
  }

  if (close !== undefined && body.charAt(close + 1) === "/" && body.charAt(close + 2) === "(") {
    const last = groups.get(close + 2)?.close;
    const [top, bottom] = [
      quantityOf(body.slice(1, close), reader),
      quantityOf(body.slice(close + 3, -1), reader),
    ];

    return last === body.length - 1 && top !== undefined && bottom !== undefined
      ? [...top, ",", "over", ...bottom]
      : undefined;
  }

  return isAdditive(body) ? undefined : reader.said(body);
};

/**
 * Give the words of a quotient's term in an operator's body: "the quantity" and its words where it
 * holds a sum or a difference outside any group ({@link isAdditive}), so where its reach ends is
 * heard; else its words.
 *
 * @param term The term, its parentheses left out.
 * @param reader What it is read by.
 * @returns The words, or none where it is refused.
 */
const quantityOf = (term: string, reader: Reader): readonly string[] | undefined => {
  const said = reader.said(term);

  return said === undefined || !isAdditive(term) ? said : ["the quantity", ...said];
};

/**
 * An operator's bounds, as written, and where they end.
 */
interface Bounds {
  readonly below: string | undefined;
  readonly above: string | undefined;
  readonly end: number;
}

/**
 * Give the bounds written right after an operator: in subscripts and superscripts
 * ({@link SCRIPTED}) or after "_" and "^" ({@link WRITTEN}), or none.
 *
 * @param text The text.
 * @param from Where the bounds would start.
 * @returns The bounds.
 */
const boundsAt = (text: string, from: number): Bounds => {
  WRITTEN.lastIndex = from;
  const written = WRITTEN.exec(text);
  if (written !== null) {
    const { groups } = written;

    return {
      above: groups.above ?? groups.raised ?? groups.top,
      below: groups.below ?? groups.braced ?? groups.bare,
      end: WRITTEN.lastIndex,
    };
  }

  SCRIPTED.lastIndex = from;
  const scripted = SCRIPTED.exec(text);
  const below = scripted?.groups.below;
  const above = scripted?.groups.above;

  return {
    above: above === undefined ? undefined : scriptText(above),
    below: below === undefined ? undefined : scriptText(below),
    end: SCRIPTED.lastIndex,
  };
};

/**
 * Give the place after any white space from a place.
 *
 * @param text The text.
 * @param from The place.
 * @returns The place after the white space.
 */
const pastSpace = (text: string, from: number): number => {
  let at = from;
  while (SPACE.test(text.charAt(at))) {
    at += 1;
  }

  return at;
};

/**
 * Give the words an operator's name opens with: none where the text says the name just before it
 * ("Find the sum ∑…" says "from …"), else "the" and the name.
 *
 * @param text The text.
 * @param start Where the operator starts.
 * @param name The operator's name.
 * @returns The words.
 */
const headOf = (text: string, start: number, name: string): readonly string[] =>
  wordBefore(text, start) === name ? [] : [`the ${name}`];

/**
 * Give a text's sums, integrals and limits ({@link BIG}), each read by its own grammar
 * ({@link sumOf}, {@link integralOf}, {@link limitOf}); none for one it refuses.
 *
 * @param text The text.
 * @param reader What inner texts are read by.
 * @returns The formulas.
 */
const operatorsOf = (text: string, reader: Reader): readonly Formula[] =>
  [...text.matchAll(BIG)].flatMap(({ index, 0: sign }): readonly Formula[] => {
    const formula =
      sign === "∫"
        ? integralOf(text, index, reader)
        : sign === "lim"
          ? limitOf(text, index, reader)
          : sumOf(text, index, reader);

    return formula === undefined ? [] : [formula];
  });

/**
 * Give a sum's formula: "the sum from" its index's first value "to" its last "of" its body, "the
 * sum over" its index alone "of" its body, or "the sum of" its body with no bounds.
 *
 * @param text The text.
 * @param start Where the sign is.
 * @param reader What inner texts are read by.
 * @returns The formula, or none where it is refused.
 */
const sumOf = (text: string, start: number, reader: Reader): Formula | undefined => {
  const bounds = boundsAt(text, start + 1);
  const from = pastSpace(text, bounds.end);
  const end = bodyEnd(text, from);
  const body = end === undefined ? undefined : bodyWordsOf(text.slice(from, end).trimEnd(), reader);
  if (end === undefined || body === undefined) {
    return undefined;
  }

  const index = bounds.below === undefined ? undefined : INDEX.exec(bounds.below)?.groups;
  const head = headOf(text, start, "sum");
  const close = start + text.slice(start, end).trimEnd().length;
  if (bounds.below === undefined) {
    return bounds.above === undefined
      ? formulaOf(text, start, close, [...head, "of", ...body])
      : undefined;
  }

  const letter = index === undefined ? undefined : reader.said(index.index);
  if (letter === undefined || index === undefined) {
    return undefined;
  }

  if (index.value === undefined) {
    return bounds.above === undefined
      ? formulaOf(text, start, close, [...head, "over", ...letter, "of", ...body])
      : undefined;
  }

  const [first, last] = [
    reader.said(index.value),
    bounds.above === undefined ? undefined : reader.said(bounds.above),
  ];

  return first === undefined || last === undefined
    ? undefined
    : formulaOf(text, start, close, [
        ...head,
        "from",
        ...letter,
        "equals",
        ...first,
        "to",
        ...last,
        "of",
        ...body,
      ]);
};

/**
 * Give an integral's formula: "the integral from" its lower bound "to" its upper "of" its body and
 * its differential ("∫₁³ 4x³ dx"), or "the integral of" with no bounds; refused with no
 * differential, or one bound alone.
 *
 * @param text The text.
 * @param start Where the sign is.
 * @param reader What inner texts are read by.
 * @returns The formula, or none where it is refused.
 */
const integralOf = (text: string, start: number, reader: Reader): Formula | undefined => {
  const bounds = boundsAt(text, start + 1);
  const from = pastSpace(text, bounds.end);
  let depth = 0;
  let at = from;
  for (; at < text.length && text.charAt(at) !== "\n"; at += 1) {
    const character = text.charAt(at);
    if (isOperatorAt(text, at)) {
      return undefined;
    }

    depth += OPENING.has(character) ? 1 : CLOSING.has(character) ? -1 : 0;
    const before = text.charAt(at - 1);
    if (
      depth === 0 &&
      at > from &&
      (SPACE.test(before) || CLOSING.has(before) || SCRIPT.test(before)) &&
      isDifferentialAt(text, at)
    ) {
      break;
    }
  }

  const source = text.slice(from, at).trim();
  const body = isDifferentialAt(text, at) ? reader.said(source) : undefined;
  const variable = reader.said(text.charAt(at + 1));
  if (body === undefined || variable === undefined || source === "") {
    return undefined;
  }

  const more = differentialsAfter(text, at + 2);
  const rest = [...body, ",", "D", ...variable, ...more.words];
  const { end } = more;
  const head = headOf(text, start, "integral");
  if (bounds.below === undefined && bounds.above === undefined) {
    return formulaOf(text, start, end, [...head, "of", ...rest]);
  }

  const [lower, upper] = [
    bounds.below === undefined ? undefined : reader.said(bounds.below),
    bounds.above === undefined ? undefined : reader.said(bounds.above),
  ];

  return lower === undefined || upper === undefined
    ? undefined
    : formulaOf(text, start, end, [...head, "from", ...lower, "to", ...upper, "of", ...rest]);
};

/**
 * Give the differentials after an integral's first, each set apart by a space ("∫₀¹ x dy dx" "…
 * of X, D Y, D X"): each "D" and its letter, after a pause; and where the last ends.
 *
 * @param text The text.
 * @param from Where the first differential ends.
 * @returns The words and the end.
 */
const differentialsAfter = (
  text: string,
  from: number,
): { readonly words: readonly string[]; readonly end: number } => {
  const words: string[] = [];
  let end = from;
  for (let at = end; SPACE.test(text.charAt(at));) {
    const next = pastSpace(text, at);
    if (!isDifferentialAt(text, next)) {
      break;
    }

    words.push(",", "D", text.charAt(next + 1).toUpperCase());
    end = next + 2;
    at = end;
  }

  return { end, words };
};

/**
 * Give a limit's formula: "the limit as" its letter "approaches" its value "of" its body ("lim
 * h→1 (h³ − 1)/(h − 1)").
 *
 * @param text The text.
 * @param start Where "lim" starts.
 * @param reader What inner texts are read by.
 * @returns The formula, or none where it is refused.
 */
const limitOf = (text: string, start: number, reader: Reader): Formula | undefined => {
  APPROACH.lastIndex = start + 3;
  const approach = APPROACH.exec(text)?.groups;
  const from = APPROACH.lastIndex;
  const end = approach === undefined ? undefined : bodyEnd(text, from);
  if (approach === undefined || end === undefined) {
    return undefined;
  }

  const source = text.slice(from, end).trimEnd();
  const [letter, value, body] = [
    reader.said(approach.letter),
    reader.said(approach.value),
    bodyWordsOf(source, reader),
  ];

  return letter === undefined || value === undefined || body === undefined
    ? undefined
    : formulaOf(text, start, from + source.length, [
        ...headOf(text, start, "limit"),
        "as",
        ...letter,
        "approaches",
        ...value,
        "of",
        ...body,
      ]);
};

/**
 * Give a matrix's words from its rows' cells, each cell one atom ({@link CELL}), a letter said as
 * its name and a number as `read` says it: "the column vector" and its cells where each row holds
 * one, else "the matrix with rows" and each row's cells, the last row after "and"; none where the
 * rows' lengths differ, there is one row, or a cell is no atom (empty, a list "1 2", a relation "u
 * = 1", a range "3:5", a percent, an amount, a group, a year's four digits "1875") or is refused.
 *
 * @param rows The rows' cells.
 * @param reader What a cell is read by.
 * @returns The words, or none.
 */
const matrixWords = (
  rows: readonly (readonly string[])[],
  reader: Reader,
): readonly string[] | undefined => {
  const width = rows[0]?.length ?? 0;
  if (rows.length < 2 || rows.some((row) => row.length !== width)) {
    return undefined;
  }

  const said = rows.map((row) =>
    row.map((cell) =>
      CELL_LETTER.test(cell)
        ? [cell.toUpperCase()]
        : CELL.test(cell) && !reader.year(cell)
          ? reader.said(cell)
          : undefined,
    ),
  );
  if (said.some((row) => row.some((cell) => cell === undefined))) {
    return undefined;
  }

  const listed = (cells: readonly (readonly string[] | undefined)[]): readonly string[] =>
    cells.flatMap((cell, at) => [...(at === 0 ? [] : [","]), ...(cell ?? [])]);
  if (width === 1) {
    return [VECTOR_HEAD, ...listed(said.map((row) => row[0]))];
  }

  return [
    MATRIX_HEAD,
    ...said.flatMap((row, at) => [
      ...(at === 0 ? [] : at === said.length - 1 ? ["and"] : [","]),
      ...listed(row),
    ]),
  ];
};

/**
 * Tell how a line break stands to a drawn matrix ({@link DRAWN}) or brace ({@link CASES}): it
 * "joins" a line that opens with a matrix's middle or bottom row, or a brace's middle or bottom
 * case, to the line before, whose matrix or brace it goes on; it "parts" a
 * line that opens with a matrix's top row from a line that ends with one's bottom row, matrices one
 * under another being a list (side by side they are a product); else it is neither.
 *
 * @param previous The line before the break.
 * @param line The line after it.
 * @returns How it stands, or nothing.
 */
export const drawnBreakOf = (previous: string, line: string): "joins" | "parts" | undefined => {
  if (DRAWN_GOES_ON.test(line)) {
    return "joins";
  }

  return DRAWN_ENDS.test(previous) && DRAWN_OPENS.test(line) ? "parts" : undefined;
};

/**
 * Give a text's matrices ({@link matrixFormulasOf}), those side by side, nothing but spaces between
 * them, one product said with "times" between each two ("the matrix with rows seven, three and six,
 * four, times the column vector six, nine"), opening with "of" after the word "product"; one named
 * just before by a noun its shape agrees with ({@link isNamedBefore}) says its rows or entries
 * alone ({@link unnamedOf}), and every other its full reading. A product stands only where nothing
 * written against it binds to its first cell or its last ({@link isMatrixEnd}): no letter, digit,
 * script or closing bracket right before it, and after it the line's end, a mark that ends a
 * clause, or a word of two letters or more after a pause ("…, is a column"); a power, a sign, a
 * relation, a number or a letter alone after it ("[8, 3; 5, 2]⁻¹", "[6; 9] + [2; 7]", "[6; 9] 7"),
 * or a number or a letter alone before it ("4 [6; 9]"), is read as no cue tells where the matrix
 * ends or begins, and refused ({@link isMatrixStart}).
 *
 * @param text The text.
 * @param groups Its bracketed groups ({@link groupsOf}).
 * @param reader What a cell is read by.
 * @returns The formulas.
 */
const matricesOf = (
  text: string,
  groups: ReadonlyMap<number, Group>,
  reader: Reader,
): readonly Formula[] => {
  const products: Formula[][] = [];
  for (const matrix of matrixFormulasOf(text, groups, reader).toSorted(
    (one, other) => one.start - other.start,
  )) {
    const product = products.at(-1);
    const last = product?.at(-1);
    if (
      product !== undefined &&
      last !== undefined &&
      last.end <= matrix.start &&
      SIDE_BY_SIDE.test(text.slice(last.end, matrix.start))
    ) {
      product.push(matrix);
    } else {
      products.push([matrix]);
    }
  }

  return products.flatMap((product): readonly Formula[] => {
    const [first] = product;
    const last = product.at(-1);
    const end = last === undefined ? undefined : isMatrixEnd(text, last.end);
    if (first === undefined || last === undefined || end === undefined) {
      return [];
    }

    if (!isMatrixStart(text, first.start)) {
      return [];
    }

    const before = wordBefore(text, first.start);
    const named = isNamedBefore(text, first);
    const head = product.length > 1 && before === "product";
    const pause = end === "word";

    return [
      formulaOf(text, first.start, last.end, [
        ...(head ? ["of"] : []),
        ...product.flatMap((matrix, at) => [
          ...(at === 0 ? [] : [",", "times"]),
          ...(at === 0 && named ? unnamedOf(matrix.parts) : matrix.parts),
        ]),
        ...(pause ? [","] : []),
      ]),
    ];
  });
};

/**
 * Tell whether the text names a matrix just before it, white space alone between, by a noun its
 * shape agrees with ({@link MATRIX_NOUNS}): "matrix" or "matrices" before rows, "vector",
 * "vectors", "column" or "column vector" before a column ("The matrix [8, 3; 5, 2]", "the vectors
 * [6; 9]"); never a noun its shape does not take ("The matrix [6; 9]", "the row vector [6; 9]"),
 * nor one before an earlier bracket or another clause ("The matrices [8, 3; 5, 2] and [6; 9]": only
 * the first is named), which keep their full reading.
 *
 * @param text The text.
 * @param matrix The matrix, its words its reading's opening first ({@link matrixWords}).
 * @returns Whether it does.
 */
const isNamedBefore = (text: string, matrix: Formula): boolean => {
  const noun = wordBefore(text, matrix.start);
  const head = MATRIX_NOUNS.get(noun);
  if (head === undefined || head !== matrix.parts[0]) {
    return false;
  }

  let at = matrix.start;
  while (at > 0 && SPACE.test(text.charAt(at - 1))) {
    at -= 1;
  }

  return head !== VECTOR_HEAD || wordBefore(text, at - noun.length) !== "row";
};

/**
 * Give a matrix's words after the text names it just before ({@link MATRIX_NOUNS}: "The matrix
 * [8, 3; 5, 2]", "the column vector [6; 9]"): its rows or its entries alone ("with rows eight,
 * three and five, two", "six, nine"), so its noun is said once.
 *
 * @param parts The matrix's words, its noun first ({@link matrixWords}).
 * @returns The words with no noun.
 */
const unnamedOf = (parts: readonly string[]): readonly string[] => {
  const [noun, ...rest] = parts;

  return noun === MATRIX_HEAD ? ["with rows", ...rest] : rest;
};

/**
 * Tell whether a matrix may start at a place: at the text's start, or after anything but a letter,
 * a digit, a script or a closing bracket written against it ({@link RAISABLE}), and, white space
 * between, anything but a digit, a script, a closing bracket or a letter alone, which would
 * multiply it with no sign ("4 [6; 9]"); a word of two letters or more may come before ("Let A
 * be …").
 *
 * @param text The text.
 * @param start Where the matrix starts.
 * @returns Whether it may.
 */
const isMatrixStart = (text: string, start: number): boolean => {
  if (RAISABLE.test(text.charAt(start - 1))) {
    return false;
  }

  let at = start;
  while (at > 0 && SPACE.test(text.charAt(at - 1))) {
    at -= 1;
  }

  const before = text.charAt(at - 1);

  return !RAISABLE.test(before) || (LETTER.test(before) && LETTER.test(text.charAt(at - 2)));
};

/**
 * Tell how a text goes on after a matrix ends ({@link matricesOf}): "end" at the line's end or a
 * mark that ends a clause, before white space or the text's end (a "," only before a word or a
 * matrix's bracket); "word" before a word of two letters or more; none before anything else.
 *
 * @param text The text.
 * @param end Where the matrix ends.
 * @returns How it goes on, or none.
 */
const isMatrixEnd = (text: string, end: number): "end" | "word" | undefined => {
  const next = pastSpace(text, end);
  const after = text.charAt(next + 1);
  const character = text.charAt(next);
  if (next === text.length || text.slice(end, next).includes("\n")) {
    return "end";
  }

  if (LETTER.test(character) && LETTER.test(after)) {
    return next > end ? "word" : undefined;
  }

  if (character === ",") {
    const word = pastSpace(text, next + 1);
    return (LETTER.test(text.charAt(word)) && LETTER.test(text.charAt(word + 1))) ||
      text.charAt(word) === "["
      ? "end"
      : undefined;
  }

  return CLAUSE_MARK.test(character) && (after === "" || SPACE.test(after)) ? "end" : undefined;
};

/**
 * Give a text's matrices each alone: in square brackets ({@link groupsOf}) closed by their own
 * kind, holding no group, rows set apart by ";" and cells by ","; and drawn on lines
 * ({@link DRAWN}), cells set apart by spaces; every cell one atom ({@link matrixWords}).
 *
 * @param text The text.
 * @param groups Its bracketed groups.
 * @param reader What a cell is read by.
 * @returns The formulas.
 */
const matrixFormulasOf = (
  text: string,
  groups: ReadonlyMap<number, Group>,
  reader: Reader,
): readonly Formula[] => {
  const drawn = [...text.matchAll(DRAWN)].flatMap(({ index, 0: whole }): readonly Formula[] => {
    const rows = [...whole.matchAll(DRAWN_ROW)].map(({ groups: cells }) =>
      (cells?.["cells"] ?? "").trim().split(SPACES),
    );
    const words = matrixWords(rows, reader);

    return words === undefined ? [] : [formulaOf(text, index, index + whole.length, words)];
  });
  const bracketed = [...groups].flatMap(([at, group]): readonly Formula[] => {
    if (text.charAt(at) !== "[" || group.close === undefined || !group.rows || group.nested) {
      return [];
    }

    const words = matrixWords(
      text
        .slice(at + 1, group.close)
        .split(";")
        .map((row) => row.split(",").map((cell) => cell.trim())),
      reader,
    );

    return words === undefined ? [] : [formulaOf(text, at, group.close + 1, words)];
  });

  return [...drawn, ...bracketed];
};

/**
 * Give a text's functions defined by cases drawn in a brace ({@link CASES}), each case a value and,
 * after its last "," outside any group, a condition holding a relation's sign, said with "when"
 * between them and the last case after "and" ("⎧3x, x < 1" over "⎩x − 4, x ≥ 1" "three X when X
 * is less than one, and X minus four when X is greater than or equal to one"); none where a case
 * holds no such condition or a value or a condition is refused.
 *
 * @param text The text.
 * @param reader What a value and a condition are read by.
 * @returns The formulas.
 */
const casesOf = (text: string, reader: Reader): readonly Formula[] =>
  [...text.matchAll(CASES)].flatMap(({ index, 0: whole }): readonly Formula[] => {
    const cases = [...whole.matchAll(CASE)].map(({ groups }) => {
      const parts = partsOf(groups?.["body"] ?? "", ",");
      const condition = (parts.at(-1) ?? "").trim();
      const value = parts.slice(0, -1).join(",").trim();

      return parts.length < 2 || value === "" || !RELATION.test(condition)
        ? undefined
        : { condition: reader.said(condition), value: reader.said(value) };
    });
    const said: (readonly string[])[] = [];
    for (const [at, each] of cases.entries()) {
      if (each?.value === undefined || each.condition === undefined) {
        return [];
      }

      said.push([
        ...(at === 0 ? [] : at === cases.length - 1 ? [",", "and"] : [","]),
        ...each.value,
        "when",
        ...each.condition,
      ]);
    }

    return [{ ...formulaOf(text, index, index + whole.length, said.flat()), operand: false }];
  });

/**
 * Give the character a text is refused at, at a place where a formula's notation stands but no
 * formula was found: a place the grammars refuse ({@link formulasOf}: a bracket opening rows no
 * matrix's shape says, {@link rowListsOf}; chemistry's); superscript digits before a capital with
 * nothing before them they raise (an isotope's mass number no chemical formula reads, or a note's
 * mark: "¹⁵N decays." "the ¹⁵NO₃"), never said as a power; or a letter alone a space after a power
 * of ten (a unit's symbol or a variable: "6 × 10² m", "10⁻³ s"), which no units grammar reads
 * after a power (as "kg" there is refused), never said as a letter's name.
 *
 * @param text The text.
 * @param at The place.
 * @param found What the text's grammars found in it.
 * @returns The character, or none.
 */
export const unreadFormulaAt = (text: string, at: number, found: Formulas): string | undefined => {
  const refused = found.refused.get(at);
  if (refused !== undefined) {
    return refused;
  }

  RAISED_CAPITAL.lastIndex = at;
  if (RAISED_CAPITAL.test(text) && !RAISABLE.test(text.charAt(at - 1))) {
    return text.charAt(at);
  }

  LETTER_AFTER_TEN.lastIndex = at;

  return LETTER_AFTER_TEN.test(text) ? text.charAt(at) : undefined;
};

/**
 * Give a text's parts between a separator outside any group.
 *
 * @param text The text.
 * @param separator The separator.
 * @returns The parts.
 */
const partsOf = (text: string, separator: string): readonly string[] => {
  const parts: string[] = [];
  let depth = 0;
  let from = 0;
  for (const [at, character] of text.split("").entries()) {
    if (OPENING.has(character)) {
      depth += 1;
    } else if (CLOSING.has(character)) {
      depth -= 1;
    } else if (depth === 0 && character === separator) {
      parts.push(text.slice(from, at));
      from = at + 1;
    }
  }

  return [...parts, text.slice(from)];
};

/**
 * Give a power's word after a product of letters: "squared", "cubed" or none.
 *
 * @param power The power's superscript, or "".
 * @returns The words.
 */
const powerWords = (power: string): readonly string[] =>
  power === "" ? [] : [power === "³" ? "cubed" : "squared"];

/**
 * Give a text's formulas of physics: products of small letters a vulgar fraction multiplies
 * ({@link MULTIPLIED}) that are no unit's abbreviation, vulgar fractions ({@link VULGAR}),
 * quotients of changes ({@link CHANGES}), letters with a vector's arrow ({@link ARROWED}) and the
 * ohm after a number ({@link OHMS}), "ohm" after the number one and "ohms" after any other
 * ({@link isOneBefore}). A run of small letters after a relation alone ("F = kx") is no product
 * any notation shows, a word as well as a product ("B = all"), and is left to `read`, which
 * refuses it.
 *
 * @param text The text.
 * @param reader What inner texts are read by.
 * @returns The formulas.
 */
const physicsOf = (text: string, reader: Reader): readonly Formula[] => [
  ...[...text.matchAll(MULTIPLIED)].flatMap(({ groups, index, 0: whole }): readonly Formula[] => {
    const run = groups?.["run"] ?? "";

    return reader.unit(run)
      ? []
      : [
          formulaOf(text, index, index + whole.length, [
            ...run.split("").map((letter) => letter.toUpperCase()),
            ...powerWords(groups?.["power"] ?? ""),
          ]),
        ];
  }),
  ...[...text.matchAll(VULGAR)].flatMap(({ index, 0: vulgar }): readonly Formula[] => {
    const said = reader.said(vulgar.normalize("NFKD").replace("⁄", "/"));

    return said === undefined ? [] : [formulaOf(text, index, index + vulgar.length, said)];
  }),
  ...[...text.matchAll(CHANGES)].map(({ groups, index, 0: whole }) =>
    formulaOf(text, index, index + whole.length, [
      "delta",
      (groups?.["top"] ?? "").toUpperCase(),
      "over",
      "delta",
      (groups?.["bottom"] ?? "").toUpperCase(),
    ]),
  ),
  ...[...text.matchAll(ARROWED)].map(({ groups, index, 0: whole }) => ({
    ...formulaOf(text, index, index + whole.length, [
      "vector",
      (groups?.["letter"] ?? "").toUpperCase(),
    ]),
    vector: true,
  })),
  ...[...text.matchAll(OHMS)].map(({ index, 0: whole }) =>
    formulaOf(text, index, index + whole.length, [isOneBefore(text, index) ? "ohm" : "ohms"]),
  ),
];

/**
 * Tell whether the number written before a unit's sign, a space between or none, is one: its
 * value, its digits, points and commas as written ({@link WRITTEN_NUMBER}), is "1" ("1 Ω" "one
 * ohm"; "21 Ω", "1.0 Ω" and "0.1 Ω" take the plural).
 *
 * @param text The text.
 * @param at The sign's place.
 * @returns Whether it is.
 */
const isOneBefore = (text: string, at: number): boolean => {
  const end = text.charAt(at - 1) === " " ? at - 1 : at;
  let start = end;
  while (start > 0 && WRITTEN_NUMBER.test(text.charAt(start - 1))) {
    start -= 1;
  }

  return text.slice(start, end) === "1";
};

/**
 * Give a text's derivatives: in Leibniz's notation ({@link LEIBNIZ}: "dv/dt" "D V over D T",
 * "d²u/dt²" "D squared U over D T squared", "∂g/∂s" "partial G over partial S"); an operator and
 * its body ({@link DERIVATIVE}: "d/dt (t³)" "the derivative with respect to T of T cubed", "∂/∂s
 * s²" "the partial derivative with respect to S of S squared"), its body read as a sum's is
 * ({@link
 * bodyEnd}, {@link bodyWordsOf}) and refused where a sum's is, or right after a word that
 * would name it twice ({@link NAMING_BEFORE}: "the derivative ∂/∂s"); and a small letter's prime
 * ({@link PRIMED}: "h′(t)" "H prime of T", "w″" "W double prime"), its argument one atom
 * ({@link CELL}) or the formula refused, where `read` reads no prime on a small letter.
 *
 * @param text The text.
 * @param reader What inner texts are read by.
 * @returns The formulas.
 */
const calculusOf = (text: string, reader: Reader): readonly Formula[] => [
  ...[...text.matchAll(LEIBNIZ)].map(({ groups, index, 0: whole }) => {
    const change = (groups?.["sign"] ?? "") === "d" ? "D" : "partial";
    const order = powerWords(groups?.["order"] ?? "");

    return formulaOf(text, index, index + whole.length, [
      change,
      ...order,
      (groups?.["top"] ?? "").toUpperCase(),
      "over",
      change,
      (groups?.["bottom"] ?? "").toUpperCase(),
      ...order,
    ]);
  }),
  ...[...text.matchAll(DERIVATIVE)].flatMap(({ groups, index, 0: whole }): readonly Formula[] => {
    const from = pastSpace(text, index + whole.length);
    const end = bodyEnd(text, from);
    const source = end === undefined ? "" : text.slice(from, end).trimEnd();
    const body = bodyWordsOf(source, reader);
    const name = (groups?.["sign"] ?? "") === "d" ? "the derivative" : "the partial derivative";

    return body === undefined || NAMING_BEFORE.has(wordBefore(text, index))
      ? []
      : [
          formulaOf(text, index, from + source.length, [
            name,
            "with respect to",
            (groups?.["letter"] ?? "").toUpperCase(),
            "of",
            ...body,
          ]),
        ];
  }),
  ...[...text.matchAll(PRIMED)].flatMap(({ groups, index, 0: whole }): readonly Formula[] => {
    const marks = (groups?.["marks"] ?? "") === "′" ? ["prime"] : ["double", "prime"];
    const argument = groups?.["argument"];
    if (argument === undefined) {
      return [
        formulaOf(text, index, index + whole.length, [
          (groups?.["letter"] ?? "").toUpperCase(),
          ...marks,
        ]),
      ];
    }

    const value = argument.trim();
    const said = CELL_LETTER.test(value)
      ? [value.toUpperCase()]
      : CELL.test(value)
        ? reader.said(value)
        : undefined;

    return said === undefined
      ? []
      : [
          formulaOf(text, index, index + whole.length, [
            (groups?.["letter"] ?? "").toUpperCase(),
            ...marks,
            "of",
            ...said,
          ]),
        ];
  }),
];

/**
 * Give a text's notation of statistics: a letter with a bar ({@link BARRED}: "q̄" "Q bar", a
 * sample's mean), where the letter and the bar compose to no one character, so it is no vowel with
 * its macron ("ū", refused written either way, precomposed or as "u" and the bar). A count of
 * combinations written with subscripts ("₇C₄") is refused, as a subscript before a capital is an
 * element's atomic number as well.
 *
 * @param text The text.
 * @returns The formulas.
 */
const statisticsOf = (text: string): readonly Formula[] =>
  [...text.matchAll(BARRED)].flatMap(({ groups, index, 0: whole }): readonly Formula[] => {
    const letter = groups?.["letter"] ?? "";

    return `${letter}\u0304`.normalize("NFC").length === 2
      ? [formulaOf(text, index, index + whole.length, [letter.toUpperCase(), "bar"])]
      : [];
  });
