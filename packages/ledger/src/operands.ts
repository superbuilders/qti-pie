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

import { QtiValue } from "#ledger/scalars.ts";

export * from "./operands.schema.ts"

/**
 * Each recorded application's request operands at an attempt, as a plain query: a relation of this
 * level reads it, never the derived relation beside it.
 *
 * @param ledger - The ledger level.
 * @returns The query.
 */
export const applicationOperandsOf = (ledger: SessionsLevel<string>) => {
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
    .query(__v1_query_name__awaits_query_name(), ledger.layer)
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


