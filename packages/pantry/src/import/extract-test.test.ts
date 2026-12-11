/**
 * The test-fact extractor (`#pantry/import/extract-test.ts`) against two independent oracles:
 * QTI 3.0.1's test structure on hand-written tests whose every fact is stated here by hand, and
 * the 1EdTech corpus's tests, each fact's `start` held to the element a naive recursive preorder
 * count of crust's own tree of the canonical text finds there, and its identifiers to that
 * element's attributes as crust read them.
 */
import { admitInMemory } from "#pantry/test/probe.ts";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it, layer } from "@effect/vitest";
import { Effect, Option, Result } from "effect";
import { canonicalize } from "@qti-pie/crust/canonical.ts";
import { readXml } from "@qti-pie/crust/read.ts";
import type { Child, Element, XmlDocument } from "@qti-pie/crust/tree.ts";
import { grammar } from "#pantry/grammar/production.ts";
import type { AdmittedDocument } from "#pantry/import/admit.ts";
import { testFactsOf } from "#pantry/import/extract-test.ts";
import { packageNameOf, textDigestOf } from "#pantry/import/extract.ts";
import type { ItemSummary, TestFacts } from "#pantry/import/extract-test.ts";
import { shredGrammarOf } from "#pantry/model/composed.ts";
import { shred } from "#pantry/model/shred.ts";
import { PackageLocation, readEntries } from "#pantry/package/read.ts";
import { materializeCorpus } from "#pantry/test/fixtures.ts";
import { PackagePath } from "#pantry/qti/limits.ts";

const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";
const shredGrammar = shredGrammarOf(grammar);

/**
 * Read a document as admission stores it: read, canonicalized, read again and shredded.
 */
const documentOf = (path: string, bytes: Uint8Array) =>
  Effect.gen(function* document() {
    const read = yield* readXml(bytes);
    const canonical = Result.getOrThrow(canonicalize(read));
    const again = yield* readXml(canonical);
    const tree = yield* shred(again, shredGrammar);

    return {
      crust: again,
      document: {
        identifier: "",
        path: PackagePath.make(path),
        root: "test",
        text: new TextDecoder().decode(canonical),
        tree,
      } satisfies AdmittedDocument,
    };
  });

/**
 * An item summary with every trait false.
 */
const plain = (identifier: string): ItemSummary => ({
  adaptive: false,
  autoplay: false,
  fileDeclaration: false,
  hasTemplateProcessing: false,
  identifier,
  partialCredit: false,
  unscored: false,
  upload: false,
});

/**
 * The facts' rows without their package and path, every bigint written as a number and every
 * digest as its hex, for a comparison stated by hand.
 */
const plainRows = (rows: readonly object[]) =>
  rows.map((row) =>
    Object.fromEntries(
      Object.entries(row)
        .filter(([key]) => key !== "package" && key !== "path")
        .map(([key, value]: readonly [string, unknown]): readonly [string, unknown] => [
          key,
          typeof value === "bigint"
            ? Number(value)
            : value instanceof Uint8Array
              ? value.toHex()
              : value,
        ]),
    ),
  );

/**
 * The package the hand-written tests are read under: any name serves, the extractor stamping it on
 * every row as given, so a digest of a fixed text.
 */
const pkg = textDigestOf("p");

/**
 * Another package's name, as a `qti-package:` href writes it: any digest's 64 hex digits.
 */
const other = textDigestOf("other").toHex();

describe("testFactsOf on hand-written tests (QTI 3.0.1 §4.4, §5.159, Table 7.19, Table 7.40)", () => {
  it.effect(
    "states each fact of a one-part test, nested sections and an item ref's own traits, each element's start its place in a test written with no whitespace between elements: 1 test, 2 time-limits, 3 part, 4 session control, 5 S1, 6 ordering, 7 ref A, 8 S2, 9 ref B",
    () =>
      Effect.gen(function* oneParts() {
        const xml = `<qti-assessment-test xmlns="${asi}" identifier="T" title="T"><qti-time-limits max-time="600" min-time="10" allow-late-submission="true"/><qti-test-part identifier="P1" navigation-mode="linear" submission-mode="individual" title="Part one"><qti-item-session-control max-attempts="1" allow-skipping="true" show-feedback="false"/><qti-assessment-section identifier="S1" title="S1" visible="true"><qti-ordering shuffle="true"/><qti-assessment-item-ref identifier="A" href="../items/a.xml"/><qti-assessment-section identifier="S2" title="S2" visible="true"><qti-assessment-item-ref identifier="B" href="../items/b.xml"/></qti-assessment-section></qti-assessment-section></qti-test-part></qti-assessment-test>`;
        const { document } = yield* documentOf("tests/t.xml", new TextEncoder().encode(xml));
        const items = new Map([
          ["items/a.xml", { ...plain("A"), adaptive: true }],
          ["items/b.xml", plain("B")],
        ]);
        const facts = testFactsOf(document, {
          itemOf: (path) => Option.fromUndefinedOr(items.get(path)),
          package: pkg,
          usageDataRootOf: () => Option.none(),
        });

        assert.deepStrictEqual(plainRows(facts.TestRoot), [
          { parts: 1, root: "test", start: 1, test: "T" },
        ]);
        assert.deepStrictEqual(plainRows(facts.Scope), [
          { scopeKind: "test", start: 1 },
          { scopeKind: "part", start: 3 },
          { scopeKind: "section", start: 5 },
          { scopeKind: "section", start: 8 },
          { scopeKind: "member", start: 7 },
          { scopeKind: "member", start: 9 },
        ]);
        assert.deepStrictEqual(plainRows(facts.TestPart), [
          {
            navigation: "linear",
            ordinal: 0,
            part: "P1",
            parts: 1,
            scopeKind: "part",
            start: 3,
            submission: "individual",
          },
        ]);
        assert.deepStrictEqual(plainRows(facts.TestIdentifier), [
          { identifier: "P1", scopeKind: "part", start: 3 },
          { identifier: "S1", scopeKind: "section", start: 5 },
          { identifier: "S2", scopeKind: "section", start: 8 },
          { identifier: "A", scopeKind: "member", start: 7 },
          { identifier: "B", scopeKind: "member", start: 9 },
        ]);
        assert.deepStrictEqual(plainRows(facts.TestPartTitle), [{ start: 3, title: "Part one" }]);
        assert.deepStrictEqual(plainRows(facts.Section), [
          { identifier: "S1", ordinal: 0, part: 3, scopeKind: "section", start: 5 },
          { identifier: "S2", ordinal: 0, part: 3, scopeKind: "section", start: 8 },
        ]);
        assert.deepStrictEqual(plainRows(facts.Subsection), [{ parent: 5, section: 8 }]);
        assert.deepStrictEqual(plainRows(facts.SectionShuffle), [{ section: 5 }]);
        assert.deepStrictEqual(plainRows(facts.TestMember), [
          {
            document: "items/a.xml",
            item: "A",
            itemPackage: pkg.toHex(),
            k: 0,
            kind: "itemRef",
            name: "href",
            part: 3,
            root: "item",
            scopeKind: "member",
            section: 5,
            start: 7,
          },
          {
            document: "items/b.xml",
            item: "B",
            itemPackage: pkg.toHex(),
            k: 1,
            kind: "itemRef",
            name: "href",
            part: 3,
            root: "item",
            scopeKind: "member",
            section: 8,
            start: 9,
          },
        ]);
        assert.deepStrictEqual(plainRows(facts.ItemRefSection), [
          { identifier: "S1", section: 5, start: 7 },
          { identifier: "S2", section: 8, start: 9 },
          { identifier: "S1", section: 5, start: 9 },
        ]);
        assert.deepStrictEqual(plainRows(facts.ItemRefTrait), [{ start: 7, trait: "adaptive" }]);
        assert.deepStrictEqual(plainRows(facts.MaxTime), [{ scope: 1, seconds: 600 }]);
        assert.deepStrictEqual(plainRows(facts.MinTime), [{ scope: 1, seconds: 10 }]);
        assert.deepStrictEqual(plainRows(facts.LateSubmission), [{ scope: 1 }]);
        assert.deepStrictEqual(plainRows(facts.SessionControl), [
          { scope: 3, setting: "allow-skipping", value: true },
          { scope: 3, setting: "show-feedback", value: false },
        ]);
        assert.deepStrictEqual(plainRows(facts.MaxAttempts), [{ attempts: 1, scope: 3 }]);
        assert.deepStrictEqual(plainRows(facts.UndeliverableTest), [
          { rule: "test-shuffle-nested-section" },
        ]);
        assert.deepStrictEqual(facts.foreign, []);
      }),
  );

  it.effect("judges each test-local undelivered rule a two-part test breaks", () =>
    Effect.gen(function* twoParts() {
      const xml = `<qti-assessment-test xmlns="${asi}" identifier="T2" title="T2"><qti-time-limits max-time="0"/><qti-test-part identifier="P1" navigation-mode="nonlinear" submission-mode="simultaneous"><qti-time-limits max-time="20" min-time="30"/><qti-assessment-section identifier="S1" title="S1" visible="true"><qti-item-session-control validate-responses="true" allow-comment="true" max-attempts="3"/><qti-selection select="1" with-replacement="true"/><qti-assessment-item-ref identifier="X" href="qti-package:${other}/items/x.xml"><qti-item-session-control max-attempts="0"/></qti-assessment-item-ref><qti-assessment-item-ref identifier="Y" href="https://example.org/y.xml"/></qti-assessment-section></qti-test-part><qti-test-part identifier="P2" navigation-mode="linear" submission-mode="individual"><qti-assessment-section identifier="S2" title="S2" visible="true"><qti-assessment-item-ref identifier="Z" href="z.xml"/></qti-assessment-section></qti-test-part></qti-assessment-test>`;
      const { document } = yield* documentOf("t.xml", new TextEncoder().encode(xml));
      const facts: TestFacts = testFactsOf(document, {
        itemOf: (path) => (path === "z.xml" ? Option.some(plain("Z")) : Option.none()),
        package: pkg,
        usageDataRootOf: () => Option.none(),
      });

      assert.deepStrictEqual(
        facts.UndeliverableTest.map(({ rule }) => rule),
        [
          "test-allow-comment",
          "test-both-root-and-part-time-limits",
          "test-item-ref-control-outside-individual",
          "test-item-ref-unresolved",
          "test-max-attempts-value",
          "test-max-time-bound",
          "test-min-exceeds-max-time",
          "test-multipart-root-time-limits",
          "test-selection-with-replacement",
          "test-undelivered-element",
          "test-unlimited-attempts-outside-individual",
          "test-validate-responses-outside-individual",
        ],
      );
      assert.deepStrictEqual(
        facts.TestMember.map(({ document: target, item, itemPackage, k }) => [
          item,
          itemPackage.toHex(),
          target,
          Number(k),
        ]),
        [
          ["X", other, "items/x.xml", 0],
          ["Z", pkg.toHex(), "z.xml", 1],
        ],
      );
      assert.deepStrictEqual(
        facts.foreign.map(({ itemPackage, itemPath, path }) => [
          itemPackage.toHex(),
          itemPath,
          path,
        ]),
        [[other, "items/x.xml", "t.xml"]],
      );
      assert.deepStrictEqual(
        facts.TestPart.map(({ ordinal, part }) => [part, Number(ordinal)]),
        [
          ["P1", 0],
          ["P2", 1],
        ],
      );
      assert.deepStrictEqual(
        plainRows(facts.TestRoot).map(({ parts }) => parts),
        [2],
      );
      assert.deepStrictEqual(
        plainRows(facts.MaxAttempts),
        [{ attempts: 3, scope: 5 }],
        "max-attempts 3 at S1 is a limit; X's 0 is unlimited, no MaxAttempts row",
      );
      assert.deepStrictEqual(facts.ItemRefTrait, []);
    }),
  );
});

/**
 * Number a crust tree's nodes in preorder by recursion, the document node 0, each child of the
 * document and of every element one node and no attribute a node: the oracle of every `start`.
 */
const elementsByStart = (document: XmlDocument): ReadonlyMap<number, Element> => {
  const found = new Map<number, Element>();
  let next = 1;
  const visit = (node: Child): void => {
    const start = next;
    next += 1;
    if (node.kind === "element") {
      found.set(start, node);
      node.children.forEach(visit);
    }
  };
  for (const node of document.prolog) {
    if (node.kind === "doctype") {
      next += 1;
    } else {
      visit(node);
    }
  }
  visit(document.root);
  document.epilog.forEach(visit);

  return found;
};

layer(NodeServices.layer, { excludeTestServices: true })("testFactsOf over the corpus", (suite) => {
  suite.effect("each fact's start names the element it describes in every corpus test", () =>
    Effect.gen(function* corpus() {
      const packages = yield* materializeCorpus();
      let tests = 0;
      let members = 0;
      for (const { dir } of packages) {
        const entries = yield* Effect.orDie(readEntries(PackageLocation.Directory({ path: dir })));
        const admitted = yield* Effect.option(admitInMemory(entries));
        if (Option.isNone(admitted)) {
          continue;
        }
        const named = packageNameOf(admitted.value);

        const items = new Set<string>(
          admitted.value.documents.filter(({ root }) => root === "item").map(({ path }) => path),
        );
        for (const document of admitted.value.documents) {
          if (document.root !== "test") {
            continue;
          }

          const entry = document;
          tests += 1;
          const facts = testFactsOf(document, {
            itemOf: (path) => (items.has(path) ? Option.some(plain("")) : Option.none()),
            package: named,
            usageDataRootOf: () => Option.none(),
          });
          const crust = yield* readXml(new TextEncoder().encode(document.text));
          const elements = elementsByStart(crust);
          const at = (start: bigint): Element | undefined => elements.get(Number(start));
          const id = (start: bigint): string | undefined =>
            at(start)
              ?.attributes.find(({ local }) => local === "identifier")
              ?.value.trim();

          for (const { start, test } of facts.TestRoot) {
            assert.strictEqual(at(start)?.local, "qti-assessment-test", entry.path);
            assert.strictEqual(id(start), test, entry.path);
          }

          for (const { ordinal, part, start } of facts.TestPart) {
            assert.strictEqual(at(start)?.local, "qti-test-part", entry.path);
            assert.strictEqual(id(start), part, entry.path);
            assert.strictEqual(
              Number(ordinal),
              facts.TestPart.findIndex((row) => row.start === start),
            );
          }

          for (const { identifier, part, start } of facts.Section) {
            assert.strictEqual(at(start)?.local, "qti-assessment-section", entry.path);
            assert.strictEqual(id(start), identifier, entry.path);
            assert.strictEqual(at(part)?.local, "qti-test-part", entry.path);
          }

          facts.TestMember.forEach(({ item, k, section, start }, index) => {
            members += 1;
            assert.strictEqual(at(start)?.local, "qti-assessment-item-ref", entry.path);
            assert.strictEqual(id(start), item, entry.path);
            assert.strictEqual(Number(k), index);
            const member = at(start);
            assert.isDefined(member, entry.path);
            assert.include(at(section)?.children ?? [], member, entry.path);
          });

          for (const scope of facts.MaxTime.map(({ scope: held }) => held).concat(
            facts.MinTime.map(({ scope: held }) => held),
          )) {
            assert.isTrue(
              at(scope)?.children.some(
                (child) => child.kind === "element" && child.local === "qti-time-limits",
              ),
              entry.path,
            );
          }

          for (const scope of facts.SessionControl.map(({ scope: held }) => held).concat(
            facts.MaxAttempts.map(({ scope: held }) => held),
          )) {
            assert.isTrue(
              at(scope)?.children.some(
                (child) => child.kind === "element" && child.local === "qti-item-session-control",
              ),
              entry.path,
            );
          }
        }
      }

      assert.isAbove(tests, 0);
      assert.isAbove(members, 0);
    }),
  );

  it.effect(
    "admits an adaptive section whose usage-data ref names a ud:usageData document, and refuses one whose target is another root or a metadata ref (QTI 3.0.1 §5.3.4)",
    () =>
      Effect.gen(function* usageData() {
        const testOf = (refs: string) =>
          `<qti-assessment-test xmlns="${asi}" identifier="T" title="T"><qti-test-part identifier="P" navigation-mode="linear" submission-mode="individual"><qti-assessment-section identifier="S" title="S" visible="true"><qti-adaptive-selection><qti-adaptive-engine-ref identifier="e" href="urn:engine"/><qti-adaptive-settings-ref identifier="s" href="settings.xml"/>${refs}</qti-adaptive-selection><qti-assessment-item-ref identifier="A" href="a.xml"/></qti-assessment-section></qti-test-part></qti-assessment-test>`;
        const rulesOf = (refs: string, root: string) =>
          Effect.map(documentOf("t.xml", new TextEncoder().encode(testOf(refs))), ({ document }) =>
            testFactsOf(document, {
              itemOf: (path) => (path === "a.xml" ? Option.some(plain("A")) : Option.none()),
              package: pkg,
              usageDataRootOf: (path) => (path === "usage.xml" ? Option.some(root) : Option.none()),
            }).UndeliverableTest.map(({ rule }) => rule),
          );
        const usage = '<qti-usagedata-ref identifier="u" href="usage.xml"/>';
        const ud = "{http://www.imsglobal.org/xsd/imsqti_usagedata_v3p0}usageData";

        assert.deepStrictEqual(yield* rulesOf(usage, ud), []);
        assert.deepStrictEqual(yield* rulesOf(usage, "{}usagedata"), ["test-adaptive-refused"]);
        assert.deepStrictEqual(
          yield* rulesOf(`${usage}<qti-metadata-ref identifier="m" href="usage.xml"/>`, ud),
          ["test-adaptive-refused"],
        );
      }),
  );
});
