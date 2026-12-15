/**
 * The interaction facts of items (design.md §(a)): each interaction with the response variable it
 * binds, its expected length and lines where it states them, each choice of an interaction, and
 * each end-attempt interaction that counts no attempt.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema"
import { DeclarationName } from "#qti/qti/declarations.schema.ts"
import { declared } from "#qti/qti/law-entries.schema.ts"
import { EntryPath, PackageName, QtiIdentifier } from "#qti/qti/limits.schema.ts"
import { PackageUnit } from "#qti/qti/package.schema.ts"
import { DeclarationKind, InteractionKind, natural } from "#qti/qti/rosters.schema.ts"

/**
 * Each interaction of an item, by its element's position: its kind and its `response-identifier`,
 * the response variable it binds (QTI 3.0.1 §5), which a response declaration of the item
 * declares. No two interactions of an item bind one response. Delivery's upload and file checks,
 * the registry's extended text and Timeback's choice renames read it.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const Interaction = g.relationUnder(
    PackageUnit,
    "Interaction",
    {
      declarationKind: DeclarationKind.only(["response"]),
      kind: InteractionKind.one,
      package: PackageName,
      path: EntryPath,
      responseIdentifier: QtiIdentifier,
      start: natural,
    },
    (r) => [r.package, r.path, r.start],
  );

/**
 * Each interaction's `expected-length` where it writes one (QTI 3.0.1 §5.65, §5.150): metis
 * delivery's essay length reads it.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const InteractionExpectedLength = g.relationUnder(
    PackageUnit,
    "InteractionExpectedLength",
    { package: PackageName, path: EntryPath, start: natural, value: natural },
    (r) => [r.package, r.path, r.start],
  );

/**
 * Each interaction's `expected-lines` where it writes one (QTI 3.0.1 §5.65).
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const InteractionExpectedLines = g.relationUnder(
    PackageUnit,
    "InteractionExpectedLines",
    { package: PackageName, path: EntryPath, start: natural, value: natural },
    (r) => [r.package, r.path, r.start],
  );

/**
 * Each choice of an interaction, keyed by its response and the choice's `identifier`, its element's
 * position a field beside the interaction's: the identifier is unique within its response (QTI
 * 3.0.1 §5.21: "The identifier of the choice. This identifier must not be used by any other choice
 * or item variable"). Timeback's choice renames are contained here.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const Choice = g.relationUnder(
    PackageUnit,
    "Choice",
    {
      identifier: QtiIdentifier,
      interaction: natural,
      package: PackageName,
      path: EntryPath,
      responseIdentifier: QtiIdentifier,
      start: natural,
    },
    (r) => [r.package, r.path, r.responseIdentifier, r.identifier],
  );

/**
 * Each end-attempt interaction whose `count-attempt` is false (QTI 3.0.1 §5.47): a row only there.
 * The ledger's uncounting responses read it.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const UncountingEndAttempt = g.relationUnder(
    PackageUnit,
    "UncountingEndAttempt",
    {
      kind: InteractionKind.only(["qti-end-attempt-interaction"]),
      package: PackageName,
      path: EntryPath,
      start: natural,
    },
    (r) => [r.package, r.path, r.start],
  );

/**
 * The relations of this module, by name.
 */
export const interactionRelations = {
  Choice,
  Interaction,
  InteractionExpectedLength,
  InteractionExpectedLines,
  UncountingEndAttempt,
} as const;

/**
 * Every law of this module.
 */
export const interactionLaws = declared("Interaction facts", [
  g.inclusion(
    "Interaction_in_DeclarationName", g.hidden, g.on(Interaction, (x) => [x.package, x.path, x.responseIdentifier, x.declarationKind]),
    g.on(DeclarationName, (x) => [x.package, x.path, x.identifier, x.declarationKind]),
  ),
  g.key("Interaction_key", g.hidden, g.on(Interaction, (x) => [x.package, x.path, x.responseIdentifier])),
  g.inclusion(
    "InteractionExpectedLength_package_path_start_in_Interaction", g.hidden, g.on(InteractionExpectedLength, (x) => [x.package, x.path, x.start]),
    g.on(Interaction, (x) => [x.package, x.path, x.start]),
  ),
  g.inclusion(
    "InteractionExpectedLines_package_path_start_in_Interaction", g.hidden, g.on(InteractionExpectedLines, (x) => [x.package, x.path, x.start]),
    g.on(Interaction, (x) => [x.package, x.path, x.start]),
  ),
  g.inclusion(
    "Choice_in_Interaction", g.hidden, g.on(Choice, (x) => [x.package, x.path, x.interaction, x.responseIdentifier]),
    g.on(Interaction, (x) => [x.package, x.path, x.start, x.responseIdentifier]),
  ),
  g.inclusion(
    "UncountingEndAttempt_in_Interaction", g.hidden, g.on(UncountingEndAttempt, (x) => [x.package, x.path, x.start, x.kind]),
    g.on(Interaction, (x) => [x.package, x.path, x.start, x.kind]),
  ),
]);
