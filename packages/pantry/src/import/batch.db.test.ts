/**
 * A batch of packages in one call (`importPackages` of `#pantry/import/package.ts`), in the run's
 * database, with PostgreSQL as the judge: one transaction that founds every package of the batch,
 * each judged and sealed as alone.
 *
 * The oracle is the import of each package alone, the one-package call every other suite holds to
 * the specification: a batch stores exactly the rows its packages' single imports store, compared
 * table by table and row by row as PostgreSQL holds them, the single imports in a second database
 * of the run's under the same names. The packages are one-document items, each a processing fixture
 * of pantry's own (`fixtures/processing/valid/`), and a test that names two of them by the scheme
 * `qti-package:` (spec reading `package-item-ref`), one a template-processing item, so the test's
 * resolution in the batch derives an item ref's target and its item's trait from rows the same call
 * writes, where the single import reads them from a package published before it. A batch with one
 * package the database refuses is refused whole, naming that package and its rule, and stores none
 * of the others; and a batch imported again is `unchanged` for each package it stored, `accepted`
 * for each it did not.
 */
import { randomBytes } from "node:crypto";
import path from "node:path";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { regex } from "arkregex";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Array as Arr, Effect, FileSystem, Layer, Option } from "effect";
import { describe } from "vitest";
import { installationConnection } from "#pantry/db/connection.ts";
import { AuthorAppLayer, UploaderAppLayer } from "#pantry/db/layer.ts";
import { UploaderLogin } from "#pantry/db/served.ts";
import { importPackages } from "#pantry/import/package.ts";
import { importRowsOf } from "#pantry/import/program.ts";
import { readPackage } from "#pantry/import/read.ts";
import { writeAdmissionPackage } from "#pantry/package/admission.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";
import { PackageLocation } from "#pantry/package/read.ts";
import { StoredName } from "#pantry/qti/limits.ts";
import { packageStored } from "#pantry/test/apply-edited.ts";
import { scopedPackage } from "#pantry/test/gen/every-relation.ts";
import { migrationClientOf } from "#pantry/test/file-database.ts";
import { asi, manifestOf } from "#pantry/test/probe.ts";
import { fileDatabaseOf } from "#pantry/test/writing-files.ts";

/**
 * The fixtures the batch's items are, each a one-document package: the processing fixtures that are
 * items, none naming a file of its package, `template.xml` among them, whose template processing is
 * a trait a test's item ref states (`ItemRefTrait`).
 */
const fixtures = path.join(import.meta.dirname, "..", "test", "fixtures", "processing", "valid");

/**
 * The fixture files, in the batch's order.
 */
const itemFiles = ["response-mapped.xml", "template.xml"] as const;

/**
 * The items of the batch the test names: the first, and `template.xml`.
 */
const namedItems = [0, 1] as const;

/**
 * A package's entries from their texts, by path.
 *
 * @param texts - Each entry's text, by its path.
 * @returns The entries.
 */
const entriesOf = (texts: Readonly<Record<string, string>>): ReadonlyMap<string, Uint8Array> =>
  new Map(Object.entries(texts).map(([at, text]) => [at, new TextEncoder().encode(text)] as const));

/**
 * The identifier of an item, its root's `identifier` as written.
 *
 * @param xml - The item's text.
 * @returns Its identifier.
 */
const identifierOf = (xml: string): string =>
  regex('<qti-assessment-item\\b[^>]*\\sidentifier="(?<identifier>[^"]+)"', "u").exec(xml)?.groups
    .identifier ?? assert.fail("a processing fixture is an item with an identifier");

/**
 * A one-item package of a fixture, written as an admission package is (`writeAdmissionPackage`):
 * the item at `items/item.xml`, and every file it names copied from the fixtures' folder where that
 * holds it and a placeholder of its kind where it does not, in a folder of the scope's own.
 *
 * @param xml - The item's text.
 * @returns The package's folder.
 */
const itemPackageOf = Effect.fn("test.itemPackageOf")(function* itemPackageOf(xml: string) {
  const fs = yield* FileSystem.FileSystem;
  const root = path.join(import.meta.dirname, "..", "..", "work", "batch");

  yield* fs.makeDirectory(root, { recursive: true });

  const dir = yield* fs.makeTempDirectoryScoped({ directory: root, prefix: "batch-" });

  yield* writeAdmissionPackage(dir, {
    at: "items/item.xml",
    bytes: new TextEncoder().encode(xml),
    folder: Option.some(fixtures),
  });

  return dir;
});

/**
 * A test package: `test.xml`, one part of one section whose item refs name items of other
 * packages by the scheme `qti-package:`.
 *
 * @param refs - Each item ref's identifier and its item's package.
 * @returns Its entries.
 */
const testPackageOf = (
  refs: readonly { readonly identifier: string; readonly itemPackage: string }[],
): ReadonlyMap<string, Uint8Array> =>
  entriesOf({
    "imsmanifest.xml": manifestOf(
      '<resource identifier="RT" type="imsqti_test_xmlv3p0" href="test.xml"><file href="test.xml"/></resource>',
    ),
    "test.xml": [
      '<?xml version="1.0" encoding="UTF-8"?>',
      `<qti-assessment-test xmlns="${asi}" identifier="t" title="A test across packages">`,
      '  <qti-test-part identifier="part1" navigation-mode="linear" submission-mode="individual">',
      '    <qti-assessment-section identifier="s1" title="A section" visible="true">',
      ...refs.map(
        ({ identifier, itemPackage }) =>
          `      <qti-assessment-item-ref identifier="${identifier}" href="qti-package:${itemPackage}/items/item.xml"/>`,
      ),
      "    </qti-assessment-section>",
      "  </qti-test-part>",
      "</qti-assessment-test>",
      "",
    ].join("\n"),
  });

/**
 * A batch's packages under names that start with `prefix`: each item, then the test that names
 * {@link namedItems}, each package's folder and its name. A test is published after the items it
 * names, or with them.
 *
 * @param prefix - The names' prefix, an NCName's start.
 * @returns The packages, in the batch's order.
 */
const batchOf = Effect.fn("test.batchOf")(function* batchOf(prefix: string) {
  const fs = yield* FileSystem.FileSystem;
  const texts = yield* Effect.forEach(itemFiles, (file) =>
    fs.readFileString(path.join(fixtures, file)),
  );
  const items = yield* Effect.forEach(texts, (xml, at) =>
    Effect.map(itemPackageOf(xml), (dir) => ({
      dir,
      name: StoredName.make(`${prefix}_item${String(at)}`),
    })),
  );
  const test = {
    dir: yield* scopedPackage(
      testPackageOf(
        namedItems.map((at) => ({
          identifier: identifierOf(texts[at] ?? ""),
          itemPackage: `${prefix}_item${String(at)}`,
        })),
      ),
    ),
    name: StoredName.make(`${prefix}_test`),
  };

  return Arr.append(items, test);
});

/**
 * Two test packages under names that start with `prefix`, each naming both items of `items` by the
 * scheme `qti-package:`.
 *
 * @param prefix - The names' prefix, an NCName's start.
 * @param items - The items' packages: each one's name and its item's identifier.
 * @returns Each test package's folder and name.
 */
const testsOf = Effect.fn("test.testsOf")(function* testsOf(
  prefix: string,
  items: readonly { readonly identifier: string; readonly itemPackage: string }[],
) {
  return [
    { dir: yield* scopedPackage(testPackageOf(items)), name: StoredName.make(`${prefix}_testa`) },
    { dir: yield* scopedPackage(testPackageOf(items)), name: StoredName.make(`${prefix}_testb`) },
  ] as const;
});

/**
 * Read a batch's packages and import them in one call through the uploader login.
 *
 * @param batch - Each package's folder and name.
 * @returns What the import did with each.
 */
const imported = (
  batch: Arr.NonEmptyReadonlyArray<{ readonly dir: string; readonly name: StoredName }>,
) => Effect.map(importedCounting(batch), ({ outcomes }) => outcomes);

/**
 * Read a batch's packages and import them in one call through the uploader login, counting the
 * reads of other packages' item traits the import makes, by the package each reads.
 *
 * @param batch - Each package's folder and name.
 * @returns What the import did with each, and the packages whose traits it read, one entry a read.
 */
const importedCounting = (
  batch: Arr.NonEmptyReadonlyArray<{ readonly dir: string; readonly name: StoredName }>,
) =>
  Effect.gen(function* importsCounting() {
    const db = yield* gRuntime.Db.open((yield* UploaderLogin).roles.uploader, {});
    const packages = yield* Effect.forEach(batch, ({ dir, name }) =>
      readPackage(PackageLocation.Directory({ path: dir }), name),
    );
    const reads: string[] = [];
    const member = db.workload.itemTraitsOf;
    const outcomes = yield* importPackages(
      {
        insertWrite: db.workload.insertWrite,
        itemTraitsOf: {
          ...member,
          once: (input) =>
            Effect.andThen(
              Effect.sync(() => reads.push(input.params.package)),
              member.once(input),
            ),
        },
      },
      packages,
    );

    return { outcomes, reads };
  });

/**
 * Every row the database holds of each package of `names`, read as the run's owner: each base
 * table of the installation's schemas that has a `package` column, its rows at each name, each row
 * as PostgreSQL's JSON text of it but for `__founder`, the founding transaction's id, which names
 * the transaction and no fact. A table's rows are sorted, as a relation's rows are a set.
 *
 * @param names - The packages' names.
 * @returns Each package's rows, in `names`' order, then by table.
 */
const storedRows = (names: readonly string[]) =>
  Effect.gen(function* storedRowsOf() {
    const { database } = yield* installationConnection;

    return yield* Effect.acquireUseRelease(
      migrationClientOf(database).pipe(
        Effect.tap((client) => Effect.promise(() => client.connect())),
      ),
      (client) =>
        Effect.gen(function* readsRows() {
          const tables = yield* Effect.promise(() =>
            client.query<{ schema: string; table: string }>(
              "SELECT c.table_schema AS schema, c.table_name AS table FROM information_schema.columns AS c JOIN information_schema.tables AS t USING (table_schema, table_name) WHERE c.column_name = 'package' AND t.table_type = 'BASE TABLE' AND c.table_schema <> 'information_schema' AND NOT starts_with(c.table_schema, 'pg_') ORDER BY 1, 2",
            ),
          );

          return yield* Effect.forEach(names, (name) =>
            Effect.forEach(tables.rows, ({ schema, table }) =>
              Effect.map(
                Effect.promise(() =>
                  client.query<{ row: string }>(
                    `SELECT (to_jsonb(r) - '__founder')::text AS row FROM ${client.escapeIdentifier(schema)}.${client.escapeIdentifier(table)} AS r WHERE r.package = $1`,
                    [name],
                  ),
                ),
                ({ rows }) => ({
                  rows: rows.map(({ row }) => row).toSorted(),
                  table: `${schema}.${table}`,
                }),
              ),
            ),
          );
        }),
      (client) => Effect.promise(() => client.end()),
    );
  });

/**
 * A batch of `count` one-item packages under names that start with `prefix`, the fixtures in turn.
 *
 * @param prefix - The names' prefix, an NCName's start.
 * @param count - How many packages.
 * @returns Each package's folder and name.
 */
const itemsOf = Effect.fn("test.itemsOf")(function* itemsOf(prefix: string, count: number) {
  const fs = yield* FileSystem.FileSystem;
  const dirs = yield* Effect.forEach(itemFiles, (file) =>
    Effect.flatMap(fs.readFileString(path.join(fixtures, file)), (xml) => itemPackageOf(xml)),
  );

  return Array.from({ length: count }, (_, at) => ({
    dir: dirs[at % dirs.length] ?? assert.fail("a fixture's folder"),
    name: StoredName.make(`${prefix}_item${String(at)}`),
  }));
});

/**
 * The bytes of a batch's facts as JSON text, a bigint as its decimal digits: a lower bound of what
 * one call sends, its rows' every field once.
 *
 * @param batch - Each package's folder and name.
 * @returns The bytes.
 */
const factBytesOf = (batch: readonly { readonly dir: string; readonly name: StoredName }[]) =>
  Effect.map(
    Effect.forEach(batch, ({ dir, name }) =>
      Effect.flatMap(readPackage(PackageLocation.Directory({ path: dir }), name), importRowsOf),
    ),
    (rows) =>
      rows.reduce(
        (sum, { insert }) =>
          sum +
          new TextEncoder().encode(
            JSON.stringify(insert, (_, value: unknown) =>
              typeof value === "bigint" ? value.toString() : value,
            ),
          ).length,
        0,
      ),
  );

/**
 * The bytes past which grizzle splits a call's facts into shares: 1 MiB. A batch above it is sent
 * in several, and its outcome is read back across them.
 */
const shareBytes = 1024 * 1024;

/**
 * A second database of the run's, where the same packages are imported each alone under the same
 * names: the oracle's, beside the file's own database, where the batch is.
 */
const aloneDatabase = Layer.mergeAll(UploaderAppLayer, memoryMediaStore).pipe(
  Layer.provideMerge(fileDatabaseOf("batch_alone")),
);

/**
 * This run's own token, in every name it imports under, so no run meets a package an earlier one
 * stored.
 */
const run = randomBytes(4).toString("hex");

describe("import/batch.db.test.ts, on the run's database", () => {
  layer(
    Layer.mergeAll(UploaderAppLayer, AuthorAppLayer, NodeServices.layer, memoryMediaStore).pipe(
      Layer.provideMerge(fileDatabaseOf("batch")),
    ),
    { excludeTestServices: true },
  )("importPackages on the run's database", (it) => {
    it.effect(
      "a batch stores exactly the rows its packages' single imports store, row for row, a test with the items it names among them",
      () =>
        Effect.gen(function* equalsSingles() {
          const batch = yield* batchOf(`b${run}`);
          const names = batch.map(({ name }) => name);
          const single = yield* Effect.gen(function* importsAlone() {
            const outcomes = yield* Effect.forEach(batch, (one) => imported([one]));

            return { outcomes: outcomes.flat(), rows: yield* storedRows(names) };
          }).pipe(Effect.provide(aloneDatabase, { local: true }));
          const all = yield* imported(batch);

          assert.deepStrictEqual(
            single.outcomes.map(({ outcome }) => outcome),
            batch.map(() => "accepted"),
            "each package alone, the test after its items",
          );
          assert.deepStrictEqual(
            all.map(({ outcome, package: name }) => [name, outcome]),
            batch.map(({ name }) => [name, "accepted"]),
            "every package of the batch, in its order",
          );

          const alone = single.rows;
          const together = yield* storedRows(names);

          assert.isAbove(
            alone.flat().reduce((sum, { rows }) => sum + rows.length, 0),
            0,
            "the single imports stored rows",
          );
          assert.isAbove(
            alone.at(-1)?.find(({ table }) => table.endsWith(".item_ref_trait"))?.rows.length ?? 0,
            0,
            "the test states its template-processing item's trait",
          );
          assert.deepStrictEqual(
            together.flatMap((tables, place) =>
              tables.flatMap(({ rows, table }) => {
                const held = new Set(
                  alone[place]?.find((stored) => stored.table === table)?.rows ?? [],
                );
                const batched = new Set(rows);
                const onlyBatched = rows.filter((row) => !held.has(row));
                const onlySingle = [...held].filter((row) => !batched.has(row));

                return onlyBatched.length + onlySingle.length === 0
                  ? []
                  : [{ onlyBatched, onlySingle, place, table }];
              }),
            ),
            [],
            "each package's rows in every table, the batch's as its single import's",
          );
          assert.deepStrictEqual(
            together.map((tables) => tables.map(({ rows, table }) => [table, rows.length])),
            alone.map((tables) => tables.map(({ rows, table }) => [table, rows.length])),
            "each package's row counts in every table, the batch's as its single import's",
          );
        }).pipe(Effect.scoped),
    );

    it.effect(
      "refuses a batch with one package the database refuses, naming that package and its rule, and stores none of the batch",
      () =>
        Effect.gen(function* refusesWhole() {
          const prefix = `r${run}`;
          const [first, ...rest] = yield* batchOf(prefix);
          const broken = {
            dir: yield* scopedPackage(
              testPackageOf([{ identifier: "missing", itemPackage: `${prefix}_never` }]),
            ),
            name: StoredName.make(`${prefix}_broken`),
          };
          const batch = Arr.append([first, ...rest], broken);
          const refused = yield* Effect.flip(imported(batch));

          assert.strictEqual(refused._tag, "PackagesRefused", refused.message);
          if (refused._tag !== "PackagesRefused") {
            return;
          }
          assert.deepStrictEqual(
            refused.packages,
            [broken.name],
            `the refusal names the package whose row breaks the law: ${refused.message}`,
          );
          assert.deepStrictEqual(
            refused.refusal.rules,
            ["package-item-ref-target"],
            refused.message,
          );

          for (const { name } of batch) {
            assert.isFalse(yield* packageStored(name), `${name}: the batch is one transaction`);
          }

          const again = yield* imported([first, ...rest]);
          assert.deepStrictEqual(
            again.map(({ outcome }) => outcome),
            batch.slice(0, -1).map(() => "accepted"),
            "the batch without the package refused",
          );
        }).pipe(Effect.scoped),
    );

    it.effect("refuses a batch that names one package twice, before anything is written", () =>
      Effect.gen(function* repeatedName() {
        const [first, ...rest] = yield* batchOf(`d${run}`);
        const refused = yield* Effect.flip(imported([first, ...rest, first]));

        assert.strictEqual(refused._tag, "RepeatedPackageNames", refused.message);
        if (refused._tag === "RepeatedPackageNames") {
          assert.deepStrictEqual(refused.packages, [first.name], refused.message);
        }
        assert.isFalse(yield* packageStored(first.name), "nothing is written");
      }).pipe(Effect.scoped),
    );

    it.effect(
      "a batch of tests naming items stored before it reads each item package's traits once and stores the tests' single imports' rows",
      () =>
        Effect.gen(function* storedItems() {
          const fs = yield* FileSystem.FileSystem;
          const prefix = `t${run}`;
          const [first, second] = yield* itemsOf(prefix, itemFiles.length);
          if (first === undefined || second === undefined) {
            return assert.fail("two item packages");
          }
          const texts = yield* Effect.forEach(itemFiles, (file) =>
            fs.readFileString(path.join(fixtures, file)),
          );
          const tests = yield* testsOf(
            prefix,
            [first, second].map(({ name }, at) => ({
              identifier: identifierOf(texts[at] ?? ""),
              itemPackage: name,
            })),
          );
          const names = tests.map(({ name }) => name);
          const single = yield* Effect.gen(function* importsAlone() {
            yield* imported([first]);
            yield* imported([second]);
            yield* imported([tests[0]]);
            yield* imported([tests[1]]);

            return yield* storedRows(names);
          }).pipe(Effect.provide(aloneDatabase, { local: true }));

          yield* imported([first]);
          yield* imported([second]);
          const { outcomes, reads } = yield* importedCounting(tests);

          assert.deepStrictEqual(
            outcomes.map(({ outcome }) => outcome),
            ["accepted", "accepted"],
          );
          assertThat(
            reads,
            multisetOf<string>([first.name, second.name]),
            "each item package outside the batch read once, however many of the batch's tests name it",
          );
          assert.isAbove(
            single.at(0)?.find(({ table }) => table.endsWith(".item_ref_trait"))?.rows.length ?? 0,
            0,
            "a test states its template-processing item's trait",
          );
          assert.deepStrictEqual(
            yield* storedRows(names),
            single,
            "each test's rows in every table, the batch's as its single import's",
          );
        }).pipe(Effect.scoped),
    );

    it.effect(
      "refuses a batch with another package under a stored name, naming that package, and stores none of the batch",
      () =>
        Effect.gen(function* storedName() {
          const fs = yield* FileSystem.FileSystem;
          const prefix = `n${run}`;
          const [stored, fresh] = yield* itemsOf(prefix, itemFiles.length);
          if (stored === undefined || fresh === undefined) {
            return assert.fail("two item packages");
          }
          const other = yield* itemPackageOf(
            yield* fs.readFileString(path.join(fixtures, itemFiles[1])),
          );

          yield* imported([stored]);
          const refused = yield* Effect.flip(imported([fresh, { dir: other, name: stored.name }]));

          assert.strictEqual(refused._tag, "PackagesRefused", refused.message);
          if (refused._tag === "PackagesRefused") {
            assert.deepStrictEqual(
              refused.packages,
              [stored.name],
              `the package under the stored name is the one refused: ${refused.message}`,
            );
          }
          assert.isFalse(yield* packageStored(fresh.name), "the batch is one transaction");
        }).pipe(Effect.scoped),
    );

    it.effect(
      "a batch imported again is unchanged for each package it stored, and accepted for each it did not",
      () =>
        Effect.gen(function* rerun() {
          const batch = yield* batchOf(`u${run}`);
          const [first, ...rest] = batch;
          const stored = yield* imported([first]);
          const again = yield* imported(batch);
          const third = yield* imported(batch);

          assert.deepStrictEqual(
            stored.map(({ outcome }) => outcome),
            ["accepted"],
          );
          assert.deepStrictEqual(
            again.map(({ outcome, package: name }) => [name, outcome]),
            [[first.name, "unchanged"], ...rest.map(({ name }) => [name, "accepted"])],
            "the stored package unchanged, the rest founded",
          );
          assert.deepStrictEqual(
            third.map(({ outcome }) => outcome),
            batch.map(() => "unchanged"),
            "the whole batch again changes nothing",
          );
        }).pipe(Effect.scoped),
    );
    it.effect(
      "a batch whose facts are past one share names every package accepted, and every one unchanged again",
      () =>
        Effect.gen(function* pastOneShare() {
          const fixtureBytes = yield* factBytesOf(yield* itemsOf(`f${run}`, itemFiles.length));
          const count = itemFiles.length * Math.ceil((2 * shareBytes) / fixtureBytes);
          const batch = yield* itemsOf(`w${run}`, count);
          const [first, ...rest] = batch;
          if (first === undefined) {
            return assert.fail("a batch of at least one package");
          }
          const bytes = yield* factBytesOf(batch);

          assert.isAbove(bytes, shareBytes, "the batch's facts are past one share");

          const once = yield* imported([first, ...rest]);
          const again = yield* imported([first, ...rest]);

          assert.deepStrictEqual(
            once.map(({ outcome, package: name }) => [name, outcome]),
            batch.map(({ name }) => [name, "accepted"]),
            "every package of the batch founded, whichever share carried its rows",
          );
          assert.deepStrictEqual(
            again.map(({ outcome, package: name }) => [name, outcome]),
            batch.map(({ name }) => [name, "unchanged"]),
            "every package of the batch found stored",
          );
        }).pipe(Effect.scoped),
    );
  });
});
