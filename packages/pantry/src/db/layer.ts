import * as NodeFileSystem from "@effect/platform-node/NodeFileSystem";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { Effect, Layer } from "effect";
import { primedConnection } from "#pantry/db/connection.ts";
import { AuthorLogin, UploaderLogin } from "#pantry/db/served.ts";
import authorLogin from "#migrations/qti/served/author_app.ts";
import uploaderLogin from "#migrations/qti/served/uploader_app.ts";

/**
 * The most sessions each of pantry's pools holds: node-postgres's own default, since
 * pantry's calls on a `Db` run one after another and no measurement asks for another number.
 * grizzle chooses no size, and takes the caller's `PoolBounds`.
 *
 * @limitKind published
 * @owner pg-pool 3.14.0 (node-postgres's Pool, which grizzle's session pool is)
 * @unit sessions
 * @scope one pool's sessions, pg-pool's default where its caller gives no max
 * @constraint configurable default
 * @source https://github.com/brianc/node-postgres/blob/pg-pool%403.14.0/packages/pg-pool/index.js#L89
 * @quote this.options.max = this.options.max || this.options.poolSize || 10
 * @verified 2026-11-16
 */
const pgPoolMaxDefault = 10;

/**
 * The session pool of each of pantry's logins: at most node-postgres's default of 10 sessions
 * ({@link pgPoolMaxDefault}), each kept open once opened for the layer's life, since grizzle closes
 * no session for being idle.
 *
 * Grizzle chooses no size: `DbLayer.make` takes the caller's `PoolBounds`, and pantry takes
 * node-postgres's own. The import opens one `Db` and applies one ChangeSet, and each database test
 * file, in a worker process of its own with its own pools, imports one package at a time; the
 * export scans as many documents at once as the pool holds sessions (`exportEntries` of
 * `#pantry/export/package.ts`), so its width is this bound, and no measurement asks for numbers of
 * pantry's own. A call takes the idle session released last, so the one session serves a process's
 * next call, such as a test file's next import through the same layer, without a new connection
 * attempt, and a process between calls holds one session of the server for each login it used.
 *
 * @see https://github.com/bjornpagen/grizzle/blob/fd4d93011825d9a9e00f99791bea52c131371212/packages/grizzle/src/adapter/types/layer.ts#L104-L107
 * @see https://github.com/bjornpagen/grizzle/blob/fd4d93011825d9a9e00f99791bea52c131371212/README.md#connecting
 */
export const pantryPool: gRuntime.PoolBounds = { kind: "kept", max: pgPoolMaxDefault };

/**
 * The uploader application's pool on the server its `QTI_PIE_PG_*` settings name: the
 * installation's connection (`#pantry/db/connection.ts` `primedConnection`), with the password of
 * the role grizzle signs in as, its pool, and the committed served workload, the served module
 * grizzle generates for the login, which evaluates no schema module. Importing this module parses
 * the served files: only the command line and the tests import it, and an application builds its
 * own uploader `DbLayer`.
 *
 * It provides the login's `DbLayer`, for the uploader role, and {@link UploaderLogin}, the served
 * login itself, whose `roles.uploader` every import's `Db.open` takes. The login serves no read,
 * its one workload member the import's write, so its `DbLayer` needs no live source and connects
 * nothing until an import runs.
 *
 * Building the layer fails with Effect's `ConfigError` for a missing or malformed setting, with a
 * `ClusterConfigError` (`#pantry/db/connection.ts`) when the CA is unreadable, with the command's
 * `PasswordCommandError` where `QTI_PIE_PG_PASSWORD_COMMAND` names one, which the build runs once
 * for the login's role before any connection attempt, and with grizzle's `OpenError` at stage
 * `config` for a file of another login. A missing password file is not found here: it fails each
 * connection attempt with grizzle's `CredentialRefused`.
 */
export const UploaderAppLayer = Layer.unwrap(
  Effect.gen(function* UploaderAppLayer() {
    const connection = yield* primedConnection(uploaderLogin);

    return Layer.merge(
      gRuntime.DbLayer.make({ ...connection, login: uploaderLogin, pool: pantryPool }),
      Layer.succeed(UploaderLogin, uploaderLogin),
    );
  }),
).pipe(Layer.provide(NodeFileSystem.layer));

/**
 * The author application's pool on the server its `QTI_PIE_PG_*` settings name, built as
 * {@link UploaderAppLayer} is, over the author login's committed served workload.
 *
 * It provides the login's `DbLayer`, for the author role, and {@link AuthorLogin}, the served login
 * itself, whose `roles.author` every export's `Db.open` takes: grizzle opens a `Db` only on a role
 * of the served login its layer was built over. The login serves reads, so its `DbLayer` needs its
 * installation's live source (grizzle's `LiveSource.layer`), over the login's own connection, which
 * logs in as the decoder login the served file names, with the password `scripts/db.sh migrate`
 * gave it, or a run of the password command of its own where one is set ({@link primedConnection}
 * primes only the author's role). It connects nothing until a `Db` watches a read, which pantry
 * never does, so that password is read at no other time.
 *
 * Building the layer fails as {@link UploaderAppLayer}'s build fails.
 */
export const AuthorAppLayer = Layer.unwrap(
  Effect.gen(function* AuthorAppLayer() {
    const connection = yield* primedConnection(authorLogin);
    const live = gRuntime.LiveSource.layer({ ...connection, login: authorLogin });

    return Layer.merge(
      gRuntime.DbLayer.make({ ...connection, login: authorLogin, pool: pantryPool }).pipe(
        Layer.provide(live),
      ),
      Layer.succeed(AuthorLogin, authorLogin),
    );
  }),
).pipe(Layer.provide(NodeFileSystem.layer));

/**
 * Everything an import in this process runs on, one layer that needs nothing: Node's file system,
 * which the package's read (`readPackage` of `#pantry/import/read.ts`) reads the package through,
 * and {@link UploaderAppLayer}, the uploader login and its `DbLayer`, which its write
 * (`importPackages` of `#pantry/import/package.ts`) applies through. So
 * `importDir(dir).pipe(Effect.provide(ImportLive))` (`#pantry/test/import-dir.ts`) imports a
 * package into this package's own install, and the command line's import runs on it
 * (`#pantry/cli/engine.ts` `withUploaderApp`). It is the command line's and the tests' own, since
 * `package.json`'s `"exports"` map does not list this module: an application builds its own
 * uploader `DbLayer`, opens its `Db` and passes `db.workload` to `importPackages`.
 *
 * It is built from the process's settings, read through Effect `Config`: the cluster's
 * (`QTI_PIE_PG_HOST`, `QTI_PIE_PG_PORT`, `QTI_PIE_PG_DATABASE`, `QTI_PIE_PG_CA`,
 * `QTI_PIE_PG_SECRETS`), and it opens the committed served file. Building it fails as
 * {@link UploaderAppLayer} fails.
 */
export const ImportLive = Layer.merge(UploaderAppLayer, NodeFileSystem.layer);

/**
 * Everything an export in this process runs on, one layer that needs nothing: Node's file system
 * and {@link AuthorAppLayer}, the author login and its `DbLayer`, which the export's reads run
 * through (`#pantry/cli/engine.ts` `withAuthorApp`). Building it fails as {@link AuthorAppLayer}
 * fails.
 */
export const ExportLive = Layer.merge(AuthorAppLayer, NodeFileSystem.layer);

/**
 * Everything a round trip in this process runs on: {@link ImportLive} and {@link ExportLive}, built
 * one after the other, never at once. Each build primes its login's connection, which runs the
 * password command where `QTI_PIE_PG_PASSWORD_COMMAND` names one, on the terminal's standard input
 * so it can ask the person to sign in; `Layer.merge` builds its two layers concurrently, which
 * would run two such commands at once on one terminal, so the round trip builds the import's first
 * and the export's after it. Building it fails as either fails.
 */
export const RoundtripLive = ExportLive.pipe(Layer.provideMerge(ImportLive));

/**
 * The uploader role's `Db` over {@link UploaderAppLayer}: the served uploader login's `uploader`
 * role, opened with no token, the `Db` whose workload the command line imports through
 * (`importPackages(db.workload, [pkg])` of `#pantry/import/package.ts`). It is here, in the
 * database layer, so the command line opens it without reading `#pantry/db/served.ts` itself.
 *
 * `Db.open` contacts nothing of the database; it fails with grizzle's `OpenError` only where the
 * host refuses the role.
 */
export const uploaderDb = Effect.gen(function* uploaderDb() {
  return yield* gRuntime.Db.open((yield* UploaderLogin).roles.uploader, {});
});

/**
 * The author role's `Db` over {@link AuthorAppLayer}: the served author login's `author` role,
 * opened with no token, the `Db` whose workload the command line and the tests read through. It is
 * here, in the database layer, so the command line opens it without reading `#pantry/db/served.ts`
 * itself.
 *
 * `Db.open` contacts nothing of the database; it fails with grizzle's `OpenError` only where the
 * host refuses the role.
 */
export const authorDb = Effect.gen(function* authorDb() {
  return yield* gRuntime.Db.open((yield* AuthorLogin).roles.author, {});
});
