/**
 * The reads an item is opened from, `@qti-pie/ledger/served-reads.ts`: an item document of the
 * database with what opening it reads ({@link itemRowsOf}), a test document with what opening its
 * rubric reads ({@link testRowsOf}), the files a document names that the application serves and
 * withholds, the recording of each of its said sentences ({@link saidOf}), and the stimuli an
 * item's refs name, each with its own. Each is a query over pantry's package-media level
 * (`QtiMedia`) or, where it reads a said sentence, the read-aloud level over it (`QtiSpeech`,
 * `#ledger/speech.ts`), concrete, so every application's own reads attach the same builders,
 * whatever level of its own it reads over, and the rows they deliver are `#ledger/served-item.ts`'s
 * `ItemRows` and `DocumentRead` as they are. Every file a read delivers is a digest: the
 * application turns each into its address in memory, so nothing is looked up when a file is
 * fetched.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { documentScanOf } from "@qti-pie/pantry/export/scan.ts";
import { QtiMedia } from "@qti-pie/pantry/qti/media.ts";
import { QtiSpeech } from "#ledger/speech.ts";

const {
  Attribute,
  Node,
  ObjectIdentifier,
  ReferencePath,
  ServedFile,
  TestPart,
  TestRoot,
  WithheldFile,
} = QtiMedia.relations;

const { SaidSentence, SpeechRecording } = QtiSpeech.relations;

/**
 * A parent variable of a text field: a document key's `package` or `path`, as `attach` mints it
 * from a parent's head. It is concrete, never a type parameter, as pantry's `documentScanOf` takes
 * it, so a match on it fixes its field in the evidence the attachments read.
 */
type TextInput = g.Term<string, unknown, g.InputOrigin, "text">;

/**
 * A document's key as parent variables: its package's name and its path.
 */
export interface DocumentInput {
  readonly package: TextInput;
  readonly path: TextInput;
}

/**
 * Read each media file a document names that the application serves, by its path and the
 * SHA-256 of its bytes, which the application's content-addressed store and its address name it by:
 * pantry's `ServedFile`, every file a reference, an image candidate of a `srcset` or a text
 * reference of the document resolves to in the package, of an extension the media policy lists.
 *
 * @param document The document's key.
 * @returns The files, by path, an `"array"` attachment.
 */
export const filesOf = (document: DocumentInput) =>
  g.query(QtiMedia).rule((r) => {
    const { digest, target } = g.v(ServedFile, "served");

    return r
      .match(ServedFile, { digest, package: document.package, path: document.path, target })
      .find({ digest, path: target });
  });

/**
 * Read each media file a document names that the application withholds, by its path: pantry's
 * `WithheldFile`, of an extension the media policy does not list. The store serves none of them,
 * and plate renders the document without each (QTI 3.0 Conformance §3, "ignore or remove the
 * unsupported data").
 *
 * @param document The document's key.
 * @returns The files, by path, an `"array"` attachment.
 */
export const withheldOf = (document: DocumentInput) =>
  g.query(QtiMedia).rule((r) => {
    const { target } = g.v(WithheldFile, "withheld");

    return r
      .match(WithheldFile, { package: document.package, path: document.path, target })
      .find({ path: target });
  });

/**
 * Read each said sentence of a document that has a recording, by its key, with the SHA-256 of its
 * recording's bytes, which the application's content-addressed store and its address name the
 * file by: `SaidSentence` joined to `SpeechRecording` on the key. A said sentence with no recording
 * delivers no row, so its page draws no control for it.
 *
 * @param document The document's key.
 * @returns The recorded sentences, by key, an `"array"` attachment.
 */
export const saidOf = (document: DocumentInput) =>
  g.query(QtiSpeech).rule((r) => {
    const { key } = g.v(SaidSentence, "said");
    const { recording } = g.v(SpeechRecording, "recorded");

    return r
      .match(SaidSentence, { key, package: document.package, path: document.path })
      .match(SpeechRecording, { key, recording })
      .find({ key, recording });
  });

/**
 * Read the stimulus documents an item document's `qti-assessment-stimulus-ref`s name in its
 * package, each once, by its path, with the files it names that the application serves
 * ({@link filesOf}) and withholds ({@link withheldOf}), its recorded sentences ({@link saidOf}),
 * and its rows, pantry's `documentScanOf`,
 * which pantry's `documentXml` writes back as its XML. A ref's `href` resolved in the package is
 * its `ReferencePath`, whose target pantry's law "Stimulus ref target" holds to a document whose
 * root is a `qti-assessment-stimulus`, so every row is a stimulus document; a ref whose `href`
 * names no file of the package has none. A set, by path: two refs naming one stimulus read it
 * once.
 *
 * @param item The item document's key.
 * @returns Each stimulus's read, an `"array"` attachment.
 * @see QTI 3.0.1 information model §7.6: "the Item uses the 'qti-assessment-stimulus-ref'
 *   structure to provide the link between the Item and the Stimulus"; §4.3: "this shared stimulus
 *   content must be supplied in the same context for each of the Assessment Items that make use of
 *   it".
 */
export const stimuliOf = (item: DocumentInput) =>
  g
    .query(QtiSpeech)
    .rule((r) => {
      const { package: pkg, target } = g.v(ReferencePath, "stimulus");

      return r
        .match(ReferencePath, {
          kind: "qti-assessment-stimulus-ref",
          name: "href",
          package: pkg,
          path: item.path,
          target,
        })
        .where(r.eq(pkg, item.package))
        .find({ package: pkg, path: target });
    })
    .attach("files", (stimulus) => filesOf(stimulus), "array")
    .attach("withheld", (stimulus) => withheldOf(stimulus), "array")
    .attach("said", (stimulus) => saidOf(stimulus), "array")
    .attach("document", (stimulus) => documentScanOf(stimulus), "array");

/**
 * Read an item document as opening it reads it, its `ItemRows`: its package and path, its item's
 * QTI `identifier`, the root element's, the files it names that the application serves and
 * withholds, its recorded sentences, its rows, and the stimuli its refs name, each with its own. An
 * application attaches it under its own read of the item it serves, so the item's content is part
 * of that read's one statement.
 *
 * @param item The item document's key.
 * @returns The item's read, an `"array"` attachment of at most one row.
 */
export const itemRowsOf = (item: DocumentInput) =>
  g
    .query(QtiSpeech)
    .rule((r) => {
      const { package: pkg, path, value: identifier } = g.v(ObjectIdentifier, "identifier");

      return r
        .match(ObjectIdentifier, { package: pkg, path, value: identifier })
        .where(r.eq(pkg, item.package), r.eq(path, item.path))
        .find({ identifier, package: pkg, path });
    })
    .attach("files", (found) => filesOf(found), "array")
    .attach("withheld", (found) => withheldOf(found), "array")
    .attach("said", (found) => saidOf(found), "array")
    .attach("document", (found) => documentScanOf(found), "array")
    .attach("stimuli", (found) => stimuliOf(found), "array");

/**
 * The `qti-rubric-block` kind of a test's content (`TestRubricBlockDType`).
 */
const testRubricKind = "qti-rubric-block.test";

/**
 * Each test whose root holds a rubric block whose `view` names the candidate (an `xs:list` of
 * `ViewEnumDType`, each of its tokens a view: "The views in which the rubric block's content are to
 * be shown", information model §5.160.1), one row a test, by its document, however many it
 * holds.
 */
const candidateTestRubrics = g.query(QtiMedia).rule((r) => {
  const { package: pkg, path, start } = g.v(TestRoot, "rubricRoot");
  const { start: block } = g.v(Node, "rubricBlock");
  const { value } = g.v(Attribute, "rubricView");

  return r
    .match(TestRoot, { package: pkg, path, start })
    .match(Node, { kind: testRubricKind, package: pkg, parent: start, path, start: block })
    .match(Attribute, {
      kind: testRubricKind,
      name: "view",
      package: pkg,
      path,
      start: block,
      value,
    })
    .match(r.tokens(value), { token: "candidate" })
    .find({ package: pkg, path });
});

/**
 * Each test part that holds a rubric block whose `view` names the candidate (as
 * {@link candidateTestRubrics} reads a view), one row a test that has one, by its document,
 * however many it holds.
 */
const candidatePartRubrics = g.query(QtiMedia).rule((r) => {
  const { package: pkg, path, start } = g.v(TestPart, "rubricPart");
  const { start: block } = g.v(Node, "partRubricBlock");
  const { value } = g.v(Attribute, "partRubricView");

  return r
    .match(TestPart, { package: pkg, path, start })
    .match(Node, { kind: testRubricKind, package: pkg, parent: start, path, start: block })
    .match(Attribute, {
      kind: testRubricKind,
      name: "view",
      package: pkg,
      path,
      start: block,
      value,
    })
    .match(r.tokens(value), { token: "candidate" })
    .find({ package: pkg, path });
});

/**
 * Read a test document as opening its rubric reads it, where it shows the candidate any rubric
 * block, else nothing, so a test that shows none reads no row of its document: its package and path
 * (pantry's `TestRoot`, a test's document), the files it names that the application serves and
 * withholds, its recorded sentences ({@link saidOf}), its rows, pantry's `documentScanOf`, which
 * pantry's `documentXml` writes back as its XML. It has a row exactly where the test's root ({@link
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
  g
    .query(QtiSpeech)
    .rule((r) => {
      const { package: pkg, path } = g.v(candidateTestRubrics, "rubricTest");

      return r
        .match(candidateTestRubrics, { package: pkg, path })
        .where(r.eq(pkg, test.package), r.eq(path, test.path))
        .find({ package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path } = g.v(candidatePartRubrics, "rubricPartTest");

      return r
        .match(candidatePartRubrics, { package: pkg, path })
        .where(r.eq(pkg, test.package), r.eq(path, test.path))
        .find({ package: pkg, path });
    })
    .attach("files", (found) => filesOf(found), "array")
    .attach("withheld", (found) => withheldOf(found), "array")
    .attach("said", (found) => saidOf(found), "array")
    .attach("document", (found) => documentScanOf(found), "array");
