/**
 * A catalog reference over each assembly (spec reading `fragment-placement` and reading
 * `catalog-sentences`): a `data-catalog-idref` names a `qti-catalog` of the document it is judged
 * in, and a fragment an item includes is judged in the item it is spliced into, so a fragment's
 * reference may name its item's catalog, and a fragment two items include is judged once for each.
 * The law oracle judges the spliced item (`#pantry/test/oracle.ts`); the import's rows are judged
 * by the schema's own laws on the host (`#pantry/test/host-judge.ts`), and "Catalog reference"
 * itself, two rules over a query the host judge leaves to the database, by
 * {@link unresolvedReference}'s restatement of them over the same rows; the two verdicts must be
 * one.
 *
 * The cases are every package of a box around the audit's `ccat` inputs (F2): one item or two
 * including a fragment, each holding the catalog or not, the fragment's reference, and the first
 * item's own, judged by the readings.
 */
import { regex } from "arkregex";
import type * as g from "@bjornpagen/grizzle";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { array, boolean, element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Array as Arr, Duration, Effect, Formatter, Option, Predicate } from "effect";
import { collapsed } from "@qti-pie/crust/text.ts";
import { keyTextOf } from "#pantry/import/key-text.ts";
import { readProgram } from "#pantry/import/program.ts";
import { PackageLocation, readEntries } from "#pantry/package/read.ts";
import { Qti } from "#pantry/qti/schema.ts";
import { boxHolds } from "#pantry/test/box.ts";
import { scopedPackage } from "#pantry/test/gen/every-relation.ts";
import type { PackageEntries } from "#pantry/test/gen/every-relation.ts";
import { brokenOver, judgedLaws, previewRowsOf } from "#pantry/test/host-judge.ts";
import type { HeldRow } from "#pantry/test/host-judge.ts";
import { oracleVerdict } from "#pantry/test/oracle-verdict.ts";
import { asi, manifestOf } from "#pantry/test/probe.ts";
import { rulesOf } from "#pantry/import/refusal.ts";
import { nameOf } from "#pantry/test/package-name.ts";

/**
 * Every law the host judges, read once.
 */
const laws = judgedLaws(Qti);

/**
 * An item that includes `fragment.xml`, with its own markup before the include and, where it holds
 * one, a catalog `C` after its body.
 *
 * @param spec - The item.
 * @param spec.identifier - Its `identifier`.
 * @param spec.before - Markup placed before the include, in the body.
 * @param spec.catalog - Whether it writes a `qti-catalog` with the id `C`.
 * @returns The item's text.
 */
const itemOf = ({
  before,
  catalog,
  identifier,
}: {
  readonly before: string;
  readonly catalog: boolean;
  readonly identifier: string;
}): string => `<qti-assessment-item xmlns:xi="http://www.w3.org/2001/XInclude" xmlns="${asi}" identifier="${identifier}" title="Item" time-dependent="false">
  <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier">
    <qti-correct-response><qti-value>A</qti-value></qti-correct-response>
  </qti-response-declaration>
  <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>
  <qti-item-body>
    <p id="intro">Pick one.</p>
    <qti-choice-interaction response-identifier="RESPONSE" max-choices="1">
      <qti-simple-choice identifier="A">A</qti-simple-choice>
      <qti-simple-choice identifier="B">B</qti-simple-choice>
    </qti-choice-interaction>
  ${before}<xi:include href="fragment.xml"/></qti-item-body>${catalog ? `<qti-catalog-info><qti-catalog id="C"><qti-card support="spoken"><qti-html-content/></qti-card></qti-catalog></qti-catalog-info>` : ""}
  <qti-response-processing>
    <qti-response-condition>
      <qti-response-if>
        <qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-match>
        <qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value>
      </qti-response-if>
    </qti-response-condition>
  </qti-response-processing>
</qti-assessment-item>`;

/**
 * A fragment: one paragraph holding the given attribute.
 *
 * @param attribute - The paragraph's attribute, as written.
 * @returns The fragment's text.
 */
const fragmentOf = (attribute: string): string => `<div xmlns="${asi}"><p ${attribute}>x</p></div>`;

/**
 * The resource of an item that depends on the fragment.
 *
 * @param identifier - The resource's identifier.
 * @param href - The item's path.
 * @returns The `resource` element.
 */
const itemResourceOf = (identifier: string, href: string): string =>
  `<resource identifier="${identifier}" type="imsqti_item_xmlv3p0" href="${href}"><file href="${href}"/><dependency identifierref="F"/></resource>`;

/**
 * The fragment's resource.
 */
const fragmentResource = `<resource identifier="F" type="imsqti_fragment_xmlv3p0" href="fragment.xml"><file href="fragment.xml"/></resource>`;

/**
 * A package's files as entries.
 *
 * @param files - Each path's text.
 * @returns The entries.
 */
const entriesOf = (files: Readonly<Record<string, string>>): PackageEntries =>
  new Map(Object.entries(files).map(([path, text]) => [path, new TextEncoder().encode(text)]));

/**
 * The references a fragment's paragraph of the catalog box writes: none, a catalog reference to
 * `C`, the id the catalog of an item that holds one has, a catalog reference to `Z`, which no
 * catalog has, and an IDREF to `intro`, the id of each item's first paragraph.
 */
const FRAGMENT_REFERENCES = ["none", "C", "Z", "intro"] as const;

/**
 * A reference of {@link FRAGMENT_REFERENCES}.
 */
type FragmentReference = (typeof FRAGMENT_REFERENCES)[number];

/**
 * A case of the catalog box: one or two items that include the fragment, each holding the catalog
 * `C` or none, the fragment's reference, and whether the first item's body references `C` itself.
 */
interface CatalogCase {
  readonly catalogs: readonly boolean[];
  readonly fragment: FragmentReference;
  readonly ownReference: boolean;
}

/**
 * Draw a case of the catalog box.
 */
const catalogCase: Gen<CatalogCase> = (source) => ({
  catalogs: source.draw(array(boolean, { max: 2, min: 1 })),
  fragment: source.draw(element(FRAGMENT_REFERENCES)),
  ownReference: source.draw(boolean),
});

/**
 * How many cases {@link catalogCase} draws: one item or two, each holding the catalog or not (2 +
 * 4), by 4 fragment references, by the first item's own reference or none.
 */
const CATALOG_CASES = (2 + 4) * 4 * 2;

/**
 * The paragraph attribute a fragment reference writes.
 *
 * @param reference - The reference.
 * @returns The attribute, as written.
 */
const attributeOf = (reference: FragmentReference): string => {
  switch (reference) {
    case "none": {
      return "";
    }
    case "C":
    case "Z": {
      return `data-catalog-idref="${reference}"`;
    }
    case "intro": {
      return 'aria-labelledby="intro"';
    }
  }
};

/**
 * A case's package: the fragment, and each item that includes it, the first with its own reference
 * where the case says, under a manifest that lists them all.
 *
 * @param kase - The case.
 * @returns The package's files.
 */
const filesOf = ({ catalogs, fragment, ownReference }: CatalogCase): PackageEntries => {
  const items = catalogs.map((catalog, at) => ({
    before: at === 0 && ownReference ? '<p data-catalog-idref="C">b</p>' : "",
    catalog,
    identifier: at === 0 ? "item" : `item${String(at + 1)}`,
  }));

  return entriesOf({
    "fragment.xml": fragmentOf(attributeOf(fragment)),
    "imsmanifest.xml": manifestOf(
      `${items.map(({ identifier }, at) => itemResourceOf(`R${String(at)}`, `${identifier}.xml`)).join("")}${fragmentResource}`,
    ),
    ...Object.fromEntries(items.map((item) => [`${item.identifier}.xml`, itemOf(item)])),
  });
};

/**
 * The rule a case breaks by readings `fragment-placement` and `catalog-sentences`, else `accepted`:
 * a `data-catalog-idref` names a `qti-catalog` of the document it is judged in, and a fragment is
 * judged in each item that includes it, so the fragment's catalog reference resolves only where
 * every item holds a catalog of its id, `C` the one an item can hold; the first item's own
 * reference to `C` resolves where it holds the catalog; an IDREF to `intro` names each item's
 * paragraph, and no catalog.
 *
 * @param kase - The case.
 * @returns `idref-target`, "Catalog reference"'s rule, where a reference resolves nowhere, else
 *   `accepted`.
 */
const expectedOf = ({ catalogs, fragment, ownReference }: CatalogCase): string => {
  const fragmentResolves =
    (fragment !== "C" && fragment !== "Z") ||
    catalogs.every((catalog) => catalog && fragment === "C");
  const ownResolves = !ownReference || catalogs[0] === true;

  return fragmentResolves && ownResolves ? "accepted" : "idref-target";
};

/**
 * Read a row's field that holds a text or a position, as a key text reads it.
 *
 * @param row - The row.
 * @param field - The field.
 * @returns Its value.
 */
const at = (row: HeldRow, field: string): bigint | string => {
  const value = row[field];

  return Predicate.isString(value) || Predicate.isBigInt(value)
    ? value
    : assert.fail(`the row holds no text or position in ${field}`);
};

/**
 * Restate "Catalog reference" (rule `idref-target`) over the import's rows as the database judges
 * its two rules over a query (`UnassembledReference` and `PlacedReference`,
 * `#pantry/qti/overlay-queries/catalog.ts`): each `data-catalog-idref` token, its attribute's
 * lexical form split at XML whitespace as the database's `Idref` view splits it (`r.tokens`), of a
 * document in no assembly is the `id` of a `qti-catalog` of that document, its attribute's value
 * collapsed (`CatalogId`), and each one of a document an `Instance` places is the `id` of a catalog
 * some `PlacedId` of the instance's assembly binds (`AssembledCatalog`).
 *
 * @param rows - The import's rows as the database holds them.
 * @returns Whether some token resolves nowhere.
 */
const unresolvedReference = (rows: g.PreviewRows<typeof Qti>): boolean => {
  const view: ReadonlyMap<string, readonly HeldRow[]> = new Map(Object.entries(rows));
  const rowsOf = (relation: string): readonly HeldRow[] => view.get(relation) ?? [];
  const unassembled = new Set(
    rowsOf("Document")
      .filter((row) => row["assembled"] === false)
      .map((row) => keyTextOf(at(row, "package"), at(row, "path"))),
  );
  const catalogIds = rowsOf("Attribute").filter(
    (row) => row["kind"] === "qti-catalog" && row["name"] === "id",
  );
  const catalogs = new Set(
    catalogIds.map((row) =>
      keyTextOf(at(row, "package"), at(row, "path"), collapsed(String(at(row, "lexical")))),
    ),
  );
  const catalogElements = new Set(
    catalogIds.map((row) => keyTextOf(at(row, "package"), at(row, "path"), at(row, "start"))),
  );
  const bound = new Set(
    rowsOf("PlacedId")
      .filter((row) =>
        catalogElements.has(keyTextOf(at(row, "package"), at(row, "path"), at(row, "owner"))),
      )
      .map((row) => keyTextOf(at(row, "package"), at(row, "assembly"), at(row, "id"))),
  );
  const instances = rowsOf("Instance");

  const tokens = rowsOf("Attribute")
    .filter((row) => row["name"] === "data-catalog-idref")
    .flatMap((row) =>
      String(at(row, "lexical"))
        .split(regex("[\t\n\r ]+", "u"))
        .filter((token) => token !== "")
        .map((token) => ({ ...row, token })),
    );

  return tokens.some(
    (token) =>
      (unassembled.has(keyTextOf(at(token, "package"), at(token, "path"))) &&
        !catalogs.has(keyTextOf(at(token, "package"), at(token, "path"), at(token, "token")))) ||
      instances.some(
        (instance) =>
          at(instance, "package") === at(token, "package") &&
          at(instance, "document") === at(token, "path") &&
          !bound.has(
            keyTextOf(at(instance, "package"), at(instance, "assembly"), at(token, "token")),
          ),
      ),
  );
};

layer(NodeServices.layer, { excludeTestServices: true })(
  "a catalog reference over each assembly",
  (it) => {
    it.effect(
      `gives the verdict of the law oracle and of the import's rows alike, and the one readings \`fragment-placement\` and \`catalog-sentences\` give: ${String(CATALOG_CASES)} packages`,
      (ctx) =>
        Effect.andThen(
          boxHolds(catalogCase, CATALOG_CASES),
          searched(
            ctx,
            exhaust(
              {
                box: "one item or two including a fragment, each holding the catalog C or none, the fragment's paragraph referencing nothing, the catalog C, the catalog Z or the id intro, and the first item's body referencing C or not",
                caseHang: Duration.seconds(30),
                coverage: requiredInSpace<"accepted" | "idref-target" | "included twice">([
                  "accepted",
                  "idref-target",
                  "included twice",
                ]),
                generator: catalogCase,
                literal: Formatter.format,
                oracle: {
                  kind: "specification",
                  name: "readings `fragment-placement` and `catalog-sentences` over the case's package (expectedOf): a catalog reference names a catalog of the document it is judged in, a fragment judged in each item that includes it; the law oracle's verdict over the spliced items and the import's rows judged by the schema's laws, Catalog reference restated over them, must both give it",
                },
                suite: "pantry/test/catalog-assembly",
              },
              (kase, c) =>
                Effect.scoped(
                  Effect.gen(function* oneCase() {
                    const expected = expectedOf(kase);
                    c.note(expected === "accepted" ? "accepted" : "idref-target");
                    if (kase.catalogs.length > 1) {
                      c.note("included twice");
                    }

                    const dir = yield* scopedPackage(filesOf(kase));
                    const verdict = yield* oracleVerdict(
                      yield* readEntries(PackageLocation.Directory({ path: dir })),
                    );
                    const program = yield* readProgram(
                      PackageLocation.Directory({ path: dir }),
                      nameOf(dir),
                    );
                    const rows = previewRowsOf(program.inputs);
                    const broken = brokenOver(rows, laws);
                    const [first, ...rest] = broken.map(({ law }) => law);
                    const unresolved = unresolvedReference(rows) ? "idref-target" : "accepted";
                    const rule =
                      first === undefined
                        ? unresolved
                        : Option.getOrElse(Arr.head(rulesOf([first, ...rest])), () => "unnamed");
                    const rules =
                      verdict.kind === "accepted" ? new Set(["accepted"]) : verdict.rules;
                    const shown = `${Formatter.format(kase)}: the import's rows give ${rule} (${broken.map(({ law }) => Formatter.format(law)).join("; ") || "no law"}), the oracle ${Formatter.format([...rules])}`;
                    assert.isTrue(rules.has(rule), shown);
                    assert.strictEqual(rule, expected, shown);
                  }),
                ),
            ),
          ),
        ),
    );
  },
);
