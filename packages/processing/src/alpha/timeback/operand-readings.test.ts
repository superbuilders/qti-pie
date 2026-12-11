/**
 * The TimeBack fallbacks over response processing's operands
 * (`#processing/alpha/timeback/operand-readings.ts`), through TimeBack's repaired content: each
 * item the core refuses compiles on TimeBack's path and grades every posted answer as beyond-qti-2
 * 0f3d7b96 graded it (the `old` column, read from that service's code and confirmed on the store's
 * real answers by lane EDGE-4). The items are synthetic look-alikes of the store's shapes, no
 * stored item's text.
 */
import { repairedItem } from "#processing/alpha/test/timeback.ts";
import { noRubrics } from "#processing/rubric.ts";
import { assert, describe, it } from "@effect/vitest";
import { timeBackResponses } from "#processing/alpha/service.ts";
import { compileItem } from "#processing/entries.ts";
import type { CompiledItem } from "#processing/program.ts";
import {
  matchContainerMember,
  memberSingleContainer,
  singleIntoContainerOutcome,
} from "#processing/alpha/timeback/operand-readings.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { gradedOnce, rootOf } from "#processing/test/xml.ts";
import type { Value } from "#processing/value.ts";
import { qtiChildren } from "#processing/xml.ts";
import type { XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * QTI 3.0.1's namespace, as an item writes it.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * A service that hands no attempt off: these items hold no AsyncScore.
 *
 * @returns No.
 */
const noGraderHost = (): boolean => false;

/**
 * An item: its declarations, a body and its response processing, SCORE declared out of 1.
 *
 * @param declarations - The response and outcome declarations beside SCORE.
 * @param body - The item body.
 * @param processing - The response processing's rules.
 * @returns The item's XML.
 */
const item = (declarations: string, body: string, processing: string): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="item-1" title="T" adaptive="false" time-dependent="false">${declarations}<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body>${body}</qti-item-body><qti-response-processing>${processing}</qti-response-processing></qti-assessment-item>`;

/**
 * Rules that score 1 where a condition holds, else 0.
 *
 * @param condition - The condition.
 * @returns The rules.
 */
const scoredIf = (condition: string): string =>
  `<qti-response-condition><qti-response-if>${condition}<qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition>`;

/**
 * A text entry bound to RESPONSE.
 */
const textEntry = `<p>Q <qti-text-entry-interaction response-identifier="RESPONSE"/></p>`;

/**
 * A choice interaction bound to RESPONSE, offering choices A to D.
 *
 * @param maxChoices - Its `max-choices`.
 * @returns The body.
 */
const choices = (maxChoices: number): string =>
  `<qti-choice-interaction response-identifier="RESPONSE" max-choices="${maxChoices}">${["A", "B", "C", "D"].map((each) => `<qti-simple-choice identifier="${each}">${each}</qti-simple-choice>`).join("")}</qti-choice-interaction>`;

/**
 * A response declaration of RESPONSE.
 *
 * @param cardinality - Its cardinality.
 * @param base - Its base type.
 * @param correct - Its correct values.
 * @returns The declaration.
 */
const response = (cardinality: string, base: string, correct: readonly string[]): string =>
  `<qti-response-declaration identifier="RESPONSE" cardinality="${cardinality}" base-type="${base}"><qti-correct-response>${correct.map((each) => `<qti-value>${each}</qti-value>`).join("")}</qti-correct-response></qti-response-declaration>`;

/**
 * A literal.
 *
 * @param base - Its base type.
 * @param text - Its text.
 * @returns The literal.
 */
const literal = (base: string, text: string): string =>
  `<qti-base-value base-type="${base}">${text}</qti-base-value>`;

/**
 * RESPONSE's value.
 */
const variable = `<qti-variable identifier="RESPONSE"/>`;

/**
 * A match of RESPONSE with one choice.
 *
 * @param choice - The choice.
 * @returns The match.
 */
const one = (choice: string): string =>
  `<qti-match>${variable}${literal("identifier", choice)}</qti-match>`;

/**
 * A branch scoring where RESPONSE matches a text.
 *
 * @param kind - The branch: `if` or `else-if`.
 * @param text - The text.
 * @param score - The score.
 * @returns The branch.
 */
const branch = (kind: string, text: string, score: string): string =>
  `<qti-response-${kind}><qti-match>${variable}${literal("string", text)}</qti-match><qti-set-outcome-value identifier="SCORE">${literal("float", score)}</qti-set-outcome-value></qti-response-${kind}>`;

/**
 * An item compiled on TimeBack's path, or the test failed; the core refuses it.
 *
 * @param xml - The item's XML.
 * @returns The compiled item.
 */
const timeBack = (xml: string): CompiledItem => {
  const core = compileItem(rootOf(xml), { sha256: "5".repeat(64) }, noRubrics);
  assert.isFalse(core.ok, "the core refuses it");

  const compiled = repairedItem(xml, { sha256: "5".repeat(64) }, noGraderHost);

  return compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
};

/**
 * A shown value: a number as text, an identifier container's members joined, else `NULL`.
 *
 * @param value - The value.
 * @returns Its text.
 */
const shown = (value: Value | undefined): string => {
  if (value?.kind === "single" && (value.base === "float" || value.base === "identifier")) {
    return String(value.value);
  }

  return value?.kind === "multiple" ? value.values.map(String).join(",") : "NULL";
};

/**
 * An outcome an answer, posted as TimeBack posts it, leaves.
 *
 * @param compiled - The item.
 * @param posted - The posted responses.
 * @param outcome - The outcome.
 * @returns Its value, shown.
 */
const outcomeOf = (
  compiled: CompiledItem,
  posted: Readonly<Record<string, string | readonly string[]>>,
  outcome: string,
): string => {
  const read = timeBackResponses(compiled, posted);
  if (read.kind !== "responses") {
    return "refused";
  }

  const grade = gradedOnce(compiled, read.values, new Map());
  if ("failure" in grade || grade.result.kind !== "done") {
    return assert.fail("graded");
  }

  return shown(grade.result.outcomes.get(outcome));
};

/**
 * The SCORE an answer, posted as TimeBack posts it, leaves.
 *
 * @param compiled - The item.
 * @param posted - The posted responses.
 * @returns Its value, shown.
 */
const scoreOf = (
  compiled: CompiledItem,
  posted: Readonly<Record<string, string | readonly string[]>>,
): string => outcomeOf(compiled, posted, "SCORE");

describe("the TimeBack fallbacks over response processing's operands", () => {
  it("numeric-match-literal: a float response matched with a string literal compares numbers", () => {
    const compiled = timeBack(
      item(
        response("single", "float", ["21952"]),
        textEntry,
        scoredIf(
          `<qti-or><qti-match>${variable}<qti-correct identifier="RESPONSE"/></qti-match><qti-match>${variable}${literal("string", "21,952")}</qti-match></qti-or>`,
        ),
      ),
    );
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "21952" }), "1", "old: 21952 credited");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "21,952" }), "1", "old: 21,952 credited");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "2224" }), "0", "old: a wrong number not");
    assert.strictEqual(scoreOf(compiled, {}), "0", "old: no answer not");
  });

  it("numeric-match-literal: a string match of a float response compares numbers", () => {
    const compiled = timeBack(
      item(
        response("single", "float", ["50"]),
        textEntry,
        scoredIf(
          `<qti-string-match case-sensitive="false">${variable}${literal("string", "50.0")}</qti-string-match>`,
        ),
      ),
    );
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "50" }), "1");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "50.00" }), "1");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "5" }), "0");
  });

  it("numeric-match-literal: a string response matched with an integer literal compares its text", () => {
    const compiled = timeBack(
      item(
        response("single", "string", ["2"]),
        textEntry,
        scoredIf(`<qti-match>${variable}${literal("integer", "2")}</qti-match>`),
      ),
    );
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "2" }), "1");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "3" }), "0");
  });

  it("numeric-match-literal: a string literal no number spells stays refused", () => {
    const xml = item(
      response("single", "float", ["5"]),
      textEntry,
      scoredIf(`<qti-match>${variable}${literal("string", "five")}</qti-match>`),
    );
    assert.isFalse(repairedItem(xml, { sha256: "5".repeat(64) }, noGraderHost).ok);
  });

  it("unreadable-number-literal: a match with an integer literal no number spells is dropped beside its sibling", () => {
    const compiled = timeBack(
      item(
        response("single", "integer", ["39"]),
        textEntry,
        scoredIf(
          `<qti-or><qti-match>${variable}${literal("integer", "39")}</qti-match><qti-match>${variable}${literal("integer", "$39")}</qti-match></qti-or>`,
        ),
      ),
    );
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "39" }), "1");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "38" }), "0");
    assert.strictEqual(scoreOf(compiled, {}), "0");
  });

  it("match-container-member: a multiple response matched with one choice reads membership", () => {
    const compiled = timeBack(
      item(
        response("multiple", "identifier", ["A", "B"]),
        choices(4),
        scoredIf(
          `<qti-and>${one("A")}${one("B")}<qti-not>${one("C")}</qti-not><qti-not>${one("D")}</qti-not></qti-and>`,
        ),
      ),
    );
    assert.strictEqual(scoreOf(compiled, { RESPONSE: ["A", "B"] }), "1");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: ["B", "A"] }), "1");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: ["A", "B", "C"] }), "0");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: ["A"] }), "0");
    assert.strictEqual(scoreOf(compiled, {}), "0");
  });

  it("member-single-container: membership in a single response reads it as a container of one", () => {
    const compiled = timeBack(
      item(
        response("single", "identifier", ["B"]),
        choices(1),
        scoredIf(`<qti-member>${literal("identifier", "B")}${variable}</qti-member>`),
      ),
    );
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "B" }), "1");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "A" }), "0");
    assert.strictEqual(scoreOf(compiled, {}), "0");
  });

  it("single-into-container-outcome: a multiple outcome set to a single value holds that value", () => {
    const compiled = timeBack(
      item(
        `${response("single", "identifier", ["B"])}<qti-outcome-declaration identifier="FEEDBACK_INLINE" cardinality="multiple" base-type="identifier"/>`,
        choices(1),
        `${scoredIf(`<qti-match>${variable}<qti-correct identifier="RESPONSE"/></qti-match>`)}<qti-set-outcome-value identifier="FEEDBACK_INLINE">${variable}</qti-set-outcome-value>`,
      ),
    );
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "B" }), "1");
    assert.strictEqual(outcomeOf(compiled, { RESPONSE: "A" }, "FEEDBACK_INLINE"), "A");
  });

  it("later-response-if: a second if reads as an else-if, the first true branch deciding", () => {
    const compiled = timeBack(
      item(
        response("single", "string", ["1000"]),
        textEntry,
        `<qti-response-condition>${branch("if", "1000", "1")}${branch("if", "1,000", "1")}<qti-response-else><qti-set-outcome-value identifier="SCORE">${literal("float", "0")}</qti-set-outcome-value></qti-response-else></qti-response-condition>`,
      ),
    );
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "1000" }), "1");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "1,000" }), "1");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: "100" }), "0");
  });

  it("fractional-point: plotted points in halves compare as the old service's text", () => {
    const compiled = timeBack(
      item(
        response("multiple", "point", ["3.5 -2", "-4 1.5", "0 -3"]),
        `<qti-portable-custom-interaction custom-interaction-type-identifier="urn:example:plot" module="plot" response-identifier="RESPONSE"><qti-interaction-markup/></qti-portable-custom-interaction>`,
        scoredIf(`<qti-match>${variable}<qti-correct identifier="RESPONSE"/></qti-match>`),
      ),
    );
    assert.strictEqual(scoreOf(compiled, { RESPONSE: ["3.5 -2", "-4 1.5", "0 -3"] }), "1");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: ["0 -3", "3.5 -2", "-4 1.5"] }), "1");
    assert.strictEqual(scoreOf(compiled, { RESPONSE: ["3.5 -2", "-4 1.5"] }), "0");
  });
});

/**
 * The expressions a typed set or membership may be given: RESPONSE (a single identifier), an
 * identifier literal, a string literal, and UNTYPED, a single outcome declared with no base type.
 */
const typedOperands = {
  identifier: literal("identifier", "B"),
  response: variable,
  string: literal("string", "B"),
  untyped: `<qti-variable identifier="UNTYPED"/>`,
} as const;

/**
 * An item over a single-identifier RESPONSE, scored by matching its correct response, UNTYPED
 * declared where the rules read it.
 *
 * @param declarations - Its declarations beside RESPONSE's and SCORE's.
 * @param rules - Its response processing's rules after the scoring.
 * @returns The item's root.
 */
const typedItem = (declarations: string, rules: string): XmlElement =>
  rootOf(
    item(
      `${response("single", "identifier", ["B"])}${declarations}${rules.includes("UNTYPED") ? `<qti-outcome-declaration identifier="UNTYPED" cardinality="single"/>` : ""}`,
      choices(1),
      `${scoredIf(`<qti-match>${variable}<qti-correct identifier="RESPONSE"/></qti-match>`)}${rules}`,
    ),
  );

/**
 * Whether the core compiles an item.
 *
 * @param root - The item.
 * @returns Whether it does.
 */
const compiles = (root: XmlElement): boolean =>
  compileItem(root, { sha256: "5".repeat(64) }, noRubrics).ok;

/**
 * Every outcome a single expression may be set to: each cardinality, each of two base types and
 * none, set to each expression.
 */
const [firstSet, ...otherSets] = (["multiple", "ordered", "single"] as const).flatMap(
  (cardinality) =>
    (["identifier", "string", ""] as const).flatMap((base) =>
      (["identifier", "response", "string", "untyped"] as const).map((expression) => ({
        base,
        cardinality,
        expression,
      })),
    ),
);

describe("single-into-container-outcome", () => {
  it.effect("changes only a set it makes compile", (ctx) =>
    everyMember(
      ctx,
      {
        box: "an outcome multiple, ordered or single, of base type identifier, string or none, set to RESPONSE, an identifier literal, a string literal or an untyped outcome",
        members: [firstSet ?? assert.fail("a set"), ...otherSets],
        oracle:
          "the core's compileItem (QTI 3.0.1: a set's expression is of its outcome's cardinality and base type): a repair written into content makes it gradable",
        suite: "processing/alpha/timeback-single-into-container-compiles",
      },
      ({ base, cardinality, expression }) => {
        const root = typedItem(
          `<qti-outcome-declaration identifier="OUT" cardinality="${cardinality}"${base === "" ? "" : ` base-type="${base}"`}/>`,
          `<qti-set-outcome-value identifier="OUT">${typedOperands[expression]}</qti-set-outcome-value>`,
        );
        const repaired = singleIntoContainerOutcome(root);
        assert.isTrue(repaired === root || compiles(repaired));
      },
    ),
  );
});

/**
 * Every membership of a single value in a single expression: each of the typed operands as either.
 */
const [firstMembership, ...otherMemberships] = (
  ["identifier", "response", "string", "untyped"] as const
).flatMap((value) =>
  (["identifier", "response", "string", "untyped"] as const).map((container) => ({
    container,
    value,
  })),
);

describe("member-single-container", () => {
  it.effect("changes only a membership it makes compile", (ctx) =>
    everyMember(
      ctx,
      {
        box: "qti-member of RESPONSE, an identifier literal, a string literal or an untyped outcome in each of the four",
        members: [firstMembership ?? assert.fail("a membership"), ...otherMemberships],
        oracle:
          "the core's compileItem (QTI 3.0.1 member: a single value and a container of its base type): a repair written into content makes it gradable",
        suite: "processing/alpha/timeback-member-single-container-compiles",
      },
      ({ container, value }) => {
        const root = typedItem(
          "",
          `<qti-response-condition><qti-response-if><qti-member>${typedOperands[value]}${typedOperands[container]}</qti-member><qti-set-outcome-value identifier="SCORE">${literal("float", "1")}</qti-set-outcome-value></qti-response-if></qti-response-condition>`,
        );
        const repaired = memberSingleContainer(root);
        assert.isTrue(repaired === root || compiles(repaired));
      },
    ),
  );
});

/**
 * What a match's children are besides its operands: each text's characters, each comment, and an
 * operand's slot.
 *
 * @param children - The children.
 * @returns Their skeleton.
 */
const skeleton = (children: readonly XmlNode[]): readonly string[] =>
  children.map((child) => {
    if (child.kind === "text") {
      return child.value;
    }

    return child.kind === "element" ? "operand" : child.kind;
  });

/**
 * The condition an item scored by {@link scoredIf} tests.
 *
 * @param root - The item.
 * @returns The condition.
 */
const conditionOf = (root: XmlElement): XmlElement => {
  const [processing] = qtiChildren(root).filter(
    (child) => child.local === "qti-response-processing",
  );
  const [rule] = processing === undefined ? [] : qtiChildren(processing);
  const [taken] = rule === undefined ? [] : qtiChildren(rule);
  const [condition] = taken === undefined ? [] : qtiChildren(taken);

  return condition ?? assert.fail("a condition");
};

/**
 * What may stand between a match's operands: nothing, white space, a comment.
 */
const separators = ["", " ", "<!-- c -->"] as const;

/**
 * Every match of RESPONSE (multiple) and one choice: either first, each separator before, between
 * and after them, and with or without an element of another namespace after the first.
 */
const [firstMatch, ...otherMatches] = [false, true].flatMap((containerFirst) =>
  [false, true].flatMap((foreign) =>
    separators.flatMap((before) =>
      separators.flatMap((between) =>
        separators.map((after) => ({ after, before, between, containerFirst, foreign })),
      ),
    ),
  ),
);

describe("match-container-member", () => {
  it.effect(
    "keeps a match's comments and text where they stood, and leaves one holding another namespace's element",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "qti-match of a multiple identifier response and an identifier literal, either first, nothing, white space or a comment before, between and after them, with or without another namespace's element",
          members: [firstMatch ?? assert.fail("a match"), ...otherMatches],
          oracle:
            "XML's infoset (comments and character data are no operands of QTI 3.0.1's expressions) and the core's compileItem: the repair renames the match and orders its operands, and the item compiles",
          suite: "processing/alpha/timeback-match-container-member-keeps",
        },
        ({ after, before, between, containerFirst, foreign }) => {
          const [first, second] = containerFirst
            ? [variable, literal("identifier", "A")]
            : [literal("identifier", "A"), variable];
          const root = rootOf(
            item(
              response("multiple", "identifier", ["A"]),
              choices(4),
              scoredIf(
                `<qti-match>${before}${first}${foreign ? `<x:note xmlns:x="urn:example:note"/>` : ""}${between}${second}${after}</qti-match>`,
              ),
            ),
          );
          const repaired = matchContainerMember(root);
          if (foreign) {
            assert.strictEqual(repaired, root);
            return;
          }

          const match = conditionOf(root);
          const member = conditionOf(repaired);
          assert.deepStrictEqual(
            [member.local, skeleton(member.children)],
            ["qti-member", skeleton(match.children)],
          );
          assert.deepStrictEqual(
            qtiChildren(member).map((each) => each.local),
            ["qti-base-value", "qti-variable"],
          );
          assert.isTrue(compiles(repaired));
        },
      ),
  );
});

/**
 * Every way a point's text may be spaced: white space or none before it, one or more spaces or a
 * tab between its coordinates, white space or none after it.
 */
const [firstSpacing, ...otherSpacings] = ["", " \n"].flatMap((before) =>
  [" ", "  ", "\t"].flatMap((between) => ["", " "].map((after) => ({ after, before, between }))),
);

describe("fractional-point", () => {
  it.effect(
    "credits a point posted as its coordinates however its correct values are spaced",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "correct points 3.5 -2 and -4 1.5, white space or none before, one or more spaces or a tab between, white space or none after",
          members: [firstSpacing ?? assert.fail("a spacing"), ...otherSpacings],
          oracle:
            "QTI 3.0.1 point (two coordinates separated by white space, which is no part of the value) and the string comparison's exactness: the posted point 3.5 -2 is the declared 3.5 -2 however written",
          suite: "processing/alpha/timeback-fractional-point-spacing",
        },
        ({ after, before, between }) => {
          const compiled = timeBack(
            item(
              response(
                "multiple",
                "point",
                ["3.5 -2", "-4 1.5"].map(
                  (point) => `${before}${point.replace(" ", between)}${after}`,
                ),
              ),
              `<qti-portable-custom-interaction custom-interaction-type-identifier="urn:example:plot" module="plot" response-identifier="RESPONSE"><qti-interaction-markup/></qti-portable-custom-interaction>`,
              scoredIf(`<qti-match>${variable}<qti-correct identifier="RESPONSE"/></qti-match>`),
            ),
          );
          assert.strictEqual(scoreOf(compiled, { RESPONSE: ["3.5 -2", "-4 1.5"] }), "1");
        },
      ),
  );
});
