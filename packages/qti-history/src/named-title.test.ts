/**
 * The title a version's XML names, as a `?version=N` read serves it (`namedOf` of
 * `#qti-history/publish.ts` over the source's read, `sentDocumentOf` of `#qti-history/sent.ts`),
 * against beyond-qti-2 9d08345's own `namedBy` over recorded stored sources
 * (`#qti-history/named-title.recorded.fixtures.ts`): where upstream read the source, its title byte
 * for byte; where upstream's parse refused it (its read answered 500), the title the conversion
 * read, as QTI-service ruled (2026-12-12), and never a title the parse made up.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect, Option } from "effect";
import { recordedNamed } from "#qti-history/named-title.recorded.fixtures.ts";
import { namedOf } from "#qti-history/publish.ts";
import { sentDocumentOf } from "#qti-history/sent.ts";

/**
 * A conversion's title no recorded source carries, so a case that reads it reads the conversion's.
 */
const converted = new TextEncoder().encode("the conversion's title");

describe("namedOf", () => {
  it.effect("names every recorded source's title as upstream's namedBy did", () =>
    Effect.gen(function* namesAsUpstream() {
      const read = recordedNamed.filter((one) => "title" in one.answer);
      const refused = recordedNamed.filter((one) => "refused" in one.answer);
      assert.isNotEmpty(read, "the sample holds sources upstream read");
      assert.isNotEmpty(refused, "and sources upstream's parse refused");
      for (const recorded of recordedNamed) {
        const { root } = yield* sentDocumentOf(new TextEncoder().encode(recorded.sent));
        const title = new TextDecoder().decode(namedOf(root, converted));
        if ("title" in recorded.answer) {
          assert.strictEqual(title, recorded.answer.title, recorded.sent);
          assert.isTrue(Option.isSome(root), `parsed as upstream did: ${recorded.sent}`);
        } else {
          assert.isTrue(Option.isNone(root), `refused as upstream did: ${recorded.sent}`);
          assert.strictEqual(title, "the conversion's title", recorded.sent);
        }
      }
    }),
  );
});
