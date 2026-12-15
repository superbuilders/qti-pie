/**
 * Every law's name fits PostgreSQL and is its installation's alone: over the real level chain an
 * application composes (qtiStoredOf → qtiOf → rubricsOf → registryOf → ledgerOf → itemSessionsOf,
 * and deliveryOf over the ledger, under a probe root and a probe learner, as `declarations.test.ts`
 * builds it), every constraint each layer lists is lowered as grizzle's descOf lowers it, and its
 * name and the names grizzle derives from it are held to PostgreSQL's NAMEDATALEN.
 *
 * The oracle is grizzle's compiler at the harness's pin (5aedc70d), which refuses a name breaking
 * its naming rule (GZ0111), a name past 63 bytes (GZ0106) and a name whose derived PostgreSQL name
 * passes 63 bytes (GZ0112), never truncating or hashing one. What it derives from a constraint's
 * name, by its source:
 *
 * - Every key, a declared key or one over selected rows, names its relation's UNIQUE index
 *   `<Relation>__<name>__key` (`compiler/ddl/src/Grizzle/Ddl/ConstraintName.idr` uniqueIdent and
 *   partialKeyIdent, checked as GZ0112 by `compiler/ir/src/Grizzle/Check/Catalogue.idr`
 *   nameRefusals);
 * - An inclusion dependency between two plain sides (no `where`, attribute terms alone) of
 *   insert-only relations whose target holds its parent's primary key or a declared key without
 *   being exactly one names the UNIQUE its native FOREIGN KEY needs on the parent,
 *   `<Parent>__<name>__key`, where it is the first reference onto those columns (`Catalogue.idr`
 *   nativeInclusion and referencesOnto, `compiler/ir/src/Grizzle/Check/Schema/Keys.idr` uniquesOf
 *   and uniqueName); which reference is first is the compiler's order, so every one that may be is
 *   held to it;
 * - A foreign key and a tuple constraint's CHECK are named by the constraint's name alone
 *   (`ConstraintName.idr` foreignKeyIdent and tupleCheckIdent).
 *
 * A description names each declaration once per kind (`desc.ts` Schema), so two constraints of one
 * installation never share a name. Two installations are checked: qti's own (its stored and traits
 * layers) and the ledger chain's (every layer the sessions and delivery levels reach). No database
 * and no engine. The naming rule these bounds hold is stated at
 * `@qti-pie/qti/qti/law-entries.schema.ts` (`declared`).
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { rootLevel } from "@qti-pie/qti/level.schema.ts";
import { qtiOf } from "@qti-pie/qti/qti/schema.schema.ts";
import { qtiStoredOf } from "@qti-pie/qti/qti/stored.schema.ts";
import { deliveryOf } from "#ledger/delivery.schema.ts";
import { itemSessionsOf } from "#ledger/item-sessions.schema.ts";
import { ledgerOf } from "#ledger/ledger.schema.ts";
import { registryOf } from "#ledger/registry/levels.schema.ts";
import { customOperators } from "#ledger/registry/operators.schema.ts";
import { rubricsOf } from "#ledger/rubrics.schema.ts";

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
 * The probe application's learner type, declared as an application's is, metis's TimebackUser
 * exactly: printable ASCII of 1 to 255 characters (a OneRoster sourcedId), within the ledger's key
 * bound.
 */
const ProbeLearner = g.refinement(
  "ProbeLearner",
  g.str.matchingWithin(g.regex("^[\\x20-\\x7E]{1,255}$"), 255),
);
/**
 * A Clerk user's id, the stand-in's.
 */
const ClerkUser = g.str.matchingWithin(g.regexDotAll("^.+$"), 255);
/**
 * The stand-in session: the verified Clerk user.
 */
const Session = g.claims("Session", { sub: ClerkUser }, g.fromToken);
/**
 * The stand-in account: a Clerk user beside the learner they sign in as.
 */
const ClerkAccount = g.relation("ClerkAccount", { clerk: ClerkUser, person: ProbeLearner }, (r) => [
  r.clerk,
]);
/**
 * The stand-in's access level, a root below the ledger as metis's Access and Auth layers are.
 */
const access = rootLevel("probe_access", [ClerkAccount], [Session]);
/**
 * The stand-in's learner: its type, and the session's `sub` through the account to its `person`.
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
const sessions = itemSessionsOf("probe", ledger);
const delivery = deliveryOf("probe", ledger);

/**
 * PostgreSQL's NAMEDATALEN less its terminator: the most bytes of a name it keeps.
 */
const nameBytes = 63;

/**
 * A layer's own description: its name, its bases, and the members it lists.
 */
type SchemaInfo = g.Layer<string>["info"];
/**
 * How a member lowers into its description.
 */
type Lowering = g.Member["decl"]["lowering"];
/**
 * What descOf hands a lowering: the references it resolves.
 */
type Lower = Parameters<Extract<Lowering, { readonly kind: "lowers" }>["lower"]>[0];
/**
 * A constraint's rule, as its lowered description states it.
 */
type Rule = Extract<
  ReturnType<Extract<Lowering, { readonly kind: "lowers" }>["lower"]>,
  { readonly kind: "constraint" }
>["node"]["rule"];

/**
 * The lowering context the walk hands each constraint: a declaration is named by its name, as
 * descOf names one it reaches; nothing here reads another installation, a program's rows or a let.
 */
const lower: Lower = {
  foreign: () => ({ layer: "", root: "" }),
  fresh: (base) => base,
  recipients: () => [{ installation: "", principal: "" }],
  ref: (decl) => decl.decl.name,
  rows: (name) => ({ kind: "param", name }),
  spanned: (node) => node,
};

/**
 * One constraint of an installation: its name and its rule.
 */
interface Law {
  readonly name: string;
  readonly rule: Rule;
}

/**
 * A relation the parent-UNIQUE derivation reads: its mode and its primary key's attributes.
 */
interface RelationView {
  readonly mode: string;
  readonly key: ReadonlyArray<string>;
}

/**
 * An installation's constraints and relations, every layer its tops reach each once.
 */
interface Installation {
  readonly name: string;
  readonly laws: ReadonlyArray<Law>;
  readonly relations: ReadonlyMap<string, RelationView>;
}

/**
 * The relation view of a member, where it is a relation (a value carrying its mode and key).
 *
 * @param member - A layer's member.
 * @returns Its mode and key, or undefined.
 */
const relationOf = (member: g.Member): RelationView | undefined =>
  "mode" in member &&
  typeof member.mode === "string" &&
  "key" in member &&
  Array.isArray(member.key)
    ? { key: member.key.map(String), mode: member.mode }
    : undefined;

/**
 * Every constraint and relation the layers reach from `tops`, each layer once.
 *
 * @param name - The installation's name, for messages.
 * @param tops - Its top layers.
 * @returns The installation.
 */
const installationOf = (name: string, tops: ReadonlyArray<SchemaInfo>): Installation => {
  const seen = new Set<string>();
  const laws: Array<Law> = [];
  const relations = new Map<string, RelationView>();
  const walk = (info: SchemaInfo): void => {
    if (seen.has(info.name)) {
      return;
    }
    seen.add(info.name);
    info.bases.forEach(walk);
    for (const member of info.members) {
      const relation = relationOf(member);
      if (relation !== undefined) {
        relations.set(member.decl.name, relation);
      }
      const { lowering } = member.decl;
      if (member.decl.kind === "constraint") {
        assert.strictEqual(
          lowering.kind,
          "lowers",
          `${info.name}'s ${member.decl.name} is refused`,
        );
        const lowered = lowering.kind === "lowers" ? lowering.lower(lower) : undefined;
        if (lowered?.kind === "constraint") {
          laws.push({ name: lowered.node.name, rule: lowered.node.rule });
        }
      }
    }
  };
  tops.forEach(walk);

  return { laws, name, relations };
};

/**
 * The names grizzle derives from a law's name, each `[derived, what]`.
 *
 * @param law - The law.
 * @param installation - Its installation, whose relations and keys the parent-UNIQUE derivation
 *   reads.
 * @returns The derived names.
 */
const derivedOf = (
  law: Law,
  installation: Installation,
): ReadonlyArray<readonly [string, string]> => {
  const { rule } = law;
  if (rule.kind === "key") {
    return [[`${rule.side.relation}__${law.name}__key`, "its UNIQUE index"]];
  }
  if (rule.kind !== "inclusion") {
    return [];
  }
  const { from, to } = rule;
  const child = installation.relations.get(from.relation);
  const parent = installation.relations.get(to.relation);
  const plain = [from, to].every(
    (side) => side.where.length === 0 && side.terms.every((t) => t.kind === "attribute"),
  );
  if (!plain || child?.mode !== "insertOnly" || parent?.mode !== "insertOnly") {
    return [];
  }
  const same = (a: ReadonlySet<string>, b: ReadonlySet<string>): boolean =>
    a.size === b.size && [...a].every((x) => b.has(x));
  const within = (a: ReadonlySet<string>, b: ReadonlySet<string>): boolean =>
    [...a].every((x) => b.has(x));
  const target = new Set(to.terms.map((t) => t.attribute));
  const primary = new Set(parent.key);
  const declared = installation.laws.flatMap((l) =>
    l.rule.kind === "key" && l.rule.side.relation === to.relation && l.rule.side.where.length === 0
      ? [new Set(l.rule.side.terms.map((t) => t.attribute))]
      : [],
  );
  const holdsKey = within(primary, target) || declared.some((k) => within(k, target));
  const isKey = same(primary, target) || declared.some((k) => same(k, target));

  return holdsKey && !isKey
    ? [[`${to.relation}__${law.name}__key`, `${to.relation}'s UNIQUE for its native foreign key`]]
    : [];
};

/**
 * The two installations, qti's own and the ledger chain's.
 */
const installations: ReadonlyArray<Installation> = [
  installationOf("qti", [traits.layer.info]),
  installationOf("ledger chain", [sessions.layer.info, delivery.layer.info]),
];

/**
 * Grizzle's one naming rule's characters (`compiler/core/src/Grizzle/UserName.idr` nameRule,
 * refused as GZ0111): an ASCII letter, then letters and digits, each underscore between two of
 * them, never doubled or last.
 */
const nameRule = regex("^[A-Za-z][A-Za-z0-9]*(?:_[A-Za-z0-9]+)*$");

/**
 * UTF-8 bytes of a name, as PostgreSQL counts them.
 */
const bytes = (name: string): number => new TextEncoder().encode(name).length;

describe("every law's name", () => {
  it("is read off a chain that holds laws", () => {
    assert.deepStrictEqual(
      installations.filter(({ laws }) => laws.length === 0).map(({ name }) => name),
      [],
    );
  });

  it("follows grizzle's naming rule", () => {
    const broken = installations.flatMap(({ laws, name }) =>
      laws.filter((l) => !nameRule.test(l.name)).map((l) => `${name}: ${l.name}`),
    );
    assert.deepStrictEqual(broken, []);
  });

  it("fits PostgreSQL's 63 bytes", () => {
    const long = installations.flatMap(({ laws, name }) =>
      laws
        .filter((l) => bytes(l.name) > nameBytes)
        .map((l) => `${name}: ${l.name} is ${bytes(l.name)} bytes`),
    );
    assert.deepStrictEqual(long, []);
  });

  it("leaves every name grizzle derives from it within PostgreSQL's 63 bytes", () => {
    const long = installations.flatMap((installation) =>
      installation.laws.flatMap((law) =>
        derivedOf(law, installation)
          .filter(([derived]) => bytes(derived) > nameBytes)
          .map(
            ([derived, what]) =>
              `${installation.name}: ${law.name}'s ${what} ${derived} is ${bytes(derived)} bytes`,
          ),
      ),
    );
    assert.deepStrictEqual(long, []);
  });

  it("is its installation's alone", () => {
    const shared = installations.flatMap(({ laws, name }) => {
      const counts = new Map<string, number>();
      for (const law of laws) {
        counts.set(law.name, (counts.get(law.name) ?? 0) + 1);
      }

      return [...counts]
        .filter(([, n]) => n > 1)
        .map(([law, n]) => `${name}: ${law} names ${n} laws`);
    });
    assert.deepStrictEqual(shared, []);
  });
});
