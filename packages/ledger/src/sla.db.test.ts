/**
 * The SLA driver of ledger's result logins (`#ledger/test/result-installations.ts`), run only when
 * `QTI_PIE_SLA=1`: each login's worst call, timed by the client and, beside it, by pantry's
 * `scripts/login-spans.ts`, which reads every transaction's server span (`xact_start` to its idle
 * after COMMIT) off `pg_stat_activity`:
 *
 * - **publisher_app**: `publish` of the largest package, a test of `QTI_PIE_SLA_REFS` members
 *   (default 5,208, the most item refs a real test holds: TimeBack's
 *   `test-apwh-1756695674-ge013bc31a72a460eff15219e0c0c699a`) and its 5,208 items, each publish on
 *   a session of its own, so each is a cold first call.
 * - **result_suite** (`result_runner`): a sitting of that test, one simultaneous part, each member
 *   presented (graded) and saved, then the end, which submits and grades every member in its one
 *   write: the worst submit a sitting makes, since a simultaneous part submits only at its end; the
 *   first sitting's end on a fresh session, cold.
 * - **seated** (`seat_runner`): `seatOf`, and the seated `suspendTest` of that size of sitting, many
 *   times each on one session after a cold first call, each call's client time an upper bound of
 *   its server time.
 *
 * It writes every call's client time to `QTI_PIE_SLA_OUT`.
 *
 * @module
 */
import type * as g from "@bjornpagen/grizzle";
import { writeFileSync } from "node:fs";
import * as gCompile from "@bjornpagen/grizzle/compile";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { describe, layer } from "@effect/vitest";
import { readPackageInMemory } from "@qti-pie/pantry/test/admission.ts";
import { PackageLocation } from "@qti-pie/pantry/package/read.ts";
import { packageNameOf } from "@qti-pie/pantry/import/extract.ts";
import { migrationClientOf } from "@qti-pie/pantry/test/file-database.ts";
import { textValue } from "@qti-pie/processing/value.ts";
import { Array as Arr, Duration, Effect, FileSystem, Layer, Option, Schema } from "effect";
import { toDecisionSeed, toSittingKey } from "#ledger/keys.ts";
import { toBrowserReading } from "#ledger/sittings.ts";
import { gradedCalls, saveAnchorOf } from "#ledger/test/graded-calls.ts";
import { resultMigrations } from "#ledger/test/result-database.ts";
import { SeatedLogin } from "#ledger/test/result-level.ts";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { workerPool, publishedOf, SuiteLogin, suiteLayerOf } from "#ledger/test/result-suite.ts";
import { rowsOf as cellRowsOf } from "#ledger/value-cells.ts";

/**
 * Whether this run measures.
 */
const requested = process.env["QTI_PIE_SLA"] === "1";

/**
 * The members of the measured test, a run's own input.
 */
const members = Number(process.env["QTI_PIE_SLA_REFS"] ?? "5208");

/**
 * The sittings each driven whole, a run's own input.
 */
const sittings = Number(process.env["QTI_PIE_SLA_RUNS"] ?? "2");

/**
 * The seated calls of each kind after the first, a run's own input.
 */
const seatedCalls = Number(process.env["QTI_PIE_SLA_SEATED"] ?? "200");

/**
 * QTI 3.0.1's assessment namespace.
 */
const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * A text entry scored by its correct response, a member of the measured test.
 *
 * @param identifier - The item's identifier.
 * @returns Its text.
 */
const itemXml = (identifier: string) =>
  `<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item xmlns="${asi}" identifier="${identifier}" title="${identifier}" adaptive="false" time-dependent="false" xml:lang="en"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"><qti-correct-response><qti-value>yes</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body><p><qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/></qti-assessment-item>`;

/**
 * The measured test: one nonlinear, simultaneous part of one section of every member.
 */
const testXml = `<?xml version="1.0" encoding="UTF-8"?><qti-assessment-test xmlns="${asi}" identifier="sla" title="sla"><qti-test-part identifier="P" navigation-mode="nonlinear" submission-mode="simultaneous"><qti-assessment-section identifier="S" title="sla" visible="true">${Array.from(
  { length: members },
  (_, k) => `<qti-assessment-item-ref identifier="r${String(k)}" href="items/i${String(k)}.xml"/>`,
).join("")}</qti-assessment-section></qti-test-part></qti-assessment-test>`;

/**
 * The package's manifest: the test and every item.
 *
 * @param name - The package's label, its manifest's identifier, which makes each package's content,
 *   and so its name, its own.
 * @returns Its text.
 */
const manifestOf = (name: string) =>
  `<?xml version="1.0" encoding="UTF-8"?><manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${name}"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="test" type="imsqti_test_xmlv3p0" href="test.xml"><file href="test.xml"/>${Array.from(
    { length: members },
    (_, k) => `<dependency identifierref="i${String(k)}"/>`,
  ).join("")}</resource>${Array.from(
    { length: members },
    (_, k) =>
      `<resource identifier="i${String(k)}" type="imsqti_item_xmlv3p0" href="items/i${String(k)}.xml"><file href="items/i${String(k)}.xml"/></resource>`,
  ).join("")}</resources></manifest>`;

/**
 * Read the measured package, as the import reads it, named by its content.
 *
 * @param name - The package's label (its manifest's identifier and its folder's prefix).
 * @returns The package.
 */
const packageOf = (name: string) =>
  Effect.scoped(
    Effect.gen(function* read() {
      const fs = yield* FileSystem.FileSystem;
      const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${name}-` });
      yield* fs.makeDirectory(`${dir}/items`, { recursive: true });
      yield* fs.writeFileString(`${dir}/imsmanifest.xml`, manifestOf(name));
      yield* fs.writeFileString(`${dir}/test.xml`, testXml);
      for (let k = 0; k < members; k += 1) {
        yield* fs.writeFileString(`${dir}/items/i${String(k)}.xml`, itemXml(`i${String(k)}`));
      }

      return yield* readPackageInMemory(PackageLocation.Directory({ path: dir }));
    }),
  );

/**
 * Time an effect by the client's clock.
 *
 * @param effect - The call.
 * @returns Its value and its time in milliseconds.
 */
const timed = <A, E, R>(effect: Effect.Effect<A, E, R>) =>
  Effect.map(Effect.timed(effect), ([elapsed, value]) => ({
    ms: Duration.toMillis(elapsed),
    value,
  }));

/**
 * The count, median and greatest of some times.
 *
 * @param times - The times, in milliseconds.
 * @returns Their statistics.
 */
const statsOf = (times: readonly number[]) => {
  const sorted = times.toSorted((a, b) => a - b);

  return {
    calls: sorted.length,
    max: sorted.at(-1),
    median: sorted[Math.floor(sorted.length / 2)],
  };
};

describe.skipIf(!requested)("ledger's result logins at their worst calls", () => {
  layer(suiteLayerOf("sla"), { excludeTestServices: true })("the SLA driver", (it) => {
    it.effect("publishes, sits, ends and seats at the largest real test's size", () =>
      Effect.gen(function* drive() {
        const report: Record<string, unknown> = { members, sittings };
        const out = process.env["QTI_PIE_SLA_OUT"] ?? "work/sla-ledger.json";
        const save = () =>
          writeFileSync(
            out,
            JSON.stringify(report, (_, v: unknown) => (typeof v === "bigint" ? String(v) : v), 1),
          );

        const publishes = yield* Effect.forEach(
          Array.from({ length: sittings }, (_, k) => k),
          (k) =>
            Effect.flatMap(packageOf(`sla-${String(k)}`), (pkg) =>
              Effect.map(timed(publishedOf(pkg, [])), (one) => ({
                ...one,
                name: packageNameOf(pkg),
              })),
            ),
        );
        report["publish"] = {
          cold: true,
          ms: publishes.map((one) => one.ms),
          outcomes: publishes.map((one) => one.value._tag),
        };
        save();

        const { connection, suite } = yield* SuiteLogin;
        const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
        const calls = yield* gradedCalls;
        const freshRunner = gRuntime.DbLayer.make({
          ...connection,
          login: suite,
          pool: workerPool,
        }).pipe(Layer.provide(gRuntime.LiveSource.layer({ ...connection, login: suite })));
        const response = yield* cellRowsOf(new Map([["RESPONSE", textValue("string", "yes")]]));

        const nameOf = (k: number) =>
          Option.getOrThrowWith(
            Option.fromUndefinedOr(publishes[k]),
            () => new Error(`sla-${String(k)}: not published`),
          ).name;
        const sit = (child: string, pkg: g.Sha256) =>
          Effect.gen(function* sitting() {
            const key = { child, stage: toSittingKey(1n) };
            const take = yield* timed(
              db.workload.takeSitting.once({
                facts: {},
                params: {
                  ...key,
                  package: pkg,
                  path: "test.xml",
                  seed: toDecisionSeed("7d3c2a4e-58b1-4f6a-9c0d-2b8e5f1a6c34"),
                },
              }),
            );
            const start = yield* timed(
              db.workload.startTest.once({ facts: {}, params: { ...key, item: "r0" } }),
            );
            const presents: number[] = [];
            const saves: number[] = [];
            for (let k = 0; k < members; k += 1) {
              const item = `r${String(k)}`;
              if (k > 0) {
                presents.push((yield* timed(calls.present({ ...key, item }))).ms);
              }
              saves.push(
                (yield* timed(
                  Effect.flatMap(
                    saveAnchorOf(
                      db.workload.answerInputs.once({ facts: {}, params: { ...key, item } }),
                    ),
                    (anchor) =>
                      db.workload.saveTestItem.once({
                        facts: {},
                        params: {
                          ...key,
                          given: toBrowserReading(0n),
                          item,
                          ...response,
                          ...anchor,
                        },
                      }),
                  ),
                )).ms,
              );
            }

            return {
              key,
              presents: statsOf(presents),
              saves: statsOf(saves),
              startMs: start.ms,
              startOutcome: start.value._tag,
              takeMs: take.ms,
              takeOutcome: take.value._tag,
            };
          });

        const ends = [];
        for (let k = 0; k < sittings; k += 1) {
          const sat = yield* sit(`user_sla${String(k)}`, nameOf(k));
          const endCall = Effect.flatMap(gradedCalls, (fresh) =>
            fresh.endPart({ ...sat.key, by: "candidate", part: "P" }),
          );
          const end = yield* timed(
            k === 0 ? Effect.provide(endCall, freshRunner, { local: true }) : endCall,
          );
          ends.push({ ...sat, cold: k === 0, endMs: end.ms, endOutcome: end.value._tag });
          report["sittings"] = ends;
          save();
        }

        const seated = yield* sit("user_slaseat", nameOf(0));
        const migration = yield* migrationClientOf(connection.database);
        yield* Effect.promise(() => migration.connect());
        const seatTable = yield* Effect.promise(() =>
          migration.query<{ schema: string; table: string }>(
            `SELECT table_schema AS schema, table_name AS table FROM information_schema.columns
              WHERE column_name = 'seat' AND table_schema NOT LIKE 'pg_%' LIMIT 1`,
          ),
        );
        const where = seatTable.rows[0];
        yield* Effect.promise(() =>
          migration.query(
            `INSERT INTO "${where?.schema ?? ""}"."${where?.table ?? ""}" (child, seat) VALUES ($1, $2)`,
            ["user_slaseat", "seat_sla"],
          ),
        );
        yield* Effect.promise(() => migration.end());
        const fs = yield* FileSystem.FileSystem;
        const snapshot = yield* Schema.decodeEffect(Schema.fromJsonString(Schema.Unknown))(
          yield* fs.readFileString(`${resultMigrations}/qti/snapshot.json`),
        );
        const seatedLogin = yield* gCompile.compileServed(
          SeatedLogin,
          snapshot,
          SeatedLogin.workload,
        );
        const seatedTimes = yield* Effect.provide(
          Effect.gen(function* seatedCallsOf() {
            const seatDb = yield* gRuntime.Db.open(seatedLogin.roles.seat_runner, {});
            const seatKey = { seat: "seat_sla", stage: seated.key.stage };
            const firstSuspend = yield* timed(
              seatDb.workload.suspendTest.once({ facts: {}, params: seatKey }),
            );
            const reads: number[] = [];
            const suspends: number[] = [];
            for (let k = 0; k < seatedCalls; k += 1) {
              reads.push(
                (yield* timed(
                  seatDb.workload.seatOf.once({ facts: {}, params: { seat: "seat_sla" } }),
                )).ms,
              );
              yield* db.workload.resumeLastTest.once({ facts: {}, params: seated.key });
              suspends.push(
                (yield* timed(seatDb.workload.suspendTest.once({ facts: {}, params: seatKey }))).ms,
              );
            }

            return {
              coldSuspendMs: firstSuspend.ms,
              coldSuspendOutcome: firstSuspend.value._tag,
              seatOf: statsOf(reads),
              suspend: statsOf(suspends),
            };
          }),
          gRuntime.DbLayer.make({ ...connection, login: seatedLogin, pool: workerPool }).pipe(
            Layer.provide(gRuntime.LiveSource.layer({ ...connection, login: seatedLogin })),
          ),
          { local: true },
        );
        report["seated"] = { sitting: seated, ...seatedTimes };
        save();
        yield* Effect.log(Arr.of(out));
      }).pipe(bounded),
    );
  });
});
