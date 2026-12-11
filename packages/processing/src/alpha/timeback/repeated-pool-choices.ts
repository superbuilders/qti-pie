/**
 * TimeBack's choices that repeat an identifier within their own interaction, written apart
 * (docs/spec-readings.md, reading `census-retired-timeback-fallbacks`; QTI-service's ruling,
 * 2026-12-11: keep today's grade exactly, invent no key). QTI 3.0.1 makes a choice's identifier its
 * own (§5.7.1); TimeBack's store holds interactions two or more choices of which bear one
 * identifier (`Count dots`, three tiles all `Count dots - up to 10_1`), which the old service
 * rendered and graded by the identifier a child's choice posted, so every copy graded alike.
 *
 * {@link repeatedPoolChoices} renames each copy apart (`X` to `X_1`, `X_2`.. past every identifier
 * the item uses) and keeps every copy equivalent wherever the old identifier was compared, where
 * that is exact:
 *
 * - An identifier the item names nowhere else (no key, mapping, literal, feedback or group names it):
 *   the copies are renamed, and nothing else changes. No answer naming it was ever credited, and
 *   none naming a copy is now.
 * - An identifier a response's key, mapping or feedback names, the response read only by
 *   `match_correct`, `map_response` (a single response), matches with its key, `qti-is-null`,
 *   `qti-container-size`, or a set of an outcome its feedback is shown by: the key names a copy,
 *   and each match with the key is written so each copy class counts as the identifier counted
 *   (QTI-service's rulings, 2026-12-11). A single response's match becomes membership in the key's
 *   copies, and each mapping entry is repeated per copy. A multiple response's (identifiers, pairs
 *   or directed pairs; a match interaction's two sets apart) becomes: as many values as the key
 *   holds, and for each key value held k times exactly k of its forms, a pair's forms every pairing
 *   of its two choices' copies. A child choosing any copy is credited as the identifier was; one
 *   choosing two copies of a value the key holds once is not, as posting it twice was not. Feedback
 *   shown by a repeated identifier is written once per copy, each shown by its copy.
 *
 * Anything else (a multiple response's mapping, an ordered response's repeat, a comparison other
 * than these) is listed and left, so `choiceIdentity` refuses the item as before. The item is
 * returned itself, the same object, where no choice repeats in its own interaction.
 *
 * @module
 */
import { regex } from "arkregex";
import { collapsed } from "@bjornpagen/grizzle-text/text";
import { publishedTemplate } from "#processing/compile/document.ts";
import { copiedAt, placePast, withChildren } from "#processing/alpha/timeback/tree.ts";
import type { Places } from "#processing/alpha/timeback/tree.ts";
import { attributeOf, qtiChildren, qtiNamespace, textOf } from "#processing/xml.ts";
import type { XmlAttribute, XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * One identifier written apart, for the item's record.
 */
export interface ChoicesApart {
  /**
   * How its copies were kept equivalent: named nowhere else, or keyed and compared by membership.
   */
  readonly equivalence: "keyed" | "unnamed";
  /**
   * The identifier the copies bore.
   */
  readonly from: string;
  /**
   * The response the interaction posts.
   */
  readonly response: string;
  /**
   * The copies' new identifiers, in document order.
   */
  readonly to: readonly string[];
}

/**
 * An identifier left repeated: why no rename keeps every grade.
 */
export interface ChoicesListed {
  readonly detail: string;
  readonly identifier: string;
  readonly place: number;
  readonly response: string;
}

/**
 * An item with its repeated choices written apart, and the record.
 */
export interface RepeatedPoolChoices {
  readonly apart: readonly ChoicesApart[];
  readonly listed: readonly ChoicesListed[];
  readonly root: XmlElement;
}

/**
 * Each interaction whose choices a response names, to how its choices are pooled: by class, a
 * directed pair's source classes and target classes on their sides, and a match interaction's two
 * sets on theirs.
 */
const sides: Readonly<
  Record<string, { readonly source: readonly string[]; readonly target: readonly string[] }>
> = {
  "qti-associate-interaction": { source: ["qti-simple-associable-choice"], target: [] },
  "qti-choice-interaction": { source: ["qti-simple-choice"], target: [] },
  "qti-gap-match-interaction": { source: ["qti-gap-img", "qti-gap-text"], target: ["qti-gap"] },
  "qti-graphic-associate-interaction": { source: ["qti-associable-hotspot"], target: [] },
  "qti-graphic-gap-match-interaction": {
    source: ["qti-gap-img", "qti-gap-text"],
    target: ["qti-associable-hotspot"],
  },
  "qti-graphic-order-interaction": { source: ["qti-hotspot-choice"], target: [] },
  "qti-hotspot-interaction": { source: ["qti-hotspot-choice"], target: [] },
  "qti-hottext-interaction": { source: ["qti-hottext"], target: [] },
  "qti-inline-choice-interaction": { source: ["qti-inline-choice"], target: [] },
  "qti-match-interaction": { source: ["qti-simple-associable-choice"], target: [] },
  "qti-order-interaction": { source: ["qti-simple-choice"], target: [] },
};

/**
 * The elements shown where a variable holds their identifier: an identifier there names a value,
 * as a choice's does, where every other element's names a variable or itself. One names a choice
 * only where its outcome is set from the choice's response.
 */
const shownBy: ReadonlySet<string> = new Set([
  "qti-feedback-block",
  "qti-feedback-inline",
  "qti-modal-feedback",
  "qti-template-block",
  "qti-template-inline",
]);

/**
 * A tree's QTI elements below its root, in document order.
 *
 * @param root - The root.
 * @returns The elements.
 */
const qtiDescendants = (root: XmlElement): readonly XmlElement[] =>
  qtiChildren(root).flatMap((child) => [child, ...qtiDescendants(child)]);

/**
 * An identifier with every character an NCName's later characters cannot hold written `_`.
 *
 * @param identifier - The identifier.
 * @returns It, plain.
 */
const plainName = (identifier: string): string =>
  identifier.replaceAll(regex("[^A-Za-z0-9._-]", "g"), "_");

/**
 * An element with one attribute in no namespace set.
 *
 * @param element - The element.
 * @param name - The attribute.
 * @param value - Its value.
 * @returns The element.
 */
const withAttribute = (element: XmlElement, name: string, value: string): XmlElement => ({
  ...element,
  attributes: element.attributes.map((attribute): XmlAttribute =>
    attribute.namespace === "" && attribute.local === name ? { ...attribute, value } : attribute,
  ),
});

/**
 * A new QTI element at the next place.
 *
 * @param places - The places.
 * @param local - Its name.
 * @param attributes - Its attributes in no namespace.
 * @param children - Its children.
 * @returns The element.
 */
const made = (
  places: Places,
  local: string,
  attributes: Readonly<Record<string, string>>,
  children: readonly XmlNode[],
): XmlElement => {
  const start = places.next;
  places.next += 1;

  return {
    attributes: Object.entries(attributes).map(([name, value]) => ({
      local: name,
      namespace: "",
      value,
    })),
    children,
    kind: "element",
    local,
    namespace: qtiNamespace,
    start,
  };
};

/**
 * The texts an element names an identifier by: a value's or literal's tokens, a mapping key's, a
 * group's, and a non-choice element's identifier.
 *
 * @param element - The element.
 * @returns Its tokens.
 */
const namesIn = (element: XmlElement): readonly string[] => {
  if (element.local === "qti-value" || element.local === "qti-base-value") {
    const text = collapsed(textOf(element));

    return [text, ...text.split(" ")];
  }

  const key = attributeOf(element, "map-key");
  const group = attributeOf(element, "match-group");

  return [
    ...(key === undefined ? [] : [collapsed(key), ...collapsed(key).split(" ")]),
    ...(group === undefined ? [] : collapsed(group).split(" ")),
  ];
};

/**
 * One identifier repeated within one pool of an interaction.
 */
interface Repeat {
  readonly copies: readonly XmlElement[];
  readonly identifier: string;
  readonly response: string;
  readonly side: "source" | "target";
  readonly to: readonly string[];
}

/**
 * Each pool of an interaction: its side and its choices, in document order.
 *
 * @param interaction - The interaction.
 * @returns Its pools.
 */
const poolsOf = (
  interaction: XmlElement,
): readonly { readonly choices: readonly XmlElement[]; readonly side: "source" | "target" }[] => {
  const pooled = sides[interaction.local];
  if (pooled === undefined) {
    return [];
  }

  if (interaction.local === "qti-match-interaction") {
    return qtiChildren(interaction)
      .filter((child) => child.local === "qti-simple-match-set")
      .slice(0, 2)
      .map((set, index) => ({
        choices: qtiDescendants(set).filter(
          (each) => each.local === "qti-simple-associable-choice",
        ),
        side: index === 0 ? "source" : "target",
      }));
  }

  return [
    ...pooled.source.map((local) => ({
      choices: qtiDescendants(interaction).filter((each) => each.local === local),
      side: "source" as const,
    })),
    ...pooled.target.map((local) => ({
      choices: qtiDescendants(interaction).filter((each) => each.local === local),
      side: "target" as const,
    })),
  ];
};

/**
 * The template a response processing names, by its name, where it writes no rules of its own.
 *
 * @param processing - The response processing.
 * @returns The template's name, `match_correct` say; `undefined` where it names none or writes
 *   rules.
 */
const templateOf = (processing: XmlElement | undefined): string | undefined => {
  const template = processing === undefined ? undefined : attributeOf(processing, "template");
  if (processing === undefined || template === undefined || qtiChildren(processing).length > 0) {
    return undefined;
  }

  return collapsed(template).replace(regex("\\.xml$"), "").split("/").at(-1);
};

/**
 * Whether an element is a match of a response with its key: `qti-match` of `qti-variable` and
 * `qti-correct` of the response, in either order.
 *
 * @param element - The element.
 * @param response - The response.
 * @returns Whether it is.
 */
const isKeyMatch = (element: XmlElement, response: string): boolean => {
  const operands = qtiChildren(element);

  return (
    element.local === "qti-match" &&
    operands.length === 2 &&
    operands.some((operand) => operand.local === "qti-variable") &&
    operands.some((operand) => operand.local === "qti-correct") &&
    operands.every((operand) => collapsed(attributeOf(operand, "identifier") ?? "") === response)
  );
};

/**
 * The reads of a response that see no identifier of its value.
 */
const blind: ReadonlySet<string> = new Set(["qti-container-size", "qti-is-null"]);

/**
 * The number of ways to choose some of a count.
 *
 * @param count - The count.
 * @param some - How many are chosen.
 * @returns The number.
 */
const choose = (count: number, some: number): number =>
  some === 0 ? 1 : (choose(count - 1, some - 1) * count) / some;

/**
 * Every choice of some forms, in order.
 *
 * @param forms - The forms.
 * @param some - How many each choice holds.
 * @returns The choices.
 */
const subsetsOf = (forms: readonly string[], some: number): readonly (readonly string[])[] => {
  if (some === 0) {
    return [[]];
  }

  return forms.flatMap((form, at) =>
    subsetsOf(forms.slice(at + 1), some - 1).map((rest) => [form, ...rest]),
  );
};

/**
 * An item with each identifier repeated within one interaction's choices written apart, where an
 * exact rewrite exists, and the record.
 *
 * @param root - The item.
 * @returns The item, what was written apart, and what was listed.
 */
export const repeatedPoolChoices = (root: XmlElement): RepeatedPoolChoices => {
  const everything = qtiDescendants(root);
  const reserved = new Set(
    everything.flatMap((element) => {
      const identifier = attributeOf(element, "identifier");

      return identifier === undefined ? [] : [collapsed(identifier)];
    }),
  );
  const mint = (identifier: string, index: number): string => {
    let minted = `${plainName(identifier)}_${index + 1}`;
    for (let suffix = 2; reserved.has(minted); suffix += 1) {
      minted = `${plainName(identifier)}_${index + 1}_${suffix}`;
    }

    reserved.add(minted);

    return minted;
  };
  const processing = qtiChildren(root).find((child) => child.local === "qti-response-processing");
  const rules = processing === undefined ? [] : qtiDescendants(processing);
  const template = templateOf(processing);

  const repeats: Repeat[] = [];
  for (const interaction of everything) {
    const response = collapsed(attributeOf(interaction, "response-identifier") ?? "");
    for (const { choices, side } of poolsOf(interaction)) {
      const byIdentifier = new Map<string, XmlElement[]>();
      for (const choice of choices) {
        const written = attributeOf(choice, "identifier");
        if (written === undefined) {
          continue;
        }

        const identifier = collapsed(written);
        byIdentifier.set(identifier, [...(byIdentifier.get(identifier) ?? []), choice]);
      }

      for (const [identifier, copies] of byIdentifier) {
        if (copies.length > 1) {
          repeats.push({
            copies,
            identifier,
            response,
            side,
            to: copies.map((_, index) => mint(identifier, index)),
          });
        }
      }
    }
  }

  if (repeats.length === 0) {
    return { apart: [], listed: [], root };
  }

  const renamed = new Map<XmlElement, string>();
  const keys = new Map<XmlElement, string>();
  const entries = new Map<XmlElement, readonly string[]>();
  const feedbackForms = new Map<XmlElement, readonly string[]>();
  const keyMatches = new Map<string, (variable: XmlElement, places: Places) => XmlElement>();
  const apart: ChoicesApart[] = [];
  const listed: ChoicesListed[] = [];
  let writeTemplate = false;

  for (const response of new Set(repeats.map((repeat) => repeat.response))) {
    const own = repeats.filter((repeat) => repeat.response === response);
    const declaration = everything.find(
      (element) =>
        element.local === "qti-response-declaration" &&
        collapsed(attributeOf(element, "identifier") ?? "") === response,
    );
    const carriers = new Set(
      everything
        .filter(
          (element) =>
            element.local === "qti-set-outcome-value" &&
            qtiDescendants(element).some(
              (read) =>
                read.local === "qti-variable" &&
                collapsed(attributeOf(read, "identifier") ?? "") === response,
            ),
        )
        .map((element) => collapsed(attributeOf(element, "identifier") ?? "")),
    );
    const copiesOf = new Set(own.flatMap((repeat) => repeat.copies));
    const namingOf = (identifier: string): readonly XmlElement[] =>
      everything.filter(
        (element) =>
          !copiesOf.has(element) &&
          (namesIn(element).includes(identifier) ||
            (shownBy.has(element.local) &&
              carriers.has(collapsed(attributeOf(element, "outcome-identifier") ?? "")) &&
              collapsed(attributeOf(element, "identifier") ?? "") === identifier)),
      );
    const naming = own.flatMap((repeat) => namingOf(repeat.identifier));
    const record = (equivalence: "keyed" | "unnamed"): void => {
      for (const repeat of own) {
        repeat.copies.forEach((copy, index) => {
          renamed.set(copy, repeat.to[index] ?? repeat.identifier);
        });
        apart.push({ equivalence, from: repeat.identifier, response, to: repeat.to });
      }
    };
    const list = (detail: string): void => {
      for (const repeat of own) {
        listed.push({
          detail,
          identifier: repeat.identifier,
          place: repeat.copies[0]?.start ?? root.start,
          response,
        });
      }
    };

    if (naming.length === 0) {
      record("unnamed");
      continue;
    }

    const cardinality = collapsed(
      (declaration === undefined ? undefined : attributeOf(declaration, "cardinality")) ?? "",
    );
    const base = collapsed(
      (declaration === undefined ? undefined : attributeOf(declaration, "base-type")) ?? "",
    );
    const carriedBy = (parent: XmlElement): boolean => {
      const setter =
        parent.local === "qti-multiple" || parent.local === "qti-ordered"
          ? rules.find((each) => qtiChildren(each).includes(parent))
          : parent;

      return (
        setter?.local === "qti-set-outcome-value" &&
        carriers.has(collapsed(attributeOf(setter, "identifier") ?? ""))
      );
    };
    const reads = rules.filter(
      (element) =>
        collapsed(attributeOf(element, "identifier") ?? "") === response &&
        element.local !== "qti-set-outcome-value",
    );
    const byRules =
      reads.length > 0 &&
      reads.every((read) =>
        rules.some(
          (parent) =>
            qtiChildren(parent).includes(read) &&
            (isKeyMatch(parent, response) ||
              (read.local === "qti-variable" && (blind.has(parent.local) || carriedBy(parent)))),
        ),
      );
    const byTemplate =
      response === "RESPONSE" &&
      (template === "match_correct" || (template === "map_response" && cardinality === "single"));
    const correct =
      declaration === undefined
        ? []
        : qtiChildren(declaration)
            .filter((part) => part.local === "qti-correct-response")
            .flatMap((part) => qtiChildren(part).filter((value) => value.local === "qti-value"));
    const inKey = new Set(correct);
    const mapped = naming.some((element) => element.local === "qti-map-entry");
    if (
      declaration === undefined ||
      !naming.every((element) =>
        element.local === "qti-map-entry"
          ? qtiDescendants(declaration).includes(element)
          : shownBy.has(element.local) || inKey.has(element),
      ) ||
      !(byTemplate || byRules)
    ) {
      list(
        `${own.map((repeat) => repeat.identifier).join(", ")} of ${response} named outside its key and mapping, or ${response} read other than by a match with its key: no rewrite is checked exact there`,
      );
      continue;
    }

    /**
     * Each form a key token takes, on a side: its copies where it is repeated there, else itself.
     *
     * @param token - The token.
     * @param side - Its side.
     * @returns Its forms.
     */
    const formsOf = (token: string, side: "source" | "target"): readonly string[] =>
      own.find((repeat) => repeat.identifier === token && repeat.side === side)?.to ?? [token];
    const pairSide = (index: number): "source" | "target" =>
      base === "directedPair" && index === 1 ? "target" : "source";
    const valueForms = (text: string): readonly string[] => {
      const tokens = collapsed(text).split(" ");
      if (base === "identifier") {
        return formsOf(collapsed(text), "source");
      }

      const [left, right] = tokens;
      if (tokens.length !== 2 || left === undefined || right === undefined) {
        return [collapsed(text)];
      }

      return formsOf(left, pairSide(0)).flatMap((one) =>
        formsOf(right, pairSide(1)).map((other) => `${one} ${other}`),
      );
    };

    for (const element of naming) {
      if (shownBy.has(element.local)) {
        feedbackForms.set(element, valueForms(collapsed(attributeOf(element, "identifier") ?? "")));
      }
    }

    if (cardinality === "single" && base === "identifier") {
      for (const element of naming.filter((each) => !shownBy.has(each.local))) {
        const forms = valueForms(
          element.local === "qti-map-entry"
            ? (attributeOf(element, "map-key") ?? "")
            : textOf(element),
        );
        if (element.local === "qti-map-entry") {
          entries.set(element, forms);
        } else {
          keys.set(element, forms[0] ?? textOf(element));
        }
      }

      const [key] = correct;
      const keyForms = key === undefined ? [] : valueForms(textOf(key));
      keyMatches.set(response, (variable, places) =>
        made(places, "qti-member", {}, [
          variable,
          made(
            places,
            "qti-multiple",
            {},
            keyForms.map((form) =>
              made(places, "qti-base-value", { "base-type": "identifier" }, [
                { kind: "text", value: form },
              ]),
            ),
          ),
        ]),
      );
    } else if (
      (cardinality === "multiple" || cardinality === "ordered") &&
      ["directedPair", "identifier", "pair"].includes(base) &&
      !mapped
    ) {
      const counted = new Map<string, number>();
      for (const value of correct) {
        const text = collapsed(textOf(value));
        const seen = counted.get(text) ?? 0;
        counted.set(text, seen + 1);
        const forms = valueForms(text);
        keys.set(value, forms[seen] ?? forms[0] ?? text);
      }

      const keyForms = [...counted].map(([text, times]) => ({ forms: valueForms(text), times }));
      if (
        keyForms.some(
          ({ forms, times }) => times > forms.length || choose(forms.length, times) > 64,
        )
      ) {
        list(
          `${response}'s key repeats a value more often than it has copies, or in too many ways to write`,
        );
        continue;
      }

      if (cardinality === "ordered" && keyForms.some(({ forms }) => forms.length > 1)) {
        list(`${response} is ordered: its key's order over copies is not written`);
        continue;
      }

      keyMatches.set(response, (variable, places) => {
        const member = (form: string): XmlElement =>
          made(places, "qti-member", {}, [
            made(places, "qti-base-value", { "base-type": base }, [{ kind: "text", value: form }]),
            copiedAt(variable, places),
          ]);
        const exactly = ({
          forms,
          times,
        }: {
          readonly forms: readonly string[];
          readonly times: number;
        }): XmlElement => {
          if (forms.length === 1) {
            return member(forms[0] ?? "");
          }

          const present = (chosen: readonly string[]): XmlElement =>
            made(
              places,
              "qti-and",
              {},
              forms.map((form) =>
                chosen.includes(form) ? member(form) : made(places, "qti-not", {}, [member(form)]),
              ),
            );

          return made(places, "qti-or", {}, subsetsOf(forms, times).map(present));
        };

        return made(places, "qti-and", {}, [
          made(places, "qti-equal", { "tolerance-mode": "exact" }, [
            made(places, "qti-container-size", {}, [variable]),
            made(places, "qti-base-value", { "base-type": "integer" }, [
              { kind: "text", value: String(correct.length) },
            ]),
          ]),
          ...keyForms.map(exactly),
        ]);
      });
    } else {
      list(
        `${response} is ${cardinality} ${base}${mapped ? " with a mapping" : ""}: its copies would count apart where the identifier counted once, and no rewrite of its key is exact`,
      );
      continue;
    }

    writeTemplate ||= byTemplate && template === "match_correct";
    record("keyed");
  }

  if (renamed.size === 0) {
    return { apart, listed, root };
  }

  const places: Places = { next: placePast(root) };

  /**
   * A match of a response with its key, written as its copies' equivalent.
   *
   * @param element - The element.
   * @returns It, rewritten where it is such a match.
   */
  const keyMatched = (element: XmlElement): XmlElement => {
    const variable = qtiChildren(element).find((operand) => operand.local === "qti-variable");
    const response = collapsed(attributeOf(variable ?? element, "identifier") ?? "");
    const written = keyMatches.get(response);

    return variable === undefined || written === undefined || !isKeyMatch(element, response)
      ? element
      : written(variable, places);
  };

  /**
   * A tree with every rename, key, entry and match written.
   *
   * @param element - The tree.
   * @returns It.
   */
  const written = (element: XmlElement): XmlElement => {
    const children: XmlNode[] = [];
    for (const child of element.children) {
      if (child.kind !== "element") {
        children.push(child);
        continue;
      }

      const shown = feedbackForms.get(child);
      if (shown !== undefined) {
        const read = written(child);
        for (const form of shown) {
          children.push(withAttribute(copiedAt(read, places), "identifier", form));
        }

        continue;
      }

      const repeated = entries.get(child);
      if (repeated !== undefined) {
        for (const copy of repeated) {
          children.push(withAttribute(copiedAt(child, places), "map-key", copy));
        }

        continue;
      }

      let next = written(child);
      const minted = renamed.get(child);
      if (minted !== undefined) {
        next = withAttribute(next, "identifier", minted);
      }

      const key = keys.get(child);
      if (key !== undefined) {
        next = { ...next, children: [{ kind: "text", value: key }] };
      }

      children.push(keyMatched(next));
    }

    return withChildren(element, children);
  };

  let repaired = written(root);
  if (writeTemplate && processing !== undefined) {
    const expanded = publishedTemplate(attributeOf(processing, "template") ?? "");
    const rulesOf =
      expanded === undefined
        ? []
        : qtiChildren(expanded).map((rule) => written(copiedAt(rule, places)));
    repaired = withChildren(
      repaired,
      repaired.children.map((child): XmlNode =>
        child.kind === "element" && child.start === processing.start
          ? {
              ...child,
              attributes: child.attributes.filter(
                (attribute) => attribute.namespace !== "" || attribute.local !== "template",
              ),
              children: rulesOf,
            }
          : child,
      ),
    );
  }

  return { apart, listed, root: repaired };
};
