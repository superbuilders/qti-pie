/**
 * What one publish and one document read cost the database, against the bounds design T derives
 * (design.md §(b), §(e) step 1), each counted by PostgreSQL itself in a copy of the run's database:
 *
 * - **Relation locks a publish holds** (grizzle's DESIGN-T-REVIEW §4): every relation lock the
 *   publish's transaction holds, index locks included, unfiltered, read from `pg_locks` at its
 *   COMMIT by a deferred constraint trigger this file installs on every table of `Qti` (each row
 *   inserted queues one, and the last to fire sees every lock the statements took). The gate is
 *   that every one may take PostgreSQL's fast path, on a session's first call, whose planning
 *   execution locks every index of each written table, and on a warm one. PG19 holds
 *   `max_locks_per_transaction` fast-path slots a backend, in groups of 16 by relation; the count
 *   itself is held to this pin's ratchet, which INDEX-BYTES piece 1 and F-LOCKS lower.
 * - **Index searches a `documentTextOf` makes**: the index scans PostgreSQL counts on every index of
 *   `Qti`'s tables and their TOAST tables (`pg_stat_all_indexes.idx_scan`, which PG18 and later
 *   count per search), read once the read's session has ended and flushed its counts. The bound is
 *   the two key descents, `Document`'s and `Content`'s, and the TOAST index's one search for a text
 *   stored out of line: at most 3, and 2 for a text stored inline.
 *
 * The packages are written by hand: one QTI 3.0.1 choice item and its facts, read off its text by
 * this file (its oracle is the item as written, not the extractor), the second item's prompt a
 * deterministic run of letters long enough that PostgreSQL stores its text out of line.
 *
 * @module
 */
import type * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { awaitFact } from "@bjornpagen/testing/fact";
import { Array as Arr, Effect, Layer, Option } from "effect";
import type { Client } from "pg";
import { describe } from "vitest";
import { FileDatabase } from "#pantry/db/connection.ts";
import { AuthorAppLayer, UploaderAppLayer } from "#pantry/db/layer.ts";
import { AuthorLogin, UploaderLogin } from "#pantry/db/served.ts";
import { migrationClientOf } from "#pantry/test/file-database.ts";
import { fileDatabaseOf } from "#pantry/test/writing-files.ts";
import { bounded } from "#pantry/test/deadline.ts";
import { itemFacts, itemText, lettersOf } from "#pantry/qti/written-items.ts";
import { textDigestOf } from "#pantry/import/extract.ts";
import { nameHexOf } from "#pantry/qti/limits.ts";

/**
 * A hand-written package's name: any digest serves, the facts written by hand under it, so the
 * digest of its label.
 *
 * @param label - The package's label.
 * @returns Its name.
 */
const nameOf = (label: string) => textDigestOf(label);

/**
 * The relation locks a warm item publish holds at grizzle 79943d0c, measured 63, the ratchet:
 * grizzle's estimate is 40 to 60 once INDEX-BYTES piece 1 lands (DESIGN-T-REVIEW §4), and F-LOCKS
 * sends no statement for a relation the call states no row of.
 */
const warmLockBudget = 63;

/**
 * The relation locks a session's first item publish holds at grizzle 79943d0c, measured 96, the
 * ratchet: its planning execution locks every index of each table it writes until COMMIT.
 */
const firstLockBudget = 96;

/**
 * The fast-path slots a PG19 backend holds at the default `max_locks_per_transaction` (128): 8
 * groups of 16, a relation's group fixed by its OID. A server set lower spills a publish's locks
 * onto the shared lock manager, so a deployment sets at least the default; the shared test server
 * runs 1280, where `fastpath = false` cannot show a spill the default would make, so a first
 * publish's count is held under the default's slots too. Within them a group can still overflow
 * (grizzle's OID stride fills 4 of the 8 groups, DESIGN-T-REVIEW §4), which a server at the default
 * shows as `fastpath = false`.
 */
const defaultFastPathSlots = 128;

/**
 * The slots of one fast-path group: PostgreSQL's `FP_LOCK_SLOTS_PER_GROUP`.
 */
const fastPathGroupSlots = 16;

/**
 * The index searches one `documentTextOf` makes: `Document`'s key, `Content`'s key, and the TOAST
 * index's search for a text stored out of line (design.md §(e) step 1).
 */
const textSearchBound = 3;

/**
 * The index searches grizzle's call prologue makes beside a read's own at grizzle 79943d0c: two of
 * its sessions table's key (`__sessions`), the per-call guard grizzle's G6 makes one statement. A
 * ratchet over the bound, which counts the read's own searches alone.
 */
const prologueSearches = 2;

/**
 * Whether an index is grizzle's own, its call prologue's (its sessions table, in `__grizzle_qti`
 * since grizzle 195 keeps its internals in `__grizzle_<root>`), rather than a relation of `Qti`'s.
 *
 * @param index - The index, as `regclass` prints it.
 * @returns Whether it is the sessions table's.
 */
const prologueIndex = (index: string) => index.startsWith("__grizzle_qti.__sessions");

/**
 * Run `statement` as the owner of the file's database.
 *
 * @param statement - The SQL.
 * @param values - Its parameters.
 * @returns Its rows.
 */
const asOwner = <Row extends object>(statement: string, values: readonly unknown[]) =>
  Effect.gen(function* ownerQuery() {
    const database = Option.getOrThrow(yield* FileDatabase);

    return yield* Effect.acquireUseRelease(
      migrationClientOf(database).pipe(
        Effect.tap((client) => Effect.promise(() => client.connect())),
      ),
      (client: Client) =>
        Effect.map(
          Effect.promise(() => client.query<Row>(statement, [...values])),
          ({ rows }) => rows,
        ),
      (client) => Effect.promise(() => client.end()),
    );
  });

/**
 * The probe: a table of what each firing saw, a function that records the relation locks its
 * backend holds in the file's database (every one, its own table's aside), and a deferred
 * constraint trigger running it after each row inserted into any table of `Qti`.
 *
 * Whether a lock may take the fast path is read off the locks themselves, never off
 * `pg_locks.fastpath`. PostgreSQL's lock.c grants a relation lock in the fast path when three
 * things hold: its mode is weak (below ShareUpdateExclusiveLock, `EligibleForRelationFastPath`),
 * its group holds fewer than 16 of the backend's fast-path locks (`FAST_PATH_REL_GROUP(rel)` is
 * `rel * 49157` masked to the backend's groups, `pg_nextpower2_32(max_locks_per_transaction) / 16`
 * of them, `InitializeFastPathLocks`), and no backend anywhere on the server holds or awaits a
 * strong lock whose hash falls in the lock's one of 1,024 partitions
 * (`FastPathStrongRelationLocks`, shared by every database). The first two are facts of the
 * publish's program, which the probe counts: its strong locks, and its most crowded group at the
 * server's groups and at the default `max_locks_per_transaction`'s 8. The third is a fact of the
 * moment, what any other session of the shared server is doing (DDL in another lane's database
 * moves it), so `fastpath = false` can show a lock the program would hold in the fast path on a
 * quiet server, and the gate never reads it. Every table of `Qti` in the file's copy is also kept
 * from autovacuum, so no background analyze invalidates the publish's cached plans between its
 * first call and its warm one: the warm call is measured warm by construction, whatever else the
 * server runs, and a count of its locks is a fact of the program, never of the moment.
 */
const probeInstalled = asOwner(
  `
  DO $probe$
  DECLARE t regclass;
  BEGIN
    CREATE SCHEMA budget_probe;
    CREATE TABLE budget_probe.seen (
      held int NOT NULL, strong int NOT NULL, crowded int NOT NULL, crowded_at_default int NOT NULL
    );
    CREATE FUNCTION budget_probe.seen() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER
      SET search_path = pg_catalog AS $f$
      DECLARE
        groups bigint := greatest(least(
          (1::bigint << ceil(log(2, current_setting('max_locks_per_transaction')::numeric))::int) / 16,
          1024), 1);
      BEGIN
        INSERT INTO budget_probe.seen
          SELECT count(*),
            count(*) FILTER (WHERE l.mode NOT IN ('AccessShareLock', 'RowShareLock', 'RowExclusiveLock')),
            coalesce((SELECT max(n) FROM (SELECT count(*) AS n FROM unnest(array_agg(l.relation)) AS r(oid)
              GROUP BY (r.oid::bigint * 49157) & (groups - 1)) AS g), 0),
            coalesce((SELECT max(n) FROM (SELECT count(*) AS n FROM unnest(array_agg(l.relation)) AS r(oid)
              GROUP BY (r.oid::bigint * 49157) & 7) AS g), 0)
          FROM pg_locks AS l
          WHERE l.pid = pg_backend_pid() AND l.locktype = 'relation'
            AND l.relation <> 'budget_probe.seen'::regclass
            AND l.database = (SELECT d.oid FROM pg_database AS d WHERE d.datname = current_database());
        RETURN NULL;
      END $f$;
    FOR t IN SELECT c.oid::regclass FROM pg_class AS c
      WHERE c.relkind = 'r' AND c.relnamespace IN ('qti'::regnamespace, 'qti_traits'::regnamespace)
    LOOP
      EXECUTE format('CREATE CONSTRAINT TRIGGER budget_probe AFTER INSERT ON %s DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION budget_probe.seen()', t);
      EXECUTE format('ALTER TABLE %s SET (autovacuum_enabled = false, toast.autovacuum_enabled = false)', t);
    END LOOP;
  END $probe$`,
  [],
);

/**
 * The most relation locks one firing of the probe saw since the last read, the most of them in a
 * strong mode, and the most crowded fast-path group, at the server's groups and at the default's;
 * the probe's rows are emptied for the next publish.
 */
const probeRead = Effect.gen(function* probeReadOf() {
  const [seen] = yield* asOwner<{
    crowded: number | null;
    crowdedAtDefault: number | null;
    firings: string;
    held: number | null;
    strong: number | null;
  }>(
    `SELECT count(*) AS firings, max(held) AS held, max(strong) AS strong, max(crowded) AS crowded,
       max(crowded_at_default) AS "crowdedAtDefault" FROM budget_probe.seen`,
    [],
  );
  yield* asOwner("TRUNCATE budget_probe.seen", []);

  return {
    crowded: seen?.crowded ?? 0,
    crowdedAtDefault: seen?.crowdedAtDefault ?? 0,
    firings: Number(seen?.firings ?? 0),
    held: seen?.held ?? 0,
    strong: seen?.strong ?? 0,
  };
});

/**
 * Wait until no session of a login stands in the file's database, so each has flushed its
 * statistics as it ended: every session there but the owner's own.
 */
const sessionsEnded = awaitFact(
  asOwner<{ open: string }>(
    "SELECT count(*) AS open FROM pg_stat_activity WHERE datname = current_database() AND usename <> current_user",
    [],
  ).pipe(Effect.map(([row]) => (Number(row?.open ?? 0) === 0 ? Option.some(true) : Option.none()))),
);

/**
 * The index searches PostgreSQL has counted on every index of `Qti`'s tables and of their TOAST
 * tables, by index.
 */
const searchesNow = asOwner<{ index: string; searches: string }>(
  `
  SELECT s.indexrelid::regclass::text AS index, s.idx_scan AS searches
  FROM pg_stat_all_indexes AS s
  WHERE s.relid IN (
    SELECT c.oid FROM pg_class AS c WHERE c.relnamespace IN ('qti'::regnamespace, 'qti_traits'::regnamespace)
    UNION
    SELECT c.reltoastrelid FROM pg_class AS c WHERE c.relnamespace IN ('qti'::regnamespace, 'qti_traits'::regnamespace) AND c.reltoastrelid <> 0
  )`,
  [],
).pipe(Effect.map((rows) => new Map(rows.map(({ index, searches }) => [index, Number(searches)]))));

/**
 * The searches between two readings, by index, where any were made.
 *
 * @param before - The earlier reading.
 * @param after - The later one.
 * @returns Each index searched and how often.
 */
const searchesBetween = (before: ReadonlyMap<string, number>, after: ReadonlyMap<string, number>) =>
  Arr.filter(
    Arr.map([...after], ([index, count]) => [index, count - (before.get(index) ?? 0)] as const),
    ([, made]) => made > 0,
  );

/**
 * Read `pkg`'s `i.xml` by `documentTextOf` on a session of its own, and hold the index searches
 * PostgreSQL counted for the call, once its session has ended, to `bound` on `Qti`'s relations
 * and to `bound` and grizzle's prologue in all.
 *
 * @param pkg - The package.
 * @param text - The text it stores.
 * @param bound - The searches its read may make.
 */
const textReadWithin = (pkg: g.Sha256, text: string, bound: number) =>
  Effect.gen(function* textRead() {
    const before = yield* searchesNow;
    const [row] = yield* Effect.gen(function* readText() {
      const db = yield* gRuntime.Db.open((yield* AuthorLogin).roles.author, {});

      return yield* db.workload.documentTextOf.once({
        facts: {},
        params: { package: pkg, path: "i.xml" },
      });
    }).pipe(Effect.provide(AuthorAppLayer));
    yield* sessionsEnded;
    const made = searchesBetween(before, yield* searchesNow);
    const sum = (counts: typeof made) => counts.reduce((all, [, count]) => all + count, 0);

    assert.strictEqual(row?.text, text, `${nameHexOf(pkg)}'s text read back whole`);
    assert.isAtMost(
      sum(made.filter(([index]) => !prologueIndex(index))),
      bound,
      `${nameHexOf(pkg)}'s documentTextOf searched ${JSON.stringify(made)}`,
    );
    assert.isAtMost(
      sum(made),
      bound + prologueSearches,
      `${nameHexOf(pkg)}'s documentTextOf call searched ${JSON.stringify(made)}, grizzle's prologue included`,
    );
    yield* Effect.logInfo("documentTextOf searches", pkg, made);
  });

describe("qti/publish-budget.db.test.ts, on a copy of the run's database", () => {
  layer(NodeServices.layer.pipe(Layer.provideMerge(fileDatabaseOf("budget"))), {
    excludeTestServices: true,
  })("a publish's relation locks and a text read's index searches", (it) => {
    it.effect(
      "holds every relation lock of an item publish in the fast path, a session's first and a warm one, and reads a document's text in at most three index searches",
      () =>
        Effect.gen(function* budgets() {
          yield* probeInstalled;

          const inline = itemText("pbudget1", "Which letter is first?");
          const outOfLine = itemText("pbudget2", lettersOf(16_384));
          const published = yield* Effect.gen(function* publish() {
            const db = yield* gRuntime.Db.open((yield* UploaderLogin).roles.uploader, {});
            const first = yield* db.workload.insertItemWrite.once({
              facts: { insert: itemFacts(nameOf("pbudget1"), "pbudget1", inline) },
              params: {},
            });
            const firstLocks = yield* probeRead;
            const warm = yield* db.workload.insertItemWrite.once({
              facts: { insert: itemFacts(nameOf("pbudget2"), "pbudget2", outOfLine) },
              params: {},
            });
            const warmLocks = yield* probeRead;

            return { first, firstLocks, warm, warmLocks };
          }).pipe(Effect.provide(UploaderAppLayer));

          assert.isAbove(published.firstLocks.firings, 0, "the probe saw the first publish");
          assert.strictEqual(
            published.firstLocks.strong,
            0,
            `a session's first publish holds ${String(published.firstLocks.held)} relation locks, none in a mode the fast path refuses`,
          );
          assert.isAtMost(
            published.firstLocks.crowded,
            fastPathGroupSlots,
            `a session's first publish's locks fit each fast-path group of the server's max_locks_per_transaction`,
          );
          assert.isAtMost(published.firstLocks.held, firstLockBudget, "a first publish's locks");
          assert.isAtMost(
            published.firstLocks.held,
            defaultFastPathSlots,
            "a first publish's locks fit the fast-path slots of PG19's default max_locks_per_transaction",
          );
          assert.isAbove(published.warmLocks.firings, 0, "the probe saw the warm publish");
          assert.strictEqual(
            published.warmLocks.strong,
            0,
            `a warm publish holds ${String(published.warmLocks.held)} relation locks, none in a mode the fast path refuses`,
          );
          assert.isAtMost(
            published.warmLocks.crowded,
            fastPathGroupSlots,
            `a warm publish's locks fit each fast-path group of the server's max_locks_per_transaction`,
          );
          assert.isAtMost(published.warmLocks.held, warmLockBudget, "a warm publish's locks");
          yield* Effect.logInfo("publish locks", published.firstLocks, published.warmLocks);

          yield* sessionsEnded;
          yield* textReadWithin(nameOf("pbudget1"), inline, textSearchBound - 1);
          yield* textReadWithin(nameOf("pbudget2"), outOfLine, textSearchBound);
        }).pipe(bounded),
    );
  });
});
