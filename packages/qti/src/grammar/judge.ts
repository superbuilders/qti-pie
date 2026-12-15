/**
 * The grammar judge: the laws of QTI's markup, judged in the host over one document as shred read
 * it (`#qti/model/shred.ts`), at admission, before any row is built (design T, section (a),
 * "The markup's content model is judged in TypeScript at admission").
 *
 * The database no longer judges the markup. Every law here is one the composed grammar states
 * (`#qti/grammar/compose.ts`, read from production's stored composition): each element's
 * content model as its Glushkov automaton (`Admission`, `Follow`, `Last`, `Counted`, `Capped`,
 * `ChildBarredBy`), the ancestry sets (`Banned`, `Needs`), each attribute's admission, use and
 * value domain, each element text's domain, the ID/IDREF table, and the named element rules of
 * HTML, MathML and SSML the law table lists (`#qti/vocab/laws.ts`). A breach names its law by
 * the law table's name, so its rule is the one the database's law kept.
 *
 * The judge is one walk of the tree, in document order, with its own stack: each element's family
 * is stepped through its automaton as its children are met, and its ancestry is its parent's
 * joined with what its kind enters. It derives no row and folds nothing (finding H1): no field of a
 * node is stored, and nothing it computes outlives the walk. Everything it reads of the grammar is
 * built once, when the module loads: each value domain's pattern compiled once per process, and
 * each kind's required attributes, counted bounds and content model's ends indexed once.
 *
 * The law oracle (`#qti/test/oracle.ts`) is the second implementation: its tests hold this
 * judge's verdicts to the oracle's for the laws both state.
 *
 * @module
 */
import { regex } from "arkregex";
import { Option } from "effect";
import { collapsed } from "@qti-pie/crust/text.ts";
import { rowOf, step as enter } from "#qti/grammar/ancestry.ts";
import type { Ancestry } from "#qti/grammar/ancestry.ts";
import type { ValueDomain } from "#qti/grammar/attributes.ts";
import type { ComposedGrammar } from "#qti/grammar/compose.ts";
import { contentModelOf, placementOf, placedStep } from "#qti/grammar/content.ts";
import type { Placement } from "#qti/grammar/content.ts";
import { normalizedIn, patternFlags } from "#qti/grammar/domains.ts";
import type { DoubleBound, WhiteSpaceClass } from "#qti/grammar/domains.ts";
import { indexed } from "#qti/grammar/closed.ts";
import { isForeignKind } from "#qti/grammar/kinds.ts";
import { grammar as production } from "#qti/grammar/production.ts";
import { admissionOf, requiredOf, textDomainOf } from "#qti/grammar/views.ts";
import type { Composed } from "#qti/model/composed.ts";
import type {
  XdmAttribute,
  XdmChild,
  XdmDocument,
  XdmDocumentChild,
  XdmElement,
} from "#qti/model/xdm.ts";
import { documentRules, elementRules } from "#qti/grammar/judge-rules.ts";
import { lawTable } from "#qti/vocab/laws.ts";
import { dataName } from "#qti/vocab/open.ts";

/**
 * A law of the law table.
 */
export type LawName = keyof typeof lawTable;

/**
 * One breach of a law: the law, where it broke (the element's path in its document, each step its
 * kind and its slot among its parent's children from 0, every node counted, as the law oracle
 * writes a path; and its preorder position `start`), and what the law read that broke it.
 */
export interface Breach {
  readonly law: LawName;
  readonly node: string;
  readonly read: Readonly<Record<string, string>>;
  readonly start: bigint;
}

/**
 * A value domain with its pattern compiled.
 */
interface Compiled {
  readonly domain: ValueDomain;
  readonly pattern: RegExp;
}

/**
 * Read an xs:double's typed value from its lexical form, as XML Schema Part 2 §3.2.5 reads it:
 * `INF`, `-INF`, `NaN` and a decimal or scientific form, collapsed.
 *
 * @param form - The form, one the domain's pattern holds.
 * @returns The value.
 */
const numberOf = (form: string): number => {
  const value = collapsed(form);
  if (value === "INF" || value === "+INF") {
    return Number.POSITIVE_INFINITY;
  }

  if (value === "-INF") {
    return Number.NEGATIVE_INFINITY;
  }

  return value === "NaN" ? Number.NaN : Number(value);
};

/**
 * Decide whether a value lies outside a double's lower bound: `NaN` lies outside every bound.
 *
 * @param bound - The bound.
 * @param value - The typed value.
 * @returns Whether it breaks the bound.
 */
const breaksBound = ({ facet, value: least }: DoubleBound, value: number): boolean =>
  facet === "minExclusive" ? !(value > least) : !(value >= least);

/**
 * What the judge reads of a grammar, built once per grammar: every domain compiled, and the
 * content, ancestry and attribute relations indexed by the keys the walk asks them under.
 */
export interface Judgment {
  readonly grammar: ComposedGrammar;
  readonly domainOf: (handle: string) => Compiled | undefined;
  readonly placement: (parent: string, child: string) => Option.Option<Placement>;
  readonly step: (
    parent: string,
    child: string,
    placement: Placement,
    was: number,
  ) => Option.Option<number>;
  readonly ends: (parent: string, state: number) => boolean;
  readonly modeled: (kind: string) => boolean;
  readonly counted: (
    kind: string,
  ) => readonly { readonly max: number; readonly min: number; readonly position: number }[];
  readonly barredBy: (
    kind: string,
  ) => Option.Option<{ readonly name: string; readonly position: number }>;
  readonly banned: (kind: string) => Ancestry;
  readonly needs: (kind: string) => Ancestry;
  readonly required: (kind: string, governs: Option.Option<string>) => ReadonlySet<number>;
  readonly attribute: (
    kind: string,
    governs: Option.Option<string>,
    name: string,
  ) => Option.Option<{ readonly domain: string; readonly position: number }>;
  readonly textDomain: (kind: string, governs: Option.Option<string>) => Compiled | undefined;
  readonly elements: ReadonlySet<string>;
  readonly universal: string;
}

/**
 * Memoize a function of one string key in a map of its own.
 *
 * @param compute - The function.
 * @returns The function, each key's value computed once.
 */
const memo = <A>(compute: (key: string) => A): ((key: string) => A) => {
  const held = new Map<string, readonly [A]>();

  return (key) => {
    const found = held.get(key);
    if (found !== undefined) {
      return found[0];
    }

    const value = compute(key);
    held.set(key, [value]);

    return value;
  };
};

/**
 * Memoize a function of two string keys in nested maps, so a lookup builds no key of its own.
 *
 * @param compute - The function.
 * @returns The function, each pair's value computed once.
 */
const memo2 = <A>(compute: (first: string, second: string) => A) => {
  const held = new Map<string, Map<string, readonly [A]>>();

  return (first: string, second: string): A => {
    let inner = held.get(first);
    if (inner === undefined) {
      inner = new Map();
      held.set(first, inner);
    }

    const found = inner.get(second);
    if (found !== undefined) {
      return found[0];
    }

    const value = compute(first, second);
    inner.set(second, [value]);

    return value;
  };
};

/**
 * Build what the judge reads of a grammar. Each lookup is computed at most once per key, and each
 * domain's pattern compiled once.
 *
 * @param grammar - The composed grammar.
 * @returns The judgment's tables.
 */
export const judgmentOf = (grammar: ComposedGrammar): Judgment => {
  const domains = new Map(
    grammar.attributes.domains.map((domain) => [domain.handle, domain] as const),
  );
  const compiledOf = memo((handle): Compiled | undefined => {
    const domain = domains.get(handle);

    return domain === undefined
      ? undefined
      : { domain, pattern: regex.as(domain.pattern, patternFlags) };
  });
  const last = indexed(grammar.content.last);
  const banned = indexed(grammar.ancestry.banned);
  const needs = indexed(grammar.ancestry.needs);
  const barred = indexed(grammar.barredBy);
  const ending = new Set(grammar.content.last.rows.map(({ model }) => model));
  const modeled: ReadonlySet<string> = new Set<string>(
    grammar.content.contentModelOf.rows
      .filter(({ model }) => ending.has(model))
      .map(({ parent }) => parent),
  );
  const countedMax = grammar.content.countedMax;
  const counted: ReadonlyMap<
    string,
    readonly { readonly max: number; readonly min: number; readonly position: number }[]
  > = Map.groupBy(
    [
      ...grammar.content.counted.rows.map(({ min, parent, position }) => ({
        max: Option.match(countedMax.lookup({ parent, position }), {
          onNone: () => Number.POSITIVE_INFINITY,
          onSome: (row) => row.max,
        }),
        min,
        parent,
        position: Number(position),
      })),
      ...grammar.content.capped.rows.map(({ parent, position }) => ({
        max: 1,
        min: 0,
        parent,
        position: Number(position),
      })),
    ],
    ({ parent }) => parent,
  );
  const placed = memo2((parent, child) => placementOf(grammar, { child, parent }));
  const stepsOf = memo2(() => new Map<number, Option.Option<number>>());
  const stepped = (parent: string, child: string, placement: Placement, was: number) => {
    const steps = stepsOf(parent, child);
    const found = steps.get(was);
    if (found !== undefined) {
      return found;
    }

    const value = placedStep(grammar.content, { child, parent }, placement, was);
    steps.set(was, value);

    return value;
  };
  const ends = memo2((parent, state) =>
    Option.exists(contentModelOf(grammar.content, { parent }), (model) =>
      Option.isSome(last.lookup({ model, position: state })),
    ),
  );
  const governsKey = (governs: Option.Option<string>) => Option.getOrElse(governs, () => "");
  const fromKey = (governs: string): Option.Option<string> =>
    governs === "" ? Option.none() : Option.some(governs);
  const required = memo2((kind, governs) =>
    requiredOf(grammar.attributes, grammar.kinds.attributeName, kind, fromKey(governs)),
  );
  const admittedBy = memo2((kind, governs) =>
    memo((name) =>
      Option.map(
        admissionOf(grammar.attributes, { governs: fromKey(governs), kind, name }),
        ({ domain, position }) => ({ domain, position }),
      ),
    ),
  );
  const text = memo2((kind, governs) =>
    Option.getOrUndefined(
      Option.flatMap(
        textDomainOf(grammar.attributes, { governs: fromKey(governs), kind }),
        (domain) => Option.fromUndefinedOr(compiledOf(domain)),
      ),
    ),
  );
  const universal = grammar.attributes.domains.find(
    ({ primitive }) => primitive === "anySimpleType",
  );

  return {
    attribute: (kind, governs, name) => admittedBy(kind, governsKey(governs))(name),
    banned: memo((kind) => rowOf(banned, kind)),
    barredBy: (kind) =>
      Option.map(barred.lookup({ parent: kind }), ({ name, position }) => ({
        name,
        position: Number(position),
      })),
    counted: (kind) => counted.get(kind) ?? [],
    domainOf: compiledOf,
    elements: new Set<string>(grammar.kinds.isElement.rows.map(({ kind }) => kind)),
    ends: (parent, state) => ends(parent, String(state)),
    grammar,
    modeled: (kind) => modeled.has(kind),
    needs: memo((kind) => rowOf(needs, kind)),
    placement: placed,
    required: (kind, governs) => required(kind, governsKey(governs)),
    step: stepped,
    textDomain: (kind, governs) => text(kind, governsKey(governs)),
    universal: universal?.pattern ?? "",
  };
};

/**
 * Each domain's leading members' pattern compiled, by domain: a union whose first members' class
 * differs from the rest (`LeadingMembers`), whose value is read in the leading class where a
 * leading member holds the form.
 */
const leadingOf = memo(
  (domain): { readonly holds: RegExp; readonly whiteSpace: WhiteSpaceClass } | undefined => {
    const row = production.attributes.leadingMembers.rows.find((held) => held.domain === domain);

    return row === undefined
      ? undefined
      : { holds: regex.as(row.pattern, patternFlags), whiteSpace: row.whiteSpace };
  },
);

/**
 * Read an attribute's value from its lexical form, as XML Schema Part 2 §4.3.6 normalizes it in its
 * domain's whitespace class: a union's class the class of the member that holds it
 * (`LeadingMembers`), and an attribute no domain admits kept as written.
 *
 * @param element - The attribute's element.
 * @param name - The attribute's closed name.
 * @returns Its value, none where the element holds no attribute of the name.
 */
export const attributeValueOf = (
  element: XdmElement<Composed>,
  name: string,
): Option.Option<string> => {
  const tables = judgment;
  const attribute = element.attributes.find(
    (held) => held.name._tag === "closed" && held.name.handle === name,
  );
  if (attribute === undefined) {
    return Option.none();
  }

  const kind = element._tag === "element" ? element.kind : element._tag;
  const admitted = tables.attribute(kind, element.governs, name);
  const compiled = Option.isSome(admitted) ? tables.domainOf(admitted.value.domain) : undefined;
  if (compiled === undefined) {
    return Option.some(attribute.lexical);
  }

  const normalization = compiled.domain.value;
  if (normalization._tag === "uniform") {
    return Option.some(normalizedIn(attribute.lexical, normalization.whiteSpace));
  }

  const leading = leadingOf(compiled.domain.handle);

  return Option.some(
    normalizedIn(
      attribute.lexical,
      leading?.holds.test(attribute.lexical) === true ? leading.whiteSpace : normalization.rest,
    ),
  );
};

/**
 * Production's judgment, built once per process.
 */
export const judgment: Judgment = judgmentOf(production);

/**
 * The kind of a node of the tree: an element's kind, a foreign element's foreign kind, or a
 * character node's tag.
 *
 * @param node - The node.
 * @returns Its kind.
 */
export const kindOf = (node: XdmChild<Composed> | XdmDocumentChild<Composed>): string =>
  node._tag === "element" ? node.kind : node._tag;

/**
 * An attribute's name as the grammar admits it: a closed name's handle, an open name's class.
 *
 * @param attribute - The attribute.
 * @returns The handle or class.
 */
export const attributeNameOf = (attribute: XdmAttribute<Composed>): string =>
  attribute.name._tag === "closed" ? attribute.name.handle : attribute.name._tag;

/**
 * Whether a node is an element of the tree, closed or foreign.
 *
 * @param node - The node.
 * @returns Whether it is.
 */
export const isElement = (
  node: XdmChild<Composed> | XdmDocumentChild<Composed>,
): node is XdmElement<Composed> =>
  node._tag === "element" ||
  node._tag === "foreign-element" ||
  node._tag === "no-namespace-element" ||
  node._tag === "own-namespace-element";

/**
 * An element as the walk meets it: the element, its preorder position, its parent's kind, its
 * path, and the ancestry above it.
 */
export interface Visited {
  readonly ancestry: Ancestry;
  readonly element: XdmElement<Composed>;
  readonly kind: string;
  readonly parentKind: string;
  readonly path: string;
  readonly start: bigint;
}

/**
 * The XML Schema whitespace split of an IDREFS or list value.
 *
 * @param lexical - The value.
 * @returns Its tokens.
 */
const tokensOf = (lexical: string): readonly string[] => {
  const value = collapsed(lexical);

  return value === "" ? [] : value.split(" ");
};

/**
 * The characters an element's character children hold, in order: its text and whitespace.
 *
 * @param element - The element.
 * @returns Its own text.
 */
export const ownTextOf = (element: XdmElement<Composed>): string => {
  let text = "";
  for (const child of element.children) {
    if (child._tag === "text" || child._tag === "ws") {
      text += child.value;
    }
  }

  return text;
};

/**
 * Decide whether a form lies in a domain: its pattern holds it as written and its typed value
 * meets the domain's bound. Returns the breach's law, none where it lies in it.
 *
 * @param compiled - The domain.
 * @param form - The form as written.
 * @returns `value` for a form the pattern refuses, `bound` for a value under the bound.
 */
const outsideOf = (compiled: Compiled, form: string): "bound" | "value" | undefined => {
  if (!compiled.pattern.test(form)) {
    return "value";
  }

  return Option.exists(compiled.domain.bound, (bound) => breaksBound(bound, numberOf(form)))
    ? "bound"
    : undefined;
};

/**
 * Number a document's nodes and walk its elements in document order, each with its position,
 * path, parent's kind and ancestry: the walk every judgment and every extraction reads. A node's
 * `start` is its index in document order, the document node 0, as `Node.start` numbered it
 * (`flatten` of `#qti/model/xdm.ts`): every child of the document and of every element, its
 * character nodes, comments and instructions included, is one node; an attribute is none.
 *
 * @param tree - The document.
 * @param visit - Called once per element, before its children, in document order.
 */
export const walk = (tree: XdmDocument<Composed>, visit: (visited: Visited) => void): void => {
  for (const visited of visitedOf(tree)) {
    visit(visited);
  }
};

/**
 * Each tree's elements as the walk visits them, computed once per tree: the judge and every
 * extractor read one document's elements many times.
 */
const visitedCache = new WeakMap<XdmDocument<Composed>, readonly Visited[]>();

/**
 * The ancestry an element of each kind has under each parent ancestry, computed once per pair.
 */
const enteredCache = new WeakMap<Ancestry, Map<string, Ancestry>>();

/**
 * Number a document's nodes and list its elements in document order ({@link walk}), once per tree.
 *
 * @param tree - The document.
 * @returns Its elements, in document order.
 */
export const visitedOf = (tree: XdmDocument<Composed>): readonly Visited[] => {
  const { grammar } = judgment;
  const held = visitedCache.get(tree);
  if (held !== undefined) {
    return held;
  }

  const entered = (parent: Ancestry, kind: string): Ancestry => {
    let byKind = enteredCache.get(parent);
    if (byKind === undefined) {
      byKind = new Map();
      enteredCache.set(parent, byKind);
    }

    let ancestry = byKind.get(kind);
    if (ancestry === undefined) {
      ancestry = enter(grammar.ancestry, parent, kind);
      byKind.set(kind, ancestry);
    }

    return ancestry;
  };
  const visited: Visited[] = [];
  let next = 1n;
  const stack: {
    readonly ancestry: Ancestry;
    readonly node: XdmChild<Composed> | XdmDocumentChild<Composed>;
    readonly parentKind: string;
    readonly path: string;
  }[] = [];
  const pushFamily = (
    children: readonly (XdmChild<Composed> | XdmDocumentChild<Composed>)[],
    parentKind: string,
    parentPath: string,
    ancestry: Ancestry,
  ) => {
    const paths = children.map((child, slot) =>
      isElement(child) ? `${parentPath}/${kindOf(child)}[${String(slot)}]` : parentPath,
    );

    for (let index = children.length - 1; index >= 0; index -= 1) {
      const node = children[index];
      if (node !== undefined) {
        stack.push({ ancestry, node, parentKind, path: paths[index] ?? "" });
      }
    }
  };

  pushFamily([...tree.prolog, tree.root, ...tree.epilog], "document", "", rootAncestry);
  for (let item = stack.pop(); item !== undefined; item = stack.pop()) {
    const start = next;
    next += 1n;
    const { node } = item;
    if (!isElement(node)) {
      continue;
    }

    const kind = kindOf(node);
    visited.push({
      ancestry: item.ancestry,
      element: node,
      kind,
      parentKind: item.parentKind,
      path: item.path,
      start,
    });
    pushFamily(node.children, kind, item.path, entered(item.ancestry, kind));
  }

  visitedCache.set(tree, visited);

  return visited;
};

/**
 * The ancestry above a document's root: no flag, one set shared by every document, so the
 * ancestries below it are computed once per process.
 */
const rootAncestry: Ancestry = new Set();

/**
 * The tree-wide state the ID/IDREF laws read: every ID a document declares, with where, and every
 * IDREF token with where it was read.
 */
interface IdTable {
  readonly ids: Map<string, string>;
  readonly references: {
    readonly node: string;
    readonly start: bigint;
    readonly token: string;
    readonly name: string;
  }[];
}

/**
 * Judge one element's own laws: its family's content model, its ancestry, its attributes'
 * admission, use and domains, and its text's domain.
 *
 * @param visited - The element as the walk met it.
 * @param tables - The grammar's tables.
 * @param idTable - The document's IDs and IDREFs, which the element adds to.
 * @param breaches - Where its breaches go.
 * @param tally - The judgment's work, which the element adds its children and attributes to.
 */
const judgeElement = (
  { ancestry, element, kind, path, start }: Visited,
  tables: Judgment,
  idTable: IdTable,
  breaches: Breach[],
  tally: Tally,
): void => {
  const breach = (law: LawName, read: Readonly<Record<string, string>>) =>
    breaches.push({ law, node: path, read, start });
  const governs = element.governs;

  if (!tables.banned(kind).isDisjointFrom(ancestry) || !tables.needs(kind).isSubsetOf(ancestry)) {
    breach("N6 ancestry", { ancestry: [...ancestry].join(" ") });
  }

  let state = 0;
  const elementsAt = new Map<number, number>();
  const counted = tables.counted(kind);
  const barred = tables.barredBy(kind);
  let barredChildren = 0;
  for (const child of element.children) {
    tally.children += 1;
    const childKind = kindOf(child);
    const placement = tables.placement(kind, childKind);
    if (Option.isNone(placement)) {
      breaches.push({
        law: "N5 admitted",
        node: `${path}/${childKind}`,
        read: { kind: childKind, parentKind: kind },
        start,
      });
      continue;
    }

    const stepped = tables.step(kind, childKind, placement.value, state);
    if (Option.isNone(stepped)) {
      breaches.push({
        law: "N5 Follow",
        node: `${path}/${childKind}`,
        read: { kind: childKind, parentKind: kind, was: String(state) },
        start,
      });
      if (placement.value._tag === "at") {
        state = placement.value.position;
      }

      continue;
    }

    state = stepped.value;
    if (tables.elements.has(childKind)) {
      elementsAt.set(state, (elementsAt.get(state) ?? 0) + 1);
    }

    if (
      Option.exists(barred, ({ position }) =>
        placement.value._tag === "at" ? placement.value.position === position : false,
      )
    ) {
      barredChildren += 1;
    }
  }

  if (tables.modeled(kind) && !tables.ends(kind, state)) {
    breach("N7 Last", { childState: String(state) });
  }

  const outside = counted.flatMap(({ max, min, position }) => {
    const count = elementsAt.get(position) ?? 0;

    return count < min || count > max ? [`${String(position)}:${String(count)}`] : [];
  });
  if (outside.length > 0) {
    breach("N7 Counted", { counts: outside.join(" ") });
  }

  const positions = new Set<number>();
  for (const attribute of element.attributes) {
    tally.attributes += 1;
    const name = attributeNameOf(attribute);
    const admitted = tables.attribute(kind, governs, name);
    if (Option.isNone(admitted)) {
      breach("AL1 admission", { name });
      continue;
    }

    positions.add(admitted.value.position);
    if (attribute.name._tag === "data-*" && !dataName.test(attribute.name.local)) {
      breach("AL4 data name", { local: attribute.name.local });
    }

    if (
      attribute.name._tag === "data-*" &&
      Option.isSome(tables.attribute(kind, governs, attribute.name.local))
    ) {
      breach("AL4 declared data name", { local: attribute.name.local });
    }

    if (
      attribute.name._tag === "no-namespace" &&
      !isForeignKind(kind) &&
      attribute.name.local.startsWith("data-")
    ) {
      breach("AL4 data name", { local: attribute.name.local });
    }

    const compiled = tables.domainOf(admitted.value.domain);
    if (compiled === undefined) {
      continue;
    }

    const outsideForm = outsideOf(compiled, attribute.lexical);
    if (outsideForm === "value") {
      breach("value domain", { lexical: attribute.lexical, name });
      continue;
    }

    if (outsideForm === "bound") {
      breach("Double bound", { lexical: attribute.lexical, name });
      continue;
    }

    const identity = Option.getOrUndefined(compiled.domain.identity);
    if (identity === "ID") {
      const id = collapsed(attribute.lexical);
      const first = idTable.ids.get(id);
      if (first === undefined) {
        idTable.ids.set(id, path);
      } else {
        breach("DocumentId key", { first, id });
      }
    } else if (identity === "IDREF" || identity === "IDREFS") {
      for (const token of tokensOf(attribute.lexical)) {
        idTable.references.push({ name, node: path, start, token });
      }
    } else if (kind === "m:share" && name === "src") {
      const src = collapsed(attribute.lexical);
      if (src.startsWith("#") && src.length > 1) {
        idTable.references.push({ name, node: path, start, token: src.slice(1) });
      }
    }
  }

  const missing = tables.required(kind, governs).difference(positions);
  if (missing.size > 0) {
    breach("AL3 required", { missing: [...missing].join(" ") });
  }

  if (barredChildren > 0) {
    const holder = Option.flatMap(barred, ({ name }) => tables.attribute(kind, governs, name));
    if (Option.exists(holder, ({ position }) => positions.has(position))) {
      breach("N7 barred by", { barred: String(barredChildren) });
    }
  }

  const textDomain = tables.textDomain(kind, governs);
  if (
    textDomain !== undefined &&
    (textDomain.domain.pattern !== tables.universal || Option.isSome(textDomain.domain.bound))
  ) {
    const text = ownTextOf(element);
    const outsideText = outsideOf(textDomain, text);
    if (outsideText === "value") {
      breach("TextDomain", { governs: Option.getOrElse(governs, () => ""), kind, value: text });
    } else if (outsideText === "bound") {
      breach("Double bound", { lexical: text });
    } else {
      const identity = Option.getOrUndefined(textDomain.domain.identity);
      if (identity === "ID") {
        const id = collapsed(text);
        if (!idTable.ids.has(id)) {
          idTable.ids.set(id, path);
        }
      } else if (identity === "IDREF" || identity === "IDREFS") {
        for (const token of tokensOf(text)) {
          idTable.references.push({ name: `the text of ${kind}`, node: path, start, token });
        }
      }
    }
  }
};

/**
 * The work one judgment did, counted as it went: the measure of the judge's cost that no load on
 * the machine moves, which admission returns beside each package (`QtiPackage.judgeWork`) and its
 * budget holds to the bound its fixture's own size states (`admit.budget.test.ts`).
 */
export interface JudgeWork {
  /**
   * The attributes judged: each attribute of each element, once.
   */
  readonly attributes: number;
  /**
   * The children stepped through their parent's content model: each node whose parent is an
   * element, once.
   */
  readonly children: number;
  /**
   * The elements judged: each element of the document, once.
   */
  readonly elements: number;
  /**
   * The named rules called (`#qti/grammar/judge-rules.ts`): each element rule once per element,
   * each document rule once per document.
   */
  readonly rules: number;
}

/**
 * A judgment's work as it counts it, held by the one call that counts.
 */
interface Tally {
  attributes: number;
  children: number;
  elements: number;
  rules: number;
}

/**
 * A document's judgment: its breaches, and the work judging it did.
 */
export interface Judged {
  /**
   * Its breaches, in document order; none for a document the grammar admits.
   */
  readonly breaches: readonly Breach[];
  readonly work: JudgeWork;
}

/**
 * No work: the sum of none.
 */
export const noJudgeWork: JudgeWork = { attributes: 0, children: 0, elements: 0, rules: 0 };

/**
 * Add two judgments' work.
 *
 * @param left - One judgment's work.
 * @param right - The other's.
 * @returns Their sum.
 */
export const addJudgeWork = (left: JudgeWork, right: JudgeWork): JudgeWork => ({
  attributes: left.attributes + right.attributes,
  children: left.children + right.children,
  elements: left.elements + right.elements,
  rules: left.rules + right.rules,
});

/**
 * Judge a document by the grammar's laws: one walk, each element's own laws as it is met, then the
 * ID/IDREF table's, counting the work as it goes.
 *
 * @param tree - The document, as shred read it.
 * @returns Its breaches, in document order, and the work judging it did.
 */
export const judgeDocument = (tree: XdmDocument<Composed>): Judged => {
  const tables = judgment;
  const breaches: Breach[] = [];
  const idTable: IdTable = { ids: new Map(), references: [] };
  const tally: Tally = { attributes: 0, children: 0, elements: 0, rules: 0 };

  const elements: Visited[] = [];
  walk(tree, (visited) => {
    tally.elements += 1;
    elements.push(visited);
    judgeElement(visited, tables, idTable, breaches, tally);
    for (const rule of elementRules) {
      tally.rules += 1;
      for (const breach of rule(visited, tables)) {
        breaches.push(breach);
      }
    }
  });
  for (const rule of documentRules) {
    tally.rules += 1;
    for (const breach of rule(tree, elements, tables)) {
      breaches.push(breach);
    }
  }

  for (const { name, node, start, token } of idTable.references) {
    if (!idTable.ids.has(token)) {
      breaches.push({ law: "Idref target", node, read: { name, token }, start });
    }
  }

  return { breaches, work: { ...tally } };
};
