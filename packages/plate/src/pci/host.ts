/**
 * The facts a host knows and plate does not, carried to an interaction module's `redact` through
 * the kit (`RedactKit.host` in `#plate/interactions/contract.ts`), and read by the server shell for
 * read-aloud: the one seam plate reads what only its host can tell it, such as the URL of a script
 * or a recording the host serves. Its one runtime value is {@link servedUrl}, the brand of a URL a
 * host serves.
 *
 * The facts travel as a page input, through the view's `host` and the payload build, and never as
 * item data: nothing of them reaches the redacted item or the `Payload` itself. A
 * module that reads a member bakes what its interaction needs into its own payload node; a module
 * whose member is absent redacts as with none.
 *
 * @module
 */
import { Brand } from "effect";
import type { ScriptRoute } from "#plate/pci/route.ts";
import type { FrameDigest } from "#plate/ui/portable-custom/protocol.ts";

/**
 * A URL the host serves a PCI's module script at, as its serving step gives it: never a path in
 * the package, which plate's resolution gives (`ModuleRoute` in `#plate/pci/resolve.ts`), so a
 * resolved route cannot stand where a served one is asked for. Only {@link servedUrl} makes one.
 */
export type ServedUrl = string & Brand.Brand<"ServedUrl">;

/**
 * Make a {@link ServedUrl}: the host's serving step, once it has mapped a package path to the URL
 * it serves the file at.
 */
export const servedUrl = Brand.nominal<ServedUrl>();

/**
 * Where a host serves one of a PCI's modules (issue pci-01's {@link ScriptRoute}): its `id`, the
 * module's AMD id, and each location the URL the host serves it at. A host that drops a fallback
 * it does not serve drops its wait with it (`placedRoute` in `#plate/pci/route.ts`), so a primary
 * left alone waits for its own script and never for a clock (R3).
 */
export type PciModuleRoute = ScriptRoute<ServedUrl>;

/**
 * What the frame host (issue pci-04) tells the PCI module: `loader`, the URL at which it serves
 * the frame page (`framePage` of `@qti-pie/plate/ui/pci-frame`), the one document every PCI's
 * sandboxed frame loads, whose boot is the AMD loader; `digest`, that page's digest as `framePage`
 * gave it in the same build that serves the page, which the island loads the page under and the
 * page's boot holds its `load` to; and, by response identifier, the module
 * routes it resolved for each PCI of the item and will serve, each module file with
 * `Access-Control-Allow-Origin: *`, as the frame's opaque origin fetches it in CORS mode. A
 * response the map omits has no resolved module, and the PCI bound to it renders as with no facts.
 */
export interface PciHostFacts {
  readonly digest: FrameDigest;
  readonly loader: string;
  readonly modules: ReadonlyMap<string, readonly PciModuleRoute[]>;
}

/**
 * The closed record of what a host knows and plate does not: one optional member per consumer,
 * each the one module that reads it, and no other member. A host cannot add one: a consumer
 * without a member here has no host facts, and a module reads only its own member, never
 * another's. The record is a render input, never item data: it never reaches the redacted item or
 * its JSON, and the `Payload` holds none of it. `pci` is the frame host's
 * ({@link PciHostFacts}, issue pci-04). Read-aloud has no host fact: a part's recording is its
 * catalog card's file, which the configuration's `assets` addresses (`#plate/speech/spoken.ts`).
 */
export interface HostFacts {
  readonly pci?: PciHostFacts;
}
