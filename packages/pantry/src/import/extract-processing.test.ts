import { assert, describe, it } from "@effect/vitest";
import { readFileSync } from "node:fs";
import { Effect, Result } from "effect";
import { canonicalize } from "@qti-pie/crust/canonical.ts";
import { readXml } from "@qti-pie/crust/read.ts";
import type { Child } from "@qti-pie/crust/tree.ts";
import { grammar } from "#pantry/grammar/production.ts";
import type { AdmittedDocument } from "#pantry/import/admit.ts";
import { processingFactsOf } from "#pantry/import/extract-processing.ts";
import { textDigestOf } from "#pantry/import/extract.ts";
import { shredGrammarOf } from "#pantry/model/composed.ts";
import { shred } from "#pantry/model/shred.ts";
import { PackagePath } from "#pantry/qti/limits.ts";

/**
 * The QTI 3 ASI namespace.
 */
const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * The package every case is read under: any name serves, the extractor stamping it on every row
 * as given, so a digest of a fixed text.
 */
const pkg = textDigestOf("processing");

/**
 * The grammar shred reads a document by.
 */
const shredGrammar = shredGrammarOf(grammar);

/**
 * Read a document as admission keeps it: its canonical text (Canonical XML 1.0 of crust's tree)
 * read again and shredded, the tree every fact is extracted from. Admission's own entry
 * (`admitEntries`) is not called here, so a case judges the extractor alone.
 *
 * @param type - The document's resource type.
 * @param text - The document's text.
 * @returns The admitted document.
 */
const admitted = (type: string, text: string) =>
  Effect.gen(function* read() {
    const canonical = new TextDecoder().decode(
      Result.getOrThrow(canonicalize(yield* readXml(new TextEncoder().encode(text)))),
    );
    const tree = yield* shred(yield* readXml(new TextEncoder().encode(canonical)), shredGrammar);

    return {
      identifier: "",
      path: PackagePath.make("doc.xml"),
      root: type === "imsqti_test_xmlv3p0" ? "test" : "item",
      text: canonical,
      tree,
    } satisfies AdmittedDocument;
  }).pipe(Effect.orDie);

/**
 * The ledger's essay item at c94de380 (`grading/unscored.test.ts`): one `rubric-score` call in
 * response processing over a response, two literals and a null. Its nodes in document order, the
 * document node 0: the root 1, the line feed after its start tag 2, the three declarations 3 to
 * 5, the body 6 and its interaction 7, response processing 8, the set 9, the operator 10, the
 * variable 11, the base values 12 (text 13) and 14 (text 15), the null 16, the second set 17, its
 * field value 18 and variable 19, and the line feed before the root's end 20.
 */
const essay = `<qti-assessment-item xmlns="${asi}" identifier="essay" title="Essay" adaptive="false" time-dependent="false">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="2"/><qti-outcome-declaration identifier="GRADE" cardinality="record" view="author"/><qti-item-body><qti-extended-text-interaction response-identifier="RESPONSE"/></qti-item-body><qti-response-processing><qti-set-outcome-value identifier="GRADE"><qti-custom-operator class="rubric-score" definition="https://qti-pie.dev/operators/rubric-score"><qti-variable identifier="RESPONSE"/><qti-base-value base-type="identifier">essay</qti-base-value><qti-base-value base-type="integer">1</qti-base-value><qti-null/></qti-custom-operator></qti-set-outcome-value><qti-set-outcome-value identifier="SCORE"><qti-field-value field-identifier="score"><qti-variable identifier="GRADE"/></qti-field-value></qti-set-outcome-value></qti-response-processing>
</qti-assessment-item>`;

/**
 * The preorder position of the first element of a local name in a canonical text, counted by a
 * recursion of its own over crust's tree: the document node 0, then every node of the prolog, the
 * root and the epilog in document order, an attribute none.
 *
 * @param text - The canonical text.
 * @param local - The element's local name.
 * @returns Its position.
 */
const startOf = (text: string, local: string): bigint => {
  const document = Effect.runSync(Effect.orDie(readXml(new TextEncoder().encode(text))));
  let next = 0n;
  let found: bigint | undefined;
  const visit = (node: Child): void => {
    next += 1n;
    if (node.kind === "element") {
      if (found === undefined && node.local === local) {
        found = next;
      }

      node.children.forEach(visit);
    }
  };
  const family: Child[] = [
    ...document.prolog.flatMap((node) => (node.kind === "doctype" ? [] : [node])),
    document.root,
    ...document.epilog,
  ];
  family.forEach(visit);
  if (found === undefined) {
    throw new Error(`no ${local} in the text`);
  }

  return found;
};

describe("import/extract-processing.ts", () => {
  it.effect("reads the essay's custom operator, its four operands and their types", () =>
    Effect.gen(function* essayCase() {
      const facts = processingFactsOf(yield* admitted("imsqti_item_xmlv3p0", essay), pkg);
      const at = { package: pkg, path: "doc.xml" };

      assert.deepStrictEqual(facts.CustomOperatorCall, [
        {
          ...at,
          className: "rubric-score",
          elementChildren: 4n,
          hasOpenAttribute: false,
          language: "response",
          start: 10n,
        },
      ]);
      const operand = { ...at, allMembersBaseValue: false, operator: 10n };
      assert.deepStrictEqual(facts.CustomOperatorOperand, [
        {
          ...operand,
          baseType: "string",
          cardinality: "single",
          kind: "variable",
          rank: 1n,
          start: 11n,
        },
        {
          ...operand,
          baseType: "identifier",
          cardinality: "single",
          kind: "baseValue",
          rank: 2n,
          start: 12n,
        },
        {
          ...operand,
          baseType: "integer",
          cardinality: "single",
          kind: "baseValue",
          rank: 3n,
          start: 14n,
        },
        { ...operand, baseType: "any", cardinality: "unknown", kind: "null", rank: 4n, start: 16n },
      ]);
      assert.deepStrictEqual(facts.OperandVariable, [
        { ...at, identifier: "RESPONSE", kind: "variable", operator: 10n, rank: 1n },
      ]);
      assert.deepStrictEqual(facts.OperandLiteral, [
        { ...at, kind: "baseValue", operator: 10n, rank: 2n, text: "essay" },
        { ...at, kind: "baseValue", operator: 10n, rank: 3n, text: "1" },
      ]);
      assert.deepStrictEqual(facts.CustomOperatorDefinition, [
        { ...at, definition: "https://qti-pie.dev/operators/rubric-score", start: 10n },
      ]);
      assert.deepStrictEqual(facts.RubricBlockView, []);
      assert.deepStrictEqual(facts.ScorerRubric, []);
    }),
  );

  it.effect(
    "types a container and a built-in, carries template processing's language, and reads an open attribute",
    () =>
      Effect.gen(function* outcomeCase() {
        const item = `<qti-assessment-item xmlns="${asi}" xmlns:x="urn:x" identifier="i" title="I" adaptive="false" time-dependent="false"><qti-template-declaration identifier="OUT" cardinality="single" base-type="string"/><qti-template-processing><qti-set-template-value identifier="OUT"><qti-custom-operator class="c" x:extra="1"><qti-multiple><qti-base-value base-type="integer">1</qti-base-value><qti-base-value base-type="integer">2</qti-base-value></qti-multiple><qti-variable identifier="duration"/><qti-default identifier="OUT"/></qti-custom-operator></qti-set-template-value></qti-template-processing></qti-assessment-item>`;
        const facts = processingFactsOf(yield* admitted("imsqti_item_xmlv3p0", item), pkg);
        const at = { package: pkg, path: "doc.xml" };

        assert.deepStrictEqual(
          facts.CustomOperatorCall,
          [
            {
              ...at,
              className: "c",
              elementChildren: 3n,
              hasOpenAttribute: true,
              language: "template",
              start: 5n,
            },
          ],
          "node positions: root 1, template declaration 2, template processing 3, set 4, operator 5, multiple 6, base values 7 (text 8) and 9 (text 10), variable 11 (the built-in duration), default 12",
        );
        assert.deepStrictEqual(
          facts.CustomOperatorOperand.map(
            ({ allMembersBaseValue, baseType, cardinality, kind, rank }) => [
              rank,
              kind,
              baseType,
              cardinality,
              allMembersBaseValue,
            ],
          ),
          [
            [1n, "multiple", "integer", "multiple", true],
            [2n, "variable", "float", "single", false],
            [3n, "default", "string", "single", false],
          ],
          "QTI 3.0.1 §2.2.2.1: duration is the item’s built-in single float",
        );
        assert.deepStrictEqual(
          facts.OperandVariable.map(({ identifier }) => identifier),
          ["duration"],
        );
        assert.deepStrictEqual(facts.OperandLiteral, []);
        assert.deepStrictEqual(facts.CustomOperatorDefinition, []);
      }),
  );

  it.effect("reads an item's rubric blocks: each view, a sole view, and a scorer rubric", () =>
    Effect.gen(function* rubricCase() {
      const item = `<qti-assessment-item xmlns="${asi}" identifier="i" title="I" adaptive="false" time-dependent="false"><qti-item-body><qti-rubric-block id="r1" use="scoring" view="scorer"><qti-content-body><p>a</p></qti-content-body></qti-rubric-block><qti-rubric-block id="r2" use="scoring" view="candidate scorer"><qti-content-body><p>b</p></qti-content-body></qti-rubric-block></qti-item-body></qti-assessment-item>`;
      const facts = processingFactsOf(yield* admitted("imsqti_item_xmlv3p0", item), pkg);
      const at = { package: pkg, path: "doc.xml", scope: 1n };

      assert.deepStrictEqual(
        facts.RubricBlockView,
        [
          { ...at, soleView: true, start: 3n, view: "scorer" },
          { ...at, soleView: false, start: 7n, view: "candidate" },
          { ...at, soleView: false, start: 7n, view: "scorer" },
        ],
        "node positions: root 1, body 2, the first block 3, its content body 4, p 5 and text 6, the second block 7, its content body 8, p 9 and text 10",
      );
      assert.deepStrictEqual(facts.ScorerRubric, [
        { id: "r1", package: pkg, path: "doc.xml", start: 3n, use: "scoring", view: "scorer" },
        { id: "r2", package: pkg, path: "doc.xml", start: 7n, use: "scoring", view: "scorer" },
      ]);
    }),
  );

  it.effect("scopes a test's rubric block to the section that holds it", () =>
    Effect.gen(function* testRubricCase() {
      const test = `<qti-assessment-test xmlns="${asi}" identifier="T" title="T"><qti-test-part identifier="P" navigation-mode="linear" submission-mode="individual"><qti-assessment-section identifier="S" title="S" visible="true"><qti-rubric-block view="candidate"><qti-content-body><p>c</p></qti-content-body></qti-rubric-block><qti-assessment-item-ref identifier="item" href="https://example.org/item.xml"/></qti-assessment-section></qti-test-part></qti-assessment-test>`;
      const facts = processingFactsOf(yield* admitted("imsqti_test_xmlv3p0", test), pkg);

      assert.deepStrictEqual(
        facts.RubricBlockView,
        [
          {
            package: pkg,
            path: "doc.xml",
            scope: 3n,
            soleView: true,
            start: 4n,
            view: "candidate",
          },
        ],
        "node positions: root 1, part 2, section 3, the block 4, its content body 5, p 6 and text 7, the item ref 8",
      );
      assert.deepStrictEqual(facts.ScorerRubric, []);
    }),
  );

  it.effect("reads the custom operator of pantry's valid response-processing fixture", () =>
    Effect.gen(function* fixtureCase() {
      const text = readFileSync(
        new URL("../test/fixtures/processing/valid/response.xml", import.meta.url),
        "utf8",
      );
      const document = yield* admitted("imsqti_item_xmlv3p0", text);
      const facts = processingFactsOf(document, pkg);
      const at = { package: pkg, path: "doc.xml" };
      const operator = startOf(document.text, "qti-custom-operator");
      assert.deepStrictEqual(
        facts.CustomOperatorCall,
        [
          {
            ...at,
            className: "com.example.Operator",
            elementChildren: 1n,
            hasOpenAttribute: false,
            language: "response",
            start: operator,
          },
        ],
        "response.xml:127-129: one operator in response processing over COUNT, declared at :13 a single integer outcome",
      );
      assert.deepStrictEqual(facts.CustomOperatorOperand, [
        {
          ...at,
          allMembersBaseValue: false,
          baseType: "integer",
          cardinality: "single",
          kind: "variable",
          operator,
          rank: 1n,
          start: operator + 2n,
        },
      ]);
      assert.deepStrictEqual(facts.OperandVariable, [
        { ...at, identifier: "COUNT", kind: "variable", operator, rank: 1n },
      ]);
      assert.deepStrictEqual(facts.CustomOperatorDefinition, [
        { ...at, definition: "https://example.org/operators/custom", start: operator },
      ]);
    }),
  );
});
