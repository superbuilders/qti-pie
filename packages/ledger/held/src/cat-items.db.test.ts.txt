/**
 * An adaptive section whose pool, and a static member beside it, are items of another package
 * (spec reading `package-item-ref`), on the run's result database: each place, item session,
 * reported attempt and grade names the item's own package, never the test's.
 *
 * Two packages are published, the item package first: `catitems`, four choice items `a`, `b`, `c`
 * and `s`, each correct at `A` and scored by `match_correct`, and `m`, a choice item that declares
 * an outcome its engine scores (`external-scored="externalMachine"`); then `catrefs`, whose tests
 * name them all by the scheme `qti-package:`, and which holds an item of its own at `a.xml`, a
 * different item of the same path as the pool's `a`. Its tests, each of one linear, individual part
 * `P` around an adaptive section `S` naming the scripted engine
 * (`#ledger/test/cat-registrations.ts`): `flow.xml`, `S` pooling `a`, `b` and `c` and the static
 * section `T` of `s` after it; `machine.xml`, `S` pooling `m` alone; `static-machine.xml`, the
 * static section `R` of `m` before `S`.
 *
 * The oracle is SV-KEY-01, an item is `(package, path)`, so every fact of a member's item session
 * names its item's package, `catitems`, and none names `catrefs`, whose own `a.xml` is another
 * item; and CAT 1.0's IM report contents (§7.1.13 `ItemResult`, its item's identifier, sequence
 * index, status, response and `SCORE`), each written out by hand from the script and
 * `match_correct` (QTI 3.0.1 §5.113). And CAT 1.0 IG §4.3.2 for `m`: an outcome declared
 * `externalMachine` is its engine's to score, so `m` is served at its pool place and refused,
 * naming "Scored by its engine", as a static member and as an item stage.
 *
 * @module
 */
import type * as g from "@bjornpagen/grizzle";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { randomBytes } from "node:crypto";
import * as gCompile from "@bjornpagen/grizzle/compile";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import { assert, describe, layer } from "@effect/vitest";
import { readPackageInMemory } from "@qti-pie/pantry/test/admission.ts";
import { PackageLocation } from "@qti-pie/pantry/package/read.ts";
import { nameHexOf } from "@qti-pie/pantry/qti/limits.ts";
import { nameOfFiles } from "#ledger/test/package-name.ts";
import { textValue } from "@qti-pie/processing/value.ts";
import { Array as Arr, Effect, FileSystem, Result, Schema, Struct } from "effect";
import { catSectionOf, registerSection } from "#ledger/cat/registrations.ts";
import type { CatSectionKey } from "#ledger/cat/registrations.ts";
import { unstated } from "#ledger/cat/seam.ts";
import type {
  CatEngine,
  CreateSessionOut,
  EngineAnswer,
  GetSectionOut,
  Section,
  StatusDetail,
  SubmitResultsOut,
} from "#ledger/cat/seam.ts";
import type { Posted } from "#ledger/grading/answer.ts";
import { toDecisionSeed, toSittingKey } from "#ledger/keys.ts";
import { toBrowserReading } from "#ledger/sittings.ts";
import { luidTakenOf, registrationCall, scriptedEngine } from "#ledger/test/cat-registrations.ts";
import { gradedCallsWith } from "#ledger/test/graded-calls.ts";
import type { SittingCall } from "#ledger/test/graded-calls.ts";
import { ResultLevel } from "#ledger/test/result-level.ts";
import { publishedOf, suiteLayerOf, SuiteLogin } from "#ledger/test/result-suite.ts";

/**
 * The item package's label: its folder's prefix and what an assertion names it by.
 */
const itemLabel = "catitems";

/**
 * The test package's label.
 */
const testLabel = "catrefs";

/**
 * This run's children, so a replay of the file meets no sitting of an earlier run.
 */
const run = randomBytes(6).toString("hex");

/**
 * The decision each sitting and stage is taken under.
 */
const DECISION = toDecisionSeed("8d1f3c52-6a0e-4b7d-9c24-e5f61a3b0d97");

/**
 * QTI 3.0's assessment namespace.
 */
const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * A choice item of identifier `identifier`, correct at `A`, its `SCORE` by `match_correct`, and,
 * where `engineScored`, an outcome `ABILITY` its engine scores.
 *
 * @param identifier - The item's identifier.
 * @param engineScored - Whether it declares an outcome `external-scored="externalMachine"`.
 * @returns Its text.
 */
const itemOf = (identifier: string, engineScored: boolean): string =>
  [
    `<qti-assessment-item xmlns="${asi}" identifier="${identifier}" title="${identifier}" adaptive="false" time-dependent="false">`,
    '<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier">',
    "<qti-correct-response><qti-value>A</qti-value></qti-correct-response>",
    "</qti-response-declaration>",
    '<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>',
    engineScored
      ? '<qti-outcome-declaration identifier="ABILITY" cardinality="single" base-type="float" external-scored="externalMachine"/>'
      : "",
    "<qti-item-body>",
    '<qti-choice-interaction response-identifier="RESPONSE" max-choices="1">',
    '<qti-simple-choice identifier="A">A</qti-simple-choice>',
    '<qti-simple-choice identifier="B">B</qti-simple-choice>',
    "</qti-choice-interaction>",
    "</qti-item-body>",
    '<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/>',
    "</qti-assessment-item>",
  ].join("");

/**
 * The item package's items, each its identifier at `<identifier>.xml`, and whether its engine
 * scores an outcome of it.
 */
const poolItems = [
  ["a", false],
  ["b", false],
  ["c", false],
  ["s", false],
  ["m", true],
] as const;

/**
 * An item ref to the item package's item `item`, by the scheme `qti-package:`.
 *
 * @param item - The item's identifier.
 * @returns The ref's text.
 */
const foreignRef = (item: string): string =>
  `<qti-assessment-item-ref identifier="${item}" href="qti-package:${nameHexOf(itemPackage)}/${item}.xml"/>`;

/**
 * A section `identifier` of static members `items`.
 *
 * @param identifier - The section's identifier.
 * @param items - Its members' identifiers.
 * @returns Its text.
 */
const staticOf = (identifier: string, items: readonly string[]): string =>
  `<qti-assessment-section identifier="${identifier}" title="${identifier}" visible="true">${items.map(foreignRef).join("")}</qti-assessment-section>`;

/**
 * The tests, by path: each one linear, individual part `P` of `before`'s static members, the
 * adaptive section `S` of `pool`, then `after`'s.
 */
const tests = {
  "flow.xml": { after: ["s"], before: [], pool: ["a", "b", "c"] },
  "machine.xml": { after: [], before: [], pool: ["m"] },
  "static-machine.xml": { after: [], before: ["m"], pool: ["a", "b", "c"] },
} as const satisfies Readonly<
  Record<
    string,
    {
      readonly after: readonly string[];
      readonly before: readonly string[];
      readonly pool: readonly [string, ...string[]];
    }
  >
>;

/**
 * A test's path.
 */
type TestPath = keyof typeof tests;

/**
 * A test's text.
 *
 * @param identifier - Its identifier.
 * @param shape - Its sections' members.
 * @returns Its text.
 */
const testOf = (identifier: string, shape: (typeof tests)[TestPath]): string =>
  [
    `<qti-assessment-test xmlns="${asi}" identifier="${identifier}" title="${identifier}">`,
    '<qti-test-part identifier="P" navigation-mode="linear" submission-mode="individual">',
    shape.before.length === 0 ? "" : staticOf("R", shape.before),
    '<qti-assessment-section identifier="S" title="S" visible="true">',
    '<qti-adaptive-selection><qti-adaptive-engine-ref identifier="E" href="https://engine.invalid/cat/v1"/>',
    '<qti-adaptive-settings-ref identifier="CFG" href="settings.json"/>',
    '<qti-usagedata-ref identifier="UD" href="usage.xml"/>',
    "</qti-adaptive-selection>",
    shape.pool.map(foreignRef).join(""),
    "</qti-assessment-section>",
    shape.after.length === 0 ? "" : staticOf("T", shape.after),
    "</qti-test-part>",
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
  '<usageData xmlns="http://www.imsglobal.org/xsd/imsqti_usagedata_v3p0"><ordinaryStatistic name="difficulty" context="http://engine.invalid/irt"><targetObject identifier="a"/><value baseType="float">0.4</value></ordinaryStatistic></usageData>',
);

/**
 * A package's manifest over `resources`.
 *
 * @param resources - Its resources' elements.
 * @returns Its text.
 */
const manifestOf = (resources: string): string =>
  `<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources>${resources}</resources></manifest>`;

/**
 * The item package's entries: its manifest and its items.
 */
const itemEntries: ReadonlyMap<string, Uint8Array> = new Map(
  Object.entries({
    "imsmanifest.xml": manifestOf(
      poolItems
        .map(
          ([item]) =>
            `<resource identifier="I${item}" type="imsqti_item_xmlv3p0" href="${item}.xml"><file href="${item}.xml"/></resource>`,
        )
        .join(""),
    ),
    ...Object.fromEntries(
      poolItems.map(([item, engineScored]) => [`${item}.xml`, itemOf(item, engineScored)]),
    ),
  }).map(([path, text]) => [path, new TextEncoder().encode(text)] as const),
);

/**
 * The item package's name, its content's digest, which the test package's refs name it by.
 */
const itemPackage = await nameOfFiles(Object.fromEntries(itemEntries));

/**
 * The test package's entries: its manifest, its tests, its own item `own` at `a.xml`, the path
 * of the item package's `a`, the settings file and the usage data.
 */
const testEntries: ReadonlyMap<string, Uint8Array> = new Map([
  ...Object.entries({
    "a.xml": itemOf("own", false),
    "imsmanifest.xml": manifestOf(
      [
        ...Object.keys(tests).map(
          (path, at) =>
            `<resource identifier="T${String(at)}" type="imsqti_test_xmlv3p0" href="${path}"><file href="${path}"/><dependency identifierref="C"/><dependency identifierref="U"/></resource>`,
        ),
        '<resource identifier="Iown" type="imsqti_item_xmlv3p0" href="a.xml"><file href="a.xml"/></resource>',
        '<resource identifier="C" type="webcontent" href="settings.json"><file href="settings.json"/></resource>',
        '<resource identifier="U" type="qtiusagedata/xml" href="usage.xml"><file href="usage.xml"/></resource>',
      ].join(""),
    ),
    ...Object.fromEntries(
      Object.entries(tests).map(([path, shape], at) => [path, testOf(`t${String(at)}`, shape)]),
    ),
  }).map(([path, text]) => [path, new TextEncoder().encode(text)] as const),
  ["settings.json", settings],
  ["usage.xml", usage],
]);

/**
 * The test package's name, its content's digest.
 */
const testPackage = await nameOfFiles(Object.fromEntries(testEntries));

/**
 * A package as the import reads it.
 *
 * @param name - Its label, its folder's prefix.
 * @param entries - Its entries.
 * @returns The package read.
 */
const packageRead = (name: string, entries: ReadonlyMap<string, Uint8Array>) =>
  Effect.scoped(
    Effect.gen(function* read() {
      const fs = yield* FileSystem.FileSystem;
      const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${name}-` });
      for (const [path, bytes] of entries) {
        yield* fs.writeFile(`${dir}/${path}`, bytes);
      }

      return yield* readPackageInMemory(PackageLocation.Directory({ path: dir }));
    }),
  );

/**
 * Both packages, published through the publisher's login, the item package first: each accepted
 * the first time and unchanged after.
 */
const publish = Effect.gen(function* publishPackages() {
  const items = yield* publishedOf(yield* packageRead(itemLabel, itemEntries), []);
  assert.include(["accepted", "unchanged"], items._tag, `${itemLabel}: published`);
  const refs = yield* publishedOf(yield* packageRead(testLabel, testEntries), []);
  assert.include(["accepted", "unchanged"], refs._tag, `${testLabel}: published, after its items`);
});

/**
 * The `Section` every registration and every session call sends.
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
 * A `submitResults` answer that ends the session and reports nothing.
 */
const sessionEnd = {
  kind: "success",
  out: { assessmentResult: { kind: "unreported" }, kind: "end" },
  status: success,
} as const satisfies EngineAnswer<SubmitResultsOut>;

/**
 * A `submitResults` answer that stages `items`, the whole stage, at the state `state`, and reports
 * nothing.
 *
 * @param items - The stage's items.
 * @param state - The engine's state.
 * @returns The answer.
 */
const stagedAs = (items: readonly [string, ...string[]], state: string) =>
  ({
    kind: "success",
    out: {
      assessmentResult: { kind: "unreported" },
      kind: "stage",
      nextItems: { itemIdentifiers: items, stageLength: { kind: "whole" } },
      sessionState: { kind: "carried", state },
    },
    status: success,
  }) satisfies EngineAnswer<SubmitResultsOut>;

/**
 * A `createSession` answer of the session `identifier`: its first stage `items`, the whole stage,
 * at the state `state`.
 *
 * @param identifier - The session's identifier.
 * @param items - The first stage's items.
 * @param state - The engine's state.
 * @returns The answer.
 */
const openedOf = (identifier: string, items: readonly [string, ...string[]], state: string) =>
  ({
    kind: "success",
    out: {
      nextItems: { itemIdentifiers: items, stageLength: { kind: "whole" } },
      sessionIdentifier: identifier,
      sessionState: { kind: "carried", state },
    },
    status: success,
  }) satisfies EngineAnswer<CreateSessionOut>;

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
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const [files] = [
      ...(yield* db.workload.catSectionFilesOf.once({ facts: {}, params: { path, testPackage } })),
    ];
    assert.isDefined(files, `${path}: its adaptive section's files`);
    const key = { path, section: files.section, testPackage } satisfies CatSectionKey;
    const registrar = scriptedEngine({
      createSection: [{ kind: "success", out: { sectionIdentifier: identifier }, status: success }],
      getSection: [
        {
          kind: "success",
          out: { items: { itemIdentifiers: [...tests[path].pool] }, section },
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
  });

/**
 * A choice of `A`, the correct response.
 */
const correct: Posted = {
  kind: "posted",
  values: new Map([["RESPONSE", textValue("identifier", "A")]]),
};

/**
 * A fresh child's sitting of `path`, its take's result, and the suite's graded calls over
 * `engine`.
 *
 * @param name - What names the child in this run.
 * @param path - The test's path.
 * @param engine - The engine the sitting's CAT steps call.
 * @returns The take's result, the sitting and the calls.
 */
const sittingOf = (name: string, path: TestPath, engine: CatEngine) =>
  Effect.gen(function* sitting() {
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const taken = { child: `cat-items-${run}-${name}`, stage: toSittingKey(1n) };
    const take = yield* Effect.result(
      db.workload.takeSitting.once({
        facts: {},
        params: { ...taken, package: testPackage, path, seed: DECISION },
      }),
    );
    const calls = yield* gradedCallsWith(
      yield* packageRead(testLabel, testEntries),
      new Map([["scripted", engine]]),
      new Map(),
    );

    return { calls, sitting: taken, take } as const;
  });

/**
 * The names of the laws a refused call names at its own level, deduplicated.
 *
 * @param outcome - The call's result.
 * @returns The laws' names; none where it was not refused so.
 */
const refusedLawsOf = (outcome: Result.Result<unknown, gRuntime.CallError>): readonly string[] =>
  Result.isFailure(outcome) &&
  outcome.failure._tag === "refused" &&
  outcome.failure.refused.kind !== "above" &&
  outcome.failure.refused.kind !== "missing"
    ? Arr.dedupe(outcome.failure.refused.laws.map(({ law }) => law.entry.name))
    : [];

/**
 * An item as SV-KEY-01 names it: `package path`, the package by its name's hex.
 *
 * @param pkg - Its package.
 * @param path - Its document's path.
 * @returns Its name.
 */
const itemNamed = (pkg: g.Sha256, path: string): string => `${nameHexOf(pkg)} ${path}`;

/**
 * A sitting's facts, each named by its item ({@link itemNamed}): its places (`MemberPlace`, with
 * their place) and its items reported to its engine (`CatSubmissionAttempt`), as the CAT read
 * returns them; its item sessions (`ItemSession`); its attempts (`ResponseSnapshot` of kind
 * `attempt`); and each attempt's grade (`AttemptCredit`) by the item it is of.
 *
 * @param sitting - The sitting.
 * @returns The facts.
 */
const factsOf = (sitting: SittingCall) =>
  Effect.gen(function* facts() {
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const [row] = Arr.fromIterable(
      yield* db.workload.catInputs.once({
        facts: {},
        params: { catPriorDataOf: [], child: sitting.child, stage: sitting.stage },
      }),
    );
    assert.isDefined(row, `${sitting.child}: its CAT read`);
    const sessions = Arr.fromIterable(
      yield* db.workload.sessionsOf.once({ facts: {}, params: { child: sitting.child } }),
    ).filter(({ stage }) => stage === sitting.stage);
    const attempts = Arr.fromIterable(
      yield* db.workload.attemptsOf.once({ facts: {}, params: { child: sitting.child } }),
    ).filter(({ stage }) => stage === sitting.stage);
    const graded = yield* Effect.forEach(
      [
        ...attempts.map(({ package: pkg, path }) => [pkg, path] as const),
        [testPackage, "a.xml"] as const,
      ],
      ([pkg, path]) =>
        Effect.map(
          db.workload.creditsOf.once({
            facts: {},
            params: { child: sitting.child, package: pkg, path, stage: sitting.stage },
          }),
          (credits) =>
            Arr.fromIterable(credits).map(
              ({ earned, kind }) => `${itemNamed(pkg, path)} ${kind} ${String(earned)}`,
            ),
        ),
    );

    return {
      attempts: attempts.map(({ package: pkg, path }) => itemNamed(pkg, path)),
      grades: Arr.dedupe(graded.flat()),
      places: row.places.map(
        ({ package: pkg, path, place }) => `${itemNamed(pkg, path)} ${String(place)}`,
      ),
      reported: row.reported.map(({ package: pkg, path }) => itemNamed(pkg, path)),
      sessions: sessions.map(({ package: pkg, path }) => itemNamed(pkg, path)),
    } as const;
  });

/**
 * What a `submitResults` call reports, as the oracle states it: each item result's identifier,
 * sequence index, status, response and `SCORE`.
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
  }),
});

/**
 * A `submitResults` call's item results, as the oracle states them.
 *
 * @param input - The call's in parameters.
 * @returns Each item result.
 */
const reportOf = (input: unknown) =>
  Effect.map(Schema.decodeUnknownEffect(Submitted)(input), ({ resultSet }) =>
    resultSet.assessmentResult.itemResult.map((each) => ({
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
  );

/**
 * An item the oracle states a submission reports: answered `A`, so `SCORE` 1, closed, at `place`.
 *
 * @param identifier - The item's identifier.
 * @param place - Its place in the sitting.
 * @returns The item result.
 */
const reportedItem = (identifier: string, place: number) => ({
  identifier,
  response: ["A"],
  score: ["1"],
  sequenceIndex: place,
  sessionStatus: "final",
});

/**
 * The suite's host-row decoder, which an item stage's rows pass through as its write takes them.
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

describe("an adaptive section of another package's items", () => {
  layer(suiteLayerOf("cat_items"), { excludeTestServices: true })(
    "each fact of a member's item session names its item's package",
    (it) => {
      it.effect(
        "places, serves, reports and grades the pool's items and the static member in their own package, never in the test's",
        () =>
          Effect.gen(function* flow() {
            yield* publish;
            yield* registered("flow.xml", "sec-flow");
            const scripted = scriptedEngine({
              createSession: [openedOf("ses-flow", ["a"], "st-0")],
              submitResults: [stagedAs(["b"], "st-1"), sessionEnd],
            });
            const { calls, sitting, take } = yield* sittingOf("flow", "flow.xml", scripted.engine);
            assert.strictEqual(
              Result.isSuccess(take) ? take.success._tag : take,
              "accepted",
              "flow.xml: taken",
            );

            const started = yield* calls.startCat(sitting);
            assert.strictEqual(started._tag, "accepted", "the start enters the section");

            const given = toBrowserReading(0n);
            const answeredA = yield* calls.answer(
              { ...sitting, given, item: "a", next: { kind: "last" } },
              correct,
            );
            assert.strictEqual(answeredA._tag, "accepted", "a: answered, submitting stage 0");
            const answeredB = yield* calls.answer(
              { ...sitting, given, item: "b", next: { kind: "last" } },
              correct,
            );
            assert.strictEqual(answeredB._tag, "accepted", "b: answered, submitting stage 1");
            const answeredS = yield* calls.answer(
              { ...sitting, given, item: "s", next: { kind: "last" } },
              correct,
            );
            assert.strictEqual(answeredS._tag, "accepted", "s: answered, after the section");

            assert.deepStrictEqual(
              yield* Effect.forEach(scripted.calls.slice(1), ({ input }) => reportOf(input)),
              [[reportedItem("a", 1)], [reportedItem("a", 1), reportedItem("b", 2)]],
              "each submission reports every pool item presented, by its identifier, its place, its response and its SCORE (IM §7.1.13)",
            );

            const held = yield* factsOf(sitting);
            const named = (paths: readonly string[]) =>
              paths.map((path) => itemNamed(itemPackage, path));
            assertThat(
              held.places,
              setOf([
                `${itemNamed(itemPackage, "a.xml")} 1`,
                `${itemNamed(itemPackage, "b.xml")} 2`,
                `${itemNamed(itemPackage, "s.xml")} 3`,
              ]),
              "MemberPlace: a and b at their presentations, s after the section, each in the item package",
            );
            assertThat(
              held.sessions,
              setOf(named(["a.xml", "b.xml", "s.xml"])),
              "ItemSession: the static member s from the take, a and b from their places, each in the item package; c never presented has none",
            );
            assertThat(
              held.reported,
              setOf(named(["a.xml", "b.xml"])),
              "CatSubmissionAttempt: a and b reported to the engine, in the item package",
            );
            assertThat(
              held.attempts,
              setOf(named(["a.xml", "b.xml", "s.xml"])),
              "ResponseSnapshot: one attempt of each answered item, in the item package",
            );
            assertThat(
              held.grades,
              setOf(named(["a.xml", "b.xml", "s.xml"]).map((item) => `${item} full 1`)),
              "AttemptCredit: each attempt graded 1 by match_correct, in the item package, and none of the test package's own a.xml, another item",
            );
          }).pipe(bounded),
      );

      it.effect(
        "serves an item whose outcome its engine scores at its pool place, and refuses it as a static member and as an item stage under Scored by its engine",
        () =>
          Effect.gen(function* engineScored() {
            yield* publish;
            yield* registered("machine.xml", "sec-machine");
            const scripted = scriptedEngine({
              createSession: [openedOf("ses-machine", ["m"], "st-0")],
            });
            const pooled = yield* sittingOf("machine", "machine.xml", scripted.engine);
            assert.strictEqual(
              Result.isSuccess(pooled.take) ? pooled.take.success._tag : pooled.take,
              "accepted",
              "machine.xml: taken, m a pool item",
            );
            const started = yield* pooled.calls.startCat(pooled.sitting);
            assert.strictEqual(started._tag, "accepted", "m presented at its pool place");
            assertThat(
              (yield* factsOf(pooled.sitting)).sessions,
              setOf([itemNamed(itemPackage, "m.xml")]),
              "m's session, at its pool place, served",
            );

            const unpooled = yield* sittingOf(
              "static-machine",
              "static-machine.xml",
              scriptedEngine({}).engine,
            );
            assert.deepStrictEqual(
              refusedLawsOf(unpooled.take),
              ["Scored by its engine"],
              "static-machine.xml: its take, whose place of m holds m's item session, a static member no engine scores, refused",
            );

            const { suite } = yield* SuiteLogin;
            const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
            const stage = { child: `cat-items-${run}-stage`, stage: toSittingKey(1n) };
            const staged = yield* Effect.result(
              db.workload.stageFacts.once({
                facts: {
                  insert: {
                    ItemStage: withoutChild(
                      decoder.decode("ItemStage", [
                        { ...stage, package: itemPackage, path: "m.xml", seed: DECISION },
                      ]),
                    ),
                    StageControl: withoutChild(
                      decoder.decode("StageControl", [
                        {
                          ...stage,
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
                params: { child: stage.child },
              }),
            );
            assert.deepStrictEqual(
              refusedLawsOf(staged),
              ["Scored by its engine"],
              "an item stage of m, a take of it alone no engine scores, refused",
            );
          }).pipe(bounded),
      );
    },
  );
});
