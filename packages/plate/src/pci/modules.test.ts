/**
 * The module facts a host resolves a Portable Custom Interaction's modules from (Q-16): each PCI's
 * response identifier and its `module` and `qti-interaction-modules` as written, which
 * `resolvePciModules` turns into the routes the host serves.
 *
 * The oracle is the fixture package `fixtures/pci/package/`, read by eye: `counter.xml` binds its
 * one PCI to `RESPONSE`, names `module="counter"`, and lists one `qti-interaction-module` with
 * `id="counter"` and `primary-path="modules/counter"` under `primary-configuration=
 * "modules/module_resolution.js"`, which writes `waitSeconds` 30; the manifest lists that file and
 * `modules/counter.js`; the package holds no secondary configuration. So, by the implementation
 * guide's rules as `#plate/pci/resolve.ts` states them, the module loads from its own
 * `primary-path` with `.js` assumed (implementation guide, appendix D), and, having no fallback,
 * holds no wait: its primary waits for its script however long it takes, the configuration's 30
 * seconds timing nothing (R3, R4, reading `pci-wait-before-fallback`), and nothing is unlisted.
 * `items/pci.xml` names its module by `module="counter"` alone, so its facts hold no listed module
 * and no configuration.
 *
 * @module
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { array, element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Array as Arr, Duration, Effect, Formatter, Option } from "effect";
import { pciModulesIn } from "#plate/pci/modules.ts";
import { resolvePciModules } from "#plate/pci/resolve.ts";
import type { ModuleRoute, PciNotice } from "#plate/pci/resolve.ts";
import type { PrimaryWait } from "#plate/pci/route.ts";
import { locationCases, routeCases } from "@qti-pie/crust/test/pci-conformance.ts";
import { boxHolds } from "#plate/test/box.ts";
import { fixturesDirectory } from "#plate/test/scratch.ts";
import { admitted } from "#plate/test/admitted.ts";
import { acceptedItem } from "#plate/validate/verdict.ts";

/**
 * The fixture package's folder.
 */
const packageDirectory = path.join(fixturesDirectory, "pci", "package");

/**
 * The files `fixtures/pci/package/imsmanifest.xml` lists.
 */
const listed: ReadonlySet<string> = new Set([
  "counter.xml",
  "modules/counter.js",
  "modules/module_resolution.js",
]);

/**
 * Open a fixture item and take it accepted.
 *
 * @param file The item's path under `fixtures/pci/`.
 * @returns The accepted item.
 */
const accept = (file: string) =>
  Effect.map(admitted(file, readFileSync(path.join(fixturesDirectory, "pci", file))), (verdict) =>
    Option.getOrElse(acceptedItem(verdict), () =>
      assert.fail(`${file} is not an accepted item: ${verdict.kind}`),
    ),
  );

/**
 * Read a file of the fixture package as text.
 *
 * @param file Its path from the package root.
 * @returns Its text, none when the package holds no such file.
 */
const packageFile = (file: string): Option.Option<string> =>
  existsSync(path.join(packageDirectory, file))
    ? Option.some(readFileSync(path.join(packageDirectory, file), "utf-8"))
    : Option.none();

/**
 * The starts a location of the location box takes: none, `./`, `../`, which climbs above the
 * package root, and an absolute URL's, which R5 drops.
 */
const STARTS = ["", "./", "../", "https://cdn.example.org/"] as const;

/**
 * The folders a location of the location box passes through: a name, another, both dot segments
 * and `..` percent-encoded.
 */
const FOLDERS = ["modules", "b", ".", "..", "%2E%2E"] as const;

/**
 * The last segments a location of the location box ends in: a name without `.js`, with it, with
 * it in another case, with its point percent-encoded, and the three dot segments.
 */
const LAST_SEGMENTS = ["a", "a.js", "a.JS", "a%2Ejs", ".", "..", "%2E%2E"] as const;

/**
 * The fields of a module a location of the location box is written in.
 */
const OWNS = ["primaryPath", "fallbackPath"] as const;

/**
 * A case of the location box: a location and the field it is written in.
 */
interface LocationCase {
  readonly own: (typeof OWNS)[number];
  readonly written: string;
}

/**
 * Draw a case of the location box: a start, up to two folders, a last segment, a query or none
 * and a fragment or none, as a primary or a fallback path.
 */
const locationCase: Gen<LocationCase> = (source) => {
  const start = source.draw(element(STARTS));
  const folders = source.draw(array(element(FOLDERS), { max: 2, min: 0 }));
  const last = source.draw(element(LAST_SEGMENTS));
  const query = source.draw(element(["", "?v=1"] as const));
  const fragment = source.draw(element(["", "#v1"] as const));

  return {
    own: source.draw(element(OWNS)),
    written: `${start}${folders.map((folder) => `${folder}/`).join("")}${last}${query}${fragment}`,
  };
};

/**
 * How many cases {@link locationCase} draws.
 */
const LOCATION_CASES = 4 * (1 + 5 + 5 ** 2) * 7 * 2 * 2 * 2;

/**
 * What a location of the location box reaches that a resolver could misroute.
 */
const locationSituations = [
  ".js appended",
  "ending in .js",
  "a folder's .js",
  "a query or a fragment",
  "climbing above the root",
  "an absolute URL",
] as const;

/**
 * A {@link locationSituations} member.
 */
type LocationSituation = (typeof locationSituations)[number];

/**
 * Whether a character may continue a URI scheme (RFC 3986 section 3.1): a letter, a digit, `+`,
 * `-` or `.`.
 *
 * @param character One character.
 * @returns Whether it may.
 */
const continuesScheme = (character: string): boolean =>
  (character >= "a" && character <= "z") ||
  (character >= "A" && character <= "Z") ||
  (character >= "0" && character <= "9") ||
  character === "+" ||
  character === "-" ||
  character === ".";

/**
 * Whether a reference is an absolute URL: it starts with a scheme, a letter then letters, digits,
 * `+`, `-` or `.`, and a colon (RFC 3986 section 3.1), before any `/`, `?` or `#`.
 *
 * @param reference The reference.
 * @returns Whether it has a scheme.
 */
const hasScheme = (reference: string): boolean => {
  const colon = reference.indexOf(":");
  const scheme = reference.slice(0, Math.max(colon, 0));
  const first = scheme.charAt(0);

  return (
    colon > 0 &&
    ((first >= "a" && first <= "z") || (first >= "A" && first <= "Z")) &&
    Arr.fromIterable(scheme).every(continuesScheme)
  );
};

/**
 * A path's segments with their dot segments removed from the package root, as RFC 3986 section
 * 5.2.4 removes them, but that a `..` above the root climbs out of the package.
 *
 * @param decoded A decoded path, from the package root.
 * @returns The path, none when it climbs above the root.
 */
const fromRoot = (decoded: string): Option.Option<string> =>
  Option.map(
    Arr.reduce(
      decoded.split("/"),
      Option.some<readonly string[]>([]),
      (kept: Option.Option<readonly string[]>, segment) =>
        Option.flatMap(kept, (segments) => {
          if (segment === "." || segment === "") {
            return Option.some(segments);
          }

          if (segment === "..") {
            return Arr.isReadonlyArrayNonEmpty(segments)
              ? Option.some(segments.slice(0, -1))
              : Option.none();
          }

          return Option.some([...segments, segment]);
        }),
    ),
    (segments) => segments.join("/"),
  );

/**
 * A module location routed as the reading reads it: the file it names, and the situations it
 * reaches.
 */
interface ExpectedRoute {
  readonly routed: Option.Option<string>;
  readonly situations: readonly LocationSituation[];
}

/**
 * The file reading `pci-module-locations` says a module location names: none for an absolute URL,
 * which names no file of the package (R5). Otherwise the location's query (from its first `?`) and
 * fragment (from its first `#`) name no part of the file, as reading `href-resolution` reads an
 * href; its path is percent-decoded (RFC 3986 section 2.1, so `%2E` is `.`) and its dot segments
 * removed from the package root (section 5.2.4), none when it climbs above the root; and `.js` is
 * appended unless the decoded file already ends in `.js`, a name being case-sensitive, so `a.JS`
 * does not, a path whose last segment is a dot segment naming a folder whose file `.js` is.
 *
 * @param written The location as written.
 * @returns The file it names and the situations it reaches.
 */
const expectedRoute = (written: string): ExpectedRoute => {
  if (hasScheme(written)) {
    return { routed: Option.none(), situations: ["an absolute URL"] };
  }

  const hash = written.indexOf("#");
  const beforeFragment = hash === -1 ? written : written.slice(0, hash);
  const mark = beforeFragment.indexOf("?");
  const writtenPath = mark === -1 ? beforeFragment : beforeFragment.slice(0, mark);
  const decoded = decodeURIComponent(writtenPath);
  const lastDecoded = decoded.slice(decoded.lastIndexOf("/") + 1);
  const isFolder = lastDecoded === "." || lastDecoded === "..";
  const folder = fromRoot(isFolder ? `${decoded}/` : decoded);
  const named = Option.map(folder, (resolved) =>
    isFolder
      ? `${resolved === "" ? "" : `${resolved}/`}.js`
      : resolved.endsWith(".js")
        ? resolved
        : `${resolved}.js`,
  );
  const endsInJs = !isFolder && Option.exists(folder, (resolved) => resolved.endsWith(".js"));
  const situations: readonly (readonly [LocationSituation, boolean])[] = [
    [".js appended", !isFolder && !endsInJs && Option.isSome(named)],
    ["ending in .js", endsInJs],
    ["a folder's .js", isFolder && Option.isSome(named)],
    ["a query or a fragment", written.length > writtenPath.length],
    ["climbing above the root", Option.isNone(named)],
  ];

  return {
    routed: named,
    situations: situations.flatMap(([situation, held]) => (held ? [situation] : [])),
  };
};

/**
 * The primary configurations {@link routeUnder} is asked under: one stating 30 seconds, one
 * stating 0, and none, so the default.
 */
const waitsUnder = [Option.some(30), Option.some(0), Option.none<number>()] as const;

/**
 * Route module `a`, whose primary path is `modules/a`, under a primary configuration stating a
 * wait, or none, and a secondary configuration stating 1 second.
 *
 * The oracle is reading `pci-wait-before-fallback` (docs/spec-readings.md), written by hand: a
 * timeout means only "load the fallback" (the information model's `fallback-path`, "if the module
 * can't be loaded from the primary location", section 7.17.3), so a primary with a fallback after
 * it waits the primary configuration's `waitSeconds`, 7 when absent and 0 kept as no limit, and a
 * module with no fallback holds no wait at all; the secondary configuration's wait would time the
 * fallback, which nothing times, so it times nothing. The bound is a primary alone and a primary
 * with a fallback, under each of {@link waitsUnder}.
 *
 * @param primaryWait The primary configuration's `waitSeconds`, none for no configuration.
 * @param fallbackPath The module's `fallback-path`, none for none.
 * @returns The module's routes.
 */
const routeUnder = (primaryWait: Option.Option<number>, fallbackPath: Option.Option<string>) => {
  const files = new Map<string, string>([
    ...Option.toArray(
      primaryWait.pipe(
        Option.map(
          (waitSeconds) =>
            ["modules/module_resolution.js", JSON.stringify({ waitSeconds })] as const,
        ),
      ),
    ),
    ["modules/fallback_module_resolution.js", JSON.stringify({ waitSeconds: 1 })],
  ]);

  return resolvePciModules(
    {
      module: Option.some("a"),
      modules: [{ fallbackPath, id: "a", primaryPath: Option.some("modules/a") }],
      primaryConfiguration: "modules/module_resolution.js",
      secondaryConfiguration: "modules/fallback_module_resolution.js",
    },
    (file) => Option.fromUndefinedOr(files.get(file)),
    () => true,
  ).routes;
};

/**
 * The wait each of {@link waitsUnder} gives a primary with a fallback after it: its 30 seconds,
 * none for its 0, the guide's "no timeout", and the default 7 seconds where no configuration states
 * one.
 */
const waitsRouted: readonly PrimaryWait[] = [
  { kind: "seconds", seconds: 30 },
  { kind: "none" },
  { kind: "seconds", seconds: 7 },
];

describe("the module facts of an item's Portable Custom Interactions", () => {
  it.effect(
    "give the package item's PCI with its module and listed module, which resolve to its own primary path and no fallback, so no wait",
    () =>
      Effect.gen(function* packageItem() {
        const facts = pciModulesIn(yield* accept("package/counter.xml"));

        assert.deepStrictEqual(facts, [
          {
            modules: {
              module: Option.some("counter"),
              modules: [
                {
                  fallbackPath: Option.none(),
                  id: "counter",
                  primaryPath: Option.some("modules/counter"),
                },
              ],
              primaryConfiguration: "modules/module_resolution.js",
              secondaryConfiguration: "modules/fallback_module_resolution.js",
            },
            response: "RESPONSE",
          },
        ]);

        const [counter] = facts;

        assert.deepStrictEqual(
          counter === undefined
            ? undefined
            : resolvePciModules(counter.modules, packageFile, (file) => listed.has(file)),
          {
            entry: Option.some("counter"),
            notices: [],
            routes: [{ id: "counter", kind: "primary", primary: "modules/counter.js" }],
          },
        );
      }),
  );

  it.effect(
    "give a PCI that names its module by the module attribute alone with no listed module and no configuration",
    () =>
      Effect.gen(function* moduleAttribute() {
        assert.deepStrictEqual(pciModulesIn(yield* accept("items/pci.xml")), [
          {
            modules: {
              module: Option.some("counter"),
              modules: [],
              primaryConfiguration: "modules/module_resolution.js",
              secondaryConfiguration: "modules/fallback_module_resolution.js",
            },
            response: "RESPONSE",
          },
        ]);
      }),
  );

  it("route a module from its own locations, else its configurations' paths, and every module the paths map", () => {
    /**
     * The package's two configurations, each case's PCI resolved against them. The oracle is the
     * implementation guide, written by hand: "The paths object provides a collection of AMD module
     * name to URL mappings" (§3.7.12.2); and "the primary and fallback locations to use for an
     * individual module" a `qti-interaction-module` gives are its own (§3.7.12.4), so no
     * configuration routes a module held at its own fallback to another file first (reading
     * `pci-configuration-waits`). So the entry `a`, which writes a fallback alone, loads from it
     * at once; `c`, which only the configuration names, loads from its path, every location `.js`
     * assumed (appendix D); and a module named by `module` alone that no configuration maps has no
     * location (R4).
     */
    const files = new Map([
      [
        "modules/module_resolution.js",
        JSON.stringify({ paths: { a: "modules/b", c: "modules/c" }, waitSeconds: 30 }),
      ],
      ["modules/fallback_module_resolution.js", JSON.stringify({ waitSeconds: 0 })],
    ]);
    const read = (file: string) => Option.fromUndefinedOr(files.get(file));
    const resolution = resolvePciModules(
      {
        module: Option.some("a"),
        modules: [{ fallbackPath: Option.some("modules/a"), id: "a", primaryPath: Option.none() }],
        primaryConfiguration: "modules/module_resolution.js",
        secondaryConfiguration: "modules/fallback_module_resolution.js",
      },
      read,
      () => true,
    );

    assert.deepStrictEqual(resolution, {
      entry: Option.some("a"),
      notices: [],
      routes: [
        { fallback: "modules/a.js", id: "a", kind: "fallback" },
        { id: "c", kind: "primary", primary: "modules/c.js" },
      ],
    });
    assert.deepStrictEqual(
      resolvePciModules(
        {
          module: Option.some("d"),
          modules: [],
          primaryConfiguration: "modules/module_resolution.js",
          secondaryConfiguration: "modules/fallback_module_resolution.js",
        },
        read,
        () => true,
      ),
      {
        entry: Option.some("d"),
        notices: [{ id: "d", kind: "pci-module-unresolved" }],
        routes: [
          { id: "a", kind: "primary", primary: "modules/b.js" },
          { id: "c", kind: "primary", primary: "modules/c.js" },
        ],
      },
    );
  });

  it("time a module's primary by the primary configuration alone, and only where a fallback follows it", () => {
    assert.deepStrictEqual(
      waitsUnder.map((primaryWait) => [
        routeUnder(primaryWait, Option.none()),
        routeUnder(primaryWait, Option.some("modules/fallback/a")),
      ]),
      waitsRouted.map((wait): readonly (readonly ModuleRoute[])[] => [
        [{ id: "a", kind: "primary", primary: "modules/a.js" }],
        [
          {
            fallback: "modules/fallback/a.js",
            id: "a",
            kind: "primary-then-fallback",
            primary: "modules/a.js",
            wait,
          },
        ],
      ]),
      "a primary alone holds no wait; one with a fallback holds the primary configuration's, 7 where it states none and none for 0, the guide's no timeout",
    );
  });

  it("notice a location naming no file of the package as it is written, an absolute one among them", () => {
    const written = [
      "https://cdn.example.com",
      "https://cdn.example.org/modules/a",
      "https://cdn.example.org/modules/a?v=1#x",
      "data:text/javascript,define()",
    ];

    assert.deepStrictEqual(
      written.map(
        (location) =>
          resolvePciModules(
            {
              module: Option.some("a"),
              modules: [
                { fallbackPath: Option.none(), id: "a", primaryPath: Option.some(location) },
              ],
              primaryConfiguration: "modules/module_resolution.js",
              secondaryConfiguration: "modules/fallback_module_resolution.js",
            },
            () => Option.none(),
            () => true,
          ).notices,
      ),
      written.map((location): readonly PciNotice[] => [
        { id: "a", kind: "pci-module-remote", location },
        { id: "a", kind: "pci-module-unresolved" },
      ]),
      "R5 names the location the module writes that names no file of the package",
    );
  });

  it.effect(
    `route each module location to the file reading \`pci-module-locations\` names, its query and fragment no part of it, its path decoded, over every location of the location box as a primary and as a fallback path: ${String(LOCATION_CASES)} cases`,
    (ctx) =>
      Effect.andThen(
        boxHolds(locationCase, LOCATION_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "every location of a start (none, ./, ../ or an absolute URL's), up to two folders of modules, b, ., .. and %2E%2E, a last segment of a, a.js, a.JS, a%2Ejs, ., .. or %2E%2E, with and without a query and a fragment, as a primary and as a fallback path",
              caseHang: Duration.seconds(30),
              coverage: requiredInSpace<LocationSituation>(locationSituations),
              generator: locationCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "reading `pci-module-locations`, transcribed here: a location names the file at its path, percent-decoded (RFC 3986 section 2.1) and its dot segments removed (section 5.2.4) from the package root, with .js appended unless that file already ends in .js (case-sensitively) or its last segment is a dot segment, which names a folder whose file .js is; its query and fragment name no part of the file, as reading `href-resolution` reads an href; a path climbing above the root names no file (reading `href-resolution`); and an absolute URL names no file of the package (R5)",
              },
              suite: "plate/pci-modules/locations",
            },
            ({ own, written }, c) =>
              Effect.sync(() => {
                const expected = expectedRoute(written);
                c.noteAll(expected.situations);

                const { routes } = resolvePciModules(
                  {
                    module: Option.some("a"),
                    modules: [
                      {
                        fallbackPath: own === "fallbackPath" ? Option.some(written) : Option.none(),
                        id: "a",
                        primaryPath: own === "primaryPath" ? Option.some(written) : Option.none(),
                      },
                    ],
                    primaryConfiguration: "modules/module_resolution.js",
                    secondaryConfiguration: "modules/fallback_module_resolution.js",
                  },
                  () => Option.none(),
                  () => true,
                );
                const [route] = routes;
                const location =
                  own === "primaryPath" && route?.kind === "primary"
                    ? Option.some(route.primary)
                    : own === "fallbackPath" && route?.kind === "fallback"
                      ? Option.some(route.fallback)
                      : Option.none();

                assert.deepStrictEqual(location, expected.routed, `${written} as a ${own}`);
              }),
          ),
        ),
      ),
  );

  it("route every module location of the PCI conformance cases to the file QTI 3.0.1 says it names", () => {
    for (const { citation, file, form, name, written } of locationCases) {
      if (form === "module") {
        const [route] = resolvePciModules(
          {
            module: Option.some("a"),
            modules: [{ fallbackPath: Option.none(), id: "a", primaryPath: Option.some(written) }],
            primaryConfiguration: "modules/module_resolution.js",
            secondaryConfiguration: "modules/fallback_module_resolution.js",
          },
          () => Option.none(),
          () => true,
        ).routes;

        assert.deepStrictEqual(
          route?.kind === "primary" ? Option.some(route.primary) : Option.none(),
          file,
          `${name} (${citation.source}): "${citation.quote}"`,
        );
      }
    }
  });

  it("route every module of the PCI conformance cases from its own paths, else its configurations'", () => {
    for (const { citation, fallback, id, name, own, primary, ...configurations } of routeCases) {
      const files = new Map<string, string>(
        [
          ["modules/module_resolution.js", configurations.primaryConfiguration] as const,
          ["modules/fallback_module_resolution.js", configurations.secondaryConfiguration] as const,
        ].flatMap(([file, configuration]) =>
          Option.toArray(
            Option.map(configuration, (held) => [file, JSON.stringify(held)] as const),
          ),
        ),
      );
      const route = resolvePciModules(
        {
          module: Option.some(id),
          modules: Option.toArray(Option.map(own, (paths) => ({ ...paths, id }))),
          primaryConfiguration: "modules/module_resolution.js",
          secondaryConfiguration: "modules/fallback_module_resolution.js",
        },
        (file) => Option.fromUndefinedOr(files.get(file)),
        () => true,
      ).routes.find((routed) => routed.id === id);
      const scriptOf = (location: Option.Option<string>) =>
        Option.map(location, (written) => (written.endsWith(".js") ? written : `${written}.js`));

      assert.deepStrictEqual(
        {
          fallback:
            route?.kind === "fallback" || route?.kind === "primary-then-fallback"
              ? Option.some(route.fallback)
              : Option.none(),
          primary:
            route?.kind === "primary" || route?.kind === "primary-then-fallback"
              ? Option.some(route.primary)
              : Option.none(),
        },
        { fallback: scriptOf(fallback), primary: scriptOf(primary) },
        `${name} (${citation.source}): "${citation.quote}"`,
      );
    }
  });
});
