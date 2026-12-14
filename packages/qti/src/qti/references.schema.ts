import * as g from "@bjornpagen/grizzle/schema"
import { declared } from "#qti/qti/law-entries.schema.ts"
import { EntryPath, PackageName } from "#qti/qti/limits.schema.ts"
import { Document } from "#qti/qti/package.schema.ts"
import { DocumentRoot, natural, RefKindRoot, ReferenceAttribute, ReferenceKind, ReferenceScope } from "#qti/qti/rosters.schema.ts"

/**
 * Each stimulus reference of an item and item reference of a test, by its element's position and
 * the attribute its href is written in, `name`: its kind, and where its href resolves.
 */
export const DocumentReference = g.relation(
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
export const PackagedReference = g.relation(
    "PackagedReference",
    {
      kind: ReferenceKind.one,
      name: ReferenceAttribute.one,
      package: PackageName,
      path: EntryPath,
      scope: __v1_g_closedId__awaits_port(/* v1: g.closedId(ReferenceScope, { only: ["entry"] }) */),
      start: natural,
      target: EntryPath,
      targetRoot: DocumentRoot.one,
    },
    (r) => [r.package, r.path, r.start, r.name],
  );

/**
 * The relations of this module.
 */
export const referenceRelations = [DocumentReference, PackagedReference] as const;

/**
 * Every law of this module.
 */
export const referenceLaws = declared("Reference facts", [
  g.inclusion("DocumentReference_package_path_in_Document_package_path", g.hidden, g.on(DocumentReference, (x) => [x.package, x.path]), g.on(Document, (x) => [x.package, x.path])),
  g.inclusion(
    "PackagedReference_package_path_start_name_kind_scope_in_DocumentReference_package_path_start_name_kind_scope", g.hidden, g.on(PackagedReference, (x) => [x.package, x.path, x.start, x.name, x.kind, x.scope]),
    g.on(DocumentReference, (x) => [x.package, x.path, x.start, x.name, x.kind, x.scope]),
  ),
  g.inclusion(
    "PackagedReference_package_target_targetRoot_in_Document_package_path_root", g.hidden, g.on(PackagedReference, (x) => [x.package, x.target, x.targetRoot]),
    g.on(Document, (x) => [x.package, x.path, x.root]),
  ),
  g.inclusion("PackagedReference_kind_targetRoot_in_RefKindRoot_kind_root", g.hidden, g.on(PackagedReference, (x) => [x.kind, x.targetRoot]), g.on(RefKindRoot, (x) => [x.kind, x.root])),
]);
