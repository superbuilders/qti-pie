/**
 * Every program the grader serves, read off the factories that build them over the real level chain an application
 * composes (qtiStoredOf → qtiOf → rubricsOf → registryOf → ledgerOf → deliveryOf, under a probe root, a probe learner
 * type and a stand-in access level holding the session's claims and the account mapping, with an application level
 * above delivery holding the stand-in sittings query a read factory is built over), held to two rules by walking each
 * program's parameter specs at run time (a program keeps the record its `.params` was given, grizzle's
 * `Program.params`):
 *
 * - (a) no parameter reaches the learner's type, compared by identity with the binding's `type` (a scalar of it, a
 *   relation parameter with a column of it, a range of it, a sum with an arm carrying it): a program's learner is the
 *   session's, pinned through the binding (`#ledger/ledger.schema.ts` learnerPinOf), never a caller's;
 * - (b) the H13 clock rule: no parameter of a time type the ledger declares (a timestamp, the transaction time, and the
 *   instant refinements `Moment`, `Reading` and `BrowserReading`), at any depth, and none named for a clock or an
 *   instant, unless the allow-list names it with the historical as-of semantics that justify it; a `BrowserReading`
 *   parameter is spared by structure alone, whatever its name: where the program's description proves the browser's
 *   reading reaches nothing but `SnapshotGiven`'s `given` (`#ledger/test/browser-reading.ts`, rules (1) and (2)).
 *
 * Each check lists every offender by program and parameter path. Each is proven red on stand-in programs built to
 * break it, whose offenders are known by construction: the oracle. No database.
 *
 * The browser's reading's sinks are judged over the whole composition (rules (1) and (2),
 * `#ledger/test/browser-reading.ts`): every declaration, derived relation, law and program grizzle describes, and every
 * one they refer to.
 *
 * @module
 */
import * as gSchema from "@bjornpagen/grizzle/schema";
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { levelOver, rootLevel } from "@qti-pie/qti/level.schema.ts";
import { qtiOf } from "@qti-pie/qti/qti/schema.schema.ts";
import { qtiStoredOf } from "@qti-pie/qti/qti/stored.schema.ts";
import { deliveryOf } from "#ledger/delivery.schema.ts";
import { type AnyLearnerBinding, learnerPinOf, learnerTypeOf, ledgerOf } from "#ledger/ledger.schema.ts";
import { registryOf } from "#ledger/registry/levels.schema.ts";
import { customOperators } from "#ledger/registry/operators.schema.ts";
import { rubricsOf } from "#ledger/rubrics.schema.ts";
import * as attemptRows from "#ledger/attempt-rows.schema.ts";
import * as catReads from "#ledger/cat-reads.schema.ts";
import * as catWrites from "#ledger/cat-writes.schema.ts";
import * as evaluationPrograms from "#ledger/evaluation-programs.schema.ts";
import * as gradingReads from "#ledger/grading/reads.schema.ts";
import * as gradingWrites from "#ledger/grading/writes.schema.ts";
import * as partClock from "#ledger/part-clock.schema.ts";
import * as savedRows from "#ledger/saved-rows.schema.ts";
import * as sessionControl from "#ledger/session-control.schema.ts";
import * as sittingPrograms from "#ledger/sitting-programs.schema.ts";
import { BrowserReading, Moment, Reading } from "#ledger/sittings.schema.ts";
import { type Judged, judgedOf, unitsOf, universeOf } from "#ledger/test/browser-reading.ts";

/** One rubric grader of the roster, as an application's would name one. */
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
 * The probe application's learner type, declared as an application's is, metis's TimebackUser exactly: printable
 * ASCII of 1 to 255 characters (a OneRoster sourcedId), within the ledger's key bound.
 */
const ProbeLearner = learnerTypeOf("ProbeLearner", gSchema.regex("^[\\x20-\\x7E]{1,255}$"));

const documents = qtiStoredOf("probe");
const traits = qtiOf("probe", documents);
const rubrics = rubricsOf("probe", traits);
const registry = registryOf("probe", rubrics, {
  catEngines: [{ engine: "probe-engine", hrefs: ["https://engine.invalid/cat"] }],
  graders: [grader],
  operators: customOperators,
});
/** A Clerk user's id, the stand-in's. */
const ClerkUser = gSchema.str.matchingWithin(gSchema.regexDotAll("^.+$"), 255);
/** The stand-in session: the verified Clerk user, no learner claim of its own. */
const Session = gSchema.claims("Session", { sub: ClerkUser }, gSchema.fromToken);
/** The stand-in account: a Clerk user beside the learner they sign in as. */
const ClerkAccount = gSchema.relation("ClerkAccount", { clerk: ClerkUser, person: ProbeLearner }, (r) => [r.clerk]);
/** The stand-in's access level, a root below the ledger as metis's Access and Auth layers are. */
const access = rootLevel("probe_access", [ClerkAccount], [Session]);
/** The stand-in's learner: its type, and the session's `sub` through the account to its `person`. */
const learner = {
  claimKey: "sub",
  claims: Session,
  columns: (a: typeof ClerkAccount.row) => [a.clerk, a.person] as const,
  layer: access.layer,
  mapping: ClerkAccount,
  type: ProbeLearner,
} as const;
const ledger = ledgerOf("probe", registry, learner);
const delivery = deliveryOf("probe", ledger);

/** The stand-in application's level above delivery, which its sittings query is declared over, as metis's is. */
const app = levelOver("probe_app", [delivery], [], []);
/**
 * The session's learner, pinned at the type the ledger's learner columns hold it at, `LearnerType` (`ledgerOf`'s
 * level record states its columns at the bound, not the application's refinement), which grizzle binds a column of that
 * type alone to.
 */
const pin = learnerPinOf<AnyLearnerBinding>(delivery.learner);
/** The stand-in sittings query: the session's own learner's sittings, by key, its head exactly `{ stage }`. */
const probeSittings = gSchema.query("probeSittings", app.layer).rule((r) => {
  const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
  const { stage } = r.vars({ sitting: delivery.relations.TestSession }).sitting;

  return r.atom(pin.mapping, bindings).atom(delivery.relations.TestSession, { child, stage }).project({ stage });
});
/** The application's parts of its sittings, the stand-in for metis's ownUnendedParts: each part by its place. */
const probeParts = gSchema.query("probeParts", app.layer).rule((r) => {
  const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
  const { part, stage } = r.vars({ ended: delivery.relations.PartEnd }).ended;

  return r.atom(pin.mapping, bindings).atom(delivery.relations.PartEnd, { child, part, stage }).project({ part, stage });
});
/** The application's sittings and their parts, as a read factory takes them. */
const source = { layer: app.layer, parts: probeParts, sittings: probeSittings } as const;

/** A field type of any tag: what a heading's column is (grizzle exports no name for its tag union, `Ty`). */
type Field = gSchema.Heading[string];

/** A type tag, of any field. */
type Tag = Field["ty"];

/** A program's parameter spec, as grizzle keeps it: a field type, or a relation parameter's heading. */
type Spec = Field | { readonly relationParam: gSchema.Heading };

/** A program as the walk reads it: its label, the specs its `.params` was given, and the program itself. */
interface Walked {
  readonly program: string;
  readonly params: Readonly<Record<string, Spec>>;
  readonly value: object;
}

/** Whether a value is a plain record. */
const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null;

/** Whether a value is a parameter spec: a field type (its `ty`) or a relation parameter (its `relationParam`). */
const isSpec = (value: unknown): value is Spec => isRecord(value) && ("ty" in value || "relationParam" in value);

/**
 * Whether a value is a program: a query or a snapshot (a declaration with `params`) or a transition (its `layers` and
 * `params`), every parameter of it a spec.
 */
const isProgram = (value: unknown): value is Readonly<Record<string, unknown>> & { readonly params: Walked["params"] } =>
  isRecord(value) &&
  ("query" in value || "bodies" in value || "layers" in value) &&
  isRecord(value["params"]) &&
  Object.values(value["params"]).every(isSpec);

/**
 * Every program a factory's result holds: each of its `declarations` that is one, labelled by its name, and each
 * program reachable through its own records and lists (a transition is no declaration, so `declarations` omits it),
 * labelled by its name or, unnamed, by its path from the factory. Each once, by identity.
 *
 * @param factory - The factory's label.
 * @param result - What it built.
 * @returns The programs.
 */
const programsOf = (factory: string, result: unknown): ReadonlyArray<Walked> => {
  const found = new Map<object, Walked>();
  const label = (value: Readonly<Record<string, unknown>>, path: string) =>
    typeof value["name"] === "string" ? `${factory}: ${value["name"]}` : path === "" ? factory : `${factory}: ${path}`;
  /**
   * Walks a value for programs. A nested read's builder is a function carrying its `declarations`
   * (`#ledger/declaring.schema.ts`): walked as a record of its own properties.
   */
  const walk = (value: unknown, path: string, depth: number): void => {
    if (typeof value === "function") {
      walk(Object.fromEntries(Object.entries(value)), path, depth);

      return;
    }
    if (!isRecord(value) || found.has(value) || depth > 4) {
      return;
    }
    if (isProgram(value)) {
      found.set(value, { params: value.params, program: label(value, path), value });

      return;
    }
    if ("decl" in value || "row" in value) {
      return;
    }
    for (const [key, inner] of Object.entries(value)) {
      walk(inner, path === "" ? key : `${path}.${key}`, depth + 1);
    }
  };
  walk(result, "", 0);

  return [...found.values()];
};

/** Whether a value is a heading: a record of field types (each its `ty`). */
const isHeading = (value: unknown): value is gSchema.Heading =>
  isRecord(value) && Object.values(value).every((field) => isRecord(field) && "ty" in field);

/** A field type's columns where it has any: a sum's arms, each a heading. */
const armsOf = (field: unknown): ReadonlyArray<readonly [string, gSchema.Heading]> =>
  isRecord(field) && isRecord(field["arms"])
    ? Object.entries(field["arms"]).flatMap(([tag, heading]) => (isHeading(heading) ? [[tag, heading] as const] : []))
    : [];

/**
 * The paths, under `path`, at which a field type meets `reaches`: itself, a range's endpoint, a sum's arms' columns.
 *
 * @param field - The field type.
 * @param path - Its path.
 * @param reaches - The test of one type tag or field.
 * @returns The offending paths.
 */
const fieldOffences = (
  field: Field,
  path: string,
  reaches: (field: Field | undefined, ty: Tag) => boolean,
): ReadonlyArray<string> => [
  ...(reaches(field, field.ty) ? [path] : []),
  ...(field.ty[0] === "range" && reaches(undefined, field.ty[1]) ? [`${path} (range)`] : []),
  ...armsOf(field).flatMap(([tag, heading]) =>
    Object.entries(heading).flatMap(([column, inner]) => fieldOffences(inner, `${path}.${tag}.${column}`, reaches)),
  ),
];

/**
 * The paths of every spec of a program's parameters that meet `reaches`: a scalar's type, each column of a relation
 * parameter, through ranges and sums.
 *
 * @param walked - The program.
 * @param reaches - The test of one type tag or field.
 * @returns `program parameter.path` for each.
 */
const typeOffences = (
  walked: Walked,
  reaches: (field: Field | undefined, ty: Tag) => boolean,
): ReadonlyArray<string> =>
  Object.entries(walked.params).flatMap(([name, spec]) =>
    ("relationParam" in spec
      ? Object.entries(spec.relationParam).flatMap(([column, field]) => fieldOffences(field, `${name}.${column}`, reaches))
      : fieldOffences(spec, name, reaches)
    ).map((path) => `${walked.program} ${path}`),
  );

/**
 * Check (a): every parameter path that reaches the learner's type, by identity with the binding's `type` (the field
 * type itself, or its tag, which every copy of the field, a relation's column among them, shares).
 *
 * Deleted when grizzle's N-GRANTS-WRITES compile refusal of a learner-typed parameter under the grader's scope lands
 * (Wed 16 Dec 18:00Z), a hard cutover: grizzle refuses then what this finds.
 *
 * @param programs - The programs.
 * @returns `program parameter.path` for each offender.
 */
const learnerOffences = (programs: ReadonlyArray<Walked>): ReadonlyArray<string> =>
  programs.flatMap((walked) =>
    typeOffences(walked, (field, ty) => field === learner.type || ty === learner.type.ty),
  );

/** The time types the ledger declares, by identity: its instant refinements. */
const instantTypes: ReadonlyArray<Field> = [Moment, Reading, BrowserReading];

/** Whether a type tag is a timestamp's, or a refinement of one. */
const isTimestamp = (ty: Tag): boolean =>
  (ty[0] === "prim" && ty[1] === "timestamp") || (ty[0] === "refinement" && isTimestamp(ty[2]));

/** A parameter name for a clock or an instant. */
const clockName = regex("^(now|at|readAt|asOf|time|clock)$", "i");

/**
 * The parameter paths a grader program may take though they hold an instant, each with the semantics that justify it:
 * a value no deadline, order, admission or write decision is taken from (H13). Matched by path, in any program. None
 * today: a response's `BrowserReading` is spared by structure ({@link provenIn}), never by its name.
 */
const clockAllowList: ReadonlyArray<string> = [];

/** Whether a parameter's field type is `BrowserReading`, by identity: the type itself, or its tag, which every copy shares. */
const isBrowserReading = (field: Field | undefined): boolean =>
  field !== undefined && (field === BrowserReading || field.ty === BrowserReading.ty);

/**
 * What the composition's description says of a browser's reading: each unit's verdict, by its value, and every offence
 * of every unit described.
 */
interface Judgement {
  readonly judged: ReadonlyMap<object, Judged>;
  readonly offences: ReadonlyArray<string>;
}

/**
 * Judges what `roots` hold against rules (1) and (2) (`#ledger/test/browser-reading.ts`): every declaration and
 * transition they reach, and every declaration those refer to.
 *
 * @param roots - The values, by label.
 * @returns The judgement.
 */
const judge = (roots: ReadonlyArray<readonly [string, unknown]>): Judgement => {
  const judged = judgedOf(universeOf(BrowserReading, delivery.relations.SnapshotGiven), unitsOf(roots));

  return {
    judged,
    offences: [...judged.values()].flatMap(({ verdict }) => (verdict.kind === "described" ? verdict.offences : [])),
  };
};

/**
 * Whether a program's `BrowserReading` parameters are spared under a judgement: exactly where rules (1) and (2) hold
 * of it, the program described and its walk finding no offence, and no described declaration of the composition
 * offending either (no law, derived relation or other program meets `SnapshotGiven`'s `given`).
 *
 * The semantics that justify the spare: a response's `BrowserReading`, the browser's reading of the clock when the
 * candidate gave it, is evidence, stored only, into `SnapshotGiven`, beside the database's own stamp; the ledger never
 * orders by it, admits a response by it nor holds it to any instant (ledger.schema.ts SnapshotGiven), and its one
 * reader (delivery.schema.ts, the timed snapshots) matches SnapshotGiven by its key and reads no `given`. The proof is
 * the program's description, never its parameter's name, so a reading put to a deadline fails whatever it is called.
 *
 * @param judgement - The judgement.
 * @returns The test of a program.
 */
const provenIn =
  (judgement: Judgement) =>
  (walked: Walked): boolean => {
    const verdict = judgement.judged.get(walked.value)?.verdict;

    return verdict?.kind === "described" && verdict.offences.length === 0 && judgement.offences.length === 0;
  };

/**
 * Check (b), the H13 clock rule: every parameter of a time type at any path (a timestamp or a refinement of one, the
 * transaction time, or an instant refinement the ledger declares), and every parameter named for a clock or an instant
 * (`now`, `at`, `readAt`, `asOf`, `time`, `clock`, or ending in `At`), less the allow-list, and less a
 * `BrowserReading` parameter or relation parameter column of a program `spared` holds proven.
 *
 * @param programs - The programs.
 * @param allowed - The allow-list.
 * @param spared - Whether a program's `BrowserReading` parameters are spared ({@link provenIn}).
 * @returns `program parameter.path` for each offender.
 */
const clockOffences = (
  programs: ReadonlyArray<Walked>,
  allowed: ReadonlyArray<string>,
  spared: (walked: Walked) => boolean,
): ReadonlyArray<string> =>
  programs
    .flatMap((walked) => [
      ...typeOffences(
        walked,
        (field, ty) =>
          (isTimestamp(ty) || instantTypes.some((instant) => field === instant || ty === instant.ty)) &&
          !(isBrowserReading(field) && spared(walked)),
      ),
      ...Object.keys(walked.params)
        .filter((name) => clockName.test(name) || name.endsWith("At"))
        .map((name) => `${walked.program} ${name}`),
    ])
    .filter((offence, i, all) => !allowed.some((path) => offence.endsWith(` ${path}`)) && all.indexOf(offence) === i);

/** A sum carrying the learner in an arm: a stand-in's parameter type. */
const LearnerSum = gSchema.sum("ProbeLearnerSum", gSchema.enumeration("ProbeLearnerTag", ["pupil", "nobody"]), {
  nobody: { note: gSchema.str.bytes(8) },
  pupil: { who: ProbeLearner },
}, { nobody: gSchema.noCheck, pupil: gSchema.noCheck });

/**
 * Stand-in programs built to break check (a), each offender known by construction: a scalar of the learner's type, a
 * relation parameter with a column of it, a sum with an arm carrying it, and a range of it (which grizzle's types
 * refuse, so it is built past them: the walk reads what the types would let through).
 */
const learnerParametered = Object.freeze([
  gSchema
    .query("learnerScalar", delivery.layer)
    .params({ child: delivery.relations.TestSession.heading.child })
    .rule((r, p) => {
      const { stage } = r.vars({ s: delivery.relations.TestSession }).s;

      return r.atom(delivery.relations.TestSession, { child: p.child, stage }).project({ stage });
    }),
  gSchema
    .transition(delivery.layer)
    .params({ sittings: gSchema.relationParam({ child: ProbeLearner, stage: delivery.relations.TestSession.heading.stage }) })
    .changes(() => []),
  { layers: [], name: "learnerShaped", params: { span: { ty: ["range", ProbeLearner.ty] }, who: LearnerSum }, query: true },
]);

/** Stand-in programs built to break check (b): an instant by type, by refinement, in a relation's column, and by name. */
const clockParametered = Object.freeze([
  { name: "clockTyped", params: { read: Reading, sensed: BrowserReading, when: gSchema.timestamp }, query: true },
  {
    layers: [],
    params: { rows: gSchema.relationParam({ k: gSchema.natural, stamped: gSchema.transactionTime }), span: gSchema.range(gSchema.timestamp) },
  },
  { name: "clockNamed", params: { asOf: gSchema.int8, now: gSchema.int8, readAt: gSchema.int8, takenAt: gSchema.natural }, query: true },
]);

describe("the checks", () => {
  it("(a) finds every learner-typed parameter of a stand-in built to break it, by program and path", () => {
    assert.sameMembers([...learnerOffences(learnerParametered.flatMap((p, i) => programsOf(`standIn${i}`, p)))], [
      "standIn0: learnerScalar child",
      "standIn1 sittings.child",
      "standIn2: learnerShaped who.pupil.who",
      "standIn2: learnerShaped span (range)",
    ]);
  });

  it("(b) finds every clock parameter of a stand-in built to break it, by program and path, and spares the allowed", () => {
    const programs = clockParametered.flatMap((p, i) => programsOf(`standIn${i}`, p));
    const spared = provenIn(judge(clockParametered.map((p, i) => [`standIn${i}`, p] as const)));
    assert.sameMembers([...clockOffences(programs, [], spared)], [
      "standIn0: clockTyped when",
      "standIn0: clockTyped sensed",
      "standIn0: clockTyped read",
      "standIn1 rows.stamped",
      "standIn1 span (range)",
      "standIn2: clockNamed now",
      "standIn2: clockNamed readAt",
      "standIn2: clockNamed takenAt",
      "standIn2: clockNamed asOf",
    ]);
    assert.deepStrictEqual(
      clockOffences(programs, ["readAt"], spared),
      clockOffences(programs, [], spared).filter((offence) => offence !== "standIn2: clockNamed readAt"),
    );
  });
});

/**
 * Calls a factory with the arguments given, whatever its signature: the factories are restructured in parallel
 * lanes (a read factory comes to take the application's sittings source), so each is called with every argument it
 * may take, and a builder over the level alone ignores the rest.
 *
 * @param factory - The factory.
 * @param args - Its arguments.
 * @returns What it built.
 */
const build = (factory: unknown, ...args: ReadonlyArray<unknown>): unknown =>
  typeof factory === "function" ? Reflect.apply(factory, undefined, args) : undefined;

/**
 * Each factory of grader programs, by label, with what it builds over the probe's delivery level, run lazily. The
 * grading writes are built by builder, so each unnamed write is labelled by its builder's name (`grading writes:
 * answerGradedOf`).
 */
const factories: ReadonlyArray<readonly [string, () => unknown]> = [
  ["deliveryOf", () => delivery],
  ["sittingProgramsOf", () => build(sittingPrograms.sittingProgramsOf, delivery)],
  [
    "grading reads",
    () => [
      build(gradingReads.sittingReadsOf, delivery, source),
      build(gradingReads.endReadsOf, delivery, source),
      build(gradingReads.partsThroughOf, "partsThrough", delivery, source),
      build(gradingReads.partsBeforeOf, "partsBefore", delivery, source),
      build(gradingReads.moveEndingOf, delivery, source),
      build(gradingReads.answerEndingOf, delivery, source),
      build(gradingReads.endInputsOf, delivery, source),
      build(gradingReads.moveInputsOf, delivery, source),
      build(gradingReads.answerInputsOf, "answerInputs", delivery, source),
      build(gradingReads.itemAnswerInputsOf, delivery, source),
      build(gradingReads.evaluationInputsOf, delivery, source),
    ],
  ],
  [
    "grading writes",
    () => ({
      answerGradedOf: build(gradingWrites.answerGradedOf, delivery),
      catAnswerGradedOf: build(gradingWrites.catAnswerGradedOf, delivery),
      catEndPartGradedOf: build(gradingWrites.catEndPartGradedOf, delivery),
      catStartGradedOf: build(gradingWrites.catStartGradedOf, delivery),
      endPartGradedOf: build(gradingWrites.endPartGradedOf, delivery),
      endPartStrataOf: build(gradingWrites.endPartStrataOf, delivery),
      evaluationGradedOf: build(gradingWrites.evaluationGradedOf, delivery),
      gradesOf: build(gradingWrites.gradesOf, delivery),
      itemAnswerGradedOf: build(gradingWrites.itemAnswerGradedOf, delivery),
      presentGradedOf: build(gradingWrites.presentGradedOf, delivery),
    }),
  ],
  ["savedRowsOf", () => build(savedRows.savedRowsOf, delivery)],
  ["partClockOf", () => build(partClock.partClockOf, delivery)],
  ["attempt rows", () => [build(attemptRows.attemptRowsOf, delivery), build(attemptRows.processingOf, "processing", delivery)]],
  ["sessionControlOf", () => build(sessionControl.sessionControlOf, delivery)],
  ["evaluationProgramsOf", () => build(evaluationPrograms.evaluationProgramsOf, delivery)],
  [
    "CAT reads",
    () => [
      build(catReads.catInputsOf, delivery, source),
      build(catReads.catOpenInputsOf, delivery),
      build(catReads.catLuidOf, delivery),
      build(catReads.catUnknownSectionsOf, delivery),
    ],
  ],
  ["CAT writes", () => [build(catWrites.catStrataOf, delivery), build(catWrites.catWritesOf, delivery)]],
];

/** The levels the composition stands on, and the application's sittings source: judged beside every factory's programs. */
const levels = [access, documents, traits, rubrics, registry, ledger, delivery, app, source] as const;

/**
 * The judgement of the whole composition: the levels, and what every factory builds; built at its first call and kept.
 *
 * @returns The judgement.
 */
const compositionJudgement: () => Judgement = (() => {
  const kept: Array<Judgement> = [];

  return () => {
    const [first] = kept;
    if (first !== undefined) {
      return first;
    }
    const built = judge([["levels", levels], ...factories.map(([label, made]) => [label, made()] as const)]);
    kept.push(built);

    return built;
  };
})();

/**
 * The programs whose `BrowserReading` grizzle cannot yet describe, so neither rule can be proven of them: each a
 * composite write binding a query whose projection computes a value of a type the description cannot state yet
 * (GZ0108, `endReaches`'s `reach`), so the transition holds no lowering. PENDING(N-SURFACE inferred heads, Tue 15 Dec
 * 16:00Z): when grizzle describes such a projection, each case below goes red, and its program joins the proven ones
 * (this list emptied, with its cases).
 */
const pending: ReadonlyArray<string> = ["grading writes: answerGradedOf", "grading writes: catAnswerGradedOf"];

/**
 * Whether a pending program is still undescribed for GZ0108, so its BrowserReading is unproven.
 *
 * @param program - The program's label.
 * @returns Whether its verdict is GZ0108's undescribed.
 */
const undescribedForGz0108 = (program: string): boolean => {
  const made = factories.find(([factory]) => factory === "grading writes")?.[1];
  const walked = programsOf("grading writes", made?.()).find((w) => w.program === program);
  const verdict = walked === undefined ? undefined : compositionJudgement().judged.get(walked.value)?.verdict;

  return verdict?.kind === "undescribed" && verdict.reason.startsWith("undescribed (GZ0108");
};

describe("the grader's programs", () => {
  it("build programs, each factory, and take no parameter reaching the learner's type (a)", () => {
    const empty = factories.filter(([factory, made]) => programsOf(factory, made()).length === 0).map(([factory]) => factory);
    assert.deepStrictEqual(empty, [], "factories that built no program the walk finds");
    const found = factories.flatMap(([factory, made]) => learnerOffences(programsOf(factory, made())));
    assert.deepStrictEqual(found, [], `learner-typed parameters:\n${found.join("\n")}`);
  });

  it("take no clock parameter, any factory's (b)", () => {
    const proven = provenIn(compositionJudgement());
    const found = factories.flatMap(([factory, made]) =>
      clockOffences(
        programsOf(factory, made()),
        clockAllowList,
        (walked) => proven(walked) || pending.includes(walked.program),
      ),
    );
    assert.deepStrictEqual(found, [], `clock parameters:\n${found.join("\n")}`);
  });

  /**
   * PENDING(N-SURFACE inferred heads, Tue 15 Dec 16:00Z): throws, so the case passes, exactly while a pending program
   * is undescribed for GZ0108; when grizzle describes them all, it goes red.
   */
  const noneUndescribed = () => {
    const undescribed = pending.filter(undescribedForGz0108);
    assert.deepStrictEqual(undescribed, [], `undescribed for GZ0108: ${undescribed.join(", ")}`);
  };
  it.fails(
    `PENDING(N-SURFACE inferred heads, Tue 15 Dec 16:00Z): ${pending.join(", ")} are undescribed (GZ0108), so their BrowserReading is unproven`,
    noneUndescribed,
  );
});

/**
 * The one sink a response's reading may have: recorded beside its snapshot (sitting-programs.schema.ts givenOf), one
 * insert of SnapshotGiven.
 */
const snapshotGivenSink = regex("/SnapshotGiven\\.insert/.*/projection/given/param: parameter given$");

describe("BrowserReading's sinks (H13)", () => {
  it("(1) and (2) hold of every declaration and program the composition describes", () => {
    const { offences } = compositionJudgement();
    assert.deepStrictEqual(offences, [], `BrowserReading offences:\n${offences.join("\n")}`);
  });

  it("answerAttempt and saveTestItem are described, and each writes its `given` as SnapshotGiven's given, once", () => {
    const { judged } = compositionJudgement();
    const made = factories.find(([factory]) => factory === "sittingProgramsOf")?.[1];
    const programs = programsOf("sittingProgramsOf", made?.());
    const offending = ["answerAttempt", "saveTestItem"].flatMap((name) => {
      const walked = programs.find((w) => w.program === `sittingProgramsOf: ${name}`);
      const verdict = walked === undefined ? undefined : judged.get(walked.value)?.verdict;
      if (verdict?.kind !== "described") {
        return [`${name}: ${JSON.stringify(verdict)}`];
      }
      const [only, ...more] = verdict.sinks;

      return only !== undefined && more.length === 0 && snapshotGivenSink.test(only)
        ? []
        : [`${name}'s sinks:\n${verdict.sinks.join("\n")}`];
    });
    assert.deepStrictEqual(offending, []);
  });
});

/** The delivery level's relations, which the stand-ins write and read. */
const f = delivery.relations;

/**
 * Stand-in (i): a response whose browser's reading is compared with the transaction clock, a deadline held to it,
 * though it is written as SnapshotGiven's given too.
 */
const clockedGiven = gSchema
  .transition(delivery.layer)
  .params({ given: BrowserReading })
  .changes((u) => [
    u.insert(f.SnapshotGiven, (r, p) => {
      const { child, package: pkg, path, stage } = r.vars({ response: f.ResponseSnapshot }).response;

      return r
        .atom(f.ResponseSnapshot, { child, package: pkg, path, stage })
        .select(gSchema.lt(gSchema.cast(gSchema.int8, p.given), gSchema.epochMicros(gSchema.transactionTimestamp)))
        .project({ child, given: p.given, package: pkg, path, stage });
    }),
  ]);

/** A relation of the stand-in's own level holding a browser's reading: a sink other than SnapshotGiven. */
const ProbeEvidence = gSchema.relation("ProbeEvidence", { given: BrowserReading, k: gSchema.natural }, (r) => [r.k]);

/** The stand-in level that lists {@link ProbeEvidence}. */
const evidence = rootLevel("probe_evidence", [ProbeEvidence], []);

/** Stand-in (ii): a browser's reading stored into a relation other than SnapshotGiven. */
const storedGiven = gSchema
  .transition(evidence.layer)
  .params({ given: BrowserReading, keys: gSchema.relationParam({ k: gSchema.natural }) })
  .changes((u) => [
    u.insert(ProbeEvidence, (r, p) => {
      const { k } = r.vars({ key: p.keys }).key;

      return r.atom(p.keys, { k }).project({ given: p.given, k });
    }),
  ]);

/** Stand-in (iii): each learner's latest browser's reading, an aggregate of SnapshotGiven's given in a derived relation. */
const GivenLatest = gSchema.derivedRelation("GivenLatest", (r) => {
  const { child, given } = r.vars({ snapshot: f.SnapshotGiven }).snapshot;

  return r.atom(f.SnapshotGiven, { child, given }).project({ child, latest: r.max(gSchema.cast(gSchema.int8, given)) });
});

/** Stand-in (iii), ordered: SnapshotGiven's readings, latest first, a query ordered by given. */
const givenOrdered = gSchema
  .query("givenOrdered", delivery.layer)
  .rule((r) => {
    const { child, given } = r.vars({ snapshot: f.SnapshotGiven }).snapshot;

    return r.atom(f.SnapshotGiven, { child, given }).project({ child, given });
  })
  .orderBy((h) => [gSchema.desc(h.given)]);

/** The proven stand-in: a reading written as SnapshotGiven's given alone, its parameter named for no instant. */
const keptGiven = gSchema
  .transition(delivery.layer)
  .params({ sensed: BrowserReading })
  .changes((u) => [
    u.insert(f.SnapshotGiven, (r, p) => {
      const { child, package: pkg, path, stage } = r.vars({ response: f.ResponseSnapshot }).response;

      return r
        .atom(f.ResponseSnapshot, { child, package: pkg, path, stage })
        .project({ child, given: p.sensed, package: pkg, path, stage });
    }),
  ]);

/** An offence's trailing source line, a stand-in's of this file. */
const standInLine = regex(" \\(ledger/src/grader-programs\\.test\\.ts:\\d+\\)$");

/** An offence's trailing source line, any. */
const sourceLine = regex(" \\([^()]*\\)$");

/**
 * The offences of a stand-in alone, by its label: what the walk finds of it and of what it refers to, each without the
 * source line it ends with, which must be the stand-in's own, in this file.
 *
 * @param label - The stand-in's label.
 * @param value - The stand-in.
 * @returns Its offences.
 */
const standInOffences = (label: string, value: unknown): ReadonlyArray<string> =>
  judge([[label, value]]).offences.map((offence) => {
    assert.match(offence, standInLine, "an offence names the stand-in's line");

    return offence.replace(sourceLine, "");
  });

describe("the BrowserReading check, proven red by stand-ins built to break it", () => {
  it("(i) finds a reading compared with the transaction clock, by program and node", () => {
    assert.deepStrictEqual(standInOffences("clockedGiven", clockedGiven), [
      "clockedGiven strata/0/SnapshotGiven.insert/0/rules/0/selection/0/compare/left/cast/arg/param: parameter given under cast",
    ]);
  });

  it("(ii) finds a reading stored into a relation other than SnapshotGiven, by program and node", () => {
    assert.deepStrictEqual(standInOffences("storedGiven", storedGiven), [
      "storedGiven strata/0/ProbeEvidence.insert/0/rules/0/projection/given/param: parameter given under projection of given",
      "relation ProbeEvidence ProbeEvidence: holds the BrowserReading column given: only SnapshotGiven may",
    ]);
  });

  it("(iii) finds SnapshotGiven's given aggregated in a derived relation, by relation and node", () => {
    assert.deepStrictEqual(standInOffences("givenLatest", GivenLatest), [
      "relation GivenLatest GivenLatest/rules/0/projection/latest/cast/arg/attribute: SnapshotGiven.given under cast",
    ]);
  });

  it("(iii) finds SnapshotGiven's given ordered by, and read out, in a query, by query and node", () => {
    assert.deepStrictEqual(standInOffences("givenOrdered", givenOrdered), [
      "query givenOrdered givenOrdered/order/rules/0/projection/given/attribute: SnapshotGiven.given under projection of given",
      "query givenOrdered givenOrdered/order: order by the BrowserReading given",
    ]);
  });

  it("(b) spares a BrowserReading parameter exactly where its program is proven, whatever its name", () => {
    const stood = [
      ["clockedGiven", clockedGiven],
      ["storedGiven", storedGiven],
      ["keptGiven", keptGiven],
    ] as const;
    const programs = stood.flatMap(([label, value]) => programsOf(label, value));
    const verdicts = stood.map(([label, value]) => provenIn(judge([[label, value]])));
    const spared = (walked: Walked): boolean => verdicts.some((proven) => proven(walked));
    assert.deepStrictEqual(clockOffences(programs, clockAllowList, spared), [
      "clockedGiven given",
      "storedGiven given",
    ]);
  });
});
