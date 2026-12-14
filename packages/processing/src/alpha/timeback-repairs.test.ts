/**
 * The TimeBack fallbacks as repairs of the content (`#processing/alpha/timeback-repairs.ts`): a
 * fallback changed an item exactly where its result is another object, so a converter's record of
 * the repairs it wrote is exact. The oracle is structural equality: over every item below, after
 * each prefix of the fallbacks, each fallback's result is the tree itself where it is structurally
 * equal to it, and structurally different where it is another object. The items are synthetic
 * look-alikes of the store's shapes each fallback's census row counts (the fallbacks' own suites
 * hold their gradings), at least one each fallback changes, read as the converter repairs them:
 * after STORE-DECLARE's content rules alone, as a converter writes them, and after its shims too.
 */
import { assert, describe, it } from "@effect/vitest";
import { everyMember } from "#processing/test/exhausted.ts";
import { isDeepStrictEqual } from "node:util";
import {
  codemodContent,
  codemodShims,
  codemodTimeBack,
  repairedTree,
  treeFallbacks,
} from "#processing/alpha/timeback-repairs.ts";
import type { CodemodRead, TreeFallbackId } from "#processing/alpha/timeback-repairs.ts";
import { rootOf } from "#processing/test/xml.ts";
import type { XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * QTI 3.0.1's namespace, as an item writes it.
 */
const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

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
 * An outside grader's operator setting API_RESPONSE, with an operand the old service never read.
 */
const askGrader = `<qti-set-outcome-value identifier="API_RESPONSE"><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://grader.example/ap-essay"><qti-variable identifier="RESPONSE"/></qti-custom-operator></qti-set-outcome-value>`;

/**
 * An outside grader's operator setting API_RESPONSE, with no operand, as most of the store's write
 * it.
 */
const askBareGrader = `<qti-set-outcome-value identifier="API_RESPONSE"><qti-custom-operator class="com.alpha-1edtech.ExternalApiScore" definition="https://grader.example/ap-essay"/></qti-set-outcome-value>`;

/**
 * An essay item: one string response, the declarations and rules given.
 *
 * @param declarations - Its outcome declarations.
 * @param rules - Its response processing's rules.
 * @returns The item's text.
 */
const essay = (declarations: string, rules: string): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="essay-1" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/>${declarations}<qti-item-body><qti-extended-text-interaction response-identifier="RESPONSE"/></qti-item-body><qti-response-processing>${rules}</qti-response-processing></qti-assessment-item>`;

/**
 * A gap match whose one gap takes two words, as TimeBack's store holds sorting items.
 */
const gapItem = `<qti-assessment-item xmlns="${ns}" identifier="sort" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="directedPair"><qti-correct-response><qti-value>W1 G</qti-value><qti-value>W2 G</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration><qti-item-body><qti-gap-match-interaction response-identifier="RESPONSE" max-associations="10"><qti-gap-text identifier="W1" match-max="1">W1</qti-gap-text><qti-gap-text identifier="W2" match-max="1">W2</qti-gap-text><p><qti-gap identifier="G" match-max="2"/></p></qti-gap-match-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/></qti-assessment-item>`;

/**
 * Each item, by the fallback it was drawn for, the item no fallback reads among them.
 */
const items = {
  "algebraic-equivalence-operands": item(
    response("single", "string", ["2x"]),
    textEntry,
    scoredIf(
      `<qti-custom-operator class="com.alpha-1edtech.AlgebraicEquivalence">${variable}<qti-correct identifier="RESPONSE"/></qti-custom-operator>`,
    ),
  ),
  "fractional-point": item(
    response("multiple", "point", ["3.5 -2", "-4 1.5", "0 -3"]),
    `<qti-portable-custom-interaction custom-interaction-type-identifier="urn:example:plot" module="plot" response-identifier="RESPONSE"><qti-interaction-markup/></qti-portable-custom-interaction>`,
    scoredIf(`<qti-match>${variable}<qti-correct identifier="RESPONSE"/></qti-match>`),
  ),
  "gap-capacity": gapItem,
  "later-response-if": item(
    response("single", "string", ["1000"]),
    textEntry,
    `<qti-response-condition>${branch("if", "1000", "1")}${branch("if", "1,000", "1")}<qti-response-else><qti-set-outcome-value identifier="SCORE">${literal("float", "0")}</qti-set-outcome-value></qti-response-else></qti-response-condition>`,
  ),
  "match-container-member": item(
    response("multiple", "identifier", ["A", "B"]),
    choices(4),
    scoredIf(
      `<qti-and>${one("A")}${one("B")}<qti-not>${one("C")}</qti-not><qti-not>${one("D")}</qti-not></qti-and>`,
    ),
  ),
  "member-single-container": item(
    response("single", "identifier", ["B"]),
    choices(1),
    scoredIf(`<qti-member>${literal("identifier", "B")}${variable}</qti-member>`),
  ),
  none: item(
    response("single", "identifier", ["B"]),
    choices(1),
    scoredIf(`<qti-match>${variable}<qti-correct identifier="RESPONSE"/></qti-match>`),
  ),
  "numeric-match-literal": item(
    response("single", "float", ["21952"]),
    textEntry,
    scoredIf(
      `<qti-or><qti-match>${variable}<qti-correct identifier="RESPONSE"/></qti-match><qti-match>${variable}${literal("string", "21,952")}</qti-match></qti-or>`,
    ),
  ),
  "outside-grader": essay(
    `<qti-outcome-declaration identifier="API_RESPONSE" cardinality="record" base-type="string"><qti-default-value><qti-value/></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="FEEDBACK_VISIBILITY" cardinality="single" base-type="identifier"><qti-default-value><qti-value/></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="GENERATED_FEEDBACK" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-minimum="0" normal-maximum="1.0"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>`,
    `${askGrader}<qti-set-outcome-value identifier="SCORE"><qti-field-value field-identifier="score"><qti-variable identifier="API_RESPONSE"/></qti-field-value></qti-set-outcome-value><qti-set-outcome-value identifier="GENERATED_FEEDBACK"><qti-field-value field-identifier="feedback"><qti-variable identifier="API_RESPONSE"/></qti-field-value></qti-set-outcome-value><qti-set-outcome-value identifier="FEEDBACK_VISIBILITY"><qti-base-value base-type="identifier">VISIBLE</qti-base-value></qti-set-outcome-value>`,
  ),
  "outside-grader-no-operands": essay(
    `<qti-outcome-declaration identifier="API_RESPONSE" cardinality="record"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/>`,
    `${askBareGrader}<qti-set-outcome-value identifier="SCORE"><qti-field-value field-identifier="SCORE"><qti-variable identifier="API_RESPONSE"/></qti-field-value></qti-set-outcome-value>`,
  ),
  "rubric-essays": item(
    `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>1</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="GRADER_FEEDBACK" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="DRAW_1" cardinality="record" view="author"/>`,
    `<qti-rubric-block use="ext:criteria" view="scorer" id="AI_RUBRIC"><qti-content-body>Judge whether the sentence uses the word.</qti-content-body></qti-rubric-block><qti-extended-text-interaction response-identifier="RESPONSE"/>`,
    `<qti-response-condition><qti-response-if><qti-is-null><qti-custom-operator class="normalize-space" definition="tag:superbuilders.school,2026:qti/custom-operator/normalize-space"><qti-custom-operator class="markup-text" definition="tag:superbuilders.school,2026:qti/custom-operator/markup-text">${variable}</qti-custom-operator></qti-custom-operator></qti-is-null><qti-set-outcome-value identifier="SCORE">${literal("float", "0")}</qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="DRAW_1"><qti-custom-operator class="rubric-score" definition="tag:superbuilders.school,2026:qti/custom-operator/rubric-score">${variable}${literal("identifier", "AI_RUBRIC")}<qti-default identifier="MAXSCORE"/>${literal("integer", "1")}</qti-custom-operator></qti-set-outcome-value><qti-set-outcome-value identifier="SCORE"><qti-field-value field-identifier="score"><qti-variable identifier="DRAW_1"/></qti-field-value></qti-set-outcome-value><qti-set-outcome-value identifier="GRADER_FEEDBACK"><qti-field-value field-identifier="feedback"><qti-variable identifier="DRAW_1"/></qti-field-value></qti-set-outcome-value><qti-response-condition><qti-response-if><qti-is-null><qti-variable identifier="SCORE"/></qti-is-null><qti-set-outcome-value identifier="SCORE">${literal("float", "0")}</qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-else></qti-response-condition>`,
  ),
  "single-into-container-outcome": item(
    `${response("single", "identifier", ["B"])}<qti-outcome-declaration identifier="FEEDBACK_INLINE" cardinality="multiple" base-type="identifier"/>`,
    choices(1),
    `${scoredIf(`<qti-match>${variable}<qti-correct identifier="RESPONSE"/></qti-match>`)}<qti-set-outcome-value identifier="FEEDBACK_INLINE">${variable}</qti-set-outcome-value>`,
  ),
  "string-number-comparison": `<qti-assessment-item xmlns="${ns}" identifier="item-1" title="T" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"><qti-correct-response><qti-value>7</qti-value></qti-correct-response><qti-mapping default-value="0"><qti-map-entry map-key="7" mapped-value="1"/></qti-mapping></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="identifier"/><qti-item-body>${textEntry}</qti-item-body><qti-response-processing><qti-set-outcome-value identifier="SCORE"><qti-map-response identifier="RESPONSE"/></qti-set-outcome-value><qti-response-condition><qti-response-if><qti-gt>${variable}${literal("float", "5")}</qti-gt><qti-set-outcome-value identifier="FEEDBACK"><qti-base-value base-type="identifier">high</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-processing></qti-assessment-item>`,
  "text-entry-normalise": item(
    response("single", "string", ["  It’s  "]),
    textEntry,
    scoredIf(`<qti-match>${variable}<qti-correct identifier="RESPONSE"/></qti-match>`),
  ),
  "typed-number-reading, a keyless number box": item(
    response("single", "integer", [""]),
    textEntry,
    `${scoredIf(`<qti-match>${variable}${literal("integer", "7")}</qti-match>`)}<qti-set-outcome-value identifier="SCORE">${variable}</qti-set-outcome-value>`,
  ),
  "typed-number-reading, rules outside the processing": `<qti-assessment-item xmlns="${ns}" identifier="item-1" title="T" adaptive="false" time-dependent="false">${response("single", "float", ["6.0"])}<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body>${textEntry}</qti-item-body>${scoredIf(`<qti-match>${variable}${literal("float", "6.0")}</qti-match>`)}</qti-assessment-item>`,
  "unreadable-number-literal": item(
    response("single", "integer", ["39"]),
    textEntry,
    scoredIf(
      `<qti-or><qti-match>${variable}${literal("integer", "39")}</qti-match><qti-match>${variable}${literal("integer", "$39")}</qti-match></qti-or>`,
    ),
  ),
  "value-literal": item(
    response("single", "string", ["7"]),
    textEntry,
    scoredIf(`<qti-match>${variable}<qti-value base-type="string">7</qti-value></qti-match>`),
  ),
} as const;

/**
 * A text the codemod read, the test failing on a refusal.
 *
 * @param read - The reading.
 * @param xml - The text read.
 * @returns The text after the rules.
 */
const textOf = (read: CodemodRead, xml: string): string =>
  read.kind === "read" ? (read.codemodded?.xml ?? xml) : assert.fail(read.detail);

/**
 * The text repairs a converter may apply before the tree: the content rules alone, as a
 * converter writes them, or with the shims after them, as the entry reads.
 */
const readings = {
  content: (xml: string): string => textOf(codemodContent(xml), xml),
  timeBack: (xml: string): string => textOf(codemodTimeBack(xml), xml),
} as const;

/**
 * Every fallback of the tree, by id.
 */
const everyFallback: ReadonlySet<TreeFallbackId> = new Set(treeFallbacks.map(({ id }) => id));

/**
 * A tree's content as written text holds it: without places, adjacent character data joined and
 * empty runs dropped, as a reader of the written text would give it.
 *
 * @param element - The tree.
 * @returns Its content.
 */
const contentOf = (element: XmlElement): unknown => {
  const children: unknown[] = [];
  for (const child of element.children) {
    const last = children.at(-1);
    if (child.kind === "text") {
      if (child.value !== "") {
        if (typeof last === "string") {
          children[children.length - 1] = last + child.value;
        } else {
          children.push(child.value);
        }
      }
    } else {
      children.push(child.kind === "element" ? contentOf(child) : child.kind);
    }
  }

  return [element.namespace, element.local, element.attributes, children];
};

/**
 * A tree frozen throughout, so a fallback that rewrote it in place throws.
 *
 * @param node - The tree.
 * @returns It.
 */
const frozen = <Node extends XmlNode>(node: Node): Node => {
  if (node.kind === "element") {
    for (const child of node.children) {
      frozen(child);
    }

    for (const attribute of node.attributes) {
      Object.freeze(attribute);
    }

    Object.freeze(node.children);
    Object.freeze(node.attributes);
  }

  return Object.freeze(node);
};

describe("the TimeBack fallbacks as repairs", () => {
  it("return the tree itself exactly where they change nothing, after every prefix of the fallbacks, and repair nothing twice", () => {
    const fired = new Set<TreeFallbackId>();
    const wrong: string[] = [];
    const again: string[] = [];
    for (const [name, xml] of Object.entries(items)) {
      for (const [reading, read] of Object.entries(readings)) {
        let tree: XmlElement = frozen(rootOf(read(xml)));
        for (let pass = 1; pass <= 2; pass += 1) {
          for (const { apply, id } of treeFallbacks) {
            const next = frozen(apply(tree));
            const same = isDeepStrictEqual(contentOf(next), contentOf(tree));
            if ((next === tree) !== same) {
              wrong.push(
                `${id} on ${name} (${reading}, pass ${pass}): ${same ? "another object, its content the same" : "the same object, changed"}`,
              );
            }
            if (next !== tree) {
              fired.add(id);
              if (pass === 2) {
                again.push(`${id} on ${name} (${reading})`);
              }
            }

            tree = next;
          }
        }
      }
    }

    assert.deepStrictEqual(wrong, [], "a fallback that changed nothing but gave another object");
    assert.deepStrictEqual(again, [], "a fallback that changed its own repaired item again");
    assert.deepStrictEqual(
      [...everyFallback].filter((id) => !fired.has(id)),
      [],
      "a fallback no item changes, so the oracle never sees it fire",
    );
  });

  it("record the fallbacks that changed an item, in order, applying only those chosen", () => {
    const tree = rootOf(readings.content(items["numeric-match-literal"]));
    const all = repairedTree(tree, everyFallback);
    assert.deepStrictEqual(
      all.fired,
      ["numeric-match-literal", "typed-number-reading"],
      "a float text-entry response's literal, then its reading",
    );

    const none = repairedTree(rootOf(items.none), everyFallback);
    assert.deepStrictEqual(none.fired, []);

    const chosen = repairedTree(tree, new Set(["numeric-match-literal"]));
    assert.deepStrictEqual(chosen.fired, ["numeric-match-literal"]);
    assert.notStrictEqual(chosen.root, tree);
    assert.strictEqual(repairedTree(tree, new Set()).root, tree);
  });

  it("apply those chosen in the fallbacks' order, whatever order the choice lists them in", () => {
    const tree = rootOf(readings.content(items["outside-grader"]));
    const all = repairedTree(tree, everyFallback);
    assert.deepStrictEqual(all.fired, [
      "outside-grader-operands",
      "outside-grader-unread-default",
      "outside-grader-null-score",
    ]);

    const reversed = repairedTree(tree, new Set([...all.fired].toReversed()));
    assert.deepStrictEqual(reversed.fired, all.fired);
    assert.deepStrictEqual(reversed.root, all.root);

    const some = repairedTree(
      tree,
      new Set(["outside-grader-null-score", "outside-grader-operands"]),
    );
    assert.deepStrictEqual(some.fired, ["outside-grader-operands", "outside-grader-null-score"]);
  });
});

/**
 * A codemod entry, a text holding a reference past U+10FFFF, and the reference.
 */
interface PastLastCodePoint {
  readonly entry: (xml: string) => CodemodRead;
  readonly reference: string;
  readonly xml: string;
}

/**
 * Every entry over every text of the box: a reference one past U+10FFFF and far past it,
 * hexadecimal and decimal, in an attribute, in text and in a comment.
 */
const pastLastCodePoint = ((): readonly [PastLastCodePoint, ...PastLastCodePoint[]] => {
  const [first, ...rest] = ["&#x110000;", "&#1114112;", "&#99999999;", "&#xFFFFFFFFFF;"].flatMap(
    (reference) =>
      [
        `<qti-assessment-item xmlns="${ns}" identifier="i" title="${reference}"/>`,
        `<qti-assessment-item xmlns="${ns}" identifier="i" title="T"><qti-item-body><p>${reference}</p></qti-item-body></qti-assessment-item>`,
        `<qti-assessment-item xmlns="${ns}" identifier="i" title="T"><!-- ${reference} --></qti-assessment-item>`,
      ].flatMap((xml) =>
        [codemodContent, codemodShims, codemodTimeBack].map((entry): PastLastCodePoint => ({
          entry,
          reference,
          xml,
        })),
      ),
  );

  return first === undefined ? assert.fail("members") : [first, ...rest];
})();

describe("the codemod's entries", () => {
  it.effect(
    "refuse a text holding a character reference past U+10FFFF, wherever it stands, and never throw",
    (ctx) =>
      everyMember(
        ctx,
        {
          box: "a reference one past U+10FFFF and far past it, hexadecimal and decimal, in an attribute, in text and in a comment, read by each entry",
          members: pastLastCodePoint,
          oracle:
            "XML 1.0 §2.2 Char and §4.1 WFC Legal Character: no code point lies past U+10FFFF",
          suite: "processing/alpha/codemod-past-last-code-point",
        },
        ({ entry, reference, xml }) => {
          const read = entry(xml);
          assert.strictEqual(read.kind, "refused");
          assert.strictEqual(read.kind === "refused" ? read.offset : -1, xml.indexOf(reference));
        },
      ),
  );

  it("read a reference to U+10FFFF itself as any other text", () => {
    const read = codemodTimeBack(
      `<qti-assessment-item xmlns="${ns}" identifier="i" title="T"><qti-item-body><p>&#x10FFFF;</p></qti-item-body></qti-assessment-item>`,
    );
    assert.strictEqual(read.kind, "read");
  });
});
