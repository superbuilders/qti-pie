/**
 * A test session in the ledger: a child taking a whole QTI 3.0.1 assessment test, each fact at the
 * database's instant. QTI's words for it, from the information model (`info301.txt`):
 *
 * - **The test session** (§2.8): "a group of assessment-items with an associated set of rules that
 *   determine which of the items the candidate sees, in what order, and in what way the candidate
 *   interacts with them". A stage that delivers a test holds one {@link TestSession}, and one item
 *   session per item ref of the test, all in their initial state: "In effect, item sessions are
 *   created in the initial state for all items at the start of the test and are maintained in
 *   parallel" (§2.2.1).
 * - **Candidate sessions** (§2.2.1): "During each attempt the candidate interacts with the item
 *   through one or more candidate sessions. At the end of a candidate session the item may be
 *   placed into the suspended state ready for the next candidate session." A {@link TestVisit} is
 *   one candidate session of the whole test, the first its start and each later one a resumption; a
 *   {@link TestSuspension} ends one, and every item session of the test is then suspended. A test's
 *   time is its candidate sessions' time: "the time between the beginning and the end of the item
 *   session minus any time the session was in the suspended state" (§2.2.2.2), and for a test "the
 *   durations of all the item sessions plus any other time spent navigating that part of the test"
 *   (§2.8.5).
 * - **Navigation** (§2.8.2): "A qti-test-part in linear mode restricts the candidate to attempt each
 *   item in turn. Once the candidate moves on they are not permitted to return." A
 *   {@link TestPresented} is the item the candidate is shown from its instant on, the item session
 *   entering the interacting state, so the items a linear part presents run in document order and
 *   never back.
 * - **The end of a part** (§5.159.5, §4.6): "In simultaneous mode the candidate's responses are all
 *   submitted together at the end of the testPart." {@link PartEnd} is a part's end, the
 *   candidate's move on out of it, its submission, or the delivery engine's close: "The end of an
 *   attempt, and therefore response processing, must only take place in direct response to a user
 *   action or in response to some expected event, such as the end of a test" (§4.6). A test's parts
 *   are one sequence, "the first item of the first section of the first test part … through to the
 *   last item of the last section of the last test part" (§5.98), so they end in that order, and
 *   the sitting's end is its last part's (`SittingEnd`, `#ledger/part-ends.ts`), derived, never
 *   stored.
 * - **Time limits** (§2.8.5, Table 7.40): "max-time … This is the maximum duration, in seconds,
 *   allocated to the test", and "The allow-late-submission attribute regulates whether a
 *   candidate's response that is beyond the max-time should still be accepted", `Default =
 *   "false".` Each part has one clock: "For qti-assessment-sections, qti-test-parts and whole
 *   qti-assessment-tests the time limits relate to the durations of all the item sessions plus any
 *   other time spent navigating that part of the test" (§7.40). {@link PartBudget} is a timed
 *   part's applied limit; "the durations may be changed depending on the relevant accessibility
 *   values in the Personal Needs & Preferences settings for the learner" (§2.8.5): what an
 *   application grants a learner (AfA PNP 3.0's `additional-testing-time`) it applies by AfA's one
 *   function and states here.
 *
 * Every instant of a sitting's candidate sessions, presentations and end is one clock,
 * {@link TestMoment}'s, whose child is the sitting: each call on a sitting stamps one moment above
 * every moment the sitting holds, so its visits, suspensions, presentations and end are ordered as
 * they were committed (grizzle's README, Instants). The response values a candidate gives are the
 * item sessions' own (`ResponseSnapshot`), on each item session's clock.
 *
 * This module states the stored relations and the laws a level states over its own relations: keys,
 * containments and the `pred` chain of candidate sessions. Every law that reads a join is a rule
 * over a query of the level above, `#delivery.ts`.
 */
import * as g from "@bjornpagen/grizzle/schema";
import { DecisionSeed, LearnerId, SittingKey } from "#ledger/keys.ts";
import { named } from "#ledger/laws.ts";
import type { RegistryLevel } from "#ledger/registry/levels.schema.ts";

import { clockTop, Micros, asMicros, BrowserReading, Moment, PartEndBy } from "./sittings.schema.ts"
export * from "./sittings.schema.ts"

/**
 * A span of time in microseconds, the resolution of the database's instants, exactly, a whole
 * numeric: a timed part's applied limit, computed exactly from its `max-time` and the candidate's
 * additional testing time, which an application's level states (`PartBudget`), and the time a part
 * clock banked (`PartClock`, `PartStretch`). Twenty digits hold every applied limit DeliveredTest
 * admits, about 4 × 10^18 microseconds, and its difference with an instant.
 */
export const microsKey = Symbol("Micros");



/**
 * A timed sitting's time as an application states it, in microseconds.
 */
export const toMicros = (<V>(value: V): V => value);



/**
 * A numeric a query computes, a span of microseconds.
 */
export type NumericTerm = g.TermOf<typeof g.numeric, unknown, unknown>;





/**
 * An end of a presence window: an instant on the database's clock in microseconds since the Unix
 * epoch, from 0 to {@link clockTop}, never a stored `instant`, which no span holds. A window's end
 * is one past its last reading, so the top is an end and no reading. It and a stamped instant
 * compare as readings of one clock (`Type.base` of the instant), never as one clock's order.
 */
export const momentKey = Symbol("Moment");



/**
 * A reading of the database's clock in microseconds since the Unix epoch, the instant a call's
 * transaction began (`clocked(…, { now: "micros" })`, `transaction_timestamp()`): one below
 * {@link Moment}'s top, so the microsecond past it is a window's end with no guard.
 */
export const readingKey = Symbol("Reading");

export const Reading = named(
  "Presence reading",
  g.checkedRefinement("Reading", g.int8, (t) => g.between(t, 0n, clockTop - 1n)),
);

/**
 * The browser's reading of the database's clock when the candidate gave a response, in
 * microseconds since the Unix epoch, as the application sends it: the browser's estimate, a sensor
 * reading of a clock of its own, which may run ahead of the database's or behind it. A type of its
 * own, so no term compares it with an instant or a {@link Reading} without a cast, and no law
 * relates it to either: the two clocks share no order, so a reading ahead of the database's stamp
 * is evidence of skew, never a refusal.
 */
export const browserReadingKey = Symbol("BrowserReading");



/**
 * The browser's reading as the application sends it.
 */
export const toBrowserReading = (<V>(value: V): V => value);

/**
 * A browser's reading as a value: a bigint minted under its contract.
 */
export type BrowserReadingValue = g.Marked<bigint, typeof browserReadingKey>;





/**
 * A sitting's standing, in the order a sitting moves through them (§2.2.1, the item session's
 * states as its candidate sessions take them): `unstarted` before its first candidate session,
 * `open` in one, `suspended` between two, `ended` once its last part has ended, and `final` once
 * its outcomes are (`SittingFinal`). What each sitting program reads back
 * (`#ledger/sitting-queries.ts` sittingStandingOf), so an application maps a call's outcome in its
 * own transaction.
 */
export const SittingStanding = g.enumeration("SittingStanding", [
  "unstarted",
  "open",
  "suspended",
  "ended",
  "final",
]);

/**
 * The stored relations of a test session and the laws over them alone, for the ledger's own level.
 *
 * - **TestSession** `(child, stage) → package, path, seed`: the learner's sitting `stage` delivers
 *   the test whose document is `path` in `package`, drawn under its decision's `seed`; `stage` is
 *   an opaque key the application assigns, the one an item session of the sitting names too. Each
 *   member's item session is derived from it (`#ledger/ledger.ts` ItemSession), and the seed its
 *   processing draws under is `@qti-pie/processing` processingSeed of it.
 * - **TestMoment** `(child, stage, at)`: an instant at which the candidate acted on the sitting, the
 *   sitting's clock.
 * - **TestVisit** `(child, stage, k) → at`: the sitting's `k`-th candidate session began at `at`, the
 *   first its start.
 * - **TestSuspension** `(child, stage, k) → at`: candidate session `k` ended at `at`, the sitting
 *   suspended.
 * - **PartBudget** `(child, stage, part) → micros`: the applied limit of the sitting's timed part
 *   whose element starts at `part`, its `max-time` with the candidate's additional testing time
 *   applied, which the application computes with AfA PNP 3.0's one function,
 *   `@qti-pie/afa-pnp/time.ts` maxTimeWithAdditionalTime, in whole microseconds, the ceiling of its
 *   seconds (the nearest may fall below a fractional `max-time`), and states at the take: "the
 *   durations may be changed depending on the relevant accessibility values in the Personal Needs &
 *   Preferences settings for the learner" (§2.8.5). A **PartUnlimited** `(child, stage, part)`
 *   states that the candidate's is `unlimited` (AfA Table 5.6.3), so the part has no maximum. Each
 *   timed part of a sitting has exactly one of the two (`#ledger/delivery.ts` "Timed part
 *   budgeted").
 * - **TestPresented** `(child, stage, at) → k, package, path`: from `at` on, in candidate session
 *   `k`, the candidate is shown the item whose document is `path`.
 * - **PartEnd** `(child, stage, part) → at, by, k, reach`: the end of the sitting's test part whose
 *   element starts at `part` (pantry's `TestPart.start`), in candidate session `k`, one write with
 *   its grade whoever ends it (QTI 3.0.1 §2.2.4: the end submits every item unvalidated), by whom
 *   ({@link PartEndBy}): the candidate's own, or the delivery's "expected event" (§2.5: "The end of
 *   an attempt ... must only take place in direct response to a user action or in response to some
 *   expected event, such as the end of a test"), an administration's end of the sitting, or the end
 *   of a test whose last adaptive section's session ended, nothing left to present. An end after
 *   the part's time ran out is the end by time whoever wrote it, derived, never stored
 *   (`#ledger/delivery.ts` PartRunOut). A forced end writes every part it ends at its one instant.
 *   `reach` is where the sitting's presence stood when the end was written: the end of its latest
 *   window, `window` ({@link Moment}, one past its last sign), which "End at a window" holds past
 *   that window's first sign and at most its end, a later sign in it growing it. A sign of presence
 *   is stamped by no clock, so one committed just before an end may read an instant after the end's
 *   own stamp; the part's clock stops at the later of the two (`#ledger/delivery.ts` PartStop), so
 *   no part counts time the next one counts, and an end is never refused for a sign that committed
 *   before it.
 * - **Presence** `(child, stage, n) → began, during, k, priorEnd, priorK`: the candidate was there
 *   from `during`'s first sign of presence to its last, the sitting's `n`-th window of its signs,
 *   in candidate session `k`, which began at `began`, `[first, last + 1 µs)` on the database's
 *   clock ({@link Moment}), half-open, so a window of one sign is one microsecond, never empty, and
 *   credits nothing: a window credits its width less 1 µs. Each window records the end and the
 *   session of the window before it (`priorEnd`, `priorK`; the first, its own first sign and
 *   session), and generates its ends (`from`, `end`) and the ordinal before it (`prior`), so the
 *   windows run gapless from 0, each starting at or after the end of the one before it, in its
 *   candidate session or a later one, and no two overlap ("Windows in turn"), and each lies in its
 *   session's span, from its start to its suspension ("Window in its session"): containments of
 *   stored fields and row checks, each a probe of the written row, never a read of the sitting's
 *   windows. **PresenceLatest** `(child, stage) → k, n` names the sitting's latest window and
 *   **PresenceSessionLast** `(child, stage, k) → n` each session's last ("Latest window": the
 *   latest window's, and the window before each window that opens a session), each a key probe: the
 *   one window a sign grows or is stale against, and the one a session's last sign is read from.
 *   Every sign of presence (a beacon, an entry, a resumption, a presentation, a save, an answer)
 *   puts the hull of its reading and the latest window where its last sign is within the grace of
 *   it in the same candidate session (`#ledger/sitting-programs.ts` presenceAt): it grows the
 *   latest window or opens one, so a sitting holds one row a stretch of presence, never one a sign.
 *   Open (`mutable(Presence)`, `mutable(PresenceLatest)`, `mutable(PresenceSessionLast)`), in the
 *   learner's unit, changed only under the child's exclusive borrow; a window is no moment of the
 *   sitting's clock, so it ends no presentation's span, and no QTI duration reads it: presence is
 *   the application's measure of time, a session's time is charged up to its last sign (H10), and
 *   an item's duration stays its presentations' (`#ledger/delivery.ts` ItemDuration).
 * - **PartClock** `(child, stage, part) → banked, during, n, window`: the clock of the sitting's part
 *   whose element starts at `part`, its time on screen from its start (§2.8.5; spec reading
 *   `part-time-on-screen`): `during`, its current stretch, the cut of its window (`window`, by
 *   ordinal) to the part, `[from, last sign + 1 µs)`, credited its width less 1 µs; `banked`, the
 *   credit of its earlier stretches; `n`, the current stretch's place, and `prior`, generated, the
 *   place before it (0 at the first), the key its last earlier stretch is probed at. Open
 *   (`mutable(PartClock)`), the one row a sign of presence extends in its put, so a part's counted
 *   time, `banked` and the current stretch's credit, is one probe. A part with no clock yet counted
 *   nothing.
 * - **PartStretch** `(child, stage, part, n) → before, during, window`: each earlier stretch of a
 *   part's clock, by its place, with the time banked before it and its window, inserted when a sign
 *   rolls the clock into a new window; it generates its ends, `reached` (the time banked before it
 *   and its own credit), and the place and window before its own (`prior`, `priorWindow`). Gapless
 *   from 0 and before the clock's own place, each banked in turn and in the window after the one
 *   before it, each to its window's end and, past the first, from its window's first sign:
 *   containments of those fields ("Banked time", "Stretches in turn", "Clock on screen").
 * - **SittingFinal** `(child, stage, at)`: the sitting's outcomes are final, at the instant they
 *   became so; one per sitting, and only of an ended one (`#ledger/part-ends.ts`, "Final after the
 *   end").
 * - **ShuffleRank** `(child, stage, package, path) → rank, ref, section`: the rank the member whose
 *   item document is `path` (its item ref at `ref`) takes in its sitting's order, where its section
 *   (`section`, the section's place in the test) has a `qti-ordering` that shuffles: "If 'true'
 *   causes the order of the child elements to be randomized" (§5.98.1). Its take draws it once, in
 *   the database, from its decision's seed over the test's package and the item ref's identifier
 *   (`#ledger/ordering.ts` orderingRank, plate's keyed digest), and a shuffling section presents
 *   its members in ascending rank, so the order is the sitting's fact from its start: a resumption,
 *   a review and the end read the one it began with, and two sittings of one test are two draws. No
 *   two members of a sitting share a rank, so the order is total.
 * - **MemberPlace** `(child, stage, package, path) → place, prior, ref, section`: the 1-based place
 *   the member whose item document is `path` takes in its sitting's order: the test's own order,
 *   its members' places ("If no ordering rule is given, assume that the elements are to be ordered
 *   in the order in which they are defined", §5.98), but a shuffling section's members in ascending
 *   ShuffleRank over the places the section's run holds; `prior`, the place before it; and `ref`
 *   and `section`, its item ref's place in the test and its section's, which the laws hold to the
 *   test's own rows by their keys (`#ledger/test-laws.ts` "Placed at its item ref"). Its take
 *   writes it after the ranks, once, so every reader of the order (the start, a resumption, the
 *   member after one, a review, the linear laws) reads one number by the sitting's key. No two
 *   members of a sitting share a place, nor a prior, so a member's neighbour is one key probe
 *   either way: the member whose place is its `prior`, or whose `prior` is its place; and a law
 *   over two neighbours reads their item refs from their rows, never a test's members by document.
 *   Its `package` and `path` are its item's (SV-KEY-01): the test's own package, or the one a
 *   `qti-package:` item ref names (spec reading `package-item-ref`), and "Placed item of its
 *   package" holds them to a document of that package, a containment of an ordinary Learner
 *   relation into the sealed Package unit, through which a stored relation of the sitting reaches
 *   the item's own package.
 *
 * A candidate session is the sitting's next only after the one before it was suspended, so they run
 * gapless from 0 and at most one is open: `pred` of a visit's `k` is a suspension's.
 */
export const sittingTablesOf = (qti: RegistryLevel<string>) => {
  const { Document, Package } = qti.relations;

  /**
   * A package as the ledger names it in a key, the ledger's own (`#ledger.ts`): the name it is
   * published under.
   */
  const PackageName = Package.heading.package;

  /**
   * A test or an item as the ledger names it: its document's path in its package (SPEC-AUDIT
   * SV-KEY-01: a test and an item are each `(package, path)`).
   */
  const DocumentPath = Document.heading.path;

  const sitting = { child: LearnerId, stage: SittingKey } as const;
  const TestSession = named(
    "One test session a sitting",
    g.relation(
      "TestSession",
      { ...sitting, package: PackageName, path: DocumentPath, seed: DecisionSeed },
      (r) => [r.child, r.stage],
    ),
  );
  const TestMoment = named(
    "Moment instant",
    g.relation("TestMoment", { ...sitting, at: g.transactionTime }, (r) => [r.child, r.stage, r.at]),
  );
  const TestVisit = named(
    "Candidate session place",
    g.relation("TestVisit", { ...sitting, at: g.transactionTime, k: g.natural }, (r) => [r.child, r.stage, r.k]),
  );
  const TestSuspension = named(
    "Candidate session place",
    g.relation("TestSuspension", { ...sitting, at: g.transactionTime, k: g.natural }, (r) => [r.child, r.stage, r.k]),
  );
  const PartBudget = named(
    "One budget a part",
    g.relation("PartBudget", { ...sitting, micros: Micros, part: g.natural }, (r) => [r.child, r.stage, r.part]),
  );
  const PartUnlimited = named(
    "One budget a part",
    g.relation("PartUnlimited", { ...sitting, part: g.natural }, (r) => [r.child, r.stage, r.part]),
  );
  const TestPresented = named(
    "Moment instant",
    g.relation(
      "TestPresented",
      { ...sitting, at: g.transactionTime, k: g.natural, package: PackageName, path: DocumentPath },
      (r) => [r.child, r.stage, r.at],
    ),
  );
  const PartEnd = named(
    "One end a part",
    g.relation(
      "PartEnd",
      {
        ...sitting,
        at: g.transactionTime,
        by: PartEndBy.one,
        k: g.natural,
        part: g.natural,
        reach: Moment,
        window: g.natural,
      },
      (r) => [r.child, r.stage, r.part],
    ),
  );
  const Presence = named(
    "Presence window",
    g.relation("Presence", g.withComputed({
        ...sitting,
        began: g.timestamp,
        during: g.range(Moment),
        k: g.natural,
        n: g.natural,
        priorEnd: Moment,
        priorK: g.natural,
      }, (r) => ({
        end: g.computed(Moment, g.upper(r.during)),
        from: g.computed(Moment, g.lower(r.during)),
        prior: g.computed(g.int8, g.cast(g.int8, g.sub(r.n, 1n))),
      })), (r) => [r.child, r.stage, r.n]),
  );
  const PresenceLatest = named(
    "Presence window",
    g.relation("PresenceLatest", { ...sitting, k: g.natural, n: g.natural }, (r) => [r.child, r.stage]),
  );
  const PresenceSessionLast = named(
    "Presence window",
    g.relation("PresenceSessionLast", { ...sitting, k: g.natural, n: g.natural }, (r) => [r.child, r.stage, r.k]),
  );
  const PartClock = named(
    "Part clock",
    g.relation("PartClock", g.withComputed({
        ...sitting,
        banked: Micros,
        during: g.range(Moment),
        n: g.natural,
        part: g.natural,
        window: g.natural,
      }, (r) => ({
        prior: g.computed(
          g.natural,
          g.cast(g.natural, g.greatest(
              g.cast(g.int8, g.sub(r.n, 1n)),
              g.int8.of(0n),
            )),
        ),
      })), (r) => [r.child, r.stage, r.part]),
  );
  const PartStretch = named(
    "Part clock",
    g.relation("PartStretch", g.withComputed({
        ...sitting,
        before: Micros,
        during: g.range(Moment),
        n: g.natural,
        part: g.natural,
        window: g.natural,
      }, (r) => ({
        end: g.computed(Moment, g.upper(r.during)),
        from: g.computed(Moment, g.lower(r.during)),
        prior: g.computed(g.int8, g.cast(g.int8, g.sub(r.n, 1n))),
        priorWindow: g.computed(g.int8, g.cast(g.int8, g.sub(r.window, 1n))),
        reached: g.computed(
          Micros,
          asMicros(
            g.add(
              r.before,
              g.cast(g.numericOf(20, 0), g.sub(
                  g.sub(
                    g.upper(r.during),
                    g.lower(r.during),
                  ),
                  1n,
                )),
            ),
          ),
        ),
      })), (r) => [r.child, r.stage, r.part, r.n]),
  );
  /**
   * A sitting whose outcomes are final, stored at the instant the write that made it so stamps (a
   * clock whose child is the sitting), one row per sitting: the fact the application awaits (den
   * awaits only a stored relation, the lead's ruling of 2026-11-20). The Delivery level's laws hold
   * it to its condition, `SettledSitting`, both ways. HANDOVER: once den awaits a derived relation,
   * this relation is `SettledSitting` itself, a hard cutover.
   */
  const SittingFinal = named(
    "Final instant",
    g.relation("SittingFinal", { ...sitting, at: g.transactionTime }, (r) => [r.child, r.stage, r.at]),
  );
  const ShuffleRank = named(
    "One rank a member",
    g.relation(
      "ShuffleRank",
      {
        ...sitting,
        package: PackageName,
        path: DocumentPath,
        rank: g.sha256,
        ref: g.natural,
        section: g.natural,
      },
      (r) => [r.child, r.stage, r.package, r.path],
    ),
  );
  const MemberPlace = named(
    "One place a member",
    g.relation(
      "MemberPlace",
      {
        ...sitting,
        package: PackageName,
        path: DocumentPath,
        place: g.natural,
        prior: g.int8,
        ref: g.natural,
        section: g.natural,
      },
      (r) => [r.child, r.stage, r.package, r.path],
    ),
  );
  const moment = (
    r: typeof TestVisit | typeof TestSuspension | typeof TestPresented | typeof PartEnd,
  ) =>
    named(
      "Moment",
      g.inclusion("r_child_stage_at_in_TestMoment_child_stage_at", g.hidden, g.on(r, (x) => [x.child, x.stage, x.at]), g.on(TestMoment, (x) => [x.child, x.stage, x.at])),
    );

  const tables = {
    MemberPlace,
    PartBudget,
    PartClock,
    PartEnd,
    PartStretch,
    PartUnlimited,
    Presence,
    PresenceLatest,
    PresenceSessionLast,
    ShuffleRank,
    SittingFinal,
    TestMoment,
    TestPresented,
    TestSession,
    TestSuspension,
    TestVisit,
  } as const;

  /**
   * Placed from the first: each prior of a place after a sitting's first is a member's place, so
   * with the check that a place follows its prior by one, a sitting's places are 1 to its count of
   * members.
   */
  const placedPriors = named(
    "Placed from the first",
    g.inclusion(
      "MemberPlace_where_child_stage_prior_in_MemberPlace_child_stage_place", g.hidden, g.on(
        g.select(MemberPlace, (p) => g.gt(p.place, 1n)), (x) => [x.child, x.stage, x.prior]),
      g.on(MemberPlace, (x) => [x.child, x.stage, x.place]),
    ),
  );

  const laws = [
    named(
      "Moment of its test session",
      g.inclusion("TestMoment_child_stage_in_TestSession_child_stage", g.hidden, g.on(TestMoment, (x) => [x.child, x.stage]), g.on(TestSession, (x) => [x.child, x.stage])),
    ),
    moment(TestVisit),
    moment(TestSuspension),
    moment(TestPresented),
    moment(PartEnd),
    named("Moment key", g.key("TestVisit_child_stage_at_key", g.hidden, g.on(TestVisit, (x) => [x.child, x.stage, x.at]))),
    named("Moment key", g.key("TestSuspension_child_stage_at_key", g.hidden, g.on(TestSuspension, (x) => [x.child, x.stage, x.at]))),
    named(
      "Visits between suspensions",
      g.inclusion(
        "TestVisit_child_stage_pred_k_in_TestSuspension_child_stage_k", g.hidden, g.on(TestVisit, (x) => [x.child, x.stage, g.pred(x.k)]),
        g.on(TestSuspension, (x) => [x.child, x.stage, x.k]),
      ),
    ),
    named(
      "Suspension of a visit",
      g.inclusion(
        "TestSuspension_child_stage_k_in_TestVisit_child_stage_k", g.hidden, g.on(TestSuspension, (x) => [x.child, x.stage, x.k]),
        g.on(TestVisit, (x) => [x.child, x.stage, x.k]),
      ),
    ),
    named(
      "Presented in a visit",
      g.inclusion(
        "TestPresented_child_stage_k_in_TestVisit_child_stage_k", g.hidden, g.on(TestPresented, (x) => [x.child, x.stage, x.k]),
        g.on(TestVisit, (x) => [x.child, x.stage, x.k]),
      ),
    ),
    named(
      "End of a visit",
      g.inclusion("PartEnd_child_stage_k_in_TestVisit_child_stage_k", g.hidden, g.on(PartEnd, (x) => [x.child, x.stage, x.k]), g.on(TestVisit, (x) => [x.child, x.stage, x.k])),
    ),
    named(
      "Presence of its test session",
      g.inclusion("Presence_child_stage_in_TestSession_child_stage", g.hidden, g.on(Presence, (x) => [x.child, x.stage]), g.on(TestSession, (x) => [x.child, x.stage])),
    ),
    __v1_g_mutable__awaits_mutable_relation_under_its_lockGroup(/* v1: g.mutable(Presence) */),
    __v1_g_mutable__awaits_mutable_relation_under_its_lockGroup(/* v1: g.mutable(PresenceLatest) */),
    __v1_g_mutable__awaits_mutable_relation_under_its_lockGroup(/* v1: g.mutable(PresenceSessionLast) */),
    __v1_g_mutable__awaits_mutable_relation_under_its_lockGroup(/* v1: g.mutable(PartClock) */),
    named(
      "Windows in turn",
      g.inclusion(
        "Presence_where_child_stage_prior_priorEnd_priorK_in_Presence_child_stage_n_end_k", g.hidden, g.on(
          g.select(Presence, (p) => g.gt(p.n, 0n)), (x) => [x.child, x.stage, x.prior, x.priorEnd, x.priorK]),
        g.on(Presence, (x) => [x.child, x.stage, x.n, x.end, x.k]),
      ),
    ),
    named(
      "Windows in turn",
      g.tupleConstraint("Window_after_window", g.hidden, Presence, (p) =>
        g.and(
          g.ge(g.lower(p.during), p.priorEnd),
          g.or(g.gt(p.n, 0n), g.eq(p.priorEnd, g.lower(p.during))),
        ),
      ),
    ),
    named(
      "Windows in turn",
      g.tupleConstraint("Window_in_its_session_order", g.hidden, Presence, (p) =>
        g.and(
          g.ge(p.k, p.priorK),
          g.or(g.gt(p.n, 0n), g.eq(p.priorK, p.k)),
        ),
      ),
    ),
    named(
      "Window in its session",
      g.inclusion(
        "Presence_child_stage_k_began_in_TestVisit_child_stage_k_at", g.hidden, g.on(Presence, (x) => [x.child, x.stage, x.k, x.began]),
        g.on(TestVisit, (x) => [x.child, x.stage, x.k, x.at]),
      ),
    ),
    named(
      "Window in its session",
      g.tupleConstraint("Window_from_its_session", g.hidden, Presence, (p) =>
        g.ge(g.lower(p.during), p.began),
      ),
    ),
    named(
      "Latest window",
      g.inclusion("Presence_child_stage_in_PresenceLatest_child_stage", g.hidden, g.on(Presence, (x) => [x.child, x.stage]), g.on(PresenceLatest, (x) => [x.child, x.stage])),
    ),
    named(
      "Latest window",
      g.inclusion(
        "PresenceLatest_child_stage_n_k_in_Presence_child_stage_n_k", g.hidden, g.on(PresenceLatest, (x) => [x.child, x.stage, x.n, x.k]),
        g.on(Presence, (x) => [x.child, x.stage, x.n, x.k]),
      ),
    ),
    named(
      "Latest window",
      g.inclusion(
        "Presence_child_stage_k_in_PresenceSessionLast_child_stage_k", g.hidden, g.on(Presence, (x) => [x.child, x.stage, x.k]),
        g.on(PresenceSessionLast, (x) => [x.child, x.stage, x.k]),
      ),
    ),
    named(
      "Latest window",
      g.inclusion(
        "PresenceSessionLast_child_stage_k_n_in_Presence_child_stage_k_n", g.hidden, g.on(PresenceSessionLast, (x) => [x.child, x.stage, x.k, x.n]),
        g.on(Presence, (x) => [x.child, x.stage, x.k, x.n]),
      ),
    ),
    named(
      "Latest window",
      g.inclusion(
        "PresenceLatest_child_stage_k_n_in_PresenceSessionLast_child_stage_k_n", g.hidden, g.on(PresenceLatest, (x) => [x.child, x.stage, x.k, x.n]),
        g.on(PresenceSessionLast, (x) => [x.child, x.stage, x.k, x.n]),
      ),
    ),
    named(
      "Latest window",
      g.inclusion(
        "Presence_where_child_stage_priorK_prior_in_PresenceSessionLast_child_stage_k_n", g.hidden, g.on(
          g.select(Presence, (p) => g.lt(p.priorK, p.k)), (x) => [x.child, x.stage, x.priorK, x.prior]),
        g.on(PresenceSessionLast, (x) => [x.child, x.stage, x.k, x.n]),
      ),
    ),
    named(
      "End at a window",
      g.inclusion("PartEnd_child_stage_window_in_Presence_child_stage_n", g.hidden, g.on(PartEnd, (x) => [x.child, x.stage, x.window]), g.on(Presence, (x) => [x.child, x.stage, x.n])),
    ),
    named(
      "Clock on screen",
      g.inclusion(
        "PartClock_child_stage_window_in_Presence_child_stage_n", g.hidden, g.on(PartClock, (x) => [x.child, x.stage, x.window]),
        g.on(Presence, (x) => [x.child, x.stage, x.n]),
      ),
    ),
    named(
      "Clock on screen",
      g.inclusion(
        "PartStretch_child_stage_window_end_in_Presence_child_stage_n_end", g.hidden, g.on(PartStretch, (x) => [x.child, x.stage, x.window, x.end]),
        g.on(Presence, (x) => [x.child, x.stage, x.n, x.end]),
      ),
    ),
    named(
      "Clock on screen",
      g.inclusion(
        "PartStretch_where_child_stage_window_from_in_Presence_child_stage_n_from", g.hidden, g.on(
          g.select(PartStretch, (p) => g.gt(p.n, 0n)), (x) => [x.child, x.stage, x.window, x.from]),
        g.on(Presence, (x) => [x.child, x.stage, x.n, x.from]),
      ),
    ),
    named(
      "Stretches in turn",
      g.inclusion(
        "PartStretch_where_child_stage_part_prior_priorWindow_in_PartStretch_child_stage_part_n_window", g.hidden, g.on(
          g.select(PartStretch, (p) => g.gt(p.n, 0n)), (x) => [x.child, x.stage, x.part, x.prior, x.priorWindow]),
        g.on(PartStretch, (x) => [x.child, x.stage, x.part, x.n, x.window]),
      ),
    ),
    named(
      "Stretches in turn",
      g.inclusion(
        "PartClock_child_stage_part_pred_n_in_PartStretch_child_stage_part_n", g.hidden, g.on(PartClock, (x) => [x.child, x.stage, x.part, g.pred(x.n)]),
        g.on(PartStretch, (x) => [x.child, x.stage, x.part, x.n]),
      ),
    ),
    named(
      "Stretches in turn",
      g.inclusion(
        "PartStretch_child_stage_part_in_PartClock_child_stage_part", g.hidden, g.on(PartStretch, (x) => [x.child, x.stage, x.part]),
        g.on(PartClock, (x) => [x.child, x.stage, x.part]),
      ),
    ),
    named(
      "Banked time",
      g.inclusion(
        "PartStretch_where_child_stage_part_prior_before_in_PartStretch_child_stage_part_n_reached", g.hidden, g.on(
          g.select(PartStretch, (p) => g.gt(p.n, 0n)), (x) => [x.child, x.stage, x.part, x.prior, x.before]),
        g.on(PartStretch, (x) => [x.child, x.stage, x.part, x.n, x.reached]),
      ),
    ),
    named(
      "Banked time",
      g.tupleConstraint("Stretch_from_nothing", g.hidden, PartStretch, (p) =>
        g.or(
          g.gt(p.n, 0n),
          g.eq(p.before, __v1_g_Type_literal__awaits_typed_literal(/* v1: g.Type.literal(Micros, toMicros(0n)) */)),
        ),
      ),
    ),
    named(
      "Banked time",
      g.tupleConstraint("Clock_from_nothing", g.hidden, PartClock, (p) =>
        g.or(
          g.gt(p.n, 0n),
          g.eq(p.banked, __v1_g_Type_literal__awaits_typed_literal(/* v1: g.Type.literal(Micros, toMicros(0n)) */)),
        ),
      ),
    ),
    named("Final key", g.key("SittingFinal_child_stage_key", g.hidden, g.on(SittingFinal, (x) => [x.child, x.stage]))),
    named(
      "Rank of its test session",
      g.inclusion("ShuffleRank_child_stage_in_TestSession_child_stage", g.hidden, g.on(ShuffleRank, (x) => [x.child, x.stage]), g.on(TestSession, (x) => [x.child, x.stage])),
    ),
    named("One member a rank", g.key("ShuffleRank_child_stage_rank_key", g.hidden, g.on(ShuffleRank, (x) => [x.child, x.stage, x.rank]))),
    named(
      "Ranked members only",
      g.inclusion(
        "ShuffleRank_child_stage_package_path_ref_section_in_MemberPlace_child_stage_package_path_ref_section", g.hidden, g.on(ShuffleRank, (x) => [x.child, x.stage, x.package, x.path, x.ref, x.section]),
        g.on(MemberPlace, (x) => [x.child, x.stage, x.package, x.path, x.ref, x.section]),
      ),
    ),
    named(
      "Place of its test session",
      g.inclusion("MemberPlace_child_stage_in_TestSession_child_stage", g.hidden, g.on(MemberPlace, (x) => [x.child, x.stage]), g.on(TestSession, (x) => [x.child, x.stage])),
    ),
    named(
      "Placed item of its package",
      g.inclusion("MemberPlace_package_path_in_Document_package_path", g.hidden, g.on(MemberPlace, (x) => [x.package, x.path]), g.on(Document, (x) => [x.package, x.path])),
    ),
    named("One member a place", g.key("MemberPlace_child_stage_place_key", g.hidden, g.on(MemberPlace, (x) => [x.child, x.stage, x.place]))),
    named("One member a place", g.key("MemberPlace_child_stage_prior_key", g.hidden, g.on(MemberPlace, (x) => [x.child, x.stage, x.prior]))),
    named(
      "Placed from the first",
      g.tupleConstraint("Placed_from_first", g.hidden, MemberPlace, (p) =>
        g.and(
          g.ge(p.place, 1n),
          g.eq(g.sub(p.place, p.prior), 1n),
        ),
      ),
    ),
    placedPriors,
  ];

  return { laws, tables } as const;
};
