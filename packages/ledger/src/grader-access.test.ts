/**
 * The grader's isolation, as its policies state it (`#ledger/grader-access.schema.ts`): over the real level chain an
 * application composes (qtiStoredOf → qtiOf → rubricsOf → registryOf → ledgerOf → deliveryOf, with a roster, under a
 * probe root), with a stand-in Session and ClerkAccount above it, every relation holding a learner's data is reached
 * only at the session's own learner's tuples, no relation without a learner is ever written, and nothing is deleted.
 *
 * The oracle is the lowered policies themselves, the description grizzle's engine emits RLS and grants from, read
 * against each relation's heading: a learner's relation is one whose heading names `child` or `person`. No database.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import { assert, describe, it } from "@effect/vitest";
import { levelOver } from "@qti-pie/qti/level.schema.ts";
import { qtiOf } from "@qti-pie/qti/qti/schema.schema.ts";
import { qtiStoredOf } from "@qti-pie/qti/qti/stored.schema.ts";
import { deliveryOf } from "#ledger/delivery.schema.ts";
import { graderAccessOf } from "#ledger/grader-access.schema.ts";
import { LearnerId } from "#ledger/keys.schema.ts";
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

const documents = qtiStoredOf("probe");
const traits = qtiOf("probe", documents);
const rubrics = rubricsOf("probe", traits);
const registry = registryOf("probe", rubrics, {
  catEngines: [{ engine: "probe-engine", hrefs: ["https://engine.invalid/cat"] }],
  graders: [grader],
  operators: customOperators,
});
const ledger = ledgerOf("probe", registry);
const delivery = deliveryOf("probe", ledger);

/** A Clerk user's id, the stand-in's. */
const ClerkUser = g.str.matchingWithin(g.regexDotAll("^.+$"), 255);
/** The stand-in session: the verified Clerk user. */
const Session = g.claims("Session", { sub: ClerkUser }, g.fromToken);
/** The stand-in account: a Clerk user beside the learner they sign in as. */
const ClerkAccount = g.relation("ClerkAccount", { clerk: ClerkUser, person: LearnerId }, (r) => [r.clerk]);
/** The stand-in application's top level, over delivery. */
const app = levelOver("probe_app", [delivery], [ClerkAccount], [Session]);
/** One tiny program: the learner a Clerk user signs in as. */
const personOf = g
  .query("personOf", app.layer)
  .params({ clerk: ClerkUser })
  .rule((r, p) => {
    const { a } = r.vars({ a: ClerkAccount });

    return r.atom(ClerkAccount, { clerk: p.clerk, person: a.person }).project({ person: a.person });
  });

const access = graderAccessOf({
  account: ClerkAccount,
  connections: 1,
  learners: ["child", "person"],
  level: app,
  reads: [personOf],
  session: Session,
  slaMillis: 1_000,
  updates: [],
});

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
const lowered = access.policies.map((policy): LoweredPolicy | string => {
  const lowering = policy.decl.lowering;
  if (lowering.kind === "refused") {
    return policy.decl.refusals.map((r) => `${r.code} ${r.message}`).join("; ") || "refused";
  }
  const node = lowering.lower(lower);

  return node.kind === "policy" ? node.node : `lowered to ${node.kind}`;
});
const policies = lowered.filter((p): p is LoweredPolicy => typeof p !== "string");

/** Every relation of the level the grader is built over (delivery and the account above it), by whether its heading names a learner. */
const relations = Object.values(app.relations).flatMap((value) =>
  typeof value === "object" && value !== null && "row" in value && "name" in value && typeof value.name === "string"
    ? [
        {
          learner:
            typeof value.row === "object" && value.row !== null && ("child" in value.row || "person" in value.row),
          name: value.name,
        },
      ]
    : [],
);
const learners = new Set(relations.filter((r) => r.learner).map((r) => r.name));
const content = new Set(relations.filter((r) => !r.learner).map((r) => r.name));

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
    assert.isAbove(learners.size, 0);
    assert.isAbove(content.size, 0);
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
    const all = policies.filter(
      (p) => learners.has(p.relation) && tuplesOf(p.rule).some((t) => t.kind === "all"),
    );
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
    const read = new Map(
      policies.flatMap((p) => (p.rule.kind === "read" ? [[p.relation, p.rule] as const] : [])),
    );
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
