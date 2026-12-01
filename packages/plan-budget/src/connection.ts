/**
 * The migration connection a consumer's scratch config hands `grizzle migrate`, where the
 * consumer's own config connects elsewhere (edullm's QTI database migrates over RDS's IAM
 * admission): the scratch installation's owner over verify-full TLS on localhost, every setting the
 * one the installation's runner sets (#plan-budget/install.ts).
 *
 * @module
 */
import net from "node:net";
import type * as g from "@bjornpagen/grizzle";
import { Config, Effect, FileSystem } from "effect";
import pg from "pg";

/**
 * The scratch installation's migration connection, the Effect a consumer's scratch config hands
 * grizzle as its `connection`, which grizzle runs under its command line's `FileSystem` and `Path`
 * only where it connects: each setting read through Effect `Config`, failing with its
 * `ConfigError` naming the variable where the runner set none, and the CA read through
 * `FileSystem`.
 */
export const scratchMigrationConnection = Effect.gen(function* scratchMigrationConnection() {
  const fs = yield* FileSystem.FileSystem;
  const database = yield* Config.String("PLAN_BUDGET_DATABASE");
  const password = yield* Config.Redacted("PLAN_BUDGET_PASSWORD");
  const role = yield* Config.String("PLAN_BUDGET_OWNER");
  const port = yield* Config.Port("PLAN_BUDGET_PORT");
  const ca = yield* fs.readFileString(yield* Config.String("PLAN_BUDGET_CA"));
  const connection: g.MigrationConnectionConfig = {
    database,
    driver: pg,
    password: () => Effect.succeed(password),
    role,
    rolePrefix: database,
    transport: {
      ca,
      host: "localhost",
      kind: "sslRequest",
      open: () => new net.Socket(),
      port,
      servername: "localhost",
    },
  };

  return connection;
});
