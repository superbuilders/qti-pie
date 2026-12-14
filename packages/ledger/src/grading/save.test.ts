/**
 * A save admits what it stores (`#ledger/grading/save.ts` saveSitting): a value tier (a) refuses
 * (QTI 3.0.1 §7.19.7, reading `response-limits`: a choice the interaction does not hold, more
 * choices than `max-choices`) is refused at the save and never stored, and every value a save
 * stores passes its submit's admission, so a sitting whose saves the ledger holds can always end.
 *
 * The oracle is that statement, apart from the code: over every subset of a choice interaction's
 * three choices and one it does not hold, under `max-choices="2"`, each saved map is stored iff
 * its submit admits it, and a map holding the unknown choice or three choices is refused. A mutant
 * save that skips admission stores a map its submit refuses, so the property kills it.
 *
 * @module
 */
import { standInName } from "#ledger/test/package-name.ts";
import { assert, describe, it } from "@effect/vitest";
import { readXml } from "@qti-pie/crust/read.ts";
import { gradeAnswer, noRubrics } from "@qti-pie/processing";
import { numbered } from "@qti-pie/processing/testing.ts";
import { container, isText } from "@qti-pie/processing/value.ts";
import type { Value } from "@qti-pie/processing/value.ts";
import { Effect, Schema } from "effect";
import { answerInputOf } from "#ledger/grading/answer.ts";
import type { AnswerRows } from "#ledger/grading/answer.ts";
import { digestOf, programCache } from "#ledger/grading/programs.ts";
import type { DocumentKey } from "#ledger/grading/programs.ts";
import { saveParamsOf } from "#ledger/grading/save.ts";
import { toSittingKey } from "#ledger/keys.ts";
import { rowsOf } from "#ledger/value-cells.ts";

/**
 * The package the case's rows stand for, by a name computed from its label.
 */
const STAND_IN = standInName("package");

/**
 * A document the suite's programs read that it does not hold: the suite's defect.
 */
class Unheld extends Schema.TaggedError<Unheld>()("Unheld", { path: Schema.String }) {}

/**
 * The item: one choice interaction of three choices, at most two chosen.
 */
const itemSource = `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="choice" title="Choice" adaptive="false" time-dependent="false">
  <qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="identifier"/>
  <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>
  <qti-item-body>
    <qti-choice-interaction response-identifier="RESPONSE" max-choices="2">
      <qti-simple-choice identifier="A">A</qti-simple-choice>
      <qti-simple-choice identifier="B">B</qti-simple-choice>
      <qti-simple-choice identifier="C">C</qti-simple-choice>
    </qti-choice-interaction>
  </qti-item-body>
  <qti-response-processing>
    <qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value>
  </qti-response-processing>
</qti-assessment-item>`;

/**
 * The test: one individual part over the item.
 */
const testSource = `<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="test" title="Test">
  <qti-test-part identifier="part" navigation-mode="linear" submission-mode="individual">
    <qti-assessment-section identifier="section" title="Section" visible="true">
      <qti-assessment-item-ref identifier="choice" href="choice.xml"/>
    </qti-assessment-section>
  </qti-test-part>
</qti-assessment-test>`;

/**
 * The documents by path.
 */
const sources: ReadonlyMap<string, string> = new Map([
  ["choice.xml", itemSource],
  ["test.xml", testSource],
]);

/**
 * The programs, each element numbered as pantry numbers a stored document's nodes.
 */
const programs = programCache().over(({ path }: DocumentKey) => {
  const text = sources.get(path);
  if (text === undefined) {
    return Effect.die(new Unheld({ path }));
  }

  const bytes = new TextEncoder().encode(text);

  return Effect.map(Effect.orDie(readXml(bytes)), (document) => ({
    bytes,
    digest: digestOf(bytes),
    root: numbered(document.root),
    rubrics: noRubrics,
  }));
});

/**
 * The member's item session before its first attempt, as the answer read gives it.
 */
const rows: AnswerRows = {
  attempts: [],
  child: "child",
  contexts: [],
  count: { count: 0n },
  duration: [],
  item: "choice",
  members: [{ item: "choice", package: STAND_IN, path: "choice.xml", start: 1n }],
  package: STAND_IN,
  path: "choice.xml",
  readAt: 1n,
  seed: "seed",
  stage: toSittingKey(1n),
  test: "test.xml",
  testPackage: STAND_IN,
};

/**
 * Every subset of the three choices and one the interaction does not hold.
 */
const subsets: readonly (readonly string[])[] = Array.from({ length: 16 }, (_, mask) =>
  ["A", "B", "C", "Z"].filter((_choice, bit) => Math.floor(mask / 2 ** bit) % 2 === 1),
);

/**
 * A save as the property drives it: the stored map's rows, or a refusal.
 */
type Save = (
  values: ReadonlyMap<string, Value>,
) => Effect.Effect<{ readonly _tag: "admitted" } | { readonly _tag: "refused" }>;

/**
 * The save, as the shell runs it.
 */
const save: Save = (values) => saveParamsOf(rows, values, programs);

/**
 * The mutant: a save that skips admission, storing every map.
 */
const unadmitted: Save = (values) => Effect.as(rowsOf(values), { _tag: "admitted" } as const);

/**
 * Whether a save keeps the property over every subset: a stored map is admitted at its submit, and
 * a map with the unknown choice or three choices is refused at the save.
 *
 * @param run - The save.
 * @returns The subsets the property fails at, empty where it holds.
 */
const failuresOf = (run: Save) =>
  Effect.gen(function* failures() {
    const failed: string[] = [];
    for (const subset of subsets) {
      const values = new Map([
        ["RESPONSE", container("multiple", "identifier", subset.filter(isText))],
      ]);
      const saved = yield* run(values);
      const grade = gradeAnswer(yield* answerInputOf(rows, { kind: "posted", values }, programs));
      const submitAdmits = !("failure" in grade) && grade.result.kind !== "refused";
      const breaksTierA = subset.includes("Z") || subset.length > 2;
      if (saved._tag === "admitted" && !submitAdmits) {
        failed.push(`stored ${subset.join(",")}, which its submit refuses`);
      }

      if (saved._tag === "admitted" && breaksTierA) {
        failed.push(`stored ${subset.join(",")}, which tier (a) refuses`);
      }

      if (saved._tag === "refused" && !breaksTierA) {
        failed.push(`refused ${subset.join(",") || "none"}, which tier (a) admits`);
      }
    }

    return failed;
  });

describe("a save admits what it stores", () => {
  it.effect("refuses tier (a) at the save, so every stored value passes its submit", () =>
    Effect.gen(function* holds() {
      assert.deepStrictEqual(yield* failuresOf(save), [], "the save");
      assert.isNotEmpty(yield* failuresOf(unadmitted), "the mutant that skips admission is killed");
    }),
  );
});
