/**
 * Alpha's rules for a mastery gate's test, the one home of each (BACK-BUTTON's contract, rules 2 to
 * 4, approved by the owner on 2026-11-30): what a gate's parts navigate and submit by its grade,
 * and that no gate's item is reviewed once submitted.
 * metis's forms are written from {@link gatePartModes}, and the check ETL holds every stored gate
 * to {@link gatePartModesRefusalsOf} and {@link gateAllowReviewRefusalsOf}, so no reader keeps a
 * second copy of a rule.
 *
 * - **Modes by grade** ({@link gatePartModes}): Kindergarten to Grade 2 forward only, item by item
 *   (`linear` with `individual`), since those children are not trained to review their answers;
 *   Grades 3 to 8 free within each part, submitted whole (`nonlinear` with `simultaneous`). A part
 *   is read by Alpha's test-part law's one reader (`#plate/alpha/test-part-modes.ts`), and a part
 *   that law refuses (a mode missing, a pair outside the subset) is that law's fault alone: this
 *   rule judges only an admitted pair against the grade's, so one fault is one refusal.
 * - **No review** (`gate-allow-review`): every item a gate's part holds is delivered under an
 *   effective `allow-review` of false, QTI's own switch: "If set to 'false' the candidate can not
 *   review the qti-item-body or their responses once they have submitted their last attempt" (IM
 *   7.19.3). A `qti-item-session-control` "applies to all items in the scope" it is declared in,
 *   and the nearest scope that states an attribute decides it (IM 5.159.3, 5.10.5, 5.11.4), else
 *   the attribute's default, true. The attribute is an `xs:boolean`, read by plate's one lexical
 *   rule (`#plate/xs-boolean.ts`): `0` and `false` are false. Alpha's subset, as AlphaTest's
 *   delivery holds it, states review once per part: the part's own control states false
 *   (`review-allowed` where it states true or nothing), a value outside the lexical space at any
 *   scope is refused (`review-not-boolean`), and a section or item reference whose control states a
 *   value other than its part's is refused (`review-scope-disagrees`), even where the nearer value
 *   is false, so delivery and the check refuse the same documents. With none of these, every item
 *   is under false. The rule is total: a part with no item reference, or one holding a
 *   `qti-assessment-section-ref` (whose items this document does not hold), is refused, never
 *   passed having checked nothing.
 * - A gate's record carries no setting of its own: its scratchpad is the sitting's Access for All PNP
 *   and its same-day rule the sitting's administration rule (BACK-BUTTON's contract, amendment of
 *   2026-12-01 03:1xZ); every record's custom keys are held by `#plate/alpha/record-keys.ts`.
 *
 * **Which tests are gates.** A gate and its grade are a declared fact the caller supplies
 * ({@link Gate}): the host takes them from the publish record that lists every gate form, never
 * from an identifier's pattern. A grade is named as metis's forms name it, `"K"` and `"1"` to
 * `"8"`; {@link gateGradeStoreCodes} is the one table of the store's codes for them.
 *
 * **Why a leaf.** It imports values from two other leaves and crust's tree as a type, so a host
 * outside qti-pie imports it from its path with none of plate's dependencies installed.
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/impl
 */
import type { Element } from "@qti-pie/crust/tree.ts";
import type { TestPartModes } from "#plate/alpha/test-part-modes.ts";
import {
  attributeOf,
  isQti,
  partModesOf,
  qtiChildrenOf,
  testPartsOf,
} from "#plate/alpha/test-part-modes.ts";
import { xsBooleanValueOf } from "#plate/xs-boolean.ts";

/**
 * Every grade a gate is written for, as metis's forms name it: Kindergarten, then Grades 1 to 8.
 */
export const gateGrades = ["K", "1", "2", "3", "4", "5", "6", "7", "8"] as const;

/**
 * A grade of {@link gateGrades}.
 */
export type GateGrade = (typeof gateGrades)[number];

/**
 * Each grade's code in the store's record metadata (`grade`): Kindergarten `"0"`, a grade its
 * number. The one table between the two names.
 */
export const gateGradeStoreCodes: Readonly<Record<GateGrade, string>> = {
  "1": "1",
  "2": "2",
  "3": "3",
  "4": "4",
  "5": "5",
  "6": "6",
  "7": "7",
  "8": "8",
  K: "0",
};

/**
 * The grade a store code names, `undefined` for a code that names no gate grade.
 */
export const gateGradeOfStoreCode = (code: string): GateGrade | undefined =>
  gateGrades.find((grade) => gateGradeStoreCodes[grade] === code);

/**
 * A test declared a gate, and the grade it is written for.
 */
export interface Gate {
  readonly grade: GateGrade;
}

/**
 * Forward only, item by item.
 */
const forwardOnly = { navigationMode: "linear", submissionMode: "individual" } as const;

/**
 * Free within the part, submitted whole.
 */
const freeWithinPart = { navigationMode: "nonlinear", submissionMode: "simultaneous" } as const;

/**
 * Every part's modes, by the gate's grade: the one table a gate's parts are written from and held
 * to.
 */
export const gatePartModes: Readonly<Record<GateGrade, TestPartModes>> = {
  "1": forwardOnly,
  "2": forwardOnly,
  "3": freeWithinPart,
  "4": freeWithinPart,
  "5": freeWithinPart,
  "6": freeWithinPart,
  "7": freeWithinPart,
  "8": freeWithinPart,
  K: forwardOnly,
};

/**
 * Every code of the part-modes rule.
 */
export const gatePartModesCodes = ["modes-not-grade"] as const;

/**
 * Every code of the review rule: a part whose own control does not state false, an `allow-review`
 * that is no `xs:boolean`, a nearer scope stating a value other than its part's, a part holding no
 * item reference, a part reaching items through a section reference this document does not hold.
 */
export const gateAllowReviewCodes = [
  "review-allowed",
  "review-not-boolean",
  "review-scope-disagrees",
  "part-without-items",
  "section-ref-unresolved",
] as const;

/**
 * A scope inside a part that states `allow-review`: a section or an item reference, by identifier
 * and place among the part's scopes of its kind in document order (from 0).
 */
export interface NearerScope {
  readonly identifier: string | undefined;
  readonly index: number;
  readonly kind: "item-ref" | "section";
}

/**
 * A gate's rule refused, naming where: a part by identifier and place (from 0), or a section or
 * item reference by identifier and place among the part's of its kind in document order (from 0).
 */
export type GateRefusal =
  | {
      readonly code: (typeof gatePartModesCodes)[number];
      readonly expected: TestPartModes;
      readonly identifier: string | undefined;
      readonly modes: TestPartModes;
      readonly position: number;
      readonly rule: "gate-part-modes";
    }
  | {
      readonly code: "review-allowed";
      readonly part: string | undefined;
      readonly position: number;
      readonly rule: "gate-allow-review";
      readonly written: string | undefined;
    }
  | {
      readonly code: "review-not-boolean";
      readonly part: string | undefined;
      readonly position: number;
      readonly rule: "gate-allow-review";
      readonly scope: NearerScope | undefined;
      readonly written: string;
    }
  | {
      readonly code: "review-scope-disagrees";
      readonly part: string | undefined;
      readonly partValue: boolean;
      readonly position: number;
      readonly rule: "gate-allow-review";
      readonly scope: NearerScope;
      readonly written: string;
    }
  | {
      readonly code: "part-without-items";
      readonly part: string | undefined;
      readonly position: number;
      readonly rule: "gate-allow-review";
    }
  | {
      readonly code: "section-ref-unresolved";
      readonly href: string | undefined;
      readonly index: number;
      readonly part: string | undefined;
      readonly position: number;
      readonly rule: "gate-allow-review";
    };

/**
 * The `allow-review` a scope states, as written: its own `qti-item-session-control`'s, `undefined`
 * where it has none or its control leaves the attribute unstated.
 */
const allowReviewStatedBy = (scope: Element): string | undefined => {
  const [control] = qtiChildrenOf(scope, "qti-item-session-control");

  return control === undefined ? undefined : attributeOf(control, "allow-review");
};

/**
 * What a part holds, in document order: each section and item reference, by kind and place among
 * its kind, with the `allow-review` it states as written, and each section reference.
 */
type Held =
  | {
      readonly kind: "item-ref" | "section";
      readonly scope: NearerScope;
      readonly written: string | undefined;
    }
  | { readonly index: number; readonly kind: "section-ref"; readonly ref: Element };

/**
 * Every section, item reference and section reference under a scope, depth first in document
 * order, each kind's places counted from `counts`, which it advances.
 */
const heldOf = (
  scope: Element,
  counts: { item: number; ref: number; section: number },
): readonly Held[] =>
  scope.children.flatMap((child): readonly Held[] => {
    if (child.kind !== "element") {
      return [];
    }

    if (isQti(child, "qti-assessment-section")) {
      const index = counts.section;

      counts.section += 1;

      return [
        {
          kind: "section",
          scope: { identifier: attributeOf(child, "identifier"), index, kind: "section" },
          written: allowReviewStatedBy(child),
        },
        ...heldOf(child, counts),
      ];
    }

    if (isQti(child, "qti-assessment-item-ref")) {
      const index = counts.item;

      counts.item += 1;

      return [
        {
          kind: "item-ref",
          scope: { identifier: attributeOf(child, "identifier"), index, kind: "item-ref" },
          written: allowReviewStatedBy(child),
        },
      ];
    }

    if (isQti(child, "qti-assessment-section-ref")) {
      const index = counts.ref;

      counts.ref += 1;

      return [{ index, kind: "section-ref", ref: child }];
    }

    return [];
  });

/**
 * A gate's parts held to its grade's modes: every part whose pair Alpha's subset admits but is not
 * the pair {@link gatePartModes} gives its grade. A part the subset refuses, or a root that is no
 * assessment test, is the test-part law's refusal, not this rule's.
 */
export const gatePartModesRefusalsOf = (gate: Gate, root: Element): readonly GateRefusal[] => {
  const expected = gatePartModes[gate.grade];

  return (testPartsOf(root) ?? []).flatMap(
    ({ identifier, navigationMode, position, submissionMode }) => {
      const verdict = partModesOf(navigationMode, submissionMode);

      return !verdict.admitted || verdict.modes.navigationMode === expected.navigationMode
        ? []
        : [
            {
              code: "modes-not-grade",
              expected,
              identifier,
              modes: verdict.modes,
              position,
              rule: "gate-part-modes",
            } as const,
          ];
    },
  );
};

/**
 * One part's refusals of the review rule: none exactly when its own control states false, every
 * nearer statement is a valid `xs:boolean` equal to it, it reaches at least one item and no section
 * reference, so every item it holds is under false.
 */
const partReviewRefusalsOf = (
  part: Element,
  identifier: string | undefined,
  position: number,
): readonly GateRefusal[] => {
  const written = allowReviewStatedBy(part);
  const partValue = written === undefined ? true : xsBooleanValueOf(written);
  const held = heldOf(part, { item: 0, ref: 0, section: 0 });
  const where = { part: identifier, position, rule: "gate-allow-review" } as const;
  const partRefusals = ((): readonly GateRefusal[] => {
    if (written !== undefined && partValue === undefined) {
      return [{ ...where, code: "review-not-boolean", scope: undefined, written }];
    }

    return partValue === true ? [{ ...where, code: "review-allowed", written }] : [];
  })();
  const heldRefusals = held.flatMap((each): readonly GateRefusal[] => {
    if (each.kind === "section-ref") {
      return [
        {
          ...where,
          code: "section-ref-unresolved",
          href: attributeOf(each.ref, "href"),
          index: each.index,
        },
      ];
    }

    if (each.written === undefined) {
      return [];
    }

    const value = xsBooleanValueOf(each.written);

    if (value === undefined) {
      return [{ ...where, code: "review-not-boolean", scope: each.scope, written: each.written }];
    }

    return partValue === undefined || value === partValue
      ? []
      : [
          {
            ...where,
            code: "review-scope-disagrees",
            partValue,
            scope: each.scope,
            written: each.written,
          },
        ];
  });

  return [
    ...partRefusals,
    ...(held.some((each) => each.kind === "item-ref")
      ? []
      : [{ ...where, code: "part-without-items" } as const]),
    ...heldRefusals,
  ];
};

/**
 * A gate's items held to no review, every part of it, by the rule's codes.
 */
export const gateAllowReviewRefusalsOf = (root: Element): readonly GateRefusal[] =>
  (testPartsOf(root) ?? []).flatMap(({ element, identifier, position }) =>
    partReviewRefusalsOf(element, identifier, position),
  );
