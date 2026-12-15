/**
 * The conformance cases of a PCI's module resolution (`#crust/pci.ts`), each an input and the file
 * QTI 3.0.1 says it names, with the words of the specification that decide it. The resolver's own
 * test holds it to every case, and plate's frame host and qti's admission are held to the same
 * cases, so the three resolve each location alike.
 *
 * @module
 */
import { Option } from "effect";
import type { PciConfiguration, PciModulePaths } from "#crust/pci.ts";

/**
 * Where the words of a case come from.
 */
export interface Citation {
  readonly quote: string;
  readonly source: string;
}

/**
 * The words that give the package's root as every location's base.
 */
const packageBase: Citation = {
  quote:
    "Relative URLs indicate relative paths in the QTI content package. / Otherwise it should be assumed to be a QTI content package relative path.",
  source: "information model §5.77.1, §5.77.2; implementation guide §3.7.12.2",
};

/**
 * The words that give a module location `.js`.
 */
const assumedExtension: Citation = {
  quote:
    "The URL should not include the file extension, '.js' will be assumed. / The path supplied should not contain a file extension.",
  source: "implementation guide appendix D, §3.7.12.2",
};

/**
 * The words that make a location's path the file it names, its query and fragment apart.
 */
const pathOnly: Citation = {
  quote:
    'The path is terminated by the first question mark ("?") or number sign ("#") character, or by the end of the URI.',
  source: "RFC 3986 §3.3, reading `href-resolution`",
};

/**
 * The words that put every executable in the package.
 */
const packageOnly: Citation = {
  quote:
    "A delivery engine MAY apply security rules to the URLs from which it will load Javascript files. / Every executable comes from the package or an approved media digest; no third-party runtime download.",
  source: "implementation guide §3.7.12.2; Bjorn's ruling of 2026-12-15",
};

/**
 * One location as written and what it names: a file of the package, or none.
 */
export interface LocationCase {
  readonly citation: Citation;
  readonly file: Option.Option<string>;
  readonly form: "configuration" | "module";
  readonly name: string;
  readonly written: string;
}

/**
 * The location cases.
 */
export const locationCases: readonly LocationCase[] = [
  {
    citation: assumedExtension,
    file: Option.some("modules/likert.js"),
    form: "module",
    name: "the guide's own example names modules/likert.js",
    written: "modules/likert",
  },
  {
    citation: assumedExtension,
    file: Option.some("modules/lib/eve.js"),
    form: "module",
    name: "a path already ending in .js names that file, the extension never doubled",
    written: "modules/lib/eve.js",
  },
  {
    citation: assumedExtension,
    file: Option.some("modules/a.JS.js"),
    form: "module",
    name: "the extension is compared case-sensitively",
    written: "modules/a.JS",
  },
  {
    citation: pathOnly,
    file: Option.some("modules/a.js"),
    form: "module",
    name: "a query names no part of the file",
    written: "modules/a?v=1",
  },
  {
    citation: pathOnly,
    file: Option.some("modules/a.js"),
    form: "module",
    name: "a fragment names no part of the file",
    written: "modules/a#start",
  },
  {
    citation: packageBase,
    file: Option.some("modules/m.js"),
    form: "module",
    name: "a leading ./ is the package's root",
    written: "./modules/m",
  },
  {
    citation: packageBase,
    file: Option.some("modules/a b.js"),
    form: "module",
    name: "a percent-encoded segment names the decoded file",
    written: "modules/a%20b",
  },
  {
    citation: packageBase,
    file: Option.some("modules/a.js"),
    form: "module",
    name: "an encoded .js is the extension the decoded name ends in",
    written: "modules/a%2Ejs",
  },
  {
    citation: packageBase,
    file: Option.none(),
    form: "module",
    name: "a path climbing above the package's root names no file of it",
    written: "../modules/m",
  },
  {
    citation: packageBase,
    file: Option.none(),
    form: "module",
    name: "an encoded / names no file the package can hold",
    written: "modules/a%2Fb",
  },
  {
    citation: packageBase,
    file: Option.none(),
    form: "module",
    name: "a % that starts no encoding names no file",
    written: "modules/%zz",
  },
  {
    citation: packageBase,
    file: Option.none(),
    form: "module",
    name: "a backslash names no file, as two readings of it disagree",
    written: "modules\\m",
  },
  {
    citation: packageOnly,
    file: Option.none(),
    form: "module",
    name: "an https location names no file of the package",
    written: "https://pci.example.org/v1/entry",
  },
  {
    citation: packageOnly,
    file: Option.none(),
    form: "module",
    name: "a scheme in any case names no file of the package",
    written: "HTTPS://pci.example.org/entry",
  },
  {
    citation: packageOnly,
    file: Option.none(),
    form: "module",
    name: "a path from a host's root names no file of the package",
    written: "/modules/m",
  },
  {
    citation: packageOnly,
    file: Option.some(`media/${"ab".repeat(32)}.js`),
    form: "module",
    name: "a hosted module is the package path media/<sha256>.js",
    written: `media/${"ab".repeat(32)}`,
  },
  {
    citation: {
      quote: "Each configuration attribute is an AnyURI, whose white space collapses.",
      source: "information model §5.77.1; XML Schema Part 2 §4.3.6",
    },
    file: Option.some("modules/m.js"),
    form: "module",
    name: "the spaces around a location are no part of it",
    written: "  modules/m  ",
  },
  {
    citation: packageBase,
    file: Option.some("modules/module_resolution.js"),
    form: "configuration",
    name: "a configuration is the file at its path, no extension assumed",
    written: "modules/module_resolution.js",
  },
  {
    citation: packageBase,
    file: Option.some("modules/config.json"),
    form: "configuration",
    name: "a configuration of any extension is the file at its path",
    written: "modules/config.json",
  },
  {
    citation: packageOnly,
    file: Option.none(),
    form: "configuration",
    name: "an https configuration names no file of the package",
    written: "https://pci.example.org/modules/module_resolution.json",
  },
];

/**
 * One module's locations, given its own paths and the configurations: what the module's primary
 * and fallback locations are, as written.
 */
export interface RouteCase {
  readonly citation: Citation;
  readonly fallback: Option.Option<string>;
  readonly id: string;
  readonly name: string;
  readonly own: Option.Option<PciModulePaths>;
  readonly primary: Option.Option<string>;
  readonly primaryConfiguration: Option.Option<PciConfiguration>;
  readonly secondaryConfiguration: Option.Option<PciConfiguration>;
}

/**
 * The words that let a module's own element set its locations.
 */
const ownFirst: Citation = {
  quote:
    "The item author MAY further customize the module loading for an interaction by specifying the primary and fallback locations to use for an individual module by adding one or more qti-interaction-module child elements to the qti-interaction-modules element.",
  source: "implementation guide §3.7.12.4",
};

/**
 * The words that give a configuration's `paths` and the fallback configuration.
 */
const configured: Citation = {
  quote:
    "The paths object provides a collection of AMD module name to URL mappings. / The file format and processing rules are the same as defined in section 3.7.12.2 above, but the locations provided are those to be used if a timeout or a fatal error (such as a 403 error) is encountered when attempting to load the module from the primary location.",
  source: "implementation guide §3.7.12.2, §3.7.12.3",
};

/**
 * The words that let a PCI name its entry by `module` alone and default its configuration.
 */
const defaultShape: Citation = {
  quote:
    'If this characteristic is provided the qti-interaction-modules child attribute is not required, if omitted then the modules child element is mandatory. / If no value is supplied a value of "modules/module_resolution.js" should be applied. / By default the id will be resolved via the module configuration files loaded in the parent qti-interaction-modules element.',
  source: "information model §5.106.2, §5.77.1, §5.77.3",
};

/**
 * The guide's §3.7.12.4 configuration, `modules/maths_config.js`.
 */
const mathsConfiguration: PciConfiguration = {
  paths: {
    exampleGraphing: "modules/graphing",
    exampleLikertScale: "modules/likert",
    handlebars: "modules/lib/handlebarsv101.min",
  },
  waitSeconds: 10,
};

/**
 * The route cases.
 */
export const routeCases: readonly RouteCase[] = [
  {
    citation: configured,
    fallback: Option.none(),
    id: "exampleGraphing",
    name: "a module the PCI lists no paths for loads from its configuration's paths",
    own: Option.none(),
    primary: Option.some("modules/graphing"),
    primaryConfiguration: Option.some(mathsConfiguration),
    secondaryConfiguration: Option.none(),
  },
  {
    citation: ownFirst,
    fallback: Option.none(),
    id: "handlebars",
    name: "the guide's own override: a module's primary-path wins over its configuration's",
    own: Option.some({
      fallbackPath: Option.none(),
      primaryPath: Option.some("modules/lib/handlebarsV2.min"),
    }),
    primary: Option.some("modules/lib/handlebarsV2.min"),
    primaryConfiguration: Option.some(mathsConfiguration),
    secondaryConfiguration: Option.none(),
  },
  {
    citation: configured,
    fallback: Option.some("modules/graphing-local"),
    id: "exampleGraphing",
    name: "the secondary configuration's paths give the fallback",
    own: Option.none(),
    primary: Option.some("modules/graphing"),
    primaryConfiguration: Option.some(mathsConfiguration),
    secondaryConfiguration: Option.some({ paths: { exampleGraphing: "modules/graphing-local" } }),
  },
  {
    citation: ownFirst,
    fallback: Option.some("modules/own-fallback"),
    id: "exampleGraphing",
    name: "a module that writes a fallback-path alone loads from its own locations, no configuration giving it a primary",
    own: Option.some({
      fallbackPath: Option.some("modules/own-fallback"),
      primaryPath: Option.none(),
    }),
    primary: Option.none(),
    primaryConfiguration: Option.some(mathsConfiguration),
    secondaryConfiguration: Option.some({ paths: { exampleGraphing: "modules/graphing-local" } }),
  },
  {
    citation: configured,
    fallback: Option.some("modules/graphing-local"),
    id: "exampleGraphing",
    name: "a listed module that writes no location loads from its configurations' paths",
    own: Option.some({ fallbackPath: Option.none(), primaryPath: Option.none() }),
    primary: Option.some("modules/graphing"),
    primaryConfiguration: Option.some(mathsConfiguration),
    secondaryConfiguration: Option.some({ paths: { exampleGraphing: "modules/graphing-local" } }),
  },
  {
    citation: configured,
    fallback: Option.none(),
    id: "unknown",
    name: "a module no element and no configuration names has no location",
    own: Option.none(),
    primary: Option.none(),
    primaryConfiguration: Option.some(mathsConfiguration),
    secondaryConfiguration: Option.none(),
  },
  {
    citation: configured,
    fallback: Option.none(),
    id: "toString",
    name: "an id that is a property of every object is no entry of paths",
    own: Option.none(),
    primary: Option.none(),
    primaryConfiguration: Option.some(mathsConfiguration),
    secondaryConfiguration: Option.none(),
  },
  {
    citation: defaultShape,
    fallback: Option.none(),
    id: "tap",
    name: "the default shape: an entry named by module alone loads from the default configuration's paths",
    own: Option.none(),
    primary: Option.some("modules/tap"),
    primaryConfiguration: Option.some({ paths: { tap: "modules/tap" }, waitSeconds: 15 }),
    secondaryConfiguration: Option.none(),
  },
  {
    citation: defaultShape,
    fallback: Option.none(),
    id: "tap",
    name: "the default shape with no default configuration in the package has no location",
    own: Option.none(),
    primary: Option.none(),
    primaryConfiguration: Option.none(),
    secondaryConfiguration: Option.none(),
  },
];
