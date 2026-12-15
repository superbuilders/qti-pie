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
 *
 * NULL is no row, as everywhere in the ledger (grizzle holds no NULL), so the given sentence stands
 * beside ApplicationOperands rather than in it. The grader is asked once an application and
 * attempt: one reply grades it.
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
import * as g from "@bjornpagen/grizzle/schema";
import type { SessionsLevel } from "#ledger/item-sessions.schema.ts";
import { named } from "#ledger/laws.schema.ts";
import type { Declaration } from "@qti-pie/qti/level.schema.ts";
import { ReplyKind } from "#ledger/evaluations.schema.ts";
import { QtiValue } from "#ledger/scalars.schema.ts";
import type { AnyLearnerBinding } from "#ledger/ledger.schema.ts";

/**
 * Each recorded application's request operands at an attempt, as a plain query: a relation of this
 * level reads it, never the derived relation beside it.
 *
 * @param queryName - The query's name.
 * @param ledger - The ledger level.
 * @returns The query.
 */
export const applicationOperandsOf = (
  queryName: string,
  ledger: SessionsLevel<string, AnyLearnerBinding>,
) => {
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
    .query(queryName, ledger.layer)
    .rule((r) => {
      const {
        child,
        package: pkg,
        path,
        stage,
        at,
        operator,
      } = r.vars({ requested: ApplicationDemand }).requested;
      const { class: operatorClass } = r.vars({
        requestedApplication: RecordedApplication,
      }).requestedApplication;
      const { identifier } = r.vars({ requestedResponse: ApplicationResponse }).requestedResponse;
      const { value: cell } = r.vars({ requestedSingle: SnapshotSingle }).requestedSingle;
      /**
       * The sum's own arm read: only rows in the `string` arm match, with its fields.
       */
      const text = QtiValue.arm(cell, "string");
      const { value: response } = r.vars({ requestedText: text }).requestedText;
      const { family, version } = r.vars({ requestedRubric: ApplicationRubric }).requestedRubric;
      const { model } = r.vars({ requestedVersion: RubricVersion }).requestedVersion;
      const { version: grader } = r.vars({ requestedGrader: InForceGrader }).requestedGrader;

      return r
        .atom(ApplicationDemand, { at, child, operator, package: pkg, path, stage })
        .atom(RecordedApplication, { class: operatorClass, package: pkg, path, start: operator })
        .atom(ApplicationResponse, { identifier, package: pkg, path, start: operator })
        .atom(SnapshotSingle, {
          at,
          child,
          package: pkg,
          path,
          stage,
          value: cell,
          variable: identifier,
        })
        .atom(text, { value: response })
        .atom(ApplicationRubric, {
          at,
          child,
          family,
          operator,
          package: pkg,
          path,
          stage,
          version,
        })
        .atom(RubricVersion, { family, model, version })
        .atom(InForceGrader, { class: operatorClass, version: grader })
        .project({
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
      } = r.vars({ savedRequested: ApplicationDemand }).savedRequested;
      const { saved } = r.vars({ requestedSave: SubmittedSave }).requestedSave;
      const { class: operatorClass } = r.vars({
        savedApplication: RecordedApplication,
      }).savedApplication;
      const { identifier } = r.vars({ savedResponse: ApplicationResponse }).savedResponse;
      const { value: cell } = r.vars({ savedSingle: SnapshotSingle }).savedSingle;
      /**
       * The sum's own arm read: only rows in the `string` arm match, with its fields.
       */
      const text = QtiValue.arm(cell, "string");
      const { value: response } = r.vars({ savedText: text }).savedText;
      const { family, version } = r.vars({ savedRubric: ApplicationRubric }).savedRubric;
      const { model } = r.vars({ savedVersion: RubricVersion }).savedVersion;
      const { version: grader } = r.vars({ savedGrader: InForceGrader }).savedGrader;

      return r
        .atom(ApplicationDemand, { at, child, operator, package: pkg, path, stage })
        .atom(SubmittedSave, { at, child, package: pkg, path, saved, stage })
        .atom(RecordedApplication, { class: operatorClass, package: pkg, path, start: operator })
        .atom(ApplicationResponse, { identifier, package: pkg, path, start: operator })
        .atom(SnapshotSingle, {
          at: saved,
          child,
          package: pkg,
          path,
          stage,
          value: cell,
          variable: identifier,
        })
        .atom(text, { value: response })
        .atom(ApplicationRubric, {
          at,
          child,
          family,
          operator,
          package: pkg,
          path,
          stage,
          version,
        })
        .atom(RubricVersion, { family, model, version })
        .atom(InForceGrader, { class: operatorClass, version: grader })
        .project({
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
 * @returns The derived relations, the laws, and every query built here (`declarations`).
 */
export const applicationOperandRelationsOf = (ledger: SessionsLevel<string, AnyLearnerBinding>) => {
  const {
    ApplicationLiteral,
    ApplicationRubric,
    OperatorEvaluation,
    OperatorLevel,
    OperatorOperand,
    RecordedApplication,
    RubricCriterion,
  } = ledger.relations;

  const applicationOperands = applicationOperandsOf("applicationOperands", ledger);
  const ApplicationOperands = g.derivedRelation("ApplicationOperands", (r) => {
    const source = applicationOperands.bind({});
    const { row } = r.vars({ row: source });

    return r
      .atom(source, {
        at: row.at,
        child: row.child,
        family: row.family,
        grader: row.grader,
        identifier: row.identifier,
        model: row.model,
        operator: row.operator,
        package: row.package,
        path: row.path,
        response: row.response,
        stage: row.stage,
        version: row.version,
      })
      .project({
        at: row.at,
        child: row.child,
        family: row.family,
        grader: row.grader,
        identifier: row.identifier,
        model: row.model,
        operator: row.operator,
        package: row.package,
        path: row.path,
        response: row.response,
        stage: row.stage,
        version: row.version,
      });
  });

  const ApplicationGiven = g.derivedRelation("ApplicationGiven", (r) => {
    const {
      package: pkg,
      path,
      start: operator,
      class: operatorClass,
    } = r.vars({ givenApplication: RecordedApplication }).givenApplication;
    const { rank } = r.vars({ givenSlot: OperatorOperand }).givenSlot;
    const { text } = r.vars({ givenLiteral: ApplicationLiteral }).givenLiteral;

    return r
      .atom(RecordedApplication, { class: operatorClass, package: pkg, path, start: operator })
      .atom(OperatorOperand, { class: operatorClass, operand: "given", rank })
      .atom(ApplicationLiteral, { operator, package: pkg, path, rank, text })
      .project({ given: text, operator, package: pkg, path });
  });

  /**
   * Each level a levels reply judged, beside its application's rubric version and that version's
   * criterion of its name, where it has one, with the criterion's top.
   */
  const LevelBound = g.derivedRelation("LevelBound", (r) => {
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
    } = r.vars({ level: OperatorLevel }).level;
    const { family, version } = r.vars({ levelRubric: ApplicationRubric }).levelRubric;
    const { top } = r.vars({ levelCriterion: RubricCriterion }).levelCriterion;

    return r
      .atom(OperatorLevel, {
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
      .atom(ApplicationRubric, {
        at,
        child,
        family,
        operator,
        package: pkg,
        path,
        stage,
        version,
      })
      .atom(RubricCriterion, { criterion, family, top, version })
      .project({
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
  });

  /**
   * Each criterion a levels reply must judge: each criterion of its application's rubric version,
   * by the evaluation.
   */
  const LevelDue = g.derivedRelation("LevelDue", (r) => {
    const {
      child,
      package: pkg,
      path,
      stage,
      at,
      operator,
      evaluated,
    } = r.vars({ levels: OperatorEvaluation }).levels;
    const { family, version } = r.vars({ dueRubric: ApplicationRubric }).dueRubric;
    const { criterion } = r.vars({ dueCriterion: RubricCriterion }).dueCriterion;

    return r
      .atom(OperatorEvaluation, {
        at,
        child,
        evaluated,
        kind: ReplyKind.value.levels,
        operator,
        package: pkg,
        path,
        stage,
      })
      .atom(ApplicationRubric, {
        at,
        child,
        family,
        operator,
        package: pkg,
        path,
        stage,
        version,
      })
      .atom(RubricCriterion, { criterion, family, version })
      .project({ at, child, criterion, evaluated, operator, package: pkg, path, stage });
  });

  /**
   * Every query built here, for the level to carry up to the module that exports it (descOf reaches
   * none other).
   */
  const declarations: ReadonlyArray<Declaration> = [applicationOperands];

  return {
    declarations,
    laws: [
      named(
        "Level within its top",
        g.tupleConstraint("Level_within_its_top", g.hidden, LevelBound, (b) =>
          g.le(b.level, b.top),
        ),
      ),
      named(
        "Level of a criterion",
        g.inclusion(
          "OperatorLevel_evaluated_in_LevelBound_evaluated",
          g.hidden,
          g.on(OperatorLevel, (x) => [
            x.child,
            x.stage,
            x.package,
            x.path,
            x.at,
            x.operator,
            x.evaluated,
            x.criterion,
          ]),
          g.on(LevelBound, (x) => [
            x.child,
            x.stage,
            x.package,
            x.path,
            x.at,
            x.operator,
            x.evaluated,
            x.criterion,
          ]),
        ),
      ),
      named(
        "Every criterion judged",
        g.inclusion(
          "LevelDue_evaluated_in_OperatorLevel_evaluated",
          g.hidden,
          g.on(LevelDue, (x) => [
            x.child,
            x.stage,
            x.package,
            x.path,
            x.at,
            x.operator,
            x.evaluated,
            x.criterion,
          ]),
          g.on(OperatorLevel, (x) => [
            x.child,
            x.stage,
            x.package,
            x.path,
            x.at,
            x.operator,
            x.evaluated,
            x.criterion,
          ]),
        ),
      ),
    ],
    relations: [ApplicationOperands, ApplicationGiven, LevelBound, LevelDue],
  } as const;
};
