/**
 * The pinned files of the spec cache, `~/.cache/qti-pie/`: every specification file a test reads
 * from it, each source at the URL it is published at and each text rendering made from one of
 * them, with the SHA-256 each must hash to. It is the one place such a pin is written: the tests
 * that read a cached file take its path and pin from here, and the suite's global setup
 * (`#pantry/test/inputs.ts`) fetches every one of them before the first test.
 *
 * The IMS specifications come from {@link specDocuments}, whose entries already pin each one's
 * HTML, by its own bytes or by its text rendering alone, and that text rendering; nothing about
 * them is restated here. Every rendering is the recorded `text` command's (`@qti-pie/inputs`'s
 * `src/render.ts`).
 *
 * @see {@link https://github.com/aidenzepp/qti-pie/issues/98 | qti-pie#98, a script that fills the spec caches}
 */
import { download, renderHeld, rendering } from "@qti-pie/inputs/inputs.ts";
import type { Download, Input, Rendering } from "@qti-pie/inputs/inputs.ts";
import { specDocuments } from "#pantry/test/spec-sections.ts";

/**
 * XML 1.0 (Second Edition), whose Appendix B the name tables are read from. Pinned as fetched on
 * 2026-11-05 and again on 2026-11-10.
 */
export const xmlSecondEdition: Download = download({
  path: "xml-2e/REC-xml-20001006.html",
  sha256: "e5350fb462ada6babfc43d72263a955bddf78605180457c6e006886f60a89b67",
  url: "https://www.w3.org/TR/2000/REC-xml-20001006",
});

/**
 * XML Schema 1.0 Part 2, Second Edition, as published. Pinned as fetched on 2026-11-10.
 */
const xsdPart2Html: Download = download({
  path: "anyuri-specs/xsd10-2.html",
  sha256: "980de872aa2c50013d5202176eb85eef3f183a7df635fdcb6b4aa34c1c12eb72",
  url: "https://www.w3.org/TR/2004/REC-xmlschema-2-20041028/",
});

/**
 * The text rendering of {@link xsdPart2Html}, whose Appendix A the built-in datatypes' facets are
 * read from.
 */
export const xsdPart2Text: Rendering = rendering({
  from: xsdPart2Html.path,
  kind: "text",
  path: "anyuri-specs/xsd10-2.txt",
  sha256: "13a9dc9a85dc5ce55773a42e2cc45f689692cfa9fee45b29c7ef3cd6291ef090",
});

/**
 * The directory of the MathML 3 RelaxNG in XML syntax, relative to the cache.
 */
export const relaxNgPath = "mathml3-rng";

/**
 * Where the MathML 3 RelaxNG is published, beside its compact syntax.
 */
const relaxNgUrl = "https://www.w3.org/Math/RelaxNG/mathml3";

/**
 * The MathML 3 RelaxNG: `mathml3.rng` and the four files it includes, directly or through the
 * content file. Pinned as fetched on 2026-11-10.
 */
export const relaxNg: readonly Download[] = Object.entries({
  "mathml3-common.rng": "f50511995a6035177a6a1d368fffaf621f4124e31b78871d96464bc6c1a6ff5a",
  "mathml3-content.rng": "e8e57dd905da190967fafcef83bdcd57da0f3abefe9b55db8bb117c3c7c77b3b",
  "mathml3-presentation.rng": "fa6f07d60eca2ca82f3b1beba4ccdc13875766d963383ec6b070e113459bf626",
  "mathml3-strict-content.rng": "15685143a185d8ad1ca0025b2b1b5ea4df76afd5260becaa6f84a9398e0cef95",
  "mathml3.rng": "333ebedf134a0f4579632b52d0555cbb66e62f0e23b7b5a6874ac42f2daa3ee4",
}).map(([file, sha256]) =>
  download({ path: `${relaxNgPath}/${file}`, sha256, url: `${relaxNgUrl}/${file}` }),
);

/**
 * Every pinned file of the spec cache: the sources fetched as published, each held to its own
 * SHA-256; the pages held to their renderings alone, each written with its rendering; and the
 * renderings made from the sources.
 */
export const specPins: readonly Input[] = [
  ...specDocuments.flatMap(({ html, htmlPin, url }) =>
    htmlPin.kind === "bytes" ? [download({ path: html, sha256: htmlPin.sha256, url })] : [],
  ),
  xsdPart2Html,
  xmlSecondEdition,
  ...relaxNg,
  ...specDocuments.flatMap(({ html, htmlPin, text, textSha256, url }) =>
    htmlPin.kind === "rendering"
      ? [
          renderHeld({
            path: html,
            rendering: { kind: "text", path: text, sha256: textSha256 },
            url,
          }),
        ]
      : [],
  ),
  ...specDocuments.flatMap(({ html, htmlPin, text, textSha256 }) =>
    htmlPin.kind === "bytes"
      ? [rendering({ from: html, kind: "text", path: text, sha256: textSha256 })]
      : [],
  ),
  xsdPart2Text,
];
