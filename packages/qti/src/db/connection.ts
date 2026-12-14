/**
 * Where this package connects: the PostgreSQL 19 server its `QTI_PIE_PG_*` settings name, each one
 * required and read once, as scripts/db.sh reads them, as grizzle's runtime reaches it
 * (`@bjornpagen/grizzle/run`): the server over the network ({@link clusterReach}, a `NetworkReach`)
 * and each login role's password ({@link clusterCredential}, a `Credential`), which a boundary
 * hands `NodeDb.layer` with the generated login. Installing and migrating is `grizzle migrate`'s,
 * the command line's alone: Next has no programmatic deployment, installation keys or role
 * prefixes, so nothing here signs in as the migration identity. Pantry runs no server of its own: a
 * lane takes a database, and an owner role of its own, on the machine's shared server (README, "The
 * database").
 */
import { regex } from "arkregex";
import {
  branchIdOf,
  type Credential,
  type NetworkReach,
  type Routing,
  SecretUnavailable,
} from "@bjornpagen/grizzle/run";
import * as NodeChildProcessSpawner from "@effect/platform-node/NodeChildProcessSpawner";
import * as NodeFileSystem from "@effect/platform-node/NodeFileSystem";
import * as NodePath from "@effect/platform-node/NodePath";
import {
  Config,
  Context,
  Duration,
  Effect,
  FileSystem,
  Layer,
  Option,
  Redacted,
  Ref,
  Result,
  Schema,
  Stream,
} from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";

/**
 * The longest delay Node's timers keep: a password command's bound is one timer, so it stays
 * within it.
 *
 * @limitKind published
 * @owner Node v26.13.1's timers (lib/internal/timers.js)
 * @unit milliseconds
 * @scope one timer's delay; a longer one is set to 1
 * @constraint hard quota
 * @source https://github.com/nodejs/node/blob/v26.13.1/lib/internal/timers.js#L173
 * @quote const TIMEOUT_MAX = 2 ** 31 - 1;
 * @verified 2026-11-16
 */
const timerMaxMs = 2 ** 31 - 1;

/**
 * The bound of one run of the password command, `QTI_PIE_PG_PASSWORD_COMMAND`, where its operator
 * sets no `QTI_PIE_PG_PASSWORD_COMMAND_TIMEOUT`: long enough for a sign-in the command runs to
 * prompt and be answered by hand.
 *
 * @limitKind provisional
 * @owner pantry's cluster connection (src/db/connection.ts, passwordCommandSetting's default)
 * @unit seconds
 * @scope each run of the password command for one role, where its operator sets no bound
 * @guards a password command that hangs (a sign-in nobody answers) holds every connection attempt that waits for it,
 *   with no failure
 * @measure time the password commands operators set (a cloud CLI's sign-in by hand and with a cached session), and
 *   keep a bound above the slowest sign-in answered by hand
 * @origin written in qti-pie before it moved into edullm, and carried in with it (f66ecbbd8, 2026-11-13), with no
 *   evidence
 * @recorded 2026-11-16
 */
const passwordCommandTimeoutSeconds = 60;

/**
 * How long a password command that is being stopped has to exit after SIGTERM before its process
 * group is sent SIGKILL. Effect's child process sends no SIGKILL unless told, and waits for the
 * exit with no limit.
 *
 * @limitKind provisional
 * @owner pantry's cluster connection (src/db/connection.ts, runPasswordCommand)
 * @unit seconds
 * @scope each stop of one run of the password command, between its SIGTERM and its SIGKILL
 * @guards a password command that ignores SIGTERM holds its run open past its bound for as long as it runs, since the
 *   stop waits for its exit
 * @measure time how long the password commands operators set take to exit on SIGTERM, and keep a grace above the
 *   slowest
 * @origin written in qti-pie before it moved into edullm, and carried in with it (f66ecbbd8, 2026-11-13), with no
 *   evidence
 * @recorded 2026-11-16
 */
const passwordCommandKillGraceSeconds = 1;

/**
 * The server's CA certificate could not be read: the file `QTI_PIE_PG_CA` names.
 */
export class ClusterConfigError extends Schema.TaggedError<ClusterConfigError>()(
  "ClusterConfigError",
  { path: Schema.String, reason: Schema.String },
) {
  /**
   * The unreadable file, why the file system could not read it, and how to supply it.
   */
  override get message(): string {
    return `Cannot read the database's CA certificate at ${this.path}, the file QTI_PIE_PG_CA names: ${this.reason}. Set QTI_PIE_PG_CA to a readable PEM file: the shared server's CA, or the certificate bundle of the server's RDS region.`;
  }
}

/**
 * The password command `QTI_PIE_PG_PASSWORD_COMMAND` names exited with a code other than 0 for a
 * role, so it gave no password, whatever it printed: the failure of a primed credential, which runs
 * it before any attempt ({@link primedCredential}), and the detail of a sign-in's grizzle
 * `SecretUnavailable`.
 *
 * Its message names the command, the role and the exit code, and says how to see why, as
 * {@link ClusterConfigError}'s names its remedy: the command line prints a failure's message.
 */
export class PasswordCommandFailed extends Schema.TaggedError<PasswordCommandFailed>()(
  "PasswordCommandFailed",
  { command: Schema.String, exitCode: Schema.Number, role: Schema.String },
) {
  /**
   * The command, the role it was run for, its exit code, and how to see why it failed.
   */
  override get message(): string {
    return `The password command ${this.command} exited with code ${String(this.exitCode)} for the role ${this.role}, so the connection has no password. Run it by hand with ${this.role} as its one argument to see why it fails, and sign in if it asks you to; or unset QTI_PIE_PG_PASSWORD_COMMAND to read each role's password file instead.`;
  }
}

/**
 * The password command `QTI_PIE_PG_PASSWORD_COMMAND` names exited with 0 for a role and printed
 * nothing but whitespace, so it gave no password: failing as {@link PasswordCommandFailed} does.
 */
export class PasswordCommandSilent extends Schema.TaggedError<PasswordCommandSilent>()(
  "PasswordCommandSilent",
  { command: Schema.String, role: Schema.String },
) {
  /**
   * The command, the role it was run for, and what it must print.
   */
  override get message(): string {
    return `The password command ${this.command} exited with code 0 for the role ${this.role} but printed no password on standard output. QTI_PIE_PG_PASSWORD_COMMAND must print the role's password; run it by hand with ${this.role} as its one argument to check that it is signed in.`;
  }
}

/**
 * The password command `QTI_PIE_PG_PASSWORD_COMMAND` names was still running for a role when its
 * bound, `QTI_PIE_PG_PASSWORD_COMMAND_TIMEOUT`, passed, so it was killed and gave no password:
 * failing as {@link PasswordCommandFailed} does.
 */
export class PasswordCommandTimedOut extends Schema.TaggedError<PasswordCommandTimedOut>()(
  "PasswordCommandTimedOut",
  { command: Schema.String, role: Schema.String, timeout: Schema.String },
) {
  /**
   * The command, the role it was run for, its bound, and how to give it longer.
   */
  override get message(): string {
    return `The password command ${this.command} did not finish within ${this.timeout} for the role ${this.role}, so it was stopped and the connection has no password. Give QTI_PIE_PG_PASSWORD_COMMAND_TIMEOUT a longer limit, such as '2 minutes', if its sign-in needs more time, or run it by hand with ${this.role} as its one argument to see where it waits.`;
  }
}

/**
 * The password command `QTI_PIE_PG_PASSWORD_COMMAND` names could not be run to its end for a role:
 * no executable is at the path, it may not be run, or its output or exit could not be read, as the
 * spawner's `PlatformError` says. Failing as {@link PasswordCommandFailed} does.
 */
export class PasswordCommandNotRun extends Schema.TaggedError<PasswordCommandNotRun>()(
  "PasswordCommandNotRun",
  { command: Schema.String, reason: Schema.String, role: Schema.String },
) {
  /**
   * The command, the role it was run for, the spawner's reason, and what the setting must name.
   */
  override get message(): string {
    return `The password command ${this.command} could not be run for the role ${this.role}: ${this.reason}. Set QTI_PIE_PG_PASSWORD_COMMAND to the path of an executable that prints a role's password; it runs without a shell, so the setting names one file and holds no arguments.`;
  }
}

/**
 * A login's password file, `<QTI_PIE_PG_SECRETS>/<role>.password`, holds nothing but whitespace, so
 * it gives no password: the detail of a sign-in's grizzle `SecretUnavailable`, as
 * {@link PasswordCommandSilent} is the command's.
 */
export class PasswordFileEmpty extends Schema.TaggedError<PasswordFileEmpty>()(
  "PasswordFileEmpty",
  { path: Schema.String },
) {
  /**
   * The file, and how to give it its password again.
   */
  override get message(): string {
    return `The password file ${this.path} holds no password. Write the login's existing password there, or set QTI_PIE_PG_SECRETS to the folder that holds them; only scripts/db.sh secrets writes a new one, and only for a database where none of the installation's roles exists yet.`;
  }
}

/**
 * A login's password file, `<QTI_PIE_PG_SECRETS>/<role>.password`, is absent: the detail of a
 * sign-in's grizzle `SecretUnavailable`. Nothing here ever writes one, so a role that already
 * exists keeps the password it has: a role renamed by a crossing keeps its former role's password,
 * which the operator carries to the new name's file before migrate.
 */
export class PasswordFileMissing extends Schema.TaggedError<PasswordFileMissing>()(
  "PasswordFileMissing",
  { path: Schema.String, role: Schema.String },
) {
  /**
   * The role, the file it expects, and the two ways to give it.
   */
  override get message(): string {
    return `The login role ${this.role} has no password file at ${this.path}, and no sign-in or connection writes one. Write the role's existing password there (a role renamed by the V1 crossing keeps its former role's password: copy the former role's file to this name), or, for a fresh database where none of the installation's roles exists yet, run scripts/db.sh secrets before scripts/db.sh migrate.`;
  }
}

/**
 * Every way the password command gives no password.
 */
export type PasswordCommandError =
  | PasswordCommandFailed
  | PasswordCommandNotRun
  | PasswordCommandSilent
  | PasswordCommandTimedOut;

/**
 * A database name pantry accepts: PostgreSQL's rule for a name written unquoted and kept whole,
 * lowercase letters, digits and `_`, led by a letter, at most 63 bytes, past which PostgreSQL
 * truncates it. scripts/db.sh creates the database by the same rule. (v1 held it to grizzle's
 * role-prefix rule, the database naming its installation's roles; Next installs each login role
 * under its own name, with no prefix.)
 *
 * @see https://www.postgresql.org/docs/current/sql-syntax-lexical.html#SQL-SYNTAX-IDENTIFIERS
 */
export const DatabaseName = Schema.String.check(
  Schema.isPattern(regex("^[a-z][a-z0-9_]{0,62}$", "u"), {
    message:
      "Use a lowercase letter, then at most 62 lowercase letters, digits or underscores, so PostgreSQL keeps the database's name whole",
  }),
).pipe(Schema.brand("DatabaseName"));

/**
 * A name {@link DatabaseName} has judged.
 */
export type DatabaseName = typeof DatabaseName.Type;

/**
 * The database a connection names, `QTI_PIE_PG_DATABASE`, a lane's own. It has no default:
 * a suite reads `Config.option(clusterDatabase)` to skip where no database is named.
 */
export const clusterDatabase = Config.schema(DatabaseName, "QTI_PIE_PG_DATABASE");

/**
 * The text of a branch routing, `branch:` and the branch's id.
 */
const branchRoutingPrefix = "branch:";

/**
 * The routing a routing's text names: `direct`, or a branch's, its id the text after `branch:`,
 * which grizzle judges as it reads a branch's id (`branchIdOf`: lowercase ASCII letters and
 * digits, nonempty).
 *
 * @param text - The text.
 * @returns Grizzle's routing, or the refusal of a text that names none.
 */
const routingOfText = (text: string): Result.Result<Routing, string> =>
  text === "direct"
    ? Result.succeed({ tag: "Direct" })
    : text.startsWith(branchRoutingPrefix)
      ? Result.match(branchIdOf(text.slice(branchRoutingPrefix.length)), {
          onFailure: () =>
            Result.fail(
              `${text} names no branch: a branch's id is lowercase ASCII letters and digits, nonempty, as grizzle admits it`,
            ),
          onSuccess: (branch) => Result.succeed({ branch, tag: "Branch" }),
        })
      : Result.fail(
          `${text} names no routing: write direct, for a server reached with no router in front of it, or branch:<id>, for a PlanetScale branch`,
        );

/**
 * How every connection names its role in the startup packet's `user`, as text: grizzle's `Routing`
 * (`@bjornpagen/grizzle/run`), `direct` for the role's own name, which a server reached with no
 * router in front reads (the machine's shared server), or `branch:<id>` for `<role>.<id>`, which
 * PlanetScale's proxy routes to the branch whose id `<id>` is, stripping the suffix before the
 * server signs the session in as the role (production's PS-1280, `branch:0emd77qoyua9`). Any other
 * text is refused ({@link routingOfText}).
 *
 * @see https://planetscale.com/docs/postgres/connecting/roles
 */
export const RoutingText = Schema.String.check(
  Schema.makeFilter((text: string) =>
    Result.match(routingOfText(text), { onFailure: (refusal) => refusal, onSuccess: () => true }),
  ),
);

/**
 * The routing of every connection, `QTI_PIE_PG_ROUTING` ({@link RoutingText}), required. The text
 * was judged when the setting was read, so its refusal here is a defect.
 */
export const clusterRouting = Config.map(Config.schema(RoutingText, "QTI_PIE_PG_ROUTING"), (text) =>
  Result.getOrThrow(routingOfText(text)),
);

/**
 * The server's settings, read from the same variables scripts/db.sh reads, each required: a
 * missing one fails with Effect's `ConfigError`, naming the variable, before any file is read.
 *
 * - `ca` is the CA file a connection verifies the server against, `QTI_PIE_PG_CA`.
 * - `database` is the lane's database, `QTI_PIE_PG_DATABASE` ({@link clusterDatabase}).
 * - `host` is the server's host, `QTI_PIE_PG_HOST`, which its certificate must name.
 * - `port` is the server's port, `QTI_PIE_PG_PORT`.
 * - `routing` is how each connection names its role to the server, `QTI_PIE_PG_ROUTING`
 *   ({@link clusterRouting}).
 */
const clusterSettings = Config.all({
  ca: Config.String("QTI_PIE_PG_CA"),
  database: clusterDatabase,
  host: Config.String("QTI_PIE_PG_HOST"),
  port: Config.Port("QTI_PIE_PG_PORT"),
  routing: clusterRouting,
});

/**
 * The server's settings as {@link clusterSettings} parses them.
 */
type ServerSettings = Config.Success<typeof clusterSettings>;

/**
 * A password command's bound: a positive duration whose milliseconds stay within
 * {@link timerMaxMs}, the one timer that bounds the command's run.
 */
const PasswordCommandTimeout = Schema.DurationFromString.check(
  Schema.makeFilter(
    (timeout: Duration.Duration) =>
      Duration.isPositive(timeout) && Duration.toMillis(timeout) <= timerMaxMs,
    {
      message:
        "Use a positive duration of at most 24 days, such as '90 seconds' or '2 minutes', so it stays within what Node's timers keep",
    },
  ),
);

/**
 * The password command and its bound, where `QTI_PIE_PG_PASSWORD_COMMAND` names one.
 */
interface PasswordCommand {
  readonly command: string;
  readonly timeout: Duration.Duration;
}

/**
 * The executable that gives each role its password, `QTI_PIE_PG_PASSWORD_COMMAND`, none where it is
 * unset or empty (Effect's providers read an empty variable as unset), as scripts/db.sh reads it,
 * with the bound of one run of it, `QTI_PIE_PG_PASSWORD_COMMAND_TIMEOUT`, 60 seconds
 * ({@link passwordCommandTimeoutSeconds}) where it is unset or empty. Where the command is set, it
 * replaces each login's password file.
 *
 * The bound is long enough for a sign-in the command runs to prompt and be answered by hand.
 * scripts/db.sh puts none on its own runs: it runs the command before it starts psql.
 */
const passwordCommandSetting: Config.Config<Option.Option<PasswordCommand>> = Config.all({
  command: Config.option(Config.String("QTI_PIE_PG_PASSWORD_COMMAND")),
  timeout: Config.schema(PasswordCommandTimeout, "QTI_PIE_PG_PASSWORD_COMMAND_TIMEOUT").pipe(
    Config.withDefault(Duration.seconds(passwordCommandTimeoutSeconds)),
  ),
}).pipe(
  Config.map(({ command, timeout }) =>
    Option.map(command, (executable) => ({ command: executable, timeout })),
  ),
);

/**
 * Where each login's password comes from: the password command, run for the login's role, or the
 * folder of its password files, `QTI_PIE_PG_SECRETS`, where `scripts/db.sh migrate` writes them,
 * which is required where no command is set.
 */
type LoginPasswords =
  | { readonly _tag: "command"; readonly command: PasswordCommand }
  | { readonly _tag: "files"; readonly secrets: string };

/**
 * The logins' password source ({@link LoginPasswords}), read from the password command's setting
 * and, where it names none, from `QTI_PIE_PG_SECRETS`.
 */
const loginPasswordsSetting: Config.Config<LoginPasswords> = passwordCommandSetting.pipe(
  Config.flatMap((command) =>
    Option.match(command, {
      onNone: () =>
        Config.map(Config.String("QTI_PIE_PG_SECRETS"), (secrets): LoginPasswords => ({
          _tag: "files",
          secrets,
        })),
      onSome: (named) => Config.succeed<LoginPasswords>({ _tag: "command", command: named }),
    }),
  ),
);

/**
 * How long a password command that is being stopped has to exit after SIGTERM before its process
 * group is sent SIGKILL, so one that ignores SIGTERM cannot hold its run open past its bound
 * ({@link passwordCommandKillGraceSeconds}).
 */
const commandKillGrace = Duration.seconds(passwordCommandKillGraceSeconds);

/**
 * The Node services a password command runs under: the child process spawner,
 * with the file system and path services it reads.
 */
const processServices = NodeChildProcessSpawner.layer.pipe(
  Layer.provideMerge(Layer.mergeAll(NodeFileSystem.layer, NodePath.layer)),
);

/**
 * Run the password command once for one role: the executable itself, never a shell, with the
 * role's name as its one argument, its standard input and error the process's own, so a sign-in
 * it runs can prompt and report, and its standard output, trimmed, the password. It runs as a child
 * of this Node process, so it needs no service of its caller's, as grizzle's `Credential`'s
 * `secret` takes none.
 *
 * The command's bound is its own: past it, the run's scope closes, which sends the command's
 * process group SIGTERM, then SIGKILL after {@link commandKillGrace}, and waits until every process
 * of the group is gone; only then does the run fail. The bound races the spawn and the read inside
 * the scope, never the scoped run itself: a race resumes with its winner without awaiting its
 * loser's interruption (Effect's `raceFirst`, which `timeout` is), so a bound around the scoped
 * run failed while the stop was still in flight, and a process of the group could outlive the
 * failure. Nothing
 * else stops it: grizzle runs a sign-in's secret detached from the sign-in (node-postgres's
 * password callback, `Effect.runPromise`), so a sign-in that times out or is interrupted leaves the
 * command to this bound.
 *
 * It fails with a {@link PasswordCommandNotRun} where the spawner cannot run it or read its output
 * or exit, a {@link PasswordCommandFailed} for an exit code other than 0, whatever it printed, a
 * {@link PasswordCommandSilent} for an output of whitespace alone, and a
 * {@link PasswordCommandTimedOut} once its bound passes.
 *
 * @param passwordCommand - The command and its bound.
 * @param passwordCommand.command - The executable, `QTI_PIE_PG_PASSWORD_COMMAND`.
 * @param passwordCommand.timeout - The bound, `QTI_PIE_PG_PASSWORD_COMMAND_TIMEOUT`.
 * @param role - The PostgreSQL role the password is for.
 * @returns The password.
 */
const runPasswordCommand = (
  { command, timeout }: PasswordCommand,
  role: string,
): Effect.Effect<Redacted.Redacted, PasswordCommandError> =>
  Effect.gen(function* passwordCommandRun() {
    const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
    const ran = yield* Effect.gen(function* passwordCommandSpawned() {
      const handle = yield* spawner.spawn(
        ChildProcess.make(command, [role], {
          forceKillAfter: commandKillGrace,
          stderr: "inherit",
          stdin: "inherit",
          stdout: "pipe",
        }),
      );

      return yield* Effect.all(
        { exitCode: handle.exitCode, output: Stream.mkString(Stream.decodeText(handle.stdout)) },
        { concurrency: "unbounded" },
      );
    }).pipe(Effect.timeoutOption(timeout));
    if (Option.isNone(ran)) {
      return yield* new PasswordCommandTimedOut({
        command,
        role,
        timeout: Duration.format(timeout),
      });
    }

    const { exitCode, output } = ran.value;
    const password = output.trim();
    if (exitCode !== ChildProcessSpawner.ExitCode(0)) {
      return yield* new PasswordCommandFailed({ command, exitCode, role });
    }

    if (password === "") {
      return yield* new PasswordCommandSilent({ command, role });
    }

    return Redacted.make(password);
  }).pipe(
    Effect.scoped,
    Effect.catchTag("PlatformError", (cause) =>
      Effect.fail(new PasswordCommandNotRun({ command, reason: cause.message, role })),
    ),
    Effect.provide(processServices),
    Effect.withSpan("db.passwordCommand", { attributes: { role } }),
  );

/**
 * A role's password at a sign-in from the password command: a run of it for the role, whose
 * failure fails the sign-in with grizzle's `SecretUnavailable`, its detail the command's
 * {@link PasswordCommandError}'s message.
 *
 * @param passwordCommand - The command and its bound.
 * @param role - The PostgreSQL role the password is for.
 * @returns The sign-in's secret.
 */
const attemptPassword = (
  passwordCommand: PasswordCommand,
  role: string,
): Effect.Effect<Redacted.Redacted, SecretUnavailable> =>
  runPasswordCommand(passwordCommand, role).pipe(
    Effect.mapError((cause) => new SecretUnavailable({ detail: cause.message, role })),
  );

/**
 * A credential's secret where the password command's first run for one role, `primed`, has been
 * made already: the first sign-in as that role reads the password that run printed, and every
 * other sign-in, as that role again or as another, runs the command again ({@link attemptPassword}),
 * so a credential that expires, such as an RDS IAM token, is new for each session.
 *
 * The run made first is the one the caller waits for, outside every sign-in, so a sign-in it runs
 * by hand is bounded by the command's bound alone, and its failure is this package's own error as
 * it is. In a sign-in the same failure is only the detail of grizzle's `SecretUnavailable`.
 *
 * @param passwordCommand - The command and its bound.
 * @param primed - The role the command has run for, and the password it printed.
 * @param primed.password - The password.
 * @param primed.role - The PostgreSQL role.
 * @returns The credential's secret.
 */
const primedPassword = Effect.fnUntraced(function* primedPassword(
  passwordCommand: PasswordCommand,
  primed: { readonly password: Redacted.Redacted; readonly role: string },
) {
  const waiting = yield* Ref.make(Option.some(primed.password));
  const secret = (role: string): Effect.Effect<Redacted.Redacted, SecretUnavailable> =>
    role === primed.role
      ? Ref.getAndSet(waiting, Option.none()).pipe(
          Effect.flatMap((first) =>
            Option.match(first, {
              onNone: () => attemptPassword(passwordCommand, role),
              onSome: (printed) => Effect.succeed(printed),
            }),
          ),
        )
      : attemptPassword(passwordCommand, role);

  return secret;
});

/**
 * The name of a copy of the lane's database a test file takes (`#qti/test/file-database.ts`):
 * the lane's name ({@link DatabaseName}), `_` and the file's suffix. A copy is no installation of
 * its own (it keeps its template's roles), so its name keeps PostgreSQL's rule for a name written
 * unquoted and kept whole: lowercase letters, digits and `_`, led by a letter, at most 63 bytes,
 * past which PostgreSQL truncates it.
 *
 * @see https://www.postgresql.org/docs/current/sql-syntax-lexical.html#SQL-SYNTAX-IDENTIFIERS
 */
export const DatabaseCopyName = Schema.String.check(
  Schema.isPattern(regex("^[a-z][a-z0-9_]{0,62}$", "u"), {
    message:
      "Use a lowercase letter, then at most 62 lowercase letters, digits or underscores, so PostgreSQL keeps the copy's name whole",
  }),
).pipe(Schema.brand("DatabaseCopyName"));

/**
 * A name {@link DatabaseCopyName} has judged.
 */
export type DatabaseCopyName = typeof DatabaseCopyName.Type;

/**
 * The database a test file's connections name in place of `QTI_PIE_PG_DATABASE`'s, a copy of it of
 * the file's own (`#qti/test/file-database.ts`), or none, the live default, for the database the
 * settings name. A copy keeps its template's roles, so only the database a connection names
 * changes. Every reach this module builds ({@link clusterReach}) reads it, so a layer, a command
 * line run in the test's process and a session the test opens all reach the file's database with
 * no builder of their own.
 */
export const FileDatabase = Context.Reference<Option.Option<DatabaseCopyName>>(
  "pantry/db/FileDatabase",
  {
    defaultValue: () => Option.none(),
  },
);

/**
 * Read the server's CA and build from the settings where every session goes: grizzle's
 * `NetworkReach`, the host and port under grizzle's one TLS policy, verified full against the CA,
 * whose server certificate must name the host, at the settings' database or a test file's copy of
 * it ({@link FileDatabase}), each role named under the settings' routing.
 *
 * The CA is read through Effect's `FileSystem`, whichever the caller provides. It fails with a
 * {@link ClusterConfigError} when the CA is unreadable.
 *
 * @param settings - The server's settings ({@link clusterSettings}).
 * @returns The reach.
 */
const reachAt = (
  settings: ServerSettings,
): Effect.Effect<NetworkReach, ClusterConfigError, FileSystem.FileSystem> =>
  Effect.gen(function* reachedAt() {
    const fs = yield* FileSystem.FileSystem;
    const fileDatabase = yield* FileDatabase;
    const ca = yield* fs
      .readFileString(settings.ca)
      .pipe(
        Effect.mapError(
          (failure) => new ClusterConfigError({ path: settings.ca, reason: failure.message }),
        ),
      );
    const reach: NetworkReach = {
      ca: [ca],
      database: Option.getOrElse(fileDatabase, () => settings.database),
      host: settings.host,
      port: settings.port,
      routing: settings.routing,
      servername: settings.host,
      tag: "Network",
    };

    return reach;
  });

/**
 * Where every session of pantry's goes: the server the settings name, over the network
 * ({@link reachAt}). It fails with Effect's `ConfigError` for a missing or malformed setting,
 * before any file is read, and with a {@link ClusterConfigError} when the CA is unreadable.
 */
export const clusterReach = Effect.gen(function* clusterReach() {
  return yield* reachAt(yield* clusterSettings);
}).pipe(Effect.withSpan("db.clusterReach"));

/**
 * The password of a sign-in for a role where no password command is set: the one in
 * `<QTI_PIE_PG_SECRETS>/<role>.password`, trimmed. It only reads: where the file is absent it
 * fails with a {@link PasswordFileMissing} naming the role and the path, and where the file holds
 * nothing but whitespace, a {@link PasswordFileEmpty}. It never writes a password, so a role that
 * exists keeps its own.
 *
 * @param fs - The file system it is read from.
 * @param secrets - The folder of the logins' password files.
 * @param role - The PostgreSQL role, which names the file.
 * @returns The password.
 */
export const filePassword = (fs: FileSystem.FileSystem, secrets: string, role: string) =>
  Effect.gen(function* passwordFileRead() {
    const path = `${secrets}/${role}.password`;

    if (!(yield* fs.exists(path))) {
      return yield* new PasswordFileMissing({ path, role });
    }

    const password = (yield* fs.readFileString(path)).trim();

    if (password === "") {
      return yield* new PasswordFileEmpty({ path });
    }

    return Redacted.make(password);
  });

/**
 * How every login role signs in: grizzle's password `Credential`, its secret each role's password
 * at each sign-in, for whichever role a generated login names: from the password command where
 * `QTI_PIE_PG_PASSWORD_COMMAND` names one, run for the role, else the one scripts/db.sh gave the
 * role, read from `<QTI_PIE_PG_SECRETS>/<role>.password` ({@link filePassword}). A missing password,
 * a password file absent or a command that fails, is not found here: it fails each sign-in with
 * grizzle's `SecretUnavailable`, its detail this package's error's message.
 * {@link primedCredential} finds a failing command before any sign-in.
 *
 * It fails with Effect's `ConfigError` for a missing or malformed setting.
 */
export const clusterCredential = Effect.gen(function* clusterCredential() {
  const passwords = yield* loginPasswordsSetting;
  const fs = yield* FileSystem.FileSystem;
  const credential: Credential = {
    secret: (role) =>
      passwords._tag === "files"
        ? filePassword(fs, passwords.secrets, role).pipe(
            Effect.mapError((cause) => new SecretUnavailable({ detail: cause.message, role })),
          )
        : attemptPassword(passwords.command, role),
    tag: "Password",
  };

  return credential;
}).pipe(Effect.withSpan("db.clusterCredential"));

/**
 * The credential {@link clusterCredential} gives, except where `QTI_PIE_PG_PASSWORD_COMMAND` names
 * a command: building it then runs the command once for `role`, before any sign-in, and fails with
 * its {@link PasswordCommandError}; the first sign-in as that role reads that run's password, and
 * each later one runs the command again ({@link primedPassword}). A boundary builds its login's
 * credential with it, so a failing command fails the build with the command's own error, whose
 * message the command line prints.
 *
 * @param role - The login role the boundary signs in as: its generated login's `name`, the role
 *   grizzle installs under that very name.
 * @returns The credential; fails as {@link clusterCredential} does, and as the password command's
 *   first run does.
 */
export const primedCredential = (role: string) =>
  Effect.gen(function* primedCredential() {
    const passwords = yield* loginPasswordsSetting;

    if (passwords._tag === "files") {
      return yield* clusterCredential;
    }

    const first = yield* runPasswordCommand(passwords.command, role);
    const secret = yield* primedPassword(passwords.command, { password: first, role });
    const credential: Credential = { secret, tag: "Password" };

    return credential;
  }).pipe(Effect.withSpan("db.primedCredential", { attributes: { role } }));
