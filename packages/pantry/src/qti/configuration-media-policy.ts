/**
 * The player's media policy for a Portable Custom Interaction's configuration files, as data
 * alone: the record {@link configurationMediaTypes}. A file of one of its extensions is served at
 * that type only where a PCI's module resolution names it, so the record stands apart from
 * `extensionMediaTypes` (`#pantry/qti/media-policy.ts`), whose extensions fix a file's type
 * wherever it is referred to. This module imports nothing and declares no schema;
 * `tools/module-graph.test.ts` holds it a leaf.
 *
 * @module
 */

/**
 * Each extension a player serves only as a Portable Custom Interaction's configuration, the file a
 * `qti-interaction-modules`' `primary-configuration` or `secondary-configuration` names (QTI 3.0.1
 * §5.77.1 and §5.77.2, the implementation guide's module resolution file), with its type: a JSON
 * file is part of a PCI's package there, and nowhere else is a JSON file served (QTI-service,
 * 2026-12-11), so its type is the reference's, not its extension's alone.
 */
export const configurationMediaTypes = {
  json: "application/json",
} as const;
