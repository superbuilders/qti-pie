/**
 * The writer's updates carry a version's texts only beside the package admission built. A program
 * whose input names a relation of a version's texts or media ({@link versionFacts},
 * {@link mediaFileFacts}, but the owner, metadata and tools facts a change states of its key) also
 * names every relation of pantry's package insert
 * ({@link insertStimulus}, the relations every document root's publish shares), so it is one of
 * the `<step><Kind>Published` programs, and a continued publish takes no standing, so its change is
 * live; the withdrawal and the test's metadata write take keys of
 * a stored change and metadata facts alone. Oracle: the programs' own parameter records, searched
 * over every writer update, and the compiler, each negative a `@ts-expect-error` tsc refuses where
 * no error follows it.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { insertStimulus, mediaFileFacts, versionFacts } from "#qti-history/writes-facts.schema.ts";
import {
  continueItemPublished,
  continueStimulusPublished,
  continueTestPublished,
  testMetadataWrite,
  withdrawWrite,
  writerUpdates,
} from "#qti-history/writes.schema.ts";

/**
 * Whether a fact is one a change states of its key rather than of a version: its owner, metadata
 * (with its facets and strings) or a test's tools, each held to the change's own pointer.
 *
 * @param name - The fact relation's name.
 * @returns Whether it is a key's fact.
 */
const isKeyFact = (name: string): boolean =>
  [
    "DocumentMetadata",
    "DocumentOwner",
    "MetadataFacet",
    "MetadataString",
    "TestTool",
    "TestTools",
  ].includes(name);

/**
 * The names of a version's text and media relations, each a parameter of the facts that state them.
 */
const contentParams = [
  ...Object.keys(versionFacts.params),
  ...Object.keys(mediaFileFacts.params),
].filter((name) => !isKeyFact(name));

/**
 * The names of the relations every publish of a package inserts.
 */
const packageParams = Object.keys(insertStimulus.params);

/**
 * Whether `a` and `b` are the same type, each assignable to the other with no `any` between.
 */
type Same<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;

/**
 * Holds a type-level fact: compiles only where `T` is `true`.
 *
 * @param fact - Any value; the check is its type's.
 */
const holds = <T extends true>(fact: T): T => fact;

describe("writerUpdates", () => {
  it("states a version's texts or media only beside the package's insert", () => {
    assert.isAbove(contentParams.length, 0);
    assert.isAbove(packageParams.length, 0);
    for (const program of writerUpdates) {
      const names = new Set(Object.keys(program.params));
      if (contentParams.some((name) => names.has(name))) {
        const missing = packageParams.filter((name) => !names.has(name));
        assert.deepStrictEqual(
          missing,
          [],
          `${program.name} states content without the package insert`,
        );
      }
    }
  });
});

describe("withdrawWrite", () => {
  it("takes the key and the change it read, nothing else", () => {
    holds<Same<keyof typeof withdrawWrite.params, "identifier" | "kind" | "read">>(true);
    // @ts-expect-error a withdrawal names no version: it serves the one the key already served
    assert.isUndefined(withdrawWrite.params.version);
    // @ts-expect-error a withdrawal states no body text
    assert.isUndefined(withdrawWrite.params.BodyContent);
    assert.sameMembers(Object.keys(withdrawWrite.params), ["identifier", "kind", "read"]);
  });
});

describe("testMetadataWrite", () => {
  it("takes a test's key, the change it read, its claim and metadata facts alone", () => {
    holds<
      Same<
        keyof typeof testMetadataWrite.params,
        | "DocumentMetadata"
        | "DocumentOwner"
        | "MetadataFacet"
        | "MetadataString"
        | "claims"
        | "identifier"
        | "read"
      >
    >(true);
    // @ts-expect-error a metadata write states no source bytes
    assert.isUndefined(testMetadataWrite.params.SourceBytes);
    // @ts-expect-error a metadata write states no version
    assert.isUndefined(testMetadataWrite.params.DocumentVersion);
    assert.notIncludeMembers(Object.keys(testMetadataWrite.params), [
      ...contentParams,
      "TestTool",
      "TestTools",
      "version",
    ]);
  });
});

describe("continue<Kind>Published", () => {
  it("takes no standing: a published version's change is live", () => {
    // @ts-expect-error a continued item publish states no standing
    assert.isUndefined(continueItemPublished.params.standing);
    // @ts-expect-error a continued stimulus publish states no standing
    assert.isUndefined(continueStimulusPublished.params.standing);
    // @ts-expect-error a continued test publish states no standing
    assert.isUndefined(continueTestPublished.params.standing);
    const continued = writerUpdates.filter((program) => program.name.startsWith("continue"));
    assert.lengthOf(continued, 3);
    for (const program of continued) {
      assert.notInclude(Object.keys(program.params), "standing", program.name);
    }
  });
});
