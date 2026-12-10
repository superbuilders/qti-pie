/**
 * The importer's front door: a package as `readPackage` read it (`#pantry/import/read.ts`) in, the
 * package stored under the name its caller gave it out, or one named refusal (plan W5, Q5.15; the
 * W5 amendment's A, C19 and C22).
 *
 * The import takes any number of packages in one call (`importPackages`), each judged and sealed
 * as alone, their rows one ChangeSet: one transaction holds every package of the batch or none of
 * them, and a package imported alone is a batch of one.
 *
 * The read package is built into its rows once (`programOf` of `#pantry/import/program.ts`;
 * `importRowsOf` builds the same rows for an application that writes them with its own grizzle `Db`
 * in a transaction of its own), its directory never read again. Its media files' bytes are put in
 * the content-addressed store first (`MediaStore` of `#pantry/package/media.ts`), each under the
 * SHA-256 its `Media` row states, so no stored row names bytes the store lacks; then the rows are
 * written by the uploader login's `insertWrite` member, the one ChangeSet step
 * (`#pantry/qti/logins.ts`) that `grizzle generate` compiled into the login's served file, applied
 * once to those rows. The caller passes its own `Db`'s workload, of any login whose workload serves
 * `insertWrite` (grizzle's `MemberHandle`), `uploaderAppOf`'s login over `Qti` or an application's
 * own. This module is a convenience over that one apply, made once: it names a refusal's QTI rules,
 * and every other failure is the call's own typed `CallError`.
 *
 * The write only inserts, and every row is keyed by the package's name, so a package under a new
 * name is inserted whole, the same package again under its name is grizzle's `unchanged`, and
 * another package under a stored name is refused on the keys the two share: nothing stored is ever
 * replaced, and nothing is minted. So a commit with no answer, which fails the import with
 * grizzle's `commitUnknown`, is settled by importing the package again, which answers whether the
 * database holds it: `unchanged` where it committed, `accepted` where it did not and now has. No
 * retry lives here: a retry belongs to den's durable steps or the platform's redelivery. Two
 * packages that share a manifest identifier are two packages under two names. The apply is one
 * transaction, so the database holds the whole package or nothing of it: there is no split and no
 * completion marker. grizzle writes each relation's rows in one statement, its nested rows past one
 * Bind message through a carrier, a temporary table of the write's own (README, "Sizes"; grizzle
 * `164aeb06`), so no transport bound splits the write.
 */
import type * as g from "@bjornpagen/grizzle";
import type * as gRuntime from "@bjornpagen/grizzle/runtime";
import { availableParallelism } from "node:os";
import { Array as Arr, Duration, Effect, Option, Record as Rec, Schema, Struct } from "effect";
import type { ImportProgram, ImportRows } from "#pantry/import/program.ts";
import { foreignTraitsOf, programOf } from "#pantry/import/program.ts";
import type { QtiPackage } from "#pantry/import/read.ts";
import { lawsOfRefusal, refusalOf } from "#pantry/import/refusal.ts";
import type { WitnessPlace } from "#pantry/import/refusal.ts";
import { packageFactsOf } from "#pantry/import/write.ts";
import type { PlacedDocument } from "#pantry/import/write.ts";
import type { Composed } from "#pantry/model/composed.ts";
import { nodePathOf } from "#pantry/model/node-path.ts";
import { nodeCharactersOf } from "#pantry/model/characters.ts";
import type { FlatRows } from "#pantry/model/xdm.ts";
import { ImportRefused } from "#pantry/import/rules.ts";
import { MediaStore } from "#pantry/package/media.ts";
import type { MediaUnstored } from "#pantry/package/media.ts";
import type { insertWrite, itemTraitsOf } from "#pantry/qti/logins.ts";

/**
 * How many media files the import puts in the store at once: one for each CPU the machine reports,
 * never a number of its own.
 */
const PUT_CONCURRENCY = availableParallelism();

/**
 * Grizzle's call errors but the `refused` one, which the import names as an `ImportRefused`.
 */
export type UnrefusedCallError = Exclude<gRuntime.CallError, { readonly _tag: "refused" }>;

/**
 * An element's string value from its document's rows: its children's characters in slot order, a
 * text, whitespace or entity reference child's `Node.chars` (`nodeCharactersOf`) and every other
 * child's none.
 *
 * @param rows - The document's rows.
 * @param start - The element's position.
 * @returns Its string value.
 */
const textOf = (rows: FlatRows<Composed>, start: bigint): string => {
  const characters = nodeCharactersOf(rows);

  return rows.nodes
    .filter((child) => child.parent === start && child.start !== start)
    .toSorted((left, right) => (left.at < right.at ? -1 : left.at > right.at ? 1 : 0))
    .map((child) => characters.get(child.start) ?? "")
    .join("");
};

/**
 * Place a refusal's witness in the package as the import read it: an element grizzle names by its
 * `Node` key, `(package, path, start)`, as its document's path, its path in the document, its kind
 * and governing type, and its string value: its children's characters in order, as the import
 * writes each child's `Node.chars` (`nodeCharactersOf`), the text the database's
 * `Node.stringValue` folds from them. Any other witness, and a key of a node no document read
 * holds, is placed nowhere.
 *
 * @param documents - The package's documents, as the import placed and read them.
 * @param witness - The refusal's witness.
 * @returns Where it stands, or none.
 */
const witnessPlaceOf = (
  documents: readonly PlacedDocument[],
  witness: g.Witness,
): Option.Option<WitnessPlace> => {
  if (witness.kind !== "key" || witness.relation !== "Node") {
    return Option.none();
  }

  const { path, start } = witness.values;

  return Option.flatMap(
    Option.fromUndefinedOr(documents.find(({ ids }) => ids.path === path)),
    ({ ids, view }) => {
      const byStart = new Map(view.rows.nodes.map((node) => [node.start, node] as const));

      return Option.map(
        Option.fromUndefinedOr(typeof start === "bigint" ? byStart.get(start) : undefined),
        (node) => ({
          document: ids.path,
          governs: node.governs,
          kind: node.kind,
          node: nodePathOf(byStart, node.start),
          text: textOf(view.rows, node.start),
        }),
      );
    },
  );
};

/**
 * The refusal a `refused` call error names, read from it alone (`refusalOf`): how grizzle decided
 * its laws (`refused.kind`), every law it names with the set of their rules, and grizzle's witness.
 * `every` names the laws grizzle judged broken; `first` the laws of the CHECK PostgreSQL tried
 * first, which the row may not be alone in breaking; `some` the laws one PostgreSQL object
 * discharges, at least one of them broken and nothing deciding which. The import judges no law and
 * reads no row of its own to decide more than grizzle did, so a `some` or `first` refusal stays
 * under every rule its laws carry. The witness is the key of the first stated row that breaks a
 * law, or `unreported` for a foreign key and for a law no stated row breaks as grizzle's host
 * judges it. A law no row of the law table names still prints its text, and carries no rule.
 * Naming the laws reads the entries the laws carry alone, which compiles nothing, and that step has
 * a span of its own, which records the laws it named and their rules. Where the witness is an
 * element the import read ({@link witnessPlaceOf}), a law over its text is worded at its place.
 *
 * @param error - The apply's `refused` call error.
 * @param documents - The refused package's documents, as the import placed and read them.
 * @returns Fails with the `ImportRefused` it names.
 */
const nameRefusal = (
  { refused, witness }: Extract<gRuntime.CallError, { readonly _tag: "refused" }>,
  documents: readonly PlacedDocument[],
): Effect.Effect<never, ImportRefused> =>
  Effect.sync(() => refusalOf(refused, witness, witnessPlaceOf(documents, witness))).pipe(
    Effect.tap((built) =>
      Effect.annotateCurrentSpan({
        lawsNamed: lawsOfRefusal(refused).length,
        refusedKind: refused.kind,
        rules: built.rules.join("|"),
      }),
    ),
    Effect.withSpan("import.nameRefusal"),
    Effect.flatMap((refusal) => Effect.fail(refusal)),
  );

/**
 * A refusal of a batch by the database, or by the read of another package's item traits one of its
 * packages needs, with the packages it is of: one package where the refusal names it, the package
 * of the row its witness keys; the packages whose item refs name the package whose read was
 * refused; and every package of the batch where it names none, a witness grizzle could not report
 * or a row keyed by no package. The batch is one transaction, so a refusal stores none of its
 * packages; the caller that wants the rest admitted imports them again without the ones named.
 * `refusal` is the refusal as `ImportRefused` names it, its rules and its detail: the laws grizzle
 * judged broken over the whole call's rows, so where two packages of the batch break laws, the one
 * named carries the other's laws beside its own, and the other is refused again, alone or in the
 * next batch, under its own.
 */
export class PackagesRefused extends Schema.TaggedError<PackagesRefused>()("PackagesRefused", {
  packages: Schema.NonEmptyArray(Schema.String),
  refusal: ImportRefused,
}) {
  /**
   * The packages and the refusal, in one sentence.
   */
  override get message(): string {
    return this.packages.length === 1
      ? `The package ${this.packages[0]} was refused: ${this.refusal.message}`
      : `One of the packages ${this.packages.join(", ")} was refused, the database naming no one of them: ${this.refusal.message}`;
  }
}

/**
 * A batch that names one package twice: two packages of one name are one revision only if they are
 * the same package, so the batch is refused before anything is read or written, naming each
 * repeated name. Name each package once.
 */
export class RepeatedPackageNames extends Schema.TaggedError<RepeatedPackageNames>()(
  "RepeatedPackageNames",
  { packages: Schema.NonEmptyArray(Schema.String) },
) {
  /**
   * The repeated names, in one sentence.
   */
  override get message(): string {
    return `The batch names ${this.packages.join(", ")} more than once. Name each package once in a batch.`;
  }
}

/**
 * What an import did with one package, under its name: stored it under a name the database did
 * not hold (`accepted`), or found the database holding it already, the same rows under its name
 * (`unchanged`), which a write whose first commit got no answer and committed finds too.
 */
export interface Imported {
  readonly outcome: "accepted" | "unchanged";
  readonly package: QtiPackage["name"];
}

/**
 * The uploader workload's members an import calls: `insertWrite` and `itemTraitsOf`, of any login
 * that serves them.
 */
export interface ImportWorkload {
  readonly insertWrite: gRuntime.MemberHandle<typeof insertWrite>;
  readonly itemTraitsOf: gRuntime.MemberHandle<typeof itemTraitsOf>;
}

/**
 * A refusal's witness, as grizzle reports it.
 */
type RefusalWitness = Extract<gRuntime.CallError, { readonly _tag: "refused" }>["witness"];

/**
 * The package of the row a refusal's witness keys, where it keys one by its `package`.
 *
 * @param witness - The refusal's witness.
 * @returns The package's name, or none.
 */
const keyedPackageOf = (witness: RefusalWitness): string | undefined => {
  const keyed =
    witness.kind === "key" || witness.kind === "drawn" ? witness.values["package"] : undefined;

  return typeof keyed === "string" ? keyed : undefined;
};

/**
 * The packages a refusal is of ({@link PackagesRefused}): the package of the row the witness keys,
 * where it keys one by a `package` the call writes or reads, else every package of the call.
 *
 * @param witness - The refusal's witness.
 * @param names - The call's packages' names, in its order.
 * @returns The packages.
 */
const refusedPackagesOf = (
  witness: RefusalWitness,
  names: Arr.NonEmptyReadonlyArray<string>,
): Arr.NonEmptyReadonlyArray<string> => {
  const keyed = keyedPackageOf(witness);

  return keyed !== undefined && names.includes(keyed) ? [keyed] : names;
};

/**
 * Name a refused call's refusal ({@link nameRefusal}) as a refusal of `programs`' packages, the
 * one the witness keys where it keys one ({@link refusedPackagesOf}), its witness placed in that
 * package's documents only where the witness keys a row of it, never in another package's documents
 * at the same path; fail with any other call error as it is.
 *
 * @param programs - The packages the call writes, or whose read it is, as the import built them.
 * @returns A handler of the call's error.
 */
const refusedAs =
  (programs: Arr.NonEmptyReadonlyArray<ImportProgram>) =>
  (error: gRuntime.CallError): Effect.Effect<never, PackagesRefused | UnrefusedCallError> => {
    if (error._tag !== "refused") {
      return Effect.fail(error);
    }

    const packages = refusedPackagesOf(
      error.witness,
      Arr.map(programs, (program) => program.package),
    );
    const keyed = keyedPackageOf(error.witness);
    const documents = programs.find((program) => program.package === keyed)?.documents ?? [];

    return Effect.mapError(
      nameRefusal(error, documents),
      (refusal) => new PackagesRefused({ packages, refusal }),
    );
  };

/**
 * The programs of a batch whose item refs name an item of `itemPackage`: the packages a refused
 * read of its traits is of.
 *
 * @param programs - The batch's programs.
 * @param batch - Their rows, in the same order.
 * @param itemPackage - The package whose read was refused.
 * @returns The programs, every one of the batch where none names it.
 */
const referrersOf = (
  programs: Arr.NonEmptyReadonlyArray<ImportProgram>,
  batch: Arr.NonEmptyReadonlyArray<ImportRows>,
  itemPackage: string,
): Arr.NonEmptyReadonlyArray<ImportProgram> => {
  const naming = new Set(
    batch.flatMap(({ insert, package: pkg }) =>
      insert.PackageItemRef.some((ref) => ref.itemPackage === itemPackage) ? [pkg] : [],
    ),
  );
  const referrers = programs.filter((program) => naming.has(program.package));

  return Arr.isReadonlyArrayNonEmpty(referrers) ? referrers : programs;
};

/**
 * The facts one call inserts, relation by relation, each a mutable array of the relation's rows,
 * which a batch's packages' rows are gathered into ({@link batchInsertOf}).
 */
type Gathered = { [K in keyof ImportRows["insert"]]: ImportRows["insert"][K][number][] };

/**
 * A relation's rows, copied into an array of their own a batch's other packages' rows are
 * appended to: a type-level function, so `Struct.map` gives each relation its own row type.
 */
interface FreshRows extends Struct.Lambda {
  <Row>(rows: readonly Row[]): Row[];
  readonly "~lambda.out": this["~lambda.in"] extends readonly (infer Row)[] ? Row[] : never;
}

/**
 * Copy a relation's rows into an array of their own ({@link FreshRows}).
 */
const freshRows = Struct.lambda<FreshRows>((rows) => [...rows]);

/**
 * Append one package's rows of one relation to the batch's, a row at a time: a spread of a
 * relation's rows would pass each as an argument, past the stack a call's arguments fit in.
 *
 * @param into - The batch's rows.
 * @param from - The package's rows.
 * @param relation - The relation.
 * @returns The batch's rows of the relation.
 */
const gatherInto = <K extends keyof ImportRows["insert"]>(
  into: Gathered,
  from: ImportRows["insert"],
  relation: K,
): Gathered[K] => {
  const rows = into[relation];
  for (const row of from[relation]) {
    rows.push(row);
  }

  return rows;
};

/**
 * Each relation's rows of every package, concatenated in the batch's order: the facts one call
 * inserts, each row keyed by its own package. The arrays hold the packages' rows, never copies.
 *
 * @param batch - Each package's rows.
 * @returns The rows of the batch, one array per relation.
 */
const batchInsertOf = (batch: Arr.NonEmptyReadonlyArray<ImportRows>): Gathered => {
  const [first, ...rest] = batch;
  const into: Gathered = Struct.map(freshRows)(first.insert);

  for (const rows of rest) {
    for (const relation of Struct.keys(into)) {
      gatherInto(into, rows.insert, relation);
    }
  }

  return into;
};

/**
 * Import packages `readPackage` read, each under its name, in one transaction, through a `Db`'s
 * workload, `db.workload` of any uploader login, and the content-addressed store its media files'
 * bytes go to. A package imported alone is a batch of one: there is no other import.
 *
 * Builds every package's rows from its documents and files, reading nothing of its directory and
 * minting nothing, puts every media file's bytes of the batch in the store, once per digest across
 * the batch, which holds them under the digest it computes, the one its `Media` row states
 * (`digestOf`), reads the traits of every item of a package outside the batch that an item ref
 * names through the workload's `itemTraitsOf` (`foreignTraitsOf`), each such package once across
 * the batch, then applies every package's
 * rows and those traits as one ChangeSet through the workload's `insertWrite`, whose resolution
 * derives the traits of the items of the batch's own packages. Each package is judged by the same
 * laws as alone, each its own sealed unit: a package under a name no package holds is `accepted`;
 * the same package again under its name is `unchanged`; another package under a stored name is
 * refused on the keys the two share, since a name is one revision for as long as it stands. The
 * batch is one transaction, so any refusal refuses it whole and stores none of it,
 * `PackagesRefused` naming the package where the database names it; the caller imports the rest
 * again without it. The apply is made once: a transient refusal, which changed nothing, fails the
 * import with grizzle's `transient` `CallError`, and a commit with no answer fails it with
 * `commitUnknown`; importing the batch again is the caller's, and answers `unchanged` for each
 * package that commit stored, since the write only inserts. The media files' bytes are put once
 * per digest, as many at once as the machine has CPUs: the store is content-addressed, so two
 * files of one digest are one put.
 *
 * Its memory is the sum of its packages' own: every package's rows are held until the call, and
 * the batch's arrays hold those rows, never copies of them.
 *
 * A bulk load's contract, for its callers:
 *
 * - **Ascending names, disjoint ranges.** Each writer takes a disjoint, ascending range of package
 *   names and submits its packages sorted by name, never hash-bucketed: every key and index of the
 *   largest relations (`Node`, `Attribute`) leads with `package`, so names in order land each
 *   batch's inserts on a few right-hand leaf pages, but for `Node`'s conditional unique keys. Names
 *   drawn uniformly, as SHA-256 digests are, make each writer's range a digest prefix.
 * - **Phases by reference.** The one reference between packages is an item ref of the scheme
 *   `qti-package:` (spec reading `package-item-ref`), from a test or a section to an item, which
 *   "Package item ref target" holds to an item document of a package stored before the call or
 *   founded by it. So a load runs in phases, the items (and the stimuli, which name no other
 *   package) before the tests, each phase split into name ranges as above, and a phase starts only
 *   once the one before it has committed whole, in every installation the load judges in. A test
 *   whose item is in neither is refused, `PackagesRefused` naming the test and the rule
 *   `package-item-ref-target`; a test in the same batch as the items it names is admitted as if
 *   they were stored before it. Two packages of one batch that each name an item of the other are
 *   admitted together, which no order of single imports admits: a load in phases holds no such
 *   pair. A package of another writer committed between this call's read of its items' traits and
 *   its write is a race the phases rule out: its item's traits, read as none, are refused by "Every
 *   trait stated", the refusal naming the test, which is admitted again once the item's package
 *   stands.
 *
 * @param workload - The uploader `Db`'s workload: its `insertWrite` and `itemTraitsOf` members.
 * @param packages - The packages, each as `readPackage` read it under its name, at least one, no
 *   two of one name (`RepeatedPackageNames`).
 * @returns What the import did with each package, in the batch's order. Fails with `MediaUnstored`
 *   when the store refuses a media file's bytes, before anything is written to the database; with
 *   `PackagesRefused` naming the package and the rules the database refused it under; with
 *   `RepeatedPackageNames` before anything is read where the batch names a package twice; and with
 *   grizzle's own error when the database failed for a reason that is not a refusal.
 */
export const importPackages = Effect.fn("import.importPackages")(function* importPackages(
  workload: ImportWorkload,
  packages: Arr.NonEmptyReadonlyArray<QtiPackage>,
): Effect.fn.Return<
  Arr.NonEmptyReadonlyArray<Imported>,
  PackagesRefused | RepeatedPackageNames | UnrefusedCallError | MediaUnstored,
  MediaStore
> {
  const repeated = Arr.dedupe(
    packages.flatMap(({ name }, at) =>
      packages.findIndex((other) => other.name === name) === at ? [] : [name],
    ),
  );

  if (Arr.isReadonlyArrayNonEmpty(repeated)) {
    return yield* new RepeatedPackageNames({ packages: repeated });
  }

  const store = yield* MediaStore;
  const programs = yield* Effect.forEach(packages, programOf);
  const batch = Arr.map(programs, (program): ImportRows => ({
    insert: packageFactsOf(program.inputs),
    media: program.media,
    package: program.package,
  }));
  const names = Arr.map(batch, (rows) => rows.package);
  const written: ReadonlySet<string> = new Set(names);
  const distinct = new Map(
    batch.flatMap((rows) => rows.media.map((file) => [file.digest.toHex(), file.bytes] as const)),
  );

  yield* Effect.forEach(distinct.values(), (bytes) => store.put(bytes), {
    concurrency: PUT_CONCURRENCY,
    discard: true,
  });

  const foreign = yield* foreignTraitsOf(
    batch.flatMap((rows) => rows.insert.PackageItemRef),
    written,
    (itemPackage) =>
      workload.itemTraitsOf
        .once({ facts: {}, params: { package: itemPackage } })
        .pipe(Effect.catch(refusedAs(referrersOf(programs, batch, itemPackage)))),
  );
  const [elapsed, outcome] = yield* workload.insertWrite
    .once({
      facts: { insert: { ...batchInsertOf(batch), ItemRefTrait: foreign } },
      params: { packages: names.map((name) => ({ package: name })) },
    })
    .pipe(Effect.catch(refusedAs(programs)), Effect.timed);
  const founded: ReadonlySet<string> = new Set(
    Array.from(outcome.reads.founded, (row) => row.package),
  );

  yield* Effect.annotateCurrentSpan({
    applyMillis: Duration.toMillis(elapsed),
    founded: founded.size,
    media: distinct.size,
    outcome: outcome._tag,
    packages: names.length,
  });

  if (outcome._tag === "accepted") {
    yield* Effect.logDebug(
      "import applied",
      Rec.map(outcome.counts, (c) => `+${c.added}`),
    );
  }

  return Arr.map(names, (name): Imported => ({
    outcome: founded.has(name) ? "accepted" : "unchanged",
    package: name,
  }));
});
