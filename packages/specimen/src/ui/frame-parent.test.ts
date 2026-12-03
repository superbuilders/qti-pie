/**
 * Plate's PCI frame page (`@qti-pie/plate/ui/pci-frame`) in headless Google Chrome: its boot reads
 * its window's `parent` exactly once, as `host`, over every way the frame lives, the boot's own
 * read the only one. Every frame of the page has a counting getter put in place of `parent` before
 * any of its scripts run, so a read that reaches the window by any path at all, a value, a `this`,
 * an event's window, counts, which no scan of the boot's source and no model of the page can miss.
 *
 * The page is the island's part of plate's frame protocol: it answers the frame's `booted` with a
 * `load` of a life's routes, posts the life's messages, and writes each posted height as the
 * frame's height. The lives are the boot's `node:vm` run's (`frame-boot.test.ts` in plate): its
 * whole life (named and anonymous modules, `require` each way, a factory chosen that is not
 * registered and then one that is, inputs, the PCI's `qti-interaction-changed`, `ondone`, a
 * resize, an uncaught error and a rejection, `complete`, and its unload), a fallback, a route
 * exhausted, a wait run out, a missing dependency, a missing entry, a module that throws while it
 * loads, a module whose factory throws, a factory that gives no interaction; and a frame with no
 * nonce, which reads nothing. The two that throw post their error by its closed cause, `threw`,
 * with Chrome's message, file, line and column: every module script is fetched with CORS, and
 * served with `Access-Control-Allow-Origin`, so no error is masked.
 *
 * Every frame runs, as each suite's does (`#specimen/ui/chrome.ts`), without the built-ins and DOM
 * members past the hosts' browser floor (`@qti-pie/plate/test/browser-floor`). There the frame
 * still posts its content's height, the island writes it, and the frame's root fits it: read once a
 * message the frame posts two renderings on has come, after every height it posted, as one
 * window's messages keep their order.
 *
 * The frame holds what a PCI drew on every seed page (`seeds`), pages that clipped, hid or
 * ratcheted a frame before, each laid out and judged as `#specimen/ui/frame-laid.ts` lays out and
 * judges a frame page: the frame presents the PCI and posts no failure, its posts stop, the frame
 * and its last post are at least as tall as the content's bottom, the root's box ends within a
 * pixel of the frame's bottom, the frame's own hit test reaches the content's top, middle, bottom,
 * left and right edges, at none of them a transparent box, and where the content then grows or
 * shrinks once, the frame follows it with at most a pixel more room below it than before
 * (`fitOf`). So it does on every page of the catalogue of declarations
 * on the root, the body and the body's `div` that Chrome derives, which the catalogue's shards lay
 * out (`#specimen/ui/frame-catalogue-shard.ts`).
 *
 * Under content that answers each height the frame takes, a block or a canvas a PCI's `resize`
 * listener sizes from the viewport at once, in an animation frame or in a task (`answered`), the
 * frame posts no failure and its posts stop within two episodes' bound after the PCI's `ready`
 * (`boundOf`), at whatever height that leaves it; and where a block grows at each of the frame's
 * moves for good once its posts stop (`unending`), the frame posts that bound's heights from that
 * change exactly, and then none.
 *
 * The page holds a sideways swipe for every PCI: on a host page scrolled sideways, a finger swiped
 * either way across an author's PCI whose parts leave the pan to the browser (`touch-action:
 * manipulation`) moves neither the host page's scroll nor its address nor its history, by the
 * `overscroll-behavior-x` the frame's boot sets on the root (without it, Chrome chains the pan out
 * of the frame and scrolls the host page by the swipe).
 *
 * The frame relays the child's input as `touched`: on a page running plate's presence beacon on a
 * clock the test moves, clicks inside the frame alone keep the beacon posting past its five-minute
 * idle limit, and it stops five minutes after the last; where the page drops the frame's `touched`,
 * the beacon stops at the idle limit, since the page's window hears no input inside the frame.
 *
 * Every wait ends on what must come: a message the frame posts, or the failure it posts in its
 * place, or an error a document of the page throws (`#specimen/ui/frame-messages.ts`); a load the
 * PCI's own script awaits; or, where the frame's posts are to stop, a count of the page's
 * renderings with no post, or a count of posts no frame at a fixed point makes, which the verdict
 * names with the page. None waits on a clock, which a loaded machine outruns.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { Effect } from "effect";
import { Digest } from "effect/crypto";
import type { Browser, Page } from "playwright-core";
import {
  presenceBeaconPeriodMillis,
  presenceIdleMillis,
  presenceInputEvents,
  runPresenceBeacon,
} from "@qti-pie/plate/ui/client";
import { awaited, beforeError, watched } from "#specimen/ui/frame-messages.ts";
import {
  chrome,
  drawing,
  endOf,
  fitOf,
  frameOf,
  host,
  hung,
  laidIn,
  loadOf,
  nonce,
  origin,
  planted,
  posted,
  quiet,
  routeOf,
  settled,
  sheeted,
  steadyMarkup,
  unsettledPosts,
} from "#specimen/ui/frame-laid.ts";
import type { Framed, Life, Route } from "#specimen/ui/frame-laid.ts";
import { laterMembers, reachedMembers } from "@qti-pie/plate/test/browser-floor";
import { framePage, landHeight } from "@qti-pie/plate/ui/pci-frame";
import type { FramePage } from "@qti-pie/plate/ui/pci-frame";

/**
 * Put a counting getter in place of the frame's `parent`, before any script of the frame's runs:
 * every read of it, by any path, counts, and the count is the frame's `parentReads`.
 */
const counting = (): void => {
  if (location.pathname !== "/frame.html") {
    return;
  }

  const real = window.parent;
  let reads = 0;

  Object.defineProperty(window, "parent", {
    configurable: true,
    get: () => {
      reads += 1;

      return real;
    },
  });
  Object.defineProperty(window, "parentReads", { get: () => reads });
};

/**
 * The test's page for the presence beacon: the island, as {@link host} is, with plate's beacon
 * (`runPresenceBeacon`) running on a clock the test moves, `virtual`, its ticks run when the test
 * says (`tick`), and each post recorded at the clock's time; each `touched` the frame posts is
 * handed to the beacon's `touch` where `relay` holds, and each height it posts is landed as
 * plate's island lands it (`landHeight`). The frame spans the page's width from its top, as tall as
 * its content, so every input the test makes lands in the frame's document, none in the page's.
 */
const beaconHost = `<!doctype html><html><body style="margin:0"><script>
window.posts = [];
window.beaconPosts = [];
window.virtual = 0;
const ticks = [];
window.tick = (by) => { window.virtual += by; for (const each of ticks) each(); };
window.send = (message) => document.querySelector("iframe").contentWindow.postMessage(message, "*");
const presenceInputEvents = ${JSON.stringify(presenceInputEvents)};
const presenceIdleMillis = ${String(presenceIdleMillis)};
const presenceBeaconPeriodMillis = ${String(presenceBeaconPeriodMillis)};
const runPresenceBeacon = ${String(runPresenceBeacon)};
const landHeight = ${String(landHeight)};
const beacon = runPresenceBeacon(() => { window.beaconPosts.push(window.virtual); }, {
  document,
  now: () => window.virtual,
  window: { addEventListener: (...given) => window.addEventListener(...given), clearInterval: () => {}, setInterval: (each) => ticks.push(each) },
});
addEventListener("message", (event) => {
  const frame = document.querySelector("iframe");
  if (frame === null || event.source !== frame.contentWindow) return;
  window.posts.push(event.data);
  if (event.data.kind === "booted") window.send(window.life);
  if (event.data.kind === "touched" && window.relay) beacon.touch();
  if (event.data.kind === "height") {
    landHeight(frame, event.data.pixels, event.data.pixels, (landing) => window.send({ ...landing, nonce: event.data.nonce }));
  }
});
window.openFrame = (hash) => {
  const frame = document.createElement("iframe");
  frame.setAttribute("style", "border:0;position:fixed;left:0;top:0;width:100vw");
  frame.src = "/frame.html" + hash;
  document.body.append(frame);
};
</script></body></html>`;

/**
 * A PCI that fills its frame with one plain block, where the test's clicks land, over a box its
 * own script may scroll.
 */
const filling = `
define(["qtiCustomInteractionContext"], function (context) {
  context.register({
    getInstance: function (dom, configuration) {
      var instance = { getResponse: function () { return null; }, getState: function () { return ""; } };
      dom.innerHTML = '<div data-part="pad" style="height:400px"></div><div data-part="scroller" style="height:100px;overflow:auto"><div style="height:1000px"></div></div><textarea data-part="text"></textarea>';
      configuration.onready(instance, "");
      return instance;
    },
    typeIdentifier: "urn:qti-pie:test:filling",
  });
});
`;

/**
 * A module of the whole life: named modules that resolve as AMD has them, and an anonymous entry
 * that asks for them all, calls `require` each way, and registers a non-factory and then its
 * factory, whose instance keeps `ondone` for later (`finish`).
 */
const wholeModule = `
define("b", ["exports"], function (exports) { exports.value = 1; });
define("c", { constant: true });
define("d", function (require, exports, module) { module.exports = require("c"); });
define("e", ["e2"], function (x) { return x; });
define("e2", ["e"], function (x) { return x; });
define(["qtiCustomInteractionContext", "b", "d", "e", "require", "exports", "module"], function (context, b, d, e, req) {
  req(["c"], function () {});
  req("nothing");
  context.register({});
  context.register({
    getInstance: function (dom, configuration) {
      var instance = {
        getResponse: function () { return { base: { integer: dom.querySelectorAll("button[data-pressed]").length } }; },
        getState: function () { return ""; },
        oncompleted: function () {},
      };
      dom.innerHTML = '<button type="button" style="width:200px;height:80px">press</button>';
      dom.querySelector("button").addEventListener("click", function (event) { event.target.setAttribute("data-pressed", ""); });
      globalThis.finish = function () { configuration.ondone(instance, instance.getResponse(), ""); };
      configuration.onready(instance, "");
      return instance;
    },
    typeIdentifier: "urn:qti-pie:test:read",
  });
});
`;

/**
 * A route of one primary location and a fallback after it, `modules/fallback.js`, which alone
 * holds a wait for the primary (reading `pci-wait-before-fallback`).
 *
 * @param id The route's id.
 * @param primaryWaitSeconds The primary's wait before the fallback, in seconds, 0 for no limit.
 * @returns The route.
 */
const fallingBackOf = (id: string, primaryWaitSeconds: number): Route => ({
  ...routeOf(id),
  fallback: { location: `${origin}/modules/fallback.js`, primaryWaitSeconds },
});

/**
 * Drive the whole life once the PCI has registered: a factory chosen that is not registered and
 * then one that is, a click and a key, the PCI's `qti-interaction-changed`, `ondone`, a resize,
 * an uncaught error and a rejection, `complete`, then the frame removed, which unloads it. The
 * PCI's button, drawn when it is instantiated, is posted as a height after its `ready`, which the
 * frame makes only once the island has acknowledged its height before.
 *
 * @param page The page.
 * @returns Once lived.
 */
const wholeLife = async (page: Page): Promise<void> => {
  const configuration = {
    boundTo: {},
    contextVariables: {},
    properties: {},
    responseIdentifier: "RESPONSE",
    status: "interacting",
    templateVariables: {},
  };

  await posted(page, ["registered"]);
  await page.evaluate(
    (given) => {
      window.send({ ...given, typeIdentifier: "urn:qti-pie:test:unregistered" });
      window.send({ ...given, typeIdentifier: "urn:qti-pie:test:read" });
    },
    { configuration, kind: "instantiate", nonce, state: "" },
  );
  await posted(page, ["ready"]);
  await page.locator("iframe").contentFrame().locator("button").click();
  await page.keyboard.press("Tab");
  await frameOf(page)?.evaluate(() => {
    document
      .querySelector("[data-pci-dom]")
      ?.dispatchEvent(
        new CustomEvent("qti-interaction-changed", { detail: { value: { base: { integer: 7 } } } }),
      );
    window.finish?.();
    queueMicrotask(() => {
      throw new Error("thrown after the PCI runs");
    });
    void Promise.reject(new Error("rejected after the PCI runs"));
  });
  await page.evaluate(() => {
    document.querySelector("iframe")?.setAttribute("height", "400");
  });
  await page.evaluate(
    (message) => {
      window.send(message);
    },
    { kind: "complete", nonce },
  );
  await posted(page, ["completed"]);

  const drawn = await page.evaluate(() =>
    window.posts
      .slice(window.posts.findIndex(({ kind }) => kind === "ready"))
      .filter(({ kind }) => kind === "height"),
  );

  assert.isNotEmpty(
    drawn,
    "the frame posts its height again once the PCI draws its button, which it does only once the island acknowledged the height it posted before",
  );
};

/**
 * The lives the test drives, each in a page of its own.
 */
const lives: readonly Life[] = [
  {
    entry: "a",
    hash: `#${nonce}`,
    live: wholeLife,
    modules: { a: wholeModule },
    name: "its whole life",
    routes: [routeOf("a")],
  },
  {
    entry: null,
    hash: `#${nonce}`,
    live: settled,
    modules: { fallback: "define(function () { return 1; });" },
    name: "a fallback",
    routes: [fallingBackOf("a", 0)],
  },
  {
    entry: "a",
    hash: `#${nonce}`,
    live: settled,
    modules: {},
    name: "a route exhausted",
    routes: [routeOf("a"), routeOf("b")],
  },
  {
    entry: "a",
    hash: `#${nonce}`,
    live: settled,
    modules: { a: hung, fallback: "void 0;" },
    name: "a wait run out",
    routes: [fallingBackOf("a", 1)],
  },
  {
    entry: "a",
    hash: `#${nonce}`,
    live: settled,
    modules: { a: 'define(["missing"], function () {});' },
    name: "a missing dependency",
    routes: [routeOf("a")],
  },
  {
    entry: "x",
    hash: `#${nonce}`,
    live: settled,
    modules: { a: "define(function () {});" },
    name: "a missing entry",
    routes: [routeOf("a")],
  },
  {
    entry: "a",
    hash: `#${nonce}`,
    live: settled,
    modules: { a: 'throw new Error("thrown while loading");' },
    name: "a module that throws while it loads",
    routes: [routeOf("a")],
  },
  {
    entry: "a",
    hash: `#${nonce}`,
    live: settled,
    modules: { a: 'define(function () {\n  throw new Error("thrown in its factory");\n});' },
    name: "a module whose factory throws",
    routes: [routeOf("a")],
  },
  {
    entry: "a",
    hash: `#${nonce}`,
    live: async (page) => {
      await posted(page, ["registered"]);
      await page.evaluate(
        (message) => {
          window.send(message);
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
          typeIdentifier: "urn:qti-pie:test:none",
        },
      );
      await posted(page, ["failed"]);
    },
    modules: {
      a: 'define(["qtiCustomInteractionContext"], function (context) { context.register({ getInstance: function () { return 1; }, typeIdentifier: "urn:qti-pie:test:none" }); });',
    },
    name: "a factory that gives no interaction",
    routes: [routeOf("a")],
  },
  {
    entry: null,
    hash: "",
    live: async (page) => {
      await beforeError(
        page,
        "the frame's body",
        async () => {
          await page
            .locator("iframe")
            .contentFrame()
            .locator("body")
            .waitFor({ state: "attached", timeout: 0 });
        },
        planted,
      );
    },
    modules: {},
    name: "no nonce",
    routes: [],
  },
];

declare global {
  interface Window {
    /**
     * How many times the frame's `parent` has been read.
     */
    readonly parentReads?: number;
    /**
     * The beacon's posts on the beacon page, by its clock's time.
     */
    readonly beaconPosts?: readonly number[];
    /**
     * Whether the beacon page hands each `touched` to the beacon.
     */
    relay?: boolean;
    /**
     * Move the beacon page's clock on and run the beacon's tick.
     */
    readonly tick?: (by: number) => void;
    /**
     * The fixture PCI's `ondone`, which its instance keeps.
     */
    readonly finish?: () => void;
  }
}

/**
 * What the contracting PCI draws: content which contracts with its viewport, 300 px over `50vh`,
 * the frame's height reached at a fixed point.
 */
const contractingMarkup =
  '<div data-drawn><div style="height:300px"></div><div style="height:50vh"></div></div>';

/**
 * A PCI that draws content which contracts with its viewport ({@link contractingMarkup}).
 */
const contracting = drawing(contractingMarkup, "");

/**
 * The contracting PCI, running a script of its own once it has drawn.
 *
 * @param script The script.
 * @returns The PCI's module.
 */
const contractingThen = (script: string): string => drawing(contractingMarkup, script);

/**
 * A PCI whose content no viewport moves ({@link steadyMarkup}), its resizable block at 0.
 */
const steady = drawing(steadyMarkup(0), "");

/**
 * A frame page as a host builds its own from plate's boot script: the script alone in a bare body,
 * no viewport or color-scheme meta and no stylesheet, so whatever the frame needs of CSS is the
 * boot's own doing. The script is plate's, so the page's response headers allow it.
 *
 * @param html Plate's frame page.
 * @returns The host's page.
 */
const ownPage = (html: string): string =>
  `<!DOCTYPE html><html><head><meta charset="utf-8"><title></title></head><body>${html.slice(html.indexOf("<script>"))}`;

/**
 * Plate's own frame page under a PCI that draws markup of its own, by a name.
 *
 * @param name The page's name.
 * @param markup What the PCI draws.
 * @param script What the PCI runs once it has drawn, empty for nothing.
 * @returns The page.
 */
const plated = (name: string, markup: string, script: string): Framed => ({
  module: drawing(markup, script),
  name,
  page: (html: string) => html,
});

/**
 * A sentence a PCI's text repeats.
 */
const filler =
  "Seven tens and three ones make seventy-three, and the next number is seventy-four. ";

/**
 * Two of the sentences in a paragraph of no margin, a few lines of a PCI's text.
 */
const words = `<p style="margin:0">${filler.repeat(2)}</p>`;

/**
 * A float 417.7 px tall that ends a PCI's content.
 */
const trailingFloat =
  '<div style="float:left;block-size:417.7px;inline-size:200px;background:#eee">float</div>';

/**
 * What a PCI draws under a stylesheet of its own: the sheet in its markup, its text, and a block.
 *
 * @param sheet The stylesheet.
 * @param height The block's height, in pixels.
 * @returns The markup.
 */
const under = (sheet: string, height: number): string =>
  `<div data-drawn><style>${sheet}</style>${words}<section style="display:block;block-size:${String(height)}px;background:#eee"></section></div>`;

/**
 * What a PCI draws whose text and a 300 px block a later script moves or grows around.
 */
const textOver300 = `<div data-drawn>${words}<div style="block-size:300px;background:#eee"></div></div>`;

/**
 * What a PCI draws that ends in an input below a 700 px block, which its script scrolls to or
 * focuses.
 */
const inputLast = `<div data-drawn>${words}<section style="display:block;block-size:700px;background:#eee"></section><input aria-label="Answer"></div>`;

/**
 * A PCI's script that appends a block 300 px tall to the body, after the boot's wrapper, a part of
 * what the PCI drew.
 */
const appendedBlock =
  'var appended = document.createElement("div"); appended.setAttribute("data-drawn", ""); appended.style.blockSize = "300px"; appended.style.background = "#fee"; document.body.append(appended);';

/**
 * The script that shrinks the block {@link under} draws to 100 px.
 */
const shrunk = 'document.querySelector("[data-drawn] section").style.blockSize = "100px"';

/**
 * The stylesheets of the adversarial review's pages ({@link adversarial}) that a PCI's markup
 * carries, each by the review's name, under a block of 600 px or of the height given.
 */
const reviewed: readonly (readonly [string, string, number?])[] = [
  ["rootH100Overflow", "html{height:100px;overflow:hidden}"],
  ["rootH100OverflowClip", "html{height:100px;overflow:clip}"],
  ["rootH100BodyH100Hidden", "html{height:100px;overflow:hidden}body{height:100px}"],
  ["bodyClipRect", "body{position:absolute;clip:rect(0 9999px 100px 0)}"],
  ["rootScale0", "html{transform:scale(0)}"],
  ["bodyFixedBottom", "body{position:fixed;bottom:0;left:0;right:0;margin:0}"],
  ["bodyFixedTopNeg", "body{position:fixed;top:-100px;left:0;right:0;margin:0}"],
  ["bodyFixedTop200", "body{position:fixed;top:200px;left:0;right:0;margin:0}"],
  ["bodyAbsBottom", "body{position:absolute;bottom:0;left:0;right:0;margin:0}"],
  ["bodyRelTopNeg", "body{position:relative;top:-100px}"],
  ["rootFixedBottom", "html{position:fixed;bottom:0;left:0;right:0}"],
  ["wrapperH100Hidden", "body>div{height:100px;overflow:hidden}"],
  ["wrapperH100", "body>div{height:100px}"],
  ["wrapperFirstOfTypeH100Hidden", "body>div:first-of-type{height:100px;overflow:hidden}"],
  ["wrapperContainStrict", "body>div{contain:strict}"],
  ["wrapperContainSize", "body>div{contain:size}"],
  ["wrapperCvHidden", "body>div{content-visibility:hidden}"],
  ["wrapperCvAuto", "body>div{content-visibility:auto;contain-intrinsic-size:auto 100px}"],
  ["wrapperClipPath", "body>div{clip-path:inset(0 0 50% 0)}"],
  ["wrapperScale0", "body>div{transform:scale(0)}"],
  ["wrapperOpacity0", "body>div{opacity:0}"],
  ["wrapperVisHidden", "body>div{visibility:hidden}"],
  ["wrapperFixedBottom", "body>div{position:fixed;bottom:0;left:0;right:0}"],
  ["wrapperAbsTopNeg", "body>div{position:absolute;top:-100px}"],
  ["wrapperDisplayNone", "body>div{display:none}"],
  ["wrapperDisplayContents", "body>div{display:contents!important}"],
  [
    "wrapperFlex0",
    "body{display:flex;flex-direction:column;height:100vh;margin:0}body>div{min-height:0;overflow:hidden}",
  ],
  [
    "bodyColHeightVhMin0",
    "body{display:flex;flex-direction:column;height:100vh;margin:0}body>*{min-height:0}",
  ],
  [
    "viteDefault",
    "body{margin:0;display:flex;place-items:center;min-width:320px;min-height:100vh}",
    60,
  ],
  ["rootWritingVertical", "html{writing-mode:vertical-lr}"],
  ["bodyWritingVerticalRl", "body{writing-mode:vertical-rl}"],
  ["rootZoom2", "html{zoom:2}"],
  ["bodyZoomHalf", "body{zoom:0.5}"],
  ["rootDisplayFlexCenter", "html{display:flex;align-items:center;min-height:100vh}"],
  ["rootGridCenter", "html{display:grid;place-items:center;min-height:100vh}"],
  ["bodyNextH100", "html,body{height:100%}body>div{height:100%}", 700],
  ["bodyNextExact", "html,body,body>div:first-child,div#__next{height:100%}", 700],
  [
    "flexColScroll",
    "html,body{height:100%;margin:0}body{display:flex;flex-direction:column}div{overflow:auto}",
    900,
  ],
  [
    "bodyH100DivAuto",
    "html,body{height:100%;margin:0}body{display:flex;flex-direction:column}body>*{flex:1 1 0}",
    700,
  ],
  ["bodyMaxHHidden", "html{overflow:auto}body{max-height:200px;overflow:hidden}"],
  ["bodyContainStrict", "body{contain:strict}"],
  ["bodyCvHidden", "body{content-visibility:hidden}"],
  ["wrapperMax", "body>div{max-height:150px}"],
  ["rootH100Hidden", "html,body{height:100%;overflow:hidden}", 900],
  ["bodyFixedInset", "body{position:fixed;inset:0;overflow:hidden;margin:0}"],
  [
    "bodyFixed200",
    "body{position:fixed;top:0;left:0;right:0;height:200px;overflow:hidden;margin:0}",
  ],
  ["divOverflowHidden", "div{overflow:hidden}", 500],
  ["bodyGrid200", "body{display:grid;grid-template-rows:200px}"],
  ["bodyNegMargin", "body{margin-bottom:-60px}"],
];

/**
 * The stylesheets of the adversarial review's pages ({@link adversarial}) that a PCI's markup
 * carries over a block of 700 px, which its script shrinks to 100 px once the frame's posts stop,
 * each by the review's name.
 */
const reviewedShrinking: readonly (readonly [string, string])[] = [
  [
    "viteDefaultShrink",
    "body{margin:0;display:flex;place-items:center;min-width:320px;min-height:100vh}",
  ],
  ["bodyGridCenterShrink", "body{display:grid;place-items:center;min-height:100vh;margin:0}"],
  [
    "bodyFlexColCenterShrink",
    "body{display:flex;flex-direction:column;justify-content:center;min-height:100vh;margin:0}",
  ],
  ["bodyGridMinVhShrink", "body{display:grid;min-height:100vh;margin:0}"],
  ["bodyH100vhGridShrink", "body{display:grid;height:100vh;margin:0}"],
  ["rootGridCenterShrink", "html{display:grid;place-items:center;min-height:100vh}"],
  [
    "bodyCenterVhShrink",
    "body{display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0}",
  ],
  [
    "bodyFlex1Shrink",
    "html,body{height:100%;margin:0}body{display:flex;flex-direction:column}body>*{flex:1}",
  ],
  ["plainShrink", ""],
];

/**
 * The pages an adversarial review of the frame drew up, each by the name it gave it, each plate's
 * own page under a PCI whose markup carries the stylesheet and whose script does the rest: the root
 * held at 100 px with its overflow hidden or clipped, the body so held too; the body clipped by
 * `clip`; the root scaled to nothing; the body fixed or absolute at the bottom, at a negative top
 * or at 200 px, or relative at a negative top; the root fixed at the bottom; the body's `div`
 * children held at 100 px, contained, skipped, clipped by `clip-path`, scaled to nothing, made
 * transparent or hidden, fixed at the bottom, absolute at a negative top, not displayed, or made
 * `display: contents`; a column-flex body at the viewport's height whose children may shrink to
 * nothing; a Vite starter's body, a flex container at least the viewport's height that centers its
 * content; the root or the body written vertically; the root zoomed by 2 or the body by a half; the
 * root a flex or grid container at least the viewport's height that centers the body; the root, the
 * body and the body's `div` children at 100 %, a Next.js app's; a column-flex app shell whose
 * `div`s scroll; the body's height at most 200 px, its overflow hidden; the body strictly
 * contained, or its content skipped; the PCI's own sheet making every `div` a block, or an inline
 * box in a layer of its own; content scrolled to, or focused at, its last input, or a block
 * appended to the body; once the frame's posts stop, a block prepended to the body, or the body's
 * top padding grown by a sheet, by its own style or by a stylesheet link whose load the change
 * awaits, which the review's PCI made a second on; the PCI's script making the boot's wrapper a
 * block; content that ends in a float or a last child's bottom margin; fractional lengths over
 * `25vh`; the body at least the viewport's height; the body's `div` children at most 150 px; the
 * root and body at 100 % with their overflow hidden; the body fixed at insets 0, or at 200 px, its
 * overflow hidden; every `div`'s overflow hidden; the body a grid of one 200 px row; the body's
 * bottom margin negative; and, each followed by the block shrunk from 700 px to 100 px once the
 * frame's posts stop, a body or root that centers its content at least the viewport's height, a
 * grid body at least, or exactly, the viewport's height, a column-flex body whose children grow,
 * and a plain page. It leaves out the review's pages that hide what the PCI drew with no box
 * moved, a `clip-path`, a mask, an opacity of 0, a hidden visibility or a filter on the root or the
 * body, and those that transform the body, which a PCI may do to its own content, and content
 * sized from the viewport's own height alone (`100vh`), which no height of the frame fits.
 */
const adversarial: readonly Framed[] = [
  ...reviewed.map(([name, sheet, height]) => plated(name, under(sheet, height ?? 600), "")),
  plated(
    "divFull",
    '<div data-drawn><style>html,body{height:100%}div{height:100%}</style><section style="display:block;block-size:900px;background:#eee">s</section></div>',

    "",
  ),
  plated(
    "pciSheetWrapper",
    `<div data-drawn><style>div{display:block!important;overflow:visible!important}</style>${words}${trailingFloat}</div>`,

    "",
  ),
  plated(
    "pciSheetLayered",
    `<div data-drawn><style>@layer x{div{display:inline!important}}</style>${words}${trailingFloat}</div>`,

    "",
  ),
  plated("scrollBottom", inputLast, 'dom.querySelector("input").scrollIntoView();'),
  plated("focusBottom", inputLast, 'dom.querySelector("input").focus();'),
  plated("bodyAppend", `<div data-drawn>${words}</div>`, appendedBlock),
  {
    ...plated("bodyPrepend", textOver300, ""),
    later:
      'var prepended = document.createElement("div"); prepended.style.blockSize = "80px"; document.body.prepend(prepended);',
  },
  {
    ...plated("bodyPadLater", textOver300, ""),
    later:
      'var sheet = document.createElement("style"); sheet.textContent = "body{padding-top:60px}"; document.head.append(sheet);',
  },
  {
    ...plated("bodyPadTopInline", textOver300, ""),
    later: 'document.body.style.paddingTop = "60px";',
  },
  {
    ...plated("linkLate", textOver300, ""),
    later:
      'new Promise(function (resolve) { var link = document.createElement("link"); link.rel = "stylesheet"; link.href = "/late.css"; link.onload = function () { resolve(true); }; link.onerror = link.onload; document.head.append(link); })',
  },
  plated(
    "scriptWrapperBlock",
    `<div data-drawn>${words}${trailingFloat}</div>`,
    'dom.parentElement.style.display = "block";',
  ),
  plated("floatTail", `<div data-drawn>${words}${trailingFloat}</div>`, ""),
  plated(
    "marginTail",
    `<div data-drawn>${words}<div style="block-size:300px;margin-bottom:60px;background:#eee"></div></div>`,

    "",
  ),
  plated(
    "frac",
    `<div data-drawn style="font:15px/1.37 sans-serif;padding:0.3px 0"><p style="margin:7.3px 0">Enter the numbers that make each sentence true. ${filler.repeat(4)}</p><input aria-label="Answer" style="block-size:23.7px;font:inherit"><div style="block-size:333.3px;background:#eef"></div><div style="block-size:25vh;background:#efe"></div><p style="margin:0 0 11.1px">Check your answer.</p></div>`,

    "",
  ),
  plated(
    "minVhBody",
    `<div data-drawn><style>body{min-height:100vh;margin:0}</style>${words}<div style="block-size:300px;background:#eee"></div></div>`,

    "",
  ),
  ...reviewedShrinking.map(([name, sheet]) => ({
    ...plated(name, under(sheet, 700), ""),
    later: shrunk,
  })),
];

/**
 * A PCI's script that puts a body of its own, held at 200 px, in the page's place, the page's
 * body's children moved into it.
 */
const replacedBody =
  'var body = document.createElement("body"); body.setAttribute("style", "height:200px !important"); body.append.apply(body, Array.prototype.slice.call(document.body.childNodes)); document.documentElement.replaceChild(body, document.body);';

/**
 * A PCI's script that holds the body at 200 px from a shadow root of its own on it, whose
 * important `:host` rule outranks the body's own important declarations.
 */
const hostHeld =
  'var shadow = document.body.attachShadow({ mode: "open" }); shadow.innerHTML = "<style>:host{height:200px!important;display:block}</style><slot></slot>";';

/**
 * The stylesheets of seed pages ({@link seeds}) laid out at the head's end of plate's page under
 * the contracting PCI, each its page's name.
 */
const hostSheets: readonly string[] = [
  "html,body{height:100%;margin:8px}body{min-height:100vh}html{zoom:1.5;overflow:hidden}",
  "body{position:fixed;inset:0;overflow:auto;margin:0}",
  "body{position:absolute;inset:0;overflow:auto;margin:0}",
  "html{display:flex;flex-direction:column}body{flex:1 1 0;min-height:0;overflow:auto;margin:0}",
  "html{display:grid;grid-template-rows:100vh}body{overflow:auto;margin:0}",
  "body{contain:size;overflow:auto}",
  "body{contain:strict}",
  "html{overflow:hidden}body{height:200px;overflow:hidden}",
  "html{overflow:auto}body{max-height:150px;overflow:hidden}",
  "body{content-visibility:hidden}",
  "html{contain:paint;height:100px}",
  "html,body{height:100%}body{display:flex}",
  "body > div{height:100px}",
  "html{content-visibility:hidden}",
  "html{writing-mode:vertical-rl}",
  "html{writing-mode:vertical-rl;direction:rtl}",
  "body{writing-mode:vertical-rl;direction:rtl;height:100px}",
  "html{display:flex;height:100%;align-items:center}",
  "body{display:none}",
];

/**
 * The stylesheets of seed pages ({@link seeds}) laid out at the head's end of plate's page under
 * a PCI whose content no viewport moves ({@link steady}), each its page's name.
 */
const steadySheets: readonly string[] = [
  "html{columns:2;column-fill:auto;height:200px}",
  "html{overflow:auto}body{aspect-ratio:4/1;overflow:hidden}",
  "body{container-type:size;overflow:auto}",
  "body{height:200px}",
  "html{display:none}",
  "html{translate:0 -100px}",
  "html{rotate:90deg}",
  "html{scale:0}",
  "html{height:100%;padding:20px 0;border:4px solid;margin:16px 0 30px}",
  "html{margin-bottom:-40px}",
  "html{aspect-ratio:1/4}",
  "html{contain:paint;border-bottom:40px solid}",
  "html{position:relative;top:-100px}",
  "body>div{aspect-ratio:4/1;overflow:hidden}",
  "body>div{container-type:size}",
  "body{zoom:0.5}body>div{writing-mode:vertical-rl;overflow:scroll}",
  "body>div{columns:2}",
  "body{column-count:2;column-gap:100%}",
  "body>div{column-count:2;column-gap:100%}",
  "body>div{translate:0 -100px}",
  "body>div{rotate:90deg}",
  "body>div{scale:0}",
  "html{offset-path:ray(0deg);offset-distance:200px}",
  "body>div{offset-path:ray(0deg);offset-distance:200px}",
  "body>div{content:url(#x)}",
  "body>div{interactivity:inert}",
  "html{transition:min-height 3s}",
  "html{transition:all 1s}",
  "*{transition:all 1s}",
  "body{inset:auto auto 0 0}",
  "html{zoom:2}body{position-visibility:no-overflow}",
  "body{position:static}html{padding-bottom:50px}",
  "body{height:3000px}",
  "html{height:2000px}",
  "html{box-sizing:content-box;padding-bottom:40px}",
  "html{min-height:0}",
  "html{will-change:transform;margin-top:-100px}",
  "html{perspective:100px;margin-top:-100px}",
  "html{transform-style:preserve-3d;margin-top:-100px}",
  "html{width:fit-content;offset-position:100%}",
  'html{offset-path:path("M 0 0 L 1 0");margin-top:-100px}',
  "html{filter:blur(0);margin-top:-100px}",
  "html{backdrop-filter:blur(0);margin-top:-100px}",
  "html{anchor-name:--r}body{position-anchor:--r;position-area:bottom}",
  "html{anchor-name:--r}body{position-anchor:--r;margin-top:calc(anchor-size(height)*0.25)}",
  "html{anchor-name:--r}body{position-anchor:--r;margin-top:anchor-size(--r height)}",
];

/**
 * A stylesheet with each of its declarations made important, one already so left as it is: an
 * author's important rule, which a PCI's sheet or a host's may carry, outweighs every normal
 * declaration of the author's, the element's own among them, and loses only to an important one of
 * the element's own (CSS Cascade 5, the cascade's sorting order, element-attached styles).
 *
 * @param sheet The stylesheet, rules of declarations alone.
 * @returns The stylesheet, every declaration important.
 * @see https://drafts.csswg.org/css-cascade-5/#cascade-sort
 */
const importantOf = (sheet: string): string =>
  sheet.replaceAll(regex("(?<=[{;])([^{};]+?)(?<!!important)(?=[;}])", "gu"), "$1!important");

/**
 * Each seed page of a stylesheet of the host's or the review's ({@link hostSheets},
 * {@link steadySheets}, {@link reviewed}, {@link reviewedShrinking}) laid out again with each of
 * its declarations important ({@link importantOf}), a sheet already so left out: an important rule
 * outweighs a declaration of the boot's that were the element's own but not important, so each of
 * the boot's declarations a normal rule fails without fails here where it is not important.
 */
const important: readonly Framed[] = [
  ...hostSheets.flatMap((sheet) =>
    importantOf(sheet) === sheet ? [] : [sheeted(importantOf(sheet), contracting)],
  ),
  ...steadySheets.flatMap((sheet) =>
    importantOf(sheet) === sheet ? [] : [sheeted(importantOf(sheet), steady)],
  ),
  ...reviewed.flatMap(([name, sheet, height]) =>
    importantOf(sheet) === sheet
      ? []
      : [plated(`${name}, important`, under(importantOf(sheet), height ?? 600), "")],
  ),
  ...reviewedShrinking.flatMap(([name, sheet]) =>
    importantOf(sheet) === sheet
      ? []
      : [{ ...plated(`${name}, important`, under(importantOf(sheet), 700), ""), later: shrunk }],
  ),
];

/**
 * A PCI's script that puts a body of its own in the page's place with nothing in it but the PCI's
 * `dom`, the boot's wrapper left in the body it took out.
 */
const domOnlyBody =
  'var body = document.createElement("body"); body.append(dom); document.body.replaceWith(body);';

/**
 * The script that grows the resizable block of a PCI whose content no viewport moves
 * ({@link steadyMarkup}) to 633.3 px.
 */
const grownLater = 'document.querySelector("[data-later]").style.height = "633.3px"';

/**
 * A PCI whose own `ResizeObserver` resizes a block of its content at each observation it makes,
 * between 300 px and 300 px more a length, as a chart library sizing itself to its container does:
 * a loop with no end, which Chrome reports at the window as one it delivered no observations of;
 * where it works at each callback, as such a library redraws, each of the frame's renderings takes
 * that long at least, so the frame renders slower than the host's page.
 *
 * @param by How far the block's height swings, in pixels.
 * @param observed What its observer observes: `dom`, or `looped`, the block itself.
 * @param works How long each callback works before it resizes the block, in milliseconds, 0 for
 *   none.
 * @returns The PCI's module.
 */
const looping = (by: number, observed: string, works: number): string =>
  drawing(
    `<div data-drawn>${words}<div data-loop style="block-size:300px;background:#eee"></div></div>`,
    `var looped = dom.querySelector("[data-loop]"); new ResizeObserver(function () { ${works > 0 ? `for (var until = performance.now() + ${String(works)}; performance.now() < until;) {} ` : ""}looped.style.blockSize = (looped.offsetHeight === 300 ? ${String(300 + by)} : 300) + "px"; }).observe(${observed});`,
  );

/**
 * How a PCI's block grows twice just after the frame's first post lands ({@link grownTwice}): how
 * many renderings after the frame's first `resize` it first grows, its first height and its second,
 * in pixels, and how long after the first it takes the second, two renderings where no
 * milliseconds are given.
 */
type Twice = readonly [after: number, first: number, second: number, millis?: number];

/**
 * A PCI whose 300 px block under its text grows twice just after the frame's first post lands, as
 * pictures or a font that land in two steps do, and then rests, in a frame whose every rendering
 * first works 30 ms, as a busy device's does: so each growth comes while the frame still measures,
 * between the echoes of the posts it reads a chain by, as the adversarial review's `bandK3Dr` and
 * `bandK3Big` grew, where a frame that read a slope across the change stood at 352 for 1284 once
 * its posts stopped.
 *
 * @param twice How it grows.
 * @returns The page, named by how it grows.
 */
const grownTwice = ([after, first, second, millis]: Twice): Framed => ({
  module: drawing(
    `<div data-drawn>${words}<div data-grown style="block-size:300px;background:#eee"></div></div>`,
    `var grown = dom.querySelector("[data-grown]"); var busy = function () { for (var until = performance.now() + 30; performance.now() < until;) {} requestAnimationFrame(busy); }; requestAnimationFrame(busy); var renderings = function (count, then) { if (count <= 0) { then(); return; } requestAnimationFrame(function () { renderings(count - 1, then); }); }; var grow = function () { removeEventListener("resize", grow); renderings(${String(after)}, function () { grown.style.blockSize = "${String(first)}px"; ${millis === undefined ? "renderings(2, " : "setTimeout("}function () { grown.style.blockSize = "${String(second)}px"; }${millis === undefined ? "" : `, ${String(millis)}`}); }); }; addEventListener("resize", grow);`,
  ),
  name: `a block grown to ${String(first)} px ${String(after)} ${after === 1 ? "rendering" : "renderings"} after the frame's first post lands and to ${String(second)} px ${millis === undefined ? "2 renderings" : `${String(millis)} ms`} later, each rendering 30 ms of work`,
  page: (html: string) => html,
});

/**
 * The ways a PCI's block grows twice in the seed pages ({@link grownTwice}): to 640 px and then to
 * 1240 px, one to six renderings after the frame's first post lands, the second two renderings or
 * 100 ms after the first. Of growths to 470 px and 800 px or to 640 px and 1240 px, the second two
 * renderings, 100 ms or 400 ms after the first, these are the ones that come between a chain's
 * echoes often enough for a frame that reads a slope across the change to stand short of them.
 */
const twices: readonly Twice[] = [1, 2, 3, 4, 6].flatMap((after) => [
  [after, 640, 1240],
  [after, 640, 1240, 100],
]);

/**
 * A PCI that appends six blocks beside a `50vh` block under its text, 37 to 89 px tall in turn,
 * the first as it draws and each other 90 ms after the one before, as content that streams in
 * does: each lands while one of the frame's posts is on its way, the viewport still where it stood,
 * so none begins an episode of its own, and a frame that refused its eleventh post for good stood
 * short of the last of them, 739 for 798, in 4 runs of 8 in Chrome (`stilled` in plate's boot).
 */
const staggered: Framed = {
  module: drawing(
    '<div data-drawn><p>Words</p><div data-appended></div><div style="block-size:50vh;background:#ddd"></div></div>',
    'var appended = dom.querySelector("[data-appended]"), count = 0; var append = function () { var block = document.createElement("div"); block.style.blockSize = (37 + (count % 5) * 13) + "px"; block.style.background = "#eee"; block.style.margin = "3px 0"; appended.append(block); count += 1; if (count < 6) { setTimeout(append, 90); } }; append();',
  ),
  name: "six blocks appended 90 ms apart beside a 50vh block",
  page: (html: string) => html,
};

/**
 * A PCI that shows eight pictures beside a `50vh` block under its text, 40 to 73 px tall, which the
 * page serves 60 ms apart ({@link Framed}'s `pictures`): each picture's layout lands while one of
 * the frame's posts is on its way, its `load` before the observation of it or after, so a frame
 * that refused its eleventh post for good stood short of the last of them in 8 runs of 8 in Chrome,
 * at 99 for 560 or 567 for 794 (`stilled` in plate's boot).
 */
const pictured: Framed = {
  module: drawing(
    `<div data-drawn><p>Words</p>${Array.from({ length: 8 }, (_, index) => `<img alt="" src="/pictures/${String(index)}.svg" style="display:block">`).join("")}<div style="block-size:50vh;background:#ddd"></div></div>`,
    "",
  ),
  name: "eight pictures served 60 ms apart beside a 50vh block",
  page: (html: string) => html,
  pictures: { apart: 60, count: 8, first: 60 },
};

/**
 * When a PCI's `resize` listener writes what it answers the frame's move with ({@link answering}):
 * at once, in an animation frame it asks for, or in a task it sets.
 */
type Answer = "at once" | "in an animation frame" | "in a task";

/**
 * A PCI whose 300 px block under its text a `resize` listener sizes from the frame's viewport at
 * each of the frame's moves, as a chart sized to its window is: content that answers each height
 * the frame takes, at once, in an animation frame or in a task, each of which lands before the
 * move's echo is judged.
 *
 * @param size What the block is sized to, in words, which names the page.
 * @param expression The block's height in pixels, an expression of the frame's `innerHeight`.
 * @param answer When the listener writes it.
 * @returns The page.
 */
const answering = (size: string, expression: string, answer: Answer): Framed => ({
  module: drawing(
    `<div data-drawn>${words}<div data-sized style="block-size:300px;background:#eee"></div></div>`,
    `var sized = dom.querySelector("[data-sized]"); var size = function () { sized.style.blockSize = (${expression}) + "px"; }; size(); addEventListener("resize", ${{ "at once": "size", "in a task": "function () { setTimeout(size, 0); }", "in an animation frame": "function () { requestAnimationFrame(size); }" }[answer]});`,
  ),
  name: `a block a \`resize\` listener sizes to ${size} ${answer}`,
  page: (html: string) => html,
});

/**
 * The pages whose content answers each height the frame takes ({@link answering}): a block sized to
 * the viewport's height plus 50 px, at once, in an animation frame or in a task, or to 1.5 times
 * the viewport's height, content no height fits; a block 800 px tall in a viewport below 600 px and
 * 300 px in any other, a query that flips at each post; and a canvas whose `height` the listener
 * sets to the viewport's height, which the canvas's box follows.
 */
const answered: readonly Framed[] = [
  answering("the viewport's height plus 50 px", "innerHeight + 50", "at once"),
  answering("the viewport's height plus 50 px", "innerHeight + 50", "in an animation frame"),
  answering("the viewport's height plus 50 px", "innerHeight + 50", "in a task"),
  answering("1.5 times the viewport's height", "Math.round(innerHeight * 1.5)", "at once"),
  answering(
    "800 px in a viewport below 600 px and 300 px in any other",
    "innerHeight < 600 ? 800 : 300",
    "at once",
  ),
  {
    module: drawing(
      `<div data-drawn>${words}<canvas data-sized style="display:block"></canvas></div>`,
      'var sized = dom.querySelector("[data-sized]"); var size = function () { sized.height = innerHeight; }; size(); addEventListener("resize", size);',
    ),
    name: "a canvas whose `height` a `resize` listener sets to the viewport's height at once",
    page: (html: string) => html,
  },
];

/**
 * A PCI whose 300 px block under its text grows at each of the frame's moves for good once a
 * script the test runs starts it, by 37 to 89 px in turn, at once, in an animation frame or in a
 * task: content that answers every height the frame takes with more than it took, which no height
 * fits, from a change the frame did not make, each answer landing before the move's echo is judged.
 *
 * @param answer When the block grows at a move.
 * @returns The page.
 */
const unendingOf = (answer: Answer): Framed => ({
  later: `(() => { var grown = document.querySelector("[data-grown]"), height = 300, count = 0; var grow = function () { height += 37 + (count % 5) * 13; count += 1; grown.style.blockSize = height + "px"; }; addEventListener("resize", ${{ "at once": "grow", "in a task": "function () { setTimeout(grow, 0); }", "in an animation frame": "function () { requestAnimationFrame(grow); }" }[answer]}); grow(); })()`,
  module: drawing(
    '<div data-drawn><p>Words</p><div data-grown style="block-size:300px;background:#eee"></div></div>',
    "",
  ),
  name: `a block grown at each of the frame's moves ${answer} once the posts stop`,
  page: (html: string) => html,
});

/**
 * The pages whose content grows at each of the frame's moves for good once the frame's posts stop
 * ({@link unendingOf}): at once, in an animation frame, and in a task.
 */
const unending: readonly Framed[] = (
  ["at once", "in an animation frame", "in a task"] as const
).map(unendingOf);

/**
 * How many heights a frame posts at most in an episode (`episodePosts` in plate's boot): from a
 * post it makes at rest, or from its content's rest once it refused a post, to the post it refuses.
 */
const episodeHeights = 10;

/**
 * How many heights a frame posts at most from a change it did not make, the PCI's `ready` or a
 * script the test runs, under content that answers each height it takes, every answer landing
 * before its move's echo is judged, so no answer begins an episode of its own: two episodes'
 * ({@link episodeHeights}), the one the change begins and the one the content's rest grants once
 * that one refuses a post. It is the bound and not the three or four heights the pages that answer
 * the viewport's height post here, on a device ratio of 1 ({@link answered}): on one of 1.25 the
 * block at 1.5 times the viewport took up to fourteen in Chrome. The pages whose content grows at
 * each move for good take all twenty ({@link unending}).
 */
const postBound = 2 * episodeHeights;

/**
 * How a frame page under content that answers each height the frame takes ends its posts: the
 * first failure it posted, or that no `ready` came, or that its posts never stopped; or, from the
 * change the frame did not make, the script the test ran where the page has one and the PCI's
 * `ready` where not, how many heights it posted, where that is past its bound ({@link postBound})
 * with where it ended ({@link endOf}).
 *
 * @param laid How it came out.
 * @returns The verdict, in words.
 */
const boundOf = (laid: Parameters<typeof endOf>[0]): string => {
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

  const since =
    laid.before === undefined
      ? (laid.posts.split(", ready, ")[1] ?? "")
      : laid.posts.slice(laid.before.posts.length);
  const heights = since.split(", ").filter((each) => each.startsWith("height ")).length;

  return heights <= postBound
    ? `ends after ${String(heights)} heights`
    : `${String(heights)} heights, past the bound: ${endOf(laid)}`;
};

/**
 * The seed pages, each by its name, its page made from plate's and the PCI's module: a host's
 * stylesheet that sets the root and the body to the viewport's height with margins, a zoom and a
 * clip; the body fixed or absolute with insets 0, scrolling what it holds, in a column-flex or a
 * grid app shell; the body's size contained, or the body strictly contained; the body held at 200
 * px, or at most 150 px, its overflow hidden; the body's content skipped; the root's paint
 * contained at 100 px; the root and the body at the viewport's height, the body a row flex
 * container, which stretches its `div` child to its own height; the body's `div` children held at
 * 100 px; the root's content skipped; the root written vertically, or vertically and right to left,
 * and the body so at 100 px; the root a flex container at the viewport's height that centers the
 * body; the body not displayed; the root a multicolumn box 200 px tall that fills its columns in
 * turn; the body as wide as four times its height, its overflow hidden under a root that scrolls,
 * so the body's overflow stays its own; the body a size container that scrolls; the body at 200 px;
 * the root not displayed, translated up 100 px, rotated a quarter turn, or scaled to nothing; the
 * root at the viewport's height with padding, a border and margins; the root's negative bottom
 * margin; the root as tall as four times its width; the root's paint contained under a 40 px bottom
 * border; the root moved up 100 px where it stands; the body's `div` children as wide as four times
 * their height, their overflow hidden, size containers, written vertically and scrolling under the
 * body's zoom of a half, or in two columns; the body or its `div` children in two columns a gap as
 * wide as the box apart; the body's `div` children translated up 100 px, rotated a quarter turn, or
 * scaled to nothing; the root or the body's `div` children moved 200 px along a motion path; the
 * body's `div` children's content replaced by an image; the body's `div` children inert; the root's
 * minimum height in transition, or all of the root's properties, or every element's; the body's
 * insets at its bottom left; the body static under the root's bottom padding; the body at 3000 px,
 * or the root at 2000 px; the root's box sized by its content under a bottom padding; the root's
 * minimum height of 0; the root a containing block for the body by a `will-change`, a perspective,
 * a 3D rendering context or a motion path, or by a filter or a backdrop filter, which make the root
 * none, over the root's negative top margin; the body placed below the root, which its sheet makes
 * an anchor, by its position area, or its top margin set from the root's height by
 * `anchor-size()`, a quarter of it or all of it; the body moved up 100 px where it stands, its
 * `top` in a transition of 1000 s, its styles computed before the boot runs ({@link laidIn}); the
 * body's `div` children at least the viewport's height over a block shrunk later; the root's
 * height, the body's minimum height and the root's overflow held by an `!important` style
 * attribute, and the body's height at 5000 px; the body held at 200 px by a shadow root's `:host`
 * rule, or replaced by a body of its own styled so ({@link replacedBody}), under the contracting
 * PCI or under content that ends in a float; a PCI that draws a float alone; a block a PCI's script
 * appends to the body ({@link appendedBlock}) under the body's negative bottom margin; a PCI whose
 * own stylesheet holds the body's `div` children, the boot's wrapper among them, at most 100 px,
 * their overflow hidden; a host's own page, made of plate's boot script alone with no stylesheet
 * ({@link ownPage}), under a PCI whose content ends in a float or in its last child's bottom
 * margin; the root zoomed by 2 under content scrolled to its last input; a body of a PCI's own that
 * takes its `dom` alone ({@link domOnlyBody}), its content then grown, or that a script moves the
 * `dom` alone into once the posts stop; the root's style attribute or style text, or the PCI's
 * `dom`'s style attribute, written once the posts stop; a PCI's root put in its `dom`'s place, by
 * `replaceWith` or by its outer HTML, or put so under a class or a sheet of its own that takes it
 * no pointer input until the posts stop; a part a PCI's script puts beside its `dom`; the content
 * in a shadow root a PCI's script attaches to its `dom`'s parent, the wrapper; a grid body at least
 * the viewport's height, or a Vite starter's body, its style attribute or style text written, then
 * its content shrunk; the wrapper's style attribute taken away once the posts stop, under the
 * body's `div` children held at 100 px, or under their opacity of 0 and laid out, their opacity
 * then put in a transition of 1000 s that steps at its end, which the boot's own write that puts
 * the opacity back would start; a script's full height on the root and the body, its content then
 * grown; a script's minimum height of the viewport's on the body, of 2000 px on the root, or of 0,
 * important, on the root; a stylesheet put in the head once the posts stop that sets the body's top
 * margin, or that starts an animation of it, which holds the margin where it ran to; the root's top
 * margin of the viewport's height, its content then grown or not, or 0.3 px taller, or its bottom
 * margin so, its content then grown; a PCI's own `ResizeObserver` loop ({@link looping}) of 1 px on
 * its `dom` or on its own block, or of 40 px on its `dom`, or of 1 px on its `dom` with 50 ms of
 * work at each callback; a PCI's block grown twice just after the frame's first post lands, each
 * rendering 30 ms of work ({@link grownTwice}); six blocks a PCI appends 90 ms apart beside a
 * `50vh` block ({@link staggered}), or eight pictures it shows, served 60 ms apart, beside one
 * ({@link pictured}); the {@link adversarial} pages; and each page of a host's or the review's
 * stylesheet again with its declarations important ({@link important}). Each clips, hides or
 * ratchets what the PCI drew, or never stops posting, unless the boot holds the root, the body and
 * its wrapper, so the test reads what the child sees ({@link fitOf}), and each of the boot's
 * declarations but the root's overscroll fails one here without it; the appended blocks and the
 * pictures stand short where the boot refuses its eleventh post for good, with no episode granted
 * at the content's rest.
 */
const seeds: readonly Framed[] = [
  ...hostSheets.map((sheet) => sheeted(sheet, contracting)),
  ...steadySheets.map((sheet) => sheeted(sheet, steady)),
  {
    module: steady,
    name: "body{position:relative;top:-100px;transition:top 1000s} styled before the boot",
    page: (html: string) =>
      html
        .replace(
          "<title></title>",
          "<title></title><style>body{position:relative;top:-100px;transition:top 1000s}</style>",
        )
        .replace(
          "<body><script>",
          '<body><div style="height:1px;background-image:url(/painted.png)"></div><link rel="stylesheet" href="/held.css"><script>',
        ),
  },
  {
    ...plated(
      "body>div{min-height:100vh} over a block shrunk later",
      under("body>div{min-height:100vh}", 700),
      "",
    ),
    later: shrunk,
  },
  ...[
    ["<html", 'style="height:100%!important"'],
    ["<body", 'style="min-height:100vh !important"'],
    ["<html", 'style="overflow:hidden!important"'],
    ["<body", 'style="height:5000px!important"'],
  ].map(([tag = "", attribute = ""]) => ({
    module: contracting,
    name: `${tag} ${attribute}`,
    page: (html: string) => html.replace(tag, `${tag} ${attribute}`),
  })),
  {
    module: contractingThen(hostHeld),
    name: "a shadow root's :host rule",
    page: (html: string) => html,
  },
  {
    module: drawing(`<div data-drawn>${words}${trailingFloat}</div>`, hostHeld),
    name: "a shadow root's :host rule under a trailing float",
    page: (html: string) => html,
  },
  {
    module: contractingThen(replacedBody),
    name: "a replaced body",
    page: (html: string) => html,
  },
  {
    module: drawing(`<div data-drawn>${words}${trailingFloat}</div>`, replacedBody),
    name: "a replaced body under a trailing float",
    page: (html: string) => html,
  },
  {
    module: drawing('<div data-drawn style="float:left;width:50px;height:400px"></div>', ""),
    name: "a float alone",
    page: (html: string) => html,
  },
  {
    module: drawing(
      `<div data-drawn><style>body{margin-bottom:-60px}</style>${words}</div>`,
      appendedBlock,
    ),
    name: "a block appended to the body, its bottom margin negative",
    page: (html: string) => html,
  },
  {
    module: contractingThen(
      'var sheet = document.createElement("style"); sheet.textContent = "body > div{max-height:100px;overflow:hidden}"; document.head.append(sheet);',
    ),
    name: "a PCI's own sheet clipping the body's div",
    page: (html: string) => html,
  },
  {
    module: drawing(
      '<div data-drawn><p>Words</p><div style="float:left;width:50px;height:400px"></div></div>',
      "",
    ),
    name: "a host's own page, no stylesheet, under a trailing float",
    page: ownPage,
  },
  {
    module: drawing(
      '<div data-drawn><div style="height:300px;margin-bottom:60px"></div></div>',
      "",
    ),
    name: "a host's own page, no stylesheet, under a last child's bottom margin",
    page: ownPage,
  },
  {
    ...sheeted("html{zoom:2}", drawing(inputLast, 'dom.querySelector("input").scrollIntoView();')),
    name: "html{zoom:2} under content scrolled to its last input",
  },
  {
    later: grownLater,
    module: drawing(steadyMarkup(100), domOnlyBody),
    name: "a body of its own that takes the PCI's dom alone, then grown",
    page: (html: string) => html,
  },
  {
    ...plated(
      "the PCI's dom alone moved into a body of its own once the posts stop",
      textOver300,
      "",
    ),
    later:
      'var body = document.createElement("body"); body.append(document.querySelector("[data-pci-dom]")); document.body.replaceWith(body);',
  },
  {
    ...plated("the root's style attribute written once the posts stop", textOver300, ""),
    later: 'document.documentElement.setAttribute("style", "--x:1")',
  },
  {
    ...plated("the root's style text written once the posts stop", textOver300, ""),
    later: 'document.documentElement.style.cssText = "color-scheme:dark"',
  },
  {
    ...plated("the PCI's dom's style attribute written once the posts stop", textOver300, ""),
    later: 'document.querySelector("[data-pci-dom]").setAttribute("style", "color:inherit")',
  },
  plated(
    "a PCI's root put in its dom's place",
    textOver300,
    'var root = document.createElement("div"); root.innerHTML = dom.innerHTML; dom.replaceWith(root);',
  ),
  plated(
    "a PCI's root put in its dom's place by its outer HTML",
    textOver300,
    'dom.outerHTML = "<div>" + dom.innerHTML + "</div>";',
  ),
  {
    ...plated(
      "a PCI's root put in its dom's place under a class that takes it no pointer input until the posts stop",
      textOver300,
      'var root = document.createElement("div"); root.className = "loading"; root.innerHTML = "<style>.loading{pointer-events:none}</style>" + dom.innerHTML; dom.replaceWith(root);',
    ),
    later: 'document.querySelector(".loading").className = ""',
  },
  {
    ...plated(
      "a PCI's root put in its dom's place under a sheet of its own that takes it no pointer input until the posts stop",
      textOver300,
      'var sheet = document.createElement("style"); sheet.id = "read-only"; sheet.textContent = "#r{pointer-events:none}"; document.head.append(sheet); var root = document.createElement("div"); root.id = "r"; root.innerHTML = dom.innerHTML; dom.replaceWith(root);',
    ),
    later: 'document.getElementById("read-only").remove()',
  },
  plated(
    "a part a PCI's script puts beside its dom",
    "<p>Words</p>",
    `var part = document.createElement("div"); part.innerHTML = ${JSON.stringify(textOver300)}; dom.after(part);`,
  ),
  plated(
    "the content in a shadow root a PCI's script attaches to its dom's parent",
    textOver300,
    'var shadow = dom.parentElement.attachShadow({ mode: "open" }); shadow.innerHTML = dom.innerHTML; dom.innerHTML = "";',
  ),
  {
    ...plated(
      "a grid body at least the viewport's height, its style attribute written, then shrunk",
      under("body{display:grid;min-height:100vh;margin:0}", 700),
      "",
    ),
    later: `document.body.setAttribute("style", "margin:0"); ${shrunk}`,
  },
  {
    ...plated(
      "a Vite starter's body, its style text written, then shrunk",
      under("body{margin:0;display:flex;place-items:center;min-width:320px;min-height:100vh}", 700),
      "",
    ),
    later: `document.body.style.cssText = "background:#fff"; ${shrunk}`,
  },
  {
    ...plated(
      "body>div{height:100px}, the wrapper's style attribute taken away once the posts stop",
      under("body>div{height:100px}", 600),
      "",
    ),
    later: 'document.querySelector("[data-pci-dom]").parentElement.removeAttribute("style")',
  },
  {
    ...plated(
      "body>div{opacity:0}, the wrapper's style attribute taken away and laid out, then its opacity in a transition of 1000 s that steps at its end",
      textOver300,
      "",
    ),
    later:
      'var sheet = document.createElement("style"); sheet.textContent = "body>div{opacity:0}"; document.head.append(sheet); var wrapper = document.querySelector("[data-pci-dom]").parentElement; wrapper.removeAttribute("style"); wrapper.getBoundingClientRect(); sheet.textContent = "body>div{opacity:0;transition:opacity 1000s step-end}";',
  },
  {
    later: grownLater,
    module: drawing(
      steadyMarkup(100),
      'document.documentElement.style.height = "100%"; document.body.style.height = "100%";',
    ),
    name: "a script's full height on the root and the body, then grown",
    page: (html: string) => html,
  },
  plated(
    "a script's minimum height of the viewport's on the body",
    textOver300,
    'document.body.style.minHeight = "100vh";',
  ),
  plated(
    "a script's minimum height of 2000 px on the root",
    textOver300,
    'document.documentElement.style.minHeight = "2000px";',
  ),
  plated(
    "a script's important minimum height of 0 on the root",
    textOver300,
    'document.documentElement.style.setProperty("min-height", "0px", "important");',
  ),
  {
    ...plated("a late sheet's top margin on the body", textOver300, ""),
    later:
      'var sheet = document.createElement("style"); sheet.textContent = "body{margin-top:120px}"; document.head.append(sheet);',
  },
  {
    ...plated("a late sheet's animation of the body's top margin", textOver300, ""),
    later:
      'var sheet = document.createElement("style"); sheet.textContent = "@keyframes lowered{to{margin-top:120px}}body{animation:lowered 0.3s forwards}"; document.head.append(sheet);',
  },
  sheeted("html{margin-top:100vh}", steady),
  {
    ...sheeted("html{margin-top:100vh}", drawing(steadyMarkup(0.3), "")),
    name: "html{margin-top:100vh} over content 0.3 px taller",
  },
  {
    ...sheeted("html{margin-top:100vh}", steady),
    later: grownLater,
    name: "html{margin-top:100vh}, then grown",
  },
  {
    ...sheeted("html{margin-bottom:100vh}", steady),
    later: grownLater,
    name: "html{margin-bottom:100vh}, then grown",
  },
  {
    module: looping(1, "dom", 0),
    name: "a ResizeObserver loop of 1 px on the PCI's dom",
    page: (html: string) => html,
  },
  {
    module: looping(1, "looped", 0),
    name: "a ResizeObserver loop of 1 px on its own block",
    page: (html: string) => html,
  },
  {
    module: looping(40, "dom", 0),
    name: "a ResizeObserver loop of 40 px on the PCI's dom",
    page: (html: string) => html,
  },
  {
    module: looping(1, "dom", 50),
    name: "a ResizeObserver loop of 1 px on the PCI's dom, 50 ms of work at each callback",
    page: (html: string) => html,
  },
  ...twices.map(grownTwice),
  staggered,
  pictured,
  ...adversarial,
  ...important,
];

/**
 * How many frame pages the fit test lays out at once, each in a browser context of its own in one
 * browser, each judged once its own posts stop ({@link quiet}): four, a quarter of the wall clock
 * one at a time takes.
 */
const framesAtOnce = 4;

/**
 * An author's PCI whose parts leave a touch's pan to the browser, `touch-action: manipulation`, as
 * any PCI may: a band 600 px wide that cannot scroll sideways, so a horizontal swipe on it is the
 * browser's to chain out of the frame unless the frame page holds it.
 */
const manipulating = `
define(["qtiCustomInteractionContext"], function (context) {
  context.register({
    getInstance: function (dom, configuration) {
      var instance = { getResponse: function () { return null; }, getState: function () { return ""; } };
      dom.innerHTML = '<div style="height:300px;touch-action:manipulation;background:#ddd"></div>';
      configuration.onready(instance, "");
      return instance;
    },
    typeIdentifier: "urn:qti-pie:test:manipulating",
  });
});
`;

/**
 * Where the host page stands: its address, its history's length and its sideways scroll.
 */
interface Standing {
  readonly history: number;
  readonly href: string;
  readonly scrollX: number;
}

/**
 * How far a swipe moves, in CSS pixels, and in how many equal moves; how many taps, two of the
 * page's renderings apart, the test makes at most before the browser routes one into the frame,
 * which it does once a rendering has presented the page as it stands, at the first tap or the
 * second; and how many reads of the page's scroll, two renderings apart, it makes at most for the
 * scroll to read the same in two, which it does at once where the frame holds the swipe and, where
 * it does not, once Chrome's fling has spent itself, a scroll the verdict shows either way.
 */
const swipe = { by: 240, reads: 60, steps: 10, taps: 30 } as const;

/**
 * Serve a frame page, host the manipulating PCI in it on a host page wider than its viewport and
 * scrolled sideways to its middle, once the frame's posts have stopped ({@link quiet}), and swipe
 * one finger sideways across the PCI each way, on a devtools session with touch on: down at the
 * PCI's middle, {@link swipe}'s moves, up, then the page's animation frames until its scroll reads
 * the same in two, any fling spent, at most {@link swipe}'s reads. Before the first swipe, tap
 * there until the frame's document hears the tap's trusted pointerdown, at most {@link swipe}'s
 * taps, so the browser routes a touch at that point into the frame, the page's own scroll to its
 * middle presented, and no swipe acts on a page the browser still hit-tests as it stood. Give
 * whether the frame's posts stopped and a tap reached the frame, where the host page stood before
 * and after each swipe, whether the swipe's finger went down in the frame, and the frame root's
 * computed `overscroll-behavior-x` under a PCI stylesheet that sets it back to `auto`.
 *
 * @param html The frame page's HTML.
 * @param headers The frame page's response headers.
 * @returns Whether the posts stopped and a tap landed, the standings, before and after each way,
 *   and the computed value.
 */
const swipedIn = (html: string, headers: Readonly<Record<string, string>>) =>
  Effect.scoped(
    Effect.gen(function* swiped() {
      const browser = yield* Effect.orDie(chrome.browser);
      const context = yield* Effect.orDie(
        chrome.context(browser, { viewport: { height: 900, width: 1000 } }),
      );

      yield* Effect.promise(() =>
        context.route(`${origin}/**`, async (route) => {
          const { pathname } = new URL(route.request().url());

          if (pathname === "/") {
            await route.fulfill({ body: host, contentType: "text/html" });
          } else if (pathname === "/frame.html") {
            await route.fulfill({ body: html, headers: { ...headers } });
          } else if (pathname === "/modules/a.js") {
            await route.fulfill({
              body: manipulating,
              contentType: "text/javascript",
              headers: { "access-control-allow-origin": "*" },
            });
          } else {
            await route.fulfill({ body: "", status: 404 });
          }
        }),
      );

      const tab = yield* Effect.map(Effect.orDie(chrome.page(context)), watched);

      return yield* Effect.promise(async () => {
        const life: Life = {
          entry: "a",
          hash: `#${nonce}`,
          live: settled,
          modules: {},
          name: "manipulating",
          routes: [routeOf("a")],
        };

        await tab.goto(`${origin}/`);
        await tab.evaluate(
          ({ hash, load }) => {
            document.body.style.width = "3000px";
            window.life = load;
            window.openFrame(hash);

            const frame = document.querySelector("iframe");

            frame?.setAttribute("style", `${frame.getAttribute("style") ?? ""};margin-left:1000px`);
          },
          { hash: life.hash, load: loadOf(life) },
        );
        await posted(tab, ["registered"]);
        await tab.evaluate(
          (message) => {
            window.send(message);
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
            typeIdentifier: "urn:qti-pie:test:manipulating",
          },
        );
        await posted(tab, ["ready"]);

        const stopped = await quiet(tab);

        await tab.evaluate(() => {
          window.scrollTo(1000, 0);
        });

        const standing = () =>
          tab.evaluate((): Standing => ({ history: history.length, href: location.href, scrollX }));
        const session = await context.newCDPSession(tab);

        await session.send("Emulation.setTouchEmulationEnabled", {
          enabled: true,
          maxTouchPoints: 1,
        });

        const box = await tab.locator("iframe").boundingBox();
        const aim = { x: (box?.x ?? 0) + 300, y: (box?.y ?? 0) + 100 };
        const framed = frameOf(tab);

        await framed?.evaluate(() => {
          const root = document.documentElement;

          root.dataset["downs"] = "0";
          window.addEventListener(
            "pointerdown",
            (event) => {
              if (event.isTrusted) {
                root.dataset["downs"] = String(Number(root.dataset["downs"] ?? "0") + 1);
              }
            },
            { capture: true },
          );
        });

        const downs = async (): Promise<number> =>
          (await framed?.evaluate(() => Number(document.documentElement.dataset["downs"]))) ?? -1;
        const rendered = () =>
          tab.evaluate(async () => {
            const { promise, resolve } = Promise.withResolvers<boolean>();

            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                resolve(true);
              });
            });
            await promise;
          });
        const tappedIn = async (taps: number): Promise<boolean> => {
          const seen = await downs();

          await session.send("Input.dispatchTouchEvent", {
            touchPoints: [aim],
            type: "touchStart",
          });
          await session.send("Input.dispatchTouchEvent", { touchPoints: [], type: "touchEnd" });

          if ((await downs()) > seen) {
            return true;
          }

          if (taps <= 1) {
            return false;
          }

          await rendered();

          return await tappedIn(taps - 1);
        };
        const settledAt = async (last: Standing, reads: number): Promise<Standing> => {
          await rendered();

          const now = await standing();

          return now.scrollX === last.scrollX || reads <= 1 ? now : await settledAt(now, reads - 1);
        };
        const tapped = await tappedIn(swipe.taps);

        const across = async (by: number) => {
          const before = await standing();
          const downsBefore = await downs();
          const moves = Array.from({ length: swipe.steps }, (_unused, step) => ({
            touchPoints: [{ x: aim.x + (by * (step + 1)) / swipe.steps, y: aim.y }],
            type: "touchMove" as const,
          }));

          await session.send("Input.dispatchTouchEvent", {
            touchPoints: [aim],
            type: "touchStart",
          });
          await Effect.runPromise(
            Effect.forEach(
              moves,
              (move) => Effect.promise(() => session.send("Input.dispatchTouchEvent", move)),
              { discard: true },
            ),
          );
          await session.send("Input.dispatchTouchEvent", { touchPoints: [], type: "touchEnd" });

          const after = await settledAt(await standing(), swipe.reads);

          return { after, before, landed: (await downs()) > downsBefore };
        };
        const left = await across(-swipe.by);
        const right = await across(swipe.by);

        await session.detach();

        const computed =
          (await frameOf(tab)?.evaluate(() => {
            const sheet = document.createElement("style");

            sheet.textContent = "html{overscroll-behavior:auto!important}";
            document.head.append(sheet);

            return getComputedStyle(document.documentElement).overscrollBehaviorX;
          })) ?? "none found";

        return { computed, left, right, stopped, tapped };
      });
    }),
  );

/**
 * Live one life of the frame in a context of its own in `browser`: serve the test's page, the
 * frame page and the life's modules, each module with `Access-Control-Allow-Origin: *` as the
 * frame's CORS fetch needs, open the frame and live it. Give how many times the frame read its
 * `parent`, and each failure it posted, by its closed cause.
 *
 * @param browser Chrome.
 * @param page The frame page.
 * @param life The life.
 * @returns The reads and the failures.
 */
const lived = (browser: Browser, page: FramePage, life: Life) =>
  Effect.scoped(
    Effect.gen(function* living() {
      const context = yield* Effect.orDie(
        chrome.context(browser, { viewport: { height: 900, width: 1000 } }),
      );

      yield* Effect.promise(async () => {
        await context.addInitScript(counting);
        await context.route(`${origin}/**`, async (route) => {
          const { pathname } = new URL(route.request().url());
          const moduleKey =
            pathname.startsWith("/modules/") && pathname.endsWith(".js")
              ? pathname.slice("/modules/".length, -".js".length)
              : undefined;
          const body = moduleKey === undefined ? undefined : life.modules[moduleKey];

          if (pathname === "/") {
            await route.fulfill({ body: host, contentType: "text/html" });
          } else if (pathname === "/frame.html") {
            await route.fulfill({ body: page.html, headers: { ...page.headers } });
          } else if (body === undefined) {
            await route.fulfill({ body: "", status: 404 });
          } else if (body !== hung) {
            await route.fulfill({
              body,
              contentType: "text/javascript",
              headers: { "access-control-allow-origin": "*" },
            });
          }
        });
      });

      const tab = yield* Effect.map(Effect.orDie(chrome.page(context)), watched);

      return yield* Effect.promise(async () => {
        await tab.goto(`${origin}/`);
        await tab.evaluate(
          ({ hash, load }) => {
            window.life = load;
            window.openFrame(hash);
          },
          { hash: life.hash, load: loadOf(life) },
        );
        await life.live(tab);

        const count = await frameOf(tab)?.evaluate(() => window.parentReads ?? -1);
        const failures = await tab.evaluate(() =>
          window.posts.flatMap((message) => ("failure" in message ? [message.failure] : [])),
        );

        return { failures, reads: String(count) };
      });
    }),
  );

/**
 * How far the test moves the beacon's clock at each step, and how many steps the child works in
 * the frame and then rests: seven minutes of work, beyond the idle limit, then six of rest.
 */
const presenceSteps = { by: 60_000, rest: 6, work: 7 } as const;

/**
 * Host the filling PCI on {@link beaconHost} and live the child's presence: first the frame's
 * content grows and the frame settles its height, which the page lands, then the PCI's own
 * script clicks, dispatches a pointerdown and scrolls a box 25 times, then fires a change, whose
 * `changed` the frame posts after any `touched` those made, and the `touched` posts are counted;
 * then text is inserted into the PCI's text box as dictation inserts it, with no key and no
 * pointer (`Input.insertText`, its box focused by script), and the `touched` it makes counted up to
 * a mark the frame posts once its box holds the text: the frame posts in order, so a `touched` the
 * text made comes before the mark, and the count ends on the mark, never on a post that may not
 * come;
 * then, in each working step, clicks inside the frame until it has posted `touched` for one, which
 * it does once a beacon period has passed since the last, then moves the clock one step on and
 * runs the beacon's tick; then the resting steps with no input. Give the clock's time at each post
 * of the beacon.
 *
 * @param html The frame page's HTML.
 * @param headers The frame page's response headers.
 * @param relay Whether the page hands each `touched` to the beacon.
 * @returns The beacon's posts, by the clock's time, how many `touched` the PCI's own script made
 *   the frame post, and how many the dictated text did.
 */
const presentIn = (html: string, headers: Readonly<Record<string, string>>, relay: boolean) =>
  Effect.scoped(
    Effect.gen(function* present() {
      const browser = yield* Effect.orDie(chrome.browser);
      const context = yield* Effect.orDie(
        chrome.context(browser, { viewport: { height: 600, width: 800 } }),
      );

      yield* Effect.promise(() =>
        context.route(`${origin}/**`, async (route) => {
          const { pathname } = new URL(route.request().url());

          if (pathname === "/") {
            await route.fulfill({ body: beaconHost, contentType: "text/html" });
          } else if (pathname === "/frame.html") {
            await route.fulfill({ body: html, headers: { ...headers } });
          } else if (pathname === "/modules/a.js") {
            await route.fulfill({
              body: filling,
              contentType: "text/javascript",
              headers: { "access-control-allow-origin": "*" },
            });
          } else {
            await route.fulfill({ body: "", status: 404 });
          }
        }),
      );

      const tab = yield* Effect.map(Effect.orDie(chrome.page(context)), watched);
      const life: Life = {
        entry: "a",
        hash: `#${nonce}`,
        live: settled,
        modules: {},
        name: "filling",
        routes: [routeOf("a")],
      };

      yield* Effect.promise(async () => {
        await tab.goto(`${origin}/`);
        await tab.evaluate(
          ({ hash, load, relayed }) => {
            window.relay = relayed;
            window.life = load;
            window.openFrame(hash);
          },
          { hash: life.hash, load: loadOf(life), relayed: relay },
        );
        await posted(tab, ["registered"]);
        await tab.evaluate(
          (message) => {
            window.send(message);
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
            typeIdentifier: "urn:qti-pie:test:filling",
          },
        );
        await posted(tab, ["ready"]);
      });

      const scripted = yield* Effect.promise(async () => {
        const heights = await tab.evaluate(
          () => window.posts.filter(({ kind }) => kind === "height").length,
        );

        await frameOf(tab)?.evaluate(() => {
          const grown = document.createElement("div");

          grown.style.height = "300px";
          document.body.append(grown);
        });
        await awaited(
          tab,
          "the frame's next height or a failure",
          ([before = ""]) =>
            window.posts.filter(({ kind }) => kind === "height").length > Number(before) ||
            window.posts.some(({ kind }) => kind === "failed"),
          [String(heights)],
          planted,
        );
        await frameOf(tab)?.evaluate(async () => {
          const scroller = document.querySelector('[data-part="scroller"]');
          const pressed = document.querySelector<HTMLElement>('[data-part="pad"]');
          const scrolled = async (left: number): Promise<void> => {
            if (scroller === null || left === 0) {
              return;
            }

            const { promise, resolve } = Promise.withResolvers<boolean>();

            scroller.addEventListener(
              "scroll",
              () => {
                resolve(true);
              },
              { once: true },
            );
            scroller.scrollBy(0, 20);
            await promise;
            await scrolled(left - 1);
          };

          pressed?.click();
          pressed?.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
          await scrolled(25);
          document
            .querySelector("[data-pci-dom]")
            ?.dispatchEvent(
              new CustomEvent("qti-interaction-changed", { detail: { value: { base: null } } }),
            );
        });
        await posted(tab, ["changed"]);

        return await tab.evaluate(
          () => window.posts.filter(({ kind }) => kind === "touched").length,
        );
      });
      const dictated = yield* Effect.promise(async () => {
        const before = await tab.evaluate(
          () => window.posts.filter(({ kind }) => kind === "touched").length,
        );
        const input = await tab.context().newCDPSession(tab);

        await frameOf(tab)?.evaluate(() => {
          document.querySelector<HTMLTextAreaElement>('[data-part="text"]')?.focus();
        });
        await input.send("Input.insertText", { text: "seven" });
        await input.detach();
        await frameOf(tab)?.evaluate(() => {
          parent.postMessage(
            {
              kind: "dictated",
              text: document.querySelector<HTMLTextAreaElement>('[data-part="text"]')?.value,
            },
            "*",
          );
        });
        await posted(tab, ["dictated"]);

        return await tab.evaluate((seen) => {
          const at = window.posts.findIndex(({ kind }) => kind === "dictated");

          return window.posts.slice(0, at).filter(({ kind }) => kind === "touched").length - seen;
        }, before);
      });
      const pad = tab.locator("iframe").contentFrame().locator('[data-part="pad"]');
      const touchedOnce = async (touches: number): Promise<void> => {
        await pad.click();

        const seen = await tab.evaluate(
          () => window.posts.filter(({ kind }) => kind === "touched").length,
        );

        if (seen < touches) {
          await touchedOnce(touches);
        }
      };
      const step = (touches: number) =>
        Effect.promise(async () => {
          await touchedOnce(touches);
          await tab.evaluate((by) => {
            window.tick?.(by);
          }, presenceSteps.by);
        });
      const rest = Effect.promise(() =>
        tab.evaluate((by) => {
          window.tick?.(by);
        }, presenceSteps.by),
      );

      yield* Effect.forEach(
        Array.from({ length: presenceSteps.work }, (_unused, index) => index + 1),
        step,
        { discard: true },
      );
      yield* Effect.forEach(Array.from({ length: presenceSteps.rest }), () => rest, {
        discard: true,
      });

      const posts = yield* Effect.promise(() => tab.evaluate(() => window.beaconPosts ?? []));

      return { dictated, posts, scripted };
    }),
  );

describe("plate's PCI frame page in Chrome", () => {
  it.live(
    "reads its window's `parent` once over every way the frame lives, and not at all with no nonce",
    () =>
      Effect.scoped(
        Effect.gen(function* counted() {
          const browser = yield* Effect.orDie(chrome.browser);
          const page = yield* Effect.promise(() =>
            Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto))),
          );
          const reads = yield* Effect.forEach(lives, (life) =>
            Effect.map(lived(browser, page, life), ({ reads: count }) => `${life.name}: ${count}`),
          );

          assert.deepStrictEqual(
            reads,
            lives.map(({ hash, name }) => `${name}: ${hash === "" ? "0" : "1"}`),
            "the boot reads `parent` once, as `host`, before any PCI's code runs, and no path of the frame's life reads it again",
          );
        }),
      ),
  );

  it.live(
    "reaches the contracting PCI's fixed point in plate's frame page within three posts after its ready, and holds the frame to what a PCI drew, all of it shown, in every seed page",
    () =>
      Effect.scoped(
        Effect.gen(function* fitted() {
          const browser = yield* Effect.orDie(chrome.browser);
          const page = yield* Effect.promise(() =>
            Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto))),
          );
          const plates = yield* laidIn(browser, page.html, page.headers, {
            module: contracting,
            name: "plate's own page",
          });
          const fits = yield* Effect.forEach(
            seeds,
            (framed) =>
              Effect.map(
                laidIn(browser, framed.page(page.html), page.headers, framed),
                (laid) => `${framed.name}: ${fitOf(laid)}`,
              ),
            { concurrency: framesAtOnce },
          );

          assert.strictEqual(
            endOf(plates),
            "632 for 624, posted 632 last, at most 3 posts after ready",
            "the boot measures the body the PCI's content sits in, so plate's page ends at 300 px over `50vh`'s fixed point with the body's 8 px margins, 632, the content's bottom at 624, in at most three posts after the PCI's `ready`",
          );
          assert.deepStrictEqual(
            fits.filter((verdict) => !verdict.endsWith(": fits")),
            [],
            "whatever a seed page declares on the root, the body and the body's div, the body's box, or the wrapper's where a PCI's script holds the body, is as tall as what is in it and the boot's declarations keep it shown, so each frame presents its PCI, fails nothing, stops posting, is as tall as what the PCI drew or taller and posted so last, shows the child the content's top, middle, bottom, left and right, no box over any of them transparent, ends the root's box within a pixel of the frame's bottom, and, where the content grows or shrinks once the frame's posts stop, follows it with at most a pixel more room below it than before: on a frame that observes the root alone, the seeds that move the root's or the body's height, position or layout clipped the content, ratcheted or failed by name; and without any one of the boot's declarations on the root, the body or the wrapper, or its hold of the root's box, a seed hides a point of the content, clips it, ratchets or ends the root off the frame. Each page that does not fit is listed here by its name and verdict",
          );
        }),
      ),
  );

  it.live(
    "ends its posts within two episodes' bound in every page whose content answers each height the frame takes, and at that bound where the content grows at each of the frame's moves for good",
    () =>
      Effect.scoped(
        Effect.gen(function* bounded() {
          const browser = yield* Effect.orDie(chrome.browser);
          const page = yield* Effect.promise(() =>
            Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto))),
          );
          const ends = yield* Effect.forEach(
            [...answered, ...unending],
            (framed) =>
              Effect.map(
                laidIn(browser, framed.page(page.html), page.headers, framed),
                (laid) => `${framed.name}: ${boundOf(laid)}`,
              ),
            { concurrency: framesAtOnce },
          );

          assert.deepStrictEqual(
            ends
              .slice(0, answered.length)
              .filter((end) => !regex(": ends after \\d+ heights$").test(end)),
            [],
            "a `resize` listener's answer, written at once, in an animation frame or in a task, lands before the frame judges its move's echo, so it begins no episode of its own and the frame posts at most two episodes' heights after the PCI's `ready`, the one its first post begins and the one its content's rest grants, and then none. Each page whose posts never stop, or that posts more, is listed here by its name and end",
          );
          assert.deepStrictEqual(
            ends.slice(answered.length),
            unending.map(({ name }) => `${name}: ends after ${String(postBound)} heights`),
            "content that grows at each of the frame's moves for good once the posts stop, at once, in an animation frame or in a task, takes every height of both episodes from that change, twenty, and then none: at nine posts an episode the frame posted eighteen, at eleven twenty-two",
          );
        }),
      ),
  );

  it.live(
    "posts its content's height, which the island writes as the frame's, in a frame whose realm has no member past the hosts' browser floor",
    () =>
      Effect.scoped(
        Effect.gen(function* floored() {
          const browser = yield* Effect.orDie(chrome.browser);
          const page = yield* Effect.promise(() =>
            Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto))),
          );
          const context = yield* Effect.orDie(
            chrome.context(browser, { viewport: { height: 900, width: 1000 } }),
          );

          yield* Effect.promise(async () => {
            await context.route(`${origin}/**`, async (route) => {
              const { pathname } = new URL(route.request().url());

              if (pathname === "/") {
                await route.fulfill({ body: host, contentType: "text/html" });
              } else if (pathname === "/frame.html") {
                await route.fulfill({ body: page.html, headers: { ...page.headers } });
              } else if (pathname === "/modules/a.js") {
                await route.fulfill({
                  body: "define(function () { return 1; });",
                  contentType: "text/javascript",
                  headers: { "access-control-allow-origin": "*" },
                });
              } else {
                await route.fulfill({ body: "", status: 404 });
              }
            });
          });

          const tab = yield* Effect.map(Effect.orDie(chrome.page(context)), watched);

          return yield* Effect.promise(async () => {
            await tab.goto(`${origin}/`);
            await tab.evaluate(
              ({ hash, load }) => {
                window.life = load;
                window.openFrame(hash);
              },
              {
                hash: `#${nonce}`,
                load: {
                  ...loadOf({
                    entry: "a",
                    hash: `#${nonce}`,
                    live: async () => {},
                    modules: {},
                    name: "floored",
                    routes: [routeOf("a")],
                  }),
                  markup: '<div style="height:400px"></div>',
                  templates: [],
                },
              },
            );
            await posted(tab, ["failed", "registered"]);

            const frame = frameOf(tab);

            await frame?.evaluate(() => {
              requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                  window.parent.postMessage({ kind: "settled", nonce: "n1" }, "*");
                });
              });
            });
            await posted(tab, ["settled"]);

            const reached = await frame?.evaluate(reachedMembers, laterMembers);
            const inFrame = await frame?.evaluate(() => ({
              extent: Math.ceil(
                document.body.getBoundingClientRect().bottom +
                  Number.parseFloat(getComputedStyle(document.body).marginBottom),
              ),
            }));
            const island = await tab.evaluate(() => ({
              kinds: window.posts
                .map((message) => message.kind)
                .filter((kind) => kind !== "height" && kind !== "settled"),
              written: document.querySelector("iframe")?.getAttribute("height"),
            }));

            assert.deepStrictEqual(
              { ...inFrame, ...island, reached },
              {
                extent: 416,
                kinds: ["booted", "registered"],
                reached: "",
                written: "416",
              },
              "with no member of the floor's roster, the frame posts its content's extent, 400 px and the body's margins, the bottom of the body's margin box, and the island writes it as the frame's height",
            );
          });
        }),
      ),
  );

  it.live(
    "holds a sideways swipe on a PCI whose parts leave the pan to the browser: the host page's address, history and scroll stand as they were, either way",
    () =>
      Effect.gen(function* held() {
        const page = yield* Effect.promise(() =>
          Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto))),
        );
        const { computed, left, right, stopped, tapped } = yield* swipedIn(page.html, page.headers);

        assert.deepStrictEqual(
          { stopped, tapped },
          { stopped: true, tapped: true },
          `the manipulating PCI's frame stops posting short of ${String(unsettledPosts)} posts, and a tap at its middle reaches its document within ${String(swipe.taps)} taps`,
        );
        assert.strictEqual(
          computed,
          "none",
          "the frame's root holds overscroll-behavior-x at none, though a PCI's sheet sets it back to auto, !important",
        );
        assert.isTrue(
          left.landed && right.landed,
          "each swipe's finger went down in the PCI's frame, as the tap before them proved the browser routes a touch there",
        );
        assert.deepStrictEqual(
          left.after,
          left.before,
          "a swipe to the left on the PCI's band, which cannot scroll sideways, moves neither the host page's scroll, nor its address, nor its history",
        );
        assert.deepStrictEqual(
          right.after,
          right.before,
          "a swipe to the right does neither either",
        );
      }),
  );

  it.live(
    "names a module's throw, as it loads or in its factory, by its message and its script's file and line, never masked",
    () =>
      Effect.scoped(
        Effect.gen(function* named() {
          const browser = yield* Effect.orDie(chrome.browser);
          const page = yield* Effect.promise(() =>
            Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto))),
          );
          const thrown = lives.filter(({ name }) => name.includes("throws"));
          const failures = yield* Effect.forEach(thrown, (life) =>
            Effect.map(lived(browser, page, life), (seen) => seen.failures),
          );

          assert.deepStrictEqual(
            failures,
            [
              [
                {
                  cause: "threw",
                  column: 7,
                  line: 1,
                  message: "Uncaught Error: thrown while loading",
                  module: "a",
                  url: `${origin}/modules/a.js`,
                },
              ],
              [
                {
                  cause: "threw",
                  column: 9,
                  line: 2,
                  message: "Uncaught Error: thrown in its factory",
                  url: `${origin}/modules/a.js`,
                },
              ],
            ],
            "the module scripts are fetched with CORS, so Chrome gives each error its message, file, line and column, which the frame posts as threw: as the script runs, its location's failure; in its factory, run after every script loaded, the frame's",
          );
        }),
      ),
  );

  it.live(
    "keeps plate's presence beacon posting past the idle limit while the child's input lands only inside the PCI's frame, and lets it stop once that input stops",
    () =>
      Effect.gen(function* alive() {
        const page = yield* Effect.promise(() =>
          Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto))),
        );
        const {
          dictated,
          posts: relayed,
          scripted,
        } = yield* presentIn(page.html, page.headers, true);
        const { posts: dropped } = yield* presentIn(page.html, page.headers, false);
        const every = (until: number): readonly number[] =>
          Array.from(
            { length: until / presenceSteps.by + 1 },
            (_unused, at) => at * presenceSteps.by,
          );
        const lastTouch = (presenceSteps.work - 1) * presenceSteps.by;

        assert.deepStrictEqual(
          relayed,
          every(lastTouch + presenceIdleMillis - presenceSteps.by),
          "with the frame's touched handed to the beacon, it posts at each step through seven minutes of input inside the frame, past the five-minute idle limit, and stops five minutes after the last",
        );
        assert.strictEqual(
          scripted,
          0,
          "the frame settling its own height as its content grows, and the PCI's own script, an element.click(), a dispatched pointerdown and 25 scrolls of a box, post no touched: only the user's input is presence",
        );
        assert.strictEqual(
          dictated,
          1,
          "text inserted as dictation inserts it, with no key and no pointer (Input.insertText), posts touched once, by its beforeinput",
        );
        assert.deepStrictEqual(
          dropped,
          every(presenceIdleMillis - presenceSteps.by),
          "without the relay the page's window hears none of the input inside the frame, and the beacon stops at the idle limit",
        );
      }),
  );
});
