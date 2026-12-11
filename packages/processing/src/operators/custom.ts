/**
 * `qti-custom-operator` (§5.37): an operator of the registry (`#processing/registry.ts`), by its
 * `definition` URI, or by its `class` for the sub-classes the registry keys so. The compiler
 * refuses a definition the registry does not list (D10), an operand count other than the
 * operator's, an expression operand whose static type is not its declared one, and a literal
 * operand not written in its declared type's spelling (a single's `qti-base-value`, a container's
 * `qti-multiple` or `qti-ordered` of them, or a `qti-null`) or that the operator's `parse` refuses,
 * so a compiled call is well formed and well typed.
 *
 * An inline operator's expression operands are evaluated in document order and handed to its bound
 * function (NULL law in `#processing/operator.ts`). A recorded operator's operands are evaluated in
 * document order; the value its operands settle alone, with no request, where its entry settles one
 * (`rubric-score`'s blank essay, NULL among them); else a NULL one gives NULL and asks for nothing;
 * else its answer is the run's recorded value at the operator's place, and where none is in the run
 * records a demand, carrying where the operator stands, and the operator gives NULL meanwhile (D7,
 * D8).
 *
 * @module
 */
import { collapsed } from "@bjornpagen/grizzle-text/text";
import type { CustomCall, Expression } from "#processing/ir.ts";
import { invariant } from "#processing/invariant.ts";
import { readSingle } from "#processing/lexical.ts";
import { nameAttribute, optionalName } from "#processing/operators/attributes.ts";
import { membersOf, ofBase } from "#processing/operators/containers.ts";
import { anyOperands, checked, refused, takes, typed } from "#processing/operators/operator.ts";
import type { Checked, CompileContext, OperatorTable } from "#processing/operators/operator.ts";
import type {
  EssayOperand,
  LiteralType,
  OperandSpec,
  RecordedEntry,
  TypeSpec,
} from "#processing/operator.ts";
import { rubricKey, rubricMisfit } from "#processing/rubric.ts";
import type { Rubric } from "#processing/rubric.ts";
import { nullOf } from "#processing/value.ts";
import type { Null, Scalars, Single, Value } from "#processing/value.ts";
import { attributeOf, qtiChildren, textOf } from "#processing/xml.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * The value one `qti-base-value` of a literal writes: of the literal's base type, NULL for an empty
 * string (§2.2.2).
 *
 * @param element - The element.
 * @param base - The literal's base type.
 * @returns The value, or `undefined` where the element is no `qti-base-value` of that base type or
 *   its text is outside the base type's lexical space.
 */
const writtenMember = (element: XmlElement, base: LiteralType["base"]): Null | Single | undefined =>
  element.local === "qti-base-value" && attributeOf(element, "base-type") === base
    ? readSingle(base, textOf(element))
    : undefined;

/**
 * The value a literal operand's element writes, in the one spelling its declared type has
 * (docs/spec-readings.md, `literal-operands`): a `qti-null`'s NULL of that type; a single's
 * `qti-base-value`; a multiple's `qti-multiple` or an ordered's `qti-ordered`, whose every child is
 * a `qti-base-value` of the base type, read as QTI reads the container: its members in order, NULL
 * members ignored, and NULL where none is present (§2.11.3.8, §2.11.3.9).
 *
 * @param child - The operand's element.
 * @param operand - The declared operand.
 * @returns The value, or `undefined` where the element is no literal of the operand's type.
 */
export const writtenLiteral = (child: XmlElement, operand: OperandSpec): Value | undefined => {
  if (operand.form !== "literal") {
    return undefined;
  }

  const { type } = operand;
  if (child.local === "qti-null") {
    return nullOf(type);
  }

  if (type.cardinality === "single") {
    return writtenMember(child, type.base);
  }

  if (child.local !== `qti-${type.cardinality}`) {
    return undefined;
  }

  const members: Scalars[LiteralType["base"]][] = [];
  for (const each of qtiChildren(child)) {
    const member = writtenMember(each, type.base);
    if (member === undefined) {
      return undefined;
    }

    for (const held of membersOf(type.base, member) ?? []) {
      members.push(held);
    }
  }

  return ofBase(type.base).container(type.cardinality, members);
};

/**
 * Why an operator's literal operands are refused: one is not written in its declared type's
 * spelling, or holds a value the operator's definition does not read.
 *
 * @param name - The operator's name.
 * @returns The refusal's words.
 */
const literalRefusal = (name: string): string =>
  `write each literal operand of ${name} in the spelling its declared type has (a single as a qti-base-value, a multiple as a qti-multiple and an ordered as a qti-ordered of qti-base-values, or a qti-null) and with a value its definition reads`;

/**
 * Whether an operand's declared type takes a static type.
 *
 * @param operand - The operand's static type.
 * @param type - The declared type.
 * @returns Whether it does.
 */
const declaredTakes = (operand: Expression, type: TypeSpec): boolean => {
  switch (type.cardinality) {
    case "any": {
      return true;
    }
    case "single-or-container": {
      return takes(operand.type, {
        bases: [type.base],
        cardinalities: ["single", "multiple", "ordered"],
      });
    }
    case "record": {
      return takes(operand.type, { bases: "any", cardinalities: ["record"] });
    }
    case "multiple":
    case "ordered":
    case "single": {
      return takes(operand.type, { bases: [type.base], cardinalities: [type.cardinality] });
    }
  }
};

/**
 * The identifiers every `qti-variable` at or under an element reads, in document order.
 *
 * @param element - The element, none where the operand is unwritten.
 * @returns The identifiers.
 */
const variablesIn = (element: XmlElement | undefined): readonly string[] => {
  if (element === undefined) {
    return [];
  }

  const own =
    element.local === "qti-variable" ? [collapsed(attributeOf(element, "identifier") ?? "")] : [];

  return [...own, ...qtiChildren(element).flatMap(variablesIn)];
};

/**
 * Why a recorded operator's essay operand is refused, by the operand its entry declares
 * (METIS-CARRY's G40): an operator of no essay operand is never refused; one whose essay operand
 * reads no response, or a response no `qti-extended-text-interaction` of the item binds, is.
 *
 * @param name - The operator's name.
 * @param essay - The essay operand its entry declares.
 * @param children - Its operand elements.
 * @param isEssay - Whether a response is an essay.
 * @returns The refusal's words, or `undefined` where its essay operand reads essays alone.
 */
const essayRefusal = (
  name: string,
  essay: EssayOperand,
  children: readonly XmlElement[],
  isEssay: (identifier: string) => boolean,
): string | undefined => {
  switch (essay.kind) {
    case "none": {
      return undefined;
    }
    case "operand": {
      const read = variablesIn(children[essay.at]);

      return read.length > 0 && read.every(isEssay)
        ? undefined
        : `give ${name} an essay: operand ${String(essay.at + 1)} must read a response bound to a qti-extended-text-interaction, and reads ${read.length === 0 ? "none" : read.join(", ")}`;
    }
  }
};

/**
 * The rubric version a recorded operator's literals name, resolved against the document's
 * (`CompileContext.rubrics`): none for an entry that grades against none; the version, where the
 * compile holds it and its parts fit (`#processing/rubric.ts` rubricMisfit); else why not.
 *
 * @param entry - The operator's entry.
 * @param written - Its operands as written, which its entry admits.
 * @param context - The document's context.
 * @returns The version, none, or the refusal's detail.
 */
const rubricOf = (
  entry: RecordedEntry,
  written: readonly (Value | undefined)[],
  context: CompileContext,
):
  | { readonly detail: string; readonly kind: "refused" }
  | { readonly kind: "resolved"; readonly value: Rubric | undefined } => {
  if (entry.rubric === undefined) {
    return { kind: "resolved", value: undefined };
  }

  const family = written[entry.rubric.family];
  const version = written[entry.rubric.version];
  invariant(
    family?.kind === "single" &&
      family.base === "identifier" &&
      version?.kind === "single" &&
      version.base === "integer",
    "an admitted rubric-graded call names its rubric version by an identifier and an integer",
  );
  const rubric = context.rubrics.get(rubricKey(family.value, version.value));
  if (rubric === undefined) {
    return {
      detail: `publish the rubric version ${family.value} ${String(version.value)} that ${entry.name} names, beside the package`,
      kind: "refused",
    };
  }

  const misfit = rubricMisfit(rubric);

  return misfit === undefined
    ? { kind: "resolved", value: rubric }
    : {
        detail: `fit the rubric version ${family.value} ${String(version.value)} together: ${misfit}`,
        kind: "refused",
      };
};

/**
 * A recorded operator's call: where it stands, and its answer's type, the outcome's its parent sets
 * where its entry's is `target` (a single float or a record; the document is refused where its
 * parent sets no such outcome).
 *
 * @param entry - The operator's entry.
 * @param written - Its operands as written.
 * @param element - Its element.
 * @param context - The document's context.
 * @param place - Its place.
 * @returns The call, or the refusal.
 */
const recordedCall = (
  entry: RecordedEntry,
  written: readonly (Value | undefined)[],
  element: XmlElement,
  context: CompileContext,
  place: number,
): Checked<{ readonly call: CustomCall }> => {
  if (!entry.admits(written)) {
    return refused("attribute", place, literalRefusal(entry.name));
  }

  const essay = essayRefusal(entry.name, entry.essay, qtiChildren(element), context.essay);
  if (essay !== undefined) {
    return refused("operand-type", place, essay);
  }

  const rubric = rubricOf(entry, written, context);
  if (rubric.kind === "refused") {
    return refused("unknown-identifier", place, rubric.detail);
  }

  const site = context.site(element);
  const target = site.outcome === undefined ? undefined : context.variable(site.outcome)?.type;
  const fits =
    target !== undefined &&
    (target.cardinality === "record" ||
      (target.cardinality === "single" && target.base === "float"));
  if (entry.result !== "target") {
    return checked({
      call: { entry, kind: "recorded", result: entry.result, rubric: rubric.value, site, written },
    });
  }

  return fits
    ? checked({
        call: { entry, kind: "recorded", result: target, rubric: rubric.value, site, written },
      })
    : refused(
        "set-type",
        place,
        `set ${entry.name}'s answer into an outcome of a single float or a record, as a qti-set-outcome-value's or qti-lookup-outcome-value's expression`,
      );
};

/**
 * The custom-operator family.
 */
export const customOperators: OperatorTable<"custom-operator"> = {
  "custom-operator": {
    arity: anyOperands,
    evaluate: ({ call, operands, place }, run) => {
      if (call.kind === "inline") {
        const values = operands
          .filter((_, index) => call.computed[index] === true)
          .map((operand) => run.evaluate(operand));

        return call.bound.evaluate(values);
      }

      const { entry, result, rubric, site, written } = call;
      const values = operands.map((operand, index) => written[index] ?? run.evaluate(operand));
      const settled = entry.settle(values, rubric);
      if (settled.kind === "settled") {
        return settled.value;
      }

      if (values.some((value, index) => written[index] === undefined && value.kind === "null")) {
        return nullOf(result);
      }

      const evaluation = run.recorded(place);
      if (evaluation?.kind === "answered") {
        return evaluation.value;
      }

      if (evaluation?.kind === "declined") {
        run.decline(place);

        return nullOf(result);
      }

      run.demand({
        operands: values,
        operator: entry.name,
        place,
        result,
        rubric,
        site,
      });

      return nullOf(result);
    },
    read: (element, context, place): Checked<{ readonly call: CustomCall }> => {
      const names = {
        class: optionalName(element, "class"),
        definition: optionalName(element, "definition"),
      };
      const entry = context.customOperator(names);
      if (entry === undefined) {
        const definition = nameAttribute(element, "definition", place);

        return definition.ok
          ? refused(
              "unknown-operator",
              place,
              `use an operator the registry lists, named by its definition or by a class it keys, the two never naming different operators; it lists no ${definition.value}`,
            )
          : definition;
      }

      const children = qtiChildren(element);
      if (children.length !== entry.operands.length) {
        return refused(
          "arity",
          place,
          `give ${entry.name} its ${String(entry.operands.length)} operands`,
        );
      }

      const written = children.map((child, index) => {
        const operand = entry.operands[index];

        return operand === undefined ? undefined : writtenLiteral(child, operand);
      });
      if (entry.kind === "recorded") {
        return recordedCall(entry, written, element, context, place);
      }

      const computed = entry.operands.map((operand) => operand.form === "expression");
      const bound = entry.bind(written);

      return bound === undefined
        ? refused("attribute", place, literalRefusal(entry.name))
        : checked({ call: { bound, computed, entry, kind: "inline" } });
    },
    typing: (operands, { call }, place) => {
      const declared: readonly OperandSpec[] = call.entry.operands;
      const refusedAt = declared.findIndex((operand, index) => {
        const written = operands[index];

        return (
          operand.form === "expression" &&
          (written === undefined || !declaredTakes(written, operand.type))
        );
      });
      if (refusedAt !== -1) {
        return refused(
          "operand-type",
          place,
          `give operand ${String(refusedAt + 1)} of ${call.entry.name} its declared type`,
        );
      }

      if (call.kind === "recorded") {
        return checked(typed(call.result));
      }

      const { result } = call.entry;
      if (!("operand" in result)) {
        return checked(typed(result));
      }

      const followed = operands[result.operand];
      invariant(followed !== undefined, "a result follows an operand the operator declares");

      return checked(followed.type);
    },
  },
};
