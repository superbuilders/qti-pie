/**
 * The size of `Qti` as grizzle installs it, read off the committed `snapshot.json` that `grizzle
 * generate` wrote (grizzle's DESIGN-T-REVIEW C-12: counts come from the snapshot, every index a
 * served read drafts included): its tables and their indexes, held at the counts this pin
 * produces, a ratchet that only falls.
 *
 * The bound first principles give is design T's (design.md §(b)): 50 base relations, one primary
 * key each, and the 8 declared keys the facts name, so 58 indexes. At grizzle 79943d0c the schema
 * stands above it by what grizzle owns: a UNIQUE on the target of every superkey containment and a
 * reverse index on the source of every containment into a closed target, which INDEX-BYTES piece 1
 * removes (containments into closed targets become lockless key probes), and three stored derived
 * tables the item-trait laws read (`ItemTrait`, `ItemRefTraitItem` and one canonical import), with
 * their indexes, which grizzle stores while a law reads them (finding G1) and F-UPKEEP step 1 makes
 * live. When PIN5's final pin carries those changes, regenerate and lower each budget to what it
 * produces.
 *
 * Marginal bytes per TimeBack item of the five widest fact tables, measured by T-ADMIT on 1,287
 * items (heap and every index, `work/bytes/result.tsv`), and the value expected once INDEX-BYTES
 * piece 1 drops the superkey UNIQUEs and reverse indexes, estimated by each dropped index's leaf
 * tuples at the rows an item holds:
 *
 * | Table                             | Now   | After piece 1 | Dropped                                                                                                                    |
 * | --------------------------------- | ----- | ------------- | -------------------------------------------------------------------------------------------------------------------------- |
 * | `declaration_name` (3 rows)       | 1,147 | about 680     | three superkey UNIQUEs                                                                                                     |
 * | `choice` (about 4 rows)           | 756   | about 400     | the reverse index on `interaction`, and its key on `start`, gone already: a choice is keyed by its response and identifier |
 * | `typed_declaration_name` (3 rows) | 494   | 494           | none: its `baseType` index is `ItemTrait`'s upkeep (G1)                                                                    |
 * | `document`                        | 365   | about 220     | the reverse index on `digest`, two superkey UNIQUEs                                                                        |
 * | `interaction`                     | 348   | about 240     | two superkey UNIQUEs; its `kind` index is `ItemTrait`'s (G1)                                                               |
 *
 * No declared key repeats the primary key's prefix: each leads `(package, path)` with a name
 * (`identifier`, `responseIdentifier`), which an interaction's response, a reference and Timeback's
 * choice renames read by.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Schema } from "effect";
import snapshot from "#migrations/qti/snapshot.json" with { type: "json" };

/**
 * The part of a snapshot this test reads: each installed table of each PostgreSQL schema, with its
 * indexes by name and the relation it stores.
 */
const InstalledTables = Schema.Struct({
  derived: Schema.Struct({
    tables: Schema.Record(
      Schema.String,
      Schema.Record(
        Schema.String,
        Schema.Struct({
          indexes: Schema.Record(Schema.String, Schema.Unknown),
          relation: Schema.String,
        }),
      ),
    ),
  }),
});

/**
 * The tables `Qti` installs at grizzle 79943d0c: 50 base relations and 3 stored derived ones.
 */
const tableBudget = 53;

/**
 * The indexes `Qti` installs at grizzle 79943d0c, primary keys included: the bound's 58 and the
 * classes the module's doc names.
 */
const indexBudget = 101;

describe("qti/schema-budget", () => {
  it("installs no more tables and indexes than this pin's budget", () => {
    const { tables } = Schema.decodeUnknownSync(InstalledTables)(snapshot).derived;
    const installed = Object.values(tables).flatMap((schema) => Object.values(schema));
    const indexes = installed.reduce((sum, table) => sum + Object.keys(table.indexes).length, 0);

    assert.isAtMost(installed.length, tableBudget, "tables of every level of Qti");
    assert.isAtMost(indexes, indexBudget, "indexes over those tables, primary keys included");
  });
});
