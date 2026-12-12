/**
 * A TimeBack AI-rubric essay through the store and its grading read (QTI-service's rubric option
 * (B), lane PARETO-RUBRIC, the fate RUBRIC-ESSAY-UNCOMPILED), against the old service's recorded
 * reply: beyond-qti-2 9d08345 answered a blank essay of this shape 200 with outcomes SCORE 0 and
 * MAXSCORE 1, incorrect (lane QTISVC-GRADE's compile census of DEC31, e.g.
 * `_010fba80-9603-4be7-9a5b-15cbe39130a0` v0), and refused any other 422, calling no grader.
 *
 * - The essay, in the store's one essay shape (`rubric-score`'s older operands under a blank guard),
 *   converted as a converter converts it (`convertTimeBackItem`), is published by `publishFactsOf`,
 *   which derives its rubric version from the stored text alone: one version, its family
 *   content-addressed, numbered 1, applied by the item's document.
 * - A second essay of the same rubric names the same version, whose rows are an exact repeat that
 *   inserts nothing, and both load.
 * - `gradingReadOf` answers the essay's version whole; compiled against it (`rubricsFromRows`), the
 *   stored text answers a blank essay done, SCORE 0 of MAXSCORE 1, incorrect, and any other essay
 *   waits on its grader. An item that applies no version reads none.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { rubricsFromRows } from "@qti-pie/ledger/rubrics.ts";
import { elementOfText } from "@qti-pie/pantry/export/text.ts";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { convertTimeBackItem } from "@qti-pie/plate/alpha/timeback-repairs";
import {
  candidateOutcomes,
  compileItem,
  gradeAnswer,
  processingSeed,
  summaryOf,
  takeItem,
} from "@qti-pie/processing";
import type { CompiledItem } from "@qti-pie/processing";
import type { Value } from "@qti-pie/processing/value.ts";
import { nullOf, textValue } from "@qti-pie/processing/value.ts";
import { Effect, Option } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import { folded, titleOrderOf } from "#timeback/fold.ts";
import type { Munged } from "#timeback/munged.ts";
import { noMungedStructure } from "#timeback/munged.ts";
import { sentKeysAt } from "#timeback/put-input.ts";
import { sentDocumentOf } from "#timeback/sent.ts";
import { itemFactsOf, noMediaVerdicts, publishFactsOf, versionFactsAt } from "#timeback/publish.ts";
import { documentTimeKey } from "#timeback/schema.ts";
import * as g from "@bjornpagen/grizzle";

/**
 * An Alpha custom operator's opening tag, its class and definition as the store's essays write
 * them.
 *
 * @param name - Its name.
 * @returns The tag.
 */
const operator = (name: string): string =>
  `<qti-custom-operator class="${name}" definition="tag:superbuilders.school,2026:qti/custom-operator/${name}">`;

/**
 * An essay of the store's one essay shape: its rubric block of AlphaTest's criteria, MAXSCORE 1,
 * and `rubric-score` in its older operands, under the blank guard.
 *
 * @param identifier - The item's identifier.
 * @returns Its source.
 */
const essayOf = (identifier: string): string =>
  `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="${identifier}" title="extended-text" adaptive="false" time-dependent="false" xml:lang="en-US"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1" normal-minimum="0"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>1</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="GRADER_FEEDBACK" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="DRAW_1" cardinality="record" view="author"/><qti-item-body><qti-rubric-block use="ext:criteria" view="scorer" id="AI_RUBRIC"><qti-content-body>WORD: hypothesis (noun)
MEANING THE COURSE TAUGHT: a best guess about why something happens, made before you test it

Judge whether the student's own sentence uses hypothesis in a way that fits the taught meaning.</qti-content-body></qti-rubric-block><p>Write a sentence using the word <strong>hypothesis</strong>.</p><qti-extended-text-interaction response-identifier="RESPONSE" expected-lines="3" format="xhtml"/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-is-null>${operator("normalize-space")}${operator("markup-text")}<qti-variable identifier="RESPONSE"/></qti-custom-operator></qti-custom-operator></qti-is-null><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="DRAW_1">${operator("rubric-score")}<qti-variable identifier="RESPONSE"/><qti-base-value base-type="identifier">AI_RUBRIC</qti-base-value><qti-default identifier="MAXSCORE"/><qti-base-value base-type="integer">1</qti-base-value></qti-custom-operator></qti-set-outcome-value><qti-set-outcome-value identifier="SCORE"><qti-field-value field-identifier="score"><qti-variable identifier="DRAW_1"/></qti-field-value></qti-set-outcome-value><qti-set-outcome-value identifier="GRADER_FEEDBACK"><qti-field-value field-identifier="feedback"><qti-variable identifier="DRAW_1"/></qti-field-value></qti-set-outcome-value><qti-response-condition><qti-response-if><qti-is-null><qti-variable identifier="SCORE"/></qti-is-null><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition></qti-response-else></qti-response-condition></qti-response-processing></qti-assessment-item>`;

/**
 * A plain choice item, which applies no rubric version.
 *
 * @param identifier - The item's identifier.
 * @returns Its source.
 */
const choiceOf = (identifier: string): string =>
  `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="${identifier}" title="choice" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">A</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice></qti-choice-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/></qti-assessment-item>`;

/**
 * Grade one essay of an item, as a fresh session answers it: its take run, the essay posted, no
 * recorded reply in.
 *
 * @param item - The item.
 * @param essay - The essay's value.
 * @returns The grade, or the failure.
 */
const gradedOnce = (item: CompiledItem, essay: Value) => {
  const seed = processingSeed("service", "item", item.identifier);
  const take = takeItem(item, seed, new Map(), new Map());
  if ("failure" in take) {
    return take;
  }

  return gradeAnswer({
    answered: { item, kind: "item" },
    context: new Map(),
    evaluations: new Map(),
    readAt: { microseconds: 1n },
    responses: { kind: "posted", values: new Map([["RESPONSE", essay]]) },
    session: { duration: 0, numAttempts: 0n, prior: { kind: "none" }, seed, take },
  });
};

/**
 * The feedback an outside grader wrote: none, since no outside grader grades an essay here.
 */
const noGraderFeedback: string | undefined = undefined;

/**
 * The instant every change is stamped at, 2026-12-11T00:00:00Z in microseconds: a constant, since
 * no verdict reads it.
 */
const changedAt = 1_796_947_200_000_000n;

/**
 * A source published as the loader publishes it: converted, then its facts at version 0 of its key,
 * as TimeBack recorded the key.
 *
 * @param identifier - The key's identifier.
 * @param source - The source as TimeBack's store holds it.
 * @param ordinal - The key's ordinal.
 * @returns The publish's facts and the load's input.
 */
const loadedOf = (identifier: string, source: string, ordinal: bigint) =>
  Effect.gen(function* loaded() {
    const converted = yield* convertTimeBackItem(source);
    const title = new TextEncoder().encode(identifier);
    const munged: Munged = {
      gapRenames: [],
      interactionType: source.includes("extended-text") ? "extended-text" : "choice",
      media: [],
      references: [],
      renames: [],
      repairs: converted.treeFallbacks.map((id) => `fallback ${id}`),
      responseRenames: [],
      responseShifts: [],
      rootTitle: title,
      rubrics: converted.rubrics,
      sourceRoot: identifier,
      sourceSlots: [],
      structure: noMungedStructure,
      text: converted.text,
    };
    const published = yield* publishFactsOf(
      yield* sentDocumentOf(new TextEncoder().encode(source)),
      munged,
      {
        columns: Option.none(),
        identifier,
        kind: "item",
        name: identifier,
        received: source,
        row: Option.some({
          body: new TextEncoder().encode(JSON.stringify({ identifier, title: identifier })),
          content: new TextEncoder().encode(JSON.stringify({ identifier })),
          title,
        }),
        verdicts: noMediaVerdicts,
      },
    );
    const micros = g.mintOf(documentTimeKey)(changedAt);
    const key = { identifier, kind: "item" as const };

    return {
      input: {
        facts: {
          insert: {
            ...itemFactsOf(published),
            ...versionFactsAt(published.version, { ...key, number: 0n, seq: 0n }),
            ChangeRevision: [
              { ...key, floor: 0n, revision: 1n, seq: 0n, source: "timeback" as const },
            ],
            DocumentChange: [
              {
                ...key,
                createdAt: micros,
                floor: 0n,
                hasMetadata: false,
                hasOwner: false,
                hasTools: false,
                metadataSeq: 0n,
                ownerSeq: 0n,
                seq: 0n,
                source: "timeback" as const,
                standing: "live" as const,
                toolsSeq: 0n,
                updatedAt: micros,
                version: 0n,
              },
            ],
            DocumentKey: [
              {
                ...key,
                identifierFolded: folded(identifier),
                name: identifier,
                ordinal,
                ordinalFloor: 0n,
              },
            ],
            DocumentMetadata: [],
            DocumentOwner: [],
            MetadataFacet: [],
            MetadataString: [],
            RepairedRevision: [],
            TestTool: [],
            TestTools: [],
            VersionListing: [
              {
                ...key,
                number: 0n,
                titleFolded: folded(identifier),
                titleOrder: titleOrderOf(title),
              },
            ],
          },
        },
        params: { sentKeys: sentKeysAt(published, 0n) },
      },
      published,
    };
  });

describe("a TimeBack essay's rubric version", () => {
  it.live(
    "is stored at publish from the essay's own text, read by its grading, and grades a blank essay 0 of 1 as the old service did",
    () =>
      Effect.gen(function* rubricGrading() {
        const { connection } = yield* fileConnections("rubric_grading");
        const run = `r${randomBytes(4).toString("hex")}`;
        const loader = gRuntime.DbLayer.make({
          ...connection,
          login: loaderLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const reader = gRuntime.DbLayer.make({
          ...connection,
          login: readerLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const first = yield* loadedOf(`${run}-essay-1`, essayOf(`${run}-essay-1`), 1n);
        const second = yield* loadedOf(`${run}-essay-2`, essayOf(`${run}-essay-2`), 2n);
        const plain = yield* loadedOf(`${run}-choice`, choiceOf(`${run}-choice`), 3n);
        const [version, ...more] = first.published.timeback.RubricVersion;
        assert.strictEqual(more.length, 0, "the essay applies one version");
        assert.isTrue(
          version?.family.startsWith("timeback-rubric-") === true,
          "the version's family is named by its content",
        );
        assert.strictEqual(version?.version, 1n);
        assert.deepStrictEqual(
          second.published.timeback.RubricVersion,
          first.published.timeback.RubricVersion,
          "an essay of the same rubric names the same version",
        );
        assert.deepStrictEqual(plain.published.timeback.RubricVersion, []);

        yield* Effect.provide(
          Effect.gen(function* load() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            yield* db.workload.floorWrite.once({
              facts: {},
              params: { feedbackOrdinal: 0n, floor: 0n, ordinal: 0n },
            });
            const loaded = yield* Effect.forEach([first, second, plain], (each) =>
              db.workload.loadItemPublished.once(each.input).pipe(
                Effect.match({
                  onFailure: (error): string =>
                    error._tag === "refused" &&
                    error.refused.kind !== "above" &&
                    error.refused.kind !== "missing"
                      ? `refused: ${error.refused.laws.map(({ law }) => law.entry.name).join(", ")}`
                      : error._tag,
                  onSuccess: (outcome): string => outcome._tag,
                }),
              ),
            );
            assert.deepStrictEqual(
              loaded,
              ["accepted", "accepted", "accepted"],
              "each item loads, the second essay's version an exact repeat",
            );
          }),
          loader,
          { local: true },
        );

        const read = (identifier: string) =>
          Effect.provide(
            Effect.gen(function* grading() {
              const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});

              return [
                ...(yield* db.workload.gradingReadOf.once({
                  facts: {},
                  params: { identifier, kind: "item" },
                })),
              ];
            }),
            reader,
            { local: true },
          );
        const [essay] = yield* read(`${run}-essay-1`);
        const [choice] = yield* read(`${run}-choice`);
        if (essay === undefined || choice === undefined) {
          return yield* Effect.die(new Error("both items are read"));
        }
        assert.deepStrictEqual(choice.rubrics, [], "an item that applies no version reads none");
        assert.deepStrictEqual(
          essay.rubrics.map((row) => [row.family, row.version, row.criteria.length]),
          [[version?.family, 1n, 1]],
          "the essay's grading reads its version whole",
        );

        const compiled = compileItem(
          yield* elementOfText(essay.xml),
          { sha256: g.Sha256.toHex(essay.digest) },
          rubricsFromRows(essay.rubrics),
        );
        if (!compiled.ok) {
          return assert.fail(compiled.refusal.detail);
        }
        const item = compiled.value;
        const blank = gradedOnce(item, nullOf({ base: "string", cardinality: "single" }));
        if ("failure" in blank || blank.result.kind !== "done") {
          return assert.fail("a blank essay is graded");
        }
        assert.deepStrictEqual(
          Object.fromEntries(
            [...candidateOutcomes(item, blank.result)].map(([name, value]) => [
              name,
              value.kind === "single" ? value.value : value.kind,
            ]),
          ),
          { MAXSCORE: 1, SCORE: 0 },
          "a blank essay answers SCORE 0 of MAXSCORE 1",
        );
        const summary = summaryOf(item, blank.result, noGraderFeedback);
        assert.deepStrictEqual(
          summary.kind === "graded" ? { correct: summary.correct, score: summary.score } : summary,
          { correct: false, score: 0 },
          "a blank essay is incorrect",
        );
        const essayed = gradedOnce(
          item,
          textValue("string", "My hypothesis was that plants need light."),
        );
        assert.strictEqual(
          "failure" in essayed ? essayed.failure.kind : essayed.result.kind,
          "pending",
          "any other essay waits on its grader",
        );
      }).pipe(Effect.provide(NodeServices.layer), bounded),
  );
});
