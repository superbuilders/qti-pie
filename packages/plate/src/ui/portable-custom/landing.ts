/**
 * The island's acknowledgment of a height its PCI's frame posted (`PageLanded` and `PageSettled` of
 * `#plate/ui/portable-custom/protocol.ts`), as one function, {@link landHeight}: plate's island
 * runs it (`hostFrame` in `#plate/ui/portable-custom/host.ts`), and a page that stands in for the
 * island in a test writes its source text into its own script, so every island acknowledges as
 * plate's does.
 *
 * **Why one function.** A test's page takes `landHeight`'s source text,
 * `Function.prototype.toString`'s, as the frame page takes the frame boot's
 * (`#plate/ui/portable-custom/frame-page.ts`), so the function reaches nothing outside itself but
 * the page's globals, and this module imports types alone.
 *
 * @module
 * @see https://html.spec.whatwg.org/multipage/imagebitmap-and-animations.html#animation-frames
 */
import type { PageLanded, PageSettled } from "#plate/ui/portable-custom/protocol.ts";

/**
 * Apply a height the frame posted and acknowledge it twice: measure the frame element's height,
 * write the height the island gives it, and tell the frame the element's height before and after,
 * laid out, with the page's device pixel ratio (`landed`); then read the element's laid-out height
 * in each animation frame of the page, and once a frame finds its used height no nearer the height
 * written than the frame before did, tell the frame the post has settled at it (`settled`),
 * whatever moved the element meanwhile: a CSS transition, a host's script tweening its height frame
 * by frame, a clamp, or nothing.
 *
 * @param frame The frame element.
 * @param pixels The height the frame posted.
 * @param written The height the island writes as the element's `height`: the post, whole, or what
 *   a host's own rule makes of it.
 * @param tell Send the frame a message, which the caller gives the frame's nonce.
 * @constraint The settled height is read, never awaited: an animation may run for ever and its
 *   `finished` never settle, and an infinite `outline-color` pulse on the frame element held an
 *   acknowledgment that waited for every animation's end back for good, the frame at its first
 *   post (CLEAN i7″ and RED i7″, Chrome 158); and a host's script that tweens the element's height
 *   in `requestAnimationFrame`, as GSAP and react-spring do, runs no animation the page can see,
 *   and each of its steps read after an acknowledgment at the apply as the host's own resize ran
 *   the frame to 6,592,961 px in 9 s (RED i7″, TR4). An animation that moves no box holds nothing:
 *   only the height is read.
 * @constraint Two equal frames are the least that tells a height at rest from one moving, and they
 *   settle early only where a motion moves the element by less than the layout unit, 1/64 px, over
 *   a frame: at an ease-in's first frames. The frame then takes its viewport where it stands as the
 *   echo, judged short of the post, and the motion's later steps are the host's own moves, which post nothing, until its rest at the post is judged as the post's echo once more (`rejudged` in `#plate/ui/portable-custom/frame-boot.ts`), so an early settle costs posts the content's own changes would, never a run. A tween that rests between steps, 100 ms apart, settles each post at its first step (RED i7‴'s step-tween host), and is followed so too.
 * @constraint Every post settles, whatever moves the element: the wait lasts only while each
 *   frame brings the element's used height nearer the height written, or, in its first passage
 *   past the height written from the side it started on, takes it farther past than the frame
 *   before and less far than it started, as a tween that overshoots the post does before it comes
 *   back; once a frame of that passage goes no farther, every frame must come nearer. Used heights lie on the
 *   engine's layout grid, a finite one (1/64 px in Blink and WebKit, 1/60 px in Gecko, divided by
 *   a CSS zoom `z` on the element or an ancestor), so each frame that comes nearer comes nearer by
 *   a grid step at least, and each frame farther past it goes farther by a step at least, within
 *   the first reading's distance of `n` steps: at most `n` frames come nearer before the
 *   passage, `n` go farther in it, and `n` come nearer after it, and the wait ends within
 *   `3n + 1` frames, with no clock (`n = 64·z·d` from `d` px away in Blink, under a zoom `z`). A tween toward the post, a CSS transition's or a host's script's, comes nearer at
 *   each frame until it rests, and settles where two equal readings settled it; a host that holds
 *   the element, or moves it anywhere but toward the post, ends the wait at once. Settled only
 *   where two consecutive frames read the same, a host that set the element to the post and 1 px
 *   more in alternate frames never settled a post, and the frame stood short of its content and
 *   deaf to its changes for good (RED i10's `rafjitter`: 416 for 616 px; `rafoff3`, which stops
 *   after 3 s, stayed there); settled only where a reading came again, a host that drifts the
 *   element 0.025 px a frame, or jitters it ever wider, did the same (RED i10l's `drift`: 430 for
 *   616; `growjitter`: 408 for 616). Settled at the first frame no nearer, a tween that overshoots
 *   the post by a tenth, as an ease-out-back does, settled at the far side of its overshoot, and the
 *   frame judged content there that the tween's return left: RED's staircase stood at 616 for 814
 *   (RED i10l's `backtween`). Waited for on every frame that moved it past the post, an element
 *   drifting up through the post at 0.5 px or 1/64 px a frame never settled (COLD i10l, 20,000
 *   frames simulated); its farthest point past the post is held below the distance it started at.
 *   Allowed a new farthest point at any later passage, a host rocking the element past the post
 *   wider each time waited quadratically long, minutes for 50vh over 300 px (RED i10l's
 *   `pastgrow`, F1 about 8.5 minutes); only the first passage may rise.
 */
export const landHeight = (
  frame: HTMLIFrameElement,
  pixels: number,
  written: number,
  tell: (message: Omit<PageLanded, "nonce"> | Omit<PageSettled, "nonce">) => void,
): void => {
  /**
   * Read the element's border-box height as laid out, in its own CSS pixels: its used `height`,
   * which its computed style resolves to, with its padding and border where it sizes its content
   * box, each resolved in pixels; 0 where the element is laid out at no height a length names, as
   * a box not rendered.
   *
   * @returns The height.
   * @constraint No transform moves the read. `getBoundingClientRect()` is the box as painted, so
   *   it moves with `transform`, `scale`, `rotate` and `translate`: beside a host's infinite pulse
   *   of `transform: scale(1)` to `scale(1.03)` on the frame element it never read the same in two
   *   animation frames, no post settled, and the frame stood at its first post for good (RED i7‴'s
   *   `infscale`: 391 for 512 px, 316 for 1516). A used height is layout's, which no transform
   *   changes.
   * @constraint With no transform and no zoom it is the rectangle's height: Chrome 158 read both
   *   the same for plate's own frame element (`content-box`, a 2 px border), 1 px of padding added,
   *   and a `border-box` one, at heights 300, 301, 457 and 1234 px, on device ratios of 1 and 2
   *   exactly and of 1.25 to the rectangle's single precision, and under `scale(1.03)` and
   *   `rotate(3deg)` it moved in none of 192 reads (`car-i10/i8b/measure.mjs` in the lane's
   *   directory). Under a CSS `zoom` on the element or
   *   an ancestor it is in the element's own pixels, the rectangle's divided by the zoom, so a
   *   frame reading whether its post moved the element reads the same.
   * @see https://drafts.csswg.org/cssom/#resolved-values
   * @see https://drafts.csswg.org/css-transforms-1/#transform-rendering
   */
  const heightOf = (): number => {
    const style = getComputedStyle(frame);
    const lengths =
      style.boxSizing === "border-box"
        ? [style.height]
        : [
            style.height,
            style.paddingTop,
            style.paddingBottom,
            style.borderTopWidth,
            style.borderBottomWidth,
          ];
    let box = 0;

    for (const length of lengths) {
      box += Number(length.slice(0, -"px".length));
    }

    return Number.isFinite(box) ? box : 0;
  };
  const from = heightOf();

  frame.height = String(written);

  /**
   * Where the element's used height stands from the height written, in its own CSS pixels, above
   * it positive: the used height exactly as laid out, never rounded, so a motion of a layout unit
   * reads as one.
   *
   * @returns The offset.
   */
  const gapOf = (): number =>
    Number(getComputedStyle(frame).height.slice(0, -"px".length)) - written;

  /**
   * Read the element's height in the next animation frame, and tell the frame the post settled
   * there once the element came no nearer the height written than it stood in the frame before,
   * unless, in its first passage past the height written from the side it started on, it moved
   * farther past than the frame before and less far than it started: a tween that overshoots the
   * post, whose return is waited for.
   *
   * @param before Where it stood from the height written in the frame before.
   * @param start The side of the height written it started on, -1 below, 1 above, 0 at it, and
   *   how far from it.
   * @param start.side The side.
   * @param start.reach How far.
   * @param peak How far past the height written its first passage has taken it, 0 before it, and
   *   the distance it started at once that passage has stopped rising, so no frame rises again.
   */
  const settling = (
    before: number,
    start: { readonly reach: number; readonly side: number },
    peak: number,
  ): void => {
    requestAnimationFrame(() => {
      const gap = gapOf();
      const off = Math.abs(gap);
      const farther =
        start.side !== 0 && Math.sign(gap) === -start.side && off > peak && off < start.reach;

      if (off < Math.abs(before) || farther) {
        const stopped = peak > 0 ? start.reach : 0;

        settling(gap, start, farther ? off : stopped);
      } else {
        tell({ height: heightOf(), kind: "settled", pixels });
      }
    });
  };

  const applied = heightOf();

  tell({ from, height: applied, kind: "landed", pixels, ratio: devicePixelRatio });
  requestAnimationFrame(() => {
    const gap = gapOf();

    settling(gap, { reach: Math.abs(gap), side: Math.sign(gap) }, 0);
  });
};
