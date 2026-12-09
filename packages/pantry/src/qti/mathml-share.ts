/**
 * The MathML share law (spec reading `mathml-validity`, MathML 3 validity): the law "MathML share
 * cycle", stated over the `m:share` elements of a document and the elements their `src` names.
 *
 * "An element may not dominate itself" (MathML 3 §4.2.7): an element dominates its children and,
 * through a `share`, the element its `src` names. A share's target is resolved here; whether it
 * dominates its share is the database's, a walk up from each share through every element that
 * dominates it, MathML or not, by the queries `ShareWalk` and `PlacedShareWalk`
 * (`#pantry/qti/overlay-queries/expression.ts`), where "MathML share cycle" refuses a share whose
 * target the walk reaches. No row restates the tree.
 *
 * - **{@link ShareTarget}**, one row per `m:share` of a document in no assembly with a same-document
 *   fragment, keyed by the share's node: its `id` as {@link ShareFragment} holds it and
 *   `targetStart`, the position of the element that carries the id (an owner in the query
 *   `IdBinding`).
 *
 * A document in an assembly resolves its shares in its assembly, once per instance (spec reading
 * `fragment-placement`), as its IDREFs do, so the two scopes are stated apart:
 *
 * - **{@link PlacedShareTarget}**, one row per `m:share` of an assembled document under each instance
 *   of it (`ShareFragment.placements` counts them, and a test document's `instances` is the count
 *   each share must reach), keyed by the instance and the share's `start`: its target resolved over
 *   the assembly's bindings (the query `AssembledId`), the target's document `target` and position
 *   `targetStart`, and the instance that holds the target. The walk follows each instance's child
 *   edges, the edge from an include's parent element to each top-level element of the instance it
 *   splices, and each placed share's edge to its target.
 *
 * A fragment placed in two items is walked once per instance, so share edges that close a cycle
 * only across the two assemblies refuse nothing.
 *
 * Every statement but the check is a restatement of the tree, "E1 derived"; the share check is
 * named by its law, as `#pantry/qti/expressions.ts` names `Arity`.
 *
 * @see {@link https://www.w3.org/TR/MathML3/chapter4.html#contm.share | MathML 3 §4.2.7, share}
 */
import * as g from "@bjornpagen/grizzle";
import { natural } from "#pantry/grammar/install.ts";
import { ShareFragment } from "#pantry/qti/identity.ts";
import { EntryPath, matchedText, PackageName } from "#pantry/qti/limits.ts";
import { Instance, AssembledDocument } from "#pantry/qti/tests.ts";
import { entryOf } from "#pantry/vocab/laws.ts";

/**
 * One `m:share` whose `src` is a fragment of its own document, keyed by the share's node: the
 * element its fragment names.
 *
 * - **the host's:** the share's key and its `id`, the share's fragment as {@link ShareFragment} holds
 *   it, and `targetStart`, the position of the owner of that id under the query `IdBinding` in the
 *   same document.
 */
export const ShareTarget = g.law(
  entryOf("E1 derived"),
  g.relation.generated(
    "ShareTarget",
    {
      id: matchedText,
      package: PackageName,
      path: EntryPath,
      start: natural,
      targetStart: natural,
    },
    ["package", "path", "start"],
    (t) => ({
      idDigest: g.law(entryOf("E1 derived"), g.generated(g.sha256, g.Crypto.sha256(t.id))),
    }),
  ),
);

/**
 * One `m:share` of an assembled document under one instance of it, keyed by the instance,
 * `(package, assembly, instance)`, and the share's `start` in the instance's document, `path`: the
 * element its fragment names in that instance's assembly.
 *
 * - **the host's:** `id`, the share's fragment as {@link ShareFragment} holds it, and the binding of
 *   the id in the assembly (the query `AssembledId`'s `path`, `owner` and `instance`): `target`,
 *   the document that holds the target, `targetStart`, its position there, and `targetInstance`,
 *   the instance of the target's document it is bound under.
 */
export const PlacedShareTarget = g.law(
  entryOf("E1 derived"),
  g.relation(
    "PlacedShareTarget",
    {
      assembly: EntryPath,
      id: matchedText,
      idDigest: g.sha256,
      instance: natural,
      package: PackageName,
      path: EntryPath,
      start: natural,
      target: EntryPath,
      targetInstance: natural,
      targetStart: natural,
    },
    ["package", "assembly", "instance", "start"],
  ),
);

/**
 * The shares of a document in an assembly, the ones {@link PlacedShareTarget} places once under
 * each instance.
 */
const assembledShares = g.select(ShareFragment, (f) => f.assembled);

/**
 * The shares of a document in no assembly, the ones {@link ShareTarget} holds.
 */
const unassembledShares = g.select(ShareFragment, (f) => f.not(f.assembled));

/**
 * A share of a document in no assembly resolves: it has its {@link ShareTarget}, whose target is an
 * owner of its id under the query `IdBinding`. A share whose id names nothing has none, and this is
 * the one statement it breaks beside "Idref target"'s own, so it is stated under that law (spec
 * reading `mathml-validity`; decision 428): a dangling share is refused by "Idref target" alone,
 * and every share of a document that law accepts has its target, the one the cycle check reads.
 */
export const shareResolution = g.contained(
  g.on(unassembledShares, "package", "path", "start", "idDigest"),
  g.on(ShareTarget, "package", "path", "start", "idDigest"),
);

/**
 * A share of an assembled document resolves under every instance of its document: its
 * placements, the {@link PlacedShareTarget} rows `ShareFragment.placements` counts, are as many as
 * its document's instances. A share whose id names nothing in an assembly has no placed row there,
 * so this is the one statement it breaks beside "Idref target"'s own, and it is stated under that
 * law, as {@link shareResolution} is for a share of a document in no assembly (decision 428).
 */
export const placedShareResolution = g.contained(
  g.on(assembledShares, "package", "path", "placements"),
  g.on(AssembledDocument, "package", "path", "instances"),
);

/**
 * Each share's placements, counted by `ShareFragment.placements`.
 */
const placedShareFamily = g.counted(
  g.on(PlacedShareTarget, "package", "path", "start"),
  g.fin(ShareFragment, "placements"),
);

/**
 * The relations the share law declares, in one list, as `#pantry/qti/schema.ts` composes them.
 */
export const shareRelations = [PlacedShareTarget, ShareTarget] as const;

/**
 * Every statement over the module's relations, the check named by its law:
 *
 * - **the targets:** a {@link ShareTarget} row only for a {@link ShareFragment} of a document in no
 *   assembly, and one for each such share that resolves ({@link shareResolution}, under "Idref
 *   target"), its `targetStart` an owner of its id in its document's ID/IDREF table (a rule over a
 *   query, `#pantry/qti/overlay-queries/identity.ts`);
 * - **the placed targets:** the same per instance of an assembled document: a
 *   {@link PlacedShareTarget} row for each share under every instance of its document that resolves
 *   ({@link placedShareResolution}, under "Idref target"), its target resolved over its assembly's
 *   ID/IDREF table (a rule over a query) under an instance of the assembly.
 *
 * "MathML share cycle" itself reads the walks of `#pantry/qti/overlay-queries/expression.ts`.
 */
export const shareLaws = [
  g.contained(
    g.on(ShareTarget, "package", "path", "start", "id"),
    g.on(unassembledShares, "package", "path", "start", "id"),
  ),
  shareResolution,

  g.contained(
    g.on(PlacedShareTarget, "package", "path", "start", "idDigest"),
    g.on(ShareFragment, "package", "path", "start", "idDigest"),
  ),
  g.check("E1_derived", PlacedShareTarget, (t) => t.eq(t.idDigest, g.Crypto.sha256(t.id))),
  g.contained(
    g.on(PlacedShareTarget, "package", "assembly", "instance", "path"),
    g.on(Instance, "package", "assembly", "start", "document"),
  ),
  placedShareFamily,
  placedShareResolution,
  g.contained(
    g.on(PlacedShareTarget, "package", "assembly", "targetInstance", "target"),
    g.on(Instance, "package", "assembly", "start", "document"),
  ),
] as const;
