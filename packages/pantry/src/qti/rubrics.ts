/**
 * The rubric facts (design.md §(a), Neon r2 B-3): each rubric block's views with the scope that
 * owns it, and each scorer rubric's id and use, which the registry's rubric operands read.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { declared } from "#pantry/qti/law-entries.ts";
import { EntryPath, PackageName } from "#pantry/qti/limits.ts";
import { Document } from "#pantry/qti/package.ts";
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
 * `xs:ID`), that id's SHA-256, which a reader binds it by, and its `use`.
 */
export const ScorerRubric = g.law(
  entryOf("Rubric facts"),
  g.relation.generated(
    "ScorerRubric",
    {
      id: Chars,
      package: PackageName,
      path: EntryPath,
      start: natural,
      use: g.str.and(g.str.bytes(128), Chars),
    },
    ["package", "path", "start"],
    (s) => ({ idDigest: g.generated(g.sha256, g.Crypto.sha256(s.id)) }),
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
  g.contained(g.on(RubricBlockView, "package", "path"), g.on(Document, "package", "path")),
  g.contained(g.on(ScorerRubric, "package", "path"), g.on(Document, "package", "path")),
  g.key(g.on(ScorerRubric, "package", "path", "idDigest")),
]);
