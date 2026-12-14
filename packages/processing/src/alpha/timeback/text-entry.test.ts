/**
 * The converter `text-entry-normalise` (`#processing/alpha/timeback/text-entry.ts`) against
 * TimeBack's grading it replaces, answer by answer. The oracle is the old path, run apart from the
 * converter: the item with fallback `text-entry-keys` read into it (its keys, its correct response
 * among them, read as the binding read a typed text), compiled by the core, and graded on the
 * binding's reading of each posted text (DR-F1: `normalizeText`, a blank text, a zero-width one or
 * an empty math box no value). The converted item is compiled by the core and graded on the plain
 * binding of the same text, the text as posted. Every outcome the old item declares must come out
 * the same, for every item and every answer: blanks, white space, zero-width characters, empty math
 * boxes, curly quotes, dashes, arithmetic spacing, case, and a container's texts. The items are
 * synthetic look-alikes of the store's classes: the two published templates, negated and null
 * guards, case-insensitive, substring and pattern comparisons, a mapping read inside an expression,
 * and an extended-text container.
 */
import { assert, describe, it } from "@effect/vitest";
import { normalizeText } from "#processing/alpha/operators/normalize-text.ts";
import { textEntryNormalise } from "#processing/alpha/timeback/text-entry.ts";
import { textEntryKeys } from "#processing/alpha/timeback/text-entry-keys.ts";
import { compileItemOver } from "#processing/compile/document.ts";
import { compileItem } from "#processing/entries.ts";
import { operatorTable } from "#processing/operators/table.ts";
import { customOperatorOf } from "#processing/registry.ts";
import type { CompiledItem } from "#processing/program.ts";
import { noRubrics } from "#processing/rubric.ts";
import { candidateOutcomes } from "#processing/summary.ts";
import { everyMember } from "#processing/test/exhausted.ts";
import { gradedOnce, rootOf } from "#processing/test/xml.ts";
import { qtiChildren } from "#processing/xml.ts";
import { essayRubrics, gradedRules, rubricItemXml } from "#processing/test/rubric-item.ts";
import { container, isText, nullOf, textValue } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * QTI 3.0.1's namespace, as an item writes it.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * An item of one text-entry response `RESPONSE`, single string, and outcomes SCORE (float) and
 * FEEDBACK (identifier).
 *
 * @param declaration - RESPONSE's declaration's children.
 * @param processing - The response processing, element and all.
 * @param cardinality - RESPONSE's cardinality.
 * @param maximum - SCORE's normal-maximum, `none` where it declares none.
 * @returns The item's XML.
 */
const itemOf = (
  declaration: string,
  processing: string,
  cardinality: "multiple" | "single",
  maximum: "1" | "5" | "none",
): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="i" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="${cardinality}" base-type="string">${declaration}</qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" ${maximum === "none" ? "" : ` normal-maximum="${maximum}"`}><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="identifier"/><qti-item-body><p>Q ${cardinality === "single" ? `<qti-text-entry-interaction response-identifier="RESPONSE"/>` : `<qti-extended-text-interaction response-identifier="RESPONSE" max-strings="3"/>`}</p></qti-item-body>${processing}</qti-assessment-item>`;

/**
 * An item of one text-entry response `RESPONSE`, a single string.
 *
 * @param declaration - RESPONSE's declaration's children.
 * @param processing - The response processing, element and all.
 * @param maximum - SCORE's normal-maximum, `none` where it declares none.
 * @returns The item's XML.
 */
const singleOf = (declaration: string, processing: string, maximum: "1" | "5" | "none"): string =>
  itemOf(declaration, processing, "single", maximum);

/**
 * A correct response.
 *
 * @param values - Its values.
 * @returns Its XML.
 */
const correct = (...values: readonly string[]): string =>
  `<qti-correct-response>${values.map((value) => `<qti-value>${value}</qti-value>`).join("")}</qti-correct-response>`;

/**
 * A published template's response processing.
 *
 * @param name - The template's name.
 * @returns Its XML.
 */
const template = (name: string): string =>
  `<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/${name}.xml"/>`;

/**
 * A rule setting an outcome to a literal.
 *
 * @param identifier - The outcome.
 * @param base - The literal's base type.
 * @param value - The literal.
 * @returns Its XML.
 */
const set = (identifier: string, base: string, value: string): string =>
  `<qti-set-outcome-value identifier="${identifier}"><qti-base-value base-type="${base}">${value}</qti-base-value></qti-set-outcome-value>`;

/**
 * Inline rules: SCORE 1 where a condition holds, else 0.
 *
 * @param condition - The condition.
 * @returns The response processing's XML.
 */
const scoredIf = (condition: string): string =>
  `<qti-response-processing><qti-response-condition><qti-response-if>${condition}${set("SCORE", "float", "1")}</qti-response-if><qti-response-else>${set("SCORE", "float", "0")}</qti-response-else></qti-response-condition></qti-response-processing>`;

/**
 * RESPONSE's value.
 */
const response = `<qti-variable identifier="RESPONSE"/>`;

/**
 * A string literal.
 *
 * @param text - Its text.
 * @returns Its XML.
 */
const text = (value: string): string =>
  `<qti-base-value base-type="string">${value}</qti-base-value>`;

/**
 * The single-response items, by what each stands for in the store.
 */
const singleItems: Readonly<Record<string, string>> = {
  "a mapping inside a sum": singleOf(
    `<qti-mapping default-value="0"><qti-map-entry map-key="2 + 2" mapped-value="1"/><qti-map-entry map-key="CAT" mapped-value="2" case-sensitive="false"/></qti-mapping>`,
    `<qti-response-processing><qti-set-outcome-value identifier="SCORE"><qti-sum><qti-map-response identifier="RESPONSE"/><qti-base-value base-type="float">0.25</qti-base-value></qti-sum></qti-set-outcome-value></qti-response-processing>`,
    "5",
  ),
  "a mapping, map_response": singleOf(
    `${correct("Cat")}<qti-mapping default-value="0.25" lower-bound="0" upper-bound="2"><qti-map-entry map-key="cat" mapped-value="0.5" case-sensitive="false"/><qti-map-entry map-key="Cat" mapped-value="1" case-sensitive="true"/><qti-map-entry map-key="2 + 2" mapped-value="2"/><qti-map-entry map-key="don’t" mapped-value="3" case-sensitive="false"/><qti-map-entry map-key="  don't " mapped-value="4"/></qti-mapping>`,
    template("map_response"),
    "5",
  ),
  "a member of literals": singleOf(
    correct("x"),
    scoredIf(
      `<qti-member>${response}<qti-multiple>${text("2 + 2")}${text("don’t")}</qti-multiple></qti-member>`,
    ),
    "1",
  ),
  "a negated match": singleOf(
    correct("3000"),
    scoredIf(`<qti-not><qti-match>${response}${text("1,000 + 2,000")}</qti-match></qti-not>`),
    "1",
  ),
  "a null guard, case and substrings": singleOf(
    correct("Paris"),
    `<qti-response-processing><qti-response-condition><qti-response-if><qti-is-null>${response}</qti-is-null>${set("FEEDBACK", "identifier", "blank")}</qti-response-if><qti-response-else-if><qti-string-match case-sensitive="false">${response}${text("Paris")}</qti-string-match>${set("FEEDBACK", "identifier", "city")}${set("SCORE", "float", "1")}</qti-response-else-if><qti-response-else-if><qti-string-match case-sensitive="true" substring="true">${text("2 + 2")}${response}</qti-string-match>${set("FEEDBACK", "identifier", "sum")}</qti-response-else-if><qti-response-else-if><qti-substring case-sensitive="false">${text("don’t")}${response}</qti-substring>${set("FEEDBACK", "identifier", "nt")}</qti-response-else-if><qti-response-else>${set("FEEDBACK", "identifier", "other")}</qti-response-else></qti-response-condition></qti-response-processing>`,
    "1",
  ),
  "a pattern": singleOf(
    correct("2+2"),
    scoredIf(`<qti-pattern-match pattern="[0-9]+\\+[0-9]+">${response}</qti-pattern-match>`),
    "1",
  ),
  "a typographic key, match_correct": singleOf(
    correct("It’s  a dog"),
    template("match_correct"),
    "1",
  ),
  "an arithmetic key, match_correct": singleOf(
    correct("(8 * 1) + (3 * 0.1)"),
    template("match_correct"),
    "1",
  ),
};

/**
 * Items whose key is a text `normalize-text` reads as no answer, an empty math box: replayed, but
 * left out of the gates' judgement, since the key gate posts the key itself, which a child's blank
 * never was.
 */
const noAnswerKeys: Readonly<Record<string, string>> = {
  "a key of a no-break space, match_correct": singleOf(
    correct("\u00A0"),
    template("match_correct"),
    "1",
  ),
  "a key of an empty math box": singleOf(
    correct("\u25A2"),
    scoredIf(
      `<qti-not><qti-match>${response}<qti-correct identifier="RESPONSE"/></qti-match></qti-not>`,
    ),
    "1",
  ),
  "a key of the empty text, match_correct": singleOf(correct(""), template("match_correct"), "1"),
};

/**
 * The texts a child posts: blanks of every kind, each key typed as written and with slack, its case
 * changed, and texts no key reads.
 */
const answers = [
  "",
  " ",
  "\u00A0",
  "\u200B",
  "\uFEFF",
  "\u25A2",
  " \u25A2 \u25A2",
  "cat",
  "Cat",
  "CAT",
  "\u200Bcat\u200B",
  "2+2",
  "2 + 2",
  " 2  +  2 ",
  "don't",
  "don’t",
  "Don’t",
  "  don't ",
  "(8*1)+(3*0.1)",
  "(8 * 1) + (3 * 0.1)",
  "( 8 × 1 ) + ( 3 · 0.1 )",
  "(8 x 1) + (3 x 0.1)",
  "It's a dog",
  "it’s   a dog",
  "It’s\na dog",
  "1000+2000",
  "1,000 + 2,000",
  "1,000+2,000",
  "3000",
  "Paris",
  " paris ",
  "x",
  "3 ÷ 4",
  "\u22125",
  "- 5",
  "seven",
] as const;

/**
 * The extended-text container item: RESPONSE a multiple string; SCORE 1 where it contains the
 * literals.
 */
const containerItem = itemOf(
  correct("a b", "c"),
  scoredIf(
    `<qti-contains>${response}<qti-multiple>${text("a  b")}${text("c")}</qti-multiple></qti-contains>`,
  ),
  "multiple",
  "1",
);

/**
 * An extended-text container item whose key holds an empty math box beside a key with slack:
 * SCORE 1 where RESPONSE matches its key.
 */
const mathBoxContainer = itemOf(
  correct("\u25A2", "a  b"),
  scoredIf(`<qti-match>${response}<qti-correct identifier="RESPONSE"/></qti-match>`),
  "multiple",
  "1",
);

/**
 * The texts a child posts to the container item.
 */
const containerAnswers: readonly (readonly string[])[] = [
  [],
  ["a b", "c"],
  ["a  b", " c "],
  ["  ", "a b", "c"],
  ["\u25A2"],
  ["\u200B", "c"],
  ["a\u200B b", "c", "c"],
  ["x"],
  ["\u25A2", "a b"],
];

/**
 * An item compiled by the core, its gates aside (each judged apart, by {@link gated}), or the test
 * failed.
 *
 * @param root - The item's tree.
 * @returns The compiled item.
 */
const compiled = (root: XmlElement): CompiledItem => {
  const item = compileItemOver(
    root,
    { sha256: "6".repeat(64) },
    operatorTable,
    customOperatorOf,
    noRubrics,
  );

  return item.ok ? item.value : assert.fail(`${item.refusal.code}: ${item.refusal.detail}`);
};

/**
 * The core's entry's verdict on an item, its gates (the key earns full marks, the maximum is
 * declared, every mapping is bounded) among it: `compiles`, or the refusal's code.
 *
 * @param root - The item's tree.
 * @returns The verdict.
 */
const gated = (root: XmlElement): string => {
  const item = compileItem(root, { sha256: "6".repeat(64) }, noRubrics);

  return item.ok ? "compiles" : item.refusal.code;
};

/**
 * The outcomes an item gives a value of RESPONSE, by identifier, each shown; `failed` where grading
 * failed.
 *
 * @param item - The item.
 * @param value - RESPONSE's value.
 * @param declared - The outcomes shown.
 * @returns The outcomes.
 */
const outcomesOf = (
  item: CompiledItem,
  value: Value,
  declared: readonly string[],
): Readonly<Record<string, string>> | "failed" => {
  const grade = gradedOnce(item, new Map([["RESPONSE", value]]), new Map());
  if ("failure" in grade || grade.result.kind !== "done") {
    return "failed";
  }

  const { outcomes } = grade.result;

  return Object.fromEntries(
    declared.map((identifier) => [
      identifier,
      JSON.stringify(outcomes.get(identifier) ?? null, (_, each: unknown) =>
        typeof each === "bigint" ? `${each}n` : each,
      ),
    ]),
  );
};

/**
 * The texts posted, as the old binding bound them (DR-F1): each read by `normalizeText`, those that
 * are no answer dropped.
 *
 * @param cardinality - RESPONSE's cardinality.
 * @param posted - The texts.
 * @returns RESPONSE's value.
 */
const oldBinding = (cardinality: "multiple" | "single", posted: readonly string[]): Value => {
  const read = posted.flatMap((each) => normalizeText(each) ?? []);
  if (cardinality === "multiple") {
    return container("multiple", "string", read);
  }

  const [first] = read;

  return first === undefined
    ? nullOf({ base: "string", cardinality: "single" })
    : textValue("string", first);
};

/**
 * The texts posted, as QTI's plain binding binds them: each as posted, an empty text no value.
 *
 * @param cardinality - RESPONSE's cardinality.
 * @param posted - The texts.
 * @returns RESPONSE's value.
 */
const plainBinding = (cardinality: "multiple" | "single", posted: readonly string[]): Value => {
  if (cardinality === "multiple") {
    return container(
      "multiple",
      "string",
      posted.filter((each) => isText(each)),
    );
  }

  return textValue("string", posted[0] ?? "");
};

/**
 * Every outcome an old item declares, the converted item's own new outcomes aside.
 */
const shownOutcomes = ["FEEDBACK", "SCORE"] as const;

/**
 * A space's members, at least one.
 *
 * @param members - The members.
 * @returns Them, or the test failed where there are none.
 */
const nonEmpty = <A>(members: readonly A[]): readonly [A, ...A[]] => {
  const [first, ...rest] = members;

  return first === undefined ? assert.fail("a space of no members") : [first, ...rest];
};

describe("the converter text-entry-normalise", () => {
  it.effect(
    "leaves a rubric-score essay operand the plain read of its response, which grades as before, and normalises every other read",
    (ctx) => {
      const xml = rubricItemXml(
        `${gradedRules("Dad freed the pup.")}<qti-response-condition><qti-response-if><qti-is-null><qti-variable identifier="OTHER"/></qti-is-null><qti-set-outcome-value identifier="FEEDBACK"><qti-base-value base-type="string">none</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition>`,
        "4",
        "",
      );
      const converted = textEntryNormalise(rootOf(xml));
      const all = (element: XmlElement): readonly XmlElement[] => [
        element,
        ...qtiChildren(element).flatMap(all),
      ];
      const rubric = all(converted).find(
        (element) =>
          element.local === "qti-custom-operator" &&
          (
            element.attributes.find((attribute) => attribute.local === "definition")?.value ?? ""
          ).endsWith("rubric-score"),
      );
      const [essay] = rubric === undefined ? [] : qtiChildren(rubric);
      assert.strictEqual(essay?.local, "qti-variable", "the essay operand stays plain");
      const otherRead = all(converted).find((element) => element.local === "qti-is-null");
      assert.strictEqual(
        otherRead === undefined ? undefined : qtiChildren(otherRead)[0]?.local,
        "qti-custom-operator",
        "OTHER is read through normalize-text",
      );

      const outcome = (root: XmlElement, essayText: string): string => {
        const compiledItem = compileItemOver(
          root,
          { sha256: "9".repeat(64) },
          operatorTable,
          customOperatorOf,
          essayRubrics,
        );
        const item = compiledItem.ok
          ? compiledItem.value
          : assert.fail(compiledItem.refusal.detail);
        const grade = gradedOnce(
          item,
          new Map([
            ["OTHER", textValue("string", "  ")],
            ["RESPONSE", textValue("string", essayText)],
          ]),
          new Map(),
        );
        if ("failure" in grade) {
          return grade.failure.kind;
        }

        return grade.result.kind === "pending"
          ? `pending ${grade.result.demands.map((demand) => `${demand.rubric?.family ?? ""} ${String(demand.rubric?.version ?? 0n)}`).join(",")}`
          : grade.result.kind === "done"
            ? `done ${JSON.stringify(grade.result.outcomes.get("SCORE"))}`
            : grade.result.kind;
      };

      return everyMember(
        ctx,
        {
          box: "an essay, an empty text and a blank one, the other essay blank",
          members: ["Dad freed the pup from the tree.", "", "   "],
          oracle:
            "the item as written, its essay operand the plain response, compiled and graded by the core (QTICONVERT sub17: upstream graded every such essay)",
          suite: "processing/alpha/text-entry-rubric-essay",
        },
        (essayText) => {
          assert.strictEqual(outcome(converted, essayText), outcome(rootOf(xml), essayText));
        },
      );
    },
  );

  it.effect(
    "grades every answer to every item as TimeBack's binding and text-entry-keys did",
    (ctx) =>
      everyMember<{ readonly answer: string; readonly name: string; readonly xml: string }>(
        ctx,
        {
          box: "each single-response item of the store's classes by each posted text: blanks, zero-width characters, empty math boxes, white space, curly quotes, dashes, arithmetic spacing, case and non-keys",
          members: nonEmpty(
            Object.entries({ ...singleItems, ...noAnswerKeys }).flatMap(([name, xml]) =>
              answers.map((answer) => ({ answer, name, xml })),
            ),
          ),
          oracle:
            "TimeBack's old path: text-entry-keys read into the item and DR-F1's reading of the posted text at binding (normalizeText; blank, zero-width and empty-math-box texts no value), graded by the core",
          suite: "processing/alpha/text-entry-normalise-replay",
        },
        ({ answer, name, xml }) => {
          const root = rootOf(xml);
          const old = outcomesOf(
            compiled(textEntryKeys(root)),
            oldBinding("single", [answer]),
            shownOutcomes,
          );
          const converted = outcomesOf(
            compiled(textEntryNormalise(root)),
            plainBinding("single", [answer]),
            shownOutcomes,
          );
          assert.deepStrictEqual(converted, old, `${name}: ${JSON.stringify(answer)}`);
        },
      ),
  );

  it.effect("grades every container of texts as the binding read each text", (ctx) =>
    everyMember<{ readonly posted: readonly string[]; readonly xml: string }>(
      ctx,
      {
        box: "two extended-text multiple string items (literals compared by contains; a key holding an empty math box compared by match) by each posted list: empty, keys with slack, blanks and empty math boxes beside keys, repeats",
        members: nonEmpty(
          [containerItem, mathBoxContainer].flatMap((xml) =>
            containerAnswers.map((posted) => ({ posted, xml })),
          ),
        ),
        oracle:
          "TimeBack's old path: DR-F1's reading of each posted text at binding, those that are no answer dropped, graded by the core",
        suite: "processing/alpha/text-entry-normalise-container",
      },
      ({ posted, xml }) => {
        const root = rootOf(xml);
        assert.deepStrictEqual(
          outcomesOf(
            compiled(textEntryNormalise(root)),
            plainBinding("multiple", posted),
            shownOutcomes,
          ),
          outcomesOf(compiled(textEntryKeys(root)), oldBinding("multiple", posted), shownOutcomes),
          JSON.stringify(posted),
        );
      },
    ),
  );

  it.effect(
    "leaves the answer key a child is shown as written, and changes nothing it wrote",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "every item of the replay, the container's among them",
          members: nonEmpty([...Object.values(singleItems), containerItem]),
          oracle:
            "the ruling relayed 2026-12-11: the answer-key display a student sees must not change; a converter's output is its own fixed point",
          suite: "processing/alpha/text-entry-normalise-key-shown",
        },
        (xml) => {
          const correctOf = (root: XmlElement): string =>
            JSON.stringify(
              root.children.flatMap((child) =>
                child.kind === "element" && child.local === "qti-response-declaration"
                  ? child.children.filter(
                      (each) => each.kind === "element" && each.local === "qti-correct-response",
                    )
                  : [],
              ),
            );
          const converted = textEntryNormalise(rootOf(xml));
          assert.strictEqual(correctOf(converted), correctOf(rootOf(xml)));
          assert.strictEqual(textEntryNormalise(converted), converted);
        },
      ),
  );

  it.effect("leaves the core's gates judging each item as they judged it before", (ctx) =>
    everyMember(
      ctx,
      {
        box: "every item of the replay, the container's among them",
        members: nonEmpty([...Object.values(singleItems), containerItem]),
        oracle:
          "the core's entry on the item as TimeBack's old path compiled it (text-entry-keys read into it): compiled, or refused with the same code",
        suite: "processing/alpha/text-entry-normalise-gates",
      },
      (xml) => {
        const root = rootOf(xml);
        assert.strictEqual(gated(textEntryNormalise(root)), gated(textEntryKeys(root)));
      },
    ),
  );

  it.effect("is refused by the compile over anything but a string, single or container", (ctx) =>
    everyMember(
      ctx,
      {
        box: "normalize-text over a response of each other base type an extended text binds: integer, float, a container of integers, and a record",
        members: nonEmpty([
          `cardinality="single" base-type="integer"`,
          `cardinality="single" base-type="float"`,
          `cardinality="multiple" base-type="integer"`,
          `cardinality="record"`,
        ]),
        oracle:
          "the operator's declared operand type (single-or-container string): DEV-RULINGS §1 reads typed text alone",
        suite: "processing/alpha/normalize-text-operand",
      },
      (declared) => {
        const item = compileItemOver(
          rootOf(
            `<qti-assessment-item xmlns="${ns}" identifier="i" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" ${declared}/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body><p><qti-extended-text-interaction response-identifier="RESPONSE" max-strings="3"/></p></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-is-null><qti-custom-operator definition="tag:superbuilders.school,2026:qti/custom-operator/normalize-text"><qti-variable identifier="RESPONSE"/></qti-custom-operator></qti-is-null><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing></qti-assessment-item>`,
          ),
          { sha256: "6".repeat(64) },
          operatorTable,
          customOperatorOf,
          noRubrics,
        );
        assert.strictEqual(item.ok ? "compiles" : item.refusal.code, "operand-type", declared);
      },
    ),
  );

  it("shows the candidate exactly the outcomes the item showed, a mapping's working outcome none", () => {
    const root = rootOf(singleItems["a mapping inside a sum"] ?? assert.fail("the item"));
    const shown = (item: CompiledItem, value: Value): readonly string[] => {
      const grade = gradedOnce(item, new Map([["RESPONSE", value]]), new Map());

      return "failure" in grade || grade.result.kind !== "done"
        ? assert.fail("graded")
        : [...candidateOutcomes(item, grade.result).keys()].toSorted();
    };
    assert.deepStrictEqual(
      shown(compiled(textEntryNormalise(root)), plainBinding("single", ["2 + 2"])),
      shown(compiled(textEntryKeys(root)), oldBinding("single", ["2 + 2"])),
    );
  });

  it.effect("drops a key no answer is read as, so the core's gates admit the item", (ctx) =>
    everyMember(
      ctx,
      {
        box: "the store's keyless shapes: a key of the empty text, of a no-break space, of an empty math box",
        members: nonEmpty([
          noAnswerKeys["a key of the empty text, match_correct"] ?? assert.fail("item"),
          noAnswerKeys["a key of a no-break space, match_correct"] ?? assert.fail("item"),
          noAnswerKeys["a key of an empty math box"] ?? assert.fail("item"),
        ]),
        oracle:
          "QTI-service's ruling of 2026-12-11 on keyless items: the converter drops the key no answer is read as, the item declares none and loads, and no child is credited (the replay above holds the grade)",
        suite: "processing/alpha/text-entry-normalise-keyless",
      },
      (xml) => {
        const converted = textEntryNormalise(rootOf(xml));
        assert.strictEqual(gated(converted), "compiles");
        assert.isFalse(
          JSON.stringify(converted).includes("qti-correct-response"),
          "the keyless correct response is dropped",
        );
      },
    ),
  );

  it("returns an item it reads nothing of as it is", () => {
    const root = rootOf(
      `<qti-assessment-item xmlns="${ns}" identifier="i" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">A</qti-simple-choice></qti-choice-interaction></qti-item-body>${template("match_correct")}</qti-assessment-item>`,
    );
    assert.strictEqual(textEntryNormalise(root), root);
  });
});
