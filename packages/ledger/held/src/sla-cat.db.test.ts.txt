/**
 * The SLA driver of the result suite's CAT 1.0 steps (`#ledger/cat-step.ts`), run only when
 * `QTI_PIE_SLA=1`, on a synthetic adaptive section: no application calls a CAT step today
 * (alphatest, 2026-12-11: neither AlphaTest nor metis has a CAT pool, an engine or a caller), so
 * the section is sized at alphatest's future bound, a bank of a few hundred items for a grade and
 * subject (`QTI_PIE_SLA_CAT_POOL`, 500), staged `QTI_PIE_SLA_CAT_STAGE` items at a time (50), and
 * its engine is a scripted stub that answers in process, calling nothing outside the process. The
 * engine is called between a step's read and its write, each its own transaction, so no engine call
 * runs inside one.
 *
 * Every submission reports every pool item presented so far, so the worst `catAnswerGraded` is the
 * last stage's, which reports the whole pool; the worst `catEndPartGraded` is a candidate's end
 * with a whole stage but one presented and not yet reported. Three sittings of the section's one
 * test: the first answers every pool item, stage by stage, until the engine's `submitResults` ends
 * the session, which ends the test; the second and third answer all but the last stage's last item
 * and end the part. Each sitting's `startCat` is `catStart`'s write; the first of each call kind on
 * the suite's session is cold. Each call's client window and time are written to `QTI_PIE_SLA_OUT`,
 * matched afterwards to the server spans pantry's `scripts/login-spans.ts` reads beside the run.
 *
 * @module
 */
import { writeFileSync } from "node:fs";
import { describe, layer } from "@effect/vitest";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { PackageLocation } from "@qti-pie/pantry/package/read.ts";
import { readPackageInMemory } from "@qti-pie/pantry/test/admission.ts";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { migrationClientOf } from "@qti-pie/pantry/test/file-database.ts";
import { nameOfFiles } from "#ledger/test/package-name.ts";
import { textValue } from "@qti-pie/processing/value.ts";
import { Duration, Effect, FileSystem } from "effect";
import { catSectionOf, registerSection } from "#ledger/cat/registrations.ts";
import { unstated } from "#ledger/cat/seam.ts";
import type {
  AckAnswer,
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
import { publishedOf, suiteLayerOf, SuiteLogin } from "#ledger/test/result-suite.ts";

/**
 * Whether this run measures.
 */
const requested = process.env["QTI_PIE_SLA"] === "1";

/**
 * The adaptive section's pool, a run's own input.
 */
const poolSize = Number(process.env["QTI_PIE_SLA_CAT_POOL"] ?? "500");

/**
 * The items of each stage the engine stages, a run's own input.
 */
const stageSize = Number(process.env["QTI_PIE_SLA_CAT_STAGE"] ?? "50");

/**
 * The test package's label: its folder's prefix. Its name is its content's digest
 * ({@link testPackage}).
 */
const testLabel = "slacat";

/**
 * The test's path.
 */
const path = "cat.xml";

/**
 * QTI 3.0's assessment namespace.
 */
const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * The pool's items' identifiers.
 */
const pool = Array.from({ length: poolSize }, (_, k) => `i${String(k)}`);

/**
 * The pool in the engine's stages, in order.
 */
const stages = Array.from({ length: Math.ceil(poolSize / stageSize) }, (_, k) =>
  pool.slice(k * stageSize, (k + 1) * stageSize),
);

/**
 * A choice item correct at `A`, its `SCORE` by `match_correct`.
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
 * The test: one linear, individual part of one adaptive section pooling every item.
 */
const testXml = [
  `<qti-assessment-test xmlns="${asi}" identifier="slacat" title="slacat">`,
  '<qti-test-part identifier="P" navigation-mode="linear" submission-mode="individual">',
  '<qti-assessment-section identifier="S" title="S" visible="true">',
  '<qti-adaptive-selection><qti-adaptive-engine-ref identifier="E" href="https://engine.invalid/cat/v1"/>',
  '<qti-adaptive-settings-ref identifier="CFG" href="settings.json"/>',
  '<qti-usagedata-ref identifier="UD" href="usage.xml"/>',
  "</qti-adaptive-selection>",
  ...pool.map((item) => `<qti-assessment-item-ref identifier="${item}" href="${item}.xml"/>`),
  "</qti-assessment-section>",
  "</qti-test-part>",
  "</qti-assessment-test>",
].join("");

/**
 * The settings file's content.
 */
const settings = new TextEncoder().encode('{"model":"rasch"}');

/**
 * The usage data document's content: one statistic of the first item.
 */
const usage = new TextEncoder().encode(
  '<usageData xmlns="http://www.imsglobal.org/xsd/imsqti_usagedata_v3p0"><ordinaryStatistic name="difficulty" context="http://engine.invalid/irt"><targetObject identifier="i0"/><value baseType="float">0.4</value></ordinaryStatistic></usageData>',
);

/**
 * The package's entries: the manifest, the items, the test, the settings file and the usage data.
 */
const entries: ReadonlyMap<string, Uint8Array> = new Map([
  ...Object.entries({
    "imsmanifest.xml": `<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="T" type="imsqti_test_xmlv3p0" href="${path}"><file href="${path}"/>${pool.map((item) => `<dependency identifierref="I${item}"/>`).join("")}<dependency identifierref="C"/><dependency identifierref="U"/></resource>${pool
      .map(
        (item) =>
          `<resource identifier="I${item}" type="imsqti_item_xmlv3p0" href="${item}.xml"><file href="${item}.xml"/></resource>`,
      )
      .join(
        "",
      )}<resource identifier="C" type="webcontent" href="settings.json"><file href="settings.json"/></resource><resource identifier="U" type="qtiusagedata/xml" href="usage.xml"><file href="usage.xml"/></resource></resources></manifest>`,
    ...Object.fromEntries(pool.map((item) => [`${item}.xml`, itemOf(item)])),
    [path]: testXml,
  }).map(([file, text]) => [file, new TextEncoder().encode(text)] as const),
  ["settings.json", settings],
  ["usage.xml", usage],
]);

/**
 * The package's name, its content's digest, as its publish names it.
 */
const testPackage = await nameOfFiles(Object.fromEntries(entries));

/**
 * The package as the import reads it.
 */
const packageRead = Effect.scoped(
  Effect.gen(function* read() {
    const fs = yield* FileSystem.FileSystem;
    const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${testLabel}-` });
    for (const [file, bytes] of entries) {
      yield* fs.writeFile(`${dir}/${file}`, bytes);
    }

    return yield* readPackageInMemory(PackageLocation.Directory({ path: dir }));
  }),
);

/**
 * The `Section` every registration and session call sends.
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
 * A success of an operation with no out parameter.
 */
const acked = { kind: "success", status: success } as const satisfies AckAnswer;

/**
 * A `submitResults` answer that ends the session.
 */
const sessionEnd = {
  kind: "success",
  out: { assessmentResult: { kind: "unreported" }, kind: "end" },
  status: success,
} as const satisfies EngineAnswer<SubmitResultsOut>;

/**
 * Some items, at least one.
 *
 * @param items - The items.
 * @returns Them, as a list of at least one.
 */
const nonEmpty = (items: readonly string[]): readonly [string, ...string[]] => {
  const [first, ...rest] = items;
  if (first === undefined) {
    throw new Error("no item");
  }

  return [first, ...rest];
};

/**
 * A stage's items, at least one.
 *
 * @param stage - The stage's place.
 * @returns Its items.
 */
const stageOf = (stage: number): readonly [string, ...string[]] => nonEmpty(stages[stage] ?? []);

/**
 * A stub engine's script for one session: its first stage, then each next stage at each
 * submission, then the session's end.
 *
 * @param session - The session's identifier.
 * @returns The engine.
 */
const engineOf = (session: string) =>
  scriptedEngine({
    createSession: [
      {
        kind: "success",
        out: {
          nextItems: { itemIdentifiers: stageOf(0), stageLength: { kind: "whole" } },
          sessionIdentifier: session,
          sessionState: { kind: "carried", state: "st-0" },
        },
        status: success,
      } satisfies EngineAnswer<CreateSessionOut>,
    ],
    endSession: [acked, acked],
    submitResults: [
      ...stages.slice(1).map(
        (_, k) =>
          ({
            kind: "success",
            out: {
              assessmentResult: { kind: "unreported" },
              kind: "stage",
              nextItems: { itemIdentifiers: stageOf(k + 1), stageLength: { kind: "whole" } },
              sessionState: { kind: "carried", state: `st-${String(k + 1)}` },
            },
            status: success,
          }) satisfies EngineAnswer<SubmitResultsOut>,
      ),
      sessionEnd,
    ],
  });

/**
 * A choice of `A`, the correct response.
 */
const correct: Posted = {
  kind: "posted",
  values: new Map([["RESPONSE", textValue("identifier", "A")]]),
};

/**
 * One timed call: its kind, its window by the server's clock in microseconds (read through the
 * owner's session before and after it, so it holds the call's transactions) and the client's time.
 */
interface Timed {
  readonly call: string;
  readonly endUs: number;
  readonly ms: number;
  readonly startUs: number;
  readonly sitting: string;
}

describe.skipIf(!requested)("the result suite's CAT steps at a synthetic worst section", () => {
  layer(suiteLayerOf("sla_cat"), { excludeTestServices: true })("the CAT SLA driver", (it) => {
    it.effect("starts, answers and ends sittings of a section of the whole pool", () =>
      Effect.gen(function* catSla() {
        const timed: Timed[] = [];
        const out = process.env["QTI_PIE_SLA_OUT"] ?? "work/sla-cat.json";
        const { connection, suite } = yield* SuiteLogin;
        const owner = yield* migrationClientOf(connection.database);
        yield* Effect.acquireRelease(
          Effect.promise(() => owner.connect()),
          () => Effect.promise(() => owner.end()),
        );
        const serverNow = Effect.map(
          Effect.promise(() =>
            owner.query<{ now: number }>(
              "SELECT (EXTRACT(EPOCH FROM pg_catalog.clock_timestamp()) * 1000000)::float8 AS now",
            ),
          ),
          (result) => result.rows[0]?.now ?? 0,
        );
        const clocked = <A, E, R>(sitting: string, call: string, effect: Effect.Effect<A, E, R>) =>
          Effect.gen(function* timedCall() {
            const startUs = yield* serverNow;
            const [elapsed, value] = yield* Effect.timed(effect);
            timed.push({
              call,
              endUs: yield* serverNow,
              ms: Duration.toMillis(elapsed),
              sitting,
              startUs,
            });

            return value;
          });
        const outcome = yield* publishedOf(yield* packageRead, []);
        if (outcome._tag !== "accepted") {
          return yield* Effect.die(new Error("the package was not published"));
        }
        const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
        const [files] = [
          ...(yield* db.workload.catSectionFilesOf.once({
            facts: {},
            params: { path, testPackage },
          })),
        ];
        if (files === undefined) {
          return yield* Effect.die(new Error("the test has no adaptive section"));
        }
        const key = { path, section: files.section, testPackage };
        const registrar = scriptedEngine({
          createSection: [
            { kind: "success", out: { sectionIdentifier: "sec-sla" }, status: success },
          ],
          getSection: [
            {
              kind: "success",
              out: { items: { itemIdentifiers: nonEmpty(pool) }, section },
              status: success,
            } satisfies EngineAnswer<GetSectionOut>,
          ],
        });
        const registration = yield* registrationCall(
          new Map([["scripted", registrar.engine]]),
          (state) =>
            registerSection({ engine: "scripted", key, luidTaken: luidTakenOf, section, state }),
          key,
        );
        if (registration.written._tag !== "accepted") {
          return yield* Effect.die(new Error("the section was not registered"));
        }
        const given = toBrowserReading(0n);
        const sittingOf = (name: string, through: "end" | "engine") =>
          Effect.gen(function* sitting() {
            const engine = engineOf(`ses-${name}`);
            const call = { child: `sla-cat-${name}`, stage: toSittingKey(1n) };
            const take = yield* db.workload.takeSitting.once({
              facts: {},
              params: {
                ...call,
                package: testPackage,
                path,
                seed: toDecisionSeed("5c2e8a71-3f94-4d06-b1e7-9a4c0d6f2b58"),
              },
            });
            if (take._tag !== "accepted") {
              return yield* Effect.die(new Error(`${name}: not taken`));
            }
            const calls = yield* gradedCallsWith(
              yield* packageRead,
              new Map([["scripted", engine.engine]]),
              new Map(),
            );
            const started = yield* clocked(name, "catStart", calls.startCat(call));
            if (started._tag !== "accepted") {
              return yield* Effect.die(new Error(`${name}: not started`));
            }
            const answered = through === "engine" ? pool : pool.slice(0, -1);
            for (const [at, item] of answered.entries()) {
              const kind =
                (at + 1) % stageSize === 0 || at + 1 === poolSize
                  ? "catAnswerGraded"
                  : "answerGraded";
              const answer = yield* clocked(
                name,
                kind,
                calls.answer({ ...call, given, item, next: { kind: "last" } }, correct),
              );
              if (answer._tag !== "accepted") {
                return yield* Effect.die(
                  new Error(`${name}: ${item} not answered (${answer._tag})`),
                );
              }
            }
            if (through === "end") {
              const ended = yield* clocked(
                name,
                "catEndPartGraded",
                calls.endPart({ ...call, by: "candidate", part: "P" }),
              );
              if (ended._tag !== "accepted") {
                return yield* Effect.die(new Error(`${name}: not ended (${ended._tag})`));
              }
            }
          });
        yield* sittingOf("a", "engine");
        yield* sittingOf("b", "end");
        yield* sittingOf("c", "end");
        writeFileSync(out, `${JSON.stringify({ poolSize, stageSize, timed }, null, 1)}\n`);
      }).pipe(bounded),
    );
  });
});
