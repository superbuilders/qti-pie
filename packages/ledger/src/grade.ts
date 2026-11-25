/**
 * The item's grading statement: the response processing of an attempt run by the QTI database's SQL
 * grader (`@qti-pie/ledger/grading.ts`'s flat entry, `responseProcessingOf`) in the transaction
 * that records the attempt, its outcomes written beside the attempt's responses in the relations of
 * their declared cardinality, each a cell (`QtiValue`), and the run's completion status in
 * `ProcessedAttempt`.
 * Nothing in TypeScript evaluates, compares or rounds a QTI value (Bjorn, 2026-11-18: "ZERO GRADING
 * IN TS ALLOWED").
 *
 * `gradeAttemptOf(delivery)` is a ChangeSet over Delivery, keyed by the sitting (its `child` and
 * `stage` parameters), that a write sequences after the stratum that records its attempts
 * (`ChangeSet.sequence`), so every value it reads is stored: each item session of the sitting whose
 * earliest attempt has no `ProcessedAttempt`, that attempt's responses as the ledger holds them,
 * the session's template values, correct responses and defaults, and the item's grader tree as
 * pantry stores it. The call's every argument is a query over the sitting's key, so one statement
 * evaluates the machine once (`Fn.row`), whichever of its fields each insert reads:
 *
 * - The program: the subtree of the item's own `qti-response-processing` where it holds a rule, else
 *   of the published template's document its `template` names (the reference package's), else of
 *   the template document its `template-location` locates (pantry's `LocatedTemplate`), each the
 *   delivery level's `ResponseProgram`, read by the item's key; each element of a processing kind
 *   by the machine's token (`ProgramNodeKind`), with the attributes the machine reads
 *   (`GradedAttributeName`) and each base value's text (`Literal`);
 * - The declarations: every node of the item's declarations of a kind the machine reads
 *   (`DeclarationNodeKind`), with their attributes and each `qti-value`'s string value, and its
 *   mappings, area mappings and lookup tables, parsed, each value they hold by its base type, and
 *   its variables' kinds, each read by the item's key as its package's publication stores it
 *   (`#ledger/stored-content.ts`, the ledger's `SessionVariableName`);
 * - The run: the seed the session draws under (`SessionSeed`, its take's `processingSeed`) and the
 *   label of the attempt's ordinal (`responseLabel`);
 * - The values, each by the session's own rows, one heading per cardinality (`singles`, `multiples`,
 *   `ordereds` and a record's `fields`), each value a cell: each response's value and
 *   `numAttempts`, the attempt's ordinal from 1, held `value`; the session's template values held
 *   `value`, and the correct responses and defaults its template processing set held `correct` and
 *   `default`; and, for an adaptive item's session with an attempt processed before this one, each
 *   declared outcome held `value` with its values after that attempt. A multiple's bag crosses as
 *   its value with its count, which the machine expands; a header (`vars`) crosses only where it
 *   carries a fact (a value set, a retained outcome, completionStatus), the machine giving every
 *   declared response one itself unless the run is `defaulted` (`values_of`).
 *
 * QTI 3.0.1 §2.2.2.2 and Table 5.115: response processing "takes place each time the candidate
 * submits the responses"; the outcomes start at their defaults for a non-adaptive item (the
 * machine's `start_of`), and an adaptive item's from where the previous attempt left them, a value
 * given held `value` overriding its default ("For Adaptive Items the outcome variables retain the
 * values that were assigned to them during the previous invocation of response processing", info
 * §2.2.2.3).
 *
 * A test's outcome processing reads the same trees and values over its sitting
 * (`#ledger/test-run-call.ts`): `testTreeOf`, the test's `qti-outcome-processing` and the
 * declarations of the test and its members, and `memberValuesOf`, each member's state after its
 * latest attempt.
 *
 * Response admission (`#ledger/grading.ts` admissionOf, QTI 3.0.1 §7.19.7) reads the same values of
 * the item session an answer posts to, from the same readers: `admissionArgumentsOf` over the item
 * session by its place and `memberAdmissionArgumentsOf` over a test member by its item ref, one
 * template; with the item's body, its element nodes and the attributes admission reads; the posted
 * responses, from the call's own parameter lists; and the values in force, the latest attempt's
 * outcomes and completion status and the session's template values. An answer's write guards every
 * row on no reason of it (`answerAdmissionOf`, `memberAnswerAdmissionOf`).
 *
 * Grizzle's types admit no helper generic over a relation's heading, so each cardinality's read
 * and write, and each statement derived from the grading statement's (the marks', a test's,
 * admission's and the take's), is written out, generated from one template by
 * packages/ledger/tools/gen/grade.ts, whose stages (tools/gen/grade/) each read what the one before
 * wrote: `pnpm generate` in packages/ledger regenerates this file byte for byte, and its
 * `generate:check`, which edullm's gate runs, fails on any edit made here by hand.
 */
import { ChangeSet, Fn, param, query, Text, Type, v } from "@bjornpagen/grizzle";
import type { Rule } from "@bjornpagen/grizzle";
import type { deliveryOf } from "#ledger/delivery.ts";
import {
  admissionOf,
  AdmissionRun,
  DocEvaluation,
  DocGiven,
  DocHuman,
  DocHumanFeedback,
  DocReply,
  DocVar,
  DocumentRun,
  DocVarKind,
  DocWalkArea,
  DocWalkCategory,
  DocWalkCoord,
  DocWalkCustom,
  DocWalkEqual,
  DocWalkFilter,
  DocWalkFloat,
  DocWalkIdent,
  DocWalkInteger,
  DocWalkLiteralBoolean,
  DocWalkLiteralDirectedPair,
  DocWalkLiteralFloat,
  DocWalkLiteralInteger,
  DocWalkLiteralPair,
  DocWalkLiteralPoint,
  DocWalkLiteralText,
  DocWalkName,
  DocWalkPattern,
  DocWalkRef,
  DocWalkRound,
  DocWalkText,
  ProgramNode,
  responseLabel,
  responseProcessingOf,
  seedStreamKey,
  templateLabel,
  templateProcessingOf,
} from "#ledger/grading.ts";
import { LearnerId } from "#ledger/keys.ts";
import { SessionValueKind } from "#ledger/ledger.ts";
import { QtiInteger, QtiValue } from "#ledger/scalars.ts";
import { sittingHeading } from "#ledger/sitting-queries.ts";

/**
 * The Delivery level, which the grading statement reads and writes: the ledger's relations and
 * pantry's below them.
 */
type DeliveryLevel = ReturnType<typeof deliveryOf>;

/**
 * The values in force of the item sessions `sessions` names, each over that relation parameter
 * alone: `#ledger/assertion-views.ts`'s `valuesInForceOf`, its text as the members stage reads it,
 * written over the Delivery level, since a grizzle query is written over one level and grade.ts's
 * builders hold the Delivery level alone.
 */
const valuesInForceOf = (delivery: DeliveryLevel) => {
  const { AssertedSingle, Attempt, ItemSession, OutcomeAssertion, SnapshotSingle } =
    delivery.relations;

  /**
   * The item sessions a reader names, by their key.
   */
  const sessionHeading = {
    child: ItemSession.fields.child,
    n: ItemSession.fields.n,
    package: ItemSession.fields.package,
    path: ItemSession.fields.path,
  } as const;

  const inForceAssertions = query(delivery).rule((r) => {
    const sessions = r.relation("sessions", sessionHeading);
    const { child, n, package: pkg, path } = v(sessions, "assertedSession");
    const { asserted, at, variable } = v(OutcomeAssertion, "assertion");

    return r
      .match(sessions, { child, n, package: pkg, path })
      .match(OutcomeAssertion, { asserted, at, child, n, package: pkg, path, variable })
      .find({ asserted: r.max(asserted), at, child, n, package: pkg, path, variable });
  });

  const singleInForce = query(delivery)
    .rule((r) => {
      const sessions = r.relation("sessions", sessionHeading);
      const {
        at,
        baseType,
        child,
        n,
        package: pkg,
        path,
        value,
        variable,
      } = v(SnapshotSingle, "processed");

      return r
        .match(sessions, { child, n, package: pkg, path })
        .match(SnapshotSingle, { at, baseType, child, n, package: pkg, path, value, variable })
        .match(Attempt, { at, child, n, package: pkg, path })
        .where(r.not(OutcomeAssertion, { at, child, n, package: pkg, path, variable }))
        .find({ at, baseType, child, n, package: pkg, path, value, variable });
    })
    .rule((r) => {
      const inForce = inForceAssertions.bind({
        sessions: r.relation("sessions", sessionHeading),
      });
      const { child, package: pkg, path, n, at, variable, asserted } = v(inForce, "inForce");
      const { baseType, value } = v(AssertedSingle, "asserted");

      return r
        .match(inForce, { asserted, at, child, n, package: pkg, path, variable })
        .match(AssertedSingle, {
          asserted,
          at,
          baseType,
          child,
          n,
          package: pkg,
          path,
          value,
          variable,
        })
        .find({ at, baseType, child, n, package: pkg, path, value, variable });
    });

  return { Assertion: inForceAssertions, Single: singleInForce } as const;
};

/**
 * The arguments of the machine's run over a sitting's attempts, each a query over the call's
 * `child` and `stage`: the program, the declarations, the run and the values of every item session
 * of the stage whose earliest attempt its response processing has not run for (`gradable`), as
 * gradeAttemptOf reads them; exported once, so every statement that runs the machine over a
 * sitting's graded attempts in the same evaluation (the review's marks among them) reads the same
 * rows.
 */
export const gradeArgumentsOf = (delivery: DeliveryLevel) => {
  const fields = delivery.relations;

  /**
   * The graded sittings: the call's `sittings` relation parameter (`#ledger/sitting-queries.ts`
   * sittingHeading), which a program binds once, to its caller's sittings. Every item session of a
   * sitting whose earliest attempt its response processing has not run for is graded, all in one
   * evaluation: an item's stage serves one session (the app's decideStage), a test's one per member
   * (qti-pie's takeMembers).
   */
  const gradedSitting = sittingHeading;

  /**
   * A query over the graded sittings, bound in the rule that reads it to the call's own `sittings`.
   */
  const bySession = (r: Rule<DeliveryLevel>) => ({
    sittings: r.relation("sittings", gradedSitting),
  });

  /**
   * Each item session of the sitting with an attempt its response processing has not run for, and
   * the earliest such attempt's instant, which is the one graded: a session's attempts are
   * processed in the order they were recorded. Each with its sitting's stage: the session's run key
   * (child, package, path, stage), which keys every value row of its run.
   */
  const unprocessedOf = query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const { child: sittingChild, stage: sittingStage } = v(sittings, "subjectSitting");
    const { package: pkg, path, n } = v(fields.ItemSession, "session");
    const { at } = v(fields.Attempt, "attempt");

    return r
      .match(sittings, { child: sittingChild, stage: sittingStage })
      .match(fields.ItemSession, {
        child: sittingChild,
        n,
        package: pkg,
        path,
        stage: sittingStage,
      })
      .match(fields.Attempt, { at, child: sittingChild, n, package: pkg, path })
      .where(r.not(fields.ProcessedAttempt, { at, child: sittingChild, n, package: pkg, path }))
      .find({
        child: sittingChild,
        first: r.min(at),
        n,
        package: pkg,
        path,
        stage: sittingStage,
      });
  });
  const boundUnprocessedIn = (r: Rule<DeliveryLevel>) => unprocessedOf.bind(bySession(r));

  /**
   * The attempts the write grades: each session's earliest unprocessed one, once nothing it reads
   * waits: no recorded application of it awaits its evaluation (PendingApplication) and no rubric
   * group of it whose every draw declined awaits a person's value (AwaitingHumanEvaluation), each
   * an input of its response processing (`#ledger/results.ts`: grading runs "only once no recorded
   * application of the attempt waits for its evaluation ... and no rubric group whose every draw
   * declined waits for a person's value"). A session whose earliest unprocessed attempt waits is
   * graded by no write until it stops waiting, so its attempts are processed in the order they were
   * recorded.
   */
  const gradableOf = query(delivery).rule((r) => {
    const boundUnprocessed = boundUnprocessedIn(r);
    const unprocessed = boundUnprocessed;
    const { child, package: pkg, path, n, stage, first: at } = v(unprocessed, "unprocessed");

    return r
      .match(unprocessed, { child, first: at, n, package: pkg, path, stage })
      .where(
        r.not(fields.PendingApplication, { at, child, n, package: pkg, path }),
        r.not(fields.AwaitingHumanEvaluation, { at, child, n, package: pkg, path }),
      )
      .find({ at, child, n, package: pkg, path, stage });
  });
  const boundGradableIn = (r: Rule<DeliveryLevel>) => gradableOf.bind(bySession(r));

  /**
   * The subtree the item's response processing runs, by the document it is in (the delivery level's
   * ResponseProgram, read by the item's key): its own processing where it holds a rule (§4.6.1: "if
   * both are given the internal rules are still preferred"), else the published template's document
   * its `template` names (the reference package's, §4.6.2: "the template-location should be
   * ignored"), else the template document its `template-location` locates (pantry's
   * LocatedTemplate).
   */
  const responseRootsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { source, document } = v(fields.ResponseProgram, "program");
    const { start, end } = v(fields.Node, "root");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.ResponseProgram, { document, package: pkg, path: item, source })
      .match(fields.Node, {
        end,
        kind: "qti-response-processing",
        package: source,
        path: document,
        start,
      })
      .find({ document, end, package: pkg, path: item, source, start });
  });
  const boundResponseRootsIn = (r: Rule<DeliveryLevel>) => responseRootsOf.bind(bySession(r));

  /**
   * The program's elements, each of a processing kind, by the machine's token: its document's
   * stored walk (WalkNode).
   */
  const programNodesOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, end, kind, parent } = v(fields.WalkNode, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkNode, { end, kind, package: source, parent, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ end, kind, package: pkg, parent, path: item, start });
  });

  /**
   * The walk's walk_areas of each run's program (WalkArea), by the run's document.
   */
  const walkAreasOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, kind } = v(fields.WalkArea, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkArea, { kind, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ kind, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_categories of each run's program (WalkCategory), by the run's document.
   */
  const walkCategoriesOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, category, filter, at: place } = v(fields.WalkCategory, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkCategory, {
        at: place,
        category,
        filter,
        package: source,
        path: document,
        start,
      })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ category, filter, package: pkg, path: item, place, start });
  });

  /**
   * The walk's walk_coords of each run's program (WalkAreaCoord), by the run's document.
   */
  const walkCoordsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, c, place } = v(fields.WalkAreaCoord, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkAreaCoord, { c, package: source, path: document, place, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ c, package: pkg, path: item, place, start });
  });

  /**
   * The walk's walk_customs of each run's program (BoundOperator), by the run's document.
   */
  const walkCustomsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, class: operatorClass } = v(fields.BoundOperator, "walk");
    const { token } = v(fields.OperatorClassToken, "token");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.BoundOperator, {
        class: operatorClass,
        package: source,
        path: document,
        start,
      })
      .match(fields.OperatorClassToken, { class: operatorClass, token })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ class: token, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_equals of each run's program (WalkEqual), by the run's document.
   */
  const walkEqualsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, lowerIn, mode, upperIn } = v(fields.WalkEqual, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkEqual, { lowerIn, mode, package: source, path: document, start, upperIn })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ lower_in: lowerIn, mode, package: pkg, path: item, start, upper_in: upperIn });
  });

  /**
   * The walk's walk_filters of each run's program (WalkFilter), by the run's document.
   */
  const walkFiltersOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, filter } = v(fields.WalkFilter, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkFilter, { filter, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ filter, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_floats of each run's program (WalkFloat), by the run's document.
   */
  const walkFloatsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, field, value } = v(fields.WalkFloat, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkFloat, { field, package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ field, package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_idents of each run's program (WalkIdent), by the run's document.
   */
  const walkIdentsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, identifier } = v(fields.WalkIdent, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkIdent, { identifier, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ identifier, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_integers of each run's program (WalkInteger), by the run's document.
   */
  const walkIntegersOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, field, value } = v(fields.WalkInteger, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkInteger, { field, package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ field, package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_literal_booleans of each run's program (WalkLiteralBoolean), by the run's
   * document.
   */
  const walkLiteralBooleansOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, value } = v(fields.WalkLiteralBoolean, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkLiteralBoolean, { package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_literal_directed_pairs of each run's program (WalkLiteralDirectedPair), by the
   * run's document.
   */
  const walkLiteralDirectedPairsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, source: pairSource, target } = v(fields.WalkLiteralDirectedPair, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkLiteralDirectedPair, {
        package: source,
        path: document,
        source: pairSource,
        start,
        target,
      })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path: item, source: pairSource, start, target });
  });

  /**
   * The walk's walk_literal_floats of each run's program (WalkLiteralFloat), by the run's document.
   */
  const walkLiteralFloatsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, base, value } = v(fields.WalkLiteralFloat, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkLiteralFloat, { base, package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ base, package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_literal_integers of each run's program (WalkLiteralInteger), by the run's
   * document.
   */
  const walkLiteralIntegersOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, value } = v(fields.WalkLiteralInteger, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkLiteralInteger, { package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_literal_pairs of each run's program (WalkLiteralPair), by the run's document.
   */
  const walkLiteralPairsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, greatest, least } = v(fields.WalkLiteralPair, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkLiteralPair, { greatest, least, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ greatest, least, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_literal_points of each run's program (WalkLiteralPoint), by the run's document.
   */
  const walkLiteralPointsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, x, y } = v(fields.WalkLiteralPoint, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkLiteralPoint, { package: source, path: document, start, x, y })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path: item, start, x, y });
  });

  /**
   * The walk's walk_literal_texts of each run's program (WalkLiteralText), by the run's document.
   */
  const walkLiteralTextsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, base, value } = v(fields.WalkLiteralText, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkLiteralText, { base, package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ base, package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_names of each run's program (WalkName), by the run's document.
   */
  const walkNamesOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, field, value } = v(fields.WalkName, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkName, { field, package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ field, package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_patterns of each run's program (WalkPattern), by the run's document.
   */
  const walkPatternsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, program } = v(fields.WalkPattern, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkPattern, { package: source, path: document, program, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path: item, program, start });
  });

  /**
   * The walk's walk_refs of each run's program (WalkRef), by the run's document.
   */
  const walkRefsOf = query(delivery)
    .rule((r) => {
      const boundResponseRoots = boundResponseRootsIn(r);
      const roots = boundResponseRoots;
      const {
        package: pkg,
        path: item,
        source,
        document,
        start: first,
        end: last,
      } = v(roots, "root");
      const { start, field, ref } = v(fields.WalkRef, "walk");

      return r
        .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
        .match(fields.WalkRef, { field, package: source, path: document, ref, start })
        .where(r.ge(start, first), r.lt(start, last))
        .find({ field, package: pkg, path: item, ref, start });
    })
    .rule((r) => {
      const boundResponseRoots = boundResponseRootsIn(r);
      const roots = boundResponseRoots;
      const {
        package: pkg,
        path: item,
        source,
        document,
        start: first,
        end: last,
      } = v(roots, "root");
      const { start } = v(fields.WalkNode, "match");
      const { value } = v(fields.Attribute, "pattern");
      const { identifier } = v(fields.ItemVariable, "declared");

      return r
        .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
        .match(fields.WalkNode, {
          kind: "qti-pattern-match",
          package: source,
          path: document,
          start,
        })
        .match(fields.Attribute, {
          name: "pattern",
          package: source,
          path: document,
          start,
          value,
        })
        .match(fields.ItemVariable, { identifier, package: pkg, path: item })
        .where(
          r.ge(start, first),
          r.lt(start, last),
          r.eq(
            value,
            Text.concat(
              Text.concat(Type.literal(DocWalkIdent.fields.identifier, "{"), identifier),
              "}",
            ),
          ),
        )
        .find({
          field: Type.literal(DocWalkRef.fields.field, "pattern"),
          package: pkg,
          path: item,
          ref: identifier,
          start,
        });
    })
    .rule((r) => {
      const boundResponseRoots = boundResponseRootsIn(r);
      const roots = boundResponseRoots;
      const {
        package: pkg,
        path: item,
        source,
        document,
        start: first,
        end: last,
      } = v(roots, "root");
      const { start } = v(fields.WalkNode, "match");
      const { value } = v(fields.Attribute, "pattern");
      const { identifier } = v(fields.ItemRecordVariable, "declared");

      return r
        .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
        .match(fields.WalkNode, {
          kind: "qti-pattern-match",
          package: source,
          path: document,
          start,
        })
        .match(fields.Attribute, {
          name: "pattern",
          package: source,
          path: document,
          start,
          value,
        })
        .match(fields.ItemRecordVariable, { identifier, package: pkg, path: item })
        .where(
          r.ge(start, first),
          r.lt(start, last),
          r.eq(
            value,
            Text.concat(
              Text.concat(Type.literal(DocWalkIdent.fields.identifier, "{"), identifier),
              "}",
            ),
          ),
        )
        .find({
          field: Type.literal(DocWalkRef.fields.field, "pattern"),
          package: pkg,
          path: item,
          ref: identifier,
          start,
        });
    });

  /**
   * The walk's walk_rounds of each run's program (WalkRound), by the run's document.
   */
  const walkRoundsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, mode } = v(fields.WalkRound, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkRound, { mode, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ mode, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_texts of each run's program (WalkText), by the run's document.
   */
  const walkTextsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, caseSensitive, substring } = v(fields.WalkText, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkText, {
        caseSensitive,
        package: source,
        path: document,
        start,
        substring,
      })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ case_sensitive: caseSensitive, package: pkg, path: item, start, substring });
  });

  /**
   * The graded items' declarations' nodes of the kinds the machine reads, as the package's
   * publication stores them (DeclarationElement).
   */
  const declarationNodesOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, end, parent, kind } = v(fields.DeclarationElement, "node");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclarationElement, { end, kind, package: pkg, parent, path: item, start })
      .find({ end, kind, package: pkg, parent, path: item, start });
  });

  /**
   * Their attributes the machine reads (DeclarationAttribute).
   */
  const declarationAttributesOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, name, value } = v(fields.DeclarationAttribute, "attribute");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclarationAttribute, { name, package: pkg, path: item, start, value })
      .find({ name, package: pkg, path: item, start, value });
  });

  /**
   * Each qti-value's string value (DeclarationValueText).
   */
  const declarationTextsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, text } = v(fields.DeclarationValueText, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclarationValueText, { package: pkg, path: item, start, text })
      .find({ package: pkg, path: item, start, text });
  });

  /**
   * The graded items' mappings, by their responses, their defaults and bounds parsed
   * (DeclaredMapping).
   */
  const mappingsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { identifier, dflt, lower, upper } = v(fields.DeclaredMapping, "mapping");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredMapping, { dflt, identifier, lower, package: pkg, path: item, upper })
      .find({ dflt, identifier, lower, package: pkg, path: item, upper });
  });

  /**
   * Their area mappings (DeclaredAreaMapping).
   */
  const areaMappingsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { identifier, dflt, lower, upper } = v(fields.DeclaredAreaMapping, "mapping");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredAreaMapping, {
        dflt,
        identifier,
        lower,
        package: pkg,
        path: item,
        upper,
      })
      .find({ dflt, identifier, lower, package: pkg, path: item, upper });
  });

  /**
   * Their map entries, each by its element's start, its case sensitivity and mapped value parsed
   * (DeclaredMapEntry).
   */
  const mapEntriesOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, identifier, caseSensitive, value } = v(fields.DeclaredMapEntry, "entry");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredMapEntry, {
        caseSensitive,
        identifier,
        package: pkg,
        path: item,
        start,
        value,
      })
      .find({
        case_sensitive: caseSensitive,
        identifier,
        package: pkg,
        path: item,
        start,
        value,
      });
  });

  /**
   * Their area map entries, each its area's kind and mapped value (DeclaredAreaEntry).
   */
  const areaMapEntriesOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, identifier, kind, value } = v(fields.DeclaredAreaEntry, "entry");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredAreaEntry, {
        identifier,
        kind,
        package: pkg,
        path: item,
        start,
        value,
      })
      .find({ identifier, kind, package: pkg, path: item, start, value });
  });

  /**
   * Each area map entry's coordinates, by its place (DeclaredAreaCoord).
   */
  const areaCoordsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, place, c } = v(fields.DeclaredAreaCoord, "coordinate");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredAreaCoord, { c, package: pkg, path: item, place, start })
      .find({ c, package: pkg, path: item, place, start });
  });

  /**
   * Their lookup tables, by their outcomes, each its kind (DeclaredLookup).
   */
  const lookupsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, identifier, kind } = v(fields.DeclaredLookup, "table");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredLookup, { identifier, kind, package: pkg, path: item, start })
      .find({ identifier, kind, package: pkg, path: item, start });
  });

  /**
   * Their match table entries, each its source (DeclaredMatchEntry).
   */
  const matchEntriesOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, identifier, source } = v(fields.DeclaredMatchEntry, "entry");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredMatchEntry, { identifier, package: pkg, path: item, source, start })
      .find({ identifier, package: pkg, path: item, source, start });
  });

  /**
   * Their interpolation table entries, each its source and whether it includes the boundary
   * (DeclaredInterpolationEntry).
   */
  const interpolationEntriesOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, identifier, source, boundary } = v(fields.DeclaredInterpolationEntry, "entry");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredInterpolationEntry, {
        boundary,
        identifier,
        package: pkg,
        path: item,
        source,
        start,
      })
      .find({ boundary, identifier, package: pkg, path: item, source, start });
  });

  /**
   * Each map key, table entry's target and table's default of a text base type, typed
   * (DeclaredValueText).
   */
  const valueTextsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, base, value } = v(fields.DeclaredValueText, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredValueText, { base, package: pkg, path: item, start, value })
      .find({ base, package: pkg, path: item, start, value });
  });

  /**
   * Each of an integer base type (DeclaredValueInteger).
   */
  const valueIntegersOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, value } = v(fields.DeclaredValueInteger, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredValueInteger, { package: pkg, path: item, start, value })
      .find({ package: pkg, path: item, start, value });
  });

  /**
   * Each of a float or duration base type (DeclaredValueFloat).
   */
  const valueFloatsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, base, value } = v(fields.DeclaredValueFloat, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredValueFloat, { base, package: pkg, path: item, start, value })
      .find({ base, package: pkg, path: item, start, value });
  });

  /**
   * Each of the boolean base type (DeclaredValueBoolean).
   */
  const valueBooleansOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, value } = v(fields.DeclaredValueBoolean, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredValueBoolean, { package: pkg, path: item, start, value })
      .find({ package: pkg, path: item, start, value });
  });

  /**
   * Each of the pair base type (DeclaredValuePair).
   */
  const valuePairsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, least, greatest } = v(fields.DeclaredValuePair, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredValuePair, { greatest, least, package: pkg, path: item, start })
      .find({ greatest, least, package: pkg, path: item, start });
  });

  /**
   * Each of the directed pair base type (DeclaredValueDirectedPair).
   */
  const valueDirectedPairsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, source, target } = v(fields.DeclaredValueDirectedPair, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredValueDirectedPair, {
        package: pkg,
        path: item,
        source,
        start,
        target,
      })
      .find({ package: pkg, path: item, source, start, target });
  });

  /**
   * Each of the point base type (DeclaredValuePoint).
   */
  const valuePointsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, x, y } = v(fields.DeclaredValuePoint, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredValuePoint, { package: pkg, path: item, start, x, y })
      .find({ package: pkg, path: item, start, x, y });
  });

  /**
   * Each variable the graded items' runs hold and the kind of declaration it is of: its declared
   * variables and its built-ins, as the ledger stores them (SessionVariableName), each kind by the
   * machine's token (VariableKindToken).
   */
  const variableKindsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { identifier, declarationKind } = v(fields.SessionVariableName, "variable");
    const { token: kind } = v(fields.VariableKindToken, "kind");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.SessionVariableName, {
        declarationKind,
        identifier,
        package: pkg,
        path: item,
      })
      .match(fields.VariableKindToken, { declarationKind, token: kind })
      .find({ identifier, kind, package: pkg, path: item });
  });

  /**
   * The session's last attempt processed before this one, by its instant: whose completionStatus
   * this one starts from ("It remains with this value for the duration of the item session unless
   * set to a different value", info §2.2.2.3).
   */
  const previousOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
    const { at: earlier } = v(fields.ProcessedAttempt, "earlier");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.ProcessedAttempt, { at: earlier, child, n, package: pkg, path })
      .where(r.lt(earlier, at))
      .find({ child, n, package: pkg, path, previous: r.max(earlier), stage });
  });
  const boundPreviousIn = (r: Rule<DeliveryLevel>) => previousOf.bind(bySession(r));

  /**
   * The session's last attempt processed before this one, where its item is adaptive (pantry's
   * ItemMode): whose outcomes this one starts from, each declared outcome given held `value` with
   * its values then, a NULL one with none ("For Adaptive Items the outcome variables retain the
   * values that were assigned to them during the previous invocation of response processing", info
   * §2.2.2.3). A non-adaptive item's outcomes start at their defaults.
   */
  const retainedOf = query(delivery).rule((r) => {
    const boundPrevious = boundPreviousIn(r);
    const previous = boundPrevious;
    const { child, package: pkg, path, n, stage, previous: at } = v(previous, "previous");

    return r
      .match(previous, { child, n, package: pkg, path, previous: at, stage })
      .match(fields.ItemMode, { adaptive: true, package: pkg, path })
      .find({ child, n, package: pkg, path, previous: at, stage });
  });
  const boundRetainedIn = (r: Rule<DeliveryLevel>) => retainedOf.bind(bySession(r));

  /**
   * The attempt's ordinal among its session's attempts, from 1: its numAttempts (§2.2.2.2: "the
   * number of attempts ... increases by 1 at the start of each attempt").
   */
  const ordinalsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
    const { at: earlier } = v(fields.Attempt, "earlier");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.Attempt, { at: earlier, child, n, package: pkg, path })
      .where(r.le(earlier, at))
      .find({ attempts: r.count(), child, package: pkg, path, stage });
  });
  const boundOrdinalsIn = (r: Rule<DeliveryLevel>) => ordinalsOf.bind(bySession(r));

  /**
   * The run of the attempt: its key (child, package, path, stage), the seed its session draws under
   * (SessionSeed, its take's), the label of its ordinal, and whether it submitted every response at
   * its default (`defaulted`, which the machine reads to give no declared response a header). A run
   * is `defaulted` where its attempt submitted every response at its default (DefaultSubmission,
   * Table 7.19.6), so the run starts each at its default in force.
   */
  const runsOf = query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const boundOrdinals = boundOrdinalsIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const ordinal = boundOrdinals;
      const { attempts } = v(ordinal, "ordinal");
      const { seed } = v(fields.SessionSeed, "seed");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .where(r.not(fields.DefaultSubmission, { at, child, n, package: pkg, path }))
        .match(ordinal, { attempts, child, package: pkg, path, stage })
        .match(fields.SessionSeed, { child, package: pkg, path, seed, stage })
        .find({
          child,
          defaulted: Type.literal(DocumentRun.fields.defaulted, false),
          label: Fn.call(responseLabel, { attempts }),
          package: pkg,
          path,
          seed: Fn.call(seedStreamKey, { seed }),
          stage,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const boundOrdinals = boundOrdinalsIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const ordinal = boundOrdinals;
      const { attempts } = v(ordinal, "ordinal");
      const { seed } = v(fields.SessionSeed, "seed");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.DefaultSubmission, { at, child, n, package: pkg, path })
        .match(ordinal, { attempts, child, package: pkg, path, stage })
        .match(fields.SessionSeed, { child, package: pkg, path, seed, stage })
        .find({
          child,
          defaulted: Type.literal(DocumentRun.fields.defaulted, true),
          label: Fn.call(responseLabel, { attempts }),
          package: pkg,
          path,
          seed: Fn.call(seedStreamKey, { seed }),
          stage,
        });
    });

  /**
   * The variables the attempt's run is given by its session's own record, each a header that may
   * hold no value: the previous attempt's completionStatus, and each value the session's template
   * processing set, held as the rule that set it says. The machine gives every declared response
   * and numAttempts a header itself, and reads each variable's kind, cardinality and base type from
   * the run's declarations (`values_of`).
   */
  const varsOf = query(delivery)
    .rule((r) => {
      const boundPrevious = boundPreviousIn(r);
      const previous = boundPrevious;
      const { child, package: pkg, path, stage } = v(previous, "previous");

      return r.match(previous, { child, package: pkg, path, stage }).find({
        child,
        holds: Type.literal(DocGiven.fields.holds, "value"),
        identifier: Type.literal(DocGiven.fields.identifier, "completionStatus"),
        package: pkg,
        path,
        stage,
      });
    })
    .rule((r) => {
      const boundRetained = boundRetainedIn(r);
      const retained = boundRetained;
      const { child, package: pkg, path, stage } = v(retained, "retained");
      const { identifier } = v(fields.ItemVariable, "outcome");

      return r
        .match(retained, { child, package: pkg, path, stage })
        .match(fields.ItemVariable, {
          declarationKind: "qti-outcome-declaration",
          identifier,
          package: pkg,
          path,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const boundRetained = boundRetainedIn(r);
      const retained = boundRetained;
      const { child, package: pkg, path, stage } = v(retained, "retained");
      const { identifier } = v(fields.ItemRecordVariable, "outcome");

      return r
        .match(retained, { child, package: pkg, path, stage })
        .match(fields.ItemRecordVariable, {
          declarationKind: "qti-outcome-declaration",
          identifier,
          package: pkg,
          path,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable } = v(fields.ItemSessionValue, "set");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValue, {
          child,
          kind: "template",
          package: pkg,
          path,
          stage,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable } = v(fields.ItemSessionValue, "set");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValue, {
          child,
          kind: "correct",
          package: pkg,
          path,
          stage,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable } = v(fields.ItemSessionValue, "set");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValue, {
          child,
          kind: "default",
          package: pkg,
          path,
          stage,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "default"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    });

  /**
   * Each application of the graded attempt that has its evaluation (OperatorEvaluation), replied or
   * declined, by the run key, at the start of the application's operator: what the machine reads as
   * evaluated, so it demands no application twice and a declined one's value is NULL.
   */
  const evaluationsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
    const { operator } = v(fields.OperatorEvaluation, "evaluation");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.OperatorEvaluation, { at, child, n, operator, package: pkg, path })
      .find({ child, package: pkg, path, stage, start: operator });
  });

  /**
   * The instant of each rubric group's latest person's value at the graded attempt
   * (HumanOperatorValue, append-only, "the latest the one in force"), by the run key and the
   * group's rubric.
   */
  const humanLatestOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
    const { rubric, asserted } = v(fields.HumanOperatorValue, "person");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.HumanOperatorValue, { asserted, at, child, n, package: pkg, path, rubric })
      .find({ at, child, latest: r.max(asserted), n, package: pkg, path, rubric, stage });
  });
  const boundHumanLatestIn = (r: Rule<DeliveryLevel>) => humanLatestOf.bind(bySession(r));

  /**
   * Each person's value in force of a rubric group of the graded attempt, by the run key and the
   * group's rubric: what the grader reads in place of each of the group's draws, where the
   * attempt's run asked a person for it (HumanDemand).
   */
  const humansOf = query(delivery).rule((r) => {
    const boundHumanLatest = boundHumanLatestIn(r);
    const latest = boundHumanLatest;
    const {
      child,
      package: pkg,
      path,
      n,
      stage,
      at,
      rubric,
      latest: asserted,
    } = v(latest, "latest");
    const { score } = v(fields.HumanOperatorValue, "inForce");

    return r
      .match(latest, { at, child, latest: asserted, n, package: pkg, path, rubric, stage })
      .match(fields.HumanOperatorValue, {
        asserted,
        at,
        child,
        n,
        package: pkg,
        path,
        rubric,
        score,
      })
      .find({ child, package: pkg, path, rubric, score, stage });
  });

  /**
   * The feedback a person gave beside a rubric group's value in force (HumanOperatorFeedback, which
   * holds none for an empty one), at that value's own instant, by the run key and the group's
   * rubric: the `feedback` field of the record the grader reads in place of the group's draws, as a
   * reply's feedback is.
   */
  const humanFeedbacksOf = query(delivery).rule((r) => {
    const boundHumanLatest = boundHumanLatestIn(r);
    const latest = boundHumanLatest;
    const {
      child,
      package: pkg,
      path,
      n,
      stage,
      at,
      rubric,
      latest: asserted,
    } = v(latest, "latestFeedback");
    const { feedback } = v(fields.HumanOperatorFeedback, "feedbackInForce");

    return r
      .match(latest, { at, child, latest: asserted, n, package: pkg, path, rubric, stage })
      .match(fields.HumanOperatorFeedback, {
        asserted,
        at,
        child,
        feedback,
        n,
        package: pkg,
        path,
        rubric,
      })
      .find({ child, feedback, package: pkg, path, rubric, stage });
  });

  /**
   * Each reply field a machine gave an application of the graded attempt, by the run key, at the
   * start of the application's operator, a cell of the field's base type: the score `rubric-score`
   * reads (OperatorReply), a float, and the feedback its reply gave (OperatorFeedback, which holds
   * none for an empty one), a string. A decline, or a request with no reply yet, gives none, and
   * the gradable gate holds a pending one back.
   */
  const repliesOf = query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { operator, score } = v(fields.OperatorReply, "reply");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.OperatorReply, { at, child, n, operator, package: pkg, path, score })
        .find({
          child,
          field: Type.literal(DocReply.fields.field, "score"),
          package: pkg,
          path,
          stage,
          start: operator,
          value: QtiValue.make("float", { value: score }),
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { operator, feedback } = v(fields.OperatorFeedback, "feedback");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.OperatorFeedback, { at, child, feedback, n, operator, package: pkg, path })
        .find({
          child,
          field: Type.literal(DocReply.fields.field, "feedback"),
          package: pkg,
          path,
          stage,
          start: operator,
          value: QtiValue.make("string", { value: feedback }),
        });
    });

  /**
   * The registry's table bindings (RegistryBinding): content, the same rows for every run, each
   * closed id by its name (OperatorClassToken, TableRoleToken, RegistryTableName).
   */
  const tableBindingsOf = query(delivery).rule((r) => {
    const { class: operatorClass, place, role, table } = v(fields.RegistryBinding, "binding");
    const { token: classToken } = v(fields.OperatorClassToken, "bindingClass");
    const { token: roleToken } = v(fields.TableRoleToken, "bindingRole");
    const { name: identifier } = v(fields.RegistryTableName, "bindingTable");

    return r
      .match(fields.RegistryBinding, { class: operatorClass, place, role, table })
      .match(fields.OperatorClassToken, { class: operatorClass, token: classToken })
      .match(fields.TableRoleToken, { role, token: roleToken })
      .match(fields.RegistryTableName, { name: identifier, table })
      .find({ class: classToken, identifier, place, role: roleToken });
  });

  /**
   * Every entry of the registry's tables (RegistryEntry), maps' and lists' alike, by its table's
   * name and its key's text.
   */
  const tableEntriesOf = query(delivery).rule((r) => {
    const { key, place, table } = v(fields.RegistryEntry, "entry");
    const { name: identifier } = v(fields.RegistryTableName, "entryTable");
    const { text } = v(fields.RegistryWordText, "entryKey");

    return r
      .match(fields.RegistryEntry, { key, place, table })
      .match(fields.RegistryTableName, { name: identifier, table })
      .match(fields.RegistryWordText, { key, text })
      .find({ identifier, key: text, place });
  });

  /**
   * Each map table's value of each of its keys (RegistryValue), by its table's name and its key's
   * text.
   */
  const tableValuesOf = query(delivery).rule((r) => {
    const { key, table, value } = v(fields.RegistryValue, "value");
    const { name: identifier } = v(fields.RegistryTableName, "valueTable");
    const { text } = v(fields.RegistryWordText, "valueKey");

    return r
      .match(fields.RegistryValue, { key, table, value })
      .match(fields.RegistryTableName, { name: identifier, table })
      .match(fields.RegistryWordText, { key, text })
      .find({ identifier, key: text, value });
  });

  /**
   * The attempt's values that cross as `doc_singles` rows: its snapshot's, its session's template
   * values and an adaptive item's outcomes after its previous attempt.
   */
  const singlesOf = query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { variable, value } = v(fields.SnapshotSingle, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.SnapshotSingle, { at, child, n, package: pkg, path, value, variable })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value } = v(fields.ItemSessionValueSingle, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueSingle, {
          child,
          kind: "template",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value } = v(fields.ItemSessionValueSingle, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueSingle, {
          child,
          kind: "correct",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value } = v(fields.ItemSessionValueSingle, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueSingle, {
          child,
          kind: "default",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "default"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundOrdinals = boundOrdinalsIn(r);
      const ordinal = boundOrdinals;
      const { child, package: pkg, path, stage, attempts } = v(ordinal, "ordinal");

      return r.match(ordinal, { attempts, child, package: pkg, path, stage }).find({
        child,
        holds: Type.literal(DocGiven.fields.holds, "value"),
        identifier: Type.literal(DocGiven.fields.identifier, "numAttempts"),
        package: pkg,
        path,
        stage,
        value: QtiValue.make("integer", { value: Type.cast(attempts, QtiInteger) }),
      });
    })
    .rule((r) => {
      const boundPrevious = boundPreviousIn(r);
      const previous = boundPrevious;
      const { child, package: pkg, path, n, stage, previous: at } = v(previous, "previous");
      const { completionStatus } = v(fields.ProcessedAttempt, "previousStatus");
      const { token } = v(fields.CompletionStatusToken, "previousToken");

      return r
        .match(previous, { child, n, package: pkg, path, previous: at, stage })
        .match(fields.ProcessedAttempt, { at, child, completionStatus, n, package: pkg, path })
        .match(fields.CompletionStatusToken, { status: completionStatus, token })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: Type.literal(DocGiven.fields.identifier, "completionStatus"),
          package: pkg,
          path,
          stage,
          value: QtiValue.make("identifier", { value: token }),
        });
    })
    .rule((r) => {
      const boundRetained = boundRetainedIn(r);
      const retained = boundRetained;
      const { child, package: pkg, path, n, stage, previous: at } = v(retained, "retained");
      const { variable, value } = v(fields.SnapshotSingle, "value");

      return r
        .match(retained, { child, n, package: pkg, path, previous: at, stage })
        .match(fields.ItemVariable, {
          declarationKind: "qti-outcome-declaration",
          identifier: variable,
          package: pkg,
          path,
        })
        .match(fields.SnapshotSingle, { at, child, n, package: pkg, path, value, variable })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    });

  /**
   * The attempt's values that cross as `doc_multiples` rows: its snapshot's, its session's template
   * values and an adaptive item's outcomes after its previous attempt.
   */
  const multiplesOf = query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { variable, value, count } = v(fields.SnapshotMultiple, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.SnapshotMultiple, {
          at,
          child,
          count,
          n,
          package: pkg,
          path,
          value,
          variable,
        })
        .find({
          child,
          count,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value, count } = v(fields.ItemSessionValueMultiple, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueMultiple, {
          child,
          count,
          kind: "template",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          count,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value, count } = v(fields.ItemSessionValueMultiple, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueMultiple, {
          child,
          count,
          kind: "correct",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          count,
          holds: Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value, count } = v(fields.ItemSessionValueMultiple, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueMultiple, {
          child,
          count,
          kind: "default",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          count,
          holds: Type.literal(DocGiven.fields.holds, "default"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundRetained = boundRetainedIn(r);
      const retained = boundRetained;
      const { child, package: pkg, path, n, stage, previous: at } = v(retained, "retained");
      const { variable, value, count } = v(fields.SnapshotMultiple, "value");

      return r
        .match(retained, { child, n, package: pkg, path, previous: at, stage })
        .match(fields.ItemVariable, {
          declarationKind: "qti-outcome-declaration",
          identifier: variable,
          package: pkg,
          path,
        })
        .match(fields.SnapshotMultiple, {
          at,
          child,
          count,
          n,
          package: pkg,
          path,
          value,
          variable,
        })
        .find({
          child,
          count,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    });

  /**
   * The attempt's values that cross as `doc_ordereds` rows: its snapshot's, its session's template
   * values and an adaptive item's outcomes after its previous attempt.
   */
  const orderedsOf = query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { variable, value, place } = v(fields.SnapshotOrdered, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.SnapshotOrdered, {
          at,
          child,
          n,
          package: pkg,
          path,
          place,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value, place } = v(fields.ItemSessionValueOrdered, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueOrdered, {
          child,
          kind: "template",
          package: pkg,
          path,
          place,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value, place } = v(fields.ItemSessionValueOrdered, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueOrdered, {
          child,
          kind: "correct",
          package: pkg,
          path,
          place,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value, place } = v(fields.ItemSessionValueOrdered, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueOrdered, {
          child,
          kind: "default",
          package: pkg,
          path,
          place,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "default"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundRetained = boundRetainedIn(r);
      const retained = boundRetained;
      const { child, package: pkg, path, n, stage, previous: at } = v(retained, "retained");
      const { variable, value, place } = v(fields.SnapshotOrdered, "value");

      return r
        .match(retained, { child, n, package: pkg, path, previous: at, stage })
        .match(fields.ItemVariable, {
          declarationKind: "qti-outcome-declaration",
          identifier: variable,
          package: pkg,
          path,
        })
        .match(fields.SnapshotOrdered, {
          at,
          child,
          n,
          package: pkg,
          path,
          place,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    });

  /**
   * The attempt's values that cross as `doc_fields` rows: its snapshot's, its session's template
   * values and an adaptive item's outcomes after its previous attempt.
   */
  const recordsOf = query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { variable, value, field } = v(fields.SnapshotRecord, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.SnapshotRecord, {
          at,
          child,
          field,
          n,
          package: pkg,
          path,
          value,
          variable,
        })
        .find({
          child,
          field,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundRetained = boundRetainedIn(r);
      const retained = boundRetained;
      const { child, package: pkg, path, n, stage, previous: at } = v(retained, "retained");
      const { variable, value, field } = v(fields.SnapshotRecord, "value");

      return r
        .match(retained, { child, n, package: pkg, path, previous: at, stage })
        .match(fields.ItemRecordVariable, {
          declarationKind: "qti-outcome-declaration",
          identifier: variable,
          package: pkg,
          path,
        })
        .match(fields.SnapshotRecord, {
          at,
          child,
          field,
          n,
          package: pkg,
          path,
          value,
          variable,
        })
        .find({
          child,
          field,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    });

  return {
    area_coords: areaCoordsOf,
    area_entries: areaMapEntriesOf,
    area_mappings: areaMappingsOf,
    declaration_attributes: declarationAttributesOf,
    declaration_texts: declarationTextsOf,
    declarations: declarationNodesOf,
    evaluations: evaluationsOf,
    fields: recordsOf,
    gradable: gradableOf,
    human_feedbacks: humanFeedbacksOf,
    humans: humansOf,
    interpolation_entries: interpolationEntriesOf,
    kinds: variableKindsOf,
    lookups: lookupsOf,
    map_entries: mapEntriesOf,
    mappings: mappingsOf,
    match_entries: matchEntriesOf,
    multiples: multiplesOf,
    ordereds: orderedsOf,
    programs: programNodesOf,
    replies: repliesOf,
    runs: runsOf,
    singles: singlesOf,
    table_bindings: tableBindingsOf,
    table_entries: tableEntriesOf,
    table_values: tableValuesOf,
    value_booleans: valueBooleansOf,
    value_directed_pairs: valueDirectedPairsOf,
    value_floats: valueFloatsOf,
    value_integers: valueIntegersOf,
    value_pairs: valuePairsOf,
    value_points: valuePointsOf,
    value_texts: valueTextsOf,
    vars: varsOf,
    walk_areas: walkAreasOf,
    walk_categories: walkCategoriesOf,
    walk_coords: walkCoordsOf,
    walk_customs: walkCustomsOf,
    walk_equals: walkEqualsOf,
    walk_filters: walkFiltersOf,
    walk_floats: walkFloatsOf,
    walk_idents: walkIdentsOf,
    walk_integers: walkIntegersOf,
    walk_literal_booleans: walkLiteralBooleansOf,
    walk_literal_directed_pairs: walkLiteralDirectedPairsOf,
    walk_literal_floats: walkLiteralFloatsOf,
    walk_literal_integers: walkLiteralIntegersOf,
    walk_literal_pairs: walkLiteralPairsOf,
    walk_literal_points: walkLiteralPointsOf,
    walk_literal_texts: walkLiteralTextsOf,
    walk_names: walkNamesOf,
    walk_patterns: walkPatternsOf,
    walk_refs: walkRefsOf,
    walk_rounds: walkRoundsOf,
    walk_texts: walkTextsOf,
  } as const;
};

/**
 * The arguments of response admission (`#ledger/grading.ts` admissionOf, canonical admission.sql's
 * `admission_of`, every argument bound by name) over the item session a call answers by its key,
 * `child`, `package`, `path` and `n` (recordAttempt's parameters); its stage is the session's own:
 * the item's body as pantry stores it, its element nodes and the attributes admission reads; its
 * declarations; and the values, as gradeArgumentsOf's readers read them: the posted responses, each
 * cardinality's rows from the call's parameter list of its name (`singles`, `multiples`,
 * `ordereds`, `fields`), every declared response a variable, NULL where none is posted; and the
 * values in force (QTI 3.0.1 §7.19.7: the record the attempt starts from), the latest attempt's
 * outcomes, singles in force, and its completion status, once its response processing ran, adaptive
 * or not, and the session's template values, correct responses and defaults. Each reader is a query
 * a rule binds to its own parameters, since the posted lists are relation parameters
 * (`answerAdmissionOf`).
 */
export const admissionArgumentsOf = (delivery: DeliveryLevel) => {
  const fields = delivery.relations;

  /**
   * The call's parameters that name the answered item session.
   */
  const answeredKey = {
    child: param("child", LearnerId),
    n: param("n", fields.Attempt.fields.n),
    package: param("package", fields.ItemSession.fields.package),
    path: param("path", fields.ItemSession.fields.path),
  } as const;

  /**
   * The item session the call answers: the child's, at the place the call names, with the stage
   * that holds it.
   */
  const answeredOf = query(delivery).rule((r) => {
    const { stage } = v(fields.ItemSession, "answered");

    return r
      .match(fields.ItemSession, {
        child: answeredKey.child,
        n: answeredKey.n,
        package: answeredKey.package,
        path: answeredKey.path,
        stage,
      })
      .find({
        child: answeredKey.child,
        n: answeredKey.n,
        package: answeredKey.package,
        path: answeredKey.path,
        stage,
      });
  });
  const answered = answeredOf.bind(answeredKey);

  /**
   * The answered session's latest attempt before the call, whose outcomes and completion status are
   * the values in force, once its response processing ran.
   */
  const latestAtOf = query(delivery).rule((r) => {
    const { child, package: pkg, path, n, stage } = v(answered, "answered");
    const { at } = v(fields.Attempt, "attempt");

    return r
      .match(answered, { child, n, package: pkg, path, stage })
      .match(fields.Attempt, { at, child, n, package: pkg, path })
      .find({ child, latest: r.max(at), n, package: pkg, path, stage });
  });
  const latestAt = latestAtOf.bind(answeredKey);
  const latestOf = query(delivery).rule((r) => {
    const { child, package: pkg, path, n, stage, latest: at } = v(latestAt, "latest");

    return r
      .match(latestAt, { child, latest: at, n, package: pkg, path, stage })
      .find({ at, child, n, package: pkg, path, stage });
  });
  const boundLatest = latestOf.bind(answeredKey);

  /**
   * The answered session, by its key: the one item session the values in force are read over
   * (`valuesInForce`, each bound to it alone).
   */
  const latestSessionOf = query(delivery).rule((r) => {
    const { child, package: pkg, path, n } = v(boundLatest, "latestSession");

    return r
      .match(boundLatest, { child, n, package: pkg, path })
      .find({ child, n, package: pkg, path });
  });
  const latestSession = latestSessionOf.bind(answeredKey);
  const valuesInForce = valuesInForceOf(delivery);
  const processedOf = query(delivery).rule((r) => {
    const { child, package: pkg, path, n, stage, at } = v(boundLatest, "attempt");

    return r
      .match(boundLatest, { at, child, n, package: pkg, path, stage })
      .match(fields.ProcessedAttempt, { at, child, n, package: pkg, path })
      .find({ child, package: pkg, path, stage });
  });
  const processed = processedOf.bind(answeredKey);

  /**
   * The item body's element nodes, its `qti-item-body` among them, each kind by its name, as the
   * package's publication stores them (`ItemBodyElement`).
   */
  const body = query(delivery).rule((r) => {
    const { package: pkg, path } = v(answered, "answered");
    const { start, end, parent, kind } = v(fields.ItemBodyElement, "bodyNode");

    return r
      .match(answered, { package: pkg, path })
      .match(fields.ItemBodyElement, { end, kind, package: pkg, parent, path, start })
      .find({ end, kind, package: pkg, parent, path, start });
  });

  /**
   * The attributes of the body's elements admission reads, as the package's publication stores
   * them (`ItemBodyAttribute`).
   */
  const bodyAttributes = query(delivery).rule((r) => {
    const { package: pkg, path } = v(answered, "answered");
    const { start, name, value } = v(fields.ItemBodyAttribute, "attribute");

    return r
      .match(answered, { package: pkg, path })
      .match(fields.ItemBodyAttribute, { name, package: pkg, path, start, value })
      .find({ name, package: pkg, path, start, value });
  });

  /**
   * The run admission judges: the answered session, by its run key (child, package, path, stage),
   * under the validate-responses its session control states (QTI 3.0.1 §7.19.7), a fact of the run:
   * the caller's to state, one evaluation per statement for each setting.
   */
  const runsOf = (validate: boolean) =>
    query(delivery).rule((r) => {
      const { child, package: pkg, path, stage } = v(answered, "answered");

      return r.match(answered, { child, package: pkg, path, stage }).find({
        child,
        package: pkg,
        path,
        stage,
        validate: Type.literal(AdmissionRun.fields.validate, validate),
      });
    });

  /**
   * The item's declarations, their attributes the machine reads, each `qti-value`'s string
   * value and its variables' kinds, as the grading statement reads them.
   */
  const declarations = query(delivery).rule((r) => {
    const { package: pkg, path: item } = v(answered, "answered");
    const { start, end, parent, kind } = v(fields.DeclarationElement, "node");

    return r
      .match(answered, { package: pkg, path: item })
      .match(fields.DeclarationElement, { end, kind, package: pkg, parent, path: item, start })
      .find({ end, kind, package: pkg, parent, path: item, start });
  });

  const declarationAttributes = query(delivery).rule((r) => {
    const { package: pkg, path: item } = v(answered, "answered");
    const { start, name, value } = v(fields.DeclarationAttribute, "attribute");

    return r
      .match(answered, { package: pkg, path: item })
      .match(fields.DeclarationAttribute, { name, package: pkg, path: item, start, value })
      .find({ name, package: pkg, path: item, start, value });
  });

  const declarationTexts = query(delivery).rule((r) => {
    const { package: pkg, path: item } = v(answered, "answered");
    const { start, text } = v(fields.DeclarationValueText, "value");

    return r
      .match(answered, { package: pkg, path: item })
      .match(fields.DeclarationValueText, { package: pkg, path: item, start, text })
      .find({ package: pkg, path: item, start, text });
  });

  const kinds = query(delivery).rule((r) => {
    const { package: pkg, path: item } = v(answered, "answered");
    const { identifier, declarationKind } = v(fields.SessionVariableName, "variable");
    const { token: kind } = v(fields.VariableKindToken, "kind");

    return r
      .match(answered, { package: pkg, path: item })
      .match(fields.SessionVariableName, {
        declarationKind,
        identifier,
        package: pkg,
        path: item,
      })
      .match(fields.VariableKindToken, { declarationKind, token: kind })
      .find({ identifier, kind, package: pkg, path: item });
  });

  /**
   * The variables given by the session's own record, each a header that may hold no value: each
   * declared outcome and completionStatus, once the latest attempt's response processing ran; and
   * each value the session's template processing set. The machine gives every declared response a
   * header itself (`values_of`).
   */
  const vars = query(delivery)
    .rule((r) => {
      const { child, package: pkg, path, stage } = v(processed, "processed");
      const { identifier } = v(fields.ItemVariable, "outcome");

      return r
        .match(processed, { child, package: pkg, path, stage })
        .match(fields.ItemVariable, {
          declarationKind: "qti-outcome-declaration",
          identifier,
          package: pkg,
          path,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = v(processed, "processed");
      const { identifier } = v(fields.ItemRecordVariable, "outcome");

      return r
        .match(processed, { child, package: pkg, path, stage })
        .match(fields.ItemRecordVariable, {
          declarationKind: "qti-outcome-declaration",
          identifier,
          package: pkg,
          path,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = v(processed, "processed");

      return r.match(processed, { child, package: pkg, path, stage }).find({
        child,
        holds: Type.literal(DocGiven.fields.holds, "value"),
        identifier: Type.literal(DocGiven.fields.identifier, "completionStatus"),
        package: pkg,
        path,
        stage,
      });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const { variable } = v(fields.ItemSessionValue, "set");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValue, {
          child,
          kind: "template",
          package: pkg,
          path,
          stage,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const { variable } = v(fields.ItemSessionValue, "set");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValue, {
          child,
          kind: "correct",
          package: pkg,
          path,
          stage,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const { variable } = v(fields.ItemSessionValue, "set");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValue, {
          child,
          kind: "default",
          package: pkg,
          path,
          stage,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "default"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    });

  /**
   * The values that cross as `doc_singles` rows: the posted responses, the latest attempt's
   * outcomes in force and the session's template values.
   */
  const singles = query(delivery)
    .rule((r) => {
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const given = r.relation("singles", {
        value: fields.SnapshotSingle.fields.value,
        variable: fields.SnapshotSingle.fields.variable,
      });
      const { variable, value } = v(given, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(given, { value, variable })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const attempt = boundLatest;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const inForce = valuesInForce.Single.bind({ sessions: latestSession });
      const { variable, value } = v(inForce, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(inForce, { at, child, n, package: pkg, path, value, variable })
        .match(fields.ItemSessionVariable, {
          declarationKind: "qti-outcome-declaration",
          identifier: variable,
          package: pkg,
          path,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const attempt = boundLatest;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { completionStatus } = v(fields.ProcessedAttempt, "latestStatus");
      const { token } = v(fields.CompletionStatusToken, "latestToken");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.ProcessedAttempt, { at, child, completionStatus, n, package: pkg, path })
        .match(fields.CompletionStatusToken, { status: completionStatus, token })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: Type.literal(DocGiven.fields.identifier, "completionStatus"),
          package: pkg,
          path,
          stage,
          value: QtiValue.make("identifier", { value: token }),
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const { variable, value } = v(fields.ItemSessionValueSingle, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueSingle, {
          child,
          kind: "template",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const { variable, value } = v(fields.ItemSessionValueSingle, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueSingle, {
          child,
          kind: "correct",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const { variable, value } = v(fields.ItemSessionValueSingle, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueSingle, {
          child,
          kind: "default",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "default"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    });

  /**
   * The values that cross as `doc_multiples` rows: the posted responses, the latest attempt's
   * outcomes in force and the session's template values.
   */
  const multiples = query(delivery)
    .rule((r) => {
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const given = r.relation("multiples", {
        count: fields.SnapshotMultiple.fields.count,
        value: fields.SnapshotMultiple.fields.value,
        variable: fields.SnapshotMultiple.fields.variable,
      });
      const { variable, value, count } = v(given, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(given, { count, value, variable })
        .find({
          child,
          count,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const attempt = boundLatest;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { variable, value, count } = v(fields.SnapshotMultiple, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.SnapshotMultiple, {
          at,
          child,
          count,
          n,
          package: pkg,
          path,
          value,
          variable,
        })
        .match(fields.ItemSessionVariable, {
          declarationKind: "qti-outcome-declaration",
          identifier: variable,
          package: pkg,
          path,
        })
        .find({
          child,
          count,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const { variable, value, count } = v(fields.ItemSessionValueMultiple, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueMultiple, {
          child,
          count,
          kind: "template",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          count,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const { variable, value, count } = v(fields.ItemSessionValueMultiple, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueMultiple, {
          child,
          count,
          kind: "correct",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          count,
          holds: Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const { variable, value, count } = v(fields.ItemSessionValueMultiple, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueMultiple, {
          child,
          count,
          kind: "default",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          count,
          holds: Type.literal(DocGiven.fields.holds, "default"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    });

  /**
   * The values that cross as `doc_ordereds` rows: the posted responses, the latest attempt's
   * outcomes in force and the session's template values.
   */
  const ordereds = query(delivery)
    .rule((r) => {
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const given = r.relation("ordereds", {
        place: fields.SnapshotOrdered.fields.place,
        value: fields.SnapshotOrdered.fields.value,
        variable: fields.SnapshotOrdered.fields.variable,
      });
      const { variable, value, place } = v(given, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(given, { place, value, variable })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    })
    .rule((r) => {
      const attempt = boundLatest;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { variable, value, place } = v(fields.SnapshotOrdered, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.SnapshotOrdered, {
          at,
          child,
          n,
          package: pkg,
          path,
          place,
          value,
          variable,
        })
        .match(fields.ItemSessionVariable, {
          declarationKind: "qti-outcome-declaration",
          identifier: variable,
          package: pkg,
          path,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const { variable, value, place } = v(fields.ItemSessionValueOrdered, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueOrdered, {
          child,
          kind: "template",
          package: pkg,
          path,
          place,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const { variable, value, place } = v(fields.ItemSessionValueOrdered, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueOrdered, {
          child,
          kind: "correct",
          package: pkg,
          path,
          place,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const { variable, value, place } = v(fields.ItemSessionValueOrdered, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueOrdered, {
          child,
          kind: "default",
          package: pkg,
          path,
          place,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "default"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    });

  /**
   * The values that cross as `doc_fields` rows: the posted responses, the latest attempt's
   * outcomes in force and the session's template values.
   */
  const records = query(delivery)
    .rule((r) => {
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const given = r.relation("fields", {
        field: fields.SnapshotRecord.fields.field,
        value: fields.SnapshotRecord.fields.value,
        variable: fields.SnapshotRecord.fields.variable,
      });
      const { variable, value, field } = v(given, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(given, { field, value, variable })
        .find({
          child,
          field,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const attempt = boundLatest;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { variable, value, field } = v(fields.SnapshotRecord, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.SnapshotRecord, { at, child, field, n, package: pkg, path, value, variable })
        .match(fields.ItemRecordVariable, {
          declarationKind: "qti-outcome-declaration",
          identifier: variable,
          package: pkg,
          path,
        })
        .find({
          child,
          field,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    });

  return {
    answered: answeredOf,
    body,
    body_attributes: bodyAttributes,
    declaration_attributes: declarationAttributes,
    declaration_texts: declarationTexts,
    declarations,
    fields: records,
    kinds,
    latest: latestOf,
    multiples,
    ordereds,
    runs: runsOf,
    singles,
    vars,
  } as const;
};

/**
 * Response admission of the answer a call posts, over the item session a call answers by its key,
 * `child`, `package`, `path` and `n` (recordAttempt's parameters); its stage is the session's own:
 * admission_of at the call's arguments ({@link admissionArgumentsOf}), each reader bound to the
 * rule's own parameters, so every rule of a statement that reads it reads one evaluation.
 * `validate`, the stage's validate-responses, is the caller's to state, a fact of the run
 * (admission_run): one evaluation per statement for each setting, whichever rules read it.
 * `hiddenIn`, the responses the values in force hide, as the ledger keys a variable: their posted
 * values are not written. The reasons in force are the caller's to read, under the stage's own
 * validate-responses.
 */
export const answerAdmissionOf = (delivery: DeliveryLevel) => {
  const fields = delivery.relations;
  const args = admissionArgumentsOf(delivery);

  /**
   * The call's parameters that name the answered item session, as a rule reads them.
   */
  const keyIn = <S>(r: Rule<S>) => ({
    child: r.param("child", LearnerId),
    n: r.param("n", fields.Attempt.fields.n),
    package: r.param("package", fields.ItemSession.fields.package),
    path: r.param("path", fields.ItemSession.fields.path),
  });

  /**
   * The posted values, one parameter list per cardinality, as the answer's write names them.
   */
  const postedIn = <S>(r: Rule<S>) => ({
    fields: r.relation("fields", {
      field: fields.SnapshotRecord.fields.field,
      value: fields.SnapshotRecord.fields.value,
      variable: fields.SnapshotRecord.fields.variable,
    }),
    multiples: r.relation("multiples", {
      count: fields.SnapshotMultiple.fields.count,
      value: fields.SnapshotMultiple.fields.value,
      variable: fields.SnapshotMultiple.fields.variable,
    }),
    ordereds: r.relation("ordereds", {
      place: fields.SnapshotOrdered.fields.place,
      value: fields.SnapshotOrdered.fields.value,
      variable: fields.SnapshotOrdered.fields.variable,
    }),
    singles: r.relation("singles", {
      value: fields.SnapshotSingle.fields.value,
      variable: fields.SnapshotSingle.fields.variable,
    }),
  });

  /**
   * Admission_of at the call's answer.
   */
  const runIn = <S>(r: Rule<S>, validate: boolean) => {
    const key = keyIn(r);
    const posted = postedIn(r);

    return Fn.row(admissionOf, {
      body: args.body.bind(key),
      body_attributes: args.body_attributes.bind(key),
      declaration_attributes: args.declaration_attributes.bind(key),
      declaration_texts: args.declaration_texts.bind(key),
      declarations: args.declarations.bind(key),
      fields: args.fields.bind({ ...key, fields: posted.fields }),
      kinds: args.kinds.bind(key),
      multiples: args.multiples.bind({ ...key, multiples: posted.multiples }),
      ordereds: args.ordereds.bind({ ...key, ordereds: posted.ordereds }),
      runs: args.runs(validate).bind(key),
      singles: args.singles.bind({ ...key, singles: posted.singles }),
      vars: args.vars.bind(key),
    });
  };

  /**
   * The responses the values in force hide, as the ledger keys a variable: each keeps the session's
   * value, and its posted value is not written (admission_of's `hidden`, which no setting of
   * validate-responses moves).
   */
  const hiddenOf = query(delivery).rule((r) => {
    const { hidden } = runIn(r, false);
    const { response } = v(hidden, "hidden");

    return r.match(hidden, { response }).find({
      variable: response,
    });
  });

  return {
    answeredIn: <S>(r: Rule<S>) => args.answered.bind(keyIn(r)),
    hiddenIn: <S>(r: Rule<S>) => hiddenOf.bind({ ...keyIn(r), ...postedIn(r) }),
    keyIn,
    latestIn: <S>(r: Rule<S>) => args.latest.bind(keyIn(r)),
    postedIn,
    runIn,
  } as const;
};

/**
 * The arguments of response admission (`#ledger/grading.ts` admissionOf, canonical admission.sql's
 * `admission_of`, every argument bound by name) over a test member a call answers by its item ref,
 * `child`, `stage` and `item` (answerTestItem's parameters): the item's body as pantry stores it,
 * its element nodes and the attributes admission reads; its declarations; and the values, as
 * gradeArgumentsOf's readers read them: the posted responses, each cardinality's rows from the
 * call's parameter list of its name (`singles`, `multiples`, `ordereds`, `fields`), every declared
 * response a variable, NULL where none is posted; and the values in force (QTI 3.0.1 §7.19.7: the
 * record the attempt starts from), the latest attempt's outcomes, singles in force, and its
 * completion status, once its response processing ran, adaptive or not, and the session's template
 * values, correct responses and defaults. Each reader is a query a rule binds to its own
 * parameters, since the posted lists are relation parameters (`memberAnswerAdmissionOf`).
 */
export const memberAdmissionArgumentsOf = (delivery: DeliveryLevel) => {
  const fields = delivery.relations;

  /**
   * The call's parameters that name the answered item session.
   */
  const memberKeyIn = (r: Rule<DeliveryLevel>) => ({
    item: r.param("item", fields.Named.fields.identifier),
    sittings: r.relation("sittings", sittingHeading),
  });

  /**
   * The item session the call answers: the sitting's member that the call's item ref names, by its
   * item document.
   */
  const answeredOf = query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const { child: sittingChild, stage: sittingStage } = v(sittings, "subjectSitting");
    const { package: pkg, path: test } = v(fields.TestSession, "answeredSitting");
    const { document } = v(fields.TestMember, "answeredMember");
    const { n } = v(fields.ItemSession, "answeredSession");

    return r
      .match(sittings, { child: sittingChild, stage: sittingStage })
      .match(fields.TestSession, {
        child: sittingChild,
        package: pkg,
        path: test,
        stage: sittingStage,
      })
      .match(fields.TestMember, {
        document,
        item: r.param("item", fields.Named.fields.identifier),
        package: pkg,
        path: test,
      })
      .match(fields.ItemSession, {
        child: sittingChild,
        n,
        package: pkg,
        path: document,
        stage: sittingStage,
      })
      .find({
        child: sittingChild,
        n,
        package: pkg,
        path: document,
        stage: sittingStage,
      });
  });
  const answeredIn = (r: Rule<DeliveryLevel>) => answeredOf.bind(memberKeyIn(r));

  /**
   * The answered session's latest attempt before the call, whose outcomes and completion status are
   * the values in force, once its response processing ran.
   */
  const latestAtOf = query(delivery).rule((r) => {
    const answered = answeredIn(r);
    const { child, package: pkg, path, n, stage } = v(answered, "answered");
    const { at } = v(fields.Attempt, "attempt");

    return r
      .match(answered, { child, n, package: pkg, path, stage })
      .match(fields.Attempt, { at, child, n, package: pkg, path })
      .find({ child, latest: r.max(at), n, package: pkg, path, stage });
  });
  const latestAtIn = (r: Rule<DeliveryLevel>) => latestAtOf.bind(memberKeyIn(r));
  const latestOf = query(delivery).rule((r) => {
    const latestAt = latestAtIn(r);
    const { child, package: pkg, path, n, stage, latest: at } = v(latestAt, "latest");

    return r
      .match(latestAt, { child, latest: at, n, package: pkg, path, stage })
      .find({ at, child, n, package: pkg, path, stage });
  });
  const boundLatestIn = (r: Rule<DeliveryLevel>) => latestOf.bind(memberKeyIn(r));

  /**
   * The answered session, by its key: the one item session the values in force are read over
   * (`valuesInForce`, each bound to it alone).
   */
  const latestSessionOf = query(delivery).rule((r) => {
    const boundLatest = boundLatestIn(r);
    const { child, package: pkg, path, n } = v(boundLatest, "latestSession");

    return r
      .match(boundLatest, { child, n, package: pkg, path })
      .find({ child, n, package: pkg, path });
  });
  const latestSessionIn = (r: Rule<DeliveryLevel>) => latestSessionOf.bind(memberKeyIn(r));
  const valuesInForce = valuesInForceOf(delivery);
  const processedOf = query(delivery).rule((r) => {
    const boundLatest = boundLatestIn(r);
    const { child, package: pkg, path, n, stage, at } = v(boundLatest, "attempt");

    return r
      .match(boundLatest, { at, child, n, package: pkg, path, stage })
      .match(fields.ProcessedAttempt, { at, child, n, package: pkg, path })
      .find({ child, package: pkg, path, stage });
  });
  const processedIn = (r: Rule<DeliveryLevel>) => processedOf.bind(memberKeyIn(r));

  /**
   * The item body's element nodes, its `qti-item-body` among them, each kind by its name, as the
   * package's publication stores them (`ItemBodyElement`).
   */
  const body = query(delivery).rule((r) => {
    const answered = answeredIn(r);
    const { package: pkg, path } = v(answered, "answered");
    const { start, end, parent, kind } = v(fields.ItemBodyElement, "bodyNode");

    return r
      .match(answered, { package: pkg, path })
      .match(fields.ItemBodyElement, { end, kind, package: pkg, parent, path, start })
      .find({ end, kind, package: pkg, parent, path, start });
  });

  /**
   * The attributes of the body's elements admission reads, as the package's publication stores
   * them (`ItemBodyAttribute`).
   */
  const bodyAttributes = query(delivery).rule((r) => {
    const answered = answeredIn(r);
    const { package: pkg, path } = v(answered, "answered");
    const { start, name, value } = v(fields.ItemBodyAttribute, "attribute");

    return r
      .match(answered, { package: pkg, path })
      .match(fields.ItemBodyAttribute, { name, package: pkg, path, start, value })
      .find({ name, package: pkg, path, start, value });
  });

  /**
   * The run admission judges: the answered session, by its run key (child, package, path, stage),
   * under the validate-responses its item ref's session control states (QTI 3.0.1 §7.19.7), a fact
   * of the run: true for a validated member (`ValidatedMember`, an individual part's ref whose own
   * control sets it), false for every other, QTI's default (Table 7.19.7); each read by the
   * member's test and the item ref the call names.
   */
  const runsOf = query(delivery)
    .rule((r) => {
      const answered = answeredIn(r);
      const sittings = r.relation("sittings", sittingHeading);
      const { child: sittingChild, stage: sittingStage } = v(sittings, "subjectSitting");
      const { child, package: pkg, path, stage } = v(answered, "validatedAnswered");
      const { path: test } = v(fields.TestSession, "validatedTest");

      return r
        .match(sittings, { child: sittingChild, stage: sittingStage })
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.TestSession, { child, package: pkg, path: test, stage })
        .match(fields.ValidatedMember, {
          item: r.param("item", fields.Named.fields.identifier),
          package: pkg,
          path: test,
        })
        .find({
          child,
          package: pkg,
          path,
          stage,
          validate: Type.literal(AdmissionRun.fields.validate, true),
        });
    })
    .rule((r) => {
      const answered = answeredIn(r);
      const sittings = r.relation("sittings", sittingHeading);
      const { child: sittingChild, stage: sittingStage } = v(sittings, "subjectSitting");
      const { child, package: pkg, path, stage } = v(answered, "unvalidatedAnswered");
      const { path: test } = v(fields.TestSession, "unvalidatedTest");

      return r
        .match(sittings, { child: sittingChild, stage: sittingStage })
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.TestSession, { child, package: pkg, path: test, stage })
        .where(
          r.not(fields.ValidatedMember, {
            item: r.param("item", fields.Named.fields.identifier),
            package: pkg,
            path: test,
          }),
        )
        .find({
          child,
          package: pkg,
          path,
          stage,
          validate: Type.literal(AdmissionRun.fields.validate, false),
        });
    });

  /**
   * The item's declarations, their attributes the machine reads, each `qti-value`'s string
   * value and its variables' kinds, as the grading statement reads them.
   */
  const declarations = query(delivery).rule((r) => {
    const answered = answeredIn(r);
    const { package: pkg, path: item } = v(answered, "answered");
    const { start, end, parent, kind } = v(fields.DeclarationElement, "node");

    return r
      .match(answered, { package: pkg, path: item })
      .match(fields.DeclarationElement, { end, kind, package: pkg, parent, path: item, start })
      .find({ end, kind, package: pkg, parent, path: item, start });
  });

  const declarationAttributes = query(delivery).rule((r) => {
    const answered = answeredIn(r);
    const { package: pkg, path: item } = v(answered, "answered");
    const { start, name, value } = v(fields.DeclarationAttribute, "attribute");

    return r
      .match(answered, { package: pkg, path: item })
      .match(fields.DeclarationAttribute, { name, package: pkg, path: item, start, value })
      .find({ name, package: pkg, path: item, start, value });
  });

  const declarationTexts = query(delivery).rule((r) => {
    const answered = answeredIn(r);
    const { package: pkg, path: item } = v(answered, "answered");
    const { start, text } = v(fields.DeclarationValueText, "value");

    return r
      .match(answered, { package: pkg, path: item })
      .match(fields.DeclarationValueText, { package: pkg, path: item, start, text })
      .find({ package: pkg, path: item, start, text });
  });

  const kinds = query(delivery).rule((r) => {
    const answered = answeredIn(r);
    const { package: pkg, path: item } = v(answered, "answered");
    const { identifier, declarationKind } = v(fields.SessionVariableName, "variable");
    const { token: kind } = v(fields.VariableKindToken, "kind");

    return r
      .match(answered, { package: pkg, path: item })
      .match(fields.SessionVariableName, {
        declarationKind,
        identifier,
        package: pkg,
        path: item,
      })
      .match(fields.VariableKindToken, { declarationKind, token: kind })
      .find({ identifier, kind, package: pkg, path: item });
  });

  /**
   * The variables given by the session's own record, each a header that may hold no value: each
   * declared outcome and completionStatus, once the latest attempt's response processing ran; and
   * each value the session's template processing set. The machine gives every declared response a
   * header itself (`values_of`).
   */
  const vars = query(delivery)
    .rule((r) => {
      const processed = processedIn(r);
      const { child, package: pkg, path, stage } = v(processed, "processed");
      const { identifier } = v(fields.ItemVariable, "outcome");

      return r
        .match(processed, { child, package: pkg, path, stage })
        .match(fields.ItemVariable, {
          declarationKind: "qti-outcome-declaration",
          identifier,
          package: pkg,
          path,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const processed = processedIn(r);
      const { child, package: pkg, path, stage } = v(processed, "processed");
      const { identifier } = v(fields.ItemRecordVariable, "outcome");

      return r
        .match(processed, { child, package: pkg, path, stage })
        .match(fields.ItemRecordVariable, {
          declarationKind: "qti-outcome-declaration",
          identifier,
          package: pkg,
          path,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const processed = processedIn(r);
      const { child, package: pkg, path, stage } = v(processed, "processed");

      return r.match(processed, { child, package: pkg, path, stage }).find({
        child,
        holds: Type.literal(DocGiven.fields.holds, "value"),
        identifier: Type.literal(DocGiven.fields.identifier, "completionStatus"),
        package: pkg,
        path,
        stage,
      });
    })
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const { variable } = v(fields.ItemSessionValue, "set");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValue, {
          child,
          kind: "template",
          package: pkg,
          path,
          stage,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const { variable } = v(fields.ItemSessionValue, "set");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValue, {
          child,
          kind: "correct",
          package: pkg,
          path,
          stage,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const { variable } = v(fields.ItemSessionValue, "set");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValue, {
          child,
          kind: "default",
          package: pkg,
          path,
          stage,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "default"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    });

  /**
   * The values that cross as `doc_singles` rows: the posted responses, the latest attempt's
   * outcomes in force and the session's template values.
   */
  const singles = query(delivery)
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const given = r.relation("singles", {
        value: fields.SnapshotSingle.fields.value,
        variable: fields.SnapshotSingle.fields.variable,
      });
      const { variable, value } = v(given, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(given, { value, variable })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundLatest = boundLatestIn(r);
      const latestSession = latestSessionIn(r);
      const attempt = boundLatest;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const inForce = valuesInForce.Single.bind({ sessions: latestSession });
      const { variable, value } = v(inForce, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(inForce, { at, child, n, package: pkg, path, value, variable })
        .match(fields.ItemSessionVariable, {
          declarationKind: "qti-outcome-declaration",
          identifier: variable,
          package: pkg,
          path,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundLatest = boundLatestIn(r);
      const attempt = boundLatest;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { completionStatus } = v(fields.ProcessedAttempt, "latestStatus");
      const { token } = v(fields.CompletionStatusToken, "latestToken");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.ProcessedAttempt, { at, child, completionStatus, n, package: pkg, path })
        .match(fields.CompletionStatusToken, { status: completionStatus, token })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: Type.literal(DocGiven.fields.identifier, "completionStatus"),
          package: pkg,
          path,
          stage,
          value: QtiValue.make("identifier", { value: token }),
        });
    })
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const { variable, value } = v(fields.ItemSessionValueSingle, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueSingle, {
          child,
          kind: "template",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const { variable, value } = v(fields.ItemSessionValueSingle, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueSingle, {
          child,
          kind: "correct",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const { variable, value } = v(fields.ItemSessionValueSingle, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueSingle, {
          child,
          kind: "default",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "default"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    });

  /**
   * The values that cross as `doc_multiples` rows: the posted responses, the latest attempt's
   * outcomes in force and the session's template values.
   */
  const multiples = query(delivery)
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const given = r.relation("multiples", {
        count: fields.SnapshotMultiple.fields.count,
        value: fields.SnapshotMultiple.fields.value,
        variable: fields.SnapshotMultiple.fields.variable,
      });
      const { variable, value, count } = v(given, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(given, { count, value, variable })
        .find({
          child,
          count,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundLatest = boundLatestIn(r);
      const attempt = boundLatest;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { variable, value, count } = v(fields.SnapshotMultiple, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.SnapshotMultiple, {
          at,
          child,
          count,
          n,
          package: pkg,
          path,
          value,
          variable,
        })
        .match(fields.ItemSessionVariable, {
          declarationKind: "qti-outcome-declaration",
          identifier: variable,
          package: pkg,
          path,
        })
        .find({
          child,
          count,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const { variable, value, count } = v(fields.ItemSessionValueMultiple, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueMultiple, {
          child,
          count,
          kind: "template",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          count,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const { variable, value, count } = v(fields.ItemSessionValueMultiple, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueMultiple, {
          child,
          count,
          kind: "correct",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          count,
          holds: Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const { variable, value, count } = v(fields.ItemSessionValueMultiple, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueMultiple, {
          child,
          count,
          kind: "default",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          count,
          holds: Type.literal(DocGiven.fields.holds, "default"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    });

  /**
   * The values that cross as `doc_ordereds` rows: the posted responses, the latest attempt's
   * outcomes in force and the session's template values.
   */
  const ordereds = query(delivery)
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const given = r.relation("ordereds", {
        place: fields.SnapshotOrdered.fields.place,
        value: fields.SnapshotOrdered.fields.value,
        variable: fields.SnapshotOrdered.fields.variable,
      });
      const { variable, value, place } = v(given, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(given, { place, value, variable })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundLatest = boundLatestIn(r);
      const attempt = boundLatest;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { variable, value, place } = v(fields.SnapshotOrdered, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.SnapshotOrdered, {
          at,
          child,
          n,
          package: pkg,
          path,
          place,
          value,
          variable,
        })
        .match(fields.ItemSessionVariable, {
          declarationKind: "qti-outcome-declaration",
          identifier: variable,
          package: pkg,
          path,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    })
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const { variable, value, place } = v(fields.ItemSessionValueOrdered, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueOrdered, {
          child,
          kind: "template",
          package: pkg,
          path,
          place,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    })
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const { variable, value, place } = v(fields.ItemSessionValueOrdered, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueOrdered, {
          child,
          kind: "correct",
          package: pkg,
          path,
          place,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    })
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const { variable, value, place } = v(fields.ItemSessionValueOrdered, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueOrdered, {
          child,
          kind: "default",
          package: pkg,
          path,
          place,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "default"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    });

  /**
   * The values that cross as `doc_fields` rows: the posted responses, the latest attempt's
   * outcomes in force and the session's template values.
   */
  const records = query(delivery)
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = v(answered, "answered");
      const given = r.relation("fields", {
        field: fields.SnapshotRecord.fields.field,
        value: fields.SnapshotRecord.fields.value,
        variable: fields.SnapshotRecord.fields.variable,
      });
      const { variable, value, field } = v(given, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(given, { field, value, variable })
        .find({
          child,
          field,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundLatest = boundLatestIn(r);
      const attempt = boundLatest;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { variable, value, field } = v(fields.SnapshotRecord, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.SnapshotRecord, { at, child, field, n, package: pkg, path, value, variable })
        .match(fields.ItemRecordVariable, {
          declarationKind: "qti-outcome-declaration",
          identifier: variable,
          package: pkg,
          path,
        })
        .find({
          child,
          field,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    });

  return {
    answered: answeredOf,
    body,
    body_attributes: bodyAttributes,
    declaration_attributes: declarationAttributes,
    declaration_texts: declarationTexts,
    declarations,
    fields: records,
    kinds,
    latest: latestOf,
    multiples,
    ordereds,
    runs: runsOf,
    singles,
    vars,
  } as const;
};

/**
 * Response admission of the answer a call posts, over a test member a call answers by its item ref,
 * `child`, `stage` and `item` (answerTestItem's parameters): admission_of at the call's arguments
 * ({@link memberAdmissionArgumentsOf}), each reader bound to the rule's own parameters, so every
 * rule of a statement that reads it reads one evaluation. A delivered test's member is admitted
 * under the validate-responses its item ref's own session control states, the run's: true for a
 * validated member (`ValidatedMember`), false for every other (`#ledger/delivery.ts`). `hiddenIn`,
 * the responses the values in force hide, as the ledger keys a variable: their posted values are
 * not written. `reasonsIn`, the reasons admission refuses the answer for, guards every row of the
 * answer's write (`r.not(reasonsIn(r), {})`).
 */
export const memberAnswerAdmissionOf = (delivery: DeliveryLevel) => {
  const fields = delivery.relations;
  const args = memberAdmissionArgumentsOf(delivery);

  /**
   * The call's parameters that name the answered item session, as a rule reads them.
   */
  const keyIn = <S>(r: Rule<S>) => ({
    item: r.param("item", fields.Named.fields.identifier),
    sittings: r.relation("sittings", sittingHeading),
  });

  /**
   * The posted values, one parameter list per cardinality, as the answer's write names them.
   */
  const postedIn = <S>(r: Rule<S>) => ({
    fields: r.relation("fields", {
      field: fields.SnapshotRecord.fields.field,
      value: fields.SnapshotRecord.fields.value,
      variable: fields.SnapshotRecord.fields.variable,
    }),
    multiples: r.relation("multiples", {
      count: fields.SnapshotMultiple.fields.count,
      value: fields.SnapshotMultiple.fields.value,
      variable: fields.SnapshotMultiple.fields.variable,
    }),
    ordereds: r.relation("ordereds", {
      place: fields.SnapshotOrdered.fields.place,
      value: fields.SnapshotOrdered.fields.value,
      variable: fields.SnapshotOrdered.fields.variable,
    }),
    singles: r.relation("singles", {
      value: fields.SnapshotSingle.fields.value,
      variable: fields.SnapshotSingle.fields.variable,
    }),
  });

  /**
   * Admission_of at the call's answer.
   */
  const runIn = <S>(r: Rule<S>) => {
    const key = keyIn(r);
    const posted = postedIn(r);

    return Fn.row(admissionOf, {
      body: args.body.bind(key),
      body_attributes: args.body_attributes.bind(key),
      declaration_attributes: args.declaration_attributes.bind(key),
      declaration_texts: args.declaration_texts.bind(key),
      declarations: args.declarations.bind(key),
      fields: args.fields.bind({ ...key, fields: posted.fields }),
      kinds: args.kinds.bind(key),
      multiples: args.multiples.bind({ ...key, multiples: posted.multiples }),
      ordereds: args.ordereds.bind({ ...key, ordereds: posted.ordereds }),
      runs: args.runs.bind(key),
      singles: args.singles.bind({ ...key, singles: posted.singles }),
      vars: args.vars.bind(key),
    });
  };

  /**
   * The responses the values in force hide, as the ledger keys a variable: each keeps the session's
   * value, and its posted value is not written (admission_of's `hidden`, which no setting of
   * validate-responses moves).
   */
  const hiddenOf = query(delivery).rule((r) => {
    const { hidden } = runIn(r);
    const { response } = v(hidden, "hidden");

    return r.match(hidden, { response }).find({
      variable: response,
    });
  });

  /**
   * The reasons admission refuses the answer for: none, or the answer writes nothing.
   */
  const reasonsOf = query(delivery).rule((r) => {
    const { reasons } = runIn(r);
    const {
      child,
      code,
      interaction,
      ord,
      package: pkg,
      path,
      response,
      stage,
    } = v(reasons, "reason");

    return r
      .match(reasons, { child, code, interaction, ord, package: pkg, path, response, stage })
      .find({ child, code, interaction, ord, package: pkg, path, response, stage });
  });

  return {
    answeredIn: <S>(r: Rule<S>) => args.answered.bind(keyIn(r)),
    hiddenIn: <S>(r: Rule<S>) => hiddenOf.bind({ ...keyIn(r), ...postedIn(r) }),
    keyIn,
    latestIn: <S>(r: Rule<S>) => args.latest.bind(keyIn(r)),
    postedIn,
    reasonsIn: <S>(r: Rule<S>) => reasonsOf.bind({ ...keyIn(r), ...postedIn(r) }),
    runIn,
  } as const;
};

/**
 * The same arguments over each item session of the sitting at its latest attempt, processed or not:
 * what a review reads beside the run (the marks' read family), from the one table gradeArgumentsOf
 * is generated from.
 */
export const attemptArgumentsOf = (delivery: DeliveryLevel) => {
  const fields = delivery.relations;

  /**
   * The graded sittings: the call's `sittings` relation parameter (`#ledger/sitting-queries.ts`
   * sittingHeading), which a program binds once, to its caller's sittings. Every item session of a
   * sitting whose earliest attempt its response processing has not run for is graded, all in one
   * evaluation: an item's stage serves one session (the app's decideStage), a test's one per member
   * (qti-pie's takeMembers).
   */
  const gradedSitting = sittingHeading;

  /**
   * A query over the graded sittings, bound in the rule that reads it to the call's own `sittings`.
   */
  const bySession = (r: Rule<DeliveryLevel>) => ({
    sittings: r.relation("sittings", gradedSitting),
  });

  /**
   * The attempts the read covers: each item session of the sitting at its latest attempt, processed
   * or not (the Delivery level's LatestAttempt), with its sitting's stage, the run key's: the one
   * its review shows.
   */
  const gradableOf = query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const { child: sittingChild, stage: sittingStage } = v(sittings, "subjectSitting");
    const { package: pkg, path, n, at } = v(fields.LatestAttempt, "latest");

    return r
      .match(sittings, { child: sittingChild, stage: sittingStage })
      .match(fields.LatestAttempt, {
        at,
        child: sittingChild,
        n,
        package: pkg,
        path,
        stage: sittingStage,
      })
      .find({ at, child: sittingChild, n, package: pkg, path, stage: sittingStage });
  });
  const boundGradableIn = (r: Rule<DeliveryLevel>) => gradableOf.bind(bySession(r));

  /**
   * The subtree the item's response processing runs, by the document it is in (the delivery level's
   * ResponseProgram, read by the item's key): its own processing where it holds a rule (§4.6.1: "if
   * both are given the internal rules are still preferred"), else the published template's document
   * its `template` names (the reference package's, §4.6.2: "the template-location should be
   * ignored"), else the template document its `template-location` locates (pantry's
   * LocatedTemplate).
   */
  const responseRootsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { source, document } = v(fields.ResponseProgram, "program");
    const { start, end } = v(fields.Node, "root");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.ResponseProgram, { document, package: pkg, path: item, source })
      .match(fields.Node, {
        end,
        kind: "qti-response-processing",
        package: source,
        path: document,
        start,
      })
      .find({ document, end, package: pkg, path: item, source, start });
  });
  const boundResponseRootsIn = (r: Rule<DeliveryLevel>) => responseRootsOf.bind(bySession(r));

  /**
   * The program's elements, each of a processing kind, by the machine's token: its document's
   * stored walk (WalkNode).
   */
  const programNodesOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, end, kind, parent } = v(fields.WalkNode, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkNode, { end, kind, package: source, parent, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ end, kind, package: pkg, parent, path: item, start });
  });

  /**
   * The walk's walk_areas of each run's program (WalkArea), by the run's document.
   */
  const walkAreasOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, kind } = v(fields.WalkArea, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkArea, { kind, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ kind, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_categories of each run's program (WalkCategory), by the run's document.
   */
  const walkCategoriesOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, category, filter, at: place } = v(fields.WalkCategory, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkCategory, {
        at: place,
        category,
        filter,
        package: source,
        path: document,
        start,
      })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ category, filter, package: pkg, path: item, place, start });
  });

  /**
   * The walk's walk_coords of each run's program (WalkAreaCoord), by the run's document.
   */
  const walkCoordsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, c, place } = v(fields.WalkAreaCoord, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkAreaCoord, { c, package: source, path: document, place, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ c, package: pkg, path: item, place, start });
  });

  /**
   * The walk's walk_customs of each run's program (BoundOperator), by the run's document.
   */
  const walkCustomsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, class: operatorClass } = v(fields.BoundOperator, "walk");
    const { token } = v(fields.OperatorClassToken, "token");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.BoundOperator, {
        class: operatorClass,
        package: source,
        path: document,
        start,
      })
      .match(fields.OperatorClassToken, { class: operatorClass, token })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ class: token, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_equals of each run's program (WalkEqual), by the run's document.
   */
  const walkEqualsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, lowerIn, mode, upperIn } = v(fields.WalkEqual, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkEqual, { lowerIn, mode, package: source, path: document, start, upperIn })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ lower_in: lowerIn, mode, package: pkg, path: item, start, upper_in: upperIn });
  });

  /**
   * The walk's walk_filters of each run's program (WalkFilter), by the run's document.
   */
  const walkFiltersOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, filter } = v(fields.WalkFilter, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkFilter, { filter, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ filter, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_floats of each run's program (WalkFloat), by the run's document.
   */
  const walkFloatsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, field, value } = v(fields.WalkFloat, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkFloat, { field, package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ field, package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_idents of each run's program (WalkIdent), by the run's document.
   */
  const walkIdentsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, identifier } = v(fields.WalkIdent, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkIdent, { identifier, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ identifier, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_integers of each run's program (WalkInteger), by the run's document.
   */
  const walkIntegersOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, field, value } = v(fields.WalkInteger, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkInteger, { field, package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ field, package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_literal_booleans of each run's program (WalkLiteralBoolean), by the run's
   * document.
   */
  const walkLiteralBooleansOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, value } = v(fields.WalkLiteralBoolean, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkLiteralBoolean, { package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_literal_directed_pairs of each run's program (WalkLiteralDirectedPair), by the
   * run's document.
   */
  const walkLiteralDirectedPairsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, source: pairSource, target } = v(fields.WalkLiteralDirectedPair, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkLiteralDirectedPair, {
        package: source,
        path: document,
        source: pairSource,
        start,
        target,
      })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path: item, source: pairSource, start, target });
  });

  /**
   * The walk's walk_literal_floats of each run's program (WalkLiteralFloat), by the run's document.
   */
  const walkLiteralFloatsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, base, value } = v(fields.WalkLiteralFloat, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkLiteralFloat, { base, package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ base, package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_literal_integers of each run's program (WalkLiteralInteger), by the run's
   * document.
   */
  const walkLiteralIntegersOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, value } = v(fields.WalkLiteralInteger, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkLiteralInteger, { package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_literal_pairs of each run's program (WalkLiteralPair), by the run's document.
   */
  const walkLiteralPairsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, greatest, least } = v(fields.WalkLiteralPair, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkLiteralPair, { greatest, least, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ greatest, least, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_literal_points of each run's program (WalkLiteralPoint), by the run's document.
   */
  const walkLiteralPointsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, x, y } = v(fields.WalkLiteralPoint, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkLiteralPoint, { package: source, path: document, start, x, y })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path: item, start, x, y });
  });

  /**
   * The walk's walk_literal_texts of each run's program (WalkLiteralText), by the run's document.
   */
  const walkLiteralTextsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, base, value } = v(fields.WalkLiteralText, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkLiteralText, { base, package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ base, package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_names of each run's program (WalkName), by the run's document.
   */
  const walkNamesOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, field, value } = v(fields.WalkName, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkName, { field, package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ field, package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_patterns of each run's program (WalkPattern), by the run's document.
   */
  const walkPatternsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, program } = v(fields.WalkPattern, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkPattern, { package: source, path: document, program, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path: item, program, start });
  });

  /**
   * The walk's walk_refs of each run's program (WalkRef), by the run's document.
   */
  const walkRefsOf = query(delivery)
    .rule((r) => {
      const boundResponseRoots = boundResponseRootsIn(r);
      const roots = boundResponseRoots;
      const {
        package: pkg,
        path: item,
        source,
        document,
        start: first,
        end: last,
      } = v(roots, "root");
      const { start, field, ref } = v(fields.WalkRef, "walk");

      return r
        .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
        .match(fields.WalkRef, { field, package: source, path: document, ref, start })
        .where(r.ge(start, first), r.lt(start, last))
        .find({ field, package: pkg, path: item, ref, start });
    })
    .rule((r) => {
      const boundResponseRoots = boundResponseRootsIn(r);
      const roots = boundResponseRoots;
      const {
        package: pkg,
        path: item,
        source,
        document,
        start: first,
        end: last,
      } = v(roots, "root");
      const { start } = v(fields.WalkNode, "match");
      const { value } = v(fields.Attribute, "pattern");
      const { identifier } = v(fields.ItemVariable, "declared");

      return r
        .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
        .match(fields.WalkNode, {
          kind: "qti-pattern-match",
          package: source,
          path: document,
          start,
        })
        .match(fields.Attribute, {
          name: "pattern",
          package: source,
          path: document,
          start,
          value,
        })
        .match(fields.ItemVariable, { identifier, package: pkg, path: item })
        .where(
          r.ge(start, first),
          r.lt(start, last),
          r.eq(
            value,
            Text.concat(
              Text.concat(Type.literal(DocWalkIdent.fields.identifier, "{"), identifier),
              "}",
            ),
          ),
        )
        .find({
          field: Type.literal(DocWalkRef.fields.field, "pattern"),
          package: pkg,
          path: item,
          ref: identifier,
          start,
        });
    })
    .rule((r) => {
      const boundResponseRoots = boundResponseRootsIn(r);
      const roots = boundResponseRoots;
      const {
        package: pkg,
        path: item,
        source,
        document,
        start: first,
        end: last,
      } = v(roots, "root");
      const { start } = v(fields.WalkNode, "match");
      const { value } = v(fields.Attribute, "pattern");
      const { identifier } = v(fields.ItemRecordVariable, "declared");

      return r
        .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
        .match(fields.WalkNode, {
          kind: "qti-pattern-match",
          package: source,
          path: document,
          start,
        })
        .match(fields.Attribute, {
          name: "pattern",
          package: source,
          path: document,
          start,
          value,
        })
        .match(fields.ItemRecordVariable, { identifier, package: pkg, path: item })
        .where(
          r.ge(start, first),
          r.lt(start, last),
          r.eq(
            value,
            Text.concat(
              Text.concat(Type.literal(DocWalkIdent.fields.identifier, "{"), identifier),
              "}",
            ),
          ),
        )
        .find({
          field: Type.literal(DocWalkRef.fields.field, "pattern"),
          package: pkg,
          path: item,
          ref: identifier,
          start,
        });
    });

  /**
   * The walk's walk_rounds of each run's program (WalkRound), by the run's document.
   */
  const walkRoundsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, mode } = v(fields.WalkRound, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkRound, { mode, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ mode, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_texts of each run's program (WalkText), by the run's document.
   */
  const walkTextsOf = query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, caseSensitive, substring } = v(fields.WalkText, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkText, {
        caseSensitive,
        package: source,
        path: document,
        start,
        substring,
      })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ case_sensitive: caseSensitive, package: pkg, path: item, start, substring });
  });

  /**
   * The graded items' declarations' nodes of the kinds the machine reads, as the package's
   * publication stores them (DeclarationElement).
   */
  const declarationNodesOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, end, parent, kind } = v(fields.DeclarationElement, "node");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclarationElement, { end, kind, package: pkg, parent, path: item, start })
      .find({ end, kind, package: pkg, parent, path: item, start });
  });

  /**
   * Their attributes the machine reads (DeclarationAttribute).
   */
  const declarationAttributesOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, name, value } = v(fields.DeclarationAttribute, "attribute");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclarationAttribute, { name, package: pkg, path: item, start, value })
      .find({ name, package: pkg, path: item, start, value });
  });

  /**
   * Each qti-value's string value (DeclarationValueText).
   */
  const declarationTextsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, text } = v(fields.DeclarationValueText, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclarationValueText, { package: pkg, path: item, start, text })
      .find({ package: pkg, path: item, start, text });
  });

  /**
   * The graded items' mappings, by their responses, their defaults and bounds parsed
   * (DeclaredMapping).
   */
  const mappingsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { identifier, dflt, lower, upper } = v(fields.DeclaredMapping, "mapping");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredMapping, { dflt, identifier, lower, package: pkg, path: item, upper })
      .find({ dflt, identifier, lower, package: pkg, path: item, upper });
  });

  /**
   * Their area mappings (DeclaredAreaMapping).
   */
  const areaMappingsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { identifier, dflt, lower, upper } = v(fields.DeclaredAreaMapping, "mapping");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredAreaMapping, {
        dflt,
        identifier,
        lower,
        package: pkg,
        path: item,
        upper,
      })
      .find({ dflt, identifier, lower, package: pkg, path: item, upper });
  });

  /**
   * Their map entries, each by its element's start, its case sensitivity and mapped value parsed
   * (DeclaredMapEntry).
   */
  const mapEntriesOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, identifier, caseSensitive, value } = v(fields.DeclaredMapEntry, "entry");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredMapEntry, {
        caseSensitive,
        identifier,
        package: pkg,
        path: item,
        start,
        value,
      })
      .find({
        case_sensitive: caseSensitive,
        identifier,
        package: pkg,
        path: item,
        start,
        value,
      });
  });

  /**
   * Their area map entries, each its area's kind and mapped value (DeclaredAreaEntry).
   */
  const areaMapEntriesOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, identifier, kind, value } = v(fields.DeclaredAreaEntry, "entry");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredAreaEntry, {
        identifier,
        kind,
        package: pkg,
        path: item,
        start,
        value,
      })
      .find({ identifier, kind, package: pkg, path: item, start, value });
  });

  /**
   * Each area map entry's coordinates, by its place (DeclaredAreaCoord).
   */
  const areaCoordsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, place, c } = v(fields.DeclaredAreaCoord, "coordinate");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredAreaCoord, { c, package: pkg, path: item, place, start })
      .find({ c, package: pkg, path: item, place, start });
  });

  /**
   * Their lookup tables, by their outcomes, each its kind (DeclaredLookup).
   */
  const lookupsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, identifier, kind } = v(fields.DeclaredLookup, "table");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredLookup, { identifier, kind, package: pkg, path: item, start })
      .find({ identifier, kind, package: pkg, path: item, start });
  });

  /**
   * Their match table entries, each its source (DeclaredMatchEntry).
   */
  const matchEntriesOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, identifier, source } = v(fields.DeclaredMatchEntry, "entry");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredMatchEntry, { identifier, package: pkg, path: item, source, start })
      .find({ identifier, package: pkg, path: item, source, start });
  });

  /**
   * Their interpolation table entries, each its source and whether it includes the boundary
   * (DeclaredInterpolationEntry).
   */
  const interpolationEntriesOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, identifier, source, boundary } = v(fields.DeclaredInterpolationEntry, "entry");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredInterpolationEntry, {
        boundary,
        identifier,
        package: pkg,
        path: item,
        source,
        start,
      })
      .find({ boundary, identifier, package: pkg, path: item, source, start });
  });

  /**
   * Each map key, table entry's target and table's default of a text base type, typed
   * (DeclaredValueText).
   */
  const valueTextsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, base, value } = v(fields.DeclaredValueText, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredValueText, { base, package: pkg, path: item, start, value })
      .find({ base, package: pkg, path: item, start, value });
  });

  /**
   * Each of an integer base type (DeclaredValueInteger).
   */
  const valueIntegersOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, value } = v(fields.DeclaredValueInteger, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredValueInteger, { package: pkg, path: item, start, value })
      .find({ package: pkg, path: item, start, value });
  });

  /**
   * Each of a float or duration base type (DeclaredValueFloat).
   */
  const valueFloatsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, base, value } = v(fields.DeclaredValueFloat, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredValueFloat, { base, package: pkg, path: item, start, value })
      .find({ base, package: pkg, path: item, start, value });
  });

  /**
   * Each of the boolean base type (DeclaredValueBoolean).
   */
  const valueBooleansOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, value } = v(fields.DeclaredValueBoolean, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredValueBoolean, { package: pkg, path: item, start, value })
      .find({ package: pkg, path: item, start, value });
  });

  /**
   * Each of the pair base type (DeclaredValuePair).
   */
  const valuePairsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, least, greatest } = v(fields.DeclaredValuePair, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredValuePair, { greatest, least, package: pkg, path: item, start })
      .find({ greatest, least, package: pkg, path: item, start });
  });

  /**
   * Each of the directed pair base type (DeclaredValueDirectedPair).
   */
  const valueDirectedPairsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, source, target } = v(fields.DeclaredValueDirectedPair, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredValueDirectedPair, {
        package: pkg,
        path: item,
        source,
        start,
        target,
      })
      .find({ package: pkg, path: item, source, start, target });
  });

  /**
   * Each of the point base type (DeclaredValuePoint).
   */
  const valuePointsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, x, y } = v(fields.DeclaredValuePoint, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredValuePoint, { package: pkg, path: item, start, x, y })
      .find({ package: pkg, path: item, start, x, y });
  });

  /**
   * Each variable the graded items' runs hold and the kind of declaration it is of: its declared
   * variables and its built-ins, as the ledger stores them (SessionVariableName), each kind by the
   * machine's token (VariableKindToken).
   */
  const variableKindsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = v(graded, "graded");
    const { identifier, declarationKind } = v(fields.SessionVariableName, "variable");
    const { token: kind } = v(fields.VariableKindToken, "kind");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.SessionVariableName, {
        declarationKind,
        identifier,
        package: pkg,
        path: item,
      })
      .match(fields.VariableKindToken, { declarationKind, token: kind })
      .find({ identifier, kind, package: pkg, path: item });
  });

  /**
   * The session's last attempt processed before this one, by its instant: whose completionStatus
   * this one starts from ("It remains with this value for the duration of the item session unless
   * set to a different value", info §2.2.2.3).
   */
  const previousOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
    const { at: earlier } = v(fields.ProcessedAttempt, "earlier");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.ProcessedAttempt, { at: earlier, child, n, package: pkg, path })
      .where(r.lt(earlier, at))
      .find({ child, n, package: pkg, path, previous: r.max(earlier), stage });
  });
  const boundPreviousIn = (r: Rule<DeliveryLevel>) => previousOf.bind(bySession(r));

  /**
   * The attempt's ordinal among its session's attempts, from 1: its numAttempts (§2.2.2.2: "the
   * number of attempts ... increases by 1 at the start of each attempt").
   */
  const ordinalsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
    const { at: earlier } = v(fields.Attempt, "earlier");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.Attempt, { at: earlier, child, n, package: pkg, path })
      .where(r.le(earlier, at))
      .find({ attempts: r.count(), child, package: pkg, path, stage });
  });
  const boundOrdinalsIn = (r: Rule<DeliveryLevel>) => ordinalsOf.bind(bySession(r));

  /**
   * The run of the attempt: its key (child, package, path, stage), the seed its session draws under
   * (SessionSeed, its take's), the label of its ordinal, and whether it submitted every response at
   * its default (`defaulted`, which the machine reads to give no declared response a header).
   */
  const runsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const boundOrdinals = boundOrdinalsIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
    const ordinal = boundOrdinals;
    const { attempts } = v(ordinal, "ordinal");
    const { seed } = v(fields.SessionSeed, "seed");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(ordinal, { attempts, child, package: pkg, path, stage })
      .match(fields.SessionSeed, { child, package: pkg, path, seed, stage })
      .find({
        child,
        defaulted: Type.literal(DocumentRun.fields.defaulted, false),
        label: Fn.call(responseLabel, { attempts }),
        package: pkg,
        path,
        seed: Fn.call(seedStreamKey, { seed }),
        stage,
      });
  });

  /**
   * The variables the attempt's run is given by its session's own record, each a header that may
   * hold no value: the previous attempt's completionStatus, and each value the session's template
   * processing set, held as the rule that set it says. The machine gives every declared response
   * and numAttempts a header itself, and reads each variable's kind, cardinality and base type from
   * the run's declarations (`values_of`).
   */
  const varsOf = query(delivery)
    .rule((r) => {
      const boundPrevious = boundPreviousIn(r);
      const previous = boundPrevious;
      const { child, package: pkg, path, stage } = v(previous, "previous");

      return r.match(previous, { child, package: pkg, path, stage }).find({
        child,
        holds: Type.literal(DocGiven.fields.holds, "value"),
        identifier: Type.literal(DocGiven.fields.identifier, "completionStatus"),
        package: pkg,
        path,
        stage,
      });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable } = v(fields.ItemSessionValue, "set");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValue, {
          child,
          kind: "template",
          package: pkg,
          path,
          stage,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable } = v(fields.ItemSessionValue, "set");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValue, {
          child,
          kind: "correct",
          package: pkg,
          path,
          stage,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable } = v(fields.ItemSessionValue, "set");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValue, {
          child,
          kind: "default",
          package: pkg,
          path,
          stage,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "default"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    });

  /**
   * The attempt's values that cross as `doc_singles` rows: its snapshot's and its session's
   * template values.
   */
  const singlesOf = query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { variable, value } = v(fields.SnapshotSingle, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.SnapshotSingle, { at, child, n, package: pkg, path, value, variable })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value } = v(fields.ItemSessionValueSingle, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueSingle, {
          child,
          kind: "template",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value } = v(fields.ItemSessionValueSingle, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueSingle, {
          child,
          kind: "correct",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value } = v(fields.ItemSessionValueSingle, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueSingle, {
          child,
          kind: "default",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "default"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundOrdinals = boundOrdinalsIn(r);
      const ordinal = boundOrdinals;
      const { child, package: pkg, path, stage, attempts } = v(ordinal, "ordinal");

      return r.match(ordinal, { attempts, child, package: pkg, path, stage }).find({
        child,
        holds: Type.literal(DocGiven.fields.holds, "value"),
        identifier: Type.literal(DocGiven.fields.identifier, "numAttempts"),
        package: pkg,
        path,
        stage,
        value: QtiValue.make("integer", { value: Type.cast(attempts, QtiInteger) }),
      });
    })
    .rule((r) => {
      const boundPrevious = boundPreviousIn(r);
      const previous = boundPrevious;
      const { child, package: pkg, path, n, stage, previous: at } = v(previous, "previous");
      const { completionStatus } = v(fields.ProcessedAttempt, "previousStatus");
      const { token } = v(fields.CompletionStatusToken, "previousToken");

      return r
        .match(previous, { child, n, package: pkg, path, previous: at, stage })
        .match(fields.ProcessedAttempt, { at, child, completionStatus, n, package: pkg, path })
        .match(fields.CompletionStatusToken, { status: completionStatus, token })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: Type.literal(DocGiven.fields.identifier, "completionStatus"),
          package: pkg,
          path,
          stage,
          value: QtiValue.make("identifier", { value: token }),
        });
    });

  /**
   * The attempt's values that cross as `doc_multiples` rows: its snapshot's and its session's
   * template values.
   */
  const multiplesOf = query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { variable, value, count } = v(fields.SnapshotMultiple, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.SnapshotMultiple, {
          at,
          child,
          count,
          n,
          package: pkg,
          path,
          value,
          variable,
        })
        .find({
          child,
          count,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value, count } = v(fields.ItemSessionValueMultiple, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueMultiple, {
          child,
          count,
          kind: "template",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          count,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value, count } = v(fields.ItemSessionValueMultiple, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueMultiple, {
          child,
          count,
          kind: "correct",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          count,
          holds: Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value, count } = v(fields.ItemSessionValueMultiple, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueMultiple, {
          child,
          count,
          kind: "default",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          count,
          holds: Type.literal(DocGiven.fields.holds, "default"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    });

  /**
   * The attempt's values that cross as `doc_ordereds` rows: its snapshot's and its session's
   * template values.
   */
  const orderedsOf = query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { variable, value, place } = v(fields.SnapshotOrdered, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.SnapshotOrdered, {
          at,
          child,
          n,
          package: pkg,
          path,
          place,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value, place } = v(fields.ItemSessionValueOrdered, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueOrdered, {
          child,
          kind: "template",
          package: pkg,
          path,
          place,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value, place } = v(fields.ItemSessionValueOrdered, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueOrdered, {
          child,
          kind: "correct",
          package: pkg,
          path,
          place,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value, place } = v(fields.ItemSessionValueOrdered, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueOrdered, {
          child,
          kind: "default",
          package: pkg,
          path,
          place,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "default"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    });

  /**
   * The attempt's values that cross as `doc_fields` rows: its snapshot's and its session's template
   * values.
   */
  const recordsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
    const { variable, value, field } = v(fields.SnapshotRecord, "value");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.SnapshotRecord, { at, child, field, n, package: pkg, path, value, variable })
      .find({
        child,
        field,
        holds: Type.literal(DocGiven.fields.holds, "value"),
        identifier: variable,
        package: pkg,
        path,
        stage,
        value,
      });
  });

  return {
    area_coords: areaCoordsOf,
    area_entries: areaMapEntriesOf,
    area_mappings: areaMappingsOf,
    declaration_attributes: declarationAttributesOf,
    declaration_texts: declarationTextsOf,
    declarations: declarationNodesOf,
    fields: recordsOf,
    gradable: gradableOf,
    interpolation_entries: interpolationEntriesOf,
    kinds: variableKindsOf,
    lookups: lookupsOf,
    map_entries: mapEntriesOf,
    mappings: mappingsOf,
    match_entries: matchEntriesOf,
    multiples: multiplesOf,
    ordereds: orderedsOf,
    programs: programNodesOf,
    runs: runsOf,
    singles: singlesOf,
    value_booleans: valueBooleansOf,
    value_directed_pairs: valueDirectedPairsOf,
    value_floats: valueFloatsOf,
    value_integers: valueIntegersOf,
    value_pairs: valuePairsOf,
    value_points: valuePointsOf,
    value_texts: valueTextsOf,
    vars: varsOf,
    walk_areas: walkAreasOf,
    walk_categories: walkCategoriesOf,
    walk_coords: walkCoordsOf,
    walk_customs: walkCustomsOf,
    walk_equals: walkEqualsOf,
    walk_filters: walkFiltersOf,
    walk_floats: walkFloatsOf,
    walk_idents: walkIdentsOf,
    walk_integers: walkIntegersOf,
    walk_literal_booleans: walkLiteralBooleansOf,
    walk_literal_directed_pairs: walkLiteralDirectedPairsOf,
    walk_literal_floats: walkLiteralFloatsOf,
    walk_literal_integers: walkLiteralIntegersOf,
    walk_literal_pairs: walkLiteralPairsOf,
    walk_literal_points: walkLiteralPointsOf,
    walk_literal_texts: walkLiteralTextsOf,
    walk_names: walkNamesOf,
    walk_patterns: walkPatternsOf,
    walk_refs: walkRefsOf,
    walk_rounds: walkRoundsOf,
    walk_texts: walkTextsOf,
  } as const;
};

/**
 * Every relation the grading statement writes, by name and by the mode a role that composes it
 * writes each by: each is closed, so its insert list names it.
 */
export const gradeAttemptWrites = {
  insert: [
    "ApplicationDemand",
    "ApplicationMaximum",
    "HumanDemand",
    "HumanDemandMaximum",
    "ProcessedAttempt",
    "SnapshotSingle",
    "SnapshotMultiple",
    "SnapshotOrdered",
    "SnapshotRecord",
  ],
  write: [],
} as const;

/**
 * The response processing of every attempt of the sitting its write records, in a stratum after the
 * one that records them: each attempt's completion status and every outcome after the machine's
 * run, each in the relation of the cardinality its declaration names, a cell. completionStatus has
 * its one home in ProcessedAttempt and no value row. An attempt already processed is not run
 * again.
 */
export const gradeAttemptOf = (delivery: DeliveryLevel) => {
  const fields = delivery.relations;

  /**
   * The graded sittings: the call's `sittings` relation parameter (`#ledger/sitting-queries.ts`
   * sittingHeading), which a program binds once, to its caller's sittings. Every item session of a
   * sitting whose earliest attempt its response processing has not run for is graded, all in one
   * evaluation: an item's stage serves one session (the app's decideStage), a test's one per member
   * (qti-pie's takeMembers).
   */
  const gradedSitting = sittingHeading;

  /**
   * A query over the graded sittings, bound in the rule that reads it to the call's own `sittings`.
   */
  const bySession = (r: Rule<DeliveryLevel>) => ({
    sittings: r.relation("sittings", gradedSitting),
  });

  /**
   * The arguments of the sitting's run, bound to the call's `child` and `stage`.
   */
  const args = gradeArgumentsOf(delivery);
  const gradableOf = args.gradable;
  const boundGradableIn = (r: Rule<DeliveryLevel>) => gradableOf.bind(bySession(r));

  /**
   * The kinds of the run's variables each graded attempt writes, by its run key: its outcomes; and,
   * where the attempt submitted every response at its default (DefaultSubmission, QTI 3.0.1 Table
   * 7.19.6), its responses as the run began them, so the stored attempt reads as it was submitted.
   */
  const writtenOf = query(delivery)
    .rule((r) => {
      const attempt = boundGradableIn(r);
      const { child, package: pkg, path, stage } = v(attempt, "attempt");

      return r.match(attempt, { child, package: pkg, path, stage }).find({
        child,
        kind: Type.literal(DocVar.fields.kind, "outcome"),
        package: pkg,
        path,
        stage,
      });
    })
    .rule((r) => {
      const attempt = boundGradableIn(r);
      const { at, child, n, package: pkg, path, stage } = v(attempt, "attempt");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.DefaultSubmission, { at, child, n, package: pkg, path })
        .find({
          child,
          kind: Type.literal(DocVar.fields.kind, "response"),
          package: pkg,
          path,
          stage,
        });
    });
  const boundWrittenIn = (r: Rule<DeliveryLevel>) => writtenOf.bind(bySession(r));
  /**
   * The machine's run of the sitting's attempts: one call, every argument a query over the
   * sitting's key, so every insert below reads one evaluation of it.
   */
  const runIn = (r: Rule<DeliveryLevel>) =>
    Fn.row(responseProcessingOf, {
      area_coords: args.area_coords.bind(bySession(r)),
      area_entries: args.area_entries.bind(bySession(r)),
      area_mappings: args.area_mappings.bind(bySession(r)),
      declaration_attributes: args.declaration_attributes.bind(bySession(r)),
      declaration_texts: args.declaration_texts.bind(bySession(r)),
      declarations: args.declarations.bind(bySession(r)),
      evaluations: args.evaluations.bind(bySession(r)),
      fields: args.fields.bind(bySession(r)),
      human_feedbacks: args.human_feedbacks.bind(bySession(r)),
      humans: args.humans.bind(bySession(r)),
      interpolation_entries: args.interpolation_entries.bind(bySession(r)),
      kinds: args.kinds.bind(bySession(r)),
      lookups: args.lookups.bind(bySession(r)),
      map_entries: args.map_entries.bind(bySession(r)),
      mappings: args.mappings.bind(bySession(r)),
      match_entries: args.match_entries.bind(bySession(r)),
      multiples: args.multiples.bind(bySession(r)),
      ordereds: args.ordereds.bind(bySession(r)),
      programs: args.programs.bind(bySession(r)),
      replies: args.replies.bind(bySession(r)),
      runs: args.runs.bind(bySession(r)),
      singles: args.singles.bind(bySession(r)),
      table_bindings: args.table_bindings,
      table_entries: args.table_entries,
      table_values: args.table_values,
      value_booleans: args.value_booleans.bind(bySession(r)),
      value_directed_pairs: args.value_directed_pairs.bind(bySession(r)),
      value_floats: args.value_floats.bind(bySession(r)),
      value_integers: args.value_integers.bind(bySession(r)),
      value_pairs: args.value_pairs.bind(bySession(r)),
      value_points: args.value_points.bind(bySession(r)),
      value_texts: args.value_texts.bind(bySession(r)),
      vars: args.vars.bind(bySession(r)),
      walk_areas: args.walk_areas.bind(bySession(r)),
      walk_categories: args.walk_categories.bind(bySession(r)),
      walk_coords: args.walk_coords.bind(bySession(r)),
      walk_customs: args.walk_customs.bind(bySession(r)),
      walk_equals: args.walk_equals.bind(bySession(r)),
      walk_filters: args.walk_filters.bind(bySession(r)),
      walk_floats: args.walk_floats.bind(bySession(r)),
      walk_idents: args.walk_idents.bind(bySession(r)),
      walk_integers: args.walk_integers.bind(bySession(r)),
      walk_literal_booleans: args.walk_literal_booleans.bind(bySession(r)),
      walk_literal_directed_pairs: args.walk_literal_directed_pairs.bind(bySession(r)),
      walk_literal_floats: args.walk_literal_floats.bind(bySession(r)),
      walk_literal_integers: args.walk_literal_integers.bind(bySession(r)),
      walk_literal_pairs: args.walk_literal_pairs.bind(bySession(r)),
      walk_literal_points: args.walk_literal_points.bind(bySession(r)),
      walk_literal_texts: args.walk_literal_texts.bind(bySession(r)),
      walk_names: args.walk_names.bind(bySession(r)),
      walk_patterns: args.walk_patterns.bind(bySession(r)),
      walk_refs: args.walk_refs.bind(bySession(r)),
      walk_rounds: args.walk_rounds.bind(bySession(r)),
      walk_texts: args.walk_texts.bind(bySession(r)),
    });

  /**
   * The run's single outcomes.
   */
  const gradedSingles = ChangeSet.empty(delivery).insert(
    fields.SnapshotSingle,
    query(delivery).rule((r) => {
      const boundGradable = boundGradableIn(r);
      const run = runIn(r);
      const out = run;
      const written = boundWrittenIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { identifier } = v(out.vars, "outcome");
      const { kind } = v(written, "written");
      const { value } = v(out.values, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(written, { child, kind, package: pkg, path, stage })
        .match(out.vars, {
          card: "single",
          child,
          holds: "value",
          identifier,
          kind,
          package: pkg,
          path,
          stage,
        })
        .match(out.values, {
          child,
          holds: "value",
          identifier,
          package: pkg,
          path,
          place: 0n,
          stage,
          value,
        })
        .where(
          r.ne(identifier, "completionStatus"),
          r.ne(identifier, "numAttempts"),
          r.ne(identifier, "duration"),
        )
        .find({ at, child, n, package: pkg, path, value, variable: identifier });
    }),
  );

  /**
   * The run's multiple outcomes.
   */
  const gradedMultiples = ChangeSet.empty(delivery).insert(
    fields.SnapshotMultiple,
    query(delivery).rule((r) => {
      const bag = query(delivery)
        .rule((q) => {
          const boundGradable = boundGradableIn(q);
          const run = runIn(q);
          const out = run;
          const written = boundWrittenIn(r);
          const attempt = boundGradable;
          const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
          const { identifier } = v(out.vars, "outcome");
          const { kind } = v(written, "written");
          const { value, place } = v(out.values, "value");

          return q
            .match(attempt, { at, child, n, package: pkg, path, stage })
            .match(written, { child, kind, package: pkg, path, stage })
            .match(out.vars, {
              card: "multiple",
              child,
              holds: "value",
              identifier,
              kind,
              package: pkg,
              path,
              stage,
            })
            .match(out.values, {
              child,
              holds: "value",
              identifier,
              package: pkg,
              path,
              place,
              stage,
              value,
            })
            .where(q.ne(identifier, "completionStatus"))
            .find({ at, child, identifier, n, package: pkg, path, place, value });
        })
        .bind(bySession(r));
      const { child, package: pkg, path, n, at, identifier, place, value } = v(bag, "copy");

      return r.match(bag, { at, child, identifier, n, package: pkg, path, place, value }).find({
        at,
        child,
        count: r.count(),
        n,
        package: pkg,
        path,
        value,
        variable: identifier,
      });
    }),
  );

  /**
   * The run's ordered outcomes.
   */
  const gradedOrdereds = ChangeSet.empty(delivery).insert(
    fields.SnapshotOrdered,
    query(delivery).rule((r) => {
      const boundGradable = boundGradableIn(r);
      const run = runIn(r);
      const out = run;
      const written = boundWrittenIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { identifier } = v(out.vars, "outcome");
      const { kind } = v(written, "written");
      const { value, place } = v(out.values, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(written, { child, kind, package: pkg, path, stage })
        .match(out.vars, {
          card: "ordered",
          child,
          holds: "value",
          identifier,
          kind,
          package: pkg,
          path,
          stage,
        })
        .match(out.values, {
          child,
          holds: "value",
          identifier,
          package: pkg,
          path,
          place,
          stage,
          value,
        })
        .where(
          r.ne(identifier, "completionStatus"),
          r.ne(identifier, "numAttempts"),
          r.ne(identifier, "duration"),
        )
        .find({ at, child, n, package: pkg, path, place, value, variable: identifier });
    }),
  );

  /**
   * The run's record outcomes.
   */
  const gradedRecords = ChangeSet.empty(delivery).insert(
    fields.SnapshotRecord,
    query(delivery).rule((r) => {
      const boundGradable = boundGradableIn(r);
      const run = runIn(r);
      const out = run;
      const written = boundWrittenIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { identifier } = v(out.vars, "outcome");
      const { kind } = v(written, "written");
      const { value, field } = v(out.fields, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(written, { child, kind, package: pkg, path, stage })
        .match(out.vars, {
          card: "record",
          child,
          holds: "value",
          identifier,
          kind,
          package: pkg,
          path,
          stage,
        })
        .match(out.fields, {
          child,
          field,
          holds: "value",
          identifier,
          package: pkg,
          path,
          stage,
          value,
        })
        .where(
          r.ne(identifier, "completionStatus"),
          r.ne(identifier, "numAttempts"),
          r.ne(identifier, "duration"),
        )
        .find({ at, child, field, n, package: pkg, path, value, variable: identifier });
    }),
  );
  /**
   * The attempt processed: its completion status after the run, a handle of QTI's four (§2.2.2.3),
   * read by its token, one query for all four, so the run is one value it reads.
   */
  const statusesOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const run = runIn(r);
    const out = run;
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
    const { value } = v(out.values, "status");
    const { value: token } = v(QtiValue.arm(value, "identifier"), "statusText");
    const { status } = v(fields.CompletionStatusToken, "statusToken");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(out.values, {
        child,
        holds: "value",
        identifier: "completionStatus",
        package: pkg,
        path,
        place: 0n,
        stage,
        value,
      })
      .match(QtiValue.arm(value, "identifier"), { value: token })
      .match(fields.CompletionStatusToken, { status, token })
      .find({ at, child, completionStatus: status, n, package: pkg, path });
  });

  /**
   * What the run demanded of the attempt (ApplicationDemand): each recorded application it reached
   * with a response and could not evaluate. A run that demands returns its demands alone, no value
   * and no end, so none of the outcomes above is written for it and the attempt waits for its
   * evaluations; a later run, once they are recorded, grades it or demands what only their values
   * let the processing reach.
   */
  const demandedOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const run = runIn(r);
    const out = run;
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
    const { start } = v(out.demands, "demand");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(out.demands, { child, package: pkg, path, stage, start })
      .find({ at, child, n, operator: start, package: pkg, path });
  });

  /**
   * What the run asked a person for (HumanDemand): each rubric group of the attempt whose every
   * application the run reached declined, with no person's value. A run that asks returns its human
   * demands alone, no value and no end, so none of the outcomes above is written for it and the
   * attempt waits for the person's value, which the run after it reads in place of the group's
   * draws.
   */
  const humanDemandedOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const run = runIn(r);
    const out = run;
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
    const { rubric } = v(out.human_demands, "humanDemand");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(out.human_demands, { child, package: pkg, path, rubric, stage })
      .find({ at, child, n, package: pkg, path, rubric });
  });

  /**
   * The maximum of each application the run demanded (ApplicationMaximum): its `maximum` operand as
   * the run evaluated it, the default in force, which the evaluator's request carries and a reply
   * is bounded by. A NULL one has no row.
   */
  const demandMaximaOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const run = runIn(r);
    const out = run;
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
    const { start, maximum } = v(out.demand_maxima, "demandMaximum");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(out.demand_maxima, { child, maximum, package: pkg, path, stage, start })
      .find({ at, child, maximum, n, operator: start, package: pkg, path });
  });

  /**
   * The maximum a person's value of each group the run asked a person for may take
   * (HumanDemandMaximum): the least of its reached applications' maxima. A group whose every one is
   * NULL has no row.
   */
  const humanDemandMaximaOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const run = runIn(r);
    const out = run;
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
    const { rubric, maximum } = v(out.human_demand_maxima, "humanDemandMaximum");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(out.human_demand_maxima, { child, maximum, package: pkg, path, rubric, stage })
      .find({ at, child, maximum, n, package: pkg, path, rubric });
  });

  const processed = ChangeSet.empty(delivery)
    .insert(fields.ApplicationDemand, demandedOf)
    .insert(fields.HumanDemand, humanDemandedOf)
    .insert(fields.ApplicationMaximum, demandMaximaOf)
    .insert(fields.HumanDemandMaximum, humanDemandMaximaOf)
    .insert(fields.ProcessedAttempt, statusesOf);

  return ChangeSet.union(
    ChangeSet.union(processed, gradedSingles),
    ChangeSet.union(ChangeSet.union(gradedMultiples, gradedOrdereds), gradedRecords),
  );
};

/**
 * The tree of a sitting's test outcome processing (P4-TEST's run, `#ledger/test-run-call.ts`, the
 * flat test entry's `programs` and walk inputs (`#tools/gen/grade/walk.ts`), `declarations`,
 * `declaration_attributes`, `declaration_texts`, its documents' stored mappings, lookup tables and
 * the values they hold, and its variables' kinds), each a query over the call's `child` and
 * `stage` alone, every row keyed by its own document: the subtree of the test document's
 * `qti-outcome-processing` (§5.102), crossed as an item's response processing is, by the
 * machine's tokens; and the declarations of the test and of every member item of the stage's item
 * sessions, each as the item reader reads one item's. A test with no outcome processing gives no
 * program row.
 */
export const testTreeOf = (delivery: DeliveryLevel) => {
  const fields = delivery.relations;
  /**
   * A query over the call's sittings, its `sittings` relation parameter
   * (`#ledger/sitting-queries.ts` sittingHeading), bound in the rule that reads it to the call's
   * own.
   */
  const sittingsIn = (r: Rule<DeliveryLevel>) => ({
    sittings: r.relation("sittings", sittingHeading),
  });

  /**
   * The sitting's test outcome processing root, by the test's document.
   */
  const rootsOf = query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const { child: sittingChild, stage: sittingStage } = v(sittings, "subjectSitting");
    const { package: pkg, path } = v(fields.TestSession, "sitting");
    const { start, end } = v(fields.Node, "root");

    return r
      .match(sittings, { child: sittingChild, stage: sittingStage })
      .match(fields.TestSession, { child: sittingChild, package: pkg, path, stage: sittingStage })
      .match(fields.Node, {
        end,
        kind: "qti-outcome-processing",
        package: pkg,
        parentKind: "qti-assessment-test",
        path,
        start,
      })
      .find({ end, package: pkg, path, start });
  });
  const rootsIn = (r: Rule<DeliveryLevel>) => rootsOf.bind(sittingsIn(r));

  /**
   * The documents whose declarations the run reads: the test's, and each member item's.
   */
  const documentsOf = query(delivery)
    .rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const { child: sittingChild, stage: sittingStage } = v(sittings, "subjectSitting");
      const { package: pkg, path } = v(fields.TestSession, "test");

      return r
        .match(sittings, { child: sittingChild, stage: sittingStage })
        .match(fields.TestSession, {
          child: sittingChild,
          package: pkg,
          path,
          stage: sittingStage,
        })
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const { child: sittingChild, stage: sittingStage } = v(sittings, "subjectSitting");
      const { package: pkg, path } = v(fields.ItemSession, "member");

      return r
        .match(sittings, { child: sittingChild, stage: sittingStage })
        .match(fields.ItemSession, {
          child: sittingChild,
          package: pkg,
          path,
          stage: sittingStage,
        })
        .find({ package: pkg, path });
    });
  const documentsIn = (r: Rule<DeliveryLevel>) => documentsOf.bind(sittingsIn(r));

  /**
   * The walk's programs of the test's outcome processing (WalkNode).
   */
  const programNodes = query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = v(roots, "root");
    const { start, end, kind, parent } = v(fields.WalkNode, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkNode, { end, kind, package: pkg, parent, path, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ end, kind, package: pkg, parent, path, start });
  });

  /**
   * The walk's walk_areas of the test's outcome processing (WalkArea).
   */
  const walkAreas = query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = v(roots, "root");
    const { start, kind } = v(fields.WalkArea, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkArea, { kind, package: pkg, path, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ kind, package: pkg, path, start });
  });

  /**
   * The walk's walk_categories of the test's outcome processing (WalkCategory).
   */
  const walkCategories = query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = v(roots, "root");
    const { start, category, filter, at: place } = v(fields.WalkCategory, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkCategory, { at: place, category, filter, package: pkg, path, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ category, filter, package: pkg, path, place, start });
  });

  /**
   * The walk's walk_coords of the test's outcome processing (WalkAreaCoord).
   */
  const walkCoords = query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = v(roots, "root");
    const { start, c, place } = v(fields.WalkAreaCoord, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkAreaCoord, { c, package: pkg, path, place, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ c, package: pkg, path, place, start });
  });

  /**
   * The walk's walk_customs of the test's outcome processing (BoundOperator).
   */
  const walkCustoms = query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = v(roots, "root");
    const { start, class: operatorClass } = v(fields.BoundOperator, "walk");
    const { token } = v(fields.OperatorClassToken, "token");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.BoundOperator, { class: operatorClass, package: pkg, path, start })
      .match(fields.OperatorClassToken, { class: operatorClass, token })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ class: token, package: pkg, path, start });
  });

  /**
   * The walk's walk_equals of the test's outcome processing (WalkEqual).
   */
  const walkEquals = query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = v(roots, "root");
    const { start, lowerIn, mode, upperIn } = v(fields.WalkEqual, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkEqual, { lowerIn, mode, package: pkg, path, start, upperIn })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ lower_in: lowerIn, mode, package: pkg, path, start, upper_in: upperIn });
  });

  /**
   * The walk's walk_filters of the test's outcome processing (WalkFilter).
   */
  const walkFilters = query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = v(roots, "root");
    const { start, filter } = v(fields.WalkFilter, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkFilter, { filter, package: pkg, path, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ filter, package: pkg, path, start });
  });

  /**
   * The walk's walk_floats of the test's outcome processing (WalkFloat).
   */
  const walkFloats = query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = v(roots, "root");
    const { start, field, value } = v(fields.WalkFloat, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkFloat, { field, package: pkg, path, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ field, package: pkg, path, start, value });
  });

  /**
   * The walk's walk_idents of the test's outcome processing (WalkIdent).
   */
  const walkIdents = query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = v(roots, "root");
    const { start, identifier } = v(fields.WalkIdent, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkIdent, { identifier, package: pkg, path, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ identifier, package: pkg, path, start });
  });

  /**
   * The walk's walk_integers of the test's outcome processing (WalkInteger).
   */
  const walkIntegers = query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = v(roots, "root");
    const { start, field, value } = v(fields.WalkInteger, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkInteger, { field, package: pkg, path, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ field, package: pkg, path, start, value });
  });

  /**
   * The walk's walk_literal_booleans of the test's outcome processing (WalkLiteralBoolean).
   */
  const walkLiteralBooleans = query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = v(roots, "root");
    const { start, value } = v(fields.WalkLiteralBoolean, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkLiteralBoolean, { package: pkg, path, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path, start, value });
  });

  /**
   * The walk's walk_literal_directed_pairs of the test's outcome processing
   * (WalkLiteralDirectedPair).
   */
  const walkLiteralDirectedPairs = query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = v(roots, "root");
    const { start, source: pairSource, target } = v(fields.WalkLiteralDirectedPair, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkLiteralDirectedPair, {
        package: pkg,
        path,
        source: pairSource,
        start,
        target,
      })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path, source: pairSource, start, target });
  });

  /**
   * The walk's walk_literal_floats of the test's outcome processing (WalkLiteralFloat).
   */
  const walkLiteralFloats = query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = v(roots, "root");
    const { start, base, value } = v(fields.WalkLiteralFloat, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkLiteralFloat, { base, package: pkg, path, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ base, package: pkg, path, start, value });
  });

  /**
   * The walk's walk_literal_integers of the test's outcome processing (WalkLiteralInteger).
   */
  const walkLiteralIntegers = query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = v(roots, "root");
    const { start, value } = v(fields.WalkLiteralInteger, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkLiteralInteger, { package: pkg, path, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path, start, value });
  });

  /**
   * The walk's walk_literal_pairs of the test's outcome processing (WalkLiteralPair).
   */
  const walkLiteralPairs = query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = v(roots, "root");
    const { start, greatest, least } = v(fields.WalkLiteralPair, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkLiteralPair, { greatest, least, package: pkg, path, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ greatest, least, package: pkg, path, start });
  });

  /**
   * The walk's walk_literal_points of the test's outcome processing (WalkLiteralPoint).
   */
  const walkLiteralPoints = query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = v(roots, "root");
    const { start, x, y } = v(fields.WalkLiteralPoint, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkLiteralPoint, { package: pkg, path, start, x, y })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path, start, x, y });
  });

  /**
   * The walk's walk_literal_texts of the test's outcome processing (WalkLiteralText).
   */
  const walkLiteralTexts = query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = v(roots, "root");
    const { start, base, value } = v(fields.WalkLiteralText, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkLiteralText, { base, package: pkg, path, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ base, package: pkg, path, start, value });
  });

  /**
   * The walk's walk_names of the test's outcome processing (WalkName).
   */
  const walkNames = query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = v(roots, "root");
    const { start, field, value } = v(fields.WalkName, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkName, { field, package: pkg, path, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ field, package: pkg, path, start, value });
  });

  /**
   * The walk's walk_patterns of the test's outcome processing (WalkPattern).
   */
  const walkPatterns = query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = v(roots, "root");
    const { start, program } = v(fields.WalkPattern, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkPattern, { package: pkg, path, program, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path, program, start });
  });

  /**
   * The walk's walk_refs of the test's outcome processing (WalkRef).
   */
  const walkRefs = query(delivery)
    .rule((r) => {
      const roots = rootsIn(r);
      const { package: pkg, path, start: first, end: last } = v(roots, "root");
      const { start, field, ref } = v(fields.WalkRef, "walk");

      return r
        .match(roots, { end: last, package: pkg, path, start: first })
        .match(fields.WalkRef, { field, package: pkg, path, ref, start })
        .where(r.ge(start, first), r.lt(start, last))
        .find({ field, package: pkg, path, ref, start });
    })
    .rule((r) => {
      const roots = rootsIn(r);
      const { package: pkg, path, start: first, end: last } = v(roots, "root");
      const { start } = v(fields.WalkNode, "match");
      const { value } = v(fields.Attribute, "pattern");
      const { identifier } = v(fields.ItemVariable, "declared");

      return r
        .match(roots, { end: last, package: pkg, path, start: first })
        .match(fields.WalkNode, { kind: "qti-pattern-match", package: pkg, path, start })
        .match(fields.Attribute, { name: "pattern", package: pkg, path, start, value })
        .match(fields.ItemVariable, { identifier, package: pkg, path })
        .where(
          r.ge(start, first),
          r.lt(start, last),
          r.eq(
            value,
            Text.concat(
              Text.concat(Type.literal(DocWalkIdent.fields.identifier, "{"), identifier),
              "}",
            ),
          ),
        )
        .find({
          field: Type.literal(DocWalkRef.fields.field, "pattern"),
          package: pkg,
          path,
          ref: identifier,
          start,
        });
    })
    .rule((r) => {
      const roots = rootsIn(r);
      const { package: pkg, path, start: first, end: last } = v(roots, "root");
      const { start } = v(fields.WalkNode, "match");
      const { value } = v(fields.Attribute, "pattern");
      const { identifier } = v(fields.ItemRecordVariable, "declared");

      return r
        .match(roots, { end: last, package: pkg, path, start: first })
        .match(fields.WalkNode, { kind: "qti-pattern-match", package: pkg, path, start })
        .match(fields.Attribute, { name: "pattern", package: pkg, path, start, value })
        .match(fields.ItemRecordVariable, { identifier, package: pkg, path })
        .where(
          r.ge(start, first),
          r.lt(start, last),
          r.eq(
            value,
            Text.concat(
              Text.concat(Type.literal(DocWalkIdent.fields.identifier, "{"), identifier),
              "}",
            ),
          ),
        )
        .find({
          field: Type.literal(DocWalkRef.fields.field, "pattern"),
          package: pkg,
          path,
          ref: identifier,
          start,
        });
    });

  /**
   * The walk's walk_rounds of the test's outcome processing (WalkRound).
   */
  const walkRounds = query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = v(roots, "root");
    const { start, mode } = v(fields.WalkRound, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkRound, { mode, package: pkg, path, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ mode, package: pkg, path, start });
  });

  /**
   * The walk's walk_texts of the test's outcome processing (WalkText).
   */
  const walkTexts = query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = v(roots, "root");
    const { start, caseSensitive, substring } = v(fields.WalkText, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkText, { caseSensitive, package: pkg, path, start, substring })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ case_sensitive: caseSensitive, package: pkg, path, start, substring });
  });

  /**
   * Each document's declarations' nodes of the kinds the machine reads. Each is read as its
   * package's publication stores it (DeclarationElement).
   */
  const declarations = query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = v(documents, "document");
    const { end, kind, parent, start } = v(fields.DeclarationElement, "node");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclarationElement, { end, kind, package: pkg, parent, path, start })
      .find({ end, kind, package: pkg, parent, path, start });
  });

  /**
   * Their attributes the machine reads (DeclarationAttribute).
   */
  const declarationAttributes = query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = v(documents, "document");
    const { name, start, value } = v(fields.DeclarationAttribute, "attribute");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclarationAttribute, { name, package: pkg, path, start, value })
      .find({ name, package: pkg, path, start, value });
  });

  /**
   * Each qti-value's string value (DeclarationValueText).
   */
  const declarationTexts = query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = v(documents, "document");
    const { start, text } = v(fields.DeclarationValueText, "value");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclarationValueText, { package: pkg, path, start, text })
      .find({ package: pkg, path, start, text });
  });

  /**
   * Each document's mappings, parsed (DeclaredMapping): an item's, of which a test has none.
   */
  const mappings = query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = v(documents, "document");
    const { dflt, identifier, lower, upper } = v(fields.DeclaredMapping, "mapping");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclaredMapping, { dflt, identifier, lower, package: pkg, path, upper })
      .find({ dflt, identifier, lower, package: pkg, path, upper });
  });

  /**
   * Their area mappings (DeclaredAreaMapping).
   */
  const areaMappings = query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = v(documents, "document");
    const { dflt, identifier, lower, upper } = v(fields.DeclaredAreaMapping, "mapping");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclaredAreaMapping, { dflt, identifier, lower, package: pkg, path, upper })
      .find({ dflt, identifier, lower, package: pkg, path, upper });
  });

  /**
   * Their map entries (DeclaredMapEntry).
   */
  const mapEntries = query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = v(documents, "document");
    const { caseSensitive, identifier, start, value } = v(fields.DeclaredMapEntry, "entry");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclaredMapEntry, {
        caseSensitive,
        identifier,
        package: pkg,
        path,
        start,
        value,
      })
      .find({ case_sensitive: caseSensitive, identifier, package: pkg, path, start, value });
  });

  /**
   * Their area map entries (DeclaredAreaEntry).
   */
  const areaEntries = query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = v(documents, "document");
    const { identifier, kind, start, value } = v(fields.DeclaredAreaEntry, "entry");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclaredAreaEntry, { identifier, kind, package: pkg, path, start, value })
      .find({ identifier, kind, package: pkg, path, start, value });
  });

  /**
   * Each area map entry's coordinates (DeclaredAreaCoord).
   */
  const areaCoords = query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = v(documents, "document");
    const { c, place, start } = v(fields.DeclaredAreaCoord, "coordinate");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclaredAreaCoord, { c, package: pkg, path, place, start })
      .find({ c, package: pkg, path, place, start });
  });

  /**
   * Each document's lookup tables, the test's own among them (DeclaredLookup).
   */
  const lookups = query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = v(documents, "document");
    const { identifier, kind, start } = v(fields.DeclaredLookup, "table");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclaredLookup, { identifier, kind, package: pkg, path, start })
      .find({ identifier, kind, package: pkg, path, start });
  });

  /**
   * Their match table entries (DeclaredMatchEntry).
   */
  const matchEntries = query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = v(documents, "document");
    const { identifier, source, start } = v(fields.DeclaredMatchEntry, "entry");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclaredMatchEntry, { identifier, package: pkg, path, source, start })
      .find({ identifier, package: pkg, path, source, start });
  });

  /**
   * Their interpolation table entries (DeclaredInterpolationEntry).
   */
  const interpolationEntries = query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = v(documents, "document");
    const { boundary, identifier, source, start } = v(fields.DeclaredInterpolationEntry, "entry");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclaredInterpolationEntry, {
        boundary,
        identifier,
        package: pkg,
        path,
        source,
        start,
      })
      .find({ boundary, identifier, package: pkg, path, source, start });
  });

  /**
   * Each base-typed value of their map entries and lookup tables of a text base type
   * (DeclaredValueText).
   */
  const valueTexts = query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = v(documents, "document");
    const { base, start, value } = v(fields.DeclaredValueText, "value");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclaredValueText, { base, package: pkg, path, start, value })
      .find({ base, package: pkg, path, start, value });
  });

  /**
   * Each of an integer base type (DeclaredValueInteger).
   */
  const valueIntegers = query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = v(documents, "document");
    const { start, value } = v(fields.DeclaredValueInteger, "value");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclaredValueInteger, { package: pkg, path, start, value })
      .find({ package: pkg, path, start, value });
  });

  /**
   * Each of a float or duration base type (DeclaredValueFloat).
   */
  const valueFloats = query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = v(documents, "document");
    const { base, start, value } = v(fields.DeclaredValueFloat, "value");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclaredValueFloat, { base, package: pkg, path, start, value })
      .find({ base, package: pkg, path, start, value });
  });

  /**
   * Each of the boolean base type (DeclaredValueBoolean).
   */
  const valueBooleans = query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = v(documents, "document");
    const { start, value } = v(fields.DeclaredValueBoolean, "value");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclaredValueBoolean, { package: pkg, path, start, value })
      .find({ package: pkg, path, start, value });
  });

  /**
   * Each of the pair base type (DeclaredValuePair).
   */
  const valuePairs = query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = v(documents, "document");
    const { greatest, least, start } = v(fields.DeclaredValuePair, "value");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclaredValuePair, { greatest, least, package: pkg, path, start })
      .find({ greatest, least, package: pkg, path, start });
  });

  /**
   * Each of the directed pair base type (DeclaredValueDirectedPair).
   */
  const valueDirectedPairs = query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = v(documents, "document");
    const { source, start, target } = v(fields.DeclaredValueDirectedPair, "value");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclaredValueDirectedPair, { package: pkg, path, source, start, target })
      .find({ package: pkg, path, source, start, target });
  });

  /**
   * Each of the point base type (DeclaredValuePoint).
   */
  const valuePoints = query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = v(documents, "document");
    const { start, x, y } = v(fields.DeclaredValuePoint, "value");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclaredValuePoint, { package: pkg, path, start, x, y })
      .find({ package: pkg, path, start, x, y });
  });

  /**
   * Each variable a document's run holds and the kind of declaration it is of, by the machine's
   * token (VariableKindToken): a member item's, its declared variables and its built-ins as the
   * ledger stores them (SessionVariableName); and the test's, each variable it declares, by
   * pantry's name view (DeclarationName), and its built-in \`duration\`, which a test's processing
   * holds as a response (BuiltInVariable: "The time spent on the test is recorded as if it were a
   * built-in response variable called 'duration' declared at the test-level").
   */
  const kinds = query(delivery)
    .rule((r) => {
      const documents = documentsIn(r);
      const { package: pkg, path } = v(documents, "document");
      const { declarationKind, identifier } = v(fields.SessionVariableName, "variable");
      const { token: kind } = v(fields.VariableKindToken, "kind");

      return r
        .match(documents, { package: pkg, path })
        .match(fields.SessionVariableName, { declarationKind, identifier, package: pkg, path })
        .match(fields.VariableKindToken, { declarationKind, token: kind })
        .find({ identifier, kind, package: pkg, path });
    })
    .rule((r) => {
      const documents = documentsIn(r);
      const { package: pkg, path } = v(documents, "declaringTest");
      const { declarationKind, identifier } = v(fields.DeclarationName, "testVariable");
      const { token: kind } = v(fields.VariableKindToken, "testKind");

      return r
        .match(documents, { package: pkg, path })
        .match(fields.Document, { package: pkg, path, rootKind: "qti-assessment-test" })
        .match(fields.DeclarationName, { declarationKind, identifier, package: pkg, path })
        .match(fields.VariableKindToken, { declarationKind, token: kind })
        .find({ identifier, kind, package: pkg, path });
    })
    .rule((r) => {
      const documents = documentsIn(r);
      const { package: pkg, path } = v(documents, "timedTest");
      const { declaration } = v(fields.BuiltInVariable, "testBuiltIn");
      const { token: kind } = v(fields.VariableKindToken, "builtInKind");

      return r
        .match(documents, { package: pkg, path })
        .match(fields.Document, { package: pkg, path, rootKind: "qti-assessment-test" })
        .match(fields.BuiltInVariable, {
          declaration,
          root: "qti-assessment-test",
          variable: "duration",
        })
        .match(fields.VariableKindToken, { declarationKind: declaration, token: kind })
        .find({
          identifier: Type.literal(DocVarKind.fields.identifier, "duration"),
          kind,
          package: pkg,
          path,
        });
    });

  return {
    area_coords: areaCoords,
    area_entries: areaEntries,
    area_mappings: areaMappings,
    declaration_attributes: declarationAttributes,
    declaration_texts: declarationTexts,
    declarations,
    interpolation_entries: interpolationEntries,
    kinds,
    lookups,
    map_entries: mapEntries,
    mappings,
    match_entries: matchEntries,
    programs: programNodes,
    value_booleans: valueBooleans,
    value_directed_pairs: valueDirectedPairs,
    value_floats: valueFloats,
    value_integers: valueIntegers,
    value_pairs: valuePairs,
    value_points: valuePoints,
    value_texts: valueTexts,
    walk_areas: walkAreas,
    walk_categories: walkCategories,
    walk_coords: walkCoords,
    walk_customs: walkCustoms,
    walk_equals: walkEquals,
    walk_filters: walkFilters,
    walk_floats: walkFloats,
    walk_idents: walkIdents,
    walk_integers: walkIntegers,
    walk_literal_booleans: walkLiteralBooleans,
    walk_literal_directed_pairs: walkLiteralDirectedPairs,
    walk_literal_floats: walkLiteralFloats,
    walk_literal_integers: walkLiteralIntegers,
    walk_literal_pairs: walkLiteralPairs,
    walk_literal_points: walkLiteralPoints,
    walk_literal_texts: walkLiteralTexts,
    walk_names: walkNames,
    walk_patterns: walkPatterns,
    walk_refs: walkRefs,
    walk_rounds: walkRounds,
    walk_texts: walkTexts,
  } as const;
};

/**
 * Each member's state after its latest attempt, processed or not, as the flat test entry reads it
 * (P4-TEST's run, `#ledger/test-run-call.ts`, the entry's value arguments, one a cardinality), each
 * a query over the call's `child` and `stage` alone, every row keyed by the member's item session,
 * its run key (child, package, path, stage), and held `value`, each value a cell: every value the
 * attempt's snapshot holds, a single's as it is in force over the sitting's sessions alone
 * (`valuesInForce`, an asserted outcome's latest assertion), a multiple's bag as its value with its
 * count, an ordered value at its place and a record's at its field; and, only once its response
 * processing ran (`ProcessedAttempt`), a header for every declared outcome and its completion
 * status, so an unprocessed attempt leaves its outcomes at the entry's defaults. A member with no
 * attempt gives nothing, and no built-in but completionStatus is read here: the run states
 * numAttempts and duration itself.
 */
export const memberValuesOf = (delivery: DeliveryLevel) => {
  const fields = delivery.relations;
  /**
   * A query over the call's sittings, its `sittings` relation parameter
   * (`#ledger/sitting-queries.ts` sittingHeading), bound in the rule that reads it to the call's
   * own.
   */
  const sittingsIn = (r: Rule<DeliveryLevel>) => ({
    sittings: r.relation("sittings", sittingHeading),
  });

  /**
   * Each item session of the sitting and the instant of its latest attempt.
   */
  const latestAtOf = query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const { child: sittingChild, stage: sittingStage } = v(sittings, "subjectSitting");
    const { package: pkg, path, n } = v(fields.ItemSession, "session");
    const { at } = v(fields.Attempt, "attempt");

    return r
      .match(sittings, { child: sittingChild, stage: sittingStage })
      .match(fields.ItemSession, {
        child: sittingChild,
        n,
        package: pkg,
        path,
        stage: sittingStage,
      })
      .match(fields.Attempt, { at, child: sittingChild, n, package: pkg, path })
      .find({
        child: sittingChild,
        latest: r.max(at),
        n,
        package: pkg,
        path,
        stage: sittingStage,
      });
  });
  const latestAtIn = (r: Rule<DeliveryLevel>) => latestAtOf.bind(sittingsIn(r));

  /**
   * Each item session's latest attempt, by its key, with its sitting's stage: the run key's.
   */
  const latestOf = query(delivery).rule((r) => {
    const latestAt = latestAtIn(r);
    const { child, package: pkg, path, n, stage, latest: at } = v(latestAt, "latest");

    return r
      .match(latestAt, { child, latest: at, n, package: pkg, path, stage })
      .find({ at, child, n, package: pkg, path, stage });
  });
  const boundLatestIn = (r: Rule<DeliveryLevel>) => latestOf.bind(sittingsIn(r));

  /**
   * Each item session of the sitting with an attempt, by its key: the item sessions the values in
   * force are read over (`valuesInForce`, each bound to them alone).
   */
  const latestSessionOf = query(delivery).rule((r) => {
    const boundLatest = boundLatestIn(r);
    const { child, package: pkg, path, n } = v(boundLatest, "latestSession");

    return r
      .match(boundLatest, { child, n, package: pkg, path })
      .find({ child, n, package: pkg, path });
  });
  const latestSessionIn = (r: Rule<DeliveryLevel>) => latestSessionOf.bind(sittingsIn(r));
  const valuesInForce = valuesInForceOf(delivery);

  /**
   * Each latest attempt whose response processing ran.
   */
  const processedOf = query(delivery).rule((r) => {
    const boundLatest = boundLatestIn(r);
    const { child, package: pkg, path, n, stage, at } = v(boundLatest, "attempt");

    return r
      .match(boundLatest, { at, child, n, package: pkg, path, stage })
      .match(fields.ProcessedAttempt, { at, child, n, package: pkg, path })
      .find({ child, package: pkg, path, stage });
  });
  const processedIn = (r: Rule<DeliveryLevel>) => processedOf.bind(sittingsIn(r));

  /**
   * The variables given by the members' own record, each a header that may hold no value: each
   * declared outcome and completionStatus, once the attempt is processed. The machine gives every
   * declared response a header itself, and reads each variable's kind, cardinality and base type
   * from the members' declarations (`values_of`).
   */
  const vars = query(delivery)
    .rule((r) => {
      const processed = processedIn(r);
      const { child, package: pkg, path, stage } = v(processed, "processed");
      const { identifier } = v(fields.ItemVariable, "outcome");

      return r
        .match(processed, { child, package: pkg, path, stage })
        .match(fields.ItemVariable, {
          declarationKind: "qti-outcome-declaration",
          identifier,
          package: pkg,
          path,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const processed = processedIn(r);
      const { child, package: pkg, path, stage } = v(processed, "processed");
      const { identifier } = v(fields.ItemRecordVariable, "outcome");

      return r
        .match(processed, { child, package: pkg, path, stage })
        .match(fields.ItemRecordVariable, {
          declarationKind: "qti-outcome-declaration",
          identifier,
          package: pkg,
          path,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const processed = processedIn(r);
      const { child, package: pkg, path, stage } = v(processed, "processed");

      return r.match(processed, { child, package: pkg, path, stage }).find({
        child,
        holds: Type.literal(DocGiven.fields.holds, "value"),
        identifier: Type.literal(DocGiven.fields.identifier, "completionStatus"),
        package: pkg,
        path,
        stage,
      });
    });

  /**
   * The attempt's values that cross as `doc_singles` rows.
   */
  const singles = query(delivery)
    .rule((r) => {
      const boundLatest = boundLatestIn(r);
      const latestSession = latestSessionIn(r);
      const attempt = boundLatest;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const inForce = valuesInForce.Single.bind({ sessions: latestSession });
      const { variable, value } = v(inForce, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(inForce, { at, child, n, package: pkg, path, value, variable })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundLatest = boundLatestIn(r);
      const attempt = boundLatest;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { completionStatus } = v(fields.ProcessedAttempt, "latestStatus");
      const { token } = v(fields.CompletionStatusToken, "latestToken");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.ProcessedAttempt, { at, child, completionStatus, n, package: pkg, path })
        .match(fields.CompletionStatusToken, { status: completionStatus, token })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: Type.literal(DocGiven.fields.identifier, "completionStatus"),
          package: pkg,
          path,
          stage,
          value: QtiValue.make("identifier", { value: token }),
        });
    });

  /**
   * The attempt's values that cross as `doc_multiples` rows.
   */
  const multiples = query(delivery).rule((r) => {
    const boundLatest = boundLatestIn(r);
    const attempt = boundLatest;
    const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
    const { variable, value, count } = v(fields.SnapshotMultiple, "value");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.SnapshotMultiple, {
        at,
        child,
        count,
        n,
        package: pkg,
        path,
        value,
        variable,
      })
      .find({
        child,
        count,
        holds: Type.literal(DocGiven.fields.holds, "value"),
        identifier: variable,
        package: pkg,
        path,
        stage,
        value,
      });
  });

  /**
   * The attempt's values that cross as `doc_ordereds` rows.
   */
  const ordereds = query(delivery).rule((r) => {
    const boundLatest = boundLatestIn(r);
    const attempt = boundLatest;
    const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
    const { variable, value, place } = v(fields.SnapshotOrdered, "value");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.SnapshotOrdered, {
        at,
        child,
        n,
        package: pkg,
        path,
        place,
        value,
        variable,
      })
      .find({
        child,
        holds: Type.literal(DocGiven.fields.holds, "value"),
        identifier: variable,
        package: pkg,
        path,
        place,
        stage,
        value,
      });
  });

  /**
   * The attempt's values that cross as `doc_fields` rows.
   */
  const records = query(delivery).rule((r) => {
    const boundLatest = boundLatestIn(r);
    const attempt = boundLatest;
    const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
    const { variable, value, field } = v(fields.SnapshotRecord, "value");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.SnapshotRecord, { at, child, field, n, package: pkg, path, value, variable })
      .find({
        child,
        field,
        holds: Type.literal(DocGiven.fields.holds, "value"),
        identifier: variable,
        package: pkg,
        path,
        stage,
        value,
      });
  });

  return { fields: records, multiples, ordereds, singles, vars } as const;
};

/**
 * The arguments of template processing at the take (QTI 3.0.1 §2.2.1: "item sessions are created in
 * the initial state ... template processing"), each a query over the call's taken sessions, the
 * item sessions the take writes in the same stratum: each session's item's template processing, its
 * declarations and its run (its seed, under the item's templateLabel), and the values the run is
 * given, gradeArgumentsOf's readers over the session's attempts and what its template processing
 * set, of which the state before the take's stratum holds none: so the run starts every variable at
 * its declared default and is given no response.
 */
export const takeArgumentsOf = (delivery: DeliveryLevel) => {
  const fields = delivery.relations;

  /**
   * The taken sessions: the call's `takenSessions` relation parameter, of SessionSeed's heading,
   * which a program binds once, to the item sessions it takes in the same stratum, each by its key
   * with the seed its template and response processing draw under: an item stage's one session (the
   * app's decideStage), a test's one per member (qti-pie's take). Every read of a stratum sees the
   * state before it, so the take reads its sessions from the parameter, never from what it writes.
   */
  const gradedSitting = fields.SessionSeed;

  /**
   * A query over the taken sessions, bound in the rule that reads it to the call's own
   * `takenSessions`.
   */
  const bySession = (r: Rule<DeliveryLevel>) => ({
    takenSessions: r.relation("takenSessions", gradedSitting),
  });

  /**
   * The taken item sessions: the call's `takenSessions`, each by its key and the seed its template
   * and response processing draw under, the item sessions the take writes in this stratum (an item
   * stage's one session, the app's decideStage; a test's one per member, qti-pie's take).
   */
  const takenOf = query(delivery).rule((r) => {
    const sessions = r.relation("takenSessions", gradedSitting);
    const { child, package: pkg, path, seed, stage } = v(sessions, "taken");

    return r
      .match(sessions, { child, package: pkg, path, seed, stage })
      .find({ child, package: pkg, path, seed, stage });
  });
  const boundTakenIn = (r: Rule<DeliveryLevel>) => takenOf.bind(bySession(r));

  /**
   * The taken sessions' attempts, whose values gradeArgumentsOf's readers give a run, each with its
   * session's stage, the run key's: every read of the take's stratum sees the state before it,
   * which holds no session the take writes, so none.
   */
  const gradableOf = query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const taken = boundTaken;
    const { child, package: pkg, path, stage } = v(taken, "taken");
    const { n } = v(fields.ItemSession, "session");
    const { at } = v(fields.Attempt, "attempt");

    return r
      .match(taken, { child, package: pkg, path, stage })
      .match(fields.ItemSession, { child, n, package: pkg, path, stage })
      .match(fields.Attempt, { at, child, n, package: pkg, path })
      .find({ at, child, n, package: pkg, path, stage });
  });
  const boundGradableIn = (r: Rule<DeliveryLevel>) => gradableOf.bind(bySession(r));

  /**
   * The subtree each taken item's template processing runs: its own `qti-template-processing`,
   * where it holds a rule (QTI 3.0.1's template processing names no template, unlike response
   * processing's). An item with none is run with no program, so its every variable starts at its
   * declared value.
   */
  const templateRootsOf = query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const taken = boundTaken;
    const { package: pkg, path: item } = v(taken, "taken");
    const {
      package: source,
      path: document,
      start,
      end,
      elementChildren,
    } = v(fields.Node, "inline");

    return r
      .match(taken, { package: pkg, path: item })
      .match(fields.Node, {
        elementChildren,
        end,
        kind: "qti-template-processing",
        package: source,
        parentKind: "qti-assessment-item",
        path: document,
        start,
      })
      .where(r.eq(source, pkg), r.eq(document, item), r.gt(elementChildren, 0n))
      .find({ document, end, package: pkg, path: item, source, start });
  });
  const boundTemplateRootsIn = (r: Rule<DeliveryLevel>) => templateRootsOf.bind(bySession(r));

  /**
   * The program's elements, each of a processing kind, by the machine's token: its document's
   * stored walk (WalkNode).
   */
  const programNodesOf = query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, end, kind, parent } = v(fields.WalkNode, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkNode, { end, kind, package: source, parent, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ end, kind, package: pkg, parent, path: item, start });
  });

  /**
   * The walk's walk_areas of each run's program (WalkArea), by the run's document.
   */
  const walkAreasOf = query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, kind } = v(fields.WalkArea, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkArea, { kind, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ kind, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_categories of each run's program (WalkCategory), by the run's document.
   */
  const walkCategoriesOf = query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, category, filter, at: place } = v(fields.WalkCategory, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkCategory, {
        at: place,
        category,
        filter,
        package: source,
        path: document,
        start,
      })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ category, filter, package: pkg, path: item, place, start });
  });

  /**
   * The walk's walk_coords of each run's program (WalkAreaCoord), by the run's document.
   */
  const walkCoordsOf = query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, c, place } = v(fields.WalkAreaCoord, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkAreaCoord, { c, package: source, path: document, place, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ c, package: pkg, path: item, place, start });
  });

  /**
   * The walk's walk_customs of each run's program (BoundOperator), by the run's document.
   */
  const walkCustomsOf = query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, class: operatorClass } = v(fields.BoundOperator, "walk");
    const { token } = v(fields.OperatorClassToken, "token");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.BoundOperator, {
        class: operatorClass,
        package: source,
        path: document,
        start,
      })
      .match(fields.OperatorClassToken, { class: operatorClass, token })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ class: token, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_equals of each run's program (WalkEqual), by the run's document.
   */
  const walkEqualsOf = query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, lowerIn, mode, upperIn } = v(fields.WalkEqual, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkEqual, { lowerIn, mode, package: source, path: document, start, upperIn })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ lower_in: lowerIn, mode, package: pkg, path: item, start, upper_in: upperIn });
  });

  /**
   * The walk's walk_filters of each run's program (WalkFilter), by the run's document.
   */
  const walkFiltersOf = query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, filter } = v(fields.WalkFilter, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkFilter, { filter, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ filter, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_floats of each run's program (WalkFloat), by the run's document.
   */
  const walkFloatsOf = query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, field, value } = v(fields.WalkFloat, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkFloat, { field, package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ field, package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_idents of each run's program (WalkIdent), by the run's document.
   */
  const walkIdentsOf = query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, identifier } = v(fields.WalkIdent, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkIdent, { identifier, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ identifier, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_integers of each run's program (WalkInteger), by the run's document.
   */
  const walkIntegersOf = query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, field, value } = v(fields.WalkInteger, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkInteger, { field, package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ field, package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_literal_booleans of each run's program (WalkLiteralBoolean), by the run's
   * document.
   */
  const walkLiteralBooleansOf = query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, value } = v(fields.WalkLiteralBoolean, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkLiteralBoolean, { package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_literal_directed_pairs of each run's program (WalkLiteralDirectedPair), by the
   * run's document.
   */
  const walkLiteralDirectedPairsOf = query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, source: pairSource, target } = v(fields.WalkLiteralDirectedPair, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkLiteralDirectedPair, {
        package: source,
        path: document,
        source: pairSource,
        start,
        target,
      })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path: item, source: pairSource, start, target });
  });

  /**
   * The walk's walk_literal_floats of each run's program (WalkLiteralFloat), by the run's document.
   */
  const walkLiteralFloatsOf = query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, base, value } = v(fields.WalkLiteralFloat, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkLiteralFloat, { base, package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ base, package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_literal_integers of each run's program (WalkLiteralInteger), by the run's
   * document.
   */
  const walkLiteralIntegersOf = query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, value } = v(fields.WalkLiteralInteger, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkLiteralInteger, { package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_literal_pairs of each run's program (WalkLiteralPair), by the run's document.
   */
  const walkLiteralPairsOf = query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, greatest, least } = v(fields.WalkLiteralPair, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkLiteralPair, { greatest, least, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ greatest, least, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_literal_points of each run's program (WalkLiteralPoint), by the run's document.
   */
  const walkLiteralPointsOf = query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, x, y } = v(fields.WalkLiteralPoint, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkLiteralPoint, { package: source, path: document, start, x, y })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path: item, start, x, y });
  });

  /**
   * The walk's walk_literal_texts of each run's program (WalkLiteralText), by the run's document.
   */
  const walkLiteralTextsOf = query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, base, value } = v(fields.WalkLiteralText, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkLiteralText, { base, package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ base, package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_names of each run's program (WalkName), by the run's document.
   */
  const walkNamesOf = query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, field, value } = v(fields.WalkName, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkName, { field, package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ field, package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_patterns of each run's program (WalkPattern), by the run's document.
   */
  const walkPatternsOf = query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, program } = v(fields.WalkPattern, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkPattern, { package: source, path: document, program, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path: item, program, start });
  });

  /**
   * The walk's walk_refs of each run's program (WalkRef), by the run's document.
   */
  const walkRefsOf = query(delivery)
    .rule((r) => {
      const boundTemplateRoots = boundTemplateRootsIn(r);
      const roots = boundTemplateRoots;
      const {
        package: pkg,
        path: item,
        source,
        document,
        start: first,
        end: last,
      } = v(roots, "root");
      const { start, field, ref } = v(fields.WalkRef, "walk");

      return r
        .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
        .match(fields.WalkRef, { field, package: source, path: document, ref, start })
        .where(r.ge(start, first), r.lt(start, last))
        .find({ field, package: pkg, path: item, ref, start });
    })
    .rule((r) => {
      const boundTemplateRoots = boundTemplateRootsIn(r);
      const roots = boundTemplateRoots;
      const {
        package: pkg,
        path: item,
        source,
        document,
        start: first,
        end: last,
      } = v(roots, "root");
      const { start } = v(fields.WalkNode, "match");
      const { value } = v(fields.Attribute, "pattern");
      const { identifier } = v(fields.ItemVariable, "declared");

      return r
        .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
        .match(fields.WalkNode, {
          kind: "qti-pattern-match",
          package: source,
          path: document,
          start,
        })
        .match(fields.Attribute, {
          name: "pattern",
          package: source,
          path: document,
          start,
          value,
        })
        .match(fields.ItemVariable, { identifier, package: pkg, path: item })
        .where(
          r.ge(start, first),
          r.lt(start, last),
          r.eq(
            value,
            Text.concat(
              Text.concat(Type.literal(DocWalkIdent.fields.identifier, "{"), identifier),
              "}",
            ),
          ),
        )
        .find({
          field: Type.literal(DocWalkRef.fields.field, "pattern"),
          package: pkg,
          path: item,
          ref: identifier,
          start,
        });
    })
    .rule((r) => {
      const boundTemplateRoots = boundTemplateRootsIn(r);
      const roots = boundTemplateRoots;
      const {
        package: pkg,
        path: item,
        source,
        document,
        start: first,
        end: last,
      } = v(roots, "root");
      const { start } = v(fields.WalkNode, "match");
      const { value } = v(fields.Attribute, "pattern");
      const { identifier } = v(fields.ItemRecordVariable, "declared");

      return r
        .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
        .match(fields.WalkNode, {
          kind: "qti-pattern-match",
          package: source,
          path: document,
          start,
        })
        .match(fields.Attribute, {
          name: "pattern",
          package: source,
          path: document,
          start,
          value,
        })
        .match(fields.ItemRecordVariable, { identifier, package: pkg, path: item })
        .where(
          r.ge(start, first),
          r.lt(start, last),
          r.eq(
            value,
            Text.concat(
              Text.concat(Type.literal(DocWalkIdent.fields.identifier, "{"), identifier),
              "}",
            ),
          ),
        )
        .find({
          field: Type.literal(DocWalkRef.fields.field, "pattern"),
          package: pkg,
          path: item,
          ref: identifier,
          start,
        });
    });

  /**
   * The walk's walk_rounds of each run's program (WalkRound), by the run's document.
   */
  const walkRoundsOf = query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, mode } = v(fields.WalkRound, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkRound, { mode, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ mode, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_texts of each run's program (WalkText), by the run's document.
   */
  const walkTextsOf = query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = v(roots, "root");
    const { start, caseSensitive, substring } = v(fields.WalkText, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkText, {
        caseSensitive,
        package: source,
        path: document,
        start,
        substring,
      })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ case_sensitive: caseSensitive, package: pkg, path: item, start, substring });
  });

  /**
   * The taken items' declarations' nodes of the kinds the machine reads, as the package's
   * publication stores them (DeclarationElement).
   */
  const declarationNodesOf = query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, end, parent, kind } = v(fields.DeclarationElement, "node");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclarationElement, { end, kind, package: pkg, parent, path: item, start })
      .find({ end, kind, package: pkg, parent, path: item, start });
  });

  /**
   * Their attributes the machine reads (DeclarationAttribute).
   */
  const declarationAttributesOf = query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, name, value } = v(fields.DeclarationAttribute, "attribute");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclarationAttribute, { name, package: pkg, path: item, start, value })
      .find({ name, package: pkg, path: item, start, value });
  });

  /**
   * Each qti-value's string value (DeclarationValueText).
   */
  const declarationTextsOf = query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, text } = v(fields.DeclarationValueText, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclarationValueText, { package: pkg, path: item, start, text })
      .find({ package: pkg, path: item, start, text });
  });

  /**
   * The graded items' mappings, by their responses, their defaults and bounds parsed
   * (DeclaredMapping).
   */
  const mappingsOf = query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = v(graded, "graded");
    const { identifier, dflt, lower, upper } = v(fields.DeclaredMapping, "mapping");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredMapping, { dflt, identifier, lower, package: pkg, path: item, upper })
      .find({ dflt, identifier, lower, package: pkg, path: item, upper });
  });

  /**
   * Their area mappings (DeclaredAreaMapping).
   */
  const areaMappingsOf = query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = v(graded, "graded");
    const { identifier, dflt, lower, upper } = v(fields.DeclaredAreaMapping, "mapping");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredAreaMapping, {
        dflt,
        identifier,
        lower,
        package: pkg,
        path: item,
        upper,
      })
      .find({ dflt, identifier, lower, package: pkg, path: item, upper });
  });

  /**
   * Their map entries, each by its element's start, its case sensitivity and mapped value parsed
   * (DeclaredMapEntry).
   */
  const mapEntriesOf = query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, identifier, caseSensitive, value } = v(fields.DeclaredMapEntry, "entry");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredMapEntry, {
        caseSensitive,
        identifier,
        package: pkg,
        path: item,
        start,
        value,
      })
      .find({
        case_sensitive: caseSensitive,
        identifier,
        package: pkg,
        path: item,
        start,
        value,
      });
  });

  /**
   * Their area map entries, each its area's kind and mapped value (DeclaredAreaEntry).
   */
  const areaMapEntriesOf = query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, identifier, kind, value } = v(fields.DeclaredAreaEntry, "entry");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredAreaEntry, {
        identifier,
        kind,
        package: pkg,
        path: item,
        start,
        value,
      })
      .find({ identifier, kind, package: pkg, path: item, start, value });
  });

  /**
   * Each area map entry's coordinates, by its place (DeclaredAreaCoord).
   */
  const areaCoordsOf = query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, place, c } = v(fields.DeclaredAreaCoord, "coordinate");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredAreaCoord, { c, package: pkg, path: item, place, start })
      .find({ c, package: pkg, path: item, place, start });
  });

  /**
   * Their lookup tables, by their outcomes, each its kind (DeclaredLookup).
   */
  const lookupsOf = query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, identifier, kind } = v(fields.DeclaredLookup, "table");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredLookup, { identifier, kind, package: pkg, path: item, start })
      .find({ identifier, kind, package: pkg, path: item, start });
  });

  /**
   * Their match table entries, each its source (DeclaredMatchEntry).
   */
  const matchEntriesOf = query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, identifier, source } = v(fields.DeclaredMatchEntry, "entry");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredMatchEntry, { identifier, package: pkg, path: item, source, start })
      .find({ identifier, package: pkg, path: item, source, start });
  });

  /**
   * Their interpolation table entries, each its source and whether it includes the boundary
   * (DeclaredInterpolationEntry).
   */
  const interpolationEntriesOf = query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, identifier, source, boundary } = v(fields.DeclaredInterpolationEntry, "entry");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredInterpolationEntry, {
        boundary,
        identifier,
        package: pkg,
        path: item,
        source,
        start,
      })
      .find({ boundary, identifier, package: pkg, path: item, source, start });
  });

  /**
   * Each map key, table entry's target and table's default of a text base type, typed
   * (DeclaredValueText).
   */
  const valueTextsOf = query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, base, value } = v(fields.DeclaredValueText, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredValueText, { base, package: pkg, path: item, start, value })
      .find({ base, package: pkg, path: item, start, value });
  });

  /**
   * Each of an integer base type (DeclaredValueInteger).
   */
  const valueIntegersOf = query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, value } = v(fields.DeclaredValueInteger, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredValueInteger, { package: pkg, path: item, start, value })
      .find({ package: pkg, path: item, start, value });
  });

  /**
   * Each of a float or duration base type (DeclaredValueFloat).
   */
  const valueFloatsOf = query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, base, value } = v(fields.DeclaredValueFloat, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredValueFloat, { base, package: pkg, path: item, start, value })
      .find({ base, package: pkg, path: item, start, value });
  });

  /**
   * Each of the boolean base type (DeclaredValueBoolean).
   */
  const valueBooleansOf = query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, value } = v(fields.DeclaredValueBoolean, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredValueBoolean, { package: pkg, path: item, start, value })
      .find({ package: pkg, path: item, start, value });
  });

  /**
   * Each of the pair base type (DeclaredValuePair).
   */
  const valuePairsOf = query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, least, greatest } = v(fields.DeclaredValuePair, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredValuePair, { greatest, least, package: pkg, path: item, start })
      .find({ greatest, least, package: pkg, path: item, start });
  });

  /**
   * Each of the directed pair base type (DeclaredValueDirectedPair).
   */
  const valueDirectedPairsOf = query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, source, target } = v(fields.DeclaredValueDirectedPair, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredValueDirectedPair, {
        package: pkg,
        path: item,
        source,
        start,
        target,
      })
      .find({ package: pkg, path: item, source, start, target });
  });

  /**
   * Each of the point base type (DeclaredValuePoint).
   */
  const valuePointsOf = query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = v(graded, "graded");
    const { start, x, y } = v(fields.DeclaredValuePoint, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredValuePoint, { package: pkg, path: item, start, x, y })
      .find({ package: pkg, path: item, start, x, y });
  });

  /**
   * Each variable the graded items' runs hold and the kind of declaration it is of: its declared
   * variables and its built-ins, as the ledger stores them (SessionVariableName), each kind by the
   * machine's token (VariableKindToken).
   */
  const variableKindsOf = query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = v(graded, "graded");
    const { identifier, declarationKind } = v(fields.SessionVariableName, "variable");
    const { token: kind } = v(fields.VariableKindToken, "kind");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.SessionVariableName, {
        declarationKind,
        identifier,
        package: pkg,
        path: item,
      })
      .match(fields.VariableKindToken, { declarationKind, token: kind })
      .find({ identifier, kind, package: pkg, path: item });
  });

  /**
   * The session's last attempt processed before this one, by its instant: whose completionStatus
   * this one starts from ("It remains with this value for the duration of the item session unless
   * set to a different value", info §2.2.2.3).
   */
  const previousOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
    const { at: earlier } = v(fields.ProcessedAttempt, "earlier");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.ProcessedAttempt, { at: earlier, child, n, package: pkg, path })
      .where(r.lt(earlier, at))
      .find({ child, n, package: pkg, path, previous: r.max(earlier), stage });
  });
  const boundPreviousIn = (r: Rule<DeliveryLevel>) => previousOf.bind(bySession(r));

  /**
   * The attempt's ordinal among its session's attempts, from 1: its numAttempts (§2.2.2.2: "the
   * number of attempts ... increases by 1 at the start of each attempt").
   */
  const ordinalsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
    const { at: earlier } = v(fields.Attempt, "earlier");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.Attempt, { at: earlier, child, n, package: pkg, path })
      .where(r.le(earlier, at))
      .find({ attempts: r.count(), child, package: pkg, path, stage });
  });
  const boundOrdinalsIn = (r: Rule<DeliveryLevel>) => ordinalsOf.bind(bySession(r));

  /**
   * Each taken session's run: its key (child, package, path, stage), the seed its template and
   * response processing draw under (its `takenSessions` row's, which its SessionSeed holds), and
   * the label template processing's draws are made under, by the item's identifier
   * (templateLabel).
   */
  const runsOf = query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const taken = boundTaken;
    const { child, package: pkg, path, seed, stage } = v(taken, "taken");
    const { value: identifier } = v(fields.ObjectIdentifier, "item");

    return r
      .match(taken, { child, package: pkg, path, seed, stage })
      .match(fields.ObjectIdentifier, { package: pkg, path, value: identifier })
      .find({
        child,
        defaulted: Type.literal(DocumentRun.fields.defaulted, false),
        label: Fn.call(templateLabel, { identifier }),
        package: pkg,
        path,
        seed: Fn.call(seedStreamKey, { seed }),
        stage,
      });
  });

  /**
   * The variables the attempt's run is given by its session's own record, each a header that may
   * hold no value: the previous attempt's completionStatus, and each value the session's template
   * processing set, held as the rule that set it says. The machine gives every declared response
   * and numAttempts a header itself, and reads each variable's kind, cardinality and base type from
   * the run's declarations (`values_of`).
   */
  const varsOf = query(delivery)
    .rule((r) => {
      const boundPrevious = boundPreviousIn(r);
      const previous = boundPrevious;
      const { child, package: pkg, path, stage } = v(previous, "previous");

      return r.match(previous, { child, package: pkg, path, stage }).find({
        child,
        holds: Type.literal(DocGiven.fields.holds, "value"),
        identifier: Type.literal(DocGiven.fields.identifier, "completionStatus"),
        package: pkg,
        path,
        stage,
      });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable } = v(fields.ItemSessionValue, "set");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValue, {
          child,
          kind: "template",
          package: pkg,
          path,
          stage,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable } = v(fields.ItemSessionValue, "set");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValue, {
          child,
          kind: "correct",
          package: pkg,
          path,
          stage,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable } = v(fields.ItemSessionValue, "set");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValue, {
          child,
          kind: "default",
          package: pkg,
          path,
          stage,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "default"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    });

  /**
   * Each application of the graded attempt that has its evaluation (OperatorEvaluation), replied or
   * declined, by the run key, at the start of the application's operator: what the machine reads as
   * evaluated, so it demands no application twice and a declined one's value is NULL.
   */
  const evaluationsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
    const { operator } = v(fields.OperatorEvaluation, "evaluation");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.OperatorEvaluation, { at, child, n, operator, package: pkg, path })
      .find({ child, package: pkg, path, stage, start: operator });
  });

  /**
   * The instant of each rubric group's latest person's value at the graded attempt
   * (HumanOperatorValue, append-only, "the latest the one in force"), by the run key and the
   * group's rubric.
   */
  const humanLatestOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
    const { rubric, asserted } = v(fields.HumanOperatorValue, "person");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.HumanOperatorValue, { asserted, at, child, n, package: pkg, path, rubric })
      .find({ at, child, latest: r.max(asserted), n, package: pkg, path, rubric, stage });
  });
  const boundHumanLatestIn = (r: Rule<DeliveryLevel>) => humanLatestOf.bind(bySession(r));

  /**
   * Each person's value in force of a rubric group of the graded attempt, by the run key and the
   * group's rubric: what the grader reads in place of each of the group's draws, where the
   * attempt's run asked a person for it (HumanDemand).
   */
  const humansOf = query(delivery).rule((r) => {
    const boundHumanLatest = boundHumanLatestIn(r);
    const latest = boundHumanLatest;
    const {
      child,
      package: pkg,
      path,
      n,
      stage,
      at,
      rubric,
      latest: asserted,
    } = v(latest, "latest");
    const { score } = v(fields.HumanOperatorValue, "inForce");

    return r
      .match(latest, { at, child, latest: asserted, n, package: pkg, path, rubric, stage })
      .match(fields.HumanOperatorValue, {
        asserted,
        at,
        child,
        n,
        package: pkg,
        path,
        rubric,
        score,
      })
      .find({ child, package: pkg, path, rubric, score, stage });
  });

  /**
   * The feedback a person gave beside a rubric group's value in force (HumanOperatorFeedback, which
   * holds none for an empty one), at that value's own instant, by the run key and the group's
   * rubric: the `feedback` field of the record the grader reads in place of the group's draws, as a
   * reply's feedback is.
   */
  const humanFeedbacksOf = query(delivery).rule((r) => {
    const boundHumanLatest = boundHumanLatestIn(r);
    const latest = boundHumanLatest;
    const {
      child,
      package: pkg,
      path,
      n,
      stage,
      at,
      rubric,
      latest: asserted,
    } = v(latest, "latestFeedback");
    const { feedback } = v(fields.HumanOperatorFeedback, "feedbackInForce");

    return r
      .match(latest, { at, child, latest: asserted, n, package: pkg, path, rubric, stage })
      .match(fields.HumanOperatorFeedback, {
        asserted,
        at,
        child,
        feedback,
        n,
        package: pkg,
        path,
        rubric,
      })
      .find({ child, feedback, package: pkg, path, rubric, stage });
  });

  /**
   * Each reply field a machine gave an application of the graded attempt, by the run key, at the
   * start of the application's operator, a cell of the field's base type: the score `rubric-score`
   * reads (OperatorReply), a float, and the feedback its reply gave (OperatorFeedback, which holds
   * none for an empty one), a string. A decline, or a request with no reply yet, gives none, and
   * the gradable gate holds a pending one back.
   */
  const repliesOf = query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { operator, score } = v(fields.OperatorReply, "reply");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.OperatorReply, { at, child, n, operator, package: pkg, path, score })
        .find({
          child,
          field: Type.literal(DocReply.fields.field, "score"),
          package: pkg,
          path,
          stage,
          start: operator,
          value: QtiValue.make("float", { value: score }),
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { operator, feedback } = v(fields.OperatorFeedback, "feedback");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.OperatorFeedback, { at, child, feedback, n, operator, package: pkg, path })
        .find({
          child,
          field: Type.literal(DocReply.fields.field, "feedback"),
          package: pkg,
          path,
          stage,
          start: operator,
          value: QtiValue.make("string", { value: feedback }),
        });
    });

  /**
   * The registry's table bindings (RegistryBinding): content, the same rows for every run, each
   * closed id by its name (OperatorClassToken, TableRoleToken, RegistryTableName).
   */
  const tableBindingsOf = query(delivery).rule((r) => {
    const { class: operatorClass, place, role, table } = v(fields.RegistryBinding, "binding");
    const { token: classToken } = v(fields.OperatorClassToken, "bindingClass");
    const { token: roleToken } = v(fields.TableRoleToken, "bindingRole");
    const { name: identifier } = v(fields.RegistryTableName, "bindingTable");

    return r
      .match(fields.RegistryBinding, { class: operatorClass, place, role, table })
      .match(fields.OperatorClassToken, { class: operatorClass, token: classToken })
      .match(fields.TableRoleToken, { role, token: roleToken })
      .match(fields.RegistryTableName, { name: identifier, table })
      .find({ class: classToken, identifier, place, role: roleToken });
  });

  /**
   * Every entry of the registry's tables (RegistryEntry), maps' and lists' alike, by its table's
   * name and its key's text.
   */
  const tableEntriesOf = query(delivery).rule((r) => {
    const { key, place, table } = v(fields.RegistryEntry, "entry");
    const { name: identifier } = v(fields.RegistryTableName, "entryTable");
    const { text } = v(fields.RegistryWordText, "entryKey");

    return r
      .match(fields.RegistryEntry, { key, place, table })
      .match(fields.RegistryTableName, { name: identifier, table })
      .match(fields.RegistryWordText, { key, text })
      .find({ identifier, key: text, place });
  });

  /**
   * Each map table's value of each of its keys (RegistryValue), by its table's name and its key's
   * text.
   */
  const tableValuesOf = query(delivery).rule((r) => {
    const { key, table, value } = v(fields.RegistryValue, "value");
    const { name: identifier } = v(fields.RegistryTableName, "valueTable");
    const { text } = v(fields.RegistryWordText, "valueKey");

    return r
      .match(fields.RegistryValue, { key, table, value })
      .match(fields.RegistryTableName, { name: identifier, table })
      .match(fields.RegistryWordText, { key, text })
      .find({ identifier, key: text, value });
  });

  /**
   * The values the run is given that cross as `doc_singles` rows: the session's, none at its take.
   */
  const singlesOf = query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { variable, value } = v(fields.SnapshotSingle, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.SnapshotSingle, { at, child, n, package: pkg, path, value, variable })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value } = v(fields.ItemSessionValueSingle, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueSingle, {
          child,
          kind: "template",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value } = v(fields.ItemSessionValueSingle, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueSingle, {
          child,
          kind: "correct",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value } = v(fields.ItemSessionValueSingle, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueSingle, {
          child,
          kind: "default",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "default"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundOrdinals = boundOrdinalsIn(r);
      const ordinal = boundOrdinals;
      const { child, package: pkg, path, stage, attempts } = v(ordinal, "ordinal");

      return r.match(ordinal, { attempts, child, package: pkg, path, stage }).find({
        child,
        holds: Type.literal(DocGiven.fields.holds, "value"),
        identifier: Type.literal(DocGiven.fields.identifier, "numAttempts"),
        package: pkg,
        path,
        stage,
        value: QtiValue.make("integer", { value: Type.cast(attempts, QtiInteger) }),
      });
    })
    .rule((r) => {
      const boundPrevious = boundPreviousIn(r);
      const previous = boundPrevious;
      const { child, package: pkg, path, n, stage, previous: at } = v(previous, "previous");
      const { completionStatus } = v(fields.ProcessedAttempt, "previousStatus");
      const { token } = v(fields.CompletionStatusToken, "previousToken");

      return r
        .match(previous, { child, n, package: pkg, path, previous: at, stage })
        .match(fields.ProcessedAttempt, { at, child, completionStatus, n, package: pkg, path })
        .match(fields.CompletionStatusToken, { status: completionStatus, token })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: Type.literal(DocGiven.fields.identifier, "completionStatus"),
          package: pkg,
          path,
          stage,
          value: QtiValue.make("identifier", { value: token }),
        });
    });

  /**
   * The values the run is given that cross as `doc_multiples` rows: the session's, none at its
   * take.
   */
  const multiplesOf = query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { variable, value, count } = v(fields.SnapshotMultiple, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.SnapshotMultiple, {
          at,
          child,
          count,
          n,
          package: pkg,
          path,
          value,
          variable,
        })
        .find({
          child,
          count,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value, count } = v(fields.ItemSessionValueMultiple, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueMultiple, {
          child,
          count,
          kind: "template",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          count,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value, count } = v(fields.ItemSessionValueMultiple, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueMultiple, {
          child,
          count,
          kind: "correct",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          count,
          holds: Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value, count } = v(fields.ItemSessionValueMultiple, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueMultiple, {
          child,
          count,
          kind: "default",
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({
          child,
          count,
          holds: Type.literal(DocGiven.fields.holds, "default"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    });

  /**
   * The values the run is given that cross as `doc_ordereds` rows: the session's, none at its take.
   */
  const orderedsOf = query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
      const { variable, value, place } = v(fields.SnapshotOrdered, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.SnapshotOrdered, {
          at,
          child,
          n,
          package: pkg,
          path,
          place,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value, place } = v(fields.ItemSessionValueOrdered, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueOrdered, {
          child,
          kind: "template",
          package: pkg,
          path,
          place,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value, place } = v(fields.ItemSessionValueOrdered, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueOrdered, {
          child,
          kind: "correct",
          package: pkg,
          path,
          place,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = v(attempt, "attempt");
      const { variable, value, place } = v(fields.ItemSessionValueOrdered, "value");

      return r
        .match(attempt, { child, package: pkg, path, stage })
        .match(fields.ItemSessionValueOrdered, {
          child,
          kind: "default",
          package: pkg,
          path,
          place,
          stage,
          value,
          variable,
        })
        .find({
          child,
          holds: Type.literal(DocGiven.fields.holds, "default"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    });

  /**
   * The values the run is given that cross as `doc_fields` rows: the session's, none at its take.
   */
  const recordsOf = query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = v(attempt, "attempt");
    const { variable, value, field } = v(fields.SnapshotRecord, "value");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.SnapshotRecord, { at, child, field, n, package: pkg, path, value, variable })
      .find({
        child,
        field,
        holds: Type.literal(DocGiven.fields.holds, "value"),
        identifier: variable,
        package: pkg,
        path,
        stage,
        value,
      });
  });

  return {
    area_coords: areaCoordsOf,
    area_entries: areaMapEntriesOf,
    area_mappings: areaMappingsOf,
    declaration_attributes: declarationAttributesOf,
    declaration_texts: declarationTextsOf,
    declarations: declarationNodesOf,
    evaluations: evaluationsOf,
    fields: recordsOf,
    human_feedbacks: humanFeedbacksOf,
    humans: humansOf,
    interpolation_entries: interpolationEntriesOf,
    kinds: variableKindsOf,
    lookups: lookupsOf,
    map_entries: mapEntriesOf,
    mappings: mappingsOf,
    match_entries: matchEntriesOf,
    multiples: multiplesOf,
    ordereds: orderedsOf,
    programs: programNodesOf,
    replies: repliesOf,
    runs: runsOf,
    singles: singlesOf,
    table_bindings: tableBindingsOf,
    table_entries: tableEntriesOf,
    table_values: tableValuesOf,
    taken: takenOf,
    value_booleans: valueBooleansOf,
    value_directed_pairs: valueDirectedPairsOf,
    value_floats: valueFloatsOf,
    value_integers: valueIntegersOf,
    value_pairs: valuePairsOf,
    value_points: valuePointsOf,
    value_texts: valueTextsOf,
    vars: varsOf,
    walk_areas: walkAreasOf,
    walk_categories: walkCategoriesOf,
    walk_coords: walkCoordsOf,
    walk_customs: walkCustomsOf,
    walk_equals: walkEqualsOf,
    walk_filters: walkFiltersOf,
    walk_floats: walkFloatsOf,
    walk_idents: walkIdentsOf,
    walk_integers: walkIntegersOf,
    walk_literal_booleans: walkLiteralBooleansOf,
    walk_literal_directed_pairs: walkLiteralDirectedPairsOf,
    walk_literal_floats: walkLiteralFloatsOf,
    walk_literal_integers: walkLiteralIntegersOf,
    walk_literal_pairs: walkLiteralPairsOf,
    walk_literal_points: walkLiteralPointsOf,
    walk_literal_texts: walkLiteralTextsOf,
    walk_names: walkNamesOf,
    walk_patterns: walkPatternsOf,
    walk_refs: walkRefsOf,
    walk_rounds: walkRoundsOf,
    walk_texts: walkTextsOf,
  } as const;
};

/**
 * Template processing at the take, in the stratum that writes the taken item sessions
 * (decideStage's, qti-pie's take's), over the call's `takenSessions`: the machine's one run of
 * every taken session's item's template processing (`templateProcessingOf` over takeArgumentsOf),
 * and what it set, as the run reports it, an entry only where its value is not identical to the one
 * the run began with: each template variable's value (kind `template`, `qti-set-template-value`),
 * each response's correct response (kind `correct`, `qti-set-correct-response`) and each response's
 * and outcome's default (kind `default`, `qti-set-default-value`), each row by the ledger's laws on
 * ItemSessionValue (`settable`). A value set to NULL over a non-NULL one is its header with no
 * value row. Nothing declared is copied: a declared value is the content's, and response processing
 * layers the session's set values over it. Each value is in the relation of its cardinality, a
 * cell. A record has no session relation, so nothing of a record is written. Beside them, in the
 * same stratum, the record each session begins with (the Start family): the machine's run of its
 * start, given what the template run set as the take stores it, since no read of the stratum sees
 * what it writes.
 */
export const takeValuesOf = (delivery: DeliveryLevel) => {
  const fields = delivery.relations;

  /**
   * The taken sessions: the call's `takenSessions` relation parameter, of SessionSeed's heading,
   * which a program binds once, to the item sessions it takes in the same stratum, each by its key
   * with the seed its template and response processing draw under: an item stage's one session (the
   * app's decideStage), a test's one per member (qti-pie's take). Every read of a stratum sees the
   * state before it, so the take reads its sessions from the parameter, never from what it writes.
   */
  const gradedSitting = fields.SessionSeed;

  /**
   * A query over the taken sessions, bound in the rule that reads it to the call's own
   * `takenSessions`.
   */
  const bySession = (r: Rule<DeliveryLevel>) => ({
    takenSessions: r.relation("takenSessions", gradedSitting),
  });

  /**
   * The arguments of the take's run, bound to the call's taken sessions.
   */
  const args = takeArgumentsOf(delivery);
  const boundTakenIn = (r: Rule<DeliveryLevel>) => args.taken.bind(bySession(r));

  /**
   * The machine's run of the taken sessions' template processing: one call, every argument a query
   * over the taken sessions, so every insert below and the start's readers read one evaluation of
   * it.
   */
  const runIn = (r: Rule<DeliveryLevel>) =>
    Fn.row(templateProcessingOf, {
      area_coords: args.area_coords.bind(bySession(r)),
      area_entries: args.area_entries.bind(bySession(r)),
      area_mappings: args.area_mappings.bind(bySession(r)),
      declaration_attributes: args.declaration_attributes.bind(bySession(r)),
      declaration_texts: args.declaration_texts.bind(bySession(r)),
      declarations: args.declarations.bind(bySession(r)),
      fields: args.fields.bind(bySession(r)),
      interpolation_entries: args.interpolation_entries.bind(bySession(r)),
      kinds: args.kinds.bind(bySession(r)),
      lookups: args.lookups.bind(bySession(r)),
      map_entries: args.map_entries.bind(bySession(r)),
      mappings: args.mappings.bind(bySession(r)),
      match_entries: args.match_entries.bind(bySession(r)),
      multiples: args.multiples.bind(bySession(r)),
      ordereds: args.ordereds.bind(bySession(r)),
      programs: args.programs.bind(bySession(r)),
      replies: args.replies.bind(bySession(r)),
      runs: args.runs.bind(bySession(r)),
      singles: args.singles.bind(bySession(r)),
      table_bindings: args.table_bindings,
      table_entries: args.table_entries,
      table_values: args.table_values,
      value_booleans: args.value_booleans.bind(bySession(r)),
      value_directed_pairs: args.value_directed_pairs.bind(bySession(r)),
      value_floats: args.value_floats.bind(bySession(r)),
      value_integers: args.value_integers.bind(bySession(r)),
      value_pairs: args.value_pairs.bind(bySession(r)),
      value_points: args.value_points.bind(bySession(r)),
      value_texts: args.value_texts.bind(bySession(r)),
      vars: args.vars.bind(bySession(r)),
      walk_areas: args.walk_areas.bind(bySession(r)),
      walk_categories: args.walk_categories.bind(bySession(r)),
      walk_coords: args.walk_coords.bind(bySession(r)),
      walk_customs: args.walk_customs.bind(bySession(r)),
      walk_equals: args.walk_equals.bind(bySession(r)),
      walk_filters: args.walk_filters.bind(bySession(r)),
      walk_floats: args.walk_floats.bind(bySession(r)),
      walk_idents: args.walk_idents.bind(bySession(r)),
      walk_integers: args.walk_integers.bind(bySession(r)),
      walk_literal_booleans: args.walk_literal_booleans.bind(bySession(r)),
      walk_literal_directed_pairs: args.walk_literal_directed_pairs.bind(bySession(r)),
      walk_literal_floats: args.walk_literal_floats.bind(bySession(r)),
      walk_literal_integers: args.walk_literal_integers.bind(bySession(r)),
      walk_literal_pairs: args.walk_literal_pairs.bind(bySession(r)),
      walk_literal_points: args.walk_literal_points.bind(bySession(r)),
      walk_literal_texts: args.walk_literal_texts.bind(bySession(r)),
      walk_names: args.walk_names.bind(bySession(r)),
      walk_patterns: args.walk_patterns.bind(bySession(r)),
      walk_refs: args.walk_refs.bind(bySession(r)),
      walk_rounds: args.walk_rounds.bind(bySession(r)),
      walk_texts: args.walk_texts.bind(bySession(r)),
    });

  /**
   * What the run set of each variable, by item and kind, whose value rows its relations hold.
   */
  const set = ChangeSet.empty(delivery).insert(
    fields.ItemSessionValue,
    query(delivery)
      .rule((r) => {
        const boundTaken = boundTakenIn(r);
        const run = runIn(r);
        const out = run;
        const taken = boundTaken;
        const { child, package: pkg, path, stage } = v(taken, "taken");
        const { identifier, card } = v(out.vars, "set");

        return r
          .match(taken, { child, package: pkg, path, stage })
          .match(out.vars, {
            card,
            child,
            holds: "value",
            identifier,
            kind: "template",
            package: pkg,
            path,
            stage,
          })
          .where(r.ne(card, "record"))
          .find({
            child,
            kind: SessionValueKind.handle("template"),
            package: pkg,
            path,
            stage,
            variable: identifier,
          });
      })
      .rule((r) => {
        const boundTaken = boundTakenIn(r);
        const run = runIn(r);
        const out = run;
        const taken = boundTaken;
        const { child, package: pkg, path, stage } = v(taken, "taken");
        const { identifier, card } = v(out.vars, "set");

        return r
          .match(taken, { child, package: pkg, path, stage })
          .match(out.vars, {
            card,
            child,
            holds: "correct",
            identifier,
            kind: "response",
            package: pkg,
            path,
            stage,
          })
          .where(r.ne(card, "record"))
          .find({
            child,
            kind: SessionValueKind.handle("correct"),
            package: pkg,
            path,
            stage,
            variable: identifier,
          });
      })
      .rule((r) => {
        const boundTaken = boundTakenIn(r);
        const run = runIn(r);
        const out = run;
        const taken = boundTaken;
        const { child, package: pkg, path, stage } = v(taken, "taken");
        const { identifier, card, kind } = v(out.vars, "set");

        return r
          .match(taken, { child, package: pkg, path, stage })
          .match(out.vars, {
            card,
            child,
            holds: "default",
            identifier,
            kind,
            package: pkg,
            path,
            stage,
          })
          .where(r.ne(card, "record"), r.in(kind, ["response", "outcome"]))
          .find({
            child,
            kind: SessionValueKind.handle("default"),
            package: pkg,
            path,
            stage,
            variable: identifier,
          });
      }),
  );

  /**
   * The run's single values of kind `template`.
   */
  const templateSingles = ChangeSet.empty(delivery).insert(
    fields.ItemSessionValueSingle,
    query(delivery).rule((r) => {
      const boundTaken = boundTakenIn(r);
      const run = runIn(r);
      const out = run;
      const taken = boundTaken;
      const { child, package: pkg, path, stage } = v(taken, "taken");
      const { identifier } = v(out.vars, "set");
      const { value } = v(out.values, "value");

      return r
        .match(taken, { child, package: pkg, path, stage })
        .match(out.vars, {
          card: "single",
          child,
          holds: "value",
          identifier,
          kind: "template",
          package: pkg,
          path,
          stage,
        })
        .match(out.values, {
          child,
          holds: "value",
          identifier,
          package: pkg,
          path,
          place: 0n,
          stage,
          value,
        })
        .find({
          child,
          kind: SessionValueKind.handle("template"),
          package: pkg,
          path,
          stage,
          value,
          variable: identifier,
        });
    }),
  );

  /**
   * The run's single values of kind `correct`.
   */
  const correctSingles = ChangeSet.empty(delivery).insert(
    fields.ItemSessionValueSingle,
    query(delivery).rule((r) => {
      const boundTaken = boundTakenIn(r);
      const run = runIn(r);
      const out = run;
      const taken = boundTaken;
      const { child, package: pkg, path, stage } = v(taken, "taken");
      const { identifier } = v(out.vars, "set");
      const { value } = v(out.values, "value");

      return r
        .match(taken, { child, package: pkg, path, stage })
        .match(out.vars, {
          card: "single",
          child,
          holds: "correct",
          identifier,
          kind: "response",
          package: pkg,
          path,
          stage,
        })
        .match(out.values, {
          child,
          holds: "correct",
          identifier,
          package: pkg,
          path,
          place: 0n,
          stage,
          value,
        })
        .find({
          child,
          kind: SessionValueKind.handle("correct"),
          package: pkg,
          path,
          stage,
          value,
          variable: identifier,
        });
    }),
  );

  /**
   * The run's single values of kind `default`.
   */
  const defaultSingles = ChangeSet.empty(delivery).insert(
    fields.ItemSessionValueSingle,
    query(delivery).rule((r) => {
      const boundTaken = boundTakenIn(r);
      const run = runIn(r);
      const out = run;
      const taken = boundTaken;
      const { child, package: pkg, path, stage } = v(taken, "taken");
      const { identifier, kind } = v(out.vars, "set");
      const { value } = v(out.values, "value");

      return r
        .match(taken, { child, package: pkg, path, stage })
        .match(out.vars, {
          card: "single",
          child,
          holds: "default",
          identifier,
          kind,
          package: pkg,
          path,
          stage,
        })
        .match(out.values, {
          child,
          holds: "default",
          identifier,
          package: pkg,
          path,
          place: 0n,
          stage,
          value,
        })
        .where(r.in(kind, ["response", "outcome"]))
        .find({
          child,
          kind: SessionValueKind.handle("default"),
          package: pkg,
          path,
          stage,
          value,
          variable: identifier,
        });
    }),
  );

  /**
   * The run's multiple values of kind `template`.
   */
  const templateMultiples = ChangeSet.empty(delivery).insert(
    fields.ItemSessionValueMultiple,
    query(delivery).rule((r) => {
      const bag = query(delivery)
        .rule((q) => {
          const boundTaken = boundTakenIn(q);
          const run = runIn(q);
          const out = run;
          const taken = boundTaken;
          const { child, package: pkg, path, stage } = v(taken, "taken");
          const { identifier } = v(out.vars, "set");
          const { value, place } = v(out.values, "value");

          return q
            .match(taken, { child, package: pkg, path, stage })
            .match(out.vars, {
              card: "multiple",
              child,
              holds: "value",
              identifier,
              kind: "template",
              package: pkg,
              path,
              stage,
            })
            .match(out.values, {
              child,
              holds: "value",
              identifier,
              package: pkg,
              path,
              place,
              stage,
              value,
            })
            .find({ child, identifier, package: pkg, path, place, stage, value });
        })
        .bind(bySession(r));
      const { child, stage, package: pkg, path, identifier, place, value } = v(bag, "copy");

      return r.match(bag, { child, identifier, package: pkg, path, place, stage, value }).find({
        child,
        count: r.count(),
        kind: SessionValueKind.handle("template"),
        package: pkg,
        path,
        stage,
        value,
        variable: identifier,
      });
    }),
  );

  /**
   * The run's multiple values of kind `correct`.
   */
  const correctMultiples = ChangeSet.empty(delivery).insert(
    fields.ItemSessionValueMultiple,
    query(delivery).rule((r) => {
      const bag = query(delivery)
        .rule((q) => {
          const boundTaken = boundTakenIn(q);
          const run = runIn(q);
          const out = run;
          const taken = boundTaken;
          const { child, package: pkg, path, stage } = v(taken, "taken");
          const { identifier } = v(out.vars, "set");
          const { value, place } = v(out.values, "value");

          return q
            .match(taken, { child, package: pkg, path, stage })
            .match(out.vars, {
              card: "multiple",
              child,
              holds: "correct",
              identifier,
              kind: "response",
              package: pkg,
              path,
              stage,
            })
            .match(out.values, {
              child,
              holds: "correct",
              identifier,
              package: pkg,
              path,
              place,
              stage,
              value,
            })
            .find({ child, identifier, package: pkg, path, place, stage, value });
        })
        .bind(bySession(r));
      const { child, stage, package: pkg, path, identifier, place, value } = v(bag, "copy");

      return r.match(bag, { child, identifier, package: pkg, path, place, stage, value }).find({
        child,
        count: r.count(),
        kind: SessionValueKind.handle("correct"),
        package: pkg,
        path,
        stage,
        value,
        variable: identifier,
      });
    }),
  );

  /**
   * The run's multiple values of kind `default`.
   */
  const defaultMultiples = ChangeSet.empty(delivery).insert(
    fields.ItemSessionValueMultiple,
    query(delivery).rule((r) => {
      const bag = query(delivery)
        .rule((q) => {
          const boundTaken = boundTakenIn(q);
          const run = runIn(q);
          const out = run;
          const taken = boundTaken;
          const { child, package: pkg, path, stage } = v(taken, "taken");
          const { identifier, kind } = v(out.vars, "set");
          const { value, place } = v(out.values, "value");

          return q
            .match(taken, { child, package: pkg, path, stage })
            .match(out.vars, {
              card: "multiple",
              child,
              holds: "default",
              identifier,
              kind,
              package: pkg,
              path,
              stage,
            })
            .match(out.values, {
              child,
              holds: "default",
              identifier,
              package: pkg,
              path,
              place,
              stage,
              value,
            })
            .where(q.in(kind, ["response", "outcome"]))
            .find({ child, identifier, package: pkg, path, place, stage, value });
        })
        .bind(bySession(r));
      const { child, stage, package: pkg, path, identifier, place, value } = v(bag, "copy");

      return r.match(bag, { child, identifier, package: pkg, path, place, stage, value }).find({
        child,
        count: r.count(),
        kind: SessionValueKind.handle("default"),
        package: pkg,
        path,
        stage,
        value,
        variable: identifier,
      });
    }),
  );

  /**
   * The run's ordered values of kind `template`.
   */
  const templateOrdereds = ChangeSet.empty(delivery).insert(
    fields.ItemSessionValueOrdered,
    query(delivery).rule((r) => {
      const boundTaken = boundTakenIn(r);
      const run = runIn(r);
      const out = run;
      const taken = boundTaken;
      const { child, package: pkg, path, stage } = v(taken, "taken");
      const { identifier } = v(out.vars, "set");
      const { value, place } = v(out.values, "value");

      return r
        .match(taken, { child, package: pkg, path, stage })
        .match(out.vars, {
          card: "ordered",
          child,
          holds: "value",
          identifier,
          kind: "template",
          package: pkg,
          path,
          stage,
        })
        .match(out.values, {
          child,
          holds: "value",
          identifier,
          package: pkg,
          path,
          place,
          stage,
          value,
        })
        .find({
          child,
          kind: SessionValueKind.handle("template"),
          package: pkg,
          path,
          place,
          stage,
          value,
          variable: identifier,
        });
    }),
  );

  /**
   * The run's ordered values of kind `correct`.
   */
  const correctOrdereds = ChangeSet.empty(delivery).insert(
    fields.ItemSessionValueOrdered,
    query(delivery).rule((r) => {
      const boundTaken = boundTakenIn(r);
      const run = runIn(r);
      const out = run;
      const taken = boundTaken;
      const { child, package: pkg, path, stage } = v(taken, "taken");
      const { identifier } = v(out.vars, "set");
      const { value, place } = v(out.values, "value");

      return r
        .match(taken, { child, package: pkg, path, stage })
        .match(out.vars, {
          card: "ordered",
          child,
          holds: "correct",
          identifier,
          kind: "response",
          package: pkg,
          path,
          stage,
        })
        .match(out.values, {
          child,
          holds: "correct",
          identifier,
          package: pkg,
          path,
          place,
          stage,
          value,
        })
        .find({
          child,
          kind: SessionValueKind.handle("correct"),
          package: pkg,
          path,
          place,
          stage,
          value,
          variable: identifier,
        });
    }),
  );

  /**
   * The run's ordered values of kind `default`.
   */
  const defaultOrdereds = ChangeSet.empty(delivery).insert(
    fields.ItemSessionValueOrdered,
    query(delivery).rule((r) => {
      const boundTaken = boundTakenIn(r);
      const run = runIn(r);
      const out = run;
      const taken = boundTaken;
      const { child, package: pkg, path, stage } = v(taken, "taken");
      const { identifier, kind } = v(out.vars, "set");
      const { value, place } = v(out.values, "value");

      return r
        .match(taken, { child, package: pkg, path, stage })
        .match(out.vars, {
          card: "ordered",
          child,
          holds: "default",
          identifier,
          kind,
          package: pkg,
          path,
          stage,
        })
        .match(out.values, {
          child,
          holds: "default",
          identifier,
          package: pkg,
          path,
          place,
          stage,
          value,
        })
        .where(r.in(kind, ["response", "outcome"]))
        .find({
          child,
          kind: SessionValueKind.handle("default"),
          package: pkg,
          path,
          place,
          stage,
          value,
          variable: identifier,
        });
    }),
  );

  /**
   * The start run's arguments that hold no rows.
   */
  const noEvaluations = query(delivery).rule((r) =>
    r.where(r.or()).find({
      child: Type.literal(DocEvaluation.fields.child, "x"),
      package: Type.literal(DocEvaluation.fields.package, ""),
      path: Type.literal(DocEvaluation.fields.path, ""),
      stage: Type.literal(DocEvaluation.fields.stage, 0n),
      start: Type.literal(DocEvaluation.fields.start, 0n),
    }),
  );
  const noHumanFeedbacks = query(delivery).rule((r) =>
    r.where(r.or()).find({
      child: Type.literal(DocHumanFeedback.fields.child, "x"),
      feedback: Type.literal(DocHumanFeedback.fields.feedback, ""),
      package: Type.literal(DocHumanFeedback.fields.package, ""),
      path: Type.literal(DocHumanFeedback.fields.path, ""),
      rubric: Type.literal(DocHumanFeedback.fields.rubric, ""),
      stage: Type.literal(DocHumanFeedback.fields.stage, 0n),
    }),
  );
  const noHumans = query(delivery).rule((r) =>
    r.where(r.or()).find({
      child: Type.literal(DocHuman.fields.child, "x"),
      package: Type.literal(DocHuman.fields.package, ""),
      path: Type.literal(DocHuman.fields.path, ""),
      rubric: Type.literal(DocHuman.fields.rubric, ""),
      score: Type.literal(DocHuman.fields.score, 0),
      stage: Type.literal(DocHuman.fields.stage, 0n),
    }),
  );
  const noPrograms = query(delivery).rule((r) =>
    r.where(r.or()).find({
      end: Type.literal(ProgramNode.fields.end, 0n),
      kind: Type.literal(ProgramNode.fields.kind, "qti-response-processing"),
      package: Type.literal(ProgramNode.fields.package, ""),
      parent: Type.literal(ProgramNode.fields.parent, 0n),
      path: Type.literal(ProgramNode.fields.path, ""),
      start: Type.literal(ProgramNode.fields.start, 0n),
    }),
  );
  const noWalkAreas = query(delivery).rule((r) =>
    r.where(r.or()).find({
      kind: Type.literal(DocWalkArea.fields.kind, "everywhere"),
      package: Type.literal(DocWalkArea.fields.package, ""),
      path: Type.literal(DocWalkArea.fields.path, ""),
      start: Type.literal(DocWalkArea.fields.start, 0n),
    }),
  );
  const noWalkCategories = query(delivery).rule((r) =>
    r.where(r.or()).find({
      category: Type.literal(DocWalkCategory.fields.category, ""),
      filter: Type.literal(DocWalkCategory.fields.filter, "include"),
      package: Type.literal(DocWalkCategory.fields.package, ""),
      path: Type.literal(DocWalkCategory.fields.path, ""),
      place: Type.literal(DocWalkCategory.fields.place, 0n),
      start: Type.literal(DocWalkCategory.fields.start, 0n),
    }),
  );
  const noWalkCoords = query(delivery).rule((r) =>
    r.where(r.or()).find({
      c: Type.literal(DocWalkCoord.fields.c, 0),
      package: Type.literal(DocWalkCoord.fields.package, ""),
      path: Type.literal(DocWalkCoord.fields.path, ""),
      place: Type.literal(DocWalkCoord.fields.place, 0),
      start: Type.literal(DocWalkCoord.fields.start, 0n),
    }),
  );
  const noWalkCustoms = query(delivery).rule((r) =>
    r.where(r.or()).find({
      class: Type.literal(DocWalkCustom.fields.class, "rubric-score"),
      package: Type.literal(DocWalkCustom.fields.package, ""),
      path: Type.literal(DocWalkCustom.fields.path, ""),
      start: Type.literal(DocWalkCustom.fields.start, 0n),
    }),
  );
  const noWalkEquals = query(delivery).rule((r) =>
    r.where(r.or()).find({
      lower_in: Type.literal(DocWalkEqual.fields.lower_in, true),
      mode: Type.literal(DocWalkEqual.fields.mode, "exact"),
      package: Type.literal(DocWalkEqual.fields.package, ""),
      path: Type.literal(DocWalkEqual.fields.path, ""),
      start: Type.literal(DocWalkEqual.fields.start, 0n),
      upper_in: Type.literal(DocWalkEqual.fields.upper_in, true),
    }),
  );
  const noWalkFilters = query(delivery).rule((r) =>
    r.where(r.or()).find({
      filter: Type.literal(DocWalkFilter.fields.filter, "include"),
      package: Type.literal(DocWalkFilter.fields.package, ""),
      path: Type.literal(DocWalkFilter.fields.path, ""),
      start: Type.literal(DocWalkFilter.fields.start, 0n),
    }),
  );
  const noWalkFloats = query(delivery).rule((r) =>
    r.where(r.or()).find({
      field: Type.literal(DocWalkFloat.fields.field, "frange.lo"),
      package: Type.literal(DocWalkFloat.fields.package, ""),
      path: Type.literal(DocWalkFloat.fields.path, ""),
      start: Type.literal(DocWalkFloat.fields.start, 0n),
      value: Type.literal(DocWalkFloat.fields.value, 0),
    }),
  );
  const noWalkIdents = query(delivery).rule((r) =>
    r.where(r.or()).find({
      identifier: Type.literal(DocWalkIdent.fields.identifier, ""),
      package: Type.literal(DocWalkIdent.fields.package, ""),
      path: Type.literal(DocWalkIdent.fields.path, ""),
      start: Type.literal(DocWalkIdent.fields.start, 0n),
    }),
  );
  const noWalkIntegers = query(delivery).rule((r) =>
    r.where(r.or()).find({
      field: Type.literal(DocWalkInteger.fields.field, "range.lo"),
      package: Type.literal(DocWalkInteger.fields.package, ""),
      path: Type.literal(DocWalkInteger.fields.path, ""),
      start: Type.literal(DocWalkInteger.fields.start, 0n),
      value: Type.literal(DocWalkInteger.fields.value, 0n),
    }),
  );
  const noWalkLiteralBooleans = query(delivery).rule((r) =>
    r.where(r.or()).find({
      package: Type.literal(DocWalkLiteralBoolean.fields.package, ""),
      path: Type.literal(DocWalkLiteralBoolean.fields.path, ""),
      start: Type.literal(DocWalkLiteralBoolean.fields.start, 0n),
      value: Type.literal(DocWalkLiteralBoolean.fields.value, false),
    }),
  );
  const noWalkLiteralDirectedPairs = query(delivery).rule((r) =>
    r.where(r.or()).find({
      package: Type.literal(DocWalkLiteralDirectedPair.fields.package, ""),
      path: Type.literal(DocWalkLiteralDirectedPair.fields.path, ""),
      source: Type.literal(DocWalkLiteralDirectedPair.fields.source, ""),
      start: Type.literal(DocWalkLiteralDirectedPair.fields.start, 0n),
      target: Type.literal(DocWalkLiteralDirectedPair.fields.target, ""),
    }),
  );
  const noWalkLiteralFloats = query(delivery).rule((r) =>
    r.where(r.or()).find({
      base: Type.literal(DocWalkLiteralFloat.fields.base, "float"),
      package: Type.literal(DocWalkLiteralFloat.fields.package, ""),
      path: Type.literal(DocWalkLiteralFloat.fields.path, ""),
      start: Type.literal(DocWalkLiteralFloat.fields.start, 0n),
      value: Type.literal(DocWalkLiteralFloat.fields.value, 0),
    }),
  );
  const noWalkLiteralIntegers = query(delivery).rule((r) =>
    r.where(r.or()).find({
      package: Type.literal(DocWalkLiteralInteger.fields.package, ""),
      path: Type.literal(DocWalkLiteralInteger.fields.path, ""),
      start: Type.literal(DocWalkLiteralInteger.fields.start, 0n),
      value: Type.literal(DocWalkLiteralInteger.fields.value, 0n),
    }),
  );
  const noWalkLiteralPairs = query(delivery).rule((r) =>
    r.where(r.or()).find({
      greatest: Type.literal(DocWalkLiteralPair.fields.greatest, ""),
      least: Type.literal(DocWalkLiteralPair.fields.least, ""),
      package: Type.literal(DocWalkLiteralPair.fields.package, ""),
      path: Type.literal(DocWalkLiteralPair.fields.path, ""),
      start: Type.literal(DocWalkLiteralPair.fields.start, 0n),
    }),
  );
  const noWalkLiteralPoints = query(delivery).rule((r) =>
    r.where(r.or()).find({
      package: Type.literal(DocWalkLiteralPoint.fields.package, ""),
      path: Type.literal(DocWalkLiteralPoint.fields.path, ""),
      start: Type.literal(DocWalkLiteralPoint.fields.start, 0n),
      x: Type.literal(DocWalkLiteralPoint.fields.x, 0n),
      y: Type.literal(DocWalkLiteralPoint.fields.y, 0n),
    }),
  );
  const noWalkLiteralTexts = query(delivery).rule((r) =>
    r.where(r.or()).find({
      base: Type.literal(DocWalkLiteralText.fields.base, "string"),
      package: Type.literal(DocWalkLiteralText.fields.package, ""),
      path: Type.literal(DocWalkLiteralText.fields.path, ""),
      start: Type.literal(DocWalkLiteralText.fields.start, 0n),
      value: Type.literal(DocWalkLiteralText.fields.value, "-"),
    }),
  );
  const noWalkNames = query(delivery).rule((r) =>
    r.where(r.or()).find({
      field: Type.literal(DocWalkName.fields.field, "base"),
      package: Type.literal(DocWalkName.fields.package, ""),
      path: Type.literal(DocWalkName.fields.path, ""),
      start: Type.literal(DocWalkName.fields.start, 0n),
      value: Type.literal(DocWalkName.fields.value, ""),
    }),
  );
  const noWalkPatterns = query(delivery).rule((r) =>
    r.where(r.or()).find({
      package: Type.literal(DocWalkPattern.fields.package, ""),
      path: Type.literal(DocWalkPattern.fields.path, ""),
      program: Type.literal(DocWalkPattern.fields.program, ""),
      start: Type.literal(DocWalkPattern.fields.start, 0n),
    }),
  );
  const noWalkRefs = query(delivery).rule((r) =>
    r.where(r.or()).find({
      field: Type.literal(DocWalkRef.fields.field, "pattern"),
      package: Type.literal(DocWalkRef.fields.package, ""),
      path: Type.literal(DocWalkRef.fields.path, ""),
      ref: Type.literal(DocWalkRef.fields.ref, ""),
      start: Type.literal(DocWalkRef.fields.start, 0n),
    }),
  );
  const noWalkRounds = query(delivery).rule((r) =>
    r.where(r.or()).find({
      mode: Type.literal(DocWalkRound.fields.mode, "significantFigures"),
      package: Type.literal(DocWalkRound.fields.package, ""),
      path: Type.literal(DocWalkRound.fields.path, ""),
      start: Type.literal(DocWalkRound.fields.start, 0n),
    }),
  );
  const noWalkTexts = query(delivery).rule((r) =>
    r.where(r.or()).find({
      case_sensitive: Type.literal(DocWalkText.fields.case_sensitive, true),
      package: Type.literal(DocWalkText.fields.package, ""),
      path: Type.literal(DocWalkText.fields.path, ""),
      start: Type.literal(DocWalkText.fields.start, 0n),
      substring: Type.literal(DocWalkText.fields.substring, false),
    }),
  );

  /**
   * Each value the template run set, a header held as the rule that set it says: the machine reads
   * its kind and cardinality from the run's declarations (`values_of`).
   */
  const startVarsOf = query(delivery)
    .rule((r) => {
      const run = runIn(r);
      const {
        card,
        child,
        holds,
        identifier,
        kind,
        package: pkg,
        path,
        stage,
      } = v(run.vars, "startSet");

      return r
        .match(run.vars, { card, child, holds, identifier, kind, package: pkg, path, stage })
        .where(r.ne(card, "record"), r.eq(holds, "value"), r.eq(kind, "template"))
        .find({
          child,
          holds,
          identifier: Type.cast(identifier, DocGiven.fields.identifier),
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const run = runIn(r);
      const {
        card,
        child,
        holds,
        identifier,
        kind,
        package: pkg,
        path,
        stage,
      } = v(run.vars, "startSet");

      return r
        .match(run.vars, { card, child, holds, identifier, kind, package: pkg, path, stage })
        .where(r.ne(card, "record"), r.eq(holds, "correct"), r.eq(kind, "response"))
        .find({
          child,
          holds,
          identifier: Type.cast(identifier, DocGiven.fields.identifier),
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const run = runIn(r);
      const {
        card,
        child,
        holds,
        identifier,
        kind,
        package: pkg,
        path,
        stage,
      } = v(run.vars, "startSet");

      return r
        .match(run.vars, { card, child, holds, identifier, kind, package: pkg, path, stage })
        .where(r.ne(card, "record"), r.eq(holds, "default"), r.in(kind, ["response", "outcome"]))
        .find({
          child,
          holds,
          identifier: Type.cast(identifier, DocGiven.fields.identifier),
          package: pkg,
          path,
          stage,
        });
    });

  /**
   * The template run's single values, of what it set.
   */
  const startSinglesOf = query(delivery)
    .rule((r) => {
      const run = runIn(r);
      const { child, holds, identifier, kind, package: pkg, path, stage } = v(run.vars, "startSet");
      const { value } = v(run.values, "startSetValue");

      return r
        .match(run.vars, {
          card: "single",
          child,
          holds,
          identifier,
          kind,
          package: pkg,
          path,
          stage,
        })
        .match(run.values, {
          child,
          holds,
          identifier,
          package: pkg,
          path,
          place: 0n,
          stage,
          value,
        })
        .where(r.eq(holds, "value"), r.eq(kind, "template"))
        .find({ child, holds, identifier, package: pkg, path, stage, value });
    })
    .rule((r) => {
      const run = runIn(r);
      const { child, holds, identifier, kind, package: pkg, path, stage } = v(run.vars, "startSet");
      const { value } = v(run.values, "startSetValue");

      return r
        .match(run.vars, {
          card: "single",
          child,
          holds,
          identifier,
          kind,
          package: pkg,
          path,
          stage,
        })
        .match(run.values, {
          child,
          holds,
          identifier,
          package: pkg,
          path,
          place: 0n,
          stage,
          value,
        })
        .where(r.eq(holds, "correct"), r.eq(kind, "response"))
        .find({ child, holds, identifier, package: pkg, path, stage, value });
    })
    .rule((r) => {
      const run = runIn(r);
      const { child, holds, identifier, kind, package: pkg, path, stage } = v(run.vars, "startSet");
      const { value } = v(run.values, "startSetValue");

      return r
        .match(run.vars, {
          card: "single",
          child,
          holds,
          identifier,
          kind,
          package: pkg,
          path,
          stage,
        })
        .match(run.values, {
          child,
          holds,
          identifier,
          package: pkg,
          path,
          place: 0n,
          stage,
          value,
        })
        .where(r.eq(holds, "default"), r.in(kind, ["response", "outcome"]))
        .find({ child, holds, identifier, package: pkg, path, stage, value });
    });

  /**
   * The template run's ordered values, of what it set.
   */
  const startOrderedsOf = query(delivery)
    .rule((r) => {
      const run = runIn(r);
      const { child, holds, identifier, kind, package: pkg, path, stage } = v(run.vars, "startSet");
      const { place, value } = v(run.values, "startSetValue");

      return r
        .match(run.vars, {
          card: "ordered",
          child,
          holds,
          identifier,
          kind,
          package: pkg,
          path,
          stage,
        })
        .match(run.values, { child, holds, identifier, package: pkg, path, place, stage, value })
        .where(r.eq(holds, "value"), r.eq(kind, "template"))
        .find({ child, holds, identifier, package: pkg, path, place, stage, value });
    })
    .rule((r) => {
      const run = runIn(r);
      const { child, holds, identifier, kind, package: pkg, path, stage } = v(run.vars, "startSet");
      const { place, value } = v(run.values, "startSetValue");

      return r
        .match(run.vars, {
          card: "ordered",
          child,
          holds,
          identifier,
          kind,
          package: pkg,
          path,
          stage,
        })
        .match(run.values, { child, holds, identifier, package: pkg, path, place, stage, value })
        .where(r.eq(holds, "correct"), r.eq(kind, "response"))
        .find({ child, holds, identifier, package: pkg, path, place, stage, value });
    })
    .rule((r) => {
      const run = runIn(r);
      const { child, holds, identifier, kind, package: pkg, path, stage } = v(run.vars, "startSet");
      const { place, value } = v(run.values, "startSetValue");

      return r
        .match(run.vars, {
          card: "ordered",
          child,
          holds,
          identifier,
          kind,
          package: pkg,
          path,
          stage,
        })
        .match(run.values, { child, holds, identifier, package: pkg, path, place, stage, value })
        .where(r.eq(holds, "default"), r.in(kind, ["response", "outcome"]))
        .find({ child, holds, identifier, package: pkg, path, place, stage, value });
    });

  /**
   * The template run's multiple values, of what it set: each distinct value with how many copies it
   * holds.
   */
  const startMultiplesOf = query(delivery)
    .rule((r) => {
      const copies = query(delivery)
        .rule((q) => {
          const run = runIn(q);
          const {
            child,
            holds,
            identifier,
            kind,
            package: pkg,
            path,
            stage,
          } = v(run.vars, "startSet");
          const { place, value } = v(run.values, "startSetValue");

          return q
            .match(run.vars, {
              card: "multiple",
              child,
              holds,
              identifier,
              kind,
              package: pkg,
              path,
              stage,
            })
            .match(run.values, {
              child,
              holds,
              identifier,
              package: pkg,
              path,
              place,
              stage,
              value,
            })
            .where(q.eq(holds, "value"), q.eq(kind, "template"))
            .find({ child, holds, identifier, package: pkg, path, place, stage, value });
        })
        .bind(bySession(r));
      const {
        child,
        holds,
        identifier,
        package: pkg,
        path,
        place,
        stage,
        value,
      } = v(copies, "startCopy");

      return r
        .match(copies, { child, holds, identifier, package: pkg, path, place, stage, value })
        .find({ child, count: r.count(), holds, identifier, package: pkg, path, stage, value });
    })
    .rule((r) => {
      const copies = query(delivery)
        .rule((q) => {
          const run = runIn(q);
          const {
            child,
            holds,
            identifier,
            kind,
            package: pkg,
            path,
            stage,
          } = v(run.vars, "startSet");
          const { place, value } = v(run.values, "startSetValue");

          return q
            .match(run.vars, {
              card: "multiple",
              child,
              holds,
              identifier,
              kind,
              package: pkg,
              path,
              stage,
            })
            .match(run.values, {
              child,
              holds,
              identifier,
              package: pkg,
              path,
              place,
              stage,
              value,
            })
            .where(q.eq(holds, "correct"), q.eq(kind, "response"))
            .find({ child, holds, identifier, package: pkg, path, place, stage, value });
        })
        .bind(bySession(r));
      const {
        child,
        holds,
        identifier,
        package: pkg,
        path,
        place,
        stage,
        value,
      } = v(copies, "startCopy");

      return r
        .match(copies, { child, holds, identifier, package: pkg, path, place, stage, value })
        .find({ child, count: r.count(), holds, identifier, package: pkg, path, stage, value });
    })
    .rule((r) => {
      const copies = query(delivery)
        .rule((q) => {
          const run = runIn(q);
          const {
            child,
            holds,
            identifier,
            kind,
            package: pkg,
            path,
            stage,
          } = v(run.vars, "startSet");
          const { place, value } = v(run.values, "startSetValue");

          return q
            .match(run.vars, {
              card: "multiple",
              child,
              holds,
              identifier,
              kind,
              package: pkg,
              path,
              stage,
            })
            .match(run.values, {
              child,
              holds,
              identifier,
              package: pkg,
              path,
              place,
              stage,
              value,
            })
            .where(q.eq(holds, "default"), q.in(kind, ["response", "outcome"]))
            .find({ child, holds, identifier, package: pkg, path, place, stage, value });
        })
        .bind(bySession(r));
      const {
        child,
        holds,
        identifier,
        package: pkg,
        path,
        place,
        stage,
        value,
      } = v(copies, "startCopy");

      return r
        .match(copies, { child, holds, identifier, package: pkg, path, place, stage, value })
        .find({ child, count: r.count(), holds, identifier, package: pkg, path, stage, value });
    });

  /**
   * The machine's run of each taken session's start, given what the template run set, as the take
   * stores it, as the session's own: response processing with no program, so its state is the one
   * `response_state` gives unrun, each outcome at its default in force, `completionStatus` at
   * `unknown`, each template variable at its set or declared value and each response NULL. One
   * call, every argument a query over the taken sessions, so every insert below reads one
   * evaluation of it.
   */
  const startRunIn = (r: Rule<DeliveryLevel>) =>
    Fn.row(responseProcessingOf, {
      area_coords: args.area_coords.bind(bySession(r)),
      area_entries: args.area_entries.bind(bySession(r)),
      area_mappings: args.area_mappings.bind(bySession(r)),
      declaration_attributes: args.declaration_attributes.bind(bySession(r)),
      declaration_texts: args.declaration_texts.bind(bySession(r)),
      declarations: args.declarations.bind(bySession(r)),
      evaluations: noEvaluations,
      fields: args.fields.bind(bySession(r)),
      human_feedbacks: noHumanFeedbacks,
      humans: noHumans,
      interpolation_entries: args.interpolation_entries.bind(bySession(r)),
      kinds: args.kinds.bind(bySession(r)),
      lookups: args.lookups.bind(bySession(r)),
      map_entries: args.map_entries.bind(bySession(r)),
      mappings: args.mappings.bind(bySession(r)),
      match_entries: args.match_entries.bind(bySession(r)),
      multiples: startMultiplesOf.bind(bySession(r)),
      ordereds: startOrderedsOf.bind(bySession(r)),
      programs: noPrograms,
      replies: args.replies.bind(bySession(r)),
      runs: args.runs.bind(bySession(r)),
      singles: startSinglesOf.bind(bySession(r)),
      table_bindings: args.table_bindings,
      table_entries: args.table_entries,
      table_values: args.table_values,
      value_booleans: args.value_booleans.bind(bySession(r)),
      value_directed_pairs: args.value_directed_pairs.bind(bySession(r)),
      value_floats: args.value_floats.bind(bySession(r)),
      value_integers: args.value_integers.bind(bySession(r)),
      value_pairs: args.value_pairs.bind(bySession(r)),
      value_points: args.value_points.bind(bySession(r)),
      value_texts: args.value_texts.bind(bySession(r)),
      vars: startVarsOf.bind(bySession(r)),
      walk_areas: noWalkAreas,
      walk_categories: noWalkCategories,
      walk_coords: noWalkCoords,
      walk_customs: noWalkCustoms,
      walk_equals: noWalkEquals,
      walk_filters: noWalkFilters,
      walk_floats: noWalkFloats,
      walk_idents: noWalkIdents,
      walk_integers: noWalkIntegers,
      walk_literal_booleans: noWalkLiteralBooleans,
      walk_literal_directed_pairs: noWalkLiteralDirectedPairs,
      walk_literal_floats: noWalkLiteralFloats,
      walk_literal_integers: noWalkLiteralIntegers,
      walk_literal_pairs: noWalkLiteralPairs,
      walk_literal_points: noWalkLiteralPoints,
      walk_literal_texts: noWalkLiteralTexts,
      walk_names: noWalkNames,
      walk_patterns: noWalkPatterns,
      walk_refs: noWalkRefs,
      walk_rounds: noWalkRounds,
      walk_texts: noWalkTexts,
    });

  /**
   * Each variable of the start that is no context, a NULL one's among them, whose value rows its
   * relations hold.
   */
  const startHeaders = ChangeSet.empty(delivery).insert(
    fields.StartVariable,
    query(delivery).rule((r) => {
      const boundTaken = boundTakenIn(r);
      const startRun = startRunIn(r);
      const out = startRun;
      const taken = boundTaken;
      const { child, package: pkg, path, stage } = v(taken, "taken");
      const { identifier, kind } = v(out.vars, "start");

      return r
        .match(taken, { child, package: pkg, path, stage })
        .match(out.vars, { child, holds: "value", identifier, kind, package: pkg, path, stage })
        .where(r.ne(kind, "context"))
        .find({ child, package: pkg, path, stage, variable: identifier });
    }),
  );

  /**
   * The start's single values.
   */
  const startSingles = ChangeSet.empty(delivery).insert(
    fields.StartSingle,
    query(delivery).rule((r) => {
      const boundTaken = boundTakenIn(r);
      const startRun = startRunIn(r);
      const out = startRun;
      const taken = boundTaken;
      const { child, package: pkg, path, stage } = v(taken, "taken");
      const { identifier, kind } = v(out.vars, "start");
      const { value } = v(out.values, "value");

      return r
        .match(taken, { child, package: pkg, path, stage })
        .match(out.vars, {
          card: "single",
          child,
          holds: "value",
          identifier,
          kind,
          package: pkg,
          path,
          stage,
        })
        .match(out.values, {
          child,
          holds: "value",
          identifier,
          package: pkg,
          path,
          place: 0n,
          stage,
          value,
        })
        .where(r.ne(kind, "context"))
        .find({ child, package: pkg, path, stage, value, variable: identifier });
    }),
  );

  /**
   * The start's multiple values.
   */
  const startMultiples = ChangeSet.empty(delivery).insert(
    fields.StartMultiple,
    query(delivery).rule((r) => {
      const bag = query(delivery)
        .rule((q) => {
          const boundTaken = boundTakenIn(q);
          const startRun = startRunIn(q);
          const out = startRun;
          const taken = boundTaken;
          const { child, package: pkg, path, stage } = v(taken, "taken");
          const { identifier, kind } = v(out.vars, "start");
          const { value, place } = v(out.values, "value");

          return q
            .match(taken, { child, package: pkg, path, stage })
            .match(out.vars, {
              card: "multiple",
              child,
              holds: "value",
              identifier,
              kind,
              package: pkg,
              path,
              stage,
            })
            .match(out.values, {
              child,
              holds: "value",
              identifier,
              package: pkg,
              path,
              place,
              stage,
              value,
            })
            .where(q.ne(kind, "context"))
            .find({ child, identifier, package: pkg, path, place, stage, value });
        })
        .bind(bySession(r));
      const { child, stage, package: pkg, path, identifier, place, value } = v(bag, "copy");

      return r
        .match(bag, { child, identifier, package: pkg, path, place, stage, value })
        .find({ child, count: r.count(), package: pkg, path, stage, value, variable: identifier });
    }),
  );

  /**
   * The start's ordered values.
   */
  const startOrdereds = ChangeSet.empty(delivery).insert(
    fields.StartOrdered,
    query(delivery).rule((r) => {
      const boundTaken = boundTakenIn(r);
      const startRun = startRunIn(r);
      const out = startRun;
      const taken = boundTaken;
      const { child, package: pkg, path, stage } = v(taken, "taken");
      const { identifier, kind } = v(out.vars, "start");
      const { value, place } = v(out.values, "value");

      return r
        .match(taken, { child, package: pkg, path, stage })
        .match(out.vars, {
          card: "ordered",
          child,
          holds: "value",
          identifier,
          kind,
          package: pkg,
          path,
          stage,
        })
        .match(out.values, {
          child,
          holds: "value",
          identifier,
          package: pkg,
          path,
          place,
          stage,
          value,
        })
        .where(r.ne(kind, "context"))
        .find({ child, package: pkg, path, place, stage, value, variable: identifier });
    }),
  );

  /**
   * The start's record values.
   */
  const startRecords = ChangeSet.empty(delivery).insert(
    fields.StartRecord,
    query(delivery).rule((r) => {
      const boundTaken = boundTakenIn(r);
      const startRun = startRunIn(r);
      const out = startRun;
      const taken = boundTaken;
      const { child, package: pkg, path, stage } = v(taken, "taken");
      const { identifier, kind } = v(out.vars, "start");
      const { value, field } = v(out.fields, "value");

      return r
        .match(taken, { child, package: pkg, path, stage })
        .match(out.vars, {
          card: "record",
          child,
          holds: "value",
          identifier,
          kind,
          package: pkg,
          path,
          stage,
        })
        .match(out.fields, {
          child,
          field,
          holds: "value",
          identifier,
          package: pkg,
          path,
          stage,
          value,
        })
        .where(r.ne(kind, "context"))
        .find({ child, field, package: pkg, path, stage, value, variable: identifier });
    }),
  );

  return ChangeSet.union(
    ChangeSet.union(
      ChangeSet.union(set, ChangeSet.union(templateSingles, correctSingles)),
      ChangeSet.union(
        ChangeSet.union(defaultSingles, templateMultiples),
        ChangeSet.union(correctMultiples, defaultMultiples),
      ),
    ),
    ChangeSet.union(
      ChangeSet.union(
        ChangeSet.union(templateOrdereds, correctOrdereds),
        ChangeSet.union(defaultOrdereds, startHeaders),
      ),
      ChangeSet.union(
        ChangeSet.union(startSingles, startMultiples),
        ChangeSet.union(startOrdereds, startRecords),
      ),
    ),
  );
};

/**
 * Every relation the take's write writes, by name and by the mode a role that composes it writes
 * each by: each is closed, so its insert list names it.
 */
export const takeValuesWrites = {
  insert: [
    "ItemSessionValue",
    "ItemSessionValueSingle",
    "ItemSessionValueMultiple",
    "ItemSessionValueOrdered",
    "StartVariable",
    "StartSingle",
    "StartMultiple",
    "StartOrdered",
    "StartRecord",
  ],
  write: [],
} as const;
