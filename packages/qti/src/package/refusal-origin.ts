/**
 * Where a refused import's refusal comes from, as a value both the importer and the command line
 * read: the reader, the container or the codec, which refuse a package before any row exists;
 * admission's markup judge; or the database, PostgreSQL, the one judge of every law and every
 * column's domain over the rows, which grizzle reports as a typed refusal.
 *
 * The database's account is one case of {@link RefusalOrigin}, never optional fields, so a refusal
 * either carries the constraint that refused it, its law and its witness together, or carries none
 * of them, and a reader switches on the case rather than testing each field. The refusal is read
 * once, where `refusalOf` of `#qti/import/refusal.ts` builds it from grizzle's error alone. The
 * module imports Effect alone, and it sits with the package's readers rather than the importer, so
 * the command line reads a refusal without loading the importer: its startup graph reaches no
 * `#qti/import/` module.
 */
import { Schema } from "effect";

/**
 * The law a database refusal's constraint states, by the constraint's name (its id less the
 * `constraint <schema>.` or `key <schema>.` before it): `Named`, a name the law table holds, with
 * the rule the table gives it; `Unnamed`, a name it does not hold, the name alone.
 */
export const RefusedLaw = Schema.Union([
  Schema.TaggedStruct("Named", { name: Schema.String, rule: Schema.String }),
  Schema.TaggedStruct("Unnamed", { name: Schema.String }),
]);

/**
 * The rows a database refusal names, as grizzle reports them (`R.Refused`'s `violating`):
 * `Confirmed`, the violating rows, each its key as JSON text (a fact's key places it: its package,
 * its document's path and, for an element's, its `start`); `ConcurrentChange`, none left, because a
 * concurrent change supplied what was missing.
 */
export const RefusalWitness = Schema.Union([
  Schema.TaggedStruct("Confirmed", { rows: Schema.NonEmptyArray(Schema.String) }),
  Schema.TaggedStruct("ConcurrentChange", {}),
]);

/**
 * Where a refusal comes from: `Reader`, the reader, the ZIP container, the package reader or the
 * codec, before any row exists, with the `entry` it refused, the document it could not read, the
 * entry the container or the reader named, or the package itself for a refusal of the whole;
 * `Judge`, admission's markup judge, with the entry and the laws it found broken; `Domain`, a value
 * the database's domain `schema`.`domain` refused (grizzle's `R.DomainRefused`), which names no row
 * or field; or `Database`, a constraint the database refused the write by (grizzle's `R.Refused`),
 * its id as grizzle names it, the law it states, the source of that law where the table holds it,
 * and the rows it names.
 *
 * PENDING(N-WRITES B20, Tue 15 Dec 08:00Z): DomainRefused gains its witness row and field; the
 * `Domain` case gains them as its relation, row key and field.
 * PENDING(N-EMIT2 typed law, Wed 16 Dec 06:00Z): R.Refused and R.DomainRefused return the law typed
 * (its declared name, kind and source span) from the generated module, so the `Database` case's
 * `law` and `sources` read it, never the constraint's name.
 */
export const RefusalOrigin = Schema.Union([
  Schema.TaggedStruct("Reader", { entry: Schema.String }),
  Schema.TaggedStruct("Judge", { entry: Schema.String, laws: Schema.Array(Schema.String) }),
  Schema.TaggedStruct("Domain", { domain: Schema.String, schema: Schema.String }),
  Schema.TaggedStruct("Database", {
    constraint: Schema.String,
    law: RefusedLaw,
    sources: Schema.Array(Schema.String),
    witness: RefusalWitness,
  }),
]);

/**
 * The origin of a refusal the reader, the container or the codec made of one entry.
 *
 * @param entry - The entry refused, or the package for a refusal of the whole.
 * @returns The origin.
 */
export const readerOriginOf = (entry: string): typeof RefusalOrigin.Type => ({
  _tag: "Reader",
  entry,
});

/**
 * The origin of a refusal admission's markup judge made (`#qti/grammar/judge.ts`,
 * `#qti/import/admit.ts`): the entry it judged and the laws it found broken there, by the law
 * table's names, none for a package law that names no law of the table.
 *
 * @param entry - The entry's path in its package.
 * @param laws - The laws broken.
 * @returns The origin.
 */
export const judgeOriginOf = (
  entry: string,
  laws: readonly string[],
): typeof RefusalOrigin.Type => ({ _tag: "Judge", entry, laws });
