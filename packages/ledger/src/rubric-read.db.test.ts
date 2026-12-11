/**
 * An item's read of its rubric versions (`#ledger/rubrics.ts` rubricRowsOf), held to its bound: a
 * package whose publication carries many rubric families, each of its essays applying one, stores
 * each essay's applications (`RubricApplied`) as its compile resolved them, and the read of each
 * essay (the suite's `storedDocumentOf`, as every grade reads an item) delivers that essay's own
 * version alone, whatever else the package carries.
 *
 * @module
 */
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { randomBytes } from "node:crypto";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { assert, describe, layer } from "@effect/vitest";
import { readPackageInMemory } from "@qti-pie/pantry/test/admission.ts";
import { PackageLocation } from "@qti-pie/pantry/package/read.ts";
import { packageNameOf } from "@qti-pie/pantry/import/extract.ts";
import { Effect, FileSystem } from "effect";
import { rubricKey } from "@qti-pie/processing";
import { rubricsFromRows } from "#ledger/rubrics.ts";
import type { PublishedRubric } from "#ledger/rubrics.ts";
import { publishedOf, suiteLayerOf, SuiteLogin } from "#ledger/test/result-suite.ts";

/**
 * The package's label, of this run: its manifest's identifier, so its content, and so its name,
 * are this run's own.
 */
const name = `rubric-read-${randomBytes(6).toString("hex")}`;

/**
 * The number of essays the package holds, each applying a family of its own.
 */
const essays = 6;

/**
 * The number of families the publication carries that no essay applies.
 */
const unapplied = 40;

/**
 * A family's version 1: one criterion of top 2, its text naming the family.
 *
 * @param family - The family.
 * @returns The version.
 */
const versionOf = (family: string, body: string): PublishedRubric => ({
  caps: [],
  combine: { kind: "weighted", weights: new Map([["ideas", 1]]) },
  criteria: [{ criterion: "ideas", top: 2 }],
  family,
  model: "openai/gpt-4-0314",
  text: { body, form: "criteria" },
  version: 1n,
});

/**
 * An essay family's version: its text names the family.
 *
 * @param family - The family.
 * @returns The version.
 */
const essayVersionOf = (family: string): PublishedRubric =>
  versionOf(family, `Judge the ideas of ${family}.`);

/**
 * The essays' families, by place.
 */
const essayFamilies = Array.from({ length: essays }, (_, at) => `essay${String(at)}`);

/**
 * Every version the publication carries: each essay's and the unapplied families'.
 */
const carried: readonly PublishedRubric[] = [
  ...essayFamilies.map(essayVersionOf),
  ...Array.from({ length: unapplied }, (_, at) =>
    versionOf(`other${String(at)}`, `Judge ${"at length ".repeat(12_500).trim()} ${String(at)}.`),
  ),
];

/**
 * The package's item that applies no rubric: a choice scored by match_correct.
 */
const CHOICE = "items/choice.xml";

/**
 * An essay's path in the package.
 *
 * @param at - Its place.
 * @returns The path.
 */
const pathOf = (at: number): string => `items/essay${String(at)}.xml`;

/**
 * An essay scored by `rubric-score` against its family's version 1, as the rubric law admits it.
 *
 * @param family - Its family.
 * @returns The item's text.
 */
const essayXmlOf = (family: string): string =>
  `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="${family}" title="${family}" adaptive="false" time-dependent="false" xml:lang="en"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="2"/><qti-outcome-declaration identifier="GRADE" cardinality="record" view="author"/><qti-item-body><qti-extended-text-interaction response-identifier="RESPONSE"/></qti-item-body><qti-response-processing><qti-set-outcome-value identifier="GRADE"><qti-custom-operator class="rubric-score" definition="tag:superbuilders.school,2026:qti/custom-operator/rubric-score"><qti-variable identifier="RESPONSE"/><qti-base-value base-type="identifier">${family}</qti-base-value><qti-base-value base-type="integer">1</qti-base-value><qti-null/></qti-custom-operator></qti-set-outcome-value><qti-set-outcome-value identifier="SCORE"><qti-field-value field-identifier="score"><qti-variable identifier="GRADE"/></qti-field-value></qti-set-outcome-value></qti-response-processing></qti-assessment-item>`;

/**
 * The package's manifest, one resource an essay.
 */
const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${name}"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources>${essayFamilies
  .map(
    (_, at) =>
      `<resource identifier="essay${String(at)}" type="imsqti_item_xmlv3p0" href="${pathOf(at)}"><file href="${pathOf(at)}"/></resource>`,
  )
  .join(
    "",
  )}<resource identifier="choice" type="imsqti_item_xmlv3p0" href="${CHOICE}"><file href="${CHOICE}"/></resource></resources></manifest>`;

/**
 * The package as the import reads it.
 */
const packageRead = Effect.scoped(
  Effect.gen(function* read() {
    const fs = yield* FileSystem.FileSystem;
    const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${name}-` });
    yield* fs.makeDirectory(`${dir}/items`, { recursive: true });
    yield* fs.writeFileString(`${dir}/imsmanifest.xml`, manifest);
    for (const [at, family] of essayFamilies.entries()) {
      yield* fs.writeFileString(`${dir}/${pathOf(at)}`, essayXmlOf(family));
    }

    yield* fs.writeFileString(
      `${dir}/${CHOICE}`,
      `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="choice" title="Choice" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">A</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice></qti-choice-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/></qti-assessment-item>`,
    );

    return yield* readPackageInMemory(PackageLocation.Directory({ path: dir }));
  }),
);

describe("an item's rubric read", () => {
  layer(suiteLayerOf("rubric_read"), { excludeTestServices: true })((it) => {
    it.effect(
      `reads each essay's own version alone and whole, of the ${String(essays + unapplied)} its package carries (the others 100 kB each), and none for an item that applies none`,
      () =>
        Effect.gen(function* readEach() {
          const listed = yield* packageRead;
          const outcome = yield* publishedOf(listed, carried);
          assert.strictEqual(outcome._tag, "accepted", `${name}: published`);
          const { suite } = yield* SuiteLogin;
          const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
          const readOf = (path: string) =>
            Effect.map(
              db.workload.storedDocumentOf.once({
                facts: {},
                params: { package: packageNameOf(listed), path },
              }),
              (rows) => Array.from(rows, ({ rubrics }) => rubricsFromRows(Array.from(rubrics))),
            );
          for (const [at, family] of essayFamilies.entries()) {
            const { caps, combine, criteria, text, version } = essayVersionOf(family);
            assert.deepStrictEqual(
              (yield* readOf(pathOf(at))).map((read) => [...read.entries()]),
              [[[rubricKey(family, version), { caps, combine, criteria, family, text, version }]]],
              `${pathOf(at)}: its own version whole, and none of the package's other ${String(carried.length - 1)}`,
            );
          }

          assert.deepStrictEqual(
            (yield* readOf(CHOICE)).map((read) => read.size),
            [0],
            `${CHOICE}: an item that applies no rubric reads none`,
          );
        }).pipe(bounded),
    );
  });
});
