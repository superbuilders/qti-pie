/**
 * A package published to a delivery: pantry's rows of it and, beside them, the compile's verdict on
 * each of its items and tests (`CompileVerdict`, `#ledger/ledger.ts`) and the said sentences of
 * each of its items, stimuli and tests (`SaidSentence`, `#ledger/speech.ts`), written by the one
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
 * plate's read-aloud refuses (its QC level, or a said part that reads to no script) has none, so
 * its page draws no read-aloud control, as plate draws none for it; its refusals are handed to the
 * host beside the publish's input (`readAloudRefused`), which the host reports, or refuses the
 * package on where its own publish law holds read-aloud's QC level. The ledger refuses nothing for
 * them: QC is a profile of read-aloud, and content that never reads aloud is valid QTI 3.0.1 all
 * the same.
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
import { treeXml } from "@qti-pie/pantry/export/render.ts";
import { importRowsOf } from "@qti-pie/pantry/import/program.ts";
import type { QtiPackage } from "@qti-pie/pantry/import/read.ts";
import { PackageName } from "@qti-pie/pantry/qti/limits.ts";
import { insertWrite, uploaderWrites } from "@qti-pie/pantry/qti/logins.ts";
import { Qti } from "@qti-pie/pantry/qti/schema.ts";
import { compileItem, compileTest } from "@qti-pie/processing";
import type { CompiledItem } from "@qti-pie/processing";
import { Effect, Result } from "effect";
import { treeInputOf } from "#ledger/grading/programs.ts";
import { compiledOutcomeOf } from "#ledger/ledger.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";
import { saidSentenceRowsOf } from "#ledger/speech.ts";

/**
 * The relations a publication writes beside pantry's, by name and by the mode a role writes each
 * by: the compile's verdicts and the said sentences, closed, so the publisher's insert list names
 * them.
 */
const publicationWrites = {
  insert: ["CompileVerdict", "SaidSentence"],
  write: [],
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
 * The compile's verdict on every item and test of a package, by its path: each item compiled, then
 * each test against the items its refs name.
 *
 * @param documents - The package's documents, as the import read them.
 * @param itemRefs - Every item ref's item document, as the import resolved it.
 * @returns Each item's and test's path with its verdict.
 */
export const verdictsOf = Effect.fn("publication.verdicts")(function* verdictsOf(
  documents: readonly ListedDocument[],
  itemRefs: Iterable<ItemRefTarget>,
) {
  const compiled = new Map<string, CompiledItem>();
  const verdicts: {
    readonly path: string;
    readonly verdict: ReturnType<typeof compiledOutcomeOf>;
  }[] = [];

  for (const listed of documents.filter(({ tree }) => tree.root.kind === "qti-assessment-item")) {
    const { digest, root } = yield* treeInputOf(listed.tree);
    const checked = compileItem(root, digest);

    if (checked.ok) {
      compiled.set(listed.path, checked.value);
    }

    verdicts.push({ path: listed.path, verdict: compiledOutcomeOf(checked) });
  }

  const refs = [...itemRefs];

  for (const listed of documents.filter(({ tree }) => tree.root.kind === "qti-assessment-test")) {
    const { digest, root } = yield* treeInputOf(listed.tree);
    const members = new Map(
      refs
        .filter(({ path }) => path === listed.path)
        .flatMap(({ target }) => {
          const item = compiled.get(target);

          return item === undefined ? [] : [[item.identifier, item] as const];
        }),
    );

    verdicts.push({
      path: listed.path,
      verdict: compiledOutcomeOf(compileTest(root, digest, members)),
    });
  }

  return verdicts;
});

/**
 * The documents plate reads aloud: an item, the stimuli its passages are, and a test, whose rubric
 * blocks the candidate reads.
 */
const spokenKinds: ReadonlySet<string> = new Set([
  "qti-assessment-item",
  "qti-assessment-stimulus",
  "qti-assessment-test",
]);

/**
 * The said sentences of every item, stimulus and test of a package, each document's rows by
 * `saidSentenceRowsOf` (`#ledger/speech.ts`) from its bytes as the export writes them, and each
 * document plate's read-aloud refuses, which has no rows.
 *
 * @param pkg - The package's name, which a refusal names.
 * @param documents - The package's documents, as the import read them.
 * @returns Every said sentence's row, and every refused document's refusals.
 */
export const saidOfPackage = Effect.fn("publication.said")(function* saidOfPackage(
  pkg: string,
  documents: readonly ListedDocument[],
) {
  const read = yield* Effect.forEach(
    documents.filter(({ tree }) => spokenKinds.has(tree.root.kind)),
    (listed) =>
      Effect.result(
        Effect.flatMap(treeXml(listed.tree), (bytes) =>
          saidSentenceRowsOf(pkg, listed.path, bytes),
        ),
      ),
  );

  return {
    refused: read.flatMap((each) => (Result.isFailure(each) ? [each.failure] : [])),
    rows: read.flatMap((each) => (Result.isSuccess(each) ? each.success : [])),
  };
});

/**
 * The input of `publish` ({@link publisherOf}) for one package, its media files and its read-aloud
 * refusals: pantry's rows of the package (`importRowsOf`) with the compile's verdict on each of its
 * items and tests ({@link verdictsOf}) and the said sentences of each of its items, stimuli and
 * tests ({@link saidOfPackage}), each keyed by the package's name, which the `package` parameter
 * states; and, beside the input, each document plate's read-aloud refuses (`readAloudRefused`),
 * for the host to report or to refuse the package on. It opens no database and judges no law. The
 * media files, each with its digest, go in the application's store before the call, as pantry's
 * `importPackage` puts them.
 *
 * @param pkg - The package, as `readPackage` read it under its name.
 * @returns `input`, what `db.workload.publish.once` takes, the media files to store first, and the
 *   read-aloud refusals.
 */
export const publishInputOf = Effect.fn("publication.input")(function* publishInputOf(
  pkg: QtiPackage,
) {
  const rows = yield* importRowsOf(pkg);
  const verdicts = yield* verdictsOf(pkg.documents, rows.insert.ItemRefDocument);
  const said = yield* saidOfPackage(rows.package, pkg.documents);

  return {
    input: {
      facts: { insert: { ...rows.insert, CompileVerdict: verdicts, SaidSentence: said.rows } },
      params: { package: rows.package },
    },
    media: rows.media,
    readAloudRefused: said.refused,
  };
});

/**
 * The publisher over a delivery level: the role `publisher`, which holds `Qti` whole, the
 * compile's verdicts and the said sentences, and only inserts, pantry's `uploaderWrites`, the
 * verdicts and the said sentences; and its login, `PublisherApp` (`publisher_app`), whose one
 * program, `publish`, is pantry's `insertWrite` and the insert of the verdicts and the said
 * sentences in one ChangeSet (`ChangeSet.union`), so a package is founded with its verdicts or not
 * at all ("Compiled at publication"), and its said sentences are written by the ChangeSet that
 * founds it, each in its document ("Said in its document"); a document plate's read-aloud refuses
 * has none. Whoever holds the login's password publishes packages and runs no read, update or
 * delete through it: every relation it writes is closed, so its role holds no UPDATE or DELETE and
 * a package's name is one revision forever.
 *
 * The insert of the verdicts and the said sentences is written over the role, which holds
 * `CompileVerdict` and `SaidSentence` and no other relation of the levels above `Qti`, so the role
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
      SaidSentence: delivery.relations.SaidSentence,
    },
    {
      insert: [...uploaderWrites.insert, ...publicationWrites.insert],
      write: [...uploaderWrites.write, ...publicationWrites.write],
    },
  );
  const publish = g.ChangeSet.union(
    insertWrite,
    g.ChangeSet.empty(Publisher).insertAllComputed(
      { CompileVerdict: [], SaidSentence: [] },
      { package: g.param("package", PackageName) },
    ),
  );
  const PublisherApp = g.login(delivery, "publisher_app", [Publisher], {
    workload: [g.workload(Publisher, { publish })],
  });

  return { Publisher, PublisherApp };
};
