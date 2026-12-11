/**
 * The upload refuses an item some rendering of which would print more text than plate's `<Item>`
 * writes (plate's "Printed text bound", `PrintedTextTooLarge`), and admits one at the limit.
 *
 * Each item prints a template variable its template processing fills with `qti-repeat`: `members`
 * copies of a 100-character string, printed with the default delimiter `;`, so its text is `101 ×
 * members − 1` characters. At 9,901 members that is 1,000,000, the most one printed text holds; at
 * 9,902 it is 1,000,101. Printed 16 times, the at-limit variable is 16,000,000 characters in all,
 * within plate's output budget of 16,777,216; 17 times, 17,000,000, past it.
 *
 * The oracle is the delivery itself, independent of the gate's bound: the item compiled and taken
 * by `@qti-pie/processing` (`compileItem`, `takeItem`), its record shown to plate's `redact`, and
 * the redacted body's printed text measured, against `<Item>`'s refusal (the redacted item's
 * `unprinted`, which `<Item>` throws `OutputTooLarge` from). Every item the gate refuses is one the
 * delivery cannot show, and every item it admits is one the delivery shows whole.
 *
 * @module
 */
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { noSupports } from "@qti-pie/afa-pnp/supports.ts";
import { readXml } from "@qti-pie/crust/read.ts";
import { acceptedItem, openAdmitted, redact } from "@qti-pie/plate";
import type { Redacted } from "@qti-pie/plate";
import { readPackageInMemory } from "@qti-pie/pantry/test/admission.ts";
import { PackageLocation } from "@qti-pie/pantry/package/read.ts";
import { StoredName } from "@qti-pie/pantry/qti/limits.ts";
import {
  compileItem,
  compileTest,
  gradeSitting,
  noFed,
  noRubrics,
  takeItem,
} from "@qti-pie/processing";
import { numbered } from "@qti-pie/processing/testing.ts";
import { Effect, FileSystem, Option, Result } from "effect";
import { digestOf } from "#ledger/grading/programs.ts";
import { publishInputOf } from "#ledger/publication.ts";
import type { ForeignReads } from "#ledger/publication.ts";

/**
 * The item's document, at the package's root.
 */
const ITEM = "printed.xml";

/**
 * The most characters one printed text holds, which `<Item>` and `<Rubric>` refuse a text past
 * (`OutputTooLarge`, `RubricOutputTooLarge`; specimen's RR4 shows `<Rubric>` refusing past it).
 */
const oneText = 1_000_000;

/**
 * The test's document, at the package's root.
 */
const TEST = "rubric.xml";

/**
 * The string the template variable repeats, 100 characters.
 */
const repeated = "x".repeat(100);

/**
 * An item whose template variable `T` holds `members` copies of {@link repeated}, printed `slots`
 * times in its body, with a choice the candidate answers so its processing compiles.
 *
 * @param members - The copies `qti-repeat` makes.
 * @param slots - The printed variables that print it.
 * @returns The item's document.
 */
const itemXmlOf = (members: number, slots: number) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="printed" title="Printed" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-template-declaration identifier="T" cardinality="ordered" base-type="string"/><qti-template-processing><qti-set-template-value identifier="T"><qti-repeat number-repeats="${String(members)}"><qti-base-value base-type="string">${repeated}</qti-base-value></qti-repeat></qti-set-template-value></qti-template-processing><qti-item-body><div>${'<p><qti-printed-variable identifier="T"/></p>'.repeat(slots)}</div><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">A</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice></qti-choice-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/></qti-assessment-item>`;

/**
 * The manifest of a package of the one item.
 *
 * @param pkg - The package's name, its manifest's identifier too.
 * @param withTest - Whether the package holds {@link TEST} too.
 * @returns The manifest.
 */
const manifestXmlOf = (pkg: string, withTest: boolean) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${pkg}"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="item" type="imsqti_item_xmlv3p0" href="${ITEM}"><file href="${ITEM}"/></resource>${withTest ? `<resource identifier="test" type="imsqti_test_xmlv3p0" href="${TEST}"><file href="${TEST}"/><dependency identifierref="item"/></resource>` : ""}</resources></manifest>`;

/**
 * The package of the one item, read under its name from a folder of the scope's.
 *
 * @param pkg - The package's name.
 * @param xml - The item's document.
 * @param testXml - The test's document, none for a package of the item alone.
 * @returns The read package.
 */
const packageOf = (pkg: string, xml: string, testXml: Option.Option<string>) =>
  Effect.gen(function* readOne() {
    const fs = yield* FileSystem.FileSystem;
    const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${pkg}-` });
    yield* fs.writeFileString(`${dir}/imsmanifest.xml`, manifestXmlOf(pkg, Option.isSome(testXml)));
    yield* fs.writeFileString(`${dir}/${ITEM}`, xml);
    if (Option.isSome(testXml)) {
      yield* fs.writeFileString(`${dir}/${TEST}`, testXml.value);
    }

    return yield* readPackageInMemory(
      PackageLocation.Directory({ path: dir }),
      StoredName.make(pkg),
    );
  });

/**
 * The characters of text a redacted body holds outside its interactions: every printed variable's
 * text, which is all the text the items' bodies hold there.
 *
 * @param nodes - The redacted body.
 * @returns The characters.
 */
const textIn = (nodes: Redacted["body"]): number =>
  nodes.reduce((n, node) => {
    if (node.kind === "text") {
      return n + node.text.length;
    }

    return node.kind === "container" || node.kind === "element" ? n + textIn(node.children) : n;
  }, 0);

/**
 * The delivery's own rendering of an item: compiled, taken under a seed, and redacted from the
 * take's template values.
 *
 * @param xml - The item's document.
 * @returns The printed text the page holds, none where `<Item>` refuses it, and the limit it
 *   refuses it by, if any.
 */
const deliveredOf = (xml: string) =>
  Effect.gen(function* delivered() {
    const bytes = new TextEncoder().encode(xml);
    const document = yield* readXml(bytes);
    const checked = compileItem(numbered(document.root), digestOf(bytes), noRubrics);
    assert.isTrue(checked.ok, "the item compiles");

    const take = takeItem(checked.value, { key: "00" }, new Map(), new Map());
    if ("kind" in take) {
      return yield* Effect.die(take.failure);
    }

    const accepted = Option.getOrThrow(acceptedItem(yield* openAdmitted(ITEM, bytes)));
    const redacted = redact(
      accepted,
      { supports: noSupports, view: "candidate" },
      {
        record: Option.some({
          attempt: "none",
          defaults: {},
          outcomes: {},
          templates: Object.fromEntries(take.templates),
        }),
        showFeedback: false,
      },
    );

    return Result.match(redacted, {
      onFailure: ({ limit }) => ({ limit: Option.some(limit), printed: 0 }),
      onSuccess: ({ body }) => ({ limit: Option.none<string>(), printed: textIn(body) }),
    });
  });

/**
 * The publisher's reads of other packages, which a package of one item never makes: each dies if
 * called.
 */
const unread: ForeignReads = {
  itemTraitsOf: {
    once: () => Effect.die(new Error("this package names no other package's item")),
  },
  recordedItemsOf: {
    once: () => Effect.die(new Error("this package names no other package's item")),
  },
};

/**
 * Publish an item's package as far as its input, the gate's door: the refusal's limit and
 * worst case, or none where the input is built.
 *
 * @param xml - The item's document.
 * @param testXml - The test's document, none for a package of the item alone.
 * @returns The refusal's facts, a rubric's limit written `rubric <limit>`, none where the package
 *   is admitted.
 */
const gateOf = (xml: string, testXml: Option.Option<string>) =>
  Effect.scoped(
    Effect.flatMap(packageOf("printed-text", xml, testXml), (pkg) =>
      publishInputOf(pkg, unread, []),
    ),
  ).pipe(
    Effect.map(() => Option.none<{ readonly limit: string; readonly size: number }>()),
    Effect.catchTags({
      PrintedTextTooLarge: (refusal) =>
        Effect.succeed(Option.some({ limit: refusal.limit, size: refusal.size })),
      RubricPrintedTextTooLarge: (refusal) =>
        Effect.succeed(Option.some({ limit: `rubric ${refusal.limit}`, size: refusal.size })),
    }),
    Effect.provide(NodeServices.layer),
  );

describe("the upload's printed text bound", () => {
  it.effect(
    "refuses a variable whose text passes 1,000,000 characters, which the page cannot print",
    () =>
      Effect.gen(function* oversized() {
        const xml = itemXmlOf(9902, 1);
        const delivered = yield* deliveredOf(xml);
        assert.deepStrictEqual(delivered.limit, Option.some("text"));

        assert.deepStrictEqual(
          yield* gateOf(xml, Option.none()),
          Option.some({ limit: "text", size: 1_000_101 }),
        );
      }).pipe(bounded),
  );

  it.effect(
    "admits a variable whose text is 1,000,000 characters, which the page prints whole",
    () =>
      Effect.gen(function* atLimit() {
        const xml = itemXmlOf(9901, 1);
        const delivered = yield* deliveredOf(xml);
        assert.deepStrictEqual(delivered, { limit: Option.none(), printed: 1_000_000 });

        assert.deepStrictEqual(yield* gateOf(xml, Option.none()), Option.none());
      }).pipe(bounded),
  );

  it.effect("refuses printed text past the output budget in all, and admits it within", () =>
    Effect.gen(function* budget() {
      const over = itemXmlOf(9901, 17);
      assert.deepStrictEqual((yield* deliveredOf(over)).limit, Option.some("budget"));
      assert.deepStrictEqual(
        yield* gateOf(over, Option.none()),
        Option.some({ limit: "budget", size: 17_000_000 }),
      );

      const within = itemXmlOf(9901, 16);
      assert.deepStrictEqual(yield* deliveredOf(within), {
        limit: Option.none(),
        printed: 16_000_000,
      });
      assert.deepStrictEqual(yield* gateOf(within, Option.none()), Option.none());
    }).pipe(bounded),
  );
});

/**
 * A test of the item whose outcome `T` its outcome processing fills with `members` copies of
 * {@link repeated}, printed by its part's candidate rubric block.
 *
 * @param members - The copies `qti-repeat` makes.
 * @returns The test's document.
 */
const testXmlOf = (members: number) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="rubric" title="Rubric"><qti-outcome-declaration identifier="T" cardinality="ordered" base-type="string"/><qti-test-part identifier="part" navigation-mode="nonlinear" submission-mode="simultaneous"><qti-rubric-block view="candidate"><qti-content-body><p>Total:</p></qti-content-body><qti-printed-variable identifier="T"/></qti-rubric-block><qti-assessment-section identifier="Spart" title="Spart" visible="true"><qti-assessment-item-ref identifier="printed" href="${ITEM}"/></qti-assessment-section></qti-test-part><qti-outcome-processing><qti-set-outcome-value identifier="T"><qti-repeat number-repeats="${String(members)}"><qti-base-value base-type="string">${repeated}</qti-base-value></qti-repeat></qti-set-outcome-value></qti-outcome-processing></qti-assessment-test>`;

/**
 * The text the test's part rubric prints for its outcome `T` at the sitting's end: the item and
 * the test compiled, the sitting graded by `@qti-pie/processing` (`gradeSitting`), its item
 * unpresented, and the grade's `T` measured as a printed variable with no attribute but its
 * identifier writes it (information model §7.30): each string member as it is, joined by the
 * default delimiter `;`.
 *
 * @param testXml - The test's document.
 * @returns The characters the rubric's printed variable writes.
 */
const rubricTextOf = (testXml: string) =>
  Effect.gen(function* rubricText() {
    const itemBytes = new TextEncoder().encode(itemXmlOf(1, 0));
    const itemDocument = yield* readXml(itemBytes);
    const item = compileItem(numbered(itemDocument.root), digestOf(itemBytes), noRubrics);
    assert.isTrue(item.ok, "the item compiles");

    const bytes = new TextEncoder().encode(testXml);
    const document = yield* readXml(bytes);
    const test = compileTest(
      numbered(document.root),
      digestOf(bytes),
      new Map([["printed", item.value]]),
    );
    assert.isTrue(test.ok, "the test compiles");

    const grade = gradeSitting({
      carried: [],
      closing: [],
      context: new Map(),
      fed: noFed,
      pending: [],
      readAt: { microseconds: 1n },
      startedAt: { microseconds: 0n },
      test: test.value,
      testSeed: { key: "00" },
      unpresented: [{ item: item.value, ref: { identifier: "printed", occurrence: 1n } }],
    });
    assert.strictEqual(grade.kind, "done", "the sitting is graded");
    const value = grade.kind === "done" ? grade.test.get("T") : undefined;
    assert.isTrue(
      value?.kind === "ordered" && value.base === "string",
      "T holds an ordered container of strings",
    );

    return value?.kind === "ordered" && value.base === "string"
      ? value.values.reduce((n, member) => n + member.length, value.values.length - 1)
      : 0;
  });

describe("the upload's printed text bound on a test's rubrics", () => {
  it.effect(
    "refuses a rubric whose outcome's text passes 1,000,000 characters, the most one printed text holds, and admits one at it",
    () =>
      Effect.gen(function* rubric() {
        assert.isAbove(yield* rubricTextOf(testXmlOf(9902)), oneText);
        assert.deepStrictEqual(
          yield* gateOf(itemXmlOf(1, 1), Option.some(testXmlOf(9902))),
          Option.some({ limit: "rubric text", size: 1_000_101 }),
        );

        assert.strictEqual(yield* rubricTextOf(testXmlOf(9901)), oneText);
        assert.deepStrictEqual(
          yield* gateOf(itemXmlOf(1, 1), Option.some(testXmlOf(9901))),
          Option.none(),
        );
      }).pipe(bounded),
  );
});
