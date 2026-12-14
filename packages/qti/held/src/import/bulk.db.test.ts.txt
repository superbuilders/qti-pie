/**
 * `loadRefreshing` (`#pantry/import/bulk.ts`) through pantry's own insert writes on a copy of the
 * run's database: the oracle is the database itself. A load run again over the same documents is an
 * exact no-op, every document `unchanged` and every table of `Qti` holding exactly the rows it
 * held; and a document the database refuses is recorded as its own refusal, named by the phase's
 * `PhaseRefused`, while every other document of its phase, of its batch among them, is stored and
 * the next phase never starts (QTI-service's refusal contract, 2026-12-11).
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { Effect, Layer, Option } from "effect";
import type { Client } from "pg";
import { describe } from "vitest";
import { FileDatabase } from "#pantry/db/connection.ts";
import { UploaderAppLayer } from "#pantry/db/layer.ts";
import { UploaderLogin } from "#pantry/db/served.ts";
import { contentBytesOf, loadRefreshing, PhaseRefused } from "#pantry/import/bulk.ts";
import type { CallLimits, LoadPhases } from "#pantry/import/bulk.ts";
import { importCallsOf } from "#pantry/import/package.ts";
import type { Imported } from "#pantry/import/package.ts";
import type { Loaded } from "#pantry/import/pool.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";
import { bounded } from "#pantry/test/deadline.ts";
import { migrationClientOf } from "#pantry/test/file-database.ts";
import { base, item, packageOf } from "#pantry/test/probe.ts";
import { fileDatabaseOf } from "#pantry/test/writing-files.ts";

/**
 * The base item under a label, its prompt the given text.
 *
 * @param label - Its label.
 * @param prompt - Its prompt.
 * @returns The document.
 */
const documentOf = (label: string, prompt: string): Loaded => ({
  entries: packageOf({ ...base, "item.xml": item.replace("Pick one.", prompt) }),
  label,
});

/**
 * Each outcome of a phase's results, in no order.
 *
 * @param phase - A phase's results, lane by lane, batch by batch.
 * @returns Its outcomes.
 */
const outcomesOf = (phase: readonly (readonly (readonly Imported[])[])[] | undefined) =>
  (phase ?? []).flat(2).map(({ outcome }) => outcome);

/**
 * Every row of every table of `Qti`, each table's rows as text in order, read as the owner: two
 * reads are equal exactly where no row was added, removed or changed between them.
 */
const qtiRows = Effect.gen(function* qtiRows() {
  const database = Option.getOrThrow(yield* FileDatabase);

  return yield* Effect.acquireUseRelease(
    migrationClientOf(database).pipe(
      Effect.tap((client) => Effect.promise(() => client.connect())),
    ),
    (client: Client) =>
      Effect.promise(async () => {
        const tables = await client.query<{ readonly name: string }>(
          "SELECT format('%I.%I', n.nspname, c.relname) AS name FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname = 'qti' AND c.relkind = 'r' ORDER BY 1",
        );
        const read = new Map<string, readonly string[]>();
        for (const { name } of tables.rows) {
          const rows = await client.query<{ readonly row: string }>(
            `SELECT t::text AS row FROM ${name} t ORDER BY 1`,
          );
          read.set(
            name,
            rows.rows.map(({ row }) => row),
          );
        }

        return read;
      }),
    (client) => Effect.promise(() => client.end()),
  );
});

/**
 * Limits no batch of this suite reaches: its bounds are not this suite's subject.
 */
const roomy: CallLimits = {
  bulkKeysPerDocument: 1,
  inputBytesOf: contentBytesOf,
  locks: { bulk: [], reserve: 0 },
  locksPerDocument: 1,
  rate: 1,
  sla: { millis: Number.MAX_SAFE_INTEGER },
  wireBytesPerMs: 1,
};

/**
 * A refresh that does nothing: the statistics are not this suite's subject.
 */
const noRefresh = Object.freeze({ early: () => Effect.void, end: () => Effect.void });

describe("import/bulk.db.test.ts, on a copy of the run's database", () => {
  layer(
    Layer.mergeAll(UploaderAppLayer, NodeServices.layer, memoryMediaStore).pipe(
      Layer.provideMerge(fileDatabaseOf("bulk")),
    ),
    { excludeTestServices: true },
  )("loadRefreshing through pantry's insert writes", (suite) => {
    suite.effect(
      "stores a load, finds the same load run again an exact no-op, and records a document the database refuses as its own refusal while storing the rest of its phase",
      () =>
        Effect.gen(function* load() {
          const db = yield* gRuntime.Db.open((yield* UploaderLogin).roles.uploader, {});
          const calls = importCallsOf<Loaded>(db.workload);
          const a = documentOf("k0000001", "Pick a.");
          const b = documentOf("k0000002", "Pick b.");
          const c = documentOf("k0000003", "Pick c.");
          const phases: LoadPhases = { items: [[[a, b]], [[c]]], stimuli: [], tests: [] };

          const first = yield* loadRefreshing(calls, phases, 1, noRefresh, roomy);
          assert.deepStrictEqual(outcomesOf(first[1]), ["accepted", "accepted", "accepted"]);
          const stored = yield* qtiRows;

          const again = yield* loadRefreshing(calls, phases, 1, noRefresh, roomy);
          assert.deepStrictEqual(outcomesOf(again[1]), ["unchanged", "unchanged", "unchanged"]);
          assert.deepStrictEqual(
            yield* qtiRows,
            stored,
            "a republished load changes no row of Qti",
          );

          const undeclared: Loaded = {
            entries: packageOf({
              ...base,
              "item.xml": item.replace(
                'response-identifier="RESPONSE"',
                'response-identifier="UNDECLARED"',
              ),
            }),
            label: "k0000004",
          };
          const sound = documentOf("k0000005", "Pick five.");
          const later = documentOf("k0000006", "Pick later.");
          const refused = yield* Effect.flip(
            loadRefreshing(
              calls,
              {
                items: [[[sound, undeclared, c]]],
                stimuli: [],
                tests: [[[later]]],
              },
              1,
              noRefresh,
              roomy,
            ),
          );
          assert.instanceOf(refused, PhaseRefused);
          assert.strictEqual(refused.phase, "items");
          assert.deepStrictEqual(
            refused.refused.map(({ cause, package: label }) => `${label} ${cause._tag}`),
            ["k0000004 PackagesRefused"],
          );

          const after = yield* loadRefreshing(
            calls,
            { items: [[[sound, c, a]]], stimuli: [], tests: [[[later]]] },
            1,
            noRefresh,
            roomy,
          );
          assert.deepStrictEqual(
            [outcomesOf(after[1]), outcomesOf(after[2])],
            [["unchanged", "unchanged", "unchanged"], ["accepted"]],
            "the refused phase stored its refused batch's other documents, and never ran the tests phase",
          );
        }).pipe(bounded),
    );
  });
});
