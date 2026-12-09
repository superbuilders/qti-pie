/**
 * CAT 1.0's candidate sessions on the lease's result database (`#ledger/cat-step.ts`,
 * `#ledger/cat-writes.ts`; docs/cat/qti-bridge.md): a sitting of a test that begins with an
 * adaptive section, its start and each answer one write of the step's claim with the engine's
 * answer, against a scripted engine (`#ledger/test/cat-registrations.ts`). The start enters the
 * section, its request and `createSession`, and presents the stage's first item; an answer to a
 * stage's last item submits it, `submitResults` with the report of every pool item presented,
 * and presents the next stage's first item, or, where the engine stages nothing, ends the session
 * `engine` (reading `cat-session-end`) and presents the static member after the section. A section
 * with no usable registration ends its session `unavailable` and calls no engine; a failed
 * `createSession` ends it `abandoned` with its incident; either way the candidate moves past the
 * section (reading `cat-engine-failure`). A sitting taken and started in one write, as metis's open
 * (`#ledger/cat-step.ts` catOpen), enters its section from the read before the take, under the seed
 * its caller gives both.
 *
 * One package is published: four choice items, each correct at `A` and scored by `match_correct`,
 * a settings file, a usage data document, and four tests of one linear, individual part `P`: an
 * adaptive section `S` of `a`, `b` and `c`, naming the scripted engine, then a static section `T`
 * of `s`.
 *
 * Each call's rows are held to an oracle of its own, apart from the step: the script's answers and
 * the order of the calls state every stage, submission, report and place, written out by hand, and
 * `match_correct` states each item's `SCORE` (QTI 3.0.1 §5.113: 1 where the response matches the
 * correct response).
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { assert, describe, layer } from "@effect/vitest";
import { readPackage } from "@qti-pie/pantry/import/read.ts";
import { textValue } from "@qti-pie/processing/value.ts";
import { Array as Arr, Effect, FileSystem, Formatter, Option, Result, Schema } from "effect";
import { catSectionOf, registerSection } from "#ledger/cat/registrations.ts";
import type { CatSectionKey } from "#ledger/cat/registrations.ts";
import type { CatEngine, GetSectionOut, RawAnswer, Section } from "#ledger/cat/seam.ts";
import type { Posted } from "#ledger/grading/answer.ts";
import { toDecisionSeed, toSittingKey } from "#ledger/keys.ts";
import { publicationRowsOf } from "#ledger/publication.ts";
import { toBrowserReading } from "#ledger/sittings.ts";
import { luidTakenOf, registrationCall, scriptedEngine } from "#ledger/test/cat-registrations.ts";
import { gradedCallsWith } from "#ledger/test/graded-calls.ts";
import type { SittingCall } from "#ledger/test/graded-calls.ts";
import { lease, suiteLayerOf, SuiteLogin } from "#ledger/test/result-suite.ts";

/**
 * The package's name.
 */
const testPackage = "catses";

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
 * A choice item of identifier `identifier`, correct at `A`, its `SCORE` by `match_correct`.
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
    '<qti-choice-interaction response-identifier="RESPONSE" max-choices="1">',
    '<qti-simple-choice identifier="A">A</qti-simple-choice>',
    '<qti-simple-choice identifier="B">B</qti-simple-choice>',
    "</qti-choice-interaction>",
    "</qti-item-body>",
    '<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/>',
    "</qti-assessment-item>",
  ].join("");

/**
 * The tests, by path: each one linear, individual part of the adaptive section `S`, naming the
 * scripted engine, then the static section `T`.
 */
const tests = ["failed.xml", "flow.xml", "open.xml", "unavailable.xml"] as const;

/**
 * A test's path.
 */
type TestPath = (typeof tests)[number];

/**
 * A test's text.
 *
 * @param identifier - The test's identifier.
 * @returns Its text.
 */
const testOf = (identifier: string): string =>
  [
    `<qti-assessment-test xmlns="${asi}" identifier="${identifier}" title="${identifier}">`,
    '<qti-test-part identifier="P" navigation-mode="linear" submission-mode="individual">',
    '<qti-assessment-section identifier="S" title="S" visible="true">',
    '<qti-adaptive-selection><qti-adaptive-engine-ref identifier="E" href="https://engine.invalid/cat/v1"/>',
    '<qti-adaptive-settings-ref identifier="CFG" href="settings.json"/>',
    '<qti-usagedata-ref identifier="UD" href="usage.xml"/>',
    "</qti-adaptive-selection>",
    '<qti-assessment-item-ref identifier="a" href="a.xml"/>',
    '<qti-assessment-item-ref identifier="b" href="b.xml"/>',
    '<qti-assessment-item-ref identifier="c" href="c.xml"/>',
    "</qti-assessment-section>",
    '<qti-assessment-section identifier="T" title="T" visible="true">',
    '<qti-assessment-item-ref identifier="s" href="s.xml"/>',
    "</qti-assessment-section>",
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
  [
    '<usageData xmlns="http://www.imsglobal.org/xsd/imsqti_usagedata_v3p0">',
    '<ordinaryStatistic name="difficulty" context="http://engine.invalid/irt"><targetObject identifier="a"/>',
    '<value baseType="float">0.4</value>',
    "</ordinaryStatistic>",
    "</usageData>",
  ].join(""),
);

/**
 * The items' identifiers.
 */
const items = ["a", "b", "c", "s"] as const;

/**
 * The package's entries: the manifest, the items, the tests, the settings file and the usage data.
 */
const entries: ReadonlyMap<string, Uint8Array> = new Map([
  ...Object.entries({
    "imsmanifest.xml": `<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources>${[
      ...tests.map(
        (path, at) =>
          `<resource identifier="T${String(at)}" type="imsqti_test_xmlv3p0" href="${path}"><file href="${path}"/>${items.map((item) => `<dependency identifierref="I${item}"/>`).join("")}<dependency identifierref="C"/><dependency identifierref="U"/></resource>`,
      ),
      ...items.map(
        (item) =>
          `<resource identifier="I${item}" type="imsqti_item_xmlv3p0" href="${item}.xml"><file href="${item}.xml"/></resource>`,
      ),
      '<resource identifier="C" type="webcontent" href="settings.json"><file href="settings.json"/></resource>',
      '<resource identifier="U" type="qtiusagedata/xml" href="usage.xml"><file href="usage.xml"/></resource>',
    ].join("")}</resources></manifest>`,
    ...Object.fromEntries(items.map((item) => [`${item}.xml`, itemOf(item)])),
    ...Object.fromEntries(tests.map((path, at) => [path, testOf(`test${String(at)}`)])),
  }).map(([path, text]) => [path, new TextEncoder().encode(text)] as const),
  ["settings.json", settings],
  ["usage.xml", usage],
]);

/**
 * The package as the import reads it, the tree its publish stores and its programs compile from.
 */
const packageRead = Effect.scoped(
  Effect.gen(function* read() {
    const fs = yield* FileSystem.FileSystem;
    const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${testPackage}-` });
    for (const [path, bytes] of entries) {
      yield* fs.writeFile(`${dir}/${path}`, bytes);
    }

    return yield* readPackage(dir, testPackage);
  }),
);

/**
 * The package, published through the suite's own `publish`: accepted the first time, and unchanged
 * after.
 */
const publish = Effect.gen(function* publishPackage() {
  const { suite } = yield* SuiteLogin;
  const rows = yield* publicationRowsOf(yield* packageRead);
  const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
  const published = yield* Effect.result(
    db.workload.publish.once({
      facts: { insert: rows.insert },
      params: { package: rows.package },
    }),
  );

  assert.isTrue(
    Result.isSuccess(published) && ["accepted", "unchanged"].includes(published.success._tag),
    `the package is published, got ${Formatter.format(
      Result.isFailure(published) &&
        published.failure._tag === "refused" &&
        published.failure.refused.kind !== "above"
        ? published.failure.refused.laws.map(({ law }) => law.entry)
        : published,
    )}`,
  );
});

/**
 * The `Section` every registration and every session call sends: the settings file's and the
 * usage data's content.
 */
const section: Section = catSectionOf({ settings, usagedata: usage });

/**
 * A success's status.
 */
const success = { codeMajor: "success", severity: "status" } as const;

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
      createSection: [{ out: { sectionIdentifier: identifier }, status: success }],
      getSection: [
        {
          out: { items: { itemIdentifiers: ["a", "b", "c"] }, section },
          status: success,
        } satisfies RawAnswer<GetSectionOut>,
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
 * A fresh child's sitting of `path`, taken, and the suite's graded calls over `engine`.
 *
 * @param path - The test's path.
 * @param engine - The engine the sitting's CAT steps call.
 * @returns The sitting and the calls.
 */
const sittingOf = (path: TestPath, engine: CatEngine) =>
  Effect.gen(function* sitting() {
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const taken = { child: `cat-sessions-${run}-${path}`, stage: toSittingKey(1n) };
    const take = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...taken, package: testPackage, path, seed: DECISION },
    });
    assert.strictEqual(take._tag, "accepted", `${path}: taken`);

    const calls = yield* gradedCallsWith(yield* packageRead, new Map([["scripted", engine]]));

    return { calls, sitting: taken } as const;
  });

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
          sequenceIndex: Schema.Number,
          sessionStatus: Schema.String,
        }),
      ),
    }),
    sessionState: Schema.optional(Schema.String),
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
      sequenceIndex: each.sequenceIndex,
      sessionStatus: each.sessionStatus,
    })),
    sessionState: resultSet.sessionState ?? "",
  }));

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

describe.skipIf(Option.isNone(lease))("CAT 1.0's candidate sessions", () => {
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
              createSession: [
                {
                  out: {
                    nextItems: { itemIdentifiers: ["a"] },
                    sessionIdentifier: "ses-1",
                    sessionState: "st-0",
                  },
                  status: success,
                },
              ],
              submitResults: [
                {
                  out: { nextItems: { itemIdentifiers: ["b"] }, sessionState: "st-1" },
                  status: success,
                },
                { out: {}, status: success },
              ],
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
              { section, sectionIdentifier: "sec-1", session: {} },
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
            const first = yield* calls.answer({ ...sitting, given, item: "a", next: [] }, correct);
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

            const second = yield* calls.answer({ ...sitting, given, item: "b", next: [] }, correct);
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

            const last = yield* calls.answer({ ...sitting, given, item: "s", next: [] }, correct);
            assert.strictEqual(last._tag, "accepted", "s, after the section, is answered");
            const ended = yield* calls.endPart({ ...sitting, by: "candidate", part: "P" });
            assert.strictEqual(ended._tag, "accepted", "the part ends");
            assert.strictEqual(scripted.calls.length, 3, "no call after the session's end");
          }),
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
              { ...sitting, given: toBrowserReading(0n), item: "s", next: [] },
              correct,
            );
            assert.strictEqual(answered._tag, "accepted", "s is answered");
            const ended = yield* calls.endPart({ ...sitting, by: "candidate", part: "P" });
            assert.strictEqual(ended._tag, "accepted", "the part ends");
          }),
      );

      it.effect(
        "ends a section whose createSession fails abandoned, with its incident, and presents the member after it",
        () =>
          Effect.gen(function* failed() {
            yield* publish;
            yield* registered("failed.xml", "sec-2");
            const scripted = scriptedEngine({
              createSession: [
                {
                  status: {
                    codeMajor: "failure",
                    description: "nothing to draw",
                    severity: "error",
                  },
                },
              ],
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
              { ...sitting, given: toBrowserReading(0n), item: "s", next: [] },
              correct,
            );
            assert.strictEqual(answered._tag, "accepted", "s is answered");
            assert.strictEqual(scripted.calls.length, 1, "no call after the session's end");
          }),
      );

      it.effect(
        "takes a sitting and enters its section in one write, under the seed its caller draws, as metis's open",
        () =>
          Effect.gen(function* opened() {
            yield* publish;
            yield* registered("open.xml", "sec-3");
            const scripted = scriptedEngine({
              createSession: [
                {
                  out: {
                    nextItems: { itemIdentifiers: ["b"] },
                    sessionIdentifier: "ses-3",
                    sessionState: "st-0",
                  },
                  status: success,
                },
              ],
            });
            const calls = yield* gradedCallsWith(
              yield* packageRead,
              new Map([["scripted", scripted.engine]]),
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
                  input: { section, sectionIdentifier: "sec-3", session: {} },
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
          }),
      );
    },
  );
});
