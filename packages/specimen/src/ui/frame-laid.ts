/**
 * A PCI laid out in plate's PCI frame page (`@qti-pie/plate/ui/pci-frame`) in headless Google
 * Chrome and judged, for the frame suites, `frame-parent.test.ts` and the catalogue's shards
 * (`#specimen/ui/frame-catalogue-shard.ts`): the test's page, the island's part of plate's frame
 * protocol, which answers the frame's `booted` with a life's `load`, records every message the
 * frame posts and lands each height it posts as plate's island does (`host`); a life of the frame
 * and the island's `load` for it (`Life`, `loadOf`); the waits on what the frame posts (`posted`,
 * `settled`) and for its posts to stop (`quiet`), each ended by what must come, never by a clock
 * (`#specimen/ui/frame-messages.ts`); and a frame page served in a context of its own, its PCI
 * lived until its posts stop (`laidIn`), read and judged: whether the frame presents the PCI, all
 * of it shown (`fitOf`).
 *
 * Test support for the suites of `src/ui/`.
 *
 * @module
 */
import { assert } from "@effect/vitest";
import { regex } from "arkregex";
import { Effect } from "effect";
import { Digest } from "effect/crypto";
import type { Browser, Page } from "playwright-core";
import { chromeFor } from "#specimen/ui/chrome.ts";
import { awaited, watched } from "#specimen/ui/frame-messages.ts";
import { framePage, landHeight } from "@qti-pie/plate/ui/pci-frame";

/**
 * The digest of the frame page this build writes, as `framePage` computes it, which the host's
 * facts carry and the harness's page hands the frame as plate's island does.
 */
const { digest: frameDigest } = await Effect.runPromise(
  framePage.pipe(Effect.provide(Digest.layerWebCrypto)),
);

/**
 * The machine's Google Chrome, through specimen's one launcher, a step's failure a defect.
 */
export const chrome = chromeFor((_step, cause) => cause);

/**
 * The origin the test's page and its frame are served at, by the test's own routes.
 */
export const origin = "https://frame.test";

/**
 * The frame's nonce.
 */
export const nonce = "n1";

/**
 * The test's page: the island, which answers the frame's `booted` with the life's `load`, records
 * every message the frame posts, writes each height it posts as the frame's height and acknowledges
 * it with plate's island's own acknowledgment, `landHeight`, written into its script, and posts the
 * frame whatever the test hands `send`.
 */
export const host = `<!doctype html><html><body style="margin:0"><script>
window.posts = [];
window.send = (message) => document.querySelector("iframe").contentWindow.postMessage(message, "*");
const landHeight = ${String(landHeight)};
addEventListener("message", (event) => {
  const frame = document.querySelector("iframe");
  if (frame === null || event.source !== frame.contentWindow) return;
  window.posts.push(event.data);
  if (event.data.kind === "booted") window.send(window.life);
  if (event.data.kind === "height") {
    landHeight(frame, event.data.pixels, event.data.pixels, (landing) => window.send({ ...landing, nonce: event.data.nonce }));
  }
});
window.openFrame = (hash) => {
  const frame = document.createElement("iframe");
  frame.setAttribute("style", "border:0;width:600px");
  frame.src = "/frame.html" + hash;
  document.body.append(frame);
};
</script></body></html>`;

/**
 * A message the island posts the frame: its kind and nonce, and what a `load` or an `instantiate`
 * carries.
 */
interface IslandMessage {
  readonly configuration?: object;
  readonly digest?: string;
  readonly dir?: string;
  readonly entry?: string;
  readonly kind: string;
  readonly lang?: string;
  readonly markup?: string;
  readonly nonce: string;
  readonly ratio?: number;
  readonly routes?: readonly Route[];
  readonly state?: string;
  readonly templates?: readonly string[];
  readonly title?: string;
  readonly typeIdentifier?: string;
}

/**
 * A route of the island's `load`.
 */
export interface Route {
  readonly fallback?: { readonly location: string; readonly primaryWaitSeconds: number };
  readonly id: string;
  readonly primary: string;
}

/**
 * A module the page never answers: its script neither loads nor fails, so only a wait before a
 * fallback ends its load.
 */
export const hung: unique symbol = Symbol("hung");

/**
 * One life of the frame: its URL's fragment, the island's `load` for it, the module files the
 * page serves by name (a name it serves nothing for is a script that does not load, and one it
 * holds {@link hung} for a script whose request it never answers), and what the test does once the
 * frame has said how its load came out.
 */
export interface Life {
  readonly entry: string | null;
  readonly hash: string;
  readonly live: (page: Page) => Promise<void>;
  readonly modules: Readonly<Record<string, string | typeof hung>>;
  readonly name: string;
  readonly routes: readonly Route[];
}

/**
 * The island's `load` for a life, with one template.
 *
 * @param life The life.
 * @returns The message.
 */
export const loadOf = (life: Life): IslandMessage => {
  const load = {
    digest: frameDigest,
    dir: "ltr",
    kind: "load",
    lang: "en",
    markup: "<p>markup</p>",
    nonce,
    ratio: 1,
    routes: life.routes,
    templates: ["<b>template</b>"],
    title: "PCI",
  };

  return life.entry === null ? load : { ...load, entry: life.entry };
};

/**
 * A route of one primary location and no fallback.
 *
 * @param id The route's id.
 * @returns The route.
 */
export const routeOf = (id: string): Route => ({ id, primary: `${origin}/modules/${id}.js` });

/**
 * The errors a life throws on purpose, and the failure it asks for, which end no wait: a module's
 * while it loads or in its factory, and the PCI's own after it runs, which the whole life throws
 * and rejects; and the factory the whole life chooses unregistered, which the frame fails by its
 * type.
 */
export const planted: readonly string[] = [
  "thrown while loading",
  "thrown in its factory",
  "thrown after the PCI runs",
  "rejected after the PCI runs",
  "urn:qti-pie:test:unregistered",
];

/**
 * Wait until the frame has posted a message of one of some kinds, or a failure no life plants in
 * its place, after which the frame posts none of them, then fail naming the failure and the page;
 * or fail, naming the kinds and the page, once a document of the page throws an error no life
 * plants ({@link awaited}).
 *
 * @param page The page, {@link watched}.
 * @param kinds The kinds.
 * @returns Once it has posted one of them.
 */
export const posted = async (page: Page, kinds: readonly string[]): Promise<void> => {
  await awaited(
    page,
    `the frame's ${kinds.join(" or ")}`,
    ([wanted = "", ...unwanted]) =>
      window.posts.some(
        (message) =>
          wanted.split(" ").includes(message.kind) ||
          (message.kind === "failed" &&
            !unwanted.some((each) => JSON.stringify(message).includes(each))),
      ),
    [kinds.join(" "), ...planted],
    planted,
  );

  const failures = await page.evaluate(
    ([wanted = "", ...unwanted]) =>
      window.posts.some((message) => wanted.split(" ").includes(message.kind))
        ? []
        : window.posts
            .map((message) => JSON.stringify(message))
            .filter(
              (message) =>
                message.includes('"kind":"failed"') &&
                !unwanted.some((each) => message.includes(each)),
            ),
    [kinds.join(" "), ...planted],
  );

  assert.isEmpty(
    failures,
    `the frame at ${page.url()} posted a failure no life plants in place of its ${kinds.join(" or ")}, so it will post none of them`,
  );
};

/**
 * The frame of the page, its PCI's.
 *
 * @param page The page.
 * @returns The frame.
 */
export const frameOf = (page: Page) =>
  page.frames().find((each) => each.url().includes("frame.html"));

/**
 * Wait for the frame's load to come out, ready to register or failed.
 *
 * @param page The page.
 * @returns Once it has.
 */
export const settled = async (page: Page): Promise<void> => {
  await posted(page, ["registered", "failed"]);
};

declare global {
  interface Window {
    /**
     * The island's `load` for the frame's life.
     */
    life?: IslandMessage;
    /**
     * Open the PCI's frame, its URL's fragment as given.
     */
    openFrame: (hash: string) => void;
    /**
     * Every message the frame posted the page, in order.
     */
    posts: { readonly kind: string }[];
    /**
     * Post the frame a message, as the island.
     */
    send: (message: IslandMessage) => void;
    /**
     * How a wait for the frame's posts to stop stands, {@link quiet}'s: how many messages the frame
     * had posted as it began and at its last look, and how many renderings in a row have passed
     * since a post.
     */
    stillness?: { readonly from: number; seen: number; still: number };
  }
}

/**
 * A PCI's module, of the type every frame page here instantiates, that draws markup of its own
 * into its `dom` and then runs a script of its own, where `dom` names the element it was given,
 * before it tells the bridge it is ready.
 *
 * @param markup What it draws, its content in an element of its own the test measures
 *   (`[data-drawn]`).
 * @param script The script, empty for none.
 * @returns The PCI's module.
 */
export const drawing = (markup: string, script: string): string => `
define(["qtiCustomInteractionContext"], function (context) {
  context.register({
    getInstance: function (dom, configuration) {
      var instance = { getResponse: function () { return null; }, getState: function () { return ""; } };
      dom.innerHTML = ${JSON.stringify(markup)};
      ${script}
      configuration.onready(instance, "");
      return instance;
    },
    typeIdentifier: "urn:qti-pie:test:contracting",
  });
});
`;

/**
 * What a PCI whose content no viewport moves draws: a line of text, a block of a height given,
 * which a script may resize (`[data-later]`), a block whose bottom margin a block formatting
 * context keeps, and a float after it that ends the content, 448 px in all on a plain page with the
 * block at 0. A zoom on the root or the body scales it and nothing more, where content sized from
 * the viewport, the contracting PCI's `50vh`, has no fixed point once a zoom of 2 makes it grow as
 * fast as the frame does.
 *
 * @param later The resizable block's height, in pixels.
 * @returns The markup.
 */
export const steadyMarkup = (later: number): string =>
  `<div data-drawn><p>Words</p><div data-later style="height:${String(later)}px"></div><div style="height:200px;margin-bottom:40px"></div><div style="float:left;width:50px;height:150px"></div></div>`;

/**
 * The pictures a frame page's PCI shows, `/pictures/<index>.svg` from 0, each 200 px wide and 40,
 * 51, 62 or 73 px tall by its index, served in turn after the frame asks for the first: how many
 * there are, how long after that ask the first is served, and how long after each the next is, in
 * milliseconds, so they load one after another, beside content that is drawn already.
 */
export interface Pictures {
  readonly apart: number;
  readonly count: number;
  readonly first: number;
}

/**
 * A frame page a PCI is laid out in: its name, which its verdict prints; the PCI's module; the
 * page, made from plate's; a script the test runs in the frame once its posts stop, after which
 * the frame is laid out again and judged against how it was before, none where it runs none; and
 * the pictures its PCI shows, none where it shows none.
 */
export interface Framed {
  readonly later?: string;
  readonly module: string;
  readonly name: string;
  readonly page: (html: string) => string;
  readonly pictures?: Pictures;
}

/**
 * A frame page made from plate's with a stylesheet of its own at its head's end, by the sheet
 * itself, under a PCI's module.
 *
 * @param sheet The stylesheet.
 * @param module The PCI's module.
 * @returns The page, named by its sheet.
 */
export const sheeted = (sheet: string, module: string): Framed => ({
  module,
  name: sheet,
  page: (html: string) => html.replace("<title></title>", `<title></title><style>${sheet}</style>`),
});

/**
 * How many of the page's renderings in a row pass with no post before a wait takes the frame's
 * posts to have stopped ({@link quiet}): the island lands each height the frame posts at once, the
 * next rendering lays the frame out at it and observes the body and the wrapper, and the boot posts
 * the next height in a task after that rendering, so a frame that posts again does so within two
 * renderings of its last post or of a change; sixty is thirty times that, counted in renderings,
 * which a loaded machine slows as it slows the frame, never in milliseconds.
 */
const quietRenderings = 60;

/**
 * How many messages a frame posts after a wait for its posts to stop began that is past any fixed
 * point ({@link quiet}): the boot posts at most twice an episode's posts (`episodePosts` in plate's
 * boot), twenty heights, after a PCI's `ready` or a change, the episode under way and the one its
 * content's rest is granted, and most content reaches its fixed point within three, so thirty is a
 * frame that never settles.
 */
export const unsettledPosts = 30;

/**
 * Wait until the frame's posts stop: until {@link quietRenderings} of the page's renderings in a
 * row pass with no post, counted where the page polls, at each of its animation frames; or until
 * the frame has posted a failure, or {@link unsettledPosts} messages since the wait began, which no
 * frame at a fixed point posts. Give whether the posts stopped short of that many.
 *
 * @param tab The page.
 * @returns Whether the frame's posts stopped.
 */
export const quiet = async (tab: Page): Promise<boolean> => {
  await tab.evaluate(() => {
    window.stillness = { from: window.posts.length, seen: window.posts.length, still: 0 };
  });
  await awaited(
    tab,
    "the frame's posts to stop",
    ([renderings = "", most = ""]) => {
      const { posts, stillness } = window;

      if (stillness === undefined) {
        return true;
      }

      stillness.still = posts.length === stillness.seen ? stillness.still + 1 : 0;
      stillness.seen = posts.length;

      return (
        stillness.still >= Number(renderings) ||
        stillness.seen - stillness.from >= Number(most) ||
        posts.slice(stillness.from).some(({ kind }) => kind === "failed")
      );
    },
    [String(quietRenderings), String(unsettledPosts)],
    planted,
  );

  return await tab.evaluate((most) => {
    const { from = 0, seen = 0 } = window.stillness ?? {};

    return seen - from < most;
  }, unsettledPosts);
};

/**
 * How one frame page comes out for a PCI: each message the frame posted, in order, by kind, a
 * height by its pixels and a failure by its reason; the frame's height as the island wrote it; the
 * bottom of what the PCI drew, the lowest bottom margin edge of each `[data-drawn]` element and
 * every element in it, in the document or, where it has none, in the open shadow root of the PCI's
 * `dom`'s parent, or its border edge where it stands in columns, whose breaks truncate the margin
 * beside them, from the frame document's top, in whole pixels up; what of it the child sees, by the
 * frame's own hit test (`elementFromPoint`, the shadow root's where the content is in one) at five
 * points of the fragments (`getClientRects`) of the first `[data-drawn]` element and every element
 * in it: a pixel inside the top of its first fragment, at the vertical middle of what it drew in
 * the deepest fragment there, and a pixel inside the bottom of the lowest fragment, each at its
 * fragment's horizontal middle; and a pixel inside the left edge of the leftmost fragment and the
 * right edge of the rightmost, each at its fragment's vertical middle: `shown` where each point
 * hits its fragment's box or an element in it, with no box from what it hit up to the root
 * transparent, a shadow root's host among them, else which point is hidden and what it hit, or
 * which box over it is transparent; where the root's box reaches, the bottom of its border box plus
 * its bottom margin, a negative one as none, scaled by its zoom, from the frame document's top;
 * and, for a page whose PCI changes later, the frame's height, the content's bottom and the
 * messages posted before the change; and whether the frame's posts stopped each time the test
 * waited for them to ({@link quiet}). A box's rectangle ignores every clip an ancestor makes (an
 * overflow, a containment, `content-visibility`), and a point outside the frame's viewport hits
 * nothing, so a page that clips the content on any side, or a frame too short for it or scrolled
 * off its top, hides a point.
 */
interface Laid {
  readonly before?: { readonly content: number; readonly frame: string; readonly posts: string };
  readonly content: number;
  readonly frame: string;
  readonly posts: string;
  readonly root: number;
  readonly seen: string;
  readonly stopped: boolean;
}

/**
 * Where a frame page's life ends: the frame's height for its content's bottom, the last height
 * posted, and whether at most three heights came after the PCI's `ready`.
 *
 * @param laid How it came out.
 * @returns The end, in words.
 */
export const endOf = (laid: Laid): string => {
  const after = laid.posts.split(", ready, ")[1] ?? "";
  const heights = after.split(", ").filter((each) => each.startsWith("height "));
  const last = heights.at(-1)?.slice("height ".length) ?? "none";

  return `${laid.frame} for ${String(laid.content)}, posted ${last} last, ${heights.length <= 3 ? "at most 3" : String(heights.length)} posts after ready`;
};

/**
 * Whether a frame page presents its PCI and shows all of it: the first failure it posted, or that
 * no `ready` came, or that its posts never stopped; or that it clips, where nothing was drawn, or
 * the frame's height or the last height posted is no number or short of what the PCI drew; or which
 * point of it the child cannot see; or that the root's box ends more than a pixel off the frame's
 * bottom; or that it ratchets, where the PCI changed later and the frame is taller than the content
 * by more than a pixel past what it was before; or that it fits.
 *
 * @param laid How it came out.
 * @returns The verdict, in words.
 */
export const fitOf = (laid: Laid): string => {
  const said = laid.posts.split(", ");
  const failure = said.find((each) => each.startsWith("failed "));

  if (failure !== undefined) {
    return failure;
  }

  if (!said.includes("ready")) {
    return "never ready";
  }

  if (!laid.stopped) {
    return `never settles: ${endOf(laid)}`;
  }

  const last = Number(
    said
      .filter((each) => each.startsWith("height "))
      .at(-1)
      ?.slice("height ".length),
  );

  if (!(laid.content >= 0 && Number(laid.frame) >= laid.content && last >= laid.content)) {
    return `clips: ${endOf(laid)}`;
  }

  if (laid.seen !== "shown") {
    return `${laid.seen}: ${endOf(laid)}`;
  }

  if (Math.abs(laid.root - Number(laid.frame)) > 1) {
    return `root ends at ${String(Math.round(laid.root * 64) / 64)} in a frame of ${laid.frame}: ${endOf(laid)}`;
  }

  if (
    laid.before !== undefined &&
    Number(laid.frame) - laid.content > Number(laid.before.frame) - laid.before.content + 1
  ) {
    return `ratchets: ${laid.before.frame} for ${String(laid.before.content)} before, ${endOf(laid)}`;
  }

  return "fits";
};

/**
 * Read how a frame page has come out ({@link Laid}), with nothing of before.
 *
 * @param tab The page.
 * @param stopped Whether the frame's posts stopped.
 * @returns How it came out.
 */
const lookAt = async (tab: Page, stopped: boolean): Promise<Laid> => {
  const posts = await tab.evaluate(() =>
    window.posts
      .map((message) => {
        if ("pixels" in message) {
          return `height ${String(message.pixels)}`;
        }

        return "failure" in message ? `failed ${JSON.stringify(message.failure)}` : message.kind;
      })
      .join(", "),
  );
  const frame = await tab.evaluate(
    () => document.querySelector("iframe")?.getAttribute("height") ?? "none",
  );
  const inside = (await frameOf(tab)?.evaluate(() => {
    const shadow = document.querySelector("[data-pci-dom]")?.parentElement?.shadowRoot ?? null;
    const scope: Document | ShadowRoot =
      document.querySelector("[data-drawn]") === null && shadow !== null ? shadow : document;
    const drawn = scope.querySelector("[data-drawn]");
    const up = (each: Element): Element | null =>
      each.parentElement ?? (each.parentNode instanceof ShadowRoot ? each.parentNode.host : null);

    const root = document.documentElement;
    const rooted = getComputedStyle(root);
    const reach =
      root.getBoundingClientRect().bottom +
      scrollY +
      Math.max(0, Number.parseFloat(rooted.marginBottom)) *
        Number.parseFloat(rooted.getPropertyValue("zoom"));

    if (drawn === null) {
      return { content: -1, reach, seen: "nothing drawn" };
    }

    const columned = (each: Element | null): boolean => {
      if (each === null) {
        return false;
      }

      const style = getComputedStyle(each);

      return (
        style.columnCount !== "auto" ||
        style.columnWidth !== "auto" ||
        style.getPropertyValue("column-height") !== "auto" ||
        columned(up(each))
      );
    };
    const content = Math.ceil(
      Array.from(
        scope.querySelectorAll("[data-drawn], [data-drawn] *"),
        (each) =>
          each.getBoundingClientRect().bottom +
          scrollY +
          (columned(up(each))
            ? 0
            : Math.max(0, Number.parseFloat(getComputedStyle(each).marginBottom))),
      ).reduce((lowest, bottom) => Math.max(lowest, bottom), 0),
    );
    const whole = drawn.getBoundingClientRect();
    const fragments = [drawn, ...Array.from(drawn.querySelectorAll("*"))].flatMap((box) =>
      Array.from(box.getClientRects(), (rect) => ({ box, rect })),
    );
    const first = fragments.find(({ box }) => box === drawn) ?? { box: drawn, rect: whole };
    const lowest = fragments.reduce(
      (low, each) => (each.rect.bottom > low.rect.bottom ? each : low),
      first,
    );
    const top = first.rect.top;
    const bottom = lowest.rect.bottom;
    const middle = (top + bottom) / 2;
    const shown = fragments.filter(({ rect }) => rect.width > 0 && rect.height > 0);
    const spanning = shown.filter(({ rect }) => rect.top <= middle && rect.bottom > middle);
    const leftmost = shown.reduce(
      (left, each) => (each.rect.left < left.rect.left ? each : left),
      shown[0] ?? first,
    );
    const rightmost = shown.reduce(
      (right, each) => (each.rect.right > right.rect.right ? each : right),
      shown[0] ?? first,
    );
    const across = ({ rect }: { readonly rect: DOMRect }): number => (rect.left + rect.right) / 2;
    const down = ({ rect }: { readonly rect: DOMRect }): number => (rect.top + rect.bottom) / 2;
    const hitAt = (box: Element, x: number, y: number, point: string): string => {
      const hit = scope.elementFromPoint(x, y);
      const transparentFrom = (each: Element | null): Element | null =>
        each === null || Number.parseFloat(getComputedStyle(each).opacity) === 0
          ? each
          : transparentFrom(up(each));

      if (hit === null || !box.contains(hit)) {
        return `${point} hidden (hit ${hit === null ? "nothing" : hit.localName})`;
      }

      const transparent = transparentFrom(hit);

      return transparent === null ? "" : `${point} hidden (transparent ${transparent.localName})`;
    };
    const deepest = spanning[spanning.length - 1] ?? first;
    const hidden = [
      hitAt(drawn, across(first), top + 1, "top"),
      hitAt(deepest.box, across(deepest), middle, "middle"),
      hitAt(lowest.box, across(lowest), bottom - 1, "bottom"),
      hitAt(leftmost.box, leftmost.rect.left + 1, down(leftmost), "left"),
      hitAt(rightmost.box, rightmost.rect.right - 1, down(rightmost), "right"),
    ].filter((each) => each !== "");

    return {
      content,
      reach,
      seen: hidden.length === 0 ? "shown" : hidden.join(", "),
    };
  })) ?? { content: -1, reach: Number.NaN, seen: "no frame" };

  return {
    content: inside.content,
    frame,
    posts,
    root: inside.reach,
    seen: inside.seen,
    stopped,
  };
};

/**
 * Serve a frame page in a context of its own in a browser and live a PCI of the contracting PCI's
 * type in it until its posts stop: booted, loaded, instantiated, ready or failed, and then its
 * posts stopped ({@link quiet}); and, where a script is given and the posts stopped, run it in the
 * frame, awaiting what it gives, and wait until its posts stop again. A stylesheet the frame links
 * at `/late.css` grows the body's top padding by 60 px. A stylesheet it links at `/held.css` is
 * served empty once the frame has asked for `/painted.png`, which a block's background image asks
 * for once Chrome has computed the block's style, so a page that links it before the boot's script,
 * which waits for it, has its styles computed before the boot runs, a clock no part of it (a lazy
 * image would wait for a layout, which Chrome holds while the parser waits for a stylesheet, so it
 * never asked). The pictures a PCI shows are served in turn as the page has them served
 * ({@link Pictures}), and the wait for the posts to stop begins once the last is served, so it
 * judges the frame after them, whatever the machine's load. A wait that fails names the page.
 *
 * @param browser The browser.
 * @param html The frame page's HTML.
 * @param headers The frame page's response headers.
 * @param framed The page's name, the PCI's module, the script where it has one, and the pictures
 *   where it shows some.
 * @returns How it came out, and how it was before the script.
 */
export const laidIn = (
  browser: Browser,
  html: string,
  headers: Readonly<Record<string, string>>,
  framed: Pick<Framed, "later" | "module" | "name" | "pictures">,
) =>
  Effect.scoped(
    Effect.gen(function* laid() {
      const context = yield* Effect.orDie(
        chrome.context(browser, { viewport: { height: 900, width: 1000 } }),
      );
      const painted = Promise.withResolvers<null>();
      const pictured = Promise.withResolvers<null>();
      const pictures = { asked: Number.NaN, served: 0 };

      yield* Effect.promise(() =>
        context.route(`${origin}/**`, async (route) => {
          const { pathname } = new URL(route.request().url());
          const picture = regex("^/pictures/(?<index>\\d+)\\.svg$").exec(pathname)?.groups.index;

          if (picture !== undefined && framed.pictures !== undefined) {
            const { apart, count, first } = framed.pictures;
            const index = Number(picture);
            const tall = 40 + (index % 4) * 11;

            pictures.asked = Number.isNaN(pictures.asked) ? Date.now() : pictures.asked;
            await new Promise((served) => {
              setTimeout(served, Math.max(0, pictures.asked + first + index * apart - Date.now()));
            });
            await route.fulfill({
              body: `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="${String(tall)}"><rect width="200" height="${String(tall)}" fill="#ccc"/></svg>`,
              contentType: "image/svg+xml",
            });
            pictures.served += 1;

            if (pictures.served === count) {
              pictured.resolve(null);
            }
          } else if (pathname === "/") {
            await route.fulfill({ body: host, contentType: "text/html" });
          } else if (pathname === "/painted.png") {
            painted.resolve(null);
            await route.fulfill({ body: "", status: 404 });
          } else if (pathname === "/held.css") {
            await painted.promise;
            await route.fulfill({ body: "", contentType: "text/css" });
          } else if (pathname === "/frame.html") {
            await route.fulfill({ body: html, headers: { ...headers } });
          } else if (pathname === "/modules/a.js") {
            await route.fulfill({
              body: framed.module,
              contentType: "text/javascript",
              headers: { "access-control-allow-origin": "*" },
            });
          } else if (pathname === "/late.css") {
            await route.fulfill({ body: "body{padding-top:60px}", contentType: "text/css" });
          } else {
            await route.fulfill({ body: "", status: 404 });
          }
        }),
      );

      const tab = yield* Effect.map(Effect.orDie(chrome.page(context)), watched);

      return yield* Effect.orDie(
        Effect.tryPromise({
          catch: (cause) =>
            new Error(`${framed.name}: ${Error.isError(cause) ? cause.message : String(cause)}`, {
              cause,
            }),
          try: async (): Promise<Laid> => {
            const life: Life = {
              entry: "a",
              hash: `#${nonce}`,
              live: settled,
              modules: {},
              name: "contracting",
              routes: [routeOf("a")],
            };

            await tab.goto(`${origin}/`);
            await tab.evaluate(
              ({ hash, load }) => {
                window.life = load;
                window.openFrame(hash);
              },
              { hash: life.hash, load: loadOf(life) },
            );
            await settled(tab);
            await tab.evaluate(
              (message) => {
                if (window.posts.some(({ kind }) => kind === "registered")) {
                  window.send(message);
                }
              },
              {
                configuration: {
                  boundTo: {},
                  contextVariables: {},
                  properties: {},
                  responseIdentifier: "RESPONSE",
                  status: "interacting",
                  templateVariables: {},
                },
                kind: "instantiate",
                nonce,
                state: "",
                typeIdentifier: "urn:qti-pie:test:contracting",
              },
            );
            await posted(tab, ["ready", "failed"]);

            if (framed.pictures !== undefined) {
              await pictured.promise;
            }

            const first = await lookAt(tab, await quiet(tab));

            if (framed.later === undefined || !first.stopped) {
              return first;
            }

            await frameOf(tab)?.evaluate(framed.later);

            const stopped = await quiet(tab);

            return {
              ...(await lookAt(tab, stopped)),
              before: { content: first.content, frame: first.frame, posts: first.posts },
            };
          },
        }),
      );
    }),
  );
