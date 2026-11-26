/**
 * The result composition's grizzle config at one of its installations
 * (`#ledger/test/result-database.ts`): the composition with rubric-score's grader and its one login
 * (`#ledger/test/result-level.ts`), migrated as the migration identity pantry's `QTI_PIE_PG_*`
 * settings name (pantry's `migrationConnectionNow`), its migrations in the installation's folder.
 *
 * @module
 */
import { defineConfig } from "@bjornpagen/grizzle";
import { leaseNameBytes, migrationConnectionNow } from "@qti-pie/pantry/db/connection.ts";
import { ResultLevel, ResultSuite } from "#ledger/test/result-level.ts";

/**
 * The config of one installation.
 *
 * @param migrations - The folder `grizzle generate` writes its migrations into.
 * @param suffix - What follows a lease's name in its database's name: the longest role prefix it
 *   runs under is a lease's name (pantry's `leaseNameBytes`) and the suffix after it.
 * @returns The config.
 */
export const resultConfigOf = (migrations: string, suffix: string) =>
  defineConfig({
    connection: migrationConnectionNow,
    /**
     * The contracts an application of this config parses values of at a boundary: none, since the
     * suites mint their values with their keys (`mintOf`), and an application that parses a ledger
     * contract from a request lists it in its own config.
     */
    contracts: [],
    logins: [ResultSuite],
    migrations,
    rolePrefixBytes: leaseNameBytes + suffix.length,
    schemas: [ResultLevel],
  });
