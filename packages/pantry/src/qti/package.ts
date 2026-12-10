/**
 * A package as design T stores it (design.md §(a), "Pantry `Qti`"): its name, the canonical text of
 * each document stored once under its digest, each document a name pointing at a text, its media
 * entries, the media its documents reference, and the manifest of a multi-document package. The
 * markup is judged by the host's admission before any row is written; the database holds the keys
 * and the references among these facts.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { declared } from "#pantry/qti/law-entries.ts";
import { EntryPath, PackageName, QtiIdentifier } from "#pantry/qti/limits.ts";
import { Chars, DocumentRoot, ExtractorVersion, MediaType, natural } from "#pantry/qti/rosters.ts";
import { entryOf } from "#pantry/vocab/laws.ts";

/**
 * A package the store holds, by its name: the key every row of the package leads with.
 */
export const Package = g.law(
  entryOf("Package key"),
  g.relation("Package", { package: PackageName }, ["package"]),
);

/**
 * The package as a unit (grizzle's docs/schema.md, "Units"): every stored relation of a package's
 * facts leads its key with `package`, a {@link PackageName}, so each sits under it, here and in
 * every level above that keys its rows by a package first. It is sealed at founding: a package's
 * rows are inserted by the one transaction that founds it and never written after, so the ledger's
 * derived relations over a package's facts read them by reference and stay stored (docs/schema.md
 * "Derived tables", the sealed unit).
 */
export const PackageUnit = g.law(
  entryOf("Package sealed"),
  g.unit.sealed("Package", { package: PackageName }),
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
export const ContentText = g.str.bytes(contentTextBytes);

/**
 * Each canonical text the store holds, once, keyed by `digest`, the SHA-256 of its UTF-8, which
 * PostgreSQL generates from the text itself, so no writer can file a text under another digest,
 * and inserting a stored text again is an exact repeat, which changes nothing. `units` is its
 * UTF-16 length (grizzle's `Text.utf16Length`, JavaScript's `length`), which a reader's slot
 * offsets are counted in. It sits in no unit: a text is shared by every package whose documents
 * hold it.
 *
 * A call writes all of its texts in one statement, sorted by digest (design.md, grizzle's
 * DESIGN-T-REVIEW): two statements could deadlock against a concurrent call that splits them the
 * other way, and in one statement an exact repeat resolves to `unchanged` under READ COMMITTED.
 */
export const Content = g.law(
  entryOf("Stored content"),
  g.relation.generated("Content", { text: ContentText }, ["digest"], (c) => ({
    digest: g.generated(g.sha256, g.Crypto.sha256(c.text)),
    units: g.generated(natural, g.Type.cast(g.Text.utf16Length(c.text), g.natural)),
  })),
);

/**
 * Each document of a package, by its path: the digest of its canonical text ({@link Content}), its
 * root element's kind, that root's `identifier`, and the extractor that wrote its facts. Every fact
 * of the document is keyed by `(package, path, …)`, so the ledger, the delivery level and metis
 * keep their keys. No index is on `digest`: the same text beside other media or other reference
 * targets is another package (Neon r2 A-3), so no reader finds a package by its text alone.
 */
export const Document = g.law(
  entryOf("Stored document"),
  g.relation(
    "Document",
    {
      digest: g.sha256,
      extractor: g.closedId(ExtractorVersion),
      identifier: QtiIdentifier,
      package: PackageName,
      path: EntryPath,
      root: g.closedId(DocumentRoot),
    },
    ["package", "path"],
  ),
);

/**
 * A TimeBack package's bundle: the SHA-256 of what everything it resolves to is, its documents'
 * digests, its extractor, each href's media digest and each external reference's target, in the
 * publisher's sorted form. Its key is a declared key too, so a revert or a copy finds the package
 * by its bundle and reuses it only where all of it is the same (Neon r2 A-3).
 */
export const PackageBundle = g.law(
  entryOf("Stored manifest"),
  g.relation("PackageBundle", { bundle: g.sha256, package: PackageName }, ["package"]),
);

/**
 * Each media entry of a package, by its path: the SHA-256 of its bytes, which a content-addressed
 * bucket holds them under, and the type it is served as, which admission's media policy decided.
 */
export const Media = g.law(
  entryOf("Stored media"),
  g.relation(
    "Media",
    {
      mediaDigest: g.sha256,
      mediaType: g.closedId(MediaType),
      package: PackageName,
      path: EntryPath,
    },
    ["package", "path"],
  ),
);

/**
 * A multi-document package's manifest, the digest of its stored text. A one-document package
 * stores none: its manifest is derived on export.
 */
export const PackageManifest = g.law(
  entryOf("Stored manifest"),
  g.relation("PackageManifest", { digest: g.sha256, package: PackageName }, ["package"]),
);

/**
 * Each media entry a document references, by the document and the entry's path: every resolved
 * `src`, `srcset` candidate, `href`, `data` and `poster`, and each PCI module and configuration
 * path. Keyed by its target, so repeated hrefs and several candidates of one file are one row
 * (Neon r2 B-5). A file read (`filesOf`) is one range scan of a document's rows, joined by key to
 * {@link Media}. An external URL is no row.
 */
export const MediaReference = g.law(
  entryOf("Stored media"),
  g.relation("MediaReference", { package: PackageName, path: EntryPath, target: EntryPath }, [
    "package",
    "path",
    "target",
  ]),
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
export const DigitalMaterial = g.law(
  entryOf("Stored media"),
  g.relation(
    "DigitalMaterial",
    {
      href: Chars,
      mimeType: g.str.and(g.str.bytes(mimeTypeBytes), Chars),
      package: PackageName,
      path: EntryPath,
      start: natural,
      target: EntryPath,
    },
    ["package", "path", "start"],
  ),
);

/**
 * The relations of this module.
 */
export const packageRelations = [
  Package,
  Content,
  Document,
  PackageBundle,
  Media,
  PackageManifest,
  MediaReference,
  DigitalMaterial,
] as const;

/**
 * The laws over a package's stored text, documents and media, by the law each states.
 */
export const packageLawsByName = {
  "Package sealed": [PackageUnit],
  "Stored document": declared("Stored document", [
    g.contained(g.on(Document, "package"), g.on(Package, "package")),
    g.contained(g.on(Document, "digest"), g.on(Content, "digest")),
  ]),
  "Stored manifest": declared("Stored manifest", [
    g.contained(g.on(PackageManifest, "package"), g.on(Package, "package")),
    g.contained(g.on(PackageManifest, "digest"), g.on(Content, "digest")),
    g.contained(g.on(PackageBundle, "package"), g.on(Package, "package")),
    g.key(g.on(PackageBundle, "bundle")),
  ]),
  "Stored media": declared("Stored media", [
    g.contained(g.on(Media, "package"), g.on(Package, "package")),
    g.contained(g.on(MediaReference, "package", "path"), g.on(Document, "package", "path")),
    g.contained(g.on(MediaReference, "package", "target"), g.on(Media, "package", "path")),
    g.contained(g.on(DigitalMaterial, "package", "path"), g.on(Document, "package", "path")),
    g.contained(g.on(DigitalMaterial, "package", "target"), g.on(Media, "package", "path")),
  ]),
};

/**
 * Every law of this module, in one list.
 */
export const packageLaws = Object.values(packageLawsByName).flat();
