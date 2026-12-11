/**
 * The rubric facts (design.md §(a), Neon r2 B-3): each rubric block's views with the scope that
 * owns it, and each scorer rubric's id and use, which the registry's rubric operands read.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { declared } from "#pantry/qti/law-entries.ts";
import { EntryPath, PackageName, QtiIdentifier, boundedText } from "#pantry/qti/limits.ts";
import { Scope } from "#pantry/qti/tests.ts";
import { Chars, natural, RubricView } from "#pantry/qti/rosters.ts";
import { entryOf } from "#pantry/vocab/laws.ts";

/**
 * Each view of a rubric block, by the block's position and the view (QTI 3.0.1 §5.122): `scope`,
 * the position of the item root, test part, section or test that owns the block, and `soleView`,
 * whether the block names this view alone, so a block of `view="candidate scorer"` matches no
 * scorer-only rule.
 */
export const RubricBlockView = g.law(
  entryOf("Rubric facts"),
  g.relation(
    "RubricBlockView",
    {
      package: PackageName,
      path: EntryPath,
      scope: natural,
      soleView: g.bool,
      start: natural,
      view: g.closedId(RubricView),
    },
    ["package", "path", "start", "view"],
  ),
);

/**
 * Each scorer rubric block, by its position: its `id` as written, unique in its document (an
 * `xs:ID`), bounded as a QTI identifier is in a key ({@link QtiIdentifier}, a longer one refused at
 * admission under "Key text bound"), and its `use`.
 */
export const ScorerRubric = g.law(
  entryOf("Rubric facts"),
  g.relation(
    "ScorerRubric",
    {
      id: QtiIdentifier,
      package: PackageName,
      path: EntryPath,
      start: natural,
      use: boundedText(128, (bytes) => g.str.and(g.str.bytes(bytes), Chars)),
      view: g.closedId(RubricView, { only: ["scorer"] }),
    },
    ["package", "path", "start"],
  ),
);

/**
 * The relations of this module.
 */
export const rubricRelations = [RubricBlockView, ScorerRubric] as const;

/**
 * Every law of this module.
 */
export const rubricLaws = declared("Rubric facts", [
  g.contained(
    g.on(RubricBlockView, "package", "path", "scope"),
    g.on(Scope, "package", "path", "start"),
  ),
  g.contained(
    g.on(ScorerRubric, "package", "path", "start", "view"),
    g.on(RubricBlockView, "package", "path", "start", "view"),
  ),
  g.key(g.on(ScorerRubric, "package", "path", "id")),
]);
