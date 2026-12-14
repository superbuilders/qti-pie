import * as g from "@bjornpagen/grizzle/schema"
import type { SessionsLevel } from "#ledger/item-sessions.schema.ts";
import { named } from "#ledger/laws.schema.ts"
import type { Declaration } from "@qti-pie/qti/level.schema.ts"
import { ReplyKind } from "#ledger/evaluations.schema.ts"
import { QtiValue } from "#ledger/scalars.schema.ts"
import type { AnyLearnerBinding } from "#ledger/ledger.schema.ts";

/**
 * Each recorded application's request operands at an attempt, as a plain query: a relation of this
 * level reads it, never the derived relation beside it.
 *
 * @param queryName - The query's name.
 * @param ledger - The ledger level.
 * @returns The query.
 */
export const applicationOperandsOf = (queryName: string, ledger: SessionsLevel<string, AnyLearnerBinding>) => {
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
      const { class: operatorClass } = r.vars({ requestedApplication: RecordedApplication }).requestedApplication;
      const { identifier } = r.vars({ requestedResponse: ApplicationResponse }).requestedResponse;
      const { value: cell } = r.vars({ requestedSingle: SnapshotSingle }).requestedSingle;
      // PENDING(N-SURFACE: sum.arm, by 15 Dec 13:00Z): the sum's own arm read, v1's spelling kept as written: only
      // rows in the `string` arm match, with its fields.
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
      const { class: operatorClass } = r.vars({ savedApplication: RecordedApplication }).savedApplication;
      const { identifier } = r.vars({ savedResponse: ApplicationResponse }).savedResponse;
      const { value: cell } = r.vars({ savedSingle: SnapshotSingle }).savedSingle;
      // PENDING(N-SURFACE: sum.arm, by 15 Dec 13:00Z): the sum's own arm read, v1's spelling kept as written: only
      // rows in the `string` arm match, with its fields.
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

    return r.atom(source, { at: row.at, child: row.child, family: row.family, grader: row.grader, identifier: row.identifier, model: row.model, operator: row.operator, package: row.package, path: row.path, response: row.response, stage: row.stage, version: row.version }).project({ at: row.at, child: row.child, family: row.family, grader: row.grader, identifier: row.identifier, model: row.model, operator: row.operator, package: row.package, path: row.path, response: row.response, stage: row.stage, version: row.version });
  });

  const ApplicationGiven = g.derivedRelation(
    "ApplicationGiven",
    (r) => {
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
    },
  );

  /**
   * Each level a levels reply judged, beside its application's rubric version and that version's
   * criterion of its name, where it has one, with the criterion's top.
   */
  const LevelBound = g.derivedRelation(
    "LevelBound",
    (r) => {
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
    },
  );

  /**
   * Each criterion a levels reply must judge: each criterion of its application's rubric version,
   * by the evaluation.
   */
  const LevelDue = g.derivedRelation(
    "LevelDue",
    (r) => {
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
    },
  );

  /** Every query built here, for the level to carry up to the module that exports it (descOf reaches none other). */
  const declarations: ReadonlyArray<Declaration> = [applicationOperands];

  return {
    declarations,
    laws: [
      named(
        "Level within its top",
        g.tupleConstraint("Level_within_its_top", g.hidden, LevelBound, (b) => g.le(b.level, b.top)),
      ),
      named(
        "Level of a criterion",
        g.inclusion("OperatorLevel__evaluated_in_LevelBound__evaluated", g.hidden, g.on(OperatorLevel, (x) => [x.child, x.stage, x.package, x.path, x.at, x.operator, x.evaluated, x.criterion]), g.on(LevelBound, (x) => [x.child, x.stage, x.package, x.path, x.at, x.operator, x.evaluated, x.criterion])),
      ),
      named(
        "Every criterion judged",
        g.inclusion("LevelDue__evaluated_in_OperatorLevel__evaluated", g.hidden, g.on(LevelDue, (x) => [x.child, x.stage, x.package, x.path, x.at, x.operator, x.evaluated, x.criterion]), g.on(OperatorLevel, (x) => [x.child, x.stage, x.package, x.path, x.at, x.operator, x.evaluated, x.criterion])),
      ),
    ],
    relations: [ApplicationOperands, ApplicationGiven, LevelBound, LevelDue],
  } as const;
};
