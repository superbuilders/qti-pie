/**
 * The one host every Alpha PCI suite runs its module under: one way to open a fixture's item, one
 * way to host it, one server and one host page, so each suite's frame runs as plate's island runs
 * it, and the suites differ only in the PCI they drive and the rules they hold it to.
 *
 * - Opening ({@link pciItem}): a fixture's package read whole (`fixtures/alpha/<fixture>/`), the item
 *   opened as content the database admitted, through plate's `admitted`
 *   (`@qti-pie/plate/test/admitted`), which fails where the admission run has not admitted it,
 *   accepted, and its one PCI's module facts.
 * - Hosting ({@link hostedOf}): the PCI's modules resolved by plate's resolution against the package
 *   with the module's file in it (its own text, or a slip a suite plants in it), each script served
 *   at an address of the harness's server; the item rendered by plate's `<Item>` in answering with
 *   those routes as its host facts and the package's pictures as its assets; the PCI's island found
 *   in the element tree, within any island that hands it server elements to render (`portableIn`);
 *   and what the island tells its frame read from its props and from the HTML the server rendered
 *   for it: its markup and templates, its language and direction, its frame's name, its properties,
 *   its response and type identifiers, and its routes.
 * - Serving ({@link pciServer}): one loopback server (`#specimen/alpha/served.ts`) with the host page
 *   at `/`, its module at `/host.js` (`#specimen/alpha/pci-host-page.ts`), plate's frame page at
 *   `/frame.html` with plate's headers, and each module script at `/modules/<SHA-256>.js`.
 * - Hosting a frame ({@link pciPage}): a page of the harness's Chrome on the host page, listening in
 *   every document (`listening` in `#specimen/alpha/delivered.ts`), each frame started fresh and
 *   given as `failed`, with the frame's cause and what the page threw, or `ready`, with the frame,
 *   so nothing drives a frame that never came up.
 * - Reading ({@link FrameMessage}): every message the frame posted, decoded once as the frame
 *   protocol writes it, a value it relays read as QTI's Appendix C binding ({@link Binding}).
 *
 * Every route it gives the frame waits for its module's script with no clock, as
 * {@link unboundedPrimaryWait} says: a module server that never answers is a hang that no rule of a
 * suite names, and the gate's progress watch judges it, never a failure here.
 *
 * Test support for the suites of `src/alpha/`.
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/impl
 */
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { regex } from "arkregex";
import { Effect, Option, Result, Schema } from "effect";
import type { Scope } from "effect";
import { Digest } from "effect/crypto";
import { parseHTML } from "linkedom";
import type { Frame, Page, Route } from "playwright-core";
import { createElement, isValidElement } from "react";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  acceptedItem,
  configure,
  pciModulesIn,
  previewSeed,
  resolvePciModules,
  startingResponses,
} from "@qti-pie/plate";
import type { Accepted, PciHostFacts, PciInteractionModules } from "@qti-pie/plate";
import type { AlphaPciModule } from "@qti-pie/plate/alpha/pci-modules";
import { admitted } from "@qti-pie/plate/test/admitted";
import { Item, pageNamer, parseInstance, standardRenderers } from "@qti-pie/plate/ui";
import type { ItemProps } from "@qti-pie/plate/ui";
import { heldOf } from "@qti-pie/plate/ui/client";
import { framePage, landHeight } from "@qti-pie/plate/ui/pci-frame";
import type { FrameDigest } from "@qti-pie/plate/ui/pci-frame";
import { framesIn, listening, pciFrameOf, settledFor } from "#specimen/alpha/delivered.ts";
import type { FrameLayout, HostStart, NotRelayedOf } from "#specimen/alpha/pci-host-page.ts";
import {
  answeredFrom,
  attemptFor,
  browserModule,
  failureFor,
  loopbackServer,
  pageOf,
  scriptOf,
} from "#specimen/alpha/served.ts";
import type { Attempt, HarnessFailure, Served } from "#specimen/alpha/served.ts";
import { answeringServed } from "#specimen/ui/answering.tsx";
import { unboundedPrimaryWait } from "#specimen/ui/chrome.ts";
import { clientExports } from "#specimen/ui/clients.ts";
import { islandsIn } from "#specimen/ui/rendered.ts";
import type { Island } from "#specimen/ui/rendered.ts";

export type { FrameLayout, NotRelayedOf } from "#specimen/alpha/pci-host-page.ts";

/**
 * QTI's Appendix C JSON binding of a response, as a PCI relays it and a host binds it: a `base` of
 * one value by its base type, a `list` of values by their base type, or a `record` of fields, each
 * NULL as a whole. An integer is a JSON integer, a float a finite number, a point two integers, a
 * pair and a directed pair two identifiers' strings.
 *
 * @see https://www.imsglobal.org/spec/qti/v3p0/impl#h.pci-response-json
 */
const BaseJson = Schema.Union([
  Schema.Struct({ boolean: Schema.Boolean }),
  Schema.Struct({ directedPair: Schema.Tuple([Schema.String, Schema.String]) }),
  Schema.Struct({ duration: Schema.String }),
  Schema.Struct({ file: Schema.String }),
  Schema.Struct({ float: Schema.Finite }),
  Schema.Struct({ identifier: Schema.String }),
  Schema.Struct({ integer: Schema.Int }),
  Schema.Struct({ pair: Schema.Tuple([Schema.String, Schema.String]) }),
  Schema.Struct({ point: Schema.Tuple([Schema.Int, Schema.Int]) }),
  Schema.Struct({ string: Schema.String }),
  Schema.Struct({ uri: Schema.String }),
]);

/**
 * A list's values under their base type's name.
 */
const ListJson = Schema.Union([
  Schema.Struct({ boolean: Schema.Array(Schema.Boolean) }),
  Schema.Struct({ directedPair: Schema.Array(Schema.Tuple([Schema.String, Schema.String])) }),
  Schema.Struct({ duration: Schema.Array(Schema.String) }),
  Schema.Struct({ float: Schema.Array(Schema.Finite) }),
  Schema.Struct({ identifier: Schema.Array(Schema.String) }),
  Schema.Struct({ integer: Schema.Array(Schema.Int) }),
  Schema.Struct({ pair: Schema.Array(Schema.Tuple([Schema.String, Schema.String])) }),
  Schema.Struct({ point: Schema.Array(Schema.Tuple([Schema.Int, Schema.Int])) }),
  Schema.Struct({ string: Schema.Array(Schema.String) }),
  Schema.Struct({ uri: Schema.Array(Schema.String) }),
]);

/**
 * QTI's Appendix C JSON binding of a response ({@link BaseJson}, {@link ListJson}).
 */
export const Binding = Schema.Union([
  Schema.Struct({ base: Schema.NullOr(BaseJson) }),
  Schema.Struct({ list: Schema.NullOr(ListJson) }),
  Schema.Struct({
    record: Schema.NullOr(
      Schema.Array(Schema.Struct({ base: Schema.NullOr(BaseJson), name: Schema.String })),
    ),
  }),
]);

/**
 * A response in QTI's Appendix C JSON binding ({@link Binding}).
 */
export type Binding = typeof Binding.Type;

/**
 * Every message the frame posts to the page, as plate's frame protocol writes it
 * (`FrameToPage`, `#plate/pci/frame-protocol.ts` in plate): its boot, the factories its modules
 * registered, the PCI ready with its state, its failure by a closed cause, each change it relays
 * in the Appendix C binding, its `ondone`, its completion with the response and the state, its
 * content's height, and a child's input reaching it. A message of none of these kinds, or one not
 * as its kind is written, fails the read.
 */
export const FrameMessage = Schema.Union([
  Schema.Struct({ kind: Schema.Literal("booted") }),
  Schema.Struct({
    kind: Schema.Literal("registered"),
    typeIdentifiers: Schema.Array(Schema.String),
  }),
  Schema.Struct({ kind: Schema.Literal("ready"), state: Schema.Unknown }),
  Schema.Struct({ failure: Schema.Unknown, kind: Schema.Literal("failed") }),
  Schema.Struct({ kind: Schema.Literal("changed"), value: Binding }),
  Schema.Struct({
    kind: Schema.Literal("done"),
    response: Schema.Unknown,
    state: Schema.Unknown,
  }),
  Schema.Struct({ kind: Schema.Literal("completed"), response: Binding, state: Schema.Unknown }),
  Schema.Struct({ kind: Schema.Literal("height"), pixels: Schema.Finite }),
  Schema.Struct({ kind: Schema.Literal("touched") }),
]);

/**
 * A message the frame posted ({@link FrameMessage}).
 */
export type FrameMessage = typeof FrameMessage.Type;

/**
 * Decode what a page kept of the frame's messages.
 *
 * @param harness The harness, for a failure.
 * @param step The step, for a failure.
 * @returns The decoder.
 */
const messagesFrom =
  (harness: string, step: string) =>
  (kept: unknown): Effect.Effect<readonly FrameMessage[], HarnessFailure> =>
    Effect.mapError(Schema.decodeUnknownEffect(Schema.Array(FrameMessage))(kept), (cause) =>
      failureFor(harness)(step, cause),
    );

/**
 * One item of a fixture, opened as plate opens it: its id (its file's name without `.xml`), its
 * path in its package, the accepted item, its one PCI's module facts, and every file of its
 * package by path.
 */
export interface PciItem {
  readonly accepted: Accepted;
  readonly files: ReadonlyMap<string, Uint8Array>;
  readonly id: string;
  readonly location: string;
  readonly pci: PciInteractionModules;
}

/**
 * Where the fixtures of the Alpha suites lie: `fixtures/alpha/` of the package.
 */
const fixturesRoot = path.resolve(import.meta.dirname, "..", "..", "fixtures", "alpha");

/**
 * Read every file of a fixture's package, by its path from the package's root.
 *
 * @param harness The harness, for a failure.
 * @param fixture The fixture's folder below `fixtures/alpha/` (`mark-objects`).
 * @returns The files.
 */
export const fixtureFiles = (
  harness: string,
  fixture: string,
): Effect.Effect<ReadonlyMap<string, Uint8Array>, HarnessFailure> =>
  Effect.gen(function* readFixture() {
    const attempt = attemptFor(harness);
    const root = path.join(fixturesRoot, fixture);
    const entries = yield* attempt(`list the fixture ${fixture}`, () =>
      readdir(root, { recursive: true, withFileTypes: true }),
    );
    const paths = entries
      .filter((entry) => entry.isFile())
      .map((entry) =>
        path.relative(root, path.join(entry.parentPath, entry.name)).split(path.sep).join("/"),
      )
      .toSorted();

    return new Map(
      yield* Effect.forEach(paths, (file) =>
        Effect.map(
          attempt(`read the fixture's ${file}`, () => readFile(path.join(root, file))),
          (bytes) => [file, new Uint8Array(bytes)] as const,
        ),
      ),
    );
  });

/**
 * Open one item of a fixture's package as plate's island is handed one: through `admitted`,
 * accepted, with its one PCI's module facts.
 *
 * @param harness The harness, for a failure.
 * @param files The package's files ({@link fixtureFiles}).
 * @param location The item's path in the package.
 * @returns The item; a failure where the package holds no such file, plate accepts no item of it,
 *   or it holds other than one PCI; a defect where the database has not admitted it (`admitted`'s).
 */
export const pciItem = (
  harness: string,
  files: ReadonlyMap<string, Uint8Array>,
  location: string,
): Effect.Effect<PciItem, HarnessFailure> =>
  Effect.gen(function* openItem() {
    const failed = failureFor(harness);
    const bytes = yield* Option.match(Option.fromUndefinedOr(files.get(location)), {
      onNone: () => Effect.fail(failed(`find ${location} in its package`, [...files.keys()])),
      onSome: Effect.succeed,
    });
    const verdict = yield* admitted(location, bytes);
    const accepted = yield* Option.match(acceptedItem(verdict), {
      onNone: () => Effect.fail(failed(`accept ${location}`, verdict.kind)),
      onSome: Effect.succeed,
    });
    const [pci, ...more] = pciModulesIn(accepted);

    if (pci === undefined || more.length > 0) {
      return yield* Effect.fail(failed(`find ${location}'s one PCI`, pciModulesIn(accepted)));
    }

    return { accepted, files, id: path.basename(location, ".xml"), location, pci };
  });

/**
 * One module route as the island's frame facts carry it (`PciFrameRoute`): each location the
 * server serves the module at, absent where it has none, the fallback with the primary's wait
 * before it.
 */
const FrameRoute = Schema.Struct({
  fallback: Schema.optionalKey(
    Schema.Struct({ location: Schema.String, primaryWaitSeconds: Schema.Finite }),
  ),
  id: Schema.String,
  primary: Schema.optionalKey(Schema.String),
});

/**
 * The Portable Custom Interaction island's props the frame host reads (`PortableCustomProps` in
 * plate's `portable-custom.tsx`): where its frame runs, its labels' `frame`, its properties, its
 * response identifier and its type identifier.
 */
const IslandProps = Schema.Struct({
  frame: Schema.Struct({
    entry: Schema.optionalKey(Schema.String),
    loader: Schema.String,
    routes: Schema.Array(FrameRoute),
  }),
  labels: Schema.Struct({ frame: Schema.String }),
  properties: Schema.Array(Schema.Struct({ name: Schema.String, value: Schema.String })),
  responseIdentifier: Schema.String,
  typeIdentifier: Schema.String,
});

/**
 * What plate's island hands its frame for one item: the `load` content (direction, entry,
 * language, markup, routes, templates, title), the PCI's properties by dataset name, its response
 * identifier and its type identifier, and the item it was hosted from.
 */
export interface Hosted {
  readonly dir: string;
  readonly entry: Option.Option<string>;
  readonly item: PciItem;
  readonly lang: string;
  readonly markup: string;
  readonly properties: Readonly<Record<string, string>>;
  readonly responseIdentifier: string;
  readonly routes: readonly (typeof FrameRoute.Type)[];
  readonly templates: readonly string[];
  readonly title: string;
  readonly typeIdentifier: string;
}

/**
 * The media type of each kind of picture a package holds, which the configuration gives as a
 * `data:` URL, an address the frame page's policy admits for images.
 */
const pictureTypes: ReadonlyMap<string, string> = new Map([
  [".png", "image/png"],
  [".svg", "image/svg+xml"],
]);

/**
 * The value of an attribute on the nearest element that writes it, as the island reads its
 * language and direction.
 *
 * @param element The element.
 * @param name The attribute.
 * @returns Its value, empty when no element above writes it.
 */
const inherited = (element: Element, name: "dir" | "lang"): string =>
  element.closest(`[${name}]`)?.getAttribute(name) ?? "";

/**
 * Tell whether a value is a React node, of any shape a client component's `children` prop holds
 * the server elements it renders in: an element, text, nothing, or an array of nodes.
 *
 * @param value The value.
 * @returns Whether it is a node.
 */
const isNode = (value: unknown): value is ReactNode =>
  value === null ||
  value === undefined ||
  typeof value === "string" ||
  typeof value === "number" ||
  typeof value === "boolean" ||
  isValidElement(value) ||
  (Array.isArray(value) && value.every(isNode));

/**
 * An island's props that hand it server elements to render, its `children`, of any shape a React
 * node takes ({@link isNode}).
 */
const WithChildren = Schema.Struct({ children: Schema.declare(isNode) });

/**
 * Find the Portable Custom Interaction islands in an element tree: the islands the walk stops at,
 * and within any other island, such as the read-aloud session `<Item>` wraps its body in, the
 * islands among the server elements it is handed as its `children`, whatever their shape.
 *
 * @param node The tree.
 * @param clients Every export of plate's `"use client"` modules, by value, with its name.
 * @returns Each Portable Custom Interaction island, in tree order.
 */
const portableIn = (node: ReactNode, clients: ReadonlyMap<unknown, string>): readonly Island[] =>
  islandsIn(node, clients).flatMap((island) => {
    if (island.name.endsWith("#PortableCustom")) {
      return [island];
    }

    return Option.match(Schema.decodeUnknownOption(WithChildren)(island.props), {
      onNone: () => [],
      onSome: ({ children }) => portableIn(children, clients),
    });
  });

/**
 * A run of HTML's ASCII whitespace, which parts the ids of an IDREF list and which a name's text
 * collapses.
 */
const asciiSpace = regex("[\\t\\n\\f\\r ]+", "gu");

/**
 * The harness's server, as a hosting reads it: its origin, the digest of plate's frame page it
 * serves, and where it serves a module script, which it takes from then on.
 */
export interface PciServer {
  readonly digest: FrameDigest;
  readonly origin: string;
  readonly scriptAt: (text: string) => string;
}

/**
 * Host one item as plate's island would for its frame, its package holding a module file's text:
 * resolve the PCI's modules against the package, serve each script a route names, render `<Item>`
 * in answering with the host's facts and the package's pictures, find the PCI's island, and read
 * what it sends its frame from its props and from the HTML the server rendered for it.
 *
 * @param harness The harness, for a failure.
 * @param server The harness's server.
 * @param item The item.
 * @param module The module.
 * @param script The module file's text: the module's own, or a slip planted in it.
 * @returns What the island hands its frame.
 */
export const hostedOf = (
  harness: string,
  server: PciServer,
  item: PciItem,
  module: AlphaPciModule<string>,
  script: string,
): Effect.Effect<Hosted, HarnessFailure> =>
  Effect.gen(function* hostItem() {
    const failed = failureFor(harness);
    const decoder = new TextDecoder();
    const texts = new Map([
      ...[...item.files].map(([file, bytes]) => [file, decoder.decode(bytes)] as const),
      [module.path, script] as const,
    ]);
    const resolution = resolvePciModules(
      item.pci.modules,
      (file) => Option.fromUndefinedOr(texts.get(file)),
      (file) => texts.has(file),
    );

    if (resolution.notices.length > 0 || resolution.routes.length === 0) {
      return yield* Effect.fail(failed(`resolve ${item.id}'s modules`, resolution));
    }

    const served = (file: string): Effect.Effect<string, HarnessFailure> =>
      Option.match(Option.fromUndefinedOr(texts.get(file)), {
        onNone: () => Effect.fail(failed(`find ${file}, which ${item.id}'s route names`, file)),
        onSome: (text) => Effect.succeed(server.scriptAt(text)),
      });
    const routes = yield* Effect.forEach(resolution.routes, (route) =>
      Effect.all({
        fallback: Effect.transposeOption(
          Option.map(route.fallback, (fallback) =>
            Effect.map(served(fallback.location), (location) => ({
              location,
              primaryWaitSeconds: unboundedPrimaryWait,
            })),
          ),
        ),
        id: Effect.succeed(route.id),
        primary: Effect.transposeOption(Option.map(route.primary, served)),
      }),
    );
    const host: PciHostFacts = {
      digest: server.digest,
      loader: `${server.origin}/frame.html`,
      modules: new Map([[item.pci.response, routes]]),
    };
    const configuration = yield* Effect.mapError(
      configure({
        assets: [...item.files].flatMap(([file, bytes]) =>
          Option.match(Option.fromUndefinedOr(pictureTypes.get(path.extname(file))), {
            onNone: () => [],
            onSome: (type) =>
              [[file, `data:${type};base64,${Buffer.from(bytes).toString("base64")}`]] as const,
          }),
        ),
        seed: previewSeed(""),
      }),
      (cause) => failed(`configure ${item.id}'s page`, cause),
    );
    const props: ItemProps = {
      configuration,
      host: { pci: host },
      instance: Result.getOrThrow(parseInstance("hosted")),
      item: item.accepted,
      mode: "answering",
      record: Option.none(),
      showFeedback: false,
    };
    const element = createElement(Item, {
      ...props,
      namer: pageNamer(),
      renderers: standardRenderers,
    });
    const islands = portableIn(element, yield* clientExports);
    const [island, ...others] = islands;

    if (island === undefined || others.length > 0) {
      return yield* Effect.fail(failed(`find ${item.id}'s one PCI island`, islands));
    }

    const given = yield* Effect.mapError(
      Schema.decodeUnknownEffect(IslandProps)(island.props),
      (cause) => failed(`read ${item.id}'s island's props`, cause),
    );
    const { document } = parseHTML(
      `<!doctype html><html><body>${renderToStaticMarkup(
        answeringServed(
          createElement(Item, { ...props, namer: pageNamer(), renderers: standardRenderers }),
          heldOf(startingResponses(item.accepted, props)),
        ),
      )}</body></html>`,
    );
    const root = document.querySelector('[data-slot="plate-portable-custom"]');
    const stage = root?.querySelector('[data-slot="plate-portable-custom-stage"]');
    const markup = root?.querySelector('[data-slot="plate-portable-custom-markup"]');

    if (
      root === null ||
      stage === null ||
      stage === undefined ||
      markup === null ||
      markup === undefined
    ) {
      return yield* Effect.fail(
        failed(`find ${item.id}'s PCI and its markup on its page`, document.body.innerHTML),
      );
    }

    const named = (root.getAttribute("aria-labelledby") ?? "")
      .split(asciiSpace)
      .filter((id) => id !== "")
      .flatMap((id) =>
        [...document.querySelectorAll("[id]")]
          .filter((each) => each.getAttribute("id") === id)
          .map((each) => each.textContent),
      )
      .join(" ")
      .replaceAll(asciiSpace, " ")
      .trim();

    return {
      dir: inherited(stage, "dir"),
      entry: Option.fromUndefinedOr(given.frame.entry),
      item,
      lang: inherited(stage, "lang"),
      markup: markup.innerHTML,
      properties: Object.fromEntries(given.properties.map(({ name, value }) => [name, value])),
      responseIdentifier: given.responseIdentifier,
      routes: given.frame.routes,
      templates: [...root.querySelectorAll('[data-slot="plate-portable-custom-template"]')].map(
        (each) => each.innerHTML,
      ),
      title: named === "" ? (root.getAttribute("aria-label") ?? given.labels.frame) : named,
      typeIdentifier: given.typeIdentifier,
    } satisfies Hosted;
  });

/**
 * The host page: plate's `landHeight`, as plate's island's stand-in writes its source text
 * (`#plate/ui/portable-custom/landing.ts`, plate's own way for such a page), then the host's
 * module ({@link pciServer}).
 */
const hostHtml = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>pci host</title></head><body style="margin:0">
<script>window.landHeight = ${String(landHeight)};</script>
<script type="module" src="/host.js"></script>
</body></html>`;

/**
 * The harness's server on a loopback port, closed with its scope: the host page, its module,
 * plate's frame page with plate's headers, and each module script a hosting serves, by the
 * SHA-256 of its text.
 *
 * @param harness The harness, for a failure.
 * @returns The server.
 */
export const pciServer = (harness: string): Effect.Effect<PciServer, HarnessFailure, Scope.Scope> =>
  Effect.gen(function* serveHarness() {
    const frame = yield* framePage.pipe(Effect.provide(Digest.layerWebCrypto));
    const scripts = new Map<string, Served>();
    const files = new Map<string, Served>([
      ["/", pageOf(hostHtml)],
      ["/host.js", yield* browserModule(harness, new URL("pci-host-page.ts", import.meta.url))],
      ["/frame.html", { body: frame.html, headers: frame.headers }],
    ]);
    const origin = yield* loopbackServer(
      harness,
      answeredFrom((pathname) =>
        Option.orElse(Option.fromUndefinedOr(files.get(pathname)), () =>
          Option.fromUndefinedOr(scripts.get(pathname)),
        ),
      ),
    );

    return {
      digest: frame.digest,
      origin,
      scriptAt: (text) => {
        const at = `/modules/${createHash("sha256").update(text).digest("hex")}.js`;

        scripts.set(at, scriptOf(text));

        return `${origin}${at}`;
      },
    };
  });

/**
 * The values of `status` a delivery engine may pass a PCI in its configuration, QTI 3.0.1's
 * implementation guide's (§3.7.12.7.1, after Section 4.1 of the information model): interacting,
 * the one in which the candidate answers, and the four in which the candidate does not.
 */
export const pciStatuses = ["interacting", "suspended", "closed", "solution", "review"] as const;

/**
 * A PCI's status ({@link pciStatuses}).
 */
export type PciStatus = (typeof pciStatuses)[number];

/**
 * How a frame is started: the response it is bound to, in the Appendix C binding or as a host
 * might write it, well formed or not, none for no binding; the state it restores, none for none;
 * the PCI's status; and the frame's layout.
 */
export interface Start {
  readonly boundTo: Option.Option<unknown>;
  readonly layout: FrameLayout;
  readonly state: Option.Option<unknown>;
  readonly status: PciStatus;
}

/**
 * How a frame came up: ready, its frame the PCI runs in; or failed, with the frame's cause and
 * every error the page and its frame threw, each its name and message as Chrome reports them (a
 * refusal's own message, which the frame's `failed` withholds as "Script error.").
 */
export type Started =
  | { readonly failure: unknown; readonly kind: "failed"; readonly thrown: readonly string[] }
  | { readonly frame: Frame; readonly kind: "ready" };

/**
 * What a frame showed before its module ran, read by a suite's reader, and how it came up after.
 */
export interface HeldBack<A> {
  readonly shown: A;
  readonly started: Started;
}

/**
 * A page of the harness on the host page, holding one frame at a time.
 */
export interface PciPage {
  /**
   * Ask the frame to complete, and give its `completed`.
   */
  readonly complete: Effect.Effect<
    Extract<FrameMessage, { readonly kind: "completed" }>,
    HarnessFailure
  >;
  /**
   * Every message the frame posted since it was started, in order, each decoded
   * ({@link FrameMessage}).
   */
  readonly messages: Effect.Effect<readonly FrameMessage[], HarnessFailure>;
  /**
   * The page.
   */
  readonly page: Page;
  /**
   * How many changes the frame has posted since it was started: where a relay wait after a gesture
   * starts.
   */
  readonly changeCount: Effect.Effect<number, HarnessFailure>;
  /**
   * Settle once the frame's relay has given `wanted` on (`relayOf` of the host page), or say why
   * it did not.
   */
  readonly relayOf: (
    wanted: string,
    mark: string,
    from: number,
  ) => Effect.Effect<Option.Option<NotRelayedOf>, HarnessFailure>;
  /**
   * Start a fresh frame for the item and settle on its `ready` or `failed`; a ready frame's layout
   * then settles (`settledFor` in `#specimen/alpha/delivered.ts`): the frame lays the PCI out after
   * `ready`, and Chrome hit-tests a new frame only once it has painted.
   */
  readonly start: (hosted: Hosted, start: Start) => Effect.Effect<Started, HarnessFailure>;
  /**
   * Start a fresh frame with its module script held back: read what the frame that asked for the
   * module shows, with a suite's reader, then let the module load and settle as {@link start}
   * does. The hold is released as its scope ends, however it ends, so no later start meets it.
   */
  readonly startHeld: <A>(
    hosted: Hosted,
    start: Start,
    reader: () => A,
  ) => Effect.Effect<HeldBack<A>, HarnessFailure>;
  /**
   * Every uncaught error the page and its frame threw since the last frame was started, its name
   * and message as Chrome reports them, read once the frame has answered one plain evaluation and
   * two of the page's own frames have come: ordered after every throw, never timed.
   */
  readonly thrown: Effect.Effect<readonly string[], HarnessFailure>;
  /**
   * Give the frame a width, in CSS pixels, as a host's layout would: at once, or only once the
   * frame next posts the harness's mark, a host whose layout reaches the frame late.
   */
  readonly widen: (width: number, when: "at-once" | "late") => Effect.Effect<void, HarnessFailure>;
}

/**
 * Give the host's start of a frame for an item.
 *
 * @param server The harness's server.
 * @param hosted What the island hands the frame.
 * @param start How the frame is started.
 * @returns The host's start.
 */
const hostStartOf = (server: PciServer, hosted: Hosted, start: Start): HostStart => ({
  configuration: {
    boundTo: Option.match(start.boundTo, {
      onNone: () => ({}),
      onSome: (bound) => ({ [hosted.responseIdentifier]: bound }),
    }),
    contextVariables: {},
    properties: hosted.properties,
    responseIdentifier: hosted.responseIdentifier,
    status: start.status,
    templateVariables: {},
  },
  digest: server.digest,
  dir: hosted.dir,
  lang: hosted.lang,
  layout: start.layout,
  markup: hosted.markup,
  routes: hosted.routes,
  templates: hosted.templates,
  title: hosted.title,
  typeIdentifier: hosted.typeIdentifier,
  ...Option.match(hosted.entry, { onNone: () => ({}), onSome: (entry) => ({ entry }) }),
  ...Option.match(start.state, { onNone: () => ({}), onSome: (state) => ({ state }) }),
});

/**
 * Open a page of the harness on the host page.
 *
 * @param harness The harness, for a failure.
 * @param server The harness's server.
 * @param opened The page, as the harness's Chrome opens it, closed with the scope.
 * @returns The page, closed with its scope.
 */
export const pciPage = (
  harness: string,
  server: PciServer,
  opened: Effect.Effect<Page, HarnessFailure, Scope.Scope>,
): Effect.Effect<PciPage, HarnessFailure, Scope.Scope> =>
  Effect.gen(function* openPage() {
    const attempt: Attempt = attemptFor(harness);
    const failed = failureFor(harness);
    const page = yield* opened;
    const thrown: string[] = [];

    page.on("pageerror", (error) => {
      thrown.push(`${error.name}: ${error.message}`);
    });
    yield* attempt("listen in every document of the page", () => page.addInitScript(listening));
    yield* attempt("load the host page", () => page.goto(`${server.origin}/`));

    const frameNow = Effect.flatMap(
      attempt("find the frame", () => pciFrameOf(page)),
      (found) =>
        found === undefined
          ? Effect.fail(failed("find the frame", "the page holds no frame"))
          : Effect.succeed(found),
    );
    const thrownNow = Effect.flatMap(frameNow, (frame) =>
      attempt("read what the page threw", async () => {
        await frame.evaluate(() => null);
        await page.evaluate(framesIn);

        return [...thrown];
      }),
    );

    const settled = (message: unknown): Effect.Effect<Started, HarnessFailure> =>
      Effect.gen(function* settle() {
        const [read] = yield* messagesFrom(harness, "read the frame's start")([message]);

        if (read?.kind === "ready") {
          const frame = yield* frameNow;

          yield* settledFor(frame, attempt, "start the PCI", (why) =>
            failed("settle the PCI's frame", why),
          );

          return { frame, kind: "ready" } as const;
        }

        return read?.kind === "failed"
          ? ({ failure: read.failure, kind: "failed", thrown: yield* thrownNow } as const)
          : yield* Effect.fail(failed("start the PCI", message));
      });
    return {
      changeCount: attempt("count the frame's changes", () =>
        page.evaluate(() => window.pciHost.changeCount()),
      ),
      complete: Effect.flatMap(
        attempt("complete the PCI", () => page.evaluate(() => window.pciHost.complete())),
        (message) =>
          Effect.flatMap(
            messagesFrom(harness, "read the frame's completion")([message]),
            ([read]) =>
              read?.kind === "completed"
                ? Effect.succeed(read)
                : Effect.fail(failed("complete the PCI", message)),
          ),
      ),
      messages: Effect.flatMap(
        attempt("read the frame's messages", () => page.evaluate(() => window.pciHost.messages())),
        messagesFrom(harness, "read the frame's messages"),
      ),
      page,
      relayOf: (wanted, mark, from) =>
        Effect.map(
          attempt("wait for the relay", () =>
            page.evaluate(
              ([response, nonce, place]) => window.pciHost.relayOf(response, nonce, place),
              [wanted, mark, from] as const,
            ),
          ),
          Option.fromNullishOr,
        ),
      start: (hosted, start) =>
        Effect.flatMap(
          attempt("start the PCI", () => {
            thrown.length = 0;

            return page.evaluate(
              (started) => window.pciHost.start(started),
              hostStartOf(server, hosted, start),
            );
          }),
          settled,
        ),
      startHeld: (hosted, start, reader) =>
        Effect.scoped(
          Effect.gen(function* startHeld() {
            const asked = Promise.withResolvers<Route>();
            const scripts = hosted.routes.flatMap((route) =>
              route.primary === undefined ? [] : [route.primary],
            );

            yield* Effect.acquireRelease(
              attempt("hold the module back", () =>
                Promise.all(
                  scripts.map((url) =>
                    page.route(url, (route) => {
                      asked.resolve(route);
                    }),
                  ),
                ),
              ),
              () =>
                Effect.ignore(
                  attempt("let the module through", () =>
                    Promise.all(scripts.map((url) => page.unroute(url))),
                  ),
                ),
            );
            thrown.length = 0;

            const settling = page.evaluate(
              (started) => window.pciHost.start(started),
              hostStartOf(server, hosted, start),
            );
            const route = yield* attempt("wait for the module's request", () => asked.promise);
            const shown = yield* attempt("read the frame before its module", () =>
              route.request().frame().evaluate(reader),
            );

            yield* attempt("let the module load", () => route.continue());

            const message = yield* attempt("start the PCI", () => settling);

            return { shown, started: yield* settled(message) };
          }),
        ),
      thrown: thrownNow,
      widen: (width, when) =>
        attempt(`give the frame ${String(width)} pixels ${when}`, () =>
          when === "late"
            ? page.evaluate((pixels) => {
                window.pciHost.widenLate(pixels);
              }, width)
            : page.evaluate((pixels) => {
                document.querySelector("iframe")?.setAttribute("width", String(pixels));
              }, width),
        ),
    } satisfies PciPage;
  });
