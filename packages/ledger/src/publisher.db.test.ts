/**
 * The publisher's login is the one door a package is published through wherever the ledger is
 * installed (`#ledger/publication.ts` publisherOf), on the run's result database, with PostgreSQL
 * as the oracle: its one call writes a package's rows and its compile's verdicts in one
 * transaction, so the verdicts the delivery serves by are there; the same package again under its
 * name is `unchanged`; pantry's `UploaderApp`, installed in the same database, publishes the
 * package's rows alone through `insertPackageWrite`, which the ledger's "Compiled at publication"
 * refuses as a law of a level above the uploader's (`refused` of kind `above`), so the rows of a
 * package never stand without their verdicts; and the publisher's role holds no UPDATE, DELETE or
 * TRUNCATE on any table or view of the installation, as the server's catalog reports
 * (`has_table_privilege`), while the suite's role, the control, holds some.
 *
 * @module
 */
import type * as g from "@bjornpagen/grizzle";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { randomBytes } from "node:crypto";
import * as gCompile from "@bjornpagen/grizzle/compile";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { assert, describe, layer } from "@effect/vitest";
import { admitPackage } from "@qti-pie/pantry/import/program.ts";
import { readPackageInMemory } from "@qti-pie/pantry/test/admission.ts";
import { PackageLocation } from "@qti-pie/pantry/package/read.ts";
import { packageNameOf } from "@qti-pie/pantry/import/extract.ts";
import { resultUploader } from "#ledger/test/result-installations.ts";
import { migrationClientOf } from "@qti-pie/pantry/test/file-database.ts";
import { Array as Arr, ConfigProvider, Effect, FileSystem, Option, Result, Schema } from "effect";
import { publishInputOf } from "#ledger/publication.ts";
import { rubricDigestOf } from "#ledger/rubrics.ts";
import type { PublishedRubric } from "#ledger/rubrics.ts";
import {
  resultDatabaseOf,
  resultMigrations,
  resultSettingsOf,
} from "#ledger/test/result-database.ts";
import { ResultPublisher, ResultSuite } from "#ledger/test/result-level.ts";
import {
  workerPool,
  onPublisherSession,
  runDatabase,
  suiteLayerOf,
  SuiteLogin,
} from "#ledger/test/result-suite.ts";

/**
 * The file's copy of the result database (`#ledger/test/result-suite.ts` ResultFile).
 */
const copy = "publisher";

/**
 * This run's packages' label prefix, written into each case's item, so a replay of the file meets
 * no package of an earlier run: a package's name is its content's digest.
 */
const name = `publisher-${randomBytes(6).toString("hex")}`;

/**
 * The item's document, at the package's root.
 */
const ITEM = "choice.xml";

/**
 * A choice whose processing `@qti-pie/processing` compiles: one `CompileVerdict` row, `compiled`.
 * Its title is the case's label, so each case's package is a content, and a name, of its own.
 *
 * @param label - The case's label for its package.
 * @returns The item's document.
 */
const itemXmlOf = (label: string) => `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="choice" title="${label}" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/><qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">A</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice></qti-choice-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/></qti-assessment-item>`;

/**
 * The manifest of a package of the one item.
 *
 * @param pkg - The case's label for its package, its manifest's identifier.
 * @returns The manifest.
 */
const manifestXmlOf = (pkg: string) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${pkg}"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="item" type="imsqti_item_xmlv3p0" href="${ITEM}"><file href="${ITEM}"/></resource></resources></manifest>`;

/**
 * The package of the one item, read from a folder of the scope's.
 *
 * @param pkg - The case's label for its package, its item's title.
 * @returns The read package.
 */
const readOf = (pkg: string) =>
  Effect.gen(function* readOne() {
    const fs = yield* FileSystem.FileSystem;
    const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${pkg}-` });
    yield* fs.writeFileString(`${dir}/imsmanifest.xml`, manifestXmlOf(pkg));
    yield* fs.writeFileString(`${dir}/${ITEM}`, itemXmlOf(pkg));

    return yield* readPackageInMemory(PackageLocation.Directory({ path: dir }));
  });

/**
 * `query` on the file's copy of the result database, as the lane's migration identity, which owns
 * every schema of the installation: what the server itself holds, read past every login.
 *
 * @param query - The statement.
 * @param params - Its parameters.
 * @returns Its rows.
 */
const asOwner = <Row extends Record<string, unknown>>(query: string, params: readonly unknown[]) =>
  Effect.acquireUseRelease(
    migrationClientOf(`${resultDatabaseOf(runDatabase)}_${copy}`).pipe(
      Effect.provide(
        ConfigProvider.layer(
          ConfigProvider.fromUnknown(resultSettingsOf(process.env, runDatabase)),
        ),
      ),
      Effect.tap((client) => Effect.promise(() => client.connect())),
    ),
    (client) => Effect.promise(() => client.query<Row>(query, [...params])),
    (client) => Effect.promise(() => client.end()),
  ).pipe(Effect.map(({ rows }) => rows));

/**
 * The verdict rows the server holds under a package's name, by path, read from the verdicts' table
 * of whatever schema holds it.
 *
 * @param pkg - The package's name.
 * @returns Each verdict's path.
 */
const storedVerdictsOf = (pkg: g.Sha256) =>
  Effect.gen(function* storedVerdicts() {
    const [table] = yield* asOwner<{ table: string }>(
      "SELECT format('%I.%I', n.nspname, c.relname) AS table FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relkind IN ('r', 'p') AND c.relname = $1",
      ["compile_verdict"],
    );
    const found = Option.getOrThrowWith(
      Option.fromUndefinedOr(table),
      () => new Error("the installation holds no table compile_verdict"),
    );
    const rows = yield* asOwner<{ path: string }>(
      `SELECT path FROM ${found.table} WHERE package = $1 ORDER BY path`,
      [Buffer.from(pkg)],
    );

    return rows.map(({ path }) => path);
  });

/**
 * The installation's tables and views a role holds a privilege on, by `has_table_privilege`, as
 * `schema.relation`, in order.
 *
 * @param role - The PostgreSQL role.
 * @param privilege - The privileges, comma-separated, any of which counts.
 * @returns The relations.
 */
const privilegedOf = (role: string, privilege: string) =>
  Effect.map(
    asOwner<{ relation: string }>(
      "SELECT format('%s.%s', n.nspname, c.relname) AS relation FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relkind IN ('r', 'p', 'v', 'm', 'f') AND n.nspname NOT IN ('pg_catalog', 'information_schema') AND n.nspname NOT LIKE 'pg\\_%' AND has_table_privilege($1, c.oid, $2) ORDER BY 1",
      [role, privilege],
    ),
    (rows) => rows.map(({ relation }) => relation),
  );

/**
 * Pantry's uploader login, compiled from the run's snapshot as the suite's are (`compileServed`).
 */
const uploaderServed = Effect.gen(function* uploader() {
  const fs = yield* FileSystem.FileSystem;
  const snapshot = yield* Schema.decodeEffect(Schema.fromJsonString(Schema.Unknown))(
    yield* fs.readFileString(`${resultMigrations}/qti/snapshot.json`),
  );

  return yield* gCompile.compileServed(resultUploader, snapshot, resultUploader.workload);
});

describe("the publisher's login, the one door", () => {
  layer(suiteLayerOf(copy), { excludeTestServices: true })((it) => {
    it.effect(
      "publishes a package and its verdicts in one call, and the same package again unchanged",
      () =>
        Effect.scoped(
          onPublisherSession(
            Effect.gen(function* publishTwice() {
              const { publisher } = yield* SuiteLogin;
              const pkg = `${name}-door`;
              const db = yield* gRuntime.Db.open(publisher.roles.publisher, {});
              const read = yield* readOf(pkg);
              const named = packageNameOf(read);
              const { input } = yield* publishInputOf(read, db.workload, []);

              assert.deepStrictEqual(
                yield* storedVerdictsOf(named),
                [],
                `${pkg}: no verdict before`,
              );

              const first = yield* db.workload.publish.once(input);
              assert.strictEqual(first._tag, "accepted", `${pkg}: published`);
              assert.deepStrictEqual(
                yield* storedVerdictsOf(named),
                [ITEM],
                `${pkg}: the item's verdict is stored by the call that founded the package`,
              );

              const again = yield* db.workload.publish.once(input);
              assert.strictEqual(again._tag, "unchanged", `${pkg}: the same package again`);
              assert.deepStrictEqual(yield* storedVerdictsOf(named), [ITEM], `${pkg}: still one`);
            }),
          ),
        ).pipe(bounded),
    );

    it.effect(
      "publishes a rubric version beside the package that carries it, a retired model among any, again unchanged beside another package, and refuses it carried again with other content",
      () =>
        Effect.scoped(
          onPublisherSession(
            Effect.gen(function* publishRubric() {
              const { publisher } = yield* SuiteLogin;
              const db = yield* gRuntime.Db.open(publisher.roles.publisher, {});
              const family = `f${randomBytes(4).toString("hex")}`;
              const rubric: PublishedRubric = {
                caps: [],
                combine: { kind: "weighted", weights: new Map([["ideas", 1]]) },
                criteria: [{ criterion: "ideas", top: 2 }],
                family,
                model: "openai/gpt-4-0314",
                text: { body: "Judge the ideas and the conventions.", form: "criteria" },
                version: 1n,
              };
              const publishedWith = (pkg: string, rubrics: readonly PublishedRubric[]) =>
                Effect.flatMap(
                  Effect.flatMap(readOf(pkg), (read) => publishInputOf(read, db.workload, rubrics)),
                  ({ input }) => Effect.result(db.workload.publish.once(input)),
                );

              const first = yield* publishedWith(`${name}-rubric-a`, [rubric]);
              assert.isTrue(
                Result.isSuccess(first) && first.success._tag === "accepted",
                "the first package carrying the version, its model retired, is published",
              );
              const [table] = yield* asOwner<{ table: string }>(
                "SELECT format('%I.%I', n.nspname, c.relname) AS table FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relkind IN ('r', 'p') AND c.relname = $1",
                ["rubric_version"],
              );
              const stored = yield* asOwner<{ model: string }>(
                `SELECT model FROM ${Option.getOrThrow(Option.fromUndefinedOr(table)).table} WHERE family = $1`,
                [family],
              );
              assert.deepStrictEqual(stored, [{ model: rubric.model }], "the version, its model");

              const second = yield* publishedWith(`${name}-rubric-b`, [rubric]);
              assert.isTrue(
                Result.isSuccess(second) && second.success._tag === "accepted",
                "a second package carrying the same version is published, the version unchanged",
              );

              const other = yield* publishedWith(`${name}-rubric-c`, [
                { ...rubric, criteria: [{ criterion: "ideas", top: 3 }] },
              ]);
              const otherText = yield* publishedWith(`${name}-rubric-d`, [
                { ...rubric, text: { body: "Judge the ideas alone.", form: "criteria" } },
              ]);
              assert.isTrue(Result.isFailure(otherText), "the version carried with other text");
              assert.isTrue(Result.isFailure(other), "the version carried with other content");
              const why = JSON.stringify(
                Result.isFailure(other) ? other.failure : {},
                (_, value: unknown) => (typeof value === "bigint" ? String(value) : value),
              );
              assert.isTrue(
                ["One rubric version", "One criterion a name", "Use of its version"].some((law) =>
                  why.includes(`"name":"${law}"`),
                ),
                `refused under a key of the version's rows or its use's digest: ${why}`,
              );
            }),
          ),
        ).pipe(bounded),
    );

    it.effect(
      "numbers a rubric family's versions from 1 without a gap, each a content of its own, reads them with their digests, and stores every text exactly",
      () =>
        Effect.scoped(
          onPublisherSession(
            Effect.gen(function* publishFamily() {
              const { publisher } = yield* SuiteLogin;
              const db = yield* gRuntime.Db.open(publisher.roles.publisher, {});
              const family = `t${randomBytes(4).toString("hex")}`;
              const first = [
                "ORGANIZATION (1\u20134 pts)",
                "",
                "4 (Mastery): Clear, arguable thesis \u00d7 \u201cquoted\u201d \u2014 \u8981\u7d20 \ud83d\ude00.",
                "  \u2022 Element 1 \u2014 indented.",
                "\tA tab-led line.",
              ].join("\n");
              const second = `${first}\n\n${"FIRST \u2014 RELEVANCE GATE: a line repeated past PostgreSQL's 2 kB inline threshold.\n".repeat(40).trimEnd()}`;
              const version = (number: bigint, body: string): PublishedRubric => ({
                caps: [],
                combine: { kind: "weighted", weights: new Map([["ideas", 1]]) },
                criteria: [{ criterion: "ideas", top: 2 }],
                family,
                model: "openai/gpt-4-0314",
                text: { body, form: "criteria" },
                version: number,
              });
              const publishedWith = (pkg: string, rubrics: readonly PublishedRubric[]) =>
                Effect.flatMap(
                  Effect.flatMap(readOf(pkg), (read) => publishInputOf(read, db.workload, rubrics)),
                  ({ input }) => Effect.result(db.workload.publish.once(input)),
                );
              const refusedUnder = (
                outcome: Result.Result<unknown, unknown>,
                law: string,
                what: string,
              ) => {
                const why = JSON.stringify(
                  Result.isFailure(outcome) ? outcome.failure : {},
                  (_, value: unknown) => (typeof value === "bigint" ? String(value) : value),
                );
                assert.isTrue(
                  Result.isFailure(outcome) && why.includes(`"name":"${law}"`),
                  `${what}: refused under ${law}: ${why}`,
                );
              };
              const versions = () =>
                Effect.map(
                  db.workload.rubricFamilyOf.once({ facts: {}, params: { family } }),
                  (rows) =>
                    Array.from(rows, ({ digest, version: number }) => ({
                      digest: digest.toHex(),
                      number,
                    })).toSorted((left, right) => Number(left.number - right.number)),
                );

              assert.deepStrictEqual(yield* versions(), [], "a family with no version has none");
              const founded = yield* publishedWith(`${name}-family-a`, [version(1n, first)]);
              assert.isTrue(
                Result.isSuccess(founded) && founded.success._tag === "accepted",
                "version 1 is published",
              );
              refusedUnder(
                yield* publishedWith(`${name}-family-b`, [version(3n, second)]),
                "Rubric versions from 1 without a gap",
                "version 3 with no version 2",
              );
              refusedUnder(
                yield* publishedWith(`${name}-family-c`, [version(2n, first)]),
                "One version a rubric's content",
                "version 2 with version 1's content",
              );
              const next = yield* publishedWith(`${name}-family-d`, [version(2n, second)]);
              assert.isTrue(
                Result.isSuccess(next) && next.success._tag === "accepted",
                "version 2, another text, is published",
              );
              assert.deepStrictEqual(
                yield* versions(),
                [
                  { digest: rubricDigestOf(version(1n, first)).toHex(), number: 1n },
                  { digest: rubricDigestOf(version(2n, second)).toHex(), number: 2n },
                ],
                "the family's versions, each with its content's digest, by which a publisher finds a content's version",
              );
              const modelOnly = yield* publishedWith(`${name}-family-e`, [
                { ...version(3n, second), model: "openai/gpt-6-astra" },
              ]);
              assert.isTrue(
                Result.isSuccess(modelOnly) && modelOnly.success._tag === "accepted",
                "version 3, version 2's text graded by another model, is another content, published",
              );
              const [table] = yield* asOwner<{ table: string }>(
                "SELECT format('%I.%I', n.nspname, c.relname) AS table FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE c.relkind IN ('r', 'p') AND c.relname = $1",
                ["rubric_version"],
              );
              const stored = yield* asOwner<{ body: string; version: string }>(
                `SELECT body, version::text AS version FROM ${Option.getOrThrow(Option.fromUndefinedOr(table)).table} WHERE family = $1 ORDER BY version`,
                [family],
              );
              assert.deepStrictEqual(
                stored,
                [
                  { body: first, version: "1" },
                  { body: second, version: "2" },
                  { body: second, version: "3" },
                ],
                "each version's text stored exactly as published",
              );
            }),
          ),
        ).pipe(bounded),
    );

    it.effect(
      "refuses UploaderApp's insertPackageWrite alone under the ledger's Compiled at publication, of kind above",
      () =>
        Effect.scoped(
          Effect.gen(function* uploadAlone() {
            const { connection } = yield* SuiteLogin;
            const uploader = yield* uploaderServed;
            const pkg = `${name}-alone`;
            const read = yield* readOf(pkg);
            const named = packageNameOf(read);
            const rows = yield* admitPackage(read, named);
            const outcome = yield* Effect.result(
              Effect.flatMap(gRuntime.Db.open(uploader.roles.uploader, {}), (db) =>
                db.workload.insertPackageWrite.once({
                  facts: { insert: rows.insert },
                  params: {},
                }),
              ).pipe(
                Effect.provide(
                  gRuntime.DbLayer.make({ ...connection, login: uploader, pool: workerPool }),
                  { local: true },
                ),
              ),
            );

            if (Result.isSuccess(outcome) || outcome.failure._tag !== "refused") {
              return assert.fail(
                `${pkg}: the uploader's write is refused, not ${Result.isSuccess(outcome) ? outcome.success._tag : outcome.failure._tag}`,
              );
            }
            const { refused } = outcome.failure;
            if (refused.kind !== "above") {
              return assert.fail(`${pkg}: refused by a level above Qti, not ${refused.kind}`);
            }
            assert.includeMembers(
              Arr.dedupe(refused.above.map(({ law }) => `${law.level}: ${law.law.entry.name}`)),
              ["Ledger: Compiled at publication"],
              `${pkg}: refused under the ledger's law`,
            );
            assert.deepStrictEqual(yield* storedVerdictsOf(named), [], `${pkg}: nothing stored`);
          }),
        ).pipe(bounded),
    );

    it.effect(
      "holds no UPDATE, DELETE or TRUNCATE on any table or view, as the server reports",
      () =>
        Effect.gen(function* privileges() {
          const { connection, publisher } = yield* SuiteLogin;
          const space = connection.roleSpace;
          const role = gRuntime.roleNameOf(ResultPublisher.roles.publisher.role, space);
          const login = gRuntime.roleNameOf(publisher, space);
          const control = gRuntime.roleNameOf(ResultSuite.roles.result_runner.role, space);
          const changes = "UPDATE, DELETE, TRUNCATE";

          assert.isNotEmpty(
            yield* privilegedOf(control, changes),
            "the control: the suite's role changes some table, so the probe reads privileges",
          );
          assert.isNotEmpty(yield* privilegedOf(role, "INSERT"), "the publisher inserts");
          assert.deepStrictEqual(yield* privilegedOf(role, changes), [], "the publisher's role");
          assert.deepStrictEqual(yield* privilegedOf(login, changes), [], "the publisher's login");
        }),
    );
  });
});
