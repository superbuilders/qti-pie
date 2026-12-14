/**
 * The database a test run opens for itself on the machine's one shared PostgreSQL, `localhost:5432`
 * (grizzle's pinned build, verify-full TLS against the CA `PGSSLROOTCERT` names), which it never
 * starts, makes or stops. The run takes a name of its own, `qtitest_` and twelve random hexadecimal
 * digits, which no other run on the server holds; the machine's user, the server's superuser, makes
 * the owner role under it, `<name>_owner`, with a random password in a mode-600 file of the run's
 * mode-700 folder `~/.local/var/qti-pie/<name>`; and `scripts/db.sh create` and `migrate` install
 * each of the suite's installations as that owner. The run's `QTI_PIE_PG_*` settings and its
 * `QTI_PIE_MEDIA`, a store in that folder, then name it in place of any the shell set, for every
 * test file the run opens.
 *
 * When the run ends, everything under its name goes ({@link runCleared}): every database a test
 * made from an installation, a copy of a file's own (`#qti/test/file-database.ts`) or a probe's;
 * each installation, by `scripts/db.sh drop` (grizzle's dropDatabase: its database and its
 * installation's roles, then its password folder); every role and database still under the name,
 * the owner last; and the folder. The catalog is then read again, and a role or database left under
 * the name fails the run, naming it. A run killed before its teardown leaves what it made;
 * AGENTS.md's "Local database" says how to drop it.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import { userInfo } from "node:os";
import path from "node:path";
import type * as g from "@bjornpagen/grizzle/schema";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { Config, Console, Effect, FileSystem, Function, Result, Schema } from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";
import { Client, escapeIdentifier, escapeLiteral } from "pg";
import type { QueryResultRow } from "pg";
import { grizzleDir } from "#qti/test/grizzle-dir.ts";

/**
 * The server a run's databases are made on and the CA its certificate is verified against: the
 * declared \`QTI_PIE_PG_HOST\` and \`QTI_PIE_PG_PORT\` (required, as scripts/db.sh requires them:
 * the machine's shared server, or a private cluster a run is pointed at) and \`PGSSLROOTCERT\`.
 */
interface RunServer {
  readonly ca: string;
  readonly host: string;
  readonly port: number;
}

/**
 * The run's server ({@link RunServer}), read from its declared settings, each required, none
 * defaulted: a missing one fails with Effect's \`ConfigError\`, naming it.
 */
const runServer = Config.all({
  ca: Config.NonEmptyString("PGSSLROOTCERT"),
  host: Config.NonEmptyString("QTI_PIE_PG_HOST"),
  port: Config.Port("QTI_PIE_PG_PORT"),
});

/**
 * A server as a refusal names it, \`host:port\`.
 *
 * @param server - The server.
 * @returns Its text.
 */
const serverText = (server: RunServer): string => `${server.host}:${String(server.port)}`;

/**
 * Take a pg client's `error` event, which it emits when its session ends between statements (a
 * backend the server terminates, a dropped connection): an `error` no listener takes ends the
 * process, and the session's end already reaches the client's next statement as its refusal, so
 * the event itself is taken and nothing more.
 *
 * @param client - The client, before it connects.
 * @returns The client.
 */
export const sessionErrorsTaken = (client: Client): Client =>
  client.on("error", Function.constVoid);

/**
 * PostgreSQL's maintenance database, which initdb makes on every server: where roles and databases
 * are made, listed and dropped.
 */
const maintenanceDatabase = "postgres";

/**
 * What every run's name starts with, a test run's mark among the server's databases and roles.
 */
const runMark = "qtitest_";

/**
 * Pantry's `scripts/db.sh`, which creates, migrates and drops an installation.
 */
const dbScript = path.resolve(import.meta.dirname, "..", "..", "scripts", "db.sh");

/**
 * One installation a suite runs on: the grizzle config `scripts/db.sh` installs, the config
 * itself, and the settings it is installed under, given the run's.
 */
export interface Installation {
  /**
   * The grizzle config's absolute path, `QTI_PIE_GRIZZLE_CONFIG` for `scripts/db.sh`.
   */
  readonly config: string;
  /**
   * The config the path names, its default export, imported statically by the suite's setup: a
   * test file's copy of the run's database is made and dropped under its migrations and plan
   * advice (`#qti/test/file-database.ts`), which {@link deploymentSettingsOf} states.
   */
  readonly grizzle: g.GrizzleConfig;
  /**
   * The installation's settings from the run's: the database it is installed in, the run's or one
   * named after it, and its logins' password folder.
   *
   * @param run - The run's settings.
   * @param name - The run's name, its `QTI_PIE_PG_DATABASE`.
   * @returns The installation's settings.
   */
  readonly settingsOf: (run: NodeJS.ProcessEnv, name: string) => NodeJS.ProcessEnv;
}

/**
 * The run's database as its setup made it: its name, owner and folder, its settings, and each
 * installation's settings, which its teardown drops by.
 */
interface RunDatabase {
  readonly folders: readonly string[];
  readonly installed: readonly {
    readonly config: string;
    readonly settings: NodeJS.ProcessEnv;
  }[];
  readonly name: string;
  readonly owner: string;
  readonly server: RunServer;
  readonly settings: Readonly<Record<string, string>>;
}

/**
 * A statement the machine's user ran on the shared server's maintenance database that failed, its
 * connection's included.
 */
export class RunDatabaseRefused extends Schema.TaggedError<RunDatabaseRefused>()(
  "RunDatabaseRefused",
  { detail: Schema.String, server: Schema.String, statement: Schema.String, user: Schema.String },
) {
  /**
   * The statement, the user and the server, why, and what to check.
   */
  override get message(): string {
    return `The test run's database setup ran ${this.statement} as ${this.user} on ${this.server}, and it failed: ${this.detail}. Check that the shared server runs (\`systemctl --user status postgres\`), that PGSSLROOTCERT names its CA, and that ${this.user} is its superuser, then run the tests again.`;
  }
}

/**
 * A run of `scripts/db.sh` for an installation that failed.
 */
export class RunInstallFailed extends Schema.TaggedError<RunInstallFailed>()("RunInstallFailed", {
  command: Schema.String,
  config: Schema.String,
  database: Schema.String,
  detail: Schema.String,
}) {
  /**
   * The command, the installation, and why.
   */
  override get message(): string {
    return `\`scripts/db.sh ${this.command}\` of ${this.config} in ${this.database} failed: ${this.detail}. The script's output above names the step that failed; fix it, then run the tests again.`;
  }
}

/**
 * The run's folder of passwords and media could not be made or removed.
 */
export class RunFolderFailed extends Schema.TaggedError<RunFolderFailed>()("RunFolderFailed", {
  detail: Schema.String,
  folder: Schema.String,
}) {
  /**
   * The folder and why.
   */
  override get message(): string {
    return `The test run's folder ${this.folder} could not be written or removed: ${this.detail}. Check that ~/.local/var/qti-pie is writable and the disk has room, then run the tests again.`;
  }
}

/**
 * The run's teardown left roles or databases under its name on the shared server, or a step of it
 * failed.
 */
export class RunDatabaseLeft extends Schema.TaggedError<RunDatabaseLeft>()("RunDatabaseLeft", {
  failures: Schema.Array(Schema.String),
  left: Schema.Array(Schema.String),
  name: Schema.String,
}) {
  /**
   * What failed, what is left, and how to drop it.
   */
  override get message(): string {
    return [
      `The test run's teardown of ${this.name} did not finish cleanly.`,
      ...this.failures.map((failure) => `  - ${failure}`),
      this.left.length === 0
        ? `Nothing is left under ${this.name} on the server.`
        : `Left on the server: ${this.left.join(", ")}. Drop each database, then each role, the owner ${this.name}_owner last, as AGENTS.md's "Local database" says.`,
    ].join("\n");
  }
}

/**
 * The machine's user, whom the server trusts on localhost as its superuser.
 */
const superuser = userInfo().username;

/**
 * Statements on one session of the maintenance database as the machine's user, over verify-full
 * TLS against the CA, each run by the function `use` is given in `use`'s order.
 *
 * @param server - The server and its CA.
 * @param use - The statements.
 * @returns What `use` returns, once the session has ended; a failed statement or connection fails
 *   with {@link RunDatabaseRefused}.
 */
const asSuperuser = <A, E, R>(
  server: RunServer,
  use: (
    run: <Row extends QueryResultRow>(
      statement: string,
      values: readonly unknown[],
    ) => Effect.Effect<readonly Row[], RunDatabaseRefused>,
  ) => Effect.Effect<A, E, R>,
) =>
  Effect.acquireUseRelease(
    Effect.gen(function* connected() {
      const fs = yield* FileSystem.FileSystem;
      const authority = yield* fs.readFileString(server.ca).pipe(
        Effect.mapError(
          (error) =>
            new RunDatabaseRefused({
              detail: `the CA ${server.ca} could not be read: ${error.message}`,
              server: serverText(server),
              statement: "the connection",
              user: superuser,
            }),
        ),
      );
      const client = new Client({
        database: maintenanceDatabase,
        host: server.host,
        port: server.port,
        ssl: { ca: authority },
        user: superuser,
      });
      sessionErrorsTaken(client);

      yield* Effect.tryPromise({
        catch: (cause) =>
          new RunDatabaseRefused({
            detail: String(cause),
            server: serverText(server),
            statement: "the connection",
            user: superuser,
          }),
        try: () => client.connect(),
      });

      return client;
    }),
    (client) =>
      use(<Row extends QueryResultRow>(statement: string, values: readonly unknown[]) =>
        Effect.tryPromise({
          catch: (cause) =>
            new RunDatabaseRefused({
              detail: String(cause),
              server: serverText(server),
              statement: `\`${statement}\``,
              user: superuser,
            }),
          try: () => client.query<Row>(statement, [...values]),
        }).pipe(Effect.map(({ rows }) => rows)),
      ),
    (client) => Effect.promise(() => client.end()),
  );

/**
 * The process's settings without any the run names: every `QTI_PIE_PG_*`, `QTI_PIE_MEDIA` and
 * `QTI_PIE_GRIZZLE_DIR`.
 *
 * @param settings - The process's settings.
 * @returns The rest.
 */
const unnamed = (settings: NodeJS.ProcessEnv): NodeJS.ProcessEnv =>
  Object.fromEntries(
    Object.entries(settings).filter(
      ([key]) =>
        !key.startsWith("QTI_PIE_PG_") && key !== "QTI_PIE_MEDIA" && key !== "QTI_PIE_GRIZZLE_DIR",
    ),
  );

/**
 * Runs `scripts/db.sh` for one installation, its output the run's own.
 *
 * @param command - The script's command: `create`, `migrate` or `drop`.
 * @param installed - The installation's config and settings.
 * @returns Completes once the script exits 0; otherwise fails with {@link RunInstallFailed}.
 */
const dbScriptRun = Effect.fn("runDatabase.dbScriptRun")(function* dbScriptRun(
  command: "create" | "drop" | "migrate" | "secrets",
  installed: RunDatabase["installed"][number],
) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
  const failed = (detail: string) =>
    new RunInstallFailed({
      command,
      config: installed.config,
      database: installed.settings["QTI_PIE_PG_DATABASE"] ?? "",
      detail,
    });
  const grizzle = yield* Effect.mapError(grizzleDir, (cause) =>
    failed(`the grizzle checkout of @bjornpagen/grizzle cannot be read: ${cause.message}`),
  );
  const code = yield* Effect.scoped(
    Effect.gen(function* exited() {
      const handle = yield* spawner.spawn(
        ChildProcess.make("bash", [dbScript, command], {
          env: {
            ...unnamed(process.env),
            ...installed.settings,
            QTI_PIE_GRIZZLE_CONFIG: installed.config,
            QTI_PIE_GRIZZLE_DIR: grizzle,
          },
          extendEnv: false,
          stderr: "inherit",
          stdin: "ignore",
          stdout: "inherit",
        }),
      );

      return yield* handle.exitCode;
    }),
  ).pipe(Effect.mapError((error) => failed(`it did not run: ${error.message}`)));

  if (code !== ChildProcessSpawner.ExitCode(0)) {
    return yield* failed(`it exited ${String(code)}`);
  }
});

/**
 * Makes the run's folder, its owner's password file, the owner role, and each installation.
 *
 * @param run - The run's database.
 * @param server - The server and its CA.
 * @param password - The owner's password.
 * @returns Completes once every installation is migrated.
 */
const runMade = Effect.fn("runDatabase.runMade")(function* runMade(
  run: RunDatabase,
  server: RunServer,
  password: string,
) {
  const fs = yield* FileSystem.FileSystem;
  const secrets = run.settings["QTI_PIE_PG_SECRETS"] ?? "";
  const folderFailed = (error: { readonly message: string }) =>
    new RunFolderFailed({ detail: error.message, folder: secrets });

  yield* fs.makeDirectory(secrets, { mode: 0o700, recursive: true }).pipe(
    Effect.andThen(fs.chmod(secrets, 0o700)),
    Effect.andThen(
      fs.writeFileString(run.settings["QTI_PIE_PG_MIGRATION_PASSWORD_FILE"] ?? "", password, {
        mode: 0o600,
      }),
    ),
    Effect.mapError(folderFailed),
  );
  yield* asSuperuser(server, (statement) =>
    Effect.andThen(
      statement(
        `CREATE ROLE ${escapeIdentifier(run.owner)} LOGIN CREATEDB CREATEROLE REPLICATION PASSWORD ${escapeLiteral(password)}`,
        [],
      ),
      statement(
        `GRANT SET ON PARAMETER session_preload_libraries TO ${escapeIdentifier(run.owner)}`,
        [],
      ),
    ),
  );
  yield* Console.log(
    `The test run's database: ${run.name}, owned by ${run.owner}, its passwords in ${secrets}.`,
  );
  yield* Effect.forEach(
    run.installed,
    (installed) =>
      dbScriptRun("create", installed).pipe(
        Effect.andThen(dbScriptRun("secrets", installed)),
        Effect.andThen(dbScriptRun("migrate", installed)),
      ),
    { discard: true },
  );
});

/**
 * Drops each database whose name starts with `prefix` but those `kept` names, its sessions ended
 * (`WITH (FORCE)`, which the superuser may use on any backend).
 *
 * @param server - The server and its CA.
 * @param prefix - The names' start.
 * @param kept - Names not dropped.
 * @returns Completes once they are dropped.
 */
const databasesDropped = (server: RunServer, prefix: string, kept: readonly string[]) =>
  asSuperuser(server, (statement) =>
    Effect.gen(function* dropDatabases() {
      const found = yield* statement<{ datname: string }>(
        "SELECT datname FROM pg_database WHERE starts_with(datname, $1) AND NOT datname = ANY($2::text[]) ORDER BY datname",
        [prefix, [...kept]],
      );

      yield* Effect.forEach(
        found,
        ({ datname }) =>
          statement(`DROP DATABASE IF EXISTS ${escapeIdentifier(datname)} WITH (FORCE)`, []),
        { discard: true },
      );
    }),
  );

/**
 * Drops every role under the run's name, the owner last: each role's privileges on the server's
 * shared objects revoked first (`DROP OWNED BY`, as the owner's on `session_preload_libraries`),
 * since every database under the name is gone.
 *
 * @param server - The server and its CA.
 * @param run - The run's database.
 * @returns Completes once they are dropped.
 */
const rolesDropped = (server: RunServer, run: RunDatabase) =>
  asSuperuser(server, (statement) =>
    Effect.gen(function* dropRoles() {
      const found = yield* statement<{ rolname: string }>(
        "SELECT rolname FROM pg_roles WHERE starts_with(rolname, $1) ORDER BY rolname = $2, rolname",
        [`${run.name}_`, run.owner],
      );

      yield* Effect.forEach(
        found,
        ({ rolname }) =>
          Effect.andThen(
            statement(`DROP OWNED BY ${escapeIdentifier(rolname)}`, []),
            statement(`DROP ROLE ${escapeIdentifier(rolname)}`, []),
          ),
        { discard: true },
      );
    }),
  );

/**
 * Every role and database under the run's name the server still holds, as `role <name>` or
 * `database <name>`.
 *
 * @param server - The server and its CA.
 * @param name - The run's name.
 * @returns What is left.
 */
const leftUnder = (server: RunServer, name: string) =>
  asSuperuser(server, (statement) =>
    statement<{ left: string }>(
      "SELECT 'role ' || rolname AS left FROM pg_roles WHERE starts_with(rolname, $1) UNION ALL SELECT 'database ' || datname FROM pg_database WHERE starts_with(datname, $1) ORDER BY 1",
      [name],
    ),
  ).pipe(Effect.map((rows) => rows.map(({ left }) => left)));

/**
 * Drops everything under the run's name: every database a test made beside the installations,
 * each installation by `scripts/db.sh drop`, every database and role still under the name, the
 * owner last, and the run's folders. Each step runs whatever the one before did; then the catalog
 * is read again.
 *
 * @param run - The run's database.
 * @returns Completes once nothing is left under the name; otherwise fails with
 *   {@link RunDatabaseLeft}, naming each failed step and what is left.
 */
export const runCleared = Effect.fn("runDatabase.runCleared")(function* runCleared(
  run: RunDatabase,
) {
  const fs = yield* FileSystem.FileSystem;
  const { server } = run;
  const installations = run.installed.map(({ settings }) => settings["QTI_PIE_PG_DATABASE"] ?? "");
  const steps: readonly Effect.Effect<
    void,
    RunDatabaseRefused | RunFolderFailed | RunInstallFailed,
    ChildProcessSpawner.ChildProcessSpawner | FileSystem.FileSystem
  >[] = [
    databasesDropped(server, `${run.name}_`, installations),
    ...run.installed.map((installed) => dbScriptRun("drop", installed)),
    databasesDropped(server, run.name, []),
    rolesDropped(server, run),
    Effect.forEach(
      run.folders,
      (folder) =>
        fs
          .remove(folder, { force: true, recursive: true })
          .pipe(Effect.mapError((error) => new RunFolderFailed({ detail: error.message, folder }))),
      { discard: true },
    ),
  ];
  const outcomes = yield* Effect.forEach(steps, (step) => Effect.result(step));
  const failures = outcomes.flatMap((outcome) =>
    Result.isFailure(outcome) ? [outcome.failure.message] : [],
  );
  const left = yield* leftUnder(server, run.name).pipe(
    Effect.catch((refused) => Effect.succeed([`unread: ${refused.message}`])),
  );

  if (failures.length > 0 || left.length > 0) {
    return yield* new RunDatabaseLeft({ failures, left, name: run.name });
  }

  yield* Console.log(
    `The test run's database ${run.name} is dropped, its owner and roles with it.`,
  );
});

/**
 * Opens the run's database: takes its name, makes it and every installation, and names it in the
 * process's settings, in place of any `QTI_PIE_PG_*` or `QTI_PIE_MEDIA` the shell set. A step that
 * fails drops what the ones before made. Its `QTI_PIE_PG_PROCESSES` is the processes the suite
 * opens the installations' logins from at once, so each holds its share of every login's limit
 * (`#qti/db/pool.ts`).
 *
 * @param installations - The suite's installations.
 * @param processes - The processes the suite opens their logins from at once.
 * @returns The run's database.
 */
export const runOpened = Effect.fn("runDatabase.runOpened")(function* runOpened(
  installations: readonly Installation[],
  processes: number,
) {
  const server = yield* runServer;
  const { home, lockWait } = yield* Config.all({
    home: Config.NonEmptyString("HOME"),
    lockWait: Config.NonEmptyString("QTI_PIE_PG_LOCK_WAIT"),
  });
  const name = `${runMark}${randomBytes(6).toString("hex")}`;
  const owner = `${name}_owner`;
  const secrets = path.join(home, ".local", "var", "qti-pie", name);
  const password = randomBytes(24).toString("hex");
  const grizzle = yield* grizzleDir;
  const settings = {
    QTI_PIE_GRIZZLE_DIR: grizzle,
    QTI_PIE_MEDIA: path.join(secrets, "media-store"),
    QTI_PIE_PG_CA: server.ca,
    QTI_PIE_PG_DATABASE: name,
    QTI_PIE_PG_HOST: server.host,
    QTI_PIE_PG_LOCK_WAIT: lockWait,
    QTI_PIE_PG_MIGRATION_PASSWORD: password,
    QTI_PIE_PG_MIGRATION_PASSWORD_FILE: path.join(secrets, "owner.password"),
    QTI_PIE_PG_MIGRATION_ROLE: owner,
    QTI_PIE_PG_PORT: String(server.port),
    QTI_PIE_PG_PROCESSES: String(processes),
    QTI_PIE_PG_ROLE_SPACE: `prefixed:${name}`,
    QTI_PIE_PG_ROUTING: "direct",
    QTI_PIE_PG_SECRETS: secrets,
  };
  const installed = installations.map(({ config, settingsOf }) => ({
    config,
    settings: settingsOf(settings, name),
  }));
  const run: RunDatabase = {
    folders: [
      secrets,
      ...installed.flatMap(({ settings: own }) => own["QTI_PIE_PG_SECRETS"] ?? []),
    ],
    installed,
    name,
    owner,
    server,
    settings,
  };

  yield* runMade(run, server, password).pipe(
    Effect.onError(() => runCleared(run).pipe(Effect.catch((left) => Console.error(left.message)))),
  );
  yield* Effect.sync(() => {
    for (const key of Object.keys(process.env)) {
      if (
        key.startsWith("QTI_PIE_PG_") ||
        key === "QTI_PIE_MEDIA" ||
        key === "QTI_PIE_GRIZZLE_DIR" ||
        key === "QTI_PIE_GRIZZLE_CONFIG" ||
        key === "QTI_PIE_GRIZZLE_MIGRATIONS" ||
        key === "QTI_PIE_GRIZZLE_PLAN_ADVICE"
      ) {
        delete process.env[key];
      }
    }

    const [first] = installations;

    Object.assign(process.env, settings, first === undefined ? {} : deploymentSettingsOf(first));
  });

  return run;
});

/**
 * The settings a test file's copy of the run's database is made and dropped under
 * (`#qti/test/file-database.ts`), from the run's first installation's grizzle config: its
 * migrations directory, resolved against the config file's own directory as grizzle's command line
 * resolves it, and its plan advice.
 *
 * @param installation - The installation.
 * @returns `QTI_PIE_GRIZZLE_MIGRATIONS` and `QTI_PIE_GRIZZLE_PLAN_ADVICE`.
 */
const deploymentSettingsOf = ({ config, grizzle }: Installation) => ({
  QTI_PIE_GRIZZLE_MIGRATIONS: path.resolve(path.dirname(config), grizzle.migrations),
  QTI_PIE_GRIZZLE_PLAN_ADVICE: grizzle.planAdvice,
});

/**
 * A suite's Vitest global setup over its installations: it opens the run's database before any test
 * file opens ({@link runOpened}), and its teardown drops it when the last has closed
 * ({@link runCleared}).
 *
 * @param installations - The suite's installations.
 * @param processes - The processes the suite opens their logins from at once, its workers and
 *   any child a worker spawns: within every login's connection limit.
 * @returns The setup, which rejects with the failed step's error, and runs no test file then.
 */
export const runDatabaseSetup =
  (installations: readonly Installation[], processes: number) =>
  async (): Promise<() => Promise<void>> => {
    const run = await Effect.runPromise(
      runOpened(installations, processes).pipe(Effect.provide(NodeServices.layer)),
    );

    return () => Effect.runPromise(runCleared(run).pipe(Effect.provide(NodeServices.layer)));
  };
