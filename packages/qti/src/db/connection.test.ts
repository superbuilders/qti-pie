/**
 * Where pantry's sessions go and how they sign in, against scripts/db.sh, whose `QTI_PIE_PG_*`
 * settings and PostgreSQL's database-name rule are the specification: the server's reach
 * ({@link clusterReach}) and each login role's credential ({@link clusterCredential},
 * {@link primedCredential}). Each setting's named variants carry the value or the refusal that
 * script gives them, a required setting left unset or empty refused, naming it, and every
 * combination of them is exhausted.
 */
import * as gRun from "@bjornpagen/grizzle/run";
import { fileURLToPath } from "node:url";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import {
  ConfigProvider,
  Duration,
  Effect,
  FileSystem,
  Formatter,
  Option,
  Predicate,
  Redacted,
  Result,
} from "effect";
import {
  ClusterConfigError,
  clusterCredential,
  clusterReach,
  PasswordCommandFailed,
  PasswordCommandNotRun,
  PasswordCommandSilent,
  PasswordCommandTimedOut,
  primedCredential,
} from "#qti/db/connection.ts";
import type { PasswordCommandError } from "#qti/db/connection.ts";

/**
 * The folder each run's scratch CA and secrets folders are made in, the package's git-ignored
 * `work/`.
 */
const work = fileURLToPath(new URL("../../work/", import.meta.url));

/**
 * The login role every case signs in as: a generated login's name, the role grizzle installs under
 * that very name, which names its password file and is the password command's one argument.
 */
const loginRole = "qti__reader_app";

/**
 * The credentials a password command case builds: a login's ({@link clusterCredential}), which runs
 * the command at each sign-in, and a login's as a boundary builds it ({@link primedCredential}),
 * which runs it once before the first.
 */
const commandSides = ["login", "primed login"] as const;

/**
 * The login's credential as a boundary builds it, running the password command before any sign-in
 * where one is set.
 */
const primedLoginCredential = primedCredential(loginRole);

/**
 * The two sides' builds, one type: each side's credential, failing as either of them fails, under
 * the services either of them reads.
 */
type SideBuild = Effect.Effect<
  gRun.Credential,
  Effect.Error<typeof clusterCredential | typeof primedLoginCredential>,
  Effect.Services<typeof clusterCredential | typeof primedLoginCredential>
>;

/**
 * Build the credential of one side under the settings provided.
 *
 * @param side - The credential.
 * @returns The credential.
 */
const credentialOfSide = (side: (typeof commandSides)[number]): SideBuild =>
  ({
    login: clusterCredential,
    "primed login": primedLoginCredential,
  })[side];

/**
 * The required settings of the server a case that varies none of them holds: its host and port,
 * the lane's database, and the routing.
 */
const serverSettings = {
  QTI_PIE_PG_DATABASE: "qti_pie",
  QTI_PIE_PG_HOST: "localhost",
  QTI_PIE_PG_PORT: "5435",
  QTI_PIE_PG_ROUTING: "direct",
} as const;

/**
 * A password command's bound, in milliseconds, where `QTI_PIE_PG_PASSWORD_COMMAND_TIMEOUT` is unset
 * or empty.
 */
const defaultCommandTimeoutMs = 60_000;

/**
 * One named variant of a setting: the text the environment holds for it, if any, and the value
 * scripts/db.sh resolves it to, or none where the script refuses it.
 */
interface Variant<V> {
  readonly name: string;
  readonly text: Option.Option<string>;
  readonly value: Option.Option<V>;
}

/**
 * Construct the variant of a setting whose variable is unset.
 *
 * @param value - The default the script gives it.
 * @returns The variant.
 */
const unset = <V>(value: V): Variant<V> => ({
  name: "unset",
  text: Option.none(),
  value: Option.some(value),
});

/**
 * Construct the variant of a required setting whose variable is unset, which the script refuses.
 *
 * @returns The variant.
 */
const missing = <V>(): Variant<V> => ({
  name: "unset",
  text: Option.none(),
  value: Option.none(),
});

/**
 * Construct a variant of a setting the script keeps.
 *
 * @param name - What the variant is, as a failing case prints it.
 * @param text - The environment's text.
 * @param value - The value the script resolves the text to.
 * @returns The variant.
 */
const kept = <V>(name: string, text: string, value: V): Variant<V> => ({
  name,
  text: Option.some(text),
  value: Option.some(value),
});

/**
 * Construct a variant of a setting the script refuses.
 *
 * @param name - What the variant is, as a failing case prints it.
 * @param text - The environment's text.
 * @returns The variant.
 */
const refused = <V>(name: string, text: string): Variant<V> => ({
  name,
  text: Option.some(text),
  value: Option.none(),
});

/**
 * `QTI_PIE_PG_HOST`: unset or empty is refused, and any other text is the host as written.
 */
const hosts = [
  kept("localhost", "localhost", "localhost"),
  missing<string>(),
  refused<string>("empty", ""),
  kept("an IP address", "127.0.0.1", "127.0.0.1"),
  kept("another name", "db.test", "db.test"),
] as const;

/**
 * `QTI_PIE_PG_PORT`: an integer from 1 to 65535 is itself, and unset, empty and every other text is
 * refused.
 */
const ports = [
  kept("server B", "5435", 5435),
  missing<number>(),
  refused<number>("empty", ""),
  kept("the least port", "1", 1),
  kept("the greatest port", "65535", 65_535),
  refused<number>("not a number", "x"),
  refused<number>("zero", "0"),
  refused<number>("past the greatest port", "65536"),
  refused<number>("a fraction", "54.3"),
  refused<number>("negative", "-1"),
] as const;

/**
 * The production branch of PlanetScale's PS-1280, whose sessions sign in as `<role>.<id>`.
 */
const productionBranch = "0emd77qoyua9";

/**
 * The routing to the branch whose id is `id`, as grizzle's `Routing` states it.
 *
 * @param id - The branch's id.
 * @returns The routing.
 */
const branchRouting = (id: string): gRun.Routing => ({
  branch: { id, tag: "BranchId" },
  tag: "Branch",
});

/**
 * `QTI_PIE_PG_ROUTING`: `direct`, or `branch:` and a branch's id, lowercase ASCII letters and
 * digits, nonempty, as grizzle's `Routing` states it; unset, empty and every other text is refused.
 */
const routings = [
  kept<gRun.Routing>("direct", "direct", { tag: "Direct" }),
  missing<gRun.Routing>(),
  refused<gRun.Routing>("empty", ""),
  kept<gRun.Routing>(
    "PS-1280's production branch",
    `branch:${productionBranch}`,
    branchRouting(productionBranch),
  ),
  kept<gRun.Routing>("a one-digit branch id", "branch:7", branchRouting("7")),
  refused<gRun.Routing>("a branch with no id", "branch:"),
  refused<gRun.Routing>("an uppercase branch id", `branch:${productionBranch.toUpperCase()}`),
  refused<gRun.Routing>("a hyphen in the branch id", "branch:main-1"),
  refused<gRun.Routing>("a period in the branch id", "branch:a.b"),
  refused<gRun.Routing>("a space before the branch id", `branch: ${productionBranch}`),
  refused<gRun.Routing>("a bare branch id", productionBranch),
  refused<gRun.Routing>("the kind alone", "branch"),
  refused<gRun.Routing>("direct capitalized", "Direct"),
  refused<gRun.Routing>("direct with an id", `direct:${productionBranch}`),
] as const;

/**
 * The most bytes of a name PostgreSQL keeps whole, `NAMEDATALEN` less its terminator: past it, a
 * name is truncated.
 *
 * @see https://www.postgresql.org/docs/current/sql-syntax-lexical.html#SQL-SYNTAX-IDENTIFIERS
 */
const mostNameBytes = 63;

/**
 * `QTI_PIE_PG_DATABASE`: unset or empty is refused, and a name is kept exactly when PostgreSQL
 * keeps it whole written unquoted: a lowercase letter, then lowercase letters, digits or
 * underscores, at most {@link mostNameBytes} bytes. A database names no role prefix, so `__` and a
 * leading `pg` are names like any other.
 */
const databases = [
  kept("qti_pie", "qti_pie", "qti_pie"),
  missing<string>(),
  refused<string>("empty", ""),
  kept("the swarm's", "qti_pie_swarm", "qti_pie_swarm"),
  kept("one letter", "a", "a"),
  kept("the longest kept whole", "a".repeat(mostNameBytes), "a".repeat(mostNameBytes)),
  kept("a doubled underscore", "qti__pie", "qti__pie"),
  kept("a leading pg_", "pg_qti", "pg_qti"),
  refused<string>("an uppercase letter", "Qti_pie"),
  refused<string>("a leading digit", "8des"),
  refused<string>("a leading underscore", "_qti_pie"),
  refused<string>("a byte past the longest kept whole", "a".repeat(mostNameBytes + 1)),
  refused<string>("a hyphen", "gr8-des"),
] as const;

/**
 * Where the CA is: `QTI_PIE_PG_CA` unset, which is refused, or naming a file that is there, or one
 * that is not.
 */
const cas = ["unset", "a file", "a missing file"] as const;

/**
 * One case of the box: a variant of each of the server's settings.
 */
interface Settings {
  readonly ca: (typeof cas)[number];
  readonly database: Variant<string>;
  readonly host: Variant<string>;
  readonly port: Variant<number>;
  readonly routing: Variant<gRun.Routing>;
}

/**
 * The settings that meet in a case: the database name and the port meet the CA, since a refused
 * one is refused before the CA is read; and the host and the routing meet nothing, each setting
 * read apart from the others. So each case varies one of them over those it meets, the others at
 * their first, kept variant (the host's and the routing's CA a file, so the reach builds), the
 * small box in which every interaction the reach has occurs.
 */
const settingsAxes = ["database", "port", "host", "routing"] as const;

/**
 * Draw a case: one axis of {@link settingsAxes}, and every variant of that axis's settings.
 */
const settingsOf: Gen<Settings> = (source) => {
  const axis = source.draw(element(settingsAxes));
  const database = axis === "database" ? source.draw(element(databases)) : databases[0];
  const port = axis === "port" ? source.draw(element(ports)) : ports[0];
  const host = axis === "host" ? source.draw(element(hosts)) : hosts[0];
  const routing = axis === "routing" ? source.draw(element(routings)) : routings[0];
  const ca = axis === "host" || axis === "routing" ? cas[1] : source.draw(element(cas));

  return { ca, database, host, port, routing };
};

/**
 * What a case reaches: a reach built, a setting refused (malformed, or unset where it is
 * required), or the CA unreadable.
 */
type Reached = "built" | "malformed" | "no CA";

/**
 * The scratch folders a run reads: the file `QTI_PIE_PG_CA` names, the folder `QTI_PIE_PG_SECRETS`
 * names, with the login's password file, a folder whose password file for the login holds only
 * whitespace, and an empty folder.
 */
interface Scratch {
  readonly blank: string;
  readonly caFile: string;
  readonly empty: string;
  readonly secrets: string;
}

/**
 * The CA text in the file `QTI_PIE_PG_CA` names.
 */
const namedCa = "the CA QTI_PIE_PG_CA names";

/**
 * The password in the folder `QTI_PIE_PG_SECRETS` names, written with the surrounding whitespace
 * the reader trims.
 */
const secretsPassword = "the password in QTI_PIE_PG_SECRETS";

/**
 * Write the scratch folders of one run into a temporary folder of `work/` that the scope removes,
 * the secrets folder holding the login's password file, `<role>.password`, with the whitespace
 * around it the reader trims.
 *
 * @returns The folders.
 */
const scratchFolders = Effect.gen(function* scratchFolders() {
  const fs = yield* FileSystem.FileSystem;
  const root = yield* fs.makeTempDirectoryScoped({ directory: work, prefix: "db-connection-" });
  const scratch: Scratch = {
    blank: `${root}/blank`,
    caFile: `${root}/server-ca.pem`,
    empty: `${root}/empty`,
    secrets: `${root}/secrets`,
  };

  yield* fs.makeDirectory(scratch.empty, { recursive: true });
  yield* fs.makeDirectory(scratch.blank, { recursive: true });
  yield* fs.writeFileString(`${scratch.blank}/${loginRole}.password`, "  \n");
  yield* fs.writeFileString(scratch.caFile, namedCa);
  yield* fs.makeDirectory(scratch.secrets, { recursive: true });
  yield* fs.writeFileString(`${scratch.secrets}/${loginRole}.password`, `  ${secretsPassword}  \n`);

  return scratch;
});

/**
 * The variables a case's environment holds, each where the case sets it.
 */
interface Environment {
  QTI_PIE_PG_CA?: string;
  QTI_PIE_PG_DATABASE?: string;
  QTI_PIE_PG_HOST?: string;
  QTI_PIE_PG_PASSWORD_COMMAND?: string;
  QTI_PIE_PG_PASSWORD_COMMAND_TIMEOUT?: string;
  QTI_PIE_PG_PORT?: string;
  QTI_PIE_PG_ROUTING?: string;
  QTI_PIE_PG_SECRETS?: string;
}

/**
 * The environment of a case, each setting set only where its variant holds text.
 *
 * @param settings - The case.
 * @param scratch - The run's folders.
 * @returns The variables.
 */
const environmentOf = (settings: Settings, scratch: Scratch): Environment => {
  const environment: Environment = {};
  const texts = [
    ["QTI_PIE_PG_DATABASE", settings.database.text],
    ["QTI_PIE_PG_HOST", settings.host.text],
    ["QTI_PIE_PG_PORT", settings.port.text],
    ["QTI_PIE_PG_ROUTING", settings.routing.text],
  ] as const;

  for (const [name, text] of texts) {
    if (Option.isSome(text)) {
      environment[name] = text.value;
    }
  }

  if (settings.ca === "a file") {
    environment.QTI_PIE_PG_CA = scratch.caFile;
  }

  if (settings.ca === "a missing file") {
    environment.QTI_PIE_PG_CA = `${scratch.caFile}.missing`;
  }

  return environment;
};

/**
 * The password commands a case names, by what each does: print a role's password with whitespace
 * around it, exit 3, print only whitespace, or print one from a path that holds a space and a
 * semicolon, which a shell would split; and two settings that name no executable.
 */
const commandScripts = [
  { file: "failing.sh", text: "#!/bin/sh\nprintf 'partial'\nexit 3\n", variant: "failing" },
  {
    file: "printing.sh",
    text: "#!/bin/sh\nprintf '  password of %s  \\n' \"$1\"\n",
    variant: "printing",
  },
  { file: "silent.sh", text: "#!/bin/sh\nprintf '   \\n'\n", variant: "silent" },
  {
    file: "pass word; echo shell.sh",
    text: "#!/bin/sh\nprintf 'spaced password of %s' \"$1\"\n",
    variant: "spaced",
  },
] as const;

/**
 * Each variant of `QTI_PIE_PG_PASSWORD_COMMAND`: unset or empty, which leave the password files,
 * one of {@link commandScripts}, a path no file is at, and shell text, which names no executable.
 */
const commandVariants = [
  "unset",
  "empty",
  "printing",
  "failing",
  "silent",
  "spaced",
  "missing",
  "shell text",
] as const;

/**
 * What a password command case reaches: a password file's password, a command's password, or each
 * way a command fails.
 */
type CommandReached = "command" | "exited" | "local" | "not run" | "silent";

/**
 * The password a credential gives at one sign-in as the login's role, as grizzle reads it: its
 * secret for the role. A credential that signs in by peer gives none, which no case expects.
 *
 * @param credential - The credential.
 * @returns The password's text.
 */
const passwordText = (credential: gRun.Credential) =>
  credential.tag === "Password"
    ? credential.secret(loginRole).pipe(Effect.map(Redacted.value))
    : Effect.die(new Error("the credential signs in by peer, with no password"));

/**
 * A password command that counts its runs in the file beside it and prints which run it is and the
 * role it was run for.
 */
const countingScript =
  '#!/bin/sh\nruns=$(( $(cat "$0.runs" 2>/dev/null || echo 0) + 1 ))\nprintf \'%s\\n\' "$runs" > "$0.runs"\nprintf \'run %s for %s\' "$runs" "$1"\n';

/**
 * Password commands that outlive a 1-second bound, by how they take SIGTERM: each writes its
 * process ID beside it, then waits 30 seconds in a child `sleep`, which shares its process group
 * and its disposition of SIGTERM, before it writes a `.slept` file beside it and would print a
 * password. A run that stopped the command leaves no `.slept` file, and one that waited for it to
 * end leaves one, whatever the machine's load.
 */
const lingeringScripts = [
  {
    file: "lingering.sh",
    text: '#!/bin/sh\necho $$ > "$0.pid"\nsleep 30\n: > "$0.slept"\nprintf \'too late\'\n',
    variant: "ends on SIGTERM",
  },
  {
    file: "stubborn.sh",
    text: "#!/bin/sh\ntrap '' TERM\necho $$ > \"$0.pid\"\nsleep 30\n: > \"$0.slept\"\nprintf 'too late'\n",
    variant: "ignores SIGTERM",
  },
] as const;

/**
 * The live clock's cases: each lingering command once, the one that ends on SIGTERM at a login's
 * first sign-in and the one that ignores it at the build of a boundary's primed credential. One
 * run of the command is bounded and killed the same way wherever it runs; when each credential
 * runs it, and the bound each states, are the fake-clock cases' above.
 */
const lingeringCases = [
  { script: lingeringScripts[0], side: "login" },
  { script: lingeringScripts[1], side: "primed login" },
] as const;

/**
 * Read a credential's first sign-in: the password the sign-in reads.
 *
 * @param credential - The credential.
 * @returns The password's text.
 */
const firstSignIn = (credential: gRun.Credential) =>
  passwordText(credential).pipe(Effect.map((text) => ({ password: text })));

/**
 * The refusal of a sign-in, which must be grizzle's `SecretUnavailable` for the login's role.
 *
 * @param failure - What the sign-in failed with: a side's build's failure or a password's, or
 *   nothing where the sign-in succeeded.
 * @returns Its detail, the message of the error that gave no password.
 */
const signInDetail = (failure: unknown): string => {
  assert.instanceOf(failure, gRun.SecretUnavailable);
  assert.strictEqual(failure.role, loginRole, "the sign-in names the role it was for");

  return failure.detail;
};

/**
 * Assert that a password command's refusal, the message of its own error, which the command line
 * prints and a sign-in's `SecretUnavailable` carries as its detail, names the command, the role and
 * `QTI_PIE_PG_PASSWORD_COMMAND`.
 *
 * @param message - The refusal's message.
 * @param command - The command the case set.
 * @param role - The role the command was run for.
 */
const assertReported = (message: string, command: string, role: string): void => {
  assert.include(message, command);
  assert.include(message, role);
  assert.include(message, "QTI_PIE_PG_PASSWORD_COMMAND");
  assert.notInclude(message, "pnpm pg");
};

/**
 * Test whether a value is one of the password command's errors.
 *
 * @param cause - The value.
 * @returns Whether it is an instance of one of their classes.
 */
const isPasswordCommandError = (cause: unknown): cause is PasswordCommandError =>
  cause instanceof PasswordCommandFailed ||
  cause instanceof PasswordCommandNotRun ||
  cause instanceof PasswordCommandSilent ||
  cause instanceof PasswordCommandTimedOut;

/**
 * The message of a side's refusal: a primed credential's build fails with the command's own
 * error, and a login's sign-in with grizzle's `SecretUnavailable`, whose detail is that error's
 * message.
 *
 * @param side - The credential.
 * @param failure - What the build or the sign-in failed with.
 * @returns The refusal's message.
 */
const refusalMessage = (side: (typeof commandSides)[number], failure: unknown): string => {
  if (side === "login") {
    return signInDetail(failure);
  }

  assert.isTrue(isPasswordCommandError(failure), String(failure));

  return isPasswordCommandError(failure) ? failure.message : "";
};

/**
 * Test whether any process is left in a process group: a signal 0 to the group reaches one.
 *
 * @param group - The process group's ID, its leader's process ID.
 * @returns Whether a process of the group is alive.
 */
const groupAlive = (group: number) =>
  Effect.try({
    catch: (cause) => cause,
    try: () => process.kill(-group, 0),
  }).pipe(
    Effect.as(true),
    Effect.catchIf(
      (cause) => Predicate.hasProperty(cause, "code") && cause.code === "ESRCH",
      () => Effect.succeed(false),
    ),
    Effect.orDie,
  );

/**
 * Where a case of the settings box expects the reach: its database, host, port and routing from
 * the case's settings, and the named CA's text.
 */
interface Expected {
  readonly database: string;
  readonly host: string;
  readonly port: number;
  readonly routing: gRun.Routing;
}

/**
 * The startup user PlanetScale's documentation states for a role under a routing: the role itself
 * over `direct`, `<role>.<branch>` over a branch's ("the user `matt.nk35mx55qq` routes to the
 * PlanetScale database with branch id `nk35mx55qq`").
 *
 * @param routing - The routing.
 * @param role - The role.
 * @returns The startup user.
 * @see https://planetscale.com/docs/postgres/connecting/roles
 */
const documentedUser = (routing: gRun.Routing, role: string): string =>
  routing.tag === "Branch" ? `${role}.${routing.branch.id}` : role;

/**
 * Assert that a reach is the server's where a case expects it, over the network, verified against
 * the named CA under the host's name.
 *
 * @param reach - The reach.
 * @param expected - Where it must be.
 */
const assertAt = (reach: gRun.NetworkReach, expected: Expected): void => {
  assert.strictEqual(reach.tag, "Network");
  assert.strictEqual(reach.database, expected.database);
  assert.strictEqual(reach.host, expected.host);
  assert.strictEqual(reach.servername, expected.host);
  assert.strictEqual(reach.port, expected.port);
  assert.deepStrictEqual(reach.ca, [namedCa]);
  assert.deepStrictEqual(reach.routing, expected.routing);
  assert.strictEqual(
    gRun.startupUser(reach.routing, loginRole),
    documentedUser(expected.routing, loginRole),
    "grizzle names the login's role in the startup packet as the routing documents",
  );
};

/**
 * Assert that a build failed with Effect's `ConfigError`, naming one of the malformed settings.
 *
 * @param built - The build.
 * @param malformed - The settings the case malformed.
 */
const assertMalformed = (
  built: Result.Result<unknown, unknown>,
  malformed: readonly string[],
): void => {
  const failure = Result.isFailure(built) ? built.failure : undefined;
  const message = Predicate.hasProperty(failure, "message") ? String(failure.message) : "";

  assert.strictEqual(Object.getOwnPropertyDescriptor(failure, "_tag")?.value, "ConfigError");
  assert.isTrue(
    malformed.some((name) => message.includes(name)),
    message,
  );
};

/**
 * Assert that a build failed with a `ClusterConfigError` naming the missing file `QTI_PIE_PG_CA`
 * names, by that setting.
 *
 * @param built - The build.
 * @param scratch - The run's folders.
 */
const assertMissingCa = (built: Result.Result<unknown, unknown>, scratch: Scratch): void => {
  const failure = Result.isFailure(built) ? built.failure : undefined;

  assert.instanceOf(failure, ClusterConfigError);
  assert.strictEqual(failure.path, `${scratch.caFile}.missing`);
  assert.include(failure.message, "QTI_PIE_PG_CA");
  assert.include(failure.reason, "NotFound", "the file system's reason the CA could not be read");
};

/**
 * Hold the reach's build in a case of the settings box whose settings are well formed: refused
 * where the CA file is missing, and else built at the settings' database, host, port and routing,
 * against the named CA.
 *
 * @param settings - The case.
 * @param scratch - The run's folders.
 * @param built - The reach's build.
 * @returns What the build reached.
 */
const reachReached = (
  settings: Settings,
  scratch: Scratch,
  built: Result.Result<gRun.NetworkReach, unknown>,
): Reached => {
  if (settings.ca === "a missing file") {
    assertMissingCa(built, scratch);

    return "no CA";
  }

  assert.isTrue(Result.isSuccess(built), String(built));

  if (Result.isSuccess(built)) {
    assertAt(built.success, {
      database: Option.getOrThrow(settings.database.value),
      host: Option.getOrThrow(settings.host.value),
      port: Option.getOrThrow(settings.port.value),
      routing: Option.getOrThrow(settings.routing.value),
    });
  }

  return "built";
};

layer(NodeServices.layer)("db/connection.ts, under scripts/db.sh's settings", (it) => {
  it.effect(
    "build the reach exactly as scripts/db.sh resolves the settings, refuse what it refuses before reading a file, a required setting unset or empty among them, naming it, and name a CA that cannot be read: every variant of each setting over the settings it meets, exhausted",
    (ctx) =>
      Effect.gen(function* everySetting() {
        const scratch = yield* scratchFolders;

        return yield* searched(
          ctx,
          exhaust(
            {
              box: "the 13 database variants and the 10 port variants under 3 CA settings, and the 5 host variants and the 14 routing variants under a CA file, each other setting at its first, kept variant",
              caseHang: Duration.seconds(10),
              coverage: requiredInSpace<Reached>(["built", "malformed", "no CA"]),
              generator: settingsOf,
              literal: Formatter.format,
              oracle: { kind: "specification", name: "scripts/db.sh's QTI_PIE_PG_* block" },
              suite: "db/connection/settings",
            },
            (settings, c) =>
              Effect.gen(function* oneCase() {
                const provider = ConfigProvider.layer(
                  ConfigProvider.fromUnknown(environmentOf(settings, scratch)),
                );
                const built = yield* clusterReach.pipe(Effect.result, Effect.provide(provider));
                const malformed = [
                  ...(Option.isNone(settings.host.value) ? ["QTI_PIE_PG_HOST"] : []),
                  ...(Option.isNone(settings.port.value) ? ["QTI_PIE_PG_PORT"] : []),
                  ...(Option.isNone(settings.database.value) ? ["QTI_PIE_PG_DATABASE"] : []),
                  ...(settings.ca === "unset" ? ["QTI_PIE_PG_CA"] : []),
                  ...(Option.isNone(settings.routing.value) ? ["QTI_PIE_PG_ROUTING"] : []),
                ];

                if (
                  Option.isNone(settings.routing.value) &&
                  Option.exists(settings.routing.text, (text) => text.startsWith("branch:"))
                ) {
                  assert.isTrue(
                    Result.isFailure(
                      gRun.branchIdOf(
                        Option.getOrThrow(settings.routing.text).slice("branch:".length),
                      ),
                    ),
                    "grizzle refuses the branch id the setting refuses",
                  );
                }

                if (malformed.length > 0) {
                  c.note("malformed");
                  assertMalformed(built, malformed);

                  return;
                }

                c.note(reachReached(settings, scratch, built));
              }),
          ),
        );
      }),
  );

  it.effect(
    "fail a login's sign-in, never its credential's build, with grizzle's SecretUnavailable when its password file is blank or absent, naming the file, and refuse the build, naming QTI_PIE_PG_SECRETS, where that folder is unset: every case, exhausted",
    (ctx) =>
      Effect.gen(function* missingPasswords() {
        const scratch = yield* scratchFolders;

        return yield* searched(
          ctx,
          exhaust(
            {
              box: "the login's password file present, blank or absent, by the variable that names its folder, or that variable unset",
              caseHang: Duration.seconds(10),
              coverage: requiredInSpace<"login refused" | "no folder" | "read">([
                "login refused",
                "no folder",
                "read",
              ]),
              generator: (source) => ({
                file: source.draw(element(["present", "blank", "absent", "unset"] as const)),
              }),
              literal: Formatter.format,
              oracle: { kind: "specification", name: "scripts/db.sh migrate's password files" },
              suite: "db/connection/passwords",
            },
            ({ file }, c) =>
              Effect.gen(function* oneCase() {
                const environment: Environment = {
                  ...serverSettings,
                  QTI_PIE_PG_CA: scratch.caFile,
                };

                if (file !== "unset") {
                  environment.QTI_PIE_PG_SECRETS = {
                    absent: scratch.empty,
                    blank: scratch.blank,
                    present: scratch.secrets,
                  }[file];
                }

                const provider = ConfigProvider.layer(ConfigProvider.fromUnknown(environment));
                const built = yield* clusterCredential.pipe(
                  Effect.result,
                  Effect.provide(provider),
                );

                if (file === "unset") {
                  c.note("no folder");
                  assertMalformed(built, ["QTI_PIE_PG_SECRETS"]);

                  return;
                }

                assert.isTrue(Result.isSuccess(built), String(built));

                if (Result.isFailure(built)) {
                  return;
                }

                const loginPassword = yield* passwordText(built.success).pipe(Effect.result);

                if (file === "present") {
                  c.note("read");
                  assert.deepStrictEqual(loginPassword, Result.succeed(secretsPassword));

                  return;
                }

                c.note("login refused");

                const detail = signInDetail(
                  Result.isFailure(loginPassword) ? loginPassword.failure : undefined,
                );

                assert.include(
                  detail,
                  `${file === "blank" ? scratch.blank : scratch.empty}/${loginRole}.password`,
                );
              }),
          ),
        );
      }),
  );

  it.effect(
    "verify the reach against the file QTI_PIE_PG_CA names, refuse an unset or empty QTI_PIE_PG_CA, naming it, and name an unreadable CA file by its setting, which a credential never reads: every CA variant, exhausted",
    (ctx) =>
      Effect.gen(function* caFiles() {
        const scratch = yield* scratchFolders;
        const caVariants = [
          missing<string>(),
          refused<string>("empty", ""),
          kept("a file", scratch.caFile, namedCa),
          kept("a missing file", `${scratch.caFile}.missing`, ""),
        ] as const;

        return yield* searched(
          ctx,
          exhaust(
            {
              box: "every one of 4 CA variants",
              caseHang: Duration.seconds(10),
              coverage: requiredInSpace<"built" | "no CA setting" | "unreadable">([
                "built",
                "no CA setting",
                "unreadable",
              ]),
              generator: (source) => ({ ca: source.draw(element(caVariants)) }),
              literal: Formatter.format,
              oracle: { kind: "specification", name: "scripts/db.sh's QTI_PIE_PG_* settings" },
              suite: "db/connection/server",
            },
            ({ ca }, c) =>
              Effect.gen(function* oneCase() {
                const environment: Environment = {
                  ...serverSettings,
                  QTI_PIE_PG_SECRETS: scratch.secrets,
                };

                if (Option.isSome(ca.text)) {
                  environment.QTI_PIE_PG_CA = ca.text.value;
                }

                const provider = ConfigProvider.layer(ConfigProvider.fromUnknown(environment));
                const reachBuild = yield* clusterReach.pipe(
                  Effect.result,
                  Effect.provide(provider),
                );
                const credentialBuild = yield* clusterCredential.pipe(
                  Effect.result,
                  Effect.provide(provider),
                );

                assert.isTrue(
                  Result.isSuccess(credentialBuild),
                  "the credential builds whatever the CA",
                );

                if (Option.isNone(ca.value)) {
                  c.note("no CA setting");
                  assertMalformed(reachBuild, ["QTI_PIE_PG_CA"]);

                  return;
                }

                if (ca.name === "a missing file") {
                  c.note("unreadable");
                  assertMissingCa(reachBuild, scratch);

                  return;
                }

                c.note("built");
                assert.deepStrictEqual(
                  Result.isSuccess(reachBuild) ? reachBuild.success.ca : undefined,
                  [namedCa],
                );
              }),
          ),
        );
      }),
  );

  it.effect(
    "runs QTI_PIE_PG_PASSWORD_COMMAND, never a shell, with the role as its one argument, its output trimmed the password, in place of the password file, and refuses a run that exits otherwise than 0, whatever it printed, prints no password or names no executable, with the command's own error, whose message names the command, the role and the setting: the detail of the sign-in's SecretUnavailable, or the failure of the primed credential's build, which runs it first; every variant, exhausted",
    (ctx) =>
      Effect.gen(function* passwordCommands() {
        const fs = yield* FileSystem.FileSystem;
        const scratch = yield* scratchFolders;

        return yield* searched(
          ctx,
          exhaust(
            {
              box: "every variant of the password command, for the login's credential and the primed credential",
              caseHang: Duration.seconds(10),
              coverage: requiredInSpace<CommandReached>([
                "command",
                "exited",
                "local",
                "not run",
                "silent",
              ]),
              generator: (source) => ({
                side: source.draw(element(commandSides)),
                variant: source.draw(element(commandVariants)),
              }),
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "QTI_PIE_PG_PASSWORD_COMMAND as scripts/db.sh and the edullm sign-in run it",
              },
              suite: "db/connection/password-command",
            },
            ({ side, variant }, c) =>
              Effect.gen(function* oneCase() {
                const environment: Environment = {
                  ...serverSettings,
                  QTI_PIE_PG_CA: scratch.caFile,
                  QTI_PIE_PG_SECRETS: scratch.secrets,
                };
                const role = loginRole;
                if (variant === "empty") {
                  environment.QTI_PIE_PG_PASSWORD_COMMAND = "";
                }

                if (variant === "missing") {
                  environment.QTI_PIE_PG_PASSWORD_COMMAND = `${scratch.secrets}/no-such-command`;
                }

                if (variant === "shell text") {
                  environment.QTI_PIE_PG_PASSWORD_COMMAND = `echo ${role}`;
                }

                const script = commandScripts.find((named) => named.variant === variant);
                if (script !== undefined) {
                  const command = `${scratch.secrets}/${script.file}`;

                  yield* fs.writeFileString(command, script.text);
                  yield* fs.chmod(command, 0o755);
                  environment.QTI_PIE_PG_PASSWORD_COMMAND = command;
                }

                const command = environment.QTI_PIE_PG_PASSWORD_COMMAND ?? "";
                const provider = ConfigProvider.layer(ConfigProvider.fromUnknown(environment));
                const read = yield* credentialOfSide(side).pipe(
                  Effect.flatMap(firstSignIn),
                  Effect.result,
                  Effect.provide(provider),
                );

                if (variant === "unset" || variant === "empty") {
                  c.note("local");
                  assert.deepStrictEqual(read, Result.succeed({ password: secretsPassword }));

                  return;
                }

                if (variant === "printing" || variant === "spaced") {
                  c.note("command");
                  assert.deepStrictEqual(
                    read,
                    Result.succeed({
                      password:
                        variant === "printing"
                          ? `password of ${role}`
                          : `spaced password of ${role}`,
                    }),
                  );

                  return;
                }

                const failure = Result.isFailure(read) ? read.failure : undefined;
                const message = refusalMessage(side, failure);

                if (variant === "failing") {
                  c.note("exited");

                  const expected = new PasswordCommandFailed({ command, exitCode: 3, role });

                  if (side === "primed login") {
                    assert.instanceOf(failure, PasswordCommandFailed);
                    assert.deepStrictEqual(
                      failure instanceof PasswordCommandFailed
                        ? { exitCode: failure.exitCode, role: failure.role }
                        : undefined,
                      { exitCode: 3, role },
                    );
                  }

                  assert.strictEqual(message, expected.message);
                } else if (variant === "silent") {
                  c.note("silent");

                  if (side === "primed login") {
                    assert.instanceOf(failure, PasswordCommandSilent);
                  }

                  assert.strictEqual(message, new PasswordCommandSilent({ command, role }).message);
                } else {
                  c.note("not run");

                  if (side === "primed login") {
                    assert.instanceOf(failure, PasswordCommandNotRun);
                  }
                }

                assertReported(message, command, role);
              }),
          ),
        );
      }),
  );

  it.effect(
    "runs the password command at each sign-in of a login's credential, never when it is built, and once when the primed credential is built, before any sign-in, whose first sign-in reads that run's password and each later one a run of its own",
    () =>
      Effect.gen(function* primedRuns() {
        const fs = yield* FileSystem.FileSystem;
        const scratch = yield* scratchFolders;
        const command = `${scratch.secrets}/counting.sh`;

        yield* fs.writeFileString(command, countingScript);
        yield* fs.chmod(command, 0o755);

        const provider = ConfigProvider.layer(
          ConfigProvider.fromUnknown({
            ...serverSettings,
            QTI_PIE_PG_CA: scratch.caFile,
            QTI_PIE_PG_PASSWORD_COMMAND: command,
            QTI_PIE_PG_SECRETS: scratch.secrets,
          }),
        );
        const runs = fs.readFileString(`${command}.runs`).pipe(
          Effect.orElseSucceed(() => ""),
          Effect.map((text) => text.trim()),
        );
        const perSignIn = yield* clusterCredential.pipe(Effect.provide(provider));

        assert.strictEqual(yield* runs, "");
        assert.strictEqual(yield* passwordText(perSignIn), `run 1 for ${loginRole}`);
        assert.strictEqual(yield* passwordText(perSignIn), `run 2 for ${loginRole}`);

        const primed = yield* primedLoginCredential.pipe(Effect.provide(provider));

        assert.strictEqual(yield* runs, "3");
        assert.strictEqual(yield* passwordText(primed), `run 3 for ${loginRole}`);
        assert.strictEqual(yield* runs, "3");
        assert.strictEqual(yield* passwordText(primed), `run 4 for ${loginRole}`);
        assert.strictEqual(yield* passwordText(primed), `run 5 for ${loginRole}`);
      }),
  );

  it.effect(
    "bound a password command's run by QTI_PIE_PG_PASSWORD_COMMAND_TIMEOUT, 60 seconds where unset or empty, and build both credentials under any bound that is a positive duration within Node's timers, 2,147,483,647 ms, refusing every other: every variant, exhausted",
    (ctx) =>
      Effect.gen(function* commandTimeouts() {
        const fs = yield* FileSystem.FileSystem;
        const scratch = yield* scratchFolders;
        const [, printing] = commandScripts;
        const command = `${scratch.secrets}/${printing.file}`;

        yield* fs.writeFileString(command, printing.text);
        yield* fs.chmod(command, 0o755);

        const timeouts = [
          unset(defaultCommandTimeoutMs),
          kept("empty", "", defaultCommandTimeoutMs),
          kept("seconds", "90 seconds", 90_000),
          kept("a fraction of a millisecond", "1.5 millis", 2),
          kept("the greatest", "2147483647 millis", 2_147_483_647),
          refused<number>("past the greatest", "2147483648 millis"),
          refused<number>("zero", "0 seconds"),
          refused<number>("infinite", "Infinity"),
          refused<number>("not a duration", "soon"),
        ] as const;

        return yield* searched(
          ctx,
          exhaust(
            {
              box: "every variant of QTI_PIE_PG_PASSWORD_COMMAND_TIMEOUT, for the login's credential and the primed credential",
              caseHang: Duration.seconds(10),
              coverage: requiredInSpace<"bounded" | "refused">(["bounded", "refused"]),
              generator: (source) => ({
                side: source.draw(element(commandSides)),
                timeout: source.draw(element(timeouts)),
              }),
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "a positive duration within Node's timers, 1 to 2,147,483,647 ms",
              },
              suite: "db/connection/password-command-timeout",
            },
            ({ side, timeout }, c) =>
              Effect.gen(function* oneCase() {
                const environment: Environment = {
                  ...serverSettings,
                  QTI_PIE_PG_CA: scratch.caFile,
                  QTI_PIE_PG_PASSWORD_COMMAND: command,
                  QTI_PIE_PG_SECRETS: scratch.secrets,
                };
                if (Option.isSome(timeout.text)) {
                  environment.QTI_PIE_PG_PASSWORD_COMMAND_TIMEOUT = timeout.text.value;
                }

                const built = yield* credentialOfSide(side).pipe(
                  Effect.result,
                  Effect.provide(ConfigProvider.layer(ConfigProvider.fromUnknown(environment))),
                );

                if (Option.isNone(timeout.value)) {
                  c.note("refused");

                  const failure = Result.isFailure(built) ? built.failure : undefined;

                  assert.strictEqual(
                    Object.getOwnPropertyDescriptor(failure, "_tag")?.value,
                    "ConfigError",
                  );
                  assert.include(String(failure?.message), "QTI_PIE_PG_PASSWORD_COMMAND_TIMEOUT");

                  return;
                }

                c.note("bounded");
                assert.isTrue(Result.isSuccess(built), String(built));
              }),
          ),
        );
      }),
  );
});

layer(NodeServices.layer, { excludeTestServices: true })(
  "db/connection.ts, a password command's bound on the live clock",
  (it) => {
    it.effect(
      "stop a password command its bound outlives, killing its process group, SIGKILL after a second where it ignores SIGTERM, and refuse the run with PasswordCommandTimedOut: each command, at a sign-in and at a build",
      (ctx) =>
        Effect.gen(function* lingeringCommands() {
          const fs = yield* FileSystem.FileSystem;
          const scratch = yield* scratchFolders;

          return yield* searched(
            ctx,
            exhaust(
              {
                box: "a command that ends on SIGTERM at a login's first sign-in, and one that ignores it at the build of the primed credential, under a 1-second bound",
                /**
                 * Past the commands' 30 seconds, so a run that waits for one is reported by its
                 * mark.
                 */
                caseHang: Duration.minutes(1),
                coverage: requiredInSpace<(typeof lingeringScripts)[number]["variant"]>([
                  "ends on SIGTERM",
                  "ignores SIGTERM",
                ]),
                generator: (source) => source.draw(element(lingeringCases)),
                literal: Formatter.format,
                oracle: {
                  kind: "specification",
                  name: "QTI_PIE_PG_PASSWORD_COMMAND_TIMEOUT, the bound of one run of the command",
                },
                suite: "db/connection/password-command-killed",
              },
              ({ script, side }, c) =>
                Effect.gen(function* oneCase() {
                  const command = `${scratch.secrets}/${script.file}`;

                  yield* fs.writeFileString(command, script.text);
                  yield* fs.chmod(command, 0o755);

                  const role = loginRole;
                  const provider = ConfigProvider.layer(
                    ConfigProvider.fromUnknown({
                      ...serverSettings,
                      QTI_PIE_PG_CA: scratch.caFile,
                      QTI_PIE_PG_PASSWORD_COMMAND: command,
                      QTI_PIE_PG_PASSWORD_COMMAND_TIMEOUT: "1 second",
                      QTI_PIE_PG_SECRETS: scratch.secrets,
                    }),
                  );
                  const read = yield* credentialOfSide(side).pipe(
                    Effect.flatMap(firstSignIn),
                    Effect.result,
                    Effect.provide(provider),
                  );
                  const failure = Result.isFailure(read) ? read.failure : undefined;
                  const message = refusalMessage(side, failure);
                  const group = Number((yield* fs.readFileString(`${command}.pid`)).trim());

                  c.note(script.variant);

                  if (side === "primed login") {
                    assert.instanceOf(failure, PasswordCommandTimedOut);
                    assert.deepStrictEqual(
                      failure instanceof PasswordCommandTimedOut
                        ? { role: failure.role, timeout: failure.timeout }
                        : undefined,
                      { role, timeout: "1s" },
                    );
                  }

                  assert.strictEqual(
                    message,
                    new PasswordCommandTimedOut({ command, role, timeout: "1s" }).message,
                  );
                  assertReported(message, command, role);
                  assert.isFalse(
                    yield* fs.exists(`${command}.slept`),
                    "the run waited for the command's 30 seconds",
                  );
                  assert.isFalse(
                    yield* groupAlive(group),
                    `process group ${String(group)} lives on`,
                  );
                }),
            ),
          );
        }),
    );
  },
);
