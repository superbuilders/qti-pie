/**
 * Timeback's installation as grizzle's commands that compile it load it: its one schema, over
 * pantry's `Qti`, and its three logins (DRAFT, lane DOC-LEVEL).
 *
 * @module
 */
import { timebackLoaderOf, timebackReaderOf, timebackWriterOf } from "#timeback/logins.ts";
import { Timeback } from "#timeback/schema.ts";

/**
 * The schemas the configuration installs.
 */
export const schemas = [Timeback] as const;

/**
 * The logins installed with them.
 */
/**
 * The sessions of each login the QTI service's installation of Timeback admits at once, each its
 * busy sessions by Little's law, its pool per task, times the service's tasks during a deploy
 * (ECS maximumPercent 150 over 6 tasks: at most 9 running at once):
 *
 * - The reader: 525 requests a second x about 40 ms at p99 is about 21 sessions busy across the
 *   service, a pool of 4 a task, 4 x 9 = 36;
 * - The writer: about 30 writes a second x 50 ms is about 2 sessions busy, a pool of 2 a task, 2 x 9
 *   = 18.
 * - The loader: the bulk load's writers, at most 16 (PLANETSCALE's Friday plan measures 1, 4 and 16
 *   writers).
 *
 * QTI-service derived the reader's and writer's (2026-12-10).
 */
export const timebackConnections = { loader: 16, reader: 36, writer: 18 } as const;

export const logins = [
  timebackReaderOf({ connections: timebackConnections.reader }),
  timebackWriterOf({ connections: timebackConnections.writer }),
  timebackLoaderOf({ connections: timebackConnections.loader }),
] as const;
