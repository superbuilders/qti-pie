/**
 * Fallback `multi-correct-single`: a response declared `cardinality="single"` whose
 * qti-correct-response writes several qti-value elements, which QTI 3.0.1 refuses (IM §8.17
 * CardinalityEnum, single: "a single value"; the core: `value-cardinality`), is read in the QTI
 * form with the same verdicts. TimeBack's old service kept every non-empty value as the correct
 * response's list (beyond-qti-2 0f3d7b96, `process.ts:276-305`, `correctResponsesOf`): qti-match
 * matched a posted single value equal to ANY of them (`comparison.ts:168-181`), string-match with
 * substring read the first (`comparison.ts:160-162`), numeric operators the first
 * (`values.ts:170-176`), and an item with no processing or a match template matched any.
 *
 * This is STORE-DECLARE's content rule `multi-correct-single` (rules/multi-correct-single/rule.ts,
 * sha256 7347ea4d1b3162dda23d0ba6d619a2f3739e291156e35104338f1a97090ecf55) in its `memory` mode,
 * the reading the rule names for qti-pie (it also trims an item an outside grader grades, whose
 * stored XML the grader keeps reading), ported in its algorithm: the declaration keeps its first
 * non-empty value (a numeric response its first number), every `qti-match(X, qti-correct R)`
 * becomes `qti-or` of it and one match per other distinct value, a match template is written inline
 * so expanded, an item with no processing gets the old service's default program inline, and a
 * response bound to an interaction that takes several values is declared multiple. An item the rule
 * does not handle is read as stored.
 *
 * @module
 */
import { regex } from "arkregex";
import { descendantsOf, parseTree, treeAttribute } from "#processing/alpha/timeback-xml/tree.ts";
import type { TreeElement } from "#processing/alpha/timeback-xml/tree.ts";

/**
 * The operators that read a correct response's first value only.
 */
const firstValue: ReadonlySet<string> = new Set([
  "qti-equal",
  "qti-equal-rounded",
  "qti-gt",
  "qti-gte",
  "qti-lt",
  "qti-lte",
  "qti-duration-lt",
  "qti-duration-gte",
]);

/**
 * The published templates whose program is match(RESPONSE, correct(RESPONSE)).
 */
const matchTemplates: ReadonlySet<string> = new Set(["match_correct", "CC2_match"]);

/**
 * A run of XML white space.
 */
const whiteRun = regex("[\\t\\n\\r ]+", "g");

/**
 * A value collapsed.
 *
 * @param text - The value.
 * @returns It collapsed and trimmed.
 */
const collapse = (text: string): string => text.replace(whiteRun, " ").trim();

/**
 * Whether a boolean attribute's value is true.
 *
 * @param value - The value.
 * @returns Whether it is.
 */
const isTrue = (value: string | undefined): boolean =>
  value !== undefined && (collapse(value) === "true" || collapse(value) === "1");

/**
 * An element's children of a name.
 *
 * @param element - The element.
 * @param local - The name.
 * @returns The children.
 */
const kids = (element: TreeElement, local: string): readonly TreeElement[] =>
  element.children.filter((child) => child.local === local);

/**
 * A response the rule rewrites: its identifier, its other values as base values, and its dropped
 * text keys.
 */
interface Affected {
  readonly identifier: string;
  readonly others: readonly string[];
}

/**
 * Element content as text: CDATA kept, comments, PIs and tags dropped, references decoded.
 */
const contentPieces = regex(
  "<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>|<!--[\\s\\S]*?-->|<\\?[\\s\\S]*?\\?>|<[^>]*>|&(#x[0-9A-Fa-f]+|#[0-9]+|[A-Za-z]+);",
  "g",
);

/**
 * The five predefined entities.
 */
const entities: ReadonlyMap<string, string> = new Map([
  ["lt", "<"],
  ["gt", ">"],
  ["amp", "&"],
  ["quot", '"'],
  ["apos", "'"],
]);

/**
 * The text of element content.
 *
 * @param raw - The content as written.
 * @returns Its text.
 */
const textOf = (raw: string): string =>
  raw.replace(
    contentPieces,
    (_whole: string, cdata: string | undefined, ref: string | undefined) => {
      if (cdata !== undefined) {
        return cdata;
      }

      if (ref === undefined) {
        return "";
      }

      if (ref.startsWith("#")) {
        return String.fromCodePoint(
          ref[1] === "x" ? Number.parseInt(ref.slice(2), 16) : Math.trunc(Number(ref.slice(1))),
        );
      }

      return entities.get(ref) ?? `&${ref};`;
    },
  );

/**
 * `&`, `<`, `>`.
 */
const ampersand = regex("&", "g");

const lessThan = regex("<", "g");

const greaterThan = regex(">", "g");

/**
 * Text written as element content.
 *
 * @param text - The text.
 * @returns It escaped.
 */
const escapeText = (text: string): string =>
  text.replace(ampersand, "&amp;").replace(lessThan, "&lt;").replace(greaterThan, "&gt;");

/**
 * Zero-width characters.
 */
const zeroWidth = regex("[\\u200B\\uFEFF\\u200C\\u200D]", "g");

const whiteOrNbsp = regex("[\\s\\u00A0]+", "g");

const singleQuotes = regex("[\\u2018\\u2019\\u201B\\u02BC]", "g");

const doubleQuotes = regex("[\\u201C\\u201D\\u201F]", "g");

const dashes = regex("[\\u2010\\u2011\\u2012\\u2013\\u2014\\u2015\\u2212\\u00AD]", "g");

const thousands = regex("^[+-]?\\d{1,3}(?:,\\d{3})+(?=(\\.\\d*)?$)");

const comma = regex(",", "g");

const integerSpelling = regex("^([+-]?)0*(0|[1-9]\\d*)(?:\\.0*)?$");

const floatSpelling = regex("^[+-]?(\\d+(\\.\\d*)?|\\.\\d+)([eE][+-]?\\d+)?$");

/**
 * The spelling the old service compares a value of an integer or float declaration by
 * (`values.ts:294-316`, after `normalize-text.ts:18-41`), or `undefined` where it reads the value
 * as no number.
 *
 * @param value - The value.
 * @param base - The declaration's base type.
 * @returns The spelling.
 */
const numericSpelling = (value: string, base: "float" | "integer"): string | undefined => {
  const normalized = value
    .replace(zeroWidth, "")
    .replace(whiteOrNbsp, " ")
    .trim()
    .replace(singleQuotes, "'")
    .replace(doubleQuotes, '"')
    .replace(dashes, "-");
  const text = thousands.test(normalized) ? normalized.replace(comma, "") : normalized;
  if (base === "integer") {
    const match = integerSpelling.exec(text);
    const digits = match?.[2];
    if (match === null || digits === undefined) {
      return undefined;
    }

    return match[1] === "-" && digits !== "0" ? `-${digits}` : digits;
  }

  if (!floatSpelling.test(text)) {
    return undefined;
  }

  const number = Number(text);

  return Number.isFinite(number) ? String(number) : undefined;
};

/**
 * The in-process operator the old service grades; any other nulls every qti-correct.
 */
const localOperator = "com.alpha-1edtech.AlgebraicEquivalence";

/**
 * An edit: replace [start, end) with text.
 */
interface Edit {
  readonly end: number;
  readonly start: number;
  readonly text: string;
}

/**
 * Everything up to a URI's last `/`, and a trailing `.xml`.
 */
const beforeLastSlash = regex("^.*/");

const xmlSuffix = regex("\\.xml$");

/**
 * A lexical integer, and a lexical float or double.
 */
const lexicalInteger = regex("^[ \\t\\r\\n]*[+-]?\\d+[ \\t\\r\\n]*$");

const lexicalFloat = regex(
  "^[ \\t\\r\\n]*([+-]?(\\d+(\\.\\d*)?|\\.\\d+)([eE][+-]?\\d+)?|-?INF|NaN)[ \\t\\r\\n]*$",
);

/**
 * Trailing white space.
 */
const trailingWhite = regex("[ \\t\\r\\n]*$");

/**
 * What the declarations pass found.
 */
interface Found {
  readonly affected: ReadonlyMap<string, Affected>;
  readonly edits: readonly Edit[];
  readonly firstNumberKept: ReadonlySet<string>;
  readonly multiple: ReadonlySet<string>;
}

/**
 * The item's facts the passes share.
 */
interface Item {
  readonly prefix: string;
  readonly root: TreeElement;
  readonly rp: TreeElement | undefined;
  readonly xml: string;
}

/**
 * Whether the processing reads a response only as text: match or string-match against its own
 * correct response, itself or a string base value, or is-null.
 *
 * @param item - The item.
 * @param id - The response.
 * @returns Whether it does.
 */
const readsAsText = (item: Item, id: string): boolean =>
  (item.rp === undefined ? [] : descendantsOf(item.rp)).every((element) => {
    if (
      treeAttribute(element, "identifier") !== id ||
      !["qti-variable", "qti-correct", "qti-map-response", "qti-default"].includes(element.local)
    ) {
      return true;
    }

    const operator = element.parent;
    if (operator?.local === "qti-is-null") {
      return true;
    }

    return (
      (operator?.local === "qti-match" || operator?.local === "qti-string-match") &&
      operator.children.every(
        (child) =>
          ((child.local === "qti-variable" || child.local === "qti-correct") &&
            treeAttribute(child, "identifier") === id) ||
          (child.local === "qti-base-value" &&
            collapse(treeAttribute(child, "base-type") ?? "") === "string"),
      )
    );
  });

/**
 * The rewrite of one single response with several correct values, read as one key and others.
 */
interface KeysRead {
  readonly affected: Affected;
  readonly edits: readonly Edit[];
  /**
   * Whether the kept value is not the first non-empty one (a text key stood first).
   */
  readonly numberKept: boolean;
}

/**
 * A declaration's correct values, as the declarations pass reads them.
 */
interface Keys {
  readonly decl: TreeElement;
  readonly first: TreeElement;
  readonly identifier: string;
  readonly last: TreeElement;
  readonly values: readonly TreeElement[];
}

/**
 * The text a value's content writes.
 *
 * @param xml - The document.
 * @param value - The qti-value.
 * @returns Its content as written.
 */
const rawOf = (xml: string, value: TreeElement): string =>
  xml.slice(value.contentStart, value.closeStart);

/**
 * A value the old service compares as text has no numeric spelling.
 */
const noSpelling: string | undefined = undefined;

/**
 * A declaration's values as the old service compares them.
 */
interface Spellings {
  readonly base: string;
  readonly spelled: readonly (string | undefined)[];
  readonly textual: boolean;
}

/**
 * How the old service compares a declaration's values: its base type, or string where a numeric
 * response with text keys is read only as text; and each value's numeric spelling.
 *
 * @param item - The item.
 * @param keys - The declaration's values.
 * @param texts - Each value's text.
 * @returns The base type and spellings, and whether the declaration becomes a string.
 */
const spellingsOf = (item: Item, keys: Keys, texts: readonly string[]): Spellings => {
  const declared = treeAttribute(keys.decl, "base-type") ?? "string";
  const numericDeclared = declared === "integer" || declared === "float";
  const numbers = texts.map((text) =>
    text !== "" && (declared === "integer" || declared === "float")
      ? numericSpelling(text, declared)
      : undefined,
  );
  const textual =
    numericDeclared &&
    texts.some((text, index) => text !== "" && numbers[index] === undefined) &&
    readsAsText(item, keys.identifier);
  const base = textual ? "string" : declared;
  const numeric = base === "integer" || base === "float";

  return {
    base,
    spelled: numeric ? numbers : texts.map((): string | undefined => noSpelling),
    textual,
  };
};

/**
 * The rewrite of one single response with several correct values: one value kept (the first
 * non-empty one, a numeric response's first number), the others as base values.
 *
 * @param item - The item.
 * @param keys - The declaration's values.
 * @returns The rewrite.
 */
const singleKeys = (item: Item, keys: Keys): KeysRead => {
  const { prefix, xml } = item;
  const { decl, first, identifier, last, values } = keys;
  const edits: Edit[] = [];
  const texts = values.map((value) => textOf(rawOf(xml, value)));
  const firstNonEmpty = Math.max(
    0,
    texts.findIndex((text) => text !== ""),
  );
  const { base, spelled, textual } = spellingsOf(item, keys, texts);
  const baseAttribute = decl.attrs.find((each) => each.name === "base-type");
  if (textual && baseAttribute !== undefined) {
    edits.push({ end: baseAttribute.valueEnd, start: baseAttribute.valueStart, text: "string" });
  }

  const numeric = base === "integer" || base === "float";
  const kept = spelled.some((number) => number !== undefined)
    ? spelled.findIndex((number) => number !== undefined)
    : firstNonEmpty;
  const baseValueOf = (index: number): string => {
    const escaped = escapeText(texts[index] ?? "");

    return `<${prefix}qti-base-value base-type="${base}">${spelled[index] ?? escaped}</${prefix}qti-base-value>`;
  };
  const keptValue = baseValueOf(kept);
  const others: string[] = [];
  for (const [index, text] of texts.entries()) {
    const each = baseValueOf(index);
    if (
      text !== "" &&
      !(numeric && spelled[index] === undefined) &&
      each !== keptValue &&
      !others.includes(each)
    ) {
      others.push(each);
    }
  }

  const keptElement = values[kept];
  const keptSpelling = spelled[kept];
  const lexical = base === "integer" ? lexicalInteger : lexicalFloat;
  if (
    keptElement !== undefined &&
    keptSpelling !== undefined &&
    !lexical.test(rawOf(xml, keptElement))
  ) {
    edits.push({
      end: keptElement.closeStart,
      start: keptElement.contentStart,
      text: keptSpelling,
    });
  }

  if (keptElement !== undefined && kept > 0) {
    edits.push({ end: keptElement.start, start: first.start, text: "" });
  }

  if (keptElement !== undefined && keptElement !== last) {
    edits.push({ end: last.end, start: keptElement.end, text: "" });
  }

  return { affected: { identifier, others }, edits, numberKept: kept !== firstNonEmpty };
};

/**
 * A declaration's correct values where it is a single response with several, else `undefined`.
 *
 * @param decl - The declaration.
 * @returns Its values.
 */
const keysOf = (decl: TreeElement): Keys | undefined => {
  const corrects = kids(decl, "qti-correct-response");
  const [correct] = corrects;
  const values = correct === undefined ? [] : kids(correct, "qti-value");
  const [first] = values;
  const last = values.at(-1);

  return collapse(treeAttribute(decl, "cardinality") ?? "") === "single" &&
    corrects.length === 1 &&
    values.length >= 2 &&
    first !== undefined &&
    last !== undefined
    ? { decl, first, identifier: treeAttribute(decl, "identifier") ?? "", last, values }
    : undefined;
};

/**
 * Whether an interaction bound to a response takes several values.
 *
 * @param root - The item.
 * @param identifier - The response.
 * @returns Whether one does.
 */
const takesSeveral = (root: TreeElement, identifier: string): boolean =>
  descendantsOf(root).some(
    (element) =>
      element.local.endsWith("-interaction") &&
      treeAttribute(element, "response-identifier") === identifier &&
      [treeAttribute(element, "max-choices"), treeAttribute(element, "max-associations")].some(
        (max) => max !== undefined && collapse(max) !== "1",
      ),
  );

/**
 * The declarations pass: each single response with several correct values, its edits.
 *
 * @param item - The item.
 * @returns What it found, `undefined` where the rule does not handle the item.
 */
const declarationsPass = (item: Item): Found | undefined => {
  const edits: Edit[] = [];
  const affected = new Map<string, Affected>();
  const multiple = new Set<string>();
  const firstNumberKept = new Set<string>();
  for (const keys of kids(item.root, "qti-response-declaration").flatMap((decl) => {
    const found = keysOf(decl);

    return found === undefined ? [] : [found];
  })) {
    if (affected.has(keys.identifier)) {
      return undefined;
    }

    const cardinality = keys.decl.attrs.find((each) => each.name === "cardinality");
    if (takesSeveral(item.root, keys.identifier) && cardinality !== undefined) {
      edits.push({ end: cardinality.valueEnd, start: cardinality.valueStart, text: "multiple" });
      multiple.add(keys.identifier);
    } else {
      const read = singleKeys(item, keys);
      for (const edit of read.edits) {
        edits.push(edit);
      }

      affected.set(keys.identifier, read.affected);
      if (read.numberKept) {
        firstNumberKept.add(keys.identifier);
      }
    }
  }

  return { affected, edits, firstNumberKept, multiple };
};

/**
 * Whether every read of a response made multiple is a read it survives: is-null, or
 * match(variable, correct) of it alone; and every qti-correct of an affected response lies in the
 * processing.
 *
 * @param item - The item.
 * @param found - What the declarations pass found.
 * @returns Whether the rule handles the item.
 */
const readsHandled = (item: Item, found: Found): boolean => {
  const { root, rp } = item;
  const correctsInside = descendantsOf(root).every(
    (element) =>
      element.local !== "qti-correct" ||
      !found.affected.has(treeAttribute(element, "identifier") ?? "") ||
      (rp !== undefined && element.start > rp.start && element.end <= rp.end),
  );

  return (
    correctsInside &&
    (rp === undefined ? [] : descendantsOf(rp)).every((element) => {
      const id = treeAttribute(element, "identifier") ?? "";
      if (
        !found.multiple.has(id) ||
        (element.local !== "qti-variable" &&
          element.local !== "qti-correct" &&
          element.local !== "qti-map-response")
      ) {
        return true;
      }

      const operator = element.parent;
      const pair =
        operator?.children.length === 2 &&
        operator.children.every((child) => treeAttribute(child, "identifier") === id) &&
        operator.children.some((child) => child.local === "qti-variable") &&
        operator.children.some((child) => child.local === "qti-correct");

      return operator?.local === "qti-is-null" || (operator?.local === "qti-match" && pair);
    })
  );
};

/**
 * Qti-or of an operator as written and one copy per other value, its qti-correct replaced.
 *
 * @param item - The item.
 * @param operator - The operator.
 * @param correct - Its qti-correct.
 * @param affected - The response.
 * @returns The expansion.
 */
const anyOf = (
  item: Item,
  operator: TreeElement,
  correct: TreeElement,
  affected: Affected,
): string => {
  const { prefix, xml } = item;
  const text = xml.slice(operator.start, operator.end);
  const at = correct.start - operator.start;

  return affected.others.length === 0
    ? text
    : `<${prefix}qti-or>${text}${affected.others
        .map((each) => text.slice(0, at) + each + text.slice(at + (correct.end - correct.start)))
        .join("")}</${prefix}qti-or>`;
};

/**
 * The expansions of the rules' operators that read an affected correct response.
 *
 * @param item - The item.
 * @param found - What the declarations pass found.
 * @param rp - The processing, with rules.
 * @returns The edits, `undefined` where the rule does not handle the item.
 */
const rulesPass = (item: Item, found: Found, rp: TreeElement): Edit[] | undefined => {
  const edits: Edit[] = [];
  for (const element of descendantsOf(rp)) {
    const affected =
      element.local === "qti-correct"
        ? found.affected.get(treeAttribute(element, "identifier") ?? "")
        : undefined;
    const operator = element.parent;
    if (affected !== undefined && operator !== undefined) {
      if (firstValue.has(operator.local)) {
        if (found.firstNumberKept.has(affected.identifier)) {
          return undefined;
        }
      } else {
        const expands =
          operator.local === "qti-match" ||
          operator.local === "qti-custom-operator" ||
          (operator.local === "qti-string-match" && !isTrue(treeAttribute(operator, "substring")));
        if (!expands && operator.local !== "qti-string-match") {
          return undefined;
        }

        if (expands && affected.others.length > 0) {
          const nested = descendantsOf(operator).filter(
            (each) =>
              each.local === "qti-correct" &&
              found.affected.has(treeAttribute(each, "identifier") ?? ""),
          );
          if (nested.length !== 1) {
            return undefined;
          }

          edits.push({
            end: operator.end,
            start: operator.start,
            text: anyOf(item, operator, element, affected),
          });
        }
      }
    }
  }

  return edits;
};

/**
 * Match(var, correct) of a response, or qti-or of it and one match per other value.
 *
 * @param item - The item.
 * @param found - What the declarations pass found.
 * @param identifier - The response.
 * @returns The expression.
 */
const matchOf = (item: Item, found: Found, identifier: string): string => {
  const { prefix } = item;
  const open = `<${prefix}qti-match><${prefix}qti-variable identifier="${identifier}"/>`;
  const text = `${open}<${prefix}qti-correct identifier="${identifier}"/></${prefix}qti-match>`;
  const affected = found.affected.get(identifier);

  return affected === undefined || affected.others.length === 0
    ? text
    : `<${prefix}qti-or>${text}${affected.others
        .map((each) => `${open}${each}</${prefix}qti-match>`)
        .join("")}</${prefix}qti-or>`;
};

/**
 * If (condition) SCORE = 1 else SCORE = 0.
 *
 * @param prefix - The prefix.
 * @param condition - The condition.
 * @returns The rule.
 */
const scoreIfElse = (prefix: string, condition: string): string => {
  const set = (value: string): string =>
    `<${prefix}qti-set-outcome-value identifier="SCORE"><${prefix}qti-base-value base-type="float">${value}</${prefix}qti-base-value></${prefix}qti-set-outcome-value>`;

  return `<${prefix}qti-response-condition><${prefix}qti-response-if>${condition}${set("1")}</${prefix}qti-response-if><${prefix}qti-response-else>${set("0")}</${prefix}qti-response-else></${prefix}qti-response-condition>`;
};

/**
 * The edit of a processing that names a template: a match template over RESPONSE written inline,
 * expanded.
 *
 * @param item - The item.
 * @param found - What the declarations pass found.
 * @param rp - The processing, with no rules.
 * @returns The edits, `undefined` where the rule does not handle the item.
 */
const templatePass = (item: Item, found: Found, rp: TreeElement): Edit[] | undefined => {
  const { prefix, xml } = item;
  const template = treeAttribute(rp, "template");
  const name =
    template === undefined
      ? undefined
      : template.trim().replace(beforeLastSlash, "").replace(xmlSuffix, "");
  const affected = found.affected.get("RESPONSE");
  if (name === "CC2_match_basic" && affected !== undefined) {
    return undefined;
  }

  if (
    name === undefined ||
    !matchTemplates.has(name) ||
    affected === undefined ||
    affected.others.length === 0
  ) {
    return [];
  }

  const kept = rp.attrs.filter(
    (each) => each.name !== "template" && each.name !== "template-location",
  );
  const start = `<${rp.name}${kept.map((each) => ` ${xml.slice(each.start, each.valueEnd + 1)}`).join("")}>`;

  return [
    {
      end: rp.end,
      start: rp.start,
      text: `${start}${scoreIfElse(prefix, matchOf(item, found, "RESPONSE"))}</${rp.name}>`,
    },
  ];
};

/**
 * The edit of an item with no processing: the old service's default program, written inline.
 *
 * @param item - The item.
 * @param found - What the declarations pass found.
 * @returns The edits.
 */
const defaultProgram = (item: Item, found: Found): Edit[] => {
  const { prefix, root, xml } = item;
  if (![...found.affected.values()].some((each) => each.others.length > 0)) {
    return [];
  }

  const ids = kids(root, "qti-response-declaration").flatMap((decl) => {
    const id = treeAttribute(decl, "identifier");

    return id === undefined ? [] : [id];
  });
  const matches = ids.map((id) => matchOf(item, found, id));
  const [only] = matches;
  const condition =
    matches.length === 1 && only !== undefined
      ? only
      : `<${prefix}qti-and>${matches.join("")}</${prefix}qti-and>`;
  const program = `<${prefix}qti-response-processing>${scoreIfElse(prefix, condition)}</${prefix}qti-response-processing>`;
  const [body] = kids(root, "qti-item-body");
  if (body !== undefined) {
    const indent = trailingWhite.exec(xml.slice(0, body.start))?.[0] ?? "";

    return [{ end: body.end, start: body.end, text: indent + program }];
  }

  const next = root.children.find(
    (child) => child.local === "qti-modal-feedback" || child.local === "qti-feedback-block",
  );
  const at = next === undefined ? root.closeStart : next.start;

  return [{ end: at, start: at, text: program }];
};

/**
 * The item read as the rule's memory mode writes it, or `undefined` where the rule leaves it (out
 * of its class, or a case it does not handle).
 *
 * @param xml - The item's XML.
 * @returns The rewritten XML, or `undefined` for no change.
 */
export const multiCorrectSingle = (xml: string): string | undefined => {
  const root = xml.includes("qti-correct-response") ? parseTree(xml) : undefined;
  const processings = root === undefined ? [] : kids(root, "qti-response-processing");
  if (root?.local !== "qti-assessment-item" || processings.length > 1) {
    return undefined;
  }

  const prefix = root.name.slice(0, root.name.length - root.local.length);
  const [rp] = processings;
  const item: Item = { prefix, root, rp, xml };
  const found = declarationsPass(item);
  if (
    found === undefined ||
    (found.affected.size === 0 && found.multiple.size === 0) ||
    !readsHandled(item, found)
  ) {
    return undefined;
  }

  const correctIsNull = descendantsOf(root).some(
    (element) =>
      element.local === "qti-custom-operator" &&
      (treeAttribute(element, "class") ?? "") !== localOperator,
  );
  let program: Edit[] | undefined = [];
  if (correctIsNull) {
    program = [];
  } else if (rp !== undefined && rp.children.length > 0) {
    program = rulesPass(item, found, rp);
  } else if (rp === undefined) {
    program = defaultProgram(item, found);
  } else {
    program = templatePass(item, found, rp);
  }

  if (program === undefined) {
    return undefined;
  }

  const edits = [...found.edits, ...program].toSorted((left, right) => left.start - right.start);
  if (edits.some((edit, index) => index > 0 && edit.start < (edits[index - 1]?.end ?? 0))) {
    return undefined;
  }

  let out = xml;
  for (const edit of edits.toReversed()) {
    out = out.slice(0, edit.start) + edit.text + out.slice(edit.end);
  }

  return out === xml ? undefined : out;
};
