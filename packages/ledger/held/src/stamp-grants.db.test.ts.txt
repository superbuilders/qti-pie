/**
 * A login of the result composition's installation can execute a stamp function only where it may
 * insert into a relation the stamp's unit clocks, and no head function, as the server itself
 * decides it. grizzle stamps an instant, a unit's clock and a place by functions of its library
 * (`__stamp_*`, `__head_*`), which read the server's clock and the caller's own unit. Since grizzle
 * `be82bc08` a stamp is granted to the roles that insert into its clocked relations, by design
 * (grizzle NC-HEAD-GRANT, ruled 2026-12-11): a direct call sets no instant and writes no row, it
 * inserts only unstamped heads, which read as no head, and takes a row lock, which any login can
 * already take by an advisory lock; and since grizzle 3916d0aa it returns the keys it stamped and
 * their instants alone, never a head's `__stamper`, so no login learns whether another key was
 * stamped. The oracle is PostgreSQL's privilege system over the installed run database. A stamp's
 * unit is the head table its body inserts into; a relation the unit clocks is one whose
 * `__clocked` trigger runs a function that inserts into that head table. For every login role
 * of the installation and PUBLIC, every stamp or head function and every SECURITY DEFINER function
 * whose body names one, the case asks `has_function_privilege`, `has_table_privilege` for INSERT on
 * the unit's clocked relations, and a membership in the function's owner (by which `SET ROLE` would
 * reach it). The installation holds stamps (the learner unit's clock, a CAT moment's instant), each
 * clocking a relation, and the case states that it read them, so it never passes over none.
 *
 * @module
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { migrationClientOf } from "@qti-pie/pantry/test/file-database.ts";
import { ConfigProvider, Effect } from "effect";
import { resultDatabaseOf, resultSettingsOf } from "#ledger/test/result-database.ts";
import { runDatabase } from "#ledger/test/result-suite.ts";

/**
 * The installation's stamp and head functions, and the definers that name one, each beside every
 * login role of the installation and PUBLIC that may execute it: by privilege, or by membership in
 * its owner. `$1` is the installation's role prefix.
 */
const executors = `
WITH stamp AS (
  SELECT p.oid, substring(pg_catalog.pg_get_functiondef(p.oid) FROM 'INSERT INTO ("[a-z_0-9]+"\\."[a-z_0-9]+") AS ') AS head
  FROM pg_catalog.pg_proc p
  WHERE p.proname ~ '^__stamp_'
), clocked AS (
  SELECT s.oid AS stamp, tg.tgrelid AS relation
  FROM stamp s
  JOIN pg_catalog.pg_trigger tg ON tg.tgname = '__clocked'
  WHERE strpos(pg_catalog.pg_get_functiondef(tg.tgfoid), 'INSERT INTO ' || s.head || ' ') > 0
), guarded AS (
  SELECT p.oid, p.proowner, format('%I.%I', n.nspname, p.proname) AS fn
  FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
  WHERE p.proname ~ '^__(stamp|head)_'
     OR (p.prosecdef AND p.prokind = 'f' AND pg_catalog.pg_get_functiondef(p.oid) ~ '__(stamp|head)_')
), logins AS (
  SELECT oid, rolname FROM pg_catalog.pg_roles
  WHERE rolcanlogin AND NOT rolsuper AND starts_with(rolname, $1)
)
SELECT l.rolname AS role, g.fn FROM logins l CROSS JOIN guarded g
WHERE (pg_catalog.has_function_privilege(l.oid, g.oid, 'EXECUTE')
       AND NOT EXISTS (
         SELECT FROM clocked c
         WHERE c.stamp = g.oid AND pg_catalog.has_table_privilege(l.oid, c.relation, 'INSERT')))
   OR pg_catalog.pg_has_role(l.oid, g.proowner, 'MEMBER')
UNION ALL
SELECT 'PUBLIC', g.fn FROM guarded g
WHERE pg_catalog.has_function_privilege('public', g.oid, 'EXECUTE')
ORDER BY 1, 2`;

/**
 * The installation's stamp functions, by name, each with how many relations its unit clocks.
 */
const stamps = `
SELECT format('%I.%I', n.nspname, p.proname) AS fn,
  (SELECT count(*) FROM pg_catalog.pg_trigger tg
   WHERE tg.tgname = '__clocked'
     AND strpos(pg_catalog.pg_get_functiondef(tg.tgfoid),
                'INSERT INTO ' || substring(pg_catalog.pg_get_functiondef(p.oid)
                  FROM 'INSERT INTO ("[a-z_0-9]+"\\."[a-z_0-9]+") AS ') || ' ') > 0)::int AS clocked
FROM pg_catalog.pg_proc p
JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
WHERE p.proname ~ '^__stamp_'
ORDER BY 1`;

/**
 * The stamp functions whose result names a head's `__stamper` or is a table's rows.
 */
const stamperReturns = `
SELECT format('%I.%I', n.nspname, p.proname) AS fn
FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
WHERE p.proname ~ '^__stamp_'
  AND (pg_catalog.pg_get_function_result(p.oid) ~ '__stamper'
       OR pg_catalog.pg_get_function_result(p.oid) ~ '^SETOF ')
ORDER BY 1`;

/**
 * `query` on the run's result database as the run's migration identity, which owns every schema.
 *
 * @param query - The statement.
 * @param params - Its parameters.
 * @returns Its rows.
 */
const asOwner = <Row extends Record<string, unknown>>(query: string, params: readonly unknown[]) =>
  Effect.acquireUseRelease(
    migrationClientOf(resultDatabaseOf(runDatabase)).pipe(
      Effect.provide([
        ConfigProvider.layer(
          ConfigProvider.fromUnknown(resultSettingsOf(process.env, runDatabase)),
        ),
        NodeServices.layer,
      ]),
      Effect.tap((client) => Effect.promise(() => client.connect())),
    ),
    (client) => Effect.promise(() => client.query<Row>(query, [...params])),
    (client) => Effect.promise(() => client.end()),
  ).pipe(Effect.map(({ rows }) => rows));

describe("the result composition's installation", () => {
  it.effect(
    "lets a login execute a stamp only where it inserts into a relation the stamp's unit clocks, and no head function",
    () =>
      Effect.gen(function* stampsHeldToInserters() {
        const prefix = `${resultDatabaseOf(runDatabase)}__`;
        const held = yield* asOwner<{ clocked: number; fn: string }>(stamps, []);

        assert.isNotEmpty(
          held,
          "the installation holds its stamp functions, so the case reads some",
        );
        assert.deepStrictEqual(
          (yield* asOwner<{ fn: string }>(stamperReturns, [])).map(({ fn }) => fn),
          [],
          "a stamp returns its stamped keys and instants alone, never a head's row or its __stamper (grizzle 3916d0aa)",
        );
        assert.deepStrictEqual(
          held.filter(({ clocked }) => clocked === 0).map(({ fn }) => fn),
          [],
          "each stamp's unit clocks a relation, by a __clocked trigger that inserts into its head table",
        );
        assert.deepStrictEqual(
          (yield* asOwner<{ fn: string; role: string }>(executors, [prefix])).map(
            ({ fn, role }) => `${role}: ${fn}`,
          ),
          [],
          "a login may execute a stamp only where it inserts into a relation the stamp's unit clocks, and no head function (grizzle NC-HEAD-GRANT)",
        );
      }),
  );
});
