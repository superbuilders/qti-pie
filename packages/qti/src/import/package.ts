/**
 * The importer's front door: packages admission kept (`#qti/import/admit.ts`) in, each stored
 * under the name its caller gave it, or one named refusal.
 *
 * Each package is built into its rows once (`admitPackage` of `#qti/import/program.ts`); its media
 * files' bytes are already in the content-addressed store (`MediaStore` of
 * `#qti/package/media.ts`), put there by its caller before admission took each by its digest
 * (`heldEntriesOf` of `#qti/import/admit.ts`), so no stored row names bytes the store lacks; then
 * the rows of the whole batch are written by one call of the uploader login's narrowest write that
 * holds every relation they fill (`#qti/qti/logins.schema.ts`): a batch of stimuli by
 * `insertStimulusWrite`, of items and stimuli by `insertItemWrite`, of tests alone by
 * `insertTestWrite`, any other by `insertPackageWrite`, so an item's publish never names a test
 * relation (design T, "Writes"). Every row states its own package, so one call founds the batch,
 * one transaction.
 *
 * The write only inserts, and every row is keyed by its package's name, so a package under a new
 * name is inserted whole, the same package again under its name is grizzle's `unchanged`, and
 * another package under a stored name is refused on the keys the two share: nothing stored is ever
 * replaced, and nothing is minted. A commit with no answer, grizzle's `commitUnknown`, is settled
 * by importing the batch again, which answers `unchanged` for each package that commit stored. No
 * retry lives here.
 *
 * @module
 */
import type * as g from "@bjornpagen/grizzle/schema";
import * as gRun from "@bjornpagen/grizzle/run";
import { isObject } from "@bjornpagen/grizzle-text/json";
import { Array as Arr, Duration, Effect, Order, Result, Schema } from "effect";
import type { QtiPackage } from "#qti/import/admit.ts";
import {
  appendAll,
  emptyInsert,
  packageNameOf,
  textDigestOf,
  writtenRelations,
} from "#qti/import/extract.ts";
import type { Insert, WrittenRelation } from "#qti/import/extract.ts";
import { admitPackage, batchTraitsOf, foreignTraitsOf } from "#qti/import/program.ts";
import type { PackageProgram } from "#qti/import/program.ts";
import { refusalOf } from "#qti/import/refusal.ts";
import { ImportRefused } from "#qti/import/rules.ts";
import { nameHexOf } from "#qti/qti/limits.ts";

/**
 * Every error a write's or a read's call can answer, whatever constraints the write can be refused
 * for: grizzle Next's `WriteError` of any constraint ids, a read's `ReadError` among them.
 */
export type ImportCallError = gRun.WriteError<gRun.RefusalKeys>;

/**
 * A call's errors but the database's refusals (`R.Refused`, `R.DomainRefused`), which the import
 * names as a `PackagesRefused`.
 */
export type UnrefusedCallError = Exclude<ImportCallError, gRun.Refused | gRun.DomainRefused>;

/**
 * One name a batch states for content other than what holds it: the package's name, the digest of
 * the stored entries that hold it (`held`, `Package.digest`), whether the store holds it (`store`)
 * or another package of the batch states it (`batch`), and the digest this package states
 * (`offered`), each as hex.
 */
const NameClash = Schema.Struct({
  by: Schema.Literals(["batch", "store"]),
  held: Schema.String,
  offered: Schema.String,
  package: Schema.String,
});

/**
 * A batch refused before its write because it states a package's name for other content than the
 * name holds: a package's name keys every row it is stored as and is never given to a second
 * content (`Package`'s key), so the import refuses the name by itself rather than write a call the
 * database must refuse. Nothing of the batch was written.
 */
export class PackageNameHeld extends Schema.TaggedError<PackageNameHeld>()("PackageNameHeld", {
  clashes: Schema.NonEmptyArray(NameClash),
}) {
  /**
   * Each name and the content that holds it, then the repair.
   */
  override get message(): string {
    const clashes = this.clashes
      .map(({ by, held, offered, package: name }) =>
        by === "store"
          ? `the name ${name} holds the stored content ${held}, not ${offered}`
          : `the name ${name} is stated for ${held} and for ${offered} in one batch`,
      )
      .join("; ");

    return `A package's name is given to one content only, and ${clashes}. Nothing of the batch was written; import each package under its own content's name, or the batch again without these.`;
  }
}

/**
 * A refusal of a batch with the packages it is of: by the database, the package of the row its
 * witness keys, or every package of the batch where it names none; by the read of another
 * package's item traits one of its packages needs, the packages whose item refs name the package
 * whose read was refused; or before the write, the packages whose names the batch states for other
 * content ({@link PackageNameHeld}). The batch is one transaction, so a refusal stores none of its
 * packages; the caller imports the rest again without the ones named.
 */
export class PackagesRefused extends Schema.TaggedError<PackagesRefused>()("PackagesRefused", {
  packages: Schema.NonEmptyArray(Schema.String),
  refusal: Schema.Union([ImportRefused, PackageNameHeld]),
}) {
  /**
   * The packages and the refusal, in one sentence.
   */
  override get message(): string {
    if (this.refusal._tag === "PackageNameHeld") {
      return `The packages ${this.packages.join(", ")} were refused: ${this.refusal.message}`;
    }

    return this.packages.length === 1
      ? `The package ${this.packages[0]} was refused: ${this.refusal.message}`
      : `One of the packages ${this.packages.join(", ")} was refused, the database naming no one of them: ${this.refusal.message}`;
  }
}

/**
 * What an import did with one package, under its name: stored it under a name the database did
 * not hold (`accepted`), or found the database holding it already (`unchanged`).
 */
export interface Imported {
  readonly outcome: "accepted" | "unchanged";
  readonly package: g.Sha256;
}

/**
 * What every insert write reads back: `founded`, the packages whose `Package` row the call added
 * (`publishOf` of `#qti/qti/logins.schema.ts`), a batch's every other package being one the
 * database held already.
 */
export interface FoundedRows {
  readonly founded: ReadonlyArray<{ readonly package: g.Sha256 }>;
}

/**
 * `insertStimulusWrite`'s input: a stimulus write's rows of a batch, each relation's caller rows
 * under its name ({@link stimulusInsertOf}).
 */
export type StimulusRows = ReturnType<typeof stimulusInsertOf>;

/**
 * `insertItemWrite`'s input: an item write's rows of a batch ({@link itemInsertOf}).
 */
export type ItemRows = ReturnType<typeof itemInsertOf>;

/**
 * `insertTestWrite`'s input: a test write's rows of a batch ({@link testInsertOf}).
 */
export type TestRows = ReturnType<typeof testInsertOf>;

/**
 * `itemTraitsOf`'s input (`qtiOf` of `#qti/qti/schema.schema.ts`): the packages whose items'
 * traits are read, its relation parameter `packages`.
 */
export interface ItemTraitsInput {
  readonly packages: ReadonlyArray<{ readonly package: g.Sha256 }>;
}

/**
 * `itemTraitsOf`'s rows: each item of the packages asked, by its package and path, with its trait,
 * as a test states it at its own package (`ItemRefTrait`).
 */
export type ItemTraitRows = ReadonlyArray<{
  readonly package: g.Sha256;
  readonly path: string;
  readonly trait: Insert["ItemRefTrait"][number]["trait"];
}>;

/**
 * `storedContentOf`'s input (`#qti/qti/logins.schema.ts`): the texts' digests asked, its relation
 * parameter `digests`.
 */
export interface StoredContentInput {
  readonly digests: ReadonlyArray<{ readonly digest: g.Sha256 }>;
}

/**
 * `storedContentOf`'s rows: each digest asked whose text the database stores.
 */
export type StoredContentRows = ReadonlyArray<{ readonly digest: g.Sha256 }>;

/**
 * `storedPackagesOf`'s input (`#qti/qti/logins.schema.ts`): the packages' names asked, its relation
 * parameter `packages`.
 */
export interface StoredPackagesInput {
  readonly packages: ReadonlyArray<{ readonly package: g.Sha256 }>;
}

/**
 * `storedPackagesOf`'s rows: each name asked that the database stores, with the digest of the
 * stored entries that hold it (`Package`).
 */
export type StoredPackageRows = ReadonlyArray<{
  readonly digest: g.Sha256;
  readonly package: g.Sha256;
}>;

/**
 * The uploader's seven programs an import calls, as a generated module of qti's content
 * installation exports them: the four insert writes of `publishesOf`, `storedContentOf`,
 * `storedPackagesOf` and the `Qti` level's `itemTraitsOf` (`uploaderAppOf` of
 * `#qti/qti/logins.schema.ts`), each served on logins `L` to roles `R`, each write refused for its
 * own constraints (`KItem`, `KPackage`, `KStimulus`, `KTest`). This record is the one binding
 * between the generated module and the import: {@link importCallsOf} maps a batch onto it, and
 * nothing else names a generated program.
 *
 * PENDING(qti generate): the generated module that supplies this record, whose export names are
 * the one thing it still waits on. qti's content installation does not generate at this pin:
 * grizzle refuses five GZ0090 in the uploader's insert writes (`#qti/qti/logins.schema.ts`:287,
 * :296 and :314, R4-AGG), so no module exports these programs and no caller binds the record.
 */
export interface UploaderPrograms<
  L extends string,
  R extends string,
  KItem extends gRun.RefusalKeys,
  KPackage extends gRun.RefusalKeys,
  KStimulus extends gRun.RefusalKeys,
  KTest extends gRun.RefusalKeys,
> {
  readonly insertItemWrite: gRun.Write<ItemRows, FoundedRows, KItem, L, R>;
  readonly insertPackageWrite: gRun.Write<Insert, FoundedRows, KPackage, L, R>;
  readonly insertStimulusWrite: gRun.Write<StimulusRows, FoundedRows, KStimulus, L, R>;
  readonly insertTestWrite: gRun.Write<TestRows, FoundedRows, KTest, L, R>;
  readonly itemTraitsOf: gRun.Read<ItemTraitsInput, ItemTraitRows, L, R>;
  readonly storedContentOf: gRun.Read<StoredContentInput, StoredContentRows, L, R>;
  readonly storedPackagesOf: gRun.Read<StoredPackagesInput, StoredPackageRows, L, R>;
}

/**
 * What a call through {@link UploaderPrograms} needs: the caller's login's session and a deadline.
 */
export type UploaderServices<Login extends string> = gRun.QueryDb<Login> | gRun.Deadline;

/**
 * The calls an import makes ({@link importCallsOf} for the uploader's programs): write a batch's
 * rows, given the batch's packages they are of, naming the packages the write founded; read which
 * of some texts the database stores, by their digests' hex; read which of some packages' names it
 * stores, and for which digests; and read another package's item traits. The one seam every
 * published write is driven through: a caller whose write unions the batch's Qti rows with rows of
 * its own level (Timeback's `load*Published`) builds them from the packages it is handed, its own
 * documents `P`, a split half handed only its own; and a test of the batch's split drives it with
 * calls of its own. The write names the packages it founded, which the import keys by their names'
 * hex ({@link nameHexOf}) itself.
 */
export interface ImportCalls<P, Rq> {
  readonly itemTraits: (
    itemPackages: readonly g.Sha256[],
  ) => Effect.Effect<ItemTraitRows, gRun.ReadError, Rq>;
  readonly storedContent: (
    digests: readonly g.Sha256[],
  ) => Effect.Effect<ReadonlySet<string>, gRun.ReadError, Rq>;
  readonly storedPackages: (
    names: readonly g.Sha256[],
  ) => Effect.Effect<StoredPackageRows, gRun.ReadError, Rq>;
  readonly write: (
    insert: Insert,
    packages: Arr.NonEmptyReadonlyArray<P>,
  ) => Effect.Effect<Iterable<g.Sha256>, ImportCallError, Rq>;
}

/**
 * The packages a write founded, from its read-back.
 *
 * @param outcome - The write's outcome.
 * @returns The packages whose `Package` row the call added.
 */
const foundedOf = (outcome: FoundedRows): readonly g.Sha256[] =>
  outcome.founded.map((row) => row.package);

/**
 * Write a batch's rows as `who` in one call of the narrowest write that names every relation they
 * fill: a batch of stimuli by `insertStimulusWrite`, of items and stimuli by `insertItemWrite`, of
 * tests alone by `insertTestWrite`, any other by `insertPackageWrite`.
 *
 * @param programs - The uploader's programs.
 * @param who - The uploader principal the call runs as.
 * @param insert - The batch's rows.
 * @returns The packages the call founded. Fails with the call's error.
 */
const writeRowsOf = <
  L extends string,
  R extends string,
  Login extends L,
  KItem extends gRun.RefusalKeys,
  KPackage extends gRun.RefusalKeys,
  KStimulus extends gRun.RefusalKeys,
  KTest extends gRun.RefusalKeys,
>(
  programs: UploaderPrograms<L, R, KItem, KPackage, KStimulus, KTest>,
  who: gRun.Principal<Login, R>,
  insert: Insert,
): Effect.Effect<readonly g.Sha256[], ImportCallError, UploaderServices<Login>> => {
  const filled = writtenRelations.filter((relation) => insert[relation].length > 0);
  const holds = (relations: ReadonlySet<string>) =>
    filled.every((relation) => relations.has(relation));

  if (holds(writeRelations.insertStimulusWrite)) {
    return Effect.map(
      gRun.write(programs.insertStimulusWrite, stimulusInsertOf(insert), who),
      foundedOf,
    );
  }

  if (holds(writeRelations.insertItemWrite)) {
    return Effect.map(gRun.write(programs.insertItemWrite, itemInsertOf(insert), who), foundedOf);
  }

  if (holds(writeRelations.insertTestWrite)) {
    return Effect.map(gRun.write(programs.insertTestWrite, testInsertOf(insert), who), foundedOf);
  }

  return Effect.map(gRun.write(programs.insertPackageWrite, insert, who), foundedOf);
};

/**
 * The import's calls through the uploader's programs, each run as `who`: each write by the
 * narrowest write program that names every relation the batch fills ({@link writeRowsOf}),
 * `storedContentOf`, `storedPackagesOf` and `itemTraitsOf`. They write the rows alone and read
 * nothing of the documents they are handed, so they serve any caller's documents `P`, `bulkLoad`'s
 * among them.
 *
 * @param programs - The uploader's programs, as its generated module exports them.
 * @param who - The uploader principal every call runs as, on its login.
 * @returns The calls.
 */
export const importCallsOf = <
  P,
  L extends string,
  R extends string,
  Login extends L,
  KItem extends gRun.RefusalKeys,
  KPackage extends gRun.RefusalKeys,
  KStimulus extends gRun.RefusalKeys,
  KTest extends gRun.RefusalKeys,
>(
  programs: UploaderPrograms<L, R, KItem, KPackage, KStimulus, KTest>,
  who: gRun.Principal<Login, R>,
): ImportCalls<P, UploaderServices<Login>> => ({
  itemTraits: (itemPackages) =>
    gRun.read(
      programs.itemTraitsOf,
      { packages: itemPackages.map((itemPackage) => ({ package: itemPackage })) },
      who,
    ),
  storedContent: (digests) =>
    Effect.map(
      gRun.read(programs.storedContentOf, { digests: digests.map((digest) => ({ digest })) }, who),
      (rows) => new Set(rows.map(({ digest }) => digest.toHex())),
    ),
  storedPackages: (names) =>
    gRun.read(
      programs.storedPackagesOf,
      { packages: names.map((name) => ({ package: name })) },
      who,
    ),
  write: (insert) => writeRowsOf(programs, who, insert),
});

/**
 * The packages a refusal's rows key, by their names' hex: each confirmed row's `package`, which a
 * key's JSON writes as base64, as grizzle's JSON writes every digest (`R.json`); none for a
 * domain's refusal, which names no row, or a refusal a concurrent change left with none.
 *
 * @param error - The refusal.
 * @returns The packages' names' hex.
 */
const keyedPackagesOf = (error: gRun.Refused | gRun.DomainRefused): readonly string[] => {
  if (error._tag === "DomainRefused" || error.violating.tag === "ConcurrentChange") {
    return [];
  }

  return Arr.dedupe(
    error.violating.rows.flatMap(({ json }) => {
      const keyed = isObject(json) ? json.members.get("package") : undefined;

      return typeof keyed === "string" ? [Uint8Array.fromBase64(keyed).toHex()] : [];
    }),
  );
};

/**
 * Name a refused call's refusal (`refusalOf` of `#qti/import/refusal.ts`) as a refusal of
 * `names`' packages: those of them its rows key, where they key any; every one of `names` where
 * they key none. Fail with any other call error as it is.
 *
 * @param names - The packages the call writes, or whose read it is, by their names' hex.
 * @returns A handler of the call's error.
 */
const refusedAs =
  (names: Arr.NonEmptyReadonlyArray<string>) =>
  (error: ImportCallError): Effect.Effect<never, PackagesRefused | UnrefusedCallError> => {
    if (error._tag !== "Refused" && error._tag !== "DomainRefused") {
      return Effect.fail(error);
    }

    const keyed = keyedPackagesOf(error);
    const named = names.filter((name) => keyed.includes(name));
    const packages: Arr.NonEmptyReadonlyArray<string> = Arr.isReadonlyArrayNonEmpty(named)
      ? named
      : names;
    const refusal = refusalOf(error);

    return Effect.annotateCurrentSpan({
      refused: error._tag === "Refused" ? error.constraint : `${error.schema}.${error.domain}`,
      rules: refusal.rules.join("|"),
    }).pipe(Effect.andThen(Effect.fail(new PackagesRefused({ packages, refusal }))));
  };

/**
 * A stimulus write's rows of an insert (`insertStimulusWrite`): its package, texts, documents and
 * media.
 *
 * @param insert - The batch's rows.
 * @returns The write's rows.
 */
const stimulusInsertOf = (insert: Insert) => ({
  Content: insert.Content,
  DigitalMaterial: insert.DigitalMaterial,
  Document: insert.Document,
  Media: insert.Media,
  MediaReference: insert.MediaReference,
  Package: insert.Package,
});

/**
 * An item write's rows of an insert (`insertItemWrite`): a stimulus write's, the declaration and
 * processing facts, and an item's own.
 *
 * @param insert - The batch's rows.
 * @returns The write's rows.
 */
const itemInsertOf = (insert: Insert) => ({
  Choice: insert.Choice,
  Content: insert.Content,
  CustomOperatorCall: insert.CustomOperatorCall,
  CustomOperatorDefinition: insert.CustomOperatorDefinition,
  CustomOperatorOperand: insert.CustomOperatorOperand,
  DeclarationName: insert.DeclarationName,
  DigitalMaterial: insert.DigitalMaterial,
  Document: insert.Document,
  DocumentReference: insert.DocumentReference,
  Interaction: insert.Interaction,
  InteractionExpectedLength: insert.InteractionExpectedLength,
  InteractionExpectedLines: insert.InteractionExpectedLines,
  ItemMode: insert.ItemMode,
  Media: insert.Media,
  MediaReference: insert.MediaReference,
  NormalMaximum: insert.NormalMaximum,
  OperandLiteral: insert.OperandLiteral,
  OperandVariable: insert.OperandVariable,
  OutcomeExternalScored: insert.OutcomeExternalScored,
  OutcomeHiddenFromCandidate: insert.OutcomeHiddenFromCandidate,
  Package: insert.Package,
  RubricBlockView: insert.RubricBlockView,
  Scope: insert.Scope,
  ScorerRubric: insert.ScorerRubric,
  TypedDeclarationName: insert.TypedDeclarationName,
  UncountingEndAttempt: insert.UncountingEndAttempt,
});

/**
 * A test write's rows of an insert (`insertTestWrite`): a stimulus write's, the declaration and
 * processing facts, and a test's own.
 *
 * @param insert - The batch's rows.
 * @returns The write's rows.
 */
const testInsertOf = (insert: Insert) => ({
  AdaptivePoolItem: insert.AdaptivePoolItem,
  AdaptiveRef: insert.AdaptiveRef,
  AdaptiveRefTarget: insert.AdaptiveRefTarget,
  AdaptiveSection: insert.AdaptiveSection,
  Content: insert.Content,
  CustomOperatorCall: insert.CustomOperatorCall,
  CustomOperatorDefinition: insert.CustomOperatorDefinition,
  CustomOperatorOperand: insert.CustomOperatorOperand,
  DeclarationName: insert.DeclarationName,
  DigitalMaterial: insert.DigitalMaterial,
  Document: insert.Document,
  DocumentReference: insert.DocumentReference,
  ForeignPrefixedRead: insert.ForeignPrefixedRead,
  ItemRefSection: insert.ItemRefSection,
  ItemRefTrait: insert.ItemRefTrait,
  LateSubmission: insert.LateSubmission,
  MaxAttempts: insert.MaxAttempts,
  MaxTime: insert.MaxTime,
  Media: insert.Media,
  MediaReference: insert.MediaReference,
  MinTime: insert.MinTime,
  NormalMaximum: insert.NormalMaximum,
  OperandLiteral: insert.OperandLiteral,
  OperandVariable: insert.OperandVariable,
  OutcomeExternalScored: insert.OutcomeExternalScored,
  OutcomeHiddenFromCandidate: insert.OutcomeHiddenFromCandidate,
  Package: insert.Package,
  PackagedReference: insert.PackagedReference,
  RubricBlockView: insert.RubricBlockView,
  Scope: insert.Scope,
  ScorerRubric: insert.ScorerRubric,
  Section: insert.Section,
  SectionShuffle: insert.SectionShuffle,
  SessionControl: insert.SessionControl,
  Subsection: insert.Subsection,
  TestIdentifier: insert.TestIdentifier,
  TestMember: insert.TestMember,
  TestPart: insert.TestPart,
  TestPartTitle: insert.TestPartTitle,
  TestRoot: insert.TestRoot,
  TypedDeclarationName: insert.TypedDeclarationName,
  UndeliverableTest: insert.UndeliverableTest,
  UnlimitedAttempts: insert.UnlimitedAttempts,
});

/**
 * The relations each narrow write names, read off its rows' builder, so the two never disagree;
 * the package write names every one.
 */
const writeRelations = {
  insertItemWrite: new Set<string>(Object.keys(itemInsertOf(emptyInsert()))),
  insertStimulusWrite: new Set<string>(Object.keys(stimulusInsertOf(emptyInsert()))),
  insertTestWrite: new Set<string>(Object.keys(testInsertOf(emptyInsert()))),
} as const;

/**
 * A program with its texts by digest, each text hashed once for the batch's every use, and every
 * caller's document of the batch admitted to it: one content is one package, written once, while
 * each document that holds it is handed to the write, whose own rows (a Timeback key's version)
 * are each document's.
 */
interface Written<P = QtiPackage> extends PackageProgram {
  readonly sources: Arr.NonEmptyReadonlyArray<P>;
  readonly texts: ReadonlyMap<string, Insert["Content"][number]>;
}

/**
 * Every relation the writes insert but `Content`, whose rows a batch states once each.
 */
const factRelations = writtenRelations.filter(
  (relation): relation is Exclude<WrittenRelation, "Content"> => relation !== "Content",
);

/**
 * Concatenate a batch's inserts, relation by relation, a row at a time: a spread of a relation's
 * rows would pass each as an argument. The arrays hold the packages' rows, never copies. Each text
 * is one row however many packages state it, none where the database stores it already
 * (`storedContentOf`: a text is sent once), and the texts are sorted by digest, so two writes never
 * deadlock on them.
 *
 * @param programs - The batch's programs.
 * @param stored - The digests, as hex, of the batch's texts the database stores.
 * @returns The batch's rows.
 */
const batchInsertOf = <P>(
  programs: Arr.NonEmptyReadonlyArray<Written<P>>,
  stored: ReadonlySet<string>,
): Insert => {
  const into = emptyInsert();
  const texts = new Map<string, Insert["Content"][number]>();
  for (const program of programs) {
    appendAll(into, program.insert, factRelations);

    for (const [digest, row] of program.texts) {
      if (!stored.has(digest)) {
        texts.set(digest, row);
      }
    }
  }

  into.Content = [...texts]
    .toSorted(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0))
    .map(([, row]) => row);

  return into;
};

/**
 * The digests, as hex, of a batch's texts the database stores already, read once for the batch by
 * `storedContentOf`, so a split never reads them again.
 *
 * @param calls - The import's calls.
 * @param programs - The batch's programs.
 * @returns The stored digests.
 */
const storedDigestsOf = <P, Rq>(
  calls: ImportCalls<P, Rq>,
  programs: readonly Written<P>[],
): Effect.Effect<ReadonlySet<string>, gRun.ReadError, Rq> => {
  const digests = new Map(
    programs.flatMap((program) =>
      [...program.texts.keys()].map(
        (hex) => [hex, textDigestOf(program.texts.get(hex)?.text ?? "")] as const,
      ),
    ),
  );

  return calls.storedContent([...digests.values()]);
};

/**
 * What a batch's writes did: the packages they founded.
 */
interface WriteOutcome {
  readonly founded: ReadonlySet<string>;
}

/**
 * Write a batch, splitting it where grizzle refuses the call as past its transaction's share of the
 * lock table (`R.OverShare`, admitted by the write's footprint before anything is sent):
 * the batch in two halves, in order, each written alone, recursing, so a batch near the bound is
 * split by construction and no number of the bound is restated here. A single package past the
 * bound is refused with grizzle's error, naming the bound. Each half is its own transaction: where
 * a later half is refused, the halves before it stay stored, and the refusal names the refused
 * half's packages alone ({@link refusedAs} at each write). The halves keep the batch's order, so an
 * item is written before a test of the batch that names it, and a text a half wrote is sent by no
 * later half.
 *
 * @param calls - The import's calls.
 * @param programs - The batch's programs, in order.
 * @param stored - The digests, as hex, of the texts the database holds before the batch.
 * @returns The packages the writes founded.
 */
const writeSplit = <P, R>(
  calls: ImportCalls<P, R>,
  programs: Arr.NonEmptyReadonlyArray<Written<P>>,
  stored: ReadonlySet<string>,
): Effect.Effect<WriteOutcome, PackagesRefused | UnrefusedCallError, R> =>
  calls
    .write(
      batchInsertOf(programs, stored),
      Arr.flatMap(programs, ({ sources }) => sources),
    )
    .pipe(
      Effect.map((founded): WriteOutcome => ({
        founded: new Set(Array.from(founded, (name) => nameHexOf(name))),
      })),
      Effect.catch(
        (error): Effect.Effect<WriteOutcome, PackagesRefused | UnrefusedCallError, R> => {
          if (error._tag !== "OverShare" || programs.length === 1) {
            return refusedAs(Arr.map(programs, ({ package: name }) => nameHexOf(name)))(error);
          }

          const [left, right] = Arr.splitAtNonEmpty(programs, Math.ceil(programs.length / 2));
          if (!Arr.isReadonlyArrayNonEmpty(right)) {
            return refusedAs(Arr.map(programs, ({ package: name }) => nameHexOf(name)))(error);
          }

          return Effect.flatMap(writeSplit(calls, left, stored), (first) =>
            Effect.map(
              writeSplit(
                calls,
                right,
                new Set([...stored, ...left.flatMap((program) => [...program.texts.keys()])]),
              ),
              (second): WriteOutcome => ({
                founded: new Set([...first.founded, ...second.founded]),
              }),
            ),
          );
        },
      ),
    );

/**
 * Order a batch for its writes: every package before a test of the batch that names one of its
 * items (`qti-package:`), then by name, so two batches that share packages write them, and lock
 * their keys, in one order.
 *
 * @param programs - The batch's programs.
 * @returns Them, ordered.
 */
const orderedOf = <P>(
  programs: Arr.NonEmptyReadonlyArray<Written<P>>,
): Arr.NonEmptyReadonlyArray<Written<P>> => {
  const named = new Set(
    programs.flatMap(({ foreign }) => foreign.map(({ itemPackage }) => nameHexOf(itemPackage))),
  );
  const rank = (program: Written<P>): number =>
    program.insert.TestRoot.length > 0 && !named.has(nameHexOf(program.package)) ? 1 : 0;

  return Arr.sort(
    programs,
    Order.combine(
      Order.mapInput(Order.Number, rank),
      Order.mapInput(Order.String, (program: Written<P>): string => nameHexOf(program.package)),
    ),
  );
};

/**
 * Import packages admission kept, each named by its content, through an import's calls, the
 * uploader's programs' ({@link importCallsOf}) or a caller's own. A package imported alone is a
 * batch of one.
 *
 * Builds every package's rows, reads which of the batch's names the database stores and for which
 * digests (`storedPackagesOf`, {@link unchangedNamesOf}), reads the traits of each item of a package
 * outside the batch that an item ref of a package to write names, all of them in one read across
 * the batch (`itemTraitsOf`), states the traits of the batch's own items for the batch's tests
 * (`batchTraitsOf`), reads once which of its texts the database stores, then writes the packages
 * the database does not hold in one call ({@link writeSplit}), every package before a test that
 * names it and then by name. Each package is named by its content ({@link packageNameOf}) and
 * judged by the same laws as alone: a package no stored package has the content of is `accepted`;
 * the same content again is the same name, stored for the same digest, `unchanged`, and reaches no
 * write, so an import run again, or run after a commit no one answered, writes nothing it stored; a
 * batch holding one content twice writes it once and reports it twice; a name the store or the
 * batch holds for other content refuses the batch before any write. The call is one transaction, so
 * a refusal refuses it whole, `PackagesRefused` naming the package where the database names it,
 * unless grizzle refused it as past its share and it was written in halves, each its own
 * transaction ({@link writeSplit}). A database refusal is never read as success: a package stored
 * by a concurrent import between the read and the write is refused, and imported again is
 * `unchanged`.
 *
 * A bulk load's contract, for its callers: a load runs in phases, stimuli and items before tests,
 * each phase committed whole by every writer before the next starts, and each phase ends by
 * refreshing the planner's statistics: `bulkLoad` (`#qti/import/bulk.ts`) drives it.
 *
 * @param calls - The import's calls, the uploader's programs' ({@link importCallsOf}).
 * @param packages - The packages, at least one.
 * @returns What the import did with each package, in the batch's order. Fails with
 *   `PackagesRefused` naming the package and the rules the database refused it under, or the names
 *   the batch states for other content ({@link PackageNameHeld}); and with grizzle's own error
 *   otherwise.
 */
export const importPackagesThrough = <P extends QtiPackage, R>(
  calls: ImportCalls<P, R>,
  packages: Arr.NonEmptyReadonlyArray<P>,
): Effect.Effect<Arr.NonEmptyReadonlyArray<Imported>, PackagesRefused | UnrefusedCallError, R> =>
  Effect.withSpan(importBatch(calls, packages), "import.importPackages");

/**
 * The body of {@link importPackagesThrough}.
 *
 * @param calls - The import's calls.
 * @param packages - The packages.
 * @returns What the import did with each package.
 */
const importBatch = <P extends QtiPackage, R>(
  calls: ImportCalls<P, R>,
  packages: Arr.NonEmptyReadonlyArray<P>,
) =>
  Effect.flatMap(
    Effect.forEach(packages, (pkg) => {
      const name = packageNameOf(pkg);

      return admitPackage(pkg, name).pipe(
        Effect.map((program): Admitted<P> => ({ program, source: pkg })),
        Effect.mapError((refusal) => new PackagesRefused({ packages: [nameHexOf(name)], refusal })),
      );
    }),
    (admitted) => importAdmittedThrough(calls, admitted),
  );

/**
 * One package of a batch as its write takes it: its program (`admitPackage` of
 * `#qti/import/program.ts`, in this thread or an admission worker's) and the caller's document
 * it is of, which the write is handed.
 */
export interface Admitted<P> {
  readonly program: PackageProgram;
  readonly source: P;
}

/**
 * The names of a batch no write takes, decided before any write against what the store holds:
 * each name the store holds for the digest the batch states, its package `unchanged` as it stands.
 * A name the store holds for another digest, or one the batch states for two digests, refuses the
 * batch, naming each such package; every other name is written, and the database judges it. A
 * package's name keys every row it is stored as (`Package`), so a name is given to one content
 * only, and a stored package written again would be refused by its founding, never answered as a
 * no-op.
 *
 * @param claims - Every `Package` row the batch states, in its order: each name with the digest of
 *   the stored entries it names.
 * @param stored - The rows `storedPackagesOf` read for the batch's names.
 * @returns The names no write takes, as hex. Fails with `PackagesRefused` naming every package
 *   whose name the store or the batch holds for other content, in the batch's order
 *   ({@link PackageNameHeld}).
 */
export const unchangedNamesOf = (
  claims: ReadonlyArray<{ readonly digest: g.Sha256; readonly package: g.Sha256 }>,
  stored: StoredPackageRows,
): Result.Result<ReadonlySet<string>, PackagesRefused> => {
  const held = new Map(
    stored.map(({ digest, package: name }) => [nameHexOf(name), digest.toHex()] as const),
  );
  const stated = new Map<string, string>();
  const clashes = new Map<string, typeof NameClash.Type>();
  const unchanged = new Set<string>();
  for (const { digest, package: name } of claims) {
    const hex = nameHexOf(name);
    const offered = digest.toHex();
    const inStore = held.get(hex);
    const inBatch = stated.get(hex) ?? offered;
    stated.set(hex, inBatch);
    const clash: typeof NameClash.Type | undefined =
      inStore !== undefined && inStore !== offered
        ? { by: "store", held: inStore, offered, package: hex }
        : inBatch !== offered
          ? { by: "batch", held: inBatch, offered, package: hex }
          : undefined;
    if (clash !== undefined) {
      clashes.set(`${clash.by}\u0000${hex}\u0000${offered}`, clash);
    } else if (inStore !== undefined) {
      unchanged.add(hex);
    }
  }
  const [first, ...rest] = clashes.values();

  return first === undefined
    ? Result.succeed(unchanged)
    : Result.fail(
        new PackagesRefused({
          packages: [
            first.package,
            ...Arr.dedupe(rest.map(({ package: name }) => name)).filter(
              (name) => name !== first.package,
            ),
          ],
          refusal: new PackageNameHeld({ clashes: [first, ...rest] }),
        }),
      );
};

/**
 * Write a batch of admitted packages through a write's calls: {@link importPackagesThrough} past
 * admission, for a caller that built the programs itself, as `bulkLoad`'s admission workers do.
 *
 * @param calls - The write's calls.
 * @param admitted - The batch's programs, each with the caller's document. Two of one name are one
 *   package, written once.
 * @returns What the import did with each package, in the batch's order. Fails with
 *   `PackagesRefused` where the write's refusal names the packages it refused, or where the batch
 *   states a name for other content than holds it ({@link unchangedNamesOf}).
 */
export const importAdmittedThrough = <P, R>(
  calls: ImportCalls<P, R>,
  admitted: Arr.NonEmptyReadonlyArray<Admitted<P>>,
) =>
  Effect.gen(function* importPackages() {
    const byName = new Map<string, { readonly program: PackageProgram; readonly sources: P[] }>();
    for (const { program, source } of admitted) {
      const hex = nameHexOf(program.package);
      const held = byName.get(hex);
      if (held === undefined) {
        byName.set(hex, { program, sources: [source] });
      } else {
        held.sources.push(source);
      }
    }
    const [oneName, ...moreNames] = [...byName.values()];
    if (oneName === undefined) {
      return yield* Effect.die(new Error("a batch of at least one package named none"));
    }
    const once: Arr.NonEmptyReadonlyArray<typeof oneName> = [oneName, ...moreNames];
    const programs = Arr.map(once, ({ program }) => program);
    const names = Arr.map(programs, ({ package: name }) => nameHexOf(name));
    const storedPackages = yield* calls
      .storedPackages(Arr.map(programs, ({ package: name }) => name))
      .pipe(Effect.catch(refusedAs(names)));
    const unchanged = yield* Effect.fromResult(
      unchangedNamesOf(
        admitted.flatMap(({ program }) => program.insert.Package),
        storedPackages,
      ),
    );
    const writtenAll = once.flatMap(({ program, sources }): Written<P>[] => {
      const [first, ...rest] = sources;

      return first === undefined || unchanged.has(nameHexOf(program.package))
        ? []
        : [
            {
              ...program,
              sources: [first, ...rest],
              texts: new Map(
                program.insert.Content.map((row) => [textDigestOf(row.text).toHex(), row] as const),
              ),
            },
          ];
    });
    const [oneWritten, ...moreWritten] = writtenAll;
    const outcome =
      oneWritten === undefined
        ? { founded: new Set<string>() }
        : yield* writeFresh(calls, programs, [oneWritten, ...moreWritten]);

    yield* Effect.annotateCurrentSpan({
      founded: outcome.founded.size,
      media: programs.reduce((sum, program) => sum + program.media.length, 0),
      packages: admitted.length,
      unchanged: programs.length - writtenAll.length,
    });

    return Arr.map(admitted, ({ program }): Imported => ({
      outcome: outcome.founded.has(nameHexOf(program.package)) ? "accepted" : "unchanged",
      package: program.package,
    }));
  });

/**
 * Write the packages of a batch the store does not hold unchanged ({@link unchangedNamesOf}): the
 * traits of each item of a package outside the batch that one of their item refs names, read in one
 * call; the traits of the batch's own items, every program of the batch stating its own; which of
 * their texts the database stores; then the packages, in halves where grizzle refuses the call as
 * past its share ({@link writeSplit}).
 *
 * @param calls - The import's calls.
 * @param programs - Every program of the batch, each name once, whose items' traits the batch's
 *   tests may name.
 * @param written - The programs to write, each name once.
 * @returns The packages the writes founded.
 */
const writeFresh = <P, R>(
  calls: ImportCalls<P, R>,
  programs: Arr.NonEmptyReadonlyArray<PackageProgram>,
  written: Arr.NonEmptyReadonlyArray<Written<P>>,
) =>
  Effect.gen(function* writeFreshPackages() {
    const batched = batchTraitsOf(programs);
    const outside = Map.groupBy(
      written.flatMap((program) =>
        program.foreign
          .filter(({ itemPackage }) => !batched.has(nameHexOf(itemPackage)))
          .map(({ itemPackage }) => ({ itemPackage, referrer: nameHexOf(program.package) })),
      ),
      ({ itemPackage }) => nameHexOf(itemPackage),
    );
    const names = Arr.map(written, ({ package: name }) => nameHexOf(name));
    const outsideNames = [...outside.values()].flatMap(([first]) =>
      first === undefined ? [] : [first.itemPackage],
    );
    const naming = Arr.dedupe(
      [...outside].flatMap(([, referrers]) => referrers.map(({ referrer }) => referrer)),
    );
    const read = Map.groupBy(
      outsideNames.length === 0
        ? []
        : yield* calls
            .itemTraits(outsideNames)
            .pipe(Effect.catch(refusedAs(Arr.isReadonlyArrayNonEmpty(naming) ? naming : names))),
      ({ package: itemPackage }) => nameHexOf(itemPackage),
    );
    const traits = yield* Effect.forEach(written, (program) =>
      foreignTraitsOf(program.package, program.foreign, (itemPackages) =>
        Effect.succeed(
          itemPackages.flatMap((itemPackage) =>
            (batched.get(nameHexOf(itemPackage)) ?? read.get(nameHexOf(itemPackage)) ?? []).map(
              ({ path, trait }) => ({
                package: itemPackage,
                path,
                trait,
              }),
            ),
          ),
        ),
      ),
    );
    const withTraits = Arr.map(written, (program, at): Written<P> => ({
      ...program,
      insert: {
        ...program.insert,
        ItemRefTrait: [...program.insert.ItemRefTrait, ...(traits[at] ?? [])],
      },
    }));
    const stored = yield* storedDigestsOf(calls, withTraits).pipe(Effect.catch(refusedAs(names)));
    const [elapsed, outcome] = yield* writeSplit(calls, orderedOf(withTraits), stored).pipe(
      Effect.timed,
    );

    yield* Effect.annotateCurrentSpan({ applyMillis: Duration.toMillis(elapsed) });
    yield* Effect.logDebug("import applied", {
      applyMillis: Duration.toMillis(elapsed),
      founded: [...outcome.founded],
    });

    return outcome;
  });

/**
 * Import packages through the uploader's programs, each call run as `who`
 * ({@link importPackagesThrough} over {@link importCallsOf}).
 *
 * @param programs - The uploader's programs, as its generated module exports them.
 * @param who - The uploader principal every call runs as, on its login.
 * @param packages - The packages, at least one.
 * @returns What the import did with each package, as {@link importPackagesThrough}.
 */
export const importPackages = <
  L extends string,
  R extends string,
  Login extends L,
  KItem extends gRun.RefusalKeys,
  KPackage extends gRun.RefusalKeys,
  KStimulus extends gRun.RefusalKeys,
  KTest extends gRun.RefusalKeys,
>(
  programs: UploaderPrograms<L, R, KItem, KPackage, KStimulus, KTest>,
  who: gRun.Principal<Login, R>,
  packages: Arr.NonEmptyReadonlyArray<QtiPackage>,
) =>
  importPackagesThrough(
    importCallsOf<QtiPackage, L, R, Login, KItem, KPackage, KStimulus, KTest>(programs, who),
    packages,
  );
