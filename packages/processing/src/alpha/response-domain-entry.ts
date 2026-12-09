/**
 * `@qti-pie/processing/alpha/response-domain.ts`: a keyed text entry's declared response domain
 * (reading `response-domain`), for the hosts that author, adopt and admit content: the closed union
 * of arms and its one literal spelling, the response processing an item's arms compile into, and the
 * one equivalence its operator computes.
 *
 * @module
 */
export type {
  Arm,
  DomainKind,
  EquationLeft,
  EquationSides,
  NumberForm,
  ResponseDomain,
  TextCase,
} from "#processing/alpha/response-domain.ts";

export {
  armConditionXml,
  armedProcessingXml,
  armOperatorXml,
  domainKinds,
  domainLiteral,
  domainOf,
  equationLefts,
  equationSides,
  equivalentClass,
  equivalentDefinition,
  isMathDomain,
  numberForms,
  textCases,
} from "#processing/alpha/response-domain.ts";

export { equivalent } from "#processing/alpha/operators/equivalent.ts";
