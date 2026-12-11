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
 * reference, which processing reads as the character data `&name;`. A fallback spreads what it
 * rewrites, so every element, attribute and node it keeps carries crust's own fields; what a
 * fallback makes new carries processing's alone, and the writer's adapter gives it crust's: an
 * element its namespace's prefix in scope (QTI's default namespace's empty prefix, as every
 * TimeBack item writes it), a rewritten name its qname again, a text run no CDATA. So the text
 * written, read again by crust and processing, is the tree the fallbacks gave, but for places.
 *
 * Apply it to the text after STORE-DECLARE's content rules (`codemodContent`, the same export), as
 * TimeBack's entry applies the tree's fallbacks after the text's rules.
 *
 * @module
 */
import { Data, Effect, Result } from "effect";
import type { ReaderRefusal, WellFormednessError, WriteRefusal } from "@qti-pie/crust/errors.ts";
import { readXml } from "@qti-pie/crust/read.ts";
import { XMLNS_NAMESPACE, XML_NAMESPACE } from "@qti-pie/crust/tree.ts";
import type {
  Attribute,
  AttributeReference,
  Child,
  Element,
  EntityRef,
  Text,
} from "@qti-pie/crust/tree.ts";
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
 * A node a fallback made that crust cannot write: a comment or processing instruction without its
 * text, or an attribute in a namespace no prefix in scope is bound to. No fallback makes one; it
 * names the fallbacks applied so the one at fault is found.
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
 * The prefixes in scope, each to the namespace it is bound to (`""` for the default namespace;
 * bound to `""`, it is undeclared).
 */
type Bindings = ReadonlyMap<string, string>;

/**
 * The bindings in scope above a document's root: no default namespace, and `xml` and `xmlns`
 * bound by definition.
 */
const documentBindings: Bindings = new Map([
  ["", ""],
  ["xml", XML_NAMESPACE],
  ["xmlns", XMLNS_NAMESPACE],
]);

/**
 * The prefix a namespace declaration declares: `""` for `xmlns`, `p` for `xmlns:p`.
 *
 * @param attribute - A namespace declaration.
 * @returns The prefix.
 */
const declaredPrefix = (attribute: Attribute): string =>
  attribute.prefix === "xmlns" ? attribute.local : "";

/**
 * The bindings in scope inside an element: those above it, and its own declarations.
 *
 * @param above - The bindings above it.
 * @param attributes - Its attributes, its declarations among them.
 * @returns The bindings.
 */
const bindingsIn = (above: Bindings, attributes: readonly Attribute[]): Bindings => {
  const declarations = attributes.filter((attribute) => attribute.namespace === XMLNS_NAMESPACE);
  if (declarations.length === 0) {
    return above;
  }

  const inner = new Map(above);
  for (const declaration of declarations) {
    inner.set(declaredPrefix(declaration), declaration.value);
  }

  return inner;
};

/**
 * A crust tree as the fallbacks read it, and what turns their tree back into crust's.
 */
interface Viewed {
  /**
   * The character data standing for each unexpanded entity reference, by identity, to the
   * reference: a run a fallback kept is the reference again, a run it made or rewrote is text.
   */
  readonly references: ReadonlyMap<object, EntityRef>;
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
 * @returns The tree, and the runs that stand for references.
 */
const viewed = (root: Element): Viewed => {
  const references = new Map<object, EntityRef>();
  let next = 1;
  const view = (element: Element): XmlElement => {
    const start = next;
    next += 1;
    const children = element.children.map((child): XmlNode => {
      if (child.kind === "element") {
        return view(child);
      }

      next += 1;
      if (child.kind !== "entityRef") {
        return child;
      }

      const run: XmlNode = { kind: "text", value: `&${child.name};` };
      references.set(run, child);

      return run;
    });

    return { ...element, children, start };
  };

  return { references, root: view(root) };
};

/**
 * Whether a processing node is crust's, kept by the fallbacks with the fields crust gave it.
 *
 * @param node - The node.
 * @param field - A field crust gives that kind and processing does not.
 * @returns Whether it carries the field as a string.
 */
const carries = <Field extends string>(
  node: object,
  field: Field,
): node is Readonly<Record<Field, string>> => typeof Reflect.get(node, field) === "string";

/**
 * A prefix bound to a namespace in scope: the one written, where it still is; else the empty
 * prefix, where the default namespace is it; else any other.
 *
 * @param bindings - The bindings in scope.
 * @param namespace - The namespace.
 * @param written - The prefix written, where crust read one.
 * @returns The prefix, or `undefined` where none is bound to it.
 */
const prefixOf = (
  bindings: Bindings,
  namespace: string,
  written: string | undefined,
): string | undefined => {
  if (written !== undefined && bindings.get(written) === namespace) {
    return written;
  }

  if ((bindings.get("") ?? "") === namespace) {
    return "";
  }

  return [...bindings].find(([prefix, bound]) => prefix !== "" && bound === namespace)?.[0];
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
 * The unexpanded entity references of an attribute value: those crust read, each where the value
 * still spells it. A fallback that rewrote a value keeps crust's offsets by spreading; where the
 * value no longer spells a reference at its offset it is gone, and where a value spells `&name;`
 * elsewhere it is written as text, `&amp;name;`, which processing reads alike.
 *
 * @param attribute - The attribute.
 * @returns The references.
 */
const referencesOf = (attribute: XmlAttribute): readonly AttributeReference[] => {
  const read: unknown = Reflect.get(attribute, "references");
  if (!Array.isArray(read)) {
    return [];
  }

  return read.flatMap((reference: unknown): AttributeReference[] => {
    if (typeof reference !== "object" || reference === null) {
      return [];
    }

    const name: unknown = Reflect.get(reference, "name");
    const offset: unknown = Reflect.get(reference, "offset");

    return typeof name === "string" &&
      typeof offset === "number" &&
      attribute.value.startsWith(`&${name};`, offset)
      ? [{ name, offset }]
      : [];
  });
};

/**
 * Turn the fallbacks' tree back into crust's, or name what cannot be written.
 *
 * @param references - The runs that stand for entity references.
 * @returns The conversion of an element, under the bindings above it.
 */
const crustOf = (references: ReadonlyMap<object, EntityRef>) => {
  const attributeOf = (
    attribute: XmlAttribute,
    bindings: Bindings,
  ): Result.Result<Attribute, string> => {
    const written = carries(attribute, "prefix") ? attribute.prefix : undefined;
    if (attribute.namespace === "") {
      return Result.succeed({
        local: attribute.local,
        namespace: "",
        prefix: "",
        qname: attribute.local,
        references: referencesOf(attribute),
        value: attribute.value,
      });
    }

    const prefix =
      written !== undefined && written !== "" && bindings.get(written) === attribute.namespace
        ? written
        : [...bindings].find(([each, bound]) => each !== "" && bound === attribute.namespace)?.[0];

    return prefix === undefined
      ? Result.fail(
          `the attribute ${attribute.local} is in ${attribute.namespace}, which no prefix in scope is bound to`,
        )
      : Result.succeed({
          local: attribute.local,
          namespace: attribute.namespace,
          prefix,
          qname: qnameOf(prefix, attribute.local),
          references: referencesOf(attribute),
          value: attribute.value,
        });
  };

  const nodeOf = (node: XmlNode, bindings: Bindings): Result.Result<Child, string> => {
    if (node.kind === "element") {
      return elementOf(node, bindings);
    }

    if (node.kind === "text") {
      const reference = references.get(node);
      if (reference !== undefined) {
        return Result.succeed(reference);
      }

      const text: Text = {
        cdata: "cdata" in node && node.cdata === true,
        kind: "text",
        value: node.value,
      };

      return Result.succeed(text);
    }

    if (node.kind === "comment") {
      return carries(node, "text")
        ? Result.succeed({ kind: "comment", text: node.text })
        : Result.fail("a comment without its text");
    }

    return carries(node, "target") && carries(node, "data")
      ? Result.succeed({ data: node.data, kind: "pi", target: node.target })
      : Result.fail("a processing instruction without its target and data");
  };

  const elementOf = (element: XmlElement, above: Bindings): Result.Result<Element, string> => {
    const declarations = element.attributes.flatMap((attribute): Attribute[] =>
      attribute.namespace === XMLNS_NAMESPACE && carries(attribute, "prefix")
        ? [
            {
              local: attribute.local,
              namespace: XMLNS_NAMESPACE,
              prefix: attribute.prefix,
              qname: carries(attribute, "qname") ? attribute.qname : attribute.local,
              references: [],
              value: attribute.value,
            },
          ]
        : [],
    );
    const declared = bindingsIn(above, declarations);
    const written = carries(element, "prefix") ? element.prefix : undefined;
    const bound = prefixOf(declared, element.namespace, written);
    const declaration: Attribute[] =
      bound === undefined
        ? [
            {
              local: "xmlns",
              namespace: XMLNS_NAMESPACE,
              prefix: "",
              qname: "xmlns",
              references: [],
              value: element.namespace,
            },
          ]
        : [];
    const bindings = bindingsIn(declared, declaration);
    const prefix = bound ?? "";

    const attributes: Attribute[] = [...declarations, ...declaration];
    for (const attribute of element.attributes) {
      if (attribute.namespace === XMLNS_NAMESPACE) {
        continue;
      }

      const converted = attributeOf(attribute, bindings);
      if (Result.isFailure(converted)) {
        return Result.fail(`${converted.failure}, on the element ${element.local}`);
      }

      attributes.push(converted.success);
    }

    const children: Child[] = [];
    for (const child of element.children) {
      const converted = nodeOf(child, bindings);
      if (Result.isFailure(converted)) {
        return Result.fail(converted.failure);
      }

      children.push(converted.success);
    }

    return Result.succeed({
      attributes,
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
 * exactly the repairs made. The document's prolog, comments, processing instructions, prefixes and
 * entity references stand as read, but in an attribute value a fallback rewrote, where a reference
 * is written as its text.
 *
 * @param text - The item's text, after STORE-DECLARE's content rules.
 * @param chosen - The ids of the fallbacks to apply.
 * @returns The repaired text and the fallbacks that changed it; crust's refusal of a text it
 *   cannot read, or of a tree it cannot write; or {@link UnwritableRepair}, a fallback's defect.
 */
export const repairTimeBackText = Effect.fn("timeback.repairText")(function* repairTimeBackText(
  text: string,
  chosen: ReadonlySet<TreeFallbackId>,
): Effect.fn.Return<
  RepairedText,
  ReaderRefusal | UnwritableRepair | WellFormednessError | WriteRefusal
> {
  const document = yield* readXml(new TextEncoder().encode(text));
  const { references, root } = viewed(document.root);
  const { fired, root: repaired } = repairedTree(root, chosen);
  if (fired.length === 0) {
    return { fired, text };
  }

  const written = crustOf(references)(repaired);
  if (Result.isFailure(written)) {
    return yield* new UnwritableRepair({ detail: written.failure, fired });
  }

  return {
    fired,
    text: yield* Effect.fromResult(writeXmlText({ ...document, root: written.success })),
  };
});
