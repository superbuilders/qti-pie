/**
 * The reads an item is opened from, `@qti-pie/ledger/served-reads.schema.ts`: an item document of the
 * database with what opening it reads ({@link itemRowsOf}), a test document with what opening its
 * rubric reads ({@link testRowsOf}), the files a document names that the application serves, a
 * read-aloud recording among them, and the stimuli an item's refs name, each with its own. Each is
 * a nested relation's rules over pantry's relations, so every application's own reads nest the
 * same builders, whatever level of its own it reads over, and the rows they deliver are
 * `#ledger/served-item.ts`'s `ItemRows` and `DocumentRead` as they are. A document is its stored
 * canonical text (pantry's `documentTextOf`), and every file a read delivers is a digest: the
 * application turns each into its address in memory, so nothing is looked up when a file is
 * fetched.
 *
 * @module
 */
import * as gSchema from "@bjornpagen/grizzle/schema";
import { documentTextOf } from "@qti-pie/qti/export/text.schema.ts";
import type { EntryPath, PackageName } from "@qti-pie/qti/qti/limits.schema.ts";
import { Document, Media, MediaReference } from "@qti-pie/qti/qti/package.schema.ts";
import { PackagedReference } from "@qti-pie/qti/qti/references.schema.ts";
import { RubricBlockView } from "@qti-pie/qti/qti/rubrics.schema.ts";
import { TestPart, TestRoot } from "@qti-pie/qti/qti/tests.schema.ts";
import type { ChildRead } from "#ledger/ledger.schema.ts";
import { rubricRowsOf } from "#ledger/rubrics.schema.ts";

/**
 * A document's key as grizzle terms: its package's name and its path, attributes of the parent
 * read a document's read is nested in.
 */
export interface DocumentInput {
  readonly package: gSchema.Expr<(typeof PackageName)["ty"], never>;
  readonly path: gSchema.Expr<(typeof EntryPath)["ty"], never>;
}

/**
 * The relations a served read reads: pantry's documents, files, references and rubric blocks, the
 * text a document is stored as, and the rubric versions.
 */
type ServedName =
  | "Content"
  | "Document"
  | "Media"
  | "MediaReference"
  | "PackagedReference"
  | "RubricAllAny"
  | "RubricApplied"
  | "RubricBlockView"
  | "RubricCap"
  | "RubricCriterion"
  | "RubricKOfN"
  | "RubricRole"
  | "RubricVersion"
  | "RubricWeight"
  | "TestPart"
  | "TestRoot";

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
 * @returns The rule body of the files, by path, a nested relation its parent states `g.many`.
 */
export const filesOf =
  <N extends string, P>(document: DocumentInput) =>
  (r: Parameters<gSchema.RuleBody<N | "Media" | "MediaReference", P, object>>[0]) => {
    const { target } = r.vars({ named: MediaReference }).named;
    const { mediaDigest, mediaType } = r.vars({ served: Media }).served;

    return r
      .atom(MediaReference, { package: document.package, path: document.path, target })
      .atom(Media, { mediaDigest, mediaType, package: document.package, path: target })
      .project({ digest: mediaDigest, path: target, type: mediaType });
  };

/**
 * Read the stimulus documents an item document's `qti-assessment-stimulus-ref`s name in its
 * package, each once, by its path, with the files it names ({@link filesOf}) and its text,
 * pantry's `documentTextOf`. A ref whose `href` resolves in the package is its
 * `PackagedReference`, whose target pantry holds to a document whose root is a stimulus, so every
 * row is a stimulus document; a ref whose `href` names no document of the package has none. A
 * set, by path: two refs naming one stimulus read it once.
 *
 * @param child The nested relation's read.
 * @param item The item document's key.
 * @returns Each stimulus's read, a nested relation its parent states `g.many`.
 * @see QTI 3.0.1 information model §7.6: "the Item uses the 'qti-assessment-stimulus-ref'
 *   structure to provide the link between the Item and the Stimulus"; §4.3: "this shared stimulus
 *   content must be supplied in the same context for each of the Assessment Items that make use of
 *   it".
 */
export const stimuliOf = <N extends string, P extends gSchema.ParamSpecs>(
  child: ChildRead<N | ServedName, P>,
  item: DocumentInput,
) =>
  child
    .rule((r) => {
      const { package: pkg, target } = r.vars({ stimulus: PackagedReference }).stimulus;

      return r
        .atom(PackagedReference, {
          kind: "stimulusRef",
          name: "href",
          package: pkg,
          path: item.path,
          target,
        })
        .select(gSchema.eq(pkg, item.package))
        .project({ package: pkg, path: target });
    })
    .nest(
      {
        document: (read, stimulus) => read.rule(documentTextOf(stimulus)),
        files: (read, stimulus) => read.rule(filesOf(stimulus)),
      },
      gSchema.many,
    );

/**
 * Read an item document as opening it reads it, its `ItemRows`: its package and path, its item's
 * QTI `identifier`, the root element's (pantry's `Document`), the files it names, its text, the
 * rubric versions its package's publication
 * carried (`#ledger/rubrics.ts` rubricRowsOf), and the stimuli its refs name, each with its own. An
 * application nests it under its own read of the item it serves, so the item's content is part of
 * that read's one statement.
 *
 * @param child The nested relation's read.
 * @param item The item document's key.
 * @returns The item's read, a nested relation of at most one row its parent states `g.many`.
 */
export const itemRowsOf = <N extends string, P extends gSchema.ParamSpecs>(
  child: ChildRead<N | ServedName, P>,
  item: DocumentInput,
) =>
  child
    .rule((r) => {
      const { package: pkg, path, identifier } = r.vars({ identifier: Document }).identifier;

      return r
        .atom(Document, { identifier, package: pkg, path, root: "item" })
        .select(gSchema.and(gSchema.eq(pkg, item.package), gSchema.eq(path, item.path)))
        .project({ identifier, package: pkg, path });
    })
    .nest(
      {
        document: (read, found) => read.rule(documentTextOf(found)),
        files: (read, found) => read.rule(filesOf(found)),
        rubrics: (read, found) => rubricRowsOf(read, found),
        stimuli: (read, found) => stimuliOf(read, found),
      },
      gSchema.many,
    );

/**
 * Read a test document as opening its rubric reads it, where it shows the candidate any rubric
 * block, else nothing, so a test that shows none reads no row of its document: its package and path
 * (pantry's `TestRoot`, a test's document), the files it names, and its text, pantry's
 * `documentTextOf`. It has a row exactly where the test's root or one of its parts holds a rubric
 * block whose `view` names the candidate (an `xs:list` of `ViewEnumDType`, each of its tokens a
 * view: "The views in which the rubric block's content are to be shown", information model
 * §5.160.1; pantry's `RubricBlockView`, a row a block and a view it names, scoped by the structure
 * that holds the block), one row a test however many it holds; which structures those are is
 * plate's accepted test's own walk (`acceptedTest`'s `test.rubrics`), so the read carries no
 * second list. An application nests it under its own read of the sitting it serves, so the
 * test's rubric is part of that read's one statement (`#ledger/served-item.ts` openTestRubrics).
 *
 * @param child The nested relation's read.
 * @param test The test document's key.
 * @returns The test's read, a nested relation of at most one row, none for a test that shows the
 *   candidate no rubric block.
 */
export const testRowsOf = <N extends string, P extends gSchema.ParamSpecs>(
  child: ChildRead<N | ServedName, P>,
  test: DocumentInput,
) =>
  child
    .rule((r) => {
      const { package: pkg, path, start } = r.vars({ rubricRoot: TestRoot }).rubricRoot;

      return r
        .atom(TestRoot, { package: pkg, path, start })
        .atom(RubricBlockView, { package: pkg, path, scope: start, view: "candidate" })
        .select(gSchema.and(gSchema.eq(pkg, test.package), gSchema.eq(path, test.path)))
        .project({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path, start } = r.vars({ rubricPart: TestPart }).rubricPart;

      return r
        .atom(TestPart, { package: pkg, path, start })
        .atom(RubricBlockView, { package: pkg, path, scope: start, view: "candidate" })
        .select(gSchema.and(gSchema.eq(pkg, test.package), gSchema.eq(path, test.path)))
        .project({ package: pkg, path });
    })
    .nest(
      {
        document: (read, found) => read.rule(documentTextOf(found)),
        files: (read, found) => read.rule(filesOf(found)),
      },
      gSchema.many,
    );
