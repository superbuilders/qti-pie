/**
 * The messages between a Portable Custom Interaction's (Q-16) island and the frame page it runs
 * in, as this host speaks them: the frame protocol of `#plate/pci/frame-protocol.ts`, delivered to
 * a frame page the host serves at its own URL rather than written into a `srcdoc`, and typed so
 * that the two rules the trust rests on are the compiler's to hold.
 *
 * - **The nonce.** Every message carries the {@link FrameNonce} the island drew for that one frame.
 *   The frame learns it from its own URL's fragment, which the island writes into the frame's `src`
 *   and no request carries to a server, so the page can stay one static document for every PCI. A
 *   `FrameNonce` is made by `drawNonce` in `#plate/ui/portable-custom/host.ts` alone, and every
 *   message the island posts ({@link PageMessage}) types its nonce as one, so no message leaves the
 *   page with a nonce of another frame's or none.
 * - **The check.** The island acts on a frame's message only once it has passed the check, that
 *   `event.source` is that frame's `contentWindow` and its nonce is that frame's: a {@link Checked}
 *   message, which only the check in `#plate/ui/portable-custom/host.ts` makes, so no handler can
 *   be handed a message that skipped it.
 *
 * The frame's origin is opaque (`sandbox="allow-scripts"`, never `allow-same-origin`), so neither
 * side can name the other's origin, both post with the target origin `"*"`, and the nonce and the
 * source check are the whole of the trust.
 *
 * What travels beyond `#plate/pci/frame-protocol.ts`: the frame's content and routes in one
 * {@link PageLoad}, since a page at its own URL holds no item's data; and the response's value as
 * the configuration's `boundTo` ({@link BoundConfiguration}), so a PCI the child comes back to
 * shows the answer the response holds. Types only: the island and the frame boot both read this
 * module by `import type`, so it loads nothing.
 *
 * @module
 */
import type { Brand } from "effect";
import type {
  FrameToPage,
  PageComplete,
  PageInstantiate,
  PciFrameBoot,
  PciFrameConfiguration,
} from "#plate/pci/frame-protocol.ts";
import type { PciJson } from "#plate/pci/json.ts";

/**
 * The random string the island draws for one frame, `crypto.randomUUID()`'s text, which every
 * message between the two carries. The brand is in the type alone: `drawNonce`
 * (`#plate/ui/portable-custom/host.ts`) is the one maker, so a nonce cannot be written by hand.
 */
export type FrameNonce = Brand.Branded<string, "FrameNonce">;

/**
 * A message from the frame that passed the island's check: it came from the frame's own
 * `contentWindow` and carries the frame's nonce. The brand is in the type alone, and the check in
 * `#plate/ui/portable-custom/host.ts` is its one maker.
 *
 * @template M The message.
 */
export type Checked<M extends FrameToPage> = Brand.Branded<M, "FrameChecked">;

/**
 * The digest of the frame page a host serves: the SHA-256, in lowercase hexadecimal, of the page's
 * HTML as the host's build writes it (`framePage` in `#plate/ui/portable-custom/frame-page.ts`, or
 * a host's own page), its own digest written as the empty string. The page writes it into its boot,
 * the host hands it to the island beside the page's URL (`PciHostFacts` in `#plate/pci/host.ts`),
 * and the island loads the page under it and sends it in its `load`, which the boot holds to its
 * own. The brand is in the type alone, and `frameDigestOf`
 * (`#plate/ui/portable-custom/frame-boot.ts`) is its one maker: the one rule, which `framePage` and
 * every host's own page follow, the SHA-256 of the page's HTML with its boot written by
 * `frameScriptOf("")`, so no host can hand the island a digest of another rule.
 */
export type FrameDigest = Brand.Branded<string, "FrameDigest">;

/**
 * The frame's content, routes and language, which the island sends once the frame has booted: the
 * entry module's id when the PCI names one and the routes, absolute, as `PciFrameBoot` has them;
 * the PCI's markup as the HTML the server rendered, which becomes the children of the element the
 * PCI is handed as its `dom`; each HTML `template` of the markup as the HTML of its content, which
 * the frame writes as a `template` at the end of that element, inert until the PCI clones it; the
 * language and direction the interaction stands in, each empty when nothing names one; the frame
 * document's title, the frame's name; the island's device pixel ratio, as a
 * {@link PageLanded} carries it, for the frame's first posts; and the digest of the frame page the
 * host told the island it serves ({@link FrameDigest}), which the boot holds to its own.
 */
export interface PageLoad extends Omit<PciFrameBoot, "nonce"> {
  readonly digest: FrameDigest;
  readonly dir: string;
  readonly kind: "load";
  readonly lang: string;
  readonly markup: string;
  readonly nonce: FrameNonce;
  readonly ratio: number;
  readonly templates: readonly string[];
  readonly title: string;
}

/**
 * The island's acknowledgment of a height the frame posted, sent as the island applies it
 * (`landHeight` in `#plate/ui/portable-custom/landing.ts`, every island's one): the height it
 * applied; the frame element's height as the island measures it just before it applied it, and
 * just after, laid out, in the island's CSS pixels, with any zoom on the element and any
 * `min-height` or other rule of the host's page in it; and the island's `devicePixelRatio`, the
 * device's ratio times any browser zoom, from which the frame tells the zoom on its element from
 * its own resolution. A change of the island's ratio reaches the frame in the next acknowledgment,
 * so one post at most is made by a stale one. The post's echo is its {@link PageSettled}.
 */
export interface PageLanded {
  readonly from: number;
  readonly height: number;
  readonly kind: "landed";
  readonly nonce: FrameNonce;
  readonly pixels: number;
  readonly ratio: number;
}

/**
 * The configuration the island hands a PCI: `PciFrameConfiguration`, and `boundTo`, the value of
 * the response the PCI is bound to under its identifier, in the Appendix C JSON binding
 * (`toPciJson` in `#plate/pci/json.ts`), read from the texts the host's `<Responses>` holds when
 * the frame is instantiated. The template and context variables stay empty objects: the payload
 * node carries their identifiers alone.
 */
export interface BoundConfiguration extends PciFrameConfiguration {
  readonly boundTo: Readonly<Record<string, PciJson>>;
}

/**
 * The island's choice of factory, as `PageInstantiate`, with the response's value bound and the
 * frame's nonce.
 */
export interface PageBind extends Omit<PageInstantiate, "configuration" | "nonce"> {
  readonly configuration: BoundConfiguration;
  readonly nonce: FrameNonce;
}

/**
 * The island's request that the PCI complete, as `PageComplete`, with the frame's nonce.
 */
export interface PageClose extends Omit<PageComplete, "nonce"> {
  readonly nonce: FrameNonce;
}

/**
 * The island's word that a height the frame posted has taken effect: the frame element's laid-out
 * height in the first animation frame of the island's page that found it no nearer the height
 * written than the frame before, at rest or moved anywhere but toward the post, which every post
 * comes to (`landHeight`'s constraint in `#plate/ui/portable-custom/landing.ts`), whatever moved
 * it meanwhile, a CSS transition, a script's tween of the host's or a clamp, and that height, in
 * the island's CSS pixels. The frame takes its viewport where it stands then as the post's echo,
 * moved or not (`settledAt` in `#plate/ui/portable-custom/frame-boot.ts`).
 */
export interface PageSettled {
  readonly height: number;
  readonly kind: "settled";
  readonly nonce: FrameNonce;
  readonly pixels: number;
}

/**
 * Every message the island posts to its frame, in the order the island sends them: the frame's
 * content and routes, the factory chosen, an acknowledgment of each height the frame posts and
 * its word once that height has settled, and the request to complete before the frame goes.
 */
/**
 * A pointer's release or cancellation the page heard and the frame could not: one that happened
 * outside the frame, which a frame's pointer capture does not reach across the frame's edge. Its
 * place is given in the frame's own client coordinates, and the frame boot hands it to the element
 * of the frame holding that pointer's capture, if any, so a drag begun in the frame ends wherever
 * on the page it is let go.
 */
export interface PageRelease {
  readonly isPrimary: boolean;
  readonly kind: "release";
  readonly nonce: FrameNonce;
  readonly pointerId: number;
  readonly pointerType: string;
  readonly type: "pointercancel" | "pointerup";
  readonly x: number;
  readonly y: number;
}

export type PageMessage = PageBind | PageClose | PageLanded | PageLoad | PageRelease | PageSettled;
