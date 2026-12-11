/**
 * A candidate's uploaded files reach the ledger as file values and come back as the values they
 * were: an upload item's two responses, answered on an item staged alone and saved in a test's
 * simultaneous part that its end then submits, are stored as cells of base type `file` and read
 * back (`#ledger/value-cells.ts` valuesOf) as the files posted, on the run's result database. The
 * item's response processing gathers both into one multiple, `FILES`, so the stored bag shows how
 * the ledger tells two files apart.
 * Each response is read from the latest snapshot that holds it, the save's where it was saved, and
 * `FILES` from the attempt's.
 *
 * The oracle is reading `file-value-reference`, apart from the code: a file value is its octets'
 * SHA-256 digest, its content type and its name, and two files are one exactly where all three
 * agree. So the second response, the first's file again or the first's with one part changed,
 * leaves `FILES` one member counted twice where it is the same file and two members counted once
 * where any part differs (QTI 3.0.1 §5.84, `qti-multiple`, a multiset of its operands' values).
 * That the test is taken at all is the delivery's: an item ref to an upload item is delivered
 * (`#ledger/delivery.ts` undeliveredTests).
 *
 * @module
 */
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import * as gCompile from "@bjornpagen/grizzle/compile";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { dictionary, word } from "@bjornpagen/testing/dictionary";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, layer } from "@effect/vitest";
import { readPackageInMemory } from "@qti-pie/pantry/test/admission.ts";
import { PackageLocation } from "@qti-pie/pantry/package/read.ts";
import { nameOfFiles } from "#ledger/test/package-name.ts";
import { sameScalar, sameSingle, single, textOf } from "@qti-pie/processing/value.ts";
import type { QtiFile, SingleOf, Text, Value, ValueType } from "@qti-pie/processing/value.ts";
import { Array as Arr, Duration, Effect, FileSystem, Option, Ref, Result, Struct } from "effect";
import { toDecisionSeed, toSittingKey } from "#ledger/keys.ts";
import { toBrowserReading } from "#ledger/sittings.ts";
import { gradedCalls, saveAnchorOf } from "#ledger/test/graded-calls.ts";
import { ResultLevel } from "#ledger/test/result-level.ts";
import { publishedOf, suiteLayerOf, SuiteLogin } from "#ledger/test/result-suite.ts";
import { rowsOf, valuesOf } from "#ledger/value-cells.ts";

/**
 * The file's copy of the result database (`#ledger/test/result-suite.ts` ResultFile).
 */
const copy = "file_response";

/**
 * The package's label: its folder's prefix and what an assertion names it by. Its name is its
 * content's digest ({@link name}).
 */
const label = "file-response";

/**
 * The upload item's document, at the package's root.
 */
const ITEM = "upload.xml";

/**
 * The test of the upload item alone, at the package's root.
 */
const TEST = "upload-test.xml";

/**
 * The upload item's ref in the test, its item's own identifier.
 */
const ITEM_REF = "upload";

/**
 * The decision seed every stage and take here draws under.
 */
const DECISION = toDecisionSeed("1f4a8c2e-6b3d-4f9a-9e7c-5a2d8b0c3e61");

/**
 * The QTI 3.0 namespace of an item and a test.
 */
const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * The upload item: two upload interactions, each a single file, and `FILES`, a multiple of files,
 * set to the multiple of both responses by its response processing.
 */
const itemXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="${ITEM_REF}" title="Upload" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE_A" cardinality="single" base-type="file"/><qti-response-declaration identifier="RESPONSE_B" cardinality="single" base-type="file"/><qti-outcome-declaration identifier="FILES" cardinality="multiple" base-type="file"/><qti-item-body><qti-upload-interaction response-identifier="RESPONSE_A"/><qti-upload-interaction response-identifier="RESPONSE_B"/></qti-item-body><qti-response-processing><qti-set-outcome-value identifier="FILES"><qti-multiple><qti-variable identifier="RESPONSE_A"/><qti-variable identifier="RESPONSE_B"/></qti-multiple></qti-set-outcome-value></qti-response-processing></qti-assessment-item>`;

/**
 * The test: one nonlinear, simultaneous part of the upload item, so a save is submitted by the
 * part's end.
 */
const testXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="upload-test" title="Upload test"><qti-test-part identifier="part" navigation-mode="nonlinear" submission-mode="simultaneous"><qti-assessment-section identifier="section" title="section" visible="true"><qti-assessment-item-ref identifier="${ITEM_REF}" href="${ITEM}"/></qti-assessment-section></qti-test-part></qti-assessment-test>`;

/**
 * The package's manifest: the item and the test over it.
 */
const manifestXml = `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${label}"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="item" type="imsqti_item_xmlv3p0" href="${ITEM}"><file href="${ITEM}"/></resource><resource identifier="test" type="imsqti_test_xmlv3p0" href="${TEST}"><file href="${TEST}"/><dependency identifierref="item"/></resource></resources></manifest>`;

/**
 * The package's name, its content's digest, as its publish names it.
 */
const name = await nameOfFiles(
  Object.fromEntries([
    ["imsmanifest.xml", manifestXml],
    [ITEM, itemXml],
    [TEST, testXml],
  ]),
);

/**
 * The suite's host-row decoder, which a decision's rows pass through as the write takes them.
 */
const decoder = Result.getOrThrow(gCompile.factsDecoder(ResultLevel));

/**
 * A text the suite writes, never empty.
 *
 * @param written - The text.
 * @returns It, as a Text.
 */
const text = (written: string): Text => textOf(written) ?? assert.fail("an empty text");

/**
 * The first response's file: a PNG named `drawing.png`.
 */
const first: QtiFile = {
  contentType: text("image/png"),
  digest: { sha256: "9f".repeat(32) },
  name: text("drawing.png"),
};

/**
 * What the second response is, against the first: the same file, or the first with one part
 * changed.
 */
type Second = "contentType" | "digest" | "name" | "same";

/**
 * Where a case's responses are given: answered on a stage, or saved in a test and submitted by
 * its part's end.
 */
type Way = "answered" | "saved";

/**
 * Every case: each way of giving the responses with each second response.
 */
const situations = dictionary([
  "answered same",
  "answered name",
  "answered contentType",
  "answered digest",
  "saved same",
  "saved name",
  "saved contentType",
  "saved digest",
]);

/**
 * A case, its way and its second response.
 */
type Situation = (typeof situations)[number];

/**
 * Each case's way and its second response.
 */
const partsOf: {
  readonly [S in Situation]: { readonly second: Second; readonly way: Way };
} = {
  "answered contentType": { second: "contentType", way: "answered" },
  "answered digest": { second: "digest", way: "answered" },
  "answered name": { second: "name", way: "answered" },
  "answered same": { second: "same", way: "answered" },
  "saved contentType": { second: "contentType", way: "saved" },
  "saved digest": { second: "digest", way: "saved" },
  "saved name": { second: "name", way: "saved" },
  "saved same": { second: "same", way: "saved" },
};

/**
 * The second response's file of a case.
 *
 * @param second - The case.
 * @returns The file.
 */
const secondOf = (second: Second): QtiFile => {
  switch (second) {
    case "same": {
      return first;
    }
    case "name": {
      return { ...first, name: text("drawing (1).png") };
    }
    case "contentType": {
      return { ...first, contentType: text("image/jpeg") };
    }
    case "digest": {
      return { ...first, digest: { sha256: "0e".repeat(32) } };
    }
  }
};

/**
 * The oracle's `FILES` of a case, by reading `file-value-reference` and §5.84, by hand: the count
 * of each distinct file, one file twice where the second is the first's file again.
 *
 * @param second - The case.
 * @returns Each distinct member's count.
 */
const expectedCounts = (second: Second): readonly bigint[] => (second === "same" ? [2n] : [1n, 1n]);

/**
 * Whether two bags of files hold the same files as often each, by the reading's sameness.
 *
 * @param left - One bag.
 * @param right - The other.
 * @returns Whether they are the same bag.
 */
const sameBag = (left: readonly QtiFile[], right: readonly QtiFile[]): boolean => {
  const unmatched = [...right];

  return (
    left.length === right.length &&
    left.every((member) => {
      const at = unmatched.findIndex((other) => sameScalar("file", member, other));

      return at !== -1 && unmatched.splice(at, 1).length === 1;
    })
  );
};

/**
 * The item's declared types, as `valuesOf` reads a snapshot's rows.
 */
const declared: readonly { readonly type: ValueType; readonly variable: string }[] = [
  { type: { base: "file", cardinality: "single" }, variable: "RESPONSE_A" },
  { type: { base: "file", cardinality: "single" }, variable: "RESPONSE_B" },
  { type: { base: "file", cardinality: "multiple" }, variable: "FILES" },
];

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
    yield* fs.writeFileString(`${dir}/${TEST}`, testXml);
    const outcome = yield* publishedOf(
      yield* readPackageInMemory(PackageLocation.Directory({ path: dir })),
      [],
    );
    assert.include(["accepted", "unchanged"], outcome._tag, `${label}: published`);
  }),
);

/**
 * A learner's rows as a write that states its learner once takes them: decoded by grizzle's
 * decoder, each row's `child` left out, the call's `child` parameter computing it.
 *
 * @param decoded - The decoded rows.
 * @returns The rows without their learner.
 */
const withoutChild = <Row extends { readonly child: unknown }, E>(
  decoded: Result.Result<readonly Row[], E>,
) => Arr.map(Result.getOrThrow(decoded), (row) => Struct.omit(row, ["child"]));

/**
 * Give a case's responses: answered on a fresh stage of the item, or saved on a fresh sitting of
 * the test and submitted by its part's end.
 *
 * @param way - How.
 * @param child - The child who gives them.
 * @param responses - The responses.
 */
const given = (way: Way, child: string, responses: ReadonlyMap<string, Value>) =>
  Effect.gen(function* give() {
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const calls = yield* gradedCalls;
    const sitting = { child, stage: toSittingKey(1n) };

    if (way === "answered") {
      const decided = yield* db.workload.stageFacts.once({
        facts: {
          insert: {
            ItemStage: withoutChild(
              decoder.decode("ItemStage", [
                { ...sitting, package: name, path: ITEM, seed: DECISION },
              ]),
            ),
            StageControl: withoutChild(
              decoder.decode("StageControl", [
                {
                  ...sitting,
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
        params: { child: sitting.child },
      });
      assert.strictEqual(decided._tag, "accepted", `${child}: the stage decided`);

      const answered = yield* calls.answerStage(
        { ...sitting, package: name, path: ITEM },
        { kind: "posted", values: responses },
      );
      assert.strictEqual(answered._tag, "accepted", `${child}: answered`);

      return;
    }

    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: name, path: TEST, seed: DECISION },
    });
    assert.strictEqual(taken._tag, "accepted", `${child}: the test of an upload item is taken`);

    const entered = yield* db.workload.startTest.once({
      facts: {},
      params: { ...sitting, item: ITEM_REF },
    });
    assert.strictEqual(entered._tag, "accepted", `${child}: the entry`);

    const saved = yield* db.workload.saveTestItem.once({
      facts: {},
      params: {
        ...sitting,
        given: toBrowserReading(
          Option.getOrThrow(Arr.head(Arr.fromIterable(entered.reads.entered))).at,
        ),
        item: ITEM_REF,
        ...(yield* rowsOf(responses)),
        ...(yield* saveAnchorOf(
          db.workload.answerInputs.once({
            facts: {},
            params: { child, item: ITEM_REF, stage: sitting.stage },
          }),
        )),
      },
    });
    assert.strictEqual(saved._tag, "accepted", `${child}: the save`);

    const ended = yield* calls.endPart({ ...sitting, by: "candidate", part: "part" });
    assert.strictEqual(ended._tag, "accepted", `${child}: the end, graded`);
  });

describe("a candidate's uploaded files", () => {
  layer(suiteLayerOf(copy), { excludeTestServices: true })(
    "an upload item's responses are stored as file values and read back as the files posted",
    (it) => {
      it.effect(
        "stores both responses as the files posted, answered or saved and submitted, and gathers them into a multiple of one file twice where they are one file and two files where any part differs",
        (ctx) =>
          Effect.gen(function* holdFiles() {
            yield* published.pipe(bounded);
            const { suite } = yield* SuiteLogin;
            const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
            const runs = yield* Ref.make(0);

            yield* searched(
              ctx,
              exhaust(
                {
                  box: "each way of giving (answered on a stage, saved in a simultaneous part and submitted by its end) × the second response the first's file again or the first's with its name, its content type or its digest changed",
                  caseHang: Duration.minutes(2),
                  coverage: requiredInSpace<Situation>(situations),
                  generator: word<Situation>(situations),
                  literal: (situation) => situation,
                  oracle: {
                    kind: "specification",
                    name: "reading `file-value-reference` and QTI 3.0.1 §5.84 qti-multiple, by hand",
                  },
                  suite: "ledger/file-response",
                },
                (situation, c) =>
                  Effect.gen(function* holdCase() {
                    c.note(situation);
                    const { second, way } = partsOf[situation];
                    const k = yield* Ref.getAndUpdate(runs, (n) => n + 1);
                    const child = `user_file${String(k)}`;
                    const posted: readonly (readonly [string, SingleOf<"file">])[] = [
                      ["RESPONSE_A", single("file", first)],
                      ["RESPONSE_B", single("file", secondOf(second))],
                    ];
                    yield* given(way, child, new Map<string, Value>(posted));

                    const singles = Arr.fromIterable(
                      yield* db.workload.snapshotSinglesOf.once({ facts: {}, params: { child } }),
                    ).filter((row) => row.path === ITEM);
                    const multiples = Arr.fromIterable(
                      yield* db.workload.snapshotMultiplesOf.once({
                        facts: {},
                        params: { child },
                      }),
                    ).filter((row) => row.path === ITEM && row.variable === "FILES");
                    const latest = <R extends { readonly at: bigint }>(rows: readonly R[]) => {
                      const at = rows.reduce((most, row) => (row.at > most ? row.at : most), 0n);

                      return rows.filter((row) => row.at === at);
                    };
                    const read = yield* valuesOf(declared, {
                      multiple: latest(multiples),
                      ordered: [],
                      record: [],
                      single: latest(singles),
                    });

                    assert.isTrue(
                      posted.every(([variable, file]) => {
                        const back = read.get(variable);

                        return back?.kind === "single" && sameSingle(back, file);
                      }),
                      `${situation}: each response reads back as the file posted`,
                    );
                    assertThat(
                      latest(multiples).map((row) => row.count),
                      multisetOf(expectedCounts(second)),
                    );
                    const files = read.get("FILES");
                    assert.isTrue(
                      files?.kind === "multiple" &&
                        files.base === "file" &&
                        sameBag(files.values, [first, secondOf(second)]),
                      `${situation}: FILES reads back as the multiple of both files posted`,
                    );
                  }).pipe(Effect.orDie, bounded),
              ),
            );
          }).pipe(Effect.orDie),
      );
    },
  );
});
