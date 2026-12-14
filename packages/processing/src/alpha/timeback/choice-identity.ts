/**
 * TimeBack's repeated choice identifiers written out of the content (docs/spec-readings.md, reading
 * `census-retired-timeback-fallbacks`, fallback `choice-identity-per-interaction`): QTI 3.0.1 makes
 * a choice's identifier its class's alone in the whole document (reading `choice-identifier-scope`,
 * the core's `repeatedChoice`), and TimeBack's store holds items whose interactions repeat one
 * another's (`option_0`..`option_3` in each of five Inline Choice interactions). The old service
 * bound each response to its own declaration and never read a choice, so it graded them; the core
 * refuses them. {@link choiceIdentity} renames, deterministically, every choice that repeats an
 * earlier one's identifier in another pool, and rewrites what names it, so the core compiles the
 * item and grades it as the old service did; {@link renamedAnswers} maps a recorded answer by the
 * same table, so a replay or a migration of stored answers reads the item as converted.
 *
 * A pool is where one response's value takes a choice: an identifier interaction's choices, a pair
 * interaction's associables (both tokens of a pair), or one side of a directed pair (a match
 * interaction's first set and its last, a gap match's gap texts and images and its gaps, a graphic
 * gap match's gap texts and images and its hotspots). Renames are keyed by the bound interaction's
 * response and the pool's side, never by a declaration's base type, so a declaration written with
 * another base type is still rewritten as the interaction's response reads it.
 *
 * The walk is in document order: the first choice to bear an identifier keeps it, and each later
 * one of its class in another pool is renamed `tb_c_<interaction>_<identifier>` (the interaction's
 * ordinal among the item's choice interactions, from 1; the identifier with every character an
 * NCName cannot hold written `_`), suffixed `_2`, `_3`.. past every identifier the item already
 * uses, choices of every class and declarations alike, so no rename collides. An item no choice of
 * which repeats is returned itself, the same object, with no renames.
 *
 * What names a renamed pool's choices is rewritten by its response: the declaration's correct
 * response, default value and mapping keys; `match-group` on the interaction's choices; and, in
 * processing, the literals compared with the response by `qti-match`, `qti-member` and
 * `qti-contains`, and the literals `qti-set-correct-response` and `qti-set-default-value` set. A
 * literal names no response of its own, so one is rewritten only where it meets exactly one
 * renamed response; any other use of a renamed response's value (into an outcome, a feedback
 * identifier, another response's comparison, a custom operator, a printed variable) refuses the
 * item, naming the place, as does a choice repeated within its own pool or held by no interaction:
 * no rename there is exact, and none is guessed.
 *
 * @module
 */
import { regex } from "arkregex";
import { collapsed } from "@bjornpagen/grizzle-text/text";
import { choiceClasses } from "#processing/compile/body.ts";
import { copiedAt, mapped, placePast, withChildren } from "#processing/alpha/timeback/tree.ts";
import type { Places } from "#processing/alpha/timeback/tree.ts";
import { attributeOf, qtiChildren, qtiNamespace } from "#processing/xml.ts";
import type { XmlAttribute, XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * How a response's value names its interaction's choices: one identifier; a pair, both tokens of
 * one pool; a directed pair, a source and a target from two.
 */
export type ChoiceShape = "directed-pair" | "identifier" | "pair";

/**
 * One choice's rename: its identifier as written, and the one it is given.
 */
export interface ChoiceRename {
  readonly from: string;
  readonly to: string;
}

/**
 * The renames of one response's choices, by the response's identifier and its interaction's shape,
 * each pool's in order of `from`.
 */
export type ResponseRenames =
  | {
      /**
       * The interaction's one pool's renames.
       */
      readonly pool: readonly ChoiceRename[];
      readonly response: string;
      readonly shape: "identifier" | "pair";
    }
  | {
      readonly response: string;
      readonly shape: "directed-pair";
      /**
       * The source pool's renames: a directed pair's first token.
       */
      readonly source: readonly ChoiceRename[];
      /**
       * The target pool's renames: its second token.
       */
      readonly target: readonly ChoiceRename[];
    };

/**
 * An item's choices renamed, or why they cannot be.
 */
/**
 * An outcome that carries a renamed response's value only to show feedback by: the renames its
 * feedback elements' identifiers, its default and the literals set into it took, the same as its
 * responses' choices took.
 */
export interface FeedbackRenames {
  /**
   * The feedback elements copied, each copy shown by one renamed form of the identifier its
   * original is shown by, where the responses carried into the outcome rename one choice apart or
   * one keeps it: the copy has the original's content and `show-hide`.
   */
  readonly copies: readonly ChoiceRename[];
  /**
   * The literals set into it that name a choice a response keeps while another renames it apart:
   * each kept as written, so it names the keeping response's choice, and shows its feedback once
   * as before (QTI-service's ruling, 2026-12-11).
   */
  readonly kept: readonly string[];
  readonly outcome: string;
  /**
   * The identifiers its feedback elements, its default and the literals set into it were renamed
   * from and to.
   */
  readonly renames: readonly ChoiceRename[];
}

export type ChoiceIdentity =
  | {
      readonly kind: "refused";
      /**
       * What stands in the way, and what the content needs.
       */
      readonly detail: string;
      /**
       * The place of the element at fault.
       */
      readonly place: number;
    }
  | {
      /**
       * Each outcome a renamed response's value is carried into, only to show feedback by, with
       * the renames its feedback identifiers and literals took, in order of outcome.
       */
      readonly feedback: readonly FeedbackRenames[];
      readonly kind: "renamed";
      /**
       * Each renamed response's renames, in order of response: the item's record of the repair,
       * empty where no choice repeats.
       */
      readonly renames: readonly ResponseRenames[];
      /**
       * The item, renamed; the item given, the same object, where no choice repeats.
       */
      readonly root: XmlElement;
    };

/**
 * A pool's side: an identifier or pair interaction has only the source.
 */
type Side = "source" | "target";

/**
 * A choice interaction's shape and its pools' choices, read from it.
 */
interface Roster {
  readonly pools: (interaction: XmlElement) => {
    readonly source: readonly XmlElement[];
    readonly target: readonly XmlElement[];
  };
  readonly shape: ChoiceShape;
}

/**
 * A tree's QTI elements below its root, in document order, its root's own excluded.
 *
 * @param root - The tree's root.
 * @returns The elements.
 */
const qtiDescendants = (root: XmlElement): readonly XmlElement[] =>
  qtiChildren(root).flatMap((child) => [child, ...qtiDescendants(child)]);

/**
 * A pool reader: an interaction's descendants of some classes, one pool.
 *
 * @param shape - The interaction's shape.
 * @param classes - The pool's classes.
 * @returns The roster entry.
 */
const onePool = (shape: "identifier" | "pair", classes: readonly string[]): Roster => ({
  pools: (interaction) => ({
    source: qtiDescendants(interaction).filter((element) => classes.includes(element.local)),
    target: [],
  }),
  shape,
});

/**
 * A directed-pair reader: sources and targets of their classes.
 *
 * @param sources - The source pool's classes.
 * @param targets - The target pool's classes.
 * @returns The roster entry.
 */
const twoPools = (sources: readonly string[], targets: readonly string[]): Roster => ({
  pools: (interaction) => ({
    source: qtiDescendants(interaction).filter((element) => sources.includes(element.local)),
    target: qtiDescendants(interaction).filter((element) => targets.includes(element.local)),
  }),
  shape: "directed-pair",
});

/**
 * Every QTI 3.0.1 interaction whose response names its choices, by element (as the core's
 * `interactionsOf` reads each).
 */
const roster: Readonly<Record<string, Roster>> = {
  "qti-associate-interaction": onePool("pair", ["qti-simple-associable-choice"]),
  "qti-choice-interaction": onePool("identifier", ["qti-simple-choice"]),
  "qti-gap-match-interaction": twoPools(["qti-gap-text", "qti-gap-img"], ["qti-gap"]),
  "qti-graphic-associate-interaction": onePool("pair", ["qti-associable-hotspot"]),
  "qti-graphic-gap-match-interaction": twoPools(
    ["qti-gap-text", "qti-gap-img"],
    ["qti-associable-hotspot"],
  ),
  "qti-graphic-order-interaction": onePool("identifier", ["qti-hotspot-choice"]),
  "qti-hotspot-interaction": onePool("identifier", ["qti-hotspot-choice"]),
  "qti-hottext-interaction": onePool("identifier", ["qti-hottext"]),
  "qti-inline-choice-interaction": onePool("identifier", ["qti-inline-choice"]),
  "qti-match-interaction": {
    pools: (interaction) => {
      const sets = qtiChildren(interaction).filter(
        (child) => child.local === "qti-simple-match-set",
      );
      const last = sets.at(-1);
      const associables = (set: XmlElement): readonly XmlElement[] =>
        qtiDescendants(set).filter((element) => element.local === "qti-simple-associable-choice");

      return {
        source: sets.filter((set) => set !== last).flatMap(associables),
        target: last === undefined ? [] : associables(last),
      };
    },
    shape: "directed-pair",
  },
  "qti-order-interaction": onePool("identifier", ["qti-simple-choice"]),
};

/**
 * One pool: its interaction, its ordinal, its side, its response, and its renames as they are made.
 */
interface Pool {
  readonly interaction: XmlElement;
  readonly ordinal: number;
  readonly renames: Map<string, string>;
  readonly response: string;
  readonly shape: ChoiceShape;
  readonly side: Side;
}

/**
 * An identifier with every character an NCName's later characters cannot hold written `_`, of
 * those an identifier is likely to hold: kept to ASCII, so a renamed identifier is plain.
 *
 * @param identifier - The identifier.
 * @returns It, plain.
 */
const plainName = (identifier: string): string =>
  identifier.replaceAll(regex("[^A-Za-z0-9._-]", "g"), "_");

/**
 * The expressions that read a response's own value, by its `identifier`.
 */
const responseReads: ReadonlySet<string> = new Set(["qti-correct", "qti-default", "qti-variable"]);

/**
 * The expressions that read a response but not its choices' identifiers.
 */
const blindReads: ReadonlySet<string> = new Set(["qti-map-response", "qti-map-response-point"]);

/**
 * The operators a response's value may meet a literal in, whose result names no choice.
 */
const comparisons: ReadonlySet<string> = new Set(["qti-contains", "qti-match", "qti-member"]);

/**
 * The operators of a response's value whose result names no choice and that read no literal.
 */
const valueBlind: ReadonlySet<string> = new Set(["qti-container-size", "qti-is-null"]);

/**
 * The template rules that set a response's declared values from literals.
 */
const responseSetters: ReadonlySet<string> = new Set([
  "qti-set-correct-response",
  "qti-set-default-value",
]);

/**
 * The elements that show feedback by an outcome's value: each shown where the outcome holds its
 * identifier.
 */
const feedbackClasses: ReadonlySet<string> = new Set([
  "qti-feedback-block",
  "qti-feedback-inline",
  "qti-modal-feedback",
]);

/**
 * The literals of an expression made of nothing else: a base value, or a container of them.
 *
 * @param element - The expression.
 * @returns Its base values, or `undefined` where it holds anything else.
 */
const literalsOf = (element: XmlElement): readonly XmlElement[] | undefined => {
  if (element.namespace !== qtiNamespace) {
    return undefined;
  }

  if (element.local === "qti-base-value") {
    return [element];
  }

  if (element.local !== "qti-multiple" && element.local !== "qti-ordered") {
    return undefined;
  }

  const parts = qtiChildren(element).map(literalsOf);

  return parts.every((part) => part !== undefined) ? parts.flat() : undefined;
};

/**
 * A text's value as one response's renames read it: an identifier through its pool, a pair's two
 * tokens through it, a directed pair's source through the source's and its target through the
 * target's. A text of another shape, or naming no renamed choice, is kept as written.
 *
 * @param text - The text.
 * @param shape - The response's shape.
 * @param source - The source pool's renames (an identifier or pair response's one pool).
 * @param target - The target pool's renames.
 * @returns The text renamed, or the text itself.
 */
const renamedText = (
  text: string,
  shape: ChoiceShape,
  source: ReadonlyMap<string, string>,
  target: ReadonlyMap<string, string>,
): string => {
  const tokens = collapsed(text).split(" ");
  if (shape === "identifier") {
    const [only] = tokens;

    return tokens.length === 1 && only !== undefined ? (source.get(only) ?? text) : text;
  }

  const [first, second] = tokens;
  if (tokens.length !== 2 || first === undefined || second === undefined) {
    return text;
  }

  const left = source.get(first);
  const right = (shape === "pair" ? source : target).get(second);

  return left === undefined && right === undefined ? text : `${left ?? first} ${right ?? second}`;
};

/**
 * An element with one attribute's value replaced.
 *
 * @param element - The element.
 * @param name - The attribute, in no namespace.
 * @param value - Its new value.
 * @returns The element.
 */
const withAttribute = (element: XmlElement, name: string, value: string): XmlElement => ({
  ...element,
  attributes: element.attributes.map((attribute): XmlAttribute =>
    attribute.namespace === "" && attribute.local === name ? { ...attribute, value } : attribute,
  ),
});

/**
 * An element's text, its children's text runs joined.
 *
 * @param element - The element.
 * @returns The text.
 */
const textIn = (element: XmlElement): string =>
  element.children.map((child) => (child.kind === "text" ? child.value : "")).join("");

/**
 * Rename an item's repeated choices, by the rules this module's comment gives.
 *
 * @param root - The item's `qti-assessment-item`, after the other TimeBack repairs.
 * @returns The item renamed and its renames, or why it cannot be.
 */
export const choiceIdentity = (root: XmlElement): ChoiceIdentity => {
  const body = qtiChildren(root).find((child) => child.local === "qti-item-body");
  if (body === undefined) {
    return { feedback: [], kind: "renamed", renames: [], root };
  }

  const poolOf = new Map<XmlElement, Pool>();
  const pools: Pool[] = [];
  let ordinal = 0;
  for (const interaction of qtiDescendants(body)) {
    const entry = roster[interaction.local];
    if (entry === undefined) {
      continue;
    }

    ordinal += 1;
    const response = collapsed(attributeOf(interaction, "response-identifier") ?? "");
    const read = entry.pools(interaction);
    for (const side of ["source", "target"] as const) {
      const pool: Pool = {
        interaction,
        ordinal,
        renames: new Map(),
        response,
        shape: entry.shape,
        side,
      };
      pools.push(pool);
      for (const choice of read[side]) {
        poolOf.set(choice, pool);
      }
    }
  }

  const reserved = new Set<string>();
  for (const element of [root, ...qtiDescendants(root)]) {
    const identifier = attributeOf(element, "identifier");
    if (identifier !== undefined) {
      reserved.add(collapsed(identifier));
    }
  }

  const choices = qtiDescendants(body).filter((element) => choiceClasses.has(element.local));
  const held = new Map<string, Map<string, Pool | undefined>>();
  const seenIn = new Map<Pool, Set<string>>();
  const renamedChoices = new Map<XmlElement, string>();
  for (const choice of choices) {
    const written = attributeOf(choice, "identifier");
    if (written === undefined) {
      continue;
    }

    const identifier = collapsed(written);
    const pool = poolOf.get(choice);
    const own = pool === undefined ? undefined : (seenIn.get(pool) ?? new Set<string>());
    if (pool !== undefined && own !== undefined) {
      if (own.has(identifier)) {
        return {
          detail: `give each ${choice.local} of one interaction's pool an identifier of its own: ${identifier} is borne twice in it, and no rename of a choice repeated in its own pool keeps every answer's grade (QTI 3.0.1 §5.7.1 and its siblings)`,
          kind: "refused",
          place: choice.start,
        };
      }

      own.add(identifier);
      seenIn.set(pool, own);
    }

    const classHeld = held.get(choice.local) ?? new Map<string, Pool | undefined>();
    held.set(choice.local, classHeld);
    if (!classHeld.has(identifier)) {
      classHeld.set(identifier, pool);
      continue;
    }

    if (pool === undefined || classHeld.get(identifier) === undefined) {
      return {
        detail: `place each ${choice.local} in an interaction, or give it an identifier of its own: ${identifier} is borne by a choice no interaction holds, so no response's rename reaches it (QTI 3.0.1 §5.7.1 and its siblings)`,
        kind: "refused",
        place: choice.start,
      };
    }

    if (pool.response === "") {
      return {
        detail: `bind the ${pool.interaction.local} to a response with its response-identifier: its choice ${identifier} repeats an earlier one's, and a rename is recorded by its response`,
        kind: "refused",
        place: pool.interaction.start,
      };
    }

    const base = `tb_c_${pool.ordinal}_${plainName(identifier)}`;
    let minted = base;
    for (let suffix = 2; reserved.has(minted); suffix += 1) {
      minted = `${base}_${suffix}`;
    }

    reserved.add(minted);
    classHeld.set(minted, pool);
    pool.renames.set(identifier, minted);
    renamedChoices.set(choice, minted);
  }

  if (renamedChoices.size === 0) {
    return { feedback: [], kind: "renamed", renames: [], root };
  }

  const renamedPools = pools.filter((pool) => pool.renames.size > 0);
  for (const pool of renamedPools) {
    const bound = qtiDescendants(body).filter(
      (element) =>
        roster[element.local] !== undefined &&
        collapsed(attributeOf(element, "response-identifier") ?? "") === pool.response,
    );
    if (bound.length > 1) {
      return {
        detail: `bind each interaction to a response of its own: ${pool.response} is bound by ${bound.length} interactions, so a renamed choice's response is not one interaction's`,
        kind: "refused",
        place: pool.interaction.start,
      };
    }
  }

  /**
   * Each renamed response's renames, source and target.
   */
  const responses = new Map<
    string,
    {
      readonly shape: ChoiceShape;
      readonly source: ReadonlyMap<string, string>;
      readonly target: ReadonlyMap<string, string>;
    }
  >();
  for (const pool of pools) {
    if (pool.side !== "source") {
      continue;
    }

    const target = pools.find(
      (other) => other.interaction === pool.interaction && other.side === "target",
    );
    if (pool.renames.size > 0 || (target?.renames.size ?? 0) > 0) {
      responses.set(pool.response, {
        shape: pool.shape,
        source: pool.renames,
        target: target?.renames ?? new Map(),
      });
    }
  }

  const rows = (renames: ReadonlyMap<string, string>): readonly ChoiceRename[] =>
    [...renames]
      .map(([from, to]) => ({ from, to }))
      .toSorted((left, right) => (left.from < right.from ? -1 : left.from > right.from ? 1 : 0));
  const literals = new Map<XmlElement, string>();
  const refusals: { readonly detail: string; readonly place: number }[] = [];
  const carried = new Map<string, Set<string>>();

  /**
   * Note a literal as one response's, refusing one two responses meet.
   *
   * @param literal - The literal.
   * @param response - The response.
   */
  const claim = (literal: XmlElement, response: string): void => {
    const claimed = literals.get(literal);
    if (claimed !== undefined && claimed !== response) {
      refusals.push({
        detail: `compare ${response}'s and ${claimed}'s choices apart: a literal both meet names no one response, so no rename of either is exact`,
        place: literal.start,
      });
    }

    literals.set(literal, response);
  };

  /**
   * Note the literals a set of expressions holds as one renamed response's, refusing an expression
   * that is no literal.
   *
   * @param expressions - The expressions.
   * @param response - The response.
   * @param beside - What reads them: the operator the response is compared in, or the setter.
   */
  const literalOperands = (
    expressions: readonly XmlElement[],
    response: string,
    beside: string,
  ): void => {
    for (const operand of expressions) {
      const literal = literalsOf(operand);
      if (literal === undefined) {
        refusals.push({
          detail: `give ${response} only literals beside it in ${beside}: its choices are renamed, and a ${operand.local} names no renamed choice exactly`,
          place: operand.start,
        });
      } else {
        for (const each of literal) {
          claim(each, response);
        }
      }
    }
  };

  /**
   * Note a renamed response's read: blind to its choices, compared with literals, or refused.
   *
   * @param element - The read.
   * @param parent - The expression it is an operand of.
   * @param response - The response.
   */
  const noteRead = (
    element: XmlElement,
    parent: XmlElement,
    grandparent: XmlElement | undefined,
    response: string,
  ): void => {
    if (valueBlind.has(parent.local)) {
      return;
    }

    const setter =
      parent.local === "qti-set-outcome-value"
        ? parent
        : (parent.local === "qti-multiple" || parent.local === "qti-ordered") &&
            grandparent?.local === "qti-set-outcome-value"
          ? grandparent
          : undefined;
    if (setter !== undefined) {
      const outcome = collapsed(attributeOf(setter, "identifier") ?? "");
      const carriers = carried.get(outcome) ?? new Set<string>();
      carriers.add(response);
      carried.set(outcome, carriers);
      return;
    }

    if (!comparisons.has(parent.local)) {
      refusals.push({
        detail: `read ${response} only in qti-match, qti-member, qti-contains, qti-is-null or qti-container-size: its choices are renamed, and its value carried on by ${parent.local} would name the old identifiers`,
        place: element.start,
      });
      return;
    }

    literalOperands(
      qtiChildren(parent).filter(
        (operand) =>
          !responseReads.has(operand.local) ||
          collapsed(attributeOf(operand, "identifier") ?? "") !== response,
      ),
      response,
      parent.local,
    );
  };

  /**
   * Walk the item below its root, each element with its parent, noting every use of a renamed
   * response.
   *
   * @param element - The element.
   * @param parent - Its parent.
   */
  const visit = (element: XmlElement, parent: XmlElement, grandparent: XmlElement): void => {
    const named = (name: string): string | undefined => {
      const value = attributeOf(element, name);

      return value === undefined ? undefined : collapsed(value);
    };
    const identifier = named("identifier");
    if (
      element.namespace === qtiNamespace &&
      identifier !== undefined &&
      responses.has(identifier)
    ) {
      if (responseReads.has(element.local)) {
        noteRead(element, parent, grandparent, identifier);
      } else if (responseSetters.has(element.local)) {
        literalOperands(qtiChildren(element), identifier, element.local);
      } else if (
        !blindReads.has(element.local) &&
        element.local !== "qti-response-declaration" &&
        element.local !== "qti-template-declaration" &&
        element.local !== "qti-outcome-declaration"
      ) {
        refusals.push({
          detail: `name ${identifier} only where its value is compared with literals: its choices are renamed, and ${element.local} reads it by them`,
          place: element.start,
        });
      }
    }

    for (const attribute of ["outcome-identifier", "response-identifier"]) {
      const value = named(attribute);
      if (
        element.namespace === qtiNamespace &&
        value !== undefined &&
        responses.has(value) &&
        roster[element.local] === undefined
      ) {
        refusals.push({
          detail: `show ${element.local} by an outcome, not by ${value}: its choices are renamed, and the element's identifier names the old one`,
          place: element.start,
        });
      }
    }

    for (const child of qtiChildren(element)) {
      visit(child, element, parent);
    }
  };
  for (const child of qtiChildren(root)) {
    visit(child, root, root);
  }

  const declaredResponses = new Set(
    qtiChildren(root)
      .filter((child) => child.local === "qti-response-declaration")
      .map((child) => collapsed(attributeOf(child, "identifier") ?? "")),
  );
  const feedbackRenamed = new Map<XmlElement, string>();
  const feedbackCopies = new Map<number, readonly string[]>();
  const outcomeLiterals = new Map<XmlElement, ReadonlyMap<string, string>>();
  const feedback: FeedbackRenames[] = [];
  for (const [outcome, carriers] of [...carried].toSorted(([left], [right]) =>
    left < right ? -1 : left > right ? 1 : 0,
  )) {
    /**
     * Each choice identifier the outcome may hold, to every identifier it may hold in its place
     * once renamed: a renamed carrier's new identifier, or the identifier itself where a response
     * the outcome is set from keeps it.
     */
    const aliases = new Map<string, Set<string>>();
    const renamers: ReadonlyMap<string, string>[] = [];
    let plain = false;
    for (const response of carriers) {
      const own = responses.get(response);
      if (own?.shape !== "identifier") {
        refusals.push({
          detail: `carry only an identifier response into ${outcome}: ${response}'s values are pairs, which name no feedback`,
          place: root.start,
        });
        continue;
      }

      renamers.push(own.source);
      for (const [from, to] of own.source) {
        const each = aliases.get(from) ?? new Set<string>();
        each.add(to);
        aliases.set(from, each);
      }
    }

    /**
     * Note what a set of the outcome sets it to: literals, reads of responses, and containers of
     * those; refuse anything else.
     *
     * @param expression - The expression.
     * @param literals - The outcome's literals found so far.
     */
    const noteSet = (expression: XmlElement, found: XmlElement[]): void => {
      if (expression.local === "qti-base-value") {
        found.push(expression);
      } else if (expression.local === "qti-multiple" || expression.local === "qti-ordered") {
        for (const part of qtiChildren(expression)) {
          noteSet(part, found);
        }
      } else {
        const read = collapsed(attributeOf(expression, "identifier") ?? "");
        if (!responseReads.has(expression.local) || !declaredResponses.has(read)) {
          refusals.push({
            detail: `set ${outcome} only to responses or literals: it shows feedback by renamed choices, and a ${expression.local} names no renamed choice exactly`,
            place: expression.start,
          });
        } else if (!carriers.has(read)) {
          plain = true;
        }
      }
    };

    const setTo: XmlElement[] = [];
    const shows: XmlElement[] = [];
    for (const element of qtiDescendants(root)) {
      if (collapsed(attributeOf(element, "outcome-identifier") ?? "") === outcome) {
        if (feedbackClasses.has(element.local)) {
          shows.push(element);
        } else {
          refusals.push({
            detail: `show only feedback by ${outcome}: it carries renamed choices, and ${element.local} reads it by the old ones`,
            place: element.start,
          });
        }
      }

      if (collapsed(attributeOf(element, "identifier") ?? "") !== outcome) {
        continue;
      }

      if (element.local === "qti-set-outcome-value") {
        for (const operand of qtiChildren(element)) {
          noteSet(operand, setTo);
        }
      } else if (element.local === "qti-outcome-declaration") {
        for (const value of qtiDescendants(element).filter((each) => each.local === "qti-value")) {
          setTo.push(value);
        }
      } else {
        refusals.push({
          detail: `read ${outcome} only to show feedback: it carries renamed choices, and ${element.local} reads it by the old ones`,
          place: element.start,
        });
      }
    }

    /**
     * What an identifier the outcome may hold becomes: every identifier it may stand as, the
     * identifier itself among them where a response keeps it.
     *
     * @param identifier - The identifier.
     * @returns Its forms, the identifier first where it is kept.
     */
    const formsOf = (identifier: string): readonly string[] => {
      const renamedTo = [...(aliases.get(identifier) ?? [])].toSorted();
      const kept = plain || renamers.some((renames) => !renames.has(identifier));

      return kept || renamedTo.length === 0 ? [identifier, ...renamedTo] : renamedTo;
    };

    const renames = new Map<string, string>();
    const copies: ChoiceRename[] = [];
    const kept: string[] = [];
    for (const literal of setTo) {
      const written = collapsed(textIn(literal));
      const forms = formsOf(written);
      const [only] = forms;
      if (forms.length > 1 && only === written) {
        kept.push(written);
      } else if (forms.length > 1 || only === undefined) {
        refusals.push({
          detail: `set ${outcome} to ${textIn(literal)} only where one response's choice is meant: the responses carried into it rename that choice apart, so the literal names no one of them`,
          place: literal.start,
        });
      } else if (only !== collapsed(textIn(literal))) {
        renames.set(collapsed(textIn(literal)), only);
        outcomeLiterals.set(literal, new Map([[collapsed(textIn(literal)), only]]));
      }
    }

    for (const shown of shows) {
      const identifier = collapsed(attributeOf(shown, "identifier") ?? "");
      const [first, ...others] = formsOf(identifier);
      if (first !== undefined && first !== identifier) {
        feedbackRenamed.set(shown, first);
        renames.set(identifier, first);
      }

      if (others.length > 0) {
        feedbackCopies.set(shown.start, others);
      }

      for (const other of others) {
        copies.push({ from: identifier, to: other });
      }
    }

    feedback.push({ copies, kept, outcome, renames: rows(renames) });
  }

  const [refused] = refusals.toSorted((left, right) => left.place - right.place);
  if (refused !== undefined) {
    return { kind: "refused", ...refused };
  }

  const declared = new Map<XmlElement, string>();
  for (const declaration of qtiChildren(root)) {
    const response = collapsed(attributeOf(declaration, "identifier") ?? "");
    if (declaration.local !== "qti-response-declaration" || !responses.has(response)) {
      continue;
    }

    for (const part of qtiChildren(declaration)) {
      if (part.local === "qti-correct-response" || part.local === "qti-default-value") {
        for (const value of qtiChildren(part).filter((child) => child.local === "qti-value")) {
          declared.set(value, response);
        }
      } else if (part.local === "qti-mapping") {
        for (const entry of qtiChildren(part).filter((child) => child.local === "qti-map-entry")) {
          declared.set(entry, response);
        }
      }
    }
  }

  const groupOf = new Map<XmlElement, Pool>();
  for (const [choice, pool] of poolOf) {
    if (responses.has(pool.response) && attributeOf(choice, "match-group") !== undefined) {
      groupOf.set(choice, pool);
    }
  }

  const textOfValue = (element: XmlElement, response: string): XmlElement => {
    const renames = responses.get(response);
    if (renames === undefined) {
      return element;
    }

    if (element.local === "qti-map-entry") {
      const key = attributeOf(element, "map-key") ?? "";
      const next = renamedText(key, renames.shape, renames.source, renames.target);

      return next === key ? element : withAttribute(element, "map-key", next);
    }

    const text = textIn(element);
    const next = renamedText(text, renames.shape, renames.source, renames.target);

    return next === text ? element : { ...element, children: [{ kind: "text", value: next }] };
  };

  /**
   * A map of elements read again by their places: `mapped` hands each element on with its
   * children mapped, a new object where a child changed, at the same place.
   *
   * @param byElement - The map, by element.
   * @returns It, by place.
   */
  const byPlace = <Value>(byElement: ReadonlyMap<XmlElement, Value>): ReadonlyMap<number, Value> =>
    new Map([...byElement].map(([element, value]) => [element.start, value] as const));
  const renamedAt = byPlace(renamedChoices);
  const groupAt = byPlace(groupOf);
  const shownAt = byPlace(feedbackRenamed);
  const carriedAt = byPlace(outcomeLiterals);
  const literalAt = byPlace(literals);
  const declaredAt = byPlace(declared);
  const renamed = mapped(root, (element) => {
    let next = element;
    const minted = renamedAt.get(element.start);
    if (minted !== undefined) {
      next = withAttribute(next, "identifier", minted);
    }

    const pool = groupAt.get(element.start);
    const renames = pool === undefined ? undefined : responses.get(pool.response);
    if (pool !== undefined && renames !== undefined) {
      const other =
        renames.shape === "directed-pair"
          ? pool.side === "source"
            ? renames.target
            : renames.source
          : renames.source;
      const group = collapsed(attributeOf(element, "match-group") ?? "");
      const tokens = group === "" ? [] : group.split(" ");
      const grouped = tokens.map((token) => other.get(token) ?? token).join(" ");
      if (grouped !== group) {
        next = withAttribute(next, "match-group", grouped);
      }
    }

    const shown = shownAt.get(element.start);
    if (shown !== undefined) {
      next = withAttribute(next, "identifier", shown);
    }

    const carriedRenames = carriedAt.get(element.start);
    if (carriedRenames !== undefined) {
      const text = textIn(next);
      const carriedName = carriedRenames.get(collapsed(text));

      return carriedName === undefined
        ? next
        : { ...next, children: [{ kind: "text", value: carriedName }] };
    }

    const response = literalAt.get(element.start) ?? declaredAt.get(element.start);

    return response === undefined ? next : textOfValue(next, response);
  });

  const places: Places = { next: placePast(renamed) };

  /**
   * A tree with each feedback element to copy followed by its copies.
   *
   * @param element - The tree.
   * @returns It.
   */
  const withCopies = (element: XmlElement): XmlElement => {
    const children: XmlNode[] = [];
    for (const child of element.children) {
      if (child.kind !== "element") {
        children.push(child);
        continue;
      }

      const copied = withCopies(child);
      children.push(copied);
      for (const identifier of feedbackCopies.get(child.start) ?? []) {
        children.push(withAttribute(copiedAt(copied, places), "identifier", identifier));
      }
    }

    return withChildren(element, children);
  };

  return {
    feedback,
    kind: "renamed",
    renames: [...responses]
      .toSorted(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0))
      .map(([response, { shape, source, target }]): ResponseRenames =>
        shape === "directed-pair"
          ? { response, shape, source: rows(source), target: rows(target) }
          : { pool: rows(source), response, shape },
      ),
    root: feedbackCopies.size === 0 ? renamed : withCopies(renamed),
  };
};

/**
 * A recorded answer's texts as the renamed item reads them: each response's texts through its own
 * renames, by its shape, and every other response's, and every text naming no renamed choice of its
 * response (an unoffered identifier TimeBack's client posted beside the child's), kept as written.
 * The answer given is not changed: a new one is returned.
 *
 * @param renames - The item's renames, as {@link choiceIdentity} recorded them.
 * @param posted - Each response's text, or texts, by identifier, as recorded.
 * @returns The answer, renamed.
 */
export const renamedAnswers = (
  renames: readonly ResponseRenames[],
  posted: Readonly<Record<string, string | readonly string[]>>,
): Readonly<Record<string, string | readonly string[]>> => {
  const byResponse = new Map(
    renames.map((entry) => {
      const toMap = (rows: readonly ChoiceRename[]): ReadonlyMap<string, string> =>
        new Map(rows.map(({ from, to }) => [from, to]));

      return [
        entry.response,
        entry.shape === "directed-pair"
          ? { shape: entry.shape, source: toMap(entry.source), target: toMap(entry.target) }
          : { shape: entry.shape, source: toMap(entry.pool), target: new Map<string, string>() },
      ] as const;
    }),
  );

  return Object.fromEntries(
    Object.entries(posted).map(([response, given]) => {
      const entry = byResponse.get(response);
      if (entry === undefined) {
        return [response, given];
      }

      const rename = (text: string): string =>
        renamedText(text, entry.shape, entry.source, entry.target);

      return [response, typeof given === "string" ? rename(given) : given.map(rename)];
    }),
  );
};
