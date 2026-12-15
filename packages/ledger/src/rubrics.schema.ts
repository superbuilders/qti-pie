import * as g from "@bjornpagen/grizzle/schema";
import { type Declaration, layerName, levelOver } from "@qti-pie/qti/level.schema.ts";
import type { QtiLevel } from "@qti-pie/qti/qti/schema.schema.ts";
import { EntryPath, PackageName, QtiIdentifier } from "@qti-pie/qti/qti/limits.schema.ts";
import { rubricBodySource, rubricForms } from "@qti-pie/processing/rubric.schema.ts";
import { named } from "#ledger/laws.schema.ts";
import type { ChildRead } from "#ledger/ledger.schema.ts";
import { Document, Package } from "@qti-pie/qti/qti/package.schema.ts";

/**
 * How a version's levels combine, one arm a version (`@qti-pie/processing`'s `Combine`). Appended,
 * since codes are history.
 */
export const CombineKind = g.enumeration("CombineKind", ["weighted", "all-of-any-of", "k-of-n"]);

/**
 * The form a version's text takes (`@qti-pie/processing`'s `RubricForm`). Appended, since codes
 * are history.
 */
export const RubricForm = g.enumeration("RubricForm", rubricForms);

/**
 * An all-of-any-of criterion's role. Appended, since codes are history.
 */
export const CriterionRole = g.enumeration("CriterionRole", ["required", "optional"]);

/**
 * A grader model's id, as the rubric version names it: some text of at most 255 bytes.
 */
export const ModelId = g.str.matchingWithin(g.regexDotAll("^.+$"), 255);

/**
 * A version's text's body, in the canonical form `@qti-pie/processing`'s `rubricMisfit` holds it
 * to, by its one pattern (`rubricBodySource`): XML characters but the carriage return, not empty,
 * starting and ending with no white space.
 */
export const RubricBody = named(
  "Canonical rubric text",
  g.str.matching(g.regexDotAll(rubricBodySource)),
);

/**
 * The fields a version's part is keyed under.
 */
export const versionFields = { family: QtiIdentifier, version: g.natural } as const;

export const RubricVersion = named(
  "One rubric version",
  g.relation(
    "RubricVersion",
    {
      ...versionFields,
      body: RubricBody,
      combine: CombineKind.one,
      digest: g.sha256,
      form: RubricForm.one,
      model: ModelId,
    },
    (r) => [r.family, r.version],
  ),
);

export const RubricCriterion = named(
  "One criterion a name",
  g.relation(
    "RubricCriterion",
    { ...versionFields, criterion: QtiIdentifier, rank: g.natural, top: g.natural },
    (r) => [r.family, r.version, r.criterion],
  ),
);

export const RubricWeight = named(
  "One weight a criterion",
  g.relation(
    "RubricWeight",
    { ...versionFields, criterion: QtiIdentifier, weight: g.natural },
    (r) => [r.family, r.version, r.criterion],
  ),
);

export const RubricAllAny = named(
  "One arm a version",
  g.relation("RubricAllAny", { ...versionFields, points: g.natural }, (r) => [r.family, r.version]),
);

export const RubricRole = named(
  "One role a criterion",
  g.relation(
    "RubricRole",
    { ...versionFields, criterion: QtiIdentifier, role: CriterionRole.one },
    (r) => [r.family, r.version, r.criterion],
  ),
);

export const RubricKOfN = named(
  "One arm a version",
  g.relation("RubricKOfN", { ...versionFields, k: g.natural }, (r) => [r.family, r.version]),
);

export const RubricCap = named(
  "One cap a pair",
  g.relation(
    "RubricCap",
    {
      ...versionFields,
      atMost: g.natural,
      by: QtiIdentifier,
      capped: QtiIdentifier,
      whenByAtMost: g.natural,
    },
    (r) => [r.family, r.version, r.capped, r.by],
  ),
);

export const RubricApplied = named(
  "One application a version",
  g.relation("RubricApplied", { ...versionFields, package: PackageName, path: EntryPath }, (r) => [
    r.package,
    r.path,
    r.family,
    r.version,
  ]),
);

export const RubricUse = named(
  "One use a version",
  g.relation("RubricUse", { ...versionFields, digest: g.sha256, package: PackageName }, (r) => [
    r.package,
    r.family,
    r.version,
  ]),
);

/**
 * A version of an arm, by its key.
 *
 * @param kind - The arm.
 * @returns Its versions' key, a containment's side.
 */
export const versionsOf = (kind: keyof typeof CombineKind.value) =>
  g.on(
    g.select(RubricVersion, (v) => g.eq(v.combine, CombineKind.one.of(kind))),
    (x) => [x.family, x.version],
  );

/**
 * The rubric versions' level over the QTI levels, the level the registry is built over.
 *
 * @param root - The installation's root, which names its layer (`layerName(root, "rubrics")`, from
 *   the one suffix table).
 * @param qti - The QTI levels it stands over.
 * @returns The level, with `declarations`: its base's, then its own layer, what the instantiating
 *   module exports in its one array of every level's declarations, so grizzle's descOf reaches
 *   each.
 */
export const rubricsOf = <const Root extends string>(root: Root, qti: QtiLevel<Root>) => {
  const level = levelOver(
    layerName(root, "rubrics"),
    [qti],
    [
      RubricVersion,
      RubricCriterion,
      RubricWeight,
      RubricAllAny,
      RubricRole,
      RubricKOfN,
      RubricCap,
      RubricUse,
      RubricApplied,
    ],
    [
      named(
        "Rubric version from 1",
        g.tupleConstraint("Rubric_version_from_1", g.hidden, RubricVersion, (v) =>
          g.ge(v.version, 1n),
        ),
      ),
      named(
        "Rubric versions from 1 without a gap",
        g.inclusion(
          "RubricVersion_where_family_pred_version_in_RubricVersion",
          g.hidden,
          g.on(
            g.select(RubricVersion, (v) => g.ge(v.version, 2n)),
            (x) => [x.family, g.pred(x.version)],
          ),
          g.on(RubricVersion, (x) => [x.family, x.version]),
        ),
      ),
      named(
        "One version a rubric's content",
        g.key(
          "RubricVersion_family_digest_key",
          g.hidden,
          g.on(RubricVersion, (x) => [x.family, x.digest]),
        ),
      ),
      named(
        "Criterion in its version",
        g.inclusion(
          "RubricCriterion_family_version_in_RubricVersion_family_version",
          g.hidden,
          g.on(RubricCriterion, (x) => [x.family, x.version]),
          g.on(RubricVersion, (x) => [x.family, x.version]),
        ),
      ),
      named(
        "One criterion a rank",
        g.key(
          "RubricCriterion_family_version_rank_key",
          g.hidden,
          g.on(RubricCriterion, (x) => [x.family, x.version, x.rank]),
        ),
      ),
      named(
        "Weight of a criterion",
        g.inclusion(
          "RubricWeight_family_version_criterion_in_RubricCriterion",
          g.hidden,
          g.on(RubricWeight, (x) => [x.family, x.version, x.criterion]),
          g.on(RubricCriterion, (x) => [x.family, x.version, x.criterion]),
        ),
      ),
      named(
        "Arm of its version",
        g.inclusion(
          "RubricWeight_family_version_in_weighted",
          g.hidden,
          g.on(RubricWeight, (x) => [x.family, x.version]),
          versionsOf("weighted"),
        ),
      ),
      named(
        "Arm of its version",
        g.inclusion(
          "RubricAllAny_family_version_in_all_of_any_of",
          g.hidden,
          g.on(RubricAllAny, (x) => [x.family, x.version]),
          versionsOf("all-of-any-of"),
        ),
      ),
      named(
        "Arm of its version",
        g.inclusion(
          "all_of_any_of_in_RubricAllAny_family_version",
          g.hidden,
          versionsOf("all-of-any-of"),
          g.on(RubricAllAny, (x) => [x.family, x.version]),
        ),
      ),
      named(
        "Role of a criterion",
        g.inclusion(
          "RubricRole_family_version_criterion_in_RubricCriterion",
          g.hidden,
          g.on(RubricRole, (x) => [x.family, x.version, x.criterion]),
          g.on(RubricCriterion, (x) => [x.family, x.version, x.criterion]),
        ),
      ),
      named(
        "Arm of its version",
        g.inclusion(
          "RubricRole_family_version_in_all_of_any_of",
          g.hidden,
          g.on(RubricRole, (x) => [x.family, x.version]),
          versionsOf("all-of-any-of"),
        ),
      ),
      named(
        "Arm of its version",
        g.inclusion(
          "RubricKOfN_family_version_in_k_of_n",
          g.hidden,
          g.on(RubricKOfN, (x) => [x.family, x.version]),
          versionsOf("k-of-n"),
        ),
      ),
      named(
        "Arm of its version",
        g.inclusion(
          "k_of_n_in_RubricKOfN_family_version",
          g.hidden,
          versionsOf("k-of-n"),
          g.on(RubricKOfN, (x) => [x.family, x.version]),
        ),
      ),
      named(
        "Cap between criteria",
        g.inclusion(
          "RubricCap_family_version_capped_in_RubricCriterion",
          g.hidden,
          g.on(RubricCap, (x) => [x.family, x.version, x.capped]),
          g.on(RubricCriterion, (x) => [x.family, x.version, x.criterion]),
        ),
      ),
      named(
        "Cap between criteria",
        g.inclusion(
          "RubricCap_family_version_by_in_RubricCriterion",
          g.hidden,
          g.on(RubricCap, (x) => [x.family, x.version, x.by]),
          g.on(RubricCriterion, (x) => [x.family, x.version, x.criterion]),
        ),
      ),
      named(
        "Use of a package",
        g.inclusion(
          "RubricUse_package_in_Package_package",
          g.hidden,
          g.on(RubricUse, (x) => [x.package]),
          g.on(Package, (x) => [x.package]),
        ),
      ),
      named(
        "Application of a carried version",
        g.inclusion(
          "RubricApplied_package_family_version_in_RubricUse",
          g.hidden,
          g.on(RubricApplied, (x) => [x.package, x.family, x.version]),
          g.on(RubricUse, (x) => [x.package, x.family, x.version]),
        ),
      ),
      named(
        "Application by a document",
        g.inclusion(
          "RubricApplied_package_path_in_Document_package_path",
          g.hidden,
          g.on(RubricApplied, (x) => [x.package, x.path]),
          g.on(Document, (x) => [x.package, x.path]),
        ),
      ),
      g.lockGroup("RubricVersion", versionFields, g.writeOnce, g.keyed, g.kept),
      named(
        "Use of its version",
        g.inclusion(
          "RubricUse_in_RubricVersion",
          g.hidden,
          g.on(RubricUse, (x) => [x.family, x.version, x.digest]),
          g.on(RubricVersion, (x) => [x.family, x.version, x.digest]),
        ),
      ),
    ],
  );
  /**
   * The declarations the level builds, its base's first: its own layer.
   */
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
 * The rubric versions an item applies (`RubricApplied`), as a read delivers them: each version with
 * its parts, a nested relation of `g.many` the read's parent states. Its bound is the item's own:
 * one probe of `RubricApplied`'s key by the item's (package, path), then, for each version the item
 * applies, one probe of each part relation by the version's key, so its rows and bytes are those of
 * the item's versions alone, whatever else its package carries (`#ledger/rubric-read.db.test.ts`).
 *
 * @param child - The nested relation's read, over a layer that holds the rubric versions.
 * @param document - The item document's key: its parent's attributes.
 * @param document.package - Its package.
 * @param document.path - Its path.
 * @returns The read.
 */
export const rubricRowsOf = <N extends string, P extends g.ParamSpecs>(
  child: ChildRead<N | RubricRelationName, P>,
  document: {
    readonly package: g.Expr<(typeof PackageName)["ty"], never>;
    readonly path: g.Expr<(typeof EntryPath)["ty"], never>;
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
      {
        criteria: (q, found) =>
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
          }),
      },
      g.many,
    )
    .nest(
      {
        weights: (q, found) =>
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
          }),
      },
      g.many,
    )
    .nest(
      {
        roles: (q, found) =>
          q.rule((r) => {
            const { criterion, role } = r.vars({ role: RubricRole }).role;

            return r
              .atom(RubricRole, { criterion, family: found.family, role, version: found.version })
              .project({ criterion, role });
          }),
      },
      g.many,
    )
    .nest(
      {
        allAny: (q, found) =>
          q.rule((r) => {
            const { points } = r.vars({ allAny: RubricAllAny }).allAny;

            return r
              .atom(RubricAllAny, { family: found.family, points, version: found.version })
              .project({ points });
          }),
      },
      g.many,
    )
    .nest(
      {
        kOfN: (q, found) =>
          q.rule((r) => {
            const { k } = r.vars({ kOfN: RubricKOfN }).kOfN;

            return r
              .atom(RubricKOfN, { family: found.family, k, version: found.version })
              .project({ k });
          }),
      },
      g.many,
    )
    .nest(
      {
        caps: (q, found) =>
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
          }),
      },
      g.many,
    );
