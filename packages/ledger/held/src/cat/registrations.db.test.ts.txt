/**
 * CAT 1.0's registrations on the run's result database (`#ledger/cat/registrations.ts`;
 * docs/cat/laws.md, "Registrations"): a section's registration calls, each one write of the claim,
 * the in-process engine's answer checked whole and what it came to, against a scripted engine
 * (`#ledger/test/cat-registrations.ts`); a read or retirement naming a `Section` other than the one
 * sent, refused before any engine is called; and writes that break a law, each refused by its name.
 *
 * One package is published: two items whose `SCORE` is a single float, a settings file (a media
 * entry), a usage data document, and tests of one linear, individual part holding one adaptive
 * section of both items, each naming its engine by an href of the composition's roster
 * (`#ledger/test/result-level.ts` catEngines) or, for `unrostered.xml`, by none, and `nested.xml`,
 * whose section holds a section and which CAT 1.0 refuses, so no delivery serves it.
 *
 * Each call's rows are held to an oracle of its own, apart from the planner: the digests the
 * ledger keeps are node:crypto's SHA-256 of the Base64 text of each file sent, and every other row
 * is what the script and the call's place in the section's history state, written out by hand. A
 * section is usable exactly where its registration lives and its latest read agrees with its pool
 * (reading `cat-pool-agreement`).
 *
 * @module
 */
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { createHash } from "node:crypto";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as g from "@bjornpagen/grizzle";
import { dictionary, word } from "@bjornpagen/testing/dictionary";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import type { Gen } from "@bjornpagen/testing/gen";
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, layer } from "@effect/vitest";
import { readPackageInMemory } from "@qti-pie/pantry/test/admission.ts";
import { PackageLocation } from "@qti-pie/pantry/package/read.ts";
import { nameOfFiles } from "#ledger/test/package-name.ts";
import { Duration, Effect, FileSystem, Formatter, Result } from "effect";
import {
  catSectionOf,
  registerSection,
  retireSection,
  verifySection,
} from "#ledger/cat/registrations.ts";
import type {
  CatEngineUnbound,
  CatRegistrationOutcome,
  CatRegistrationPlan,
  CatRegistrationRefused,
  CatRegistrationRows,
  CatRegistrationState,
  CatSectionKey,
} from "#ledger/cat/registrations.ts";
import { CatEngines } from "#ledger/cat/seam.ts";
import { stated, unstated } from "#ledger/cat/seam.ts";
import type {
  EngineAnswer,
  GetSectionOut,
  QtiMetadata,
  Section,
  StatusDetail,
} from "#ledger/cat/seam.ts";
import type { LedgerLawName } from "#ledger/laws.ts";
import {
  catStateOf,
  luidTakenOf,
  registrationCall,
  scriptedEngine,
} from "#ledger/test/cat-registrations.ts";
import { publishedOf, suiteLayerOf, SuiteLogin } from "#ledger/test/result-suite.ts";

/**
 * The package's label: its folder's prefix and what an assertion names it by.
 */
const testLabel = "catreg";

/**
 * QTI 3.0's assessment namespace.
 */
const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * The hrefs the tests name their engines by: the scripted engine's two, the second engine's, and
 * one the roster holds no ref of.
 */
const href = {
  nowhere: "https://nowhere.invalid/cat",
  scripted: "https://engine.invalid/cat/v1",
  scriptedSlash: "https://engine.invalid/cat/v1/",
  second: "https://second.invalid/cat",
} as const;

/**
 * An item of identifier `identifier` whose `SCORE` is a single float.
 *
 * @param identifier - The item's identifier.
 * @returns Its text.
 */
const itemOf = (identifier: string): string =>
  [
    `<qti-assessment-item xmlns="${asi}" identifier="${identifier}" title="${identifier}" time-dependent="false">`,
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
    "</qti-assessment-item>",
  ].join("");

/**
 * The adaptive section `S` naming its engine by `engine`, with its settings and usage data refs and
 * the refs of both items, and `inner` after them.
 *
 * @param engine - The engine's href.
 * @param inner - What else the section holds.
 * @returns The section's text.
 */
const sectionOf = (engine: string, inner: string): string =>
  [
    '<qti-assessment-section identifier="S" title="S" visible="true">',
    `<qti-adaptive-selection><qti-adaptive-engine-ref identifier="E" href="${engine}"/>`,
    '<qti-adaptive-settings-ref identifier="CFG" href="settings.json"/>',
    '<qti-usagedata-ref identifier="UD" href="usage.xml"/>',
    "</qti-adaptive-selection>",
    '<qti-assessment-item-ref identifier="a" href="a.xml"/>',
    '<qti-assessment-item-ref identifier="b" href="b.xml"/>',
    inner,
    "</qti-assessment-section>",
  ].join("");

/**
 * The tests, by path, each its adaptive section's text.
 */
const tests = {
  "after.xml": sectionOf(href.scripted, ""),
  "arc.xml": sectionOf(href.scripted, ""),
  "failed.xml": sectionOf(href.scripted, ""),
  "laws.xml": sectionOf(href.scriptedSlash, ""),
  "luid.xml": sectionOf(href.scripted, ""),
  "nested.xml": sectionOf(
    href.scripted,
    '<qti-assessment-section identifier="N" title="N" visible="true"><qti-assessment-item-ref identifier="c" href="c.xml"/></qti-assessment-section>',
  ),
  "register.xml": sectionOf(href.scripted, ""),
  "second.xml": sectionOf(href.second, ""),
  "turn.xml": sectionOf(href.scripted, ""),
  "unknown.xml": sectionOf(href.scripted, ""),
  "unrostered.xml": sectionOf(href.nowhere, ""),
} as const;

/**
 * A test's path.
 */
type TestPath = keyof typeof tests;

/**
 * The settings file's content.
 */
const settings = new TextEncoder().encode('{"model":"rasch","stageLength":1}');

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
 * The package's entries: the manifest, the items (`c` only for `nested.xml`'s inner section), the
 * tests, the settings file and the usage data.
 */
const entries: ReadonlyMap<string, Uint8Array> = new Map([
  ...Object.entries({
    "a.xml": itemOf("a"),
    "b.xml": itemOf("b"),
    "c.xml": itemOf("c"),
    "imsmanifest.xml": `<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources>${[
      ...Object.keys(tests).map(
        (path, at) =>
          `<resource identifier="T${String(at)}" type="imsqti_test_xmlv3p0" href="${path}"><file href="${path}"/><dependency identifierref="Ia"/><dependency identifierref="Ib"/><dependency identifierref="Ic"/><dependency identifierref="C"/><dependency identifierref="U"/></resource>`,
      ),
      '<resource identifier="Ia" type="imsqti_item_xmlv3p0" href="a.xml"><file href="a.xml"/></resource>',
      '<resource identifier="Ib" type="imsqti_item_xmlv3p0" href="b.xml"><file href="b.xml"/></resource>',
      '<resource identifier="Ic" type="imsqti_item_xmlv3p0" href="c.xml"><file href="c.xml"/></resource>',
      '<resource identifier="C" type="webcontent" href="settings.json"><file href="settings.json"/></resource>',
      '<resource identifier="U" type="qtiusagedata/xml" href="usage.xml"><file href="usage.xml"/></resource>',
    ].join("")}</resources></manifest>`,
    ...Object.fromEntries(
      Object.entries(tests).map(([path, section], at) => [
        path,
        `<qti-assessment-test xmlns="${asi}" identifier="test${String(at)}" title="test${String(at)}"><qti-test-part identifier="P" navigation-mode="linear" submission-mode="individual">${section}</qti-test-part></qti-assessment-test>`,
      ]),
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
 * The package, published through the publisher's login (`publishedOf`): accepted the first time,
 * and unchanged after.
 */
const publish = Effect.scoped(
  Effect.gen(function* publishPackage() {
    const fs = yield* FileSystem.FileSystem;
    const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${testLabel}-` });
    for (const [path, bytes] of entries) {
      yield* fs.writeFile(`${dir}/${path}`, bytes);
    }

    const outcome = yield* publishedOf(
      yield* readPackageInMemory(PackageLocation.Directory({ path: dir })),
      [],
    );
    assert.include(["accepted", "unchanged"], outcome._tag, `${testLabel}: published`);
  }),
);

/**
 * The `Section` every section's registration sends: its settings file's and its usage data's
 * content.
 */
const section: Section = catSectionOf({
  metadata: { kind: "unreferenced" },
  settings,
  usagedata: { bytes: usage, kind: "referenced" },
});

/**
 * The SHA-256 of a file's Base64 text, node:crypto's, as hex: the digest the ledger keeps of a file
 * sent.
 *
 * @param bytes - The file's content.
 * @returns The digest.
 */
const sentDigestOf = (bytes: Uint8Array): string =>
  createHash("sha256").update(Buffer.from(bytes).toString("base64"), "utf8").digest("hex");

/**
 * A digest as hex.
 *
 * @param digest - The digest.
 * @returns Its hex.
 */
const hexOf = (digest: Uint8Array): string => Buffer.from(digest).toString("hex");

/**
 * A test's adaptive section's key, by its place the registry's `CatSectionEngine` or pantry's
 * `AdaptiveRefTarget` reads.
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
 * A success's status.
 */
const success = {
  codeMinor: [],
  description: unstated,
  severity: "status",
} as const satisfies StatusDetail;

/**
 * `getSection`'s answer: a success, or a warning, returning the section sent and `items`.
 *
 * @param items - The item identifiers it returns.
 * @param severity - The success's severity.
 * @returns The answer.
 */
const gotten = (
  items: readonly [string, ...string[]],
  severity: "status" | "warning",
): EngineAnswer<GetSectionOut> => ({
  kind: "success",
  out: { items: { itemIdentifiers: items }, section },
  status: { codeMinor: [], description: unstated, severity },
});

/**
 * Each usable section of a test, with its registration.
 *
 * @param path - The test's path.
 * @returns The usable sections.
 */
const usableOf = (path: TestPath) =>
  Effect.gen(function* usable() {
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});

    return [
      ...(yield* db.workload.catSectionsUsableOf.once({
        facts: {},
        params: { path, testPackage },
      })),
    ];
  });

/**
 * A registration's rows of no relation: each relation's facts, empty, which a write's facts state
 * for every relation the rows a test gives leave out.
 */
const noRegistrationRows: CatRegistrationRows = {
  CatSection: [],
  CatSectionEnd: [],
  CatSectionIncident: [],
  CatSectionIncidentDescription: [],
  CatSectionIncidentInvalid: [],
  CatSectionIncidentMinor: [],
  CatSectionIncidentStatus: [],
  CatSectionMoment: [],
  CatSectionRead: [],
  CatSectionReadItem: [],
  CatSectionReadMetadata: [],
  CatSectionReadSection: [],
  CatSectionReadUsagedata: [],
  CatSectionRequest: [],
  CatSectionRequestMetadata: [],
  CatSectionRequestUsagedata: [],
};

/**
 * A write of rows as a host states them, through `catRecord`: its result. Its facts are total
 * over the write's members, each relation the rows leave out stated empty.
 *
 * @param insert - The rows, by relation.
 * @returns The write's result.
 */
const recordOf = (insert: Partial<CatRegistrationRows>) =>
  Effect.gen(function* record() {
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});

    return yield* Effect.result(
      db.workload.catRecord.once({
        facts: { insert: { ...noRegistrationRows, ...insert } },
        params: {},
      }),
    );
  });

/**
 * A `catRecord` write's result.
 */
type Recorded = Effect.Success<ReturnType<typeof recordOf>>;

/**
 * The laws a write's refusal names.
 *
 * @param outcome - The write's result.
 * @returns The laws' names, none where it was not refused by a law of the suite's levels.
 */
const refusedLawsOf = (outcome: Recorded): readonly string[] =>
  Result.isFailure(outcome) &&
  outcome.failure._tag === "refused" &&
  outcome.failure.refused.kind !== "above" &&
  outcome.failure.refused.kind !== "missing"
    ? outcome.failure.refused.laws.map(({ law }) => law.entry.name)
    : [];

/**
 * The digest the ledger keeps of a file sent: the SHA-256 of its Base64 text, as grizzle mints it,
 * for rows a test writes as a host would.
 *
 * @param bytes - The file's content.
 * @returns The digest.
 */
const keptDigestOf = (bytes: Uint8Array): g.Sha256 =>
  g.Sha256.ofBytes(new TextEncoder().encode(Buffer.from(bytes).toString("base64")));

/**
 * The rows of a registration's write that claims and fails its `createSection`, its first write and
 * its last, under `n`, each of `overrides` replacing or adding a relation's rows.
 *
 * @param key - The section.
 * @param n - The registration.
 * @param overrides - The rows that differ.
 * @returns The rows.
 */
const registrationRows = (
  key: CatSectionKey,
  n: bigint,
  overrides: Partial<CatRegistrationRows>,
): Partial<CatRegistrationRows> => {
  const registration = { ...key, n };

  return {
    CatSectionEnd: [{ ...registration, by: "failed" }],
    CatSectionMoment: [{ ...registration, ends: true, w: 1n }],
    CatSectionRequest: [
      {
        ...registration,
        configuration: keptDigestOf(settings),
        created: false,
        engine: "scripted",
      },
    ],
    CatSectionRequestUsagedata: [{ ...registration, digest: keptDigestOf(usage) }],
    ...overrides,
  };
};

/**
 * The rows of a registration's write that claims its `createSection` and is answered with a
 * section of `identifier`, the registration living on: registration 1's first write.
 *
 * @param key - The section.
 * @param identifier - The section's identifier.
 * @returns The rows.
 */
const liveRows = (key: CatSectionKey, identifier: string): Partial<CatRegistrationRows> =>
  registrationRows(key, 1n, {
    CatSection: [{ ...key, engine: "scripted", identifier, n: 1n }],
    CatSectionEnd: [],
    CatSectionMoment: [{ ...key, ends: false, n: 1n, w: 1n }],
    CatSectionRequest: [
      {
        ...key,
        configuration: keptDigestOf(settings),
        created: true,
        engine: "scripted",
        n: 1n,
      },
    ],
  });

/**
 * Whether a write was refused by a law of the given name.
 *
 * @param outcome - The write's result.
 * @param law - The law.
 * @param what - What the write broke, for the message.
 */
const assertRefusedBy = (outcome: Recorded, law: LedgerLawName, what: string) => {
  const laws = refusedLawsOf(outcome);
  assert.include(
    laws,
    law,
    `${what}: refused by "${law}", refused by ${laws.join(", ") || "none"}`,
  );
};

/**
 * A `Section` made again for a call on a live registration: its settings, its usage data and its
 * metadata, each the one sent, another or none, and the call.
 */
interface ResentCase {
  readonly settings: "other" | "sent";
  readonly usagedata: "none" | "other" | "sent";
  readonly metadata: "none" | "some";
  readonly call: "retireSection" | "verifySection";
}

/**
 * A resent `Section`'s settings: the ones sent, or another's.
 */
const resentSettings = dictionary(["sent", "other"] as const);

/**
 * A resent `Section`'s usage data: the ones sent, none, or another's.
 */
const resentUsagedata = dictionary(["sent", "none", "other"] as const);

/**
 * A resent `Section`'s metadata: none, or some.
 */
const resentMetadata = dictionary(["none", "some"] as const);

/**
 * The calls on a live registration that send its `Section` again.
 */
const resentCalls = dictionary(["verifySection", "retireSection"] as const);

/**
 * Every resent case: each settings, usage data, metadata and call.
 */
const resentCases: Gen<ResentCase> = (source): ResentCase => {
  const settingsMade = source.draw(word(resentSettings));
  const usagedata = source.draw(word(resentUsagedata));
  const metadata = source.draw(word(resentMetadata));
  const call = source.draw(word(resentCalls));

  return { call, metadata, settings: settingsMade, usagedata };
};

/**
 * A metadata record stating its `toolName` alone.
 */
const toolMetadata: QtiMetadata = {
  composite: unstated,
  feedbackType: unstated,
  interactionType: [],
  itemTemplate: unstated,
  portableCustomInteractionContext: unstated,
  scoringMode: [],
  solutionAvailable: unstated,
  timeDependent: unstated,
  toolName: stated("t"),
  toolVendor: unstated,
  toolVersion: unstated,
};

/**
 * A case's `Section`: the settings and usage data sent, or each the other's content, and metadata
 * of a `toolName` where it has some.
 *
 * @param value - The case.
 * @returns The `Section`.
 */
const resentOf = (value: ResentCase): Section =>
  catSectionOf({
    metadata:
      value.metadata === "none"
        ? { kind: "unreferenced" }
        : { kind: "referenced", metadata: toolMetadata },
    settings: value.settings === "sent" ? settings : usage,
    usagedata:
      value.usagedata === "none"
        ? { kind: "unreferenced" }
        : { bytes: value.usagedata === "sent" ? usage : settings, kind: "referenced" },
  });

describe("CAT 1.0's registrations", () => {
  layer(suiteLayerOf("cat_registrations"), { excludeTestServices: true })(
    "a section's registration calls, each one write of its claim and its answer",
    (it) => {
      it.effect(
        "registers, reads, warns, retires and registers again, the section usable exactly while its registration lives and agrees with its pool, and refuses a call naming a Section other than the one sent",
        (ctx) =>
          Effect.gen(function* registered() {
            const engines = (engine: ReturnType<typeof scriptedEngine>["engine"]) =>
              new Map([["scripted", engine]]);

            const { key, live } = yield* Effect.gen(function* registeredBefore() {
              yield* publish;
              const registeredKey = yield* keyOf("register.xml");

              const first = scriptedEngine({
                createSection: [
                  { kind: "success", out: { sectionIdentifier: "sec-1" }, status: success },
                ],
                getSection: [gotten(["b", "a"], "status")],
              });
              const one = yield* registrationCall(
                engines(first.engine),
                (state) =>
                  registerSection({
                    engine: "scripted",
                    key: registeredKey,
                    luidTaken: luidTakenOf,
                    section,
                    state,
                  }),
                registeredKey,
              );
              assert.strictEqual(one.written._tag, "accepted", "the first registration is written");
              assert.deepStrictEqual(one.planned.outcome, {
                _tag: "registered",
                identifier: "sec-1",
                incidents: 0,
                n: 1n,
                read: 1n,
              });
              assert.deepStrictEqual(
                first.calls.map(({ operation }) => operation),
                ["createSection", "getSection"],
                "one createSection and one getSection",
              );
              assert.deepStrictEqual(first.calls[0]?.input, { section }, "the Section as written");
              assert.deepStrictEqual(
                first.calls[1]?.input,
                { section, sectionIdentifier: "sec-1" },
                "the section read by its identifier",
              );
              assert.deepStrictEqual(
                one.planned.facts.CatSectionMoment,
                [{ ...registeredKey, ends: false, n: 1n, w: 1n }],
                "the registration's first write, which does not end it",
              );
              assert.deepStrictEqual(
                one.planned.facts.CatSectionRequest.map(({ created }) => created),
                [true],
                "a request createSection answered with a section",
              );

              const registeredState = yield* catStateOf(registeredKey);
              assert.deepStrictEqual(
                registeredState.requests.map(({ configuration, engine, n }) => ({
                  configuration: hexOf(configuration),
                  engine,
                  n,
                })),
                [{ configuration: sentDigestOf(settings), engine: "scripted", n: 1n }],
                "the request: its engine and the SHA-256 of the configuration's Base64 text",
              );
              assert.deepStrictEqual(registeredState.identifiers, [{ identifier: "sec-1", n: 1n }]);
              assert.deepStrictEqual(registeredState.reads, [{ n: 1n, r: 1n }]);
              assert.deepStrictEqual(registeredState.ends, []);
              assert.deepStrictEqual(registeredState.incidents, []);
              assert.deepStrictEqual(registeredState.writes, [{ n: 1n, w: 1n }]);
              assert.deepStrictEqual(yield* usableOf("register.xml"), [
                { n: 1n, section: registeredKey.section },
              ]);

              const refused = scriptedEngine({});
              const again = yield* Effect.result(
                registrationCall(
                  engines(refused.engine),
                  (state) =>
                    registerSection({
                      engine: "scripted",
                      key: registeredKey,
                      luidTaken: luidTakenOf,
                      section,
                      state,
                    }),
                  registeredKey,
                ),
              );
              assert.isTrue(
                Result.isFailure(again) &&
                  again.failure._tag === "CatRegistrationRefused" &&
                  again.failure.reason === "live",
                "a live registration refuses another",
              );
              assert.deepStrictEqual(refused.calls, [], "the engine is not called");

              const registeredLive = yield* catStateOf(registeredKey);
              return { key: registeredKey, live: registeredLive };
            }).pipe(bounded);
            yield* searched(
              ctx,
              exhaust(
                {
                  box: "a Section of the settings sent or others, the usage data sent, none or others, and metadata or none, made again for a read and for a retirement of the live registration",
                  caseHang: Duration.minutes(1),
                  coverage: requiredInSpace<"changed" | "the one sent">([
                    "changed",
                    "the one sent",
                  ]),
                  generator: resentCases,
                  literal: (value) => Formatter.format(value),
                  oracle: {
                    kind: "specification",
                    name: "reading `cat-config-files` (every later call names the section by the Section sent), by hand",
                  },
                  suite: "ledger/cat/registrations/changed",
                },
                (value, c) =>
                  Effect.gen(function* resent() {
                    const untouched = scriptedEngine({});
                    const made = resentOf(value);
                    const planned: Result.Result<
                      CatRegistrationPlan<CatRegistrationOutcome>,
                      CatEngineUnbound | CatRegistrationRefused
                    > = value.call === "verifySection"
                      ? yield* Effect.result(
                          Effect.provideService(
                            verifySection({ key, section: made, state: live }),
                            CatEngines,
                            engines(untouched.engine),
                          ),
                        )
                      : yield* Effect.result(
                          Effect.provideService(
                            retireSection({ key, section: made, state: live }),
                            CatEngines,
                            engines(untouched.engine),
                          ),
                        );
                    const named = Formatter.format(value);
                    const sent =
                      value.settings === "sent" &&
                      value.usagedata === "sent" &&
                      value.metadata === "none";

                    c.note(sent ? "the one sent" : "changed");
                    if (!sent) {
                      assert.isTrue(
                        Result.isFailure(planned) &&
                          planned.failure._tag === "CatRegistrationRefused" &&
                          planned.failure.reason === "changed",
                        `${named}: refused as changed`,
                      );
                      assert.deepStrictEqual(untouched.calls, [], `${named}: no engine called`);

                      return;
                    }

                    assert.isTrue(Result.isSuccess(planned), `${named}: planned`);
                    assert.deepStrictEqual(
                      untouched.calls.map(({ operation }) => operation),
                      [value.call === "verifySection" ? "getSection" : "endSection"],
                      `${named}: the engine called once`,
                    );
                  }).pipe(bounded),
              ),
            );

            yield* Effect.gen(function* registeredAfter() {
              const verify = (answer: EngineAnswer<GetSectionOut>) =>
                registrationCall(
                  engines(scriptedEngine({ getSection: [answer] }).engine),
                  (state) => verifySection({ key, section, state }),
                  key,
                );
              const partial = yield* verify(gotten(["a"], "status"));
              assert.deepStrictEqual(partial.planned.outcome, {
                _tag: "read",
                incidents: 0,
                n: 1n,
                r: 2n,
              });
              assert.deepStrictEqual(yield* usableOf("register.xml"), [], "a disagreeing read");

              const whole = yield* verify(gotten(["a", "b"], "status"));
              assert.deepStrictEqual(whole.planned.outcome, {
                _tag: "read",
                incidents: 0,
                n: 1n,
                r: 3n,
              });
              assert.deepStrictEqual(
                yield* usableOf("register.xml"),
                [{ n: 1n, section: key.section }],
                "an agreeing read makes it usable again",
              );

              const warned = yield* verify(gotten(["a", "b"], "warning"));
              assert.deepStrictEqual(warned.planned.outcome, {
                _tag: "read",
                incidents: 1,
                n: 1n,
                r: 4n,
              });
              assert.deepStrictEqual(
                warned.planned.facts.CatSectionIncident.map(({ status }) => status),
                [true],
                "a warning's incident carries its status",
              );
              assert.deepStrictEqual((yield* catStateOf(key)).incidents, [{ i: 1n, n: 1n }]);

              const retired = yield* registrationCall(
                engines(
                  scriptedEngine({ endSection: [{ kind: "success", status: success }] }).engine,
                ),
                (state) => retireSection({ key, section, state }),
                key,
              );
              assert.deepStrictEqual(retired.planned.outcome, {
                _tag: "retired",
                incidents: 0,
                n: 1n,
              });
              assert.deepStrictEqual(
                retired.planned.facts.CatSectionMoment,
                [{ ...key, ends: true, n: 1n, w: 5n }],
                "the registration's fifth write, after its registration and three reads, ends it",
              );
              const retiredState = yield* catStateOf(key);
              assert.deepStrictEqual(retiredState.ends, [{ by: "retired", n: 1n }]);
              assert.deepStrictEqual(retiredState.writes, [{ n: 1n, w: 5n }]);
              assert.deepStrictEqual(yield* usableOf("register.xml"), [], "a retired registration");

              const late = yield* recordOf({
                CatSectionMoment: [{ ...key, ends: false, n: 1n, w: 6n }],
                CatSectionRead: [{ ...key, n: 1n, r: 5n }],
                CatSectionReadItem: [{ ...key, item: "a", n: 1n, r: 5n }],
                CatSectionReadSection: [
                  {
                    ...key,
                    configuration: retiredState.requests[0]?.configuration ?? assert.fail(),
                    n: 1n,
                    r: 5n,
                  },
                ],
              });
              assertRefusedBy(late, "Nothing after a registration's end", "a read after the end");

              const reused = scriptedEngine({
                createSection: [
                  { kind: "success", out: { sectionIdentifier: "sec-1" }, status: success },
                ],
              });
              const two = yield* registrationCall(
                engines(reused.engine),
                (state) =>
                  registerSection({
                    engine: "scripted",
                    key,
                    luidTaken: luidTakenOf,
                    section,
                    state,
                  }),
                key,
              );
              assert.deepStrictEqual(two.planned.outcome, { _tag: "failed", incidents: 1, n: 2n });
              assert.deepStrictEqual(
                reused.calls.map(({ operation }) => operation),
                ["createSection"],
              );
              assert.deepStrictEqual(
                {
                  created: two.planned.facts.CatSectionRequest.map(({ created }) => created),
                  moments: two.planned.facts.CatSectionMoment,
                },
                { created: [false], moments: [{ ...key, ends: true, n: 2n, w: 1n }] },
                "a failed registration's one write, its request answered with no section, ends it",
              );

              const three = yield* registrationCall(
                engines(
                  scriptedEngine({
                    createSection: [
                      { kind: "success", out: { sectionIdentifier: "sec-2" }, status: success },
                    ],
                    getSection: [gotten(["a", "b"], "status")],
                  }).engine,
                ),
                (state) =>
                  registerSection({
                    engine: "scripted",
                    key,
                    luidTaken: luidTakenOf,
                    section,
                    state,
                  }),
                key,
              );
              assert.deepStrictEqual(three.planned.outcome, {
                _tag: "registered",
                identifier: "sec-2",
                incidents: 0,
                n: 3n,
                read: 1n,
              });
              const final = yield* catStateOf(key);
              assertThat<Iterable<CatRegistrationState["ends"][number]>>(
                final.ends.map(({ by, n }) => ({ by, n })),
                setOf([
                  { by: "retired", n: 1n },
                  { by: "failed", n: 2n },
                ]),
                "registration 1 retired and registration 2 failed",
              );
              assertThat<Iterable<CatRegistrationState["incidents"][number]>>(
                final.incidents.map(({ i, n }) => ({ i, n })),
                setOf([
                  { i: 1n, n: 1n },
                  { i: 1n, n: 2n },
                ]),
                "the warning of registration 1 and the luidReused of registration 2",
              );
              assert.deepStrictEqual(yield* usableOf("register.xml"), [
                { n: 3n, section: key.section },
              ]);
            }).pipe(bounded);
          }),
      );

      it.effect(
        "ends a registration the engine no longer knows, and records a failed createSection with its status whole",
        () =>
          Effect.gen(function* ended() {
            yield* publish;
            const unknownKey = yield* keyOf("unknown.xml");
            const scripted = scriptedEngine({
              createSection: [
                { kind: "success", out: { sectionIdentifier: "u-1" }, status: success },
              ],
              getSection: [
                gotten(["a", "b"], "status"),
                {
                  kind: "failure",
                  status: {
                    codeMinor: [{ name: "engine", value: "unknownobject" }],
                    description: unstated,
                    severity: "error",
                  },
                },
              ],
            });
            const engines = new Map([["scripted", scripted.engine]]);
            yield* registrationCall(
              engines,
              (state) =>
                registerSection({
                  engine: "scripted",
                  key: unknownKey,
                  luidTaken: luidTakenOf,
                  section,
                  state,
                }),
              unknownKey,
            );
            const gone = yield* registrationCall(
              engines,
              (state) => verifySection({ key: unknownKey, section, state }),
              unknownKey,
            );
            assert.deepStrictEqual(gone.planned.outcome, { _tag: "ended", incidents: 1, n: 1n });
            assert.deepStrictEqual((yield* catStateOf(unknownKey)).ends, [
              { by: "unknown", n: 1n },
            ]);
            assert.deepStrictEqual(yield* usableOf("unknown.xml"), []);

            const unread = yield* registrationCall(
              new Map([
                [
                  "scripted",
                  scriptedEngine({
                    createSection: [
                      { kind: "success", out: { sectionIdentifier: "u-2" }, status: success },
                    ],
                    getSection: [
                      {
                        kind: "failure",
                        status: { codeMinor: [], description: unstated, severity: "error" },
                      },
                    ],
                  }).engine,
                ],
              ]),
              (state) =>
                registerSection({
                  engine: "scripted",
                  key: unknownKey,
                  luidTaken: luidTakenOf,
                  section,
                  state,
                }),
              unknownKey,
            );
            assert.deepStrictEqual(unread.planned.outcome, {
              _tag: "unread",
              identifier: "u-2",
              incidents: 1,
              n: 2n,
            });
            assert.deepStrictEqual(
              yield* usableOf("unknown.xml"),
              [],
              "a registration that lives with no read",
            );

            const failedKey = yield* keyOf("failed.xml");
            const failed = yield* registrationCall(
              new Map([
                [
                  "scripted",
                  scriptedEngine({
                    createSection: [
                      {
                        kind: "failure",
                        status: {
                          codeMinor: [
                            { name: "engine", value: "invaliddata" },
                            { name: "store", value: "internal_server_error" },
                          ],
                          description: stated("settings unreadable"),
                          severity: "error",
                        },
                      },
                    ],
                  }).engine,
                ],
              ]),
              (state) =>
                registerSection({
                  engine: "scripted",
                  key: failedKey,
                  luidTaken: luidTakenOf,
                  section,
                  state,
                }),
              failedKey,
            );
            assert.deepStrictEqual(failed.planned.outcome, { _tag: "failed", incidents: 1, n: 1n });
            assert.deepStrictEqual(
              failed.planned.facts.CatSectionIncident.map(({ status }) => status),
              [true],
              "a failure's incident carries its status",
            );
            assert.deepStrictEqual(failed.planned.facts.CatSectionIncidentMinor, [
              { ...failedKey, field: "engine", i: 1n, m: 1n, n: 1n, value: "invaliddata" },
              { ...failedKey, field: "store", i: 1n, m: 2n, n: 1n, value: "internal_server_error" },
            ]);
            assert.deepStrictEqual(failed.planned.facts.CatSectionIncidentDescription, [
              { ...failedKey, i: 1n, n: 1n, text: "settings unreadable" },
            ]);
            assert.deepStrictEqual((yield* catStateOf(failedKey)).ends, [{ by: "failed", n: 1n }]);
          }).pipe(bounded),
      );

      it.effect("refuses to call an engine the deployment binds no code for", () =>
        Effect.gen(function* unbound() {
          yield* publish;
          const key = yield* keyOf("second.xml");
          const { suite } = yield* SuiteLogin;
          const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
          const engines = [
            ...(yield* db.workload.catSectionEnginesOf.once({
              facts: {},
              params: { path: "second.xml", testPackage },
            })),
          ];
          assert.deepStrictEqual(engines, [{ engine: "second", section: key.section }]);

          const scripted = scriptedEngine({});
          const refused = yield* Effect.result(
            registrationCall(
              new Map([["scripted", scripted.engine]]),
              (state) =>
                registerSection({ engine: "second", key, luidTaken: luidTakenOf, section, state }),
              key,
            ),
          );
          assert.isTrue(
            Result.isFailure(refused) && refused.failure._tag === "CatEngineUnbound",
            "no code answers for `second`",
          );
          assert.deepStrictEqual(scripted.calls, []);
        }).pipe(bounded),
      );

      it.effect(
        "refuses a registration's writes out of turn or after its end, by construction",
        () =>
          Effect.gen(function* order() {
            yield* publish;
            const arc = yield* keyOf("arc.xml");
            const turn = yield* keyOf("turn.xml");
            const after = yield* keyOf("after.xml");
            const request = { configuration: keptDigestOf(settings), engine: "scripted" } as const;

            const failedWithSection = yield* recordOf(
              registrationRows(arc, 1n, {
                CatSection: [{ ...arc, engine: "scripted", identifier: "arc-1", n: 1n }],
                CatSectionRequest: [{ ...arc, ...request, created: true, n: 1n }],
              }),
            );

            const live = yield* recordOf(liveRows(turn, "turn-1"));
            assert.isTrue(Result.isSuccess(live), "a live registration is written");
            const endAndNext = yield* recordOf({
              CatSectionEnd: [
                { ...turn, by: "retired", n: 1n },
                { ...turn, by: "failed", n: 2n },
              ],
              CatSectionMoment: [{ ...turn, ends: true, n: 2n, w: 1n }],
              CatSectionRequest: [{ ...turn, ...request, created: false, n: 2n }],
              CatSectionRequestUsagedata: [{ ...turn, digest: keptDigestOf(usage), n: 2n }],
            });

            const failed = yield* recordOf(registrationRows(after, 1n, {}));
            assert.isTrue(Result.isSuccess(failed), "a failed registration is written");
            const incidentAfter = yield* recordOf({
              CatSectionIncident: [
                {
                  ...after,
                  i: 1n,
                  kind: "failure",
                  n: 1n,
                  operation: "getSection",
                  status: true,
                },
              ],
              CatSectionIncidentStatus: [
                { ...after, codeMajor: "failure", i: 1n, n: 1n, severity: "error" },
              ],
              CatSectionMoment: [{ ...after, ends: false, n: 1n, w: 2n }],
            });

            assert.deepStrictEqual(
              {
                "a failed end of a registration with its section":
                  refusedLawsOf(failedWithSection).includes("Registration ended once"),
                "an end and the next registration's request in one write": refusedLawsOf(
                  endAndNext,
                ).includes("Nothing after a registration's end"),
                "an incident after the end": refusedLawsOf(incidentAfter).includes(
                  "Nothing after a registration's end",
                ),
              },
              {
                "a failed end of a registration with its section": true,
                "an end and the next registration's request in one write": true,
                "an incident after the end": true,
              },
              "each refused by the law it breaks",
            );
          }).pipe(bounded),
      );

      it.effect("refuses each write that breaks a registration's law, by its name", () =>
        Effect.gen(function* laws() {
          yield* publish;
          const key = yield* keyOf("laws.xml");
          const unrostered = yield* keyOf("unrostered.xml");
          const nested = yield* keyOf("nested.xml");
          const luid = yield* keyOf("luid.xml");

          const { suite } = yield* SuiteLogin;
          const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
          assert.deepStrictEqual(
            [
              ...(yield* db.workload.catSectionEnginesOf.once({
                facts: {},
                params: { path: "unrostered.xml", testPackage },
              })),
            ],
            [],
            "an href the roster holds no ref of names no engine",
          );

          assertRefusedBy(
            yield* recordOf(
              registrationRows(key, 1n, {
                CatSectionEnd: [{ ...key, by: "failed", n: 1n }],
                CatSectionRequest: [
                  {
                    ...key,
                    configuration: keptDigestOf(settings),
                    created: false,
                    engine: "second",
                    n: 1n,
                  },
                ],
              }),
            ),
            "Engine of its ref",
            "a request of an engine its section's ref does not name",
          );
          assertRefusedBy(
            yield* recordOf(registrationRows(unrostered, 1n, {})),
            "Engine of its ref",
            "a request of a section whose href names no engine",
          );
          assertRefusedBy(
            yield* recordOf(registrationRows(nested, 1n, {})),
            "Registered delivered",
            "a request of a test no delivery serves",
          );
          assertRefusedBy(
            yield* recordOf(registrationRows(key, 1n, { CatSectionRequestUsagedata: [] })),
            "Usage data and metadata as referenced",
            "a request without the usage data its section references",
          );
          assertRefusedBy(
            yield* recordOf(
              registrationRows(key, 1n, {
                CatSectionEnd: [],
                CatSectionMoment: [{ ...key, ends: false, n: 1n, w: 1n }],
              }),
            ),
            "Section answers its request",
            "a request with no answer",
          );
          assertRefusedBy(
            yield* recordOf(registrationRows(key, 0n, {})),
            "Registrations in turn",
            "a registration numbered 0",
          );

          const live = yield* recordOf(liveRows(key, "laws-1"));
          assert.isTrue(Result.isSuccess(live), "a live registration is written");

          assertRefusedBy(
            yield* recordOf(registrationRows(key, 2n, {})),
            "Registrations in turn",
            "a second registration while the first lives",
          );
          assertRefusedBy(
            yield* recordOf({
              CatSectionIncident: [
                {
                  ...key,
                  i: 1n,
                  kind: "warning",
                  n: 1n,
                  operation: "getSection",
                  status: true,
                },
              ],
              CatSectionIncidentStatus: [
                { ...key, codeMajor: "failure", i: 1n, n: 1n, severity: "error" },
              ],
              CatSectionMoment: [{ ...key, ends: false, n: 1n, w: 2n }],
            }),
            "Status of its kind",
            "a warning whose status is a failure's",
          );
          assertRefusedBy(
            yield* recordOf({
              CatSectionIncident: [
                {
                  ...key,
                  i: 1n,
                  kind: "failure",
                  n: 1n,
                  operation: "getSection",
                  status: false,
                },
              ],
              CatSectionIncidentStatus: [
                { ...key, codeMajor: "failure", i: 1n, n: 1n, severity: "error" },
              ],
              CatSectionMoment: [{ ...key, ends: false, n: 1n, w: 2n }],
            }),
            "Status of its kind",
            "a status of an incident that says it carries none",
          );

          assertRefusedBy(
            yield* recordOf({ CatSectionMoment: [{ ...key, ends: false, n: 1n, w: 3n }] }),
            "Nothing after a registration's end",
            "a registration's write after a gap in its writes",
          );
          assertRefusedBy(
            yield* recordOf({ CatSectionMoment: [{ ...key, ends: true, n: 1n, w: 2n }] }),
            "Nothing after a registration's end",
            "a write that says it ends its registration and records no end",
          );
          assertRefusedBy(
            yield* recordOf({
              CatSectionEnd: [{ ...key, by: "retired", n: 1n }],
              CatSectionMoment: [{ ...key, ends: true, n: 1n, w: 2n }],
              CatSectionRead: [{ ...key, n: 1n, r: 1n }],
              CatSectionReadItem: [{ ...key, item: "a", n: 1n, r: 1n }],
              CatSectionReadSection: [
                { ...key, configuration: keptDigestOf(settings), n: 1n, r: 1n },
              ],
            }),
            "Nothing after a registration's end",
            "a read in the write that ends its registration",
          );
          assertRefusedBy(
            yield* recordOf({
              CatSection: [{ ...key, engine: "scripted", identifier: "laws-2", n: 2n }],
              CatSectionEnd: [{ ...key, by: "retired", n: 1n }],
              CatSectionMoment: [{ ...key, ends: true, n: 1n, w: 2n }],
              CatSectionRequest: [
                {
                  ...key,
                  configuration: keptDigestOf(settings),
                  created: true,
                  engine: "scripted",
                  n: 2n,
                },
              ],
              CatSectionRequestUsagedata: [{ ...key, digest: keptDigestOf(usage), n: 2n }],
            }),
            "Every moment the registration's",
            "a registration's request in the write that ends the one before",
          );

          const incidentRows = (
            operation: "createSession" | "getSection",
            rule: "itemSetForm" | "statusTerm",
            status: boolean,
            rest: Partial<CatRegistrationRows>,
          ): Partial<CatRegistrationRows> => ({
            CatSectionIncident: [{ ...key, i: 1n, kind: "invalid", n: 1n, operation, status }],
            CatSectionIncidentInvalid: [{ ...key, i: 1n, n: 1n, rule }],
            CatSectionMoment: [{ ...key, ends: false, n: 1n, w: 2n }],
            ...rest,
          });
          const status = {
            ...key,
            codeMajor: "success",
            i: 1n,
            n: 1n,
            severity: "status",
          } as const;
          assertRefusedBy(
            yield* recordOf(
              incidentRows("getSection", "statusTerm", false, {
                CatSectionIncidentDescription: [{ ...key, i: 1n, n: 1n, text: "why" }],
              }),
            ),
            "Status of its kind",
            "a description with no status",
          );
          assertRefusedBy(
            yield* recordOf(incidentRows("getSection", "itemSetForm", false, {})),
            "Status of its kind",
            "an invalid answer's incident under a rule past the status's terms, with no status",
          );
          assertRefusedBy(
            yield* recordOf(
              incidentRows("getSection", "statusTerm", true, {
                CatSectionIncidentStatus: [status],
              }),
            ),
            "Status of its kind",
            "a status outside its vocabularies recorded",
          );
          assertRefusedBy(
            yield* recordOf(incidentRows("createSession", "statusTerm", false, {})),
            "Incident of a registration",
            "a registration's incident of a session's operation",
          );
          assert.isTrue(
            Result.isSuccess(yield* recordOf(incidentRows("getSection", "statusTerm", false, {}))),
            "a getSection's incident of a status outside its vocabularies, with no status, is written",
          );
          assertRefusedBy(
            yield* recordOf(liveRows(luid, "laws-1")),
            "Section LUID unique",
            "a second section of one identifier",
          );
        }).pipe(bounded),
      );
    },
  );
});
