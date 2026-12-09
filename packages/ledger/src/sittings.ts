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
import * as g from "@bjornpagen/grizzle";
import { DecisionSeed, LearnerId, SittingKey } from "#ledger/keys.ts";
import { named } from "#ledger/laws.ts";
import type { RegistryLevel } from "#ledger/registry/levels.ts";

/**
 * A span of time in microseconds, the resolution of the database's instants, exactly, a whole
 * numeric: a timed part's applied limit, computed exactly from its `max-time` and the candidate's
 * additional testing time, which an application's level states (`PartBudget`), and the time a part
 * clock banked (`PartClock`, `PartStretch`). Twenty digits hold every applied limit DeliveredTest
 * admits, about 4 × 10^18 microseconds, and its difference with an instant.
 */
export const microsKey = Symbol("Micros");

export const Micros = named("Micros", g.domain(microsKey, "Micros", g.numeric(20, 0)));

/**
 * A timed sitting's time as an application states it, in microseconds.
 */
export const toMicros = g.mintOf(microsKey);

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
const microsReach = 10n ** 19n;

/**
 * A numeric a query computes, a span of microseconds.
 */
type NumericTerm = g.Term<g.Numeric, unknown, unknown, "numeric", g.Numeric, g.Facts, g.Numeric>;

/**
 * Cast a span of microseconds a query computes into {@link Micros}, under grizzle's range guard
 * (README, "A partial operation is guarded"). Every such span lies within {@link microsReach}, so
 * the guard's other arm, zero, stands in no committed state.
 *
 * @param micros - The span, a numeric.
 * @returns It, as a Micros.
 */
export const asMicros = (micros: NumericTerm) =>
  g.Logic.when(
    g.Num.within(micros, -microsReach, microsReach),
    (bounded) => g.Type.cast(g.Type.cast(bounded, g.numeric(20, 0)), Micros, microsKey),
    g.Type.literal(Micros, toMicros(0n)),
  );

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
 * epoch, from 0 to {@link clockTop}, never a stored `instant`, which no span holds. A window's end
 * is one past its last reading, so the top is an end and no reading. It and a stamped instant
 * compare as readings of one clock (`Type.base` of the instant), never as one clock's order.
 */
export const momentKey = Symbol("Moment");

export const Moment = named(
  "Presence moment",
  g.domain(momentKey, "Moment", g.int8, (t) => g.Num.within(t, 0n, clockTop)),
);

/**
 * A reading of the database's clock in microseconds since the Unix epoch, the instant a call's
 * transaction began (`clocked(…, { now: "micros" })`, `transaction_timestamp()`): one below
 * {@link Moment}'s top, so the microsecond past it is a window's end with no guard.
 */
export const readingKey = Symbol("Reading");

export const Reading = named(
  "Presence reading",
  g.domain(readingKey, "Reading", g.int8, (t) => g.Num.within(t, 0n, clockTop - 1n)),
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

export const BrowserReading = named(
  "Browser reading",
  g.domain(browserReadingKey, "BrowserReading", g.int8),
);

/**
 * The browser's reading as the application sends it.
 */
export const toBrowserReading = g.mintOf(browserReadingKey);

/**
 * A browser's reading as a value: a bigint minted under its contract.
 */
export type BrowserReadingValue = g.Marked<bigint, typeof browserReadingKey>;

/**
 * Who ended a part ({@link sittingTablesOf} PartEnd): `candidate`, the candidate's own end, their
 * submission of the part or their move on out of it; `event`, the delivery's "expected event"
 * (§2.5), an administration's end of a sitting nobody finished, or the test's end a CAT 1.0 step
 * makes where the session of the test's last adaptive section ended and nothing is left to present
 * (`#ledger/grading/writes.ts` finishEndOf). An end by time is no writer's: it is derived, an end
 * at or after the part's time ran out (`#ledger/part-clock.ts` partClockOf).
 */
export const PartEndBy = g.closed.ordered("PartEndBy", ["candidate", "event"]);

/**
 * How a part ended, as its clock's reader gives it (`#ledger/part-clock.ts` partClockOf): `time`
 * where its time ran out by its end, the end "by time" whoever closed it, a fact derived at read;
 * else who ended it ({@link PartEndBy}).
 */
export const PartEndedBy = g.closed.ordered("PartEndedBy", ["candidate", "event", "time"]);

/**
 * Where a sitting's part stands, in the order a part moves through them: `entry` before the
 * sitting entered it, `open` from its start (the sitting's first candidate session for the first
 * part, the end of the part before it for a later one) to its end, and `ended` once it ended
 * (`PartEnd`).
 */
export const PartState = g.closed.ordered("PartState", ["entry", "open", "ended"]);

/**
 * A sitting's standing, in the order a sitting moves through them (§2.2.1, the item session's
 * states as its candidate sessions take them): `unstarted` before its first candidate session,
 * `open` in one, `suspended` between two, `ended` once its last part has ended, and `final` once
 * its outcomes are (`SittingFinal`). What each sitting program reads back
 * (`#ledger/sitting-queries.ts` sittingStandingOf), so an application maps a call's outcome in its
 * own transaction.
 */
export const SittingStanding = g.closed.ordered("SittingStanding", [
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
export const sittingTablesOf = (qti: RegistryLevel) => {
  const { Document, Package } = qti.relations;

  /**
   * A package as the ledger names it in a key, the ledger's own (`#ledger.ts`): the name it is
   * published under.
   */
  const PackageName = Package.fields.package;

  /**
   * A test or an item as the ledger names it: its document's path in its package (SPEC-AUDIT
   * SV-KEY-01: a test and an item are each `(package, path)`).
   */
  const DocumentPath = Document.fields.path;

  const sitting = { child: LearnerId, stage: SittingKey } as const;
  const TestSession = named(
    "One test session a sitting",
    g.relation(
      "TestSession",
      { ...sitting, package: PackageName, path: DocumentPath, seed: DecisionSeed },
      ["child", "stage"],
    ),
  );
  const TestMoment = named(
    "Moment instant",
    g.relation("TestMoment", { ...sitting, at: g.instant }, ["child", "stage", "at"]),
  );
  const TestVisit = named(
    "Candidate session place",
    g.relation("TestVisit", { ...sitting, at: g.instant, k: g.natural }, ["child", "stage", "k"]),
  );
  const TestSuspension = named(
    "Candidate session place",
    g.relation("TestSuspension", { ...sitting, at: g.instant, k: g.natural }, [
      "child",
      "stage",
      "k",
    ]),
  );
  const PartBudget = named(
    "One budget a part",
    g.relation("PartBudget", { ...sitting, micros: Micros, part: g.natural }, [
      "child",
      "stage",
      "part",
    ]),
  );
  const PartUnlimited = named(
    "One budget a part",
    g.relation("PartUnlimited", { ...sitting, part: g.natural }, ["child", "stage", "part"]),
  );
  const TestPresented = named(
    "Moment instant",
    g.relation(
      "TestPresented",
      { ...sitting, at: g.instant, k: g.natural, package: PackageName, path: DocumentPath },
      ["child", "stage", "at"],
    ),
  );
  const PartEnd = named(
    "One end a part",
    g.relation(
      "PartEnd",
      {
        ...sitting,
        at: g.instant,
        by: g.closedId(PartEndBy),
        k: g.natural,
        part: g.natural,
        reach: Moment,
        window: g.natural,
      },
      ["child", "stage", "part"],
    ),
  );
  const Presence = named(
    "Presence window",
    g.relation.generated(
      "Presence",
      {
        ...sitting,
        began: g.instant.stored,
        during: g.range(Moment),
        k: g.natural,
        n: g.natural,
        priorEnd: Moment,
        priorK: g.natural,
      },
      ["child", "stage", "n"],
      (r) => ({
        end: g.generated(Moment, g.Range.upper(r.during, Moment)),
        from: g.generated(Moment, g.Range.lower(r.during, Moment)),
        prior: g.generated(g.int8, g.Type.cast(g.Num.sub(g.Type.base(r.n), 1n), g.int8)),
      }),
    ),
  );
  const PresenceLatest = named(
    "Presence window",
    g.relation("PresenceLatest", { ...sitting, k: g.natural, n: g.natural }, ["child", "stage"]),
  );
  const PresenceSessionLast = named(
    "Presence window",
    g.relation("PresenceSessionLast", { ...sitting, k: g.natural, n: g.natural }, [
      "child",
      "stage",
      "k",
    ]),
  );
  const PartClock = named(
    "Part clock",
    g.relation.generated(
      "PartClock",
      {
        ...sitting,
        banked: Micros,
        during: g.range(Moment),
        n: g.natural,
        part: g.natural,
        window: g.natural,
      },
      ["child", "stage", "part"],
      (r) => ({
        prior: g.generated(
          g.natural,
          g.Type.cast(
            g.Logic.greatest(
              g.Type.cast(g.Num.sub(g.Type.base(r.n), 1n), g.int8),
              g.Type.literal(g.int8, 0n),
            ),
            g.natural,
          ),
        ),
      }),
    ),
  );
  const PartStretch = named(
    "Part clock",
    g.relation.generated(
      "PartStretch",
      {
        ...sitting,
        before: Micros,
        during: g.range(Moment),
        n: g.natural,
        part: g.natural,
        window: g.natural,
      },
      ["child", "stage", "part", "n"],
      (r) => ({
        end: g.generated(Moment, g.Range.upper(r.during, Moment)),
        from: g.generated(Moment, g.Range.lower(r.during, Moment)),
        prior: g.generated(g.int8, g.Type.cast(g.Num.sub(g.Type.base(r.n), 1n), g.int8)),
        priorWindow: g.generated(g.int8, g.Type.cast(g.Num.sub(g.Type.base(r.window), 1n), g.int8)),
        reached: g.generated(
          Micros,
          asMicros(
            g.Num.add(
              g.Type.base(r.before),
              g.Type.cast(
                g.Num.sub(
                  g.Num.sub(
                    g.Type.base(g.Range.upper(r.during, Moment)),
                    g.Type.base(g.Range.lower(r.during, Moment)),
                  ),
                  1n,
                ),
                g.numeric(20, 0),
              ),
            ),
          ),
        ),
      }),
    ),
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
    g.relation("SittingFinal", { ...sitting, at: g.instant }, ["child", "stage", "at"]),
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
      ["child", "stage", "package", "path"],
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
      ["child", "stage", "package", "path"],
    ),
  );
  const moment = (
    r: typeof TestVisit | typeof TestSuspension | typeof TestPresented | typeof PartEnd,
  ) =>
    named(
      "Moment",
      g.contained(g.on(r, "child", "stage", "at"), g.on(TestMoment, "child", "stage", "at")),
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
    g.contained(
      g.on(
        g.select(MemberPlace, (p) => p.gt(p.place, 1n)),
        "child",
        "stage",
        "prior",
      ),
      g.on(MemberPlace, "child", "stage", "place"),
    ),
  );

  const laws = [
    named(
      "Moment of its test session",
      g.contained(g.on(TestMoment, "child", "stage"), g.on(TestSession, "child", "stage")),
    ),
    moment(TestVisit),
    moment(TestSuspension),
    moment(TestPresented),
    moment(PartEnd),
    named("Moment key", g.key(g.on(TestVisit, "child", "stage", "at"))),
    named("Moment key", g.key(g.on(TestSuspension, "child", "stage", "at"))),
    named(
      "Visits between suspensions",
      g.contained(
        g.on(TestVisit, "child", "stage", g.pred("k")),
        g.on(TestSuspension, "child", "stage", "k"),
      ),
    ),
    named(
      "Suspension of a visit",
      g.contained(
        g.on(TestSuspension, "child", "stage", "k"),
        g.on(TestVisit, "child", "stage", "k"),
      ),
    ),
    named(
      "Presented in a visit",
      g.contained(
        g.on(TestPresented, "child", "stage", "k"),
        g.on(TestVisit, "child", "stage", "k"),
      ),
    ),
    named(
      "End of a visit",
      g.contained(g.on(PartEnd, "child", "stage", "k"), g.on(TestVisit, "child", "stage", "k")),
    ),
    named(
      "Presence of its test session",
      g.contained(g.on(Presence, "child", "stage"), g.on(TestSession, "child", "stage")),
    ),
    g.mutable(Presence),
    g.mutable(PresenceLatest),
    g.mutable(PresenceSessionLast),
    g.mutable(PartClock),
    named(
      "Windows in turn",
      g.contained(
        g.on(
          g.select(Presence, (p) => p.gt(p.n, 0n)),
          "child",
          "stage",
          "prior",
          "priorEnd",
          "priorK",
        ),
        g.on(Presence, "child", "stage", "n", "end", "k"),
      ),
    ),
    named(
      "Windows in turn",
      g.check("Window_after_window", Presence, (p) =>
        p.and([
          p.ge(g.Type.base(g.Range.lower(p.during, Moment)), g.Type.base(p.priorEnd)),
          p.or([p.gt(p.n, 0n), p.eq(p.priorEnd, g.Range.lower(p.during, Moment))]),
        ]),
      ),
    ),
    named(
      "Windows in turn",
      g.check("Window_in_its_session_order", Presence, (p) =>
        p.and([p.ge(p.k, p.priorK), p.or([p.gt(p.n, 0n), p.eq(p.priorK, p.k)])]),
      ),
    ),
    named(
      "Window in its session",
      g.contained(
        g.on(Presence, "child", "stage", "k", "began"),
        g.on(TestVisit, "child", "stage", "k", "at"),
      ),
    ),
    named(
      "Window in its session",
      g.check("Window_from_its_session", Presence, (p) =>
        p.ge(g.Type.base(g.Range.lower(p.during, Moment)), g.Type.base(p.began)),
      ),
    ),
    named(
      "Latest window",
      g.contained(g.on(Presence, "child", "stage"), g.on(PresenceLatest, "child", "stage")),
    ),
    named(
      "Latest window",
      g.contained(
        g.on(PresenceLatest, "child", "stage", "n", "k"),
        g.on(Presence, "child", "stage", "n", "k"),
      ),
    ),
    named(
      "Latest window",
      g.contained(
        g.on(Presence, "child", "stage", "k"),
        g.on(PresenceSessionLast, "child", "stage", "k"),
      ),
    ),
    named(
      "Latest window",
      g.contained(
        g.on(PresenceSessionLast, "child", "stage", "k", "n"),
        g.on(Presence, "child", "stage", "k", "n"),
      ),
    ),
    named(
      "Latest window",
      g.contained(
        g.on(PresenceLatest, "child", "stage", "k", "n"),
        g.on(PresenceSessionLast, "child", "stage", "k", "n"),
      ),
    ),
    named(
      "Latest window",
      g.contained(
        g.on(
          g.select(Presence, (p) => p.lt(p.priorK, p.k)),
          "child",
          "stage",
          "priorK",
          "prior",
        ),
        g.on(PresenceSessionLast, "child", "stage", "k", "n"),
      ),
    ),
    named(
      "End at a window",
      g.contained(g.on(PartEnd, "child", "stage", "window"), g.on(Presence, "child", "stage", "n")),
    ),
    named(
      "Clock on screen",
      g.contained(
        g.on(PartClock, "child", "stage", "window"),
        g.on(Presence, "child", "stage", "n"),
      ),
    ),
    named(
      "Clock on screen",
      g.contained(
        g.on(PartStretch, "child", "stage", "window", "end"),
        g.on(Presence, "child", "stage", "n", "end"),
      ),
    ),
    named(
      "Clock on screen",
      g.contained(
        g.on(
          g.select(PartStretch, (p) => p.gt(p.n, 0n)),
          "child",
          "stage",
          "window",
          "from",
        ),
        g.on(Presence, "child", "stage", "n", "from"),
      ),
    ),
    named(
      "Stretches in turn",
      g.contained(
        g.on(
          g.select(PartStretch, (p) => p.gt(p.n, 0n)),
          "child",
          "stage",
          "part",
          "prior",
          "priorWindow",
        ),
        g.on(PartStretch, "child", "stage", "part", "n", "window"),
      ),
    ),
    named(
      "Stretches in turn",
      g.contained(
        g.on(PartClock, "child", "stage", "part", g.pred("n")),
        g.on(PartStretch, "child", "stage", "part", "n"),
      ),
    ),
    named(
      "Stretches in turn",
      g.contained(
        g.on(PartStretch, "child", "stage", "part"),
        g.on(PartClock, "child", "stage", "part"),
      ),
    ),
    named(
      "Banked time",
      g.contained(
        g.on(
          g.select(PartStretch, (p) => p.gt(p.n, 0n)),
          "child",
          "stage",
          "part",
          "prior",
          "before",
        ),
        g.on(PartStretch, "child", "stage", "part", "n", "reached"),
      ),
    ),
    named(
      "Banked time",
      g.check("Stretch_from_nothing", PartStretch, (p) =>
        p.or([p.gt(p.n, 0n), p.eq(p.before, g.Type.literal(Micros, toMicros(0n)))]),
      ),
    ),
    named(
      "Banked time",
      g.check("Clock_from_nothing", PartClock, (p) =>
        p.or([p.gt(p.n, 0n), p.eq(p.banked, g.Type.literal(Micros, toMicros(0n)))]),
      ),
    ),
    named("Final key", g.key(g.on(SittingFinal, "child", "stage"))),
    named(
      "Rank of its test session",
      g.contained(g.on(ShuffleRank, "child", "stage"), g.on(TestSession, "child", "stage")),
    ),
    named("One member a rank", g.key(g.on(ShuffleRank, "child", "stage", "rank"))),
    named(
      "Ranked members only",
      g.contained(
        g.on(ShuffleRank, "child", "stage", "package", "path", "ref", "section"),
        g.on(MemberPlace, "child", "stage", "package", "path", "ref", "section"),
      ),
    ),
    named(
      "Place of its test session",
      g.contained(g.on(MemberPlace, "child", "stage"), g.on(TestSession, "child", "stage")),
    ),
    named(
      "Placed item of its package",
      g.contained(g.on(MemberPlace, "package", "path"), g.on(Document, "package", "path")),
    ),
    named("One member a place", g.key(g.on(MemberPlace, "child", "stage", "place"))),
    named("One member a place", g.key(g.on(MemberPlace, "child", "stage", "prior"))),
    named(
      "Placed from the first",
      g.check("Placed_from_first", MemberPlace, (p) =>
        p.and([p.ge(p.place, 1n), p.eq(g.Num.sub(g.Type.base(p.place), g.Type.base(p.prior)), 1n)]),
      ),
    ),
    placedPriors,
  ];

  return { laws, tables } as const;
};
