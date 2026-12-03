/**
 * The expressions and the rules as the database derives them: each node of an expression kind,
 * and each of a rule kind, with the processing language it is written in, its node's `language`,
 * which its processing root opens and every rule and expression below it carries
 * (`#pantry/qti/node.ts`).
 *
 * {@link expressions} and {@link processings} are queries any rule over `QtiBase` reads;
 * {@link Expression} and {@link Processing} are the same rows as relations of `Qti`, which the
 * laws judge.
 */
import * as g from "@bjornpagen/grizzle";
import { QtiBase } from "#pantry/qti/base.ts";
import { Node } from "#pantry/qti/node.ts";
import { expressionKinds, ruleKindHandles } from "#pantry/vocab/terms/expression-types.ts";

/**
 * Each expression element, by its place, with its processing language.
 */
export const expressions = g.query(QtiBase).rule((r) => {
  const { kind, language, package: pkg, path, start } = g.v(Node, "expression");

  return r
    .match(Node, { kind, language, package: pkg, path, start })
    .where(r.in(kind, expressionKinds))
    .find({ language, package: pkg, path, start });
});

/**
 * Each rule or processing element, by its place, with its processing language.
 */
export const processings = g.query(QtiBase).rule((r) => {
  const { kind, language, package: pkg, path, start } = g.v(Node, "rule");

  return r
    .match(Node, { kind, language, package: pkg, path, start })
    .where(r.in(kind, ruleKindHandles))
    .find({ language, package: pkg, path, start });
});

/**
 * {@link expressions} as a relation of `Qti`, which "Outcome only" and the references' languages
 * read.
 */
export const Expression = g.derived("Expression", expressions);

/**
 * {@link processings} as a relation of `Qti`, which the references' languages read.
 */
export const Processing = g.derived("Processing", processings);

/**
 * The derived relations of the processing elements, each carrying its own name.
 */
export const processingRelations = [Expression, Processing] as const;
