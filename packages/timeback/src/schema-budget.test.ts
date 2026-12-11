/**
 * The size of the Timeback level as grizzle installs it, read off the committed `snapshot.json`
 * that `grizzle generate` wrote, every index a served read drafts included: the tables and indexes
 * of its own two PostgreSQL schemas (`timeback_stored` and `timeback`; pantry's `Qti` beneath it is
 * pantry's `schema-budget.test.ts`'s), held at the counts this pin produces, a ratchet that only
 * falls.
 *
 * At grizzle 79943d0c the level installs 21 base tables and 4 stored derived ones. Three of the
 * derived ones (`ChangeStep`, `VersionAdded`, `VersionAfter`) are stored only because laws read
 * them, which grizzle's F-UPKEEP step 1 makes live (DESIGN-T-REVIEW T3): when the pin carries it,
 * regenerate and lower each budget to what it produces. The indexes include the one `testItemsOf`
 * drafts on `ReferenceTarget(kind, package, path)` (DESIGN-T-REVIEW R3), the one `keysWithMetadata`
 * drafts on `MetadataString(kind, depth, path, valueDigest)`, and `CurrentChange`'s declared key
 * `(identifier, kind)`, which serves every probe of a key's latest change (R1).
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Schema } from "effect";
import snapshot from "#migrations/qti/snapshot.json" with { type: "json" };

/**
 * The part of a snapshot this test reads: each installed table of each PostgreSQL schema, with its
 * indexes by name.
 */
const InstalledTables = Schema.Struct({
  derived: Schema.Struct({
    tables: Schema.Record(
      Schema.String,
      Schema.Record(
        Schema.String,
        Schema.Struct({ indexes: Schema.Record(Schema.String, Schema.Unknown) }),
      ),
    ),
  }),
});

/**
 * The PostgreSQL schemas the Timeback level installs.
 */
const levelSchemas = ["timeback", "timeback_stored"] as const;

/**
 * The tables the level installs at grizzle 79943d0c: 23 base relations and 4 stored derived ones.
 */
const tableBudget = 27;

/**
 * The indexes the level installs at grizzle 79943d0c, primary keys included.
 */
const indexBudget = 89;

describe("timeback/schema-budget", () => {
  it("installs no more tables and indexes than this pin's budget", () => {
    const { tables } = Schema.decodeUnknownSync(InstalledTables)(snapshot).derived;
    const installed = levelSchemas.flatMap((schema) => Object.values(tables[schema] ?? {}));
    const indexes = installed.reduce((sum, table) => sum + Object.keys(table.indexes).length, 0);

    assert.isAtMost(installed.length, tableBudget, "tables of the Timeback level");
    assert.isAtMost(indexes, indexBudget, "indexes over those tables, primary keys included");
  });
});
