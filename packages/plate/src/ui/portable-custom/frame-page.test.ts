/**
 * The frame page's digest, the one rule (`frameScriptOf` in
 * `#plate/ui/portable-custom/frame-boot.ts` and `frameDigestOf` in
 * `#plate/ui/portable-custom/frame-page.ts`), which `framePage` and a host's own page both follow.
 */
import { createHash } from "node:crypto";
import { Effect } from "effect";
import { Digest } from "effect/crypto";
import { Hex } from "effect/encoding";
import { assert, describe, it } from "vitest";
import { frameScriptOf } from "#plate/ui/portable-custom/frame-boot.ts";
import { frameDigestOf, framePage } from "#plate/ui/portable-custom/frame-page.ts";

describe("the frame page's digest", () => {
  it("is the SHA-256, in lowercase hexadecimal, of the page's HTML with its boot written by frameScriptOf(\"\"), the page's boot is frameScriptOf of it, and frameDigestOf writes it as Effect's Hex did", async () => {
    const page = await Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto)));
    const script = frameScriptOf(page.digest);

    assert.include(page.html, `<script>${script}</script>`);

    const unsigned = page.html.replace(script, frameScriptOf(""));
    const sha256 = new Uint8Array(createHash("sha256").update(unsigned).digest());

    assert.strictEqual(page.digest, createHash("sha256").update(unsigned).digest("hex"));
    assert.strictEqual(frameDigestOf(sha256), Hex.encode(sha256));
    assert.match(page.digest, /^[0-9a-f]{64}$/u);
  });
});
