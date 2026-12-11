/**
 * The export's order of a package's entries: the database delivers them as a set, in no order it
 * promises, and the export lists them by path in UTF-16 code units, the order the package readers
 * list a package in (`readEntries` of `#pantry/package/read.ts`, ECMAScript's `<` on strings), so a
 * package written and read back lists its entries in one order. The oracle is ECMAScript's own
 * string order over the paths the package holds, two of which order one way by code point (a
 * BMP character past the surrogates, U+FFFD, below an astral one, U+1F600) and the other way by
 * UTF-16 code unit (the astral character's high surrogate, 0xD83D, below 0xFFFD).
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { allOf, assertThat, isSortedBy, multisetOf } from "@bjornpagen/testing/matcher";
import { assert, layer } from "@effect/vitest";
import { Effect, Layer, Order } from "effect";
import { describe } from "vitest";
import { AuthorAppLayer, UploaderAppLayer } from "#pantry/db/layer.ts";
import { exportEntries } from "#pantry/export/package.ts";
import { boundBy } from "#pantry/db/deadline.ts";
import { bounded, caseSla } from "#pantry/test/deadline.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";
import { scopedPackage } from "#pantry/test/gen/every-relation.ts";
import { importDir } from "#pantry/test/import-dir.ts";
import { nameOf } from "#pantry/test/package-name.ts";
import { fileDatabaseOf } from "#pantry/test/writing-files.ts";

/**
 * The two media files whose code point order and UTF-16 order disagree, by name and by the href
 * that names each, percent-encoded as RFC 3986 writes a non-ASCII octet.
 */
const media = [
  { href: "%EF%BF%BD.bin", name: "�.bin" },
  { href: "%F0%9F%98%80.bin", name: "\u{1F600}.bin" },
] as const;

/**
 * Encode a text as UTF-8.
 *
 * @param text - The text.
 * @returns Its bytes.
 */
const encode = (text: string): Uint8Array => new TextEncoder().encode(text);

/**
 * A package of a manifest, an item and the two {@link media} files.
 */
const orderedPackage: ReadonlyMap<string, Uint8Array> = new Map([
  [
    "imsmanifest.xml",
    encode(
      `<?xml version="1.0" encoding="UTF-8"?>\n<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="R0" type="imsqti_item_xmlv3p0" href="item.xml"><file href="item.xml"/>${media.map(({ href }) => `<file href="${href}"/>`).join("")}</resource></resources></manifest>\n`,
    ),
  ],
  [
    "item.xml",
    encode(
      `<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="item" title="Item" adaptive="false" time-dependent="false"><qti-item-body><p>x</p></qti-item-body></qti-assessment-item>\n`,
    ),
  ],
  ...media.map(({ name }, at) => [name, new Uint8Array([at])] as const),
]);

describe("export/package.db.test.ts, on the run's database", () => {
  layer(
    Layer.mergeAll(UploaderAppLayer, AuthorAppLayer, NodeServices.layer, memoryMediaStore).pipe(
      Layer.provideMerge(fileDatabaseOf("export_order")),
    ),
    { excludeTestServices: true },
  )("a package's entries, exported", (it) => {
    it.effect(
      "are listed by path in UTF-16 code units, as the readers list them, whatever order the database delivers",
      () =>
        Effect.scoped(
          Effect.gen(function* ordered() {
            const dir = yield* scopedPackage(orderedPackage);
            const imported = yield* importDir(dir, nameOf(dir));
            const paths: readonly string[] = (yield* exportEntries(
              imported.package,
              boundBy(caseSla),
            )).map(({ path }) => path);

            assertThat<Iterable<string>>(
              paths,
              allOf([isSortedBy(Order.String), multisetOf([...orderedPackage.keys()])]),
              "every entry once, in ECMAScript's string order, UTF-16 code units",
            );
            assert.isBelow(
              paths.indexOf("\u{1F600}.bin"),
              paths.indexOf("�.bin"),
              "the astral name's high surrogate orders it first",
            );
          }).pipe(bounded),
        ),
    );
  });
});
