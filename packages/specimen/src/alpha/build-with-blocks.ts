/**
 * The base-ten blocks' PCI (`buildWithBlocks` of `@qti-pie/plate/alpha/pci-modules`), hosted as a
 * host hosts it and driven as a child drives it.
 *
 * The items ({@link blocksItems}) are synthetic look-alikes of the assessment lead's block builds,
 * written for qti-pie, which is public, so none is one of her items: specimen's fixture folder
 * `fixtures/alpha/build-with-blocks/`, read whole. Each names its module by QTI 3.0.1's own
 * resolution, the PCI's `module` and one `qti-interaction-module` with its `primary-path`, and
 * holds no `qti-interaction-markup`, which a frame would show until the module drew.
 *
 * Hosting ({@link blocksHosted}): each item is opened as content the database admitted, through
 * plate's `admitted` (`@qti-pie/plate/test/admitted`), which fails where the admission run has not
 * admitted it; its PCI's module facts as written (`pciModulesIn`) are resolved by plate's own
 * resolution (`resolvePciModules`) against the package the items stand in ({@link blocksPackage},
 * the module there plate's module file itself), and the routes it gives, each package path mapped
 * to where the page's server serves that file, are the host facts `<Item>` renders the item with in
 * answering. The island the server shell hands the PCI (`PortableCustom`) gives what its frame is
 * told: the frame page's URL, the routes and the entry module, the author's properties, the
 * response identifier and the type identifier, from its props; and the markup, from the server's
 * HTML, where the island reads it.
 *
 * Driving: a page in headless Google Chrome holds one sandboxed frame on plate's own frame page
 * (`@qti-pie/plate/ui/pci-frame`) at the island's frame URL, and speaks plate's frame protocol with
 * it as plate's frame host does: the island's markup, routes (each made absolute against the page)
 * and entry on `booted`, the island's configuration with the response's value as `boundTo` on
 * `registered`, each relayed change kept, and completion on request. The pointer is Chrome's own
 * mouse at a piece's or a mat's place on the screen, so a tap is a press and a release where the
 * child's finger lands, and a drag a press, a move and a release.
 *
 * The page notes what the frame tells it as JSON in its body's `data-*` attributes (`started`,
 * `failure`, `registered`, `relayed`, `last`, `completed`), which the harness reads and decodes. It
 * also hears, at its window before its own relay does, each change the frame posts, and after the
 * relay, in the same task, whether the relay gave it on, so a change that reaches the page and is
 * not relayed fails at once as "not relayed" ({@link NotRelayed}). The
 * page, the frame page and the package's files are served from this machine; nothing loads from
 * another host. Test support for specimen's alpha suite under `src/alpha/`.
 *
 * Every route it gives the frame waits for its module's script with no clock, as
 * {@link unboundedPrimaryWait} says: a module server that never answers is a hang that no rule
 * of the suite names, and the gate's progress watch judges it, never a failure here.
 *
 * @module
 */
import { readdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { inspect } from "node:util";
import { Data, Effect, Option, Result, Schema } from "effect";
import type { Scope } from "effect";
import { Digest } from "effect/crypto";
import { parseHTML } from "linkedom";
import type { Browser, Frame, Page } from "playwright-core";
import { createElement, isValidElement } from "react";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  acceptedItem,
  configure,
  pciModulesIn,
  resolvePciModules,
  singlesIn,
  startingResponses,
} from "@qti-pie/plate";
import type { HostFacts, PciModuleRoute, PciResolution } from "@qti-pie/plate";
import type { Value } from "@qti-pie/processing/value.ts";
import { buildWithBlocks } from "@qti-pie/plate/alpha/pci-modules";
import { admitted } from "@qti-pie/plate/test/admitted";
import { Item, pageNamer, parseInstance, standardRenderers } from "@qti-pie/plate/ui";
import type { ItemProps } from "@qti-pie/plate/ui";
import { heldOf } from "@qti-pie/plate/ui/client";
import { answeringServed } from "#specimen/ui/answering.tsx";
import { framePage, landHeight } from "@qti-pie/plate/ui/pci-frame";
import type { FramePage } from "@qti-pie/plate/ui/pci-frame";
import {
  anchoredAt,
  centred,
  liftInto,
  listening,
  markOf,
  meantFor,
  nameOf,
  outsideFrame,
  pressInto,
  probedAt,
  releaseInto,
  screenOf,
  settledFor,
  settledForPress,
} from "#specimen/alpha/delivered.ts";
import type {
  Anchor,
  Drop,
  DropNotDelivered,
  ElementMeant,
  Pressed,
  TapNotDelivered,
  Target,
} from "#specimen/alpha/delivered.ts";
import type { FrameWatch } from "#specimen/ui/frame-watch.ts";
import { unboundedPrimaryWait, watchedChromeFor } from "#specimen/ui/chrome.ts";
import { clientExports } from "#specimen/ui/clients.ts";
import { islandsIn } from "#specimen/ui/rendered.ts";
import type { Island } from "#specimen/ui/rendered.ts";
import { previewSeed } from "@qti-pie/plate";

/**
 * The digest of the frame page this build writes, as `framePage` computes it, which the host's
 * facts carry and the harness's page hands the frame as plate's island does.
 */
const { digest: frameDigest } = await Effect.runPromise(
  framePage.pipe(Effect.provide(Digest.layerWebCrypto)),
);

/**
 * A kind of base-ten piece, as the item's supply names it.
 */
export type Kind = "cubes" | "flats" | "rods";

/**
 * Where a piece lies: in the tray, or on the mat.
 */
export type Place = "mat" | "tray";

/**
 * One item of the blocks' fixture folder.
 */
export interface BlocksItem {
  /**
   * Its bytes, as the admitted set holds it by their digest.
   */
  readonly bytes: Uint8Array;
  /**
   * Its name, the file's without `.xml`: `rods-cubes-38`.
   */
  readonly id: string;
  /**
   * Its path in the package the items stand in, its file's name.
   */
  readonly location: string;
}

/**
 * The fixture folder.
 */
const folder = path.join(import.meta.dirname, "..", "..", "fixtures", "alpha", "build-with-blocks");

/**
 * Every item of the fixture folder, in the order of their names.
 */
export const blocksItems: readonly BlocksItem[] = readdirSync(folder)
  .filter((file) => file.endsWith(".xml"))
  .toSorted()
  .map((location) => ({
    bytes: readFileSync(path.join(folder, location)),
    id: location.slice(0, -".xml".length),
    location,
  }));

/**
 * A response of the blocks in the Appendix C binding of an ordered list of integers: NULL, or the
 * count of each kind the supply offers, in place order.
 */
const BlocksResponse = Schema.Struct({
  list: Schema.NullOr(Schema.Struct({ integer: Schema.Array(Schema.Number) })),
});

/**
 * A response of the blocks, as {@link BlocksResponse} decodes it.
 */
export type Response = typeof BlocksResponse.Type;

/**
 * What a host may bind the PCI to: a response of the blocks, or NULL in the Appendix C form of
 * another cardinality, which plate's reader refuses for an ordered response and so must the module.
 */
export type Bound = Response | { readonly base: null } | { readonly record: null };

/**
 * A point on the screen, in CSS pixels.
 */
export interface Point {
  readonly x: number;
  readonly y: number;
}

/**
 * A box on the screen, in CSS pixels.
 */
export interface Box {
  readonly height: number;
  readonly width: number;
  readonly x: number;
  readonly y: number;
}

/**
 * A step of the harness that failed: the page, Chrome or the server did not do what it was asked.
 */
class BlocksFailure extends Data.TaggedError("BlocksFailure")<{
  readonly cause: unknown;
  readonly step: string;
}> {
  /**
   * The step that failed and its cause.
   */
  override get message(): string {
    return `The blocks' page failed while it ${this.step}: ${inspect(this.cause, { depth: 3 })}`;
  }
}

/**
 * A response the host page never relayed: a change the frame posted reached the page's window and
 * the page's own relay did not give it on in that same task; or the frame's mark, which follows
 * every change it posted, reached the window with no change of the response wanted before it. A
 * rule waiting on the response would wait on one never given.
 */
class NotRelayed extends Data.TaggedError("NotRelayed")<{
  readonly change: string;
  readonly way: "before the mark" | "in the task";
  readonly wanted: string;
}> {
  /**
   * How it was not relayed, and the response the rule waited for.
   */
  override get message(): string {
    if (this.way === "in the task") {
      return `not relayed: the frame's change ${this.change} reached the host page's window, and its relay gave nothing on in that same task, while the rule waited for ${this.wanted}`;
    }

    return `not relayed: no change of the frame's to ${this.wanted} reached the host page's window before the frame's mark, which follows every change it posted; the last to reach it was ${this.change === "" ? "none" : this.change}`;
  }
}

/**
 * How a response was not relayed, as the page's `relayOf` gives it.
 */
interface NotRelayedOf {
  readonly change: string;
  readonly way: "before the mark" | "in the task";
}

/**
 * How the frame came up: ready, or failed.
 */
export type Started = "failed" | "ready";

/**
 * Run a promise of Chrome's or the server's as an effect that fails with the step it was.
 *
 * @param step What the promise does, for the failure.
 * @param run The promise.
 * @returns The effect.
 */
const attempt = <A>(step: string, run: () => Promise<A>): Effect.Effect<A, BlocksFailure> =>
  Effect.tryPromise({ catch: (cause) => new BlocksFailure({ cause, step }), try: run });

/**
 * The package the items stand in, every file its manifest lists by its path from the package's
 * root: each item at its file's name, and the module plate ships at the path the items'
 * `primary-path` names, with `.js` appended, its bytes plate's module file itself, never a copy.
 */
const blocksPackage: ReadonlyMap<string, Uint8Array> = new Map([
  ...blocksItems.map((item) => [item.location, item.bytes] as const),
  [buildWithBlocks.path, readFileSync(buildWithBlocks.script)],
]);

/**
 * Where the page's server serves plate's frame page: the `loader` of the host facts.
 */
const loader = "/frame.html";

/**
 * Where the page's server serves the package's files, each at its path from the package's root
 * below it, as a host serves the files an item references.
 */
const packageRoot = "/package/";

/**
 * The instance every item renders under.
 */
const instance = Result.getOrThrow(parseInstance("blocks"));

/**
 * One module route as the island's frame facts carry it (`PciFrameRoute`): each location the host
 * serves the module at, absent where it has none, the fallback with the primary's wait before it.
 */
const FrameRoute = Schema.Struct({
  fallback: Schema.optionalKey(
    Schema.Struct({ location: Schema.String, primaryWaitSeconds: Schema.Number }),
  ),
  id: Schema.String,
  primary: Schema.optionalKey(Schema.String),
});

/**
 * What the harness reads of the props the server shell hands the PCI's island
 * (`PortableCustomProps`): where its frame runs, the author's properties, the response identifier
 * and the type identifier.
 */
const IslandProps = Schema.Struct({
  frame: Schema.Struct({
    entry: Schema.optionalKey(Schema.String),
    loader: Schema.String,
    routes: Schema.Array(FrameRoute),
  }),
  properties: Schema.Array(Schema.Struct({ name: Schema.String, value: Schema.String })),
  responseIdentifier: Schema.String,
  typeIdentifier: Schema.String,
});

/**
 * One item as the host hosts it: its response's correct value, plate's resolution of its PCI's
 * modules against the package, what the server shell's island tells its frame (the frame facts,
 * the markup's HTML, the properties by name, the response identifier and the type identifier), and
 * each feature of it plate does not render.
 */
export interface BlocksHosted {
  readonly correct: readonly number[];
  readonly frame: typeof IslandProps.Type.frame;
  readonly markup: string;
  readonly properties: Readonly<Record<string, string>>;
  readonly resolution: PciResolution;
  readonly response: string;
  readonly typeIdentifier: string;
  /**
   * Each feature of the item plate does not render, as `<feature> at <path>`, in document order.
   */
  readonly unsupported: readonly string[];
}

/**
 * The `children` an island is handed, which React ships to the page as server-rendered elements.
 */
const ChildrenProp = Schema.Struct({ children: Schema.Unknown });

/**
 * Find the client components in an element tree and in the children each is handed, which hold the
 * islands nested in it (the item's read-aloud island holds the item, its interactions' islands
 * among it), in tree order.
 *
 * @param node The tree.
 * @param clients Every export of plate's `"use client"` modules, by value, with its name.
 * @returns Each island met, its nested ones after it.
 */
const islandsWithin = (node: ReactNode, clients: ReadonlyMap<unknown, string>): readonly Island[] =>
  islandsIn(node, clients).flatMap((island) => {
    const held = Schema.decodeUnknownOption(ChildrenProp)(island.props);

    return [
      island,
      ...(Option.isSome(held) && isValidElement(held.value.children)
        ? islandsWithin(held.value.children, clients)
        : []),
    ];
  });

/**
 * Give a location plate's resolution routes, a path in the package, where the page's server serves
 * it.
 *
 * @param route The route, its locations paths in the package.
 * @returns The route, its locations the server's.
 */
const servedRoute = (route: PciModuleRoute): PciModuleRoute => ({
  ...route,
  fallback: route.fallback.pipe(
    Option.map((fallback) => ({
      location: `${packageRoot}${fallback.location}`,
      primaryWaitSeconds: unboundedPrimaryWait,
    })),
  ),
  primary: route.primary.pipe(Option.map((location) => `${packageRoot}${location}`)),
});

/**
 * The integers a value holds, in order: a single's, each member of a container's, none of NULL or
 * a record.
 *
 * @param value The value.
 * @returns The integers, as numbers.
 */
const integersIn = (value: Value): readonly number[] =>
  singlesIn(value).flatMap((member) => (member.base === "integer" ? [Number(member.value)] : []));

/**
 * Fail a hosting step with what it found.
 *
 * @param step What the step did.
 * @param cause What it found.
 * @returns The failure.
 */
const unhosted = (step: string, cause: unknown) => Effect.fail(new BlocksFailure({ cause, step }));

/**
 * Host an item: open it through `admitted`, resolve its one PCI's modules against the package by
 * plate's resolution, render it in answering with those routes as its host facts, and read what
 * the server shell's island tells the PCI's frame.
 *
 * @param item The item.
 * @returns The item as hosted; a failure where the database has not admitted it (a defect, from
 *   `admitted`), plate accepts no item of it, it holds other than one PCI, or the server shell
 *   renders no PCI island for it.
 */
export const blocksHosted = Effect.fn("specimen.blocks.hosted")(function* blocksHosted(
  item: BlocksItem,
) {
  const verdict = yield* admitted(item.location, item.bytes);
  const accepted = yield* Option.match(acceptedItem(verdict), {
    onNone: () => unhosted(`accepted ${item.location}`, verdict.kind),
    onSome: (taken) => Effect.succeed(taken),
  });
  const pcis = pciModulesIn(accepted);
  const [pci] = pcis;

  if (pci === undefined || pcis.length !== 1) {
    return yield* unhosted(`found ${item.location}'s one PCI`, pcis);
  }

  const resolution = resolvePciModules(
    pci.modules,
    (file) =>
      Option.map(Option.fromUndefinedOr(blocksPackage.get(file)), (bytes) =>
        new TextDecoder().decode(bytes),
      ),
    (file) => blocksPackage.has(file),
  );
  const host: HostFacts = {
    pci: {
      digest: frameDigest,
      loader,
      modules: new Map([[pci.response, resolution.routes.map(servedRoute)]]),
    },
  };
  const configuration = yield* Effect.orDie(configure({ assets: [], seed: previewSeed("") }));
  const props: ItemProps = {
    configuration,
    host,
    instance,
    item: accepted,
    mode: "answering",
    record: Option.none(),
    showFeedback: false,
  };
  const shell = createElement(Item, { ...props, namer: pageNamer(), renderers: standardRenderers });
  const islands = islandsWithin(shell, yield* clientExports);
  const island = islands.find(({ name }) => name.endsWith("#PortableCustom"));

  if (island === undefined) {
    return yield* unhosted(`found ${item.location}'s PCI island`, islands);
  }

  const told = yield* Effect.mapError(
    Schema.decodeUnknownEffect(IslandProps)(island.props),
    (cause) => new BlocksFailure({ cause, step: `read ${item.location}'s PCI island` }),
  );
  const html = renderToStaticMarkup(
    answeringServed(shell, heldOf(startingResponses(accepted, props))),
  );
  const markup = parseHTML(
    `<!doctype html><html><body>${html}</body></html>`,
  ).document.querySelector('[data-slot="plate-portable-custom-markup"]');
  const correct = Option.match(
    Option.flatMap(
      Option.fromUndefinedOr(accepted.item.responses.get(pci.response)),
      (declared) => declared.correct,
    ),
    {
      onNone: () => [],
      onSome: integersIn,
    },
  );

  if (markup === null || correct.length === 0) {
    return yield* unhosted(`read ${item.location}'s markup and correct response`, {
      correct,
      html,
    });
  }

  return {
    correct,
    frame: told.frame,
    markup: markup.innerHTML,
    properties: Object.fromEntries(told.properties.map(({ name, value }) => [name, value])),
    resolution,
    response: told.responseIdentifier,
    typeIdentifier: told.typeIdentifier,
    unsupported: accepted.item.unsupported.map((each) => `${each.feature} at ${each.path}`),
  } satisfies BlocksHosted;
});

/**
 * The page: it reads its setup from its address's `setup` parameter (the island's frame facts,
 * markup, properties, response and type identifier, and the response's value), frames plate's frame
 * page at the frame facts' loader and speaks the frame protocol as plate's frame host does, each
 * route made absolute against the page, and notes what the frame tells it in its body's `data-*`
 * attributes; a `complete` event at its document asks the frame to complete.
 *
 * Its relay is checked by its window's own `message` events. A listener in capture, installed
 * before the host's own and before the frame starts, hears each change the frame posts ahead of the
 * relay; one installed after the host's hears it last, in the same task, and logs whether the relay
 * gave it on: the `relayed` note one longer, ending in that change, and the `last` note that
 * change. The listener in capture also notes the nonce of each of the harness's marks the frame
 * posts (`markOf` in `#specimen/alpha/delivered.ts`). `window.relayOf(wanted, nonce)` ends on that
 * log: at once on a change not relayed, with that change; once the last change relayed is the one
 * wanted, with nothing; once the mark carrying `nonce` has come with no such change, with the last
 * change heard; else on the next change or mark heard.
 *
 * @constraint The relay ends within the task of the `message` event that brings the change, so the
 *   check after it in that task sees a relay or none. Plate's frame host relays a change in its
 *   window's `message` listener itself, which calls `accept` with no wait between, and `accept`
 *   gives a `changed` message's value to `events.response` at once; this page's relay is the same,
 *   in its own `message` listener.
 * @constraint A pointer let go or cancelled outside the frame is heard by this page alone, and the
 *   page hands it to the frame as plate's frame host does (`forward` in
 *   `packages/plate/src/ui/portable-custom/host.ts`): a `release` message at the release's place
 *   in the frame's own client coordinates, which plate's frame boot gives the element holding the
 *   pointer's capture.
 * @source `packages/plate/src/ui/portable-custom/host.ts`: the window's `message` listener calling
 *   `accept(data)` at lines 454 to 462, and `case "changed"` giving `events.response` at lines 416
 *   to 421; this page's relay, its `message` listener's `changed` branch.
 */
const pageHtml = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>blocks</title></head><body><script>
const setup = JSON.parse(new URLSearchParams(location.search).get("setup"));
const relayed = [];
const changes = [];
const nonce = crypto.randomUUID();
const frame = document.createElement("iframe");
const post = (message) => frame.contentWindow.postMessage({ ...message, nonce }, "*");
const landHeight = ${String(landHeight)};
const note = (name, value) => { document.body.dataset[name] = JSON.stringify(value); };
let arriving = null;
frame.setAttribute("sandbox", "allow-scripts");
frame.setAttribute("title", "blocks");
frame.style.width = "960px";
frame.style.border = "0";
const marks = new Set();
window.addEventListener("message", (event) => {
  const message = event.data;
  if (event.source !== frame.contentWindow || message === null) return;
  if (message.kind === "harness-mark") {
    marks.add(message.nonce);
    document.dispatchEvent(new Event("relay-heard"));
    return;
  }
  if (message.nonce !== nonce) return;
  if (message.kind === "changed") {
    arriving = { count: JSON.parse(document.body.dataset.relayed).length,
      value: JSON.stringify(message.value) };
  }
}, { capture: true });
window.addEventListener("message", (event) => {
  const message = event.data;
  if (event.source !== frame.contentWindow || message === null || message.nonce !== nonce) return;
  if (message.kind === "booted") {
    const absolute = (url) => url === undefined ? undefined : new URL(url, location.href).href;
    post({ kind: "load", digest: ${JSON.stringify(frameDigest)}, markup: setup.markup, templates: [], entry: setup.frame.entry,
      routes: setup.frame.routes.map((route) => ({ ...route, primary: absolute(route.primary),
        fallback: route.fallback === undefined ? undefined
          : { ...route.fallback, location: absolute(route.fallback.location) } })),
      lang: "en-US", dir: "ltr", title: "blocks", ratio: devicePixelRatio });
  } else if (message.kind === "registered") {
    note("registered", message.typeIdentifiers);
    post({ kind: "instantiate", typeIdentifier: setup.typeIdentifier, state: undefined,
      configuration: { properties: setup.properties, responseIdentifier: setup.response,
        status: "interacting", templateVariables: {}, contextVariables: {},
        boundTo: { [setup.response]: setup.bound } } });
  } else if (message.kind === "ready" || message.kind === "failed") {
    note("failure", message.failure ?? null);
    note("started", message.kind);
  } else if (message.kind === "changed") {
    relayed.push(message.value);
    note("relayed", relayed);
    note("last", message.value);
  } else if (message.kind === "completed") {
    note("completed", message.response);
  } else if (message.kind === "height") {
    landHeight(frame, message.pixels, message.pixels, post);
  }
});
window.addEventListener("message", () => {
  if (arriving === null) return;
  const given = JSON.parse(document.body.dataset.relayed);
  changes.push({ value: arriving.value, relayed: given.length === arriving.count + 1
    && JSON.stringify(given.at(-1)) === arriving.value && document.body.dataset.last === arriving.value });
  arriving = null;
  document.dispatchEvent(new Event("relay-heard"));
});
window.relayOf = (wanted, mark) => new Promise((resolve) => {
  const settled = () => {
    const lost = changes.find((change) => !change.relayed);
    if (lost !== undefined) { resolve({ change: lost.value, way: "in the task" }); return true; }
    if (changes.length > 0 && changes.at(-1).value === wanted) { resolve(null); return true; }
    if (marks.has(mark)) {
      resolve({ change: changes.at(-1)?.value ?? "", way: "before the mark" });
      return true;
    }
    return false;
  };
  const heard = () => { if (settled()) document.removeEventListener("relay-heard", heard); };
  if (!settled()) document.addEventListener("relay-heard", heard);
});
for (const type of ["pointerup", "pointercancel"]) {
  document.addEventListener(type, (event) => {
    const box = frame.getBoundingClientRect();
    post({ kind: "release", type: event.type, pointerId: event.pointerId,
      pointerType: event.pointerType, isPrimary: event.isPrimary,
      x: event.clientX - box.left - frame.clientLeft, y: event.clientY - box.top - frame.clientTop });
  }, { capture: true });
}
document.addEventListener("complete", () => post({ kind: "complete" }));
note("relayed", relayed);
frame.src = setup.frame.loader + "#" + encodeURIComponent(nonce);
document.body.append(frame);
</script></body></html>`;

/**
 * The media type the page's server sends a package's file with, by its extension: a module's
 * script, or an item's XML.
 *
 * @param file The file's path in the package.
 * @returns The media type.
 */
const typeOf = (file: string): string =>
  file.endsWith(".js") ? "text/javascript; charset=utf-8" : "application/xml; charset=utf-8";

/**
 * Serve the page, plate's frame page at the host facts' loader with its headers, and every file of
 * the package below {@link packageRoot}, with `nosniff`, as a host serves an item's files.
 *
 * @param frame Plate's frame page.
 * @returns The server's request handler.
 */
const serveWith =
  (frame: FramePage) =>
  (request: IncomingMessage, response: ServerResponse): void => {
    const { pathname } = new URL(request.url ?? "/", "http://localhost");
    const file = pathname.startsWith(packageRoot)
      ? blocksPackage.get(decodeURIComponent(pathname.slice(packageRoot.length)))
      : undefined;

    if (pathname === "/") {
      response.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(pageHtml);
    } else if (pathname === loader) {
      response.writeHead(200, frame.headers).end(frame.html);
    } else if (file === undefined) {
      response.writeHead(404).end();
    } else {
      response
        .writeHead(200, {
          "access-control-allow-origin": "*",
          "content-type": typeOf(pathname),
          "x-content-type-options": "nosniff",
        })
        .end(file);
    }
  };

/**
 * The address a listening server took, as Node reports it for a TCP server.
 */
const ListeningAddress = Schema.Struct({ port: Schema.Number });

/**
 * The page's server on a port of the loopback the system chose, plate's frame page its policy's
 * hash by Web Crypto, closed with its scope.
 */
const pageServer: Effect.Effect<string, BlocksFailure, Scope.Scope> = Effect.flatMap(
  Effect.acquireRelease(
    Effect.flatMap(Effect.provide(framePage, Digest.layerWebCrypto), (frame) =>
      Effect.callback<Server>((resume) => {
        const server = createServer(serveWith(frame));

        server.listen(0, "127.0.0.1", () => {
          resume(Effect.succeed(server));
        });
      }),
    ),
    (server) =>
      Effect.callback<undefined>((resume) => {
        server.close(() => {
          resume(Effect.undefined);
        });
        server.closeAllConnections();
      }),
  ),
  (server) =>
    Effect.mapError(
      Schema.decodeUnknownEffect(ListeningAddress)(server.address()),
      (cause) => new BlocksFailure({ cause, step: "read the page's server's port" }),
    ).pipe(Effect.map(({ port }) => `http://127.0.0.1:${String(port)}/`)),
);

/**
 * Chrome, through the suites' one launcher (`#specimen/ui/chrome.ts`), its failures this harness's.
 */
const launched = watchedChromeFor((step, cause) => new BlocksFailure({ cause, step }));

/**
 * The watch on every frame this harness's Chrome opens, which its suite reads: the blocks of the
 * module no frame ran and the CSS past the floor a frame applied.
 */
export const chromeFrames: FrameWatch = launched.frames;

/**
 * The machine's Google Chrome, headless, closed with its scope.
 */
const chrome = launched.browser;

/**
 * One item's PCI running in its frame, and what the test does to it and reads of it.
 */
export interface BlocksFrame {
  /**
   * Give each piece's body's box on the screen, its ring left out, by kind and place, read once
   * the frame's layout has settled.
   */
  readonly boxes: (kind: Kind, place: Place) => Effect.Effect<readonly Box[], BlocksFailure>;
  /**
   * Count the pieces of a kind in a place that are chosen, ringed.
   */
  readonly chosen: (kind: Kind, place: Place) => Effect.Effect<number, BlocksFailure>;
  /**
   * Ask the frame to complete, and give the response it completed with.
   */
  readonly complete: Effect.Effect<Response, BlocksFailure>;
  /**
   * Count the pieces of a kind in a place, by their names.
   */
  readonly count: (kind: Kind, place: Place) => Effect.Effect<number, BlocksFailure>;
  /**
   * Tap twice where the first piece of a kind in a place lies, at once, as a child's double tap
   * does: the second tap lands where the first did, on whatever lies there after the first.
   */
  readonly doubleTap: (
    kind: Kind,
    place: Place,
  ) => Effect.Effect<void, BlocksFailure | DropNotDelivered | TapNotDelivered>;
  /**
   * Tap twice at a point inside a place's mat's box, from its corner, at once, as a child's double
   * tap does: the first press meant for that mat, the second, at the same point, for the piece the
   * first left there, its box holding it, else the mat.
   */
  readonly doubleTapAt: (
    spot: Point,
    place: Place,
  ) => Effect.Effect<void, BlocksFailure | DropNotDelivered | TapNotDelivered>;
  /**
   * Drag the first piece of a kind in a place to the other place.
   */
  readonly drag: (
    kind: Kind,
    from: Place,
  ) => Effect.Effect<void, BlocksFailure | DropNotDelivered | TapNotDelivered>;
  /**
   * Drag the first piece of a kind in a place to the other place, the mouse's own press and lift,
   * then its last move and its release dispatched in one task of the frame, so the animation frame
   * the move asks for is still pending when the release closes the press: HTML's event loop runs
   * animation-frame callbacks only between tasks, so no machine's load can run it first. Gives how
   * many animation frames the release cancelled, counted at the frame's own window.
   */
  readonly dragReleasedInOneTask: (
    kind: Kind,
    from: Place,
  ) => Effect.Effect<number, BlocksFailure | DropNotDelivered | TapNotDelivered>;
  /**
   * Drag the first piece of a kind in a place, held at its centre, onto a place's mat, its own or
   * the other, and let go at a point inside the mat's box, which must be the mat's to the
   * document's own hit test.
   */
  readonly dragAt: (
    kind: Kind,
    from: Place,
    to: Place,
    at: Anchor,
    steps: number,
  ) => Effect.Effect<void, BlocksFailure | DropNotDelivered | TapNotDelivered>;
  /**
   * Flick the first piece of a kind in a place onto a place's mat: press it at its centre and let
   * go at a point inside the mat's box with no move between, by Chrome's own mouse input, as a
   * flick whose moves the browser folds into its release.
   */
  readonly flickAt: (
    kind: Kind,
    from: Place,
    to: Place,
    at: Anchor,
  ) => Effect.Effect<void, BlocksFailure | DropNotDelivered | TapNotDelivered>;
  /**
   * Drag the first piece of a kind in a place with a finger, held at its centre, onto a place's
   * mat, and lift it at a point inside the mat's box.
   */
  readonly touchDragAt: (
    kind: Kind,
    from: Place,
    to: Place,
    at: Anchor,
  ) => Effect.Effect<void, BlocksFailure | DropNotDelivered | TapNotDelivered>;
  /**
   * Drag the first piece of a kind in a place out of the frame and let go there, where the frame
   * cannot hear the release, then bring the pointer back over the tray with no button held.
   *
   * @returns What the frame drew with the pointer outside it, just before the release: the pieces
   *   faded as lifted and the copies following the pointer, so a drag that never began shows.
   */
  readonly dragOut: (
    kind: Kind,
    from: Place,
  ) => Effect.Effect<
    { readonly copies: number; readonly lifted: number },
    BlocksFailure | DropNotDelivered | TapNotDelivered
  >;
  /**
   * Drag the first piece of a kind in a place with the mouse toward the other place's mat,
   * right-click midway, so the context menu takes the pointer's capture, then go on and let go over
   * that mat.
   */
  readonly rightClickMidDrag: (
    kind: Kind,
    from: Place,
  ) => Effect.Effect<void, BlocksFailure | DropNotDelivered | TapNotDelivered>;
  /**
   * Drag the first piece of a kind in a place with the mouse to `below` CSS pixels under the
   * frame, at the middle of the other place's mat, and let go there, outside the frame, where the
   * page alone hears the release and hands it to the frame.
   */
  readonly dragBelow: (
    kind: Kind,
    from: Place,
    below: number,
  ) => Effect.Effect<void, BlocksFailure | DropNotDelivered | TapNotDelivered>;
  /**
   * Drag the mouse from one place's floor to another's and let go there, the press meant for the
   * first place's mat.
   */
  readonly dragBetween: (
    from: Place,
    to: Place,
  ) => Effect.Effect<void, BlocksFailure | DropNotDelivered | TapNotDelivered>;
  /**
   * Give where a mat is tapped or dropped on: the middle of its top edge, where no piece sits.
   */
  readonly floor: (place: Place) => Effect.Effect<Point, BlocksFailure>;
  /**
   * Give the page's address, which a swipe the drawing let through to the browser would change.
   */
  readonly address: Effect.Effect<string, BlocksFailure>;
  /**
   * Drag the first piece of a kind in a place to the other place with a finger, as a touch screen
   * sends it.
   */
  readonly touchDrag: (
    kind: Kind,
    from: Place,
  ) => Effect.Effect<void, BlocksFailure | DropNotDelivered | TapNotDelivered>;
  /**
   * Swipe a finger sideways across a mat's floor, from its left end to its right, as a pan.
   */
  readonly touchSwipe: (
    place: Place,
  ) => Effect.Effect<void, BlocksFailure | DropNotDelivered | TapNotDelivered>;
  /**
   * Tap the first piece of a kind in a place with a finger.
   */
  readonly touchTapPiece: (
    kind: Kind,
    place: Place,
  ) => Effect.Effect<void, BlocksFailure | DropNotDelivered | TapNotDelivered>;
  /**
   * Tap a mat's floor with a finger.
   */
  readonly touchTapMat: (
    place: Place,
  ) => Effect.Effect<void, BlocksFailure | DropNotDelivered | TapNotDelivered>;
  /**
   * Tap twice with a finger at a point inside a place's mat's box, from its corner, at once, as a
   * child's double tap does: the first press meant for that mat, the second, at the same point, for
   * the piece the first left there, its box holding it, else the mat.
   */
  readonly touchDoubleTapAt: (
    spot: Point,
    place: Place,
  ) => Effect.Effect<void, BlocksFailure | DropNotDelivered | TapNotDelivered>;
  /**
   * Hold a mouse drag of the first piece of one kind in the tray open, drag the first piece of
   * another kind in the tray onto the mat with a finger meanwhile, and let the mouse go over the
   * mat once the finger is up: two presses at once, as a child's two hands make them.
   *
   * @returns What was drawn while both were down: copies following a pointer, pieces lifted.
   */
  readonly twoPresses: (
    mouse: Kind,
    touch: Kind,
  ) => Effect.Effect<
    { readonly copies: number; readonly lifted: number },
    BlocksFailure | DropNotDelivered | TapNotDelivered
  >;
  /**
   * Count what a drag leaves drawn: the pieces faded as lifted, the copies following the pointer,
   * and the mats ringed as a drop's destination.
   */
  readonly leftovers: Effect.Effect<
    { readonly copies: number; readonly lifted: number; readonly ready: number },
    BlocksFailure
  >;
  /**
   * Give a mat's box on the screen, read once the frame's layout has settled.
   */
  readonly mat: (place: Place) => Effect.Effect<Box, BlocksFailure>;
  /**
   * Give the type identifiers the module registered.
   */
  readonly registered: Effect.Effect<readonly string[], BlocksFailure>;
  /**
   * Wait until the last change the frame posted, and the page relayed, is this response. Each
   * change the page's window hears from the frame ends the wait or keeps it, never a bound of time:
   * one the page's relay did not give on in that same task fails at once ({@link NotRelayed}); and
   * so does the frame's mark (`markOf` in `#specimen/alpha/delivered.ts`), asked for as the wait
   * begins, where it comes with no change to this response before it.
   */
  readonly relayed: (response: Response) => Effect.Effect<void, BlocksFailure | NotRelayed>;
  /**
   * Give every response the frame has relayed, in order.
   */
  readonly relays: Effect.Effect<readonly Response[], BlocksFailure>;
  /**
   * How the frame came up.
   */
  readonly started: Started;
  /**
   * Tap a mat where it holds no piece: the middle of its top edge.
   */
  readonly tapMat: (
    place: Place,
  ) => Effect.Effect<void, BlocksFailure | DropNotDelivered | TapNotDelivered>;
  /**
   * Tap the first piece of a kind in a place.
   */
  readonly tapPiece: (
    kind: Kind,
    place: Place,
  ) => Effect.Effect<void, BlocksFailure | DropNotDelivered | TapNotDelivered>;
  /**
   * Give the text the PCI's element holds.
   */
  readonly text: Effect.Effect<string, BlocksFailure>;
  /**
   * Every uncaught error the page and its frame threw, its name and message as Chrome reports
   * them: a refusal's own message, which the frame's `failed` withholds as "Script error.". It is
   * read once the frame has answered one plain evaluation, which Chrome answers on the frame's own
   * session only after every error that frame reported before it, so it is ordered after every
   * throw, never timed.
   */
  readonly thrown: Effect.Effect<readonly string[], BlocksFailure>;
  /**
   * Give the drawing's computed `touch-action`, its `svg`'s, which the browser reads for a touch
   * that starts anywhere on it: `none` where the PCI takes every touch as the child's.
   */
  readonly touchAction: Effect.Effect<string, BlocksFailure>;
}

/**
 * The page's notes the harness decodes: how the frame started, what the module registered, every
 * response relayed and the completed response.
 */
const notes = {
  completed: Schema.fromJsonString(BlocksResponse),
  registered: Schema.fromJsonString(Schema.Array(Schema.String)),
  relayed: Schema.fromJsonString(Schema.Array(BlocksResponse)),
  started: Schema.fromJsonString(Schema.Literals(["failed", "ready"])),
} as const;

/**
 * The name the module gives a piece of a kind.
 */
const names = { cubes: "cube", flats: "flat", rods: "rod" } as const;

/**
 * The selector of the pieces of a kind in a place.
 *
 * @param kind The kind.
 * @param place The place.
 * @returns The selector.
 */
const piecesOf = (kind: Kind, place: Place): string =>
  `[data-kind="${kind}"][aria-label="${names[kind]} ${place === "tray" ? "in the tray" : "on the mat"}"]`;

/**
 * Name a place's mat as what a press is meant for.
 *
 * @param place The place.
 * @returns What the press is meant for.
 */
const matMeant = (place: Place): ElementMeant => meantFor(`[data-place="${place}"]`, 0);

/**
 * Where a mat is tapped or dropped on, inside its box: the middle of its top edge, inside its
 * margin, where no piece sits.
 */
const matAnchor = anchoredAt(0.5, 0, 0, 2);

/**
 * Name a press on a place's mat where no piece sits, the middle of its top edge.
 *
 * @param place The place.
 * @returns The press's target.
 */
const matTarget = (place: Place): Target => ({ anchor: matAnchor, meant: matMeant(place) });

/**
 * Name where a drop is meant, for a step or a failure.
 *
 * @param drop The drop.
 * @returns Its name.
 */
const dropNameOf = (drop: Drop): string =>
  "below" in drop ? `${String(drop.below)} px below the PCI's frame` : `over ${nameOf(drop.meant)}`;

/**
 * Name a drop on a place's mat where no piece sits, where a press on it lands.
 *
 * @param place The place.
 * @returns The drop.
 */
const matDrop = (place: Place): Drop => ({ anchor: matAnchor, meant: matMeant(place) });

/**
 * Name a press on the centre of the first piece of a kind in a place.
 *
 * @param kind The kind.
 * @param place The place.
 * @returns The press's target.
 */
const pieceTarget = (kind: Kind, place: Place): Target => ({
  anchor: centred,
  meant: meantFor(piecesOf(kind, place), 0),
});

/**
 * What a press at a point lands on: the place among the elements it may land on of the one whose
 * box holds the point, -1 where none does, and the point inside that element's box, or inside the
 * box of the one under them all.
 */
interface Under {
  readonly held: number;
  readonly inBox: Point;
}

/**
 * Give, in the frame's document, what a press at a point lands on after an earlier press there:
 * the place among its pieces of the topmost one whose box holds the point, -1 where none does, and
 * the point inside that piece's box, or inside the mat's where none does.
 *
 * @param under The point, in the document, and the place whose mat lies under it.
 * @returns The piece's place, and the point inside its box or the mat's.
 */
const pieceUnder = (under: { readonly at: Point; readonly place: Place }): Under => {
  const { at } = under;
  const pieces = [...document.querySelectorAll("[data-piece]")];
  const held = pieces.findLastIndex((piece) => {
    const box = piece.getBoundingClientRect();

    return at.x >= box.left && at.x <= box.right && at.y >= box.top && at.y <= box.bottom;
  });
  const box = (
    pieces[held] ?? document.querySelector(`[data-place="${under.place}"]`)
  )?.getBoundingClientRect();

  return {
    held,
    inBox: { x: at.x - (box?.left ?? Number.NaN), y: at.y - (box?.top ?? Number.NaN) },
  };
};

/**
 * The failure of a read that could not wait for the frame's layout to settle.
 *
 * @param why Why.
 * @returns The failure.
 */
const unsettled = (why: string) => new BlocksFailure({ cause: why, step: "settled the frame" });

/**
 * Give an element's box in its frame's document, in the document's own coordinates, as every point
 * a rule presses or moves to is named, read once the frame's layout has settled
 * (`#specimen/alpha/delivered.ts`).
 *
 * @param frame The frame.
 * @param selector The element's selector; its first match.
 * @returns The box.
 */
const boxOf = (frame: Frame, selector: string): Effect.Effect<Box, BlocksFailure> =>
  Effect.flatMap(
    Effect.andThen(
      settledFor(frame, attempt, `found ${selector}`, unsettled),
      attempt(`found ${selector}`, () =>
        frame
          .locator(selector)
          .first()
          .evaluate((element) => {
            const box = element.getBoundingClientRect();

            return { height: box.height, width: box.width, x: box.x, y: box.y };
          }),
      ),
    ),
    (box) =>
      box.width === 0 || box.height === 0
        ? Effect.fail(new BlocksFailure({ cause: "it has no box", step: `found ${selector}` }))
        : Effect.succeed(box),
  );

/**
 * Give the centre of a box.
 *
 * @param box The box.
 * @returns Its centre.
 */
export const centreOf = (box: Box): Point => ({
  x: box.x + box.width / 2,
  y: box.y + box.height / 2,
});

/**
 * Give where a mat is tapped or dropped on: the middle of its top edge, inside its margin, where no
 * piece sits.
 *
 * @param box The mat's box.
 * @returns The point.
 */
const matPointOf = (box: Box): Point => ({
  x: box.x + box.width / 2,
  y: box.y + 2,
});

/**
 * Give the point an anchor names inside a box.
 *
 * @param box The box.
 * @param at The anchor.
 * @returns The point.
 */
const pointIn = (box: Box, at: Anchor): Point => ({
  x: box.x + at.fraction.x * box.width + at.pixels.x,
  y: box.y + at.fraction.y * box.height + at.pixels.y,
});

/**
 * Read a note of the page's body, decoded.
 *
 * @param page The page.
 * @param name The note's name.
 * @param schema Its schema.
 * @returns Its value.
 */
const noteOf = <A>(
  page: Page,
  name: string,
  schema: Schema.Codec<A, string>,
): Effect.Effect<A, BlocksFailure> =>
  Effect.flatMap(
    attempt(`read the note ${name}`, () =>
      page.locator("body").evaluate((body, key) => body.dataset[key], name),
    ),
    (text) =>
      Effect.mapError(
        Schema.decodeUnknownEffect(schema)(text),
        (cause) => new BlocksFailure({ cause, step: `decoded the note ${name}` }),
      ),
  );

/**
 * Open an item's PCI in a page of its own, bound to a response.
 *
 * @param browser Chrome.
 * @param base The page server's address.
 * @param hosted The item as hosted.
 * @param bound The response's value, as the host holds it.
 * @returns The running frame, closed with the scope.
 */
const openOn = (
  browser: Browser,
  base: string,
  hosted: BlocksHosted,
  bound: Bound,
): Effect.Effect<BlocksFrame, BlocksFailure, Scope.Scope> =>
  Effect.gen(function* openBlocks() {
    const page = yield* launched.pageOf(browser, {
      hasTouch: true,
      viewport: { height: 900, width: 1280 },
    });

    yield* attempt("listened in every document of the page", () => page.addInitScript(listening));

    const thrown: string[] = [];

    page.on("pageerror", (error) => {
      thrown.push(`${error.name}: ${error.message}`);
    });

    const setup = JSON.stringify({
      bound,
      frame: hosted.frame,
      markup: hosted.markup,
      properties: hosted.properties,
      response: hosted.response,
      typeIdentifier: hosted.typeIdentifier,
    });

    yield* attempt("loaded the page", () =>
      page.goto(`${base}?${new URLSearchParams({ setup }).toString()}`),
    );
    yield* attempt("waited for the frame to start", () =>
      page.locator("body[data-started]").waitFor({ state: "attached" }),
    );

    const started = yield* noteOf(page, "started", notes.started);
    const frame = page.frame({ url: ({ pathname }) => pathname === hosted.frame.loader });

    if (frame === null) {
      return yield* Effect.fail(new BlocksFailure({ cause: "no frame", step: "found the frame" }));
    }

    if (started === "ready") {
      yield* settledFor(frame, attempt, "started the frame", unsettled);
    }

    const press = (target: Target) =>
      Effect.flatMap(
        settledForPress(frame, attempt, `pressed the mouse on ${nameOf(target.meant)}`),
        (placed) =>
          pressInto(
            frame,
            attempt,
            `pressed the mouse on ${nameOf(target.meant)}`,
            placed,
            target,
            (aim) =>
              attempt("pressed", async () => {
                await page.mouse.move(aim.x, aim.y);
                await page.mouse.down();
              }),
            (aim) =>
              attempt("probed after the press", () => page.mouse.move(probedAt(aim).x, aim.y)),
          ),
      );
    const lift = (pressed: Pressed) =>
      liftInto(
        frame,
        attempt,
        "let the mouse go where it pressed",
        pressed,
        attempt("released", () => page.mouse.up()),
      );
    const letGo = (drop: Drop) =>
      releaseInto(frame, attempt, `let the mouse go ${dropNameOf(drop)}`, drop, "mouse", (aim) =>
        attempt("released", async () => {
          await page.mouse.move(aim.x, aim.y);
          await page.mouse.up();
        }),
      );
    const underAfter = (at: Point, place: Place) =>
      Effect.map(
        attempt("found the piece a first tap left under the point", () =>
          frame.evaluate(pieceUnder, { at, place }),
        ),
        ({ held, inBox }): Target => ({
          anchor: anchoredAt(0, 0, inBox.x, inBox.y),
          meant: held < 0 ? matMeant(place) : meantFor("[data-piece]", held),
        }),
      );
    const moveTo = (step: string, point: Point, steps: number) =>
      Effect.flatMap(screenOf(frame, attempt, point), (to) =>
        attempt(step, () => page.mouse.move(to.x, to.y, { steps })),
      );
    const touchscreen = yield* attempt("opened a touch screen", async () => {
      const session = await page.context().newCDPSession(page);

      await session.send("Emulation.setTouchEmulationEnabled", {
        enabled: true,
        maxTouchPoints: 5,
      });

      return session;
    });
    const chromeMouse = (
      type: "mouseMoved" | "mousePressed" | "mouseReleased",
      aim: Point,
      buttons: number,
    ) =>
      attempt(`sent ${type}`, () =>
        touchscreen.send("Input.dispatchMouseEvent", {
          button: type === "mouseMoved" && buttons === 0 ? "none" : "left",
          buttons,
          clickCount: type === "mouseMoved" ? 0 : 1,
          type,
          x: aim.x,
          y: aim.y,
        }),
      ).pipe(Effect.asVoid);
    const lifted = attempt("sent touchEnd", () =>
      touchscreen.send("Input.dispatchTouchEvent", { touchPoints: [], type: "touchEnd" }),
    );
    const fingerLift = (pressed: Pressed) =>
      liftInto(frame, attempt, "lift the finger where it went down", pressed, lifted);
    const fingerUp = (drop: Drop) =>
      releaseInto(frame, attempt, `lift the finger ${dropNameOf(drop)}`, drop, "touch", (aim) =>
        Effect.andThen(
          attempt("sent touchMove", () =>
            touchscreen.send("Input.dispatchTouchEvent", {
              touchPoints: [aim],
              type: "touchMove",
            }),
          ),
          lifted,
        ).pipe(Effect.asVoid),
      );
    const fingerTo = (point: Point) =>
      Effect.flatMap(screenOf(frame, attempt, point), (to) =>
        attempt("sent touchMove", () =>
          touchscreen.send("Input.dispatchTouchEvent", { touchPoints: [to], type: "touchMove" }),
        ),
      );
    const fingerDown = (target: Target) =>
      Effect.flatMap(
        settledForPress(frame, attempt, `put a finger down on ${nameOf(target.meant)}`),
        (placed) =>
          pressInto(
            frame,
            attempt,
            `put a finger down on ${nameOf(target.meant)}`,
            placed,
            target,
            (aim) =>
              attempt("sent touchStart", () =>
                touchscreen.send("Input.dispatchTouchEvent", {
                  touchPoints: [aim],
                  type: "touchStart",
                }),
              ).pipe(Effect.asVoid),
            (aim) =>
              attempt("probed after touchStart", () =>
                touchscreen.send("Input.dispatchTouchEvent", {
                  touchPoints: [probedAt(aim)],
                  type: "touchMove",
                }),
              ).pipe(Effect.asVoid),
          ),
      );
    const fingerAlong = (target: Target, to: Point, drop: Drop) =>
      Effect.gen(function* alongTheScreen() {
        const { at: from } = yield* fingerDown(target);

        for (const step of [1, 2, 3, 4, 5, 6]) {
          yield* fingerTo({
            x: from.x + ((to.x - from.x) * step) / 6,
            y: from.y + ((to.y - from.y) * step) / 6,
          });
        }

        yield* fingerUp(drop);
      });
    const matOf = (place: Place) => boxOf(frame, `[data-place="${place}"]`);

    return {
      address: Effect.sync(() => page.url()),
      boxes: (kind, place) =>
        Effect.andThen(
          settledFor(frame, attempt, `measured the ${kind}`, unsettled),
          attempt(`measured the ${kind}`, () =>
            frame.locator(`${piecesOf(kind, place)} > rect:not([data-ring])`).evaluateAll((rects) =>
              rects.map((rect) => {
                const box = rect.getBoundingClientRect();

                return { height: box.height, width: box.width, x: box.x, y: box.y };
              }),
            ),
          ),
        ),
      chosen: (kind, place) =>
        attempt(`counted the chosen ${kind}`, () =>
          frame.locator(`${piecesOf(kind, place)}[aria-pressed="true"]`).count(),
        ),
      complete: Effect.gen(function* complete() {
        yield* attempt("asked the frame to complete", () =>
          page.locator("body").dispatchEvent("complete"),
        );
        yield* attempt("waited for the frame to complete", () =>
          page.locator("body[data-completed]").waitFor({ state: "attached" }),
        );

        return yield* noteOf(page, "completed", notes.completed);
      }),
      count: (kind, place) =>
        attempt(`counted the ${kind}`, () => frame.locator(piecesOf(kind, place)).count()),
      doubleTap: (kind, place) =>
        Effect.gen(function* doubleTap() {
          const first = yield* press(pieceTarget(kind, place));

          yield* lift(first);
          yield* lift(yield* press(yield* underAfter(first.at, place)));
        }),
      doubleTapAt: (spot, place) =>
        Effect.gen(function* doubleTapAt() {
          const first = yield* press({
            anchor: anchoredAt(0, 0, spot.x, spot.y),
            meant: matMeant(place),
          });

          yield* lift(first);
          yield* lift(yield* press(yield* underAfter(first.at, place)));
        }),
      drag: (kind, from) =>
        Effect.gen(function* drag() {
          const to = from === "tray" ? "mat" : "tray";

          yield* press(pieceTarget(kind, from));
          yield* moveTo("moved", matPointOf(yield* matOf(to)), 4);
          yield* letGo(matDrop(to));
        }),
      dragAt: (kind, from, to, at, steps) =>
        Effect.gen(function* dragAt() {
          yield* press(pieceTarget(kind, from));
          yield* moveTo("moved", pointIn(yield* matOf(to), at), steps);
          yield* letGo({ anchor: at, meant: matMeant(to) });
        }),
      dragBelow: (kind, from, below) =>
        Effect.gen(function* dragBelow() {
          const box = yield* matOf(from === "tray" ? "mat" : "tray");
          const across = box.x + box.width / 2;
          const drop: Drop = { across, below, meant: outsideFrame };

          yield* press(pieceTarget(kind, from));

          const tall = yield* attempt("measured the frame's document", () =>
            frame.evaluate(() => window.harnessKept?.viewport().height ?? 0),
          );

          yield* moveTo("moved under the frame", { x: across, y: tall + below }, 6);
          yield* letGo(drop);
        }),
      dragBetween: (from, to) =>
        Effect.gen(function* dragBetween() {
          yield* press(matTarget(from));
          yield* moveTo("moved", matPointOf(yield* matOf(to)), 6);
          yield* letGo(matDrop(to));
        }),
      dragOut: (kind, from) =>
        Effect.gen(function* dragOut() {
          const { at } = yield* press(pieceTarget(kind, from));
          const drop: Drop = { across: at.x, below: 40, meant: outsideFrame };
          const tall = yield* attempt("measured the frame's document", () =>
            frame.evaluate(() => window.harnessKept?.viewport().height ?? 0),
          );
          const back = matPointOf(yield* matOf("tray"));

          yield* moveTo("moved out of the frame", { x: at.x, y: tall + drop.below }, 6);

          const midway = yield* attempt("counted what the drag drew outside the frame", () =>
            frame.locator("svg").evaluate((svg) => ({
              copies: svg.querySelectorAll('[aria-hidden="true"] > g').length,
              lifted: svg.querySelectorAll("[data-lifted]").length,
            })),
          );

          yield* letGo(drop);
          yield* moveTo("moved back over the tray", back, 6);

          return midway;
        }),
      dragReleasedInOneTask: (kind, from) =>
        Effect.gen(function* dragReleasedInOneTask() {
          const to = from === "tray" ? "mat" : "tray";
          const at = matPointOf(yield* matOf(to));

          yield* press(pieceTarget(kind, from));
          yield* moveTo("lifted", at, 4);
          const dispatched = yield* attempt("moved and released in one task", () =>
            frame.evaluate((point) => {
              const board = document
                .querySelector('[data-place="mat"]')
                ?.closest("svg[role=group]");

              if (!(board instanceof SVGSVGElement)) {
                return -1;
              }

              const held = {
                bubbles: true,
                buttons: 1,
                clientX: point.x + 1,
                clientY: point.y,
                isPrimary: true,
                pointerId: 1,
                pointerType: "mouse",
              };

              const cancel = window.cancelAnimationFrame.bind(window);
              let cancelled = 0;

              window.cancelAnimationFrame = (handle) => {
                cancelled += 1;
                cancel(handle);
              };
              board.dispatchEvent(new PointerEvent("pointermove", held));
              board.dispatchEvent(new PointerEvent("pointerup", { ...held, buttons: 0 }));
              window.cancelAnimationFrame = cancel;

              return cancelled;
            }, at),
          );

          if (dispatched < 0) {
            return yield* Effect.fail(
              new BlocksFailure({ cause: "no board", step: "moved and released in one task" }),
            );
          }

          yield* attempt("let the mouse go", () => page.mouse.up());

          return dispatched;
        }),
      flickAt: (kind, from, to, at) =>
        Effect.gen(function* flickAt() {
          const step = `pressed the mouse on ${nameOf(pieceTarget(kind, from).meant)} by Chrome's input`;
          const placed = yield* settledForPress(frame, attempt, step);

          yield* pressInto(
            frame,
            attempt,
            step,
            placed,
            pieceTarget(kind, from),
            (aim) =>
              Effect.asVoid(
                Effect.andThen(
                  chromeMouse("mouseMoved", aim, 0),
                  chromeMouse("mousePressed", aim, 1),
                ),
              ),
            (aim) => chromeMouse("mouseMoved", probedAt(aim), 1),
          );
          yield* releaseInto(
            frame,
            attempt,
            `let the mouse go over the ${to}'s mat with no move between`,
            { anchor: at, meant: matMeant(to) },
            "mouse",
            (aim) => chromeMouse("mouseReleased", aim, 0),
          );
        }),
      floor: (place) => Effect.map(matOf(place), matPointOf),
      leftovers: attempt("counted what a drag left", () =>
        frame.locator("svg").evaluate((svg) => ({
          copies: svg.querySelectorAll('[aria-hidden="true"] > g').length,
          lifted: svg.querySelectorAll("[data-lifted]").length,
          ready: svg.querySelectorAll("[data-ready]").length,
        })),
      ),
      mat: matOf,
      registered: noteOf(page, "registered", notes.registered),
      relayed: (response) =>
        Effect.gen(function* relayedResponse() {
          const wanted = JSON.stringify(response);
          const mark = yield* markOf(
            frame,
            attempt,
            "had the frame mark what it posted",
            (why) => new BlocksFailure({ cause: why, step: "had the frame mark what it posted" }),
          );
          const lost = yield* attempt(`waited for the response ${wanted}`, () =>
            page.evaluate<NotRelayedOf | null>(
              `window.relayOf(${JSON.stringify(wanted)}, ${JSON.stringify(mark)})`,
            ),
          );

          yield* lost === null ? Effect.void : Effect.fail(new NotRelayed({ ...lost, wanted }));
        }),
      relays: noteOf(page, "relayed", notes.relayed),
      rightClickMidDrag: (kind, from) =>
        Effect.gen(function* rightClickMidDrag() {
          const to = from === "tray" ? "mat" : "tray";
          const { at } = yield* press(pieceTarget(kind, from));
          const end = matPointOf(yield* matOf(to));

          yield* moveTo("moved halfway", { x: (at.x + end.x) / 2, y: (at.y + end.y) / 2 }, 3);
          yield* attempt("right-clicked midway", async () => {
            await page.mouse.down({ button: "right" });
            await page.mouse.up({ button: "right" });
          });
          yield* moveTo("moved on", end, 3);
          yield* letGo(matDrop(to));
        }),
      started,
      tapMat: (place) =>
        Effect.gen(function* tapMat() {
          yield* lift(yield* press(matTarget(place)));
        }),
      tapPiece: (kind, place) =>
        Effect.gen(function* tapPiece() {
          yield* lift(yield* press(pieceTarget(kind, place)));
        }),
      text: attempt("read the PCI's text", () =>
        frame.locator("[data-pci-dom]").evaluate((dom) => dom.textContent),
      ),
      thrown: attempt("read what the page threw", async () => {
        await frame.evaluate(() => null);

        return [...thrown];
      }),
      touchAction: attempt("read the drawing's touch action", () =>
        frame
          .locator("[data-pci-dom] svg")
          .first()
          .evaluate((svg) => getComputedStyle(svg).touchAction),
      ),
      touchDoubleTapAt: (spot, place) =>
        Effect.gen(function* touchDoubleTapAt() {
          const first = yield* fingerDown({
            anchor: anchoredAt(0, 0, spot.x, spot.y),
            meant: matMeant(place),
          });

          yield* fingerLift(first);
          yield* fingerLift(yield* fingerDown(yield* underAfter(first.at, place)));
        }),
      touchDrag: (kind, from) =>
        Effect.gen(function* touchDrag() {
          const to = from === "tray" ? "mat" : "tray";
          const end = matPointOf(yield* matOf(to));

          yield* fingerAlong(pieceTarget(kind, from), end, matDrop(to));
        }),
      touchDragAt: (kind, from, to, at) =>
        Effect.gen(function* touchDragAt() {
          yield* fingerAlong(pieceTarget(kind, from), pointIn(yield* matOf(to), at), {
            anchor: at,
            meant: matMeant(to),
          });
        }),
      touchSwipe: (place) =>
        Effect.gen(function* touchSwipe() {
          const box = yield* matOf(place);

          yield* fingerAlong(
            { anchor: anchoredAt(0, 0, 8, 6), meant: matMeant(place) },
            { x: box.x + box.width - 8, y: box.y + 6 },
            { anchor: anchoredAt(1, 0, -8, 6), meant: matMeant(place) },
          );
        }),
      touchTapMat: (place) =>
        Effect.gen(function* touchTapMat() {
          yield* fingerLift(yield* fingerDown(matTarget(place)));
        }),
      touchTapPiece: (kind, place) =>
        Effect.gen(function* touchTapPiece() {
          yield* fingerLift(yield* fingerDown(pieceTarget(kind, place)));
        }),
      twoPresses: (mouse, touch) =>
        Effect.gen(function* twoPresses() {
          const end = matPointOf(yield* matOf("mat"));
          const { at: held } = yield* press(pieceTarget(mouse, "tray"));

          yield* moveTo("moved the mouse", { x: held.x + 40, y: held.y + 10 }, 4);

          const { at: start } = yield* fingerDown(pieceTarget(touch, "tray"));

          for (const step of [1, 2, 3, 4, 5, 6]) {
            yield* fingerTo({
              x: start.x + ((end.x - start.x) * step) / 6,
              y: start.y + ((end.y - start.y) * step) / 6,
            });
          }

          const drawn = yield* attempt("counted what two presses drew", () =>
            frame.locator("svg").evaluate((svg) => ({
              copies: svg.querySelectorAll('[aria-hidden="true"] > g').length,
              lifted: svg.querySelectorAll("[data-lifted]").length,
            })),
          );

          yield* fingerUp(matDrop("mat"));
          yield* moveTo("moved the mouse to the mat", end, 4);
          yield* letGo(matDrop("mat"));

          return drawn;
        }),
    } satisfies BlocksFrame;
  });

/**
 * Chrome and the page's server, for the scope: open an item's PCI, bound to a response, in a page
 * of its own.
 */
export const blocksPages: Effect.Effect<
  (hosted: BlocksHosted, bound: Bound) => Effect.Effect<BlocksFrame, BlocksFailure, Scope.Scope>,
  BlocksFailure,
  Scope.Scope
> = Effect.gen(function* blocksPages() {
  const base = yield* pageServer;
  const browser = yield* chrome;

  return (hosted, bound) => openOn(browser, base, hosted, bound);
});
