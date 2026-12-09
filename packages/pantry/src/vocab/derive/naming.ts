/**
 * The handles of the elements an XSD declares with more than one type: one naming decision per
 * (namespace, element, type), stated once, which every derivation reads.
 *
 * An element declared with one type is the kind of its handle prefix and local name, so it needs
 * no entry here. An element of several types is one kind per type, and which kind a particle
 * stands for follows the type the particle declares, never the parent it sits under: a kind is
 * its element and its type. The handle names the element and, after a dot, its type in lower camel
 * case, shortened (`qti-content-body.rubric` is `RubricBlockContentBodyDType`); one type of an
 * element may keep the plain handle (`qti-feedback-block` is `FeedbackBlockDType`). An anonymous
 * type goes by `anonymous in group <name>`, after the top-level group its declaration is written in
 * (`models.ts`, `declaredOf`), and its handle's suffix names that group.
 *
 * A type is named as the QTI 3.0.1 XSDs name it.
 */
import { Option, Result } from "effect";
import { groupedBy, refuse } from "#pantry/vocab/derive/derive.ts";
import type { XsdReadingError } from "#pantry/vocab/derive/derive.ts";
import { nameKey } from "#pantry/vocab/inventory/types.ts";
import { asiNamespace, cpNamespace, vocabularyNamespaces } from "#pantry/vocab/namespaces.ts";

/**
 * One naming decision: the handle of an element of one of its types, by the name the XSDs give
 * that type.
 */
export interface TypedHandle {
  readonly element: string;
  readonly handle: string;
  readonly namespace: string;
  readonly type: string;
}

/**
 * State the decisions of one namespace.
 *
 * @param namespace - The elements' namespace.
 * @param decisions - Each handle with its element and the name of its type.
 * @returns The decisions.
 */
const decided = (
  namespace: string,
  decisions: Readonly<Record<string, readonly [element: string, type: string]>>,
): readonly TypedHandle[] =>
  Object.entries(decisions).map(([handle, [element, type]]) => ({
    element,
    handle,
    namespace,
    type,
  }));

/**
 * Every naming decision, by namespace.
 *
 * Public: the content-model IR checks the table against the kinds it reads ({@link decisionsHeld}).
 */
export const typedHandles: readonly TypedHandle[] = [
  ...decided(asiNamespace, {
    "qti-content-body.feedback": ["qti-content-body", "FeedbackContentBodyDType"],
    "qti-content-body.modal": ["qti-content-body", "FeedbackFlowContentBodyDType"],
    "qti-content-body.rubric": ["qti-content-body", "RubricBlockContentBodyDType"],
    "qti-content-body.rubricTemplate": [
      "qti-content-body",
      "RubricBlockTemplateBlockContentBodyDType",
    ],
    "qti-content-body.template": ["qti-content-body", "TemplateBlockContentBodyDType"],
    "qti-content-body.testFeedback": ["qti-content-body", "TestFeedbackFlowContentBodyDType"],
    "qti-content-body.testRubric": ["qti-content-body", "TestRubricBlockContentBodyDType"],
    "qti-feedback-block": ["qti-feedback-block", "FeedbackBlockDType"],
    "qti-feedback-block.template": ["qti-feedback-block", "TemplateBlockFeedbackBlockDType"],
    "qti-file-href": ["qti-file-href", "FileHrefDType"],
    "qti-file-href.card": ["qti-file-href", "FileHrefCardDType"],
    "qti-major-increment.radialSI": ["qti-major-increment", "RadialSIValueDType"],
    "qti-major-increment.radialUS": ["qti-major-increment", "RadialUSValueDType"],
    "qti-major-increment.siLinear": ["qti-major-increment", "SILinearValueDType"],
    "qti-major-increment.usLinear": ["qti-major-increment", "USLinearValueDType"],
    "qti-minor-increment.radialSI": ["qti-minor-increment", "RadialSIValueDType"],
    "qti-minor-increment.radialUS": ["qti-minor-increment", "RadialUSValueDType"],
    "qti-minor-increment.siLinear": ["qti-minor-increment", "SILinearValueDType"],
    "qti-minor-increment.usLinear": ["qti-minor-increment", "USLinearValueDType"],
    "qti-rubric-block": ["qti-rubric-block", "RubricBlockDType"],
    "qti-rubric-block.test": ["qti-rubric-block", "TestRubricBlockDType"],
    "qti-template-block": ["qti-template-block", "TemplateBlockDType"],
    "qti-template-block.rubric": ["qti-template-block", "RubricBlockTemplateBlockDType"],
    "qti-template-inline": ["qti-template-inline", "TemplateInlineDType"],
    "qti-template-inline.rubric": ["qti-template-inline", "RubricBlockTemplateInlineDType"],
  }),
  ...decided(cpNamespace, {
    "cp:metadata.file": ["metadata", "FileMetadataDType"],
    "cp:metadata.manifest": ["metadata", "ManifestMetadataDType"],
    "cp:metadata.resource": ["metadata", "ResourceMetadataDType"],
  }),
  ...decided(vocabularyNamespaces.lom.namespace, {
    /**
     * A lifeCycle's contribute (LOM 2.3), whose role is LOM 2.3.1's.
     */
    "lom:contribute": ["contribute", "ContributeLifeCycle.Type"],
    /**
     * A metaMetadata's contribute (LOM 3.2), whose role is LOM 3.2.1's.
     */
    "lom:contribute.metaMetadata": ["contribute", "ContributeMetaMetadata.Type"],
    "lom:duration": ["duration", "Duration.Type"],
    "lom:duration.string": ["duration", "CharacterString.Type"],
    "lom:entry": ["entry", "CharacterString.Type"],
    "lom:entry.langString": ["entry", "LangString.Type"],
    /**
     * A lifeCycle contribute's role, a term of LOM 2.3.1's vocabulary.
     */
    "lom:role": ["role", "RoleLifeCycle.Type"],
    /**
     * A metaMetadata contribute's role, a term of LOM 3.2.1's vocabulary, `creator` or `validator`.
     */
    "lom:role.metaMetadata": ["role", "RoleMetaMetadata.Type"],
    "lom:source": ["source", "CharacterString.Type"],
    "lom:source.langString": ["source", "LangString.Type"],
  }),
  ...decided(vocabularyNamespaces.mathml.namespace, {
    /**
     * MathML's `semantics` in its group `semantics`, a math expression's, whose first child is any
     * math expression (`mathml3-common.xsd` line 72).
     */
    "m:semantics": ["semantics", "anonymous in group semantics"],
    /**
     * MathML's `semantics` in its group `semantics-ci`, a bound variable's, whose first child is
     * `ci` or another of its own (`mathml3-strict-content.xsd` line 65).
     */
    "m:semantics.ci": ["semantics", "anonymous in group semantics-ci"],
    /**
     * MathML's `semantics` in its group `semantics-contexp`, a content expression's, whose first
     * child is a content expression (`mathml3-strict-content.xsd` line 84, the MathML 3 RelaxNG's
     * `semantics-contexp`, `mathml3-strict-content.rnc` lines 14 and 23, which spec reading
     * `mathml-validity` admits wherever a content expression stands).
     */
    "m:semantics.contexp": ["semantics", "anonymous in group semantics-contexp"],
  }),
];

/**
 * The key of a naming decision.
 *
 * @param namespace - The element's namespace.
 * @param element - Its local name.
 * @param type - Its type's name.
 * @returns The key no other decision shares.
 */
const keyOf = (namespace: string, element: string, type: string): string =>
  `${nameKey({ local: element, namespace })} ${type}`;

/**
 * The decisions by namespace, element and type.
 */
const decisions: ReadonlyMap<string, string> = new Map(
  typedHandles.map(({ element, handle, namespace, type }) => [
    keyOf(namespace, element, type),
    handle,
  ]),
);

/**
 * The elements a decision names, by namespace and local name.
 */
const decidedElements: ReadonlySet<string> = new Set(
  typedHandles.map(({ element, namespace }) => nameKey({ local: element, namespace })),
);

/**
 * Look up the handle a decision gives an element of one type.
 *
 * @param namespace - The element's namespace.
 * @param element - Its local name.
 * @param type - Its type's name.
 * @returns The handle, `None` when no decision names the element of that type.
 */
export const decidedHandleOf = (
  namespace: string,
  element: string,
  type: string,
): Option.Option<string> => Option.fromNullishOr(decisions.get(keyOf(namespace, element, type)));

/**
 * Whether a decision names an element of some type, so that every type of it must be decided.
 *
 * @param namespace - The element's namespace.
 * @param element - Its local name.
 * @returns Whether {@link typedHandles} names it.
 */
export const isDecided = (namespace: string, element: string): boolean =>
  decidedElements.has(nameKey({ local: element, namespace }));

/**
 * Refuse a naming table that is not one decision per (namespace, element, type) every one of which
 * names a kind: two decisions of one key, where the lookup keeps the last, or a decision whose
 * handle no declaration reads, a type renamed or removed upstream or a misspelling.
 *
 * @param table - The decisions, {@link typedHandles} where the pinned XSDs are read.
 * @param kinds - The kinds the schemas' declarations read.
 * @returns Nothing, or an {@link XsdReadingError} naming the decisions at fault.
 */
export const decisionsHeld = (
  table: readonly TypedHandle[],
  kinds: ReadonlySet<string>,
): Result.Result<void, XsdReadingError> => {
  const shared = [
    ...groupedBy(table, ({ element, namespace, type }) => keyOf(namespace, element, type)),
  ].filter(([, same]) => same.length > 1);

  if (shared.length > 0) {
    return refuse(
      `src/vocab/derive/naming.ts decides ${shared.map(([key, same]) => `${key} as ${same.map(({ handle }) => handle).join(" and ")}`).join("; ")}, one key more than once`,
    );
  }

  const unread = table.filter(({ handle }) => !kinds.has(handle));

  return unread.length === 0
    ? Result.void
    : refuse(
        `src/vocab/derive/naming.ts decides ${unread.map(({ handle }) => handle).join(", ")}, which no declaration of the pinned schemas reads; remove the decision or name its type as the XSDs do`,
      );
};
