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
 *   the sitting's end is its last part's (`SittingEnd`, `#ledger/part-ends.schema.ts`), derived, never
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
import * as gSchema from "@bjornpagen/grizzle/schema";
import { DecisionSeed, SittingKey } from "#ledger/keys.schema.ts"
import type { LearnerType } from "#ledger/ledger.schema.ts"
import { named } from "#ledger/laws.schema.ts"
import type { RegistryLevel } from "#ledger/registry/levels.schema.ts"

/**
 * A numeric a query computes, a span of microseconds.
 */
export type NumericTerm<V extends string = string> = gSchema.Expr<gSchema.Numeric, V>;

/**
 * A span of time in microseconds, the resolution of the database's instants, exactly, a whole
 * numeric: a timed part's applied limit, computed exactly from its `max-time` and the candidate's
 * additional testing time, which an application's level states (`PartBudget`), and the time a part
 * clock banked (`PartClock`, `PartStretch`). Twenty digits hold every applied limit DeliveredTest
 * admits, about 4 × 10^18 microseconds, and its difference with an instant.
 */
export const Micros = named("Micros", gSchema.refinement("Micros", gSchema.numericOf(20, 0)));

/**
 * The reach of every span of microseconds the ledger computes, either way: a budget less the time
 * a candidate session ran, or the sum of a member's spans of one sitting, each within a sitting's
 * applied limit, about 4 × 10^18 microseconds, and its difference with an instant.
 *
 * @limitKind derived
 * @owner the test runtime's clock
 * @unit microseconds
 * @scope each span {@link asMicros} casts
 * @derivation the greatest power of ten {@link Micros}' twenty digits hold
 */
export const microsReach = 10n ** 19n;

/**
 * Cast a span of microseconds a query computes into {@link Micros}, under grizzle's range guard
 * (README, "A partial operation is guarded"). Every such span lies within {@link microsReach}, so
 * the guard's other arm, zero, stands in no committed state.
 *
 * @param micros - The span, a numeric.
 * @returns It, as a Micros.
 */
export const asMicros = <V extends string>(micros: NumericTerm<V>) =>
  gSchema.cond(gSchema.between(micros, -microsReach, microsReach), gSchema.cast(Micros, gSchema.cast(gSchema.numericOf(20, 0), (micros))), Micros.of(gSchema.Decimal.ofInteger(0n)));

/**
 * The natural before `n`, or zero where `n` is zero: a window's or a part's prior ordinal. The cast of `n − 1` to a
 * natural is guarded by `n ≥ 1`, a comparison of the column with a literal, which is what grizzle's range guard
 * narrows a column's interval by within a `cond`'s arm (README, "A partial operation is guarded"; GZ0520 proves no
 * `greatest`, and no bound stated of a computed operand), so the cast is total there and the zero arm stands where `n`
 * is zero and nowhere else.
 *
 * @param n - A natural, a column of the row.
 * @returns `max(n − 1, 0)`, a natural.
 */
export const priorOrdinal = <V extends string>(n: gSchema.Expr<gSchema.Prim<"natural">, V>) =>
  gSchema.cond(gSchema.ge(n, 1n), gSchema.cast(gSchema.natural, gSchema.sub(n, 1n)), gSchema.natural.of(0n));

/**
 * The top of the database's clock as a presence window holds it, in microseconds since the Unix
 * epoch: 10000-01-01T00:00:00Z, the first microsecond past the last date grizzle holds, so every
 * microsecond of a window falls in a calendar day, which PresentTime credits it to as a `date`. A
 * reading, the microsecond past it and the grace past that are each well inside a bigint.
 *
 * @limitKind derived
 * @owner the presence readers (#ledger/delivery.ts PresentTime)
 * @unit microseconds since the Unix epoch
 * @scope each end of a presence window ({@link Moment}) and each reading ({@link Reading})
 * @derivation grizzle's `date` holds 0001-01-01 to 9999-12-31; the day after the last, in
 *   microseconds since 1970-01-01T00:00:00Z
 * @from grizzle's README, `date`
 */
export const clockTop = 253_402_300_800_000_000n;

/**
 * An end of a presence window: an instant on the database's clock in microseconds since the Unix
 * epoch, from 0 to {@link clockTop}, never a stored instant, which no span holds. A window's end
 * is one past its last reading, so the top is an end and no reading. It and a stamped instant
 * compare as readings of one clock, never as one clock's order.
 */
export const Moment = named(
  "Presence moment",
  gSchema.checkedRefinement("Moment", gSchema.int8, (t) => gSchema.between(t, 0n, clockTop)),
);

/**
 * The browser's reading of the database's clock when the candidate gave a response, in
 * microseconds since the Unix epoch, as the application sends it: the browser's estimate, a sensor
 * reading of a clock of its own, which may run ahead of the database's or behind it. A type of its
 * own, so no term compares it with an instant or a {@link Reading} without a cast, and no law
 * relates it to either: the two clocks share no order, so a reading ahead of the database's stamp
 * is evidence of skew, never a refusal.
 */
export const BrowserReading = named(
  "Browser reading",
  gSchema.refinement("BrowserReading", gSchema.int8),
);

/**
 * Who ended a part ({@link sittingTablesOf} PartEnd): `candidate`, the candidate's own end, their
 * submission of the part or their move on out of it; `event`, the delivery's "expected event"
 * (§2.5), an administration's end of a sitting nobody finished, or the test's end a CAT 1.0 step
 * makes where the session of the test's last adaptive section ended and nothing is left to present
 * (`#ledger/grading/writes.schema.ts` finishEndOf). An end by time is no writer's: it is derived, an end
 * at or after the part's time ran out (`#ledger/part-clock.schema.ts` partClockOf).
 */
export const PartEndBy = gSchema.enumeration("PartEndBy", ["candidate", "event"]);

/**
 * How a part ended, as its clock's reader gives it (`#ledger/part-clock.schema.ts` partClockOf): `time`
 * where its time ran out by its end, the end "by time" whoever closed it, a fact derived at read;
 * else who ended it ({@link PartEndBy}).
 */
export const PartEndedBy = gSchema.enumeration("PartEndedBy", ["candidate", "event", "time"]);

/**
 * A reading of the database's clock in microseconds since the Unix epoch, the instant a call's
 * transaction began (`clocked(…, { now: "micros" })`, `transaction_timestamp()`): one below
 * {@link Moment}'s top, so the microsecond past it is a window's end with no guard.
 */
export const Reading = named(
  "Presence reading",
  gSchema.checkedRefinement("Reading", gSchema.int8, (t) => gSchema.between(t, 0n, clockTop - 1n)),
);

/**
 * A sitting's standing, in the order a sitting moves through them (§2.2.1, the item session's
 * states as its candidate sessions take them): `unstarted` before its first candidate session,
 * `open` in one, `suspended` between two, `ended` once its last part has ended, and `final` once
 * its outcomes are (`SittingFinal`). What each sitting program reads back
 * (`#ledger/sitting-queries.schema.ts` sittingStandingOf), so an application maps a call's outcome in its
 * own transaction.
 */
export const SittingStanding = gSchema.enumeration("SittingStanding", [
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
 *   session), and generates its ends (`from`, `end`) and the ordinal before it (`prior`, a natural, 0 at the first), so the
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
 *   it in the same candidate session (`#ledger/sitting-programs.schema.ts` presenceAt): it grows the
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
 *   and its own credit), and the place and window before its own (`prior`, `priorWindow`, naturals, 0 at the first). Gapless
 *   from 0 and before the clock's own place, each banked in turn and in the window after the one
 *   before it, each to its window's end and, past the first, from its window's first sign:
 *   containments of those fields ("Banked time", "Stretches in turn", "Clock on screen").
 * - **SittingFinal** `(child, stage, at)`: the sitting's outcomes are final, at the instant they
 *   became so; one per sitting, and only of an ended one (`#ledger/part-ends.schema.ts`, "Final after the
 *   end").
 * - **ShuffleRank** `(child, stage, package, path) → rank, ref, section`: the rank the member whose
 *   item document is `path` (its item ref at `ref`) takes in its sitting's order, where its section
 *   (`section`, the section's place in the test) has a `qti-ordering` that shuffles: "If 'true'
 *   causes the order of the child elements to be randomized" (§5.98.1). Its take draws it once, in
 *   the database, from its decision's seed over the test's package and the item ref's identifier
 *   (`#ledger/ordering.schema.ts` orderingRank, plate's keyed digest), and a shuffling section presents
 *   its members in ascending rank, so the order is the sitting's fact from its start: a resumption,
 *   a review and the end read the one it began with, and two sittings of one test are two draws. No
 *   two members of a sitting share a rank, so the order is total.
 * - **MemberPlace** `(child, stage, package, path) → place, prior, ref, section`: the 1-based place
 *   the member whose item document is `path` takes in its sitting's order: the test's own order,
 *   its members' places ("If no ordering rule is given, assume that the elements are to be ordered
 *   in the order in which they are defined", §5.98), but a shuffling section's members in ascending
 *   ShuffleRank over the places the section's run holds; `prior`, the place before it; and `ref`
 *   and `section`, its item ref's place in the test and its section's, which the laws hold to the
 *   test's own rows by their keys (`#ledger/test-laws.schema.ts` "Placed at its item ref"). Its take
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
 *
 * Every relation is keyed leading with the child, so each sits under the ledger's Learner lock
 * group, the presence windows and part clocks mutable within it. Every instant of a sitting's
 * candidate sessions, presentations and part ends is a reference to its moment, `TestMoment.at`,
 * the one clock of them ("Moment"); a sitting's final instant is a clock of its own.
 *
 * @param qti - The registry's level, whose content the relations name.
 * @param unit - The ledger's Learner lock group.
 * @param learner - The application's type of a learner, every `child`'s.
 * @returns The relations, by name, and the laws over them alone.
 */
export const sittingTablesOf = (qti: RegistryLevel<string>, unit: gSchema.LockGroup, learner: LearnerType) => {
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

  const sitting = { child: learner, stage: SittingKey } as const;
  const TestSession = named(
    "One test session a sitting",
    gSchema.relationUnder(
      unit,
      "TestSession",
      { ...sitting, package: PackageName, path: DocumentPath, seed: DecisionSeed },
      (r) => [r.child, r.stage],
    ),
  );
  const TestMoment = named(
    "Moment instant",
    gSchema.relationUnder(unit, "TestMoment", { ...sitting, at: gSchema.transactionTime }, (r) => [r.child, r.stage, r.at]),
  );
  const TestVisit = named(
    "Candidate session place",
    gSchema.relationUnder(unit, "TestVisit", { ...sitting, at: gSchema.timestamp, k: gSchema.natural }, (r) => [r.child, r.stage, r.k]),
  );
  const TestSuspension = named(
    "Candidate session place",
    gSchema.relationUnder(unit, "TestSuspension", { ...sitting, at: gSchema.timestamp, k: gSchema.natural }, (r) => [r.child, r.stage, r.k]),
  );
  const PartBudget = named(
    "One budget a part",
    gSchema.relationUnder(unit, "PartBudget", { ...sitting, micros: Micros, part: gSchema.natural }, (r) => [r.child, r.stage, r.part]),
  );
  const PartUnlimited = named(
    "One budget a part",
    gSchema.relationUnder(unit, "PartUnlimited", { ...sitting, part: gSchema.natural }, (r) => [r.child, r.stage, r.part]),
  );
  const TestPresented = named(
    "Moment instant",
    gSchema.relationUnder(
      unit,
      "TestPresented",
      { ...sitting, at: gSchema.timestamp, k: gSchema.natural, package: PackageName, path: DocumentPath },
      (r) => [r.child, r.stage, r.at],
    ),
  );
  const PartEnd = named(
    "One end a part",
    gSchema.relationUnder(
      unit,
      "PartEnd",
      {
        ...sitting,
        at: gSchema.timestamp,
        by: PartEndBy.one,
        k: gSchema.natural,
        part: gSchema.natural,
        reach: Moment,
        window: gSchema.natural,
      },
      (r) => [r.child, r.stage, r.part],
    ),
  );
  const Presence = named(
    "Presence window",
    gSchema.mutable(unit, "Presence", gSchema.withComputed({
        ...sitting,
        began: gSchema.timestamp,
        during: gSchema.range(Moment),
        k: gSchema.natural,
        n: gSchema.natural,
        priorEnd: Moment,
        priorK: gSchema.natural,
      }, (r) => ({
        /**
         * PENDING(EMPTY-ENUMS g.boundedRange, cut 2): grizzle proves no precondition of range.upper/range.lower over
         * `g.range(Moment)` (GZ0090); `during` becomes `g.boundedRange(Moment)`, whose bounds are total.
         */
        end: gSchema.computed(Moment, gSchema.upper(r.during)),
        from: gSchema.computed(Moment, gSchema.lower(r.during)),
        prior: gSchema.computed(
          gSchema.natural,
          priorOrdinal(r.n),
        ),
      })), (r) => [r.child, r.stage, r.n]),
  );
  const PresenceLatest = named(
    "Presence window",
    gSchema.mutable(unit, "PresenceLatest", { ...sitting, k: gSchema.natural, n: gSchema.natural }, (r) => [r.child, r.stage]),
  );
  const PresenceSessionLast = named(
    "Presence window",
    gSchema.mutable(unit, "PresenceSessionLast", { ...sitting, k: gSchema.natural, n: gSchema.natural }, (r) => [r.child, r.stage, r.k]),
  );
  const PartClock = named(
    "Part clock",
    gSchema.mutable(unit, "PartClock", gSchema.withComputed({
        ...sitting,
        banked: Micros,
        during: gSchema.range(Moment),
        n: gSchema.natural,
        part: gSchema.natural,
        window: gSchema.natural,
      }, (r) => ({
        prior: gSchema.computed(
          gSchema.natural,
          priorOrdinal(r.n),
        ),
      })), (r) => [r.child, r.stage, r.part]),
  );
  const PartStretch = named(
    "Part clock",
    gSchema.relationUnder(unit, "PartStretch", gSchema.withComputed({
        ...sitting,
        before: Micros,
        during: gSchema.range(Moment),
        n: gSchema.natural,
        part: gSchema.natural,
        window: gSchema.natural,
      }, (r) => ({
        /**
         * PENDING(EMPTY-ENUMS g.boundedRange, cut 2): grizzle proves no precondition of range.upper/range.lower over
         * `g.range(Moment)` (GZ0090); `during` becomes `g.boundedRange(Moment)`, whose bounds are total.
         */
        end: gSchema.computed(Moment, gSchema.upper(r.during)),
        from: gSchema.computed(Moment, gSchema.lower(r.during)),
        prior: gSchema.computed(
          gSchema.natural,
          priorOrdinal(r.n),
        ),
        priorWindow: gSchema.computed(
          gSchema.natural,
          priorOrdinal(r.window),
        ),
        /**
         * PENDING(SUM-DIGEST refinement literal, cut 2): asMicros's zero arm, `Micros.of(...)`, describes as its base,
         * numeric(20,0), not as Micros (GZ0205), a grizzle finding: a refinement's own literal carries the refinement.
         */
        reached: gSchema.computed(
          Micros,
          asMicros(
            gSchema.add(
              r.before,
              gSchema.cast(gSchema.numericOf(20, 0), gSchema.sub(
                  gSchema.sub(
                    gSchema.upper(r.during),
                    gSchema.lower(r.during),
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
    gSchema.relationUnder(unit, "SittingFinal", { ...sitting, at: gSchema.transactionTime }, (r) => [r.child, r.stage, r.at]),
  );
  const ShuffleRank = named(
    "One rank a member",
    gSchema.relationUnder(
      unit,
      "ShuffleRank",
      {
        ...sitting,
        package: PackageName,
        path: DocumentPath,
        rank: gSchema.sha256,
        ref: gSchema.natural,
        section: gSchema.natural,
      },
      (r) => [r.child, r.stage, r.package, r.path],
    ),
  );
  const MemberPlace = named(
    "One place a member",
    gSchema.relationUnder(
      unit,
      "MemberPlace",
      {
        ...sitting,
        package: PackageName,
        path: DocumentPath,
        place: gSchema.natural,
        prior: gSchema.natural,
        ref: gSchema.natural,
        section: gSchema.natural,
      },
      (r) => [r.child, r.stage, r.package, r.path],
    ),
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
    gSchema.inclusion(
      "MemberPlace_where_child_stage_prior_in_MemberPlace", gSchema.hidden, gSchema.on(
        gSchema.select(MemberPlace, (p) => gSchema.gt(p.place, 1n)), (x) => [x.child, x.stage, x.prior]),
      gSchema.on(MemberPlace, (x) => [x.child, x.stage, x.place]),
    ),
  );

  const laws = [
    named(
      "Moment of its test session",
      gSchema.inclusion("TestMoment_child_stage_in_TestSession_child_stage", gSchema.hidden, gSchema.on(TestMoment, (x) => [x.child, x.stage]), gSchema.on(TestSession, (x) => [x.child, x.stage])),
    ),
    named(
      "Moment",
      gSchema.inclusion(
        "TestVisit_child_stage_at_in_TestMoment_child_stage_at",
        gSchema.hidden,
        gSchema.on(TestVisit, (x) => [x.child, x.stage, x.at]),
        gSchema.on(TestMoment, (x) => [x.child, x.stage, x.at]),
      ),
    ),
    named(
      "Moment",
      gSchema.inclusion(
        "TestSuspension_child_stage_at_in_TestMoment_child_stage_at",
        gSchema.hidden,
        gSchema.on(TestSuspension, (x) => [x.child, x.stage, x.at]),
        gSchema.on(TestMoment, (x) => [x.child, x.stage, x.at]),
      ),
    ),
    named(
      "Moment",
      gSchema.inclusion(
        "TestPresented_child_stage_at_in_TestMoment_child_stage_at",
        gSchema.hidden,
        gSchema.on(TestPresented, (x) => [x.child, x.stage, x.at]),
        gSchema.on(TestMoment, (x) => [x.child, x.stage, x.at]),
      ),
    ),
    named(
      "Moment",
      gSchema.inclusion(
        "PartEnd_child_stage_at_in_TestMoment_child_stage_at",
        gSchema.hidden,
        gSchema.on(PartEnd, (x) => [x.child, x.stage, x.at]),
        gSchema.on(TestMoment, (x) => [x.child, x.stage, x.at]),
      ),
    ),
    named("Moment key", gSchema.key("TestVisit_child_stage_at_key", gSchema.hidden, gSchema.on(TestVisit, (x) => [x.child, x.stage, x.at]))),
    named("Moment key", gSchema.key("TestSuspension_child_stage_at_key", gSchema.hidden, gSchema.on(TestSuspension, (x) => [x.child, x.stage, x.at]))),
    named(
      "Visits between suspensions",
      gSchema.inclusion(
        "TestVisit_child_stage_pred_k_in_TestSuspension_child_stage_k", gSchema.hidden, gSchema.on(TestVisit, (x) => [x.child, x.stage, gSchema.pred(x.k)]),
        gSchema.on(TestSuspension, (x) => [x.child, x.stage, x.k]),
      ),
    ),
    named(
      "Suspension of a visit",
      gSchema.inclusion(
        "TestSuspension_child_stage_k_in_TestVisit_child_stage_k", gSchema.hidden, gSchema.on(TestSuspension, (x) => [x.child, x.stage, x.k]),
        gSchema.on(TestVisit, (x) => [x.child, x.stage, x.k]),
      ),
    ),
    named(
      "Presented in a visit",
      gSchema.inclusion(
        "TestPresented_child_stage_k_in_TestVisit_child_stage_k", gSchema.hidden, gSchema.on(TestPresented, (x) => [x.child, x.stage, x.k]),
        gSchema.on(TestVisit, (x) => [x.child, x.stage, x.k]),
      ),
    ),
    named(
      "End of a visit",
      gSchema.inclusion("PartEnd_child_stage_k_in_TestVisit_child_stage_k", gSchema.hidden, gSchema.on(PartEnd, (x) => [x.child, x.stage, x.k]), gSchema.on(TestVisit, (x) => [x.child, x.stage, x.k])),
    ),
    named(
      "Presence of its test session",
      gSchema.inclusion("Presence_child_stage_in_TestSession_child_stage", gSchema.hidden, gSchema.on(Presence, (x) => [x.child, x.stage]), gSchema.on(TestSession, (x) => [x.child, x.stage])),
    ),
    named(
      "Windows in turn",
      gSchema.inclusion(
        "Presence_where_child_stage_prior_priorEnd_priorK_in_Presence", gSchema.hidden, gSchema.on(
          gSchema.select(Presence, (p) => gSchema.gt(p.n, 0n)), (x) => [x.child, x.stage, x.prior, x.priorEnd, x.priorK]),
        gSchema.on(Presence, (x) => [x.child, x.stage, x.n, x.end, x.k]),
      ),
    ),
    named(
      "Windows in turn",
      gSchema.tupleConstraint("Window_after_window", gSchema.hidden, Presence, (p) =>
        gSchema.and(
          gSchema.ge(gSchema.cast(gSchema.int8, gSchema.lower(p.during)), gSchema.cast(gSchema.int8, p.priorEnd)),
          gSchema.or(gSchema.gt(p.n, 0n), gSchema.eq(gSchema.cast(gSchema.int8, p.priorEnd), gSchema.cast(gSchema.int8, gSchema.lower(p.during)))),
        ),
      ),
    ),
    named(
      "Windows in turn",
      gSchema.tupleConstraint("Window_in_its_session_order", gSchema.hidden, Presence, (p) =>
        gSchema.and(
          gSchema.ge(p.k, p.priorK),
          gSchema.or(gSchema.gt(p.n, 0n), gSchema.eq(p.priorK, p.k)),
        ),
      ),
    ),
    named(
      "Window in its session",
      gSchema.inclusion(
        "Presence_child_stage_k_began_in_TestVisit_child_stage_k_at", gSchema.hidden, gSchema.on(Presence, (x) => [x.child, x.stage, x.k, x.began]),
        gSchema.on(TestVisit, (x) => [x.child, x.stage, x.k, x.at]),
      ),
    ),
    named(
      "Window in its session",
      gSchema.tupleConstraint("Window_from_its_session", gSchema.hidden, Presence, (p) =>
        gSchema.ge(gSchema.cast(gSchema.int8, gSchema.lower(p.during)), gSchema.epochMicros(p.began)),
      ),
    ),
    named(
      "Latest window",
      gSchema.inclusion("Presence_child_stage_in_PresenceLatest_child_stage", gSchema.hidden, gSchema.on(Presence, (x) => [x.child, x.stage]), gSchema.on(PresenceLatest, (x) => [x.child, x.stage])),
    ),
    named(
      "Latest window",
      gSchema.inclusion(
        "PresenceLatest_child_stage_n_k_in_Presence_child_stage_n_k", gSchema.hidden, gSchema.on(PresenceLatest, (x) => [x.child, x.stage, x.n, x.k]),
        gSchema.on(Presence, (x) => [x.child, x.stage, x.n, x.k]),
      ),
    ),
    named(
      "Latest window",
      gSchema.inclusion(
        "Presence_child_stage_k_in_PresenceSessionLast_child_stage_k", gSchema.hidden, gSchema.on(Presence, (x) => [x.child, x.stage, x.k]),
        gSchema.on(PresenceSessionLast, (x) => [x.child, x.stage, x.k]),
      ),
    ),
    named(
      "Latest window",
      gSchema.inclusion(
        "PresenceSessionLast_child_stage_k_n_in_Presence_child_stage_k_n", gSchema.hidden, gSchema.on(PresenceSessionLast, (x) => [x.child, x.stage, x.k, x.n]),
        gSchema.on(Presence, (x) => [x.child, x.stage, x.k, x.n]),
      ),
    ),
    named(
      "Latest window",
      gSchema.inclusion(
        "PresenceLatest_child_stage_k_n_in_PresenceSessionLast", gSchema.hidden, gSchema.on(PresenceLatest, (x) => [x.child, x.stage, x.k, x.n]),
        gSchema.on(PresenceSessionLast, (x) => [x.child, x.stage, x.k, x.n]),
      ),
    ),
    named(
      "Latest window",
      gSchema.inclusion(
        "Presence_where_child_stage_priorK_prior_in_PresenceSessionLast", gSchema.hidden, gSchema.on(
          gSchema.select(Presence, (p) => gSchema.lt(p.priorK, p.k)), (x) => [x.child, x.stage, x.priorK, x.prior]),
        gSchema.on(PresenceSessionLast, (x) => [x.child, x.stage, x.k, x.n]),
      ),
    ),
    named(
      "End at a window",
      gSchema.inclusion("PartEnd_child_stage_window_in_Presence_child_stage_n", gSchema.hidden, gSchema.on(PartEnd, (x) => [x.child, x.stage, x.window]), gSchema.on(Presence, (x) => [x.child, x.stage, x.n])),
    ),
    named(
      "Clock on screen",
      gSchema.inclusion(
        "PartClock_child_stage_window_in_Presence_child_stage_n", gSchema.hidden, gSchema.on(PartClock, (x) => [x.child, x.stage, x.window]),
        gSchema.on(Presence, (x) => [x.child, x.stage, x.n]),
      ),
    ),
    named(
      "Clock on screen",
      gSchema.inclusion(
        "PartStretch_child_stage_window_end_in_Presence", gSchema.hidden, gSchema.on(PartStretch, (x) => [x.child, x.stage, x.window, x.end]),
        gSchema.on(Presence, (x) => [x.child, x.stage, x.n, x.end]),
      ),
    ),
    named(
      "Clock on screen",
      gSchema.inclusion(
        "PartStretch_where_child_stage_window_from_in_Presence", gSchema.hidden, gSchema.on(
          gSchema.select(PartStretch, (p) => gSchema.gt(p.n, 0n)), (x) => [x.child, x.stage, x.window, x.from]),
        gSchema.on(Presence, (x) => [x.child, x.stage, x.n, x.from]),
      ),
    ),
    named(
      "Stretches in turn",
      gSchema.inclusion(
        "PartStretch_where_in_PartStretch", gSchema.hidden, gSchema.on(
          gSchema.select(PartStretch, (p) => gSchema.gt(p.n, 0n)), (x) => [x.child, x.stage, x.part, x.prior, x.priorWindow]),
        gSchema.on(PartStretch, (x) => [x.child, x.stage, x.part, x.n, x.window]),
      ),
    ),
    named(
      "Stretches in turn",
      gSchema.inclusion(
        "PartClock_child_stage_part_pred_n_in_PartStretch", gSchema.hidden, gSchema.on(PartClock, (x) => [x.child, x.stage, x.part, gSchema.pred(x.n)]),
        gSchema.on(PartStretch, (x) => [x.child, x.stage, x.part, x.n]),
      ),
    ),
    named(
      "Stretches in turn",
      gSchema.inclusion(
        "PartStretch_child_stage_part_in_PartClock_child_stage_part", gSchema.hidden, gSchema.on(PartStretch, (x) => [x.child, x.stage, x.part]),
        gSchema.on(PartClock, (x) => [x.child, x.stage, x.part]),
      ),
    ),
    named(
      "Banked time",
      gSchema.inclusion(
        "PartStretch_where_child_stage_part_prior_before_in_PartStretch", gSchema.hidden, gSchema.on(
          gSchema.select(PartStretch, (p) => gSchema.gt(p.n, 0n)), (x) => [x.child, x.stage, x.part, x.prior, x.before]),
        gSchema.on(PartStretch, (x) => [x.child, x.stage, x.part, x.n, x.reached]),
      ),
    ),
    named(
      "Banked time",
      gSchema.tupleConstraint("Stretch_from_nothing", gSchema.hidden, PartStretch, (p) =>
        gSchema.or(
          gSchema.gt(p.n, 0n),
          gSchema.eq(p.before, Micros.of(gSchema.Decimal.ofInteger(0n))),
        ),
      ),
    ),
    named(
      "Banked time",
      gSchema.tupleConstraint("Clock_from_nothing", gSchema.hidden, PartClock, (p) =>
        gSchema.or(
          gSchema.gt(p.n, 0n),
          gSchema.eq(p.banked, Micros.of(gSchema.Decimal.ofInteger(0n))),
        ),
      ),
    ),
    named("Final key", gSchema.key("SittingFinal_child_stage_key", gSchema.hidden, gSchema.on(SittingFinal, (x) => [x.child, x.stage]))),
    named(
      "Rank of its test session",
      gSchema.inclusion("ShuffleRank_child_stage_in_TestSession_child_stage", gSchema.hidden, gSchema.on(ShuffleRank, (x) => [x.child, x.stage]), gSchema.on(TestSession, (x) => [x.child, x.stage])),
    ),
    named("One member a rank", gSchema.key("ShuffleRank_child_stage_rank_key", gSchema.hidden, gSchema.on(ShuffleRank, (x) => [x.child, x.stage, x.rank]))),
    named(
      "Ranked members only",
      gSchema.inclusion(
        "ShuffleRank_in_MemberPlace", gSchema.hidden, gSchema.on(ShuffleRank, (x) => [x.child, x.stage, x.package, x.path, x.ref, x.section]),
        gSchema.on(MemberPlace, (x) => [x.child, x.stage, x.package, x.path, x.ref, x.section]),
      ),
    ),
    named(
      "Place of its test session",
      gSchema.inclusion("MemberPlace_child_stage_in_TestSession_child_stage", gSchema.hidden, gSchema.on(MemberPlace, (x) => [x.child, x.stage]), gSchema.on(TestSession, (x) => [x.child, x.stage])),
    ),
    named(
      "Placed item of its package",
      gSchema.inclusion("MemberPlace_package_path_in_Document_package_path", gSchema.hidden, gSchema.on(MemberPlace, (x) => [x.package, x.path]), gSchema.on(Document, (x) => [x.package, x.path])),
    ),
    named("One member a place", gSchema.key("MemberPlace_child_stage_place_key", gSchema.hidden, gSchema.on(MemberPlace, (x) => [x.child, x.stage, x.place]))),
    named("One member a place", gSchema.key("MemberPlace_child_stage_prior_key", gSchema.hidden, gSchema.on(MemberPlace, (x) => [x.child, x.stage, x.prior]))),
    named(
      "Placed from the first",
      gSchema.tupleConstraint("Placed_from_first", gSchema.hidden, MemberPlace, (p) =>
        gSchema.and(
          gSchema.ge(p.place, 1n),
          gSchema.eq(gSchema.sub(p.place, p.prior), 1n),
        ),
      ),
    ),
    placedPriors,
  ];

  return { laws, tables } as const;
};
