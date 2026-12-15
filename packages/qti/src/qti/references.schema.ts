/**
 * The reference facts (design.md §(a), "References", Neon r2 A-1 and B-1): each stimulus and item
 * reference of a document with its kind and where its href resolves, and each packaged one, which
 * names a document of its own package. A TimeBack document is a one-document package, so its
 * references are external, and Timeback's `ReferenceTarget` resolves them by stored key.
 *
 * @module
 */
import * as gSchema from "@bjornpagen/grizzle/schema";
import { declared } from "#qti/qti/law-entries.schema.ts"
import { EntryPath, PackageName } from "#qti/qti/limits.schema.ts"
import { Document } from "#qti/qti/package.schema.ts"
import { DocumentRoot, natural, RefKindRoot, ReferenceAttribute, ReferenceKind, ReferenceScope } from "#qti/qti/rosters.schema.ts"

/**
 * Each stimulus reference of an item and item reference of a test, by its element's position and
 * the attribute its href is written in, `name`: its kind, and where its href resolves.
 */
export const DocumentReference = gSchema.relation(
    "DocumentReference",
    {
      kind: ReferenceKind.one,
      name: ReferenceAttribute.one,
      package: PackageName,
      path: EntryPath,
      scope: ReferenceScope.one,
      start: natural,
    },
    (r) => [r.package, r.path, r.start, r.name],
  );

/**
 * Each reference whose href names a document of its own package: that document's path and root,
 * a root its kind admits ({@link RefKindRoot}). TimeBack holds none.
 */
export const PackagedReference = gSchema.relation(
    "PackagedReference",
    {
      kind: ReferenceKind.one,
      name: ReferenceAttribute.one,
      package: PackageName,
      path: EntryPath,
      scope: ReferenceScope.only(["entry"]),
      start: natural,
      target: EntryPath,
      targetRoot: DocumentRoot.one,
    },
    (r) => [r.package, r.path, r.start, r.name],
  );

/**
 * The relations of this module, by name.
 */
export const referenceRelations = { DocumentReference, PackagedReference } as const;

/**
 * Every law of this module.
 */
export const referenceLaws = declared("Reference facts", [
  gSchema.inclusion("DocumentReference_package_path_in_Document_package_path", gSchema.hidden, gSchema.on(DocumentReference, (x) => [x.package, x.path]), gSchema.on(Document, (x) => [x.package, x.path])),
  gSchema.inclusion(
    "PackagedReference_in_DocumentReference", gSchema.hidden, gSchema.on(PackagedReference, (x) => [x.package, x.path, x.start, x.name, x.kind, x.scope]),
    gSchema.on(DocumentReference, (x) => [x.package, x.path, x.start, x.name, x.kind, x.scope]),
  ),
  gSchema.inclusion(
    "PackagedReference_in_Document", gSchema.hidden, gSchema.on(PackagedReference, (x) => [x.package, x.target, x.targetRoot]),
    gSchema.on(Document, (x) => [x.package, x.path, x.root]),
  ),
  gSchema.inclusion("PackagedReference_kind_targetRoot_in_RefKindRoot_kind_root", gSchema.hidden, gSchema.on(PackagedReference, (x) => [x.kind, x.targetRoot]), gSchema.on(RefKindRoot, (x) => [x.kind, x.root])),
]);
