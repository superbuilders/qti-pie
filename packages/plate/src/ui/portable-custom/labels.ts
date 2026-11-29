/**
 * The words a Portable Custom Interaction says around the PCI it hosts: its frame's name where
 * nothing else names it, and its status while the PCI loads or when it cannot run. The server
 * fills them from plate's message catalog (`labelsOf` in `#plate/ui/item/interactions/labels.ts`)
 * and passes them to the island as plain strings, so no wording ships in the client's code. What
 * the PCI says inside its frame is its own.
 *
 * @module
 */
import type { LabelKeys, Labels } from "#plate/ui/item/interactions/labels.ts";
import type { PciFailureCause } from "#plate/ui/portable-custom/failures.tsx";

/**
 * The catalog's message for each text a Portable Custom Interaction's island writes for the child.
 */
export const portableCustomKeys = {
  /**
   * The status while the frame cannot run the PCI: a route failed, no factory served it, or a
   * script threw before it was ready.
   */
  failed: "portableCustomFailed",
  /**
   * The frame's `title` where the prompt, the author's `aria-labelledby` and `aria-label` give no
   * text.
   */
  frame: "portableCustomFrame",
  /**
   * The status while the PCI loads, until it says it is ready.
   */
  loading: "portableCustomLoading",
  /**
   * The status while the frame refuses the page's `load` as stale: the page was opened before the
   * host served a new frame page, and only a reload runs the PCI.
   */
  stale: "portableCustomStale",
} as const satisfies LabelKeys<"failed" | "frame" | "loading" | "stale">;

/**
 * Where a Portable Custom Interaction's island stands: loading until the PCI says it is ready,
 * ready, failed once its frame cannot run it, or stale once its frame refused the page's `load`
 * as built with another frame page, which only a reload mends.
 */
export type PortableCustomPhase = "failed" | "loading" | "ready" | "stale";

/**
 * Give the phase a failure leaves the island in: stale for the frame's `stale`, so the child is
 * asked to reload the page; failed for every other cause.
 *
 * @param failure The failure, by its closed cause.
 * @returns The phase.
 */
export const failedPhase = (failure: PciFailureCause): "failed" | "stale" =>
  failure.cause === "stale" ? "stale" : "failed";

/**
 * Give the status the island says in a phase: its label, and nothing once the PCI is ready.
 *
 * @param phase The phase.
 * @param labels The island's labels.
 * @returns The status's text.
 */
export const statusText = (
  phase: PortableCustomPhase,
  labels: Labels<typeof portableCustomKeys>,
): string => (phase === "ready" ? "" : labels[phase]);
