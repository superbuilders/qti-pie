/**
 * The spoken structure of a formula's powers, roots and scripts, as its assistive name says them
 * (`formulaText` in `#plate/content/text.ts`, its words from `#plate/content/script-names.ts`),
 * held to ClearSpeak's default wording (MathCAT's `ClearSpeak_Rules.yaml` and shared
 * `default.yaml`) by a reader of the words written here, which knows nothing of the table that
 * wrote them and reads each name back to its structure.
 *
 * - FN6, every schema of the box said and read back: each of `msup`, `msub`, `msubsup`, `msqrt`,
 *   `mroot`, `munder`, `mover` and `munderover`, over a base that is a letter, a number or a sum,
 *   and an exponent or an index that is a whole number (0, 1, 2, 3, 4, 5, 10, 21, 100), a negative
 *   one, a letter or a fraction, is said in words that read back to exactly one structure, its own:
 *   "x squared", "7 to the fourth power", "x to the n-th power", "x raised to the one half power",
 *   "x sub 4", "the square root of x", "the cube root of 7", "the n-th root of x", "the quantity a +
 *   b with 2 below", "the square root of a + b end root", "the quantity a + b sub 4 end sub
 *   squared".
 * - FN7, words tell apart what the page draws apart: each of RED's pairs, (x+1)² and x+1², √(x+1)+2
 *   and √(x+1+2), x_(i+1) and x_i+1, and their kin for a cube root, an exponent that is a sum, an
 *   underscript and a power of a power, and RED's two `mmultiscripts` pairs (x with 1 below and 2
 *
 *   - 3 above against that x then + 3, and carbon's prescripts likewise), is said in two different
 *     words, each read back to its own structure alone.
 * - FN8, the forms one structure is written in and the scripts beside a base: an exponent `mn` of
 *   "-3" is "to the negative three power" as the `mrow` of a minus and 3 is; an exponent that is a
 *   power is "raised to the exponent … end exponent"; carbon-14's `mmultiscripts` is "C pre sub 6
 *   and pre super 14", an empty script unsaid ("x sub 1", and x with 1 + 2 below and none above "x
 *   sub 1 + 2 end sub", apart from x with 1 below then + 2), a base of more than one token said
 *   "the quantity" first ("the quantity x + 1 pre sub 6 and pre super 14"), two postscript pairs
 *   "with 2 postscripts …"; and x to the 0 is exactly "x to the zero power", since the reader also
 *   takes "zeroth" for 0, which ClearSpeak never says.
 * - FN9, a large operator with limits: ∑ from i = 1 to n before i is "the sum from i = 1 to n of i",
 *   ∫ from 0 to 1 before x "the integral from 0 to 1 of x", ∏ over i before x "the product over i
 *   of x", ⋃ with limits and no term after it "the union from i = 1 to n".
 *
 * The reader is a grammar of the words, every reading of a name gathered, so a name two
 * structures share reads back as two and fails.
 *
 * Kills: 2 said "to the second power" fails FN6 at `msup` of 2, and an index of 3 said "third" at
 * `mroot` of 3; a root's "of" dropped fails it at `msqrt`; "sub" dropped at `msub`; a
 * hyphen-minus `mo` not read as a minus at `msup` of -2; "and" dropped at `munderover`; the
 * scripts read as bare tokens at `msup`; "the quantity" dropped fails FN7 at (x+1)²; "end root"
 * dropped at √(x+1)+2; "end sub" dropped at x_(i+1); a quantity's subscript left unended before a
 * power fails FN6 at `msubsup` of a + b, whose name then reads back as (a + b₄) to a power too; an
 * `mn` of "-3" read as its digits fails FN8, as do "raised to the exponent" said "raised to the …
 * power" and `mmultiscripts` read as bare tokens; a large operator read as an under- and
 * overscript ("∑ with i = 1 below and n above") fails FN9, as does its "of" dropped; an
 * `mmultiscripts` subscript left unended, or its base said without "the quantity", fails FN8
 * (COLD's r4 and r5 on 078b14e7).
 *
 * @module
 */
import { regex } from "arkregex";
import { assert, describe, it } from "@effect/vitest";
import { dictionary, word as wordOf } from "@bjornpagen/testing/dictionary";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect } from "effect";
import type { MathChild } from "#plate/content/mathml.ts";
import { formulaText } from "#plate/content/text.ts";
import { boxHolds } from "#plate/test/box.ts";

/**
 * A MathML element of the given children.
 *
 * @param local Its local name.
 * @param children Its children.
 * @returns The element.
 */
const el = (local: string, children: readonly MathChild<never>[]): MathChild<never> => ({
  attributes: [],
  children,
  kind: "element",
  local,
});

/**
 * A token element of a text.
 *
 * @param local Its local name.
 * @param text Its text.
 * @returns The element.
 */
const token = (local: string, text: string): MathChild<never> =>
  el(local, [{ kind: "text", text }]);

/**
 * The schemata of the box.
 */
const schemata = dictionary([
  "msup",
  "msub",
  "msubsup",
  "msqrt",
  "mroot",
  "munder",
  "mover",
  "munderover",
]);

/**
 * The bases of the box: a letter, a number and a sum, which is no token.
 */
const bases = dictionary(["x", "7", "a+b"]);

/**
 * The orders of the box: whole numbers, a negative one, a letter and a fraction.
 */
const orders = dictionary(["0", "1", "2", "3", "4", "5", "10", "21", "100", "-2", "n", "1/2"]);

/**
 * Write a base.
 *
 * @param base The base.
 * @returns Its MathML.
 */
const baseOf = (base: string): MathChild<never> => {
  if (base === "x") {
    return token("mi", "x");
  }

  return base === "7"
    ? token("mn", "7")
    : el("mrow", [token("mi", "a"), token("mo", "+"), token("mi", "b")]);
};

/**
 * Write an order.
 *
 * @param order The order.
 * @returns Its MathML.
 */
const orderOf = (order: string): MathChild<never> => {
  if (order === "n") {
    return token("mi", "n");
  }

  if (order === "1/2") {
    return el("mfrac", [token("mn", "1"), token("mn", "2")]);
  }

  return order.startsWith("-")
    ? el("mrow", [token("mo", "-"), token("mn", order.slice(1))])
    : token("mn", order);
};

/**
 * One case of the box: a schema, its base and its order (an exponent, a subscript, an index or a
 * script).
 */
type Case = readonly [schema: string, base: string, order: string];

/**
 * Every case of the box.
 *
 * @param source The draws.
 * @returns The case.
 */
const cases: Gen<Case> = (source) => [
  element(schemata)(source),
  element(bases)(source),
  element(orders)(source),
];

/**
 * The cases of {@link cases}: eight schemata by three bases by twelve orders.
 */
const CASES = 8 * 3 * 12;

/**
 * Write a case's formula: the schema over its base and order, a subscript `msubsup`'s 4 and an
 * underscript `munderover`'s 4 beside the order.
 *
 * @param c The case.
 * @returns The `math` element.
 */
const formulaOf = ([schema, base, order]: Case) => {
  const b = baseOf(base);
  const o = orderOf(order);
  const children = ((): readonly MathChild<never>[] => {
    switch (schema) {
      case "msqrt": {
        return [b];
      }
      case "mroot": {
        return [b, o];
      }
      case "msubsup":
      case "munderover": {
        return [b, token("mn", "4"), o];
      }
      default: {
        return [b, o];
      }
    }
  })();

  return { attributes: [], children: [el(schema, children)] };
};

/**
 * The cardinals below twenty, by value.
 */
const small: readonly string[] = [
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
];

/**
 * The tens, by value.
 */
const decades: ReadonlyMap<string, number> = new Map([
  ["twenty", 20],
  ["thirty", 30],
  ["forty", 40],
  ["fifty", 50],
  ["sixty", 60],
  ["seventy", 70],
  ["eighty", 80],
  ["ninety", 90],
]);

/**
 * The ordinals English does not make by adding `th` to the cardinal, by the cardinal.
 */
const irregular: ReadonlyMap<string, string> = new Map([
  ["first", "one"],
  ["second", "two"],
  ["third", "three"],
  ["fifth", "five"],
  ["eighth", "eight"],
  ["ninth", "nine"],
  ["twelfth", "twelve"],
]);

/**
 * Read one cardinal word below a hundred.
 *
 * @param word The word.
 * @returns Its value, undefined for a word that is none.
 */
const belowHundred = (word: string): number | undefined => {
  const at = small.indexOf(word);

  if (at !== -1) {
    return at;
  }

  const [ten = "", unit] = word.split("-");
  const tens = decades.get(ten);

  if (tens === undefined) {
    return undefined;
  }

  return unit === undefined ? tens : tens + small.indexOf(unit);
};

/**
 * Read an ordinal's words: "fourth", "twenty-first", "one hundredth", "tenth".
 *
 * @param words The words.
 * @returns Its value, undefined for words that are none.
 */
const ordinal = (words: readonly string[]): number | undefined => {
  const last = words.at(-1) ?? "";
  const hyphen = last.lastIndexOf("-");
  const head = last.slice(0, hyphen + 1);
  const tail = last.slice(hyphen + 1);
  const base =
    irregular.get(tail) ??
    (tail.endsWith("ieth") ? `${tail.slice(0, -4)}y` : undefined) ??
    (tail.endsWith("th") ? tail.slice(0, -2) : undefined);

  if (base === undefined) {
    return undefined;
  }

  if (base === "hundred" && words.length === 2 && words[0] === "one") {
    return 100;
  }

  return words.length === 1 ? belowHundred(`${head}${base}`) : undefined;
};

/**
 * Read a common fraction's name: "one half", "three fourths".
 *
 * @param numerator Its first word.
 * @param denominator Its second word.
 * @returns The fraction, "3/4", undefined for words that are none.
 */
const fractionRead = (numerator: string, denominator: string): string | undefined => {
  const n = belowHundred(numerator);
  const d = ["half", "halves"].includes(denominator)
    ? 2
    : ordinal([denominator.endsWith("s") ? denominator.slice(0, -1) : denominator]);

  return n === undefined || d === undefined || n === 0 ? undefined : `${String(n)}/${String(d)}`;
};

/**
 * A word the formulas of these tests write as one token: a single letter or a whole number's
 * digits, signed.
 */
const tokenWord = regex("^(?:[A-Za-z]|[-−]?[0-9]+)$", "u");

/**
 * The operators the formulas of these tests join terms with.
 */
const operators: ReadonlySet<string> = new Set(["+", "-", "−", "="]);

/**
 * One reading of words from a position: what they read as, and the position after them.
 */
type Reading = readonly [read: string, next: number];

/**
 * A structure of more than one token or fraction: a row or a schema.
 */
const nested = regex("[[(]", "u");

/**
 * An order a single letter names: "n-th".
 */
const letterOrder = regex("^[A-Za-z]-th$", "u");

/**
 * Tell whether a structure is one token or one fraction, said alone.
 *
 * @param structure The structure.
 * @returns Whether it is.
 */
const alone = (structure: string): boolean => !nested.test(structure);

/**
 * Read a formula's words back to every structure they can be the words of, by the grammar of the
 * words ClearSpeak gives: a row of terms joined by operators; a term a token or a fraction's name
 * with at most one script after it, "the quantity" and a row with one script after it, or a root;
 * a script a power ("squared", "to the fourth power", "raised to the … power", "raised to the
 * exponent … end exponent"), "sub" and a subscript (and a power), or "with … below", "with …
 * above", "with … below and … above"; a subscript or a radicand one token, or a row then "end sub"
 * or "end root". It knows nothing of the table that wrote the words. Words that say one formula
 * read back to exactly one structure.
 *
 * @param said The words.
 * @returns Every structure the words read as in full.
 */
const parse = (said: string): readonly string[] => {
  const words = said.split(" ");
  const after = (at: number, expected: readonly string[]): number | undefined =>
    expected.every((word, k) => words[at + k] === word) ? at + expected.length : undefined;
  const ordinals = (at: number): readonly Reading[] =>
    [1, 2].flatMap((length) => {
      const n = ordinal(words.slice(at, at + length));

      return n === undefined || n === 0 || n === 2 || n === 3 || at + length > words.length
        ? []
        : [[String(n), at + length] as const];
    });
  const atom = (at: number): readonly Reading[] => {
    const word = words[at] ?? "";
    const fraction = fractionRead(word, words[at + 1] ?? "");

    return [
      ...(tokenWord.test(word) ? [[word, at + 1] as const] : []),
      ...(fraction === undefined ? [] : [[fraction, at + 2] as const]),
    ];
  };
  /**
   * Read an order said between "to the" (or "the") and "power" (or "root"): "zero", "negative
   * two", "n-th", or an ordinal other than second and third.
   */
  const order = (at: number): readonly Reading[] => {
    const word = words[at] ?? "";
    const negative = words[at] === "negative" ? belowHundred(words[at + 1] ?? "") : undefined;

    return [
      ...(word === "zero" ? [["0", at + 1] as const] : []),
      ...(negative === undefined ? [] : [[`-${String(negative)}`, at + 2] as const]),
      ...(letterOrder.test(word) ? [[word.slice(0, 1), at + 1] as const] : []),
      ...ordinals(at),
    ];
  };
  /**
   * The grammar's terms, over the reader of a row they nest.
   */
  const termWith = (row: (at: number) => readonly Reading[]) => {
    const ended = (at: number, end: readonly string[]): readonly Reading[] => [
      ...atom(at),
      ...row(at).flatMap(([read, next]) => {
        const past = after(next, end);

        return alone(read) || past === undefined ? [] : [[read, past] as const];
      }),
    ];
    /**
     * Read one pair of an `mmultiscripts`'s scripts, both said: "sub … and super …", or "pre sub …
     * and pre super …", each script one token or a row then its end, as "sub/super".
     */
    const scriptPair = (at: number, prefix: readonly string[]): readonly Reading[] => {
      const sub = after(at, [...prefix, "sub"]);

      return sub === undefined
        ? []
        : ended(sub, ["end", "sub"]).flatMap(([s, next]) => {
            const sup = after(next, ["and", ...prefix, "super"]);

            return sup === undefined
              ? []
              : ended(sup, ["end", "super"]).map(([p, past]) => [`${s}/${p}`, past] as const);
          });
    };
    const power = (at: number): readonly Reading[] => {
      const to = after(at, ["to", "the"]);
      const raised = after(at, ["raised", "to", "the"]);
      const exponent = after(at, ["raised", "to", "the", "exponent"]);

      return [
        ...(words[at] === "squared" ? [["2", at + 1] as const] : []),
        ...(words[at] === "cubed" ? [["3", at + 1] as const] : []),
        ...(to === undefined
          ? []
          : order(to).flatMap(([read, next]) =>
              words[next] === "power" ? [[read, next + 1] as const] : [],
            )),
        ...(raised === undefined
          ? []
          : row(raised).flatMap(([read, next]) =>
              words[next] === "power" ? [[read, next + 1] as const] : [],
            )),
        ...(exponent === undefined
          ? []
          : row(exponent).flatMap(([read, next]) => {
              const past = after(next, ["end", "exponent"]);

              return past === undefined ? [] : [[read, past] as const];
            })),
      ];
    };
    type Script = readonly [(base: string) => string, number];
    const script = (at: number, quantity: boolean): readonly Script[] => {
      const sub = after(at, ["sub"]);
      const withAt = after(at, ["with"]);
      const bounded = (from: number): readonly Reading[] =>
        row(from).flatMap(([read, next]) => {
          const past = after(next, ["end", "sub"]);

          return past === undefined ? [] : [[read, past] as const];
        });

      return [
        ...power(at).map(([o, next]): Script => [(b) => `sup(${b},${o})`, next]),
        ...(sub === undefined
          ? []
          : [
              ...ended(sub, ["end", "sub"]).map(([s, next]): Script => [
                (b) => `sub(${b},${s})`,
                next,
              ]),
              ...(quantity ? bounded(sub) : ended(sub, ["end", "sub"])).flatMap(([s, next]) =>
                power(next).map(([o, past]): Script => [(b) => `subsup(${b},${s},${o})`, past]),
              ),
            ]),
        ...scriptPair(at, []).flatMap(([post, next]): readonly Script[] => [
          [(b) => `multi(${b};;${post})`, next],
        ]),
        ...scriptPair(at, ["pre"]).flatMap(([pre, next]): readonly Script[] => [
          [(b) => `multi(${b};${pre};)`, next],
          ...(words[next] === "and" ? scriptPair(next + 1, []) : []).map(([post, past]): Script => [
            (b) => `multi(${b};${pre};${post})`,
            past,
          ]),
        ]),
        ...(withAt === undefined
          ? []
          : row(withAt).flatMap(([u, next]): readonly Script[] => [
              ...(words[next] === "above"
                ? [[(b: string) => `over(${b},${u})`, next + 1] as const]
                : []),
              ...(words[next] === "below"
                ? [[(b: string) => `under(${b},${u})`, next + 1] as const]
                : []),
              ...(words[next] === "below" && words[next + 1] === "and"
                ? row(next + 2).flatMap(([v, past]): readonly Script[] =>
                    words[past] === "above" ? [[(b) => `underover(${b},${u},${v})`, past + 1]] : [],
                  )
                : []),
            ])),
      ];
    };
    const root = (at: number): readonly Reading[] => {
      const the = after(at, ["the"]);

      if (the === undefined) {
        return [];
      }

      const indices: readonly Reading[] = [
        ...(words[the] === "square" ? [["", the + 1] as const] : []),
        ...(words[the] === "cube" ? [["3", the + 1] as const] : []),
        ...order(the),
        ...row(the),
      ];

      return indices.flatMap(([index, next]) => {
        const of = after(next, ["root", "of"]);

        return of === undefined
          ? []
          : ended(of, ["end", "root"]).map(
              ([radicand, past]) =>
                [index === "" ? `sqrt(${radicand})` : `root(${radicand},${index})`, past] as const,
            );
      });
    };
    const term = (at: number): readonly Reading[] => {
      const quantity = after(at, ["the", "quantity"]);

      return [
        ...atom(at).flatMap(([read, next]) => [
          [read, next] as const,
          ...script(next, false).map(([apply, past]) => [apply(read), past] as const),
        ]),
        ...(quantity === undefined
          ? []
          : row(quantity).flatMap(([read, next]) =>
              alone(read)
                ? []
                : script(next, true).map(([apply, past]) => [apply(read), past] as const),
            )),
        ...root(at),
      ];
    };

    return term;
  };
  /**
   * Read a row of terms joined by operators, an operator before the first allowed.
   */
  const row = (at: number): readonly Reading[] => {
    const term = termWith(row);
    const terms = (from: number, items: readonly string[]): readonly Reading[] =>
      term(from).flatMap(([read, next]) => {
        const joined = [...items, read];
        const op = words[next] ?? "";

        return [
          [joined.length === 1 ? read : `[${joined.join(" ")}]`, next] as const,
          ...(operators.has(op) ? terms(next + 1, [...joined, op]) : []),
        ];
      });
    const op = words[at] ?? "";

    return [...terms(at, []), ...(operators.has(op) ? terms(at + 1, [op]) : [])];
  };

  return row(0).flatMap(([read, next]) => (next === words.length ? [read] : []));
};

/**
 * Give one side of an `mmultiscripts`'s scripts as {@link parse} writes it: its one pair
 * "sub/super", empty for any other number of scripts.
 *
 * @param side The side's scripts' structures.
 * @returns The pair.
 */
const pairStructure = (side: readonly string[]): string =>
  side.length === 2 ? `${side[0] ?? ""}/${side[1] ?? ""}` : "";

/**
 * Give a formula's structure as {@link parse} writes it: a token its text, a common fraction "3/4",
 * a row of more than one child "[x + 1]", `sup(b,o)`, `sub(b,s)`, `subsup(b,s,o)`, `sqrt(r)` (and
 * an `mroot` of index 2), `root(r,i)`, `under(b,u)`, `over(b,v)`, `underover(b,u,v)`; an order (an
 * exponent or an index) a whole number, a negative one, a letter, or its structure.
 *
 * @param node The node.
 * @returns The structure.
 */
const structureOf = (node: MathChild<never>): string => {
  if (node.kind !== "element") {
    return node.kind === "text" ? node.text.trim() : "";
  }

  const children = node.children.filter((each) => each.kind === "element");
  const [first, second, third] = children.map(structureOf);
  const orderAt = (at: number): string => {
    const operand = children[at];
    const said = structureOf(operand ?? token("mtext", ""));

    if (operand?.kind === "element" && operand.local === "mrow") {
      const [sign, magnitude, ...rest] = operand.children.filter((each) => each.kind === "element");

      if (sign !== undefined && magnitude !== undefined && rest.length === 0) {
        return `${structureOf(sign) === "−" ? "-" : structureOf(sign)}${structureOf(magnitude)}`;
      }
    }

    return said.replace("−", "-");
  };

  const [a = "", b = "", c = ""] = [first, second, third];
  /**
   * Each schema's structure, by its local name.
   */
  const structures = {
    mfrac: () => `${a}/${b}`,
    mmultiscripts: () => {
      const split = children.findIndex((each) => each.local === "mprescripts");
      const said = children.map(structureOf);
      const post = split === -1 ? said.slice(1) : said.slice(1, split);
      const pre = split === -1 ? [] : said.slice(split + 1);

      return `multi(${a};${pairStructure(pre)};${pairStructure(post)})`;
    },
    mover: () => `over(${a},${b})`,
    mroot: () => (orderAt(1) === "2" ? `sqrt(${a})` : `root(${a},${orderAt(1)})`),
    mrow: () => (children.length === 1 ? a : `[${children.map(structureOf).join(" ")}]`),
    msqrt: () => `sqrt(${structureOf(el("mrow", children))})`,
    msub: () => `sub(${a},${b})`,
    msubsup: () => `subsup(${a},${b},${orderAt(2)})`,
    msup: () => `sup(${a},${orderAt(1)})`,
    munder: () => `under(${a},${b})`,
    munderover: () => `underover(${a},${b},${c})`,
  } satisfies Readonly<Record<string, () => string>>;

  return (
    Object.entries(structures).find(([name]) => name === node.local)?.[1]() ??
    node.children.map(structureOf).join("")
  );
};

/**
 * Give a `math` element's structure, a row of its children.
 *
 * @param formula The `math` element.
 * @param formula.children Its children.
 * @returns The structure.
 */
const formulaStructure = (formula: { readonly children: readonly MathChild<never>[] }): string =>
  structureOf(el("mrow", formula.children));

/**
 * A `math` element of the given children.
 *
 * @param children Its children.
 * @returns The element.
 */
const mathOf = (...children: readonly MathChild<never>[]) => ({ attributes: [], children });

/**
 * Pairs of formulas drawn differently whose words a reading that bounds no power, subscript or
 * root would make the same (RED's probe of R3): a sum squared and a sum of a square, a root of a
 * sum then a term and a root of the longer sum, a subscript that is a sum and a subscripted term
 * in a sum, and their kin for a cube root, an exponent that is a sum, an underscript, and a power
 * of a power.
 */
const pairs = wordOf(
  dictionary([
    "(x+1)^2 | x+1^2",
    "sqrt(x+1)+2 | sqrt(x+1+2)",
    "x_(i+1) | x_i+1",
    "cbrt(x+1)+2 | cbrt(x+1+2)",
    "x^(2+1) | x^2+1",
    "under(a+b,c) | a+under(b,c)",
    "x^(2^3) | (x^2)^3",
    "x_1^(2+3) | x_1^2+3",
    "_6^(14+1)C | _6^14C+1",
  ]),
);

/**
 * The cases of {@link pairs}.
 */
const PAIRS = 9;

/**
 * Write each formula of a pair.
 *
 * @param pair The pair.
 * @returns Its two `math` elements.
 */
const pairOf = (pair: string) => {
  const x = token("mi", "x");
  const one = token("mn", "1");
  const two = token("mn", "2");
  const plus = token("mo", "+");
  const sum = (...children: readonly MathChild<never>[]) => el("mrow", children);
  const math = mathOf;
  const written: ReadonlyMap<
    string,
    readonly [ReturnType<typeof mathOf>, ReturnType<typeof mathOf>]
  > = new Map([
    [
      "(x+1)^2 | x+1^2",
      [math(el("msup", [sum(x, plus, one), two])), math(x, plus, el("msup", [one, two]))],
    ],
    [
      "sqrt(x+1)+2 | sqrt(x+1+2)",
      [math(el("msqrt", [x, plus, one]), plus, two), math(el("msqrt", [x, plus, one, plus, two]))],
    ],
    [
      "x_(i+1) | x_i+1",
      [
        math(el("msub", [x, sum(token("mi", "i"), plus, one)])),
        math(el("msub", [x, token("mi", "i")]), plus, one),
      ],
    ],
    [
      "cbrt(x+1)+2 | cbrt(x+1+2)",
      [
        math(el("mroot", [sum(x, plus, one), token("mn", "3")]), plus, two),
        math(el("mroot", [sum(x, plus, one, plus, two), token("mn", "3")])),
      ],
    ],
    [
      "x^(2+1) | x^2+1",
      [math(el("msup", [x, sum(two, plus, one)])), math(el("msup", [x, two]), plus, one)],
    ],
    [
      "under(a+b,c) | a+under(b,c)",
      [
        math(el("munder", [sum(token("mi", "a"), plus, token("mi", "b")), token("mi", "c")])),
        math(token("mi", "a"), plus, el("munder", [token("mi", "b"), token("mi", "c")])),
      ],
    ],
    [
      "x_1^(2+3) | x_1^2+3",
      [
        math(el("mmultiscripts", [x, one, sum(two, plus, token("mn", "3"))])),
        math(el("mmultiscripts", [x, one, two]), plus, token("mn", "3")),
      ],
    ],
    [
      "_6^(14+1)C | _6^14C+1",
      [
        math(
          el("mmultiscripts", [
            token("mi", "C"),
            el("mprescripts", []),
            token("mn", "6"),
            sum(token("mn", "14"), plus, one),
          ]),
        ),
        math(
          el("mmultiscripts", [
            token("mi", "C"),
            el("mprescripts", []),
            token("mn", "6"),
            token("mn", "14"),
          ]),
          plus,
          one,
        ),
      ],
    ],
    [
      "x^(2^3) | (x^2)^3",
      [
        math(el("msup", [x, el("msup", [two, token("mn", "3")])])),
        math(el("msup", [el("msup", [x, two]), token("mn", "3")])),
      ],
    ],
  ]);

  return written.get(pair) ?? [math(), math()];
};

describe("the spoken structure of powers, roots and scripts", () => {
  it.effect(`FN6: every schema of the box said and read back: ${String(CASES)}`, (ctx) =>
    Effect.andThen(
      boxHolds(cases, CASES),
      searched(
        ctx,
        exhaust(
          {
            box: "msup, msub, msubsup, msqrt, mroot, munder, mover and munderover over a letter, a number and a sum, by twelve exponents, indices and scripts",
            caseHang: Duration.seconds(30),
            coverage: noCoverage,
            generator: cases,
            literal: (c) => c.join(" "),
            oracle: {
              kind: "specification",
              name: "ClearSpeak's default wording (MathCAT ClearSpeak_Rules.yaml: squared, cubed, to the n-th power, raised to the … power; the square root of, the cube root of, the n-th root of, end root) and MathCAT's shared defaults (x sub 1, end sub; with … below, with … above; the quantity), read back by a parser of the words to exactly one structure",
            },
            suite: "plate/content/script-names",
          },
          (c) =>
            Effect.sync(() => {
              const formula = formulaOf(c);
              const said = formulaText(formula);

              assert.deepStrictEqual(parse(said), [formulaStructure(formula)], said);
            }),
        ),
      ),
    ),
  );

  it.effect(
    `FN7: each pair of formulas drawn differently is said differently, each read back to its own structure alone: ${String(PAIRS)}`,
    (ctx) =>
      Effect.andThen(
        boxHolds(pairs, PAIRS),
        searched(
          ctx,
          exhaust(
            {
              box: "RED's pairs: (x+1)² and x+1², √(x+1)+2 and √(x+1+2), x_(i+1) and x_i+1, and their kin for a cube root, an exponent that is a sum, an underscript and a power of a power",
              caseHang: Duration.seconds(30),
              coverage: noCoverage,
              generator: pairs,
              literal: (pair) => pair,
              oracle: {
                kind: "specification",
                name: 'ClearSpeak bounds a base of more than one token by "the quantity" (MathCAT default.yaml), a radicand by "end root" (ClearSpeak_Rules.yaml\'s RootEnd), a subscript by "end sub" (general.yaml) and an exponent holding a power by "raised to the exponent … end exponent", so no two of these formulas share words',
              },
              suite: "plate/content/script-names-pairs",
            },
            (pair) =>
              Effect.sync(() => {
                const [left, right] = pairOf(pair);
                const leftSaid = formulaText(left);
                const rightSaid = formulaText(right);

                assert.notStrictEqual(leftSaid, rightSaid, pair);
                assert.deepStrictEqual(parse(leftSaid), [formulaStructure(left)], leftSaid);
                assert.deepStrictEqual(parse(rightSaid), [formulaStructure(right)], rightSaid);
              }),
          ),
        ),
      ),
  );

  it("FN8: a negative exponent in one mn is said as the mrow form is, an exponent holding a power raised to the exponent, and pre- and postscripts by ClearSpeak's words", () => {
    const math = mathOf;

    assert.strictEqual(
      formulaText(math(el("msup", [token("mi", "x"), token("mn", "0")]))),
      "x to the zero power",
    );
    assert.strictEqual(
      formulaText(math(el("msup", [token("mi", "x"), token("mn", "-3")]))),
      "x to the negative three power",
    );
    assert.strictEqual(
      formulaText(math(el("msup", [token("mi", "x"), token("mn", "−3")]))),
      formulaText(
        math(el("msup", [token("mi", "x"), el("mrow", [token("mo", "-"), token("mn", "3")])])),
      ),
    );
    assert.strictEqual(
      formulaText(
        math(el("msup", [token("mi", "x"), el("msup", [token("mn", "2"), token("mn", "3")])])),
      ),
      "x raised to the exponent 2 cubed end exponent",
    );
    assert.strictEqual(
      formulaText(
        math(
          el("mmultiscripts", [
            token("mi", "C"),
            el("mprescripts", []),
            token("mn", "6"),
            token("mn", "14"),
          ]),
        ),
      ),
      "C pre sub 6 and pre super 14",
    );
    assert.strictEqual(
      formulaText(math(el("mmultiscripts", [token("mi", "x"), token("mn", "1"), el("none", [])]))),
      "x sub 1",
    );
    assert.strictEqual(
      formulaText(
        math(
          el("mmultiscripts", [
            token("mi", "x"),
            el("mrow", [token("mn", "1"), token("mo", "+"), token("mn", "2")]),
            el("none", []),
          ]),
        ),
      ),
      "x sub 1 + 2 end sub",
    );
    assert.strictEqual(
      formulaText(
        math(
          el("mmultiscripts", [token("mi", "x"), token("mn", "1"), el("none", [])]),
          token("mo", "+"),
          token("mn", "2"),
        ),
      ),
      "x sub 1 + 2",
    );
    assert.strictEqual(
      formulaText(
        math(
          el("mmultiscripts", [
            el("mrow", [token("mi", "x"), token("mo", "+"), token("mn", "1")]),
            el("mprescripts", []),
            token("mn", "6"),
            token("mn", "14"),
          ]),
        ),
      ),
      "the quantity x + 1 pre sub 6 and pre super 14",
    );
    assert.strictEqual(
      formulaText(
        math(
          el("mmultiscripts", [
            token("mi", "x"),
            token("mi", "a"),
            token("mi", "b"),
            token("mi", "c"),
            token("mi", "d"),
          ]),
        ),
      ),
      "x with 2 postscripts sub a and super b sub c and super d",
    );
  });

  it("FN8: a pair of two empty scripts says nothing and counts as no pair: x with none none before it and two postscript pairs is said as x with the two postscript pairs alone", () => {
    /**
     * An empty script is unsaid (FN8), so a pair of two is no script beside the base at all: its
     * words are the words of the same `mmultiscripts` without it.
     */
    const postscripts = [
      token("mi", "a"),
      token("mi", "b"),
      token("mi", "c"),
      token("mi", "d"),
    ] as const;

    assert.strictEqual(
      formulaText(
        mathOf(
          el("mmultiscripts", [
            token("mi", "x"),
            ...postscripts,
            el("mprescripts", []),
            el("none", []),
            el("none", []),
          ]),
        ),
      ),
      formulaText(mathOf(el("mmultiscripts", [token("mi", "x"), ...postscripts]))),
    );
  });

  it('FN9: a large operator with limits says its name, its limits and "of" before its term, by ClearSpeak\'s large-operator words', () => {
    const i = token("mi", "i");
    const lower = el("mrow", [i, token("mo", "="), token("mn", "1")]);
    const n = token("mi", "n");

    assert.strictEqual(
      formulaText(mathOf(el("munderover", [token("mo", "\u2211"), lower, n]), i)),
      "the sum from i = 1 to n of i",
    );
    assert.strictEqual(
      formulaText(
        mathOf(
          el("msubsup", [token("mo", "\u222B"), token("mn", "0"), token("mn", "1")]),
          token("mi", "x"),
        ),
      ),
      "the integral from 0 to 1 of x",
    );
    assert.strictEqual(
      formulaText(mathOf(el("munder", [token("mo", "\u220F"), i]), token("mi", "x"))),
      "the product over i of x",
    );
    assert.strictEqual(
      formulaText(mathOf(el("munderover", [token("mo", "\u22C3"), lower, n]))),
      "the union from i = 1 to n",
    );
    assert.strictEqual(
      formulaText(
        mathOf(
          el("munderover", [token("mo", "\u2211"), lower, n]),
          token("mo", "="),
          token("mi", "S"),
        ),
      ),
      "the sum from i = 1 to n = S",
    );
    assert.strictEqual(
      formulaText(mathOf(el("munderover", [token("mo", "\u2211"), lower, n]), el("mspace", []))),
      "the sum from i = 1 to n",
    );
    assert.strictEqual(
      formulaText(
        mathOf(
          el("munderover", [token("mo", "\u2211"), lower, n]),
          token("mo", "("),
          i,
          token("mo", ")"),
        ),
      ),
      "the sum from i = 1 to n of ( i )",
    );
  });

  it("FN8: an exponent or an index that is an mrow of one child is read as that child: x to the mrow of n is x to the n-th power, and to the mrow of -3 to the negative three power", () => {
    const x = token("mi", "x");

    assert.strictEqual(
      formulaText(mathOf(el("msup", [x, el("mrow", [token("mi", "n")])]))),
      formulaText(mathOf(el("msup", [x, token("mi", "n")]))),
    );
    assert.strictEqual(
      formulaText(mathOf(el("msup", [x, el("mrow", [token("mn", "-3")])]))),
      "x to the negative three power",
    );
  });
});
