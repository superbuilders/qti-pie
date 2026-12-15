/**
 * Module resolution for a portable custom interaction (issue pci-01, a server module):
 * {@link resolvePciModules} says, for one PCI in an opened package, which file of the package each
 * of its AMD modules loads from, its primary and its fallback file with the wait before its
 * fallback, and a typed {@link PciNotice} for each route that cannot resolve. The frame host (issue
 * pci-04) consumes the {@link PciResolution}; nothing here loads or fetches a URL.
 *
 * Every location and every configuration resolves by the one PCI resolution of
 * `@qti-pie/crust/pci.ts`, the one admission holds an item to (`pci-module-location` and
 * `pci-configuration-location` of `@qti-pie/qti`): from the package's root, `.js` assumed, a
 * module's own `primary-path` and `fallback-path` first and its configurations' `paths` after them
 * (implementation guide §3.7.12.2 to §3.7.12.4), and only files of the package, so no module loads
 * from a third party at run time. What is left to plate are the delivery's own choices, each named
 * where it is applied:
 *
 * - **R2** A configuration file absent from the package contributes nothing and no notice; one
 *   present but not a configuration (`configurationOf`) gives `pci-configuration-invalid` and
 *   contributes nothing.
 * - **R3** A timeout means only "load the fallback" (reading `pci-wait-before-fallback`): a primary
 *   with a fallback after it is waited for the primary configuration's `waitSeconds`, 7 when absent
 *   and no limit for 0, and then the fallback loads; a location with nothing after it, a primary
 *   with no fallback or any fallback, waits for its own script's load or error and never for a
 *   clock. So only a `primary-then-fallback` route holds a wait (`ScriptRoute` in
 *   `#plate/pci/route.ts`), and the secondary configuration's `waitSeconds` times nothing.
 * - **R4** A module with no location at all, primary or fallback, has no route and gives
 *   `pci-module-unresolved`; one with no fallback has no second chance and no timeout (R3); one
 *   with a fallback alone loads from it at once.
 * - **R5** A location that names no file of the package (an absolute URL, a path climbing above the
 *   root, one the package's names cannot spell) is dropped and gives `pci-module-remote`; a file of
 *   the package the manifest does not list is kept and gives `pci-module-unlisted`.
 * - **R6** Without `module`, every listed module is loaded, and the frame takes as the factory the
 *   one module that registers.
 *
 * Reading `pci-secondary-configuration` binds the attribute names: an item writing
 * `fallback-configuration` is refused before it reaches here, and that attribute is never read.
 *
 * (R7, the type-identifier rule, is `pci/type-identifier.ts`'s, since it runs in the frame.)
 *
 * @module
 */
import { Option } from "effect";
import {
  configurationFileOf,
  configurationOf,
  moduleFileOf,
  moduleLocationsOf,
} from "@qti-pie/crust/pci.ts";
import type { PciConfiguration } from "@qti-pie/crust/pci.ts";
import { scriptRouteOf } from "#plate/pci/route.ts";
import type { PrimaryWait, ScriptRoute } from "#plate/pci/route.ts";

/**
 * The module facts of one `qti-portable-custom-interaction`: its `module` attribute, the
 * `primary-configuration` and `secondary-configuration` of its `qti-interaction-modules`, and each
 * `qti-interaction-module` child's `id`, `primary-path` and `fallback-path`. Issue pci-03's model
 * maps onto it. The schema's default for an absent configuration (`modules/module_resolution.js`,
 * `modules/fallback_module_resolution.js`) is applied once, where the PCI is read
 * (`#plate/interactions/portable-custom.ts`), so each configuration is the path resolution reads.
 */
export interface PciModules {
  readonly module: Option.Option<string>;
  readonly modules: readonly {
    readonly fallbackPath: Option.Option<string>;
    readonly id: string;
    readonly primaryPath: Option.Option<string>;
  }[];
  readonly primaryConfiguration: string;
  readonly secondaryConfiguration: string;
}

/**
 * Where one AMD module loads from, as plate's resolution gives it ({@link ScriptRoute}): each
 * location the path from the package's root of the file it names (`moduleFileOf` of
 * `@qti-pie/crust/pci.ts`), percent-decoded and ending in `.js`, never an absolute URL (R5). The
 * host maps each to the URL it serves that file at (`PciModuleRoute` in `#plate/pci/host.ts`)
 * before a page loads it.
 */
export type ModuleRoute = ScriptRoute<string>;

/**
 * One PCI's resolved modules: what the frame host loads, and what could not be resolved.
 */
export interface PciResolution {
  /**
   * The module the PCI names with `module`, the one the host requires first; none when the PCI
   * lists its modules without naming one, and every listed module is loaded (R6).
   */
  readonly entry: Option.Option<string>;
  /**
   * The routes of every module that has a location: the entry first when it is written, then the
   * listed modules in their order, then the modules the configurations' `paths` map, each id once.
   * A module with none has no route and a `pci-module-unresolved` notice (R4).
   */
  readonly routes: readonly ModuleRoute[];
  /**
   * The notices, in order: the primary configuration's, the secondary's, then each route's in
   * route order (its primary location's, its fallback location's, then `pci-module-unresolved`).
   */
  readonly notices: readonly PciNotice[];
}

/**
 * Why a module's route is incomplete or suspect, for the frame host to show or log.
 *
 * `pci-configuration-invalid` (R2) names a configuration `file` the package holds that is no
 * configuration (`configurationOf` of `@qti-pie/crust/pci.ts`). `pci-module-unresolved` (R4) names
 * a module with no location at all. `pci-module-unlisted` (R5) names a module and its file's path,
 * kept though the manifest does not list it. `pci-module-remote` (R5) names a module and its
 * `location` as written that names no file of the package, dropped since plate loads no script
 * from outside the package.
 */
export type PciNotice =
  | { readonly kind: "pci-configuration-invalid"; readonly file: string }
  | { readonly kind: "pci-module-remote"; readonly id: string; readonly location: string }
  | { readonly kind: "pci-module-unlisted"; readonly id: string; readonly location: string }
  | { readonly kind: "pci-module-unresolved"; readonly id: string };

/**
 * The listed module facts of one id: the `qti-interaction-module` child of that `id`.
 */
type ListedModule = PciModules["modules"][number];

/**
 * The `waitSeconds` of a configuration that writes none, and of an absent or invalid
 * configuration: the guide's default (§3.7.12.2, "If "waitSeconds" is not specified then a default
 * of 7 seconds should be assumed"), which times a primary with a fallback alone (R3).
 */
const defaultWaitSeconds = 7;

/**
 * Read a configuration's `waitSeconds` as the wait it gives a primary before its fallback: none for
 * 0, the guide's "no timeout" (§3.7.12.2), else that many seconds.
 *
 * @param seconds The `waitSeconds`, as written or defaulted: finite and not negative.
 * @returns The wait.
 */
const waitOf = (seconds: number): PrimaryWait =>
  seconds === 0 ? { kind: "none" } : { kind: "seconds", seconds };

/**
 * A configuration file as read: the configuration, none where the package holds no such file or
 * it is invalid, and the notice R2 gives.
 */
interface ReadConfiguration {
  readonly configuration: Option.Option<PciConfiguration>;
  readonly notices: readonly PciNotice[];
}

/**
 * A module's location placed as the file it names, or dropped, with the notices R5 gives.
 */
interface PlacedLocation {
  readonly notices: readonly PciNotice[];
  readonly url: Option.Option<string>;
}

/**
 * One module routed, with its notices: its route, none where it has no location.
 */
interface RoutedModule {
  readonly notices: readonly PciNotice[];
  readonly route: Option.Option<ModuleRoute>;
}

/**
 * Read a configuration file from the package (R2): the file its location names, read as a
 * configuration.
 *
 * @param written The configuration's location, as written or defaulted.
 * @param files The package's files, by path from its root.
 * @returns The configuration, with `pci-configuration-invalid` when the file is held but is not a
 *   configuration; none and no notice when the location names no file the package holds.
 */
const readConfiguration = (
  written: string,
  files: (path: string) => Option.Option<string>,
): ReadConfiguration => {
  const resolution = configurationFileOf(written);
  const text = resolution.scope === "entry" ? files(resolution.path) : Option.none<string>();

  return Option.match(text, {
    onNone: () => ({ configuration: Option.none(), notices: [] }),
    onSome: (held) => {
      const configuration = configurationOf(held);

      return {
        configuration,
        notices: Option.isNone(configuration)
          ? [
              {
                file: resolution.scope === "entry" ? resolution.path : written,
                kind: "pci-configuration-invalid",
              },
            ]
          : [],
      };
    },
  });
};

/**
 * Place a module's location as the file it names, by R5: a location naming no file of the package
 * is dropped and noticed as it is written.
 *
 * @param id The module's id, for the notices.
 * @param location The location as written, when the module has one.
 * @param listed Whether the manifest lists a file.
 * @returns The file's path from the package's root, dropped where there is none, with the notices
 *   R5 gives.
 */
const placeLocation = (
  id: string,
  location: Option.Option<string>,
  listed: (path: string) => boolean,
): PlacedLocation =>
  Option.match(location, {
    onNone: () => ({ notices: [], url: Option.none() }),
    onSome: (written) => {
      const resolution = moduleFileOf(written);
      if (resolution.scope !== "entry") {
        return {
          notices: [{ id, kind: "pci-module-remote", location: written }],
          url: Option.none(),
        };
      }

      return {
        notices: listed(resolution.path)
          ? []
          : [{ id, kind: "pci-module-unlisted", location: resolution.path }],
        url: Option.some(resolution.path),
      };
    },
  });

/**
 * Route one module: its locations (`moduleLocationsOf`), its primary waited for the primary
 * configuration's time where a fallback follows it, and never otherwise (R3, R4).
 *
 * @param id The module's id.
 * @param written The module's `qti-interaction-module`, when the PCI lists one.
 * @param primary The primary configuration.
 * @param secondary The secondary configuration.
 * @param listed Whether the manifest lists a file.
 * @returns The route, none when no location remains, and its notices: the primary location's, the
 *   fallback location's, then `pci-module-unresolved` when no location remains.
 */
const routeModule = (
  id: string,
  written: Option.Option<ListedModule>,
  primary: Option.Option<PciConfiguration>,
  secondary: Option.Option<PciConfiguration>,
  listed: (path: string) => boolean,
): RoutedModule => {
  const locations = moduleLocationsOf(id, written, primary, secondary);
  const placedPrimary = placeLocation(id, locations.primary, listed);
  const placedFallback = placeLocation(id, locations.fallback, listed);
  const wait = waitOf(
    Option.getOrElse(
      Option.flatMap(primary, ({ waitSeconds }) => Option.fromUndefinedOr(waitSeconds)),
      () => defaultWaitSeconds,
    ),
  );
  const route = scriptRouteOf(id, placedPrimary.url, placedFallback.url, wait);

  return {
    notices: [
      ...placedPrimary.notices,
      ...placedFallback.notices,
      ...(Option.isNone(route) ? [{ id, kind: "pci-module-unresolved" } as const] : []),
    ],
    route,
  };
};

/**
 * The AMD names a configuration's `paths` maps, in its order.
 *
 * @param configuration The configuration, none where the package holds none.
 * @returns The names.
 */
const configuredIds = (configuration: Option.Option<PciConfiguration>): readonly string[] =>
  Option.match(configuration, {
    onNone: () => [],
    onSome: ({ paths }) => Object.keys(paths ?? {}),
  });

/**
 * Resolve where each module of one PCI loads from, by the module resolution of
 * `@qti-pie/crust/pci.ts` and the delivery's choices R2 to R6 the module doc states.
 *
 * The routes cover the module the PCI names with `module`, every module it lists, and every module
 * its configurations' `paths` map, each id once, in that order, so a module another one requires by
 * AMD name has its route too; a module with no location has no route (R4). Both configuration
 * files are read from the package by their written or default locations, never fetched: the
 * primary for its wait and both for their `paths`.
 *
 * @param modules The interaction's module facts, as written.
 * @param files Read a file of the package by its path from the root: its text, none when the
 *   package holds no such file.
 * @param listed Whether the manifest lists a file, by its path from the root.
 * @returns The entry, the routes and the notices.
 */
export const resolvePciModules = (
  modules: PciModules,
  files: (path: string) => Option.Option<string>,
  listed: (path: string) => boolean,
): PciResolution => {
  const primary = readConfiguration(modules.primaryConfiguration, files);
  const secondary = readConfiguration(modules.secondaryConfiguration, files);
  const ids = [
    ...new Set([
      ...Option.toArray(modules.module),
      ...modules.modules.map((module) => module.id),
      ...configuredIds(primary.configuration),
      ...configuredIds(secondary.configuration),
    ]),
  ];
  const routed = ids.map((id) =>
    routeModule(
      id,
      Option.fromNullishOr(modules.modules.find((module) => module.id === id)),
      primary.configuration,
      secondary.configuration,
      listed,
    ),
  );

  return {
    entry: modules.module,
    notices: [
      ...primary.notices,
      ...secondary.notices,
      ...routed.flatMap((module) => module.notices),
    ],
    routes: routed.flatMap((module) => Option.toArray(module.route)),
  };
};
