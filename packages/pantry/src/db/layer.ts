import * as NodeFileSystem from "@effect/platform-node/NodeFileSystem";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { Effect, Layer } from "effect";
import { primedConnection } from "#pantry/db/connection.ts";
import { authorConnections, loginPoolOf, uploaderConnections } from "#pantry/db/pool.ts";
import { AuthorLogin, AuthorPool, UploaderLogin, UploaderPool } from "#pantry/db/served.ts";
import authorLogin from "#migrations/qti/served/author_app.ts";
import uploaderLogin from "#migrations/qti/served/uploader_app.ts";

/**
 * The uploader application's pool on the server its `QTI_PIE_PG_*` settings name: the
 * installation's connection (`#pantry/db/connection.ts` `primedConnection`), with the password of
 * the role grizzle signs in as, its pool, its share of the login's connection limit in pantry's own
 * installation, the only one these layers serve (`#pantry/db/pool.ts` `uploaderConnections` and
 * `loginPoolOf`; a served login carries no limit of its own), and the committed served workload,
 * the served module grizzle generates for the login, which evaluates no schema module. Importing
 * this module parses the served files: only the command line and the tests import it, and an
 * application builds its own uploader `DbLayer`.
 *
 * It provides the login's `DbLayer`, for the uploader role, {@link UploaderLogin}, the served login
 * itself, whose `roles.uploader` every import's `Db.open` takes, and {@link UploaderPool}, the pool
 * it is built over, whose `sessions` a loader's writers count. The login serves no read,
 * its one workload member the import's write, so its `DbLayer` needs no live source and connects
 * nothing until an import runs.
 *
 * Building the layer fails with Effect's `ConfigError` for a missing or malformed setting, with
 * `PoolShareRefused` where `QTI_PIE_PG_PROCESSES` names more processes than the login admits, with
 * a `ClusterConfigError` (`#pantry/db/connection.ts`) when the CA is unreadable, with the command's
 * `PasswordCommandError` where `QTI_PIE_PG_PASSWORD_COMMAND` names one, which the build runs once
 * for the login's role before any connection attempt, and with grizzle's `OpenError` at stage
 * `config` for a file of another login. A missing password file is not found here: it fails each
 * connection attempt with grizzle's `CredentialRefused`.
 */
export const UploaderAppLayer = Layer.unwrap(
  Effect.gen(function* UploaderAppLayer() {
    const connection = yield* primedConnection(uploaderLogin);
    const pool = yield* loginPoolOf({ connections: uploaderConnections, name: uploaderLogin.name });

    return Layer.mergeAll(
      gRuntime.DbLayer.make({ ...connection, login: uploaderLogin, pool: pool.pool }),
      Layer.succeed(UploaderLogin, uploaderLogin),
      Layer.succeed(UploaderPool, pool),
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
    const pool = yield* loginPoolOf({ connections: authorConnections, name: authorLogin.name });
    const live = gRuntime.LiveSource.layer({ ...connection, login: authorLogin });

    return Layer.mergeAll(
      gRuntime.DbLayer.make({ ...connection, login: authorLogin, pool: pool.pool }).pipe(
        Layer.provide(live),
      ),
      Layer.succeed(AuthorLogin, authorLogin),
      Layer.succeed(AuthorPool, pool),
    );
  }),
).pipe(Layer.provide(NodeFileSystem.layer));

/**
 * Everything an import in this process runs on, one layer that needs nothing: Node's file system,
 * which the package's read (`readPackage` of `#pantry/import/read.ts`) reads the package through,
 * and {@link UploaderAppLayer}, the uploader login and its `DbLayer`, which its write
 * (`importPackage` of `#pantry/import/package.ts`) applies through. So
 * `importDir(dir).pipe(Effect.provide(ImportLive))` (`#pantry/test/import-dir.ts`) imports a
 * package into this package's own install, and the command line's import runs on it
 * (`#pantry/cli/engine.ts` `withUploaderApp`). It is the command line's and the tests' own, since
 * `package.json`'s `"exports"` map does not list this module: an application builds its own
 * uploader `DbLayer`, opens its `Db` and passes `db.workload` to `importPackage`.
 *
 * It is built from the process's settings, read through Effect `Config`: the cluster's
 * (`QTI_PIE_PG_HOST`, `QTI_PIE_PG_PORT`, `QTI_PIE_PG_DATABASE`, `QTI_PIE_PG_CA`,
 * `QTI_PIE_PG_ROUTING`, `QTI_PIE_PG_SECRETS`), and it opens the committed served file. Building it
 * fails as {@link UploaderAppLayer} fails.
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
 * (`importPackage(db.workload, pkg)` of `#pantry/import/package.ts`). It is here, in the database
 * layer, so the command line opens it without reading `#pantry/db/served.ts` itself.
 *
 * `Db.open` contacts nothing of the database; it fails with grizzle's `OpenError` only where the
 * host refuses the role.
 */
export const uploaderDb = Effect.gen(function* uploaderDb() {
  return yield* gRuntime.Db.open((yield* UploaderLogin).roles.uploader, {});
});

/**
 * How many writers a loader publishes with at once over {@link UploaderAppLayer}: the sessions of
 * its pool ({@link UploaderPool}), its process's share of the uploader login's connection limit
 * (`#pantry/db/pool.ts` `uploaderConnections`), so its writers, and every other process's beside
 * it, never pass the login. `scripts/admit.ts`'s import counts its writers by it alone.
 */
export const loaderWriters = Effect.gen(function* loaderWriters() {
  return (yield* UploaderPool).sessions;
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
