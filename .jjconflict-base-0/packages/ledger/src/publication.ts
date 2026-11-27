/**
 * A package published to a delivery: pantry's rows of it and, beside them, the compile's verdict on
 * each of its items and tests (`CompileVerdict`, `#ledger/ledger.ts`), written by the one ChangeSet
 * that founds the package, so the verdict is a fact of the content, sealed with it, which the
 * delivery reads to serve an item for credit (`#ledger/servable.ts`) and never computes again.
 *
 * The verdict is `@qti-pie/processing`'s, the one compiler every grade runs (`compileItem` and
 * `compileTest`, as `#ledger/grading/programs.ts` compiles a stored document): each document is
 * read as XML as the export writes it (pantry's `treeXml`), by crust, and compiled; an item that
 * compiles is a program the grade runs, and one the compiler refuses is stored as written and never
 * served, its refusal's code its verdict. A test is compiled against the items its refs name, each
 * by the item document pantry resolved its href to (`ItemRefDocument`) and keyed by that item's
 * identifier, which is the ref's (pantry's "Item ref identifier", information model §4.1.1), so a
 * test whose item did not compile is refused at that ref.
 *
 * An application publishes through {@link publishWriteOf}'s ChangeSet, from a role that inserts
 * pantry's `authorWrites` and {@link publicationWrites}, applying it to {@link publicationRowsOf}'s
 * rows: `once({ facts: { insert: rows.insert }, params: { package: rows.package } })`.
 *
 * @module
 */
import { ChangeSet, param } from "@bjornpagen/grizzle";
import { readXml } from "@qti-pie/crust/read.ts";
import { treeXml } from "@qti-pie/pantry/export/render.ts";
import { importRowsOf } from "@qti-pie/pantry/import/program.ts";
import type { QtiPackage } from "@qti-pie/pantry/import/read.ts";
import { PackageName } from "@qti-pie/pantry/qti/limits.ts";
import { insertWrite } from "@qti-pie/pantry/qti/logins.ts";
import { compileItem, compileTest } from "@qti-pie/processing";
import type { CompiledItem } from "@qti-pie/processing";
import { Effect } from "effect";
import { digestOf } from "#ledger/grading/programs.ts";
import { compiledOutcomeOf } from "#ledger/ledger.ts";
import type { DeliveryLevel } from "#ledger/sitting-programs.ts";

/**
 * The relations a publication writes beside pantry's, by name and by the mode a role writes each
 * by: the compile's verdicts, closed, so a role's insert list names them.
 */
export const publicationWrites = {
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
 * A document of the package as the compiler reads it: its root element, read by crust from the
 * bytes the export writes of it, and the SHA-256 of those bytes, which its program names.
 *
 * @param listed - The document, as the import read it.
 * @returns Its root and digest. The bytes are pantry's own writing of a tree crust read, so a read
 *   that fails is a defect.
 */
const compiledInputOf = (listed: ListedDocument) =>
  Effect.flatMap(treeXml(listed.tree), (bytes) =>
    Effect.map(Effect.orDie(readXml(bytes)), (document) => ({
      digest: digestOf(bytes),
      root: document.root,
    })),
  );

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
    const { digest, root } = yield* compiledInputOf(listed);
    const checked = compileItem(root, digest);

    if (checked.ok) {
      compiled.set(listed.path, checked.value);
    }

    verdicts.push({ path: listed.path, verdict: compiledOutcomeOf(checked) });
  }

  const refs = [...itemRefs];

  for (const listed of documents.filter(({ tree }) => tree.root.kind === "qti-assessment-test")) {
    const { digest, root } = yield* compiledInputOf(listed);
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
 * The rows a publication writes: pantry's rows of the package (`importRowsOf`) with the compile's
 * verdict on each of its items and tests ({@link verdictsOf}), each keyed by the package's name,
 * which the ChangeSet's `package` parameter states. It opens no database and judges no law.
 *
 * @param pkg - The package, as `readPackage` read it under its name.
 * @returns The rows, the media files to store first, and the package's name.
 */
export const publicationRowsOf = Effect.fn("publication.rows")(function* publicationRowsOf(
  pkg: QtiPackage,
) {
  const rows = yield* importRowsOf(pkg);
  const verdicts = yield* verdictsOf(pkg.documents, rows.insert.ItemRefDocument);

  return { ...rows, insert: { ...rows.insert, CompileVerdict: verdicts } };
});

/**
 * The publish of one package under its name over a delivery level: pantry's `insertWrite` and the
 * compile's verdicts, in one ChangeSet, so a package is founded with its verdicts or not at all
 * ("Compiled at publication").
 *
 * @param delivery - The delivery level.
 * @returns The ChangeSet, its facts {@link publicationRowsOf}'s `insert`.
 */
export const publishWriteOf = (delivery: DeliveryLevel) =>
  ChangeSet.union(
    insertWrite,
    ChangeSet.empty(delivery).insertAllComputed(
      { CompileVerdict: [] },
      { package: param("package", PackageName) },
    ),
  );
