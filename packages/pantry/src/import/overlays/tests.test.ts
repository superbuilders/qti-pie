/**
 * The bank layer's overlay builders' free tests: the rows `rowsOf` and `assembledRowsOf` write
 * restate the documents, as a direct walk of each XDM tree reads them.
 *
 * - **Includes** (readings `include-as-information-model`, `include-target` and
 *   `fragment-placement`): each include is a site, external or not, its target and its placement
 *   written exactly where the include names a document it may stand for.
 * - **Pieces**: a lexical form's split restates it, its value collapsed.
 * - **Names** (readings `unidentified-parts` and `ncname-names`): a bank's root section and item
 *   refs, and an item's stimulus refs, each named exactly where its identifier names something,
 *   collapsed.
 * - **Hrefs** (reading `href-resolution`): an item ref's href is compared by its entry path where it
 *   resolves.
 */
import { regex } from "arkregex";
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { array, constant, element, oneOf } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Array as Arr, Duration, Effect, Formatter, Option } from "effect";
import { contextsOf } from "#pantry/import/context.ts";
import { ownContext, ownViewOf } from "#pantry/import/fold.ts";
import type { DocumentView } from "#pantry/import/fold.ts";
import { piecesOf } from "#pantry/import/pieces.ts";
import {
  assembledRowsOf,
  itemRefPathsOf,
  rowsOf,
  structureNamesOf,
} from "#pantry/import/overlays/tests.ts";
import type {
  AssemblyInput,
  StructureName,
  TestIds,
  TestRows,
} from "#pantry/import/overlays/tests.ts";
import type { Composed } from "#pantry/model/composed.ts";
import { closedName } from "#pantry/model/xdm.ts";
import type {
  ClosedName,
  ElementKind,
  XdmChild,
  XdmClosedElement,
  XdmDocument,
} from "#pantry/model/xdm.ts";
import { comparedPath, oracleValueOf, resolveAttribute } from "#pantry/test/resolution.ts";
import { boxHolds } from "#pantry/test/box.ts";
import { searchWidth } from "#pantry/test/settings.ts";

/**
 * An element's attributes, as (name, lexical) pairs in order.
 */
type Attributes = readonly (readonly [ClosedName<Composed>, string])[];

/**
 * An element of a kind, with its attributes as (name, lexical) pairs and its children.
 *
 * @param kind - The kind.
 * @param attributes - The attributes, in order.
 * @param children - The children, in order.
 * @returns The element.
 */
const el = (
  kind: ElementKind<Composed>,
  attributes: Attributes,
  children: readonly XdmChild<Composed>[],
): XdmClosedElement<Composed> => ({
  _tag: "element",
  attributes: attributes.map(([handle, lexical]) => ({
    lexical,
    name: closedName(handle),
    references: [],
  })),
  children,
  governs: Option.none(),
  kind,
  namespaces: [],
  prefix: "",
});

/**
 * A document of one root element.
 *
 * @param root - The root.
 * @returns The document.
 */
const documentOf = (root: XdmClosedElement<Composed>): XdmDocument<Composed> => ({
  _tag: "document",
  charset: "utf-8",
  declaration: Option.none(),
  epilog: [],
  exportCharset: "utf-8",
  prolog: [],
  root,
});

/**
 * The manifest identifier of the package every case's documents are written under.
 */
const packageId = "P";

/**
 * View each of a package's documents and place it: in its own context, every
 * site's target found among the documents by path, and each in an assembly as the importer's
 * contexts read it.
 *
 * @param documents - The documents by path, in order.
 * @returns Each document's view and where it stands, in the same order.
 */
const idsOfPackage = (
  documents: readonly (readonly [string, XdmDocument<Composed>])[],
): readonly (readonly [DocumentView, TestIds])[] => {
  const listed = documents.map(([path, tree]) => {
    const view = ownViewOf(tree);

    return { attributes: view.attributes, named: true, path, rows: view.rows, tree, view };
  });
  const roots = new Map(listed.map(({ path, tree }) => [path, tree] as const));
  const rootAt = (at: string) => Option.fromNullishOr(roots.get(at));

  return contextsOf(listed).map(({ assembled, listed: { path, view } }) => [
    view,
    {
      assembled,
      entryAt: (at) => roots.has(at),
      package: packageId,
      path,
      targetAt: (at) =>
        Option.map(rootAt(at), (target) => ({ context: ownContext, rootKind: target.root.kind })),
    },
  ]);
};

/**
 * Read the rows of a package's documents, each viewed and placed by {@link idsOfPackage}.
 *
 * @param documents - The documents by path, in order.
 * @returns Each document's rows, in the same order.
 */
const rowsOfPackage = (
  documents: readonly (readonly [string, XdmDocument<Composed>])[],
): readonly TestRows[] => idsOfPackage(documents).map(([view, ids]) => rowsOf(view, ids));

/**
 * Read the names of a package's documents as the host's readings pass reads them
 * ({@link structureNamesOf}), each document's beside its rows.
 *
 * @param documents - The documents by path, in order.
 * @returns Each document's names and rows, in the same order.
 */
const namesOfPackage = (
  documents: readonly (readonly [string, XdmDocument<Composed>])[],
): readonly { readonly names: readonly StructureName[]; readonly rows: TestRows }[] =>
  idsOfPackage(documents).map(([view, ids]) => ({
    names: structureNamesOf(view, ids),
    rows: rowsOf(view, ids),
  }));

/**
 * Read the rows of a package's documents as {@link assembledRowsOf} reads them, each beside its
 * root's kind.
 *
 * @param documents - The documents by path, in order.
 * @returns Each document's rows and root kind, in the same order.
 */
const assemblyInputsOf = (
  documents: readonly (readonly [string, XdmDocument<Composed>])[],
): readonly AssemblyInput[] =>
  idsOfPackage(documents).map(([view, ids]) => ({
    rootKind: view.tree.root.kind,
    rows: rowsOf(view, ids),
  }));

/**
 * An item whose body holds one `xi:include` with the attributes given.
 *
 * @param attributes - The include's attributes.
 * @returns The item.
 */
const itemWithInclude = (attributes: Attributes): XdmDocument<Composed> =>
  documentOf(
    el(
      "qti-assessment-item",
      [["identifier", "I"]],
      [el("qti-item-body", [], [el("xi:include", attributes, [])])],
    ),
  );

/**
 * Read the rows of an item holding one include beside a listed section document, `s.xml`.
 *
 * @param include - The item.
 * @returns The item's rows.
 */
const includeRowsOf = (include: XdmDocument<Composed>): TestRows | undefined =>
  rowsOfPackage([
    ["t.xml", include],
    ["s.xml", documentOf(el("qti-assessment-section", [["identifier", "S"]], []))],
  ])[0];

/**
 * The prefixes an include's href of the include box is written with: none, `./` and `a/../`, which
 * keep it in the package, and a leading slash, a climb above the package root and a scheme with an
 * authority, which take it out (readings `absolute-hrefs` and `href-resolution`).
 */
const includePrefixes = ["", "./", "a/../", "/", "../", "https://example.org/"] as const;

/**
 * The paths an include's href of the include box names: the listed section document, `s.xml`, and
 * an entry the package does not hold.
 */
const includePaths = ["s.xml", "gone/s.xml"] as const;

/**
 * Draw an include's href of the include box: none, or a prefix of {@link includePrefixes} before a
 * path of {@link includePaths}.
 */
const includeHrefs: Gen<Option.Option<string>> = oneOf([
  constant(Option.none()),
  (source) =>
    Option.some(`${source.draw(element(includePrefixes))}${source.draw(element(includePaths))}`),
]);

/**
 * How many hrefs {@link includeHrefs} draws: none, and each of the 6 prefixes before each of the 2
 * paths.
 */
const INCLUDE_HREFS = 1 + 6 * 2;

/**
 * What the include box's oracle reads an include in an item's body to be, the item at `t.xml`
 * beside the listed section document `s.xml`: an href that resolves outside the package, by the law
 * oracle's own RFC 3986 resolver, is a site marked external with no target (reading
 * `include-target`); one that resolves in the package names its target where the manifest lists the
 * document, and none where the entry is missing, as an absent href names none.
 *
 * @param href - The include's href, none where it writes none.
 * @returns Whether its site is external, and how many targets, and so placements, it has.
 */
const includeReading = (
  href: Option.Option<string>,
): { readonly external: boolean; readonly targets: number } =>
  Option.match(href, {
    onNone: () => ({ external: false, targets: 0 }),
    onSome: (written) => {
      const resolution = resolveAttribute({
        bases: [],
        document: "t.xml",
        lexical: written,
        whiteSpace: "collapse",
      });

      return {
        external: resolution.scope === "external",
        targets: resolution.scope === "entry" && resolution.path === "s.xml" ? 1 : 0,
      };
    },
  });

/**
 * The parents an include of the placement box stands under in an item's body: the body itself and
 * a `div`, whose content is flow content, and a `p`, whose content is phrasing content alone.
 */
const includeHolders = ["qti-item-body", "div", "p"] as const;

/**
 * Draw a parent of the placement box ({@link includeHolders}).
 */
const includeHolder: Gen<(typeof includeHolders)[number]> = (source) =>
  source.draw(element(includeHolders));

/**
 * How many parents {@link includeHolder} draws: the item's body, a div and a p.
 */
const INCLUDE_HOLDERS = 3;

describe("import/overlays/tests.ts, includes", () => {
  it.effect(
    `writes an include in an item's body its target and Inclusion exactly where its href names a listed document, which Include target refuses otherwise, and none where its href resolves outside the package, so nothing fetches it: ${String(INCLUDE_HREFS)} hrefs`,
    (ctx) =>
      Effect.andThen(
        boxHolds(includeHrefs, INCLUDE_HREFS),
        searched(
          ctx,
          exhaust(
            {
              box: `an include in an item's body writing no href, or one of 6 prefixes, none, ./, a/../, /, ../ and a scheme with an authority, before s.xml, the listed document, or gone/s.xml, a missing entry, ${String(INCLUDE_HREFS)}`,
              caseHang: Duration.seconds(10),
              concurrency: searchWidth,
              coverage: requiredInSpace<"absent" | "external" | "listed" | "missing">([
                "absent",
                "external",
                "listed",
                "missing",
              ]),
              generator: includeHrefs,
              literal: Formatter.format,
              oracle: {
                kind: "second-implementation",
                name: "the law oracle's RFC 3986 resolver (#pantry/test/resolution.ts) with reading `include-target` and the href scopes of readings `absolute-hrefs` and `href-resolution`: a scheme, a leading / and a path that climbs above the package root are outside the package, and such an include is stored as written and never resolved; an in-package include names a document the manifest lists, or the package is refused under Include target, and an include with no href names none",
              },
              suite: "import/overlays-tests-include-hrefs",
            },
            (href, c) =>
              Effect.sync(() => {
                const expected = includeReading(href);
                if (Option.isNone(href)) {
                  c.note("absent");
                } else if (expected.external) {
                  c.note("external");
                } else {
                  c.note(expected.targets === 1 ? "listed" : "missing");
                }

                const rows = includeRowsOf(
                  itemWithInclude(
                    Option.toArray(Option.map(href, (written) => ["href", written] as const)),
                  ),
                );

                assert.deepStrictEqual(
                  {
                    inclusions: rows?.Inclusion.size,
                    targets: rows?.SiteTarget.size,
                  },
                  {
                    inclusions: expected.targets,
                    targets: expected.targets,
                  },
                );
              }),
          ),
        ),
      ),
  );

  it.effect(
    `writes no site for an include under a parent whose model gives no Include, as under qti-custom-operator, whatever its href: ${String(INCLUDE_HREFS)} hrefs`,
    (ctx) =>
      Effect.andThen(
        boxHolds(includeHrefs, INCLUDE_HREFS),
        searched(
          ctx,
          exhaust(
            {
              box: `an include under qti-custom-operator writing no href or each of the include box's 12, ${String(INCLUDE_HREFS)}`,
              caseHang: Duration.seconds(10),
              concurrency: searchWidth,
              coverage: requiredInSpace<"absent" | "written">(["absent", "written"]),
              generator: includeHrefs,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "reading `include-as-information-model`: only a parent whose content model holds an explicit include particle reads an include as Include; qti-custom-operator's lax content (operator-foreign-content's shape) holds the include as written, so it is no site and needs no target",
              },
              suite: "import/overlays-tests-include-lax",
            },
            (href, c) =>
              Effect.sync(() => {
                c.note(Option.isSome(href) ? "written" : "absent");

                const operator = el(
                  "qti-custom-operator",
                  [],
                  [
                    el(
                      "xi:include",
                      Option.toArray(Option.map(href, (written) => ["href", written] as const)),
                      [],
                    ),
                  ],
                );
                const rows = includeRowsOf(
                  documentOf(
                    el(
                      "qti-assessment-item",
                      [["identifier", "I"]],
                      [
                        el(
                          "qti-response-processing",
                          [],
                          [
                            el(
                              "qti-response-condition",
                              [],
                              [el("qti-response-if", [], [operator])],
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                );

                assert.deepStrictEqual(
                  {
                    inclusions: rows?.Inclusion.size,
                    targets: rows?.SiteTarget.size,
                  },
                  { inclusions: 0, targets: 0 },
                );
              }),
          ),
        ),
      ),
  );

  it.effect(
    `places a child instance for an include only where it may stand for its target's root, a div fragment: under the item's body and a div, none under a paragraph, which Include root refuses: ${String(INCLUDE_HOLDERS)} parents`,
    (ctx) =>
      Effect.andThen(
        boxHolds(includeHolder, INCLUDE_HOLDERS),
        searched(
          ctx,
          exhaust(
            {
              box: `an include of a div fragment under the item's body, a div in it or a p in it, ${String(INCLUDE_HOLDERS)}`,
              caseHang: Duration.seconds(10),
              concurrency: searchWidth,
              coverage: requiredInSpace<"placed" | "refused">(["placed", "refused"]),
              generator: includeHolder,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "readings `include-as-information-model` and `fragment-placement`: an include places its target only where IncludeRoot gives its parent the target's root; a div, flow content, may stand under the item's body and under a div, and never under a p, whose content is phrasing content, so there Include root refuses the include, the fragment places nowhere in the item, and is judged as its own document",
              },
              suite: "import/overlays-tests-include-placement",
            },
            (holder, c) =>
              Effect.sync(() => {
                const children = holder === "p" ? 0 : 1;
                c.note(children === 1 ? "placed" : "refused");

                const include = el("xi:include", [["href", "f.xml"]], []);
                const fragment = documentOf(
                  el(
                    "div",
                    [],
                    [el("qti-hottext-interaction", [["response-identifier", "RESPONSE"]], [])],
                  ),
                );
                const body =
                  holder === "qti-item-body"
                    ? el("qti-item-body", [], [include])
                    : el("qti-item-body", [], [el(holder, [], [include])]);
                const documents = assemblyInputsOf([
                  ["i.xml", documentOf(el("qti-assessment-item", [["identifier", "I"]], [body]))],
                  ["f.xml", fragment],
                ]);
                const itemRoot = [...assembledRowsOf(documents).Instance.values()].find(
                  ({ rootKind }) => rootKind === "qti-assessment-item",
                );

                assert.deepStrictEqual(
                  {
                    children: itemRoot?.children.length,
                    targets: documents[0]?.rows.SiteTarget.size,
                  },
                  { children, targets: 1 },
                );
              }),
          ),
        ),
      ),
  );
});

/**
 * The characters a lexical form is written over in the pieces box.
 */
const piecesAlphabet = [" ", "\t", "\n", "a", "b"] as const;

/**
 * Every text of at most five characters over {@link piecesAlphabet}.
 */
const piecesTexts = array(element(piecesAlphabet), { max: 5, min: 0 });

/**
 * A text of XML's whitespace alone, space, tab, line feed and carriage return, or none.
 */
const whitespaceOnly = regex("^[\t\n\r ]*$", "u");

/**
 * A text that begins and ends with a character that is no whitespace.
 */
const nonSpaceEnds = regex("^\\S(?:.*\\S)?$", "su");

describe("import/overlays/tests.ts, pieces", () => {
  it.effect("splits a lexical form into whitespace, its collapsed value and whitespace", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "every text of at most 5 characters over space, tab, line feed, a and b, 3,906",
          caseHang: Duration.seconds(10),
          concurrency: searchWidth,
          coverage: requiredInSpace<"empty" | "padded" | "bare">(["empty", "padded", "bare"]),
          generator: piecesTexts,
          literal: (characters) => JSON.stringify(characters.join("")),
          oracle: {
            kind: "universal",
            name: "the split's round trip, lead ‖ value ‖ trail = lexical, with XML Schema Part 2 §4.3.6's collapse as the specification of the value's ends",
          },
          suite: "import/overlays-tests-pieces",
        },
        (characters: readonly string[], c) =>
          Effect.sync(() => {
            const lexical = characters.join("");
            const { lead, trail, value } = piecesOf(lexical);
            if (value === "") {
              c.note("empty");
            } else {
              c.note(lexical === value ? "bare" : "padded");
            }

            assert.deepStrictEqual(
              [lead, value, trail],
              [
                lexical.slice(0, lead.length),
                lexical.slice(lead.length, lead.length + value.length),
                lexical.slice(lead.length + value.length),
              ],
              "the pieces are the spans of the lexical form their lengths cut, in order",
            );
            assert.match(lead, whitespaceOnly);
            assert.match(trail, whitespaceOnly);
            assert.isTrue(value === "" || nonSpaceEnds.test(value), JSON.stringify(value));
            assert.strictEqual(value === "", whitespaceOnly.test(lexical));
          }),
      ),
    ),
  );
});

/**
 * An identifier as the names box writes it: unwritten, bare, padded, or whitespace alone.
 */
const identifierForms: readonly [Option.Option<string>, ...Option.Option<string>[]] = [
  Option.none(),
  Option.some("a"),
  Option.some(" a\t"),
  Option.some("  "),
];

/**
 * A bank and an item whose names and stimulus refs each write one of {@link identifierForms}: a
 * bank's root section holding two item refs, and an item holding two stimulus refs.
 *
 * @param forms - The five elements' identifiers, in document order.
 * @returns The two documents by path.
 */
const namesDocuments = (
  forms: readonly Option.Option<string>[],
): readonly (readonly [string, XdmDocument<Composed>])[] => {
  const written = (at: number): readonly (readonly [ClosedName<Composed>, string])[] =>
    Option.toArray(Option.flatten(Arr.get(forms, at))).map((form) => ["identifier", form] as const);

  return [
    [
      "b.xml",
      documentOf(
        el(
          "qti-assessment-section",
          [...written(0), ["visible", "false"]],
          [
            el("qti-assessment-item-ref", [...written(1), ["href", "i.xml"]], []),
            el("qti-assessment-item-ref", [...written(2), ["href", "i.xml"]], []),
          ],
        ),
      ),
    ],
    [
      "i.xml",
      documentOf(
        el(
          "qti-assessment-item",
          [["identifier", "I"]],
          [
            el("qti-assessment-stimulus-ref", [...written(3), ["href", "a.xml"]], []),
            el("qti-assessment-stimulus-ref", [...written(4), ["href", "b.xml"]], []),
          ],
        ),
      ),
    ],
  ];
};

/**
 * The kinds whose identifier a `Named` or a `StimulusRef` row holds.
 */
const identifiedKinds: ReadonlySet<string> = new Set([
  "qti-assessment-item-ref",
  "qti-assessment-section",
  "qti-assessment-stimulus-ref",
]);

/**
 * Read each identified element's collapsed identifier by a direct pre-order walk of the XDM tree,
 * which numbers the document node 0 and each element after its parent, as a tree's `start` does:
 * none for one that writes no identifier, nor for a section or an item ref whose collapsed
 * identifier is empty, which is no NCName and so names nothing (spec reading `ncname-names`). Empty
 * is the one such form {@link identifierForms} writes; a stimulus ref keeps its row whatever it
 * spells.
 *
 * @param doc - The document.
 * @returns Each identified element's start, with its identifier collapsed, where it has a row.
 */
const identifiersByWalk = (doc: XdmDocument<Composed>): ReadonlyMap<bigint, string> => {
  const found = new Map<bigint, string>();
  let next = 1n;
  const visit = (node: XdmClosedElement<Composed>): void => {
    const start = next;
    next += 1n;
    const form = node.attributes.find(
      (attribute) => attribute.name._tag === "closed" && attribute.name.handle === "identifier",
    );
    const collapsed = form?.lexical.replaceAll(regex("^[\t\n\r ]+|[\t\n\r ]+$", "gu"), "");
    if (
      collapsed !== undefined &&
      identifiedKinds.has(node.kind) &&
      (collapsed !== "" || node.kind === "qti-assessment-stimulus-ref")
    ) {
      found.set(start, collapsed);
    }

    for (const child of node.children) {
      if (child._tag === "element") {
        visit(child);
      }
    }
  };
  visit(doc.root);

  return found;
};

/**
 * The identifiers of the `Named` rows of a bank's item refs: one bank holding an item ref of each
 * identifier, in order.
 *
 * The bank's root section is its document's first element in document order, so every Named row
 * after the first by `start` is an item ref's.
 *
 * @param identifiers - The item refs' identifiers, as written.
 * @returns The bank's item ref rows' identifiers, in one list per document.
 */
const itemRefsOf = (identifiers: readonly string[]): readonly (readonly string[])[] =>
  namesOfPackage([
    [
      "b.xml",
      documentOf(
        el(
          "qti-assessment-section",
          [
            ["identifier", "B"],
            ["visible", "false"],
          ],
          identifiers.map((identifier) =>
            el(
              "qti-assessment-item-ref",
              [
                ["identifier", identifier],
                ["href", "i.xml"],
              ],
              [],
            ),
          ),
        ),
      ),
    ],
  ]).map(({ names }) => names.slice(1).map(({ identifier }) => identifier));

describe("import/overlays/tests.ts, names", () => {
  it.effect(
    "reads a name or writes a StimulusRef row exactly where its element writes an identifier that names something, holding it collapsed",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "a bank's three names, its root section and two item refs, and an item's two stimulus refs, each identifier unwritten, bare, padded or blank, 1,024",
            caseHang: Duration.seconds(10),
            concurrency: searchWidth,
            coverage: requiredInSpace<"unwritten" | "written">(["unwritten", "written"]),
            generator: array(element(identifierForms), { max: 5, min: 5 }),
            literal: Formatter.format,
            oracle: {
              kind: "second-implementation",
              name: "a direct pre-order walk of the XDM tree, with XML Schema Part 2 §4.3.6's collapse: an element that writes no identifier names nothing, so it has no row (reading `unidentified-parts`), nor does a bank's section or item ref whose identifier is blank (reading `ncname-names`)",
            },
            suite: "import/overlays-tests-names",
          },
          (forms: readonly Option.Option<string>[], c) =>
            Effect.sync(() => {
              for (const form of forms) {
                c.note(Option.isSome(form) ? "written" : "unwritten");
              }

              const documents = namesDocuments(forms);
              assert.deepStrictEqual(
                namesOfPackage(documents).map(
                  ({ names, rows }) =>
                    new Map(
                      [...names, ...rows.StimulusRef.values()].map(
                        ({ identifier, start }) => [start, identifier] as const,
                      ),
                    ),
                ),
                documents.map(([, doc]) => identifiersByWalk(doc)),
              );
            }),
        ),
      ),
  );

  it.effect(
    "reads no name for an item ref whose identifier is no NCName, and one for each that is",
    () =>
      Effect.sync(() => {
        assert.deepStrictEqual(
          itemRefsOf(["1x", "1x"]),
          [[]],
          "1x, a leading digit, is no NCName, so it names nothing: no Named row, and its value domain refuses it alone (reading `ncname-names`, decision 457 (2))",
        );
        assert.deepStrictEqual(
          itemRefsOf(["x𝔸", "S1"]),
          [["S1"]],
          "x𝔸 holds a character no NCName holds, so only S1 names something",
        );
        assert.deepStrictEqual(
          itemRefsOf(["S1", " S2\t"]),
          [["S1", "S2"]],
          "S1 and a padded S2 each name something, S2 collapsed",
        );
      }),
  );

  it("writes a Named row for each name of a test, which heads an assembly of its own", () => {
    /**
     * Oracle: reading `inclusion-cycles`'s assembled documents, written out by hand: a test is
     * assembled whether or not it holds a site (`assembledRoots`), so its part, its section and its
     * item ref each have a Named row (reading `test-identifier-namespace`), and the test its
     * AssembledDocument row. Bound: one test of one part, section and item ref.
     */
    const test = documentOf(
      el(
        "qti-assessment-test",
        [["identifier", "T"]],
        [
          el(
            "qti-test-part",
            [
              ["identifier", "P"],
              ["navigation-mode", "linear"],
              ["submission-mode", "individual"],
            ],
            [
              el(
                "qti-assessment-section",
                [
                  ["identifier", "S"],
                  ["visible", "true"],
                ],
                [
                  el(
                    "qti-assessment-item-ref",
                    [
                      ["identifier", "I"],
                      ["href", "i.xml"],
                    ],
                    [],
                  ),
                ],
              ),
            ],
          ),
        ],
      ),
    );

    assert.deepStrictEqual(
      namesOfPackage([["t.xml", test]]).map(({ names, rows }) => [
        names.length,
        rows.AssembledDocument.size,
      ]),
      [[3, 1]],
    );
  });
});

/**
 * The paths a bank of the hrefs box sits at: the package root and two directories below it.
 */
const hrefDocuments = ["b.xml", "d/b.xml", "d/e/b.xml"] as const;

/**
 * The item ref hrefs of the box: relative ones that resolve or climb out of the package, external
 * ones with a scheme, an authority or a leading slash, one with params, one padded, one
 * percent-encoded, and the empty one.
 */
const hrefForms = [
  "i.xml",
  "../i.xml",
  "../../i.xml",
  "./a/../i.xml",
  "http://h/x.xml",
  "//h/x.xml",
  "/abs.xml",
  "mailto:x",
  "i.xml?q=1#f",
  " i.xml ",
  "%69.xml",
  "",
] as const;

describe("import/overlays/tests.ts, hrefs", () => {
  it.effect(
    "compares an item ref's href by its entry path where it resolves, and by its path as written otherwise, at any directory",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "a bank at b.xml, d/b.xml or d/e/b.xml whose item ref writes each of 12 hrefs, 36 cases",
            caseHang: Duration.seconds(10),
            concurrency: searchWidth,
            coverage: requiredInSpace<"entry" | "as written">(["entry", "as written"]),
            generator: (source) => ({
              document: source.draw(element(hrefDocuments)),
              href: source.draw(element(hrefForms)),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "second-implementation",
              name: "the law oracle's RFC 3986 resolver and its compared path (#pantry/test/resolution.ts), with reading `href-resolution`: an href that resolves is compared by its entry path, and one that does not by its path as written, its params aside, as a manifest href is",
            },
            suite: "import/overlays-tests-hrefs",
          },
          ({ document, href }, c) =>
            Effect.sync(() => {
              const resolution = resolveAttribute({
                bases: [],
                document,
                lexical: href,
                whiteSpace: "collapse",
              });
              const resolved = resolution.scope === "entry";
              c.note(resolved ? "entry" : "as written");

              const bank = documentOf(
                el(
                  "qti-assessment-section",
                  [
                    ["identifier", "B"],
                    ["visible", "false"],
                  ],
                  [
                    el(
                      "qti-assessment-item-ref",
                      [
                        ["identifier", "I"],
                        ["href", href],
                      ],
                      [],
                    ),
                  ],
                ),
              );
              assert.deepStrictEqual(
                idsOfPackage([[document, bank]]).flatMap(([view, ids]) =>
                  itemRefPathsOf(view, ids).map(({ resolved: entry, target }) => ({
                    entry,
                    target,
                  })),
                ),
                [
                  {
                    entry: resolved,
                    target: comparedPath(resolution, oracleValueOf(href, "collapse")),
                  },
                ],
              );
            }),
        ),
      ),
  );
});
