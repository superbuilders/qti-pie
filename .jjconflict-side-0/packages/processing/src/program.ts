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
import type { Digest } from "#processing/graded.ts";
import type { Demand } from "#processing/run.ts";
import type { Single, Value, ValueType } from "#processing/value.ts";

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
 * A declared variable: its identifier, role and type, and the value it starts at.
 *
 * - A response starts NULL whatever it declares (§2.2.2.1); its declared default is its `default`.
 * - An outcome starts at its default, else a single numeric one at 0 and any other NULL (reading
 *   `numeric-outcome-default`).
 * - A template variable and a context variable start at their defaults, else NULL.
 */
export interface Declaration {
  /**
   * The correct response a response declares, NULL where none (and for every other role).
   */
  readonly correct: Value;
  /**
   * The default the declaration writes, NULL where none.
   */
  readonly default: Value;
  readonly identifier: string;
  /**
   * An outcome's `interpretation`, "a human interpretation of the variable's value" (QTI 3.0.1
   * §4.5.5), as written; none where it writes none.
   */
  readonly interpretation: string | undefined;
  /**
   * An outcome's lookup table.
   */
  readonly lookup: LookupTable | undefined;
  /**
   * A response's area mapping.
   */
  readonly areaMapping: AreaMapping | undefined;
  /**
   * A response's mapping.
   */
  readonly mapping: Mapping | undefined;
  /**
   * An outcome's `mastery-value`, the value at or above which its candidate has mastered what it
   * measures (QTI 3.0.1 §4.5.9, reading `reply-summary`).
   */
  readonly masteryValue: number | undefined;
  /**
   * An outcome's `normal-maximum`.
   */
  readonly normalMaximum: number | undefined;
  /**
   * An outcome's `normal-minimum`.
   */
  readonly normalMinimum: number | undefined;
  readonly role: VariableRole;
  readonly type: ValueType;
  /**
   * Who it is intended for: an outcome's `view`, in QTI 3.0.1's order of its View vocabulary; every
   * view where it writes none, since "If no view is specified the outcome is treated as relevant to
   * all views" (§4.5.4), and every view for every other role.
   */
  readonly views: readonly View[];
}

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
  readonly templateProcessing: readonly TemplateRule[];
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
