/**
 * Where a refused import's refusal comes from, as a value both the importer and the command line
 * read: the reader, the container or the codec, which refuse a package before any row exists, or
 * the database, which names the laws its outcome refused the write under.
 *
 * The database's account is one case of {@link RefusalOrigin}, never four optional fields, so a
 * refusal either carries how grizzle decided its laws, the laws, their sources and its witness
 * together or carries none of them, and a reader switches on the case rather than testing each
 * field. The laws are read once, where `refusalOf` of `#pantry/import/refusal.ts` builds the
 * refusal from the outcome alone, into the facts every reader prints. The module imports Effect
 * alone, and it sits with the package's readers rather than the importer, so the command line reads
 * a refusal without loading the importer: its startup graph reaches no `#pantry/import/` module.
 */
import type * as g from "@bjornpagen/grizzle";
import { Schema } from "effect";

/**
 * The kinds of witness a database refusal names its row by, checked against the kinds of grizzle's
 * `Witness` both ways: a kind it adds or drops fails to compile here.
 */
const witnessKinds = {
  drawn: "drawn",
  key: "key",
  unreported: "unreported",
  unreproduced: "unreproduced",
} as const satisfies { readonly [Kind in g.Witness["kind"]]: Kind };

/**
 * How a database refusal names the row that broke its laws: `key`, grizzle's key witness, the
 * violating row's key fields, a deferred foreign key's among them; `drawn`, the same where the
 * database draws a field of that key as its statement writes the row (an instant its clock stamps,
 * a place its insert stamps), each such field named by what draws it, never by a value;
 * `unreported`, no row, for a constraint PostgreSQL checks by itself or a law no stated row breaks
 * as grizzle judges it; `unreproduced`, no row, for a deferred foreign key whose unmatched row a
 * concurrent commit changed before grizzle read it, the law named alone.
 */
export const WitnessKind = Schema.Literals(Object.values(witnessKinds));

/**
 * The name of one decision of a refusal, how it decides its laws, in grizzle's `BrokenLaws` or the
 * importer's reading of it (`RefusalOf` of `#pantry/import/refusal.ts`): its kind, and for `above`
 * what grizzle found of the login's own laws after it (`own`).
 */
export type RefusalDecision<R> = R extends {
  readonly kind: "above";
  readonly own: infer Own extends string;
}
  ? `above ${Own}`
  : R extends { readonly kind: infer Kind extends string }
    ? Kind
    : never;

/**
 * A refusal that names laws: every shape of grizzle's `BrokenLaws` but `missing`, which only a
 * `ChangeSet.update` at a key its relation holds no row at is refused by, names no law, and no
 * write of qti-pie sends (grizzle 73c2ddb53).
 */
export type LawRefusal = Exclude<g.BrokenLaws, { readonly kind: "missing" }>;

/**
 * The decisions of grizzle's `BrokenLaws` that name laws ({@link LawRefusal}), by name
 * ({@link RefusalDecision}), checked against it both ways: a decision it adds or drops fails to
 * compile here.
 */
const refusalDecisions = {
  "above every": "above every",
  "above none": "above none",
  "above unjudged": "above unjudged",
  every: "every",
  first: "first",
  some: "some",
} as const satisfies {
  readonly [Decision in RefusalDecision<LawRefusal>]: Decision;
};

/**
 * How grizzle decided the laws a database refusal names, as its outcome says (grizzle-engine
 * `types/changeset/changeset.ts` `BrokenLaws`, at the vendored commit), by the outcome's shape:
 * `every`, each law named is broken; `first`, the laws of the CHECK PostgreSQL tried first, and the
 * row may break others too; `some`, at least one law named is broken, and nothing grizzle holds
 * says which. Each `above` shape names first the law of a level above the login's that PostgreSQL
 * refused the write by, which the login's host holds no predicate of, and then says what grizzle
 * found of the login's own laws on the rows the refused statement states: `above every`, the rest
 * of the laws, each one the first stated row that breaks one breaks, that row the witness; `above
 * none`, every row written holds them; `above unjudged`, nothing is said of them. Every law but
 * that first one is the login's own. A refusal reports it as it is and never decides more than the
 * outcome does.
 */
export const RefusedKind = Schema.Literals(Object.values(refusalDecisions));

/**
 * One law a database refusal names: its `text`, the law as grizzle's outcome names it, written by
 * Effect's `Formatter.format` for a person to read; and, for a law the table holds (`Named`), the
 * `name` and `rule` the law table gives it, both or neither, never one alone (`Unnamed`). A program
 * reads which law broke by its `name`.
 *
 * The text is no JSON: `Formatter.format` writes a bigint as `1n`. The law stays display text
 * because grizzle has no encoder or decoder of its `Law` or its IR, and will never have one, as its
 * owner ruled on 2026-11-08: the database is the whole constraint engine, so a refusal prints what
 * the database states, each law's display text.
 */
export const RefusedLaw = Schema.Union([
  Schema.TaggedStruct("Named", { name: Schema.String, rule: Schema.String, text: Schema.String }),
  Schema.TaggedStruct("Unnamed", { text: Schema.String }),
]);

/**
 * Where a refusal comes from: `Reader`, the reader, the ZIP container, the package reader or the
 * codec, before any row exists, with the `entry` it refused, the document it could not read, the
 * entry the container or the reader named, or the package itself for a refusal of the whole;
 * `Judge`, admission's host judge, with the entry and the laws it found broken; `Domain`, a value
 * of a package's rows its column's domain refuses, judged by grizzle's own evaluator before any SQL
 * (`#pantry/import/domains.ts`), with the entry it is of, its relation and field, and how the value
 * is refused (`domain`: outside its type's domain or patterns, a text past its byte bound among
 * them; else the codec's fault, `textNul` say); or
 * `Database`, an `invariant-rejected` outcome, with how grizzle
 * decided its laws, every law it named, the source of every law the table holds (none where it
 * holds none of them) and its witness's kind.
 */
export const RefusalOrigin = Schema.Union([
  Schema.TaggedStruct("Reader", { entry: Schema.String }),
  Schema.TaggedStruct("Judge", { entry: Schema.String, laws: Schema.Array(Schema.String) }),
  Schema.TaggedStruct("Domain", {
    entry: Schema.String,
    fault: Schema.String,
    field: Schema.String,
    relation: Schema.String,
  }),
  Schema.TaggedStruct("Database", {
    kind: RefusedKind,
    laws: Schema.NonEmptyArray(RefusedLaw),
    sources: Schema.Array(Schema.String),
    witness: WitnessKind,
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
 * The origin of a refusal admission's host judge made (`#pantry/grammar/judge.ts`,
 * `#pantry/import/admit.ts`): the entry it judged and the laws it found broken there, by the law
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
