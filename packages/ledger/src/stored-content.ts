/**
 * The content of a package's documents the grader and response admission read, stored at its
 * publication: each relation a function of its package's own rows and the closed facts alone,
 * stored (grizzle stores each, its definition unit-local in pantry's sealed `Package` unit, every
 * key leading with `package`, written at the COMMIT of the write that founds the package), so an
 * answer's admission, a take and a grade read it by the document's key, as tables, and nothing
 * rebuilds it per call.
 *
 * - **What admission reads of an item's body**: `ItemBodyElement`, each element node of its
 *   `qti-item-body`, the body among them, its kind by its name (`BodyNodeKind`), and
 *   `ItemBodyAttribute`, each attribute of one that admission reads (`AdmittedAttributeName`), as
 *   pantry's Attribute holds its value.
 * - **What the grader reads of a document's declarations**: `DeclarationElement`, each node of a kind
 *   the machine reads (`DeclarationNodeKind`: a variable declaration, its default and correct
 *   values and each value's `qti-value`), `DeclarationAttribute`, each attribute of one the machine
 *   reads (`GradedAttributeName`), and `DeclarationValueText`, each `qti-value`'s string value:
 *   what `declared` and `program_of` read.
 * - **A document's mappings and lookup tables, parsed**, each by its declaration's identifier and its
 *   element's place (`start`), as the machine's `inputs_of` reads them (information model §5.88,
 *   §5.6, §4.5.13): `DeclaredMapping` and `DeclaredAreaMapping`, each mapping's default and bounds
 *   (QTI's defaults 0, -INF and INF where unwritten); `DeclaredMapEntry`, each map entry's case
 *   sensitivity (default false) and mapped value; `DeclaredAreaEntry` and `DeclaredAreaCoord`, each
 *   area map entry's area kind (`area_kind_of`) and mapped value, and its coordinates (`coords_of`,
 *   none of a default shape's); `DeclaredLookup`, each lookup table's kind; `DeclaredMatchEntry`,
 *   each match table entry's integer source; and `DeclaredInterpolationEntry`, each interpolation
 *   table entry's float source and whether it includes the boundary (default true).
 * - **Each value of its declaration's base type they hold**, one an element: a map entry's `map-key`,
 *   its tabs, line feeds and carriage returns read as spaces (ValueDType, `xs:normalizedString`), a
 *   table entry's `target-value` and a table's `default-value`, each its cell of its base type
 *   (`#ledger/scalars.ts` QtiValue) by the element's place: `DeclaredValue`, the cell and the parse
 *   of the walk's base values (WALK-STORED's WalkLiteral): a text's, an identifier's and a URI's
 *   collapsed (XML Schema's whiteSpace collapse), a string's as written, an empty one NULL and no
 *   row; an integer's, collapsed, within QTI's integer; a float's and a duration's as XML Schema
 *   reads an `xs:double` (`Text.parseDouble`); a boolean's true where it reads `true` or `1`; a
 *   pair's, a directed pair's and a point's its first two tokens, a pair's least and greatest. A
 *   value of a base type no rule reads (a file) has no row, NULL. The parse's pattern, bound and
 *   guarded results are the walk's own (`#ledger/walks.ts`); its rules are WalkLiteral's restated
 *   over an attribute's unbounded text, each match and decimal parse under the byte guard that text
 *   takes, since grizzle refuses one rule generic over relations of different headings (TODO.md,
 *   TYPEWRITE G4 part 1, parked).
 *
 * A stored row holds no NULL, so a parameter an element does not write has no row, and where QTI
 * documents a default a second rule states it where the attribute is absent. Each relation's key
 * is representable: every field is bounded, a union's rules told apart by a literal field (a
 * lookup table's kind, a value's base) or every field bounded.
 */
import * as g from "@bjornpagen/grizzle";
import { BaseType } from "@qti-pie/pantry/grammar/install.ts";
import type { AttributeName, NodeKind } from "@qti-pie/pantry/grammar/install.ts";
import type { LedgerLevel } from "#ledger/delivery.ts";
import { areaKindOf, coordsOf, DocAreaEntry, DocLookup, xsBoolean } from "#ledger/grading.ts";
import { QtiFloat, QtiInteger, qtiIntegerKey, QtiValue } from "#ledger/scalars.ts";
import {
  cellInteger,
  integerBound,
  integerText,
  no,
  noCellInteger,
  noFloat,
  noInteger,
  nonEmptyText,
  noText,
  yes,
} from "#ledger/walks.ts";

/**
 * An element kind, as pantry's roster names it.
 */
type Kind = (typeof NodeKind.handles)[number];

/**
 * An attribute's name, as pantry's roster names it.
 */
type Name = (typeof AttributeName.handles)[number];

/**
 * The elements of a declaration the machine's inputs are read from (information model §4.5.13,
 * §5.5, §5.88): its mapping, area mapping and lookup table.
 */
const tableKinds = [
  "qti-area-mapping",
  "qti-interpolation-table",
  "qti-mapping",
  "qti-match-table",
] as const satisfies readonly Kind[];

/**
 * The lookup tables, each element kind with the machine's token of it (`lookup_table.kind`).
 */
const lookupKinds = [
  ["qti-interpolation-table", "interpolation"],
  ["qti-match-table", "match"],
] as const satisfies readonly (readonly [Kind, string])[];

/**
 * The stored content of a package's documents, over the ledger `ledger`.
 *
 * @param ledger - The ledger level the delivery level extends.
 * @returns The relations the delivery level spreads.
 */
export const storedContentOf = (ledger: LedgerLevel) => {
  const {
    AdmittedAttributeName,
    Attribute,
    BodyNodeKind,
    DeclarationNodeKind,
    GradedAttributeName,
    Node,
    TypedDeclarationName,
    ValueHolder,
  } = ledger.relations;

  /**
   * The item body's element nodes, its `qti-item-body` among them, each kind by its name.
   */
  const ItemBodyElement = g.derived(
    "ItemBodyElement",
    g.query(ledger).rule((r) => {
      const { end: last, package: pkg, path, start: first } = g.v(Node, "itemBody");
      const { end, kind, parent, start } = g.v(Node, "bodyNode");
      const { token } = g.v(BodyNodeKind, "kind");

      return r
        .match(Node, {
          end: last,
          kind: "qti-item-body",
          package: pkg,
          parentKind: "qti-assessment-item",
          path,
          start: first,
        })
        .match(Node, { end, kind, package: pkg, parent, path, start })
        .match(BodyNodeKind, { kind, token })
        .where(r.ge(start, first), r.lt(start, last))
        .find({ end, kind: token, package: pkg, parent, path, start });
    }),
  );

  /**
   * The attributes of the body's elements admission reads, as pantry's Attribute holds their
   * values.
   */
  const ItemBodyAttribute = g.derived(
    "ItemBodyAttribute",
    g.query(ledger).rule((r) => {
      const { end: last, package: pkg, path, start: first } = g.v(Node, "itemBody");
      const { name, start, value } = g.v(Attribute, "attribute");
      const { token } = g.v(AdmittedAttributeName, "name");

      return r
        .match(Node, {
          end: last,
          kind: "qti-item-body",
          package: pkg,
          parentKind: "qti-assessment-item",
          path,
          start: first,
        })
        .match(Attribute, { name, package: pkg, path, start, value })
        .match(AdmittedAttributeName, { name, token })
        .where(r.ge(start, first), r.lt(start, last))
        .find({ name: token, package: pkg, path, start, value });
    }),
  );

  /**
   * Each node of a document's declarations of a kind the machine reads, by the machine's token.
   */
  const DeclarationElement = g.derived(
    "DeclarationElement",
    g.query(ledger).rule((r) => {
      const { end, kind, package: pkg, parent, path, start } = g.v(Node, "node");
      const { token } = g.v(DeclarationNodeKind, "kind");

      return r
        .match(Node, { end, kind, package: pkg, parent, path, start })
        .match(DeclarationNodeKind, { kind, token })
        .find({ end, kind: token, package: pkg, parent, path, start });
    }),
  );

  /**
   * Their attributes the machine reads, as pantry's Attribute holds their values.
   */
  const DeclarationAttribute = g.derived(
    "DeclarationAttribute",
    g.query(ledger).rule((r) => {
      const { kind, package: pkg, path, start } = g.v(Node, "node");
      const { name, value } = g.v(Attribute, "attribute");
      const { token } = g.v(GradedAttributeName, "name");

      return r
        .match(Node, { kind, package: pkg, path, start })
        .match(DeclarationNodeKind, { kind })
        .match(Attribute, { name, package: pkg, path, start, value })
        .match(GradedAttributeName, { name, token })
        .find({ name: token, package: pkg, path, start, value });
    }),
  );

  /**
   * Each `qti-value`'s string value.
   */
  const DeclarationValueText = g.derived(
    "DeclarationValueText",
    g.query(ledger).rule((r) => {
      const { package: pkg, path, start, stringValue } = g.v(Node, "value");

      return r
        .match(Node, { kind: "qti-value", package: pkg, path, start, stringValue })
        .find({ package: pkg, path, start, text: stringValue });
    }),
  );

  /**
   * Each response and outcome declaration of a base type, by its place, with its identifier and
   * base type: what a mapping and a lookup table read their values in (information model §2.11.1.5,
   * §4.5.13; a record holds neither, which pantry refuses).
   */
  const declarations = g.query(ledger).rule((r) => {
    const {
      baseType,
      declarationKind,
      identifier,
      package: pkg,
      path,
      start,
    } = g.v(TypedDeclarationName, "declaration");

    return r
      .match(TypedDeclarationName, {
        baseType,
        declarationKind,
        identifier,
        package: pkg,
        path,
        start,
      })
      .where(r.in(declarationKind, ["qti-outcome-declaration", "qti-response-declaration"]))
      .find({ baseType, identifier, package: pkg, path, start });
  });

  /**
   * Each mapping, area mapping and lookup table, a child of its declaration, by its place, with its
   * kind and its declaration's identifier and base type.
   */
  const tables = g.query(ledger).rule((r) => {
    const {
      baseType,
      identifier,
      package: pkg,
      path,
      start: declaration,
    } = g.v(declarations, "declaration");
    const { kind, start } = g.v(Node, "table");

    return r
      .match(declarations, { baseType, identifier, package: pkg, path, start: declaration })
      .match(Node, { kind, package: pkg, parent: declaration, path, start })
      .where(r.in(kind, tableKinds))
      .find({ baseType, identifier, kind, package: pkg, path, start });
  });

  /**
   * Each entry of a mapping, an area mapping or a lookup table, a child of it, by its place, with
   * its kind and its declaration's identifier and base type.
   */
  const entries = g.query(ledger).rule((r) => {
    const { baseType, identifier, package: pkg, path, start: table } = g.v(tables, "table");
    const { kind, start } = g.v(Node, "entry");

    return r
      .match(tables, { baseType, identifier, package: pkg, path, start: table })
      .match(Node, { kind, package: pkg, parent: table, path, start })
      .find({ baseType, identifier, kind, package: pkg, path, start });
  });

  /**
   * Every element the inputs are read from, a table or an entry, by its place, with its kind.
   */
  const elements = g
    .query(ledger)
    .rule((r) => {
      const { kind, package: pkg, path, start } = g.v(tables, "table");

      return r
        .match(tables, { kind, package: pkg, path, start })
        .find({ kind, package: pkg, path, start });
    })
    .rule((r) => {
      const { kind, package: pkg, path, start } = g.v(entries, "entry");

      return r
        .match(entries, { kind, package: pkg, path, start })
        .find({ kind, package: pkg, path, start });
    });

  /**
   * The value of an attribute `name` of each element of one of `kinds`, as pantry holds it.
   *
   * @param kinds - The elements' kinds.
   * @param name - The attribute.
   * @returns The query.
   */
  const written = (kinds: readonly Kind[], name: Name) =>
    g.query(ledger).rule((r) => {
      const { kind, package: pkg, path, start } = g.v(elements, "element");
      const { value } = g.v(Attribute, "attribute");

      return r
        .match(elements, { kind, package: pkg, path, start })
        .match(Attribute, { name, package: pkg, path, start, value })
        .where(r.in(kind, kinds))
        .find({ package: pkg, path, start, value });
    });

  /**
   * Each element of one of `kinds` that writes no attribute `name`.
   *
   * @param kinds - The elements' kinds.
   * @param name - The attribute.
   * @returns The query.
   */
  const unwritten = (kinds: readonly Kind[], name: Name) =>
    g.query(ledger).rule((r) => {
      const { kind, package: pkg, path, start } = g.v(elements, "element");

      return r
        .match(elements, { kind, package: pkg, path, start })
        .where(r.in(kind, kinds), r.not(Attribute, { name, package: pkg, path, start }))
        .find({ package: pkg, path, start });
    });

  /**
   * An `xs:double` attribute at each element of `kinds` that writes one, as XML Schema reads it
   * (`Text.parseDouble`): none where it reads as no double.
   *
   * @param kinds - The elements' kinds.
   * @param name - The attribute.
   * @returns The query.
   */
  const double = (kinds: readonly Kind[], name: Name) =>
    g.query(ledger).rule((r) => {
      const values = written(kinds, name);
      const { package: pkg, path, start, value } = g.v(values, "double");

      return r
        .match(values, { package: pkg, path, start, value })
        .where(
          r.eq(
            g.Logic.when(
              g.Num.within(g.Text.octetLength(value), 0, g.regexTextMaxBytes),
              () => g.Logic.cond(g.Text.matches(value, g.doubleText), yes, no),
              no,
            ),
            true,
          ),
        )
        .find({
          package: pkg,
          path,
          start,
          value: g.Logic.when(
            g.Num.within(g.Text.octetLength(value), 0, g.regexTextMaxBytes),
            () =>
              g.Logic.when(
                g.Text.matches(value, g.doubleText),
                (parsed) => g.Text.parseDouble(parsed),
                noFloat,
              ),
            noFloat,
          ),
        });
    });

  /**
   * An `xs:double` attribute at each element of `kinds` ({@link double}), and QTI's default
   * `absent` at each that writes none.
   *
   * @param kinds - The elements' kinds.
   * @param name - The attribute.
   * @param absent - QTI's default.
   * @returns The query.
   */
  const doubleOr = (kinds: readonly Kind[], name: Name, absent: number) =>
    g
      .query(ledger)
      .rule((r) => {
        const values = double(kinds, name);
        const { package: pkg, path, start, value } = g.v(values, "set");

        return r
          .match(values, { package: pkg, path, start, value })
          .find({ package: pkg, path, start, value });
      })
      .rule((r) => {
        const unset = unwritten(kinds, name);
        const { package: pkg, path, start } = g.v(unset, "unset");

        return r
          .match(unset, { package: pkg, path, start })
          .find({ package: pkg, path, start, value: g.Type.literal(QtiFloat, absent) });
      });

  /**
   * An `xs:boolean` attribute at each element of `kinds`, as `xs_boolean` reads it, and QTI's
   * default `absent` at each that writes none.
   *
   * @param kinds - The elements' kinds.
   * @param name - The attribute.
   * @param absent - QTI's default.
   * @returns The query.
   */
  const flag = (kinds: readonly Kind[], name: Name, absent: boolean) =>
    g
      .query(ledger)
      .rule((r) => {
        const values = written(kinds, name);
        const { package: pkg, path, start, value } = g.v(values, "set");

        return r
          .match(values, { package: pkg, path, start, value })
          .find({
            on: g.Fn.call(xsBoolean, { dflt: absent, t: value }),
            package: pkg,
            path,
            start,
          });
      })
      .rule((r) => {
        const unset = unwritten(kinds, name);
        const { package: pkg, path, start } = g.v(unset, "unset");

        return r
          .match(unset, { package: pkg, path, start })
          .find({ on: g.Type.literal(g.pg.boolean, absent), package: pkg, path, start });
      });

  /**
   * A mapping's or an area mapping's default and bounds, by its response (information model
   * §5.88.1-3, §5.5.1-3): `default-value` 0, `lower-bound` and `upper-bound` unbounded, where
   * unwritten.
   *
   * @param kind - The mapping's element.
   * @returns The query.
   */
  const mappingOf = (kind: "qti-area-mapping" | "qti-mapping") =>
    g.query(ledger).rule((r) => {
      const defaults = doubleOr([kind], "default-value", 0);
      const lowers = doubleOr([kind], "lower-bound", Number.NEGATIVE_INFINITY);
      const uppers = doubleOr([kind], "upper-bound", Number.POSITIVE_INFINITY);
      const { identifier, package: pkg, path, start } = g.v(tables, "mapping");
      const { value: dflt } = g.v(defaults, "default");
      const { value: lower } = g.v(lowers, "lower");
      const { value: upper } = g.v(uppers, "upper");

      return r
        .match(tables, { identifier, kind, package: pkg, path, start })
        .match(defaults, { package: pkg, path, start, value: dflt })
        .match(lowers, { package: pkg, path, start, value: lower })
        .match(uppers, { package: pkg, path, start, value: upper })
        .find({ dflt, identifier, lower, package: pkg, path, start, upper });
    });

  const DeclaredMapping = g.derived("DeclaredMapping", mappingOf("qti-mapping"));

  const DeclaredAreaMapping = g.derived("DeclaredAreaMapping", mappingOf("qti-area-mapping"));

  /**
   * Each map entry's case sensitivity (default false, information model §5.89.3) and mapped
   * value, by its place and its response.
   */
  const DeclaredMapEntry = g.derived(
    "DeclaredMapEntry",
    g.query(ledger).rule((r) => {
      const sensitive = flag(["qti-map-entry"], "case-sensitive", false);
      const mapped = double(["qti-map-entry"], "mapped-value");
      const { identifier, package: pkg, path, start } = g.v(entries, "entry");
      const { on: caseSensitive } = g.v(sensitive, "sensitive");
      const { value } = g.v(mapped, "mapped");

      return r
        .match(entries, { identifier, kind: "qti-map-entry", package: pkg, path, start })
        .match(sensitive, { on: caseSensitive, package: pkg, path, start })
        .match(mapped, { package: pkg, path, start, value })
        .find({ caseSensitive, identifier, package: pkg, path, start, value });
    }),
  );

  /**
   * Each area map entry's shape as written (information model §5.6.1).
   */
  const outlines = written(["qti-area-map-entry"], "shape");

  /**
   * Each area map entry's coordinates as written.
   */
  const coordinates = written(["qti-area-map-entry"], "coords");

  /**
   * Each area map entry's mapped value.
   */
  const areaMapped = double(["qti-area-map-entry"], "mapped-value");

  /**
   * Each area map entry's area's kind (`area_kind_of`): its shape's, `everywhere` for a default,
   * or `nowhere` where its coordinates hold no point; and its mapped value, by its place and its
   * response.
   */
  const DeclaredAreaEntry = g.derived(
    "DeclaredAreaEntry",
    g
      .query(ledger)
      .rule((r) => {
        const { identifier, package: pkg, path, start } = g.v(entries, "entry");
        const { value: outline } = g.v(outlines, "outline");
        const { value: listed } = g.v(coordinates, "coords");
        const { value } = g.v(areaMapped, "mapped");

        return r
          .match(entries, { identifier, kind: "qti-area-map-entry", package: pkg, path, start })
          .match(outlines, { package: pkg, path, start, value: outline })
          .match(coordinates, { package: pkg, path, start, value: listed })
          .match(areaMapped, { package: pkg, path, start, value })
          .find({
            identifier,
            kind: g.Fn.call(areaKindOf, { coords: listed, kind: outline }),
            package: pkg,
            path,
            start,
            value,
          });
      })
      .rule((r) => {
        const { identifier, package: pkg, path, start } = g.v(entries, "entry");
        const { value: outline } = g.v(outlines, "outline");
        const { value } = g.v(areaMapped, "mapped");

        return r
          .match(entries, { identifier, kind: "qti-area-map-entry", package: pkg, path, start })
          .match(outlines, { package: pkg, path, start, value: outline })
          .match(areaMapped, { package: pkg, path, start, value })
          .where(r.not(Attribute, { name: "coords", package: pkg, path, start }))
          .find({
            identifier,
            kind: g.Fn.call(areaKindOf, { coords: "", kind: outline }),
            package: pkg,
            path,
            start,
            value,
          });
      }),
  );

  /**
   * Each coordinate of an area map entry's area as written (`coords_of`), by its place from 1: none
   * of a default shape's, which reads none.
   */
  const DeclaredAreaCoord = g.derived(
    "DeclaredAreaCoord",
    g.query(ledger).rule((r) => {
      const { package: pkg, path, start, value: outline } = g.v(outlines, "outline");
      const { value } = g.v(coordinates, "coords");
      const { c, place } = g.v(g.Fn.rows(coordsOf, { coords: value }), "coordinate");

      return r
        .match(outlines, { package: pkg, path, start, value: outline })
        .match(coordinates, { package: pkg, path, start, value })
        .match(g.Fn.rows(coordsOf, { coords: value }), { c, place })
        .where(
          r.ne(
            g.Fn.call(areaKindOf, { coords: value, kind: outline }),
            g.Type.literal(DocAreaEntry.fields.kind, "everywhere"),
          ),
        )
        .find({ c, package: pkg, path, place, start });
    }),
  );

  /**
   * One kind of lookup table, by its place and its outcome, with the machine's token of its kind.
   *
   * @param table - The table's element.
   * @param kind - The machine's token of it.
   * @returns The rule.
   */
  const lookupOf =
    ([table, kind]: (typeof lookupKinds)[number]) =>
    (r: g.Rule<LedgerLevel>) => {
      const { identifier, package: pkg, path, start } = g.v(tables, "table");

      return r.match(tables, { identifier, kind: table, package: pkg, path, start }).find({
        identifier,
        kind: g.Type.literal(DocLookup.fields.kind, kind),
        package: pkg,
        path,
        start,
      });
    };

  /**
   * Each lookup table's kind (information model §4.5.13), by its place and its outcome.
   */
  const DeclaredLookup = g.derived(
    "DeclaredLookup",
    g.query(ledger).rule(lookupOf(lookupKinds[0])).rule(lookupOf(lookupKinds[1])),
  );

  /**
   * Each match table entry's source (information model §5.84.1), an integer, by its place and its
   * outcome.
   */
  const DeclaredMatchEntry = g.derived(
    "DeclaredMatchEntry",
    g.query(ledger).rule((r) => {
      const sources = written(["qti-match-table-entry"], "source-value");
      const { identifier, package: pkg, path, start } = g.v(entries, "entry");
      const { value } = g.v(sources, "source");

      return r
        .match(entries, { identifier, kind: "qti-match-table-entry", package: pkg, path, start })
        .match(sources, { package: pkg, path, start, value })
        .where(
          r.eq(
            g.Logic.when(
              g.Num.within(g.Text.octetLength(value), 0, g.regexTextMaxBytes),
              () =>
                g.Logic.when(
                  g.Text.matches(value, integerText),
                  (digits) =>
                    g.Logic.when(
                      g.Num.within(g.Text.octetLength(digits), 0, g.decimalTextMaxBytes),
                      () =>
                        g.Logic.cond(
                          g.Num.within(g.Text.parseDecimal(digits), -integerBound, integerBound),
                          yes,
                          no,
                        ),
                      no,
                    ),
                  no,
                ),
              no,
            ),
            true,
          ),
        )
        .find({
          identifier,
          package: pkg,
          path,
          source: g.Logic.when(
            g.Num.within(g.Text.octetLength(value), 0, g.regexTextMaxBytes),
            () =>
              g.Logic.when(
                g.Text.matches(value, integerText),
                (digits) =>
                  g.Logic.when(
                    g.Num.within(g.Text.octetLength(digits), 0, g.decimalTextMaxBytes),
                    () =>
                      g.Logic.when(
                        g.Num.within(g.Text.parseDecimal(digits), -integerBound, integerBound),
                        (integer) => g.Type.cast(integer, QtiInteger, qtiIntegerKey),
                        noInteger,
                      ),
                    noInteger,
                  ),
                noInteger,
              ),
            noInteger,
          ),
          start,
        });
    }),
  );

  /**
   * Each interpolation table entry's source (information model §5.68.1), a float, and whether it
   * includes the boundary (default true, §5.68.3), by its place and its outcome.
   */
  const DeclaredInterpolationEntry = g.derived(
    "DeclaredInterpolationEntry",
    g.query(ledger).rule((r) => {
      const boundaries = flag(["qti-interpolation-table-entry"], "include-boundary", true);
      const sources = double(["qti-interpolation-table-entry"], "source-value");
      const { identifier, package: pkg, path, start } = g.v(entries, "entry");
      const { on: boundary } = g.v(boundaries, "boundary");
      const { value: source } = g.v(sources, "source");

      return r
        .match(entries, {
          identifier,
          kind: "qti-interpolation-table-entry",
          package: pkg,
          path,
          start,
        })
        .match(boundaries, { on: boundary, package: pkg, path, start })
        .match(sources, { package: pkg, path, start, value: source })
        .find({ boundary, identifier, package: pkg, path, source, start });
    }),
  );

  /**
   * Each element that holds a value of its declaration's base type, by its place, with its kind and
   * the declaration's base type: a map entry, a match or interpolation table entry and a lookup
   * table (information model §5.89.1, §5.84.2, §5.68.2, §4.5.13.1).
   */
  const holders = g
    .query(ledger)
    .rule((r) => {
      const { baseType, kind, package: pkg, path, start } = g.v(tables, "table");

      return r
        .match(tables, { baseType, kind, package: pkg, path, start })
        .match(ValueHolder, { kind })
        .find({ baseType, package: pkg, path, start });
    })
    .rule((r) => {
      const { baseType, kind, package: pkg, path, start } = g.v(entries, "entry");

      return r
        .match(entries, { baseType, kind, package: pkg, path, start })
        .match(ValueHolder, { kind })
        .find({ baseType, package: pkg, path, start });
    });

  /**
   * Each value of its declaration's base type an element holds, as pantry's Attribute holds it,
   * with the base type: the one attribute its kind writes it in (`ValueHolder`), so the element's
   * place names it: a map entry's `map-key`, its tabs, line feeds and carriage returns read as
   * spaces as pantry holds it (ValueDType, `xs:normalizedString`, SV-VALUE-01), as inputs_of's
   * translate read it; a table entry's `target-value` and a lookup table's `default-value`.
   */
  const values = g.query(ledger).rule((r) => {
    const { baseType, package: pkg, path, start } = g.v(holders, "holder");
    const { kind } = g.v(Node, "element");
    const { name } = g.v(ValueHolder, "holds");
    const { value } = g.v(Attribute, "value");

    return r
      .match(holders, { baseType, package: pkg, path, start })
      .match(Node, { kind, package: pkg, path, start })
      .match(ValueHolder, { kind, name })
      .match(Attribute, { name, package: pkg, path, start, value })
      .find({ baseType, package: pkg, path, start, text: value });
  });

  /**
   * An identifier's or a URI's cell, collapsed (XML Schema's whiteSpace collapse, as every atomic
   * type but string reads it); an empty one is NULL (information model, isNull), and has no row.
   *
   * @param base - The base type.
   * @returns The rule.
   */
  const textOf = (base: "identifier" | "uri") => (r: g.Rule<LedgerLevel>) => {
    const { package: pkg, path, start, text } = g.v(values, "text");
    const read = g.Text.collapse(text);

    return r
      .match(values, { baseType: base, package: pkg, path, start, text })
      .where(
        r.eq(
          g.Logic.when(
            g.Num.within(g.Text.octetLength(read), 0, g.regexTextMaxBytes),
            () => g.Logic.cond(g.Text.matches(read, nonEmptyText), yes, no),
            no,
          ),
          true,
        ),
      )
      .find({
        baseType: BaseType.handle(base),
        package: pkg,
        path,
        start,
        value: QtiValue.make(base, {
          value: g.Logic.when(
            g.Num.within(g.Text.octetLength(read), 0, g.regexTextMaxBytes),
            () =>
              g.Logic.when(
                g.Text.matches(read, nonEmptyText),
                (nonEmpty) => g.Type.cast(nonEmpty, QtiValue.arms[base].value),
                noText,
              ),
            noText,
          ),
        }),
      });
  };

  /**
   * A float or duration value's cell: its double, collapsed and read as XML Schema reads an
   * `xs:double`.
   *
   * @param base - The base type.
   * @returns The rule.
   */
  const doubleOf = (base: "duration" | "float") => (r: g.Rule<LedgerLevel>) => {
    const { package: pkg, path, start, text } = g.v(values, "double");
    const read = g.Text.collapse(text);

    return r
      .match(values, { baseType: base, package: pkg, path, start, text })
      .where(
        r.eq(
          g.Logic.when(
            g.Num.within(g.Text.octetLength(read), 0, g.regexTextMaxBytes),
            () => g.Logic.cond(g.Text.matches(read, g.doubleText), yes, no),
            no,
          ),
          true,
        ),
      )
      .find({
        baseType: BaseType.handle(base),
        package: pkg,
        path,
        start,
        value: QtiValue.make(base, {
          value: g.Logic.when(
            g.Num.within(g.Text.octetLength(read), 0, g.regexTextMaxBytes),
            () =>
              g.Logic.when(
                g.Text.matches(read, g.doubleText),
                (parsed) => g.Text.parseDouble(parsed),
                noFloat,
              ),
            noFloat,
          ),
        }),
      });
  };

  /**
   * Each value of its declaration's base type an element holds, its cell of that type
   * (`#ledger/scalars.ts` QtiValue), by the element's place: an identifier and a URI as
   * {@link textOf} reads it, a string as written, nonempty, an integer collapsed as QTI's integer
   * within {@link integerBound}, a float or duration as {@link doubleOf} reads it, a boolean true
   * where it reads `true` or `1` collapsed, else false, a pair's two identifiers its first two
   * tokens, least and greatest (a pair is unordered), a directed pair's source and target its first
   * two tokens, and a point's coordinates its first two tokens, each an integer. A value no rule
   * reads, as an integer past the bound or a file, has no row. Each rule states its base type
   * (`baseType`), a literal that tells the rules apart, so grizzle keys the relation by the
   * element's place and base type, a key it stores, never by the cell, whose texts no byte bound
   * holds.
   */
  const DeclaredValue = g.derived(
    "DeclaredValue",
    g
      .query(ledger)
      .rule(textOf("identifier"))
      .rule(textOf("uri"))
      .rule((r) => {
        const { package: pkg, path, start, text } = g.v(values, "string");

        return r
          .match(values, { baseType: "string", package: pkg, path, start, text })
          .where(
            r.eq(
              g.Logic.when(
                g.Num.within(g.Text.octetLength(text), 0, g.regexTextMaxBytes),
                () => g.Logic.cond(g.Text.matches(text, nonEmptyText), yes, no),
                no,
              ),
              true,
            ),
          )
          .find({
            baseType: BaseType.handle("string"),
            package: pkg,
            path,
            start,
            value: QtiValue.make("string", {
              value: g.Logic.when(
                g.Num.within(g.Text.octetLength(text), 0, g.regexTextMaxBytes),
                () =>
                  g.Logic.when(
                    g.Text.matches(text, nonEmptyText),
                    (nonEmpty) => g.Type.cast(nonEmpty, QtiValue.arms.string.value),
                    noText,
                  ),
                noText,
              ),
            }),
          });
      })
      .rule((r) => {
        const { package: pkg, path, start, text } = g.v(values, "integer");
        const read = g.Text.collapse(text);

        return r
          .match(values, { baseType: "integer", package: pkg, path, start, text })
          .where(
            r.eq(
              g.Logic.when(
                g.Num.within(g.Text.octetLength(read), 0, g.regexTextMaxBytes),
                () =>
                  g.Logic.when(
                    g.Text.matches(read, integerText),
                    (digits) =>
                      g.Logic.when(
                        g.Num.within(g.Text.octetLength(digits), 0, g.decimalTextMaxBytes),
                        () =>
                          g.Logic.cond(
                            g.Num.within(g.Text.parseDecimal(digits), -integerBound, integerBound),
                            yes,
                            no,
                          ),
                        no,
                      ),
                    no,
                  ),
                no,
              ),
              true,
            ),
          )
          .find({
            baseType: BaseType.handle("integer"),
            package: pkg,
            path,
            start,
            value: QtiValue.make("integer", {
              value: g.Logic.when(
                g.Num.within(g.Text.octetLength(read), 0, g.regexTextMaxBytes),
                () =>
                  g.Logic.when(
                    g.Text.matches(read, integerText),
                    (digits) =>
                      g.Logic.when(
                        g.Num.within(g.Text.octetLength(digits), 0, g.decimalTextMaxBytes),
                        () =>
                          g.Logic.when(
                            g.Num.within(g.Text.parseDecimal(digits), -integerBound, integerBound),
                            () => g.Type.cast(digits, cellInteger),
                            noCellInteger,
                          ),
                        noCellInteger,
                      ),
                    noCellInteger,
                  ),
                noCellInteger,
              ),
            }),
          });
      })
      .rule(doubleOf("float"))
      .rule(doubleOf("duration"))
      .rule((r) => {
        const { package: pkg, path, start, text } = g.v(values, "boolean");

        return r.match(values, { baseType: "boolean", package: pkg, path, start, text }).find({
          baseType: BaseType.handle("boolean"),
          package: pkg,
          path,
          start,
          value: QtiValue.make("boolean", {
            value: g.Logic.cond(
              g.Logic.or([
                g.Logic.eq(g.Text.collapse(text), "true"),
                g.Logic.eq(g.Text.collapse(text), "1"),
              ]),
              yes,
              no,
            ),
          }),
        });
      })
      .rule((r) => {
        const { package: pkg, path, start, text } = g.v(values, "pair");
        const { token: a } = g.v(r.tokens(text), "a");
        const { token: b } = g.v(r.tokens(text), "b");

        return r
          .match(values, { baseType: "pair", package: pkg, path, start, text })
          .match(r.tokens(text), { at: 0n, token: a })
          .match(r.tokens(text), { at: 1n, token: b })
          .find({
            baseType: BaseType.handle("pair"),
            package: pkg,
            path,
            start,
            value: QtiValue.make("pair", {
              greatest: g.Type.cast(g.Logic.greatest(a, b), QtiValue.arms.pair.greatest),
              least: g.Type.cast(g.Logic.least(a, b), QtiValue.arms.pair.least),
            }),
          });
      })
      .rule((r) => {
        const { package: pkg, path, start, text } = g.v(values, "directedPair");
        const { token: source } = g.v(r.tokens(text), "source");
        const { token: target } = g.v(r.tokens(text), "target");

        return r
          .match(values, { baseType: "directedPair", package: pkg, path, start, text })
          .match(r.tokens(text), { at: 0n, token: source })
          .match(r.tokens(text), { at: 1n, token: target })
          .find({
            baseType: BaseType.handle("directedPair"),
            package: pkg,
            path,
            start,
            value: QtiValue.make("directedPair", {
              source: g.Type.cast(source, QtiValue.arms.directedPair.source),
              target: g.Type.cast(target, QtiValue.arms.directedPair.target),
            }),
          });
      })
      .rule((r) => {
        const { package: pkg, path, start, text } = g.v(values, "point");
        const { token: x } = g.v(r.tokens(text), "x");
        const { token: y } = g.v(r.tokens(text), "y");

        return r
          .match(values, { baseType: "point", package: pkg, path, start, text })
          .match(r.tokens(text), { at: 0n, token: x })
          .match(r.tokens(text), { at: 1n, token: y })
          .where(
            r.eq(
              g.Logic.when(
                g.Num.within(g.Text.octetLength(x), 0, g.regexTextMaxBytes),
                () =>
                  g.Logic.when(
                    g.Text.matches(x, integerText),
                    (digits) =>
                      g.Logic.when(
                        g.Num.within(g.Text.octetLength(digits), 0, g.decimalTextMaxBytes),
                        () =>
                          g.Logic.cond(
                            g.Num.within(g.Text.parseDecimal(digits), -integerBound, integerBound),
                            yes,
                            no,
                          ),
                        no,
                      ),
                    no,
                  ),
                no,
              ),
              true,
            ),
            r.eq(
              g.Logic.when(
                g.Num.within(g.Text.octetLength(y), 0, g.regexTextMaxBytes),
                () =>
                  g.Logic.when(
                    g.Text.matches(y, integerText),
                    (digits) =>
                      g.Logic.when(
                        g.Num.within(g.Text.octetLength(digits), 0, g.decimalTextMaxBytes),
                        () =>
                          g.Logic.cond(
                            g.Num.within(g.Text.parseDecimal(digits), -integerBound, integerBound),
                            yes,
                            no,
                          ),
                        no,
                      ),
                    no,
                  ),
                no,
              ),
              true,
            ),
          )
          .find({
            baseType: BaseType.handle("point"),
            package: pkg,
            path,
            start,
            value: QtiValue.make("point", {
              x: g.Logic.when(
                g.Num.within(g.Text.octetLength(x), 0, g.regexTextMaxBytes),
                () =>
                  g.Logic.when(
                    g.Text.matches(x, integerText),
                    (digits) =>
                      g.Logic.when(
                        g.Num.within(g.Text.octetLength(digits), 0, g.decimalTextMaxBytes),
                        () =>
                          g.Logic.when(
                            g.Num.within(g.Text.parseDecimal(digits), -integerBound, integerBound),
                            () => g.Type.cast(digits, cellInteger),
                            noCellInteger,
                          ),
                        noCellInteger,
                      ),
                    noCellInteger,
                  ),
                noCellInteger,
              ),
              y: g.Logic.when(
                g.Num.within(g.Text.octetLength(y), 0, g.regexTextMaxBytes),
                () =>
                  g.Logic.when(
                    g.Text.matches(y, integerText),
                    (digits) =>
                      g.Logic.when(
                        g.Num.within(g.Text.octetLength(digits), 0, g.decimalTextMaxBytes),
                        () =>
                          g.Logic.when(
                            g.Num.within(g.Text.parseDecimal(digits), -integerBound, integerBound),
                            () => g.Type.cast(digits, cellInteger),
                            noCellInteger,
                          ),
                        noCellInteger,
                      ),
                    noCellInteger,
                  ),
                noCellInteger,
              ),
            }),
          });
      }),
  );

  return {
    relations: [
      ItemBodyElement,
      ItemBodyAttribute,
      DeclarationElement,
      DeclarationAttribute,
      DeclarationValueText,
      DeclaredMapping,
      DeclaredAreaMapping,
      DeclaredMapEntry,
      DeclaredAreaEntry,
      DeclaredAreaCoord,
      DeclaredLookup,
      DeclaredMatchEntry,
      DeclaredInterpolationEntry,
      DeclaredValue,
    ],
  } as const;
};
