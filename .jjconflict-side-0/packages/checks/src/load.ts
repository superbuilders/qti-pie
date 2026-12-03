/**
 * The Checks level's logins as a host runs them: the loader's layer and its three writes, a pull
 * opened, each of its pages loaded and the pull closed, each its own call, so a host's steps
 * (den's) share the pull by its name; and the reader's layer and the current state it reads, every
 * count the database's, never recomputed here. Each layer is built on the server pantry's
 * `QTI_PIE_PG_*` settings name, its login's password where `scripts/db.sh migrate` gave it; a host
 * with settings of its own builds its `DbLayer` over the served modules as these do.
 *
 * @module
 */
import * as NodeFileSystem from "@effect/platform-node/NodeFileSystem";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { installationConnection } from "@qti-pie/pantry/db/connection.ts";
import { Context, Effect, Formatter, Layer, Schema } from "effect";
import checkLoader from "#migrations/checks/served/check_loader.js";
import checkReader from "#migrations/checks/served/check_reader.js";
import type { closeOf, PageFacts, pullOf } from "#checks/pull.ts";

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
 * One session: a host's calls on either login run one after another.
 */
const onePool = { max: 1 } as const;

/**
 * The served loader login its layer was built over.
 */
export class LoaderServed extends Context.Service<LoaderServed, typeof checkLoader>()(
  "checks/LoaderServed",
) {}

/**
 * The served reader login its layer was built over.
 */
export class ReaderServed extends Context.Service<ReaderServed, typeof checkReader>()(
  "checks/ReaderServed",
) {}

/**
 * The loader login's `DbLayer`. It serves no read, so it needs no live source.
 */
export const LoaderLayer = Layer.unwrap(
  Effect.gen(function* LoaderLayer() {
    const connection = yield* installationConnection;

    return Layer.merge(
      gRuntime.DbLayer.make({ ...connection, login: checkLoader, pool: onePool }),
      Layer.succeed(LoaderServed, checkLoader),
    );
  }),
).pipe(Layer.provide(NodeFileSystem.layer));

/**
 * The reader login's `DbLayer`. Its reads are each answered, so it needs no live source.
 */
export const ReaderLayer = Layer.unwrap(
  Effect.gen(function* ReaderLayer() {
    const connection = yield* installationConnection;

    return Layer.merge(
      gRuntime.DbLayer.make({ ...connection, login: checkReader, pool: onePool }),
      Layer.succeed(ReaderServed, checkReader),
    );
  }),
).pipe(Layer.provide(NodeFileSystem.layer));

/**
 * A write's law refusal, as {@link LoadRefused}; any other failure as it is.
 *
 * @param failure - The write's failure, a call's `CallError`.
 * @returns The refusal as LoadRefused, or the failure.
 */
const namedRefusal = <Failure extends gRuntime.CallError>(
  failure: Failure,
): LoadRefused | Failure => {
  switch (failure._tag) {
    case "refused": {
      return new LoadRefused({
        laws: Formatter.format(failure.refused),
        message: `${failure.message}: ${Formatter.format(failure.refused)}`,
        witness: Formatter.format(failure.witness),
      });
    }
    case "commitUnknown":
    case "credentialRefused":
    case "failed":
    case "input":
    case "outsideWorld":
    case "paramRejected":
    case "route":
    case "stale":
    case "tokenExpired":
    case "tokenRefused":
    case "transient":
    case "transport":
    case "unavailable": {
      return failure;
    }
  }
};

/**
 * The loader role's `Db`.
 */
const loaderDb = Effect.gen(function* loaderDb() {
  return yield* gRuntime.Db.open((yield* LoaderServed).roles.loader, {});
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
  return yield* gRuntime.Db.open((yield* ReaderServed).roles.reader, {});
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
