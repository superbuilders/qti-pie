/**
 * The importer's front door: a package as `readPackage` read it (`#pantry/import/read.ts`) in, the
 * package stored under the name its caller gave it out, or one named refusal (plan W5, Q5.15; the
 * W5 amendment's A, C19 and C22).
 *
 * The read package is built into its rows once (`importRowsOf` of `#pantry/import/program.ts`, the
 * rows an application writes itself with its own grizzle `Db` where it needs the package in a
 * transaction of its own), its directory never read again. Its media files' bytes are put in the
 * content-addressed store first (`MediaStore` of `#pantry/package/media.ts`), each under the
 * SHA-256 its `Media` row states, so no stored row names bytes the store lacks; then the rows are
 * written by the uploader login's `insertWrite` member, the one ChangeSet step
 * (`#pantry/qti/logins.ts`) that `grizzle generate` compiled into the login's served file, applied
 * once to those rows. The caller passes its own `Db`'s workload, of any login whose workload serves
 * `insertWrite` (grizzle's `MemberHandle`), `UploaderApp`'s over `Qti` or an application's own.
 * This module is a convenience over that one apply, made once: it names a refusal's QTI rules, and
 * every other failure is the call's own typed `CallError`.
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
import { Duration, Effect, Option } from "effect";
import { foreignTraitsOf, programOf } from "#pantry/import/program.ts";
import type { QtiPackage } from "#pantry/import/read.ts";
import { lawsOfRefusal, refusalOf } from "#pantry/import/refusal.ts";
import type { WitnessPlace } from "#pantry/import/refusal.ts";
import { writtenFactsOf } from "#pantry/import/write.ts";
import type { PlacedDocument } from "#pantry/import/write.ts";
import type { Composed } from "#pantry/model/composed.ts";
import { nodePathOf } from "#pantry/model/node-path.ts";
import { nodeCharactersOf } from "#pantry/model/characters.ts";
import type { FlatRows } from "#pantry/model/xdm.ts";
import type { ImportRefused } from "#pantry/import/rules.ts";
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
 * @param documents - The package's documents, as the import placed and read them.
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
 * What an import did, under the package's name: stored a package under a name the database did not
 * hold (`accepted`), or found the database holding it already, the same rows under its name
 * (`unchanged`), which a write whose first commit got no answer and committed finds too.
 */
export interface Imported {
  readonly outcome: "accepted" | "unchanged";
  readonly package: QtiPackage["name"];
}

/**
 * Import a package `readPackage` read under its name, through a `Db`'s workload, `db.workload` of
 * any uploader login, and the content-addressed store its media files' bytes go to.
 *
 * Builds every row from the package's documents and files, reading nothing of its directory and
 * minting nothing, puts every media file's bytes in the store, which holds them under the digest it
 * computes, the one its `Media` row states (`digestOf`), reads the traits of every item of another
 * package its item refs name through the workload's `itemTraitsOf` (`foreignTraitsOf`), then
 * applies the rows and those traits as one ChangeSet through the workload's `insertWrite`. The name
 * is the one `readPackage` was given: a package under a name no package holds is `accepted`; the
 * same package again under its name is `unchanged`; another package under a stored name is refused
 * on the keys the two share, `ImportRefused` naming them, since a name is one revision for as long
 * as it stands. The apply is made once: a transient refusal, which changed nothing, fails the
 * import with grizzle's `transient` `CallError`, and a commit with no answer fails it with
 * `commitUnknown`; importing the package again is the caller's, and answers `unchanged` where that
 * commit landed, since the write only inserts. Its member is grizzle's `MemberHandle` of the
 * program the login serves. The media files' bytes are put once per digest, as many at once as the
 * machine has CPUs: the store is content-addressed, so two files of one digest are one put.
 *
 * @param workload - The uploader `Db`'s workload: its `insertWrite` and `itemTraitsOf` members.
 * @param pkg - The package, as `readPackage` read it under its name.
 * @returns The package's name and what the import did. Fails with `MediaUnstored` when the store
 *   refuses a media file's bytes, before anything is written to the database; with `ImportRefused`
 *   naming the rules the database refused the package under; and with grizzle's own error when the
 *   database failed for a reason that is not a refusal.
 */
export const importPackage = Effect.fn("import.importPackage")(function* importPackage(
  workload: {
    readonly insertWrite: gRuntime.MemberHandle<typeof insertWrite>;
    readonly itemTraitsOf: gRuntime.MemberHandle<typeof itemTraitsOf>;
  },
  pkg: QtiPackage,
): Effect.fn.Return<Imported, ImportRefused | UnrefusedCallError | MediaUnstored, MediaStore> {
  const store = yield* MediaStore;
  const program = yield* programOf(pkg);
  const rows = {
    insert: writtenFactsOf(program.inputs),
    media: program.media,
    package: program.package,
  };
  const name = rows.package;
  const distinct = new Map(rows.media.map((file) => [file.digest.toHex(), file.bytes] as const));

  yield* Effect.forEach(distinct.values(), (bytes) => store.put(bytes), {
    concurrency: PUT_CONCURRENCY,
    discard: true,
  });

  const foreign = yield* foreignTraitsOf(rows.insert.PackageItemRef, (itemPackage) =>
    workload.itemTraitsOf.once({ facts: {}, params: { package: itemPackage } }),
  ).pipe(
    Effect.catch((error): Effect.Effect<never, ImportRefused | UnrefusedCallError> =>
      error._tag === "refused" ? nameRefusal(error, program.documents) : Effect.fail(error),
    ),
  );
  const [elapsed, outcome] = yield* workload.insertWrite
    .once({
      facts: { insert: { ...rows.insert, ItemRefTrait: foreign } },
      params: { package: name },
    })
    .pipe(
      Effect.catch((error): Effect.Effect<never, ImportRefused | UnrefusedCallError> =>
        error._tag === "refused" ? nameRefusal(error, program.documents) : Effect.fail(error),
      ),
      Effect.timed,
    );

  yield* Effect.annotateCurrentSpan({
    applyMillis: Duration.toMillis(elapsed),
    media: rows.media.length,
    outcome: outcome._tag,
    package: name,
  });

  if (outcome._tag === "accepted") {
    yield* Effect.logDebug(
      "import applied",
      Object.fromEntries(outcome.counts.map((c) => [c.relation, `+${c.added}`] as const)),
    );
  }

  return { outcome: outcome._tag, package: name };
});
