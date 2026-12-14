import * as g from "@bjornpagen/grizzle/schema"
import type { SessionsLevel } from "#ledger/item-sessions.schema.ts";
import { named } from "#ledger/laws.schema.ts"
import type { applicationOperandsOf } from "./operands.ts"

/**
 * The Delivery level's relations and laws of a recorded application's operands over the ledger
 * `ledger`.
 *
 * @param ledger - The ledger level.
 * @returns The derived relations and the laws.
 */
export const applicationOperandRelationsOf = (ledger: SessionsLevel<string>) => {
  const {
    ApplicationLiteral,
    ApplicationRubric,
    OperatorEvaluation,
    OperatorLevel,
    OperatorOperand,
    RecordedApplication,
    RubricCriterion,
  } = ledger.relations;

  const ApplicationOperands = __v1_g_derived__awaits_derivedRelation_by_name(/* v1: g.derived("ApplicationOperands", applicationOperandsOf(ledger)) */);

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
          kind: "levels",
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
        g.tupleConstraint("Level_within_its_top", g.hidden, LevelBound, (b) => g.le(b.level, b.top)),
      ),
      named(
        "Level of a criterion",
        g.inclusion("OperatorLevel__evaluated_in_LevelBound__evaluated", g.hidden, __v1_on_term__awaits_side_term(/* v1: g.on(OperatorLevel, ...evaluated) */), __v1_on_term__awaits_side_term(/* v1: g.on(LevelBound, ...evaluated) */)),
      ),
      named(
        "Every criterion judged",
        g.inclusion("LevelDue__evaluated_in_OperatorLevel__evaluated", g.hidden, __v1_on_term__awaits_side_term(/* v1: g.on(LevelDue, ...evaluated) */), __v1_on_term__awaits_side_term(/* v1: g.on(OperatorLevel, ...evaluated) */)),
      ),
    ],
    relations: [ApplicationOperands, ApplicationGiven, LevelBound, LevelDue],
  } as const;
};
