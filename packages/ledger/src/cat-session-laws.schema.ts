/**
 * A sitting's CAT 1.0 candidate sessions' laws over their sitting, its test and its pool
 * (docs/cat/laws.md, "Candidate sessions"), in the delivery level: rules over queries of the
 * ledger's stored relations (`#ledger/cat-sessions.schema.ts`, `#ledger/sittings.schema.ts`) and
 * pantry's adaptive section views (`AdaptiveSection`, `AdaptivePoolItem`), each a law a session's
 * own rows cannot state, since it joins the session to its sitting's test:
 *
 * - **Session in an adaptive section of its test**: every session, requested or `unavailable`, is of
 *   an adaptive section of its sitting's test (reading `cat-session-scope`).
 * - **Session on a usable registration** and **Session answers its request**: a request names a
 *   registration of its section that answered (`CatSection`), and its session carries that
 *   registration's engine; that the registration was usable at the step's read is its program's.
 * - **Staged from the pool**: every item a stage lists is a pool item of its section, by its
 *   identifier (reading `cat-item-identifiers`).
 * - **Stage of an answer** and **End by engine at an answer**: a closing submission's answer, and the
 *   answer its engine ended the session at, stage nothing.
 * - **Session ended once**: one `unavailable` has no request, and no submission is numbered past its
 *   session's end.
 * - **Nothing after a session's end** and **No stage after part end**: no pool item of an ended
 *   session's section is presented after its end, and no answer at or after its part's end stages.
 * - **Withdrawn at an administration's end**: a session ends `withdrawn` only where an administration
 *   ended its part (`PartEnd.by` `event`), at or after that end, and such a part's sessions have no
 *   closing submission (reading `cat-part-end`).
 * - **Test ends with its last section**: the session of a test's last adaptive section, one no member
 *   and no part follows, ends only with its part, the test's last: where it ends on its own
 *   (`engine`, `unavailable`, `section`, `lost`, `abandoned`) nothing is left to present, and its
 *   write ends the part by `event` (`#ledger/grading/writes.schema.ts` finishEndOf), so no sitting
 *   is left live with nothing servable.
 * - **Reported attempt processed**: a reported attempt closed at or before its submission's claim, of
 *   a pool item of the session's section (its being a `ProcessedAttempt` is the ledger's).
 * - **Outcome of a pool item** and **Values of an outcome**: an outcome of an item is of a pool item
 *   of the section, and a non-record outcome's every value has its base type.
 * - **Feeds its scope**: the merge (`#ledger/cat-merge.ts`) fed or ignored every outcome, never both;
 *   what it fed is its own, which the merge oracle tests (`#ledger/cat-merge.test.ts`).
 * - **One owner a test outcome**: one engine feeds a variable of the test, the engine of the sessions
 *   whose answers fed it (reading `cat-outcome-merge`).
 * - **One latest engine value**: each variable fed, of the test or of an item, has its latest feed,
 *   itself a feed of it, and no feed of it came after that one (reading
 *   `cat-engine-value-in-force`).
 * - **Final after the engines**: a sitting is final only once every session it requested ended
 *   (reading `cat-processing-order`).
 * - **Status of its kind**: an incident of an answer whose status is outside the IM's vocabularies
 *   records no status (its other halves are `#ledger/cat-sessions.schema.ts`'s row laws).
 *
 * Every relation here is derived and stores nothing; a law named "empty" holds its relation empty
 * by a row check no row meets.
 *
 * @module
 */
import { PartEndBy } from "#ledger/sittings.schema.ts";
import * as g from "@bjornpagen/grizzle/schema";
import type { SessionsLevel } from "#ledger/item-sessions.schema.ts";
import { named } from "#ledger/laws.schema.ts";
import type { Declaration } from "@qti-pie/qti/level.schema.ts";
import type { AnyLearnerBinding } from "#ledger/ledger.schema.ts";

/**
 * The candidate session laws of the delivery level.
 *
 * @param ledger - The Sessions level, the stored relations and pantry's views beneath it.
 * @returns The derived relations, their laws, and every query built here (`declarations`).
 */
export const catSessionLawsOf = <
  const Root extends string,
  const Learner extends AnyLearnerBinding,
>(
  ledger: SessionsLevel<Root, Learner>,
) => {
  const {
    AdaptivePoolItem,
    AdaptiveSection,
    CatItemOutcomeLatest,
    CatOutcome,
    CatOutcomeBaseType,
    CatOutcomeFeeds,
    CatOutcomeIgnored,
    CatOutcomeItem,
    CatOutcomeValue,
    CatSection,
    CatSession,
    CatSessionEnd,
    CatSessionIncidentInvalid,
    CatSessionIncidentStatus,
    CatSessionRequest,
    CatStage,
    CatStageItem,
    CatSubmission,
    CatSubmissionAttempt,
    CatSubmissionClosing,
    CatTestOutcomeLatest,
    PartEnd,
    SittingFinal,
    TestMember,
    TestPart,
    TestPresented,
    TestSession,
    ProcessedAttempt,
  } = ledger.relations;

  /**
   * The rules of CatSessionSection, one per arm of its union.
   */
  const CatSessionSectionRules = g
    .query("CatSessionSectionRules", ledger.layer)
    .rule((r) => {
      const { child, section, stage } = r.vars({ requested: CatSessionRequest }).requested;
      const { package: pkg, path } = r.vars({ requestedSitting: TestSession }).requestedSitting;

      return r
        .atom(CatSessionRequest, { child, section, stage })
        .atom(TestSession, { child, package: pkg, path, stage })
        .project({ package: pkg, path, section });
    })
    .rule((r) => {
      const { child, section, stage } = r.vars({ ended: CatSessionEnd }).ended;
      const { package: pkg, path } = r.vars({ endedSitting: TestSession }).endedSitting;

      return r
        .atom(CatSessionEnd, { child, section, stage })
        .atom(TestSession, { child, package: pkg, path, stage })
        .project({ package: pkg, path, section });
    });

  /**
   * Each candidate session of each sitting with its sitting's test: a request's, or an end's that
   * no request precedes (`unavailable`).
   */
  const CatSessionSection = g.derivedRelation("CatSessionSection", (r) => {
    const source = CatSessionSectionRules.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, { package: row.package, path: row.path, section: row.section })
      .project({ package: row.package, path: row.path, section: row.section });
  });

  /**
   * Each session request's registration, by its section and its number `n`.
   */
  const CatSessionRegistration = g.derivedRelation("CatSessionRegistration", (r) => {
    const { child, n, section, stage } = r.vars({
      registeredRequest: CatSessionRequest,
    }).registeredRequest;
    const { package: pkg, path } = r.vars({ registeredSitting: TestSession }).registeredSitting;

    return r
      .atom(CatSessionRequest, { child, n, section, stage })
      .atom(TestSession, { child, package: pkg, path, stage })
      .project({ n, package: pkg, path, section });
  });

  /**
   * Each session's registration with the engine its session names.
   */
  const CatSessionEngine = g.derivedRelation("CatSessionEngine", (r) => {
    const { child, engine, section, stage } = r.vars({ engineSession: CatSession }).engineSession;
    const { n } = r.vars({ engineRequest: CatSessionRequest }).engineRequest;
    const { package: pkg, path } = r.vars({ engineSitting: TestSession }).engineSitting;

    return r
      .atom(CatSession, { child, engine, section, stage })
      .atom(CatSessionRequest, { child, n, section, stage })
      .atom(TestSession, { child, package: pkg, path, stage })
      .project({ engine, n, package: pkg, path, section });
  });

  /**
   * Each item a stage lists, by its section in its sitting's test and its identifier.
   */
  const CatStagedItem = g.derivedRelation("CatStagedItem", (r) => {
    const { child, item, section, stage } = r.vars({ stagedItem: CatStageItem }).stagedItem;
    const { package: pkg, path } = r.vars({ stagedSitting: TestSession }).stagedSitting;

    return r
      .atom(CatStageItem, { child, item, section, stage })
      .atom(TestSession, { child, package: pkg, path, stage })
      .project({ item, package: pkg, path, section });
  });

  /**
   * Each stage of a closing submission's answer: none may be.
   */
  const ClosingStage = g.derivedRelation("ClosingStage", (r) => {
    const { child, s, section, stage } = r.vars({ closing: CatSubmissionClosing }).closing;

    return r
      .atom(CatSubmissionClosing, { child, s, section, stage })
      .atom(CatStage, { child, s, section, stage })
      .project({ child, s, section, stage });
  });

  /**
   * Each stage of the answer its engine ended its session at: none may be.
   */
  const EngineEndStage = g.derivedRelation("EngineEndStage", (r) => {
    const { child, s, section, stage } = r.vars({ engineEnd: CatSessionEnd }).engineEnd;

    return r
      .atom(CatSessionEnd, { by: "engine", child, s, section, stage })
      .atom(CatStage, { child, s, section, stage })
      .project({ child, s, section, stage });
  });

  /**
   * Each session ended `unavailable` that has a request: none may be.
   */
  const UnavailableRequest = g.derivedRelation("UnavailableRequest", (r) => {
    const { child, s, section, stage } = r.vars({ unavailable: CatSessionEnd }).unavailable;

    return r
      .atom(CatSessionEnd, { by: "unavailable", child, s, section, stage })
      .atom(CatSessionRequest, { child, section, stage })
      .project({ child, s, section, stage });
  });

  /**
   * Each submission of an ended session, `s` its number and `ended` the number of submissions its
   * end counts.
   */
  const SubmissionPastEnd = g.derivedRelation("SubmissionPastEnd", (r) => {
    const { child, s, section, stage } = r.vars({ endedSubmission: CatSubmission }).endedSubmission;
    const { s: ended } = r.vars({ submissionsEnd: CatSessionEnd }).submissionsEnd;

    return r
      .atom(CatSubmission, { child, s, section, stage })
      .atom(CatSessionEnd, { child, s: ended, section, stage })
      .project({ child, ended, s, section, stage });
  });

  /**
   * Each presentation of a pool item of an ended session's section, `at` its instant and `ended`
   * the session's end's.
   */
  const PresentedAfterEnd = g.derivedRelation("PresentedAfterEnd", (r) => {
    const {
      at,
      child,
      package: pkg,
      path,
      stage,
    } = r.vars({ poolPresented: TestPresented }).poolPresented;
    const { package: testPackage, path: test } = r.vars({
      poolPresentedSitting: TestSession,
    }).poolPresentedSitting;
    const { section } = r.vars({ presentedPoolItem: AdaptivePoolItem }).presentedPoolItem;
    const { at: ended } = r.vars({ presentedEnd: CatSessionEnd }).presentedEnd;

    return r
      .atom(TestPresented, { at, child, package: pkg, path, stage })
      .atom(TestSession, { child, package: testPackage, path: test, stage })
      .atom(AdaptivePoolItem, {
        document: path,
        itemPackage: pkg,
        package: testPackage,
        path: test,
        section,
      })
      .atom(CatSessionEnd, { at: ended, child, section, stage })
      .project({ at, child, ended, section, stage });
  });

  /**
   * Each session an administration's end withdrew, with its section's part: `at` its end's
   * instant.
   */
  const WithdrawnPart = g.derivedRelation("WithdrawnPart", (r) => {
    const { at, child, section, stage } = r.vars({ withdrawnEnd: CatSessionEnd }).withdrawnEnd;
    const { package: pkg, path } = r.vars({ withdrawnSitting: TestSession }).withdrawnSitting;
    const { part } = r.vars({ withdrawnSection: AdaptiveSection }).withdrawnSection;

    return r
      .atom(CatSessionEnd, {
        at,
        by: "withdrawn",
        child,
        section,
        stage,
      })
      .atom(TestSession, { child, package: pkg, path, stage })
      .atom(AdaptiveSection, { package: pkg, part, path, section })
      .project({ at, child, part, section, stage });
  });

  /**
   * Each adaptive section of a test something follows: a member after it outside it, a static
   * member or another section's pool item, or a part after it.
   */
  const followedSections = g
    .query("followedSections", ledger.layer)
    .rule((r) => {
      const {
        package: pkg,
        path,
        section,
      } = r.vars({ memberFollowed: AdaptiveSection }).memberFollowed;
      const { section: holder, start } = r.vars({ followingMember: TestMember }).followingMember;

      return r
        .atom(AdaptiveSection, { package: pkg, path, section })
        .atom(TestMember, { package: pkg, path, section: holder, start })
        .select(g.and(g.lt(section, start), g.ne(holder, section)))
        .project({ package: pkg, path, section });
    })
    .rule((r) => {
      const {
        package: pkg,
        path,
        section,
      } = r.vars({ partFollowed: AdaptiveSection }).partFollowed;
      const { start } = r.vars({ followingPart: TestPart }).followingPart;

      return r
        .atom(AdaptiveSection, { package: pkg, path, section })
        .atom(TestPart, { package: pkg, path, start })
        .select(g.lt(section, start))
        .project({ package: pkg, path, section });
    });

  /**
   * Each end of the session of its test's last adaptive section, one nothing follows, with the
   * section's part, the test's last: once that session ends nothing is left to present.
   */
  const LastSectionEnd = g.derivedRelation("LastSectionEnd", (r) => {
    const { child, section, stage } = r.vars({ lastSectionEnd: CatSessionEnd }).lastSectionEnd;
    const { package: pkg, path } = r.vars({ lastSectionSitting: TestSession }).lastSectionSitting;
    const { part } = r.vars({ lastSection: AdaptiveSection }).lastSection;

    return r
      .atom(CatSessionEnd, { child, section, stage })
      .atom(TestSession, { child, package: pkg, path, stage })
      .atom(AdaptiveSection, { package: pkg, part, path, section })
      .select(r.antijoin(followedSections.bind({}), { package: pkg, path, section }))
      .project({ child, part, stage });
  });

  /**
   * Each withdrawn session beside its part's end: `at` the session's end's instant, `ended` the
   * part's.
   */
  const WithdrawnAtPartEnd = g.derivedRelation("WithdrawnAtPartEnd", (r) => {
    const { at, child, section, stage } = r.vars({ withdrawnAt: CatSessionEnd }).withdrawnAt;
    const { package: pkg, path } = r.vars({ withdrawnAtSitting: TestSession }).withdrawnAtSitting;
    const { part } = r.vars({ withdrawnAtSection: AdaptiveSection }).withdrawnAtSection;
    const { at: ended } = r.vars({ withdrawingEnd: PartEnd }).withdrawingEnd;

    return r
      .atom(CatSessionEnd, {
        at,
        by: "withdrawn",
        child,
        section,
        stage,
      })
      .atom(TestSession, { child, package: pkg, path, stage })
      .atom(AdaptiveSection, { package: pkg, part, path, section })
      .atom(PartEnd, { at: ended, child, part, stage })
      .project({ at, child, ended, section, stage });
  });

  /**
   * Each closing submission of a session whose part an administration's end ended.
   */
  const ClosingAtEventEnd = g.derivedRelation("ClosingAtEventEnd", (r) => {
    const { child, s, section, stage } = r.vars({
      eventClosing: CatSubmissionClosing,
    }).eventClosing;
    const { package: pkg, path } = r.vars({ eventClosingSitting: TestSession }).eventClosingSitting;
    const { part } = r.vars({ eventClosingSection: AdaptiveSection }).eventClosingSection;

    return r
      .atom(CatSubmissionClosing, { child, s, section, stage })
      .atom(TestSession, { child, package: pkg, path, stage })
      .atom(AdaptiveSection, { package: pkg, part, path, section })
      .atom(PartEnd, { by: "event", child, part, stage })
      .project({ child, s, section, stage });
  });

  /**
   * Each stage after the first whose part has ended: `at` its submission's claim, the instant of
   * its answer, and `ended` its part's end's.
   */
  const StageAtPartEnd = g.derivedRelation("StageAtPartEnd", (r) => {
    const { child, s, section, stage } = r.vars({ partStage: CatStage }).partStage;
    const { at } = r.vars({ partStageClaim: CatSubmission }).partStageClaim;
    const { package: pkg, path } = r.vars({ partStageSitting: TestSession }).partStageSitting;
    const { part } = r.vars({ partStageSection: AdaptiveSection }).partStageSection;
    const { at: ended } = r.vars({ partStageEnd: PartEnd }).partStageEnd;

    return r
      .atom(CatStage, { child, s, section, stage })
      .atom(CatSubmission, { at, child, s, section, stage })
      .atom(TestSession, { child, package: pkg, path, stage })
      .atom(AdaptiveSection, { package: pkg, part, path, section })
      .atom(PartEnd, { at: ended, child, part, stage })
      .project({ at, child, ended, s, section, stage });
  });

  /**
   * Each reported attempt beside its submission's claim: `at` the attempt's instant, `claimed`
   * the claim's.
   */
  const ReportedClaim = g.derivedRelation("ReportedClaim", (r) => {
    const {
      at,
      child,
      package: pkg,
      path,
      s,
      section,
      stage,
    } = r.vars({ reported: CatSubmissionAttempt }).reported;
    const { at: claimed } = r.vars({ reportingClaim: CatSubmission }).reportingClaim;

    return r
      .atom(CatSubmissionAttempt, { at, child, package: pkg, path, s, section, stage })
      .atom(CatSubmission, { at: claimed, child, s, section, stage })
      .project({ at, child, claimed, package: pkg, path, stage });
  });

  /**
   * Each reported attempt's item by its session's section in its sitting's test.
   */
  const ReportedPoolItem = g.derivedRelation("ReportedPoolItem", (r) => {
    const {
      child,
      package: pkg,
      path,
      section,
      stage,
    } = r.vars({ reportedItem: CatSubmissionAttempt }).reportedItem;
    const { package: testPackage, path: test } = r.vars({
      reportedSitting: TestSession,
    }).reportedSitting;

    return r
      .atom(CatSubmissionAttempt, { child, package: pkg, path, section, stage })
      .atom(TestSession, { child, package: testPackage, path: test, stage })
      .project({ package: pkg, path, section, test, testPackage });
  });

  /**
   * Each item an outcome was reported of, by its session's section in its sitting's test.
   */
  const CatOutcomeScope = g.derivedRelation("CatOutcomeScope", (r) => {
    const {
      child,
      package: pkg,
      path,
      section,
      stage,
    } = r.vars({ itemOutcome: CatOutcomeItem }).itemOutcome;
    const { package: testPackage, path: test } = r.vars({
      itemOutcomeSitting: TestSession,
    }).itemOutcomeSitting;

    return r
      .atom(CatOutcomeItem, { child, package: pkg, path, section, stage })
      .atom(TestSession, { child, package: testPackage, path: test, stage })
      .project({ package: pkg, path, section, test, testPackage });
  });

  /**
   * Each value of an outcome that is no record, with its tag: what its outcome's base type holds.
   */
  const CatValueTag = g.derivedRelation("CatValueTag", (r) => {
    const { baseType, child, o, s, section, stage } = r.vars({
      taggedValue: CatOutcomeValue,
    }).taggedValue;

    return r
      .atom(CatOutcomeValue, { baseType, child, o, s, section, stage })
      .atom(CatOutcome, { child, o, s, section, stage })
      .select(r.antijoin(CatOutcome, { cardinality: "record", child, o, s, section, stage }))
      .project({ baseType, child, o, s, section, stage });
  });

  /**
   * Each final sitting with a candidate session it requested that has not ended: none may be.
   */
  const UnendedFinal = g.derivedRelation("UnendedFinal", (r) => {
    const { child, stage } = r.vars({ finalSitting: SittingFinal }).finalSitting;
    const { n, section } = r.vars({ unendedRequest: CatSessionRequest }).unendedRequest;

    return r
      .atom(SittingFinal, { child, stage })
      .atom(CatSessionRequest, { child, n, section, stage })
      .select(r.antijoin(CatSessionEnd, { child, section, stage }))
      .project({ child, n, section, stage });
  });

  /**
   * Each session incident of an answer whose status is outside the IM's vocabularies
   * (`statusTerm`) that records a status: none may, such a status having none to record.
   */
  const SessionStatusTermWithStatus = g.derivedRelation("SessionStatusTermWithStatus", (r) => {
    const { child, i, section, stage } = r.vars({
      statusTermIncident: CatSessionIncidentInvalid,
    }).statusTermIncident;

    return r
      .atom(CatSessionIncidentInvalid, {
        child,
        i,
        rule: "statusTerm",
        section,
        stage,
      })
      .atom(CatSessionIncidentStatus, { child, i, section, stage })
      .project({ child, i, section, stage });
  });

  /**
   * Each outcome the merge both fed and ignored: none may be.
   */
  const FedAndIgnored = g.derivedRelation("FedAndIgnored", (r) => {
    const { child, o, s, section, stage } = r.vars({ ignoredFeed: CatOutcomeFeeds }).ignoredFeed;

    return r
      .atom(CatOutcomeFeeds, { child, o, s, section, stage })
      .atom(CatOutcomeIgnored, { child, o, s, section, stage })
      .project({ child, o, s, section, stage });
  });

  /**
   * Each outcome the merge neither fed nor ignored: none may be.
   */
  const UnmergedOutcome = g.derivedRelation("UnmergedOutcome", (r) => {
    const { child, o, s, section, stage } = r.vars({ unmerged: CatOutcome }).unmerged;

    return r
      .atom(CatOutcome, { child, o, s, section, stage })
      .select(
        g.and(
          r.antijoin(CatOutcomeFeeds, { child, o, s, section, stage }),
          r.antijoin(CatOutcomeIgnored, { child, o, s, section, stage }),
        ),
      )
      .project({ child, o, s, section, stage });
  });

  /**
   * Each feed of an outcome of the test, one of no item (`CatOutcomeItem`).
   */
  const CatTestFeed = g.derivedRelation("CatTestFeed", (r) => {
    const { child, o, s, section, stage, target } = r.vars({ testFeed: CatOutcomeFeeds }).testFeed;

    return r
      .atom(CatOutcomeFeeds, { child, o, s, section, stage, target })
      .select(r.antijoin(CatOutcomeItem, { child, o, s, section, stage }))
      .project({ child, o, s, section, stage, target });
  });

  /**
   * Each feed of an outcome of an item, by the item's package and document.
   */
  const CatItemFeed = g.derivedRelation("CatItemFeed", (r) => {
    const { child, o, s, section, stage, target } = r.vars({ itemFeed: CatOutcomeFeeds }).itemFeed;
    const { package: pkg, path } = r.vars({ fedItem: CatOutcomeItem }).fedItem;

    return r
      .atom(CatOutcomeFeeds, { child, o, s, section, stage, target })
      .atom(CatOutcomeItem, { child, o, package: pkg, path, s, section, stage })
      .project({ child, o, package: pkg, path, s, section, stage, target });
  });

  /**
   * Each variable of the test an engine's report fed, with the engine of the session whose answer
   * reported it: one engine a variable, its owner (reading `cat-outcome-merge`).
   */
  const CatTestOutcomeOwner = g.derivedRelation("CatTestOutcomeOwner", (r) => {
    const { child, o, s, section, stage, target } = r.vars({
      ownedFeed: CatOutcomeFeeds,
    }).ownedFeed;
    const { engine } = r.vars({ owningSession: CatSession }).owningSession;

    return r
      .atom(CatOutcomeFeeds, { child, o, s, section, stage, target })
      .atom(CatSession, { child, engine, section, stage })
      .select(r.antijoin(CatOutcomeItem, { child, o, s, section, stage }))
      .project({ child, engine, stage, target });
  });

  /**
   * The rules of FeedBesideLatest, one per arm of its union.
   */
  const FeedBesideLatestRules = g
    .query("FeedBesideLatestRules", ledger.layer)
    .rule((r) => {
      const { child, o, s, section, stage, target } = r.vars({ testFed: CatOutcomeFeeds }).testFed;
      const {
        o: latestO,
        s: latestS,
        section: latestSection,
      } = r.vars({ testLatest: CatTestOutcomeLatest }).testLatest;

      return r
        .atom(CatOutcomeFeeds, { child, o, s, section, stage, target })
        .atom(CatTestOutcomeLatest, {
          child,
          o: latestO,
          s: latestS,
          section: latestSection,
          stage,
          target,
        })
        .select(r.antijoin(CatOutcomeItem, { child, o, s, section, stage }))
        .project({ child, latestO, latestS, latestSection, o, s, section, stage, target });
    })
    .rule((r) => {
      const { child, o, s, section, stage, target } = r.vars({ itemFed: CatOutcomeFeeds }).itemFed;
      const { package: pkg, path } = r.vars({ itemFedItem: CatOutcomeItem }).itemFedItem;
      const {
        o: latestO,
        s: latestS,
        section: latestSection,
      } = r.vars({ itemLatest: CatItemOutcomeLatest }).itemLatest;

      return r
        .atom(CatOutcomeFeeds, { child, o, s, section, stage, target })
        .atom(CatOutcomeItem, { child, o, package: pkg, path, s, section, stage })
        .atom(CatItemOutcomeLatest, {
          child,
          o: latestO,
          package: pkg,
          path,
          s: latestS,
          section: latestSection,
          stage,
          target,
        })
        .project({ child, latestO, latestS, latestSection, o, s, section, stage, target });
    });

  /**
   * Each feed of a variable beside the variable's latest feed, of the test or of the feed's item:
   * `section`, `s` and `o` the feed's, `latestSection`, `latestS` and `latestO` the latest's.
   */
  const FeedBesideLatest = g.derivedRelation("FeedBesideLatest", (r) => {
    const source = FeedBesideLatestRules.bind({});
    const { row } = r.vars({ row: source });
    return r
      .atom(source, {
        child: row.child,
        latestO: row.latestO,
        latestS: row.latestS,
        latestSection: row.latestSection,
        o: row.o,
        s: row.s,
        section: row.section,
        stage: row.stage,
        target: row.target,
      })
      .project({
        child: row.child,
        latestO: row.latestO,
        latestS: row.latestS,
        latestSection: row.latestSection,
        o: row.o,
        s: row.s,
        section: row.section,
        stage: row.stage,
        target: row.target,
      });
  });

  const relations = [
    CatSessionSection,
    CatSessionRegistration,
    CatSessionEngine,
    CatStagedItem,
    ClosingStage,
    EngineEndStage,
    UnavailableRequest,
    SubmissionPastEnd,
    PresentedAfterEnd,
    WithdrawnPart,
    LastSectionEnd,
    WithdrawnAtPartEnd,
    ClosingAtEventEnd,
    StageAtPartEnd,
    ReportedClaim,
    ReportedPoolItem,
    CatOutcomeScope,
    CatValueTag,
    UnendedFinal,
    SessionStatusTermWithStatus,
    FedAndIgnored,
    UnmergedOutcome,
    CatTestFeed,
    CatItemFeed,
    CatTestOutcomeOwner,
    FeedBesideLatest,
  ] as const;

  /**
   * The CAT session level's laws, each by its catalog name. "Reported at its processing": a
   * reported item's attempt is a processed attempt of its session, at that attempt's own instant,
   * so no writer can store a CatSubmissionAttempt at any other `at`.
   */
  const laws = [
    named(
      "Session in an adaptive section of its test",
      g.inclusion(
        "CatSessionSection_package_path_section_in_AdaptiveSection",
        g.hidden,
        g.on(CatSessionSection, (x) => [x.package, x.path, x.section]),
        g.on(AdaptiveSection, (x) => [x.package, x.path, x.section]),
      ),
    ),
    named(
      "Session on a usable registration",
      g.inclusion(
        "CatSessionRegistration_package_path_section_n_in_CatSection",
        g.hidden,
        g.on(CatSessionRegistration, (x) => [x.package, x.path, x.section, x.n]),
        g.on(CatSection, (x) => [x.testPackage, x.path, x.section, x.n]),
      ),
    ),
    named(
      "Session answers its request",
      g.inclusion(
        "CatSessionEngine_package_path_section_n_engine_in_CatSection",
        g.hidden,
        g.on(CatSessionEngine, (x) => [x.package, x.path, x.section, x.n, x.engine]),
        g.on(CatSection, (x) => [x.testPackage, x.path, x.section, x.n, x.engine]),
      ),
    ),
    named(
      "Staged from the pool",
      g.inclusion(
        "CatStagedItem_package_path_section_item_in_AdaptivePoolItem",
        g.hidden,
        g.on(CatStagedItem, (x) => [x.package, x.path, x.section, x.item]),
        g.on(AdaptivePoolItem, (x) => [x.package, x.path, x.section, x.item]),
      ),
    ),
    named(
      "Stage of an answer",
      g.tupleConstraint("No_stage_of_a_closing_answer", g.hidden, ClosingStage, (c) =>
        g.lt(c.s, c.s),
      ),
    ),
    named(
      "End by engine at an answer",
      g.tupleConstraint("No_stage_at_the_engines_end", g.hidden, EngineEndStage, (c) =>
        g.lt(c.s, c.s),
      ),
    ),
    named(
      "Session ended once",
      g.tupleConstraint("Unavailable_never_requested", g.hidden, UnavailableRequest, (c) =>
        g.lt(c.s, c.s),
      ),
    ),
    named(
      "Session ended once",
      g.tupleConstraint("No_submission_past_the_end", g.hidden, SubmissionPastEnd, (c) =>
        g.le(c.s, c.ended),
      ),
    ),
    named(
      "Nothing after a session's end",
      g.tupleConstraint("No_pool_item_after_the_end", g.hidden, PresentedAfterEnd, (c) =>
        g.le(c.at, c.ended),
      ),
    ),
    named(
      "No stage after part end",
      g.tupleConstraint("No_stage_after_part_end", g.hidden, StageAtPartEnd, (c) =>
        g.lt(c.at, c.ended),
      ),
    ),
    named(
      "Withdrawn at an administration's end",
      g.inclusion(
        "WithdrawnPart_child_stage_part_in_PartEnd_where",
        g.hidden,
        g.on(WithdrawnPart, (x) => [x.child, x.stage, x.part]),
        g.on(
          g.select(PartEnd, (p) => g.eq(p.by, PartEndBy.value.event)),
          (x) => [x.child, x.stage, x.part],
        ),
      ),
    ),
    named(
      "Withdrawn at an administration's end",
      g.tupleConstraint("Withdrawn_at_or_after_its_part_end", g.hidden, WithdrawnAtPartEnd, (c) =>
        g.le(c.ended, c.at),
      ),
    ),
    named(
      "Withdrawn at an administration's end",
      g.tupleConstraint("No_closing_at_an_administration_end", g.hidden, ClosingAtEventEnd, (c) =>
        g.lt(c.s, c.s),
      ),
    ),
    named(
      "Test ends with its last section",
      g.inclusion(
        "LastSectionEnd_child_stage_part_in_PartEnd_child_stage_part",
        g.hidden,
        g.on(LastSectionEnd, (x) => [x.child, x.stage, x.part]),
        g.on(PartEnd, (x) => [x.child, x.stage, x.part]),
      ),
    ),
    named(
      "Reported attempt processed",
      g.tupleConstraint("Reported_before_its_claim", g.hidden, ReportedClaim, (c) =>
        g.le(c.at, c.claimed),
      ),
    ),
    named(
      "Reported attempt processed",
      g.inclusion(
        "ReportedPoolItem_in_AdaptivePoolItem",
        g.hidden,
        g.on(ReportedPoolItem, (x) => [x.testPackage, x.test, x.section, x.package, x.path]),
        g.on(AdaptivePoolItem, (x) => [x.package, x.path, x.section, x.itemPackage, x.document]),
      ),
    ),
    named(
      "Outcome of a pool item",
      g.inclusion(
        "CatOutcomeScope_in_AdaptivePoolItem",
        g.hidden,
        g.on(CatOutcomeScope, (x) => [x.testPackage, x.test, x.section, x.package, x.path]),
        g.on(AdaptivePoolItem, (x) => [x.package, x.path, x.section, x.itemPackage, x.document]),
      ),
    ),
    named(
      "Values of an outcome",
      g.inclusion(
        "CatValueTag_in_CatOutcomeBaseType",
        g.hidden,
        g.on(CatValueTag, (x) => [x.child, x.stage, x.section, x.s, x.o, x.baseType]),
        g.on(CatOutcomeBaseType, (x) => [x.child, x.stage, x.section, x.s, x.o, x.baseType]),
      ),
    ),
    named(
      "Final after the engines",
      g.tupleConstraint("Final_after_the_engines", g.hidden, UnendedFinal, (c) => g.lt(c.n, c.n)),
    ),
    named(
      "Status of its kind",
      g.tupleConstraint(
        "Session_status_term_without_status",
        g.hidden,
        SessionStatusTermWithStatus,
        (c) => g.lt(c.i, c.i),
      ),
    ),
    named(
      "Feeds its scope",
      g.tupleConstraint("Fed_or_ignored_not_both", g.hidden, FedAndIgnored, (c) => g.lt(c.o, c.o)),
    ),
    named(
      "Feeds its scope",
      g.tupleConstraint("Every_outcome_merged", g.hidden, UnmergedOutcome, (c) => g.lt(c.o, c.o)),
    ),
    named(
      "One owner a test outcome",
      g.key(
        "CatTestOutcomeOwner_key",
        g.hidden,
        g.on(CatTestOutcomeOwner, (x) => [x.child, x.stage, x.target]),
      ),
    ),
    named(
      "One latest engine value",
      g.inclusion(
        "CatTestFeed_child_stage_target_in_CatTestOutcomeLatest",
        g.hidden,
        g.on(CatTestFeed, (x) => [x.child, x.stage, x.target]),
        g.on(CatTestOutcomeLatest, (x) => [x.child, x.stage, x.target]),
      ),
    ),
    named(
      "One latest engine value",
      g.inclusion(
        "CatItemFeed_in_CatItemOutcomeLatest",
        g.hidden,
        g.on(CatItemFeed, (x) => [x.child, x.stage, x.package, x.path, x.target]),
        g.on(CatItemOutcomeLatest, (x) => [x.child, x.stage, x.package, x.path, x.target]),
      ),
    ),
    named(
      "One latest engine value",
      g.inclusion(
        "CatTestOutcomeLatest_in_CatTestFeed",
        g.hidden,
        g.on(CatTestOutcomeLatest, (x) => [x.child, x.stage, x.section, x.s, x.o, x.target]),
        g.on(CatTestFeed, (x) => [x.child, x.stage, x.section, x.s, x.o, x.target]),
      ),
    ),
    named(
      "One latest engine value",
      g.inclusion(
        "CatItemOutcomeLatest_in_CatItemFeed",
        g.hidden,
        g.on(CatItemOutcomeLatest, (x) => [
          x.child,
          x.stage,
          x.section,
          x.s,
          x.o,
          x.package,
          x.path,
          x.target,
        ]),
        g.on(CatItemFeed, (x) => [
          x.child,
          x.stage,
          x.section,
          x.s,
          x.o,
          x.package,
          x.path,
          x.target,
        ]),
      ),
    ),
    named(
      "One latest engine value",
      g.tupleConstraint("No_feed_past_its_latest", g.hidden, FeedBesideLatest, (c) =>
        g.or(
          g.lt(c.section, c.latestSection),
          g.and(g.eq(c.section, c.latestSection), g.lt(c.s, c.latestS)),
          g.and(g.eq(c.section, c.latestSection), g.eq(c.s, c.latestS), g.le(c.o, c.latestO)),
        ),
      ),
    ),
    named(
      "Reported at its processing",
      g.inclusion(
        "CatSubmissionAttempt_in_ProcessedAttempt",
        g.hidden,
        g.on(CatSubmissionAttempt, (x) => [x.child, x.stage, x.package, x.path, x.at]),
        g.on(ProcessedAttempt, (x) => [x.child, x.stage, x.package, x.path, x.at]),
      ),
    ),
  ] as const;

  /**
   * Every query built here, for the level to carry up to the module that exports it (descOf reaches
   * none other).
   */
  const declarations: ReadonlyArray<Declaration> = [
    CatSessionSectionRules,
    followedSections,
    FeedBesideLatestRules,
  ];

  return { declarations, laws, relations } as const;
};
