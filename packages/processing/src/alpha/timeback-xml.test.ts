/**
 * TimeBack's content readings at the text of a stored item, over generated synthetic items of
 * each class: the core refuses each as stored, and compiles it as `codemodTimeBack` reads it. The
 * readings are STORE-DECLARE's composed codemod, vendored: its bytes are the pinned build, it
 * imports nothing, it applies the rules in `compose.ts`'s order, content rules before the
 * full-marks shim, and an item as the store will write it reads exactly as the item as authored.
 * The differential of the vendored build against STORE-DECLARE's rules over every graded item of
 * TimeBack's store runs outside this public repository (lane QPW-01), since that content is real.
 */
import { repairedItem, repairedText } from "#processing/alpha/test/timeback.ts";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { array, element, map } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { Duration, Effect, Formatter } from "effect";
import {
  codemodContent,
  codemodTimeBack,
  MISSING,
  RULES,
} from "#processing/alpha/timeback-codemod.js";
import { codemodSha256 } from "#processing/alpha/timeback-repairs.ts";

import { everyMember } from "#processing/test/exhausted.ts";
import { compiledFrom, gradedOnce } from "#processing/test/xml.ts";
import { summaryOf } from "#processing/summary.ts";
import { container, isText, textValue } from "#processing/value.ts";
import type { CompiledItem } from "#processing/program.ts";

/**
 * A service that hands no attempt off: these items hold no AsyncScore.
 *
 * @returns No.
 */
const noGraderHost = (): boolean => false;

/**
 * QTI 3.0.1's namespace.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * The feedback of a grade no outside grader decided: none.
 */
const noGraderFeedback: string | undefined = undefined;

/**
 * An item of one text-entry response, its declarations and processing given.
 *
 * @param declarations - Its declarations, the response's among them.
 * @param body - Its body's interactions.
 * @param processing - Its response processing element.
 * @returns The item's text.
 */
const item = (declarations: string, body: string, processing: string): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="i" title="T" adaptive="false" time-dependent="false">\r\n  ${declarations}\r\n  <qti-item-body><p>${body}</p></qti-item-body>\r\n  ${processing}\r\n</qti-assessment-item>`;

/**
 * A single identifier choice response keyed A.
 */
const choiceResponse = `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration>`;

/**
 * A choice interaction of A and B.
 */
const choiceBody = `<qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">A</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice><qti-simple-choice identifier="C">C</qti-simple-choice></qti-choice-interaction>`;

/**
 * A float SCORE.
 */
const floatScore = `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>`;

/**
 * The spellings of a published template the old service read and the core does not.
 */
const spellings = (name: string): readonly string[] => [
  `http://www.imsglobal.org/question/qti_v2p2/rptemplates/${name}`,
  `http://www.imsglobal.org/question/qti_v3p0/rptemplates/${name}.xml`,
  name,
  `https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/rptemplates/${name}.xml`,
];

/**
 * The generated items: each a case of one class, the reading it falls to, and the refusal the core
 * gives it as stored.
 */
const cases: readonly {
  readonly code: string;
  readonly name: string;
  /**
   * The core's refusal of the item as repaired, where it refuses it: STORE-DECLARE's
   * `multi-correct-single` keeps a repeated key value (`A`, `B`, `A` read as a multiple key no
   * candidate can enter), which no answer ever matched on the old service either; the core refuses
   * such a key (`unenterable-key`) rather than grade every answer wrong.
   */
  readonly repaired?: string;
  readonly xml: string;
}[] = [
  ...spellings("match_correct").map((uri) => ({
    code: "unknown-template",
    name: `template ${uri}`,
    xml: item(
      `${choiceResponse}${floatScore}`,
      choiceBody,
      `<qti-response-processing template="${uri}"/>`,
    ),
  })),
  ...["single", "multiple"].flatMap((cardinality) =>
    [
      ["A", "B"],
      ["A", "B", "A"],
    ].map((keys) => ({
      code: "value-cardinality",
      name: `several keys ${keys.join(",")} under max-choices ${cardinality === "single" ? "1" : "2"}`,
      ...(cardinality === "multiple" && keys.length > new Set(keys).size
        ? { repaired: "unenterable-key" }
        : {}),
      xml: item(
        `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response>${keys
          .map((key) => `<qti-value>${key}</qti-value>`)
          .join("\r\n")}</qti-correct-response></qti-response-declaration>${floatScore}`,
        choiceBody.replace(
          'max-choices="1"',
          `max-choices="${cardinality === "single" ? "1" : "2"}"`,
        ),
        `<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/>`,
      ),
    })),
  ),
  ...["integer", "missing"].map((score) => ({
    code: score === "missing" ? "undeclared-scoring" : "set-type",
    name: `SCORE ${score}`,
    xml: item(
      `${choiceResponse}${score === "missing" ? "" : `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="integer"/>`}`,
      choiceBody,
      `<qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing>`,
    ),
  })),
  {
    code: "compiled",
    name: "a literal SCORE of 2 and no declared maximum",
    xml: item(
      `${choiceResponse}${floatScore}`,
      choiceBody,
      `<qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">2</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing>`,
    ),
  },
  {
    code: "response-binding",
    name: "a text entry bound to an identifier response",
    xml: item(
      `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value base-type="identifier">ab</qti-value></qti-correct-response></qti-response-declaration>${floatScore}`,
      `<qti-text-entry-interaction response-identifier="RESPONSE"/>`,
      `<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/>`,
    ),
  },
  {
    code: "response-binding",
    name: "a text entry bound to a multiple string response its accepted texts list",
    xml: item(
      `<qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="string"><qti-correct-response><qti-value>1.5</qti-value><qti-value>1.50</qti-value></qti-correct-response></qti-response-declaration>${floatScore}`,
      `<qti-text-entry-interaction response-identifier="RESPONSE"/>`,
      `<qti-response-processing><qti-response-condition><qti-response-if><qti-or><qti-match><qti-variable identifier="RESPONSE"/><qti-base-value base-type="string">1.5</qti-base-value></qti-match><qti-match><qti-variable identifier="RESPONSE"/><qti-base-value base-type="string">1.50</qti-base-value></qti-match></qti-or><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing>`,
    ),
  },
  {
    code: "response-binding",
    name: "a text entry bound to a multiple string response matched with its one correct value",
    xml: item(
      `<qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="string"><qti-correct-response><qti-value>2</qti-value></qti-correct-response></qti-response-declaration>${floatScore}`,
      `<qti-text-entry-interaction response-identifier="RESPONSE"/>`,
      `<qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing>`,
    ),
  },
  {
    code: "unknown-identifier",
    name: "a choice interaction naming its response in QTI 2's responseIdentifier",
    xml: item(
      `${choiceResponse}${floatScore}`,
      choiceBody.replace(
        'response-identifier="RESPONSE" max-choices="1"',
        'responseIdentifier="RESPONSE" maxChoices="1"',
      ),
      `<qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing>`,
    ),
  },
  {
    code: "attribute",
    name: "an integer base value written 3/7 in a feedback branch's qti-equal",
    xml: item(
      `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="integer"><qti-correct-response><qti-value>3</qti-value></qti-correct-response></qti-response-declaration>${floatScore}<qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="identifier"/>`,
      `<qti-text-entry-interaction response-identifier="RESPONSE"/>`,
      `<qti-response-processing><qti-response-condition><qti-response-if><qti-equal><qti-variable identifier="RESPONSE"/><qti-base-value base-type="integer">3/7</qti-base-value></qti-equal><qti-set-outcome-value identifier="FEEDBACK"><qti-base-value base-type="identifier">FB_B</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing>`,
    ),
  },
  {
    code: "element",
    name: "two blanks' qti-match written side by side as one branch's conditions",
    xml: item(
      `<qti-response-declaration identifier="B1" cardinality="single" base-type="string"><qti-correct-response><qti-value>2</qti-value></qti-correct-response></qti-response-declaration><qti-response-declaration identifier="B2" cardinality="single" base-type="string"><qti-correct-response><qti-value>4</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/>`,
      `<qti-text-entry-interaction response-identifier="B1"/><qti-text-entry-interaction response-identifier="B2"/>`,
      `<qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="B1"/><qti-base-value base-type="string">2</qti-base-value></qti-match><qti-match><qti-variable identifier="B2"/><qti-base-value base-type="string">4</qti-base-value></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing>`,
    ),
  },
  {
    code: "operand-type",
    name: "a qti-or listing a multiple response's key A,C inside qti-match",
    xml: item(
      `<qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="identifier"><qti-correct-response><qti-value>A</qti-value><qti-value>C</qti-value></qti-correct-response></qti-response-declaration>${floatScore}`,
      choiceBody.replace('max-choices="1"', 'max-choices="3"'),
      `<qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE"/><qti-or><qti-base-value base-type="identifier">A</qti-base-value><qti-base-value base-type="identifier">C</qti-base-value></qti-or></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing>`,
    ),
  },
];

/**
 * The longest common prefix and suffix of two texts: what an edit kept.
 *
 * @param before - One text.
 * @param after - The other.
 * @returns The kept prefix's and suffix's lengths.
 */
const kept = (before: string, after: string): readonly [number, number] => {
  let prefix = 0;
  while (prefix < before.length && before[prefix] === after[prefix]) {
    prefix += 1;
  }

  let suffix = 0;
  while (
    suffix < before.length - prefix &&
    before[before.length - 1 - suffix] === after[after.length - 1 - suffix]
  ) {
    suffix += 1;
  }

  return [prefix, suffix];
};

/**
 * A compiled item, or the test fails.
 *
 * @param xml - The item's text, as the store holds it.
 * @returns The item the core compiles from TimeBack's repaired content.
 */
const timeBack = (xml: string): CompiledItem => {
  const compiled = repairedItem(xml, { sha256: "7".repeat(64) }, noGraderHost);

  return compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
};

/**
 * The generated items as a non-empty list.
 */
const [first = assert.fail("cases"), ...rest] = cases;

/**
 * The ids of STORE-DECLARE's rules, in the order its `compose.ts` composes them.
 */
const order = [
  "entities",
  "qti2-attribute-names",
  "identifiers",
  "template-url",
  "integer-lexical",
  "condition-and",
  "math-equal",
  "body-close",
  "rp-placement",
  "dup-choice-within",
  "rp-declare",
  "score-from-verdict",
  "part-read",
  "null-not-correct",
  "map-no-mapping",
  "text-entry-single",
  "multi-correct-single",
  "string-numeric",
  "empty-default",
  "case-sensitive-explicit",
  "score-decl",
  "max-associations",
  "grader-points",
  "outside-grader-mastery",
  "match-value-list",
  "multi-correct-outside",
  "ggm-image",
  "full-marks",
] as const;

/**
 * An item's summary for one choice.
 *
 * @param compiled - The item.
 * @param choice - The choice posted.
 * @returns The summary.
 */
const summaryFor = (compiled: CompiledItem, choice: string) => {
  const graded = gradedOnce(
    compiled,
    new Map([["RESPONSE", textValue("identifier", choice)]]),
    new Map(),
  );

  return "failure" in graded
    ? assert.fail("graded")
    : summaryOf(compiled, graded.result, noGraderFeedback);
};

/**
 * An item's summary for the choices picked of a multiple identifier response.
 *
 * @param compiled - The item.
 * @param choices - The choices posted.
 * @returns The summary.
 */
const summaryForPicked = (compiled: CompiledItem, choices: readonly string[]) => {
  const graded = gradedOnce(
    compiled,
    new Map([["RESPONSE", container("multiple", "identifier", choices.filter(isText))]]),
    new Map(),
  );

  return "failure" in graded
    ? assert.fail("graded")
    : summaryOf(compiled, graded.result, noGraderFeedback);
};

describe("TimeBack's content readings", () => {
  it("are STORE-DECLARE's build, byte for byte, and import nothing", () => {
    const bytes = readFileSync(new URL("timeback-codemod.js", import.meta.url));
    assert.strictEqual(createHash("sha256").update(bytes).digest("hex"), codemodSha256);

    const text = bytes.toString("utf8");
    assert.isFalse(
      text.split("\n").some((line) => line.trimStart().startsWith("import")),
      "a static import",
    );
    assert.notInclude(text, "import(");
    assert.notInclude(text, "require(");
  });

  it("are each documented by a bullet of reading `census-retired-timeback-fallbacks`", () => {
    const register = readFileSync(
      new URL("../../../../docs/spec-readings.md", import.meta.url),
      "utf8",
    );
    const start = register.indexOf("[`census-retired-timeback-fallbacks`]");
    assert.isAtLeast(
      start,
      0,
      "docs/spec-readings.md holds reading `census-retired-timeback-fallbacks`",
    );

    const end = register.indexOf("\n\n", start);
    const documented = new Set(
      register
        .slice(start, end === -1 ? register.length : end)
        .split("\n")
        .filter((line) => line.startsWith("  - `"))
        .map((line) => line.slice("  - `".length, line.indexOf("`", "  - `".length))),
    );
    assert.deepStrictEqual(
      RULES.filter((rule) => !documented.has(rule.id)).map((rule) => rule.id),
      [],
      "every rule the vendored codemod applies has its bullet: what it reads, the QTI 3.0.1 form it departs from, what the old service did",
    );
  });

  it("apply every rule in compose.ts's order, the content rules before the shim", () => {
    assert.deepStrictEqual(
      RULES.map((rule) => [rule.id, rule.path ?? (rule.id === "full-marks" ? "shim" : "content")]),
      order.map((id, at) => [id, at < order.length - 3 ? "content" : "shim"]),
    );
    assert.deepStrictEqual(MISSING, []);
  });

  it.effect(
    "compile every generated item of their classes, which the core refuses as stored",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "every generated item: template spellings, several keys under one and two choices, SCORE integer and undeclared, no declared maximum, a text entry bound to an identifier or to a multiple string, a QTI 2 responseIdentifier, a qti-or listing a multiple response's key inside qti-match, an integer base value written 3/7, two conditions side by side",
          members: [first, ...rest],
          oracle:
            "STORE-DECLARE's content rules and shims: the item as repaired compiles on the core's own compile, but a key no candidate can enter",
          suite: "processing/alpha/timeback-xml-compiles",
        },
        (each) => {
          const core = compiledFrom(each.xml);
          assert.strictEqual(core.ok ? "compiled" : core.refusal.code, each.code, each.name);
          const repaired = repairedItem(each.xml, { sha256: "7".repeat(64) }, noGraderHost);
          assert.strictEqual(
            repaired.ok ? "compiled" : repaired.refusal.code,
            each.repaired ?? "compiled",
            each.name,
          );
        },
      ),
  );

  it.effect(
    "read an item as written exactly as the item as authored, idempotently, keeping its head and end",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "every generated item",
          members: [first, ...rest],
          oracle:
            "STORE-DECLARE's rule interface: the content rules are idempotent as a whole and byte-minimal; the shim runs after them",
          suite: "processing/alpha/timeback-xml-written",
        },
        ({ name, xml }) => {
          const read = repairedText(xml);
          const written = codemodContent(xml)?.xml ?? xml;
          assert.strictEqual(repairedText(written), read, name);
          assert.isNull(codemodContent(written), name);
          assert.isNull(codemodTimeBack(read), name);
          assert.strictEqual(repairedText(read), read, name);
          assert.notStrictEqual(read, xml, name);

          const [prefix, suffix] = kept(xml, read);
          assert.isAtLeast(
            prefix,
            Math.min(read.length, xml.indexOf("<qti-response-declaration")),
            name,
          );
          assert.isAtLeast(
            suffix,
            Math.min(read.length, "\r\n</qti-assessment-item>".length),
            name,
          );
        },
      ),
  );

  it("grade full marks as the old service inferred them where the item declares none", () => {
    const compiled = timeBack(
      cases.find((each) => each.name === "a literal SCORE of 2 and no declared maximum")?.xml ?? "",
    );
    assert.include(
      repairedText(
        cases.find((each) => each.name === "a literal SCORE of 2 and no declared maximum")?.xml ??
          "",
      ),
      '<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="2"/>',
    );

    const right = summaryFor(compiled, "A");
    assert.deepStrictEqual(
      right.kind === "graded" ? [right.score, right.fullMarks, right.correct] : [],
      [2, 2, true],
    );

    const wrong = summaryFor(compiled, "B");
    assert.strictEqual(wrong.kind === "graded" ? wrong.correct : undefined, false);
  });

  it.effect(
    "grade a multiple-declared text entry as the one text it posts, right on any accepted text",
    (ctx) => {
      const compiled = timeBack(
        cases.find((each) => each.name.startsWith("a text entry bound to a multiple string"))
          ?.xml ?? "",
      );

      return searched(
        ctx,
        exhaust(
          {
            box: "every text of one to four characters of 1, ., 5, 0 and 2, the item's two accepted texts 1.5 and 1.50 among them",
            caseHang: Duration.seconds(30),
            coverage: requiredInSpace<"right" | "wrong">(["right", "wrong"]),
            generator: map(
              array(element(["1", ".", "5", "0", "2"]), { max: 4, min: 1 }),
              (characters) => characters.join(""),
            ),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "the item's rules as the old service ran them: SCORE 1, so right, where the posted text is one of the texts its qti-or matches, 1.5 and 1.50, each compared as text; else wrong",
            },
            suite: "processing/alpha/timeback-xml-multiple-text-entry",
          },
          (text, c) =>
            Effect.sync(() => {
              const right = text === "1.5" || text === "1.50";
              c.note(right ? "right" : "wrong");
              const graded = gradedOnce(
                compiled,
                new Map([["RESPONSE", textValue("string", text)]]),
                new Map(),
              );
              const summary =
                "failure" in graded
                  ? assert.fail("graded")
                  : summaryOf(compiled, graded.result, noGraderFeedback);
              assert.strictEqual(summary.kind === "graded" ? summary.correct : undefined, right);
            }),
        ),
      );
    },
  );

  it("grade a choice interaction written with QTI 2's responseIdentifier as its response's", () => {
    const compiled = timeBack(
      cases.find((each) => each.name.startsWith("a choice interaction naming its response"))?.xml ??
        "",
    );
    const right = summaryFor(compiled, "A");
    assert.strictEqual(right.kind === "graded" ? right.correct : undefined, true);

    const wrong = summaryFor(compiled, "B");
    assert.strictEqual(wrong.kind === "graded" ? wrong.correct : undefined, false);
  });

  it("grade a key the old service listed among several as right, and another as wrong", () => {
    const compiled = timeBack(
      cases.find((each) => each.name.startsWith("several keys A,B under max-choices 1"))?.xml ?? "",
    );
    const right = summaryFor(compiled, "B");
    assert.strictEqual(right.kind === "graded" ? right.correct : undefined, true);

    const wrong = summaryFor(compiled, "C");
    assert.strictEqual(wrong.kind === "graded" ? wrong.correct : undefined, false);
  });

  it("grade side-by-side conditions as their conjunction: both blanks right right, the first alone wrong", () => {
    const compiled = timeBack(
      cases.find((each) => each.name.startsWith("two blanks' qti-match"))?.xml ?? "",
    );
    const verdicts = [
      ["2", "4"],
      ["2", "5"],
      ["3", "4"],
    ].map(([b1 = "", b2 = ""]) => {
      const graded = gradedOnce(
        compiled,
        new Map([
          ["B1", textValue("string", b1)],
          ["B2", textValue("string", b2)],
        ]),
        new Map(),
      );
      const summary =
        "failure" in graded
          ? assert.fail("graded")
          : summaryOf(compiled, graded.result, noGraderFeedback);

      return summary.kind === "graded" ? summary.correct : undefined;
    });
    assert.deepStrictEqual(verdicts, [true, false, false]);
  });

  it("grade a qti-or that lists a multiple response's key as that set: the key in any order right, a part of it or more wrong", () => {
    const compiled = timeBack(
      cases.find((each) => each.name.startsWith("a qti-or listing"))?.xml ?? "",
    );
    const verdicts = [["A", "C"], ["C", "A"], ["A"], ["C"], ["A", "B", "C"], ["B"]].map(
      (choices) => {
        const summary = summaryForPicked(compiled, choices);

        return summary.kind === "graded" ? summary.correct : undefined;
      },
    );
    assert.deepStrictEqual(verdicts, [true, true, false, false, false, false]);
  });
});
