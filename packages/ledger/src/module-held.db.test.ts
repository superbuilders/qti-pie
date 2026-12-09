/**
 * "Module held" on the run's result database (the result composition,
 * `#ledger/test/result-level.ts`, which the ledger's global setup installs,
 * `#ledger/test/result-install.ts`): a package whose items' portable custom interactions name
 * modules it holds as files the delivery serves is published, and every module of each of its
 * items' PCIs is routed to the address of its file by the delivery's own routing (`pciFactsOf`,
 * `#ledger/served-item.ts`); a package whose item's PCI names a module the delivery could not serve
 * is refused, naming the laws that refuse it.
 *
 * The oracle is {@link verdictOf} and {@link fallbackWaitOf}, written from the sources apart from
 * the code: QTI 3.0.1 makes a PCI's `module` "the Module Id which would be passed at runtime to the
 * PCI API to dynamically load the Javascript module" (information model §5.106.2, which makes the
 * modules child mandatory where `module` is omitted) and a `qti-interaction-module`'s
 * `primary-path` and `fallback-path` its two locations (§7.17.2, §7.17.3), both attributes and its
 * `id` read collapsed, as the XSD types them (reading `typed-value-whitespace`); a location without
 * a protocol is "a QTI content package relative path" with `.js` assumed (implementation guide
 * §3.7.12.2), read as reading `pci-module-locations` reads it, its query and fragment apart and its
 * path percent-decoded; and the guide lets the delivery engine "apply security rules to the URLs
 * from which it will load Javascript files" (§3.7.12.2). This delivery loads modules from the files
 * an item names that its media policy serves, so the owner's rule (edullm-bd, 2026-11-25) is: an
 * item is published only where each of its PCIs writes `module`, lists that module among its
 * `qti-interaction-module`s by its `id`, and every module it lists has a location in the package
 * whose file the media policy serves, from which alone the delivery loads it, and every
 * configuration it writes, primary or secondary (§5.77.1–2), is such a file too, read for no
 * location, the primary one for the wait before a module's fallback and each for its validity
 * (readings `pci-configuration-waits` and `pci-wait-before-fallback`); a PCI of a stimulus is never
 * run, so it is not held; and a location in the package names a file the package holds (pantry's
 * "File exists", IMS Content Packaging 1.2, InterchangePackage (d)).
 *
 * Each case is a package of its own, drawn by {@link drawnCase}, or, where the search's steering
 * aims at a situation still unreached, by {@link waitingCase} or {@link namelessCase}: an item of
 * one or two PCIs under the K–2 forms' names (Bjorn's hard cutover: type identifier
 * `urn:fdc:alpha.school:2026:<name>`, module id `<name>`, file `modules/<name>.js`), each writing
 * or leaving out every part the rule reads, published through the suite's login under a name of
 * this run's own and of the case's, since a package is closed and never published twice. The media
 * policy is the player's, pantry's `extensionMediaTypes`, which lists `js` and no `json`, so a
 * configuration in a `.json` file is withheld.
 */
import { createHash, randomBytes } from "node:crypto";
import type * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { aimed, explore } from "@bjornpagen/testing/explore";
import { required } from "@bjornpagen/testing/features";
import { boolean, constant, int, map, oneOf, weighted } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { notesOnly } from "@bjornpagen/testing/sense";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, layer } from "@effect/vitest";
import type { PciModuleRoute, PrimaryWait } from "@qti-pie/plate";
import { framePage } from "@qti-pie/plate/ui/pci-frame";
import { Digest as DigestService } from "effect/crypto";
import { readPackage } from "@qti-pie/pantry/import/read.ts";
import { MediaStore, memoryMediaStore } from "@qti-pie/pantry/package/media.ts";
import { extensionMediaTypes } from "@qti-pie/pantry/qti/media-policy.ts";
import { Array as Arr, Duration, Effect, FileSystem, Formatter, Option, Result } from "effect";
import { openServedItem, pciFactsOf } from "#ledger/served-item.ts";
import { publishedOf, suiteLayerOf, SuiteLogin } from "#ledger/test/result-suite.ts";
import { StoredName } from "@qti-pie/pantry/qti/limits.ts";
import { PackageLocation } from "@qti-pie/pantry/package/read.ts";
import { previewSeed } from "@qti-pie/plate";

/**
 * This run's own token, in every package name it publishes under, so no run meets a package an
 * earlier run stored.
 */
const run = randomBytes(6).toString("hex");

/**
 * The item's path in each case's package.
 */
const ITEM = "items/pci.xml";

/**
 * The stimulus's path, where a case holds one.
 */
const STIMULUS = "items/stimulus.xml";

/**
 * A location outside the package: a CDN's, which this delivery never loads.
 */
const remote = (name: string) => `https://cdn.example.org/modules/${name}.js`;

/**
 * A module of the K–2 forms: its type identifier, its module id and its file in the package.
 */
const moduleOf = (name: "count-placements" | "mark-objects" | "build-with-blocks") => ({
  file: `modules/${name}.js`,
  id: name,
  type: `urn:fdc:alpha.school:2026:${name}`,
});

/**
 * A module of the K–2 forms.
 */
type Module = ReturnType<typeof moduleOf>;

const counter = moduleOf("count-placements");

const marks = moduleOf("mark-objects");

const blocks = moduleOf("build-with-blocks");

/**
 * The three modules, each a file of a case's package where the case holds it.
 */
const modules = [counter, marks, blocks] as const;

/**
 * The modules a PCI at its place in the item names: the one it runs, a library module it may list
 * beside it, and the third, which it never lists. The second PCI runs the first's library module,
 * and its third is the first's own, so a second PCI that names its third names a module only the
 * first lists.
 *
 * @param at The PCI's place in its item.
 * @returns Its modules.
 */
const modulesAt = (at: 0 | 1) =>
  at === 0
    ? { another: blocks, library: marks, own: counter }
    : { another: counter, library: blocks, own: marks };

/**
 * The wait before a fallback no primary configuration states (the implementation guide §3.7.12.2,
 * readings `pci-configuration-waits` and `pci-wait-before-fallback`): 7 seconds.
 */
const defaultWaitSeconds = 7;

/**
 * How a location in the package writes its module's file: the `.js` it writes, as written or with
 * its dot percent-encoded (RFC 3986 §2.1: `%2E` is `.`), or none, which reading
 * `pci-module-locations` assumes; and whether a query and a fragment follow it, neither part of the
 * file (reading `pci-module-locations`).
 */
interface Spelling {
  readonly js: Option.Option<{ readonly encoded: boolean }>;
  readonly query: boolean;
  readonly fragment: boolean;
}

/**
 * A module's location as a PCI writes it: outside the package, a CDN's, or in the package, spelled
 * one way.
 */
type Location = Readonly<{ kind: "remote" }> | Readonly<{ kind: "package"; spelling: Spelling }>;

/**
 * One `qti-interaction-module` a PCI lists: the module, whether its `id` is written with outer
 * whitespace, and each location it writes.
 */
interface Listing {
  readonly listed: Module;
  readonly padded: boolean;
  readonly primary: Option.Option<Location>;
  readonly fallback: Option.Option<Location>;
}

/**
 * A configuration a PCI's modules child writes, `primary-configuration` or
 * `secondary-configuration` (information model §5.77.1–2): outside the package, empty, or a path in
 * the package, of a `.json` file, an extension the media policy withholds, or a `.js` one, which
 * the package holds or lacks, stating a wait or none and mapping the PCI's module to its third's
 * file or not.
 */
type Configuration =
  | Readonly<{ kind: "remote" }>
  | Readonly<{ kind: "empty" }>
  | Readonly<{
      kind: "package";
      withheld: boolean;
      held: boolean;
      waitSeconds: Option.Option<number>;
      mapsElsewhere: boolean;
    }>;

/**
 * The two configurations a PCI's modules child may write, each by its attribute's name with the
 * stem of its file: `modules/cfg-<place>` for the primary, `modules/fallback-cfg-<place>` for the
 * secondary.
 */
const configurationStems = {
  "primary-configuration": "cfg",
  "secondary-configuration": "fallback-cfg",
} as const;

/**
 * A configuration attribute of a PCI's modules child.
 */
type ConfigurationName = keyof typeof configurationStems;

/**
 * The `module` a PCI writes: its own module's id or its third's, with outer whitespace or not.
 */
interface Written {
  readonly another: boolean;
  readonly padded: boolean;
}

/**
 * A PCI of a case's item: its place, the `module` it writes where it writes one, its own module's
 * listing and a library module's where it lists them, and its modules child's primary and secondary
 * configuration where it writes each, which it writes only beside a listing (the XSD's
 * InteractionModulesDType holds one module at least).
 */
interface DrawnPci {
  readonly at: 0 | 1;
  readonly written: Option.Option<Written>;
  readonly entry: Option.Option<Listing>;
  readonly library: Option.Option<Listing>;
  readonly primary: Option.Option<Configuration>;
  readonly secondary: Option.Option<Configuration>;
}

/**
 * A case: its item's PCIs, one or two; whether the item refers to a stimulus, whose one PCI, of
 * build-with-blocks, is located only outside the package; which modules' files the package holds;
 * and whether it holds the default configuration, `modules/module_resolution.js`, mapping every
 * module to its file at the default wait.
 */
interface DrawnCase {
  readonly pcis: Arr.NonEmptyReadonlyArray<DrawnPci>;
  readonly stimulus: boolean;
  readonly held: Readonly<Record<Module["id"], boolean>>;
  readonly defaultConfiguration: boolean;
}

/**
 * The laws a refusal names.
 */
type LawName = "Module held" | "File exists" | "PCI module source";

/**
 * What the rule expects of a case's publish: accepted, its item's PCIs each routed to its module's
 * file, or refused, breaking these laws. A refusal names the laws of the first PostgreSQL object
 * that refused the write (grizzle's `BrokenLaws`), so it names at least one of them: a case that
 * breaks one law is refused naming exactly it, and one that breaks two laws over different
 * relations, one or both. The test holds each refusal to the laws its case breaks, stricter than
 * grizzle's `some`, which may name a law of the same object the row did not break.
 */
type Expected =
  | Readonly<{ kind: "accepted" }>
  | Readonly<{ kind: "refused"; laws: readonly LawName[] }>;

const accepted: Expected = { kind: "accepted" };

const refused = (laws: readonly LawName[]): Expected => ({ kind: "refused", laws });

/**
 * True five draws in six, shrinking toward true: a part of a case the rule holds, which a draw
 * breaks now and then.
 */
const mostly: Gen<boolean> = weighted([
  [5, constant(true)],
  [1, constant(false)],
]);

/**
 * A value of `generator` five draws in six, else none, shrinking toward the value.
 *
 * @param generator The value's generator.
 * @returns The generator of the value or none.
 */
const mostlySome = <A>(generator: Gen<A>): Gen<Option.Option<A>> =>
  weighted<Option.Option<A>>([
    [5, map(generator, Option.some)],
    [1, constant(Option.none())],
  ]);

/**
 * A value of `generator` one draw in three, else none, shrinking toward none: a part a case may
 * hold beside the ones every case reads.
 *
 * @param generator The value's generator.
 * @returns The generator of none or the value.
 */
const sometimes = <A>(generator: Gen<A>): Gen<Option.Option<A>> =>
  weighted<Option.Option<A>>([
    [2, constant(Option.none())],
    [1, map(generator, Option.some)],
  ]);

/**
 * A spelling of a module's file in the package, each of reading `pci-module-locations`'s parts
 * written or not.
 */
const spelling: Gen<Spelling> = (source) => ({
  fragment: source.draw(boolean),
  js: source.draw(mostlySome(map(boolean, (encoded) => ({ encoded })))),
  query: source.draw(boolean),
});

/**
 * A location in the package, spelled one way.
 */
const packageLocation: Gen<Location> = map(
  spelling,
  (each) => ({ kind: "package", spelling: each }) as const,
);

/**
 * A module's location: in the package three draws in four, else a CDN's.
 */
const location: Gen<Location> = weighted<Location>([
  [3, packageLocation],
  [1, constant({ kind: "remote" } as const)],
]);

/**
 * A listing of a module: its `id` padded or not, and each of its two locations written or not, so
 * one in 36 writes neither, a module only a configuration file would resolve (§5.77.3).
 *
 * @param listed The module listed.
 * @returns The listing's generator.
 */
const listingOf =
  (listed: Module): Gen<Listing> =>
  (source) => ({
    fallback: source.draw(mostlySome(location)),
    listed,
    padded: source.draw(boolean),
    primary: source.draw(mostlySome(location)),
  });

/**
 * A wait a configuration states (reading `pci-configuration-waits`): one a timer holds, from 0, no
 * timeout, to a minute, or one past the longest a browser's timer holds (2,147,483.647 seconds,
 * HTML's `setTimeout` delay as a WebIDL `long` of milliseconds), which the frame holds as no
 * limit.
 */
const waitSeconds: Gen<number> = oneOf([int(0, 60), int(2_147_484, 1_000_000_000)]);

/**
 * A configuration: in the package six draws in eight, else outside it or empty.
 */
const configuration: Gen<Configuration> = weighted<Configuration>([
  [
    6,
    (source) => ({
      held: source.draw(mostly),
      kind: "package",
      mapsElsewhere: source.draw(boolean),
      waitSeconds: source.draw(mostlySome(waitSeconds)),
      withheld: !source.draw(mostly),
    }),
  ],
  [1, constant({ kind: "remote" })],
  [1, constant({ kind: "empty" })],
]);

/**
 * A PCI at its place: the `module` it writes, its own module's listing, a library module's, and
 * each configuration where it lists a module.
 *
 * @param at Its place in the item.
 * @returns The PCI's generator.
 */
const pciAt =
  (at: 0 | 1): Gen<DrawnPci> =>
  (source) => {
    const { library, own } = modulesAt(at);
    const entry = source.draw(mostlySome(listingOf(own)));
    const listed = source.draw(sometimes(listingOf(library)));
    const lists = Option.isSome(entry) || Option.isSome(listed);

    return {
      at,
      entry,
      library: listed,
      primary: lists ? source.draw(sometimes(configuration)) : Option.none(),
      secondary: lists ? source.draw(sometimes(configuration)) : Option.none(),
      written: source.draw(
        mostlySome((each): Written => ({
          another: !each.draw(mostly),
          padded: each.draw(boolean),
        })),
      ),
    };
  };

/**
 * A case: one PCI or two, a stimulus or none, each module's file held or lacked, and the default
 * configuration held or not.
 */
const drawnCase: Gen<DrawnCase> = (source) => ({
  defaultConfiguration: source.draw(boolean),
  held: {
    "build-with-blocks": source.draw(mostly),
    "count-placements": source.draw(mostly),
    "mark-objects": source.draw(mostly),
  },
  pcis: source.draw(boolean)
    ? [source.draw(pciAt(0)), source.draw(pciAt(1))]
    : [source.draw(pciAt(0))],
  stimulus: source.draw(boolean),
});

/**
 * A configuration the delivery serves: a `.js` file the package holds, stating the wait `stated`
 * draws, and mapping the PCI's module to its third's file or not.
 *
 * @param stated The generator of the wait it states, or none.
 * @returns The configuration's generator.
 */
const servedConfigurationOf =
  (stated: Gen<Option.Option<number>>): Gen<Configuration> =>
  (source) => ({
    held: true,
    kind: "package",
    mapsElsewhere: source.draw(boolean),
    waitSeconds: source.draw(stated),
    withheld: false,
  });

/**
 * A PCI at its place that holds: it writes `module` naming its own module, padded or not, and lists
 * it with a location in the package as its fallback; lists a library module or not, with a location
 * in the package as its primary; and writes the primary configuration `primary` draws and a served
 * secondary configuration or none.
 *
 * @param at Its place in the item.
 * @param primary The generator of its primary configuration, a served one or none.
 * @returns The PCI's generator.
 */
const heldPciAt =
  (at: 0 | 1, primary: Gen<Option.Option<Configuration>>): Gen<DrawnPci> =>
  (source) => {
    const { library, own } = modulesAt(at);

    return {
      at,
      entry: Option.some({
        fallback: Option.some(source.draw(packageLocation)),
        listed: own,
        padded: source.draw(boolean),
        primary: source.draw(mostlySome(location)),
      }),
      library: source.draw(
        sometimes((each): Listing => ({
          fallback: each.draw(mostlySome(location)),
          listed: library,
          padded: each.draw(boolean),
          primary: Option.some(each.draw(packageLocation)),
        })),
      ),
      primary: source.draw(primary),
      secondary: source.draw(sometimes(servedConfigurationOf(mostlySome(waitSeconds)))),
      written: Option.some({ another: false, padded: source.draw(boolean) }),
    };
  };

/**
 * A served primary configuration that states a wait.
 */
const statingPrimary: Gen<Option.Option<Configuration>> = map(
  servedConfigurationOf(map(waitSeconds, Option.some)),
  Option.some,
);

/**
 * The first PCI of a case aimed at a wait: it holds ({@link heldPciAt}), writes a served primary
 * configuration that states a wait, and lists its own module with a location in the package as its
 * primary as well as its fallback, since only a route with a primary and a fallback after it waits
 * ({@link fallbackWaitOf}).
 */
const waitingPci: Gen<DrawnPci> = (source) => {
  const pci = source.draw(heldPciAt(0, statingPrimary));
  const primary = source.draw(packageLocation);

  return {
    ...pci,
    entry: Option.map(pci.entry, (listing) => ({ ...listing, primary: Option.some(primary) })),
  };
};

/**
 * A case aimed at a published PCI whose fallback waits as its primary configuration states: every
 * module's file held and every PCI holding ({@link heldPciAt}), the first the {@link waitingPci}, a
 * second, where the case draws one, a served primary configuration or none; a stimulus or none,
 * and the default configuration held or not.
 */
const waitingCase: Gen<DrawnCase> = (source) => ({
  defaultConfiguration: source.draw(boolean),
  held: { "build-with-blocks": true, "count-placements": true, "mark-objects": true },
  pcis: source.draw(boolean)
    ? [
        source.draw(waitingPci),
        source.draw(heldPciAt(1, sometimes(servedConfigurationOf(mostlySome(waitSeconds))))),
      ]
    : [source.draw(waitingPci)],
  stimulus: source.draw(boolean),
});

/**
 * A case aimed at a PCI naming its module in neither form: its first PCI writes no `module` and
 * lists no module, so writes no configuration either; the rest as {@link drawnCase} draws it.
 */
const namelessCase: Gen<DrawnCase> = map(drawnCase, (c) => ({
  ...c,
  pcis: Arr.modifyHeadNonEmpty(c.pcis, (pci) => ({
    ...pci,
    entry: Option.none(),
    library: Option.none(),
    primary: Option.none(),
    secondary: Option.none(),
    written: Option.none(),
  })),
}));

/**
 * Each listing a PCI writes: its own module's, then a library module's.
 *
 * @param pci The PCI.
 * @returns Its listings.
 */
const listingsOf = (pci: DrawnPci): readonly Listing[] => [
  ...Option.toArray(pci.entry),
  ...Option.toArray(pci.library),
];

/**
 * Each location a listing writes: its primary path, then its fallback path.
 *
 * @param listing The listing.
 * @returns Its locations.
 */
const locationsOf = (listing: Listing): readonly Location[] => [
  ...Option.toArray(listing.primary),
  ...Option.toArray(listing.fallback),
];

/**
 * Each configuration a PCI writes, by its attribute's name: its primary, then its secondary.
 *
 * @param pci The PCI.
 * @returns Its configurations.
 */
const configurationsOf = (
  pci: DrawnPci,
): readonly (readonly [ConfigurationName, Configuration])[] => [
  ...Option.toArray(
    Option.map(pci.primary, (written) => ["primary-configuration", written] as const),
  ),
  ...Option.toArray(
    Option.map(pci.secondary, (written) => ["secondary-configuration", written] as const),
  ),
];

/**
 * A location's text: a CDN's URL for its module, or its module's path in the package as its
 * spelling writes it.
 *
 * @param located The module it locates.
 * @param at The location.
 * @returns Its text.
 */
const locationText = (located: Module, at: Location): string =>
  at.kind === "remote"
    ? remote(located.id)
    : `modules/${located.id}${Option.match(at.spelling.js, {
        onNone: () => "",
        onSome: ({ encoded }) => (encoded ? "%2Ejs" : ".js"),
      })}${at.spelling.query ? "?v=1" : ""}${at.spelling.fragment ? "#v1" : ""}`;

/**
 * The text of a configuration a PCI writes: a CDN's URL, nothing, or its path in the package, its
 * attribute's stem and the PCI's place, `.json` or `.js`.
 *
 * @param pci The PCI.
 * @param name The configuration's attribute.
 * @param written The configuration.
 * @returns The text.
 */
const configurationText = (
  pci: DrawnPci,
  name: ConfigurationName,
  written: Configuration,
): string => {
  switch (written.kind) {
    case "remote": {
      return remote(configurationStems[name]);
    }
    case "empty": {
      return "";
    }
    case "package": {
      return `modules/${configurationStems[name]}-${String(pci.at)}.${written.withheld ? "json" : "js"}`;
    }
  }
};

/**
 * A module's script: an AMD module that registers its type identifier, as a PCI module does
 * (implementation guide §3.7.12).
 *
 * @param type The type identifier it registers.
 * @returns The script.
 */
const moduleScript = (type: string) =>
  `define(["qtiCustomInteractionContext"], function (context) { context.register({ typeIdentifier: "${type}", getInstance: function () {} }); });\n`;

/**
 * The default primary configuration (implementation guide §3.7.12.2, the XSD's default of
 * `primary-configuration`), mapping each module id to its file, at the default wait.
 */
const defaultConfiguration = [
  "modules/module_resolution.js",
  JSON.stringify({
    paths: Object.fromEntries(modules.map(({ id }) => [id, `modules/${id}`])),
    waitSeconds: defaultWaitSeconds,
  }),
] as const;

/**
 * The text of a configuration file in the package: a JSON object mapping the PCI's module to its
 * third's file where it maps it, and stating its wait where it states one.
 *
 * @param pci The PCI that writes it.
 * @param written The configuration.
 * @returns The file's text.
 */
const configurationFileText = (
  pci: DrawnPci,
  written: Readonly<{ waitSeconds: Option.Option<number>; mapsElsewhere: boolean }>,
) =>
  JSON.stringify(
    Object.fromEntries([
      ...(written.mapsElsewhere
        ? [
            [
              "paths",
              { [modulesAt(pci.at).own.id]: `modules/${modulesAt(pci.at).another.id}` },
            ] as const,
          ]
        : []),
      ...Option.toArray(
        written.waitSeconds.pipe(Option.map((stated) => ["waitSeconds", stated] as const)),
      ),
    ]),
  );

/**
 * The files a case's package holds beside its documents, by path with their text: each module's
 * it holds, the default configuration where it holds it, and each configuration in the package a
 * PCI writes that it holds.
 *
 * @param c The case.
 * @returns The files.
 */
const filesOf = (c: DrawnCase): readonly (readonly [string, string])[] => [
  ...modules
    .filter(({ id }) => c.held[id])
    .map(({ file, type }) => [file, moduleScript(type)] as const),
  ...(c.defaultConfiguration ? [defaultConfiguration] : []),
  ...c.pcis.flatMap((pci) =>
    configurationsOf(pci).flatMap(([name, written]) =>
      written.kind === "package" && written.held
        ? [[configurationText(pci, name, written), configurationFileText(pci, written)] as const]
        : [],
    ),
  ),
];

/**
 * The file a location names in the package, none for one outside it: by reading
 * `pci-module-locations` every spelling names its module's file, its query and fragment no part of
 * it, its path percent-decoded, `.js` assumed where it writes none.
 *
 * @param listing The listing that writes it.
 * @param at The location.
 * @returns The file.
 */
const fileOfLocation = (listing: Listing, at: Location): Option.Option<string> =>
  at.kind === "package" ? Option.some(listing.listed.file) : Option.none();

/**
 * The file a configuration a PCI writes names in the package: none for one outside it, and none for
 * an empty one, a valid xs:anyURI that names no file the item's media is served as (reading
 * `pci-configuration-waits`).
 *
 * @param pci The PCI.
 * @param name The configuration's attribute.
 * @param written The configuration.
 * @returns The file.
 */
const fileOfConfiguration = (
  pci: DrawnPci,
  name: ConfigurationName,
  written: Configuration,
): Option.Option<string> =>
  written.kind === "package" ? Option.some(configurationText(pci, name, written)) : Option.none();

/**
 * Whether a PCI names its module in neither form: it writes no `module` and lists no module, so it
 * breaks "PCI module source" (information model §5.106.2: "if omitted then the modules child
 * element is mandatory", reading `pci-module-naming`).
 *
 * @param pci The PCI.
 * @returns Whether it names none.
 */
const namesNoModule = (pci: DrawnPci) => Option.isNone(pci.written) && listingsOf(pci).length === 0;

/**
 * The files of a case's package the delivery serves: those the package holds whose extension the
 * player's media policy lists (pantry's `extensionMediaTypes` and `ServedFile`), `js` and never
 * `json`.
 *
 * @param c The case.
 * @returns Whether a file is served.
 */
const servedIn = (c: DrawnCase) => {
  const holding = new Set(filesOf(c).map(([file]) => file));

  return (file: string) =>
    holding.has(file) && Object.hasOwn(extensionMediaTypes, file.slice(file.lastIndexOf(".") + 1));
};

/**
 * Whether a PCI holds but for its secondary configuration: it writes `module` naming its own module
 * (information model §5.106.2; a PCI that writes none, or names a module only another PCI of the
 * item lists, does not, since each PCI's own modules child lists what it loads), lists that module,
 * the two NCNames read collapsed (reading `typed-value-whitespace`), every module it lists has a
 * location whose file is served (a CDN's primary beside a package's fallback holds by the fallback,
 * §3.7.12.1; a module listed with no path, which only a configuration file would resolve, does not,
 * §5.77.3), and the primary configuration it writes, where it writes one, is a served file (reading
 * `pci-configuration-waits`: one outside the package, of an extension the policy withholds, or
 * empty, is not).
 *
 * @param pci The PCI.
 * @param served Whether a file of its case's package is served.
 * @returns Whether it holds but for its secondary configuration.
 */
const holdsBesideSecondary = (pci: DrawnPci, served: (file: string) => boolean) =>
  Option.exists(pci.written, ({ another }) => !another) &&
  Option.isSome(pci.entry) &&
  listingsOf(pci).every((listing) =>
    locationsOf(listing).some((at) => Option.exists(fileOfLocation(listing, at), served)),
  ) &&
  Option.match(pci.primary, {
    onNone: () => true,
    onSome: (written) =>
      Option.exists(fileOfConfiguration(pci, "primary-configuration", written), served),
  });

/**
 * Whether the secondary configuration a PCI writes, where it writes one, is a served file: the law
 * holds it as it holds the primary (§5.77.2), the delivery reading it for its validity alone.
 *
 * @param pci The PCI.
 * @param served Whether a file of its case's package is served.
 * @returns Whether its secondary configuration is held.
 */
const servesSecondary = (pci: DrawnPci, served: (file: string) => boolean) =>
  Option.match(pci.secondary, {
    onNone: () => true,
    onSome: (written) =>
      Option.exists(fileOfConfiguration(pci, "secondary-configuration", written), served),
  });

/**
 * What the owner's rule (in the module's header) expects of a case's publish. An item's PCI holds
 * where it holds beside its secondary configuration ({@link holdsBesideSecondary}) and its
 * secondary configuration, where it writes one, is served too ({@link servesSecondary}). A
 * stimulus's PCI is never run, so it is not held. An item is published where each of its PCIs
 * holds; else it is refused under "Module held", under "File exists" too where a location or a
 * configuration in the package names a file the package lacks (IMS Content Packaging 1.2,
 * InterchangePackage (d)), and under "PCI module source" too where a PCI writes no `module` and
 * lists no module, so names its module in neither form (§5.106.2).
 *
 * @param c The case.
 * @returns What its publish must do.
 */
const verdictOf = (c: DrawnCase): Expected => {
  const served = servedIn(c);
  const holding = new Set(filesOf(c).map(([file]) => file));
  const lacked = (file: string) => !holding.has(file);
  const lacks = (pci: DrawnPci) =>
    listingsOf(pci).some((listing) =>
      locationsOf(listing).some((at) => Option.exists(fileOfLocation(listing, at), lacked)),
    ) ||
    configurationsOf(pci).some(([name, written]) =>
      Option.exists(fileOfConfiguration(pci, name, written), lacked),
    );

  if (c.pcis.every((pci) => holdsBesideSecondary(pci, served) && servesSecondary(pci, served))) {
    return accepted;
  }

  const breaks: readonly (readonly [LawName, boolean])[] = [
    ["Module held", true],
    ["File exists", c.pcis.some(lacks)],
    ["PCI module source", c.pcis.some(namesNoModule)],
  ];

  return refused(breaks.filter(([, broken]) => broken).map(([law]) => law));
};

/**
 * The wait a held PCI's own module's primary location stated before its fallback loads (plate's R3,
 * reading `pci-wait-before-fallback`): only a route with a primary and a fallback after it holds
 * one, and it has both exactly where its listing's `primary-path` and `fallback-path` are each in
 * the package, since one outside it is dropped (plate's R5) and one in it names the module's file,
 * which a published PCI's package serves. That wait is the primary configuration's `waitSeconds`
 * where the PCI writes one stating it, and 7 seconds where it states none or the PCI writes none
 * (the default configuration, which a case may hold, states 7 too; plate's R2 and R3); a
 * `waitSeconds` of 0 is no timeout (§3.7.12.2), no wait. The secondary configuration times
 * nothing, whatever it states, and a configuration's `paths` route nothing: the module loads from
 * its own locations alone, the delivery's security rule (implementation guide §3.7.12.2).
 *
 * @param pci The PCI.
 * @returns The wait its module's primary holds before its fallback, none where its route has not
 *   both.
 */
const fallbackWaitOf = (pci: DrawnPci): Option.Option<PrimaryWait> =>
  pci.entry.pipe(
    Option.filter(
      (listing) =>
        Option.exists(listing.primary, (at) => at.kind === "package") &&
        Option.exists(listing.fallback, (at) => at.kind === "package"),
    ),
    Option.map((): PrimaryWait => {
      const seconds = pci.primary.pipe(
        Option.flatMap((written) =>
          written.kind === "package" ? written.waitSeconds : Option.none(),
        ),
        Option.getOrElse(() => defaultWaitSeconds),
      );

      return seconds === 0 ? { kind: "none" } : { kind: "seconds", seconds };
    }),
  );

/**
 * The locations a served route names, at least one, in the order the frame tries them.
 *
 * @param route The route.
 * @returns Its locations.
 */
const routedLocationsOf = (route: PciModuleRoute): readonly string[] => {
  switch (route.kind) {
    case "primary": {
      return [route.primary];
    }
    case "fallback": {
      return [route.fallback];
    }
    case "primary-then-fallback": {
      return [route.primary, route.fallback];
    }
  }
};

/**
 * Whether a PCI's module waits before its fallback as its primary configuration states.
 *
 * @param pci The PCI.
 * @returns Whether it does.
 */
const waitsAsStated = (pci: DrawnPci) =>
  Option.isSome(fallbackWaitOf(pci)) &&
  Option.exists(
    pci.primary,
    (written) => written.kind === "package" && Option.isSome(written.waitSeconds),
  );

/**
 * How long one case may run before it is stopped and reported, the suite's one guard on time: a
 * publish or a read that runs past it is hung, whatever the machine's load.
 */
const caseHang = Duration.minutes(2);

/**
 * The most cases the search's steered phase draws to reach a situation its floor missed, four
 * times its floor stream's (the rotating cases it stated before its rotating stream ran to its
 * bound).
 */
const drawnCases = 64;

/**
 * The response identifier of a document's PCI by its place.
 */
const responseOf = (at: number) => `RESPONSE${String(at)}`;

/**
 * A name as a PCI writes it: as it is, or with outer whitespace, which reading
 * `typed-value-whitespace` collapses.
 *
 * @param name The name.
 * @param padded Whether it is written padded.
 * @returns Its text.
 */
const writtenName = (name: string, padded: boolean) => (padded ? `  ${name} ` : name);

/**
 * An attribute of a listed module's location, none where it writes none.
 *
 * @param name The attribute's name.
 * @param located The module it locates.
 * @param value Its location.
 * @returns The attribute, with its leading space.
 */
const locationAttribute = (name: string, located: Module, value: Option.Option<Location>) =>
  Option.match(value, {
    onNone: () => "",
    onSome: (at) => ` ${name}="${locationText(located, at)}"`,
  });

/**
 * A listing's element.
 *
 * @param listing The listing.
 * @returns Its XML.
 */
const listingXml = (listing: Listing) =>
  `<qti-interaction-module id="${writtenName(listing.listed.id, listing.padded)}"${locationAttribute("primary-path", listing.listed, listing.primary)}${locationAttribute("fallback-path", listing.listed, listing.fallback)}/>`;

/**
 * A PCI's element, its modules child where it lists a module, with each configuration it writes.
 *
 * @param pci The PCI.
 * @returns Its XML.
 */
const pciXml = (pci: DrawnPci) => {
  const { another, own } = modulesAt(pci.at);
  const moduleAttribute = Option.match(pci.written, {
    onNone: () => "",
    onSome: (written) =>
      ` module="${writtenName((written.another ? another : own).id, written.padded)}"`,
  });
  const configured = configurationsOf(pci)
    .map(([name, written]) => ` ${name}="${configurationText(pci, name, written)}"`)
    .join("");
  const listings = listingsOf(pci);
  const modulesChild =
    listings.length === 0
      ? ""
      : `<qti-interaction-modules${configured}>${listings.map(listingXml).join("")}</qti-interaction-modules>`;

  return `<qti-portable-custom-interaction response-identifier="${responseOf(pci.at)}" custom-interaction-type-identifier="${own.type}"${moduleAttribute}><qti-prompt>Put 6 on the mat.</qti-prompt>${modulesChild}<qti-interaction-markup><p>The mat.</p></qti-interaction-markup></qti-portable-custom-interaction>`;
};

/**
 * A case's item: one integer response for each PCI, which binds it, and a ref to its stimulus where
 * it has one, so opening the item opens the stimulus too (information model §7.6).
 *
 * @param c The case.
 * @returns The item's XML.
 */
const itemXml = (c: DrawnCase) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="pci" title="PCI" adaptive="false" time-dependent="false">${c.pcis
    .map(
      (pci) =>
        `<qti-response-declaration identifier="${responseOf(pci.at)}" cardinality="single" base-type="integer"><qti-correct-response><qti-value>6</qti-value></qti-correct-response></qti-response-declaration>`,
    )
    .join(
      "",
    )}${c.stimulus ? `<qti-assessment-stimulus-ref identifier="stimulus" href="${STIMULUS.slice(ITEM.lastIndexOf("/") + 1)}"/>` : ""}<qti-item-body>${c.pcis.map(pciXml).join("")}</qti-item-body></qti-assessment-item>`;

/**
 * A case's stimulus: its one PCI, in a `div`, which names and lists build-with-blocks and locates
 * it only outside the package.
 */
const stimulusXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="stimulus" title="Stimulus"><qti-stimulus-body><div><qti-portable-custom-interaction response-identifier="${responseOf(0)}" custom-interaction-type-identifier="${blocks.type}" module="${blocks.id}"><qti-prompt>Put 6 on the mat.</qti-prompt><qti-interaction-modules><qti-interaction-module id="${blocks.id}" primary-path="${remote(blocks.id)}"/></qti-interaction-modules><qti-interaction-markup><p>The mat.</p></qti-interaction-markup></qti-portable-custom-interaction></div></qti-stimulus-body></qti-assessment-stimulus>`;

/**
 * A case's manifest: the item's resource listing the item and every file the package holds, and the
 * stimulus's where it has one, on which the item's depends.
 *
 * @param name The package's name, its manifest's identifier.
 * @param c The case.
 * @returns The manifest's XML.
 */
const manifestXml = (name: string, c: DrawnCase) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${name}"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="item" type="imsqti_item_xmlv3p0" href="${ITEM}"><file href="${ITEM}"/>${filesOf(
    c,
  )
    .map(([file]) => `<file href="${file}"/>`)
    .join(
      "",
    )}${c.stimulus ? `<dependency identifierref="stimulus"/>` : ""}</resource>${c.stimulus ? `<resource identifier="stimulus" type="imsqti_stimulus_xmlv3p0" href="${STIMULUS}"><file href="${STIMULUS}"/></resource>` : ""}</resources></manifest>`;

/**
 * The frame page this build writes, as the application serves it.
 */
const framed = await Effect.runPromise(
  framePage.pipe(Effect.provide(DigestService.layerWebCrypto)),
);

/**
 * The application's addresses as a host gives them: each file, a recording among them, at
 * `media/<the hex of its SHA-256>`, and its frame page with the digest `framePage` gives it.
 */
const host = {
  mediaUrlOf: (digest: { readonly toHex: () => string }) => `media/${digest.toHex()}`,
  pciFrame: { digest: framed.digest, loader: "/pci/frame.html" },
} as const;

/**
 * The hex of a text's SHA-256.
 *
 * @param text The text.
 * @returns The hex.
 */
const sha256Hex = (text: string) => createHash("sha256").update(text, "utf-8").digest("hex");

/**
 * The address a file's text is served at: its SHA-256's.
 *
 * @param text The file's text.
 * @returns Its address.
 */
const addressOf = (text: string) => `media/${sha256Hex(text)}`;

/**
 * The laws a refusal names, each once. The suite's login is over the composition's top level, so
 * every law its writes break is its own.
 *
 * @param broken The refusal.
 * @returns The names.
 */
const lawNamesOf = (broken: g.BrokenLaws): readonly string[] =>
  broken.kind === "above"
    ? assert.fail(`a refusal by a level above the suite's: ${Formatter.format(broken)}`)
    : Arr.dedupe(broken.laws.map(({ law }) => law.entry.name));

/**
 * Publish a case's package through the suite's login, under its name.
 *
 * @param c The case.
 * @param name The package's name.
 * @returns What the publish did: accepted, or refused naming its laws.
 */
const publishCase = Effect.fn("module-held.publish")(function* publishCase(
  c: DrawnCase,
  name: StoredName,
) {
  const fs = yield* FileSystem.FileSystem;
  const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${name}-` });
  yield* fs.makeDirectory(`${dir}/items`, { recursive: true });
  yield* fs.makeDirectory(`${dir}/modules`, { recursive: true });
  yield* fs.writeFileString(`${dir}/imsmanifest.xml`, manifestXml(name, c));
  yield* fs.writeFileString(`${dir}/${ITEM}`, itemXml(c));
  if (c.stimulus) {
    yield* fs.writeFileString(`${dir}/${STIMULUS}`, stimulusXml);
  }

  for (const [file, text] of filesOf(c)) {
    yield* fs.writeFileString(`${dir}/${file}`, text);
  }

  const outcome = yield* Effect.result(
    publishedOf(yield* readPackage(PackageLocation.Directory({ path: dir }), name), []),
  );

  if (Result.isSuccess(outcome)) {
    assert.include(
      ["accepted", "unchanged"],
      outcome.success._tag,
      `${name}: published, or unchanged where a case run again (an exploration's replay or shrink of a failing case) meets the package its first run published`,
    );

    return { kind: "accepted" } as const;
  }

  assert.strictEqual(
    outcome.failure._tag,
    "refused",
    `${name}: a refusal, got ${Formatter.format(outcome.failure)}`,
  );

  return {
    kind: "refused",
    laws: outcome.failure._tag === "refused" ? lawNamesOf(outcome.failure.refused) : [],
  } as const;
});

/**
 * Route a published case's item's PCIs as the delivery routes them: its files' bytes put in a store
 * of the case's own by their SHA-256, as an application's import puts them before it publishes, its
 * item read as opening reads it (`servedItemOf`, `itemRowsOf`), opened (`openServedItem`) and
 * routed (`pciFactsOf`, which reads a configuration the item names from the store), then held to
 * the rule: each PCI's own module, by its response, routed to the address of its file at every
 * location it has, its fallback waiting as {@link fallbackWaitOf} says and no route without a
 * fallback holding a wait.
 *
 * @param c The case.
 * @param name The package's name.
 * @returns Nothing, once every PCI is held.
 */
const routedCase = Effect.fn("module-held.routed")(function* routedCase(
  c: DrawnCase,
  name: StoredName,
) {
  const { suite } = yield* SuiteLogin;
  const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
  const found = yield* db.workload.servedItemOf.once({
    facts: {},
    params: { package: name, path: ITEM },
  });
  const rows = Option.getOrThrowWith(
    Option.fromUndefinedOr(Arr.fromIterable(found)[0]?.item[0]),
    () => new Error(`${name}: no item read`),
  );
  const store = yield* MediaStore;
  const files = filesOf(c);
  for (const [, text] of files) {
    const bytes = new TextEncoder().encode(text);
    yield* store.put(bytes);
  }
  const served = yield* openServedItem(rows, previewSeed("seed"), { readAloud: false }, host);
  const facts = yield* pciFactsOf(host, served.item, rows);
  const texts = new Map(files);

  for (const pci of c.pcis) {
    const { file, id } = modulesAt(pci.at).own;
    const route = (facts.pci.modules.get(responseOf(pci.at)) ?? []).find((each) => each.id === id);
    const address = addressOf(texts.get(file) ?? "");

    assert.isTrue(
      route !== undefined && routedLocationsOf(route).every((url) => url === address),
      `${name}: ${responseOf(pci.at)}'s module ${id} routed to ${file} alone, at one location at least and at no other file's (the frame tries the primary first, so a primary naming another file would load it), got ${Formatter.format(route)}`,
    );
    assert.deepStrictEqual(
      route?.kind === "primary-then-fallback" ? Option.some(route.wait) : Option.none(),
      fallbackWaitOf(pci),
      `${name}: ${responseOf(pci.at)}'s module ${id} waits before its fallback as its primary configuration states, and holds no wait with no fallback`,
    );
  }

  assert.includeMembers(
    c.pcis.flatMap((pci) => listingsOf(pci).map(({ listed }) => listed.id)),
    Arr.flatten([...facts.pci.modules.values()]).map((each) => each.id),
    `${name}: only the item's own modules routed, since the delivery routes the item's own PCIs alone and never loads a module its stimulus's PCI names`,
  );
});

/**
 * What a case reaches: each verdict the rule gives, a published PCI whose fallback waits as its
 * primary configuration states, a published PCI writing a secondary configuration, and a refusal
 * where the package lacks a file it names, where a PCI names no module, and where a secondary
 * configuration alone is not served.
 */
const situations = [
  "accepted and routed",
  "accepted, its fallback waiting as its primary configuration states",
  "accepted, writing a served secondary configuration, which times nothing",
  "refused",
  "refused, the package lacking a file it names",
  "refused, a PCI naming its module in neither form",
  "refused, a secondary configuration alone unserved",
] as const;

type Situation = (typeof situations)[number];

describe("Module held, on the run's result database", () => {
  layer(suiteLayerOf("module_held"), { excludeTestServices: true })(
    "a PCI's modules are files of its own package the delivery serves",
    (it) => {
      it.effect(
        "publishes and routes every drawn package the rule admits, and refuses every other naming only laws it breaks",
        (ctx) =>
          searched(
            ctx,
            explore(
              {
                caseHang,
                coverage: required<Situation>(situations, {
                  cases: drawnCases,
                  sense: notesOnly,
                }),
                draw: aimed(drawnCase, {
                  "accepted, its fallback waiting as its primary configuration states": waitingCase,
                  "refused, a PCI naming its module in neither form": namelessCase,
                }),
                floor: Math.ceil(drawnCases / 4),
                kept: [],
                literal: (c) => JSON.stringify(c),
                oracle: {
                  kind: "specification",
                  name: "verdictOf and fallbackWaitOf: the owner's rule over QTI 3.0.1 §5.106.2, §5.77.1–3 and §7.17.2–3, readings `typed-value-whitespace`, `pci-module-locations`, `pci-configuration-waits` and `pci-wait-before-fallback`, the implementation guide §3.7.12, IMS Content Packaging 1.2 InterchangePackage (d) and the player's media policy (pantry's extensionMediaTypes), in this module's header",
                },
                shrink: completeShrink,
                steerEvery: 16,
                suite: "ledger/module-held",
              },
              (c, note) =>
                Effect.gen(function* holdCase() {
                  const name = StoredName.make(
                    `module-held-${run}-${sha256Hex(JSON.stringify(c)).slice(0, 16)}`,
                  );
                  const expected = verdictOf(c);
                  const served = servedIn(c);
                  const got = yield* Effect.scoped(publishCase(c, name));

                  if (expected.kind === "accepted") {
                    note.note("accepted and routed");
                    if (c.pcis.some(waitsAsStated)) {
                      note.note(
                        "accepted, its fallback waiting as its primary configuration states",
                      );
                    }

                    if (c.pcis.some((pci) => Option.isSome(pci.secondary))) {
                      note.note(
                        "accepted, writing a served secondary configuration, which times nothing",
                      );
                    }

                    assert.deepStrictEqual(got, { kind: "accepted" }, name);
                    yield* routedCase(c, name).pipe(Effect.provide(memoryMediaStore));
                  } else {
                    note.note("refused");
                    if (expected.laws.includes("File exists")) {
                      note.note("refused, the package lacking a file it names");
                    }

                    if (expected.laws.includes("PCI module source")) {
                      note.note("refused, a PCI naming its module in neither form");
                    }

                    if (c.pcis.every((pci) => holdsBesideSecondary(pci, served))) {
                      note.note("refused, a secondary configuration alone unserved");
                    }

                    assert.strictEqual(got.kind, "refused", `${name}: refused`);

                    const named = got.kind === "refused" ? [...got.laws] : [];
                    assert.isNotEmpty(named, `${name}: refused naming a law`);
                    assert.includeMembers(
                      [...expected.laws],
                      named,
                      `${name}: refused naming only laws it breaks, ${expected.laws.join(", ")}`,
                    );
                  }
                }).pipe(Effect.orDie),
            ),
          ),
      );
    },
  );
});
