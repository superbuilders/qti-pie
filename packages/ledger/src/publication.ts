/**
 * A package published to a delivery: pantry's rows of it and, beside them, the compile's verdict on
 * each of its items and tests (`CompileVerdict`, `#ledger/ledger.ts`), written by the one ChangeSet
 * that founds the package, so the verdict is a fact of the content, sealed with it, which the
 * delivery reads to serve an item for credit (`#ledger/servable.ts`) and never computes again.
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
 * Wherever the ledger is installed above `Qti`, the one door for publishing a package is the
 * ledger's login, {@link publisherOf}'s `PublisherApp` (`publisher_app`), whose one program,
 * `publish`, writes the package's rows and its verdicts in one transaction: an application lists it
 * in its grizzle config's `logins`, and publishes each package with
 * `db.workload.publish.once(input)`, `input` {@link publishInputOf}'s, after putting its media in
 * its store. pantry's `UploaderApp` is the door only for an installation with no ledger: where the
 * ledger is installed, its `insertWrite` alone founds a package with no verdict, which "Compiled at
 * publication" refuses as `refused` of kind `above` (`#ledger/publisher.db.test.ts`).
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { importRowsOf } from "@qti-pie/pantry/import/program.ts";
import type { QtiPackage } from "@qti-pie/pantry/import/read.ts";
import { PackageName } from "@qti-pie/pantry/qti/limits.ts";
import { insertWrite, uploaderWrites } from "@qti-pie/pantry/qti/logins.ts";
import { Qti } from "@qti-pie/pantry/qti/schema.ts";
import { compileItem, compileTest } from "@qti-pie/processing";
import type { CompiledItem } from "@qti-pie/processing";
import { Effect } from "effect";
import { treeInputOf } from "#ledger/grading/programs.ts";
import { compiledOutcomeOf } from "#ledger/ledger.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";

/**
 * The relations a publication writes beside pantry's, by name and by the mode a role writes each
 * by: the compile's verdicts, closed, so the publisher's insert list names them.
 */
const publicationWrites = {
  insert: ["CompileVerdict"],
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
 * The input of `publish` ({@link publisherOf}) for one package, and its media files: pantry's rows
 * of the package (`importRowsOf`) with the compile's verdict on each of its items and tests
 * ({@link verdictsOf}), each keyed by the package's name, which the `package` parameter states. It
 * opens no database and judges no law. The media files, each with its digest, go in the
 * application's store before the call, as pantry's `importPackage` puts them.
 *
 * @param pkg - The package, as `readPackage` read it under its name.
 * @returns `input`, what `db.workload.publish.once` takes, and the media files to store first.
 */
export const publishInputOf = Effect.fn("publication.input")(function* publishInputOf(
  pkg: QtiPackage,
) {
  const rows = yield* importRowsOf(pkg);
  const verdicts = yield* verdictsOf(pkg.documents, rows.insert.ItemRefDocument);

  return {
    input: {
      facts: { insert: { ...rows.insert, CompileVerdict: verdicts } },
      params: { package: rows.package },
    },
    media: rows.media,
  };
});

/**
 * The publisher over a delivery level: the role `publisher`, which holds `Qti` whole and the
 * compile's verdicts, and only inserts, pantry's `uploaderWrites` and the verdicts; and its login,
 * `PublisherApp` (`publisher_app`), whose one program, `publish`, is pantry's `insertWrite` and
 * the verdicts' insert in one ChangeSet (`ChangeSet.union`), so a package is founded with its
 * verdicts or not at all ("Compiled at publication"). Whoever holds the login's password publishes
 * packages and runs no read, update or delete through it: every relation it writes is closed, so
 * its role holds no UPDATE or DELETE and a package's name is one revision forever.
 *
 * The verdicts' insert is written over the role, which holds `CompileVerdict` and no other relation
 * of the levels above `Qti`, so the role needs none of them whole; `insertWrite` is over `Qti`,
 * which it holds whole. The login is over the delivery level, a level of every installation that
 * installs the ledger, so an application lists it in its config's `logins` as it is: grizzle
 * installs a login over any level of a listed schema, and a law of a level above it refuses its
 * write as `refused` of kind `above`.
 *
 * @param delivery - The delivery level.
 * @returns The role and the login.
 */
export const publisherOf = (delivery: DeliveryLevel) => {
  const Publisher = g.role(
    delivery,
    "publisher",
    { ...g.wholeEntriesOf(Qti), CompileVerdict: delivery.relations.CompileVerdict },
    {
      insert: [...uploaderWrites.insert, ...publicationWrites.insert],
      write: [...uploaderWrites.write, ...publicationWrites.write],
    },
  );
  const publish = g.ChangeSet.union(
    insertWrite,
    g.ChangeSet.empty(Publisher).insertAllComputed(
      { CompileVerdict: [] },
      { package: g.param("package", PackageName) },
    ),
  );
  const PublisherApp = g.login(delivery, "publisher_app", [Publisher], {
    workload: [g.workload(Publisher, { publish })],
  });

  return { Publisher, PublisherApp };
};
