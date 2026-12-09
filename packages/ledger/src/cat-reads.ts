/**
 * What a CAT 1.0 step reads of a sitting (`#ledger/cat-step.ts`): one served statement keyed by the
 * call's sitting, read beside the answer or the start that may call an engine, and the engines'
 * identifiers taken ({@link catLuidOf}), read once an engine returned one.
 *
 * - {@link catInputsOf}, over the call's `child` and `stage`: a sitting taken, its row where its test
 *   has an adaptive section, with its key, its test and its decision's seed. A sitting of a test
 *   with none has no row, so its answers and its start call no engine and read nothing more.
 * - {@link catOpenInputsOf}, over the take's parameters (`child`, `stage`, `package`, `path` and
 *   `seed`, `#ledger/sitting-queries.ts` takenHeading): a sitting its call takes in the write it
 *   starts it in (metis's open: its pin, the take and the start in one write, SERVE D46), read
 *   before that write, so it holds no test session yet. Its row is the one {@link catInputsOf}
 *   would read just after the take: the test's rows, the ranks drawn from `seed` as the take draws
 *   them, and none of the sitting's own, which the take writes none of before a start; a sitting
 *   that holds a test session already has none.
 *
 * Attached to the row, each keyed by the sitting, the test's read through the row's own package and
 * document, as it holds them:
 *
 * - `members`: its test's members, each by its item document, its item ref's identifier and place,
 *   its part's and its section's places;
 * - `linear`: the places of its test's parts that are linear and individual, the parts an adaptive
 *   section may stand in (`#ledger/delivery.ts` "Delivered shape");
 * - `unlimited`: the places of its test's item refs whose item session takes another attempt after
 *   each (`UnlimitedMember`), so an answer to one closes nothing by itself;
 * - `adaptive`: the places of its test's adaptive sections (`AdaptiveSection`);
 * - `shuffled`: the places of its test's shuffling sections (`SectionShuffle`), and `ranks`, each
 *   member of one with its rank in the sitting (`#ledger/ordering.ts` orderingRank of the row's
 *   seed, as the take draws it);
 * - `places`: its members placed (`MemberPlace`), each by its item document with its place;
 * - `registrations`: each adaptive section's registration with its engine and section identifier
 *   (`CatSection`): a requested section's, the one its request names (`CatSessionRequest`), and
 *   another's, the one usable now (`CatSectionUsable`), which a request would name; and `usable`,
 *   the sections whose registration is usable still;
 * - Its candidate sessions' rows, each by its section's place: `requests`, `sessions`, `ends`,
 *   `stages`, `stageItems`, `stageLengths`, `states`, `submissions`, `reported` (each pool item a
 *   submission reported, by item document) and `incidents`;
 * - `attempts`: each item session's latest attempt as it stands, with its values
 *   (`#ledger/attempt-rows.ts`); `counts` and `durations`: each item session's attempts counted and
 *   its presented time;
 * - `priorData`: the prior data the application gives each section's request, the relation parameter
 *   `catPriorDataOf` ({@link catPriorDataHeading}), which an application binds to its own query of
 *   the candidate (SERVE-needs 12) or passes as rows.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { attemptRowsOf } from "#ledger/attempt-rows.ts";
import { sittingReadsOf } from "#ledger/grading/reads.ts";
import { anyText, LearnerId, SittingKey } from "#ledger/keys.ts";
import type { DecisionSeed } from "#ledger/keys.ts";
import { orderingRank } from "#ledger/ordering.ts";
import type { SittingTerms } from "#ledger/saved-rows.ts";
import { takenHeading } from "#ledger/sitting-queries.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";
import type { EntryPath, PackageName } from "@qti-pie/pantry/qti/limits.ts";

/**
 * The prior data an application gives a section's request (IM §7.1.7 `priorData`; reading
 * `cat-pnp-demographics-prior`), the `catPriorDataOf` relation parameter's heading: by the sitting,
 * the adaptive section's place and the pair's place `k`, from 1, its `key` and `value`.
 */
export const catPriorDataHeading = {
  child: LearnerId,
  k: g.natural,
  key: anyText,
  section: g.natural,
  stage: SittingKey,
  value: anyText,
} as const;

/**
 * The CAT read's row as it carries it to its attachments: the sitting's key, its test's package and
 * document, and its decision's seed.
 */
type CatSittingTerms = SittingTerms &
  Readonly<{
    package: g.TermOf<typeof PackageName>;
    seed: g.TermOf<typeof DecisionSeed>;
    test: g.TermOf<typeof EntryPath>;
  }>;

/**
 * The CAT read's attachments, each a read of the row it is attached to ({@link CatSittingTerms}).
 *
 * @param delivery - The Delivery level.
 * @returns The attachments, by name.
 */
const catAttachmentsOf = (delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const attempts = attemptRowsOf(delivery);
  const reads = sittingReadsOf(delivery);

  return {
    adaptive: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { section } = g.v(f.AdaptiveSection, "catAdaptive");

        return r
          .match(f.AdaptiveSection, { package: sitting.package, path: sitting.test, section })
          .find({ section });
      }),
    attempts: attempts.sitting,
    counts: reads.countsOf,
    durations: reads.durationsOf,
    ends: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { by, s, section } = g.v(f.CatSessionEnd, "catEnded");

        return r
          .match(f.CatSessionEnd, { by, child: sitting.child, s, section, stage: sitting.stage })
          .find({ by, s, section });
      }),
    incidents: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { i, section } = g.v(f.CatSessionIncident, "catMet");

        return r
          .match(f.CatSessionIncident, { child: sitting.child, i, section, stage: sitting.stage })
          .find({ i, section });
      }),
    linear: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { start } = g.v(f.TestPart, "catLinearPart");

        return r
          .match(f.TestPart, {
            navigation: f.NavigationMode.handle("linear"),
            package: sitting.package,
            path: sitting.test,
            start,
            submission: f.SubmissionMode.handle("individual"),
          })
          .find({ start });
      }),
    members: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { document, item, part, section, start } = g.v(f.TestMember, "catMember");

        return r
          .match(f.TestMember, {
            document,
            item,
            package: sitting.package,
            part,
            path: sitting.test,
            section,
            start,
          })
          .find({ item, part, path: document, section, start });
      }),
    places: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { path, place } = g.v(f.MemberPlace, "catPlaced");

        return r
          .match(f.MemberPlace, { child: sitting.child, path, place, stage: sitting.stage })
          .find({ path, place });
      }),
    priorData: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const provided = r.relation("catPriorDataOf", catPriorDataHeading);
        const { k, key, section, value } = g.v(provided, "catProvided");

        return r
          .match(provided, { child: sitting.child, k, key, section, stage: sitting.stage, value })
          .find({ k, key, section, value });
      }),
    ranks: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { document, item, section } = g.v(f.TestMember, "catRanked");

        return r
          .match(f.TestMember, {
            document,
            item,
            package: sitting.package,
            path: sitting.test,
            section,
          })
          .match(f.SectionShuffle, { package: sitting.package, path: sitting.test, section })
          .find({
            path: document,
            rank: g.Fn.call(orderingRank, {
              decision: g.Type.base(sitting.seed),
              identifier: item,
              package: sitting.package,
            }),
          });
      }),
    registrations: (sitting: CatSittingTerms) =>
      g
        .query(delivery)
        .rule((r) => {
          const { n, section } = g.v(f.CatSessionRequest, "catRequestedOn");
          const { engine, identifier } = g.v(f.CatSection, "catRequestedSection");

          return r
            .match(f.CatSessionRequest, {
              child: sitting.child,
              n,
              section,
              stage: sitting.stage,
            })
            .match(f.CatSection, {
              engine,
              identifier,
              n,
              path: sitting.test,
              section,
              testPackage: sitting.package,
            })
            .find({ engine, identifier, n, section });
        })
        .rule((r) => {
          const { n, section } = g.v(f.CatSectionUsable, "catUsableOn");
          const { engine, identifier } = g.v(f.CatSection, "catUsableSection");

          return r
            .match(f.CatSectionUsable, {
              n,
              path: sitting.test,
              section,
              testPackage: sitting.package,
            })
            .where(
              r.not(f.CatSessionRequest, {
                child: sitting.child,
                section,
                stage: sitting.stage,
              }),
            )
            .match(f.CatSection, {
              engine,
              identifier,
              n,
              path: sitting.test,
              section,
              testPackage: sitting.package,
            })
            .find({ engine, identifier, n, section });
        }),
    reported: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { path, section } = g.v(f.CatSubmissionAttempt, "catReported");

        return r
          .match(f.CatSubmissionAttempt, {
            child: sitting.child,
            path,
            section,
            stage: sitting.stage,
          })
          .find({ path, section });
      }),
    requests: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { section } = g.v(f.CatSessionRequest, "catRequested");

        return r
          .match(f.CatSessionRequest, { child: sitting.child, section, stage: sitting.stage })
          .find({ section });
      }),
    sessions: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { engine, identifier, section } = g.v(f.CatSession, "catCreated");

        return r
          .match(f.CatSession, {
            child: sitting.child,
            engine,
            identifier,
            section,
            stage: sitting.stage,
          })
          .find({ engine, identifier, section });
      }),
    shuffled: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { section } = g.v(f.SectionShuffle, "catShuffled");

        return r
          .match(f.SectionShuffle, { package: sitting.package, path: sitting.test, section })
          .find({ section });
      }),
    stageItems: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { i, item, s, section } = g.v(f.CatStageItem, "catListed");

        return r
          .match(f.CatStageItem, {
            child: sitting.child,
            i,
            item,
            s,
            section,
            stage: sitting.stage,
          })
          .find({ i, item, s, section });
      }),
    stageLengths: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { length, s, section } = g.v(f.CatStageLength, "catLength");

        return r
          .match(f.CatStageLength, {
            child: sitting.child,
            length,
            s,
            section,
            stage: sitting.stage,
          })
          .find({ length, s, section });
      }),
    stages: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { s, section } = g.v(f.CatStage, "catArrived");

        return r
          .match(f.CatStage, { child: sitting.child, s, section, stage: sitting.stage })
          .find({ s, section });
      }),
    states: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { s, section, state } = g.v(f.CatSessionState, "catHeld");

        return r
          .match(f.CatSessionState, {
            child: sitting.child,
            s,
            section,
            stage: sitting.stage,
            state,
          })
          .find({ s, section, state });
      }),
    submissions: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { s, section } = g.v(f.CatSubmission, "catSubmitted");

        return r
          .match(f.CatSubmission, { child: sitting.child, s, section, stage: sitting.stage })
          .find({ s, section });
      }),
    unlimited: (sitting: CatSittingTerms) =>
      g.query(delivery).rule((r) => {
        const { start } = g.v(f.UnlimitedMember, "catUnlimited");

        return r
          .match(f.UnlimitedMember, { package: sitting.package, path: sitting.test, start })
          .find({ start });
      }),
    usable: (sitting: CatSittingTerms) =>
      g
        .query(delivery)
        .rule((r) => {
          const { n, section } = g.v(f.CatSessionRequest, "catStillRequested");

          return r
            .match(f.CatSessionRequest, {
              child: sitting.child,
              n,
              section,
              stage: sitting.stage,
            })
            .match(f.CatSectionUsable, {
              n,
              path: sitting.test,
              section,
              testPackage: sitting.package,
            })
            .find({ section });
        })
        .rule((r) => {
          const { n, section } = g.v(f.CatSectionUsable, "catNowUsable");

          return r
            .match(f.CatSectionUsable, {
              n,
              path: sitting.test,
              section,
              testPackage: sitting.package,
            })
            .where(
              r.not(f.CatSessionRequest, {
                child: sitting.child,
                section,
                stage: sitting.stage,
              }),
            )
            .find({ section });
        }),
  } as const;
};

/**
 * The CAT step's read of a sitting taken ({@link catInputsOf} in the module's terms).
 *
 * @param delivery - The Delivery level.
 * @returns The read, over the call's sitting, `child` and `stage`.
 */
export const catInputsOf = (delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const a = catAttachmentsOf(delivery);

  return g
    .query(delivery)
    .rule((r) => {
      const child = r.param("child", LearnerId);
      const stage = r.param("stage", SittingKey);
      const { package: pkg, path: test, seed } = g.v(f.TestSession, "catTest");
      const { section } = g.v(f.AdaptiveSection, "catTestAdaptive");

      return r
        .match(f.TestSession, { child, package: pkg, path: test, seed, stage })
        .match(f.AdaptiveSection, { package: pkg, path: test, section })
        .find({ child, package: pkg, seed, stage, test });
    })
    .attach("members", a.members, "array")
    .attach("linear", a.linear, "array")
    .attach("unlimited", a.unlimited, "array")
    .attach("adaptive", a.adaptive, "array")
    .attach("shuffled", a.shuffled, "array")
    .attach("ranks", a.ranks, "array")
    .attach("places", a.places, "array")
    .attach("registrations", a.registrations, "array")
    .attach("usable", a.usable, "array")
    .attach("requests", a.requests, "array")
    .attach("sessions", a.sessions, "array")
    .attach("ends", a.ends, "array")
    .attach("stages", a.stages, "array")
    .attach("stageItems", a.stageItems, "array")
    .attach("stageLengths", a.stageLengths, "array")
    .attach("states", a.states, "array")
    .attach("submissions", a.submissions, "array")
    .attach("reported", a.reported, "array")
    .attach("incidents", a.incidents, "array")
    .attach("priorData", a.priorData, "array")
    .attach("attempts", a.attempts, "array")
    .attach("counts", a.counts, "array")
    .attach("durations", a.durations, "array");
};

/**
 * The CAT step's read of a sitting its call takes in the write that starts it
 * ({@link catOpenInputsOf} in the module's terms): the take's sitting, its test and its seed, as
 * parameters, where the test has an adaptive section and the sitting holds no test session.
 *
 * @param delivery - The Delivery level.
 * @returns The read, over the call's `child`, `stage`, `package`, `path` and `seed`.
 */
export const catOpenInputsOf = (delivery: DeliveryLevel) => {
  const f = delivery.relations;
  const a = catAttachmentsOf(delivery);

  return g
    .query(delivery)
    .rule((r) => {
      const child = r.param("child", takenHeading.child);
      const stage = r.param("stage", takenHeading.stage);
      const pkg = r.param("package", takenHeading.package);
      const test = r.param("path", takenHeading.path);
      const seed = r.param("seed", takenHeading.seed);
      const { section } = g.v(f.AdaptiveSection, "catOpenAdaptive");

      return r
        .match(f.AdaptiveSection, { package: pkg, path: test, section })
        .where(r.not(f.TestSession, { child, stage }))
        .find({ child, package: pkg, seed, stage, test });
    })
    .attach("members", a.members, "array")
    .attach("linear", a.linear, "array")
    .attach("unlimited", a.unlimited, "array")
    .attach("adaptive", a.adaptive, "array")
    .attach("shuffled", a.shuffled, "array")
    .attach("ranks", a.ranks, "array")
    .attach("places", a.places, "array")
    .attach("registrations", a.registrations, "array")
    .attach("usable", a.usable, "array")
    .attach("requests", a.requests, "array")
    .attach("sessions", a.sessions, "array")
    .attach("ends", a.ends, "array")
    .attach("stages", a.stages, "array")
    .attach("stageItems", a.stageItems, "array")
    .attach("stageLengths", a.stageLengths, "array")
    .attach("states", a.states, "array")
    .attach("submissions", a.submissions, "array")
    .attach("reported", a.reported, "array")
    .attach("incidents", a.incidents, "array")
    .attach("priorData", a.priorData, "array")
    .attach("attempts", a.attempts, "array")
    .attach("counts", a.counts, "array")
    .attach("durations", a.durations, "array");
};

/**
 * Whether an engine has returned an identifier before, for a section or a session (reading
 * `cat-luid`): the registration (`CatSection`) or the candidate session (`CatSession`) of the
 * call's `engine` that holds the call's `identifier`, a row each.
 *
 * @param delivery - The Delivery level.
 * @returns The read, over the call's `engine` and `identifier`.
 */
export const catLuidOf = (delivery: DeliveryLevel) => {
  const { CatSection, CatSession } = delivery.relations;

  return g
    .query(delivery)
    .rule((r) => {
      const engine = r.param("engine", CatSession.fields.engine);
      const identifier = r.param("identifier", CatSession.fields.identifier);
      const { child } = g.v(CatSession, "luidSession");

      return r.match(CatSession, { child, engine, identifier }).find({ identifier });
    })
    .rule((r) => {
      const engine = r.param("engine", CatSession.fields.engine);
      const identifier = r.param("identifier", CatSession.fields.identifier);
      const { n } = g.v(CatSection, "luidSection");

      return r.match(CatSection, { engine, identifier, n }).find({ identifier });
    });
};
