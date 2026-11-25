/**
 * "Module held" on the lease's result database (the result composition,
 * `#ledger/test/result-level.ts`, which the ledger's global setup installs,
 * `#ledger/test/result-install.ts`): a package whose items' portable custom interactions name
 * modules it holds as files the delivery serves is published, and every module of each of its
 * items' PCIs is routed to the address of its file by the delivery's own routing (`pciFactsOf`,
 * `#ledger/served-item.ts`); a package whose item's PCI names a module the delivery could not serve
 * is refused, naming the laws that refuse it. It runs wherever a lane names its lease (pantry's
 * `QTI_PIE_PG_*`), and is skipped elsewhere, as every database suite is.
 *
 * The oracle is {@link verdictOf} and {@link waitsOf}, written from the sources apart from the
 * code: QTI 3.0.1 makes a PCI's `module` "the Module Id which would be passed at runtime to the PCI
 * API to dynamically load the Javascript module" (information model §5.106.2) and a
 * `qti-interaction-module`'s `primary-path` and `fallback-path` its two locations (§7.17.2,
 * §7.17.3), both attributes and its `id` read collapsed, as the XSD types them (reading
 * `typed-value-whitespace`); a location without a protocol is "a QTI content package relative path"
 * with `.js` assumed (implementation guide §3.7.12.2), read as reading `pci-module-locations` reads
 * it, its query and fragment apart and its path percent-decoded; and the guide lets the delivery
 * engine "apply security rules to the URLs from which it will load Javascript files" (§3.7.12.2).
 * This delivery loads modules from the files an item names that its media policy serves, so the
 * owner's rule (edullm-bd, 2026-11-25) is: an item is published only where each of its PCIs writes
 * `module`, lists that module among its `qti-interaction-module`s by its `id`, and every module it
 * lists has a location in the package whose file the media policy serves, from which alone the
 * delivery loads it, and every configuration it writes is such a file too, read for its waits alone
 * (reading `pci-configuration-waits`); a PCI of a stimulus is never run, so it is not held; and a
 * location in the package names a file the package holds (pantry's "File exists", IMS Content
 * Packaging 1.2, InterchangePackage (d)).
 *
 * Each case is a package of its own, drawn by {@link drawnCase}: an item of one or two PCIs under
 * the K–2 forms' names (Bjorn's hard cutover: type identifier `urn:fdc:alpha.school:2026:<name>`,
 * module id `<name>`, file `modules/<name>.js`), each writing or leaving out every part the rule
 * reads, published through the suite's login under a name of this run's own and of the case's,
 * since a package is closed and never published twice. The media policy is the player's, pantry's
 * closed `mediaPolicy`, which lists `js` and no `json`, so a configuration in a `.json` file is
 * withheld.
 */
import { createHash, randomBytes } from "node:crypto";
import { Sha256 } from "@bjornpagen/grizzle";
import type { BrokenLaws } from "@bjornpagen/grizzle";
import { Db } from "@bjornpagen/grizzle/runtime";
import { drawn, explore } from "@bjornpagen/testing/explore";
import { required } from "@bjornpagen/testing/features";
import { boolean, constant, int, map, oneOf, weighted } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { notesOnly } from "@bjornpagen/testing/sense";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, layer } from "@effect/vitest";
import { importRowsOf } from "@qti-pie/pantry/import/program.ts";
import { readPackage } from "@qti-pie/pantry/import/read.ts";
import { MediaStore, memoryMediaStore } from "@qti-pie/pantry/package/media.ts";
import { mediaPolicy } from "@qti-pie/pantry/qti/media.ts";
import { Array as Arr, Duration, Effect, FileSystem, Formatter, Option, Result } from "effect";
import { openServedItem, pciFactsOf } from "#ledger/served-item.ts";
import { lease, suiteLayerOf, SuiteLogin } from "#ledger/test/result-suite.ts";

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
 * The wait of a load no configuration states (the implementation guide §3.7.12.2, reading
 * `pci-configuration-waits`): 7 seconds.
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
  readonly module: Module;
  readonly padded: boolean;
  readonly primary: Option.Option<Location>;
  readonly fallback: Option.Option<Location>;
}

/**
 * The `primary-configuration` a PCI's modules child writes: outside the package, empty, or a path
 * in the package, of a `.json` file, an extension the media policy withholds, or a `.js` one, which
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
 * The `module` a PCI writes: its own module's id or its third's, with outer whitespace or not.
 */
interface Written {
  readonly another: boolean;
  readonly padded: boolean;
}

/**
 * A PCI of a case's item: its place, the `module` it writes where it writes one, its own module's
 * listing and a library module's where it lists them, and its modules child's configuration where
 * it writes one, which it writes only beside a listing (the XSD's InteractionModulesDType holds one
 * at least).
 */
interface DrawnPci {
  readonly at: 0 | 1;
  readonly written: Option.Option<Written>;
  readonly entry: Option.Option<Listing>;
  readonly library: Option.Option<Listing>;
  readonly configuration: Option.Option<Configuration>;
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
 * A module's location: in the package three draws in four, else a CDN's.
 */
const location: Gen<Location> = weighted<Location>([
  [3, map(spelling, (each) => ({ kind: "package", spelling: each }) as const)],
  [1, constant({ kind: "remote" } as const)],
]);

/**
 * A listing of a module: its `id` padded or not, and each of its two locations written or not, so
 * one in 36 writes neither, a module only a configuration file would resolve (§5.77.3).
 *
 * @param module The module listed.
 * @returns The listing's generator.
 */
const listingOf =
  (module: Module): Gen<Listing> =>
  (source) => ({
    fallback: source.draw(mostlySome(location)),
    module,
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
 * A PCI at its place: the `module` it writes, its own module's listing, a library module's, and a
 * configuration where it lists a module.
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

    return {
      at,
      configuration:
        Option.isNone(entry) && Option.isNone(listed)
          ? Option.none()
          : source.draw(sometimes(configuration)),
      entry,
      library: listed,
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
 * A location's text: a CDN's URL for its module, or its module's path in the package as its
 * spelling writes it.
 *
 * @param module The module it locates.
 * @param at The location.
 * @returns Its text.
 */
const locationText = (module: Module, at: Location): string =>
  at.kind === "remote"
    ? remote(module.id)
    : `modules/${module.id}${Option.match(at.spelling.js, {
        onNone: () => "",
        onSome: ({ encoded }) => (encoded ? "%2Ejs" : ".js"),
      })}${at.spelling.query ? "?v=1" : ""}${at.spelling.fragment ? "#v1" : ""}`;

/**
 * The text of a configuration a PCI writes: a CDN's URL, nothing, or its path in the package,
 * `modules/cfg-<place>.json` or `.js`.
 *
 * @param pci The PCI.
 * @param written Its configuration.
 * @returns The text.
 */
const configurationText = (pci: DrawnPci, written: Configuration): string => {
  switch (written.kind) {
    case "remote": {
      return remote("cfg");
    }
    case "empty": {
      return "";
    }
    case "package": {
      return `modules/cfg-${String(pci.at)}.${written.withheld ? "json" : "js"}`;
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
 * The files a case's package holds beside its documents, by path with their text: each module's
 * it holds, the default configuration where it holds it, and each configuration in the package a
 * PCI writes that it holds, which states the PCI's wait where it states one and maps its module to
 * its third's file where it maps it.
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
    Option.toArray(pci.configuration).flatMap((written) =>
      written.kind === "package" && written.held
        ? [
            [
              configurationText(pci, written),
              JSON.stringify(
                Object.fromEntries([
                  ...(written.mapsElsewhere
                    ? [
                        [
                          "paths",
                          {
                            [modulesAt(pci.at).own.id]: `modules/${modulesAt(pci.at).another.id}`,
                          },
                        ] as const,
                      ]
                    : []),
                  ...Option.toArray(
                    written.waitSeconds.pipe(
                      Option.map((stated) => ["waitSeconds", stated] as const),
                    ),
                  ),
                ]),
              ),
            ] as const,
          ]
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
  at.kind === "package" ? Option.some(listing.module.file) : Option.none();

/**
 * The file a configuration a PCI writes names in the package: none for one outside it, and none for
 * an empty one, a valid xs:anyURI that names no file the item's media is served as (reading
 * `pci-configuration-waits`).
 *
 * @param pci The PCI.
 * @param written Its configuration.
 * @returns The file.
 */
const fileOfConfiguration = (pci: DrawnPci, written: Configuration): Option.Option<string> =>
  written.kind === "package" ? Option.some(configurationText(pci, written)) : Option.none();

/**
 * Whether a PCI names its module in neither form: it writes no `module` and lists no module, so it
 * breaks "PCI module source" (information model §5.106.2, R10-a).
 *
 * @param pci The PCI.
 * @returns Whether it names none.
 */
const namesNoModule = (pci: DrawnPci) => Option.isNone(pci.written) && listingsOf(pci).length === 0;

/**
 * What the owner's rule (in the module's header) expects of a case's publish. A file the package
 * holds is served where its extension is one the player's media policy lists (pantry's
 * `mediaPolicy` and `ServedFile`): `js`, never `json`. An item's PCI holds where it writes `module`
 * naming its own module (information model §5.106.2; a PCI that writes none, or names a module only
 * another PCI of the item lists, does not, since each PCI's own modules child lists what it loads),
 * lists that module, the two NCNames read collapsed (reading `typed-value-whitespace`), every
 * module it lists has a location whose file is served (a CDN's primary beside a package's fallback
 * holds by the fallback, §3.7.12.1; a module listed with no path, which only a configuration file
 * would resolve, does not, §5.77.3), and the configuration it writes, where it writes one, is a
 * served file (reading `pci-configuration-waits`: one outside the package, of an extension the
 * policy withholds, or empty, is not). A stimulus's PCI is never run, so it is not held. An item is
 * published where each of its PCIs holds; else it is refused under "Module held", under "File
 * exists" too where a location or configuration in the package names a file the package lacks (IMS
 * Content Packaging 1.2, InterchangePackage (d)), and under "PCI module source" too where a PCI
 * writes no `module` and lists no module, so names its module in neither form (§5.106.2: "if
 * omitted then the modules child element is mandatory").
 *
 * @param c The case.
 * @returns What its publish must do.
 */
const verdictOf = (c: DrawnCase): Expected => {
  const holding = new Set(filesOf(c).map(([file]) => file));
  const served = (file: string) =>
    holding.has(file) && Object.hasOwn(mediaPolicy, file.slice(file.lastIndexOf(".") + 1));
  const lacked = (file: string) => !holding.has(file);
  const holds = (pci: DrawnPci) =>
    Option.exists(pci.written, ({ another }) => !another) &&
    Option.isSome(pci.entry) &&
    listingsOf(pci).every((listing) =>
      locationsOf(listing).some((at) => Option.exists(fileOfLocation(listing, at), served)),
    ) &&
    Option.match(pci.configuration, {
      onNone: () => true,
      onSome: (written) => Option.exists(fileOfConfiguration(pci, written), served),
    });
  const lacks = (pci: DrawnPci) =>
    listingsOf(pci).some((listing) =>
      locationsOf(listing).some((at) => Option.exists(fileOfLocation(listing, at), lacked)),
    ) ||
    Option.exists(pci.configuration, (written) =>
      Option.exists(fileOfConfiguration(pci, written), lacked),
    );

  if (c.pcis.every(holds)) {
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
 * The waits of a held PCI's own module (reading `pci-configuration-waits`): its primary load's is
 * the wait the configuration it writes states, and 7 seconds where that states none or the PCI
 * writes none (the default configuration, which a case may hold, states 7 too); its fallback load's
 * is the secondary configuration's, which no case writes or holds
 * (`modules/fallback_module_resolution.js` by the XSD's default), so 7. A configuration's `paths`
 * route nothing: the module loads from its own locations alone, the delivery's security rule
 * (implementation guide §3.7.12.2).
 *
 * @param pci The PCI.
 * @returns Its module's waits.
 */
const waitsOf = (pci: DrawnPci) => ({
  fallback: defaultWaitSeconds,
  primary: pci.configuration.pipe(
    Option.flatMap((written) => (written.kind === "package" ? written.waitSeconds : Option.none())),
    Option.getOrElse(() => defaultWaitSeconds),
  ),
});

/**
 * Whether a PCI's configuration states a wait.
 *
 * @param pci The PCI.
 * @returns Whether it does.
 */
const statesWait = (pci: DrawnPci) =>
  Option.exists(
    pci.configuration,
    (written) => written.kind === "package" && Option.isSome(written.waitSeconds),
  );

/**
 * How long one case may run before it is stopped and reported, the suite's one guard on time: a
 * publish or a read that runs past it is hung, whatever the machine's load.
 */
const caseHang = Duration.minutes(2);

/**
 * The cases the search draws, and the most its steered phase draws to reach a situation its floor
 * missed.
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
 * @param module The module it locates.
 * @param value Its location.
 * @returns The attribute, with its leading space.
 */
const locationAttribute = (name: string, module: Module, value: Option.Option<Location>) =>
  Option.match(value, {
    onNone: () => "",
    onSome: (at) => ` ${name}="${locationText(module, at)}"`,
  });

/**
 * A listing's element.
 *
 * @param listing The listing.
 * @returns Its XML.
 */
const listingXml = (listing: Listing) =>
  `<qti-interaction-module id="${writtenName(listing.module.id, listing.padded)}"${locationAttribute("primary-path", listing.module, listing.primary)}${locationAttribute("fallback-path", listing.module, listing.fallback)}/>`;

/**
 * A PCI's element, its modules child where it lists a module.
 *
 * @param pci The PCI.
 * @returns Its XML.
 */
const pciXml = (pci: DrawnPci) => {
  const { another, own } = modulesAt(pci.at);
  const module = Option.match(pci.written, {
    onNone: () => "",
    onSome: (written) =>
      ` module="${writtenName((written.another ? another : own).id, written.padded)}"`,
  });
  const configured = Option.match(pci.configuration, {
    onNone: () => "",
    onSome: (written) => ` primary-configuration="${configurationText(pci, written)}"`,
  });
  const listings = listingsOf(pci);
  const modulesChild =
    listings.length === 0
      ? ""
      : `<qti-interaction-modules${configured}>${listings.map(listingXml).join("")}</qti-interaction-modules>`;

  return `<qti-portable-custom-interaction response-identifier="${responseOf(pci.at)}" custom-interaction-type-identifier="${own.type}"${module}><qti-prompt>Put 6 on the mat.</qti-prompt>${modulesChild}<qti-interaction-markup><p>The mat.</p></qti-interaction-markup></qti-portable-custom-interaction>`;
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
 * The application's addresses as a host gives them: each file at `media/<the hex of its SHA-256>`.
 */
const host = {
  mediaUrlOf: (digest: { readonly toHex: () => string }) => `media/${digest.toHex()}`,
  pciFrame: "/pci/frame.html",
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
const lawNamesOf = (broken: BrokenLaws): readonly string[] =>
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
  name: string,
) {
  const { suite } = yield* SuiteLogin;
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

  const read = yield* readPackage(dir, name);
  const rows = yield* importRowsOf(read);
  const db = yield* Db.open(suite.roles.result_runner, {});
  const outcome = yield* Effect.result(
    db.workload.publish.once({ facts: { insert: rows.insert }, params: { package: rows.package } }),
  );

  if (Result.isSuccess(outcome)) {
    assert.include(
      ["accepted", "unchanged"],
      outcome.success.kind,
      `${name}: published, or unchanged where a case run again (an exploration's replay or shrink of a failing case) meets the package its first run published`,
    );

    return { kind: "accepted" } as const;
  }

  assert.strictEqual(
    outcome.failure.kind,
    "refused",
    `${name}: a refusal, got ${Formatter.format(outcome.failure)}`,
  );

  return {
    kind: "refused",
    laws: outcome.failure.kind === "refused" ? lawNamesOf(outcome.failure.refused) : [],
  } as const;
});

/**
 * Route a published case's item's PCIs as the delivery routes them: its files' bytes put in a store
 * of the case's own by their SHA-256, as an application's import puts them before it publishes, its
 * item read as opening reads it (`servedItemOf`, `itemRowsOf`), opened (`openServedItem`) and
 * routed (`pciFactsOf`, which reads a configuration the item names from the store), then held to
 * the rule: each PCI's own module, by its response, routed to the address of its file at every
 * location it has, waiting as {@link waitsOf} says.
 *
 * @param c The case.
 * @param name The package's name.
 * @returns Nothing, once every PCI is held.
 */
const routedCase = Effect.fn("module-held.routed")(function* routedCase(
  c: DrawnCase,
  name: string,
) {
  const { suite } = yield* SuiteLogin;
  const db = yield* Db.open(suite.roles.result_runner, {});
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
    yield* store.put(Sha256.ofBytes(bytes), bytes);
  }
  const served = yield* openServedItem(rows, "seed", { readAloud: false }, host);
  const facts = yield* pciFactsOf(host, served.item, rows);
  const texts = new Map(files);

  for (const pci of c.pcis) {
    const { file, id } = modulesAt(pci.at).own;
    const route = (facts.pci.modules.get(responseOf(pci.at)) ?? []).find((each) => each.id === id);
    const address = addressOf(texts.get(file) ?? "");

    assert.isTrue(
      route !== undefined &&
        (Option.isSome(route.primary) || Option.isSome(route.fallback)) &&
        [route.primary, route.fallback].every((at) =>
          Option.match(at, { onNone: () => true, onSome: (url) => url === address }),
        ),
      `${name}: ${responseOf(pci.at)}'s module ${id} routed to ${file} alone, at one location at least and at no other file's (the frame tries the primary first, so a primary naming another file would load it), got ${Formatter.format(route)}`,
    );
    assert.deepStrictEqual(
      route?.waitSeconds,
      waitsOf(pci),
      `${name}: ${responseOf(pci.at)}'s module ${id} waits as its configurations state`,
    );
  }

  assert.includeMembers(
    c.pcis.flatMap((pci) => listingsOf(pci).map(({ module }) => module.id)),
    Arr.flatten([...facts.pci.modules.values()]).map((each) => each.id),
    `${name}: only the item's own modules routed, since the delivery routes the item's own PCIs alone and never loads a module its stimulus's PCI names`,
  );
});

/**
 * What a case reaches: each verdict the rule gives, a refusal where the package lacks a file it
 * names, and a published PCI that waits as its configuration states.
 */
const situations = [
  "accepted and routed",
  "accepted, waiting as its configuration states",
  "refused",
  "refused, the package lacking a file it names",
] as const;

type Situation = (typeof situations)[number];

describe.skipIf(Option.isNone(lease))("Module held, on the lease's result database", () => {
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
                draw: drawn(drawnCase),
                kept: [],
                literal: (c) => JSON.stringify(c),
                oracle: {
                  kind: "specification",
                  name: "verdictOf and waitsOf: the owner's rule over QTI 3.0.1 §5.106.2, §5.77.1–3 and §7.17.2–3, readings `typed-value-whitespace`, `pci-module-locations` and `pci-configuration-waits`, the implementation guide §3.7.12, IMS Content Packaging 1.2 InterchangePackage (d) and the player's media policy (pantry's mediaPolicy), in this module's header",
                },
                runs: drawnCases,
                shrink: completeShrink,
                steerEvery: 16,
                suite: "ledger/module-held",
              },
              (c, note) =>
                Effect.gen(function* holdCase() {
                  const name = `module-held-${run}-${sha256Hex(JSON.stringify(c)).slice(0, 16)}`;
                  const expected = verdictOf(c);
                  const got = yield* Effect.scoped(publishCase(c, name));

                  if (expected.kind === "accepted") {
                    note.note("accepted and routed");
                    if (c.pcis.some(statesWait)) {
                      note.note("accepted, waiting as its configuration states");
                    }

                    assert.deepStrictEqual(got, { kind: "accepted" }, name);
                    yield* routedCase(c, name).pipe(Effect.provide(memoryMediaStore));
                  } else {
                    note.note("refused");
                    if (expected.laws.includes("File exists")) {
                      note.note("refused, the package lacking a file it names");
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
