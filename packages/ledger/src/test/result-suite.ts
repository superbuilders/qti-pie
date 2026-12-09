/**
 * The services the database suites over the result composition (`#ledger/test/result-level.ts`) run
 * on: the run's database, and the two logins, the suite's and the publisher's, each compiled with
 * its workloads from the snapshot `grizzle generate` drew into the run's migrations folder
 * (`#ledger/test/result-database.ts`; `compileServed`, as the served file beside it was), on a copy
 * of the run's result database of the file's own, where the ledger's global setup installs the
 * composition (`#ledger/test/result-install.ts`): the suite's with a database layer of one session
 * for the file, the publisher's on a session of each publish's own ({@link onPublisherSession}), so
 * a publish leaves no backend on the copy.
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
import { ConfigProvider, Context, Effect, FileSystem, Layer, Schema } from "effect";
import { resultMigrations, resultSettingsOf } from "#ledger/test/result-database.ts";
import { publishInputOf } from "#ledger/publication.ts";
import type { PublishedRubric } from "#ledger/rubrics.ts";
import { ResultPublisher, ResultSuite } from "#ledger/test/result-level.ts";

/**
 * The run's database, which the ledger's global setup opened and named
 * (`#ledger/test/result-install.ts`): a suite runs on a copy of its result database.
 */
export const runDatabase = Effect.runSync(clusterDatabase);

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
  | "speech_served"
  | "cat_registrations"
  | "cat_sessions"
  | "cat_items";

/**
 * The files that measure a call's tuples or rows, each call on a session of its own.
 */
export type MeasuredFile = "clock_budget" | "windows_turn";

/**
 * The files whose calls share one session of the file's database layer.
 */
type SharedFile = Exclude<ResultFile, MeasuredFile>;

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
 * A file's served logins, the suite's and the publisher's, and its connection on its own copy of
 * the run's result database, with Node's platform. The settings name the result database in place
 * of the run's, so the copy is taken of it and its connections keep its role prefix.
 *
 * @param file - The file, which names its copy.
 * @returns The layer, which drops the copy when it is released.
 */
const loginLayerOf = (file: ResultFile) =>
  Layer.unwrap(
    Effect.gen(function* suiteLogin() {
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
            ConfigProvider.fromUnknown(resultSettingsOf(process.env, runDatabase)),
          ),
        ),
      );

      return Layer.succeed(SuiteLogin, { connection, publisher, suite });
    }),
  ).pipe(Layer.provideMerge(NodeServices.layer));

/**
 * A file's services: its served logins, the suite's database layer on its own copy of the run's
 * result database, one session, and Node's platform ({@link loginLayerOf}).
 *
 * @param file - The file, which names its copy.
 * @returns The layer, which drops the copy when it is released.
 */
export const suiteLayerOf = (file: SharedFile) =>
  Layer.unwrap(
    Effect.gen(function* sharedDb() {
      const { connection, suite } = yield* SuiteLogin;

      return gRuntime.DbLayer.make({ ...connection, login: suite, pool: onePool }).pipe(
        Layer.provide(gRuntime.LiveSource.layer({ ...connection, login: suite })),
      );
    }),
  ).pipe(Layer.provideMerge(loginLayerOf(file)));

/**
 * A measured file's services: its served login and its copy, and no database layer of the file's,
 * so every call it makes runs on a session of its own (`onSuiteSession`,
 * `#ledger/test/result-clock.ts` onOwnSession) and a call on a shared one is a missing `Db` service
 * when it compiles, never a stray session the measurer finds at run time.
 *
 * @param file - The file, which names its copy.
 * @returns The layer, which drops the copy when it is released.
 */
export const measuredLayerOf = (file: MeasuredFile) => loginLayerOf(file);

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
 * `publishInputOf`, which reads the other packages its item refs name through the same login, and
 * applied once. The suites' packages hold no media file the cases read as
 * bytes, so none is stored.
 *
 * @param pkg - The package, as `readPackage` read it under its name.
 * @param rubrics - The rubric versions its items apply.
 * @returns What the publish did: `accepted`, or `unchanged` where the package is stored already.
 */
export const publishedOf = Effect.fn("result-suite.publish")(function* publishedOf(
  pkg: QtiPackage,
  rubrics: readonly PublishedRubric[],
) {
  const { publisher } = yield* SuiteLogin;

  return yield* onPublisherSession(
    Effect.gen(function* publishOnce() {
      const db = yield* gRuntime.Db.open(publisher.roles.publisher, {});
      const { input } = yield* publishInputOf(pkg, db.workload, rubrics);

      return yield* db.workload.publish.once(input);
    }),
  );
});
