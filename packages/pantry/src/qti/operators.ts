/**
 * The custom operator facts (design.md §(a), Neon r2 B-2): each `qti-custom-operator` call of an
 * item's or a test's processing, its operands ranked from 1, as the registry's slots are, and each
 * operand's variable or literal. The registry's bound operators, recorded applications and profile
 * checks read them. Named `CustomOperatorCall` and `CustomOperatorOperand` so they meet none of the
 * registry roster's `CustomOperator` and `OperatorOperand`.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { declared } from "#pantry/qti/law-entries.ts";
import { EntryPath, PackageName, QtiIdentifier, boundedText } from "#pantry/qti/limits.ts";
import { Document } from "#pantry/qti/package.ts";
import {
  Chars,
  ExpressionLanguage,
  natural,
  OperandKind,
  ValueBase,
  ValueCardinality,
} from "#pantry/qti/rosters.ts";
import { entryOf } from "#pantry/vocab/laws.ts";

/**
 * Each custom operator call, by its element's position (QTI 3.0.1 §7.29): its `class`, its count
 * of element children, the processing it stands in, and whether it writes an attribute of another
 * namespace. Its `definition`, where it writes one, is a {@link CustomOperatorDefinition} row.
 */
export const CustomOperatorCall = g.law(
  entryOf("Operator facts"),
  g.relation(
    "CustomOperatorCall",
    {
      className: boundedText(128, (bytes) => g.str.and(g.str.bytes(bytes), Chars)),
      elementChildren: natural,
      hasOpenAttribute: g.bool,
      language: g.closedId(ExpressionLanguage),
      package: PackageName,
      path: EntryPath,
      start: natural,
    },
    ["package", "path", "start"],
  ),
);

/**
 * Each custom operator call's `definition` where it writes one (QTI 3.0.1 §7.29): the registry's
 * pending applications read it.
 */
export const CustomOperatorDefinition = g.law(
  entryOf("Operator facts"),
  g.relation(
    "CustomOperatorDefinition",
    {
      definition: boundedText(512, (bytes) => g.str.and(g.str.bytes(bytes), Chars)),
      package: PackageName,
      path: EntryPath,
      start: natural,
    },
    ["package", "path", "start"],
  ),
);

/**
 * Each operand of a custom operator call, by the call's position and its rank among the call's
 * operands, from 1 with no gap, as the registry numbers its slots and the old OperandOf did: its
 * element's position, its kind, and the base type and cardinality the registry fits it by, with
 * whether every member of a container is a base value.
 */
export const CustomOperatorOperand = g.law(
  entryOf("Operator facts"),
  g.relation(
    "CustomOperatorOperand",
    {
      allMembersBaseValue: g.bool,
      baseType: g.closedId(ValueBase),
      cardinality: g.closedId(ValueCardinality),
      kind: g.closedId(OperandKind),
      operator: natural,
      package: PackageName,
      path: EntryPath,
      rank: natural,
      start: natural,
    },
    ["package", "path", "operator", "rank"],
  ),
);

/**
 * Each operand that is a variable, with the identifier it names.
 */
export const OperandVariable = g.law(
  entryOf("Operator facts"),
  g.relation(
    "OperandVariable",
    {
      identifier: QtiIdentifier,
      kind: g.closedId(OperandKind, { only: ["variable"] }),
      operator: natural,
      package: PackageName,
      path: EntryPath,
      rank: natural,
    },
    ["package", "path", "operator", "rank"],
  ),
);

/**
 * Each operand that is a base value, with its text as written and that text's SHA-256, which a
 * reader binds it by.
 */
export const OperandLiteral = g.law(
  entryOf("Operator facts"),
  g.relation.generated(
    "OperandLiteral",
    {
      kind: g.closedId(OperandKind, { only: ["baseValue"] }),
      operator: natural,
      package: PackageName,
      path: EntryPath,
      rank: natural,
      text: Chars,
    },
    ["package", "path", "operator", "rank"],
    (l) => ({ textDigest: g.generated(g.sha256, g.Crypto.sha256(l.text)) }),
  ),
);

/**
 * The relations of this module.
 */
export const operatorRelations = [
  CustomOperatorCall,
  CustomOperatorDefinition,
  CustomOperatorOperand,
  OperandVariable,
  OperandLiteral,
] as const;

/**
 * Every law of this module.
 */
export const operatorLaws = declared("Operator facts", [
  g.contained(g.on(CustomOperatorCall, "package", "path"), g.on(Document, "package", "path")),
  g.contained(
    g.on(CustomOperatorDefinition, "package", "path", "start"),
    g.on(CustomOperatorCall, "package", "path", "start"),
  ),
  g.contained(
    g.on(CustomOperatorOperand, "package", "path", "operator"),
    g.on(CustomOperatorCall, "package", "path", "start"),
  ),
  g.contained(
    g.on(
      g.select(CustomOperatorOperand, (o) => g.Logic.gt(o.rank, 1n)),
      "package",
      "path",
      "operator",
      g.pred("rank"),
    ),
    g.on(CustomOperatorOperand, "package", "path", "operator", "rank"),
  ),
  g.check("Operand_rank_from_one", CustomOperatorOperand, (o) => g.Logic.ge(o.rank, 1n)),
  g.contained(
    g.on(OperandVariable, "package", "path", "operator", "rank", "kind"),
    g.on(CustomOperatorOperand, "package", "path", "operator", "rank", "kind"),
  ),
  g.contained(
    g.on(OperandLiteral, "package", "path", "operator", "rank", "kind"),
    g.on(CustomOperatorOperand, "package", "path", "operator", "rank", "kind"),
  ),
]);
