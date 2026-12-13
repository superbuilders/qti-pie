/**
 * The one mapping from a publish's facts ({@link publishFactsOf}) to a write of the writer's login
 * that publishes a version: a PUT (`put<Kind>Published` and `putIfMatch<Kind>Published` of
 * `#timeback/logins.ts`, through {@link putInputOf} and {@link putIfMatchInputOf}), a create
 * (`create<Kind>Published`, {@link createInputOf}), a revival (`revive<Kind>Published`,
 * {@link reviveInputOf}) and a re-munge (`remunge<Kind>Published`, {@link remungeInputOf}): the
 * live service's PUT and the load's corrections phase both state a new version through it, so a
 * version a PUT stores is the version a load of the same facts stores (QTI-service, 2026-12-11).
 * Pantry's facts of its package and Timeback's facts of its texts are host rows; its version,
 * listing, renames, repairs, shapes, shifts and list facts, its caller, the metadata and tools it
 * sets and the revision it is conditional on are the parameters its rules read.
 *
 * @module
 */
import { Option, Struct } from "effect";
import { folded } from "#timeback/fold.ts";
import type { MetadataFacts } from "#timeback/metadata.ts";
import type { PublishedFacts } from "#timeback/publish.ts";
import { itemFactsOf, stimulusFactsOf, testFactsOf, versionFactsAt } from "#timeback/publish.ts";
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
    sentKey: version.sentKey,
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
    versionJson: version.json,
    versionPrompt: version.prompts,
    versionRawXml: version.rawXml,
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
 * The input of a re-munge (`remunge<Kind>Published` of `#timeback/logins.ts`, "Media superseded")
 * that restates its key's current version as `published`, munged again from the text it was stored
 * from: an unconditional PUT's by QTI's admin that sets nothing beside its version, without the
 * sent key, since the version keeps the current version's sent digest.
 *
 * @param published - The version's facts, as {@link publishFactsOf} made them.
 * @returns The input, tagged by its document's kind.
 */
export const remungeInputOf = (published: PublishedFacts) =>
  byKind(
    published,
    Struct.omit(paramsOf(published, { admin: true, ownOnly: false }, keepsStored), ["sentKey"]),
  );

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

/**
 * What a create or a revival sets with its change: its owner, the subject its caller claims with,
 * or none; its metadata value's facts, or none; a test's `toolsEnabled` facts, or none.
 */
export interface ChangeSets {
  readonly metadata: Option.Option<MetadataFacts>;
  readonly owner: Option.Option<string>;
  readonly tools: Option.Option<ToolsFacts>;
}

/**
 * The facts a create or a revival states at its change `seq`: the version's own, its key and
 * number at it ({@link versionFactsAt}), its listing, and the owner, metadata and tools it sets,
 * each restated at the change, whatever change the caller built them for.
 *
 * @param published - The version's facts.
 * @param at - The version's number and its change's seq.
 * @param sets - What the change sets.
 * @returns The facts.
 */
const changeFactsOf = (
  published: PublishedFacts,
  at: { readonly number: bigint; readonly seq: bigint },
  sets: ChangeSets,
) => {
  const { identifier, kind } = published.key;
  const change = { identifier, kind, seq: at.seq };
  const metadata = Option.getOrUndefined(sets.metadata);
  const tools = Option.match(sets.tools, {
    onNone: () => [],
    onSome: (facts) => (kind === "test" ? [facts.TestTool] : []),
  });

  return {
    ...versionFactsAt(published.version, { identifier, kind, number: at.number, seq: at.seq }),
    DocumentMetadata: (metadata?.DocumentMetadata ?? []).map(({ strings, value }) => ({
      ...change,
      strings,
      value,
    })),
    DocumentOwner: Option.match(sets.owner, {
      onNone: () => [],
      onSome: (owner) => [{ ...change, owner }],
    }),
    MetadataFacet: (metadata?.MetadataFacet ?? []).map(({ facet, value }) => ({
      ...change,
      facet,
      value,
    })),
    MetadataString: (metadata?.MetadataString ?? []).map(
      ({ depth, path, place, strings, value }) => ({
        ...change,
        depth,
        path,
        place,
        strings,
        value,
      }),
    ),
    TestTool: tools.flatMap((rows) =>
      rows.map(({ enabled, tool }, place) => ({
        ...change,
        enabled,
        place: BigInt(place),
        tool,
        tools: BigInt(rows.length),
      })),
    ),
    TestTools: tools.map((rows) => ({ ...change, tools: BigInt(rows.length) })),
    VersionListing: [{ identifier, kind, number: at.number, ...published.listing }],
  };
};

/**
 * A write's input of a version's facts, by its document's kind: the version's package and texts
 * (pantry's facts and Timeback's), the change's facts, and its parameters.
 *
 * @param published - The version's facts.
 * @param facts - The change's facts.
 * @param params - Its parameters.
 * @returns The input, tagged by kind.
 */
const withKind = <F, P>(published: PublishedFacts, facts: F, params: P) => {
  switch (published.key.kind) {
    case "item":
      return {
        input: { facts: { insert: { ...itemFactsOf(published), ...facts } }, params },
        kind: "item",
      } as const;
    case "stimulus":
      return {
        input: { facts: { insert: { ...stimulusFactsOf(published), ...facts } }, params },
        kind: "stimulus",
      } as const;
    case "test":
      return {
        input: { facts: { insert: { ...testFactsOf(published), ...facts } }, params },
        kind: "test",
      } as const;
  }
};

/**
 * The text a create, a revival or a load passes for a version's sent digest, which PostgreSQL
 * computes from it (`VersionSent`): one row, at the version's key and number.
 *
 * @param published - The version's facts.
 * @param number - The version's number.
 * @returns The row.
 */
export const sentKeysAt = (published: PublishedFacts, number: bigint) => [
  {
    identifier: published.key.identifier,
    key: published.version.sentKey,
    kind: published.key.kind,
    number,
  },
];

/**
 * The input of a create (TimeBack's POST) that publishes `published` as version 0 of a new key, at
 * its change 0, as `create<Kind>Published` takes it.
 *
 * @param published - The version's facts, as {@link publishFactsOf} made them.
 * @param sets - What the create sets with its change.
 * @returns The input, tagged by its document's kind.
 */
export const createInputOf = (published: PublishedFacts, sets: ChangeSets) =>
  withKind(published, changeFactsOf(published, { number: 0n, seq: 0n }, sets), {
    hasMetadata: Option.isSome(sets.metadata),
    hasOwner: Option.isSome(sets.owner),
    hasTools: Option.isSome(sets.tools) && published.key.kind === "test",
    identifier: published.key.identifier,
    identifierFolded: folded(published.key.identifier),
    kind: published.key.kind,
    name: published.version.document.name,
    sentKeys: sentKeysAt(published, 0n),
    version: 0n,
  });

/**
 * The input of a revival (a POST of a withdrawn key) that publishes `published` as version `number`
 * of its key, at the change after the withdrawn one it read (`read`), as `revive<Kind>Published`
 * takes it.
 *
 * @param published - The version's facts, as {@link publishFactsOf} made them.
 * @param at - The withdrawn change it read and the new version's number, the next above the key's
 *   greatest.
 * @param sets - What the revival sets with its change.
 * @returns The input, tagged by its document's kind.
 */
export const reviveInputOf = (
  published: PublishedFacts,
  at: { readonly number: bigint; readonly read: bigint },
  sets: ChangeSets,
) => {
  const seq = at.read + 1n;

  return withKind(published, changeFactsOf(published, { number: at.number, seq }, sets), {
    hasMetadata: Option.isSome(sets.metadata),
    hasOwner: Option.isSome(sets.owner),
    hasTools: Option.isSome(sets.tools) && published.key.kind === "test",
    identifier: published.key.identifier,
    kind: published.key.kind,
    read: at.read,
    sentKeys: sentKeysAt(published, at.number),
    seq,
    version: at.number,
  });
};
