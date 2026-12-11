/**
 * The media policy's inverse (`mediaTypeExtensions` of `#pantry/qti/media-type-extensions.ts`)
 * against the policy itself: every type the policy serves has one extension, which the policy
 * serves as that very type, so a converter that names a crawled file by its content type writes a
 * path admission types back to it; and every extension the policy holds names a type the inverse
 * covers.
 *
 * @module
 */
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import { assert, describe, it } from "@effect/vitest";
import { extensionMediaTypes } from "#pantry/qti/media-policy.ts";
import { mediaTypeExtensions } from "#pantry/qti/media-type-extensions.ts";

describe("mediaTypeExtensions", () => {
  it("names, for every served type, an extension the policy serves as that type", () => {
    for (const [type, extension] of Object.entries(mediaTypeExtensions)) {
      assert.strictEqual(extensionMediaTypes[extension], type, type);
    }
  });

  it("covers every type the policy serves, and no other", () => {
    assertThat(
      [...new Set(Object.values(extensionMediaTypes))],
      setOf(Object.keys(mediaTypeExtensions)),
    );
  });
});
