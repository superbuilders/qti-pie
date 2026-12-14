/**
 * The compiler of the processing languages' rules: response processing (§4.6), template processing
 * (§5.156) and outcome processing (§5.102). A fragment is a grouping of rules and is spliced where
 * it stands (§5.118, reading `fragment-placement`); a condition's branches are its if and each
 * else-if in order, and its else; a set's or a lookup's target is resolved against the document's
 * declarations.
 *
 * @module
 */
import { collapsed } from "@bjornpagen/grizzle-text/text";
import type { Expression, VariableRef, VariableRole } from "#processing/ir.ts";
import { checked, refused } from "#processing/operators/operator.ts";
import type { Checked, CompileContext } from "#processing/operators/operator.ts";
import type {
  Branch,
  Declaration,
  LookupRule,
  LookupTable,
  OutcomeRule,
  ResponseRule,
  TemplateRule,
} from "#processing/program.ts";
import { declarationOf } from "#processing/program.ts";
import { sameValueType } from "#processing/value.ts";
import type { BaseType, ValueType } from "#processing/value.ts";
import { attributeOf, qtiChildren } from "#processing/xml.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * The base types a lookup's operand may have, by its table's kind (reading `lookup-operand`): a
 * single integer, float or duration, and an integer for a match table.
 */
const lookupOperandBases = {
  interpolation: ["duration", "float", "integer"],
  match: ["integer"],
} as const satisfies Readonly<Record<LookupTable["kind"], readonly BaseType[]>>;

/**
 * What a rules compiler reads with: the document's expression compiler, its declarations and
 * context, and where each element stands.
 */
export interface RulesContext {
  readonly compileExpression: (element: XmlElement) => Checked<Expression>;
  readonly context: CompileContext;
  readonly declarations: ReadonlyMap<string, Declaration>;
  readonly placeOf: (element: XmlElement) => number;
}

/**
 * The names of one language's condition parts, fragment and rules.
 */
interface Language {
  readonly condition: string;
  readonly else: string;
  readonly elseIf: string;
  readonly fragment: string | undefined;
  readonly if: string;
}

/**
 * The one expression a rule element holds.
 *
 * @param element - The rule.
 * @param rules - The compiler's context.
 * @returns The compiled expression.
 */
const soleExpression = (element: XmlElement, rules: RulesContext): Checked<Expression> => {
  const [expression, ...rest] = qtiChildren(element);

  return expression === undefined || rest.length > 0
    ? refused("arity", rules.placeOf(element), `give ${element.local} one expression`)
    : rules.compileExpression(expression);
};

/**
 * A reference to a variable of the program's own document.
 */
type OwnRef = Extract<VariableRef, { readonly scope: "own" }>;

/**
 * The roles a rule that sets an outcome sets: a declared outcome's, and the built-in
 * `completionStatus`'s, an outcome "declared implicitly" (§2.2.2.3, reading
 * `processing-identifier-kind`).
 */
const outcomeRoles = ["completion-status", "outcome"] as const satisfies readonly VariableRole[];

/**
 * The variable a rule's `identifier` names, of the roles it may set.
 *
 * @param element - The rule.
 * @param rules - The compiler's context.
 * @param settable - The roles the rule may set.
 * @returns The variable.
 */
const targetOf = (
  element: XmlElement,
  rules: RulesContext,
  settable: readonly VariableRole[],
): Checked<OwnRef> => {
  const place = rules.placeOf(element);
  const identifier = collapsed(attributeOf(element, "identifier") ?? "");
  const declaration = rules.declarations.get(identifier);
  if (declaration === undefined || !settable.includes(declaration.role)) {
    return refused(
      "unknown-identifier",
      place,
      `${element.local} sets ${identifier}, which declares no ${settable.join(" or ")}`,
    );
  }

  return checked({ identifier, role: declaration.role, scope: "own", type: declaration.type });
};

/**
 * A type as a refusal names it.
 *
 * @param type - The type.
 * @returns Its cardinality and base type, or `record`.
 */
const typeName = (type: ValueType): string =>
  type.cardinality === "record" ? "record" : `${type.cardinality} ${type.base}`;

/**
 * A setter's target and expression, the expression's static type the target's where it is known
 * (QTI 3.0.1 ASI §5.130.2, SetValue's expression "must have an effective base-type and cardinality
 * that matches the base-type and cardinality of the outcome variable being set"; §5.130: "floating
 * point values can not be assigned to integer variables and vice-versa"): an ill-typed set is
 * refused here, so no compiled program fails it on every run. A dynamic expression is left to the
 * run's check.
 *
 * @param element - The setter.
 * @param rules - The compiler's context.
 * @param settable - The roles it may set.
 * @returns The target and the expression, or the refusal.
 */
const assignedOf = (
  element: XmlElement,
  rules: RulesContext,
  settable: readonly VariableRole[],
): Checked<{ readonly expression: Expression; readonly target: VariableRef }> => {
  const target = targetOf(element, rules, settable);
  const expression = soleExpression(element, rules);
  if (!target.ok) {
    return target;
  }

  if (!expression.ok) {
    return expression;
  }

  const { type } = expression.value;
  if (type.kind === "typed" && !sameValueType(type.type, target.value.type)) {
    return refused(
      "set-type",
      rules.placeOf(element),
      `${element.local} sets ${collapsed(attributeOf(element, "identifier") ?? "")}, declared ${typeName(target.value.type)}, to an expression of ${typeName(type.type)}: write an expression of the variable's base type and cardinality (QTI 3.0.1 §5.130.2)`,
    );
  }

  return checked({ expression: expression.value, target: target.value });
};

/**
 * A `qti-lookup-outcome-value`: an outcome with a lookup table, set to what it maps (§5.87). An
 * outcome without one, `completionStatus` among them, is refused (reading `lookup-outcome-table`),
 * and so is an expression whose static type no table looks up: a single integer, float or duration,
 * an integer for a match table (reading `lookup-operand`), or a NULL, so no lookup falls to its
 * default for every value. A dynamic expression is held by the run, which fails a value of another
 * type (`runLookup`).
 *
 * @param element - The rule.
 * @param rules - The compiler's context.
 * @returns The rule.
 */
const lookupOf = (element: XmlElement, rules: RulesContext): Checked<LookupRule> => {
  const place = rules.placeOf(element);
  const target = targetOf(element, rules, ["outcome"]);
  if (!target.ok) {
    return target;
  }

  const table = declarationOf(rules.declarations, target.value.identifier, "outcome")?.lookup;
  if (table === undefined) {
    return refused(
      "unknown-identifier",
      place,
      "look up an outcome that declares a lookup table (reading `lookup-outcome-table`)",
    );
  }

  const expression = soleExpression(element, rules);
  if (!expression.ok) {
    return expression;
  }

  const { type } = expression.value;
  if (type.kind === "dynamic" && type.cause === "null") {
    return refused(
      "set-type",
      place,
      `look up a value in ${collapsed(attributeOf(element, "identifier") ?? "")}'s table, not NULL, which every run maps to the table's default (reading \`lookup-operand\`)`,
    );
  }

  const looked: readonly BaseType[] = lookupOperandBases[table.kind];
  if (
    type.kind === "typed" &&
    (type.type.cardinality !== "single" || !looked.includes(type.type.base))
  ) {
    return refused(
      "set-type",
      place,
      `look up a single ${looked.join(" or ")} in ${collapsed(attributeOf(element, "identifier") ?? "")}'s ${table.kind} table, not a ${typeName(type.type)} (reading \`lookup-operand\`)`,
    );
  }

  return checked({
    expression: expression.value,
    kind: "lookup-outcome",
    place,
    table,
    target: target.value,
  });
};

/**
 * A condition of a language: its if, each else-if and its else.
 *
 * @param element - The condition.
 * @param language - The language's names.
 * @param rules - The compiler's context.
 * @param compileRules - The language's compiler of a list of rules.
 * @returns The condition's branches and else.
 */
const conditionOf = <R>(
  element: XmlElement,
  language: Language,
  rules: RulesContext,
  compileRules: (children: readonly XmlElement[]) => Checked<readonly R[]>,
): Checked<{ readonly branches: readonly Branch<R>[]; readonly otherwise: readonly R[] }> => {
  const branches: Branch<R>[] = [];
  let otherwise: readonly R[] = [];
  const parts = qtiChildren(element);
  const misplaced = parts.find(
    (part, at) =>
      (part.local === language.if && at !== 0) ||
      (part.local === language.elseIf && at === 0) ||
      (part.local === language.else && (at === 0 || at !== parts.length - 1)),
  );
  if (misplaced !== undefined || parts[0]?.local !== language.if) {
    return refused(
      "element",
      rules.placeOf(misplaced ?? element),
      `write ${language.condition}'s parts in QTI's order: one ${language.if}, then any ${language.elseIf}, then at most one ${language.else}, last (QTI 3.0.1 XSD, the condition's sequence; reading \`condition-order\`)`,
    );
  }

  for (const part of parts) {
    if (part.local === language.else) {
      const body = compileRules(qtiChildren(part));
      if (!body.ok) {
        return body;
      }

      otherwise = body.value;
    } else if (part.local === language.if || part.local === language.elseIf) {
      const [test, ...body] = qtiChildren(part);
      if (test === undefined) {
        return refused("arity", rules.placeOf(part), `give ${part.local} its expression`);
      }

      const when = rules.compileExpression(test);
      if (!when.ok) {
        return when;
      }

      const then = compileRules(body);
      if (!then.ok) {
        return then;
      }

      branches.push({ rules: then.value, when: when.value });
    } else {
      return refused(
        "element",
        rules.placeOf(part),
        `${part.local} stands in no ${language.condition}`,
      );
    }
  }

  return checked({ branches, otherwise });
};

/**
 * The language of response processing.
 */
const responseLanguage: Language = {
  condition: "qti-response-condition",
  else: "qti-response-else",
  elseIf: "qti-response-else-if",
  fragment: "qti-response-processing-fragment",
  if: "qti-response-if",
};

/**
 * The language of outcome processing.
 */
const outcomeLanguage: Language = {
  condition: "qti-outcome-condition",
  else: "qti-outcome-else",
  elseIf: "qti-outcome-else-if",
  fragment: "qti-outcome-processing-fragment",
  if: "qti-outcome-if",
};

/**
 * The language of template processing, which has no fragment.
 */
const templateLanguage: Language = {
  condition: "qti-template-condition",
  else: "qti-template-else",
  elseIf: "qti-template-else-if",
  fragment: undefined,
  if: "qti-template-if",
};

/**
 * A language's rules with every fragment spliced where it stands.
 *
 * @param children - The rule elements.
 * @param language - The language.
 * @returns The rule elements, fragments spliced, in order.
 */
const spliced = (children: readonly XmlElement[], language: Language): readonly XmlElement[] =>
  children.flatMap((child) =>
    child.local === language.fragment ? spliced(qtiChildren(child), language) : [child],
  );

/**
 * Compile response processing's rules.
 *
 * @param children - The rule elements, in order.
 * @param rules - The compiler's context.
 * @returns The rules.
 */
export const responseRulesOf = (
  children: readonly XmlElement[],
  rules: RulesContext,
): Checked<readonly ResponseRule[]> => {
  const compiled: ResponseRule[] = [];
  for (const child of spliced(children, responseLanguage)) {
    const place = rules.placeOf(child);
    const rule = ((): Checked<ResponseRule> => {
      switch (child.local) {
        case "qti-response-condition": {
          const condition = conditionOf(child, responseLanguage, rules, (body) =>
            responseRulesOf(body, rules),
          );

          return condition.ok
            ? checked({ ...condition.value, kind: "condition", place })
            : condition;
        }
        case "qti-set-outcome-value": {
          const assigned = assignedOf(child, rules, outcomeRoles);

          return assigned.ok
            ? checked({ ...assigned.value, kind: "set-outcome", place })
            : assigned;
        }
        case "qti-lookup-outcome-value": {
          return lookupOf(child, rules);
        }
        case "qti-exit-response": {
          return checked({ kind: "exit-response", place });
        }
        default: {
          return refused("element", place, `${child.local} is no response processing rule`);
        }
      }
    })();
    if (!rule.ok) {
      return rule;
    }

    compiled.push(rule.value);
  }

  return checked(compiled);
};

/**
 * Compile outcome processing's rules.
 *
 * @param children - The rule elements, in order.
 * @param rules - The compiler's context.
 * @returns The rules.
 */
export const outcomeRulesOf = (
  children: readonly XmlElement[],
  rules: RulesContext,
): Checked<readonly OutcomeRule[]> => {
  const compiled: OutcomeRule[] = [];
  for (const child of spliced(children, outcomeLanguage)) {
    const place = rules.placeOf(child);
    const rule = ((): Checked<OutcomeRule> => {
      switch (child.local) {
        case "qti-outcome-condition": {
          const condition = conditionOf(child, outcomeLanguage, rules, (body) =>
            outcomeRulesOf(body, rules),
          );

          return condition.ok
            ? checked({ ...condition.value, kind: "condition", place })
            : condition;
        }
        case "qti-set-outcome-value": {
          const assigned = assignedOf(child, rules, outcomeRoles);

          return assigned.ok
            ? checked({ ...assigned.value, kind: "set-outcome", place })
            : assigned;
        }
        case "qti-lookup-outcome-value": {
          return lookupOf(child, rules);
        }
        case "qti-exit-test": {
          return checked({ kind: "exit-test", place });
        }
        default: {
          return refused("element", place, `${child.local} is no outcome processing rule`);
        }
      }
    })();
    if (!rule.ok) {
      return rule;
    }

    compiled.push(rule.value);
  }

  return checked(compiled);
};

/**
 * Compile template processing's rules. A constraint stands only at the top level (reading
 * `template-constraint-placement`).
 *
 * @param children - The rule elements, in order.
 * @param rules - The compiler's context.
 * @param top - Whether the rules are template processing's own, not a condition's.
 * @returns The rules.
 */
export const templateRulesOf = (
  children: readonly XmlElement[],
  rules: RulesContext,
  top: boolean,
): Checked<readonly TemplateRule[]> => {
  const compiled: TemplateRule[] = [];
  for (const child of children) {
    const place = rules.placeOf(child);
    const set = (
      kind: "set-correct" | "set-default" | "set-template",
      roles: readonly VariableRole[],
    ): Checked<TemplateRule> => {
      const assigned = assignedOf(child, rules, roles);

      return assigned.ok ? checked({ ...assigned.value, kind, place }) : assigned;
    };
    const rule = ((): Checked<TemplateRule> => {
      switch (child.local) {
        case "qti-template-condition": {
          const condition = conditionOf(child, templateLanguage, rules, (body) =>
            templateRulesOf(body, rules, false),
          );

          return condition.ok
            ? checked({ ...condition.value, kind: "condition", place })
            : condition;
        }
        case "qti-set-template-value": {
          return set("set-template", ["template"]);
        }
        case "qti-set-correct-response": {
          return set("set-correct", ["response"]);
        }
        case "qti-set-default-value": {
          return set("set-default", [...outcomeRoles, "response"]);
        }
        case "qti-template-constraint": {
          if (!top) {
            return refused(
              "element",
              place,
              "write a qti-template-constraint directly in qti-template-processing (reading `template-constraint-placement`)",
            );
          }

          const expression = soleExpression(child, rules);

          return expression.ok
            ? checked({ expression: expression.value, kind: "constraint", place })
            : expression;
        }
        case "qti-exit-template": {
          return checked({ kind: "exit-template", place });
        }
        default: {
          return refused("element", place, `${child.local} is no template processing rule`);
        }
      }
    })();
    if (!rule.ok) {
      return rule;
    }

    compiled.push(rule.value);
  }

  return checked(compiled);
};
