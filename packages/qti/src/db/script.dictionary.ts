/**
 * The vocabulary of `script.test.ts`: the settings scripts/db.sh requires, the script's own, never
 * cases a person chose.
 *
 * @module
 */
import { dictionary } from "@bjornpagen/testing/dictionary";

/**
 * The settings scripts/db.sh requires, and a subcommand that requires it: every subcommand the
 * grizzle checkout whose pin it reads, the host, the port, the CA, the database, the migration
 * identity, the routing and, with no password command, its password file and the logins' password
 * folder.
 */
export const requiredSettings = dictionary<{
  readonly setting: string;
  readonly subcommand: string;
}>([
  { setting: "QTI_PIE_GRIZZLE_DIR", subcommand: "check-clear" },
  { setting: "QTI_PIE_PG_HOST", subcommand: "check-clear" },
  { setting: "QTI_PIE_PG_PORT", subcommand: "check-clear" },
  { setting: "QTI_PIE_PG_CA", subcommand: "check-clear" },
  { setting: "QTI_PIE_PG_DATABASE", subcommand: "check-clear" },
  { setting: "QTI_PIE_PG_MIGRATION_ROLE", subcommand: "check-clear" },
  { setting: "QTI_PIE_PG_ROUTING", subcommand: "check-clear" },
  { setting: "QTI_PIE_PG_ROLE_SPACE", subcommand: "check-clear" },
  { setting: "QTI_PIE_PG_LOCK_WAIT", subcommand: "migrate" },
  { setting: "QTI_PIE_PG_MIGRATION_PASSWORD_FILE", subcommand: "check-clear" },
  { setting: "QTI_PIE_PG_SECRETS", subcommand: "check-clear" },
]);
