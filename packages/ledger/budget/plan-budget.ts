/**
 * The ledger's planning budget: the result composition's student actions
 * (`#ledger/test/result-level.ts`, the sitting programs every application composes), measured by
 * `@qti-pie/plan-budget` on a scratch installation of the composition, at 1x, 10x and 100x
 * sittings.
 *
 * The content is one package of twenty choice items, each with its own match-correct response
 * processing, and two tests over them: `std.xml` (nonlinear, simultaneous) and `rate.xml` (linear,
 * individual, the rate test's shape), published through the publisher's login (`publisher_app`);
 * beside them `drill.xml`, a FastMath drill's shape: one linear, individual part whose one section
 * shuffles 210 items, each sitting in a draw of its own (§5.98.1); and two tests of two parts,
 * `parts.xml` (both parts linear and individual, a Grades 6-8 gate form's shape) and
 * `parts-sim.xml` (its first part nonlinear and simultaneous). A seed child's sitting is a whole
 * path: its take, its entry, each member presented and saved twice (std) or answered (rate, and
 * parts through both its parts), and its finish; one in eight takes the drill instead, starts it
 * and answers its first member, so the ledger holds every scale's drilled sittings, their ranks and
 * places among them, and one in eight the two-part test, so it holds every scale's part ends.
 *
 * - `start`: a taken test started (`startTest`).
 * - `present`: a member presented, graded (`moveEnding`, then `presentGraded`): a move that ends no
 *   part, its read the one probe of the parts it would end and its write the presentation alone,
 *   measured cold, and warm (`present-warm`) at its own bar ({@link presentBarMs}).
 * - `save`: a response saved (`saveTestItem`).
 * - `answer`: an individual part's attempt, graded in TypeScript: its clocked read, the pure grade
 *   and its one write (`answerInputs`, `answerGraded`).
 * - `suspend` and `resume`: the sitting suspended (`suspendTest`), and resumed (`resumeTest`).
 * - `submit`: the test ended through its one part, graded in TypeScript: its clocked read, the pure
 *   grade and its one write, the end, its attempts, their grades and the run (`endInputs`,
 *   `endPartGraded`).
 * - `beacon`: the sitting's presence beacon (`beaconTest`), measured warm at its own bar of 10 ms, on
 *   a connection that already sent one, as the browser sends one a second: from PRESENCE-LEDGER's
 *   Presence on, one put of the sitting's growing window.
 * - `drill-take`: the drill's take (`takeSitting`): its test session, its 210 ranks and its places.
 * - `drill-start`: the drill entered where it begins (`startFirstTest`, at its first place).
 * - `drill-answer`: the drill's first member answered, the next named by its places.
 * - `drill-resume`: the suspended drill entered again (`resumeLastTest`, at the member last
 *   presented).
 * - `drill-places`: the drill's order read (`placesOf`), as an application orders its list by.
 * - `part-cross`: the two-part test's first part's last member answered, the next the second part's
 *   first: the move ends the first part (`PartEnd`, "Parts in turn", "Ended part never
 *   presented").
 * - `part-submit`: the two-part test ended through its last part, graded (`endPartGraded`): the
 *   sitting's end, its last part's (`SittingEnd`), and its settle.
 * - `sim-cross`: the move out of `parts-sim.xml`'s simultaneous first part into its second, graded
 *   (`presentGraded`): its one write closes and grades the first part's shown members.
 * - `part-resume`: `parts-sim.xml` resumed where its candidate left it after ending its first part
 *   (`resumeLastTest`, at the second part's first member).
 *
 * `--only <name,…>` measures those actions alone, as a run that scopes its heavy arm does.
 *
 * Run from this package: `node budget/plan-budget.ts --scales <scale,…> --repeats <n> --out
 * <records.jsonl>`, with pantry's `QTI_PIE_PG_*` settings naming the scratch cluster and its
 * database, where the generated result composition is installed
 * (`#ledger/test/result-database.ts`), and `PLAN_BUDGET_SOCKET` the cluster's socket folder, which
 * its superuser reaches, each required.
 *
 * @module
 */
import { mkdtempSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";
import * as gCompile from "@bjornpagen/grizzle/compile";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeRuntime from "@effect/platform-node/NodeRuntime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { clusterDatabase, installationConnection } from "@qti-pie/pantry/db/connection.ts";
import { publishInputOf } from "#ledger/publication.ts";
import { readPackage } from "@qti-pie/pantry/import/read.ts";
import type { StudentAction, StudentCallFailed } from "@qti-pie/plan-budget/actions.ts";
import { cold, warm } from "@qti-pie/plan-budget/actions.ts";
import { accepted, acceptedOrHeld, opened, read } from "@qti-pie/plan-budget/calls.ts";
import {
  choiceItems,
  choicePackage,
  drillItems,
  drillTest,
  itemPathOf,
  nextOf,
  partIds,
  partItems,
  partsSimTest,
  partsTest,
  rateTest,
  stdTest,
  writeChoicePackage,
} from "@qti-pie/plan-budget/content.ts";
import { copyUnits } from "@qti-pie/plan-budget/population.ts";
import { measureActions } from "@qti-pie/plan-budget/run-actions.ts";
import { textValue } from "@qti-pie/processing/value.ts";
import { Array as Arr, Config, Effect, Layer, Option, Schema } from "effect";
import { Client } from "pg";
import { toDecisionSeed, toSittingKey } from "#ledger/keys.ts";
import { answerItem } from "#ledger/grading/answer.ts";
import { programCache, treeInputOf } from "#ledger/grading/programs.ts";
import { saveAnchorOf } from "#ledger/test/graded-calls.ts";
import { endPartGraded } from "#ledger/grading/end.ts";
import { rowsOf } from "#ledger/value-cells.ts";
import { toBrowserReading } from "#ledger/sittings.ts";
import { resultMigrations } from "#ledger/test/result-database.ts";
import { ResultPublisher, ResultSuite } from "#ledger/test/result-level.ts";
import { StoredName } from "@qti-pie/pantry/qti/limits.ts";
import { PackageLocation } from "@qti-pie/pantry/package/read.ts";

const { values } = parseArgs({
  options: {
    only: { type: "string" },
    out: { type: "string" },
    populate: { type: "boolean" },
    repeats: { type: "string" },
    scales: { type: "string" },
  },
});

/**
 * The snapshot the run's `grizzle generate` drew.
 */
const snapshot: unknown = JSON.parse(
  readFileSync(path.join(resultMigrations, "qti/snapshot.json"), "utf-8"),
);

/**
 * The suite's login, compiled with its workloads from {@link snapshot} (`compileServed`, as the
 * served file beside it was), once, as the script starts.
 */
const suite = Effect.runSync(gCompile.compileServed(ResultSuite, snapshot, ResultSuite.workload));

/**
 * The publisher's login, the one door a package is published through (`#ledger/publication.ts`
 * publisherOf), compiled as {@link suite} is.
 */
const publisher = Effect.runSync(
  gCompile.compileServed(ResultPublisher, snapshot, ResultPublisher.workload),
);

/**
 * The presence beacon's bar: 10 ms of database time, warm, flat from 1x to 100x (edullm-bd,
 * 2026-11-23).
 *
 * @limitKind product
 * @owner Bjorn's planning budget, as edullm-bd stated the beacon's (edullm out/rc-cutover/PRESENCE.md)
 * @unit milliseconds of database time
 * @scope one presence beacon, on a connection that already sent one
 * @constraint the bar the beacon is judged by, warm
 * @source edullm-bd to PLAN-BUDGET, 2026-11-23: "≤ 10 ms of database time, warm, flat from 1× to 100×"
 * @verified 2026-11-23
 */
const beaconBarMs = 10;

/**
 * The bar of every student action but the beacon's, and of every call an action's preparation and
 * warming make: 100 ms of database time from a fresh connection (Bjorn, 2026-11-23).
 *
 * @limitKind product
 * @owner Bjorn's planning budget (edullm out/rc-cutover/PLAN.md, "The planning budget is a test")
 * @unit milliseconds of database time
 * @scope one student action of the result composition, from a fresh connection, and each call that readies it
 * @constraint the bar each action and each of its readying calls is judged by
 * @source edullm out/rc-cutover/PLAN.md: "100 ms of database time per student action, from a fresh connection"
 * @verified 2026-11-23
 */
const actionBarMs = 100;

/**
 * The bar of a presentation that ends no part, warm, on a connection that presented a member
 * before it: 5 ms of database time, flat from 1x to 100x. Its bound, from first principles: the
 * read is one key probe of the sitting's test and one of the member's item ref, a range of the
 * test's parts and one anti-probe of each earlier part's end (`moveEnding`, O(p log n), p the
 * test's parts, here 1), and nothing more, since the move ends no part; the write is the
 * presentation's own facts and the laws over them, each a key probe (O(k log n): the open visit,
 * the member, its item ref's part, the moment, "Parts in turn", "Linear in order", "In turn",
 * "Ended part never presented"), and its close, grade, run and finality strata, each driven by
 * the grade's parameters or the parts it ended, all empty, so none reads a row (the grade's
 * attempts keyed by the `reads` it names, `#ledger/grading/writes.ts` gradesOf). Some tens of
 * B-tree probes: a millisecond or two. A presentation that read its whole sitting, every member's
 * saves, attempts and values, as a crossing one must, is the regression the bar fails.
 *
 * @limitKind product
 * @owner Bjorn's planning budget, the bound stated here (SITTING-WRITE's graded part end, 11-30)
 * @unit milliseconds of database time
 * @scope one presentation that ends no part, on a connection that already presented one
 * @constraint the bar a presentation is judged by, warm
 * @source the bound above: O((k + p) log n) B-tree probes, k its laws, p the test's parts
 * @verified unmeasured: set from the bound; the first plan-budget run confirms or tightens it
 */
const presentBarMs = 5;

/**
 * The decision every seeded sitting is taken under: the seed its members' processing draws from.
 */
const DECISION = toDecisionSeed("7d3c2a4e-58b1-4f6a-9c0d-2b8e5f1a6c34");

const layerOf = Effect.gen(function* layerOfSuite() {
  const connection = yield* installationConnection;

  return () =>
    gRuntime.DbLayer.make({
      ...connection,
      login: suite,
      pool: { max: 1 },
    }).pipe(Layer.provide(gRuntime.LiveSource.layer({ ...connection, login: suite })));
});

const openDb = () => gRuntime.Db.open(suite.roles.result_runner, {});

type SuiteDb = Effect.Success<ReturnType<typeof openDb>>;

/**
 * The suite's presence role, a role of its own, which serves the beacon.
 */
const openPresenceDb = () => gRuntime.Db.open(suite.roles.presence_runner, {});

type PresenceDb = Effect.Success<ReturnType<typeof openPresenceDb>>;

const sittingOf = (child: string) => ({ child, stage: toSittingKey(1n) });

/**
 * The package's name as pantry reads it under.
 */
const choiceName = StoredName.make(choicePackage);

/**
 * The package's documents, written once where the publish reads them and the grade's programs
 * compile from, by their path.
 */
const packageDir = mkdtempSync(path.join(os.tmpdir(), `${choicePackage}-`));

writeChoicePackage(packageDir);

/**
 * A document the graded calls compile that the package does not hold: the run's defect.
 */
class UnlistedDocument extends Schema.TaggedError<UnlistedDocument>()("UnlistedDocument", {
  path: Schema.String,
}) {}

/**
 * The programs the graded calls run, compiled once a document from its tree as the import reads it,
 * the tree the publish stores, outside the database, so no measured action's database time holds a
 * read of a document's rows, which a grade's process reads once a document. That the two compile
 * one program is `#ledger/programs.db.test.ts`'s to hold.
 */
const programs = programCache().over(({ path: document }) =>
  Effect.flatMap(
    Effect.orDie(readPackage(PackageLocation.Directory({ path: packageDir }), choiceName)),
    (listed) =>
      Option.match(
        Arr.findFirst(listed.documents, (each) => each.path === document),
        {
          onNone: () => Effect.die(new UnlistedDocument({ path: document })),
          onSome: (each) => treeInputOf(each.tree),
        },
      ),
  ).pipe(Effect.provide(NodeServices.layer)),
);

/**
 * A choice's posted response: `RESPONSE` the identifier chosen.
 */
const choice = (value: string) =>
  ({
    kind: "posted",
    values: new Map([["RESPONSE", textValue("identifier", value)]]),
  }) as const;

/**
 * An end or a move read of a sitting the installation holds no visit of: the run's defect.
 */
class NoSitting extends Schema.TaggedError<NoSitting>()("NoSitting", { child: Schema.String }) {}

/**
 * The one row of a sitting's end or move read.
 *
 * @param child - The sitting's child.
 * @param rows - The read's rows.
 * @returns The row; a sitting with none dies.
 */
const theRow = <Row>(child: string, rows: Iterable<Row>) =>
  Option.match(Arr.head(Arr.fromIterable(rows)), {
    onNone: () => Effect.die(new NoSitting({ child })),
    onSome: Effect.succeed,
  });

/**
 * A sitting taken as the test runtime takes one (`takeSitting`): its test session at the
 * decision's seed, of which each member's item session is derived.
 */
const take = (db: SuiteDb, child: string, test: string) =>
  accepted(
    "takeSitting",
    db.workload.takeSitting.once({
      facts: {},
      params: { ...sittingOf(child), package: choicePackage, path: test, seed: DECISION },
    }),
  );

/**
 * A sitting started at the member `item` names (`startTest`).
 */
const start = (db: SuiteDb, child: string, item: string) =>
  accepted(
    "startTest",
    db.workload.startTest.once({ facts: {}, params: { ...sittingOf(child), item } }),
  );

/**
 * A suspended sitting resumed at the member `item` names (`resumeTest`).
 */
const resumeAt = (db: SuiteDb, child: string, item: string) =>
  accepted(
    "resumeTest",
    db.workload.resumeTest.once({ facts: {}, params: { ...sittingOf(child), item } }),
  );

const save = (db: SuiteDb, child: string, item: string, value: string) =>
  Effect.gen(function* saved() {
    const given = yield* rowsOf(choice(value).values);
    const sitting = sittingOf(child);
    const anchor = yield* Effect.orDie(
      saveAnchorOf(
        db.workload.answerInputs.once({
          facts: {},
          params: { child, item, stage: sitting.stage },
        }),
      ),
    );

    return yield* accepted(
      "saveTestItem",
      db.workload.saveTestItem.once({
        facts: {},
        params: { ...sitting, given: toBrowserReading(1n), item, ...given, ...anchor },
      }),
    );
  });

/**
 * The read of a move to the member `item` names, given whether it ends a part (`ending`, the parts
 * it leaves: `moveEnding`, or an answer's `answerEnding`): only where it does, the sitting as those
 * ends' grades read it (`moveInputs`); a move that ends no part reads nothing more, its graded
 * write the move alone.
 */
const moveRead = <E, R>(
  db: SuiteDb,
  child: string,
  item: string,
  ending: Effect.Effect<Iterable<unknown>, E, R>,
) =>
  Effect.flatMap(ending, (parts) =>
    Arr.isReadonlyArrayEmpty(Arr.fromIterable(parts))
      ? Effect.succeed(Option.none())
      : Effect.map(
          Effect.flatMap(
            db.workload.moveInputs.once({ facts: {}, params: { ...sittingOf(child), item } }),
            (rows) => theRow(child, rows),
          ),
          Option.some,
        ),
  );

/**
 * An individual part's answer, graded (`answerItem`): its clocked read, the pure grade and its one
 * write, the member `next` names presented.
 */
const gradedAnswer = (
  db: SuiteDb,
  child: string,
  item: string,
  value: string,
  next: readonly { readonly item: string }[],
) =>
  accepted(
    "answerGraded",
    answerItem(
      {
        move: Option.match(Arr.head(next), {
          onNone: () => Effect.succeed(Option.none()),
          onSome: ({ item: moved }) =>
            moveRead(
              db,
              child,
              moved,
              read(
                "answerEnding",
                db.workload.answerEnding.once({
                  facts: {},
                  params: { ...sittingOf(child), item, next: moved },
                }),
              ),
            ),
        }),
        read: Effect.map(
          db.workload.answerInputs.once({ facts: {}, params: { ...sittingOf(child), item } }),
          (rows) => Arr.head(Arr.fromIterable(rows)),
        ),
        write: (params) =>
          db.workload.answerGraded.once({
            facts: {},
            params: { ...sittingOf(child), ...params, given: toBrowserReading(1n), item, next },
          }),
      },
      choice(value),
      programs,
    ),
  );

const answer = (db: SuiteDb, child: string, item: string, value: string) =>
  gradedAnswer(db, child, item, value, nextOf(item));

const beacon = (db: PresenceDb, child: string) =>
  accepted("beaconTest", db.workload.beaconTest.once({ facts: {}, params: sittingOf(child) }));

const suspend = (db: SuiteDb, child: string) =>
  accepted("suspendTest", db.workload.suspendTest.once({ facts: {}, params: sittingOf(child) }));

/**
 * The two-part test's last part's identifier, which its end names, and the identifier of the first.
 */
const [firstPart, lastPart] = partIds;

/**
 * A sitting ended through the part `part` names, graded in TypeScript (`endPartGraded`): its
 * clocked read, the pure grades of the parts it ends and its one write, the ends, their attempts,
 * their grades and, at the sitting's end, the run.
 */
const finishThrough = (db: SuiteDb, child: string, part: string) =>
  accepted(
    "endPartGraded",
    endPartGraded(
      {
        read: Effect.flatMap(
          db.workload.endInputs.once({ facts: {}, params: { ...sittingOf(child), part } }),
          (rows) => Effect.map(theRow(child, rows), Option.some),
        ),
        write: (params) =>
          db.workload.endPartGraded.once({
            facts: {},
            params: { ...sittingOf(child), ...params, by: "event", next: [], part },
          }),
      },
      programs,
    ),
  );

/**
 * A move to the member `item` names, graded (`moveInputs`, `presentGraded`), every presentation's
 * one path: the move, and the ends of every part it leaves, graded in its one write; a move that
 * leaves no part writes the presentation alone.
 */
const present = (db: SuiteDb, child: string, item: string) =>
  accepted(
    "presentGraded",
    endPartGraded(
      {
        read: moveRead(
          db,
          child,
          item,
          read(
            "moveEnding",
            db.workload.moveEnding.once({ facts: {}, params: { ...sittingOf(child), item } }),
          ),
        ),
        write: (params) =>
          db.workload.presentGraded.once({
            facts: {},
            params: { ...sittingOf(child), ...params, item, next: [] },
          }),
      },
      programs,
    ),
  );

/**
 * The two-part test's members answered in order from its first, each moving on to the next, up to
 * the member before `upTo`.
 */
const answeredUpTo = (db: SuiteDb, child: string, upTo: string) =>
  Effect.forEach(
    choiceItems.slice(0, Math.max(0, choiceItems.indexOf(upTo))),
    (q, k) => answer(db, child, q, k % 3 === 0 ? "A" : "C"),
    { discard: true },
  );

/**
 * A one-part test ended through its one part, `P`.
 */
const finish = (db: SuiteDb, child: string) => finishThrough(db, child, "P");

const [, secondPartItems] = partItems;

const [firstOfSecond = "q11"] = secondPartItems;

const lastItem = choiceItems.at(-1) ?? "q20";

/**
 * A sitting started at the member its sitting places first (`startFirstTest`).
 */
const startFirst = (db: SuiteDb, child: string) =>
  accepted(
    "startFirstTest",
    db.workload.startFirstTest.once({ facts: {}, params: sittingOf(child) }),
  );

/**
 * A suspended sitting resumed at the member last presented (`resumeLastTest`).
 */
const resumeLast = (db: SuiteDb, child: string) =>
  accepted(
    "resumeLastTest",
    db.workload.resumeLastTest.once({ facts: {}, params: sittingOf(child) }),
  );

/**
 * Each item of the package by its document.
 */
const itemOfPath: ReadonlyMap<string, string> = new Map(
  [...choiceItems, ...drillItems].map((q) => [itemPathOf(q), q]),
);

/**
 * The child's sitting's members in its order (`placesOf`, the ledger's MemberPlace), each its
 * item's identifier.
 */
const placed = (db: SuiteDb, child: string) =>
  Effect.map(
    read("placesOf", db.workload.placesOf.once({ facts: {}, params: { child } })),
    (rows) => Array.from(rows, (row) => itemOfPath.get(row.path) ?? row.path),
  );

/**
 * A drill's member answered, `next` the member its sitting places after it.
 */
const answerPlaced = (
  db: SuiteDb,
  child: string,
  item: string,
  next: readonly { readonly item: string }[],
) => gradedAnswer(db, child, item, "C", next);

/**
 * The drill's first member answered, its next the member its sitting places second, both read from
 * its places first.
 */
const answerFirstPlaced = (db: SuiteDb, child: string) =>
  Effect.flatMap(placed(db, child), ([first = "", second]) =>
    answerPlaced(db, child, first, second === undefined ? [] : [{ item: second }]),
  );

const [firstItem = "q01", secondItem = "q02", thirdItem = "q03"] = choiceItems;

/**
 * A child's every member presented and saved, as one who answered them all before submitting.
 */
const savedAll = (db: SuiteDb, child: string) =>
  Effect.forEach(
    choiceItems.entries(),
    ([k, q]) =>
      Effect.andThen(
        k > 0 ? present(db, child, q) : Effect.void,
        save(db, child, q, k % 3 === 0 ? "A" : "C"),
      ),
    { discard: true },
  );

/**
 * A seed child's whole sitting: one in four rate, one in eight a drill begun, the rest std.
 */
const fullPath = (db: SuiteDb, child: string, n: number) =>
  Effect.gen(function* fullPathOf() {
    const rate = n % 4 === 3;

    if (n % 8 === 1) {
      yield* take(db, child, drillTest);
      yield* startFirst(db, child);
      yield* answerFirstPlaced(db, child);

      return;
    }

    if (n % 8 === 5) {
      yield* take(db, child, partsTest);
      yield* start(db, child, firstItem);
      yield* answeredUpTo(db, child, lastItem);
      yield* finishThrough(db, child, lastPart);

      return;
    }

    yield* take(db, child, rate ? rateTest : stdTest);
    yield* start(db, child, firstItem);

    for (const [k, q] of choiceItems.entries()) {
      if (rate) {
        yield* answer(db, child, q, k % 3 === 0 ? "A" : "C");
      } else {
        if (k > 0) {
          yield* present(db, child, q);
        }

        yield* save(db, child, q, k % 3 === 0 ? "A" : "C");
        yield* save(db, child, q, "C");
      }
    }

    yield* finish(db, child);
  });

const withDb = <A, R>(f: (db: SuiteDb) => Effect.Effect<A, StudentCallFailed, R>) =>
  opened(openDb(), f);

/**
 * The child's sitting's beacon, which the browser repeats on one connection: measured warm, its
 * connection warmed by a beacon before it.
 */
const beaconed = (child: string) => opened(openPresenceDb(), (db) => beacon(db, child));

const taken = (test: string) => (child: string) => withDb((db) => take(db, child, test));

const entered = (test: string) => (child: string) =>
  withDb((db) => Effect.andThen(take(db, child, test), start(db, child, firstItem)));

/**
 * The child's drill, taken and started where it begins.
 */
const drilled = (child: string) =>
  withDb((db) => Effect.andThen(take(db, child, drillTest), startFirst(db, child)));

/**
 * The package, published through the publisher's login: accepted the first time, and unchanged
 * after, since a package's content is closed and its facts are already held, so no read of the
 * installation's own tables decides whether to.
 */
const publish = Effect.scoped(
  Effect.gen(function* publishPackage() {
    const { input } = yield* publishInputOf(
      yield* readPackage(PackageLocation.Directory({ path: packageDir }), choiceName),
    );
    const connection = yield* installationConnection;
    const context = yield* Layer.build(
      gRuntime.DbLayer.make({ ...connection, login: publisher, pool: { max: 1 } }),
    );

    yield* opened(Effect.provide(gRuntime.Db.open(publisher.roles.publisher, {}), context), (db) =>
      acceptedOrHeld("publish", db.workload.publish.once(input)),
    );
  }),
);

/**
 * The run: the actions measured at each of its scales, each its number of times, their records
 * appended to its file.
 */
interface Run {
  readonly out: string;
  readonly repeats: number;
  readonly scales: readonly number[];
}

const program = (run: Run) =>
  Effect.gen(function* planBudget() {
    const { database, port, socket } = yield* Config.all({
      database: clusterDatabase,
      port: Config.Port("QTI_PIE_PG_PORT"),
      socket: Config.String("PLAN_BUDGET_SOCKET"),
    });
    const secrets = path.join(os.homedir(), ".local/var/plan-budget", database);
    const statistics = new Client({
      database: "postgres",
      host: socket,
      port,
      user: os.userInfo().username,
    });
    const admin = new Client({ database, host: socket, port, user: os.userInfo().username });

    yield* Effect.promise(() => statistics.connect());
    yield* Effect.promise(() => admin.connect());

    yield* publish;
    yield* Effect.logInfo(`${choicePackage} published, or held already`);

    const layer = yield* layerOf;
    const actions: readonly StudentAction<
      | Effect.Services<ReturnType<typeof openDb>>
      | Effect.Services<ReturnType<typeof openPresenceDb>>
    >[] = [
      {
        barMs: actionBarMs,
        name: "start",
        prepare: (child) =>
          Effect.as(taken(stdTest)(child), cold(withDb((db) => start(db, child, firstItem)))),
      },
      {
        barMs: actionBarMs,
        name: "present",
        prepare: (child) =>
          Effect.as(entered(stdTest)(child), cold(withDb((db) => present(db, child, secondItem)))),
      },
      {
        barMs: presentBarMs,
        name: "present-warm",
        prepare: (child) =>
          Effect.as(
            entered(stdTest)(child),
            warm(
              withDb((db) => present(db, child, secondItem)),
              withDb((db) => present(db, child, thirdItem)),
            ),
          ),
      },
      {
        barMs: actionBarMs,
        name: "save",
        prepare: (child) =>
          Effect.as(entered(stdTest)(child), cold(withDb((db) => save(db, child, firstItem, "C")))),
      },
      {
        barMs: actionBarMs,
        name: "answer",
        prepare: (child) =>
          Effect.as(
            entered(rateTest)(child),
            cold(withDb((db) => answer(db, child, firstItem, "C"))),
          ),
      },
      {
        barMs: actionBarMs,
        name: "suspend",
        prepare: (child) =>
          Effect.as(entered(stdTest)(child), cold(withDb((db) => suspend(db, child)))),
      },
      {
        barMs: beaconBarMs,
        name: "beacon",
        prepare: (child) =>
          Effect.as(entered(stdTest)(child), warm(beaconed(child), beaconed(child))),
      },
      {
        barMs: actionBarMs,
        name: "resume",
        prepare: (child) =>
          Effect.as(
            withDb((db) =>
              Effect.andThen(
                Effect.andThen(take(db, child, stdTest), start(db, child, firstItem)),
                suspend(db, child),
              ),
            ),
            cold(withDb((db) => resumeAt(db, child, firstItem))),
          ),
      },
      {
        barMs: actionBarMs,
        name: "drill-take",
        prepare: (child) => Effect.succeed(cold(withDb((db) => take(db, child, drillTest)))),
      },
      {
        barMs: actionBarMs,
        name: "drill-start",
        prepare: (child) =>
          Effect.as(taken(drillTest)(child), cold(withDb((db) => startFirst(db, child)))),
      },
      {
        barMs: actionBarMs,
        name: "drill-answer",
        prepare: (child) =>
          Effect.map(
            Effect.andThen(
              drilled(child),
              withDb((db) => placed(db, child)),
            ),
            ([first = "", second]) =>
              cold(
                withDb((db) =>
                  answerPlaced(db, child, first, second === undefined ? [] : [{ item: second }]),
                ),
              ),
          ),
      },
      {
        barMs: actionBarMs,
        name: "drill-resume",
        prepare: (child) =>
          Effect.as(
            withDb((db) =>
              Effect.andThen(
                Effect.andThen(take(db, child, drillTest), startFirst(db, child)),
                suspend(db, child),
              ),
            ),
            cold(withDb((db) => resumeLast(db, child))),
          ),
      },
      {
        barMs: actionBarMs,
        name: "drill-places",
        prepare: (child) => Effect.as(drilled(child), cold(withDb((db) => placed(db, child)))),
      },
      {
        barMs: actionBarMs,
        name: "part-cross",
        prepare: (child) =>
          Effect.as(
            withDb((db) =>
              Effect.andThen(
                Effect.andThen(take(db, child, partsTest), start(db, child, firstItem)),
                answeredUpTo(db, child, partItems[0].at(-1) ?? "q10"),
              ),
            ),
            cold(withDb((db) => answer(db, child, partItems[0].at(-1) ?? "q10", "C"))),
          ),
      },
      {
        barMs: actionBarMs,
        name: "part-submit",
        prepare: (child) =>
          Effect.as(
            withDb((db) =>
              Effect.andThen(
                Effect.andThen(take(db, child, partsTest), start(db, child, firstItem)),
                answeredUpTo(db, child, lastItem),
              ),
            ),
            cold(withDb((db) => finishThrough(db, child, lastPart))),
          ),
      },
      {
        barMs: actionBarMs,
        name: "sim-cross",
        prepare: (child) =>
          Effect.as(
            withDb((db) =>
              Effect.andThen(
                Effect.andThen(take(db, child, partsSimTest), start(db, child, firstItem)),
                Effect.andThen(
                  save(db, child, firstItem, "C"),
                  Effect.andThen(present(db, child, secondItem), save(db, child, secondItem, "A")),
                ),
              ),
            ),
            cold(withDb((db) => present(db, child, firstOfSecond))),
          ),
      },
      {
        barMs: actionBarMs,
        name: "part-resume",
        prepare: (child) =>
          Effect.as(
            withDb((db) =>
              Effect.andThen(
                Effect.andThen(take(db, child, partsSimTest), start(db, child, firstItem)),
                Effect.andThen(
                  Effect.andThen(
                    save(db, child, firstItem, "C"),
                    finishThrough(db, child, firstPart),
                  ),
                  suspend(db, child),
                ),
              ),
            ),
            cold(withDb((db) => resumeLast(db, child))),
          ),
      },
      {
        barMs: actionBarMs,
        name: "submit",
        prepare: (child) =>
          Effect.as(
            withDb((db) =>
              Effect.andThen(
                Effect.andThen(take(db, child, stdTest), start(db, child, firstItem)),
                savedAll(db, child),
              ),
            ),
            cold(withDb((db) => finish(db, child))),
          ),
      },
    ];
    const verdicts = yield* measureActions(
      {
        actions:
          values.populate === true
            ? []
            : actions.filter(
                ({ name }) => values.only === undefined || values.only.split(",").includes(name),
              ),
        admin,
        callBarMs: actionBarMs,
        composition: "ledger-result",
        grow: copyUnits("child"),
        pending: [],
        repeats: run.repeats,
        scales: run.scales,
        seed: (child, ordinal) => withDb((db) => fullPath(db, child, ordinal)),
        seedUnits: 20,
        state: path.join(secrets, "population.json"),
        subject: {
          database,
          layer,
          loginRole: gRuntime.roleNameOf(suite, { rolePrefix: database }),
          statistics,
        },
        unitOf: (name) => name,
        unitsAt1x: 1894,
      },
      run.out,
    );

    for (const verdict of verdicts) {
      yield* Effect.logInfo(
        `${verdict.verdict === "pass" ? "pass" : "FAIL"} ledger-result.${verdict.action}: ${verdict.reasons.join("; ") || "within the bar at every scale, flat"} ${JSON.stringify(verdict.byScale)}`,
      );
    }

    yield* Effect.promise(() => statistics.end());
    yield* Effect.promise(() => admin.end());

    if (verdicts.some(({ verdict }) => verdict === "fail")) {
      process.exitCode = 1;
    }
  });

const { out, repeats, scales } = values;

NodeRuntime.runMain(
  (out === undefined || repeats === undefined || scales === undefined
    ? Effect.andThen(
        Effect.logError(
          "usage: plan-budget.ts --scales <scale,…> --repeats <n> --out <records.jsonl>",
        ),
        Effect.sync(() => {
          process.exitCode = 2;
        }),
      )
    : program({ out, repeats: Number(repeats), scales: scales.split(",").map(Number) })
  ).pipe(Effect.provide(NodeServices.layer)),
);
