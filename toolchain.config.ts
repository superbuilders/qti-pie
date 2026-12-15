import { toolchain } from "@bjornpagen/devtools/config";

/**
 * Qti-pie's toolchain, as far as qti-pie reads it: the packages that use no Effect, the packs it
 * runs beside the core, and the rules it rejects. oxlint.config.ts holds each effect-free package
 * to the effect-free rules (no Effect, Node module or platform SDK at run time; no clock, timers,
 * randomness, Promise, process or fetch), as grizzle holds its engine. It runs the web pack
 * (edullm-bd, 2026-11-28): plate's UI is React that its hosts' Next builds compile with the React
 * Compiler at panicThreshold all_errors, so the pack's React, jsx-a11y and Next rules hold it,
 * where a component the compiler cannot compile would otherwise surface only as a failed host
 * build. qti-pie has no Tailwind app.
 */
export default toolchain({
  /**
   * Qti's one assertion module: the stored composition's decoder states the data it decodes at the
   * composition's type unchecked. The text is the generator's own output of
   * `composeFacts(vocabularies)`, which `production.test.ts` holds byte for byte, and checking
   * every row's type again at load would spend the load the stored text saves (lane PANTRY-LOAD,
   * 2026-12-09).
   */
  assertionModules: ["packages/qti/src/grammar/stored.ts"],
  bannedPackages: [],
  effectFree: ["packages/processing"],
  exceptions: [],
  packs: { web: { apps: {}, root: import.meta.dirname } },
  /**
   * The source roots holding grizzle schema modules: beneath each, a `*.schema.ts` imports a
   * sibling schema module as `./<name>.schema.ts`, grizzle's one admitted relative import
   * (GZ0010).
   */
  schemaModules: [
    "packages/ledger/src",
    "packages/processing/src",
    "packages/qti-history/src",
    "packages/qti/src",
  ],
  rejected: {
    diagnostics: {},
    rules: {
      "jsx-a11y/prefer-tag-over-role":
        "plate's role=group, status and textbox sit on inline, composite-widget and formatted-review containers, where the suggested elements (fieldset, output, input) are block-level or plain-text and change markup validity, hydration, layout or content (edullm-bd, 2026-11-28). Bringing it back needs the owner.",
    },
  },
});
