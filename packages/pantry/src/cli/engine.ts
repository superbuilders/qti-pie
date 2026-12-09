/**
 * The engine side of the command line: what only `qti-import`, `qti-export` and `qti-roundtrip`
 * load, each statically, so `qti` (help, schema and completions over the commands' definitions)
 * never does.
 *
 * @module
 */
import * as NodePath from "@effect/platform-node/NodePath";
import { Effect, Layer, Schema } from "effect";
import { BadName } from "#pantry/cli/args.ts";
import { ExportLive, ImportLive, RoundtripLive } from "#pantry/db/layer.ts";
import { localMediaStore } from "#pantry/package/media.ts";
import { StoredName } from "#pantry/qti/limits.ts";

/**
 * Parse the package name the person gave, once, before anything opens the database, into the
 * `StoredName` every reader past this boundary takes (`#pantry/qti/limits.ts`): an NCName of at
 * most 255 UTF-8 bytes, so every text it accepts is one a package can be stored under.
 *
 * @param name - The name the person gave.
 * @returns The name. Fails with `BadName` when no package can be stored under the text.
 */
export const requireName = Effect.fn("cli.requireName")(function* requireName(name: string) {
  return yield* Schema.decodeUnknownEffect(StoredName)(name).pipe(
    Effect.mapError(() => new BadName({ name })),
  );
});

/**
 * Run `use` on `pools`, the database layers it needs, beside Node's path module and the local media
 * store (`localMediaStore` of `#pantry/package/media.ts`), the store an import puts a package's
 * media bytes in and an export reads them from.
 *
 * `Effect.provide` builds the layers before the effect it wraps runs, so the cluster's settings,
 * its CA and the media store's folder are read first, then each login's committed served workload,
 * and a run whose settings, CA or served file cannot be read fails there, with kind `config`,
 * before `use` runs. The importer and the exporter take their login from that layer
 * (`UploaderLogin` and `AuthorLogin` of `#pantry/db/served.ts`), which grizzle serves from the file
 * as the login's type, with no schema module evaluated and no workload built, so no command pays
 * for one.
 *
 * @param pools - The database layers: {@link ImportLive}, {@link ExportLive} or both.
 * @param use - The work to run on the pools.
 * @returns What `use` returns. Fails with what building the pools fails with, and with what `use`
 *   fails with.
 */
const onPools = <P, PE, A, E, R>(pools: Layer.Layer<P, PE>, use: Effect.Effect<A, E, R>) =>
  use.pipe(
    Effect.provide(localMediaStore.pipe(Layer.provideMerge(Layer.merge(pools, NodePath.layer)))),
  );

/**
 * Run `use` on `ImportLive` (`#pantry/db/layer.ts`), the uploader application's pool and login and
 * the file system, beside the local media store: what an import runs on.
 *
 * @param use - The import to run.
 * @returns What `use` returns. Fails as {@link onPools} fails.
 */
export const withUploaderApp = <A, E, R>(use: Effect.Effect<A, E, R>) => onPools(ImportLive, use);

/**
 * Run `use` on `ExportLive` (`#pantry/db/layer.ts`), the author application's pool and login and
 * the file system, beside the local media store: what an export runs on.
 *
 * @param use - The export to run.
 * @returns What `use` returns. Fails as {@link onPools} fails.
 */
export const withAuthorApp = <A, E, R>(use: Effect.Effect<A, E, R>) => onPools(ExportLive, use);

/**
 * Run `use` on both logins' pools, `RoundtripLive`, `ImportLive` then `ExportLive`, beside the
 * local media store: what a round trip runs on, its import through the uploader login and its
 * export through the author login.
 *
 * @param use - The round trip to run.
 * @returns What `use` returns. Fails as {@link onPools} fails.
 */
export const withUploaderAndAuthorApps = <A, E, R>(use: Effect.Effect<A, E, R>) =>
  onPools(RoundtripLive, use);
