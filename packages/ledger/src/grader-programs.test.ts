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
 *   instant, unless the allow-list names it with the historical as-of semantics that justify it.
 *
 * Each check lists every offender by program and parameter path. Each is proven red on stand-in programs built to
 * break it, whose offenders are known by construction: the oracle. No database.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import { assert, describe, it } from "@effect/vitest";
import { levelOver, rootLevel } from "@qti-pie/qti/level.schema.ts";
import { qtiOf } from "@qti-pie/qti/qti/schema.schema.ts";
import { qtiStoredOf } from "@qti-pie/qti/qti/stored.schema.ts";
import { deliveryOf } from "#ledger/delivery.schema.ts";
import { learnerPinOf, ledgerOf } from "#ledger/ledger.schema.ts";
import { registryOf } from "#ledger/registry/levels.schema.ts";
import { customOperators } from "#ledger/registry/operators.schema.ts";
import { rubricsOf } from "#ledger/rubrics.schema.ts";
import { BrowserReading, Moment, Reading } from "#ledger/sittings.schema.ts";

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

/** The probe application's learner type: a named refinement, as an application's is (metis's TimebackUser). */
const ProbeLearner = g.refinement("ProbeLearner", g.str.bytes(64));

const documents = qtiStoredOf("probe");
const traits = qtiOf("probe", documents);
const rubrics = rubricsOf("probe", traits);
const registry = registryOf("probe", rubrics, {
  catEngines: [{ engine: "probe-engine", hrefs: ["https://engine.invalid/cat"] }],
  graders: [grader],
  operators: customOperators,
});
/** A Clerk user's id, the stand-in's. */
const ClerkUser = g.str.matchingWithin(g.regexDotAll("^.+$"), 255);
/** The stand-in session: the verified Clerk user, no learner claim of its own. */
const Session = g.claims("Session", { sub: ClerkUser }, g.fromToken);
/** The stand-in account: a Clerk user beside the learner they sign in as. */
const ClerkAccount = g.relation("ClerkAccount", { clerk: ClerkUser, person: ProbeLearner }, (r) => [r.clerk]);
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
const pin = learnerPinOf(delivery.learner);
/** The stand-in sittings query: the session's own learner's sittings, by key, its head exactly `{ stage }`. */
const probeSittings = g.query("probeSittings", app.layer).rule((r) => {
  const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
  const { stage } = r.vars({ sitting: delivery.relations.TestSession }).sitting;

  return r.atom(pin.mapping, bindings).atom(delivery.relations.TestSession, { child, stage }).project({ stage });
});
/** The application's parts of its sittings, the stand-in for metis's ownUnendedParts: each part by its place. */
const probeParts = g.query("probeParts", app.layer).rule((r) => {
  const { bindings, child } = pin.of(r.vars({ sessionLearner: pin.mapping }).sessionLearner);
  const { part, stage } = r.vars({ ended: delivery.relations.PartEnd }).ended;

  return r.atom(pin.mapping, bindings).atom(delivery.relations.PartEnd, { child, part, stage }).project({ part, stage });
});
/** The application's sittings and their parts, as a read factory takes them. */
const source = { layer: app.layer, parts: probeParts, sittings: probeSittings } as const;

/** A field type of any tag: what a heading's column is (grizzle exports no name for its tag union, `Ty`). */
type Field = g.Heading[string];

/** A type tag, of any field. */
type Tag = Field["ty"];

/** A program's parameter spec, as grizzle keeps it: a field type, or a relation parameter's heading. */
type Spec = Field | { readonly relationParam: g.Heading };

/** A program as the walk reads it: its label, and the specs its `.params` was given. */
interface Walked {
  readonly program: string;
  readonly params: Readonly<Record<string, Spec>>;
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
  const walk = (value: unknown, path: string, depth: number): void => {
    // A nested read's builder is a function carrying its `declarations` (`#ledger/declaring.schema.ts`): walked as a
    // record of its own properties.
    if (typeof value === "function") {
      walk({ ...value }, path, depth);

      return;
    }
    if (!isRecord(value) || found.has(value) || depth > 4) {
      return;
    }
    if (isProgram(value)) {
      found.set(value, { params: value.params, program: label(value, path) });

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

/** A field type's columns where it has any: a sum's arms, each a heading. */
const armsOf = (field: unknown): ReadonlyArray<readonly [string, g.Heading]> =>
  isRecord(field) && isRecord(field["arms"])
    ? Object.entries(field["arms"]).flatMap(([tag, heading]) => (isRecord(heading) ? [[tag, heading as g.Heading] as const] : []))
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
const clockName = /^(now|at|readAt|asOf|time|clock)$/i;

/**
 * The parameter paths a grader program may take though they hold an instant, each with the semantics that justify it:
 * a value no deadline, order, admission or write decision is taken from (H13). Matched by path, in any program.
 */
const clockAllowList: ReadonlyArray<string> = [
  // A response's BrowserReading, the browser's reading of the clock when the candidate gave it: stored only, into
  // SnapshotGiven, as evidence beside the database's own stamp; the ledger never orders by it, admits a response by it
  // nor holds it to any instant (ledger.schema.ts SnapshotGiven), and its one reader (delivery.schema.ts, the timed
  // snapshots) matches SnapshotGiven by its key and reads no `given`.
  "given",
];

/**
 * Check (b), the H13 clock rule: every parameter of a time type at any path (a timestamp or a refinement of one, the
 * transaction time, or an instant refinement the ledger declares), and every parameter named for a clock or an instant
 * (`now`, `at`, `readAt`, `asOf`, `time`, `clock`, or ending in `At`), less the allow-list.
 *
 * @param programs - The programs.
 * @param allowed - The allow-list.
 * @returns `program parameter.path` for each offender.
 */
const clockOffences = (programs: ReadonlyArray<Walked>, allowed: ReadonlyArray<string>): ReadonlyArray<string> =>
  programs
    .flatMap((walked) => [
      ...typeOffences(
        walked,
        (field, ty) =>
          isTimestamp(ty) || instantTypes.some((instant) => field === instant || ty === instant.ty),
      ),
      ...Object.keys(walked.params)
        .filter((name) => clockName.test(name) || name.endsWith("At"))
        .map((name) => `${walked.program} ${name}`),
    ])
    .filter((offence, i, all) => !allowed.some((path) => offence.endsWith(` ${path}`)) && all.indexOf(offence) === i);

/** A sum carrying the learner in an arm: a stand-in's parameter type. */
const LearnerSum = g.sum("ProbeLearnerSum", g.enumeration("ProbeLearnerTag", ["pupil", "nobody"]), {
  nobody: { note: g.str.bytes(8) },
  pupil: { who: ProbeLearner },
}, { nobody: g.noCheck, pupil: g.noCheck });

/**
 * Stand-in programs built to break check (a), each offender known by construction: a scalar of the learner's type, a
 * relation parameter with a column of it, a sum with an arm carrying it, and a range of it (which grizzle's types
 * refuse, so it is built past them: the walk reads what the types would let through).
 */
const learnerParametered = [
  g
    .query("learnerScalar", delivery.layer)
    .params({ child: ProbeLearner })
    .rule((r, p) => {
      const { stage } = r.vars({ s: delivery.relations.TestSession }).s;

      return r.atom(delivery.relations.TestSession, { child: p.child, stage }).project({ stage });
    }),
  g
    .transition(delivery.layer)
    .params({ sittings: g.relationParam({ child: ProbeLearner, stage: delivery.relations.TestSession.heading.stage }) })
    .changes(() => []),
  { layers: [], params: { who: LearnerSum, span: g.range(ProbeLearner as never) }, query: true, name: "learnerShaped" },
];

/** Stand-in programs built to break check (b): an instant by type, by refinement, in a relation's column, and by name. */
const clockParametered = [
  { name: "clockTyped", params: { when: g.timestamp, sensed: BrowserReading, read: Reading }, query: true },
  {
    layers: [],
    params: { rows: g.relationParam({ stamped: g.transactionTime, k: g.natural }), span: g.range(g.timestamp) },
  },
  { name: "clockNamed", params: { now: g.int8, readAt: g.int8, takenAt: g.natural, asOf: g.int8 }, query: true },
];

describe("the checks", () => {
  it("(a) finds every learner-typed parameter of a stand-in built to break it, by program and path", () => {
    assert.deepStrictEqual(learnerOffences(learnerParametered.flatMap((p, i) => programsOf(`standIn${i}`, p))), [
      "standIn0: learnerScalar child",
      "standIn1 sittings.child",
      "standIn2: learnerShaped who.pupil.who",
      "standIn2: learnerShaped span (range)",
    ]);
  });

  it("(b) finds every clock parameter of a stand-in built to break it, by program and path, and spares the allowed", () => {
    const programs = clockParametered.flatMap((p, i) => programsOf(`standIn${i}`, p));
    assert.deepStrictEqual(clockOffences(programs, []), [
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
      clockOffences(programs, ["readAt"]),
      clockOffences(programs, []).filter((offence) => offence !== "standIn2: clockNamed readAt"),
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

/** Each factory of grader programs, by label, with what it builds over the probe's delivery level, run lazily. */
const factories: ReadonlyArray<readonly [string, () => Promise<unknown>]> = [
  ["deliveryOf", async () => delivery],
  ["sittingProgramsOf", async () => build((await import("#ledger/sitting-programs.schema.ts")).sittingProgramsOf, delivery)],
  [
    "grading reads",
    async () => {
      const reads = await import("#ledger/grading/reads.schema.ts");

      return [
        build(reads.sittingReadsOf, delivery, source),
        build(reads.endReadsOf, delivery, source),
        build(reads.partsThroughOf, "partsThrough", delivery, source),
        build(reads.partsBeforeOf, "partsBefore", delivery, source),
        build(reads.moveEndingOf, delivery, source),
        build(reads.answerEndingOf, delivery, source),
        build(reads.endInputsOf, delivery, source),
        build(reads.moveInputsOf, delivery, source),
        build(reads.answerInputsOf, "answerInputs", delivery, source),
        build(reads.itemAnswerInputsOf, delivery, source),
        build(reads.evaluationInputsOf, delivery, source),
      ];
    },
  ],
  [
    "grading writes",
    async () => {
      const writes = await import("#ledger/grading/writes.schema.ts");

      return [
        build(writes.gradesOf, delivery),
        build(writes.endPartGradedOf, delivery),
        build(writes.endPartStrataOf, delivery),
        build(writes.catEndPartGradedOf, delivery),
        build(writes.presentGradedOf, delivery),
        build(writes.answerGradedOf, delivery),
        build(writes.catAnswerGradedOf, delivery),
        build(writes.catStartGradedOf, delivery),
        build(writes.evaluationGradedOf, delivery),
        build(writes.itemAnswerGradedOf, delivery),
      ];
    },
  ],
  ["savedRowsOf", async () => build((await import("#ledger/saved-rows.schema.ts")).savedRowsOf, delivery)],
  ["partClockOf", async () => build((await import("#ledger/part-clock.schema.ts")).partClockOf, delivery)],
  [
    "attempt rows",
    async () => {
      const rows = await import("#ledger/attempt-rows.schema.ts");

      return [build(rows.attemptRowsOf, delivery), build(rows.processingOf, "processing", delivery)];
    },
  ],
  ["sessionControlOf", async () => build((await import("#ledger/session-control.schema.ts")).sessionControlOf, delivery)],
  [
    "evaluationProgramsOf",
    async () => build((await import("#ledger/evaluation-programs.schema.ts")).evaluationProgramsOf, delivery),
  ],
  [
    "CAT reads",
    async () => {
      const reads = await import("#ledger/cat-reads.schema.ts");

      return [
        build(reads.catInputsOf, delivery, source),
        build(reads.catOpenInputsOf, delivery),
        build(reads.catLuidOf, delivery),
        build(reads.catUnknownSectionsOf, delivery),
      ];
    },
  ],
  [
    "CAT writes",
    async () => {
      const writes = await import("#ledger/cat-writes.schema.ts");

      return [build(writes.catStrataOf, delivery), build(writes.catWritesOf, delivery)];
    },
  ],
];

describe("the grader's programs", () => {
  for (const [factory, made] of factories) {
    it(`${factory}: build programs, and take no parameter reaching the learner's type (a)`, async () => {
      const programs = programsOf(factory, await made());
      assert.isAbove(programs.length, 0, `${factory} built no program the walk finds`);
      const found = learnerOffences(programs);
      assert.deepStrictEqual(found, [], `learner-typed parameters:\n${found.join("\n")}`);
    });

    it(`${factory}: take no clock parameter (b)`, async () => {
      const found = clockOffences(programsOf(factory, await made()), clockAllowList);
      assert.deepStrictEqual(found, [], `clock parameters:\n${found.join("\n")}`);
    });
  }
});
