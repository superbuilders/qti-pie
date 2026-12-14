/**
 * Where this package connects: the PostgreSQL 19 server its `QTI_PIE_PG_*` settings name, each one
 * required and read once, as scripts/db.sh reads them, by the migration identity (`grizzle
 * migrate`, through grizzle.config.ts) and by a login (its `DbLayer`, src/db/layer.ts). Pantry runs
 * no server of its own: a lane takes a database, and an owner role of its own, on the machine's
 * shared server (README, "The database").
 */
import { regex } from "arkregex";
import net from "node:net";
import * as g from "@bjornpagen/grizzle/schema";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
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
import pg from "pg";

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
 * role, so it gave no password, whatever it printed: the failure of building the runtime's login
 * connection, which runs it before any attempt (`primedLoginConnection`), and the cause of a
 * connection attempt's `CredentialRefused`.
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
 * it gives no password: the cause of a connection attempt's `CredentialRefused`, as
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
 * A login's password file, `<QTI_PIE_PG_SECRETS>/<role>.password`, is absent: the cause of a
 * connection attempt's or a sign-in's `CredentialRefused`. Nothing here ever writes one, so a role
 * that already exists keeps the password it has: a role renamed by a crossing keeps its former
 * role's password, which the operator carries to the new name's file before migrate.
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
 * The longest database name a lane leases, which is its installation's role prefix: the longest in
 * use, edullm_keydigest_pantry; a test run's (`#qti/test/run-database.ts`) is 20 bytes. A
 * config's `rolePrefixBytes` states it (grizzle.config.ts), and grizzle refuses a longer prefix at
 * connect.
 */
export const leaseNameBytes = 23;

/**
 * A database name pantry accepts, which is also its installation's role prefix: exactly a role
 * prefix grizzle admits (`rolePrefixOf`, the one rule every installation's prefix keeps), refused
 * with grizzle's own words for the fault (`rolePrefixFaultText`). The name leads every cluster role
 * grizzle installs for the database, `<prefix>__<stem>`, so a name grizzle refuses as a prefix
 * would make a database that migrate then refuses. scripts/db.sh creates the database by this rule
 * (plan-budget's `src/database.ts`).
 */
export const DatabaseName = Schema.String.check(
  Schema.makeFilter((name: string) => {
    const prefix = gRuntime.rolePrefixOf(name);

    return Result.isSuccess(prefix)
      ? true
      : `${name} names the installation's role prefix, which grizzle admits only with ${gRuntime.rolePrefixFaultText(prefix.failure)}`;
  }),
).pipe(
  Schema.refine((name): name is gRuntime.RolePrefix =>
    Result.isSuccess(gRuntime.rolePrefixOf(name)),
  ),
  Schema.brand("DatabaseName"),
);

/**
 * A name {@link DatabaseName} has judged.
 */
export type DatabaseName = typeof DatabaseName.Type;

/**
 * The database a connection names, `QTI_PIE_PG_DATABASE`, which is also its installation's role
 * prefix, so a lane's database name is its prefix and two lanes never share one. It has no default:
 * a suite reads `Config.option(clusterDatabase)` to skip where no database is named.
 */
export const clusterDatabase = Config.schema(DatabaseName, "QTI_PIE_PG_DATABASE");

/**
 * The text of a branch routing, `branch:` and the branch's id.
 */
const branchRoutingPrefix = "branch:";

/**
 * The routing a {@link RoutingText} names: `direct`, or a branch's, its id the text after
 * `branch:`.
 *
 * @param text - The text, as {@link RoutingText} admits it.
 * @returns Grizzle's routing.
 */
const routingOfText = (text: string): gRuntime.Routing =>
  text.startsWith(branchRoutingPrefix)
    ? { branch: text.slice(branchRoutingPrefix.length), kind: "branch" }
    : { kind: "direct" };

/**
 * How every connection names its role in the startup packet's `user`, as text: grizzle's `Routing`
 * (`@bjornpagen/grizzle/runtime`), `direct` for the role's own name, which a server reached with no
 * router in front reads (the machine's shared server), or `branch:<id>` for `<role>.<id>`, which
 * PlanetScale's proxy routes to the branch whose id `<id>` is, stripping the suffix before the
 * server signs the session in as the role (production's PS-1280, `branch:0emd77qoyua9`). grizzle
 * judges the branch's id, as its transport parses a routing (`startupUserFor`): lowercase ASCII
 * letters and digits, nonempty. Any other text is refused.
 *
 * @see https://planetscale.com/docs/postgres/connecting/roles
 */
export const RoutingText = Schema.String.check(
  Schema.makeFilter((text: string) =>
    text === "direct" ||
    (text.startsWith(branchRoutingPrefix) &&
      Result.isSuccess(gRuntime.startupUserFor(routingOfText(text), "role")))
      ? true
      : `${text} names no routing: write direct, for a server reached with no router in front of it, or branch:<id>, for a PlanetScale branch, its id lowercase ASCII letters and digits, nonempty, as grizzle admits a branch's id`,
  ),
);

/**
 * The routing of every connection, `QTI_PIE_PG_ROUTING` ({@link RoutingText}), required: the
 * migration identity's, each login's and a primed login's alike, and the startup user of each
 * client of pantry's own ({@link startupUserOf}).
 */
export const clusterRouting = Config.map(
  Config.schema(RoutingText, "QTI_PIE_PG_ROUTING"),
  routingOfText,
);

/**
 * The text of a prefixed role space, `prefixed:` and its prefix.
 */
const prefixedSpacePrefix = "prefixed:";

/**
 * Where the installation's roles live, as text: `stems`, each role at the name its login or role
 * spells (production's PS-1280 and its rehearsals, whose roles are `qti__reader_app` and the
 * like), or `prefixed:<prefix>`, each role under `<prefix>__`, the prefix written out, never
 * inferred (a lane's database on the machine's shared server, its prefix the lane's database name,
 * so two lanes' roles never collide). grizzle judges the prefix by its role-prefix rule
 * (`rolePrefixOf`): words of lowercase letters and digits joined by single `_`s, led by a letter,
 * within its byte bound. Any other text is refused.
 */
export const RoleSpaceText = Schema.String.check(
  Schema.makeFilter((text: string) =>
    text === "stems"
      ? true
      : text.startsWith(prefixedSpacePrefix)
        ? Result.match(gRuntime.rolePrefixOf(text.slice(prefixedSpacePrefix.length)), {
            onFailure: (fault) =>
              `${text} names no role prefix: ${gRuntime.rolePrefixFaultText(fault)}; write prefixed:<prefix> with a prefix grizzle admits, such as a lane's database name`,
            onSuccess: () => true,
          })
        : `${text} names no role space: write stems, for roles at their own names (production and its rehearsals), or prefixed:<prefix>, for each role under <prefix>__ (a lane's database on the shared server, its prefix the lane's database name)`,
  ),
);

/**
 * The role space a {@link RoleSpaceText} names: grizzle's `{ kind: "stems" }`, or
 * `{ kind: "prefixed", prefix }` with the prefix grizzle's `rolePrefixOf` reads from the text after
 * `prefixed:`. The text was judged by that rule when the setting was read, so its refusal here is a
 * defect.
 *
 * @param text - The text, as {@link RoleSpaceText} admits it.
 * @returns Grizzle's role space.
 */
const roleSpaceOfText = (text: string): gRuntime.RoleSpace =>
  text.startsWith(prefixedSpacePrefix)
    ? {
        kind: "prefixed",
        prefix: Result.getOrThrow(gRuntime.rolePrefixOf(text.slice(prefixedSpacePrefix.length))),
      }
    : { kind: "stems" };

/**
 * The role space of every connection, `QTI_PIE_PG_ROLE_SPACE` ({@link RoleSpaceText}), required,
 * with no default: the migration identity's, each login's and a primed login's alike, so
 * `grizzle migrate` and every runtime connection name a login's role the same way.
 */
export const clusterRoleSpace = Config.map(
  Config.schema(RoleSpaceText, "QTI_PIE_PG_ROLE_SPACE"),
  roleSpaceOfText,
);

/**
 * The server's settings, read from the same variables scripts/db.sh reads, each required: a
 * missing one fails with Effect's `ConfigError`, naming the variable, before any file is read.
 *
 * - `ca` is the CA file a connection verifies the server against, `QTI_PIE_PG_CA`.
 * - `host` is the server's host, `QTI_PIE_PG_HOST`, which its certificate must name.
 * - `port` is the server's port, `QTI_PIE_PG_PORT`.
 * - `roleSpace` is where the installation's roles live, `QTI_PIE_PG_ROLE_SPACE`
 *   ({@link clusterRoleSpace}).
 * - `routing` is how each connection names its role to the server, `QTI_PIE_PG_ROUTING`
 *   ({@link clusterRouting}).
 */
const clusterSettings = Config.all({
  ca: Config.String("QTI_PIE_PG_CA"),
  database: clusterDatabase,
  host: Config.String("QTI_PIE_PG_HOST"),
  port: Config.Port("QTI_PIE_PG_PORT"),
  roleSpace: clusterRoleSpace,
  routing: clusterRouting,
});

/**
 * The server's settings as {@link clusterSettings} parses them.
 */
type ServerSettings = Config.Success<typeof clusterSettings>;

/**
 * The migration identity, `QTI_PIE_PG_MIGRATION_ROLE`: the role that owns the database and so
 * every schema `grizzle migrate` installs, the lane's own owner role on the shared server.
 */
const migrationRoleSetting = Config.String("QTI_PIE_PG_MIGRATION_ROLE");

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
 * replaces both local sources: the migration identity's `QTI_PIE_PG_MIGRATION_PASSWORD` and each
 * login's password file.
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
 * Where the migration identity's password comes from: the password command, run for the role
 * grizzle signs in as, or `QTI_PIE_PG_MIGRATION_PASSWORD`, which scripts/db.sh exports from the
 * owner's password file `QTI_PIE_PG_MIGRATION_PASSWORD_FILE` names for each grizzle command it
 * runs.
 */
type MigrationPasswords =
  | { readonly _tag: "command"; readonly command: PasswordCommand }
  | { readonly _tag: "variable"; readonly password: Redacted.Redacted };

/**
 * The migration identity's password source ({@link MigrationPasswords}), read from the password
 * command's setting and, where it names none, `QTI_PIE_PG_MIGRATION_PASSWORD`, required then and
 * refused unset or empty, naming it.
 */
const migrationPasswordsSetting: Config.Config<MigrationPasswords> = passwordCommandSetting.pipe(
  Config.flatMap((command) =>
    Option.match(command, {
      onNone: () =>
        Config.map(
          Config.Redacted("QTI_PIE_PG_MIGRATION_PASSWORD"),
          (password): MigrationPasswords => ({ _tag: "variable", password }),
        ),
      onSome: (named) => Config.succeed<MigrationPasswords>({ _tag: "command", command: named }),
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
 * of this Node process, so it needs no service of its caller's, as grizzle's `password` Effect
 * takes none.
 *
 * The command's bound is its own: past it, the run's scope closes, which sends the command's
 * process group SIGTERM, then SIGKILL after {@link commandKillGrace}, and waits until every process
 * of the group is gone; only then does the run fail. The bound races the spawn and the read inside
 * the scope, never the scoped run itself: a race resumes with its winner without awaiting its
 * loser's interruption (Effect's `raceFirst`, which `timeout` is), so a bound around the scoped
 * run failed while the stop was still in flight, and a process of the group could outlive the
 * failure. Nothing
 * else stops it: grizzle runs an attempt's password Effect detached from the attempt
 * (`Effect.runPromiseWith`), so an attempt that times out or is interrupted leaves the command to
 * this bound.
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
 * @see https://github.com/bjornpagen/grizzle/blob/999facc69571db35dc9878d47f2d82ba95c41456/packages/grizzle/src/adapter/wire/session.ts#L391-L410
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
 * The password of a connection attempt from the password command: a run of it for the role, whose
 * failure fails the attempt with grizzle's `CredentialRefused`.
 *
 * @param passwordCommand - The command and its bound.
 * @param role - The PostgreSQL role the password is for.
 * @returns The attempt's password Effect.
 */
const attemptPassword = (
  passwordCommand: PasswordCommand,
  role: string,
): Effect.Effect<Redacted.Redacted, g.CredentialRefused> =>
  runPasswordCommand(passwordCommand, role).pipe(
    Effect.mapError((cause) => new __v1_g_CredentialRefused__awaits_port(/* v1: g.CredentialRefused */)({ cause })),
  );

/**
 * The password of a connection's attempts for each role, where the password command's first run for
 * one role, `primed`, has been made already: the first attempt as that role reads the password that
 * run printed, and every other attempt, as that role again or as another, runs the command again
 * ({@link attemptPassword}), so a credential that expires, such as an RDS IAM token, is new for
 * each session.
 *
 * The run made first is the one the caller waits for, outside every attempt, so a sign-in it runs
 * by hand is bounded by the command's bound alone, and its failure is this package's own error as
 * it is. In an attempt the same failure is only the cause of grizzle's failure at stage `acquire`,
 * whose message says no more than that the password Effect failed.
 *
 * @param passwordCommand - The command and its bound.
 * @param primed - The role the command has run for, and the password it printed.
 * @param primed.password - The password.
 * @param primed.role - The PostgreSQL role.
 * @returns The connection's password function.
 */
const primedPassword = Effect.fnUntraced(function* primedPassword(
  passwordCommand: PasswordCommand,
  primed: { readonly password: Redacted.Redacted; readonly role: string },
) {
  const waiting = yield* Ref.make(Option.some(primed.password));
  const password: gRuntime.RoleSecret = (role) =>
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

  return password;
});

/**
 * The name of a copy of the lane's database a test file takes (`#qti/test/file-database.ts`):
 * the lane's name ({@link DatabaseName}), `_` and the file's suffix. A copy is no installation of
 * its own (it keeps its template's roles and role prefix), so its name keeps only PostgreSQL's rule
 * for a name written unquoted and kept whole: lowercase letters, digits and `_`, led by a letter,
 * at most 63 bytes, past which PostgreSQL truncates it.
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
 * settings name. A copy keeps its template's roles, so the role prefix stays the settings'
 * database's name, the lane's, and only the database a connection names changes. Every connection
 * this module builds reads it, so a layer, a command line run in the test's process and a session
 * the test opens all reach the file's database with no builder of their own.
 */
export const FileDatabase = Context.Reference<Option.Option<DatabaseCopyName>>(
  "pantry/db/FileDatabase",
  {
    defaultValue: () => Option.none(),
  },
);

/**
 * Read the server's CA and build from the settings the connection every connection to the server
 * is: TCP to the host and port, TLS from its first byte (grizzle's `directTls`: no SSLRequest, ALPN
 * `postgresql`, and grizzle's one TLS policy, TLS 1.3 with the X25519MLKEM768 key exchange alone,
 * which a server must meet or be refused) verified full against the CA file, whose server
 * certificate must name the host, node-postgres as the driver, and the database's name as the role
 * prefix, so each database is an installation of its own; a test file's copy ({@link FileDatabase})
 * is named in place of the database, under the same prefix. It states no connect timeout: grizzle's
 * connection has none, and an unreachable server answers as its socket fails.
 *
 * The CA is read through Effect's `FileSystem`, whichever the caller provides: Node's
 * (`NodeFileSystem.layer`) for a login's connection, and the command line's for the migration
 * identity's, since grizzle runs a config's connection under its `FileSystem` and `Path`
 * (`GrizzleConfig.connection`). It fails with a {@link ClusterConfigError} when the CA is
 * unreadable.
 *
 * @param settings - The server's settings ({@link clusterSettings}).
 * @param settings.ca - The CA file, `QTI_PIE_PG_CA`.
 * @param settings.database - The database, which is the installation's role prefix too.
 * @param settings.host - The server's host.
 * @param settings.port - The server's port.
 * @param settings.routing - How the startup packet names each role, `QTI_PIE_PG_ROUTING`.
 * @param password - Each role's password, at each connection attempt.
 * @returns The connection.
 * @see https://github.com/bjornpagen/grizzle/blob/dcde2643547fdff6b3ad79fb7661765c15c4099f/packages/grizzle/src/adapter/types/layer.ts#L62-L77
 */
const connectionAt = (
  settings: ServerSettings,
  password: gRuntime.RoleSecret,
): Effect.Effect<PantryConnection, ClusterConfigError, FileSystem.FileSystem> =>
  Effect.gen(function* connectedAt() {
    const fs = yield* FileSystem.FileSystem;
    const fileDatabase = yield* FileDatabase;
    const text = yield* fs
      .readFileString(settings.ca)
      .pipe(
        Effect.mapError(
          (failure) => new ClusterConfigError({ path: settings.ca, reason: failure.message }),
        ),
      );
    const transport: PasswordTransport = {
      ca: text,
      credential: { kind: "password", password },
      host: settings.host,
      kind: "directTls",
      open: () => new net.Socket(),
      port: settings.port,
      routing: settings.routing,
      servername: settings.host,
    };
    const connection: PantryConnection = {
      database: Option.getOrElse(fileDatabase, () => settings.database),
      driver: pg,
      roleSpace: settings.roleSpace,
      transport,
    };

    return connection;
  });

/**
 * The startup packet's `user` a client of pantry's own (a `pg.Client` over a connection's
 * transport, such as the migration identity's) names a role by, under the connection's routing:
 * grizzle's own naming (`startupUserFor`), the role itself over `direct`, `<role>.<branch>` over a
 * branch's. The server signs the session in as the role either way. The routing was judged by
 * grizzle when the settings were read ({@link RoutingText}), so its refusal here is a defect.
 *
 * @param connection - The connection whose transport the client opens.
 * @param role - The role the client signs in as.
 * @returns The startup user.
 */
export const startupUserOf = (connection: PantryConnection, role: string) =>
  Effect.fromResult(gRuntime.startupUserFor(connection.transport.routing, role)).pipe(Effect.orDie);

/**
 * The one transport pantry connects by: grizzle's verify-full TLS transport, signed in by each
 * role's password.
 */
export interface PasswordTransport extends gRuntime.DirectTlsTransport {
  readonly credential: { readonly kind: "password"; readonly password: gRuntime.RoleSecret };
}

/**
 * A connection pantry builds ({@link connectionAt}): grizzle's, over {@link PasswordTransport}, so
 * a caller that opens a session of its own reads the server and each role's password off it.
 */
export interface PantryConnection extends gRuntime.DbConnection {
  readonly transport: PasswordTransport;
}

/**
 * The password of a connection attempt or a sign-in for a role where no password command is set:
 * the one in `<QTI_PIE_PG_SECRETS>/<role>.password`, trimmed. It only reads: where the file is
 * absent it fails with grizzle's `CredentialRefused`, its cause a {@link PasswordFileMissing}
 * naming the role and the path, and where the file holds nothing but whitespace, a
 * {@link PasswordFileEmpty}. It never writes a password, so a role that exists keeps its own.
 *
 * @param fs - The file system it is read from.
 * @param secrets - The folder of the logins' password files.
 * @param role - The PostgreSQL role, which names the file.
 * @returns The attempt's password Effect.
 */
export const filePassword = (
  fs: FileSystem.FileSystem,
  secrets: string,
  role: string,
): Effect.Effect<Redacted.Redacted, g.CredentialRefused> =>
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
  }).pipe(Effect.mapError((cause) => new __v1_g_CredentialRefused__awaits_port(/* v1: g.CredentialRefused */)({ cause })));

/**
 * The installation's connection ({@link installationConnection}) from settings already read, so a
 * caller that reads the password source itself reads each setting once. The server's settings are
 * read before the password source, so a malformed server setting is the one a failure names.
 *
 * @param settings - The server's settings ({@link clusterSettings}).
 * @param passwords - The logins' password source.
 * @returns The connection.
 */
const connectionWith = Effect.fnUntraced(function* connectionWith(
  settings: ServerSettings,
  passwords: LoginPasswords,
) {
  const fs = yield* FileSystem.FileSystem;
  const password: gRuntime.RoleSecret = (role) =>
    passwords._tag === "files"
      ? filePassword(fs, passwords.secrets, role)
      : attemptPassword(passwords.command, role);

  return yield* connectionAt(settings, password);
});

/**
 * The installation's connection: the server's, with each role's password at each connection
 * attempt, for whichever role grizzle signs in as (a login's role, its installation's decoder
 * login's, or any role a caller names): from the password command where
 * `QTI_PIE_PG_PASSWORD_COMMAND` names one, run for the role, else the one scripts/db.sh gave the
 * role, read from `<QTI_PIE_PG_SECRETS>/<role>.password`. One value serves every login's `DbLayer`
 * and its `LiveSource`, since grizzle chooses the role (`roleNameOf`) and calls the password with
 * it.
 *
 * A missing password, a password file absent or a command that fails, is not found here: it fails
 * each connection attempt with grizzle's `CredentialRefused`, whose cause is the command's
 * {@link PasswordCommandError}. {@link primedConnection} finds a failing command before any
 * attempt.
 *
 * It fails with Effect's `ConfigError` for a missing or malformed setting, before any file is
 * read, and with a {@link ClusterConfigError} when the CA is unreadable.
 *
 * @see https://github.com/bjornpagen/grizzle/blob/d7a6603283540029309ec4c9d0b60352f125b243/packages/grizzle/src/adapter/types/layer.ts#L100
 */
export const installationConnection = Effect.gen(function* installationConnection() {
  const settings = yield* clusterSettings;

  return yield* connectionWith(settings, yield* loginPasswordsSetting);
}).pipe(Effect.withSpan("db.installationConnection"));

/**
 * {@link primedConnection} and {@link primedAuthoringConnection} under the installation key each
 * names the login's role by.
 *
 * @param login - The login.
 * @param key - The installation key its role is named under.
 * @returns The connection.
 */
const primedConnectionUnder = <L, C extends gRuntime.ServedClock>(
  login: g.AnyLogin | gRuntime.ServedLogin<L, C>,
  key: g.InstallationKey,
) =>
  Effect.gen(function* primedConnectionOf() {
    const settings = yield* clusterSettings;
    const passwords = yield* loginPasswordsSetting;

    if (passwords._tag === "files") {
      return yield* connectionWith(settings, passwords);
    }

    const role = yield* Effect.try({
      catch: (cause) => new __v1_g_CredentialRefused__awaits_port(/* v1: g.CredentialRefused */)({ cause }),
      try: () => gRuntime.roleNameOf(login, key, settings.roleSpace),
    });
    const first = yield* runPasswordCommand(passwords.command, role);
    const password = yield* primedPassword(passwords.command, { password: first, role });

    return yield* connectionAt(settings, password);
  }).pipe(Effect.withSpan("db.primedConnection"));

/**
 * The migration identity's connection: grizzle's migration connection over verify-full TLS, the
 * one transport pantry connects by ({@link connectionAt}), with the migration role.
 */
export type MigrationConnection = PantryConnection & {
  readonly role: string;
  readonly signIn: g.LoginSignIn;
};

/**
 * The installation's connection as {@link installationConnection} gives it, except where
 * `QTI_PIE_PG_PASSWORD_COMMAND` names a command: building it then runs the command once for the
 * login's role, before any attempt, and fails with its {@link PasswordCommandError}; the first
 * attempt as that role reads that run's password, and each later attempt runs the command again
 * ({@link primedPassword}). `AuthorAppLayer` (src/db/layer.ts) builds the runtime's connection with
 * it, so a failing command fails the layer's build with the command's own error, whose message the
 * command line prints.
 *
 * The login's role is the one grizzle installs for it in this connection's installation,
 * `roleNameOf(login, connection.roleSpace)`, the one `grizzle migrate` signs in by:
 * grizzle throws its `CompileError` for a role prefix it refuses and for a role the prefix takes
 * past PostgreSQL's 63 bytes, which fails the build as a `CredentialRefused`, with grizzle's error
 * as its cause.
 *
 * @param login - The served login, whose role is named under its own installation's key, the one
 *   its served file was generated under (`file.key`), so no caller can name it under another's.
 * @returns The connection; fails as {@link installationConnection} does, and as the password
 *   command's first run does.
 */
export const primedConnection = <L, C extends gRuntime.ServedClock>(
  login: gRuntime.ServedLogin<L, C>,
) => primedConnectionUnder(login, login.file.key);

/**
 * {@link primedConnection} for an authoring login, which carries no installation, so its caller
 * states the key its role is named under.
 *
 * @param login - The authoring login.
 * @param key - The installation key its role is named under.
 * @returns The connection, as {@link primedConnection}'s.
 */
export const primedAuthoringConnection = (login: g.AnyLogin, key: g.InstallationKey) =>
  primedConnectionUnder(login, key);

/**
 * The migration identity's connection to the cluster, which every grizzle config over the QTI
 * database's installations connects by ({@link grizzleConnection}), and test support signs in by.
 * Its role is `QTI_PIE_PG_MIGRATION_ROLE`, the lane's owner role.
 *
 * Its password is `QTI_PIE_PG_MIGRATION_PASSWORD`, read when the connection is built, or, where
 * `QTI_PIE_PG_PASSWORD_COMMAND` names a command, a run of it for the role grizzle signs in as, the
 * migration role, at each connection attempt, whose failure fails the attempt with grizzle's
 * `CredentialRefused` ({@link PasswordCommandError} its cause).
 *
 * Its `signIn`, the sign-in `grizzle migrate` sets on each login's role after every apply, is a
 * password: the password command's for the login where one is set, else the login's password file
 * ({@link filePassword}), which it only reads: an absent file refuses the sign-in with a
 * {@link PasswordFileMissing} naming the role and the path, so migrate never sets a new password on
 * a role. scripts/db.sh secrets alone writes new files, for a database where none of the
 * installation's roles exists. It reads those settings only when migrate calls it, never when the
 * connection is built, so a missing one fails that sign-in with grizzle's `CredentialRefused`.
 * migrate sends only its SCRAM verifier.
 *
 * Building it fails with Effect's `ConfigError` for a missing or malformed setting, the migration
 * password among them where no command is set, and with a {@link ClusterConfigError} when the CA is
 * unreadable.
 */
export const migrationConnection = Effect.gen(function* migrationConnection() {
  const settings = yield* clusterSettings;
  const passwords = yield* migrationPasswordsSetting;
  const role = yield* migrationRoleSetting;
  const password: gRuntime.RoleSecret = (signedInAs) =>
    passwords._tag === "variable"
      ? Effect.succeed(passwords.password)
      : attemptPassword(passwords.command, signedInAs);
  const fs = yield* FileSystem.FileSystem;
  const signIn: g.LoginSignIn = (login) =>
    loginPasswordsSetting.pipe(
      Effect.mapError((cause) => new __v1_g_CredentialRefused__awaits_port(/* v1: g.CredentialRefused */)({ cause })),
      Effect.flatMap((logins) =>
        logins._tag === "files"
          ? filePassword(fs, logins.secrets, login)
          : attemptPassword(logins.command, login),
      ),
      Effect.map((secret): g.SignIn => ({ kind: "password", password: secret })),
    );
  const connection = yield* connectionAt(settings, password);
  const result: MigrationConnection = { ...connection, role, signIn };

  return result;
}).pipe(Effect.withSpan("db.migrationConnection"));

/**
 * The `connection` of every grizzle config over the QTI database's installations (pantry's
 * grizzle.config.ts, checks' and the ledger's result composition's): {@link migrationConnection},
 * which grizzle runs under the command line's `FileSystem` and `Path` only for `grizzle migrate`,
 * `drift`, `roles` and `uninstall`, so `generate`, `check` and `names` read no setting of the
 * cluster's and no CA. Its failure, a `ConfigError` or an unreadable CA's
 * {@link ClusterConfigError} naming the file, grizzle refuses as `ConnectionFailed`, printing it.
 */
export const grizzleConnection = migrationConnection;
