/**
 * The rubric facts (design.md §(a), Neon r2 B-3): each rubric block's views with the scope that
 * owns it, and each scorer rubric's id and use, which the registry's rubric operands read.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema"
import { declared } from "#qti/qti/law-entries.schema.ts"
import { EntryPath, PackageName, QtiIdentifier, boundedText } from "#qti/qti/limits.schema.ts"
import { PackageUnit } from "#qti/qti/package.schema.ts"
import { Scope } from "#qti/qti/tests.schema.ts"
import { CharsPattern, natural, RubricView } from "#qti/qti/rosters.schema.ts"

/**
 * Each view of a rubric block, by the block's position and the view (QTI 3.0.1 §5.122): `scope`,
 * the position of the item root, test part, section or test that owns the block, and `soleView`,
 * whether the block names this view alone, so a block of `view="candidate scorer"` matches no
 * scorer-only rule.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const RubricBlockView = g.relationUnder(
    PackageUnit,
    "RubricBlockView",
    {
      package: PackageName,
      path: EntryPath,
      scope: natural,
      soleView: g.bool,
      start: natural,
      view: RubricView.one,
    },
    (r) => [r.package, r.path, r.start, r.view],
  );

/**
 * Each scorer rubric block, by its position: its `id` as written, unique in its document (an
 * `xs:ID`), bounded as a QTI identifier is in a key ({@link QtiIdentifier}, a longer one refused at
 * admission under "Key text bound"), and its `use`.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const ScorerRubric = g.relationUnder(
    PackageUnit,
    "ScorerRubric",
    {
      id: QtiIdentifier,
      package: PackageName,
      path: EntryPath,
      start: natural,
      use: boundedText(128, (bytes) => g.str.matchingWithin(CharsPattern, bytes)),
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
  g.inclusion(
    "RubricBlockView_package_path_scope_in_Scope_package_path_start", g.hidden, g.on(RubricBlockView, (x) => [x.package, x.path, x.scope]),
    g.on(Scope, (x) => [x.package, x.path, x.start]),
  ),
  g.inclusion(
    "ScorerRubric_package_path_start_view_in_RubricBlockView", g.hidden, g.on(ScorerRubric, (x) => [x.package, x.path, x.start, x.view]),
    g.on(RubricBlockView, (x) => [x.package, x.path, x.start, x.view]),
  ),
  g.key("ScorerRubric_package_path_id_key", g.hidden, g.on(ScorerRubric, (x) => [x.package, x.path, x.id])),
]);
