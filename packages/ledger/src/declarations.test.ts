/**
 * Every level factory's `declarations` carry what its record reaches: over the real level chain an application composes
 * (qtiStoredOf → qtiOf → rubricsOf → registryOf → ledgerOf → itemSessionsOf, and deliveryOf over the ledger, with a
 * roster, under a probe root and a probe learner), each factory's returned record is walked at run time, and every
 * grizzle layer and reader (query, program, snapshot, flow) it holds must be in that factory's `declarations`, by
 * identity, its own layer among them. An application exports one array spreading every factory's `declarations` and
 * names no declaration on its own, and grizzle's descOf reaches a declaration only through a module's exports (GZ0105),
 * so a record value missing from the array is one the application's describe refuses. The queries an application reads
 * by name off a record (metis's `timedParts`, the traits' one `itemTraitsOf`, which pantry's uploader, the ledger's
 * publisher and Timeback's loader all read) are checked to be the same
 * object as the array's entry.
 *
 * The oracle is grizzle's own: a declaration value holds `decl`, whose `locus` is `layer` for a layer and `reads` for
 * every reader (`value.ts`'s `Locus`); relations, enumerations and the other members a layer lists are `member`, and
 * reach through the layer, so they are not required. No database.
 *
 * @module
 */
import * as gSchema from "@bjornpagen/grizzle/schema";
import { assert, describe, it } from "@effect/vitest";
import { rootLevel } from "@qti-pie/qti/level.schema.ts";
import { qtiOf } from "@qti-pie/qti/qti/schema.schema.ts";
import { qtiStoredOf } from "@qti-pie/qti/qti/stored.schema.ts";
import { deliveryOf } from "#ledger/delivery.schema.ts";
import { itemSessionsOf } from "#ledger/item-sessions.schema.ts";
import { learnerTypeOf, ledgerOf } from "#ledger/ledger.schema.ts";
import { registryOf } from "#ledger/registry/levels.schema.ts";
import { customOperators } from "#ledger/registry/operators.schema.ts";
import { rubricsOf } from "#ledger/rubrics.schema.ts";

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
/** A Clerk user's id, the stand-in's. */
const ClerkUser = gSchema.str.matchingWithin(gSchema.regexDotAll("^.+$"), 255);
/** The stand-in session: the verified Clerk user. */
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

const documents = qtiStoredOf("probe");
const traits = qtiOf("probe", documents);
const rubrics = rubricsOf("probe", traits);
const registry = registryOf("probe", rubrics, {
  catEngines: [{ engine: "probe-engine", hrefs: ["https://engine.invalid/cat"] }],
  graders: [grader],
  operators: customOperators,
});
const ledger = ledgerOf("probe", registry, learner);

/**
 * A learner type not declared by learnerTypeOf, metis's Text255 as a bare refinement (up to 1,020 UTF-8 bytes, past
 * the 803 the ledger's widest learner key leaves it): tsc refuses it at ledgerOf, since it lacks LearnerKeyFit's
 * mark. Its binding is otherwise whole, its mapping's learner column of its own type, so the mark is the one refusal.
 * Never called: the refusal is the type's.
 */
const BareLearner = gSchema.refinement("BareLearner", gSchema.str.matching(gSchema.regexDotAll("^.{1,255}$")));
const BareAccount = gSchema.relation("BareAccount", { clerk: ClerkUser, person: BareLearner }, (r) => [r.clerk]);
export const bareLearnerRefused = () =>
  ledgerOf("bare", registry, {
    ...learner,
    columns: (a: typeof BareAccount.row) => [a.clerk, a.person] as const,
    mapping: BareAccount,
    // @ts-expect-error a learner type lacking LearnerKeyFit's mark: declare it by learnerTypeOf
    type: BareLearner,
  });
const sessions = itemSessionsOf("probe", ledger);
const delivery = deliveryOf("probe", ledger);

/** A factory's result as the walk reads it: its own layer, its declarations, and the rest of its record. */
interface Factory {
  readonly name: string;
  readonly result: { readonly layer: unknown; readonly declarations: ReadonlyArray<unknown> };
}

/** Every factory of the chain, by name. */
const factories: ReadonlyArray<Factory> = [
  { name: "qtiStoredOf", result: documents },
  { name: "qtiOf", result: traits },
  { name: "rubricsOf", result: rubrics },
  { name: "registryOf", result: registry },
  { name: "ledgerOf", result: ledger },
  { name: "itemSessionsOf", result: sessions },
  { name: "deliveryOf", result: delivery },
];

/** A grizzle declaration value's `decl`, as far as the walk reads it: its name and its locus's kind. */
interface DeclView {
  readonly name: string;
  readonly kind: string;
}

/**
 * The `decl` of a grizzle declaration value, where `value` is one.
 *
 * @param value - Any record value.
 * @returns Its declaration's name and locus kind, or undefined where it is no declaration value.
 */
const declOf = (value: unknown): DeclView | undefined => {
  if (typeof value !== "object" || value === null || !("decl" in value)) {
    return undefined;
  }
  const decl: unknown = value.decl;
  if (typeof decl !== "object" || decl === null || !("locus" in decl) || !("name" in decl)) {
    return undefined;
  }
  const locus: unknown = decl.locus;

  return typeof locus === "object" && locus !== null && "kind" in locus && typeof locus.kind === "string"
    ? { kind: locus.kind, name: String(decl.name) }
    : undefined;
};

/**
 * Whether a value is a plain object or an array, the containers the walk recurses into: a grizzle value is neither
 * walked into nor counted unless it is a declaration value.
 *
 * @param value - Any record value.
 * @returns Whether to recurse into it.
 */
const isContainer = (value: unknown): value is object => {
  if (Array.isArray(value)) {
    return true;
  }
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const proto: unknown = Object.getPrototypeOf(value);

  return proto === Object.prototype || proto === null;
};

/**
 * Every layer and reader a record holds, each with the path it was found at: the record's values but `declarations`,
 * recursing into plain objects and arrays, never into a grizzle value.
 *
 * @param record - A factory's result.
 * @returns Each declaration value found, its path and its declaration.
 */
const reachedOf = (
  record: object,
): ReadonlyArray<{ readonly path: string; readonly value: unknown; readonly decl: DeclView }> => {
  const found: Array<{ readonly path: string; readonly value: unknown; readonly decl: DeclView }> = [];
  const seen = new Set<unknown>();
  const walk = (value: unknown, path: string): void => {
    if (seen.has(value)) {
      return;
    }
    seen.add(value);
    const decl = declOf(value);
    if (decl !== undefined) {
      if (decl.kind === "layer" || decl.kind === "reads") {
        found.push({ decl, path, value });
      }
      return;
    }
    if (isContainer(value)) {
      for (const [key, inner] of Object.entries(value)) {
        walk(inner, `${path}.${key}`);
      }
    }
  };
  for (const [key, value] of Object.entries(record)) {
    if (key !== "declarations") {
      walk(value, key);
    }
  }

  return found;
};

/** The names an application reads off a record, by factory and the path it reads, with the declaration's name. */
const consumerReads: ReadonlyArray<{
  readonly factory: string;
  readonly path: string;
  readonly value: unknown;
  readonly declarations: ReadonlyArray<unknown>;
  readonly name: string;
}> = [
  {
    declarations: delivery.declarations,
    factory: "deliveryOf",
    name: "timedParts",
    path: "timedParts",
    value: delivery.timedParts,
  },
  {
    declarations: traits.declarations,
    factory: "qtiOf",
    name: "itemTraitsOf",
    path: "itemTraitsOf",
    value: traits.itemTraitsOf,
  },
];

describe("every level factory's declarations", () => {
  it("hold every layer and reader its record reaches", () => {
    const missing = factories.flatMap(({ name, result }) => {
      const declared = new Set(result.declarations);
      const absent = reachedOf(result).filter((r) => !declared.has(r.value));

      return absent.length === 0
        ? []
        : [`${name}: missing from declarations: ${absent.map((r) => `${r.decl.name} (at ${r.path})`).join(", ")}`];
    });
    assert.isAbove(reachedOf(delivery).length, 1);
    assert.deepStrictEqual(missing, []);
  });

  it("hold the factory's own layer", () => {
    const missing = factories.flatMap(({ name, result }) =>
      result.declarations.includes(result.layer)
        ? []
        : [`${name}: missing from declarations: its own layer ${declOf(result.layer)?.name ?? "(none)"}`],
    );
    assert.deepStrictEqual(missing, []);
  });

  it("hold every query an application reads by name, as the same object the record carries", () => {
    const wrong = consumerReads.flatMap(({ declarations, factory, name, path, value }) =>
      declOf(value)?.name === name && declarations.includes(value)
        ? []
        : [`${factory}: ${path} is not the declarations' ${name}`],
    );
    assert.deepStrictEqual(wrong, []);
  });
});
