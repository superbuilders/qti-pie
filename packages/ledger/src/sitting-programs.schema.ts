/**
 * The test runtime's writes over a learner's sittings, as builders over the delivery level
 * (`#delivery.ts`), each a transition an application composes with `g.parallel` and
 * `g.sequential` and serves as its own update program: what a candidate does to a sitting, exactly
 * to QTI 3.0.1, written once for every application (edullm's QTI app, metis).
 *
 * - `take` { taken }: each sitting the application's decision made (`taken`, its key, its test and
 *   its decision's seed), its test session with that seed, of which each member's item session "in
 *   the initial state for all items at the start of the test" (§2.2.1: "In effect") is derived,
 *   never written (`#ledger/ledger.ts` ItemSession), the rank each member of a shuffling section
 *   takes in the sitting's order (`ShuffleRank`, §5.98.1) and every member's place in it
 *   (`MemberPlace`), each with its item ref and section, all in one stratum, so `taken` is read
 *   once. The take places and ranks the members before the test's first adaptive section alone: a
 *   place past one follows its engine's order, a pool item's written by the write that presents it
 *   and a later static member's by the write that ends the section's candidate session
 *   (`#ledger/test-laws.schema.ts` "Members placed"). It reads no registration: an adaptive
 *   section's is the one usable when the candidate reaches it (`#ledger/cat-sessions.schema.ts`
 *   CatSessionRequest). Its template processing is the TypeScript grade's and render's
 *   (`@qti-pie/processing` takeItem), under the seed it draws from the sitting's decision seed, and
 *   nothing of it is stored. The application binds `taken` to its query of what its decision wrote,
 *   in the stratum after it, its guard in that query (`g.sequential(appDecide, take.bind({ taken:
 *   appTaken }))`). Every program below that the candidate's screen makes (a start, a resumption, a
 *   presentation, a save, an answer) is also a sign of presence at `now`, the database's clock,
 *   which the program reads itself (`g.transactionTimestamp`), never a caller's parameter, one rule
 *   for every sign, the beacon's (`presenceAt`; QTI 3.0.1 §2.8.5: a part's time is "the durations
 *   of all the item sessions plus any other time spent navigating that part of the test"; the
 *   ruling of 2026-12-01), so a client that saves and sends no beacon is on screen as one that
 *   beacons, and its part runs out at its `max-time`.
 * - `enterTest` { sittings }: a sitting's candidate session (§1.5, §2.2.1), a start or a resumption,
 *   one transition whose two arms are disjoint by construction: a start opens a sitting never
 *   entered, its first session (`k` 0), which starts its first part's clock, presenting the member
 *   its sitting places first (`firstEntries`); a resumption opens a suspended sitting's next, its
 *   `k` the count of the sessions before it, presenting where its candidate left it
 *   (`lastEntries`). The arms' guards are one fact, the sitting's first candidate session, negated
 *   and held, so a call plans both in one statement per relation and no sitting is both's. In a
 *   nonlinear part "the candidate is free to navigate to any item in the test at any time" (the
 *   overview, from TestPart's `navigation-mode`, Table 5.159.4), and in a linear part the delivery
 *   level's laws hold it to the member order ("Linear in order", "Linear never back") and, in an
 *   individual part, to the member the candidate is on ("In turn"). A timed part's applied limit is
 *   the application's, stated at the take (`PartBudget`), and its clock reads its presence alone
 *   (`presenceAt`). A resumption into a part whose time ran out presents nothing of it, so the
 *   application ends it. It answers the member it presented (`entered`), so the application's first
 *   show of it presents it no second time, the moment it added (`moved`), which proves the entry
 *   where it presented nothing, and each sitting's `standing`, each once.
 * - `startTest` { sittings, entries }: a start alone, presenting the member its entry names by its
 *   item document, the application binding `entries` to the entries its call makes (`namedEntries`,
 *   the member a call names by its item ref's identifier; a CAT step's, the start of its graded
 *   write, `#ledger/grading/writes.ts`).
 * - `showTest` { sittings, item }: a page's show of the member `item` names, one transition whose two
 *   arms are disjoint by construction: a suspended sitting's resumption presenting it
 *   (`namedEntries`), or, in an open candidate session, the candidate's move to it, ending every
 *   part the move leaves. The arms' guards are one fact, the sitting's open candidate session,
 *   negated and held. The first strata of the graded show (`#ledger/grading/writes.ts`
 *   showGradedOf), never served alone, since a part it ends is closed and graded in that write
 *   ("Ended on a read"). It answers each member presented (`presented`), the moment it added
 *   (`moved`) and each sitting's `standing`, each once.
 * - `presentItem` { sittings, item }: the candidate moves to the member whose item ref is `item`,
 *   ending every part the move leaves: the first stratum of the graded presentation
 *   (`#ledger/grading/writes.schema.ts` presentGradedOf), every presentation's one path, never
 *   served alone, since a part it ends is closed and graded in that write ("Ended on a read").
 * - `saveTestItem` { sittings, item, given, …values }: a response given and not submitted, QTI's
 *   suspended values (§2.2.4). Its values are four lists, one a cardinality, each row a cell
 *   (`QtiValue`) with its variable and where it stands: `singles` { variable, value }, `multiples`
 *   { variable, value, count }, each distinct value once, `ordereds` { variable, place, value } and
 *   `fields` { variable, field, value }, a record's.
 * - `answerAttempt` { sittings, item, given, next } with `snapshotValues` { …values }: an individual
 *   part's attempt (Table 7.19.1: one attempt for a non-adaptive item, any number for an item ref
 *   whose `max-attempts` is 0) with its values, and the member `next` names presented where it
 *   names one: the rows of an answer and of a skip, which the graded answer write
 *   (`#ledger/grading/writes.schema.ts` answerGradedOf) writes once its TypeScript grade admitted
 *   it, with its sign of presence at `now`.
 * - `beaconTest` { sittings }: the open candidate session's presence beacon at `now`, the database's
 *   clock as the program reads it, the application's sign that its candidate is there: a sign of
 *   presence alone (`presenceAt`), one put of the sitting's presence window, grown or opened
 *   (`Presence`), and of its part clocks, which the session's time is charged up to
 *   (`#delivery.ts`, H10) and time credit is read from.
 * - `suspendTest` { sittings }: the open candidate session suspended. A pause the candidate makes is
 *   `beaconTest`, then `suspendTest`, in one transaction, charged to the pause; an application that
 *   finds a session abandoned suspends it alone, charged to its last sign of presence.
 * - `endPart` { sittings, part, by }: every part of the sitting's test through the part `part` names
 *   (its `qti-test-part` identifier) that has not ended, ended in order at one instant (`PartEnd`),
 *   by `by`: `candidate`, the candidate's submission of a part, or `event`, the delivery's
 *   "expected event" (§2.5), an administration's end through the test's last part. `by` is the
 *   host's honest label, which no law confines: a candidate's click is sent as `candidate`, and
 *   only the delivery's own end as `event`. A part with a `min-time` cannot be ended by the
 *   candidate below it (`#delivery.ts` "Ended past its minimum", spec reading `min-time-floor`);
 *   its clock counts to its last sign and an end is no sign, so an end sent as `candidate` at or
 *   after `partClockOf`'s `unlockAt` is admitted only once a sign at or after `unlockAt` has
 *   committed, and one at the projected run-out (`endsAt`) with no sign at or after it has not run
 *   out, refused where the part's `min-time` is its `max-time`: the host sends a beacon at or after
 *   the instant first, or the end at run-out as the delivery's `event`. A part whose time ran out
 *   ends by time whoever closes it (`#delivery.ts` PartRunOut). The end of the last part is the
 *   sitting's (`SittingEnd`). A move into a later part (`presentItem`, `answerTestItem`,
 *   `skipTestItem` with `next`) ends every part it leaves itself, at its instant: parts are one
 *   sequence (§5.98), with nothing between them. No part's end is ever stored ungraded ("Ended on a
 *   read"): each program that may end a part is written only inside a graded write
 *   (`#ledger/grading/writes.schema.ts` endPartGradedOf, presentGradedOf, answerGradedOf), which
 *   closes what each end submits, grades it, and settles the sitting once its last part has ended.
 *
 * `sittings` is the relation parameter every builder but the take reads
 * (`#ledger/sitting-queries.schema.ts` sittingHeading, `{ stage }`, no learner: each rule's learner
 * is the session's, pinned through the application's binding, `learnerPinOf`), which the
 * application binds once per program to its own query of the sittings it may act on, edullm's the
 * authenticated child's, so a sitting it names nothing of is unreachable, and every rule matches
 * each with its test session. An item is named by its `qti-assessment-item-ref`'s identifier,
 * resolved through the sitting's test to its document and item session; a candidate session's `k`
 * is read in the statement, never passed. A move of a sitting's candidate sessions (entering,
 * presenting, suspending, ending) whose sitting is not in the state it needs writes nothing and
 * answers `unchanged`: a second tab, a double start. A response is the delivery level's to judge:
 * one outside a candidate session, or arriving past its part's run-out and the in-flight grace, is
 * refused, naming "Inside a candidate session" or "Response in time" (`#delivery.ts`), whoever
 * writes it. Each program reads back what it wrote, and `standing`, each of its sittings' standing
 * after it (`#ledger/sitting-queries.schema.ts` sittingStandingOf), so a caller maps an `unchanged`
 * outcome in the call's own transaction.
 *
 * Builders over the delivery level: each builds a transition over the delivery level's layer,
 * which an application serves as an update program over its own level (`g.updateProgram`), its
 * principal's policies judging what it writes. An application's own facts (its decision, its
 * applied limit, its bookmarks) compose in from its own level (`g.parallel`). A level's rule reads
 * no level above it, so an application's guard enters these statements through the relation
 * parameters it binds (`t.bind({ sittings: appSittings })`), its query read once where the
 * transition starts.
 *
 * Instants are microseconds on the database's clock, which stamps every row these programs write;
 * `given` is the browser's reading, recorded beside a response, never ordered by and never
 * admitting one: what arrives by a timed part's run-out and the in-flight grace, by the database's
 * stamp, is admitted, the latest save winning.
 */
import * as g from "@bjornpagen/grizzle/schema";
import { declaring, perLevel } from "#ledger/declaring.schema.ts";
import { presenceGraceMicros } from "#ledger/delivery.schema.ts";
import type { DeliveryLevel as DeliveryLevelOf } from "#ledger/delivery.schema.ts";
import { orderingRank } from "#ledger/ordering.schema.ts";
import { SnapshotKind } from "#ledger/ledger.schema.ts";
import {
  servedLayer,
  shownMemberParamsOf,
  sittingHeading,
  sittingStandingOf,
  takenHeading,
} from "#ledger/sitting-queries.schema.ts";
import {
  type RowsOf,
  sittingRowsAt,
  type SittingRows,
  type SittingsSource,
} from "#ledger/sittings-query.schema.ts";
import {
  asMicros,
  BrowserReading,
  clockTop,
  Moment,
  PartEndBy,
  Reading,
} from "#ledger/sittings.schema.ts";
import { QtiIdentifier } from "@qti-pie/qti/qti/limits.schema.ts";
import { SubmissionMode } from "@qti-pie/qti/qti/rosters.schema.ts";
import { learnerPinOf, type AnyLearnerBinding } from "#ledger/ledger.schema.ts";

/**
 * The relations the test runtime's programs write of a sitting beside its item sessions, by name
 * and by the mode a role writes each by: its test session, its moments, candidate sessions,
 * suspensions, budgets, presentations and end, a snapshot's given reading, the close's
 * `DefaultSubmission` of a presented member with no save, and its take's ranks of a shuffling
 * section's members, each closed, so a role's insert list names it; and its presence, since a
 * start, a resumption, a presentation, a save and an answer are each a sign of presence ({@link
 * presenceWrites}): the window, the sitting's and its session's latest window and the part clocks a
 * sign puts, `Presence`, `PresenceLatest`, `PresenceSessionLast` and `PartClock` its write list
 * names, and the stretch a roll banks. A save is its snapshot alone, of kind `save`; a snapshot, a
 * default submission and a grade's predecessor are the graded writes'
 * (`#ledger/grading/writes.schema.ts` gradeWrites), which every role that writes a sitting's
 * programs holds beside these, since every attempt is graded in the write that records it. A sign
 * updates those open relations in place, under the child's exclusive borrow (the learner's unit),
 * so a save, a presentation or an answer that overlaps a beacon of its sitting waits for it and
 * reads what it committed: no sign aborts, and a sign whose reading the beacon's window already
 * reaches adds nothing. That is why the open decision on that abort (spec reading
 * `part-time-on-screen`) is moot here; the decision itself is still open. An application's close
 * (`suspendTest`) that began before a beacon committed first, the beacon's reading past the close's
 * stamp, is refused by "Window in its session": its session's last window would end after its
 * suspension. The close sent again is stamped after the beacon and admitted; no sign is ever
 * refused for it.
 */
export const sittingWrites = {
  MemberPlace: "insert",
  PartBudget: "insert",
  PartClock: "write",
  PartEnd: "insert",
  PartStretch: "insert",
  PartUnlimited: "insert",
  Presence: "write",
  PresenceLatest: "write",
  PresenceSessionLast: "write",
  SavedFirst: "insert",
  SavedOn: "insert",
  ShuffleRank: "insert",
  SnapshotGiven: "insert",
  SubmittedSave: "insert",
  TestMoment: "insert",
  TestPresented: "insert",
  TestSession: "insert",
  TestSuspension: "insert",
  TestVisit: "insert",
} as const;

/**
 * The grants of a role that serves the beacon and the pause alone, by name and by the mode a role
 * writes each by: the windows and the part clocks a sign of presence puts (`beaconTest`), so its
 * write list names them; the stretch a roll banks; and what a pause's suspension inserts after its
 * beacon in the same transaction (`suspendTest`'s moment and suspension), so its insert list names
 * them. Every sign of presence takes one rule (`presenceAt`), a beacon's and a save's alike.
 */
export const presenceWrites = {
  PartClock: "write",
  PartStretch: "insert",
  Presence: "write",
  PresenceLatest: "write",
  PresenceSessionLast: "write",
  TestMoment: "insert",
  TestSuspension: "insert",
} as const;

/**
 * The delivery level the builders write over (`#ledger/delivery.ts` deliveryOf), of any root and
 * any learner type: its layer, which every query and transition is over (`delivery.layer`), its
 * relations by name, which every rule reads (`delivery.relations`), and its learner type, which the
 * pinned learner of every rule is typed by (`delivery.learner.type`); no parameter or head names
 * one. A level's relations are named by their own names, whatever its root, so one builder serves
 * every installation.
 */
export type DeliveryLevel = DeliveryLevelOf<string, AnyLearnerBinding>;

/**
 * The names of the relations a rule over the delivery level reads.
 */
export type DeliveryNames = DeliveryLevel["layer"]["relationNames"][number];

/**
 * A nested read over the delivery level, as a parent's `.nest` hands it to each child read: what
 * a child builds its rules on. grizzle exports no name for it (`Read`), so it is read off
 * `g.query`'s own type; a child that reads no parameter of its parent fits under any parent.
 */
export type DeliveryRead = Parameters<
  Parameters<ReturnType<ReturnType<typeof g.query<DeliveryNames>>["rule"]>["nest"]>[0][string]
>[0];

/**
 * A parent row's attribute of the type `F`, as a nested read is handed it: a term that reads no
 * variable of the child's rule.
 */
export type OuterTerm<F extends g.FieldType<g.Scalar>> = g.Expr<F["ty"], never>;

/**
 * The half-open range `[lower, upper)` of two moments of a presence window or a part's stretch
 * (`Presence.during`, `PartClock.during`): v1's head producer `r.range(lower, upper)`, whose "none
 * where the end is not after the start" each rule that writes one states itself,
 * `select(g.lt(lower, upper))`.
 *
 * It is the range's own text, `[lower,upper)`, cast to the range type: PostgreSQL parses the
 * endpoints back at run time, so the stored range is exactly `[lower, upper)`, and a text it cannot
 * parse raises rather than storing another value. Each moment's text is its int8's digits.
 *
 * PENDING(EMPTY-ENUMS g.rangeOf/g.boundedRange, cut 2): grizzle's range constructor
 * `g.rangeOf(lower, upper)` (int8range `[lower, upper)` over a refinement endpoint, `lower < upper`
 * proved) replaces the cast, a hard cutover.
 *
 * @param lower - The range's first moment, included.
 * @param upper - The moment past its last, excluded.
 * @returns The range.
 */
const momentRange = <V extends string, W extends string>(
  lower: g.Expr<MomentTy, V>,
  upper: g.Expr<MomentTy, W>,
): g.Expr<readonly ["range", MomentTy], V | W> =>
  g.cast(
    g.range(Moment),
    g.concat(
      g.concat(g.concat(g.concat("[", g.cast(g.str.any, lower)), ","), g.cast(g.str.any, upper)),
      ")",
    ),
  );

/**
 * The type tag of a presence moment ({@link Moment}).
 */
type MomentTy = (typeof Moment)["ty"];

/**
 * The type tag of an item ref's identifier, as a call names a member.
 */
type ItemRefTy = (typeof QtiIdentifier)["ty"];

/**
 * A rule over the delivery level's relations, as a read hands it to its body: what a body shared by
 * a read's two forms is written on, its sittings given to it by each form (a transition's
 * `sittings` relation parameter, a served read's sittings query by `.over`).
 */
type DeliveryRule = Parameters<g.RuleBody<DeliveryNames, g.NoParams, object>>[0];

/**
 * The member a read names by its item ref's identifier, in each of its sittings, with its item
 * session.
 *
 * @param delivery - The delivery level.
 * @returns The read's rule, given the rule, its sittings and the item ref's identifier, the read's
 *   `item` parameter.
 */
const sittingMemberRule = (delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const pin = learnerPinOf(delivery.learner);

  return (r: DeliveryRule, sittings: SittingRows, item: g.Expr<ItemRefTy, never>) => {
    const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
    const { stage } = r.vars({ memberSitting: sittings }).memberSitting;
    const { package: pkg, path: test } = r.vars({ memberTest: f.TestSession }).memberTest;
    const { document, itemPackage } = r.vars({ member: f.TestMember }).member;

    return r
      .atom(pin.mapping, bindings)
      .atom(sittings, { stage })
      .atom(f.TestSession, { child, package: pkg, path: test, stage })
      .atom(f.TestMember, { document, item, itemPackage, package: pkg, path: test })
      .project({ package: itemPackage, path: document, stage });
  };
};

/**
 * The member a transition names by `item` in each of its `sittings` ({@link sittingMemberRule}).
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 *
 * @param delivery - The delivery level.
 * @returns The read, `sittingMember`.
 */
const sittingMemberParamsOf = (delivery: DeliveryLevel) => {
  const rule = sittingMemberRule(delivery);
  const query = g
    .query("sittingMember", delivery.layer)
    .params({ item: QtiIdentifier, sittings: g.relationParam(sittingHeading) })
    .rule((r, p) => rule(r, p.sittings, p.item));

  return declaring(query, [query]);
};

/**
 * The rows of the members a response's read composes, in either form.
 */
type MemberRows = RowsOf<ReturnType<typeof sittingMemberParamsOf>>;

/**
 * The item session a response is given in, while it takes another attempt: the member's ({@link
 * sittingMemberRule}), one rule per way. A member under QTI's default `max-attempts`, 1, has no
 * attempt yet, since its one attempt closes it (Table 7.19.1) and "Once in the closed state the
 * values of the response variables are fixed" (§2.2.1); an unlimited member (`UnlimitedMember`,
 * its item ref's `max-attempts` 0: "A value of 0 indicates no limit", Table 7.19.1) takes one
 * after each. Its sitting's state is the delivery level's laws': a response lies inside a
 * candidate session, and a timed part's arrives by the part's run-out and the in-flight grace
 * (`#delivery.ts`), each refused, naming it, where it does not.
 *
 * @param delivery - The delivery level.
 * @returns The read's two rules, each given the rule and the member's rows: the one of an
 *   unattempted member, and the one of an unlimited member, given the read's `item` too.
 */
const responseTargetRules = (delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const pin = learnerPinOf(delivery.learner);

  return {
    unattempted: (r: DeliveryRule, member: MemberRows) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage, package: pkg, path } = r.vars({ response: member }).response;

      return r
        .atom(pin.mapping, bindings)
        .atom(member, { package: pkg, path, stage })
        .select(
          r.antijoin(f.ResponseSnapshot, { child, kind: "attempt", package: pkg, path, stage }),
        )
        .project({ package: pkg, path, stage });
    },
    unlimited: (r: DeliveryRule, member: MemberRows, item: g.Expr<ItemRefTy, never>) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage, package: pkg, path } = r.vars({ unlimitedResponse: member }).unlimitedResponse;
      const { package: testPackage, path: test } = r.vars({
        unlimitedTest: f.TestSession,
      }).unlimitedTest;

      return r
        .atom(pin.mapping, bindings)
        .atom(member, { package: pkg, path, stage })
        .atom(f.TestSession, { child, package: testPackage, path: test, stage })
        .atom(f.UnlimitedMember, { item, package: testPackage, path: test })
        .project({ package: pkg, path, stage });
    },
  } as const;
};

/**
 * The item session a transition's response is given in ({@link responseTargetRules}), of the
 * member `item` names in its `sittings`: the form a write reads over
 * (`.over([responseTarget], own)`).
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 *
 * @param delivery - The delivery level.
 * @returns The read, `responseTarget`.
 */
export const responseTargetParamsOf = (delivery: DeliveryLevel) => {
  const member = sittingMemberParamsOf(delivery);
  const rules = responseTargetRules(delivery);
  const query = g
    .query("responseTarget", delivery.layer)
    .over([member], { item: QtiIdentifier })
    .rule((r, _p, [target]) => rules.unattempted(r, target))
    .rule((r, p, [target]) => rules.unlimited(r, target, p.item));

  return declaring(query, [query, member]);
};

/**
 * The item session a served read's response is given in ({@link responseTargetRules}), of the
 * member `item` names in the sittings of its source: its parameters are its sittings query's,
 * then `item`, which the sittings query does not declare.
 *
 * It carries its `declarations` (`#ledger/declaring.schema.ts`).
 *
 * @param delivery - The delivery level.
 * @param source - The sittings it reads and the layer it is declared at.
 * @returns The read, `servedResponseTarget`, over `servedSittingMember`.
 */
export const responseTargetOf = <N extends string, S extends g.AnyQueryProgram>(
  delivery: DeliveryLevel,
  source: SittingsSource<N, S> &
    ("item" extends keyof S["params"]
      ? { readonly "a sittings query of a response's read declares no item": never }
      : unknown),
) => {
  const rule = sittingMemberRule(delivery);
  const params = { ...source.sittings.params, item: QtiIdentifier };
  const member = g
    .query("servedSittingMember", servedLayer(source))
    .params(params)
    .rule((r, p) => rule(r, sittingRowsAt(source.sittings, p), p.item));
  const rules = responseTargetRules(delivery);
  const query = g
    .query("servedResponseTarget", servedLayer(source))
    .over([member], { item: QtiIdentifier })
    .rule((r, _p, [target]) => rules.unattempted(r, target))
    .rule((r, p, [target]) => rules.unlimited(r, target, p.item));

  return declaring(query, [query, member]);
};

/**
 * The test runtime's builders over a delivery level.
 *
 * @param delivery The delivery level, the installation's composition of qti-pie's levels, whose
 *   laws judge every response these programs write (`#delivery.ts`).
 * @returns The queries and transitions of a sitting.
 *   It carries its `declarations` (`#ledger/declaring.schema.ts`).
 */
export const sittingProgramsOf = perLevel((delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const ItemRef = QtiIdentifier;

  /**
   * The session's learner, pinned through the application's binding: every rule that reads a
   * sitting of the call's learner-free `sittings`, `taken` or `entries` takes its learner from it,
   * and every write of a learner's row joins it, so a sitting of another learner yields nothing.
   */
  const pin = learnerPinOf(delivery.learner);

  /**
   * A test part as a call names it, by its `qti-test-part` identifier (`TestPart.part`), an
   * element's identifier as `Named` holds it.
   */
  const PartRef = QtiIdentifier;

  /**
   * Each sitting's open candidate session: its visit with no suspension, the sitting not ended.
   */
  const openVisit = g
    .query("openVisit", delivery.layer)
    .params({ sittings: g.relationParam(sittingHeading) })
    .rule((r, p) => {
      const sittings = p.sittings;
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ openSitting: sittings }).openSitting;
      const { k } = r.vars({ openVisit: f.TestVisit }).openVisit;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(f.TestVisit, { child, k, stage })
        .select(
          g.and(
            r.antijoin(f.TestSuspension, { child, k, stage }),
            r.antijoin(f.SittingEnd, { child, stage }),
          ),
        )
        .project({ k, stage });
    });

  const sittingMember = sittingMemberParamsOf(delivery);

  /**
   * The member a call names ({@link sittingMember}) in its sitting's open candidate session: what
   * a presentation shows, in that session's `k`.
   */
  const memberTarget = g
    .query("memberTarget", delivery.layer)
    .over([openVisit, sittingMember], {})
    .rule((r, _p, [open, member]) => {
      const { stage, k } = r.vars({ memberOpen: open }).memberOpen;
      const { package: pkg, path } = r.vars({ memberShown: member }).memberShown;

      return r
        .atom(open, { k, stage })
        .atom(member, { package: pkg, path, stage })
        .project({ k, package: pkg, path, stage });
    });

  /**
   * The parts a move to the member a call names ({@link memberTarget}) crosses, in its sitting's
   * open candidate session, by their places: every part of the sitting's test before the member's
   * part that has not ended. A test's parts are one sequence (§5.98: "The sequence starts with the
   * first item of the first section of the first test part and continues through to the last item
   * of the last section of the last test part"), so the move into a later part is the end of every
   * part it leaves, written at the move's own instant, with nothing between them: no screen, no
   * call of its own. The graded write the move is part of closes what each end submits
   * (`#ledger/grading/writes.schema.ts` closeOf): in an individual linear part nothing, its member
   * on screen having its attempt already ("In turn": moving on submits, a skip with no response).
   */
  const crossedParts = g
    .query("crossedParts", delivery.layer)
    .over([memberTarget], {})
    .rule((r, _p, [member]) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage, k, package: pkg, path } = r.vars({ crossingTo: member }).crossingTo;
      const { package: testPackage, path: test } = r.vars({
        crossingTest: f.TestSession,
      }).crossingTest;
      const { part } = r.vars({ crossingMember: f.TestMember }).crossingMember;
      const { start: before } = r.vars({ crossedPart: f.TestPart }).crossedPart;

      return r
        .atom(pin.mapping, bindings)
        .atom(member, { k, package: pkg, path, stage })
        .atom(f.TestSession, { child, package: testPackage, path: test, stage })
        .atom(f.TestMember, {
          document: path,
          itemPackage: pkg,
          package: testPackage,
          part,
          path: test,
        })
        .atom(f.TestPart, { package: testPackage, path: test, start: before })
        .select(g.and(g.lt(before, part), r.antijoin(f.PartEnd, { child, part: before, stage })))
        .project({ k, part: before, stage });
    });

  /**
   * The part each of the call's sittings is in, in its open candidate session: the part it entered
   * (the first at the sitting's first candidate session, a later one at the stop of the part before
   * it, `PartStop`, `PriorPart`) that has not ended, with its start, in microseconds on the
   * database's clock: the test's parts, a few a test, each probed by its key.
   */
  const openPart = g
    .query("openPart", delivery.layer)
    .over([openVisit], {})
    .rule((r, _p, [open]) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ firstPartSitting: open }).firstPartSitting;
      const { package: pkg, path } = r.vars({ firstPartTest: f.TestSession }).firstPartTest;
      const { start: part } = r.vars({ firstOpenPart: f.TestPart }).firstOpenPart;
      const { at: start } = r.vars({ firstPartVisit: f.TestVisit }).firstPartVisit;

      return r
        .atom(pin.mapping, bindings)
        .atom(open, { stage })
        .atom(f.TestSession, { child, package: pkg, path, stage })
        .atom(f.TestPart, { package: pkg, path, start: part })
        .atom(f.TestVisit, { at: start, child, k: 0n, stage })
        .select(
          g.and(
            r.antijoin(f.PriorPart, { package: pkg, part, path }),
            r.antijoin(f.PartEnd, { child, part, stage }),
          ),
        )
        .project({ part, stage, start });
    })
    .rule((r, _p, [open]) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ laterPartSitting: open }).laterPartSitting;
      const { package: pkg, path } = r.vars({ laterPartTest: f.TestSession }).laterPartTest;
      const { part, prior } = r.vars({ laterOpenPart: f.PriorPart }).laterOpenPart;
      const { at: start } = r.vars({ priorOpenPartStop: f.PartStop }).priorOpenPartStop;

      return r
        .atom(pin.mapping, bindings)
        .atom(open, { stage })
        .atom(f.TestSession, { child, package: pkg, path, stage })
        .atom(f.PriorPart, { package: pkg, part, path, prior })
        .atom(f.PartStop, { at: start, child, part: prior, stage })
        .select(r.antijoin(f.PartEnd, { child, part, stage }))
        .project({ part, stage, start });
    });

  /**
   * Each of the call's sittings' latest presence window ((`PresenceLatest`)), by its ordinal, with
   * what it holds of the window before it: the one window a sign of presence grows or is stale
   * against, and the one an end reads its reach from. Two key probes.
   */
  const latestWindows = g
    .query("latestWindows", delivery.layer)
    .params({ sittings: g.relationParam(sittingHeading) })
    .rule((r, p) => {
      const sittings = p.sittings;
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ latestSitting: sittings }).latestSitting;
      const { n } = r.vars({ latestOrdinal: f.PresenceLatest }).latestOrdinal;
      const { during, k, priorEnd, priorK } = r.vars({ latestWindow: f.Presence }).latestWindow;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(f.PresenceLatest, { child, n, stage })
        .atom(f.Presence, { child, during, k, n, priorEnd, priorK, stage })
        .project({ during, k, n, priorEnd, priorK, stage });
    });

  /**
   * Each of the call's sittings' presence as an end writes it: `reach`, the end of its latest
   * window ({@link latestWindows}), one past its last sign, and `window`, that window's ordinal. A
   * sign of presence is stamped by no clock, so one committed before the end may read an instant
   * past the end's own stamp; the part's clock stops at the later (`#ledger/delivery.ts`
   * PartStop), so the end is never refused for a sign before it and the next part counts nothing
   * the ended part counted. A sitting is entered by a sign, so every sitting an end ends has a
   * window.
   */
  const endReaches = g
    .query("endReaches", delivery.layer)
    .over([latestWindows], {})
    .rule((r, _p, [latest]) => {
      const { stage, during, n } = r.vars({ reach: latest }).reach;

      return r
        .atom(latest, { during, n, stage })
        .project({ reach: g.upper(during), stage, window: n });
    });

  const responseTarget = responseTargetParamsOf(delivery);

  /**
   * Each of the call's sittings with its standing after the call ({@link sittingStandingOf}): the
   * read-back every program carries as `standing`.
   */
  const standing = sittingStandingOf("standing", delivery);

  /**
   * A transition's start over the call's `sittings` alone: what the read-back of {@link standing}
   * is typed over, since grizzle exports no name for a read-back's read (`Read`); a transition of
   * more parameters, `sittings` among them, hands its own read to it.
   */
  const overSittings = g
    .transition(delivery.layer)
    .params({ sittings: g.relationParam(sittingHeading) });

  /**
   * The read-back `standing` every program carries ({@link standing}), over the state after the
   * call: each of the call's sittings with its standing, read over `standing` at the program's
   * `sittings` (`.over`).
   *
   * @param q - The read-back's read, over the program's parameters.
   * @returns The read.
   */
  const standingBack = (
    q: Parameters<
      Parameters<Parameters<Parameters<typeof overSittings.changes>[0]>[0]["readBack"]>[1]
    >[0],
  ) =>
    q.over([standing]).rule((r, _p, [standings]) => {
      const { stage, standing: is } = r.vars({ standing: standings }).standing;

      return r.atom(standings, { stage, standing: is }).project({ stage, standing: is });
    });

  /**
   * A sitting of `sittings` that has no open candidate session and has not ended, with its test.
   */
  const closedSitting = g
    .query("closedSitting", delivery.layer)
    .over([openVisit], { sittings: g.relationParam(sittingHeading) })
    .rule((r, p, [open]) => {
      const sittings = p.sittings;
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ closedSitting: sittings }).closedSitting;
      const { package: pkg, path } = r.vars({ closedTest: f.TestSession }).closedTest;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(f.TestSession, { child, package: pkg, path, stage })
        .select(g.and(r.antijoin(open, { stage }), r.antijoin(f.SittingEnd, { child, stage })))
        .project({ package: pkg, path, stage });
    });

  /**
   * Each member of a test with an adaptive section before it (`AdaptiveSection`), by its item ref's
   * place, `start`: what the take never places, since its place follows an engine's order (a pool
   * item's, its presentation's; a static member's, the end of the section's candidate session;
   * `#ledger/test-laws.schema.ts` "Members placed"). A pool item is after its own section, so every
   * pool item is one.
   */
  const pastAdaptive = g.query("pastAdaptive", delivery.layer).rule((r) => {
    const {
      package: pkg,
      path,
      start,
    } = r.vars({ pastAdaptiveMember: f.TestMember }).pastAdaptiveMember;
    const { section } = r.vars({ adaptiveBefore: f.AdaptiveSection }).adaptiveBefore;

    return r
      .atom(f.TestMember, { package: pkg, path, start })
      .atom(f.AdaptiveSection, { package: pkg, path, section })
      .select(g.lt(section, start))
      .project({ package: pkg, path, start });
  });

  /**
   * The ranks of the take's members in shuffling sections, by each member's item, its package and
   * its document, each with its section's place: each member's from its decision's seed over the
   * test's package and its item ref's identifier (the `#ledger/ordering.schema.ts` orderingRank,
   * keyed as plate's digests are), so its sitting presents the section in a draw of its own, the
   * same at every read of the sitting.
   */
  const takenRanked = g
    .query("takenRanked", delivery.layer)
    .params({ taken: g.relationParam(takenHeading) })
    .rule((r, p) => {
      const taken = p.taken;
      const { bindings } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const {
        stage,
        package: pkg,
        path: test,
        seed: decision,
      } = r.vars({ rankedSitting: taken }).rankedSitting;
      const {
        document,
        item,
        itemPackage,
        section,
        start: ref,
      } = r.vars({ rankedMember: f.TestMember }).rankedMember;

      return r
        .atom(pin.mapping, bindings)
        .atom(taken, { package: pkg, path: test, seed: decision, stage })
        .atom(f.TestMember, {
          document,
          item,
          itemPackage,
          package: pkg,
          path: test,
          section,
          start: ref,
        })
        .atom(f.SectionShuffle, { package: pkg, path: test, section })
        .select(r.antijoin(pastAdaptive.bind({}), { package: pkg, path: test, start: ref }))
        .project({
          package: itemPackage,
          path: document,
          rank: orderingRank({
            decision,
            identifier: item,
            package: pkg,
          }),
          ref,
          section,
          stage,
        });
    });

  /**
   * {@link takenRanked} as `ShuffleRank` holds it, each rank with its item ref and section.
   */
  const takenRanks = g
    .query("takenRanks", delivery.layer)
    .over([takenRanked], {})
    .rule((r, _p, [ranked]) => {
      const { stage, package: pkg, path, rank, ref, section } = r.vars({ rank: ranked }).rank;

      return r
        .atom(ranked, { package: pkg, path, rank, ref, section, stage })
        .project({ package: pkg, path, rank, ref, section, stage });
    });
  /**
   * Each member of the take's sittings that its sitting presents at or before a member of a
   * shuffling section (`predecessorPackage` and `predecessor`, by its item): every member of the
   * test whose place is before the section's, and every member of the section whose rank ({@link
   * takenRanks}) is at or below its own, itself among them. A shuffling section holds item refs
   * alone, so its members are one run of places and no member outside it is placed between two of
   * them.
   */
  const takenPredecessors = g
    .query("takenPredecessors", delivery.layer)
    .over([takenRanked], { taken: g.relationParam(takenHeading) })
    .rule((r, _p, [ranked]) => {
      const {
        stage,
        package: pkg,
        path,
        rank,
        ref,
        section,
      } = r.vars({ rankedMember: ranked }).rankedMember;
      const lower = r.vars({ lowerMember: ranked }).lowerMember;

      return r
        .atom(ranked, { package: pkg, path, rank, ref, section, stage })
        .atom(ranked, {
          package: lower.package,
          path: lower.path,
          rank: lower.rank,
          section,
          stage,
        })
        .select(g.le(lower.rank, rank))
        .project({
          package: pkg,
          path,
          predecessor: lower.path,
          predecessorPackage: lower.package,
          ref,
          section,
          stage,
        });
    })
    .rule((r, p) => {
      const taken = p.taken;
      const { bindings } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const {
        stage,
        package: pkg,
        path: test,
      } = r.vars({ precededSitting: taken }).precededSitting;
      const {
        document,
        itemPackage,
        section,
        start: ref,
      } = r.vars({ precededMember: f.TestMember }).precededMember;
      const before = r.vars({ beforeSection: f.TestMember }).beforeSection;

      return r
        .atom(pin.mapping, bindings)
        .atom(taken, { package: pkg, path: test, stage })
        .atom(f.TestMember, {
          document,
          itemPackage,
          package: pkg,
          path: test,
          section,
          start: ref,
        })
        .atom(f.SectionShuffle, { package: pkg, path: test, section })
        .atom(f.TestMember, {
          document: before.document,
          itemPackage: before.itemPackage,
          package: pkg,
          path: test,
          start: before.start,
        })
        .select(
          g.and(
            g.lt(before.start, section),
            r.antijoin(pastAdaptive.bind({}), { package: pkg, path: test, start: ref }),
          ),
        )
        .project({
          package: itemPackage,
          path: document,
          predecessor: before.document,
          predecessorPackage: before.itemPackage,
          ref,
          section,
          stage,
        });
    });

  /**
   * The place of each member of the take's sittings in its sitting's order: a member of no
   * shuffling section at its test's own position, the count of the test's members at or before its
   * item ref's place (§5.98: "If no ordering rule is given, assume that the elements are to be
   * ordered in the order in which they are defined"; pantry's memberPositions counts the same, here
   * for the unshuffled members alone); a member of one at the count of the members its sitting
   * presents at or before it ({@link takenPredecessors}), so a shuffling section's members take the
   * positions its run holds, in ascending rank (§5.98.1). grizzle has no window function at run
   * time, so a place is the count it is, once, at the take. The query's key is not proven at the
   * type level, so each rule's count binds its sources' whole headings.
   */
  const takenCounts = g
    .query("takenCounts", delivery.layer)
    .over([takenPredecessors], { taken: g.relationParam(takenHeading) })
    .rule((r, _p, [predecessors]) => {
      const {
        stage,
        package: pkg,
        path,
        predecessor,
        predecessorPackage,
        ref,
        section,
      } = r.vars({ placedShuffled: predecessors }).placedShuffled;

      return r
        .atom(predecessors, {
          package: pkg,
          path,
          predecessor,
          predecessorPackage,
          ref,
          section,
          stage,
        })
        .project({ package: pkg, path, place: r.count(), ref, section, stage });
    })
    .rule((r, p) => {
      const taken = p.taken;
      const { bindings } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const {
        stage,
        package: pkg,
        path: test,
        seed,
      } = r.vars({ placedSitting: taken }).placedSitting;
      const placed = r.vars({ placedRef: f.TestMember }).placedRef;
      const earlier = r.vars({ placedAfter: f.TestMember }).placedAfter;

      return r
        .atom(pin.mapping, bindings)
        .atom(taken, { package: pkg, path: test, seed, stage })
        .atom(f.TestMember, {
          document: placed.document,
          item: placed.item,
          itemPackage: placed.itemPackage,
          package: pkg,
          part: placed.part,
          path: test,
          section: placed.section,
          start: placed.start,
        })
        .atom(f.TestMember, {
          document: earlier.document,
          item: earlier.item,
          itemPackage: earlier.itemPackage,
          package: pkg,
          part: earlier.part,
          path: test,
          section: earlier.section,
          start: earlier.start,
        })
        .select(
          g.and(
            r.antijoin(f.SectionShuffle, { package: pkg, path: test, section: placed.section }),
            r.antijoin(pastAdaptive.bind({}), { package: pkg, path: test, start: placed.start }),
            g.le(earlier.start, placed.start),
          ),
        )
        .project({
          package: placed.itemPackage,
          path: placed.document,
          place: r.count(),
          ref: placed.start,
          section: placed.section,
          stage,
        });
    });

  /**
   * {@link takenCounts} as `MemberPlace` holds them, each with the place before it and its item
   * ref's place and section: written once, beside the ranks, so every reader of the order reads one
   * number by the sitting's key, a member's neighbour is one key probe, and a law over two
   * neighbours reads their item refs from their places. A count of a sitting's members is far
   * inside bigint; one past it would take prior -1, which "Placed from the first" refuses, so the
   * take fails rather than place a member wrongly.
   */
  const takenPlaces = g
    .query("takenPlaces", delivery.layer)
    .over([takenCounts], {})
    .rule((r, _p, [counts]) => {
      const {
        stage,
        package: pkg,
        path,
        place,
        ref,
        section,
      } = r.vars({ counted: counts }).counted;

      return r.atom(counts, { package: pkg, path, place, ref, section, stage }).project({
        package: pkg,
        path,
        place,
        prior: g.cond(
          g.between(g.sub(place, 1n), 0n, 2n ** 62n),
          g.cast(g.int8, g.sub(place, 1n)),
          g.int8.of(-1n),
        ),
        ref,
        section,
        stage,
      });
    });

  const take = g
    .transition(delivery.layer)
    .over([takenRanks, takenPlaces], {})
    .changes((u, _p, [ranks, places]) => [
      u.insert(f.TestSession, (r, p) => {
        const taken = p.taken;
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { stage, package: pkg, path, seed } = r.vars({ takenTest: taken }).takenTest;

        return r
          .atom(pin.mapping, bindings)
          .atom(taken, { package: pkg, path, seed, stage })
          .project({ child, package: pkg, path, seed, stage });
      }),
      u.insert(f.ShuffleRank, (r) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const {
          package: pkg,
          path,
          rank,
          ref,
          section,
          stage,
        } = r.vars({ takenRank: ranks }).takenRank;

        return r
          .atom(pin.mapping, bindings)
          .atom(ranks, { package: pkg, path, rank, ref, section, stage })
          .project({ child, package: pkg, path, rank, ref, section, stage });
      }),
      u.insert(f.MemberPlace, (r) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const {
          package: pkg,
          path,
          place,
          prior,
          ref,
          section,
          stage,
        } = r.vars({ takenPlace: places }).takenPlace;

        return r
          .atom(pin.mapping, bindings)
          .atom(places, { package: pkg, path, place, prior, ref, section, stage })
          .project({ child, package: pkg, path, place, prior, ref, section, stage });
      }),
    ]);

  /**
   * The entries a call makes, the entries a start or a resumption reads ({@link startTest}'s
   * `entries`, {@link entering}'s and {@link showing}'s own): each a sitting by its key ({@link
   * sittingHeading}) with the item, its package and its document, of the member its next candidate
   * session presents, the member as the ledger names it (`TestPresented`, `MemberPlace`,
   * `ItemSession`): the test's package, or the one a `qti-package:` item ref names (spec reading
   * `package-item-ref`). An entry reads {@link firstEntries} at a start and {@link lastEntries} at a
   * resumption, a show {@link namedEntries}, and an application binds {@link startTest}'s to the
   * entries its call makes.
   */
  const entryHeading = {
    ...sittingHeading,
    package: f.TestPresented.heading.package,
    path: f.TestPresented.heading.path,
  } as const;

  /**
   * Each of the call's sittings' member last presented: where {@link lastEntries} resumes it.
   */
  const lastPresented = shownMemberParamsOf("lastPresented", delivery);

  /**
   * The entries that begin each of the call's sittings at the member its sitting places first
   * (`MemberPlace` 1: the test's first member, or, where that is a member of a shuffling section,
   * the section's least-ranked). QTI names no member a start opens at ("Test delivery systems are
   * free to implement their own user interface elements to facilitate navigation provided they
   * honour the navigation mode currently in effect", §2.8.2), so this is a delivery's choice,
   * stated once for every application that makes it, and the delivery level's laws judge it as any
   * other entry. It is a member of the sitting by the row it is read from, so it reads none of the
   * test's members.
   */
  const firstEntries = g
    .query("firstEntries", delivery.layer)
    .params({ sittings: g.relationParam(sittingHeading) })
    .rule((r, p) => {
      const sittings = p.sittings;
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ startedAt: sittings }).startedAt;
      const { package: pkg, path } = r.vars({ firstPlaced: f.MemberPlace }).firstPlaced;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(f.MemberPlace, { child, package: pkg, path, place: 1n, stage })
        .project({ package: pkg, path, stage });
    });

  /**
   * The entries that resume each of the call's sittings where its candidate left it: the member its
   * last candidate session presented ({@link lastPresented}), where its part has not ended, the
   * same delivery's choice as {@link firstEntries}'; and where its part has ended (the candidate
   * ended it, `endPart`, and left), the first member of the part after it, the member its sitting
   * places just after the ended part's last (§5.98, one sequence; "Ended part never presented").
   */
  const lastEntries = g
    .query("lastEntries", delivery.layer)
    .over([lastPresented], {})
    .rule((r, _p, [shown]) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage, package: pkg, path } = r.vars({ resumedAt: shown }).resumedAt;
      const { package: testPackage, path: test } = r.vars({
        resumedTest: f.TestSession,
      }).resumedTest;
      const { part } = r.vars({ resumedMember: f.TestMember }).resumedMember;

      return r
        .atom(pin.mapping, bindings)
        .atom(shown, { package: pkg, path, stage })
        .atom(f.TestSession, { child, package: testPackage, path: test, stage })
        .atom(f.TestMember, {
          document: path,
          itemPackage: pkg,
          package: testPackage,
          part,
          path: test,
        })
        .select(r.antijoin(f.PartEnd, { child, part, stage }))
        .project({ package: pkg, path, stage });
    })
    .rule((r, _p, [shown]) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage, package: pkg, path: left } = r.vars({ leftEnded: shown }).leftEnded;
      const { package: testPackage, path: test } = r.vars({ leftTest: f.TestSession }).leftTest;
      const { part: ended } = r.vars({ leftMember: f.TestMember }).leftMember;
      const { part: next } = r.vars({ nextPart: f.PriorPart }).nextPart;
      const first = r.vars({ firstOfNext: f.MemberPlace }).firstOfNext;
      const before = r.vars({ lastOfEnded: f.MemberPlace }).lastOfEnded;

      return r
        .atom(pin.mapping, bindings)
        .atom(shown, { package: pkg, path: left, stage })
        .atom(f.TestSession, { child, package: testPackage, path: test, stage })
        .atom(f.TestMember, {
          document: left,
          itemPackage: pkg,
          package: testPackage,
          part: ended,
          path: test,
        })
        .atom(f.PartEnd, { child, part: ended, stage })
        .atom(f.PriorPart, { package: testPackage, part: next, path: test, prior: ended })
        .atom(f.MemberPlace, {
          child,
          package: first.package,
          path: first.path,
          prior: first.prior,
          stage,
        })
        .atom(f.TestMember, {
          document: first.path,
          itemPackage: first.package,
          package: testPackage,
          part: next,
          path: test,
        })
        .atom(f.MemberPlace, {
          child,
          package: before.package,
          path: before.path,
          place: before.place,
          stage,
        })
        .select(g.eq(before.place, first.prior))
        .atom(f.TestMember, {
          document: before.path,
          itemPackage: before.package,
          package: testPackage,
          part: ended,
          path: test,
        })
        .project({ package: first.package, path: first.path, stage });
    });

  /**
   * The entries that present, in each of the call's sittings, the member a call names by its item
   * ref's identifier, `item`, by its item document: a page that shows a member of a sitting outside
   * its candidate sessions. An identifier that names no member of the sitting's test names no
   * entry.
   */
  const namedEntries = g
    .query("namedEntries", delivery.layer)
    .params({ item: ItemRef, sittings: g.relationParam(sittingHeading) })
    .rule((r, p) => {
      const sittings = p.sittings;
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ namedAt: sittings }).namedAt;
      const { package: pkg, path: test } = r.vars({ namedTest: f.TestSession }).namedTest;
      const { document, itemPackage } = r.vars({ namedMember: f.TestMember }).namedMember;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(f.TestSession, { child, package: pkg, path: test, stage })
        .atom(f.TestMember, {
          document,
          item: p.item,
          itemPackage,
          package: pkg,
          path: test,
        })
        .project({ package: itemPackage, path: document, stage });
    });

  /**
   * A transition's start over the call's `sittings` and the entries it resumes at (`resumes`, of
   * {@link entryHeading}): what the resumption's arm ({@link resumption}) is typed over, since
   * grizzle exports no name for a transition's update; a transition of more parameters, these
   * among them, hands its own update to it.
   */
  const overResumptions = g
    .transition(delivery.layer)
    .params({ resumes: g.relationParam(entryHeading), sittings: g.relationParam(sittingHeading) });

  /**
   * A sitting of `sittings` the call starts: one never entered (no first candidate session, `k` 0,
   * the fact {@link resumingSitting} holds of a sitting it resumes; the sessions run gapless from
   * 0, so a sitting with none at 0 has none) and not ended, with the member its entry names
   * (`entries`, {@link entryHeading}), by its item document.
   */
  const startingSitting = g
    .query("startingSitting", delivery.layer)
    .params({ entries: g.relationParam(entryHeading), sittings: g.relationParam(sittingHeading) })
    .rule((r, p) => {
      const sittings = p.sittings;
      const entries = p.entries;
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ startingSitting: sittings }).startingSitting;
      const { package: pkg, path } = r.vars({ startEntry: entries }).startEntry;

      return r
        .atom(pin.mapping, bindings)
        .atom(sittings, { stage })
        .atom(f.TestSession, { child, stage })
        .atom(entries, { package: pkg, path, stage })
        .select(
          g.and(
            r.antijoin(f.TestVisit, { child, k: f.TestVisit.heading.k.of(0n), stage }),
            r.antijoin(f.SittingEnd, { child, stage }),
          ),
        )
        .project({ package: pkg, path, stage });
    });

  /**
   * A sitting of `sittings` the call resumes ({@link closedSitting}: no open candidate session, not
   * ended), entered before (its first candidate session, `k` 0), with the member its entry names
   * (`entries`, {@link entryHeading}), by its item document.
   */
  const resumingSitting = g
    .query("resumingSitting", delivery.layer)
    .over([closedSitting], { entries: g.relationParam(entryHeading) })
    .rule((r, p, [closed]) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const entries = p.entries;
      const {
        stage,
        package: testPackage,
        path: test,
      } = r.vars({ resumingTest: closed }).resumingTest;
      const { package: pkg, path } = r.vars({ resumeEntry: entries }).resumeEntry;

      return r
        .atom(pin.mapping, bindings)
        .atom(closed, { package: testPackage, path: test, stage })
        .atom(f.TestVisit, { child, k: 0n, stage })
        .atom(entries, { package: pkg, path, stage })
        .project({ package: pkg, path, stage, test, testPackage });
    });

  /**
   * The read-back `moved` of an entry and a show, over the state after the call: the moment the
   * call added to each of its sittings, at its instant. Every arm of an entry and of a show adds
   * it, a resumption into a part whose time ran out among them, which presents nothing, so it, not
   * the member presented, proves the move (`#ledger/sitting-moves.ts` enterTest,
   * `#ledger/grading/end.ts` showGraded).
   *
   * @param q - The read-back's read.
   * @returns The read.
   */
  const movedBack = (q: DeliveryRead) =>
    q.rule((r) => {
      const { at, child, stage } = r.vars({ movedMoment: g.added(f.TestMoment) }).movedMoment;

      return r.atom(g.added(f.TestMoment), { at, child, stage }).project({ at, stage });
    });

  /**
   * The read-back `entered` of a start and a resumption, over the state after the call: each
   * candidate session the call opened, by its sitting and its `k`, at its instant, with the item
   * ref of the member presented in it, none where it presented nothing.
   *
   * @param q - The read-back's read.
   * @returns The read.
   */
  const enteredBack = (q: DeliveryRead) =>
    q.rule((r) => {
      const { child, stage, k, at } = r.vars({ enteredVisit: g.added(f.TestVisit) }).enteredVisit;
      const { package: pkg, path } = r.vars({
        enteredMember: g.added(f.TestPresented),
      }).enteredMember;
      const { package: testPackage, path: test } = r.vars({
        enteredTest: f.TestSession,
      }).enteredTest;
      const { item } = r.vars({ enteredRef: f.TestMember }).enteredRef;

      return r
        .atom(g.added(f.TestVisit), { at, child, k, stage })
        .atom(g.added(f.TestPresented), { at, child, k, package: pkg, path, stage })
        .atom(f.TestSession, { child, package: testPackage, path: test, stage })
        .atom(f.TestMember, {
          document: path,
          item,
          itemPackage: pkg,
          package: testPackage,
          path: test,
        })
        .project({ at, item, k, stage });
    });

  /**
   * A sitting's start: its moment, its first candidate session (`k` 0) and the member its entry
   * names ({@link startingSitting}) presented in it, read back (`entered`) with that member's item
   * ref, so the application's first show of it presents it no second time. A timed part's applied
   * limit is the application's, stated at the take (`PartBudget`). A sitting entered before, or
   * ended, is no start's: its call writes nothing and answers `unchanged`.
   */
  const startTest = g
    .transition(delivery.layer)
    .over([startingSitting], {})
    .changes((u, _p, [starting]) => [
      u.insert(f.TestMoment, (r) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { stage } = r.vars({ started: starting }).started;

        return r.atom(pin.mapping, bindings).atom(starting, { stage }).project({ child, stage });
      }),
      u.insert(f.TestVisit, (r) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { stage } = r.vars({ startedVisit: starting }).startedVisit;

        return r
          .atom(pin.mapping, bindings)
          .atom(starting, { stage })
          .project({ child, k: f.TestVisit.heading.k.of(0n), stage });
      }),
      u.insert(f.TestPresented, (r) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { stage, package: pkg, path } = r.vars({ startedMember: starting }).startedMember;

        return r
          .atom(pin.mapping, bindings)
          .atom(starting, { package: pkg, path, stage })
          .project({ child, k: f.TestPresented.heading.k.of(0n), package: pkg, path, stage });
      }),
      u.readBack("entered", enteredBack),
      u.readBack("standing", standingBack),
    ]);

  /**
   * Each sitting's part whose time ran out (`PartRunOut`) and whose time limits allow no late
   * submission (`LatePart`): a part none of whose members is presented again past the in-flight
   * grace ("Presented in time"), so a resumption presents none of them.
   */
  const timedOutParts = g.query("timedOutParts", delivery.layer).rule((r) => {
    const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
    const { stage, part } = r.vars({ timedOutPart: f.PartRunOut }).timedOutPart;
    const { package: pkg, path } = r.vars({ timedOutTest: f.TestSession }).timedOutTest;

    return r
      .atom(pin.mapping, bindings)
      .atom(f.PartRunOut, { child, part, stage })
      .atom(f.TestSession, { child, package: pkg, path, stage })
      .select(r.antijoin(f.LatePart, { package: pkg, part, path }))
      .project({ part, stage });
  });

  /**
   * Each resumption's entry ({@link resumingSitting}, of the call's `sittings` and `entries`) whose
   * member is of a part whose time has not run out ({@link timedOutParts}): what a resumption
   * presents.
   */
  const presentableResumptions = g
    .query("presentableResumptions", delivery.layer)
    .over([resumingSitting], {})
    .rule((r, _p, [resuming]) => {
      const {
        stage,
        package: pkg,
        path,
        test,
        testPackage,
      } = r.vars({ presentableEntry: resuming }).presentableEntry;
      const { part } = r.vars({ presentablePart: f.TestMember }).presentablePart;

      return r
        .atom(resuming, { package: pkg, path, stage, test, testPackage })
        .atom(f.TestMember, {
          document: path,
          itemPackage: pkg,
          package: testPackage,
          part,
          path: test,
        })
        .select(r.antijoin(timedOutParts.bind({}), { part, stage }))
        .project({ package: pkg, path, stage });
    });

  /**
   * The resumption's arm of an entry ({@link entering}, {@link showing}), over the call's `sittings`
   * and the entries it resumes them at (`resumes`, {@link lastEntries} or {@link namedEntries}): a
   * suspended sitting's moment, its next candidate session, its `k` the count of the sessions
   * before it, and the member its entry names presented in it where that member's part has not run
   * out ({@link presentableResumptions}). Its guard is {@link resumingSitting}'s: the sitting's
   * first candidate session held, no candidate session open, not ended. It carries no read-back:
   * the transition it is an arm of reads back once.
   *
   * @param u - The entry's update.
   * @returns The arm's inserts.
   */
  const resumption = (u: Parameters<Parameters<typeof overResumptions.changes>[0]>[0]) => [
    u.insert(f.TestMoment, (r, p) => {
      const resuming = resumingSitting.bind({ entries: p.resumes, sittings: p.sittings });
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ resumed: resuming }).resumed;

      return r.atom(pin.mapping, bindings).atom(resuming, { stage }).project({ child, stage });
    }),
    u.insert(f.TestVisit, (r, p) => {
      const resuming = resumingSitting.bind({ entries: p.resumes, sittings: p.sittings });
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const {
        stage,
        package: pkg,
        path,
        test,
        testPackage,
      } = r.vars({ resumedVisit: resuming }).resumedVisit;
      const { k: visited, at } = r.vars({ visited: f.TestVisit }).visited;

      return r
        .atom(pin.mapping, bindings)
        .atom(resuming, { package: pkg, path, stage, test, testPackage })
        .atom(f.TestVisit, { at, child, k: visited, stage })
        .project({ child, k: r.count(), stage });
    }),
    u.insert(f.TestPresented, (r, p) => {
      const presentable = presentableResumptions.bind({ entries: p.resumes, sittings: p.sittings });
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage, package: pkg, path } = r.vars({ resumedMember: presentable }).resumedMember;
      const { k: visited, at } = r.vars({ resumedVisit: f.TestVisit }).resumedVisit;

      return r
        .atom(pin.mapping, bindings)
        .atom(presentable, { package: pkg, path, stage })
        .atom(f.TestVisit, { at, child, k: visited, stage })
        .project({ child, k: r.count(), package: pkg, path, stage });
    }),
  ];

  /**
   * A sitting's entry, a start or a resumption, in one stratum and one statement per relation, its
   * arms disjoint by construction: their guards are one fact, the sitting's first candidate session
   * (`TestVisit` at `k` 0), negated in the start's arm ({@link startingSitting}) and held in the
   * resumption's ({@link resumingSitting}), so no sitting satisfies both, and each relation's
   * insert is one change of two branches (grizzle's `mergedChanges`) read back once.
   *
   * - The start: a sitting never entered, its moment, its first candidate session (`k` 0) and the
   *   member its sitting places first ({@link firstEntries}) presented in it. A timed part's
   *   applied limit is the application's, stated at the take (`PartBudget`).
   * - The resumption: a suspended sitting, its moment, its next candidate session, its `k` the count
   *   of the sessions before it (they run gapless from 0, each after the one before it was
   *   suspended), and the member where its candidate left it ({@link lastEntries}) presented in it.
   *   A resumption into a part whose time ran out ({@link timedOutParts}) opens the candidate
   *   session and presents nothing: the part ended by time, and the application ends it (`endPart`,
   *   whose end is the end by time) or moves the candidate out of it, so a sitting suspended past
   *   its run-out is never wedged. Each fold binds its source's whole key.
   *
   * It reads back the member presented (`entered`, with its item ref, so the application's first
   * show of it presents it no second time), the moment it added (`moved`) and each sitting's
   * standing (`standing`), each once; a sitting open or ended is neither arm's, and its call writes
   * nothing and answers `unchanged`. `enterTest` is it with its sign of presence
   * ({@link presenceAt}), one stratum after it.
   *
   * PENDING(EMPTY-ENUMS g.rangeOf/g.boundedRange, cut 2): its sign of presence puts a window by
   * {@link momentRange}'s cast, so it stays unserved until grizzle's range constructor replaces it.
   */
  const entering = g
    .transition(delivery.layer)
    .params({
      resumes: g.relationParam(entryHeading),
      sittings: g.relationParam(sittingHeading),
      starts: g.relationParam(entryHeading),
    })
    .changes((u) => [
      u.insert(f.TestMoment, (r, p) => {
        const starting = startingSitting.bind({ entries: p.starts, sittings: p.sittings });
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { stage } = r.vars({ started: starting }).started;

        return r.atom(pin.mapping, bindings).atom(starting, { stage }).project({ child, stage });
      }),
      u.insert(f.TestVisit, (r, p) => {
        const starting = startingSitting.bind({ entries: p.starts, sittings: p.sittings });
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { stage } = r.vars({ startedVisit: starting }).startedVisit;

        return r
          .atom(pin.mapping, bindings)
          .atom(starting, { stage })
          .project({ child, k: f.TestVisit.heading.k.of(0n), stage });
      }),
      u.insert(f.TestPresented, (r, p) => {
        const starting = startingSitting.bind({ entries: p.starts, sittings: p.sittings });
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { stage, package: pkg, path } = r.vars({ startedMember: starting }).startedMember;

        return r
          .atom(pin.mapping, bindings)
          .atom(starting, { package: pkg, path, stage })
          .project({ child, k: f.TestPresented.heading.k.of(0n), package: pkg, path, stage });
      }),
      ...resumption(u),
      u.readBack("entered", enteredBack),
      u.readBack("moved", movedBack),
      u.readBack("standing", standingBack),
    ])
    .bind({ resumes: lastEntries, starts: firstEntries });

  /**
   * The read-back `presented` of a presentation and a show, over the state after the call: each
   * member the call presented, by its sitting, its candidate session's `k` and its item document.
   *
   * @param q - The read-back's read.
   * @returns The read.
   */
  const presentedBack = (q: DeliveryRead) =>
    q.rule((r) => {
      const {
        child,
        stage,
        k,
        package: pkg,
        path,
      } = r.vars({
        presentedMember: g.added(f.TestPresented),
      }).presentedMember;

      return r
        .atom(g.added(f.TestPresented), { child, k, package: pkg, path, stage })
        .project({ k, package: pkg, path, stage });
    });

  /**
   * The candidate's move to the member `item` names, in its sitting's open candidate session, and
   * the end of every part the move leaves ({@link crossedParts}), at its instant: the graded
   * presentation's first stratum (`#ledger/grading/writes.schema.ts` presentGradedOf), never served
   * alone.
   */
  const presentItem = g
    .transition(delivery.layer)
    .over([memberTarget, crossedParts, endReaches], {})
    .changes((u, _p, [member, crossed, reaches]) => [
      u.insert(f.TestMoment, (r) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { stage } = r.vars({ moving: member }).moving;

        return r.atom(pin.mapping, bindings).atom(member, { stage }).project({ child, stage });
      }),
      u.insert(f.TestPresented, (r) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { stage, k, package: pkg, path } = r.vars({ moved: member }).moved;

        return r
          .atom(pin.mapping, bindings)
          .atom(member, { k, package: pkg, path, stage })
          .project({ child, k, package: pkg, path, stage });
      }),
      u.insert(f.PartEnd, (r) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { stage, k, part } = r.vars({ crossed }).crossed;
        const { reach, window } = r.vars({ crossedReach: reaches }).crossedReach;

        return r
          .atom(pin.mapping, bindings)
          .atom(crossed, { k, part, stage })
          .atom(reaches, { reach, stage, window })
          .project({ by: PartEndBy.value.candidate, child, k, part, reach, stage, window });
      }),
      u.readBack("presented", presentedBack),
      u.readBack("standing", standingBack),
    ]);

  /**
   * A page's show of the member `item` names, in one stratum and one statement per relation, its
   * arms disjoint by construction: their guards are one fact, the sitting's open candidate session
   * ({@link openVisit} over the call's `sittings`), negated in the resumption's arm
   * ({@link
   * resumingSitting}, through {@link closedSitting}) and held in the presentation's
   * ({@link
   * memberTarget}), so no sitting satisfies both, and each relation's insert is one change
   * of two branches (grizzle's `mergedChanges`) read back once.
   *
   * - The resumption: a suspended sitting's next candidate session presenting the member `item` names
   *   ({@link namedEntries}), as {@link entering}'s resumption arm writes it
   *   ({@link
   *   resumption}).
   * - The presentation: the candidate's move to that member in the sitting's open candidate session,
   *   and the end of every part the move leaves ({@link crossedParts}), at its instant.
   *
   * It reads back each member presented (`presented`), the moment it added (`moved`) and each
   * sitting's standing (`standing`), each once; a sitting never entered or ended is neither arm's,
   * and its call writes nothing and answers `unchanged`. `showTest` is it with its sign of presence
   * ({@link presenceAt}), one stratum after it: the graded show's
   * first strata (`#ledger/grading/writes.ts` showGradedOf), never served alone, since a part it
   * ends is closed and graded in that write ("Ended on a read").
   *
   * PENDING(EMPTY-ENUMS g.rangeOf/g.boundedRange, cut 2): its sign of presence puts a window by
   * {@link momentRange}'s cast, so it stays unserved until grizzle's range constructor replaces it.
   */
  const showing = g
    .transition(delivery.layer)
    .over([memberTarget, crossedParts, endReaches], { resumes: g.relationParam(entryHeading) })
    .changes((u, _p, [member, crossed, reaches]) => [
      ...resumption(u),
      u.insert(f.TestMoment, (r) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { stage } = r.vars({ moving: member }).moving;

        return r.atom(pin.mapping, bindings).atom(member, { stage }).project({ child, stage });
      }),
      u.insert(f.TestPresented, (r) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { stage, k, package: pkg, path } = r.vars({ moved: member }).moved;

        return r
          .atom(pin.mapping, bindings)
          .atom(member, { k, package: pkg, path, stage })
          .project({ child, k, package: pkg, path, stage });
      }),
      u.insert(f.PartEnd, (r) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { stage, k, part } = r.vars({ crossed }).crossed;
        const { reach, window } = r.vars({ crossedReach: reaches }).crossedReach;

        return r
          .atom(pin.mapping, bindings)
          .atom(crossed, { k, part, stage })
          .atom(reaches, { reach, stage, window })
          .project({ by: PartEndBy.value.candidate, child, k, part, reach, stage, window });
      }),
      u.readBack("moved", movedBack),
      u.readBack("presented", presentedBack),
      u.readBack("standing", standingBack),
    ])
    .bind({ resumes: namedEntries });

  /**
   * The open candidate session's suspension, AlphaTest's pause, or an application's close of a
   * session it found abandoned: charged up to the session's last sign of presence. A pause the
   * candidate makes sequences `beaconTest` before it, so its part's clock runs to the pause.
   */
  const suspendTest = g
    .transition(delivery.layer)
    .over([openVisit], {})
    .changes((u, _p, [open]) => [
      u.insert(f.TestMoment, (r) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { stage } = r.vars({ suspending: open }).suspending;

        return r.atom(pin.mapping, bindings).atom(open, { stage }).project({ child, stage });
      }),
      u.insert(f.TestSuspension, (r) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { stage, k } = r.vars({ suspended: open }).suspended;

        return r.atom(pin.mapping, bindings).atom(open, { k, stage }).project({ child, k, stage });
      }),
      u.readBack("suspended", (q) =>
        q.rule((r) => {
          const { child, stage, k } = r.vars({
            suspendedVisit: g.added(f.TestSuspension),
          }).suspendedVisit;

          return r.atom(g.added(f.TestSuspension), { child, k, stage }).project({ k, stage });
        }),
      ),
      u.readBack("standing", standingBack),
    ]);

  /**
   * The reading of a sign of presence at `now`, the database's clock at the call's transaction
   * (`g.transactionTimestamp`, read here, never a caller's parameter), in each of the call's
   * sittings' open candidate session, by its open part ({@link openPart}): `now`, or the later of
   * the open part's start and the session's where `now` is earlier (a call that began before an end
   * or a resumption committed before it), so no sign lies before the part or the session it is a
   * sign of. A reading is in microseconds; the database's clock lies below {@link clockTop} until
   * the year 10000, so the top reading the head falls back to past it is never taken.
   */
  const signReadings = g
    .query("signReadings", delivery.layer)
    .over([openPart, openVisit], {})
    .rule((r, _p, [open, visit]) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage, part, start } = r.vars({ signedPart: open }).signedPart;
      const { k } = r.vars({ signedVisit: visit }).signedVisit;
      const { at: began } = r.vars({ signedVisitStart: f.TestVisit }).signedVisitStart;
      const reading = g.greatest(g.epochMicros(g.transactionTimestamp), start, began);

      return r
        .atom(pin.mapping, bindings)
        .atom(open, { part, stage, start })
        .atom(visit, { k, stage })
        .atom(f.TestVisit, { at: began, child, k, stage })
        .project({
          k,
          part,
          reading: g.cond(
            g.between(reading, 0n, clockTop - 1n),
            g.cast(Reading, reading),
            Reading.of(clockTop - 1n),
          ),
          stage,
          start,
        });
    });

  /**
   * {@link signReadings} with no sitting whose latest window already reaches its reading, a call
   * that read the clock before a later one committed: a sign at or before the latest sign adds
   * nothing, so the windows are the signs' in the order they commit. One probe of the latest
   * window ({@link latestWindows}).
   */
  const staleReadings = g
    .query("staleReadings", delivery.layer)
    .over([signReadings, latestWindows], {})
    .rule((r, _p, [signed, latest]) => {
      const { stage, reading } = r.vars({ staleReading: signed }).staleReading;
      const { during } = r.vars({ reachedWindow: latest }).reachedWindow;

      return r
        .atom(signed, { reading, stage })
        .atom(latest, { during, stage })
        .select(g.gt(g.cast(g.int8, g.upper(during)), g.cast(g.int8, reading)))
        .project({ stage });
    });

  const presenceReadings = g
    .query("presenceReadings", delivery.layer)
    .over([signReadings, staleReadings], {})
    .rule((r, _p, [signed, stale]) => {
      const { stage, k, part, reading, start } = r.vars({ freshReading: signed }).freshReading;

      return r
        .atom(signed, { k, part, reading, stage, start })
        .select(r.antijoin(stale, { stage }))
        .project({ k, part, reading, stage, start });
    });

  /**
   * The window a sign of presence at its reading ({@link presenceReadings}) puts, by its ordinal
   * `n` and its ends, half-open in microseconds: the sitting's latest window grown to the reading,
   * `[first, reading + 1 µs)`, where its last sign is within the grace of the reading
   * (`presenceGraceMicros`) in the same candidate session; else a window of its own, `[reading,
   * reading + 1 µs)`, at the ordinal after the latest, or 0 for the sitting's first. Each rule one
   * probe of the latest window: a window never spans a suspension, since a session's duration
   * excludes "any time the session was in the suspended state" (QTI 3.0.1 §2.2.2.2), so a
   * resumption opens a window of its own however soon it follows the pause.
   */
  const signWindows = g
    .query("signWindows", delivery.layer)
    .over([presenceReadings, latestWindows], {})
    .rule((r, _p, [readings, latest]) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage, k, reading } = r.vars({ grownReading: readings }).grownReading;
      const { during, n, priorEnd, priorK } = r.vars({ grownWindow: latest }).grownWindow;
      const { at: began } = r.vars({ grownVisit: f.TestVisit }).grownVisit;

      return r
        .atom(pin.mapping, bindings)
        .atom(readings, { k, reading, stage })
        .atom(latest, { during, k, n, priorEnd, priorK, stage })
        .atom(f.TestVisit, { at: began, child, k, stage })
        .select(g.gt(g.add(g.upper(during), presenceGraceMicros), g.cast(g.int8, reading)))
        .project({
          began,
          end: g.cast(Moment, g.add(reading, 1n)),
          k,
          n,
          priorEnd,
          priorK,
          stage,
          start: g.lower(during),
        });
    })
    .rule((r, _p, [readings, latest]) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage, k, reading } = r.vars({ nextReading: readings }).nextReading;
      const { during, k: latestK, n } = r.vars({ nextAfter: latest }).nextAfter;
      const { at: began } = r.vars({ nextVisit: f.TestVisit }).nextVisit;

      return r
        .atom(pin.mapping, bindings)
        .atom(readings, { k, reading, stage })
        .atom(latest, { during, k: latestK, n, stage })
        .atom(f.TestVisit, { at: began, child, k, stage })
        .select(
          g.or(
            g.ne(latestK, k),
            g.le(g.add(g.upper(during), presenceGraceMicros), g.cast(g.int8, reading)),
          ),
        )
        .project({
          began,
          end: g.cast(Moment, g.add(reading, 1n)),
          k,
          n: g.cond(
            g.between(g.add(n, 1n), 0n, clockTop),
            g.cast(f.Presence.heading.n, g.add(n, 1n)),
            n,
          ),
          priorEnd: g.upper(during),
          priorK: latestK,
          stage,
          start: g.cast(Moment, reading),
        });
    })
    .rule((r, _p, [readings]) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage, k, reading } = r.vars({ firstReading: readings }).firstReading;
      const { at: began } = r.vars({ firstVisit: f.TestVisit }).firstVisit;

      return r
        .atom(pin.mapping, bindings)
        .atom(readings, { k, reading, stage })
        .atom(f.TestVisit, { at: began, child, k, stage })
        .select(r.antijoin(f.PresenceLatest, { child, stage }))
        .project({
          began,
          end: g.cast(Moment, g.add(reading, 1n)),
          k,
          n: f.Presence.heading.n.of(0n),
          priorEnd: g.cast(Moment, reading),
          priorK: k,
          stage,
          start: g.cast(Moment, reading),
        });
    });

  /**
   * The clock a sign of presence puts for each part it moves (`PartClock`), by the window it puts
   * ({@link signWindows}): the part's time on screen from its start, each stretch the cut of a
   * window to the part, `[from, last sign + 1 µs)`, naming the window by its ordinal, and its
   * banked time the credit of its earlier stretches, so each stretch is exactly its window's piece
   * of the part ("Clock on screen"). One rule a move, each probing a part's clock by its key:
   *
   * - **Open**: the open part with no clock yet, its first stretch from the later of the window's
   *   start and the part's.
   * - **Extend**: the window is the open part's current stretch's and reaches past it, so the stretch
   *   grows to the window's end, whether or not the part's time ran out: the run-out lies in the
   *   stretch and stands where it was.
   * - **Roll**: the window is a later one, the candidate away between them or a new candidate
   *   session, so the stretch is banked (`PartStretch`, {@link presenceStretches}) and the window's
   *   cut is the next one. A part whose time ran out rolls no more: its counted time is its limit.
   * - **Close**: an ended part whose stretch is in the window and has not reached its stop
   *   (`PartStop`) grows to the earlier of the window's end and one past its stop: the candidate
   *   was on screen to the end.
   * - **Closed**: an ended part with no clock whose span the window credits, a part that started and
   *   ended between two signs, gets the window's cut as its one stretch.
   */
  const presenceClocks = g
    .query("presenceClocks", delivery.layer)
    .over([signWindows, presenceReadings], {})
    .rule((r, _p, [windows, readings]) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage, n, start, end } = r.vars({ openedWindow: windows }).openedWindow;
      const { part, start: partStart } = r.vars({ openedPart: readings }).openedPart;

      const from = g.greatest(g.cast(g.int8, start), partStart);
      const lower = g.cond(g.between(from, 0n, clockTop), g.cast(Moment, from), start);

      return r
        .atom(pin.mapping, bindings)
        .atom(windows, { end, n, stage, start })
        .atom(readings, { part, stage, start: partStart })
        .select(
          g.and(
            r.antijoin(f.PartClock, { child, part, stage }),
            g.lt(g.cast(g.int8, lower), g.cast(g.int8, end)),
          ),
        )
        .project({
          banked: f.PartClock.heading.banked.of(g.Decimal.ofInteger(0n)),
          during: momentRange(lower, end),
          n: f.PartClock.heading.n.of(0n),
          part,
          stage,
          window: n,
        });
    })
    .rule((r, _p, [windows, readings]) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage, n: window, end } = r.vars({ extendedWindow: windows }).extendedWindow;
      const { part } = r.vars({ extendedPart: readings }).extendedPart;
      const { banked, during, n } = r.vars({ extendedClock: f.PartClock }).extendedClock;

      return r
        .atom(pin.mapping, bindings)
        .atom(windows, { end, n: window, stage })
        .atom(readings, { part, stage })
        .atom(f.PartClock, { banked, child, during, n, part, stage, window })
        .select(
          g.and(
            g.gt(g.cast(g.int8, end), g.cast(g.int8, g.upper(during))),
            g.lt(g.cast(g.int8, g.lower(during)), g.cast(g.int8, end)),
          ),
        )
        .project({
          banked,
          during: momentRange(g.lower(during), end),
          n,
          part,
          stage,
          window,
        });
    })
    .rule((r, _p, [windows, readings]) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage, n: window, start, end } = r.vars({ rolledWindow: windows }).rolledWindow;
      const { part } = r.vars({ rolledPart: readings }).rolledPart;
      const { banked, during, n, window: was } = r.vars({ rolledClock: f.PartClock }).rolledClock;

      return r
        .atom(pin.mapping, bindings)
        .atom(windows, { end, n: window, stage, start })
        .atom(readings, { part, stage })
        .atom(f.PartClock, { banked, child, during, n, part, stage, window: was })
        .select(
          g.and(
            g.ne(was, window),
            r.antijoin(f.PartRunOut, { child, part, stage }),
            g.lt(g.cast(g.int8, start), g.cast(g.int8, end)),
          ),
        )
        .project({
          banked: asMicros(
            g.add(banked, g.cast(g.numeric, g.sub(g.sub(g.upper(during), g.lower(during)), 1n))),
          ),
          during: momentRange(start, end),
          n: g.cond(
            g.between(g.add(n, 1n), 0n, clockTop),
            g.cast(f.PartClock.heading.n, g.add(n, 1n)),
            n,
          ),
          part,
          stage,
          window,
        });
    })
    .rule((r, _p, [windows]) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage, n: window, end } = r.vars({ closingWindow: windows }).closingWindow;
      const { part, banked, during, n } = r.vars({ closedClock: f.PartClock }).closedClock;
      const { at: stop } = r.vars({ closedPartStop: f.PartStop }).closedPartStop;
      const to = g.least(
        g.cast(g.int8, end),
        g.cond(g.between(g.add(stop, 1n), 0n, clockTop), g.cast(g.int8, g.add(stop, 1n)), stop),
      );
      const upper = g.cond(g.between(to, 0n, clockTop), g.cast(Moment, to), end);

      return r
        .atom(pin.mapping, bindings)
        .atom(windows, { end, n: window, stage })
        .atom(f.PartClock, { banked, child, during, n, part, stage, window })
        .atom(f.PartStop, { at: stop, child, part, stage })
        .select(
          g.and(
            g.lt(g.cast(g.int8, g.upper(during)), to),
            g.lt(g.cast(g.int8, g.lower(during)), g.cast(g.int8, upper)),
          ),
        )
        .project({
          banked,
          during: momentRange(g.lower(during), upper),
          n,
          part,
          stage,
          window,
        });
    })
    .rule((r, _p, [windows]) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage, n: window, start, end } = r.vars({ closedNewWindow: windows }).closedNewWindow;
      const { part, at: partStart } = r.vars({ closedNewStart: f.PartStart }).closedNewStart;
      const { at: stop } = r.vars({ closedNewStop: f.PartStop }).closedNewStop;
      const from = g.greatest(g.cast(g.int8, start), partStart);
      const to = g.least(
        g.cast(g.int8, end),
        g.cond(g.between(g.add(stop, 1n), 0n, clockTop), g.cast(g.int8, g.add(stop, 1n)), stop),
      );
      const lower = g.cond(g.between(from, 0n, clockTop), g.cast(Moment, from), start);
      const upper = g.cond(g.between(to, 0n, clockTop), g.cast(Moment, to), end);

      return r
        .atom(pin.mapping, bindings)
        .atom(windows, { end, n: window, stage, start })
        .atom(f.PartStart, { at: partStart, child, part, stage })
        .atom(f.PartStop, { at: stop, child, part, stage })
        .select(
          g.and(
            r.antijoin(f.PartClock, { child, part, stage }),
            g.lt(g.add(from, 1n), to),
            g.lt(g.cast(g.int8, lower), g.cast(g.int8, upper)),
          ),
        )
        .project({
          banked: f.PartClock.heading.banked.of(g.Decimal.ofInteger(0n)),
          during: momentRange(lower, upper),
          n: f.PartClock.heading.n.of(0n),
          part,
          stage,
          window,
        });
    });

  /**
   * The stretch a sign's roll banks ({@link presenceClocks}, Roll): the open part's current
   * stretch, with the time banked before it, at its place `n`, in its window.
   */
  const presenceStretches = g
    .query("presenceStretches", delivery.layer)
    .over([signWindows, presenceReadings], {})
    .rule((r, _p, [windows, readings]) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage, n: window } = r.vars({ bankedWindow: windows }).bankedWindow;
      const { part } = r.vars({ bankedPart: readings }).bankedPart;
      const { banked, during, n, window: was } = r.vars({ bankedClock: f.PartClock }).bankedClock;

      return r
        .atom(pin.mapping, bindings)
        .atom(windows, { n: window, stage })
        .atom(readings, { part, stage })
        .atom(f.PartClock, { banked, child, during, n, part, stage, window: was })
        .select(g.and(g.ne(was, window), r.antijoin(f.PartRunOut, { child, part, stage })))
        .project({ before: banked, during, n, part, stage, window: was });
    });

  /**
   * A sign of presence at `now`, the database's clock at the call's transaction, which the program
   * reads itself ({@link signReadings}), in each of the call's sittings' open candidate session:
   * the one rule every sign takes, a beacon's, a start's, a resumption's, a presentation's, a
   * save's and an answer's alike (QTI 3.0.1 §2.8.5: a part's time is "the durations of all the item
   * sessions plus any other time spent navigating that part of the test"). One put of the window it
   * grows or opens ({@link signWindows}, `Presence`) and of the sitting's latest window
   * (`PresenceLatest`), and of the clock of every part the window moves ({@link presenceClocks}),
   * each a few key probes whatever the sitting's history. A sign whose reading the sitting's latest
   * window already reaches, or of a sitting with no open candidate session, writes nothing. A
   * window is no moment of the sitting's clock, so it ends no presentation's span.
   */
  const overPresence = g
    .transition(delivery.layer)
    .over([signWindows, presenceClocks, presenceStretches], {});

  /**
   * The changes of a sign of presence ({@link presenceAt}), shared by the beacon ({@link
   * beaconTest}), which reads back what they put.
   *
   * PENDING(N-GRANTS-WRITES mapped pins, cut 1): each put (Presence, PresenceLatest,
   * PresenceSessionLast, PartClock) is a learner's put, its key pinned through the learner mapping
   * (learnerPinOf).
   *
   * @param u - The transition's update.
   * @returns The changes.
   */
  const presenceChanges: Parameters<typeof overPresence.changes>[0] = (
    u,
    _p,
    [windows, clocks, stretches],
  ) => [
    u.put(f.Presence, (r) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { began, stage, k, n, priorEnd, priorK, start, end } = r.vars({
        signWindow: windows,
      }).signWindow;

      return r
        .atom(pin.mapping, bindings)
        .atom(windows, { began, end, k, n, priorEnd, priorK, stage, start })
        .select(g.lt(g.cast(g.int8, start), g.cast(g.int8, end)))
        .project({
          began,
          child,
          during: momentRange(start, end),
          k,
          n,
          priorEnd,
          priorK,
          stage,
        });
    }),
    u.put(f.PresenceLatest, (r) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage, k, n } = r.vars({ signLatest: windows }).signLatest;

      return r
        .atom(pin.mapping, bindings)
        .atom(windows, { k, n, stage })
        .project({ child, k, n, stage });
    }),
    u.put(f.PresenceSessionLast, (r) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage, k, n } = r.vars({ signSessionLast: windows }).signSessionLast;

      return r
        .atom(pin.mapping, bindings)
        .atom(windows, { k, n, stage })
        .project({ child, k, n, stage });
    }),
    u.put(f.PartClock, (r) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { banked, during, n, part, stage, window } = r.vars({ signClock: clocks }).signClock;

      return r
        .atom(pin.mapping, bindings)
        .atom(clocks, { banked, during, n, part, stage, window })
        .project({ banked, child, during, n, part, stage, window });
    }),
    u.insert(f.PartStretch, (r) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { before, during, n, part, stage, window } = r.vars({
        signStretch: stretches,
      }).signStretch;

      return r
        .atom(pin.mapping, bindings)
        .atom(stretches, { before, during, n, part, stage, window })
        .project({ before, child, during, n, part, stage, window });
    }),
  ];

  /**
   * What a sign of presence's rules join besides its reading (`by`): a move's sign the moment its
   * stratum added (`g.added(TestMoment)`), an answer's or a save's the snapshot its stratum added
   * (`g.added(ResponseSnapshot)`). A beacon's sign has no gate ({@link presenceChanges}).
   *
   * @param by - What signs.
   * @returns The source a sign's rule joins by child and stage.
   */
  const signedBy = (by: "moved" | "snapshot") =>
    by === "moved" ? g.added(f.TestMoment) : g.added(f.ResponseSnapshot);

  /**
   * The changes of a sign of presence after a move, by what signs it (`by`): a move's, one stratum
   * after the move, over the sittings the move added a moment to (`moved`: `g.added(TestMoment)`,
   * an entry, a start, a presentation, a show); an answer's or a save's, over the sittings it added
   * a snapshot to (`snapshot`: `g.added(ResponseSnapshot)`). Each rule joins `g.added` ({@link
   * signedBy}) in the sign's own stratum, the rows the strata before it in this call wrote, so a
   * move, an answer or a save that lost its state to a concurrent write, writing nothing, signs
   * nothing: no clock is compared and no stored row is mistaken for the call's. `g.added` cannot be
   * read through a bound query (GZ0103, GZ0605: docs/grizzle-findings.md), so the gate stands in
   * every rule.
   *
   * PENDING(N-GRANTS-WRITES mapped pins, cut 1): each put (Presence, PresenceLatest,
   * PresenceSessionLast, PartClock) is a learner's put, its key pinned through the learner mapping
   * (learnerPinOf).
   *
   * @param by - What signs: `moved` or `snapshot`.
   * @returns The changes.
   */
  const presenceChangesOf =
    (by: "moved" | "snapshot"): Parameters<typeof overPresence.changes>[0] =>
    (u, _p, [windows, clocks, stretches]) => [
      u.put(f.Presence, (r) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { began, stage, k, n, priorEnd, priorK, start, end } = r.vars({
          signWindow: windows,
        }).signWindow;

        return r
          .atom(pin.mapping, bindings)
          .atom(signedBy(by), { child, stage })
          .atom(windows, { began, end, k, n, priorEnd, priorK, stage, start })
          .select(g.lt(g.cast(g.int8, start), g.cast(g.int8, end)))
          .project({
            began,
            child,
            during: momentRange(start, end),
            k,
            n,
            priorEnd,
            priorK,
            stage,
          });
      }),
      u.put(f.PresenceLatest, (r) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { stage, k, n } = r.vars({ signLatest: windows }).signLatest;

        return r
          .atom(pin.mapping, bindings)
          .atom(signedBy(by), { child, stage })
          .atom(windows, { k, n, stage })
          .project({ child, k, n, stage });
      }),
      u.put(f.PresenceSessionLast, (r) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { stage, k, n } = r.vars({ signSessionLast: windows }).signSessionLast;

        return r
          .atom(pin.mapping, bindings)
          .atom(signedBy(by), { child, stage })
          .atom(windows, { k, n, stage })
          .project({ child, k, n, stage });
      }),
      u.put(f.PartClock, (r) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { banked, during, n, part, stage, window } = r.vars({ signClock: clocks }).signClock;

        return r
          .atom(pin.mapping, bindings)
          .atom(signedBy(by), { child, stage })
          .atom(clocks, { banked, during, n, part, stage, window })
          .project({ banked, child, during, n, part, stage, window });
      }),
      u.insert(f.PartStretch, (r) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { before, during, n, part, stage, window } = r.vars({
          signStretch: stretches,
        }).signStretch;

        return r
          .atom(pin.mapping, bindings)
          .atom(signedBy(by), { child, stage })
          .atom(stretches, { before, during, n, part, stage, window })
          .project({ before, child, during, n, part, stage, window });
      }),
    ];

  /**
   * A beacon's sign of presence, over the call's open candidate session ({@link
   * presenceChangesOf}).
   */
  const presenceAt = overPresence.changes(presenceChanges);

  /**
   * A move's sign of presence, over the sittings the move's stratum added a moment to: an entry, a
   * start, a presentation and a show ({@link presenceChangesOf} `moved`).
   */
  const movedPresence = overPresence.changes(presenceChangesOf("moved"));

  /**
   * An answer's or a save's sign of presence, over the sittings its stratum added a snapshot to
   * ({@link presenceChangesOf} `snapshot`).
   */
  const snapshotPresence = overPresence.changes(presenceChangesOf("snapshot"));

  /**
   * The open candidate session's presence beacon at `now`, the database's clock as the program
   * reads it: the application's sign that its candidate is there, which a
   * session's time is charged up to (`#delivery.ts`'s presence signs, H10) and every application's
   * time credit is read from (`#delivery.ts` PresentTime), a sign of presence ({@link presenceAt})
   * with nothing else, read back (`presence`, the window it put).
   */
  const beaconTest = overPresence.changes((u, p, rows) => [
    ...presenceChanges(u, p, rows),
    u.readBack("presence", (q) =>
      q.rule((r) => {
        const { child, stage, during } = r.vars({ beaconed: g.added(f.Presence) }).beaconed;

        return r.atom(g.added(f.Presence), { child, during, stage }).project({
          end: g.upper(during),
          stage,
          start: g.lower(during),
        });
      }),
    ),
    u.readBack("standing", standingBack),
  ]);

  /**
   * The parts an end through the part `part` names (its `qti-test-part` identifier) ends, in each
   * of the call's sittings' open candidate session, by their places: every part of its test up to
   * and including that one that has not ended, so a forced end of a sitting, through its last
   * part, ends every remaining part in order at one instant ("Ends in turn").
   */
  const endingParts = g
    .query("endingParts", delivery.layer)
    .over([openVisit], { part: PartRef })
    .rule((r, p, [open]) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage, k } = r.vars({ endingVisit: open }).endingVisit;
      const { package: pkg, path: test } = r.vars({ endingTest: f.TestSession }).endingTest;
      const { start: through } = r.vars({ endingThrough: f.TestPart }).endingThrough;
      const { start: part } = r.vars({ endingPart: f.TestPart }).endingPart;

      return r
        .atom(pin.mapping, bindings)
        .atom(open, { k, stage })
        .atom(f.TestSession, { child, package: pkg, path: test, stage })
        .atom(f.TestPart, {
          package: pkg,
          part: p.part,
          path: test,
          start: through,
        })
        .atom(f.TestPart, { package: pkg, path: test, start: part })
        .select(g.and(g.le(part, through), r.antijoin(f.PartEnd, { child, part, stage })))
        .project({ k, part, stage });
    });

  /**
   * The end of the sitting's parts through the part `part` names, in its open candidate session
   * ({@link endingParts}): the candidate's submission of a part, or the delivery's close of the
   * sitting through its last part, a forced end (§4.6: an attempt ends "in direct response to a
   * user action or in response to some expected event, such as the end of a test"). The end of the
   * test's last part is the sitting's (`SittingEnd`). What each end submits, its grade and the
   * sitting's settling are the graded end's (`#ledger/grading/writes.schema.ts` endPartGradedOf); a
   * sitting with no part left to end writes nothing and answers `unchanged`.
   */
  const endPart = g
    .transition(delivery.layer)
    .over([endingParts, endReaches], { by: f.PartEnd.heading.by })
    .changes((u, _p, [ending, reaches]) => [
      u.insert(f.TestMoment, (r) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { stage } = r.vars({ ending }).ending;

        return r.atom(pin.mapping, bindings).atom(ending, { stage }).project({ child, stage });
      }),
      u.insert(f.PartEnd, (r, p) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { stage, k, part } = r.vars({ ended: ending }).ended;
        const { reach, window } = r.vars({ endedReach: reaches }).endedReach;

        return r
          .atom(pin.mapping, bindings)
          .atom(ending, { k, part, stage })
          .atom(reaches, { reach, stage, window })
          .project({ by: p.by, child, k, part, reach, stage, window });
      }),
      u.readBack("ended", (q) =>
        q.rule((r) => {
          const { child, stage, k, part } = r.vars({ endedPart: g.added(f.PartEnd) }).endedPart;

          return r.atom(g.added(f.PartEnd), { child, k, part, stage }).project({ k, part, stage });
        }),
      ),
      u.readBack("standing", standingBack),
    ]);

  /**
   * A response snapshot's values: each cardinality's rows from its parameter list (`singles`,
   * `multiples`, `ordereds`, `fields`, each a cell with its variable and where it stands), of the
   * response's item session (`responseTarget`), at its stamped instant: a save's; an answer's are
   * the same rows.
   *
   * PENDING(grizzle ICE 2, fixed by f3f5e46e in grizzle's cohort 2, not at 210968a6): a value's
   * `at` is its snapshot's instant, which no caller states and these inserts do not project; their
   * form is a stratum after the snapshot, each row at the exact key of `g.added(ResponseSnapshot)`
   * joined with its value list (lane-la-stamp-responses), which 210968a6's planner refuses (GZ0920,
   * docs/grizzle-findings.md). Not a stamp: the evaluator's later call writes an attempt's outcome
   * values into these relations at the attempt's stored instant.
   */
  const snapshotValues = g
    .transition(delivery.layer)
    .over([responseTarget], {
      fields: g.relationParam({
        field: f.SnapshotRecord.heading.field,
        value: f.SnapshotRecord.heading.value,
        variable: f.SnapshotRecord.heading.variable,
      }),
      multiples: g.relationParam({
        count: f.SnapshotMultiple.heading.count,
        value: f.SnapshotMultiple.heading.value,
        variable: f.SnapshotMultiple.heading.variable,
      }),
      ordereds: g.relationParam({
        place: f.SnapshotOrdered.heading.place,
        value: f.SnapshotOrdered.heading.value,
        variable: f.SnapshotOrdered.heading.variable,
      }),
      singles: g.relationParam({
        value: f.SnapshotSingle.heading.value,
        variable: f.SnapshotSingle.heading.variable,
      }),
    })
    .changes((u, _p, [response]) => [
      u.insert(f.SnapshotSingle, (r, p) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { package: pkg, path, stage } = r.vars({ valued: response }).valued;
        const given = p.singles;
        const { value, variable } = r.vars({ given: given }).given;

        return r
          .atom(pin.mapping, bindings)
          .atom(response, { package: pkg, path, stage })
          .atom(given, { value, variable })
          .project({ child, package: pkg, path, stage, value, variable });
      }),
      u.insert(f.SnapshotMultiple, (r, p) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { package: pkg, path, stage } = r.vars({ valued: response }).valued;
        const given = p.multiples;
        const { count, value, variable } = r.vars({ given: given }).given;

        return r
          .atom(pin.mapping, bindings)
          .atom(response, { package: pkg, path, stage })
          .atom(given, { count, value, variable })
          .project({ child, count, package: pkg, path, stage, value, variable });
      }),
      u.insert(f.SnapshotOrdered, (r, p) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { package: pkg, path, stage } = r.vars({ valued: response }).valued;
        const given = p.ordereds;
        const { place, value, variable } = r.vars({ given: given }).given;

        return r
          .atom(pin.mapping, bindings)
          .atom(response, { package: pkg, path, stage })
          .atom(given, { place, value, variable })
          .project({ child, package: pkg, path, place, stage, value, variable });
      }),
      u.insert(f.SnapshotRecord, (r, p) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { package: pkg, path, stage } = r.vars({ valued: response }).valued;
        const given = p.fields;
        const { field, value, variable } = r.vars({ given: given }).given;

        return r
          .atom(pin.mapping, bindings)
          .atom(response, { package: pkg, path, stage })
          .atom(given, { field, value, variable })
          .project({ child, field, package: pkg, path, stage, value, variable });
      }),
    ]);

  /**
   * A transition's start over a response's item session ({@link responseTarget}), read over its
   * parameters, the call's `sittings` and its `item`, and the browser's reading `given`.
   */
  const overResponse = g
    .transition(delivery.layer)
    .over([responseTarget], { given: BrowserReading });

  /**
   * The read-back `snapshot` of a save, over the state after the call: the response snapshot the
   * call wrote, by its item session and its instant. An answer's reads back its own attempt alone
   * ({@link attemptAndMove}), since the ends its write makes add attempts of the members they close
   * beside it.
   *
   * @param q - The read-back's read.
   * @returns The read.
   */
  const snapshotBack = (q: DeliveryRead) =>
    q.rule((r) => {
      const {
        child,
        package: pkg,
        path,
        stage,
        at,
      } = r.vars({ written: g.added(f.ResponseSnapshot) }).written;

      return r
        .atom(g.added(f.ResponseSnapshot), { at, child, package: pkg, path, stage })
        .project({ at, package: pkg, path, stage });
    });

  /**
   * The browser's reading of a response, beside its snapshot, of the response's item session
   * ({@link responseTarget}).
   */
  const givenOf: Parameters<typeof overResponse.changes>[0] = (u, _p, [response]) => [
    u.insert(f.SnapshotGiven, (r, p) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { package: pkg, path, stage } = r.vars({ given: response }).given;

      return r
        .atom(pin.mapping, bindings)
        .atom(response, { package: pkg, path, stage })
        .project({ child, given: p.given, package: pkg, path, stage });
    }),
  ];

  /**
   * A save's response rows, every one reading the response's item session (`responseTarget`): its
   * snapshot, of kind `save`, and the browser's reading `given` beside it.
   */
  const saveSnapshot = g
    .transition(delivery.layer)
    .over([responseTarget], {
      given: BrowserReading,
      savedFirst: g.relationParam({ first: g.bool }),
      savedOn: g.relationParam({ prior: g.int8 }),
    })
    .changes((u, p, [response]) => [
      u.insert(f.ResponseSnapshot, (r) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { package: pkg, path, stage } = r.vars({ snapshot: response }).snapshot;

        return r
          .atom(pin.mapping, bindings)
          .atom(response, { package: pkg, path, stage })
          .project({ child, kind: SnapshotKind.value.save, package: pkg, path, stage });
      }),
      ...givenOf(u, p, [response]),
      u.insert(f.SavedOn, (r, q) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { package: pkg, path, stage } = r.vars({ admittedSave: response }).admittedSave;
        const { prior: read } = r.vars({ admittedPrior: q.savedOn }).admittedPrior;
        const { at: prior } = r.vars({ admittedAttempt: f.ResponseSnapshot }).admittedAttempt;

        return r
          .atom(pin.mapping, bindings)
          .atom(response, { package: pkg, path, stage })
          .atom(q.savedOn, { prior: read })
          .atom(f.ResponseSnapshot, {
            at: prior,
            child,
            kind: "attempt",
            package: pkg,
            path,
            stage,
          })
          .select(g.eq(prior, read))
          .project({ child, package: pkg, path, prior, stage });
      }),
      u.insert(f.SavedFirst, (r, q) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { package: pkg, path, stage } = r.vars({ admittedFirst: response }).admittedFirst;

        return r
          .atom(pin.mapping, bindings)
          .atom(response, { package: pkg, path, stage })
          .atom(q.savedFirst, { first: true })
          .project({ child, package: pkg, path, stage });
      }),
      u.readBack("snapshot", snapshotBack),
      u.readBack("standing", standingBack),
    ]);

  /**
   * A response given and not submitted: a `save` snapshot with its values, which the delivery
   * level's laws hold inside a candidate session, in time, and to a member the candidate was shown
   * ("Shown before saved", `#ledger/test-laws.schema.ts`), so a save of a member never presented is
   * refused, naming it, never stored for the end to drop. QTI's suspended values: "An item
   * session that enters the suspended state may have values for the response variables that have
   * yet to be submitted for response processing" (§2.2.4). The latest save of an item session is
   * its responses now: what a reopened item restores and what the end of a simultaneous part
   * submits. A save with no value is an answer the candidate cleared.
   */
  const saveTestItem = g.parallel(saveSnapshot, snapshotValues);

  /**
   * The parts an answer's move ends: those the move to the member `next` names crosses
   * ({@link
   * crossedParts}), where the answered member `item` names takes another attempt
   * ({@link
   * responseTarget}) and is of an individual part, each with the reach its end stores
   * ({@link
   * endReaches}). The answer's `PartEnd` is exactly these, and its close's ends are exactly
   * these (`#ledger/grading/writes.schema.ts` closeFormsOf, answered), one read in the answer's one
   * stratum, so an answer whose attempt a closed item session refused ends no part and reads no
   * end, never an end's read with no end ("Read of an end",
   * `EndRead_child_stage_part_in_sittings`).
   */
  const answerCrossings = g
    .query("answerCrossings", delivery.layer)
    .over([responseTarget, endReaches], {
      next: g.relationParam({ item: ItemRef }),
      sittings: g.relationParam(sittingHeading),
    })
    .rule((r, p, [response, reaches]) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { package: pkg, path } = r.vars({ movedAcross: response }).movedAcross;
      const { item: nextItem } = r.vars({ nextAcross: p.next }).nextAcross;
      const crossed = crossedParts.bind({ item: nextItem, sittings: p.sittings });
      const { stage, k, part } = r.vars({ crossedOn: crossed }).crossedOn;
      const { package: testPackage, path: test } = r.vars({
        answeredTest: f.TestSession,
      }).answeredTest;
      const { part: answeredPart } = r.vars({ answeredMember: f.TestMember }).answeredMember;
      const { reach, window } = r.vars({ answeredReach: reaches }).answeredReach;

      return r
        .atom(pin.mapping, bindings)
        .atom(response, { package: pkg, path })
        .atom(p.next, { item: nextItem })
        .atom(crossed, { k, part, stage })
        .atom(reaches, { reach, stage, window })
        .atom(f.TestSession, { child, package: testPackage, path: test, stage })
        .atom(f.TestMember, {
          document: path,
          itemPackage: pkg,
          package: testPackage,
          part: answeredPart,
          path: test,
        })
        .atom(f.TestPart, {
          package: testPackage,
          path: test,
          start: answeredPart,
          submission: SubmissionMode.value.individual,
        })
        .project({ k, part, reach, stage, window });
    });

  /**
   * The ends an answer's close closes: its crossings' parts ({@link answerCrossings}).
   */
  const answerEnds = g
    .query("answerEnds", delivery.layer)
    .over([answerCrossings], {})
    .rule((r, _p, [crossings]) => {
      const { stage, part } = r.vars({ answerEnd: crossings }).answerEnd;

      return r.atom(crossings, { part, stage }).project({ part, stage });
    });

  /**
   * The attempt an answer and a skip in an individual part record, which the delivery level's laws
   * hold inside a candidate session and in time; and, where the candidate moves on, the member
   * `next` names presented, at most one row. Its admission (QTI 3.0.1 §7.19.7) is the TypeScript
   * grade's (`@qti-pie/processing` gradeAnswer), which writes nothing of an answer it refuses. A
   * move into a later part ends every part it leaves ({@link answerCrossings}), at the move's
   * instant, where the member answered takes another attempt and is of an individual part: in a
   * simultaneous part "the candidate's responses are all submitted together at the end of the
   * testPart" (Table 5.159.5, im:26511), so an answer there is no submission and its move ends no
   * part; its attempt, with no end of its part, is refused ("Submitted together"), and the
   * candidate leaves a simultaneous part by a presentation, or by its end. Every row it writes is
   * gated on the answered member's item session taking another attempt ({@link responseTarget}), so
   * an answer a concurrent attempt closed it to writes none, and reads back no `snapshot`: its
   * read-back is the answered member's attempt alone, which proves it.
   */
  const attemptAndMove = g
    .transition(delivery.layer)
    .over([responseTarget, answerCrossings], {
      given: BrowserReading,
      next: g.relationParam({ item: ItemRef }),
    })
    .changes((u, p, [response, crossings]) => [
      u.insert(f.ResponseSnapshot, (r) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { package: pkg, path, stage } = r.vars({ snapshot: response }).snapshot;

        return r
          .atom(pin.mapping, bindings)
          .atom(response, { package: pkg, path, stage })
          .project({ child, kind: SnapshotKind.value.attempt, package: pkg, path, stage });
      }),
      ...givenOf(u, p, [response]),
      u.insert(f.TestMoment, (r, q) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const next = q.next;
        const { item: nextItem } = r.vars({ nextItem: next }).nextItem;
        const member = memberTarget.bind({
          item: nextItem,
          sittings: q.sittings,
        });
        const { stage } = r.vars({ nextMember: member }).nextMember;

        return r
          .atom(pin.mapping, bindings)
          .atom(response, {})
          .atom(next, { item: nextItem })
          .atom(member, { stage })
          .project({ child, stage });
      }),
      u.insert(f.TestPresented, (r, q) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const next = q.next;
        const { item: nextItem } = r.vars({ nextPresented: next }).nextPresented;
        const member = memberTarget.bind({
          item: nextItem,
          sittings: q.sittings,
        });
        const { stage, k, package: pkg, path } = r.vars({ presentedNext: member }).presentedNext;

        return r
          .atom(pin.mapping, bindings)
          .atom(response, {})
          .atom(next, { item: nextItem })
          .atom(member, { k, package: pkg, path, stage })
          .project({ child, k, package: pkg, path, stage });
      }),
      u.insert(f.PartEnd, (r) => {
        const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
        const { stage, k, part, reach, window } = r.vars({ crossedOn: crossings }).crossedOn;

        return r
          .atom(pin.mapping, bindings)
          .atom(crossings, { k, part, reach, stage, window })
          .project({ by: PartEndBy.value.candidate, child, k, part, reach, stage, window });
      }),
      u.readBack("snapshot", (q) =>
        q.over([sittingMember]).rule((r, _q, [member]) => {
          const { package: pkg, path, stage } = r.vars({ answeredMember: member }).answeredMember;
          const { at, child } = r.vars({ answered: g.added(f.ResponseSnapshot) }).answered;

          return r
            .atom(member, { package: pkg, path, stage })
            .atom(g.added(f.ResponseSnapshot), {
              at,
              child,
              kind: "attempt",
              package: pkg,
              path,
              stage,
            })
            .project({ at, package: pkg, path, stage });
        }),
      ),
      u.readBack("standing", standingBack),
    ]);

  const built = {
    answerAttempt: attemptAndMove,
    answerEnds,
    beaconTest,
    crossedParts,
    endPart,
    endReaches,
    enterTest: g.sequential(entering, movedPresence),
    firstEntries,
    lastEntries,
    memberTarget,
    namedEntries,
    openVisit,
    presenceAt,
    presenceClocks,
    presentItem: g.sequential(presentItem, movedPresence),
    saveTestItem: g.sequential(saveTestItem, snapshotPresence),
    showTest: g.sequential(showing, movedPresence),
    signWindows,
    snapshotPresence,
    snapshotValues,
    startTest: g.sequential(startTest, movedPresence),
    suspendTest,
    take,
  };

  return declaring(built, [
    openVisit,
    sittingMember,
    memberTarget,
    crossedParts,
    openPart,
    latestWindows,
    endReaches,
    responseTarget,
    standing,
    closedSitting,
    pastAdaptive,
    takenRanked,
    takenRanks,
    takenPredecessors,
    takenCounts,
    takenPlaces,
    lastPresented,
    firstEntries,
    lastEntries,
    namedEntries,
    startingSitting,
    resumingSitting,
    timedOutParts,
    presentableResumptions,
    signReadings,
    staleReadings,
    presenceReadings,
    signWindows,
    presenceClocks,
    presenceStretches,
    endingParts,
    answerCrossings,
    answerEnds,
  ]);
});
