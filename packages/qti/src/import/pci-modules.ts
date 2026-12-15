/**
 * A portable custom interaction's modules as admission reads them, once for the judgment
 * (`strictSubset` of `#qti/import/admit.ts`) and once for the facts (`pciModuleFilesOf` of
 * `#qti/import/extract.ts`): its configurations, written or the guide's defaults, each read from the
 * package; its entry and its listed modules; and every module it names, lists or its
 * configurations map, with its locations by the one resolution plate's frame host routes by
 * (`moduleLocationsOf` of `@qti-pie/crust/pci.ts`).
 *
 * @module
 */
import { Option } from "effect";
import {
  configurationFileOf,
  defaultPrimaryConfiguration,
  defaultSecondaryConfiguration,
  moduleLocationsOf,
} from "@qti-pie/crust/pci.ts";
import type { PciConfiguration, PciModuleLocations } from "@qti-pie/crust/pci.ts";
import { collapsed } from "@qti-pie/crust/text.ts";
import { entryPathOf } from "@qti-pie/crust/href.ts";
import { attributeValueOf } from "#qti/grammar/judge.ts";
import type { Composed } from "#qti/model/composed.ts";
import type { XdmElement } from "#qti/model/xdm.ts";

/**
 * What a package holds at a path, as a PCI's configuration reads it: none where it holds no entry
 * there, else the entry's configuration, none where the entry is no configuration.
 */
export type ConfigurationAt = (path: string) => Option.Option<Option.Option<PciConfiguration>>;

/**
 * One configuration a PCI reads: its attribute, its value as written (none for the default), the
 * value read, the entry it names, and the configuration that entry holds.
 */
export interface PciConfigurationRead {
  readonly configuration: Option.Option<PciConfiguration>;
  readonly held: boolean;
  readonly name: "primary-configuration" | "secondary-configuration";
  readonly value: string;
  readonly written: Option.Option<string>;
}

/**
 * One module of a PCI: its AMD name and its locations, as written.
 */
export interface PciModuleRead {
  readonly id: string;
  readonly locations: PciModuleLocations;
}

/**
 * A PCI's modules as read: its entry, its listed modules' ids, the ids its configurations map, its
 * two configurations, and every module it names, lists or its configurations map, each once.
 */
export interface PciModulesRead {
  readonly configuredIds: readonly string[];
  readonly configurations: readonly PciConfigurationRead[];
  readonly entry: Option.Option<string>;
  readonly listedIds: readonly string[];
  readonly modules: readonly PciModuleRead[];
}

/**
 * Read a PCI's modules.
 *
 * @param pci - The `qti-portable-custom-interaction`.
 * @param configurationAt - What the package holds at a path.
 * @returns Its modules, read.
 */
export const pciModulesRead = (
  pci: XdmElement<Composed>,
  configurationAt: ConfigurationAt,
): PciModulesRead => {
  const modules = pci.children.find(
    (child): child is XdmElement<Composed> =>
      child._tag === "element" && child.kind === "qti-interaction-modules",
  );
  const listed = (modules?.children ?? []).filter(
    (child): child is XdmElement<Composed> =>
      child._tag === "element" && child.kind === "qti-interaction-module",
  );
  const configurations = (
    [
      ["primary-configuration", defaultPrimaryConfiguration],
      ["secondary-configuration", defaultSecondaryConfiguration],
    ] as const
  ).map(([name, fallback]): PciConfigurationRead => {
    const written = Option.flatMap(Option.fromUndefinedOr(modules), (held) =>
      attributeValueOf(held, name),
    );
    const value = Option.getOrElse(written, () => fallback);
    const entry = Option.flatMap(entryPathOf(configurationFileOf(value)), configurationAt);

    return {
      configuration: Option.flatten(entry),
      held: Option.isSome(entry),
      name,
      value,
      written,
    };
  });
  const [primary, secondary] = configurations.map(({ configuration }) => configuration);
  const listedIds = listed.map((held) =>
    collapsed(Option.getOrElse(attributeValueOf(held, "id"), () => "")),
  );
  const configuredIds = configurations.flatMap(({ configuration }) =>
    Option.match(configuration, {
      onNone: () => [],
      onSome: ({ paths }) => Object.keys(paths ?? {}),
    }),
  );
  const entry = Option.map(attributeValueOf(pci, "module"), collapsed);
  const ids = [...new Set([...Option.toArray(entry), ...listedIds, ...configuredIds])];

  return {
    configuredIds,
    configurations,
    entry,
    listedIds,
    modules: ids.map((id) => ({
      id,
      locations: moduleLocationsOf(
        id,
        Option.map(
          Option.fromUndefinedOr(listed.find((_, at) => listedIds[at] === id)),
          (held) => ({
            fallbackPath: attributeValueOf(held, "fallback-path"),
            primaryPath: attributeValueOf(held, "primary-path"),
          }),
        ),
        primary ?? Option.none(),
        secondary ?? Option.none(),
      ),
    })),
  };
};
