/**
 * The QTI history's installation as grizzle's commands that compile it load it: its one schema,
 * over qti's `Content`, and its five logins (DRAFT, lane DOC-LEVEL): the reader's, the scan
 * login's, the writer's, the bulk metadata call's and the loader's.
 *
 * @module
 */
import {
  timebackLoaderOf,
  timebackMetadataOf,
  timebackReaderOf,
  timebackScanOf,
  timebackWriterOf,
} from "#qti-history/logins.ts";

/**
 * The installation's one top-level schema, which its key in grizzle.config.ts names.
 */
export { TimebackLists as schema } from "#qti-history/schema.ts";

/**
 * An ECS service's deployment as the scheduler reads it: the tasks it keeps running
 * (`desiredCount`) and the most it runs at once while a deployment replaces them, as a percent of
 * that count (`maximumPercent`).
 */
export type Deployment = Readonly<{ desiredCount: number; maximumPercent: number }>;

/**
 * The most tasks of a service that run at once, so the most that each hold a pool of a login's
 * sessions: ECS's upper limit during a deployment, `desiredCount` times `maximumPercent` over 100,
 * rounded down. Each login's connections are its pool a task times this, and a task's pool is the
 * login's connections over this, the one division the QTI service's store reads (`poolOf`).
 *
 * @param deployment - The service's deployment.
 * @returns The most tasks that run at once.
 * @see {@link https://docs.aws.amazon.com/AmazonECS/latest/APIReference/API_DeploymentConfiguration.html | ECS DeploymentConfiguration, maximumPercent}
 */
export const tasksAtOnce = (deployment: Deployment): number =>
  Math.floor((deployment.desiredCount * deployment.maximumPercent) / 100);

/**
 * The QTI service's deployment: 6 tasks, and a blue/green deployment that runs a second set of 6
 * through its bake before the first stops, 200 percent.
 *
 * @limitKind derived
 * @owner the QTI service's ECS service (`#qti-history/installations.ts` {@link timebackTasksAtOnce})
 * @unit tasks, percent of them
 * @scope the QTI service's production deployment
 * @derivation `desiredCount` 6 (beyond-qti-2 9d08345 `stack/cdk.json`, prod and staging); its
 *   `deploymentStrategy` BLUE_GREEN with `maxHealthyPercent` 200 (`stack/lib/stack-beyond-qti-2.ts`,
 *   rendered `MaximumPercent: 200`, `stack-beyond-qti-2.test.ts`): during the bake the old tasks keep
 *   their sessions beside the new ones
 * @from QTI-service's ask (2026-12-11): the divisor is desired times maximumPercent over 100, 12
 *   during the blue/green bake
 */
export const qtiServiceDeployment: Deployment = { desiredCount: 6, maximumPercent: 200 };

/**
 * The most tasks of the QTI service that hold sessions at once, 12: each login's connections are
 * its pool a task times this.
 */
export const timebackTasksAtOnce = tasksAtOnce(qtiServiceDeployment);

/**
 * The sessions one task of the QTI service holds of each login that every task opens: the
 * reader's, the scan login's, the writer's and the bulk metadata call's.
 *
 * - `reader` 4: the ALB's peak minute, 31,493 requests (about 525 a second, 2026-12-07 15:50Z,
 *   CloudWatch RequestCount 2026-12-02 to 08), at TargetResponseTime's worst daily p99, 40 ms, is
 *   21 sessions busy by Little's law, under 4 a task across 6 tasks, an upper bound since a
 *   request's time overstates its database time (QTI-service, 2026-12-11).
 * - `writer` 2: about 42 writes a second at peak (ten times about 360k a day) at 50 ms p99 is about 2
 *   busy (QTI-service's Little's-law sizing, ruled provisional by CONCURRENCY-AUDIT, its inputs
 *   estimates).
 * - `metadata` 2: a bulk call is one session for its whole transaction, so 2 a task lets a task run a
 *   bulk call beside another without either waiting for a session.
 * - `scan` 2: the scan login's ({@link timebackScanOf} of `#qti-history/logins.ts`), every list read
 *   whose cost the store's data bounds. A task's scan sessions are a queue of their own behind an
 *   ALB that knows nothing of them, so at 1 a task two, three or four slow scans at once meet on
 *   one task with probability 16.7%, 44.4% and 72.2% across 6 tasks (lane SCAN-LOGIN's Neon round),
 *   and one 110 s scan stops every list of its task; 2 a task lets a fast count pass a long scan.
 *   Timeback's share holds the 24 since metis raised the server's max_connections to 160, whose
 *   memory check found about 64 GB of 128 GiB in use at it (QTI-service's ruling, 2026-12-12); the
 *   tasks' four logins hold 48 + 24 + 24 + 24 = 120 at the bake's 12 tasks. The demand is
 *   unmeasured: the 86-day replay's kind-bound list calls (325,836, a median day about 1,100, a
 *   spike day 118,795 counts on 2026-09-15) carry no timestamps or durations, so no overlap of long
 *   scans is counted from it.
 *
 * @limitKind provisional
 * @owner the QTI service's installation of Timeback (`#qti-history/logins.ts` timebackReaderOf,
 *   timebackScanOf, timebackWriterOf, timebackMetadataOf)
 * @unit sessions a task
 * @scope one task of the QTI service, each login's pool
 * @guards a login's sessions past its CONNECTION LIMIT, each refused by the server (53300), and the
 *   shared PlanetScale server's max_connections
 * @measure PlanetScale's timed sample of the service's reads and writes: their peak rate and p99
 *   latency, by Little's law the busy sessions
 * @origin QTI-service's installation sizing, its CloudWatch record (~/.cache/qti-service/aws-trilogy.md)
 * @revalidate `scan` by the T1 rehearsal's queue-wait probe: a list call's wait for a scan session at the bake's peak
 * @recorded 2026-12-11
 */
export const timebackPoolPerTask = { metadata: 2, reader: 4, scan: 2, writer: 2 } as const;

/**
 * The sessions of Timeback's loader login the QTI service's installation admits at once: the bulk
 * load's writers, each one session, every publish of the load one ChangeSet of pantry's write and
 * Timeback's on this login.
 *
 * @limitKind provisional
 * @owner the QTI service's installation of Timeback (`#qti-history/logins.ts` timebackLoaderOf)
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
 * The sessions of each login the QTI service's installation of Timeback admits at once, each
 * login's total across the service's tasks: the reader's, the scan login's, the writer's and the
 * bulk metadata call's, each its pool a task ({@link timebackPoolPerTask}) times the tasks that run
 * at once ({@link timebackTasksAtOnce}); and the loader's ({@link loaderConnections}), whose
 * writers are no task's.
 */
export const timebackConnections = {
  loader: loaderConnections,
  metadata: timebackPoolPerTask.metadata * timebackTasksAtOnce,
  reader: timebackPoolPerTask.reader * timebackTasksAtOnce,
  scan: timebackPoolPerTask.scan * timebackTasksAtOnce,
  writer: timebackPoolPerTask.writer * timebackTasksAtOnce,
} as const;

/**
 * The logins installed with them.
 */
export const logins = [
  timebackReaderOf({ connections: timebackConnections.reader }),
  timebackScanOf({ connections: timebackConnections.scan }),
  timebackWriterOf({ connections: timebackConnections.writer }),
  timebackMetadataOf({ connections: timebackConnections.metadata }),
  timebackLoaderOf({ connections: timebackConnections.loader }),
] as const;
