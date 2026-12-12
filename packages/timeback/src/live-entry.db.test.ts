/**
 * The law "Entry live once" (`#timeback/schema.ts`, lane ENTRY-KEY) as the installation holds it:
 * the stored `LiveEntry` holds one row a live key `(identifier, kind)`. The relation is derived, so
 * no member of a login writes it; the file's migration identity, which owns its table, finds the
 * law's index by the comment grizzle states for a declared key (`key LiveEntry(identifier, kind)`),
 * reads that every loaded key holds one row, and inserts a second row of a loaded key, at another
 * `at` so the relation's own key `(identifier, kind, at)` admits it, which the law refuses: 23505
 * on that index. The insert is rolled back.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { assert, describe, it } from "@effect/vitest";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { fileConnections, migrationClientOf } from "@qti-pie/pantry/test/file-database.ts";
import { Effect } from "effect";
import { DatabaseError } from "pg";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import { loadInputOf, publishedOf, rekeyed } from "#timeback/sla/documents.ts";

/**
 * The live items the load states.
 */
const itemCount = 3;

describe("Entry live once", () => {
  it.live("holds one LiveEntry row a live key and refuses a second", () =>
    Effect.gen(function* entryLiveOnce() {
      const { connection, database } = yield* fileConnections("live_entry");
      const run = `e${randomBytes(4).toString("hex")}`;
      const loader = gRuntime.DbLayer.make({
        ...connection,
        login: loaderLogin,
        pool: { instances: 1, kind: "kept" },
      });
      const template = yield* publishedOf(`${run}-template`, {
        bytes: 0,
        kind: "item",
        media: 0,
        stimulusRefs: 0,
      });
      const identifiers = Array.from({ length: itemCount }, (_, k) => `${run}-${k}`);
      const input = loadInputOf(identifiers.map((identifier) => rekeyed(template, identifier)));

      yield* Effect.provide(
        Effect.gen(function* fill() {
          const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
          yield* db.workload.floorWrite.once({
            facts: {},
            params: { feedbackOrdinal: 0n, floor: 0n, ordinal: 0n },
          });
          const outcome = yield* db.workload.loadItemPublished.once(input);
          assert.strictEqual(outcome._tag, "accepted", "the items are loaded");
        }),
        loader,
        { local: true },
      );
      const { counts, keyIndex, refusal } = yield* Effect.acquireUseRelease(
        Effect.flatMap(migrationClientOf(database), (client) =>
          Effect.as(
            Effect.promise(() => client.connect()),
            client,
          ),
        ),
        (client) =>
          Effect.gen(function* lawHeld() {
            const indexes = yield* Effect.promise(() =>
              client.query<{ index: string; table: string; unique: boolean }>(
                "SELECT c.relname AS index, i.indrelid::regclass::text AS table, i.indisunique AS unique FROM pg_catalog.pg_index AS i JOIN pg_catalog.pg_class AS c ON c.oid = i.indexrelid JOIN pg_catalog.pg_description AS d ON d.objoid = i.indexrelid AND d.classoid = 'pg_catalog.pg_class'::regclass WHERE d.description = 'key LiveEntry(identifier, kind)'",
              ),
            );
            const [index, ...others] = indexes.rows;
            assert.isDefined(
              index,
              "the installation holds the index of LiveEntry's key (identifier, kind)",
            );
            assert.lengthOf(others, 0, "one index is LiveEntry's key (identifier, kind)");
            assert.isTrue(index.unique, "the index of the declared key is unique");
            const counted = yield* Effect.promise(() =>
              client.query<{ identifier: string; rows: string }>(
                `SELECT identifier, count(*)::text AS rows FROM ${index.table} WHERE starts_with(identifier, $1) GROUP BY identifier, kind`,
                [`${run}-`],
              ),
            );
            yield* Effect.promise(() => client.query("BEGIN"));
            const refused = yield* Effect.promise(() =>
              client
                .query(
                  `INSERT INTO ${index.table} SELECT r.* FROM ${index.table} AS e CROSS JOIN LATERAL jsonb_populate_record(e, jsonb_build_object('at', e.at + 1)) AS r WHERE e.identifier = $1`,
                  [identifiers[0]],
                )
                .then(
                  () => "accepted" as const,
                  (error: unknown) => error,
                ),
            );
            yield* Effect.promise(() => client.query("ROLLBACK"));

            return { counts: counted.rows, keyIndex: index.index, refusal: refused };
          }),
        (client) => Effect.promise(() => client.end()),
      );
      assertThat(
        counts.map((one) => `${one.identifier} ${one.rows}`),
        multisetOf(identifiers.map((identifier) => `${identifier} 1`)),
        "each loaded live key holds one LiveEntry row",
      );
      assert.instanceOf(
        refusal,
        DatabaseError,
        "a second LiveEntry row of a live key is refused by the server",
      );
      assert.strictEqual(refusal.code, "23505", "the refusal is a unique violation");
      assert.strictEqual(refusal.constraint, keyIndex, 'the index of "Entry live once" refuses it');
    }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
