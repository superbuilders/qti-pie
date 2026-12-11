/**
 * `importPackages` and the export on a copy of the run's database (design T): a batch stored whole
 * and found stored again, the export giving back each stored text and media file with the manifest
 * derived for a one-document package, which admission takes back to the same texts; a package
 * stored under a name another holds refused naming it; and the bytes one item costs the database,
 * held to a ratchet.
 *
 * Oracles: the packages' own texts (the export of an admitted package is admitted to the same
 * canonical texts and media digests), PostgreSQL's own sizes of `Qti`'s tables, their indexes and
 * TOAST (`pg_total_relation_size`), and design T's estimate of an item's bytes.
 *
 * @module
 */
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
import { importPackages, PackagesRefused } from "#pantry/import/package.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";
import { PackageLocation, readEntries } from "#pantry/package/read.ts";
import type { HeldFile } from "#pantry/package/read.ts";
import { PackagePath } from "#pantry/qti/limits.ts";
import { StoredName } from "#pantry/qti/limits.ts";
import { migrationClientOf } from "#pantry/test/file-database.ts";
import { fixtureNames, materializeCorpus, materializeSpec, specOf } from "#pantry/test/fixtures.ts";
import { asi, base, item, manifestOf, packageOf } from "#pantry/test/probe.ts";
import { fileDatabaseOf } from "#pantry/test/writing-files.ts";

/**
 * The most bytes one stored item may cost the database, heap, indexes and TOAST of every relation
 * of `Qti` together, over the items of this suite's corpus: design T's estimate is 4.3 to 4.8 KB
 * per TimeBack item (design.md §(b)), against 322 KB under the shredded store (DB-SIZING). Measured
 * 3,920 B per item over this suite's 140 fixture items at grizzle 79943d0c (lane T-ADMIT), every
 * relation's pages included; the ratchet is the design's upper estimate.
 */
const itemBytesBudget = 4800;

/**
 * The most bytes one more stored item's facts and grizzle's bookkeeping may cost the database, at
 * the margin, its text aside: the second load of this suite's items under new names, whose texts
 * the store already holds, compacted first (`VACUUM (FULL)`), so no empty page and no dead row
 * counts. Measured 3,620 B per TimeBack item at the margin (lane T-ADMIT, 4,000 items after 1,000,
 * grizzle 79943d0c), most of it the facts' indexes (`declaration_name`'s four), which grizzle's
 * INDEX-BYTES lowers; a ratchet over this suite's measure.
 */
const marginalFactBytesBudget = 4000;

/**
 * The bytes every table of `Qti` holds but `content`'s, compacted first, so the measure counts
 * live rows and their indexes alone.
 */
const factBytes = Effect.flatMap(
  Effect.suspend(() => asOwner("VACUUM (FULL)")),
  () =>
    Effect.map(
      asOwner<{ readonly bytes: string }>(
        "SELECT sum(pg_total_relation_size(c.oid))::text AS bytes FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname = 'qti' AND c.relkind = 'r' AND c.relname <> 'content'",
      ),
      (rows) => Number(rows[0]?.bytes ?? "0"),
    ),
);

/**
 * The bytes every table of `Qti` holds, heap, indexes and TOAST (`pg_total_relation_size`).
 */
const qtiBytes =
  "SELECT sum(pg_total_relation_size(c.oid))::text AS bytes FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname = 'qti' AND c.relkind = 'r'";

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
 * The run's uploader workload, opened once per call.
 */
const uploader = Effect.gen(function* open() {
  const db = yield* gRuntime.Db.open((yield* UploaderLogin).roles.uploader, {});

  return db.workload;
});

/**
 * Admit the packages a directory list holds, each under a name of its own, keeping those admission
 * admits.
 *
 * @param directories - The packages' directories.
 * @param prefix - The names' prefix, so two tests' packages never share a name.
 * @returns The admitted packages, each with its directory.
 */
const admittedOf = (directories: readonly string[], prefix: string) =>
  Effect.gen(function* admitted() {
    const packages: { readonly dir: string; readonly pkg: QtiPackage }[] = [];
    for (const [index, dir] of directories.entries()) {
      const entries = yield* readEntries(PackageLocation.Directory({ path: dir }));
      const exit = yield* Effect.exit(
        admitHeldEntries(entries, StoredName.make(`${prefix}${String(index).padStart(7, "0")}`)),
      );
      if (Exit.isSuccess(exit)) {
        packages.push({ dir, pkg: exit.value });
      }
    }

    return packages;
  });

/**
 * The corpus's and the fixtures' packages that admission admits and the database stores alone,
 * each stored once under the prefix `a`: a fixture that breaks a law of the facts (a binding to an
 * undeclared response, a choice identifier twice) is refused by the database, which a batch holding
 * it would be too.
 *
 * @returns The directories of the packages stored alone.
 */
const storableDirectories = Effect.gen(function* storable() {
  const directories = [
    ...(yield* materializeCorpus()).map(({ dir }) => dir),
    ...(yield* Effect.forEach(fixtureNames, (fixture) => materializeSpec(specOf(fixture)))),
  ];
  const workload = yield* uploader;
  const kept: string[] = [];
  for (const { dir, pkg } of yield* admittedOf(directories, "a")) {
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
      "stores a batch whole, finds it stored again in a resumed batch that stores a new package, and exports each package back to the texts and media it stored",
      () =>
        Effect.gen(function* roundTrip() {
          const packages = (yield* admittedOf(yield* storableDirectories, "q")).map(
            ({ pkg }) => pkg,
          );
          assert.isAbove(packages.length, 20, "the corpus admits packages to store");
          const batch = nonEmptyOf(packages);
          const workload = yield* uploader;

          const first = yield* importPackages(workload, batch);
          assert.deepStrictEqual(
            first.map(({ outcome }) => outcome),
            batch.map(() => "accepted"),
          );
          const fresh = yield* admitHeldEntries(
            packageOf({ ...base, "item.xml": item.replace("Pick one.", "Pick one again.") }),
            StoredName.make("q9999999"),
          );
          const again = yield* importPackages(workload, [...batch, fresh]);
          assert.deepStrictEqual(
            again.map(({ outcome, package: pkg }) => `${pkg} ${outcome}`),
            [...batch.map(({ name: stored }) => `${stored} unchanged`), "q9999999 accepted"],
            "a resumed batch of stored packages and a new one stores the new one alone",
          );

          for (const pkg of packages) {
            const entries = yield* exportEntries(pkg.name, boundBy(caseSla));
            const files: HeldFile[] = entries.map(({ bytes, path }) => ({
              bytes,
              kind: path === "imsmanifest.xml" ? "manifest" : "file",
              path: PackagePath.make(path),
            }));
            const back = yield* admitHeldEntries(files, pkg.name);
            assert.deepStrictEqual(storedOf(back), storedOf(pkg), pkg.name);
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
          const items = yield* Effect.forEach(
            [
              ["b0000001", "response-mapped.xml"],
              ["b0000002", "template.xml"],
            ] as const,
            ([name, file]) =>
              admitHeldEntries(
                packageOf({ ...base, "images/sign.png": "png", "item.xml": fixture(file) }),
                StoredName.make(name),
              ),
          );
          const refs = items.map(
            (pkg, at) =>
              `<qti-assessment-item-ref identifier="i${String(at)}" href="qti-package:${pkg.name}/item.xml"/>`,
          );
          const testPackage = yield* admitHeldEntries(
            packageOf({
              "imsmanifest.xml": manifestOf(
                '<resource identifier="RT" type="imsqti_test_xmlv3p0" href="test.xml"><file href="test.xml"/></resource>',
              ),
              "test.xml": `<qti-assessment-test xmlns="${asi}" identifier="T" title="T"><qti-test-part identifier="P" navigation-mode="linear" submission-mode="individual"><qti-assessment-section identifier="S" title="S" visible="true">${refs.join("")}</qti-assessment-section></qti-test-part></qti-assessment-test>`,
            }),
            StoredName.make("b0000003"),
          );
          const stated = yield* importPackages(workload, [testPackage, ...items]);
          assertThat(
            stated.map(({ outcome, package: pkg }) => `${pkg} ${outcome}`),
            multisetOf(["b0000001 accepted", "b0000002 accepted", "b0000003 accepted"]),
          );

          const broken = yield* admitHeldEntries(
            packageOf({
              ...base,
              "item.xml": item.replace(
                'response-identifier="RESPONSE"',
                'response-identifier="UNDECLARED"',
              ),
            }),
            StoredName.make("b0000004"),
          );
          const sound = yield* admitHeldEntries(
            packageOf({ ...base, "item.xml": item.replace("Pick one.", "Pick one now.") }),
            StoredName.make("b0000005"),
          );
          const exit = yield* Effect.exit(importPackages(workload, [sound, broken]));
          assert.deepStrictEqual(refusedPackagesOf(exit), ["b0000004"]);

          const alone = yield* importPackages(workload, [sound]);
          assert.deepStrictEqual(
            alone.map(({ outcome }) => outcome),
            ["accepted"],
            "the refused batch stored none of its packages",
          );
        }).pipe(bounded),
    );

    suite.effect("refuses another package under a stored name, naming it", () =>
      Effect.gen(function* refused() {
        const workload = yield* uploader;
        const stored = yield* admitHeldEntries(packageOf(base), StoredName.make("r0000001"));
        yield* importPackages(workload, [stored]);
        const other = yield* admitHeldEntries(
          packageOf({ ...base, "item.xml": item.replace("Pick one.", "Pick another.") }),
          StoredName.make("r0000001"),
        );
        const exit = yield* Effect.exit(importPackages(workload, [other]));
        assert.deepStrictEqual(refusedPackagesOf(exit), ["r0000001"]);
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
          const pkg = yield* admitHeldEntries(
            packageOf({ ...base, "item.xml": operated }),
            StoredName.make("o0000001"),
          );
          const stored = yield* importPackages(workload, [pkg]);
          assert.deepStrictEqual(
            stored.map(({ outcome }) => outcome),
            ["accepted"],
          );
          const ranks = yield* asOwner<{ readonly rank: string }>(
            "SELECT rank::text FROM qti.custom_operator_operand WHERE package = 'o0000001' ORDER BY rank",
          );
          assert.deepStrictEqual(
            ranks.map(({ rank }) => rank),
            ["1", "2"],
            "QTI 3.0.1 §5.37: the operator's two expressions, ranked from 1 as the registry numbers its slots",
          );
        }).pipe(bounded),
    );
    suite.effect(
      "stores an item in at most the bytes the ratchet allows, heap, indexes and TOAST",
      () =>
        Effect.gen(function* bytes() {
          const sizeOf = () =>
            asOwner<{ readonly bytes: string }>(qtiBytes).pipe(
              Effect.map((rows) => Number(rows[0]?.bytes ?? "0")),
            );
          const before = yield* sizeOf();
          const items = (yield* admittedOf(yield* storableDirectories, "s"))
            .map(({ pkg }) => pkg)
            .filter(
              (pkg) =>
                pkg.documents.length > 0 && pkg.documents.every(({ root }) => root === "item"),
            );
          const count = items.reduce((sum, pkg) => sum + pkg.documents.length, 0);
          assert.isAbove(count, 5, "the corpus admits items to size");
          yield* importPackages(yield* uploader, nonEmptyOf(items));
          const perItem = ((yield* sizeOf()) - before) / count;
          yield* Effect.logInfo("bytes per item", { count, perItem });
          assert.isAtMost(
            perItem,
            itemBytesBudget,
            `${String(count)} items cost ${perItem.toFixed(0)} B each`,
          );
          const facts = yield* factBytes;
          const again = (yield* admittedOf(yield* storableDirectories, "t"))
            .map(({ pkg }) => pkg)
            .filter(
              (pkg) =>
                pkg.documents.length > 0 && pkg.documents.every(({ root }) => root === "item"),
            );
          yield* importPackages(yield* uploader, nonEmptyOf(again));
          const marginal = ((yield* factBytes) - facts) / count;
          yield* Effect.logInfo("marginal fact bytes per item", { count, marginal });
          assert.isAtMost(
            marginal,
            marginalFactBytesBudget,
            `${String(count)} items' facts cost ${marginal.toFixed(0)} B each at the margin`,
          );
        }).pipe(bounded),
    );
  });
});
