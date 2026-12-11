/**
 * CAT 1.0's candidate sessions on the run's result database (`#ledger/cat-step.ts`,
 * `#ledger/cat-writes.ts`; docs/cat/qti-bridge.md): a sitting of a test that begins with an
 * adaptive section, its start and each answer one write of the step's claim with the engine's
 * answer, against a scripted engine (`#ledger/test/cat-registrations.ts`). The start enters the
 * section, its request and `createSession`, and presents the stage's first item; an answer to a
 * stage's last item submits it, `submitResults` with the report of every pool item presented,
 * and presents the next stage's first item, or, where the engine stages nothing, ends the session
 * `engine` (reading `cat-session-end`) and presents the static member after the section. A section
 * with no usable registration ends its session `unavailable` and calls no engine; a failed
 * `createSession` ends it `abandoned` with its incident, and one answered `unknownobject` ends it
 * `section`, after which the application retires the registration the engine holds no more, which
 * ends `unknown` (ruling B8); either way the candidate moves past the section (reading
 * `cat-engine-failure`). A sitting taken and started in one write, as metis's open
 * (`#ledger/cat-step.ts` catOpen), enters its section from the read before the take, under the seed
 * its caller gives both. A registration retired between a submission's step's read and its write
 * refuses the write as stale, since the write reads the end again under the end row's own lock, and
 * the retry, reading it ended, ends the session `section` with no call (docs/cat/open-questions.md,
 * "The end read absent"). The served file states that lock: the writes that borrow it are exactly
 * the four that call an engine for a session and the registration's write, which writes the end
 * (grizzle's `statementsOf`, each change call's `locks`).
 *
 * Where nothing follows the adaptive section, the write that leaves nothing to present ends the
 * test, its part by `event`, the sitting final in it (ruling C1): an answer whose submission the
 * engine ends the session at, a start whose `createSession` fails, an open that finds the section
 * unusable. A write that would leave the session live past the test's last section with nothing
 * presented is refused ("Test ends with its last section"), nothing of it standing. The
 * candidate's end of the part submits, closing, every item presented and not reported, then ends
 * the session `platform`, its `endSession` sent. An administration's end of a sitting whose session
 * lives withdraws it, its `endSession` sent and its abort recorded, and submits nothing (ruling
 * C2); of one whose session is not live, ended by its engine, lost, abandoned or unavailable, it
 * withdraws nothing and calls nothing, and where the session's registration was retired while it
 * lived the end ends the session `section`, with no call; either way the static member after the
 * section is placed, by the session's end or by the part's. An administration's end while a static
 * member's evaluation is pending leaves the sitting not final until the evaluation completes. A
 * test outcome an engine sets (`external-scored`) is fed from the submission that reports it, and
 * the next submission's report carries it in force with what the test's outcome processing set
 * from it. Two answers of one item graded on one read: the later write is refused as stale at the
 * first's claim, and its retry finds the item's session closed.
 *
 * One package is published: four choice items, each correct at `A` and scored by `match_correct`,
 * an essay `e` whose `SCORE` is a `rubric-score` draw's, a settings file, a usage data document,
 * and twenty tests ({@link tests}) of one linear, individual part `P` around an adaptive section
 * `S`, naming the scripted engine, each of a shape ({@link Shape}): twelve `followed`, a static
 * section `T` of `s` after `S`; six `last`, `S` the test's last section; `merged.xml` `gated`, its
 * test outcome `GATE` its engine's; `pending.xml` `essayFirst`, `e` before `S`. Every test's `S`
 * pools `a`, `b` and `c` but `evaluated.xml`'s, which pools `a` and `e`, so its delivery is
 * refused: an item whose processing can await an evaluation is no CAT pool item yet (reading
 * `cat-processed-before-submit`).
 *
 * Each call's rows are held to an oracle of its own, apart from the step: the script's answers and
 * the order of the calls state every stage, submission, report and place, written out by hand, and
 * `match_correct` states each item's `SCORE` (QTI 3.0.1 §5.113: 1 where the response matches the
 * correct response). Reading `cat-skipped-item` states a skip's report: its built-ins, `duration`,
 * `numAttempts` 1 and `completionStatus`, status `final`, and no declared response and no `SCORE`,
 * at every submission that reports it. Reading `cat-datestamps` states the datestamps: an item
 * closed by a claim's own write is dated as that claim's test result, an item keeps its datestamp
 * at every later submission, and each submission stores its test result's.
 *
 * @module
 */
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { createHash, createHmac, randomBytes } from "node:crypto";
import * as g from "@bjornpagen/grizzle";
import * as gCompile from "@bjornpagen/grizzle/compile";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import type { Source } from "@bjornpagen/testing/source";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, layer } from "@effect/vitest";
import { profileStating } from "@qti-pie/afa-pnp/model.ts";
import type { AccessForAllPnp } from "@qti-pie/afa-pnp/model.ts";
import { writePnpDocument } from "@qti-pie/afa-pnp/write.ts";
import { readPackageInMemory } from "@qti-pie/pantry/test/admission.ts";
import { PackageLocation } from "@qti-pie/pantry/package/read.ts";
import { nameHexOf } from "@qti-pie/pantry/qti/limits.ts";
import { nameOfFiles } from "#ledger/test/package-name.ts";
import { snapshotIn } from "@qti-pie/plan-budget/served.ts";
import { textValue } from "@qti-pie/processing/value.ts";
import { Array as Arr, Duration, Effect, FileSystem, Option, Ref, Result, Schema } from "effect";
import { catSectionOf, registerSection, retireSection } from "#ledger/cat/registrations.ts";
import type { CatSectionKey } from "#ledger/cat/registrations.ts";
import { stated, unstated } from "#ledger/cat/seam.ts";
import type {
  AckAnswer,
  CatEngine,
  CreateSessionOut,
  EngineAnswer,
  GetSectionOut,
  Section,
  StatusDetail,
  SubmitResultsOut,
} from "#ledger/cat/seam.ts";
import { datestampOf } from "#ledger/cat-report.ts";
import { noFinish } from "#ledger/cat-step.ts";
import type { Posted } from "#ledger/grading/answer.ts";
import { toDecisionSeed, toSittingKey } from "#ledger/keys.ts";
import { operatorTagPrefix } from "#ledger/registry/operators.ts";
import type { PublishedRubric } from "#ledger/rubrics.ts";
import { toBrowserReading } from "#ledger/sittings.ts";
import {
  catStateOf,
  luidTakenOf,
  registrationCall,
  scriptedEngine,
} from "#ledger/test/cat-registrations.ts";
import type { Script } from "#ledger/test/cat-registrations.ts";
import { gradedCallsWith } from "#ledger/test/graded-calls.ts";
import type { SittingCall } from "#ledger/test/graded-calls.ts";
import { resultMigrations } from "#ledger/test/result-database.ts";
import { grader, ResultSuite } from "#ledger/test/result-level.ts";
import { publishedOf, suiteLayerOf, SuiteLogin } from "#ledger/test/result-suite.ts";

/**
 * The package's label: its folder's prefix and what an assertion names it by.
 */
const testLabel = "catses";

/**
 * This run's children, so a replay of the file meets no sitting of an earlier run.
 */
const run = randomBytes(6).toString("hex");

/**
 * The decision each sitting is taken under.
 */
const DECISION = toDecisionSeed("5c2e8a71-3f94-4d06-b1e7-9a4c0d6f2b58");

/**
 * QTI 3.0's assessment namespace.
 */
const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * A choice item of identifier `identifier`, correct at `A`, its `SCORE` by `match_correct`, its
 * interaction shuffling `A`, `B` and `C`, `D` fixed last.
 *
 * @param identifier - The item's identifier.
 * @returns Its text.
 */
const itemOf = (identifier: string): string =>
  [
    `<qti-assessment-item xmlns="${asi}" identifier="${identifier}" title="${identifier}" adaptive="false" time-dependent="false">`,
    '<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier">',
    "<qti-correct-response><qti-value>A</qti-value></qti-correct-response>",
    "</qti-response-declaration>",
    '<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>',
    "<qti-item-body>",
    '<qti-choice-interaction response-identifier="RESPONSE" max-choices="1" shuffle="true">',
    '<qti-simple-choice identifier="A">A</qti-simple-choice>',
    '<qti-simple-choice identifier="B">B</qti-simple-choice>',
    '<qti-simple-choice identifier="C">C</qti-simple-choice>',
    '<qti-simple-choice identifier="D" fixed="true">D</qti-simple-choice>',
    "</qti-choice-interaction>",
    "</qti-item-body>",
    '<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/>',
    "</qti-assessment-item>",
  ].join("");

/**
 * The rubric version the essay is graded against, published beside the package: one criterion,
 * `ideas`, of top level 1, so the essay's most is 1.
 */
const essayRubric: PublishedRubric = {
  caps: [],
  combine: { kind: "weighted", weights: new Map([["ideas", 1]]) },
  criteria: [{ criterion: "ideas", top: 1 }],
  family: "cat-force",
  model: "openai/gpt-4-0314",
  text: { body: "Judge the ideas and the conventions.", form: "criteria" },
  version: 1n,
};

/**
 * An item whose response processing awaits an evaluation: an extended-text response whose `SCORE`
 * is one `rubric-score` grade's against {@link essayRubric}, an application of a recorded class
 * (`RecordedApplication`).
 *
 * @param identifier - The item's identifier.
 * @returns Its text.
 */
const essayOf = (identifier: string): string =>
  [
    `<qti-assessment-item xmlns="${asi}" identifier="${identifier}" title="${identifier}" adaptive="false" time-dependent="false">`,
    '<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/>',
    '<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/>',
    '<qti-outcome-declaration identifier="DRAW" cardinality="record" view="author"/>',
    "<qti-item-body>",
    '<qti-extended-text-interaction response-identifier="RESPONSE"/>',
    "</qti-item-body>",
    "<qti-response-processing>",
    `<qti-set-outcome-value identifier="DRAW"><qti-custom-operator class="rubric-score" definition="${operatorTagPrefix}rubric-score"><qti-variable identifier="RESPONSE"/><qti-base-value base-type="identifier">${essayRubric.family}</qti-base-value><qti-base-value base-type="integer">1</qti-base-value><qti-null/></qti-custom-operator></qti-set-outcome-value>`,
    '<qti-set-outcome-value identifier="SCORE"><qti-field-value field-identifier="score"><qti-variable identifier="DRAW"/></qti-field-value></qti-set-outcome-value>',
    "</qti-response-processing>",
    "</qti-assessment-item>",
  ].join("");

/**
 * How a test is made around its adaptive section `S`: `followed`, the static section `T` after it;
 * `last`, nothing after it, `S` the test's last section; `gated`, `S` alone too, the test declaring
 * `GATE`, which an engine sets (`external-scored="externalMachine"`), and `VERDICT`, its outcome
 * processing setting `VERDICT` to `GATE`; `essayFirst`, the static section `R` of the essay `e`
 * before it, `S` the test's last section.
 */
type Shape = "essayFirst" | "followed" | "gated" | "last";

/**
 * The tests, by path, each with its adaptive section's pool and its shape ({@link Shape}): one
 * linear, individual part `P` around the adaptive section `S`, naming the scripted engine. Only
 * `evaluated.xml`'s pool holds the essay `e`.
 */
const tests = [
  ["failed.xml", ["a", "b", "c"], "followed"],
  ["flow.xml", ["a", "b", "c"], "followed"],
  ["open.xml", ["a", "b", "c"], "followed"],
  ["pnp.xml", ["a", "b", "c"], "followed"],
  ["race.xml", ["a", "b", "c"], "followed"],
  ["unavailable.xml", ["a", "b", "c"], "followed"],
  ["unknown.xml", ["a", "b", "c"], "followed"],
  ["doubled.xml", ["a", "b", "c"], "followed"],
  ["event.xml", ["a", "b", "c"], "followed"],
  ["retired.xml", ["a", "b", "c"], "followed"],
  ["evaluated.xml", ["a", "e"], "followed"],
  ["last.xml", ["a", "b", "c"], "last"],
  ["lastFailed.xml", ["a", "b", "c"], "last"],
  ["nothing.xml", ["a", "b", "c"], "last"],
  ["withdrawn.xml", ["a", "b", "c"], "last"],
  ["closing.xml", ["a", "b", "c"], "last"],
  ["broken.xml", ["a", "b", "c"], "last"],
  ["merged.xml", ["a", "b", "c"], "gated"],
  ["pending.xml", ["a", "b", "c"], "essayFirst"],
  ["skipped.xml", ["a", "b", "c"], "followed"],
] as const satisfies readonly (readonly [string, readonly string[], Shape])[];

/**
 * A test's path.
 */
type TestPath = (typeof tests)[number][0];

/**
 * A test's identifier: `test` and its index among {@link tests}.
 *
 * @param path - The test's path.
 * @returns Its identifier.
 */
const testIdentifierOf = (path: TestPath): string =>
  `test${String(tests.findIndex(([each]) => each === path))}`;

/**
 * A test's text.
 *
 * @param identifier - The test's identifier.
 * @param pool - Its adaptive section's item refs, each its item's identifier.
 * @param shape - How the test is made around its adaptive section.
 * @returns Its text.
 */
const testOf = (identifier: string, pool: readonly string[], shape: Shape): string =>
  [
    `<qti-assessment-test xmlns="${asi}" identifier="${identifier}" title="${identifier}">`,
    ...(shape === "gated"
      ? [
          '<qti-outcome-declaration identifier="GATE" cardinality="single" base-type="identifier" external-scored="externalMachine"/>',
          '<qti-outcome-declaration identifier="VERDICT" cardinality="single" base-type="identifier"/>',
        ]
      : []),
    '<qti-test-part identifier="P" navigation-mode="linear" submission-mode="individual">',
    ...(shape === "essayFirst"
      ? [
          '<qti-assessment-section identifier="R" title="R" visible="true">',
          '<qti-assessment-item-ref identifier="e" href="e.xml"/>',
          "</qti-assessment-section>",
        ]
      : []),
    '<qti-assessment-section identifier="S" title="S" visible="true">',
    '<qti-adaptive-selection><qti-adaptive-engine-ref identifier="E" href="https://engine.invalid/cat/v1"/>',
    '<qti-adaptive-settings-ref identifier="CFG" href="settings.json"/>',
    '<qti-usagedata-ref identifier="UD" href="usage.xml"/>',
    "</qti-adaptive-selection>",
    ...pool.map((item) => `<qti-assessment-item-ref identifier="${item}" href="${item}.xml"/>`),
    "</qti-assessment-section>",
    ...(shape === "followed"
      ? [
          '<qti-assessment-section identifier="T" title="T" visible="true">',
          '<qti-assessment-item-ref identifier="s" href="s.xml"/>',
          "</qti-assessment-section>",
        ]
      : []),
    "</qti-test-part>",
    ...(shape === "gated"
      ? [
          "<qti-outcome-processing>",
          '<qti-set-outcome-value identifier="VERDICT"><qti-variable identifier="GATE"/></qti-set-outcome-value>',
          "</qti-outcome-processing>",
        ]
      : []),
    "</qti-assessment-test>",
  ].join("");

/**
 * The settings file's content.
 */
const settings = new TextEncoder().encode('{"model":"rasch"}');

/**
 * The usage data document's content: one statistic of item `a`.
 */
const usage = new TextEncoder().encode(
  [
    '<usageData xmlns="http://www.imsglobal.org/xsd/imsqti_usagedata_v3p0">',
    '<ordinaryStatistic name="difficulty" context="http://engine.invalid/irt"><targetObject identifier="a"/>',
    '<value baseType="float">0.4</value>',
    "</ordinaryStatistic>",
    "</usageData>",
  ].join(""),
);

/**
 * The choice items' identifiers.
 */
const choices = ["a", "b", "c", "s"] as const;

/**
 * Every item's identifier: the choice items' and the essay's, `e`.
 */
const items = [...choices, "e"] as const;

/**
 * The package's entries: the manifest, the items, the tests, the settings file and the usage data.
 */
const entries: ReadonlyMap<string, Uint8Array> = new Map([
  ...Object.entries({
    "imsmanifest.xml": `<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources>${[
      ...tests.map(
        ([path], at) =>
          `<resource identifier="T${String(at)}" type="imsqti_test_xmlv3p0" href="${path}"><file href="${path}"/>${items.map((item) => `<dependency identifierref="I${item}"/>`).join("")}<dependency identifierref="C"/><dependency identifierref="U"/></resource>`,
      ),
      ...items.map(
        (item) =>
          `<resource identifier="I${item}" type="imsqti_item_xmlv3p0" href="${item}.xml"><file href="${item}.xml"/></resource>`,
      ),
      '<resource identifier="C" type="webcontent" href="settings.json"><file href="settings.json"/></resource>',
      '<resource identifier="U" type="qtiusagedata/xml" href="usage.xml"><file href="usage.xml"/></resource>',
    ].join("")}</resources></manifest>`,
    ...Object.fromEntries(choices.map((item) => [`${item}.xml`, itemOf(item)])),
    "e.xml": essayOf("e"),
    ...Object.fromEntries(
      tests.map(([path, pool, shape]) => [path, testOf(testIdentifierOf(path), pool, shape)]),
    ),
  }).map(([path, text]) => [path, new TextEncoder().encode(text)] as const),
  ["settings.json", settings],
  ["usage.xml", usage],
]);

/**
 * The package's name, its content's digest, as its publish names it.
 */
const testPackage = await nameOfFiles(Object.fromEntries(entries));

/**
 * The package as the import reads it, the tree its publish stores and its programs compile from.
 */
const packageRead = Effect.scoped(
  Effect.gen(function* read() {
    const fs = yield* FileSystem.FileSystem;
    const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${testLabel}-` });
    for (const [path, bytes] of entries) {
      yield* fs.writeFile(`${dir}/${path}`, bytes);
    }

    return yield* readPackageInMemory(PackageLocation.Directory({ path: dir }));
  }),
);

/**
 * The package, published through the publisher's login (`publishedOf`): accepted the first time,
 * and unchanged after.
 */
const publish = Effect.gen(function* publishPackage() {
  const outcome = yield* publishedOf(yield* packageRead, [essayRubric]);
  assert.include(["accepted", "unchanged"], outcome._tag, `${testLabel}: published`);
});

/**
 * The `Section` every registration and every session call sends: the settings file's and the
 * usage data's content.
 */
const section: Section = catSectionOf({
  metadata: { kind: "unreferenced" },
  settings,
  usagedata: { bytes: usage, kind: "referenced" },
});

/**
 * A success's status.
 */
const success = {
  codeMinor: [],
  description: unstated,
  severity: "status",
} as const satisfies StatusDetail;

/**
 * A success of an operation with no out parameter (`endSection`, `endSession`).
 */
const acked = { kind: "success", status: success } as const satisfies AckAnswer;

/**
 * A `submitResults` answer that ends the session and reports nothing.
 */
const sessionEnd = {
  kind: "success",
  out: { assessmentResult: { kind: "unreported" }, kind: "end" },
  status: success,
} as const satisfies EngineAnswer<SubmitResultsOut>;

/**
 * A `submitResults` answer that stages `listed`, the whole stage, at the state `state`, and reports
 * nothing.
 *
 * @param listed - The stage's items.
 * @param state - The engine's state.
 * @returns The answer.
 */
const stagedAs = (listed: readonly [string, ...string[]], state: string) =>
  ({
    kind: "success",
    out: {
      assessmentResult: { kind: "unreported" },
      kind: "stage",
      nextItems: { itemIdentifiers: listed, stageLength: { kind: "whole" } },
      sessionState: { kind: "carried", state },
    },
    status: success,
  }) satisfies EngineAnswer<SubmitResultsOut>;

/**
 * A `createSession` answer of the session `identifier`: its first stage `listed`, the whole stage,
 * at the state `state`.
 *
 * @param identifier - The session's identifier.
 * @param listed - The first stage's items.
 * @param state - The engine's state.
 * @returns The answer.
 */
const openedOf = (identifier: string, listed: readonly [string, ...string[]], state: string) =>
  ({
    kind: "success",
    out: {
      nextItems: { itemIdentifiers: listed, stageLength: { kind: "whole" } },
      sessionIdentifier: identifier,
      sessionState: { kind: "carried", state },
    },
    status: success,
  }) satisfies EngineAnswer<CreateSessionOut>;

/**
 * An answer that the engine holds no such object (IM §7.3.9 `unknownobject`): a failure whose code
 * minor fields name it.
 */
const unknownObject = {
  kind: "failure",
  status: {
    codeMinor: [{ name: "engine", value: "unknownobject" }],
    description: unstated,
    severity: "error",
  },
} as const satisfies EngineAnswer<never> & AckAnswer;

/**
 * A test's adaptive section's key, by its place pantry's `AdaptiveRefTarget` reads.
 *
 * @param path - The test's path.
 * @returns The key.
 */
const keyOf = (path: TestPath) =>
  Effect.gen(function* sectionKey() {
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const files = [
      ...(yield* db.workload.catSectionFilesOf.once({ facts: {}, params: { path, testPackage } })),
    ];
    const first = files[0];
    assert.isDefined(first, `${path}: its adaptive section's files`);

    return { path, section: first.section, testPackage } satisfies CatSectionKey;
  });

/**
 * A test's section registered, as an application registers it: `createSection` answered with
 * `identifier`, and `getSection` with the section's pool, so it is usable.
 *
 * @param path - The test's path.
 * @param identifier - The section's identifier, as the engine returns it.
 * @returns The section's key.
 */
const registered = (path: TestPath, identifier: string) =>
  Effect.gen(function* register() {
    const key = yield* keyOf(path);
    const registrar = scriptedEngine({
      createSection: [{ kind: "success", out: { sectionIdentifier: identifier }, status: success }],
      getSection: [
        {
          kind: "success",
          out: { items: { itemIdentifiers: ["a", "b", "c"] }, section },
          status: success,
        } satisfies EngineAnswer<GetSectionOut>,
      ],
    });
    const call = yield* registrationCall(
      new Map([["scripted", registrar.engine]]),
      (state) =>
        registerSection({ engine: "scripted", key, luidTaken: luidTakenOf, section, state }),
      key,
    );
    assert.strictEqual(call.written._tag, "accepted", `${path}: the section is registered`);

    return key;
  });

/**
 * A choice of `A`, the correct response.
 */
const correct: Posted = {
  kind: "posted",
  values: new Map([["RESPONSE", textValue("identifier", "A")]]),
};

/**
 * A fresh child's sitting of `path`, taken, the child named by `name`, and the suite's graded
 * calls over `engine`.
 *
 * @param name - What names the child in this run.
 * @param path - The test's path.
 * @param engine - The engine the sitting's CAT steps call.
 * @returns The sitting and the calls.
 */
const sittingAs = (name: string, path: TestPath, engine: CatEngine) =>
  Effect.gen(function* sitting() {
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const taken = { child: `cat-sessions-${run}-${name}`, stage: toSittingKey(1n) };
    const take = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...taken, package: testPackage, path, seed: DECISION },
    });
    assert.strictEqual(take._tag, "accepted", `${path}: taken`);

    const calls = yield* gradedCallsWith(
      yield* packageRead,
      new Map([["scripted", engine]]),
      new Map(),
    );

    return { calls, sitting: taken } as const;
  });

/**
 * A fresh child's sitting of `path`, taken, the child named by the path, and the suite's graded
 * calls over `engine` ({@link sittingAs}).
 *
 * @param path - The test's path.
 * @param engine - The engine the sitting's CAT steps call.
 * @returns The sitting and the calls.
 */
const sittingOf = (path: TestPath, engine: CatEngine) => sittingAs(path, path, engine);

/**
 * A sitting's CAT rows as the CAT read returns them (`catInputs`), each relation's rows in a
 * stated order.
 *
 * @param sitting - The sitting.
 * @returns The rows the oracle states.
 */
const catRowsOf = (sitting: SittingCall) =>
  Effect.gen(function* catRows() {
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const [row] = Arr.fromIterable(
      yield* db.workload.catInputs.once({
        facts: {},
        params: { catPriorDataOf: [], child: sitting.child, stage: sitting.stage },
      }),
    );
    assert.isDefined(row, `${sitting.child}: its CAT read`);

    return {
      ends: row.ends.map(({ by, s }) => ({ by, s })),
      incidents: row.incidents.map(({ i }) => i).toSorted((a, b) => Number(a - b)),
      places: row.places
        .map(({ path, place }) => ({ path, place }))
        .toSorted((a, b) => Number(a.place - b.place)),
      registrations: row.registrations.map(({ engine, identifier, n }) => ({
        engine,
        identifier,
        n,
      })),
      reported: row.reported.map(({ path }) => path).toSorted(),
      requests: row.requests.length,
      sessions: row.sessions.map(({ engine, identifier }) => ({ engine, identifier })),
      stageItems: row.stageItems
        .map(({ i, item, s }) => ({ i, item, s }))
        .toSorted((a, b) => Number(a.s - b.s) || Number(a.i - b.i)),
      stages: row.stages.map(({ s }) => s).toSorted((a, b) => Number(a - b)),
      states: row.states
        .map(({ s, state }) => ({ s, state }))
        .toSorted((a, b) => Number(a.s - b.s)),
    } as const;
  });

/**
 * A sitting's submissions as the CAT read returns them, each with the instant it stores
 * (`CatSubmission.takenAt`) written as a datestamp, in their order.
 *
 * @param sitting - The sitting.
 * @returns The submissions.
 */
const submissionsOf = (sitting: SittingCall) =>
  Effect.gen(function* submissions() {
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const [row] = Arr.fromIterable(
      yield* db.workload.catInputs.once({
        facts: {},
        params: { catPriorDataOf: [], child: sitting.child, stage: sitting.stage },
      }),
    );
    assert.isDefined(row, `${sitting.child}: its CAT read`);

    return row.submissions
      .map(({ s, takenAt }) => ({ s, takenAt: datestampOf(takenAt) }))
      .toSorted((a, b) => Number(a.s - b.s));
  });

/**
 * A sitting's end as the oracle states it: who ended each of its parts (`PartEndedBy`), the
 * sections whose session's abort is recorded (`CatSessionAbort`), by their places, and whether its
 * test's outcome processing ran (`TestOutcomeRun`) and it is final (`SittingFinal`).
 *
 * @param sitting - The sitting.
 * @returns Its end.
 */
const sittingEndOf = (sitting: SittingCall) =>
  Effect.gen(function* sittingEnd() {
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const clocks = yield* db.workload.partClocksOf.once({ facts: {}, params: sitting });
    const aborts = yield* db.workload.catAbortsOf.once({ facts: {}, params: sitting });
    const runs = yield* db.workload.testRunsOf.once({
      facts: {},
      params: { child: sitting.child },
    });
    const finals = yield* db.workload.finalsOf.once({
      facts: {},
      params: { child: sitting.child },
    });

    return {
      aborts: Arr.fromIterable(aborts).map((each) => each.section),
      endedBy: Arr.fromIterable(clocks)
        .flatMap((row) => Arr.fromIterable(row.parts))
        .flatMap((part) => (part.standing.tag === "ended" ? [part.standing.by] : [])),
      final: Arr.fromIterable(finals).some((each) => each.stage === sitting.stage),
      run: Arr.fromIterable(runs).some((each) => each.stage === sitting.stage),
    } as const;
  });

/**
 * What a `submitResults` call reports, as the oracle states it: each item result's identifier,
 * place, status, response and `SCORE`, and the session and state it names.
 */
const Submitted = Schema.Struct({
  resultSet: Schema.Struct({
    assessmentResult: Schema.Struct({
      itemResult: Schema.Array(
        Schema.Struct({
          identifier: Schema.String,
          outcomeVariables: Schema.Array(
            Schema.Struct({
              identifier: Schema.String,
              value: Schema.optional(Schema.Array(Schema.Struct({ value: Schema.String }))),
            }),
          ),
          responseVariables: Schema.Array(
            Schema.Struct({
              candidateResponse: Schema.Struct({
                value: Schema.optional(Schema.Array(Schema.Struct({ value: Schema.String }))),
              }),
              identifier: Schema.String,
            }),
          ),
          sequenceIndex: Schema.Struct({ value: Schema.Number }),
          sessionStatus: Schema.String,
        }),
      ),
    }),
    sessionState: Schema.Union([
      Schema.Struct({ kind: Schema.Literal("carried"), state: Schema.String }),
      Schema.Struct({ kind: Schema.Literal("stateless") }),
    ]),
  }),
  sectionIdentifier: Schema.String,
  sessionIdentifier: Schema.String,
});

/**
 * A `submitResults` call's report, as the oracle states it.
 *
 * @param input - The call's in parameters.
 * @returns The report.
 */
const reportOf = (input: unknown) =>
  Effect.map(Schema.decodeUnknownEffect(Submitted)(input), ({ resultSet, ...named }) => ({
    ...named,
    items: resultSet.assessmentResult.itemResult.map((each) => ({
      identifier: each.identifier,
      response: (
        each.responseVariables.find(({ identifier }) => identifier === "RESPONSE")
          ?.candidateResponse.value ?? []
      ).map(({ value }) => value),
      score: (
        each.outcomeVariables.find(({ identifier }) => identifier === "SCORE")?.value ?? []
      ).map(({ value }) => value),
      sequenceIndex: each.sequenceIndex.value,
      sessionStatus: each.sessionStatus,
    })),
    sessionState: resultSet.sessionState.kind === "carried" ? resultSet.sessionState.state : "",
  }));

/**
 * What a `submitResults` call reports of each item's variables: each item result's identifier and
 * status, and the names of its response and outcome variables, in report order.
 */
const Named = Schema.Struct({
  resultSet: Schema.Struct({
    assessmentResult: Schema.Struct({
      itemResult: Schema.Array(
        Schema.Struct({
          identifier: Schema.String,
          outcomeVariables: Schema.Array(Schema.Struct({ identifier: Schema.String })),
          responseVariables: Schema.Array(
            Schema.Struct({
              candidateResponse: Schema.Struct({
                value: Schema.optional(Schema.Array(Schema.Struct({ value: Schema.String }))),
              }),
              identifier: Schema.String,
            }),
          ),
          sessionStatus: Schema.String,
        }),
      ),
    }),
  }),
});

/**
 * A `submitResults` call's item results by their variables' names: each item's identifier, status,
 * response and outcome variables' names, and its `numAttempts`.
 *
 * @param input - The call's in parameters.
 * @returns The items.
 */
const variablesOf = (input: unknown) =>
  Effect.map(Schema.decodeUnknownEffect(Named)(input), ({ resultSet }) =>
    resultSet.assessmentResult.itemResult.map((each) => ({
      identifier: each.identifier,
      numAttempts: (
        each.responseVariables.find(({ identifier }) => identifier === "numAttempts")
          ?.candidateResponse.value ?? []
      ).map(({ value }) => value),
      outcomes: each.outcomeVariables.map(({ identifier }) => identifier),
      responses: each.responseVariables.map(({ identifier }) => identifier),
      sessionStatus: each.sessionStatus,
    })),
  );

/**
 * What a `submitResults` call dates: each item result's identifier and datestamp, and the test
 * result's datestamp.
 */
const Dated = Schema.Struct({
  resultSet: Schema.Struct({
    assessmentResult: Schema.Struct({
      itemResult: Schema.Array(
        Schema.Struct({ datestamp: Schema.String, identifier: Schema.String }),
      ),
      testResult: Schema.Struct({ result: Schema.Struct({ datestamp: Schema.String }) }),
    }),
  }),
});

/**
 * A `submitResults` call's datestamps: each item's, by its identifier, and the test's.
 *
 * @param input - The call's in parameters.
 * @returns The datestamps.
 */
const datestampsOf = (input: unknown) =>
  Effect.map(Schema.decodeUnknownEffect(Dated)(input), ({ resultSet }) => ({
    items: new Map(
      resultSet.assessmentResult.itemResult.map((each) => [each.identifier, each.datestamp]),
    ),
    test: resultSet.assessmentResult.testResult.result.datestamp,
  }));

/**
 * What a `submitResults` call reports of each item's choices: each item result's identifier and
 * each response variable's `choiceSequence`.
 */
const Sequenced = Schema.Struct({
  resultSet: Schema.Struct({
    assessmentResult: Schema.Struct({
      itemResult: Schema.Array(
        Schema.Struct({
          identifier: Schema.String,
          responseVariables: Schema.Array(
            Schema.Struct({
              choiceSequence: Schema.Array(Schema.String),
              identifier: Schema.String,
            }),
          ),
        }),
      ),
    }),
  }),
});

/**
 * A `submitResults` call's choice sequences: each item's, by its identifier, each by the response
 * variable that carries one.
 *
 * @param input - The call's in parameters.
 * @returns The sequences.
 */
const sequencesOf = (input: unknown) =>
  Effect.map(Schema.decodeUnknownEffect(Sequenced)(input), ({ resultSet }) =>
    resultSet.assessmentResult.itemResult.map((each) => ({
      identifier: each.identifier,
      sequences: each.responseVariables.flatMap(({ choiceSequence, identifier }) =>
        choiceSequence.length === 0 ? [] : [{ choiceSequence, identifier }],
      ),
    })),
  );

/**
 * The order the candidate is shown a choice item's choices in (reading `cat-maximal-report`), from
 * the definition of a served item's shuffle alone, none of plate's or the ledger's code: the
 * item's shuffle seed, HMAC-SHA-256 keyed by the decision's seed over `shuffle`, the package and
 * the item's identifier, written in hex; `A`, `B` and `C` ranked by HMAC-SHA-256 keyed by that
 * seed over the response's identifier and the choice's, in ascending hex; then `D`, fixed at its
 * document position, last. Fields are joined by U+001F.
 *
 * @param identifier - The item's identifier.
 * @returns The order, as the one `IdentifierList` a report sends.
 */
const shownOrderOf = (identifier: string): string => {
  const keyed = (key: string, fields: readonly string[]) =>
    createHmac("sha256", key).update(fields.join("\u001F")).digest("hex");
  const seed = keyed(DECISION, ["shuffle", nameHexOf(testPackage), identifier]);
  const ranked = ["A", "B", "C"].toSorted((x, y) => {
    const [a, b] = [keyed(seed, ["RESPONSE", x]), keyed(seed, ["RESPONSE", y])];

    return a < b ? -1 : a > b ? 1 : 0;
  });

  return [...ranked, "D"].join(" ");
};

/**
 * An item the oracle states a submission reports: answered `A`, so `SCORE` 1, closed, at `place`.
 *
 * @param identifier - The item's identifier.
 * @param place - Its place in the sitting.
 * @returns The item.
 */
const reportedItem = (identifier: string, place: number) => ({
  identifier,
  response: ["A"],
  score: ["1"],
  sequenceIndex: place,
  sessionStatus: "final",
});

/**
 * What a `submitResults` call reports of the test, as the oracle states it: each test outcome's
 * identifier and values.
 */
const SubmittedTest = Schema.Struct({
  resultSet: Schema.Struct({
    assessmentResult: Schema.Struct({
      testResult: Schema.Struct({
        result: Schema.Struct({
          outcomeVariables: Schema.Array(
            Schema.Struct({
              identifier: Schema.String,
              value: Schema.optional(Schema.Array(Schema.Struct({ value: Schema.String }))),
            }),
          ),
        }),
      }),
    }),
  }),
});

/**
 * The test outcomes named `names` a `submitResults` call reports, each with its values, in
 * code-unit order of their names.
 *
 * @param input - The call's in parameters.
 * @param names - The outcomes' identifiers.
 * @returns The outcomes.
 */
const testReportOf = (input: unknown, names: readonly string[]) =>
  Effect.map(Schema.decodeUnknownEffect(SubmittedTest)(input), ({ resultSet }) =>
    resultSet.assessmentResult.testResult.result.outcomeVariables
      .filter(({ identifier }) => names.includes(identifier))
      .map(({ identifier, value }) => ({
        identifier,
        value: (value ?? []).map((each) => each.value),
      }))
      .toSorted((a, b) => (a.identifier < b.identifier ? -1 : a.identifier > b.identifier ? 1 : 0)),
  );

/**
 * A `createSession` answer of the session `identifier`: its first stage `a` alone, at the state
 * `st-0`.
 *
 * @param identifier - The session's identifier.
 * @returns The answer.
 */
const openedAs = (identifier: string) => openedOf(identifier, ["a"], "st-0");

/**
 * A child's PNP: flashing content avoided, the glossary prohibited, every other feature unstated.
 */
const profile: AccessForAllPnp = {
  ...profileStating({ "glossary-on-screen": { _tag: "prohibited" } }),
  hazardAvoidance: ["flashing"],
};

/**
 * A `createSession` answer that fails.
 */
const nothingToDraw = {
  kind: "failure",
  status: { codeMinor: [], description: stated("nothing to draw"), severity: "error" },
} as const satisfies EngineAnswer<never>;

/**
 * A section's registration retired, as an application retires it: `endSection` answered with
 * success, so the registration ends `retired`.
 *
 * @param key - The section's key.
 * @returns Nothing; a retirement not accepted fails the test.
 */
const retire = (key: CatSectionKey) =>
  Effect.gen(function* retiring() {
    const retirer = scriptedEngine({ endSection: [acked] });
    const retired = yield* registrationCall(
      new Map([["scripted", retirer.engine]]),
      (state) => retireSection({ key, section, state }),
      key,
    );
    assert.strictEqual(retired.written._tag, "accepted", `${key.path}: the registration retired`);
  });

/**
 * A way a session is not live at an administration's end of its part: ended by its engine at a
 * submission, `lost` at one its engine answered `unknownobject`, `abandoned` at a failed
 * `createSession`, `unavailable` with no usable registration, or `section`, its registration
 * retired while it lived, by which the end itself ends it.
 */
type NotLive = "abandoned" | "engine" | "lost" | "section" | "unavailable";

/**
 * Every way a session is not live at an administration's end.
 */
const notLive = (source: Source) =>
  source.draw(element<NotLive>(["abandoned", "engine", "lost", "section", "unavailable"]));

/**
 * A way's sitting, as the oracle states it: the test it sits, its engine's answers, what it does
 * before the end beside its start (answers `a`, has its registration retired, or nothing), the
 * calls its engine is handed, none at the end, the stage after which its session ends, and its
 * places: `s` after the section, placed by the session's end, or, where the end ends it, by the
 * end.
 *
 * @param way - The way.
 * @param session - The identifier its engine gives the session it opens.
 * @returns The sitting.
 */
const notLiveOf = (way: NotLive, session: string) => {
  switch (way) {
    case "abandoned": {
      return {
        calls: ["createSession"],
        path: "event.xml",
        places: [{ path: "s.xml", place: 1n }],
        reach: "start",
        s: 0n,
        script: { createSession: [nothingToDraw] },
      } as const satisfies NotLiveSitting;
    }
    case "engine": {
      return {
        calls: ["createSession", "submitResults"],
        path: "event.xml",
        places: [
          { path: "a.xml", place: 1n },
          { path: "s.xml", place: 2n },
        ],
        reach: "answer",
        s: 1n,
        script: {
          createSession: [openedAs(session)],
          submitResults: [sessionEnd],
        },
      } as const satisfies NotLiveSitting;
    }
    case "lost": {
      return {
        calls: ["createSession", "submitResults"],
        path: "event.xml",
        places: [
          { path: "a.xml", place: 1n },
          { path: "s.xml", place: 2n },
        ],
        reach: "answer",
        s: 1n,
        script: { createSession: [openedAs(session)], submitResults: [unknownObject] },
      } as const satisfies NotLiveSitting;
    }
    case "section": {
      return {
        calls: ["createSession"],
        path: "retired.xml",
        places: [
          { path: "a.xml", place: 1n },
          { path: "s.xml", place: 2n },
        ],
        reach: "retire",
        s: 0n,
        script: { createSession: [openedAs(session)] },
      } as const satisfies NotLiveSitting;
    }
    case "unavailable": {
      return {
        calls: [],
        path: "unavailable.xml",
        places: [{ path: "s.xml", place: 1n }],
        reach: "start",
        s: 0n,
        script: {},
      } as const satisfies NotLiveSitting;
    }
  }
};

/**
 * A way's sitting ({@link notLiveOf}).
 */
interface NotLiveSitting {
  readonly calls: readonly string[];
  readonly path: TestPath;
  readonly places: readonly { readonly path: string; readonly place: bigint }[];
  readonly reach: "answer" | "retire" | "start";
  readonly s: bigint;
  readonly script: Script;
}

describe("CAT 1.0's candidate sessions", () => {
  layer(suiteLayerOf("cat_sessions"), { excludeTestServices: true })(
    "a sitting's start and answers, each one write of its step's claim and its engine's answer",
    (it) => {
      it.effect(
        "enters the section, stages and submits it twice, and the engine's end presents the member after it",
        () =>
          Effect.gen(function* flow() {
            yield* publish;
            yield* registered("flow.xml", "sec-1");
            const scripted = scriptedEngine({
              createSession: [openedOf("ses-1", ["a"], "st-0")],
              submitResults: [stagedAs(["b"], "st-1"), sessionEnd],
            });
            const { calls, sitting } = yield* sittingOf("flow.xml", scripted.engine);

            const started = yield* calls.startCat(sitting);
            assert.strictEqual(started._tag, "accepted", "the start enters the section");
            assert.deepStrictEqual(
              scripted.calls.map(({ operation }) => operation),
              ["createSession"],
              "the start's one call",
            );
            assert.deepStrictEqual(
              scripted.calls[0]?.input,
              {
                section,
                sectionIdentifier: "sec-1",
                session: { personalNeedsAndPreferences: unstated, priorData: [] },
              },
              "the session requested of the section's registration, with no prior data",
            );
            assert.deepStrictEqual(
              yield* catRowsOf(sitting),
              {
                ends: [],
                incidents: [],
                places: [{ path: "a.xml", place: 1n }],
                registrations: [{ engine: "scripted", identifier: "sec-1", n: 1n }],
                reported: [],
                requests: 1,
                sessions: [{ engine: "scripted", identifier: "ses-1" }],
                stageItems: [{ i: 1n, item: "a", s: 0n }],
                stages: [0n],
                states: [{ s: 0n, state: "st-0" }],
              },
              "the request, the session and its first stage, and a placed at 1",
            );

            const given = toBrowserReading(0n);
            const first = yield* calls.answer(
              { ...sitting, given, item: "a", next: { kind: "last" } },
              correct,
            );
            assert.strictEqual(first._tag, "accepted", "a's answer submits stage 0");
            assert.deepStrictEqual(
              scripted.calls.map(({ operation }) => operation),
              ["createSession", "submitResults"],
              "a's answer, the stage's last, its one call",
            );
            assert.deepStrictEqual(
              yield* reportOf(scripted.calls[1]?.input),
              {
                items: [reportedItem("a", 1)],
                sectionIdentifier: "sec-1",
                sessionIdentifier: "ses-1",
                sessionState: "st-0",
              },
              "submission 1 reports a, with stage 0's state",
            );

            const second = yield* calls.answer(
              { ...sitting, given, item: "b", next: { kind: "last" } },
              correct,
            );
            assert.strictEqual(second._tag, "accepted", "b's answer submits stage 1");
            assert.deepStrictEqual(
              scripted.calls.map(({ operation }) => operation),
              ["createSession", "submitResults", "submitResults"],
              "b's answer, the stage's last, its one call",
            );
            assert.deepStrictEqual(
              yield* reportOf(scripted.calls[2]?.input),
              {
                items: [reportedItem("a", 1), reportedItem("b", 2)],
                sectionIdentifier: "sec-1",
                sessionIdentifier: "ses-1",
                sessionState: "st-1",
              },
              "submission 2 reports a and b, every pool item presented, with stage 1's state",
            );
            assert.deepStrictEqual(
              yield* sequencesOf(scripted.calls[2]?.input),
              [
                {
                  identifier: "a",
                  sequences: [{ choiceSequence: [shownOrderOf("a")], identifier: "RESPONSE" }],
                },
                {
                  identifier: "b",
                  sequences: [{ choiceSequence: [shownOrderOf("b")], identifier: "RESPONSE" }],
                },
              ],
              "each item's RESPONSE carries its choices in the order the candidate was shown them, one IdentifierList, and no built-in carries one (IM §7.1.12.4; reading cat-maximal-report)",
            );
            const dated = [
              yield* datestampsOf(scripted.calls[1]?.input),
              yield* datestampsOf(scripted.calls[2]?.input),
            ] as const;
            assert.strictEqual(
              dated[0].items.get("a"),
              dated[0].test,
              "a, closed by submission 1's own write, is dated as its test result: the instant the step read the sitting (reading cat-datestamps)",
            );
            assert.strictEqual(
              dated[1].items.get("a"),
              dated[0].items.get("a"),
              "a carries one datestamp across submissions 1 and 2, the instant its result was recorded (IM §7.1.5.3; reading cat-datestamps)",
            );
            assert.strictEqual(
              dated[1].items.get("b"),
              dated[1].test,
              "b, closed by submission 2's own write, is dated as its test result",
            );
            assert.deepStrictEqual(
              yield* submissionsOf(sitting),
              [
                { s: 1n, takenAt: dated[0].test },
                { s: 2n, takenAt: dated[1].test },
              ],
              "each submission stores the instant its test result is dated at",
            );
            assert.deepStrictEqual(
              yield* catRowsOf(sitting),
              {
                ends: [{ by: "engine", s: 2n }],
                incidents: [],
                places: [
                  { path: "a.xml", place: 1n },
                  { path: "b.xml", place: 2n },
                  { path: "s.xml", place: 3n },
                ],
                registrations: [{ engine: "scripted", identifier: "sec-1", n: 1n }],
                reported: ["a.xml", "b.xml"],
                requests: 1,
                sessions: [{ engine: "scripted", identifier: "ses-1" }],
                stageItems: [
                  { i: 1n, item: "a", s: 0n },
                  { i: 1n, item: "b", s: 1n },
                ],
                stages: [0n, 1n],
                states: [
                  { s: 0n, state: "st-0" },
                  { s: 1n, state: "st-1" },
                ],
              },
              "stage 1 from submission 1's answer, the session ended by the engine after submission 2, c never presented, and s placed after the section",
            );

            const last = yield* calls.answer(
              { ...sitting, given, item: "s", next: { kind: "last" } },
              correct,
            );
            assert.strictEqual(last._tag, "accepted", "s, after the section, is answered");
            const ended = yield* calls.endPart({ ...sitting, by: "candidate", part: "P" });
            assert.strictEqual(ended._tag, "accepted", "the part ends");
            assert.strictEqual(scripted.calls.length, 3, "no call after the session's end");
          }).pipe(bounded),
      );

      it.effect(
        "reports a skipped item final with its built-ins and no declared response and no SCORE, at every submission that reports it, beside an answered one",
        () =>
          Effect.gen(function* skipped() {
            yield* publish;
            yield* registered("skipped.xml", "sec-17");
            const scripted = scriptedEngine({
              createSession: [openedAs("ses-17")],
              submitResults: [stagedAs(["b"], "st-1"), stagedAs(["c"], "st-2"), sessionEnd],
            });
            const { calls, sitting } = yield* sittingOf("skipped.xml", scripted.engine);
            const started = yield* calls.startCat(sitting);
            assert.strictEqual(started._tag, "accepted", "the start enters the section");

            const given = toBrowserReading(0n);
            const first = yield* calls.answer(
              { ...sitting, given, item: "a", next: { kind: "last" } },
              correct,
            );
            assert.strictEqual(first._tag, "accepted", "a's answer submits stage 0");
            const skip = yield* calls.answer(
              { ...sitting, given, item: "b", next: { kind: "last" } },
              { kind: "default" },
            );
            assert.strictEqual(skip._tag, "accepted", "b's skip submits stage 1");
            const last = yield* calls.answer(
              { ...sitting, given, item: "c", next: { kind: "last" } },
              correct,
            );
            assert.strictEqual(last._tag, "accepted", "c's answer submits stage 2");
            assert.deepStrictEqual(
              scripted.calls.map(({ operation }) => operation),
              ["createSession", "submitResults", "submitResults", "submitResults"],
              "each stage's one submission",
            );

            const answered = {
              identifier: "a",
              numAttempts: ["1"],
              outcomes: ["SCORE", "completionStatus"],
              responses: ["RESPONSE", "duration", "numAttempts"],
              sessionStatus: "final",
            };
            const skippedB = {
              identifier: "b",
              numAttempts: ["1"],
              outcomes: ["completionStatus"],
              responses: ["duration", "numAttempts"],
              sessionStatus: "final",
            };
            assert.deepStrictEqual(
              yield* variablesOf(scripted.calls[2]?.input),
              [answered, skippedB],
              "submission 2 reports a with its response and SCORE, and b, skipped, final with its built-ins, numAttempts 1, and no RESPONSE and no SCORE (IG §4.3.1; IM §7.3.6; reading cat-skipped-item)",
            );
            const reported = yield* variablesOf(scripted.calls[3]?.input);
            assert.deepStrictEqual(
              reported.slice(0, 2),
              [answered, skippedB],
              "submission 3 reports a and b again as submission 2 did, b still a skip",
            );
          }).pipe(bounded),
      );

      it.effect(
        "ends a section with no usable registration unavailable, calling no engine, and presents the member after it",
        () =>
          Effect.gen(function* unavailable() {
            yield* publish;
            const scripted = scriptedEngine({});
            const { calls, sitting } = yield* sittingOf("unavailable.xml", scripted.engine);

            const started = yield* calls.startCat(sitting);
            assert.strictEqual(started._tag, "accepted", "the start moves past the section");
            assert.deepStrictEqual(scripted.calls, [], "no engine is called");
            assert.deepStrictEqual(
              yield* catRowsOf(sitting),
              {
                ends: [{ by: "unavailable", s: 0n }],
                incidents: [],
                places: [{ path: "s.xml", place: 1n }],
                registrations: [],
                reported: [],
                requests: 0,
                sessions: [],
                stageItems: [],
                stages: [],
                states: [],
              },
              "the session's end, unrequested, and s placed at 1",
            );

            const answered = yield* calls.answer(
              { ...sitting, given: toBrowserReading(0n), item: "s", next: { kind: "last" } },
              correct,
            );
            assert.strictEqual(answered._tag, "accepted", "s is answered");
            const ended = yield* calls.endPart({ ...sitting, by: "candidate", part: "P" });
            assert.strictEqual(ended._tag, "accepted", "the part ends");
          }).pipe(bounded),
      );

      it.effect(
        "ends a section whose createSession fails abandoned, with its incident, and presents the member after it",
        () =>
          Effect.gen(function* failed() {
            yield* publish;
            yield* registered("failed.xml", "sec-2");
            const scripted = scriptedEngine({
              createSession: [nothingToDraw],
            });
            const { calls, sitting } = yield* sittingOf("failed.xml", scripted.engine);

            const started = yield* calls.startCat(sitting);
            assert.strictEqual(started._tag, "accepted", "the start moves past the section");
            assert.deepStrictEqual(
              scripted.calls.map(({ operation }) => operation),
              ["createSession"],
              "the one call, never repeated",
            );
            assert.deepStrictEqual(
              yield* catRowsOf(sitting),
              {
                ends: [{ by: "abandoned", s: 0n }],
                incidents: [1n],
                places: [{ path: "s.xml", place: 1n }],
                registrations: [{ engine: "scripted", identifier: "sec-2", n: 1n }],
                reported: [],
                requests: 1,
                sessions: [],
                stageItems: [],
                stages: [],
                states: [],
              },
              "the request, its incident and the session's end, and s placed at 1",
            );

            const answered = yield* calls.answer(
              { ...sitting, given: toBrowserReading(0n), item: "s", next: { kind: "last" } },
              correct,
            );
            assert.strictEqual(answered._tag, "accepted", "s is answered");
            assert.strictEqual(scripted.calls.length, 1, "no call after the session's end");
          }).pipe(bounded),
      );

      it.effect(
        "takes a sitting and enters its section in one write, under the seed its caller draws, as metis's open",
        () =>
          Effect.gen(function* opened() {
            yield* publish;
            yield* registered("open.xml", "sec-3");
            const scripted = scriptedEngine({
              createSession: [openedOf("ses-3", ["b"], "st-0")],
            });
            const calls = yield* gradedCallsWith(
              yield* packageRead,
              new Map([["scripted", scripted.engine]]),
              new Map(),
            );
            const sitting = { child: `cat-sessions-${run}-open.xml`, stage: toSittingKey(1n) };

            const open = yield* calls.openCat({
              ...sitting,
              package: testPackage,
              path: "open.xml",
              seed: DECISION,
            });
            assert.strictEqual(open._tag, "accepted", "the take and the start are one write");
            assert.deepStrictEqual(
              scripted.calls,
              [
                {
                  input: {
                    section,
                    sectionIdentifier: "sec-3",
                    session: { personalNeedsAndPreferences: unstated, priorData: [] },
                  },
                  operation: "createSession",
                },
              ],
              "the open's one call, made before its write, with no prior data",
            );
            assert.deepStrictEqual(
              yield* catRowsOf(sitting),
              {
                ends: [],
                incidents: [],
                places: [{ path: "b.xml", place: 1n }],
                registrations: [{ engine: "scripted", identifier: "sec-3", n: 1n }],
                reported: [],
                requests: 1,
                sessions: [{ engine: "scripted", identifier: "ses-3" }],
                stageItems: [{ i: 1n, item: "b", s: 0n }],
                stages: [0n],
                states: [{ s: 0n, state: "st-0" }],
              },
              "the request, the session and its first stage, and b placed at 1",
            );
            const { suite } = yield* SuiteLogin;
            const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
            assert.deepStrictEqual(
              Arr.fromIterable(
                yield* db.workload.catInputs.once({
                  facts: {},
                  params: { catPriorDataOf: [], ...sitting },
                }),
              ).map(({ seed }) => seed),
              [DECISION],
              "the sitting taken under the seed its read was",
            );
          }).pipe(bounded),
      );
      it.effect(
        "sends the child's PNP as the Base64 of afa-pnp's text and keeps its SHA-256, and a child with none no PNP and no digest, neither demographics",
        () =>
          Effect.gen(function* pnp() {
            yield* publish;
            yield* registered("pnp.xml", "sec-16");
            const scripted = scriptedEngine({
              createSession: [openedAs("ses-pnp-1"), openedAs("ses-pnp-2")],
            });
            const { suite } = yield* SuiteLogin;
            const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
            const held = { child: `cat-sessions-${run}-pnp-held`, stage: toSittingKey(1n) };
            const none = { child: `cat-sessions-${run}-pnp-none`, stage: toSittingKey(1n) };
            const takeOf = (taken: SittingCall) =>
              db.workload.takeSitting.once({
                facts: {},
                params: { ...taken, package: testPackage, path: "pnp.xml", seed: DECISION },
              });
            assert.strictEqual((yield* takeOf(held))._tag, "accepted", "the PNP's holder's take");
            assert.strictEqual((yield* takeOf(none))._tag, "accepted", "the other child's take");
            const calls = yield* gradedCallsWith(
              yield* packageRead,
              new Map([["scripted", scripted.engine]]),
              new Map([[held.child, profile]]),
            );
            const written = new TextEncoder().encode(
              writePnpDocument({ _tag: "access-for-all-pnp", profile }),
            );

            const started = yield* calls.startCat(held);
            assert.strictEqual(started._tag, "accepted", "the PNP's holder enters the section");
            assert.deepStrictEqual(
              scripted.calls.map(({ input, operation }) => ({ input, operation })),
              [
                {
                  input: {
                    section,
                    sectionIdentifier: "sec-16",
                    session: {
                      personalNeedsAndPreferences: {
                        kind: "stated",
                        pnp: Buffer.from(written).toString("base64"),
                      },
                      priorData: [],
                    },
                  },
                  operation: "createSession",
                },
              ],
              "the request carries the PNP as RFC 4648 Base64 of afa-pnp's canonical text, and no demographics (IM §7.1.15)",
            );
            assert.deepStrictEqual(
              Arr.fromIterable(yield* db.workload.catPnpsOf.once({ facts: {}, params: held })).map(
                ({ digest }) => digest.toHex(),
              ),
              [createHash("sha256").update(written).digest("hex")],
              "CatSessionPnp holds the SHA-256 of the PNP's bytes sent",
            );

            const bare = yield* calls.startCat(none);
            assert.strictEqual(bare._tag, "accepted", "the child with no PNP enters the section");
            assert.deepStrictEqual(
              scripted.calls[1],
              {
                input: {
                  section,
                  sectionIdentifier: "sec-16",
                  session: { personalNeedsAndPreferences: unstated, priorData: [] },
                },
                operation: "createSession",
              },
              "the request of a child with no PNP carries no candidate data",
            );
            assert.deepStrictEqual(
              Arr.fromIterable(yield* db.workload.catPnpsOf.once({ facts: {}, params: none })),
              [],
              "no CatSessionPnp row for a child with no PNP",
            );
          }).pipe(bounded),
      );
      it.effect(
        "refuses as stale a submission whose registration is retired after its step's read, and its retry ends the session section, calling nothing",
        () =>
          Effect.gen(function* raced() {
            yield* publish;
            const key = yield* registered("race.xml", "sec-4");
            const scripted = scriptedEngine({
              createSession: [openedOf("ses-4", ["a"], "st-0")],
              submitResults: [stagedAs(["b"], "st-1")],
            });
            const { calls, sitting } = yield* sittingOf("race.xml", scripted.engine);
            const started = yield* calls.startCat(sitting);
            assert.strictEqual(started._tag, "accepted", "the start enters the section");

            const answered = {
              ...sitting,
              given: toBrowserReading(0n),
              item: "a",
              next: { kind: "last" },
            } as const;
            assert.deepStrictEqual(
              yield* calls.answerAfter(answered, correct, retire(key)),
              { _tag: "stale", keys: [], laws: ["Nothing after a registration's end"] },
              "a's answer, its submission's step having read the registration usable, is refused at its write, which reads the registration's end",
            );
            assert.deepStrictEqual(
              scripted.calls.map(({ operation }) => operation),
              ["createSession", "submitResults"],
              "the refused write's submitResults, made in process before its write",
            );

            const retried = yield* calls.answer(answered, correct);
            assert.strictEqual(retried._tag, "accepted", "the retry reads the registration ended");
            assert.strictEqual(scripted.calls.length, 2, "the retry calls nothing");
            assert.deepStrictEqual(
              yield* catRowsOf(sitting),
              {
                ends: [{ by: "section", s: 0n }],
                incidents: [],
                places: [
                  { path: "a.xml", place: 1n },
                  { path: "s.xml", place: 2n },
                ],
                registrations: [{ engine: "scripted", identifier: "sec-4", n: 1n }],
                reported: [],
                requests: 1,
                sessions: [{ engine: "scripted", identifier: "ses-4" }],
                stageItems: [{ i: 1n, item: "a", s: 0n }],
                stages: [0n],
                states: [{ s: 0n, state: "st-0" }],
              },
              "no submission, the session ended section after stage 0, and s placed after the section",
            );
          }).pipe(bounded),
      );
      it.effect(
        "ends the test in the write whose engine ends the session of the section nothing follows, by event, the engine's end standing and nothing withdrawn or aborted",
        () =>
          Effect.gen(function* finished() {
            yield* publish;
            yield* registered("last.xml", "sec-5");
            const scripted = scriptedEngine({
              createSession: [openedOf("ses-5", ["a"], "st-0")],
              submitResults: [sessionEnd],
            });
            const { calls, sitting } = yield* sittingOf("last.xml", scripted.engine);
            const started = yield* calls.startCat(sitting);
            assert.strictEqual(started._tag, "accepted", "the start enters the section");

            const answered = yield* calls.answer(
              { ...sitting, given: toBrowserReading(0n), item: "a", next: { kind: "last" } },
              correct,
            );
            assert.strictEqual(
              answered._tag,
              "accepted",
              "a's answer submits stage 0, and the engine ends the session",
            );
            assert.deepStrictEqual(
              scripted.calls.map(({ operation }) => operation),
              ["createSession", "submitResults"],
              "no endSession: the engine ended its session itself",
            );
            assert.deepStrictEqual(
              yield* catRowsOf(sitting),
              {
                ends: [{ by: "engine", s: 1n }],
                incidents: [],
                places: [{ path: "a.xml", place: 1n }],
                registrations: [{ engine: "scripted", identifier: "sec-5", n: 1n }],
                reported: ["a.xml"],
                requests: 1,
                sessions: [{ engine: "scripted", identifier: "ses-5" }],
                stageItems: [{ i: 1n, item: "a", s: 0n }],
                stages: [0n],
                states: [{ s: 0n, state: "st-0" }],
              },
              "the session ended by the engine at submission 1, its end standing, nothing placed after the section",
            );
            assert.deepStrictEqual(
              yield* sittingEndOf(sitting),
              { aborts: [], endedBy: ["event"], final: true, run: true },
              "the part, the test's last, ended by event in a's write, nothing aborted, the test's outcome processing run and the sitting final",
            );
          }).pipe(bounded),
      );
      it.effect(
        "takes, starts and ends a sitting in one write where its only section has no usable registration, so nothing is left to present, as metis's open",
        () =>
          Effect.gen(function* nothing() {
            yield* publish;
            const scripted = scriptedEngine({});
            const calls = yield* gradedCallsWith(
              yield* packageRead,
              new Map([["scripted", scripted.engine]]),
              new Map(),
            );
            const sitting = { child: `cat-sessions-${run}-nothing.xml`, stage: toSittingKey(1n) };

            const open = yield* calls.openCat({
              ...sitting,
              package: testPackage,
              path: "nothing.xml",
              seed: DECISION,
            });
            assert.strictEqual(
              open._tag,
              "accepted",
              "the take, the start and the end are one write",
            );
            assert.deepStrictEqual(scripted.calls, [], "no engine is called");
            assert.deepStrictEqual(
              yield* catRowsOf(sitting),
              {
                ends: [{ by: "unavailable", s: 0n }],
                incidents: [],
                places: [],
                registrations: [],
                reported: [],
                requests: 0,
                sessions: [],
                stageItems: [],
                stages: [],
                states: [],
              },
              "the session's end, unrequested, and nothing placed",
            );
            assert.deepStrictEqual(
              yield* sittingEndOf(sitting),
              { aborts: [], endedBy: ["event"], final: true, run: true },
              "the part ended by event in the open's write, the sitting final",
            );
          }).pipe(bounded),
      );
      it.effect(
        "ends the test in the start's write where the createSession of the section nothing follows fails, the session abandoned",
        () =>
          Effect.gen(function* lastFailed() {
            yield* publish;
            yield* registered("lastFailed.xml", "sec-6");
            const scripted = scriptedEngine({
              createSession: [nothingToDraw],
            });
            const { calls, sitting } = yield* sittingOf("lastFailed.xml", scripted.engine);

            const started = yield* calls.startCat(sitting);
            assert.strictEqual(started._tag, "accepted", "the start and the end are one write");
            assert.deepStrictEqual(
              scripted.calls.map(({ operation }) => operation),
              ["createSession"],
              "the one call, never repeated",
            );
            assert.deepStrictEqual(
              yield* catRowsOf(sitting),
              {
                ends: [{ by: "abandoned", s: 0n }],
                incidents: [1n],
                places: [],
                registrations: [{ engine: "scripted", identifier: "sec-6", n: 1n }],
                reported: [],
                requests: 1,
                sessions: [],
                stageItems: [],
                stages: [],
                states: [],
              },
              "the request, its incident and the session's end, and nothing placed",
            );
            assert.deepStrictEqual(
              yield* sittingEndOf(sitting),
              { aborts: [], endedBy: ["event"], final: true, run: true },
              "the part ended by event in the start's write, the sitting final",
            );
          }).pipe(bounded),
      );
      it.effect(
        "withdraws at an administration's end the live session of the section nothing follows, its abort sent, apart from the end a finished section's write makes",
        () =>
          Effect.gen(function* withdrawn() {
            yield* publish;
            const key = yield* registered("withdrawn.xml", "sec-7");
            const scripted = scriptedEngine({
              createSession: [openedOf("ses-7", ["a"], "st-0")],
              endSession: [acked],
            });
            const { calls, sitting } = yield* sittingOf("withdrawn.xml", scripted.engine);
            const started = yield* calls.startCat(sitting);
            assert.strictEqual(started._tag, "accepted", "the start enters the section");

            const ended = yield* calls.endPart({ ...sitting, by: "event", part: "P" });
            assert.strictEqual(ended._tag, "accepted", "the administration ends the sitting");
            assert.deepStrictEqual(
              scripted.calls.map(({ operation }) => operation),
              ["createSession", "endSession"],
              "no submission at the administration's end: the session's endSession alone",
            );
            assert.deepStrictEqual(
              (yield* catRowsOf(sitting)).ends,
              [{ by: "withdrawn", s: 0n }],
              "the live session withdrawn after its submissions, none",
            );
            assert.deepStrictEqual(
              yield* sittingEndOf(sitting),
              { aborts: [key.section], endedBy: ["event"], final: true, run: true },
              "the part ended by event, the withdrawn session's abort recorded, the sitting final",
            );
          }).pipe(bounded),
      );
      it.effect(
        "ends a section whose createSession answers unknownobject section, with its incident, and presents the member after it, and the application's retirement ends its registration unknown",
        () =>
          Effect.gen(function* unknown() {
            yield* publish;
            const key = yield* registered("unknown.xml", "sec-8");
            const scripted = scriptedEngine({
              createSession: [unknownObject],
              endSection: [unknownObject],
            });
            const { calls, sitting } = yield* sittingOf("unknown.xml", scripted.engine);

            const started = yield* calls.startCat(sitting);
            assert.strictEqual(started._tag, "accepted", "the start moves past the section");
            assert.deepStrictEqual(
              scripted.calls.map(({ operation }) => operation),
              ["createSession", "endSection"],
              "the session's one call, and after the start's write the application's retirement of the registration it found unknown",
            );
            assert.deepStrictEqual(
              yield* catRowsOf(sitting),
              {
                ends: [{ by: "section", s: 0n }],
                incidents: [1n],
                places: [{ path: "s.xml", place: 1n }],
                registrations: [{ engine: "scripted", identifier: "sec-8", n: 1n }],
                reported: [],
                requests: 1,
                sessions: [],
                stageItems: [],
                stages: [],
                states: [],
              },
              "the request, its incident and the session's end section, no session, and s placed at 1",
            );
            assert.deepStrictEqual(
              (yield* catStateOf(key)).ends,
              [{ by: "unknown", n: 1n }],
              "the registration ended unknown, its endSection answered unknownobject",
            );
            const { suite } = yield* SuiteLogin;
            const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
            assert.deepStrictEqual(
              Arr.fromIterable(
                yield* db.workload.catUnknownSections.once({ facts: {}, params: sitting }),
              ),
              [],
              "no registration left to retire once it ended",
            );
          }).pipe(bounded),
      );
      it.effect(
        "submits at the candidate's end of its part every item a live session presented, the item the end closes as the end left it, and ends the session platform after the engine's answer, its abort sent",
        () =>
          Effect.gen(function* closing() {
            yield* publish;
            const key = yield* registered("closing.xml", "sec-9");
            const scripted = scriptedEngine({
              createSession: [openedOf("ses-9", ["a", "b"], "st-0")],
              endSession: [acked],
              submitResults: [stagedAs(["c"], "st-1")],
            });
            const { calls, sitting } = yield* sittingOf("closing.xml", scripted.engine);
            const started = yield* calls.startCat(sitting);
            assert.strictEqual(started._tag, "accepted", "the start enters the section");

            const answered = yield* calls.answer(
              { ...sitting, given: toBrowserReading(0n), item: "a", next: { kind: "last" } },
              correct,
            );
            assert.strictEqual(
              answered._tag,
              "accepted",
              "a's answer presents b, the stage's second",
            );
            assert.deepStrictEqual(
              scripted.calls.map(({ operation }) => operation),
              ["createSession"],
              "no call before the stage's last item is answered",
            );

            const ended = yield* calls.endPart({ ...sitting, by: "candidate", part: "P" });
            assert.strictEqual(ended._tag, "accepted", "the candidate ends the part");
            assert.deepStrictEqual(
              scripted.calls.map(({ operation }) => operation),
              ["createSession", "submitResults", "endSession"],
              "the closing submission, then the endSession of the session its engine did not end",
            );
            assert.deepStrictEqual(
              yield* reportOf(scripted.calls[1]?.input),
              {
                items: [
                  reportedItem("a", 1),
                  {
                    identifier: "b",
                    response: [],
                    score: [],
                    sequenceIndex: 2,
                    sessionStatus: "final",
                  },
                ],
                sectionIdentifier: "sec-9",
                sessionIdentifier: "ses-9",
                sessionState: "st-0",
              },
              "the closing submission reports a as its answer left it, and b as the end closed it unanswered, a default submission and so a skip: final, no RESPONSE and no SCORE (reading cat-skipped-item)",
            );
            assert.deepStrictEqual(
              yield* catRowsOf(sitting),
              {
                ends: [{ by: "platform", s: 1n }],
                incidents: [],
                places: [
                  { path: "a.xml", place: 1n },
                  { path: "b.xml", place: 2n },
                ],
                registrations: [{ engine: "scripted", identifier: "sec-9", n: 1n }],
                reported: ["a.xml", "b.xml"],
                requests: 1,
                sessions: [{ engine: "scripted", identifier: "ses-9" }],
                stageItems: [
                  { i: 1n, item: "a", s: 0n },
                  { i: 2n, item: "b", s: 0n },
                ],
                stages: [0n],
                states: [{ s: 0n, state: "st-0" }],
              },
              "the closing submission stages nothing, the next stage its answer names dropped, and the session ends platform after it",
            );
            assert.deepStrictEqual(
              yield* sittingEndOf(sitting),
              { aborts: [key.section], endedBy: ["candidate"], final: true, run: true },
              "the part ended by the candidate, the platform end's abort recorded, the sitting final",
            );
          }).pipe(bounded),
      );
      it.effect(
        "feeds the test's GATE from the test outcome an engine reports, reports it in force at the next submission, and the test's outcome processing reads it",
        () =>
          Effect.gen(function* merged() {
            yield* publish;
            yield* registered("merged.xml", "sec-10");
            const scripted = scriptedEngine({
              createSession: [openedAs("ses-10")],
              submitResults: [
                {
                  kind: "success",
                  out: {
                    assessmentResult: {
                      kind: "reported",
                      result: {
                        context: unstated,
                        itemResult: [],
                        testResult: {
                          kind: "reported",
                          result: {
                            datestamp: "2026-01-01T00:00:00Z",
                            identifier: testIdentifierOf("merged.xml"),
                            outcomeVariables: [
                              {
                                baseType: "identifier",
                                cardinality: "single",
                                identifier: "GATE",
                                interpretation: unstated,
                                longInterpretation: unstated,
                                masteryValue: unstated,
                                normalMaximum: unstated,
                                normalMinimum: unstated,
                                value: [{ value: "pass" }],
                                view: [],
                              },
                            ],
                            responseVariables: [],
                            templateVariables: [],
                          },
                        },
                      },
                    },
                    kind: "stage",
                    nextItems: { itemIdentifiers: ["b"], stageLength: { kind: "whole" } },
                    sessionState: { kind: "carried", state: "st-1" },
                  },
                  status: success,
                },
                sessionEnd,
              ],
            });
            const { calls, sitting } = yield* sittingOf("merged.xml", scripted.engine);
            const started = yield* calls.startCat(sitting);
            assert.strictEqual(started._tag, "accepted", "the start enters the section");

            const given = toBrowserReading(0n);
            const first = yield* calls.answer(
              { ...sitting, given, item: "a", next: { kind: "last" } },
              correct,
            );
            assert.strictEqual(first._tag, "accepted", "a's answer submits stage 0");
            const second = yield* calls.answer(
              { ...sitting, given, item: "b", next: { kind: "last" } },
              correct,
            );
            assert.strictEqual(second._tag, "accepted", "b's answer submits stage 1");
            assert.deepStrictEqual(
              scripted.calls.map(({ operation }) => operation),
              ["createSession", "submitResults", "submitResults"],
              "each stage's one submission",
            );
            assert.deepStrictEqual(
              yield* testReportOf(scripted.calls[2]?.input, ["GATE", "VERDICT"]),
              [
                { identifier: "GATE", value: ["pass"] },
                { identifier: "VERDICT", value: ["pass"] },
              ],
              "submission 2 reports GATE at the engine's value in force, and VERDICT as the test's outcome processing sets it at the claim",
            );

            const { suite } = yield* SuiteLogin;
            const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
            const singles = Arr.fromIterable(
              yield* db.workload.testOutcomeSinglesOf.once({
                facts: {},
                params: { child: sitting.child },
              }),
            )
              .filter(({ variable }) => variable === "GATE" || variable === "VERDICT")
              .map(({ value, variable }) => ({ value, variable }));
            assertThat(
              singles,
              setOf<(typeof singles)[number]>([
                { value: { tag: "identifier", value: "pass" }, variable: "GATE" },
                { value: { tag: "identifier", value: "pass" }, variable: "VERDICT" },
              ]),
              "the run at the test's end, at the engine's end of its last section's session, starts GATE at the engine's value and sets VERDICT from it",
            );
            assert.deepStrictEqual(
              yield* sittingEndOf(sitting),
              { aborts: [], endedBy: ["event"], final: true, run: true },
              "the part ended by event in b's write, the sitting final",
            );
          }).pipe(bounded),
      );
      it.effect(
        "refuses as stale an answer whose submission another answer of the same item made first, and its retry finds the item's session closed, calling nothing",
        () =>
          Effect.gen(function* doubled() {
            yield* publish;
            yield* registered("doubled.xml", "sec-11");
            const scripted = scriptedEngine({
              createSession: [openedAs("ses-11")],
              submitResults: [stagedAs(["b"], "st-1"), stagedAs(["c"], "st-2")],
            });
            const { calls, sitting } = yield* sittingOf("doubled.xml", scripted.engine);
            const started = yield* calls.startCat(sitting);
            assert.strictEqual(started._tag, "accepted", "the start enters the section");

            const answered = {
              ...sitting,
              given: toBrowserReading(0n),
              item: "a",
              next: { kind: "last" },
            } as const;
            const first = Effect.map(calls.answer(answered, correct), (inner) => {
              assert.strictEqual(inner._tag, "accepted", "the first answer to a submits stage 0");
            });
            assert.deepStrictEqual(
              yield* calls.answerAfter(answered, correct, first),
              { _tag: "stale", keys: ["CatSessionState"], laws: [] },
              "the second answer to a, graded and submitted on the read before the first's write, is refused at its write, the state its engine gave stage 1 claimed by the first's",
            );
            assert.deepStrictEqual(
              scripted.calls.map(({ operation }) => operation),
              ["createSession", "submitResults", "submitResults"],
              "each answer's submitResults, the refused write's made in process before its write",
            );

            const retried = yield* calls.answer(answered, correct);
            assert.strictEqual(retried._tag, "closed", "the retry finds a's session closed");
            assert.strictEqual(scripted.calls.length, 3, "the retry calls nothing");
            assert.deepStrictEqual(
              yield* catRowsOf(sitting),
              {
                ends: [],
                incidents: [],
                places: [
                  { path: "a.xml", place: 1n },
                  { path: "b.xml", place: 2n },
                ],
                registrations: [{ engine: "scripted", identifier: "sec-11", n: 1n }],
                reported: ["a.xml"],
                requests: 1,
                sessions: [{ engine: "scripted", identifier: "ses-11" }],
                stageItems: [
                  { i: 1n, item: "a", s: 0n },
                  { i: 1n, item: "b", s: 1n },
                ],
                stages: [0n, 1n],
                states: [
                  { s: 0n, state: "st-0" },
                  { s: 1n, state: "st-1" },
                ],
              },
              "the first answer's submission alone, its stage 1 and b placed after a",
            );
          }).pipe(bounded),
      );
      it.effect(
        "refuses by Test ends with its last section a write that ends the session of the section nothing follows and leaves its part unended",
        () =>
          Effect.gen(function* unfinished() {
            yield* publish;
            yield* registered("broken.xml", "sec-12");
            const scripted = scriptedEngine({
              createSession: [openedAs("ses-12")],
              submitResults: [sessionEnd],
            });
            const { calls, sitting } = yield* sittingOf("broken.xml", scripted.engine);
            const started = yield* calls.startCat(sitting);
            assert.strictEqual(started._tag, "accepted", "the start enters the section");

            const refused = yield* Effect.result(
              calls.answerEdited(
                { ...sitting, given: toBrowserReading(0n), item: "a", next: { kind: "last" } },
                correct,
                (params) => ({ ...params, ...noFinish }),
              ),
            );
            assert.deepStrictEqual(
              Result.isFailure(refused) &&
                refused.failure._tag === "refused" &&
                refused.failure.refused.kind !== "above" &&
                refused.failure.refused.kind !== "missing"
                ? Arr.dedupe(refused.failure.refused.laws.map(({ law }) => law.entry.name))
                : refused,
              ["Test ends with its last section"],
              "a's answer, its engine's end of the session kept and the test's end dropped, refused: the sitting would be live with nothing to present",
            );
            assert.deepStrictEqual(
              yield* sittingEndOf(sitting),
              { aborts: [], endedBy: [], final: false, run: false },
              "nothing of the refused write stands",
            );
          }).pipe(bounded),
      );
      it.effect(
        "withdraws nothing at an administration's end of a sitting whose session is not live, ended by its engine, lost, abandoned or unavailable before it, or its registration retired, which the end ends section, and calls nothing",
        (ctx) =>
          Effect.gen(function* endedBefore() {
            yield* publish.pipe(bounded);
            yield* registered("event.xml", "sec-13").pipe(bounded);
            const runs = yield* Ref.make(0);
            yield* searched(
              ctx,
              exhaust(
                {
                  box: "every way a session ends on its own or its registration is retired, each before an administration's end of its part",
                  caseHang: Duration.minutes(2),
                  coverage: requiredInSpace<NotLive>([
                    "abandoned",
                    "engine",
                    "lost",
                    "section",
                    "unavailable",
                  ]),
                  generator: notLive,
                  literal: (way) => way,
                  oracle: {
                    kind: "specification",
                    name: "reading cat-part-end under ruling C2: an administration's end withdraws only a live session, by hand",
                  },
                  suite: "ledger/cat-sessions/event-end",
                },
                (way, c) =>
                  Effect.gen(function* notLiveCase() {
                    c.note(way);
                    const k = yield* Ref.getAndUpdate(runs, (n) => n + 1);
                    const expected = notLiveOf(way, `ses-${way}-${String(k)}`);
                    const scripted = scriptedEngine(expected.script);
                    const key =
                      expected.reach === "retire"
                        ? Option.some(yield* registered("retired.xml", `sec-14-${String(k)}`))
                        : Option.none<CatSectionKey>();
                    const { calls, sitting } = yield* sittingAs(
                      `event-${way}-${String(k)}`,
                      expected.path,
                      scripted.engine,
                    );
                    const started = yield* calls.startCat(sitting);
                    assert.strictEqual(started._tag, "accepted", `${way}: the start`);
                    if (expected.reach === "answer") {
                      const answered = yield* calls.answer(
                        {
                          ...sitting,
                          given: toBrowserReading(0n),
                          item: "a",
                          next: { kind: "last" },
                        },
                        correct,
                      );
                      assert.strictEqual(answered._tag, "accepted", `${way}: a's answer submits`);
                    }

                    if (Option.isSome(key)) {
                      yield* retire(key.value);
                    }

                    const ended = yield* calls.endPart({ ...sitting, by: "event", part: "P" });
                    assert.strictEqual(ended._tag, "accepted", `${way}: the administration's end`);
                    assert.deepStrictEqual<readonly string[]>(
                      scripted.calls.map(({ operation }) => operation),
                      expected.calls,
                      `${way}: neither a submission nor an endSession at the administration's end`,
                    );
                    const { ends, places } = yield* catRowsOf(sitting);
                    assert.deepStrictEqual(
                      ends,
                      [{ by: way, s: expected.s }],
                      `${way}: the session's one end, none withdrawn`,
                    );
                    assert.deepStrictEqual<NotLiveSitting["places"]>(
                      places,
                      expected.places,
                      `${way}: s placed after the section, by the session's end or the part's`,
                    );
                    assert.deepStrictEqual(
                      yield* sittingEndOf(sitting),
                      { aborts: [], endedBy: ["event"], final: true, run: true },
                      `${way}: the part ended by event, nothing aborted, the sitting final`,
                    );
                  }).pipe(Effect.orDie, bounded),
              ),
            );
          }),
      );
      it.effect(
        "withdraws at an administration's end a live session while a static member's evaluation is pending, and the evaluation's completion makes the sitting final, with no submission",
        () =>
          Effect.gen(function* pendingEnd() {
            yield* publish;
            const key = yield* registered("pending.xml", "sec-15");
            const scripted = scriptedEngine({
              createSession: [openedAs("ses-16")],
              endSession: [acked],
            });
            const { calls, sitting } = yield* sittingOf("pending.xml", scripted.engine);
            const { suite } = yield* SuiteLogin;
            const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
            const decided = yield* calls.startCat(sitting);
            assert.strictEqual(decided._tag, "static", "the take placed e first: no step starts");
            const entered = yield* db.workload.startFirstTest.once({ facts: {}, params: sitting });
            assert.strictEqual(entered._tag, "accepted", "the start at e");

            const answered = yield* calls.answer(
              { ...sitting, given: toBrowserReading(0n), item: "e", next: { kind: "last" } },
              { kind: "posted", values: new Map([["RESPONSE", textValue("string", "gravity")]]) },
            );
            assert.strictEqual(
              answered._tag,
              "accepted",
              "e's answer, its SCORE awaiting its draw, enters the section",
            );
            assert.deepStrictEqual(
              scripted.calls.map(({ operation }) => operation),
              ["createSession"],
              "the entry's one call",
            );

            const ended = yield* calls.endPart({ ...sitting, by: "event", part: "P" });
            assert.strictEqual(ended._tag, "accepted", "the administration ends the sitting");
            assert.deepStrictEqual(
              scripted.calls.map(({ operation }) => operation),
              ["createSession", "endSession"],
              "the live session's endSession, and no submission, e's evaluation pending",
            );
            assert.deepStrictEqual(
              (yield* catRowsOf(sitting)).ends,
              [{ by: "withdrawn", s: 0n }],
              "the live session withdrawn at the end, after its submissions, none",
            );
            assert.deepStrictEqual(
              yield* sittingEndOf(sitting),
              { aborts: [key.section], endedBy: ["event"], final: false, run: false },
              "the part ended by event, the abort recorded, the test's outcome processing waiting on e's draw",
            );

            const [application] = Arr.fromIterable(
              yield* db.workload.applicationsOf.once({
                facts: {},
                params: { child: sitting.child },
              }),
            );
            assert.isDefined(application, "e's draw pending");
            const evaluated = yield* calls.evaluate(sitting, {
              declines: [],
              replies: [
                {
                  application: {
                    at: application.at,
                    child: sitting.child,
                    operator: application.operator,
                    package: testPackage,
                    path: "e.xml",
                    stage: sitting.stage,
                  },
                  grader: grader.version,
                  reply: {
                    feedback: "",
                    kind: "levels",
                    levels: [{ criterion: "ideas", level: 1 }],
                  },
                  request: g.Sha256.ofBytes(new TextEncoder().encode(sitting.child)),
                },
              ],
            });
            assert.strictEqual(
              evaluated._tag,
              "accepted",
              "the evaluator's reply completes e's grade",
            );
            assert.strictEqual(scripted.calls.length, 2, "the completion calls nothing");
            assert.deepStrictEqual(
              yield* sittingEndOf(sitting),
              { aborts: [key.section], endedBy: ["event"], final: true, run: true },
              "the test's outcome processing run at the completion, the sitting final",
            );
          }).pipe(bounded),
      );
      it.effect(
        "delivers no test whose pool holds an item whose processing can await an evaluation, and refuses its take by Delivered shape",
        () =>
          Effect.gen(function* awaiting() {
            yield* publish;
            const { suite } = yield* SuiteLogin;
            const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
            const delivered = new Set(
              Arr.fromIterable(
                yield* db.workload.deliveredTestsOf.once({
                  facts: {},
                  params: { package: testPackage },
                }),
              ).map(({ path }) => path),
            );
            assert.deepStrictEqual(
              tests.map(([path]) => [path, delivered.has(path)]),
              tests.map(([path, pool]) => [path, !new Set<string>(pool).has("e")]),
              "every test delivered but evaluated.xml, whose pool holds e, its SCORE a rubric-score draw's",
            );

            const take = yield* Effect.result(
              db.workload.takeSitting.once({
                facts: {},
                params: {
                  child: `cat-sessions-${run}-evaluated.xml`,
                  package: testPackage,
                  path: "evaluated.xml",
                  seed: DECISION,
                  stage: toSittingKey(1n),
                },
              }),
            );
            assert.deepStrictEqual(
              Result.isFailure(take) &&
                take.failure._tag === "refused" &&
                take.failure.refused.kind !== "above" &&
                take.failure.refused.kind !== "missing"
                ? Arr.dedupe(take.failure.refused.laws.map(({ law }) => law.entry.name))
                : take,
              ["Delivered shape"],
              "the take of evaluated.xml refused: its sitting's test is no delivered test",
            );
          }).pipe(bounded),
      );
      it.effect(
        "holds each engine call's read of its registration's end under its registration's bulk unit, which the registration's write borrows too",
        () =>
          Effect.gen(function* borrowedEnd() {
            const snapshot = yield* snapshotIn(`${resultMigrations}/qti/snapshot.json`);
            const statements = yield* gCompile.statementsOf(
              ResultSuite,
              snapshot,
              ResultSuite.workload,
            );
            const borrowers = [...statements.values()].flatMap((programs) =>
              [...programs]
                .filter(([, calls]) =>
                  calls.some(
                    ({ call }) =>
                      call.kind === "change" &&
                      call.locks.some(
                        (lock) => lock.kind === "unit" && lock.unit === "CatRegistration",
                      ),
                  ),
                )
                .map(([program]) => program),
            );
            assertThat(
              borrowers,
              setOf(["catAnswerGraded", "catEndPartGraded", "catOpen", "catRecord", "catStart"]),
              "the served writes that borrow the bulk unit CatRegistration: the four that call an engine for a session, each reading its registration's end absent, and the registration's write, which writes the end",
            );
          }),
      );
    },
  );
});
