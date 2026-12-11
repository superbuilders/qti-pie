/**
 * The SLA harness of Timeback's three logins: it drives each login's longest call the contract
 * allows against an installed and migrated Timeback (pantry's `QTI_PIE_PG_*` settings name it,
 * the machine's server or a managed one alike), several times, and writes what each run took,
 * so each login's `sla`, the longest one call of it may take, is set from a measurement:
 *
 * - **reader** (`timeback_reader_app`): `testItemsOf` of a test of the most item refs a write may
 *   hold ({@link testItemRefsMax}), each item live; and `replyAt` of the largest item a write may
 *   publish ({@link documentBytesMax}) and of that test.
 * - **writer** (`timeback_writer_app`): `itemsMetadataWrite` of {@link itemsMetadataMax} live items
 *   in one call; and the largest publishes, `createItemPublished` of the largest item and
 *   `createTestPublished` of the test of the most item refs.
 * - **loader** (`timeback_loader_app`): `loadItemPublished` of one batch of the largest items
 *   TimeBack stores, at the batch size the bulk load's caller sends: the loader writes TimeBack's
 *   history, so its worst batch is the census's, not the contract's.
 *
 * With `contention` among `TIMEBACK_SLA_CALLS`, the metadata call runs again as many times with
 * probes beside it: a reader looping on `replyOf` of one of its keys, a writer looping on
 * publishes of new items (another key of the same kind), and one metadata write of one of its keys
 * sent once the bulk call is halfway through, each timed against a baseline of the same calls
 * before any bulk call: the wait a bulk call imposes on the calls of its keys and of their kind
 * (grizzle's F-BORROW takes the kind's lock past its K).
 *
 * Each run reports its wall time, the client's whole call, and its server time, the call's
 * transaction from its first statement to its COMMIT as the server's own clock stamped them
 * (`#timeback/sla/observer.ts`), with the WAL its backend wrote; each write is also measured once
 * by grizzle's `measure` (rolled back), every table's inserted rows, index descents and blocks,
 * and each read by `explainAnalyze`, the counts a first-principles bound is computed from. The
 * many small items the fills write (a test's refs, a metadata call's keys) are re-keyed from one
 * admitted item of `TIMEBACK_SLA_REF_ITEM_BYTES` (`rekeyed` of `#timeback/sla/documents.ts`),
 * checked against an admission of the same key before any fill.
 *
 * It writes no row it does not add under keys of its own run (`sla<hex>-…`), so it runs again on
 * the same installation, and its numbers go to the JSON file `TIMEBACK_SLA_OUT` names.
 *
 * Run from `packages/timeback`, with pantry's `QTI_PIE_PG_*` settings and the owner's
 * `QTI_PIE_PG_MIGRATION_PASSWORD` exported: `node --disable-proto=delete
 * --max-old-space-size=<MiB> src/sla/measure.ts`, with `TIMEBACK_SLA_OUT` (the JSON file),
 * `TIMEBACK_SLA_RUNS` (timed runs a call), `TIMEBACK_SLA_LOAD_BATCH` (documents a loader call),
 * `TIMEBACK_SLA_LOAD_ITEM_BYTES` (the largest stored item), `TIMEBACK_SLA_REF_ITEM_BYTES` (a fill
 * item's size), `TIMEBACK_SLA_ITEM_MEDIA` and `TIMEBACK_SLA_ITEM_STIMULUS_REFS` (the largest
 * item's media and stimulus refs) and `TIMEBACK_SLA_METADATA_STRINGS` (the strings an item's
 * metadata holds); and, to drive a smaller case, `TIMEBACK_SLA_ITEM_BYTES`,
 * `TIMEBACK_SLA_TEST_ITEM_REFS`, `TIMEBACK_SLA_METADATA_KEYS` and `TIMEBACK_SLA_CALLS`.
 *
 * @module
 */
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import { availableParallelism, cpus, hostname, loadavg, totalmem } from "node:os";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeRuntime from "@effect/platform-node/NodeRuntime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import {
  clusterDatabase,
  migrationConnection,
  primedConnection,
} from "@qti-pie/pantry/db/connection.ts";
import {
  Array as Arr,
  Cause,
  Config,
  Console,
  Duration,
  Effect,
  Fiber,
  Layer,
  Redacted,
  Ref,
} from "effect";
import { Client } from "pg";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import writerLogin from "#migrations/qti/served/timeback_writer_app.ts";
import { timebackConnections } from "#timeback/installations.ts";
import { itemsMetadataMax } from "#timeback/logins.ts";
import { packageNameOf, packageNumberOf } from "#timeback/package-name.ts";
import type { DocumentShape, Published } from "#timeback/sla/documents.ts";
import { factsText, loadedChangeOf, publishedOf, rekeyed } from "#timeback/sla/documents.ts";
import type { ServerSpan } from "#timeback/sla/observer.ts";
import { observed } from "#timeback/sla/observer.ts";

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
const testItemRefsMax = 69_000 - 2;

/**
 * The largest document TimeBack's parser admits: an item's text, the writer's largest publish and
 * the reader's largest reply. Its census of stored items holds at most 3,076,598 bytes once
 * inlined `data:` media are lifted into package files, but the contract admits this.
 *
 * @limitKind published
 * @owner TimeBack's API (beyond-qti-2 `src/qti/xml/parse.ts`)
 * @unit UTF-8 bytes of a document's XML
 * @scope one document a write sends
 * @constraint hard quota
 * @source beyond-qti-2 9d08345 `src/qti/xml/parse.ts` line 29
 * @quote const MAX_BYTES = 10 * 1024 * 1024;
 * @verified 2026-12-11
 */
const documentBytesMax = 10 * 1024 * 1024;

/**
 * Read the harness's settings: where it writes, how many runs a call, which calls it drives, the
 * bulk load's batch and the census's shapes its caller states, and the contract's worst cases,
 * which a smaller run may state smaller.
 */
const settings = Config.all({
  calls: Config.String("TIMEBACK_SLA_CALLS").pipe(
    Config.withDefault("loadBatch,publishItem,replyAt,publishTest,testItems,metadata"),
  ),
  itemBytes: Config.Int("TIMEBACK_SLA_ITEM_BYTES").pipe(Config.withDefault(documentBytesMax)),
  itemMedia: Config.Int("TIMEBACK_SLA_ITEM_MEDIA"),
  itemStimulusRefs: Config.Int("TIMEBACK_SLA_ITEM_STIMULUS_REFS"),
  loadBatch: Config.Int("TIMEBACK_SLA_LOAD_BATCH"),
  loadItemBytes: Config.Int("TIMEBACK_SLA_LOAD_ITEM_BYTES"),
  metadataKeys: Config.Int("TIMEBACK_SLA_METADATA_KEYS").pipe(Config.withDefault(itemsMetadataMax)),
  metadataStrings: Config.Int("TIMEBACK_SLA_METADATA_STRINGS"),
  out: Config.String("TIMEBACK_SLA_OUT"),
  refItemBytes: Config.Int("TIMEBACK_SLA_REF_ITEM_BYTES"),
  runs: Config.Int("TIMEBACK_SLA_RUNS"),
  testItemRefs: Config.Int("TIMEBACK_SLA_TEST_ITEM_REFS").pipe(Config.withDefault(testItemRefsMax)),
});

/**
 * One run of a call: the client's wall time of the whole call, and what the server saw.
 */
interface Run {
  /**
   * The harness host's one-minute load average when the run ended: on a shared host, a load past
   * its CPUs slows the client's side of a call, and the server's where it shares the host.
   */
  readonly hostLoad: number;
  readonly span: ServerSpan;
  readonly wallMs: number;
}

/**
 * What the harness reports of one call it drove.
 */
interface Scenario {
  readonly call: string;
  readonly login: string;
  readonly shape: Readonly<Record<string, unknown>>;
  readonly runs: readonly Run[];
  readonly summary: Readonly<Record<string, number | undefined>>;
  readonly counts?: unknown;
}

/**
 * The value at quantile `q` of ascending `sorted`.
 *
 * @param sorted - The values, ascending.
 * @param q - The quantile, from 0 to 1.
 * @returns The value, or `undefined` for none.
 */
const at = (sorted: readonly number[], q: number) =>
  sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];

/**
 * Summarize a call's runs: the least, median and greatest of the wall and server times.
 *
 * @param runs - The runs.
 * @returns The summary.
 */
const summaryOf = (runs: readonly Run[]) => {
  const wall = runs.map((run) => run.wallMs).toSorted((a, b) => a - b);
  const server = runs
    .flatMap((run) => (run.span.transactionMs === undefined ? [] : [run.span.transactionMs]))
    .toSorted((a, b) => a - b);

  return {
    serverMax: server.at(-1),
    serverMedian: at(server, 0.5),
    serverMin: server[0],
    serverSeen: server.length,
    wallMax: wall.at(-1),
    wallMedian: at(wall, 0.5),
    wallMin: wall[0],
  };
};

/**
 * Sum what a measured call did to each table: rows inserted, updated and deleted, index descents,
 * sequential scans, and blocks hit and read, with each table's own line.
 *
 * @param measure - The call's measure.
 * @returns The totals and the tables.
 */
const countsOf = (measure: gRuntime.CallMeasure) => {
  const tables = measure.tables.map((table) => ({
    blocksHit: table.blocks.hit + table.indexes.reduce((sum, index) => sum + index.blocks.hit, 0),
    blocksRead:
      table.blocks.read + table.indexes.reduce((sum, index) => sum + index.blocks.read, 0),
    deleted: table.deleted,
    descents: table.indexes.reduce((sum, index) => sum + index.searches, 0),
    inserted: table.inserted,
    scans: table.scans,
    table: `${table.schema}.${table.table}`,
    updated: table.updated,
  }));
  const total = (
    field: "blocksHit" | "blocksRead" | "deleted" | "descents" | "inserted" | "scans" | "updated",
  ) => tables.reduce((sum, table) => sum + table[field], 0);

  return {
    blocksHit: total("blocksHit"),
    blocksRead: total("blocksRead"),
    deleted: total("deleted"),
    descents: total("descents"),
    inserted: total("inserted"),
    scans: total("scans"),
    tables: tables.filter(
      (table) => table.inserted + table.descents + table.scans + table.updated + table.deleted > 0,
    ),
    updated: total("updated"),
  };
};

/**
 * The Timeback facts a published write states beside pantry's, as each loaded or live publish
 * names them.
 *
 * @param documents - The documents.
 * @returns Their Timeback rows, relation by relation.
 */
const timebackFactsOf = (documents: readonly Published[]) => ({
  BodyContent: documents.flatMap((one) => one.timeback.BodyContent),
  BodySlot: documents.flatMap((one) => one.timeback.BodySlot),
  ChoiceRename: documents.flatMap((one) => one.timeback.ChoiceRename),
  ContentJson: documents.flatMap((one) => one.timeback.ContentJson),
  DocumentMetadata: documents.flatMap((one) => one.timeback.DocumentMetadata),
  DocumentOwner: documents.flatMap((one) => one.timeback.DocumentOwner),
  DocumentVersion: documents.flatMap((one) => one.timeback.DocumentVersion),
  JsonSlot: documents.flatMap((one) => one.timeback.JsonSlot),
  JsonSlotMedia: documents.flatMap((one) => one.timeback.JsonSlotMedia),
  JsonSlotReference: documents.flatMap((one) => one.timeback.JsonSlotReference),
  MetadataString: documents.flatMap((one) => one.timeback.MetadataString),
  PackageBundle: documents.flatMap((one) => one.timeback.PackageBundle),
  ReferenceTarget: documents.flatMap((one) => one.timeback.ReferenceTarget),
  SourceBytes: documents.flatMap((one) => one.timeback.SourceBytes),
  TestTool: documents.flatMap((one) => one.timeback.TestTool),
  TestTools: documents.flatMap((one) => one.timeback.TestTools),
  VersionDocument: documents.flatMap((one) => one.timeback.VersionDocument),
  VersionRepair: documents.flatMap((one) => one.timeback.VersionRepair),
  XmlSlot: documents.flatMap((one) => one.timeback.XmlSlot),
  XmlSlotMedia: documents.flatMap((one) => one.timeback.XmlSlotMedia),
  XmlSlotReference: documents.flatMap((one) => one.timeback.XmlSlotReference),
});

/**
 * Pantry's facts of an item write (`insertItemWrite`), every relation it names.
 *
 * @param documents - The documents.
 * @returns Their rows.
 */
const itemQtiOf = (documents: readonly Published[]) => ({
  Choice: documents.flatMap((one) => one.qti.Choice),
  Content: documents.flatMap((one) => one.qti.Content),
  CustomOperatorCall: documents.flatMap((one) => one.qti.CustomOperatorCall),
  CustomOperatorDefinition: documents.flatMap((one) => one.qti.CustomOperatorDefinition),
  CustomOperatorOperand: documents.flatMap((one) => one.qti.CustomOperatorOperand),
  DeclarationName: documents.flatMap((one) => one.qti.DeclarationName),
  DigitalMaterial: documents.flatMap((one) => one.qti.DigitalMaterial),
  Document: documents.flatMap((one) => one.qti.Document),
  DocumentReference: documents.flatMap((one) => one.qti.DocumentReference),
  Interaction: documents.flatMap((one) => one.qti.Interaction),
  InteractionExpectedLength: documents.flatMap((one) => one.qti.InteractionExpectedLength),
  InteractionExpectedLines: documents.flatMap((one) => one.qti.InteractionExpectedLines),
  ItemMode: documents.flatMap((one) => one.qti.ItemMode),
  Media: documents.flatMap((one) => one.qti.Media),
  MediaReference: documents.flatMap((one) => one.qti.MediaReference),
  NormalMaximum: documents.flatMap((one) => one.qti.NormalMaximum),
  OperandLiteral: documents.flatMap((one) => one.qti.OperandLiteral),
  OperandVariable: documents.flatMap((one) => one.qti.OperandVariable),
  OutcomeExternalScored: documents.flatMap((one) => one.qti.OutcomeExternalScored),
  OutcomeHiddenFromCandidate: documents.flatMap((one) => one.qti.OutcomeHiddenFromCandidate),
  Package: documents.flatMap((one) => one.qti.Package),
  RubricBlockView: documents.flatMap((one) => one.qti.RubricBlockView),
  Scope: documents.flatMap((one) => one.qti.Scope),
  ScorerRubric: documents.flatMap((one) => one.qti.ScorerRubric),
  TypedDeclarationName: documents.flatMap((one) => one.qti.TypedDeclarationName),
  UncountingEndAttempt: documents.flatMap((one) => one.qti.UncountingEndAttempt),
});

/**
 * Pantry's facts of a test write (`insertTestWrite`), every relation it names.
 *
 * @param document - The test.
 * @returns Its rows.
 */
const testQtiOf = ({ qti }: Published) => ({
  AdaptivePoolItem: qti.AdaptivePoolItem,
  AdaptiveRef: qti.AdaptiveRef,
  AdaptiveRefTarget: qti.AdaptiveRefTarget,
  AdaptiveSection: qti.AdaptiveSection,
  Content: qti.Content,
  CustomOperatorCall: qti.CustomOperatorCall,
  CustomOperatorDefinition: qti.CustomOperatorDefinition,
  CustomOperatorOperand: qti.CustomOperatorOperand,
  DeclarationName: qti.DeclarationName,
  DigitalMaterial: qti.DigitalMaterial,
  Document: qti.Document,
  DocumentReference: qti.DocumentReference,
  ForeignPrefixedRead: qti.ForeignPrefixedRead,
  ItemRefSection: qti.ItemRefSection,
  ItemRefTrait: qti.ItemRefTrait,
  LateSubmission: qti.LateSubmission,
  MaxAttempts: qti.MaxAttempts,
  MaxTime: qti.MaxTime,
  Media: qti.Media,
  MediaReference: qti.MediaReference,
  MinTime: qti.MinTime,
  NormalMaximum: qti.NormalMaximum,
  OperandLiteral: qti.OperandLiteral,
  OperandVariable: qti.OperandVariable,
  OutcomeExternalScored: qti.OutcomeExternalScored,
  OutcomeHiddenFromCandidate: qti.OutcomeHiddenFromCandidate,
  Package: qti.Package,
  PackagedReference: qti.PackagedReference,
  RubricBlockView: qti.RubricBlockView,
  Scope: qti.Scope,
  ScorerRubric: qti.ScorerRubric,
  Section: qti.Section,
  SectionShuffle: qti.SectionShuffle,
  SessionControl: qti.SessionControl,
  Subsection: qti.Subsection,
  TestIdentifier: qti.TestIdentifier,
  TestMember: qti.TestMember,
  TestPart: qti.TestPart,
  TestPartTitle: qti.TestPartTitle,
  TestRoot: qti.TestRoot,
  TypedDeclarationName: qti.TypedDeclarationName,
  UndeliverableTest: qti.UndeliverableTest,
  UnlimitedAttempts: qti.UnlimitedAttempts,
});

/**
 * The input of one `loadItemPublished` call: the items' packages, their versions, and the change 0
 * and key of each as TimeBack recorded it, at the call's instant.
 *
 * @param items - The items.
 * @returns The call's input.
 */
const loadInputOf = (items: readonly Published[]) => {
  const micros = BigInt(Date.now()) * 1000n;
  const loaded = items.map((item) => loadedChangeOf(item, micros));

  return {
    facts: {
      insert: {
        ...itemQtiOf(items),
        ...timebackFactsOf(items),
        DocumentChange: loaded.map(({ change }) => change),
        DocumentKey: loaded.map(({ key }) => key),
      },
    },
    params: {},
  } as const;
};

/**
 * The parameters of a create that publishes a document: its key and version 0, of no owner,
 * metadata or tools.
 *
 * @param document - The document.
 * @returns The parameters.
 */
const createParamsOf = (document: Published) => ({
  hasMetadata: false,
  hasOwner: false,
  hasTools: false,
  identifier: document.identifier,
  kind: document.kind,
  name: document.identifier,
  version: 0n,
});

/**
 * Read a git checkout's commit.
 *
 * @param dir - The checkout.
 * @returns Its HEAD's commit, or `unknown` where it is no checkout.
 */
const commitOf = (dir: string) =>
  Effect.try(() =>
    execFileSync("git", ["-C", dir, "rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
  ).pipe(Effect.orElseSucceed(() => "unknown"));

/**
 * How many calls of each probe the contention runs time before any bulk call, the probes'
 * baseline: a test's own sample size.
 */
const contentionBaseline = 20;

/**
 * How many fresh items the contention runs' other-key writer may publish in all, more than it
 * publishes while every bulk call runs.
 */
const contentionWrites = 20_000;

/**
 * One probe call: its wall time and whether it failed.
 */
interface Probe {
  readonly failed: boolean;
  readonly ms: number;
}

/**
 * Time a call `count` times, one after another.
 *
 * @param count - How many calls.
 * @param call - The call.
 * @returns Each call's wall time, in milliseconds, and whether it failed.
 */
const timesOf = <A, E, R>(count: number, call: Effect.Effect<A, E, R>) =>
  Effect.forEach(
    Array.from({ length: count }, (_, k) => k),
    () =>
      Effect.map(Effect.timed(Effect.exit(call)), ([elapsed, exit]): Probe => ({
        failed: exit._tag === "Failure",
        ms: Duration.toMillis(elapsed),
      })),
  );

/**
 * Time a call again and again until `done` holds: the last call, which may have waited on the
 * whole of what set it, is timed too.
 *
 * @param done - Set once the calls should stop.
 * @param call - The call.
 * @returns Each call's wall time, in milliseconds, and whether it failed.
 */
const loopUntil = <A, E, R>(done: Ref.Ref<boolean>, call: Effect.Effect<A, E, R>) =>
  Effect.gen(function* probeLoop() {
    const times: Probe[] = [];
    while (!(yield* Ref.get(done))) {
      const [elapsed, exit] = yield* Effect.timed(Effect.exit(call));
      times.push({ failed: exit._tag === "Failure", ms: Duration.toMillis(elapsed) });
    }

    return times;
  });

/**
 * The count of some probe calls, the failed among them, and the median and greatest time of the
 * rest.
 *
 * @param times - The calls.
 * @returns Their statistics.
 */
const statsOf = (times: readonly Probe[]) => {
  const sorted = times
    .filter((one) => !one.failed)
    .map((one) => one.ms)
    .toSorted((a, b) => a - b);

  return {
    calls: times.length,
    failed: times.length - sorted.length,
    max: sorted.at(-1),
    median: at(sorted, 0.5),
  };
};

/**
 * Drive every call the settings name and write their runs.
 */
const measureSlas = Effect.gen(function* measureSlas() {
  const config = yield* settings;
  const database = yield* clusterDatabase;
  const run = `sla${randomBytes(4).toString("hex")}`;
  const migration = yield* migrationConnection;
  const ownerPassword = yield* migration.transport.credential.password(migration.role);
  const observer = new Client({
    database,
    host: migration.transport.host,
    password: Redacted.value(ownerPassword),
    port: migration.transport.port,
    ssl: { ca: Arr.ensure(migration.transport.ca), servername: migration.transport.servername },
    user: migration.role,
  });
  yield* Effect.acquireRelease(
    Effect.promise(() => observer.connect()),
    () => Effect.promise(() => observer.end()),
  );
  const server = yield* Effect.promise(() =>
    observer.query<{ name: string; setting: string }>(
      `SELECT name, setting FROM pg_catalog.pg_settings WHERE name IN ('server_version', 'max_locks_per_transaction',
        'max_connections', 'shared_buffers', 'work_mem', 'fsync', 'synchronous_commit', 'full_page_writes',
        'wal_level', 'max_wal_size', 'jit', 'effective_io_concurrency', 'synchronous_standby_names') ORDER BY 1`,
    ),
  );
  const roles = {
    loader: gRuntime.roleNameOf(loaderLogin, { kind: "prefixed", prefix: database }),
    reader: gRuntime.roleNameOf(readerLogin, { kind: "prefixed", prefix: database }),
    writer: gRuntime.roleNameOf(writerLogin, { kind: "prefixed", prefix: database }),
  };
  const width = Math.min(availableParallelism(), timebackConnections.loader);
  const loaderConnection = yield* primedConnection(loaderLogin);
  const writerConnection = yield* primedConnection(writerLogin);
  const readerConnection = yield* primedConnection(readerLogin);
  const loaderLayer = gRuntime.DbLayer.make({
    ...loaderConnection,
    login: loaderLogin,
    pool: { kind: "kept", max: 1 },
  });
  const fillLayer = gRuntime.DbLayer.make({
    ...loaderConnection,
    login: loaderLogin,
    pool: { kind: "kept", max: width },
  });
  const writerLayer = gRuntime.DbLayer.make({
    ...writerConnection,
    login: writerLogin,
    pool: { kind: "kept", max: 1 },
  });
  const probeWriterLayer = gRuntime.DbLayer.make({
    ...writerConnection,
    login: writerLogin,
    pool: { kind: "kept", max: 2 },
  });
  const readerLayer = gRuntime.DbLayer.make({
    ...readerConnection,
    login: readerLogin,
    pool: { kind: "kept", max: 1 },
  });
  const scenarios: Scenario[] = [];
  const calls = new Set(config.calls.split(","));
  const commits = {
    grizzle: yield* commitOf(`${import.meta.dirname}/../../../../vendor/grizzle`),
    qtiPie: yield* commitOf(`${import.meta.dirname}/../../../..`),
  };
  const report = () =>
    writeFileSync(
      config.out,
      `${JSON.stringify(
        {
          commits,
          host: {
            cpus: cpus().length,
            hostname: hostname(),
            loaderWidth: width,
            memoryBytes: totalmem(),
            node: process.version,
          },
          run,
          scenarios,
          server: Object.fromEntries(server.rows.map((row) => [row.name, row.setting])),
          settings: { ...config },
        },
        (_, value: unknown) => (typeof value === "bigint" ? value.toString() : value),
        1,
      )}\n`,
    );
  const record = (scenario: Scenario) =>
    Effect.andThen(
      Effect.sync(() => {
        scenarios.push(scenario);
        report();
      }),
      Console.log(JSON.stringify({ call: scenario.call, summary: scenario.summary })),
    );

  /**
   * Run a call `config.runs` times through a login of one session, each run timed by the client
   * and by the server.
   */
  const timedRuns = <E, R>(
    role: string,
    call: (k: number) => Effect.Effect<unknown, E, R>,
    wal: boolean,
  ) =>
    Effect.forEach(
      Array.from({ length: config.runs }, (_, k) => k),
      (k) =>
        Effect.map(observed(observer, role, call(k), wal), (seen): Run => ({
          ...seen,
          hostLoad: loadavg()[0] ?? 0,
        })),
    );

  /**
   * Fail unless a metadata call was accepted.
   */
  const acceptedMetadata = <E, R>(call: Effect.Effect<{ readonly _tag: string }, E, R>) =>
    Effect.flatMap(call, (outcome) =>
      outcome._tag === "accepted"
        ? Effect.void
        : Effect.die(new Error(`itemsMetadataWrite answered ${outcome._tag}`)),
    );
  /**
   * The server's clock, in microseconds since the epoch.
   */
  const serverNow = Effect.map(
    Effect.promise(() =>
      observer.query<{ now: number }>(
        "SELECT (EXTRACT(EPOCH FROM pg_catalog.clock_timestamp()) * 1000000)::float8 AS now",
      ),
    ),
    (result) => result.rows[0]?.now ?? 0,
  );
  /**
   * The backend of a login whose transaction began after `after`, once one has: its pid and its
   * transaction's start, in microseconds.
   */
  const openTransactionOf = (role: string, after: number) =>
    Effect.repeat(
      Effect.map(
        Effect.promise(() =>
          observer.query<{ pid: number; xactStart: number }>(
            `SELECT pid, (EXTRACT(EPOCH FROM xact_start) * 1000000)::float8 AS "xactStart"
              FROM pg_catalog.pg_stat_activity
              WHERE usename = $1 AND datname = pg_catalog.current_database() AND xact_start IS NOT NULL
                AND EXTRACT(EPOCH FROM xact_start) * 1000000 >= $2 ORDER BY xact_start LIMIT 1`,
            [role, after],
          ),
        ),
        (result) => result.rows[0],
      ),
      { until: (row) => row !== undefined },
    );
  /**
   * A backend's last state change, in microseconds: for an idle one, the end of its last COMMIT.
   */
  const stateChangeOf = (pid: number) =>
    Effect.map(
      Effect.promise(() =>
        observer.query<{ at: number }>(
          `SELECT (EXTRACT(EPOCH FROM state_change) * 1000000)::float8 AS at
            FROM pg_catalog.pg_stat_activity WHERE pid = $1`,
          [pid],
        ),
      ),
      (result) => result.rows[0]?.at ?? 0,
    );

  const item: DocumentShape = {
    bytes: config.itemBytes,
    kind: "item",
    media: config.itemMedia,
    stimulusRefs: config.itemStimulusRefs,
  };
  const loadItem: DocumentShape = { ...item, bytes: config.loadItemBytes };
  const small: DocumentShape = {
    bytes: config.refItemBytes,
    kind: "item",
    media: 0,
    stimulusRefs: 0,
  };
  const [last] = yield* Effect.provide(
    Effect.flatMap(gRuntime.Db.open(loaderLogin.roles.loader, {}), (db) =>
      db.workload.lastPackage.once(),
    ),
    loaderLayer,
    { local: true },
  );
  let nextPackage = last === undefined ? 0 : packageNumberOf(last.package) + 1;
  const nextNames = (count: number) =>
    Effect.sync(() => {
      const taken = Array.from({ length: count }, (_, k) => packageNameOf(nextPackage + k));
      nextPackage += count;

      return taken;
    });
  const [templateName, checkName] = yield* nextNames(2);
  const template = yield* publishedOf(`${run}-template`, templateName ?? "", small);
  const admittedCheck = yield* publishedOf(`${run}-check`, checkName ?? "", small);
  if (factsText(rekeyed(template, `${run}-check`, checkName ?? "")) !== factsText(admittedCheck)) {
    return yield* Effect.die(
      new Error("a re-keyed small item's facts differ from its admission's: fix rekeyed"),
    );
  }
  const documentsOf = (prefix: string, shape: DocumentShape, count: number) =>
    Effect.flatMap(nextNames(count), (pkgs) =>
      shape === small
        ? Effect.succeed(
            pkgs.map((pkg, k) => rekeyed(template, `${run}-${prefix}-${String(k)}`, pkg)),
          )
        : Effect.forEach(pkgs, (pkg, k) =>
            publishedOf(`${run}-${prefix}-${String(k)}`, pkg, shape),
          ),
    );
  const loadAll = (documents: readonly Published[]) =>
    Effect.provide(
      Effect.gen(function* fill() {
        const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
        yield* Effect.forEach(
          Arr.chunksOf(documents, config.loadBatch),
          (batch) =>
            Effect.flatMap(db.workload.loadItemPublished.once(loadInputOf(batch)), (outcome) =>
              outcome._tag === "accepted"
                ? Effect.void
                : Effect.die(new Error(`a fill batch answered ${outcome._tag}`)),
            ),
          { concurrency: width, discard: true },
        );
      }),
      fillLayer,
      { local: true },
    );

  yield* Effect.provide(
    Effect.gen(function* floor() {
      const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
      const writer = yield* Effect.provide(
        Effect.flatMap(gRuntime.Db.open(writerLogin.roles.writer, {}), (open) =>
          open.workload.revisionFloor.once(),
        ),
        writerLayer,
        { local: true },
      );
      if ([...writer].length === 0) {
        yield* db.workload.floorWrite.once({ facts: {}, params: { floor: 0n } });
      }
    }),
    loaderLayer,
    { local: true },
  );

  let largestItem: Published | undefined;
  if (calls.has("loadBatch")) {
    const measured = yield* documentsOf("loadm", loadItem, config.loadBatch);
    const batches = yield* Effect.forEach(
      Array.from({ length: config.runs }, (_, k) => k),
      (k) => documentsOf(`load${String(k)}`, loadItem, config.loadBatch),
    );
    const [counts, runs] = yield* Effect.provide(
      Effect.gen(function* loadBatch() {
        const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
        const tally = countsOf(yield* db.workload.loadItemPublished.measure(loadInputOf(measured)));
        const samples = yield* timedRuns(
          roles.loader,
          (k) => db.workload.loadItemPublished.once(loadInputOf(batches[k] ?? [])),
          true,
        );

        return [tally, samples] as const;
      }),
      loaderLayer,
      { local: true },
    );
    yield* record({
      call: "loadItemPublished",
      counts,
      login: "timeback_loader_app",
      runs,
      shape: { ...loadItem, documents: config.loadBatch, textBytes: measured[0]?.textBytes },
      summary: summaryOf(runs),
    });
  }

  if (calls.has("publishItem")) {
    const documents = yield* documentsOf("item", item, config.runs + 1);
    const [measured, ...timed] = documents;
    const [counts, runs] = yield* Effect.provide(
      Effect.gen(function* publishItem() {
        const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});
        yield* db.workload.revisionFloor.once();
        const input = (document: Published) => ({
          facts: { insert: { ...itemQtiOf([document]), ...timebackFactsOf([document]) } },
          params: createParamsOf(document),
        });
        const tally =
          measured === undefined
            ? undefined
            : countsOf(yield* db.workload.createItemPublished.measure(input(measured)));
        const samples = yield* timedRuns(
          roles.writer,
          (k) => {
            const document = timed[k];

            return document === undefined
              ? Effect.die(new Error("no document for a run"))
              : db.workload.createItemPublished.once(input(document));
          },
          true,
        );

        return [tally, samples] as const;
      }),
      writerLayer,
      { local: true },
    );
    largestItem = timed[0];
    yield* record({
      call: "createItemPublished",
      counts,
      login: "timeback_writer_app",
      runs,
      shape: { ...item, textBytes: measured?.textBytes },
      summary: summaryOf(runs),
    });
  }

  const reads = (document: Published, call: string) =>
    Effect.provide(
      Effect.gen(function* replyRead() {
        const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});
        const input = {
          facts: {},
          params: { identifier: document.identifier, kind: document.kind, number: 0n },
        } as const;
        const rows = [...(yield* db.workload.replyAt.once(input))];
        if (rows.length !== 1) {
          return yield* Effect.die(
            new Error(`replyAt of ${document.identifier}: ${String(rows.length)} rows`),
          );
        }
        const tally = countsOf(yield* db.workload.replyAt.measure(input));
        const explained = yield* Effect.forEach(
          Array.from({ length: config.runs }, (_, k) => k),
          () => db.workload.replyAt.explainAnalyze(input),
        );
        const samples = yield* timedRuns(
          roles.reader,
          () => db.workload.replyAt.once(input),
          false,
        );
        yield* record({
          call,
          counts: {
            ...tally,
            executionMs: explained.map((one) => one.executionMs),
            planningMs: explained.map((one) => one.planning.ms),
          },
          login: "timeback_reader_app",
          runs: samples,
          shape: { kind: document.kind, textBytes: document.textBytes },
          summary: summaryOf(samples),
        });
      }),
      readerLayer,
      { local: true },
    );

  if (calls.has("replyAt") && largestItem !== undefined) {
    yield* reads(largestItem, "replyAt (largest item)");
  }

  if (calls.has("publishTest") || calls.has("testItems")) {
    const items = yield* documentsOf("ref", small, config.testItemRefs);
    yield* loadAll(items);
    const refs = items.map((one) => one.identifier);
    const tests = yield* documentsOf("test", { itemRefs: refs, kind: "test" }, config.runs + 1);
    const [measured, ...timed] = tests;
    const [counts, runs] = yield* Effect.provide(
      Effect.gen(function* publishTest() {
        const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});
        const input = (document: Published) => ({
          facts: { insert: { ...testQtiOf(document), ...timebackFactsOf([document]) } },
          params: createParamsOf(document),
        });
        const tally =
          measured === undefined
            ? undefined
            : countsOf(yield* db.workload.createTestPublished.measure(input(measured)));
        const samples = yield* timedRuns(
          roles.writer,
          (k) => {
            const document = timed[k];

            return document === undefined
              ? Effect.die(new Error("no document for a run"))
              : db.workload.createTestPublished.once(input(document));
          },
          true,
        );

        return [tally, samples] as const;
      }),
      writerLayer,
      { local: true },
    );
    yield* record({
      call: "createTestPublished",
      counts,
      login: "timeback_writer_app",
      runs,
      shape: { itemRefs: config.testItemRefs, textBytes: measured?.textBytes },
      summary: summaryOf(runs),
    });
    const test = timed[0];
    if (calls.has("testItems") && test !== undefined) {
      yield* reads(test, "replyAt (largest test)");
      yield* Effect.provide(
        Effect.gen(function* testItems() {
          const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});
          const input = { facts: {}, params: { identifier: test.identifier } } as const;
          const [answer] = [...(yield* db.workload.testItemsOf.once(input))];
          if (answer?.refs.length !== config.testItemRefs) {
            return yield* Effect.die(
              new Error(
                `testItemsOf answered ${String(answer?.refs.length)} refs, not ${String(config.testItemRefs)}`,
              ),
            );
          }
          const tally = countsOf(yield* db.workload.testItemsOf.measure(input));
          const explained = yield* Effect.forEach(
            Array.from({ length: config.runs }, (_, k) => k),
            () => db.workload.testItemsOf.explainAnalyze(input),
          );
          const samples = yield* timedRuns(
            roles.reader,
            () => db.workload.testItemsOf.once(input),
            false,
          );
          yield* record({
            call: "testItemsOf",
            counts: {
              ...tally,
              executionMs: explained.map((one) => one.executionMs),
              planningMs: explained.map((one) => one.planning.ms),
            },
            login: "timeback_reader_app",
            runs: samples,
            shape: { itemRefs: config.testItemRefs, textBytes: test.textBytes },
            summary: summaryOf(samples),
          });
        }),
        readerLayer,
        { local: true },
      );
    }
  }

  if (calls.has("metadata")) {
    const fillStart = Date.now();
    const keys: string[] = [];
    for (const chunk of Arr.chunksOf(
      Array.from({ length: config.metadataKeys }, (_, k) => k),
      config.loadBatch * width,
    )) {
      const documents = yield* documentsOf(`meta${String(chunk[0])}`, small, chunk.length);
      yield* loadAll(documents);
      for (const one of documents) {
        keys.push(one.identifier);
      }
    }
    const fillMs = Date.now() - fillStart;
    const strings = Array.from({ length: config.metadataStrings }, (_, k) => k).map(
      (k) =>
        [`field${String(k).padStart(2, "0")}`, `value ${String(k)} of an item's metadata`] as const,
    );
    const value = JSON.stringify(Object.fromEntries(strings));
    const input = (read: bigint) => ({
      facts: {
        insert: {
          DocumentMetadata: keys.map((identifier) => ({
            identifier,
            kind: "item" as const,
            seq: read + 1n,
            value,
          })),
          MetadataString: keys.flatMap((identifier) =>
            strings.map(([path, text]) => ({
              depth: 1n,
              identifier,
              kind: "item" as const,
              path,
              seq: read + 1n,
              value: text,
            })),
          ),
        },
      },
      params: { edits: keys.map((identifier) => ({ identifier, read })) },
    });
    const [counts, runs] = yield* Effect.provide(
      Effect.gen(function* metadata() {
        const db = yield* gRuntime.Db.open(writerLogin.roles.writer, {});
        yield* db.workload.revisionFloor.once();
        const tally = countsOf(yield* db.workload.itemsMetadataWrite.measure(input(0n)));
        const samples = yield* timedRuns(
          roles.writer,
          (k) => acceptedMetadata(db.workload.itemsMetadataWrite.once(input(BigInt(k)))),
          true,
        );

        return [tally, samples] as const;
      }),
      writerLayer,
      { local: true },
    );
    yield* record({
      call: "itemsMetadataWrite",
      counts: { ...counts, fillItemsPerSecond: (keys.length * 1000) / fillMs, fillMs },
      login: "timeback_writer_app",
      runs,
      shape: { keys: keys.length, metadataBytes: value.length, strings: config.metadataStrings },
      summary: summaryOf(runs),
    });

    if (calls.has("contention")) {
      const [probed] = keys;
      const sameKey = keys.at(-1);
      if (probed === undefined || sameKey === undefined) {
        return yield* Effect.die(new Error("a contention run needs the metadata call's keys"));
      }
      const replyInput = { facts: {}, params: { identifier: probed, kind: "item" } } as const;
      const fresh = yield* documentsOf("probe", small, contentionWrites);
      let nextFresh = 0;
      const contention = yield* Effect.provide(
        Effect.gen(function* contended() {
          const bulk = yield* gRuntime.Db.open(writerLogin.roles.writer, {});
          yield* bulk.workload.revisionFloor.once();
          const probeWriter = yield* Effect.provide(
            gRuntime.Db.open(writerLogin.roles.writer, {}),
            yield* Layer.build(probeWriterLayer),
          );
          const reader = yield* Effect.provide(
            gRuntime.Db.open(readerLogin.roles.reader, {}),
            yield* Layer.build(readerLayer),
          );
          const publishFresh = Effect.suspend(() => {
            const document = fresh[nextFresh];
            nextFresh += 1;

            return document === undefined
              ? Effect.die(new Error("the contention probe ran out of fresh items"))
              : probeWriter.workload.createItemPublished.once({
                  facts: { insert: { ...itemQtiOf([document]), ...timebackFactsOf([document]) } },
                  params: createParamsOf(document),
                });
          });
          const baseline = {
            otherKeyWriteMs: yield* timesOf(contentionBaseline, publishFresh),
            readMs: yield* timesOf(contentionBaseline, reader.workload.replyOf.once(replyInput)),
          };
          const before = yield* Effect.forEach(
            Array.from({ length: config.runs }, (_, k) => config.runs + k),
            (seq) =>
              Effect.gen(function* contendedRun() {
                const done = yield* Ref.make(false);
                const bulkStart = yield* serverNow;
                const bulkCall = yield* Effect.forkChild(
                  Effect.timed(
                    acceptedMetadata(bulk.workload.itemsMetadataWrite.once(input(BigInt(seq)))),
                  ),
                );
                const bulkPid = yield* openTransactionOf(roles.writer, bulkStart);
                const readerLoop = yield* Effect.forkChild(
                  loopUntil(done, reader.workload.replyOf.once(replyInput)),
                );
                const writerLoop = yield* Effect.forkChild(loopUntil(done, publishFresh));
                yield* Effect.sleep(Duration.millis((summaryOf(runs).serverMedian ?? 0) / 2));
                const sameKeyCall = yield* Effect.forkChild(
                  Effect.timed(
                    Effect.exit(
                      probeWriter.workload.itemsMetadataWrite.once({
                        facts: {
                          insert: {
                            DocumentMetadata: [
                              { identifier: sameKey, kind: "item", seq: BigInt(seq) + 1n, value },
                            ],
                            MetadataString: [],
                          },
                        },
                        params: { edits: [{ identifier: sameKey, read: BigInt(seq) }] },
                      }),
                    ),
                  ),
                );
                const [bulkElapsed] = yield* Fiber.join(bulkCall);
                yield* Ref.set(done, true);
                const bulkEnd = yield* stateChangeOf(bulkPid.pid);
                const [sameKeyElapsed, sameKeyExit] = yield* Fiber.join(sameKeyCall);
                const readTimes = yield* Fiber.join(readerLoop);
                const writeTimes = yield* Fiber.join(writerLoop);

                return {
                  bulkServerMs: (bulkEnd - bulkPid.xactStart) / 1000,
                  bulkWallMs: Duration.toMillis(bulkElapsed),
                  hostLoad: loadavg()[0] ?? 0,
                  otherKeyWriteMs: statsOf(writeTimes),
                  readMs: statsOf(readTimes),
                  sameKeyWrite: {
                    ms: Duration.toMillis(sameKeyElapsed),
                    outcome:
                      sameKeyExit._tag === "Success"
                        ? sameKeyExit.value._tag
                        : Cause.pretty(sameKeyExit.cause).split("\n")[0],
                  },
                };
              }),
          );

          return {
            baseline: {
              otherKeyWriteMs: statsOf(baseline.otherKeyWriteMs),
              readMs: statsOf(baseline.readMs),
            },
            runs: before,
          };
        }),
        writerLayer,
        { local: true },
      );
      yield* record({
        call: "itemsMetadataWrite contention",
        counts: contention,
        login: "timeback_writer_app",
        runs: [],
        shape: { keys: keys.length, strings: config.metadataStrings },
        summary: {
          bulkServerMax: contention.runs.reduce((most, one) => Math.max(most, one.bulkServerMs), 0),
          otherKeyWriteMax: contention.runs.reduce(
            (most, one) => Math.max(most, one.otherKeyWriteMs.max ?? 0),
            0,
          ),
          readMax: contention.runs.reduce((most, one) => Math.max(most, one.readMs.max ?? 0), 0),
          sameKeyWriteMax: contention.runs.reduce(
            (most, one) => Math.max(most, one.sameKeyWrite.ms),
            0,
          ),
        },
      });
    }
  }

  report();
}).pipe(Effect.scoped, Effect.provide(NodeServices.layer));

if (import.meta.main) {
  NodeRuntime.runMain(measureSlas);
}
