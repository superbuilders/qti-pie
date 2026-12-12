/**
 * The pin of Alpha's PCI modules, held at admission: an item's Portable Custom Interaction that
 * claims one of Alpha's modules loads that module's very bytes, and nothing else, by construction
 * of the check rather than by the convention of the converter or blueprint that wrote it.
 *
 * A module's file travels with its item, as a file of its package served by its SHA-256 (ledger's
 * "Module held"). Plate's resolution (`resolvePciModules`) says which files a PCI loads; this check
 * holds those files to the module's pin (`pci-module-pins.generated.ts`), so an item whose package
 * carries other bytes under the module's name, a second module, a fallback, a remote location, or
 * the module under another type identifier, is refused before it is ever served. The path of the
 * file is free: every carried module sits at `media/<its SHA-256>.js`, and only its bytes are held.
 *
 * A PCI claims an Alpha module by its type identifier (`urn:fdc:alpha.school:2026:<id>`) or by its
 * `module` attribute naming one; a claim by one alone is a refusal, so the frame's single-factory
 * rule (R7) never serves an Alpha module under another identifier.
 *
 * @module
 */
import { Option } from "effect";
import { pinned } from "#plate/alpha/pci-module-pins.generated.ts";
import { alphaPciModules } from "#plate/alpha/pci-modules.ts";
import type { PortableCustomInteraction } from "#plate/interactions/portable-custom.ts";
import { interactionsIn } from "#plate/model/interactions.ts";
import { resolvePciModules } from "#plate/pci/resolve.ts";
import type { PciModules } from "#plate/pci/resolve.ts";
import type { Accepted } from "#plate/validate/verdict.ts";

/**
 * The namespace of Alpha's type identifiers.
 */
const alphaNamespace = "urn:fdc:alpha.school:";

/**
 * One PCI of an item as the check reads it: the response it binds, its type identifier as written,
 * and its module facts as written.
 */
export interface AlphaPciClaim {
  readonly modules: PciModules;
  readonly response: string;
  readonly typeIdentifier: string;
}

/**
 * Why a PCI that claims an Alpha module is refused, with the response it binds:
 *
 * - `unknown`: its type identifier is in Alpha's namespace but names no module of Alpha's;
 * - `identifier`: its `module` names an Alpha module its type identifier is not, or the reverse;
 * - `modules`: it loads other than that one module, alone, from one location of its package;
 * - `digest`: the file it loads is not the module's pinned bytes, or the package holds none.
 */
export type AlphaPciPinRefusal =
  | { readonly code: "digest"; readonly module: string; readonly response: string }
  | { readonly code: "identifier"; readonly response: string; readonly written: string }
  | { readonly code: "modules"; readonly module: string; readonly response: string }
  | { readonly code: "unknown"; readonly response: string; readonly written: string };

/**
 * The SHA-256 of a pin as Subresource Integrity writes it, in lower-case hex, the form the media
 * store keys a file by.
 *
 * @param pin The pin, `sha256-<base64>`.
 * @returns The digest in hex.
 */
export const hexOfPin = (pin: string): string =>
  Array.from(atob(pin.slice("sha256-".length)), (character) =>
    character.charCodeAt(0).toString(16).padStart(2, "0"),
  ).join("");

/**
 * Refuse each PCI that claims an Alpha module and does not load exactly its pinned bytes.
 *
 * @param claims Each PCI of the item.
 * @param digestOf The SHA-256, hex, of the file a location of the item names as the document writes
 *   it (resolved against the item, as the host serves it); none where the package holds no file.
 * @returns The refusals, in the PCIs' order; none for an item that holds to every pin.
 */
export const alphaPciPinRefusals = (
  claims: readonly AlphaPciClaim[],
  digestOf: (written: string) => Option.Option<string>,
): readonly AlphaPciPinRefusal[] =>
  claims.flatMap(({ modules, response, typeIdentifier }): readonly AlphaPciPinRefusal[] => {
    const byIdentifier = alphaPciModules.find((each) => each.typeIdentifier === typeIdentifier);
    const byModule = alphaPciModules.find((each) => Option.contains(modules.module, each.id));

    if (byIdentifier === undefined && byModule === undefined) {
      return typeIdentifier.startsWith(alphaNamespace)
        ? [{ code: "unknown", response, written: typeIdentifier }]
        : [];
    }

    if (byIdentifier === undefined || byModule !== byIdentifier) {
      return [{ code: "identifier", response, written: typeIdentifier }];
    }

    const { id } = byIdentifier;
    const resolution = resolvePciModules(
      modules,
      () => Option.none(),
      () => true,
    );
    const [route, ...others] = resolution.routes;
    const [listed, ...more] = modules.modules;
    const sole =
      route?.kind === "primary" &&
      others.length === 0 &&
      listed !== undefined &&
      more.length === 0 &&
      listed.id === id &&
      Option.isNone(listed.fallbackPath) &&
      resolution.notices.length === 0;

    if (!sole) {
      return [{ code: "modules", module: id, response }];
    }

    return Option.exists(digestOf(route.primary), (digest) => digest === hexOfPin(pinned[id]))
      ? []
      : [{ code: "digest", module: id, response }];
  });

/**
 * One PCI node as a claim.
 *
 * @param pci The PCI's model node.
 * @returns Its claim.
 */
const claimOf = (pci: PortableCustomInteraction): AlphaPciClaim => ({
  modules: { ...pci.modules, module: pci.module },
  response: pci.response,
  typeIdentifier: pci.typeIdentifier,
});

/**
 * Read an accepted item's PCIs as the check reads them.
 *
 * @param accepted The item, as `acceptedItem` gives it.
 * @returns Each PCI's response, type identifier and module facts, in document order.
 */
export const alphaPciClaimsIn = (accepted: Accepted): readonly AlphaPciClaim[] =>
  interactionsIn(accepted.item.body).flatMap((node) =>
    node.kind === "portable-custom" ? [claimOf(node)] : [],
  );
