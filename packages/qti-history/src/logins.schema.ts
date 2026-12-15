/**
 * Timeback's five logins and their principals, each login's connections and SLA, and the bounds its
 * calls are held to: the reader's (`reader_app`), every GET whose cost its input bounds, by key or
 * by page; the scan login's (`scan_app`), every list read whose cost the store's data bounds, under
 * upstream's 110 s; the writer's (`writer_app`), every write of one key; the bulk metadata call's
 * (`metadata_app`), one atomic call of up to {@link itemsMetadataMax} keys, its own login so its
 * SLA and sessions are none of the writer's; and the loader's (`loader_app`), the bulk load until
 * the freeze. Each login's connections are its total across the QTI service's tasks
 * ({@link timebackConnections}). Each principal holds its login's workload: its reads
 * (`#qti-history/reads.schema.ts`) and updates (`#qti-history/writes.schema.ts`), and the rows
 * they reach: a policy over each relation they touch, or an opened content level where they touch
 * most of it, every row, and no scope. Each principal's privileges are what its programs touch
 * (grizzle's derived least privilege); a touched relation nothing covers yields no rows.
 *
 * @module
 */
import * as gSchema from "@bjornpagen/grizzle/schema";
import {
  readerBoundReads,
  readerReads,
  scanBoundReads,
  scanReads,
} from "#qti-history/reads.schema.ts";
import {
  loaderReads,
  loaderUpdates,
  metadataReads,
  metadataUpdates,
  writerReads,
  writerUpdates,
} from "#qti-history/writes.schema.ts";
import { Content } from "@qti-pie/qti/qti/package.schema.ts";
import {
  ChangeRevision,
  DocumentChange,
  DocumentKey,
  DocumentMetadata,
  DocumentOwner,
  DocumentVersion,
  MetadataFacet,
  MetadataString,
  RawXmlBytes,
  ReferenceTarget,
  RepairedRevision,
  RevisionFloor,
  SourceBytes,
  TestTools,
  VersionDocument,
  VersionItemCount,
  VersionItemType,
  VersionJson,
  VersionListing,
  VersionPrompt,
  VersionRawXml,
  VersionTestMode,
} from "#qti-history/relations.schema.ts";
import { QtiStored, Rubrics, TimebackLists, TimebackStored } from "#qti-history/schema.schema.ts";

/**
 * The installation's top level, every program's layer.
 */
const qti = TimebackLists.layer;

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
 * @owner the QTI service's ECS service (`#qti-history/logins.schema.ts` {@link timebackTasksAtOnce})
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
 * - `scan` 2: the scan login's ({@link scan_app}), every list read whose cost the store's data
 *   bounds. A task's scan sessions are a queue of their own behind an ALB that knows nothing of
 *   them, so at 1 a task two, three or four slow scans at once meet on one task with probability
 *   16.7%, 44.4% and 72.2% across 6 tasks (lane SCAN-LOGIN's Neon round), and one 110 s scan stops
 *   every list of its task; 2 a task lets a fast count pass a long scan. Timeback's share holds the
 *   24 since metis raised the server's max_connections to 160, whose memory check found about 64 GB
 *   of 128 GiB in use at it (QTI-service's ruling, 2026-12-12); the tasks' four logins hold 48 + 24 +
 *   24 + 24 = 120 at the bake's 12 tasks. The demand is unmeasured: the 86-day replay's kind-bound
 *   list calls (325,836, a median day about 1,100, a spike day 118,795 counts on 2026-09-15) carry
 *   no timestamps or durations, so no overlap of long scans is counted from it.
 *
 * @limitKind provisional
 * @owner the QTI service's installation of Timeback (`#qti-history/logins.schema.ts` reader_app,
 *   scan_app, writer_app, metadata_app)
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
 * @owner the QTI service's installation of Timeback (`#qti-history/logins.schema.ts` loader_app)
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
 * The most item refs one test write may hold: TimeBack's request bound on a test's parts,
 * sections, refs and rules in all, less the one part and one section that hold them. Its census
 * holds at most 5,208 (`test-apwh-1756695674-ge013bc31a72a460eff15219e0c0c699a`), but a login's
 * `sla` may not cap a call the contract allows, so the reader's and the writer's worst test is the
 * contract's.
 *
 * @limitKind derived
 * @owner TimeBack's API (beyond-qti-2 `src/routes/request-limits.ts`, `REQUEST_LIMITS.testEntries`)
 * @unit `qti-assessment-item-ref` elements
 * @scope one test document a write publishes
 * @derivation `testEntries: 69_000` ("A test's parts, sections, refs and rules in all"), less one
 *   part and one section (beyond-qti-2 9d08345, read 2026-12-11)
 * @from TimeBack's `REQUEST_LIMITS.testEntries`
 */
export const testItemRefsMax = 69_000 - 2;

/**
 * The most items one `itemsMetadataWrite` (`#qti-history/writes.schema.ts`) call changes:
 * TimeBack's own request limit (its `request-limits.ts`, `questionIds`), which the route keeps.
 * Each item is one exclusive advisory lock of the call's transaction (grizzle's `__borrow` of its
 * key's unit, measured in `reply.db.test.ts`), so a maximal call holds about 850,002 slots of
 * PostgreSQL's shared lock table. Until grizzle bounds a borrow's lock demand by construction (its
 * N-PM-3), grizzle's interim rule holds: such calls run one at a time, never concurrently, and the
 * server's `max_locks_per_transaction` is sized for one maximal call beside the rest of the load.
 *
 * @limitKind contract
 * @owner the API's `POST /api/assessment-items/metadata`
 * @from TimeBack's `REQUEST_LIMITS.questionIds`
 */
export const itemsMetadataMax = 850_000;

/**
 * The most one call of `reader_app` may take, its SLA: PostgreSQL ends a transaction of
 * the login past it (grizzle CONN-SLA: idle_in_transaction_session_timeout at it,
 * transaction_timeout one millisecond past it), so a call longer than it is killed, never waited
 * on.
 *
 * Rule: an interactive login: twice the measured local worst server time, the fresh session's first
 * call (planning and compile) among the calls measured. Arithmetic: testItemsOf over a test of
 * 68,998 item refs (REQUEST_LIMITS.testEntries), at main 67ecf553 (F5), warm max 8,464.462 ms (cold
 * 8,083); replyAt of that test 2,645.123 (5,846.516 under heavier load at 9bc2d6b9), of a 10 MiB
 * item 496.764; worst 8,464.462; 2 x 8,464.462 = 16,928.924, rounded up.
 *
 * @limitKind provisional
 * @owner Timeback's reader_app (`#qti-history/logins.schema.ts`)
 * @unit milliseconds
 * @scope one call (transaction) of the login, on any installation of it
 * @guards a call whose client vanished holding its locks and session; a call past it is killed (25P03, 25P04)
 * @measure the worst server time of any call of the login, cold or warm
 * @evidence ~/.cache/qti-pie/sla-measure/local-testitems-f5.json and local-9bc2d6b9.json, runs[].span.transactionMs (packages/qti-history/src/sla/measure.ts)
 * @observed 2026-12-11 (SLA-MEASURE's worst-input pass), host load 300-530 on 64 cores
 * @environment metis-box under load (shared, 64 cores), PostgreSQL 19 local; PlanetScale PS-1280 is expected faster
 * @revalidate the PS-1280 run on Saturday 2026-12-13, then PIN6
 * @origin the coordinator's rule (2026-12-11): twice the measured worst, Bjorn's 2x compute headroom, plus the batch's bytes at 100 Mbit/s for a login the load uses
 * @recorded 2026-12-11
 */
export const timebackReaderSla = 16929;

/**
 * The most one call of `scan_app` may take, its SLA: PostgreSQL ends a transaction of the
 * login past it (grizzle CONN-SLA: idle_in_transaction_session_timeout at it, transaction_timeout
 * one millisecond past it), so a call longer than it is killed, never waited on.
 *
 * Rule: upstream's own bound on the same calls. beyond-qti-2 answered every list call, counts and
 * scans among them, from one shared pool whose sessions set `statement_timeout` 110,000 ms
 * (9d08345 `src/db/pool.ts` `poolOptions`), and its slowest list filters (rawXml~) answered 200 at
 * a p95 of 99.5 s, so a scan here killed below 110 s would answer 503 where upstream answered 200.
 * The login's sessions are few and its own ({@link scan_app}), so a scan held to the bound
 * holds no reader's session.
 *
 * @limitKind provisional
 * @owner Timeback's scan_app (`#qti-history/logins.schema.ts`)
 * @unit milliseconds
 * @scope one call (transaction) of the login, on any installation of it
 * @guards a call whose client vanished holding its session; a scan past it is killed (25P03, 25P04)
 * @measure the worst server time of a kind-bound list read at TimeBack's size on PS-1280
 * @evidence ~/.cache/qti-merge/beyond-qti-2 (9d08345) src/db/pool.ts, statement_timeout "110000"
 * @environment upstream production (Aurora), every list call on one 25-session pool a task
 * @revalidate the PS-1280 run on Saturday 2026-12-13: the worst kind-bound read measured there, against this bound
 * @origin lane SCAN-LOGIN (2026-12-12): a kind-bound read keeps upstream's answer, 200 within 110 s
 * @recorded 2026-12-12
 */
export const timebackScanSla = 110000;

/**
 * The most one call of `writer_app` may take, its SLA: PostgreSQL ends a transaction of
 * the login past it (grizzle CONN-SLA: idle_in_transaction_session_timeout at it,
 * transaction_timeout one millisecond past it), so a call longer than it is killed, never waited
 * on.
 *
 * Rule: a login the bulk load uses: twice the measured local worst server time, plus the time to
 * send the largest batch's bytes at a network floor of 100 Mbit/s, since the server's clock
 * includes receiving the parameters and the load runs from another network. Arithmetic:
 * createTestPublished of a test of 68,998 item refs, worst 21,838.074 ms (at 9bc2d6b9 under load
 * about 520; 16,751.446 at 67ecf553); createItemPublished of a 10 MiB item 901.958; 2 x 21,838.074
 * = 43,676.148; the test's 8,119,887 bytes at 12,500 bytes/ms = 649.591 ms; 44,325.739, rounded up.
 * itemsMetadataWrite of many keys is metadata_app's; the writer serves it for one item
 * alone (markHumanApproved, `#qti-history/feedback.ts`).
 *
 * @limitKind provisional
 * @owner Timeback's writer_app (`#qti-history/logins.schema.ts`)
 * @unit milliseconds
 * @scope one call (transaction) of the login, on any installation of it
 * @guards a call whose client vanished holding its locks and session; a call past it is killed (25P03, 25P04)
 * @measure the worst server time of any call of the login, cold or warm, and its call's bytes
 * @evidence ~/.cache/qti-pie/sla-measure/local-9bc2d6b9.json and local-testitems-f5.json, runs[].span.transactionMs (packages/qti-history/src/sla/measure.ts)
 * @observed 2026-12-11 (SLA-MEASURE's worst-input pass), host load 300-530 on 64 cores
 * @environment metis-box under load (shared, 64 cores), PostgreSQL 19 local; PlanetScale PS-1280 is expected faster
 * @revalidate the PS-1280 run on Saturday 2026-12-13, then PIN6
 * @origin the coordinator's rule (2026-12-11): twice the measured worst, Bjorn's 2x compute headroom, plus the batch's bytes at 100 Mbit/s for a login the load uses
 * @recorded 2026-12-11
 */
export const timebackWriterSla = 44326;

/**
 * The most one call of `metadata_app` may take, its SLA: PostgreSQL ends a transaction of
 * the login past it (grizzle CONN-SLA: idle_in_transaction_session_timeout at it,
 * transaction_timeout one millisecond past it), so a call longer than it is killed, never waited
 * on.
 *
 * Rule: a login the bulk load uses: twice the measured local worst server time, plus the time to
 * send the largest batch's bytes at a network floor of 100 Mbit/s, since the server's clock
 * includes receiving the parameters and the load runs from another network. Arithmetic:
 * itemsMetadataWrite of 100,000 keys under contention, bulkServerMax 93,446.289 ms, scaled by 8.5
 * to TimeBack's 850,000 keys (QTI-service's ruling, until PS-1280 measures 850,000): 2 x 93,446.289
 * x 8.5 = 1,588,586.913; its batch 850,000 x 421 bytes = 357,850,000 bytes at 12,500 bytes/ms =
 * 28,628 ms; 1,617,214.913, rounded up.
 *
 * @limitKind provisional
 * @owner Timeback's metadata_app (`#qti-history/logins.schema.ts`)
 * @unit milliseconds
 * @scope one call (transaction) of the login, on any installation of it
 * @guards a call whose client vanished holding its locks and session; a call past it is killed (25P03, 25P04)
 * @measure the worst bulkServerMax of itemsMetadataWrite at 100,000 keys, and its batch's bytes
 * @evidence ~/.cache/qti-pie/sla-measure/local-run.json, local-k1199.json, local-k4015.json, local-k100000.json (packages/qti-history/src/sla/measure.ts, `node src/sla/measure.ts` under TIMEBACK_SLA_* as each file's settings record)
 * @observed 2026-12-11 08:08-09:01 UTC
 * @environment metis-box under load (shared, 64 cores), PostgreSQL 19 local; PlanetScale PS-1280 is expected faster
 * @revalidate the PS-1280 run on Saturday 2026-12-13, then PIN6
 * @origin the coordinator's rule (2026-12-11): twice the measured worst, Bjorn's 2x compute headroom, plus the batch's bytes at 100 Mbit/s for a login the load uses
 * @recorded 2026-12-11
 */
export const timebackMetadataSla = 1617215;

/**
 * The most one call of `loader_app` may take, its SLA: PostgreSQL ends a transaction of
 * the login past it (grizzle CONN-SLA: idle_in_transaction_session_timeout at it,
 * transaction_timeout one millisecond past it), so a call longer than it is killed, never waited
 * on.
 *
 * Rule: a login the bulk load uses: twice the measured local worst server time, plus the time to
 * send the largest batch's bytes at a network floor of 100 Mbit/s, since the server's clock
 * includes receiving the parameters and the load runs from another network. Arithmetic:
 * loadItemPublished of 100 documents of 3,076,598 bytes each (81 media, 6 stimulus refs), at main
 * 9bc2d6b9 (each text sent once): server time over 5 runs 5,165.979 / 5,036.896 / 6,454.003 /
 * 9,444.43 / 11,849.779 ms, the worst 11,849.779; 2 x 11,849.779 = 23,699.558; the call sends
 * 307,738,350 bytes at 12,500 bytes/ms = 24,619.068 ms; 48,318.626, rounded up. The sla is the
 * given and a batch is derived from it (QTI-service's rule): it holds for every real batch of the
 * census, since no census batch of 100 sends more than 307,738,350 bytes, until the admission's
 * callBytes cap (T-ADMIT's pack) bounds each call by it.
 *
 * @limitKind provisional
 * @owner Timeback's loader_app (`#qti-history/logins.schema.ts`)
 * @unit milliseconds
 * @scope one call (transaction) of the login, on any installation of it
 * @guards a call whose client vanished holding its locks and session; a call past it is killed (25P03, 25P04)
 * @measure the worst serverMax of any call of the login, and its batch's bytes
 * @evidence ~/.cache/qti-pie/sla-measure/local-9bc2d6b9.json, scenario loadItemPublished, runs[].span.transactionMs and runs[].inputBytes (packages/qti-history/src/sla/measure.ts)
 * @observed 2026-12-11 (SLA-MEASURE's run on main 9bc2d6b9), host load 466-511 on 64 cores
 * @environment metis-box under load (shared, 64 cores), PostgreSQL 19 local; PlanetScale PS-1280 is expected faster
 * @revalidate the PS-1280 run on Saturday 2026-12-13, then PIN6
 * @origin the coordinator's rule (2026-12-11): twice the measured worst, Bjorn's 2x compute headroom, plus the batch's bytes at 100 Mbit/s for a login the load uses
 * @recorded 2026-12-11
 */
export const timebackLoaderSla = 48319;

/**
 * What one key of `versionDigestsOf` (`#qti-history/writes.schema.ts`) costs, at most, as measured:
 * 5,000 keys in 52.4 to 72.5 ms, client wall, four runs, at grizzle 47f03b72 on metis-box with a
 * one-minute load average of 226 (lane TIMEBACK-STRUCT, 2026-12-11); the worst run's.
 *
 * @limitKind observed
 * @unit microseconds of a call's client wall a key
 * @scope one versionDigestsOf call
 */
const versionDigestMicrosPerKey = 14.5;

/**
 * The most keys one `versionDigestsOf` (`#qti-history/writes.schema.ts`) call asks, by the loader's
 * own rule for its `sla` (twice the measured worst): its sla over twice the measured cost a key, so
 * a call within it ends within the login's sla.
 *
 * @limitKind derived
 * @derivation `timebackLoaderSla * 1000 / (2 * versionDigestMicrosPerKey)`, 1,666,172 keys
 *   at an sla of 48,319 ms
 */
export const versionDigestsMax = Math.floor(
  (timebackLoaderSla * 1000) / (2 * versionDigestMicrosPerKey),
);

/**
 * The bytes a millisecond of the server's time ingests in one call of `loader_app`, the
 * rate a load's batch is bounded by (pantry's `BatchPastBound`, `slaBytes`): the call's input bytes
 * over its server time, at the worst run, so the bound holds at the slowest rate measured.
 * Arithmetic: loadItemPublished of 100 documents of 3,076,598 bytes, 307,738,350 input bytes over
 * the worst server time 11,849.779 ms = 25,970.1 bytes/ms, rounded down; with
 * {@link wireBytesPerMs} it gives back the sla's batch, 48,319 / (2 / 25,970 + 1 / 12,500) =
 * 307.7 MB.
 *
 * @limitKind measured
 * @owner Timeback's loader_app (`#qti-history/logins.schema.ts`)
 * @unit bytes per millisecond of server time
 * @scope one call (transaction) of the login
 * @measure runs[].inputBytes over runs[].span.transactionMs, the worst run
 * @evidence ~/.cache/qti-pie/sla-measure/local-9bc2d6b9.json, scenario loadItemPublished (packages/qti-history/src/sla/measure.ts)
 * @observed 2026-12-11 (SLA-MEASURE's run on main 9bc2d6b9), host load 466-511 on 64 cores
 * @environment metis-box under load (shared, 64 cores), PostgreSQL 19 local; PlanetScale PS-1280 is expected faster
 * @revalidate the PS-1280 run on Saturday 2026-12-13, with the sla it derives
 * @recorded 2026-12-11
 */
export const timebackLoaderRate = 25970;

/**
 * The bytes a millisecond of the wire between the loader and the database carries, 100 Mbit/s: the
 * network floor every load login's sla assumes (their rule's "batch's bytes at 100 Mbit/s").
 *
 * @limitKind provisional
 * @owner the load logins' slas (`#qti-history/logins.schema.ts`)
 * @unit bytes per millisecond
 * @scope the network between the loader's host and the database
 * @origin a declared link speed, not a measurement: the provisional slas assume 100 Mbit/s until the PS-1280 measurement, under Bjorn's hold
 * @revalidate replace it with the PS-1280 measurement on Saturday 2026-12-13
 * @recorded 2026-12-11
 */
export const wireBytesPerMs = 12500;

/**
 * The installation's stored content, every base relation of the three levels that store one: the
 * QTI documents (`QtiStored`), the rubric versions (`Rubrics`) and Timeback's history
 * (`TimebackStored`). Every relation of them is content; none holds a learner's value.
 */
const storedContent = [QtiStored.layer, Rubrics.layer, TimebackStored.layer] as const;

/**
 * Every GET whose cost its input bounds, by key or by page. Its reads reach Timeback's history and
 * the rubric versions nearly whole (all but `ContentRawXml`, `FeedbackQuestionWithdrawn`,
 * `PutAttempt`, `RepairedRevision`, `ResponseShape`, `RevisionFloor`, `TestStructure`, `TestTools`
 * and `RubricUse`), so it opens those two levels; of the QTI documents it reads `Content` alone
 * (`gradingReadAt`), its one policy. Its privileges are what its reads touch, every row.
 */
export const reader = gSchema.principal(
  "reader",
  qti,
  [],
  [...readerReads, ...readerBoundReads],
  [],
  [],
  [],
  [gSchema.policy(Content, gSchema.allTuples)],
  [],
  [Rubrics.layer, TimebackStored.layer],
);
/**
 * Every list read whose cost the store's data bounds, under upstream's 110 s. Its reads reach
 * fifteen relations of Timeback's history, the lists' keys, changes, owners, versions and the
 * fields they filter and sort by: a policy over each, every row.
 */
export const scan = gSchema.principal(
  "scan",
  qti,
  [],
  [...scanReads, ...scanBoundReads],
  [],
  [],
  [],
  [
    gSchema.policy(DocumentChange, gSchema.allTuples),
    gSchema.policy(DocumentKey, gSchema.allTuples),
    gSchema.policy(DocumentOwner, gSchema.allTuples),
    gSchema.policy(MetadataFacet, gSchema.allTuples),
    gSchema.policy(MetadataString, gSchema.allTuples),
    gSchema.policy(RawXmlBytes, gSchema.allTuples),
    gSchema.policy(ReferenceTarget, gSchema.allTuples),
    gSchema.policy(SourceBytes, gSchema.allTuples),
    gSchema.policy(VersionDocument, gSchema.allTuples),
    gSchema.policy(VersionItemCount, gSchema.allTuples),
    gSchema.policy(VersionItemType, gSchema.allTuples),
    gSchema.policy(VersionListing, gSchema.allTuples),
    gSchema.policy(VersionPrompt, gSchema.allTuples),
    gSchema.policy(VersionRawXml, gSchema.allTuples),
    gSchema.policy(VersionTestMode, gSchema.allTuples),
  ],
  [],
  [],
);
/**
 * Every write of one key. Its publishes and feedback writes insert into, and their laws probe,
 * every base relation of the stored content, so it opens the three levels that store it.
 */
export const writer = gSchema.principal(
  "writer",
  qti,
  [],
  [...writerReads],
  [...writerUpdates],
  [],
  [],
  [],
  [],
  storedContent,
);
/**
 * The bulk metadata call alone: one atomic call of up to 850,000 keys. Its one program,
 * `itemsMetadataWrite`, inserts a change, its revision, its metadata and their strings, reading the
 * key's revision floor; its laws probe the key, its owner, its versions, its repaired revisions,
 * its tools and the current change's version JSON and listing. A policy over each, every row.
 */
export const metadata = gSchema.principal(
  "metadata",
  qti,
  [],
  [...metadataReads],
  [...metadataUpdates],
  [],
  [],
  [
    gSchema.policy(ChangeRevision, gSchema.allTuples),
    gSchema.policy(DocumentChange, gSchema.allTuples),
    gSchema.policy(DocumentKey, gSchema.allTuples),
    gSchema.policy(DocumentMetadata, gSchema.allTuples),
    gSchema.policy(DocumentOwner, gSchema.allTuples),
    gSchema.policy(DocumentVersion, gSchema.allTuples),
    gSchema.policy(MetadataString, gSchema.allTuples),
    gSchema.policy(RepairedRevision, gSchema.allTuples),
    gSchema.policy(RevisionFloor, gSchema.allTuples),
    gSchema.policy(TestTools, gSchema.allTuples),
    gSchema.policy(VersionDocument, gSchema.allTuples),
    gSchema.policy(VersionJson, gSchema.allTuples),
    gSchema.policy(VersionListing, gSchema.allTuples),
  ],
  [],
  [],
);
/**
 * The bulk load until the freeze. Its loads insert into every base relation of the stored content
 * but `PutAttempt`, so it opens the three levels that store it.
 */
export const loader = gSchema.principal(
  "loader",
  qti,
  [],
  [...loaderReads],
  [...loaderUpdates],
  [],
  [],
  [],
  [],
  storedContent,
);

/**
 * The reader's login, at {@link timebackConnections}' `reader` and {@link timebackReaderSla}.
 */
export const reader_app = gSchema.loginRole(
  "reader_app",
  qti,
  [reader],
  timebackConnections.reader,
  timebackReaderSla,
);

/**
 * The scan login, at {@link timebackConnections}' `scan` and {@link timebackScanSla}.
 */
export const scan_app = gSchema.loginRole(
  "scan_app",
  qti,
  [scan],
  timebackConnections.scan,
  timebackScanSla,
);

/**
 * The writer's login, at {@link timebackConnections}' `writer` and {@link timebackWriterSla}.
 */
export const writer_app = gSchema.loginRole(
  "writer_app",
  qti,
  [writer],
  timebackConnections.writer,
  timebackWriterSla,
);

/**
 * The bulk metadata call's login, at {@link timebackConnections}' `metadata` and
 * {@link timebackMetadataSla}.
 */
export const metadata_app = gSchema.loginRole(
  "metadata_app",
  qti,
  [metadata],
  timebackConnections.metadata,
  timebackMetadataSla,
);

/**
 * The loader's login, at {@link timebackConnections}' `loader` and {@link timebackLoaderSla}: dropped
 * from the installation once the freeze's last delta is loaded, so no loaded change follows the
 * store's.
 */
export const loader_app = gSchema.loginRole(
  "loader_app",
  qti,
  [loader],
  timebackConnections.loader,
  timebackLoaderSla,
);
