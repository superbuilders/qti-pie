/**
 * `@qti-pie/plate/alpha/timeback-repairs`: an item of TimeBack's store converted with every
 * TimeBack repair, written as text, with its record, for the converter that writes TimeBack's
 * read-time repairs into the content (Bjorn, 2026-12-11: hard-converted, every change recorded;
 * docs/spec-readings.md, reading `census-retired-timeback-fallbacks`). The order is fixed here, so
 * a converter cannot apply the repairs in another: STORE-DECLARE's text rules and shims, then
 * crust's reader, then the repairs of the tree (`@qti-pie/processing/alpha/timeback-repairs.ts`),
 * then crust's writer. processing is effect-free and reads no text, so the route that reads and
 * writes it lives here, beside crust.
 *
 * The repairs read processing's view of a tree, which crust's tree already is but for each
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
 * @module
 */
import { Data, Effect, Result } from "effect";
import type { ReaderRefusal, WellFormednessError, WriteRefusal } from "@qti-pie/crust/errors.ts";
import { readXml } from "@qti-pie/crust/read.ts";
import { XMLNS_NAMESPACE, XML_NAMESPACE } from "@qti-pie/crust/tree.ts";
import type { Attribute, Child, Element, Text } from "@qti-pie/crust/tree.ts";
import { writeXmlText } from "@qti-pie/crust/write.ts";
import {
  choiceIdentity,
  codemodTimeBack,
  enterableKeys,
  gapBins,
  repairedTree,
  repeatedGaps,
  repeatedPoolChoices,
  sharedResponses,
  strayChoices,
  unprefixedGaps,
  timebackRubricsOf,
  treeFallbacks,
} from "@qti-pie/processing/alpha/timeback-repairs.ts";
import type {
  BinRewrite,
  ChoicesApart,
  ChoicesListed,
  DrawnImage,
  FeedbackRenames,
  GapRenames,
  GapsNamed,
  KeyFate,
  ListedBins,
  RepeatedGaps,
  ResponseApart,
  ResponseListed,
  ResponseRenames,
  TimebackRubric,
  TreeFallbackId,
  StrayChoice,
  XmlAttribute,
  XmlElement,
  XmlNode,
} from "@qti-pie/processing/alpha/timeback-repairs.ts";

/**
 * An item converted with every TimeBack repair, and its record: what each step changed, in the
 * order applied, and what it listed and left.
 */
export interface ConvertedItem {
  /**
   * The gap matches `gapBins` rewrote, each with its bins.
   */
  readonly binRewrites: readonly BinRewrite[];
  /**
   * The gap matches `gapBins` left as written, each with why.
   */
  readonly binsListed: readonly ListedBins[];
  /**
   * The identifiers `repeatedPoolChoices` wrote apart, each repeated within one interaction's
   * choices, with how its copies were kept equivalent.
   */
  readonly choicesApart: readonly ChoicesApart[];
  /**
   * The identifiers `repeatedPoolChoices` left repeated, each with why no rename keeps every grade.
   */
  readonly choicesListed: readonly ChoicesListed[];
  /**
   * The outcomes `choiceIdentity` followed a renamed response into, only to show feedback by, with
   * the renames their feedback identifiers and literals took.
   */
  readonly choiceFeedback: readonly FeedbackRenames[];
  /**
   * The choice identifiers `choiceIdentity` renamed, by response: what a stored answer's
   * identifiers become (`renamedAnswers`).
   */
  readonly choiceRenames: readonly ResponseRenames[];
  /**
   * The gaps `repeatedGaps` wrote apart, by response (`repeatedGapAnswers`).
   */
  readonly gapRenames: readonly GapRenames[];
  /**
   * The repeated gaps `repeatedGaps` left as written, each with why.
   */
  readonly gapsListed: RepeatedGaps["listed"];
  /**
   * The hottexts `strayChoices` unwrapped (inside a hottext of their own identifier, or outside
   * every hottext interaction) and the gaps outside every gap match it wrote as blanks.
   */
  readonly strayChoices: readonly StrayChoice[];
  /**
   * The gaps `unprefixedGaps` read as QTI 3.0.1's: QTI 2's `gap`, inside a gap match whose key
   * names it, written `qti-gap`.
   */
  readonly gapsNamed: readonly GapsNamed[];
  /**
   * The images `gapBins` drew, each at its `media/<sha256>.svg` path, for the converter to store.
   */
  readonly images: readonly DrawnImage[];
  /**
   * The keys `enterableKeys` repaired or left, each with its fate: a repeated value dropped, a key
   * no child can enter dropped, a mapping's entries mapped to its default, or, where the old
   * service refused the item for a repeated choice, a key left as written (the core refuses the
   * item).
   */
  readonly keyFates: readonly KeyFate[];
  /**
   * The responses `sharedResponses` bound apart, each bound by several interactions: a text entry
   * beside a choice given a response nothing scores, or later boxes given responses of their own
   * with the same key, all required.
   */
  readonly responsesApart: readonly ResponseApart[];
  /**
   * The responses `sharedResponses` left bound by several interactions, each with why.
   */
  readonly responsesListed: readonly ResponseListed[];
  /**
   * The rubric versions the converted item applies, each whole with its model, which a store
   * publishes beside it (`timebackRubricsOf`: the version an essay `rubric-essays` wrote derives
   * from its own scorer blocks); none for an item that applies none.
   */
  readonly rubrics: readonly TimebackRubric[];
  /**
   * The item's text: the text the text rules left where no step of the tree changed the item;
   * else the converted tree as crust writes it.
   */
  readonly text: string;
  /**
   * The ids of STORE-DECLARE's rules and shims that changed the text, in the order applied.
   */
  readonly textRules: readonly string[];
  /**
   * The ids of the tree's fallbacks that changed the item, in the order applied.
   */
  readonly treeFallbacks: readonly TreeFallbackId[];
}

/**
 * A text STORE-DECLARE's rules cannot read (`codemodTimeBack`'s refusal): the item is refused at
 * the offset in its text, with why.
 */
export class TextRulesRefused extends Data.TaggedError("TextRulesRefused")<{
  readonly detail: string;
  readonly offset: number;
}> {
  /**
   * Why, where, and what to do.
   */
  override get message(): string {
    return `STORE-DECLARE's rules cannot read the item at offset ${this.offset} of its text: ${this.detail}. Correct the item's text, then convert it again.`;
  }
}

/**
 * An item whose choice identifiers `choiceIdentity` cannot write apart: the item is refused at its
 * place, with why.
 */
export class ChoiceIdentityRefused extends Data.TaggedError("ChoiceIdentityRefused")<{
  readonly detail: string;
  readonly place: number;
}> {
  /**
   * Why, where, and what to do.
   */
  override get message(): string {
    return `The item's choices cannot be written apart at place ${this.place}: ${this.detail}. Correct the item's choice identifiers by hand, then convert it again.`;
  }
}

/**
 * A comment or processing instruction a repair made, which the view cannot state (it carries no
 * text). No repair makes one.
 */
export class UnwritableRepair extends Data.TaggedError("UnwritableRepair")<{
  readonly detail: string;
}> {
  /**
   * What cannot be written, and what to do.
   */
  override get message(): string {
    return `The TimeBack repairs gave a tree crust cannot write: ${this.detail}. This is a defect in the repair that made it; report it with the item.`;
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
 * Every fallback of the tree: a converter writes them all.
 */
const everyFallback: ReadonlySet<TreeFallbackId> = new Set(treeFallbacks.map(({ id }) => id));

/**
 * An item converted from TimeBack's store as the converter writes it, with every TimeBack repair:
 * STORE-DECLARE's text rules and shims (`codemodTimeBack`), then on the tree `unprefixedGaps`,
 * `sharedResponses`, every fallback (`repairedTree`, in `treeFallbacks`' order), `repeatedGaps`,
 * `gapBins`, `strayChoices`, `repeatedPoolChoices`, `choiceIdentity` and `enterableKeys`, in that
 * order, each written against the output of those before it (`enterableKeys` also reads the tree
 * the fallbacks left, to tell whether TimeBack's old service compiled the item); then written by
 * crust. The text comes back as the text rules left it where no step of the tree changes the item,
 * so a converter writes, and records, exactly the repairs made. The document's prolog, comments,
 * processing instructions, CDATA sections, prefixes and entity references stand as read where the
 * repairs kept them; in an attribute value a repair rewrote, a reference is written as its text,
 * `&amp;name;`, which processing reads alike.
 *
 * @param xml - The item's text as TimeBack's store holds it.
 * @returns The converted item and its record; {@link TextRulesRefused} for a text no rule can read;
 *   {@link DeclaredEncoding} for a declaration naming an
 *   encoding other than UTF-8; {@link ChoiceIdentityRefused} for an item whose choices cannot be
 *   written apart; crust's refusal of a text it cannot read, or of a tree it cannot write; or
 *   {@link UnwritableRepair}, a repair's defect.
 */
export const convertTimeBackItem = Effect.fn("timeback.convertItem")(function* convertTimeBackItem(
  xml: string,
): Effect.fn.Return<
  ConvertedItem,
  | ChoiceIdentityRefused
  | TextRulesRefused
  | DeclaredEncoding
  | ReaderRefusal
  | UnwritableRepair
  | WellFormednessError
  | WriteRefusal
> {
  const read = codemodTimeBack(xml);
  if (read.kind === "refused") {
    return yield* new TextRulesRefused({ detail: read.detail, offset: read.offset });
  }

  const ruled = read.codemodded;
  const text = ruled?.xml ?? xml;
  const document = yield* readXml(new TextEncoder().encode(text));
  if (!utf8Labels.has(document.charset.toLowerCase())) {
    return yield* new DeclaredEncoding({ label: document.charset });
  }

  const { kept, root } = viewed(document.root);
  const unprefixed = unprefixedGaps(root);
  const shared = sharedResponses(unprefixed.root);
  const repaired = repairedTree(shared.root, everyFallback);
  const gaps = repeatedGaps(repaired.root);
  const bins = gapBins(gaps.root);
  const stray = strayChoices(bins.root);
  const pools = repeatedPoolChoices(stray.root);
  const choices = choiceIdentity(pools.root);
  if (choices.kind === "refused") {
    return yield* new ChoiceIdentityRefused({ detail: choices.detail, place: choices.place });
  }

  const keys = enterableKeys(repaired.root, choices.root);

  const record: Omit<ConvertedItem, "text"> = {
    binRewrites: bins.rewrites,
    binsListed: bins.listed,
    choiceFeedback: choices.feedback,
    choiceRenames: choices.renames,
    choicesApart: pools.apart,
    choicesListed: pools.listed,
    gapRenames: gaps.renames,
    gapsListed: gaps.listed,
    gapsNamed: unprefixed.named,
    images: bins.images,
    keyFates: keys.fates,
    responsesApart: shared.apart,
    responsesListed: shared.listed,
    rubrics: timebackRubricsOf(keys.root),
    strayChoices: stray.repaired,
    textRules: ruled?.fired ?? [],
    treeFallbacks: repaired.fired,
  };
  if (keys.root === root) {
    return { ...record, text };
  }

  const written = crustOf(kept)(keys.root);
  if (Result.isFailure(written)) {
    return yield* new UnwritableRepair({ detail: written.failure });
  }

  return {
    ...record,
    text: yield* Effect.fromResult(writeXmlText({ ...document, root: written.success })),
  };
});
