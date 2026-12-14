/**
 * Rubric versions (the rubric design of 2026-12-09, C6's): each version of a rubric family, the
 * criteria an AI grader judges an essay by, how their levels combine into its score, the caps
 * between them and the model that grades it, published beside the package whose items apply it
 * (`rubric-score`'s `family` and `version` operands name it), as relations of their own level over
 * the QTI levels, `Rubrics`, so a read of an item reads its rubric versions in the same statement
 * and the registry and the ledger read them from below. A version is never changed: a new pairing
 * (another model, another criterion) is a new version.
 *
 * - **RubricVersion** `(family, version) → body, combine, digest, form, model`: a version, its text,
 *   the words its grader judges against (`body`, in its `form`, `RubricForm`:
 *   `@qti-pie/processing`'s `RubricText`, so the version is the one source of them and an edit of
 *   them is a new version), its grader model as the content's publisher names it (any id: a model
 *   since retired names itself in published history; which models may be published is the content
 *   door's allowlist), how its levels combine (`CombineKind`, one arm a version), and `digest`, the
 *   SHA-256 of its content's canonical form ({@link rubricDigestOf}), its text among it and its key
 *   not, which qti-pie computes, never a caller. Every version has a text, so its text is its own
 *   columns.
 * - A family's versions run from 1 without a gap, each version above 1 its predecessor's successor,
 *   and no two of a family share a content (by `digest`, which is of the content alone, never of
 *   the key): an edit of a rubric's text, or of its model or parts, is the family's next version,
 *   and a content a family already holds is the version that holds it, so an item that wants it
 *   names that version. The publisher reads a family's versions with their digests
 *   (`#ledger/publication.ts` rubricFamilyOf) to find the version of a content, or number the
 *   next.
 * - **RubricCriterion** `(family, version, criterion) → rank, top`: its criteria, in rank order from
 *   1, each with its top level.
 * - One arm a version, each with exactly its own parts, each contained in a version of its arm:
 *   **RubricWeight** `(family, version, criterion) → weight` (weighted); **RubricAllAny** `(family,
 *   version) → points` and **RubricRole** `(family, version, criterion) → role` (all-of-any-of);
 *   **RubricKOfN** `(family, version) → k` (k-of-n). A version of an arm with one row its arm's
 *   (all-of-any-of's points, k-of-n's k) has that row.
 * - **RubricCap** `(family, version, capped, by) → atMost, whenByAtMost`: the capped criterion's
 *   level is at most `atMost` whenever the `by` criterion's is at most `whenByAtMost`.
 * - **RubricUse** `(package, family, version) → digest`: each version a package's publication
 *   carries, with the digest it carried, held to the stored version's: a version published again
 *   with other content is refused, and with the same is no change.
 * - **RubricApplied** `(package, path, family, version)`: each version an item of the package
 *   applies, its `rubric-score` calls naming it, as the publication's compile resolved them
 *   (`@qti-pie/processing`'s `CompiledItem.rubrics`), stored beside the item's verdict and a
 *   version its package carried, so an item's read ({@link rubricRowsOf}) reads its own versions by
 *   its key and no other of its package's.
 *
 * A version is a unit of its own, sealed at its founding (grizzle's `sealed`): the publication
 * that first carries it writes all of its rows, and no later write changes them, so a grade's laws
 * read a version's criteria as content, by the key an attempt's `ApplicationRubric` names.
 *
 * The laws hold the shape: keys, each part in its version, each arm in a version of its arm. That a
 * version's parts fit one another (one weight or role a criterion, an arm's tops and counts, caps
 * in range and in no cycle) is `@qti-pie/processing`'s one judge, `rubricMisfit`, which the
 * publication's input holds every version to ({@link publishedRubricRowsOf}), and which the compile
 * holds every reference to again.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema"
import { Sha256 } from "@bjornpagen/grizzle/run";

import { EntryPath, PackageName } from "@qti-pie/qti/qti/limits.ts"
import { rubricMisfit, rubricsOf } from "@qti-pie/processing"
import type {
  Cap,
  Combine,
  Criterion,
  Role,
  Rubric,
  RubricForm as RubricFormName,
  Rubrics as RubricLookup,
} from "@qti-pie/processing";
import { Array as Arr, Effect, Schema } from "effect";






































/**
 * The rubric versions' level, the level the registry is built over.
 */
import type { ChildRead } from "#ledger/ledger.schema.ts";
import { CombineKind, RubricVersion, RubricCriterion, RubricWeight, RubricAllAny, RubricRole, RubricKOfN, RubricCap, RubricUse, RubricApplied } from "#ledger/rubrics.schema.ts"
export * from "#ledger/rubrics.schema.ts"

/**
 * The relations a publication writes of the rubric versions it carries, by name and by the mode a
 * role writes each by, each closed, so the publisher's insert list names them.
 */
export const rubricWrites = {
  RubricAllAny: "insert",
  RubricApplied: "insert",
  RubricCap: "insert",
  RubricCriterion: "insert",
  RubricKOfN: "insert",
  RubricRole: "insert",
  RubricUse: "insert",
  RubricVersion: "insert",
  RubricWeight: "insert",
} as const;

/**
 * A rubric version as its publisher writes it: processing's `Rubric` and the grader model it is
 * graded by.
 */
export interface PublishedRubric extends Rubric {
  readonly model: string;
}

/**
 * A rubric version whose parts do not fit one another (`@qti-pie/processing` rubricMisfit): the
 * publication carries no such version, so it publishes nothing of its package.
 */
export class RubricMisfit extends Schema.TaggedError<RubricMisfit>()("RubricMisfit", {
  family: Schema.String,
  reason: Schema.String,
  version: Schema.String,
}) {
  /**
   * The version, why its parts do not fit, and the repair.
   */
  override get message(): string {
    return `The rubric version ${this.family} ${this.version} is not published: ${this.reason}. Fix it in the rubric's source and publish it as a new version.`;
  }
}

/**
 * A version's content's canonical form, the text its digest is of: its model, its criteria in rank
 * order, its arm with its parts in rank order, its caps by their key, and its text's form and body;
 * not its key, so two versions of one content digest alike, which a family holds at most one of.
 *
 * @param rubric - The version's content.
 * @returns The text.
 */
const canonicalOf = (rubric: PublishedContent): string => {
  const criteria = rubric.criteria.map(({ criterion, top }) => [criterion, top]);
  const byRank = <V>(parts: ReadonlyMap<string, V>) =>
    rubric.criteria.map(({ criterion }) => [criterion, parts.get(criterion) ?? null]);
  const { combine } = rubric;
  const arm =
    combine.kind === "weighted"
      ? ["weighted", byRank(combine.weights)]
      : combine.kind === "all-of-any-of"
        ? ["all-of-any-of", combine.points, byRank(combine.roles)]
        : ["k-of-n", combine.k];
  const caps = rubric.caps
    .map(({ atMost, by, capped, whenByAtMost }) => [capped, by, atMost, whenByAtMost])
    .toSorted((left, right) => (left.join(" ") < right.join(" ") ? -1 : 1));

  return JSON.stringify([rubric.model, criteria, arm, caps, rubric.text.form, rubric.text.body]);
};

/**
 * A version's content: a published version but its key, what its digest is of, so a publisher
 * digests a content before it knows the version it is.
 */
export type PublishedContent = Omit<PublishedRubric, "family" | "version">;

/**
 * The digest of a version's content: the SHA-256 of its canonical form's UTF-8 bytes. A publisher
 * compares it with its family's versions' (`#ledger/publication.ts` rubricFamilyOf) to find the
 * version of a content it means to publish, or to number the next.
 *
 * @param rubric - The content.
 * @returns The digest.
 */
export const rubricDigestOf = (rubric: PublishedContent): Sha256 =>
  Sha256.ofBytes(new TextEncoder().encode(canonicalOf(rubric)));

/**
 * The rows a publication inserts of the rubric versions it carries, each held to processing's fit
 * first, and the use of each by the package.
 *
 * @param pkg - The package's name.
 * @param rubrics - The versions the package's items apply, each whole.
 * @returns The rows, by relation; {@link RubricMisfit} for a version whose parts do not fit.
 */
export const publishedRubricRowsOf = Effect.fn("publication.rubrics")(
  function* publishedRubricRowsOf(pkg: Sha256, rubrics: readonly PublishedRubric[]) {
    for (const rubric of rubrics) {
      const reason = rubricMisfit(rubric);
      if (reason !== undefined) {
        return yield* new RubricMisfit({
          family: rubric.family,
          reason,
          version: String(rubric.version),
        });
      }
    }

    const keyOf = (rubric: PublishedRubric) => ({
      family: rubric.family,
      version: rubric.version,
    });
    const partsOf = <V, R>(
      rubric: PublishedRubric,
      parts: ReadonlyMap<string, V>,
      row: (criterion: string, value: V) => R,
    ) =>
      rubric.criteria.flatMap(({ criterion }) => {
        const value = parts.get(criterion);

        return value === undefined ? [] : [{ ...keyOf(rubric), ...row(criterion, value) }];
      });

    return {
      RubricAllAny: rubrics.flatMap((rubric) =>
        rubric.combine.kind === "all-of-any-of"
          ? [{ ...keyOf(rubric), points: BigInt(rubric.combine.points) }]
          : [],
      ),
      RubricCap: rubrics.flatMap((rubric) =>
        rubric.caps.map((cap) => ({
          ...keyOf(rubric),
          atMost: BigInt(cap.atMost),
          by: cap.by,
          capped: cap.capped,
          whenByAtMost: BigInt(cap.whenByAtMost),
        })),
      ),
      RubricCriterion: rubrics.flatMap((rubric) =>
        rubric.criteria.map(({ criterion, top }, index) => ({
          ...keyOf(rubric),
          criterion,
          rank: BigInt(index + 1),
          top: BigInt(top),
        })),
      ),
      RubricKOfN: rubrics.flatMap((rubric) =>
        rubric.combine.kind === "k-of-n" ? [{ ...keyOf(rubric), k: BigInt(rubric.combine.k) }] : [],
      ),
      RubricRole: rubrics.flatMap((rubric) =>
        rubric.combine.kind === "all-of-any-of"
          ? partsOf(rubric, rubric.combine.roles, (criterion, role) => ({ criterion, role }))
          : [],
      ),
      RubricUse: rubrics.map((rubric) => ({
        ...keyOf(rubric),
        digest: rubricDigestOf(rubric),
        package: pkg,
      })),
      RubricVersion: rubrics.map((rubric) => ({
        ...keyOf(rubric),
        body: rubric.text.body,
        combine: rubric.combine.kind,
        digest: rubricDigestOf(rubric),
        form: rubric.text.form,
        model: rubric.model,
      })),
      RubricWeight: rubrics.flatMap((rubric) =>
        rubric.combine.kind === "weighted"
          ? partsOf(rubric, rubric.combine.weights, (criterion, weight) => ({
              criterion,
              weight: BigInt(weight),
            }))
          : [],
      ),
    } as const;
  },
);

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
        }) }, g.many,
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
        }) }, g.many,
    )
    .nest(
      { roles: (q, found) =>
        q.rule((r) => {
          const { criterion, role } = r.vars({ role: RubricRole }).role;

          return r
            .atom(RubricRole, { criterion, family: found.family, role, version: found.version })
            .project({ criterion, role });
        }) }, g.many,
    )
    .nest(
      { allAny: (q, found) =>
        q.rule((r) => {
          const { points } = r.vars({ allAny: RubricAllAny }).allAny;

          return r
            .atom(RubricAllAny, { family: found.family, points, version: found.version })
            .project({ points });
        }) }, g.many,
    )
    .nest(
      { kOfN: (q, found) =>
        q.rule((r) => {
          const { k } = r.vars({ kOfN: RubricKOfN }).kOfN;

          return r
            .atom(RubricKOfN, { family: found.family, k, version: found.version })
            .project({ k });
        }) }, g.many,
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
        }) }, g.many,
    );

/**
 * A read's rubric rows, {@link rubricRowsOf}'s.
 */
export type RubricRows = readonly {
  readonly allAny: readonly { readonly points: bigint }[];
  readonly body: string;
  readonly caps: readonly {
    readonly atMost: bigint;
    readonly by: string;
    readonly capped: string;
    readonly whenByAtMost: bigint;
  }[];
  readonly combine: keyof typeof CombineKind.value;
  readonly criteria: readonly {
    readonly criterion: string;
    readonly rank: bigint;
    readonly top: bigint;
  }[];
  readonly family: string;
  readonly form: RubricFormName;
  readonly kOfN: readonly { readonly k: bigint }[];
  readonly model: string;
  readonly roles: readonly { readonly criterion: string; readonly role: Role }[];
  readonly version: bigint;
  readonly weights: readonly { readonly criterion: string; readonly weight: bigint }[];
}[];

/**
 * The rubric versions a read delivered, as the compile resolves references against them. The rows
 * are the database's own, written by a publication that held each version to processing's fit, so
 * a version they do not make is a defect.
 *
 * @param rows - The read's rubric rows.
 * @returns The versions, by key.
 */
export const rubricsFromRows = (rows: RubricRows): RubricLookup =>
  rubricsOf(
    rows.flatMap((row) => {
      const ranked = Arr.sort(
        row.criteria,
        (
          left: RubricRows[number]["criteria"][number],
          right: RubricRows[number]["criteria"][number],
        ) => (left.rank < right.rank ? -1 : left.rank > right.rank ? 1 : 0),
      );
      const criteria: Criterion[] = ranked.map(({ criterion, top }) => ({
        criterion,
        top: Number(top),
      }));
      const [first, ...rest] = criteria;
      const [allAny] = row.allAny;
      const [kOfN] = row.kOfN;
      const combine: Combine | undefined =
        row.combine === "weighted"
          ? {
              kind: "weighted",
              weights: new Map(
                row.weights.map(({ criterion, weight }) => [criterion, Number(weight)]),
              ),
            }
          : row.combine === "all-of-any-of"
            ? allAny === undefined
              ? undefined
              : {
                  kind: "all-of-any-of",
                  points: Number(allAny.points),
                  roles: new Map(row.roles.map(({ criterion, role }) => [criterion, role])),
                }
            : kOfN === undefined
              ? undefined
              : { k: Number(kOfN.k), kind: "k-of-n" };
      const caps: Cap[] = row.caps.map((cap) => ({
        atMost: Number(cap.atMost),
        by: cap.by,
        capped: cap.capped,
        whenByAtMost: Number(cap.whenByAtMost),
      }));

      return first === undefined || combine === undefined
        ? []
        : [
            {
              caps,
              combine,
              criteria: [first, ...rest],
              family: row.family,
              text: { body: row.body, form: row.form },
              version: row.version,
            } satisfies Rubric,
          ];
    }),
  );
