import { NavigationMode } from "@qti-pie/qti/qti/rosters.schema.ts";
import * as gSchema from "@bjornpagen/grizzle/schema";
import { type Declaration, layerName, levelOver } from "@qti-pie/qti/level.schema.ts"
import { catSessionLawsOf } from "#ledger/cat-session-laws.schema.ts"
import { gradedLawsOf } from "#ledger/graded-laws.schema.ts"
import { itemSessionsOf } from "#ledger/item-sessions.schema.ts"
import { named } from "#ledger/laws.schema.ts"
import type { LedgerLevel, AnyLearnerBinding } from "#ledger/ledger.schema.ts"
import { openPresentationsOf, partEndsOf } from "#ledger/part-ends.schema.ts"
import { applicationOperandRelationsOf } from "#ledger/operands.schema.ts"
import { resultRelationsOf } from "#ledger/results.schema.ts"
import { servableOf } from "#ledger/servable.schema.ts"
import { sessionAttemptsOf } from "#ledger/session-attempts.schema.ts"
import { sessionControlsOf } from "#ledger/session-control.schema.ts"
import { PartEndBy, asMicros, clockTop } from "#ledger/sittings.schema.ts";
import { testLawsOf } from "#ledger/test-laws.schema.ts"

/**
 * InFlightGrace: how long after a timed part's run-out a response may still arrive, by the
 * database's stamp, in microseconds, ten seconds. The database is the clock: what arrives by the
 * run-out and this grace is admitted, the latest save winning, and what arrives after it is
 * refused, so the end submits the latest save admitted (`#ledger/sitting-queries.schema.ts`, the close
 * rule); the browser's reading `given` (`BrowserReading`) is evidence and admits nothing.
 * allow-late-submission refuses "a candidate's response that is beyond the max-time" (Table
 * 7.40.3); a response the candidate made within it and still in flight is no such response, and the
 * grace bounds its flight. AlphaTest stamped a drill's final submit on its server a mean of 1.12 s
 * after the limit, on 24,266 clock-stopped drills in 60 days: 10.1 % within 0 s, 72.3 % 1 s, 15.1 %
 * 2 s, 2.5 % 3 to 10 s, and 92 more past 10 s (research/14 §3.6,
 * fastmath-evidence/overshoot.result.txt), so a database that took no grace would refuse the last
 * answer of most drills.
 *
 * @limitKind published
 * @owner AlphaTest's backend (trilogy-group/beyond-masterytrack-be 3a2119e9, app/backend/utils/cqpm.ts)
 * @unit microseconds
 * @scope each response to a member of a timed part whose time limits allow no late submission, arriving after the part's run-out
 * @constraint compile-time constant
 * @source https://github.com/trilogy-group/beyond-masterytrack-be/blob/3a2119e98419c5e04a9371bc8e0d9ee3c89a9a32/app/backend/utils/cqpm.ts#L146
 * @quote export const CQPM_WINDOW_GRACE_SECONDS = 10;
 * @verified 2026-11-22
 */
export const inFlightGraceMicros = 10_000_000n;

/**
 * The microseconds of one UTC day, which has no leap second on the database's clock.
 */
export const dayMicros = 86_400_000_000n;

export const LastBeacon = named(
  "Last beacon",
  gSchema.checkedRefinement("LastBeacon", gSchema.int8, (t) => gSchema.between(t, -1n, clockTop - 1n)),
);

export const PieceStart = named(
  "Piece start",
  gSchema.checkedRefinement("PieceStart", gSchema.int8, (t) => gSchema.between(t, 0n, 2n ** 63n - 1n)),
);

export const PieceEnd = named(
  "Piece end",
  gSchema.checkedRefinement("PieceEnd", gSchema.int8, (t) => gSchema.between(t, -(2n ** 63n), clockTop - 1n)),
);

/**
 * The delivery level over the ledger, above its derived item sessions (`#ledger/item-sessions.schema.ts`):
 * `${root}_sessions`, then `${root}_delivery` over it, so one factory serves every installation
 * that composes it.
 *
 * @param root The installation's root, which names its layers.
 * @param base The Ledger level, the installation's composition of qti-pie's levels below this
 *   one, carrying the application's type of a learner (`ledgerOf`'s `learner`).
 * @returns The Delivery level: its layer, and its relations by name, the levels' below it among
 *   them; `timedParts`, the query an application's own limits read, by name; and `declarations`, every layer and
 *   query the levels to it build, its own among them.
 */
export const deliveryOf = <const Root extends string, const Learner extends AnyLearnerBinding>(
  root: Root,
  base: LedgerLevel<Root, Learner>,
) => {
  const ledger = itemSessionsOf(root, base);
  const {
    AdaptivePoolItem,
    AdaptiveSection,
    CatSectionRequest,
    ItemRefTrait,
    MaxTime,
    MemberPlace,
    MinTime,
    PartBudget,
    PartClock,
    PartEnd,
    PartStretch,
    PartUnlimited,
    ResponseSnapshot,
    SnapshotGiven,
    Presence,
    PresenceLatest,
    PresenceSessionLast,
    RecordedItem,
    RecordedItemRef,
    TestMember,
    TestMoment,
    TestPart,
    TestPresented,
    TestRoot,
    UndeliverableTest,
    TestSession,
    TestSuspension,
    TestVisit,} = ledger.relations;

  /**
   * The timed parts that allow late submission, the Ledger's (`LatePart`).
   */
  const { LatePart, SittingMember, SittingPart } = ledger.relations;

  /**
   * A sitting's parts in turn and their ends, and the sitting's end, its last part's
   * (`#ledger/part-ends.schema.ts`).
   */
  const parts = partEndsOf(ledger);
  const { sittingEnds } = parts;

  /**
   * Each presentation made while its part was open (`#ledger/part-ends.schema.ts`): what the linear laws
   * read, so a presentation after its part's end is refused by "Ended part never presented" alone.
   */
  const openPresented = openPresentationsOf("openPresented", ledger);

  /**
   * Each item session's control, a member's from its test and an item stage's from its stage, and
   * whether it takes another attempt (`#ledger/session-control.schema.ts`).
   */
  const sessionControls = sessionControlsOf(ledger);

  /**
   * The test documents this runtime does not deliver, by their document. pantry judges every clause
   * that is its test's own text from the text at admission, one `UndeliverableTest` row a clause it
   * meets (pantry's `UndeliveredRule`): an undelivered element (selection, a pre-condition or
   * branch rule, a template default, test feedback, a stylesheet), a section ref or a section's
   * include, selection with replacement, an item ref that names no item, an adaptive section CAT
   * 1.0 does not admit or one in a part that is not linear and individual (reading
   * `cat-linear-individual`), a rubric block of a section (no page shows one: a test's and a part's
   * are served to a renderer by `openTestRubrics`, reading `section-rubric-display`), a
   * `qti-printed-variable` anywhere in the test (reading `outcome-once-at-sitting-end`), a time
   * limit on a section or item ref, a `min-time` or `max-time` out of its bounds (spec readings
   * `root-limit-multi-part`, `max-time-zero`, `min-time-floor`), an item-session control this
   * runtime does not keep (allow-skipping false, allow-comment true, max-attempts other than 0 or
   * 1, or validate-responses or unlimited attempts outside an individual part's item ref), an
   * ordering extended by an element, and a shuffling section that holds a section or a fixed item
   * ref (§5.98.1, §5.6.3). What reads another document stays here, each read at the test's own
   * package as its member's item ref's trait (pantry's `ItemRefTrait`, stored at the package's
   * founding, whichever package holds the item), so `DeliveredTest` stays a stored relation of the
   * sealed Package unit:
   *
   * - An item ref to an adaptive item, or to one with template processing, whose template values the
   *   take would draw;
   * - A pool item of an adaptive section (`AdaptivePoolItem`) whose response processing can await an
   *   evaluation: one holding an application of a recorded class (`RecordedApplication`, every
   *   `ApplicationDemand`'s, a handoff's among them), read as its pool ref's `RecordedItemRef` at
   *   the test's own package. A submission reports an item only once its attempt is processed, and
   *   no write yet claims the submission when the evaluation arrives, so the candidate would wait
   *   at the section for good (reading `cat-processed-before-submit`; the lift, the evaluation's
   *   write taking the engine's step, is docs/cat/open-questions.md's). The refusal keys on what
   *   the processing can await, never on an interaction's kind: a pool item that is machine-scored
   *   by its own processing is delivered whatever it holds.
   */
  const undeliveredTests = gSchema
    .query("undeliveredTests", ledger.layer)
    .rule((r) => {
      const { package: pkg, path } = r.vars({ undeliveredTest: UndeliverableTest }).undeliveredTest;

      return r.atom(UndeliverableTest, { package: pkg, path }).project({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = r.vars({ adaptiveRef: ItemRefTrait }).adaptiveRef;

      return r
        .atom(ItemRefTrait, { package: pkg, path, trait: "adaptive" })
        .project({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = r.vars({ templatedRef: ItemRefTrait }).templatedRef;

      return r
        .atom(ItemRefTrait, { package: pkg, path, trait: "templateProcessing" })
        .project({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = r.vars({ undeliveredTest: TestRoot }).undeliveredTest;
      const { start } = r.vars({ awaitingPoolItem: AdaptivePoolItem }).awaitingPoolItem;

      return r
        .atom(TestRoot, { package: pkg, path })
        .atom(AdaptivePoolItem, { package: pkg, path, start })
        .atom(RecordedItemRef, { package: pkg, path, start })
        .project({ package: pkg, path });
    });

  /**
   * Each `RecordedItemRef` (`#ledger/ledger.ts`) with the item its item ref names (pantry's
   * `TestMember`): what "Recorded at its item" holds to an item that holds an application of a
   * recorded class (`RecordedItem`).
   */
  const RecordedRefItem = gSchema.derivedRelation(
    "RecordedRefItem",
    (r) => {
      const { package: pkg, path, start } = r.vars({ statedRecorded: RecordedItemRef }).statedRecorded;
      const { document, itemPackage } = r.vars({ statedRecordedItem: TestMember }).statedRecordedItem;

      return r
        .atom(RecordedItemRef, { package: pkg, path, start })
        .atom(TestMember, { document, itemPackage, package: pkg, path, start })
        .project({ itemPackage, itemPath: document, package: pkg, path, start });
    },
  );

  const DeliveredTest = gSchema.derivedRelation(
    "DeliveredTest",
    (r) => {
      const { package: pkg, path } = r.vars({ test: TestRoot }).test;

      return r
        .atom(TestRoot, { package: pkg, path })
        .select(r.antijoin(undeliveredTests.bind({}), { package: pkg, path }))
        .project({ package: pkg, path });
    },
  );

  /**
   * Each presentation of a member, with the sitting's next moment after it, the instant its item
   * session stopped interacting: the candidate moved to another member, suspended the sitting, or
   * the part ended. A presentation with no moment after it is the one on screen now, whose span has
   * no end yet; it is read only from recorded instants, never the clock, so a read of a sitting is
   * a function of its facts.
   */
  const presentedSpans = gSchema.query("presentedSpans", ledger.layer).rule((r) => {
    const { child, stage, at, k, package: pkg, path } = r.vars({ spanPresented: TestPresented }).spanPresented;
    const { at: next } = r.vars({ spanNext: TestMoment }).spanNext;

    return r
      .atom(TestPresented, { at, child, k, package: pkg, path, stage })
      .atom(TestMoment, { at: next, child, stage })
      .select(gSchema.gt(next, at))
      .project({ at, child, end: r.min(next), k, package: pkg, path, stage });
  });

  /**
   * Each response snapshot of a sitting's item session, with its stage: a save or an attempt, the
   * candidate's or the end's.
   */
  const testSnapshots = gSchema.query("testSnapshots", ledger.layer).rule((r) => {
    const { child, package: pkg, path, stage, at } = r.vars({ testSnapshot: ResponseSnapshot }).testSnapshot;

    return r
      .atom(ResponseSnapshot, { at, child, package: pkg, path, stage })
      .atom(TestSession, { child, stage })
      .project({ at, child, package: pkg, path, stage });
  });

  const TestSnapshot = gSchema.derivedRelation("TestSnapshot", (r) => { const source = testSnapshots.bind({}); const { row } = r.vars({ row: source }); return r.atom(source, { at: row.at, child: row.child, package: row.package, path: row.path, stage: row.stage }).project({ at: row.at, child: row.child, package: row.package, path: row.path, stage: row.stage }) });

  /**
   * Each response snapshot of a sitting inside one of its candidate sessions, with that session's
   * `k` and the instant it began: at or after its beginning and, where it was suspended or the
   * sitting ended in it, at or before that. A snapshot's instant is its item session's clock and a
   * candidate session's the sitting's, so they compare as readings of one database clock (<=),
   * never as one clock's order; the end's attempts share the end's instant.
   */
  const sessionSnapshots = gSchema
    .query("sessionSnapshots", ledger.layer)
    .rule((r) => {
      const { child, stage, package: pkg, path, at } = r.vars({ openSnapshot: testSnapshots.bind({}) }).openSnapshot;
      const { k, at: began } = r.vars({ openVisit: TestVisit }).openVisit;

      return r
        .atom(testSnapshots.bind({}), { at, child, package: pkg, path, stage })
        .atom(TestVisit, { at: began, child, k, stage })
        .select(
          gSchema.and(gSchema.le(began, at),
          r.antijoin(TestSuspension, { child, k, stage }),
          r.antijoin(sittingEnds.bind({}), { child, stage })),
        )
        .project({ at, began, child, k, package: pkg, path, stage });
    })
    .rule((r) => {
      const { child, stage, package: pkg, path, at } = r.vars({ suspendedSnapshot: testSnapshots.bind({}) }).suspendedSnapshot;
      const { k, at: began } = r.vars({ suspendedVisit: TestVisit }).suspendedVisit;
      const { at: suspended } = r.vars({ suspension: TestSuspension }).suspension;

      return r
        .atom(testSnapshots.bind({}), { at, child, package: pkg, path, stage })
        .atom(TestVisit, { at: began, child, k, stage })
        .atom(TestSuspension, { at: suspended, child, k, stage })
        .select(gSchema.and(gSchema.le(began, at), gSchema.le(at, suspended)))
        .project({ at, began, child, k, package: pkg, path, stage });
    })
    .rule((r) => {
      const { child, stage, package: pkg, path, at } = r.vars({ endedSnapshot: testSnapshots.bind({}) }).endedSnapshot;
      const { k, at: began } = r.vars({ endedVisit: TestVisit }).endedVisit;
      const { at: end } = r.vars({ end: sittingEnds.bind({}) }).end;

      return r
        .atom(testSnapshots.bind({}), { at, child, package: pkg, path, stage })
        .atom(TestVisit, { at: began, child, k, stage })
        .atom(sittingEnds.bind({}), { at: end, child, k, stage })
        .select(gSchema.and(gSchema.le(began, at), gSchema.le(at, end)))
        .project({ at, began, child, k, package: pkg, path, stage });
    });

  const SessionSnapshot = gSchema.derivedRelation("SessionSnapshot", (r) => { const source = sessionSnapshots.bind({}); const { row } = r.vars({ row: source }); return r.atom(source, { at: row.at, began: row.began, child: row.child, k: row.k, package: row.package, path: row.path, stage: row.stage }).project({ at: row.at, began: row.began, child: row.child, k: row.k, package: row.package, path: row.path, stage: row.stage }) });

  /**
   * Each candidate session's last sign of presence, by its instant in microseconds on the
   * database's clock: the last sign of its last presence window ({@link PresenceSessionLast}, one
   * microsecond before the window's end, a window being `[first, last + 1 µs)`), or its start where
   * it holds none, two key probes. Every sign of presence takes one rule (a beacon, an entry, a
   * resumption, a presentation, a save and an answer, `#ledger/sitting-programs.schema.ts` presenceAt),
   * and a window lies in its session ("Window in its session"). A session is charged up to its last
   * sign: the time after it, a closed tab's or a lost connection's, is no time the candidate used
   * (H10), and an end is no sign, so an administration's end of an abandoned sitting charges
   * nothing past the candidate's last sign.
   */
  const lastPresences = gSchema
    .query("lastPresences", ledger.layer)
    .rule((r) => {
      const { child, stage, k } = r.vars({ signedVisit: TestVisit }).signedVisit;
      const { n } = r.vars({ signedSessionLast: PresenceSessionLast }).signedSessionLast;
      const { during } = r.vars({ signedLastWindow: Presence }).signedLastWindow;

      return r
        .atom(TestVisit, { child, k, stage })
        .atom(PresenceSessionLast, { child, k, n, stage })
        .atom(Presence, { child, during, n, stage })
        .project({
          at: gSchema.cast(gSchema.int8, gSchema.sub(gSchema.upper(during), 1n)),
          child,
          k,
          stage,
        });
    })
    .rule((r) => {
      const { child, stage, k, at } = r.vars({ unsignedVisit: TestVisit }).unsignedVisit;

      return r
        .atom(TestVisit, { at, child, k, stage })
        .select(r.antijoin(PresenceSessionLast, { child, k, stage }))
        .project({ at: at, child, k, stage });
    });

  /**
   * Each member's part, by its test and its item, its package and its document, as distinct values,
   * which a fold binds whole: a test names an item once (pantry's TestMember).
   */
  const memberParts = gSchema.query("memberParts", ledger.layer).rule((r) => {
    const { document, itemPackage, package: pkg, part, path } = r.vars({ memberPart: SittingMember }).memberPart;

    return r
      .atom(TestMember, { document, itemPackage, package: pkg, part, path })
      .project({ document, itemPackage, package: pkg, part, path });
  });

  /**
   * Each timed part of a test, by its place `part`, with the `max-time` it is timed by, in seconds:
   * its own (Table 7.40: "Parents: AssessmentItemRef, AssessmentSection, AssessmentTest,
   * TestPart"), or its test's where its test states one, which a delivered test does only where it
   * has one part ({@link undeliveredTests}), so the root's limit times the same span: "the time
   * limits relate to the durations of all the item sessions plus any other time spent navigating
   * that part of the test" (§7.40).
   */
  const timedParts = gSchema
    .query("timedParts", ledger.layer)
    .rule((r) => {
      const { package: pkg, path, start: part } = r.vars({ ownLimitPart: TestPart }).ownLimitPart;
      const { seconds } = r.vars({ ownLimit: MaxTime }).ownLimit;

      return r
        .atom(TestPart, { package: pkg, path, start: part })
        .atom(MaxTime, { package: pkg, path, scope: part, seconds })
        .project({ package: pkg, part, path, seconds });
    })
    .rule((r) => {
      const { package: pkg, path, start: part } = r.vars({ rootLimitPart: TestPart }).rootLimitPart;
      const { start: testRoot } = r.vars({ rootLimitTest: TestRoot }).rootLimitTest;
      const { seconds } = r.vars({ rootLimit: MaxTime }).rootLimit;

      return r
        .atom(TestPart, { package: pkg, path, start: part })
        .atom(TestRoot, { package: pkg, path, start: testRoot })
        .atom(MaxTime, { package: pkg, path, scope: testRoot, seconds })
        .project({ package: pkg, part, path, seconds });
    });

  /**
   * Each timed part of a sitting's test ({@link timedParts}), by the sitting and the part's place,
   * with its `max-time` in seconds.
   */
  const timedSittingParts = gSchema.query("timedSittingParts", ledger.layer).rule((r) => {
    const { child, stage, package: pkg, path } = r.vars({ timedSitting: TestSession }).timedSitting;
    const { part, seconds } = r.vars({ timedSittingPart: timedParts.bind({}) }).timedSittingPart;

    return r
      .atom(TestSession, { child, package: pkg, path, stage })
      .atom(timedParts.bind({}), { package: pkg, part, path, seconds })
      .project({ child, part, seconds, stage });
  });

  const TimedSittingPart = gSchema.derivedRelation("TimedSittingPart", (r) => { const source = timedSittingParts.bind({}); const { row } = r.vars({ row: source }); return r.atom(source, { child: row.child, part: row.part, seconds: row.seconds, stage: row.stage }).project({ child: row.child, part: row.part, seconds: row.seconds, stage: row.stage }) });

  /**
   * Each part of a test with a minimum time, by its place, with the `min-time` that bounds it, in
   * seconds, as {@link timedParts} reads `max-time`: its own, or its test's where the test has one
   * part ("This is the minimum duration, in seconds, allocated to the test", Table 7.40.1). A
   * part's minimum is the standard time, never scaled: a candidate's additional testing time
   * extends the maximum alone (AfA PNP 3.0 Table 4.1.20; spec reading `min-time-floor`).
   */
  const minimumParts = gSchema
    .query("minimumParts", ledger.layer)
    .rule((r) => {
      const { package: pkg, path, start: part } = r.vars({ ownMinimumPart: TestPart }).ownMinimumPart;
      const { seconds } = r.vars({ ownMinimum: MinTime }).ownMinimum;

      return r
        .atom(TestPart, { package: pkg, path, start: part })
        .atom(MinTime, { package: pkg, path, scope: part, seconds })
        .project({ package: pkg, part, path, seconds });
    })
    .rule((r) => {
      const { package: pkg, path, start: part } = r.vars({ rootMinimumPart: TestPart }).rootMinimumPart;
      const { start: testRoot } = r.vars({ rootMinimumTest: TestRoot }).rootMinimumTest;
      const { seconds } = r.vars({ rootMinimum: MinTime }).rootMinimum;

      return r
        .atom(TestPart, { package: pkg, path, start: part })
        .atom(TestRoot, { package: pkg, path, start: testRoot })
        .atom(MinTime, { package: pkg, path, scope: testRoot, seconds })
        .project({ package: pkg, part, path, seconds });
    });

  /**
   * PartMinimum: each sitting's part with a minimum time, in microseconds, its `min-time` exactly
   * ({@link minimumParts}), its own or, in a test of one part, its test's, one of the two, since a
   * delivered test states time limits on its root or on its part, never both: the counted time
   * below which the candidate cannot end the part ("Ended past its minimum"). Its rows are keyed by
   * the part, which the fold proves (grizzle keys a derived relation by what its definition proves,
   * and a union of the two scopes proves none), each folding the one `min-time` its part has.
   */
  const sittingMinimums = gSchema.query("sittingMinimums", ledger.layer).rule((r) => {
    const { child, stage, package: pkg, path } = r.vars({ minimumSitting: TestSession }).minimumSitting;
    const { part, seconds } = r.vars({ minimumPart: minimumParts.bind({}) }).minimumPart;

    return r
      .atom(TestSession, { child, package: pkg, path, stage })
      .atom(minimumParts.bind({}), { package: pkg, part, path, seconds })
      .project({
        child,
        micros: r.max(gSchema.mul(gSchema.cast(gSchema.numeric, seconds), 1_000_000n)),
        part,
        stage,
      });
  });

  // PENDING(N-SURFACE inferred heads, Tue 16:00Z): sittingMinimums.micros computed, refused GZ0108 until then.
  const PartMinimum = gSchema.derivedRelation("PartMinimum", (r) => { const source = sittingMinimums.bind({}); const { row } = r.vars({ row: source }); return r.atom(source, { child: row.child, micros: row.micros, part: row.part, stage: row.stage }).project({ child: row.child, micros: row.micros, part: row.part, stage: row.stage }) });

  /** The rules of PartAllowance, one per arm of its union. */
const PartAllowanceRules = gSchema
      .query("PartAllowanceRules", ledger.layer)
      .rule((r) => {
        const { child, stage, part } = r.vars({ budgetAllowance: PartBudget }).budgetAllowance;

        return r.atom(PartBudget, { child, part, stage }).project({ child, part, stage });
      })
      .rule((r) => {
        const { child, stage, part } = r.vars({ unlimitedAllowance: PartUnlimited }).unlimitedAllowance;

        return r.atom(PartUnlimited, { child, part, stage }).project({ child, part, stage });
      })

/**
   * Each sitting's part the application stated an allowance of: its applied limit (`PartBudget`)
   * or the candidate's unlimited time (`PartUnlimited`), by the sitting and the part's place.
   */
  const PartAllowance = gSchema.derivedRelation("PartAllowance", (r) => { const source = PartAllowanceRules.bind({}); const { row } = r.vars({ row: source }); return r.atom(source, { child: row.child, part: row.part, stage: row.stage }).project({ child: row.child, part: row.part, stage: row.stage }) });

  /**
   * Each sitting's part with both an applied limit and the unlimited grant, which "One budget a
   * part" refuses: AfA PNP 3.0 Table 5.6, "Only one of the available options can be selected".
   */
  const BudgetTwice = gSchema.derivedRelation(
    "BudgetTwice",
    (r) => {
      const { child, stage, part, micros } = r.vars({ twiceBudget: PartBudget }).twiceBudget;

      return r
        .atom(PartBudget, { child, micros, part, stage })
        .atom(PartUnlimited, { child, part, stage })
        .project({ child, micros, part, stage });
    },
  );

  /**
   * Each timed part's applied limit beside its `max-time` in microseconds: additional testing time
   * is time "the user will be allowed" in addition (AfA PNP 3.0 Table 4.1.20), so the limit is
   * never below it.
   */
  // PENDING(N-SURFACE inferred heads, Tue 16:00Z): BudgetFloor.floor computed, refused GZ0108 until then.
  const BudgetFloor = gSchema.derivedRelation(
    "BudgetFloor",
    (r) => {
      const { child, stage, part, micros } = r.vars({ flooredBudget: PartBudget }).flooredBudget;
      const { seconds } = r.vars({ flooredLimit: timedSittingParts.bind({}) }).flooredLimit;

      return r
        .atom(PartBudget, { child, micros, part, stage })
        .atom(timedSittingParts.bind({}), { child, part, seconds, stage })
        .project({
          child,
          floor: gSchema.mul(gSchema.cast(gSchema.numeric, seconds), 1_000_000n),
          micros,
          part,
          stage,
        });
    },
  );

  /**
   * Each ended part's stop, the instant its clock stops, in microseconds on the database's clock:
   * its end (`PartEnd.at`), or, where a sign of presence committed before the end read a later
   * instant (a sign is stamped by no clock, so a call that began after the end's may commit before
   * it), that sign's (`PartEnd.reach`, one past it). So every sign committed before an end lies by
   * its part's stop, and none after it lies before it: a sign committed after the end sees it, and
   * its reading is clamped to the next part's start (`#ledger/sitting-programs.schema.ts` presenceAt).
   * One probe of the end by its key.
   */
  const partStops = gSchema.query("partStops", ledger.layer).rule((r) => {
    const { child, stage, part, at, reach } = r.vars({ stoppedEnd: PartEnd }).stoppedEnd;

    return r.atom(PartEnd, { at, child, part, reach, stage }).project({
      at: gSchema.cast(gSchema.int8, gSchema.greatest(at, gSchema.cast(gSchema.int8, gSchema.sub(reach, 1n)))),
      child,
      part,
      stage,
    });
  });

  /**
   * {@link partStops} as a relation: where each ended part's clock stops, which its pieces, the
   * next part's start, the clock's laws and the beacon read by the part's key.
   */
  const PartStop = gSchema.derivedRelation("PartStop", (r) => { const source = partStops.bind({}); const { row } = r.vars({ row: source }); return r.atom(source, { at: row.at, child: row.child, part: row.part, stage: row.stage }).project({ at: row.at, child: row.child, part: row.part, stage: row.stage }) });

  /**
   * Each part's start, the instant its clock starts, in microseconds on the database's clock: the
   * first part's at the sitting's first candidate session, and each later part's at the stop of the
   * part before it ({@link PartStop}), since parts are one sequence with nothing between them
   * (§5.98). A part not yet entered has none. Its rules read the test's parts, a few per test, and
   * each part's stop by its key.
   */
  const partStarts = gSchema
    .query("partStarts", ledger.layer)
    .rule((r) => {
      const { child, stage, package: pkg, path } = r.vars({ firstPartSitting: TestSession }).firstPartSitting;
      const { start: part } = r.vars({ firstPart: TestPart }).firstPart;
      const { at } = r.vars({ firstPartVisit: TestVisit }).firstPartVisit;

      return r
        .atom(TestSession, { child, package: pkg, path, stage })
        .atom(TestPart, { package: pkg, path, start: part })
        .atom(TestVisit, { at, child, k: 0n, stage })
        .select(r.antijoin(parts.priorParts.bind({}), { package: pkg, part, path }))
        .project({ at: at, child, part, stage });
    })
    .rule((r) => {
      const { child, stage, package: pkg, path } = r.vars({ laterPartSitting: TestSession }).laterPartSitting;
      const { part, prior } = r.vars({ laterPart: parts.priorParts.bind({}) }).laterPart;
      const { at } = r.vars({ priorPartStop: partStops.bind({}) }).priorPartStop;

      return r
        .atom(TestSession, { child, package: pkg, path, stage })
        .atom(parts.priorParts.bind({}), { package: pkg, part, path, prior })
        .atom(partStops.bind({}), { at, child, part: prior, stage })
        .project({ at, child, part, stage });
    });

  /**
   * {@link partStarts} as a relation: what the beacon reads the open part's start from
   * (`#ledger/sitting-programs.schema.ts` beaconTest), and the part clock's laws and readers.
   */
  const PartStart = gSchema.derivedRelation("PartStart", (r) => { const source = partStarts.bind({}); const { row } = r.vars({ row: source }); return r.atom(source, { at: row.at, child: row.child, part: row.part, stage: row.stage }).project({ at: row.at, child: row.child, part: row.part, stage: row.stage }) });

  /**
   * Each piece of a part's on-screen time, in microseconds on the database's clock: a presence
   * window of its sitting ({@link Presence}, from its first sign of presence to its last) cut to
   * the part's span, from its start ({@link partStarts}) to its stop ({@link partStops}), or, while
   * it is open, to the window's last sign. Time the candidate was away, the tab hidden or closed,
   * the connection lost, lies in no window, so no piece holds it: a part's time is the time it was
   * in front of the candidate (QTI counts "the durations of all the item sessions plus any other
   * time spent navigating that part of the test", §7.40, a navigation screen's time among it; spec
   * reading `part-time-on-screen`). The definition the stored clock is held to ({@link
   * OnScreenTime}).
   */
  const partPieces = gSchema
    .query("partPieces", ledger.layer)
    .rule((r) => {
      const { at: start, child, part, stage } = r.vars({ openPieceStart: partStarts.bind({}) }).openPieceStart;
      const { during } = r.vars({ openPieceWindow: Presence }).openPieceWindow;
      const from = gSchema.cast(gSchema.int8, gSchema.greatest(gSchema.lower(during), start));
      const to = gSchema.cast(gSchema.int8, gSchema.sub(gSchema.upper(during), 1n));

      return r
        .atom(partStarts.bind({}), { at: start, child, part, stage })
        .atom(Presence, { child, during, stage })
        .select(gSchema.and(r.antijoin(PartEnd, { child, part, stage }), gSchema.lt(from, to)))
        .project({ child, during, from, part, stage, to });
    })
    .rule((r) => {
      const { at: start, child, part, stage } = r.vars({ endedPieceStart: partStarts.bind({}) }).endedPieceStart;
      const { at: ended } = r.vars({ endedPieceStop: partStops.bind({}) }).endedPieceStop;
      const { during } = r.vars({ endedPieceWindow: Presence }).endedPieceWindow;
      const from = gSchema.cast(gSchema.int8, gSchema.greatest(gSchema.lower(during), start));
      const to = gSchema.least(
        gSchema.cast(gSchema.int8, gSchema.sub(gSchema.upper(during), 1n)),
        ended,
      );

      return r
        .atom(partStarts.bind({}), { at: start, child, part, stage })
        .atom(partStops.bind({}), { at: ended, child, part, stage })
        .atom(Presence, { child, during, stage })
        .select(gSchema.lt(from, to))
        .project({ child, during, from, part, stage, to });
    });

  /**
   * PieceThrough: each piece of a part's on-screen time ({@link partPieces}) with the part's time
   * through it, `through`, the sum of the part's pieces whose start is at or before its own. Its own
   * derived relation, the grouped sum {@link OnScreenRunOut} reads (formerly a rule interior stage).
   */
  // PENDING(N-SURFACE inferred heads, Tue 16:00Z): PieceThrough.through computed, refused GZ0108 until then.
  const PieceThrough = gSchema.derivedRelation("PieceThrough", (r) => {
    const partPiecesRows = partPieces.bind({});
    const { child, stage, part, during, from, to } = r.vars({ throughPiece: partPiecesRows }).throughPiece;
    const earlier = r.vars({ earlierPiece: partPiecesRows }).earlierPiece;

    return r
      .atom(partPiecesRows, { child, during, from, part, stage, to })
      .atom(partPiecesRows, { child, during: earlier.during, from: earlier.from, part, stage, to: earlier.to })
      .select(gSchema.le(earlier.from, from))
      .project({
        child,
        during,
        from,
        part,
        stage,
        through: r.sum(gSchema.cast(gSchema.numeric, gSchema.sub(gSchema.cast(gSchema.int8, earlier.to), gSchema.cast(gSchema.int8, earlier.from)))),
        to,
      });
  });

  /**
   * OnScreenTime: each part's on-screen time so far, in microseconds, the sum of its pieces ({@link
   * partPieces}): an ended part's to its stop, an open part's to its last sign of presence. A part
   * with no piece, entered and never on screen, has none: it counted nothing. The definition of a
   * part's counted time, linear in the sitting's windows, which no program and no law reads: the
   * stored clock ({@link PartClock}) is held equal to it up to the part's limit by laws of a few
   * key probes a write ("Clock on screen", "Banked time", "Stretches in turn", "Windows in turn":
   * each stretch is its window's cut to the part, no window credits the part before, between or
   * after them, and a part with none has no credited window), its run-out to {@link OnScreenRunOut}
   * always, and every reader reads the clock, one key probe. A part whose time ran out banks no
   * further stretch, so past the limit the clock stays at it while this definition grows.
   */
  // PENDING(N-SURFACE inferred heads, Tue 16:00Z): OnScreenTime.micros computed, refused GZ0108 until then.
  const OnScreenTime = gSchema.derivedRelation(
    "OnScreenTime",
    (r) => {
      const { child, stage, part, during, from, to } = r.vars({ countedPiece: partPieces.bind({}) }).countedPiece;

      return r
        .atom(partPieces.bind({}), { child, during, from, part, stage, to })
        .project({ child, micros: r.sum(gSchema.sub(to, from)), part, stage });
    },
  );

  /**
   * OnScreenRunOut: each timed part whose on-screen time ({@link OnScreenTime}) reached its applied
   * limit, at the instant it did, in microseconds on the database's clock, the piece ({@link
   * PieceThrough}) where the part's time first reaches the limit: the sum of the pieces before it,
   * `before`, below the limit, and `through` it at or above. The
   * definition of a part's run-out, which no program and no law reads ({@link PartRunOut} is the
   * clock's, one key probe).
   */
  // PENDING(N-SURFACE inferred heads, Tue 16:00Z): OnScreenRunOut.at computed, refused GZ0108 until then.
  const OnScreenRunOut = gSchema.derivedRelation(
    "OnScreenRunOut",
    (r) => {
      const { child, stage, part, during, from, to, through } = r.vars({ runOutPiece: PieceThrough }).runOutPiece;
      const { micros } = r.vars({ runOutBudget: PartBudget }).runOutBudget;
      const before = gSchema.sub(through, gSchema.cast(gSchema.numeric, gSchema.sub(to, from)));

      return r
        .atom(PieceThrough, { child, during, from, part, stage, through, to })
        .atom(PartBudget, { child, micros, part, stage })
        .select(gSchema.and(gSchema.lt(before, micros), gSchema.le(micros, through)))
        .project({
          at: gSchema.add(gSchema.cast(gSchema.numeric, from), gSchema.sub(micros, before)),
          child,
          part,
          stage,
        });
    },
  );

  /**
   * PartRunOut: each timed part whose clock reached its applied limit, at the instant it did, in
   * microseconds on the database's clock: the part ends there "by time", a fact derived at every
   * read, written by no timer. The clock is rolled only below its limit ("Rolled below its
   * budget"), so the run-out lies in its current stretch, `during`, and is one key probe of the
   * clock and its budget: the stretch's first microsecond and the time the limit had left after
   * the earlier stretches, `banked`. The beacon never changes a clock that ran out, so the instant
   * stands once known.
   */
  const clockRunOuts = gSchema.query("clockRunOuts", ledger.layer).rule((r) => {
    const { child, stage, part, banked, during } = r.vars({ runOutClock: PartClock }).runOutClock;
    const { micros } = r.vars({ runOutClockBudget: PartBudget }).runOutClockBudget;
    const lower = gSchema.lower(during);
    const last = gSchema.sub(gSchema.upper(during), 1n);

    return r
      .atom(PartClock, { banked, child, during, part, stage })
      .atom(PartBudget, { child, micros, part, stage })
      .select(
        gSchema.le(
          micros,
          gSchema.add(banked, gSchema.cast(gSchema.numeric, gSchema.sub(last, lower))),
        ),
      )
      .project({
        at: gSchema.add(
          gSchema.cast(gSchema.numeric, lower),
          gSchema.sub(micros, banked),
        ),
        child,
        part,
        stage,
      });
  });

  // PENDING(N-SURFACE inferred heads, Tue 16:00Z): clockRunOuts.at computed, refused GZ0108 until then.
  const PartRunOut = gSchema.derivedRelation("PartRunOut", (r) => { const source = clockRunOuts.bind({}); const { row } = r.vars({ row: source }); return r.atom(source, { at: row.at, child: row.child, part: row.part, stage: row.stage }).project({ at: row.at, child: row.child, part: row.part, stage: row.stage }) });

  /**
   * Each sitting's latest window ({@link PresenceLatest}) beside a window past it: none stands, so
   * the latest is the window of the greatest ordinal, the one a sign grows or is stale against.
   * Driven by the latest window, one row a sitting, and one probe of the window whose `prior`, the
   * ordinal before its own, is the latest's, so the window past it is a probe of a stored field by
   * construction, never a filter over the sitting's windows.
   */
  const PastLatest = gSchema.derivedRelation(
    "PastLatest",
    (r) => {
      const { child, stage, n } = r.vars({ pastLatest: PresenceLatest }).pastLatest;
      const { prior } = r.vars({ pastWindow: Presence }).pastWindow;

      return r
        .atom(PresenceLatest, { child, n, stage })
        .atom(Presence, { child, prior, stage })
        .select(gSchema.eq(n, prior))
        .project({ child, n, stage });
    },
  );

  /**
   * Each part's end beside the window it recorded ({@link PartEnd}'s `window`): the presence's
   * reach the end recorded beside that window's first sign and its end. "End at a window" holds
   * the reach inside the window, past its first sign and at most its end, which a later sign in it
   * may grow. Driven by the sitting's part ends, one row a part, each a key probe.
   */
  const EndReach = gSchema.derivedRelation(
    "EndReach",
    (r) => {
      const { child, part, reach, stage, window } = r.vars({ reachedEnd: PartEnd }).reachedEnd;
      const { end, from } = r.vars({ reachedWindow: Presence }).reachedWindow;

      return r
        .atom(PartEnd, { child, part, reach, stage, window })
        .atom(Presence, { child, end, from, n: window, stage })
        .project({
          child,
          end: end,
          from: from,
          part,
          reach: reach,
          stage,
        });
    },
  );

  /**
   * Each suspended candidate session beside its last window ({@link PresenceSessionLast}): the
   * suspension's instant beside the window's last sign. "Window in its session" holds the window
   * at or before the suspension, so no window spans a suspension (QTI 3.0.1 §2.2.2.2: a session's
   * duration excludes "any time the session was in the suspended state"); the windows run in turn,
   * so the session's last is its latest. Driven by the sitting's suspensions, one row a session it
   * suspended, each two key probes.
   */
  const WindowSuspension = gSchema.derivedRelation(
    "WindowSuspension",
    (r) => {
      const { at: suspended, child, k, stage } = r.vars({ windowSuspension: TestSuspension }).windowSuspension;
      const { n } = r.vars({ suspendedSessionLast: PresenceSessionLast }).suspendedSessionLast;
      const { during } = r.vars({ suspendedSessionWindow: Presence }).suspendedSessionWindow;

      return r
        .atom(TestSuspension, { at: suspended, child, k, stage })
        .atom(PresenceSessionLast, { child, k, n, stage })
        .atom(Presence, { child, during, n, stage })
        .project({
          child,
          k,
          last: gSchema.cast(gSchema.int8, gSchema.sub(gSchema.upper(during), 1n)),
          stage,
          suspended: suspended,
        });
    },
  );

  /**
   * Each part's anchor: the latest window of its sitting when it started, by its ordinal, the one
   * window a sign committed before its start may have reached past it in. The first part's is the
   * sitting's first window, which the start's own sign opens at the part's start; a later part's
   * the window its predecessor's end recorded (`PartEnd.window`). Every window after the anchor
   * opened after the part's start, and every window before it ended before the start.
   */
  const partAnchors = gSchema
    .query("partAnchors", ledger.layer)
    .rule((r) => {
      const { child, stage, package: pkg, path } = r.vars({ anchoredSitting: TestSession }).anchoredSitting;
      const { start: part } = r.vars({ anchoredFirstPart: TestPart }).anchoredFirstPart;

      return r
        .atom(TestSession, { child, package: pkg, path, stage })
        .atom(TestPart, { package: pkg, path, start: part })
        .atom(TestVisit, { child, k: 0n, stage })
        .select(r.antijoin(parts.priorParts.bind({}), { package: pkg, part, path }))
        .project({ child, part, stage, window: gSchema.natural.of(0n) });
    })
    .rule((r) => {
      const { child, stage, package: pkg, path } = r.vars({ anchoredLaterSitting: TestSession }).anchoredLaterSitting;
      const { part, prior } = r.vars({ anchoredLaterPart: parts.priorParts.bind({}) }).anchoredLaterPart;
      const { window } = r.vars({ anchoredPriorEnd: PartEnd }).anchoredPriorEnd;

      return r
        .atom(TestSession, { child, package: pkg, path, stage })
        .atom(parts.priorParts.bind({}), { package: pkg, part, path, prior })
        .atom(PartEnd, { child, part: prior, stage, window })
        .project({ child, part, stage, window });
    });

  /**
   * Each part clock past its first stretch ({@link PartClock}), beside its last stretch before the
   * current one ({@link PartStretch}): `banked`, the time the clock holds before its current
   * stretch, beside `reached`, the earlier stretch's banked time and its own credit; and the
   * clock's window beside the earlier stretch's. The clock generates the place before its own
   * (`prior`), so the earlier stretch is one probe of its key by construction.
   */
  const ClockStep = gSchema.derivedRelation(
    "ClockStep",
    (r) => {
      const {
        child,
        stage,
        part,
        n,
        banked,
        prior: before,
        window,
      } = r.vars({ steppedClock: PartClock }).steppedClock;
      const prior = r.vars({ clockPriorStretch: PartStretch }).clockPriorStretch;

      return r
        .atom(PartClock, { banked, child, n, part, prior: before, stage, window })
        .atom(PartStretch, {
          child,
          n: before,
          part,
          reached: prior.reached,
          stage,
          window: prior.window,
        })
        .select(gSchema.gt(n, 0n))
        .project({
          banked,
          child,
          part,
          priorWindow: prior.window,
          reached: prior.reached,
          stage,
          window,
        });
    },
  );

  /**
   * Each part clock beside a stretch of its own place, `n`: none stands, so with the stretches
   * gapless from 0 ("Stretches in turn") a clock's stretches are exactly 0 to `n` - 1. Judged at
   * the part, one probe by the clock's key.
   */
  const ClockAhead = gSchema.derivedRelation(
    "ClockAhead",
    (r) => {
      const { child, stage, part, n } = r.vars({ aheadClock: PartClock }).aheadClock;

      return r
        .atom(PartClock, { child, n, part, stage })
        .atom(PartStretch, { child, n, part, stage })
        .project({ child, n, part, stage });
    },
  );

  /** The rules of ClockReach, one per arm of its union. */
const ClockReachRules = gSchema
      .query("ClockReachRules", ledger.layer)
      .rule((r) => {
        const { child, stage, part, during, window: n } = r.vars({ openReachClock: PartClock }).openReachClock;
        const { during: window } = r.vars({ openReachWindow: Presence }).openReachWindow;
        const { at: start } = r.vars({ openReachStart: partStarts.bind({}) }).openReachStart;

        return r
          .atom(PartClock, { child, during, part, stage, window: n })
          .atom(Presence, { child, during: window, n, stage })
          .atom(partStarts.bind({}), { at: start, child, part, stage })
          .select(r.antijoin(PartEnd, { child, part, stage }))
          .project({
            child,
            from: gSchema.greatest(gSchema.lower(window), start),
            lower: gSchema.lower(during),
            part,
            stage,
            to: gSchema.upper(window),
            upper: gSchema.upper(during),
          });
      })
      .rule((r) => {
        const { child, stage, part, during, window: n } = r.vars({ endedReachClock: PartClock }).endedReachClock;
        const { during: window } = r.vars({ endedReachWindow: Presence }).endedReachWindow;
        const { at: start } = r.vars({ endedReachStart: partStarts.bind({}) }).endedReachStart;
        const { at: stop } = r.vars({ endedReachStop: partStops.bind({}) }).endedReachStop;

        return r
          .atom(PartClock, { child, during, part, stage, window: n })
          .atom(Presence, { child, during: window, n, stage })
          .atom(partStarts.bind({}), { at: start, child, part, stage })
          .atom(partStops.bind({}), { at: stop, child, part, stage })
          .project({
            child,
            from: gSchema.greatest(gSchema.lower(window), start),
            lower: gSchema.lower(during),
            part,
            stage,
            to: gSchema.least(
              gSchema.upper(window),
              gSchema.cond(gSchema.between(gSchema.add(stop, 1n), 0n, clockTop), gSchema.cast(gSchema.int8, (gSchema.add(stop, 1n))), stop),
            ),
            upper: gSchema.upper(during),
          });
      })

/**
   * Each part clock's current stretch ({@link PartClock}) beside its window ({@link Presence}, by
   * the ordinal it names): `lower` and `upper`, its ends, beside `from` and `to`, the window cut
   * to the part, from the later of the window's first sign and the part's start ({@link
   * PartStart}) to the window's end, or, for an ended part, to the earlier of it and one past the
   * part's stop ({@link PartStop}). "Clock on screen" holds them equal, so the current stretch is
   * exactly its window's piece of the part ({@link partPieces}). Keyed probes of the window, the
   * start and the stop.
   */
  // PENDING(N-SURFACE inferred heads, Tue 16:00Z): ClockReachRules.lower, ClockReachRules.to, ClockReachRules.upper computed, refused GZ0108 until then.
  const ClockReach = gSchema.derivedRelation("ClockReach", (r) => { const source = ClockReachRules.bind({}); const { row } = r.vars({ row: source }); return r.atom(source, { child: row.child, from: row.from, lower: row.lower, part: row.part, stage: row.stage, to: row.to, upper: row.upper }).project({ child: row.child, from: row.from, lower: row.lower, part: row.part, stage: row.stage, to: row.to, upper: row.upper }) });

  /**
   * Each part's first earlier stretch ({@link PartStretch} at 0) beside its window, as {@link
   * ClockReach}: its first microsecond beside the window's cut to the part, the later of the
   * window's first sign and the part's start. A stretch ends at its window's end, and a later one
   * starts at its window's first sign, each held by a containment of their fields into the window
   * ("Clock on screen", `#ledger/sittings.ts`): a stretch is banked only when the clock rolls into
   * a later window while its part is open, so its window had ended, and a window after the part's
   * first stretch opened after the part's start, a sign's reading never before the open part's
   * start. Driven by the sitting's part starts, one row a started part, each a few key probes.
   */
  // PENDING(N-SURFACE inferred heads, Tue 16:00Z): StretchReach.lower computed, refused GZ0108 until then.
  const StretchReach = gSchema.derivedRelation(
    "StretchReach",
    (r) => {
      const { at: start, child, part, stage } = r.vars({ reachStretchStart: partStarts.bind({}) }).reachStretchStart;
      const { during, window: w } = r.vars({ reachStretch: PartStretch }).reachStretch;
      const { during: window } = r.vars({ reachStretchWindow: Presence }).reachStretchWindow;

      return r
        .atom(partStarts.bind({}), { at: start, child, part, stage })
        .atom(PartStretch, { child, during, n: 0n, part, stage, window: w })
        .atom(Presence, { child, during: window, n: w, stage })
        .project({
          child,
          from: gSchema.greatest(gSchema.lower(window), start),
          lower: gSchema.lower(during),
          part,
          stage,
        });
    },
  );

  /** The rules of FirstWindow, one per arm of its union. */
const FirstWindowRules = gSchema
      .query("FirstWindowRules", ledger.layer)
      .rule((r) => {
        const { at: start, child, part, stage } = r.vars({ firstStretchStart: partStarts.bind({}) }).firstStretchStart;
        const { window: first } = r.vars({ firstStretchWindow: PartStretch }).firstStretchWindow;
        const { window: anchor } = r.vars({ firstStretchAnchor: partAnchors.bind({}) }).firstStretchAnchor;
        const { during } = r.vars({ firstStretchAnchorWindow: Presence }).firstStretchAnchorWindow;

        return r
          .atom(partStarts.bind({}), { at: start, child, part, stage })
          .atom(PartStretch, { child, n: 0n, part, stage, window: first })
          .atom(partAnchors.bind({}), { child, part, stage, window: anchor })
          .atom(Presence, { child, during, n: anchor, stage })
          .project({
            anchor,
            anchorLast: gSchema.cast(gSchema.int8, gSchema.sub(gSchema.upper(during), 1n)),
            child,
            first,
            part,
            stage,
            start,
          });
      })
      .rule((r) => {
        const { child, stage, part, window: first } = r.vars({ firstClockWindow: PartClock }).firstClockWindow;
        const { window: anchor } = r.vars({ firstClockAnchor: partAnchors.bind({}) }).firstClockAnchor;
        const { during } = r.vars({ firstClockAnchorWindow: Presence }).firstClockAnchorWindow;
        const { at: start } = r.vars({ firstClockStart: partStarts.bind({}) }).firstClockStart;

        return r
          .atom(PartClock, { child, n: 0n, part, stage, window: first })
          .atom(partAnchors.bind({}), { child, part, stage, window: anchor })
          .atom(Presence, { child, during, n: anchor, stage })
          .atom(partStarts.bind({}), { at: start, child, part, stage })
          .project({
            anchor,
            anchorLast: gSchema.cast(gSchema.int8, gSchema.sub(gSchema.upper(during), 1n)),
            child,
            first,
            part,
            stage,
            start,
          });
      })

/**
   * Each part's first stretch (its earlier stretch 0, or its clock at 0) beside its anchor ({@link
   * partAnchors}): its window's ordinal `first`, the anchor's `anchor`, the anchor window's last
   * sign `anchorLast` and the part's start. "Clock on screen" holds the first stretch in the anchor
   * window, or in the one after it where the anchor window's last sign is at or before the part's
   * start, so no window before the first stretch credits the part: the windows before the anchor
   * ended before the start, and the windows run in turn. Keyed probes.
   */
  const FirstWindow = gSchema.derivedRelation("FirstWindow", (r) => { const source = FirstWindowRules.bind({}); const { row } = r.vars({ row: source }); return r.atom(source, { anchor: row.anchor, anchorLast: row.anchorLast, child: row.child, first: row.first, part: row.part, stage: row.stage, start: row.start }).project({ anchor: row.anchor, anchorLast: row.anchorLast, child: row.child, first: row.first, part: row.part, stage: row.stage, start: row.start }) });

  /** The rules of MinimumEnd, one per arm of its union. */
const MinimumEndRules = gSchema
      .query("MinimumEndRules", ledger.layer)
      .rule((r) => {
        const { child, stage, part } = r.vars({ minimumEnd: PartEnd }).minimumEnd;
        // PENDING(N-SURFACE inferred heads, Tue 16:00Z): sittingMinimums.micros computed, refused GZ0108 until then.
        const { micros } = r.vars({ minimumOfEnd: sittingMinimums.bind({}) }).minimumOfEnd;
        const { banked, during } = r.vars({ minimumClock: PartClock }).minimumClock;

        return r
          .atom(PartEnd, { by: PartEndBy.value.candidate, child, part, stage })
          // PENDING(N-SURFACE inferred heads, Tue 16:00Z): sittingMinimums.micros computed, refused GZ0108 until then.
          .atom(sittingMinimums.bind({}), { child, micros, part, stage })
          .atom(PartClock, { banked, child, during, part, stage })
          .project({
            child,
            counted: gSchema.add(
              banked,
              gSchema.cast(gSchema.numeric, gSchema.sub(
                  gSchema.sub(gSchema.upper(during), gSchema.lower(during)),
                  1n,
                )),
            ),
            micros,
            part,
            stage,
          });
      })
      .rule((r) => {
        const { child, stage, part } = r.vars({ minimumUnclockedEnd: PartEnd }).minimumUnclockedEnd;
        // PENDING(N-SURFACE inferred heads, Tue 16:00Z): sittingMinimums.micros computed, refused GZ0108 until then.
        const { micros } = r.vars({ minimumOfUnclockedEnd: sittingMinimums.bind({}) }).minimumOfUnclockedEnd;

        return r
          .atom(PartEnd, { by: PartEndBy.value.candidate, child, part, stage })
          // PENDING(N-SURFACE inferred heads, Tue 16:00Z): sittingMinimums.micros computed, refused GZ0108 until then.
          .atom(sittingMinimums.bind({}), { child, micros, part, stage })
          .select(r.antijoin(PartClock, { child, part, stage }))
          .project({
            child,
            counted: gSchema.cast(gSchema.numeric, gSchema.int8.of(0n)),
            micros,
            part,
            stage,
          });
      })

/**
   * Each part the candidate ended (`PartEnd.by` candidate, their submission or a move out of it)
   * that has a minimum time ({@link PartMinimum}): its counted time at the end, its clock's banked
   * time and its current stretch's credit, or none where it has no clock, beside its minimum.
   * "Ended past its minimum" holds the counted time at or above it: "This is the minimum duration,
   * in seconds, allocated to the test" (Table 7.40.1), so the candidate cannot leave the part
   * sooner (spec reading `min-time-floor`). An end by the delivery's expected event, an
   * administration's, is not bound by it, and an end by time meets it: a delivered minimum is at
   * most its `max-time`, which the applied limit is never below, so a part whose time ran out has
   * counted its minimum. It reads `PartMinimum`'s stored table, the query its definition imports. A
   * clock only grows after its part's end, so a law the end met holds after it. Keyed probes.
   */
  // PENDING(N-SURFACE inferred heads, Tue 16:00Z): MinimumEndRules.counted computed, refused GZ0108 until then.
  const MinimumEnd = gSchema.derivedRelation("MinimumEnd", (r) => { const source = MinimumEndRules.bind({}); const { row } = r.vars({ row: source }); return r.atom(source, { child: row.child, counted: row.counted, micros: row.micros, part: row.part, stage: row.stage }).project({ child: row.child, counted: row.counted, micros: row.micros, part: row.part, stage: row.stage }) });

  /**
   * Each open part's clock that has not run out ({@link PartRunOut}), beside its sitting's latest
   * window ({@link PresenceLatest}): "Clock on screen" holds its current stretch in the latest
   * window, so no window after it credits the part. A part whose time ran out rolls no more: its
   * counted time is its limit. Keyed probes.
   */
  const ClockLatest = gSchema.derivedRelation(
    "ClockLatest",
    (r) => {
      const { child, stage, part, window } = r.vars({ latestClock: PartClock }).latestClock;
      const { n: latest } = r.vars({ clockLatest: PresenceLatest }).clockLatest;

      return r
        .atom(PartClock, { child, part, stage, window })
        .atom(PresenceLatest, { child, n: latest, stage })
        // PENDING(N-SURFACE inferred heads, Tue 16:00Z): clockRunOuts.at computed, refused GZ0108 until then.
        .select(gSchema.and(r.antijoin(PartEnd, { child, part, stage }), r.antijoin(clockRunOuts.bind({}), { child, part, stage })))
        .project({ child, latest, part, stage, window });
    },
  );

  /**
   * Each ended part's clock that has not run out, beside the window after its current stretch's,
   * where one stands: that window's first sign beside the part's stop. "Clock on screen" holds it
   * at or after the stop, so no later window credits the part. Keyed probes, the window after the
   * clock's one of the window whose `prior` is the clock's window.
   */
  // PENDING(N-SURFACE inferred heads, Tue 16:00Z): ClockNext.from computed, refused GZ0108 until then.
  const ClockNext = gSchema.derivedRelation(
    "ClockNext",
    (r) => {
      const { child, stage, part, window } = r.vars({ nextClock: PartClock }).nextClock;
      const { at: stop } = r.vars({ nextClockStop: partStops.bind({}) }).nextClockStop;
      const { during, prior } = r.vars({ nextWindow: Presence }).nextWindow;

      return r
        .atom(PartClock, { child, part, stage, window })
        .atom(partStops.bind({}), { at: stop, child, part, stage })
        .atom(Presence, { child, during, prior, stage })
        // PENDING(N-SURFACE inferred heads, Tue 16:00Z): clockRunOuts.at computed, refused GZ0108 until then.
        .select(gSchema.and(gSchema.eq(window, prior), r.antijoin(clockRunOuts.bind({}), { child, part, stage })))
        .project({ child, from: gSchema.lower(during), part, stage, stop });
    },
  );

  /**
   * Each started part with no clock, beside its anchor window ({@link partAnchors}) and its
   * sitting's latest window: the anchor window's last sign beside the part's start, and, for an
   * open part, the latest window's ordinal beside the anchor's. "Clock on screen" holds an open
   * part with no clock to no window after its anchor and an anchor that does not reach past its
   * start, so no window credits it. Keyed probes.
   */
  const UnclockedOpen = gSchema.derivedRelation(
    "UnclockedOpen",
    (r) => {
      const { at: start, child, part, stage } = r.vars({ unclockedOpenStart: partStarts.bind({}) }).unclockedOpenStart;
      const { window: anchor } = r.vars({ unclockedOpenAnchor: partAnchors.bind({}) }).unclockedOpenAnchor;
      const { during } = r.vars({ unclockedOpenWindow: Presence }).unclockedOpenWindow;
      const { n: latest } = r.vars({ unclockedOpenLatest: PresenceLatest }).unclockedOpenLatest;

      return r
        .atom(partStarts.bind({}), { at: start, child, part, stage })
        .atom(partAnchors.bind({}), { child, part, stage, window: anchor })
        .atom(Presence, { child, during, n: anchor, stage })
        .atom(PresenceLatest, { child, n: latest, stage })
        .select(gSchema.and(r.antijoin(PartClock, { child, part, stage }), r.antijoin(PartEnd, { child, part, stage })))
        .project({
          anchor,
          anchorLast: gSchema.cast(gSchema.int8, gSchema.sub(gSchema.upper(during), 1n)),
          child,
          latest,
          part,
          stage,
          start,
        });
    },
  );

  /** The rules of UnclockedEnded, one per arm of its union. */
const UnclockedEndedRules = gSchema
      .query("UnclockedEndedRules", ledger.layer)
      .rule((r) => {
        const { at: start, child, part, stage } = r.vars({ unclockedEndedStart: partStarts.bind({}) }).unclockedEndedStart;
        const { at: stop } = r.vars({ unclockedEndedStop: partStops.bind({}) }).unclockedEndedStop;
        const { window: n } = r.vars({ unclockedEndedAnchor: partAnchors.bind({}) }).unclockedEndedAnchor;
        const { during } = r.vars({ unclockedEndedWindow: Presence }).unclockedEndedWindow;

        return r
          .atom(partStarts.bind({}), { at: start, child, part, stage })
          .atom(partStops.bind({}), { at: stop, child, part, stage })
          .atom(partAnchors.bind({}), { child, part, stage, window: n })
          .atom(Presence, { child, during, n, stage })
          .select(r.antijoin(PartClock, { child, part, stage }))
          .project({
            child,
            from: gSchema.greatest(gSchema.lower(during), start),
            n,
            part,
            stage,
            to: gSchema.least(
              gSchema.cast(gSchema.int8, gSchema.sub(gSchema.upper(during), 1n)),
              stop,
            ),
          });
      })
      .rule((r) => {
        const { at: start, child, part, stage } = r.vars({ unclockedNextStart: partStarts.bind({}) }).unclockedNextStart;
        const { at: stop } = r.vars({ unclockedNextStop: partStops.bind({}) }).unclockedNextStop;
        const { window: anchor } = r.vars({ unclockedNextAnchor: partAnchors.bind({}) }).unclockedNextAnchor;
        const { n, during, prior } = r.vars({ unclockedNextWindow: Presence }).unclockedNextWindow;

        return r
          .atom(partStarts.bind({}), { at: start, child, part, stage })
          .atom(partStops.bind({}), { at: stop, child, part, stage })
          .atom(partAnchors.bind({}), { child, part, stage, window: anchor })
          .atom(Presence, { child, during, n, prior, stage })
          .select(gSchema.and(r.antijoin(PartClock, { child, part, stage }), gSchema.eq(anchor, prior)))
          .project({
            child,
            from: gSchema.greatest(gSchema.lower(during), start),
            n,
            part,
            stage,
            to: stop,
          });
      })

/**
   * Each ended part with no clock, beside its anchor window and the window after it: for the
   * anchor, the credit it gives the part's span, from the later of its first sign and the part's
   * start to the earlier of its last sign and the part's stop; for the one after it, its first sign
   * in the span beside the part's stop. "Clock on screen" holds the anchor's credit at none and the
   * next window's first sign at or after the stop, so every later window opens after the stop and
   * no window credits the part, as {@link ClockNext} holds an ended clock's. Keyed probes.
   */
  const UnclockedEnded = gSchema.derivedRelation("UnclockedEnded", (r) => { const source = UnclockedEndedRules.bind({}); const { row } = r.vars({ row: source }); return r.atom(source, { child: row.child, from: row.from, n: row.n, part: row.part, stage: row.stage, to: row.to }).project({ child: row.child, from: row.from, n: row.n, part: row.part, stage: row.stage, to: row.to }) });

  /**
   * Each timed part's clock past its first stretch, with the time its earlier stretches banked,
   * beside the part's applied limit: the clock rolls only below the limit, so the run-out lies in
   * its current stretch ({@link PartRunOut}). The stretches bank in turn ("Banked time"), each its
   * credit, none negative, so the clock's banked time is the greatest any earlier stretch reached.
   * Judged at the part, one clock row and its budget's key probe.
   */
  // PENDING(N-SURFACE inferred heads, Tue 16:00Z): BankedBudget.banked, BankedBudget.micros computed, refused GZ0108 until then.
  const BankedBudget = gSchema.derivedRelation(
    "BankedBudget",
    (r) => {
      const { banked, child, n, part, stage } = r.vars({ budgetedClock: PartClock }).budgetedClock;
      const { micros } = r.vars({ bankedBudget: PartBudget }).bankedBudget;

      return r
        .atom(PartClock, { banked, child, n, part, stage })
        .atom(PartBudget, { child, micros, part, stage })
        .select(gSchema.gt(n, 0n))
        .project({
          banked: gSchema.cast(gSchema.numeric, banked),
          child,
          micros: gSchema.cast(gSchema.numeric, micros),
          part,
          stage,
        });
    },
  );

  /**
   * Each test part's question range, by its test and its place: `first` and `last`, the first and
   * the last place its members take in a sitting's order (`MemberPlace`). A sitting's order is the
   * test's order but within a shuffling section (§5.98, §5.98.1), and a section lies inside one
   * part, so a part's members take the places after every earlier part's members, the same in
   * every sitting: `last` the count of the test's members in the part and the parts before it, and
   * `first` that less the part's own count, plus one. A test's content, known once its package is
   * published, which every reader probes by the part's key. A part holding an adaptive section
   * (`AdaptiveSection`), and every part after it, has none: how many of its pool items the
   * candidate is presented is its engine's to decide, so neither its places nor a later part's are
   * known before its candidate session ends.
   */
  const memberPlaces = gSchema.query("memberPlaces", ledger.layer).rule((r) => {
    const { package: pkg, part, path, start } = r.vars({ placedMember: TestMember }).placedMember;

    return r
      .atom(TestMember, { package: pkg, part, path, start })
      .project({ package: pkg, part, path, start });
  });
  const adaptiveOnward = gSchema.query("adaptiveOnward", ledger.layer).rule((r) => {
    const { package: pkg, path, start } = r.vars({ adaptiveOnward: TestPart }).adaptiveOnward;
    const { part } = r.vars({ adaptiveBefore: AdaptiveSection }).adaptiveBefore;

    return r
      .atom(TestPart, { package: pkg, path, start })
      .atom(AdaptiveSection, { package: pkg, part, path })
      .select(gSchema.le(part, start))
      .project({ package: pkg, path, start });
  });
  const testParts = gSchema.query("testParts", ledger.layer).rule((r) => {
    const { package: pkg, path, start } = r.vars({ rangedPart: TestPart }).rangedPart;

    return r
      .atom(TestPart, { package: pkg, path, start })
      .select(r.antijoin(adaptiveOnward.bind({}), { package: pkg, path, start }))
      .project({ package: pkg, path, start });
  });
  const throughCounts = gSchema.query("throughCounts", ledger.layer).rule((r) => {
    const { package: pkg, path, start: part } = r.vars({ throughPart: testParts.bind({}) }).throughPart;
    const member = r.vars({ throughMember: memberPlaces.bind({}) }).throughMember;

    return r
      .atom(testParts.bind({}), { package: pkg, path, start: part })
      .atom(memberPlaces.bind({}), { package: pkg, part: member.part, path, start: member.start })
      .select(gSchema.le(member.part, part))
      .project({ package: pkg, part, path, through: r.count() });
  });
  const partSizes = gSchema.query("partSizes", ledger.layer).rule((r) => {
    const { package: pkg, part, path, start } = r.vars({ sizedMember: memberPlaces.bind({}) }).sizedMember;

    return r
      .atom(memberPlaces.bind({}), { package: pkg, part, path, start })
      .project({ package: pkg, part, path, size: r.count() });
  });
  const PartRange = gSchema.derivedRelation(
    "PartRange",
    (r) => {
      const { package: pkg, path, part, through } = r.vars({ rangeThrough: throughCounts.bind({}) }).rangeThrough;
      const { size } = r.vars({ rangeSize: partSizes.bind({}) }).rangeSize;

      return r
        .atom(throughCounts.bind({}), { package: pkg, part, path, through })
        .atom(partSizes.bind({}), { package: pkg, part, path, size })
        .project({
          first: gSchema.add(gSchema.sub(through, size), 1n),
          last: through,
          package: pkg,
          part,
          path,
        });
    },
  );

  /**
   * Each response the candidate gave to a member of a timed part whose time ran out and whose time
   * limits allow no late submission ({@link LatePart}; Table 7.40.3, its default false): its
   * snapshot ({@link TestSnapshot}, which carries the browser's reading `given`, so it is the
   * candidate's), with `arrived`, the database's stamp less the in-flight grace ({@link
   * inFlightGraceMicros}), beside the instant the part ran out ({@link PartRunOut}). The end's
   * attempts, which the browser gave nothing of, are none of these.
   */
  // PENDING(N-SURFACE inferred heads, Tue 16:00Z): TimedResponse.arrived computed, refused GZ0108 until then.
  const TimedResponse = gSchema.derivedRelation(
    "TimedResponse",
    (r) => {
      const { child, stage, package: pkg, path, at } = r.vars({ timed: testSnapshots.bind({}) }).timed;
      const { package: testPackage, path: test } = r.vars({ timedSitting: TestSession }).timedSitting;
      const { part } = r.vars({ timedMember: SittingMember }).timedMember;
      // PENDING(N-SURFACE inferred heads, Tue 16:00Z): clockRunOuts.at computed, refused GZ0108 until then.
      const { at: ranOut } = r.vars({ timedRunOut: clockRunOuts.bind({}) }).timedRunOut;

      return r
        .atom(testSnapshots.bind({}), { at, child, package: pkg, path, stage })
        .atom(SnapshotGiven, { at, child, package: pkg, path, stage })
        .atom(TestSession, { child, package: testPackage, path: test, stage })
        .atom(SittingMember, {
          document: path,
          itemPackage: pkg,
          package: testPackage,
          part,
          path: test,
        })
        // PENDING(N-SURFACE inferred heads, Tue 16:00Z): clockRunOuts.at computed, refused GZ0108 until then.
        .atom(clockRunOuts.bind({}), { at: ranOut, child, part, stage })
        .select(r.antijoin(LatePart, { package: testPackage, part, path: test }))
        .project({
          arrived: gSchema.cast(gSchema.numeric, gSchema.sub(at, inFlightGraceMicros)),
          at,
          child,
          package: pkg,
          path,
          ranOut,
          stage,
        });
    },
  );

  /**
   * Each presentation of a member of a timed part whose time ran out and whose time limits allow no
   * late submission ({@link LatePart}), with `arrived`, its instant less the in-flight grace,
   * beside the instant the part ran out. A presentation is the browser's request as a response is,
   * and the clock learns of the run-out at the first beacon past it, at most the presence grace
   * later ({@link presenceGraceMicros}), within the in-flight grace, so no presentation made before
   * the run-out was known is refused when it becomes known.
   */
  // PENDING(N-SURFACE inferred heads, Tue 16:00Z): TimedPresentation.arrived computed, refused GZ0108 until then.
  const TimedPresentation = gSchema.derivedRelation(
    "TimedPresentation",
    (r) => {
      const { child, stage, package: pkg, path, at } = r.vars({ timedPresented: TestPresented }).timedPresented;
      const { package: testPackage, path: test } = r.vars({ timedPresentedSitting: TestSession }).timedPresentedSitting;
      const { part } = r.vars({ timedPresentedMember: SittingMember }).timedPresentedMember;
      // PENDING(N-SURFACE inferred heads, Tue 16:00Z): clockRunOuts.at computed, refused GZ0108 until then.
      const { at: ranOut } = r.vars({ timedPresentedRunOut: clockRunOuts.bind({}) }).timedPresentedRunOut;

      return r
        .atom(TestPresented, { at, child, package: pkg, path, stage })
        .atom(TestSession, { child, package: testPackage, path: test, stage })
        .atom(SittingMember, {
          document: path,
          itemPackage: pkg,
          package: testPackage,
          part,
          path: test,
        })
        // PENDING(N-SURFACE inferred heads, Tue 16:00Z): clockRunOuts.at computed, refused GZ0108 until then.
        .atom(clockRunOuts.bind({}), { at: ranOut, child, part, stage })
        .select(r.antijoin(LatePart, { package: testPackage, part, path: test }))
        .project({
          arrived: gSchema.cast(gSchema.numeric, gSchema.sub(at, inFlightGraceMicros)),
          at,
          child,
          ranOut,
          stage,
        });
    },
  );

  /**
   * Each member's built-in `duration`, in microseconds, exactly, its seconds a millionth of it:
   * "the accumulated time (in seconds) of all Candidate Sessions for all Attempts … the time
   * between the beginning and the end of the item session minus any time the session was in the
   * suspended state" (§2.2.2.2), the sum of its presentations' spans on the sitting's one clock,
   * each from the later of the presentation and its part's start (a move into a part is stamped at
   * its end, which may precede the part's stop, `PartStop`), ending at the sitting's next moment,
   * never past its candidate session's last sign of presence (a closed tab's time is no time the
   * item was used, H10) and, in a timed part whose time limits allow no late submission, never past
   * its part's run-out ({@link PartRunOut}), each span at least 0: a presentation admitted within
   * the in-flight grace after the run-out spans none of the part's time. A member's next
   * presentation is stamped in the call that ends its predecessor's attempt, so a linear part's
   * spans meet with no gap and their sum is the part's time (research/14 §3.6). Every member has
   * one, read whether or not its item is time dependent (pantry's spec reading
   * `duration-without-time-dependence`; §2.2.2.2's "must not be used" stands in a section the
   * information model marks not normative, info:4599). Each rule sums a member's spans in an
   * interior stage and holds the sum as a {@link Micros} ({@link asMicros}): a sum of spans of one
   * sitting, each within the sitting's time.
   */
  /**
   * Each timed part's run-out ({@link clockRunOuts}) where its time limits allow no late submission
   * ({@link LatePart}): the parts whose members' durations stop at the run-out. A part that allows
   * late submission takes the candidate's work past it, so its members' durations do not stop.
   */
  const unlateRunOuts = gSchema.query("unlateRunOuts", ledger.layer).rule((r) => {
    // PENDING(N-SURFACE inferred heads, Tue 16:00Z): clockRunOuts.at computed, refused GZ0108 until then.
    const { child, stage, part, at } = r.vars({ unlateRunOut: clockRunOuts.bind({}) }).unlateRunOut;
    const { package: pkg, path } = r.vars({ unlateSitting: TestSession }).unlateSitting;

    return r
      // PENDING(N-SURFACE inferred heads, Tue 16:00Z): clockRunOuts.at computed, refused GZ0108 until then.
      .atom(clockRunOuts.bind({}), { at, child, part, stage })
      .atom(TestSession, { child, package: pkg, path, stage })
      .select(r.antijoin(LatePart, { package: pkg, part, path }))
      .project({ at, child, part, stage });
  });

  /**
   * Each member's summed presented spans, in a part whose time limits allow no late submission, each span clipped at the part's run-out ({@link clockRunOuts}), each span from the later of its
   * presentation and its part's start, ending at its next moment and never past its candidate
   * session's last sign of presence, at least 0. The bare sum, in microseconds as a numeric; its
   * reader ({@link ItemDuration}) holds it as a {@link Micros} (formerly a rule interior stage).
   * A query, not a derived relation: its reader is a query over the sessions level, which reads no
   * relation of this one.
   */
  // PENDING(N-SURFACE inferred heads, Tue 16:00Z): RanOutDuration.micros computed, refused GZ0108 until then.
  const RanOutDuration = gSchema.derivedRelation("RanOutDuration", (r) => {
    const presentedSpansRows = presentedSpans.bind({});
    const memberPartsRows = memberParts.bind({});
    // PENDING(N-SURFACE inferred heads, Tue 16:00Z): clockRunOuts.at computed, refused GZ0108 until then.
    const clockRunOutsRows = clockRunOuts.bind({});
    const lastPresencesRows = lastPresences.bind({});
    const partStartsRows = partStarts.bind({});
    const { child, stage, at, k, package: pkg, path, end } = r.vars({ ranOutSpan: presentedSpansRows }).ranOutSpan;
    const { package: testPackage, path: test } = r.vars({ ranOutSitting: TestSession }).ranOutSitting;
    const { part } = r.vars({ ranOutMember: memberPartsRows }).ranOutMember;
    const { at: out } = r.vars({ ranOutAt: clockRunOutsRows }).ranOutAt;
    const { at: last } = r.vars({ ranOutPresence: lastPresencesRows }).ranOutPresence;
    const { at: partStart } = r.vars({ ranOutPartStart: partStartsRows }).ranOutPartStart;
    const from = gSchema.cast(gSchema.int8, gSchema.greatest(at, partStart));

    return r
      .atom(presentedSpansRows, { at, child, end, k, package: pkg, path, stage })
      .atom(TestSession, { child, package: testPackage, path: test, stage })
      .atom(memberPartsRows, { document: path, itemPackage: pkg, package: testPackage, part, path: test })
      .atom(clockRunOutsRows, { at: out, child, part, stage })
      .atom(lastPresencesRows, { at: last, child, k, stage })
      .atom(partStartsRows, { at: partStart, child, part, stage })
      .select(r.antijoin(LatePart, { package: pkg, part, path: test }))
      .project({
        child,
        micros: r.sum(
          gSchema.greatest(
            gSchema.least(
              gSchema.cast(gSchema.numeric, gSchema.sub(gSchema.cast(gSchema.int8, end), from)),
          gSchema.sub(out, gSchema.cast(gSchema.numeric, from)),
              gSchema.cast(gSchema.numeric, gSchema.sub(last, from)),
            ),
            gSchema.cast(gSchema.numeric, gSchema.int8.of(0n)),
          ),
        ),
        package: pkg,
        path,
        stage,
      });
  });

  /**
   * Each member's summed presented spans, where its part has no run-out that stops it ({@link unlateRunOuts}), each span from the later of its
   * presentation and its part's start, ending at its next moment and never past its candidate
   * session's last sign of presence, at least 0. The bare sum, in microseconds as a numeric; its
   * reader ({@link ItemDuration}) holds it as a {@link Micros} (formerly a rule interior stage).
   * A query, not a derived relation: its reader is a query over the sessions level, which reads no
   * relation of this one.
   */
  // PENDING(N-SURFACE inferred heads, Tue 16:00Z): InTimeDuration.micros computed, refused GZ0108 until then.
  const InTimeDuration = gSchema.derivedRelation("InTimeDuration", (r) => {
    const presentedSpansRows = presentedSpans.bind({});
    const memberPartsRows = memberParts.bind({});
    const lastPresencesRows = lastPresences.bind({});
    const partStartsRows = partStarts.bind({});
    const { child, stage, at, k, package: pkg, path, end } = r.vars({ inTimeSpan: presentedSpansRows }).inTimeSpan;
    const { package: testPackage, path: test } = r.vars({ inTimeSitting: TestSession }).inTimeSitting;
    const { part } = r.vars({ inTimeMember: memberPartsRows }).inTimeMember;
    const { at: last } = r.vars({ inTimePresence: lastPresencesRows }).inTimePresence;
    const { at: partStart } = r.vars({ inTimePartStart: partStartsRows }).inTimePartStart;
    const from = gSchema.cast(gSchema.int8, gSchema.greatest(at, partStart));

    return r
      .atom(presentedSpansRows, { at, child, end, k, package: pkg, path, stage })
      .atom(TestSession, { child, package: testPackage, path: test, stage })
      .atom(memberPartsRows, { document: path, itemPackage: pkg, package: testPackage, part, path: test })
      .atom(lastPresencesRows, { at: last, child, k, stage })
      .atom(partStartsRows, { at: partStart, child, part, stage })
      .select(r.antijoin(unlateRunOuts.bind({}), { child, part, stage }))
      .project({
        child,
        micros: r.sum(
          gSchema.greatest(
            gSchema.least(
              gSchema.cast(gSchema.numeric, gSchema.sub(gSchema.cast(gSchema.int8, end), from)),
              gSchema.cast(gSchema.numeric, gSchema.sub(last, from)),
            ),
            gSchema.cast(gSchema.numeric, gSchema.int8.of(0n)),
          ),
        ),
        package: pkg,
        path,
        stage,
      });
  });

  /** The rules of ItemDuration, one per arm of its union. */
  /**
   * ItemDuration: each member's built-in duration, the union of its two sums (N-DERIVED2's derived relation of
   * several rules): RanOutDuration's in a part whose time limits allow no late submission, InTimeDuration's
   * elsewhere, each held as a {@link Micros}.
   */
  const ItemDuration = gSchema
    // PENDING(N-SURFACE inferred heads, Tue 16:00Z): ItemDuration.micros computed, refused GZ0108 until then.
    .derivedRelation("ItemDuration", (r) => {
      const { child, micros, package: pkg, path, stage } = r.vars({ ranOutDuration: RanOutDuration }).ranOutDuration;

      return r
        .atom(RanOutDuration, { child, micros, package: pkg, path, stage })
        .project({ child, micros: asMicros(micros), package: pkg, path, stage });
    })
    .rule((r) => {
      const { child, micros, package: pkg, path, stage } = r.vars({ inTimeDuration: InTimeDuration }).inTimeDuration;

      return r
        .atom(InTimeDuration, { child, micros, package: pkg, path, stage })
        .project({ child, micros: asMicros(micros), package: pkg, path, stage });
    });

  /**
   * Each sitting's latest moment: the instant of its last visit, presentation, suspension or end.
   */
  const latestMoments = gSchema.query("latestMoments", ledger.layer).rule((r) => {
    const { child, stage, at } = r.vars({ latestMoment: TestMoment }).latestMoment;

    return r.atom(TestMoment, { at, child, stage }).project({ at: r.max(at), child, stage });
  });

  /**
   * Each piece of a sitting's presence inside one of its question visits, half-open in microseconds
   * on the database's clock: a window's credit ({@link Presence}, from its first beacon to its
   * last, its width less 1 µs) cut to a presentation's span, from the presentation's instant to the
   * sitting's next moment (the candidate moved, suspended the sitting or its part ended), or, for
   * the presentation on screen now, the sitting's latest moment, to the window's last beacon. A
   * suspension's time lies in no presentation's span, and no window spans a suspension (each lies
   * in one candidate session), so a pause's time is credited to nothing.
   */
  const presentPieces = gSchema
    .query("presentPieces", ledger.layer)
    .rule((r) => {
      const { child, stage, at, k, package: pkg, path, end } = r.vars({ pieceSpan: presentedSpans.bind({}) }).pieceSpan;
      const { during } = r.vars({ pieceWindow: Presence }).pieceWindow;
      const from = gSchema.greatest(gSchema.lower(during), at);
      const to = gSchema.least(
        gSchema.cast(gSchema.int8, gSchema.sub(gSchema.upper(during), 1n)),
        gSchema.cast(gSchema.int8, end),
      );

      return r
        .atom(presentedSpans.bind({}), { at, child, end, k, package: pkg, path, stage })
        .atom(Presence, { child, during, stage })
        .select(gSchema.lt(from, to))
        .project({
          at,
          child,
          from: gSchema.cast(PieceStart, from),
          k,
          package: pkg,
          path,
          stage,
          to: gSchema.cast(PieceEnd, to),
        });
    })
    .rule((r) => {
      const { child, stage, at, k, package: pkg, path } = r.vars({ onScreen: TestPresented }).onScreen;
      const { during } = r.vars({ onScreenWindow: Presence }).onScreenWindow;
      const from = gSchema.greatest(gSchema.lower(during), at);
      const to = gSchema.cast(gSchema.int8, gSchema.sub(gSchema.upper(during), 1n));

      return r
        .atom(TestPresented, { at, child, k, package: pkg, path, stage })
        .atom(latestMoments.bind({}), { at, child, stage })
        .atom(Presence, { child, during, stage })
        .select(gSchema.lt(from, to))
        .project({
          at,
          child,
          from: gSchema.cast(PieceStart, from),
          k,
          package: pkg,
          path,
          stage,
          to: gSchema.cast(PieceEnd, to),
        });
    });

  /**
   * PresentTime: the time the candidate was there in each question visit, by UTC day, the reader
   * every application's time credit is read from (AlphaTest's question time, by day, which metis
   * rounds to whole seconds and rules over at its own level), stored nowhere. A question visit is a
   * presentation, by its instant `at`, with its candidate session `k` and its item's document;
   * `day` is the UTC day, its date, and `micros` the microseconds of the sitting's
   * presence inside the visit that day ({@link presentPieces}), cut at the sitting's next moment,
   * so at a move, a suspension and the end, and for the presentation on screen now running to its
   * latest window's last beacon. A window credits from its first beacon to its last, its width
   * less 1 µs, so a window of one beacon credits nothing, and a closed tab's or a lost
   * connection's time after the last beacon credits nothing. It is no QTI duration, which stays
   * its presentations' ({@link ItemDuration}).
   */
  // PENDING(N-SURFACE inferred heads, Tue 16:00Z): PresentTime.micros computed, refused GZ0108 until then.
  const PresentTime = gSchema.derivedRelation(
    "PresentTime",
    (r) => {
      // PENDING(N-SURFACE inferred heads, Tue 16:00Z): presentPieces.from, presentPieces.to computed, refused GZ0108 until then.
      const { child, stage, at, k, package: pkg, path, from, to } = r.vars({ timePiece: presentPieces.bind({}) }).timePiece;
      const days = r.series(gSchema.div(from, dayMicros), gSchema.div(gSchema.sub(to, 1n), dayMicros));
      const { at: day } = r.vars({ timeDay: days }).timeDay;
      const dayStart = gSchema.mul(day, dayMicros);

      return r
        // PENDING(N-SURFACE inferred heads, Tue 16:00Z): presentPieces.from, presentPieces.to computed, refused GZ0108 until then.
        .atom(presentPieces.bind({}), { at, child, from, k, package: pkg, path, stage, to })
        .atom(days, { at: day })
        .project({
          at,
          child,
          day: gSchema.dateOfEpochDay(gSchema.cast(gSchema.int8, day)),
          k,
          micros: r.sum(
            gSchema.sub(
              gSchema.least(
                gSchema.cast(gSchema.numeric, to),
                gSchema.cast(gSchema.numeric, gSchema.add(dayStart, dayMicros)),
              ),
              gSchema.greatest(gSchema.cast(gSchema.numeric, from), gSchema.cast(gSchema.numeric, dayStart)),
            ),
          ),
          package: pkg,
          path,
          stage,
        });
    },
  );

  /**
   * LastPresence: each sitting's last beacon, in microseconds on the database's clock, one before
   * its latest window's end, which an application reads its candidate's absence from, by its own
   * threshold: the time since it, never a stored state.
   */
  // PENDING(N-SURFACE inferred heads, Tue 16:00Z): LastPresence.at computed, refused GZ0108 until then.
  const LastPresence = gSchema.derivedRelation(
    "LastPresence",
    (r) => {
      const { child, stage, n } = r.vars({ lastLatest: PresenceLatest }).lastLatest;
      const { during } = r.vars({ lastWindow: Presence }).lastWindow;

      return r
        .atom(PresenceLatest, { child, n, stage })
        .atom(Presence, { child, during, n, stage })
        .project({
          at: gSchema.cast(LastBeacon, gSchema.sub(gSchema.upper(during), 1n)),
          child,
          stage,
        });
    },
  );

  /** The rules of SittingOrder, one per arm of its union. */
const SittingOrderRules = gSchema
      .query("SittingOrderRules", ledger.layer)
      .rule((r) => {
        const { child, stage, k, at: earlier } = r.vars({ visit: TestVisit }).visit;
        const { at: later } = r.vars({ suspension: TestSuspension }).suspension;

        return r
          .atom(TestVisit, { at: earlier, child, k, stage })
          .atom(TestSuspension, { at: later, child, k, stage })
          .project({ child, earlier, later, stage, strict: gSchema.bool.of(true) });
      })
      .rule((r) => {
        const next = r.vars({ next: TestVisit }).next;
        const { k, at: earlier } = r.vars({ suspension: TestSuspension }).suspension;

        return r
          .atom(TestSuspension, { at: earlier, child: next.child, k, stage: next.stage })
          .atom(TestVisit, { at: next.at, child: next.child, k: next.k, stage: next.stage })
          .select(gSchema.eq(next.k, gSchema.add(k, 1n)))
          .project({
            child: next.child,
            earlier,
            later: next.at,
            stage: next.stage,
            strict: gSchema.bool.of(true),
          });
      })
      .rule((r) => {
        const { child, stage, k, at: earlier } = r.vars({ visit: TestVisit }).visit;
        const { at: later } = r.vars({ presented: TestPresented }).presented;

        return r
          .atom(TestVisit, { at: earlier, child, k, stage })
          .atom(TestPresented, { at: later, child, k, stage })
          .project({ child, earlier, later, stage, strict: gSchema.bool.of(false) });
      })
      .rule((r) => {
        const { child, stage, k, at: later } = r.vars({ suspension: TestSuspension }).suspension;
        const { at: earlier } = r.vars({ presented: TestPresented }).presented;

        return r
          .atom(TestSuspension, { at: later, child, k, stage })
          .atom(TestPresented, { at: earlier, child, k, stage })
          .project({ child, earlier, later, stage, strict: gSchema.bool.of(true) });
      })
      .rule((r) => {
        const { child, stage, k, at: earlier } = r.vars({ visit: TestVisit }).visit;
        const { at: later } = r.vars({ end: sittingEnds.bind({}) }).end;

        return r
          .atom(TestVisit, { at: earlier, child, k, stage })
          .atom(sittingEnds.bind({}), { at: later, by: PartEndBy.value.candidate, child, k, stage })
          .project({ child, earlier, later, stage, strict: gSchema.bool.of(true) });
      })
      .rule((r) => {
        const { child, stage, k, at: later } = r.vars({ suspension: TestSuspension }).suspension;
        const { at: earlier } = r.vars({ end: sittingEnds.bind({}) }).end;

        return r
          .atom(TestSuspension, { at: later, child, k, stage })
          .atom(sittingEnds.bind({}), { at: earlier, child, k, stage })
          .project({ child, earlier, later, stage, strict: gSchema.bool.of(true) });
      })
      .rule((r) => {
        const { child, stage, at: earlier } = r.vars({ visit: TestVisit }).visit;
        const { at: later } = r.vars({ end: sittingEnds.bind({}) }).end;

        return r
          .atom(TestVisit, { at: earlier, child, stage })
          .atom(sittingEnds.bind({}), { at: later, by: PartEndBy.value.candidate, child, stage })
          .project({ child, earlier, later, stage, strict: gSchema.bool.of(true) });
      })
      .rule((r) => {
        const { child, stage, at: earlier } = r.vars({ visit: TestVisit }).visit;
        const { at: later } = r.vars({ eventEnd: sittingEnds.bind({}) }).eventEnd;

        return r
          .atom(TestVisit, { at: earlier, child, stage })
          .atom(sittingEnds.bind({}), { at: later, by: PartEndBy.value.event, child, stage })
          .project({ child, earlier, later, stage, strict: gSchema.bool.of(false) });
      })
      .rule((r) => {
        const { child, stage, at: earlier } = r.vars({ suspension: TestSuspension }).suspension;
        const { at: later } = r.vars({ end: sittingEnds.bind({}) }).end;

        return r
          .atom(TestSuspension, { at: earlier, child, stage })
          .atom(sittingEnds.bind({}), { at: later, child, stage })
          .project({ child, earlier, later, stage, strict: gSchema.bool.of(true) });
      })
      .rule((r) => {
        const { child, stage, at: earlier } = r.vars({ presented: TestPresented }).presented;
        const { at: later } = r.vars({ end: sittingEnds.bind({}) }).end;

        return r
          .atom(TestPresented, { at: earlier, child, stage })
          .atom(sittingEnds.bind({}), { at: later, child, stage })
          .project({ child, earlier, later, stage, strict: gSchema.bool.of(true) });
      })

/**
   * Two instants of a sitting, by what they are: `earlier` must come before `later`, or be the same
   * instant where `strict` is false. Every pair is of the sitting's one clock, so its order is the
   * order the calls were committed. A sitting's end by the delivery's event (`event`) may be at a
   * candidate session's own start: a CAT 1.0 start that leaves nothing to present opens the
   * sitting's session and ends the test in one write (`#ledger/grading/writes.schema.ts`
   * catStartGradedOf; the coordinator's ruling C1); an end by the candidate is a call after its
   * session's start.
   */
  const SittingOrder = gSchema.derivedRelation("SittingOrder", (r) => { const source = SittingOrderRules.bind({}); const { row } = r.vars({ row: source }); return r.atom(source, { child: row.child, earlier: row.earlier, later: row.later, stage: row.stage, strict: row.strict }).project({ child: row.child, earlier: row.earlier, later: row.later, stage: row.stage, strict: row.strict }) });

  /**
   * Each presentation of a member of a linear part of a sitting beside each presentation of the
   * member its sitting places next in the same part (`MemberPlace`, the next one's prior its place;
   * `TestMember.part`, both members' one part, linear): "Once the candidate moves on they are not
   * permitted to return" (Table 5.159.4), so every presentation of a member comes before every
   * presentation of the member after it. With "Linear in order" (each presented member's
   * predecessor in its part presented) that is every later presentation never of a member before
   * the earlier's: a later presentation of a member behind an earlier one's has, between the two,
   * the member after it presented no later than the earlier one, its predecessors all presented by
   * then. So one key probe a presentation, each way, states the law, where every earlier
   * presentation of the sitting would be read. The sitting's places are one chain through every
   * part, and a pair that crosses a part boundary is no pair of this relation: a part's order
   * against the part before it is "Parts in turn" (`#ledger/part-ends.schema.ts`), so a nonlinear part is
   * free within itself, and a linear part's first member needs no member of the part before it.
   * Both places and both members' part are matched before either presentation: from either
   * presentation a judge reads its member's place by its path, the other member's by place and
   * prior, each member's part by its document, and the other's presentations by that member's path,
   * never the sitting's every presentation.
   */
  const LinearPresentations = gSchema.derivedRelation(
    "LinearPresentations",
    (r) => {
      const { child, stage, package: pkg, path } = r.vars({ sitting: TestSession }).sitting;
      const member = r.vars({ member: openPresented.bind({}) }).member;
      const after = r.vars({ after: openPresented.bind({}) }).after;
      const { place } = r.vars({ memberPlace: MemberPlace }).memberPlace;
      const { prior } = r.vars({ afterPlace: MemberPlace }).afterPlace;
      const { part } = r.vars({ memberPart: SittingMember }).memberPart;

      return r
        .atom(TestSession, { child, package: pkg, path, stage })
        .atom(MemberPlace, { child, package: member.package, path: member.path, place, stage })
        .atom(MemberPlace, { child, package: after.package, path: after.path, prior, stage })
        .atom(SittingMember, {
          document: member.path,
          itemPackage: member.package,
          package: pkg,
          part,
          path,
        })
        .atom(SittingMember, {
          document: after.path,
          itemPackage: after.package,
          package: pkg,
          part,
          path,
        })
        .atom(SittingPart, {
          navigation: NavigationMode.value.linear,
          package: pkg,
          path,
          start: part,
        })
        .atom(openPresented.bind({}), {
          at: member.at,
          child,
          package: member.package,
          path: member.path,
          stage,
        })
        .atom(openPresented.bind({}), {
          at: after.at,
          child,
          package: after.package,
          path: after.path,
          stage,
        })
        .select(gSchema.eq(prior, place))
        .project({ after: after.at, child, member: member.at, stage });
    },
  );

  /**
   * A sitting's laws against its test (IMPL-TESTOP): members completely and only, one attempt each,
   * submitted together, in turn, each placed and a shuffling section's members ranked; that no
   * attempt follows its sitting's end is "Inside a candidate session".
   */
  const testLaws = testLawsOf(ledger, openPresented);

  /**
   * A sitting's CAT candidate sessions' laws against its test and its adaptive sections' pools
   * (docs/cat/laws.md, "Candidate sessions").
   */
  const catLaws = catSessionLawsOf(ledger);

  /**
   * Each attempt's status and what it waits for, the sittings that are final, and each sitting's
   * run in force.
   */
  const results = resultRelationsOf(ledger, parts.sittingEnds);

  /**
   * What a recorded application's request is made of, and the laws that bound its answer.
   */
  const operands = applicationOperandRelationsOf(ledger);

  /**
   * The items served for credit: those no reason leaves unservable (IMPL-GRADABLE), each
   * engine-scored one in its pool alone.
   */
  const servable = servableOf(ledger, testLaws.PoolPlace);

  const graded = gradedLawsOf(ledger);
  const attempts = sessionAttemptsOf(ledger);

  const deliveryRelations = [
    DeliveredTest,
    RecordedRefItem,
    RanOutDuration,
    InTimeDuration,
    ItemDuration,
    TimedSittingPart,
    PartAllowance,
    BudgetTwice,
    BudgetFloor,
    PartStart,
    OnScreenTime,
    PieceThrough,
    OnScreenRunOut,
    PartRunOut,
    PastLatest,
    WindowSuspension,
    EndReach,
    ClockStep,
    ClockAhead,
    PartStop,
    ClockReach,
    StretchReach,
    FirstWindow,
    ClockLatest,
    ClockNext,
    UnclockedOpen,
    UnclockedEnded,
    PartMinimum,
    MinimumEnd,
    BankedBudget,
    PartRange,
    TimedPresentation,
    SittingOrder,
    LinearPresentations,
    TestSnapshot,
    SessionSnapshot,
    TimedResponse,
    PresentTime,
    LastPresence,
    ...parts.relations,
    ...testLaws.relations,
    ...catLaws.relations,
    ...servable.relations,
    ...results.relations,
    ...attempts.relations,
    ...sessionControls.relations,
    ...operands.relations,
    ...graded.relations,
  ] as const;
  /**
   * Inside a candidate session: every response snapshot of a sitting lies inside one of its
   * candidate sessions.
   */
  const testSnapshotOfItsSession = named(
    "Test snapshot of its session",
    gSchema.inclusion(
      "TestSnapshot_child_stage_package_path_at_in_SessionSnapshot", gSchema.hidden, gSchema.on(TestSnapshot, (x) => [x.child, x.stage, x.package, x.path, x.at]),
      gSchema.on(SessionSnapshot, (x) => [x.child, x.stage, x.package, x.path, x.at]),
    ),
  );

  /**
   * Response in time: a response the candidate gave to a member of a timed part arrived, by the
   * database's stamp, by the instant the part's time ran out and the in-flight grace past it.
   */
  const responseInTime = named(
    "Response in time",
    gSchema.tupleConstraint("Response_in_time", gSchema.hidden, TimedResponse, (t) => gSchema.le(t.arrived, t.ranOut)),
  );

  const deliveryLaws = [
    named(
      "Recorded at its item",
      gSchema.inclusion(
        "RecordedRefItem_itemPackage_itemPath_in_RecordedItem", gSchema.hidden, gSchema.on(RecordedRefItem, (x) => [x.itemPackage, x.itemPath]),
        gSchema.on(RecordedItem, (x) => [x.package, x.path]),
      ),
    ),
    named(
      "Delivered shape",
      gSchema.inclusion("TestSession_package_path_in_DeliveredTest_package_path", gSchema.hidden, gSchema.on(TestSession, (x) => [x.package, x.path]), gSchema.on(DeliveredTest, (x) => [x.package, x.path])),
    ),
    named(
      "Registered delivered",
      gSchema.inclusion(
        "CatSectionRequest_testPackage_path_in_DeliveredTest", gSchema.hidden, gSchema.on(CatSectionRequest, (x) => [x.testPackage, x.path]),
        gSchema.on(DeliveredTest, (x) => [x.package, x.path]),
      ),
    ),
    named(
      "Timed part budgeted",
      gSchema.inclusion(
        "TimedSittingPart_child_stage_part_in_PartAllowance", gSchema.hidden, gSchema.on(TimedSittingPart, (x) => [x.child, x.stage, x.part]),
        gSchema.on(PartAllowance, (x) => [x.child, x.stage, x.part]),
      ),
    ),
    named(
      "Budget of a timed part",
      gSchema.inclusion(
        "PartBudget_child_stage_part_in_TimedSittingPart", gSchema.hidden, gSchema.on(PartBudget, (x) => [x.child, x.stage, x.part]),
        gSchema.on(TimedSittingPart, (x) => [x.child, x.stage, x.part]),
      ),
    ),
    named(
      "Budget of a timed part",
      gSchema.inclusion(
        "PartUnlimited_child_stage_part_in_TimedSittingPart", gSchema.hidden, gSchema.on(PartUnlimited, (x) => [x.child, x.stage, x.part]),
        gSchema.on(TimedSittingPart, (x) => [x.child, x.stage, x.part]),
      ),
    ),
    named(
      "One budget a part",
      gSchema.tupleConstraint("One_budget_a_part", gSchema.hidden, BudgetTwice, (b) => gSchema.lt(b.micros, b.micros)),
    ),
    named(
      "Budget never below its limit",
      gSchema.tupleConstraint("Budget_never_below_its_limit", gSchema.hidden, BudgetFloor, (b) =>
        gSchema.ge(b.micros, b.floor),
      ),
    ),
    named(
      "Presented in time",
      gSchema.tupleConstraint("Presented_in_time", gSchema.hidden, TimedPresentation, (p) => gSchema.le(p.arrived, p.ranOut)),
    ),
    named(
      "Latest window",
      gSchema.tupleConstraint("Latest_is_last", gSchema.hidden, PastLatest, (l) => gSchema.lt(l.n, l.n)),
    ),
    named(
      "Window in its session",
      gSchema.tupleConstraint("Window_to_its_suspension", gSchema.hidden, WindowSuspension, (w) => gSchema.le(w.last, w.suspended)),
    ),
    named(
      "End at a window",
      gSchema.tupleConstraint("End_within_its_window", gSchema.hidden, EndReach, (e) =>
        gSchema.and(gSchema.lt(e.from, e.reach), gSchema.le(e.reach, e.end)),
      ),
    ),
    named(
      "Clock on screen",
      gSchema.inclusion(
        "PartClock_child_stage_part_in_ClockReach_child_stage_part", gSchema.hidden, gSchema.on(PartClock, (x) => [x.child, x.stage, x.part]),
        gSchema.on(ClockReach, (x) => [x.child, x.stage, x.part]),
      ),
    ),
    named(
      "Clock on screen",
      gSchema.tupleConstraint("Clock_from_its_cut", gSchema.hidden, ClockReach, (c) => gSchema.eq(c.lower, c.from)),
    ),
    named(
      "Clock on screen",
      gSchema.tupleConstraint("Clock_to_its_cut", gSchema.hidden, ClockReach, (c) => gSchema.eq(c.upper, c.to)),
    ),
    named(
      "Clock on screen",
      gSchema.tupleConstraint("Stretch_from_its_cut", gSchema.hidden, StretchReach, (c) => gSchema.eq(c.lower, c.from)),
    ),
    named(
      "Clock on screen",
      gSchema.tupleConstraint("Clock_from_its_anchor", gSchema.hidden, FirstWindow, (f) =>
        gSchema.or(
          gSchema.eq(f.first, f.anchor),
          gSchema.and(
            gSchema.eq(f.first, gSchema.add(f.anchor, 1n)),
            gSchema.le(f.anchorLast, f.start),
          ),
        ),
      ),
    ),
    named(
      "Clock on screen",
      gSchema.tupleConstraint("Clock_at_the_latest_window", gSchema.hidden, ClockLatest, (c) => gSchema.eq(c.window, c.latest)),
    ),
    named(
      "Clock on screen",
      gSchema.tupleConstraint("Clock_to_its_last_window", gSchema.hidden, ClockNext, (c) => gSchema.ge(c.from, c.stop)),
    ),
    named(
      "Clock on screen",
      gSchema.tupleConstraint("Unclocked_open_part_unseen", gSchema.hidden, UnclockedOpen, (u) =>
        gSchema.and(gSchema.eq(u.latest, u.anchor), gSchema.le(u.anchorLast, u.start)),
      ),
    ),
    named(
      "Clock on screen",
      gSchema.tupleConstraint("Unclocked_ended_part_unseen", gSchema.hidden, UnclockedEnded, (u) => gSchema.ge(u.from, u.to)),
    ),
    named(
      "Stretches in turn",
      gSchema.tupleConstraint("Clock_window_in_turn", gSchema.hidden, ClockStep, (s) =>
        gSchema.eq(s.window, gSchema.add(s.priorWindow, 1n)),
      ),
    ),
    named(
      "Stretches in turn",
      gSchema.tupleConstraint("Clock_past_its_stretches", gSchema.hidden, ClockAhead, (c) => gSchema.lt(c.n, c.n)),
    ),
    named(
      "Banked time",
      gSchema.tupleConstraint("Clock_banked", gSchema.hidden, ClockStep, (s) => gSchema.eq(s.banked, s.reached)),
    ),
    named(
      "Ended past its minimum",
      gSchema.tupleConstraint("Ended_past_its_minimum", gSchema.hidden, MinimumEnd, (m) => gSchema.ge(m.counted, m.micros)),
    ),
    named(
      "Rolled below its budget",
      gSchema.tupleConstraint("Rolled_below_its_budget", gSchema.hidden, BankedBudget, (b) => gSchema.lt(b.banked, b.micros)),
    ),
    named(
      "Sitting order",
      gSchema.tupleConstraint("Sitting_order", gSchema.hidden, SittingOrder, (o) =>
        gSchema.or(
          gSchema.gt(o.later, o.earlier),
          gSchema.and(gSchema.not(o.strict), gSchema.eq(o.later, o.earlier)),
        ),
      ),
    ),
    named(
      "Linear never back",
      gSchema.tupleConstraint("Linear_never_back", gSchema.hidden, LinearPresentations, (p) => gSchema.lt(p.member, p.after)),
    ),
    testSnapshotOfItsSession,
    responseInTime,
    ...parts.laws,
    ...testLaws.laws,
    ...catLaws.laws,
    ...servable.laws,
    ...results.laws,
    ...sessionControls.laws,
    ...operands.laws,
  ] as const;

  /**
   * The delivery level's own: its layer over the sessions level, and the record of its relations and its bases'.
   */
  const level = levelOver(layerName(root, "delivery"), [ledger], deliveryRelations, [...deliveryLaws, ...graded.laws]);

  /**
   * Every declaration the levels to this one build, the levels' below first (the sessions level's layer among them,
   * which no module names), then its own layer and every query a relation, a law or another query reads. The
   * instantiating module spreads this array into its one array of every level's declarations, so descOf reaches each.
   */
  const declarations: ReadonlyArray<Declaration> = [
    ...ledger.declarations,
    level.layer,
    ...parts.declarations,
    openPresented,
    ...sessionControls.declarations,
    undeliveredTests,
    presentedSpans,
    testSnapshots,
    sessionSnapshots,
    lastPresences,
    memberParts,
    timedParts,
    timedSittingParts,
    minimumParts,
    sittingMinimums,
    PartAllowanceRules,
    partStops,
    partStarts,
    partPieces,
    clockRunOuts,
    partAnchors,
    ClockReachRules,
    FirstWindowRules,
    MinimumEndRules,
    UnclockedEndedRules,
    memberPlaces,
    adaptiveOnward,
    testParts,
    throughCounts,
    partSizes,
    unlateRunOuts,
    latestMoments,
    presentPieces,
    SittingOrderRules,
    ...testLaws.declarations,
    ...catLaws.declarations,
    ...results.declarations,
    ...operands.declarations,
    ...servable.declarations,
    ...graded.declarations,
    ...attempts.declarations,
  ];

  return {
    ...level,
    declarations,
    /** The registry's roster enumerations, carried up so a level built on this one reads them. */
    enumerations: ledger.enumerations,
    /** The application's type of a learner, carried up so a level built on this one types its learners by it. */
    learner: ledger.learner,
    /** The timed parts of each test and the `max-time` each is timed by, which an application's own limits read. */
    timedParts,
  };
};

/**
 * The Delivery level of the installation whose root is `Root`.
 */
export type DeliveryLevel<Root extends string, Learner extends AnyLearnerBinding> = ReturnType<
  typeof deliveryOf<Root, Learner>
>;

/**
 * PresenceGrace: how long after a sitting's latest presence window ends a beacon still extends it,
 * in microseconds on the database's clock, three seconds, three beacon periods: a beacon later than
 * this opens a window of its own, so the gap between them is credited to nothing. A false split
 * only undercounts the gap, never overcounts.
 *
 * @limitKind published
 * @owner Bjorn, the owner, in the presence design he approved on 2026-11-23
 * @unit microseconds
 * @scope the longest gap, on the database's clock, between a sitting's latest window's last beacon
 *   and the beacon that extends it
 * @constraint protocol constant
 * @source edullm's out/rc-cutover/decisions-for-bjorn.html, items 1 and 2a, approved "1 yes (ii) ·
 *   2 a yes"; the design is out/rc-cutover/PRESENCE.md, "The write: the beacon"
 * @quote if the sitting's latest window ended within **3 s**, extend its range to now.
 * @verified 2026-11-23
 */
export const presenceGraceMicros = 3_000_000n;
