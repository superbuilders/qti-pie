/**
 * The reference facts (design.md §(a), "References", Neon r2 A-1 and B-1): each stimulus and item
 * reference of a document with its kind and where its href resolves, and each packaged one, which
 * names a document of its own package. A TimeBack document is a one-document package, so its
 * references are external, and Timeback's `ReferenceTarget` resolves them by stored key.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { declared } from "#pantry/qti/law-entries.ts";
import { EntryPath, PackageName } from "#pantry/qti/limits.ts";
import { Document } from "#pantry/qti/package.ts";
import {
  DocumentRoot,
  natural,
  RefKindRoot,
  ReferenceAttribute,
  ReferenceKind,
  ReferenceScope,
} from "#pantry/qti/rosters.ts";
import { entryOf } from "#pantry/vocab/laws.ts";

/**
 * Each stimulus reference of an item and item reference of a test, by its element's position and
 * the attribute its href is written in, `name`: its kind, and where its href resolves.
 */
export const DocumentReference = g.law(
  entryOf("Reference facts"),
  g.relation(
    "DocumentReference",
    {
      kind: g.closedId(ReferenceKind),
      name: g.closedId(ReferenceAttribute),
      package: PackageName,
      path: EntryPath,
      scope: g.closedId(ReferenceScope),
      start: natural,
    },
    ["package", "path", "start", "name"],
  ),
);

/**
 * Each reference whose href names a document of its own package: that document's path and root,
 * a root its kind admits ({@link RefKindRoot}). TimeBack holds none.
 */
export const PackagedReference = g.law(
  entryOf("Reference facts"),
  g.relation(
    "PackagedReference",
    {
      kind: g.closedId(ReferenceKind),
      name: g.closedId(ReferenceAttribute),
      package: PackageName,
      path: EntryPath,
      scope: g.closedId(ReferenceScope, { only: ["entry"] }),
      start: natural,
      target: EntryPath,
      targetRoot: g.closedId(DocumentRoot),
    },
    ["package", "path", "start", "name"],
  ),
);

/**
 * The relations of this module.
 */
export const referenceRelations = [DocumentReference, PackagedReference] as const;

/**
 * Every law of this module.
 */
export const referenceLaws = declared("Reference facts", [
  g.contained(g.on(DocumentReference, "package", "path"), g.on(Document, "package", "path")),
  g.contained(
    g.on(PackagedReference, "package", "path", "start", "name", "kind", "scope"),
    g.on(DocumentReference, "package", "path", "start", "name", "kind", "scope"),
  ),
  g.contained(
    g.on(PackagedReference, "package", "target", "targetRoot"),
    g.on(Document, "package", "path", "root"),
  ),
  g.contained(g.on(PackagedReference, "kind", "targetRoot"), g.on(RefKindRoot, "kind", "root")),
]);
