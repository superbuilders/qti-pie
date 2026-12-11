/**
 * A learner's text reaches the ledger in Unicode Normalization Form C, whatever form it was typed
 * or pasted in, and is scored and stored as that form: a text entry's answer posted as the server
 * takes a post (plate's `PostedResponses`, `@qti-pie/plate/codec`), staged alone and answered
 * through the one grader (`#ledger/grading/answer.ts` answerStageItem), on the run's result
 * database.
 *
 * The oracle is UAX #15 and QTI's `match_correct`, apart from the code: "café" written with U+00E9
 * and written as "e" and U+0301 COMBINING ACUTE ACCENT are canonically equivalent and have one NFC,
 * the four code points `c a f U+00E9` (UAX #15, Unicode Normalization Forms, section 1.1 and
 * Figure 3); so either spelling matches the correct response `café` and scores 1, and the response
 * the attempt stores is that NFC, four code points, never the five the decomposed spelling posted
 * (QTI 3.0.1 §5.113, `match_correct`: "SCORE … 1 … if the response matches the correct response …
 * otherwise 0"). An answer of "cafe" with no accent matches nothing and scores 0. A decomposed text
 * written as posted is refused by every text column's NFC check (grizzle `89e9daef`), so the
 * stored text's form is the write's own check as well as this test's.
 *
 * @module
 */
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import * as gCompile from "@bjornpagen/grizzle/compile";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { dictionary, word } from "@bjornpagen/testing/dictionary";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, layer } from "@effect/vitest";
import { readPackageInMemory } from "@qti-pie/pantry/test/admission.ts";
import { PackageLocation } from "@qti-pie/pantry/package/read.ts";
import { nameOfFiles } from "#ledger/test/package-name.ts";
import { PostedResponses } from "@qti-pie/plate/codec";
import { Array as Arr, Duration, Effect, FileSystem, Ref, Result, Schema, Struct } from "effect";
import { toDecisionSeed, toSittingKey } from "#ledger/keys.ts";
import { gradedCalls } from "#ledger/test/graded-calls.ts";
import { ResultLevel } from "#ledger/test/result-level.ts";
import { publishedOf, suiteLayerOf, SuiteLogin } from "#ledger/test/result-suite.ts";

/**
 * The file's copy of the result database (`#ledger/test/result-suite.ts` ResultFile).
 */
const copy = "nfc_response";

/**
 * The package's label: its folder's prefix and what an assertion names it by. Its name is its
 * content's digest ({@link name}).
 */
const label = "nfc-response";

/**
 * The item's document, at the package's root.
 */
const ITEM = "text-entry.xml";

/**
 * The decision seed every stage here draws under.
 */
const DECISION = toDecisionSeed("6c1f0e2a-9b4d-4e7a-8f3c-2d5b7a9e0c41");

/**
 * "café", its accent the one code point U+00E9 LATIN SMALL LETTER E WITH ACUTE: its own NFC.
 */
const composed = "café";

/**
 * "café", its accent "e" then U+0301 COMBINING ACUTE ACCENT: canonically equivalent to
 * {@link composed}, in NFD, as macOS pastes it.
 */
const decomposed = "café";

/**
 * The spellings a case posts: "café" composed and decomposed, and "cafe" with no accent.
 */
const spellings = dictionary([composed, decomposed, "cafe"]);

/**
 * A spelling a case posts.
 */
type Spelling = (typeof spellings)[number];

/**
 * The situations the cases reach.
 */
type Situation = "composed" | "decomposed" | "unaccented";

/**
 * The text entry: correct at "café" (composed, as pantry stores every text), SCORE out of 1 by
 * `match_correct`.
 */
const itemXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="text-entry" title="Text entry" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"><qti-correct-response><qti-value>${composed}</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body><p><qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/></qti-assessment-item>`;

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
 * The situation a case reaches.
 *
 * @param spelling - The case.
 * @returns It.
 */
const situationOf = (spelling: Spelling): Situation => {
  if (spelling === composed) {
    return "composed";
  }

  return spelling === decomposed ? "decomposed" : "unaccented";
};

/**
 * The oracle's SCORE and stored response of a case, by UAX #15 and `match_correct`, by hand.
 *
 * @param spelling - The case.
 * @returns Its SCORE and the response its attempt stores.
 */
const expectedOf = (spelling: Spelling) =>
  spelling === "cafe" ? { response: "cafe", score: 0 } : { response: composed, score: 1 };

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
 * A fresh child's item stage of the text entry, as an application's decision writes it.
 *
 * @param child - The child.
 * @returns The stage, and the item it stages.
 */
const stagedOf = (child: string) =>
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
                maxAttempts: 1n,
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

describe("a learner's text, in NFC", () => {
  layer(suiteLayerOf(copy), { excludeTestServices: true })(
    "a text entry's answer is decoded, scored and stored in NFC",
    (it) => {
      it.effect(
        "scores café posted composed or decomposed as the correct café and stores it as its four-code-point NFC, and an unaccented cafe as no match",
        (ctx) =>
          Effect.gen(function* holdNfc() {
            yield* published.pipe(bounded);
            const { suite } = yield* SuiteLogin;
            const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
            const calls = yield* gradedCalls;
            const runs = yield* Ref.make(0);

            yield* searched(
              ctx,
              exhaust(
                {
                  box: "café posted composed, decomposed, and cafe unaccented, to a match_correct text entry staged alone",
                  caseHang: Duration.minutes(2),
                  coverage: requiredInSpace<Situation>(["composed", "decomposed", "unaccented"]),
                  generator: word<Spelling>(spellings),
                  literal: (spelling) => JSON.stringify(spelling),
                  oracle: {
                    kind: "specification",
                    name: "UAX #15 canonical equivalence and QTI 3.0.1 §5.113 match_correct, by hand",
                  },
                  suite: "ledger/nfc-response",
                },
                (spelling, c) =>
                  Effect.gen(function* holdCase() {
                    c.note(situationOf(spelling));
                    const k = yield* Ref.getAndUpdate(runs, (n) => n + 1);
                    const child = `user_nfc${String(k)}`;
                    const staged = yield* stagedOf(child);
                    const posted = yield* Schema.decodeUnknownEffect(PostedResponses)({
                      RESPONSE: { base: "string", kind: "single", value: spelling },
                    });
                    const answered = yield* calls.answerStage(staged, {
                      kind: "posted",
                      values: new Map(Object.entries(posted)),
                    });
                    assert.strictEqual(
                      answered._tag,
                      "accepted",
                      `${JSON.stringify(spelling)}: answered`,
                    );

                    const singles = Arr.fromIterable(
                      yield* db.workload.snapshotSinglesOf.once({ facts: {}, params: { child } }),
                    ).filter((row) => row.path === ITEM);
                    const scores = singles.flatMap((row) =>
                      row.variable === "SCORE" && row.value.tag === "float"
                        ? [row.value.value]
                        : [],
                    );
                    const responses = singles.flatMap((row) =>
                      row.variable === "RESPONSE" && row.value.tag === "string"
                        ? [row.value.value]
                        : [],
                    );
                    const expected = expectedOf(spelling);
                    assert.deepStrictEqual(
                      { responses, scores },
                      { responses: [expected.response], scores: [expected.score] },
                      `${JSON.stringify(spelling)}: scored by match_correct on its NFC, and stored as that NFC`,
                    );
                  }).pipe(Effect.orDie, bounded),
              ),
            );
          }).pipe(Effect.orDie),
      );
    },
  );
});
