/**
 * The rubric facts (design.md §(a), Neon r2 B-3): each rubric block's views with the scope that
 * owns it, and each scorer rubric's id and use, which the registry's rubric operands read.
 *
 * @module
 */
import * as gSchema from "@bjornpagen/grizzle/schema";
import { declared } from "#qti/qti/law-entries.schema.ts"
import { EntryPath, PackageName, QtiIdentifier, boundedText } from "#qti/qti/limits.schema.ts"
import { Scope } from "#qti/qti/tests.schema.ts"
import { CharsPattern, natural, RubricView } from "#qti/qti/rosters.schema.ts"

/**
 * Each view of a rubric block, by the block's position and the view (QTI 3.0.1 §5.122): `scope`,
 * the position of the item root, test part, section or test that owns the block, and `soleView`,
 * whether the block names this view alone, so a block of `view="candidate scorer"` matches no
 * scorer-only rule.
 */
export const RubricBlockView = gSchema.relation(
    "RubricBlockView",
    {
      package: PackageName,
      path: EntryPath,
      scope: natural,
      soleView: gSchema.bool,
      start: natural,
      view: RubricView.one,
    },
    (r) => [r.package, r.path, r.start, r.view],
  );

/**
 * Each scorer rubric block, by its position: its `id` as written, unique in its document (an
 * `xs:ID`), bounded as a QTI identifier is in a key ({@link QtiIdentifier}, a longer one refused at
 * admission under "Key text bound"), and its `use`.
 */
export const ScorerRubric = gSchema.relation(
    "ScorerRubric",
    {
      id: QtiIdentifier,
      package: PackageName,
      path: EntryPath,
      start: natural,
      use: boundedText(128, (bytes) => gSchema.str.matchingWithin(CharsPattern, bytes)),
      view: RubricView.only(["scorer"]),
    },
    (r) => [r.package, r.path, r.start],
  );

/**
 * The relations of this module, by name.
 */
export const rubricRelations = { RubricBlockView, ScorerRubric } as const;

/**
 * Every law of this module.
 */
export const rubricLaws = declared("Rubric facts", [
  gSchema.inclusion(
    "RubricBlockView_package_path_scope_in_Scope_package_path_start", gSchema.hidden, gSchema.on(RubricBlockView, (x) => [x.package, x.path, x.scope]),
    gSchema.on(Scope, (x) => [x.package, x.path, x.start]),
  ),
  gSchema.inclusion(
    "ScorerRubric_package_path_start_view_in_RubricBlockView", gSchema.hidden, gSchema.on(ScorerRubric, (x) => [x.package, x.path, x.start, x.view]),
    gSchema.on(RubricBlockView, (x) => [x.package, x.path, x.start, x.view]),
  ),
  gSchema.key("ScorerRubric_package_path_id_key", gSchema.hidden, gSchema.on(ScorerRubric, (x) => [x.package, x.path, x.id])),
]);
