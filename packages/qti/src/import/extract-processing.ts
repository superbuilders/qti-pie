/**
 * The processing facts of an item or a test (design T, section (a), "Declaration and processing
 * facts"): each custom operator and its operands, the registry's reads of a `qti-custom-operator`
 * (`CustomOperatorCall`, `CustomOperatorDefinition`, `CustomOperatorOperand`, `OperandVariable`,
 * `OperandLiteral`,
 * `#qti/qti/operators.ts`), and each rubric block's views and each scorer rubric's id and use
 * (`RubricBlockView`, `ScorerRubric`, `#qti/qti/rubrics.ts`), read from the document's
 * canonical tree, each at the `start` `walk` (`#qti/grammar/judge.ts`) numbers its element by.
 *
 * Each fact ports what the shredded store derived and the ledger's registry read, at commits
 * 5fa6c9af (pantry) and c94de380 (ledger):
 *
 * - An operator's language is its processing root's (`Processing`'s `E1_derived`, pantry
 *   `import/overlays/expressions.ts` `languagesOf`): a root's own, and a rule's or an expression's
 *   under a rule or an expression its parent's. An operator outside every processing root, whose
 *   language was `none`, has no row: no grader evaluates it.
 * - An operand is an element child of the operator, ranked by its element rank (pantry
 *   `qti/overlay-queries/expression.ts` `operandRows`, `Node.elements`), here from 1 with no gap,
 *   as the registry numbers its slots (`registry/levels.ts` `OperatorOperand`, 1 to n) and the
 *   operator laws hold it (`#qti/qti/operators.ts`: an operand above rank 1 follows its
 *   predecessor), so the registry's slot `n` is the operand of rank `n`. An element child that is
 *   no expression (the operator's foreign content, Table 5.37.5) is an operand of kind `other` and
 *   type `unknown`, as no `OperandOf` row typed it.
 * - An operand's type is its expression's, typed bottom-up by the expression's kind's typing (pantry
 *   `import/overlays/expressions.ts` `typeOf`, from `expressionTypings` of
 *   `#qti/grammar/expression.ts`): a variable's from the declaration its `identifier` names in the
 *   document, else the built-in variable of the root, else `unknown` (a test's dotted item variable
 *   among them, which the store typed through a placement and the extractor types no further);
 *   `qti-null`'s `any`.
 * - A literal is a `qti-base-value`'s text as written (pantry `Literal`, the registry's
 *   `ApplicationLiteral`), and a variable operand its `identifier`'s name (pantry `VariableRef`,
 *   the registry's `essayOperands`).
 * - A rubric block's views are its `view` list's tokens (an `xs:list` of `ViewEnumDType`, information
 *   model §5.160.1; the ledger's `served-reads.ts` `candidateTestRubrics` and
 *   `candidatePartRubrics`), its scope the item's root or the test, part or section that holds it,
 *   and `soleView` whether the list holds one view, as the registry's `rubricOperands` matched
 *   `view` against `scorer` as a whole value (`registry/contract.ts` `rubricView`). A scorer rubric
 *   is a block whose views hold `scorer` and that writes an `id` and a `use`, the block the
 *   registry's `rubricOperands` found by its ID (`IdValue`) and read the `use` of; its view row is
 *   written beside it.
 * - An operator's `definition`, where it writes one, is a row of its own (Table 5.37.2, [0..1]).
 *
 * @module
 */
import type * as g from "@bjornpagen/grizzle/schema";
import { Option } from "effect";
import { handleOf } from "#qti/import/handles.ts";
import { rubricViewValues } from "#qti/qti/rosters.ts";
import { collapsed } from "@qti-pie/crust/text.ts";
import {
  expressionTypings,
  integerMathOperators,
  processingRoots,
  ruleKinds,
  valueBases,
  valueCardinalities,
} from "#qti/grammar/expression.ts";
import type {
  ExpressionTyping,
  Language,
  ValueBase,
  ValueCardinality,
} from "#qti/grammar/expression.ts";
import { attributeValueOf, isElement, ownTextOf, walk } from "#qti/grammar/judge.ts";
import type { Visited } from "#qti/grammar/judge.ts";
import { grammar } from "#qti/grammar/production.ts";
import type { AdmittedDocument } from "#qti/import/admit.ts";
import type { Composed } from "#qti/model/composed.ts";
import type { XdmElement } from "#qti/model/xdm.ts";
import type {
  CustomOperatorCall,
  CustomOperatorDefinition,
  CustomOperatorOperand,
  OperandLiteral,
  OperandVariable,
} from "#qti/qti/operators.ts";
import type { RubricBlockView, ScorerRubric } from "#qti/qti/rubrics.ts";

/**
 * A document's processing facts, one array of rows per relation, each row stating its package.
 */
export interface ProcessingFacts {
  // PENDING(N-SURFACE CallerRow): each g.Addition<typeof R> below is g.CallerRow<typeof R> once it lands.
  readonly CustomOperatorCall: readonly g.Addition<typeof CustomOperatorCall>[];
  readonly CustomOperatorDefinition: readonly g.Addition<typeof CustomOperatorDefinition>[];
  readonly CustomOperatorOperand: readonly g.Addition<typeof CustomOperatorOperand>[];
  readonly OperandLiteral: readonly g.Addition<typeof OperandLiteral>[];
  readonly OperandVariable: readonly g.Addition<typeof OperandVariable>[];
  readonly RubricBlockView: readonly g.Addition<typeof RubricBlockView>[];
  readonly ScorerRubric: readonly g.Addition<typeof ScorerRubric>[];
}

/**
 * A type as the expression typing gives it: a base type and a cardinality.
 */
interface Typed {
  readonly baseType: ValueBase;
  readonly cardinality: ValueCardinality;
}

/**
 * The type of a value no declaration says.
 */
const unknownType: Typed = { baseType: "unknown", cardinality: "unknown" };

/**
 * The declaration kinds, the elements that declare a variable by its `identifier`.
 */
const declarationKinds: ReadonlySet<string> = new Set([
  "qti-context-declaration",
  "qti-outcome-declaration",
  "qti-response-declaration",
  "qti-template-declaration",
]);

/**
 * Each expression kind's typing, by kind.
 */
const typingOf: ReadonlyMap<string, ExpressionTyping> = new Map(
  expressionTypings.map((typing) => [typing.kind, typing] as const),
);

/**
 * The rule and processing kinds, which carry their parent's language to their children.
 */
const rules: ReadonlySet<string> = new Set(ruleKinds);

/**
 * The language each processing root opens.
 */
const rootLanguage: ReadonlyMap<string, Language> = new Map(processingRoots);

/**
 * The names `qti-math-operator` gives an integer result (information model §2.11.3.32).
 */
const integerNames: ReadonlySet<string> = new Set(integerMathOperators);

/**
 * QTI's eleven base types, the bases a `base-type` spells.
 *
 * @param spelled - A `base-type`.
 * @returns Its base, none for no base type.
 */
const spelledBaseOf = (spelled: string): Option.Option<ValueBase> =>
  Option.filter(handleOf(valueBases, spelled), (base) => base !== "any" && base !== "unknown");

/**
 * QTI's four cardinalities, the ones a `cardinality` spells.
 *
 * @param spelled - A `cardinality`.
 * @returns Its cardinality, none for no cardinality.
 */
const spelledCardinalityOf = (spelled: string): Option.Option<ValueCardinality> =>
  Option.filter(handleOf(valueCardinalities, spelled), (cardinality) => cardinality !== "unknown");

/**
 * Each root's built-in variables with their types (grammar `references.builtIn` and
 * `builtInBaseType`, the installed `BuiltInVariable` of the shredded store), a record's base type
 * `unknown`.
 */
const builtIns: ReadonlyMap<string, Typed> = (() => {
  const typed = new Map<string, Typed>();
  for (const { cardinality, root, variable } of grammar.references.builtIn.rows) {
    const base = grammar.references.builtInBaseType.rows.find(
      (row) => row.root === root && row.variable === variable,
    )?.baseType;
    typed.set(`${root} ${variable}`, {
      baseType: Option.getOrElse(
        Option.flatMap(Option.fromUndefinedOr(base), (spelled) => handleOf(valueBases, spelled)),
        (): ValueBase => "unknown",
      ),
      cardinality: Option.getOrElse(
        handleOf(valueCardinalities, cardinality),
        (): ValueCardinality => "unknown",
      ),
    });
  }

  return typed;
})();

/**
 * The base type a set of operand types gives a container or a first-operand typing: `any` for none
 * (`any` set aside), the one for one, `unknown` for several (pantry `oneOf`).
 *
 * @param types - The operands' types.
 * @returns The base type.
 */
const oneBaseOf = (types: readonly Typed[]): ValueBase => {
  const bases = new Set(types.flatMap(({ baseType }) => (baseType === "any" ? [] : [baseType])));
  const [only, ...rest] = bases;

  return only === undefined ? "any" : rest.length === 0 ? only : "unknown";
};

/**
 * The cardinality a Delete's later operands give it: their one cardinality, `unknown` set aside,
 * and `unknown` for none or several (pantry `oneCardinalityOf`).
 *
 * @param types - The later operands' types.
 * @returns The cardinality.
 */
const oneCardinalityOf = (types: readonly Typed[]): ValueCardinality => {
  const held = new Set(
    types.flatMap(({ cardinality }) => (cardinality === "unknown" ? [] : [cardinality])),
  );
  const [only, ...rest] = held;

  return only !== undefined && rest.length === 0 ? only : "unknown";
};

/**
 * The base type a numeric aggregate gives: `unknown` when an operand is unknown, `integer` when
 * every typed operand is an integer, else `float` (pantry `numericOf`).
 *
 * @param operands - Its operands' types.
 * @returns The base type.
 */
const numericOf = (operands: readonly Typed[]): ValueBase => {
  const bases = new Set(operands.flatMap(({ baseType }) => (baseType === "any" ? [] : [baseType])));
  if (bases.has("unknown")) {
    return "unknown";
  }

  return bases.size === 1 && bases.has("integer") ? "integer" : "float";
};

/**
 * Read the one result a typing gives where its kind's type is its own.
 *
 * @param kind - The typing's kind.
 * @param values - The values it gives.
 * @returns The one value.
 * @throws {Error} When it gives none or several, which no generated typing whose type is its own
 *   does: a defect of the generated table.
 */
const onlyOf = <A>(kind: string, values: readonly A[]): A => {
  const [only, ...rest] = values;
  if (only === undefined || rest.length > 0) {
    throw new Error(
      `The typing of ${kind} gives ${String(values.length)} results, and a typing whose type is its kind's own gives one. Check expressionTypings in #qti/grammar/expression.ts.`,
    );
  }

  return only;
};

/**
 * What an expression's type derives from beside its kind.
 */
interface TypeInputs {
  readonly baseType: Option.Option<string>;
  readonly name: Option.Option<string>;
  readonly operands: readonly Typed[];
  readonly reference: Typed;
  readonly weighted: boolean;
}

/**
 * Derive an expression's type by its kind's typing (pantry `import/overlays/expressions.ts`
 * `typeOf`): a numeric aggregate's from its operands, a container's and a first-operand typing's
 * their one base, a second-operand typing's its later operands', a declared typing's its variable's
 * (a weighted integer promoted to float, information model §7.47.2), an attribute typing's its
 * `base-type` or a math operator's `name`, and a fixed typing's its own.
 *
 * @param typing - The kind's typing.
 * @param inputs - What its type derives from.
 * @returns The type.
 */
const typeOf = (typing: ExpressionTyping, inputs: TypeInputs): Typed => {
  const { kind } = typing;
  switch (typing.typing) {
    case "numeric": {
      return {
        baseType: numericOf(inputs.operands),
        cardinality: onlyOf(kind, typing.resultCardinalities),
      };
    }
    case "container":
    case "first": {
      return {
        baseType: oneBaseOf(inputs.operands),
        cardinality: onlyOf(kind, typing.resultCardinalities),
      };
    }
    case "second": {
      const later = inputs.operands.slice(1);

      return { baseType: oneBaseOf(later), cardinality: oneCardinalityOf(later) };
    }
    case "declared": {
      return inputs.weighted && inputs.reference.baseType === "integer"
        ? { ...inputs.reference, baseType: "float" }
        : inputs.reference;
    }
    case "attribute": {
      const baseType: ValueBase =
        kind === "qti-math-operator"
          ? Option.exists(inputs.name, (name) => integerNames.has(name))
            ? "integer"
            : "float"
          : Option.match(inputs.baseType, {
              onNone: () => (inputs.weighted ? "float" : "unknown"),
              onSome: (spelled) =>
                Option.getOrElse(spelledBaseOf(spelled), (): ValueBase => "unknown"),
            });

      return { baseType, cardinality: onlyOf(kind, typing.resultCardinalities) };
    }
    case "fixed": {
      return {
        baseType: onlyOf(kind, typing.resultBases),
        cardinality: onlyOf(kind, typing.resultCardinalities),
      };
    }
  }
};

/**
 * The operand kind an operand's element is (`OperandKind`): a base value, a null, a multiple or
 * ordered container, a variable's default, a variable, or any other element.
 *
 * @param kind - The operand element's kind.
 * @returns Its operand kind.
 */
const operandKindOf = (
  kind: string,
): "baseValue" | "default" | "multiple" | "null" | "ordered" | "other" | "variable" => {
  switch (kind) {
    case "qti-base-value": {
      return "baseValue";
    }
    case "qti-null": {
      return "null";
    }
    case "qti-multiple": {
      return "multiple";
    }
    case "qti-ordered": {
      return "ordered";
    }
    case "qti-default": {
      return "default";
    }
    case "qti-variable": {
      return "variable";
    }
    default: {
      return "other";
    }
  }
};

/**
 * The rubric block kinds: an item's (`qti-rubric-block`) and a test's (`qti-rubric-block.test`).
 */
const rubricKinds: ReadonlySet<string> = new Set(["qti-rubric-block", "qti-rubric-block.test"]);

/**
 * Read a document's processing facts.
 *
 * @param document - The item or test, as admission keeps it.
 * @param pkg - Its package's name, which every row states.
 * @returns Its facts.
 */
export const processingFactsOf = (document: AdmittedDocument, pkg: g.Sha256): ProcessingFacts => {
  const visited: Visited[] = [];
  const byElement = new Map<XdmElement<Composed>, Visited>();
  walk(document.tree, (at) => {
    visited.push(at);
    byElement.set(at.element, at);
  });
  const at = { package: pkg, path: document.path } as const;
  const value = (element: XdmElement<Composed>, name: string): Option.Option<string> =>
    Option.map(attributeValueOf(element, name), collapsed);
  const elementChildrenOf = (element: XdmElement<Composed>): readonly Visited[] =>
    element.children.flatMap((child) =>
      isElement(child) ? Option.toArray(Option.fromUndefinedOr(byElement.get(child))) : [],
    );

  const declarations = new Map<string, Typed>();
  for (const { element, kind } of visited) {
    if (!declarationKinds.has(kind)) {
      continue;
    }

    for (const name of Option.toArray(value(element, "identifier"))) {
      if (!declarations.has(name)) {
        declarations.set(name, {
          baseType: Option.match(value(element, "base-type"), {
            onNone: () => "unknown",
            onSome: (spelled) =>
              Option.getOrElse(spelledBaseOf(spelled), (): ValueBase => "unknown"),
          }),
          cardinality: Option.match(value(element, "cardinality"), {
            onNone: () => "unknown",
            onSome: (spelled) =>
              Option.getOrElse(spelledCardinalityOf(spelled), (): ValueCardinality => "unknown"),
          }),
        });
      }
    }
  }

  const rootKind = document.tree.root.kind;
  const referenceOf = (element: XdmElement<Composed>): Typed =>
    Option.match(value(element, "identifier"), {
      onNone: () => unknownType,
      onSome: (name) =>
        declarations.get(name) ?? builtIns.get(`${rootKind} ${name}`) ?? unknownType,
    });

  const typed = new Map<bigint, Typed>();
  for (const { element, kind, start } of visited.toReversed()) {
    const typing = typingOf.get(kind);
    if (typing !== undefined) {
      typed.set(
        start,
        typeOf(typing, {
          baseType: value(element, "base-type"),
          name: value(element, "name"),
          operands: elementChildrenOf(element).flatMap((child) =>
            typingOf.has(child.kind)
              ? Option.toArray(Option.fromUndefinedOr(typed.get(child.start)))
              : [],
          ),
          reference: referenceOf(element),
          weighted: Option.isSome(attributeValueOf(element, "weight-identifier")),
        }),
      );
    }
  }

  const languages = new Map<string, Language>();
  const byPath = new Map(visited.map((held) => [held.path, held] as const));
  const parentOf = (held: Visited): Visited | undefined =>
    byPath.get(held.path.slice(0, held.path.lastIndexOf("/")));
  for (const held of visited) {
    const parent = parentOf(held);
    const carried =
      parent !== undefined && (rules.has(parent.kind) || typingOf.has(parent.kind))
        ? (languages.get(parent.path) ?? "none")
        : "none";
    languages.set(held.path, rootLanguage.get(held.kind) ?? carried);
  }

  // PENDING(N-SURFACE CallerRow): each g.Addition<typeof R> below is g.CallerRow<typeof R> once it lands.
  const calls: g.Addition<typeof CustomOperatorCall>[] = [];
  const definitions: g.Addition<typeof CustomOperatorDefinition>[] = [];
  const operands: g.Addition<typeof CustomOperatorOperand>[] = [];
  const variables: g.Addition<typeof OperandVariable>[] = [];
  const literals: g.Addition<typeof OperandLiteral>[] = [];
  const views: g.Addition<typeof RubricBlockView>[] = [];
  const scorers: g.Addition<typeof ScorerRubric>[] = [];

  for (const held of visited) {
    const { element, kind, start } = held;
    if (kind === "qti-custom-operator") {
      const language = languages.get(held.path) ?? "none";
      if (language === "none") {
        continue;
      }

      const children = elementChildrenOf(element);
      calls.push({
        ...at,
        className: Option.getOrElse(attributeValueOf(element, "class"), () => ""),
        elementChildren: BigInt(children.length),
        hasOpenAttribute: element.attributes.some((attribute) => attribute.name._tag !== "closed"),
        language,
        start,
      });
      for (const definition of Option.toArray(attributeValueOf(element, "definition"))) {
        definitions.push({ ...at, definition, start });
      }

      children.forEach((child, index) => {
        const rank = BigInt(index + 1);
        const operandKind = operandKindOf(child.kind);
        const type = typed.get(child.start) ?? unknownType;
        const members = elementChildrenOf(child.element).filter(({ kind: member }) =>
          typingOf.has(member),
        );
        operands.push({
          ...at,
          allMembersBaseValue:
            (operandKind === "multiple" || operandKind === "ordered") &&
            members.every(({ kind: member }) => member === "qti-base-value"),
          baseType: type.baseType,
          cardinality: type.cardinality,
          kind: operandKind,
          operator: start,
          rank,
          start: child.start,
        });
        if (operandKind === "variable") {
          for (const identifier of Option.toArray(value(child.element, "identifier"))) {
            variables.push({ ...at, identifier, kind: "variable", operator: start, rank });
          }
        } else if (operandKind === "baseValue") {
          literals.push({
            ...at,
            kind: "baseValue",
            operator: start,
            rank,
            text: ownTextOf(child.element),
          });
        }
      });
    }

    if (rubricKinds.has(kind)) {
      const tokens = [
        ...new Set(
          Option.match(value(element, "view"), {
            onNone: () => [],
            onSome: (list) => (list === "" ? [] : list.split(" ")),
          }).flatMap((token) => Option.toArray(handleOf(rubricViewValues, token))),
        ),
      ];
      const scope =
        document.root === "item" ? (visited[0]?.start ?? start) : (parentOf(held)?.start ?? start);
      for (const view of tokens) {
        views.push({
          ...at,
          scope,
          soleView: tokens.length === 1,
          start,
          view,
        });
      }

      const id = value(element, "id");
      const use = value(element, "use");
      if (tokens.includes("scorer") && Option.isSome(id) && Option.isSome(use)) {
        scorers.push({ ...at, id: id.value, start, use: use.value, view: "scorer" });
      }
    }
  }

  return {
    CustomOperatorCall: calls,
    CustomOperatorDefinition: definitions,
    CustomOperatorOperand: operands,
    OperandLiteral: literals,
    OperandVariable: variables,
    RubricBlockView: views,
    ScorerRubric: scorers,
  };
};
