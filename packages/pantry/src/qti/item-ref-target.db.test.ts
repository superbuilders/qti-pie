/**
 * The item each item ref names and that item's traits, stored at the founding of the item ref's
 * package (`ItemRefTarget`, `ItemRefTrait`, `#pantry/qti/tests.ts`; spec reading
 * `package-item-ref`), on the run's database, with PostgreSQL as the judge.
 *
 * A pool package is imported: `tp`, a scored item that holds a `qti-template-processing`; `u`, an
 * item whose `SCORE` is an integer, so it declares no `SCORE` an adaptive section's engine reads;
 * and `a`, a scored item. Then a test package whose `test.xml` names its own item `own`, unscored,
 * by a relative href, and `tp` and `u` of the pool by the scheme `qti-package:`; whose
 * `cat-unscored.xml` pools `a` and `u` of the pool in an adaptive section; and whose `cat.xml`
 * pools `a` alone.
 *
 * The oracle is the documents as written and the readings that decide them, stated here by hand:
 * an item is `(package, path)` (SV-KEY-01), so each member names the package its href names, the
 * test's own for a relative href; `tp`'s template processing is the trait `templateProcessing`
 * (§5.150), `u`'s and `own`'s want of a single float `SCORE` the trait `unscored` (reading
 * `cat-score-declared`), and `a` has none; an adaptive section that pools `u` is refused
 * `scoreUndeclared`, so `cat-unscored.xml` is not deliverable, while `test.xml` and `cat.xml`
 * are.
 *
 * And a package the every-relation generator draws (`#pantry/test/gen/every-relation.ts`), whose
 * import program holds no row of either relation, since the publish derives them: its bank
 * `section.xml` names its three items and its test `assembly.xml` the first, each by a relative
 * href, and an item outside the package, which no item document of the package is. The first item,
 * `items/item.xml`, holds a `qti-template-processing`; each item declares a single float `SCORE`
 * and none is adaptive, holds an upload interaction or declares a file.
 */
import * as g from "@bjornpagen/grizzle";
import { pantryConnections } from "#pantry/db/pool.ts";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as gCompile from "@bjornpagen/grizzle/compile";
import { assertThat, multisetOf, setOf } from "@bjornpagen/testing/matcher";
import path from "node:path";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Context, Effect, FileSystem, Layer, Schema } from "effect";
import { describe } from "vitest";
import { AuthorAppLayer, UploaderAppLayer } from "#pantry/db/layer.ts";
import { primedConnection } from "#pantry/db/connection.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";
import { PackageName, StoredName } from "#pantry/qti/limits.ts";
import { Node } from "#pantry/qti/node.ts";
import { AdaptiveRefusal, DeliverableTest, TestMember } from "#pantry/qti/overlay-queries/tests.ts";
import { Author } from "#pantry/qti/roles.ts";
import { Qti } from "#pantry/qti/schema.ts";
import { ItemRefTarget, ItemRefTrait } from "#pantry/qti/tests.ts";
import { everyRelationPackage, scopedPackage } from "#pantry/test/gen/every-relation.ts";
import { importDir } from "#pantry/test/import-dir.ts";
import { asi, manifestOf } from "#pantry/test/probe.ts";
import { fileDatabaseOf } from "#pantry/test/writing-files.ts";

/**
 * A choice item, its `SCORE` a single `float` or `integer`, holding a template processing that
 * sets a template where `templated`.
 *
 * @param identifier - Its identifier.
 * @param score - Its `SCORE`'s base type, or none for an item that declares no `SCORE`.
 * @param templated - Whether it holds a `qti-template-processing`.
 * @returns Its text.
 */
const itemOf = (
  identifier: string,
  score: "float" | "integer" | undefined,
  templated: boolean,
): string =>
  [
    `<qti-assessment-item xmlns="${asi}" identifier="${identifier}" title="${identifier}" adaptive="false" time-dependent="false">`,
    '<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier">',
    "<qti-correct-response><qti-value>A</qti-value></qti-correct-response>",
    "</qti-response-declaration>",
    score === undefined
      ? ""
      : `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="${score}"/>`,
    templated
      ? '<qti-template-declaration identifier="T" cardinality="single" base-type="integer"/><qti-template-processing><qti-set-template-value identifier="T"><qti-base-value base-type="integer">1</qti-base-value></qti-set-template-value></qti-template-processing>'
      : "",
    "<qti-item-body>",
    '<qti-choice-interaction response-identifier="RESPONSE" max-choices="1">',
    '<qti-simple-choice identifier="A">A</qti-simple-choice>',
    '<qti-simple-choice identifier="B">B</qti-simple-choice>',
    "</qti-choice-interaction>",
    "</qti-item-body>",
    "</qti-assessment-item>",
  ].join("");

/**
 * A package's entries from their texts, by path.
 *
 * @param texts - Each entry's text, by its path.
 * @returns The entries.
 */
const entriesOf = (texts: Readonly<Record<string, string>>): ReadonlyMap<string, Uint8Array> =>
  new Map(Object.entries(texts).map(([at, text]) => [at, new TextEncoder().encode(text)] as const));

/**
 * The pool's name.
 */
const pool = "irt_pool";

/**
 * The test package's name.
 */
const testPackage = "irt_test";

/**
 * The pool: `tp` at `items/tp.xml`, `u` at `items/u.xml`, `a` at `items/a.xml`.
 */
const poolEntries = entriesOf({
  "imsmanifest.xml": manifestOf(
    ["tp", "u", "a"]
      .map(
        (item) =>
          `<resource identifier="R${item}" type="imsqti_item_xmlv3p0" href="items/${item}.xml"><file href="items/${item}.xml"/></resource>`,
      )
      .join(""),
  ),
  "items/a.xml": itemOf("a", "float", false),
  "items/tp.xml": itemOf("tp", "float", true),
  "items/u.xml": itemOf("u", "integer", false),
});

/**
 * An item ref of identifier `identifier` and href `href`.
 *
 * @param identifier - Its identifier, its item's.
 * @param href - Its href.
 * @returns Its text.
 */
const refOf = (identifier: string, href: string): string =>
  `<qti-assessment-item-ref identifier="${identifier}" href="${href}"/>`;

/**
 * An adaptive section `S` whose pool is `refs`, with the settings and usage data CAT 1.0 admits.
 *
 * @param refs - Its item refs.
 * @returns Its text.
 */
const adaptiveOf = (refs: string): string =>
  `<qti-assessment-section identifier="S" title="S" visible="true"><qti-adaptive-selection><qti-adaptive-engine-ref identifier="E" href="https://engine.invalid/cat/v1"/><qti-adaptive-settings-ref identifier="CFG" href="settings.json"/><qti-usagedata-ref identifier="UD" href="usage.xml"/></qti-adaptive-selection>${refs}</qti-assessment-section>`;

/**
 * A test of one linear, individual part holding `sections`.
 *
 * @param identifier - The test's identifier.
 * @param sections - Its part's sections.
 * @returns Its text.
 */
const testOf = (identifier: string, sections: string): string =>
  `<qti-assessment-test xmlns="${asi}" identifier="${identifier}" title="${identifier}"><qti-test-part identifier="P" navigation-mode="linear" submission-mode="individual">${sections}</qti-test-part></qti-assessment-test>`;

/**
 * Each item ref of the test package, by its test's path, in document order: its identifier, the
 * href it writes, and the item that href names, `(package, path)`, as the reading decides it.
 */
const refs = {
  "cat-unscored.xml": [
    { href: `qti-package:${pool}/items/a.xml`, identifier: "a", item: [pool, "items/a.xml"] },
    { href: `qti-package:${pool}/items/u.xml`, identifier: "u", item: [pool, "items/u.xml"] },
  ],
  "cat.xml": [
    { href: `qti-package:${pool}/items/a.xml`, identifier: "a", item: [pool, "items/a.xml"] },
  ],
  "test.xml": [
    { href: "items/own.xml", identifier: "own", item: [testPackage, "items/own.xml"] },
    { href: `qti-package:${pool}/items/tp.xml`, identifier: "tp", item: [pool, "items/tp.xml"] },
    { href: `qti-package:${pool}/items/u.xml`, identifier: "u", item: [pool, "items/u.xml"] },
  ],
} as const;

/**
 * The traits of each item, by `package path`, as its document states them: `tp`'s template
 * processing, and `u`'s and `own`'s want of a single float `SCORE`.
 */
const traitsOf: ReadonlyMap<string, readonly string[]> = new Map([
  [`${pool} items/a.xml`, []],
  [`${pool} items/tp.xml`, ["templateProcessing"]],
  [`${pool} items/u.xml`, ["unscored"]],
  [`${testPackage} items/own.xml`, ["unscored"]],
]);

/**
 * The test package: its three tests, its own item `own`, the settings file and the usage data.
 */
const testEntries = entriesOf({
  "cat-unscored.xml": testOf(
    "catUnscored",
    adaptiveOf(
      refs["cat-unscored.xml"].map(({ href, identifier }) => refOf(identifier, href)).join(""),
    ),
  ),
  "cat.xml": testOf(
    "cat",
    adaptiveOf(refs["cat.xml"].map(({ href, identifier }) => refOf(identifier, href)).join("")),
  ),
  "imsmanifest.xml": manifestOf(
    [
      ...Object.keys(refs).map(
        (file, at) =>
          `<resource identifier="T${String(at)}" type="imsqti_test_xmlv3p0" href="${file}"><file href="${file}"/><dependency identifierref="RO"/><dependency identifierref="C"/><dependency identifierref="U"/></resource>`,
      ),
      '<resource identifier="RO" type="imsqti_item_xmlv3p0" href="items/own.xml"><file href="items/own.xml"/></resource>',
      '<resource identifier="C" type="webcontent" href="settings.json"><file href="settings.json"/></resource>',
      '<resource identifier="U" type="qtiusagedata/xml" href="usage.xml"><file href="usage.xml"/></resource>',
    ].join(""),
  ),
  "items/own.xml": itemOf("own", undefined, false),
  "settings.json": '{"model":"rasch"}',
  "test.xml": testOf(
    "t",
    `<qti-assessment-section identifier="S1" title="S1" visible="true">${refs["test.xml"].map(({ href, identifier }) => refOf(identifier, href)).join("")}</qti-assessment-section>`,
  ),
  "usage.xml":
    '<usageData xmlns="http://www.imsglobal.org/xsd/imsqti_usagedata_v3p0"><ordinaryStatistic name="difficulty" context="http://engine.invalid/irt"><targetObject identifier="a"/><value baseType="float">0.4</value></ordinaryStatistic></usageData>',
});

/**
 * The reads of a package, by its name: its item ref elements' places, its members, the stored item
 * and traits of each item ref, its deliverable tests and its adaptive sections' refusals.
 */
const reads = {
  deliverable: g.answered(
    g.query(Qti).rule((r) => {
      const { path: at } = g.v(DeliverableTest, "test");

      return r
        .match(DeliverableTest, { package: r.param("package", PackageName), path: at })
        .find({ path: at });
    }),
  ),
  members: g.answered(
    g.query(Qti).rule((r) => {
      const { document, item, itemPackage, path: at, start } = g.v(TestMember, "member");

      return r
        .match(TestMember, {
          document,
          item,
          itemPackage,
          package: r.param("package", PackageName),
          path: at,
          start,
        })
        .find({ document, item, itemPackage, path: at, start });
    }),
  ),
  refs: g.answered(
    g.query(Qti).rule((r) => {
      const { path: at, start } = g.v(Node, "ref");

      return r
        .match(Node, {
          kind: "qti-assessment-item-ref",
          package: r.param("package", PackageName),
          path: at,
          start,
        })
        .find({ path: at, start });
    }),
  ),
  refusals: g.answered(
    g.query(Qti).rule((r) => {
      const { cause, path: at } = g.v(AdaptiveRefusal, "refusal");

      return r
        .match(AdaptiveRefusal, { cause, package: r.param("package", PackageName), path: at })
        .find({ cause, path: at });
    }),
  ),
  targets: g.answered(
    g.query(Qti).rule((r) => {
      const { itemPackage, itemPath, path: at, start } = g.v(ItemRefTarget, "target");

      return r
        .match(ItemRefTarget, {
          itemPackage,
          itemPath,
          package: r.param("package", PackageName),
          path: at,
          start,
        })
        .find({ itemPackage, itemPath, path: at, start });
    }),
  ),
  traits: g.answered(
    g.query(Qti).rule((r) => {
      const { path: at, start, trait } = g.v(ItemRefTrait, "trait");

      return r
        .match(ItemRefTrait, { package: r.param("package", PackageName), path: at, start, trait })
        .find({ path: at, start, trait });
    }),
  ),
} as const;

/**
 * The author login with this file's reads in place of its own workload, compiled here (grizzle's
 * `compileServed`), never committed.
 */
const Reader = g.login(Qti, "author_app", [Author], {
  connections: pantryConnections,
  workload: [g.workload(Author, reads)],
});

/**
 * The reader, served from its compile.
 */
class ReaderLogin extends Context.Service<
  ReaderLogin,
  gRuntime.ServedLogin<typeof Reader, "transaction">
>()("@qti-pie/pantry/item-ref-target.db.test/ReaderLogin") {}

/**
 * The package's `migrations` folder, whose snapshot the run's installation was migrated to.
 */
const migrationsDirectory = path.resolve(import.meta.dirname, "..", "..", "migrations");

/**
 * The reader's `DbLayer` and its served login, over one session.
 */
const ReaderLayer = Layer.unwrap(
  Effect.gen(function* readerLayer() {
    const fs = yield* FileSystem.FileSystem;
    const snapshot = yield* Schema.decodeEffect(Schema.fromJsonString(Schema.Unknown))(
      yield* fs.readFileString(path.join(migrationsDirectory, "qti", "snapshot.json")),
    );
    const reader = yield* gCompile.compileServed(Reader, snapshot, Reader.workload);
    const connection = yield* primedConnection(reader);

    return Layer.merge(
      gRuntime.DbLayer.make({ ...connection, login: reader, pool: { kind: "kept", max: 1 } }),
      Layer.succeed(ReaderLogin, reader),
    );
  }),
);

/**
 * The test package as the database holds it, each row named by its item ref's identifier where it
 * stands at an item ref's element, `test identifier`, the elements of each test in document order
 * read from `Node` and named by {@link refs}.
 */
const heldOf = Effect.gen(function* held() {
  const db = yield* gRuntime.Db.open((yield* ReaderLogin).roles.author, {});
  const read = { facts: {}, params: { package: testPackage } } as const;
  const starts = [...(yield* db.workload.refs.once(read))];
  const named = new Map(
    Object.entries(refs).flatMap(([test, written]) =>
      starts
        .filter(({ path: at }) => at === test)
        .map(({ start }) => start)
        .toSorted((a, b) => (a < b ? -1 : a > b ? 1 : 0))
        .map(
          (start, at) =>
            [
              `${test} ${String(start)}`,
              written[at]?.identifier ??
                assert.fail(`${test}: an item ref #${String(at + 1)} it does not write`),
            ] as const,
        ),
    ),
  );
  const nameOf = (test: string, start: bigint): string =>
    `${test} ${named.get(`${test} ${String(start)}`) ?? assert.fail(`${test}: no item ref at ${String(start)}`)}`;

  return {
    deliverable: [...(yield* db.workload.deliverable.once(read))].map(({ path: at }) => at),
    members: [...(yield* db.workload.members.once(read))].map(
      ({ document, item, itemPackage, path: at, start }) =>
        `${nameOf(at, start)} ${item} -> ${itemPackage} ${document}`,
    ),
    refusals: [...(yield* db.workload.refusals.once(read))].map(
      ({ cause, path: at }) => `${at} ${cause}`,
    ),
    targets: [...(yield* db.workload.targets.once(read))].map(
      ({ itemPackage, itemPath, path: at, start }) =>
        `${nameOf(at, start)} -> ${itemPackage} ${itemPath}`,
    ),
    traits: [...(yield* db.workload.traits.once(read))].map(
      ({ path: at, start, trait }) => `${nameOf(at, start)} ${trait}`,
    ),
  };
});

/**
 * The every-relation package's name.
 */
const generated = "irt_every_relation";

/**
 * Each item ref of the every-relation package, `document item`, that names an item of the package,
 * by the href each writes; its item ref outside the package names none.
 */
const generatedTargets = [
  "assembly.xml items/item.xml",
  "section.xml items/item.xml",
  "section.xml items/item2.xml",
  "section.xml items/item3.xml",
] as const;

/**
 * The traits of each item of the every-relation package, by its path, as its document states them.
 */
const generatedTraits: ReadonlyMap<string, readonly string[]> = new Map([
  ["items/item.xml", ["templateProcessing"]],
  ["items/item2.xml", []],
  ["items/item3.xml", []],
]);

/**
 * The every-relation package as the database holds it: each item ref's stored item,
 * `document item`, and each stored trait with its item ref's item, `document item trait`.
 */
const generatedHeldOf = Effect.gen(function* generatedHeld() {
  const db = yield* gRuntime.Db.open((yield* ReaderLogin).roles.author, {});
  const read = { facts: {}, params: { package: generated } } as const;
  const targets = [...(yield* db.workload.targets.once(read))];
  const storedItemOf = (at: string, start: bigint): string =>
    targets.find((target) => target.path === at && target.start === start)?.itemPath ??
    assert.fail(`${at}: a trait at ${String(start)}, where no item ref's item is stored`);

  return {
    targets: targets.map(({ itemPackage, itemPath, path: at }) => {
      assert.strictEqual(itemPackage, generated, `${at} ${itemPath}: an item of its own package`);
      return `${at} ${itemPath}`;
    }),
    traits: [...(yield* db.workload.traits.once(read))].map(
      ({ path: at, start, trait }) => `${at} ${storedItemOf(at, start)} ${trait}`,
    ),
  };
});

describe("qti/item-ref-target.db.test.ts, on the run's database", () => {
  layer(
    Layer.mergeAll(UploaderAppLayer, AuthorAppLayer, NodeServices.layer, memoryMediaStore).pipe(
      Layer.provideMerge(fileDatabaseOf("item_ref_target")),
    ),
    { excludeTestServices: true },
  )("a test that names items of its own package and of another", (it) => {
    it.effect(
      "stores each item ref's item and its traits as the documents state them, each member in its item's package, and delivers the test",
      () =>
        Effect.gen(function* storedAtFounding() {
          const published = yield* importDir(
            yield* scopedPackage(poolEntries),
            StoredName.make(pool),
          );
          assert.strictEqual(published.outcome, "accepted", "the pool");

          const imported = yield* importDir(
            yield* scopedPackage(testEntries),
            StoredName.make(testPackage),
          );
          assert.strictEqual(imported.outcome, "accepted", "the test package, its pool published");

          const held = yield* Effect.provide(heldOf, ReaderLayer);
          const each = Object.entries(refs).flatMap(([test, written]) =>
            written.map(({ identifier, item: [itemPackage, itemPath] }) => ({
              identifier,
              itemPackage,
              itemPath,
              test,
            })),
          );

          assertThat(
            held.targets,
            setOf(
              each.map(
                ({ identifier, itemPackage, itemPath, test }) =>
                  `${test} ${identifier} -> ${itemPackage} ${itemPath}`,
              ),
            ),
            "ItemRefTarget: one row per item ref, the item its href names, the test's own package for a relative href and the pool for a qti-package: one",
          );
          assertThat(
            held.traits,
            setOf(
              each.flatMap(({ identifier, itemPackage, itemPath, test }) =>
                (traitsOf.get(`${itemPackage} ${itemPath}`) ?? []).map(
                  (trait) => `${test} ${identifier} ${trait}`,
                ),
              ),
            ),
            "ItemRefTrait: each item ref's item's traits as its document states them, own and foreign alike",
          );
          assertThat(
            held.members.filter((member) => member.startsWith("test.xml ")),
            setOf(
              refs["test.xml"].map(
                ({ identifier, item: [itemPackage, itemPath] }) =>
                  `test.xml ${identifier} ${identifier} -> ${itemPackage} ${itemPath}`,
              ),
            ),
            "TestMember: test.xml's members, each in its item's own package",
          );
          assertThat(
            held.deliverable,
            setOf(["test.xml", "cat.xml"]),
            "DeliverableTest: the test that names the pool's items, and the adaptive section whose pool is scored, but not the one that pools u",
          );
          assertThat(
            held.refusals,
            setOf(["cat-unscored.xml scoreUndeclared"]),
            "AdaptiveRefusal: the section that pools u, which declares no single float SCORE in its own package",
          );
        }).pipe(Effect.scoped),
    );

    it.effect(
      "stores each item ref's item and its traits for a package the every-relation generator draws",
      () =>
        Effect.gen(function* generatedStored() {
          const imported = yield* importDir(
            yield* scopedPackage(everyRelationPackage({ choices: 3, hotspots: 2, hottexts: 2 })),
            StoredName.make(generated),
          );
          assert.strictEqual(imported.outcome, "accepted", "the every-relation package");

          const held = yield* Effect.provide(generatedHeldOf, ReaderLayer);

          assertThat<Iterable<string>>(
            held.targets,
            multisetOf<string>(generatedTargets),
            "ItemRefTarget: one row per item ref of the bank and the test that names an item of the package, the item its relative href names",
          );
          assertThat(
            held.traits,
            multisetOf(
              generatedTargets.flatMap((target) =>
                (generatedTraits.get(target.split(" ")[1] ?? "") ?? []).map(
                  (trait) => `${target} ${trait}`,
                ),
              ),
            ),
            "ItemRefTrait: each such item ref's item's traits, the first item's template processing",
          );
          assert.isNotEmpty(held.traits, "the generated package stores an ItemRefTrait row");
        }).pipe(Effect.scoped),
    );
  });
});
