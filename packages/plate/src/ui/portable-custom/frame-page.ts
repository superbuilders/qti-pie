/**
 * The frame page of a Portable Custom Interaction (Q-16): the one document every PCI's sandboxed
 * frame loads, which a host serves at a URL of its own (the `loader` of its `pci` facts,
 * `PciHostFacts` in `#plate/pci/host.ts`), with the response headers {@link framePage} gives. The
 * page holds no item's data: the island sends the PCI's content and routes once the frame has
 * booted (`#plate/ui/portable-custom/protocol.ts`), so one static page serves every PCI and a host
 * may cache it by its whole URL: the island loads it with its digest as the `digest` query
 * parameter, which the host ignores in serving it and a cache keys on, so a new island never gets
 * an old page from a cache. The entry gives the island's acknowledgment of each height the frame
 * posts too, {@link landHeight} (`#plate/ui/portable-custom/landing.ts`), which plate's island runs
 * and a page that stands in for the island in a test writes into its own script, so no island
 * acknowledges otherwise than plate's.
 *
 * Its one script is the frame boot (`#plate/ui/portable-custom/frame-boot.ts`), inline, allowed by
 * its SHA-256 hash in the page's own content-security policy, with `'strict-dynamic'`, so the
 * module scripts the boot adds run, wherever their routes point, while no other inline script,
 * event-handler attribute or `javascript:` URL does: the markup the island sends is written with
 * `innerHTML`, and nothing in it runs. `script-src` carries no `'unsafe-inline'`. The policy's own
 * `sandbox allow-scripts` keeps the page's origin opaque even when it is opened outside a frame,
 * so it never runs as the host's origin, and its `frame-ancestors` lets only the pages the host
 * names frame it: the host states them each time it serves the page ({@link FramePage}'s
 * `headersFor`), its own origin (`'self'`) or an https origin ({@link frameAncestorOf}), since
 * the directive holds every ancestor of the frame, and a player page framed by another origin (an
 * MCP App's sandbox under its chat host, a learning platform) has ancestors plate cannot know.
 *
 * The page knows its own digest, the SHA-256 of its HTML as this build writes it, its digest
 * written empty ({@link framePage} computes it beside the policy's hash of the boot), which the
 * host hands the island beside the page's URL (`PciHostFacts` in `#plate/pci/host.ts`) and the
 * island loads the page under and sends in its `load`: a boot refuses a `load` with another digest,
 * or none, by the closed cause `stale`, so a tab open across a deploy that changed the page fails
 * by name and asks the child to reload, never runs a protocol it half speaks. The boot's call and
 * the digest follow the one rule, `frameScriptOf` and `frameDigestOf` in
 * `#plate/ui/portable-custom/frame-boot.ts`, which this page and a host's own page (AlphaTest's
 * player writes its frame page as a `data:` URL) both use: `frameDigestOf` is the digest's
 * (`FrameDigest`) one maker, so no host writes the boot without its digest or hands an island one
 * of another rule.
 *
 * The boot fetches every module script in CORS mode (`crossOrigin = "anonymous"`), so an error a
 * module throws reaches the frame with its message, file and line rather than masked: a host
 * serves its module files with `Access-Control-Allow-Origin: *`, the frame's origin being opaque,
 * and a module served without it fails to load, by name.
 *
 * What a PCI may fetch is held to `https:` (and `data:` and `blob:` URLs for images, media and
 * fonts): its stylesheets, images, media, fonts and its own requests. Its inline styles apply:
 * `style-src` allows `'unsafe-inline'`, in this page alone, so a `style` element or a `style`
 * attribute that the PCI or its markup writes styles it, as PCIs commonly style themselves. That is
 * safe here because the frame's origin is opaque (the sandbox never allows `allow-same-origin`):
 * an inline style styles the frame's own document and reaches nothing of the host's.
 *
 * The page supports both colour schemes, `color-scheme` `light dark` in its `meta`, so it takes the
 * scheme of the frame that holds it: "In embedded documents (such as an iframe or an SVG img), the
 * embedding element's element color scheme is used as the embedded document's preferred color
 * scheme (treated as a normal color scheme preference), rather than the user's preference" (CSS
 * Color Adjustment 1, Editor's Draft, section 2.1). So a PCI's `prefers-color-scheme` reads the
 * host's scheme, its text defaults to that scheme's, and the page's canvas stays transparent over
 * the frame's own surface. A page that named no scheme would be light alone, and in a dark host
 * "the UA must use an opaque canvas of the Canvas color appropriate to the embedded document's used
 * color scheme" where the two schemes differ (section 2.2 of the Candidate Recommendation): a white
 * page in a dark one.
 *
 * @module
 * @see https://www.w3.org/TR/CSP3/#strict-dynamic-usage
 * @see https://www.w3.org/TR/CSP3/#directive-style-src
 * @see https://www.w3.org/TR/CSP3/#directive-sandbox
 * @see https://html.spec.whatwg.org/multipage/iframe-embed-object.html#attr-iframe-sandbox
 * @see https://drafts.csswg.org/css-color-adjust-1/#color-scheme-page
 * @see https://www.w3.org/TR/css-color-adjust-1/#color-scheme-effect
 * @see https://html.spec.whatwg.org/multipage/semantics.html#meta-color-scheme
 */
import { regex } from "arkregex";
import { Brand, Data, Effect, Option } from "effect";
import type { Array as Arr } from "effect";
import { Digest } from "effect/crypto";
import { Base64 } from "effect/encoding";
import { frameDigestHexOf, frameScriptOf } from "#plate/ui/portable-custom/frame-boot.ts";
import type { FrameDigest } from "#plate/ui/portable-custom/protocol.ts";

export type { FrameDigest } from "#plate/ui/portable-custom/protocol.ts";

/**
 * The brand's constructor: the brand is in the type alone, and `frameDigestOf` is its one caller.
 */
const frameDigest = Brand.nominal<FrameDigest>();

/**
 * The bytes of a SHA-256 digest: 256 bits.
 *
 * @see https://csrc.nist.gov/pubs/fips/180-4/upd1/final
 */
const sha256Bytes = 32;

/**
 * A host handed {@link frameDigestOf} bytes that are no SHA-256 digest, which is 32 bytes: the
 * digest of another algorithm, or a slice of one. A host's defect, thrown at its call.
 */
export class FrameDigestLength extends Data.TaggedError("FrameDigestLength")<{
  /**
   * The bytes it was handed.
   */
  readonly bytes: number;
}> {
  /**
   * How many bytes, and what to hand instead.
   */
  override get message(): string {
    return `frameDigestOf was handed ${String(this.bytes)} bytes, and a SHA-256 digest is ${String(sha256Bytes)}: hand it the SHA-256 of the frame page's HTML, its own digest written empty.`;
  }
}

/**
 * Give a frame page's digest, the one rule every host's page and the island it hands it to follow:
 * the SHA-256 of the page's HTML with its boot written by `frameScriptOf("")`, in lowercase
 * hexadecimal as `frameDigestHexOf` writes it (the boot's, import-free, so a host that cannot load
 * `effect` follows the same text), branded. The host computes the SHA-256 with the digest it has
 * (plate's `framePage` with the host's `Digest` service, a page in a browser with `crypto.subtle`),
 * and this is the one maker of a {@link FrameDigest}, so no host hands the island a digest of
 * another shape.
 *
 * @param sha256 The SHA-256 of the page's HTML, its own digest written empty.
 * @returns The digest.
 * @throws {FrameDigestLength} When the bytes are not 32, so no SHA-256.
 */
export const frameDigestOf = (sha256: Uint8Array): FrameDigest => {
  if (sha256.length !== sha256Bytes) {
    throw new FrameDigestLength({ bytes: sha256.length });
  }

  return frameDigest(frameDigestHexOf(sha256));
};

export { landHeight } from "#plate/ui/portable-custom/landing.ts";

/**
 * A page a host lets frame the PCI frame page, as its content-security policy's `frame-ancestors`
 * writes it: the host's own origin, `'self'` ({@link selfAncestor}), or an https origin
 * ({@link frameAncestorOf}), and nothing wider, no scheme alone and no wildcard.
 *
 * @see https://www.w3.org/TR/CSP3/#directive-frame-ancestors
 */
export type FrameAncestor = Brand.Branded<string, "FrameAncestor">;

/**
 * The brand's constructor, for {@link selfAncestor} and {@link frameAncestorOf} alone.
 */
const frameAncestor = Brand.nominal<FrameAncestor>();

/**
 * The host's own origin as a frame ancestor: the page that serves the frame page may frame it.
 */
export const selfAncestor: FrameAncestor = frameAncestor("'self'");

/**
 * A host a content-security policy's host source names one host by, as the URL standard writes it
 * parsed: dot-separated labels of ASCII letters, digits and hyphens (CSP3's `host-char`), so no
 * wildcard, no `;` or `,` that would end a directive or a policy, and no IP literal. An
 * internationalized name is written in its ASCII form, which this admits.
 *
 * @see https://www.w3.org/TR/CSP3/#grammardef-host-part
 */
const sourceHost = regex("^[a-z0-9-]+(?:\\.[a-z0-9-]+)*$", "u");

/**
 * Give the origin of a URL as a frame ancestor, where it is an https URL whose host names one host:
 * its scheme, host and port, whatever path it names. The text is parsed here, so no object shaped
 * like a URL stands in for one.
 *
 * @param href The URL of a page that frames the player, or of its origin, as text.
 * @returns The ancestor; none for text that is no URL, a URL that is not https, or a host no host
 *   source names alone, a wildcard (`https://*`, which the URL standard parses as a host) among
 *   them.
 */
export const frameAncestorOf = (href: string): Option.Option<FrameAncestor> =>
  Option.fromNullishOr(URL.parse(href)).pipe(
    Option.filter((url) => url.protocol === "https:" && sourceHost.test(url.hostname)),
    Option.map((url) => frameAncestor(url.origin)),
  );

/**
 * The frame page as a host serves it: its HTML, and the response headers it is served with, the
 * content-security policy among them.
 */
export interface FramePage {
  /**
   * The page's digest ({@link FrameDigest}), which the host hands the island beside the page's URL,
   * and which its
   * boot holds and the island's `load` must carry.
   */
  readonly digest: FrameDigest;
  /**
   * The response headers, by name, each to be sent as written, for the pages that may frame it: the
   * content type, the content-security policy that allows the boot by its hash and lets only those
   * pages frame the page, `X-Content-Type-Options: nosniff` and `Referrer-Policy: no-referrer`, so
   * no module request names the page that framed it.
   *
   * @param ancestors Every page that may stand above the frame page, as the host knows them: each
   *   ancestor the frame has must be one, the player page and every page that frames it.
   * @returns The headers.
   */
  readonly headersFor: (
    ancestors: Arr.NonEmptyReadonlyArray<FrameAncestor>,
  ) => Readonly<Record<string, string>>;
  /**
   * The page's HTML: a document whose body holds only the boot, as one inline script.
   */
  readonly html: string;
}

/**
 * Write the frame page's content-security policy, with the boot's hash as its one script source and
 * the host's ancestors as the pages that may frame it.
 *
 * @param hash The SHA-256 of the boot's text, in base64.
 * @param ancestors The pages that may frame it.
 * @returns The policy, its directives separated by `; `.
 */
const policyOf = (hash: string, ancestors: Arr.NonEmptyReadonlyArray<FrameAncestor>): string =>
  [
    "default-src 'none'",
    `script-src 'sha256-${hash}' 'strict-dynamic'`,
    "style-src https: 'unsafe-inline'",
    "img-src https: data: blob:",
    "media-src https: data: blob:",
    "font-src https: data:",
    "connect-src https:",
    "base-uri 'none'",
    "form-action 'none'",
    `frame-ancestors ${ancestors.join(" ")}`,
    "sandbox allow-scripts",
  ].join("; ");

/**
 * Write the frame page's HTML, its boot the inline script at the end of its body, where the boot
 * finds the body it writes the PCI's `dom` into. Its colour schemes are a `meta`, which the page
 * reads before any stylesheet a PCI loads, "to aid user agents in rendering the page background
 * with the desired color scheme immediately (rather than waiting for all CSS in the page to load)".
 * It holds no stylesheet of its own: the boot puts its pins of the root's and the body's geometry
 * first in the head before any PCI code runs (`pinSheet` in
 * `#plate/ui/portable-custom/frame-boot.ts`), which the page's policy allows: its `style-src`
 * carries `'unsafe-inline'`.
 *
 * @param script The boot's text.
 * @returns The page's HTML.
 */
const htmlOf = (script: string): string =>
  `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light dark"><title></title></head><body><script>${script}</script></body></html>`;

/**
 * Give the frame page a host serves for every Portable Custom Interaction, at the URL it names as
 * the `loader` of its `pci` facts: the HTML, and the headers to serve it with. The page is the
 * same on every call, so a host may cache it by its whole URL, query included, and serves it to any
 * request, whatever its query: it holds nothing of
 * an item or a candidate.
 *
 * @example
 *   const page = yield * framePage;
 *   return new Response(page.html, { headers: page.headersFor([selfAncestor]) });
 *
 * @returns The page, its policy allowing the boot by the boot's SHA-256, and its digest, the
 *   SHA-256 of its HTML with its own digest written empty, both of which the host's `Digest`
 *   service computes (`Digest.layerWebCrypto` from `effect/crypto`).
 */
export const framePage: Effect.Effect<FramePage, never, Digest.Digest> = Effect.gen(
  function* writeFramePage() {
    const digests = yield* Digest.Digest;
    const unsigned = yield* digests.digest(
      Digest.sha256,
      new TextEncoder().encode(htmlOf(frameScriptOf(""))),
    );
    const digest = frameDigestOf(unsigned);
    const script = frameScriptOf(digest);
    const hash = Base64.encode(
      yield* digests.digest(Digest.sha256, new TextEncoder().encode(script)),
    );

    return {
      digest,
      headersFor: (ancestors) => ({
        "Content-Security-Policy": policyOf(hash, ancestors),
        "Content-Type": "text/html; charset=utf-8",
        "Referrer-Policy": "no-referrer",
        "X-Content-Type-Options": "nosniff",
      }),
      html: htmlOf(script),
    };
  },
);
