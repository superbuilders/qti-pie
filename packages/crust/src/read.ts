import { regex } from "arkregex";
import { Effect, Option, Predicate, Result } from "effect";
import { SaxesParser } from "saxes";
import { decode } from "#crust/decode.ts";
import { HIDDEN, PREDEFINED, lexProlog, substitute, undeclaredEntity } from "#crust/dtd.ts";
import type { AttlistEntry, Prolog, ValuePiece } from "#crust/dtd.ts";
import { ReaderRefusal, WellFormednessError } from "#crust/errors.ts";
import { NAME, productionViolation } from "#crust/names.ts";
import { namespacesVersionOf, resolved, rootScope } from "#crust/namespaces.ts";
import type { Scope, UnresolvedAttribute } from "#crust/namespaces.ts";
import { positionOf } from "#crust/position.ts";
import type { Position } from "#crust/position.ts";
import { SENTINEL_FIRST, SENTINEL_LAST, sentinelsWritten } from "#crust/sentinels.ts";
import type {
  Attribute,
  AttributeReference,
  Child,
  Element,
  EntityRef,
  Misc,
  PrologNode,
  XmlDocument,
} from "#crust/tree.ts";

/**
 * The most elements a document may hold open at once. crust's reader refuses the start tag that
 * passes it, under rule `element-depth` (spec reading `nothing-valid-refused`'s "Element depth"),
 * as the tree is built: neither XML 1.0 nor QTI bounds an element's depth, a QTI package comes from
 * outside, and plate's walks over a tree recurse on the call stack, so a hostile document nested
 * deeper would exhaust the stack of the process that judges or renders it. The number is libxml2's
 * default, so a document `xmllint` reads within its default limits crust reads too.
 *
 * @limitKind published
 * @owner libxml2 v2.15.2's parser (parser.c, xmlParseElementStart), whose default crust's reader (src/read.ts) adopts
 * @unit open elements
 * @scope each document crust reads: the elements open at once, past which its next start tag is refused (rule
 *   element-depth); libxml2's default, without XML_PARSE_HUGE
 * @constraint configurable default
 * @source https://gitlab.gnome.org/GNOME/libxml2/-/blob/v2.15.2/parser.c#L9698
 * @quote int maxDepth = (ctxt->options & XML_PARSE_HUGE) ? 2048 : 256;
 * @verified 2026-11-16
 */
const elementDepthMax = 256;

/**
 * An element whose start tag has been read and whose end tag has not: the children collected for it
 * so far, and the namespace scope they are read in.
 *
 * The children are the array its tree node holds, placed in its parent when its start tag was
 * read. An element whose names break a namespace constraint has no node: the document is refused
 * once `saxes` has read it, so its children are collected into no tree.
 */
interface OpenElement {
  readonly children: Child[];
  readonly scope: Scope;
}

/**
 * What `parse` builds: the root element, the doctype, comments and processing instructions before
 * it in document order, and the comments and processing instructions after it.
 */
type Built = Pick<XmlDocument, "epilog" | "prolog" | "root">;

/**
 * What the undeclared-reference scan stops at, in document order: the {@link HIDDEN} markup (skipped
 * whole), a character reference (its value group), or a general entity reference (its name group).
 */
const SCAN = regex.as(
  String.raw`${HIDDEN}|&#(?:x(?<hex>[0-9A-Fa-f]+)|(?<decimal>[0-9]+));|&(?<name>${NAME});`,
  "gu",
);

/**
 * The undeclared entity names the body references, in order of first use, each with where its first
 * reference stands in the body, and the code points the body already holds in the sentinel range,
 * whether written out or named by a character reference.
 */
interface Scanned {
  /**
   * The first reference whose name is no NCName: where it stands in the body, and how its name
   * breaks the production.
   */
  readonly colon: Option.Option<{ readonly offset: number; readonly violation: string }>;
  readonly names: ReadonlyMap<string, number>;
  /**
   * The sentinel-range code points the body holds, read only when {@link Scanned.names} is not
   * empty.
   */
  readonly used: ReadonlySet<number>;
}

/**
 * Scan a document's body for references to entities that are neither predefined nor declared, for
 * the first reference whose name is no NCName, and for the sentinel-range code points it holds.
 *
 * A body with no `&` holds no reference, and the sentinel-range code points matter only to a body
 * that references an undeclared entity, so each scan runs only where its answer is used.
 *
 * @param body - The text with its declared entities substituted, from where the prolog ends.
 * @param declared - The general entities the prolog declares, by name.
 * @returns What the scan found, each offset in `body`.
 */
const scanReferences = (body: string, declared: ReadonlyMap<string, string>): Scanned => {
  const names = new Map<string, number>();
  const used = new Set<number>();
  let colon: Scanned["colon"] = Option.none();
  if (!body.includes("&")) {
    return { colon, names, used };
  }

  for (const match of body.matchAll(SCAN)) {
    const [, hex, decimal, name] = match;
    const violation = name === undefined ? Option.none() : productionViolation(name, "NCName");
    if (Option.isNone(colon) && Option.isSome(violation)) {
      colon = Option.some({ offset: match.index, violation: violation.value });
    }

    if (name !== undefined && !PREDEFINED.has(name) && !declared.has(name)) {
      if (!names.has(name)) {
        names.set(name, match.index);
      }
    } else if (hex !== undefined || decimal !== undefined) {
      used.add(hex === undefined ? Number(decimal) : Number.parseInt(hex, 16));
    }
  }

  if (names.size > 0) {
    for (const point of sentinelsWritten(body)) {
      used.add(point);
    }
  }

  return { colon, names, used };
};

/**
 * Build the well-formedness error for what breaks at a line and column, worded as `saxes` words its
 * own: the position, then what breaks there.
 *
 * @param position - The line and column, both from 1.
 * @param message - What breaks there.
 * @returns The error.
 */
const violationAt = (position: Position, message: string): WellFormednessError =>
  new WellFormednessError({
    ...position,
    message: `${String(position.line)}:${String(position.column)}: ${message}.`,
  });

/**
 * Give each undeclared entity name in the body a stand-in character, or refuse.
 *
 * A reference whose name holds a colon is refused first, as a well-formedness error at the
 * reference: Namespaces in XML section 7 asks every entity name to be an NCName, and the internal
 * subset declares none that is not (`#crust/dtd.ts`). Then the prolog's {@link Prolog.undeclared}
 * treatment decides, as it decided each attribute default's references: a refused reference is a
 * well-formedness error, refused naming the entity. A kept one may be declared in the external
 * subset, which is never read: the name gets a private use character that occurs nowhere in the
 * body, and the parser appends it as plain text. Either refusal stands at the name's first
 * reference, in `substituted`.
 *
 * @param substituted - The document text with its declared entities substituted.
 * @param prolog - The prolog, for its declared entities and its treatment of undeclared ones.
 * @returns The stand-in character of each name, the map empty when the body has no such
 *   reference; the `WellFormednessError` for a reference whose name holds a colon, or the
 *   `ReaderRefusal` for one the treatment refuses.
 */
const assignSentinels = (
  substituted: string,
  prolog: Prolog,
): Effect.Effect<ReadonlyMap<string, string>, ReaderRefusal | WellFormednessError> => {
  const scanned = scanReferences(substituted.slice(prolog.bodyStart), prolog.entities);
  if (Option.isSome(scanned.colon)) {
    const { offset, violation } = scanned.colon.value;

    return Effect.fail(
      violationAt(
        positionOf(substituted, prolog.bodyStart + offset),
        `entity reference: ${violation}`,
      ),
    );
  }

  const at = (offset: number) => Option.some(positionOf(substituted, prolog.bodyStart + offset));
  const [first] = scanned.names;
  if (first === undefined) {
    return Effect.succeed(new Map<string, string>());
  }

  if (prolog.undeclared._tag === "refused") {
    const [name, offset] = first;

    return Effect.fail(undeclaredEntity(name, prolog.undeclared.why, at(offset)));
  }

  const sentinels = new Map<string, string>();
  let point = SENTINEL_FIRST;
  for (const [name, offset] of scanned.names) {
    while (point <= SENTINEL_LAST && scanned.used.has(point)) {
      point += 1;
    }

    if (point > SENTINEL_LAST) {
      return Effect.fail(
        undeclaredEntity(
          name,
          "the document leaves no private use character free to stand for it",
          at(offset),
        ),
      );
    }

    sentinels.set(name, String.fromCodePoint(point));
    point += 1;
  }

  return Effect.succeed(sentinels);
};

/**
 * The attributes of a start tag as `saxes` read them, in the order they were written, their values
 * the parser's, with no references. `saxes` keeps the order in its attribute record, and every
 * walk of a record's keys follows it, since no XML name is an array index.
 *
 * The record is read rather than `saxes`'s `attribute` event: a parser with a handler for that
 * event has a shape the other parsers in the process lack, and `saxes`'s state functions, shared
 * by every parser, then run at a fraction of their speed for every document the process reads
 * (measured: its tokenizing alone about 6 times slower).
 *
 * @param record - The tag's attribute record.
 * @returns The attributes.
 */
const attributesWritten = (record: Readonly<Record<string, string>>): UnresolvedAttribute[] => {
  const written: UnresolvedAttribute[] = [];
  for (const qname of Object.keys(record)) {
    const value = record[qname];
    if (value !== undefined) {
      written.push({ qname, references: [], value });
    }
  }

  return written;
};

/**
 * A value's pieces after the second normalization step a non-`CDATA` attribute type adds (XML 1.0
 * section 3.3.3): each run of spaces made one, and a space at either end removed. A reference is
 * no space, so a run ends at one; only U+0020 counts, so a tab or other white space a character
 * reference wrote stays.
 *
 * @param pieces - The value's pieces, text and references alternating.
 * @returns The normalized pieces, text and references still alternating.
 */
const collapsed = (pieces: readonly ValuePiece[]): readonly ValuePiece[] =>
  pieces.flatMap((piece, at): readonly ValuePiece[] => {
    if (piece.kind === "reference") {
      return [piece];
    }

    const spaced = piece.text.replaceAll(regex(" +", "gu"), " ");
    const start = at === 0 && spaced.startsWith(" ") ? 1 : 0;
    const end =
      at === pieces.length - 1 && spaced.endsWith(" ") ? spaced.length - 1 : spaced.length;
    const text = spaced.slice(start, Math.max(start, end));

    return text === "" ? [] : [{ kind: "text", text }];
  });

/**
 * Split `value` around its stand-in characters: the text between them, and the reference each
 * stand-in stands for.
 *
 * A document with no undeclared reference has no stand-in, so its text is one piece unread.
 *
 * @param value - Text the parser built, holding a stand-in for each undeclared reference.
 * @param names - The entity name each stand-in character stands for.
 * @returns The pieces, text and references alternating, no text piece empty.
 */
const piecesOf = (value: string, names: ReadonlyMap<string, string>): readonly ValuePiece[] => {
  if (names.size === 0) {
    return value === "" ? [] : [{ kind: "text", text: value }];
  }

  const pieces: ValuePiece[] = [];
  let run = "";
  for (const character of value) {
    const name = names.get(character);
    if (name === undefined) {
      run += character;
    } else {
      if (run !== "") {
        pieces.push({ kind: "text", text: run });
      }

      pieces.push({ kind: "reference", name });
      run = "";
    }
  }

  if (run !== "") {
    pieces.push({ kind: "text", text: run });
  }

  return pieces;
};

/**
 * Write a value's pieces as an attribute value: text as itself, each reference as `&name;`, with
 * where each reference's `&` lands.
 *
 * @param pieces - The value's pieces.
 * @returns The value and its references, in order.
 */
const attributeValueOf = (
  pieces: readonly ValuePiece[],
): Pick<Attribute, "references" | "value"> => {
  const references: AttributeReference[] = [];
  let value = "";
  for (const piece of pieces) {
    if (piece.kind === "text") {
      value += piece.text;
    } else {
      references.push({ name: piece.name, offset: value.length });
      value += `&${piece.name};`;
    }
  }

  return { references, value };
};

/**
 * Normalize a value's pieces as its declared type asks: as given for `CDATA` or an undeclared
 * attribute, {@link collapsed} for any other type.
 *
 * @param pieces - The value's pieces.
 * @param entry - The attribute's declaration, none where the ATTLIST table has none.
 * @returns The normalized pieces.
 */
const normalizedAs = (
  pieces: readonly ValuePiece[],
  entry: Option.Option<AttlistEntry>,
): readonly ValuePiece[] =>
  Option.exists(entry, ({ normalization }) => normalization === "collapsed")
    ? collapsed(pieces)
    : pieces;

/**
 * An element's attributes in the finished tree: each written one with its stand-ins restored as
 * references and its value normalized by its declared type, then each declared default the element
 * lacks, in declaration order, built from the default's own pieces.
 *
 * A default never holds a stand-in: its references are pieces the prolog's lexer kept, and its text
 * is the prolog's, which the body's stand-ins are chosen apart from. So a default is appended after
 * the stand-ins are restored, and no character of its text is read as a reference. Where the
 * document has no stand-in and the element no table, the attributes are the written ones as they
 * stand.
 *
 * @param written - The attributes as `saxes` read them, in the order they were written.
 * @param table - The ATTLIST table of the element's name, none where the prolog declares none.
 * @param names - The entity name each stand-in character stands for.
 * @returns The attributes, their names unresolved until {@link resolved} resolves them with the
 *   element's.
 */
const attributesOf = (
  written: readonly UnresolvedAttribute[],
  table: Option.Option<ReadonlyMap<string, AttlistEntry>>,
  names: ReadonlyMap<string, string>,
): readonly UnresolvedAttribute[] => {
  if (names.size === 0 && Option.isNone(table)) {
    return written;
  }

  const restored = written.map((attribute): UnresolvedAttribute => ({
    qname: attribute.qname,
    ...attributeValueOf(
      normalizedAs(
        piecesOf(attribute.value, names),
        table.pipe(
          Option.flatMap((entries) => Option.fromUndefinedOr(entries.get(attribute.qname))),
        ),
      ),
    ),
  }));
  const present = new Set(written.map((attribute) => attribute.qname));
  const defaulted = Option.toArray(table).flatMap((entries) =>
    [...entries].flatMap(([declared, entry]): readonly UnresolvedAttribute[] =>
      !present.has(declared) && Option.isSome(entry.default)
        ? [
            {
              qname: declared,
              ...attributeValueOf(normalizedAs(entry.default.value, Option.some(entry))),
            },
          ]
        : [],
    ),
  );

  return [...restored, ...defaulted];
};

/**
 * A text run's nodes once its stand-in characters are restored: the text between them as `Text`
 * runs and each stand-in as an `EntityRef`. A document with no stand-in has each run as one `Text`,
 * since `saxes` reports no empty run, and the parser's handler places it so.
 *
 * @param value - The run's text.
 * @param names - The entity name each stand-in character stands for.
 * @returns The nodes, in order.
 */
const restoredText = (value: string, names: ReadonlyMap<string, string>): readonly Child[] =>
  piecesOf(value, names).map((piece): Child =>
    piece.kind === "text"
      ? { cdata: false, kind: "text", value: piece.text }
      : ({ kind: "entityRef", name: piece.name } satisfies EntityRef),
  );

/**
 * Run `saxes` over `substituted` and build the document's tree from its events, in one pass: the
 * root element, and the doctype, comments and processing instructions around it.
 *
 * `saxes` reads without namespaces, because a namespace declaration may come from an attribute-list
 * default, which `saxes` never sees. So each start tag gets its {@link attributesOf}, written and
 * defaulted, and is resolved against the scope its parent's start tag left ({@link resolved}),
 * before its children are read; each text run has its stand-in characters put back as the
 * `EntityRef`s they stand for. The doctype takes its place in the prolog at the event `saxes` gives
 * for it, among the comments and processing instructions before and after it, and holds the text
 * the prolog's lexer read verbatim. An element that breaks a namespace constraint is recorded at
 * the position its start tag ended, where `saxes` itself reports a well-formedness error a start
 * tag holds, and the first one in document order is the document's failure once `saxes` has read
 * the whole text: an error `saxes` raises anywhere, or the element depth, refuses the document
 * first.
 *
 * `saxes` throws its first well-formedness error; that error becomes a `WellFormednessError` at the
 * position the parser had reached, as does a processing instruction target holding a colon, which
 * Namespaces in XML section 7 forbids. A document that nests more than {@link elementDepthMax}
 * elements is refused with a `ReaderRefusal` under rule `element-depth`. The tree is built on a
 * stack of open elements, so a document of any depth within that bound is read without recursion.
 *
 * Each element is placed among its parent's children at its start tag: until its end tag every
 * event belongs to it or below, so that is the place its end tag would give it.
 *
 * The tree takes what `saxes` 6.0.0 guarantees as it comes: an element's attribute record keeps
 * the order its attributes were written in, namespace declarations included; a text event comes
 * only for text that is not empty, and only at markup or the text's end, so two text events in one
 * element have a node between them and each run is put in the tree as it comes (saxes.js:1624-1704
 * and :1820-1825); the doctype comes only where production [22] allows it, before the root and at
 * most once (saxes.js:1044-1048), where the prolog's lexer read it, so the doctype placed is the
 * lexer's text, verbatim, where `saxes` reports it with line ends normalized and no delimiters; and
 * a document without a root element is refused when the parser closes ("document must contain a
 * root element."), so a closed parse has one.
 *
 * @param substituted - The document text with its declared entities substituted.
 * @param prolog - The prolog, for its doctype text, its ATTLIST tables and its XML version.
 * @param sentinels - The stand-in character of each undeclared entity name.
 * @returns The root element, and the doctype, comments and processing instructions around it; the
 *   `ReaderRefusal` for an element past {@link elementDepthMax}, the `WellFormednessError` for the
 *   first error `saxes` raises, or else for the first element that breaks a namespace constraint.
 */
const parse = (
  substituted: string,
  prolog: Prolog,
  sentinels: ReadonlyMap<string, string>,
): Effect.Effect<Built, WellFormednessError | ReaderRefusal> => {
  const parser = new SaxesParser({ position: true, xmlns: false });
  for (const [name, sentinel] of sentinels) {
    parser.ENTITIES[name] = sentinel;
  }

  const names = new Map([...sentinels].map(([name, sentinel]) => [sentinel, name]));
  const namespaces = namespacesVersionOf(
    Option.match(prolog.declaration, {
      onNone: () => "1.0",
      onSome: (declaration) => declaration.version,
    }),
  );

  return Effect.try({
    catch: (error) =>
      error instanceof ReaderRefusal || error instanceof WellFormednessError
        ? error
        : new WellFormednessError({
            column: parser.column,
            line: parser.line,
            message: Predicate.isError(error) ? error.message : String(error),
          }),
    try: () => {
      const open: OpenElement[] = [];
      const before: PrologNode[] = [];
      const after: Misc[] = [];
      let root = Option.none<Element>();
      let violation = Option.none<WellFormednessError>();
      const place = (node: Child & Misc): void => {
        const parent = open.at(-1);
        if (parent === undefined) {
          (Option.isSome(root) ? after : before).push(node);
        } else {
          parent.children.push(node);
        }
      };

      parser.on("opentag", (tag) => {
        if (open.length >= elementDepthMax) {
          throw new ReaderRefusal({
            detail: `The document nests elements more than ${elementDepthMax} deep: element <${tag.name}> at line ${parser.line}, column ${parser.column} opens past the reader's limit. Flatten the structure so at most ${elementDepthMax} elements are open at once.`,
            position: Option.some({ column: parser.column, line: parser.line }),
            rule: "element-depth",
          });
        }

        const parent = open.at(-1);
        const scope = parent === undefined ? rootScope : parent.scope;
        const opened = resolved(
          tag.name,
          attributesOf(
            attributesWritten(tag.attributes),
            prolog.attlists.size === 0
              ? Option.none()
              : Option.fromUndefinedOr(prolog.attlists.get(tag.name)),
            names,
          ),
          scope,
          namespaces,
        );
        if (Result.isFailure(opened)) {
          violation = Option.orElseSome(violation, () =>
            violationAt({ column: parser.column, line: parser.line }, opened.failure),
          );
          open.push({ children: [], scope });

          return;
        }

        const { attributes, kind, local, namespace, prefix, qname } = opened.success.element;
        const children: Child[] = [];
        const element: Element = { attributes, children, kind, local, namespace, prefix, qname };
        if (parent === undefined) {
          root = Option.some(element);
        } else {
          parent.children.push(element);
        }

        open.push({ children, scope: opened.success.scope });
      });
      parser.on("closetag", () => {
        open.pop();
      });
      parser.on("text", (value) => {
        const parent = open.at(-1);
        if (parent === undefined) {
          return;
        }

        if (names.size === 0) {
          parent.children.push({ cdata: false, kind: "text", value });

          return;
        }

        for (const node of restoredText(value, names)) {
          parent.children.push(node);
        }
      });
      parser.on("cdata", (value) => {
        open.at(-1)?.children.push({ cdata: true, kind: "text", value });
      });
      parser.on("doctype", () => {
        before.push({
          kind: "doctype",
          text: Option.getOrThrowWith(
            prolog.doctype,
            () => new Error("the prolog's lexer read no doctype"),
          ),
        });
      });
      parser.on("comment", (text) => {
        place({ kind: "comment", text });
      });
      parser.on("processinginstruction", ({ body, target }) => {
        const misnamed = productionViolation(target, "NCName");
        if (Option.isSome(misnamed)) {
          throw violationAt(
            { column: parser.column, line: parser.line },
            `processing instruction: ${misnamed.value}`,
          );
        }

        place({ data: body, kind: "pi", target });
      });
      parser.write(substituted).close();
      if (Option.isSome(violation)) {
        throw violation.value;
      }

      return {
        epilog: after,
        prolog: before,
        root: Option.getOrThrowWith(root, () => new Error("the document has no root element")),
      };
    },
  });
};

/**
 * Read a document's bytes into its tree.
 *
 * The bytes are decoded, the prolog is lexed and the declared entities are substituted into the
 * body, then `saxes` parses the result without namespaces and the tree is built from its events, in
 * one pass: a CDATA section stays its own `Text`, and the empty-element form is dropped. Each start
 * tag has the ATTLIST table applied, a declared default the element lacks appended and a
 * non-`CDATA` attribute value normalized, and then its names resolved against the namespace
 * declarations in scope, defaulted ones included, with each namespace constraint checked
 * (`#crust/namespaces.ts`).
 *
 * A reference to an entity the document does not declare is refused when the document is
 * `standalone="yes"` or has no external subset. Otherwise each such name is registered with
 * `saxes` as one private use character that the document does not contain, and each character
 * becomes the reference it stood for: an `EntityRef` in content, `&name;` with a recorded offset in
 * an attribute value.
 *
 * At most {@link elementDepthMax} elements, 256, may be open at once; a deeper document is refused
 * under rule `element-depth`. Within the bound, a document of any depth or width is read: the tree
 * is built on a stack of its own, never by recursion.
 *
 * @param bytes - The document as read from storage.
 * @returns The tree; a `ReaderRefusal` from decoding, the prolog, an entity reference or the
 *   element depth, or a `WellFormednessError` whose position is the parser's, or the end of the
 *   start tag of an element that breaks a namespace constraint, in the text with its declared
 *   entities substituted.
 */
export const readXml = Effect.fn("xml.read")(function* readXml(
  bytes: Uint8Array,
): Effect.fn.Return<XmlDocument, WellFormednessError | ReaderRefusal> {
  const decoded = yield* decode(bytes);
  const prolog = yield* lexProlog(decoded.text);
  const substituted = yield* substitute(decoded.text, prolog);
  const sentinels = yield* assignSentinels(substituted, prolog);
  const built = yield* parse(substituted, prolog, sentinels);

  return { charset: decoded.label, declaration: prolog.declaration, ...built };
});
