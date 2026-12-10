/**
 * The laws `Qti` states, as grizzle's `lawsOf` lists them, and what the tests read of them: each
 * law's name, the one `#pantry/import/refusal.ts` `lawNameOf` reads from the catalog entry the law
 * carries, which its declaration declares (`#pantry/qti/law-entries.ts`); and each law's id, which
 * a refusal of it carries. Each compiles `Qti`'s law model, which takes seconds, so production
 * never runs it: a refusal is named by its laws' entries alone.
 */
import * as g from "@bjornpagen/grizzle";
import * as gCompile from "@bjornpagen/grizzle/compile";
import { Array as Arr, Function as Fn, Option } from "effect";
import { attributeLawsByName } from "#pantry/qti/attributes.ts";
import { expressionLawsByName } from "#pantry/qti/expressions.ts";
import { chardataLawsByName } from "#pantry/qti/chardata.ts";
import { interactionLawsByName } from "#pantry/qti/interactions.ts";
import { nodeLawsByName } from "#pantry/qti/node.ts";
import { catalogLawsByName } from "#pantry/qti/catalog.ts";
import { dataSsmlLawsByName } from "#pantry/qti/data-ssml.ts";
import { htmlLawsByName } from "#pantry/qti/html.ts";
import { identityLawsByName } from "#pantry/qti/identity.ts";
import { mathmlLawsByName } from "#pantry/qti/mathml.ts";
import { operatorLawsByName } from "#pantry/qti/operators.ts";
import { packageLawsByName } from "#pantry/qti/package.ts";
import { testLawsByName } from "#pantry/qti/tests.ts";
import { queryLawsByName } from "#pantry/qti/queries.ts";
import { Qti } from "#pantry/qti/schema.ts";
import { lawNameOf, lawNames } from "#pantry/import/refusal.ts";
import { readsDerived } from "#pantry/test/predicates.ts";
import type { LawName, RefusalLaw } from "#pantry/import/refusal.ts";

/**
 * The law of a given kind.
 */
export type LawOf<Kind extends g.Law["kind"]> = Extract<g.Law, { readonly kind: Kind }>;

/**
 * A module's statements by the law each states, the law's name its key: `nodeLawsByName` of
 * `#pantry/qti/node.ts` and its peers, so a law is named where it is stated and this module reads
 * the name rather than restating the law.
 */
type LawsByName = { readonly [Name in LawName]?: readonly g.Statement[] };

/**
 * The modules that name their laws where they state them, each a {@link LawsByName}: the stored
 * level's, then each domain's rules over the queries (`#pantry/qti/queries.ts` `queryLawsByName`).
 */
export const namedLaws: readonly LawsByName[] = [
  nodeLawsByName,
  chardataLawsByName,
  attributeLawsByName,
  packageLawsByName,
  identityLawsByName,
  interactionLawsByName,
  expressionLawsByName,
  htmlLawsByName,
  operatorLawsByName,
  catalogLawsByName,
  dataSsmlLawsByName,
  mathmlLawsByName,
  testLawsByName,
  ...queryLawsByName,
];

/**
 * Read a module's groups: each law name it groups statements under, with them. A name the module
 * states no law of has no entry.
 *
 * @param byName - The module's statements by law.
 * @returns Its groups.
 */
const groupsOf = (byName: LawsByName): readonly (readonly [LawName, readonly g.Statement[]])[] =>
  Object.entries(byName).flatMap(([held, statements]) =>
    lawNames.flatMap((name) => (name === held ? [[name, statements] as const] : [])),
  );

/**
 * The laws the database judges in part or whole: each name some statement of which, in some
 * module, reads a derived relation, a rule over a query (`#pantry/test/predicates.ts`
 * `readsDerived`), which the host judge leaves to the database. The host's verdict of such a law is
 * its other statements' alone, so a test that holds the host judge to the law oracle reads the
 * oracle's breach of one the host does not break as the database's to judge, never as a
 * disagreement.
 */
export const databaseJudgedLawNames: ReadonlySet<string> = new Set<string>(
  lawNames.filter((name) =>
    namedLaws.some((byName) =>
      groupsOf(byName).some(
        ([held, group]) => held === name && group.some((statement) => readsDerived(statement)),
      ),
    ),
  ),
);

/**
 * Each statement of a schema beside its laws, as grizzle's `lawsByStatement` names them (each
 * `IdentifiedLaw`'s law, its id left to the refusals that carry it): each law
 * one `lawsOf` lists, in `lawsOf`'s order, a mirrors' two containments and an alternatives law's
 * each its statement's.
 *
 * Grizzle compiles a schema's law model once, on the first read of its laws, and
 * `lawsByStatement`'s lookup reads each statement's laws by the canonical text its value holds, so
 * a call compiles nothing past that first read: the laws the tests' host judges read
 * (`#pantry/test/host-judge.ts`, `src/test/judged-laws.ts`, `src/test/gen/genetic/host-laws.ts`)
 * read one law model per process. Loading this module compiles none.
 */
export const statementLawsOf = (schema: typeof Qti) => {
  const lawsOfStatement = gCompile.lawsByStatement(schema);

  return schema.statements.map((statement) => ({
    laws: lawsOfStatement(statement).map(({ law }) => law),
    statement,
  }));
};

/**
 * Every law a schema states, as grizzle's `lawsOf` lists them, each once and in its canonical
 * order: the primary keys, the statements' laws, the domains, the pattern laws and the generated
 * fields' laws (grizzle `3ba13e38`, `program/laws.ts`). Read from grizzle's `lawsOf`, which lists
 * them beside their ids, the ones a refusal carries, from the schema's one law model.
 *
 * The importer reads none of it: `#pantry/import/refusal.ts` names a law by the entry it carries.
 * It is the list the census and the tests read the law table against.
 */
export const schemaLawsOf = Fn.memoize((schema: g.AnySchema): readonly g.Law[] =>
  gCompile.lawsOf(schema).map(({ law }) => law),
);

/**
 * Read every law a schema states that is no check, each with its name, in `lawsOf`'s order: a law
 * whose entry names no row of the law table is left out, which the census
 * (`refusal.oracle.test.ts`) refuses. Memoized by the schema's identity.
 *
 * @param schema - The schema, `Qti`.
 * @returns Its laws, with their names.
 */
const statedIn = Fn.memoize((schema: typeof Qti): readonly (readonly [g.Law, LawName])[] =>
  schemaLawsOf(schema).flatMap((law) =>
    law.kind === "check"
      ? []
      : Option.toArray(Option.map(lawNameOf(law), (name) => [law, name] as const)),
  ),
);

/**
 * Every law `Qti` states that is no check, as grizzle's `lawsOf` lists it, with its name in the law
 * table (`lawNameOf` of `#pantry/import/refusal.ts`): the tests that read the laws by their names
 * read the very names production names a refusal by. The first call compiles Qti's law model, once,
 * which `lawsOf`'s list and `lawsByStatement`'s lookup read.
 *
 * @returns The laws, with their names.
 */
export const statedLaws = (): readonly (readonly [g.Law, LawName])[] => statedIn(Qti);

/**
 * The law `Qti` states that a law's shape spells, as grizzle's `lawsOf` names it, its catalog entry
 * included: the one whose id (grizzle's `lawIdOf`, which reads what a law states and no entry) is
 * the shape's, since a shape, a test's or a statement's spelling of the law, carries no entry.
 *
 * @param spelled - The law as its sides spell it.
 * @returns The stated law, or none where `Qti` states no such law.
 */
export const schemaLawOf = (spelled: g.StatedLaw): Option.Option<g.Law> =>
  Option.fromUndefinedOr(qtiLawIdOf(spelled)).pipe(
    Option.flatMap((id) => Arr.findFirst(gCompile.lawsOf(Qti), (stated) => stated.id === id)),
    Option.map(({ law }) => law),
  );

/**
 * Whether two laws are one law `Qti` states: the same value, or two whose ids grizzle's `lawIdOf`
 * gives alike, a law's one identity, which reads what it states and no catalog entry. A law `Qti`
 * does not state, or one of the levels above, is one only with itself.
 *
 * @param left - A law.
 * @param right - Another.
 * @returns Whether they are one.
 */
export const oneQtiLaw = (left: g.Law | g.StatedLaw, right: g.Law | g.StatedLaw): boolean => {
  if (left === right) {
    return true;
  }
  if (left.kind === "above" || right.kind === "above") {
    return false;
  }
  const id = qtiLawIdOf(left);

  return id !== undefined && id === qtiLawIdOf(right);
};

/**
 * Build a law as a refusal of it carries it: the law, and its id, the one `lawIdOf(Qti)` gives the
 * law by what it states, empty for a law `Qti` does not state.
 *
 * @param law - A law of `lawsOf(Qti)`, or one a test plants.
 * @returns The refused law.
 */
export const refusedOf = (law: g.Law): RefusalLaw => ({
  id: law.kind === "above" ? "" : (qtiLawIdOf(law) ?? ""),
  law,
});

/**
 * `Qti`'s law ids by what each law states (grizzle's `lawIdOf`), its law model compiled at the
 * first read.
 */
const qtiLawIdOf = (law: g.StatedLaw) => lawIdIn(Qti)(law);

/**
 * {@link qtiLawIdOf}'s lookup, compiled once a schema.
 */
const lawIdIn = Fn.memoize((schema: typeof Qti) => gCompile.lawIdOf(schema));
