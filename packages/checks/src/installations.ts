/**
 * The Checks installation as grizzle's commands that compile it load it (`grizzle generate`,
 * `grizzle check`): its top layer, its programs, and its two logins with their principals and
 * policies, each exported by name or inside an exported array, since grizzle's descOf reaches a
 * declaration only through a module's exports.
 *
 * @module
 */
import { checksConnections } from "#checks/connections.ts";
import { checkLoaderOf, checkReaderOf } from "#checks/schema.ts";

/**
 * The installation's top layer, `checks`, over its stored facts, `checks_core`.
 */
export { Checks as schema, ChecksCore } from "#checks/schema.ts";

/**
 * The installation's programs: the loader's writes, the reader's reads and the reads they are
 * built over.
 */
export { checkReadParts, loaderWrites, readerReads } from "#checks/schema.ts";

/**
 * The ETL's login, `check_loader`, at the installation's connection limit.
 */
const loader = checkLoaderOf({ connections: checksConnections });

/**
 * The readers' login, `check_reader`, at the installation's connection limit.
 */
const reader = checkReaderOf({ connections: checksConnections });

/**
 * The logins installed with the layer.
 */
export const logins = [loader.checkLoader, reader.checkReader] as const;

/**
 * The principals the logins serve.
 */
export const principals = [loader.loader, reader.reader] as const;

/**
 * Each principal's policies: every stored relation read whole, and the loader's inserts.
 */
export const policies = [...loader.loaderPolicies, ...reader.readerPolicies] as const;
