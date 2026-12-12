/**
 * The import's program before the database (design T, section (e), step 2): a package admission
 * kept (`#pantry/import/admit.ts`) in, every row it is stored as out, built once and minting
 * nothing, so one package built twice is one set of rows and written twice is grizzle's
 * `unchanged`.
 *
 * {@link admitPackage} gives an application the rows to write with its own grizzle `Db`, in its own
 * transaction, once its store holds every media file: the ledger's publisher unions them with its
 * own strata, and pantry's own import (`#pantry/import/package.ts`) writes them through the
 * uploader login's write. Every row states its own `package`, so one write founds a batch.
 *
 * @module
 */
import type * as g from "@bjornpagen/grizzle";
import { Effect, Option } from "effect";
import type { DocumentRoot, MediaEntry, QtiPackage } from "#pantry/import/admit.ts";
import { boundBreachesOf } from "#pantry/import/bounds.ts";
import { lawBreachesOf } from "#pantry/import/fact-laws.ts";
import { judgeOriginOf } from "#pantry/package/refusal-origin.ts";
import { isLawName } from "#pantry/import/refusal.ts";
import { lawTable } from "#pantry/vocab/laws.ts";
import { factsOf, insertNamed } from "#pantry/import/extract.ts";
import { ImportRefused } from "#pantry/import/rules.ts";
import type { ForeignItemRef, Insert } from "#pantry/import/extract.ts";
import { nameHexOf } from "#pantry/qti/limits.ts";
import type { PackagePath } from "#pantry/qti/limits.ts";

/**
 * Everything one package is written as: its name; every row of its insert, the facts of every
 * relation of `insertPackageWrite` (`#pantry/qti/logins.ts`), `[]` where it has none; its media
 * entries, whose bytes the store takes under the digests the `Media` rows state; its documents'
 * canonical texts; and its foreign item refs, whose traits the caller reads from the other
 * packages before it writes ({@link foreignTraitsOf}).
 */
export interface PackageProgram {
  readonly documents: readonly {
    readonly path: PackagePath;
    readonly root: DocumentRoot;
    readonly text: string;
  }[];
  readonly foreign: readonly ForeignItemRef[];
  readonly insert: Insert;
  readonly media: readonly MediaEntry[];
  readonly package: g.Sha256;
}

/**
 * Build what a package is written as ({@link PackageProgram}): the extractor's rows of every
 * document and entry (`factsOf` of `#pantry/import/extract.ts`), each text of them held to its
 * field's declared byte bound (`#pantry/import/bounds.ts`). It opens no database: the host judged
 * the markup at admission, and the database judges the facts' keys, containments and declared
 * types.
 *
 * @param pkg - The package, as admission kept it.
 * @param name - Its name: `packageNameOf` of `#pantry/import/extract.ts` for a package pantry
 *   imports itself, or the digest a level above pantry names it by.
 * @returns The program. Fails with `ImportRefused` under `key-text-bound` where a text of its rows
 *   is past its field's bound, naming the first and counting the rest.
 */
export const admitPackage = Effect.fn("import.admitPackage")(function* admitPackage(
  pkg: QtiPackage,
  name: g.Sha256,
): Effect.fn.Return<PackageProgram, ImportRefused> {
  const { foreign, insert } = factsOf(pkg, name);
  const [breach, ...more] = boundBreachesOf(insert);
  if (breach !== undefined) {
    const entry = Option.getOrElse(breach.path, () => nameHexOf(name));

    return yield* new ImportRefused({
      detail: `${entry}: ${breach.relation}.${breach.field} holds a text of ${String(breach.bytes)} UTF-8 bytes, past the ${String(breach.bound)} its declaration bounds it to. Shorten the text${more.length > 0 ? `, and ${String(more.length)} more text(s) past their bounds` : ""}`,
      origin: {
        _tag: "Bound",
        bound: breach.bound,
        bytes: breach.bytes,
        entry,
        field: breach.field,
        relation: breach.relation,
      },
      rules: ["key-text-bound"],
    });
  }

  const [lawBreach, ...moreBreaches] = lawBreachesOf(insert);
  if (lawBreach !== undefined) {
    const entry = lawBreach.path === "" ? nameHexOf(name) : lawBreach.path;
    const { law } = lawBreach;

    return yield* new ImportRefused({
      detail: `${entry}: the ${lawBreach.relation} at (${lawBreach.terms.join(", ")}) = (${lawBreach.values.join(", ")}) breaks "${law}", which needs ${lawBreach.missing}. Change the document so the law holds${moreBreaches.length > 0 ? `; ${String(moreBreaches.length)} more fact(s) break a stored law` : ""}`,
      origin: judgeOriginOf(entry, [law]),
      rules: isLawName(law) ? [lawTable[law].rule] : [],
    });
  }

  yield* Effect.annotateCurrentSpan({ documents: pkg.documents.length, media: pkg.media.length });

  return {
    documents: pkg.documents.map(({ path, root, text }) => ({ path, root, text })),
    foreign,
    insert,
    media: pkg.media,
    package: name,
  };
});

/**
 * A package's program under another name: its rows re-stated ({@link insertNamed} of
 * `#pantry/import/extract.ts`), its foreign item refs as they are (they name other packages). What
 * a level above pantry names a package by after admission, from the program itself (Timeback's
 * bundle digest, which reads the package's external references): the program is then exactly the
 * one {@link admitPackage} builds under that name.
 *
 * @param program - The program.
 * @param name - The new name.
 * @returns The program under `name`.
 */
export const programNamed = (program: PackageProgram, name: g.Sha256): PackageProgram => ({
  ...program,
  insert: insertNamed(program.insert, program.foreign, name),
  package: name,
});

/**
 * The traits of the items of other packages a package's item refs name, as its write states them
 * (`ItemRefTrait`): for each foreign item ref, each trait `traitsOf` reads of its item in the
 * item's own package, at the item ref's element. A write reads no other package's rows, so its
 * caller reads them before it (`itemTraitsOf` of the uploader workload, the item's package sealed,
 * so they stand as read), and "Every trait stated" and "Trait of its item" hold what it states
 * equal to the item's traits at the write's COMMIT: a trait read wrongly refuses the write, never
 * stands. Every package the refs name is read in one call, however many item refs name its items.
 *
 * @param pkg - The package the item refs are of.
 * @param refs - The package's foreign item refs.
 * @param traitsOf - Read the traits of some packages' items, by the packages' names, in one call:
 *   each item's package, path and trait.
 * @returns Each item ref's traits, at its element, as `ItemRefTrait` rows.
 */
export const foreignTraitsOf = <Trait, E, R>(
  pkg: g.Sha256,
  refs: Iterable<ForeignItemRef>,
  traitsOf: (
    itemPackages: readonly g.Sha256[],
  ) => Effect.Effect<
    Iterable<{ readonly package: g.Sha256; readonly path: string; readonly trait: Trait }>,
    E,
    R
  >,
): Effect.Effect<
  readonly {
    readonly package: g.Sha256;
    readonly path: string;
    readonly start: bigint;
    readonly trait: Trait;
  }[],
  E,
  R
> => {
  const named = [...refs];
  const itemPackages = [
    ...new Map(
      named.map(({ itemPackage }) => [nameHexOf(itemPackage), itemPackage] as const),
    ).values(),
  ];

  return itemPackages.length === 0
    ? Effect.succeed([])
    : Effect.map(traitsOf(itemPackages), (traits) => {
        const byItem = Map.groupBy(traits, (row) => `${nameHexOf(row.package)}/${row.path}`);

        return named.flatMap(({ itemPackage, itemPath, path, start }) =>
          (byItem.get(`${nameHexOf(itemPackage)}/${itemPath}`) ?? []).map(({ trait }) => ({
            package: pkg,
            path,
            start,
            trait,
          })),
        );
      });
};

/**
 * The traits of the items of a batch's own packages, by package, as `itemTraitsOf` reads a stored
 * package's (`ItemTrait` of `#pantry/qti/traits.ts`): `adaptive` and `templateProcessing` from an
 * item's `ItemMode`, `upload` where it holds an upload interaction, `fileDeclaration` where it
 * declares a variable of base type `file`, and `unscored` where it declares no outcome `SCORE` of
 * single cardinality and base type float. A test of the batch that names an item of another
 * package of the batch states them before either is stored.
 *
 * @param programs - The batch's programs.
 * @returns Each package's item traits, by its name's hex.
 */
export const batchTraitsOf = (
  programs: readonly PackageProgram[],
): ReadonlyMap<
  string,
  readonly { readonly path: string; readonly trait: Insert["ItemRefTrait"][number]["trait"] }[]
> =>
  new Map<
    string,
    readonly { readonly path: string; readonly trait: Insert["ItemRefTrait"][number]["trait"] }[]
  >(
    programs.map((program) => {
      const { insert } = program;
      const modes = new Map<string, Insert["ItemMode"][number]>(
        insert.ItemMode.map((row) => [row.path, row] as const),
      );
      const uploads = new Set<string>(
        insert.Interaction.filter(({ kind }) => kind === "qti-upload-interaction").map(
          ({ path }) => path,
        ),
      );
      const files = new Set<string>(
        insert.TypedDeclarationName.filter(({ baseType }) => baseType === "file").map(
          ({ path }) => path,
        ),
      );
      const scored = new Set<string>(
        insert.TypedDeclarationName.filter(
          (row) =>
            row.identifier === "SCORE" &&
            row.declarationKind === "outcome" &&
            row.cardinality === "single" &&
            row.baseType === "float",
        ).map(({ path }) => path),
      );
      const traits = insert.Document.filter(({ root }) => root === "item").flatMap(({ path }) => {
        const mode = modes.get(path);

        return [
          ...(mode?.adaptive === true ? (["adaptive"] as const) : []),
          ...(mode?.hasTemplateProcessing === true ? (["templateProcessing"] as const) : []),
          ...(mode?.hasPartialCredit === true ? (["partialCredit"] as const) : []),
          ...(mode?.hasAutoplay === true ? (["autoplay"] as const) : []),
          ...(uploads.has(path) ? (["upload"] as const) : []),
          ...(files.has(path) ? (["fileDeclaration"] as const) : []),
          ...(scored.has(path) ? [] : (["unscored"] as const)),
        ].map((trait): { readonly path: string; readonly trait: typeof trait } => ({
          path,
          trait,
        }));
      });

      return [nameHexOf(program.package), traits] as const;
    }),
  );
