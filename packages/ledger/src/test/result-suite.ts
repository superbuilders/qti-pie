/**
 * The services the database suites over the result composition (`#ledger/test/result-level.ts`) run
 * on: the lane's lease, where one is named, and the two logins, the suite's and the publisher's,
 * each compiled with its workloads from the snapshot `grizzle generate` drew into the run's
 * migrations folder (`#ledger/test/result-database.ts`; `compileServed`, as the served file beside
 * it was), on a copy of the lease's result database of the file's own, where the ledger's global
 * setup installs the composition (`#ledger/test/result-install.ts`): the suite's with a database
 * layer of one session for the file, the publisher's on a session of each publish's own ({@link
 * onPublisherSession}), so a publish leaves no backend on the copy. A suite over it runs wherever a
 * lane names its lease and is skipped elsewhere, as every database suite is.
 *
 * Vitest runs a package's database files side by side, and the result runner's writes are
 * serializable with nothing run again, so two files on one database refuse each other's
 * transactions as a finding of neither: each file takes a copy of the result database of its own
 * (pantry's `fileConnections`, `#pantry/test/file-database.ts`, the one implementation of a test
 * file's database), named by its {@link ResultFile}, and the copy is dropped when its layer is
 * released.
 *
 * @module
 */
import * as gCompile from "@bjornpagen/grizzle/compile";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { clusterDatabase } from "@qti-pie/pantry/db/connection.ts";
import type { QtiPackage } from "@qti-pie/pantry/import/read.ts";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { Config, ConfigProvider, Context, Effect, FileSystem, Layer, Option, Schema } from "effect";
import { resultMigrations, resultSettingsOf } from "#ledger/test/result-database.ts";
import { publishInputOf } from "#ledger/publication.ts";
import { ResultPublisher, ResultSuite } from "#ledger/test/result-level.ts";

/**
 * The lane's lease, where one is named: a suite runs on a copy of its result database.
 */
export const lease = Effect.runSync(Config.option(clusterDatabase));

/**
 * The ledger's database test files over the result composition, each by the suffix of its copy of
 * the result database: a closed union of at most 18 bytes each, so a copy's name, the result
 * database's, `_` and the suffix, stays within PostgreSQL's 63.
 */
export type ResultFile =
  | "results"
  | "placement"
  | "typed"
  | "module_held"
  | "member_reads"
  | "app_operands"
  | "media_served"
  | "item_stage"
  | "clock_budget"
  | "windows_turn"
  | "programs"
  | "publisher"
  | "speech_served";

/**
 * The suite's login and the publisher's, compiled from the run's snapshot, and the file's
 * connection, which every role of them signs in by, which its file compiled for a moved clock
 * connects with too (`#ledger/test/result-clock.ts`).
 */
type Logins = Readonly<{
  connection: gRuntime.DbConnection;
  publisher: gRuntime.ServedLogin<typeof ResultPublisher>;
  suite: gRuntime.ServedLogin<typeof ResultSuite>;
}>;

/**
 * The suite's login, which every case opens its role from, and the publisher's, which publishes.
 */
export class SuiteLogin extends Context.Service<SuiteLogin, Logins>()(
  "@qti-pie/ledger/test/result-suite/SuiteLogin",
) {}

/**
 * One session: the suite's calls run one after another.
 */
export const onePool = { max: 1 } as const;

/**
 * A file's services: its served logins, the suite's database layer on its own copy of the lease's
 * result database, and Node's platform. The settings name the result database in place of the
 * lease, so the copy is taken of it and its connections keep its role prefix.
 *
 * @param file - The file, which names its copy.
 * @returns The layer, which drops the copy when it is released.
 */
export const suiteLayerOf = (file: ResultFile) =>
  Layer.unwrap(
    Effect.gen(function* suiteLayer() {
      const fs = yield* FileSystem.FileSystem;
      const snapshot = yield* Schema.decodeEffect(Schema.fromJsonString(Schema.Unknown))(
        yield* fs.readFileString(`${resultMigrations}/qti/snapshot.json`),
      );
      const suite = yield* gCompile.compileServed(ResultSuite, snapshot, ResultSuite.workload);
      const publisher = yield* gCompile.compileServed(
        ResultPublisher,
        snapshot,
        ResultPublisher.workload,
      );
      const { connection } = yield* fileConnections(file).pipe(
        Effect.provide(
          ConfigProvider.layer(
            ConfigProvider.fromUnknown(resultSettingsOf(process.env, Option.getOrThrow(lease))),
          ),
        ),
      );

      return Layer.mergeAll(
        Layer.succeed(SuiteLogin, { connection, publisher, suite }),
        gRuntime.DbLayer.make({ ...connection, login: suite, pool: onePool }).pipe(
          Layer.provide(gRuntime.LiveSource.layer({ ...connection, login: suite })),
        ),
      );
    }),
  ).pipe(Layer.provideMerge(NodeServices.layer));

/**
 * `effect` on a session of the suite's login of its own: a database layer built for it alone,
 * never the file's (`local`, a memo map of its own), whose pool opens its one session at its first
 * lease and, when `effect` ends, waits for that session's backend to exit (grizzle's pool release),
 * so the session's statistics are reported and it leaves no backend on the copy.
 *
 * @param effect - The calls, each of which opens the suite login's role.
 */
export const onSuiteSession = <A, E, R>(effect: Effect.Effect<A, E, R>) =>
  Effect.gen(function* suiteSession() {
    const { connection, suite } = yield* SuiteLogin;

    return yield* Effect.provide(
      effect,
      gRuntime.DbLayer.make({ ...connection, login: suite, pool: onePool }).pipe(
        Layer.provide(gRuntime.LiveSource.layer({ ...connection, login: suite })),
      ),
      { local: true },
    );
  });

/**
 * `effect` on a session of the publisher's login of its own, as {@link onSuiteSession} runs the
 * suite's: a database layer built for it alone, whose one session's backend has exited when
 * `effect` ends, so no publisher's session outlives its publish, and a measurer that holds itself
 * the copy's one backend meets none.
 *
 * @param effect - The calls, each of which opens the publisher's role.
 */
export const onPublisherSession = <A, E, R>(effect: Effect.Effect<A, E, R>) =>
  Effect.gen(function* publisherSession() {
    const { connection, publisher } = yield* SuiteLogin;

    return yield* Effect.provide(
      effect,
      gRuntime.DbLayer.make({ ...connection, login: publisher, pool: onePool }),
      { local: true },
    );
  });

/**
 * A package published through the publisher's login, the one door (`#ledger/publication.ts`
 * publisherOf), on a session of its own ({@link onPublisherSession}): its input built by
 * `publishInputOf` and applied once. The suites' packages hold no media file the cases read as
 * bytes, so none is stored.
 *
 * @param pkg - The package, as `readPackage` read it under its name.
 * @returns What the publish did: `accepted`, or `unchanged` where the package is stored already.
 */
export const publishedOf = Effect.fn("result-suite.publish")(function* publishedOf(
  pkg: QtiPackage,
) {
  const { publisher } = yield* SuiteLogin;
  const { input } = yield* publishInputOf(pkg);

  return yield* onPublisherSession(
    Effect.flatMap(gRuntime.Db.open(publisher.roles.publisher, {}), (db) =>
      db.workload.publish.once(input),
    ),
  );
});
