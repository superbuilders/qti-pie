/**
 * No term of the ledger chain mixes a stamped instant with a microsecond: over the real level chain
 * an application composes (qtiStoredOf → qtiOf → rubricsOf → registryOf → ledgerOf →
 * itemSessionsOf, and deliveryOf over the ledger, under a probe root and a probe learner, as
 * `law-names.test.ts` builds it), every declaration is lowered as grizzle's descOf lowers it. Each
 * scalar operand's type is resolved through the columns, bound queries and derived heads it reads.
 * No operand group may hold both a `timestamp` and an integer or numeric value, nor a refinement of
 * one. The groups are a `greatest`, `least`, `add`, `sub`, `mul` or `div`, a comparison, a
 * `between`, a `cond`'s two arms, an atom's binding of a column, and a union's arms at one head
 * attribute. An instant takes no arithmetic at all: grizzle's `add`, `sub`, `mul` and `div` are
 * of numbers, so an instant under one, beside an untyped literal too, is a microsecond it was
 * never read as.
 *
 * A `timestamp` column is a reading of the database's clock (a transaction time: an operator's
 * evaluation), and the ledger's clocks are int8 microseconds since the Unix epoch, a child's
 * history among them (`Instant`, the stamps of `learnerUnit`'s clock: a moment, a part's end, a
 * snapshot), so one meets the other only as `epochMicros(instant)`. grizzle refuses each mix:
 * GZ0225 ("no greatest takes (timestamp, int8)") and GZ0205. tsc refuses most mixes too, though not
 * a union whose arms disagree. Behind a derived relation's inferred head at grizzle next
 * `c34f4be5`, the refusal became an internal compiler error that hid every other refusal
 * (docs/grizzle-findings.md). This walk needs no engine and no typecheck, so it holds the class on
 * its own.
 *
 * The oracle is the description's own types: base and imported attributes as declared, a derived
 * relation's or a bound query's attribute as its first arm projects it, and casts and `epochMicros`
 * as typed. It reads no relation parameter's row and no update program, and nothing descOf refuses
 * to lower at the pin. No database and no engine.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import { assert, describe, it } from "@effect/vitest";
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
 * The probe application's learner type: printable ASCII of 1 to 255 characters, as
 * `law-names.test.ts` declares it.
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
 * The stand-in's access level, a root below the ledger.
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
 * How a member lowers into its description.
 */
type Lowering = g.Member["decl"]["lowering"];
/**
 * What descOf hands a lowering: the references it resolves.
 */
type Lower = Parameters<Extract<Lowering, { readonly kind: "lowers" }>["lower"]>[0];
/**
 * A declaration as a lowering reaches it.
 */
type Reached = Parameters<Lower["ref"]>[0];
/**
 * A node of the lowered description, read structurally.
 */
type Node = Readonly<Record<string, unknown>>;

/**
 * Whether a value of the description is a node (an object, not a list).
 *
 * @param v - Any value of the description.
 * @returns Whether it is a node.
 */
const isNode = (v: unknown): v is Node => typeof v === "object" && v !== null && !Array.isArray(v);

/**
 * Read a node's member as a node.
 *
 * @param n - The node.
 * @param key - The member.
 * @returns It, or undefined where it is no node.
 */
const nodeAt = (n: Node | undefined, key: string): Node | undefined => {
  const v = n?.[key];

  return isNode(v) ? v : undefined;
};

/**
 * Read a node's member as a list of nodes.
 *
 * @param n - The node.
 * @param key - The member.
 * @returns Its nodes, none where it is no list.
 */
const nodesAt = (n: Node | undefined, key: string): ReadonlyArray<Node> => {
  const v = n?.[key];

  return Array.isArray(v) ? v.filter(isNode) : [];
};

/**
 * Read a node's member as text.
 *
 * @param n - The node.
 * @param key - The member.
 * @returns Its text, or the empty text.
 */
const textAt = (n: Node | undefined, key: string): string => {
  const v = n?.[key];

  return typeof v === "string" ? v : "";
};

/**
 * Every declaration the chain reaches, lowered: each layer's members and each declaration they
 * refer to, once by kind and name. A declaration whose lowering is refused (descOf's own refusal at
 * the pin) contributes nothing. The queue grows while it is walked, as lowering reaches further
 * declarations; an array's iterator reads its length at each step, so every one is lowered.
 */
const lowered: ReadonlyArray<{ readonly kind: string; readonly node: Node }> = (() => {
  const seen = new Set<string>();
  const queue: Array<Reached> = [];
  const lower: Lower = {
    foreign: () => ({ layer: "", root: "" }),
    fresh: (base) => base,
    recipients: () => [{ installation: "", principal: "" }],
    ref: (decl) => {
      const key = `${decl.decl.kind}:${decl.decl.name}`;
      if (!seen.has(key)) {
        seen.add(key);
        queue.push(decl);
      }

      return decl.decl.name;
    },
    rows: (name) => ({ kind: "param", name }),
    spanned: (node) => node,
  };
  const layers = new Set<string>();
  const walk = (info: g.Layer<string>["info"]): void => {
    if (layers.has(info.name)) {
      return;
    }
    layers.add(info.name);
    info.bases.forEach(walk);
    info.members.forEach((m) => lower.ref(m));
  };
  for (const d of [...sessions.declarations, ...delivery.declarations]) {
    if ("info" in d) {
      walk(d.info);
    } else {
      lower.ref(d);
    }
  }
  const out: Array<{ readonly kind: string; readonly node: Node }> = [];
  for (const reached of queue) {
    const { lowering } = reached.decl;
    if (lowering.kind !== "lowers") {
      continue;
    }
    const l = lowering.lower(lower);
    if (isNode(l.node)) {
      out.push({ kind: l.kind, node: l.node });
    }
  }

  return out;
})();

/**
 * The lowered declarations of one kind, by name.
 *
 * @param kind - The kind.
 * @returns Each one's node by its name.
 */
const byName = (kind: string): ReadonlyMap<string, Node> =>
  new Map(
    lowered.flatMap((l) => (l.kind === kind ? [[textAt(l.node, "name"), l.node] as const] : [])),
  );

const relations = byName("relation");
const queries = byName("query");
const refinements = byName("refinement");

/**
 * The most declarations one type's resolution unfolds: every relation, query and refinement once,
 * past which a cycle answers no type.
 */
const fuel = relations.size + queries.size + refinements.size;

/**
 * What a scalar is for this law: a stamped instant, a number (an integer, a natural or a numeric,
 * so a microsecond), or anything else.
 */
type Unit = "instant" | "number" | "other";

/**
 * The unit of each scalar kind the description spells by its kind; a refinement is its base's, and
 * `inferred` is none.
 */
const unitOfKind: Readonly<Record<string, Unit>> = {
  int4: "number",
  int8: "number",
  natural: "number",
  numeric: "number",
  timestamp: "instant",
};

/**
 * The unit of a described type, through refinements to their base.
 *
 * @param type - A described type.
 * @returns Its unit, or undefined for none or a type the description infers.
 */
const unitOfType = (type: Node | undefined): Unit | undefined => {
  let t = type;
  for (let left = fuel; textAt(t, "kind") === "refinement" && left > 0; left -= 1) {
    t = nodeAt(refinements.get(textAt(t, "name")), "base");
  }
  const kind = textAt(t, "kind");

  return kind === "" || kind === "inferred" || kind === "refinement"
    ? undefined
    : (unitOfKind[kind] ?? "other");
};

/**
 * The atoms a term's attributes are read from, the relation a tuple constraint's fields are its
 * own, and the declarations left to unfold.
 */
interface Scope {
  readonly atoms: ReadonlyArray<Node>;
  readonly fields: string;
  readonly fuel: number;
}

/**
 * The type a source's attribute holds: a base or imported relation's as declared, a derived
 * relation's as stated or, inferred, as its first arm projects it, a bound query's as its first arm
 * projects it.
 *
 * @param source - An atom's source.
 * @param attribute - The attribute.
 * @param left - The declarations left to unfold.
 * @returns Its described type, or undefined where it is not read here.
 */
const typeOfColumn = (
  source: Node | undefined,
  attribute: string,
  left: number,
): Node | undefined => {
  if (left <= 0) {
    return undefined;
  }
  const name = textAt(source, "name");
  if (textAt(source, "kind") === "query") {
    return projected(nodeAt(queries.get(name), "body"), attribute, left - 1);
  }
  if (textAt(source, "kind") !== "relation") {
    return undefined;
  }
  const definition = nodeAt(relations.get(name), "definition");
  const stated = [...nodesAt(definition, "attributes"), ...nodesAt(definition, "heading")].find(
    (a) => textAt(a, "name") === attribute,
  );
  const type = nodeAt(stated, "type");

  return textAt(type, "kind") === "inferred"
    ? projected(nodeAt(definition, "body"), attribute, left - 1)
    : type;
};

/**
 * The type a rules body's first arm projects at a head attribute.
 *
 * @param body - A derived relation's or a query's body.
 * @param attribute - The head attribute.
 * @param left - The declarations left to unfold.
 * @returns Its type, or undefined.
 */
const projected = (body: Node | undefined, attribute: string, left: number): Node | undefined => {
  const arm = nodesAt(body, "arms")[0];
  const head = nodeAt(
    nodesAt(arm, "projection").find((p) => textAt(p, "name") === attribute),
    "head",
  );

  return typeOfHead(head, { atoms: nodesAt(arm, "atoms"), fields: "", fuel: left });
};

/**
 * The type of a projection's head: a term's, a count's (int8) or an aggregate's argument's.
 *
 * @param head - The head.
 * @param scope - Its arm's atoms.
 * @returns Its type, or undefined.
 */
const typeOfHead = (head: Node | undefined, scope: Scope): Node | undefined => {
  const kind = textAt(head, "kind");
  if (kind === "count") {
    return { kind: "int8" };
  }

  return typeOf(nodeAt(head, kind === "aggregate" ? "arg" : "value"), scope);
};

/**
 * The type of a computation by its function, from its arguments' types: `epochMicros` and
 * `epochMillis` an int8, a range bound its range's endpoint, an arithmetic or an extremum its first
 * typed operand. Any other function's is no number and no instant.
 */
const typeOfCompute: Readonly<
  Record<string, (args: ReadonlyArray<Node | undefined>) => Node | undefined>
> = {
  add: (args) => args.find((t) => t !== undefined),
  div: (args) => args.find((t) => t !== undefined),
  epochMicros: () => ({ kind: "int8" }),
  epochMillis: () => ({ kind: "int8" }),
  greatest: (args) => args.find((t) => t !== undefined),
  least: (args) => args.find((t) => t !== undefined),
  lower: (args) => nodeAt(args[0], "endpoint"),
  mul: (args) => args.find((t) => t !== undefined),
  sub: (args) => args.find((t) => t !== undefined),
  upper: (args) => nodeAt(args[0], "endpoint"),
};

/**
 * The type of a scalar term by its kind, where its own operands decide it: an attribute's column, a
 * field of the constraint's relation, a cast's target, a typed literal's type, a `cond`'s arm and a
 * computation's. An untyped literal, a parameter, a claim and any other term fit any type here.
 */
const typeOfTerm: Readonly<Record<string, (term: Node, scope: Scope) => Node | undefined>> = {
  attribute: (term, scope) =>
    typeOfColumn(
      nodeAt(scope.atoms[Number(term["atom"])], "source"),
      textAt(term, "attribute"),
      scope.fuel,
    ),
  cast: (term) => nodeAt(term, "to"),
  compute: (term, scope) => {
    const of = typeOfCompute[textAt(term, "fn")];

    return of === undefined
      ? { kind: "other" }
      : of(nodesAt(term, "args").map((a) => typeOf(a, scope)));
  },
  cond: (term, scope) =>
    typeOf(nodeAt(term, "whenTrue"), scope) ?? typeOf(nodeAt(term, "whenFalse"), scope),
  field: (term, scope) =>
    scope.fields === ""
      ? undefined
      : typeOfColumn(
          { kind: "relation", name: scope.fields },
          textAt(term, "attribute"),
          scope.fuel,
        ),
  literal: (term) => {
    const value = nodeAt(term, "value");

    return textAt(value, "kind") === "typed" ? nodeAt(value, "type") : undefined;
  },
};

/**
 * The described type of a scalar term.
 *
 * @param term - The term.
 * @param scope - The atoms or relation it reads.
 * @returns Its type, or undefined.
 */
const typeOf = (term: Node | undefined, scope: Scope): Node | undefined => {
  const of = term === undefined ? undefined : typeOfTerm[textAt(term, "kind")];

  return term === undefined || of === undefined ? undefined : of(term, scope);
};

/**
 * Whether a group of operand units mixes an instant with a number.
 *
 * @param units - The operands' units.
 * @returns Whether both stand among them.
 */
const mixes = (units: ReadonlyArray<Unit | undefined>): boolean =>
  units.includes("instant") && units.includes("number");

/**
 * The functions of numbers alone, which take no instant.
 */
const arithmetic: ReadonlySet<string> = new Set(["add", "sub", "mul", "div"]);

/**
 * The operand groups a node of each kind holds, each named for the report: an arithmetic's or an
 * extremum's arguments, a comparison's sides, a `between`'s three and a `cond`'s two arms.
 */
const groupsOf: Readonly<
  Record<string, (n: Node) => ReadonlyArray<readonly [string, ReadonlyArray<Node | undefined>]>>
> = {
  between: (n) => [["between", [nodeAt(n, "arg"), nodeAt(n, "low"), nodeAt(n, "high")]]],
  compare: (n) => [[textAt(n, "op"), [nodeAt(n, "left"), nodeAt(n, "right")]]],
  compute: (n) =>
    ["greatest", "least", "add", "sub", "mul", "div"].includes(textAt(n, "fn"))
      ? [[textAt(n, "fn"), nodesAt(n, "args")]]
      : [],
  cond: (n) => [["cond", [nodeAt(n, "whenTrue"), nodeAt(n, "whenFalse")]]],
};

/**
 * Every mixed operand group under a node, each as its declaration, its place and its operands'
 * units: each term of a rules arm read over that arm's atoms (a nested arm over its own), each
 * tuple constraint's predicate over its relation's fields, and each atom's bindings against the
 * column they bind.
 *
 * @param n - A node of the description.
 * @param scope - The atoms or relation in scope.
 * @param at - Where the node stands.
 * @returns The mixes under it.
 */
const mixesUnder = (n: unknown, scope: Scope, at: string): ReadonlyArray<string> => {
  if (Array.isArray(n)) {
    return n.flatMap((x, i) => mixesUnder(x, scope, `${at}[${i}]`));
  }
  if (!isNode(n)) {
    return [];
  }
  const inner: Scope =
    Array.isArray(n["atoms"]) && Array.isArray(n["projection"])
      ? { atoms: nodesAt(n, "atoms"), fields: "", fuel }
      : textAt(n, "kind") === "tuple"
        ? { atoms: [], fields: textAt(n, "relation"), fuel }
        : scope;
  const unit = (t: Node | undefined): Unit | undefined => unitOfType(typeOf(t, inner));
  const groups = groupsOf[textAt(n, "kind")]?.(n) ?? [];
  const source = nodeAt(n, "source");
  const bindings = nodesAt(n, "bindings").map(
    (b) =>
      [
        `binding ${textAt(source, "name")}.${textAt(b, "attribute")}`,
        [unitOfType(typeOfColumn(source, textAt(b, "attribute"), fuel)), unit(nodeAt(b, "value"))],
      ] as const,
  );
  const here = [
    ...groups.map(([what, operands]) => [what, operands.map(unit)] as const),
    ...(source === undefined ? [] : bindings),
  ].flatMap(([what, units]) =>
    mixes(units) || (arithmetic.has(what) && units.includes("instant"))
      ? [`${at} ${what}: ${units.map((u) => u ?? "?").join(", ")}`]
      : [],
  );

  return [...here, ...Object.entries(n).flatMap(([k, v]) => mixesUnder(v, inner, `${at}.${k}`))];
};

/**
 * Every head attribute of a union of rules whose arms project it at mixed units.
 *
 * @param name - The declaration.
 * @param body - Its body.
 * @returns The mixes.
 */
const armMixes = (name: string, body: Node | undefined): ReadonlyArray<string> => {
  const arms = nodesAt(body, "arms");
  const attributes = new Set(
    arms.flatMap((a) => nodesAt(a, "projection").map((p) => textAt(p, "name"))),
  );

  return [...attributes].flatMap((attribute) => {
    const units = arms.map((arm) =>
      unitOfType(
        typeOfHead(
          nodeAt(
            nodesAt(arm, "projection").find((p) => textAt(p, "name") === attribute),
            "head",
          ),
          {
            atoms: nodesAt(arm, "atoms"),
            fields: "",
            fuel,
          },
        ),
      ),
    );

    return mixes(units)
      ? [`${name} arms at ${attribute}: ${units.map((u) => u ?? "?").join(", ")}`]
      : [];
  });
};

/**
 * Every mix in the chain's relations, queries and constraints, each by its declaration and place.
 */
const found: ReadonlyArray<string> = lowered.flatMap(({ kind, node }) => {
  if (kind !== "relation" && kind !== "query" && kind !== "constraint") {
    return [];
  }
  const name = `${kind} ${textAt(node, "name")}`;
  const body = kind === "query" ? nodeAt(node, "body") : nodeAt(nodeAt(node, "definition"), "body");

  return [...mixesUnder(node, { atoms: [], fields: "", fuel }, name), ...armMixes(name, body)];
});

describe("the ledger chain's instants", () => {
  it("are read off a chain that holds a stamped instant and the rules reading it", () => {
    assert.strictEqual(
      unitOfType(typeOfColumn({ kind: "relation", name: "OperatorEvaluation" }, "evaluated", fuel)),
      "instant",
    );
    assert.strictEqual(
      unitOfType(typeOfColumn({ kind: "relation", name: "TestPresented" }, "at", fuel)),
      "number",
    );
    assert.strictEqual(
      unitOfType(typeOfColumn({ kind: "relation", name: "PartEnd" }, "reach", fuel)),
      "number",
    );
    assert.isTrue(
      queries.has("presentPieces") && queries.has("partStarts") && queries.has("partStops"),
    );
  });

  it("meet a microsecond only as its epochMicros", () => {
    assert.deepStrictEqual(found, []);
  });
});
