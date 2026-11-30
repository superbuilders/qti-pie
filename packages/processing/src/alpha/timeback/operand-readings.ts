/**
 * Dated TimeBack fallbacks over the operands of response processing (docs/spec-readings.md, reading
 * `dated-timeback-fallbacks`): shapes TimeBack's store holds that QTI 3.0.1 types otherwise, each
 * read as TimeBack's old service (beyond-qti-2 0f3d7b96) evaluated it, in memory, the stored item
 * never written. Every one of them was a live item a student answered that the old service graded
 * and qti-pie refused (TB-QTI-BACKTEST run b3ecde2c / c7e319ff, class `new-refused`, lane EDGE-4):
 *
 * - `numeric-match-literal`: a `qti-match` or `qti-string-match` (no `substring`) of a single float
 *   or integer variable and a string literal that reads as a number of the variable's type
 *   (`21,952`, `50.0`) compares the variable with that number; a match of a single string variable
 *   and a float or integer literal compares it with the literal's number written as text (`2`). The
 *   old service compared both operands as text (`comparison.ts:134-188`), a number literal written
 *   from its number (`built-in.ts:55-79`); a number response's text is already read as its number
 *   (`typed-number-reading`), so the literal is read the same way.
 * - `unreadable-number-literal`: inside a `qti-or`, a `qti-match` of a numeric variable and a numeric
 *   literal no number of its type spells (`$39` written as an integer) is dropped where a sibling
 *   matches the same variable. The old service compared texts, and no number's text is `$39`: false
 *   where the variable has a value, NULL where it has none, as the sibling is.
 * - `match-operand-run`: a `qti-match` of more than two operands reads as the `qti-or` of its first
 *   operand matched with each of the others. The old service read the first two alone
 *   (`comparison.ts:68-84`); the run lists the spellings of one key (`-3`, `-3.0`, `-3.00`), which
 *   its correct response lists too, so every spelling the author wrote earns the credit the first
 *   did (main's ruling of 2026-11-29: leniency within the author's own key is better).
 * - `match-container-member`: a `qti-match` of a multiple or ordered variable and a single expression
 *   reads as `qti-member` of the single in the container. The old service compared a single text
 *   with each of the container's (`comparison.ts:160-176`), membership.
 * - `member-single-container`: a `qti-member` whose container operand is a single expression reads it
 *   as a container of that one value (`qti-multiple`). The old service read a single value as a
 *   container of itself (`containers.ts:169-176`).
 * - `single-into-container-outcome`: a `qti-set-outcome-value` setting a multiple or ordered outcome
 *   to a single expression sets it to the container of that one value. The old service stored the
 *   value unchecked (`response-rules.ts:95-135`); every such outcome is an inline feedback set.
 * - `later-response-if`: a `qti-response-if` after a `qti-response-condition`'s first branch reads as
 *   a `qti-response-else-if`, and whatever follows the condition's `qti-response-else` is dropped.
 *   The old service ran the first true branch of every if and else-if in order, the else ending the
 *   walk (`response-rules.ts:56-66`).
 * - `fractional-point`: a point response whose declared values hold a coordinate no integer is (`3.5
 *   -2`, a coordinate plane plotted in halves) is declared a string response, where the item's
 *   rules read it only by matching it, testing it for NULL or reading its correct response. QTI
 *   3.0.1's point is two integers (IM 6.1 baseType); the old service compared point values as text
 *   (`comparison.ts:203-215`), as a string response compares.
 *
 * They go with the other dated fallbacks, by `removeLegacyMaximumBy`; the permanent form of each is
 * content written as QTI 3.0.1 types it.
 *
 * @module
 */
import { regex } from "arkregex";
import { typedNumber } from "#processing/alpha/timeback-responses.ts";
import { readValue, writeValue } from "#processing/lexical.ts";
import { attributeOf, qtiChildren, qtiNamespace, textOf } from "#processing/xml.ts";
import type { XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * A variable's declared type.
 */
interface Declared {
  readonly base: string | undefined;
  readonly cardinality: string | undefined;
}

/**
 * The declarations an item's variables are typed by.
 */
const declarationKinds: ReadonlySet<string> = new Set([
  "qti-outcome-declaration",
  "qti-response-declaration",
  "qti-template-declaration",
]);

/**
 * The expressions whose value is a declared variable's: its value, correct response or default.
 */
const variableReads: ReadonlySet<string> = new Set(["qti-correct", "qti-default", "qti-variable"]);

/**
 * Each declared variable's type, by identifier.
 *
 * @param root - The item.
 * @returns The types.
 */
const declarationsOf = (root: XmlElement): ReadonlyMap<string, Declared> =>
  new Map(
    qtiChildren(root)
      .filter((child) => declarationKinds.has(child.local))
      .flatMap((child) => {
        const identifier = attributeOf(child, "identifier");

        return identifier === undefined
          ? []
          : [
              [
                identifier,
                {
                  base: attributeOf(child, "base-type"),
                  cardinality: attributeOf(child, "cardinality"),
                },
              ] as const,
            ];
      }),
  );

/**
 * Whether an element is a QTI element of a local name.
 *
 * @param element - The element.
 * @param local - The local name.
 * @returns Whether it is.
 */
const isQti = (element: XmlElement, local: string): boolean =>
  element.namespace === qtiNamespace && element.local === local;

/**
 * The type an expression states without being evaluated: a variable read's declaration's, a base
 * value's own (single), a container constructor's cardinality; none for any other expression.
 *
 * @param element - The expression.
 * @param declared - The item's declarations.
 * @returns Its stated type.
 */
const statedType = (element: XmlElement, declared: ReadonlyMap<string, Declared>): Declared => {
  if (element.namespace !== qtiNamespace) {
    return { base: undefined, cardinality: undefined };
  }

  if (variableReads.has(element.local)) {
    return (
      declared.get(attributeOf(element, "identifier") ?? "") ?? {
        base: undefined,
        cardinality: undefined,
      }
    );
  }

  if (element.local === "qti-base-value") {
    return { base: attributeOf(element, "base-type"), cardinality: "single" };
  }

  return element.local === "qti-multiple" || element.local === "qti-ordered"
    ? { base: undefined, cardinality: element.local.slice("qti-".length) }
    : { base: undefined, cardinality: undefined };
};

/**
 * Whether an expression is a read of a declared variable (its value, correct response or default).
 *
 * @param element - The expression.
 * @returns Whether it is.
 */
const isVariableRead = (element: XmlElement): boolean =>
  element.namespace === qtiNamespace && variableReads.has(element.local);

/**
 * The place past every element's of a tree: where a new element stands, as the core places a
 * published template's elements past the document's.
 *
 * @param element - The tree's root.
 * @returns The first place no element of it holds.
 */
const placePast = (element: XmlElement): number => {
  let past = element.start + 1;
  for (const child of element.children) {
    if (child.kind === "element") {
      past = Math.max(past, placePast(child));
    }
  }

  return past;
};

/**
 * A maker of new QTI elements, each at its own place past the tree's.
 */
type Make = (local: string, children: readonly XmlNode[]) => XmlElement;

/**
 * A maker of new elements for a tree.
 *
 * @param root - The tree.
 * @returns The maker.
 */
const makerFor = (root: XmlElement): Make => {
  let next = placePast(root);

  return (local, children) => {
    const start = next;
    next += 1;

    return { attributes: [], children, kind: "element", local, namespace: qtiNamespace, start };
  };
};

/**
 * A tree with every element a function maps mapped, children first; the tree itself where the
 * function maps nothing.
 *
 * @param element - The tree's root.
 * @param map - The function: the element (its children mapped) to its reading, or itself.
 * @returns The tree.
 */
const mapped = (element: XmlElement, map: (element: XmlElement) => XmlElement): XmlElement => {
  const children = element.children.map((child): XmlNode =>
    child.kind === "element" ? mapped(child, map) : child,
  );
  const changed = children.some((child, index) => child !== element.children[index]);

  return map(changed ? { ...element, children } : element);
};

/**
 * A base value of a type, at the place of the literal it replaces.
 *
 * @param literal - The literal it replaces.
 * @param base - Its base type.
 * @param text - Its text.
 * @returns The base value.
 */
const baseValue = (literal: XmlElement, base: string, text: string): XmlElement => ({
  ...literal,
  attributes: [{ local: "base-type", namespace: "", value: base }],
  children: [{ kind: "text", value: text }],
});

/**
 * A literal read in a single variable's base type, where the two are a number and a string: a
 * string literal beside a float or integer variable read as the variable's number (as
 * `typed-number-reading` reads its response's text), a float or integer literal beside a string
 * variable written as the text of its number (as the old service wrote it before comparing).
 *
 * @param base - The variable's base type.
 * @param literal - The literal.
 * @returns The literal read, or `undefined` where neither holds or its text spells no number.
 */
const literalAs = (base: string | undefined, literal: XmlElement): XmlElement | undefined => {
  const written = attributeOf(literal, "base-type");
  const text = textOf(literal);
  if ((base === "float" || base === "integer") && written === "string") {
    const value = typedNumber(base, text);

    return value === undefined || (value.base !== "float" && value.base !== "integer")
      ? undefined
      : baseValue(literal, base, writeValue(value));
  }

  if (base === "string" && (written === "float" || written === "integer")) {
    const value = readValue(written, text.trim());

    return value.kind === "read" &&
      value.value.kind === "single" &&
      (value.value.base === "float" || value.value.base === "integer")
      ? baseValue(literal, "string", writeValue(value.value))
      : undefined;
  }

  return undefined;
};

/**
 * Fallback `numeric-match-literal`: a match of a single variable and a literal, one a number and
 * the other a string, reads the literal in the variable's type.
 *
 * @param root - The item.
 * @returns The item, those literals read.
 */
export const numericMatchLiteral = (root: XmlElement): XmlElement => {
  const declared = declarationsOf(root);

  return mapped(root, (element) => {
    const string = isQti(element, "qti-string-match");
    if (
      !(isQti(element, "qti-match") || string) ||
      (string && attributeOf(element, "substring") === "true")
    ) {
      return element;
    }

    const operands = qtiChildren(element);
    if (
      operands.length !== 2 ||
      element.children.some((child) => child.kind === "element" && child.namespace !== qtiNamespace)
    ) {
      return element;
    }

    const variable = operands.find((each) => isVariableRead(each));
    const literal = operands.find((each) => isQti(each, "qti-base-value"));
    const type = variable === undefined ? undefined : statedType(variable, declared);
    const read =
      literal === undefined || type?.cardinality !== "single"
        ? undefined
        : literalAs(type.base, literal);
    if (read === undefined) {
      return element;
    }

    const toNumber = type?.base !== "string";

    return {
      ...element,
      attributes: string && toNumber ? [] : element.attributes,
      children: element.children.map((child) => (child === literal ? read : child)),
      local: toNumber ? "qti-match" : element.local,
    };
  });
};

/**
 * Whether a match reads a numeric variable against a numeric literal no number of its type spells,
 * and so is never true where the variable has a value.
 *
 * @param element - The match.
 * @param declared - The item's declarations.
 * @returns The variable's identifier, where it does.
 */
const unreadableMatchOf = (
  element: XmlElement,
  declared: ReadonlyMap<string, Declared>,
): string | undefined => {
  if (!isQti(element, "qti-match")) {
    return undefined;
  }

  const operands = qtiChildren(element);
  const variable = operands.find((each) => isQti(each, "qti-variable"));
  const literal = operands.find((each) => isQti(each, "qti-base-value"));
  const base = literal === undefined ? undefined : attributeOf(literal, "base-type");
  if (
    operands.length !== 2 ||
    variable === undefined ||
    literal === undefined ||
    (base !== "float" && base !== "integer") ||
    statedType(variable, declared).base !== base ||
    statedType(variable, declared).cardinality !== "single" ||
    readValue(base, textOf(literal)).kind === "read" ||
    typedNumber(base, textOf(literal)) !== undefined
  ) {
    return undefined;
  }

  return attributeOf(variable, "identifier");
};

/**
 * The identifier a match of one variable reads, where it is a two-operand match with a variable.
 *
 * @param element - The match.
 * @returns The identifier.
 */
const matchedVariable = (element: XmlElement): string | undefined =>
  isQti(element, "qti-match") && qtiChildren(element).length === 2
    ? qtiChildren(element)
        .filter((each) => isQti(each, "qti-variable"))
        .map((each) => attributeOf(each, "identifier"))
        .at(0)
    : undefined;

/**
 * Fallback `unreadable-number-literal`: inside a `qti-or`, a match of a numeric variable and a
 * literal no number spells is dropped where a sibling matches the same variable.
 *
 * @param root - The item.
 * @returns The item, those matches dropped.
 */
export const unreadableNumberLiteral = (root: XmlElement): XmlElement => {
  const declared = declarationsOf(root);

  return mapped(root, (element) => {
    if (!isQti(element, "qti-or")) {
      return element;
    }

    const operands = qtiChildren(element);
    const dropped = new Set(
      operands.filter((operand) => {
        const identifier = unreadableMatchOf(operand, declared);

        return (
          identifier !== undefined &&
          operands.some(
            (other) =>
              other !== operand &&
              unreadableMatchOf(other, declared) === undefined &&
              matchedVariable(other) === identifier,
          )
        );
      }),
    );

    return dropped.size === 0
      ? element
      : {
          ...element,
          children: element.children.filter(
            (child) => child.kind !== "element" || !dropped.has(child),
          ),
        };
  });
};

/**
 * Fallback `match-operand-run`: a match of more than two operands reads as the `qti-or` of its
 * first operand matched with each of the others.
 *
 * @param root - The item.
 * @returns The item, those matches read.
 */
export const matchOperandRun = (root: XmlElement): XmlElement => {
  const make = makerFor(root);

  return mapped(root, (element) => {
    const operands = qtiChildren(element);
    if (
      !isQti(element, "qti-match") ||
      operands.length <= 2 ||
      operands.length !== element.children.filter((child) => child.kind === "element").length
    ) {
      return element;
    }

    const [first, ...others] = operands;

    return first === undefined
      ? element
      : {
          ...element,
          attributes: [],
          children: others.map((other) => make("qti-match", [first, other])),
          local: "qti-or",
        };
  });
};

/**
 * Fallback `match-container-member`: a match of a multiple or ordered variable and a single
 * expression of its base type reads as the single's membership of the container.
 *
 * @param root - The item.
 * @returns The item, those matches read.
 */
export const matchContainerMember = (root: XmlElement): XmlElement => {
  const declared = declarationsOf(root);

  return mapped(root, (element) => {
    const operands = qtiChildren(element);
    if (!isQti(element, "qti-match") || operands.length !== 2) {
      return element;
    }

    const types = operands.map((each) => statedType(each, declared));
    const container = operands.findIndex(
      (each, at) =>
        isVariableRead(each) &&
        (types[at]?.cardinality === "multiple" || types[at]?.cardinality === "ordered"),
    );
    const single = 1 - container;
    const containerType = types[container];
    const singleType = types[single];
    const singleOperand = operands[single];
    const containerOperand = operands[container];
    if (
      container === -1 ||
      singleOperand === undefined ||
      containerOperand === undefined ||
      singleType?.cardinality !== "single" ||
      singleType.base === undefined ||
      singleType.base !== containerType?.base
    ) {
      return element;
    }

    return {
      ...element,
      attributes: [],
      children: [singleOperand, containerOperand],
      local: "qti-member",
    };
  });
};

/**
 * Fallback `member-single-container`: a membership whose container is a single expression reads it
 * as a container of that one value.
 *
 * @param root - The item.
 * @returns The item, those containers read.
 */
export const memberSingleContainer = (root: XmlElement): XmlElement => {
  const declared = declarationsOf(root);
  const make = makerFor(root);

  return mapped(root, (element) => {
    const operands = qtiChildren(element);
    const [value, container] = operands;
    if (
      !isQti(element, "qti-member") ||
      operands.length !== 2 ||
      value === undefined ||
      container === undefined ||
      statedType(container, declared).cardinality !== "single" ||
      statedType(value, declared).cardinality !== "single"
    ) {
      return element;
    }

    const wrapped = make("qti-multiple", [container]);

    return {
      ...element,
      children: element.children.map((child) => (child === container ? wrapped : child)),
    };
  });
};

/**
 * Fallback `single-into-container-outcome`: an outcome declared multiple or ordered, set to a
 * single expression, is set to the container of that one value.
 *
 * @param root - The item.
 * @returns The item, those assignments read.
 */
export const singleIntoContainerOutcome = (root: XmlElement): XmlElement => {
  const declared = declarationsOf(root);
  const make = makerFor(root);

  return mapped(root, (element) => {
    const operands = qtiChildren(element);
    const [expression] = operands;
    const outcome = declared.get(attributeOf(element, "identifier") ?? "");
    const container = outcome?.cardinality;
    if (
      !isQti(element, "qti-set-outcome-value") ||
      operands.length !== 1 ||
      expression === undefined ||
      (container !== "multiple" && container !== "ordered") ||
      statedType(expression, declared).cardinality !== "single" ||
      statedType(expression, declared).base !== outcome?.base
    ) {
      return element;
    }

    const wrapped = make(`qti-${container}`, [expression]);

    return {
      ...element,
      children: element.children.map((child) => (child === expression ? wrapped : child)),
    };
  });
};

/**
 * Fallback `later-response-if`: a condition's later `qti-response-if` reads as a
 * `qti-response-else-if`, and nothing after its `qti-response-else` stands.
 *
 * @param root - The item.
 * @returns The item, those conditions read.
 */
export const laterResponseIf = (root: XmlElement): XmlElement =>
  mapped(root, (element) => {
    if (!isQti(element, "qti-response-condition")) {
      return element;
    }

    const branches = qtiChildren(element);
    const otherwise = branches.findIndex((each) => isQti(each, "qti-response-else"));
    const later = branches.some((each, at) => at > 0 && isQti(each, "qti-response-if"));
    const past = otherwise !== -1 && otherwise < branches.length - 1;
    if (!(later || past) || !isQti(branches[0] ?? element, "qti-response-if")) {
      return element;
    }

    const kept = new Set(otherwise === -1 ? branches : branches.slice(0, otherwise + 1));

    return {
      ...element,
      children: element.children.flatMap((child): XmlNode[] => {
        if (child.kind !== "element" || child.namespace !== qtiNamespace) {
          return [child];
        }

        if (!kept.has(child)) {
          return [];
        }

        return child !== branches[0] && isQti(child, "qti-response-if")
          ? [{ ...child, local: "qti-response-else-if" }]
          : [child];
      }),
    };
  });

/**
 * The expressions a point response's reads may stand in and stay a text comparison.
 */
const textComparisons: ReadonlySet<string> = new Set(["qti-is-null", "qti-match"]);

/**
 * Whether every element of an item's response processing that names a response is a read of its
 * value or correct response standing as an operand of a match or a NULL test.
 *
 * @param root - The item.
 * @param identifier - The response.
 * @returns Whether it is.
 */
const readAsText = (root: XmlElement, identifier: string): boolean => {
  const every = (element: XmlElement): boolean =>
    qtiChildren(element).every(
      (child) =>
        (attributeOf(child, "identifier") !== identifier ||
          ((isQti(child, "qti-variable") || isQti(child, "qti-correct")) &&
            textComparisons.has(element.local))) &&
        every(child),
    );
  const processing = qtiChildren(root).find((each) => isQti(each, "qti-response-processing"));

  return processing !== undefined && every(processing);
};

/**
 * The white space between a point's two coordinates.
 */
const coordinateSpace = regex("\\s+", "u");

/**
 * A coordinate that is a number: a sign, then digits with an optional point and fraction, or a
 * point and a fraction.
 */
const numberCoordinate = regex("^[+-]?(?:\\d+\\.?\\d*|\\.\\d+)$", "u");

/**
 * A coordinate that is an integer: a sign, then digits.
 */
const integerCoordinate = regex("^[+-]?\\d+$", "u");

/**
 * Whether a point's text holds a coordinate that is a number but no integer.
 *
 * @param text - The text.
 * @returns Whether it does.
 */
const fractional = (text: string): boolean => {
  const parts = text.trim().split(coordinateSpace);

  return (
    parts.length === 2 &&
    parts.every((part) => numberCoordinate.test(part)) &&
    parts.some((part) => !integerCoordinate.test(part))
  );
};

/**
 * Whether a response is bound by portable custom interactions alone, at least one: the interactions
 * whose posted text QTI 3.0.1 leaves to the module, so a string binding is theirs to take, where a
 * select point or position object interaction takes points only.
 *
 * @param root - The item.
 * @param identifier - The response.
 * @returns Whether it is.
 */
const customBound = (root: XmlElement, identifier: string): boolean => {
  const binders = (element: XmlElement): readonly XmlElement[] =>
    qtiChildren(element).flatMap((child) =>
      attributeOf(child, "response-identifier") === identifier
        ? [child, ...binders(child)]
        : binders(child),
    );
  const bound = binders(root);

  return bound.length > 0 && bound.every((each) => isQti(each, "qti-portable-custom-interaction"));
};

/**
 * Fallback `fractional-point`: a point response whose declared values hold a coordinate no integer
 * is, read by the rules only as text, is declared a string response.
 *
 * @param root - The item.
 * @returns The item, those declarations read.
 */
export const fractionalPoint = (root: XmlElement): XmlElement => {
  const values = (element: XmlElement): readonly XmlElement[] =>
    qtiChildren(element).flatMap((child) => (isQti(child, "qti-value") ? [child] : values(child)));
  const children = root.children.map((child): XmlNode => {
    if (
      child.kind !== "element" ||
      !isQti(child, "qti-response-declaration") ||
      attributeOf(child, "base-type") !== "point" ||
      qtiChildren(child).some(
        (each) => isQti(each, "qti-area-mapping") || isQti(each, "qti-mapping"),
      ) ||
      !values(child).some((each) => fractional(textOf(each))) ||
      !readAsText(root, attributeOf(child, "identifier") ?? "") ||
      !customBound(root, attributeOf(child, "identifier") ?? "")
    ) {
      return child;
    }

    return {
      ...child,
      attributes: child.attributes.map((attribute) =>
        attribute.namespace === "" && attribute.local === "base-type"
          ? { ...attribute, value: "string" }
          : attribute,
      ),
    };
  });
  const changed = children.some((child, index) => child !== root.children[index]);

  return changed ? { ...root, children } : root;
};
