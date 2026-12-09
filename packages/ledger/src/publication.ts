/**
 * A package published to a delivery: pantry's rows of it and, beside them, the compile's verdict on
 * each of its items and tests (`CompileVerdict`, `#ledger/ledger.ts`), each of its items, stimuli
 * and tests read-aloud accepted (`SaidDocument`, `#ledger/speech.ts`) and their said sentences
 * (`SaidSentence`), written by the one
 * ChangeSet that founds the package, so each is a fact of the content, sealed with it, which the
 * delivery reads to serve an item for credit (`#ledger/servable.ts`) and to give its read-aloud
 * recordings (`#ledger/served-reads.ts`), and never computes again.
 *
 * The verdict is `@qti-pie/processing`'s, the one compiler every grade runs (`compileItem` and
 * `compileTest`, as `#ledger/grading/programs.ts` compiles a stored document): each document is
 * read from the rows the import writes of it, each element at the `start` it is stored at
 * (`treeInputOf`), and compiled; an item that
 * compiles is a program the grade runs, and one the compiler refuses is stored as written and never
 * served, its refusal's code its verdict. A test is compiled against the items its refs name, each
 * by the item document pantry resolved its href to (`ItemRefDocument`) and keyed by that item's
 * identifier, which is the ref's (pantry's "Item ref identifier", information model §4.1.1), so a
 * test whose item did not compile is refused at that ref.
 *
 * The said sentences are plate's (`saidSentences`, `@qti-pie/plate/speech/voiced`), read from each
 * document's bytes as the export writes them, the bytes the delivery opens it from. A document
 * plate's read-aloud accepts is a `SaidDocument`, however many sentences it says, none among them;
 * one it refuses (its QC level, or a said part that reads to no script) is none and has no
 * sentence, so its page draws no read-aloud control, as plate draws none for it, and its refusals
 * are handed to the host beside the publish's input (`readAloudRefused`), which the host reports.
 * The ledger refuses nothing for them: QC is a profile of read-aloud, and content that never reads
 * aloud is valid QTI 3.0.1 all the same.
 *
 * A host whose publish law holds read-aloud's QC level states it once, in a level of its own above
 * the delivery level, as one containment, so a package with a document read-aloud refuses is
 * refused at its publish's commit, `refused` of kind `above` naming the law, and no caller checks
 * `readAloudRefused` to keep it. The level lists `SpokenDocument` (`#ledger/speech.ts`), every
 * item, stimulus and test of every package, which the law reads as a query, and states every one
 * of them a `SaidDocument`:
 *
 * ```ts
 * import { SaidDocument, SpokenDocument } from "@qti-pie/ledger/speech.ts";
 *
 * g.schema.extend(
 *   [delivery],
 *   "Host",
 *   [SpokenDocument],
 *   [
 *     g.contained(
 *       g.on(SpokenDocument, "package", "path"),
 *       g.on(SaidDocument, "package", "path"),
 *     ),
 *   ],
 * );
 * ```
 *
 * `delivery` is the installation's delivery level or any level above it, and the law is named as
 * the host names its laws (`g.law({ name, source }, ...)`). The ledger's test installation holds
 * this level (`#ledger/test/qc-level.ts`) and its suite (`#ledger/read-aloud-host.db.test.ts`):
 * a package whose stimulus says no sentence publishes, one whose stimulus read-aloud refuses is
 * refused under the law.
 *
 * Wherever the ledger is installed above `Qti`, the one door for publishing a package is the
 * ledger's login, {@link publisherOf}'s `PublisherApp` (`publisher_app`), whose one program,
 * `publish`, writes the package's rows, its verdicts and its said sentences in one transaction: an
 * application lists it in its grizzle config's `logins`, and publishes each package with
 * `db.workload.publish.once(input)`, `input` {@link publishInputOf}'s, after putting its media in
 * its store, and reports the read-aloud refusals beside it (`readAloudRefused`). pantry's
 * `UploaderApp` is the door only for an installation with no ledger: where the ledger is
 * installed, its `insertWrite` alone founds a package with no verdict, which "Compiled at
 * publication" refuses as `refused` of kind `above` (`#ledger/publisher.db.test.ts`).
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import type * as gRuntime from "@bjornpagen/grizzle/runtime";
import { treeXml } from "@qti-pie/pantry/export/render.ts";
import { foreignTraitsOf, importRowsOf } from "@qti-pie/pantry/import/program.ts";
import type { QtiPackage } from "@qti-pie/pantry/import/read.ts";
import { PackageName } from "@qti-pie/pantry/qti/limits.ts";
import { insertWrite, itemTraitsOf, uploaderWrites } from "@qti-pie/pantry/qti/logins.ts";
import { Qti } from "@qti-pie/pantry/qti/schema.ts";
import {
  acceptedItem,
  acceptedTest,
  openAdmitted,
  printedTextRefusal,
  rubricPrintedTextRefusal,
} from "@qti-pie/plate";
import {
  compileItem,
  compileTest,
  joinSizes,
  rubricsOf,
  templateDefaultSizesOf,
  testValueSizesOf,
  valueSizesOf,
} from "@qti-pie/processing";
import type { CompiledItem, CompiledTest, Rubrics, ValueSize } from "@qti-pie/processing";
import { Effect, Option, Result, Schema } from "effect";
import { treeInputOf } from "#ledger/grading/programs.ts";
import { compiledOutcomeOf } from "#ledger/ledger.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";
import { publishedRubricRowsOf, rubricWrites } from "#ledger/rubrics.ts";
import type { PublishedRubric } from "#ledger/rubrics.ts";
import { saidSentenceRowsOf, spokenRoots } from "#ledger/speech.ts";
import type { SpeechRefused } from "#ledger/speech.ts";

/**
 * The relations a publication writes beside pantry's, by name and by the mode a role writes each
 * by: the compile's verdicts, the item refs whose item holds an application of a recorded class,
 * the documents read-aloud accepted and their said sentences, closed, so the publisher's insert
 * list names them.
 */
const publicationWrites = {
  CompileVerdict: "insert",
  RecordedItemRef: "insert",
  SaidDocument: "insert",
  SaidSentence: "insert",
  ...rubricWrites,
} as const;

/**
 * One document of a package as the import read it.
 */
type ListedDocument = QtiPackage["documents"][number];

/**
 * One item ref's item document, as the import resolved it (pantry's `ItemRefDocument`): the test's
 * path and the item's.
 */
interface ItemRefTarget {
  readonly path: string;
  readonly target: string;
}

/**
 * A document of a package the export cannot write in its export charset (pantry's `treeXml`), so
 * the publication has neither its digest, its compile's verdict nor its said sentences, and
 * publishes nothing of the package. The import read the document with crust, which chose that
 * charset as one that writes it, so this is a defect of crust's reader or of pantry's writer: the
 * host reports it naming the document, and no read-aloud refusal stands in for it.
 */
export class DocumentUnwritten extends Schema.TaggedError<DocumentUnwritten>()(
  "DocumentUnwritten",
  { package: Schema.String, path: Schema.String, reason: Schema.String },
) {
  /**
   * The document, why the export could not write it, and where the defect is reported.
   */
  override get message(): string {
    return `The export cannot write ${this.path} of the package ${this.package}, so it is not published: ${this.reason} The import read the document and chose this charset to write it, so this is a defect of crust or pantry; report it with the document.`;
  }
}

/**
 * A document's root and digest as the compiler reads it ({@link treeInputOf}), its export's failure
 * named by the document.
 *
 * @param pkg - The package's name.
 * @param listed - The document, as the import read it.
 * @returns Its input, or {@link DocumentUnwritten}.
 */
const writtenInputOf = (pkg: string, listed: ListedDocument) =>
  Effect.mapError(
    treeInputOf(listed.tree),
    ({ message }) => new DocumentUnwritten({ package: pkg, path: listed.path, reason: message }),
  );

/**
 * The compile's verdict on every item and test of a package, by its path: each item compiled
 * against the rubric versions its publication carries, then each test against the items its refs
 * name.
 *
 * @param pkg - The package's name, which a document the export cannot write is named by.
 * @param documents - The package's documents, as the import read them.
 * @param itemRefs - Every item ref's item document, as the import resolved it.
 * @param rubrics - The rubric versions the publication carries.
 * @returns Each item's and test's path with its verdict, and the programs of the items and tests
 *   that compiled, each item's by its path; {@link DocumentUnwritten} for a document the export
 *   cannot write.
 */
export const verdictsOf = Effect.fn("publication.verdicts")(function* verdictsOf(
  pkg: string,
  documents: readonly ListedDocument[],
  itemRefs: Iterable<ItemRefTarget>,
  rubrics: Rubrics,
) {
  const compiled = new Map<string, CompiledItem>();
  const verdicts: {
    readonly path: string;
    readonly verdict: ReturnType<typeof compiledOutcomeOf>;
  }[] = [];

  for (const listed of documents.filter(({ tree }) => tree.root.kind === "qti-assessment-item")) {
    const { digest, root } = yield* writtenInputOf(pkg, listed);
    const checked = compileItem(root, digest, rubrics);

    if (checked.ok) {
      compiled.set(listed.path, checked.value);
    }

    verdicts.push({ path: listed.path, verdict: compiledOutcomeOf(checked) });
  }

  const refs = [...itemRefs];
  const tests: { readonly path: string; readonly test: CompiledTest }[] = [];

  for (const listed of documents.filter(({ tree }) => tree.root.kind === "qti-assessment-test")) {
    const { digest, root } = yield* writtenInputOf(pkg, listed);
    const members = new Map(
      refs
        .filter(({ path }) => path === listed.path)
        .flatMap(({ target }) => {
          const item = compiled.get(target);

          return item === undefined ? [] : [[item.identifier, item] as const];
        }),
    );

    const checked = compileTest(root, digest, members);

    if (checked.ok) {
      tests.push({ path: listed.path, test: checked.value });
    }

    verdicts.push({ path: listed.path, verdict: compiledOutcomeOf(checked) });
  }

  return { items: compiled, tests, verdicts };
});

/**
 * What each template variable of an item may hold as the default a test's ref gives it
 * (`templateDefaultSizesOf`), by item program, joined over every ref of every test.
 *
 * @param tests - The package's compiled tests.
 * @returns Each item program's template defaults' sizes, by template identifier.
 */
const templateDefaultsOf = (
  tests: readonly CompiledTest[],
): ReadonlyMap<CompiledItem, ReadonlyMap<string, ValueSize>> => {
  const sizes = new Map<CompiledItem, Map<string, ValueSize>>();
  for (const ref of tests.flatMap((test) => test.itemRefs)) {
    const item = sizes.get(ref.item) ?? new Map<string, ValueSize>();
    for (const [template, size] of templateDefaultSizesOf(ref)) {
      const was = item.get(template);
      item.set(template, was === undefined ? size : joinSizes(was, size));
    }

    sizes.set(ref.item, item);
  }

  return sizes;
};

/**
 * Whether an item declares a variable of base type `file`, pantry's trait `fileDeclaration`: an
 * item no test this runtime delivers holds (`DeliveredTest`, `#ledger/delivery.ts`).
 *
 * @param item - The compiled item.
 * @returns Whether one of its declarations is of base type `file`.
 */
const declaresFile = (item: CompiledItem): boolean =>
  [...item.declarations.values()].some(
    ({ type }) => type.cardinality !== "record" && type.base === "file",
  );

/**
 * Judge every item and test of a package that compiled, the documents a delivery serves, by
 * plate's "Printed text bound": each opened from its bytes as the export writes them, as the
 * delivery opens it; an item by `printedTextRefusal`, bounded by what its variables may hold
 * (`valueSizesOf`), its tests' template defaults among them; a test's rubrics by
 * `rubricPrintedTextRefusal`, bounded by what its outcomes may hold (`testValueSizesOf`). A
 * document plate leaves unchecked renders nothing and is not judged, nor is an item that declares a
 * variable of base type `file` ({@link declaresFile}): no delivery serves it (`DeliveredTest`,
 * `#ledger/delivery.ts`), and plate, which opens only what a delivery serves, admits no such
 * declaration.
 *
 * @param pkg - The package's name, which a document the export cannot write is named by.
 * @param documents - The package's documents, as the import read them.
 * @param items - The compiled items, by path.
 * @param tests - The compiled tests, each with its path.
 * @returns Nothing, or the first document's refusal; {@link DocumentUnwritten} for a document the
 *   export cannot write.
 */
const printedTextOf = Effect.fn("publication.printedText")(function* printedTextOf(
  pkg: string,
  documents: readonly ListedDocument[],
  items: ReadonlyMap<string, CompiledItem>,
  tests: readonly { readonly path: string; readonly test: CompiledTest }[],
) {
  const defaults = templateDefaultsOf(tests.map(({ test }) => test));
  const compiledTests = new Map(tests.map(({ path, test }) => [path, test]));
  for (const listed of documents) {
    const compiled = items.get(listed.path);
    const item = compiled === undefined || declaresFile(compiled) ? undefined : compiled;
    const test = compiledTests.get(listed.path);
    if (item === undefined && test === undefined) {
      continue;
    }

    const verdict = yield* Effect.flatMap(
      Effect.mapError(
        treeXml(listed.tree),
        ({ message }) =>
          new DocumentUnwritten({ package: pkg, path: listed.path, reason: message }),
      ),
      (bytes) => openAdmitted(listed.path, bytes),
    );
    if (item !== undefined) {
      const refusal = Option.flatMap(acceptedItem(verdict), (accepted) =>
        printedTextRefusal(accepted, valueSizesOf(item, defaults.get(item) ?? new Map())),
      );
      if (Option.isSome(refusal)) {
        return yield* Effect.fail(refusal.value);
      }
    }

    if (test !== undefined) {
      const refusal = Option.flatMap(acceptedTest(verdict), (accepted) =>
        rubricPrintedTextRefusal(accepted, testValueSizesOf(test)),
      );
      if (Option.isSome(refusal)) {
        return yield* Effect.fail(refusal.value);
      }
    }
  }
});

/**
 * The documents plate reads aloud, by their root (`spokenRoots`, `#ledger/speech.ts`).
 */
const spokenKinds: ReadonlySet<string> = new Set(spokenRoots);

/**
 * What read-aloud made of every item, stimulus and test of a package, each document read by
 * `saidSentenceRowsOf` (`#ledger/speech.ts`) from its bytes as the export writes them: each
 * document plate's read-aloud accepts, its `SaidDocument` row, a document that says no sentence
 * among them, and its said sentences' rows; and each document it refuses, which has neither. Only
 * a read-aloud refusal is kept beside the rows: a document the export cannot write fails the whole
 * read, as {@link DocumentUnwritten}, never a refusal in the list.
 *
 * @param pkg - The package's name, which a refusal names.
 * @param documents - The package's documents, as the import read them.
 * @returns Every accepted document's row, every said sentence's row, and every refused document's
 *   refusals; {@link DocumentUnwritten} for a document the export cannot write.
 */
export const saidOfPackage = Effect.fn("publication.said")(function* saidOfPackage(
  pkg: string,
  documents: readonly ListedDocument[],
) {
  const read = yield* Effect.forEach(
    documents.filter(({ tree }) => spokenKinds.has(tree.root.kind)),
    (listed) =>
      Effect.flatMap(
        Effect.mapError(
          treeXml(listed.tree),
          ({ message }) =>
            new DocumentUnwritten({ package: pkg, path: listed.path, reason: message }),
        ),
        (bytes) =>
          Effect.result(
            Effect.map(saidSentenceRowsOf(pkg, listed.path, bytes), (sentences) => ({
              path: listed.path,
              sentences,
            })),
          ),
      ),
  );
  const accepted = read.flatMap((each) => (Result.isSuccess(each) ? [each.success] : []));
  const refused: readonly SpeechRefused[] = read.flatMap((each) =>
    Result.isFailure(each) ? [each.failure] : [],
  );

  return {
    documents: accepted.map(({ path }) => ({ path })),
    refused,
    rows: accepted.flatMap(({ sentences }) => sentences),
  };
});

/**
 * The reads a publish makes before its write, of the packages its item refs name other than its
 * own (spec reading `package-item-ref`), each a member of the publisher's own workload
 * ({@link publisherOf}): the traits of their items (pantry's `itemTraitsOf`) and their items that
 * hold an application of a recorded class ({@link recordedItemsOf}). A write that founds a package
 * reads no other package's rows, so its caller reads them; the laws over what it states ("Every
 * trait stated", "Trait of its item", "Recorded at its item", "Every recorded item stated") hold
 * it to them at its COMMIT.
 */
export interface ForeignReads {
  readonly itemTraitsOf: Pick<gRuntime.MemberHandle<typeof itemTraitsOf>, "once">;
  readonly recordedItemsOf: Pick<
    gRuntime.MemberHandle<ReturnType<typeof publisherOf>["recordedItemsOf"]>,
    "once"
  >;
}

/**
 * The item refs of a package whose item, in another package, holds an application of a recorded
 * class (`RecordedItemRef`, `#ledger/ledger.ts`), as its publish states them: for each item ref
 * that names another package's item (its `PackageItemRef`), its element where `recordedOf` reads
 * the item among its package's recorded items. Each package is read once, one after another.
 *
 * @param refs - The package's item refs that name another package's item.
 * @param recordedOf - Read one package's items that hold an application of a recorded class, by
 *   the package's name: each item's path.
 * @returns Each such item ref's element.
 */
export const foreignRecordedOf = <
  Ref extends {
    readonly itemPackage: string;
    readonly itemPath: string;
    readonly path: string;
    readonly start: bigint;
  },
  E,
  R,
>(
  refs: Iterable<Ref>,
  recordedOf: (
    itemPackage: Ref["itemPackage"],
  ) => Effect.Effect<Iterable<{ readonly path: string }>, E, R>,
): Effect.Effect<readonly { readonly path: Ref["path"]; readonly start: Ref["start"] }[], E, R> =>
  Effect.map(
    Effect.forEach(
      Map.groupBy(refs, ({ itemPackage }) => itemPackage),
      ([itemPackage, named]) =>
        Effect.map(recordedOf(itemPackage), (items) => {
          const recorded = new Set(Array.from(items, ({ path }) => path));

          return named.flatMap(({ itemPath, path, start }) =>
            recorded.has(itemPath) ? [{ path, start }] : [],
          );
        }),
    ),
    (each) => each.flat(),
  );

/**
 * The input of `publish` ({@link publisherOf}) for one package, its media files and its read-aloud
 * refusals: pantry's rows of the package (`importRowsOf`) with the compile's verdict on each of its
 * items and tests ({@link verdictsOf}), and each of its items, stimuli and tests read-aloud accepts
 * with its said sentences ({@link saidOfPackage}), each keyed by the package's name, which the
 * `package` parameter states; and, beside the input, each document plate's read-aloud refuses
 * (`readAloudRefused`), for the host to report; a host that refuses the package on it states its
 * law over `SaidDocument` instead (the module's doc). It judges no law of the database's, and reads
 * the database only through `reads`, the publisher's own reads of the other packages its item refs
 * name ({@link ForeignReads}): their items' traits and their items that hold an application of a
 * recorded class, which the publish states at its own package (`ItemRefTrait`, `RecordedItemRef`).
 * It refuses a package one of whose compiled items some rendering would print more text than
 * plate's `<Item>` writes, plate's "Printed text bound" (`PrintedTextTooLarge`), or one of whose
 * compiled tests' rubrics would print more than `<Rubric>` writes (`RubricPrintedTextTooLarge`),
 * since such content could never be shown: the upload is where that content defect is refused,
 * before any student is served it. The media files, each with its digest, go in the application's
 * store before the call, as pantry's `importPackage` puts them.
 *
 * @param pkg - The package, as `readPackage` read it under its name.
 * @param reads - The publisher's reads of other packages, `db.workload` of its `PublisherApp`.
 * @param rubrics - The rubric versions its items apply, each whole, as the host's rubric source
 *   publishes them (C6's form-kit export): every version an item's `rubric-score` names, whether or
 *   not an earlier package published it, so its items compile against them and its use of each is
 *   held to the version stored.
 * @returns `input`, what `db.workload.publish.once` takes, the media files to store first, and the
 *   read-aloud refusals, which hold only plate's (`SpeechRefused`); {@link DocumentUnwritten} where
 *   the export cannot write a document, and `RubricMisfit` (`#ledger/rubrics.ts`) where a version's
 *   parts do not fit, each of which publishes nothing; or `PrintedTextTooLarge` or
 *   `RubricPrintedTextTooLarge` naming the first document refused.
 */
export const publishInputOf = Effect.fn("publication.input")(function* publishInputOf(
  pkg: QtiPackage,
  reads: ForeignReads,
  rubrics: readonly PublishedRubric[],
) {
  const rows = yield* importRowsOf(pkg);
  const rubricRows = yield* publishedRubricRowsOf(rows.package, rubrics);
  const { items, tests, verdicts } = yield* verdictsOf(
    rows.package,
    pkg.documents,
    rows.insert.ItemRefDocument,
    rubricsOf(rubrics),
  );
  yield* printedTextOf(rows.package, pkg.documents, items, tests);
  const said = yield* saidOfPackage(rows.package, pkg.documents);
  const traits = yield* foreignTraitsOf(rows.insert.PackageItemRef, (itemPackage) =>
    reads.itemTraitsOf.once({ facts: {}, params: { package: itemPackage } }),
  );
  const recorded = yield* foreignRecordedOf(rows.insert.PackageItemRef, (itemPackage) =>
    reads.recordedItemsOf.once({ facts: {}, params: { package: itemPackage } }),
  );
  const { RubricUse, ...versions } = rubricRows;

  return {
    input: {
      facts: {
        insert: {
          ...rows.insert,
          ...versions,
          CompileVerdict: verdicts,
          ItemRefTrait: traits,
          RecordedItemRef: recorded,
          RubricUse: RubricUse.map(({ digest, family, version }) => ({ digest, family, version })),
          SaidDocument: said.documents,
          SaidSentence: said.rows,
        },
      },
      params: { package: rows.package },
    },
    media: rows.media,
    readAloudRefused: said.refused,
  };
});

/**
 * The publisher over a delivery level: the role `publisher`, which holds `Qti` whole, the compile's
 * verdicts, the item refs whose item holds an application of a recorded class
 * (`RecordedItemRef`), the documents read-aloud accepted and their said sentences, and only
 * inserts, pantry's `uploaderWrites` and those four; and its login, `PublisherApp`
 * (`publisher_app`), whose workload is `publish` and the two reads its input needs of the other
 * packages a package's item refs name, pantry's `itemTraitsOf` and `recordedItemsOf`
 * ({@link ForeignReads}). `publish` is pantry's `insertWrite` and, stratum by stratum
 * (`ChangeSet.union`), the insert of the verdicts, the accepted documents and the said sentences
 * in its first, and of the `RecordedItemRef` rows in its second: an own item's by a query over the
 * rows the first wrote, another package's as its caller read them. So a package is founded
 * with its verdicts or not at all ("Compiled at publication"), and its accepted documents and their
 * said sentences are written by the ChangeSet that founds it, each sentence in its accepted
 * document ("Said in its document"); a document plate's read-aloud refuses is no accepted document
 * and has no sentence. Whoever holds the login's password publishes packages and runs no read,
 * update or delete through it: every relation it writes is closed, so its role holds no UPDATE or
 * DELETE and a package's name is one revision forever.
 *
 * The insert of the verdicts, the accepted documents and the said sentences is written over the
 * role, which holds `CompileVerdict`, `SaidDocument` and `SaidSentence` and no other relation of
 * the levels above `Qti`, so the role
 * needs none of them whole; `insertWrite` is over `Qti`, which it holds whole. The login is over
 * the delivery level, a level of every installation that installs the ledger, so an application
 * lists it in its config's `logins` as it is: grizzle installs a login over any level of a listed
 * schema, and a law of a level above it refuses its write as `refused` of kind `above`.
 *
 * @param delivery - The delivery level.
 * @returns The role and the login.
 */
export const publisherOf = (delivery: DeliveryLevel) => {
  const Publisher = g.role(
    delivery,
    "publisher",
    {
      ...g.wholeEntriesOf(Qti),
      CompileVerdict: delivery.relations.CompileVerdict,
      RecordedItemRef: delivery.relations.RecordedItemRef,
      RubricAllAny: delivery.relations.RubricAllAny,
      RubricCap: delivery.relations.RubricCap,
      RubricCriterion: delivery.relations.RubricCriterion,
      RubricKOfN: delivery.relations.RubricKOfN,
      RubricRole: delivery.relations.RubricRole,
      RubricUse: delivery.relations.RubricUse,
      RubricVersion: delivery.relations.RubricVersion,
      RubricWeight: delivery.relations.RubricWeight,
      SaidDocument: delivery.relations.SaidDocument,
      SaidSentence: delivery.relations.SaidSentence,
    },
    { contexts: [], scope: {}, writes: { ...uploaderWrites, ...publicationWrites } },
  );
  const { ItemRefDocument, RecordedApplication } = delivery.relations;
  const written = g.param("package", PackageName);

  /**
   * The items of one package that hold an application of a recorded class (the registry's
   * `RecordedApplication`), by the package's name: each item's path. A publish reads it, before
   * its write, for each other package its item refs name ({@link publishInputOf}).
   */
  const recordedItemsOf = g.answered(
    g.query(Publisher).rule((r) => {
      const { path } = g.v(RecordedApplication, "recorded");

      return r
        .match(RecordedApplication, { package: r.param("package", PackageName), path })
        .find({ path });
    }),
  );
  const publish = g.ChangeSet.union(
    insertWrite,
    g.ChangeSet.sequence(
      g.ChangeSet.union(
        g.ChangeSet.empty(Publisher).insertAllComputed(
          { CompileVerdict: [], RubricUse: [], SaidDocument: [], SaidSentence: [] },
          { package: written },
        ),
        g.ChangeSet.empty(Publisher).insertAll({
          RubricAllAny: [],
          RubricCap: [],
          RubricCriterion: [],
          RubricKOfN: [],
          RubricRole: [],
          RubricVersion: [],
          RubricWeight: [],
        }),
      ),
      g.ChangeSet.empty(Publisher)
        .insert(
          delivery.relations.RecordedItemRef,
          g.query(Publisher).rule((r) => {
            const pkg = r.param("package", PackageName);
            const { path, start, target } = g.v(ItemRefDocument, "ownRecorded");

            return r
              .match(ItemRefDocument, { package: pkg, path, start, target })
              .match(RecordedApplication, { package: pkg, path: target })
              .find({ package: pkg, path, start });
          }),
        )
        .insertAllComputed({ RecordedItemRef: [] }, { package: written }),
    ),
  );
  const PublisherApp = g.login(delivery, "publisher_app", [Publisher], {
    workload: [g.workload(Publisher, { itemTraitsOf, publish, recordedItemsOf })],
  });

  return { Publisher, PublisherApp, recordedItemsOf };
};
