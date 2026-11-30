/**
 * The Checks level's logins as a host runs them: the loader's layer and its three writes, a pull
 * opened, each of its pages loaded and the pull closed, each its own call, so a host's steps
 * (den's) share the pull by its name; and the reader's layer and the current state it reads, every
 * count the database's, never recomputed here. Each layer is built on the server pantry's
 * `QTI_PIE_PG_*` settings name, its login's password where `scripts/db.sh migrate` gave it; a host
 * with settings of its own builds its `DbLayer` over the served files as these do.
 *
 * @module
 */
import * as NodeFileSystem from "@effect/platform-node/NodeFileSystem";
import { Db, DbLayer, served } from "@bjornpagen/grizzle/runtime";
import type { ServedLogin } from "@bjornpagen/grizzle/runtime";
import { loginConnection } from "@qti-pie/pantry/db/connection.ts";
import { Context, Effect, FileSystem, Formatter, Layer, Schema } from "effect";
import { fileURLToPath } from "node:url";
import type { closeOf, PageFacts, pullOf } from "#checks/pull.ts";
import type { CheckLoaderLogin, CheckReaderLogin } from "#checks/schema.ts";

/**
 * A pull's open facts, as `pullOf` admits them.
 */
type PullFacts = Extract<ReturnType<typeof pullOf>, { readonly kind: "admitted" }>["facts"];

/**
 * A pull's done facts, as `closeOf` admits them.
 */
type CloseFacts = Extract<ReturnType<typeof closeOf>, { readonly kind: "admitted" }>["facts"];

/**
 * A pull the level's laws refused, naming each broken law and the row that broke it.
 */
export class LoadRefused extends Schema.TaggedError<LoadRefused>()("LoadRefused", {
  laws: Schema.String,
  message: Schema.String,
  witness: Schema.String,
}) {}

/**
 * A served login's committed file, read and parsed once.
 */
const servedFileOf = (path: string) =>
  Effect.gen(function* servedFile() {
    const fs = yield* FileSystem.FileSystem;

    return yield* fs
      .readFileString(path)
      .pipe(Effect.flatMap(Schema.decodeUnknownEffect(Schema.fromJsonString(Schema.Unknown))));
  });

/**
 * One session: a host's calls on either login run one after another.
 */
const onePool = { max: 1 } as const;

/**
 * The served loader login its layer was built over.
 */
export class LoaderServed extends Context.Service<
  LoaderServed,
  ServedLogin<typeof CheckLoaderLogin>
>()("checks/LoaderServed") {}

/**
 * The served reader login its layer was built over.
 */
export class ReaderServed extends Context.Service<
  ReaderServed,
  ServedLogin<typeof CheckReaderLogin>
>()("checks/ReaderServed") {}

/**
 * The loader login's `DbLayer`. It serves no read, so it needs no live source.
 */
export const LoaderLayer = Layer.unwrap(
  Effect.gen(function* LoaderLayer() {
    const file = yield* servedFileOf(
      fileURLToPath(import.meta.resolve("#migrations/checks/served/check_loader.json")),
    );
    const login = served<typeof CheckLoaderLogin>(file, "check_loader");
    const connectionOf = yield* loginConnection;

    return Layer.merge(
      DbLayer.make({ ...connectionOf(login), login, pool: onePool }),
      Layer.succeed(LoaderServed, login),
    );
  }),
).pipe(Layer.provide(NodeFileSystem.layer));

/**
 * The reader login's `DbLayer`. Its reads are each answered, so it needs no live source.
 */
export const ReaderLayer = Layer.unwrap(
  Effect.gen(function* ReaderLayer() {
    const file = yield* servedFileOf(
      fileURLToPath(import.meta.resolve("#migrations/checks/served/check_reader.json")),
    );
    const login = served<typeof CheckReaderLogin>(file, "check_reader");
    const connectionOf = yield* loginConnection;

    return Layer.merge(
      DbLayer.make({ ...connectionOf(login), login, pool: onePool }),
      Layer.succeed(ReaderServed, login),
    );
  }),
).pipe(Layer.provide(NodeFileSystem.layer));

/**
 * A write's law refusal, as {@link LoadRefused}; any other failure as it is.
 */
const namedRefusal = <Failure extends { readonly kind: string; readonly message: string }>(
  failure: Failure,
) =>
  failure.kind === "refused" && "refused" in failure && "witness" in failure
    ? new LoadRefused({
        laws: Formatter.format(failure.refused),
        message: `${failure.message}: ${Formatter.format(failure.refused)}`,
        witness: Formatter.format(failure.witness),
      })
    : failure;

/**
 * The loader role's `Db`.
 */
const loaderDb = Effect.gen(function* loaderDb() {
  return yield* Db.open((yield* LoaderServed).roles.loader, {});
});

/**
 * A pull opened: its open fact (`#checks/pull.ts` pullOf), one write.
 */
export const openPull = (facts: PullFacts) =>
  Effect.flatMap(loaderDb, (db) =>
    db.workload.openPull
      .once({ facts: { insert: facts }, params: {} })
      .pipe(Effect.mapError(namedRefusal)),
  );

/**
 * One page of a pull loaded: its facts (`#checks/pull.ts` loadOf), one write.
 */
export const loadPullPage = (facts: PageFacts) =>
  Effect.flatMap(loaderDb, (db) =>
    db.workload.loadPullPage
      .once({ facts: { insert: facts }, params: {} })
      .pipe(Effect.mapError(namedRefusal)),
  );

/**
 * A pull closed: its done fact (`#checks/pull.ts` closeOf), one write.
 */
export const closePull = (facts: CloseFacts) =>
  Effect.flatMap(loaderDb, (db) =>
    db.workload.closePull
      .once({ facts: { insert: facts }, params: {} })
      .pipe(Effect.mapError(namedRefusal)),
  );

/**
 * The reader role's `Db`.
 */
export const readerDb = Effect.gen(function* readerDb() {
  return yield* Db.open((yield* ReaderServed).roles.reader, {});
});

/**
 * The current state, as the database counts it: each store's newest done pull's tests, and per
 * check its tests passed and refused, in the database's order.
 */
export const currentSummary = Effect.gen(function* currentSummary() {
  const db = yield* readerDb;
  const input = { facts: {}, params: {} };

  return {
    passed: yield* db.workload.currentPassCounts.once(input),
    refused: yield* db.workload.currentRefusedCounts.once(input),
    tests: yield* db.workload.currentTestCounts.once(input),
  };
});
