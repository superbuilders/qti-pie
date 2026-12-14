/**
 * `importPackages` and the export on a copy of the run's database (design T): a batch stored whole
 * and found stored again, the export giving back each stored text and media file with the manifest
 * derived for a one-document package, which admission takes back to the same texts and so the same
 * name; one content imported twice, one package, the second import inserting nothing, and a batch
 * holding it twice writing it once; and the bytes one item costs the database, held to a ratchet.
 *
 * Oracles: the packages' own texts (the export of an admitted package is admitted to the same
 * canonical texts and media digests), and PostgreSQL's own size of each row `Qti`'s tables and
 * indexes store (`pg_column_size`, `#pantry/test/stored-bytes.ts`), a function of the rows alone,
 * never of the pages their arrival filled.
 *
 * @module
 */
import type * as g from "@bjornpagen/grizzle";
import { readFileSync } from "node:fs";
import nodePath from "node:path";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { assert, layer } from "@effect/vitest";
import { Array as Arr, Effect, Exit, Layer, Option } from "effect";
import type { Client } from "pg";
import { describe } from "vitest";
import { FileDatabase } from "#pantry/db/connection.ts";
import { AuthorAppLayer, UploaderAppLayer } from "#pantry/db/layer.ts";
import { UploaderLogin } from "#pantry/db/served.ts";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { exportEntries } from "#pantry/export/package.ts";
import { boundBy } from "#pantry/db/deadline.ts";
import { bounded, caseSla } from "#pantry/test/deadline.ts";
import { admitHeldEntries } from "#pantry/import/admit.ts";
import type { QtiPackage } from "#pantry/import/admit.ts";
import { packageNameOf, textDigestOf } from "#pantry/import/extract.ts";
import {
  importAdmittedThrough,
  importCallsOf,
  importPackages,
  PackagesRefused,
} from "#pantry/import/package.ts";
import { admitPackage } from "#pantry/import/program.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";
import { PackageLocation, readEntries } from "#pantry/package/read.ts";
import type { HeldFile } from "#pantry/package/read.ts";
import { nameHexOf, PackagePath } from "#pantry/qti/limits.ts";
import { migrationClientOf } from "#pantry/test/file-database.ts";
import { grownBy, storedBytesOf } from "#pantry/test/stored-bytes.ts";
import type { RelationBytes } from "#pantry/test/stored-bytes.ts";
import { fixtureNames, materializeCorpus, materializeSpec, specOf } from "#pantry/test/fixtures.ts";
import { asi, base, item, manifestOf, packageOf } from "#pantry/test/probe.ts";
import { fileDatabaseOf } from "#pantry/test/writing-files.ts";

/**
 * The most bytes one stored item may cost `Qti`, every table's rows and every index's entries,
 * `content`'s among them, as `#pantry/test/stored-bytes.ts` measures them (`pg_column_size` of each
 * stored row, never a relation's pages): over the items of this suite's corpus, every text already
 * held, each item's facts stored again under another name, in one batch. Measured 540,636 B over
 * 141 items, 3,834.30 B each, the same to the byte, relation by relation, in three runs side by
 * side on the shared server, at release F's base (ruvznqzy, grizzle e09f6a89, lane RATCHET); the
 * budget is that measure, whole. Lower it when the measure moves.
 */
const itemBytesBudget = 540_636 / 141;

/**
 * The most bytes one more stored item's facts and grizzle's bookkeeping may cost `Qti` at the
 * margin, its text aside: the second load of this suite's items under new names, whose texts the
 * store already holds, measured as {@link itemBytesBudget} is over every relation but `content`
 * and its indexes. Measured 540,636 B over 141 items, 3,834.30 B each, the same to the byte in
 * three runs side by side, at release F's base (ruvznqzy, grizzle e09f6a89, lane RATCHET): the
 * item's measure, since neither load writes a text, which the item's budget would count and this
 * one leaves out. Most of it is the facts' indexes (`declaration_name`'s four), which grizzle's
 * INDEX-BYTES lowers; a ratchet over this suite's measure.
 */
const marginalFactBytesBudget = 540_636 / 141;

/**
 * Run `statement` as the owner of the file's database.
 *
 * @param statement - The SQL.
 * @returns Its rows.
 */
const asOwner = <Row extends object>(statement: string) =>
  Effect.gen(function* ownerQuery() {
    const database = Option.getOrThrow(yield* FileDatabase);

    return yield* Effect.acquireUseRelease(
      migrationClientOf(database).pipe(
        Effect.tap((client) => Effect.promise(() => client.connect())),
      ),
      (client: Client) =>
        Effect.map(
          Effect.promise(() => client.query<Row>(statement)),
          ({ rows }) => rows,
        ),
      (client) => Effect.promise(() => client.end()),
    );
  });

/**
 * Measure `Qti`'s every table and index by its stored rows (`#pantry/test/stored-bytes.ts`), as
 * the owner of the file's database.
 */
const qtiBytes = storedBytesOf(asOwner, "qti");

/**
 * Total a measure's or a difference's bytes.
 *
 * @param relations - The relations.
 * @returns Their bytes, summed.
 */
const totalOf = (relations: Iterable<RelationBytes>): number =>
  Arr.reduce(Arr.fromIterable(relations), 0, (sum, { bytes }) => sum + bytes);

/**
 * The run's uploader workload, opened once per call.
 */
const uploader = Effect.gen(function* open() {
  const db = yield* gRuntime.Db.open((yield* UploaderLogin).roles.uploader, {});

  return db.workload;
});

/**
 * Admit the packages a directory list holds, keeping those admission admits.
 *
 * @param directories - The packages' directories.
 * @returns The admitted packages, each with its directory.
 */
const admittedOf = (directories: readonly string[]) =>
  Effect.gen(function* admitted() {
    const packages: { readonly dir: string; readonly pkg: QtiPackage }[] = [];
    for (const dir of directories) {
      const entries = yield* readEntries(PackageLocation.Directory({ path: dir }));
      const exit = yield* Effect.exit(admitHeldEntries(entries));
      if (Exit.isSuccess(exit)) {
        packages.push({ dir, pkg: exit.value });
      }
    }

    return packages;
  });

/**
 * The corpus's and the fixtures' package directories.
 */
const packageDirectories = Effect.gen(function* directories() {
  return [
    ...(yield* materializeCorpus()).map(({ dir }) => dir),
    ...(yield* Effect.forEach(fixtureNames, (fixture) => materializeSpec(specOf(fixture)))),
  ];
});

/**
 * The corpus's and the fixtures' packages that admission admits and the database stores alone,
 * each stored once, alone: a fixture that breaks a law of the facts (a binding to an
 * undeclared response, a choice identifier twice) is refused by the database, which a batch holding
 * it would be too.
 *
 * @returns The directories of the packages stored alone.
 */
const storableDirectories = Effect.gen(function* storable() {
  const directories = yield* packageDirectories;
  const workload = yield* uploader;
  const kept: string[] = [];
  for (const { dir, pkg } of yield* admittedOf(directories)) {
    if (Exit.isSuccess(yield* Effect.exit(importPackages(workload, [pkg])))) {
      kept.push(dir);
    }
  }

  return kept;
});

/**
 * A package's stored texts and media, as admission keeps them: each document's path and canonical
 * text, each media entry's path and digest.
 *
 * @param pkg - The package.
 * @returns Its texts and media, sorted by path.
 */
const storedOf = (pkg: QtiPackage) => ({
  documents: pkg.documents
    .map(({ path, text }): readonly [string, string] => [path, text])
    .toSorted(([left], [right]) => (left < right ? -1 : 1)),
  media: pkg.media
    .map(({ digest, path }): readonly [string, string] => [path, digest.toHex()])
    .toSorted(([left], [right]) => (left < right ? -1 : 1)),
});

/**
 * A package's name's hex, the name its content gives it.
 *
 * @param pkg - The package.
 * @returns Its name's hex.
 */
const hexOf = (pkg: QtiPackage): string => nameHexOf(packageNameOf(pkg));

/**
 * A `bytea` literal of SQL for a package's name, as a query of the owner's names it.
 *
 * @param name - The name.
 * @returns The literal.
 */
const nameLiteral = (name: g.Sha256): string => `'\\x${nameHexOf(name)}'::bytea`;

/**
 * Hold a list to having a member, as a batch needs one.
 *
 * @param items - The list.
 * @returns It, held non-empty; the test fails where it is empty.
 */
const nonEmptyOf = <A>(items: readonly A[]): Arr.NonEmptyReadonlyArray<A> =>
  Arr.isReadonlyArrayNonEmpty(items) ? items : assert.fail("the corpus admits nothing to store");

/**
 * The packages a refused import names: a `PackagesRefused`'s, or the test fails naming what else
 * the import did.
 *
 * @param exit - The import's exit.
 * @returns The packages the refusal names.
 */
const refusedPackagesOf = <A, E extends { readonly _tag: string }>(
  exit: Exit.Exit<A, E>,
): readonly string[] => {
  if (Exit.isSuccess(exit)) {
    return assert.fail("the import stored the batch");
  }

  const failure = exit.cause.reasons.find((reason) => reason._tag === "Fail");
  if (failure?._tag !== "Fail" || !(failure.error instanceof PackagesRefused)) {
    return assert.fail(String(exit));
  }

  return failure.error.packages;
};

describe("import/package.db.test.ts, on a copy of the run's database", () => {
  layer(
    Layer.mergeAll(UploaderAppLayer, AuthorAppLayer, NodeServices.layer, memoryMediaStore).pipe(
      Layer.provideMerge(fileDatabaseOf("package")),
    ),
    { excludeTestServices: true },
  )("importPackages and the export", (suite) => {
    suite.effect(
      "finds a batch of the packages stored alone stored, stores a new one beside them in a resumed batch, and exports each package back to the texts and media it stored, and so to its name",
      () =>
        Effect.gen(function* roundTrip() {
          const packages = (yield* admittedOf(yield* storableDirectories)).map(({ pkg }) => pkg);
          assert.isAbove(packages.length, 20, "the corpus admits packages to store");
          const batch = nonEmptyOf(packages);
          const workload = yield* uploader;

          const first = yield* importPackages(workload, batch);
          assert.deepStrictEqual(
            first.map(({ outcome, package: name }) => `${nameHexOf(name)} ${outcome}`),
            batch.map((pkg) => `${hexOf(pkg)} unchanged`),
            "each package stored alone is its content's name, which a batch of the same contents finds stored",
          );
          const fresh = yield* admitHeldEntries(
            packageOf({ ...base, "item.xml": item.replace("Pick one.", "Pick one again.") }),
          );
          const again = yield* importPackages(workload, [...batch, fresh]);
          assert.deepStrictEqual(
            again.map(({ outcome, package: name }) => `${nameHexOf(name)} ${outcome}`),
            [...batch.map((pkg) => `${hexOf(pkg)} unchanged`), `${hexOf(fresh)} accepted`],
            "a resumed batch of stored packages and a new one stores the new one alone",
          );

          for (const pkg of packages) {
            const entries = yield* exportEntries(packageNameOf(pkg), boundBy(caseSla));
            const files: HeldFile[] = entries.map(({ bytes, path }) => ({
              bytes,
              kind: path === "imsmanifest.xml" ? "manifest" : "file",
              path: PackagePath.make(path),
            }));
            const back = yield* admitHeldEntries(files);
            assert.deepStrictEqual(storedOf(back), storedOf(pkg), hexOf(pkg));
            assert.strictEqual(hexOf(back), hexOf(pkg), "the export reads back under its name");
          }
        }).pipe(bounded),
    );

    suite.effect(
      "stores a test with the items it names by qti-package: in one batch, stating each member's traits as its item's, and refuses a batch with one broken package, naming it and storing none",
      () =>
        Effect.gen(function* batched() {
          const workload = yield* uploader;
          const fixture = (file: string) =>
            readFileSync(
              nodePath.join(
                import.meta.dirname,
                "..",
                "test",
                "fixtures",
                "processing",
                "valid",
                file,
              ),
              "utf8",
            );
          const items = yield* Effect.forEach(["response-mapped.xml", "template.xml"], (file) =>
            admitHeldEntries(
              packageOf({ ...base, "images/sign.png": "png", "item.xml": fixture(file) }),
            ),
          );
          const refs = items.map(
            (pkg, at) =>
              `<qti-assessment-item-ref identifier="i${String(at)}" href="qti-package:${hexOf(pkg)}/item.xml"/>`,
          );
          const testPackage = yield* admitHeldEntries(
            packageOf({
              "imsmanifest.xml": manifestOf(
                '<resource identifier="RT" type="imsqti_test_xmlv3p0" href="test.xml"><file href="test.xml"/></resource>',
              ),
              "test.xml": `<qti-assessment-test xmlns="${asi}" identifier="T" title="T"><qti-test-part identifier="P" navigation-mode="linear" submission-mode="individual"><qti-assessment-section identifier="S" title="S" visible="true">${refs.join("")}</qti-assessment-section></qti-test-part></qti-assessment-test>`,
            }),
          );
          const stated = yield* importPackages(workload, [testPackage, ...items]);
          assertThat(
            stated.map(({ outcome, package: name }) => `${nameHexOf(name)} ${outcome}`),
            multisetOf([testPackage, ...items].map((pkg) => `${hexOf(pkg)} accepted`)),
          );

          const broken = yield* admitHeldEntries(
            packageOf({
              ...base,
              "item.xml": item.replace(
                'response-identifier="RESPONSE"',
                'response-identifier="UNDECLARED"',
              ),
            }),
          );
          const sound = yield* admitHeldEntries(
            packageOf({ ...base, "item.xml": item.replace("Pick one.", "Pick one now.") }),
          );
          const exit = yield* Effect.exit(importPackages(workload, [sound, broken]));
          assert.deepStrictEqual(refusedPackagesOf(exit), [hexOf(broken)]);

          const alone = yield* importPackages(workload, [sound]);
          assert.deepStrictEqual(
            alone.map(({ outcome }) => outcome),
            ["accepted"],
            "the refused batch stored none of its packages",
          );
        }).pipe(bounded),
    );

    suite.effect(
      "imports one content as one package: again, unchanged and inserting nothing; twice in a batch, written once and reported twice; another content, another package",
      () =>
        Effect.gen(function* once() {
          const workload = yield* uploader;
          const packages = () =>
            Effect.map(
              asOwner<{ readonly count: string }>(
                "SELECT count(*)::text AS count FROM qti.package",
              ),
              (rows) => Number(rows[0]?.count ?? "0"),
            );
          const stored = yield* admitHeldEntries(
            packageOf({ ...base, "item.xml": item.replace("Pick one.", "Pick one once.") }),
          );
          const before = yield* packages();
          const first = yield* importPackages(workload, [stored]);
          const bytes = yield* qtiBytes;
          const second = yield* importPackages(workload, [stored]);
          assert.deepStrictEqual(
            [...first, ...second].map(
              ({ outcome, package: name }) => `${nameHexOf(name)} ${outcome}`,
            ),
            [`${hexOf(stored)} accepted`, `${hexOf(stored)} unchanged`],
          );
          assert.deepStrictEqual(
            grownBy(bytes, yield* qtiBytes),
            [],
            "the second import of one content inserts nothing",
          );

          const twice = yield* admitHeldEntries(
            packageOf({ ...base, "item.xml": item.replace("Pick one.", "Pick one twice.") }),
          );
          const batch = yield* importPackages(workload, [twice, twice]);
          assert.deepStrictEqual(
            batch.map(({ outcome, package: name }) => `${nameHexOf(name)} ${outcome}`),
            [`${hexOf(twice)} accepted`, `${hexOf(twice)} accepted`],
          );
          assert.notStrictEqual(hexOf(twice), hexOf(stored), "another content, another name");
          assert.strictEqual((yield* packages()) - before, 2, "two contents, two packages");
        }).pipe(bounded),
    );

    suite.effect(
      "stores a custom operator of two operands, ranked 1 and 2, with no misfit of the operand laws",
      () =>
        Effect.gen(function* twoOperands() {
          const workload = yield* uploader;
          const operated = item.replace(
            "<qti-response-processing>",
            '<qti-response-processing><qti-set-outcome-value identifier="SCORE"><qti-custom-operator class="c" definition="https://example.org/operators/c"><qti-variable identifier="RESPONSE"/><qti-base-value base-type="float">1</qti-base-value></qti-custom-operator></qti-set-outcome-value>',
          );
          const pkg = yield* admitHeldEntries(packageOf({ ...base, "item.xml": operated }));
          const stored = yield* importPackages(workload, [pkg]);
          assert.deepStrictEqual(
            stored.map(({ outcome }) => outcome),
            ["accepted"],
          );
          const ranks = yield* asOwner<{ readonly rank: string }>(
            `SELECT rank::text FROM qti.custom_operator_operand WHERE package = ${nameLiteral(packageNameOf(pkg))} ORDER BY rank`,
          );
          assert.deepStrictEqual(
            ranks.map(({ rank }) => rank),
            ["1", "2"],
            "QTI 3.0.1 §5.37: the operator's two expressions, ranked from 1 as the registry numbers its slots",
          );
        }).pipe(bounded),
    );
  });

  layer(
    Layer.mergeAll(UploaderAppLayer, NodeServices.layer, memoryMediaStore).pipe(
      Layer.provideMerge(fileDatabaseOf("package_bytes")),
    ),
    { excludeTestServices: true },
  )("an item's bytes", (suite) => {
    suite.effect(
      "stores an item in at most the bytes the ratchet allows, its rows and index entries, and its facts again under another name in at most the marginal ratchet's",
      () =>
        Effect.gen(function* bytes() {
          const workload = yield* uploader;
          const items = (yield* admittedOf(yield* packageDirectories))
            .map(({ pkg }) => pkg)
            .filter(
              (pkg) =>
                pkg.documents.length > 0 && pkg.documents.every(({ root }) => root === "item"),
            );
          /**
           * Each item stored once, alone, the ones the database refuses left out (a fixture that
           * breaks a law of the facts), as `storableDirectories` judges them, so every text is held
           * before the measure: an item's cost is its facts,
           * its package's rows and the bookkeeping of one batch, its text a row the store shares
           * by digest. The measure stores each item's facts again under another name, in one
           * batch, as a load writes them.
           */
          const stored = yield* Effect.filter(items, (pkg) =>
            Effect.map(Effect.exit(importPackages(workload, [pkg])), Exit.isSuccess),
          );
          const count = stored.reduce((sum, pkg) => sum + pkg.documents.length, 0);
          assert.isAbove(count, 5, "the corpus admits items to size");
          const before = yield* qtiBytes;
          const renamed = yield* Effect.forEach(stored, (pkg) =>
            Effect.map(admitPackage(pkg, textDigestOf(`item ${hexOf(pkg)}`)), (program) => ({
              program,
              source: pkg,
            })),
          );
          yield* importAdmittedThrough(importCallsOf(workload), nonEmptyOf(renamed));
          const facts = yield* qtiBytes;
          const grown = grownBy(before, facts);
          const perItem = totalOf(grown) / count;
          yield* Effect.logInfo("bytes per item", {
            bytes: totalOf(grown),
            count,
            perItem,
            relations: Object.fromEntries(
              grown.map(({ bytes: size, relation }) => [relation, size]),
            ),
          });
          assert.isAtMost(
            perItem,
            itemBytesBudget,
            `${String(count)} items cost ${perItem.toFixed(0)} B each`,
          );

          const again = yield* Effect.forEach(stored, (pkg) =>
            Effect.map(admitPackage(pkg, textDigestOf(`again ${hexOf(pkg)}`)), (program) => ({
              program,
              source: pkg,
            })),
          );
          const restated = yield* importAdmittedThrough(importCallsOf(workload), nonEmptyOf(again));
          assert.isTrue(
            restated.every(({ outcome }) => outcome === "accepted"),
            "each item's facts are stored again under its other name",
          );
          const restatedGrown = grownBy(facts, yield* qtiBytes).filter(
            ({ table }) => table !== "content",
          );
          const marginal = totalOf(restatedGrown) / count;
          yield* Effect.logInfo("marginal fact bytes per item", {
            bytes: totalOf(restatedGrown),
            count,
            marginal,
            relations: Object.fromEntries(
              restatedGrown.map(({ bytes: size, relation }) => [relation, size]),
            ),
          });
          assert.isAtMost(
            marginal,
            marginalFactBytesBudget,
            `${String(count)} items' facts cost ${marginal.toFixed(0)} B each at the margin`,
          );
        }).pipe(bounded),
    );
  });
});
