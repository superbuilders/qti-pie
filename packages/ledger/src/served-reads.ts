/**
 * The reads an item is opened from, `@qti-pie/ledger/served-reads.ts`: an item document of the
 * database with what opening it reads ({@link itemRowsOf}), a test document with what opening its
 * rubric reads ({@link testRowsOf}), the files a document names that the application serves, a
 * read-aloud recording among them, and the stimuli an item's refs name, each with its own. Each is
 * a query over pantry's `Qti`, concrete, so every application's own reads attach the same
 * builders, whatever level of its own it reads over, and the rows they deliver are
 * `#ledger/served-item.ts`'s `ItemRows` and `DocumentRead` as they are. A document is its stored
 * canonical text (pantry's `documentTextOf`), and every file a read delivers is a digest: the
 * application turns each into its address in memory, so nothing is looked up when a file is
 * fetched.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import { documentTextOf } from "@qti-pie/qti/export/text.ts";
import type { EntryPath, PackageName } from "@qti-pie/qti/qti/limits.ts";
import { Qti } from "@qti-pie/qti/qti/schema.ts";
import { Rubrics, rubricRowsOf } from "#ledger/rubrics.ts";

import { Document, Media, MediaReference } from "../../qti/src/qti/package.ts"
import { PackagedReference } from "../../qti/src/qti/references.ts"
import { RubricBlockView } from "../../qti/src/qti/rubrics.ts"
import { TestPart, TestRoot } from "../../qti/src/qti/tests.ts"

/**
 * A document's key as parent variables: its package's name and its path.
 */
export interface DocumentInput {
  readonly package: g.TermOf<typeof PackageName, unknown, g.InputOrigin>;
  readonly path: g.TermOf<typeof EntryPath, unknown, g.InputOrigin>;
}

/**
 * Read each media file a document names, by its path, with the SHA-256 of its bytes, which the
 * application's content-addressed store and its address name it by, and the media type it is
 * served as, its `Content-Type`: each of the document's `MediaReference` rows, every file a
 * reference, an image candidate of a `srcset`, a PCI's module or configuration or a text
 * reference of the document resolves to in the package, joined by its key to the package's
 * `Media` entry. pantry admits only a file its media policy types (rule `media-policy-type`), so
 * every file a document names is served.
 *
 * @param document The document's key.
 * @returns The files, by path, an `"array"` attachment.
 */
export const filesOf = (document: DocumentInput) =>
  g.query(__v1_query_name__awaits_query_name(), Qti).rule((r) => {
    const { target } = r.vars({ named: MediaReference }).named;
    const { mediaDigest, mediaType } = r.vars({ served: Media }).served;

    return r
      .atom(MediaReference, { package: document.package, path: document.path, target })
      .atom(Media, { mediaDigest, mediaType, package: document.package, path: target })
      .project({ digest: mediaDigest, path: target, type: mediaType });
  });

/**
 * Read the stimulus documents an item document's `qti-assessment-stimulus-ref`s name in its
 * package, each once, by its path, with the files it names ({@link filesOf}) and its text,
 * pantry's `documentTextOf`. A ref whose `href` resolves in the package is its
 * `PackagedReference`, whose target pantry holds to a document whose root is a stimulus, so every
 * row is a stimulus document; a ref whose `href` names no document of the package has none. A
 * set, by path: two refs naming one stimulus read it once.
 *
 * @param item The item document's key.
 * @returns Each stimulus's read, an `"array"` attachment.
 * @see QTI 3.0.1 information model §7.6: "the Item uses the 'qti-assessment-stimulus-ref'
 *   structure to provide the link between the Item and the Stimulus"; §4.3: "this shared stimulus
 *   content must be supplied in the same context for each of the Assessment Items that make use of
 *   it".
 */
export const stimuliOf = (item: DocumentInput) =>
  __v1_query_attach__awaits_nest_child_read(/* v1: g
    .query(Qti)
    .rule((r) => {
      const { package: pkg, target } = g.v(PackagedReference, "stimulus");

      return r
        .match(PackagedReference, {
          kind: "stimulusRef",
          name: "href",
          package: pkg,
          path: item.path,
          target,
        })
        .where(g.Logic.eq(pkg, item.package))
        .find({ package: pkg, path: target });
    })
    .attach("files", (stimulus) => filesOf(stimulus), "array")
    .attach("document", (stimulus) => documentTextOf(stimulus), "array") */);

/**
 * Read an item document as opening it reads it, its `ItemRows`: its package and path, its item's
 * QTI `identifier`, the root element's (pantry's `Document`), the files it names, its text, the
 * rubric versions its package's publication
 * carried (`#ledger/rubrics.ts` rubricRowsOf), and the stimuli its refs name, each with its own. An
 * application attaches it under its own read of the item it serves, so the item's content is part
 * of that read's one statement.
 *
 * @param item The item document's key.
 * @returns The item's read, an `"array"` attachment of at most one row.
 */
export const itemRowsOf = (item: DocumentInput) =>
  __v1_query_attach__awaits_nest_child_read(/* v1: g
    .query(Rubrics)
    .rule((r) => {
      const { package: pkg, path, identifier } = g.v(Document, "identifier");

      return r
        .match(Document, { identifier, package: pkg, path, root: "item" })
        .where(g.Logic.eq(pkg, item.package), g.Logic.eq(path, item.path))
        .find({ identifier, package: pkg, path });
    })
    .attach("files", (found) => filesOf(found), "array")
    .attach("document", (found) => documentTextOf(found), "array")
    .attach("rubrics", (found) => rubricRowsOf(found), "array")
    .attach("stimuli", (found) => stimuliOf(found), "array") */);

/**
 * Each test whose root holds a rubric block whose `view` names the candidate (an `xs:list` of
 * `ViewEnumDType`, each of its tokens a view: "The views in which the rubric block's content are to
 * be shown", information model §5.160.1), one row a test, by its document, however many it holds:
 * pantry's `RubricBlockView`, a row a block and a view it names, scoped by the structure that
 * holds the block.
 */
const candidateTestRubrics = g.query("candidateTestRubrics", Qti).rule((r) => {
  const { package: pkg, path, start } = r.vars({ rubricRoot: TestRoot }).rubricRoot;

  return r
    .atom(TestRoot, { package: pkg, path, start })
    .atom(RubricBlockView, { package: pkg, path, scope: start, view: "candidate" })
    .project({ package: pkg, path });
});

/**
 * Each test part that holds a rubric block whose `view` names the candidate (as
 * {@link candidateTestRubrics} reads a view), one row a test that has one, by its document,
 * however many it holds.
 */
const candidatePartRubrics = g.query("candidatePartRubrics", Qti).rule((r) => {
  const { package: pkg, path, start } = r.vars({ rubricPart: TestPart }).rubricPart;

  return r
    .atom(TestPart, { package: pkg, path, start })
    .atom(RubricBlockView, { package: pkg, path, scope: start, view: "candidate" })
    .project({ package: pkg, path });
});

/**
 * Read a test document as opening its rubric reads it, where it shows the candidate any rubric
 * block, else nothing, so a test that shows none reads no row of its document: its package and path
 * (pantry's `TestRoot`, a test's document), the files it names, and its text, pantry's
 * `documentTextOf`. It has a row exactly where the test's root ({@link
 * candidateTestRubrics}) or one of its parts ({@link candidatePartRubrics}) shows the candidate a
 * rubric block; which structures those are is plate's accepted test's own walk (`acceptedTest`'s
 * `test.rubrics`), so the read carries no second list. An application attaches it under its own
 * read of the sitting it serves, so the test's rubric is part of that read's one statement
 * (`#ledger/served-item.ts` openTestRubrics).
 *
 * @param test The test document's key.
 * @returns The test's read, an `"array"` attachment of at most one row, none for a test that shows
 *   the candidate no rubric block.
 */
export const testRowsOf = (test: DocumentInput) =>
  __v1_query_attach__awaits_nest_child_read(/* v1: g
    .query(Qti)
    .rule((r) => {
      const { package: pkg, path } = g.v(candidateTestRubrics, "rubricTest");

      return r
        .match(candidateTestRubrics, { package: pkg, path })
        .where(g.Logic.eq(pkg, test.package), g.Logic.eq(path, test.path))
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = g.v(candidatePartRubrics, "rubricPartTest");

      return r
        .match(candidatePartRubrics, { package: pkg, path })
        .where(g.Logic.eq(pkg, test.package), g.Logic.eq(path, test.path))
        .find({ package: pkg, path });
    })
    .attach("files", (found) => filesOf(found), "array")
    .attach("document", (found) => documentTextOf(found), "array") */);
