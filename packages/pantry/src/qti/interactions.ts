/**
 * The interaction facts of items (design.md §(a)): each interaction with the response variable it
 * binds, its expected length and lines where it states them, each choice of an interaction, and
 * each end-attempt interaction that counts no attempt.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { DeclarationName } from "#pantry/qti/declarations.ts";
import { declared } from "#pantry/qti/law-entries.ts";
import { EntryPath, PackageName, QtiIdentifier } from "#pantry/qti/limits.ts";
import { DeclarationKind, InteractionKind, natural } from "#pantry/qti/rosters.ts";
import { entryOf } from "#pantry/vocab/laws.ts";

/**
 * Each interaction of an item, by its element's position: its kind and its `response-identifier`,
 * the response variable it binds (QTI 3.0.1 §5), which a response declaration of the item
 * declares. No two interactions of an item bind one response. Delivery's upload and file checks,
 * the registry's extended text and Timeback's choice renames read it.
 */
export const Interaction = g.law(
  entryOf("Interaction facts"),
  g.relation(
    "Interaction",
    {
      declarationKind: g.closedId(DeclarationKind, { only: ["response"] }),
      kind: g.closedId(InteractionKind),
      package: PackageName,
      path: EntryPath,
      responseIdentifier: QtiIdentifier,
      start: natural,
    },
    ["package", "path", "start"],
  ),
);

/**
 * Each interaction's `expected-length` where it writes one (QTI 3.0.1 §5.65, §5.150): metis
 * delivery's essay length reads it.
 */
export const InteractionExpectedLength = g.law(
  entryOf("Interaction facts"),
  g.relation(
    "InteractionExpectedLength",
    { package: PackageName, path: EntryPath, start: natural, value: natural },
    ["package", "path", "start"],
  ),
);

/**
 * Each interaction's `expected-lines` where it writes one (QTI 3.0.1 §5.65).
 */
export const InteractionExpectedLines = g.law(
  entryOf("Interaction facts"),
  g.relation(
    "InteractionExpectedLines",
    { package: PackageName, path: EntryPath, start: natural, value: natural },
    ["package", "path", "start"],
  ),
);

/**
 * Each choice of an interaction, by its element's position: the interaction's position, its
 * response and the choice's `identifier`, unique within its response (QTI 3.0.1 §5.21:
 * "The identifier of the choice. This identifier must not be used by any other choice or item
 * variable"). Timeback's choice renames are contained here.
 */
export const Choice = g.law(
  entryOf("Interaction facts"),
  g.relation(
    "Choice",
    {
      identifier: QtiIdentifier,
      interaction: natural,
      package: PackageName,
      path: EntryPath,
      responseIdentifier: QtiIdentifier,
      start: natural,
    },
    ["package", "path", "start"],
  ),
);

/**
 * Each end-attempt interaction whose `count-attempt` is false (QTI 3.0.1 §5.47): a row only there.
 * The ledger's uncounting responses read it.
 */
export const UncountingEndAttempt = g.law(
  entryOf("Interaction facts"),
  g.relation(
    "UncountingEndAttempt",
    {
      kind: g.closedId(InteractionKind, { only: ["qti-end-attempt-interaction"] }),
      package: PackageName,
      path: EntryPath,
      start: natural,
    },
    ["package", "path", "start"],
  ),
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
  g.contained(
    g.on(Interaction, "package", "path", "responseIdentifier", "declarationKind"),
    g.on(DeclarationName, "package", "path", "identifier", "declarationKind"),
  ),
  g.key(g.on(Interaction, "package", "path", "responseIdentifier")),
  g.contained(
    g.on(InteractionExpectedLength, "package", "path", "start"),
    g.on(Interaction, "package", "path", "start"),
  ),
  g.contained(
    g.on(InteractionExpectedLines, "package", "path", "start"),
    g.on(Interaction, "package", "path", "start"),
  ),
  g.contained(
    g.on(Choice, "package", "path", "interaction", "responseIdentifier"),
    g.on(Interaction, "package", "path", "start", "responseIdentifier"),
  ),
  g.key(g.on(Choice, "package", "path", "responseIdentifier", "identifier")),
  g.contained(
    g.on(UncountingEndAttempt, "package", "path", "start", "kind"),
    g.on(Interaction, "package", "path", "start", "kind"),
  ),
]);
