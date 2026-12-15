/**
 * The admission cases of a portable custom interaction's module locations: one-item packages whose
 * verdicts the QTI 3.0.1 sources decide, each with the words that decide it, which
 * `#qti/import/pci-locations.test.ts` admits.
 *
 * @module
 */
import { createHash } from "node:crypto";
import type { HeldFile } from "#qti/package/read.ts";
import { PackagePath } from "#qti/qti/limits.ts";

/**
 * A module file's text: an AMD module with no dependency.
 */
const moduleText = "define([], function () { return {}; });\n";

/**
 * A PCI's markup, present.
 */
const presentMarkup = "<qti-interaction-markup><div>m</div></qti-interaction-markup>";

/**
 * A one-item package: its item at `itemPath` holding one PCI, and the other files given.
 */
export interface PciPackage {
  readonly files: Readonly<Record<string, string>>;
  readonly itemPath: string;
  readonly pci: string;
}

/**
 * A PCI whose modules child writes `attributes` and holds `modules`, its entry module `entry`, its
 * markup as written, none where it is empty.
 *
 * @param attributes - The `qti-interaction-modules` attributes, as written.
 * @param modules - Its `qti-interaction-module` children, as written.
 * @param markup - The `qti-interaction-markup`, as written, or empty.
 * @returns The PCI.
 */
const pciOf = (attributes: string, modules: string, markup: string): string =>
  `<qti-portable-custom-interaction response-identifier="RESPONSE" custom-interaction-type-identifier="urn:example:demo" module="entry"><qti-interaction-modules${attributes}>${modules}</qti-interaction-modules>${markup}</qti-portable-custom-interaction>`;

/**
 * A PCI that lists no module, writing no `qti-interaction-modules` (whose XSD content model needs
 * at least one module), its entry `entry` and its markup present: its modules are its
 * configurations' alone.
 */
const unlistedPci = `<qti-portable-custom-interaction response-identifier="RESPONSE" custom-interaction-type-identifier="urn:example:demo" module="entry">${presentMarkup}</qti-portable-custom-interaction>`;

/**
 * A package's held entries: its manifest, listing every file, its item, and its files.
 *
 * @param pkg - The package.
 * @returns The entries.
 */
export const entriesOf = ({ files, itemPath, pci }: PciPackage): readonly HeldFile[] => {
  const utf8 = new TextEncoder();
  const listed = [itemPath, ...Object.keys(files)];

  return [
    {
      bytes: utf8.encode(
        `<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="R" type="imsqti_item_xmlv3p0" href="${itemPath}">${listed.map((path) => `<file href="${path}"/>`).join("")}</resource></resources></manifest>`,
      ),
      kind: "manifest",
      path: PackagePath.make("imsmanifest.xml"),
    },
    {
      bytes: utf8.encode(
        `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="pci1" title="P" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-item-body>${pci}</qti-item-body></qti-assessment-item>`,
      ),
      kind: "file",
      path: PackagePath.make(itemPath),
    },
    ...Object.entries(files).map(([path, text]): HeldFile => ({
      bytes: utf8.encode(text),
      kind: "file",
      path: PackagePath.make(path),
    })),
  ];
};

/**
 * One admission case: a package, the rules admission refuses it under (none for accepted), and
 * the words that decide it.
 */
export interface AdmissionCase {
  readonly name: string;
  readonly pkg: PciPackage;
  readonly rules: readonly string[];
  readonly source: string;
}

/**
 * A hosted module's package path, `media/<sha256>.js`.
 */
const hostedModule = `media/${createHash("sha256").update(moduleText, "utf8").digest("hex")}.js`;

/**
 * A path in the content-addressed form whose digest is not the SHA-256 of the bytes put there.
 */
const misnamedModule = `media/${"ab".repeat(32)}.js`;

/**
 * The cases.
 */
export const pciAdmissionCases: readonly AdmissionCase[] = [
  {
    name: "a module file at its primary-path from the package's root, .js assumed, is admitted",
    pkg: {
      files: { "modules/entry.js": moduleText },
      itemPath: "item.xml",
      pci: pciOf(
        "",
        '<qti-interaction-module id="entry" primary-path="modules/entry"/>',
        presentMarkup,
      ),
    },
    rules: [],
    source: "guide §3.7.12.2, appendix D",
  },
  {
    name: "an item in a folder names its module from the package's root, not its own folder",
    pkg: {
      files: { "modules/entry.js": moduleText },
      itemPath: "items/item.xml",
      pci: pciOf(
        "",
        '<qti-interaction-module id="entry" primary-path="modules/entry"/>',
        presentMarkup,
      ),
    },
    rules: [],
    source: "information model §5.77.1; guide §3.7.12.2",
  },
  {
    name: "a module beside the item in its folder is no file the location names",
    pkg: {
      files: { "items/modules/entry.js": moduleText },
      itemPath: "items/item.xml",
      pci: pciOf(
        "",
        '<qti-interaction-module id="entry" primary-path="modules/entry"/>',
        presentMarkup,
      ),
    },
    rules: ["file-exists", "pci-module-location"],
    source: "information model §5.77.1; guide §3.7.12.2",
  },
  {
    name: "an xml:base in scope moves no module location",
    pkg: {
      files: { "modules/entry.js": moduleText },
      itemPath: "item.xml",
      pci: `<div xml:base="sub/">${pciOf("", '<qti-interaction-module id="entry" primary-path="modules/entry"/>', presentMarkup)}</div>`,
    },
    rules: [],
    source: "guide §3.7.12.2, reading `pci-module-locations`",
  },
  {
    name: "a module location naming no file of the package is refused",
    pkg: {
      files: {},
      itemPath: "item.xml",
      pci: pciOf(
        "",
        '<qti-interaction-module id="entry" primary-path="modules/entry"/>',
        presentMarkup,
      ),
    },
    rules: ["file-exists", "pci-module-location"],
    source: "guide §3.7.12.2; IMS Content Packaging 1.2, InterchangePackage (d)",
  },
  {
    name: "the portable form, an https primary-path for each module, is refused: no module loads from outside the package",
    pkg: {
      files: {},
      itemPath: "item.xml",
      pci: pciOf(
        "",
        '<qti-interaction-module id="entry" primary-path="https://pci.example.org/v1/entry"/><qti-interaction-module id="lwai-shared-pci-chunks" primary-path="https://pci.example.org/v1/lwai-shared-pci-chunks"/>',
        presentMarkup,
      ),
    },
    rules: ["pci-module-location", "media-external"],
    source: 'guide §3.7.12.2 ("MAY apply security rules"); Bjorn\'s ruling of 2026-12-15',
  },
  {
    name: "an http module location is refused",
    pkg: {
      files: {},
      itemPath: "item.xml",
      pci: pciOf(
        "",
        '<qti-interaction-module id="entry" primary-path="http://pci.example.org/entry"/>',
        presentMarkup,
      ),
    },
    rules: ["pci-module-location", "media-external"],
    source: "guide §3.7.12.2; Bjorn's ruling of 2026-12-15",
  },
  {
    name: "a hosted module named by its package path media/<sha256>.js is a file of the package",
    pkg: {
      files: { [hostedModule]: moduleText },
      itemPath: "item.xml",
      pci: pciOf(
        "",
        `<qti-interaction-module id="entry" primary-path="${hostedModule.slice(0, -3)}"/>`,
        presentMarkup,
      ),
    },
    rules: [],
    source: "guide appendix D; Bjorn's ruling of 2026-12-15",
  },
  {
    name: "a listed module with no location of its own is admitted, its configurations' paths locating it",
    pkg: {
      files: {
        "modules/entry.js": moduleText,
        "modules/module_resolution.js": '{ "paths": { "entry": "modules/entry" } }',
      },
      itemPath: "item.xml",
      pci: pciOf("", '<qti-interaction-module id="entry"/>', presentMarkup),
    },
    rules: [],
    source: "guide §3.7.12.2, §3.7.12.4",
  },
  {
    name: "a configuration in the package is admitted",
    pkg: {
      files: { "modules/config.json": '{ "waitSeconds": 3 }', "modules/entry.js": moduleText },
      itemPath: "item.xml",
      pci: pciOf(
        ' primary-configuration="modules/config.json"',
        '<qti-interaction-module id="entry" primary-path="modules/entry"/>',
        presentMarkup,
      ),
    },
    rules: [],
    source: "information model §5.77.1",
  },
  {
    name: "a relative configuration that is no file of the package is refused",
    pkg: {
      files: { "modules/entry.js": moduleText },
      itemPath: "item.xml",
      pci: pciOf(
        ' primary-configuration="modules/config.json"',
        '<qti-interaction-module id="entry" primary-path="modules/entry"/>',
        presentMarkup,
      ),
    },
    rules: ["file-exists", "pci-configuration-location"],
    source: "information model §5.77.1",
  },
  {
    name: "a PCI with no qti-interaction-markup is refused: the XSD requires exactly one",
    pkg: {
      files: { "modules/entry.js": moduleText },
      itemPath: "item.xml",
      pci: pciOf("", '<qti-interaction-module id="entry" primary-path="modules/entry"/>', ""),
    },
    rules: ["child-set"],
    source: "ASI XSD, PortableCustomInteraction.Type: qti-interaction-markup minOccurs 1",
  },
  {
    name: "a listed module with no location, which no configuration maps, has no location and is refused",
    pkg: {
      files: {},
      itemPath: "item.xml",
      pci: pciOf("", '<qti-interaction-module id="entry"/>', presentMarkup),
    },
    rules: ["pci-module-location"],
    source: "guide §3.7.12.4: the module MUST be one the module resolution configuration defines",
  },
  {
    name: "an entry its default configuration maps, listed nowhere, is admitted",
    pkg: {
      files: {
        "modules/entry.js": moduleText,
        "modules/module_resolution.js": '{ "paths": { "entry": "modules/entry" } }',
      },
      itemPath: "item.xml",
      pci: unlistedPci,
    },
    rules: [],
    source: "guide §3.7.12.1, §3.7.12.4",
  },
  {
    name: "an AMD dependency the configuration maps to a file the package lacks is refused",
    pkg: {
      files: {
        "modules/entry.js": moduleText,
        "modules/module_resolution.js":
          '{ "paths": { "entry": "modules/entry", "lwai-shared-pci-chunks": "modules/lwai-shared-pci-chunks" } }',
      },
      itemPath: "item.xml",
      pci: unlistedPci,
    },
    rules: ["pci-module-location"],
    source: "guide §3.7.12.2: a relative location is a QTI content package relative path",
  },
  {
    name: "a configuration's https path is refused: no module loads from outside the package",
    pkg: {
      files: {
        "modules/module_resolution.js":
          '{ "paths": { "entry": "https://pci.example.org/modules/entry" } }',
      },
      itemPath: "item.xml",
      pci: unlistedPci,
    },
    rules: ["pci-module-location"],
    source: 'guide §3.7.12.2 ("MAY apply security rules"); Bjorn\'s ruling of 2026-12-15',
  },
  {
    name: "a written configuration that is no JSON configuration is refused",
    pkg: {
      files: {
        "modules/config.json": "define({ paths: {} });",
        "modules/entry.js": moduleText,
      },
      itemPath: "item.xml",
      pci: pciOf(
        ' primary-configuration="modules/config.json"',
        '<qti-interaction-module id="entry" primary-path="modules/entry"/>',
        presentMarkup,
      ),
    },
    rules: ["pci-configuration-location"],
    source: 'guide §3.7.12.2: "This config file is a JSON document"',
  },
  {
    name: "the default shape with no default configuration in the package is refused: no configuration defines its entry, which has no location",
    pkg: {
      files: { "modules/entry.js": moduleText },
      itemPath: "item.xml",
      pci: unlistedPci,
    },
    rules: ["pci-entry-module", "pci-module-location"],
    source: "information model §5.106.2, §5.77.1, §5.77.3; guide §3.7.12.4",
  },
  {
    name: "a module whose primary-path names a package file and whose fallback-path names none is refused: every location it may select must be a file",
    pkg: {
      files: { "modules/entry.js": moduleText },
      itemPath: "item.xml",
      pci: pciOf(
        "",
        '<qti-interaction-module id="entry" primary-path="modules/entry" fallback-path="modules/entry-fallback"/>',
        presentMarkup,
      ),
    },
    rules: ["file-exists", "pci-module-location"],
    source: "information model §7.17.3: the fallback location is loaded if the primary can't be",
  },
  {
    name: "a module whose primary-path and fallback-path both name package files is admitted",
    pkg: {
      files: { "modules/entry-fallback.js": moduleText, "modules/entry.js": moduleText },
      itemPath: "item.xml",
      pci: pciOf(
        "",
        '<qti-interaction-module id="entry" primary-path="modules/entry" fallback-path="modules/entry-fallback"/>',
        presentMarkup,
      ),
    },
    rules: [],
    source: "information model §7.17.2, §7.17.3",
  },
  {
    name: "a hosted module whose name is not the SHA-256 of its bytes is refused",
    pkg: {
      files: { [misnamedModule]: moduleText },
      itemPath: "item.xml",
      pci: pciOf(
        "",
        `<qti-interaction-module id="entry" primary-path="${misnamedModule.slice(0, -3)}"/>`,
        presentMarkup,
      ),
    },
    rules: ["media-digest-name"],
    source:
      "the one content-addressed media form, media/<sha256>.<ext>: its name is its bytes' digest",
  },
];
