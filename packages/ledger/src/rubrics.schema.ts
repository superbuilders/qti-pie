import * as gSchema from "@bjornpagen/grizzle/schema";
import { type Declaration, layerName, levelOver } from "@qti-pie/qti/level.schema.ts"
import type { QtiLevel } from "@qti-pie/qti/qti/schema.schema.ts"
import { EntryPath, PackageName, QtiIdentifier } from "@qti-pie/qti/qti/limits.schema.ts"
import { rubricBodySource, rubricForms } from "@qti-pie/processing/rubric.schema.ts"
import type { rubricMisfit, Cap, Combine, Criterion, Role, Rubric } from "@qti-pie/processing"
import { named } from "#ledger/laws.schema.ts"
import type { ChildRead } from "#ledger/ledger.schema.ts"
import { Document, Package } from "@qti-pie/qti/qti/package.schema.ts"

/**
 * How a version's levels combine, one arm a version (`@qti-pie/processing`'s `Combine`). Appended,
 * since codes are history.
 */
export const CombineKind = gSchema.enumeration("CombineKind", ["weighted", "all-of-any-of", "k-of-n"]);

/**
 * The form a version's text takes (`@qti-pie/processing`'s `RubricForm`). Appended, since codes
 * are history.
 */
export const RubricForm = gSchema.enumeration("RubricForm", rubricForms);

/**
 * An all-of-any-of criterion's role. Appended, since codes are history.
 */
export const CriterionRole = gSchema.enumeration("CriterionRole", ["required", "optional"]);

/**
 * A grader model's id, as the rubric version names it: some text of at most 255 bytes.
 */
export const ModelId = gSchema.str.matchingWithin(gSchema.regexDotAll("^.+$"), 255);

/**
 * A version's text's body, in the canonical form `@qti-pie/processing`'s `rubricMisfit` holds it
 * to, by its one pattern (`rubricBodySource`): XML characters but the carriage return, not empty,
 * starting and ending with no white space.
 */
export const RubricBody = named("Canonical rubric text", gSchema.str.matching(gSchema.regexDotAll(rubricBodySource)));

/**
 * The fields a version's part is keyed under.
 */
export const versionFields = { family: QtiIdentifier, version: gSchema.natural } as const;

export const RubricVersion = named(
  "One rubric version",
  gSchema.relation(
    "RubricVersion",
    {
      ...versionFields,
      body: RubricBody,
      combine: CombineKind.one,
      digest: gSchema.sha256,
      form: RubricForm.one,
      model: ModelId,
    },
    (r) => [r.family, r.version],
  ),
);

export const RubricCriterion = named(
  "One criterion a name",
  gSchema.relation(
    "RubricCriterion",
    { ...versionFields, criterion: QtiIdentifier, rank: gSchema.natural, top: gSchema.natural },
    (r) => [r.family, r.version, r.criterion],
  ),
);

export const RubricWeight = named(
  "One weight a criterion",
  gSchema.relation("RubricWeight", { ...versionFields, criterion: QtiIdentifier, weight: gSchema.natural }, (r) => [r.family, r.version, r.criterion]),
);

export const RubricAllAny = named(
  "One arm a version",
  gSchema.relation("RubricAllAny", { ...versionFields, points: gSchema.natural }, (r) => [r.family, r.version]),
);

export const RubricRole = named(
  "One role a criterion",
  gSchema.relation(
    "RubricRole",
    { ...versionFields, criterion: QtiIdentifier, role: CriterionRole.one },
    (r) => [r.family, r.version, r.criterion],
  ),
);

export const RubricKOfN = named(
  "One arm a version",
  gSchema.relation("RubricKOfN", { ...versionFields, k: gSchema.natural }, (r) => [r.family, r.version]),
);

export const RubricCap = named(
  "One cap a pair",
  gSchema.relation(
    "RubricCap",
    {
      ...versionFields,
      atMost: gSchema.natural,
      by: QtiIdentifier,
      capped: QtiIdentifier,
      whenByAtMost: gSchema.natural,
    },
    (r) => [r.family, r.version, r.capped, r.by],
  ),
);

export const RubricApplied = named(
  "One application a version",
  gSchema.relation("RubricApplied", { ...versionFields, package: PackageName, path: EntryPath }, (r) => [r.package, r.path, r.family, r.version]),
);

export const RubricUse = named(
  "One use a version",
  gSchema.relation("RubricUse", { ...versionFields, digest: gSchema.sha256, package: PackageName }, (r) => [r.package, r.family, r.version]),
);

/**
 * A version of an arm, by its key.
 *
 * @param kind - The arm.
 * @returns Its versions' key, a containment's side.
 */
export const versionsOf = (kind: keyof typeof CombineKind.value) =>
  gSchema.on(
    gSchema.select(RubricVersion, (v) => gSchema.eq(v.combine, CombineKind.one.of(kind))), (x) => [x.family, x.version]);

/**
 * The rubric versions' level over the QTI levels, the level the registry is built over.
 *
 * @param root - The installation's root, which names its layer (`layerName(root, "rubrics")`, from the one suffix table).
 * @param qti - The QTI levels it stands over.
 * @returns The level, with `declarations`: its base's, then its own layer, what the instantiating module exports in its
 *   one array of every level's declarations, so grizzle's descOf reaches each.
 */
export const rubricsOf = <const Root extends string>(root: Root, qti: QtiLevel<Root>) => {
  const level = levelOver(layerName(root, "rubrics"), [qti], [RubricVersion, RubricCriterion, RubricWeight, RubricAllAny, RubricRole, RubricKOfN, RubricCap, RubricUse, RubricApplied], [
    named(
      "Rubric version from 1",
      gSchema.tupleConstraint("Rubric_version_from_1", gSchema.hidden, RubricVersion, (v) => gSchema.ge(v.version, 1n)),
    ),
    named(
      "Rubric versions from 1 without a gap",
      gSchema.inclusion(
        "RubricVersion_where_family_pred_version_in_RubricVersion", gSchema.hidden, gSchema.on(
          gSchema.select(RubricVersion, (v) => gSchema.ge(v.version, 2n)), (x) => [x.family, gSchema.pred(x.version)]),
        gSchema.on(RubricVersion, (x) => [x.family, x.version]),
      ),
    ),
    named("One version a rubric's content", gSchema.key("RubricVersion_family_digest_key", gSchema.hidden, gSchema.on(RubricVersion, (x) => [x.family, x.digest]))),
    named(
      "Criterion in its version",
      gSchema.inclusion(
        "RubricCriterion_family_version_in_RubricVersion_family_version", gSchema.hidden, gSchema.on(RubricCriterion, (x) => [x.family, x.version]),
        gSchema.on(RubricVersion, (x) => [x.family, x.version]),
      ),
    ),
    named("One criterion a rank", gSchema.key("RubricCriterion_family_version_rank_key", gSchema.hidden, gSchema.on(RubricCriterion, (x) => [x.family, x.version, x.rank]))),
    named(
      "Weight of a criterion",
      gSchema.inclusion(
        "RubricWeight_family_version_criterion_in_RubricCriterion", gSchema.hidden, gSchema.on(RubricWeight, (x) => [x.family, x.version, x.criterion]),
        gSchema.on(RubricCriterion, (x) => [x.family, x.version, x.criterion]),
      ),
    ),
    named(
      "Arm of its version",
      gSchema.inclusion("RubricWeight_family_version_in_weighted", gSchema.hidden, gSchema.on(RubricWeight, (x) => [x.family, x.version]), versionsOf("weighted")),
    ),
    named(
      "Arm of its version",
      gSchema.inclusion("RubricAllAny_family_version_in_all_of_any_of", gSchema.hidden, gSchema.on(RubricAllAny, (x) => [x.family, x.version]), versionsOf("all-of-any-of")),
    ),
    named(
      "Arm of its version",
      gSchema.inclusion("all_of_any_of_in_RubricAllAny_family_version", gSchema.hidden, versionsOf("all-of-any-of"), gSchema.on(RubricAllAny, (x) => [x.family, x.version])),
    ),
    named(
      "Role of a criterion",
      gSchema.inclusion(
        "RubricRole_family_version_criterion_in_RubricCriterion", gSchema.hidden, gSchema.on(RubricRole, (x) => [x.family, x.version, x.criterion]),
        gSchema.on(RubricCriterion, (x) => [x.family, x.version, x.criterion]),
      ),
    ),
    named(
      "Arm of its version",
      gSchema.inclusion("RubricRole_family_version_in_all_of_any_of", gSchema.hidden, gSchema.on(RubricRole, (x) => [x.family, x.version]), versionsOf("all-of-any-of")),
    ),
    named(
      "Arm of its version",
      gSchema.inclusion("RubricKOfN_family_version_in_k_of_n", gSchema.hidden, gSchema.on(RubricKOfN, (x) => [x.family, x.version]), versionsOf("k-of-n")),
    ),
    named(
      "Arm of its version",
      gSchema.inclusion("k_of_n_in_RubricKOfN_family_version", gSchema.hidden, versionsOf("k-of-n"), gSchema.on(RubricKOfN, (x) => [x.family, x.version])),
    ),
    named(
      "Cap between criteria",
      gSchema.inclusion(
        "RubricCap_family_version_capped_in_RubricCriterion", gSchema.hidden, gSchema.on(RubricCap, (x) => [x.family, x.version, x.capped]),
        gSchema.on(RubricCriterion, (x) => [x.family, x.version, x.criterion]),
      ),
    ),
    named(
      "Cap between criteria",
      gSchema.inclusion(
        "RubricCap_family_version_by_in_RubricCriterion", gSchema.hidden, gSchema.on(RubricCap, (x) => [x.family, x.version, x.by]),
        gSchema.on(RubricCriterion, (x) => [x.family, x.version, x.criterion]),
      ),
    ),
    named("Use of a package", gSchema.inclusion("RubricUse_package_in_Package_package", gSchema.hidden, gSchema.on(RubricUse, (x) => [x.package]), gSchema.on(Package, (x) => [x.package]))),
    named(
      "Application of a carried version",
      gSchema.inclusion(
        "RubricApplied_package_family_version_in_RubricUse", gSchema.hidden, gSchema.on(RubricApplied, (x) => [x.package, x.family, x.version]),
        gSchema.on(RubricUse, (x) => [x.package, x.family, x.version]),
      ),
    ),
    named(
      "Application by a document",
      gSchema.inclusion("RubricApplied_package_path_in_Document_package_path", gSchema.hidden, gSchema.on(RubricApplied, (x) => [x.package, x.path]), gSchema.on(Document, (x) => [x.package, x.path])),
    ),
    gSchema.lockGroup("RubricVersion", versionFields, gSchema.writeOnce, gSchema.keyed, gSchema.kept),
    named(
      "Use of its version",
      gSchema.inclusion(
        "RubricUse_in_RubricVersion", gSchema.hidden, gSchema.on(RubricUse, (x) => [x.family, x.version, x.digest]),
        gSchema.on(RubricVersion, (x) => [x.family, x.version, x.digest]),
      ),
    ),
  ]);
  /** The declarations the level builds, its base's first: its own layer. */
  const declarations: ReadonlyArray<Declaration> = [...qti.declarations, level.layer];

  return { ...level, declarations };
};


/**
 * The rubric versions' level.
 */
export type RubricsLevel<Root extends string> = ReturnType<typeof rubricsOf<Root>>;

/**
 * The relations a read of an item's rubric versions reads.
 */
type RubricRelationName =
  | "RubricAllAny"
  | "RubricApplied"
  | "RubricCap"
  | "RubricCriterion"
  | "RubricKOfN"
  | "RubricRole"
  | "RubricVersion"
  | "RubricWeight";

/**
 * The rubric versions an item applies (`RubricApplied`), as a read delivers them: each version
 * with its parts, a nested relation of `g.many` the read's parent states. Its bound is the item's own: one probe of
 * `RubricApplied`'s key by the item's (package, path), then, for each version the item applies,
 * one probe of each part relation by the version's key, so its rows and bytes are those of the
 * item's versions alone, whatever else its package carries (`#ledger/rubric-read.db.test.ts`).
 *
 * @param child - The nested relation's read, over a layer that holds the rubric versions.
 * @param document - The item document's key: its parent's attributes.
 * @param document.package - Its package.
 * @param document.path - Its path.
 * @returns The read.
 */
export const rubricRowsOf = <N extends string, P extends gSchema.ParamSpecs>(
  child: ChildRead<N | RubricRelationName, P>,
  document: {
    readonly package: gSchema.Expr<(typeof PackageName)["ty"], never>;
    readonly path: gSchema.Expr<(typeof EntryPath)["ty"], never>;
  },
) =>
  child
    .rule((r) => {
      const { family, version } = r.vars({ applied: RubricApplied }).applied;
      const { body, combine, form, model } = r.vars({ version: RubricVersion }).version;

      return r
        .atom(RubricApplied, { family, package: document.package, path: document.path, version })
        .atom(RubricVersion, { body, combine, family, form, model, version })
        .project({ body, combine, family, form, model, version });
    })
    .nest(
      { criteria: (q, found) =>
        q.rule((r) => {
          const { criterion, rank, top } = r.vars({ criterion: RubricCriterion }).criterion;

          return r
            .atom(RubricCriterion, {
              criterion,
              family: found.family,
              rank,
              top,
              version: found.version,
            })
            .project({ criterion, rank, top });
        }) }, gSchema.many,
    )
    .nest(
      { weights: (q, found) =>
        q.rule((r) => {
          const { criterion, weight } = r.vars({ weight: RubricWeight }).weight;

          return r
            .atom(RubricWeight, {
              criterion,
              family: found.family,
              version: found.version,
              weight,
            })
            .project({ criterion, weight });
        }) }, gSchema.many,
    )
    .nest(
      { roles: (q, found) =>
        q.rule((r) => {
          const { criterion, role } = r.vars({ role: RubricRole }).role;

          return r
            .atom(RubricRole, { criterion, family: found.family, role, version: found.version })
            .project({ criterion, role });
        }) }, gSchema.many,
    )
    .nest(
      { allAny: (q, found) =>
        q.rule((r) => {
          const { points } = r.vars({ allAny: RubricAllAny }).allAny;

          return r
            .atom(RubricAllAny, { family: found.family, points, version: found.version })
            .project({ points });
        }) }, gSchema.many,
    )
    .nest(
      { kOfN: (q, found) =>
        q.rule((r) => {
          const { k } = r.vars({ kOfN: RubricKOfN }).kOfN;

          return r
            .atom(RubricKOfN, { family: found.family, k, version: found.version })
            .project({ k });
        }) }, gSchema.many,
    )
    .nest(
      { caps: (q, found) =>
        q.rule((r) => {
          const { atMost, by, capped, whenByAtMost } = r.vars({ cap: RubricCap }).cap;

          return r
            .atom(RubricCap, {
              atMost,
              by,
              capped,
              family: found.family,
              version: found.version,
              whenByAtMost,
            })
            .project({ atMost, by, capped, whenByAtMost });
        }) }, gSchema.many,
    );
