/**
 * The role of each of Alpha's Portable Custom Interaction modules, by its id: an `interaction`,
 * whose response the item scores, or a `tool`, which computes for the learner and answers nothing
 * the item scores (the formula calculator). Plate's registry of the modules
 * (`@qti-pie/plate/alpha/pci-modules`) states each entry's role, typed against this table, so a
 * module and its role are declared together and cannot disagree; the scoring law reads the role
 * here (`scoringOf`, `#processing/compile/document.ts`): a tool's PCI is no scored part, as a media
 * or an end-attempt interaction is none, so an item of a tool alone compiles unscored, and a new
 * tool joins by its row, never by an edit of the law.
 *
 * A pure constant: it imports nothing, so processing stays effect-free and plate's registry, a
 * leaf, reads it as a type alone.
 *
 * @module
 */

/**
 * What an Alpha PCI module is to the item that holds it.
 */
export type AlphaPciRole = "interaction" | "tool";

/**
 * Each Alpha PCI module's role, by its id.
 */
export const alphaPciRoles = {
  "build-with-blocks": "interaction",
  calculator: "tool",
  "count-placements": "interaction",
  "enter-numbers": "interaction",
  "mark-objects": "interaction",
  "shade-parts": "interaction",
  "tap-point": "interaction",
} as const satisfies Readonly<Record<string, AlphaPciRole>>;

/**
 * The id of an Alpha PCI module.
 */
export type AlphaPciRoleId = keyof typeof alphaPciRoles;

/**
 * The type identifier an Alpha PCI module registers, and its items write: a Federated Content URN
 * under Alpha School's namespace.
 *
 * @param id The module's id.
 * @returns Its type identifier.
 */
export const alphaPciTypeIdentifierOf = <Id extends string>(
  id: Id,
): `urn:fdc:alpha.school:2026:${Id}` => `urn:fdc:alpha.school:2026:${id}`;

/**
 * Whether a PCI's written type identifier is a tool's: one of Alpha's modules whose role is `tool`.
 * An identifier of no Alpha module is no tool, so its PCI is a scored part.
 *
 * @param written The PCI's `custom-interaction-type-identifier`, as written.
 * @returns Whether it is a tool's.
 */
export const isToolTypeIdentifier = (written: string): boolean =>
  Object.entries(alphaPciRoles).some(
    ([id, role]) => role === "tool" && alphaPciTypeIdentifierOf(id) === written,
  );
