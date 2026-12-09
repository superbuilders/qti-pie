/**
 * The oracle: the recursive canonicalizer, `canonical.ts` as it was at 56330e2c, the last commit
 * before the walks became iterative, kept but for names and comments, and for dropping the doctype
 * from the prolog, which holds it among the comments and processing instructions. It overflows the
 * stack within a few thousand levels, so the trees below stay far shallower. What the differential
 * proves is the walk, the order the iterative canonicalizer visits a tree in and the scope it hands
 * each element, and with it the escapes and the code point order, which the code under test now
 * writes another way (`markup.ts`'s escapes, a comparison of code units). Its outermost scope is
 * empty where the code under test's binds `xml`, which no generated tree declares.
 *
 * @module
 */
import { availableParallelism } from "node:os";
import { assert, describe, it } from "@effect/vitest";
import { drawn, exhaust, explore } from "@bjornpagen/testing/explore";
import { required, requiredInSpace } from "@bjornpagen/testing/features";
import { boolean, element as oneOfThe } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { word, dictionary } from "@bjornpagen/testing/dictionary";
import { notesOnly } from "@bjornpagen/testing/sense";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { Effect, Formatter, Option, Result } from "effect";
import { canonicalize } from "#crust/canonical.ts";
import { boxHolds } from "#crust/test/box.ts";
import {
  caseHang,
  documentSituations,
  documentSituationsOf,
  generatedDocument,
} from "#crust/test/trees.ts";
import type { Bounds } from "#crust/test/trees.ts";
import type { Attribute, Child, Element, Misc, XmlDocument } from "#crust/tree.ts";

/**
 * The namespace name every namespace declaration's attribute is in.
 */
const xmlnsNamespace = "http://www.w3.org/2000/xmlns/";

/**
 * The namespace declarations in scope, each prefix's value written as Canonical XML 1.0 section 2.3
 * writes a namespace node's, escaped as an attribute's value is.
 */
type Scope = ReadonlyMap<string, string>;

/**
 * Compare two strings by code point.
 */
const compareCodePoints = (left: string, right: string): number => {
  const a = Array.from(left, (character) => character.codePointAt(0) ?? 0);
  const b = Array.from(right, (character) => character.codePointAt(0) ?? 0);
  const shared = Math.min(a.length, b.length);

  for (let index = 0; index < shared; index += 1) {
    const difference = (a[index] ?? 0) - (b[index] ?? 0);

    if (difference !== 0) {
      return difference;
    }
  }

  return a.length - b.length;
};

/**
 * Escape a text run.
 */
const escapeText = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\r", "&#xD;");

/**
 * Escape an attribute value.
 */
const escapeAttribute = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;")
    .replaceAll("\t", "&#x9;")
    .replaceAll("\n", "&#xA;")
    .replaceAll("\r", "&#xD;");

/**
 * Render an attribute value with each recorded reference as `&name;`.
 */
const renderValue = (attribute: Attribute): string => {
  let rendered = "";
  let position = 0;

  for (const reference of attribute.references) {
    rendered += escapeAttribute(attribute.value.slice(position, reference.offset));
    rendered += `&${reference.name};`;
    position = reference.offset + reference.name.length + 2;
  }

  return rendered + escapeAttribute(attribute.value.slice(position));
};

/**
 * The scope an element's own declarations make on top of its parent's.
 */
const scopeOf = (element: Element, parent: Scope): Scope => {
  const declared = new Map(parent);

  for (const attribute of element.attributes) {
    if (attribute.namespace === xmlnsNamespace) {
      declared.set(attribute.prefix === "xmlns" ? attribute.local : "", renderValue(attribute));
    }
  }

  return declared;
};

/**
 * The declarations an element renders.
 */
const renderNamespaces = (scope: Scope, parent: Scope): string =>
  [...scope]
    .filter(([prefix, name]) => (parent.get(prefix) ?? "") !== name)
    .toSorted(([left], [right]) => compareCodePoints(left, right))
    .map(([prefix, name]) => (prefix === "" ? ` xmlns="${name}"` : ` xmlns:${prefix}="${name}"`))
    .join("");

/**
 * Render the attribute axis.
 */
const renderAttributes = (element: Element): string =>
  element.attributes
    .filter((attribute) => attribute.namespace !== xmlnsNamespace)
    .toSorted(
      (left, right) =>
        compareCodePoints(left.namespace, right.namespace) ||
        compareCodePoints(left.local, right.local),
    )
    .map((attribute) => ` ${attribute.qname}="${renderValue(attribute)}"`)
    .join("");

/**
 * Render a comment or a processing instruction.
 */
const renderMisc = (item: Misc): string =>
  item.kind === "comment"
    ? `<!--${item.text}-->`
    : `<?${item.target}${item.data === "" ? "" : ` ${item.data}`}?>`;

/**
 * Render an element and its children, by recursion.
 */
const renderElement = (element: Element, parent: Scope): string => {
  const scope = scopeOf(element, parent);
  const children = element.children
    .map((child: Child): string => {
      if (child.kind === "element") {
        return renderElement(child, scope);
      }

      if (child.kind === "text") {
        return escapeText(child.value);
      }

      if (child.kind === "entityRef") {
        return `&${child.name};`;
      }

      return renderMisc(child);
    })
    .join("");

  return `<${element.qname}${renderNamespaces(scope, parent)}${renderAttributes(element)}>${children}</${element.qname}>`;
};

/**
 * The recursive `canonicalize`.
 */
const recursiveCanonicalize = (doc: XmlDocument): Uint8Array => {
  const prolog = doc.prolog
    .map((item) => (item.kind === "doctype" ? "" : `${renderMisc(item)}\n`))
    .join("");
  const epilog = doc.epilog.map((item) => `\n${renderMisc(item)}`).join("");

  return new TextEncoder().encode(`${prolog}${renderElement(doc.root, new Map())}${epilog}`);
};

/**
 * The text of canonical bytes, which are UTF-8, so two forms compare as strings.
 *
 * @param bytes - The canonical form.
 * @returns Its text.
 */
const text = (bytes: Uint8Array): string => new TextDecoder("utf-8", { fatal: true }).decode(bytes);

/**
 * The floor stream's cases each run's search compares beside its steered witnesses and its rotating
 * stream, a quarter of the 400 rotating cases it stated before its rotating stream ran to its
 * bound, and the bounds each case draws its own within: depth and width small enough for the
 * recursive oracle, nodes enough for every kind and declaration to meet.
 */
const FLOOR = 100;

const CASE_BOUNDS: Bounds = { depth: 12, nodes: 64, width: 6 };

describe("canonicalize gives the recursive canonicalizer's bytes", () => {
  it.effect(
    `for swarmed documents, each within ${CASE_BOUNDS.nodes} nodes, depth ${CASE_BOUNDS.depth} and width ${CASE_BOUNDS.width}: a rotating stream to its bound beside the witnesses`,
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            caseHang,
            concurrency: availableParallelism(),
            coverage: required(documentSituations, { cases: 200, sense: notesOnly }),
            draw: drawn(generatedDocument(CASE_BOUNDS)),
            floor: FLOOR,
            kept: [],
            literal: Formatter.format,
            oracle: {
              kind: "second-implementation",
              name: "the recursive canonicalizer of 56330e2c",
            },
            shrink: completeShrink,
            steerEvery: 16,
            suite: "crust/canonical/documents",
          },
          ({ document }, c) =>
            Effect.sync(() => {
              c.noteAll(documentSituationsOf(document));

              assert.strictEqual(
                text(Result.getOrThrow(canonicalize(document))),
                text(recursiveCanonicalize(document)),
              );
            }),
        ),
      ),
  );
});

/**
 * A namespace declaration's value and how the specifications class it: an `absolute-URI` (RFC 3986
 * section 4.3) begins with a `scheme` and a colon, every other reference is a `relative-ref`
 * (section 4.2), and the empty value undeclares a namespace (Namespaces in XML 1.0 section 6.2, and
 * 1.1 section 6.1 for a prefix), so it names no URI.
 */
interface NamespaceValue {
  readonly kind: "absolute" | "relative" | "undeclared";
  readonly value: string;
}

/**
 * The references RFC 3986 section 5.4 resolves in its examples, its `g:h` and two names of a
 * registered scheme among them, and the empty value.
 */
const namespaceValues = dictionary<NamespaceValue>([
  { kind: "undeclared", value: "" },
  { kind: "absolute", value: "g:h" },
  { kind: "absolute", value: "urn:a" },
  { kind: "absolute", value: "http://a/b/c/d;p?q" },
  { kind: "relative", value: "g" },
  { kind: "relative", value: "./g" },
  { kind: "relative", value: "g/" },
  { kind: "relative", value: "/g" },
  { kind: "relative", value: "//g" },
  { kind: "relative", value: "?y" },
  { kind: "relative", value: "g?y" },
  { kind: "relative", value: "#s" },
  { kind: "relative", value: "g#s" },
  { kind: "relative", value: ";x" },
  { kind: "relative", value: "." },
  { kind: "relative", value: ".." },
  { kind: "relative", value: "../g" },
]);

/**
 * A case of the relative-namespace box: a value, the prefix it declares (the empty prefix being
 * the default namespace) and whether the root or its child declares it.
 */
interface DeclaredValue extends NamespaceValue {
  readonly child: boolean;
  readonly prefix: "" | "p";
}

const declaredValue: Gen<DeclaredValue> = (source) => ({
  ...source.draw(word(namespaceValues)),
  child: source.draw(boolean),
  prefix: source.draw(oneOfThe(["", "p"] as const)),
});

const DECLARED_VALUES = 17 * 2 * 2;

/**
 * The document of a case: `<r><c/></r>`, the declaration on the root or on `c`.
 *
 * @param declared - The case.
 * @returns The document.
 */
const declaringDocument = ({ child, prefix, value }: DeclaredValue): XmlDocument => {
  const declaration: Attribute =
    prefix === ""
      ? {
          local: "xmlns",
          namespace: xmlnsNamespace,
          prefix: "",
          qname: "xmlns",
          references: [],
          value,
        }
      : {
          local: prefix,
          namespace: xmlnsNamespace,
          prefix: "xmlns",
          qname: `xmlns:${prefix}`,
          references: [],
          value,
        };
  const namespace = prefix === "" ? value : "";
  const element = (
    qname: string,
    attributes: readonly Attribute[],
    children: readonly Child[],
  ): Element => ({
    attributes,
    children,
    kind: "element",
    local: qname,
    namespace,
    prefix: "",
    qname,
  });
  const inner = element("c", child ? [declaration] : [], []);

  return {
    charset: "UTF-8",
    declaration: Option.none(),
    epilog: [],
    prolog: [],
    root: {
      ...element("r", child ? [] : [declaration], [inner]),
      namespace: child ? "" : namespace,
    },
  };
};

describe("canonicalize refuses a relative namespace URI", () => {
  it.effect(
    `refuses a document exactly when it declares a relative-ref as a namespace URI, on the root or below it: ${String(DECLARED_VALUES)} documents`,
    (ctx) =>
      Effect.andThen(
        boxHolds(declaredValue, DECLARED_VALUES),
        searched(
          ctx,
          exhaust(
            {
              box: "RFC 3986 section 5.4's example references, g:h, urn:a, an http URI and the empty value, each declared as the default namespace and as p, on the root and on its child",
              caseHang,
              coverage: requiredInSpace<DeclaredValue["kind"]>([
                "absolute",
                "relative",
                "undeclared",
              ]),
              generator: declaredValue,
              literal: (declared) => JSON.stringify(declared),
              oracle: {
                kind: "specification",
                name: 'Canonical XML 1.0 section 2.1: "implementations of XML canonicalization MUST report an operation failure on documents containing relative namespace URIs"; RFC 3986 sections 4.2 and 4.3 class each example as a relative-ref or an absolute-URI, and Namespaces in XML (1.0 section 6.2, 1.1 section 6.1) makes an empty value an undeclaration, no namespace URI',
              },
              suite: "crust/canonical/relative-namespaces",
            },
            (declared, c) =>
              Effect.sync(() => {
                c.note(declared.kind);
                const name = JSON.stringify(declared);
                const result = canonicalize(declaringDocument(declared));

                if (declared.kind === "relative") {
                  assert.deepStrictEqual(
                    Result.match(result, {
                      onFailure: (failure) => Option.some(failure._tag),
                      onSuccess: () => Option.none(),
                    }),
                    Option.some("RelativeNamespace"),
                    name,
                  );
                } else {
                  assert.strictEqual(
                    Result.isSuccess(result) ? "written" : "refused",
                    "written",
                    name,
                  );
                }
              }),
          ),
        ),
      ),
  );
});
