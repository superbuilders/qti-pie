/**
 * How a refusal by the database names its law. A package is refused before any row exists, by the
 * reader, the ZIP container, the codec or admission's markup judge, which `#qti/import/rules.ts`
 * and `#qti/import/admit.ts` name with no schema; or by the database, PostgreSQL, the one judge of
 * every law and every column's domain over the rows a write states, whose refusal grizzle reports
 * as a typed error ({@link refusalOf}): `R.Refused`, the one constraint that refused the write and
 * the rows it names, or `R.DomainRefused`, the domain that refused a value.
 *
 * - **Laws by name.** A constraint's id is `constraint <schema>.<name>` or `key <schema>.<Relation>`
 *   (grizzle's docs/generated-module.md, "Refusal"), and its law is named by the name after the
 *   schema: a row of the law table ({@link lawTable}), with its rule and its spec source, where the
 *   table holds that name, and the name alone where it does not. Naming a refusal builds no schema:
 *   the import loads no schema module, so `lawOfConstraint` of `#qti/qti/law-entries.schema.ts`, which
 *   only a schema module's evaluation fills, is not read here.
 * - **A refusal is what the database said.** The refusal carries the constraint, its law, the rule of
 *   it the table gives, and the rows grizzle names; it judges nothing and reads no row.
 *
 * @module
 */
import type * as gRun from "@bjornpagen/grizzle/run";
import { writeJson } from "@bjornpagen/grizzle-text/json";
import { Array as Arr } from "effect";
import type { RefusalWitness, RefusedLaw } from "#qti/package/refusal-origin.ts";
import { ImportRefused } from "#qti/import/rules.ts";
import { lawTable } from "#qti/vocab/laws.ts";

/**
 * The name of a law of {@link lawTable}.
 */
export type LawName = keyof typeof lawTable;

/**
 * Whether a name is a row of {@link lawTable}, by the table's own key, once.
 *
 * @param name - A name as a law's entry writes it.
 * @returns Whether the table holds it.
 */
export const isLawName = (name: string): name is LawName => Object.hasOwn(lawTable, name);

/**
 * Every law name, in the table's order.
 */
export const lawNames: readonly LawName[] = Object.keys(lawTable).filter((name) => isLawName(name));

/**
 * The name a refusing constraint's id gives its law: the id less its `constraint <schema>.` or
 * `key <schema>.`, so the installation's schema, which no import fixes, is never read.
 *
 * @param constraint - The id, as grizzle's `R.Refused` names it.
 * @returns The constraint's name.
 */
export const constraintNameOf = (constraint: string): string => {
  const qualified = constraint.slice(constraint.indexOf(" ") + 1);

  return qualified.slice(qualified.indexOf(".") + 1);
};

/**
 * The law a refusing constraint states, by its name ({@link constraintNameOf}): named with its rule
 * where the law table holds the name, the name alone where it does not.
 *
 * @param constraint - The id, as grizzle's `R.Refused` names it.
 * @returns The law.
 */
export const refusedLawOf = (constraint: string): typeof RefusedLaw.Type => {
  const name = constraintNameOf(constraint);

  return isLawName(name)
    ? { _tag: "Named", name, rule: lawTable[name].rule }
    : { _tag: "Unnamed", name };
};

/**
 * The rows a refusal names, as the refusal carries them: each confirmed row's key as JSON text, or
 * that a concurrent change left none.
 *
 * @param violating - The refusal's `violating`.
 * @returns The witness.
 */
const witnessOf = (violating: gRun.ViolatingRows<unknown>): typeof RefusalWitness.Type =>
  violating.tag === "Confirmed"
    ? { _tag: "Confirmed", rows: Arr.map(violating.rows, ({ json }) => writeJson(json)) }
    : { _tag: "ConcurrentChange" };

/**
 * Write a refusal's law and rows for a person, and the repair.
 *
 * @param constraint - The refusing constraint's id.
 * @param law - Its law.
 * @param witness - The rows it names.
 * @returns The detail.
 */
const detailOf = (
  constraint: string,
  law: typeof RefusedLaw.Type,
  witness: typeof RefusalWitness.Type,
): string => {
  const named =
    law._tag === "Named"
      ? `"${law.name}" (rule ${law.rule}, ${constraint})`
      : `${constraint}, which no law of the law table names`;
  if (witness._tag === "ConcurrentChange") {
    return `the database refused the write by ${named}, and found no violating row left: a write committed beside it supplied what was missing. Import the package again`;
  }

  const [first, ...more] = witness.rows;

  return `the database refused the write by ${named} at the row keyed ${first}${more.length > 0 ? `, and ${String(more.length)} more row(s)` : ""}. Change the document so the law holds`;
};

/**
 * Build the refusal of a write the database refused, from grizzle's error alone: `R.Refused`, its
 * constraint, the law it states ({@link refusedLawOf}), the rule and spec source the law table
 * gives that law, and the rows it names; `R.DomainRefused`, the domain that refused a value. It
 * judges nothing and reads no row.
 *
 * @param error - Grizzle's refusal.
 * @returns The refusal.
 */
export const refusalOf = (error: gRun.Refused | gRun.DomainRefused): ImportRefused => {
  if (error._tag === "DomainRefused") {
    return new ImportRefused({
      detail: `the database refused a value outside its column's domain ${error.schema}.${error.domain} (past its byte bound, or matching none of its patterns). Change the document so the value fits its column`,
      origin: { _tag: "Domain", domain: error.domain, schema: error.schema },
      rules: [],
    });
  }

  const law = refusedLawOf(error.constraint);
  const witness = witnessOf(error.violating);

  return new ImportRefused({
    detail: detailOf(error.constraint, law, witness),
    origin: {
      _tag: "Database",
      constraint: error.constraint,
      law,
      sources: law._tag === "Named" && isLawName(law.name) ? [lawTable[law.name].source] : [],
      witness,
    },
    rules: law._tag === "Named" && isLawName(law.name) ? [lawTable[law.name].rule] : [],
  });
};
