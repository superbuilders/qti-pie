/**
 * The one shape of a Portable Custom Interaction's (Q-16) module route, wherever it is carried:
 * as plate's resolution gives it, its locations paths in the package (`ModuleRoute` in
 * `#plate/pci/resolve.ts`); as the host serves it, its locations the URLs it serves them at
 * (`PciModuleRoute` in `#plate/pci/host.ts`); and as the frame loads it, its locations absolute
 * URLs (`PciFrameRoute` in `#plate/pci/frame-protocol.ts`). A route names at least one location,
 * and holds a wait only where a fallback follows a primary, since a timeout means only "load the
 * fallback" (R3 of `#plate/pci/resolve.ts`, reading `pci-wait-before-fallback`).
 *
 * The island and the server both read it, and a page loads what an island imports, so it
 * value-imports from `effect` only `Option`.
 *
 * @module
 */
import { Option } from "effect";

/**
 * How long a primary with a fallback after it is waited for before the fallback loads: `none`,
 * for its script's load or error however long it takes, or a number of `seconds`, more than 0. The
 * implementation guide's `waitSeconds` of 0, "no timeout", is read as `none` where the
 * configuration is read, so no reader of a wait meets QTI's 0.
 */
export type PrimaryWait =
  | { readonly kind: "none" }
  | { readonly kind: "seconds"; readonly seconds: number };

/**
 * Where one AMD module loads from, by its `id`, each location an `L`:
 *
 * - `primary`: its primary location alone, waited for however long it takes, with no second chance;
 * - `fallback`: its fallback location alone, loaded at once, as the frame tries the fallback where no
 *   primary is given;
 * - `primary-then-fallback`: its primary, waited for as long as `wait` says, then its fallback, after
 *   the primary's fatal error or once the wait runs out, waited for however long it takes.
 *
 * A module with no location has no route.
 *
 * @template L A location: a path in the package, a URL the host serves, or an absolute URL.
 */
export type ScriptRoute<L> =
  | { readonly id: string; readonly kind: "primary"; readonly primary: L }
  | { readonly fallback: L; readonly id: string; readonly kind: "fallback" }
  | {
      readonly fallback: L;
      readonly id: string;
      readonly kind: "primary-then-fallback";
      readonly primary: L;
      readonly wait: PrimaryWait;
    };

/**
 * Build a module's route from the locations it has.
 *
 * @param id The module's id.
 * @param primary Its primary location, if any.
 * @param fallback Its fallback location, if any.
 * @param wait How long its primary is waited for before a fallback after it; read only where both
 *   locations stand.
 * @returns The route, none for a module with no location.
 */
export const scriptRouteOf = <L>(
  id: string,
  primary: Option.Option<L>,
  fallback: Option.Option<L>,
  wait: PrimaryWait,
): Option.Option<ScriptRoute<L>> =>
  Option.match(primary, {
    onNone: () =>
      Option.map(fallback, (location): ScriptRoute<L> => ({
        fallback: location,
        id,
        kind: "fallback",
      })),
    onSome: (first) =>
      Option.some(
        Option.match(fallback, {
          onNone: (): ScriptRoute<L> => ({ id, kind: "primary", primary: first }),
          onSome: (second): ScriptRoute<L> => ({
            fallback: second,
            id,
            kind: "primary-then-fallback",
            primary: first,
            wait,
          }),
        }),
      ),
  });

/**
 * Carry a route's locations to where another reader loads them: each location placed, or dropped
 * where it has no place there, as a host drops a location it does not serve. A dropped fallback
 * takes the wait with it, so a primary left alone waits for its own script (R3).
 *
 * @param route The route.
 * @param place Where a location loads from now, none where it has no place.
 * @returns The route of the placed locations, none where neither has a place.
 */
export const placedRoute = <L, M>(
  route: ScriptRoute<L>,
  place: (location: L) => Option.Option<M>,
): Option.Option<ScriptRoute<M>> => {
  switch (route.kind) {
    case "primary": {
      return scriptRouteOf(route.id, place(route.primary), Option.none(), { kind: "none" });
    }
    case "fallback": {
      return scriptRouteOf(route.id, Option.none(), place(route.fallback), { kind: "none" });
    }
    case "primary-then-fallback": {
      return scriptRouteOf(route.id, place(route.primary), place(route.fallback), route.wait);
    }
  }
};
