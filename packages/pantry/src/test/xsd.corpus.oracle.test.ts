/**
 * The XSD's own validator against the law oracle, on every corpus document (slice A2).
 *
 * Oracle: a second implementation. libxml2's XML Schema validator (`xmllintValidate`) judges each
 * document against the pinned XSDs, through the catalog and drivers of
 * `#pantry/test/xsd-catalog.ts`, sharing no code with the grammar; the law oracle
 * (`#pantry/test/oracle.ts`) judges the same bytes by the grammar's laws. The two are compared
 * class by class (`compareJudgments`), and every difference is either recorded below
 * ({@link recorded}), each with its reason, or the test fails: a difference is a bug in one of the
 * two oracles, a spec reading that departs from the XSD on purpose, or a limit of libxml2. A record
 * no difference matches any more fails too, so the records stay the exact list of what differs.
 *
 * The comparison's contract is per document and per class, not per message: the law oracle stops
 * at the reader's, the codec's or a fold's first refusal, so what `xmllint` says beyond it is
 * counted as masked rather than as a difference.
 *
 * Gated on `QTI_PIE_CORPUS=1` and on the XSD cache, the controls included: the file runs at merge
 * time, and only its classifiers' unit cases run by default. It writes, under a folder of the run's
 * own, `work/xsd-corpus-*` (`#pantry/test/scratch.ts`), removed after the file's last test:
 * `files/` (the documents), `agreement.tsv` (one row per document) and
 * `differences.tsv` (one row per difference, with the record that classifies it). Each folder this
 * file writes is the run's own, so two runs at once never remove each other's documents under
 * xmllint.
 */
import { regex } from "arkregex";
import path from "node:path";
import { assert, beforeAll, describe, it as unit, layer } from "@effect/vitest";
import { Console, Effect, FileSystem, Layer, Option } from "effect";
import { readXml } from "@qti-pie/crust/read.ts";
import type { Element } from "@qti-pie/crust/tree.ts";
import * as production from "#pantry/grammar/production.ts";
import type { ComposedGrammar } from "#pantry/grammar/compose.ts";
import { PackageLocation, readEntries } from "#pantry/package/read.ts";
import { materializeCorpus } from "#pantry/test/fixtures.ts";
import { lawsOf } from "#pantry/test/oracle.ts";
import { fileScratchDirectory } from "#pantry/test/scratch.ts";
import { settings } from "#pantry/test/settings.ts";
import { XsdOracleLayer } from "#pantry/test/gen/grammar.ts";
import {
  compareJudgments,
  differenceText,
  SchemaSets,
  schemaSetOf,
  writeXsdOracle,
  xsdCachePresent,
} from "#pantry/test/xsd-catalog.ts";
import type { Comparison, Difference } from "#pantry/test/xsd-catalog.ts";
import {
  absentTypeRecord,
  base64Record,
  blankListRecord,
  elementGrainDifferences,
  emptyIdrefsRecord,
  foreignNamesOf,
  gatedRecordOf,
  isLaxXsiType,
  isNestedRoot,
  isNestedRootLaw,
  judgeDocument,
  laxNilRecord,
  laxXsiType,
  libxml2Count,
  libxml2Records,
  locationRecord,
  nestedRoot,
  nilValueRecord,
  paddedIdRecord,
  nestedRootLaw,
  paddedTypeRecord,
  reasonText,
  recorded,
  skippedContentRecord,
  validated,
} from "#pantry/test/xsd-differential.ts";
import type { ForeignNames, Recorded } from "#pantry/test/xsd-differential.ts";
import { requireRecordsLibxml2, verdictsOf, xmllintValidate } from "#pantry/xml/oracle.ts";

/**
 * The folder the corpus comparison writes to, `packages/pantry/work/xsd-corpus-*`, the run's own.
 */
const outputRoot = fileScratchDirectory("xsd-corpus-");

/**
 * The folder the oracle's driver schemas and catalog are written to, `work/xsd-oracle-*`, the
 * run's own.
 */
const oracleRoot = fileScratchDirectory("xsd-oracle-");

/**
 * One corpus document: the zip it is in, its path in the zip, its bytes, and where it was written
 * for `xmllint`.
 */
interface CorpusDocument {
  readonly bytes: Uint8Array;
  readonly file: string;
  readonly path: string;
  readonly zip: string;
}

/**
 * One document's judgment, compared, and the record each difference matched.
 */
interface Judged {
  readonly comparison: Comparison;
  readonly document: CorpusDocument;
  readonly matches: readonly (Recorded | undefined)[];
}

/**
 * What a document's own rows say that libxml2's gated classes read: its {@link ForeignNames} and its
 * root, none where the reader refuses it.
 */
interface DocumentRows {
  readonly names: ForeignNames;
  readonly root: Option.Option<Element>;
}

/**
 * Read a document's {@link DocumentRows}.
 *
 * @param bytes - The document.
 * @param grammar - The composed grammar.
 * @returns Its names and its root.
 */
const documentRowsOf = Effect.fn("xsd.documentRowsOf")(function* documentRowsOf(
  bytes: Uint8Array,
  grammar: ComposedGrammar,
) {
  const names = yield* foreignNamesOf(bytes, grammar);
  const root = yield* readXml(bytes).pipe(
    Effect.map((document) => document.root),
    Effect.option,
  );

  return { names, root } satisfies DocumentRows;
});

/**
 * Write rows as TSV: a header, then one line per row, each field's tabs and line breaks spaced
 * out.
 *
 * @param header - The column names.
 * @param rows - The rows.
 * @returns The text.
 */
const tsv = (header: readonly string[], rows: readonly (readonly string[])[]): string =>
  [header, ...rows]
    .map(
      (row) =>
        `${row.map((field) => field.replaceAll(regex("[\t\r\n]+", "gu"), " ")).join("\t")}\n`,
    )
    .join("");

/**
 * Read every XML document of the corpus and write each where `xmllint` reads it.
 *
 * @returns The documents, in corpus order.
 */
const corpusDocuments = Effect.fn("xsd.corpusDocuments")(function* corpusDocuments() {
  const fs = yield* FileSystem.FileSystem;
  const corpus = yield* materializeCorpus();
  const documents: CorpusDocument[] = [];

  for (const entry of corpus) {
    const files = yield* readEntries(PackageLocation.Directory({ path: entry.dir }));

    for (const file of files.filter(({ path: at }) => at.toLowerCase().endsWith(".xml"))) {
      const written = `${outputRoot}/files/${entry.member}/${file.path}`;

      yield* fs.makeDirectory(path.dirname(written), { recursive: true });
      yield* fs.writeFile(written, file.bytes);
      documents.push({
        bytes: file.bytes,
        file: written,
        path: file.path,
        zip: entry.name,
      });
    }
  }

  return documents;
});

describe.skipIf(!settings.corpusRequested)("xsd.corpus.oracle.test.ts, the corpus", () => {
  beforeAll(xsdCachePresent);

  layer(Layer.merge(XsdOracleLayer, SchemaSets.layer), { excludeTestServices: true })(
    "xmllint against the law oracle",
    (it) => {
      it.effect("every corpus document's two verdicts, per class, differ only as recorded", () =>
        Effect.gen(function* compareCorpus() {
          yield* requireRecordsLibxml2();

          const fs = yield* FileSystem.FileSystem;
          const grammar = production.grammar;
          const laws = lawsOf(grammar);

          yield* fs.remove(outputRoot, { force: true, recursive: true });

          const documents = yield* corpusDocuments();
          const oracle = yield* writeXsdOracle(oracleRoot, []);
          const judged: Judged[] = [];
          const records = [...recorded, ...libxml2Records];

          const verdicts = yield* validated(oracle, documents);

          for (const [at, document] of documents.entries()) {
            const xsd =
              verdicts[at] ??
              (yield* Effect.die(new Error(`xmllint gave no verdict for ${document.file}`)));

            const law = yield* judgeDocument({
              bytes: document.bytes,
              grammar,
              laws,
              path: document.path,
            });
            const rows = yield* documentRowsOf(document.bytes, grammar);
            const comparison = compareJudgments(xsd, law, rows.names.elements);
            const matches = comparison.differences.map((difference) =>
              gatedRecordOf(document, difference, records, rows.names, rows.root),
            );

            judged.push({ comparison, document, matches });
          }

          yield* fs.writeFileString(
            `${outputRoot}/agreement.tsv`,
            tsv(
              ["zip", "document", "verdicts", "xmllint", "laws", "masked", "differences"],
              judged.map(({ comparison, document }) => [
                document.zip,
                document.path,
                comparison.verdicts,
                comparison.xsdClasses.join(" "),
                comparison.lawClasses.join(" "),
                comparison.masked.join(" "),
                String(comparison.differences.length),
              ]),
            ),
          );
          yield* fs.writeFileString(
            `${outputRoot}/differences.tsv`,
            tsv(
              ["zip", "document", "direction", "class", "rule", "record", "detail"],
              judged.flatMap(({ comparison, document, matches }) =>
                comparison.differences.map((difference, at) => {
                  const match = matches[at];

                  return [
                    document.zip,
                    document.path,
                    difference.direction,
                    difference.class,
                    difference.direction === "xsd-only" ? "" : difference.rule,
                    match === undefined ? "UNRECORDED" : reasonText(match.reason),
                    difference.detail.slice(0, 600),
                  ];
                }),
              ),
            ),
          );

          const tally = (pair: Comparison["verdicts"]) =>
            judged.filter(({ comparison }) => comparison.verdicts === pair).length;
          const unrecorded = judged.flatMap(({ comparison, document, matches }) =>
            comparison.differences.flatMap((difference, at) =>
              matches[at] === undefined
                ? [`${document.zip}/${document.path} ${differenceText(difference, 300)}`]
                : [],
            ),
          );
          const used = new Set(judged.flatMap(({ matches }) => matches));
          const stale = recorded.filter((record) => !used.has(record));

          yield* Console.log(
            [
              `xsd.corpus: ${String(documents.length)} documents judged`,
              `  accepted by both ${String(tally("accepted by both"))}, refused by both ${String(tally("refused by both"))}, xmllint only ${String(tally("xmllint only"))}, laws only ${String(tally("laws only"))}`,
              `  differences ${String(judged.reduce((sum, { comparison }) => sum + comparison.differences.length, 0))}, unrecorded ${String(unrecorded.length)}, stale records ${String(stale.length)}, libxml2 ${String(libxml2Count(judged.flatMap(({ matches }) => matches)))} (${libxml2Records.map(({ reason }) => reasonText(reason)).join("; ")})`,
            ].join("\n"),
          );

          assert.deepStrictEqual(
            unrecorded,
            [],
            "every difference between the two oracles is recorded",
          );
          assert.deepStrictEqual(
            stale.map(
              ({ class: cls, direction, reason }) => `${direction} ${cls}: ${reasonText(reason)}`,
            ),
            [],
            "every record still matches a difference",
          );
        }),
      );
    },
  );
});

/**
 * The folder the libxml2 control writes to, `packages/pantry/work/xsd-control-*`, the run's own.
 */
const controlRoot = fileScratchDirectory("xsd-control-");

/**
 * An item with the given companion materials and item-body content, every attribute it needs.
 *
 * @param companion - The `qti-companion-materials-info` children, none for no element.
 * @param body - The item body's content.
 * @returns The item's text.
 */
const controlItem = (companion: string, body: string): string =>
  `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i" title="t" time-dependent="false" adaptive="false">${
    companion === ""
      ? ""
      : `<qti-companion-materials-info>${companion}</qti-companion-materials-info>`
  }<qti-item-body>${body}</qti-item-body></qti-assessment-item>`;

/**
 * `figcaption` beneath SSML's `mark`, whose content is a `##other` lax wildcard: a globally
 * declared element there is validated (Part 1, 3.10.4), so its attributes are typed.
 *
 * @param attributes - The `figcaption` elements, each as its attributes.
 * @returns The companion materials' content.
 */
const underMark = (...attributes: readonly string[]): string =>
  `<ssml:mark xmlns:ssml="http://www.w3.org/2001/10/synthesis" name="m">${attributes
    .map((held) => `<figcaption ${held}>x</figcaption>`)
    .join("")}</ssml:mark>`;

/**
 * An item whose companion materials hold an SSML `mark`, whose content is a `##other` lax wildcard,
 * holding the given content, with the `xsi` prefix bound. The item's schema set holds the ASI XSD,
 * MathML and SSML (spec reading `wildcard-global-declarations`), so a global element of either
 * beneath the mark is assessed against its declaration, and an element no XSD of the set declares
 * against nothing.
 *
 * @param content - The mark's content, as written, in the ASI namespace unless it says otherwise.
 * @returns The item's text.
 */
const markedItem = (content: string): string =>
  controlItem(
    `<ssml:mark xmlns:ssml="http://www.w3.org/2001/10/synthesis" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" name="m">${content}</ssml:mark>`,
    "<p>x</p>",
  );

/**
 * A test whose one part carries the given attribute, every attribute it needs besides.
 *
 * @param attribute - The attribute, as written.
 * @returns The test's text.
 */
const locatedTest = (attribute: string): string =>
  `<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" identifier="T" title="t"><qti-test-part identifier="P" navigation-mode="linear" submission-mode="individual" ${attribute}><qti-assessment-section identifier="S" title="s" visible="true"><qti-assessment-item-ref identifier="I" href="i.xml"/></qti-assessment-section></qti-test-part></qti-assessment-test>`;

/**
 * A test whose one section's selection carries the given attribute, every attribute it needs
 * besides. The Schematron's extension rules cover `qti-test-part` and not `qti-selection`, so an
 * `xml:` name `qti-selection`'s `##other` wildcard admits is still read by its declaration there,
 * where spec reading `extension-attribute-lists` refuses one on the test part outright.
 *
 * @param attribute - The attribute, as written.
 * @returns The test's text.
 */
const selectedTest = (attribute: string): string =>
  `<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="T" title="t"><qti-test-part identifier="P" navigation-mode="linear" submission-mode="individual"><qti-assessment-section identifier="S" title="s" visible="true"><qti-selection select="1" ${attribute}/><qti-assessment-item-ref identifier="I" href="i.xml"/></qti-assessment-section></qti-test-part></qti-assessment-test>`;

/**
 * Response processing that holds one `qti-exit-response`, with the `xsi` prefix and `t` for the QTI
 * namespace in scope.
 *
 * @param exit - The `qti-exit-response`, as written.
 * @returns The processing's text.
 */
const exitProcessing = (exit: string): string =>
  `<qti-response-processing xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:t="http://www.imsglobal.org/xsd/imsqtiasi_v3p0">${exit}</qti-response-processing>`;

/**
 * Response processing whose fragment's XInclude holds a foreign element, laxly assessed, holding a
 * stimulus body that holds the given content, with the `xsi` prefix bound.
 *
 * @param typed - The foreign element's `xsi:type` attribute as written, empty for none.
 * @param content - The stimulus body's content, as written.
 * @returns The processing's text.
 */
const includedBody = (typed: string, content: string): string =>
  `<qti-response-processing xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0"><qti-response-processing-fragment><xi:include xmlns:xi="http://www.w3.org/2001/XInclude" href="f.xml"><widget xmlns="" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xs="http://www.w3.org/2001/XMLSchema"${typed}><qti-stimulus-body xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0">${content}</qti-stimulus-body></widget></xi:include></qti-response-processing-fragment></qti-response-processing>`;

/**
 * {@link includedBody} with the foreign element typed `xs:ENTITIES`, a simple type, so libxml2
 * refuses it under cvc-type clause 3.1.2 for holding the stimulus body and assesses nothing within.
 *
 * @param content - The stimulus body's content, as written.
 * @returns The processing's text.
 */
const skippedUnder = (content: string): string => includedBody(` xsi:type="xs:ENTITIES"`, content);

/**
 * {@link includedBody} with the foreign element untyped, so libxml2 assesses the stimulus body by
 * its global declaration.
 *
 * @param content - The stimulus body's content, as written.
 * @returns The processing's text.
 */
const untypedUnder = (content: string): string => includedBody("", content);

/**
 * A stimulus whose body holds a division, an element no declaration makes nillable, carrying the
 * given attribute, with the `xsi` prefix bound.
 *
 * @param attribute - The division's attribute, as written.
 * @returns The stimulus's text.
 */
const stimulusDivision = (attribute: string): string =>
  `<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="s" title="t"><qti-stimulus-body><div xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" ${attribute}/></qti-stimulus-body></qti-assessment-stimulus>`;

/**
 * Write control documents under the control folder, validate them with `xmllint` against the
 * pinned XSDs, and judge them with the law oracle.
 *
 * @param folder - The control folder's subfolder to write them to.
 * @param documents - Each document's text by name.
 * @returns Each document's comparison and the records its differences match, in order.
 */
const controlled = Effect.fn("test.controlled")(function* controlled(
  folder: string,
  documents: Readonly<Record<string, string>>,
) {
  const fs = yield* FileSystem.FileSystem;
  const grammar = production.grammar;
  const laws = lawsOf(grammar);
  const directory = `${controlRoot}/${folder}`;

  yield* fs.remove(directory, { force: true, recursive: true });
  yield* fs.makeDirectory(directory, { recursive: true });

  const written = Object.entries(documents).map(([name, text]) => ({
    bytes: new TextEncoder().encode(text),
    file: `${directory}/${name}.xml`,
    name,
  }));
  for (const { bytes, file } of written) {
    yield* fs.writeFile(file, bytes);
  }

  const oracle = yield* writeXsdOracle(oracleRoot, []);
  const verdicts = yield* validated(oracle, written);

  return yield* Effect.forEach(written, ({ bytes, file, name }, at) =>
    Effect.gen(function* compared() {
      const xsd = verdicts[at] ?? (yield* Effect.die(new Error(`no verdict for ${file}`)));
      const law = yield* judgeDocument({ bytes, grammar, laws, path: file });
      const rows = yield* documentRowsOf(bytes, grammar);
      const comparison = compareJudgments(xsd, law, rows.names.elements);
      const { names } = rows;
      const document: CorpusDocument = {
        bytes,
        file,
        path: `${name}.xml`,
        zip: "control",
      };

      return {
        comparison,
        records: comparison.differences.map((difference) => {
          if (isNestedRoot(difference, names.nested)) {
            return nestedRoot;
          }

          if (isNestedRootLaw(difference, names.nestedPaths)) {
            return nestedRootLaw;
          }

          return isLaxXsiType(difference, new Set([...names.lax, ...names.outside]))
            ? laxXsiType
            : gatedRecordOf(document, difference, libxml2Records, rows.names, rows.root);
        }),
      };
    }),
  );
});

describe.skipIf(!settings.corpusRequested)(
  "xsd.corpus.oracle.test.ts, the libxml2 classes and reading `nested-root-in-wildcard` on their controls, and xmllint on a retyped element",
  () => {
    beforeAll(xsdCachePresent);

    layer(Layer.merge(XsdOracleLayer, SchemaSets.layer), { excludeTestServices: true })(
      "the control",
      (it) => {
        it.effect(
          "libxml2 refuses a repeated ID in item-body content and under ssml:mark/figcaption, and accepts a dangling IDREF in both",
          () =>
            Effect.gen(function* control() {
              yield* requireRecordsLibxml2();

              const fs = yield* FileSystem.FileSystem;
              const documents = {
                "body-dangling-idref": controlItem("", `<p aria-errormessage="nowhere">x</p>`),
                "body-repeated-id": controlItem("", `<p id="d1">x</p><p id="d1">y</p>`),
                "mark-dangling-idref": controlItem(
                  underMark(`aria-errormessage="nowhere"`),
                  "<p>x</p>",
                ),
                "mark-repeated-id": controlItem(underMark(`id="d1"`, `id="d1"`), "<p>x</p>"),
              };

              yield* fs.remove(controlRoot, { force: true, recursive: true });
              yield* fs.makeDirectory(controlRoot, { recursive: true });

              const files = Object.keys(documents).map((name) => `${controlRoot}/${name}.xml`);
              for (const [name, text] of Object.entries(documents)) {
                yield* fs.writeFileString(`${controlRoot}/${name}.xml`, text);
              }

              const oracle = yield* writeXsdOracle(oracleRoot, []);
              const verdicts = yield* xmllintValidate({
                catalog: oracle.catalog,
                paths: files,
                schema: oracle.driver,
              });

              assert.deepStrictEqual(
                verdicts.map(({ _tag }) => _tag),
                ["Valid", "Invalid", "Valid", "Invalid"],
                "a dangling IDREF validates and a repeated ID does not, in item-body content and under the lax wildcard alike",
              );
            }),
        );

        it.effect(
          "each document root's schema set, read from the XSDs' own imports, is reading `wildcard-global-declarations`'s",
          () =>
            Effect.gen(function* schemaSets() {
              const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";
              const cp = "http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1";
              const lom = "http://ltsc.ieee.org/xsd/LOM";
              const usage = "http://www.imsglobal.org/xsd/imsqti_usagedata_v3p0";
              const xml = "http://www.w3.org/XML/1998/namespace";
              const sets = yield* Effect.forEach([asi, cp, lom, usage], (root) =>
                Effect.map(schemaSetOf(root), (set) => [...set].toSorted()),
              );
              const expected = [
                [
                  asi,
                  "http://www.w3.org/1998/Math/MathML",
                  "http://www.w3.org/2001/10/synthesis",
                  "http://www.w3.org/2001/XInclude",
                  xml,
                ],
                [
                  lom,
                  "http://www.imsglobal.org/xsd/imsqti_metadata_v3p0",
                  "http://www.imsglobal.org/xsd/qti/qtiv3p0/imsafa3p0drd_v1p0",
                  "http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_extensionv1p2",
                  cp,
                  "http://www.imsglobal.org/xsd/qti/qtiv3p0/imscsmd_v1p1",
                  "http://www.w3.org/1999/xlink",
                  xml,
                ],
                [lom],
                [usage],
              ].map((set) => set.toSorted());

              assert.deepStrictEqual(
                sets,
                expected,
                "an item's set is the ASI XSD with xml, XInclude, MathML and SSML; a manifest's the CP XSD with xml, LOM, the curriculum standards and QTI metadata, and the CP extension with XLink and the DRD; a LOM file's and a usage data file's their XSD alone",
              );
            }),
        );

        it.effect(
          "each libxml2 record matches its control's difference, and the nearest value both oracles refuse makes none",
          () =>
            Effect.gen(function* libxml2Controls() {
              yield* requireRecordsLibxml2();

              const bytes = (value: string) =>
                controlItem(
                  "",
                  `<p><math xmlns="http://www.w3.org/1998/Math/MathML"><cbytes>${value}</cbytes></math></p>`,
                );
              const held = yield* controlled("libxml2", {
                "base64-short": bytes("zz"),
                "base64-stray": bytes("QUFh&lt;"),
                "id-padded": markedItem(
                  `<widget xmlns="urn:w" xml:id="v"/><widget xmlns="urn:w" xml:id="&#x9;v "/>`,
                ),
                "id-plain": markedItem(
                  `<widget xmlns="urn:w" xml:id="v"/><widget xmlns="urn:w" xml:id="v"/>`,
                ),
                "id-skipped": skippedUnder(`<p><span id="d"/><span id="d"/></p>`),
                "idrefs-empty": controlItem("", `<p id="a" aria-labelledby="">x</p>`),
                "idrefs-whole": controlItem("", `<p id="a" aria-labelledby="a">x</p>`),
                "list-blank": markedItem(
                  `<widget xmlns="urn:w" xmlns:xs="http://www.w3.org/2001/XMLSchema" xsi:type="xs:NMTOKENS"> </widget>`,
                ),
                "list-blank-entities": markedItem(
                  `<widget xmlns="urn:w" xmlns:xs="http://www.w3.org/2001/XMLSchema" xsi:type="xs:ENTITIES"/>`,
                ),
                "list-whole": markedItem(
                  `<widget xmlns="urn:w" xmlns:xs="http://www.w3.org/2001/XMLSchema" xsi:type="xs:NMTOKENS">a b</widget>`,
                ),
                "location-base": selectedTest(`xml:base="a]b"`),
                "location-no-namespace": locatedTest(`xsi:noNamespaceSchemaLocation="a]b"`),
                "location-pairs": locatedTest(`xsi:schemaLocation="urn:a a]b"`),
                "nil-lax": markedItem(`<widget xmlns="urn:w" xsi:nil="v">x</widget>`),
                "nil-lax-true": markedItem(`<widget xmlns="urn:w" xsi:nil="true">x</widget>`),
                "nil-skipped": skippedUnder(`<div xsi:nil="false"/>`),
                "nil-value": stimulusDivision(`xsi:nil=""`),
                "nil-value-false": stimulusDivision(`xsi:nil="false"`),
                "skipped-content": skippedUnder(`<h2 aria-level="x"/>`),
                "skipped-untyped": untypedUnder(`<h2 aria-level="x"/>`),
                "type-padded": exitProcessing(
                  `<qti-exit-response xsi:type=" t:EmptyPrimitiveTypeDType&#x9;"/>`,
                ),
                "type-unknown": markedItem(
                  `<widget xmlns="urn:w" xmlns:x="urn:x" xsi:type="x:v">x</widget>`,
                ),
                "type-unpadded": exitProcessing(
                  `<qti-exit-response xsi:type="t:EmptyPrimitiveTypeDType"/>`,
                ),
              });

              assert.deepStrictEqual(
                held.map(({ comparison }) => comparison.verdicts),
                [
                  "refused by both",
                  "laws only",
                  "laws only",
                  "refused by both",
                  "refused by both",
                  "laws only",
                  "accepted by both",
                  "laws only",
                  "laws only",
                  "accepted by both",
                  "refused by both",
                  "laws only",
                  "laws only",
                  "laws only",
                  "accepted by both",
                  "refused by both",
                  "refused by both",
                  "refused by both",
                  "refused by both",
                  "refused by both",
                  "xmllint only",
                  "xmllint only",
                  "accepted by both",
                ],
                "xmllint refuses a base64 value of two letters, an xml:id twice and xml:base's value, as the law oracle does, and accepts a stray character in base64, an xml:id beside its padded form, an empty IDREFS, a blank NMTOKENS element, an empty ENTITIES element, the two xsi: locations' values and a lax xsi:nil's, which the law oracle refuses; it refuses a padded xsi:type, whose QName collapses to one it accepts unpadded, and an xsi:type naming no type on a lax element, which the law oracle accepts (reading `wildcard-xsi-type`); it refuses an xs:ENTITIES element holding an element, an xsi:nil on a division and an untyped element's aria-level, as the law oracle does, and assesses nothing within the first",
              );
              assert.deepStrictEqual(
                held.map(({ records }) => records),
                [
                  [],
                  [base64Record],
                  [paddedIdRecord],
                  [],
                  [blankListRecord, skippedContentRecord],
                  [emptyIdrefsRecord],
                  [],
                  [blankListRecord],
                  [blankListRecord],
                  [],
                  [],
                  [locationRecord],
                  [locationRecord],
                  [laxNilRecord],
                  [],
                  [undefined],
                  [nilValueRecord],
                  [],
                  [skippedContentRecord, blankListRecord],
                  [],
                  [paddedTypeRecord],
                  [laxXsiType, absentTypeRecord],
                  [],
                ],
                "each libxml2 record matches exactly its control's differences, and reading `wildcard-xsi-type`'s the unresolved xsi:type's; a gated record matches only where the document holds its shape, so a repeated id that is no xml:id is the skipped content's and not a padded xml:id's, and a false xsi:nil is no unchecked value",
              );
            }),
        );

        it.effect(
          "a QTI root nested in an item's lax wildcard content: xmllint assesses it, and the law oracle keeps it foreign (reading `nested-root-in-wildcard`)",
          () =>
            Effect.gen(function* nested() {
              const held = yield* controlled("nested", {
                "nested-bare": markedItem("<qti-assessment-item>x</qti-assessment-item>"),
                "nested-whole": markedItem(
                  `<qti-assessment-item identifier="i" title="t" time-dependent="false"/>`,
                ),
              });

              assert.deepStrictEqual(
                held.map(({ comparison }) => [comparison.verdicts, comparison.xsdClasses]),
                [
                  ["xmllint only", ["attribute-required", "content"]],
                  ["accepted by both", []],
                ],
                "xmllint refuses the bare nested item's missing attributes and its text, and accepts the whole one",
              );
              assert.deepStrictEqual(
                held.map(({ records }) => records),
                [[nestedRoot, nestedRoot, nestedRoot, nestedRoot], []],
                "reading `nested-root-in-wildcard`'s class matches every difference the nested item makes",
              );
            }),
        );

        /**
         * Two defects the law oracle shares with the grammar and the codec, left unrecorded, so a
         * generated document that shows one fails the generated test until its owner's fix lands;
         * this control states xmllint's verdict alone. An element an xsi:type retypes is assessed
         * against the type it names (XML Schema 1.0 Part 1, 3.3.4, cvc-elt clause 4, as reading
         * `xsi-attributes` has it), so its attributes are that type's, but the grammar's attribute
         * admission is by kind, so a qti-exit-response typed TrackDType is accepted without
         * TrackDType's required src. An xsi:type whose prefix no declaration binds is no QName
         * (Part 2, 3.2.18), which its built-in declaration (Part 1, 3.2.7) refuses wherever the
         * element sits, but the codec refuses it only on an element a declaration assesses (shred's
         * type-unresolved).
         */
        const retyped = Effect.gen(function* retyped() {
          const held = yield* controlled("retyped", {
            "retyped-plain": exitProcessing("<qti-exit-response/>"),
            "retyped-track": exitProcessing(`<qti-exit-response xsi:type="t:TrackDType"/>`),
            "unbound-prefix": markedItem(`<widget xmlns="urn:w" xsi:type="zz:t">x</widget>`),
          });

          assert.deepStrictEqual(
            held.map(({ comparison }) => comparison.xsdClasses),
            [[], ["attribute-required"], ["attribute-value", "other"]],
            "xmllint assesses the retyped element against TrackDType, whose src is required, and refuses the unbound prefix on the xsi:type and, a second time, on its element",
          );
        });

        it.effect(
          "xmllint refuses a qti-exit-response an xsi:type retypes to TrackDType without src and a foreign element's xsi:type of an unbound prefix, and accepts a plain qti-exit-response",
          () => retyped,
        );

        /**
         * The defects three earlier records named, now fixed and so no records: an element in no
         * namespace under an ##other wildcard, which ##other never admits (XML Schema 1.0 Part 1,
         * 3.10.1); a foreign element in xi:include, whose includeType is (fallback | any ##other
         * lax)*; and a simple-content element with no text, whose empty string its type must admit.
         * Both oracles judge each alike, so a regression shows here as well as in a generated run.
         */
        const fixed = Effect.gen(function* fixed() {
          const held = yield* controlled("fixed", {
            "empty-schemaversion": `<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M"><metadata><schema>QTI Package</schema><schemaversion></schemaversion></metadata><organizations/><resources/></manifest>`,
            "foreign-in-include": `<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" xmlns:xi="http://www.w3.org/2001/XInclude" identifier="T" title="t"><qti-test-part identifier="P" navigation-mode="linear" submission-mode="individual"><qti-assessment-section identifier="S" title="s" visible="true"><xi:include href="s.xml"><widget xmlns="urn:w"/></xi:include></qti-assessment-section></qti-test-part></qti-assessment-test>`,
            "no-namespace-under-other": `<lom xmlns="http://ltsc.ieee.org/xsd/LOM"><general/><widget xmlns="">x</widget></lom>`,
          });

          assert.deepStrictEqual(
            held.map(({ comparison }) => [comparison.verdicts, comparison.differences]),
            [
              ["refused by both", []],
              ["accepted by both", []],
              ["refused by both", []],
            ],
            "an empty schemaversion and a no-namespace element under ##other are refused by both, and a foreign element in xi:include is accepted by both",
          );
        });

        it.effect(
          "both oracles judge alike the three defects the earlier records named",
          () => fixed,
        );
      },
    );
  },
);

/**
 * `xmllint`'s message that an element's `xsi:type` resolves to no type definition.
 *
 * @param name - The element's expanded name.
 * @returns The message as the comparison writes it.
 */
const unresolvedMessage = (name: string): string =>
  `line 4 ${name}: The QName value '{urn:x}v' of the xsi:type attribute does not resolve to a type definition.`;

/**
 * An `xsd-only` attribute-value difference.
 *
 * @param detail - What `xmllint` said.
 * @returns The difference.
 */
const xsdOnly = (detail: string): Difference => ({
  class: "attribute-value",
  detail,
  direction: "xsd-only",
  element: Option.none(),
  line: 4,
});

describe("xsd.corpus.oracle.test.ts, where xmllint stops assessing", () => {
  /**
   * Oracle: XML Schema 1.0 Part 1, 3.4.4 clause 2.4 and 3.3.4: an element its parent's content
   * model does not expect, and every later child of the parent, has no context-determined
   * declaration, so nothing at or below them is assessed; the parent's earlier children and every
   * other element of the document are.
   */
  const stopScoped = Effect.gen(function* scoped() {
    const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";
    const file = "stopped.xml";
    const [xsd] = yield* verdictsOf(
      [file],
      [
        `${file}:3: Schemas validity error : Element '{${asi}}div': This element is not expected.`,
        `${file} fails to validate`,
      ].join("\n"),
    );
    assert.isDefined(xsd, "the report's one file has a verdict");

    const elements = [
      { name: `{${asi}}qti-ordering`, path: "/qti-ordering[0]" },
      { name: `{${asi}}p`, path: "/qti-ordering[0]/p[0]" },
      { name: `{${asi}}div`, path: "/qti-ordering[0]/div[1]" },
      { name: `{${asi}}ruby`, path: "/qti-ordering[0]/ruby[2]" },
      { name: `{${asi}}b`, path: "/qti-ordering[0]/ruby[2]/b[0]" },
    ];
    const refusalAt = (node: string) => ({
      class: "attribute-value" as const,
      detail: "a value its domain refuses",
      law: "value domain",
      namespace: Option.none(),
      node,
      rule: "attribute-lexical",
    });
    const law = {
      refusals: [
        "/qti-ordering[0]/p[0]",
        "/qti-ordering[0]/div[1]",
        "/qti-ordering[0]/ruby[2]/b[0]",
      ].map(refusalAt),
      stopped: false,
    };

    assert.deepStrictEqual(
      compareJudgments(xsd, law, elements).differences.flatMap((difference) =>
        difference.direction === "oracle-only" ? [difference.node] : [],
      ),
      ["/qti-ordering[0]/p[0]"],
      "the refusal before the unexpected element is compared, those at and after it are not",
    );
  });

  unit.effect(
    "masks a law refusal at or after the unexpected element under its parent, and no other",
    () => stopScoped,
  );
});

describe("xsd.corpus.oracle.test.ts, reading `nested-root-in-wildcard`'s class", () => {
  unit("matches an xsd-only message on an element within a nested root, and no other", () => {
    const nested = new Set(["{urn:q}item", "{urn:q}config"]);
    const within = "line 4 {urn:q}item: The attribute 'identifier' is required but missing.";

    assert.isTrue(isNestedRoot(xsdOnly(within), nested), "a message on the nested root");
    assert.isTrue(
      isNestedRoot(xsdOnly("line 5 {urn:q}config: This element is not expected."), nested),
      "a message on an element within it",
    );

    assert.isFalse(
      isNestedRoot(xsdOnly("line 2 {urn:q}section: Missing child element(s)."), nested),
      "a message on an element outside",
    );
    assert.isFalse(
      isNestedRoot(xsdOnly("line 4: Character content is not allowed."), nested),
      "a message on no element",
    );
    assert.isFalse(
      isNestedRoot(
        {
          class: "attribute-value",
          detail: within,
          direction: "oracle-only",
          law: "AL3 required",
          namespace: Option.none(),
          node: "/item[0]",
          rule: "required-attribute",
        },
        nested,
      ),
      "a difference the law oracle refuses",
    );
  });

  unit.effect(
    "matches the element-grain difference of a nested root's messages, which compares the document's foreign elements as one",
    () =>
      Effect.gen(function* nestedRootGrain() {
        /**
         * Kept from TD-B's run of the XSD search (TEST_SEED=2298271331): a qti-assessment-item in a
         * foreign element's lax content, its required attributes missing and its text in
         * element-only content, under a stimulus whose own refusals of those classes stand
         * elsewhere. The item is a foreign element by the rows, so the element grain groups its
         * messages under the foreign elements' one name; the difference must still name the item.
         * The verdict is read from xmllint's own report lines by the oracle's reader, so it has
         * whatever shape that reader gives a message.
         */
        const grammar = production.grammar;
        const item = "{http://www.imsglobal.org/xsd/imsqtiasi_v3p0}qti-assessment-item";
        const stimulus = "{http://www.imsglobal.org/xsd/imsqtiasi_v3p0}qti-assessment-stimulus";
        const file = "nested.xml";
        const said = (line: number, element: string, text: string): string =>
          `${file}:${String(line)}: Schemas validity error : Element '${element}': ${text}`;
        const [xsd] = yield* verdictsOf(
          [file],
          [
            said(4, stimulus, "The attribute 'title' is required but missing."),
            said(4, stimulus, "Missing child element(s)."),
            said(7, item, "The attribute 'identifier' is required but missing."),
            said(
              7,
              item,
              "Character content other than whitespace is not allowed because the content type is 'element-only'.",
            ),
            `${file} fails to validate`,
          ].join("\n"),
        );
        assert.isDefined(xsd, "the report's one file has a verdict");

        const law = {
          refusals: (["attribute-required", "content"] as const).map((cls) => ({
            class: cls,
            detail: "elsewhere",
            law: cls === "content" ? "N7 Last" : "AL3 required",
            namespace: Option.none(),
            node: "/qti-assessment-stimulus[0]",
            rule: cls === "content" ? "child-set" : "required-attribute",
          })),
          stopped: false,
        };
        const differences = elementGrainDifferences(
          xsd,
          law,
          compareJudgments(xsd, law, []),
          grammar,
          new Set([item]),
          [],
        );

        assert.isAbove(differences.length, 0, "the element grain reports the item's messages");
        assert.deepStrictEqual(
          differences.filter((difference) => !isNestedRoot(difference, new Set([item]))),
          [],
          "every element-grain difference of the nested root is reading `nested-root-in-wildcard`'s",
        );
      }),
  );

  unit.effect(
    "matches a root's messages by its own refusal where a nested root shares its name",
    () =>
      Effect.gen(function* sharedName() {
        /**
         * Kept from VD's run of the XSD search (TEST_SEED=3143817330, lawful seed #5, no edit): an
         * item root lacking its required attributes, with an item of the same expanded name nested
         * in a modal feedback's SSML content, lax, which the rows keep foreign (reading
         * `nested-root-in-wildcard`). xmllint names both by that name, and refuses both; the law
         * oracle refuses the root. The element grain read every message of the name as the foreign
         * element's, so the root's refusal stood unmatched, oracle-only, though xmllint had refused
         * it too.
         */
        const grammar = production.grammar;
        const item = "{http://www.imsglobal.org/xsd/imsqtiasi_v3p0}qti-assessment-item";
        const file = "shared.xml";
        const said = (line: number, text: string): string =>
          `${file}:${String(line)}: Schemas validity error : Element '${item}': ${text}`;
        const [xsd] = yield* verdictsOf(
          [file],
          [
            said(1, "The attribute 'identifier' is required but missing."),
            said(1, "The attribute 'title' is required but missing."),
            said(1, "The attribute 'time-dependent' is required but missing."),
            said(2, "The attribute 'identifier' is required but missing."),
            said(2, "The attribute 'time-dependent' is required but missing."),
            `${file} fails to validate`,
          ].join("\n"),
        );
        assert.isDefined(xsd, "the report's one file has a verdict");

        const law = {
          refusals: [
            {
              class: "attribute-required" as const,
              detail:
                "qti-assessment-item lacks {identifier, title, time-dependent}, which Required holds",
              law: "AL3 required",
              namespace: Option.none(),
              node: "/qti-assessment-item[0]",
              rule: "required-attribute",
            },
          ],
          stopped: false,
        };
        const differences = elementGrainDifferences(
          xsd,
          law,
          compareJudgments(xsd, law, []),
          grammar,
          new Set([item]),
          [],
        );

        assert.deepStrictEqual(
          differences,
          [],
          "the root's refusal and xmllint's messages on the name match",
        );
      }),
  );
});

describe("xsd.corpus.oracle.test.ts, reading `wildcard-xsi-type`'s class of a lax xsi:type", () => {
  unit(
    "matches an unresolvable xsi:type on a laxly assessed element, and never a strictly assessed one",
    () => {
      const lax = new Set(["{urn:x}widget"]);

      assert.isTrue(
        isLaxXsiType(xsdOnly(unresolvedMessage("{urn:x}widget")), lax),
        "a foreign element",
      );
      assert.isFalse(
        isLaxXsiType(
          xsdOnly(
            unresolvedMessage("{http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1}schemaversion"),
          ),
          lax,
        ),
        "a declared element, which cvc-elt clause 4.2 refuses",
      );
      assert.isFalse(
        isLaxXsiType(
          xsdOnly(`${unresolvedMessage("{urn:x}widget")} | line 5 {urn:x}widget: another message.`),
          lax,
        ),
        "a difference that also holds another message",
      );
    },
  );
});
