/**
 * `@qti-pie/plate/alpha/timeback-repairs`: the TimeBack fallbacks of the tree written into an
 * item's text, for a converter that writes TimeBack's read-time repairs into the content and
 * records each one per item (docs/spec-readings.md, reading `census-retired-timeback-fallbacks`).
 * The route is crust's reader, then the fallbacks a converter chose (`repairedTree`,
 * `@qti-pie/processing/alpha/timeback-repairs.ts`), then crust's writer. processing is effect-free
 * and reads no text, so the route that reads and writes it lives here, beside crust.
 *
 * The fallbacks read processing's view of a tree, which crust's tree already is but for each
 * element's place (`start`, numbered here as pantry numbers a document) and an unexpanded entity
 * reference, which processing reads as the character data `&name;`. The writer's adapter derives
 * every name from what the view states (namespace and local name), never from a field a fallback
 * may have carried over stale by spreading: each element and attribute takes a prefix bound to its
 * namespace in scope (the one read where it still is; QTI's default namespace's empty prefix for an
 * element a fallback made, as every TimeBack item writes it), declaring one where none is, and its
 * qname from that. What the view does not carry (an entity reference, a CDATA section, a comment's
 * text, an attribute value's references) is written as read only where the fallbacks kept the very
 * node, or the attribute's value as read; anything made or rewritten is plain text. So the text
 * written, read again by crust and processing, is the tree the fallbacks gave, but for places.
 *
 * Apply it to the text after STORE-DECLARE's content rules and shims (`codemodTimeBack`, the same
 * export): the tree's fallbacks were written against their output.
 *
 * @module
 */
import { Data, Effect, Result } from "effect";
import type { ReaderRefusal, WellFormednessError, WriteRefusal } from "@qti-pie/crust/errors.ts";
import { readXml } from "@qti-pie/crust/read.ts";
import { XMLNS_NAMESPACE, XML_NAMESPACE } from "@qti-pie/crust/tree.ts";
import type { Attribute, Child, Element, Text } from "@qti-pie/crust/tree.ts";
import { writeXmlText } from "@qti-pie/crust/write.ts";
import { repairedTree } from "@qti-pie/processing/alpha/timeback-repairs.ts";
import type {
  TreeFallbackId,
  XmlAttribute,
  XmlElement,
  XmlNode,
} from "@qti-pie/processing/alpha/timeback-repairs.ts";

/**
 * An item's text after the fallbacks, and the ones that changed it.
 */
export interface RepairedText {
  /**
   * The ids of the fallbacks that changed the item, in the order applied: the item's record of
   * the repairs written.
   */
  readonly fired: readonly TreeFallbackId[];
  /**
   * The item's text: the text given, unchanged, where no fallback changed it; else the repaired
   * tree as crust writes it.
   */
  readonly text: string;
}

/**
 * A comment or processing instruction a fallback made, which the view cannot state (it carries no
 * text). No fallback makes one; it names the fallbacks applied so the one at fault is found.
 */
export class UnwritableRepair extends Data.TaggedError("UnwritableRepair")<{
  readonly detail: string;
  readonly fired: readonly TreeFallbackId[];
}> {
  /**
   * What cannot be written, after which fallbacks, and what to do.
   */
  override get message(): string {
    return `The TimeBack fallbacks ${this.fired.join(", ")} gave a tree crust cannot write: ${this.detail}. This is a defect in the fallback that made it; report it with the item.`;
  }
}

/**
 * The labels of UTF-8 (WHATWG Encoding Standard), lower-cased: a text is a string, so the only
 * encoding its declaration may name is the one its bytes are read in here.
 */
const utf8Labels: ReadonlySet<string> = new Set([
  "unicode-1-1-utf-8",
  "unicode11utf8",
  "unicode20utf8",
  "utf-8",
  "utf8",
  "x-unicode20utf8",
]);

/**
 * A text whose XML declaration names an encoding other than UTF-8. The route has the text as a
 * string and reads it as UTF-8 bytes, so a single-byte label would read every character past ASCII
 * as other characters; the declaration no longer describes any bytes the text is stored in.
 */
export class DeclaredEncoding extends Data.TaggedError("DeclaredEncoding")<{
  readonly label: string;
}> {
  /**
   * The label, and the repair.
   */
  override get message(): string {
    return `The item's XML declaration names the encoding ${JSON.stringify(this.label)}, but the item is a string, read and written here as UTF-8. Change the declaration's encoding to UTF-8, or drop it, before repairing the item.`;
  }
}

/**
 * The prefixes in scope, each to the namespace it is bound to (`""` for the default namespace;
 * bound to `""`, it is undeclared).
 */
type Bindings = ReadonlyMap<string, string>;

/**
 * The bindings in scope above a document's root: no default namespace, and `xml` bound by
 * definition.
 */
const documentBindings: Bindings = new Map([
  ["", ""],
  ["xml", XML_NAMESPACE],
]);

/**
 * What crust read that processing's view does not carry, each by the identity of the node or
 * attribute the view holds, so a fallback that kept it writes it as read and one that made or
 * rewrote it writes plain text: an unexpanded entity reference in content (which the view reads as
 * the character data `&name;`), a CDATA section, a comment or processing instruction, and an
 * attribute value's entity references.
 */
interface Kept {
  /**
   * The references of each attribute crust read that holds one, by the identity of crust's array
   * of them (which a fallback's copy of the attribute carries, spread), to the attribute's value
   * and references as read: kept where the value is still the one read.
   */
  readonly attributes: ReadonlyMap<unknown, Pick<Attribute, "references" | "value">>;
  /**
   * Each node of the view that crust read as other than plain text, to crust's node.
   */
  readonly nodes: ReadonlyMap<object, Child>;
}

/**
 * A crust tree as the fallbacks read it, and what it kept aside.
 */
interface Viewed {
  readonly kept: Kept;
  /**
   * The tree the fallbacks read.
   */
  readonly root: XmlElement;
}

/**
 * A crust tree as processing reads it: each element numbered in pre-order among every node of its
 * document, the document at 0 and its root at 1, as pantry numbers a document's nodes, and each
 * unexpanded entity reference the character data `&name;`, as pantry's rows give it.
 *
 * @param root - The crust root.
 * @returns The tree, and what crust read that the tree does not carry.
 */
const viewed = (root: Element): Viewed => {
  const nodes = new Map<object, Child>();
  const attributes = new Map<unknown, Pick<Attribute, "references" | "value">>();
  let next = 1;
  const view = (element: Element): XmlElement => {
    const start = next;
    next += 1;
    for (const attribute of element.attributes) {
      if (attribute.references.length > 0) {
        attributes.set(attribute.references, attribute);
      }
    }

    const children = element.children.map((child): XmlNode => {
      if (child.kind === "element") {
        return view(child);
      }

      next += 1;
      switch (child.kind) {
        case "entityRef": {
          const run: XmlNode = { kind: "text", value: `&${child.name};` };
          nodes.set(run, child);

          return run;
        }
        case "text": {
          if (child.cdata) {
            nodes.set(child, child);
          }

          return child;
        }
        case "comment":
        case "pi": {
          nodes.set(child, child);

          return child;
        }
      }
    });

    return { ...element, children, start };
  };

  return { kept: { attributes, nodes }, root: view(root) };
};

/**
 * A qualified name.
 *
 * @param prefix - Its prefix, `""` for none.
 * @param local - Its local part.
 * @returns The name.
 */
const qnameOf = (prefix: string, local: string): string =>
  prefix === "" ? local : `${prefix}:${local}`;

/**
 * A namespace declaration, its name parts determined by the prefix it declares (Namespaces in XML
 * 1.0 section 3): `xmlns` for the default namespace, `xmlns:p` for `p`.
 *
 * @param declared - The prefix declared, `""` for the default namespace.
 * @param namespace - The namespace it is bound to.
 * @returns The declaration.
 */
const declaration = (declared: string, namespace: string): Attribute =>
  declared === ""
    ? {
        local: "xmlns",
        namespace: XMLNS_NAMESPACE,
        prefix: "",
        qname: "xmlns",
        references: [],
        value: namespace,
      }
    : {
        local: declared,
        namespace: XMLNS_NAMESPACE,
        prefix: "xmlns",
        qname: `xmlns:${declared}`,
        references: [],
        value: namespace,
      };

/**
 * The prefix a namespace declaration in processing's view declares: `""` for `xmlns`, its local
 * name for `xmlns:p` (whose local name is `p`).
 *
 * @param attribute - A namespace declaration.
 * @returns The prefix.
 */
const declaredBy = (attribute: XmlAttribute): string =>
  attribute.local === "xmlns" ? "" : attribute.local;

/**
 * A prefix bound to a namespace in scope: the one crust read, where it still is; else the empty
 * prefix, where the default namespace is it; else any other.
 *
 * @param bindings - The bindings in scope.
 * @param namespace - The namespace.
 * @param read - The prefix crust read, where it read one.
 * @param empty - Whether the empty prefix may serve: an element's may, an attribute's never.
 * @returns The prefix, or `undefined` where none is bound to it.
 */
const prefixOf = (
  bindings: Bindings,
  namespace: string,
  read: unknown,
  empty: boolean,
): string | undefined => {
  if (typeof read === "string" && (empty || read !== "") && bindings.get(read) === namespace) {
    return read;
  }

  if (empty && (bindings.get("") ?? "") === namespace) {
    return "";
  }

  return [...bindings].find(([prefix, bound]) => prefix !== "" && bound === namespace)?.[0];
};

/**
 * A prefix bound to nothing in scope, for a namespace no prefix in scope is bound to: `ns0`,
 * `ns1`, and on.
 *
 * @param bindings - The bindings in scope.
 * @returns The prefix.
 */
const freshPrefix = (bindings: Bindings): string => {
  let index = 0;
  while (bindings.has(`ns${index}`)) {
    index += 1;
  }

  return `ns${index}`;
};

/**
 * Turn the fallbacks' tree back into crust's, or name what cannot be written.
 *
 * @param kept - What crust read that the view does not carry.
 * @returns The conversion of the root.
 */
const crustOf = (kept: Kept) => {
  const nodeOf = (node: XmlNode, bindings: Bindings): Result.Result<Child, string> => {
    if (node.kind === "element") {
      return elementOf(node, bindings);
    }

    const read = kept.nodes.get(node);
    if (read !== undefined) {
      return Result.succeed(read);
    }

    if (node.kind === "text") {
      const text: Text = { cdata: false, kind: "text", value: node.value };

      return Result.succeed(text);
    }

    return Result.fail(
      `a ${node.kind === "pi" ? "processing instruction" : "comment"} crust did not read`,
    );
  };

  const elementOf = (element: XmlElement, above: Bindings): Result.Result<Element, string> => {
    const declarations = new Map(
      element.attributes
        .filter((attribute) => attribute.namespace === XMLNS_NAMESPACE)
        .map((attribute) => [declaredBy(attribute), attribute.value]),
    );
    const scope = new Map([...above, ...declarations]);
    const prefix = prefixOf(scope, element.namespace, Reflect.get(element, "prefix"), true) ?? "";
    if ((scope.get(prefix) ?? "") !== element.namespace) {
      declarations.set(prefix, element.namespace);
      scope.set(prefix, element.namespace);
    }

    const attributes: Attribute[] = [];
    const written = new Set<string>();
    for (const attribute of element.attributes) {
      if (attribute.namespace === XMLNS_NAMESPACE) {
        const declared = declaredBy(attribute);
        if (!written.has(declared)) {
          written.add(declared);
          attributes.push(declaration(declared, declarations.get(declared) ?? attribute.value));
        }

        continue;
      }

      let named = "";
      if (attribute.namespace !== "") {
        named =
          prefixOf(scope, attribute.namespace, Reflect.get(attribute, "prefix"), false) ??
          freshPrefix(scope);
        if (scope.get(named) !== attribute.namespace) {
          declarations.set(named, attribute.namespace);
          scope.set(named, attribute.namespace);
        }
      }

      const read = kept.attributes.get(Reflect.get(attribute, "references"));
      attributes.push({
        local: attribute.local,
        namespace: attribute.namespace,
        prefix: named,
        qname: qnameOf(named, attribute.local),
        references: read !== undefined && read.value === attribute.value ? read.references : [],
        value: attribute.value,
      });
    }

    const children: Child[] = [];
    for (const child of element.children) {
      const converted = nodeOf(child, scope);
      if (Result.isFailure(converted)) {
        return Result.fail(converted.failure);
      }

      children.push(converted.success);
    }

    return Result.succeed({
      attributes: [
        ...attributes,
        ...[...declarations]
          .filter(([declared]) => !written.has(declared))
          .map(([declared, namespace]) => declaration(declared, namespace)),
      ],
      children,
      kind: "element",
      local: element.local,
      namespace: element.namespace,
      prefix,
      qname: qnameOf(prefix, element.local),
    });
  };

  return (root: XmlElement): Result.Result<Element, string> => elementOf(root, documentBindings);
};

/**
 * An item's text after the TimeBack fallbacks of the tree a converter chose, and the ones that
 * changed it: read by crust, repaired in {@link repairedTree}'s order, written by crust. The text
 * comes back as given where no fallback changes the item, so a converter writes, and records,
 * exactly the repairs made. The document's prolog, comments, processing instructions, CDATA
 * sections, prefixes and entity references stand as read where the fallbacks kept them; in an
 * attribute value a fallback rewrote, a reference is written as its text, `&amp;name;`, which
 * processing reads alike.
 *
 * @param text - The item's text, after STORE-DECLARE's content rules.
 * @param chosen - The ids of the fallbacks to apply.
 * @returns The repaired text and the fallbacks that changed it; {@link DeclaredEncoding} for a
 *   declaration naming an encoding other than UTF-8; crust's refusal of a text it cannot read, or
 *   of a tree it cannot write; or {@link UnwritableRepair}, a fallback's defect.
 */
export const repairTimeBackText = Effect.fn("timeback.repairText")(function* repairTimeBackText(
  text: string,
  chosen: ReadonlySet<TreeFallbackId>,
): Effect.fn.Return<
  RepairedText,
  DeclaredEncoding | ReaderRefusal | UnwritableRepair | WellFormednessError | WriteRefusal
> {
  const document = yield* readXml(new TextEncoder().encode(text));
  if (!utf8Labels.has(document.charset.toLowerCase())) {
    return yield* new DeclaredEncoding({ label: document.charset });
  }

  const { kept, root } = viewed(document.root);
  const { fired, root: repaired } = repairedTree(root, chosen);
  if (fired.length === 0) {
    return { fired, text };
  }

  const written = crustOf(kept)(repaired);
  if (Result.isFailure(written)) {
    return yield* new UnwritableRepair({ detail: written.failure, fired });
  }

  return {
    fired,
    text: yield* Effect.fromResult(writeXmlText({ ...document, root: written.success })),
  };
});
