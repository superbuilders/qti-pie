/**
 * A sitting's CAT 1.0 candidate sessions' laws over their sitting, its test and its pool
 * (docs/cat/laws.md, "Candidate sessions"), in the delivery level: rules over queries of the
 * ledger's stored relations (`#ledger/cat-sessions.ts`, `#ledger/sittings.ts`) and pantry's
 * adaptive section views (`AdaptiveSection`, `AdaptivePoolItem`), each a law a session's own rows
 * cannot state, since it joins the session to its sitting's test:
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
 *   write ends the part by `event` (`#ledger/grading/writes.ts` finishEndOf), so no sitting is left
 *   live with nothing servable.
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
 *   records no status (its other halves are `#ledger/cat-sessions.ts`'s row laws).
 *
 * Every relation here is derived and stores nothing; a law named "empty" holds its relation empty
 * by a row check no row meets.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { CatInvalidRule, CatSessionEndBy } from "#ledger/cat/rosters.ts";
import type { LedgerLevel } from "#ledger/delivery.ts";
import { named } from "#ledger/laws.ts";

/**
 * The candidate session laws of the delivery level.
 *
 * @param ledger - The Sessions level, the stored relations and pantry's views beneath it.
 * @returns The derived relations and their laws.
 */
export const catSessionLawsOf = (ledger: LedgerLevel) => {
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
    PartEndBy,
    SittingFinal,
    TestMember,
    TestPart,
    TestPresented,
    TestSession,
  } = ledger.relations;

  /**
   * Each candidate session of each sitting with its sitting's test: a request's, or an end's that
   * no request precedes (`unavailable`).
   */
  const CatSessionSection = g.derived(
    "CatSessionSection",
    g
      .query(ledger)
      .rule((r) => {
        const { child, section, stage } = g.v(CatSessionRequest, "requested");
        const { package: pkg, path } = g.v(TestSession, "requestedSitting");

        return r
          .match(CatSessionRequest, { child, section, stage })
          .match(TestSession, { child, package: pkg, path, stage })
          .find({ package: pkg, path, section });
      })
      .rule((r) => {
        const { child, section, stage } = g.v(CatSessionEnd, "ended");
        const { package: pkg, path } = g.v(TestSession, "endedSitting");

        return r
          .match(CatSessionEnd, { child, section, stage })
          .match(TestSession, { child, package: pkg, path, stage })
          .find({ package: pkg, path, section });
      }),
  );

  /**
   * Each session request's registration, by its section and its number `n`.
   */
  const CatSessionRegistration = g.derived(
    "CatSessionRegistration",
    g.query(ledger).rule((r) => {
      const { child, n, section, stage } = g.v(CatSessionRequest, "registeredRequest");
      const { package: pkg, path } = g.v(TestSession, "registeredSitting");

      return r
        .match(CatSessionRequest, { child, n, section, stage })
        .match(TestSession, { child, package: pkg, path, stage })
        .find({ n, package: pkg, path, section });
    }),
  );

  /**
   * Each session's registration with the engine its session names.
   */
  const CatSessionEngine = g.derived(
    "CatSessionEngine",
    g.query(ledger).rule((r) => {
      const { child, engine, section, stage } = g.v(CatSession, "engineSession");
      const { n } = g.v(CatSessionRequest, "engineRequest");
      const { package: pkg, path } = g.v(TestSession, "engineSitting");

      return r
        .match(CatSession, { child, engine, section, stage })
        .match(CatSessionRequest, { child, n, section, stage })
        .match(TestSession, { child, package: pkg, path, stage })
        .find({ engine, n, package: pkg, path, section });
    }),
  );

  /**
   * Each item a stage lists, by its section in its sitting's test and its identifier.
   */
  const CatStagedItem = g.derived(
    "CatStagedItem",
    g.query(ledger).rule((r) => {
      const { child, item, section, stage } = g.v(CatStageItem, "stagedItem");
      const { package: pkg, path } = g.v(TestSession, "stagedSitting");

      return r
        .match(CatStageItem, { child, item, section, stage })
        .match(TestSession, { child, package: pkg, path, stage })
        .find({ item, package: pkg, path, section });
    }),
  );

  /**
   * Each stage of a closing submission's answer: none may be.
   */
  const ClosingStage = g.derived(
    "ClosingStage",
    g.query(ledger).rule((r) => {
      const { child, s, section, stage } = g.v(CatSubmissionClosing, "closing");

      return r
        .match(CatSubmissionClosing, { child, s, section, stage })
        .match(CatStage, { child, s, section, stage })
        .find({ child, s, section, stage });
    }),
  );

  /**
   * Each stage of the answer its engine ended its session at: none may be.
   */
  const EngineEndStage = g.derived(
    "EngineEndStage",
    g.query(ledger).rule((r) => {
      const { child, s, section, stage } = g.v(CatSessionEnd, "engineEnd");

      return r
        .match(CatSessionEnd, { by: "engine", child, s, section, stage })
        .match(CatStage, { child, s, section, stage })
        .find({ child, s, section, stage });
    }),
  );

  /**
   * Each session ended `unavailable` that has a request: none may be.
   */
  const UnavailableRequest = g.derived(
    "UnavailableRequest",
    g.query(ledger).rule((r) => {
      const { child, s, section, stage } = g.v(CatSessionEnd, "unavailable");

      return r
        .match(CatSessionEnd, { by: "unavailable", child, s, section, stage })
        .match(CatSessionRequest, { child, section, stage })
        .find({ child, s, section, stage });
    }),
  );

  /**
   * Each submission of an ended session, `s` its number and `ended` the number of submissions its
   * end counts.
   */
  const SubmissionPastEnd = g.derived(
    "SubmissionPastEnd",
    g.query(ledger).rule((r) => {
      const { child, s, section, stage } = g.v(CatSubmission, "endedSubmission");
      const { s: ended } = g.v(CatSessionEnd, "submissionsEnd");

      return r
        .match(CatSubmission, { child, s, section, stage })
        .match(CatSessionEnd, { child, s: ended, section, stage })
        .find({ child, ended, s, section, stage });
    }),
  );

  /**
   * Each presentation of a pool item of an ended session's section, `at` its instant and `ended`
   * the session's end's.
   */
  const PresentedAfterEnd = g.derived(
    "PresentedAfterEnd",
    g.query(ledger).rule((r) => {
      const { at, child, package: pkg, path, stage } = g.v(TestPresented, "poolPresented");
      const { package: testPackage, path: test } = g.v(TestSession, "poolPresentedSitting");
      const { section } = g.v(AdaptivePoolItem, "presentedPoolItem");
      const { at: ended } = g.v(CatSessionEnd, "presentedEnd");

      return r
        .match(TestPresented, { at, child, package: pkg, path, stage })
        .match(TestSession, { child, package: testPackage, path: test, stage })
        .match(AdaptivePoolItem, {
          document: path,
          itemPackage: pkg,
          package: testPackage,
          path: test,
          section,
        })
        .match(CatSessionEnd, { at: ended, child, section, stage })
        .find({ at, child, ended, section, stage });
    }),
  );

  /**
   * Each session an administration's end withdrew, with its section's part: `at` its end's
   * instant.
   */
  const WithdrawnPart = g.derived(
    "WithdrawnPart",
    g.query(ledger).rule((r) => {
      const { at, child, section, stage } = g.v(CatSessionEnd, "withdrawnEnd");
      const { package: pkg, path } = g.v(TestSession, "withdrawnSitting");
      const { part } = g.v(AdaptiveSection, "withdrawnSection");

      return r
        .match(CatSessionEnd, {
          at,
          by: CatSessionEndBy.handle("withdrawn"),
          child,
          section,
          stage,
        })
        .match(TestSession, { child, package: pkg, path, stage })
        .match(AdaptiveSection, { package: pkg, part, path, section })
        .find({ at, child, part, section, stage });
    }),
  );

  /**
   * Each adaptive section of a test something follows: a member after it outside it, a static
   * member or another section's pool item, or a part after it.
   */
  const followedSections = g
    .query(ledger)
    .rule((r) => {
      const { package: pkg, path, section } = g.v(AdaptiveSection, "memberFollowed");
      const { section: holder, start } = g.v(TestMember, "followingMember");

      return r
        .match(AdaptiveSection, { package: pkg, path, section })
        .match(TestMember, { package: pkg, path, section: holder, start })
        .where(g.Logic.lt(section, start), g.Logic.ne(holder, section))
        .find({ package: pkg, path, section });
    })
    .rule((r) => {
      const { package: pkg, path, section } = g.v(AdaptiveSection, "partFollowed");
      const { start } = g.v(TestPart, "followingPart");

      return r
        .match(AdaptiveSection, { package: pkg, path, section })
        .match(TestPart, { package: pkg, path, start })
        .where(g.Logic.lt(section, start))
        .find({ package: pkg, path, section });
    });

  /**
   * Each end of the session of its test's last adaptive section, one nothing follows, with the
   * section's part, the test's last: once that session ends nothing is left to present.
   */
  const LastSectionEnd = g.derived(
    "LastSectionEnd",
    g.query(ledger).rule((r) => {
      const { child, section, stage } = g.v(CatSessionEnd, "lastSectionEnd");
      const { package: pkg, path } = g.v(TestSession, "lastSectionSitting");
      const { part } = g.v(AdaptiveSection, "lastSection");

      return r
        .match(CatSessionEnd, { child, section, stage })
        .match(TestSession, { child, package: pkg, path, stage })
        .match(AdaptiveSection, { package: pkg, part, path, section })
        .where(r.not(followedSections, { package: pkg, path, section }))
        .find({ child, part, stage });
    }),
  );

  /**
   * Each withdrawn session beside its part's end: `at` the session's end's instant, `ended` the
   * part's.
   */
  const WithdrawnAtPartEnd = g.derived(
    "WithdrawnAtPartEnd",
    g.query(ledger).rule((r) => {
      const { at, child, section, stage } = g.v(CatSessionEnd, "withdrawnAt");
      const { package: pkg, path } = g.v(TestSession, "withdrawnAtSitting");
      const { part } = g.v(AdaptiveSection, "withdrawnAtSection");
      const { at: ended } = g.v(PartEnd, "withdrawingEnd");

      return r
        .match(CatSessionEnd, {
          at,
          by: CatSessionEndBy.handle("withdrawn"),
          child,
          section,
          stage,
        })
        .match(TestSession, { child, package: pkg, path, stage })
        .match(AdaptiveSection, { package: pkg, part, path, section })
        .match(PartEnd, { at: ended, child, part, stage })
        .find({ at, child, ended, section, stage });
    }),
  );

  /**
   * Each closing submission of a session whose part an administration's end ended.
   */
  const ClosingAtEventEnd = g.derived(
    "ClosingAtEventEnd",
    g.query(ledger).rule((r) => {
      const { child, s, section, stage } = g.v(CatSubmissionClosing, "eventClosing");
      const { package: pkg, path } = g.v(TestSession, "eventClosingSitting");
      const { part } = g.v(AdaptiveSection, "eventClosingSection");

      return r
        .match(CatSubmissionClosing, { child, s, section, stage })
        .match(TestSession, { child, package: pkg, path, stage })
        .match(AdaptiveSection, { package: pkg, part, path, section })
        .match(PartEnd, { by: PartEndBy.handle("event"), child, part, stage })
        .find({ child, s, section, stage });
    }),
  );

  /**
   * Each stage after the first whose part has ended: `at` its submission's claim, the instant of
   * its answer, and `ended` its part's end's.
   */
  const StageAtPartEnd = g.derived(
    "StageAtPartEnd",
    g.query(ledger).rule((r) => {
      const { child, s, section, stage } = g.v(CatStage, "partStage");
      const { at } = g.v(CatSubmission, "partStageClaim");
      const { package: pkg, path } = g.v(TestSession, "partStageSitting");
      const { part } = g.v(AdaptiveSection, "partStageSection");
      const { at: ended } = g.v(PartEnd, "partStageEnd");

      return r
        .match(CatStage, { child, s, section, stage })
        .match(CatSubmission, { at, child, s, section, stage })
        .match(TestSession, { child, package: pkg, path, stage })
        .match(AdaptiveSection, { package: pkg, part, path, section })
        .match(PartEnd, { at: ended, child, part, stage })
        .find({ at, child, ended, s, section, stage });
    }),
  );

  /**
   * Each reported attempt beside its submission's claim: `at` the attempt's instant, `claimed`
   * the claim's.
   */
  const ReportedClaim = g.derived(
    "ReportedClaim",
    g.query(ledger).rule((r) => {
      const {
        at,
        child,
        package: pkg,
        path,
        s,
        section,
        stage,
      } = g.v(CatSubmissionAttempt, "reported");
      const { at: claimed } = g.v(CatSubmission, "reportingClaim");

      return r
        .match(CatSubmissionAttempt, { at, child, package: pkg, path, s, section, stage })
        .match(CatSubmission, { at: claimed, child, s, section, stage })
        .find({ at, child, claimed, package: pkg, path, stage });
    }),
  );

  /**
   * Each reported attempt's item by its session's section in its sitting's test.
   */
  const ReportedPoolItem = g.derived(
    "ReportedPoolItem",
    g.query(ledger).rule((r) => {
      const {
        child,
        package: pkg,
        path,
        section,
        stage,
      } = g.v(CatSubmissionAttempt, "reportedItem");
      const { package: testPackage, path: test } = g.v(TestSession, "reportedSitting");

      return r
        .match(CatSubmissionAttempt, { child, package: pkg, path, section, stage })
        .match(TestSession, { child, package: testPackage, path: test, stage })
        .find({ package: pkg, path, section, test, testPackage });
    }),
  );

  /**
   * Each item an outcome was reported of, by its session's section in its sitting's test.
   */
  const CatOutcomeScope = g.derived(
    "CatOutcomeScope",
    g.query(ledger).rule((r) => {
      const { child, package: pkg, path, section, stage } = g.v(CatOutcomeItem, "itemOutcome");
      const { package: testPackage, path: test } = g.v(TestSession, "itemOutcomeSitting");

      return r
        .match(CatOutcomeItem, { child, package: pkg, path, section, stage })
        .match(TestSession, { child, package: testPackage, path: test, stage })
        .find({ package: pkg, path, section, test, testPackage });
    }),
  );

  /**
   * Each value of an outcome that is no record, with its tag: what its outcome's base type holds.
   */
  const CatValueTag = g.derived(
    "CatValueTag",
    g.query(ledger).rule((r) => {
      const { baseType, child, o, s, section, stage } = g.v(CatOutcomeValue, "taggedValue");

      return r
        .match(CatOutcomeValue, { baseType, child, o, s, section, stage })
        .match(CatOutcome, { child, o, s, section, stage })
        .where(r.not(CatOutcome, { cardinality: "record", child, o, s, section, stage }))
        .find({ baseType, child, o, s, section, stage });
    }),
  );

  /**
   * Each final sitting with a candidate session it requested that has not ended: none may be.
   */
  const UnendedFinal = g.derived(
    "UnendedFinal",
    g.query(ledger).rule((r) => {
      const { child, stage } = g.v(SittingFinal, "finalSitting");
      const { n, section } = g.v(CatSessionRequest, "unendedRequest");

      return r
        .match(SittingFinal, { child, stage })
        .match(CatSessionRequest, { child, n, section, stage })
        .where(r.not(CatSessionEnd, { child, section, stage }))
        .find({ child, n, section, stage });
    }),
  );

  /**
   * Each session incident of an answer whose status is outside the IM's vocabularies
   * (`statusTerm`) that records a status: none may, such a status having none to record.
   */
  const SessionStatusTermWithStatus = g.derived(
    "SessionStatusTermWithStatus",
    g.query(ledger).rule((r) => {
      const { child, i, section, stage } = g.v(CatSessionIncidentInvalid, "statusTermIncident");

      return r
        .match(CatSessionIncidentInvalid, {
          child,
          i,
          rule: CatInvalidRule.handle("statusTerm"),
          section,
          stage,
        })
        .match(CatSessionIncidentStatus, { child, i, section, stage })
        .find({ child, i, section, stage });
    }),
  );

  /**
   * Each outcome the merge both fed and ignored: none may be.
   */
  const FedAndIgnored = g.derived(
    "FedAndIgnored",
    g.query(ledger).rule((r) => {
      const { child, o, s, section, stage } = g.v(CatOutcomeFeeds, "ignoredFeed");

      return r
        .match(CatOutcomeFeeds, { child, o, s, section, stage })
        .match(CatOutcomeIgnored, { child, o, s, section, stage })
        .find({ child, o, s, section, stage });
    }),
  );

  /**
   * Each outcome the merge neither fed nor ignored: none may be.
   */
  const UnmergedOutcome = g.derived(
    "UnmergedOutcome",
    g.query(ledger).rule((r) => {
      const { child, o, s, section, stage } = g.v(CatOutcome, "unmerged");

      return r
        .match(CatOutcome, { child, o, s, section, stage })
        .where(
          r.not(CatOutcomeFeeds, { child, o, s, section, stage }),
          r.not(CatOutcomeIgnored, { child, o, s, section, stage }),
        )
        .find({ child, o, s, section, stage });
    }),
  );

  /**
   * Each feed of an outcome of the test, one of no item (`CatOutcomeItem`).
   */
  const CatTestFeed = g.derived(
    "CatTestFeed",
    g.query(ledger).rule((r) => {
      const { child, o, s, section, stage, target } = g.v(CatOutcomeFeeds, "testFeed");

      return r
        .match(CatOutcomeFeeds, { child, o, s, section, stage, target })
        .where(r.not(CatOutcomeItem, { child, o, s, section, stage }))
        .find({ child, o, s, section, stage, target });
    }),
  );

  /**
   * Each feed of an outcome of an item, by the item's package and document.
   */
  const CatItemFeed = g.derived(
    "CatItemFeed",
    g.query(ledger).rule((r) => {
      const { child, o, s, section, stage, target } = g.v(CatOutcomeFeeds, "itemFeed");
      const { package: pkg, path } = g.v(CatOutcomeItem, "fedItem");

      return r
        .match(CatOutcomeFeeds, { child, o, s, section, stage, target })
        .match(CatOutcomeItem, { child, o, package: pkg, path, s, section, stage })
        .find({ child, o, package: pkg, path, s, section, stage, target });
    }),
  );

  /**
   * Each variable of the test an engine's report fed, with the engine of the session whose answer
   * reported it: one engine a variable, its owner (reading `cat-outcome-merge`).
   */
  const CatTestOutcomeOwner = g.derived(
    "CatTestOutcomeOwner",
    g.query(ledger).rule((r) => {
      const { child, o, s, section, stage, target } = g.v(CatOutcomeFeeds, "ownedFeed");
      const { engine } = g.v(CatSession, "owningSession");

      return r
        .match(CatOutcomeFeeds, { child, o, s, section, stage, target })
        .match(CatSession, { child, engine, section, stage })
        .where(r.not(CatOutcomeItem, { child, o, s, section, stage }))
        .find({ child, engine, stage, target });
    }),
  );

  /**
   * Each feed of a variable beside the variable's latest feed, of the test or of the feed's item:
   * `section`, `s` and `o` the feed's, `latestSection`, `latestS` and `latestO` the latest's.
   */
  const FeedBesideLatest = g.derived(
    "FeedBesideLatest",
    g
      .query(ledger)
      .rule((r) => {
        const { child, o, s, section, stage, target } = g.v(CatOutcomeFeeds, "testFed");
        const {
          o: latestO,
          s: latestS,
          section: latestSection,
        } = g.v(CatTestOutcomeLatest, "testLatest");

        return r
          .match(CatOutcomeFeeds, { child, o, s, section, stage, target })
          .match(CatTestOutcomeLatest, {
            child,
            o: latestO,
            s: latestS,
            section: latestSection,
            stage,
            target,
          })
          .where(r.not(CatOutcomeItem, { child, o, s, section, stage }))
          .find({ child, latestO, latestS, latestSection, o, s, section, stage, target });
      })
      .rule((r) => {
        const { child, o, s, section, stage, target } = g.v(CatOutcomeFeeds, "itemFed");
        const { package: pkg, path } = g.v(CatOutcomeItem, "itemFedItem");
        const {
          o: latestO,
          s: latestS,
          section: latestSection,
        } = g.v(CatItemOutcomeLatest, "itemLatest");

        return r
          .match(CatOutcomeFeeds, { child, o, s, section, stage, target })
          .match(CatOutcomeItem, { child, o, package: pkg, path, s, section, stage })
          .match(CatItemOutcomeLatest, {
            child,
            o: latestO,
            package: pkg,
            path,
            s: latestS,
            section: latestSection,
            stage,
            target,
          })
          .find({ child, latestO, latestS, latestSection, o, s, section, stage, target });
      }),
  );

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

  const laws = [
    named(
      "Session in an adaptive section of its test",
      g.contained(
        g.on(CatSessionSection, "package", "path", "section"),
        g.on(AdaptiveSection, "package", "path", "section"),
      ),
    ),
    named(
      "Session on a usable registration",
      g.contained(
        g.on(CatSessionRegistration, "package", "path", "section", "n"),
        g.on(CatSection, "testPackage", "path", "section", "n"),
      ),
    ),
    named(
      "Session answers its request",
      g.contained(
        g.on(CatSessionEngine, "package", "path", "section", "n", "engine"),
        g.on(CatSection, "testPackage", "path", "section", "n", "engine"),
      ),
    ),
    named(
      "Staged from the pool",
      g.contained(
        g.on(CatStagedItem, "package", "path", "section", "item"),
        g.on(AdaptivePoolItem, "package", "path", "section", "item"),
      ),
    ),
    named(
      "Stage of an answer",
      g.check("No_stage_of_a_closing_answer", ClosingStage, (c) => g.Logic.lt(c.s, c.s)),
    ),
    named(
      "End by engine at an answer",
      g.check("No_stage_at_the_engines_end", EngineEndStage, (c) => g.Logic.lt(c.s, c.s)),
    ),
    named(
      "Session ended once",
      g.check("Unavailable_never_requested", UnavailableRequest, (c) => g.Logic.lt(c.s, c.s)),
    ),
    named(
      "Session ended once",
      g.check("No_submission_past_the_end", SubmissionPastEnd, (c) => g.Logic.le(c.s, c.ended)),
    ),
    named(
      "Nothing after a session's end",
      g.check("No_pool_item_after_the_end", PresentedAfterEnd, (c) => g.Logic.le(c.at, c.ended)),
    ),
    named(
      "No stage after part end",
      g.check("No_stage_after_part_end", StageAtPartEnd, (c) => g.Logic.lt(c.at, c.ended)),
    ),
    named(
      "Withdrawn at an administration's end",
      g.contained(
        g.on(WithdrawnPart, "child", "stage", "part"),
        g.on(
          g.select(PartEnd, (p) => g.Logic.eq(p.by, "event")),
          "child",
          "stage",
          "part",
        ),
      ),
    ),
    named(
      "Withdrawn at an administration's end",
      g.check("Withdrawn_at_or_after_its_part_end", WithdrawnAtPartEnd, (c) =>
        g.Logic.le(c.ended, c.at),
      ),
    ),
    named(
      "Withdrawn at an administration's end",
      g.check("No_closing_at_an_administration_end", ClosingAtEventEnd, (c) =>
        g.Logic.lt(c.s, c.s),
      ),
    ),
    named(
      "Test ends with its last section",
      g.contained(
        g.on(LastSectionEnd, "child", "stage", "part"),
        g.on(PartEnd, "child", "stage", "part"),
      ),
    ),
    named(
      "Reported attempt processed",
      g.check("Reported_before_its_claim", ReportedClaim, (c) => g.Logic.le(c.at, c.claimed)),
    ),
    named(
      "Reported attempt processed",
      g.contained(
        g.on(ReportedPoolItem, "testPackage", "test", "section", "package", "path"),
        g.on(AdaptivePoolItem, "package", "path", "section", "itemPackage", "document"),
      ),
    ),
    named(
      "Outcome of a pool item",
      g.contained(
        g.on(CatOutcomeScope, "testPackage", "test", "section", "package", "path"),
        g.on(AdaptivePoolItem, "package", "path", "section", "itemPackage", "document"),
      ),
    ),
    named(
      "Values of an outcome",
      g.contained(
        g.on(CatValueTag, "child", "stage", "section", "s", "o", "baseType"),
        g.on(CatOutcomeBaseType, "child", "stage", "section", "s", "o", "baseType"),
      ),
    ),
    named(
      "Final after the engines",
      g.check("Final_after_the_engines", UnendedFinal, (c) => g.Logic.lt(c.n, c.n)),
    ),
    named(
      "Status of its kind",
      g.check("Session_status_term_without_status", SessionStatusTermWithStatus, (c) =>
        g.Logic.lt(c.i, c.i),
      ),
    ),
    named(
      "Feeds its scope",
      g.check("Fed_or_ignored_not_both", FedAndIgnored, (c) => g.Logic.lt(c.o, c.o)),
    ),
    named(
      "Feeds its scope",
      g.check("Every_outcome_merged", UnmergedOutcome, (c) => g.Logic.lt(c.o, c.o)),
    ),
    named("One owner a test outcome", g.key(g.on(CatTestOutcomeOwner, "child", "stage", "target"))),
    named(
      "One latest engine value",
      g.contained(
        g.on(CatTestFeed, "child", "stage", "target"),
        g.on(CatTestOutcomeLatest, "child", "stage", "target"),
      ),
    ),
    named(
      "One latest engine value",
      g.contained(
        g.on(CatItemFeed, "child", "stage", "package", "path", "target"),
        g.on(CatItemOutcomeLatest, "child", "stage", "package", "path", "target"),
      ),
    ),
    named(
      "One latest engine value",
      g.contained(
        g.on(CatTestOutcomeLatest, "child", "stage", "section", "s", "o", "target"),
        g.on(CatTestFeed, "child", "stage", "section", "s", "o", "target"),
      ),
    ),
    named(
      "One latest engine value",
      g.contained(
        g.on(
          CatItemOutcomeLatest,
          "child",
          "stage",
          "section",
          "s",
          "o",
          "package",
          "path",
          "target",
        ),
        g.on(CatItemFeed, "child", "stage", "section", "s", "o", "package", "path", "target"),
      ),
    ),
    named(
      "One latest engine value",
      g.check("No_feed_past_its_latest", FeedBesideLatest, (c) =>
        g.Logic.or([
          g.Logic.lt(c.section, c.latestSection),
          g.Logic.and([g.Logic.eq(c.section, c.latestSection), g.Logic.lt(c.s, c.latestS)]),
          g.Logic.and([
            g.Logic.eq(c.section, c.latestSection),
            g.Logic.eq(c.s, c.latestS),
            g.Logic.le(c.o, c.latestO),
          ]),
        ]),
      ),
    ),
  ] as const;

  return { laws, relations } as const;
};
