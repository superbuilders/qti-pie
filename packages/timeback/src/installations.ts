/**
 * Timeback's installation as grizzle's commands that compile it load it: its one schema, over
 * pantry's `Qti`, and its two logins (DRAFT, lane DOC-LEVEL).
 *
 * @module
 */
import { TimebackReaderApp, TimebackWriterApp } from "#timeback/logins.ts";
import { Timeback } from "#timeback/schema.ts";

/**
 * The schemas the configuration installs.
 */
export const schemas = [Timeback] as const;

/**
 * The logins installed with them.
 */
export const logins = [TimebackReaderApp, TimebackWriterApp] as const;
