import { assert, describe, it } from "@effect/vitest";
import { drawn, exhaust, explore } from "@bjornpagen/testing/explore";
import { required, requiredInSpace } from "@bjornpagen/testing/features";
import { characterOf, element, int, shuffled, string } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { notesOnly } from "@bjornpagen/testing/sense";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { Array as Arr, Effect, Equal, Formatter, Option, Result } from "effect";
import { canonicalize } from "@qti-pie/crust/canonical.ts";
import { classify, UTF_8 } from "@qti-pie/crust/charset.ts";
import { composed } from "#pantry/grammar/compose.ts";
import { assemble } from "#pantry/model/assemble.ts";
import type { AssembleError } from "#pantry/model/assemble.ts";
import { foldGrammarOf } from "#pantry/model/composed.ts";
import { names } from "#pantry/model/names.ts";
import type { Composed } from "#pantry/model/composed.ts";
import { fold } from "#pantry/model/folds.ts";
import { toXmlDocument } from "#pantry/model/unshred.ts";
import { flatten } from "#pantry/model/xdm.ts";
import type {
  DocumentRow,
  FlatRows,
  NodeRow,
  XdmChild,
  XdmClosedElement,
  XdmDocument,
} from "#pantry/model/xdm.ts";
import {
  anyRoot,
  caseHang,
  corrupt,
  corruption,
  familiesOf,
  featuresOf,
  isRowCorruption,
  rowVariants,
  situationsOf,
  xdmDocument,
} from "#pantry/test/gen/xdm.ts";
import type {
  GeneratedXdm,
  InvalidVariant,
  VariantField,
  VariantTarget,
  XdmFamily,
  XdmFeature,
} from "#pantry/test/gen/xdm.ts";
import { rowSetOf } from "#pantry/test/row-sets.ts";
import { searchWidth } from "#pantry/test/settings.ts";

/**
 * The composed grammar every property draws its trees over.
 */
const grammar = Result.getOrThrow(composed());

/**
 * The trees every property is checked over: the one generator's, over the composed grammar, up to
 * 200 nodes and depth 7 a tree.
 */
const documents = xdmDocument(grammar, new Set(), anyRoot);

/**
 * The lists of {@link FlatRows} other than the document row.
 */
type RowList = Exclude<keyof FlatRows<Composed>, "document">;

/**
 * Every list of rows, each shuffled by the case.
 */
const rowLists = [
  "attributeEntities",
  "attributes",
  "comments",
  "doctypes",
  "encodingDecls",
  "entityRefs",
  "namespaces",
  "nodes",
  "openAttributeEntities",
  "openAttributes",
  "openElementNames",
  "pis",
  "sdDecls",
  "texts",
  "whitespace",
  "xmlDecls",
] as const satisfies readonly RowList[];

/**
 * The lists whose rows a node row names by its kind, so each must be there: the rows of character
 * data and the doctype, and a foreign element's name.
 */
const keyedLists = [
  "comments",
  "doctypes",
  "entityRefs",
  "openElementNames",
  "pis",
  "texts",
  "whitespace",
] as const satisfies readonly RowList[];

/**
 * Shuffle every list of a document's rows, as a scan in any order returns them.
 *
 * @param rows - The rows.
 * @returns A generator of the same rows, each list in a drawn order.
 */
const shuffledRows =
  (rows: FlatRows<Composed>): Gen<FlatRows<Composed>> =>
  (source) => {
    const shuffle = <Row>(list: readonly Row[]): readonly Row[] =>
      source.draw(shuffled(list, { max: list.length, min: list.length }));

    return {
      attributeEntities: shuffle(rows.attributeEntities),
      attributes: shuffle(rows.attributes),
      comments: shuffle(rows.comments),
      doctypes: shuffle(rows.doctypes),
      document: rows.document,
      encodingDecls: shuffle(rows.encodingDecls),
      entityRefs: shuffle(rows.entityRefs),
      namespaces: shuffle(rows.namespaces),
      nodes: shuffle(rows.nodes),
      openAttributeEntities: shuffle(rows.openAttributeEntities),
      openAttributes: shuffle(rows.openAttributes),
      openElementNames: shuffle(rows.openElementNames),
      pis: shuffle(rows.pis),
      sdDecls: shuffle(rows.sdDecls),
      texts: shuffle(rows.texts),
      whitespace: shuffle(rows.whitespace),
      xmlDecls: shuffle(rows.xmlDecls),
    };
  };

/**
 * Fold a generated tree, which is total on the trees the generator builds.
 *
 * @param generated - The case.
 * @returns Its folded rows.
 */
const foldedOf = (generated: GeneratedXdm) =>
  Effect.orDie(Effect.fromResult(fold(generated.document, foldGrammarOf(grammar))));

/**
 * Assemble rows that must be refused.
 *
 * @param rows - The rows.
 * @returns The refusal; a failure with the document when they assemble.
 */
const refusalOf = (rows: FlatRows<Composed>) => Effect.flip(Effect.fromResult(assemble(rows)));

/**
 * Read a refusal as the list it names and how its row leaves the image, or its tag when it is not
 * a row outside the image.
 *
 * @param refusal - The refusal.
 * @returns The list and the departure's tag, or the refusal's tag.
 */
const departureOf = (refusal: AssembleError): readonly [string, string] =>
  refusal._tag === "RowsOutsideImage"
    ? [refusal.rows, refusal.departure._tag]
    : [refusal._tag, refusal.message];

/**
 * The prefixes an element of the small box is written with.
 */
const smallPrefixes = ["", "q"] as const;

/**
 * The governing types an element of the small box has, none among them.
 */
const smallGoverns: readonly Option.Option<string>[] = [
  Option.some("g"),
  Option.some("h"),
  Option.none(),
];

/**
 * Every element of the small box over its children: of kind `p`, under each prefix and governing
 * type.
 *
 * @param children - Its children.
 * @returns The elements.
 */
const elementsOver = (
  children: readonly XdmChild<Composed>[],
): readonly XdmClosedElement<Composed>[] =>
  smallPrefixes.flatMap((prefix) =>
    smallGoverns.map((governs): XdmClosedElement<Composed> => ({
      _tag: "element",
      attributes: [],
      children,
      governs,
      kind: "p",
      namespaces: [],
      prefix,
    })),
  );

/**
 * Every forest of the small box of exactly `size` nodes: each first subtree, then each forest of
 * the rest. A subtree of one node is a text, a comment or an empty element, and one of more is an
 * element over a forest of the rest.
 *
 * @param size - The nodes the forest holds.
 * @returns The forests.
 */
const forestsOf = (size: number): readonly (readonly XdmChild<Composed>[])[] =>
  size === 0
    ? [[]]
    : Array.from({ length: size }, (_, at) => at + 1).flatMap((first) =>
        [
          ...(first === 1
            ? ([
                { _tag: "text", value: "t" },
                { _tag: "comment", value: "c" },
              ] as const)
            : []),
          ...forestsOf(first - 1).flatMap(elementsOver),
        ].flatMap((tree) => forestsOf(size - first).map((rest) => [tree, ...rest])),
      );

/**
 * The nodes the small box's documents hold below the document node, at most.
 */
const SMALL_NODES = 3;

/**
 * Every document of the small box: at most {@link SMALL_NODES} nodes below the document node, the
 * root element's subtree and a doctype and comments around it.
 */
const smallDocuments: readonly XdmDocument<Composed>[] = Array.from(
  { length: SMALL_NODES },
  (_, below) => below,
).flatMap((below) =>
  forestsOf(below)
    .flatMap(elementsOver)
    .flatMap((root) =>
      Array.from({ length: SMALL_NODES - below }, (_, around) => around).flatMap((around) =>
        [false, true]
          .filter((doctype) => Number(doctype) <= around)
          .flatMap((doctype) =>
            Array.from({ length: around - Number(doctype) + 1 }, (_, prolog) => prolog).map(
              (prolog): XdmDocument<Composed> => ({
                _tag: "document",
                charset: "utf-8",
                declaration: Option.none(),
                epilog: Array.from({ length: around - Number(doctype) - prolog }, () => ({
                  _tag: "comment",
                  value: "e",
                })),
                exportCharset: UTF_8,
                prolog: [
                  ...(doctype ? [{ _tag: "doctype", value: "<!DOCTYPE p>" } as const] : []),
                  ...Array.from(
                    { length: prolog },
                    () => ({ _tag: "comment", value: "c" }) as const,
                  ),
                ],
                root,
              }),
            ),
          ),
      ),
    ),
);

/**
 * The longest export label the export-charset box holds.
 */
const LABEL_LENGTH = 5;

/**
 * A document of one element and nothing around it, exported in UTF-8.
 */
const oneElement: XdmDocument<Composed> = {
  _tag: "document",
  charset: "UTF-8",
  declaration: Option.none(),
  epilog: [],
  exportCharset: UTF_8,
  prolog: [],
  root: {
    _tag: "element",
    attributes: [],
    children: [],
    governs: Option.none(),
    kind: "p",
    namespaces: [],
    prefix: "",
  },
};

/**
 * A row's text: every field, by name, as a string.
 *
 * @param row - The row.
 * @returns The text.
 */
const lineOf = (row: DocumentRow | FlatRows<Composed>[RowList][number]): string =>
  Object.entries(row)
    .toSorted(([left], [right]) => (left < right ? -1 : 1))
    .map(([field, value]) => `${field}=${String(value)}`)
    .join(";");

/**
 * The rows' canonical form, the oracle's key: every list's rows as sorted text. Rows are keyed by
 * positions and names, never by a drawn id, so two sets of rows are one exactly when their
 * canonical forms are.
 *
 * @param rows - The rows, with no attribute rows.
 * @returns The canonical form.
 */
const canonicalOf = (rows: FlatRows<Composed>): string =>
  Object.entries({
    comments: rows.comments,
    doctypes: rows.doctypes,
    document: [rows.document],
    nodes: rows.nodes,
    texts: rows.texts,
  })
    .toSorted(([left], [right]) => (left < right ? -1 : 1))
    .map(([list, held]) => `${list}: ${held.map(lineOf).toSorted().join(" | ")}`)
    .join("\n");

/**
 * Every document of the small box by its rows' canonical form: the image the oracle reads.
 */
const smallImage: ReadonlyMap<string, XdmDocument<Composed>> = new Map(
  smallDocuments.map((document) => [canonicalOf(flatten(document)), document]),
);

/**
 * An edit of one field of one node row, to a value of the field's type.
 */
type NodeEdit =
  | { readonly field: "at" | "end" | "parent" | "start"; readonly value: bigint }
  | { readonly field: "kind"; readonly value: NodeRow<Composed>["kind"] }
  | { readonly field: "governs"; readonly value: Option.Option<string> }
  | { readonly field: "prefix"; readonly value: string };

/**
 * Apply an edit to a node row.
 *
 * @param row - The row.
 * @param edit - The edit.
 * @returns The row with the edited field.
 */
const editedRow = (row: NodeRow<Composed>, edit: NodeEdit): NodeRow<Composed> => {
  switch (edit.field) {
    case "at":
    case "end":
    case "start":
    case "parent":
    case "prefix": {
      return { ...row, [edit.field]: edit.value };
    }
    case "governs": {
      return { ...row, governs: edit.value };
    }
    case "kind": {
      return { ...row, kind: edit.value };
    }
  }
};

/**
 * Every edit of a node row's fields the small box makes: each slot, interval bound and parent
 * position from 0 to 4, past every node of the box's documents (at most 4 nodes, starts 0 to 3),
 * each kind of the box, and each prefix and governing type, all but the row's own value.
 *
 * @param row - The row.
 * @returns The edits.
 */
const editsOf = (row: NodeRow<Composed>): readonly NodeEdit[] => {
  const bounds = [0n, 1n, 2n, 3n, 4n];
  const kinds = ["document", "p", "text", "comment", "doctype"] as const;
  const edits: readonly NodeEdit[] = [
    ...(["at", "end", "parent", "start"] as const).flatMap((field) =>
      bounds.map((value): NodeEdit => ({ field, value })),
    ),
    ...kinds.map((value): NodeEdit => ({ field: "kind", value })),
    ...smallPrefixes.map((value): NodeEdit => ({ field: "prefix", value })),
    ...smallGoverns.map((value): NodeEdit => ({ field: "governs", value })),
  ];

  return edits.filter((edit) => !Equal.equals(row[edit.field], edit.value));
};

/**
 * One case of the small box: a document's rows, unedited or with one node row's field edited.
 */
interface SmallCase {
  readonly document: number;
  readonly edit: Option.Option<{ readonly edit: NodeEdit; readonly node: number }>;
}

/**
 * The documents the small box edits: each shape once, every element unprefixed and governed by
 * `g`.
 */
const editedDocuments = smallDocuments.filter((document) =>
  flatten(document).nodes.every(
    ({ governs, kind, prefix }) => prefix === "" && (kind !== "p" || Option.contains(governs, "g")),
  ),
);

/**
 * Every case of the small box.
 */
const smallCases: readonly SmallCase[] = editedDocuments.flatMap((document, at) => {
  const { nodes } = flatten(document);

  return [
    { document: at, edit: Option.none() },
    ...nodes.flatMap((row, node) =>
      editsOf(row).map((edit) => ({ document: at, edit: Option.some({ edit, node }) })),
    ),
  ];
});

/**
 * Write a small case's rows.
 *
 * @param drawnCase - The case.
 * @returns The rows of its document, with its edit applied.
 */
const smallRowsOf = ({ document, edit }: SmallCase): FlatRows<Composed> => {
  const rows = flatten(Arr.getUnsafe(editedDocuments, document));

  return Option.match(edit, {
    onNone: () => rows,
    onSome: ({ edit: change, node }) => ({
      ...rows,
      nodes: rows.nodes.map((row, at) => (at === node ? editedRow(row, change) : row)),
    }),
  });
};

/**
 * What the small box must reach: rows the image holds and rows it does not, and an edit of every
 * field.
 */
type SmallFeature = "inside" | "outside" | NodeEdit["field"];

describe("assemble", () => {
  it.effect(
    "gives back every generated tree from its rows, every list in any order, up to the order of its sets, to the same canonical bytes",
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            caseHang,
            coverage: required<XdmFeature | XdmFamily>(
              [
                "element",
                "wildcard",
                "text",
                "ws",
                "comment",
                "pi",
                "entityRef",
                "attribute",
                "openName",
                "repeatedOpenClass",
                "doctype",
              ],
              { cases: 300, sense: notesOnly },
            ),
            draw: drawn(documents),
            floor: 38,
            kept: [],
            literal: Formatter.format,
            oracle: {
              kind: "universal",
              name: "the round trip assemble ∘ flatten = id up to the order of each element's attributes and namespace declarations, sets, so held by the rows they flatten to, and the canonical bytes of the tree assembled equal to the source tree's; row order is not data",
            },
            shrink: completeShrink,
            steerEvery: 16,
            suite: "model/assemble-round-trip",
          },
          (generated, c) =>
            Effect.gen(function* roundTrip() {
              c.noteAll(featuresOf(generated.document));
              c.noteAll(familiesOf(generated.model));

              const rows = c.draw(shuffledRows(flatten(generated.document)));
              const assembled = yield* Effect.fromResult(assemble(rows));

              assert.deepStrictEqual(rowSetOf(assembled), rowSetOf(generated.document));
              assert.deepStrictEqual(
                Result.getOrThrow(canonicalize(toXmlDocument(assembled, names))),
                Result.getOrThrow(canonicalize(toXmlDocument(generated.document, names))),
              );
            }),
        ),
      ),
  );

  it.effect("refuses each named row variant as a node row outside flatten's image", (ctx) =>
    searched(
      ctx,
      explore(
        {
          caseHang,
          coverage: required<InvalidVariant | VariantField | VariantTarget>(rowVariants, {
            cases: 400,
            sense: notesOnly,
          }),
          draw: drawn(documents),
          floor: 38,
          kept: [],
          literal: Formatter.format,
          oracle: {
            kind: "specification",
            name: "trees.md §6, over every row variant a tree admits: each edits a node's parent, slot or interval so that no tree's rows hold it, and the document row and every other list are as the tree wrote them, so the nodes list is the first to leave the image",
          },
          shrink: completeShrink,
          steerEvery: 16,
          suite: "model/assemble-row-variants",
        },
        (generated, c) =>
          Effect.gen(function* rowVariant() {
            const variant = c.draw(corruption(generated, rowVariants));
            if (!isRowCorruption(variant)) {
              assert.fail(`drew ${variant._tag}, which is no row variant`);
            }

            c.noteAll(situationsOf(generated, variant));

            const rows = yield* foldedOf(generated);
            const refusal = yield* refusalOf(c.draw(shuffledRows(corrupt(rows, variant))));

            assert.deepStrictEqual(
              [refusal._tag, refusal._tag === "RowsOutsideImage" ? refusal.rows : ""],
              ["RowsOutsideImage", "nodes"],
              `${variant._tag}: ${refusal.message}`,
            );
          }),
      ),
    ),
  );

  /**
   * The ways a set of rows leaves flatten's image beside the row variants: a row a node names is
   * missing, a row is repeated, or a node is of a kind its parent cannot hold.
   */
  type Outside = "missing" | "repeated" | "misplaced";

  it.effect(
    "refuses rows outside flatten's image: a row a node names missing, any row repeated, a node of a kind its parent cannot hold",
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            caseHang,
            coverage: required<Outside>(["missing", "repeated", "misplaced"], {
              cases: 300,
              sense: notesOnly,
            }),
            draw: drawn(documents),
            floor: 38,
            kept: [],
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "the rows flatten writes for some tree: a row missing, repeated or misplaced, one edit a case, leaves that image",
            },
            shrink: completeShrink,
            steerEvery: 16,
            suite: "model/assemble-outside-image",
          },
          (generated, c) =>
            Effect.gen(function* outsideImage() {
              const rows = flatten(generated.document);
              const named = keyedLists.filter((list) => rows[list].length > 0);
              const listed = rowLists.filter((list) => rows[list].length > 0);
              const runs = [...rows.texts, ...rows.whitespace];
              const edit = c.draw(
                element([
                  "repeated",
                  ...(Arr.isReadonlyArrayNonEmpty(named) ? (["missing"] as const) : []),
                  ...(Arr.isReadonlyArrayNonEmpty(runs) ? (["misplaced"] as const) : []),
                ] as const),
              );
              c.note(edit);
              switch (edit) {
                case "missing": {
                  if (!Arr.isReadonlyArrayNonEmpty(named)) {
                    assert.fail("drew a missing row from rows with no keyed list");
                  }

                  const list = c.draw(element(named));
                  const at = c.draw(int(0, rows[list].length - 1));
                  const refusal = yield* refusalOf({
                    ...rows,
                    [list]: rows[list].filter((_, index) => index !== at),
                  });

                  assert.deepStrictEqual(
                    [refusal._tag, refusal._tag === "RowMissing" ? refusal.rows : ""],
                    ["RowMissing", list],
                  );
                  break;
                }
                case "repeated": {
                  if (!Arr.isReadonlyArrayNonEmpty(listed)) {
                    assert.fail("drew a repeated row from rows with no list");
                  }

                  const list = c.draw(element(listed));
                  const at = c.draw(int(0, rows[list].length - 1));
                  const refusal = yield* refusalOf({
                    ...rows,
                    [list]: [...rows[list], ...rows[list].slice(at, at + 1)],
                  });

                  assert.deepStrictEqual(departureOf(refusal), [list, "repeated"]);
                  break;
                }
                case "misplaced": {
                  if (!Arr.isReadonlyArrayNonEmpty(runs)) {
                    assert.fail("drew a misplaced node from rows with no character data");
                  }

                  const run = c.draw(element(runs));
                  const refusal = yield* refusalOf({
                    ...rows,
                    doctypes: [...rows.doctypes, run],
                    nodes: rows.nodes.map((row) =>
                      row.start === run.start ? { ...row, kind: "doctype" } : row,
                    ),
                    texts: rows.texts.filter((row) => row !== run),
                    whitespace: rows.whitespace.filter((row) => row !== run),
                  });

                  const parent =
                    rows.nodes.find(({ start }) => start === run.start)?.parent ??
                    assert.fail("drew a run whose node has no row");

                  assert.deepStrictEqual(
                    refusal._tag === "RowsOutsideImage"
                      ? { departure: refusal.departure, key: refusal.key, rows: refusal.rows }
                      : refusal._tag,
                    {
                      departure: { _tag: "unplaced", kind: "doctype", under: String(parent) },
                      key: String(run.start),
                      rows: "nodes",
                    },
                  );
                  break;
                }
              }
            }),
        ),
      ),
  );

  it.effect(
    "assembles exactly the rows flatten writes for some tree, over every small document and every single-field edit of a node row",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: `every document of at most ${String(SMALL_NODES)} nodes below the document node in each prefix and governing type, unedited and with each edit of one field of one node row to each value of the box: ${String(smallCases.length)} cases`,
            caseHang,
            concurrency: searchWidth,
            coverage: requiredInSpace<SmallFeature>([
              "inside",
              "outside",
              "at",
              "end",
              "start",
              "parent",
              "kind",
              "prefix",
              "governs",
            ]),
            generator: (source) =>
              Arr.getUnsafe(smallCases, source.draw(int(0, smallCases.length - 1))),
            literal: Formatter.format,
            oracle: {
              kind: "second-implementation",
              name: "the image of every small document, enumerated: its rows' canonical form against the edited rows', so rows the image holds assemble to their document and rows it does not are refused",
            },
            suite: "model/assemble-small-image",
          },
          (drawnCase, c) =>
            Effect.sync(() => {
              const rows = smallRowsOf(drawnCase);
              const inside = Option.fromNullishOr(smallImage.get(canonicalOf(rows)));
              const got = assemble(rows);
              c.note(Option.isSome(inside) ? "inside" : "outside");
              if (Option.isSome(drawnCase.edit)) {
                c.note(drawnCase.edit.value.edit.field);
              }

              Option.match(inside, {
                onNone: () => {
                  assert.isTrue(Result.isFailure(got), "rows outside the image assembled");
                },
                onSome: (document) => {
                  assert.deepStrictEqual(Result.getOrThrow(got), document);
                },
              });
            }),
        ),
      ).pipe(
        Effect.tap((done) =>
          Effect.sync(() => {
            assert.strictEqual(done.cases, smallCases.length);
          }),
        ),
      ),
  );

  it.effect(
    `refuses a document row whose exportCharset crust's writer has no encoder for, and reads every other as the charset it names, over every label of 1 to ${String(LABEL_LENGTH)} characters of "UTF-8"`,
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: `the rows of a document of one element, their document row's exportCharset each label of 1 to ${String(LABEL_LENGTH)} characters, each a character of "UTF-8"`,
            caseHang,
            coverage: requiredInSpace<"decode-only" | "writable">(["decode-only", "writable"]),
            generator: string(characterOf(["U", "T", "F", "-", "8"]), {
              max: LABEL_LENGTH,
              min: 1,
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "crust's writer encodes in a label exactly when crust's classify gives it an encoder class (crust/charset.ts): rows naming any other label leave the image of every tree, whose export charset crust decided, and rows naming one read as that charset, its label as written",
            },
            suite: "model/assemble-export-charset",
          },
          (label, c) =>
            Effect.sync(() => {
              const rows = flatten(oneElement);
              const got = assemble({
                ...rows,
                document: { ...rows.document, exportCharset: label },
              });
              const labelClass = classify(label);
              if (labelClass === "decode-only") {
                c.note("decode-only");
                assert.deepStrictEqual(
                  Result.match(got, {
                    onFailure: (refusal) =>
                      refusal._tag === "ExportCharsetUnwritable" ? refusal.label : refusal._tag,
                    onSuccess: () => "assembled",
                  }),
                  label,
                );
              } else {
                c.note("writable");
                const { encoder, label: read } = Result.getOrThrow(got).exportCharset;
                assert.deepStrictEqual({ encoder, read }, { encoder: labelClass, read: label });
              }
            }),
        ),
      ),
  );
});
