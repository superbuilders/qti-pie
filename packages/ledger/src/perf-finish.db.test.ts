/**
 * PERF-FINISH (scratch, never committed): the result suite's `finishTest` (qti-pie's `endTest`
 * sequenced with `finishTestOf`, bound to the named sitting) on tests of N members, each a text
 * entry graded by an inline match rule, under a test-level outcome processing summing SCORE.
 *
 * Env: QTI_PIE_RESULT_MIGRATIONS (the generated folder), PERF_SIZES (member counts, in call order,
 * e.g. "1,4,16,48"), PERF_OUT (a JSON-lines file each call's client time is appended to).
 */
import { appendFileSync } from "node:fs";
import { factsDecoder, Sha256 } from "@bjornpagen/grizzle";
import { Db, DbLayer, LiveSource, served } from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, layer } from "@effect/vitest";
import { loginConnection } from "@qti-pie/pantry/db/connection.ts";
import { importRowsOf } from "@qti-pie/pantry/import/program.ts";
import { readPackage } from "@qti-pie/pantry/import/read.ts";
import {
  Array as Arr,
  Config,
  Context,
  Duration,
  Effect,
  FileSystem,
  Layer,
  Option,
  Result,
  Schema,
} from "effect";
import { responseParamsOf } from "#ledger/served-values.ts";
import type { ResultSuite } from "#ledger/test/result-level.ts";
import { ResultLevel } from "#ledger/test/result-level.ts";

const migrations = Effect.runSync(Config.option(Config.String("QTI_PIE_RESULT_MIGRATIONS")));
const sizes = Effect.runSync(Config.String("PERF_SIZES").pipe(Config.withDefault("1,4")))
  .split(",")
  .map((s) => Number(s));
const out = Effect.runSync(Config.String("PERF_OUT").pipe(Config.withDefault("/dev/null")));
const record = (row: Record<string, unknown>) => {
  appendFileSync(out, `${JSON.stringify({ ...row, t: new Date().toISOString() })}\n`);
};

const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";
const PACKAGE = "perf-finish";
const KEY = "key";
const maxMembers = Math.max(...sizes);
const itemPath = (i: number) => `items/q${String(i)}.xml`;
const itemRef = (i: number) => `q${String(i)}`;
const testPath = (n: number) => `t${String(n)}.xml`;
const distinctSizes = [...new Set(sizes)];

const itemXml = (i: number) => `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="${itemRef(i)}" title="${itemRef(i)}" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"><qti-correct-response><qti-value>${KEY}</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>1</qti-value></qti-default-value></qti-outcome-declaration><qti-item-body><p><qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing>
</qti-assessment-item>`;

const testXml = (n: number) => `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="t${String(n)}" title="t${String(n)}"><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-test-part identifier="part" navigation-mode="nonlinear" submission-mode="individual"><qti-assessment-section identifier="section" title="section" visible="true">${Arr.makeBy(n, (k) => `<qti-assessment-item-ref identifier="${itemRef(k + 1)}" href="${itemPath(k + 1)}"/>`).join("")}</qti-assessment-section></qti-test-part><qti-outcome-processing><qti-set-outcome-value identifier="SCORE"><qti-sum><qti-test-variables variable-identifier="SCORE"/></qti-sum></qti-set-outcome-value></qti-outcome-processing>
</qti-assessment-test>`;

const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${PACKAGE}"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources>${Arr.makeBy(maxMembers, (k) => `<resource identifier="${itemRef(k + 1)}" type="imsqti_item_xmlv3p0" href="${itemPath(k + 1)}"><file href="${itemPath(k + 1)}"/></resource>`).join("")}${distinctSizes.map((n) => `<resource identifier="t${String(n)}" type="imsqti_test_xmlv3p0" href="${testPath(n)}"><file href="${testPath(n)}"/>${Arr.makeBy(n, (k) => `<dependency identifierref="${itemRef(k + 1)}"/>`).join("")}</resource>`).join("")}</resources></manifest>`;

type Logins = Readonly<{ suite: ReturnType<typeof served<typeof ResultSuite>> }>;

class SuiteLogin extends Context.Service<SuiteLogin, Logins>()(
  "@qti-pie/ledger/perf-finish.db.test/SuiteLogin",
) {}

const onePool = { idleTimeoutMs: Duration.toMillis(Duration.hours(2)), max: 1, min: 0 } as const;

const SuiteLayer = Layer.unwrap(
  Effect.gen(function* suiteLayer() {
    const fs = yield* FileSystem.FileSystem;
    const folder = Option.getOrThrow(migrations);
    const text = yield* fs.readFileString(`${folder}/qti/served/result_suite.json`);
    const file = yield* Schema.decodeEffect(Schema.fromJsonString(Schema.Unknown))(text);
    const suite = served<typeof ResultSuite>(file, "result_suite");
    const connectionOf = yield* loginConnection;
    const connection = connectionOf(suite);

    return Layer.mergeAll(
      Layer.succeed(SuiteLogin, { suite }),
      DbLayer.make({ ...connection, login: suite, pool: onePool }).pipe(
        Layer.provide(LiveSource.layer({ ...connection, login: suite })),
      ),
    );
  }),
).pipe(Layer.provideMerge(NodeServices.layer));

const decoder = Result.getOrThrow(factsDecoder(ResultLevel));
const rowsOf = <K extends Parameters<typeof decoder.decode>[0]>(
  relation: K,
  rows: readonly unknown[],
) => Result.getOrThrow(decoder.decode(relation, rows));
const SEED = Sha256.ofBytes(new TextEncoder().encode("perf-finish"));

const timed = <A, E, R>(row: Record<string, unknown>, effect: Effect.Effect<A, E, R>) =>
  Effect.gen(function* time() {
    const start = performance.now();
    const result = yield* effect;
    record({ ...row, ms: Math.round(performance.now() - start) });
    return result;
  });

const published = Effect.gen(function* publish() {
  const { suite } = yield* SuiteLogin;
  const fs = yield* FileSystem.FileSystem;
  const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${PACKAGE}-` });
  yield* fs.makeDirectory(`${dir}/items`, { recursive: true });
  yield* fs.writeFileString(`${dir}/imsmanifest.xml`, manifest);
  for (let i = 1; i <= maxMembers; i++) {
    yield* fs.writeFileString(`${dir}/${itemPath(i)}`, itemXml(i));
  }
  for (const n of distinctSizes) {
    yield* fs.writeFileString(`${dir}/${testPath(n)}`, testXml(n));
  }
  const read = yield* readPackage(dir, PACKAGE);
  const rows = yield* importRowsOf(read);
  const db = yield* Db.open(suite.roles.result_runner, {});
  const outcome = yield* timed(
    { call: "publish" },
    db.workload.publish.once({ facts: { insert: rows.insert }, params: {} }),
  );
  assert.include(["accepted", "unchanged"], outcome.kind, `${PACKAGE}: published`);
  const delivered = Arr.fromIterable(
    yield* db.workload.deliveredTestsOf.once({ facts: {}, params: { package: PACKAGE } }),
  ).map((row) => row.path);
  record({ call: "delivered", delivered });
  for (const n of distinctSizes) {
    assert.include(delivered, testPath(n), `${testPath(n)} delivered`);
  }
});

/**
 * One sitting of the N-member test: every member presented, the first half answered (alternately
 * right and wrong), the next quarter saved, the rest presented only; then finishTest.
 */
const sittingOf = (k: number, n: number) =>
  Effect.gen(function* sit() {
    const { suite } = yield* SuiteLogin;
    const db = yield* Db.open(suite.roles.result_runner, {});
    const child = `user_perf${String(k)}_${String(n)}`;
    const sitting = { child, stage: 1n };
    const members = Arr.makeBy(n, (j) => j + 1);
    const taken = yield* timed(
      { call: "sittingFacts", k, n },
      db.workload.sittingFacts.once({
        facts: {
          insert: {
            Attempt: rowsOf("Attempt", []),
            ItemSession: rowsOf(
              "ItemSession",
              members.map((i) => ({ ...sitting, package: PACKAGE, path: itemPath(i) })),
            ),
            ResponseSnapshot: rowsOf("ResponseSnapshot", []),
            SessionSeed: rowsOf(
              "SessionSeed",
              members.map((i) => ({ ...sitting, package: PACKAGE, path: itemPath(i), seed: SEED })),
            ),
            TestSession: rowsOf("TestSession", [{ ...sitting, package: PACKAGE, path: testPath(n) }]),
          },
        },
        params: {},
      }),
    );
    assert.strictEqual(taken.kind, "accepted", `sitting ${child}`);
    const entered = yield* timed(
      { call: "enterTest", k, n },
      db.workload.enterTest.once({ facts: {}, params: sitting }),
    );
    assert.strictEqual(entered.kind, "accepted", `entry ${child}`);
    const began = Option.getOrThrow(Arr.head(Arr.fromIterable(entered.reads.entered))).at;
    const answered = Math.floor(n / 2);
    const saved = Math.floor(n / 4);
    for (const i of members) {
      if (i > 1) {
        const presented = yield* timed(
          { call: "presentItem", k, n, i },
          db.workload.presentItem.once({ facts: {}, params: { ...sitting, item: itemRef(i) } }),
        );
        assert.strictEqual(presented.kind, "accepted", `present ${child} ${String(i)}`);
      }
      if (i <= answered + saved) {
        const values = yield* responseParamsOf({
          RESPONSE: {
            baseType: "string",
            cardinality: "single",
            values: [{ baseType: "string", value: i % 2 === 1 ? KEY : "wrong" }],
          },
        });
        const params = { ...sitting, given: began, item: itemRef(i), ...values };
        const outcome =
          i <= answered
            ? yield* timed(
                { call: "answerTestItem", k, n, i },
                db.workload.answerTestItem.once({ facts: {}, params: { ...params, next: [] } }),
              )
            : yield* timed(
                { call: "saveTestItem", k, n, i },
                db.workload.saveTestItem.once({ facts: {}, params }),
              );
        assert.strictEqual(outcome.kind, "accepted", `respond ${child} ${String(i)}`);
      }
    }
    const ended = yield* timed(
      { call: "finishTest", k, n, answered, saved, presentedOnly: n - answered - saved },
      db.workload.finishTest.once({ facts: {}, params: sitting }),
    );
    assert.strictEqual(ended.kind, "accepted", `finish ${child}`);
    const attempts = Arr.fromIterable(
      yield* db.workload.attemptsOf.once({ facts: {}, params: { child } }),
    );
    record({ call: "attemptsAfter", k, n, attempts: attempts.length });
  });

describe.skipIf(Option.isNone(migrations))("PERF-FINISH", () => {
  layer(SuiteLayer, { excludeTestServices: true, timeout: "300 seconds" })("finishTest", (it) => {
    it.effect("finishes a sitting at each size", () =>
      Effect.gen(function* run() {
        yield* Effect.scoped(published);
        for (const [k, n] of sizes.entries()) {
          yield* sittingOf(k, n);
        }
      }).pipe(Effect.orDie),
    );
  });
});
