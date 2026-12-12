/**
 * The one mapping from a publish's facts ({@link publishFactsOf}) to a PUT of the writer's login
 * (`put<Kind>Published` and `putIfMatch<Kind>Published` of `#timeback/logins.ts`, through
 * {@link putInputOf} and {@link putIfMatchInputOf}): the live
 * service's PUT and the load's corrections phase both state a new version through it, so a version
 * a PUT stores is the version a load of the same facts stores (QTI-service, 2026-12-11). Pantry's
 * facts of its package and Timeback's facts of its texts are host rows; its version, listing,
 * renames, repairs, shapes, shifts and list facts, its caller, the metadata and tools it sets and
 * the revision it is conditional on are the parameters its rules read.
 *
 * @module
 */
import { Option } from "effect";
import type { MetadataFacts } from "#timeback/metadata.ts";
import type { PublishedFacts } from "#timeback/publish.ts";
import { itemFactsOf, stimulusFactsOf, testFactsOf } from "#timeback/publish.ts";
import type { ToolsFacts } from "#timeback/tools.ts";

/**
 * A PUT's caller as its token reads: whether it holds QTI's `admin` scope, whether it is restricted
 * to its own documents, and its subject, where it has one (a loader's corrections are an admin's).
 */
export interface PutCaller {
  readonly admin: boolean;
  readonly ownOnly: boolean;
  readonly subject?: string;
}

/**
 * What a PUT sets beside its version: a metadata value's facts, or none to keep the stored value; a
 * test's `toolsEnabled` facts, or none to keep the stored tools (an item-ref or section edit sends
 * none, as upstream's merged body kept them).
 */
export interface PutSets {
  readonly metadata: Option.Option<MetadataFacts>;
  readonly tools: Option.Option<ToolsFacts>;
}

/**
 * A PUT that sets nothing beside its version.
 */
export const keepsStored: PutSets = { metadata: Option.none(), tools: Option.none() };

/**
 * The parameters every PUT of a version states, conditional or not.
 *
 * @param published - The version's facts.
 * @param caller - Its caller.
 * @param sets - What it sets beside the version.
 * @returns The parameters.
 */
const paramsOf = (published: PublishedFacts, caller: PutCaller, sets: PutSets) => {
  const { version } = published;
  const metadata = Option.getOrUndefined(sets.metadata);
  const tools = Option.getOrUndefined(sets.tools)?.TestTool ?? [];

  return {
    ...version.document,
    ...published.listing,
    admin: caller.admin,
    choiceRenames: version.renames,
    gapRenames: version.gapRenames,
    identifier: published.key.identifier,
    kind: published.key.kind,
    metadataFacets: (metadata?.MetadataFacet ?? []).map(({ facet, value }) => ({ facet, value })),
    metadataStrings: (metadata?.MetadataString ?? []).map(({ depth, path, place, value }) => ({
      depth,
      path,
      place,
      value,
    })),
    ownOnly: caller.ownOnly,
    responseRenames: version.responseRenames,
    responseShapes: version.shapes,
    responseShifts: version.responseShifts,
    setMetadata: (metadata?.DocumentMetadata ?? []).map(({ strings, value }) => ({
      strings,
      value,
    })),
    setTools: Option.isSome(sets.tools) ? [{ tools: BigInt(tools.length) }] : [],
    subject: caller.subject === undefined ? [] : [{ subject: caller.subject }],
    testTools: tools.map(({ enabled, tool }, place) => ({ enabled, place: BigInt(place), tool })),
    versionInteractions: version.interactions.map(({ type }) => ({ kind: "item" as const, type })),
    versionItemCount: version.itemCounts,
    versionItemType: version.itemTypes,
    versionPrompt: version.prompts,
    versionRepairs: version.repairs,
    versionTestModes: version.testModes,
  };
};

/**
 * A PUT's input, by its document's kind: the member it is the input of is `put<Kind>Published`, or
 * `putIfMatch<Kind>Published` where it is conditional.
 *
 * @param published - The version's facts.
 * @param params - Its parameters.
 * @returns The input, tagged by kind.
 */
const byKind = <P>(published: PublishedFacts, params: P) => {
  switch (published.key.kind) {
    case "item":
      return {
        input: { facts: { insert: itemFactsOf(published) }, params },
        kind: "item",
      } as const;
    case "stimulus":
      return {
        input: { facts: { insert: stimulusFactsOf(published) }, params },
        kind: "stimulus",
      } as const;
    case "test":
      return {
        input: { facts: { insert: testFactsOf(published) }, params },
        kind: "test",
      } as const;
  }
};

/**
 * The input of an unconditional PUT (TimeBack's PUT without If-Match) that publishes `published` as
 * its key's next version, as `put<Kind>Published` takes it.
 *
 * @param published - The version's facts, as {@link publishFactsOf} made them.
 * @param caller - Its caller.
 * @param sets - What it sets beside its version ({@link keepsStored} for nothing).
 * @returns The input, tagged by its document's kind.
 */
export const putInputOf = (published: PublishedFacts, caller: PutCaller, sets: PutSets) =>
  byKind(published, paramsOf(published, caller, sets));

/**
 * The input of a conditional PUT (with If-Match) that publishes `published` as its key's next
 * version where the key's current revision is one of `ifMatch`, as `putIfMatch<Kind>Published`
 * takes it: {@link putInputOf}'s, and the revisions. `ifMatch` is every revision the header's
 * strong tags name, none where it names no strong tag (which no revision matches: 412).
 *
 * @param published - The version's facts, as {@link publishFactsOf} made them.
 * @param caller - Its caller.
 * @param ifMatch - The revisions it is conditional on.
 * @param sets - What it sets beside its version ({@link keepsStored} for nothing).
 * @returns The input, tagged by its document's kind.
 */
export const putIfMatchInputOf = (
  published: PublishedFacts,
  caller: PutCaller,
  ifMatch: readonly bigint[],
  sets: PutSets,
) =>
  byKind(published, {
    ...paramsOf(published, caller, sets),
    expected: ifMatch.map((revision) => ({ revision })),
  });
