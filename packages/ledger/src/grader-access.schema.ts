/**
 * The grader's access (Design R): the principal every ledger statement an application serves runs under, the policies
 * that scope it to the session's own learner, and the login role that serves it. The programs are the application's
 * (metis's delivery: start, showItem, save, answer, catAnswer, pause, submit, beacon, and the sitting and grading
 * reads), so the application declares the login in its own schema module and this builder makes its parts over the
 * application's top level.
 *
 * The policies are generated from the level's relations, never written per relation, so no relation is ever given
 * access by hand and none is forgotten:
 * - a relation whose heading holds a learner attribute (`child`, `person`) is the learner's own data: it is read, inserted into (where it
 *   is written at all) and updated (where it is mutable) only at the tuples whose learner is the person the session's
 *   Clerk user maps to, `account(clerk = session.sub, person = row's learner attribute)`;
 * - a relation without it holds content (documents, rubrics, test structure, the roster): every tuple is readable, and
 *   none is inserted, updated or deleted;
 * - no relation is deleted from.
 *
 * On grizzle Next a (principal, relation, operation) no policy names is no access, and the engine proves every program
 * the principal names inside these policies: a program that reads or writes another learner's rows is refused at
 * generate, not run with less.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";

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
 * The account relation: a Clerk user's id beside the person it signs in as.
 */
export type Account = g.Relation<
  string,
  { readonly clerk: g.FieldType<AnyType>; readonly person: g.FieldType<AnyType> },
  g.Mode
>;

/**
 * The session's claims: at least `sub`, the Clerk user the verified session names.
 */
export type Session = g.Claims<g.Heading> & { readonly claim: { readonly sub: g.Expr<AnyType, never> } };

/**
 * What the grader's access is built from.
 */
export interface GraderAccessInput {
  /** The application's top level: its layer, and every relation and type it admits by name. */
  readonly level: { readonly layer: g.Layer<string>; readonly relations: Readonly<Record<string, unknown>> }
  /** The claims the grader's callers bring: the student's verified Clerk session. */
  readonly session: Session
  /** The relation mapping a Clerk user to the person they sign in as. */
  readonly account: Account
  /**
   * The attributes that name a learner (`child`, a person's `person`): a relation whose heading holds one is a
   * learner's own data, ClerkAccount's and a person's accommodations among them.
   */
  readonly learners: readonly [string, ...Array<string>]
  /** The queries and relations the grader reads. */
  readonly reads: ReadonlyArray<g.AnyProgram | AnyRelation>
  /** The update programs the grader calls. */
  readonly updates: ReadonlyArray<g.AnyProgram>
  /** The login's most connections. */
  readonly connections: number
  /** The login's calls' deadline, in milliseconds. */
  readonly slaMillis: number
}

/**
 * The grader's access: its principal, its policies, and the login role serving it.
 */
export interface GraderAccess {
  readonly principal: g.Principal
  readonly policies: ReadonlyArray<g.Policy>
  readonly login: g.LoginRole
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
 * Builds the grader's principal, its policies and its login role over an application's top level.
 *
 * The principal is `grader`, over the level's layer, reading the session's claims, the application's reads and
 * updates, with no releases and no hidden reads. Its policies are one set generated from the level's relations:
 * - a relation whose heading holds one of `learners`: a read policy over every attribute, an insert policy where it is
 *   insert-only or mutable, and an update policy over its non-key attributes where it is mutable, each scoped to the
 *   tuples whose learner is the session's person (`account(clerk = session.sub, person = row's learner attribute)`);
 * - any other relation: a read policy over every attribute, at every tuple;
 * - no delete policy.
 * A relation imported from another installation gets none here: its own installation's policies govern it.
 *
 * @param input - The level, the claims, the account relation, the learner attribute, the programs, and the login's
 *   connections and deadline.
 * @returns The principal, the policies and the login role.
 */
export const graderAccessOf = (input: GraderAccessInput): GraderAccess => {
  const { level, session, account, learners, reads, updates, connections, slaMillis } = input;
  const principal = g.principal("grader", level.layer, [session], reads, updates, [], []);
  /**
   * The tuples of a learner's relation whose learner is the person the session's Clerk user signs in as. `child` is the
   * relation's own learner field: a policy's predicate is applied to the relation's own row, whose fields these are.
   */
  const ownOf = (child: g.Field<AnyType, string>): Tuples =>
    g.tuplesWhere<Predicate>((_row, j) => j.semijoin(account, { clerk: session.claim.sub, person: child }));
  const policies = Object.values(level.relations)
    .filter(isRelation)
    .filter(isReadable)
    .flatMap((relation): ReadonlyArray<g.Policy> => {
      const [first, ...rest] = Object.values(relation.row);
      if (first === undefined) {
        return [];
      }
      const every = (): readonly [g.Field<AnyType, string>, ...Array<g.Field<AnyType, string>>] => [first, ...rest];
      const named = learners.find((attribute) => relation.row[attribute] !== undefined);
      const child = named === undefined ? undefined : relation.row[named];
      if (child === undefined) {
        return [g.readPolicy(principal, relation, every, g.allTuples)];
      }
      const own = ownOf(child);
      const keyed = new Set<string>(relation.key);
      const [changed, ...more] = Object.values(relation.row).filter((field) => !keyed.has(field.attribute));

      return [
        g.readPolicy(principal, relation, every, own),
        ...(isWritable(relation) ? [g.insertPolicy(principal, relation, own)] : []),
        ...(isMutable(relation) && changed !== undefined
          ? [g.updatePolicy(principal, relation, () => [changed, ...more], own, own)]
          : []),
      ];
    });
  const login = g.loginRole("grader", level.layer, [principal], connections, slaMillis);

  return { principal, policies, login };
};
