/**
 * Each member of Timeback's two read logins by the bound its lowered plan proves (lane SCAN-LOGIN,
 * from the served plans of the reader at F, grizzle e09f6a89): the reader serves only members whose
 * cost the call's input bounds, `key` (probes of the keys it names, O(k log n), or a key's own
 * capped facts) or `page` (one index range in the window's order whose every entry read is a row of
 * the window, O(log n + offset + size)); the scan login serves every member whose cost the store's
 * data bounds, up to the kind's live keys, each named by the plan node that makes it so. Both
 * records are typed by the logins' own member records, so a member added to either login without
 * its bound here fails the typecheck, and a member of both, or moved without its bound, fails here.
 * grizzle states no bound of its own yet (its bound-class law is open, item 161); until it refuses
 * a kind-bound member on a page-bounded login, this record is the reader's guard.
 *
 * @module
 */
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import { assert, describe, it } from "@effect/vitest";
import * as timebackLogins from "#qti-history/logins.ts";
import { logins } from "#qti-history/installations.ts";
import { readerMembers, scanMembers } from "#qti-history/logins.ts";

/**
 * The bound each reader member's plan proves.
 */
const readerBounds: { readonly [M in keyof typeof readerMembers]: "key" | "page" } = {
  choiceRenamesOf: "key",
  contentNameKeysOf: "key",
  documentsOf: "key",
  facetCreatedAtAsc: "page",
  facetCreatedAtDesc: "page",
  facetIdentifierAsc: "page",
  facetIdentifierDesc: "page",
  facetTitleAsc: "page",
  facetTitleDesc: "page",
  facetUpdatedAtAsc: "page",
  facetUpdatedAtDesc: "page",
  feedbackOf: "key",
  filterIdentifiersCountOf: "key",
  filterIdentifiersCreatedAtAsc: "key",
  filterIdentifiersCreatedAtDesc: "key",
  filterIdentifiersIdentifierAsc: "key",
  filterIdentifiersIdentifierDesc: "key",
  filterIdentifiersTitleAsc: "key",
  filterIdentifiersTitleDesc: "key",
  filterIdentifiersUpdatedAtAsc: "key",
  filterIdentifiersUpdatedAtDesc: "key",
  gradingReadAt: "key",
  gradingReadOf: "key",
  itemRepliesOf: "key",
  itemReplyOf: "key",
  keysOfKind: "page",
  listCreatedAtAsc: "page",
  listCreatedAtDesc: "page",
  listIdentifierAsc: "page",
  listIdentifierDesc: "page",
  listTitleAsc: "page",
  listTitleDesc: "page",
  listUpdatedAtAsc: "page",
  listUpdatedAtDesc: "page",
  mediaAbsentOf: "key",
  mediaExtensionsOf: "key",
  mediaUrlsOf: "key",
  metadataAt: "key",
  modulePathsOf: "key",
  ownerAt: "key",
  rangeCreatedAtAsc: "page",
  rangeCreatedAtDesc: "page",
  rangeIdentifierAsc: "page",
  rangeIdentifierDesc: "page",
  rangeTitleAsc: "page",
  rangeTitleDesc: "page",
  rangeUpdatedAtAsc: "page",
  rangeUpdatedAtDesc: "page",
  replyAt: "key",
  sourceOf: "key",
  standingsOf: "key",
  stimulusRepliesOf: "key",
  stimulusReplyOf: "key",
  testEditOf: "key",
  testItemListingsOf: "key",
  testItemsOf: "key",
  testRepliesOf: "key",
  testReplyOf: "key",
  versionsOf: "key",
};

/**
 * The plan node that makes each scan member's cost the store's data's, not its call's.
 */
const scanBounds: { readonly [M in keyof typeof scanMembers]: string } = {
  facetCountOf:
    "count(*) over the value's whole range of LiveFacet (facet, kind, value, value_digest)",
  filterCountOf:
    "count(*) over a walk of the kind's LiveEntry range, each key tested by its clauses",
  filterCreatedAtAsc:
    "a walk of the kind's LiveEntry range in the page's order, each key tested by its clauses below the LIMIT",
  filterCreatedAtDesc:
    "a walk of the kind's LiveEntry range in the page's order, each key tested by its clauses below the LIMIT",
  filterCreatedInCountOf:
    "count(*) over one LiveEntry (kind, created_at, …) range of the window's live keys, the other clauses per key",
  filterCreatedInCreatedAtAsc:
    "one LiveEntry (kind, created_at, …) range of the window's live keys, a sort of its w rows unless in the range's own order, and the other clauses per key",
  filterCreatedInCreatedAtDesc:
    "one LiveEntry (kind, created_at, …) range of the window's live keys, a sort of its w rows unless in the range's own order, and the other clauses per key",
  filterCreatedInIdentifierAsc:
    "one LiveEntry (kind, created_at, …) range of the window's live keys, a sort of its w rows unless in the range's own order, and the other clauses per key",
  filterCreatedInIdentifierDesc:
    "one LiveEntry (kind, created_at, …) range of the window's live keys, a sort of its w rows unless in the range's own order, and the other clauses per key",
  filterCreatedInTitleAsc:
    "one LiveEntry (kind, created_at, …) range of the window's live keys, a sort of its w rows unless in the range's own order, and the other clauses per key",
  filterCreatedInTitleDesc:
    "one LiveEntry (kind, created_at, …) range of the window's live keys, a sort of its w rows unless in the range's own order, and the other clauses per key",
  filterCreatedInUpdatedAtAsc:
    "one LiveEntry (kind, created_at, …) range of the window's live keys, a sort of its w rows unless in the range's own order, and the other clauses per key",
  filterCreatedInUpdatedAtDesc:
    "one LiveEntry (kind, created_at, …) range of the window's live keys, a sort of its w rows unless in the range's own order, and the other clauses per key",
  filterFacetCountOf: "count(*) over one LiveFacet range of the facet value's live keys",
  filterFacetCreatedAtAsc:
    "one LiveFacet range of the facet value's live keys, then each key tested by the other clauses below the LIMIT",
  filterFacetCreatedAtDesc:
    "one LiveFacet range of the facet value's live keys, then each key tested by the other clauses below the LIMIT",
  filterFacetIdentifierAsc:
    "one LiveFacet range of the facet value's live keys, then each key tested by the other clauses below the LIMIT",
  filterFacetIdentifierDesc:
    "one LiveFacet range of the facet value's live keys, then each key tested by the other clauses below the LIMIT",
  filterFacetTitleAsc:
    "one LiveFacet range of the facet value's live keys, then each key tested by the other clauses below the LIMIT",
  filterFacetTitleDesc:
    "one LiveFacet range of the facet value's live keys, then each key tested by the other clauses below the LIMIT",
  filterFacetUpdatedAtAsc:
    "one LiveFacet range of the facet value's live keys, then each key tested by the other clauses below the LIMIT",
  filterFacetUpdatedAtDesc:
    "one LiveFacet range of the facet value's live keys, then each key tested by the other clauses below the LIMIT",
  filterIdentifierAsc:
    "a walk of the kind's LiveEntry range in the page's order, each key tested by its clauses below the LIMIT",
  filterIdentifierDesc:
    "a walk of the kind's LiveEntry range in the page's order, each key tested by its clauses below the LIMIT",
  filterItemFacetCountOf: "count(*) over one range of the items' facet value's live keys",
  filterItemFacetCreatedAtAsc:
    "one range of the items' facet value's live keys, then each key tested by the other clauses below the LIMIT",
  filterItemFacetCreatedAtDesc:
    "one range of the items' facet value's live keys, then each key tested by the other clauses below the LIMIT",
  filterItemFacetIdentifierAsc:
    "one range of the items' facet value's live keys, then each key tested by the other clauses below the LIMIT",
  filterItemFacetIdentifierDesc:
    "one range of the items' facet value's live keys, then each key tested by the other clauses below the LIMIT",
  filterItemFacetTitleAsc:
    "one range of the items' facet value's live keys, then each key tested by the other clauses below the LIMIT",
  filterItemFacetTitleDesc:
    "one range of the items' facet value's live keys, then each key tested by the other clauses below the LIMIT",
  filterItemFacetUpdatedAtAsc:
    "one range of the items' facet value's live keys, then each key tested by the other clauses below the LIMIT",
  filterItemFacetUpdatedAtDesc:
    "one range of the items' facet value's live keys, then each key tested by the other clauses below the LIMIT",
  filterMetaPatternCountOf:
    "count(*) over one MetadataString (kind, depth, path, …) range a clause row, each string tested by its pattern and joined to its key's LiveEntry row at its metadataSeq, the other clauses per key",
  filterMetaPatternCreatedAtAsc:
    "one MetadataString (kind, depth, path, …) range a clause row, each string tested by its pattern and joined to its key's LiveEntry row at its metadataSeq, a sort of the keys, and the other clauses per key",
  filterMetaPatternCreatedAtDesc:
    "one MetadataString (kind, depth, path, …) range a clause row, each string tested by its pattern and joined to its key's LiveEntry row at its metadataSeq, a sort of the keys, and the other clauses per key",
  filterMetaPatternIdentifierAsc:
    "one MetadataString (kind, depth, path, …) range a clause row, each string tested by its pattern and joined to its key's LiveEntry row at its metadataSeq, a sort of the keys, and the other clauses per key",
  filterMetaPatternIdentifierDesc:
    "one MetadataString (kind, depth, path, …) range a clause row, each string tested by its pattern and joined to its key's LiveEntry row at its metadataSeq, a sort of the keys, and the other clauses per key",
  filterMetaPatternTitleAsc:
    "one MetadataString (kind, depth, path, …) range a clause row, each string tested by its pattern and joined to its key's LiveEntry row at its metadataSeq, a sort of the keys, and the other clauses per key",
  filterMetaPatternTitleDesc:
    "one MetadataString (kind, depth, path, …) range a clause row, each string tested by its pattern and joined to its key's LiveEntry row at its metadataSeq, a sort of the keys, and the other clauses per key",
  filterMetaPatternUpdatedAtAsc:
    "one MetadataString (kind, depth, path, …) range a clause row, each string tested by its pattern and joined to its key's LiveEntry row at its metadataSeq, a sort of the keys, and the other clauses per key",
  filterMetaPatternUpdatedAtDesc:
    "one MetadataString (kind, depth, path, …) range a clause row, each string tested by its pattern and joined to its key's LiveEntry row at its metadataSeq, a sort of the keys, and the other clauses per key",
  filterMetadataCountOf:
    "count(*) over one MetadataString (kind, depth, path, value_digest) range of the value's strings of every change, the other clauses per key",
  filterMetadataCreatedAtAsc:
    "one MetadataString (kind, depth, path, value_digest) range of the value's strings of every change, each joined to its key's LiveEntry row at its metadataSeq, a sort, and the other clauses per key",
  filterMetadataCreatedAtDesc:
    "one MetadataString (kind, depth, path, value_digest) range of the value's strings of every change, each joined to its key's LiveEntry row at its metadataSeq, a sort, and the other clauses per key",
  filterMetadataIdentifierAsc:
    "one MetadataString (kind, depth, path, value_digest) range of the value's strings of every change, each joined to its key's LiveEntry row at its metadataSeq, a sort, and the other clauses per key",
  filterMetadataIdentifierDesc:
    "one MetadataString (kind, depth, path, value_digest) range of the value's strings of every change, each joined to its key's LiveEntry row at its metadataSeq, a sort, and the other clauses per key",
  filterMetadataTitleAsc:
    "one MetadataString (kind, depth, path, value_digest) range of the value's strings of every change, each joined to its key's LiveEntry row at its metadataSeq, a sort, and the other clauses per key",
  filterMetadataTitleDesc:
    "one MetadataString (kind, depth, path, value_digest) range of the value's strings of every change, each joined to its key's LiveEntry row at its metadataSeq, a sort, and the other clauses per key",
  filterMetadataUpdatedAtAsc:
    "one MetadataString (kind, depth, path, value_digest) range of the value's strings of every change, each joined to its key's LiveEntry row at its metadataSeq, a sort, and the other clauses per key",
  filterMetadataUpdatedAtDesc:
    "one MetadataString (kind, depth, path, value_digest) range of the value's strings of every change, each joined to its key's LiveEntry row at its metadataSeq, a sort, and the other clauses per key",
  filterOwnerCountOf: "count(*) over one LiveOwner range of the owner's live keys",
  filterOwnerCreatedAtAsc:
    "one LiveOwner range of the owner's live keys, then each key tested by the other clauses below the LIMIT",
  filterOwnerCreatedAtDesc:
    "one LiveOwner range of the owner's live keys, then each key tested by the other clauses below the LIMIT",
  filterOwnerIdentifierAsc:
    "one LiveOwner range of the owner's live keys, then each key tested by the other clauses below the LIMIT",
  filterOwnerIdentifierDesc:
    "one LiveOwner range of the owner's live keys, then each key tested by the other clauses below the LIMIT",
  filterOwnerSinceCountOf:
    "count(*) over one LiveOwner (kind, owner, owner_digest, updated_at) range of the owner's window, the other clauses per key",
  filterOwnerSinceCreatedAtAsc:
    "one LiveOwner (kind, owner, owner_digest, updated_at) range of the owner's window, a sort of its w rows, and the other clauses per key",
  filterOwnerSinceCreatedAtDesc:
    "one LiveOwner (kind, owner, owner_digest, updated_at) range of the owner's window, a sort of its w rows, and the other clauses per key",
  filterOwnerSinceIdentifierAsc:
    "one LiveOwner (kind, owner, owner_digest, updated_at) range of the owner's window, a sort of its w rows, and the other clauses per key",
  filterOwnerSinceIdentifierDesc:
    "one LiveOwner (kind, owner, owner_digest, updated_at) range of the owner's window, a sort of its w rows, and the other clauses per key",
  filterOwnerSinceTitleAsc:
    "one LiveOwner (kind, owner, owner_digest, updated_at) range of the owner's window, a sort of its w rows, and the other clauses per key",
  filterOwnerSinceTitleDesc:
    "one LiveOwner (kind, owner, owner_digest, updated_at) range of the owner's window, a sort of its w rows, and the other clauses per key",
  filterOwnerTitleAsc:
    "one LiveOwner range of the owner's live keys, then each key tested by the other clauses below the LIMIT",
  filterOwnerTitleDesc:
    "one LiveOwner range of the owner's live keys, then each key tested by the other clauses below the LIMIT",
  filterOwnerUpdatedAtAsc:
    "one LiveOwner range of the owner's live keys, then each key tested by the other clauses below the LIMIT",
  filterOwnerUpdatedAtDesc:
    "one LiveOwner range of the owner's live keys, then each key tested by the other clauses below the LIMIT",
  filterPromptCountOf:
    "count(*) over one pass of VersionPrompt's (kind, identifier) range for the term, each match probed in LiveEntry by its key at its version, the other clauses per key",
  filterPromptCreatedAtAsc:
    "one pass of VersionPrompt's (kind, identifier) range for the term, each match probed in LiveEntry by its key at its version, a sort of the m matches, and the other clauses per key",
  filterPromptCreatedAtDesc:
    "one pass of VersionPrompt's (kind, identifier) range for the term, each match probed in LiveEntry by its key at its version, a sort of the m matches, and the other clauses per key",
  filterPromptIdentifierAsc:
    "one pass of VersionPrompt's (kind, identifier) range for the term, each match probed in LiveEntry by its key at its version, a sort of the m matches, and the other clauses per key",
  filterPromptIdentifierDesc:
    "one pass of VersionPrompt's (kind, identifier) range for the term, each match probed in LiveEntry by its key at its version, a sort of the m matches, and the other clauses per key",
  filterPromptTitleAsc:
    "one pass of VersionPrompt's (kind, identifier) range for the term, each match probed in LiveEntry by its key at its version, a sort of the m matches, and the other clauses per key",
  filterPromptTitleDesc:
    "one pass of VersionPrompt's (kind, identifier) range for the term, each match probed in LiveEntry by its key at its version, a sort of the m matches, and the other clauses per key",
  filterPromptUpdatedAtAsc:
    "one pass of VersionPrompt's (kind, identifier) range for the term, each match probed in LiveEntry by its key at its version, a sort of the m matches, and the other clauses per key",
  filterPromptUpdatedAtDesc:
    "one pass of VersionPrompt's (kind, identifier) range for the term, each match probed in LiveEntry by its key at its version, a sort of the m matches, and the other clauses per key",
  filterTitleAsc:
    "a walk of the kind's LiveEntry range in the page's order, each key tested by its clauses below the LIMIT",
  filterTitleDesc:
    "a walk of the kind's LiveEntry range in the page's order, each key tested by its clauses below the LIMIT",
  filterTitledCountOf:
    "count(*) over one equality range of LiveEntry (kind, title_order), every key the title holds",
  filterTitledCreatedAtAsc:
    "one equality range of LiveEntry (kind, title_order) of the title's live keys, then a Sort of every key the title holds for any other order",
  filterTitledCreatedAtDesc:
    "one equality range of LiveEntry (kind, title_order) of the title's live keys, then a Sort of every key the title holds for any other order",
  filterTitledIdentifierAsc:
    "one equality range of LiveEntry (kind, title_order) of the title's live keys, then a Sort of every key the title holds for any other order",
  filterTitledIdentifierDesc:
    "one equality range of LiveEntry (kind, title_order) of the title's live keys, then a Sort of every key the title holds for any other order",
  filterTitledTitleAsc:
    "one equality range of LiveEntry (kind, title_order) of the title's live keys, then a Sort of every key the title holds for any other order",
  filterTitledTitleDesc:
    "one equality range of LiveEntry (kind, title_order) of the title's live keys, then a Sort of every key the title holds for any other order",
  filterTitledUpdatedAtAsc:
    "one equality range of LiveEntry (kind, title_order) of the title's live keys, then a Sort of every key the title holds for any other order",
  filterTitledUpdatedAtDesc:
    "one equality range of LiveEntry (kind, title_order) of the title's live keys, then a Sort of every key the title holds for any other order",
  filterUpdatedAtAsc:
    "a walk of the kind's LiveEntry range in the page's order, each key tested by its clauses below the LIMIT",
  filterUpdatedAtDesc:
    "a walk of the kind's LiveEntry range in the page's order, each key tested by its clauses below the LIMIT",
  filterUpdatedInCountOf:
    "count(*) over one LiveEntry (kind, updated_at, …) range of the window's live keys, the other clauses per key",
  filterUpdatedInCreatedAtAsc:
    "one LiveEntry (kind, updated_at, …) range of the window's live keys, a sort of its w rows unless in the range's own order, and the other clauses per key",
  filterUpdatedInCreatedAtDesc:
    "one LiveEntry (kind, updated_at, …) range of the window's live keys, a sort of its w rows unless in the range's own order, and the other clauses per key",
  filterUpdatedInIdentifierAsc:
    "one LiveEntry (kind, updated_at, …) range of the window's live keys, a sort of its w rows unless in the range's own order, and the other clauses per key",
  filterUpdatedInIdentifierDesc:
    "one LiveEntry (kind, updated_at, …) range of the window's live keys, a sort of its w rows unless in the range's own order, and the other clauses per key",
  filterUpdatedInTitleAsc:
    "one LiveEntry (kind, updated_at, …) range of the window's live keys, a sort of its w rows unless in the range's own order, and the other clauses per key",
  filterUpdatedInTitleDesc:
    "one LiveEntry (kind, updated_at, …) range of the window's live keys, a sort of its w rows unless in the range's own order, and the other clauses per key",
  filterUpdatedInUpdatedAtAsc:
    "one LiveEntry (kind, updated_at, …) range of the window's live keys, a sort of its w rows unless in the range's own order, and the other clauses per key",
  filterUpdatedInUpdatedAtDesc:
    "one LiveEntry (kind, updated_at, …) range of the window's live keys, a sort of its w rows unless in the range's own order, and the other clauses per key",
  liveCountOf: "count(*) over the kind's whole range of LiveEntry (kind, identifier, at)",
  patternCountOf:
    "count(*) over a residual regex test (~*) of each key of the kind's LiveEntry range",
  patternCreatedAtAsc:
    "a residual regex test (~*) of each key of the kind's LiveEntry range, below the LIMIT",
  patternCreatedAtDesc:
    "a residual regex test (~*) of each key of the kind's LiveEntry range, below the LIMIT",
  patternIdentifierAsc:
    "a residual regex test (~*) of each key of the kind's LiveEntry range, below the LIMIT",
  patternIdentifierDesc:
    "a residual regex test (~*) of each key of the kind's LiveEntry range, below the LIMIT",
  patternTitleAsc:
    "a residual regex test (~*) of each key of the kind's LiveEntry range, below the LIMIT",
  patternTitleDesc:
    "a residual regex test (~*) of each key of the kind's LiveEntry range, below the LIMIT",
  patternUpdatedAtAsc:
    "a residual regex test (~*) of each key of the kind's LiveEntry range, below the LIMIT",
  patternUpdatedAtDesc:
    "a residual regex test (~*) of each key of the kind's LiveEntry range, below the LIMIT",
  rangeCreatedAtCountOf: "count(*) over the range's every key of LiveEntry's createdAt index",
  rangeIdentifierCountOf: "count(*) over the range's every key of LiveEntry's identifier index",
  rangeTitleCountOf: "count(*) over the range's every key of LiveEntry's title index",
  rangeUpdatedAtCountOf: "count(*) over the range's every key of LiveEntry's updatedAt index",
  searchCountOf:
    "count(*) over a residual substring test (strpos) of each key of the kind's LiveEntry range",
  searchCreatedAtAsc:
    "a residual substring test (strpos) of each key of the kind's LiveEntry range, below the LIMIT",
  searchCreatedAtDesc:
    "a residual substring test (strpos) of each key of the kind's LiveEntry range, below the LIMIT",
  searchIdentifierAsc:
    "a residual substring test (strpos) of each key of the kind's LiveEntry range, below the LIMIT",
  searchIdentifierDesc:
    "a residual substring test (strpos) of each key of the kind's LiveEntry range, below the LIMIT",
  searchTitleAsc:
    "a residual substring test (strpos) of each key of the kind's LiveEntry range, below the LIMIT",
  searchTitleDesc:
    "a residual substring test (strpos) of each key of the kind's LiveEntry range, below the LIMIT",
  searchUpdatedAtAsc:
    "a residual substring test (strpos) of each key of the kind's LiveEntry range, below the LIMIT",
  searchUpdatedAtDesc:
    "a residual substring test (strpos) of each key of the kind's LiveEntry range, below the LIMIT",
  updatedWindowIdentifierAsc:
    "a walk of LiveEntry (kind, identifier, at) with the updatedAt window a residual test below the LIMIT, about the kind's live keys for a narrow window",
  updatedWindowIdentifierDesc:
    "a walk of LiveEntry (kind, identifier, at) with the updatedAt window a residual test below the LIMIT, about the kind's live keys for a narrow window",
};

describe("the read logins' bounds", () => {
  it("serves on the reader only members whose input bounds their cost, and each other on scan", () => {
    const reader = Object.keys(readerMembers);
    assertThat(reader, setOf(Object.keys(readerBounds)));
    assertThat(Object.keys(scanMembers), setOf(Object.keys(scanBounds)));
    assertThat(
      reader.filter((member) => member in scanBounds),
      setOf<string>([]),
    );
  });
});

/**
 * The name of a grizzle role, where a value is one: a role is built as `{ kind: "role", name }`.
 *
 * @param value - An export of `#qti-history/logins.ts`.
 * @returns The role's name, or none.
 */
const roleNameOf = (value: unknown): readonly string[] =>
  typeof value === "object" &&
  value !== null &&
  "kind" in value &&
  value.kind === "role" &&
  "name" in value &&
  typeof value.name === "string"
    ? [value.name]
    : [];

describe("logins", () => {
  it("installs a login of every role #qti-history/logins.ts declares, the array metis's budget counts", () => {
    assertThat(
      logins.flatMap((login) => Object.keys(login.roles)),
      setOf(Object.values(timebackLogins).flatMap(roleNameOf)),
    );
    assert.include(
      logins.map((login) => login.name),
      "scan_app",
    );
  });
});
