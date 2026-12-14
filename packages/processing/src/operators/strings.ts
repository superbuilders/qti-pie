/**
 * The strings family: `qti-string-match`, `qti-substring` and `qti-pattern-match` (sections
 * 2.11.3.45, 2.11.3.46 and 2.11.3.41).
 *
 * A comparison that is not case-sensitive compares the two strings' case folds, each the host's
 * `toUpperCase()` then `toLowerCase()` (Unicode's full case mappings with their special casing, as
 * Node ships them; D3, no pinned tables). A pattern is XML Schema's regular expression (Appendix
 * F), read by grizzle-text's `xsdPattern` into a language anchored at both ends, so it matches the
 * whole string or not at all (reading `pattern-mask-braces`).
 *
 * @module
 */
import type { WholeMatcher } from "@bjornpagen/grizzle-text/regex/whole";
import type { LiteralOr, Node } from "#processing/ir.ts";
import { booleanAttribute, stringOrVariable } from "#processing/operators/attributes.ts";
import {
  booleanNull,
  checked,
  oneOperand,
  operandsTaken,
  refused,
  singleBoolean,
  twoOperands,
} from "#processing/operators/operator.ts";
import type {
  Checked,
  CompileContext,
  OperandRule,
  OperatorTable,
} from "#processing/operators/operator.ts";
import { patternReader, patternRepair } from "#processing/pattern.ts";
import type { PatternRead } from "#processing/pattern.ts";
import { stringAttribute } from "#processing/run.ts";
import type { Run } from "#processing/run.ts";
import { single } from "#processing/value.ts";
import type { Value } from "#processing/value.ts";
import { attributeOf } from "#processing/xml.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * A single string operand.
 */
const singleString: OperandRule = { bases: ["string"], cardinalities: ["single"] };

/**
 * A string's case fold: its upper case's lower case, so `ß` meets `SS` and `ſ` meets `s`, in NFC.
 * Case mapping does not keep a text in NFC (ΐ, U+0390, lowers through its upper case to ι and two
 * combining marks, which compose back), so the fold is normalized again, and two texts in NFC that
 * differ only in case fold to one text.
 *
 * @param text - The string, in NFC.
 * @returns Its fold, in NFC.
 */
export const foldCase = (text: string): string => text.toUpperCase().toLowerCase().normalize("NFC");

/**
 * A single string's text.
 *
 * @param value - The value.
 * @returns Its text; `undefined` for NULL or any other value.
 */
const textOf = (value: Value): string | undefined =>
  value.kind === "single" && value.base === "string" ? value.value : undefined;

/**
 * Two strings as a comparison reads them: as written, or folded.
 *
 * @param caseSensitive - Whether case counts.
 * @param text - The string.
 * @returns It, compared form.
 */
const compared = (caseSensitive: boolean, text: string): string =>
  caseSensitive ? text : foldCase(text);

/**
 * The value of `qti-string-match`: whether the two strings are one (section 2.11.3.45), or, with
 * the deprecated `substring` true, whether the first contains the second (section 5.138.2).
 *
 * @param caseSensitive - Whether case counts.
 * @param substring - Whether the second need only occur in the first.
 * @param left - The first operand's value.
 * @param right - The second operand's value.
 * @returns The truth; NULL where either is NULL or no single string.
 */
const stringMatchOf = (
  caseSensitive: boolean,
  substring: boolean,
  left: Value,
  right: Value,
): Value => {
  const one = textOf(left);
  const other = textOf(right);
  if (one === undefined || other === undefined) {
    return booleanNull;
  }

  const first = compared(caseSensitive, one);
  const second = compared(caseSensitive, other);

  return single("boolean", substring ? first.includes(second) : first === second);
};

/**
 * The value of `qti-substring`: whether the first string occurs in the second (section 2.11.3.46:
 * "the first expression is a substring of the second"), the reverse of string-match's deprecated
 * `substring`.
 *
 * @param caseSensitive - Whether case counts.
 * @param left - The first operand's value.
 * @param right - The second operand's value.
 * @returns The truth; NULL where either is NULL or no single string.
 */
const substringOf = (caseSensitive: boolean, left: Value, right: Value): Value => {
  const part = textOf(left);
  const whole = textOf(right);

  return part === undefined || whole === undefined
    ? booleanNull
    : single("boolean", compared(caseSensitive, whole).includes(compared(caseSensitive, part)));
};

/**
 * A document's reader of its literal patterns, each distinct text read once however many elements
 * write it (`#processing/pattern.ts` `patternReader`): a matcher is a pure function of its pattern,
 * so one serves every element that writes it, as it serves every grading.
 *
 * @returns The document's `CompileContext.matcher`.
 */
export const documentMatchers = (): ((pattern: string) => PatternRead) => patternReader();

/**
 * The value of `qti-pattern-match`: whether the whole string is in the pattern's language.
 *
 * @param matcher - The pattern's matcher, or `undefined` where the variable it names holds no
 *   string, or one that is no XML Schema regular expression or passes the matcher's bound.
 * @param text - The operand's string.
 * @returns The truth; NULL where the pattern is none.
 */
const patternMatchOf = (matcher: WholeMatcher | undefined, text: string): Value =>
  matcher === undefined ? booleanNull : single("boolean", matcher.matches(text));

/**
 * A `qti-pattern-match`'s `pattern`: a literal, compiled to its matcher once, here, and refused
 * where it is no XML Schema regular expression or passes the matcher's bound, naming which; or
 * `{NAME}`, a variable's value read at run time (reading `pattern-mask-braces`).
 *
 * @param element - The element.
 * @param context - The document's declarations.
 * @param place - The element's place.
 * @returns The pattern.
 */
const patternAttribute = (
  element: XmlElement,
  context: CompileContext,
  place: number,
): Checked<{ readonly pattern: LiteralOr<WholeMatcher> }> => {
  const written = attributeOf(element, "pattern");
  if (written === undefined) {
    return refused("attribute", place, "write the required attribute pattern");
  }

  const pattern = stringOrVariable(written, context);
  if (pattern.kind === "variable") {
    return checked({ pattern });
  }

  const read = context.matcher(pattern.value);

  return read.kind === "admitted"
    ? checked({ pattern: { kind: "literal", value: read.matcher } })
    : refused("attribute", place, patternRepair("pattern", read));
};

/**
 * A `qti-pattern-match`'s matcher at run time: a literal's, built when the document was compiled,
 * or the matcher of the string its variable holds, read once a run (`Run.patternOf`).
 *
 * @param run - The run.
 * @param pattern - The pattern.
 * @returns The matcher, or `undefined` where the variable holds no string, or one that is no XML
 *   Schema regular expression or passes the matcher's bound: QTI's NULL for a pattern that is none.
 */
const matcherAt = (run: Run, pattern: LiteralOr<WholeMatcher>): WholeMatcher | undefined => {
  if (pattern.kind === "literal") {
    return pattern.value;
  }

  const text = stringAttribute(run, pattern);
  const read = text === undefined ? undefined : run.patternOf(text);

  return read?.kind === "admitted" ? read.matcher : undefined;
};

/**
 * The value of `qti-pattern-match`: its operand first, so a NULL or no single string gives NULL
 * with no pattern read, then the pattern's matcher over the string.
 *
 * @param node - The operator.
 * @param run - The run.
 * @returns The truth, or NULL.
 */
const evaluatePatternMatch = (node: Node<"pattern-match">, run: Run): Value => {
  const text = textOf(run.evaluate(node.operands[0]));

  return text === undefined ? booleanNull : patternMatchOf(matcherAt(run, node.pattern), text);
};

/**
 * The strings family's operators.
 */
export const stringsOperators: OperatorTable<"pattern-match" | "string-match" | "substring"> = {
  "pattern-match": {
    arity: oneOperand,
    evaluate: evaluatePatternMatch,
    read: patternAttribute,
    typing: (operands, _attributes, place) =>
      operandsTaken(operands, singleString, place, singleBoolean),
  },
  "string-match": {
    arity: twoOperands,
    evaluate: (node, run) =>
      stringMatchOf(
        node.caseSensitive,
        node.substring,
        run.evaluate(node.operands[0]),
        run.evaluate(node.operands[1]),
      ),
    read: (element, _context, place) => {
      const caseSensitive = booleanAttribute(element, "case-sensitive", undefined, place);
      if (!caseSensitive.ok) {
        return caseSensitive;
      }

      const substring = booleanAttribute(element, "substring", false, place);

      return substring.ok
        ? checked({ caseSensitive: caseSensitive.value, substring: substring.value })
        : substring;
    },
    typing: (operands, _attributes, place) =>
      operandsTaken(operands, singleString, place, singleBoolean),
  },
  substring: {
    arity: twoOperands,
    evaluate: (node, run) =>
      substringOf(
        node.caseSensitive,
        run.evaluate(node.operands[0]),
        run.evaluate(node.operands[1]),
      ),
    read: (element, _context, place) => {
      const caseSensitive = booleanAttribute(element, "case-sensitive", undefined, place);

      return caseSensitive.ok ? checked({ caseSensitive: caseSensitive.value }) : caseSensitive;
    },
    typing: (operands, _attributes, place) =>
      operandsTaken(operands, singleString, place, singleBoolean),
  },
};
