/**
 * The sitting writes an application serves, composed as metis composes them, carry one sign of
 * presence and one `standing` read-back each. Over the real level chain (qtiStoredOf → qtiOf →
 * rubricsOf → registryOf → ledgerOf → deliveryOf, under a probe root and learner, below a probe
 * application level holding its own fact of a submission), each write is served as an update
 * program and described by grizzle's descOf:
 *
 * - `start`: the entry (`enterTest`, a start ∪ a resumption) bound to the student's open sitting.
 * - `show`: the graded show (`showGradedOf`, a resumption at the named member ∪ the move to it).
 * - `submit`: the graded end (`endPartGradedOf`) beside the application's own submission fact, each
 *   bound to the student's open sitting, as metis's `submit` composes them.
 *
 * Each described program reads back `standing` once, names no read-back twice, and puts its sign of
 * presence (`Presence`, `PresenceLatest`, `PresenceSessionLast`, `PartClock`, `PartStretch`) in at
 * most one stratum, one branch each; an entry's and a show's arms fold into one change per
 * relation, of two branches. grizzle refuses a read-back named twice (GZ0001, "a set holds two
 * equal elements"), which is what composing a start beside a resumption, each with its own sign and
 * read-back, described as. The oracle is grizzle's own description and compiler
 * (`#ledger/test/compile.ts`), no database.
 *
 * PENDING(grizzle engine ICE, LEDGER-NEXT to route to grizzle): at grizzle c34f4be5 (its built
 * engine, `QTI_PIE_GRIZZLE_ENGINE`) the probe chain compiles to an internal compiler error at the
 * delivery level's derived relation ClockReach ("Compile.Pipeline: a refusal outside the node that
 * refused"), a relation no write here touches. The compile case fails until the engine answers,
 * then holds the composed writes to grizzle's compiler.
 *
 * @module
 */
import * as gSchema from "@bjornpagen/grizzle/schema";
import { assert, describe, it } from "@effect/vitest";
import { levelOver, rootLevel } from "@qti-pie/qti/level.schema.ts";
import { qtiOf } from "@qti-pie/qti/qti/schema.schema.ts";
import { qtiStoredOf } from "@qti-pie/qti/qti/stored.schema.ts";
import { deliveryOf } from "#ledger/delivery.schema.ts";
import { endPartGradedOf, showGradedOf } from "#ledger/grading/writes.schema.ts";
import { type AnyLearnerBinding, learnerPinOf, ledgerOf } from "#ledger/ledger.schema.ts";
import { registryOf } from "#ledger/registry/levels.schema.ts";
import { customOperators } from "#ledger/registry/operators.schema.ts";
import { rubricsOf } from "#ledger/rubrics.schema.ts";
import { sittingProgramsOf } from "#ledger/sitting-programs.schema.ts";
import { sittingHeading } from "#ledger/sitting-queries.schema.ts";
import { compile, type DescribedProgram, describeValues } from "#ledger/test/compile.ts";

/**
 * One rubric grader of the roster, as an application's would name one.
 */
const grader = {
  class: "rubric-score",
  criteria: "{{rubric}}",
  effort: "high",
  endpoint: "https://gateway.invalid/v1",
  instructions: "Score from 0 to {{maximum}}.",
  maxOutputTokens: 128_000,
  vendor: "vercel-ai-gateway",
  version: "rubric-score-1",
} as const;

/**
 * The probe application's learner type, metis's TimebackUser exactly.
 */
const ProbeLearner = gSchema.refinement("ProbeLearner", gSchema.str.matchingWithin(gSchema.regex("^[\\x20-\\x7E]{1,255}$"), 255));
/**
 * A Clerk user's id, the stand-in's.
 */
const ClerkUser = gSchema.str.matchingWithin(gSchema.regexDotAll("^.+$"), 255);
/**
 * The stand-in session: the verified Clerk user.
 */
const Session = gSchema.claims("Session", { sub: ClerkUser }, gSchema.fromToken);
/**
 * The stand-in account: a Clerk user beside the learner they sign in as.
 */
const ClerkAccount = gSchema.relation(
  "ClerkAccount",
  { clerk: ClerkUser, person: ProbeLearner },
  (r) => [r.clerk],
);
/**
 * The stand-in's access level, a root below the ledger.
 */
const access = rootLevel("probe_access", [ClerkAccount], [Session]);
/**
 * The stand-in's learner: the session's `sub` through the account to its `person`.
 */
const learner = {
  claimKey: "sub",
  claims: Session,
  columns: (a: typeof ClerkAccount.row) => [a.clerk, a.person] as const,
  layer: access.layer,
  mapping: ClerkAccount,
  type: ProbeLearner,
} as const;

const documents = qtiStoredOf("probe");
const traits = qtiOf("probe", documents);
const rubrics = rubricsOf("probe", traits);
const registry = registryOf("probe", rubrics, {
  catEngines: [{ engine: "probe-engine", hrefs: ["https://engine.invalid/cat"] }],
  graders: [grader],
  operators: customOperators,
});
const ledger = ledgerOf("probe", registry, learner);
const delivery = deliveryOf("probe", ledger);
const programs = sittingProgramsOf(delivery);
const endGraded = endPartGradedOf(delivery);
const showGraded = showGradedOf(delivery);
/**
 * The session's learner, pinned at the type the ledger's learner columns hold it at, `LearnerType` (`ledgerOf`'s
 * level record states its columns at the bound, not the application's refinement), which grizzle binds a column of that
 * type alone to.
 */
const pin = learnerPinOf<AnyLearnerBinding>(delivery.learner);

/**
 * The application's own fact of a submission, metis's assignment event in small.
 */
const Submitted = gSchema.relation(
  "Submitted",
  { child: ProbeLearner, stage: sittingHeading.stage },
  (r) => [r.child, r.stage],
);
/**
 * The probe application's level, over delivery, carrying its learner up as deliveryOf does.
 */
const app = {
  ...levelOver("probe_app", [delivery], [Submitted], []),
  learner: delivery.learner,
} as const;

/**
 * The student's own unended sittings: what metis's claim-pinned `sessionOpenSitting` binds
 * `sittings` to.
 */
const sessionOpenSitting = gSchema.query("sessionOpenSitting", app.layer).rule((r) => {
  const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
  const { stage } = r.vars({ open: delivery.relations.UnendedSitting }).open;

  return r
    .atom(pin.mapping, bindings)
    .atom(delivery.relations.UnendedSitting, { child, stage })
    .project({ stage });
});

/**
 * The application's half of a submission, metis's `submitActing` in small: its fact, no sign, no
 * read-back.
 */
const submitActing = gSchema
  .transition(app.layer)
  .params({ acting: gSchema.relationParam(sittingHeading) })
  .changes((u) => [
    u.insert(Submitted, (r, p) => {
      const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
      const { stage } = r.vars({ acting: p.acting }).acting;

      return r.atom(pin.mapping, bindings).atom(p.acting, { stage }).project({ child, stage });
    }),
  ]);

/**
 * Each write as the application serves it, by name.
 */
const served = {
  show: gSchema.updateProgram(
    "show",
    app.layer,
    gSchema.call,
    showGraded.bind({ sittings: sessionOpenSitting }),
    [],
    [],
    () => [],
  ),
  start: gSchema.updateProgram(
    "start",
    app.layer,
    gSchema.call,
    programs.enterTest.bind({ sittings: sessionOpenSitting }),
    [],
    [],
    () => [],
  ),
  submit: gSchema.updateProgram(
    "submit",
    app.layer,
    gSchema.call,
    gSchema.parallel(
      endGraded.bind({ sittings: sessionOpenSitting }),
      submitActing.bind({ acting: sessionOpenSitting }),
    ),
    [],
    [],
    () => [],
  ),
} as const;

/**
 * The exports of the probe's schema module: every level's layer and declarations, and the served
 * writes.
 */
const exported = {
  declarations: [
    ...documents.declarations,
    ...traits.declarations,
    ...rubrics.declarations,
    ...registry.declarations,
    ...ledger.declarations,
    ...delivery.declarations,
    ...programs.declarations,
    ...endGraded.declarations,
    ...showGraded.declarations,
    sessionOpenSitting,
  ],
  layers: [access.layer, app.layer],
  served: [served.show, served.start, served.submit],
} as const;

/**
 * The relations a sign of presence puts (`#ledger/sitting-programs.schema.ts` presenceAt).
 */
const signRelations: ReadonlyArray<string> = [
  "Presence",
  "PresenceLatest",
  "PresenceSessionLast",
  "PartClock",
  "PartStretch",
];

/**
 * Every update program the probe module describes, by name.
 *
 * @returns The programs, or descOf's refusals as its failure.
 */
const describedPrograms = async (): Promise<ReadonlyMap<string, DescribedProgram>> => {
  const described = describeValues(exported);
  if (described.kind === "refused") {
    assert.fail(
      `descOf refused: ${JSON.stringify([...new Set(described.refusals.map((r) => `${r.code} ${r.message}`))])}`,
    );
  }
  const schemas = described.inputs.flatMap((input) => input.description.schemas);

  return new Map(schemas.flatMap((s) => s.updatePrograms).map((p) => [p.name, p]));
};

/**
 * A relation's own name, from its qualified name in a description.
 *
 * @param relation - The qualified name.
 * @returns Its last segment.
 */
const ownName = (relation: string): string => relation.slice(relation.lastIndexOf(".") + 1);

/**
 * The shape the cases judge: each read-back's name, the strata that put a sign of presence with
 * each sign change's branch count, and every change's branch count by stratum and relation.
 *
 * @param program - The described program.
 * @returns Its shape.
 */
const shapeOf = (program: DescribedProgram) => ({
  branches: program.strata.map((s) =>
    Object.fromEntries(s.changes.map((c) => [`${c.op} ${ownName(c.target.kind === "relation" ? c.target.name : c.target.root)}`, c.branches.length])),
  ),
  reads: program.reads.map((r) => r.name).toSorted(),
  signs: program.strata.flatMap((s, k) => {
    const signed = s.changes.filter((c) => signRelations.includes(ownName(c.target.kind === "relation" ? c.target.name : c.target.root)));

    return signed.length === 0
      ? []
      : [{ branches: signed.map((c) => c.branches.length), stratum: k + 1 }];
  }),
});

describe("the sitting writes an application serves", () => {
  it("enter in one transition: a start's arm and a resumption's folded, one sign, one standing", async () => {
    const start = (await describedPrograms()).get("start");
    assert.isDefined(start);
    const shape = shapeOf(start);
    assert.deepStrictEqual(shape.reads, ["entered", "standing"]);
    assert.deepStrictEqual(shape.signs, [{ branches: [1, 1, 1, 1, 1], stratum: 2 }]);
    assert.deepStrictEqual(shape.branches[0], {
      "insert TestMoment": 2,
      "insert TestPresented": 2,
      "insert TestVisit": 2,
    });
  });

  it("show in one transition: a resumption's arm and a presentation's folded, one sign, one standing", async () => {
    const show = (await describedPrograms()).get("show");
    assert.isDefined(show);
    const shape = shapeOf(show);
    assert.deepStrictEqual(shape.reads, ["presented", "standing"]);
    assert.deepStrictEqual(shape.signs, [{ branches: [1, 1, 1, 1, 1], stratum: 2 }]);
    assert.deepStrictEqual(shape.branches[0], {
      "insert PartEnd": 1,
      "insert TestMoment": 2,
      "insert TestPresented": 2,
      "insert TestVisit": 1,
    });
  });

  it("submit beside the application's fact: one standing, no sign", async () => {
    const submit = (await describedPrograms()).get("submit");
    assert.isDefined(submit);
    const shape = shapeOf(submit);
    assert.deepStrictEqual(shape.reads, ["ended", "standing"]);
    assert.deepStrictEqual(shape.signs, []);
  });

  it.fails("compile with grizzle's engine", async () => {
    const compiled = await compile(exported);
    assert.deepStrictEqual(
      compiled,
      { kind: "generated" },
      JSON.stringify(compiled).slice(0, 4000),
    );
  });
});
