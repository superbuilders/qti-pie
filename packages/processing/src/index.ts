/**
 * `@qti-pie/processing`: QTI 3.0.1 processing as a pure function. It reads no clock, draws no
 * ambient randomness and performs no I/O: seeds and instants are arguments, and its one grade is a
 * {@link Graded} result the evaluator mints. Its values and their lexical forms are the
 * `@qti-pie/processing/value.ts` entry's, which a page may load without this one.
 *
 * @module
 */
export type { GradeProof, Instant, ResponsesRead } from "#processing/graded.ts";
export type { Digest } from "#processing/value.ts";

export { admitSave, noFed, proofOf } from "#processing/grade.ts";

export {
  compileItem,
  completePart,
  completePending,
  compileTest,
  gradeAnswer,
  gradePart,
  gradeSitting,
  takeItem,
  templateDefaults,
} from "#processing/entries.ts";

export type {
  ArgumentsOf,
  CustomOperator,
  InlineOperator,
  OperandSpec,
  OperatorNames,
  DeclineReason,
  RecordedAnswer,
  RecordedOperator,
  RecordedReply,
  ReplyRule,
  ResultOf,
  ResultSpec,
  TypeSpec,
} from "#processing/operator.ts";

export type { CriterionLevel, GraderCheck } from "#processing/operator.ts";

export {
  alphaDefinitionPrefix,
  asked,
  inlineOperator,
  recordedOperator,
} from "#processing/operator.ts";
export { graderChecks } from "#processing/operator.schema.ts";

export type {
  Cap,
  Combine,
  Criterion,
  Role,
  Rubric,
  RubricBlock,
  RubricNode,
  RubricForm,
  Rubrics,
  RubricText,
} from "#processing/rubric.ts";

export {
  maximumOf,
  noRubrics,
  blockSeparator,
  responsePlaceholder,
  rubricBlockMismatch,
  rubricBodyOf,
  rubricBlockMisfit,
  rubricKey,
  rubricMisfit,
  rubricsOf,
  scoreOf,
} from "#processing/rubric.ts";
export {
  rubricBodySource,
  rubricForms,
} from "#processing/rubric.schema.ts";

export type { Definition } from "#processing/registry.ts";

export {
  customOperatorOf,
  customOperators,
  recordedReply,
  registered,
} from "#processing/registry.ts";

export type { Credit, Mark } from "#processing/credit.ts";

export type {
  AnswerGrade,
  Answered,
  Graded,
  AnswerInput,
  CarriedMember,
  ClosingMember,
  CompletionInput,
  Fed,
  ItemSession,
  MemberGrade,
  MemberRef,
  PartCompletionInput,
  PartGrade,
  PartInput,
  PendingGrade,
  PendingPartGrade,
  SittingGrade,
  SittingInput,
  Submitted,
} from "#processing/grade.ts";

export type {
  CompiledItem,
  CompiledItemRef,
  CompiledTest,
  CompileWarning,
  Declaration,
  DeclarationOf,
  LookupTable,
  OutcomeDeclaration,
  ResponseDeclaration,
  View,
} from "#processing/program.ts";

export { declaredAs, orDeclared, views } from "#processing/program.ts";

export { keyGradedUnderRepair } from "#processing/compile/score-laws.ts";

export type { DeclaredOutcome, Over } from "#processing/declared-outcomes.ts";

export { declaredOutcomes } from "#processing/declared-outcomes.ts";

export type { Demand, Evaluation, OperatorSite, ProcessingFailure } from "#processing/run.ts";

export type { Feedback, Summary } from "#processing/summary.ts";

export { candidateOutcomes, summaryOf } from "#processing/summary.ts";

export type { Failed, ItemResult, Prior, Take } from "#processing/session.ts";

export type { Part, Parts, Verdict } from "#processing/parts.ts";

export { startOf } from "#processing/session.ts";

export type { Seed } from "#processing/stream.ts";

export { processingSeed, responseLabel, templateLabel } from "#processing/stream.ts";

export type { XmlAttribute, XmlElement, XmlNode } from "#processing/xml.ts";

export type { Admission } from "#processing/admission.ts";

export type { Checked, Refusal, RefusalCode } from "#processing/operators/operator.ts";

export type { Completion, Member, Need, Requirement } from "#processing/completion.ts";

export { completions, itemCompletion, responseCompletion } from "#processing/completion.ts";

export { requirementsOf } from "#processing/requirements.ts";

export type { ValueSize, VariableSize } from "#processing/sizes.ts";

export {
  joinSizes,
  sizeOfExpression,
  templateDefaultSizesOf,
  testValueSizesOf,
  topOf,
  valueSizesOf,
} from "#processing/sizes.ts";
