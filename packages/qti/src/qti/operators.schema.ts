/**
 * The custom operator facts (design.md §(a), Neon r2 B-2): each `qti-custom-operator` call of an
 * item's or a test's processing, its operands ranked from 1, as the registry's slots are, and each
 * operand's variable or literal. The registry's bound operators, recorded applications and profile
 * checks read them. Named `CustomOperatorCall` and `CustomOperatorOperand` so they meet none of the
 * registry roster's `CustomOperator` and `OperatorOperand`.
 *
 * @module
 */
import * as gSchema from "@bjornpagen/grizzle/schema";
import { declared } from "#qti/qti/law-entries.schema.ts"
import { EntryPath, PackageName, QtiIdentifier, boundedText } from "#qti/qti/limits.schema.ts"
import { Document } from "#qti/qti/package.schema.ts"
import { Chars, CharsPattern, ExpressionLanguage, natural, OperandKind, ValueBase, ValueCardinality } from "#qti/qti/rosters.schema.ts"

/**
 * Each custom operator call, by its element's position (QTI 3.0.1 §7.29): its `class`, its count
 * of element children, the processing it stands in, and whether it writes an attribute of another
 * namespace. Its `definition`, where it writes one, is a {@link CustomOperatorDefinition} row.
 */
export const CustomOperatorCall = gSchema.relation(
    "CustomOperatorCall",
    {
      className: boundedText(128, (bytes) => gSchema.str.matchingWithin(CharsPattern, bytes)),
      elementChildren: natural,
      hasOpenAttribute: gSchema.bool,
      language: ExpressionLanguage.one,
      package: PackageName,
      path: EntryPath,
      start: natural,
    },
    (r) => [r.package, r.path, r.start],
  );

/**
 * Each custom operator call's `definition` where it writes one (QTI 3.0.1 §7.29): the registry's
 * pending applications read it.
 */
export const CustomOperatorDefinition = gSchema.relation(
    "CustomOperatorDefinition",
    {
      definition: boundedText(512, (bytes) => gSchema.str.matchingWithin(CharsPattern, bytes)),
      package: PackageName,
      path: EntryPath,
      start: natural,
    },
    (r) => [r.package, r.path, r.start],
  );

/**
 * Each operand of a custom operator call, by the call's position and its rank among the call's
 * operands, from 1 with no gap, as the registry numbers its slots and the old OperandOf did: its
 * element's position, its kind, and the base type and cardinality the registry fits it by, with
 * whether every member of a container is a base value.
 */
export const CustomOperatorOperand = gSchema.relation(
    "CustomOperatorOperand",
    {
      allMembersBaseValue: gSchema.bool,
      baseType: ValueBase.one,
      cardinality: ValueCardinality.one,
      kind: OperandKind.one,
      operator: natural,
      package: PackageName,
      path: EntryPath,
      rank: natural,
      start: natural,
    },
    (r) => [r.package, r.path, r.operator, r.rank],
  );

/**
 * Each operand that is a variable, with the identifier it names.
 */
export const OperandVariable = gSchema.relation(
    "OperandVariable",
    {
      identifier: QtiIdentifier,
      kind: OperandKind.only(["variable"]),
      operator: natural,
      package: PackageName,
      path: EntryPath,
      rank: natural,
    },
    (r) => [r.package, r.path, r.operator, r.rank],
  );

/**
 * Each operand that is a base value, with its text as written and that text's SHA-256, which a
 * reader binds it by.
 */
export const OperandLiteral = gSchema.relation("OperandLiteral", gSchema.withComputed({
      kind: OperandKind.only(["baseValue"]),
      operator: natural,
      package: PackageName,
      path: EntryPath,
      rank: natural,
      text: Chars,
    }, (l) => ({ textDigest: gSchema.computed(gSchema.sha256, gSchema.sha256Of(l.text)) })), (r) => [r.package, r.path, r.operator, r.rank]);

/**
 * The relations of this module, by name.
 */
export const operatorRelations = {
  CustomOperatorCall,
  CustomOperatorDefinition,
  CustomOperatorOperand,
  OperandLiteral,
  OperandVariable,
} as const;

/**
 * Every law of this module.
 */
export const operatorLaws = declared("Operator facts", [
  gSchema.inclusion("CustomOperatorCall_package_path_in_Document_package_path", gSchema.hidden, gSchema.on(CustomOperatorCall, (x) => [x.package, x.path]), gSchema.on(Document, (x) => [x.package, x.path])),
  gSchema.inclusion(
    "CustomOperatorDefinition_in_CustomOperatorCall", gSchema.hidden, gSchema.on(CustomOperatorDefinition, (x) => [x.package, x.path, x.start]),
    gSchema.on(CustomOperatorCall, (x) => [x.package, x.path, x.start]),
  ),
  gSchema.inclusion(
    "CustomOperatorOperand_in_CustomOperatorCall", gSchema.hidden, gSchema.on(CustomOperatorOperand, (x) => [x.package, x.path, x.operator]),
    gSchema.on(CustomOperatorCall, (x) => [x.package, x.path, x.start]),
  ),
  gSchema.inclusion(
    "CustomOperatorOperand_where_in_CustomOperatorOperand", gSchema.hidden, gSchema.on(
      gSchema.select(CustomOperatorOperand, (o) => gSchema.gt(o.rank, 1n)), (x) => [x.package, x.path, x.operator, gSchema.pred(x.rank)]),
    gSchema.on(CustomOperatorOperand, (x) => [x.package, x.path, x.operator, x.rank]),
  ),
  gSchema.tupleConstraint("Operand_rank_from_one", gSchema.hidden, CustomOperatorOperand, (o) => gSchema.ge(o.rank, 1n)),
  gSchema.inclusion(
    "OperanVariab_in_CustomOperatOperan", gSchema.hidden, gSchema.on(OperandVariable, (x) => [x.package, x.path, x.operator, x.rank, x.kind]),
    gSchema.on(CustomOperatorOperand, (x) => [x.package, x.path, x.operator, x.rank, x.kind]),
  ),
  gSchema.inclusion(
    "OperanLitera_in_CustomOperatOperan", gSchema.hidden, gSchema.on(OperandLiteral, (x) => [x.package, x.path, x.operator, x.rank, x.kind]),
    gSchema.on(CustomOperatorOperand, (x) => [x.package, x.path, x.operator, x.rank, x.kind]),
  ),
]);
