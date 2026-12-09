/**
 * The importer's front door (`#pantry/import/package.ts`), on the lease: its verdicts, its one
 * attempt, which a transient refusal fails with the refusal itself, and a `commitUnknown`, which
 * fails the import and which importing the package again settles, the write being insert-only,
 * with the failures injected through the workload the import is handed (`importDirThrough`).
 *
 * A verdict on the lease is judged against the law oracle (`#pantry/test/oracle-verdict.ts`
 * `oracleVerdict`, a second implementation): a package the oracle accepts commits, and one it
 * refuses is refused under one of the rules its breaches keep. A disagreement is a finding of the
 * schema or the oracle, never of the package.
 *
 * Every import here runs through the uploader login (`#pantry/test/import-dir.ts`), and every read
 * back through the author login. Who may write is judged against PostgreSQL itself, not grizzle's
 * compile: its privilege check (`has_table_privilege`) over every table and view of the file's
 * database, and its answer to a session of each login that sets its own role or the other's and
 * inserts into the package relation's table, answered by the SQLSTATEs grizzle's direct SQL access
 * documents (42501 for a table outside the role and for `SET ROLE` to another login's role, 23502
 * for a column an INSERT leaves out).
 *
 * @see https://github.com/bjornpagen/grizzle/blob/ba267d2a60aa526167e00b2395cbe17d9dc12b68/docs/access.md#direct-sql-access
 */
import { randomUUID } from "node:crypto";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Array as Arr, Effect, Layer, Redacted, Ref, Result } from "effect";
import { Client, DatabaseError, escapeIdentifier } from "pg";
import { describe, inject } from "vitest";
import { installationConnection, migrationConnection } from "#pantry/db/connection.ts";
import { AuthorAppLayer, UploaderAppLayer } from "#pantry/db/layer.ts";
import { digestOf, MediaStore, memoryMediaStore } from "#pantry/package/media.ts";
import { scopedPackage } from "#pantry/test/gen/every-relation.ts";
import { importDir, importDirThrough } from "#pantry/test/import-dir.ts";
import { nameOf } from "#pantry/test/package-name.ts";
import { packageStored } from "#pantry/test/apply-edited.ts";

import { materialize } from "#pantry/test/fixtures.ts";
import type { FixtureName } from "#pantry/test/fixtures.ts";
import { importAgreesWithOracle } from "#pantry/test/oracle-verdict.ts";
import { hasLease } from "#pantry/test/settings.ts";
import { ImportRefused } from "#pantry/import/rules.ts";
import { AuthorLogin, UploaderLogin } from "#pantry/db/served.ts";
import { QtiBase } from "#pantry/qti/base.ts";
import { Author, Uploader } from "#pantry/qti/roles.ts";
import { migrationClientOf } from "#pantry/test/file-database.ts";
import { fileDatabaseOf } from "#pantry/test/writing-files.ts";
import { StoredName } from "#pantry/qti/limits.ts";

const fixtures = inject("fixtures");

/**
 * The call error a deadlock ends a call with, SQLSTATE 40P01 read by grizzle: `transient`, with
 * the server's report as its message and its reason, the one transient refusal of every write's
 * own locks, since every write runs READ COMMITTED and none meets a serialization failure
 * (grizzle d0ee5806).
 */
const deadlock: gRuntime.CallError = {
  _tag: "transient",
  message: "deadlock detected",
  reason: "Deadlock",
  retry: "safe",
};

/**
 * The call error of a write whose COMMIT got no answer: it may have committed.
 */
const commitUnknown: gRuntime.CallError = {
  _tag: "commitUnknown",
  message: "the COMMIT was sent and no answer came",
  retry: "never",
};

/**
 * The refusing fixtures, each a copy of `simple` with one hand edit.
 */
const broken: readonly FixtureName[] = [
  "undeclared-response",
  "choice-in-prompt",
  "choice-bounds",
  "body-empty",
  "bad-template-uri",
  "identifier-mismatch",
];

/**
 * The refusing fixtures whose law the oracle states no host predicate for (Q5.08's value laws),
 * with the rules the law each breaks keeps: judged against the rule, not the oracle.
 * `title-mismatch`, whose `lom-title` the oracle states none for either, is judged in
 * `program.oracle.db.test.ts` with Q5.12's cases.
 */
const brokenBeyondOracle: readonly (readonly [FixtureName, readonly string[]])[] = [
  ["two-values-single", ["value-cardinality"]],
  ["bad-identifier-value", ["typed-copy", "attribute-lexical"]],
];

/**
 * The accepted fixtures, each a copy of `simple` in another encoding or layout: one decoded from
 * UTF-16, and one whose identifier value is padded with the whitespace its type collapses. The
 * other layouts' verdicts are the law oracle's over generated packages (`genetic.oracle`), and the
 * codec's encodings are crust's.
 */
const clean: readonly FixtureName[] = ["utf16", "padded-identifier-value"];

/**
 * The PostgreSQL roles of the file's database's installation, as grizzle names them
 * (`roleNameOf`) under the installation's role prefix: the uploader's and the author's, which a
 * session sets, and the logins', which sign in, each a NOINHERIT member of its one role.
 */
const installedRoles = Effect.gen(function* installedRolesOf() {
  const connection = yield* installationConnection;

  return {
    author: gRuntime.roleNameOf(Author, connection),
    authorApp: gRuntime.roleNameOf(yield* AuthorLogin, connection),
    uploader: gRuntime.roleNameOf(Uploader, connection),
    uploaderApp: gRuntime.roleNameOf(yield* UploaderLogin, connection),
  };
});

/**
 * What PostgreSQL's privilege check (`has_table_privilege`, which counts what a role inherits)
 * lets each of `roles` do to the tables and views of the file's database, every schema the
 * installation made and none of PostgreSQL's own: how many it may insert into, and how many it may
 * update, delete from or truncate. Read as the lane's owner.
 *
 * @param roles - The PostgreSQL roles.
 * @returns The counts, by role.
 */
const writableBy = (roles: readonly string[]) =>
  Effect.gen(function* writableByRole() {
    const { database } = yield* installationConnection;

    return yield* Effect.acquireUseRelease(
      migrationClientOf(database).pipe(
        Effect.tap((client) => Effect.promise(() => client.connect())),
      ),
      (client) =>
        Effect.map(
          Effect.promise(() =>
            client.query<{ changes: number; inserts: number; name: string }>(
              "SELECT r.name, count(*) FILTER (WHERE has_table_privilege(r.name, c.oid, 'INSERT'))::integer AS inserts, count(*) FILTER (WHERE has_table_privilege(r.name, c.oid, 'UPDATE, DELETE, TRUNCATE'))::integer AS changes FROM unnest($1::text[]) AS r (name) CROSS JOIN pg_class AS c JOIN pg_namespace AS n ON n.oid = c.relnamespace WHERE c.relkind IN ('r', 'p', 'v', 'm', 'f') AND n.nspname <> 'information_schema' AND NOT starts_with(n.nspname, 'pg_') GROUP BY r.name",
              [[...roles]],
            ),
          ),
          ({ rows }) =>
            Object.fromEntries(
              rows.map(({ changes, inserts, name }) => [name, { changes, inserts }]),
            ),
        ),
      (client) => Effect.promise(() => client.end()),
    );
  });

/**
 * The SQLSTATE PostgreSQL refuses the first statement of `statements` it refuses with, each run in
 * order in one transaction on a session of the file's database signed in as `login`, by the
 * password `scripts/db.sh migrate` gave it ({@link installationConnection}'s); none where every one
 * runs. The session ends with its transaction open, which PostgreSQL rolls back, so nothing stays.
 *
 * @param login - The login's PostgreSQL role.
 * @param statements - The statements.
 * @returns The SQLSTATE, or `undefined`.
 */
const refusalAs = (login: string, statements: readonly string[]) =>
  Effect.gen(function* refusedAs() {
    const connection = yield* installationConnection;
    const { transport } = yield* migrationConnection;
    const secret = yield* connection.password(login);
    const client = new Client({
      database: connection.database,
      host: transport.host,
      password: Redacted.value(secret),
      port: transport.port,
      ssl: { ca: Arr.ensure(transport.ca), servername: transport.servername },
      user: login,
    });

    return yield* Effect.acquireUseRelease(
      Effect.as(
        Effect.promise(() => client.connect()),
        client,
      ),
      (session) =>
        Effect.map(
          Effect.result(
            Effect.forEach(
              ["BEGIN", ...statements],
              (statement) => Effect.tryPromise(() => session.query(statement)),
              { discard: true },
            ),
          ),
          (ran) =>
            Result.isFailure(ran) && ran.failure.cause instanceof DatabaseError
              ? ran.failure.cause.code
              : undefined,
        ),
      (session) => Effect.promise(() => session.end()),
    );
  });

/**
 * The statement that sets a session's role to `role`.
 *
 * @param role - The PostgreSQL role.
 * @returns The statement.
 */
const setRole = (role: string) => `SET ROLE ${escapeIdentifier(role)}`;

/**
 * An insert of no values into the package relation's table, `"qti"."package"`, whose one column,
 * its key, is NOT NULL: PostgreSQL refuses it with 42501 (`insufficient_privilege`) for a role with
 * no INSERT on the table, before it builds a row, and with 23502 (`not_null_violation`) for one
 * with INSERT, so it never writes a row.
 */
const insertNoPackage = `INSERT INTO ${escapeIdentifier(g.schemaNameOf(QtiBase))}.${escapeIdentifier("package")} DEFAULT VALUES`;

describe.skipIf(!hasLease)("import/package.test.ts, on the lease", () => {
  layer(
    Layer.mergeAll(UploaderAppLayer, AuthorAppLayer, NodeServices.layer, memoryMediaStore).pipe(
      Layer.provideMerge(fileDatabaseOf("package")),
    ),
    {
      excludeTestServices: true,
    },
  )("importPackage on the lease", (it) => {
    it.effect(
      "puts two media files of one content in the content-addressed store once, under their one digest",
      () =>
        Effect.scoped(
          Effect.gen(function* oncePerDigest() {
            const encode = (text: string) => new TextEncoder().encode(text);
            const media = new Uint8Array([1, 2, 3, 4]);
            const dir = yield* scopedPackage(
              new Map([
                [
                  "imsmanifest.xml",
                  encode(
                    `<?xml version="1.0" encoding="UTF-8"?>\n<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="R0" type="imsqti_item_xmlv3p0" href="item.xml"><file href="item.xml"/><file href="media/a.bin"/><file href="media/b.bin"/></resource></resources></manifest>\n`,
                  ),
                ],
                [
                  "item.xml",
                  encode(
                    `<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item" title="Item" adaptive="false" time-dependent="false"><qti-item-body><p>x</p></qti-item-body></qti-assessment-item>\n`,
                  ),
                ],
                ["media/a.bin", media],
                ["media/b.bin", media],
              ]),
            );
            const puts = yield* Ref.make<readonly string[]>([]);
            const imported = yield* importDir(dir, nameOf(dir)).pipe(
              Effect.provideService(MediaStore, {
                get: () => Effect.die("the import reads no media"),
                put: (bytes) =>
                  Effect.as(
                    Ref.update(puts, (held) => [...held, digestOf(bytes).toHex()]),
                    digestOf(bytes),
                  ),
              }),
            );

            assert.include(["accepted", "unchanged"], imported.outcome);
            assert.deepStrictEqual(
              yield* Ref.get(puts),
              [digestOf(media).toHex()],
              "a content-addressed store holds one file per digest, so two files of one content are one put",
            );
          }),
        ),
    );

    it.effect("stores simple under its name, and again is no change", () =>
      Effect.gen(function* acceptsSimple() {
        const first = yield* importDir(fixtures.simple, nameOf(fixtures.simple));
        const again = yield* importDir(fixtures.simple, nameOf(fixtures.simple));
        const db = yield* gRuntime.Db.open((yield* AuthorLogin).roles.author, {});

        assert.strictEqual(
          again.outcome,
          "unchanged",
          "grizzle's unchanged for the same rows a second time",
        );
        assert.strictEqual(again.package, first.package);
        assert.isAbove(
          (yield* db.workload.packageOf.once({ facts: {}, params: { package: first.package } }))
            .size,
          0,
          `${first.package}: PostgreSQL holds every law over simple, and the package reads back by its name`,
        );
      }),
    );

    it.effect(
      "stores two packages that share a manifest identifier under their two names, and neither replaces the other (spec reading `package-name`)",
      () =>
        Effect.gen(function* sharedIdentifier() {
          const stored = yield* importDir(fixtures.simple, StoredName.make("shared-identifier-a"));
          const second = yield* importDir(fixtures.simple, StoredName.make("shared-identifier-b"));
          const repeated = yield* importDir(
            fixtures.simple,
            StoredName.make("shared-identifier-a"),
          );

          assert.deepStrictEqual(
            [stored.package, second.package, repeated.package],
            ["shared-identifier-a", "shared-identifier-b", "shared-identifier-a"],
            "IMS Content Packaging 1.2 makes a manifest's identifier \"unique within the Manifest\" alone (section 6.11.4), so two packages may share one, and a package is the name its importer gives it: simple's bytes under two names, each imported, then the first again",
          );
          assert.strictEqual(repeated.outcome, "unchanged");
          assert.isTrue(yield* packageStored(StoredName.make("shared-identifier-a")));
          assert.isTrue(yield* packageStored(StoredName.make("shared-identifier-b")));
        }),
    );

    for (const name of [...broken, ...clean]) {
      it.effect(`gives ${name} the law oracle's verdict over the same entries`, () =>
        Effect.gen(function* oracleAgrees() {
          yield* importAgreesWithOracle(yield* materialize(name), name);
        }),
      );
    }

    for (const [name, rules] of brokenBeyondOracle) {
      it.effect(`refuses ${name} under rules that meet ${rules.join(", ")}`, () =>
        Effect.gen(function* refusedBeyondOracle() {
          const dir = yield* materialize(name);
          const refused = yield* Effect.flip(importDir(dir, nameOf(dir)));

          assert.isTrue(
            refused instanceof ImportRefused && refused.rules.some((rule) => rules.includes(rule)),
            `${name}: refused under the rule Q5.08's law keeps (the retired guard's, value-single and value-lexical, as the refusal table maps them): ${refused.message}`,
          );
        }),
      );
    }

    it.effect(
      "fails with the transient refusal itself after one attempt, and writes nothing; importing again stores the package",
      () =>
        Effect.gen(function* failsOnTransient() {
          /**
           * A name this run draws, stored nowhere before.
           */
          const name = StoredName.make(`transient-once-${randomUUID()}`);
          const attempts = yield* Ref.make(0);
          const failed = yield* Effect.flip(
            importDirThrough(
              fixtures.simple,
              name,
              <A>(_apply: Effect.Effect<A, gRuntime.CallError>) =>
                Effect.andThen(
                  Ref.update(attempts, (n) => n + 1),
                  Effect.fail(deadlock),
                ),
            ),
          );

          assert.strictEqual(
            failed,
            deadlock,
            "a transient refusal changed nothing, so the call fails with grizzle's typed transient CallError",
          );
          assert.strictEqual(
            yield* Ref.get(attempts),
            1,
            "the importer makes its apply once; running it again is the caller's",
          );
          assert.isFalse(yield* packageStored(name), `${name}: no package is there`);

          const again = yield* importDir(fixtures.simple, name);

          assert.strictEqual(again.outcome, "accepted");
        }),
    );

    it.effect(
      "fails with commitUnknown when the commit's outcome is unknown, and importing again finds the package stored",
      () =>
        Effect.gen(function* settlesByImportingAgain() {
          /**
           * A name this run draws, stored nowhere before the import, so only this apply's commit
           * can be what the second import finds, on a lease any run has used before.
           */
          const name = StoredName.make(`commit-unknown-again-${randomUUID()}`);
          const attempts = yield* Ref.make(0);

          assert.isFalse(yield* packageStored(name), `${name} is stored before the import`);

          const failed = yield* Effect.flip(
            importDirThrough(
              fixtures.simple,
              name,
              <A>(apply: Effect.Effect<A, gRuntime.CallError>) =>
                Effect.andThen(
                  Ref.update(attempts, (n) => n + 1),
                  Effect.andThen(apply, Effect.fail(commitUnknown)),
                ),
            ),
          );
          const again = yield* importDir(fixtures.simple, name);

          assert.strictEqual(
            failed,
            commitUnknown,
            "commitUnknown's resolution: the importer runs nothing again, so the call fails with it",
          );
          assert.strictEqual(yield* Ref.get(attempts), 1);
          assert.strictEqual(
            again.outcome,
            "unchanged",
            "the first apply committed and the write only inserts, so importing the package again answers unchanged",
          );
          assert.isTrue(yield* packageStored(name), name);
        }),
    );

    it.effect("fails with commitUnknown when no apply ran, and writes nothing", () =>
      Effect.gen(function* notThere() {
        /**
         * A name of its own, which no test stores and this one never writes, so no earlier import
         * leaves a package there.
         */
        const name = StoredName.make("commit-unknown-never-stored");
        const result = yield* Effect.result(
          importDirThrough(fixtures.simple, name, () => Effect.fail(commitUnknown)),
        );

        assert.isTrue(
          Result.isFailure(result) && result.failure === commitUnknown,
          "commitUnknown's resolution: the commit got no answer and the apply never ran, so the call fails with it",
        );
        assert.isFalse(yield* packageStored(name), "no package is there");
      }),
    );

    it.effect("refuses another package under a stored name, and keeps the stored one", () =>
      Effect.gen(function* refusesReplace() {
        /**
         * A name this run draws, which `simple` is stored under, then `utf16`, an accepted fixture
         * of other bytes.
         */
        const name = StoredName.make(`one-revision-${randomUUID()}`);
        const stored = yield* importDir(fixtures.simple, name);
        const other = yield* Effect.flip(importDir(yield* materialize("utf16"), name));
        const again = yield* importDir(fixtures.simple, name);

        assert.strictEqual(stored.outcome, "accepted");
        assert.instanceOf(
          other,
          ImportRefused,
          `a name is one revision: another package's rows under a stored name meet the keys the two share, so the write is refused: ${other.message}`,
        );
        assert.strictEqual(again.outcome, "unchanged", "the stored package stays");
      }),
    );

    it.effect(
      "PostgreSQL lets the uploader's role insert into each table of a relation it inserts and change no table, and the author's role and both logins write nothing",
      () =>
        Effect.gen(function* privileges() {
          const roles = yield* installedRoles;

          assert.deepStrictEqual(
            yield* writableBy(Object.values(roles)),
            {
              [roles.author]: { changes: 0, inserts: 0 },
              [roles.authorApp]: { changes: 0, inserts: 0 },
              [roles.uploader]: { changes: 0, inserts: Uploader.insert.length },
              [roles.uploaderApp]: { changes: 0, inserts: 0 },
            },
            "the uploader's role holds INSERT on one table per relation of its insert list and no UPDATE, DELETE or TRUNCATE anywhere; the author's role holds no write, and a login holds none of its own, being a NOINHERIT member of its role",
          );
        }),
    );

    it.effect(
      "PostgreSQL refuses the author login an insert and the uploader's role, and lets the uploader login's insert past its privilege, and not into the author's role",
      () =>
        Effect.gen(function* sessions() {
          const roles = yield* installedRoles;

          assert.deepStrictEqual(
            {
              authorAsAuthorInserts: yield* refusalAs(roles.authorApp, [
                setRole(roles.author),
                insertNoPackage,
              ]),
              authorAsUploader: yield* refusalAs(roles.authorApp, [setRole(roles.uploader)]),
              uploaderAsAuthor: yield* refusalAs(roles.uploaderApp, [setRole(roles.author)]),
              uploaderAsUploaderInserts: yield* refusalAs(roles.uploaderApp, [
                setRole(roles.uploader),
                insertNoPackage,
              ]),
            },
            {
              authorAsAuthorInserts: "42501",
              authorAsUploader: "42501",
              uploaderAsAuthor: "42501",
              uploaderAsUploaderInserts: "23502",
            },
            "each login sets its own role alone (42501, permission denied to set role), the author's role may not insert (42501), and the uploader's may, so its insert of no values meets the table's NOT NULL key (23502)",
          );
        }),
    );
  });
});
