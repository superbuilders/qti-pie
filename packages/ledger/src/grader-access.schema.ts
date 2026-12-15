/**
 * The grader's access (Design R): the principal every ledger statement an application serves runs
 * under, and the login role that serves it. The programs are the application's (metis's delivery:
 * start, showItem, save, answer, catAnswer, pause, submit, beacon, and the sitting and grading
 * reads), so the application declares the login in its own schema module and this builder makes it
 * over the application's top level.
 *
 * Which rows the grader reaches is grizzle's (lane N-GRANTS, derived least privilege): the
 * principal states one scope and the layers it opens, and its privileges are what its served
 * programs touch.
 *
 * - Its scope, `g.scopeThrough`, is the application's learner binding (`#ledger/ledger.schema.ts`
 *   LearnerBinding, the level's `learner`): every base relation holding a column of the learner
 *   type is reached only where that column is the learner the session's claim maps to through the
 *   binding's mapping (metis's `ClerkAccount(clerk = Session.claim.sub, person = column)`), and the
 *   mapping itself by its source, the claim.
 * - Its opens are the application's content layers (metis's: its registry level's, the content,
 *   traits, rubrics and roster beneath it), reached at every row; grizzle refuses an opened layer
 *   holding a column of the scoped refinement (GZ0718 OpenBesideScope), so no learner's rows are
 *   ever opened.
 * - Any other relation is reached not at all: fail-closed. It states no policy: a policy beside the
 *   scope covering its relation is refused (GZ0718 BesideScope). One refusal stays here, since a
 *   scope binds by type and cannot see it: a relation holding a column NAMED as a learner's
 *   (`child`, `person`, `learner`) of another type, which no scope would bind, is refused, a type
 *   error at the call ({@link LearnerColumnsTyped}) and a throw at the build where the level's
 *   record is widened past its headings.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import type { LearnerBinding, LearnerType } from "#ledger/ledger.schema.ts";

/**
 * The attribute names a learner's column goes by, the names a column of another type may not take:
 * a column so named that is no learner's would be a person's data left unscoped.
 */
const learnerNames = ["child", "person", "learner"] as const;

/**
 * A name of {@link learnerNames}.
 */
type LearnerName = (typeof learnerNames)[number];

/**
 * Whether `A` and `B` are one type: each assignable to the other.
 */
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;

/**
 * Whether a column's type tag is the learner's: the application's refinement `L` itself, or
 * `LearnerType`'s, the one the ledger's own relations hold it at (`#ledger/ledger.schema.ts`
 * ledgerOf's `learnerField`; a type parameter there defeats grizzle's rule builder). An
 * application's refinement of another name, or a text, is neither: `g.refinement` gives every
 * refinement its literal name.
 */
type IsLearnerTag<T, L extends LearnerType> =
  Same<T, L["ty"]> extends true ? true : Same<T, LearnerType["ty"]>;

/**
 * The attributes of a relation `R` named as a learner's ({@link LearnerName}) whose type is not the
 * learner's. A heading of any attributes (a level record's index signature, `AnyRelation`) names
 * none: what its relations are is what the record's own members state, each checked by name.
 */
type MistypedOf<R, L extends LearnerType> = R extends { readonly heading: infer H }
  ? string extends keyof H
    ? never
    : {
        [K in keyof H & LearnerName]: H[K] extends { readonly ty: infer T }
          ? IsLearnerTag<T, L> extends true
            ? never
            : K
          : never;
      }[keyof H & LearnerName]
  : never;

/**
 * A level's relations, each held to the learner type `L`: a relation with an attribute named
 * `child`, `person` or `learner` of another type is a type error at the call, naming the
 * attribute.
 */
export type LearnerColumnsTyped<Rs, L extends LearnerType> = {
  readonly [N in keyof Rs]: [MistypedOf<Rs[N], L>] extends [never]
    ? Rs[N]
    : { readonly "a learner's attribute not of the level's learner type": MistypedOf<Rs[N], L> };
};

/**
 * What the grader's access is built from.
 */
export interface GraderAccessInput<
  L extends LearnerType,
  Rs,
  C extends g.Heading,
  K extends keyof C & string,
  H extends g.Heading,
> {
  /**
   * The application's top level: its layer, every relation it admits by name, held to its learner
   * type ({@link LearnerColumnsTyped}), and its learner, the binding `ledgerOf` took and
   * `deliveryOf` carries up, which the grader's scope is.
   */
  readonly level: {
    readonly layer: g.Layer<string>;
    readonly relations: Rs & LearnerColumnsTyped<Rs, L>;
    readonly learner: LearnerBinding<L, C, K, H>;
  };
  /**
   * The application's content layers, reached at every row; grizzle refuses one holding a learner's
   * column.
   */
  readonly opens: ReadonlyArray<g.Layer<string>>;
  /**
   * The queries and relations the grader reads.
   */
  readonly reads: ReadonlyArray<g.AnyProgram | g.Relation<string, g.Heading, g.Mode>>;
  /**
   * The update programs the grader calls.
   */
  readonly updates: ReadonlyArray<g.AnyProgram>;
  /**
   * The login's most connections.
   */
  readonly connections: number;
  /**
   * The login's calls' deadline, in milliseconds.
   */
  readonly slaMillis: number;
}

/**
 * The grader's access: its principal and the login role serving it.
 */
export interface GraderAccess {
  readonly principal: g.Principal;
  readonly login: g.LoginRole;
}

/**
 * Whether two type tags are one: the same kind, name and base, element by element.
 *
 * @param a - A type tag.
 * @param b - Another.
 * @returns Whether they are equal.
 */
const sameTag = (a: unknown, b: unknown): boolean =>
  Array.isArray(a) && Array.isArray(b)
    ? a.length === b.length && a.every((element, i) => sameTag(element, b[i]))
    : a === b;

/**
 * A level's relation holds a column named as a learner's (`child`, `person` or `learner`) that is
 * not of the level's learner type: the grader's scope binds the learner by type, so it could not
 * scope that column. A plain tagged error, not an Effect one: a schema module imports only
 * grizzle's schema and the configuration's schema modules (GZ0010), and this one is thrown at build
 * time, outside any Effect.
 */
export class GraderColumnRefused extends Error {
  /**
   * The error's tag.
   */
  readonly _tag = "GraderColumnRefused";
  /**
   * The relation refused.
   */
  readonly relation: string;
  /**
   * Its column named as a learner's.
   */
  readonly column: string;
  /**
   * The learner type's name.
   */
  readonly learner: string;

  /**
   * @param relation - The relation's name.
   * @param column - The column's name.
   * @param learner - The learner type's name.
   */
  constructor(relation: string, column: string, learner: string) {
    super(
      `The grader's access refuses ${relation}.${column}: a column named as a learner's that is not of the learner type ${learner}, so the grader's scope, which binds by type, could not scope it. Type it ${learner}, or rename it.`,
    );
    this.relation = relation;
    this.column = column;
    this.learner = learner;
  }
}

/**
 * Refuses a level whose record holds a relation with a column named as a learner's of another type:
 * what tsc refuses at the call ({@link LearnerColumnsTyped}) where the record is typed precisely,
 * thrown here where it is not.
 *
 * @param relations - The level's record.
 * @param learner - The learner type.
 * @throws GraderColumnRefused A relation holds a column named `child`, `person` or `learner` not of
 *   the learner type.
 */
const refuseMistyped = (relations: object, learner: LearnerType): void => {
  const values: ReadonlyArray<unknown> = Object.values(relations);
  for (const value of values) {
    if (
      typeof value !== "object" ||
      value === null ||
      !("heading" in value) ||
      !("name" in value)
    ) {
      continue;
    }
    const heading: object =
      typeof value.heading === "object" && value.heading !== null ? value.heading : {};
    const fields: ReadonlyArray<readonly [string, unknown]> = Object.entries(heading);
    for (const [column, field] of fields) {
      const named = learnerNames.some((name) => name === column);
      const ty: unknown =
        typeof field === "object" && field !== null && "ty" in field ? field.ty : undefined;
      if (named && !sameTag(ty, learner.ty)) {
        throw new GraderColumnRefused(String(value.name), column, learner.name);
      }
    }
  }
};

/**
 * Builds the grader's principal and its login role over an application's top level: the principal
 * `grader`, over the level's layer, holding the learner binding's claims, the application's reads
 * and updates, no releases, no hidden reads, no policy, one scope through the binding's mapping,
 * and the content layers it opens; its login role is `grader_app`, a name apart from the
 * principal's, as the generated module exports each by its name.
 *
 * @param input - The level with its learner binding, the layers it opens, the programs, and the
 *   login's connections and deadline.
 * @returns The principal and the login role.
 * @throws GraderColumnRefused A relation holds a column named `child`, `person` or `learner` not of
 *   the level's learner type, where the types did not already refuse it.
 */
export const graderAccessOf = <
  const L extends LearnerType,
  Rs extends object,
  C extends g.Heading,
  const K extends keyof C & string,
  H extends g.Heading,
>(
  input: GraderAccessInput<L, Rs, C, K, H>,
): GraderAccess => {
  const { level, opens, reads, updates, connections, slaMillis } = input;
  const { learner } = level;
  refuseMistyped(level.relations, learner.type);
  const scope = g.scopeThrough(
    learner.type,
    learner.claims,
    learner.claimKey,
    learner.mapping,
    (row) => learner.columns(row),
  );
  const principal = g.principal(
    "grader",
    level.layer,
    [learner.claims],
    reads,
    updates,
    [],
    [],
    [],
    [scope],
    opens,
  );
  const login = g.loginRole("grader_app", level.layer, [principal], connections, slaMillis);

  return { login, principal };
};
