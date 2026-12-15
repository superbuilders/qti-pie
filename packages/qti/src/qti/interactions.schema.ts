/**
 * The interaction facts of items (design.md §(a)): each interaction with the response variable it
 * binds, its expected length and lines where it states them, each choice of an interaction, and
 * each end-attempt interaction that counts no attempt.
 *
 * @module
 */
import * as gSchema from "@bjornpagen/grizzle/schema";
import { DeclarationName } from "#qti/qti/declarations.schema.ts"
import { declared } from "#qti/qti/law-entries.schema.ts"
import { EntryPath, PackageName, QtiIdentifier } from "#qti/qti/limits.schema.ts"
import { DeclarationKind, InteractionKind, natural } from "#qti/qti/rosters.schema.ts"

/**
 * Each interaction of an item, by its element's position: its kind and its `response-identifier`,
 * the response variable it binds (QTI 3.0.1 §5), which a response declaration of the item
 * declares. No two interactions of an item bind one response. Delivery's upload and file checks,
 * the registry's extended text and Timeback's choice renames read it.
 */
export const Interaction = gSchema.relation(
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
 */
export const InteractionExpectedLength = gSchema.relation(
    "InteractionExpectedLength",
    { package: PackageName, path: EntryPath, start: natural, value: natural },
    (r) => [r.package, r.path, r.start],
  );

/**
 * Each interaction's `expected-lines` where it writes one (QTI 3.0.1 §5.65).
 */
export const InteractionExpectedLines = gSchema.relation(
    "InteractionExpectedLines",
    { package: PackageName, path: EntryPath, start: natural, value: natural },
    (r) => [r.package, r.path, r.start],
  );

/**
 * Each choice of an interaction, keyed by its response and the choice's `identifier`, its element's
 * position a field beside the interaction's: the identifier is unique within its response (QTI
 * 3.0.1 §5.21: "The identifier of the choice. This identifier must not be used by any other choice
 * or item variable"). Timeback's choice renames are contained here.
 */
export const Choice = gSchema.relation(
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
 */
export const UncountingEndAttempt = gSchema.relation(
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
  gSchema.inclusion(
    "Interaction_in_DeclarationName", gSchema.hidden, gSchema.on(Interaction, (x) => [x.package, x.path, x.responseIdentifier, x.declarationKind]),
    gSchema.on(DeclarationName, (x) => [x.package, x.path, x.identifier, x.declarationKind]),
  ),
  gSchema.key("Interaction_key", gSchema.hidden, gSchema.on(Interaction, (x) => [x.package, x.path, x.responseIdentifier])),
  gSchema.inclusion(
    "InteractionExpectedLength_package_path_start_in_Interaction", gSchema.hidden, gSchema.on(InteractionExpectedLength, (x) => [x.package, x.path, x.start]),
    gSchema.on(Interaction, (x) => [x.package, x.path, x.start]),
  ),
  gSchema.inclusion(
    "InteractionExpectedLines_package_path_start_in_Interaction", gSchema.hidden, gSchema.on(InteractionExpectedLines, (x) => [x.package, x.path, x.start]),
    gSchema.on(Interaction, (x) => [x.package, x.path, x.start]),
  ),
  gSchema.inclusion(
    "Choice_in_Interaction", gSchema.hidden, gSchema.on(Choice, (x) => [x.package, x.path, x.interaction, x.responseIdentifier]),
    gSchema.on(Interaction, (x) => [x.package, x.path, x.start, x.responseIdentifier]),
  ),
  gSchema.inclusion(
    "UncountingEndAttempt_in_Interaction", gSchema.hidden, gSchema.on(UncountingEndAttempt, (x) => [x.package, x.path, x.start, x.kind]),
    gSchema.on(Interaction, (x) => [x.package, x.path, x.start, x.kind]),
  ),
]);
