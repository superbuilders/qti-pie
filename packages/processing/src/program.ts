/**
 * A compiled document: an item's or a test's declarations and rules, as the compiler makes them
 * from the stored document and the processing languages run them.
 *
 * @module
 */
import type {
  Expression,
  Mapping,
  AreaMapping,
  VariableRef,
  VariableRole,
} from "#processing/ir.ts";
import type { Interaction } from "#processing/compile/body.ts";
import type { Demand } from "#processing/run.ts";
import type { Rubrics } from "#processing/rubric.ts";
import type { Digest, Null, Single, Value, ValueType } from "#processing/value.ts";

/**
 * A lookup table (§5.78, §5.90): a match table's integer sources, or an interpolation table's
 * float sources each with whether it includes its boundary (default true), in document order, every
 * entry reachable, and the value no entry gives, which every table declares (reading
 * `lookup-table-reachable`).
 */
export type LookupTable =
  | {
      readonly defaultValue: Single;
      readonly entries: readonly { readonly source: bigint; readonly target: Single }[];
      readonly kind: "match";
    }
  | {
      readonly defaultValue: Single;
      readonly entries: readonly {
        readonly includeBoundary: boolean;
        readonly source: number;
        readonly target: Single;
      }[];
      readonly kind: "interpolation";
    };

/**
 * How an item's SCORE reads a response, the reading its marks are made by
 * (`#processing/marking.ts`, reading `score-read-mappings`): by area against its area mapping, by
 * its mapping, against its correct response, or by none of these.
 */
export type MarkReading =
  | { readonly kind: "area"; readonly mapping: AreaMapping }
  | { readonly kind: "mapped"; readonly mapping: Mapping }
  | { readonly kind: "matched" }
  | { readonly kind: "none" };

/**
 * What every declaration holds: its identifier, its role and its type.
 */
interface Declared<R extends VariableRole> {
  readonly identifier: string;
  readonly role: R;
  readonly type: ValueType;
}

/**
 * A response declaration (§5.142). It starts NULL whatever it declares (§2.2.2.1): its declared
 * default is its `default`, the value a default submission gives it.
 */
export interface ResponseDeclaration extends Declared<"response"> {
  /**
   * Its area mapping, none where it writes none.
   */
  readonly areaMapping: AreaMapping | undefined;
  /**
   * The correct response it declares, NULL where none.
   */
  readonly correct: Value;
  /**
   * The default it writes, NULL where none.
   */
  readonly default: Value;
  /**
   * Its mapping, none where it writes none.
   */
  readonly mapping: Mapping | undefined;
}

/**
 * An outcome declaration (§4.5). It starts at its default, else a single numeric one at 0 and any
 * other NULL (reading `numeric-outcome-default`).
 */
export interface OutcomeDeclaration extends Declared<"outcome"> {
  /**
   * The default it writes, NULL where none.
   */
  readonly default: Value;
  /**
   * Its `external-scored`, who scores it outside processing: `human` or `externalMachine` (QTI
   * 3.0.1 Table 4.5.10, "This identifies whether the value of the outcome variable is produced by
   * human or by machine scoring"), a CAT 1.0 engine among the machines (reading
   * `cat-outcome-merge`); none where it writes none.
   */
  readonly externalScored: "externalMachine" | "human" | undefined;
  /**
   * Its `interpretation`, "a human interpretation of the variable's value" (QTI 3.0.1 §4.5.5), as
   * written; none where it writes none.
   */
  readonly interpretation: string | undefined;
  /**
   * Its lookup table, none where it declares none.
   */
  readonly lookup: LookupTable | undefined;
  /**
   * Its `mastery-value`, the value at or above which its candidate has mastered what it measures
   * (QTI 3.0.1 §4.5.9, reading `reply-summary`).
   */
  readonly masteryValue: number | undefined;
  /**
   * Its `normal-maximum`.
   */
  readonly normalMaximum: number | undefined;
  /**
   * Its `normal-minimum`.
   */
  readonly normalMinimum: number | undefined;
  /**
   * Its `variable-identifier-ref`, "the identifier for an external variable that will be used to
   * provide the external scoring value" (QTI 3.0.1 Table 4.5.11), its text collapsed: the name a
   * CAT 1.0 engine reports the outcome by (reading `cat-variable-identifier-ref`); none where it
   * writes none.
   */
  readonly variableIdentifierRef: string | undefined;
  /**
   * Who it is intended for: its `view`, in QTI 3.0.1's order of its View vocabulary; every view
   * where it writes none, since "If no view is specified the outcome is treated as relevant to all
   * views" (§4.5.4).
   */
  readonly views: readonly View[];
}

/**
 * A template declaration (§5.155) or a context declaration (§5.34): it starts at its default, else
 * NULL.
 */
export interface DefaultedDeclaration<R extends "context" | "template"> extends Declared<R> {
  /**
   * The default it writes, NULL where none.
   */
  readonly default: Value;
}

/**
 * A built-in session variable (§2.2.2): an item's `numAttempts` and `duration`, a test's
 * `duration`, which the session sets and no rule may; and an item's `completionStatus`, an outcome
 * "declared implicitly" (§2.2.2.3) that a rule setting an outcome may set (reading
 * `processing-identifier-kind`). None writes a default, so its default is NULL.
 */
export interface BuiltInDeclaration<
  R extends "built-in" | "completion-status",
> extends Declared<R> {
  readonly default: Null;
}

/**
 * A declared variable, by its role: each role's declaration holds exactly what QTI lets its element
 * write.
 */
export type Declaration =
  | BuiltInDeclaration<"built-in">
  | BuiltInDeclaration<"completion-status">
  | DefaultedDeclaration<"context">
  | DefaultedDeclaration<"template">
  | OutcomeDeclaration
  | ResponseDeclaration;

/**
 * The declaration of one role.
 */
export type DeclarationOf<R extends VariableRole> = Extract<Declaration, { readonly role: R }>;

/**
 * Whether a declaration is of a role.
 *
 * @param role - The role.
 * @returns The test, which narrows the declaration to its role's.
 */
const ofRole =
  <R extends VariableRole>(role: R) =>
  (declaration: Declaration): declaration is DeclarationOf<R> =>
    declaration.role === role;

/**
 * A program's declarations of one role, in declaration order.
 *
 * @param declarations - The program's declarations, by identifier.
 * @param role - The role.
 * @returns Its declarations of the role.
 */
export const declaredAs = <R extends VariableRole>(
  declarations: ReadonlyMap<string, Declaration>,
  role: R,
): readonly DeclarationOf<R>[] => [...declarations.values()].filter(ofRole(role));

/**
 * A program's declaration of an identifier, where it is of a role.
 *
 * @param declarations - The program's declarations, by identifier.
 * @param identifier - The identifier.
 * @param role - The role.
 * @returns Its declaration, or `undefined` where it declares none of the role.
 */
export const declarationOf = <R extends VariableRole>(
  declarations: ReadonlyMap<string, Declaration>,
  identifier: string,
  role: R,
): DeclarationOf<R> | undefined => {
  const declaration = declarations.get(identifier);

  return declaration !== undefined && ofRole(role)(declaration) ? declaration : undefined;
};

/**
 * A declaration's value where a map of values set or bound gives none: its declared default (QTI
 * 3.0.1 §2.2.2). This is the one place a value set by template processing (a template value, a
 * default it sets), a context's bound value or a test's template default stands over what the
 * declaration writes; absence from the map is the declaration standing as written.
 *
 * @param values - The values set or bound, by identifier.
 * @param declaration - The declaration.
 * @returns The map's value for it, else its default.
 */
export const orDeclared = (values: ReadonlyMap<string, Value>, declaration: Declaration): Value =>
  values.get(declaration.identifier) ?? declaration.default;

/**
 * A response's correct response where the correct responses template processing set give none:
 * the one it declares (§5.156).
 *
 * @param correct - The correct responses set, by identifier.
 * @param declaration - The response's declaration.
 * @returns The set correct response, else the declared one.
 */
export const correctOrDeclared = (
  correct: ReadonlyMap<string, Value>,
  declaration: ResponseDeclaration,
): Value => correct.get(declaration.identifier) ?? declaration.correct;

/**
 * The views QTI 3.0.1 names, its View vocabulary (§4.5.4, the XSD's `ViewEnumDType`), in its order:
 * who an outcome is intended for.
 */
export const views = [
  "author",
  "candidate",
  "proctor",
  "scorer",
  "testConstructor",
  "tutor",
] as const;

/**
 * A view: one audience of an outcome.
 */
export type View = (typeof views)[number];

/**
 * A condition's branch: its test, and the rules it runs when the test is true.
 */
export interface Branch<R> {
  readonly rules: readonly R[];
  readonly when: Expression;
}

/**
 * A condition: its branches in order (if, then each else-if), and the else's rules, none where it
 * has no else. A branch runs when its test is the single boolean true; NULL is not true (§5.114).
 */
export interface Condition<R> {
  readonly branches: readonly Branch<R>[];
  readonly kind: "condition";
  readonly otherwise: readonly R[];
  readonly place: number;
}

/**
 * A set of a variable to an expression's value.
 */
export interface SetRule<K extends string> {
  readonly expression: Expression;
  readonly kind: K;
  readonly place: number;
  readonly target: VariableRef;
}

/**
 * A `qti-lookup-outcome-value`: an outcome set to what its table maps the expression's value to.
 */
export interface LookupRule {
  readonly expression: Expression;
  readonly kind: "lookup-outcome";
  readonly place: number;
  readonly table: LookupTable;
  readonly target: VariableRef;
}

/**
 * An exit of one processing language.
 */
export interface ExitRule<K extends string> {
  readonly kind: K;
  readonly place: number;
}

/**
 * A response processing rule (§4.6): fragments spliced, a template expanded.
 */
export type ResponseRule =
  | Condition<ResponseRule>
  | ExitRule<"exit-response">
  | LookupRule
  | SetRule<"set-outcome">;

/**
 * A template processing rule (§5.156). A constraint stands only at the top level (reading
 * `template-constraint-placement`).
 */
export type TemplateRule =
  | Condition<TemplateRule>
  | ExitRule<"exit-template">
  | SetRule<"set-correct">
  | SetRule<"set-default">
  | SetRule<"set-template">
  | { readonly expression: Expression; readonly kind: "constraint"; readonly place: number };

/**
 * An outcome processing rule (§5.102): fragments spliced.
 */
export type OutcomeRule =
  | Condition<OutcomeRule>
  | ExitRule<"exit-test">
  | LookupRule
  | SetRule<"set-outcome">;

/**
 * An authoring defect the compile reports beside an item's program, never a refusal: the item is
 * compiled and grades as written.
 *
 * - `key-short`: the item's own key, its correct response or its mapping's best answer, earns
 *   `earned` where the item's maximum is `maximum`, so no candidate earns full credit
 *   (`earningKey`, `#processing/compile/key.ts`). QTI-service's ruling of 2026-12-12: TimeBack
 *   graded such items, and a child's answer is graded as it was; the authors are told.
 */
export interface CompileWarning {
  readonly code: "key-short";
  /**
   * What the warning says, to an author.
   */
  readonly detail: string;
  readonly earned: number;
  readonly maximum: number;
}

/**
 * A compiled item.
 */
export interface CompiledItem {
  /**
   * Whether the item is adaptive (§5.7): its outcomes carry from attempt to attempt, and it closes
   * when its processing sets `completionStatus` to `completed`.
   */
  readonly adaptive: boolean;
  /**
   * Every declaration, the built-ins among them, by identifier.
   */
  readonly declarations: ReadonlyMap<string, Declaration>;
  readonly digest: Digest;
  /**
   * Its handoff: the demand of its first operator, in document order, whose service takes each
   * attempt off before any rule runs (a recorded operator whose entry says `handoff`, TimeBack's
   * AsyncScore). Every attempt is pending on it until its answer is in. None for every other item.
   */
  readonly handoff: Demand | undefined;
  readonly identifier: string;
  /**
   * The interactions of its body that response admission judges (§7.19.7), in document order.
   */
  readonly interactions: readonly Interaction[];
  readonly kind: "item";
  /**
   * How SCORE reads each response, by identifier, fixed when it is compiled from SCORE's own reads
   * (`markingOf`): the reading each response's marks follow, never a mapping only another outcome
   * reads (reading `score-read-mappings`).
   */
  readonly marking: ReadonlyMap<string, MarkReading>;
  /**
   * The most the item awards, the one source of its credit, fixed by the scoring law when it is
   * compiled: its declared maximum (SCORE's `normal-maximum`, else the constant MAXSCORE states,
   * reading `declared-maximum`) where its credit can be partial, else the one constant its response
   * processing awards. For an item the law does not judge (a writing item, or one that scores no
   * response), its declared maximum, none where it declares none.
   */
  readonly maximum: number | undefined;
  readonly responseProcessing: readonly ResponseRule[];
  /**
   * The rubric versions its `rubric-score` calls name, by key, which the rubric law holds to its
   * response processing: the versions a host stores the item as applying and reads with it, and
   * no other of its package's.
   */
  readonly rubrics: Rubrics;
  readonly templateProcessing: readonly TemplateRule[];
  /**
   * The authoring defects its compile found that refuse nothing ({@link CompileWarning}), in the
   * order found; none for an item without one.
   */
  readonly warnings: readonly CompileWarning[];
}

/**
 * An item ref of a compiled test: its identifier, the item it names, its categories, the sections
 * that hold it, its weights and its template defaults.
 */
export interface CompiledItemRef {
  readonly categories: readonly string[];
  readonly identifier: string;
  readonly item: CompiledItem;
  /**
   * The identifier of the test part that holds it, whose end closes its session (§5.159.5).
   */
  readonly part: string;
  readonly sections: readonly string[];
  /**
   * Each `qti-template-default`: the template variable it sets and the test-level expression whose
   * value it takes (§5.152).
   */
  readonly templateDefaults: readonly {
    readonly expression: Expression;
    readonly template: string;
  }[];
  /**
   * The effective `validate-responses` of the item's session (QTI 3.0.1 §7.19.7, default false):
   * the nearest the item ref, its sections or its test part writes, and false outside an individual
   * test part, since the attribute "is only applicable when the item is in a qti-test-part with
   * individual submission mode".
   */
  readonly validate: boolean;
  readonly weights: ReadonlyMap<string, number>;
}

/**
 * A compiled test.
 */
export interface CompiledTest {
  /**
   * The test's own declarations, the built-ins among them, by identifier.
   */
  readonly declarations: ReadonlyMap<string, Declaration>;
  readonly digest: Digest;
  readonly identifier: string;
  readonly itemRefs: readonly CompiledItemRef[];
  readonly kind: "test";
  readonly outcomeProcessing: readonly OutcomeRule[];
  /**
   * Each `qti-assessment-section` of the test document, at any depth, by identifier, with the
   * identifier of the test part that holds it: a section stands in one part (§5.159), whether or
   * not an item ref stands in it.
   */
  readonly sectionParts: ReadonlyMap<string, string>;
}
