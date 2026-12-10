/**
 * The Checks level's logins as a host runs them: the loader's layer and its three writes, a pull
 * opened, each of its pages loaded and the pull closed, each its own call, so a host's steps
 * (den's) share the pull by its name; and the reader's layer and its `Db`, whose programs read the
 * current state, every count the database's, never recomputed here. Each layer is built on the
 * server pantry's `QTI_PIE_PG_*` settings name, its login's password where `scripts/db.sh migrate`
 * gave it; a host with settings of its own builds its `DbLayer` over the served modules as these
 * do.
 *
 * @module
 */
import { checksConnections } from "#checks/connections.ts";
import * as NodeFileSystem from "@effect/platform-node/NodeFileSystem";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { installationConnection } from "@qti-pie/pantry/db/connection.ts";
import { Context, Effect, Formatter, Layer, Schema } from "effect";
import checkLoader from "#migrations/checks/served/check_loader.ts";
import checkReader from "#migrations/checks/served/check_reader.ts";
import type { closeOf, PageFacts, pullOf } from "#checks/pull.ts";

/**
 * A pull's open facts, as `pullOf` gives them.
 */
type PullFacts = ReturnType<typeof pullOf>;

/**
 * A pull's done facts, as `closeOf` gives them.
 */
type CloseFacts = ReturnType<typeof closeOf>;

/**
 * A pull the level's laws refused, naming each broken law and the row that broke it: grizzle's
 * account of the refusal (`detail`), the laws (`laws`) and the witness row (`witness`).
 */
export class LoadRefused extends Schema.TaggedError<LoadRefused>()("LoadRefused", {
  detail: Schema.String,
  laws: Schema.String,
  witness: Schema.String,
}) {
  /**
   * What the level refused, the laws it names, and the repair.
   */
  override get message(): string {
    return `The Checks level refused the write: ${this.detail}: ${this.laws} (witness ${this.witness}). Write each pull's facts as #checks/pull.ts gives them: open it once, load each of its pages once while it is open, and close it once on the counts its pages' facts hold.`;
  }
}

/**
 * The command line's pool of each login: its whole connection limit, since it is the one process
 * that opens the installation's logins (`#checks/connections.ts`).
 */
const loginPool = { kind: "kept", max: checksConnections } as const;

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
      gRuntime.DbLayer.make({ ...connection, login: checkLoader, pool: loginPool }),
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
      gRuntime.DbLayer.make({ ...connection, login: checkReader, pool: loginPool }),
      Layer.succeed(ReaderServed, checkReader),
    );
  }),
).pipe(Layer.provide(NodeFileSystem.layer));

/**
 * A write's law refusal, as {@link LoadRefused}; every other failure is left as it is.
 *
 * @param failure - The write's refusal, a call's `CallError` of tag `refused`.
 * @returns The refusal as LoadRefused.
 */
const lawsRefused = (failure: Extract<gRuntime.CallError, { readonly _tag: "refused" }>) =>
  Effect.fail(
    new LoadRefused({
      detail: failure.message,
      laws: Formatter.format(failure.refused),
      witness: Formatter.format(failure.witness),
    }),
  );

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
      .pipe(Effect.catchTag("refused", lawsRefused)),
  );

/**
 * One page of a pull loaded: its facts (`#checks/pull.ts` loadOf), one write.
 */
export const loadPullPage = (facts: PageFacts) =>
  Effect.flatMap(loaderDb, (db) =>
    db.workload.loadPullPage
      .once({ facts: { insert: facts }, params: {} })
      .pipe(Effect.catchTag("refused", lawsRefused)),
  );

/**
 * A pull closed: its done fact (`#checks/pull.ts` closeOf), one write.
 */
export const closePull = (facts: CloseFacts) =>
  Effect.flatMap(loaderDb, (db) =>
    db.workload.closePull
      .once({ facts: { insert: facts }, params: {} })
      .pipe(Effect.catchTag("refused", lawsRefused)),
  );

/**
 * The reader role's `Db`.
 */
export const readerDb = Effect.gen(function* readerDb() {
  return yield* gRuntime.Db.open((yield* ReaderServed).roles.reader, {});
});
