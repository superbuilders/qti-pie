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
 *   and its one write (`answerInputs`, `answerGraded`), beside the CAT read every answer makes
 *   (`catInputs`), which finds no row, since no test here has an adaptive section.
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
 * `--only <name,…>` measures those actions alone, as a run that scopes its heavy arm does; a name
 * no action has is refused, as is a scale or a repeat count that is no positive integer.
 *
 * Run from this package: `node budget/plan-budget.ts --scales <scale,…> --repeats <n> --out
 * <records.jsonl>`, with pantry's `QTI_PIE_PG_*` settings naming the scratch cluster and its
 * database, where the generated result composition is installed
 * (`#ledger/test/result-database.ts`), and `PLAN_BUDGET_SOCKET` the cluster's socket folder, which
 * its superuser reaches, each required.
 *
 * @module
 */
import { noRubrics } from "@qti-pie/processing";
import { readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";
import * as gCompile from "@bjornpagen/grizzle/compile";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeRuntime from "@effect/platform-node/NodeRuntime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { clusterDatabase, installationConnection } from "@qti-pie/pantry/db/connection.ts";
import { publishInputOf } from "#ledger/publication.ts";
import { readPackageInMemory } from "@qti-pie/pantry/test/admission.ts";
import type { StudentAction, StudentCallFailed } from "@qti-pie/plan-budget/actions.ts";
import { cold, warm } from "@qti-pie/plan-budget/actions.ts";
import { accepted, acceptedOrHeld, opened, read } from "@qti-pie/plan-budget/calls.ts";
import {
  choiceItems,
  choiceLabel,
  drillItems,
  drillTest,
  itemPathOf,
  nextOf,
  onePartId,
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
import {
  Array as Arr,
  Config,
  Duration,
  Effect,
  FileSystem,
  Layer,
  Option,
  Result,
  Schema,
} from "effect";
import { Client } from "pg";
import { toDecisionSeed, toSittingKey } from "#ledger/keys.ts";
import { CatEngines } from "#ledger/cat/seam.ts";
import { answerItem } from "#ledger/grading/answer.ts";
import { programCache, textInputOf } from "#ledger/grading/programs.ts";
import { saveAnchorOf } from "#ledger/test/graded-calls.ts";
import { endPartGraded } from "#ledger/grading/end.ts";
import { nextRowsOf } from "#ledger/cat-step.ts";
import type { NextMember } from "#ledger/cat-step.ts";
import { absent, foundFirst, foundRow } from "#ledger/grading/shell.ts";
import { rowsOf } from "#ledger/value-cells.ts";
import { toBrowserReading } from "#ledger/sittings.ts";
import { resultMigrations } from "#ledger/test/result-database.ts";
import { ResultPublisher, ResultSuite } from "#ledger/test/result-level.ts";
import { packageNameOf } from "@qti-pie/pantry/import/extract.ts";
import { nameHexOf } from "@qti-pie/pantry/qti/limits.ts";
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

/**
 * The two-part test's last part's identifier, which its end names, and the identifier of the first.
 */
const [firstPart, lastPart] = partIds;

/**
 * A document the graded calls compile, or a sitting places, that the package does not hold: the
 * run's defect.
 */
class UnlistedDocument extends Schema.TaggedError<UnlistedDocument>()("UnlistedDocument", {
  path: Schema.String,
}) {}

/**
 * The package as the run reads it once, from the folder it writes it to.
 */
type Listed = Effect.Success<ReturnType<typeof readPackageInMemory>>;

/**
 * A member of the package a call names, with its place in the choice tests' order.
 */
interface FixtureItem {
  readonly item: string;
  readonly place: number;
}

/**
 * The coordinates of the package's content the calls name, decoded once from the content's own
 * lists (`@qti-pie/plan-budget/content.ts`) as the run starts: the choice tests' first three
 * members and their last, the two-part tests' first part's last member and their second part's
 * first.
 */
interface Fixture {
  readonly first: string;
  readonly second: string;
  readonly third: string;
  readonly last: FixtureItem;
  readonly firstPartLast: FixtureItem;
  readonly secondPartFirst: string;
}

/**
 * The content holds no member where a call names one: the run's content and its calls disagree.
 */
class FixtureMissing extends Schema.TaggedError<FixtureMissing>()("FixtureMissing", {
  coordinate: Schema.String,
}) {}

/**
 * The member a coordinate names, or the failure that names the coordinate.
 *
 * @param coordinate - What the calls call it.
 * @param item - The member, where the content holds one.
 * @returns The member.
 */
const memberOf = (coordinate: string, item: string | undefined) =>
  Option.match(Option.fromUndefinedOr(item), {
    onNone: () => Effect.fail(new FixtureMissing({ coordinate })),
    onSome: Effect.succeed,
  });

/**
 * A member with its place in the choice tests' order.
 *
 * @param coordinate - What the calls call it.
 * @param item - The member, where the content holds one.
 * @returns The member and its place.
 */
const placedMemberOf = (coordinate: string, item: string | undefined) =>
  Effect.flatMap(memberOf(coordinate, item), (member) =>
    Option.match(
      Arr.findFirstIndex(choiceItems, (each) => each === member),
      {
        onNone: () => Effect.fail(new FixtureMissing({ coordinate })),
        onSome: (place) => Effect.succeed({ item: member, place } satisfies FixtureItem),
      },
    ),
  );

/**
 * A student action, or the publish, bound by its login's SLA: each is one request of the browser
 * or the publisher, whose deadline is the SLA its login's served file states, which grizzle ends
 * each call at anyway.
 *
 * @param login - The compiled login.
 * @param login.file - Its served file.
 * @param login.file.sla - The SLA it states.
 * @param login.file.sla.millis - Its milliseconds.
 * @returns The binding of one request.
 */
const slaOf = (login: { readonly file: { readonly sla: { readonly millis: number } } }) =>
  gRuntime.Deadline.provide(
    Result.getOrThrow(gRuntime.Sla.parse(Duration.millis(login.file.sla.millis))),
  );

/**
 * The run's {@link Fixture}, decoded once.
 */
const fixtureOf = Effect.all({
  first: memberOf("the first member", choiceItems[0]),
  firstPartLast: placedMemberOf("the first part's last member", partItems[0].at(-1)),
  last: placedMemberOf("the last member", choiceItems.at(-1)),
  second: memberOf("the second member", choiceItems[1]),
  secondPartFirst: memberOf("the second part's first member", partItems[1][0]),
  third: memberOf("the third member", choiceItems[2]),
});

const layerOf = Effect.gen(function* layerOfSuite() {
  const connection = yield* installationConnection;

  return () =>
    gRuntime.DbLayer.make({
      ...connection,
      login: suite,
      pool: { instances: 1, kind: "kept" },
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
 * An adaptive section the run's tests hold: none, so no CAT step calls an engine.
 */
class NoAdaptiveSection extends Schema.TaggedError<NoAdaptiveSection>()("NoAdaptiveSection", {
  call: Schema.String,
}) {}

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
 * The run's calls over the package as its one read gives it (`listed`), each graded call compiling
 * its documents from that read alone, and its fixture's coordinates, decoded once ({@link
 * Fixture}).
 *
 * @param listed - The package, read once.
 * @param fixture - The coordinates the calls name.
 * @returns The calls.
 */
const scriptOf = (listed: Listed, fixture: Fixture) => {
  /**
   * The package's name, its content's digest (`packageNameOf`), which its publish stores it under.
   */
  const choiceName = packageNameOf(listed);
  /**
   * The programs the graded calls run, compiled once a document from its canonical text as the
   * package's one read gives it, the text the publish stores, outside the database, so no measured
   * action's database time holds a read of a document's text, which a grade's process reads once a
   * document.
   * That the two compile one program is `#ledger/programs.db.test.ts`'s to hold.
   */
  const programs = programCache().over(({ path: document }) =>
    Option.match(
      Arr.findFirst(listed.documents, (each) => each.path === document),
      {
        onNone: () => Effect.die(new UnlistedDocument({ path: document })),
        onSome: (each) =>
          Effect.map(textInputOf(each.text), (tree) => ({
            ...tree,
            rubrics: noRubrics,
          })),
      },
    ),
  );

  /**
   * What an answer's CAT step reads beside its row, the programs: its tests have no adaptive
   * section, so its CAT read finds no row (`catInputs`, measured beside the answer's read) and no
   * step asks for an identifier, a PNP or a `Section`.
   */
  const catless = {
    luidTaken: () => Effect.die(new NoAdaptiveSection({ call: "luidTaken" })),
    pnpOf: () => Effect.die(new NoAdaptiveSection({ call: "pnpOf" })),
    programs,
    sectionOf: () => Effect.die(new NoAdaptiveSection({ call: "sectionOf" })),
  } as const;

  /**
   * A sitting taken as the test runtime takes one (`takeSitting`): its test session at the
   * decision's seed, of which each member's item session is derived.
   */
  const take = (db: SuiteDb, child: string, test: string) =>
    accepted(
      "takeSitting",
      db.workload.takeSitting.once({
        facts: {},
        params: { ...sittingOf(child), package: choiceName, path: test, seed: DECISION },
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
   * The read of a move to the member `item` names, given whether it ends a part (`ending`, the
   * parts it leaves: `moveEnding`, or an answer's `answerEnding`): only where it does, the sitting
   * as those ends' grades read it (`moveInputs`); a move that ends no part reads nothing more, its
   * graded write the move alone.
   */
  const moveRead = <E, R>(
    db: SuiteDb,
    child: string,
    item: string,
    ending: Effect.Effect<Iterable<unknown>, E, R>,
  ) =>
    Effect.gen(function* movedRead() {
      if (Arr.isReadonlyArrayEmpty(Arr.fromIterable(yield* ending))) {
        return absent;
      }

      return foundRow(
        yield* theRow(
          child,
          yield* db.workload.moveInputs.once({ facts: {}, params: { ...sittingOf(child), item } }),
        ),
      );
    });

  /**
   * An individual part's answer, graded (`answerItem`): its clocked read, the pure grade and its
   * one write, the member `next` names presented.
   */
  const gradedAnswer = (
    db: SuiteDb,
    child: string,
    item: string,
    value: string,
    next: NextMember,
  ) =>
    accepted(
      "answerGraded",
      answerItem(
        {
          cat: Effect.map(
            read(
              "catInputs",
              db.workload.catInputs.once({
                facts: {},
                params: { ...sittingOf(child), catPriorDataOf: [] },
              }),
            ),
            foundFirst,
          ),
          catWrite: (params) =>
            db.workload.catAnswerGraded.once({
              facts: {},
              params: { ...sittingOf(child), ...params, given: toBrowserReading(1n), item },
            }),
          move: (moved) =>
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
          next,
          read: Effect.map(
            db.workload.answerInputs.once({ facts: {}, params: { ...sittingOf(child), item } }),
            foundFirst,
          ),
          write: (params) =>
            db.workload.answerGraded.once({
              facts: {},
              params: {
                ...sittingOf(child),
                ...params,
                given: toBrowserReading(1n),
                item,
                next: nextRowsOf(next),
              },
            }),
        },
        choice(value),
        catless,
      ).pipe(Effect.provideService(CatEngines, new Map())),
    );

  const answer = (db: SuiteDb, child: string, item: string, value: string) =>
    gradedAnswer(db, child, item, value, nextOf(item));

  const beacon = (db: PresenceDb, child: string) =>
    accepted("beaconTest", db.workload.beaconTest.once({ facts: {}, params: sittingOf(child) }));

  const suspend = (db: SuiteDb, child: string) =>
    accepted("suspendTest", db.workload.suspendTest.once({ facts: {}, params: sittingOf(child) }));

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
            (rows) => Effect.map(theRow(child, rows), foundRow),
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
   * the member before `upTo`, a member of the package ({@link Fixture}).
   */
  const answeredUpTo = (db: SuiteDb, child: string, upTo: FixtureItem) =>
    Effect.forEach(
      choiceItems.slice(0, upTo.place),
      (q, k) => answer(db, child, q, k % 3 === 0 ? "A" : "C"),
      { discard: true },
    );

  /**
   * A one-part test ended through its one part.
   */
  const finish = (db: SuiteDb, child: string) => finishThrough(db, child, onePartId);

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
      (rows) => Array.from(rows, (row) => row.path),
    ).pipe(
      Effect.flatMap((paths) =>
        Effect.forEach(paths, (document) =>
          Option.match(Option.fromUndefinedOr(itemOfPath.get(document)), {
            onNone: () => Effect.die(new UnlistedDocument({ path: document })),
            onSome: Effect.succeed,
          }),
        ),
      ),
    );

  /**
   * The member a child's sitting places first and the one after it, as an answer's `next` names it:
   * a sitting that places none dies, the run's defect.
   */
  const placedFirst = (db: SuiteDb, child: string) =>
    Effect.flatMap(placed(db, child), (places) =>
      Option.match(Arr.head(places), {
        onNone: () => Effect.die(new NoSitting({ child })),
        onSome: (first) =>
          Effect.succeed({
            first,
            second: Option.match(Arr.get(places, 1), {
              onNone: (): NextMember => ({ kind: "last" }),
              onSome: (item): NextMember => ({ item, kind: "next" }),
            }),
          }),
      }),
    );

  /**
   * A drill's member answered, `next` the member its sitting places after it.
   */
  const answerPlaced = (db: SuiteDb, child: string, item: string, next: NextMember) =>
    gradedAnswer(db, child, item, "C", next);

  /**
   * The drill's first member answered, its next the member its sitting places second, both read
   * from its places first.
   */
  const answerFirstPlaced = (db: SuiteDb, child: string) =>
    Effect.flatMap(placedFirst(db, child), ({ first, second }) =>
      answerPlaced(db, child, first, second),
    );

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
        yield* start(db, child, fixture.first);
        yield* answeredUpTo(db, child, fixture.last);
        yield* finishThrough(db, child, lastPart);

        return;
      }

      yield* take(db, child, rate ? rateTest : stdTest);
      yield* start(db, child, fixture.first);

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
    opened(openDb(), f).pipe(slaOf(suite));

  /**
   * The child's sitting's beacon, which the browser repeats on one connection: measured warm, its
   * connection warmed by a beacon before it.
   */
  const beaconed = (child: string) =>
    opened(openPresenceDb(), (db) => beacon(db, child)).pipe(slaOf(suite));

  const taken = (test: string) => (child: string) => withDb((db) => take(db, child, test));

  const entered = (test: string) => (child: string) =>
    withDb((db) => Effect.andThen(take(db, child, test), start(db, child, fixture.first)));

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
      const connection = yield* installationConnection;
      const context = yield* Layer.build(
        gRuntime.DbLayer.make({
          ...connection,
          login: publisher,
          pool: { instances: 1, kind: "kept" },
        }),
      );

      yield* opened(
        Effect.provide(gRuntime.Db.open(publisher.roles.publisher, {}), context),
        (db) =>
          acceptedOrHeld(
            "publish",
            Effect.flatMap(publishInputOf(listed, db.workload, []), ({ input }) =>
              db.workload.publish.once(input),
            ),
          ),
      ).pipe(slaOf(publisher));
    }),
  );

  return {
    answer,
    answerPlaced,
    answeredUpTo,
    beaconed,
    drilled,
    entered,
    finish,
    finishThrough,
    fullPath,
    placed,
    placedFirst,
    present,
    publish,
    resumeAt,
    resumeLast,
    save,
    savedAll,
    start,
    startFirst,
    suspend,
    take,
    taken,
    withDb,
  } as const;
};

/**
 * The run: the actions measured at each of its scales, each its number of times, their records
 * appended to its file.
 */
interface Run {
  readonly only: readonly string[];
  readonly out: string;
  readonly populate: boolean;
  readonly repeats: number;
  readonly scales: readonly number[];
}

/**
 * The command line the run was given lacks a required option.
 */
class UsageRefused extends Schema.TaggedError<UsageRefused>()("UsageRefused", {
  usage: Schema.String,
}) {}

/**
 * `--only` names an action the run has none of.
 */
class UnknownAction extends Schema.TaggedError<UnknownAction>()("UnknownAction", {
  known: Schema.Array(Schema.String),
  names: Schema.Array(Schema.String),
}) {}

/**
 * The package's scratch folder: the ledger package's git-ignored `work/`, never the system's temp
 * folder; each run's package a folder of its own in it, removed when the run ends.
 */
const scratch = path.join(import.meta.dirname, "..", "work", "plan-budget");

/**
 * A client of the cluster, connected, and ended when the run's scope closes, whatever its outcome.
 *
 * @param config - The client's connection.
 * @returns The client.
 */
const clientOf = (config: ConstructorParameters<typeof Client>[0]) =>
  Effect.acquireRelease(
    Effect.promise(async () => {
      const client = new Client(config);
      await client.connect();

      return client;
    }),
    (client) => Effect.promise(() => client.end()),
  );

const program = (run: Run) =>
  Effect.scoped(
    Effect.gen(function* planBudget() {
      const { database, port, socket } = yield* Config.all({
        database: clusterDatabase,
        port: Config.Port("QTI_PIE_PG_PORT"),
        socket: Config.String("PLAN_BUDGET_SOCKET"),
      });
      const secrets = path.join(os.homedir(), ".local/var/plan-budget", database);
      const statistics = yield* clientOf({
        database: "postgres",
        host: socket,
        port,
        user: os.userInfo().username,
      });
      const admin = yield* clientOf({ database, host: socket, port, user: os.userInfo().username });
      const fs = yield* FileSystem.FileSystem;
      yield* fs.makeDirectory(scratch, { recursive: true });
      const packageDir = yield* fs.makeTempDirectoryScoped({
        directory: scratch,
        prefix: `${choiceLabel}-`,
      });
      writeChoicePackage(packageDir);
      const listed = yield* readPackageInMemory(PackageLocation.Directory({ path: packageDir }));
      const fixture = yield* fixtureOf;
      const {
        answer,
        answerPlaced,
        answeredUpTo,
        beaconed,
        drilled,
        entered,
        finish,
        finishThrough,
        fullPath,
        placed,
        placedFirst,
        present,
        publish,
        resumeAt,
        resumeLast,
        save,
        startFirst,
        start,
        suspend,
        take,
        taken,
        withDb,
        savedAll,
      } = scriptOf(listed, fixture);

      const layer = yield* layerOf;
      const actions: readonly StudentAction<
        | Effect.Services<ReturnType<typeof openDb>>
        | Effect.Services<ReturnType<typeof openPresenceDb>>
      >[] = [
        {
          barMs: actionBarMs,
          name: "start",
          prepare: (child) =>
            Effect.as(taken(stdTest)(child), cold(withDb((db) => start(db, child, fixture.first)))),
        },
        {
          barMs: actionBarMs,
          name: "present",
          prepare: (child) =>
            Effect.as(
              entered(stdTest)(child),
              cold(withDb((db) => present(db, child, fixture.second))),
            ),
        },
        {
          barMs: presentBarMs,
          name: "present-warm",
          prepare: (child) =>
            Effect.as(
              entered(stdTest)(child),
              warm(
                withDb((db) => present(db, child, fixture.second)),
                withDb((db) => present(db, child, fixture.third)),
              ),
            ),
        },
        {
          barMs: actionBarMs,
          name: "save",
          prepare: (child) =>
            Effect.as(
              entered(stdTest)(child),
              cold(withDb((db) => save(db, child, fixture.first, "C"))),
            ),
        },
        {
          barMs: actionBarMs,
          name: "answer",
          prepare: (child) =>
            Effect.as(
              entered(rateTest)(child),
              cold(withDb((db) => answer(db, child, fixture.first, "C"))),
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
                  Effect.andThen(take(db, child, stdTest), start(db, child, fixture.first)),
                  suspend(db, child),
                ),
              ),
              cold(withDb((db) => resumeAt(db, child, fixture.first))),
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
                withDb((db) => placedFirst(db, child)),
              ),
              ({ first, second }) => cold(withDb((db) => answerPlaced(db, child, first, second))),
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
                  Effect.andThen(take(db, child, partsTest), start(db, child, fixture.first)),
                  answeredUpTo(db, child, fixture.firstPartLast),
                ),
              ),
              cold(withDb((db) => answer(db, child, fixture.firstPartLast.item, "C"))),
            ),
        },
        {
          barMs: actionBarMs,
          name: "part-submit",
          prepare: (child) =>
            Effect.as(
              withDb((db) =>
                Effect.andThen(
                  Effect.andThen(take(db, child, partsTest), start(db, child, fixture.first)),
                  answeredUpTo(db, child, fixture.last),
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
                  Effect.andThen(take(db, child, partsSimTest), start(db, child, fixture.first)),
                  Effect.andThen(
                    save(db, child, fixture.first, "C"),
                    Effect.andThen(
                      present(db, child, fixture.second),
                      save(db, child, fixture.second, "A"),
                    ),
                  ),
                ),
              ),
              cold(withDb((db) => present(db, child, fixture.secondPartFirst))),
            ),
        },
        {
          barMs: actionBarMs,
          name: "part-resume",
          prepare: (child) =>
            Effect.as(
              withDb((db) =>
                Effect.andThen(
                  Effect.andThen(take(db, child, partsSimTest), start(db, child, fixture.first)),
                  Effect.andThen(
                    Effect.andThen(
                      save(db, child, fixture.first, "C"),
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
                  Effect.andThen(take(db, child, stdTest), start(db, child, fixture.first)),
                  savedAll(db, child),
                ),
              ),
              cold(withDb((db) => finish(db, child))),
            ),
        },
      ];
      const unknown = Arr.filter(
        run.only,
        (name) => !actions.some((action) => action.name === name),
      );
      if (Arr.isReadonlyArrayNonEmpty(unknown)) {
        return yield* new UnknownAction({ known: actions.map(({ name }) => name), names: unknown });
      }

      yield* publish;
      yield* Effect.logInfo(
        `${choiceLabel} (${nameHexOf(packageNameOf(listed))}) published, or held already`,
      );

      const verdicts = yield* measureActions(
        {
          actions: run.populate
            ? []
            : actions.filter(
                ({ name }) => Arr.isReadonlyArrayEmpty(run.only) || run.only.includes(name),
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
            loginRole: gRuntime.roleNameOf(suite, { kind: "prefixed", prefix: database }),
            statistics,
          },
          unitOf: (name) => name,
          unitsAt1x: 1894,
        },
        run.out,
      );

      for (const verdict of verdicts) {
        yield* Effect.logInfo(
          `${verdict.kind === "pass" ? "pass" : "FAIL"} ledger-result.${verdict.action}: ${verdict.kind === "fail" ? verdict.reasons.join("; ") : "within the bar at every scale, flat"} ${JSON.stringify(verdict.byScale)}`,
        );
      }

      if (verdicts.some(({ kind }) => kind === "fail")) {
        process.exitCode = 1;
      }
    }),
  );

/**
 * A positive integer as the command line writes it.
 */
const PositiveCount = Schema.NumberFromString.check(Schema.isInt(), Schema.isGreaterThan(0));

/**
 * The command line, decoded once: `--scales`, a list of positive integers; `--repeats`, one;
 * `--out`, the records' file; `--only`, the actions measured, every one where it names none; and
 * `--populate`, which seeds the scales and measures none.
 */
const runOf = Effect.gen(function* decodeRun() {
  const { only, out, populate, repeats, scales } = values;
  if (out === undefined || repeats === undefined || scales === undefined) {
    return yield* new UsageRefused({
      usage:
        "plan-budget.ts --scales <scale,…> --repeats <n> --out <records.jsonl> [--only <action,…>] [--populate]",
    });
  }

  return {
    only: only === undefined ? [] : only.split(","),
    out,
    populate: populate === true,
    repeats: yield* Schema.decodeUnknownEffect(PositiveCount)(repeats),
    scales: yield* Schema.decodeUnknownEffect(Schema.Array(PositiveCount))(scales.split(",")),
  } satisfies Run;
});

NodeRuntime.runMain(Effect.flatMap(runOf, program).pipe(Effect.provide(NodeServices.layer)));
