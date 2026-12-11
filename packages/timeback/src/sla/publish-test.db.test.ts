/**
 * The writer's worst publish, and the bulk loader's worst test, inside their `sla`s, run only when
 * `QTI_PIE_SLA=1`: `createTestPublished` of a test of {@link testItemRefsMax} item refs, each item
 * live, commits inside `timeback_writer_app`'s `sla`, and `loadTestPublished` of another such test
 * inside `timeback_loader_app`'s, each the deadline its served file states, which grizzle ends the
 * call at: a slower call fails with a deadline error and the case fails with it, so the verdict is
 * grizzle's deadline, no clock of the test's. The items are re-keyed from one admitted item
 * (`rekeyed` of `#timeback/sla/documents.ts`), checked against an admission of the same key first,
 * and loaded in batches of {@link fillBatch}. The call's server time is the SLA harness's to
 * measure (`#timeback/sla/measure.ts`).
 *
 * @module
 */
import { availableParallelism } from "node:os";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { Array as Arr, Duration, Effect, Result } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import writerLogin from "#migrations/qti/served/timeback_writer_app.ts";
import { timebackConnections } from "#timeback/installations.ts";
import { testItemRefsMax } from "#timeback/logins.ts";
import {
  createParamsOf,
  factsText,
  loadInputOf,
  loadTestInputOf,
  publishedOf,
  rekeyed,
  structureFactsOf,
  testQtiOf,
  timebackFactsOf,
} from "#timeback/sla/documents.ts";
import type { DocumentShape } from "#timeback/sla/documents.ts";

/**
 * Whether this run measures.
 */
const requested = process.env["QTI_PIE_SLA"] === "1";

/**
 * The items one fill call loads, the bulk loader's batch as the SLA harness sends it.
 *
 * @limitKind derived
 * @owner qti-pie (lane REPIN-5)
 * @unit items
 * @scope one `loadItemPublished` call of this case's fill
 * @derivation the SLA harness's `TIMEBACK_SLA_LOAD_BATCH` (`~/.cache/qti-pie/tbperf-sla.sh`)
 * @from the SLA harness's runs of 2026-12-10
 */
const fillBatch = 100;

/**
 * The most item refs a real test holds: TimeBack's largest, about 829 KB of XML. The contract
 * allows {@link testItemRefsMax}, about 13 times as many; both are held to the slas.
 *
 * @limitKind measured
 * @owner QTI-service's census of TimeBack's dump of 2026-12-11
 * @unit `qti-assessment-item-ref` elements
 * @scope one test document
 * @observed 5,208, then 5,084, 4,761 and 4,142
 * @evidence QTI-service's row census of dump-1211
 */
const censusTestItemRefs = 5208;

/**
 * A ref's item: one small item of 4,393 bytes, the SLA harness's `TIMEBACK_SLA_REF_ITEM_BYTES`, no
 * media and no stimulus.
 */
const refItem: DocumentShape = { bytes: 4393, kind: "item", media: 0, stimulusRefs: 0 };

/**
 * One call bound by a served login's own `sla`.
 *
 * @param login - The served login.
 * @param login.file - Its served file.
 * @param login.file.sla - The SLA it states.
 * @param login.file.sla.millis - Its milliseconds.
 * @returns The binding of one call.
 */
const bySla = (login: { readonly file: { readonly sla: { readonly millis: number } } }) =>
  gRuntime.Deadline.provide(
    Result.getOrThrow(gRuntime.Sla.parse(Duration.millis(login.file.sla.millis))),
  );

/**
 * Load a test of `refs` item refs through `loadTestPublished` under the loader's `sla`, then
 * publish another of the same refs through `createTestPublished` under the writer's, each item
 * live: a call the deadline ends fails the case.
 *
 * @param refs - The test's item refs.
 * @returns The case's Effect.
 */
const largestTest = (refs: number) =>
  Effect.gen(function* largestTestCase() {
    const { connection } = yield* fileConnections(`publish_test_sla_${String(refs)}`);
    const width = Math.min(availableParallelism(), timebackConnections.loader);
    const loader = gRuntime.DbLayer.make({
      ...connection,
      login: loaderLogin,
      pool: { instances: width, kind: "kept" },
    });
    const writer = gRuntime.DbLayer.make({
      ...connection,
      login: writerLogin,
      pool: { instances: 1, kind: "kept" },
    });
    const template = yield* publishedOf("sla-template", refItem);
    const check = yield* publishedOf("sla-check", refItem);
    assert.strictEqual(
      factsText(rekeyed(template, "sla-check")),
      factsText(check),
      "a re-keyed item's facts are its admission's",
    );
    const items = Array.from({ length: refs }, (_, k) => rekeyed(template, `sla-ref-${String(k)}`));
    const test = yield* publishedOf("sla-test", {
      itemRefs: items.map((item) => item.identifier),
      kind: "test",
    });

    yield* Effect.provide(
      Effect.gen(function* fill() {
        const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
        yield* bySla(loaderLogin)(
          db.workload.floorWrite.once({
            facts: {},
            params: { feedbackOrdinal: 0n, floor: 0n, ordinal: 0n },
          }),
        );
        yield* Effect.forEach(
          Arr.chunksOf(items, fillBatch),
          (batch) =>
            Effect.flatMap(
              bySla(loaderLogin)(db.workload.loadItemPublished.once(loadInputOf(batch))).pipe(
                Effect.mapError((error) => ({ call: "loadItemPublished (fill)", error })),
              ),
              (outcome) =>
                Effect.sync(() => assert.strictEqual(outcome._tag, "accepted", "a fill batch")),
            ),
          { concurrency: width, discard: true },
        );
      }),
      loader,
      { local: true },
    );

    const loadedTest = yield* publishedOf("sla-loaded-test", {
      itemRefs: items.map((item) => item.identifier),
      kind: "test",
    });
    const loaded = yield* Effect.provide(
      Effect.flatMap(gRuntime.Db.open(loaderLogin.roles.loader, {}), (db) =>
        bySla(loaderLogin)(db.workload.loadTestPublished.once(loadTestInputOf(loadedTest))).pipe(
          Effect.mapError((error) => ({ call: "loadTestPublished", error })),
        ),
      ),
      loader,
      { local: true },
    );
    assert.strictEqual(loaded._tag, "accepted", "the test is loaded inside the loader's sla");

    const outcome = yield* Effect.provide(
      Effect.flatMap(gRuntime.Db.open(writerLogin.roles.writer, {}), (db) =>
        bySla(writerLogin)(
          db.workload.createTestPublished.once({
            facts: {
              insert: {
                ...testQtiOf(test),
                ...timebackFactsOf([test]),
                ...structureFactsOf(test),
              },
            },
            params: createParamsOf(test),
          }),
        ).pipe(Effect.mapError((error) => ({ call: "createTestPublished", error }))),
      ),
      writer,
      { local: true },
    );
    assert.strictEqual(outcome._tag, "accepted", "the test is published inside the sla");
  }).pipe(Effect.scoped, Effect.provide(NodeServices.layer));

describe.skipIf(!requested)(
  "Timeback's largest test inside the loader's and the writer's sla",
  () => {
    it.live(
      `loads and publishes the census's largest test, ${String(censusTestItemRefs)} refs`,
      () => largestTest(censusTestItemRefs),
    );
    it.live(
      `loads and publishes the contract's largest test, ${String(testItemRefsMax)} refs`,
      () => largestTest(testItemRefsMax),
    );
  },
);
