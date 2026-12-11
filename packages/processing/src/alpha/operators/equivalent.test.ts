/**
 * `equivalent` (spec reading `response-domain`), arm by arm. Each verdict's oracle is the reading's
 * statement of its arm and the mathematics of the pair: two expressions are equal as real functions
 * of the same variables, or they are not. Regents Q21's cases are the content-cutover plan's (§2,
 * "Regents Q21"): the nine forms production refused on 2026-12-09 and the two it names, credited;
 * a wrong base, a wrong variable and a blank, not. AlgebraicEquivalence's own oracle table
 * (TimeBack's stated verdicts, `algebraic-equivalence.test.ts`) is read under the expression arm:
 * it holds wherever the two readings agree, and every pair where they differ is listed with the
 * arm's verdict and why, so the old table decides nothing the declared arm decides otherwise.
 */
import { drawn, explore } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { int } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter } from "effect";
import { equivalent, equivalentOperator } from "#processing/alpha/operators/equivalent.ts";
import { domainOf, equivalentDefinition } from "#processing/alpha/response-domain.ts";
import type { ResponseDomain } from "#processing/alpha/response-domain.ts";
import { algebraicallyEquivalent } from "#processing/alpha/operators/algebraic-equivalence.ts";
import { customOperatorOf } from "#processing/registry.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { compiledFrom } from "#processing/test/xml.ts";
import { nullOf, single, textValue } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";

/**
 * A domain from its spelling, which the test states.
 *
 * @param literal - The spelling.
 * @returns The domain.
 */
const arm = (literal: string): ResponseDomain => domainOf(literal) ?? assert.fail(literal);

/**
 * Assert an arm's verdict on each answer against one key.
 *
 * @param literal - The arm's spelling.
 * @param key - The key.
 * @param credited - The answers that are its equivalents.
 * @param refused - The answers that are not.
 */
const verdicts = (
  literal: string,
  key: string,
  credited: readonly string[],
  refused: readonly string[],
): void => {
  const domain = arm(literal);
  for (const answer of credited) {
    assert.isTrue(equivalent(domain, answer, key), `${literal}: ${answer} against ${key}`);
  }

  for (const answer of refused) {
    assert.isFalse(equivalent(domain, answer, key), `${literal}: ${answer} against ${key}`);
  }
};

/**
 * Regents Q21's key: the bacteria B after t hours, 100 doubling every 30 hours.
 */
const q21Key = "B=100\\left(2\\right)^{\\frac{t}{30}}";

/**
 * Regents Q21's arm: B or b, either side, the expression alone allowed (the item accepted the bare
 * expression among its 34 strings).
 */
const q21Arm = "equation B|b either optional e-variable";

describe("equivalent", () => {
  it("credits Regents Q21's nine refused forms and the two the plan names, and refuses a wrong base, a wrong variable and a blank", () => {
    verdicts(
      q21Arm,
      q21Key,
      [
        "B(t)=100(2)^(t/30)",
        "B\\left(t\\right)=100\\left(2\\right)^{\\frac{t}{30}}",
        "B(t)=100\\cdot2^{t/30}",
        "100(2)^{t/30}=B",
        "b(t)=100(2)^{t/30}",
        "B=100\\left(2^{\\frac{t}{30}}\\right)",
        "B=2^{t/30}\\cdot100",
        "B=100\\times2^{\\frac{t}{30}}",
        "100\\cdot 2^{t/30}",
        "100(2)^{t/30}=b",
        "B=100(2^{1/30})^t",
      ],
      ["B=100(3)^{t/30}", "B=100\\left(2\\right)^{\\frac{x}{30}}", ""],
    );
  });

  it("refuses Regents Q21's near misses: another rate, base, start, exponent, argument, letter or relation", () => {
    verdicts(
      q21Arm,
      q21Key,
      [],
      [
        "B(t)=100(2)^(t/20)",
        "B=200(2)^(t/30)",
        "B=100(2)^(30/t)",
        "B=100(2)^(t/30)+1",
        "B(x)=100(2)^(t/30)",
        "B(x)=100(2)^(x/30)",
        "C(t)=100(2)^(t/30)",
        "t(B)=100(2)^(t/30)",
        "B=100(2)^(t/30)k",
        "B=100(2)^(t/30)=B",
        "B(t)=100(2)^(t/30), t>0",
        "B<100(2)^(t/30)",
        "B(t)",
      ],
    );
  });

  it("holds an equation's sides and left side to its arm", () => {
    verdicts(
      "equation y as-keyed required e-variable",
      "y=2x-5",
      ["y=2x-5", "y(x)=2x-5", "y=-5+2x", "y=2(x-2.5)", "y=\\frac{4x-10}{2}"],
      ["2x-5=y", "2x-5", "Y=2x-5", "y=2x+5", "y(t)=2x-5", "f(x)=2x-5"],
    );
    verdicts("equation y either required e-variable", "y=2x-5", ["2x-5=y", "y=2x-5"], ["2x-5"]);
    verdicts("equation y as-keyed optional e-variable", "2x-5=y", ["2x-5=y", "2x-5"], ["y=2x-5"]);
  });

  it("credits an expression that is the key's function exactly, and no other", () => {
    verdicts(
      "expression e-variable",
      "(x+1)^2",
      ["x^2+2x+1", "\\left(x+1\\right)^{2}", "(1+x)(x+1)", "x\\cdot x+2x+1"],
      ["x^2+1", "(x+1)^3", "(y+1)^2", "x^2+2x+1=0", "", "\\frac{x}{0}"],
    );
    verdicts(
      "expression e-variable",
      "x+1",
      ["\\frac{x^2-1}{x-1}", "\\frac{2x+2}{2}"],
      ["\\frac{x^2+1}{x-1}"],
    );
    verdicts(
      "expression e-variable",
      "2\\sqrt{2}",
      ["\\sqrt{8}", "\\frac{4}{\\sqrt{2}}"],
      ["\\sqrt{6}", "2.8284"],
    );
    verdicts(
      "expression e-variable",
      "5+2\\sqrt{6}",
      ["\\left(\\sqrt{2}+\\sqrt{3}\\right)^{2}"],
      ["5+\\sqrt{6}"],
    );
    verdicts(
      "expression e-variable",
      "\\pi r^2",
      ["r^2\\pi", "\\frac{\\pi r^{3}}{r}"],
      ["3.14r^2", "\\pi r"],
    );
    verdicts(
      "expression e-variable",
      "2^{2x}",
      ["4^{x}", "\\left(2^{x}\\right)^{2}"],
      ["2^{x}", "4^{2x}"],
    );
    verdicts(
      "expression e-variable",
      "\\exp(2x)",
      ["\\left(\\exp(x)\\right)^{2}"],
      ["\\exp(x)", "2\\exp(x)"],
    );
  });

  it("holds an equation to its solution set: one point, none, or a ray, each by its canonical intervals", () => {
    verdicts(
      "solutions",
      "|x - 72| = 8",
      ["|72-x|=8", "8=|x-72|", "|2x-144|=16", "|x-72|-8=0", "|x-72|=|-8|", "|x-72|=|x-x-8|"],
      ["|x-72|=8.5", "x=64", "(x-64)(x-80)=0", "x=64 \\text{ or } x=80", "|y-72|=8", "|x-72|"],
    );
    verdicts(
      "solutions",
      "|x-72|=0",
      ["x=72", "|x-72|+|72-x|=0", "|x-72|-|72-x|+x=72"],
      ["x=73", "|x-72|=x-72"],
    );
    verdicts("solutions", "|x-72|=x-72", ["|72-x|=x-72", "|x-72|-x=-72"], ["x=72", "x-72=0"]);
    verdicts("solutions", "|x-72|=-8", ["|x|=-1", "x=x+1", "|x-72|-|72-x|=1"], ["x=72", "x=x"]);
    verdicts("solutions", "|x-72|=x+8", ["x=32"], ["x=-32"]);
  });

  it("decides a trigonometric function of a variable modulo sin² v + cos² v = 1, and nothing else of trigonometry", () => {
    verdicts(
      "expression e-variable",
      "P\\cos\\theta-Q\\sin\\phi",
      [
        "-Q\\sin\\phi+P\\cos\\theta",
        "P\\cos\\theta-Q\\tan\\phi\\cos\\phi",
        "P\\cos\\theta-Q\\sin\\phi\\left(\\sin^2\\theta+\\cos^2\\theta\\right)",
      ],
      ["P\\cos\\theta+Q\\sin\\phi", "P\\cos\\phi-Q\\sin\\theta", "P\\cos(2\\theta)-Q\\sin\\phi"],
    );
    verdicts(
      "expression e-variable",
      "1",
      ["\\sin^2\\theta+\\cos^2\\theta", "x-x+1"],
      ["\\sin\\theta"],
    );
    verdicts(
      "expression e-variable",
      "\\sin^2 x",
      ["1-\\cos^2 x", "\\tan x\\sin x\\cos x", "\\left(\\sin x\\right)^{2}"],
      ["\\sin(x^2)", "\\cos^2 x"],
    );
    verdicts(
      "expression e-variable",
      "\\sec^2 x",
      ["1+\\tan^2 x", "\\frac{1}{\\cos^2 x}"],
      ["\\tan^2 x"],
    );
    verdicts(
      "expression e-variable",
      "\\csc x",
      ["\\frac{1}{\\sin x}"],
      ["\\sin^{-1}x", "\\arcsin x"],
    );
    verdicts("expression e-variable", "x", [], ["\\frac{x}{\\sin^2 y+\\cos^2 y-1}"]);
  });

  it("reads e as the arm declares it, key and answer alike", () => {
    verdicts(
      "expression e-euler",
      "\\exp(rt)",
      ["e^{rt}", "e^{r t}", "\\exp\\left(rt\\right)", "e^{tr}", "\\left(e^{r}\\right)^{t}"],
      ["e^{2rt}", "E^{rt}", "2.718281828^{rt}", "e", "e^{2}", "e^{rt+1}", "q^{rt}"],
    );
    verdicts("expression e-variable", "\\exp(rt)", ["\\exp\\left(rt\\right)"], ["e^{rt}"]);
    verdicts("expression e-variable", "2e+1", ["1+2e", "e+e+1"], ["2\\exp(1)+1"]);
    verdicts("expression e-euler", "2e+1", [], ["2e+1"]);
    verdicts(
      "equation A either required e-euler",
      "A=P\\exp(rt)",
      ["A=Pe^{rt}", "Pe^{rt}=A", "A(P,r,t)=Pe^{r t}"],
      ["A=Pe^{r}", "A=e^{rt}"],
    );
  });

  it("credits nothing a polynomial vanishing at every sample point the old test drew would have passed", () => {
    const samples = [
      0.25, 0.5007, 0.7514, -0.2479, -0.4972, -0.7465, 0.1042, -0.8951, 2.0056, -2.9937, 5.007,
      -1.4923, -3.9916, 6.0091, -2.4902, 3.5105, -6.9888, 1.2619, -7.9874, 11.0133, -12.986, 9.5147,
      -6.4846, 17.0161, -2.2332,
    ];
    const vanishing = samples.map((point) => `\\left(x-${String(point)}\\right)`).join("");
    assert.isFalse(equivalent(arm("expression e-variable"), `x+${vanishing}`, "x"));
    assert.isTrue(equivalent(arm("expression e-variable"), `x+0${vanishing}`, "x"));
  });

  it.effect(
    "is never the equivalent of an expression outside the class, not even one written as its key",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "a logarithm, a trigonometric function of anything but a variable, an inverse one, an absolute value or root of a variable, π or a variable in an exponent, a constant power of Euler's number, a negative under a root, a numeral binary64 does not hold",
          members: [
            "\\log(x)",
            "\\ln(x)",
            "\\sin(2x)",
            "\\sin\\pi",
            "\\sin(x+y)",
            "\\arcsin(x)",
            "\\left|x\\right|",
            "x^{\\frac{1}{2}}",
            "\\sqrt{x}",
            "2^{\\pi x}",
            "x^{y}",
            "\\exp(1)",
            "\\sqrt{-4}",
            "123456789012345678",
          ],
          oracle: "exact-math.ts's class: what it cannot decide exactly it refuses",
          suite: "processing/alpha/equivalent-outside-class",
        },
        (outside) => {
          assert.isFalse(equivalent(arm("expression e-variable"), outside, outside), outside);
        },
      ),
  );

  it("holds an answer to its key's cost: a power past it is refused at once, one within it read exactly", () => {
    const expression = arm("expression e-variable");
    assert.isFalse(equivalent(expression, "(x+1)^{1000000}", "x"));
    assert.isFalse(equivalent(expression, "2^{1000000000}", "1"));
    assert.isFalse(equivalent(expression, "1000000000!", "1"));
    assert.isTrue(equivalent(expression, "(x+1)^{2}-x^{2}", "2x+1"));
    assert.isTrue(equivalent(expression, "2^{10}", "1024"));
    assert.isTrue(equivalent(expression, "5!", "120"));
  });

  it("holds a number to its value, its tolerance and its form", () => {
    verdicts(
      "number any 0",
      "\\frac{1}{2}",
      ["0.5", "1/2", "\\frac{2}{4}", "50\\%"],
      ["0.6", "x/2"],
    );
    verdicts("number decimal 0", "0.5", ["0.5", "0.50", ".5"], ["1/2", "\\frac{1}{2}"]);
    verdicts("number integer 0", "12", ["12", "12.0"], ["\\frac{24}{2}", "12.5", "11"]);
    verdicts("number fraction 0", "3/4", ["3/4", "\\frac{3}{4}", "\\frac{6}{8}"], ["0.75", "1/4"]);
    verdicts("number mixed-number 0", "3\\frac{1}{2}", ["3\\frac{1}{2}", "3 1/2"], ["3.5", "7/2"]);
    verdicts("number decimal 0.01", "3.14", ["3.14", "3.141", "3.15"], ["3.16", "3.12"]);
    verdicts("number any 0", "\\frac{1}{3}", ["\\frac{2}{6}"], ["0.333333333333333", "\\sqrt{2}"]);
    verdicts("number any 0", "0.3", ["0.1+0.2"], ["0.30000000000000004"]);
  });

  it("holds a tuple to its brackets, its count and each member in order", () => {
    verdicts(
      "tuple",
      "(3,-2)",
      ["(3,-2)", "(3, -2)", "\\left(3,-2\\right)", "(\\frac{6}{2},-2)"],
      ["(-2,3)", "[3,-2]", "(3,-2,0)", "(3)", ""],
    );
  });

  it("holds an interval to its two brackets and its two ends, infinities by sign", () => {
    verdicts(
      "interval",
      "[1,5)",
      ["[1,5)", "[1, 5)", "[\\frac{2}{2},5)"],
      ["(1,5)", "[1,5]", "[1,6)"],
    );
    verdicts("interval", "(-\\infty,3]", ["(-\\infty, 3]"], ["(\\infty,3]", "(-\\infty,3)"]);
  });

  it("reads an interval's end as any expression, its white space the reader's: 1 1/2 is 3/2", () => {
    verdicts("interval", "[3/2, 3]", ["[1 1/2, 3]", "[1 1/2,3]"], ["[11/2, 3]"]);
    verdicts("interval", "[11/2, 6]", ["[5 1/2, 6]"], ["[1 1/2, 6]"]);
  });

  it("separates an interval's ends at its one comma that is no thousands comma", () => {
    verdicts("interval", "[0, 1000]", ["[0, 1,000]", "[0,1 000]"], ["[0, 1,001]"]);
    verdicts("interval", "[1000, 2000]", ["[1,000,2,000]", "[1,000, 2,000]"], []);
    verdicts("interval", "[1, 500]", ["[1,500]"], []);
  });

  it("holds a quantity to its unit and its value", () => {
    verdicts("quantity 0", "5 cm", ["5 cm", "5cm", "5\\text{ cm}"], ["5 m", "5", "6 cm"]);
  });

  it("holds exact text to its case where the arm compares it", () => {
    verdicts("exact-text case-sensitive", "Paris", ["Paris", "  Paris "], ["paris", "Pariss"]);
    verdicts("exact-text case-insensitive", "Paris", ["paris", "PARIS"], ["Pari"]);
  });

  it("reads a text nested past ten thousand brackets, in memory, never the call stack", () => {
    const nested = (open: string, close: string): string =>
      `${open.repeat(20_000)}x${close.repeat(20_000)}`;
    assert.isTrue(equivalent(arm("expression e-variable"), nested("(", ")"), "x"));
    assert.isTrue(equivalent(arm("expression e-variable"), nested("{", "}"), "x"));
    assert.isTrue(equivalent(arm("expression e-variable"), nested("\\left(", "\\right)"), "x"));
    assert.isFalse(equivalent(arm("expression e-variable"), nested("|", "|"), "x"));
  });

  it("is found by its definition, and gives NULL for a NULL response, a blank entry", () => {
    assert.strictEqual(
      customOperatorOf({ class: "equivalent", definition: equivalentDefinition }),
      equivalentOperator,
    );
    const bound =
      equivalentOperator.bind([undefined, undefined, textValue("string", q21Arm)]) ??
      assert.fail("binds");
    const blank = nullOf({ base: "string", cardinality: "single" });
    const applied = (answer: Value): Value => bound.evaluate([answer, textValue("string", q21Key)]);
    assert.deepStrictEqual(
      applied(textValue("string", "100(2)^{t/30}=b")),
      single("boolean", true),
    );
    assert.deepStrictEqual(applied(blank), nullOf({ base: "boolean", cardinality: "single" }));
  });

  it("refuses an item whose domain literal spells no domain", () => {
    const item = `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i" title="i" adaptive="false" time-dependent="false"><qti-response-declaration identifier="R" cardinality="single" base-type="string"><qti-correct-response><qti-value>2x</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body><p><qti-text-entry-interaction response-identifier="R"/></p></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-custom-operator class="equivalent" definition="${equivalentDefinition}"><qti-variable identifier="R"/><qti-correct identifier="R"/><qti-base-value base-type="string">math-equivalence</qti-base-value></qti-custom-operator><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing></qti-assessment-item>`;
    const compiled = compiledFrom(item);
    assert.isFalse(compiled.ok);
  });
});

/**
 * The atoms a random polynomial over trigonometric atoms draws from, each as TeX writes it.
 */
const trigAtoms = ["P", "Q", "\\sin\\theta", "\\cos\\theta", "\\sin\\phi", "\\cos\\phi"] as const;

/**
 * A monomial over the atoms: each atom's exponent, in {@link trigAtoms}' order.
 */
type TrigMonomial = readonly number[];

/**
 * A polynomial over the atoms: each monomial by its exponents' key, with its integer coefficient.
 */
type TrigPolynomial = ReadonlyMap<
  string,
  { readonly coefficient: bigint; readonly powers: TrigMonomial }
>;

/**
 * A factor drawn from a source: one to three terms, each a non-zero coefficient and exponents 0 to 2.
 *
 * @param source - The source.
 * @returns The factor's terms.
 */
const trigFactor: Gen<readonly (readonly [number, TrigMonomial])[]> = (source) =>
  Array.from({ length: int(1, 3)(source) }, () => {
    const coefficient = int(1, 4)(source) * (int(0, 1)(source) === 0 ? 1 : -1);

    return [coefficient, trigAtoms.map(() => int(0, 2)(source))] as const;
  });

/**
 * A term as TeX writes it: its coefficient in brackets, then each atom to its power.
 *
 * @param coefficient - The coefficient.
 * @param powers - The exponents.
 * @returns Its text.
 */
const trigTermTex = (coefficient: bigint | number, powers: TrigMonomial): string =>
  [
    `(${String(coefficient)})`,
    ...powers.flatMap((power, at) => {
      const atom = trigAtoms[at] ?? "";
      if (power === 0) {
        return [];
      }

      return [
        atom.startsWith("\\")
          ? `${atom.slice(0, 4)}^{${String(power)}}${atom.slice(4)}`
          : `${atom}^{${String(power)}}`,
      ];
    }),
  ].join("\\cdot ");

/**
 * The expansion of a product of factors, the oracle's: every choice of one term from each factor,
 * coefficients multiplied and exponents added, like monomials collected.
 *
 * @param factors - The factors.
 * @returns The expansion.
 */
const expanded = (
  factors: readonly (readonly (readonly [number, TrigMonomial])[])[],
): TrigPolynomial => {
  let product: TrigPolynomial = new Map([
    ["", { coefficient: 1n, powers: trigAtoms.map(() => 0) }],
  ]);
  for (const factor of factors) {
    const next = new Map<string, { readonly coefficient: bigint; readonly powers: TrigMonomial }>();
    for (const { coefficient, powers } of product.values()) {
      for (const [c, p] of factor) {
        const sum = powers.map((power, at) => power + (p[at] ?? 0));
        const key = sum.join(",");
        const total = (next.get(key)?.coefficient ?? 0n) + coefficient * BigInt(c);
        if (total === 0n) {
          next.delete(key);
        } else {
          next.set(key, { coefficient: total, powers: sum });
        }
      }
    }

    product = next;
  }

  return product;
};

describe("equivalent over trigonometric atoms", () => {
  it.effect(
    "credits a product of sums against its expansion, and against it with sin² θ + cos² θ for a 1, and refuses it moved by a monomial",
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            caseHang: Duration.seconds(30),
            coverage: noCoverage,
            draw: drawn((source) =>
              Array.from({ length: int(1, 3)(source) }, () => trigFactor(source)),
            ),
            floor: 250,
            kept: [],
            literal: (row) => Formatter.format(row),
            oracle: {
              kind: "second-implementation",
              name: "the expansion of a product of sums, and sin² θ + cos² θ = 1",
            },
            shrink: completeShrink,
            steerEvery: 16,
            suite: "processing/alpha/equivalent-trig-expansion",
          },
          (factors) =>
            Effect.sync(() => {
              const expression = arm("expression e-variable");
              const product = factors
                .map(
                  (factor) =>
                    `\\left(${factor.map(([c, p]) => trigTermTex(c, p)).join("+")}\\right)`,
                )
                .join("\\cdot ");
              const terms = [...expanded(factors).values()];
              const expansion = terms
                .map(({ coefficient, powers }) => trigTermTex(coefficient, powers))
                .join("+");
              if (terms.length === 0) {
                return;
              }

              assert.isTrue(
                equivalent(expression, expansion, product),
                `${expansion} against ${product}`,
              );
              const [first, ...rest] = terms;
              if (first !== undefined && expansion.includes("\\theta")) {
                const pythagorean = [
                  `${trigTermTex(first.coefficient, first.powers)}\\cdot\\left(\\sin^{2}\\theta+\\cos^{2}\\theta\\right)`,
                  ...rest.map(({ coefficient, powers }) => trigTermTex(coefficient, powers)),
                ].join("+");
                assert.isTrue(
                  equivalent(expression, pythagorean, product),
                  `${pythagorean} against ${product}`,
                );
              }

              const moved = `${expansion}+${trigTermTex(1, first?.powers ?? [])}`;
              assert.isFalse(equivalent(expression, moved, product), `${moved} against ${product}`);
            }),
        ),
      ),
  );
});

/**
 * AlgebraicEquivalence's table (TimeBack's QTI service's stated verdicts, beyond-qti-2 0f3d7b96),
 * each pair with that service's verdict.
 */
const algebraicTable: readonly [
  readonly [string, string, boolean],
  ...(readonly [string, string, boolean])[],
] = [
  ["3(m+7)", "3*(m+7)", true],
  ["3(m+7)", "3m+21", true],
  ["(x+1)^2", "x^2+2x+1", true],
  ["1+2", "2+1", true],
  ["2x+1", "1+2x", true],
  ["2*3", "6", true],
  ["1+2", "3", true],
  ["1/2", "0.5", true],
  ["  2x + 1 ", "1+2x", true],
  ["a+b", "b+a", true],
  ["2(a+b)", "2a+2b", true],
  ["3(m+7)", "3m+7", false],
  ["2x", "2x+1", false],
  ["1+2", "4", false],
  ["x+1", "y+1", false],
  ["", "", false],
  ["x", "", false],
  ["not math", "also not", false],
  ["3(m+7", "3m+21", false],
  [`${"1+".repeat(1000)}1`, "2", false],
  ["import(x)", "x", false],
  ["config({})", "0", false],
  ["100000!", "1", false],
  ["factorial(5)", "120", false],
  ["5!", "120", false],
  ["x mod 2", "x mod 2", false],
  ["x % 2", "x % 2", false],
  ["-x + 2x", "x", true],
  ["x^2", "x*x", true],
  ["6/2", "3", true],
  [Array.from({ length: 200 }, () => "9").join("*"), "1", false],
  [`${"(".repeat(200)}1${")".repeat(200)}`, "1", false],
  [`${"x+".repeat(127)}x`, "128*x", false],
  [`${"x%(".repeat(22)}x${")".repeat(22)}`, "x", false],
  [`${"(".repeat(25)}x${"+1%)".repeat(25)}`, "x", false],
  ["floor(x)", "floor(x)", false],
  ["floor(x+0.5)", "round(x)", false],
  ["mod(x,2)", "mod(x,2)", false],
  ["abs(x)", "x", false],
  ["sqrt(x^2)", "abs(x)", true],
  ["x*x", "x^2", true],
  ["asin(x)", "asin(x)", true],
  ["asin(x/2)", "asin(x/2)", true],
  ["acos(x)", "acos(x)", true],
  ["acos(x/2)", "acos(x/2)", true],
  ["asin(0.5)", "asin(1/2)", true],
  ["acos(x) + asin(x)", "asin(x) + acos(x)", true],
  ["2*e", "e+e", true],
  ["e", "exp(1)", false],
  ["i+1", "1+i", true],
  ["i*i", "-1", false],
  ["2*i", "i+i", true],
  ["E", "exp(1)", false],
  ["ln(x)", "log(x)", true],
  ["ln(2)", "0.693", false],
  ["log(x)", "log(x)", true],
  ["log(exp(x))", "x", true],
  ["log10(x)", "log10(x)", true],
  ["log10(100)", "2", true],
  ["1/2x", "x/2", true],
  ["50%", "0.5", true],
  ["x + 10%", "1.1x", true],
  ["2.40 * 10^-9", "2.4e-9", true],
  ["(6*x + 7*y + 8*z)8", "48x + 56y + 64z", true],
  ["−4×(x÷2)", "-2·x", true],
  ["0x^2+5y+6", "5y+6", true],
  ["4/8 in", "1/2 in", true],
  ["7E454", "8", false],
  ["x/0", "1", false],
  ["sqrt(-4)^0", "1", false],
  ["true", "true", false],
  ["constructor + 1", "1 + constructor", true],
];

/**
 * Every pair of the table where the expression arm's verdict is not the service's, keyed by the
 * pair's first side and its second: the arm's verdict and why it is the arm's.
 */
const listedDifferences: readonly [
  readonly [string, { readonly verdict: boolean; readonly why: string }],
  ...(readonly [string, { readonly verdict: boolean; readonly why: string }])[],
] = [
  ["5!\u0000120", { verdict: true, why: "5! is 120: a constant's factorial is in the class" }],
  [
    "x mod 2\u0000x mod 2",
    { verdict: true, why: "an answer written as its key is its key: G reads mod as m·o·d" },
  ],
  [
    "x % 2\u0000x % 2",
    { verdict: true, why: "an answer written as its key is its key: G reads % as a hundredth" },
  ],
  [
    `${"(".repeat(200)}1${")".repeat(200)}\u00001`,
    { verdict: true, why: "200 brackets around 1 are 1: no node count bounds the arm" },
  ],
  [
    `${"x+".repeat(127)}x\u0000128*x`,
    { verdict: true, why: "128 x's are 128x: no length bounds the arm" },
  ],
  [
    "floor(x)\u0000floor(x)",
    { verdict: true, why: "an answer written as its key is its key: G reads floor as letters" },
  ],
  [
    "sqrt(x^2)\u0000abs(x)",
    {
      verdict: false,
      why: "typed as words these are letters' products of other variables, and the entry's \\sqrt{x^2} and \\left|x\\right| are outside the class",
    },
  ],
  ["ln(x)\u0000log(x)", { verdict: false, why: "a logarithm is outside the class" }],
  ["log(x)\u0000log(x)", { verdict: false, why: "a logarithm is outside the class" }],
  ["log(exp(x))\u0000x", { verdict: false, why: "a logarithm is outside the class" }],
  ["log10(x)\u0000log10(x)", { verdict: false, why: "a logarithm is outside the class" }],
  [
    "log10(100)\u00002",
    { verdict: false, why: "G reads log10(100) as log(10·100): a logarithm, outside the class" },
  ],
  [
    "x + 10%\u00001.1x",
    { verdict: false, why: "10% is a hundredth of ten, 0.1, so x + 10% is x + 0.1" },
  ],
  [
    "2.40 * 10^-9\u00002.4e-9",
    {
      verdict: false,
      why: "e is a variable, so 2.4e-9 is 2.4e − 9; the entry writes 2.4\\times10^{-9}, which the arm credits",
    },
  ],
  [
    "true\u0000true",
    { verdict: true, why: "an answer written as its key is its key: G reads true as letters" },
  ],
];

/**
 * The listed differences, by their pair's key.
 */
const differences: ReadonlyMap<string, { readonly verdict: boolean; readonly why: string }> =
  new Map(listedDifferences);

describe("equivalent against AlgebraicEquivalence's oracle table", () => {
  it.effect(
    "gives the service's verdict on every pair but the listed ones, either way round, and the listed verdict there",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "every pair of AlgebraicEquivalence's table",
          members: algebraicTable,
          oracle:
            "TimeBack's service's stated verdicts, but where reading response-domain's expression arm decides otherwise",
          suite: "processing/alpha/equivalent-against-algebraic",
        },
        ([a, b, stated]) => {
          assert.strictEqual(algebraicallyEquivalent(a, b), stated, `the table itself: ${a}, ${b}`);
          const verdict = differences.get(`${a}\u0000${b}`)?.verdict ?? stated;
          const expression = arm("expression e-variable");
          assert.strictEqual(equivalent(expression, a, b), verdict, `${a} against ${b}`);
          assert.strictEqual(equivalent(expression, b, a), verdict, `${b} against ${a}`);
        },
      ),
  );

  it.effect("lists only pairs of the table, each a verdict the service did not give", (ctx) =>
    everyMember(
      ctx,
      {
        box: "every listed difference",
        members: listedDifferences,
        oracle: "AlgebraicEquivalence's table",
        suite: "processing/alpha/equivalent-differences",
      },
      ([pair, { verdict }]) => {
        const row = algebraicTable.find(([a, b]) => `${a}\u0000${b}` === pair);
        assert.isDefined(row, pair);
        assert.notStrictEqual(verdict, row[2], pair);
      },
    ),
  );

  it("credits the math entry's own spelling of a pair it decides otherwise", () => {
    assert.isTrue(
      equivalent(arm("expression e-variable"), "2.40\\times10^{-9}", "2.4\\times10^{-9}"),
    );
  });
});
