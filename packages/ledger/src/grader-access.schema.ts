/**
 * The grader's access (Design R): the principal every ledger statement an application serves runs under, the policies
 * that scope it to the session's own learner, and the login role that serves it. The programs are the application's
 * (metis's delivery: start, showItem, save, answer, catAnswer, pause, submit, beacon, and the sitting and grading
 * reads), so the application declares the login in its own schema module and this builder makes its parts over the
 * application's top level.
 *
 * Which rows the grader reaches is generated from the level's relations, never written per relation, so no relation is
 * ever given access by hand and none is forgotten. A learner is nominal: the level carries the application's learner
 * type (`learner`, `ledgerOf`'s, a named refinement), and a column is a learner's exactly when its type is that
 * refinement, whatever the column is called:
 * - a relation holding one or more learner columns is the learner's own data, reached only at the tuples whose every
 *   learner column is the learner the session's claim maps to through the application's mapping relation (metis's:
 *   `ClerkAccount(clerk = Session.claim.sub, person = column)`, its session carrying no learner claim of its own; its
 *   row scope, `where`);
 * - a relation of a layer the application opens (`opens`: its content layers, documents, rubrics, test structure, the
 *   roster) is reached at every tuple (`all`), and an opened layer holding a learner column is refused, so no
 *   learner's rows are ever opened;
 * - any other relation is reached not at all: fail-closed, the content set is the application's declaration;
 * - a relation holding a column named `child`, `person` or `learner` of another type is refused: a person's column
 *   left unscoped would expose that person's rows.
 * Each refusal is a type error at the call where the level's types show it ({@link LearnerColumnsTyped},
 * {@link OpenableName}), and a throw at the build where they do not.
 *
 * On grizzle Next a (principal, relation, operation) no policy names is no access, and the engine proves every program
 * the principal names inside these policies: a program that reads or writes another learner's rows is refused at
 * generate, not run with less.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import type { LearnerBinding, LearnerType } from "#ledger/ledger.schema.ts";

/**
 * Any of grizzle's types: what a heading's attribute is typed by.
 */
type AnyType = g.Heading[string]["ty"];

/**
 * A relation of any name, heading and mode.
 */
type AnyRelation = g.Relation<string, g.Heading, g.Mode>;

/**
 * A relation a read policy may name: any but one imported from another installation.
 */
type Readable = g.Relation<string, g.Heading, "insertOnly" | "mutable" | "derived">;

/**
 * A relation an insert policy may name: one written by inserts.
 */
type Writable = g.Relation<string, g.Heading, "insertOnly" | "mutable">;

/**
 * A mutable relation: the one kind an update policy may name.
 */
type Mutable = g.Relation<string, g.Heading, "mutable">;

/**
 * A policy's tuples over a relation of any heading, as the policy constructors take them.
 */
type Tuples = Parameters<typeof g.readPolicy<g.Heading>>[3];

/**
 * A scoped policy's predicate over a tuple of any heading: a condition on the tuple, its joins and the claims.
 */
type Predicate = Extract<Tuples, { readonly kind: "where" }>["predicate"];

/**
 * The attribute names a learner's column goes by, the names a column of another type may not take: a column so named
 * that is no learner's would be a person's data left unscoped.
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
 * Whether a column's type tag is the learner's: the application's refinement `L` itself, or `LearnerType`'s, the one
 * the ledger's own relations hold it at (`#ledger/ledger.schema.ts` ledgerOf's `learnerField`; a type parameter there
 * defeats grizzle's rule builder). An application's refinement of another name, or a text, is neither: `g.refinement`
 * gives every refinement its literal name.
 */
type IsLearnerTag<T, L extends LearnerType> =
  Same<T, L["ty"]> extends true ? true : Same<T, LearnerType["ty"]>;

/**
 * The attributes of a relation `R` named as a learner's ({@link LearnerName}) whose type is not the learner's. A heading
 * of any attributes (a level record's index signature, `AnyRelation`) names none: what its relations are is what the
 * record's own members state, each checked by name.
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
 * A level's relations, each held to the learner type `L`: a relation with an attribute named `child`, `person` or
 * `learner` of another type is a type error at the call, naming the attribute.
 */
export type LearnerColumnsTyped<Rs, L extends LearnerType> = {
  readonly [N in keyof Rs]: [MistypedOf<Rs[N], L>] extends [never]
    ? Rs[N]
    : { readonly "a learner's attribute not of the level's learner type": MistypedOf<Rs[N], L> };
};

/**
 * Whether a relation `R` holds a column of the learner type `L`, of any name. A heading of any attributes (a level
 * record's index signature, `AnyRelation`) may: it is held to.
 */
type HoldsLearner<R, L extends LearnerType> = R extends { readonly heading: infer H }
  ? string extends keyof H
    ? true
    : true extends { [K in keyof H]: H[K] extends { readonly ty: infer T } ? IsLearnerTag<T, L> : false }[keyof H]
      ? true
      : false
  : false;

/**
 * The names of a level's relations that hold no learner column: what a layer the grader opens may hold. A layer
 * naming any other is a type error at the call.
 */
export type OpenableName<Rs, L extends LearnerType> = OpenableOf<{
  readonly [N in keyof Rs as string extends N ? never : N]: HoldsLearner<Rs[N], L> extends true ? never : N;
}>;

/**
 * The names a record of {@link OpenableName}'s maps to, its index signature (a level record's) dropped first: a
 * `string` key would absorb every name.
 */
type OpenableOf<M> = M[keyof M] & string;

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
   * The application's top level: its layer, every relation and type it admits by name, held to its learner type
   * ({@link LearnerColumnsTyped}), and its learner, the binding `ledgerOf` took and `deliveryOf` carries up: the
   * learner type, and how the session the grader's callers bring (its claims, the principal's) maps to the learner it
   * acts as.
   */
  readonly level: {
    readonly layer: g.Layer<string>;
    readonly relations: Rs & LearnerColumnsTyped<Rs, L>;
    readonly learner: LearnerBinding<L, C, K, H>;
  };
  /**
   * The layers whose relations the grader reaches at every tuple, the application's content layers (metis's: its
   * registry level's, the content, traits, rubrics and roster beneath it): each holding no learner column.
   */
  readonly opens: ReadonlyArray<g.Layer<OpenableName<Rs, L>>>;
  /** The queries and relations the grader reads. */
  readonly reads: ReadonlyArray<g.AnyProgram | AnyRelation>;
  /** The update programs the grader calls. */
  readonly updates: ReadonlyArray<g.AnyProgram>;
  /** The login's most connections. */
  readonly connections: number;
  /** The login's calls' deadline, in milliseconds. */
  readonly slaMillis: number;
}

/**
 * The rows the grader reaches of one relation: its learner columns, and its tuples, `where` every learner column is the
 * session's learner where it has one, `all` where it has none and an opened layer holds it.
 */
export interface RowScope {
  readonly relation: Readable;
  /** The relation's learner columns, by attribute, in heading order: none for content. */
  readonly learners: ReadonlyArray<string>;
  readonly tuples: Tuples;
}

/**
 * The grader's access: its principal, the rows it reaches of each relation, its policies and the login role serving
 * it.
 */
export interface GraderAccess {
  readonly principal: g.Principal;
  readonly scopes: ReadonlyArray<RowScope>;
  readonly policies: ReadonlyArray<g.Policy>;
  readonly login: g.LoginRole;
}

/**
 * Whether a member of a level's record is a relation: a level carries its types (enumerations) beside its relations
 * (ledgerOf, itemSessionsOf and deliveryOf carry the registry's up), and only a relation takes a policy. This guard is
 * the builder's one unchecked step: it checks a member's shape (a relation's name, mode, row, key and declaration), not
 * its heading's types, which the relation's own constructor fixed; the record is typed `unknown` so no member is
 * assumed a relation before it.
 *
 * @param value - A member of a level's record.
 * @returns Whether it is a relation.
 */
const isRelation = (value: unknown): value is AnyRelation =>
  typeof value === "object" &&
  value !== null &&
  "name" in value &&
  "mode" in value &&
  "row" in value &&
  "key" in value &&
  "decl" in value;

/**
 * Whether a relation may be named by a read policy: every one but one imported from another installation, which its
 * own installation's policies govern.
 *
 * @param relation - The relation.
 * @returns Whether it is readable by a policy.
 */
const isReadable = (relation: AnyRelation): relation is Readable => relation.mode !== "imported";

/**
 * Whether a relation is written by inserts.
 *
 * @param relation - The relation.
 * @returns Whether it is insert-only or mutable.
 */
const isWritable = (relation: AnyRelation): relation is Writable =>
  relation.mode === "insertOnly" || relation.mode === "mutable";

/**
 * Whether a relation is mutable.
 *
 * @param relation - The relation.
 * @returns Whether it is mutable.
 */
const isMutable = (relation: AnyRelation): relation is Mutable => relation.mode === "mutable";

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
 * The error a build refuses a column with.
 *
 * @param relation - The relation's name.
 * @param column - The column's name.
 * @param why - What is wrong with it.
 * @param fix - The repair.
 * @returns The error.
 */
const refusal = (relation: string, column: string, why: string, fix: string): Error =>
  new Error(`The grader's access refuses ${relation}.${column}: ${why}. ${fix}`);

/**
 * The rows the grader reaches of each relation of a level: a learner's relation's, scoped by its learner type, and an
 * opened layer's relation's, every tuple; no other relation has one.
 *
 * A column is a learner's exactly when its type tag is the learner's refinement (`["refinement", name, base]`), so a
 * learner column of any name is scoped. A relation holding two or more is scoped by their conjunction: a tuple naming
 * another learner beside the session's holds that learner's data too, so the grader reaches it only where every
 * learner it names is its own (no ledger relation holds two today).
 *
 * @param level - The level's relations and its learner type.
 * @param opens - The layers whose relations are reached at every tuple.
 * @param ownOf - The tuples whose learner columns are each the learner the session's claim maps to.
 * @returns Each scoped or opened relation's row scope, in the record's order.
 * @throws Error A relation holds a column named `child`, `person` or `learner` of another type, or an opened layer
 *   holds a learner column: what tsc refuses at the call ({@link LearnerColumnsTyped}, {@link OpenableName}) where
 *   the level's record and the layers are typed precisely, thrown here where they are not (a record or a layer
 *   widened past its relations).
 */
const rowScopesOf = (
  level: { readonly relations: object; readonly learner: LearnerType },
  opens: ReadonlyArray<g.Layer<string>>,
  ownOf: (learners: readonly [g.Field<AnyType, string>, ...Array<g.Field<AnyType, string>>]) => Tuples,
): ReadonlyArray<RowScope> => {
  const opened = new Map(
    opens.flatMap((layer) => layer.relationNames.map((name) => [name, layer.info.name] as const)),
  );

  return Object.values(level.relations)
    .filter(isRelation)
    .filter(isReadable)
    .flatMap((relation): ReadonlyArray<RowScope> => {
      const fields = Object.values(relation.row);
      const learners = fields.filter((field) => sameTag(field.ty, level.learner.ty));
      // PENDING(N-SURFACE generic refinement): this build-time check that a learner column's refinement name is the
      // root's learner exists only because tsc cannot type a column of a generic refinement inside the factories
      // (ledgerOf's relations hold LearnerType, not L). N-SURFACE fixes grizzle's builder after g.arm; then the
      // factories type their learner columns at L, tsc holds this at the call, and this check is deleted.
      const mistyped = fields.find(
        (field) => learnerNames.some((name) => name === field.attribute) && !learners.includes(field),
      );
      if (mistyped !== undefined) {
        throw refusal(
          relation.name,
          mistyped.attribute,
          `a column named ${mistyped.attribute} is a learner's, but its type is not the level's learner type ` +
            `${level.learner.name}, so the grader could not scope ${relation.name} to the session's learner`,
          `Declare it with the learner type the level carries (ledgerOf's learner), or rename it if it names no learner.`,
        );
      }
      const [first, ...rest] = learners;
      const layer = opened.get(relation.name);
      if (first !== undefined && layer !== undefined) {
        throw refusal(
          relation.name,
          first.attribute,
          `the opened layer ${layer} holds it, a column of the learner type ${level.learner.name}, so opening the ` +
            `layer would give the grader every learner's ${relation.name}`,
          `Open only layers of content, below every level that holds a learner (the registry's, not the ledger's).`,
        );
      }

      return first !== undefined
        ? [{ relation, learners: learners.map((field) => field.attribute), tuples: ownOf([first, ...rest]) }]
        : layer !== undefined
          ? [{ relation, learners: [], tuples: g.allTuples }]
          : [];
    });
};

// PENDING(N-GRANTS rows-only, Wed 16 Dec 18:00Z): this block, which chooses each relation's operations and their
// attributes (a read of every attribute of each relation, an insert where it is written, an update of its non-key
// attributes where it is mutable, at its row scope, and no delete), is deleted as a hard cutover when grizzle's
// policies become rows only. Afterwards a policy is (principal, relation, row scope), the engine derives each
// operation from the grader's served programs' proved touches, and only the row scopes of the relations those programs
// touch remain.
/**
 * Today's policies of one relation's row scope: a read of every attribute, an insert where it is a learner's and
 * written, and an update of its non-key attributes where it is a learner's and mutable, each at its row scope.
 *
 * @param principal - The grader.
 * @param scope - The relation's row scope.
 * @returns Its policies.
 */
const operationPoliciesOf = (principal: g.Principal, scope: RowScope): ReadonlyArray<g.Policy> => {
  const { relation, tuples } = scope;
  const [first, ...rest] = Object.values(relation.row);
  if (first === undefined) {
    return [];
  }
  const read = g.readPolicy(principal, relation, () => [first, ...rest], tuples);
  if (scope.learners.length === 0) {
    return [read];
  }
  const keyed = new Set<string>(relation.key);
  const [changed, ...more] = Object.values(relation.row).filter((field) => !keyed.has(field.attribute));

  return [
    read,
    ...(isWritable(relation) ? [g.insertPolicy(principal, relation, tuples)] : []),
    ...(isMutable(relation) && changed !== undefined
      ? [g.updatePolicy(principal, relation, () => [changed, ...more], tuples, tuples)]
      : []),
  ];
};

/**
 * A claim column equal to the session's claim. The binding's `columns` holds the column to the claim's own type, and a
 * claim, decoded from a token, is a scalar PostgreSQL compares by `=`, but tsc cannot see a type parameter's claim type
 * among grizzle's `Equatable` ones; this is the one point the two are read at that common type, as {@link
 * graderAccessOf}'s semijoin through the mapping reads its bindings at {@link AnyType}.
 *
 * @param column - The mapping's claim column.
 * @param claim - The session's claim.
 * @returns Their equality.
 */
const claimIs = (column: g.Field<AnyType, string>, claim: g.Expr<AnyType, never>) =>
  g.eq(column as g.Expr<g.Equatable, never>, claim as g.Expr<g.Equatable, never>);

/**
 * Builds the grader's principal, the rows it reaches of each relation, its policies and its login role over an
 * application's top level.
 *
 * The principal is `grader`, over the level's layer, reading the learner binding's claims, the application's reads and
 * updates, with no releases and no hidden reads. Its row scopes are generated from the level's relations, its learner
 * type and the layers it opens ({@link rowScopesOf}); its policies from the row scopes ({@link operationPoliciesOf}). A
 * relation neither a learner's nor opened gets none (fail-closed), nor does one imported from another installation,
 * which its own installation's policies govern.
 *
 * @param input - The level, with its learner binding (the learner type, the session's claims and the mapping to its
 *   learner), the layers it opens, the programs, and the login's connections and deadline.
 * @returns The principal, the row scopes, the policies and the login role.
 * @throws Error A relation holds a column named `child`, `person` or `learner` not of the level's learner type, or an
 *   opened layer holds a learner column, where the types did not already refuse it.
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
  /** The learner's binding, the one the ledger was built over and its programs pin by. */
  const scope = level.learner;
  const principal = g.principal("grader", level.layer, [scope.claims], reads, updates, [], []);
  const [claimColumn, learnerColumn] = scope.columns(scope.mapping.row);
  /** The session's claim the mapping is read at. */
  const claim: g.Expr<AnyType, never> = scope.claims.claim[scope.claimKey];
  /** The mapping, at any heading: its two columns are bound by name below. */
  const mapping: AnyRelation = scope.mapping;
  /**
   * The tuples of a learner's relation whose every learner column is the learner the session's claim maps to. A
   * policy's predicate is applied to the relation's own row, whose fields `learners` are.
   */
  // PENDING(N-GRANTS scopeThrough, Wed 16 Dec 18:00Z): this semijoin through the mapping becomes grizzle's scope rule,
  // `g.scopeThrough(scope.type, scope.claims, scope.claimKey, scope.mapping, scope.columns)`, from the same four
  // arguments, a hard cutover.
  const ownOf = ([first, ...rest]: readonly [g.Field<AnyType, string>, ...Array<g.Field<AnyType, string>>]): Tuples =>
    g.tuplesWhere<Predicate>((_row, j) => {
      const mine = (learner: g.Field<AnyType, string>) => {
        const bindings: Readonly<Record<string, g.Expr<AnyType, never>>> = {
          [claimColumn.attribute]: claim,
          [learnerColumn.attribute]: learner,
        };

        return j.semijoin(mapping, bindings);
      };

      return g.and(mine(first), ...rest.map(mine));
    });
  /**
   * The mapping's own row scope: read, never written, at the rows whose claim column is the session's claim. The scope
   * and every program's pin read it, and it sits in the binding's layer below the ledger, outside the level's record;
   * a scope through the mapping itself would be a policy reading its own relation, so its rows are named by the claim
   * directly. An imported mapping is its own installation's to govern.
   */
  const mappingScopes: ReadonlyArray<RowScope> = isReadable(scope.mapping)
    ? [{ learners: [], relation: scope.mapping, tuples: g.tuplesWhere<Predicate>(() => claimIs(claimColumn, claim)) }]
    : [];
  const scopes = [...rowScopesOf({ learner: scope.type, relations: level.relations }, opens, ownOf), ...mappingScopes];
  const policies = scopes.flatMap((scope) => operationPoliciesOf(principal, scope));
  const login = g.loginRole("grader", level.layer, [principal], connections, slaMillis);

  return { principal, scopes, policies, login };
};
