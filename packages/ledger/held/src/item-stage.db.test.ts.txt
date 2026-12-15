/**
 * An item stage's answer is graded as a test's member's is, by the one grader and the one grade
 * stratum (`#ledger/grading/answer.ts` answerStageItem, `#ledger/grading/writes.ts`
 * itemAnswerGradedOf over gradesOf), on the run's result database: an application's decision
 * stages one item (`ItemStage`, `StageControl`, its host rows), and each answer of it is read,
 * graded in TypeScript and written in one statement, its attempt with its values and its grade.
 *
 * The oracle is QTI's `match_correct` template and the owner's credit rule, apart from the code:
 * over a choice whose correct response is `A`, SCORE out of 1, an answer of `A` scores 1 and its
 * credit is full, an answer of `B` scores 0 and a skip, its response at its default, NULL, matches
 * nothing and scores 0, each credit none (QTI 3.0.1 §5.113, `match_correct`: "SCORE … 1 … if the
 * response matches the correct response … otherwise 0"; credit none at or below 0, full at the
 * maximum). Beside it, the graded laws hold the stage's attempt as they hold a member's: an answer
 * that committed between a second answer's read and its write moved its predecessor, so that write
 * is refused ("Graded on its predecessor") and answered as stale (`#ledger/grading/shell.ts` Stale)
 * after its one read, never graded again (Bjorn's rule of 2026-11-21: only den and a queue's
 * redelivery retry), so a mutant driver that grades it again reads twice and is killed; and a write
 * that stores the attempt with no grade is refused by a law that requires its grade ("Graded with
 * its attempt", or "Graded on a read", the read its grade names, which grizzle may report first),
 * so a mutant that skips the grade is killed.
 *
 * @module
 */
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import * as gCompile from "@bjornpagen/grizzle/compile";
import type * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { dictionary, word } from "@bjornpagen/testing/dictionary";
import { map, option } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, layer } from "@effect/vitest";
import { readPackageInMemory } from "@qti-pie/pantry/test/admission.ts";
import { textValue } from "@qti-pie/processing/value.ts";
import {
  Array as Arr,
  Duration,
  Effect,
  FileSystem,
  Option,
  Predicate,
  Ref,
  Result,
  Struct,
} from "effect";
import { answerStageItem } from "#ledger/grading/answer.ts";
import type { Posted } from "#ledger/grading/answer.ts";
import { foundFirst } from "#ledger/grading/shell.ts";
import { toDecisionSeed, toSittingKey } from "#ledger/keys.ts";
import type { LedgerLawName } from "#ledger/laws.ts";
import { gradedCalls, storedProgramsOf } from "#ledger/test/graded-calls.ts";
import { ResultLevel } from "#ledger/test/result-level.ts";
import { publishedOf, suiteLayerOf, SuiteLogin } from "#ledger/test/result-suite.ts";
import { nameOfFiles } from "#ledger/test/package-name.ts";
import { PackageLocation } from "@qti-pie/pantry/package/read.ts";

/**
 * The file's copy of the result database (`#ledger/test/result-suite.ts` ResultFile).
 */
const copy = "item_stage";

/**
 * The package's label: its folder's prefix and what an assertion names it by. Its name is its
 * content's digest ({@link name}).
 */
const label = "item-stage";

/**
 * The item's document, at the package's root.
 */
const ITEM = "choice.xml";

/**
 * The decision seed every stage here draws under.
 */
const DECISION = toDecisionSeed("3b9d6f12-4a7e-4c1b-8e2d-5f0a9c7b1e64");

/**
 * The choice interaction's vocabulary, the closed set of identifiers its document declares, `A`
 * its correct response: every value a candidate can choose.
 */
const choices = dictionary(["A", "B"]);

/**
 * The choice: correct at `A`, SCORE out of 1 by `match_correct`, a simple choice of each of
 * {@link choices}.
 */
const itemXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="choice" title="Choice" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="1">${choices.map((choice) => `<qti-simple-choice identifier="${choice}">${choice}</qti-simple-choice>`).join("")}</qti-choice-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/></qti-assessment-item>`;

/**
 * The package's manifest: the one item.
 */
const manifestXml = `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${label}"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="item" type="imsqti_item_xmlv3p0" href="${ITEM}"><file href="${ITEM}"/></resource></resources></manifest>`;

/**
 * The package's name, its content's digest, as its publish names it.
 */
const name = await nameOfFiles(
  Object.fromEntries([
    ["imsmanifest.xml", manifestXml],
    [ITEM, itemXml],
  ]),
);

/**
 * The suite's host-row decoder, which a decision's rows pass through as the write takes them.
 */
const decoder = Result.getOrThrow(gCompile.factsDecoder(ResultLevel));

/**
 * Decoded host rows as a write that states its one learner as its parameter takes them, each
 * without its `child` (grizzle F-BORROW).
 *
 * @param decoded - The decoder's result.
 * @returns Its rows without `child`.
 */
const withoutChild = <Row extends { readonly child: unknown }, E>(
  decoded: Result.Result<readonly Row[], E>,
) => Arr.map(Result.getOrThrow(decoded), (row) => Struct.omit(row, ["child"]));

/**
 * What a case answers: the correct choice, the other, or a skip.
 */
type Given = (typeof choices)[number] | "skip";

/**
 * The situations the cases reach.
 */
type Situation = "right" | "wrong" | "skipped";

/**
 * Every case: a choice of the interaction's vocabulary, or none, a skip.
 */
const cases = map(option(word(choices)), (chosen): Given =>
  Option.getOrElse(chosen, () => "skip" as const),
);

/**
 * What the candidate submits of a case.
 *
 * @param given - The case.
 * @returns The posted choice, or the default submission.
 */
const postedOf = (given: Given): Posted =>
  given === "skip"
    ? { kind: "default" }
    : { kind: "posted", values: new Map([["RESPONSE", textValue("identifier", given)]]) };

/**
 * The oracle's SCORE and credit kind of a case: `match_correct`'s, and the owner's credit rule.
 *
 * @param given - The case.
 * @returns Its SCORE and credit.
 */
const expectedOf = (given: Given) =>
  given === "A" ? { credit: "full", score: 1 } : { credit: "none", score: 0 };

/**
 * The situation a case reaches.
 *
 * @param given - The case.
 * @returns It.
 */
const situationOf = (given: Given): Situation => {
  if (given === "skip") {
    return "skipped";
  }

  return given === "A" ? "right" : "wrong";
};

/**
 * Whether a refusal names one of the ledger's laws.
 *
 * @param refused - The refusal.
 * @param names - The laws' names.
 * @returns Whether it names one of them.
 */
const refusedBy = (refused: g.BrokenLaws, names: readonly LedgerLawName[]) =>
  refused.kind !== "above" &&
  refused.kind !== "missing" &&
  refused.laws.some(({ law }) => names.some((each) => law.entry.name === each));

/**
 * The package, published through the publisher's login (`publishedOf`), whose stored rows the
 * graded calls compile their programs from.
 */
const published = Effect.scoped(
  Effect.gen(function* publish() {
    const fs = yield* FileSystem.FileSystem;
    const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${label}-` });
    yield* fs.writeFileString(`${dir}/imsmanifest.xml`, manifestXml);
    yield* fs.writeFileString(`${dir}/${ITEM}`, itemXml);
    const outcome = yield* publishedOf(
      yield* readPackageInMemory(PackageLocation.Directory({ path: dir })),
      [],
    );
    assert.include(["accepted", "unchanged"], outcome._tag, `${label}: published`);
  }),
);

/**
 * A fresh child's item stage of the choice, as an application's decision writes it: the stage and
 * its control, `maxAttempts` attempts (at least one, "Some attempt").
 *
 * @param child - The child.
 * @param maxAttempts - The stage's `max-attempts`.
 * @returns The stage, and the item it stages.
 */
const stagedOf = (child: string, maxAttempts: bigint) =>
  Effect.gen(function* stage() {
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const stageKey = { child, stage: toSittingKey(1n) };
    const decided = yield* db.workload.stageFacts.once({
      facts: {
        insert: {
          ItemStage: withoutChild(
            decoder.decode("ItemStage", [
              { ...stageKey, package: name, path: ITEM, seed: DECISION },
            ]),
          ),
          StageControl: withoutChild(
            decoder.decode("StageControl", [
              {
                ...stageKey,
                allowReview: true,
                maxAttempts,
                showFeedback: false,
                showSolution: false,
                validateResponses: false,
              },
            ]),
          ),
        },
      },
      params: { child: stageKey.child },
    });
    assert.strictEqual(decided._tag, "accepted", `${child}: the stage decided`);

    return { ...stageKey, package: name, path: ITEM } as const;
  });

describe("an item stage's answer, graded", () => {
  layer(suiteLayerOf(copy), { excludeTestServices: true })(
    "an item stage's attempt is graded by the sitting's one grader and its one grade stratum",
    (it) => {
      it.effect(
        "scores a choice by match_correct, answers an answer graded on a moved predecessor as stale, never grading it again, and refuses an attempt stored with no grade",
        (ctx) =>
          Effect.gen(function* holdStage() {
            yield* published.pipe(bounded);
            const { suite } = yield* SuiteLogin;
            const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
            const calls = yield* gradedCalls;
            const runs = yield* Ref.make(0);

            yield* searched(
              ctx,
              exhaust(
                {
                  box: "the correct choice, the other and a skip of a match_correct choice staged alone",
                  caseHang: Duration.minutes(2),
                  coverage: requiredInSpace<Situation>(["right", "wrong", "skipped"]),
                  generator: cases,
                  literal: (given) => given,
                  oracle: {
                    kind: "specification",
                    name: "QTI 3.0.1 §5.113 match_correct and the owner's credit rule, by hand",
                  },
                  suite: "ledger/item-stage",
                },
                (given, c) =>
                  Effect.gen(function* holdCase() {
                    c.note(situationOf(given));
                    const k = yield* Ref.getAndUpdate(runs, (n) => n + 1);
                    const child = `user_itemstage${String(k)}`;
                    const staged = yield* stagedOf(child, 1n);
                    const answered = yield* calls.answerStage(staged, postedOf(given));
                    assert.strictEqual(answered._tag, "accepted", `${given}: answered`);

                    const scores = Arr.fromIterable(
                      yield* db.workload.snapshotSinglesOf.once({ facts: {}, params: { child } }),
                    ).flatMap((row) =>
                      row.path === ITEM && row.variable === "SCORE" && row.value.tag === "float"
                        ? [row.value.value]
                        : [],
                    );
                    const credits = Arr.fromIterable(
                      yield* db.workload.creditsOf.once({
                        facts: {},
                        params: { child, package: name, path: ITEM, stage: staged.stage },
                      }),
                    ).map((row) => row.kind);
                    const expected = expectedOf(given);
                    assert.deepStrictEqual(
                      { credits, scores },
                      { credits: [expected.credit], scores: [expected.score] },
                      `${given}: its SCORE match_correct's, its credit the owner's rule's`,
                    );

                    const again = yield* calls.answerStage(staged, postedOf(given));
                    assert.strictEqual(
                      again._tag,
                      "closed",
                      `${given}: a stage of one attempt takes no second`,
                    );
                  }).pipe(Effect.orDie, bounded),
              ),
            );

            yield* Effect.gen(function* holdStageMoved() {
              const programs = storedProgramsOf(db);
              /**
               * An answer of `A` to a stage of two attempts whose first read is followed by a
               * concurrent answer of `B`, as another call commits it, through `drive`, and how many
               * reads it took.
               *
               * @param child - The stage's child.
               * @param drive - The driver: qti-pie's, or the mutant that grades a stale call again.
               * @returns The outcome, its reads and the stage's credits.
               */
              const movedUnder = (child: string, drive: typeof answerStageItem) =>
                Effect.gen(function* moved() {
                  const unlimited = yield* stagedOf(child, 2n);
                  const reads = yield* Ref.make(0);
                  const stageRead = Effect.map(
                    db.workload.itemAnswerInputs.once({ facts: {}, params: unlimited }),
                    foundFirst,
                  );
                  const outcome = yield* drive(
                    {
                      read: Effect.tap(stageRead, () =>
                        Effect.flatMap(
                          Ref.getAndUpdate(reads, (n) => n + 1),
                          (n) =>
                            n === 0
                              ? Effect.map(calls.answerStage(unlimited, postedOf("B")), (first) => {
                                  assert.strictEqual(
                                    first._tag,
                                    "accepted",
                                    "the concurrent answer",
                                  );
                                })
                              : Effect.void,
                        ),
                      ),
                      write: (params) =>
                        db.workload.itemAnswerGraded.once({
                          facts: {},
                          params: { ...unlimited, ...params },
                        }),
                    },
                    postedOf("A"),
                    programs,
                  );
                  const credits = Arr.fromIterable(
                    yield* db.workload.creditsOf.once({
                      facts: {},
                      params: { child, package: name, path: ITEM, stage: unlimited.stage },
                    }),
                  ).map((row) => row.kind);

                  return {
                    credits,
                    laws: outcome._tag === "stale" ? outcome.laws : [],
                    outcome: outcome._tag,
                    reads: yield* Ref.get(reads),
                  };
                });
              const stale = {
                credits: ["none"],
                laws: ["Graded on its predecessor"],
                outcome: "stale",
                reads: 1,
              };
              assert.deepStrictEqual<unknown>(
                yield* movedUnder("user_itemstagestale", answerStageItem),
                stale,
                "an answer whose predecessor moved under its grade is answered as stale after its one read, never graded again, the concurrent answer alone graded",
              );

              /**
               * The mutant driver: a stale answer graded once more on a fresh read, the
               * re-admission qti-pie no longer makes.
               */
              const regrading: typeof answerStageItem = (call, posted, compiled) =>
                Effect.flatMap(answerStageItem(call, posted, compiled), (first) =>
                  Predicate.isTagged(first, "stale")
                    ? answerStageItem(call, posted, compiled)
                    : Effect.succeed(first),
                );
              assert.notDeepEqual<unknown>(
                yield* movedUnder("user_itemstageregrade", regrading),
                stale,
                "the mutant that grades a stale answer again reads twice, and is killed",
              );

              const ungraded = yield* stagedOf("user_itemstagemutant", 1n);
              const mutant = yield* Effect.result(
                answerStageItem(
                  {
                    read: Effect.map(
                      db.workload.itemAnswerInputs.once({ facts: {}, params: ungraded }),
                      foundFirst,
                    ),
                    write: (params) =>
                      db.workload.itemAnswerGraded.once({
                        facts: {},
                        params: {
                          ...ungraded,
                          ...params,
                          credits: [],
                          demands: [],
                          gradedFirst: [],
                          gradedOn: [],
                          marks: [],
                          outcomeFields: [],
                          outcomeMultiples: [],
                          outcomeOrdereds: [],
                          outcomeSingles: [],
                          processed: [],
                          reads: [],
                          rubrics: [],
                          unscored: [],
                        },
                      }),
                  },
                  postedOf("A"),
                  programs,
                ),
              );
              assert.isTrue(
                Result.isFailure(mutant) &&
                  mutant.failure._tag === "refused" &&
                  "refused" in mutant.failure &&
                  refusedBy(mutant.failure.refused, [
                    "Graded with its attempt",
                    "Graded on a read",
                  ]),
                "the mutant that writes the attempt with no grade is refused by a law that requires its grade, and killed",
              );
            }).pipe(bounded);
          }).pipe(Effect.orDie),
      );
    },
  );
});
