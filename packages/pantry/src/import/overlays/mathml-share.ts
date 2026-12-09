/**
 * The MathML share overlay's rows (spec reading `mathml-validity`, §C's `rowsOf`): each `m:share`
 * resolved to the element its fragment names, in the two scopes a share resolves in (spec reading
 * `fragment-placement`). Whether a share dominates itself is the database's, a walk up from each
 * share through `Node`'s parents, the includes that splice a document in place and the shares that
 * name each element reached (`ShareWalk` and `PlacedShareWalk`,
 * `#pantry/qti/overlay-queries/expression.ts`), so no row here restates the tree.
 *
 * - **A document in no assembly** ({@link rowsOf}), from its view (`DocumentView` of
 *   `#pantry/import/fold.ts`): **`ShareTarget`**, one row for every {@link ShareFragment} whose
 *   `id` an {@link IdBinding} names, keyed by the share: the fragment and the owner of the id as
 *   `targetStart`. A fragment that names no id has no row, and "Idref target" refuses it.
 * - **A document in an assembly** ({@link placedShareRowsOf}), from every document's rows, in a pass
 *   over each assembly: **`PlacedShareTarget`**, each share resolved in the assembly under each
 *   instance of its document. {@link rowsOf} writes none of their rows.
 */
import type * as g from "@bjornpagen/grizzle";
import { idValuesOf, rowsOf as identityRowsOf } from "#pantry/import/overlays/identity.ts";
import type { IdentityIds, IdValueRow } from "#pantry/import/overlays/identity.ts";
import type { InstanceMember, InstanceRoot } from "#pantry/import/overlays/tests.ts";
import { isAssembled } from "#pantry/import/context.ts";
import type { DocumentView } from "#pantry/import/fold.ts";
import { keyTextOf } from "#pantry/import/key-text.ts";
import type { ShareFragment } from "#pantry/qti/identity.ts";
import type { PlacedShareTarget, ShareTarget } from "#pantry/qti/mathml-share.ts";

/**
 * A document's share rows, one keyed set per relation, each keyed by its node's
 * `(package, path, start)` as a JSON array (`keyTextOf` of `#pantry/import/key-text.ts`).
 */
export interface MathmlShareRows {
  readonly ShareTarget: ReadonlyMap<string, g.Addition<typeof ShareTarget>>;
}

/**
 * The share rows of one document in no assembly. A document in an assembly has its shares placed
 * under each instance of it ({@link placedShareRowsOf}), so it has none of its own. Every share's
 * fragment and every id's owner are the identity builder's rows, which a document with no `src`
 * that could be a share's needs neither of: a fragment's value starts with `#`, so its lexical
 * form, whitespace around it or not, holds one. An ID's value is the database's `IdValue`'s, which
 * the host reads as it does.
 *
 * @param view - The document's view.
 * @param ids - Where it stands in its package, as the identity builder reads it.
 * @returns The {@link ShareTarget} rows; none for a document in an assembly.
 */
export const rowsOf = (view: DocumentView, ids: IdentityIds): MathmlShareRows => {
  const none: MathmlShareRows = { ShareTarget: new Map() };
  if (isAssembled(ids.placement)) {
    return none;
  }

  const flat = view.rows;
  if (!flat.attributes.some(({ lexical, name }) => name === "src" && lexical.includes("#"))) {
    return none;
  }

  const { DocumentId, ShareFragment } = identityRowsOf(view, ids);
  const owners = new Map<string, bigint>();
  for (const { id, owner } of idValuesOf(view, DocumentId.values())) {
    if (!owners.has(id)) {
      owners.set(id, owner);
    }
  }

  const nodeKeyOf = (start: bigint): string => keyTextOf(ids.package, ids.path, start);

  return {
    ShareTarget: new Map(
      [...ShareFragment.values()].flatMap(({ id, start }) => {
        const owner = owners.get(id);

        return owner === undefined
          ? []
          : [
              [
                nodeKeyOf(start),
                { id, package: ids.package, path: ids.path, start, targetStart: owner },
              ] as const,
            ];
      }),
    ),
  };
};

/**
 * A package's placed share rows, one keyed set per relation, each keyed by its instance
 * `(package, assembly, instance)` and its node's `start` as a JSON array.
 */
export interface PlacedShareRows {
  readonly PlacedShareTarget: ReadonlyMap<string, g.Addition<typeof PlacedShareTarget>>;
}

/**
 * One instance as the pass over an assembly places it: its document and its position `instance` in
 * the assembly's instance tree.
 */
interface Seat {
  readonly document: string;
  readonly instance: bigint;
}

/**
 * Collect every instance of an assembly, parents before children, each with its pre-order
 * position, `Instance.start`, as the instance tree draws it: the root 0, then each child's subtree
 * in slot order.
 *
 * @param root - The assembly's root instance.
 * @returns The instances, in pre-order.
 */
const seatsOf = (root: InstanceRoot): readonly Seat[] => {
  const seats: Seat[] = [];
  const stack: (InstanceMember | InstanceRoot)[] = [root];
  for (let next = stack.pop(); next !== undefined; next = stack.pop()) {
    seats.push({ document: next.document, instance: BigInt(seats.length) });
    for (const child of next.children.toReversed()) {
      stack.push(child);
    }
  }

  return seats;
};

/**
 * Where an id an assembly binds is held: its owner, the document that holds it, and the instance of
 * it the binding is first met at.
 */
interface Bound {
  readonly document: string;
  readonly owner: bigint;
  readonly seat: Seat;
}

/**
 * One share of an instance, resolved: the binding of its id, whose seat is the instance that holds
 * its target.
 */
interface Resolved {
  readonly seat: Seat;
  readonly share: g.Addition<typeof ShareFragment>;
  readonly target: Bound;
}

/**
 * Resolve each share of each instance of an assembly among the assembly's ids: the first instance,
 * in pre-order, that holds the id, as {@link rowsOf} takes the first owner of a document's id.
 *
 * @param seats - The assembly's instances, in pre-order.
 * @param ids - Each document's IDs, by its path.
 * @param shares - Each document's shares, by its path.
 * @returns Each share whose id the assembly binds.
 */
const resolvedOf = (
  seats: readonly Seat[],
  ids: ReadonlyMap<string, readonly IdValueRow[]>,
  shares: ReadonlyMap<string, readonly g.Addition<typeof ShareFragment>[]>,
): readonly Resolved[] => {
  const bound = new Map<string, Bound>();
  for (const seat of seats) {
    for (const { id, owner, path } of ids.get(seat.document) ?? []) {
      if (!bound.has(id)) {
        bound.set(id, { document: path, owner, seat });
      }
    }
  }

  return seats.flatMap((seat) =>
    (shares.get(seat.document) ?? []).flatMap((share) => {
      const target = bound.get(share.id);

      return target === undefined ? [] : [{ seat, share, target }];
    }),
  );
};

/**
 * Build a package's placed share rows (spec reading `fragment-placement`), in a pass over each
 * assembly: each `m:share` of an instance's document is resolved among the assembly's ids, as an
 * IDREF is (`placedIdRowsOf`'s `AssembledId`), under each instance of its document. A share whose
 * id the assembly binds nowhere has no row, which "Idref target" refuses. An assembly none of whose
 * documents holds a share writes nothing.
 *
 * @param input - The package's rows the placements read.
 * @param input.ids - Every document's IDs beside their values (the identity builder's
 *   `idValuesOf`).
 * @param input.instances - Every assembly's root instance, its tree nested.
 * @param input.shares - Every document's {@link ShareFragment} rows.
 * @returns The rows.
 */
export const placedShareRowsOf = (input: {
  readonly ids: Iterable<IdValueRow>;
  readonly instances: Iterable<InstanceRoot>;
  readonly shares: Iterable<g.Addition<typeof ShareFragment>>;
}): PlacedShareRows => {
  const targets = new Map<string, g.Addition<typeof PlacedShareTarget>>();
  const sharesOf = Map.groupBy(input.shares, ({ path }) => path);
  if (sharesOf.size === 0) {
    return { PlacedShareTarget: targets };
  }

  const idsOf = Map.groupBy(input.ids, ({ path }) => path);
  for (const root of input.instances) {
    const seats = seatsOf(root);
    const resolved = seats.some(({ document }) => sharesOf.has(document))
      ? resolvedOf(seats, idsOf, sharesOf)
      : [];
    const { assembly, assemblyKind } = root;
    for (const { seat, share, target } of resolved) {
      targets.set(keyTextOf(root.package, assembly, seat.instance, share.start), {
        assembly,
        assemblyKind,
        id: share.id,
        idDigest: share.idDigest,
        instance: seat.instance,
        package: root.package,
        path: seat.document,
        start: share.start,
        target: target.document,
        targetInstance: target.seat.instance,
        targetStart: target.owner,
      });
    }
  }

  return { PlacedShareTarget: targets };
};
