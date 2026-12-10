/**
 * The census of the committed migrations (plan-qti-pie Q6.02): the `_init` folder drafted from
 * nothing, then each folder a change of the live QTI database has added since, in the order grizzle
 * applies them (its repins and schema changes). Beside them stand the snapshot's two folders,
 * `served/` and `openapi/`: the author login's served workload (`#pantry/db/served.ts`), its file
 * the module grizzle writes beside it with its declaration, and its OpenAPI document, as `grizzle
 * generate` writes them. Its census, taken by `#pantry/test/census.ts`, meets fin.md §13's zero
 * targets except the validate files and constraint triggers. It counts the tables against the
 * schema, one per stored relation, and states no count of triggers, which are the schema's, not
 * targets. It lands with the migration it reads, so it is a
 * file of its own: the census's parser and its targets are `census.test.ts`'s, which need no
 * migration.
 */
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import * as gCompile from "@bjornpagen/grizzle/compile";
import { regex } from "arkregex";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { Effect, FileSystem } from "effect";
import { Qti } from "#pantry/qti/schema.ts";
import { censusOf, qtiMigrations } from "#pantry/test/census.ts";

/**
 * Count the functions of one kind an installation holds, as grizzle's installation map states them.
 *
 * @param map - The installation's map, `Qti`'s.
 * @param kind - The kind: `rosterConstant` for a roster's names constant, `rosterLive` for its
 *   live codes, `lawFunction` for a rule's function on a table.
 * @returns How many functions of that kind it holds.
 */
const functionsOf = (
  map: gCompile.InstallationMap,
  kind: gCompile.MappedFunction["kind"],
): number => map.functions.filter((held) => held.kind === kind).length;

/**
 * Count the schema's members of one kind.
 *
 * @param kind - `closed` for a roster, `relation` for a stored relation.
 * @returns How many members `Qti` holds of that kind.
 */
const membersOf = (kind: "closed" | "relation"): number =>
  Object.values(Qti.relations).filter((member) => member.kind === kind).length;

describe("the committed migration", () => {
  /**
   * Oracle: the specification as a checker, fin.md §13's zero targets (the ones
   * `census.test.ts` states as predicates), over the committed migration's census; the
   * schema's own rosters for the names and live-codes constants (one each per roster), counted
   * by grizzle's installation map of the schema, as are its law functions. The folder holds no data
   * step, so the zero target for inserts holds.
   * Bound: the committed migrations.
   */
  const committedCensus = Effect.gen(function* committedCensus() {
    const fs = yield* FileSystem.FileSystem;
    const entries = (yield* fs.readDirectory(qtiMigrations)).toSorted();
    const served = yield* fs.readDirectory(`${qtiMigrations}/served`);
    const openapi = yield* fs.readDirectory(`${qtiMigrations}/openapi`);
    const held = yield* censusOf(qtiMigrations);
    const map = gCompile.installationMapOf(Qti);

    const folders = entries.slice(0, -4);
    assert.isAbove(folders.length, 0, entries.join(", "));
    assert.match(folders[0] ?? "", regex("^\\d{14}_init$", "u"));
    for (const folder of folders) {
      assert.match(folder, regex("^\\d{14}_[a-z0-9]+(?:[_-][a-z0-9]+)*$", "u"), entries.join(", "));
    }
    assert.deepStrictEqual(entries.slice(-4), [
      "manifest.json",
      "openapi",
      "served",
      "snapshot.json",
    ]);
    assertThat(
      served,
      multisetOf([
        "author_app.json",
        "author_app.json.d.mts",
        "author_app.json.mjs",
        "author_app.ts",
        "uploader_app.json",
        "uploader_app.json.d.mts",
        "uploader_app.json.mjs",
        "uploader_app.ts",
      ]),
      "each login's served file and its module's three files (the module, its file's loader and the loader's declaration), the uploader's and the author's, the logins of their names an application imports whole",
    );
    assertThat(
      openapi,
      multisetOf(["author_app.json", "uploader_app.json"]),
      "each login's one OpenAPI document, the uploader's and the author's",
    );
    assert.deepStrictEqual(
      {
        enums: held.enums,
        inserts: held.seed.inserts,
        lawFunctions: functionsOf(map, "lawFunction"),
        laws: held.laws.total,
        policies: held.policies.total,
        repeatedDomains: held.domains.checked - held.domains.distinct,
        seedFolders: held.seed.folders,
        seededRelations: Object.keys(held.seed.rows).length,
      },
      {
        enums: 0,
        inserts: 0,
        lawFunctions: 0,
        laws: 0,
        policies: 0,
        repeatedDomains: 0,
        seedFolders: 0,
        seededRelations: 0,
      },
    );
    assert.strictEqual(
      map.tables.filter((table) => table.kind === "table").length,
      membersOf("relation"),
      "a table per stored relation, as grizzle's installation map states each relation's table",
    );
    assert.strictEqual(
      functionsOf(map, "rosterConstant"),
      membersOf("closed"),
      "a names constant per roster",
    );
    assert.strictEqual(
      functionsOf(map, "rosterLive"),
      membersOf("closed"),
      "a live-codes constant per roster",
    );
  }).pipe(Effect.provide(NodeServices.layer));

  it.effect(
    "are the _init folder drafted from nothing and the folders added since, its snapshot's two files and the author login's served file and OpenAPI document, and meet the zero targets but validate files and constraint triggers",
    () => committedCensus,
  );
});
