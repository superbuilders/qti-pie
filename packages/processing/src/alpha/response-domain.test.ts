/**
 * A response domain's one spelling (spec reading `response-domain`): every domain of a space that
 * crosses every arm's parameters spells one literal that reads back to it, and no other spelling
 * reads at all. Oracle: the reading's grammar, each token's closed vocabulary and a tolerance's
 * ECMAScript `String` spelling.
 */
import { assert, describe, it } from "@effect/vitest";
import {
  domainLiteral,
  domainOf,
  equationLefts,
  equationSides,
  letterEs,
  numberForms,
  textCases,
} from "#processing/alpha/response-domain.ts";
import type { ResponseDomain } from "#processing/alpha/response-domain.ts";
import { everyMember } from "#processing/test/exhausted.ts";

/**
 * Tolerances whose spellings differ in kind: zero, a decimal, an integer, and both exponent signs.
 */
const tolerances: readonly number[] = [0, 0.01, 0.5, 2, 1e-7, 1e21];

/**
 * Dependent spellings: one letter, a letter in both cases, two letters.
 */
const dependents: readonly (readonly [string, ...string[]])[] = [
  ["y"],
  ["B", "b"],
  ["x", "y"],
  ["e"],
];

/**
 * Every domain the space crosses.
 */
const domains: readonly [ResponseDomain, ...ResponseDomain[]] = [
  { kind: "expression", letterE: "e-euler" },
  { kind: "expression", letterE: "e-variable" },
  ...numberForms.flatMap((form) =>
    tolerances.map((tolerance): ResponseDomain => ({ form, kind: "number", tolerance })),
  ),
  ...dependents.flatMap((dependent) =>
    equationSides.flatMap((sides) =>
      equationLefts.flatMap((left) =>
        letterEs.flatMap((letterE): ResponseDomain[] =>
          letterE === "e-euler" && dependent.includes("e")
            ? []
            : [{ dependent, kind: "equation", left, letterE, sides }],
        ),
      ),
    ),
  ),
  { kind: "solutions" },
  { kind: "tuple" },
  { kind: "interval" },
  ...tolerances.map((tolerance): ResponseDomain => ({ kind: "quantity", tolerance })),
  ...textCases.map((letterCase): ResponseDomain => ({ kind: "exact-text", letterCase })),
];

describe("a response domain's spelling", () => {
  it.effect("reads back every domain from the one literal it spells", (ctx) =>
    everyMember(
      ctx,
      {
        box: "every arm crossed with its parameters' vocabularies and six tolerances",
        members: domains,
        oracle: "reading response-domain's grammar",
        suite: "processing/alpha/response-domain-spelling",
      },
      (domain) => {
        assert.deepStrictEqual(domainOf(domainLiteral(domain)), domain, domainLiteral(domain));
      },
    ),
  );

  it("spells Regents Q21's arm as the reading writes it", () => {
    assert.strictEqual(
      domainLiteral({
        dependent: ["B", "b"],
        kind: "equation",
        left: "optional",
        letterE: "e-variable",
        sides: "either",
      }),
      "equation B|b either optional e-variable",
    );
  });

  it.effect("reads no other spelling", (ctx) =>
    everyMember(
      ctx,
      {
        box: "spellings off the grammar: a token missing, extra, outside its vocabulary, or not its value's one spelling",
        members: [
          "",
          "number",
          "number any",
          "number any 0.10",
          "number any 00",
          "number any -1",
          "number any Infinity",
          "number any 1E-7",
          "number whole 0",
          "number any 0 0",
          "number  any 0",
          " expression",
          "expression ",
          "expression e-variable x",
          "equation b|B either optional",
          "equation B|B either optional",
          "equation AB either optional",
          "equation 1 either optional",
          "equation B both optional",
          "equation B either maybe",
          "equation B either",
          "quantity",
          "quantity 0.50",
          "exact-text",
          "exact-text case",
          "exact-text case-sensitive extra",
          "Expression",
          "expression e-maybe",
          "equation B|b either optional",
          "equation e either optional e-euler",
          "equation B either optional e-variable extra",
          "solutions x",
          "solutions ",
          "rubric",
        ],
        oracle: "reading response-domain's grammar",
        suite: "processing/alpha/response-domain-misspelt",
      },
      (literal) => {
        assert.isUndefined(domainOf(literal), JSON.stringify(literal));
      },
    ),
  );
});
