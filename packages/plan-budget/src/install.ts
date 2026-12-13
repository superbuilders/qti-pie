/**
 * A composition's scratch installation: a fresh database on the test's cluster, owned by a role of
 * its own, its committed migrations applied by `grizzle migrate` as that owner, and every login
 * given the owner's password, which the measured sessions sign in with. Each login role plans
 * generically (`plan_cache_mode = force_generic_plan`), which grizzle's migration stores as its
 * role default, so every measured session plans as grizzle's do.
 *
 * The cluster is the caller's, reached over its socket as a superuser for the installation's own
 * setup, and over verify-full TLS on localhost for the migration, as grizzle connects. It must be a
 * cluster of the test's own, never a live, staging or production database. It must preload
 * pg_stat_statements, whose view the second check reads every action's pages from: the installation
 * creates the extension in the cluster's `postgres` database, where the view is read, and asks the
 * extension's own state before it drops anything, so a cluster that does not preload it is refused
 * with the extension's error, which names `shared_preload_libraries`, and keeps no extension, the
 * two statements sharing one implicit transaction.
 *
 * @module
 */
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Effect, Record as Rec, Schema } from "effect";
import { Client } from "pg";
import { rowsOf } from "#plan-budget/rows.ts";

/**
 * A step of the installation failed: a statement of the superuser's, or the migration.
 */
export class InstallFailed extends Schema.TaggedError<InstallFailed>()("InstallFailed", {
  detail: Schema.String,
  step: Schema.String,
}) {
  /**
   * The step, what failed, and the repair.
   */
  override get message(): string {
    return `Installing the scratch database failed at ${this.step}: ${this.detail}. The cluster must be the test's own, reached over its socket as a superuser, preloading pg_stat_statements: fix the one that is not, then install again.`;
  }
}

/**
 * The names a catalog query answers, one row each.
 */
const Names = Schema.Array(Schema.Struct({ name: Schema.String }));

/**
 * An extension the superuser makes before an installation's migration, in its schema.
 */
export interface Extension {
  readonly name: string;
  readonly schema: string;
}

/**
 * Where and what to install.
 */
interface Installation {
  /**
   * The database, which is also its installation's role prefix.
   */
  readonly database: string;
  /**
   * The cluster's socket folder and port, and its CA for verify-full TLS on localhost.
   */
  readonly socket: string;
  readonly port: number;
  readonly ca: string;
  /**
   * The superuser the setup runs as.
   */
  readonly superuser: string;
  /**
   * The package folder `grizzle migrate` runs in, its grizzle CLI, and the config it migrates.
   */
  readonly packageDir: string;
  readonly grizzle: string;
  readonly config: string;
  /**
   * The whole seconds `grizzle migrate --lock-wait` waits at most for a folder's locks taken at
   * once; grizzle requires it of every migrate and states no default.
   */
  readonly lockWait: number;
  /**
   * Settings the config reads besides the installation's own.
   */
  readonly env: Readonly<Record<string, string>>;
  /**
   * The folder the owner's and logins' passwords are written to, mode 700.
   */
  readonly secrets: string;
  /**
   * Extensions the composition's migrations type columns by and its owner may not create itself,
   * an untrusted one (metis's lesson embeddings take pgvector in `vector_ext`, which its test
   * cluster's template carries): each made by the superuser in its schema, usable by every role,
   * before the migration. None for most compositions.
   */
  readonly extensions: readonly Extension[];
}

/**
 * A session of the superuser's on one of the cluster's databases, for `use`, ended after it.
 *
 * @param install - The installation.
 * @param database - The database it runs in.
 * @param step - What it is, for a failure.
 * @param use - What runs on the session.
 * @returns What `use` answers.
 */
const asSuperuser = <A>(
  install: Installation,
  database: string,
  step: string,
  use: (client: Client) => Effect.Effect<A, InstallFailed>,
): Effect.Effect<A, InstallFailed> =>
  Effect.acquireUseRelease(
    Effect.tryPromise({
      catch: (cause) => new InstallFailed({ detail: String(cause), step: `${step}: connect` }),
      try: async () => {
        const client = new Client({
          database,
          host: install.socket,
          port: install.port,
          user: install.superuser,
        });

        await client.connect();

        return client;
      },
    }),
    use,
    (client) => Effect.promise(() => client.end()),
  );

/**
 * Statements run as the superuser, their answers unread.
 *
 * @param install - The installation.
 * @param database - The database they run in.
 * @param step - What they are, for a failure.
 * @param sql - The statements.
 * @returns Completes once they ran.
 */
const runAsSuperuser = (
  install: Installation,
  database: string,
  step: string,
  sql: string,
): Effect.Effect<void, InstallFailed> =>
  asSuperuser(install, database, step, (client) =>
    Effect.asVoid(
      Effect.tryPromise({
        catch: (cause) => new InstallFailed({ detail: String(cause), step }),
        try: () => client.query(sql),
      }),
    ),
  );

/**
 * The names a catalog query answers as the superuser, on the cluster's `postgres` database.
 *
 * @param install - The installation.
 * @param step - What the query is, for a failure.
 * @param sql - The query, whose rows are each a `name`.
 * @param values - Its parameters, `$1` onwards.
 * @returns The names, in its order.
 */
const namesAsSuperuser = (
  install: Installation,
  step: string,
  sql: string,
  values: readonly string[],
): Effect.Effect<readonly string[], InstallFailed> =>
  asSuperuser(install, "postgres", step, (client) =>
    Effect.map(
      rowsOf(client, sql, values, Names, (detail) => new InstallFailed({ detail, step })),
      (rows) => rows.map(({ name }) => name),
    ),
  );

/**
 * The roles of an installation of `database` among a cluster's, in the order they are dropped:
 * every role of its role space, `<database>__` (grizzle's roles and logins, and any the run's
 * tests made), then its owner, `<database>_owner`, who owns them. No other database's role is one,
 * though its name starts `<database>_` too: the database `pb_other`'s owner `pb_other_owner` and
 * its roles `pb_other__…` are its own installation's.
 *
 * @param database - The installation's database.
 * @param roles - Every role of the cluster.
 * @returns The installation's, in the order they are dropped.
 */
export const installationRolesOf = (
  database: string,
  roles: readonly string[],
): readonly string[] => [
  ...roles.filter((name) => name.startsWith(`${database}__`)).toSorted(),
  ...roles.filter((name) => name === `${database}_owner`),
];

/**
 * The environment `grizzle migrate` runs in: the parent's, but for the password command, which
 * pantry's migration connection would read before the owner's password and run for a role of the
 * shared server's, then the composition's settings, then the installation's own.
 *
 * @param parent - The parent process's environment.
 * @param install - The installation.
 * @param owner - The installation's owner, who migrates.
 * @param password - The owner's password.
 * @returns The environment.
 */
export const migrationEnvOf = (
  parent: Readonly<Record<string, string | undefined>>,
  install: Pick<Installation, "ca" | "database" | "env" | "port" | "secrets">,
  owner: string,
  password: string,
): Readonly<Record<string, string | undefined>> => ({
  ...Rec.remove(parent, "QTI_PIE_PG_PASSWORD_COMMAND"),
  ...install.env,
  QTI_PIE_PG_CA: install.ca,
  QTI_PIE_PG_DATABASE: install.database,
  QTI_PIE_PG_HOST: "localhost",
  QTI_PIE_PG_MIGRATION_PASSWORD: password,
  QTI_PIE_PG_MIGRATION_ROLE: owner,
  QTI_PIE_PG_PORT: String(install.port),
  QTI_PIE_PG_ROUTING: "direct",
  QTI_PIE_PG_SECRETS: install.secrets,
});

/**
 * A secret written into the installation's secrets folder, readable by its owner alone.
 *
 * @param install - The installation.
 * @param file - The secret's file, within the folder.
 * @param secret - The secret.
 * @returns Completes once it is written.
 */
const secretWritten = (
  install: Installation,
  file: string,
  secret: string,
): Effect.Effect<void, InstallFailed> =>
  Effect.try({
    catch: (cause) => new InstallFailed({ detail: String(cause), step: `secret ${file}` }),
    try: () => {
      writeFileSync(path.join(install.secrets, file), secret, { mode: 0o600 });
    },
  });

/**
 * A quoted identifier.
 *
 * @param name - The name.
 * @returns Its quoted spelling.
 */
const quoted = (name: string): string => `"${name.replaceAll('"', '""')}"`;

/**
 * The installation, made fresh: its secrets folder is made anew, so nothing a run before kept in it
 * outlives the installation it was of (its passwords, and a composition's population state where
 * the composition keeps it there, as the ledger's `population.json`), and the database and the
 * installation's roles a run before left ({@link installationRolesOf}) are dropped, no other
 * database's among them.
 *
 * @param install - The installation.
 * @returns Completes once every login can sign in.
 */
export const installFresh = (install: Installation) =>
  Effect.gen(function* installFreshOf() {
    const owner = `${install.database}_owner`;
    const password = randomBytes(24).toString("hex");

    yield* Effect.try({
      catch: (cause) => new InstallFailed({ detail: String(cause), step: "secrets folder" }),
      try: () => {
        rmSync(install.secrets, { force: true, recursive: true });
        mkdirSync(install.secrets, { mode: 0o700, recursive: true });
      },
    });
    yield* runAsSuperuser(
      install,
      "postgres",
      "pg_stat_statements",
      "CREATE EXTENSION IF NOT EXISTS pg_stat_statements; SELECT pg_stat_statements_info()",
    );
    yield* runAsSuperuser(
      install,
      "postgres",
      "drop database",
      `DROP DATABASE IF EXISTS ${quoted(install.database)} WITH (FORCE)`,
    );

    const left = installationRolesOf(
      install.database,
      yield* namesAsSuperuser(install, "roles left", "SELECT rolname AS name FROM pg_roles", []),
    );

    yield* Effect.forEach(
      left,
      (name) =>
        runAsSuperuser(
          install,
          "postgres",
          "drop role",
          `DROP OWNED BY ${quoted(name)}; DROP ROLE ${quoted(name)}`,
        ),
      {
        discard: true,
      },
    );
    yield* runAsSuperuser(
      install,
      "postgres",
      "owner",
      `CREATE ROLE ${quoted(owner)} LOGIN CREATEDB CREATEROLE REPLICATION PASSWORD '${password}'; GRANT SET ON PARAMETER session_preload_libraries TO ${quoted(owner)}`,
    );
    yield* Effect.try({
      catch: (cause) => new InstallFailed({ detail: String(cause), step: "database" }),
      try: () =>
        execFileSync(
          process.execPath,
          ["--disable-proto=delete", "--disable-sigusr1", install.config, "ensure"],
          {
            cwd: install.packageDir,
            env: migrationEnvOf(process.env, install, owner, password),
            stdio: "inherit",
          },
        ),
    });
    yield* secretWritten(install, "owner.password", password);
    yield* Effect.forEach(
      install.extensions,
      ({ name, schema }) =>
        runAsSuperuser(
          install,
          install.database,
          `extension ${name}`,
          `CREATE SCHEMA IF NOT EXISTS ${quoted(schema)}; CREATE EXTENSION IF NOT EXISTS ${quoted(name)} SCHEMA ${quoted(schema)}; GRANT USAGE ON SCHEMA ${quoted(schema)} TO PUBLIC`,
        ),
      { discard: true },
    );
    yield* Effect.try({
      catch: (cause) => new InstallFailed({ detail: String(cause), step: "grizzle migrate" }),
      try: () =>
        execFileSync(
          process.execPath,
          [
            "--disable-proto=delete",
            "--disable-sigusr1",
            install.grizzle,
            "migrate",
            install.config,
            "--lock-wait",
            String(install.lockWait),
          ],
          {
            cwd: install.packageDir,
            env: migrationEnvOf(process.env, install, owner, password),
            stdio: "inherit",
          },
        ),
    });

    const logins = yield* namesAsSuperuser(
      install,
      "logins",
      "SELECT rolname AS name FROM pg_roles WHERE rolcanlogin AND starts_with(rolname, $1)",
      [`${install.database}__`],
    );

    yield* Effect.forEach(
      logins,
      (name) =>
        Effect.gen(function* loginOf() {
          yield* runAsSuperuser(
            install,
            "postgres",
            "login password",
            `ALTER ROLE ${quoted(name)} PASSWORD '${password}'`,
          );
          yield* secretWritten(install, `${name}.password`, password);
        }),
      { discard: true },
    );
  });
