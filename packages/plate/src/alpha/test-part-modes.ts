/**
 * Alpha's subset of a test part's modes: the one law every reader of Alpha's tests (metis's
 * content admission, alphatest-import, AlphaTest's backend and player) holds a `qti-test-part` to,
 * so no reader defaults a mode, infers one from another flag, or keeps a second copy of the rule.
 *
 * QTI 3.0.1 already requires both attributes: `TestPartDType` declares `navigation-mode` and
 * `submission-mode` with `use="required"` (`imsqti_asiv3p0p1_v1p0.xsd` lines 33365 and 33379, as
 * pantry's inventory reads them, `#pantry/vocab/inventory/attributes.ts`), each an `xs:string`
 * enumeration with `whiteSpace="preserve"`, so a value is compared as written. This law states that
 * requirement itself, so a reader of a document no validator saw still refuses a part that omits
 * one, and adds Alpha's restriction: of QTI's four pairs a part serves only two (BACK-BUTTON's
 * contract, rule 2, approved by the owner on 2026-11-30):
 *
 * - `linear` with `individual`: forward only, each item submitted as it is left (a FastMath drill, a
 *   K–2 mastery gate);
 * - `nonlinear` with `simultaneous`: free inside the part, every item submitted once at its end.
 *
 * `linear` with `simultaneous` and `nonlinear` with `individual` are refused, as is any value
 * outside QTI's enumerations; a refusal names the part and is never repaired. The law reads a
 * part's two attributes and nothing else: what `linear` once implied beside its navigation (review,
 * scratchpad) is its own property, read where it is declared.
 *
 * **Why `alpha/`.** The restriction is Alpha's delivery subset, not QTI's: pantry stores every
 * valid QTI 3.0.1 test (spec reading `tests-stored-as-defined`) and core plate delivers no test, so
 * the law lives with Alpha's other extensions, which core never imports.
 *
 * **Why a leaf.** It imports no value (crust's tree is a type), so a host outside qti-pie imports
 * it as TypeScript from its path with none of plate's dependencies installed: {@link partModesOf}
 * for a reader holding a part's two values (a JSON-published test), {@link testPartModesOf} for one
 * holding the parsed test document.
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/impl
 */
import type { Element } from "@qti-pie/crust/tree.ts";

/**
 * The namespace of QTI 3.0.1's assessment elements.
 */
const asiNamespace = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * A test part's modes, one of Alpha's two legal pairs.
 */
export type TestPartModes =
  | { readonly navigationMode: "linear"; readonly submissionMode: "individual" }
  | { readonly navigationMode: "nonlinear"; readonly submissionMode: "simultaneous" };

/**
 * A part's modes refused, by why.
 */
export type PartModesRefusal =
  | { readonly code: "navigation-mode-missing" }
  | { readonly code: "submission-mode-missing" }
  | {
      readonly code: "modes-outside-subset";
      readonly navigationMode: string;
      readonly submissionMode: string;
    };

/**
 * Every code a refusal of this law carries, in the order a reader checks them.
 */
export const testPartModesRefusalCodes = [
  "not-an-assessment-test",
  "test-part-missing",
  "navigation-mode-missing",
  "submission-mode-missing",
  "modes-outside-subset",
] as const;

/**
 * A code of {@link testPartModesRefusalCodes}.
 */
export type TestPartModesRefusalCode = (typeof testPartModesRefusalCodes)[number];

/**
 * A part's two attribute values as written, `undefined` where the attribute is absent, admitted as
 * one of Alpha's pairs or refused: a missing attribute first (both, where both are missing), else
 * a pair outside the subset.
 */
export const partModesOf = (
  navigationMode: string | undefined,
  submissionMode: string | undefined,
):
  | { readonly admitted: true; readonly modes: TestPartModes }
  | {
      readonly admitted: false;
      readonly refusals: readonly [PartModesRefusal, ...PartModesRefusal[]];
    } => {
  if (navigationMode === undefined) {
    return {
      admitted: false,
      refusals: [
        { code: "navigation-mode-missing" },
        ...(submissionMode === undefined ? [{ code: "submission-mode-missing" } as const] : []),
      ],
    };
  }

  if (submissionMode === undefined) {
    return { admitted: false, refusals: [{ code: "submission-mode-missing" }] };
  }

  if (navigationMode === "linear" && submissionMode === "individual") {
    return { admitted: true, modes: { navigationMode, submissionMode } };
  }

  if (navigationMode === "nonlinear" && submissionMode === "simultaneous") {
    return { admitted: true, modes: { navigationMode, submissionMode } };
  }

  return {
    admitted: false,
    refusals: [{ code: "modes-outside-subset", navigationMode, submissionMode }],
  };
};

/**
 * An admitted part: its identifier, its place among the test's parts (from 0) and its modes.
 */
export interface AdmittedTestPart {
  readonly identifier: string | undefined;
  readonly modes: TestPartModes;
  readonly position: number;
}

/**
 * A refusal of a test document, naming the part it concerns where it concerns one.
 */
export type TestPartModesRefusal =
  | { readonly code: "not-an-assessment-test"; readonly root: string }
  | { readonly code: "test-part-missing" }
  | (PartModesRefusal & {
      readonly identifier: string | undefined;
      readonly position: number;
    });

/**
 * A test document's verdict under the law: every part admitted, or every refusal.
 */
export type TestPartModesVerdict =
  | {
      readonly admitted: true;
      readonly parts: readonly [AdmittedTestPart, ...AdmittedTestPart[]];
    }
  | {
      readonly admitted: false;
      readonly refusals: readonly [TestPartModesRefusal, ...TestPartModesRefusal[]];
    };

/**
 * An unprefixed attribute's value as written, `undefined` where the element has none: the one way
 * Alpha's test laws read an attribute.
 */
export const attributeOf = (element: Element, local: string): string | undefined =>
  element.attributes.find((attribute) => attribute.namespace === "" && attribute.local === local)
    ?.value;

/**
 * Whether an element is QTI's `local`, in QTI 3.0.1's assessment namespace: the one way Alpha's
 * test laws name an element.
 */
export const isQti = (element: Element, local: string): boolean =>
  element.namespace === asiNamespace && element.local === local;

/**
 * An element's own QTI children named `local`, in document order.
 */
export const qtiChildrenOf = (element: Element, local: string): readonly Element[] =>
  element.children.filter(
    (child): child is Element => child.kind === "element" && isQti(child, local),
  );

/**
 * A test part as written: its element, its place among the test's parts (from 0), and its
 * identifier and two modes as written, `undefined` where absent.
 */
export interface WrittenTestPart {
  readonly element: Element;
  readonly identifier: string | undefined;
  readonly navigationMode: string | undefined;
  readonly position: number;
  readonly submissionMode: string | undefined;
}

/**
 * A test document's parts as written, the one reader of them: the root's own `qti-test-part`
 * children in document order, or `undefined` where the root is no `qti-assessment-test`.
 */
export const testPartsOf = (root: Element): readonly WrittenTestPart[] | undefined =>
  isQti(root, "qti-assessment-test")
    ? qtiChildrenOf(root, "qti-test-part").map((element, position) => ({
        element,
        identifier: attributeOf(element, "identifier"),
        navigationMode: attributeOf(element, "navigation-mode"),
        position,
        submissionMode: attributeOf(element, "submission-mode"),
      }))
    : undefined;

/**
 * A parsed test document's root, a `qti-assessment-test`, judged part by part in document order:
 * admitted with every part's modes, or refused with every reason of every part. A root that is no
 * assessment test, or a test with no part, is refused whole.
 */
export const testPartModesOf = (root: Element): TestPartModesVerdict => {
  const parts = testPartsOf(root);

  if (parts === undefined) {
    return { admitted: false, refusals: [{ code: "not-an-assessment-test", root: root.qname }] };
  }

  const admitted: AdmittedTestPart[] = [];
  const refusals: TestPartModesRefusal[] = [];
  for (const { identifier, navigationMode, position, submissionMode } of parts) {
    const verdict = partModesOf(navigationMode, submissionMode);
    if (verdict.admitted) {
      admitted.push({ identifier, modes: verdict.modes, position });
    } else {
      for (const refusal of verdict.refusals) {
        refusals.push({ ...refusal, identifier, position });
      }
    }
  }

  const [refused, ...refusedRest] = refusals;
  if (refused !== undefined) {
    return { admitted: false, refusals: [refused, ...refusedRest] };
  }

  const [first, ...rest] = admitted;
  if (first === undefined) {
    return { admitted: false, refusals: [{ code: "test-part-missing" }] };
  }

  return { admitted: true, parts: [first, ...rest] };
};
