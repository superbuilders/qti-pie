/**
 * PERF-GRADE (scratch, never committed): the result suite's `grade` (the ledger's gradeAttemptOf over
 * the sitting of the session the call names, the write that records an attempt grades it) on one
 * attempt of each item named, each a fresh child's item session, unanswered unless the item is the
 * suite's own small text entry, which is answered right.
 *
 * Env: QTI_PIE_RESULT_MIGRATIONS (the generated folder); PERF_ITEMS, a comma list of items, each
 * `small` or `<package folder>|<item path in it>` (the item and the files its manifest resource
 * lists are published in one package, PERF_PACKAGE, `perf-grade` by default); PERF_GRADE (`0`: write every attempt's facts
 * and grade none, so a statement can be replayed by hand over them); PERF_OUT (a JSON-lines file
 * each call's client time is appended to); PERF_ANSWER (`1`: then a one-member test of the small item is entered and
 * its item answered through answerTestItem, which grades it); PERF_CHILD (the children's name prefix, `user_<prefix><k>`).
 */
import { appendFileSync, readFileSync } from "node:fs";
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
const items = Effect.runSync(Config.String("PERF_ITEMS").pipe(Config.withDefault("small")))
  .split(",")
  .map((s) => s.trim());
const grading = Effect.runSync(Config.String("PERF_GRADE").pipe(Config.withDefault("1"))) !== "0";
const out = Effect.runSync(Config.String("PERF_OUT").pipe(Config.withDefault("/dev/null")));
const prefix = Effect.runSync(Config.String("PERF_CHILD").pipe(Config.withDefault("perfgrade")));
const answering = Effect.runSync(Config.String("PERF_ANSWER").pipe(Config.withDefault("0"))) === "1";
const record = (row: Record<string, unknown>) => {
  appendFileSync(out, `${JSON.stringify({ ...row, t: new Date().toISOString() })}\n`);
};

const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";
const PACKAGE = Effect.runSync(Config.String("PERF_PACKAGE").pipe(Config.withDefault("perf-grade")));
const KEY = "key";
const SMALL = "items/small.xml";
const smallXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="small" title="small" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"><qti-correct-response><qti-value>${KEY}</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>1</qti-value></qti-default-value></qti-outcome-declaration><qti-item-body><p><qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-match><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing>
</qti-assessment-item>`;

/** An item of a real package: its path in the package and the files its manifest resource lists. */
type Real = Readonly<{ folder: string; path: string; files: ReadonlyArray<string>; id: string }>;
const realOf = (spec: string): Real => {
  const [folder = "", path = ""] = spec.split("|");
  const manifest = readFileSync(`${folder}/imsmanifest.xml`, "utf8");
  const at = manifest.indexOf(`href="${path}"`);
  const start = manifest.lastIndexOf("<resource ", at);
  const end = manifest.indexOf("</resource>", at);
  const resource = manifest.slice(start, end);
  const id = /identifier="([^"]+)"/.exec(resource)?.[1] ?? path;
  const files = [...resource.matchAll(/<file href="([^"]+)"/g)].map((m) => m[1] ?? "");
  return { files, folder, id, path };
};
const reals = items.filter((spec) => spec !== "small").map(realOf);
const paths = items.map((spec) => (spec === "small" ? SMALL : realOf(spec).path));

/** A test of one individual part holding the small item, which answerTestItem grades as it records the answer. */
const TEST = "t1.xml";
const testXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="t1" title="t1"><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-test-part identifier="part" navigation-mode="nonlinear" submission-mode="individual"><qti-assessment-section identifier="section" title="section" visible="true"><qti-assessment-item-ref identifier="small" href="${SMALL}"/></qti-assessment-section></qti-test-part><qti-outcome-processing><qti-set-outcome-value identifier="SCORE"><qti-sum><qti-test-variables variable-identifier="SCORE"/></qti-sum></qti-set-outcome-value></qti-outcome-processing>
</qti-assessment-test>`;

const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${PACKAGE}"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="small" type="imsqti_item_xmlv3p0" href="${SMALL}"><file href="${SMALL}"/></resource>${answering ? `<resource identifier="t1" type="imsqti_test_xmlv3p0" href="${TEST}"><file href="${TEST}"/><dependency identifierref="small"/></resource>` : ""}${reals.map((r) => `<resource identifier="${r.id}" type="imsqti_item_xmlv3p0" href="${r.path}">${r.files.map((f) => `<file href="${f}"/>`).join("")}</resource>`).join("")}</resources></manifest>`;

type Logins = Readonly<{ suite: ReturnType<typeof served<typeof ResultSuite>> }>;

class SuiteLogin extends Context.Service<SuiteLogin, Logins>()(
  "@qti-pie/ledger/perf-grade.db.test/SuiteLogin",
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
const SEED = Sha256.ofBytes(new TextEncoder().encode("perf-grade"));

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
  yield* fs.writeFileString(`${dir}/${SMALL}`, smallXml);
  if (answering) {
    yield* fs.writeFileString(`${dir}/${TEST}`, testXml);
  }
  for (const r of reals) {
    for (const f of r.files) {
      yield* fs.makeDirectory(`${dir}/${f.slice(0, f.lastIndexOf("/"))}`, { recursive: true });
      yield* fs.copyFile(`${r.folder}/${f}`, `${dir}/${f}`);
    }
  }
  const read = yield* readPackage(dir, PACKAGE);
  const rows = yield* importRowsOf(read);
  const db = yield* Db.open(suite.roles.result_runner, {});
  const outcome = yield* timed(
    { call: "publish", items: paths.length },
    db.workload.publish.once({ facts: { insert: rows.insert }, params: {} }),
  );
  record({ call: "published", kind: outcome.kind, outcome: JSON.stringify(outcome, (_, v) => (typeof v === "bigint" ? String(v) : v)).slice(0, 2000) });
  assert.include(["accepted", "unchanged"], outcome.kind, `${PACKAGE}: published`);
});

const gradeOne = (k: number, path: string) =>
  Effect.gen(function* one() {
    const { suite } = yield* SuiteLogin;
    const db = yield* Db.open(suite.roles.result_runner, {});
    const child = `user_${prefix}${String(k)}`;
    const key = { child, n: 0n, package: PACKAGE, path };
    const stage = 1n;
    const written = yield* timed(
      { call: "facts", k, path },
      db.workload.facts.once({
        facts: {
          insert: {
            Attempt: rowsOf("Attempt", [key]),
            ItemSession: rowsOf("ItemSession", [{ child, package: PACKAGE, path, stage }]),
            ProcessedAttempt: rowsOf("ProcessedAttempt", []),
            ResponseSnapshot: rowsOf("ResponseSnapshot", [{ ...key, kind: "attempt" }]),
            SessionSeed: rowsOf("SessionSeed", [{ child, package: PACKAGE, path, seed: SEED, stage }]),
            SnapshotMultipleIdentifier: rowsOf("SnapshotMultipleIdentifier", []),
            SnapshotSingleBoolean: rowsOf("SnapshotSingleBoolean", []),
            SnapshotSingleFloat: rowsOf("SnapshotSingleFloat", []),
            SnapshotSingleString: rowsOf(
              "SnapshotSingleString",
              path === SMALL ? [{ ...key, value: KEY, variable: "RESPONSE" }] : [],
            ),
          },
        },
        params: {},
      }),
    );
    assert.strictEqual(written.kind, "accepted", `facts ${child}`);
    if (!grading) {
      return;
    }
    const graded = yield* timed({ call: "grade", k, path }, db.workload.grade.once({ facts: {}, params: key }));
    record({ call: "graded", k, path, kind: graded.kind });
    const statuses = Arr.fromIterable(
      yield* db.workload.statusesOf.once({ facts: {}, params: { child } }),
    );
    record({ call: "statuses", k, path, statuses: statuses.map((s) => JSON.stringify(s, (_, v) => (typeof v === "bigint" ? String(v) : v))) });
  });

/**
 * One sitting of the one-member test: entered, its item answered right through the test runtime's answerTestItem,
 * which records the attempt and grades it in the same statement sequence (gradeAttemptOf after the attempt's stratum).
 */
const answerOne = Effect.gen(function* answer() {
  const { suite } = yield* SuiteLogin;
  const db = yield* Db.open(suite.roles.result_runner, {});
  const child = `user_${prefix}t`;
  const sitting = { child, stage: 1n };
  const taken = yield* timed(
    { call: "sittingFacts" },
    db.workload.sittingFacts.once({
      facts: {
        insert: {
          Attempt: rowsOf("Attempt", []),
          ItemSession: rowsOf("ItemSession", [{ ...sitting, package: PACKAGE, path: SMALL }]),
          ResponseSnapshot: rowsOf("ResponseSnapshot", []),
          SessionSeed: rowsOf("SessionSeed", [{ ...sitting, package: PACKAGE, path: SMALL, seed: SEED }]),
          TestSession: rowsOf("TestSession", [{ ...sitting, package: PACKAGE, path: TEST }]),
        },
      },
      params: {},
    }),
  );
  assert.strictEqual(taken.kind, "accepted", `sitting ${child}`);
  const entered = yield* timed({ call: "enterTest" }, db.workload.enterTest.once({ facts: {}, params: sitting }));
  assert.strictEqual(entered.kind, "accepted", `entry ${child}`);
  const began = Option.getOrThrow(Arr.head(Arr.fromIterable(entered.reads.entered))).at;
  const values = yield* responseParamsOf({
    RESPONSE: { baseType: "string", cardinality: "single", values: [{ baseType: "string", value: KEY }] },
  });
  const answered = yield* timed(
    { call: "answerTestItem" },
    db.workload.answerTestItem.once({ facts: {}, params: { ...sitting, given: began, item: "small", ...values, next: [] } }),
  );
  record({ call: "answered", kind: answered.kind });
  assert.strictEqual(answered.kind, "accepted", `answer ${child}`);
});

describe.skipIf(Option.isNone(migrations))("PERF-GRADE", () => {
  layer(SuiteLayer, { excludeTestServices: true, timeout: "300 seconds" })("grade", (it) => {
    it.effect(
      "grades one attempt of each item",
      () =>
        Effect.gen(function* run() {
          yield* Effect.scoped(published);
          for (const [k, path] of paths.entries()) {
            yield* gradeOne(k, path);
          }
          if (answering) {
            yield* answerOne;
          }
        }).pipe(Effect.orDie),
      { timeout: Duration.toMillis(Duration.hours(6)) },
    );
  });
});
