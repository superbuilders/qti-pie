/**
 * Timeback's installation as grizzle's commands that compile it load it: its one schema, over
 * pantry's `Qti`, and its four logins (DRAFT, lane DOC-LEVEL): the reader's, the writer's, the bulk
 * metadata call's and the loader's.
 *
 * @module
 */
import {
  timebackLoaderOf,
  timebackMetadataOf,
  timebackReaderOf,
  timebackWriterOf,
} from "#timeback/logins.ts";
import { Timeback } from "#timeback/schema.ts";

/**
 * The schemas the configuration installs.
 */
export const schemas = [Timeback] as const;

/**
 * The sessions of Timeback's reader login the QTI service's installation admits at once, the
 * login's total across the service's tasks, a task's pool the limit over 9: the service runs 6
 * tasks, and a deploy runs at most 9 at once (ECS maximumPercent 150).
 *
 * @limitKind derived
 * @owner the QTI service's installation of Timeback (`#timeback/logins.ts` timebackReaderOf)
 * @unit sessions
 * @scope every session of the reader login on the QTI service's installation, across its tasks
 * @derivation the ALB's peak minute, 31,493 requests (about 525 a second, 2026-12-07 15:50Z,
 *   CloudWatch RequestCount 2026-12-02 to 08), at TargetResponseTime's worst daily p99, 40 ms, is
 *   21 sessions busy by Little's law, a pool of 4 a task times 9 tasks, 36, an upper bound since a
 *   request's time overstates its database time (QTI-service, 2026-12-11). Revalidate on
 *   PlanetScale's timed sample.
 * @from QTI-service's installation sizing, its CloudWatch record (~/.cache/qti-service/aws-trilogy.md)
 */
const readerConnections = 36;

/**
 * The sessions of Timeback's writer login the QTI service's installation admits at once, the
 * login's total across the service's tasks, as {@link readerConnections} is.
 *
 * @limitKind provisional
 * @owner the QTI service's installation of Timeback (`#timeback/logins.ts` timebackWriterOf)
 * @unit sessions
 * @scope every session of the writer login on the QTI service's installation, across its tasks
 * @guards writes past the login's CONNECTION LIMIT, each refused by the server (53300), and the
 *   shared PlanetScale server's max_connections
 * @measure PlanetScale's timed sample of the service's writes: their peak rate and p99 latency, by
 *   Little's law the busy sessions; today's inputs are estimates (about 42 writes a second at peak,
 *   ten times about 360k a day, at 50 ms p99, about 2 busy, a pool of 2 a task times 9 tasks)
 * @origin QTI-service's Little's-law sizing (2026-12-11), ruled provisional by CONCURRENCY-AUDIT,
 *   its inputs estimates
 * @recorded 2026-12-11
 */
const writerConnections = 18;

/**
 * The sessions of Timeback's bulk metadata login the QTI service's installation admits at once, the
 * login's total across the service's tasks, as {@link writerConnections} is: a pool of 2 a task
 * times 9 tasks. A bulk call is one session for its whole transaction, so 2 a task lets a task run
 * a bulk call beside another without either waiting for a session.
 *
 * @limitKind derived
 * @owner the QTI service's installation of Timeback (`#timeback/logins.ts` timebackMetadataOf)
 * @unit sessions
 * @scope every session of the bulk metadata login on the QTI service's installation, across its
 *   tasks
 * @derivation a pool of 2 a task (QTI-service, 2026-12-11) times the most tasks a deploy runs at
 *   once, 9 (6 tasks, ECS maximumPercent 150)
 * @from QTI-service's installation sizing (2026-12-11)
 */
const metadataConnections = 2 * 9;

/**
 * The sessions of Timeback's loader login the QTI service's installation admits at once: the bulk
 * load's writers, each one session, every publish of the load one ChangeSet of pantry's write and
 * Timeback's on this login.
 *
 * @limitKind provisional
 * @owner the QTI service's installation of Timeback (`#timeback/logins.ts` timebackLoaderOf)
 * @unit writers, each one session
 * @scope every writer of one bulk load, across every process that loads at once
 * @guards a load's writers past the login's CONNECTION LIMIT (53300), and the shared PlanetScale
 *   server's max_connections, which a load opened as wide as its host's processors would pass
 * @measure PlanetScale's timed sample of the bulk load at 1, 4, 16 and 18 writers: items a second at
 *   each, keeping the least that meets the load's window
 * @origin PLANETSCALE's Friday plan, which measures 1, 4 and 16 writers (2026-12-10); QTI-service
 *   sized the same load at 18 (2026-12-11)
 * @recorded 2026-12-11
 */
const loaderConnections = 16;

/**
 * The sessions of each login the QTI service's installation of Timeback admits at once: the
 * reader's ({@link readerConnections}), the writer's ({@link writerConnections}), the bulk metadata
 * call's ({@link metadataConnections}) and the loader's ({@link loaderConnections}).
 */
export const timebackConnections = {
  loader: loaderConnections,
  metadata: metadataConnections,
  reader: readerConnections,
  writer: writerConnections,
} as const;

/**
 * The logins installed with them.
 */
export const logins = [
  timebackReaderOf({ connections: timebackConnections.reader }),
  timebackWriterOf({ connections: timebackConnections.writer }),
  timebackMetadataOf({ connections: timebackConnections.metadata }),
  timebackLoaderOf({ connections: timebackConnections.loader }),
] as const;
