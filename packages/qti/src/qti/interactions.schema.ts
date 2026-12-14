import * as g from "@bjornpagen/grizzle/schema"
import { DeclarationName } from "#qti/qti/declarations.schema.ts"
import { declared } from "#qti/qti/law-entries.schema.ts"
import { EntryPath, PackageName, QtiIdentifier } from "#qti/qti/limits.schema.ts"
import type { DeclarationKind } from "#qti/qti/rosters.ts"
import { InteractionKind, natural } from "#qti/qti/rosters.schema.ts"

/**
 * Each interaction of an item, by its element's position: its kind and its `response-identifier`,
 * the response variable it binds (QTI 3.0.1 §5), which a response declaration of the item
 * declares. No two interactions of an item bind one response. Delivery's upload and file checks,
 * the registry's extended text and Timeback's choice renames read it.
 */
export const Interaction = g.relation(
    "Interaction",
    {
      declarationKind: __v1_g_closedId__awaits_port(/* v1: g.closedId(DeclarationKind, { only: ["response"] }) */),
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
export const InteractionExpectedLength = g.relation(
    "InteractionExpectedLength",
    { package: PackageName, path: EntryPath, start: natural, value: natural },
    (r) => [r.package, r.path, r.start],
  );

/**
 * Each interaction's `expected-lines` where it writes one (QTI 3.0.1 §5.65).
 */
export const InteractionExpectedLines = g.relation(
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
export const Choice = g.relation(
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
export const UncountingEndAttempt = g.relation(
    "UncountingEndAttempt",
    {
      kind: __v1_g_closedId__awaits_port(/* v1: g.closedId(InteractionKind, { only: ["qti-end-attempt-interaction"] }) */),
      package: PackageName,
      path: EntryPath,
      start: natural,
    },
    (r) => [r.package, r.path, r.start],
  );

/**
 * The relations of this module.
 */
export const interactionRelations = [
  Interaction,
  InteractionExpectedLength,
  InteractionExpectedLines,
  Choice,
  UncountingEndAttempt,
] as const;

/**
 * Every law of this module.
 */
export const interactionLaws = declared("Interaction facts", [
  g.inclusion(
    "Interaction_package_path_responseIdentifier_declarationKind_in_DeclarationName_package_path_identifier_declarationKind", g.hidden, g.on(Interaction, (x) => [x.package, x.path, x.responseIdentifier, x.declarationKind]),
    g.on(DeclarationName, (x) => [x.package, x.path, x.identifier, x.declarationKind]),
  ),
  g.key("Interaction_package_path_responseIdentifier_key", g.hidden, g.on(Interaction, (x) => [x.package, x.path, x.responseIdentifier])),
  g.inclusion(
    "InteractionExpectedLength_package_path_start_in_Interaction_package_path_start", g.hidden, g.on(InteractionExpectedLength, (x) => [x.package, x.path, x.start]),
    g.on(Interaction, (x) => [x.package, x.path, x.start]),
  ),
  g.inclusion(
    "InteractionExpectedLines_package_path_start_in_Interaction_package_path_start", g.hidden, g.on(InteractionExpectedLines, (x) => [x.package, x.path, x.start]),
    g.on(Interaction, (x) => [x.package, x.path, x.start]),
  ),
  g.inclusion(
    "Choice_package_path_interaction_responseIdentifier_in_Interaction_package_path_start_responseIdentifier", g.hidden, g.on(Choice, (x) => [x.package, x.path, x.interaction, x.responseIdentifier]),
    g.on(Interaction, (x) => [x.package, x.path, x.start, x.responseIdentifier]),
  ),
  g.inclusion(
    "UncountingEndAttempt_package_path_start_kind_in_Interaction_package_path_start_kind", g.hidden, g.on(UncountingEndAttempt, (x) => [x.package, x.path, x.start, x.kind]),
    g.on(Interaction, (x) => [x.package, x.path, x.start, x.kind]),
  ),
]);
