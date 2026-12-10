/**
 * The packages over `simple` that `import/program.oracle.db.test.ts` holds PostgreSQL to, and the
 * edits that make them: an edit of the package's text ({@link editedSimple}, a fixture spec over
 * `simple`), which the reader and the codec read like any package, or of one row of its inputs,
 * before the ChangeSet is built (`applyEdited`). Each of {@link oneEditCases} breaks one law, and
 * its refusal is held to name it; each of {@link repeatedKeyCases} repeats a mapping's key, which
 * is lawful.
 */
import type * as g from "@bjornpagen/grizzle";
import { assert } from "@effect/vitest";
import { Effect, Formatter } from "effect";
import { grammar } from "#pantry/grammar/production.ts";
import { ImportRefused } from "#pantry/import/rules.ts";
import type { NodeMember, NodeRoot, PackageInputs } from "#pantry/import/write.ts";
import { PackageLocation, readEntries } from "#pantry/package/read.ts";
import { identifierBytes } from "#pantry/qti/limits.ts";
import type { Place } from "#pantry/qti/schema.ts";
import { applyEdited, checkNamed, keyOn } from "#pantry/test/apply-edited.ts";
import {
  corpusPackage,
  materializeSpec,
  ownIdentifierOf,
  specOf,
  variantOf,
} from "#pantry/test/fixtures.ts";
import type { FixtureSpec, TextEdit } from "#pantry/test/fixtures.ts";
import { importDir } from "#pantry/test/import-dir.ts";
import { judge, lawsOf } from "#pantry/test/oracle.ts";
import { nameOf } from "#pantry/test/package-name.ts";

/**
 * A package's inputs as read: the edit that applies the package unchanged.
 *
 * @param inputs - The inputs.
 * @returns The same inputs.
 */
export const asRead = (inputs: PackageInputs): PackageInputs => inputs;

/**
 * 1EdTech's `svg`, a QTI 3.0.1 package as every fixture is ({@link corpusPackage}), otherwise
 * unedited.
 */
export const svgSpec: FixtureSpec = corpusPackage({
  edits: [],
  member: "qtiv3-examples/packaging/svg/svg.zip",
  name: "svg",
});

/**
 * The name of a variant of `simple` that `import/program.oracle.db.test.ts` imports.
 *
 * @param name - The case's name.
 * @returns The variant's name.
 */
const simpleVariant = (name: string): string => `q5.15-${name}`;

/**
 * `simple` with edits of its text, materialized once under its own name and manifest identifier
 * ({@link variantOf}), so each case's package is one of its own in the run's database.
 *
 * @param name - The fixture's name.
 * @param edits - The edits, each a replacement of one occurrence in one file.
 * @returns The package's directory.
 */
export const editedSimple = (name: string, edits: readonly TextEdit[]) =>
  materializeSpec(variantOf(specOf("simple"), simpleVariant(name), edits));

/**
 * Insert declarations into `simple`'s item after its response declaration, which content order
 * admits there.
 *
 * @param markup - The declarations.
 * @returns The edit.
 */
export const afterResponse = (markup: string): TextEdit => ({
  _tag: "ReplaceText",
  file: "choice.xml",
  replacement: `</qti-response-declaration>${markup}`,
  search: "</qti-response-declaration>",
});

/**
 * Insert declarations into `simple`'s item after its outcome declaration.
 *
 * @param markup - The declarations.
 * @returns The edit.
 */
const afterOutcome = (markup: string): TextEdit => ({
  _tag: "ReplaceText",
  file: "choice.xml",
  replacement: `</qti-outcome-declaration>${markup}`,
  search: "</qti-outcome-declaration>",
});

/**
 * Insert a resource into `simple`'s manifest before its first.
 *
 * @param markup - The resource.
 * @returns The edit.
 */
const resourceBefore = (markup: string): TextEdit => ({
  _tag: "ReplaceText",
  file: "imsmanifest.xml",
  replacement: `<resources>${markup}`,
  search: "<resources>",
});

/**
 * Pick a containment by the relations of its two sides.
 *
 * @param from - The source's relation.
 * @param to - The target's relation.
 * @returns The predicate.
 */
export const containedIn =
  (from: string, to: string) =>
  (law: g.Law): boolean =>
    law.kind === "contained" && law.from.relation === from && law.to.relation === to;

/**
 * Hold PostgreSQL to a verdict on a package: an accepted one commits, and a refused one is
 * refused under rules that include its rule.
 *
 * @param name - The package's name, for the assertions' messages.
 * @param dir - The package.
 * @param verdict - The verdict it is held to.
 * @returns Nothing, once PostgreSQL's verdict is the one given.
 */
export const holdsVerdict = (
  name: string,
  dir: string,
  verdict:
    | { readonly verdict: "accepted" }
    | { readonly rule: string; readonly verdict: "refused" },
) =>
  Effect.gen(function* heldToVerdict() {
    if (verdict.verdict === "accepted") {
      const { outcome } = yield* applyEdited(dir, asRead);

      assert.strictEqual(outcome._tag, "accepted", `${name}: ${Formatter.format(outcome)}`);

      return;
    }

    const refused = yield* Effect.flip(importDir(dir, nameOf(dir)));

    assert.include(
      refused instanceof ImportRefused ? refused.rules : [refused._tag],
      verdict.rule,
      name,
    );
  });

/**
 * A document's tree after one node of it is replaced, and whether one was.
 */
interface Replaced {
  readonly done: boolean;
  readonly root: NodeRoot;
}

/**
 * Replace each node of a document's tree that a predicate picks, the first of them only, through
 * its nesting.
 *
 * @param root - The document node.
 * @param picks - Picks the node to replace.
 * @param replace - Its replacement.
 * @returns The tree with the node replaced, and whether one was.
 */
const replaceFirst = (
  root: NodeRoot,
  picks: (node: NodeMember) => boolean,
  replace: (node: NodeMember) => NodeMember,
): Replaced => {
  let done = false;
  const walk = (node: NodeMember): NodeMember => {
    if (!done && picks(node)) {
      done = true;

      return replace(node);
    }

    return { ...node, children: node.children.map(walk) };
  };
  const children = root.children.map(walk);

  return { done, root: { ...root, children } };
};

/**
 * Edit the first node any document's tree holds that a predicate picks.
 *
 * @param picks - Picks the node.
 * @param replace - Its replacement.
 * @returns The edit of a package's inputs; a test failure when no tree holds such a node.
 */
const editNode =
  (picks: (node: NodeMember) => boolean, replace: (node: NodeMember) => NodeMember) =>
  (inputs: PackageInputs): PackageInputs => {
    for (const [key, root] of inputs.Node) {
      const edited = replaceFirst(root, picks, replace);
      if (edited.done) {
        return { ...inputs, Node: new Map([...inputs.Node, [key, edited.root]]) };
      }
    }

    return assert.fail("no tree of the package holds the node the case edits");
  };

/**
 * An element's place in its package: its document's path and its start.
 */
interface At {
  readonly start: bigint;
}

/**
 * Whether a row is of the element at a place.
 *
 * @param row - The row, of an element.
 * @param at - The place.
 * @returns Whether its path and start are the place's.
 */
const isAt = (row: Pick<Place, "path"> & At, at: Pick<Place, "path"> & At): boolean =>
  row.path === at.path && row.start === at.start;

/**
 * Find the first element any document's tree holds that a predicate picks, by its place: its
 * document's path and its start, its pre-order position in its tree, which grizzle draws from the
 * nesting as `flatten` numbers it.
 *
 * @param inputs - The package's inputs.
 * @param picks - Picks the element.
 * @returns Its place; a test failure when no tree holds such an element.
 */
const placeOf = (
  inputs: PackageInputs,
  picks: (node: NodeMember) => boolean,
): Pick<Place, "path"> & At => {
  for (const root of inputs.Node.values()) {
    let start = 0n;
    const stack: NodeMember[] = [root];
    for (let node = stack.pop(); node !== undefined; node = stack.pop()) {
      if (picks(node)) {
        return { path: root.path, start };
      }

      start += 1n;
      for (const each of node.children.toReversed()) {
        stack.push(each);
      }
    }
  }

  return assert.fail("no tree of the package holds the element the case edits");
};

/**
 * Edit the first open-class attribute of a class a package's inputs hold.
 *
 * @param inputs - The package's inputs.
 * @param name - The attribute's open class.
 * @param edit - The edit of its inputs, given its key in its keyed set and its row.
 * @returns The edited inputs; a test failure when no open attribute is of the class.
 */
const editOpen = (
  inputs: PackageInputs,
  name: string,
  edit: (
    key: string,
    row: PackageInputs["OpenAttribute"] extends ReadonlyMap<string, infer Row> ? Row : never,
  ) => PackageInputs,
): PackageInputs => {
  for (const [key, row] of inputs.OpenAttribute) {
    if (row.class === name) {
      return edit(key, row);
    }
  }

  return assert.fail(`no open attribute of the package is of the class ${name}`);
};

/**
 * Insert markup into `simple`'s item body before its choice interaction, where flow content stands.
 *
 * @param markup - The markup.
 * @returns The edit.
 */
const inBody = (markup: string): TextEdit => ({
  _tag: "ReplaceText",
  file: "choice.xml",
  replacement: `${markup}<qti-choice-interaction`,
  search: "<qti-choice-interaction",
});

/**
 * The item body's first paragraph's text, which no text domain holds, so the text arm alone
 * refuses it: the manifest's first text, cp:schema's, is TextDomain's first.
 */
const firstParagraphText = "Look at the text in the picture.";

/**
 * Mappings whose two keys repeat, as written or as the value they name, one of each base type a key
 * may spell two ways: one string in two cases, one identifier twice, and one integer, float, pair
 * or point in two spellings (spec reading `string-map-key-case`). Each row is its variant's name,
 * its response's identifier and base type, and its two keys.
 */
export const repeatedKeyCases = [
  ["york-keys", "CITY", "string", "York", "york"],
  ["mapping-repeated-entry", "TWICE", "identifier", "a", "a"],
  ["mapping-integer-keys", "INT", "integer", "1", "01"],
  ["mapping-float-keys", "FLT", "float", "1", "1.0"],
  ["mapping-pair-keys", "PAIR", "pair", "A B", "B A"],
  ["mapping-point-keys", "POINT", "point", "1 2", "01 +2"],
] as const;

/**
 * The packages over `simple` that each break one law by one edit, of its text or of one row of its
 * inputs: each case's apply, the laws a refusal of it may name (membership in the laws the refusal
 * names, since one native object may discharge several, C22), and its name.
 */
export const oneEditCases = [
  {
    apply: () =>
      Effect.flatMap(
        editedSimple("mapping-file", [
          afterResponse(
            `<qti-response-declaration identifier="UPLOAD" cardinality="single" base-type="file"><qti-mapping default-value="0"><qti-map-entry map-key="a" mapped-value="1"/></qti-mapping></qti-response-declaration>`,
          ),
        ]),
        (dir) => applyEdited(dir, asRead),
      ),
    laws: [containedIn("MappingBaseType", "MappableBaseType")],
    name: "a mapping on a file response (mapping-base-type, Q5.11)",
  },
  {
    apply: () =>
      Effect.flatMap(
        editedSimple("mapping-record", [
          afterResponse(
            `<qti-response-declaration identifier="REC" cardinality="record"><qti-mapping default-value="0"><qti-map-entry map-key="a" mapped-value="1"/></qti-mapping></qti-response-declaration>`,
          ),
        ]),
        (dir) => applyEdited(dir, asRead),
      ),
    laws: [checkNamed("MappingCardinality", "MappableBaseType")],
    name: "a mapping on a record response (mapping-base-type, Q5.11)",
  },
  {
    apply: () =>
      Effect.flatMap(
        editedSimple("area-mapping-pair", [
          afterResponse(
            `<qti-response-declaration identifier="AREA" cardinality="single" base-type="pair"><qti-area-mapping default-value="0"><qti-area-map-entry shape="circle" coords="1,1,1" mapped-value="1"/></qti-area-mapping></qti-response-declaration>`,
          ),
        ]),
        (dir) => applyEdited(dir, asRead),
      ),
    laws: [checkNamed("AreaMappingBaseType", "AreaMapping_base_type")],
    name: "an area mapping on a pair response (mapping-base-type, Q5.11)",
  },
  {
    apply: () =>
      Effect.flatMap(
        editedSimple("match-table-multiple", [
          afterOutcome(
            `<qti-outcome-declaration identifier="TABLE" cardinality="multiple" base-type="integer"><qti-match-table default-value="0"><qti-match-table-entry source-value="1" target-value="1"/></qti-match-table></qti-outcome-declaration>`,
          ),
        ]),
        (dir) => applyEdited(dir, asRead),
      ),
    laws: [checkNamed("LookupTableCardinality", "Lookup_table_cardinality")],
    name: "a match table on a multiple-cardinality outcome (lookup-cardinality, Q5.11)",
  },
  {
    /**
     * P2's (resource type, root kind) containment into RootOfType, read from the document's
     * ResourceDocument, the row its resource type is held in (`qti/package.ts` packageLaws,
     * spec reading `document-type-total`): of the statements named RootOfType, the one this
     * edit breaks; the oracle's one breach; and the rule the import names for it,
     * root-type-reverse.
     */
    apply: () =>
      Effect.flatMap(
        editedSimple("stimulus-root", [
          {
            _tag: "ReplaceText",
            file: "imsmanifest.xml",
            replacement: `type="imsqti_stimulus_xmlv3p0" href="choice.xml"`,
            search: `type="imsqti_item_xmlv3p0" href="choice.xml"`,
          },
        ]),
        (dir) =>
          Effect.gen(function* oneLawBroken() {
            const judgment = yield* judge(
              yield* readEntries(PackageLocation.Directory({ path: dir })),
              grammar,
              lawsOf(grammar),
            );

            assert.deepStrictEqual(
              judgment._tag === "Judged" ? judgment.breaches.map(({ law }) => law) : judgment,
              ["RootOfType"],
              "the oracle finds RootOfType alone broken",
            );

            const applied = yield* applyEdited(dir, asRead);

            yield* holdsVerdict("an item named as a stimulus", dir, {
              rule: "root-type-reverse",
              verdict: "refused",
            });

            return applied;
          }),
      ),
    laws: [containedIn("ResourceDocument", "RootOfType")],
    name: "an item named as a stimulus, a root its resource type does not name (root-type-reverse, Q5.06)",
  },
  {
    apply: () =>
      Effect.flatMap(
        editedSimple("unlisted-href", [
          resourceBefore(
            `<resource identifier="extra" type="webcontent" href="choice.xml"><file href="images/sign.png"/></resource>`,
          ),
        ]),
        (dir) => applyEdited(dir, asRead),
      ),
    laws: [containedIn("ResourceHrefPath", "ResourceFilePath")],
    name: "a resource href its own files do not list (href-listed, Q5.06)",
  },
  {
    apply: () =>
      Effect.flatMap(
        editedSimple("missing-entry", [
          resourceBefore(
            `<resource identifier="ghost" type="imsqti_item_xmlv3p0" href="ghost.xml"><file href="ghost.xml"/></resource>`,
          ),
        ]),
        (dir) => applyEdited(dir, asRead),
      ),
    /**
     * "Document entry" over the query `TypedPath` (`qti/queries.ts`): the document a typed href
     * names in the package is one the package lists; and the listed file's own entry.
     */
    laws: [containedIn("TypedPath", "ResourceDocument"), containedIn("FilePath", "Entry")],
    name: "a document href no entry holds (entry-kind, Q5.06)",
  },
  {
    apply: () =>
      Effect.flatMap(
        editedSimple("shared-identifier", [
          {
            _tag: "ReplaceText",
            file: "imsmanifest.xml",
            replacement: `identifier="${ownIdentifierOf(simpleVariant("shared-identifier"))}" type="imsqti_item_xmlv3p0"`,
            search: `identifier="choice" type="imsqti_item_xmlv3p0"`,
          },
        ]),
        (dir) => applyEdited(dir, asRead),
      ),
    laws: [keyOn("IdBinding", "package", "path", "idDigest")],
    name: "a resource sharing its manifest's identifier (document-key over the manifest's IDs, Q5.06)",
  },
  {
    apply: () =>
      Effect.flatMap(materializeSpec(variantOf(svgSpec, "q5.15-comment-missing", [])), (dir) =>
        applyEdited(dir, (inputs) => ({
          ...inputs,
          Comment: new Map([...inputs.Comment].slice(1)),
        })),
      ),
    laws: [containedIn("Node", "Comment")],
    name: "a comment node with no Comment row (the comment arm, Q5.04)",
  },
  {
    apply: () =>
      Effect.flatMap(editedSimple("namespace-twice", []), (dir) =>
        applyEdited(dir, (inputs) => {
          const [declared] = inputs.Namespace.values();
          if (declared === undefined) {
            return assert.fail("no element of the package declares a namespace");
          }

          /**
           * The same prefix on the same element again, bound to another name: a second row
           * at a place past every declaration of the element, under a key text of its own,
           * so the facts hold both and only the prefix's key, by its SHA-256, is broken.
           */
          let after = declared.at + 1n;
          for (const { at, start } of inputs.Namespace.values()) {
            if (start === declared.start && at >= after) {
              after = at + 1n;
            }
          }

          return {
            ...inputs,
            Namespace: new Map([
              ...inputs.Namespace,
              ["twice", { ...declared, at: after, uri: `${declared.uri}/twice` }],
            ]),
          };
        }),
      ),
    laws: [keyOn("Namespace", "package", "path", "start", "prefixDigest")],
    name: "one prefix declared twice on an element (Namespace family, Q5.04)",
  },
  {
    apply: () =>
      Effect.flatMap(editedSimple("text-whitespace", []), (dir) =>
        applyEdited(
          dir,
          editNode(
            (node) => node.kind === "text" && node.chars === firstParagraphText,
            (node) => ({ ...node, chars: " ", first: " ", last: " " }),
          ),
        ),
      ),
    laws: [checkNamed("Node", "text_arm")],
    name: "a text node of whitespace alone (the text arm, Q5.04)",
  },
  {
    apply: () =>
      Effect.flatMap(editedSimple("ws-letter", []), (dir) =>
        applyEdited(
          dir,
          editNode(
            (node) => node.kind === "ws",
            (node) => ({ ...node, chars: "x", first: "x", last: "x" }),
          ),
        ),
      ),
    laws: [checkNamed("Node", "ws_arm")],
    name: "a whitespace node holding a letter (the ws arm, Q5.04)",
  },
  {
    apply: () =>
      Effect.flatMap(editedSimple("item-identifier-missing", []), (dir) =>
        applyEdited(dir, (inputs) => {
          const item = placeOf(inputs, (node) => node.kind === "qti-assessment-item");

          return {
            ...inputs,
            Attribute: new Map(
              [...inputs.Attribute].filter(
                ([, row]) => !(isAt(row, item) && row.name === "identifier"),
              ),
            ),
          };
        }),
      ),
    laws: [checkNamed("Node", "AL3_required")],
    name: "an item without its required identifier (AL3, Q5.05)",
  },
  {
    apply: () =>
      Effect.flatMap(editedSimple("schema-version", []), (dir) =>
        applyEdited(
          dir,
          editNode(
            (node) => node.kind === "cp:schemaversion",
            (node) => ({
              ...node,
              children: node.children.map((child) =>
                child.kind === "text" ? { ...child, chars: "3.0.x", first: "3", last: "x" } : child,
              ),
            }),
          ),
        ),
      ),
    laws: [checkNamed("Node", "TextDomain")],
    name: "a schema version outside its text domain (TextDomain, Q5.05)",
  },
  {
    apply: () =>
      Effect.flatMap(
        editedSimple("mapping-integer-word", [
          afterResponse(
            `<qti-response-declaration identifier="WORD" cardinality="single" base-type="integer"><qti-mapping default-value="0"><qti-map-entry map-key="abc" mapped-value="1"/></qti-mapping></qti-response-declaration>`,
          ),
        ]),
        (dir) => applyEdited(dir, asRead),
      ),
    laws: [checkNamed("MapKeyType", "Typed_attribute_value")],
    name: "an integer mapping keyed abc (Typed attribute value, Q5.11)",
  },
  {
    apply: () =>
      Effect.flatMap(
        editedSimple("match-table-target", [
          afterOutcome(
            `<qti-outcome-declaration identifier="LOOK" cardinality="single" base-type="integer"><qti-match-table default-value="0"><qti-match-table-entry source-value="1" target-value="x"/></qti-match-table></qti-outcome-declaration>`,
          ),
        ]),
        (dir) => applyEdited(dir, asRead),
      ),
    laws: [checkNamed("LookupValueType", "Typed_attribute_value")],
    name: "an integer outcome's match table entry targeting x (Typed attribute value, Q5.11)",
  },
  {
    apply: () =>
      Effect.flatMap(
        editedSimple("dangling-idref", [inBody(`<p aria-describedby="nowhere">See.</p>`)]),
        (dir) => applyEdited(dir, asRead),
      ),
    laws: [containedIn("IdrefTarget", "IdBinding")],
    name: "an IDREF token naming no id of its document (Idref target, Q5.07)",
  },
  {
    apply: () =>
      Effect.flatMap(
        editedSimple("data-name-upper", [inBody(`<p data-note="x">See.</p>`)]),
        (dir) =>
          applyEdited(dir, (inputs) =>
            editOpen(inputs, "data-*", (key, open) => ({
              ...inputs,
              OpenAttribute: new Map([
                ...inputs.OpenAttribute,
                [key, { ...open, local: "data-A" }],
              ]),
            })),
          ),
      ),
    laws: [checkNamed("OpenAttribute", "AL4_data_name")],
    name: "a data-* name with an upper-case local (AL4 data name)",
  },
  {
    apply: () =>
      Effect.flatMap(
        editedSimple("data-name-declared", [inBody(`<p data-note="x">See.</p>`)]),
        (dir) =>
          applyEdited(dir, (inputs) =>
            editOpen(inputs, "data-*", (key, open) => ({
              ...inputs,
              OpenAttribute: new Map([
                ...inputs.OpenAttribute,
                [key, { ...open, local: "data-catalog-idref" }],
              ]),
            })),
          ),
      ),
    laws: [checkNamed("OpenAttribute", "AL4_declared_data_name")],
    name: "a data-* name the p element's governor declares (AL4 declared data name)",
  },
  {
    apply: () =>
      Effect.flatMap(
        editedSimple("ssml-trim-mark-collapsed", [
          {
            _tag: "InsertAfterLine",
            file: "imsmanifest.xml",
            line: 66,
            text: "                        <imsmd:language>en</imsmd:language>",
          },
          inBody(
            `<p><ssml:speak xmlns:ssml="http://www.w3.org/2001/10/synthesis" version="1.1" xml:lang="en" startmark="a b"><ssml:mark name="a b"/><ssml:mark name="a  b"/>x</ssml:speak></p>`,
          ),
        ]),
        (dir) => applyEdited(dir, asRead),
      ),
    laws: [keyOn("TrimmedMark", "package", "path", "fragment", "valueDigest")],
    name: "a startmark naming two marks that collapse to one name (SSML trim mark, reading `ssml-document-is-fragment`)",
  },
  {
    apply: () =>
      Effect.flatMap(
        editedSimple("ssml-voice-und", [
          {
            _tag: "InsertAfterLine",
            file: "imsmanifest.xml",
            line: 66,
            text: "                        <imsmd:language>en</imsmd:language>",
          },
          inBody(
            `<p><ssml:speak xmlns:ssml="http://www.w3.org/2001/10/synthesis" version="1.1" xml:lang="en"><ssml:voice languages="und">hi</ssml:voice></ssml:speak></p>`,
          ),
        ]),
        (dir) => applyEdited(dir, asRead),
      ),
    laws: [checkNamed("Attribute", "value_domain")],
    name: "a voice whose languages is und (value domain, reading `ssml-voice-languages`)",
  },
  {
    apply: () =>
      Effect.flatMap(
        editedSimple("mathml-share-html-holder", [
          inBody(
            `<div id="holder"><p>x <m:math xmlns:m="http://www.w3.org/1998/Math/MathML"><m:mrow><m:share src="#holder"/></m:mrow></m:math></p></div>`,
          ),
        ]),
        (dir) => applyEdited(dir, asRead),
      ),
    laws: [checkNamed("ShareDominator", "MathML_share_cycle")],
    name: "a share naming the HTML element that holds its m:math, a cycle through foreign elements (MathML share cycle, MathML 3 §4.2.7: an element may not dominate itself)",
  },
  {
    apply: () =>
      Effect.flatMap(
        editedSimple("binding-past-key-bound", [
          afterResponse(
            `<qti-response-declaration identifier="${"R".repeat(identifierBytes + 1)}" cardinality="single" base-type="identifier"/>`,
          ),
          inBody(
            `<qti-choice-interaction response-identifier="${"R".repeat(identifierBytes + 1)}" max-choices="1"><qti-simple-choice identifier="Z">z</qti-simple-choice></qti-choice-interaction>`,
          ),
        ]),
        (dir) => applyEdited(dir, asRead),
      ),
    laws: [
      checkNamed("BoundVariable", "Key_text_bound"),
      (law: g.Law) => law.kind === "pattern" && law.relation === "BindingName",
    ],
    name: "a binding whose name is past identifierBytes (Key text bound: BindingName's identifier and BoundVariable's check over the text its byte-guarded cast keys)",
  },
  {
    apply: () =>
      Effect.flatMap(
        editedSimple("feedback-past-key-bound", [
          afterResponse(
            `<qti-outcome-declaration identifier="${"F".repeat(identifierBytes + 1)}" cardinality="single" base-type="identifier"/>`,
          ),
          inBody(
            `<p><qti-feedback-inline outcome-identifier="${"F".repeat(identifierBytes + 1)}" identifier="X" show-hide="show">x</qti-feedback-inline></p>`,
          ),
        ]),
        (dir) => applyEdited(dir, asRead),
      ),
    laws: [checkNamed("FeedbackRef", "Key_text_bound")],
    name: "a feedback element whose outcome's name is past identifierBytes (Key text bound over a derived own content reference)",
  },
  {
    apply: () =>
      Effect.flatMap(
        editedSimple("field-past-key-bound", [
          afterResponse(
            `<qti-outcome-declaration identifier="REC" cardinality="record"><qti-default-value><qti-value field-identifier="${"F".repeat(identifierBytes + 1)}" base-type="integer">1</qti-value></qti-default-value></qti-outcome-declaration>`,
          ),
        ]),
        (dir) => applyEdited(dir, asRead),
      ),
    laws: [checkNamed("FieldIdentifierBytes", "Key_text_bound")],
    name: "a record value whose field-identifier is past identifierBytes (Key text bound over the field names a record's set keys, never the empty name)",
  },
] as const;
