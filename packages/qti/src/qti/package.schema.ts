import * as g from "@bjornpagen/grizzle/schema";
import { declared } from "#qti/qti/law-entries.schema.ts";
import { EntryPath, PackageName, QtiIdentifier, boundedText } from "#qti/qti/limits.schema.ts";
import {
  Chars,
  CharsPattern,
  DocumentRoot,
  ExtractorVersion,
  MediaType,
  natural,
} from "#qti/qti/rosters.schema.ts";

/**
 * A package the store holds, by its name: the key every row of the package leads with, with
 * `digest`, the SHA-256 admission writes of the package's sorted (path, entry digest) list. So a
 * republish under a stored name of other content, a subset of it included, meets `Package`'s key
 * with another payload and is refused, where its rows alone would read as unchanged.
 */
export const Package = g.relation("Package", { digest: g.sha256, package: PackageName }, (r) => [
  r.package,
]);

/**
 * The package as a unit (grizzle's docs/schema.md, "Units"): every stored relation of a package's
 * facts leads its key with `package`, a {@link PackageName}, so each sits under it, here and in
 * every level above that keys its rows by a package first. It is sealed at founding: a package's
 * rows are inserted by the one transaction that founds it and never written after, so the ledger's
 * derived relations over a package's facts read them by reference and stay stored (docs/schema.md
 * "Derived tables", the sealed unit).
 */
export const PackageUnit = g.lockGroup(
  "Package",
  { package: PackageName },
  g.writeOnce,
  g.keyed,
  g.kept,
);

/**
 * The most UTF-8 bytes one stored text holds: 16 MiB, far above any document of the corpora (the
 * TimeBack corpus's items average 5,163 bytes) and within what a query reads of a text whole
 * (design.md §(c), Neon r2 A-13).
 *
 * @limitKind chosen
 * @owner qti-pie, design T
 * @unit UTF-8 bytes
 * @scope one stored document or manifest text, `Content.text`
 * @constraint a longer document is refused at admission
 * @verified 2026-12-10
 */
export const contentTextBytes = 16_777_216;

/**
 * One stored text: a document's or a manifest's canonical XML, in Unicode Normalization Form C,
 * which the host's admission writes it in (PostgreSQL's text holds no NUL, and grizzle stores every
 * text as written). No pattern checks it in the database: the host judged it before it was written.
 */
export const ContentText = boundedText(contentTextBytes, (bytes) => g.str.bytes(bytes));

/**
 * Each canonical text the store holds, once, keyed by `digest`, the SHA-256 of its UTF-8, which
 * PostgreSQL generates from the text itself, so no writer can file a text under another digest,
 * and inserting a stored text again is an exact repeat, which changes nothing. `octets` is its
 * length in UTF-8 octets (grizzle's `Text.octetLength`), which a reader's slot offsets are counted
 * in: PostgreSQL reads it off the value's header, where a UTF-16 length is a pass over the whole
 * text at every insert. It sits in no unit: a text is shared by every package whose documents
 * hold it.
 *
 * A call writes all of its texts in one statement, sorted by digest (design.md, grizzle's
 * DESIGN-T-REVIEW): two statements could deadlock against a concurrent call that splits them the
 * other way, and in one statement an exact repeat resolves to `unchanged` under READ COMMITTED.
 */
export const Content = g.relation(
  "Content",
  g.withComputed({ text: ContentText }, (c) => ({
    digest: g.computed(g.sha256, g.sha256Of(c.text)),
    octets: g.computed(natural, g.cast(g.natural, g.octetLength(c.text))),
  })),
  (r) => [r.digest],
);

/**
 * Each document of a package, by its path: the digest of its canonical text ({@link Content}), its
 * root element's kind, that root's `identifier`, and the extractor that wrote its facts. Every fact
 * of the document is keyed by `(package, path, …)`, so the ledger, the delivery level and metis
 * keep their keys. No index is on `digest`: the same text beside other media or other reference
 * targets is another package (Neon r2 A-3), so no reader finds a package by its text alone.
 */
export const Document = g.relation(
  "Document",
  {
    digest: g.sha256,
    extractor: ExtractorVersion.one,
    identifier: QtiIdentifier,
    package: PackageName,
    path: EntryPath,
    root: DocumentRoot.one,
  },
  (r) => [r.package, r.path],
);

/**
 * Each media entry of a package, by its path: the SHA-256 of its bytes, which a content-addressed
 * bucket holds them under, and the type it is served as, which admission's media policy decided.
 */
export const Media = g.relation(
  "Media",
  {
    mediaDigest: g.sha256,
    mediaType: MediaType.one,
    package: PackageName,
    path: EntryPath,
  },
  (r) => [r.package, r.path],
);

/**
 * A multi-document package's manifest, the digest of its stored text. A one-document package
 * stores none: its manifest is derived on export.
 */
export const PackageManifest = g.relation(
  "PackageManifest",
  { digest: g.sha256, package: PackageName },
  (r) => [r.package],
);

/**
 * Each media entry a document references, by the document and the entry's path: every resolved
 * `src`, `srcset` candidate, `href`, `data` and `poster`, and each PCI module and configuration
 * path. Keyed by its target, so repeated hrefs and several candidates of one file are one row
 * (Neon r2 B-5). A file read (`filesOf`) is one range scan of a document's rows, joined by key to
 * {@link Media}. An external URL is no row.
 */
export const MediaReference = g.relation(
  "MediaReference",
  { package: PackageName, path: EntryPath, target: EntryPath },
  (r) => [r.package, r.path, r.target],
);

/**
 * The most UTF-8 bytes a digital material's `mime-type` holds: RFC 6838's type and subtype names of
 * at most 127 characters each, joined by a `/`.
 *
 * @limitKind published
 * @owner RFC 6838 §4.2
 * @unit UTF-8 bytes
 * @scope `DigitalMaterial.mimeType`
 * @source https://www.rfc-editor.org/rfc/rfc6838#section-4.2
 * @quote Type and subtype names MUST NOT exceed 127 characters.
 * @verified 2026-12-10
 */
export const mimeTypeBytes = 255;

/**
 * Each digital material of a document (QTI 3.0.1 §5.43, `qti-digital-material`): its `mime-type`,
 * its `href` as written, and `target`, the package entry the href resolves to. A material with no
 * `mime-type` is refused at admission (rule `digital-material-mime-type`).
 */
export const DigitalMaterial = g.relation(
  "DigitalMaterial",
  {
    href: Chars,
    mimeType: boundedText(mimeTypeBytes, (bytes) => g.str.matchingWithin(CharsPattern, bytes)),
    package: PackageName,
    path: EntryPath,
    start: natural,
    target: EntryPath,
  },
  (r) => [r.package, r.path, r.start],
);

/**
 * The most UTF-8 bytes an approval's reviewer, its time and its review each hold. The reviewer is
 * an identity (a login or an e-mail address, RFC 5321 §4.5.3.1.3 bounds a path at 256 octets), the
 * time an `xs:dateTime` text (grizzle holds no timestamp type), and the review what was read and
 * found, a note of a few paragraphs.
 *
 * @limitKind chosen
 * @owner qti-pie, lane PCI-CONFORM (Bjorn's ruling of 2026-12-15, ApprovedModule)
 * @unit UTF-8 bytes
 * @scope `ApprovedModule.reviewer`, `ApprovedModule.reviewedAt`, `ApprovedModule.review`
 * @verified 2026-12-15
 */
export const approvalTextBytes = { review: 8192, reviewedAt: 64, reviewer: 256 } as const;

/**
 * Each PCI module file a reviewer approved, by the SHA-256 of its bytes (Bjorn, 2026-12-15: "Only
 * reviewed digest-pinned, approved hosted modules ... A signed URL alone never grants executable
 * trust"; and, of the same day, every PCI module file's digest, packaged or hosted, so naming a
 * file `modules/x.js` passes no review): who reviewed it, when, and what was reviewed. It sits in
 * no package unit: an approval is of bytes, whatever package holds them. Insert-only: an approval
 * is never changed or withdrawn by an update; its module's every package keeps it.
 */
export const ApprovedModule = g.relation(
  "ApprovedModule",
  {
    digest: g.sha256,
    review: boundedText(approvalTextBytes.review, (bytes) =>
      g.str.matchingWithin(CharsPattern, bytes),
    ),
    reviewedAt: boundedText(approvalTextBytes.reviewedAt, (bytes) =>
      g.str.matchingWithin(CharsPattern, bytes),
    ),
    reviewer: boundedText(approvalTextBytes.reviewer, (bytes) =>
      g.str.matchingWithin(CharsPattern, bytes),
    ),
  },
  (r) => [r.digest],
);

/**
 * Each file an item document's PCI loads as a module, by the document and the file: every location
 * of every module the PCI names, lists or its configurations map that names a media entry of the
 * package, by the one resolution admission and the player route by (`@qti-pie/crust/pci.ts`,
 * `pciModulesRead` of `#qti/import/pci-modules.ts`), with the SHA-256 of the file's bytes, its
 * {@link Media} row's, so the law that every module file is approved reads it here.
 */
export const PciModuleFile = g.relation(
  "PciModuleFile",
  { digest: g.sha256, package: PackageName, path: EntryPath, target: EntryPath },
  (r) => [r.package, r.path, r.target],
);

/**
 * The relations of this module, by name.
 */
export const packageRelations = {
  Package,
  Content,
  Document,
  Media,
  PackageManifest,
  MediaReference,
  DigitalMaterial,
  ApprovedModule,
  PciModuleFile,
} as const;

/**
 * The laws over a package's stored text, documents and media, by the law each states.
 */
export const packageLawsByName = {
  "Package sealed": [PackageUnit],
  "Stored document": declared("Stored document", [
    g.inclusion(
      "Document_package_in_Package_package",
      g.hidden,
      g.on(Document, (x) => [x.package]),
      g.on(Package, (x) => [x.package]),
    ),
    g.inclusion(
      "Document_digest_in_Content_digest",
      g.hidden,
      g.on(Document, (x) => [x.digest]),
      g.on(Content, (x) => [x.digest]),
    ),
  ]),
  "Stored manifest": declared("Stored manifest", [
    g.inclusion(
      "PackageManifest_package_in_Package_package",
      g.hidden,
      g.on(PackageManifest, (x) => [x.package]),
      g.on(Package, (x) => [x.package]),
    ),
    g.inclusion(
      "PackageManifest_digest_in_Content_digest",
      g.hidden,
      g.on(PackageManifest, (x) => [x.digest]),
      g.on(Content, (x) => [x.digest]),
    ),
  ]),
  "Stored media": declared("Stored media", [
    g.inclusion(
      "Media_package_in_Package_package",
      g.hidden,
      g.on(Media, (x) => [x.package]),
      g.on(Package, (x) => [x.package]),
    ),
    g.inclusion(
      "MediaReference_package_path_in_Document_package_path",
      g.hidden,
      g.on(MediaReference, (x) => [x.package, x.path]),
      g.on(Document, (x) => [x.package, x.path]),
    ),
    g.inclusion(
      "MediaReference_package_target_in_Media_package_path",
      g.hidden,
      g.on(MediaReference, (x) => [x.package, x.target]),
      g.on(Media, (x) => [x.package, x.path]),
    ),
    g.inclusion(
      "DigitalMaterial_package_path_in_Document_package_path",
      g.hidden,
      g.on(DigitalMaterial, (x) => [x.package, x.path]),
      g.on(Document, (x) => [x.package, x.path]),
    ),
    g.inclusion(
      "DigitalMaterial_package_target_in_Media_package_path",
      g.hidden,
      g.on(DigitalMaterial, (x) => [x.package, x.target]),
      g.on(Media, (x) => [x.package, x.path]),
    ),
  ]),
  "PCI module file": declared("PCI module file", [
    g.inclusion(
      "PciModuleFile_package_path_in_Document_package_path",
      g.hidden,
      g.on(PciModuleFile, (x) => [x.package, x.path]),
      g.on(Document, (x) => [x.package, x.path]),
    ),
    g.inclusion(
      "PciModuleFile_package_target_digest_in_Media_package_path_mediaDigest",
      g.hidden,
      g.on(PciModuleFile, (x) => [x.package, x.target, x.digest]),
      g.on(Media, (x) => [x.package, x.path, x.mediaDigest]),
    ),
  ]),
  "PCI module approved": declared("PCI module approved", [
    g.inclusion(
      "PciModuleFile_digest_in_ApprovedModule_digest",
      g.hidden,
      g.on(PciModuleFile, (x) => [x.digest]),
      g.on(ApprovedModule, (x) => [x.digest]),
    ),
  ]),
} as const;
