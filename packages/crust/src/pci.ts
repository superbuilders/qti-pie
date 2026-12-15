/**
 * A portable custom interaction's module resolution, stated once (reading `pci-module-locations`):
 * which file of its package each AMD module loads from, and which files configure it. Admission
 * holds an item's PCI to it (`pci-module-location`, `pci-configuration-location` of `@qti-pie/qti`)
 * and plate's frame host routes each module by it (`resolvePciModules` of `@qti-pie/plate`), so the
 * store, the service and every player resolve one location to one file.
 *
 * The QTI 3.0.1 sources, each rule where it is applied:
 *
 * - **The base is the package's root.** A configuration attribute "Provides a URL which is a
 *   reference to a JSON configuration file ... Relative URLs indicate relative paths in the QTI
 *   content package" (information model §5.77.1, §5.77.2); of a location, "Otherwise it should be
 *   assumed to be a QTI content package relative path" (implementation guide §3.7.12.2); the
 *   default configuration is read from "<content package base href>/modules/module_resolution.js"
 *   (§3.7.12.2). No `xml:base`, item directory or `data-*` attribute (a `data-item-path-uri` is a
 *   custom property, information model §7.11) moves it, and no location is read beside its
 *   configuration file.
 * - **`.js` is assumed.** "The URL should not include the file extension, '.js' will be assumed"
 *   (guide, appendix D); "The path supplied should not contain a file extension" (§3.7.12.2), a
 *   recommendation, so a path already ending in `.js` names that file.
 * - **A module's own paths, else its configurations'.** "The item author MAY further customize the
 *   module loading for an interaction by specifying the primary and fallback locations to use for
 *   an individual module by adding one or more qti-interaction-module child elements" (§3.7.12.4):
 *   a module that writes a location of its own loads from its own locations alone, so no
 *   configuration routes a module held at its own fallback to another file first (reading
 *   `pci-configuration-waits`, lane RED's counterexample); a module that writes none loads from the
 *   primary configuration's `paths` and falls back to the secondary's, used "if a timeout or a
 *   fatal error ... is encountered when attempting to load the module from the primary location"
 *   (§3.7.12.3).
 * - **The defaults.** With no configuration attribute, the primary configuration is
 *   `modules/module_resolution.js` (§3.7.12.1) and the secondary
 *   `modules/fallback_module_resolution.js` (§3.7.12.3), each "in the QTI content package".
 * - **Only package files load.** The guide lets a location start "with a protocol (e.g. https://)"
 *   and lets a delivery engine "apply security rules to the URLs from which it will load Javascript
 *   files" (§3.7.12.2). Every executable comes from the package (Bjorn, 2026-12-15: no third-party
 *   runtime downloads; a signed URL grants no executable trust), so a location with a scheme or a
 *   leading `/` names no file here, and a module hosted in the media store is written as the
 *   package path `media/<sha256>.js` ({@link hostedModuleDigestOf}).
 *
 * Every relative location resolves as any href of the package resolves (`resolveIn` of
 * `#crust/href.ts`, reading `href-resolution`): its value collapsed as an `xs:anyURI`, its query
 * and fragment set aside, its dot segments removed, each segment percent-decoded, a path that
 * climbs above the root naming no file of the package.
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/impl#pci-amd-module-resolution-file-format
 * @see https://www.imsglobal.org/spec/qti/v3p0/info#DataCharacteristic_InteractionModules.Attr_primary-configuration
 */
import { regex } from "arkregex";
import { Option, Result, Schema } from "effect";
import { hrefTextOf, packageRoot, resolveIn } from "#crust/href.ts";
import type { HrefResolution } from "#crust/href.ts";

/**
 * The primary configuration where a PCI writes no `primary-configuration` (guide §3.7.12.1: "a
 * module resolution configuration file called "module_resolution.js" in the QTI content package
 * ... in a directory called "modules"").
 */
export const defaultPrimaryConfiguration = "modules/module_resolution.js";

/**
 * The secondary configuration where a PCI writes no `secondary-configuration` (guide §3.7.12.3: "a
 * module resolution configuration file called "fallback_module_resolution.js" in the QTI content
 * package ... in a directory called "modules"").
 */
export const defaultSecondaryConfiguration = "modules/fallback_module_resolution.js";

/**
 * The extension an AMD loader gives a module location (guide, appendix D: "'.js' will be
 * assumed").
 */
const moduleExtension = ".js";

/**
 * Name the file a configuration location names: the value resolved from the package's root.
 *
 * @param written - The location as written, a `primary-configuration` or
 *   `secondary-configuration`, or a default.
 * @returns Its resolution: the entry it names, or none of the package (`external`, `document` or
 *   `unresolved`).
 */
export const configurationFileOf = (written: string): HrefResolution =>
  resolveIn(hrefTextOf(written), packageRoot);

/**
 * Name the file a module location names: the value resolved from the package's root, with `.js`
 * appended to the entry's path unless it already ends in `.js`, compared case-sensitively. A path
 * whose last segment is a dot segment resolves to a folder, and its `.js` names a file of that
 * folder (`modules/b/..` names `modules/.js`).
 *
 * @param written - The location as written, a `primary-path` or `fallback-path`, or a value of a
 *   configuration's `paths`.
 * @returns Its resolution: the module's file, or none of the package.
 */
export const moduleFileOf = (written: string): HrefResolution => {
  const resolution = configurationFileOf(written);

  return resolution.scope === "entry" && !resolution.path.endsWith(moduleExtension)
    ? { path: `${resolution.path}${moduleExtension}`, scope: "entry" }
    : resolution;
};

/**
 * A module hosted in the media store, as a package names it: `media/`, the 64 lowercase hex digits
 * of the SHA-256 of its bytes, then `.js`.
 */
const hostedModulePath = regex("^media/(?<digest>[0-9a-f]{64})\\.js$", "u");

/**
 * The digest a module file's path pins it by, where the path is a hosted module's
 * (`media/<sha256>.js`): the 64 lowercase hex digits its bytes must hash to.
 *
 * @param path - The module's file, as {@link moduleFileOf} names it.
 * @returns The digest's hex, none for a path of another form.
 */
export const hostedModuleDigestOf = (path: string): Option.Option<string> =>
  Option.fromNullishOr(hostedModulePath.exec(path)?.groups.digest);

/**
 * A module configuration file as the guide gives it (§3.7.12.2): a JSON object whose `waitSeconds`,
 * where written, is how long to wait for each file before falling back ("A setting of 0 indicates
 * that no timeout should be used"), and whose `paths`, where written, maps each AMD module name to
 * its location. Any other member is passed over.
 */
export const PciConfiguration = Schema.Struct({
  paths: Schema.optionalKey(Schema.Record(Schema.String, Schema.String)),
  waitSeconds: Schema.optionalKey(Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0))),
});

/**
 * A module configuration file, decoded.
 */
export type PciConfiguration = typeof PciConfiguration.Type;

/**
 * Decode a configuration file's text as {@link PciConfiguration}.
 */
const decodeConfiguration = Schema.decodeUnknownResult(Schema.fromJsonString(PciConfiguration));

/**
 * Read a configuration file's text (§3.7.12.2, "This config file is a JSON document").
 *
 * @param text - The file's text.
 * @returns The configuration, none where the text is no JSON object of that shape.
 */
export const configurationOf = (text: string): Option.Option<PciConfiguration> =>
  Result.getSuccess(decodeConfiguration(text));

/**
 * One `qti-interaction-module` as written: its `primary-path` and `fallback-path`, each none when
 * absent.
 */
export interface PciModulePaths {
  readonly fallbackPath: Option.Option<string>;
  readonly primaryPath: Option.Option<string>;
}

/**
 * Where an AMD module loads from, as written: its primary location and its fallback location, each
 * none where nothing gives one.
 */
export interface PciModuleLocations {
  readonly fallback: Option.Option<string>;
  readonly primary: Option.Option<string>;
}

/**
 * Give an AMD module's locations, as written: the module's own `primary-path` and `fallback-path`
 * where it writes either; else the primary configuration's `paths` entry of its id and the
 * secondary configuration's (§3.7.12.2 to §3.7.12.4). Each is a location as written, which
 * {@link moduleFileOf} names the file of.
 *
 * @param id - The module's AMD name.
 * @param own - Its `qti-interaction-module`, none where the PCI lists none of that id.
 * @param primary - The primary configuration, none where the package holds no such file or it is
 *   no configuration.
 * @param secondary - The secondary configuration, likewise.
 * @returns Its locations.
 */
export const moduleLocationsOf = (
  id: string,
  own: Option.Option<PciModulePaths>,
  primary: Option.Option<PciConfiguration>,
  secondary: Option.Option<PciConfiguration>,
): PciModuleLocations => {
  const configured = (configuration: Option.Option<PciConfiguration>) =>
    Option.flatMap(configuration, ({ paths }) =>
      Object.hasOwn(paths ?? {}, id) ? Option.fromUndefinedOr(paths?.[id]) : Option.none(),
    );

  const ownPaths = Option.filter(
    own,
    ({ fallbackPath, primaryPath }) => Option.isSome(primaryPath) || Option.isSome(fallbackPath),
  );

  return Option.match(ownPaths, {
    onNone: () => ({ fallback: configured(secondary), primary: configured(primary) }),
    onSome: ({ fallbackPath, primaryPath }) => ({ fallback: fallbackPath, primary: primaryPath }),
  });
};
