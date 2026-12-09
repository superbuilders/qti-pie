/**
 * What a recorded application's request is made of, per attempt, derived and never stored, at the
 * Delivery level over the ledger: the operands a registered evaluator sends (`rubric-score`'s,
 * `#registry/operators.ts`), and the laws that hold its reply to the application's rubric version.
 *
 * - **ApplicationOperands** `(child, stage, package, path, at, operator, identifier) → response,
 *   family, version, model, grader`: each recorded application whose request is made, the attempt's
 *   demand of it (`ApplicationDemand`, what the grader's run reached with a response its operator
 *   could not settle alone), with the response its essay operand names (`identifier`,
 *   `ApplicationResponse`'s) and that response's text, read at the attempt's own instant, or, for
 *   an attempt a part's end submitted from a save (`SubmittedSave`, which copies none of the save's
 *   values), at the save's, the rubric version it grades against (`ApplicationRubric`, the grade's)
 *   with that version's model (`RubricVersion`), the model the request is made of, and the grader
 *   version in force for its class (`InForceGrader`). The criteria the request asks a level of are
 *   its version's (`RubricCriterion`). The response's identifier is a column, never projected away,
 *   so the relation keeps its root key: an application of a class with several essay operands has a
 *   row of each, and two responses of one text are two rows, never one.
 * - **ApplicationGiven** `(package, path, operator) → given`: its `given` operand, the sentence the
 *   question gives, which the grader reads to judge a wrong sentence edited; a `qti-null` has no
 *   row.
 * - **ApplicationDraw** `(package, path, operator) → draw`: its `draw` operand, a literal of the
 *   content, its `qti-base-value`'s text as written, which pantry's value domain holds to the
 *   integer lexical space; a `qti-null` draw has no row, NULL.
 *
 * NULL is no row, as everywhere in the ledger (grizzle holds no NULL), so the given sentence and
 * the draw stand beside ApplicationOperands rather than in it.
 *
 * Laws: a levels reply (an `OperatorEvaluation` of the levels kind) judges each criterion of its
 * application's rubric version once (**Every criterion judged**, with the ledger's key of
 * `OperatorLevel`), no other (**Level of a criterion**: every level is one `LevelBound` finds a
 * criterion of), each within its top (**Level within its
 * top**: "anything out of range is refused at the door", the rubric design of 2026-12-09), refused
 * at the write. They read stored facts of the attempt and the published version, never the item's
 * content, so no publish judges them. A Ledger law cannot state them: each reads a join of its
 * relations, and a level states a law over a join as a rule over a query of the level above.
 */
import * as g from "@bjornpagen/grizzle";
import type { LedgerLevel } from "#ledger/delivery.ts";
import { named } from "#ledger/laws.ts";
import { QtiValue } from "#ledger/scalars.ts";

/**
 * Each recorded application's request operands at an attempt, as a plain query: a relation of this
 * level reads it, never the derived relation beside it.
 *
 * @param ledger - The ledger level.
 * @returns The query.
 */
export const applicationOperandsOf = (ledger: LedgerLevel) => {
  const {
    ApplicationDemand,
    ApplicationResponse,
    ApplicationRubric,
    InForceGrader,
    RecordedApplication,
    RubricVersion,
    SnapshotSingle,
    SubmittedSave,
  } = ledger.relations;

  return g
    .query(ledger)
    .rule((r) => {
      const {
        child,
        package: pkg,
        path,
        stage,
        at,
        operator,
      } = g.v(ApplicationDemand, "requested");
      const { class: operatorClass } = g.v(RecordedApplication, "requestedApplication");
      const { identifier } = g.v(ApplicationResponse, "requestedResponse");
      const { value: cell } = g.v(SnapshotSingle, "requestedSingle");
      const text = QtiValue.arm(cell, "string");
      const { value: response } = g.v(text, "requestedText");
      const { family, version } = g.v(ApplicationRubric, "requestedRubric");
      const { model } = g.v(RubricVersion, "requestedVersion");
      const { version: grader } = g.v(InForceGrader, "requestedGrader");

      return r
        .match(ApplicationDemand, { at, child, operator, package: pkg, path, stage })
        .match(RecordedApplication, { class: operatorClass, package: pkg, path, start: operator })
        .match(ApplicationResponse, { identifier, package: pkg, path, start: operator })
        .match(SnapshotSingle, {
          at,
          child,
          package: pkg,
          path,
          stage,
          value: cell,
          variable: identifier,
        })
        .match(text, { value: response })
        .match(ApplicationRubric, {
          at,
          child,
          family,
          operator,
          package: pkg,
          path,
          stage,
          version,
        })
        .match(RubricVersion, { family, model, version })
        .match(InForceGrader, { class: operatorClass, version: grader })
        .find({
          at,
          child,
          family,
          grader,
          identifier,
          model,
          operator,
          package: pkg,
          path,
          response,
          stage,
          version,
        });
    })
    .rule((r) => {
      const {
        child,
        package: pkg,
        path,
        stage,
        at,
        operator,
      } = g.v(ApplicationDemand, "savedRequested");
      const { saved } = g.v(SubmittedSave, "requestedSave");
      const { class: operatorClass } = g.v(RecordedApplication, "savedApplication");
      const { identifier } = g.v(ApplicationResponse, "savedResponse");
      const { value: cell } = g.v(SnapshotSingle, "savedSingle");
      const text = QtiValue.arm(cell, "string");
      const { value: response } = g.v(text, "savedText");
      const { family, version } = g.v(ApplicationRubric, "savedRubric");
      const { model } = g.v(RubricVersion, "savedVersion");
      const { version: grader } = g.v(InForceGrader, "savedGrader");

      return r
        .match(ApplicationDemand, { at, child, operator, package: pkg, path, stage })
        .match(SubmittedSave, { at, child, package: pkg, path, saved, stage })
        .match(RecordedApplication, { class: operatorClass, package: pkg, path, start: operator })
        .match(ApplicationResponse, { identifier, package: pkg, path, start: operator })
        .match(SnapshotSingle, {
          at: saved,
          child,
          package: pkg,
          path,
          stage,
          value: cell,
          variable: identifier,
        })
        .match(text, { value: response })
        .match(ApplicationRubric, {
          at,
          child,
          family,
          operator,
          package: pkg,
          path,
          stage,
          version,
        })
        .match(RubricVersion, { family, model, version })
        .match(InForceGrader, { class: operatorClass, version: grader })
        .find({
          at,
          child,
          family,
          grader,
          identifier,
          model,
          operator,
          package: pkg,
          path,
          response,
          stage,
          version,
        });
    });
};

/**
 * The Delivery level's relations and laws of a recorded application's operands over the ledger
 * `ledger`.
 *
 * @param ledger - The ledger level.
 * @returns The derived relations and the laws.
 */
export const applicationOperandRelationsOf = (ledger: LedgerLevel) => {
  const {
    ApplicationLiteral,
    ApplicationRubric,
    OperatorEvaluation,
    OperatorLevel,
    OperatorOperand,
    RecordedApplication,
    RubricCriterion,
  } = ledger.relations;

  const ApplicationOperands = g.derived("ApplicationOperands", applicationOperandsOf(ledger));

  const ApplicationDraw = g.derived(
    "ApplicationDraw",
    g.query(ledger).rule((r) => {
      const {
        package: pkg,
        path,
        start: operator,
        class: operatorClass,
      } = g.v(RecordedApplication, "drawn");
      const { rank } = g.v(OperatorOperand, "drawSlot");
      const { text } = g.v(ApplicationLiteral, "drawLiteral");

      return r
        .match(RecordedApplication, { class: operatorClass, package: pkg, path, start: operator })
        .match(OperatorOperand, { class: operatorClass, operand: "draw", rank })
        .match(ApplicationLiteral, { operator, package: pkg, path, rank, text })
        .find({ draw: text, operator, package: pkg, path });
    }),
  );

  const ApplicationGiven = g.derived(
    "ApplicationGiven",
    g.query(ledger).rule((r) => {
      const {
        package: pkg,
        path,
        start: operator,
        class: operatorClass,
      } = g.v(RecordedApplication, "givenApplication");
      const { rank } = g.v(OperatorOperand, "givenSlot");
      const { text } = g.v(ApplicationLiteral, "givenLiteral");

      return r
        .match(RecordedApplication, { class: operatorClass, package: pkg, path, start: operator })
        .match(OperatorOperand, { class: operatorClass, operand: "given", rank })
        .match(ApplicationLiteral, { operator, package: pkg, path, rank, text })
        .find({ given: text, operator, package: pkg, path });
    }),
  );

  /**
   * Each level a levels reply judged, beside its application's rubric version and that version's
   * criterion of its name, where it has one, with the criterion's top.
   */
  const LevelBound = g.derived(
    "LevelBound",
    g.query(ledger).rule((r) => {
      const {
        child,
        package: pkg,
        path,
        stage,
        at,
        operator,
        evaluated,
        criterion,
        level,
      } = g.v(OperatorLevel, "level");
      const { family, version } = g.v(ApplicationRubric, "levelRubric");
      const { top } = g.v(RubricCriterion, "levelCriterion");

      return r
        .match(OperatorLevel, {
          at,
          child,
          criterion,
          evaluated,
          level,
          operator,
          package: pkg,
          path,
          stage,
        })
        .match(ApplicationRubric, {
          at,
          child,
          family,
          operator,
          package: pkg,
          path,
          stage,
          version,
        })
        .match(RubricCriterion, { criterion, family, top, version })
        .find({
          at,
          child,
          criterion,
          evaluated,
          level,
          operator,
          package: pkg,
          path,
          stage,
          top,
        });
    }),
  );

  /**
   * Each criterion a levels reply must judge: each criterion of its application's rubric version,
   * by the evaluation.
   */
  const LevelDue = g.derived(
    "LevelDue",
    g.query(ledger).rule((r) => {
      const {
        child,
        package: pkg,
        path,
        stage,
        at,
        operator,
        evaluated,
      } = g.v(OperatorEvaluation, "levels");
      const { family, version } = g.v(ApplicationRubric, "dueRubric");
      const { criterion } = g.v(RubricCriterion, "dueCriterion");

      return r
        .match(OperatorEvaluation, {
          at,
          child,
          evaluated,
          kind: "levels",
          operator,
          package: pkg,
          path,
          stage,
        })
        .match(ApplicationRubric, {
          at,
          child,
          family,
          operator,
          package: pkg,
          path,
          stage,
          version,
        })
        .match(RubricCriterion, { criterion, family, version })
        .find({ at, child, criterion, evaluated, operator, package: pkg, path, stage });
    }),
  );

  const evaluated = [
    "child",
    "stage",
    "package",
    "path",
    "at",
    "operator",
    "evaluated",
    "criterion",
  ] as const;

  return {
    laws: [
      named(
        "Level within its top",
        g.check("Level_within_its_top", LevelBound, (b) => b.le(b.level, b.top)),
      ),
      named(
        "Level of a criterion",
        g.contained(g.on(OperatorLevel, ...evaluated), g.on(LevelBound, ...evaluated)),
      ),
      named(
        "Every criterion judged",
        g.contained(g.on(LevelDue, ...evaluated), g.on(OperatorLevel, ...evaluated)),
      ),
    ],
    relations: [ApplicationOperands, ApplicationGiven, ApplicationDraw, LevelBound, LevelDue],
  } as const;
};
