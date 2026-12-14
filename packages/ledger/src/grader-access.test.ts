/**
 * The grader's isolation, as its row scopes and policies state it (`#ledger/grader-access.schema.ts`): over the real
 * level chain an application composes (qtiStoredOf → qtiOf → rubricsOf → registryOf → ledgerOf → deliveryOf, with a
 * roster, under a probe root and a probe learner type), with a stand-in Session, ClerkAccount and a learner's relation
 * of its own above it, the registry's layer opened as content: every relation holding a learner's data is reached only
 * at the session's own learner's tuples, whatever its learner column is called; an opened layer's relations at every
 * tuple; no other relation at all; and a column named as a learner's of another type, or an opened layer holding a
 * learner's column, is refused. Beside it, the guarantee that makes the opened layers safe, as a pure walk of the
 * composed chain: every column the ledger names `child`, `person` or `learner` is of the root's learner type.
 *
 * The oracle is each relation's heading read by name: a learner's relation is one naming `child` or `person` (every
 * learner column the ledger declares is a `child`, the account's a `person`), or the stand-in's `pupil`; content is
 * what the opened layer names. The policies' assertions read the lowered policies, the description grizzle's engine
 * emits RLS and grants from. No database.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import { assert, describe, it } from "@effect/vitest";
import { levelOver, rootLevel } from "@qti-pie/qti/level.schema.ts";
import { qtiOf } from "@qti-pie/qti/qti/schema.schema.ts";
import { qtiStoredOf } from "@qti-pie/qti/qti/stored.schema.ts";
import { deliveryOf } from "#ledger/delivery.schema.ts";
import { graderAccessOf, type LearnerColumnsTyped } from "#ledger/grader-access.schema.ts";
import { ledgerOf } from "#ledger/ledger.schema.ts";
import { registryOf } from "#ledger/registry/levels.schema.ts";
import { customOperators } from "#ledger/registry/operators.schema.ts";
import { rubricsOf } from "#ledger/rubrics.schema.ts";

/** How a declaration lowers, where it does. */
type Lowers = Extract<g.Policy["decl"]["lowering"], { readonly kind: "lowers" }>["lower"];
/** What a lowering resolves names through. */
type Lower = Parameters<Lowers>[0];
/** A lowered policy: its principal, its relation and its rule (grizzle's desc `Policy`). */
type LoweredPolicy = Extract<ReturnType<Lowers>, { readonly kind: "policy" }>["node"];
/** A lowered policy's rule. */
type Rule = LoweredPolicy["rule"];
/** The tuples a lowered rule admits. */
type RuleTuples = Extract<Rule, { readonly kind: "read" }>["using"];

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
/** The stand-in's access level, a root below the ledger as metis's Access and Auth layers are: the session and the account. */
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

/** A learner's relation of the application's own whose learner column is named neither `child` nor `person`. */
const PupilNote = g.relation("PupilNote", { note: g.str.bytes(64), pupil: ProbeLearner }, (r) => [r.pupil, r.note]);
/** The stand-in application's top level, over delivery, carrying its learner up as deliveryOf does. */
const app = {
  ...levelOver("probe_app", [delivery], [PupilNote], []),
  learner: delivery.learner,
};
/** One tiny program: the learner a Clerk user signs in as. */
const personOf = g
  .query("personOf", app.layer)
  .params({ clerk: ClerkUser })
  .rule((r, p) => {
    const { a } = r.vars({ a: ClerkAccount });

    return r.atom(ClerkAccount, { clerk: p.clerk, person: a.person }).project({ person: a.person });
  });

const graderAccess = graderAccessOf({
  connections: 1,
  level: app,
  opens: [registry.layer],
  reads: [personOf],
  slaMillis: 1_000,
  updates: [],
});

/** Every relation of the level the grader is built over (delivery and the stand-ins above it), by whether its heading names a learner. */
const relations = Object.values(app.relations).flatMap((value) =>
  typeof value === "object" && value !== null && "row" in value && "name" in value && typeof value.name === "string"
    ? [
        {
          learner:
            typeof value.row === "object" &&
            value.row !== null &&
            ("child" in value.row || "person" in value.row || "pupil" in value.row),
          name: value.name,
        },
      ]
    : [],
);
const learners = new Set(relations.filter((r) => r.learner).map((r) => r.name));
/** The opened layer's relations: content, by the application's declaration. */
const content = new Set<string>(registry.layer.relationNames);
/** The relations neither a learner's nor opened: the delivery levels' derived views that name no learner among them. */
const closed = new Set(relations.filter((r) => !r.learner && !content.has(r.name)).map((r) => r.name));
/** Each row scope, by its relation's name. */
const scopes = new Map(graderAccess.scopes.map((s) => [s.relation.name, s] as const));

/** A relation whose `person` is a plain text, not the learner type. */
const PlainPerson = g.relation("PlainPerson", { note: g.str.bytes(64), person: g.str.bytes(64) }, (r) => [r.person]);

/** The probe application's level with {@link PlainPerson} beside its own relations. */
const mistyped = {
  ...levelOver("probe_mistyped", [delivery], [PlainPerson], []),
  learner: delivery.learner,
};

/** The names a column of a learner goes by. */
const learnerNames = new Set(["child", "person", "learner"]);

/**
 * The composed chain's relations held to the learner type by tsc: a `child`, `person` or `learner` column of another
 * type in any of them is a type error here.
 */
const chainTyped: LearnerColumnsTyped<typeof delivery.relations, typeof ProbeLearner> = delivery.relations;

describe("the ledger's learner columns", () => {
  it("are every one of the root's learner type, in every relation of the composed chain", () => {
    const columns = Object.values(chainTyped).flatMap((value: unknown) =>
      typeof value === "object" && value !== null && "row" in value && "name" in value && typeof value.row === "object"
        ? Object.entries(value.row ?? {}).map(([attribute, field]: [string, unknown]) => ({
            column: `${String(value.name)}.${attribute}`,
            named: learnerNames.has(attribute),
            ty: typeof field === "object" && field !== null && "ty" in field ? JSON.stringify(field.ty) : "",
          }))
        : [],
    );
    const learnerTy = JSON.stringify(ProbeLearner.ty);
    assert.isAbove(columns.filter((c) => c.named).length, 0);
    assert.deepStrictEqual(
      columns.filter((c) => c.named && c.ty !== learnerTy).map((c) => c.column),
      [],
    );
  });
});

describe("the grader's row scopes", () => {
  it("scope every learner's relation to the session's learner, and no other", () => {
    assert.isAbove(learners.size, 0);
    assert.isAbove(content.size, 0);
    assert.deepStrictEqual(
      [...learners].filter((name) => scopes.get(name)?.tuples.kind !== "where"),
      [],
    );
    assert.deepStrictEqual(
      [...content].filter((name) => scopes.get(name)?.tuples.kind !== "all"),
      [],
    );
    assert.deepStrictEqual(
      graderAccess.scopes.filter((s) => (s.learners.length > 0) !== learners.has(s.relation.name)).map((s) => s.relation.name),
      [],
    );
  });

  it("reach no relation neither a learner's nor opened", () => {
    assert.isAbove(closed.size, 0);
    assert.deepStrictEqual(
      [...closed].filter((name) => scopes.has(name)),
      [],
    );
  });

  it("read the learner's mapping only at the session's own claim, and never write it", () => {
    const mapping = scopes.get("ClerkAccount");
    assert.deepStrictEqual(mapping?.learners, []);
    assert.strictEqual(mapping?.tuples.kind, "where");
  });

  it("scope a learner's column by its type, whatever it is called", () => {
    assert.deepStrictEqual(scopes.get("PupilNote")?.learners, ["pupil"]);
    assert.strictEqual(scopes.get("PupilNote")?.tuples.kind, "where");
  });

  it("refuse a column named as a learner's of another type, at the call's types and at the build", () => {
    /** The refusal tsc gives: a precisely typed level holding a plain-text `person`. Typed only, never run. */
    const typed = () =>
      graderAccessOf({
        connections: 1,
        // @ts-expect-error PlainPerson.person is a text, not the level's learner type.
        level: mistyped,
        opens: [],
        reads: [],
        slaMillis: 1_000,
        updates: [],
      });
    void typed;
    /** The refusal tsc gives a mapping whose learner column is not of the learner type. Typed only, never run. */
    const unmapped = () =>
      graderAccessOf({
        connections: 1,
        level: {
          ...app,
          learner: {
            ...learner,
            // @ts-expect-error The account's clerk is a text, not the level's learner type.
            columns: (a: typeof ClerkAccount.row) => [a.clerk, a.clerk] as const,
          },
        },
        opens: [],
        reads: [],
        slaMillis: 1_000,
        updates: [],
      });
    void unmapped;
    /** The same level with its record widened past its headings, which tsc cannot see into: the build throws. */
    const widened: { readonly layer: g.Layer<string>; readonly relations: object; readonly learner: typeof learner } =
      mistyped;
    assert.throws(
      () => graderAccessOf({ connections: 1, level: widened, opens: [], reads: [], slaMillis: 1_000, updates: [] }),
      /PlainPerson\.person[\s\S]*ProbeLearner/,
    );
  });

  it("refuse an opened layer that holds a learner's column, at the call's types and at the build", () => {
    /** The refusal tsc gives: the ledger's layer, which holds every learner's sittings. Typed only, never run. */
    const typed = () =>
      graderAccessOf({
        connections: 1,
        level: app,
        // @ts-expect-error The ledger's layer holds learner columns (TestSession.child among them).
        opens: [ledger.layer],
        reads: [],
        slaMillis: 1_000,
        updates: [],
      });
    void typed;
    /** The level with its relations widened past their headings, which tsc cannot see into: the build throws. */
    const widened: {
      readonly layer: g.Layer<string>;
      readonly relations: { readonly [N in keyof typeof app.relations]: unknown };
      readonly learner: typeof learner;
    } = app;
    assert.throws(
      () =>
        graderAccessOf({
          connections: 1,
          level: widened,
          opens: [ledger.layer],
          reads: [],
            slaMillis: 1_000,
          updates: [],
        }),
      /opened layer probe_ledger[\s\S]*ProbeLearner/,
    );
  });
});

// PENDING(N-GRANTS rows-only, Wed 16 Dec 18:00Z): the assertions below read the operations each policy grants (what
// it reads, inserts, updates or deletes), which grizzle derives from the served programs when its policies become rows
// only; they are deleted then with graderAccessOf's operation block, a hard cutover, and the row scopes' above remain.

/** Every name a lowering reached that a policy must not: another installation's declaration, a program parameter. */
const strays: Array<string> = [];
/** A lowering that names each declaration by its own name: enough to read a policy's relation and rule. */
const lower: Lower = {
  foreign: (root, decl) => {
    strays.push(`foreign ${root.name} ${decl.decl.name}`);

    return { layer: "", root: "" };
  },
  fresh: (base) => base,
  ref: (decl) => decl.decl.name,
  rows: (name) => {
    strays.push(`rows ${name}`);

    return { kind: "param", name };
  },
  spanned: (node) => node,
};

/** Each policy lowered: its relation and its rule, or the refusals that kept it from lowering. */
const lowered = graderAccess.policies.map((policy): LoweredPolicy | string => {
  const lowering = policy.decl.lowering;
  if (lowering.kind === "refused") {
    return policy.decl.refusals.map((r) => `${r.code} ${r.message}`).join("; ") || "refused";
  }
  const node = lowering.lower(lower);

  return node.kind === "policy" ? node.node : `lowered to ${node.kind}`;
});
const policies = lowered.filter((p): p is LoweredPolicy => typeof p !== "string");

/** The tuples a policy rule admits: its `using`, and its `check` where it has one. */
const tuplesOf = (rule: Rule): ReadonlyArray<RuleTuples> =>
  rule.kind === "read" || rule.kind === "delete"
    ? [rule.using]
    : rule.kind === "insert"
      ? [rule.check]
      : [rule.using, rule.check];

describe("the grader's policies", () => {
  it("lower, every one, and name nothing outside the level", () => {
    assert.deepStrictEqual(
      lowered.filter((p) => typeof p === "string"),
      [],
    );
    assert.deepStrictEqual(strays, []);
  });

  it("(a) read every learner's relation, scoped to the session's learner", () => {
    const read = new Set(policies.filter((p) => p.rule.kind === "read").map((p) => p.relation));
    assert.deepStrictEqual(
      [...learners].filter((name) => !read.has(name)),
      [],
    );
    const unscoped = policies.filter(
      (p) => learners.has(p.relation) && tuplesOf(p.rule).some((t) => t.kind !== "where"),
    );
    assert.deepStrictEqual(
      unscoped.map((p) => `${p.rule.kind} ${p.relation}`),
      [],
    );
  });

  it("(b) give no learner's relation all tuples", () => {
    const all = policies.filter((p) => learners.has(p.relation) && tuplesOf(p.rule).some((t) => t.kind === "all"));
    assert.deepStrictEqual(
      all.map((p) => `${p.rule.kind} ${p.relation}`),
      [],
    );
  });

  it("(c) write no relation without a learner", () => {
    const written = policies.filter(
      (p) => !learners.has(p.relation) && (p.rule.kind === "insert" || p.rule.kind === "update"),
    );
    assert.deepStrictEqual(
      written.map((p) => `${p.rule.kind} ${p.relation}`),
      [],
    );
  });

  it("(d) delete nothing", () => {
    assert.deepStrictEqual(
      policies.filter((p) => p.rule.kind === "delete").map((p) => p.relation),
      [],
    );
  });

  it("read every content relation at every attribute", () => {
    const read = new Map(policies.flatMap((p) => (p.rule.kind === "read" ? [[p.relation, p.rule] as const] : [])));
    assert.deepStrictEqual(
      [...content].filter((name) => !read.has(name)),
      [],
    );
    const narrowed = relations.flatMap(({ name }) => {
      const relation: unknown = Reflect.get(app.relations, name);
      const rule = read.get(name);
      const heading =
        typeof relation === "object" && relation !== null && "row" in relation && typeof relation.row === "object"
          ? Object.keys(relation.row ?? {})
          : [];

      return rule === undefined || rule.attributes.length === heading.length ? [] : [name];
    });
    assert.deepStrictEqual(narrowed, []);
  });
});
