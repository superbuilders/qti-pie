/**
 * How a CAT 1.0 engine's reported outcome merges into the variables of its scope, its item or the
 * test (reading `cat-outcome-merge`, reading `cat-engine-outcomes`): a pure function of the scope's
 * declarations, the report's name and type, and at test level the engines that own the names
 * already fed, whose answer the step stores as facts beside the outcome (`#ledger/cat-step.ts`):
 * the variables it feeds (`CatOutcomeFeeds`), or why it feeds none (`CatOutcomeIgnored`), and the
 * report that last fed each variable (`CatTestOutcomeLatest`, `CatItemOutcomeLatest`), whose value
 * every processing run starts the variable at (reading `cat-engine-value-in-force`). The database
 * holds the facts to their keys and containments and to what a merge's answer must be of them
 * (`#ledger/cat-session-laws.schema.ts`), never the merge itself.
 *
 * A scope's declarations are its compiled program's (`@qti-pie/processing` CompiledItem and
 * CompiledTest `declarations`), the built-in variables among them: an item's `numAttempts`,
 * `duration` and `completionStatus`, the test's `duration`. A reported outcome is decided in this
 * order:
 *
 * 1. An item-level outcome of an item the sitting had not presented when its submission was claimed is
 *    ignored (`notMember`; reading `cat-engine-outcomes`).
 * 2. Every outcome declaration of the scope with `external-scored="externalMachine"` and a
 *    `variable-identifier-ref` whose text is the name is fed.
 * 3. Else the scope's outcome declaration with `external-scored="externalMachine"`, no
 *    `variable-identifier-ref`, and the name as its identifier is fed.
 * 4. Else, where no variable of the scope bears the name, it feeds an undeclared outcome of that name,
 *    typed by the report.
 * 5. Else it is ignored (`collision`).
 *
 * A declaration whose type is not the report's is not fed, and an outcome all of whose
 * declarations are so is ignored (`typeMismatch`): the declaration's type is the variable's (IM
 * §7.1.9.2). At test level a variable an engine has fed is that engine's: another engine's report
 * feeds it no more, and one that would feed only such variables is ignored (`otherEngine`).
 *
 * @module
 */
import type { Declaration, OutcomeDeclaration } from "@qti-pie/processing";
import { sameValueType } from "@qti-pie/processing/value.ts";
import type { ValueType } from "@qti-pie/processing/value.ts";
import type { CatOutcomeIgnoreCauseTerm } from "#ledger/cat/rosters.ts";
import { itemKeyOf } from "#ledger/item-of.ts";
import type { ItemOf } from "#ledger/item-of.ts";

/**
 * An outcome an engine reported, by its name and its type (IM §7.1.9: its cardinality, and its base
 * type where its cardinality is not `record`).
 */
export interface Reported {
  readonly identifier: string;
  readonly type: ValueType;
}

/**
 * The scope an outcome is reported in, its item's or the test's, with what decides it there.
 */
export type MergeScope =
  | {
      readonly level: "item";
      /**
       * The item's declarations, the built-ins among them, by identifier.
       */
      readonly declarations: ReadonlyMap<string, Declaration>;
      /**
       * Whether the sitting had presented the item when the submission was claimed.
       */
      readonly presented: boolean;
    }
  | {
      readonly level: "test";
      /**
       * The test's declarations, the built-ins among them, by identifier.
       */
      readonly declarations: ReadonlyMap<string, Declaration>;
      /**
       * The engine of the session whose answer reported it.
       */
      readonly engine: string;
      /**
       * The engine that owns each test-level variable an engine has fed, by its identifier: the
       * engine of its first feed.
       */
      readonly owners: ReadonlyMap<string, string>;
    };

/**
 * A reported outcome's merge: the variables of its scope it feeds, by identifier, in its scope's
 * order of declarations, at least one; or why it feeds none.
 */
export type Merged =
  | { readonly _tag: "fed"; readonly targets: readonly [string, ...string[]] }
  | { readonly _tag: "ignored"; readonly cause: CatOutcomeIgnoreCauseTerm };

/**
 * An outcome ignored for a cause.
 *
 * @param cause - The cause.
 * @returns The merge.
 */
const ignored = (cause: CatOutcomeIgnoreCauseTerm): Merged => ({ _tag: "ignored", cause });

/**
 * Whether a declaration's value is an engine's to give: an outcome declared
 * `external-scored="externalMachine"` (IG §4.3.2).
 *
 * @param declaration - The declaration.
 * @returns Whether it is.
 */
const machineScored = (
  declaration: Declaration,
): declaration is OutcomeDeclaration & { readonly externalScored: "externalMachine" } =>
  declaration.role === "outcome" && declaration.externalScored === "externalMachine";

/**
 * The targets of a scope an engine's report feeds of those its name and type reach: at item level
 * all of them; at test level those no other engine owns, none (`otherEngine`) where another owns
 * every one.
 *
 * @param scope - The scope.
 * @param targets - The targets, at least one.
 * @returns The merge.
 */
const ownedOf = (scope: MergeScope, targets: readonly [string, ...string[]]): Merged => {
  if (scope.level === "item") {
    return { _tag: "fed", targets };
  }

  const [first, ...rest] = targets.filter((target) => {
    const owner = scope.owners.get(target);

    return owner === undefined || owner === scope.engine;
  });

  return first === undefined ? ignored("otherEngine") : { _tag: "fed", targets: [first, ...rest] };
};

/**
 * An engine's reported outcome merged into its scope (reading `cat-outcome-merge`).
 *
 * @param scope - Its scope.
 * @param reported - The outcome.
 * @returns The variables it feeds, or why it feeds none.
 */
export const mergedOf = (scope: MergeScope, reported: Reported): Merged => {
  if (scope.level === "item" && !scope.presented) {
    return ignored("notMember");
  }

  const declarations = [...scope.declarations.values()];
  const mapping = declarations.filter(
    (declaration) =>
      machineScored(declaration) && declaration.variableIdentifierRef === reported.identifier,
  );
  const bearer = scope.declarations.get(reported.identifier);
  const [first, ...rest] =
    mapping.length > 0
      ? mapping
      : bearer !== undefined && machineScored(bearer) && bearer.variableIdentifierRef === undefined
        ? [bearer]
        : [];
  if (first === undefined) {
    return bearer === undefined ? ownedOf(scope, [reported.identifier]) : ignored("collision");
  }

  const [typed, ...others] = [first, ...rest].flatMap((declaration) =>
    sameValueType(declaration.type, reported.type) ? [declaration.identifier] : [],
  );

  return typed === undefined ? ignored("typeMismatch") : ownedOf(scope, [typed, ...others]);
};

/**
 * Whose an engine's outcome is: an `item`'s, by its package and document, or the `test`'s.
 */
export type OutcomeOwner =
  | { readonly kind: "item"; readonly item: ItemOf }
  | { readonly kind: "test" };

/**
 * One outcome of an answer, its number `o` and its owner, merged.
 */
export interface MergedOutcome {
  readonly merged: Merged;
  readonly o: bigint;
  readonly owner: OutcomeOwner;
}

/**
 * The facts an answer's merges give: each outcome's feeds and causes, and the last of its outcomes
 * to feed each variable, by its owner and its identifier, which
 * the answer's write puts as that variable's latest feed, since no earlier answer's is later.
 */
export interface MergedRows {
  readonly feeds: readonly { readonly o: bigint; readonly target: string }[];
  readonly ignored: readonly {
    readonly cause: CatOutcomeIgnoreCauseTerm;
    readonly o: bigint;
  }[];
  readonly latest: readonly {
    readonly o: bigint;
    readonly owner: OutcomeOwner;
    readonly target: string;
  }[];
}

/**
 * The facts of an answer's merges.
 *
 * @param outcomes - The answer's outcomes, merged.
 * @returns Their facts.
 */
export const mergedRowsOf = (outcomes: readonly MergedOutcome[]): MergedRows => {
  const latest = new Map<
    string,
    { readonly owner: OutcomeOwner; readonly scope: Map<string, bigint> }
  >();
  const feeds: { readonly o: bigint; readonly target: string }[] = [];
  const causes: { readonly cause: CatOutcomeIgnoreCauseTerm; readonly o: bigint }[] = [];
  for (const { merged, o, owner } of outcomes) {
    if (merged._tag === "ignored") {
      causes.push({ cause: merged.cause, o });
      continue;
    }

    const key = owner.kind === "test" ? "" : `item ${itemKeyOf(owner.item)}`;
    const scope = latest.get(key)?.scope ?? new Map<string, bigint>();
    latest.set(key, { owner, scope });
    for (const target of merged.targets) {
      feeds.push({ o, target });
      const prior = scope.get(target);
      if (prior === undefined || prior < o) {
        scope.set(target, o);
      }
    }
  }

  return {
    feeds,
    ignored: causes,
    latest: [...latest.values()].flatMap(({ owner, scope }) =>
      [...scope].map(([target, o]) => ({ o, owner, target })),
    ),
  };
};
