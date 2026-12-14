/**
 * The database a grizzle installation of qti-pie runs in, made, copied and dropped through
 * grizzle's deploy entry (`@bjornpagen/grizzle/deploy`), the one implementation every lifecycle
 * goes through: pantry's `scripts/db.sh create` and `drop`, which the ledger's and checks' installs
 * run too, pantry's test-file copies (`#qti/test/file-database.ts`) and the planning budget's
 * install (`#plan-budget/install.ts`).
 *
 * Grizzle makes a database from template0 under the builtin provider's C.UTF-8 in UTF-8, copies one
 * byte for byte from a template, and sets `session_preload_libraries = 'pg_plan_advice'` on each,
 * which its migrate requires and no copy carries; so the migration identity needs CREATEDB and
 * `SET` on that parameter (`GRANT SET ON PARAMETER session_preload_libraries`, a superuser's). A
 * drop closes the database, ends its sessions and drops it without FORCE, then drops every role of
 * the installations the configuration's migrations commit that nothing depends on any longer: a
 * copy's drop leaves the roles its template still holds.
 *
 * Each grizzle configuration of qti-pie runs {@link databaseCommand} when it is run as a command
 * (`node grizzle.config.ts ensure|drop|logins`, as pantry's `scripts/db.sh` runs it): ensure and
 * drop act on the database the configuration's connection names, under the settings that connection
 * reads (`QTI_PIE_PG_*`), and write what they did, `<database>: created`, `exists`, `dropped` or
 * `absent`; logins writes each login's role ({@link loginRolesOf}). Its command line is read once:
 * the command alone. Any other is refused ({@link UsageRefused}), its message written to standard
 * error, the exit code 2.
 *
 * @module
 * @see https://www.postgresql.org/docs/19/runtime-config-client.html#GUC-SESSION-PRELOAD-LIBRARIES
 */
import path from "node:path";
import * as g from "@bjornpagen/grizzle/schema";
import * as gDeploy from "@bjornpagen/grizzle/deploy";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { Cause, Effect, Exit, Schema } from "effect";
import { clusterRoleSpace } from "#qti/db/connection.ts";

/**
 * The cluster's database every lifecycle statement runs on, never the database it acts on.
 */
export const maintenanceDatabase = "postgres";

/**
 * A grizzle configuration's deployment: its connection and role prefix's bytes, and its migrations
 * directory resolved against the configuration file's own directory, as grizzle's command line
 * resolves it.
 *
 * @param config - The configuration, the file's default export.
 * @param directory - The configuration file's directory.
 * @returns The deployment.
 */
export const deploymentOf = (config: g.GrizzleConfig, directory: string): gDeploy.Deployment => ({
  connection: config.connection,
  migrations: path.resolve(directory, config.migrations),
  planAdvice: config.planAdvice,
  rolePrefixBytes: config.rolePrefixBytes,
});

/**
 * Make the deployment's database where it does not stand, as grizzle makes one.
 *
 * @param deployment - The deployment.
 * @returns What grizzle did: made it, or found it standing.
 */
export const databaseEnsured = (deployment: gDeploy.Deployment) =>
  gDeploy.ensureDatabase(deployment, maintenanceDatabase);

/**
 * Make the deployment's database a copy of `template`, as grizzle copies one.
 *
 * @param deployment - The deployment, whose connection names the copy.
 * @param template - The database copied.
 * @returns Completes once the copy stands.
 */
export const databaseCopied = (deployment: gDeploy.Deployment, template: string) =>
  gDeploy.copyDatabase(deployment, { maintenance: maintenanceDatabase, template });

/**
 * Drop the deployment's database and the installations' roles nothing depends on any longer, as
 * grizzle drops them.
 *
 * @param deployment - The deployment.
 * @returns What grizzle dropped.
 */
export const databaseDropped = (deployment: gDeploy.Deployment) =>
  gDeploy.dropDatabase(deployment, maintenanceDatabase);

/**
 * A configuration's installation key that grizzle's key rule refuses, which grizzle's own commands
 * refuse first, so a configuration that reaches here holds none.
 */
class InstallationKeyRefused extends Schema.TaggedError<InstallationKeyRefused>()(
  "InstallationKeyRefused",
  { key: Schema.String },
) {
  override get message(): string {
    return `The configuration's installation key ${this.key} is no key grizzle admits; run grizzle check on the configuration, which names the rule it breaks.`;
  }
}

/**
 * The PostgreSQL role of each login of the configuration's installations, under the role space
 * every connection states (`QTI_PIE_PG_ROLE_SPACE`, {@link clusterRoleSpace}), one per line, in the
 * configuration's order: the roles whose password files scripts/db.sh secrets writes. It imports
 * each installation's module and connects nowhere.
 *
 * @param config - The configuration.
 * @returns The roles, one per line.
 */
export const loginRolesOf = Effect.fn("lifecycle.loginRolesOf")(function* loginRolesOf(
  config: g.GrizzleConfig,
) {
  const space = yield* clusterRoleSpace;
  const roles: string[] = [];

  for (const [text, load] of Object.entries(config.installations)) {
    const parsed = __v1_g_parseInstallationKey__awaits_port(/* v1: g.parseInstallationKey(text) */);

    if (!parsed.ok) {
      return yield* new InstallationKeyRefused({ key: text });
    }

    const key = parsed.value;
    const installation = yield* Effect.promise(load);

    for (const entry of installation.logins) {
      roles.push(gRuntime.roleNameOf(entry.kind === "mcp" ? entry.login : entry, key, space));
    }
  }

  return roles.join("\n");
});

/**
 * The command line's commands, by name.
 */
const commands = {
  drop: (config: g.GrizzleConfig, directory: string) =>
    Effect.map(
      databaseDropped(deploymentOf(config, directory)),
      ({ database, outcome }) => `${database}: ${outcome === "dropped" ? "dropped" : "absent"}`,
    ),
  ensure: (config: g.GrizzleConfig, directory: string) =>
    Effect.map(
      databaseEnsured(deploymentOf(config, directory)),
      ({ database, outcome }) => `${database}: ${outcome === "made" ? "created" : "exists"}`,
    ),
  logins: (config: g.GrizzleConfig) => loginRolesOf(config),
} as const;

/**
 * A command line that is not one command, ensure or drop.
 */
class UsageRefused extends Schema.TaggedError<UsageRefused>()("UsageRefused", {
  given: Schema.Number,
}) {
  override get message(): string {
    return `A grizzle configuration run as a command takes one command, ensure, drop or logins; ${String(this.given)} arguments were given, or the command is none of them. Run node grizzle.config.ts ensure|drop|logins.`;
  }
}

const Arguments = Schema.Tuple([Schema.Literals(["drop", "ensure", "logins"])]);

/**
 * Run a grizzle configuration's command line: its database ensured or dropped, as the command
 * names, what was done written to standard output, a failure to standard error with exit code 2.
 *
 * @param config - The configuration, the file's default export.
 * @param directory - The configuration file's directory.
 * @returns Completes once the command has run and written its line.
 */
export const databaseCommand = (config: g.GrizzleConfig, directory: string): Promise<void> => {
  const argv = process.argv.slice(2);
  const run = Effect.gen(function* databaseCommandRun() {
    const [command] = yield* Schema.decodeUnknownEffect(Arguments)(argv).pipe(
      Effect.mapError(() => new UsageRefused({ given: argv.length })),
    );

    return yield* commands[command](config, directory);
  }).pipe(Effect.provide(NodeServices.layer));

  return Effect.runPromiseExit(run).then((exit) => {
    if (Exit.isSuccess(exit)) {
      process.stdout.write(`${exit.value}\n`);
      return;
    }

    process.stderr.write(`${Cause.pretty(exit.cause)}\n`);
    process.exitCode = 2;
  });
};
