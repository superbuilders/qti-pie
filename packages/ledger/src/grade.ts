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
import * as g from "@bjornpagen/grizzle";
import type { deliveryOf } from "#ledger/delivery.ts";
import { EvaluationOutcome } from "#ledger/evaluations.ts";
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
  DocWalkLiteral,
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
import { LearnerId, toSittingKey } from "#ledger/keys.ts";
import { SessionValueKind } from "#ledger/ledger.ts";
import { QtiValue, toQtiInteger } from "#ledger/scalars.ts";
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
  const { AssertedSingle, ItemSession, OutcomeAssertion, ResponseSnapshot, SnapshotSingle } =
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

  const inForceAssertions = g.query(delivery).rule((r) => {
    const sessions = r.relation("sessions", sessionHeading);
    const { child, n, package: pkg, path } = g.v(sessions, "assertedSession");
    const { asserted, at, variable } = g.v(OutcomeAssertion, "assertion");

    return r
      .match(sessions, { child, n, package: pkg, path })
      .match(OutcomeAssertion, { asserted, at, child, n, package: pkg, path, variable })
      .find({ asserted: r.max(asserted), at, child, n, package: pkg, path, variable });
  });

  const singleInForce = g
    .query(delivery)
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
      } = g.v(SnapshotSingle, "processed");

      return r
        .match(sessions, { child, n, package: pkg, path })
        .match(SnapshotSingle, { at, baseType, child, n, package: pkg, path, value, variable })
        .match(ResponseSnapshot, { at, child, kind: "attempt", n, package: pkg, path })
        .where(r.not(OutcomeAssertion, { at, child, n, package: pkg, path, variable }))
        .find({ at, baseType, child, n, package: pkg, path, value, variable });
    })
    .rule((r) => {
      const inForce = inForceAssertions.bind({
        sessions: r.relation("sessions", sessionHeading),
      });
      const { child, package: pkg, path, n, at, variable, asserted } = g.v(inForce, "inForce");
      const { baseType, value } = g.v(AssertedSingle, "asserted");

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
  const bySession = (r: g.Rule<DeliveryLevel>) => ({
    sittings: r.relation("sittings", gradedSitting),
  });

  /**
   * Each item session of the sitting with an attempt its response processing has not run for, and
   * the earliest such attempt's instant, which is the one graded: a session's attempts are
   * processed in the order they were recorded. Each with its sitting's stage: the session's run key
   * (child, package, path, stage), which keys every value row of its run.
   */
  const unprocessedOf = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const { child: sittingChild, stage: sittingStage } = g.v(sittings, "subjectSitting");
    const { package: pkg, path, n } = g.v(fields.ItemSession, "session");
    const { at } = g.v(fields.ResponseSnapshot, "attempt");

    return r
      .match(sittings, { child: sittingChild, stage: sittingStage })
      .match(fields.ItemSession, {
        child: sittingChild,
        n,
        package: pkg,
        path,
        stage: sittingStage,
      })
      .match(fields.ResponseSnapshot, {
        at,
        child: sittingChild,
        kind: "attempt",
        n,
        package: pkg,
        path,
      })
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
  const boundUnprocessedIn = (r: g.Rule<DeliveryLevel>) => unprocessedOf.bind(bySession(r));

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
  const gradableOf = g.query(delivery).rule((r) => {
    const boundUnprocessed = boundUnprocessedIn(r);
    const unprocessed = boundUnprocessed;
    const { child, package: pkg, path, n, stage, first: at } = g.v(unprocessed, "unprocessed");

    return r
      .match(unprocessed, { child, first: at, n, package: pkg, path, stage })
      .where(
        r.not(fields.PendingApplication, { at, child, n, package: pkg, path }),
        r.not(fields.AwaitingHumanEvaluation, { at, child, n, package: pkg, path }),
      )
      .find({ at, child, n, package: pkg, path, stage });
  });
  const boundGradableIn = (r: g.Rule<DeliveryLevel>) => gradableOf.bind(bySession(r));

  /**
   * The subtree the item's response processing runs, by the document it is in (the delivery level's
   * ResponseProgram, read by the item's key): its own processing where it holds a rule (§4.6.1: "if
   * both are given the internal rules are still preferred"), else the published template's document
   * its `template` names (the reference package's, §4.6.2: "the template-location should be
   * ignored"), else the template document its `template-location` locates (pantry's
   * LocatedTemplate).
   */
  const responseRootsOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { source, document } = g.v(fields.ResponseProgram, "program");
    const { start, end } = g.v(fields.Node, "root");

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
  const boundResponseRootsIn = (r: g.Rule<DeliveryLevel>) => responseRootsOf.bind(bySession(r));

  /**
   * The program's elements, each of a processing kind, by the machine's token: its document's
   * stored walk (WalkNode).
   */
  const programNodesOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, end, kind, parent } = g.v(fields.WalkNode, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkNode, { end, kind, package: source, parent, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ end, kind, package: pkg, parent, path: item, start });
  });

  /**
   * The walk's walk_areas of each run's program (WalkArea), by the run's document.
   */
  const walkAreasOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, kind } = g.v(fields.WalkArea, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkArea, { kind, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ kind, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_categories of each run's program (WalkCategory), by the run's document.
   */
  const walkCategoriesOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, category, filter, at: place } = g.v(fields.WalkCategory, "walk");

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
  const walkCoordsOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, c, place } = g.v(fields.WalkAreaCoord, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkAreaCoord, { c, package: source, path: document, place, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ c, package: pkg, path: item, place, start });
  });

  /**
   * The walk's walk_customs of each run's program (BoundOperator), by the run's document.
   */
  const walkCustomsOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, class: operatorClass } = g.v(fields.BoundOperator, "walk");
    const { token } = g.v(fields.OperatorClassToken, "token");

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
  const walkEqualsOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, lowerIn, mode, upperIn } = g.v(fields.WalkEqual, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkEqual, { lowerIn, mode, package: source, path: document, start, upperIn })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ lower_in: lowerIn, mode, package: pkg, path: item, start, upper_in: upperIn });
  });

  /**
   * The walk's walk_filters of each run's program (WalkFilter), by the run's document.
   */
  const walkFiltersOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, filter } = g.v(fields.WalkFilter, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkFilter, { filter, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ filter, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_floats of each run's program (WalkFloat), by the run's document.
   */
  const walkFloatsOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, field, value } = g.v(fields.WalkFloat, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkFloat, { field, package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ field, package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_idents of each run's program (WalkIdent), by the run's document.
   */
  const walkIdentsOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, identifier } = g.v(fields.WalkIdent, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkIdent, { identifier, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ identifier, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_integers of each run's program (WalkInteger), by the run's document.
   */
  const walkIntegersOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, field, value } = g.v(fields.WalkInteger, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkInteger, { field, package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ field, package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_literals of each run's program (WalkLiteral), by the run's document.
   */
  const walkLiteralsOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, value } = g.v(fields.WalkLiteral, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkLiteral, { package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_names of each run's program (WalkName), by the run's document.
   */
  const walkNamesOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, field, value } = g.v(fields.WalkName, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkName, { field, package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ field, package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_patterns of each run's program (WalkPattern), by the run's document.
   */
  const walkPatternsOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, program } = g.v(fields.WalkPattern, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkPattern, { package: source, path: document, program, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path: item, program, start });
  });

  /**
   * The walk's walk_refs of each run's program (WalkRef), by the run's document.
   */
  const walkRefsOf = g
    .query(delivery)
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
      } = g.v(roots, "root");
      const { start, field, ref } = g.v(fields.WalkRef, "walk");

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
      } = g.v(roots, "root");
      const { start } = g.v(fields.WalkNode, "match");
      const { value } = g.v(fields.Attribute, "pattern");
      const { identifier } = g.v(fields.ItemVariable, "declared");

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
            g.Text.concat(
              g.Text.concat(g.Type.literal(DocWalkIdent.fields.identifier, "{"), identifier),
              "}",
            ),
          ),
        )
        .find({
          field: g.Type.literal(DocWalkRef.fields.field, "pattern"),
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
      } = g.v(roots, "root");
      const { start } = g.v(fields.WalkNode, "match");
      const { value } = g.v(fields.Attribute, "pattern");
      const { identifier } = g.v(fields.ItemRecordVariable, "declared");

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
            g.Text.concat(
              g.Text.concat(g.Type.literal(DocWalkIdent.fields.identifier, "{"), identifier),
              "}",
            ),
          ),
        )
        .find({
          field: g.Type.literal(DocWalkRef.fields.field, "pattern"),
          package: pkg,
          path: item,
          ref: identifier,
          start,
        });
    });

  /**
   * The walk's walk_rounds of each run's program (WalkRound), by the run's document.
   */
  const walkRoundsOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, mode } = g.v(fields.WalkRound, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkRound, { mode, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ mode, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_texts of each run's program (WalkText), by the run's document.
   */
  const walkTextsOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, caseSensitive, substring } = g.v(fields.WalkText, "walk");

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
  const declarationNodesOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, end, parent, kind } = g.v(fields.DeclarationElement, "node");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclarationElement, { end, kind, package: pkg, parent, path: item, start })
      .find({ end, kind, package: pkg, parent, path: item, start });
  });

  /**
   * Their attributes the machine reads (DeclarationAttribute).
   */
  const declarationAttributesOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, name, value } = g.v(fields.DeclarationAttribute, "attribute");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclarationAttribute, { name, package: pkg, path: item, start, value })
      .find({ name, package: pkg, path: item, start, value });
  });

  /**
   * Each qti-value's string value (DeclarationValueText).
   */
  const declarationTextsOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, text } = g.v(fields.DeclarationValueText, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclarationValueText, { package: pkg, path: item, start, text })
      .find({ package: pkg, path: item, start, text });
  });

  /**
   * The graded items' mappings, by their responses, their defaults and bounds parsed
   * (DeclaredMapping).
   */
  const mappingsOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { identifier, dflt, lower, upper } = g.v(fields.DeclaredMapping, "mapping");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredMapping, { dflt, identifier, lower, package: pkg, path: item, upper })
      .find({ dflt, identifier, lower, package: pkg, path: item, upper });
  });

  /**
   * Their area mappings (DeclaredAreaMapping).
   */
  const areaMappingsOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { identifier, dflt, lower, upper } = g.v(fields.DeclaredAreaMapping, "mapping");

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
  const mapEntriesOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, identifier, caseSensitive, value } = g.v(fields.DeclaredMapEntry, "entry");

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
  const areaMapEntriesOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, identifier, kind, value } = g.v(fields.DeclaredAreaEntry, "entry");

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
  const areaCoordsOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, place, c } = g.v(fields.DeclaredAreaCoord, "coordinate");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredAreaCoord, { c, package: pkg, path: item, place, start })
      .find({ c, package: pkg, path: item, place, start });
  });

  /**
   * Their lookup tables, by their outcomes, each its kind (DeclaredLookup).
   */
  const lookupsOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, identifier, kind } = g.v(fields.DeclaredLookup, "table");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredLookup, { identifier, kind, package: pkg, path: item, start })
      .find({ identifier, kind, package: pkg, path: item, start });
  });

  /**
   * Their match table entries, each its source (DeclaredMatchEntry).
   */
  const matchEntriesOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, identifier, source } = g.v(fields.DeclaredMatchEntry, "entry");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredMatchEntry, { identifier, package: pkg, path: item, source, start })
      .find({ identifier, package: pkg, path: item, source, start });
  });

  /**
   * Their interpolation table entries, each its source and whether it includes the boundary
   * (DeclaredInterpolationEntry).
   */
  const interpolationEntriesOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, identifier, source, boundary } = g.v(fields.DeclaredInterpolationEntry, "entry");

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
   * Each map key, table entry's target and table's default, its cell of its base type
   * (DeclaredValue).
   */
  const declaredValuesOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, value } = g.v(fields.DeclaredValue, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredValue, { package: pkg, path: item, start, value })
      .find({ package: pkg, path: item, start, value });
  });

  /**
   * Each variable the graded items' runs hold and the kind of declaration it is of: its declared
   * variables and its built-ins, as the ledger stores them (SessionVariableName), each kind by the
   * machine's token (VariableKindToken).
   */
  const variableKindsOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { identifier, declarationKind } = g.v(fields.SessionVariableName, "variable");
    const { token: kind } = g.v(fields.VariableKindToken, "kind");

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
  const previousOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
    const { at: earlier } = g.v(fields.ProcessedAttempt, "earlier");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.ProcessedAttempt, { at: earlier, child, n, package: pkg, path })
      .where(r.lt(earlier, at))
      .find({ child, n, package: pkg, path, previous: r.max(earlier), stage });
  });
  const boundPreviousIn = (r: g.Rule<DeliveryLevel>) => previousOf.bind(bySession(r));

  /**
   * The session's last attempt processed before this one, where its item is adaptive (pantry's
   * ItemMode): whose outcomes this one starts from, each declared outcome given held `value` with
   * its values then, a NULL one with none ("For Adaptive Items the outcome variables retain the
   * values that were assigned to them during the previous invocation of response processing", info
   * §2.2.2.3). A non-adaptive item's outcomes start at their defaults.
   */
  const retainedOf = g.query(delivery).rule((r) => {
    const boundPrevious = boundPreviousIn(r);
    const previous = boundPrevious;
    const { child, package: pkg, path, n, stage, previous: at } = g.v(previous, "previous");

    return r
      .match(previous, { child, n, package: pkg, path, previous: at, stage })
      .match(fields.ItemMode, { adaptive: true, package: pkg, path })
      .find({ child, n, package: pkg, path, previous: at, stage });
  });
  const boundRetainedIn = (r: g.Rule<DeliveryLevel>) => retainedOf.bind(bySession(r));

  /**
   * The attempt's ordinal among its session's attempts, from 1: its numAttempts (§2.2.2.2: "the
   * number of attempts ... increases by 1 at the start of each attempt").
   */
  const ordinalsOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
    const { at: earlier } = g.v(fields.ResponseSnapshot, "earlier");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.ResponseSnapshot, {
        at: earlier,
        child,
        kind: "attempt",
        n,
        package: pkg,
        path,
      })
      .where(r.le(earlier, at))
      .find({ attempts: r.count(), child, package: pkg, path, stage });
  });
  const boundOrdinalsIn = (r: g.Rule<DeliveryLevel>) => ordinalsOf.bind(bySession(r));

  /**
   * The run of the attempt: its key (child, package, path, stage), the seed its session draws under
   * (SessionSeed, its take's), the label of its ordinal, and whether it submitted every response at
   * its default (`defaulted`, which the machine reads to give no declared response a header). A run
   * is `defaulted` where its attempt submitted every response at its default (DefaultSubmission,
   * Table 7.19.6), so the run starts each at its default in force.
   */
  const runsOf = g
    .query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const boundOrdinals = boundOrdinalsIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const ordinal = boundOrdinals;
      const { attempts } = g.v(ordinal, "ordinal");
      const { seed } = g.v(fields.SessionSeed, "seed");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .where(r.not(fields.DefaultSubmission, { at, child, n, package: pkg, path }))
        .match(ordinal, { attempts, child, package: pkg, path, stage })
        .match(fields.SessionSeed, { child, package: pkg, path, seed, stage })
        .find({
          child,
          defaulted: g.Type.literal(DocumentRun.fields.defaulted, false),
          label: g.Fn.call(responseLabel, { attempts }),
          package: pkg,
          path,
          seed: g.Fn.call(seedStreamKey, { seed }),
          stage,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const boundOrdinals = boundOrdinalsIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const ordinal = boundOrdinals;
      const { attempts } = g.v(ordinal, "ordinal");
      const { seed } = g.v(fields.SessionSeed, "seed");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.DefaultSubmission, { at, child, n, package: pkg, path })
        .match(ordinal, { attempts, child, package: pkg, path, stage })
        .match(fields.SessionSeed, { child, package: pkg, path, seed, stage })
        .find({
          child,
          defaulted: g.Type.literal(DocumentRun.fields.defaulted, true),
          label: g.Fn.call(responseLabel, { attempts }),
          package: pkg,
          path,
          seed: g.Fn.call(seedStreamKey, { seed }),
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
  const varsOf = g
    .query(delivery)
    .rule((r) => {
      const boundPrevious = boundPreviousIn(r);
      const previous = boundPrevious;
      const { child, package: pkg, path, stage } = g.v(previous, "previous");

      return r.match(previous, { child, package: pkg, path, stage }).find({
        child,
        holds: g.Type.literal(DocGiven.fields.holds, "value"),
        identifier: g.Type.literal(DocGiven.fields.identifier, "completionStatus"),
        package: pkg,
        path,
        stage,
      });
    })
    .rule((r) => {
      const boundRetained = boundRetainedIn(r);
      const retained = boundRetained;
      const { child, package: pkg, path, stage } = g.v(retained, "retained");
      const { identifier } = g.v(fields.ItemVariable, "outcome");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const boundRetained = boundRetainedIn(r);
      const retained = boundRetained;
      const { child, package: pkg, path, stage } = g.v(retained, "retained");
      const { identifier } = g.v(fields.ItemRecordVariable, "outcome");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable } = g.v(fields.ItemSessionValue, "set");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable } = g.v(fields.ItemSessionValue, "set");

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
          holds: g.Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable } = g.v(fields.ItemSessionValue, "set");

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
          holds: g.Type.literal(DocGiven.fields.holds, "default"),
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
  const evaluationsOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
    const { operator } = g.v(fields.OperatorEvaluation, "evaluation");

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
  const humanLatestOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
    const { rubric, asserted } = g.v(fields.HumanOperatorValue, "person");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.HumanOperatorValue, { asserted, at, child, n, package: pkg, path, rubric })
      .find({ at, child, latest: r.max(asserted), n, package: pkg, path, rubric, stage });
  });
  const boundHumanLatestIn = (r: g.Rule<DeliveryLevel>) => humanLatestOf.bind(bySession(r));

  /**
   * Each person's value in force of a rubric group of the graded attempt, by the run key and the
   * group's rubric: what the grader reads in place of each of the group's draws, where the
   * attempt's run asked a person for it (HumanDemand).
   */
  const humansOf = g.query(delivery).rule((r) => {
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
    } = g.v(latest, "latest");
    const { score } = g.v(fields.HumanOperatorValue, "inForce");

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
  const humanFeedbacksOf = g.query(delivery).rule((r) => {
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
    } = g.v(latest, "latestFeedback");
    const { feedback } = g.v(fields.HumanOperatorFeedback, "feedbackInForce");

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
   * reads (its evaluation's outcome, the replied arm of EvaluationOutcome), a float, and the
   * feedback its reply gave (OperatorFeedback, which holds none for an empty one), a string. A
   * decline, or a request with no reply yet, gives none, and the gradable gate holds a pending one
   * back.
   */
  const repliesOf = g
    .query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { operator, outcome } = g.v(fields.OperatorEvaluation, "reply");
      const replied = EvaluationOutcome.arm(outcome, "replied");
      const { score } = g.v(replied, "replied");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.OperatorEvaluation, { at, child, n, operator, outcome, package: pkg, path })
        .match(replied, { score })
        .find({
          child,
          field: g.Type.literal(DocReply.fields.field, "score"),
          package: pkg,
          path,
          stage,
          start: operator,
          value: QtiValue.make("float", { value: g.Type.base(score) }),
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { operator, feedback } = g.v(fields.OperatorFeedback, "feedback");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.OperatorFeedback, { at, child, feedback, n, operator, package: pkg, path })
        .find({
          child,
          field: g.Type.literal(DocReply.fields.field, "feedback"),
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
  const tableBindingsOf = g.query(delivery).rule((r) => {
    const { class: operatorClass, place, role, table } = g.v(fields.RegistryBinding, "binding");
    const { token: classToken } = g.v(fields.OperatorClassToken, "bindingClass");
    const { token: roleToken } = g.v(fields.TableRoleToken, "bindingRole");
    const { name: identifier } = g.v(fields.RegistryTableName, "bindingTable");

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
  const tableEntriesOf = g.query(delivery).rule((r) => {
    const { key, place, table } = g.v(fields.RegistryEntry, "entry");
    const { name: identifier } = g.v(fields.RegistryTableName, "entryTable");
    const { text } = g.v(fields.RegistryWordText, "entryKey");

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
  const tableValuesOf = g.query(delivery).rule((r) => {
    const { key, table, value } = g.v(fields.RegistryValue, "value");
    const { name: identifier } = g.v(fields.RegistryTableName, "valueTable");
    const { text } = g.v(fields.RegistryWordText, "valueKey");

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
  const singlesOf = g
    .query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { variable, value } = g.v(fields.SnapshotSingle, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.SnapshotSingle, { at, child, n, package: pkg, path, value, variable })
        .find({
          child,
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value } = g.v(fields.ItemSessionValueSingle, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value } = g.v(fields.ItemSessionValueSingle, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "correct"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value } = g.v(fields.ItemSessionValueSingle, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "default"),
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
      const { child, package: pkg, path, stage, attempts } = g.v(ordinal, "ordinal");

      return r.match(ordinal, { attempts, child, package: pkg, path, stage }).find({
        child,
        holds: g.Type.literal(DocGiven.fields.holds, "value"),
        identifier: g.Type.literal(DocGiven.fields.identifier, "numAttempts"),
        package: pkg,
        path,
        stage,
        value: QtiValue.make("integer", {
          value: g.Type.cast(attempts, QtiValue.arms.integer.value),
        }),
      });
    })
    .rule((r) => {
      const boundPrevious = boundPreviousIn(r);
      const previous = boundPrevious;
      const { child, package: pkg, path, n, stage, previous: at } = g.v(previous, "previous");
      const { completionStatus } = g.v(fields.ProcessedAttempt, "previousStatus");
      const { token } = g.v(fields.CompletionStatusToken, "previousToken");

      return r
        .match(previous, { child, n, package: pkg, path, previous: at, stage })
        .match(fields.ProcessedAttempt, { at, child, completionStatus, n, package: pkg, path })
        .match(fields.CompletionStatusToken, { status: completionStatus, token })
        .find({
          child,
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier: g.Type.literal(DocGiven.fields.identifier, "completionStatus"),
          package: pkg,
          path,
          stage,
          value: QtiValue.make("identifier", { value: token }),
        });
    })
    .rule((r) => {
      const boundRetained = boundRetainedIn(r);
      const retained = boundRetained;
      const { child, package: pkg, path, n, stage, previous: at } = g.v(retained, "retained");
      const { variable, value } = g.v(fields.SnapshotSingle, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
  const multiplesOf = g
    .query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { variable, value, count } = g.v(fields.SnapshotMultiple, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value, count } = g.v(fields.ItemSessionValueMultiple, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value, count } = g.v(fields.ItemSessionValueMultiple, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "correct"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value, count } = g.v(fields.ItemSessionValueMultiple, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "default"),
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
      const { child, package: pkg, path, n, stage, previous: at } = g.v(retained, "retained");
      const { variable, value, count } = g.v(fields.SnapshotMultiple, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
  const orderedsOf = g
    .query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { variable, value, place } = g.v(fields.SnapshotOrdered, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value, place } = g.v(fields.ItemSessionValueOrdered, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value, place } = g.v(fields.ItemSessionValueOrdered, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "correct"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value, place } = g.v(fields.ItemSessionValueOrdered, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "default"),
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
      const { child, package: pkg, path, n, stage, previous: at } = g.v(retained, "retained");
      const { variable, value, place } = g.v(fields.SnapshotOrdered, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
  const recordsOf = g
    .query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { variable, value, field } = g.v(fields.SnapshotRecord, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, n, stage, previous: at } = g.v(retained, "retained");
      const { variable, value, field } = g.v(fields.SnapshotRecord, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
    declared_values: declaredValuesOf,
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
    walk_literals: walkLiteralsOf,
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
    child: g.param("child", LearnerId),
    n: g.param("n", fields.ResponseSnapshot.fields.n),
    package: g.param("package", fields.ItemSession.fields.package),
    path: g.param("path", fields.ItemSession.fields.path),
  } as const;

  /**
   * The item session the call answers: the child's, at the place the call names, with the stage
   * that holds it.
   */
  const answeredOf = g.query(delivery).rule((r) => {
    const { stage } = g.v(fields.ItemSession, "answered");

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
  const latestAtOf = g.query(delivery).rule((r) => {
    const { child, package: pkg, path, n, stage } = g.v(answered, "answered");
    const { at } = g.v(fields.ResponseSnapshot, "attempt");

    return r
      .match(answered, { child, n, package: pkg, path, stage })
      .match(fields.ResponseSnapshot, { at, child, kind: "attempt", n, package: pkg, path })
      .find({ child, latest: r.max(at), n, package: pkg, path, stage });
  });
  const latestAt = latestAtOf.bind(answeredKey);
  const latestOf = g.query(delivery).rule((r) => {
    const { child, package: pkg, path, n, stage, latest: at } = g.v(latestAt, "latest");

    return r
      .match(latestAt, { child, latest: at, n, package: pkg, path, stage })
      .find({ at, child, n, package: pkg, path, stage });
  });
  const boundLatest = latestOf.bind(answeredKey);

  /**
   * The answered session, by its key: the one item session the values in force are read over
   * (`valuesInForce`, each bound to it alone).
   */
  const latestSessionOf = g.query(delivery).rule((r) => {
    const { child, package: pkg, path, n } = g.v(boundLatest, "latestSession");

    return r
      .match(boundLatest, { child, n, package: pkg, path })
      .find({ child, n, package: pkg, path });
  });
  const latestSession = latestSessionOf.bind(answeredKey);
  const valuesInForce = valuesInForceOf(delivery);
  const processedOf = g.query(delivery).rule((r) => {
    const { child, package: pkg, path, n, stage, at } = g.v(boundLatest, "attempt");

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
  const body = g.query(delivery).rule((r) => {
    const { package: pkg, path } = g.v(answered, "answered");
    const { start, end, parent, kind } = g.v(fields.ItemBodyElement, "bodyNode");

    return r
      .match(answered, { package: pkg, path })
      .match(fields.ItemBodyElement, { end, kind, package: pkg, parent, path, start })
      .find({ end, kind, package: pkg, parent, path, start });
  });

  /**
   * The attributes of the body's elements admission reads, as the package's publication stores
   * them (`ItemBodyAttribute`).
   */
  const bodyAttributes = g.query(delivery).rule((r) => {
    const { package: pkg, path } = g.v(answered, "answered");
    const { start, name, value } = g.v(fields.ItemBodyAttribute, "attribute");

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
    g.query(delivery).rule((r) => {
      const { child, package: pkg, path, stage } = g.v(answered, "answered");

      return r.match(answered, { child, package: pkg, path, stage }).find({
        child,
        package: pkg,
        path,
        stage,
        validate: g.Type.literal(AdmissionRun.fields.validate, validate),
      });
    });

  /**
   * The item's declarations, their attributes the machine reads, each `qti-value`'s string
   * value and its variables' kinds, as the grading statement reads them.
   */
  const declarations = g.query(delivery).rule((r) => {
    const { package: pkg, path: item } = g.v(answered, "answered");
    const { start, end, parent, kind } = g.v(fields.DeclarationElement, "node");

    return r
      .match(answered, { package: pkg, path: item })
      .match(fields.DeclarationElement, { end, kind, package: pkg, parent, path: item, start })
      .find({ end, kind, package: pkg, parent, path: item, start });
  });

  const declarationAttributes = g.query(delivery).rule((r) => {
    const { package: pkg, path: item } = g.v(answered, "answered");
    const { start, name, value } = g.v(fields.DeclarationAttribute, "attribute");

    return r
      .match(answered, { package: pkg, path: item })
      .match(fields.DeclarationAttribute, { name, package: pkg, path: item, start, value })
      .find({ name, package: pkg, path: item, start, value });
  });

  const declarationTexts = g.query(delivery).rule((r) => {
    const { package: pkg, path: item } = g.v(answered, "answered");
    const { start, text } = g.v(fields.DeclarationValueText, "value");

    return r
      .match(answered, { package: pkg, path: item })
      .match(fields.DeclarationValueText, { package: pkg, path: item, start, text })
      .find({ package: pkg, path: item, start, text });
  });

  const kinds = g.query(delivery).rule((r) => {
    const { package: pkg, path: item } = g.v(answered, "answered");
    const { identifier, declarationKind } = g.v(fields.SessionVariableName, "variable");
    const { token: kind } = g.v(fields.VariableKindToken, "kind");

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
  const vars = g
    .query(delivery)
    .rule((r) => {
      const { child, package: pkg, path, stage } = g.v(processed, "processed");
      const { identifier } = g.v(fields.ItemVariable, "outcome");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = g.v(processed, "processed");
      const { identifier } = g.v(fields.ItemRecordVariable, "outcome");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = g.v(processed, "processed");

      return r.match(processed, { child, package: pkg, path, stage }).find({
        child,
        holds: g.Type.literal(DocGiven.fields.holds, "value"),
        identifier: g.Type.literal(DocGiven.fields.identifier, "completionStatus"),
        package: pkg,
        path,
        stage,
      });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const { variable } = g.v(fields.ItemSessionValue, "set");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const { variable } = g.v(fields.ItemSessionValue, "set");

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
          holds: g.Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const { variable } = g.v(fields.ItemSessionValue, "set");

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
          holds: g.Type.literal(DocGiven.fields.holds, "default"),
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
  const singles = g
    .query(delivery)
    .rule((r) => {
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const given = r.relation("singles", {
        value: fields.SnapshotSingle.fields.value,
        variable: fields.SnapshotSingle.fields.variable,
      });
      const { variable, value } = g.v(given, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(given, { value, variable })
        .find({
          child,
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const attempt = boundLatest;
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const inForce = valuesInForce.Single.bind({ sessions: latestSession });
      const { variable, value } = g.v(inForce, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const attempt = boundLatest;
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { completionStatus } = g.v(fields.ProcessedAttempt, "latestStatus");
      const { token } = g.v(fields.CompletionStatusToken, "latestToken");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.ProcessedAttempt, { at, child, completionStatus, n, package: pkg, path })
        .match(fields.CompletionStatusToken, { status: completionStatus, token })
        .find({
          child,
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier: g.Type.literal(DocGiven.fields.identifier, "completionStatus"),
          package: pkg,
          path,
          stage,
          value: QtiValue.make("identifier", { value: token }),
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const { variable, value } = g.v(fields.ItemSessionValueSingle, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const { variable, value } = g.v(fields.ItemSessionValueSingle, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const { variable, value } = g.v(fields.ItemSessionValueSingle, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "default"),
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
  const multiples = g
    .query(delivery)
    .rule((r) => {
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const given = r.relation("multiples", {
        count: fields.SnapshotMultiple.fields.count,
        value: fields.SnapshotMultiple.fields.value,
        variable: fields.SnapshotMultiple.fields.variable,
      });
      const { variable, value, count } = g.v(given, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(given, { count, value, variable })
        .find({
          child,
          count,
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const attempt = boundLatest;
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { variable, value, count } = g.v(fields.SnapshotMultiple, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const { variable, value, count } = g.v(fields.ItemSessionValueMultiple, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const { variable, value, count } = g.v(fields.ItemSessionValueMultiple, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const { variable, value, count } = g.v(fields.ItemSessionValueMultiple, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "default"),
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
  const ordereds = g
    .query(delivery)
    .rule((r) => {
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const given = r.relation("ordereds", {
        place: fields.SnapshotOrdered.fields.place,
        value: fields.SnapshotOrdered.fields.value,
        variable: fields.SnapshotOrdered.fields.variable,
      });
      const { variable, value, place } = g.v(given, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(given, { place, value, variable })
        .find({
          child,
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { variable, value, place } = g.v(fields.SnapshotOrdered, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const { variable, value, place } = g.v(fields.ItemSessionValueOrdered, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const { variable, value, place } = g.v(fields.ItemSessionValueOrdered, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          place,
          stage,
          value,
        });
    })
    .rule((r) => {
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const { variable, value, place } = g.v(fields.ItemSessionValueOrdered, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "default"),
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
  const records = g
    .query(delivery)
    .rule((r) => {
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const given = r.relation("fields", {
        field: fields.SnapshotRecord.fields.field,
        value: fields.SnapshotRecord.fields.value,
        variable: fields.SnapshotRecord.fields.variable,
      });
      const { variable, value, field } = g.v(given, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(given, { field, value, variable })
        .find({
          child,
          field,
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const attempt = boundLatest;
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { variable, value, field } = g.v(fields.SnapshotRecord, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
  const keyIn = <S>(r: g.Rule<S>) => ({
    child: r.param("child", LearnerId),
    n: r.param("n", fields.ResponseSnapshot.fields.n),
    package: r.param("package", fields.ItemSession.fields.package),
    path: r.param("path", fields.ItemSession.fields.path),
  });

  /**
   * The posted values, one parameter list per cardinality, as the answer's write names them.
   */
  const postedIn = <S>(r: g.Rule<S>) => ({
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
  const runIn = <S>(r: g.Rule<S>, validate: boolean) => {
    const key = keyIn(r);
    const posted = postedIn(r);

    return g.Fn.row(admissionOf, {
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
  const hiddenOf = g.query(delivery).rule((r) => {
    const { hidden } = runIn(r, false);
    const { response } = g.v(hidden, "hidden");

    return r.match(hidden, { response }).find({
      variable: response,
    });
  });

  return {
    answeredIn: <S>(r: g.Rule<S>) => args.answered.bind(keyIn(r)),
    hiddenIn: <S>(r: g.Rule<S>) => hiddenOf.bind({ ...keyIn(r), ...postedIn(r) }),
    keyIn,
    latestIn: <S>(r: g.Rule<S>) => args.latest.bind(keyIn(r)),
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
  const memberKeyIn = (r: g.Rule<DeliveryLevel>) => ({
    item: r.param("item", fields.Named.fields.identifier),
    sittings: r.relation("sittings", sittingHeading),
  });

  /**
   * The item session the call answers: the sitting's member that the call's item ref names, by its
   * item document.
   */
  const answeredOf = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const { child: sittingChild, stage: sittingStage } = g.v(sittings, "subjectSitting");
    const { package: pkg, path: test } = g.v(fields.TestSession, "answeredSitting");
    const { document } = g.v(fields.TestMember, "answeredMember");
    const { n } = g.v(fields.ItemSession, "answeredSession");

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
  const answeredIn = (r: g.Rule<DeliveryLevel>) => answeredOf.bind(memberKeyIn(r));

  /**
   * The answered session's latest attempt before the call, whose outcomes and completion status are
   * the values in force, once its response processing ran.
   */
  const latestAtOf = g.query(delivery).rule((r) => {
    const answered = answeredIn(r);
    const { child, package: pkg, path, n, stage } = g.v(answered, "answered");
    const { at } = g.v(fields.ResponseSnapshot, "attempt");

    return r
      .match(answered, { child, n, package: pkg, path, stage })
      .match(fields.ResponseSnapshot, { at, child, kind: "attempt", n, package: pkg, path })
      .find({ child, latest: r.max(at), n, package: pkg, path, stage });
  });
  const latestAtIn = (r: g.Rule<DeliveryLevel>) => latestAtOf.bind(memberKeyIn(r));
  const latestOf = g.query(delivery).rule((r) => {
    const latestAt = latestAtIn(r);
    const { child, package: pkg, path, n, stage, latest: at } = g.v(latestAt, "latest");

    return r
      .match(latestAt, { child, latest: at, n, package: pkg, path, stage })
      .find({ at, child, n, package: pkg, path, stage });
  });
  const boundLatestIn = (r: g.Rule<DeliveryLevel>) => latestOf.bind(memberKeyIn(r));

  /**
   * The answered session, by its key: the one item session the values in force are read over
   * (`valuesInForce`, each bound to it alone).
   */
  const latestSessionOf = g.query(delivery).rule((r) => {
    const boundLatest = boundLatestIn(r);
    const { child, package: pkg, path, n } = g.v(boundLatest, "latestSession");

    return r
      .match(boundLatest, { child, n, package: pkg, path })
      .find({ child, n, package: pkg, path });
  });
  const latestSessionIn = (r: g.Rule<DeliveryLevel>) => latestSessionOf.bind(memberKeyIn(r));
  const valuesInForce = valuesInForceOf(delivery);
  const processedOf = g.query(delivery).rule((r) => {
    const boundLatest = boundLatestIn(r);
    const { child, package: pkg, path, n, stage, at } = g.v(boundLatest, "attempt");

    return r
      .match(boundLatest, { at, child, n, package: pkg, path, stage })
      .match(fields.ProcessedAttempt, { at, child, n, package: pkg, path })
      .find({ child, package: pkg, path, stage });
  });
  const processedIn = (r: g.Rule<DeliveryLevel>) => processedOf.bind(memberKeyIn(r));

  /**
   * The item body's element nodes, its `qti-item-body` among them, each kind by its name, as the
   * package's publication stores them (`ItemBodyElement`).
   */
  const body = g.query(delivery).rule((r) => {
    const answered = answeredIn(r);
    const { package: pkg, path } = g.v(answered, "answered");
    const { start, end, parent, kind } = g.v(fields.ItemBodyElement, "bodyNode");

    return r
      .match(answered, { package: pkg, path })
      .match(fields.ItemBodyElement, { end, kind, package: pkg, parent, path, start })
      .find({ end, kind, package: pkg, parent, path, start });
  });

  /**
   * The attributes of the body's elements admission reads, as the package's publication stores
   * them (`ItemBodyAttribute`).
   */
  const bodyAttributes = g.query(delivery).rule((r) => {
    const answered = answeredIn(r);
    const { package: pkg, path } = g.v(answered, "answered");
    const { start, name, value } = g.v(fields.ItemBodyAttribute, "attribute");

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
  const runsOf = g
    .query(delivery)
    .rule((r) => {
      const answered = answeredIn(r);
      const sittings = r.relation("sittings", sittingHeading);
      const { child: sittingChild, stage: sittingStage } = g.v(sittings, "subjectSitting");
      const { child, package: pkg, path, stage } = g.v(answered, "validatedAnswered");
      const { path: test } = g.v(fields.TestSession, "validatedTest");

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
          validate: g.Type.literal(AdmissionRun.fields.validate, true),
        });
    })
    .rule((r) => {
      const answered = answeredIn(r);
      const sittings = r.relation("sittings", sittingHeading);
      const { child: sittingChild, stage: sittingStage } = g.v(sittings, "subjectSitting");
      const { child, package: pkg, path, stage } = g.v(answered, "unvalidatedAnswered");
      const { path: test } = g.v(fields.TestSession, "unvalidatedTest");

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
          validate: g.Type.literal(AdmissionRun.fields.validate, false),
        });
    });

  /**
   * The item's declarations, their attributes the machine reads, each `qti-value`'s string
   * value and its variables' kinds, as the grading statement reads them.
   */
  const declarations = g.query(delivery).rule((r) => {
    const answered = answeredIn(r);
    const { package: pkg, path: item } = g.v(answered, "answered");
    const { start, end, parent, kind } = g.v(fields.DeclarationElement, "node");

    return r
      .match(answered, { package: pkg, path: item })
      .match(fields.DeclarationElement, { end, kind, package: pkg, parent, path: item, start })
      .find({ end, kind, package: pkg, parent, path: item, start });
  });

  const declarationAttributes = g.query(delivery).rule((r) => {
    const answered = answeredIn(r);
    const { package: pkg, path: item } = g.v(answered, "answered");
    const { start, name, value } = g.v(fields.DeclarationAttribute, "attribute");

    return r
      .match(answered, { package: pkg, path: item })
      .match(fields.DeclarationAttribute, { name, package: pkg, path: item, start, value })
      .find({ name, package: pkg, path: item, start, value });
  });

  const declarationTexts = g.query(delivery).rule((r) => {
    const answered = answeredIn(r);
    const { package: pkg, path: item } = g.v(answered, "answered");
    const { start, text } = g.v(fields.DeclarationValueText, "value");

    return r
      .match(answered, { package: pkg, path: item })
      .match(fields.DeclarationValueText, { package: pkg, path: item, start, text })
      .find({ package: pkg, path: item, start, text });
  });

  const kinds = g.query(delivery).rule((r) => {
    const answered = answeredIn(r);
    const { package: pkg, path: item } = g.v(answered, "answered");
    const { identifier, declarationKind } = g.v(fields.SessionVariableName, "variable");
    const { token: kind } = g.v(fields.VariableKindToken, "kind");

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
  const vars = g
    .query(delivery)
    .rule((r) => {
      const processed = processedIn(r);
      const { child, package: pkg, path, stage } = g.v(processed, "processed");
      const { identifier } = g.v(fields.ItemVariable, "outcome");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const processed = processedIn(r);
      const { child, package: pkg, path, stage } = g.v(processed, "processed");
      const { identifier } = g.v(fields.ItemRecordVariable, "outcome");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const processed = processedIn(r);
      const { child, package: pkg, path, stage } = g.v(processed, "processed");

      return r.match(processed, { child, package: pkg, path, stage }).find({
        child,
        holds: g.Type.literal(DocGiven.fields.holds, "value"),
        identifier: g.Type.literal(DocGiven.fields.identifier, "completionStatus"),
        package: pkg,
        path,
        stage,
      });
    })
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const { variable } = g.v(fields.ItemSessionValue, "set");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const { variable } = g.v(fields.ItemSessionValue, "set");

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
          holds: g.Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const { variable } = g.v(fields.ItemSessionValue, "set");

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
          holds: g.Type.literal(DocGiven.fields.holds, "default"),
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
  const singles = g
    .query(delivery)
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const given = r.relation("singles", {
        value: fields.SnapshotSingle.fields.value,
        variable: fields.SnapshotSingle.fields.variable,
      });
      const { variable, value } = g.v(given, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(given, { value, variable })
        .find({
          child,
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const inForce = valuesInForce.Single.bind({ sessions: latestSession });
      const { variable, value } = g.v(inForce, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { completionStatus } = g.v(fields.ProcessedAttempt, "latestStatus");
      const { token } = g.v(fields.CompletionStatusToken, "latestToken");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.ProcessedAttempt, { at, child, completionStatus, n, package: pkg, path })
        .match(fields.CompletionStatusToken, { status: completionStatus, token })
        .find({
          child,
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier: g.Type.literal(DocGiven.fields.identifier, "completionStatus"),
          package: pkg,
          path,
          stage,
          value: QtiValue.make("identifier", { value: token }),
        });
    })
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const { variable, value } = g.v(fields.ItemSessionValueSingle, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const { variable, value } = g.v(fields.ItemSessionValueSingle, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const { variable, value } = g.v(fields.ItemSessionValueSingle, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "default"),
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
  const multiples = g
    .query(delivery)
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const given = r.relation("multiples", {
        count: fields.SnapshotMultiple.fields.count,
        value: fields.SnapshotMultiple.fields.value,
        variable: fields.SnapshotMultiple.fields.variable,
      });
      const { variable, value, count } = g.v(given, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(given, { count, value, variable })
        .find({
          child,
          count,
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { variable, value, count } = g.v(fields.SnapshotMultiple, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const { variable, value, count } = g.v(fields.ItemSessionValueMultiple, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const { variable, value, count } = g.v(fields.ItemSessionValueMultiple, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          stage,
          value,
        });
    })
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const { variable, value, count } = g.v(fields.ItemSessionValueMultiple, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "default"),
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
  const ordereds = g
    .query(delivery)
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const given = r.relation("ordereds", {
        place: fields.SnapshotOrdered.fields.place,
        value: fields.SnapshotOrdered.fields.value,
        variable: fields.SnapshotOrdered.fields.variable,
      });
      const { variable, value, place } = g.v(given, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(given, { place, value, variable })
        .find({
          child,
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { variable, value, place } = g.v(fields.SnapshotOrdered, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const { variable, value, place } = g.v(fields.ItemSessionValueOrdered, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const { variable, value, place } = g.v(fields.ItemSessionValueOrdered, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "correct"),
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
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const { variable, value, place } = g.v(fields.ItemSessionValueOrdered, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "default"),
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
  const records = g
    .query(delivery)
    .rule((r) => {
      const answered = answeredIn(r);
      const { child, package: pkg, path, stage } = g.v(answered, "answered");
      const given = r.relation("fields", {
        field: fields.SnapshotRecord.fields.field,
        value: fields.SnapshotRecord.fields.value,
        variable: fields.SnapshotRecord.fields.variable,
      });
      const { variable, value, field } = g.v(given, "value");

      return r
        .match(answered, { child, package: pkg, path, stage })
        .match(given, { field, value, variable })
        .find({
          child,
          field,
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { variable, value, field } = g.v(fields.SnapshotRecord, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
  const keyIn = <S>(r: g.Rule<S>) => ({
    item: r.param("item", fields.Named.fields.identifier),
    sittings: r.relation("sittings", sittingHeading),
  });

  /**
   * The posted values, one parameter list per cardinality, as the answer's write names them.
   */
  const postedIn = <S>(r: g.Rule<S>) => ({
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
  const runIn = <S>(r: g.Rule<S>) => {
    const key = keyIn(r);
    const posted = postedIn(r);

    return g.Fn.row(admissionOf, {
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
  const hiddenOf = g.query(delivery).rule((r) => {
    const { hidden } = runIn(r);
    const { response } = g.v(hidden, "hidden");

    return r.match(hidden, { response }).find({
      variable: response,
    });
  });

  /**
   * The reasons admission refuses the answer for: none, or the answer writes nothing.
   */
  const reasonsOf = g.query(delivery).rule((r) => {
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
    } = g.v(reasons, "reason");

    return r
      .match(reasons, { child, code, interaction, ord, package: pkg, path, response, stage })
      .find({ child, code, interaction, ord, package: pkg, path, response, stage });
  });

  return {
    answeredIn: <S>(r: g.Rule<S>) => args.answered.bind(keyIn(r)),
    hiddenIn: <S>(r: g.Rule<S>) => hiddenOf.bind({ ...keyIn(r), ...postedIn(r) }),
    keyIn,
    latestIn: <S>(r: g.Rule<S>) => args.latest.bind(keyIn(r)),
    postedIn,
    reasonsIn: <S>(r: g.Rule<S>) => reasonsOf.bind({ ...keyIn(r), ...postedIn(r) }),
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
  const bySession = (r: g.Rule<DeliveryLevel>) => ({
    sittings: r.relation("sittings", gradedSitting),
  });

  /**
   * The attempts the read covers: each item session of the sitting at its latest attempt, processed
   * or not (the Delivery level's LatestAttempt), with its sitting's stage, the run key's: the one
   * its review shows.
   */
  const gradableOf = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const { child: sittingChild, stage: sittingStage } = g.v(sittings, "subjectSitting");
    const { package: pkg, path, n, at } = g.v(fields.LatestAttempt, "latest");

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
  const boundGradableIn = (r: g.Rule<DeliveryLevel>) => gradableOf.bind(bySession(r));

  /**
   * The subtree the item's response processing runs, by the document it is in (the delivery level's
   * ResponseProgram, read by the item's key): its own processing where it holds a rule (§4.6.1: "if
   * both are given the internal rules are still preferred"), else the published template's document
   * its `template` names (the reference package's, §4.6.2: "the template-location should be
   * ignored"), else the template document its `template-location` locates (pantry's
   * LocatedTemplate).
   */
  const responseRootsOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { source, document } = g.v(fields.ResponseProgram, "program");
    const { start, end } = g.v(fields.Node, "root");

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
  const boundResponseRootsIn = (r: g.Rule<DeliveryLevel>) => responseRootsOf.bind(bySession(r));

  /**
   * The program's elements, each of a processing kind, by the machine's token: its document's
   * stored walk (WalkNode).
   */
  const programNodesOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, end, kind, parent } = g.v(fields.WalkNode, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkNode, { end, kind, package: source, parent, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ end, kind, package: pkg, parent, path: item, start });
  });

  /**
   * The walk's walk_areas of each run's program (WalkArea), by the run's document.
   */
  const walkAreasOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, kind } = g.v(fields.WalkArea, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkArea, { kind, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ kind, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_categories of each run's program (WalkCategory), by the run's document.
   */
  const walkCategoriesOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, category, filter, at: place } = g.v(fields.WalkCategory, "walk");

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
  const walkCoordsOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, c, place } = g.v(fields.WalkAreaCoord, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkAreaCoord, { c, package: source, path: document, place, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ c, package: pkg, path: item, place, start });
  });

  /**
   * The walk's walk_customs of each run's program (BoundOperator), by the run's document.
   */
  const walkCustomsOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, class: operatorClass } = g.v(fields.BoundOperator, "walk");
    const { token } = g.v(fields.OperatorClassToken, "token");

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
  const walkEqualsOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, lowerIn, mode, upperIn } = g.v(fields.WalkEqual, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkEqual, { lowerIn, mode, package: source, path: document, start, upperIn })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ lower_in: lowerIn, mode, package: pkg, path: item, start, upper_in: upperIn });
  });

  /**
   * The walk's walk_filters of each run's program (WalkFilter), by the run's document.
   */
  const walkFiltersOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, filter } = g.v(fields.WalkFilter, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkFilter, { filter, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ filter, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_floats of each run's program (WalkFloat), by the run's document.
   */
  const walkFloatsOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, field, value } = g.v(fields.WalkFloat, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkFloat, { field, package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ field, package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_idents of each run's program (WalkIdent), by the run's document.
   */
  const walkIdentsOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, identifier } = g.v(fields.WalkIdent, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkIdent, { identifier, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ identifier, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_integers of each run's program (WalkInteger), by the run's document.
   */
  const walkIntegersOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, field, value } = g.v(fields.WalkInteger, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkInteger, { field, package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ field, package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_literals of each run's program (WalkLiteral), by the run's document.
   */
  const walkLiteralsOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, value } = g.v(fields.WalkLiteral, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkLiteral, { package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_names of each run's program (WalkName), by the run's document.
   */
  const walkNamesOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, field, value } = g.v(fields.WalkName, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkName, { field, package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ field, package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_patterns of each run's program (WalkPattern), by the run's document.
   */
  const walkPatternsOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, program } = g.v(fields.WalkPattern, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkPattern, { package: source, path: document, program, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path: item, program, start });
  });

  /**
   * The walk's walk_refs of each run's program (WalkRef), by the run's document.
   */
  const walkRefsOf = g
    .query(delivery)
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
      } = g.v(roots, "root");
      const { start, field, ref } = g.v(fields.WalkRef, "walk");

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
      } = g.v(roots, "root");
      const { start } = g.v(fields.WalkNode, "match");
      const { value } = g.v(fields.Attribute, "pattern");
      const { identifier } = g.v(fields.ItemVariable, "declared");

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
            g.Text.concat(
              g.Text.concat(g.Type.literal(DocWalkIdent.fields.identifier, "{"), identifier),
              "}",
            ),
          ),
        )
        .find({
          field: g.Type.literal(DocWalkRef.fields.field, "pattern"),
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
      } = g.v(roots, "root");
      const { start } = g.v(fields.WalkNode, "match");
      const { value } = g.v(fields.Attribute, "pattern");
      const { identifier } = g.v(fields.ItemRecordVariable, "declared");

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
            g.Text.concat(
              g.Text.concat(g.Type.literal(DocWalkIdent.fields.identifier, "{"), identifier),
              "}",
            ),
          ),
        )
        .find({
          field: g.Type.literal(DocWalkRef.fields.field, "pattern"),
          package: pkg,
          path: item,
          ref: identifier,
          start,
        });
    });

  /**
   * The walk's walk_rounds of each run's program (WalkRound), by the run's document.
   */
  const walkRoundsOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, mode } = g.v(fields.WalkRound, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkRound, { mode, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ mode, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_texts of each run's program (WalkText), by the run's document.
   */
  const walkTextsOf = g.query(delivery).rule((r) => {
    const boundResponseRoots = boundResponseRootsIn(r);
    const roots = boundResponseRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, caseSensitive, substring } = g.v(fields.WalkText, "walk");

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
  const declarationNodesOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, end, parent, kind } = g.v(fields.DeclarationElement, "node");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclarationElement, { end, kind, package: pkg, parent, path: item, start })
      .find({ end, kind, package: pkg, parent, path: item, start });
  });

  /**
   * Their attributes the machine reads (DeclarationAttribute).
   */
  const declarationAttributesOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, name, value } = g.v(fields.DeclarationAttribute, "attribute");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclarationAttribute, { name, package: pkg, path: item, start, value })
      .find({ name, package: pkg, path: item, start, value });
  });

  /**
   * Each qti-value's string value (DeclarationValueText).
   */
  const declarationTextsOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, text } = g.v(fields.DeclarationValueText, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclarationValueText, { package: pkg, path: item, start, text })
      .find({ package: pkg, path: item, start, text });
  });

  /**
   * The graded items' mappings, by their responses, their defaults and bounds parsed
   * (DeclaredMapping).
   */
  const mappingsOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { identifier, dflt, lower, upper } = g.v(fields.DeclaredMapping, "mapping");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredMapping, { dflt, identifier, lower, package: pkg, path: item, upper })
      .find({ dflt, identifier, lower, package: pkg, path: item, upper });
  });

  /**
   * Their area mappings (DeclaredAreaMapping).
   */
  const areaMappingsOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { identifier, dflt, lower, upper } = g.v(fields.DeclaredAreaMapping, "mapping");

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
  const mapEntriesOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, identifier, caseSensitive, value } = g.v(fields.DeclaredMapEntry, "entry");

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
  const areaMapEntriesOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, identifier, kind, value } = g.v(fields.DeclaredAreaEntry, "entry");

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
  const areaCoordsOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, place, c } = g.v(fields.DeclaredAreaCoord, "coordinate");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredAreaCoord, { c, package: pkg, path: item, place, start })
      .find({ c, package: pkg, path: item, place, start });
  });

  /**
   * Their lookup tables, by their outcomes, each its kind (DeclaredLookup).
   */
  const lookupsOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, identifier, kind } = g.v(fields.DeclaredLookup, "table");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredLookup, { identifier, kind, package: pkg, path: item, start })
      .find({ identifier, kind, package: pkg, path: item, start });
  });

  /**
   * Their match table entries, each its source (DeclaredMatchEntry).
   */
  const matchEntriesOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, identifier, source } = g.v(fields.DeclaredMatchEntry, "entry");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredMatchEntry, { identifier, package: pkg, path: item, source, start })
      .find({ identifier, package: pkg, path: item, source, start });
  });

  /**
   * Their interpolation table entries, each its source and whether it includes the boundary
   * (DeclaredInterpolationEntry).
   */
  const interpolationEntriesOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, identifier, source, boundary } = g.v(fields.DeclaredInterpolationEntry, "entry");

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
   * Each map key, table entry's target and table's default, its cell of its base type
   * (DeclaredValue).
   */
  const declaredValuesOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, value } = g.v(fields.DeclaredValue, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredValue, { package: pkg, path: item, start, value })
      .find({ package: pkg, path: item, start, value });
  });

  /**
   * Each variable the graded items' runs hold and the kind of declaration it is of: its declared
   * variables and its built-ins, as the ledger stores them (SessionVariableName), each kind by the
   * machine's token (VariableKindToken).
   */
  const variableKindsOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const graded = boundGradable;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { identifier, declarationKind } = g.v(fields.SessionVariableName, "variable");
    const { token: kind } = g.v(fields.VariableKindToken, "kind");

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
  const previousOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
    const { at: earlier } = g.v(fields.ProcessedAttempt, "earlier");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.ProcessedAttempt, { at: earlier, child, n, package: pkg, path })
      .where(r.lt(earlier, at))
      .find({ child, n, package: pkg, path, previous: r.max(earlier), stage });
  });
  const boundPreviousIn = (r: g.Rule<DeliveryLevel>) => previousOf.bind(bySession(r));

  /**
   * The attempt's ordinal among its session's attempts, from 1: its numAttempts (§2.2.2.2: "the
   * number of attempts ... increases by 1 at the start of each attempt").
   */
  const ordinalsOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
    const { at: earlier } = g.v(fields.ResponseSnapshot, "earlier");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.ResponseSnapshot, {
        at: earlier,
        child,
        kind: "attempt",
        n,
        package: pkg,
        path,
      })
      .where(r.le(earlier, at))
      .find({ attempts: r.count(), child, package: pkg, path, stage });
  });
  const boundOrdinalsIn = (r: g.Rule<DeliveryLevel>) => ordinalsOf.bind(bySession(r));

  /**
   * The run of the attempt: its key (child, package, path, stage), the seed its session draws under
   * (SessionSeed, its take's), the label of its ordinal, and whether it submitted every response at
   * its default (`defaulted`, which the machine reads to give no declared response a header).
   */
  const runsOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const boundOrdinals = boundOrdinalsIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
    const ordinal = boundOrdinals;
    const { attempts } = g.v(ordinal, "ordinal");
    const { seed } = g.v(fields.SessionSeed, "seed");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(ordinal, { attempts, child, package: pkg, path, stage })
      .match(fields.SessionSeed, { child, package: pkg, path, seed, stage })
      .find({
        child,
        defaulted: g.Type.literal(DocumentRun.fields.defaulted, false),
        label: g.Fn.call(responseLabel, { attempts }),
        package: pkg,
        path,
        seed: g.Fn.call(seedStreamKey, { seed }),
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
  const varsOf = g
    .query(delivery)
    .rule((r) => {
      const boundPrevious = boundPreviousIn(r);
      const previous = boundPrevious;
      const { child, package: pkg, path, stage } = g.v(previous, "previous");

      return r.match(previous, { child, package: pkg, path, stage }).find({
        child,
        holds: g.Type.literal(DocGiven.fields.holds, "value"),
        identifier: g.Type.literal(DocGiven.fields.identifier, "completionStatus"),
        package: pkg,
        path,
        stage,
      });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable } = g.v(fields.ItemSessionValue, "set");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable } = g.v(fields.ItemSessionValue, "set");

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
          holds: g.Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable } = g.v(fields.ItemSessionValue, "set");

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
          holds: g.Type.literal(DocGiven.fields.holds, "default"),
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
  const singlesOf = g
    .query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { variable, value } = g.v(fields.SnapshotSingle, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.SnapshotSingle, { at, child, n, package: pkg, path, value, variable })
        .find({
          child,
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value } = g.v(fields.ItemSessionValueSingle, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value } = g.v(fields.ItemSessionValueSingle, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "correct"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value } = g.v(fields.ItemSessionValueSingle, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "default"),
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
      const { child, package: pkg, path, stage, attempts } = g.v(ordinal, "ordinal");

      return r.match(ordinal, { attempts, child, package: pkg, path, stage }).find({
        child,
        holds: g.Type.literal(DocGiven.fields.holds, "value"),
        identifier: g.Type.literal(DocGiven.fields.identifier, "numAttempts"),
        package: pkg,
        path,
        stage,
        value: QtiValue.make("integer", {
          value: g.Type.cast(attempts, QtiValue.arms.integer.value),
        }),
      });
    })
    .rule((r) => {
      const boundPrevious = boundPreviousIn(r);
      const previous = boundPrevious;
      const { child, package: pkg, path, n, stage, previous: at } = g.v(previous, "previous");
      const { completionStatus } = g.v(fields.ProcessedAttempt, "previousStatus");
      const { token } = g.v(fields.CompletionStatusToken, "previousToken");

      return r
        .match(previous, { child, n, package: pkg, path, previous: at, stage })
        .match(fields.ProcessedAttempt, { at, child, completionStatus, n, package: pkg, path })
        .match(fields.CompletionStatusToken, { status: completionStatus, token })
        .find({
          child,
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier: g.Type.literal(DocGiven.fields.identifier, "completionStatus"),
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
  const multiplesOf = g
    .query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { variable, value, count } = g.v(fields.SnapshotMultiple, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value, count } = g.v(fields.ItemSessionValueMultiple, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value, count } = g.v(fields.ItemSessionValueMultiple, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "correct"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value, count } = g.v(fields.ItemSessionValueMultiple, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "default"),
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
  const orderedsOf = g
    .query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { variable, value, place } = g.v(fields.SnapshotOrdered, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value, place } = g.v(fields.ItemSessionValueOrdered, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value, place } = g.v(fields.ItemSessionValueOrdered, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "correct"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value, place } = g.v(fields.ItemSessionValueOrdered, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "default"),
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
  const recordsOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
    const { variable, value, field } = g.v(fields.SnapshotRecord, "value");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.SnapshotRecord, { at, child, field, n, package: pkg, path, value, variable })
      .find({
        child,
        field,
        holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
    declared_values: declaredValuesOf,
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
    walk_literals: walkLiteralsOf,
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
  const bySession = (r: g.Rule<DeliveryLevel>) => ({
    sittings: r.relation("sittings", gradedSitting),
  });

  /**
   * The arguments of the sitting's run, bound to the call's `child` and `stage`.
   */
  const args = gradeArgumentsOf(delivery);
  const gradableOf = args.gradable;
  const boundGradableIn = (r: g.Rule<DeliveryLevel>) => gradableOf.bind(bySession(r));

  /**
   * The kinds of the run's variables each graded attempt writes, by its run key: its outcomes; and,
   * where the attempt submitted every response at its default (DefaultSubmission, QTI 3.0.1 Table
   * 7.19.6), its responses as the run began them, so the stored attempt reads as it was submitted.
   */
  const writtenOf = g
    .query(delivery)
    .rule((r) => {
      const attempt = boundGradableIn(r);
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");

      return r.match(attempt, { child, package: pkg, path, stage }).find({
        child,
        kind: g.Type.literal(DocVar.fields.kind, "outcome"),
        package: pkg,
        path,
        stage,
      });
    })
    .rule((r) => {
      const attempt = boundGradableIn(r);
      const { at, child, n, package: pkg, path, stage } = g.v(attempt, "attempt");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.DefaultSubmission, { at, child, n, package: pkg, path })
        .find({
          child,
          kind: g.Type.literal(DocVar.fields.kind, "response"),
          package: pkg,
          path,
          stage,
        });
    });
  const boundWrittenIn = (r: g.Rule<DeliveryLevel>) => writtenOf.bind(bySession(r));
  /**
   * The machine's run of the sitting's attempts: one call, every argument a query over the
   * sitting's key, so every insert below reads one evaluation of it.
   */
  const runIn = (r: g.Rule<DeliveryLevel>) =>
    g.Fn.row(responseProcessingOf, {
      area_coords: args.area_coords.bind(bySession(r)),
      area_entries: args.area_entries.bind(bySession(r)),
      area_mappings: args.area_mappings.bind(bySession(r)),
      declaration_attributes: args.declaration_attributes.bind(bySession(r)),
      declaration_texts: args.declaration_texts.bind(bySession(r)),
      declarations: args.declarations.bind(bySession(r)),
      declared_values: args.declared_values.bind(bySession(r)),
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
      walk_literals: args.walk_literals.bind(bySession(r)),
      walk_names: args.walk_names.bind(bySession(r)),
      walk_patterns: args.walk_patterns.bind(bySession(r)),
      walk_refs: args.walk_refs.bind(bySession(r)),
      walk_rounds: args.walk_rounds.bind(bySession(r)),
      walk_texts: args.walk_texts.bind(bySession(r)),
    });

  /**
   * The run's single outcomes.
   */
  const gradedSingles = g.ChangeSet.empty(delivery).insert(
    fields.SnapshotSingle,
    g.query(delivery).rule((r) => {
      const boundGradable = boundGradableIn(r);
      const run = runIn(r);
      const out = run;
      const written = boundWrittenIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { identifier } = g.v(out.vars, "outcome");
      const { kind } = g.v(written, "written");
      const { value } = g.v(out.values, "value");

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
  const gradedMultiples = g.ChangeSet.empty(delivery).insert(
    fields.SnapshotMultiple,
    g.query(delivery).rule((r) => {
      const bag = g
        .query(delivery)
        .rule((q) => {
          const boundGradable = boundGradableIn(q);
          const run = runIn(q);
          const out = run;
          const written = boundWrittenIn(r);
          const attempt = boundGradable;
          const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
          const { identifier } = g.v(out.vars, "outcome");
          const { kind } = g.v(written, "written");
          const { value, place } = g.v(out.values, "value");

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
      const { child, package: pkg, path, n, at, identifier, place, value } = g.v(bag, "copy");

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
  const gradedOrdereds = g.ChangeSet.empty(delivery).insert(
    fields.SnapshotOrdered,
    g.query(delivery).rule((r) => {
      const boundGradable = boundGradableIn(r);
      const run = runIn(r);
      const out = run;
      const written = boundWrittenIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { identifier } = g.v(out.vars, "outcome");
      const { kind } = g.v(written, "written");
      const { value, place } = g.v(out.values, "value");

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
  const gradedRecords = g.ChangeSet.empty(delivery).insert(
    fields.SnapshotRecord,
    g.query(delivery).rule((r) => {
      const boundGradable = boundGradableIn(r);
      const run = runIn(r);
      const out = run;
      const written = boundWrittenIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { identifier } = g.v(out.vars, "outcome");
      const { kind } = g.v(written, "written");
      const { value, field } = g.v(out.fields, "value");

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
  const statusesOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const run = runIn(r);
    const out = run;
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
    const { value } = g.v(out.values, "status");
    const { value: token } = g.v(QtiValue.arm(value, "identifier"), "statusText");
    const { status } = g.v(fields.CompletionStatusToken, "statusToken");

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
  const demandedOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const run = runIn(r);
    const out = run;
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
    const { start } = g.v(out.demands, "demand");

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
  const humanDemandedOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const run = runIn(r);
    const out = run;
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
    const { rubric } = g.v(out.human_demands, "humanDemand");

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
  const demandMaximaOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const run = runIn(r);
    const out = run;
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
    const { start, maximum } = g.v(out.demand_maxima, "demandMaximum");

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
  const humanDemandMaximaOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const run = runIn(r);
    const out = run;
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
    const { rubric, maximum } = g.v(out.human_demand_maxima, "humanDemandMaximum");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(out.human_demand_maxima, { child, maximum, package: pkg, path, rubric, stage })
      .find({ at, child, maximum, n, package: pkg, path, rubric });
  });

  const processed = g.ChangeSet.empty(delivery)
    .insert(fields.ApplicationDemand, demandedOf)
    .insert(fields.HumanDemand, humanDemandedOf)
    .insert(fields.ApplicationMaximum, demandMaximaOf)
    .insert(fields.HumanDemandMaximum, humanDemandMaximaOf)
    .insert(fields.ProcessedAttempt, statusesOf);

  return g.ChangeSet.union(
    g.ChangeSet.union(processed, gradedSingles),
    g.ChangeSet.union(g.ChangeSet.union(gradedMultiples, gradedOrdereds), gradedRecords),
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
  const sittingsIn = (r: g.Rule<DeliveryLevel>) => ({
    sittings: r.relation("sittings", sittingHeading),
  });

  /**
   * The sitting's test outcome processing root, by the test's document.
   */
  const rootsOf = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const { child: sittingChild, stage: sittingStage } = g.v(sittings, "subjectSitting");
    const { package: pkg, path } = g.v(fields.TestSession, "sitting");
    const { start, end } = g.v(fields.Node, "root");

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
  const rootsIn = (r: g.Rule<DeliveryLevel>) => rootsOf.bind(sittingsIn(r));

  /**
   * The documents whose declarations the run reads: the test's, and each member item's.
   */
  const documentsOf = g
    .query(delivery)
    .rule((r) => {
      const sittings = r.relation("sittings", sittingHeading);
      const { child: sittingChild, stage: sittingStage } = g.v(sittings, "subjectSitting");
      const { package: pkg, path } = g.v(fields.TestSession, "test");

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
      const { child: sittingChild, stage: sittingStage } = g.v(sittings, "subjectSitting");
      const { package: pkg, path } = g.v(fields.ItemSession, "member");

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
  const documentsIn = (r: g.Rule<DeliveryLevel>) => documentsOf.bind(sittingsIn(r));

  /**
   * The walk's programs of the test's outcome processing (WalkNode).
   */
  const programNodes = g.query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = g.v(roots, "root");
    const { start, end, kind, parent } = g.v(fields.WalkNode, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkNode, { end, kind, package: pkg, parent, path, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ end, kind, package: pkg, parent, path, start });
  });

  /**
   * The walk's walk_areas of the test's outcome processing (WalkArea).
   */
  const walkAreas = g.query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = g.v(roots, "root");
    const { start, kind } = g.v(fields.WalkArea, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkArea, { kind, package: pkg, path, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ kind, package: pkg, path, start });
  });

  /**
   * The walk's walk_categories of the test's outcome processing (WalkCategory).
   */
  const walkCategories = g.query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = g.v(roots, "root");
    const { start, category, filter, at: place } = g.v(fields.WalkCategory, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkCategory, { at: place, category, filter, package: pkg, path, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ category, filter, package: pkg, path, place, start });
  });

  /**
   * The walk's walk_coords of the test's outcome processing (WalkAreaCoord).
   */
  const walkCoords = g.query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = g.v(roots, "root");
    const { start, c, place } = g.v(fields.WalkAreaCoord, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkAreaCoord, { c, package: pkg, path, place, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ c, package: pkg, path, place, start });
  });

  /**
   * The walk's walk_customs of the test's outcome processing (BoundOperator).
   */
  const walkCustoms = g.query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = g.v(roots, "root");
    const { start, class: operatorClass } = g.v(fields.BoundOperator, "walk");
    const { token } = g.v(fields.OperatorClassToken, "token");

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
  const walkEquals = g.query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = g.v(roots, "root");
    const { start, lowerIn, mode, upperIn } = g.v(fields.WalkEqual, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkEqual, { lowerIn, mode, package: pkg, path, start, upperIn })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ lower_in: lowerIn, mode, package: pkg, path, start, upper_in: upperIn });
  });

  /**
   * The walk's walk_filters of the test's outcome processing (WalkFilter).
   */
  const walkFilters = g.query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = g.v(roots, "root");
    const { start, filter } = g.v(fields.WalkFilter, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkFilter, { filter, package: pkg, path, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ filter, package: pkg, path, start });
  });

  /**
   * The walk's walk_floats of the test's outcome processing (WalkFloat).
   */
  const walkFloats = g.query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = g.v(roots, "root");
    const { start, field, value } = g.v(fields.WalkFloat, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkFloat, { field, package: pkg, path, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ field, package: pkg, path, start, value });
  });

  /**
   * The walk's walk_idents of the test's outcome processing (WalkIdent).
   */
  const walkIdents = g.query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = g.v(roots, "root");
    const { start, identifier } = g.v(fields.WalkIdent, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkIdent, { identifier, package: pkg, path, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ identifier, package: pkg, path, start });
  });

  /**
   * The walk's walk_integers of the test's outcome processing (WalkInteger).
   */
  const walkIntegers = g.query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = g.v(roots, "root");
    const { start, field, value } = g.v(fields.WalkInteger, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkInteger, { field, package: pkg, path, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ field, package: pkg, path, start, value });
  });

  /**
   * The walk's walk_literals of the test's outcome processing (WalkLiteral).
   */
  const walkLiterals = g.query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = g.v(roots, "root");
    const { start, value } = g.v(fields.WalkLiteral, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkLiteral, { package: pkg, path, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path, start, value });
  });

  /**
   * The walk's walk_names of the test's outcome processing (WalkName).
   */
  const walkNames = g.query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = g.v(roots, "root");
    const { start, field, value } = g.v(fields.WalkName, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkName, { field, package: pkg, path, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ field, package: pkg, path, start, value });
  });

  /**
   * The walk's walk_patterns of the test's outcome processing (WalkPattern).
   */
  const walkPatterns = g.query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = g.v(roots, "root");
    const { start, program } = g.v(fields.WalkPattern, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkPattern, { package: pkg, path, program, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path, program, start });
  });

  /**
   * The walk's walk_refs of the test's outcome processing (WalkRef).
   */
  const walkRefs = g
    .query(delivery)
    .rule((r) => {
      const roots = rootsIn(r);
      const { package: pkg, path, start: first, end: last } = g.v(roots, "root");
      const { start, field, ref } = g.v(fields.WalkRef, "walk");

      return r
        .match(roots, { end: last, package: pkg, path, start: first })
        .match(fields.WalkRef, { field, package: pkg, path, ref, start })
        .where(r.ge(start, first), r.lt(start, last))
        .find({ field, package: pkg, path, ref, start });
    })
    .rule((r) => {
      const roots = rootsIn(r);
      const { package: pkg, path, start: first, end: last } = g.v(roots, "root");
      const { start } = g.v(fields.WalkNode, "match");
      const { value } = g.v(fields.Attribute, "pattern");
      const { identifier } = g.v(fields.ItemVariable, "declared");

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
            g.Text.concat(
              g.Text.concat(g.Type.literal(DocWalkIdent.fields.identifier, "{"), identifier),
              "}",
            ),
          ),
        )
        .find({
          field: g.Type.literal(DocWalkRef.fields.field, "pattern"),
          package: pkg,
          path,
          ref: identifier,
          start,
        });
    })
    .rule((r) => {
      const roots = rootsIn(r);
      const { package: pkg, path, start: first, end: last } = g.v(roots, "root");
      const { start } = g.v(fields.WalkNode, "match");
      const { value } = g.v(fields.Attribute, "pattern");
      const { identifier } = g.v(fields.ItemRecordVariable, "declared");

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
            g.Text.concat(
              g.Text.concat(g.Type.literal(DocWalkIdent.fields.identifier, "{"), identifier),
              "}",
            ),
          ),
        )
        .find({
          field: g.Type.literal(DocWalkRef.fields.field, "pattern"),
          package: pkg,
          path,
          ref: identifier,
          start,
        });
    });

  /**
   * The walk's walk_rounds of the test's outcome processing (WalkRound).
   */
  const walkRounds = g.query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = g.v(roots, "root");
    const { start, mode } = g.v(fields.WalkRound, "walk");

    return r
      .match(roots, { end: last, package: pkg, path, start: first })
      .match(fields.WalkRound, { mode, package: pkg, path, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ mode, package: pkg, path, start });
  });

  /**
   * The walk's walk_texts of the test's outcome processing (WalkText).
   */
  const walkTexts = g.query(delivery).rule((r) => {
    const roots = rootsIn(r);
    const { package: pkg, path, start: first, end: last } = g.v(roots, "root");
    const { start, caseSensitive, substring } = g.v(fields.WalkText, "walk");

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
  const declarations = g.query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = g.v(documents, "document");
    const { end, kind, parent, start } = g.v(fields.DeclarationElement, "node");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclarationElement, { end, kind, package: pkg, parent, path, start })
      .find({ end, kind, package: pkg, parent, path, start });
  });

  /**
   * Their attributes the machine reads (DeclarationAttribute).
   */
  const declarationAttributes = g.query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = g.v(documents, "document");
    const { name, start, value } = g.v(fields.DeclarationAttribute, "attribute");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclarationAttribute, { name, package: pkg, path, start, value })
      .find({ name, package: pkg, path, start, value });
  });

  /**
   * Each qti-value's string value (DeclarationValueText).
   */
  const declarationTexts = g.query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = g.v(documents, "document");
    const { start, text } = g.v(fields.DeclarationValueText, "value");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclarationValueText, { package: pkg, path, start, text })
      .find({ package: pkg, path, start, text });
  });

  /**
   * Each document's mappings, parsed (DeclaredMapping): an item's, of which a test has none.
   */
  const mappings = g.query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = g.v(documents, "document");
    const { dflt, identifier, lower, upper } = g.v(fields.DeclaredMapping, "mapping");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclaredMapping, { dflt, identifier, lower, package: pkg, path, upper })
      .find({ dflt, identifier, lower, package: pkg, path, upper });
  });

  /**
   * Their area mappings (DeclaredAreaMapping).
   */
  const areaMappings = g.query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = g.v(documents, "document");
    const { dflt, identifier, lower, upper } = g.v(fields.DeclaredAreaMapping, "mapping");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclaredAreaMapping, { dflt, identifier, lower, package: pkg, path, upper })
      .find({ dflt, identifier, lower, package: pkg, path, upper });
  });

  /**
   * Their map entries (DeclaredMapEntry).
   */
  const mapEntries = g.query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = g.v(documents, "document");
    const { caseSensitive, identifier, start, value } = g.v(fields.DeclaredMapEntry, "entry");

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
  const areaEntries = g.query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = g.v(documents, "document");
    const { identifier, kind, start, value } = g.v(fields.DeclaredAreaEntry, "entry");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclaredAreaEntry, { identifier, kind, package: pkg, path, start, value })
      .find({ identifier, kind, package: pkg, path, start, value });
  });

  /**
   * Each area map entry's coordinates (DeclaredAreaCoord).
   */
  const areaCoords = g.query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = g.v(documents, "document");
    const { c, place, start } = g.v(fields.DeclaredAreaCoord, "coordinate");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclaredAreaCoord, { c, package: pkg, path, place, start })
      .find({ c, package: pkg, path, place, start });
  });

  /**
   * Each document's lookup tables, the test's own among them (DeclaredLookup).
   */
  const lookups = g.query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = g.v(documents, "document");
    const { identifier, kind, start } = g.v(fields.DeclaredLookup, "table");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclaredLookup, { identifier, kind, package: pkg, path, start })
      .find({ identifier, kind, package: pkg, path, start });
  });

  /**
   * Their match table entries (DeclaredMatchEntry).
   */
  const matchEntries = g.query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = g.v(documents, "document");
    const { identifier, source, start } = g.v(fields.DeclaredMatchEntry, "entry");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclaredMatchEntry, { identifier, package: pkg, path, source, start })
      .find({ identifier, package: pkg, path, source, start });
  });

  /**
   * Their interpolation table entries (DeclaredInterpolationEntry).
   */
  const interpolationEntries = g.query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = g.v(documents, "document");
    const { boundary, identifier, source, start } = g.v(fields.DeclaredInterpolationEntry, "entry");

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
   * Each base-typed value of their map entries and lookup tables, its cell of its base type
   * (DeclaredValue).
   */
  const declaredValues = g.query(delivery).rule((r) => {
    const documents = documentsIn(r);
    const { package: pkg, path } = g.v(documents, "document");
    const { start, value } = g.v(fields.DeclaredValue, "value");

    return r
      .match(documents, { package: pkg, path })
      .match(fields.DeclaredValue, { package: pkg, path, start, value })
      .find({ package: pkg, path, start, value });
  });

  /**
   * Each variable a document's run holds and the kind of declaration it is of, by the machine's
   * token (VariableKindToken): a member item's, its declared variables and its built-ins as the
   * ledger stores them (SessionVariableName); and the test's, each variable it declares, by
   * pantry's name view (DeclarationName), and its built-in \`duration\`, which a test's processing
   * holds as a response (BuiltInVariable: "The time spent on the test is recorded as if it were a
   * built-in response variable called 'duration' declared at the test-level").
   */
  const kinds = g
    .query(delivery)
    .rule((r) => {
      const documents = documentsIn(r);
      const { package: pkg, path } = g.v(documents, "document");
      const { declarationKind, identifier } = g.v(fields.SessionVariableName, "variable");
      const { token: kind } = g.v(fields.VariableKindToken, "kind");

      return r
        .match(documents, { package: pkg, path })
        .match(fields.SessionVariableName, { declarationKind, identifier, package: pkg, path })
        .match(fields.VariableKindToken, { declarationKind, token: kind })
        .find({ identifier, kind, package: pkg, path });
    })
    .rule((r) => {
      const documents = documentsIn(r);
      const { package: pkg, path } = g.v(documents, "declaringTest");
      const { declarationKind, identifier } = g.v(fields.DeclarationName, "testVariable");
      const { token: kind } = g.v(fields.VariableKindToken, "testKind");

      return r
        .match(documents, { package: pkg, path })
        .match(fields.Document, { package: pkg, path, rootKind: "qti-assessment-test" })
        .match(fields.DeclarationName, { declarationKind, identifier, package: pkg, path })
        .match(fields.VariableKindToken, { declarationKind, token: kind })
        .find({ identifier, kind, package: pkg, path });
    })
    .rule((r) => {
      const documents = documentsIn(r);
      const { package: pkg, path } = g.v(documents, "timedTest");
      const { declaration } = g.v(fields.BuiltInVariable, "testBuiltIn");
      const { token: kind } = g.v(fields.VariableKindToken, "builtInKind");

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
          identifier: g.Type.literal(DocVarKind.fields.identifier, "duration"),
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
    declared_values: declaredValues,
    interpolation_entries: interpolationEntries,
    kinds,
    lookups,
    map_entries: mapEntries,
    mappings,
    match_entries: matchEntries,
    programs: programNodes,
    walk_areas: walkAreas,
    walk_categories: walkCategories,
    walk_coords: walkCoords,
    walk_customs: walkCustoms,
    walk_equals: walkEquals,
    walk_filters: walkFilters,
    walk_floats: walkFloats,
    walk_idents: walkIdents,
    walk_integers: walkIntegers,
    walk_literals: walkLiterals,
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
  const sittingsIn = (r: g.Rule<DeliveryLevel>) => ({
    sittings: r.relation("sittings", sittingHeading),
  });

  /**
   * Each item session of the sitting and the instant of its latest attempt.
   */
  const latestAtOf = g.query(delivery).rule((r) => {
    const sittings = r.relation("sittings", sittingHeading);
    const { child: sittingChild, stage: sittingStage } = g.v(sittings, "subjectSitting");
    const { package: pkg, path, n } = g.v(fields.ItemSession, "session");
    const { at } = g.v(fields.ResponseSnapshot, "attempt");

    return r
      .match(sittings, { child: sittingChild, stage: sittingStage })
      .match(fields.ItemSession, {
        child: sittingChild,
        n,
        package: pkg,
        path,
        stage: sittingStage,
      })
      .match(fields.ResponseSnapshot, {
        at,
        child: sittingChild,
        kind: "attempt",
        n,
        package: pkg,
        path,
      })
      .find({
        child: sittingChild,
        latest: r.max(at),
        n,
        package: pkg,
        path,
        stage: sittingStage,
      });
  });
  const latestAtIn = (r: g.Rule<DeliveryLevel>) => latestAtOf.bind(sittingsIn(r));

  /**
   * Each item session's latest attempt, by its key, with its sitting's stage: the run key's.
   */
  const latestOf = g.query(delivery).rule((r) => {
    const latestAt = latestAtIn(r);
    const { child, package: pkg, path, n, stage, latest: at } = g.v(latestAt, "latest");

    return r
      .match(latestAt, { child, latest: at, n, package: pkg, path, stage })
      .find({ at, child, n, package: pkg, path, stage });
  });
  const boundLatestIn = (r: g.Rule<DeliveryLevel>) => latestOf.bind(sittingsIn(r));

  /**
   * Each item session of the sitting with an attempt, by its key: the item sessions the values in
   * force are read over (`valuesInForce`, each bound to them alone).
   */
  const latestSessionOf = g.query(delivery).rule((r) => {
    const boundLatest = boundLatestIn(r);
    const { child, package: pkg, path, n } = g.v(boundLatest, "latestSession");

    return r
      .match(boundLatest, { child, n, package: pkg, path })
      .find({ child, n, package: pkg, path });
  });
  const latestSessionIn = (r: g.Rule<DeliveryLevel>) => latestSessionOf.bind(sittingsIn(r));
  const valuesInForce = valuesInForceOf(delivery);

  /**
   * Each latest attempt whose response processing ran.
   */
  const processedOf = g.query(delivery).rule((r) => {
    const boundLatest = boundLatestIn(r);
    const { child, package: pkg, path, n, stage, at } = g.v(boundLatest, "attempt");

    return r
      .match(boundLatest, { at, child, n, package: pkg, path, stage })
      .match(fields.ProcessedAttempt, { at, child, n, package: pkg, path })
      .find({ child, package: pkg, path, stage });
  });
  const processedIn = (r: g.Rule<DeliveryLevel>) => processedOf.bind(sittingsIn(r));

  /**
   * The variables given by the members' own record, each a header that may hold no value: each
   * declared outcome and completionStatus, once the attempt is processed. The machine gives every
   * declared response a header itself, and reads each variable's kind, cardinality and base type
   * from the members' declarations (`values_of`).
   */
  const vars = g
    .query(delivery)
    .rule((r) => {
      const processed = processedIn(r);
      const { child, package: pkg, path, stage } = g.v(processed, "processed");
      const { identifier } = g.v(fields.ItemVariable, "outcome");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const processed = processedIn(r);
      const { child, package: pkg, path, stage } = g.v(processed, "processed");
      const { identifier } = g.v(fields.ItemRecordVariable, "outcome");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const processed = processedIn(r);
      const { child, package: pkg, path, stage } = g.v(processed, "processed");

      return r.match(processed, { child, package: pkg, path, stage }).find({
        child,
        holds: g.Type.literal(DocGiven.fields.holds, "value"),
        identifier: g.Type.literal(DocGiven.fields.identifier, "completionStatus"),
        package: pkg,
        path,
        stage,
      });
    });

  /**
   * The attempt's values that cross as `doc_singles` rows.
   */
  const singles = g
    .query(delivery)
    .rule((r) => {
      const boundLatest = boundLatestIn(r);
      const latestSession = latestSessionIn(r);
      const attempt = boundLatest;
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const inForce = valuesInForce.Single.bind({ sessions: latestSession });
      const { variable, value } = g.v(inForce, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(inForce, { at, child, n, package: pkg, path, value, variable })
        .find({
          child,
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { completionStatus } = g.v(fields.ProcessedAttempt, "latestStatus");
      const { token } = g.v(fields.CompletionStatusToken, "latestToken");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.ProcessedAttempt, { at, child, completionStatus, n, package: pkg, path })
        .match(fields.CompletionStatusToken, { status: completionStatus, token })
        .find({
          child,
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier: g.Type.literal(DocGiven.fields.identifier, "completionStatus"),
          package: pkg,
          path,
          stage,
          value: QtiValue.make("identifier", { value: token }),
        });
    });

  /**
   * The attempt's values that cross as `doc_multiples` rows.
   */
  const multiples = g.query(delivery).rule((r) => {
    const boundLatest = boundLatestIn(r);
    const attempt = boundLatest;
    const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
    const { variable, value, count } = g.v(fields.SnapshotMultiple, "value");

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
        holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
  const ordereds = g.query(delivery).rule((r) => {
    const boundLatest = boundLatestIn(r);
    const attempt = boundLatest;
    const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
    const { variable, value, place } = g.v(fields.SnapshotOrdered, "value");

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
        holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
  const records = g.query(delivery).rule((r) => {
    const boundLatest = boundLatestIn(r);
    const attempt = boundLatest;
    const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
    const { variable, value, field } = g.v(fields.SnapshotRecord, "value");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.SnapshotRecord, { at, child, field, n, package: pkg, path, value, variable })
      .find({
        child,
        field,
        holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
  const bySession = (r: g.Rule<DeliveryLevel>) => ({
    takenSessions: r.relation("takenSessions", gradedSitting),
  });

  /**
   * The taken item sessions: the call's `takenSessions`, each by its key and the seed its template
   * and response processing draw under, the item sessions the take writes in this stratum (an item
   * stage's one session, the app's decideStage; a test's one per member, qti-pie's take).
   */
  const takenOf = g.query(delivery).rule((r) => {
    const sessions = r.relation("takenSessions", gradedSitting);
    const { child, package: pkg, path, seed, stage } = g.v(sessions, "taken");

    return r
      .match(sessions, { child, package: pkg, path, seed, stage })
      .find({ child, package: pkg, path, seed, stage });
  });
  const boundTakenIn = (r: g.Rule<DeliveryLevel>) => takenOf.bind(bySession(r));

  /**
   * The taken sessions' attempts, whose values gradeArgumentsOf's readers give a run, each with its
   * session's stage, the run key's: every read of the take's stratum sees the state before it,
   * which holds no session the take writes, so none.
   */
  const gradableOf = g.query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const taken = boundTaken;
    const { child, package: pkg, path, stage } = g.v(taken, "taken");
    const { n } = g.v(fields.ItemSession, "session");
    const { at } = g.v(fields.ResponseSnapshot, "attempt");

    return r
      .match(taken, { child, package: pkg, path, stage })
      .match(fields.ItemSession, { child, n, package: pkg, path, stage })
      .match(fields.ResponseSnapshot, { at, child, kind: "attempt", n, package: pkg, path })
      .find({ at, child, n, package: pkg, path, stage });
  });
  const boundGradableIn = (r: g.Rule<DeliveryLevel>) => gradableOf.bind(bySession(r));

  /**
   * The subtree each taken item's template processing runs: its own `qti-template-processing`,
   * where it holds a rule (QTI 3.0.1's template processing names no template, unlike response
   * processing's). An item with none is run with no program, so its every variable starts at its
   * declared value.
   */
  const templateRootsOf = g.query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const taken = boundTaken;
    const { package: pkg, path: item } = g.v(taken, "taken");
    const {
      package: source,
      path: document,
      start,
      end,
      elementChildren,
    } = g.v(fields.Node, "inline");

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
  const boundTemplateRootsIn = (r: g.Rule<DeliveryLevel>) => templateRootsOf.bind(bySession(r));

  /**
   * The program's elements, each of a processing kind, by the machine's token: its document's
   * stored walk (WalkNode).
   */
  const programNodesOf = g.query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, end, kind, parent } = g.v(fields.WalkNode, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkNode, { end, kind, package: source, parent, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ end, kind, package: pkg, parent, path: item, start });
  });

  /**
   * The walk's walk_areas of each run's program (WalkArea), by the run's document.
   */
  const walkAreasOf = g.query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, kind } = g.v(fields.WalkArea, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkArea, { kind, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ kind, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_categories of each run's program (WalkCategory), by the run's document.
   */
  const walkCategoriesOf = g.query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, category, filter, at: place } = g.v(fields.WalkCategory, "walk");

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
  const walkCoordsOf = g.query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, c, place } = g.v(fields.WalkAreaCoord, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkAreaCoord, { c, package: source, path: document, place, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ c, package: pkg, path: item, place, start });
  });

  /**
   * The walk's walk_customs of each run's program (BoundOperator), by the run's document.
   */
  const walkCustomsOf = g.query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, class: operatorClass } = g.v(fields.BoundOperator, "walk");
    const { token } = g.v(fields.OperatorClassToken, "token");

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
  const walkEqualsOf = g.query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, lowerIn, mode, upperIn } = g.v(fields.WalkEqual, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkEqual, { lowerIn, mode, package: source, path: document, start, upperIn })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ lower_in: lowerIn, mode, package: pkg, path: item, start, upper_in: upperIn });
  });

  /**
   * The walk's walk_filters of each run's program (WalkFilter), by the run's document.
   */
  const walkFiltersOf = g.query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, filter } = g.v(fields.WalkFilter, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkFilter, { filter, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ filter, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_floats of each run's program (WalkFloat), by the run's document.
   */
  const walkFloatsOf = g.query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, field, value } = g.v(fields.WalkFloat, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkFloat, { field, package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ field, package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_idents of each run's program (WalkIdent), by the run's document.
   */
  const walkIdentsOf = g.query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, identifier } = g.v(fields.WalkIdent, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkIdent, { identifier, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ identifier, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_integers of each run's program (WalkInteger), by the run's document.
   */
  const walkIntegersOf = g.query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, field, value } = g.v(fields.WalkInteger, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkInteger, { field, package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ field, package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_literals of each run's program (WalkLiteral), by the run's document.
   */
  const walkLiteralsOf = g.query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, value } = g.v(fields.WalkLiteral, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkLiteral, { package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_names of each run's program (WalkName), by the run's document.
   */
  const walkNamesOf = g.query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, field, value } = g.v(fields.WalkName, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkName, { field, package: source, path: document, start, value })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ field, package: pkg, path: item, start, value });
  });

  /**
   * The walk's walk_patterns of each run's program (WalkPattern), by the run's document.
   */
  const walkPatternsOf = g.query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, program } = g.v(fields.WalkPattern, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkPattern, { package: source, path: document, program, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ package: pkg, path: item, program, start });
  });

  /**
   * The walk's walk_refs of each run's program (WalkRef), by the run's document.
   */
  const walkRefsOf = g
    .query(delivery)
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
      } = g.v(roots, "root");
      const { start, field, ref } = g.v(fields.WalkRef, "walk");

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
      } = g.v(roots, "root");
      const { start } = g.v(fields.WalkNode, "match");
      const { value } = g.v(fields.Attribute, "pattern");
      const { identifier } = g.v(fields.ItemVariable, "declared");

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
            g.Text.concat(
              g.Text.concat(g.Type.literal(DocWalkIdent.fields.identifier, "{"), identifier),
              "}",
            ),
          ),
        )
        .find({
          field: g.Type.literal(DocWalkRef.fields.field, "pattern"),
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
      } = g.v(roots, "root");
      const { start } = g.v(fields.WalkNode, "match");
      const { value } = g.v(fields.Attribute, "pattern");
      const { identifier } = g.v(fields.ItemRecordVariable, "declared");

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
            g.Text.concat(
              g.Text.concat(g.Type.literal(DocWalkIdent.fields.identifier, "{"), identifier),
              "}",
            ),
          ),
        )
        .find({
          field: g.Type.literal(DocWalkRef.fields.field, "pattern"),
          package: pkg,
          path: item,
          ref: identifier,
          start,
        });
    });

  /**
   * The walk's walk_rounds of each run's program (WalkRound), by the run's document.
   */
  const walkRoundsOf = g.query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, mode } = g.v(fields.WalkRound, "walk");

    return r
      .match(roots, { document, end: last, package: pkg, path: item, source, start: first })
      .match(fields.WalkRound, { mode, package: source, path: document, start })
      .where(r.ge(start, first), r.lt(start, last))
      .find({ mode, package: pkg, path: item, start });
  });

  /**
   * The walk's walk_texts of each run's program (WalkText), by the run's document.
   */
  const walkTextsOf = g.query(delivery).rule((r) => {
    const boundTemplateRoots = boundTemplateRootsIn(r);
    const roots = boundTemplateRoots;
    const {
      package: pkg,
      path: item,
      source,
      document,
      start: first,
      end: last,
    } = g.v(roots, "root");
    const { start, caseSensitive, substring } = g.v(fields.WalkText, "walk");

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
  const declarationNodesOf = g.query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, end, parent, kind } = g.v(fields.DeclarationElement, "node");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclarationElement, { end, kind, package: pkg, parent, path: item, start })
      .find({ end, kind, package: pkg, parent, path: item, start });
  });

  /**
   * Their attributes the machine reads (DeclarationAttribute).
   */
  const declarationAttributesOf = g.query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, name, value } = g.v(fields.DeclarationAttribute, "attribute");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclarationAttribute, { name, package: pkg, path: item, start, value })
      .find({ name, package: pkg, path: item, start, value });
  });

  /**
   * Each qti-value's string value (DeclarationValueText).
   */
  const declarationTextsOf = g.query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, text } = g.v(fields.DeclarationValueText, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclarationValueText, { package: pkg, path: item, start, text })
      .find({ package: pkg, path: item, start, text });
  });

  /**
   * The graded items' mappings, by their responses, their defaults and bounds parsed
   * (DeclaredMapping).
   */
  const mappingsOf = g.query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { identifier, dflt, lower, upper } = g.v(fields.DeclaredMapping, "mapping");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredMapping, { dflt, identifier, lower, package: pkg, path: item, upper })
      .find({ dflt, identifier, lower, package: pkg, path: item, upper });
  });

  /**
   * Their area mappings (DeclaredAreaMapping).
   */
  const areaMappingsOf = g.query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { identifier, dflt, lower, upper } = g.v(fields.DeclaredAreaMapping, "mapping");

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
  const mapEntriesOf = g.query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, identifier, caseSensitive, value } = g.v(fields.DeclaredMapEntry, "entry");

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
  const areaMapEntriesOf = g.query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, identifier, kind, value } = g.v(fields.DeclaredAreaEntry, "entry");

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
  const areaCoordsOf = g.query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, place, c } = g.v(fields.DeclaredAreaCoord, "coordinate");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredAreaCoord, { c, package: pkg, path: item, place, start })
      .find({ c, package: pkg, path: item, place, start });
  });

  /**
   * Their lookup tables, by their outcomes, each its kind (DeclaredLookup).
   */
  const lookupsOf = g.query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, identifier, kind } = g.v(fields.DeclaredLookup, "table");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredLookup, { identifier, kind, package: pkg, path: item, start })
      .find({ identifier, kind, package: pkg, path: item, start });
  });

  /**
   * Their match table entries, each its source (DeclaredMatchEntry).
   */
  const matchEntriesOf = g.query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, identifier, source } = g.v(fields.DeclaredMatchEntry, "entry");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredMatchEntry, { identifier, package: pkg, path: item, source, start })
      .find({ identifier, package: pkg, path: item, source, start });
  });

  /**
   * Their interpolation table entries, each its source and whether it includes the boundary
   * (DeclaredInterpolationEntry).
   */
  const interpolationEntriesOf = g.query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, identifier, source, boundary } = g.v(fields.DeclaredInterpolationEntry, "entry");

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
   * Each map key, table entry's target and table's default, its cell of its base type
   * (DeclaredValue).
   */
  const declaredValuesOf = g.query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { start, value } = g.v(fields.DeclaredValue, "value");

    return r
      .match(graded, { package: pkg, path: item })
      .match(fields.DeclaredValue, { package: pkg, path: item, start, value })
      .find({ package: pkg, path: item, start, value });
  });

  /**
   * Each variable the graded items' runs hold and the kind of declaration it is of: its declared
   * variables and its built-ins, as the ledger stores them (SessionVariableName), each kind by the
   * machine's token (VariableKindToken).
   */
  const variableKindsOf = g.query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const graded = boundTaken;
    const { package: pkg, path: item } = g.v(graded, "graded");
    const { identifier, declarationKind } = g.v(fields.SessionVariableName, "variable");
    const { token: kind } = g.v(fields.VariableKindToken, "kind");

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
  const previousOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
    const { at: earlier } = g.v(fields.ProcessedAttempt, "earlier");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.ProcessedAttempt, { at: earlier, child, n, package: pkg, path })
      .where(r.lt(earlier, at))
      .find({ child, n, package: pkg, path, previous: r.max(earlier), stage });
  });
  const boundPreviousIn = (r: g.Rule<DeliveryLevel>) => previousOf.bind(bySession(r));

  /**
   * The attempt's ordinal among its session's attempts, from 1: its numAttempts (§2.2.2.2: "the
   * number of attempts ... increases by 1 at the start of each attempt").
   */
  const ordinalsOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
    const { at: earlier } = g.v(fields.ResponseSnapshot, "earlier");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.ResponseSnapshot, {
        at: earlier,
        child,
        kind: "attempt",
        n,
        package: pkg,
        path,
      })
      .where(r.le(earlier, at))
      .find({ attempts: r.count(), child, package: pkg, path, stage });
  });
  const boundOrdinalsIn = (r: g.Rule<DeliveryLevel>) => ordinalsOf.bind(bySession(r));

  /**
   * Each taken session's run: its key (child, package, path, stage), the seed its template and
   * response processing draw under (its `takenSessions` row's, which its SessionSeed holds), and
   * the label template processing's draws are made under, by the item's identifier
   * (templateLabel).
   */
  const runsOf = g.query(delivery).rule((r) => {
    const boundTaken = boundTakenIn(r);
    const taken = boundTaken;
    const { child, package: pkg, path, seed, stage } = g.v(taken, "taken");
    const { value: identifier } = g.v(fields.ObjectIdentifier, "item");

    return r
      .match(taken, { child, package: pkg, path, seed, stage })
      .match(fields.ObjectIdentifier, { package: pkg, path, value: identifier })
      .find({
        child,
        defaulted: g.Type.literal(DocumentRun.fields.defaulted, false),
        label: g.Fn.call(templateLabel, { identifier }),
        package: pkg,
        path,
        seed: g.Fn.call(seedStreamKey, { seed }),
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
  const varsOf = g
    .query(delivery)
    .rule((r) => {
      const boundPrevious = boundPreviousIn(r);
      const previous = boundPrevious;
      const { child, package: pkg, path, stage } = g.v(previous, "previous");

      return r.match(previous, { child, package: pkg, path, stage }).find({
        child,
        holds: g.Type.literal(DocGiven.fields.holds, "value"),
        identifier: g.Type.literal(DocGiven.fields.identifier, "completionStatus"),
        package: pkg,
        path,
        stage,
      });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable } = g.v(fields.ItemSessionValue, "set");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable } = g.v(fields.ItemSessionValue, "set");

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
          holds: g.Type.literal(DocGiven.fields.holds, "correct"),
          identifier: variable,
          package: pkg,
          path,
          stage,
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable } = g.v(fields.ItemSessionValue, "set");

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
          holds: g.Type.literal(DocGiven.fields.holds, "default"),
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
  const evaluationsOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
    const { operator } = g.v(fields.OperatorEvaluation, "evaluation");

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
  const humanLatestOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
    const { rubric, asserted } = g.v(fields.HumanOperatorValue, "person");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.HumanOperatorValue, { asserted, at, child, n, package: pkg, path, rubric })
      .find({ at, child, latest: r.max(asserted), n, package: pkg, path, rubric, stage });
  });
  const boundHumanLatestIn = (r: g.Rule<DeliveryLevel>) => humanLatestOf.bind(bySession(r));

  /**
   * Each person's value in force of a rubric group of the graded attempt, by the run key and the
   * group's rubric: what the grader reads in place of each of the group's draws, where the
   * attempt's run asked a person for it (HumanDemand).
   */
  const humansOf = g.query(delivery).rule((r) => {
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
    } = g.v(latest, "latest");
    const { score } = g.v(fields.HumanOperatorValue, "inForce");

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
  const humanFeedbacksOf = g.query(delivery).rule((r) => {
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
    } = g.v(latest, "latestFeedback");
    const { feedback } = g.v(fields.HumanOperatorFeedback, "feedbackInForce");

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
   * reads (its evaluation's outcome, the replied arm of EvaluationOutcome), a float, and the
   * feedback its reply gave (OperatorFeedback, which holds none for an empty one), a string. A
   * decline, or a request with no reply yet, gives none, and the gradable gate holds a pending one
   * back.
   */
  const repliesOf = g
    .query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { operator, outcome } = g.v(fields.OperatorEvaluation, "reply");
      const replied = EvaluationOutcome.arm(outcome, "replied");
      const { score } = g.v(replied, "replied");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.OperatorEvaluation, { at, child, n, operator, outcome, package: pkg, path })
        .match(replied, { score })
        .find({
          child,
          field: g.Type.literal(DocReply.fields.field, "score"),
          package: pkg,
          path,
          stage,
          start: operator,
          value: QtiValue.make("float", { value: g.Type.base(score) }),
        });
    })
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { operator, feedback } = g.v(fields.OperatorFeedback, "feedback");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.OperatorFeedback, { at, child, feedback, n, operator, package: pkg, path })
        .find({
          child,
          field: g.Type.literal(DocReply.fields.field, "feedback"),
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
  const tableBindingsOf = g.query(delivery).rule((r) => {
    const { class: operatorClass, place, role, table } = g.v(fields.RegistryBinding, "binding");
    const { token: classToken } = g.v(fields.OperatorClassToken, "bindingClass");
    const { token: roleToken } = g.v(fields.TableRoleToken, "bindingRole");
    const { name: identifier } = g.v(fields.RegistryTableName, "bindingTable");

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
  const tableEntriesOf = g.query(delivery).rule((r) => {
    const { key, place, table } = g.v(fields.RegistryEntry, "entry");
    const { name: identifier } = g.v(fields.RegistryTableName, "entryTable");
    const { text } = g.v(fields.RegistryWordText, "entryKey");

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
  const tableValuesOf = g.query(delivery).rule((r) => {
    const { key, table, value } = g.v(fields.RegistryValue, "value");
    const { name: identifier } = g.v(fields.RegistryTableName, "valueTable");
    const { text } = g.v(fields.RegistryWordText, "valueKey");

    return r
      .match(fields.RegistryValue, { key, table, value })
      .match(fields.RegistryTableName, { name: identifier, table })
      .match(fields.RegistryWordText, { key, text })
      .find({ identifier, key: text, value });
  });

  /**
   * The values the run is given that cross as `doc_singles` rows: the session's, none at its take.
   */
  const singlesOf = g
    .query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { variable, value } = g.v(fields.SnapshotSingle, "value");

      return r
        .match(attempt, { at, child, n, package: pkg, path, stage })
        .match(fields.SnapshotSingle, { at, child, n, package: pkg, path, value, variable })
        .find({
          child,
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value } = g.v(fields.ItemSessionValueSingle, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value } = g.v(fields.ItemSessionValueSingle, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "correct"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value } = g.v(fields.ItemSessionValueSingle, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "default"),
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
      const { child, package: pkg, path, stage, attempts } = g.v(ordinal, "ordinal");

      return r.match(ordinal, { attempts, child, package: pkg, path, stage }).find({
        child,
        holds: g.Type.literal(DocGiven.fields.holds, "value"),
        identifier: g.Type.literal(DocGiven.fields.identifier, "numAttempts"),
        package: pkg,
        path,
        stage,
        value: QtiValue.make("integer", {
          value: g.Type.cast(attempts, QtiValue.arms.integer.value),
        }),
      });
    })
    .rule((r) => {
      const boundPrevious = boundPreviousIn(r);
      const previous = boundPrevious;
      const { child, package: pkg, path, n, stage, previous: at } = g.v(previous, "previous");
      const { completionStatus } = g.v(fields.ProcessedAttempt, "previousStatus");
      const { token } = g.v(fields.CompletionStatusToken, "previousToken");

      return r
        .match(previous, { child, n, package: pkg, path, previous: at, stage })
        .match(fields.ProcessedAttempt, { at, child, completionStatus, n, package: pkg, path })
        .match(fields.CompletionStatusToken, { status: completionStatus, token })
        .find({
          child,
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
          identifier: g.Type.literal(DocGiven.fields.identifier, "completionStatus"),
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
  const multiplesOf = g
    .query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { variable, value, count } = g.v(fields.SnapshotMultiple, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value, count } = g.v(fields.ItemSessionValueMultiple, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value, count } = g.v(fields.ItemSessionValueMultiple, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "correct"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value, count } = g.v(fields.ItemSessionValueMultiple, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "default"),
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
  const orderedsOf = g
    .query(delivery)
    .rule((r) => {
      const boundGradable = boundGradableIn(r);
      const attempt = boundGradable;
      const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
      const { variable, value, place } = g.v(fields.SnapshotOrdered, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value, place } = g.v(fields.ItemSessionValueOrdered, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value, place } = g.v(fields.ItemSessionValueOrdered, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "correct"),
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
      const { child, package: pkg, path, stage } = g.v(attempt, "attempt");
      const { variable, value, place } = g.v(fields.ItemSessionValueOrdered, "value");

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
          holds: g.Type.literal(DocGiven.fields.holds, "default"),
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
  const recordsOf = g.query(delivery).rule((r) => {
    const boundGradable = boundGradableIn(r);
    const attempt = boundGradable;
    const { child, package: pkg, path, n, stage, at } = g.v(attempt, "attempt");
    const { variable, value, field } = g.v(fields.SnapshotRecord, "value");

    return r
      .match(attempt, { at, child, n, package: pkg, path, stage })
      .match(fields.SnapshotRecord, { at, child, field, n, package: pkg, path, value, variable })
      .find({
        child,
        field,
        holds: g.Type.literal(DocGiven.fields.holds, "value"),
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
    declared_values: declaredValuesOf,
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
    walk_literals: walkLiteralsOf,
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
  const bySession = (r: g.Rule<DeliveryLevel>) => ({
    takenSessions: r.relation("takenSessions", gradedSitting),
  });

  /**
   * The arguments of the take's run, bound to the call's taken sessions.
   */
  const args = takeArgumentsOf(delivery);
  const boundTakenIn = (r: g.Rule<DeliveryLevel>) => args.taken.bind(bySession(r));

  /**
   * The machine's run of the taken sessions' template processing: one call, every argument a query
   * over the taken sessions, so every insert below and the start's readers read one evaluation of
   * it.
   */
  const runIn = (r: g.Rule<DeliveryLevel>) =>
    g.Fn.row(templateProcessingOf, {
      area_coords: args.area_coords.bind(bySession(r)),
      area_entries: args.area_entries.bind(bySession(r)),
      area_mappings: args.area_mappings.bind(bySession(r)),
      declaration_attributes: args.declaration_attributes.bind(bySession(r)),
      declaration_texts: args.declaration_texts.bind(bySession(r)),
      declarations: args.declarations.bind(bySession(r)),
      declared_values: args.declared_values.bind(bySession(r)),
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
      walk_literals: args.walk_literals.bind(bySession(r)),
      walk_names: args.walk_names.bind(bySession(r)),
      walk_patterns: args.walk_patterns.bind(bySession(r)),
      walk_refs: args.walk_refs.bind(bySession(r)),
      walk_rounds: args.walk_rounds.bind(bySession(r)),
      walk_texts: args.walk_texts.bind(bySession(r)),
    });

  /**
   * What the run set of each variable, by item and kind, whose value rows its relations hold.
   */
  const set = g.ChangeSet.empty(delivery).insert(
    fields.ItemSessionValue,
    g
      .query(delivery)
      .rule((r) => {
        const boundTaken = boundTakenIn(r);
        const run = runIn(r);
        const out = run;
        const taken = boundTaken;
        const { child, package: pkg, path, stage } = g.v(taken, "taken");
        const { identifier, card } = g.v(out.vars, "set");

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
        const { child, package: pkg, path, stage } = g.v(taken, "taken");
        const { identifier, card } = g.v(out.vars, "set");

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
        const { child, package: pkg, path, stage } = g.v(taken, "taken");
        const { identifier, card, kind } = g.v(out.vars, "set");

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
  const templateSingles = g.ChangeSet.empty(delivery).insert(
    fields.ItemSessionValueSingle,
    g.query(delivery).rule((r) => {
      const boundTaken = boundTakenIn(r);
      const run = runIn(r);
      const out = run;
      const taken = boundTaken;
      const { child, package: pkg, path, stage } = g.v(taken, "taken");
      const { identifier } = g.v(out.vars, "set");
      const { value } = g.v(out.values, "value");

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
  const correctSingles = g.ChangeSet.empty(delivery).insert(
    fields.ItemSessionValueSingle,
    g.query(delivery).rule((r) => {
      const boundTaken = boundTakenIn(r);
      const run = runIn(r);
      const out = run;
      const taken = boundTaken;
      const { child, package: pkg, path, stage } = g.v(taken, "taken");
      const { identifier } = g.v(out.vars, "set");
      const { value } = g.v(out.values, "value");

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
  const defaultSingles = g.ChangeSet.empty(delivery).insert(
    fields.ItemSessionValueSingle,
    g.query(delivery).rule((r) => {
      const boundTaken = boundTakenIn(r);
      const run = runIn(r);
      const out = run;
      const taken = boundTaken;
      const { child, package: pkg, path, stage } = g.v(taken, "taken");
      const { identifier, kind } = g.v(out.vars, "set");
      const { value } = g.v(out.values, "value");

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
  const templateMultiples = g.ChangeSet.empty(delivery).insert(
    fields.ItemSessionValueMultiple,
    g.query(delivery).rule((r) => {
      const bag = g
        .query(delivery)
        .rule((q) => {
          const boundTaken = boundTakenIn(q);
          const run = runIn(q);
          const out = run;
          const taken = boundTaken;
          const { child, package: pkg, path, stage } = g.v(taken, "taken");
          const { identifier } = g.v(out.vars, "set");
          const { value, place } = g.v(out.values, "value");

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
      const { child, stage, package: pkg, path, identifier, place, value } = g.v(bag, "copy");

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
  const correctMultiples = g.ChangeSet.empty(delivery).insert(
    fields.ItemSessionValueMultiple,
    g.query(delivery).rule((r) => {
      const bag = g
        .query(delivery)
        .rule((q) => {
          const boundTaken = boundTakenIn(q);
          const run = runIn(q);
          const out = run;
          const taken = boundTaken;
          const { child, package: pkg, path, stage } = g.v(taken, "taken");
          const { identifier } = g.v(out.vars, "set");
          const { value, place } = g.v(out.values, "value");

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
      const { child, stage, package: pkg, path, identifier, place, value } = g.v(bag, "copy");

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
  const defaultMultiples = g.ChangeSet.empty(delivery).insert(
    fields.ItemSessionValueMultiple,
    g.query(delivery).rule((r) => {
      const bag = g
        .query(delivery)
        .rule((q) => {
          const boundTaken = boundTakenIn(q);
          const run = runIn(q);
          const out = run;
          const taken = boundTaken;
          const { child, package: pkg, path, stage } = g.v(taken, "taken");
          const { identifier, kind } = g.v(out.vars, "set");
          const { value, place } = g.v(out.values, "value");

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
      const { child, stage, package: pkg, path, identifier, place, value } = g.v(bag, "copy");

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
  const templateOrdereds = g.ChangeSet.empty(delivery).insert(
    fields.ItemSessionValueOrdered,
    g.query(delivery).rule((r) => {
      const boundTaken = boundTakenIn(r);
      const run = runIn(r);
      const out = run;
      const taken = boundTaken;
      const { child, package: pkg, path, stage } = g.v(taken, "taken");
      const { identifier } = g.v(out.vars, "set");
      const { value, place } = g.v(out.values, "value");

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
  const correctOrdereds = g.ChangeSet.empty(delivery).insert(
    fields.ItemSessionValueOrdered,
    g.query(delivery).rule((r) => {
      const boundTaken = boundTakenIn(r);
      const run = runIn(r);
      const out = run;
      const taken = boundTaken;
      const { child, package: pkg, path, stage } = g.v(taken, "taken");
      const { identifier } = g.v(out.vars, "set");
      const { value, place } = g.v(out.values, "value");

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
  const defaultOrdereds = g.ChangeSet.empty(delivery).insert(
    fields.ItemSessionValueOrdered,
    g.query(delivery).rule((r) => {
      const boundTaken = boundTakenIn(r);
      const run = runIn(r);
      const out = run;
      const taken = boundTaken;
      const { child, package: pkg, path, stage } = g.v(taken, "taken");
      const { identifier, kind } = g.v(out.vars, "set");
      const { value, place } = g.v(out.values, "value");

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
  const noEvaluations = g.query(delivery).rule((r) =>
    r.where(r.or([])).find({
      child: g.Type.literal(DocEvaluation.fields.child, "x"),
      package: g.Type.literal(DocEvaluation.fields.package, ""),
      path: g.Type.literal(DocEvaluation.fields.path, ""),
      stage: g.Type.literal(DocEvaluation.fields.stage, toSittingKey(0n)),
      start: g.Type.literal(DocEvaluation.fields.start, 0n),
    }),
  );
  const noHumanFeedbacks = g.query(delivery).rule((r) =>
    r.where(r.or([])).find({
      child: g.Type.literal(DocHumanFeedback.fields.child, "x"),
      feedback: g.Type.literal(DocHumanFeedback.fields.feedback, ""),
      package: g.Type.literal(DocHumanFeedback.fields.package, ""),
      path: g.Type.literal(DocHumanFeedback.fields.path, ""),
      rubric: g.Type.literal(DocHumanFeedback.fields.rubric, ""),
      stage: g.Type.literal(DocHumanFeedback.fields.stage, toSittingKey(0n)),
    }),
  );
  const noHumans = g.query(delivery).rule((r) =>
    r.where(r.or([])).find({
      child: g.Type.literal(DocHuman.fields.child, "x"),
      package: g.Type.literal(DocHuman.fields.package, ""),
      path: g.Type.literal(DocHuman.fields.path, ""),
      rubric: g.Type.literal(DocHuman.fields.rubric, ""),
      score: g.Type.literal(DocHuman.fields.score, 0),
      stage: g.Type.literal(DocHuman.fields.stage, toSittingKey(0n)),
    }),
  );
  const noPrograms = g.query(delivery).rule((r) =>
    r.where(r.or([])).find({
      end: g.Type.literal(ProgramNode.fields.end, 0n),
      kind: g.Type.literal(ProgramNode.fields.kind, "qti-response-processing"),
      package: g.Type.literal(ProgramNode.fields.package, ""),
      parent: g.Type.literal(ProgramNode.fields.parent, 0n),
      path: g.Type.literal(ProgramNode.fields.path, ""),
      start: g.Type.literal(ProgramNode.fields.start, 0n),
    }),
  );
  const noWalkAreas = g.query(delivery).rule((r) =>
    r.where(r.or([])).find({
      kind: g.Type.literal(DocWalkArea.fields.kind, "everywhere"),
      package: g.Type.literal(DocWalkArea.fields.package, ""),
      path: g.Type.literal(DocWalkArea.fields.path, ""),
      start: g.Type.literal(DocWalkArea.fields.start, 0n),
    }),
  );
  const noWalkCategories = g.query(delivery).rule((r) =>
    r.where(r.or([])).find({
      category: g.Type.literal(DocWalkCategory.fields.category, ""),
      filter: g.Type.literal(DocWalkCategory.fields.filter, "include"),
      package: g.Type.literal(DocWalkCategory.fields.package, ""),
      path: g.Type.literal(DocWalkCategory.fields.path, ""),
      place: g.Type.literal(DocWalkCategory.fields.place, 0n),
      start: g.Type.literal(DocWalkCategory.fields.start, 0n),
    }),
  );
  const noWalkCoords = g.query(delivery).rule((r) =>
    r.where(r.or([])).find({
      c: g.Type.literal(DocWalkCoord.fields.c, 0),
      package: g.Type.literal(DocWalkCoord.fields.package, ""),
      path: g.Type.literal(DocWalkCoord.fields.path, ""),
      place: g.Type.literal(DocWalkCoord.fields.place, 0),
      start: g.Type.literal(DocWalkCoord.fields.start, 0n),
    }),
  );
  const noWalkCustoms = g.query(delivery).rule((r) =>
    r.where(r.or([])).find({
      class: g.Type.literal(DocWalkCustom.fields.class, "rubric-score"),
      package: g.Type.literal(DocWalkCustom.fields.package, ""),
      path: g.Type.literal(DocWalkCustom.fields.path, ""),
      start: g.Type.literal(DocWalkCustom.fields.start, 0n),
    }),
  );
  const noWalkEquals = g.query(delivery).rule((r) =>
    r.where(r.or([])).find({
      lower_in: g.Type.literal(DocWalkEqual.fields.lower_in, true),
      mode: g.Type.literal(DocWalkEqual.fields.mode, "exact"),
      package: g.Type.literal(DocWalkEqual.fields.package, ""),
      path: g.Type.literal(DocWalkEqual.fields.path, ""),
      start: g.Type.literal(DocWalkEqual.fields.start, 0n),
      upper_in: g.Type.literal(DocWalkEqual.fields.upper_in, true),
    }),
  );
  const noWalkFilters = g.query(delivery).rule((r) =>
    r.where(r.or([])).find({
      filter: g.Type.literal(DocWalkFilter.fields.filter, "include"),
      package: g.Type.literal(DocWalkFilter.fields.package, ""),
      path: g.Type.literal(DocWalkFilter.fields.path, ""),
      start: g.Type.literal(DocWalkFilter.fields.start, 0n),
    }),
  );
  const noWalkFloats = g.query(delivery).rule((r) =>
    r.where(r.or([])).find({
      field: g.Type.literal(DocWalkFloat.fields.field, "frange.lo"),
      package: g.Type.literal(DocWalkFloat.fields.package, ""),
      path: g.Type.literal(DocWalkFloat.fields.path, ""),
      start: g.Type.literal(DocWalkFloat.fields.start, 0n),
      value: g.Type.literal(DocWalkFloat.fields.value, 0),
    }),
  );
  const noWalkIdents = g.query(delivery).rule((r) =>
    r.where(r.or([])).find({
      identifier: g.Type.literal(DocWalkIdent.fields.identifier, ""),
      package: g.Type.literal(DocWalkIdent.fields.package, ""),
      path: g.Type.literal(DocWalkIdent.fields.path, ""),
      start: g.Type.literal(DocWalkIdent.fields.start, 0n),
    }),
  );
  const noWalkIntegers = g.query(delivery).rule((r) =>
    r.where(r.or([])).find({
      field: g.Type.literal(DocWalkInteger.fields.field, "range.lo"),
      package: g.Type.literal(DocWalkInteger.fields.package, ""),
      path: g.Type.literal(DocWalkInteger.fields.path, ""),
      start: g.Type.literal(DocWalkInteger.fields.start, 0n),
      value: g.Type.literal(DocWalkInteger.fields.value, toQtiInteger(0n)),
    }),
  );
  const noWalkLiterals = g.query(delivery).rule((r) =>
    r.where(r.or([])).find({
      package: g.Type.literal(DocWalkLiteral.fields.package, ""),
      path: g.Type.literal(DocWalkLiteral.fields.path, ""),
      start: g.Type.literal(DocWalkLiteral.fields.start, 0n),
      value: QtiValue.make("boolean", { value: false }),
    }),
  );
  const noWalkNames = g.query(delivery).rule((r) =>
    r.where(r.or([])).find({
      field: g.Type.literal(DocWalkName.fields.field, "base"),
      package: g.Type.literal(DocWalkName.fields.package, ""),
      path: g.Type.literal(DocWalkName.fields.path, ""),
      start: g.Type.literal(DocWalkName.fields.start, 0n),
      value: g.Type.literal(DocWalkName.fields.value, ""),
    }),
  );
  const noWalkPatterns = g.query(delivery).rule((r) =>
    r.where(r.or([])).find({
      package: g.Type.literal(DocWalkPattern.fields.package, ""),
      path: g.Type.literal(DocWalkPattern.fields.path, ""),
      program: g.Type.literal(DocWalkPattern.fields.program, ""),
      start: g.Type.literal(DocWalkPattern.fields.start, 0n),
    }),
  );
  const noWalkRefs = g.query(delivery).rule((r) =>
    r.where(r.or([])).find({
      field: g.Type.literal(DocWalkRef.fields.field, "pattern"),
      package: g.Type.literal(DocWalkRef.fields.package, ""),
      path: g.Type.literal(DocWalkRef.fields.path, ""),
      ref: g.Type.literal(DocWalkRef.fields.ref, ""),
      start: g.Type.literal(DocWalkRef.fields.start, 0n),
    }),
  );
  const noWalkRounds = g.query(delivery).rule((r) =>
    r.where(r.or([])).find({
      mode: g.Type.literal(DocWalkRound.fields.mode, "significantFigures"),
      package: g.Type.literal(DocWalkRound.fields.package, ""),
      path: g.Type.literal(DocWalkRound.fields.path, ""),
      start: g.Type.literal(DocWalkRound.fields.start, 0n),
    }),
  );
  const noWalkTexts = g.query(delivery).rule((r) =>
    r.where(r.or([])).find({
      case_sensitive: g.Type.literal(DocWalkText.fields.case_sensitive, true),
      package: g.Type.literal(DocWalkText.fields.package, ""),
      path: g.Type.literal(DocWalkText.fields.path, ""),
      start: g.Type.literal(DocWalkText.fields.start, 0n),
      substring: g.Type.literal(DocWalkText.fields.substring, false),
    }),
  );

  /**
   * Each value the template run set, a header held as the rule that set it says: the machine reads
   * its kind and cardinality from the run's declarations (`values_of`).
   */
  const startVarsOf = g
    .query(delivery)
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
      } = g.v(run.vars, "startSet");

      return r
        .match(run.vars, { card, child, holds, identifier, kind, package: pkg, path, stage })
        .where(r.ne(card, "record"), r.eq(holds, "value"), r.eq(kind, "template"))
        .find({
          child,
          holds,
          identifier: g.Type.cast(identifier, DocGiven.fields.identifier),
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
      } = g.v(run.vars, "startSet");

      return r
        .match(run.vars, { card, child, holds, identifier, kind, package: pkg, path, stage })
        .where(r.ne(card, "record"), r.eq(holds, "correct"), r.eq(kind, "response"))
        .find({
          child,
          holds,
          identifier: g.Type.cast(identifier, DocGiven.fields.identifier),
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
      } = g.v(run.vars, "startSet");

      return r
        .match(run.vars, { card, child, holds, identifier, kind, package: pkg, path, stage })
        .where(r.ne(card, "record"), r.eq(holds, "default"), r.in(kind, ["response", "outcome"]))
        .find({
          child,
          holds,
          identifier: g.Type.cast(identifier, DocGiven.fields.identifier),
          package: pkg,
          path,
          stage,
        });
    });

  /**
   * The template run's single values, of what it set.
   */
  const startSinglesOf = g
    .query(delivery)
    .rule((r) => {
      const run = runIn(r);
      const {
        child,
        holds,
        identifier,
        kind,
        package: pkg,
        path,
        stage,
      } = g.v(run.vars, "startSet");
      const { value } = g.v(run.values, "startSetValue");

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
      const {
        child,
        holds,
        identifier,
        kind,
        package: pkg,
        path,
        stage,
      } = g.v(run.vars, "startSet");
      const { value } = g.v(run.values, "startSetValue");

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
      const {
        child,
        holds,
        identifier,
        kind,
        package: pkg,
        path,
        stage,
      } = g.v(run.vars, "startSet");
      const { value } = g.v(run.values, "startSetValue");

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
  const startOrderedsOf = g
    .query(delivery)
    .rule((r) => {
      const run = runIn(r);
      const {
        child,
        holds,
        identifier,
        kind,
        package: pkg,
        path,
        stage,
      } = g.v(run.vars, "startSet");
      const { place, value } = g.v(run.values, "startSetValue");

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
      const {
        child,
        holds,
        identifier,
        kind,
        package: pkg,
        path,
        stage,
      } = g.v(run.vars, "startSet");
      const { place, value } = g.v(run.values, "startSetValue");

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
      const {
        child,
        holds,
        identifier,
        kind,
        package: pkg,
        path,
        stage,
      } = g.v(run.vars, "startSet");
      const { place, value } = g.v(run.values, "startSetValue");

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
  const startMultiplesOf = g
    .query(delivery)
    .rule((r) => {
      const copies = g
        .query(delivery)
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
          } = g.v(run.vars, "startSet");
          const { place, value } = g.v(run.values, "startSetValue");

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
      } = g.v(copies, "startCopy");

      return r
        .match(copies, { child, holds, identifier, package: pkg, path, place, stage, value })
        .find({ child, count: r.count(), holds, identifier, package: pkg, path, stage, value });
    })
    .rule((r) => {
      const copies = g
        .query(delivery)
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
          } = g.v(run.vars, "startSet");
          const { place, value } = g.v(run.values, "startSetValue");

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
      } = g.v(copies, "startCopy");

      return r
        .match(copies, { child, holds, identifier, package: pkg, path, place, stage, value })
        .find({ child, count: r.count(), holds, identifier, package: pkg, path, stage, value });
    })
    .rule((r) => {
      const copies = g
        .query(delivery)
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
          } = g.v(run.vars, "startSet");
          const { place, value } = g.v(run.values, "startSetValue");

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
      } = g.v(copies, "startCopy");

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
  const startRunIn = (r: g.Rule<DeliveryLevel>) =>
    g.Fn.row(responseProcessingOf, {
      area_coords: args.area_coords.bind(bySession(r)),
      area_entries: args.area_entries.bind(bySession(r)),
      area_mappings: args.area_mappings.bind(bySession(r)),
      declaration_attributes: args.declaration_attributes.bind(bySession(r)),
      declaration_texts: args.declaration_texts.bind(bySession(r)),
      declarations: args.declarations.bind(bySession(r)),
      declared_values: args.declared_values.bind(bySession(r)),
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
      walk_literals: noWalkLiterals,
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
  const startHeaders = g.ChangeSet.empty(delivery).insert(
    fields.StartVariable,
    g.query(delivery).rule((r) => {
      const boundTaken = boundTakenIn(r);
      const startRun = startRunIn(r);
      const out = startRun;
      const taken = boundTaken;
      const { child, package: pkg, path, stage } = g.v(taken, "taken");
      const { identifier, kind } = g.v(out.vars, "start");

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
  const startSingles = g.ChangeSet.empty(delivery).insert(
    fields.StartSingle,
    g.query(delivery).rule((r) => {
      const boundTaken = boundTakenIn(r);
      const startRun = startRunIn(r);
      const out = startRun;
      const taken = boundTaken;
      const { child, package: pkg, path, stage } = g.v(taken, "taken");
      const { identifier, kind } = g.v(out.vars, "start");
      const { value } = g.v(out.values, "value");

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
  const startMultiples = g.ChangeSet.empty(delivery).insert(
    fields.StartMultiple,
    g.query(delivery).rule((r) => {
      const bag = g
        .query(delivery)
        .rule((q) => {
          const boundTaken = boundTakenIn(q);
          const startRun = startRunIn(q);
          const out = startRun;
          const taken = boundTaken;
          const { child, package: pkg, path, stage } = g.v(taken, "taken");
          const { identifier, kind } = g.v(out.vars, "start");
          const { value, place } = g.v(out.values, "value");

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
      const { child, stage, package: pkg, path, identifier, place, value } = g.v(bag, "copy");

      return r
        .match(bag, { child, identifier, package: pkg, path, place, stage, value })
        .find({ child, count: r.count(), package: pkg, path, stage, value, variable: identifier });
    }),
  );

  /**
   * The start's ordered values.
   */
  const startOrdereds = g.ChangeSet.empty(delivery).insert(
    fields.StartOrdered,
    g.query(delivery).rule((r) => {
      const boundTaken = boundTakenIn(r);
      const startRun = startRunIn(r);
      const out = startRun;
      const taken = boundTaken;
      const { child, package: pkg, path, stage } = g.v(taken, "taken");
      const { identifier, kind } = g.v(out.vars, "start");
      const { value, place } = g.v(out.values, "value");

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
  const startRecords = g.ChangeSet.empty(delivery).insert(
    fields.StartRecord,
    g.query(delivery).rule((r) => {
      const boundTaken = boundTakenIn(r);
      const startRun = startRunIn(r);
      const out = startRun;
      const taken = boundTaken;
      const { child, package: pkg, path, stage } = g.v(taken, "taken");
      const { identifier, kind } = g.v(out.vars, "start");
      const { value, field } = g.v(out.fields, "value");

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

  return g.ChangeSet.union(
    g.ChangeSet.union(
      g.ChangeSet.union(set, g.ChangeSet.union(templateSingles, correctSingles)),
      g.ChangeSet.union(
        g.ChangeSet.union(defaultSingles, templateMultiples),
        g.ChangeSet.union(correctMultiples, defaultMultiples),
      ),
    ),
    g.ChangeSet.union(
      g.ChangeSet.union(
        g.ChangeSet.union(templateOrdereds, correctOrdereds),
        g.ChangeSet.union(defaultOrdereds, startHeaders),
      ),
      g.ChangeSet.union(
        g.ChangeSet.union(startSingles, startMultiples),
        g.ChangeSet.union(startOrdereds, startRecords),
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
