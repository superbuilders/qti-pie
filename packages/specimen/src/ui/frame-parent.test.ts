/**
 * Plate's PCI frame page (`@qti-pie/plate/ui/pci-frame`) in headless Google Chrome: its boot reads
 * its window's `parent` exactly once, as `host`, over every way the frame lives, the boot's own
 * read the only one. Every frame of the page has a counting getter put in place of `parent` before
 * any of its scripts run, so a read that reaches the window by any path at all, a value, a `this`,
 * an event's window, counts, which no scan of the boot's source and no model of the page can miss.
 *
 * The page is the island's part of plate's frame protocol: it answers the frame's `booted` with a
 * `load` of a life's routes, posts the life's messages, and writes each posted height as the
 * frame's height. The lives are the boot's: its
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
 * The page holds a sideways swipe for every PCI: on a host page scrolled sideways, a finger swiped
 * either way across an author's PCI whose parts leave the pan to the browser (`touch-action:
 * manipulation`) moves neither the host page's scroll nor its address nor its history, by the
 * boot's pin of the root's `overscroll-behavior-x` (without it, Chrome chains the pan out of the
 * frame and scrolls the host page by the swipe).
 *
 * The frame relays the child's input as `touched`: on a page running plate's presence beacon on a
 * clock the test moves, clicks inside the frame alone keep the beacon posting past its five-minute
 * idle limit, and it stops five minutes after the last; where the page drops the frame's `touched`,
 * the beacon stops at the idle limit, since the page's window hears no input inside the frame.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import type { PrimaryWait, ScriptRoute } from "@qti-pie/plate";
import { Effect } from "effect";
import { Digest } from "effect/crypto";
import type { Browser, Page } from "playwright-core";
import {
  isChildInput,
  presenceBeaconPeriodMillis,
  presenceIdleMillis,
  presenceInputEvents,
  runPresenceBeacon,
} from "@qti-pie/plate/ui/client";
import { chromeFor } from "#specimen/ui/chrome.ts";
import { awaited, watched } from "#specimen/ui/frame-messages.ts";
import { laterMembers, reachedMembers } from "@qti-pie/plate/test/browser-floor";
import { framePage, landHeight, selfAncestor } from "@qti-pie/plate/ui/pci-frame";
import type { FramePage } from "@qti-pie/plate/ui/pci-frame";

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
const chrome = chromeFor((_step, cause) => cause);

/**
 * The origin the test's page and its frame are served at, by the test's own routes.
 */
const origin = "https://frame.test";

/**
 * The frame's nonce.
 */
const nonce = "n1";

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
 * The test's page: the island, which answers the frame's `booted` with the life's `load`, records
 * every message the frame posts, writes each height it posts as the frame's height and acknowledges
 * it with plate's island's own acknowledgment, `landHeight`, written into its script, and posts the
 * frame whatever the test hands `send`.
 */
const host = `<!doctype html><html><body style="margin:0"><script>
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
const isChildInput = ${String(isChildInput)};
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
type Route = ScriptRoute<string>;

/**
 * A module the page never answers: its script neither loads nor fails, so only a wait before a
 * fallback ends its load.
 */
const hung: unique symbol = Symbol("hung");

/**
 * One life of the frame: its URL's fragment, the island's `load` for it, the module files the
 * page serves by name (a name it serves nothing for is a script that does not load, and one it
 * holds {@link hung} for a script whose request it never answers), and what the test does once the
 * frame has said how its load came out.
 */
interface Life {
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
const loadOf = (life: Life): IslandMessage => {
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
const routeOf = (id: string): Route => ({
  id,
  kind: "primary",
  primary: `${origin}/modules/${id}.js`,
});

/**
 * A route of one primary location and a fallback after it, `modules/fallback.js`, which alone
 * holds a wait for the primary (reading `pci-wait-before-fallback`).
 *
 * @param id The route's id.
 * @param wait The primary's wait before the fallback.
 * @returns The route.
 */
const fallingBackOf = (id: string, wait: PrimaryWait): Route => ({
  fallback: `${origin}/modules/fallback.js`,
  id,
  kind: "primary-then-fallback",
  primary: `${origin}/modules/${id}.js`,
  wait,
});

/**
 * The errors a life throws on purpose, which end no wait: a module's while it loads or in its
 * factory, and the PCI's own after it runs, which the whole life throws and rejects.
 */
const planted: readonly string[] = [
  "thrown while loading",
  "thrown in its factory",
  "thrown after the PCI runs",
  "rejected after the PCI runs",
];

/**
 * Wait until the frame has posted a message of one of some kinds, or fail, naming them and the
 * page, once a document of the page throws an error no life plants ({@link awaited}).
 *
 * @param page The page, {@link watched}.
 * @param kinds The kinds.
 * @returns Once it has.
 */
const posted = (page: Page, kinds: readonly string[]): Promise<void> =>
  awaited(
    page,
    `the frame's ${kinds.join(" or ")}`,
    (wanted) => window.posts.some((message) => wanted.includes(message.kind)),
    kinds,
    planted,
  );

/**
 * The frame of the page, its PCI's.
 *
 * @param page The page.
 * @returns The frame.
 */
const frameOf = (page: Page) => page.frames().find((each) => each.url().includes("frame.html"));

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
 * Wait for the frame's load to come out, ready to register or failed.
 *
 * @param page The page.
 * @returns Once it has.
 */
const settled = async (page: Page): Promise<void> => {
  await posted(page, ["registered", "failed"]);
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
    routes: [fallingBackOf("a", { kind: "none" })],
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
    routes: [fallingBackOf("a", { kind: "seconds", seconds: 1 })],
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
      await page
        .locator("iframe")
        .contentFrame()
        .locator("body")
        .waitFor({ state: "attached", timeout: 0 });
    },
    modules: {},
    name: "no nonce",
    routes: [],
  },
];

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
     * How many times the frame's `parent` has been read.
     */
    readonly parentReads?: number;
    /**
     * Every message the frame posted the page, in order.
     */
    posts: { readonly kind: string }[];
    /**
     * Post the frame a message, as the island.
     */
    send: (message: IslandMessage) => void;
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
 * A PCI that draws content which contracts with its viewport, 300 px over `50vh`: a frame whose
 * root's geometry is unpinned sizes from its own height and runs away, or stalls where a host's
 * stylesheet ties the root to the viewport.
 */
const contracting = `
define(["qtiCustomInteractionContext"], function (context) {
  context.register({
    getInstance: function (dom, configuration) {
      var instance = { getResponse: function () { return null; }, getState: function () { return ""; } };
      dom.innerHTML = '<div style="height:300px"></div><div style="height:50vh"></div>';
      configuration.onready(instance, "");
      return instance;
    },
    typeIdentifier: "urn:qti-pie:test:contracting",
  });
});
`;

/**
 * A host's own stylesheet in the frame page it builds, as a player's might carry: the root and the
 * body at the viewport's full height with margins, the body at least as tall as the viewport, and
 * the root zoomed and clipping, each a property the boot's pins hold.
 */
const hostSheet =
  "<style>html,body{height:100%;margin:8px}body{min-height:100vh}html{zoom:1.5;overflow:hidden}</style>";

/**
 * RED's frame pages whose own stylesheet takes the body out of the root's flow or sizes it from
 * the root (RED i7‴, on main too, where each posted 0 px or nothing, the content out of reach): the
 * body fixed or absolute with insets 0, scrolling what it holds; an app shell whose root is a
 * column flexbox and whose body takes `flex: 1 1 0` with `min-height: 0`; a grid shell of one
 * `100vh` row; and the body's size contained.
 */
const outOfFlow = [
  "body{position:fixed;inset:0;overflow:auto;margin:0}",
  "body{position:absolute;inset:0;overflow:auto;margin:0}",
  "html{display:flex;flex-direction:column}body{flex:1 1 0;min-height:0;overflow:auto;margin:0}",
  "html{display:grid;grid-template-rows:100vh}body{overflow:auto;margin:0}",
  "body{contain:size;overflow:auto}",
] as const;

/**
 * COLD's frame pages whose root or body carries an `!important` declaration of a pinned property
 * in its own `style` attribute, which outranks the boot's pins (COLD's 3441 review, on main too,
 * where the frame stayed at 150 px, its content clipped): the root's height, the body's minimum
 * height, and the root's overflow, by its shorthand.
 */
const outranking = [
  { attribute: 'style="height:100%!important"', element: "<html" },
  { attribute: 'style="min-height:100vh !important"', element: "<body" },
  { attribute: 'style="overflow:hidden!important"', element: "<html" },
] as const;

/**
 * The failure a frame posts where a page's own style attribute outranks a pin, by its closed cause,
 * as the frame reports it.
 *
 * @param name The element, `root` or `body`.
 * @param property The pinned property.
 * @returns The failure, as the test lists a frame's posts.
 */
const outranked = (name: string, property: string): string =>
  `failed {"cause":"unpinned","element":"${name}","property":"${property}"}`;

/**
 * The contracting PCI with a script of its own run once it has drawn, by what it does: RED i10's
 * ways past a reading of the body's style attribute, each holding the body at 200 px, its content
 * overflowing it: a shadow root's `:host` rule (K3), an attribute whose `!important` a comment
 * follows (K4) or a CSS escape spells (K7), and a body the script replaces with one of its own
 * (Q11).
 */
const outrankingScripts = [
  {
    name: "K3 a shadow root's :host rule",
    script:
      'var shadow = document.body.attachShadow({ mode: "open" }); shadow.innerHTML = "<style>:host{height:200px!important;display:block}</style><slot></slot>";',
  },
  {
    name: "K4 a comment after !important",
    script: 'document.body.setAttribute("style", "height:200px !important/**/");',
  },
  {
    name: "K7 !important escaped",
    script: 'document.body.setAttribute("style", "height:200px !\\\\69mportant");',
  },
  {
    name: "Q11 a replaced body",
    script:
      'var body = document.createElement("body"); body.setAttribute("style", "height:200px !important"); body.append.apply(body, Array.prototype.slice.call(document.body.childNodes)); document.documentElement.replaceChild(body, document.body);',
  },
] as const;

/**
 * A PCI's script that holds the body at 200 px by a shadow root's `:host` maximum, its content
 * scrolling inside it (RED i10's K8).
 */
const maximumScript =
  'var shadow = document.body.attachShadow({ mode: "open" }); shadow.innerHTML = "<style>:host{max-height:200px!important;display:block;overflow:auto}</style><slot></slot>";';

/**
 * The contracting PCI, running a script of its own once it has drawn.
 *
 * @param script The script.
 * @returns The PCI's module.
 */
const contractingThen = (script: string): string =>
  contracting.replace("configuration.onready(", `${script}\n      configuration.onready(`);

/**
 * The first failure a frame posted, as the test lists a frame's posts, empty where none came.
 *
 * @param laid How the frame came out.
 * @returns The failure.
 */
const failureIn = (laid: Laid): string =>
  laid.posts.split(", ").find((each) => each.startsWith("failed ")) ?? "";

/**
 * Wait until the frame posts nothing for a second and a half.
 *
 * @param tab The page.
 * @param before How many messages the frame had posted at the last look.
 * @returns Once it is quiet.
 */
const quiet = async (tab: Page, before: number): Promise<void> => {
  await tab.waitForTimeout(1500);

  const now = await tab.evaluate(() => window.posts.length);

  if (now !== before) {
    await quiet(tab, now);
  }
};

/**
 * How one frame page comes out for the contracting PCI: each message the frame posted, in order,
 * by kind, a height by its pixels and a failure by its reason; the frame's height as the island
 * wrote it; the height of what the frame's document paints; and the title its document ends with,
 * where a PCI's script writes down what it saw.
 */
interface Laid {
  readonly content: number;
  readonly frame: string;
  readonly posts: string;
  readonly title: string;
}

/**
 * Where a frame page's life ends: the frame's height for its content's, the last height posted,
 * and whether at most three heights came after the PCI's `ready`.
 *
 * @param laid How it came out.
 * @returns The end, in words.
 */
const endOf = (laid: Laid): string => {
  const after = laid.posts.split(", ready, ")[1] ?? "";
  const heights = after.split(", ").filter((each) => each.startsWith("height "));
  const last = heights.at(-1)?.slice("height ".length) ?? "none";

  return `${laid.frame} for ${String(laid.content)}, posted ${last} last, ${heights.length <= 3 ? "at most 3" : String(heights.length)} posts after ready`;
};

/**
 * Serve a frame page and live the contracting PCI's frame in it until its posts stop: booted,
 * loaded, instantiated, and then no post for a second and a half.
 *
 * @param html The frame page's HTML.
 * @param headers The frame page's response headers.
 * @param module The PCI's module.
 * @returns How it came out.
 */
const laidIn = (html: string, headers: Readonly<Record<string, string>>, module: string) =>
  Effect.scoped(
    Effect.gen(function* laid() {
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
              body: module,
              contentType: "text/javascript",
              headers: { "access-control-allow-origin": "*" },
            });
          } else {
            await route.fulfill({ body: "", status: 404 });
          }
        }),
      );

      const tab = yield* Effect.map(Effect.orDie(chrome.page(context)), watched);

      return yield* Effect.promise(async (): Promise<Laid> => {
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
        await quiet(tab, -1);

        const posts = await tab.evaluate(() =>
          window.posts
            .map((message) => {
              if ("pixels" in message) {
                return `height ${String(message.pixels)}`;
              }

              return "failure" in message
                ? `failed ${JSON.stringify(message.failure)}`
                : message.kind;
            })
            .join(", "),
        );
        const frame = await tab.evaluate(
          () => document.querySelector("iframe")?.getAttribute("height") ?? "none",
        );
        const content =
          (await frameOf(tab)?.evaluate(() =>
            Math.ceil(document.documentElement.getBoundingClientRect().height),
          )) ?? -1;

        const title = (await frameOf(tab)?.evaluate(() => document.title)) ?? "";

        return { content, frame, posts, title };
      });
    }),
  );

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
 * How far a swipe moves, in CSS pixels, and in how many equal moves.
 */
const swipe = { by: 240, steps: 10 } as const;

/**
 * Serve a frame page, host the manipulating PCI in it on a host page wider than its viewport and
 * scrolled sideways to its middle, and swipe one finger sideways across the PCI each way, on a
 * devtools session with touch on: down at the PCI's middle, {@link swipe}'s moves, up, then the
 * page's animation frames until its scroll reads the same in two, any fling spent. Before the
 * first swipe, tap there until the frame's document hears the tap's trusted pointerdown, so the
 * browser routes a touch at that point into the frame, the page's own scroll to its middle
 * presented, and no swipe acts on a page the browser still hit-tests as it stood. Give where the
 * host page stood before and after each swipe, whether the swipe's finger went down in the frame,
 * and the frame root's computed `overscroll-behavior-x` under a PCI stylesheet that sets it back to
 * `auto`.
 *
 * @param html The frame page's HTML.
 * @param headers The frame page's response headers.
 * @returns The standings, before and after each way, and the computed value.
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
        await quiet(tab, -1);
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
        const tappedIn = async (): Promise<void> => {
          const seen = await downs();

          await session.send("Input.dispatchTouchEvent", {
            touchPoints: [aim],
            type: "touchStart",
          });
          await session.send("Input.dispatchTouchEvent", { touchPoints: [], type: "touchEnd" });

          if ((await downs()) === seen) {
            await rendered();
            await tappedIn();
          }
        };
        const settledAt = async (last: Standing): Promise<Standing> => {
          await rendered();

          const now = await standing();

          return now.scrollX === last.scrollX ? now : await settledAt(now);
        };

        await tappedIn();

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

          const after = await settledAt(await standing());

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

        return { computed, left, right };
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
            await route.fulfill({
              body: page.html,
              headers: { ...page.headersFor([selfAncestor]) },
            });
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
          "the frame's next height",
          (given) => window.posts.filter(({ kind }) => kind === "height").length > Number(given[0]),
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
    "holds the root's geometry by its own pins in any frame page: plate's, which carries none, a host's own with a stylesheet that would move it, and one whose policy refuses an inline style, which fails by name",
    () =>
      Effect.gen(function* pinned() {
        const page = yield* Effect.promise(() =>
          Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto))),
        );
        const plates = yield* laidIn(page.html, page.headersFor([selfAncestor]), contracting);
        const hosts = yield* laidIn(
          page.html.replace("<title></title>", `<title></title>${hostSheet}`),
          page.headersFor([selfAncestor]),
          contracting,
        );
        const policy = page.headersFor([selfAncestor])["Content-Security-Policy"] ?? "";
        const refused = yield* laidIn(
          page.html,
          {
            ...page.headersFor([selfAncestor]),
            "Content-Security-Policy": policy.replace(
              "style-src https: 'unsafe-inline'",
              "style-src https:",
            ),
          },
          contracting,
        );

        assert.notInclude(
          page.html,
          "<style>",
          "plate's frame page carries no stylesheet of its own",
        );
        assert.deepStrictEqual(
          {
            hosts: endOf(hosts),
            plates: endOf(plates),
            refused: refused.posts,
          },
          {
            hosts: endOf(plates),
            plates: "632 for 632, posted 632 last, at most 3 posts after ready",
            refused: 'failed {"cause":"pins"}',
          },
          "the boot puts its pins first in the head before any PCI code, so a host's frame page whose own stylesheet sets the root and the body to the viewport's height, with margins, a zoom and a clip, ends where plate's page ends, 632 for 632, the fixed point of 300 px over `50vh`, in at most three posts after the PCI's `ready` (341, then 487 or not, then 632, as Chrome's renderings fall); a page whose policy refuses an inline style leaves the pins no sheet, and the frame fails by name before it boots",
        );
      }),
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
                await route.fulfill({
                  body: page.html,
                  headers: { ...page.headersFor([selfAncestor]) },
                });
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
              root: Math.ceil(document.documentElement.getBoundingClientRect().height),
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
                kinds: ["booted", "registered"],
                reached: "",
                root: 416,
                written: "416",
              },
              "with no member of the floor's roster, the frame posts its root's border-box height, 400 px of content and the body's margins, and the island writes it as the frame's height",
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
        const { computed, left, right } = yield* swipedIn(
          page.html,
          page.headersFor([selfAncestor]),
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
                  cause: "route",
                  locations: [
                    {
                      cause: "threw",
                      column: 7,
                      line: 1,
                      message: "Uncaught Error: thrown while loading",
                      module: "a",
                      url: `${origin}/modules/a.js`,
                    },
                  ],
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
            "the module scripts are fetched with CORS, so Chrome gives each error its message, file, line and column, which the frame posts as threw: as the script runs, its route's failure at that location; in its factory, run after every script loaded, the frame's",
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
        } = yield* presentIn(page.html, page.headersFor([selfAncestor]), true);
        const { posts: dropped } = yield* presentIn(
          page.html,
          page.headersFor([selfAncestor]),
          false,
        );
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

  it.live(
    "fails by name where a page's root or body carries an !important style attribute on a pinned property, which outranks the boot's pins, so no height comes from its geometry: COLD's frame pages",
    () =>
      Effect.gen(function* refused() {
        const page = yield* Effect.promise(() =>
          Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto))),
        );
        const scripted = yield* Effect.forEach(outrankingScripts, ({ name, script }) =>
          Effect.map(
            laidIn(page.html, page.headersFor([selfAncestor]), contractingThen(script)),
            (laid) => `${name}: ${failureIn(laid)}`,
          ),
        );
        const maximum = yield* laidIn(
          page.html,
          page.headersFor([selfAncestor]),
          contractingThen(maximumScript),
        );
        const ends = yield* Effect.forEach(outranking, ({ attribute, element }) =>
          Effect.map(
            laidIn(
              page.html.replace(element, `${element} ${attribute}`),
              page.headersFor([selfAncestor]),
              contracting,
            ),
            (laid) => `${element} ${attribute}: ${failureIn(laid)}`,
          ),
        );
        assert.deepStrictEqual(
          ends,
          [
            `<html ${outranking[0].attribute}: ${outranked("root", "height")}`,
            `<body ${outranking[1].attribute}: ${outranked("body", "min-height")}`,
            `<html ${outranking[2].attribute}: ${outranked("root", "overflow-y")}`,
          ],
          "the boot reads each pin's computed value on the root and the body, and the height by its effect where the content overflows the element, before it boots and at each observation: a page whose attribute outranks a pin fails by name, the property and the element, at boot or at the first observation that finds it, a `100vh` minimum once the frame's viewport has a height, a root held at the frame's height once its content overflows it; unpinned, the frame stood at 150 px, its content clipped (COLD's 3441 review)",
        );
        assert.deepStrictEqual(
          scripted,
          outrankingScripts.map(({ name }) => `${name}: ${outranked("body", "height")}`),
          "a PCI's script that holds the body at 200 px over its 300 px and 50vh, from a shadow root's `:host` rule, an attribute whose `!important` a comment follows or a CSS escape spells, or a body of its own in place of the page's, fails by name at the next observation: the boot moves its own height for the body in a layer before its pins and finds the body's height unmoved, whatever the declaration that outranks it says or where it sits. Read from the body's style attribute as the boot found it, each posted 216 px with no failure, the content clipped (RED i10's K3, K4, K7 and Q11)",
        );
        assert.strictEqual(
          failureIn(maximum),
          outranked("body", "max-height"),
          "a shadow root's `:host` maximum of 200 px is named as the maximum it is, since every pin's computed value is read before the height's effect is: read with the height first, it was named as the height (RED i10's K8)",
        );
      }),
  );

  it.live(
    "posts no failure for a page whose root and body transition their height, `interpolate-size` letting it run from `auto`, since the boot's own reads of its pins start no transition: CLEAN i10r",
    () =>
      Effect.gen(function* tweened() {
        const page = yield* Effect.promise(() =>
          Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto))),
        );
        const laid = yield* laidIn(
          page.html.replace(
            "<title></title>",
            "<title></title><style>:root{interpolate-size:allow-keywords}html,body{transition:height 1s}</style>",
          ),
          page.headersFor([selfAncestor]),
          contracting,
        );

        assert.deepStrictEqual(
          { ends: endOf(laid), failure: failureIn(laid) },
          { ends: "632 for 632, posted 632 last, at most 3 posts after ready", failure: "" },
          "the contracting PCI's 300 px and 50vh overflow the frame on the way to their fixed point, so the boot moves its own height for the root to see whether its pin holds, and sets the root's and the body's transition to none while it does and while the move comes out: no transition starts, the height read is the cascade's, and the frame reaches 632 with no failure. Moved with the page's transition in force, the root's height ran a tween from auto, read unmoved, and the frame failed by name with nothing outranking its pins (CLEAN i10r)",
        );
      }),
  );

  it.live(
    "probes no pin while the root or the body runs a transition, so a page's own transition, `!important` or not, is neither cut short nor read as an outranked pin, and names a height held taller than the content: RED i10r's Q15, K10 and K11, and CLEAN i10r's fade",
    () =>
      Effect.gen(function* deferred() {
        const page = yield* Effect.promise(() =>
          Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto))),
        );
        const q15 = yield* laidIn(
          page.html
            .replace("<html", '<html style="transition:all 1s !important"')
            .replace(
              "<title></title>",
              "<title></title><style>:root{interpolate-size:allow-keywords}</style>",
            ),
          page.headersFor([selfAncestor]),
          contracting,
        );
        const fade = yield* laidIn(
          page.html.replace(
            "<title></title>",
            "<title></title><style>html{transition:background-color 2s linear}</style>",
          ),
          page.headersFor([selfAncestor]),
          contractingThen(
            'document.documentElement.style.backgroundColor = "rgb(0, 0, 255)"; setTimeout(function () { document.title = document.documentElement.getAnimations().map(function (each) { return each.playState; }).join() || "none"; }, 1000);',
          ),
        );
        const b8 = yield* laidIn(
          page.html
            .replace("<body", '<body style="height:200px!important"')
            .replace(
              "<title></title>",
              "<title></title><style>@keyframes pulse{from{background:#fff}to{background:#eee}}body{animation:pulse 1s infinite alternate}</style>",
            ),
          page.headersFor([selfAncestor]),
          contracting,
        );
        const k10 = yield* laidIn(
          page.html.replace("<body", '<body style="height:5000px!important"'),
          page.headersFor([selfAncestor]),
          contracting,
        );
        const k11 = yield* laidIn(
          page.html,
          page.headersFor([selfAncestor]),
          contractingThen(
            'var shadow = document.body.attachShadow({ mode: "open" }); shadow.innerHTML = "<style>:host{height:5000px!important;display:block}</style><slot></slot>";',
          ),
        );

        assert.deepStrictEqual(
          {
            b8: failureIn(b8),
            fade: { ends: endOf(fade), failure: failureIn(fade), running: fade.title },
            k10: failureIn(k10),
            k11: failureIn(k11),
            q15: { ends: endOf(q15), failure: failureIn(q15) },
          },
          {
            b8: outranked("body", "height"),
            fade: {
              ends: "632 for 632, posted 632 last, at most 3 posts after ready",
              failure: "",
              running: "running",
            },
            k10: outranked("body", "height"),
            k11: outranked("body", "height"),
            q15: { ends: "632 for 632, posted 632 last, at most 3 posts after ready", failure: "" },
          },
          "a probe sets its own transition to none on the element it moves, which cancels a transition of the element's own running then, and which an `!important` transition in the element's style attribute outranks, the move then running a tween: so the boot probes no pin while the root or the body runs a transition, and checks them once each has ended, an event. A page whose root's style attribute carries `transition: all 1s !important` beside `interpolate-size: allow-keywords` reaches 632 with no failure; probed through its tween, the root read unmoved and every PCI on the page failed by name (RED i10r's Q15). A root whose background fades over 2 s, its content overflowing the frame's first viewport, still runs its fade a second in, the frame at 632; probed, it jumped to its end (CLEAN i10r). A body held at 5000 px over the PCI's 300 px and 50vh, by its own style attribute or a shadow root's `:host` rule, overflows nothing, and fails by name, its content box taller than what it holds; unnamed, the frame posted 5016 for 300 px of content (RED i10r's K10 and K11). A body held at 200 px the same way while it pulses its background for ever fails by name: an animation sits below the probe's `!important`, so the check runs beside it; waiting for that animation's end, it never ran (RED i10r4's B8, CLEAN i10r4's X7)",
        );
      }),
  );

  it.live(
    "holds the body in the root's flow and sized by its content, and the root a block, by the boot's pins: RED's frame pages with the body fixed or absolute with insets 0, a column-flex or grid app shell, and the body's size contained",
    () =>
      Effect.gen(function* inFlow() {
        const page = yield* Effect.promise(() =>
          Effect.runPromise(framePage.pipe(Effect.provide(Digest.layerWebCrypto))),
        );
        const ends = yield* Effect.forEach(outOfFlow, (sheet) =>
          Effect.map(
            laidIn(
              page.html.replace("<title></title>", `<title></title><style>${sheet}</style>`),
              page.headersFor([selfAncestor]),
              contracting,
            ),
            (laid) => `${sheet}: ${endOf(laid)}`,
          ),
        );

        assert.deepStrictEqual(
          ends,
          [
            `${outOfFlow[0]}: 600 for 600, posted 600 last, at most 3 posts after ready`,
            `${outOfFlow[1]}: 600 for 600, posted 600 last, at most 3 posts after ready`,
            `${outOfFlow[2]}: 600 for 600, posted 600 last, at most 3 posts after ready`,
            `${outOfFlow[3]}: 600 for 600, posted 600 last, at most 3 posts after ready`,
            `${outOfFlow[4]}: 632 for 632, posted 632 last, at most 3 posts after ready`,
          ],
          "the pins hold the body's position static, its containment none and its content visible, and the root a block, so each page lays the body out in the root's flow at its content's height and ends at 300 px over `50vh`'s fixed point, 600 with the body's margins set to 0 and 632 with the browser's own: unpinned, the body left the root's flow, or took its height from the root's, and each frame posted 0 px or nothing, its content out of reach (RED i7‴)",
        );
      }),
  );
});
