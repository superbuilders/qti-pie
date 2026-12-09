/**
 * A publication whose export cannot write one of its documents fails as that document's
 * `DocumentUnwritten` (`#ledger/publication.ts`), never as a read-aloud refusal beside the input.
 *
 * Oracle: XML 1.0 §2.5 and §4.1. A comment's text is written as it stands, with no character
 * reference, so a comment holding U+00E9 has no spelling in US-ASCII, and crust's encoder refuses
 * it (`EncodeError` at a comment). The document is an item read by pantry's reader, its export
 * charset then set to US-ASCII and a comment holding U+00E9 placed after its root: the tree crust's
 * `exportCharset` never makes, built so the export's failure is reached.
 *
 * @module
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { writableCharset } from "@qti-pie/crust/charset.ts";
import { readPackage } from "@qti-pie/pantry/import/read.ts";
import { PackageLocation } from "@qti-pie/pantry/package/read.ts";
import { StoredName } from "@qti-pie/pantry/qti/limits.ts";
import { Effect, FileSystem, Option } from "effect";
import { publishInputOf, readAloudRefusedOf } from "#ledger/publication.ts";
import type { ForeignReads } from "#ledger/publication.ts";

/**
 * The package's one item's path.
 */
const ITEM = "items/choice.xml";

/**
 * The package's name.
 */
const PACKAGE = StoredName.make("unwritten");

/**
 * A one-choice item, written in UTF-8.
 */
const itemXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="choice" title="Choice" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration><qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">A</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice></qti-choice-interaction></qti-item-body></qti-assessment-item>`;

/**
 * The package's manifest, listing the item.
 */
const manifestXml = `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="unwritten"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="item" type="imsqti_item_xmlv3p0" href="${ITEM}"><file href="${ITEM}"/></resource></resources></manifest>`;

/**
 * The package as pantry's reader reads it, its item's tree then given US-ASCII as its export
 * charset and a comment holding U+00E9 after its root.
 */
const unwritable = Effect.gen(function* unwritable() {
  const fs = yield* FileSystem.FileSystem;
  const dir = yield* fs.makeTempDirectoryScoped({ prefix: "unwritten-" });
  yield* fs.makeDirectory(`${dir}/items`);
  yield* fs.writeFileString(`${dir}/imsmanifest.xml`, manifestXml);
  yield* fs.writeFileString(`${dir}/${ITEM}`, itemXml);

  const read = yield* readPackage(PackageLocation.Directory({ path: dir }), PACKAGE);
  const ascii = Option.getOrThrow(writableCharset("US-ASCII"));

  return {
    ...read,
    documents: read.documents.map((listed) => ({
      ...listed,
      tree: {
        ...listed.tree,
        epilog: [...listed.tree.epilog, { _tag: "comment", value: " café " } as const],
        exportCharset: ascii,
      },
    })),
  };
});

/**
 * The publisher's reads of other packages, which a package that names none never makes: each dies
 * if called, so a case whose package names another package's item fails loudly.
 */
const unread: ForeignReads = {
  itemTraitsOf: {
    once: () => Effect.die(new Error("this package names no other package's item")),
  },
  recordedItemsOf: {
    once: () => Effect.die(new Error("this package names no other package's item")),
  },
};

layer(NodeServices.layer, { excludeTestServices: true })(
  "a document the export cannot write",
  (it) => {
    it.effect(
      "fails the publication's input as DocumentUnwritten naming it, and read-aloud's read too, never a read-aloud refusal",
      () =>
        Effect.scoped(
          Effect.gen(function* unwritten() {
            const pkg = yield* unwritable;
            const failed = yield* Effect.flip(publishInputOf(pkg, unread, []));
            const input =
              failed._tag === "DocumentUnwritten"
                ? failed
                : assert.fail(`publishInputOf fails as DocumentUnwritten, not ${failed._tag}`);
            const said = yield* Effect.flip(readAloudRefusedOf(PACKAGE, pkg.documents));

            assert.deepStrictEqual(
              [input.package, input.path],
              [PACKAGE, ITEM],
              `publishInputOf fails naming the document: ${input.message}`,
            );
            assert.deepStrictEqual(
              [said.package, said.path],
              [PACKAGE, ITEM],
              `readAloudRefusedOf fails naming the document, no read-aloud refusal: ${said.message}`,
            );
          }),
        ),
    );
  },
);
