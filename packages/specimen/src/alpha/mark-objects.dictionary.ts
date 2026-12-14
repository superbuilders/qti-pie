/**
 * The closed vocabulary the mark-objects suite (`mark-objects.test.ts`) starts its PCI under, the
 * domain itself, never cases a person chose: the statuses a delivery engine passes a PCI.
 *
 * @module
 */
import { dictionary } from "@bjornpagen/testing/dictionary";
import { pciStatuses } from "#specimen/alpha/pci-host.ts";

/**
 * The values of `status` a delivery engine may pass a PCI in its configuration, from their one
 * roster (`pciStatuses` in `#specimen/alpha/pci-host.ts`).
 */
export const statuses = dictionary(pciStatuses);
