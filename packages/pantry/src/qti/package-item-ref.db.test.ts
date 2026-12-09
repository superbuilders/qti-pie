/**
 * An item ref that names an item of another package (spec reading `package-item-ref`), in the
 * run's database, with PostgreSQL as the judge: its `PackageItemRef` (`#pantry/qti/package.ts`), the laws
 * that hold it, and the export of the test that holds it.
 *
 * A pool package of two items and a stimulus is imported, then a test package whose section names
 * both items by the scheme `qti-package:`, one written in lower case and one in mixed case with its
 * package's name percent-encoded and a dot segment in its path, beside an item of its own named by
 * a relative href. Before the pool is published the test is refused under "Package item ref
 * target"; after, it is accepted, and each of its item refs that names the pool has its row, the
 * pool's name and the item's path there, at the item ref's element. The test exports byte for byte
 * as it was read, and the export, imported again, names the same items. Then each way an item ref
 * can name no item of another package is refused by the database under its one law: a path the pool
 * lacks, a document of the pool that is no item, a package never published and the test's own
 * package under "Package item ref target", an identifier other than the item's under "Item ref
 * identifier", and a name that is no package name under "Href form".
 */
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as gCompile from "@bjornpagen/grizzle/compile";
import path from "node:path";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Context, Effect, FileSystem, Layer, Schema } from "effect";
import { describe } from "vitest";
import { AuthorAppLayer, UploaderAppLayer } from "#pantry/db/layer.ts";
import { primedConnection } from "#pantry/db/connection.ts";
import { comparePackage } from "#pantry/export/compare.ts";
import { exportEntries, writePackage } from "#pantry/export/package.ts";
import { ImportRefused } from "#pantry/import/rules.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";
import { PackageLocation } from "#pantry/package/read.ts";
import { PackageName, StoredName } from "#pantry/qti/limits.ts";
import { Node } from "#pantry/qti/node.ts";
import { PackageItemRef } from "#pantry/qti/package.ts";
import { Author } from "#pantry/qti/roles.ts";
import { Qti } from "#pantry/qti/schema.ts";
import { scopedPackage } from "#pantry/test/gen/every-relation.ts";
import { importDir } from "#pantry/test/import-dir.ts";
import { asi, manifestOf } from "#pantry/test/probe.ts";
import { fileDatabaseOf } from "#pantry/test/writing-files.ts";

/**
 * An item of one text entry bound to a single string response, under an identifier.
 *
 * @param identifier - Its identifier.
 * @returns Its text.
 */
const itemText = (identifier: string): string =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-item xmlns="${asi}" identifier="${identifier}" title="Item ${identifier}" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-item-body><p>Name it: <qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body></qti-assessment-item>\n`;

/**
 * A package's entries from their texts, by path.
 *
 * @param texts - Each entry's text, by its path.
 * @returns The entries.
 */
const entriesOf = (texts: Readonly<Record<string, string>>): ReadonlyMap<string, Uint8Array> =>
  new Map(Object.entries(texts).map(([at, text]) => [at, new TextEncoder().encode(text)] as const));

/**
 * The pool: the items `i` at `items/i.xml` and `j` at `items/j.xml`, and the stimulus `s` at
 * `stimuli/s.xml`, a document of the pool that is no item.
 */
const poolEntries = entriesOf({
  "imsmanifest.xml": manifestOf(
    '<resource identifier="RI" type="imsqti_item_xmlv3p0" href="items/i.xml"><file href="items/i.xml"/></resource><resource identifier="RJ" type="imsqti_item_xmlv3p0" href="items/j.xml"><file href="items/j.xml"/></resource><resource identifier="RS" type="imsqti_stimulus_xmlv3p0" href="stimuli/s.xml"><file href="stimuli/s.xml"/></resource>',
  ),
  "items/i.xml": itemText("i"),
  "items/j.xml": itemText("j"),
  "stimuli/s.xml": `<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-stimulus xmlns="${asi}" identifier="s" title="Stimulus"><qti-stimulus-body><p>Read this.</p></qti-stimulus-body></qti-assessment-stimulus>\n`,
});

/**
 * One item ref of a test: its identifier and its `href`, as written.
 */
interface ItemRef {
  readonly href: string;
  readonly identifier: string;
}

/**
 * A test package: `test.xml`, one part of one section of `refs` after an item ref to its own item
 * `own` at `items/own.xml`, by a relative href, and that item.
 *
 * @param refs - The section's item refs after its own item's.
 * @returns Its entries.
 */
const testEntriesOf = (refs: readonly ItemRef[]): ReadonlyMap<string, Uint8Array> =>
  entriesOf({
    "imsmanifest.xml": manifestOf(
      '<resource identifier="RT" type="imsqti_test_xmlv3p0" href="test.xml"><file href="test.xml"/><dependency identifierref="RO"/></resource><resource identifier="RO" type="imsqti_item_xmlv3p0" href="items/own.xml"><file href="items/own.xml"/></resource>',
    ),
    "items/own.xml": itemText("own"),
    "test.xml": [
      '<?xml version="1.0" encoding="UTF-8"?>',
      `<qti-assessment-test xmlns="${asi}" identifier="t" title="A test across packages">`,
      '  <qti-test-part identifier="part1" navigation-mode="linear" submission-mode="individual">',
      '    <qti-assessment-section identifier="s1" title="A section" visible="true">',
      '      <qti-assessment-item-ref identifier="own" href="items/own.xml"/>',
      ...refs.map(
        ({ href, identifier }) =>
          `      <qti-assessment-item-ref identifier="${identifier}" href="${href}"/>`,
      ),
      "    </qti-assessment-section>",
      "  </qti-test-part>",
      "</qti-assessment-test>",
      "",
    ].join("\n"),
  });

/**
 * The pool's name in the accepted case.
 */
const pool = StoredName.make("pkgref_pool");

/**
 * The accepted test's item refs into the pool, after its own item's: `i` in lower case as written,
 * and `j` with its scheme in mixed case, its package's `_` percent-encoded and a dot segment in
 * its path, each with the item's path in the pool that the reading resolves it to.
 */
const poolRefs = [
  { href: `qti-package:${pool}/items/i.xml`, identifier: "i", itemPath: "items/i.xml" },
  { href: "QTI-Package:pkgref%5Fpool/items/./j.xml", identifier: "j", itemPath: "items/j.xml" },
] as const;

/**
 * The reads of a package's item refs, by the package's name: each element's kind and place in the
 * package's trees (`Node`), and each `PackageItemRef`.
 */
const itemRefReads = {
  nodes: g.answered(
    g.query(Qti).rule((r) => {
      const { kind, path: at, start } = g.v(Node, "node");

      return r
        .match(Node, { kind, package: r.param("package", PackageName), path: at, start })
        .find({ kind, path: at, start });
    }),
  ),
  packageItemRefs: g.answered(
    g.query(Qti).rule((r) => {
      const { itemPackage, itemPath, path: at, start } = g.v(PackageItemRef, "ref");

      return r
        .match(PackageItemRef, {
          itemPackage,
          itemPath,
          package: r.param("package", PackageName),
          path: at,
          start,
        })
        .find({ itemPackage, itemPath, path: at, start });
    }),
  ),
} as const;

/**
 * The author login with the item refs' reads in place of its own workload: the same login and role
 * the lane's installation holds, its reads compiled here (grizzle's `compileServed`), never
 * committed.
 */
const ItemRefReader = g.login(Qti, "author_app", [Author], {
  workload: [g.workload(Author, itemRefReads)],
});

/**
 * The item refs' reader, served from its compile.
 */
class ItemRefLogin extends Context.Service<
  ItemRefLogin,
  gRuntime.ServedLogin<typeof ItemRefReader>
>()("@qti-pie/pantry/package-item-ref.db.test/ItemRefLogin") {}

/**
 * The package's `migrations` folder, whose snapshot the lane's installation was migrated to.
 */
const migrationsDirectory = path.resolve(import.meta.dirname, "..", "..", "migrations");

/**
 * The reader's `DbLayer` and its served login: its reads compiled under the committed snapshot,
 * over the login's connection to the file's database, one session.
 */
const ItemRefReaderLayer = Layer.unwrap(
  Effect.gen(function* itemRefReaderLayer() {
    const fs = yield* FileSystem.FileSystem;
    const snapshot = yield* Schema.decodeEffect(Schema.fromJsonString(Schema.Unknown))(
      yield* fs.readFileString(path.join(migrationsDirectory, "qti", "snapshot.json")),
    );
    const reader = yield* gCompile.compileServed(ItemRefReader, snapshot, ItemRefReader.workload);
    const connection = yield* primedConnection(reader);

    return Layer.merge(
      gRuntime.DbLayer.make({ ...connection, login: reader, pool: { max: 1 } }),
      Layer.succeed(ItemRefLogin, reader),
    );
  }),
);

/**
 * A package's item refs that name an item of another package, as the database holds them: each
 * `PackageItemRef`, beside the places of the package's item ref elements in document order, read
 * through {@link ItemRefReader}.
 *
 * @param name - The package's name.
 * @returns The places of its item refs in `test.xml`, in document order, and its rows.
 */
const itemRefsOf = Effect.fn("test.packageItemRef.itemRefsOf")(function* itemRefsOf(name: string) {
  const db = yield* gRuntime.Db.open((yield* ItemRefLogin).roles.author, {});
  const read = { facts: {}, params: { package: name } } as const;
  const starts = [...(yield* db.workload.nodes.once(read))]
    .filter(({ kind, path: at }) => kind === "qti-assessment-item-ref" && at === "test.xml")
    .map(({ start }) => start)
    .toSorted((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const rows = [...(yield* db.workload.packageItemRefs.once(read))].map(
    ({ itemPackage, itemPath, path: at, start }) => ({ itemPackage, itemPath, path: at, start }),
  );

  return { rows, starts };
});

/**
 * What a refused import names: the laws the database named, by the law table's names, its rules
 * and its message, read as a person reads it.
 */
interface Refusal {
  readonly laws: readonly string[];
  readonly message: string;
  readonly rules: readonly string[];
}

/**
 * The laws the database named in refusing an import, by the law table's names, and its rules;
 * none where the import was refused before the database or not refused.
 *
 * @param refused - What the import failed with.
 * @returns The laws and the rules, and the refusal's message.
 */
const refusalOf = (refused: unknown): Refusal =>
  refused instanceof ImportRefused && refused.origin._tag === "Database"
    ? {
        laws: refused.origin.laws.flatMap((law) => (law._tag === "Named" ? [law.name] : [])),
        message: refused.message,
        rules: refused.rules,
      }
    : { laws: [], message: String(refused), rules: [] };

/**
 * Each way an item ref can fail to name an item of another package: its label, the package it is
 * imported as, its item ref, written beside a pool published under the package's name and `_pool`
 * as its `href` names it, and the one law the database refuses it under, with that law's rule.
 */
const refusals = [
  {
    label: "a path the pool lacks",
    law: "Package item ref target",
    name: "pkgref_lacks",
    ref: (held: string) => ({ href: `qti-package:${held}/items/k.xml`, identifier: "k" }),
    rule: "package-item-ref-target",
  },
  {
    label: "a document of the pool that is no item, its stimulus",
    law: "Package item ref target",
    name: "pkgref_stimulus",
    ref: (held: string) => ({ href: `qti-package:${held}/stimuli/s.xml`, identifier: "s" }),
    rule: "package-item-ref-target",
  },
  {
    label: "a package never published",
    law: "Package item ref target",
    name: "pkgref_nowhere",
    ref: (held: string) => ({
      href: `qti-package:${held}_unpublished/items/i.xml`,
      identifier: "i",
    }),
    rule: "package-item-ref-target",
  },
  {
    label: "the test's own package, by its own name, whose items a relative href names",
    law: "Package item ref target",
    name: "pkgref_own",
    ref: () => ({ href: "qti-package:pkgref_own/items/own.xml", identifier: "own2" }),
    rule: "package-item-ref-target",
  },
  {
    label: "an identifier other than its item's",
    law: "Item ref identifier",
    name: "pkgref_identifier",
    ref: (held: string) => ({ href: `qti-package:${held}/items/i.xml`, identifier: "other" }),
    rule: "item-ref-identifier",
  },
  {
    label: "a name that is no package name, an NCName that starts with a digit",
    law: "Href form",
    name: "pkgref_malformed",
    ref: () => ({ href: "qti-package:1pool/items/i.xml", identifier: "i" }),
    rule: "href-form",
  },
] as const;

describe("qti/package-item-ref.db.test.ts, on the run's database", () => {
  layer(
    Layer.mergeAll(UploaderAppLayer, AuthorAppLayer, NodeServices.layer, memoryMediaStore).pipe(
      Layer.provideMerge(fileDatabaseOf("item_refs")),
    ),
    { excludeTestServices: true },
  )("an item ref that names an item of another package", (it) => {
    it.effect(
      "refuses the test before its pool is published under Package item ref target alone, accepts it after with a PackageItemRef per item ref into the pool, and exports it as it was read, its export naming the same items",
      () =>
        Effect.gen(function* resolvedAndExported() {
          const fs = yield* FileSystem.FileSystem;
          const dir = yield* scopedPackage(
            testEntriesOf(poolRefs.map(({ href, identifier }) => ({ href, identifier }))),
          );
          const early = refusalOf(yield* Effect.flip(importDir(dir, StoredName.make("pkgref_test"))));

          assert.deepStrictEqual(
            early.laws,
            ["Package item ref target"],
            `the test before its pool is published, refused by the database: ${early.message}`,
          );
          assert.deepStrictEqual(early.rules, ["package-item-ref-target"], early.message);

          const published = yield* importDir(yield* scopedPackage(poolEntries), pool);
          assert.strictEqual(published.outcome, "accepted", "the pool");

          const imported = yield* importDir(dir, StoredName.make("pkgref_test"));
          assert.strictEqual(imported.outcome, "accepted", "the test, its pool published");

          const held = yield* Effect.provide(itemRefsOf("pkgref_test"), ItemRefReaderLayer);
          const [, ...poolStarts] = held.starts;

          assert.strictEqual(held.starts.length, 1 + poolRefs.length, "the test's item refs");
          assert.deepStrictEqual(
            held.rows,
            poolRefs.map(({ itemPath }, at) => ({
              itemPackage: pool,
              itemPath,
              path: "test.xml",
              start: poolStarts[at] ?? assert.fail(`the test holds no item ref #${String(at + 1)}`),
            })),
            "PackageItemRef: one row per item ref into the pool, at its element, the pool's name and the item's path there, the scheme read in any case, the name percent-decoded and the path's dot segment removed, and none for the item ref to the test's own item",
          );

          const target = yield* fs.makeTempDirectoryScoped();
          yield* writePackage(
            yield* exportEntries(imported.package),
            PackageLocation.Directory({ path: target }),
          );
          assert.deepStrictEqual(
            (yield* comparePackage(
              PackageLocation.Directory({ path: dir }),
              PackageLocation.Directory({ path: target }),
            )).filter(
              ({ outcome }) => outcome.kind === "differs",
            ),
            [],
            "the export differs from its source, by the exporter's comparison of the source with an export of the package read back from the database: each href is written as it was read",
          );

          const again = yield* importDir(target, StoredName.make("pkgref_again"));
          assert.strictEqual(again.outcome, "accepted", "the export, imported again");
          assert.deepStrictEqual(
            yield* Effect.provide(itemRefsOf("pkgref_again"), ItemRefReaderLayer),
            held,
            "the export's item refs name the same items of the pool, at the same places",
          );
        }).pipe(Effect.scoped),
    );

    for (const { label, law, name, ref, rule } of refusals) {
      it.effect(`refuses an item ref to ${label} under ${law} alone`, () =>
        Effect.gen(function* refused() {
          const held = StoredName.make(`${name}_pool`);
          const published = yield* importDir(yield* scopedPackage(poolEntries), held);
          assert.strictEqual(published.outcome, "accepted", `${label}: the pool`);

          const refusal = refusalOf(
            yield* Effect.flip(importDir(yield* scopedPackage(testEntriesOf([ref(held)])), StoredName.make(name))),
          );

          assert.deepStrictEqual(refusal.laws, [law], `${label}: ${refusal.message}`);
          assert.deepStrictEqual(refusal.rules, [rule], `${label}: ${refusal.message}`);
        }).pipe(Effect.scoped),
      );
    }
  });
});
